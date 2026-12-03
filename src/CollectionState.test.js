import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
const { usersData, defaultUser } = require("./mockdata/Users");
const {
  emptyCollections,
  normalizeCollections,
  collectionListFields,
} = require("./CollectionState");
const {
  readCollectionCache,
  writeCollectionCache,
} = require("./CollectionStore");
const { useUserCollections } = require("./CollectionHooks");
const { toggleUserCollectionItem } = require("./Functions");
const MyCollections = require("./MyCollections").default;
beforeEach(() => localStorage.clear());
test("only the five sample fixtures carry independent complete collection defaults", () => {
  expect(usersData.map((user) => user.username)).toEqual([
    "sebastian-rap",
    "tinu",
    "jason",
    "charli",
    "rayanyyc",
  ]);
  for (const user of [...usersData, defaultUser]) {
    expect(Object.keys(user.collections).sort()).toEqual(
      [...collectionListFields, "itemsById"].sort(),
    );
    for (const field of collectionListFields)
      expect(user.collections[field]).toEqual([]);
    expect(user.collections.itemsById).toEqual({});
  }
  expect(usersData[0].collections.savedMusic).not.toBe(
    usersData[1].collections.savedMusic,
  );
  expect(usersData[0].collections.itemsById).not.toBe(
    defaultUser.collections.itemsById,
  );
});
test("normalization fills missing fields without resetting saved data", () => {
  const before = {
    savedMusic: ["track-a"],
    savedReviews: ["review-a"],
    itemsById: { "track-a": { label: "A track" } },
    extra: "preserved",
  };
  const next = normalizeCollections(before);
  expect(next.savedMusic).toEqual(["track-a"]);
  expect(next.itemsById["track-a"].label).toBe("A track");
  expect(next.createdPosts).toEqual([]);
  expect(next.extra).toBe("preserved");
  expect(normalizeCollections({ savedMusic: null, itemsById: [] })).toEqual(
    emptyCollections(),
  );
});
test("collection changes refresh separate screens and stay isolated by account", () => {
  function Observer({ id }) {
    const [collections] = useUserCollections(id);
    return <span data-testid={id}>{collections.savedMusic.join(",")}</span>;
  }
  render(
    <>
      <Observer id="rayan" />
      <Observer id="tinu" />
      <button
        onClick={() =>
          toggleUserCollectionItem("rayan", "savedMusic", "track-a", {
            id: "track-a",
            label: "Track A",
          })
        }
      >
        Save track
      </button>
    </>,
  );
  fireEvent.click(screen.getByText("Save track"));
  expect(screen.getByTestId("rayan")).toHaveTextContent("track-a");
  expect(screen.getByTestId("tinu")).toBeEmptyDOMElement();
  expect(readCollectionCache("rayan").savedGenres).toEqual([]);
  expect(readCollectionCache("rayan").itemsById["track-a"].label).toBe(
    "Track A",
  );
});
test("My Collections displays liked songs and all three created-content fields", () => {
  const state = emptyCollections();
  state.likedSongs = ["song"];
  state.createdReviews = ["review"];
  state.createdPosts = ["calgary-rap:1"];
  state.createdEvents = ["event"];
  state.itemsById = {
    song: { id: "song", label: "Liked track" },
    review: { id: "review", label: "My listening notes" },
    event: { id: "event", label: "My local event" },
  };
  writeCollectionCache("guest", state);
  render(<MyCollections />);
  expect(screen.getByText("Liked track")).toBeInTheDocument();
  expect(screen.getByText("My listening notes")).toBeInTheDocument();
  expect(screen.getByText("My local event")).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: "Open My thoughts about this song" }),
  ).toHaveAttribute("href", "/communities/calgary-rap/1");
});

test("song likes and saved reviews from Explore Music appear in My Collections", () => {
  const ExploreMusic = require("./ExploreMusic").default;
  localStorage.setItem(
    "resonate.exploreMusic.reviews.v1",
    JSON.stringify({
      1: [
        {
          id: "sample-review",
          author: "Rayan",
          body: "A thoughtful listening note.",
        },
      ],
    }),
  );
  const view = render(<ExploreMusic />);
  fireEvent.click(
    screen.getByRole("button", { name: "Like Middle Child", exact: true }),
  );
  expect(readCollectionCache("guest").likedSongs).toEqual([1]);
  fireEvent.click(
    screen.getByRole("button", { name: "Review Middle Child", exact: true }),
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Save review by Rayan", exact: true }),
  );
  expect(readCollectionCache("guest").savedReviews).toEqual(["sample-review"]);
  view.unmount();
  render(<MyCollections />);
  expect(
    screen.getByRole("heading", { name: "Liked songs" }).closest("section"),
  ).toHaveTextContent("Middle Child");
  expect(screen.getByText("Review of Middle Child")).toBeInTheDocument();
});
