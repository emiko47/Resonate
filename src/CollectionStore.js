import { normalizeCollections } from "./CollectionState";
import { getJsonItem, setJsonItem, usersStorageKey } from "./mockdata/MockDataStorage";
export const collectionsChangedEvent = "resonate-collections-changed";
export const collectionCacheKey = (id) => `resonate.collections.v1.${id}`;
export function readCollectionCache(id = "guest") {
  try {
    const raw = localStorage.getItem(collectionCacheKey(id));
    if (raw !== null) return normalizeCollections(JSON.parse(raw));
    const cachedUsers = JSON.parse(
      localStorage.getItem("resonate.users") || "[]",
    );
    const username =
      (Array.isArray(cachedUsers) ? cachedUsers : []).find(
        (user) => user.id === id,
      )?.username || id;
    return normalizeCollections(
      getJsonItem(usersStorageKey).find((user) => user.username === username)?.collections,
    );
  } catch {
    return normalizeCollections();
  }
}
export function writeCollectionCache(id, value) {
  const collections = normalizeCollections(value);
  const json = JSON.stringify(collections);
  if (localStorage.getItem(collectionCacheKey(id)) !== json) {
    localStorage.setItem(collectionCacheKey(id), json);
    window.dispatchEvent(
      new CustomEvent(collectionsChangedEvent, { detail: { userId: id } }),
    );
  }
  const users = getJsonItem(usersStorageKey);
  if (Array.isArray(users)) {
    const user = users.find((entry) => entry.id === id);
    if (user) {
      user.collections = collections;
      setJsonItem(usersStorageKey, users);
    }
  }
  return collections;
}
