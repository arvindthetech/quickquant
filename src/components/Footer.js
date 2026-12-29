import React from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo1.png";
import { Mail, Facebook, Twitter, Instagram, Linkedin } from "lucide-react";
import "./Footer.css";

const Footer = ({ darkMode }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={`footer ${darkMode ? "dark-mode" : ""}`}>
      <div className="footer-container">
        <div className="footer-top-row">
          <Link to="/" className="footer-brand">
            <img src={logo} alt="QuickQuant Logo" className="footer-logo-img" />
            <div>
              <div className="footer-logo-text">QuickQuant</div>
              <div className="footer-tagline">Solve Fast. Score Big.</div>
            </div>
          </Link>

          <nav className="footer-links" aria-label="Footer navigation">
            <Link to="/">Home</Link>
            <Link to="/speed-challenge">Sprint</Link>
            <Link to="/tables">Tables</Link>
            <Link to="/fractions">Fractions</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
          </nav>

          <div className="footer-social">
            <a href="mailto:support@quickquant.com" aria-label="Email">
              <Mail size={18} />
            </a>
            <a
              href="https://www.facebook.com/arvindthetech"
              aria-label="Facebook"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Facebook size={18} />
            </a>
            <a
              href="https://twitter.com/arvindthetech"
              aria-label="Twitter"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Twitter size={18} />
            </a>
            <a
              href="https://www.instagram.com/arvindthetech/"
              aria-label="Instagram"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Instagram size={18} />
            </a>
            <a
              href="https://www.linkedin.com/in/arvindthetech/"
              aria-label="LinkedIn"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Linkedin size={18} />
            </a>
          </div>
        </div>

        <div className="footer-bottom-row">
          <span>&copy; {currentYear} QuickQuant. All rights reserved.</span>
          <span className="footer-legal-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-of-service">Terms of Service</Link>
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;