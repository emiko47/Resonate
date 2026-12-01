import { useState } from "react";
import { Link } from "react-router-dom";
import BackButton from "./BackButton";
import DiscardButton from "./DiscardButton";
import Icon from "./Icon";
import { cloudEnabled } from "./CloudClient";
import { useDemoAuth } from "./DemoAuth";
import "./cssfiles/profile.css";
const genreOptions = [
  "Pop",
  "Indie",
  "Rock",
  "Rap",
  "Jazz",
  "Electronic",
  "R&B",
  "Folk",
  "Dream Pop",
  "Country",
];
function editable(profile) {
  return {
    displayname: profile.displayname || "",
    bio: profile.bio || "",
    city: profile.city || "",
    genres: profile.genres || [],
    artists: profile.artists || ["", "", ""],
    avatar: profile.avatar || "",
  };
}
function ProfileEditor({ session, updateProfile }) {
  const [saved, setSaved] = useState(() => editable(session));
  const [draft, setDraft] = useState(saved);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [readingPhoto, setReadingPhoto] = useState(false);
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
  function change(key, value) {
    setDraft((current) => ({ ...current, [key]: value }));
    setMessage("");
    setError("");
  }
  async function save(event) {
    event.preventDefault();
    try {
      await updateProfile(draft);
      setSaved(draft);
      setError("");
      setMessage("Your profile has been saved.");
    } catch (failure) {
      setError(failure.message);
    }
  }
  function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 500 * 1024
    ) {
      setError("Choose a JPG, PNG or WebP image smaller than 500 KB.");
      return;
    }
    setReadingPhoto(true);
    const reader = new FileReader();
    reader.onload = () => {
      change("avatar", reader.result);
      setReadingPhoto(false);
    };
    reader.onerror = () => {
      setError("Could not read this image. Try another photo.");
      setReadingPhoto(false);
    };
    reader.readAsDataURL(file);
  }
  const initials =
    draft.displayname
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "R";
  return (
    <form className="profile-editor" onSubmit={save}>
      <section className="profile-summary">
        <div className="profile-avatar">
          {draft.avatar ? (
            <img src={draft.avatar} alt="Your profile" />
          ) : (
            <span>{initials}</span>
          )}
        </div>
        <h2>{draft.displayname.trim() || "Your name"}</h2>
        <p>{session.email}</p>
        {draft.city.trim() && (
          <span className="profile-city">
            <Icon name="pin" size={15} />
            {draft.city}
          </span>
        )}
        <div className="profile-photo-actions">
          <label className="profile-photo-button">
            {readingPhoto ? "Reading photo…" : "Change photo"}
            <input
              aria-label="Change photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={upload}
              disabled={readingPhoto}
            />
          </label>
          {draft.avatar && (
            <button
              type="button"
              className="profile-remove-photo"
              onClick={() => change("avatar", "")}
            >
              Remove photo
            </button>
          )}
        </div>
        <small>JPG, PNG or WebP · up to 500 KB</small>
        <div className="profile-local-note">
          <Icon name="save" size={17} />
          <span>
            {cloudEnabled
              ? "Your profile is saved across devices."
              : "Your profile stays on this browser."}
          </span>
        </div>
      </section>
      <div className="profile-details">
        <section className="profile-section">
          <div className="profile-section-heading">
            <Icon name="user" />
            <h2>About you</h2>
          </div>
          <label htmlFor="profile-name">
            Display name
            <input
              id="profile-name"
              required
              maxLength={40}
              autoComplete="nickname"
              value={draft.displayname}
              onChange={(event) => change("displayname", event.target.value)}
            />
          </label>
          <label htmlFor="profile-bio">
            Bio
            <textarea
              id="profile-bio"
              rows={3}
              maxLength={280}
              placeholder="Tell us a little about you and your music."
              value={draft.bio}
              onChange={(event) => change("bio", event.target.value)}
            />
          </label>
          <span className="profile-count">{draft.bio.length}/280</span>
          <label htmlFor="profile-city">
            City <span className="profile-optional">(optional)</span>
            <input
              id="profile-city"
              maxLength={80}
              autoComplete="address-level2"
              placeholder="Where do you listen?"
              value={draft.city}
              onChange={(event) => change("city", event.target.value)}
            />
          </label>
        </section>
        <section className="profile-section">
          <div className="profile-section-heading">
            <Icon name="headphones" />
            <h2>Your music</h2>
          </div>
          <fieldset className="profile-genres">
            <legend>Favourite genres</legend>
            <div>
              {Array.from(new Set([...genreOptions, ...draft.genres])).map(
                (genre) => (
                  <button
                    key={genre}
                    type="button"
                    aria-pressed={draft.genres.includes(genre)}
                    onClick={() =>
                      change(
                        "genres",
                        draft.genres.includes(genre)
                          ? draft.genres.filter((value) => value !== genre)
                          : [...draft.genres, genre],
                      )
                    }
                  >
                    {draft.genres.includes(genre) && (
                      <Icon name="check" size={14} />
                    )}
                    {genre}
                  </button>
                ),
              )}
            </div>
          </fieldset>
          <div className="profile-artists">
            <span>
              Favourite artists{" "}
              <span className="profile-optional">(optional)</span>
            </span>
            {[0, 1, 2].map((index) => (
              <label key={index} className="profile-artist">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <input
                  aria-label={`Favourite artist ${index + 1}`}
                  maxLength={80}
                  placeholder="Add an artist"
                  value={draft.artists[index] || ""}
                  onChange={(event) =>
                    change(
                      "artists",
                      [0, 1, 2].map((i) =>
                        i === index
                          ? event.target.value
                          : draft.artists[i] || "",
                      ),
                    )
                  }
                />
              </label>
            ))}
          </div>
        </section>
        <div className="profile-save-bar">
          <div className="profile-save-primary">
            <button type="submit" disabled={!dirty || readingPhoto}>
              <Icon name="check" size={17} />
              Save changes
            </button>
            <span role="status">
              {message || (dirty ? "Unsaved changes" : "All changes saved")}
            </span>
          </div>
          <DiscardButton
            dirty={dirty}
            label="Discard changes"
            subject="profile changes"
            title="Discard your changes?"
            description="Your profile will return to the last saved version."
            confirmLabel="Discard changes"
            onDiscard={() => {
              setDraft(saved);
              setError("");
              setMessage("Changes discarded.");
            }}
          />
        </div>
        {error && (
          <p className="profile-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
export default function Profile() {
  const { session, updateProfile } = useDemoAuth();
  return (
    <main className="user-profile">
      <BackButton to="/" label="Back to home" />
      <header className="profile-page-heading">
        <span className="profile-kicker">YOUR SPACE</span>
        <h1>My profile</h1>
        <p>A little about you. A lot about your music.</p>
      </header>
      {session ? (
        <ProfileEditor
          key={session.id}
          session={session}
          updateProfile={updateProfile}
        />
      ) : (
        <section className="profile-guest">
          <span className="profile-guest-icon">
            <Icon name="user" size={32} />
          </span>
          <h2>Make this space yours.</h2>
          <p>
            Log in to edit your profile and save your favourite genres and
            artists.
          </p>
          <Link className="profile-login" to="/login?next=%2Fmyprofile">
            Log in
            <Icon name="arrow" size={18} />
          </Link>
          <Link to="/signup?next=%2Fmyprofile">Create an account</Link>
        </section>
      )}
    </main>
  );
}
