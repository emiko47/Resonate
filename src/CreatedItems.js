import { addCollectionEntry } from "./CollectionState";
import { readCollectionCache, writeCollectionCache } from "./CollectionStore";
export function trackCreatedItem(userId, field, id, record) {
  const next = writeCollectionCache(
    userId,
    addCollectionEntry(readCollectionCache(userId), field, id, record),
  );
  return next;
}
