const fs = require("fs");
const { createClient } = require("@supabase/supabase-js");
const config = {
  url: "https://szftfiaoghrfrddmwtjf.supabase.co",
  key: "sb_publishable_949umMQfFu47nlQ_mUeqBw_0TrkKQNx",
};
const records = JSON.parse(
  fs.readFileSync("tmp/shared-test-accounts.json", "utf8"),
);
const assert = (condition, message) => {
  if (!condition) throw Error(message);
};
async function signIn(username) {
  const user = records.find((user) => user.username === username);
  const client = createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await client.auth.signInWithPassword({
    email: user.email,
    password: user.password,
  });
  if (error) throw error;
  return { client, user };
}
(async () => {
  const a = await signIn("christian"),
    b = await signIn("tinu"),
    c = await signIn("rayanyyc");
  const profiles = await a.client.from("profiles").select("username");
  assert(
    !profiles.error && profiles.data.length === 6,
    "Expected six sample profiles",
  );
  const { data: message, error } = await a.client
    .from("messages")
    .insert({
      sender_id: a.user.id,
      recipient_id: b.user.id,
      body: "[Verification] Shared chat delivery check.",
    })
    .select()
    .single();
  if (error) throw error;
  const { data: received } = await b.client
    .from("messages")
    .select("*")
    .eq("id", message.id);
  assert(received.length === 1, "Recipient did not receive message");
  const { data: hidden } = await c.client
    .from("messages")
    .select("*")
    .eq("id", message.id);
  assert(hidden.length === 0, "Unrelated account can read private messages");
  const forged = await c.client
    .from("messages")
    .insert({
      sender_id: a.user.id,
      recipient_id: b.user.id,
      body: "[Verification] Must be rejected.",
    });
  assert(forged.error, "Sender impersonation was accepted");
  const state = await c.client
    .from("user_state")
    .select("*")
    .eq("user_id", a.user.id);
  assert(state.data.length === 0, "Private user state leaked");
  const postId = "qa-" + crypto.randomUUID();
  const post = await a.client
    .from("posts")
    .insert({
      id: postId,
      community_id: "calgary-rap",
      author_id: a.user.id,
      data: {
        id: postId,
        name: "[Verification] Shared discussion",
        body: "Checking cross-account replies.",
        time: Date.now(),
      },
    });
  if (post.error) throw post.error;
  const commentId = "qa-" + crypto.randomUUID();
  const comment = await b.client
    .from("discussions")
    .insert({
      id: commentId,
      post_id: postId,
      author_id: b.user.id,
      body: "[Verification] Reply received.",
    });
  if (comment.error) throw comment.error;
  const { data: reply } = await a.client
    .from("discussions")
    .select("*")
    .eq("id", commentId);
  assert(reply.length === 1, "Shared reply missing");
  const edit = await c.client
    .from("profiles")
    .update({ displayname: "Forbidden" })
    .eq("id", a.user.id)
    .select();
  assert(
    edit.error || edit.data.length === 0,
    "Another account edited Christian",
  );
  fs.writeFileSync(
    "tmp/shared-verification.json",
    JSON.stringify({ messageId: message.id, commentId, postId }),
  );
  console.log(
    "PASS: six profiles, independent logins, cross-account chat delivery, private chat isolation, sender protection, private collections, shared posts/replies, profile ownership.",
  );
  await Promise.all([
    a.client.auth.signOut(),
    b.client.auth.signOut(),
    c.client.auth.signOut(),
  ]);
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
