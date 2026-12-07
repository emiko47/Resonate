import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./cssfiles/communities.css";
import Icon from "./Icon";
import { TagList } from "./CommonComponents";
import { formatTimeAgo, communityMatchesFilters } from "./Functions";
import { useDemoAuth } from "./LocalAuth";

import {
  getJsonItem,
  setJsonItem,
  communitiesStorageKey,
  communitiesTextFilterStorageKey,
  communitiesGenreFilterStorageKey,
  usersStorageKey
} from "./mockdata/MockDataStorage";

function Communities() {
  const [activeTab, setActiveTab] = useState(0);
  const [filterText, setFilterText] = useState(
    localStorage.getItem(communitiesTextFilterStorageKey) || "",
  );
  const [filterGenres, setFilterGenres] = useState(
    getJsonItem(communitiesGenreFilterStorageKey) || [],
  );
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem(communitiesTextFilterStorageKey, filterText);
  }, [filterText]);
  useEffect(() => {
    setJsonItem(communitiesGenreFilterStorageKey, filterGenres);
  }, [filterGenres]);

  const storedCommunities = getJsonItem(communitiesStorageKey);
  const communities = Array.isArray(storedCommunities) ? storedCommunities : [];
  const storedUsers = getJsonItem(usersStorageKey);
  const users = Array.isArray(storedUsers) ? storedUsers : [];
  const { session } = useDemoAuth();
  const currentUser = session?.id
    ? users.find((user) => user.id === session.id)
    : null;
  const userCommunityIds = Array.isArray(currentUser?.communities)
    ? currentUser.communities
    : [];
  const userCommunities = communities.filter((community) =>
    userCommunityIds.includes(community.id),
  );

  const data = [
    { label: "Discover", communities: communities },
    { label: "My Communities", communities: userCommunities },
  ];

  const showCommunities = data[activeTab].communities.filter((c) =>
    communityMatchesFilters(c, filterText, filterGenres),
  );

  return (
    <div id="communitiesRoot">
      {/* Communities tabs with lists */}
      <div>
        {/* Tab Headers */}
        <div id="communitiesTabs">
          {data.map((tab, index) => {
            const buttonStyle = {
              borderTopWidth: activeTab === index ? "2px" : "0px",
              borderBottomWidth: activeTab === index ? "0px" : "2px",
              borderLeftWidth: activeTab === index ? "2px" : "0px",
              borderRightWidth: activeTab === index ? "2px" : "0px",
              color: activeTab === index ? "#000000" : "#333",
            };
            return (
              <button
                class="communityTab"
                key={index}
                onClick={() => setActiveTab(index)}
                style={buttonStyle}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        {/* Tab Panels */}
        <div class="communitiesList">
          {showCommunities.length === 0 ? (
            <span>
              {(() => {
                if (activeTab === 0) {
                  return "No communities match these filters";
                } else if (data[1].communities.length === 0) {
                  return "Communities you join will appear here";
                } else {
                  return "None of your joined communities match these filters";
                }
              })()}
            </span>
          ) : (
            showCommunities.map((c) => <CommunityComponent community={c} />)
          )}
        </div>
        <button
          id="createCommunityButton"
          type="button"
          onClick={() => {
            navigate("../createcommunity");
          }}
        >
          <Icon name="plus" size={17} />
          Create Community
        </button>
      </div>

      {/* Filter pane */}
      <div id="communitiesFilterCol">
        <div>
          <span id="communitiesFilterTitle">Filters</span>
        </div>
        <div>
          <span class="communitiesFilterLabel">
            Search title &amp; description
          </span>
          <input
            id="communitiesKeywords"
            type="text"
            value={filterText}
            onChange={(event) => {
              setFilterText(event.target.value);
            }}
          ></input>
        </div>
        <div>
          <span class="communitiesFilterLabel">Genres</span>
          {filterGenres.length === 0 ? (
            <span class="communitiesFilterLabel">
              No genres selected — showing communities from all genres
            </span>
          ) : null}
          <TagList names={filterGenres} editableCallback={setFilterGenres} />
        </div>
      </div>
    </div>
  );
}

function CommunityComponent({ community }) {
  const navigate = useNavigate();
  return (
    <button
      class="communityPreview"
      onClick={() => {
        navigate(community.id);
      }}
    >
      <div class="communityPreviewSummaryCol">
        <div class="communityPreviewTitleRow">
          <span class="communityPreviewTitle">{community.name}</span>
          <TagList names={community.tags} />
        </div>
        <p class="communityPreviewDescription">{community.description}</p>
      </div>
      <div class="communityPreviewStatsCol">
        {community.posts.length > 0 ? (
          <span>Last post {formatTimeAgo(community.posts[0].time)}</span>
        ) : (
          <span></span>
        )}
        <span>{community.posts.length} posts</span>
      </div>
    </button>
  );
}

export default Communities;
