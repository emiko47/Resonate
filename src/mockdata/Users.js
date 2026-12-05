import { emptyCollections } from "../CollectionState";
import { genres } from "./Genres";

const defaultUser = {
  username: "rayanyyc",
  displayname: "Rayan",
  location: {
    x: 0,
    y: 0,
    shareLevel: "country",
    shareText: "Canada",
  },
  bio: "I'm a niche-music listener and beginner hobby DJ who mainly plays small house parties.",
  topArists: ["Slowdive", "Ride"],
  genres: [genres[0]],
  collections: emptyCollections(),
};

const sampleUsers = [
  {
    id: "0",
    email: "sebastian-rap@test.com",
    username: "sebastian-rap",
    displayname: "Sebastian",
    location: {
      shareText: "Canada",
    },
    city: "",
    avatar: "",
    bio: "I make rap music.",
    topArists: [],
    genres: ["Rap", "Latin Rap"],
    communities: ["calgary-rap"],
    salt: "bf381877b0b5edfdbd26ae6af2a015be",
    passwordHash: "fcee6830ee6c9685ce1f0eb4265873eefa7929fd9ef7ba45d9aa6fb84b507471",
    collections: emptyCollections()
  },
  {
    id: "1",
    email: "tinu@test.com",
    username: "tinu",
    displayname: "Tinu",
    location: {
      shareText: "Canada",
    },
    city: "",
    avatar: "",
    bio: "I love conversation, music, and dancing, and would like to get more connected with people who listen to the same artists and music genres I do.",
    topArists: ["Slowdive", "Ride"],
    genres: ["Shoegaze"],
    communities: [],
    salt: "bf381877b0b5edfdbd26ae6af2a015be",
    passwordHash: "fcee6830ee6c9685ce1f0eb4265873eefa7929fd9ef7ba45d9aa6fb84b507471",
    collections: emptyCollections()
  },
  {
    id: "2",
    email: "jason@test.com",
    username: "jason",
    displayname: "Jason",
    location: {
      shareText: "Canada",
    },
    city: "",
    avatar: "",
    bio: "I DJ for local restaurants and bars.",
    topArists: ["Slowdive", "Ride"],
    genres: ["Shoegaze"],
    communities: [],
    salt: "bf381877b0b5edfdbd26ae6af2a015be",
    passwordHash: "fcee6830ee6c9685ce1f0eb4265873eefa7929fd9ef7ba45d9aa6fb84b507471",
    collections: emptyCollections()
  },
  {
    id: "3",
    email: "charli@test.com",
    username: "charli",
    displayname: "Charli",
    location: {
      shareText: "Canada",
    },
    city: "",
    avatar: "",
    bio: "I like meaningful, story-driven tracks with catchy hooks.",
    topArists: ["Slowdive", "Ride"],
    genres: ["Shoegaze"],
    communities: [],
    salt: "bf381877b0b5edfdbd26ae6af2a015be",
    passwordHash: "fcee6830ee6c9685ce1f0eb4265873eefa7929fd9ef7ba45d9aa6fb84b507471",
    collections: emptyCollections()
  },
  {
    id: "4",
    email: "rayanyyc@test.com",
    username: "rayanyyc",
    displayname: "Rayan",
    location: {
      shareText: "Canada",
    },
    city: "",
    avatar: "",
    bio: "I'm a niche-music listener and beginner hobby DJ who mainly plays small house parties.",
    topArists: ["Slowdive", "Ride"],
    genres: ["Shoegaze"],
    communities: [],
    salt: "bf381877b0b5edfdbd26ae6af2a015be",
    passwordHash: "fcee6830ee6c9685ce1f0eb4265873eefa7929fd9ef7ba45d9aa6fb84b507471",
    collections: emptyCollections()
  },
];

const usersData = sampleUsers.map((user) => ({
  ...user,
  collections: emptyCollections(),
}));

export { defaultUser, usersData };
