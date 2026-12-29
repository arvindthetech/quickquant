import React from 'react';
import { Link } from 'react-router-dom';

const Card = ({ title, link, icon, darkMode }) => {
  return (
    <div className="col-6 col-md-4 col-lg-3 mb-4">
      <Link
        to={link}
        className={`card h-100 ${darkMode ? 'dark-mode' : ''}`}
        style={{ textDecoration: 'none', color: 'inherit' }}
      >
        <div className="card-body d-flex flex-column justify-content-center align-items-center">
          <div className="text-center">
            <span className="material-icons" style={{ fontSize: '2rem', marginBottom: '10px' }}>
              {icon}
            </span>
            <h5 className="card-title mb-0">{title}</h5>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default Card;