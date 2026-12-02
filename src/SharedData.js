import { addCollectionEntry } from "./CollectionState";
import { readCollectionCache, writeCollectionCache } from "./CollectionStore";
import { useSyncExternalStore } from "react";
import { cloud, checked } from "./CloudClient";
export function cleanStrings(value) {
  return Array.isArray(value)
    ? value.filter((item) => typeof item === "string" && item.trim())
    : [];
}
export function normalizeSharedProfile(profile) {
  return {
    ...profile,
    genres: cleanStrings(profile.genres),
    artists: cleanStrings(profile.artists),
    topArists: cleanStrings(profile.artists),
    location:
      profile.location && typeof profile.location === "object"
        ? profile.location
        : { shareText: profile.city || "" },
  };
}
export function normalizeSharedCommunity(group) {
  return {
    ...group.data,
    id: group.id,
    name: String(group.data?.name || "Community"),
    description: String(group.data?.description || ""),
    tags: cleanStrings(group.data?.tags),
  };
}
let revision = 0;
const listeners = new Set();
export function useSharedVersion() {
  return useSyncExternalStore(
    (callback) => {
      listeners.add(callback);
      return () => listeners.delete(callback);
    },
    () => revision,
  );
}
function notify() {
  revision++;
  listeners.forEach((callback) => callback());
}
function mirror(key, value) {
  const json = JSON.stringify(value);
  if (localStorage.getItem(key) !== json) {
    localStorage.setItem(key, json);
    return true;
  }
  return false;
}
export function cloudError(error) {
  window.dispatchEvent(
    new CustomEvent("resonate-cloud-error", {
      detail: error.message || "Could not save to the shared database.",
    }),
  );
}
export async function refreshSharedData() {
  if (!cloud) return;
  const [profiles, groups, posts, comments, reviews] = await Promise.all(
    ["profiles", "communities", "posts", "discussions", "reviews"].map(
      async (table) => checked(await cloud.from(table).select("*").limit(1000)),
    ),
  );
  const byId = Object.fromEntries(
    profiles.map((profile) => [profile.id, profile]),
  );
  let changed = mirror("resonate.users", profiles.map(normalizeSharedProfile));
  const roots = new Map();
  const nodes = new Map();
  for (const comment of comments)
    nodes.set(comment.id, {
      id: comment.id,
      username: byId[comment.author_id]?.username || "listener",
      text: comment.body,
      time: Date.parse(comment.created_at),
      comments: [],
    });
  for (const comment of [...comments].sort((a, b) =>
    a.created_at.localeCompare(b.created_at),
  )) {
    const node = nodes.get(comment.id);
    if (comment.parent_id && nodes.has(comment.parent_id))
      nodes.get(comment.parent_id).comments.push(node);
    else {
      if (!roots.has(comment.post_id)) roots.set(comment.post_id, []);
      roots.get(comment.post_id).push(node);
    }
  }
  changed =
    mirror(
      "resonate.communities",
      groups.map((group) => ({
        ...normalizeSharedCommunity(group),
        posts: posts
          .filter((post) => post.community_id === group.id)
          .map((post) => ({
            ...post.data,
            name: String(post.data?.name || "Untitled post"),
            body: String(post.data?.body || ""),
            id: post.data.id || post.id,
            cloudId: post.id,
            username: byId[post.author_id]?.username || "listener",
            comments: roots.get(post.id) || [],
          })),
      })),
    ) || changed;
  const reviewMap = {};
  for (const review of reviews) {
    if (!reviewMap[review.item_id]) reviewMap[review.item_id] = [];
    reviewMap[review.item_id].push({
      id: review.id,
      itemId: review.item_id,
      authorId: review.author_id,
      author: byId[review.author_id]?.displayname || "Listener",
      body: review.body,
      createdAt: review.created_at,
    });
  }
  changed = mirror("resonate.exploreMusic.reviews.v1", reviewMap) || changed;
  if (changed) notify();
}
export async function hydrateUserState(id) {
  const state = checked(
    await cloud
      .from("user_state")
      .select("collections,progress")
      .eq("user_id", id)
      .single(),
  );
  writeCollectionCache(id, state.collections);
  localStorage.setItem(
    `resonate.exploreMusic.progress.v1.${encodeURIComponent(id)}`,
    JSON.stringify(state.progress),
  );
}
const pendingStateWrites = new Map();
export function flushCloudState(userId) {
  return Promise.all(
    [...pendingStateWrites.entries()]
      .filter(([key]) => key.startsWith(userId + ":"))
      .map(([, promise]) => promise),
  );
}
export function saveCloudState(id, field, value) {
  if (!cloud || id === "guest") return Promise.resolve();
  const key = id + ":" + field;
  const pending = (pendingStateWrites.get(key) || Promise.resolve())
    .then(async () => {
      const result = await cloud
        .from("user_state")
        .update({ [field]: value })
        .eq("user_id", id)
        .select("user_id");
      const rows = checked(result);
      if (!rows?.length)
        throw Error("Your collection could not be saved. Please log in again.");
    })
    .catch(cloudError);
  pendingStateWrites.set(key, pending);
  pending.finally(() => {
    if (pendingStateWrites.get(key) === pending) pendingStateWrites.delete(key);
  });
  return pending;
}
export async function createSharedPost(
  communityId,
  { title, content },
  authorId,
) {
  const id = crypto.randomUUID();
  checked(
    await cloud.from("posts").insert({
      id,
      community_id: communityId,
      author_id: authorId,
      data: {
        id,
        name: title.trim(),
        body: content.trim(),
        time: Date.now(),
      },
    }),
  );
  trackCreatedItem(authorId, "createdPosts", id, {
    id,
    type: "post",
    label: title.trim(),
    description: content.trim(),
    communityId,
    postId: id,
    href: `/communities/${communityId}/${id}`,
  });
  await refreshSharedData();
  return id;
}
export async function addSharedReply(postId, parentId, body, authorId) {
  checked(
    await cloud.from("discussions").insert({
      id: crypto.randomUUID(),
      post_id: postId,
      parent_id: parentId,
      body: body.trim(),
      author_id: authorId,
    }),
  );
  await refreshSharedData();
}
export async function addSharedReview(itemId, review) {
  checked(
    await cloud.from("reviews").insert({
      id: review.id,
      item_id: itemId,
      author_id: review.authorId,
      body: review.body,
    }),
  );
  trackCreatedItem(review.authorId, "createdReviews", review.id, {
    id: review.id,
    type: "review",
    label: review.targetLabel || "My review",
    targetLabel: review.targetLabel || "",
    description: review.body,
    itemId,
  });
  await refreshSharedData();
}

export function trackCreatedItem(userId, field, id, record) {
  const next = writeCollectionCache(
    userId,
    addCollectionEntry(readCollectionCache(userId), field, id, record),
  );
  saveCloudState(userId, "collections", next);
  return next;
}
