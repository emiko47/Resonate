import { useState, useEffect } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import "./cssfiles/incommunity.css";
import "./cssfiles/commoncomponents.css";
import { formatTimeAgo } from "./Functions";
import { User } from "./CommonComponents";
import { Link } from "react-router-dom";
import BackButton from "./BackButton";
import Icon from "./Icon";
import { countComments } from "./Post";
import { useDemoAuth } from "./LocalAuth";

import {
  getJsonItem, setJsonItem,
  communitiesStorageKey,
  postsTextFilterStorageKey,
  usersStorageKey
} from "./mockdata/MockDataStorage";

function Community() {
  const { communityId } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const users = getJsonItem(usersStorageKey);
  const { session } = useDemoAuth();
  const userCommunities = session?.id && users.find(u => u.id === session.id).communities;
  const [joinedCommunity, setJoinedCommunity] = useState(userCommunities.includes(communityId));

  const [filterText, setFilterText] = useState(
    localStorage.getItem(postsTextFilterStorageKey) || "",
  );
  useEffect(() => {
    localStorage.setItem(postsTextFilterStorageKey, filterText);
  }, [filterText]);

  const community = getJsonItem(communitiesStorageKey).find(
    (c) => c.id === communityId,
  );
  if (community === undefined) {
    return <div>Community {communityId} does not exist.</div>;
  }
  const posts = community.posts.filter(
    (p) =>
      p.name.toLowerCase().includes(filterText.toLowerCase()) ||
      p.body.toLowerCase().includes(filterText.toLowerCase()),
  );
  const pageCount = Math.ceil(posts.length / 20);
  const page = Number(params.get("page") || "1");

  function makePageNumbers(numbers) {
    return numbers.map((pageNum) => <PageNumComponent pageNum={pageNum} />);
  }

  function PageNumComponent({ pageNum, display }) {
    if (!display) {
      if (pageNum <= 0 || pageNum > pageCount) {
        return null;
      }
      display = pageNum;
    }
    return (
      <button
        onClick={() => {
          setParams((prev) => {
            prev.set("page", pageNum);
            return prev;
          });
        }}
        disabled={pageNum < 1 || pageNum > pageCount || pageNum === page}
      >
        {display}
      </button>
    );
  }

  function toggleJoinedCommunity() {
    if (joinedCommunity) {
      userCommunities.splice(userCommunities.indexOf(communityId), 1);
    } else {
      userCommunities.push(communityId);
    }
    setJsonItem(usersStorageKey, users);
    setJoinedCommunity(!joinedCommunity);
  }

  return (
    <div id="communityRoot">
      <BackButton to="/communities" label="Back to communities" />
      <div id="communityHeader">
        <div id="communityHeaderTitleCol">
          <div id="communityHeaderTitleRow">
            <span id="communityTitle">{community.name}</span>
            {
              session
              ? <button id="communityJoinButton" onClick={toggleJoinedCommunity}>
                  {
                    joinedCommunity
                    ? [<Icon name="minus" size={18} />, <span>Unjoin</span>]
                    : [<Icon name="plus" size={18} />, <span>Join</span>]
                  }
                </button>
              : null
            }
          </div>
          <p id="communityDescription">{community.description}</p>
        </div>
        <div>
          <input
            id="communityKeywords"
            type="text"
            placeholder="Search by title &amp; content"
            value={filterText}
            onChange={(event) => {
              setFilterText(event.target.value);
            }}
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
        {posts.length === 0 ? (
          <span>
            {community.posts.length === 0
              ? "This community is empty. Make the first post!"
              : "No posts match your search"}
          </span>
        ) : null}
        {posts.slice((page - 1) * 20, page * 20).map((p) => (
          <PostComponent post={p} />
        ))}
      </div>
      <div id="postPageNumbers">
        <PageNumComponent
          pageNum={page - 1}
          display={"<"}
          style={{ marginRight: "8px" }}
        />
        {makePageNumbers([1])}
        {(() => {
          switch (page) {
            case 1:
              return makePageNumbers([2]);
            case 2:
              return makePageNumbers([2, 3]);
            case 3:
              return makePageNumbers([2, 3, 4]);
            default:
              return <span>...</span>;
          }
        })()}
        {(() => {
          if (pageCount <= 4) {
            return null;
          } else {
            switch (page) {
              case pageCount:
                return makePageNumbers([page - 1, page]);
              case pageCount - 1:
                return makePageNumbers([page - 1, page, page + 1]);
              case pageCount - 2:
                return makePageNumbers([page - 1, page, page + 1, page + 2]);
              default:
                return page <= 3
                  ? [<span>...</span>, makePageNumbers([pageCount])]
                  : [
                      ...makePageNumbers([page - 1, page, page + 1]),
                      <span>...</span>,
                      makePageNumbers([pageCount]),
                    ];
            }
          }
        })()}
        <PageNumComponent
          pageNum={page + 1}
          display={">"}
          style={{ marginLeft: "8px" }}
        />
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
