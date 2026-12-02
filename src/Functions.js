import { readCollectionCache, writeCollectionCache } from "./CollectionStore";
import { cloud } from "./CloudClient";
import {
  saveCloudState,
  addSharedReview,
  cloudError,
  trackCreatedItem,
} from "./SharedData";
function formatTimeAgo(timestamp) {
  const ms = new Date() - new Date(timestamp);
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days > 1 ? "s" : ""} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  return "just now";
}

function formatTimeAgoOrDate(timestamp) {
  const ms = new Date() - new Date(timestamp);
  if (Math.floor(ms / 86400000) === 0) {
    return formatTimeAgo(timestamp);
  } else {
    return new Date(timestamp).toLocaleDateString("en-CA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }
}

function stringToColour(str) {
  str = typeof str === "string" ? str : "";
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  const colours = ["#FFE0C7", "#EEE8DA", "#F4EEDC", "#E2DFD5", "#FFD0AD"];
  const colour = colours[Math.abs(hash) % colours.length];
  return colour;
}

function calculateDropdownPosition(event) {
  const newPosition = {};
  const targetX = event.pageX;
  if (targetX < document.documentElement.scrollWidth * 0.75) {
    newPosition.left = `${targetX}px`;
  } else {
    newPosition.right = `${document.documentElement.scrollWidth - targetX}px`;
  }
  const targetY = event.pageY;
  if (targetY < document.documentElement.scrollHeight * 0.75) {
    newPosition.top = `${targetY}px`;
  } else {
    newPosition.bottom = `${document.documentElement.scrollHeight - targetY}px`;
  }
  return newPosition;
}

function communityMatchesFilters(community, text, genres) {
  community = {
    ...community,
    name: String(community?.name || ""),
    description: String(community?.description || ""),
    tags: Array.isArray(community?.tags) ? community.tags : [],
  };
  text = typeof text === "string" ? text : "";
  genres = Array.isArray(genres) ? genres : [];
  let matchesText =
    !text ||
    community.name.toLowerCase().includes(text.toLowerCase()) ||
    community.description.toLowerCase().includes(text.toLowerCase());
  let matchesGenres = genres.length === 0;
  for (let i = 0; i < genres.length; i++) {
    if (community.tags.includes(genres[i])) {
      matchesGenres = true;
    }
  }
  return matchesText && matchesGenres;
}

const exploreProgressPrefix = "resonate.exploreMusic.progress.v1";
const exploreReviewsKey = "resonate.exploreMusic.reviews.v1";

function readStoredObject(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved && typeof saved === "object" && !Array.isArray(saved)
      ? saved
      : {};
  } catch {
    return {};
  }
}

function readExploreProgress(userId = "guest") {
  return readStoredObject(
    `${exploreProgressPrefix}.${encodeURIComponent(userId)}`,
  );
}

function writeExploreProgress(userId = "guest", progress = {}) {
  saveCloudState(userId, "progress", progress);
  try {
    localStorage.setItem(
      `${exploreProgressPrefix}.${encodeURIComponent(userId)}`,
      JSON.stringify(progress),
    );
  } catch {}
}

function readItemReviews(itemId) {
  const reviews = readStoredObject(exploreReviewsKey)[itemId];
  return Array.isArray(reviews) ? reviews : [];
}

function addItemReview(itemId, review) {
  if (cloud) {
    addSharedReview(itemId, review).catch(cloudError);
    return [...readItemReviews(itemId), review];
  }
  const allReviews = readStoredObject(exploreReviewsKey);
  const itemReviews = Array.isArray(allReviews[itemId])
    ? allReviews[itemId]
    : [];
  const nextItemReviews = [...itemReviews, review];
  try {
    localStorage.setItem(
      exploreReviewsKey,
      JSON.stringify({ ...allReviews, [itemId]: nextItemReviews }),
    );
  } catch {}
  trackCreatedItem(review.authorId || "guest", "createdReviews", review.id, {
    id: review.id,
    type: "review",
    label: review.targetLabel || "My review",
    targetLabel: review.targetLabel || "",
    description: review.body,
    itemId,
  });
  return nextItemReviews;
}

function readUserCollections(userId = "guest") {
  return readCollectionCache(userId);
}

function toggleUserCollectionItem(userId, collectionName, itemId, itemRecord) {
  const collections = readUserCollections(userId);
  const currentItems = Array.isArray(collections[collectionName])
    ? collections[collectionName]
    : [];
  const isSameItem = (entry) => {
    const storedId =
      entry && typeof entry === "object"
        ? entry.id ||
          (entry.communityId && entry.postId
            ? `${entry.communityId}:${entry.postId}`
            : "")
        : entry;
    return String(storedId) === String(itemId);
  };
  const nextItems = currentItems.some(isSameItem)
    ? currentItems.filter((entry) => !isSameItem(entry))
    : [...currentItems, itemId];
  const nextCollections = {
    ...collections,
    [collectionName]: nextItems,
    itemsById: {
      ...(collections.itemsById || {}),
      ...(itemRecord ? { [itemId]: itemRecord } : {}),
    },
  };

  writeCollectionCache(userId, nextCollections);

  saveCloudState(userId, "collections", nextCollections);
  return nextCollections;
}

async function searchExploreMusic(query, type = "all") {
  const entity = type === "artist" ? "musicArtist" : "song";
  const parameters = new URLSearchParams({
    term: query,
    entity,
    limit: "24",
    media: "music",
  });
  const response = await fetch(
    `https://itunes.apple.com/search?${parameters.toString()}`,
  );
  if (!response.ok) throw new Error("Music search is temporarily unavailable.");

  const { results = [] } = await response.json();
  return results.map((result) => {
    const isArtist = entity === "musicArtist";
    return {
      id: `itunes-${isArtist ? "artist" : "song"}-${isArtist ? result.artistId : result.trackId}`,
      type: isArtist ? "artist" : "song",
      label: isArtist ? result.artistName : result.trackName,
      artist: isArtist ? result.artistName : result.artistName,
      genre: result.primaryGenreName || "",
      image: result.artworkUrl100 || "",
      album: result.collectionName || "",
      releaseDate: result.releaseDate || "",
      sourceUrl: isArtist ? result.artistViewUrl : result.trackViewUrl,
      niche: "",
      subgenre: "",
    };
  });
}

async function searchSimilarExploreMusic(item, categories) {
  const categoryFields = {
    Artists: [item.artist],
    Instruments: item.similarityTags?.instruments,
    "Lyrical Content": item.similarityTags?.lyricalThemes,
    Genre: [item.genre],
    Mood: item.similarityTags?.moods,
    "Production Style": item.similarityTags?.productionStyles,
    Niche: [item.niche, item.subgenre],
  };
  const searches = categories.map(async (category) => {
    const terms = (categoryFields[category] || []).filter(Boolean);
    const query = (terms.length ? terms : [item.genre])
      .filter(Boolean)
      .join(" ");
    if (!query) return [];
    const results = await searchExploreMusic(query, "song");
    return results.map((result) => ({ ...result, matchCategory: category }));
  });
  const results = await Promise.all(searches);
  const uniqueResults = new Map();
  results.flat().forEach((result) => {
    if (result.id !== item.id && !uniqueResults.has(result.id)) {
      uniqueResults.set(result.id, result);
    }
  });
  return [...uniqueResults.values()].slice(0, 24);
}

export {
  formatTimeAgo,
  formatTimeAgoOrDate,
  stringToColour,
  calculateDropdownPosition,
  communityMatchesFilters,
  readExploreProgress,
  writeExploreProgress,
  readItemReviews,
  addItemReview,
  readUserCollections,
  toggleUserCollectionItem,
  searchExploreMusic,
  searchSimilarExploreMusic,
};
