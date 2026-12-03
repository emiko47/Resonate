import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
global.TextEncoder = require("util").TextEncoder;
Object.defineProperty(window, "crypto", {
  value: require("crypto").webcrypto,
  configurable: true,
});
jest.mock("react-router-dom", () => jest.requireActual("react-router"));
const { MemoryRouter, Routes, Route } = require("react-router-dom");
const AccountAccess = require("./AccountAccess").default;
const { safeReturnPath } = require("./AccountAccess");
const Profile = require("./Profile").default;
const { DemoAuthProvider, useDemoAuth } = require("./DemoAuth");
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
function Home() {
  const { session, endDemoSession } = useDemoAuth();
  return (
    <>
      <h1>
        {session ? `Hello ${session.displayname}` : "Browsing as a guest"}
      </h1>
      <button onClick={endDemoSession}>Log out</button>
    </>
  );
}
function setup(path = "/signup?next=%2Fevents") {
  return render(
    <DemoAuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="signup" element={<AccountAccess signup />} />
          <Route path="login" element={<AccountAccess />} />
          <Route path="events" element={<Home />} />
          <Route path="myprofile" element={<Profile />} />
          <Route index element={<Home />} />
        </Routes>
      </MemoryRouter>
    </DemoAuthProvider>,
  );
}
function fill(name, value) {
  fireEvent.change(screen.getByLabelText(name, { exact: true }), {
    target: { value },
  });
}
async function signup() {
  fill("Display name", "Mira");
  fill("Email", "mira@example.test");
  fill("Password", "unique-password");
  fill("Confirm password", "unique-password");
  fireEvent.click(
    screen.getByRole("button", { name: "Create account", exact: true }),
  );
  await screen.findByRole("heading", { name: "Hello Mira" });
}
beforeEach(() => localStorage.clear());
test("registration validates confirmation, stores only a password verifier, and restores a session", async () => {
  const view = setup();
  fill("Password", "unique-password");
  fill("Confirm password", "different-password");
  fireEvent.click(
    screen.getByRole("button", { name: "Create account", exact: true }),
  );
  expect(screen.getByRole("alert")).toHaveTextContent("passwords do not match");
  await signup();
  const stored = localStorage.getItem("resonate.users");
  expect(stored).not.toContain("unique-password");
  expect(
    JSON.parse(stored).find((user) => user.displayname === "Mira").passwordHash,
  ).toHaveLength(64);
  view.unmount();
  const restored = setup("/");
  expect(
    screen.getByRole("heading", { name: "Hello Mira" }),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Log out" }));
  expect(localStorage.getItem("resonate.session.v1")).toBeNull();
  expect(localStorage.getItem("resonate.users")).not.toBeNull();
  restored.unmount();
});
test("login checks the saved password and uses the saved display name", async () => {
  const view = setup();
  await signup();
  fireEvent.click(screen.getByRole("button", { name: "Log out" }));
  view.unmount();
  setup("/login?next=%2Fevents");
  expect(screen.queryByText(/demo/i)).not.toBeInTheDocument();
  fill("Email", "MIRA@example.test");
  fill("Password", "wrong-password");
  fireEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(screen.getByLabelText("Password", { exact: true })).toHaveAttribute(
    "type",
    "text",
  );
  fireEvent.click(screen.getByRole("button", { name: "Log in", exact: true }));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Email or password is incorrect",
  );
  fill("Password", "unique-password");
  fireEvent.click(screen.getByRole("button", { name: "Log in", exact: true }));
  expect(
    await screen.findByRole("heading", { name: "Hello Mira" }),
  ).toBeInTheDocument();
});
test("duplicate accounts are rejected without replacing an existing account", async () => {
  const view = setup();
  await signup();
  view.unmount();
  setup();
  fill("Display name", "Someone else");
  fill("Email", "MIRA@example.test");
  fill("Password", "other-password");
  fill("Confirm password", "other-password");
  fireEvent.click(
    screen.getByRole("button", { name: "Create account", exact: true }),
  );
  expect(await screen.findByRole("alert")).toHaveTextContent("already exists");
  expect(
    JSON.parse(localStorage.getItem("resonate.users")).filter(
      (user) => user.email === "mira@example.test",
    ),
  ).toHaveLength(1);
});
test("profile edits persist across reloads and discard restores saved details", async () => {
  const signupView = setup();
  await signup();
  signupView.unmount();
  const view = setup("/myprofile");
  fill("Display name", "Mira K");
  fill("Bio", "Always discovering new music.");
  fill("City (optional)", "Calgary");
  fireEvent.click(screen.getByRole("button", { name: "Jazz", exact: true }));
  fill("Favourite artist 1", "Slowdive");
  fireEvent.click(
    screen.getByRole("button", { name: "Save changes", exact: true }),
  );
  expect(await screen.findByRole("status", { name: "" })).toHaveTextContent(
    "profile has been saved",
  );
  view.unmount();
  setup("/myprofile");
  expect(screen.getByLabelText("Display name")).toHaveValue("Mira K");
  expect(screen.getByLabelText("Bio")).toHaveValue(
    "Always discovering new music.",
  );
  expect(screen.getByLabelText("Favourite artist 1")).toHaveValue("Slowdive");
  expect(
    screen.getByRole("button", { name: "Jazz", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  fill("Display name", "Unsaved name");
  fireEvent.click(
    screen.getByRole("button", { name: "Discard changes", exact: true }),
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Keep editing", exact: true }),
  );
  expect(screen.getByLabelText("Display name")).toHaveValue("Unsaved name");
  fireEvent.click(
    screen.getByRole("button", { name: "Discard changes", exact: true }),
  );
  fireEvent.click(
    screen.getByRole("alertdialog").querySelector(".danger-button"),
  );
  expect(screen.getByLabelText("Display name")).toHaveValue("Mira K");
});
test("profile asks guests to log in and handles malformed local storage", () => {
  localStorage.setItem("resonate.users", "broken");
  localStorage.setItem(
    "resonate.session.v1",
    JSON.stringify({ id: "missing" }),
  );
  setup("/myprofile");
  expect(
    screen.getByRole("link", { name: "Log in", exact: true }),
  ).toHaveAttribute("href", "/login?next=%2Fmyprofile");
  expect(screen.queryByLabelText("Display name")).not.toBeInTheDocument();
});
test("return destinations stay inside the app", () => {
  for (const target of [
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "/login",
    "/signup?next=/",
  ])
    expect(safeReturnPath(target)).toBe("/");
  expect(safeReturnPath("/events?event=bedroom-pop")).toBe(
    "/events?event=bedroom-pop",
  );
});

test("migrates old accounts into the users list and removes the retired TA account", async () => {
  const view = setup();
  await signup();
  view.unmount();

  const users = JSON.parse(localStorage.getItem("resonate.users"));
  const mira = users.find((user) => user.displayname === "Mira");
  localStorage.setItem(
    "resonate.users",
    JSON.stringify(users.filter((user) => user.id !== mira.id)),
  );
  localStorage.setItem(
    "resonate.accounts.v1",
    JSON.stringify([mira, { ...mira, id: "christian-ta" }]),
  );

  setup("/");
  expect(
    screen.getByRole("heading", { name: "Hello Mira" }),
  ).toBeInTheDocument();
  expect(localStorage.getItem("resonate.accounts.v1")).toBeNull();
  expect(JSON.parse(localStorage.getItem("resonate.users"))).toContainEqual(
    mira,
  );
  expect(localStorage.getItem("resonate.users")).not.toContain("christian-ta");
});
