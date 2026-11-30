# Discussions and local accounts

- Each discussion can be collapsed independently. Its replies and any in-progress inline reply remain intact when collapsed; the full discussion list can also be hidden.
- Nested replies have thread guides, parent-author links, and chronological placement. The discussion-order selector sorts the top-level discussions.
- Each post has its own browser-local reply storage. The route selects the matching sample post instead of always showing the first one. Long posts can be expanded without trapping readers in a second scrolling panel.
- Login and create-account screens at `/login` and `/signup` use browser-local accounts. Sign-up checks duplicate emails, and login verifies a salted PBKDF2-SHA256 password hash. Plaintext passwords are never persisted or sent to a server. Local storage can be inspected or modified on the device; this is not server authentication.
- Account and profile data use `resonate.accounts.v1`. `resonate.session.v1` stores only the active account ID. Logging out clears the session but retains accounts and profiles. Older permissive demo sessions do not automatically authenticate as local accounts; users create an account for the new flow.
- Login returns to the original app page, or My profile by default. The header shows the saved display name and Log out action. Browsing stays available without signing in.
- My profile edits the active account's name, bio, city, genres, artists and photo. Save persists changes and updates the header; Discard confirms and restores the last saved version. Guests see login and registration links. Photos accept JPG/PNG/WebP up to 500 KB. Storage failures keep edits visible and show an error.
- Clearing browser storage removes local accounts. Accounts do not sync across devices or browsers, and there is no online password recovery.

Tests cover discussion collapse and replies, registration and duplicate emails, password verification, session restoration/logout, profile persistence and discard, guest access, malformed storage and internal return URLs.
