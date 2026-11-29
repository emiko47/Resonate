import { useState } from "react";
import { useDemoAuth } from "./DemoAuth";
import { readUserCollections, toggleUserCollectionItem } from "./Functions";
import { communitiesData, postsData } from "./mockdata/Communities";
import "./cssfiles/mycollections.css";

const collectionTabs = [
  { id: "all", label: "All" },
  { id: "discussions", label: "Discussions" },
  { id: "reviews", label: "Reviews" },
  { id: "music", label: "Music" },
  { id: "taxonomy", label: "Genres & niches" },
  { id: "following", label: "Following" },
];

function storedId(entry) {
  if (typeof entry === "string" || typeof entry === "number") return String(entry);
  if (entry?.id) return String(entry.id);
  if (entry?.communityId && entry?.postId) {
    return `${entry.communityId}:${entry.postId}`;
  }
  return "";
}

function entriesFor(ids = [], itemsById = {}) {
  return ids.map((entry) => {
    const id = storedId(entry);
    const record = typeof entry === "object" ? entry : itemsById[id];
    return { ...(record || {}), id };
  });
}

function discussionEntries(ids = [], itemsById = {}) {
  return entriesFor(ids, itemsById).map((entry) => {
    const reference = entry.communityId && entry.postId
      ? entry
      : (() => {
          const [communityId, postId] = entry.id.includes(":")
            ? entry.id.split(":")
            : ["calgary-rap", entry.id.split("/").at(-1)];
          return { ...entry, communityId, postId };
        })();
    const post = postsData.find(
      (candidate) => String(candidate.id) === String(reference.postId),
    );
    const community = communitiesData.find(
      (candidate) => candidate.id === reference.communityId,
    );
    return {
      ...reference,
      label: reference.label || reference.title || post?.name || "Saved discussion",
      description: reference.description || post?.body || "",
      subtitle: community?.name || reference.communityId,
      href: `/communities/${reference.communityId}/${reference.postId}`,
    };
  });
}

function collectionGroup(id, title, description, items) {
  return { id, title, description, items };
}

function MyCollections() {
  const { session } = useDemoAuth();
  const userId = session?.email || "guest";
  const [collections, setCollections] = useState(() => readUserCollections(userId));
  const [activeTab, setActiveTab] = useState("all");
  const itemsById = collections.itemsById || {};

  const groups = [
    collectionGroup(
      "discussions",
      "Saved discussions",
      "Community conversations you bookmarked.",
      discussionEntries(collections.savedDiscussions, itemsById),
    ),
    collectionGroup(
      "reviews",
      "Saved reviews",
      "Reviews and listening notes you kept.",
      entriesFor(collections.savedReviews, itemsById),
    ),
    collectionGroup(
      "music",
      "Saved music",
      "Songs you saved from Explore Music.",
      entriesFor(collections.savedMusic, itemsById),
    ),
    collectionGroup(
      "taxonomy",
      "Genres, subgenres & niches",
      "Music worlds you want to return to.",
      [
        ...entriesFor(collections.savedGenres, itemsById),
        ...entriesFor(collections.savedSubgenres, itemsById),
        ...entriesFor(collections.savedNiches, itemsById),
      ],
    ),
    collectionGroup(
      "following",
      "Following",
      "Artists and listeners you follow.",
      [
        ...entriesFor(collections.followedArtists, itemsById).map((entry) => ({
          ...entry,
          kind: "Artist",
        })),
        ...entriesFor(collections.followedUsers, itemsById).map((entry) => ({
          ...entry,
          kind: "Listener",
          label: entry.label || entry.displayname || entry.username || `Listener ${entry.id}`,
        })),
      ],
    ),
  ];
  const visibleGroups = activeTab === "all"
    ? groups
    : groups.filter((group) => group.id === activeTab);

  const removeItem = (groupId, item) => {
    const collectionsForGroup = {
      discussions: ["savedDiscussions"],
      reviews: ["savedReviews"],
      music: ["savedMusic"],
      taxonomy: ["savedGenres", "savedSubgenres", "savedNiches"],
      following: ["followedArtists", "followedUsers"],
    };
    const collectionName = collectionsForGroup[groupId].find((name) =>
      (collections[name] || []).some((entry) => storedId(entry) === item.id),
    );
    if (collectionName) {
      setCollections(
        toggleUserCollectionItem(userId, collectionName, item.id),
      );
    }
  };

  return (
    <main className="collectionsPage">
      <header className="collectionsHeader">
        <div>
          <p className="collectionsEyebrow">Your listening life</p>
          <h1>My Collections</h1>
        </div>
        <span className="collectionsCount">
          {groups.reduce((total, group) => total + group.items.length, 0)} saved items
        </span>
      </header>

      <nav className="collectionTabs" aria-label="Collection categories">
        {collectionTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={activeTab === tab.id ? "collectionTab isActive" : "collectionTab"}
            aria-pressed={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="collectionGroups">
        {visibleGroups.map((group) => (
          <section
            className="collectionGroup"
            key={group.id}
            aria-labelledby={`collection-${group.id}`}
          >
            <header className="collectionGroupHeader">
              <div>
                <h2 id={`collection-${group.id}`}>{group.title}</h2>
                <p>{group.description}</p>
              </div>
              <span>{group.items.length}</span>
            </header>

            {group.items.length ? (
              <ul className="collectionList">
                {group.items.map((item) => (
                  <li className="collectionItem" key={`${group.id}-${item.id}`}>
                    {item.image && (
                      <img className="collectionArtwork" src={item.image} alt="" />
                    )}
                    <div className="collectionItemText">
                      <span className="collectionItemKind">
                        {item.kind || item.type || group.title.replace(/s$/, "")}
                      </span>
                      <strong>{item.label || item.title || `Saved item ${item.id}`}</strong>
                      <span className="collectionItemSubtitle">
                        {item.artist || item.subtitle || item.targetLabel || ""}
                      </span>
                      {item.description && group.id === "reviews" && (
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
                        <a href={item.sourceUrl} target="_blank" rel="noreferrer">
                          Listen
                        </a>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove ${item.label || item.title || "saved item"}`}
                        onClick={() => removeItem(group.id, item)}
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
    </main>
  );
}

export default MyCollections;