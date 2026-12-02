# Archived shared backend setup

Resonate now runs on browser localStorage. The notes below describe the previous prototype and are kept for reference. No backend setup or credentials are required to run the app. Local accounts and browser data belong to the browser profile and site address that created them. Legacy online accounts need to be recreated locally.

# Shared Resonate accounts

The default app connects to the Resonate Supabase project (`szftfiaoghrfrddmwtjf`). The URL and publishable key in `src/CloudClient.js` are public browser configuration, not administrator credentials. Teammates can install the locked dependencies and run the app; accounts, profiles, posts, discussions, private messages, music reviews, collections and discovery progress use the same backend on different computers. Set `REACT_APP_SUPABASE_URL` and `REACT_APP_SUPABASE_PUBLISHABLE_KEY` to target another configured project.

## Accounts

- Sebastian (`sebastian-rap`), Tinu (`tinu`), Jason (`jason`), Charli (`charli`) and Rayan (`rayanyyc`) retain their sample profiles. Christian (`christian`) is a regular TA account with the same permissions as other listeners.
- Initial credentials were generated once and are in the ignored local file `tmp/shared-test-accounts.json`. Distribute the TA login privately. Passwords are handled by Supabase Auth; none are committed to the repository or exposed in profile records. The `.test` addresses are login identifiers, not email inboxes, so the seeded accounts are already confirmed.
- Email confirmation is disabled for this course-project stage: new sign-ups receive an immediate session and can log in without an email link. The signup trigger creates the user's profile and private state. No password or password hash is copied from the old browser-local account system.
- Earlier browser-only accounts are retained locally but do not automatically become shared accounts. Register with the shared system to use another device.
- Usernames are immutable account identifiers; display names can be edited. New accounts receive a unique listener username.

## Per-user fields

Profiles contain `id`, `username`, `displayname`, `bio`, `city`, `avatar`, `genres`, `artists` and `location`. The UI adapter also provides the old `topArists` spelling to existing user cards. Email is obtained from the signed-in Auth user, not the public profiles table.

Every account has private `user_state.collections`: `savedDiscussions`, `savedReviews`, `createdReviews`, `savedMusic`, `likedSongs`, `savedGenres`, `savedSubgenres`, `savedNiches`, `followedUsers`, `followedArtists`, `createdPosts`, `createdEvents`, and `itemsById`. Existing screens write the collection fields they support; the other arrays start empty. `user_state.progress` keeps Emiko's search history, filters, selected item and unfinished review state.

Communities, posts and discussions are public to browse. Posting requires login. Chats are private to their sender and recipient. Open Messages, select a listener and send a message; the other account receives it on its own device. The inbox polls every two seconds; public content refreshes every four seconds. This is shared persistence with polling, not a live typing/presence feature.

## Boundaries

Event lists, event/post drafts, sidebar settings, legacy notifications and guest-only music selections remain browser-local. The new backend does not import everybody's existing browser data. Guest actions do not write another account's shared collections. A shared data cache supports existing components, but database row-level policies enforce server access.

`REACT_APP_LOCAL_ONLY=true` enables the previous offline account prototype; this mode cannot communicate across computers. Unit tests exercise this fallback while `backend/verify-shared.cjs` checks the actual backend using separate clients. That script creates a small set of marked test records and writes their IDs to ignored `tmp/shared-verification.json` for cleanup.

## Database setup and verification

`backend/schema.sql` records the initial schema and access policies. The applied migration is `resonate_shared_accounts`. `backend/prepare-seed.cjs` prepares a one-time SQL seed and random sample credentials for an empty project; do not rerun it against the populated project. It includes up to three example posts per community and a bounded set of nested comments rather than duplicating the large repeated filler text in mock data. Original mock files remain unchanged.

Verified with independent Christian, Tinu and Rayan sessions: delivery of private messages, denial of unrelated message access, denial of forged senders, private collections, public posts/replies and ownership of profile edits. The browser also verifies Christian's login, creating a post/reply, persistence after reload and sending a message.

## Sample-user collections

All five sample records in `src/mockdata/Users.js` receive a fresh `emptyCollections()` value. No arrays or `itemsById` objects are shared between records. The corresponding shared `user_state` rows were checked and already contain all thirteen fields; no TA or sign-up account data was reset.

`CollectionState.js` defines and normalizes the shape, preserving existing saved entries. `CollectionStore.js` maintains the account-specific cache, and `CollectionHooks.js` updates subscribed screens when a collection changes. Explore Music, post bookmarks, listener follows and My Collections use this same state. Likes and saved reviews have working controls. Created posts/reviews are recorded after successful shared creation. Created event summaries are tracked in collections, while full event publishing remains browser-local as described above. My Collections shows liked songs and created posts, reviews and event summaries.

Collection writes are queued per user and field so rapid changes finish in order; logout waits for pending writes. Public profile records do not expose another user's private collections.
