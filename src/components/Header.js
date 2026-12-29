import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Search, Sun, Moon } from "lucide-react";
import logo from "../assets/logo1.png";
import { resolveAvatarSrc } from "../utils/avatars";
import "./Header.css";

const Header = ({
  user,
  searchQuery,
  setSearchQuery,
  suggestions,
  darkMode,
  toggleDarkMode,
}) => {
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const searchBarRef = useRef(null);

  const toggleSearch = () => {
    setIsSearchExpanded((prev) => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchBarRef.current && !searchBarRef.current.contains(event.target)) {
        setIsSearchExpanded(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleInputChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleSuggestionClick = () => {
    setIsSearchExpanded(false);
    setSearchQuery("");
  };

  const hasQuery = searchQuery.trim().length > 0;

  return (
    <header className={`header ${darkMode ? "dark-mode" : ""}`}>
      <div className="header-container">
        {/* Logo, Name, and Tagline */}
        <Link to="/" className="header-brand">
          <img src={logo} alt="App Logo" className="header-logo" />
          <div>
            <h1 className="header-app-name">QuickQuant</h1>
            <p className="header-tagline">Solve Fast. Score Big.</p>
          </div>
        </Link>

        {/* Right Section: Search Bar, Dark Mode Toggle, User Authentication */}
        <div className="header-right-section">
          {/* Search Bar */}
          <div
            className={`search-bar ${isSearchExpanded ? "expanded" : ""}`}
            ref={searchBarRef}
          >
            <input
              type="text"
              placeholder="Search for Tables, Squares, Alphabet Series..."
              className="search-input"
              value={searchQuery}
              onChange={handleInputChange}
              aria-label="Search topics"
            />
            <button
              type="button"
              className="search-icon-btn"
              onClick={toggleSearch}
              aria-label="Search"
            >
              <Search size={20} className="search-icon" />
            </button>
            {/* Suggestions Dropdown */}
            {hasQuery && (
              <div className="suggestions-dropdown" role="listbox">
                {suggestions.length > 0 ? (
                  suggestions.map((suggestion) => (
                    <Link
                      key={suggestion.link}
                      to={suggestion.link}
                      className="suggestion-item d-flex justify-content-between align-items-center"
                      onClick={handleSuggestionClick}
                    >
                      <span>{suggestion.title}</span>
                      {suggestion.status === "coming-soon" && (
                        <span className="suggestion-badge">Soon</span>
                      )}
                    </Link>
                  ))
                ) : (
                  <div className="suggestion-empty">No topics found</div>
                )}
              </div>
            )}
          </div>

          {/* Dark Mode Toggle */}
          <button
            type="button"
            className="dark-mode-toggle"
            onClick={toggleDarkMode}
            aria-label={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* User Authentication */}
          <div className="header-user-section">
            {user ? (
              <Link to="/profile" className="header-profile-link">
                <img
                  src={resolveAvatarSrc(user.avatar || user.icon)}
                  alt="Profile Icon"
                  className="header-profile-icon"
                />
              </Link>
            ) : (
              <Link to="/auth" className="header-auth-button">
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;