import { useMemo, useState } from "react";
import { useDemoAuth } from "./DemoAuth";
import {
  readUserCollections,
  searchExploreMusic,
  searchSimilarExploreMusic,
  toggleUserCollectionItem,
} from "./Functions";
import { exploreItems, exploreTypes } from "./mockdata/ExploreMusic";
import "./cssfiles/exploremusic.css";

const providers = {
  Spotify: (term) => `https://open.spotify.com/search/${encodeURIComponent(term)}`,
  "Apple Music": (term) =>
    `https://music.apple.com/search?term=${encodeURIComponent(term)}`,
  YouTube: (term) =>
    `https://www.youtube.com/results?search_query=${encodeURIComponent(term)}`,
};

const collectionForType = {
  song: "savedMusic",
  artist: "followedArtists",
  genre: "savedGenres",
  subgenre: "savedSubgenres",
  niche: "savedNiches",
};

function itemMatches(item, query) {
  const searchableText = [
    item.label,
    item.artist,
    item.genre,
    item.subgenre,
    item.niche,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return searchableText.includes(query.toLowerCase());
}

function ExploreTile({
  item,
  saved,
  onToggleSave,
  onShare,
  onChooseProvider,
  onFindSimilar,
  onReview,
}) {
  const actionVerb = item.type === "artist" ? "Follow" : "Save";
  const removeVerb = item.type === "artist" ? "Unfollow" : "Remove";
  return (
    <article className="tile">
      <div className="streamingPlatforms" aria-label="Search music services">
        {Object.keys(providers).map((provider) => (
          <button
            className="platformButton"
            key={provider}
            type="button"
            aria-label={`Search ${item.label} on ${provider}`}
            title={`Search on ${provider}`}
            onClick={() => onChooseProvider(item, provider)}
          >
            <img
              src={
                provider === "Spotify"
                  ? "https://img.icons8.com/ios-filled/50/spotify.png"
                  : provider === "YouTube"
                    ? "https://img.icons8.com/ios-filled/50/youtube-play.png"
                    : "https://img.icons8.com/ios-filled/50/apple-music.png"
              }
              alt=""
            />
          </button>
        ))}
      </div>

      {item.image ? (
        <img className="albumArt" src={item.image} alt={`${item.label} artwork`} />
      ) : (
        <div className="albumArt artworkFallback" aria-hidden="true">
          {(item.artist || item.label).slice(0, 1).toUpperCase()}
        </div>
      )}

      <div className="songInfo">
        <p className="itemType">{item.type}</p>
        <p className="songTitle">{item.label}</p>
        {item.artist && item.artist !== item.label && (
          <p className="artistName">{item.artist}</p>
        )}
        <p className="itemTags">
          {[item.genre, item.subgenre, item.niche].filter(Boolean).join(" · ")}
        </p>
      </div>

      <div className="helpButtons">
        <div className="helpButtonLeft">
          <button
            className={`iconButton ${saved ? "isSaved" : ""}`}
            type="button"
            aria-label={`${saved ? removeVerb : actionVerb} ${item.label}`}
            aria-pressed={saved}
            title={
              saved
                ? item.type === "artist"
                  ? "Unfollow artist"
                  : "Remove from collection"
                : item.type === "artist"
                  ? "Follow artist"
                  : "Save to collection"
            }
            onClick={() => onToggleSave(item)}
          >
            <img
              src="https://img.icons8.com/ios/50/bookmark-ribbon--v1.png"
              alt=""
            />
          </button>
        </div>
        <div className="helpButtonRight">
          <button
            className="iconButton"
            type="button"
            aria-label={`Review ${item.label}`}
            title="Write a review"
            onClick={() => onReview(item)}
          >
            <img src="https://img.icons8.com/windows/32/chat.png" alt="" />
          </button>
          {item.type === "song" && (
            <button
              className="iconButton"
              type="button"
              aria-label={`Find similar songs to ${item.label}`}
              title="Find similar songs"
              onClick={() => onFindSimilar(item)}
            >
              <img src="https://img.icons8.com/ios/50/search--v1.png" alt="" />
            </button>
          )}
          <button
            className="iconButton"
            type="button"
            aria-label={`Share ${item.label}`}
            title="Copy item details"
            onClick={() => onShare(item)}
          >
            <img
              src="https://img.icons8.com/ios-glyphs/30/share--v1.png"
              alt=""
            />
          </button>
        </div>
      </div>
    </article>
  );
}

function ExploreMusic() {
  const { session } = useDemoAuth();
  const userId = session?.email || "guest";
  const [typeFilter, setTypeFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [remoteItems, setRemoteItems] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [collections, setCollections] = useState(() => readUserCollections(userId));
  const [providerPrompt, setProviderPrompt] = useState(null);
  const [reviewItem, setReviewItem] = useState(null);
  const [reviewText, setReviewText] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [similarItem, setSimilarItem] = useState(null);
  const [similarCategories, setSimilarCategories] = useState([]);
  const [similarResults, setSimilarResults] = useState([]);
  const [isFindingSimilar, setIsFindingSimilar] = useState(false);
  const [similarError, setSimilarError] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const visibleItems = useMemo(() => {
    const query = searchQuery.trim();
    const matchesType = (item) => typeFilter === "all" || item.type === typeFilter;
    const localResults = exploreItems.filter(
      (item) => matchesType(item) && (!query || itemMatches(item, query)),
    );
    return [...localResults, ...remoteItems.filter(matchesType)];
  }, [remoteItems, searchQuery, typeFilter]);

  const handleSearch = async (event) => {
    event.preventDefault();
    const query = searchQuery.trim();
    setSearchError("");
    setRemoteItems([]);
    if (query.length < 2 || !["all", "song", "artist"].includes(typeFilter)) {
      return;
    }

    setIsSearching(true);
    try {
      const types = typeFilter === "all" ? ["song", "artist"] : [typeFilter];
      const results = await Promise.all(
        types.map((type) => searchExploreMusic(query, type)),
      );
      setRemoteItems(results.flat());
    } catch {
      setSearchError("Live music search is unavailable right now. Showing the curated catalog.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleToggleSave = (item) => {
    const collection = collectionForType[item.type];
    setCollections(toggleUserCollectionItem(userId, collection, item.id, item));
  };

  const toggleSimilarCategory = (category) => {
    setSimilarCategories((current) =>
      current.includes(category)
        ? current.filter((entry) => entry !== category)
        : [...current, category],
    );
  };

  const handleFindSimilar = async (event) => {
    event.preventDefault();
    if (!similarItem || !similarCategories.length) return;
    setIsFindingSimilar(true);
    setSimilarError("");
    try {
      setSimilarResults(
        await searchSimilarExploreMusic(similarItem, similarCategories),
      );
    } catch {
      setSimilarError("iTunes search is unavailable right now. Please try again.");
      setSimilarResults([]);
    } finally {
      setIsFindingSimilar(false);
    }
  };

  const handleShare = async (item) => {
    const details = [item.label, item.artist].filter(Boolean).join(" — ");
    try {
      await navigator.clipboard.writeText(details);
      setToastMessage("Item details copied");
    } catch {
      setToastMessage(details);
    }
    window.setTimeout(() => setToastMessage(""), 2500);
  };

  const handleReviewSubmit = (event) => {
    event.preventDefault();
    const body = reviewText.trim();
    if (!reviewItem || !body) {
      setReviewError("Write a few words before saving your review.");
      return;
    }
    const id = `review-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const review = {
      id,
      type: "review",
      label: `${reviewItem.label} review`,
      targetId: reviewItem.id,
      targetType: reviewItem.type,
      targetLabel: reviewItem.label,
      author: session?.displayname || "Guest listener",
      description: body,
      createdAt: new Date().toISOString(),
    };
    const current = readUserCollections(userId);
    const next = {
      ...current,
      createdReviews: [...(current.createdReviews || []), id],
      savedReviews: [...new Set([...(current.savedReviews || []), id])],
      itemsById: { ...(current.itemsById || {}), [id]: review },
    };
    try {
      localStorage.setItem(`resonate.collections.v1.${userId}`, JSON.stringify(next));
    } catch {}
    setCollections(next);
    setReviewItem(null);
    setReviewText("");
    setReviewError("");
    setToastMessage("Review saved to My Collections");
    window.setTimeout(() => setToastMessage(""), 2500);
  };

  const confirmProviderSearch = () => {
    if (!providerPrompt) return;
    const searchTerm = [providerPrompt.item.label, providerPrompt.item.artist]
      .filter(Boolean)
      .join(" ");
    window.open(
      providers[providerPrompt.provider](searchTerm),
      "_blank",
      "noopener,noreferrer",
    );
    setProviderPrompt(null);
  };

  return (
    <main className="exploreMusic">
      <header className="exploreHeader">
        <div>
          <p className="exploreEyebrow">Listen beyond the familiar</p>
          <h1>Explore music</h1>
        </div>
      </header>

      <form className="exploreSearch" role="search" onSubmit={handleSearch}>
        <label className="visuallyHidden" htmlFor="exploreSearchInput">
          Search artists, songs, genres, subgenres, and niches
        </label>
        <input
          id="exploreSearchInput"
          type="search"
          placeholder="Search artists, songs, genres, subgenres, niches"
          value={searchQuery}
          onChange={(event) => {
            setSearchQuery(event.target.value);
            setRemoteItems([]);
          }}
        />
        <select
          aria-label="Filter by item type"
          value={typeFilter}
          onChange={(event) => {
            setTypeFilter(event.target.value);
            setRemoteItems([]);
          }}
        >
          <option value="all">All types</option>
          {exploreTypes.map((type) => (
            <option key={type} value={type}>
              {type[0].toUpperCase() + type.slice(1)}{type === "song" ? "s" : "s"}
            </option>
          ))}
        </select>
        <button className="findButton" type="submit" disabled={isSearching}>
          {isSearching ? "Searching..." : "Search catalog"}
        </button>
      </form>

      <div className="catalogStatus" aria-live="polite">
        <span>{visibleItems.length} results</span>
        {typeFilter !== "all" && <span>Filtered by {typeFilter}</span>}
        {searchError && <span role="status">{searchError}</span>}
      </div>

      {visibleItems.length ? (
        <div className="tileContainer">
          {visibleItems.map((item) => {
            const collectionName = collectionForType[item.type];
            const saved = (collections[collectionName] || []).includes(item.id);
            return (
              <ExploreTile
                key={item.id}
                item={item}
                saved={saved}
                onToggleSave={handleToggleSave}
                onShare={handleShare}
                onReview={(selectedItem) => {
                  setReviewItem(selectedItem);
                  setReviewText("");
                  setReviewError("");
                }}
                onFindSimilar={(selectedItem) => {
                  setSimilarItem(selectedItem);
                  setSimilarCategories([]);
                  setSimilarResults([]);
                  setSimilarError("");
                }}
                onChooseProvider={(selectedItem, provider) =>
                  setProviderPrompt({ item: selectedItem, provider })
                }
              />
            );
          })}
        </div>
      ) : (
        <p className="emptyResults">No matching music yet. Try another search or item type.</p>
      )}

      {similarItem && (
        <div className="modalOverlay" onClick={() => setSimilarItem(null)}>
          <section
            className={`similarModal ${similarResults.length ? "similarModalExpanded" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="similarModalTitle"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modalHeader">
              <div>
                <h2 id="similarModalTitle">Find Similar Songs</h2>
                <p className="modalSubtitle">
                  Choose discovery angles for <strong>{similarItem.label}</strong>
                  {similarItem.artist ? ` by ${similarItem.artist}` : ""}.
                </p>
              </div>
              <button
                className="closeModalButton"
                type="button"
                aria-label="Close Find Similar"
                onClick={() => setSimilarItem(null)}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleFindSimilar}>
              <p className="searchLabel">Choose categories to search:</p>
              <div className="categoryOptions">
                {[
                  "Artists",
                  "Instruments",
                  "Lyrical Content",
                  "Genre",
                  "Mood",
                  "Production Style",
                  "Niche",
                ].map((category) => (
                  <label className="categoryOption" key={category}>
                    <input
                      type="checkbox"
                      checked={similarCategories.includes(category)}
                      onChange={() => toggleSimilarCategory(category)}
                    />
                    <span>{category}</span>
                  </label>
                ))}
              </div>
              <p className="similarityNote">
                Results are approximate keyword matches from iTunes, not a similarity ranking.
              </p>
              <button
                className="findButton"
                type="submit"
                disabled={!similarCategories.length || isFindingSimilar}
              >
                {isFindingSimilar ? "Searching iTunes..." : "Find songs"}
              </button>
            </form>

            {similarError && <p role="alert">{similarError}</p>}
            {similarResults.length > 0 && (
              <div className="similarResults">
                <div className="resultsHeader">
                  <h3>iTunes matches</h3>
                  <span>{similarResults.length} results</span>
                </div>
                <div className="modalTileContainer">
                  {similarResults.map((item) => (
                    <ExploreTile
                      key={item.id}
                      item={item}
                      saved={(collections.savedMusic || []).includes(item.id)}
                      onToggleSave={handleToggleSave}
                      onShare={handleShare}
                      onReview={(selectedItem) => {
                        setReviewItem(selectedItem);
                        setReviewText("");
                        setReviewError("");
                      }}
                      onChooseProvider={(selectedItem, provider) =>
                        setProviderPrompt({ item: selectedItem, provider })
                      }
                      onFindSimilar={(selectedItem) => {
                        setSimilarItem(selectedItem);
                        setSimilarCategories([]);
                        setSimilarResults([]);
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {reviewItem && (
        <div className="modalOverlay" onClick={() => setReviewItem(null)}>
          <section
            className="providerModal reviewModal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reviewModalTitle"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="closeModalButton"
              type="button"
              onClick={() => setReviewItem(null)}
              aria-label="Close review form"
            >
              &times;
            </button>
            <h2 id="reviewModalTitle">Review {reviewItem.label}</h2>
            <p>{reviewItem.type} {reviewItem.artist ? `by ${reviewItem.artist}` : ""}</p>
            <form className="reviewForm" onSubmit={handleReviewSubmit}>
              <label htmlFor="reviewText">Your review</label>
              <textarea
                id="reviewText"
                rows="5"
                maxLength="1200"
                value={reviewText}
                onChange={(event) => setReviewText(event.target.value)}
                placeholder="What should other listeners know about it?"
              />
              {reviewError && <p role="alert">{reviewError}</p>}
              <div className="providerModalActions">
                <button
                  className="cancelButton"
                  type="button"
                  onClick={() => setReviewItem(null)}
                >
                  Cancel
                </button>
                <button className="findButton" type="submit">
                  Save review
                </button>
              </div>
            </form>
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
              onClick={() => setProviderPrompt(null)}
              aria-label="Close search confirmation"
            >
              &times;
            </button>
            <h2 id="providerModalTitle">Search on {providerPrompt.provider}?</h2>
            <p>
              Search for <strong>{providerPrompt.item.label}</strong>
              {providerPrompt.item.artist && providerPrompt.item.artist !== providerPrompt.item.label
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
              <button className="findButton" type="button" onClick={confirmProviderSearch}>
                Continue
              </button>
            </div>
          </section>
        </div>
      )}

      {toastMessage && (
        <div className="shareToast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </main>
  );
}

export default ExploreMusic;