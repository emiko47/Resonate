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
      savedMusic: ["song-dream-signals"],
      itemsById: {
        "song-dream-signals": {
          id: "song-dream-signals",
          type: "song",
          label: "Dream Signals",
          artist: "The Example",
        },
      },
    }),
  );
});

test("removing a saved collection item shows confirmation feedback", () => {
  render(
    <DemoAuthProvider>
      <MyCollections />
    </DemoAuthProvider>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Remove Dream Signals" }));

  expect(screen.getByRole("status")).toHaveTextContent(
    "Removed Dream Signals from Saved Music.",
  );
  expect(
    JSON.parse(localStorage.getItem("resonate.collections.v1.guest")).savedMusic,
  ).toEqual([]);
});