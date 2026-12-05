import { useDemoAuth } from "./DemoAuth";
import { useUserCollections } from "./CollectionHooks";
import { toggleUserCollectionItem } from "./Functions";
import { useState, useRef, useEffect } from "react";
import ReactDOM from "react-dom";
import Select from "react-select";
import "./cssfiles/commoncomponents.css";
import Icon from "./Icon";
import { stringToColour, calculateDropdownPosition } from "./Functions";

import {
  getJsonItem,
  genresStorageKey,
  usersStorageKey,
} from "./mockdata/MockDataStorage";

function TagComponent({ name, removableCallback = undefined }) {
  let removeButton = <></>;
  if (removableCallback) {
    // If in an editable list, add a button to remove this tag
    removeButton = (
      <button class="iconButton" onClick={() => removableCallback(name)}>
        <img
          class="iconButtonImg"
          width="12"
          height="12"
          src="https://img.icons8.com/ios-glyphs/30/multiply.png"
          alt="x"
        ></img>
      </button>
    );
  }
  return (
    <span class="tag" style={{ backgroundColor: stringToColour(name) }}>
      {name}
      {removeButton}
    </span>
  );
}

function TagList({ names, editableCallback = undefined, creatable = false }) {
  names = Array.isArray(names)
    ? names.filter((name) => typeof name === "string" && name.trim())
    : [];
  const [unselectedNames, setUnselectedNames] = useState(
    getJsonItem(genresStorageKey)
      .filter((x) => !names.includes(x))
      .map((x) => ({ label: x, value: x })),
  );
  const [selectedName, setSelectedName] = useState(null);
  const [dropdownIsVisible, setDropdownIsVisible] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({
    left: "0px",
    top: "0px",
  });
  const dropdownRef = useRef(null);
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownIsVisible(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  let removableCallback = undefined;
  let addButton = <></>;
  if (editableCallback) {
    // If list is editable, make function to remove individual tags
    removableCallback = function (name) {
      const updatedNames = names.filter((x) => x !== name);
      editableCallback(updatedNames);
      unselectedNames.push({ label: name, value: name });
      setUnselectedNames(unselectedNames);
    };
    // Create button to search and add a tag
    const addCallback = function (event) {
      const newPosition = calculateDropdownPosition(event);
      setDropdownPosition(newPosition);
      setDropdownIsVisible(true);
    };
    addButton = (
      <div>
        <button class="iconButton" onClick={addCallback}>
          <img
            class="iconButtonImg"
            width="24"
            height="24"
            src="https://img.icons8.com/material-rounded/24/plus-2-math--v1.png"
            alt="add tag"
          />
        </button>
        {dropdownIsVisible &&
          ReactDOM.createPortal(
            <div
              class="tagAddDropdown"
              style={dropdownPosition}
              ref={dropdownRef}
            >
              <div>
                <Select
                  options={unselectedNames}
                  value={selectedName}
                  onChange={setSelectedName}
                />
              </div>
              <button
                class="iconButton"
                onClick={() => {
                  if (selectedName) {
                    const index = unselectedNames.find(
                      (x) => x.value === selectedName.value,
                    );
                    if (index !== -1) {
                      unselectedNames.splice(index, 1);
                      editableCallback([...names, selectedName.value]);
                      setUnselectedNames(unselectedNames);
                    }
                  }
                  setDropdownIsVisible(false);
                  setSelectedName(null);
                }}
              >
                <img
                  class="iconButtonImg"
                  width="30"
                  height="30"
                  src="https://img.icons8.com/ios-glyphs/30/plus-math.png"
                  alt="add selected"
                />
              </button>
            </div>,
            document.body,
          )}
      </div>
    );
  }
  return (
    <div class="tagBag">
      {names.map((name) => (
        <TagComponent name={name} removableCallback={removableCallback} />
      ))}
      {addButton}
    </div>
  );
}

function UserInfo({ username }) {
  const { session } = useDemoAuth();
  const userId = session?.id || "guest";
  const [collections] = useUserCollections(userId);
  if (session?.username === username) {
    return <span>That's you!</span>;
  }
  const user = getJsonItem(usersStorageKey).find(
    (u) => u.username === username,
  );
  if (user === undefined) {
    console.error(`Could not find user ${username}`);
    return undefined;
  }
  const followed = collections.followedUsers.some(
    (entry) =>
      String(typeof entry === "object" ? entry?.id : entry) ===
      String(user.id || user.username),
  );
  return (
    <div>
      <div class="userDropdownHeaderRow">
        <span>
          {user.displayname}
          {user.location?.shareText ? ` · ${user.location.shareText}` : ""}
        </span>
        {
          (() => {
            if (userId !== "guest") {
              const match = new Set(session.genres).intersection(new Set(user.genres)).size / new Set([...session.genres, ...user.genres]).size;
              return (
                <div class="userDropdownMatchOuter">
                  <div class="userDropdownMatchInner" style={{width: `${Math.ceil(match*100)}%`}} />
                  <span class="userDropdownMatchLabel">{Math.ceil(match*100)}%</span>
                </div>
              );
            } else {
              return null;
            }
          })()
        }
        <button
          class="iconButton"
          type="button"
          disabled={!session || session?.id === user.id}
          aria-label={`${followed ? "Unfollow" : "Follow"} ${user.displayname}`}
          aria-pressed={followed}
          title={!session ? "Log in to follow listeners" : undefined}
          onClick={(event) => {
            event.stopPropagation();
            toggleUserCollectionItem(
              userId,
              "followedUsers",
              user.id || user.username,
              {
                id: user.id || user.username,
                type: "listener",
                label: user.displayname,
                username: user.username,
                href: `/search?search=${encodeURIComponent(user.username)}`,
              },
            );
          }}
        >
          <img
            class="iconButtonImg"
            width="18"
            height="18"
            src="https://img.icons8.com/material-rounded/24/plus-2-math--v1.png"
            alt=""
          />
        </button>
      </div>
      <p class="userDropdownBio">{user.bio}</p>
      <div class="userDropdownListsRow">
        <div class="userDropdownTagList">
          <TagList names={user.genres} />
        </div>
        {Array.isArray(user.topArists) && user.topArists.length !== 0 ? (
          <div>
            <span>You should check out:</span>
            <ol>
              {user.topArists.map((artist) => (
                <li>{artist}</li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function User({ username }) {
  const [dropdownIsVisible, setDropdownIsVisible] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({
    left: "0px",
    top: "0px",
  });
  return (
    <span
      class="userButton"
      onClick={(event) => {
        if (!dropdownIsVisible) {
          event.stopPropagation();
          const newPosition = calculateDropdownPosition(event);
          setDropdownPosition(newPosition);
          setDropdownIsVisible(true);
        }
      }}
    >
      <span className="userAvatar">
        <Icon name="user" size={16} />
      </span>
      <strong>{username}</strong>
      {dropdownIsVisible &&
        ReactDOM.createPortal(
          <div
            class="userDropdownOuter"
            style={dropdownPosition}
            onMouseLeave={(event) => {
              setDropdownIsVisible(false);
            }}
          >
            <div class="userDropdownInner">
              <UserInfo username={username} />
            </div>
          </div>,
          document.body,
        )}
    </span>
  );
}

export { TagList, User, UserInfo };
