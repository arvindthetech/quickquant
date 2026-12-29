import React, { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import apiClient from "../api/client";
import {
  AVATAR_OPTIONS,
  DEFAULT_AVATAR_KEY,
  resolveAvatarSrc,
} from "../utils/avatars";
import {
  clearAttempts,
  clearRemoteProgress,
  computeDayStreak,
  fetchRemoteProgress,
  getOverallStats,
} from "../utils/progressStore";
import "./Profile.css";

const Profile = ({
  user,
  authLoading,
  onLogout,
  onUserUpdate,
  darkMode,
  toggleDarkMode,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(
    user?.avatar || DEFAULT_AVATAR_KEY
  );
  const [progress, setProgress] = useState(() => getOverallStats());
  const [progressSource, setProgressSource] = useState("local");
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    education: user?.education || "",
    targetExam: user?.targetExam || "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      setSelectedAvatar(user.avatar || DEFAULT_AVATAR_KEY);
      setProfileData({
        name: user.name || "",
        email: user.email || "",
        education: user.education || "",
        targetExam: user.targetExam || "",
      });
    }
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    fetchRemoteProgress().then((remote) => {
      if (active && remote) {
        setProgress(remote);
        setProgressSource("cloud");
      }
    });
    return () => {
      active = false;
    };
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

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    const trimmedName = profileData.name.trim();
    if (!trimmedName) {
      toast.error("Name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const response = await apiClient.put("/api/auth/me", {
        name: trimmedName,
        education: profileData.education.trim(),
        targetExam: profileData.targetExam.trim(),
        avatar: selectedAvatar,
      });
      if (typeof onUserUpdate === "function" && response.data?.user) {
        onUserUpdate(response.data.user);
      }
      setIsEditing(false);
      toast.success("Profile saved!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleClearProgress = async () => {
    clearAttempts();
    const clearedRemote = await clearRemoteProgress();
    setProgress(getOverallStats());
    toast.info(
      clearedRemote
        ? "Practice history cleared from your account."
        : "Local practice history cleared."
    );
  };

  const localDayStreak = computeDayStreak(progress.recentAttempts || []);

  return (
    <div className="profile-section">
      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-icon-container">
          <img
            src={resolveAvatarSrc(selectedAvatar)}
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

      {/* Practice Progress */}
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
          {progressSource === "cloud"
            ? "Synced with your QuickQuant account."
            : "Showing local browser progress (cloud sync connects when online)."}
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
                <div className="profile-stat-value">
                  {progress.dayStreak ?? localDayStreak}d
                </div>
                <div className="profile-stat-label">Streak 🔥</div>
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
        <div
          className="profile-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
        >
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
                  required
                />
              </div>
              <div className="profile-modal-field">
                <label htmlFor="profile-edit-email">Email (read-only):</label>
                <input
                  id="profile-edit-email"
                  type="email"
                  value={profileData.email}
                  readOnly
                  disabled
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
                  {AVATAR_OPTIONS.map((icon) => (
                    <button
                      key={icon.key}
                      type="button"
                      className={`profile-icon-button ${
                        selectedAvatar === icon.key ? "selected" : ""
                      }`}
                      onClick={() => setSelectedAvatar(icon.key)}
                      aria-label={`Select ${icon.key} avatar`}
                    >
                      <img
                        src={icon.src}
                        alt={icon.key}
                        className="profile-icon-option"
                      />
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="submit"
                className="profile-save-button"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                className="profile-cancel-button"
                onClick={() => setIsEditing(false)}
                disabled={saving}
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