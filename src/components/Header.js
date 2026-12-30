import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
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
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const searchBarRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const closeSearch = () => {
    setIsSearchExpanded(false);
    setIsDropdownOpen(false);
    setHighlightedIndex(-1);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchBarRef.current && !searchBarRef.current.contains(event.target)) {
        closeSearch();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Global Cmd/Ctrl+K shortcut to focus topic search
  useEffect(() => {
    const handleGlobalKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsSearchExpanded(true);
        setIsDropdownOpen(true);
        setTimeout(() => inputRef.current?.focus(), 0);
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, []);

  const handleInputChange = (e) => {
    setSearchQuery(e.target.value);
    setIsDropdownOpen(true);
    setHighlightedIndex(-1);
  };

  const handleSuggestionClick = () => {
    closeSearch();
    setSearchQuery("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      closeSearch();
      inputRef.current?.blur();
      return;
    }
    if (!suggestions.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev <= 0 ? suggestions.length - 1 : prev - 1
      );
    } else if (e.key === "Enter" && highlightedIndex >= 0) {
      e.preventDefault();
      const target = suggestions[highlightedIndex];
      if (target) {
        navigate(target.link);
        handleSuggestionClick();
      }
    }
  };

  const hasQuery = searchQuery.trim().length > 0;
  const liveResults = suggestions.filter((s) => s.status === "live");
  const soonResults = suggestions.filter((s) => s.status !== "live");
  const orderedResults = [...liveResults, ...soonResults];

  return (
    <header className={`header ${darkMode ? "dark-mode" : ""}`}>
      <div className="header-container">
        <div className="header-left-section">
          <Link to="/" className="header-brand">
            <img src={logo} alt="QuickQuant Logo" className="header-logo" />
            <div>
              <h1 className="header-app-name">QuickQuant</h1>
              <p className="header-tagline">Solve Fast. Score Big.</p>
            </div>
          </Link>

          <nav className="header-nav" aria-label="Main navigation">
            <Link to="/" className="header-nav-link">
              Practice
            </Link>
            <Link to="/speed-challenge" className="header-nav-link">
              Sprint
            </Link>
            <Link to="/leaderboard" className="header-nav-link">
              Ranks
            </Link>
            <Link to="/about" className="header-nav-link">
              About
            </Link>
          </nav>
        </div>

        <div className="header-right-section">
          <div
            className={`search-bar ${isSearchExpanded ? "expanded" : ""}`}
            ref={searchBarRef}
          >
            <Search size={16} className="search-input-icon" aria-hidden="true" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search topics…"
              className="search-input"
              value={searchQuery}
              onChange={handleInputChange}
              onFocus={() => setIsDropdownOpen(true)}
              onKeyDown={handleKeyDown}
              aria-label="Search topics"
            />
            <span className="search-kbd" aria-hidden="true">
              ⌘K
            </span>
            <button
              type="button"
              className="search-icon-btn"
              onClick={() => {
                setIsSearchExpanded((prev) => !prev);
                setTimeout(() => inputRef.current?.focus(), 0);
              }}
              aria-label="Search"
            >
              <Search size={18} />
            </button>

            {isDropdownOpen && hasQuery && (
              <div className="suggestions-dropdown" role="listbox">
                {orderedResults.length > 0 ? (
                  <>
                    {liveResults.length > 0 && (
                      <div className="suggestion-group-label">Live Drills</div>
                    )}
                    {liveResults.map((suggestion, idx) => (
                      <Link
                        key={suggestion.link}
                        to={suggestion.link}
                        className={`suggestion-item ${
                          highlightedIndex === idx ? "highlighted" : ""
                        }`}
                        onClick={handleSuggestionClick}
                      >
                        <span>{suggestion.title}</span>
                        <span className="suggestion-category">
                          {suggestion.categoryLabel}
                        </span>
                      </Link>
                    ))}
                    {soonResults.length > 0 && (
                      <div className="suggestion-group-label">Coming Soon</div>
                    )}
                    {soonResults.map((suggestion, idx) => {
                      const flatIndex = liveResults.length + idx;
                      return (
                        <Link
                          key={suggestion.link}
                          to={suggestion.link}
                          className={`suggestion-item ${
                            highlightedIndex === flatIndex ? "highlighted" : ""
                          }`}
                          onClick={handleSuggestionClick}
                        >
                          <span>{suggestion.title}</span>
                          <span className="suggestion-badge">Soon</span>
                        </Link>
                      );
                    })}
                  </>
                ) : (
                  <div className="suggestion-empty">No topics found</div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="dark-mode-toggle"
            onClick={toggleDarkMode}
            aria-label={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            title={darkMode ? "Light mode" : "Dark mode"}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <div className="header-user-section">
            {user ? (
              <Link
                to="/profile"
                className="header-profile-link"
                aria-label="Open profile"
              >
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