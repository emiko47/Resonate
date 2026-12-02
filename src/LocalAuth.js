import { createContext, useContext, useState } from "react";
const accountKey = "resonate.accounts.v1";
const sessionKey = "resonate.session.v1";
const AuthContext = createContext({ session: null });
const taAccount = {
  id: "christian-ta",
  username: "christian-ta",
  displayname: "Christian",
  email: "christian.ta@resonate.test",
  bio: "",
  city: "",
  genres: [],
  artists: ["", "", ""],
  avatar: "",
  salt: "4dc33ad11b6d8bf40c7ec9bf0b257e5e",
  passwordHash:
    "b7c41df5e5223aab3b2e072116ab4b5340c3a66b47c70d682c6eaf8cc37e0231",
};

function storedAccounts() {
  try {
    const value = JSON.parse(localStorage.getItem(accountKey));
    return Array.isArray(value)
      ? value.filter(
          (account) =>
            account &&
            typeof account.id === "string" &&
            typeof account.displayname === "string" &&
            typeof account.email === "string" &&
            typeof account.salt === "string" &&
            /^[a-f0-9]{64}$/.test(account.passwordHash) &&
            typeof account.bio === "string" &&
            typeof account.city === "string" &&
            typeof account.avatar === "string" &&
            Array.isArray(account.genres) &&
            account.genres.every((genre) => typeof genre === "string") &&
            Array.isArray(account.artists) &&
            account.artists.every((artist) => typeof artist === "string"),
        )
      : [];
  } catch {
    return [];
  }
}
function accounts() {
  const saved = storedAccounts();
  return saved.some((account) => account.email === taAccount.email)
    ? saved
    : [...saved, taAccount];
}

function persist(value) {
  try {
    localStorage.setItem(accountKey, JSON.stringify(value));
  } catch {
    throw new Error(
      "Could not save your account. Free up browser storage and try again.",
    );
  }
}
function readSession() {
  try {
    const id = JSON.parse(localStorage.getItem(sessionKey))?.id;
    return accounts().find((account) => account.id === id) || null;
  } catch {
    return null;
  }
}
export function getLocalProfiles() {
  return accounts()
    .map(publicProfile)
    .map(({ email, ...profile }) => profile);
}
function publicProfile(account) {
  if (!account) return null;
  const { passwordHash, salt, ...profile } = account;
  return {
    ...profile,
    username: profile.username || "listener-" + profile.id,
    location: { shareText: profile.city },
    topArists: profile.artists.filter(Boolean),
  };
}
async function passwordDigest(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: new TextEncoder().encode(salt),
      iterations: 100000,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return Array.from(new Uint8Array(bits), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
export function DemoAuthProvider({ children }) {
  const [session, setSession] = useState(() => publicProfile(readSession()));
  function begin(account) {
    try {
      localStorage.setItem(sessionKey, JSON.stringify({ id: account.id }));
    } catch {
      throw new Error(
        "Could not start your session. Allow browser storage and try again.",
      );
    }
    setSession(publicProfile(account));
    localStorage.removeItem("resonate.demo-session.v1");
  }
  async function register({ displayname, email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    if (!displayname.trim()) throw new Error("Enter your display name.");
    if (password.length < 8)
      throw new Error("Use at least 8 characters for your password.");
    const salt = Array.from(
      crypto.getRandomValues(new Uint8Array(16)),
      (byte) => byte.toString(16).padStart(2, "0"),
    ).join("");
    const passwordHash = await passwordDigest(password, salt);
    const saved = accounts();
    if (saved.some((account) => account.email === normalizedEmail))
      throw new Error(
        "An account with this email already exists on this browser. Log in instead.",
      );
    const account = {
      id: salt,
      displayname: displayname.trim(),
      email: normalizedEmail,
      bio: "",
      city: "",
      genres: [],
      artists: ["", "", ""],
      avatar: "",
      salt,
      passwordHash,
    };
    persist([...storedAccounts(), account]);
    begin(account);
  }
  async function login({ email, password }) {
    const account = accounts().find(
      (item) => item.email === email.trim().toLowerCase(),
    );
    if (
      !account ||
      (await passwordDigest(password, account.salt)) !== account.passwordHash
    )
      throw new Error(
        "Email or password is incorrect. Accounts are saved on the browser where they were created.",
      );
    if (
      account.id === taAccount.id &&
      !storedAccounts().some((item) => item.id === account.id)
    ) {
      persist(accounts());
    }
    begin(account);
  }
  function updateProfile(changes) {
    const saved = accounts();
    const index = saved.findIndex((account) => account.id === session?.id);
    if (index === -1)
      throw new Error("Please log in again to save your profile.");
    const allowed = {
      displayname: changes.displayname.trim(),
      bio: changes.bio.trim(),
      city: changes.city.trim(),
      genres: changes.genres,
      artists: changes.artists.map((artist) => artist.trim()),
      avatar: changes.avatar,
    };
    if (!allowed.displayname) throw new Error("Enter your display name.");
    const updated = { ...saved[index], ...allowed };
    saved[index] = updated;
    persist(saved);
    setSession(publicProfile(updated));
  }
  function endDemoSession() {
    try {
      localStorage.removeItem(sessionKey);
    } catch {
      throw new Error(
        "Could not log out. Allow browser storage and try again.",
      );
    }
    setSession(null);
  }
  return (
    <AuthContext.Provider
      value={{ session, register, login, updateProfile, endDemoSession }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useDemoAuth() {
  return useContext(AuthContext);
}
