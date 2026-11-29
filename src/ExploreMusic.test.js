import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import ExploreMusic from "./ExploreMusic";
import { DemoAuthProvider } from "./DemoAuth";

beforeEach(() => {
  localStorage.clear();
  window.open = jest.fn();
});

function renderExploreMusic() {
  return render(
    <DemoAuthProvider>
      <ExploreMusic />
    </DemoAuthProvider>,
  );
}

test("search text combines with the item-type filter", () => {
  renderExploreMusic();

  fireEvent.change(screen.getByLabelText("Filter by item type"), {
    target: { value: "song" },
  });
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "Afrique Victime" },
  });

  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(screen.getByText("Mdou Moctar")).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("Filter by item type"), {
    target: { value: "niche" },
  });
  expect(screen.getByText(/No matching music yet/)).toBeInTheDocument();
});

test("saving a song persists its stable id in the guest collection", () => {
  renderExploreMusic();
  const songCard = screen
    .getAllByRole("article")
    .find((article) => within(article).queryByText("Afrique Victime"));

  fireEvent.click(within(songCard).getByRole("button", { name: "Save Afrique Victime" }));

  expect(
    JSON.parse(localStorage.getItem("resonate.collections.v1.guest")),
  ).toEqual({
    savedMusic: ["song-afrique-victime"],
    itemsById: {
      "song-afrique-victime": expect.objectContaining({
        label: "Afrique Victime",
        artist: "Mdou Moctar",
      }),
    },
  });
  expect(
    within(songCard).getByRole("button", { name: "Remove Afrique Victime" }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("provider icons require confirmation before opening a search", () => {
  renderExploreMusic();
  const songCard = screen
    .getAllByRole("article")
    .find((article) => within(article).queryByText("Afrique Victime"));

  fireEvent.click(
    within(songCard).getByRole("button", {
      name: "Search Afrique Victime on Spotify",
    }),
  );
  expect(window.open).not.toHaveBeenCalled();
  expect(screen.getByRole("dialog")).toHaveTextContent("Search for Afrique Victime by Mdou Moctar");

  fireEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(window.open).toHaveBeenCalledWith(
    "https://open.spotify.com/search/Afrique%20Victime%20Mdou%20Moctar",
    "_blank",
    "noopener,noreferrer",
  );
});

test("live artist search maps results into the same cards", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      results: [
        {
          artistId: 77,
          artistName: "Little Simz",
          primaryGenreName: "Hip-Hop",
          artistViewUrl: "https://music.apple.com/artist/77",
        },
      ],
    }),
  });
  renderExploreMusic();

  fireEvent.change(screen.getByLabelText("Filter by item type"), {
    target: { value: "artist" },
  });
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "Little Simz" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Search catalog" }));

  await waitFor(() => expect(screen.getByText("Little Simz")).toBeInTheDocument());
  expect(screen.getByText("Hip-Hop")).toBeInTheDocument();
});

test("song search displays the iTunes response without re-filtering its metadata", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      results: [
        {
          trackId: 8122,
          artistId: 92,
          trackName: "Unexpected Match",
          artistName: "A Different Artist",
          primaryGenreName: "Rock",
        },
      ],
    }),
  });
  renderExploreMusic();

  fireEvent.change(screen.getByLabelText("Filter by item type"), {
    target: { value: "song" },
  });
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "niche search phrase" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Search catalog" }));

  expect(await screen.findByText("Unexpected Match")).toBeInTheDocument();
  expect(localStorage.getItem("resonate.collections.v1.guest")).toBeNull();
});

test("similar search uses selected niche terms and only saves after the save action", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      results: [
        {
          trackId: 7821,
          artistId: 91,
          trackName: "Desert Echo",
          artistName: "Afar Ensemble",
          primaryGenreName: "Rock",
          artworkUrl100: "https://example.test/cover.jpg",
          trackViewUrl: "https://music.apple.com/track/7821",
        },
      ],
    }),
  });
  renderExploreMusic();
  const songCard = screen
    .getAllByRole("article")
    .find((article) => within(article).queryByText("Afrique Victime"));

  fireEvent.click(
    within(songCard).getByRole("button", {
      name: "Find similar songs to Afrique Victime",
    }),
  );
  fireEvent.click(screen.getByLabelText("Niche"));
  fireEvent.click(screen.getByRole("button", { name: "Find songs" }));

  await waitFor(() => expect(screen.getByText("Desert Echo")).toBeInTheDocument());
  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining("term=Tuareg+guitar+Desert+blues"),
  );
  expect(localStorage.getItem("resonate.collections.v1.guest")).toBeNull();

  const resultCard = screen
    .getAllByRole("article")
    .find((article) => within(article).queryByText("Desert Echo"));
  fireEvent.click(
    within(resultCard).getByRole("button", { name: "Save Desert Echo" }),
  );
  expect(
    JSON.parse(localStorage.getItem("resonate.collections.v1.guest")).savedMusic,
  ).toEqual(["itunes-song-7821"]);
});

test("reviews can be created for Explore items and are available to My Collections", () => {
  renderExploreMusic();
  fireEvent.click(screen.getByRole("button", { name: "Review Afrique Victime" }));
  fireEvent.change(screen.getByLabelText("Your review"), {
    target: { value: "A raw, propulsive guitar performance." },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save review" }));

  const collections = JSON.parse(
    localStorage.getItem("resonate.collections.v1.guest"),
  );
  expect(collections.savedReviews).toHaveLength(1);
  expect(collections.createdReviews).toEqual(collections.savedReviews);
  expect(collections.itemsById[collections.savedReviews[0]]).toMatchObject({
    type: "review",
    targetType: "song",
    targetLabel: "Afrique Victime",
    description: "A raw, propulsive guitar performance.",
  });
});