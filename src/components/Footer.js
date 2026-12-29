import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo1.png';
import { Mail, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';
import './Footer.css';

const Footer = ({ darkMode }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={`footer ${darkMode ? 'dark-mode' : ''}`}>
      <div className="footer-container">
        {/* First Section: Logo, Name, Tagline, Copyright */}
        <div className="footer-section">
          <div className="footer-logo">
            <img src={logo} alt="QuickQuant Logo" className="footer-logo-img" />
            <div className="footer-logo-text">QuickQuant</div>
          </div>
          <p>Solve Fast. Score Big.</p>
          <p>&copy; {currentYear} QuickQuant. All rights reserved.</p>
          <p className="footer-legal-links">
            <Link to="/privacy-policy">Privacy Policy</Link> |{' '}
            <Link to="/terms-of-service">Terms of Service</Link>
          </p>
        </div>

        {/* Second Section: Topics Links */}
        <div className="footer-section">
          <h3>Topics</h3>
          <Link to="/addition">Addition</Link>
          <Link to="/subtraction">Subtraction</Link>
          <Link to="/multiplication">Multiplication</Link>
          <Link to="/tables">Tables</Link>
          <Link to="/squares">Squares</Link>
          <Link to="/cubes">Cubes</Link>
          <Link to="/square-roots">Square Roots</Link>
          <Link to="/cube-roots">Cube Roots</Link>
        </div>

        {/* Third Section: Quick Links */}
        <div className="footer-section">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>
      </div>

      {/* Fourth Section: Contact and Social Media Links */}
      <div className="footer-bottom">
        <div className="footer-section">
          <h3>Contact Us</h3>
          <div className="footer-contact">
            <Mail size={20} />
            <a href="mailto:support@quickquant.com">support@quickquant.com</a>
          </div>
          <div className="footer-social">
            <a
              href="https://www.facebook.com/arvindthetech"
              aria-label="Facebook"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Facebook size={20} />
            </a>
            <a
              href="https://twitter.com/arvindthetech"
              aria-label="Twitter"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Twitter size={20} />
            </a>
            <a
              href="https://www.instagram.com/arvindthetech/"
              aria-label="Instagram"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Instagram size={20} />
            </a>
            <a
              href="https://www.linkedin.com/in/arvindthetech/"
              aria-label="LinkedIn"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Linkedin size={20} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;