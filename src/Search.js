import { useSharedVersion } from "./SharedData";
import BackButton from "./BackButton";
import { useState, useRef, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import "./cssfiles/search.css";
import "./cssfiles/commoncomponents.css";
import { TagList, UserInfo, User } from "./CommonComponents";
import { formatTimeAgoOrDate, communityMatchesFilters } from "./Functions";
import { countComments } from "./Post";
import {
  getJsonItem,
  setJsonItem,
  communitiesStorageKey,
  eventsStorageKey,
  usersStorageKey,
  searchGenreFilterStorageKey,
} from "./mockdata/MockDataStorage";
import { dateLabel, timeLabel } from "./mockdata/Events";

function Search() {
  useSharedVersion();
  const [filterGenres, setFilterGenres] = useState(
    getJsonItem(searchGenreFilterStorageKey) || [],
  );
  const [params] = useSearchParams();
  const postsTrackRef = useRef(null);
  const eventsTrackRef = useRef(null);
  const navigate = useNavigate();
  const searchText = (params.get("search") || "").toLowerCase();

  useEffect(() => {
    setJsonItem(searchGenreFilterStorageKey, filterGenres);
  }, [filterGenres]);

  const searchCommunityPosts = [];
  getJsonItem(communitiesStorageKey).forEach((community) => {
    if (communityMatchesFilters(community, "", filterGenres)) {
      community.posts.forEach((post) => {
        if (
          post.name.toLowerCase().includes(searchText) ||
          post.body.toLowerCase().includes(searchText)
        ) {
          post.communityId = community.id;
          post.communityName = community.name;
          post.tags = community.tags;
          searchCommunityPosts.push(post);
        }
      });
    }
  });
  searchCommunityPosts.sort((a, b) => b.time - a.time);

  const searchEvents = [];
  getJsonItem(eventsStorageKey).forEach((event) => {
    let matchesGenres = filterGenres.length === 0;
    for (let i = 0; i < filterGenres.length; i++) {
      if (event.genres.includes(filterGenres[i])) {
        matchesGenres = true;
      }
    }
    if (
      matchesGenres &&
      (event.title.toLowerCase().includes(searchText) ||
        event.description.toLowerCase().includes(searchText))
    ) {
      searchEvents.push(event);
    }
  });
  searchEvents.sort(
    (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time),
  );

  const searchUsers = [];
  getJsonItem(usersStorageKey).forEach((user) => {
    let matchesGenres = filterGenres.length === 0;
    for (let i = 0; i < filterGenres.length; i++) {
      if (user.genres.includes(filterGenres[i])) {
        matchesGenres = true;
      }
    }
    if (
      matchesGenres &&
      (user.username.toLowerCase().includes(searchText) ||
        user.displayname.toLowerCase().includes(searchText) ||
        String(user.bio || "")
          .toLowerCase()
          .includes(searchText))
    ) {
      searchUsers.push(user);
    }
  });

  return (
    <div id="searchRoot">
      <BackButton to="/" label="Back to home" />
      {/* Search criteria */}
      <div id="searchHeaderRow">
        <div class="searchHeaderRowGroup">
          <span>Filter by genre:</span>
          {filterGenres.length === 0 ? (
            <span class="searchNoFilters">
              No genres selected — showing results from all genres
            </span>
          ) : null}
          <TagList names={filterGenres} editableCallback={setFilterGenres} />
        </div>
      </div>
      {/* Post results */}
      <div class="searchSection">
        <h2>Posts</h2>
        <div className="searchCarouselTrack" ref={postsTrackRef}>
          {searchCommunityPosts.length === 0 ? (
            <span className="noSearchMatch">No posts match your search</span>
          ) : null}
          {searchCommunityPosts.splice(0, 50).map((post) => (
            <button
              key={`${post.communityId}/${post.id}`}
              type="button"
              className="searchCard postCard"
              onClick={() => {
                navigate(`/communities/${post.communityId}/${post.id}`);
              }}
            >
              <span className="postCommunity">
                Posted in {post.communityName}
              </span>
              <span className="postCardTitle">{post.name}</span>
              <User username={post.username} />
              <div className="postCardMeta">
                <span>{countComments(post.comments)} comments</span>
                <span>{formatTimeAgoOrDate(post.time)}</span>
              </div>
              <div className="postCardTags">
                <TagList names={post.tags} />
              </div>
            </button>
          ))}
        </div>
      </div>
      {/* Event results */}
      <div class="searchSection">
        <h2>Events</h2>
        <div className="searchCarouselTrack" ref={eventsTrackRef}>
          {searchEvents.length === 0 ? (
            <span className="noSearchMatch">No events match your search</span>
          ) : null}
          {searchEvents.splice(0, 50).map((event) => (
            <button
              key={event.id}
              type="button"
              className="searchCard eventCard"
            >
              <span className="postCardTitle">{event.title}</span>
              <div className="eventCardBody">
                <div className="event-card-date">
                  <span>{dateLabel(event.date, { month: "short" })}</span>
                  <strong>{dateLabel(event.date, { day: "numeric" })}</strong>
                  <span>{timeLabel(event.time)}</span>
                </div>
                <div>
                  <p className="eventCardText">
                    {event.host === "Host not specified"
                      ? event.host
                      : `by ${event.host}`}
                  </p>
                  <p className="eventCardText">{event.location}</p>
                  <TagList names={event.genres} />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
      {/* User results */}
      <div class="searchSection">
        <h2>Users</h2>
        <div className="searchCarouselTrack" ref={eventsTrackRef}>
          {searchUsers.length === 0 ? (
            <span className="noSearchMatch">No users match your search</span>
          ) : null}
          {searchUsers.splice(0, 50).map((user) => (
            <div class="searchCard userCard">
              <UserInfo username={user.username} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Search;
