import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import MyCollections from "./MyCollections";
import { DemoAuthProvider } from "./DemoAuth";

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(
    "resonate.collections.v1.guest",
    JSON.stringify({
      savedDiscussions: ["calgary-rap:1"],
      savedReviews: ["review-1"],
      savedMusic: ["song-afrique-victime"],
      savedGenres: ["genre-electronic"],
      followedArtists: ["artist-nubya-garcia"],
      followedUsers: ["listener-2"],
      itemsById: {
        "review-1": {
          id: "review-1",
          type: "review",
          label: "Desert blues listening notes",
          targetLabel: "Afrique Victime",
          description: "A bright, raw guitar performance.",
        },
        "song-afrique-victime": {
          id: "song-afrique-victime",
          type: "song",
          label: "Afrique Victime",
          artist: "Mdou Moctar",
        },
        "genre-electronic": {
          id: "genre-electronic",
          type: "genre",
          label: "Electronic",
        },
        "artist-nubya-garcia": {
          id: "artist-nubya-garcia",
          type: "artist",
          label: "Nubya Garcia",
        },
        "listener-2": {
          id: "listener-2",
          displayname: "Rayan",
        },
      },
    }),
  );
});

function renderCollections() {
  return render(
    <DemoAuthProvider>
      <MyCollections />
    </DemoAuthProvider>,
  );
}

test("collections resolve discussions, reviews, music, taxonomy, and follows", () => {
  renderCollections();

  expect(
    screen.getByRole("link", { name: "Open My thoughts about this song" }),
  ).toHaveAttribute("href", "/communities/calgary-rap/1");
  expect(screen.getByText("Desert blues listening notes")).toBeInTheDocument();
  expect(screen.getAllByText("Afrique Victime")).toHaveLength(2);
  expect(screen.getByText("Electronic")).toBeInTheDocument();
  expect(screen.getByText("Nubya Garcia")).toBeInTheDocument();
  expect(screen.getByText("Rayan")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Music" }));
  expect(
    screen.getByRole("heading", { name: "Saved music" }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Saved discussions" }),
  ).not.toBeInTheDocument();
});

test("removing a saved item updates the user's collection record", () => {
  renderCollections();
  fireEvent.click(
    screen.getByRole("button", { name: "Remove Afrique Victime" }),
  );

  expect(
    JSON.parse(localStorage.getItem("resonate.collections.v1.guest"))
      .savedMusic,
  ).toEqual([]);
  expect(
    screen.getByRole("heading", { name: "Saved music" }).closest("section"),
  ).toHaveTextContent("Nothing saved here yet.");
});
