import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  DemoAuthProvider as LocalProvider,
  useDemoAuth as useLocalAuth,
} from "./LocalAuth";
import { cloud, cloudEnabled, checked } from "./CloudClient";
import {
  refreshSharedData,
  hydrateUserState,
  flushCloudState,
} from "./SharedData";
const CloudContext = createContext({ session: null });
function CloudProvider({ children }) {
  const [session, setSession] = useState(null),
    [ready, setReady] = useState(false),
    [error, setError] = useState("");
  const lifetime = useRef({ active: false });
  const accountId = useRef(null),
    sequence = useRef(0);
  async function sync(auth) {
    const request = ++sequence.current;
    try {
      let profile = null;
      if (auth?.user) {
        profile = checked(
          await cloud
            .from("profiles")
            .select("*")
            .eq("id", auth.user.id)
            .single(),
        );
        if (accountId.current !== auth.user.id)
          await hydrateUserState(auth.user.id);
        profile = { ...profile, email: auth.user.email };
      }
      await refreshSharedData();
      if (request !== sequence.current || !lifetime.current.active) return;
      accountId.current = auth?.user?.id || null;
      setSession(profile);
      setError("");
      setReady(true);
    } catch (failure) {
      if (request === sequence.current) {
        setError(failure.message);
        setReady(true);
      }
      throw failure;
    }
  }
  useEffect(() => {
    let active = true;
    const lifecycle = lifetime.current;
    lifecycle.active = true;
    cloud.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        if (active) return sync(data.session);
      })
      .catch((failure) => {
        if (active) {
          setError(failure.message);
          setReady(true);
        }
      });
    const { data } = cloud.auth.onAuthStateChange((event, auth) => {
      setTimeout(() => {
        if (active) sync(auth).catch(() => {});
      }, 0);
    });
    const timer = setInterval(() => {
      if (active)
        refreshSharedData().catch((failure) => setError(failure.message));
    }, 4000);
    const onError = (event) => setError(event.detail);
    window.addEventListener("resonate-cloud-error", onError);
    return () => {
      active = false;
      lifecycle.active = false;
      clearInterval(timer);
      data.subscription.unsubscribe();
      window.removeEventListener("resonate-cloud-error", onError);
    };
  }, []);
  async function login({ email, password }) {
    const data = checked(
      await cloud.auth.signInWithPassword({ email: email.trim(), password }),
    );
    await sync(data.session);
  }
  async function register({ displayname, email, password }) {
    const data = checked(
      await cloud.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { displayname: displayname.trim() } },
      }),
    );
    if (!data.session) return { needsConfirmation: true };
    await sync(data.session);
    return {};
  }
  async function updateProfile(changes) {
    if (!session) throw Error("Log in to save your profile.");
    const fields = {
      displayname: changes.displayname.trim(),
      bio: changes.bio.trim(),
      city: changes.city.trim(),
      genres: changes.genres,
      artists: changes.artists.map((value) => value.trim()),
      avatar: changes.avatar,
      location: {
        shareLevel: changes.city.trim() ? "city" : "none",
        shareText: changes.city.trim(),
      },
    };
    if (!fields.displayname) throw Error("Enter your display name.");
    const profile = checked(
      await cloud
        .from("profiles")
        .update(fields)
        .eq("id", session.id)
        .select()
        .single(),
    );
    setSession({ ...profile, email: session.email });
    await refreshSharedData();
  }
  async function endDemoSession() {
    if (session) await flushCloudState(session.id);
    checked(await cloud.auth.signOut());
    accountId.current = null;
    setSession(null);
  }
  return (
    <CloudContext.Provider
      value={{
        session,
        login,
        register,
        updateProfile,
        endDemoSession,
        shared: true,
      }}
    >
      {error && (
        <div role="alert" className="shared-error">
          Shared connection: {error}{" "}
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      )}
      {ready ? (
        children
      ) : (
        <main className="shared-loading" aria-busy="true">
          Connecting to Resonate…
        </main>
      )}
    </CloudContext.Provider>
  );
}
export function DemoAuthProvider({ children }) {
  return cloudEnabled ? (
    <CloudProvider>{children}</CloudProvider>
  ) : (
    <LocalProvider>{children}</LocalProvider>
  );
}
export function useDemoAuth() {
  const remote = useContext(CloudContext);
  const local = useLocalAuth();
  return cloudEnabled ? remote : local;
}
