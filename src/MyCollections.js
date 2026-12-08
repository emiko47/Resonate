import { useUserCollections } from "./CollectionHooks";
import { useEffect, useRef, useState } from "react";
import { useDemoAuth } from "./DemoAuth";
import { toggleUserCollectionItem } from "./Functions";
import { communitiesData } from "./mockdata/Communities";
import { communitiesStorageKey, getJsonItem } from "./mockdata/MockDataStorage";
import "./cssfiles/mycollections.css";

const collectionTabs = [
  { id: "all", label: "All" },
  { id: "discussions", label: "Discussions" },
  { id: "reviews", label: "Reviews" },
  { id: "music", label: "Music" },
  { id: "likes", label: "Liked songs" },
  { id: "created", label: "My creations" },
  { id: "taxonomy", label: "Genres & niches" },
  { id: "following", label: "Following" },
];

function itemId(entry) {
  if (typeof entry === "string" || typeof entry === "number")
    return String(entry);
  if (entry?.id) return String(entry.id);
  if (entry?.communityId && entry?.postId) {
    return `${entry.communityId}:${entry.postId}`;
  }
  return "";
}

function savedEntries(entries = [], itemsById = {}, collectionKey) {
  return entries.map((entry) => {
    const id = itemId(entry);
    const record = entry && typeof entry === "object" ? entry : itemsById[id];
    return { ...(record || {}), id, collectionKey };
  });
}

function currentCommunities() {
  try {
    const saved = getJsonItem(communitiesStorageKey);
    return Array.isArray(saved) ? saved : communitiesData;
  } catch {
    return communitiesData;
  }
}

function discussionEntries(entries = [], itemsById = {}) {
  const communities = currentCommunities();
  return savedEntries(entries, itemsById, "savedDiscussions").map((entry) => {
    let communityId = entry.communityId;
    let postId = entry.postId;
    if ((!communityId || !postId) && entry.id.includes(":")) {
      [communityId, postId] = entry.id.split(":");
    } else if ((!communityId || !postId) && entry.id.includes("/")) {
      [communityId, postId] = entry.id.split("/");
    }
    communityId ||= "calgary-rap";
    const community = communities.find((item) => item.id === communityId);
    const post = community?.posts?.find(
      (item) => String(item.id) === String(postId),
    );
    return {
      ...entry,
      communityId,
      postId,
      label: entry.label || entry.title || post?.name || "Saved discussion",
      subtitle: community?.name || entry.communityName || communityId,
      description: entry.description || post?.body || "",
      href: `/communities/${communityId}/${postId}`,
    };
  });
}

function group(id, title, description, items) {
  return { id, title, description, items };
}

function MyCollectionsPage({ userId }) {
  const [collections, setCollections] = useUserCollections(userId);
  const [activeTab, setActiveTab] = useState("all");
  const [toastMessage, setToastMessage] = useState("");
  const toastTimeoutRef = useRef(null);
  const itemsById = collections.itemsById || {};

  useEffect(
    () => () => window.clearTimeout(toastTimeoutRef.current),
    [],
  );

  const createdPosts = discussionEntries(
    collections.createdPosts,
    itemsById,
  ).map((item) => ({ ...item, collectionKey: "createdPosts", kind: "Post" }));
  const groups = [
    group(
      "likes",
      "Liked songs",
      "Songs you gave a like.",
      savedEntries(collections.likedSongs, itemsById, "likedSongs"),
    ),
    group("created", "My creations", "Posts, reviews and events you created.", [
      ...createdPosts,
      ...savedEntries(
        collections.createdReviews,
        itemsById,
        "createdReviews",
      ).map((item) => ({ ...item, kind: "Review" })),
      ...savedEntries(
        collections.createdEvents,
        itemsById,
        "createdEvents",
      ).map((item) => ({ ...item, kind: "Event" })),
    ]),
    group(
      "discussions",
      "Saved discussions",
      "Community conversations you bookmarked.",
      discussionEntries(collections.savedDiscussions, itemsById),
    ),
    group(
      "reviews",
      "Saved reviews",
      "Reviews and listening notes you kept.",
      savedEntries(collections.savedReviews, itemsById, "savedReviews"),
    ),
    group(
      "music",
      "Saved music",
      "Songs you saved from Explore Music.",
      savedEntries(collections.savedMusic, itemsById, "savedMusic"),
    ),
    group(
      "taxonomy",
      "Genres, subgenres & niches",
      "Music worlds you want to return to.",
      [
        ...savedEntries(collections.savedGenres, itemsById, "savedGenres"),
        ...savedEntries(
          collections.savedSubgenres,
          itemsById,
          "savedSubgenres",
        ),
        ...savedEntries(collections.savedNiches, itemsById, "savedNiches"),
      ],
    ),
    group("following", "Following", "Artists and listeners you follow.", [
      ...savedEntries(
        collections.followedArtists,
        itemsById,
        "followedArtists",
      ).map((entry) => ({ ...entry, kind: "Artist" })),
      ...savedEntries(
        collections.followedUsers,
        itemsById,
        "followedUsers",
      ).map((entry) => ({
        ...entry,
        kind: "Listener",
        label:
          entry.label ||
          entry.displayname ||
          entry.username ||
          `Listener ${entry.id}`,
      })),
    ]),
  ];
  const visibleGroups =
    activeTab === "all"
      ? groups
      : groups.filter((item) => item.id === activeTab);

  function removeItem(item) {
    if (!item.collectionKey || !item.id) return;
    setCollections(
      toggleUserCollectionItem(userId, item.collectionKey, item.id),
    );
    const collectionNames = {
      likedSongs: "Liked Songs",
      savedMusic: "Saved Music",
      savedGenres: "Saved Genres",
      savedSubgenres: "Saved Subgenres",
      savedNiches: "Saved Niches",
      savedDiscussions: "Saved Discussions",
      savedReviews: "Saved Reviews",
      followedArtists: "Following",
      followedUsers: "Following",
      createdPosts: "My Creations",
      createdReviews: "My Creations",
      createdEvents: "My Creations",
    };
    const label = item.label || item.title || "Item";
    setToastMessage(`Removed ${label} from ${collectionNames[item.collectionKey] || "your collection"}.`);
    window.clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => setToastMessage(""), 2500);
  }

  const totalItems = groups.reduce(
    (total, item) => total + item.items.length,
    0,
  );

  return (
    <main className="collectionsPage">
      <header className="collectionsHeader">
        <div>
          <p className="collectionsEyebrow">Your listening life</p>
          <h1>My Collections</h1>
        </div>
        <span className="collectionsCount">{totalItems} items</span>
      </header>

      <nav className="collectionTabs" aria-label="Collection categories">
        {collectionTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={
              activeTab === tab.id ? "collectionTab isActive" : "collectionTab"
            }
            aria-pressed={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="collectionGroups">
        {visibleGroups.map((collection) => (
          <section
            className="collectionGroup"
            key={collection.id}
            aria-labelledby={`collection-${collection.id}`}
          >
            <header className="collectionGroupHeader">
              <div>
                <h2 id={`collection-${collection.id}`}>{collection.title}</h2>
                <p>{collection.description}</p>
              </div>
              <span>{collection.items.length}</span>
            </header>

            {collection.items.length ? (
              <ul className="collectionList">
                {collection.items.map((item) => (
                  <li
                    className="collectionItem"
                    key={`${collection.id}-${item.id}`}
                  >
                    {item.image && (
                      <img
                        className="collectionArtwork"
                        src={item.image}
                        alt=""
                      />
                    )}
                    <div className="collectionItemText">
                      <span className="collectionItemKind">
                        {item.kind ||
                          item.type ||
                          collection.title.replace(/s$/, "")}
                      </span>
                      <strong>
                        {item.label || item.title || `Saved item ${item.id}`}
                      </strong>
                      <span className="collectionItemSubtitle">
                        {item.artist || item.subtitle || item.targetLabel || ""}
                      </span>
                      {item.description && collection.id === "reviews" && (
                        <p>{item.description}</p>
                      )}
                    </div>
                    <div className="collectionItemActions">
                      {item.href && (
                        <a href={item.href} aria-label={`Open ${item.label}`}>
                          Open
                        </a>
                      )}
                      {item.sourceUrl && (
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Listen
                        </a>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove ${item.label || item.title || "saved item"}`}
                        onClick={() => removeItem(item)}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="collectionEmpty">Nothing saved here yet.</p>
            )}
          </section>
        ))}
      </div>
      {toastMessage && (
        <div className="collectionToast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </main>
  );
}

function MyCollections() {
  const { session } = useDemoAuth();
  const userId = session?.id || "guest";
  return <MyCollectionsPage key={userId} userId={userId} />;
}

export default MyCollections;
