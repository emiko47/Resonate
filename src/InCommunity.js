import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import "./cssfiles/incommunity.css";
import "./cssfiles/commoncomponents.css";
import { formatTimeAgo } from "./Functions";
import { User } from "./CommonComponents";
import { Link } from "react-router-dom";
import BackButton from "./BackButton";
import Icon from "./Icon";

import { getJsonItem, communitiesStorageKey } from "./mockdata/MockDataStorage";
import { countComments } from "./Post";

function Community() {
  const { communityId } = useParams();
  const navigate = useNavigate();

  const community = getJsonItem(communitiesStorageKey).find(c => c.id === communityId);
  if (community === undefined) {
    return (
      <div>
        Community {communityId} does not exist.
      </div>
    )
  }

  return (
    <div id="communityRoot">
      <BackButton to="/communities" label="Back to communities" />
      <div id="communityHeader">
        <span>{community.name}</span>
        <p>{community.description}</p>
        <div>
          <input
            id="communityKeywords"
            type="text"
            placeholder="Search by title &amp; content"
          ></input>
          <button class="iconButton">
            <img
              width="15"
              height="15"
              src="https://img.icons8.com/ios/50/search--v1.png"
              alt="search posts"
            />
          </button>
        </div>
      </div>
      <div id="postsList">
        {community.posts.map((p) => (
          <PostComponent post={p} />
        ))}
      </div>
      <div id="postPageNumbers">
        <button style={{ marginRight: "8px" }}>&lt;</button>
        {[1, 2, 3, 4].map((pageNum) => (
          <button>{pageNum}</button>
        ))}
        <span>...</span>
        {[44, 45].map((pageNum) => (
          <button>{pageNum}</button>
        ))}
        <button style={{ marginLeft: "8px" }}>&gt;</button>
      </div>
      <button
        id="createPostButton"
        onClick={() => {
          navigate(`/createpost?community=${encodeURIComponent(communityId)}`);
        }}
      >
        <Icon name="plus" size={17} />
        Create Post
      </button>
      <Link
        className="community-drafts-link"
        to={`/postdrafts?community=${encodeURIComponent(communityId)}`}
      >
        <Icon name="edit" size={16} />
        Post drafts
      </Link>
    </div>
  );
}

function PostComponent({ post }) {
  const navigate = useNavigate();
  return (
    <button
      class="postPreview"
      onClick={() => {
        navigate(`${post.id}`);
      }}
    >
      <div class="postPreviewSummaryCol">
        <div class="postPreviewTitleRow">
          <span class="postPreviewTitle">{post.name}</span>
          <span class="postPreviewUser">
            &nbsp;· <User username={post.username} />
          </span>
        </div>
        <p class="postPreviewBody">{post.body.substring(0, 150)}</p>
      </div>
      <div class="postPreviewStatsCol">
        <span>{formatTimeAgo(post.time)}</span>
        <span>{countComments(post.comments)} comments</span>
      </div>
    </button>
  );
}

export default Community;
