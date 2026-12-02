const fs = require("fs");
const crypto = require("crypto");
const emptyCollections = new Function(
  fs.readFileSync("src/CollectionState.js", "utf8").replace(/^export /gm, "") +
    ";return emptyCollections;",
)();
const sourceGenres = new Function(
  fs
    .readFileSync("src/mockdata/Genres.js", "utf8")
    .replace(/^export .*$/gm, "") + ";return genres;",
)();
const load = (file, name) =>
  new Function(
    "genres",
    "emptyCollections",
    fs
      .readFileSync(file, "utf8")
      .replace(/^import .*$/gm, "")
      .replace(/^export .*$/gm, "") + `\nreturn ${name};`,
  )(sourceGenres, emptyCollections);
const users = load("src/mockdata/Users.js", "usersData");
users.push({
  username: "christian",
  displayname: "Christian",
  bio: "Exploring Resonate and the music community.",
  genres: [],
  topArists: [],
  location: { shareLevel: "none", shareText: "" },
});
const q = (value) => "'" + String(value).replace(/'/g, "''") + "'";
const j = (value) => q(JSON.stringify(value)) + "::jsonb";
const records = users.map((user) => ({
  ...user,
  id: crypto.randomUUID(),
  email:
    user.username === "christian"
      ? "christian.ta@resonate.test"
      : user.username + "@resonate.test",
  password: crypto.randomBytes(18).toString("base64url"),
}));
let sql = "begin;\n";
for (const user of records) {
  sql += `insert into auth.users(instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,confirmation_token,recovery_token,email_change,email_change_token_new) values ('00000000-0000-0000-0000-000000000000',${q(user.id)},'authenticated','authenticated',${q(user.email)},extensions.crypt(${q(user.password)},extensions.gen_salt('bf')),now(),'{"provider":"email","providers":["email"]}',${j({ displayname: user.displayname })},now(),now(),'','','','');\n`;
  sql += `insert into auth.identities(id,user_id,provider_id,identity_data,provider,created_at,updated_at) values(gen_random_uuid(),${q(user.id)},${q(user.id)},${j({ sub: user.id, email: user.email, email_verified: true, phone_verified: false })},'email',now(),now());\n`;
  sql += `update public.profiles set username=${q(user.username)},bio=${q(user.bio)},genres=${j(user.genres)},artists=${j(user.topArists)},location=${j(user.location)} where id=${q(user.id)};\n`;
}
const ids = Object.fromEntries(records.map((user) => [user.username, user.id]));
const communities = load("src/mockdata/Communities.js", "communitiesData");
for (const community of communities) {
  const { posts, ...data } = community;
  sql += `insert into public.communities(id,data) values(${q(community.id)},${j(data)});\n`;
  for (const post of posts.slice(0, 3)) {
    const postId = community.id + ":" + post.id;
    const { comments, ...data } = post;
    data.body = data.body?.slice(0, 800);
    sql += `insert into public.posts(id,community_id,author_id,data) values(${q(postId)},${q(community.id)},${q(ids[post.username] || ids.rayanyyc)},${j(data)});\n`;
    function addComments(comments, parent = null, depth = 0) {
      if (depth > 2) return;
      for (const comment of (comments || []).slice(0, 3)) {
        const id = postId + "/" + comment.id;
        sql += `insert into public.discussions(id,post_id,parent_id,author_id,body,created_at) values(${q(id)},${q(postId)},${parent ? q(parent) : "null"},${q(ids[comment.username] || ids.rayanyyc)},${q(comment.text || comment.body || "A music conversation.")},${q(new Date(comment.time || Date.now()).toISOString())});\n`;
        addComments(comment.comments, id, depth + 1);
      }
    }
    addComments(comments);
  }
}
sql += "commit;";
fs.mkdirSync("tmp", { recursive: true });
fs.writeFileSync("tmp/shared-seed.sql", sql);
fs.writeFileSync(
  "tmp/shared-test-accounts.json",
  JSON.stringify(
    records.map(({ username, email, password, id }) => ({
      username,
      email,
      password,
      id,
    })),
    null,
    2,
  ),
);
console.log(
  "Prepared " +
    records.length +
    " test accounts and " +
    communities.length +
    " communities. Credentials are in ignored tmp/shared-test-accounts.json.",
);
