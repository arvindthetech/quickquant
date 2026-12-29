import React from 'react';
import { Link } from 'react-router-dom';
import './quantitativecards/NumberSystem.css';

const ComingSoon = ({ title = 'This Page', message = 'We are working on it, coming soon. All the best!' }) => {
  return (
    <div className="number-system-container">
      <div className="coming-soon-card">
        <h2>{title}</h2>
        <p className="coming-soon-text">{message}</p>
        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default ComingSoon;
