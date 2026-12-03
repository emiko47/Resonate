import { useEffect, useState } from "react";
import {
  collectionsChangedEvent,
  collectionCacheKey,
  readCollectionCache,
} from "./CollectionStore";
export function useUserCollections(userId = "guest") {
  const [collections, setCollections] = useState(() =>
    readCollectionCache(userId),
  );
  useEffect(() => {
    function refresh(event) {
      if (
        event?.type === "storage" &&
        event.key !== collectionCacheKey(userId) &&
        event.key !== null
      )
        return;
      if (event?.detail?.userId && event.detail.userId !== userId) return;
      const next = readCollectionCache(userId);
      setCollections((previous) =>
        JSON.stringify(previous) === JSON.stringify(next) ? previous : next,
      );
    }
    refresh();
    window.addEventListener(collectionsChangedEvent, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(collectionsChangedEvent, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [userId]);
  return [collections, setCollections];
}
