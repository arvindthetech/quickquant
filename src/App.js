import React, { useEffect, useState, useCallback, lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

import apiClient, {
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from "./api/client";
import { COMING_SOON_TOPICS, searchTopics } from "./data/topics";
import {
  fetchRemoteProgress,
  syncLocalProgressToBackend,
} from "./utils/progressStore";
import { AuthProvider } from "./context/AuthContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ComingSoon from "./components/ComingSoon";
import HomeView from "./components/HomeView";

const Table = lazy(() => import("./components/Table"));
const Squares = lazy(() => import("./components/Squares"));
const Cubes = lazy(() => import("./components/Cubes"));
const SquareRoots = lazy(() => import("./components/SquareRoots"));
const CubeRoots = lazy(() => import("./components/CubeRoots"));
const Addition = lazy(() => import("./components/Addition"));
const Subtraction = lazy(() => import("./components/Subtraction"));
const Multiplication = lazy(() => import("./components/Multiplication"));
const Division = lazy(() => import("./components/Division"));
const Fractions = lazy(() => import("./components/Fractions"));
const Divisibility = lazy(() => import("./components/Divisibility"));
const UnitDigit = lazy(() => import("./components/UnitDigit"));
const SpeedChallenge = lazy(() => import("./components/SpeedChallenge"));
const Leaderboard = lazy(() => import("./components/Leaderboard"));
const Simplification = lazy(() =>
  import("./components/quantitativecards/Simplification")
);
const Contact = lazy(() => import("./components/Contact"));
const About = lazy(() => import("./components/About"));
const Auth = lazy(() => import("./components/Auth"));
const Profile = lazy(() => import("./components/Profile"));
const ForgotPassword = lazy(() => import("./components/ForgotPassword"));
const ResetPassword = lazy(() => import("./components/ResetPassword"));
const NumberSystem = lazy(() =>
  import("./components/quantitativecards/NumberSystem")
);

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  "634169635881-acs90s27ep4r01p540rbndb801qn76ao.apps.googleusercontent.com";

const RouteFallback = () => (
  <div className="route-loading" role="status" aria-label="Loading page">
    <div className="skeleton-line short" />
    <div className="skeleton-line tall" />
    <div className="skeleton-line" />
  </div>
);

const App = () => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getAuthToken()));
  const [remoteProgress, setRemoteProgress] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem("darkMode") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
    try {
      localStorage.setItem("darkMode", String(darkMode));
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  const fetchUserDetails = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setRemoteProgress(null);
      setAuthLoading(false);
      return;
    }
    setAuthLoading(true);
    try {
      const response = await apiClient.get("/api/auth/me");
      setUser(response.data);
      fetchRemoteProgress().then((remote) => {
        if (remote) setRemoteProgress(remote);
      });
    } catch (err) {
      console.error("Failed to fetch user details", err);
      clearAuthToken();
      setUser(null);
      setRemoteProgress(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUserDetails();
  }, [fetchUserDetails]);

  const handleAuthSuccess = (token, userData = null, rememberMe = true) => {
    setAuthToken(token, rememberMe);
    if (userData) {
      setUser(userData);
      setAuthLoading(false);
    } else {
      fetchUserDetails();
    }
    syncLocalProgressToBackend().then((remote) => {
      if (remote) setRemoteProgress(remote);
    });
  };

  const handleUserUpdate = (updatedUser) => {
    setUser(updatedUser);
  };

  const handleLogout = () => {
    clearAuthToken();
    setUser(null);
    setRemoteProgress(null);
  };

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    setSuggestions(searchTopics(query, 8));
  };

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthProvider value={{ user, authLoading }}>
        <BrowserRouter basename="/quickquant">
          <div className={`App d-flex flex-column ${darkMode ? "dark-mode" : ""}`}>
            <ToastContainer
              position="top-right"
              autoClose={2800}
              theme={darkMode ? "dark" : "light"}
            />
            <Header
              user={user}
              searchQuery={searchQuery}
              setSearchQuery={handleSearch}
              suggestions={suggestions}
              darkMode={darkMode}
              toggleDarkMode={toggleDarkMode}
            />
            <main className="container flex-grow-1 py-4">
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route
                    path="/"
                    element={
                      <HomeView
                        user={user}
                        remoteProgress={remoteProgress}
                        darkMode={darkMode}
                      />
                    }
                  />
                  <Route path="/auth" element={<Auth onAuthSuccess={handleAuthSuccess} />} />
                  <Route path="/tables" element={<Table darkMode={darkMode} />} />
                  <Route path="/squares" element={<Squares darkMode={darkMode} />} />
                  <Route path="/cubes" element={<Cubes darkMode={darkMode} />} />
                  <Route path="/square-roots" element={<SquareRoots darkMode={darkMode} />} />
                  <Route path="/cube-roots" element={<CubeRoots darkMode={darkMode} />} />
                  <Route path="/addition" element={<Addition darkMode={darkMode} />} />
                  <Route path="/subtraction" element={<Subtraction darkMode={darkMode} />} />
                  <Route path="/multiplication" element={<Multiplication darkMode={darkMode} />} />
                  <Route path="/division" element={<Division darkMode={darkMode} />} />
                  <Route path="/fractions" element={<Fractions darkMode={darkMode} />} />
                  <Route path="/divisibility" element={<Divisibility darkMode={darkMode} />} />
                  <Route path="/unit-digit" element={<UnitDigit darkMode={darkMode} />} />
                  <Route path="/speed-challenge" element={<SpeedChallenge darkMode={darkMode} />} />
                  <Route path="/leaderboard" element={<Leaderboard />} />
                  <Route path="/quantitativecards/simplification" element={<Simplification darkMode={darkMode} />} />
                  <Route path="/contact" element={<Contact darkMode={darkMode} />} />
                  <Route path="/about" element={<About darkMode={darkMode} />} />
                  <Route
                    path="/profile"
                    element={
                      <Profile
                        user={user}
                        authLoading={authLoading}
                        remoteProgress={remoteProgress}
                        onRemoteProgressChange={setRemoteProgress}
                        onLogout={handleLogout}
                        onUserUpdate={handleUserUpdate}
                        darkMode={darkMode}
                        toggleDarkMode={toggleDarkMode}
                      />
                    }
                  />
                  <Route path="/forgot-password" element={<ForgotPassword darkMode={darkMode} />} />
                  <Route path="/reset-password" element={<ResetPassword darkMode={darkMode} />} />
                  <Route path="/quantitativecards/number-system" element={<NumberSystem darkMode={darkMode} />} />
                  <Route
                    path="/privacy-policy"
                    element={
                      <ComingSoon
                        title="Privacy Policy"
                        message="Our privacy policy is being updated and will be published here soon."
                      />
                    }
                  />
                  <Route
                    path="/terms-of-service"
                    element={
                      <ComingSoon
                        title="Terms of Service"
                        message="Our terms of service are being updated and will be published here soon."
                      />
                    }
                  />
                  {COMING_SOON_TOPICS.map((topic) => (
                    <Route
                      key={topic.link}
                      path={topic.link}
                      element={<ComingSoon title={topic.title} />}
                    />
                  ))}
                  <Route
                    path="*"
                    element={
                      <ComingSoon
                        title="Page Not Found"
                        message="Sorry, we couldn't find the page you were looking for."
                      />
                    }
                  />
                </Routes>
              </Suspense>
            </main>
            <Footer darkMode={darkMode} />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
};

export default App;