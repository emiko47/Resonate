import { cloud } from "./CloudClient";
import { createSharedPost, trackCreatedItem } from "./SharedData";
import { useDemoAuth } from "./DemoAuth";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import "./cssfiles/createpost.css";
import BackButton from "./BackButton";
import DiscardButton from "./DiscardButton";
import Icon from "./Icon";
import {
  getJsonItem,
  setJsonItem,
  communitiesStorageKey,
} from "./mockdata/MockDataStorage";
import {
  readPostDrafts,
  savePostDraft,
  removePostDraft,
} from "./PostDraftStorage";

function CreatePost() {
  const navigate = useNavigate();
  const { session } = useDemoAuth();
  const [posting, setPosting] = useState(false);
  const [params] = useSearchParams();
  const draftId = params.get("draft");
  const [initial] = useState(() =>
    readPostDrafts().find((draft) => draft.id === draftId),
  );
  const [title, setTitle] = useState(initial?.title || "");
  const [content, setContent] = useState(initial?.content || "");
  const [error, setError] = useState("");
  const communityId =
    initial?.communityId || params.get("community") || "calgary-rap";
  const communities = getJsonItem(communitiesStorageKey);
  const community = communities.find((c) => c.id === communityId);
  if (community === undefined) {
    return <div>Community {communityId} does not exist.</div>;
  }
  const draftCount = readPostDrafts().length;
  const dirty = Boolean(title || content);
  function saveAndLeave(destination) {
    try {
      if (dirty)
        savePostDraft({
          id: initial?.id,
          title,
          content,
          communityId,
          communityName: community.name,
        });
      navigate(destination);
    } catch {
      setError(
        "Your draft could not be saved. Please keep this page open and try again.",
      );
    }
  }
  return (
    <form
      id="createPostRoot"
      className="composition-page"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!title.trim() || !content.trim()) {
          setError("Add a title and content before creating your post.");
          return;
        }
        try {
          if (cloud) {
            if (!session) throw Error("Please log in to create a post.");
            setPosting(true);
            const id = await createSharedPost(
              communityId,
              { title, content },
              session.id,
            );
            if (initial?.id) removePostDraft(initial.id);
            navigate(`/communities/${communityId}/${id}`);
            return;
          }
          if (initial?.id) removePostDraft(initial.id);
          const postId = `post-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          community.posts.push({
            id: postId,
            name: title,
            username:
              session?.username || session?.displayname || "Guest listener",
            body: content,
            time: Date.now(),
            comments: [],
          });
          setJsonItem(communitiesStorageKey, communities);
          trackCreatedItem(session?.id || "guest", "createdPosts", postId, {
            id: postId,
            type: "post",
            label: title.trim(),
            description: content.trim(),
            communityId,
            postId,
            href: `/communities/${communityId}/${postId}`,
          });
          navigate(`/communities/${communityId}/${postId}`);
        } catch {
          setError("Could not update your saved draft. Please try again.");
        }
      }}
    >
      <BackButton
        label="Back to community"
        onClick={() => saveAndLeave(`/communities/${communityId}`)}
      />
      <header className="composition-heading">
        <div className="composition-heading-top">
          <span className="eyebrow">COMMUNITY CONVERSATIONS</span>
          <Link
            className="drafts-link"
            to={`/postdrafts?community=${encodeURIComponent(communityId)}`}
            onClick={(event) => {
              event.preventDefault();
              saveAndLeave(
                `/postdrafts?community=${encodeURIComponent(communityId)}`,
              );
            }}
          >
            <Icon name="edit" size={15} />
            Post drafts{draftCount ? ` (${draftCount})` : ""}
          </Link>
        </div>
        <h1>{initial ? "Continue your post" : "Create a post"}</h1>
        <p>
          A good conversation starts with a song. Share what's on your mind.
        </p>
      </header>
      <div className="composition-card">
        <div className="composition-community">
          <Icon name="users" size={18} />
          <span>
            Posting in <strong>{community.name}</strong>
          </span>
        </div>
        <div id="createPostTitleArea">
          <label htmlFor="post-title">Title</label>
          <input
            id="post-title"
            required
            maxLength={120}
            placeholder="Give your conversation a title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <span className="field-hint">{title.length}/120 characters</span>
        </div>
        <div id="createPostDescriptionBox">
          <label htmlFor="createPostDescriptionText">Content</label>
          <textarea
            id="createPostDescriptionText"
            required
            placeholder="Share a discovery, ask a question, or start a conversation…"
            value={content}
            onChange={(event) => setContent(event.target.value)}
          />
        </div>
        {error && (
          <p role="alert" className="event-error">
            {error}
          </p>
        )}
        <p className="composition-save-hint">
          <Icon name="save" size={13} />
          Back also saves your unfinished post as a draft.
        </p>
        <div id="createPostActionsRow" className="creation-actions">
          <div className="creation-primary-actions">
            <button
              id="createPostCreateButton"
              type="submit"
              disabled={posting}
            >
              <Icon name="plus" size={18} />
              Create Post
            </button>
            <button
              className="creation-secondary"
              type="button"
              disabled={!dirty}
              onClick={() =>
                saveAndLeave(
                  `/postdrafts?community=${encodeURIComponent(communityId)}`,
                )
              }
            >
              <Icon name="save" size={17} />
              Save for Later
            </button>
          </div>
          <DiscardButton
            className="discard-action"
            subject="post"
            onDiscard={() => {
              try {
                if (initial?.id) removePostDraft(initial.id);
                navigate(`/communities/${communityId}`);
              } catch {
                setError(
                  "Could not discard the saved draft. Please try again.",
                );
              }
            }}
          />
        </div>
      </div>
    </form>
  );
}
export default CreatePost;
