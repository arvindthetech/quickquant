import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const Card = ({
  title,
  link,
  specimen = "1+1",
  stats = null,
  mastery = null,
  darkMode,
}) => {
  const barClass =
    stats && stats.accuracy >= 80
      ? ""
      : stats && stats.accuracy >= 50
      ? "mid"
      : "low";

  return (
    <div className="col-6 col-md-4 col-lg-3">
      <Link
        to={link}
        className={`card h-100 ${darkMode ? "dark-mode" : ""}`}
        style={{ textDecoration: "none", color: "inherit" }}
      >
        <div className="card-body">
          <div className="card-top-row">
            <span className="card-specimen" aria-hidden="true">
              {specimen}
            </span>
            <div className="card-top-right">
              {mastery && (
                <span
                  className={`mastery-pill ${mastery.tier}`}
                  title={`${mastery.label} mastery`}
                >
                  {mastery.shortLabel}
                </span>
              )}
              <ArrowRight size={16} className="card-arrow" aria-hidden="true" />
            </div>
          </div>

          <h5 className="card-title">{title}</h5>

          {stats ? (
            <div className="card-progress-meta">
              <div className="card-progress-label tabular-nums">
                <span>{stats.accuracy}%</span>
                <span>
                  {stats.attempts} {stats.attempts === 1 ? "run" : "runs"}
                </span>
              </div>
              <div className="card-progress-track">
                <div
                  className={`card-progress-fill ${barClass}`}
                  style={{ width: `${Math.max(4, stats.accuracy)}%` }}
                />
              </div>
            </div>
          ) : (
            <span className="card-cta-hint">Practice</span>
          )}
        </div>
      </Link>
    </div>
  );
};

export default Card;