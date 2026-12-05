import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./cssfiles/home.css";
import { TagList } from "./CommonComponents";
import { useDemoAuth } from "./DemoAuth";
import {
  formatTimeAgo,
  readUserCollections,
  toggleUserCollectionItem,
} from "./Functions";
import Icon from "./Icon";
import { communitiesData } from "./mockdata/Communities";
import {
  communitiesStorageKey,
  getJsonItem,
  usersStorageKey
} from "./mockdata/MockDataStorage";
import { dateLabel, sampleEvents, timeLabel } from "./mockdata/Events";

const featuredTracks = [
  {
    id: 1,
    type: "song",
    title: "Middle Child",
    artist: "J. Cole",
    genre: "Rap",
    niche: "Heavy 808s",
    reason: "Matches your Hip-Hop & Rap tags",
  },
  {
    id: 3,
    type: "song",
    title: "Nights",
    artist: "Frank Ocean",
    genre: "Pop",
    niche: "Alt-R&B",
    reason: "Popular in 2000s & Indie circles",
  },
  {
    id: 5,
    type: "song",
    title: "Self Care",
    artist: "Mac Miller",
    genre: "Rap",
    niche: "Jazz Rap",
    reason: "Trending in Calgary listeners",
  },
];

function countNestedComments(comments = []) {
  return comments.reduce(
    (total, comment) => total + 1 + countNestedComments(comment.comments),
    0,
  );
}

function getLiveCommunities() {
  const stored = getJsonItem(communitiesStorageKey);
  return Array.isArray(stored) && stored.length > 0 ? stored : communitiesData;
}

function Home() {
  const navigate = useNavigate();
  const { session } = useDemoAuth();
  const user = session?.id && getJsonItem(usersStorageKey).find(u => u.id === session.id)
  const userId = user?.id || "guest";
  const displayName = user?.displayname;

  const [communities] = useState(() => getLiveCommunities());
  const [collections, setCollections] = useState(() =>
    readUserCollections(userId),
  );
  const [statusNotice, setStatusNotice] = useState("");

  const userCommunityIds = user?.communities || [];
  const userCommunities = (session?.id && communities.filter(c => userCommunityIds.includes(c.id))) || [];

  // Flatten all posts across live communities, sort newest first, and take the top 3
  const featuredDiscussions = (userCommunities.length !== 0 ? userCommunities : communities)
    .flatMap((comm) =>
      (comm.posts || []).map((post) => ({
        ...post,
        communityId: comm.id,
        communityName: comm.name,
        tags: comm.tags,
        commentCount: countNestedComments(post.comments),
      })),
    )
    .sort((a, b) => (b.time || 0) - (a.time || 0))
    .slice(0, 3);

  const isTrackSaved = (trackId) =>
    (collections.savedMusic || []).some((entry) => {
      const savedId = entry && typeof entry === "object" ? entry.id : entry;
      return String(savedId) === String(trackId);
    });

  const handleToggleTrack = (event, track) => {
    event.stopPropagation();
    const currentlySaved = isTrackSaved(track.id);
    const updated = toggleUserCollectionItem(userId, "savedMusic", track.id, {
      ...track,
      label: track.title,
    });
    setCollections(updated);
    setStatusNotice(
      currentlySaved
        ? `Removed "${track.title}" from My Collections.`
        : `Saved "${track.title}" to My Collections.`,
    );
  };

  return (
    <div id="homeRoot">
      {/* Compact Context-Aware Welcome Header */}
      <section className="home-banner" aria-label="Welcome to Resonate">
        <div className="home-banner-copy">
          <span className="eyebrow">MADE FOR YOUR KIND OF MUSIC</span>
          <h1>{
            displayName
            ? `Welcome back, ${displayName}`
            : "Welcome to Resonate"
          }</h1>
          <p>
            Discover niche tracks, jump into local {user?.city || ""} discussions, and track
            upcoming independent shows.
          </p>
        </div>

        <img className="hero-wave" src="/assets/sound-wave.svg" alt="" />
      </section>

      {statusNotice && (
        <div className="home-status-bar" role="status" aria-live="polite">
          <span>{statusNotice}</span>
          <button type="button" onClick={() => setStatusNotice("")}>
            Dismiss
          </button>
        </div>
      )}

      {/* Main 2-Column Asymmetric Dashboard */}
      <div className="home-grid">
        {/* LEFT COLUMN: Music Picks + Active Discussions */}
        <div className="home-main-col">
          {/* Section 1: Fresh Tracks For You */}
          <section className="homeSection" aria-labelledby="home-tracks-heading">
            <div className="homeSectionHeader">
              <div>
                <h2 id="home-tracks-heading" className="homeSectionTitle">
                  Fresh Niche Picks
                </h2>
                <span className="homeSectionSub">
                  Curated tracks from genres you follow
                </span>
              </div>
              <Link to="/exploremusic" className="homeSectionLink">
                Open catalog <Icon name="arrow" size={14} />
              </Link>
            </div>

            <div className="home-tracks-grid">
              {featuredTracks.map((track) => {
                const saved = isTrackSaved(track.id);
                return (
                  <article
                    key={track.id}
                    className="home-track-card"
                    onClick={() => navigate("/exploremusic")}
                  >
                    <div className="home-track-top">
                      <div className="home-track-disc" aria-hidden="true">
                        ♪
                      </div>
                      <button
                        type="button"
                        className={`home-save-pill ${saved ? "is-saved" : ""}`}
                        aria-pressed={saved}
                        aria-label={
                          saved
                            ? `Remove ${track.title} from saved music`
                            : `Save ${track.title} to collections`
                        }
                        onClick={(e) => handleToggleTrack(e, track)}
                      >
                        {saved ? "Saved ✓" : "+ Save"}
                      </button>
                    </div>

                    <div className="home-track-info">
                      <h3>{track.title}</h3>
                      <p className="home-track-artist">{track.artist}</p>
                    </div>

                    <div className="home-track-footer">
                      <TagList names={[track.genre, track.niche]} />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Section 2: What's New in Communities */}
          <section className="homeSection" aria-labelledby="home-posts-heading">
            <div className="homeSectionHeader">
              <div>
                <h2 id="home-posts-heading" className="homeSectionTitle">
                  What&apos;s New in Communities
                </h2>
                <span className="homeSectionSub">{
                  user
                  ? userCommunities.length !== 0
                    ? "Recent threads from your joined boards"
                    : "Join some communities for personalized results"
                  : "Make an account for personalized results"
                }</span>
              </div>
              <Link to="/communities" className="homeSectionLink">
                All communities <Icon name="arrow" size={14} />
              </Link>
            </div>

            <div className="home-feed-list">
              {featuredDiscussions.map((post) => (
                <button
                  key={`${post.communityId}-${post.id}`}
                  type="button"
                  className="home-discussion-card"
                  onClick={() =>
                    navigate(`/communities/${post.communityId}/${post.id}`)
                  }
                >
                  <div className="home-discussion-top">
                    <span className="home-community-pill">
                      {post.communityName}
                    </span>
                    <span className="home-meta-dot">·</span>
                    <span className="home-meta-text">
                      Posted by <strong>{post.username}</strong>
                    </span>
                    <span className="home-meta-time">
                      {formatTimeAgo(post.time)}
                    </span>
                  </div>

                  <h3 className="home-discussion-title">{post.name}</h3>
                  <p className="home-discussion-excerpt">
                    {post.body.slice(0, 135)}
                    {post.body.length > 135 ? "..." : ""}
                  </p>

                  <div className="home-discussion-footer">
                    <TagList names={post.tags} />
                    <span className="home-comment-count">
                      <Icon name="chat" size={13} /> {post.commentCount}{" "}
                      comments
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Events Near You + Communities Quick-Jump */}
        <aside className="home-side-col" aria-label="Local events and boards">
          {/* Events Near You */}
          <section className="homeSection" aria-labelledby="home-events-heading">
            <div className="homeSectionHeader">
              <div>
                <h2 id="home-events-heading" className="homeSectionTitle">
                  Events Near You
                </h2>
                <span className="homeSectionSub">Calgary, AB</span>
              </div>
              <Link to="/events" className="homeSectionLink">
                Map view <Icon name="arrow" size={14} />
              </Link>
            </div>

            <div className="home-events-stack">
              {sampleEvents.slice(0, 3).map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  className="home-event-card"
                  onClick={() => navigate(`/events?event=${ev.id}`)}
                >
                  <div className="home-event-date">
                    <span>{dateLabel(ev.date, { month: "short" })}</span>
                    <strong>{dateLabel(ev.date, { day: "numeric" })}</strong>
                  </div>

                  <div className="home-event-details">
                    <div className="home-event-title-row">
                      <h3>{ev.title}</h3>
                      {ev.match && (
                        <span className="home-match-badge">
                          {ev.match}% match
                        </span>
                      )}
                    </div>
                    <p className="home-event-venue">
                      {ev.location} · {timeLabel(ev.time)}
                    </p>
                    <div className="home-event-bottom">
                      <TagList names={ev.genres} />
                      <span className="home-attending-text">
                        {ev.count} going
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Active Communities Quick-Jump */}
          <section
            className="homeSection home-communities-box"
            aria-labelledby="home-comm-heading"
          >
            <div className="homeSectionHeader">
              <h2 id="home-comm-heading" className="homeSectionTitle">
                Active Boards
              </h2>
              <Link to="/communities" className="homeSectionLink">
                Browse <Icon name="arrow" size={14} />
              </Link>
            </div>

            <div className="home-comm-list">
              {communities.slice(0, 3).map((comm) => (
                <button
                  key={comm.id}
                  type="button"
                  className="home-comm-row"
                  onClick={() => navigate(`/communities/${comm.id}`)}
                >
                  <div>
                    <strong>{comm.name}</strong>
                    <small>{(comm.posts || []).length} posts</small>
                  </div>
                  <TagList names={comm.tags} />
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default Home;