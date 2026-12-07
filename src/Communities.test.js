import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
global.TextEncoder = require("util").TextEncoder;
jest.mock("react-router-dom", () => jest.requireActual("react-router"));
jest.mock("./LocalAuth", () => ({
  useDemoAuth: () => ({ session: { id: "legacy-user" } }),
}));

const { MemoryRouter } = require("react-router-dom");
const Communities = require("./Communities").default;
const {
  getJsonItem,
  initMockData,
  setJsonItem,
  usersStorageKey,
} = require("./mockdata/MockDataStorage");

beforeEach(() => {
  localStorage.clear();
  initMockData();
  const users = getJsonItem(usersStorageKey);
  users.push({ id: "legacy-user", username: "legacy-listener" });
  setJsonItem(usersStorageKey, users);
});

test("communities page handles accounts without a communities list", () => {
  render(
    <MemoryRouter>
      <Communities />
    </MemoryRouter>,
  );

  fireEvent.click(screen.getByRole("button", { name: "My Communities" }));

  expect(
    screen.getByText("Communities you join will appear here"),
  ).toBeInTheDocument();
});