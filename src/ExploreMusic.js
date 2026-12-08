import MusicArtwork from "./MusicArtwork";
import catalogArtwork from "./mockdata/CatalogArtwork.json";
import { useUserCollections } from "./CollectionHooks";
import { useEffect, useRef, useState } from "react";
import { useDemoAuth } from "./DemoAuth";
import {
  addItemReview,
  readExploreProgress,
  readItemReviews,
  searchExploreMusic,
  toggleUserCollectionItem,
  writeExploreProgress,
} from "./Functions";
import {
  exploreItems as curatedItems,
  exploreTypes,
} from "./mockdata/ExploreMusic";
import "./cssfiles/exploremusic.css";

const collectionForType = {
  song: "savedMusic",
  artist: "followedArtists",
  genre: "savedGenres",
  subgenre: "savedSubgenres",
  niche: "savedNiches",
};

const streamingProviders = {
  Spotify: "https://img.icons8.com/ios-filled/50/spotify.png",
  YouTube: "https://img.icons8.com/ios-filled/50/youtube-play.png",
  "Apple Music": "https://img.icons8.com/ios-filled/50/apple-music.png",
};

const withArtwork = (item) => ({ ...item, ...(catalogArtwork[item.id] || {}) });
const exploreItems = curatedItems.map(withArtwork);

const initialSongs = [
  {
    id: 1,
    title: "Middle Child",
    artist: "J. Cole",
    image: "",
  },
  {
    id: 2,
    title: "Redbone",
    artist: "Childish Gambino",
    image: "",
  },
  {
    id: 3,
    title: "Nights",
    artist: "Frank Ocean",
    image: "",
  },
  {
    id: 4,
    title: "After Hours",
    artist: "The Weeknd",
    image: "",
  },
  {
    id: 5,
    title: "Self Care",
    artist: "Mac Miller",
    image: "",
  },
  {
    id: 6,
    title: "PRIDE.",
    artist: "Kendrick Lamar",
    image: "",
  },
].map(withArtwork);

const similarSongs = [
  {
    id: 7,
    title: "No Role Modelz",
    artist: "J. Cole",
    image: "",
  },
  {
    id: 8,
    title: "WUSYANAME",
    artist: "Tyler, The Creator",
    image: "",
  },
  {
    id: 9,
    title: "2009",
    artist: "Mac Miller",
    image: "",
  },
  {
    id: 10,
    title: "Crew",
    artist: "GoldLink",
    image: "",
  },
  {
    id: 11,
    title: "Come Through and Chill",
    artist: "Miguel",
    image: "",
  },
  {
    id: 12,
    title: "The Box",
    artist: "Roddy Ricch",
    image: "",
  },
  {
    id: 13,
    title: "Pink + White",
    artist: "Frank Ocean",
    image: "",
  },
  {
    id: 14,
    title: "Location",
    artist: "Khalid",
    image: "",
  },
].map(withArtwork);

function SongTile({
  song,
  saved,
  onToggleSave,
  liked = false,
  onToggleLike,
  onProviderSearch,
  onFindSimilar,
  onShare,
  onReview,
}) {
  const title = song.title || song.label;
  const itemType = song.type || "song";
  const tags = [song.genre, song.subgenre, song.niche]
    .filter(Boolean)
    .join(" · ");
  const actionLabel = itemType === "artist" ? "Follow" : "Save";
  const removeLabel = itemType === "artist" ? "Unfollow" : "Remove";
  return (
    <div className="tile">
      <div className="streamingPlatforms" aria-label="Streaming services">
        {Object.entries(streamingProviders).map(([provider, icon]) => (
          <button
            key={provider}
            className="platformButton"
            type="button"
            aria-label={`Search ${title} on ${provider}`}
            title={`Search on ${provider}`}
            onClick={() => onProviderSearch(song, provider)}
          >
            <img src={icon} alt="" />
          </button>
        ))}
      </div>

      <MusicArtwork item={song} className="albumArt" />

      <div className="songInfo">
        <p className="songTitle">{title}</p>
        {song.artist && <p className="artistName">{song.artist}</p>}
        {tags && <p className="itemTags">{tags}</p>}
      </div>

      <div className="helpButtons">
        <div className="helpButtonLeft">
          {itemType === "song" && onToggleLike && (
            <button
              type="button"
              className={`iconButtonEM ${liked ? "isSaved" : ""}`}
              aria-label={`${liked ? "Unlike" : "Like"} ${title}`}
              aria-pressed={liked}
              title={liked ? "Unlike song" : "Like song"}
              onClick={() => onToggleLike(song)}
            >
              <span aria-hidden="true">{liked ? "♥" : "♡"}</span>
            </button>
          )}
          <button
            className={`iconButtonEM ${saved ? "isSaved" : ""}`}
            type="button"
            aria-label={`${saved ? removeLabel : actionLabel} ${title}`}
            aria-pressed={saved}
            title={
              saved
                ? "Remove from collection"
                : itemType === "artist"
                  ? "Follow artist"
                  : "Save to collection"
            }
            onClick={() => onToggleSave(song)}
          >
            <img
              src="https://img.icons8.com/ios/50/bookmark-ribbon--v1.png"
              alt=""
            />
          </button>
        </div>

        <div className="helpButtonRight">
          <button
            className="iconButtonEM"
            type="button"
            aria-label={`Review ${title}`}
            title="See Reviews"
            onClick={() => onReview(song)}
          >
            <img src="https://img.icons8.com/windows/32/chat.png" alt="" />
          </button>

          <button
            className="iconButtonEM"
            type="button"
            aria-label={`Share ${title}`}
            title={`Share ${itemType}`}
            onClick={() => onShare(song)}
          >
            <img
              src="https://img.icons8.com/material-outlined/24/share-rounded.png"
              alt=""
            />
          </button>

          {itemType === "song" && (
            <button
              className="iconButtonEM"
              type="button"
              aria-label={`Find songs similar to ${title}`}
              title="Find similar songs"
              onClick={() => onFindSimilar(song)}
            >
              <img src="https://img.icons8.com/ios/50/search--v1.png" alt="" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ExploreMusicPage({ userId, session }) {
  const [savedProgress] = useState(() => readExploreProgress(userId));
  const initialSearchHistory = Array.isArray(savedProgress.searchHistory)
    ? savedProgress.searchHistory
        .filter(
          (entry) =>
            entry &&
            typeof entry.query === "string" &&
            Array.isArray(entry.results) &&
            ["all", ...exploreTypes].includes(entry.typeFilter),
        )
        .slice(-8)
    : [];
  const [collections, setCollections] = useUserCollections(userId);
  const [providerPrompt, setProviderPrompt] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(
    () => savedProgress.isSimilarModalOpen || false,
  );
  const [selectedSong, setSelectedSong] = useState(
    () => savedProgress.selectedSong || null,
  );
  const [hasSearched, setHasSearched] = useState(
    () => savedProgress.hasSearched || false,
  );
  const [searchCategories, setSearchCategories] = useState(() =>
    Array.isArray(savedProgress.searchCategories)
      ? savedProgress.searchCategories
      : [],
  );
  const [searchQuery, setSearchQuery] = useState(
    () => savedProgress.searchQuery || "",
  );
  const [similarQuery, setSimilarQuery] = useState(
    () => savedProgress.similarQuery || "",
  );
  const [typeFilter, setTypeFilter] = useState(() =>
    ["all", ...exploreTypes].includes(savedProgress.typeFilter)
      ? savedProgress.typeFilter
      : "song",
  );
  const [remoteItems, setRemoteItems] = useState(() =>
    Array.isArray(savedProgress.remoteItems) ? savedProgress.remoteItems : [],
  );
  const [hasCatalogSearch, setHasCatalogSearch] = useState(
    () => savedProgress.hasCatalogSearch || false,
  );
  const [searchHistory, setSearchHistory] = useState(
    () => initialSearchHistory,
  );
  const [historyIndex, setHistoryIndex] = useState(() =>
    Number.isInteger(savedProgress.historyIndex) &&
    savedProgress.historyIndex >= 0 &&
    savedProgress.historyIndex < initialSearchHistory.length
      ? savedProgress.historyIndex
      : initialSearchHistory.length - 1,
  );
  const searchRequestRef = useRef(0);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [reviewItem, setReviewItem] = useState(
    () => savedProgress.reviewItem || null,
  );
  const [reviewModalOpen, setReviewModalOpen] = useState(
    () => savedProgress.reviewModalOpen || false,
  );
  const [reviewComposerOpen, setReviewComposerOpen] = useState(
    () => savedProgress.reviewComposerOpen || false,
  );
  const [reviewText, setReviewText] = useState(
    () => savedProgress.reviewText || "",
  );
  const [itemReviews, setItemReviews] = useState(() =>
    Array.isArray(savedProgress.itemReviews) ? savedProgress.itemReviews : [],
  );
  const [expandedReviews, setExpandedReviews] = useState(
    () =>
      new Set(
        Array.isArray(savedProgress.expandedReviews)
          ? savedProgress.expandedReviews
          : [],
      ),
  );
  const [reviewError, setReviewError] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const toastTimeoutRef = useRef(null);

  useEffect(() => {
    writeExploreProgress(userId, {
      isSimilarModalOpen: isModalOpen,
      selectedSong,
      hasSearched,
      searchCategories,
      searchQuery,
      similarQuery,
      typeFilter,
      remoteItems,
      hasCatalogSearch,
      searchHistory,
      historyIndex,
      reviewItem,
      reviewModalOpen,
      reviewComposerOpen,
      reviewText,
      itemReviews,
      expandedReviews: [...expandedReviews],
    });
  }, [
    userId,
    isModalOpen,
    selectedSong,
    hasSearched,
    searchCategories,
    searchQuery,
    similarQuery,
    typeFilter,
    remoteItems,
    hasCatalogSearch,
    searchHistory,
    historyIndex,
    reviewItem,
    reviewModalOpen,
    reviewComposerOpen,
    reviewText,
    itemReviews,
    expandedReviews,
  ]);

  useEffect(
    () => () => window.clearTimeout(toastTimeoutRef.current),
    [],
  );

  const openSimilarModal = (song) => {
    setSelectedSong(song);
    setIsModalOpen(true);
    setHasSearched(false);
    setSearchCategories([]);
    setSimilarQuery("");
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setHasSearched(false);
  };

  const toggleCategory = (category) => {
    setSearchCategories((previousCategories) =>
      previousCategories.includes(category)
        ? previousCategories.filter((item) => item !== category)
        : [...previousCategories, category],
    );
  };

  const handleFind = (event) => {
    event.preventDefault();

    // Demonstration only: display the hardcoded results.
    setHasSearched(true);
  };

  const searchCatalog = async (rawQuery, selectedType) => {
    const query = rawQuery.trim();
    if (!query) return;
    const requestId = ++searchRequestRef.current;
    setSearchError("");
    setIsSearching(true);
    const queryLower = query.toLowerCase();
    const localResults = exploreItems.filter((item) => {
      const matchesType = selectedType === "all" || item.type === selectedType;
      const text = [
        item.label,
        item.artist,
        item.genre,
        item.subgenre,
        item.niche,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesType && text.includes(queryLower);
    });
    const liveTypes =
      selectedType === "all"
        ? ["song", "artist"]
        : ["song", "artist"].includes(selectedType)
          ? [selectedType]
          : [];
    const responses = await Promise.all(
      liveTypes.map((type) =>
        searchExploreMusic(query, type)
          .then((items) => ({ items, failed: false }))
          .catch(() => ({ items: [], failed: true })),
      ),
    );
    if (requestId !== searchRequestRef.current) return;

    const liveResults = responses.flatMap((response) => response.items);
    const merged = [...localResults, ...liveResults];
    const results = [
      ...new Map(merged.map((item) => [item.id, item])).values(),
    ];
    setRemoteItems(results);
    setHasCatalogSearch(true);
    setSearchError(
      responses.some((response) => response.failed)
        ? "Some iTunes results could not be loaded. Showing available matches."
        : "",
    );
    setIsSearching(false);

    const nextHistory = [
      ...searchHistory.slice(0, historyIndex + 1),
      { query, typeFilter: selectedType, results },
    ].slice(-8);
    setSearchHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
  };

  const handleCatalogSearch = (event) => {
    event.preventDefault();
    searchCatalog(searchQuery, typeFilter);
  };

  const handleTypeFilterChange = (event) => {
    const nextType = event.target.value;
    setTypeFilter(nextType);
    if (hasCatalogSearch && searchQuery.trim()) {
      searchCatalog(searchQuery, nextType);
    } else {
      setHasCatalogSearch(false);
      setRemoteItems([]);
    }
  };

  const restoreSearch = (index) => {
    const entry = searchHistory[index];
    if (!entry) return;
    searchRequestRef.current += 1;
    setHistoryIndex(index);
    setSearchQuery(entry.query);
    setTypeFilter(entry.typeFilter);
    setRemoteItems(entry.results);
    setHasCatalogSearch(true);
    setSearchError("");
    setIsSearching(false);
  };

  const clearSearch = () => {
    searchRequestRef.current += 1;
    setSearchQuery("");
    setTypeFilter("all");
    setRemoteItems([]);
    setHasCatalogSearch(false);
    setHistoryIndex(-1);
    setSearchError("");
    setIsSearching(false);
  };

  const handlePreviousSearch = () => {
    if (historyIndex > 0) restoreSearch(historyIndex - 1);
    else clearSearch();
  };

  const defaultItems =
    typeFilter === "all"
      ? [...initialSongs, ...exploreItems]
      : typeFilter === "song"
        ? [
            ...initialSongs,
            ...exploreItems.filter((item) => item.type === "song"),
          ]
        : exploreItems.filter((item) => item.type === typeFilter);
  const visibleItems = hasCatalogSearch ? remoteItems : defaultItems;

  const isItemSaved = (item) => {
    const itemType = item.type || "song";
    const collectionName = collectionForType[itemType] || "savedMusic";
    return (collections[collectionName] || []).some((entry) => {
      const savedId = entry && typeof entry === "object" ? entry.id : entry;
      return String(savedId) === String(item.id);
    });
  };

  const showToast = (message) => {
    window.clearTimeout(toastTimeoutRef.current);
    setToastMessage(message);
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMessage("");
    }, 2500);
  };

  const handleToggleSave = (item) => {
    const itemType = item.type || "song";
    const collectionName = collectionForType[itemType] || "savedMusic";
    const wasSaved = isItemSaved(item);
    const collectionLabel = {
      savedMusic: "Saved Music",
      followedArtists: "Following",
      savedGenres: "Saved Genres",
      savedSubgenres: "Saved Subgenres",
      savedNiches: "Saved Niches",
    }[collectionName];
    setCollections(
      toggleUserCollectionItem(userId, collectionName, item.id, {
        ...item,
        type: itemType,
        label: item.label || item.title,
      }),
    );
    const label = item.label || item.title || "Item";
    showToast(
      `${wasSaved ? "Removed" : "Added"} ${label} ${wasSaved ? "from" : "to"} ${collectionLabel}.`,
    );
  };

  const isItemLiked = (item) =>
    (collections.likedSongs || []).some((entry) => {
      const likedId = entry && typeof entry === "object" ? entry?.id : entry;
      return String(likedId) === String(item.id);
    });

  const handleToggleLike = (item) => {
    const wasLiked = isItemLiked(item);
    setCollections(
      toggleUserCollectionItem(userId, "likedSongs", item.id, {
        ...item,
        type: "song",
        label: item.label || item.title,
      }),
    );
    const label = item.label || item.title || "Song";
    showToast(
      `${wasLiked ? "Removed" : "Added"} ${label} ${wasLiked ? "from" : "to"} Liked Songs.`,
    );
  };

  const confirmProviderSearch = () => {
    if (!providerPrompt) return;
    const { item, provider } = providerPrompt;
    const query = [item.title || item.label, item.artist]
      .filter(Boolean)
      .join(" ");
    const encodedQuery = encodeURIComponent(query);
    const searchUrls = {
      Spotify: `https://open.spotify.com/search/${encodedQuery}`,
      YouTube: `https://www.youtube.com/results?search_query=${encodedQuery}`,
      "Apple Music": `https://music.apple.com/search?term=${encodedQuery}`,
    };
    window.open(searchUrls[provider], "_blank", "noopener,noreferrer");
    setProviderPrompt(null);
  };

  const openReviews = (item) => {
    const reviews = [
      ...(Array.isArray(item.reviews) ? item.reviews : []),
      ...readItemReviews(item.id),
    ];
    setReviewItem({ ...item, reviews });
    setItemReviews(reviews);
    setReviewModalOpen(true);
    setReviewComposerOpen(false);
    setReviewError("");
    setExpandedReviews(new Set());
  };

  const submitReview = (event) => {
    event.preventDefault();
    const body = reviewText.trim();
    if (!body || !reviewItem) {
      setReviewError("Write a review before posting.");
      return;
    }
    const review = {
      id: `review-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      itemId: String(reviewItem.id),
      authorId: session?.id || "guest",
      author: session?.displayname || "Guest listener",
      targetLabel: reviewItem.title || reviewItem.label || "Music",
      body,
      createdAt: new Date().toISOString(),
    };
    const updatedReviews = addItemReview(String(reviewItem.id), review);
    setItemReviews(updatedReviews);
    setReviewItem((item) =>
      item ? { ...item, reviews: updatedReviews } : item,
    );
    setReviewText("");
    setReviewComposerOpen(false);
    setReviewError("");
  };

  const toggleReview = (reviewId) => {
    setExpandedReviews((previous) => {
      const next = new Set(previous);
      if (next.has(reviewId)) next.delete(reviewId);
      else next.add(reviewId);
      return next;
    });
  };

  const handleShare = (song) => {
    showToast("Link copied successfully");
  };

  return (
    <div className="exploreMusic">
      <form
        className="exploreSearch"
        role="search"
        onSubmit={handleCatalogSearch}
      >
        <label className="visuallyHidden" htmlFor="exploreCatalogSearch">
          Search artists, songs, genres, subgenres, and niches
        </label>
        <input
          id="exploreCatalogSearch"
          type="search"
          placeholder="Search music and niche tags"
          value={searchQuery}
          onChange={(event) => {
            if (!event.target.value) clearSearch();
            else setSearchQuery(event.target.value);
          }}
        />
        <label className="visuallyHidden" htmlFor="exploreTypeFilter">
          Filter by item type
        </label>
        <select
          id="exploreTypeFilter"
          aria-label="Filter by item type"
          value={typeFilter}
          onChange={handleTypeFilterChange}
        >
          <option value="all">All types</option>
          {exploreTypes.map((type) => (
            <option key={type} value={type}>
              {type === "subgenre"
                ? "Subgenres"
                : `${type[0].toUpperCase()}${type.slice(1)}s`}
            </option>
          ))}
        </select>
        <button
          className="findButton"
          type="submit"
          disabled={isSearching || !searchQuery.trim()}
        >
          {isSearching ? "Searching..." : "Search"}
        </button>
      </form>
      {(hasCatalogSearch ||
        isSearching ||
        searchQuery ||
        typeFilter !== "all") && (
        <div className="activeMusicSearch">
          <span>
            {hasCatalogSearch ? "Showing search results" : "Search and filters"}
          </span>
          <button
            type="button"
            className="searchTrailBack"
            onClick={clearSearch}
          >
            Clear search & filters <span aria-hidden="true">×</span>
          </button>
        </div>
      )}
      {(searchHistory.length > 0 || hasCatalogSearch) && (
        <nav className="searchTrail" aria-label="Recent searches">
          <button
            className="searchTrailBack"
            type="button"
            onClick={handlePreviousSearch}
            disabled={!hasCatalogSearch && !isSearching}
            aria-label="Back to previous search results"
            title="Back to previous search results"
          >
            <span aria-hidden="true">&#8592;</span>
            Back
          </button>
          <ol>
            {searchHistory.map((entry, index) => {
              const label =
                entry.typeFilter === "all"
                  ? "All"
                  : `${entry.typeFilter[0].toUpperCase()}${entry.typeFilter.slice(1)}${entry.typeFilter === "subgenre" ? "s" : "s"}`;
              return (
                <li key={`${entry.query}-${entry.typeFilter}-${index}`}>
                  <button
                    type="button"
                    aria-label={`${entry.query} (${label})`}
                    aria-current={
                      hasCatalogSearch && index === historyIndex
                        ? "page"
                        : undefined
                    }
                    onClick={() => restoreSearch(index)}
                  >
                    <span>{entry.query}</span>
                    <small>{label}</small>
                  </button>
                </li>
              );
            })}
          </ol>
          {searchHistory.length > 0 && (
            <button
              type="button"
              className="searchTrailBack clearSearchHistory"
              disabled={isSearching}
              onClick={() => {
                setSearchHistory([]);
                setHistoryIndex(-1);
              }}
            >
              Clear search history
            </button>
          )}
        </nav>
      )}
      {(searchError ||
        (hasCatalogSearch && remoteItems.length === 0 && !isSearching)) && (
        <p className="catalogNotice" role={searchError ? "alert" : "status"}>
          {searchError || "No iTunes results found for this search."}
        </p>
      )}

      <div className="tileContainer">
        {visibleItems.map((song) => (
          <SongTile
            key={song.id}
            song={song}
            saved={isItemSaved(song)}
            onToggleSave={handleToggleSave}
            liked={isItemLiked(song)}
            onToggleLike={handleToggleLike}
            onProviderSearch={(item, provider) =>
              setProviderPrompt({ item, provider })
            }
            onFindSimilar={openSimilarModal}
            onShare={handleShare}
            onReview={openReviews}
          />
        ))}
      </div>

      {reviewModalOpen && reviewItem && (
        <div
          className="modalOverlay reviewModalOverlay"
          onClick={() => setReviewModalOpen(false)}
        >
          <section
            className="itemReviewsModal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="itemReviewTitle"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="itemReviewsHeader">
              <button
                className="reviewBackButton"
                type="button"
                onClick={() => setReviewModalOpen(false)}
              >
                Back to results
              </button>
              <span>Item reviews</span>
              <button
                className="closeModalButton"
                type="button"
                aria-label="Close reviews"
                onClick={() => setReviewModalOpen(false)}
              >
                &times;
              </button>
            </header>

            <div className="itemReviewsContent">
              <section
                className="reviewItemDetails"
                aria-labelledby="itemReviewTitle"
              >
                {reviewItem.image ? (
                  <img
                    className="reviewArtwork"
                    src={reviewItem.image}
                    alt={`${reviewItem.title || reviewItem.label} artwork`}
                  />
                ) : (
                  <div
                    className="reviewArtwork artworkFallback"
                    aria-hidden="true"
                  >
                    {(reviewItem.title || reviewItem.label || "♪")
                      .slice(0, 1)
                      .toUpperCase()}
                  </div>
                )}
                <div className="reviewItemCopy">
                  <span className="itemType">{reviewItem.type || "song"}</span>
                  <h2 id="itemReviewTitle">
                    {reviewItem.title || reviewItem.label}
                  </h2>
                  {reviewItem.artist && (
                    <p className="artistName">{reviewItem.artist}</p>
                  )}
                  {reviewItem.album && (
                    <p className="reviewItemExtra">Album: {reviewItem.album}</p>
                  )}
                  {reviewItem.genre && (
                    <p className="reviewItemExtra">Genre: {reviewItem.genre}</p>
                  )}
                  {reviewItem.releaseDate && (
                    <p className="reviewItemExtra">
                      Released{" "}
                      {new Date(reviewItem.releaseDate).toLocaleDateString()}
                    </p>
                  )}
                  {reviewItem.description && (
                    <p className="reviewItemExtra">{reviewItem.description}</p>
                  )}
                  {reviewItem.sourceUrl && (
                    <a
                      href={reviewItem.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open in Apple Music
                    </a>
                  )}
                </div>
              </section>

              <section
                className="itemReviewList"
                aria-labelledby="itemReviewListTitle"
              >
                <div className="itemReviewListHeading">
                  <h3 id="itemReviewListTitle">Listener reviews</h3>
                  <span>{itemReviews.length}</span>
                </div>
                {itemReviews.length ? (
                  <div className="itemReviewEntries">
                    {[...itemReviews]
                      .sort(
                        (a, b) =>
                          new Date(b.createdAt || 0) -
                          new Date(a.createdAt || 0),
                      )
                      .map((review, index) => {
                        const reviewId =
                          review.id || `${review.author}-${index}`;
                        const body = review.body || review.description || "";
                        const expanded = expandedReviews.has(reviewId);
                        const reviewDate = review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString(
                              undefined,
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              },
                            )
                          : "Date not provided";
                        return (
                          <article className="itemReviewEntry" key={reviewId}>
                            <header>
                              <strong>
                                {review.author ||
                                  review.authorName ||
                                  "Listener"}
                              </strong>
                              <button
                                type="button"
                                className="reviewExpandButton"
                                aria-label={`${collections.savedReviews.includes(reviewId) ? "Unsave" : "Save"} review by ${review.author || review.authorName || "Listener"}`}
                                aria-pressed={collections.savedReviews.includes(
                                  reviewId,
                                )}
                                onClick={() =>
                                  setCollections(
                                    toggleUserCollectionItem(
                                      userId,
                                      "savedReviews",
                                      reviewId,
                                      {
                                        id: reviewId,
                                        type: "review",
                                        label: `Review of ${reviewItem.title || reviewItem.label}`,
                                        targetLabel:
                                          reviewItem.title || reviewItem.label,
                                        description: body,
                                        itemId: String(reviewItem.id),
                                      },
                                    ),
                                  )
                                }
                              >
                                {collections.savedReviews.includes(reviewId)
                                  ? "Saved"
                                  : "Save review"}
                              </button>
                              <time dateTime={review.createdAt || undefined}>
                                {reviewDate}
                              </time>
                            </header>
                            <p
                              className={
                                !expanded && body.length > 300
                                  ? "reviewBody isCollapsed"
                                  : "reviewBody"
                              }
                            >
                              {body}
                            </p>
                            {body.length > 300 && (
                              <button
                                className="reviewExpandButton"
                                type="button"
                                aria-expanded={expanded}
                                onClick={() => toggleReview(reviewId)}
                              >
                                {expanded ? "Show less" : "Read full review"}
                              </button>
                            )}
                          </article>
                        );
                      })}
                  </div>
                ) : (
                  <p className="noItemReviews">
                    No Reviews for this {reviewItem.type || "song"}.
                  </p>
                )}
              </section>

              {reviewComposerOpen && (
                <form
                  className="reviewForm itemReviewComposer"
                  id="itemReviewForm"
                  onSubmit={submitReview}
                >
                  <label htmlFor="itemReviewDraft">Your review</label>
                  <textarea
                    id="itemReviewDraft"
                    rows="5"
                    maxLength="1200"
                    value={reviewText}
                    onChange={(event) => setReviewText(event.target.value)}
                    placeholder="What should other listeners know about it?"
                  />
                  {reviewError && <p role="alert">{reviewError}</p>}
                </form>
              )}
            </div>

            <footer className="itemReviewsFooter">
              <button
                className="cancelButton"
                type="button"
                onClick={() => setReviewModalOpen(false)}
              >
                Back to results
              </button>
              {reviewComposerOpen ? (
                <>
                  <button
                    className="cancelButton"
                    type="button"
                    onClick={() => setReviewComposerOpen(false)}
                  >
                    Cancel review
                  </button>
                  <button
                    className="findButton"
                    type="submit"
                    form="itemReviewForm"
                  >
                    Post review
                  </button>
                </>
              ) : (
                <button
                  className="findButton"
                  type="button"
                  onClick={() => setReviewComposerOpen(true)}
                >
                  Write a review
                </button>
              )}
            </footer>
          </section>
        </div>
      )}

      {providerPrompt && (
        <div className="modalOverlay" onClick={() => setProviderPrompt(null)}>
          <section
            className="providerModal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="providerModalTitle"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="closeModalButton"
              type="button"
              aria-label="Close provider search confirmation"
              onClick={() => setProviderPrompt(null)}
            >
              &times;
            </button>
            <h2 id="providerModalTitle">
              Search on {providerPrompt.provider}?
            </h2>
            <p>
              Search for{" "}
              <strong>
                {providerPrompt.item.title || providerPrompt.item.label}
              </strong>
              {providerPrompt.item.artist
                ? ` by ${providerPrompt.item.artist}`
                : ""}
              .
            </p>
            <div className="providerModalActions">
              <button
                className="cancelButton"
                type="button"
                onClick={() => setProviderPrompt(null)}
              >
                Cancel
              </button>
              <button
                className="findButton"
                type="button"
                onClick={confirmProviderSearch}
              >
                Continue
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Find Similar Modal */}
      {isModalOpen && selectedSong && (
        <div className="modalOverlay" onClick={closeModal}>
          <div
            className={`similarModal ${
              hasSearched ? "similarModalExpanded" : ""
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="similarModalTitle"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modalHeader">
              <div>
                <h2 id="similarModalTitle">Find Similar Music</h2>
                <p className="modalSubtitle">
                  Discover music similar to{" "}
                  <strong>{selectedSong.title}</strong> by{" "}
                  <strong>{selectedSong.artist}</strong>.
                </p>
              </div>

              <button
                className="closeModalButton"
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleFind}>
              <label className="searchLabel" htmlFor="similarSearch">
                What would you like to find?
              </label>

              <input
                id="similarSearch"
                className="similarSearchInput"
                type="text"
                placeholder="e.g. atmospheric production, deep lyrics..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />

              <p className="searchLabel">
                Choose the categories you want to explore:
              </p>

              <div className="categoryOptions">
                {[
                  "Artists",
                  "Instruments",
                  "Lyrical Content",
                  "Genre",
                  "Mood",
                  "Production Style",
                ].map((category) => (
                  <label className="categoryOption" key={category}>
                    <input
                      type="checkbox"
                      checked={searchCategories.includes(category)}
                      onChange={() => toggleCategory(category)}
                    />
                    <span>{category}</span>
                  </label>
                ))}
              </div>

              <button className="findButton" type="submit">
                Find
              </button>
            </form>

            {hasSearched && (
              <div className="similarResults">
                <div className="resultsHeader">
                  <h3>Similar Songs</h3>
                  <span>{similarSongs.length} results</span>
                </div>

                <p className="resultsDescription">
                  Showing example recommendations
                  {searchCategories.length > 0
                    ? ` based on ${searchCategories.join(", ")}`
                    : ""}
                  {similarQuery.trim() ? ` for "${similarQuery.trim()}"` : ""}.
                </p>

                <div className="modalTileContainer">
                  {similarSongs.map((song) => (
                    <SongTile
                      key={song.id}
                      song={song}
                      saved={isItemSaved(song)}
                      onToggleSave={handleToggleSave}
                      liked={isItemLiked(song)}
                      onToggleLike={handleToggleLike}
                      onProviderSearch={(item, provider) =>
                        setProviderPrompt({ item, provider })
                      }
                      onFindSimilar={openSimilarModal}
                      onShare={handleShare}
                      onReview={openReviews}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Share Toast */}
      {toastMessage && (
        <div className="shareToast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

function ExploreMusic() {
  const { session } = useDemoAuth();
  const userId = session?.id || "guest";
  return <ExploreMusicPage key={userId} userId={userId} session={session} />;
}

export default ExploreMusic;
