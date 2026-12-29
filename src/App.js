import React, { useEffect, useState, useCallback } from "react";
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
import Header from "./components/Header";
import Card from "./components/Card";
import Footer from "./components/Footer";
import Table from "./components/Table";
import Squares from "./components/Squares";
import Cubes from "./components/Cubes";
import SquareRoots from "./components/SquareRoots";
import CubeRoots from "./components/CubeRoots";
import Addition from "./components/Addition";
import Subtraction from "./components/Subtraction";
import Multiplication from "./components/Multiplication";
import Contact from "./components/Contact";
import About from "./components/About";
import Auth from "./components/Auth";
import Profile from "./components/Profile";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import ComingSoon from "./components/ComingSoon";
import { Tabs, TabPanel } from "./components/Tabs";
import NumberSystem from "./components/quantitativecards/NumberSystem";

const GOOGLE_CLIENT_ID =
  process.env.REACT_APP_GOOGLE_CLIENT_ID ||
  "634169635881-acs90s27ep4r01p540rbndb801qn76ao.apps.googleusercontent.com";

const SPEED_UP_CARDS = [
  { title: "Tables", link: "/tables", icon: "table_chart" },
  { title: "Squares", link: "/squares", icon: "exposure" },
  { title: "Cubes", link: "/cubes", icon: "view_in_ar" },
  { title: "Square Roots", link: "/square-roots", icon: "functions" },
  { title: "Cube Roots", link: "/cube-roots", icon: "calculate" },
  { title: "Addition", link: "/addition", icon: "add" },
  { title: "Subtraction", link: "/subtraction", icon: "remove" },
  { title: "Multiplication", link: "/multiplication", icon: "close" },
];

const QUANTITATIVE_CARDS = [
  { title: "Number System", link: "/quantitativecards/number-system", icon: "123" },
  { title: "Power, Indices & Surds", link: "/quantitativecards/power-indices", icon: "superscript" },
  { title: "Simplification", link: "/quantitativecards/simplification", icon: "calculate" },
  { title: "Algebra", link: "/quantitativecards/algebra", icon: "speed_1_2x" },
  { title: "Quadratic Equation", link: "/quantitativecards/quadratic-equation", icon: "science" },
  { title: "LCM HCF", link: "/quantitativecards/lcm-hcf", icon: "ruler" },
  { title: "Percentage", link: "/quantitativecards/percentage", icon: "percent" },
  { title: "Profit & Loss", link: "/quantitativecards/profit", icon: "trending_up" },
  { title: "Discount", link: "/quantitativecards/discount", icon: "sell" },
  { title: "Simple Interest", link: "/quantitativecards/simple-interest", icon: "attach_money" },
  { title: "Compound Interest", link: "/quantitativecards/compound-interest", icon: "monetization_on" },
  { title: "Ratio & Proportion", link: "/quantitativecards/ratio", icon: "compare_arrows" },
  { title: "Age", link: "/quantitativecards/age", icon: "hourglass_empty" },
  { title: "Partnership", link: "/quantitativecards/partnership", icon: "group" },
  { title: "Mixture & Alligation", link: "/quantitativecards/mixture", icon: "filter_alt" },
  { title: "Time & Work", link: "/quantitativecards/time-work", icon: "timer" },
  { title: "Work and Wages", link: "/quantitativecards/work-wages", icon: "payments" },
  { title: "Pipes & Cistern", link: "/quantitativecards/pipes-cistern", icon: "water_drop" },
  { title: "Time & Distance", link: "/quantitativecards/time-distance", icon: "directions" },
  { title: "Race", link: "/quantitativecards/race", icon: "flag" },
  { title: "Average", link: "/quantitativecards/average", icon: "assessment" },
  { title: "Average Speed", link: "/quantitativecards/average-speed", icon: "speed" },
  { title: "Boat & Stream", link: "/quantitativecards/boat-stream", icon: "directions_boat" },
  { title: "Trigonometry", link: "/quantitativecards/trigonometry", icon: "change_history" },
  { title: "Circular Measurement of Angle", link: "/quantitativecards/circular-measurement", icon: "settings_ethernet" },
  { title: "Maximum and Minimum", link: "/quantitativecards/maximum-minimum", icon: "trending_down" },
  { title: "Height & Distance", link: "/quantitativecards/height-distance", icon: "signal_cellular_alt" },
  { title: "Co-ordinate Geometry", link: "/quantitativecards/co-ordinate-geometry", icon: "scatter_plot" },
  { title: "Geometry", link: "/quantitativecards/geometry", icon: "hexagon" },
  { title: "Mensuration-2D", link: "/quantitativecards/mensuration-2d", icon: "crop_square" },
  { title: "Mensuration-3D", link: "/quantitativecards/mensuration-3d", icon: "deployed_code" },
  { title: "Probability", link: "/quantitativecards/probability", icon: "casino" },
  { title: "Data Interpretation", link: "/quantitativecards/data-interpretation", icon: "analytics" },
  { title: "Statistics", link: "/quantitativecards/statistics", icon: "bar_chart" },
];

const REASONING_CARDS = [
  { title: "Syllogisms", link: "/syllogisms", icon: "psychology" },
  { title: "Analogies", link: "/analogies", icon: "compare" },
  { title: "Pattern Recognition", link: "/patterns", icon: "grid_view" },
  { title: "Sudoku", link: "/sudoku", icon: "view_module" },
];

const ENGLISH_CARDS = [
  { title: "Vocabulary", link: "/vocabulary", icon: "menu_book" },
  { title: "Grammar", link: "/grammar", icon: "edit_note" },
  { title: "Reading Comprehension", link: "/reading", icon: "chrome_reader_mode" },
  { title: "Synonyms & Antonyms", link: "/synonyms", icon: "swap_horiz" },
];

const GENERAL_AWARENESS_CARDS = [
  { title: "Current Affairs", link: "/current", icon: "event_note" },
  { title: "History", link: "/history", icon: "history_edu" },
  { title: "Geography", link: "/geography", icon: "public" },
  { title: "Science", link: "/science", icon: "science" },
];

const COMING_SOON_CARDS = [
  ...QUANTITATIVE_CARDS.filter((card) => card.link !== "/quantitativecards/number-system"),
  ...REASONING_CARDS,
  ...ENGLISH_CARDS,
  ...GENERAL_AWARENESS_CARDS,
];

const ALL_CARDS = [
  ...SPEED_UP_CARDS,
  ...QUANTITATIVE_CARDS,
  ...REASONING_CARDS,
  ...ENGLISH_CARDS,
  ...GENERAL_AWARENESS_CARDS,
];

const App = () => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getAuthToken()));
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
      // Ignore storage errors (e.g. private mode restrictions)
    }
  }, [darkMode]);

  const fetchUserDetails = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setAuthLoading(false);
      return;
    }
    setAuthLoading(true);
    try {
      const response = await apiClient.get("/api/auth/me");
      setUser(response.data);
    } catch (err) {
      console.error("Failed to fetch user details", err);
      clearAuthToken();
      setUser(null);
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
  };

  const handleLogout = () => {
    clearAuthToken();
    setUser(null);
  };

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.trim().length >= 1) {
      const lower = query.toLowerCase();
      const filtered = ALL_CARDS.filter((card) =>
        card.title.toLowerCase().includes(lower)
      ).slice(0, 5);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  const renderCardGrid = (list) => (
    <div className="row">
      {list.map((card) => (
        <Card
          key={card.link}
          title={card.title}
          link={card.link}
          icon={card.icon}
          darkMode={darkMode}
        />
      ))}
    </div>
  );

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <BrowserRouter basename="/quickquant">
        <div className={`App d-flex flex-column ${darkMode ? "dark-mode" : ""}`}>
          <ToastContainer
            position="top-right"
            autoClose={3000}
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
            <Routes>
              <Route
                path="/"
                element={
                  <Tabs>
                    <TabPanel label="Speed-Up Calculation">
                      {renderCardGrid(SPEED_UP_CARDS)}
                    </TabPanel>
                    <TabPanel label="Quantitative Aptitude">
                      {renderCardGrid(QUANTITATIVE_CARDS)}
                    </TabPanel>
                    <TabPanel label="Reasoning">
                      {renderCardGrid(REASONING_CARDS)}
                    </TabPanel>
                    <TabPanel label="English Comprehension">
                      {renderCardGrid(ENGLISH_CARDS)}
                    </TabPanel>
                    <TabPanel label="General Awareness">
                      {renderCardGrid(GENERAL_AWARENESS_CARDS)}
                    </TabPanel>
                  </Tabs>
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
              <Route path="/contact" element={<Contact darkMode={darkMode} />} />
              <Route path="/about" element={<About darkMode={darkMode} />} />
              <Route
                path="/profile"
                element={
                  <Profile
                    user={user}
                    authLoading={authLoading}
                    onLogout={handleLogout}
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
              {COMING_SOON_CARDS.map((card) => (
                <Route
                  key={card.link}
                  path={card.link}
                  element={<ComingSoon title={card.title} />}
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
          </main>
          <Footer darkMode={darkMode} />
        </div>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
};

export default App;