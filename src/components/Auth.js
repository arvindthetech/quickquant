import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import { toast } from "react-toastify";
import apiClient from "../api/client";
import "./Auth.css";

const Auth = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [education, setEducation] = useState("");
  const [targetExam, setTargetExam] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const rawFrom = location.state?.from;
  const returnTo =
    typeof rawFrom === "string" && rawFrom.startsWith("/") && rawFrom !== "/auth"
      ? rawFrom
      : "/";
  const unclaimedXp = Number(location.state?.unclaimedXp) || 0;

  const toggleAuthMode = () => {
    setIsLogin((prev) => !prev);
    setError("");
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setEducation("");
    setTargetExam("");
    setAgreeToTerms(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    if (!isLogin && password.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!isLogin && !agreeToTerms) {
      setError("You must agree to the terms and conditions");
      return;
    }

    setLoading(true);
    setError("");

    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/signup";
    const payload = isLogin
      ? { email, password, rememberMe }
      : { name, email, password, education, targetExam, rememberMe };

    try {
      const response = await apiClient.post(endpoint, payload);
      const { token, user } = response.data;

      if (typeof onAuthSuccess === "function") {
        onAuthSuccess(token, user || null, rememberMe);
      }

      toast.success(
        unclaimedXp > 0
          ? `Welcome! Your +${unclaimedXp} XP & runs are syncing!`
          : isLogin
          ? "Login successful!"
          : "Signup successful!"
      );
      navigate(returnTo);
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Something went wrong";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    setError("");
    try {
      const response = await apiClient.post("/api/auth/google", {
        credential: credentialResponse.credential,
      });

      const { token, user } = response.data;

      if (typeof onAuthSuccess === "function") {
        onAuthSuccess(token, user || null, true);
      }

      toast.success(
        unclaimedXp > 0
          ? `Welcome! Your +${unclaimedXp} XP & runs are syncing!`
          : user?.name
          ? `Welcome, ${user.name}!`
          : "Login successful!"
      );
      navigate(returnTo);
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Google login failed";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleFailure = () => {
    toast.error("Google login failed. Please try again.");
  };

  const handleGuestMode = () => {
    navigate("/");
    toast.info("You are in guest mode. Some features may be limited.");
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>{isLogin ? "Login" : "Signup"}</h2>

        {unclaimedXp > 0 ? (
          <div className="auth-xp-banner tabular-nums">
            <Sparkles size={15} />
            <span>
              Rescue your <strong>+{unclaimedXp} XP</strong> — sign in or sign up
              and your recent runs sync automatically!
            </span>
          </div>
        ) : (
          <p className="auth-perk-line">
            Free forever · Unlock XP, Ranks, Daily Quests, Medals & Cloud Sync
          </p>
        )}

        {error && <p className="error-message" role="alert">{error}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="input-group">
              <label htmlFor="auth-name">Name</label>
              <input
                id="auth-name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="input-group">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="auth-password">Password</label>
            <div className="password-input-wrapper">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {!isLogin && (
            <div className="input-group">
              <label htmlFor="auth-confirm-password">Confirm Password</label>
              <input
                id="auth-confirm-password"
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          )}

          {!isLogin && (
            <div className="two-inputs">
              <div className="input-group">
                <label htmlFor="auth-education">Education</label>
                <input
                  id="auth-education"
                  type="text"
                  placeholder="e.g., B.Sc, BA, B.Tech"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="auth-target-exam">Target Exam</label>
                <input
                  id="auth-target-exam"
                  type="text"
                  placeholder="e.g., SSC, Banking, Railways"
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          {!isLogin && (
            <div className="terms-checkbox">
              <input
                id="auth-terms"
                type="checkbox"
                checked={agreeToTerms}
                onChange={(e) => setAgreeToTerms(e.target.checked)}
                required
              />
              <label htmlFor="auth-terms">I agree to the terms and conditions</label>
            </div>
          )}

          <div className="remember-me">
            <input
              id="auth-remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <label htmlFor="auth-remember">Remember me</label>
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? "Loading..." : isLogin ? "Login" : "Signup"}
          </button>
        </form>

        <div className="auth-divider">
          <span className="auth-divider-line" />
          <span className="auth-divider-text">or</span>
          <span className="auth-divider-line" />
        </div>

        <div className="social-login">
          <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleFailure} />
        </div>

        <p className="auth-toggle-text">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button type="button" onClick={toggleAuthMode} className="toggle-button">
            {isLogin ? "Signup" : "Login"}
          </button>
        </p>

        {isLogin && (
          <button
            type="button"
            className="forgot-password"
            onClick={() => navigate("/forgot-password")}
          >
            Forgot Password?
          </button>
        )}

        <button type="button" className="guest-mode-button" onClick={handleGuestMode}>
          Continue as Guest
        </button>
      </div>
    </div>
  );
};

export default Auth;
