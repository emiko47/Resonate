import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './cssfiles/communities.css';
import Icon from './Icon';
import { TagList } from './CommonComponents';
import { formatTimeAgo } from './Functions';

import { getJsonItem, communitiesStorageKey } from './mockdata/MockDataStorage';
import { defaultGenres } from './mockdata/Genres';


function Communities() {
  const [activeTab, setActiveTab] = useState(0);
  const [filterGenres, setFilterGenres] = useState(defaultGenres);
  const navigate = useNavigate();

  const data = [
    { label: 'Discover', communities: getJsonItem(communitiesStorageKey) },
    { label: 'My Communities', communities: [] }
  ];

  return (
    <div id="communitiesRoot">
      {/* Communities tabs with lists */}
      <div>
        {/* Tab Headers */}
        <div id="communitiesTabs">
          {data.map((tab, index) => {
            const buttonStyle = {
              borderTopWidth: activeTab === index ? '2px' : '0px',
              borderBottomWidth: activeTab === index ? '0px' : '2px',
              borderLeftWidth: activeTab === index ? '2px' : '0px',
              borderRightWidth: activeTab === index ? '2px' : '0px',
              color: activeTab === index ? '#000000' : '#333'
            }
            return (
              <button class="communityTab" key={index} onClick={() => setActiveTab(index)} style={buttonStyle}>
                {tab.label}
              </button>
            );
          })}
        </div>
        {/* Tab Panels */}
        <div class="communitiesList">
          {data[activeTab].communities.filter(c => communityMatchesGenres(c, filterGenres)).map((c) => (
            <CommunityComponent community={c} />
          ))}
        </div>
        <button id="createCommunityButton" type="button" onClick={() => {
          navigate("../createcommunity");
        }}><Icon name="plus" size={17}/>Create Community</button>
      </div>

      {/* Filter pane */}
      <div id="communitiesFilterCol">
        <div>
          <span id="communitiesFilterTitle">Filters</span>
        </div>
        <div>
          <span class="communitiesFilterLabel">Search title &amp; description</span>
          <input id="communitiesKeywords" type="text"></input>
        </div>
        <div>
          <span class="communitiesFilterLabel">Genres</span>
          <TagList names={filterGenres} editableCallback={setFilterGenres} />
        </div>
      </div>
    </div>
  );
}


function CommunityComponent({community}) {
  const navigate = useNavigate();
  return (
    <button class="communityPreview" onClick={() => {
      navigate(community.id);
    }}>
      <div class="communityPreviewSummaryCol">
        <div class="communityPreviewTitleRow">
          <span class="communityPreviewTitle">{community.name}</span>
          <TagList names={community.tags} />
        </div>
        <p class="communityPreviewDescription">
          {community.description}
        </p>
      </div>
      <div class="communityPreviewStatsCol">
        {
          community.posts.length > 0
          ? <span>Last post {formatTimeAgo(community.posts[0].time)}</span>
          : <span></span>
        }
        <span>{community.posts.length} posts</span>
      </div>
    </button>
  );
}


function communityMatchesGenres(community, genres) {
  for (let i=0; i<genres.length; i++) {
    if (community.tags.includes(genres[i])) {
      return true;
    }
  }
  return false;
}


export default Communities;
