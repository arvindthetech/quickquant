import React, { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { clearAttempts, getOverallStats } from "../utils/progressStore";
import "./Profile.css";

import male1 from "../assets/avatar/male1.png";
import male2 from "../assets/avatar/male2.png";
import male3 from "../assets/avatar/male3.png";
import female1 from "../assets/avatar/female1.png";
import female2 from "../assets/avatar/female2.png";
import female3 from "../assets/avatar/female3.png";

const ICONS = [
  { name: "male1", src: male1 },
  { name: "male2", src: male2 },
  { name: "male3", src: male3 },
  { name: "female1", src: female1 },
  { name: "female2", src: female2 },
  { name: "female3", src: female3 },
];

const Profile = ({ user, authLoading, onLogout, darkMode, toggleDarkMode }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState(user?.icon || male1);
  const [progress, setProgress] = useState(() => getOverallStats());
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    education: user?.education || "",
    targetExam: user?.targetExam || "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      setSelectedIcon(user.icon || male1);
      setProfileData({
        name: user.name || "",
        email: user.email || "",
        education: user.education || "",
        targetExam: user.targetExam || "",
      });
    }
  }, [user]);

  if (authLoading) {
    return (
      <div className="profile-section text-center">
        <p className="mb-0">Loading profile...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const handleLogout = () => {
    onLogout();
    toast.info("Logged out successfully.");
    navigate("/");
  };

  const handleSaveChanges = (e) => {
    e.preventDefault();
    setIsEditing(false);
    toast.info("Profile updated locally. Backend sync is not connected yet.");
  };

  const handleClearProgress = () => {
    clearAttempts();
    setProgress(getOverallStats());
    toast.info("Local practice history cleared.");
  };

  return (
    <div className="profile-section">
      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-icon-container">
          <img
            src={selectedIcon}
            alt="Profile avatar"
            className="profile-icon"
          />
        </div>
        <h2 className="profile-name">{profileData.name || "Learner"}</h2>
        {profileData.targetExam && (
          <p className="profile-username">Target: {profileData.targetExam}</p>
        )}
      </div>

      {/* User Information */}
      <div className="profile-info">
        <div className="profile-field">
          <strong>Email:</strong>
          <span>{profileData.email || "Not set"}</span>
        </div>
        <div className="profile-field">
          <strong>Education:</strong>
          <span>{profileData.education || "Not set"}</span>
        </div>
        <div className="profile-field">
          <strong>Target Exam:</strong>
          <span>{profileData.targetExam || "Not set"}</span>
        </div>
      </div>

      {/* Local Practice Progress */}
      <div className="profile-progress">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h3 className="profile-progress-title mb-0">Practice Progress</h3>
          {progress.totalAttempts > 0 && (
            <button
              type="button"
              className="profile-clear-btn"
              onClick={handleClearProgress}
            >
              Clear
            </button>
          )}
        </div>
        <p className="profile-progress-note">
          Saved locally in this browser (backend sync coming next).
        </p>
        {progress.totalAttempts === 0 ? (
          <p className="mb-0">No quiz attempts yet. Try a Speed-Up Calculation drill!</p>
        ) : (
          <div>
            <div className="profile-stats-grid">
              <div className="profile-stat-box">
                <div className="profile-stat-value">{progress.totalAttempts}</div>
                <div className="profile-stat-label">Quizzes</div>
              </div>
              <div className="profile-stat-box">
                <div className="profile-stat-value">{progress.accuracy}%</div>
                <div className="profile-stat-label">Accuracy</div>
              </div>
              <div className="profile-stat-box">
                <div className="profile-stat-value">{progress.totalCorrect}</div>
                <div className="profile-stat-label">Correct</div>
              </div>
            </div>
            <div className="profile-topic-list mt-3">
              {progress.topics.map((topic) => (
                <div key={topic.topicId} className="profile-topic-row">
                  <span>{topic.topicTitle}</span>
                  <span>
                    {topic.attempts} runs · {topic.accuracy}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Preferences */}
      <div className="profile-preferences">
        <div className="profile-preference">
          <label htmlFor="profile-dark-mode">Theme: Dark Mode</label>
          <label className="profile-toggle">
            <input
              id="profile-dark-mode"
              type="checkbox"
              checked={Boolean(darkMode)}
              onChange={toggleDarkMode}
            />
            <span className="slider"></span>
          </label>
        </div>
      </div>

      {/* Edit Profile and Logout Buttons */}
      <div className="profile-actions">
        <button
          type="button"
          className="profile-edit-button"
          onClick={() => setIsEditing(true)}
        >
          Edit Profile
        </button>
        <button type="button" className="profile-logout" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="edit-profile-title">
          <div className="profile-modal-content">
            <h3 id="edit-profile-title">Edit Profile</h3>
            <form onSubmit={handleSaveChanges}>
              <div className="profile-modal-field">
                <label htmlFor="profile-edit-name">Name:</label>
                <input
                  id="profile-edit-name"
                  type="text"
                  value={profileData.name}
                  onChange={(e) =>
                    setProfileData({ ...profileData, name: e.target.value })
                  }
                />
              </div>
              <div className="profile-modal-field">
                <label htmlFor="profile-edit-email">Email:</label>
                <input
                  id="profile-edit-email"
                  type="email"
                  value={profileData.email}
                  onChange={(e) =>
                    setProfileData({ ...profileData, email: e.target.value })
                  }
                />
              </div>
              <div className="profile-modal-field">
                <label htmlFor="profile-edit-education">Education:</label>
                <input
                  id="profile-edit-education"
                  type="text"
                  value={profileData.education}
                  onChange={(e) =>
                    setProfileData({ ...profileData, education: e.target.value })
                  }
                />
              </div>
              <div className="profile-modal-field">
                <label htmlFor="profile-edit-exam">Target Exam:</label>
                <input
                  id="profile-edit-exam"
                  type="text"
                  value={profileData.targetExam}
                  onChange={(e) =>
                    setProfileData({ ...profileData, targetExam: e.target.value })
                  }
                />
              </div>
              <div className="profile-modal-field">
                <label>Avatar:</label>
                <div className="profile-icon-list">
                  {ICONS.map((icon) => (
                    <button
                      key={icon.name}
                      type="button"
                      className={`profile-icon-button ${
                        selectedIcon === icon.src ? "selected" : ""
                      }`}
                      onClick={() => setSelectedIcon(icon.src)}
                      aria-label={`Select ${icon.name} avatar`}
                    >
                      <img
                        src={icon.src}
                        alt={icon.name}
                        className="profile-icon-option"
                      />
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" className="profile-save-button">
                Save Changes
              </button>
              <button
                type="button"
                className="profile-cancel-button"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;