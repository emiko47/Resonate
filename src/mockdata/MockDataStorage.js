import { getLocalProfiles } from "../LocalAuth";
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

export function getJsonItem(key) {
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
      [usersStorageKey]: usersData,
    };
    if (Object.prototype.hasOwnProperty.call(defaults, key)) {
      setJsonItem(key, defaults[key]);
      value = JSON.parse(localStorage.getItem(key));
    }
  }
  if (key === usersStorageKey) {
    const localProfiles = getLocalProfiles();
    const localIds = new Set(localProfiles.map((profile) => profile.id));
    return [
      ...(Array.isArray(value) ? value : []).filter(
        (profile) => !localIds.has(profile?.id),
      ),
      ...localProfiles,
    ];
  }
  return value;
}

export function initMockData() {
  // Check if storage has been initialized already
  const checkItem = localStorage.getItem(genresStorageKey);
  if (checkItem !== null) {
    if (localStorage.getItem(usersStorageKey) === null)
      setJsonItem(usersStorageKey, usersData);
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
  setJsonItem(usersStorageKey, usersData);
}
