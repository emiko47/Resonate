import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import MusicArtwork from "./MusicArtwork";
import ExploreMusic from "./ExploreMusic";
import { DemoAuthProvider } from "./DemoAuth";

test("default songs display Apple artwork before a catalog search", () => {
  localStorage.clear();
  render(
    <DemoAuthProvider>
      <ExploreMusic />
    </DemoAuthProvider>,
  );
  for (const title of [
    "Middle Child",
    "Redbone",
    "Nights",
    "After Hours",
    "Self Care",
    "PRIDE.",
  ]) {
    expect(
      screen.getByRole("img", { name: `${title} artwork` }),
    ).toHaveAttribute("src", expect.stringContaining("mzstatic.com"));
  }
});

test("failed artwork falls back and recovers when its source changes", () => {
  const { rerender } = render(
    <MusicArtwork
      item={{ title: "Track", image: "https://example.test/broken.jpg" }}
      className="albumArt"
    />,
  );
  fireEvent.error(screen.getByRole("img", { name: "Track artwork" }));
  expect(
    screen.getByRole("img", { name: "Track artwork unavailable" }),
  ).toBeInTheDocument();
  rerender(
    <MusicArtwork
      item={{ title: "Track", image: "https://example.test/new.jpg" }}
      className="albumArt"
    />,
  );
  expect(screen.getByRole("img", { name: "Track artwork" })).toHaveAttribute(
    "src",
    "https://example.test/new.jpg",
  );
});
