import React from "react";
import ReactDOM from "react-dom/client";
import "./cssfiles/index.css";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import Navbar from "./Navbar";
import Home from "./Home";
import ExploreMusic from "./ExploreMusic";
import Communities from "./Communities";
import CreateCommunity from "./CreateCommunity";
import Community from "./InCommunity";
import CreatePost from "./CreatePost";
import PostDrafts from "./PostDrafts";
import Post from "./Post";
import Events from "./Events";
import MyCollections from "./MyCollections";
import Chat from "./Chat";
import Search from "./Search";
import Profile from "./Profile";
import AccountAccess from "./AccountAccess";
import { DemoAuthProvider, useDemoAuth } from "./DemoAuth";
import { initMockData } from "./mockdata/MockDataStorage";
import "./cssfiles/theme.css";
import "./cssfiles/creationflows.css";

initMockData();

function RequireAuth({ children }) {
  const { session } = useDemoAuth();
  const location = useLocation();

  if (!session) {
    const nextPath = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/login?next=${encodeURIComponent(nextPath)}`}
        replace
      />
    );
  }

  return children;
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <DemoAuthProvider>
        <Routes>
          <Route path="login" element={<AccountAccess />} />
          <Route path="signup" element={<AccountAccess signup />} />

          {/* Navbar stays accessible to everyone */}
          <Route element={<Navbar />}>
            {/* Public Browsing Routes */}
            <Route index element={<Home />} />
            <Route path="exploremusic" element={<ExploreMusic />} />
            <Route path="search" element={<Search />} />

            {/* Account-Specific Protected Routes */}
            <Route
              path="communities"
              element={
                <RequireAuth>
                  <Communities />
                </RequireAuth>
              }
            />
            <Route
              path="communities/:communityId"
              element={
                <RequireAuth>
                  <Community />
                </RequireAuth>
              }
            />
            <Route
              path="communities/:communityId/:postId"
              element={
                <RequireAuth>
                  <Post />
                </RequireAuth>
              }
            />
            <Route
              path="events"
              element={
                <RequireAuth>
                  <Events />
                </RequireAuth>
              }
            />
            <Route
              path="createcommunity"
              element={
                <RequireAuth>
                  <CreateCommunity />
                </RequireAuth>
              }
            />
            <Route
              path="createpost"
              element={
                <RequireAuth>
                  <CreatePost />
                </RequireAuth>
              }
            />
            <Route
              path="postdrafts"
              element={
                <RequireAuth>
                  <PostDrafts />
                </RequireAuth>
              }
            />
            <Route
              path="mycollections"
              element={
                <RequireAuth>
                  <MyCollections />
                </RequireAuth>
              }
            />
            <Route
              path="chat"
              element={
                <RequireAuth>
                  <Chat />
                </RequireAuth>
              }
            />
            <Route path="myprofile" element={<Profile />} />
          </Route>
        </Routes>
      </DemoAuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);