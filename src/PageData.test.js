import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
global.TextEncoder = require("util").TextEncoder;
jest.mock("react-router-dom", () => jest.requireActual("react-router"));
const { MemoryRouter } = require("react-router-dom");
const Communities = require("./Communities").default;
const Search = require("./Search").default;
const { TagList, UserInfo } = require("./CommonComponents");
const { stringToColour } = require("./Functions");
const {
  normalizeSharedCommunity,
  normalizeSharedProfile,
} = require("./SharedData");
beforeEach(() => localStorage.clear());
test("community pages render stale cached null tags without crashing", () => {
  localStorage.setItem(
    "resonate.communities",
    JSON.stringify([
      {
        id: "sample-0",
        name: "Sample community",
        description: "Music",
        tags: [null, "Jazz"],
        posts: [],
      },
    ]),
  );
  render(
    <MemoryRouter>
      <Communities />
    </MemoryRouter>,
  );
  expect(screen.getByText("Sample community")).toBeInTheDocument();
  expect(screen.getByText("Jazz")).toBeInTheDocument();
});
test("search matches user biographies and tolerates absent user body fields", () => {
  localStorage.setItem(
    "resonate.users",
    JSON.stringify([
      {
        username: "tinu",
        displayname: "Tinu",
        bio: "Enjoys dancing",
        genres: [],
        artists: [],
        topArists: [],
        location: { shareText: "Canada" },
      },
    ]),
  );
  render(
    <MemoryRouter initialEntries={["/search?search=dancing"]}>
      <Search />
    </MemoryRouter>,
  );
  expect(screen.getByText("Tinu · Canada")).toBeInTheDocument();
});
test("search with no user match stays usable", () => {
  render(
    <MemoryRouter initialEntries={["/search?search=not-a-real-match"]}>
      <Search />
    </MemoryRouter>,
  );
  expect(screen.getByText("No users match your search")).toBeInTheDocument();
});
test("shared records normalize invalid lists and absent location data", () => {
  expect(
    normalizeSharedCommunity({
      id: "group",
      data: { tags: [null, undefined, 42, "Jazz", ""] },
    }).tags,
  ).toEqual(["Jazz"]);
  expect(
    normalizeSharedProfile({
      id: "user",
      genres: null,
      artists: null,
      city: "Calgary",
    }),
  ).toMatchObject({
    genres: [],
    topArists: [],
    location: { shareText: "Calgary" },
  });
  expect(() => stringToColour(null)).not.toThrow();
});
test("tag lists accept missing values and user cards accept optional profile fields", () => {
  const view = render(<TagList names={null} />);
  expect(view.container.querySelectorAll(".tag")).toHaveLength(0);
  view.unmount();
  localStorage.setItem(
    "resonate.users",
    JSON.stringify([
      {
        username: "new-listener",
        displayname: "New listener",
        bio: "",
        genres: [],
      },
    ]),
  );
  render(<UserInfo username="new-listener" />);
  expect(screen.getByText("New listener")).toBeInTheDocument();
});
