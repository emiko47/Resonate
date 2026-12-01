import BackButton from "./BackButton";
import { useState, useRef, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import "./cssfiles/search.css";
import "./cssfiles/commoncomponents.css";
import { TagList, UserInfo, User } from "./CommonComponents";
import { formatTimeAgoOrDate, communityMatchesFilters } from "./Functions";
import { countComments } from "./Post";
import { getJsonItem, setJsonItem, communitiesStorageKey, searchGenreFilterStorageKey } from "./mockdata/MockDataStorage";


function Search() {
  const [filterGenres, setFilterGenres] = useState(getJsonItem(searchGenreFilterStorageKey) || []);
  const [params] = useSearchParams();
  const postsTrackRef = useRef(null);
  const eventsTrackRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    setJsonItem(searchGenreFilterStorageKey, filterGenres);
  }, [filterGenres]);

  const searchText = (params.get("search") || "").toLowerCase();
  const searchCommunityPosts = [];
  getJsonItem(communitiesStorageKey).forEach(community => {
    if (communityMatchesFilters(community, "", filterGenres)) {
      community.posts.forEach(post => {
        if (post.name.toLowerCase().includes(searchText) || post.body.toLowerCase().includes(searchText)) {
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

  return (
    <div id="searchRoot">
      <BackButton to="/" label="Back to home"/>
      {/* Search criteria */}
      <div id="searchHeaderRow">
        <div class="searchHeaderRowGroup">
          <span>Filter by genre:</span>
          {
            filterGenres.length === 0
            ? <span class="searchNoFilters">No genres selected — showing results from all genres</span>
            : null
          }
          <TagList names={filterGenres} editableCallback={setFilterGenres} />
        </div>
      </div>
      {/* Post results */}
      <div class="searchSection">
        <h2>Posts</h2>
        <div className="searchCarouselTrack" ref={postsTrackRef}>
          {
            searchCommunityPosts.length === 0
            ? <span className="noSearchMatch">No posts match your search</span>
            : null
          }
          {searchCommunityPosts.splice(0, 50).map((post) => (
            <button key={`${post.communityId}/${post.id}`} type="button" className="searchCard postCard" onClick={() => {
              navigate(`/communities/${post.communityId}/${post.id}`);
            }}>
              <span className="postCommunity">Posted in {post.communityName}</span>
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
          {searchEvents.map((event) => (
            <button key={event.id} type="button" className="searchCard eventCard">
              <span className="eventCardTitle">{event.title}</span>
              <div className="eventCardBody">
                <img src={event.image} alt={event.title} className="eventCardImage"
                />
                <div className="eventCardDateTime">
                  <span>{event.day}</span>
                  <span>{event.time}</span>
                </div>
              </div>
              <span className="eventCardReason">{event.reason}</span>
            </button>
          ))}
        </div>
      </div>
      {/* User results */}
      <div class="searchSection">
        <h2>Users</h2>
        <div className="searchCarouselTrack" ref={eventsTrackRef}>
          {searchEvents.map((event) => (
            <div class="searchCard userCard">
              <UserInfo username={"test"} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}


export default Search;