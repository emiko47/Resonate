import { genres } from "./Genres";
import { chats } from "./Chat";
import { communitiesData } from "./Communities";
import { sampleEvents } from "./Events";
import { notificationsData } from "./Notifications";
import { usersData } from "./Users";

export const genresStorageKey = "resonate.genres";
export const chatsStorageKey = "resonate.chats";
export const communitiesStorageKey = "resonate.communities";
export const eventsStorageKey = "resonate.events";
export const notificationsStorageKey = "resonate.notifications";
export const usersStorageKey = "resonate.users";

export const communitiesTextFilterStorageKey =
  "resonate.filters.communities.search";
export const communitiesGenreFilterStorageKey =
  "resonate.filters.communities.genres";
export const postsTextFilterStorageKey = "resonate.filters.posts.search";
export const searchGenreFilterStorageKey = "resonate.filters.search.genres";

export function setJsonItem(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

export function readUsers() {
  const stored = readList(usersStorageKey);
  const legacyKey = "resonate.accounts.v1";
  const legacy = localStorage.getItem(legacyKey);
  const users = (stored || usersData).filter(
    (user) => user && user.id !== "christian-ta",
  );
  for (const account of legacy === null ? [] : readList(legacyKey) || []) {
    if (
      !account ||
      typeof account.id !== "string" ||
      account.id === "christian-ta" ||
      typeof account.email !== "string" ||
      typeof account.salt !== "string" ||
      !/^[a-f0-9]{64}$/.test(account.passwordHash)
    )
      continue;
    const index = users.findIndex((user) => user.id === account.id);
    const existing = users[index];
    if (existing?.passwordHash) continue;
    const migrated = {
      ...existing,
      ...account,
      username:
        account.username || existing?.username || "listener-" + account.id,
      location: existing?.location || { shareText: account.city || "" },
      artists: Array.isArray(account.artists) ? account.artists : [],
      topArists: Array.isArray(account.artists)
        ? account.artists.filter(Boolean)
        : [],
    };
    if (index < 0) users.push(migrated);
    else users[index] = migrated;
  }
  if (!stored || legacy !== null || users.length !== stored.length) {
    setJsonItem(usersStorageKey, users);
    if (legacy !== null) localStorage.removeItem(legacyKey);
  }
  return users;
}

export function getJsonItem(key) {
  if (key === usersStorageKey) {
    return readUsers().map(
      ({ email, salt, passwordHash, ...profile }) => profile,
    );
  }
  let value;
  try {
    value = JSON.parse(localStorage.getItem(key));
  } catch {
    value = null;
  }
  if (value === null) {
    const defaults = {
      [genresStorageKey]: genres,
      [chatsStorageKey]: chats,
      [communitiesStorageKey]: communitiesData,
      [eventsStorageKey]: sampleEvents,
      [notificationsStorageKey]: notificationsData,
    };
    if (Object.prototype.hasOwnProperty.call(defaults, key)) {
      setJsonItem(key, defaults[key]);
      value = JSON.parse(localStorage.getItem(key));
    }
  }
  return value;
}

export function initMockData() {
  // Check if storage has been initialized already
  const checkItem = localStorage.getItem(genresStorageKey);
  if (checkItem !== null) {
    readUsers();
    if (localStorage.getItem(communitiesStorageKey) === null)
      setJsonItem(communitiesStorageKey, communitiesData);
    return;
  }
  // Write all default values to storage
  setJsonItem(genresStorageKey, genres);
  setJsonItem(chatsStorageKey, chats);
  setJsonItem(communitiesStorageKey, communitiesData);
  setJsonItem(eventsStorageKey, sampleEvents);
  setJsonItem(notificationsStorageKey, notificationsData);
  readUsers();
}
