# Resonate - A Niche Social Network for Niche Music

**Course:** CPSC 481: Foundations of Human-Computer Interaction (Fall 2026) 

**Group T02-3:** Emiko Emiko, Declan Grant, Sajid Khalid, San Lee, Shayaan Musthafa

---

## Overview

**Resonate** is an interactive React web prototype designed for underground music listeners, hobbyist DJs, and independent local artists. Unlike mainstream streaming services and social platforms that rely on broad algorithms or separate discussion from live shows, Resonate brings niche music discovery, genre-focused community threads, local live events, and personal taste curation together in one place.

---

## Key Implemented Features

* **Home Dashboard (`/`):** Public landing page displaying *Fresh Niche Picks*, *What's New in Communities*, *Events Near You*, and *Active Boards*.
* **Accounts (`/login`, `/signup`):** Local account registration, login, and session persistence via `localStorage`.
* **Explore Music (`/exploremusic`):** Catalog search and filtering across songs, artists, genres, subgenres, and niches, including a **Find Similar Music** modal, reviews, external streaming redirects, and bookmarking/liking.
* **Communities & Nested Discussions (`/communities`):** Discover and joined community boards with keyword and genre tag filtering, post creation with automatic draft saving, and multi-level nested replies.
* **Local Events & Spatial Map (`/events`):** Filterable local event feed synchronized with an interactive map, event detail modals with taste compatibility scores, RSVP/Save toggles, and an event creation modal.
* **My Collections (`/mycollections`):** Unified library organizing saved tracks, liked songs, bookmarked discussions, saved reviews, and user-created posts/events.
* **Music-Based Profile (`/myprofile`):** Customizable display name, avatar, 280-character bio, city, favourite genres, and top three recommended artists.

---

## Running the Project Locally

1. **Install dependencies:**
    ```
    npm install
    ```
2. **Start the development server:**
    ```
    npm start
    ```
3. **Open in your browser:**
Navigate to http://localhost:3000.

*(To reset all saved accounts, posts, drafts, and collections back to the initial mock dataset, clear your browser's cookies for `localhost:3000` and refresh the page.)*

## External Libraries

* React & React DOM (`react`, `react-dom`) - Component-based UI framework
* React Router (`react-router-dom`) - Client-side routing and protected route guards
* Leaflet (`leaflet`) - Interactive event maps and coordinate selection
* React Select (`react-select`) - Searchable multi-tag and genre selection controls
* Map & Icon Assets - OpenStreetMap map tiles, Icons8 external streaming/action icons, and custom SVG illustrations/icons in `public/assets/` and `src/Icon.js`