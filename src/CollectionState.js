export const collectionListFields = [
  "savedDiscussions",
  "savedReviews",
  "createdReviews",
  "savedMusic",
  "likedSongs",
  "savedGenres",
  "savedSubgenres",
  "savedNiches",
  "followedUsers",
  "followedArtists",
  "createdPosts",
  "createdEvents",
];
export function emptyCollections() {
  return {
    ...Object.fromEntries(collectionListFields.map((field) => [field, []])),
    itemsById: {},
  };
}
export function normalizeCollections(value) {
  const saved =
    value && typeof value === "object" && !Array.isArray(value) ? value : {};
  return {
    ...saved,
    ...Object.fromEntries(
      collectionListFields.map((field) => [
        field,
        Array.isArray(saved[field]) ? [...saved[field]] : [],
      ]),
    ),
    itemsById:
      saved.itemsById &&
      typeof saved.itemsById === "object" &&
      !Array.isArray(saved.itemsById)
        ? { ...saved.itemsById }
        : {},
  };
}
export function addCollectionEntry(collections, field, id, record) {
  if (!collectionListFields.includes(field)) throw Error("Unknown collection.");
  const current = normalizeCollections(collections);
  const hasItem = current[field].some(
    (item) => String(typeof item === "object" ? item?.id : item) === String(id),
  );
  return {
    ...current,
    [field]: hasItem ? current[field] : [...current[field], id],
    itemsById: { ...current.itemsById, ...(record ? { [id]: record } : {}) },
  };
}
