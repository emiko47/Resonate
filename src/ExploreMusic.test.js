import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import ExploreMusic from "./ExploreMusic";
import { DemoAuthProvider } from "./DemoAuth";

beforeEach(() => {
	localStorage.clear();
	window.open = jest.fn();
	global.fetch = jest.fn().mockResolvedValue({
		ok: true,
		json: async () => ({
			results: [
				{
					trackId: 555,
					artistId: 55,
					trackName: "Search Result Track",
					artistName: "Test Artist",
					primaryGenreName: "Experimental",
					artworkUrl100: "https://example.test/cover.jpg",
					collectionName: "Test Album",
					trackViewUrl: "https://music.apple.com/test-track",
				},
			],
		}),
	});
});

function renderExplore() {
	return render(
		<DemoAuthProvider>
			<ExploreMusic />
		</DemoAuthProvider>,
	);
}

test("item review modal shows details, empty state, author/date, and posts a review", () => {
	renderExplore();
	fireEvent.click(screen.getByRole("button", { name: "Review Middle Child" }));

	const dialog = screen.getByRole("dialog", { name: "Middle Child" });
	expect(within(dialog).getByText("No Reviews for this song.")).toBeInTheDocument();
	expect(within(dialog).getAllByRole("button", { name: "Back to results" })).toHaveLength(2);
	fireEvent.click(within(dialog).getByRole("button", { name: "Write a review" }));
	fireEvent.change(within(dialog).getByLabelText("Your review"), {
		target: { value: "A vivid, memorable track." },
	});
	fireEvent.click(within(dialog).getByRole("button", { name: "Post review" }));

	expect(within(dialog).getByText("A vivid, memorable track.")).toBeInTheDocument();
	expect(within(dialog).getByText("Guest listener")).toBeInTheDocument();
	expect(within(dialog).getByRole("time")).toHaveAttribute("datetime");
	expect(JSON.parse(localStorage.getItem("resonate.exploreMusic.reviews.v1"))["1"]).toHaveLength(1);
});

test("long reviews expand and collapse", () => {
	localStorage.setItem(
		"resonate.exploreMusic.reviews.v1",
		JSON.stringify({
			1: [{ id: "long-review", author: "Tinu", body: "A long review. ".repeat(35), createdAt: "2026-11-29T12:00:00.000Z" }],
		}),
	);
	renderExplore();
	fireEvent.click(screen.getByRole("button", { name: "Review Middle Child" }));
	fireEvent.click(screen.getByRole("button", { name: "Read full review" }));
	expect(screen.getByRole("button", { name: "Show less" })).toHaveAttribute("aria-expanded", "true");
	fireEvent.click(screen.getByRole("button", { name: "Show less" }));
	expect(screen.getByRole("button", { name: "Read full review" })).toHaveAttribute("aria-expanded", "false");
});

test("search input and iTunes results are restored after remount", async () => {
	const view = renderExplore();
	fireEvent.change(screen.getByRole("searchbox"), {
		target: { value: "obscure artist phrase" },
	});
	fireEvent.click(screen.getByRole("button", { name: "Search" }));
	expect(global.fetch).toHaveBeenCalledTimes(1);
	expect(await screen.findByText("Search Result Track")).toBeInTheDocument();
	view.unmount();

	renderExplore();
	expect(screen.getByRole("searchbox")).toHaveValue("obscure artist phrase");
	expect(screen.getByText("Search Result Track")).toBeInTheDocument();
});

test("item-type filter restores genres, subgenres, and niches without top tabs", () => {
	renderExplore();
	expect(screen.queryByRole("tab", { name: "Songs" })).not.toBeInTheDocument();
	expect(screen.queryByRole("tab", { name: "Artists" })).not.toBeInTheDocument();

	fireEvent.change(screen.getByLabelText("Filter by item type"), {
		target: { value: "niche" },
	});
	expect(screen.getAllByRole("button", { name: /^Save / })).toHaveLength(3);
	expect(screen.getByText("Tuareg guitar")).toBeInTheDocument();

	fireEvent.change(screen.getByLabelText("Filter by item type"), {
		target: { value: "subgenre" },
	});
	expect(screen.getAllByRole("button", { name: /^Save / })).toHaveLength(3);
	expect(screen.getByText("Spiritual jazz")).toBeInTheDocument();

	fireEvent.change(screen.getByLabelText("Filter by item type"), {
		target: { value: "genre" },
	});
	expect(screen.getAllByRole("button", { name: /^Save / })).toHaveLength(3);
	expect(screen.getAllByText("Electronic").length).toBeGreaterThan(0);
});

test("default song cards keep Find Similar", () => {
	renderExplore();
	expect(screen.getByRole("button", { name: "Find songs similar to Middle Child" })).toBeInTheDocument();
});

test("changing type re-runs the query and search trail restores previous results", async () => {
	global.fetch = jest.fn((url) => {
		const entity = new URL(url).searchParams.get("entity");
		const results = entity === "musicArtist"
			? [{ artistId: 77, artistName: "Jason Artist", primaryGenreName: "Rock" }]
			: [{ trackId: 88, artistId: 77, trackName: "Jason Song", artistName: "Jason Band", primaryGenreName: "Rock" }];
		return Promise.resolve({ ok: true, json: async () => ({ results }) });
	});
	renderExplore();
	fireEvent.change(screen.getByLabelText("Filter by item type"), {
		target: { value: "all" },
	});
	fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Jason" } });
	fireEvent.click(screen.getByRole("button", { name: "Search" }));
	await screen.findAllByText("Jason Artist");
	expect(screen.getByText("Jason Song")).toBeInTheDocument();

	fireEvent.change(screen.getByLabelText("Filter by item type"), {
		target: { value: "song" },
	});
	await waitFor(() => expect(screen.queryAllByText("Jason Artist")).toHaveLength(0));
	expect(screen.getByText("Jason Song")).toBeInTheDocument();

	fireEvent.change(screen.getByLabelText("Filter by item type"), {
		target: { value: "artist" },
	});
	await waitFor(() => expect(screen.queryByText("Jason Song")).not.toBeInTheDocument());
	expect(screen.getAllByText("Jason Artist")).toHaveLength(2);

	fireEvent.click(screen.getByRole("button", { name: "Back to previous search results" }));
	expect(screen.getByLabelText("Filter by item type")).toHaveValue("song");
	expect(screen.getByText("Jason Song")).toBeInTheDocument();
	expect(screen.queryByText("Jason Artist")).not.toBeInTheDocument();

	fireEvent.click(screen.getByRole("button", { name: "Jason (All)" }));
	expect(screen.getByText("Jason Song")).toBeInTheDocument();
	expect(screen.getAllByText("Jason Artist")).toHaveLength(2);
});

test("save button persists the song and toggles it back out of My Collections", () => {
	renderExplore();
	fireEvent.click(screen.getByRole("button", { name: "Save Middle Child" }));

	const key = "resonate.collections.v1.guest";
	let saved = JSON.parse(localStorage.getItem(key));
	expect(saved.savedMusic).toEqual([1]);
	expect(saved.itemsById["1"]).toMatchObject({ title: "Middle Child", artist: "J. Cole" });
	expect(screen.getByRole("button", { name: "Remove Middle Child" })).toHaveAttribute("aria-pressed", "true");

	fireEvent.click(screen.getByRole("button", { name: "Remove Middle Child" }));
	saved = JSON.parse(localStorage.getItem(key));
	expect(saved.savedMusic).toEqual([]);
});

test.each([
	["Spotify", "https://open.spotify.com/search/Middle%20Child%20J.%20Cole"],
	["YouTube", "https://www.youtube.com/results?search_query=Middle%20Child%20J.%20Cole"],
	["Apple Music", "https://music.apple.com/search?term=Middle%20Child%20J.%20Cole"],
])("%s button confirms before opening the item search", (provider, expectedUrl) => {
	renderExplore();
	fireEvent.click(screen.getByRole("button", { name: `Search Middle Child on ${provider}` }));

	expect(window.open).not.toHaveBeenCalled();
	expect(screen.getByRole("dialog", { name: `Search on ${provider}?` })).toHaveTextContent(
		"Search for Middle Child by J. Cole.",
	);
	fireEvent.click(screen.getByRole("button", { name: "Continue" }));
	expect(window.open).toHaveBeenCalledWith(expectedUrl, "_blank", "noopener,noreferrer");
});

test("review draft and open modal are restored after remount", () => {
	const view = renderExplore();
	fireEvent.click(screen.getByRole("button", { name: "Review Middle Child" }));
	fireEvent.click(screen.getByRole("button", { name: "Write a review" }));
	fireEvent.change(screen.getByLabelText("Your review"), {
		target: { value: "An unfinished review draft." },
	});
	view.unmount();

	renderExplore();
	expect(screen.getByRole("dialog", { name: "Middle Child" })).toBeInTheDocument();
	expect(screen.getByLabelText("Your review")).toHaveValue("An unfinished review draft.");
});

test("clear search resets results and filters, and stays cleared after reopening", async () => {
  const view = renderExplore();
  fireEvent.change(screen.getByLabelText("Filter by item type"), { target: { value: "song" } });
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "test" } });
  fireEvent.click(screen.getByRole("button", { name: "Search", exact: true }));
  await screen.findByText("Search Result Track");
  fireEvent.click(screen.getByRole("button", { name: "Clear search & filters" }));
  expect(screen.getByRole("searchbox")).toHaveValue("");
  expect(screen.getByLabelText("Filter by item type")).toHaveValue("all");
  expect(screen.queryByText("Search Result Track")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Review Middle Child" })).toBeInTheDocument();
  view.unmount();
  renderExplore();
  expect(screen.getByRole("button", { name: "Review Middle Child" })).toBeInTheDocument();
});

test("back from the first search returns to default music", async () => {
  renderExplore();
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "test" } });
  fireEvent.click(screen.getByRole("button", { name: "Search", exact: true }));
  await screen.findByText("Search Result Track");
  fireEvent.click(screen.getByRole("button", { name: "Back to previous search results" }));
  expect(screen.getByRole("button", { name: "Review Middle Child" })).toBeInTheDocument();
  expect(screen.queryByText("Search Result Track")).not.toBeInTheDocument();
});

test("clearing a pending search ignores its late response", async () => {
  let finish;
  global.fetch = jest.fn(() => new Promise(resolve => { finish = resolve; }));
  renderExplore();
  fireEvent.change(screen.getByLabelText("Filter by item type"), { target: { value: "song" } });
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "late" } });
  fireEvent.click(screen.getByRole("button", { name: "Search", exact: true }));
  fireEvent.click(screen.getByRole("button", { name: "Clear search & filters" }));
  await require("@testing-library/react").act(async () => {
    finish({ ok: true, json: async () => ({ results: [{ trackId: 999, trackName: "Late result" }] }) });
  });
  expect(screen.queryByText("Late result")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Review Middle Child" })).toBeInTheDocument();
});

test("clearing search history preserves current results and persists after reopening", async () => {
  const view = renderExplore();
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "test" } });
  fireEvent.click(screen.getByRole("button", { name: "Search", exact: true }));
  await screen.findByText("Search Result Track");
  fireEvent.click(screen.getByRole("button", { name: "Clear search history", exact: true }));
  expect(screen.queryByRole("button", { name: /^test \(/ })).not.toBeInTheDocument();
  expect(screen.getByText("Search Result Track")).toBeInTheDocument();
  view.unmount();
  renderExplore();
  expect(screen.queryByRole("button", { name: "Clear search history", exact: true })).not.toBeInTheDocument();
  expect(screen.getByText("Search Result Track")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Back to previous search results" }));
  expect(screen.getByRole("button", { name: "Review Middle Child" })).toBeInTheDocument();
});
