import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDemoAuth } from "./DemoAuth";
import Icon from "./Icon";
import "./cssfiles/auth.css";
export function safeReturnPath(value) {
  return value?.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !/^\/(login|signup)([/?#]|$)/.test(value)
    ? value
    : "/";
}
export default function AccountAccess({ signup = false }) {
  const { session, register, login, shared } = useDemoAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const destination = safeReturnPath(params.get("next") || "/myprofile");
  const next = `?next=${encodeURIComponent(destination)}`;
  const [displayname, setDisplayname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setPassword("");
    setConfirm("");
    setError("");
    setShowPassword(false);
    setConfirmation("");
  }, [signup]);
  async function submit(event) {
    event.preventDefault();
    setError("");
    if (signup && password !== confirm)
      return setError("Your passwords do not match.");
    setBusy(true);
    try {
      const result = await (signup
        ? register({ displayname, email, password })
        : login({ email, password }));
      if (result?.needsConfirmation) {
        setConfirmation(
          "Check your email to confirm your account, then log in.",
        );
        setPassword("");
        setConfirm("");
      } else navigate(destination, { replace: true });
    } catch (failure) {
      setError(failure.message || "Could not sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="account-page">
      <section className="account-story">
        <Link to="/" className="account-brand">
          <img src="/assets/resonate-mark.svg" alt="" width="54" height="54" />
          <span>
            Resonate<small>A MUSIC COMMUNITY</small>
          </span>
        </Link>
        <div className="account-story-copy">
          <h1>
            Good music.
            <br />
            Better company.
          </h1>
          <p>
            A place for your favourite sounds and the people who share them.
          </p>
          <img src="/assets/music-art.svg" className="account-art" alt="" />
        </div>
        <img className="account-wave" src="/assets/sound-wave.svg" alt="" />
      </section>
      <section className="account-panel">
        <Link to={destination} className="account-back">
          <Icon name="left" size={18} />
          Back to browsing
        </Link>
        <div className="account-form-wrap">
          <span className="account-kicker">YOUR SPACE IN MUSIC</span>
          <h2>{signup ? "Make yourself at home." : "Welcome back."}</h2>
          <p className="account-subtitle">
            {signup
              ? "Create an account to make Resonate yours."
              : "Log in and pick up where you left off."}
          </p>
          {session && (
            <Link className="account-current" to={destination}>
              Continue as {session.displayname}
              <Icon name="arrow" size={17} />
            </Link>
          )}
          {confirmation && (
            <p role="status" className="account-subtitle">
              {confirmation}
            </p>
          )}
          <form onSubmit={submit}>
            <fieldset disabled={busy}>
              {signup && (
                <label htmlFor="account-name">
                  Display name
                  <input
                    id="account-name"
                    required
                    maxLength={40}
                    autoComplete="nickname"
                    placeholder="Your name"
                    value={displayname}
                    onChange={(event) => setDisplayname(event.target.value)}
                  />
                </label>
              )}
              <label htmlFor="account-email">
                Email
                <input
                  id="account-email"
                  required
                  type="email"
                  autoComplete="username"
                  maxLength={200}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              <div className="account-password-group">
                <label htmlFor="account-password">Password</label>
                <div className="password-field">
                  <input
                    id="account-password"
                    required
                    type={showPassword ? "text" : "password"}
                    minLength={8}
                    maxLength={128}
                    autoComplete={signup ? "new-password" : "current-password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={
                      signup ? "At least 8 characters" : "Enter your password"
                    }
                  />
                  <button
                    type="button"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((value) => !value)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
              {signup && (
                <label htmlFor="account-confirm">
                  Confirm password
                  <input
                    id="account-confirm"
                    required
                    type={showPassword ? "text" : "password"}
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(event) => setConfirm(event.target.value)}
                    placeholder="Re-enter your password"
                  />
                </label>
              )}
              {error && (
                <p className="account-error" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="account-submit">
                {busy ? "Please wait…" : signup ? "Create account" : "Log in"}
                <Icon name="arrow" size={18} />
              </button>
            </fieldset>
          </form>
          <p className="account-switch">
            {signup ? "Already have an account?" : "New to Resonate?"}{" "}
            <Link to={`${signup ? "/login" : "/signup"}${next}`}>
              {signup ? "Log in" : "Create an account"}
            </Link>
          </p>
          <p className="account-footnote">
            {shared
              ? "Your account and profile are shared across devices."
              : "Your account is saved on this browser only."}
            <br />
            {shared
              ? "Sign up and start exploring immediately. Use a unique password."
              : "Clearing browser data removes it. Use a unique password."}
          </p>
        </div>
      </section>
    </main>
  );
}
