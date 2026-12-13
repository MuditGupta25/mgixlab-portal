import { buildLabUrl } from "../utils/labRedirect.js";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { MGIXLAB_LAB_URL } from "../data/siteData.js";

function getInitials(name) {
  const parts = String(name || "U")
    .trim()
    .split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function TopRightAuthControls() {
  const { currentUser, openAuthModal, signOut, setProfileModalOpen, launchLaboratory } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  if (!currentUser) {
    return (
      <div className="auth-topbar-actions">
        <button
          type="button"
          className="btn-secondary auth-top-btn"
          onClick={() => openAuthModal("signin")}
        >
          <LogIn size={15} />
          <span>Sign In</span>
        </button>
        <button
          type="button"
          className="btn-primary auth-top-btn"
          onClick={() => openAuthModal("signup")}
        >
          <UserPlus size={15} />
          <span>Sign Up</span>
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
      <a
        href={buildLabUrl({ user: currentUser })}
        className="btn-primary auth-top-btn"
        style={{ textDecoration: "none" }}
        onClick={(e) => {
          e.preventDefault();
          launchLaboratory();
        }}
      >
        <ExternalLink size={14} />
        <span>Open Lab</span>
      </a>
    <div className="auth-user-menu" ref={dropdownRef}>
      <button
        type="button"
        className="auth-user-pill"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((v) => !v)}
      >
        <span className="auth-avatar">{getInitials(currentUser.name)}</span>
        <span className="auth-user-meta">
          <strong>{currentUser.name}</strong>
          <small>{currentUser.role || "Engineer"}</small>
        </span>
        <ChevronDown size={15} style={{ color: "var(--text-muted)" }} />
      </button>

      {menuOpen && (
        <div className="auth-dropdown" role="menu">
          <div className="auth-dropdown-head">
            <div style={{ fontWeight: 700, fontSize: "0.88rem" }}>{currentUser.name}</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--text-muted)" }}>
              {currentUser.email}
            </div>
          </div>

          <button
            type="button"
            className="auth-dropdown-item"
            onClick={() => {
              setMenuOpen(false);
              setProfileModalOpen(true);
            }}
          >
            <User size={15} />
            <span>Account &amp; Profile</span>
          </button>

          <a
            href={buildLabUrl({ user: currentUser })}
            className="auth-dropdown-item"
            onClick={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              launchLaboratory();
            }}
          >
            <ExternalLink size={15} />
            <span>Open MGIXLab Studio</span>
          </a>

          <div className="auth-dropdown-sep" />

          <button
            type="button"
            className="auth-dropdown-item danger"
            onClick={() => {
              setMenuOpen(false);
              signOut();
            }}
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
    </div>
  );
}

function OtpSixBoxInput({ digits, setDigits, disabled }) {
  const inputRefs = useRef([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (idx, rawVal) => {
    const clean = rawVal.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[idx] = "";
      setDigits(next);
      return;
    }

    const chars = clean.slice(0, 6 - idx).split("");
    const next = [...digits];
    chars.forEach((ch, offset) => {
      next[idx + offset] = ch;
    });
    setDigits(next);

    const nextFocus = Math.min(5, idx + chars.length);
    inputRefs.current[nextFocus]?.focus();
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === "Backspace") {
      if (digits[idx]) {
        const next = [...digits];
        next[idx] = "";
        setDigits(next);
      } else if (idx > 0) {
        const next = [...digits];
        next[idx - 1] = "";
        setDigits(next);
        inputRefs.current[idx - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowRight" && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = (e.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((ch, i) => {
      next[i] = ch;
    });
    setDigits(next);
    inputRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  };

  return (
    <div className="otp-boxes-row" onPaste={handlePaste}>
      {digits.map((d, idx) => (
        <input
          key={idx}
          ref={(el) => (inputRefs.current[idx] = el)}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          disabled={disabled}
          aria-label={`OTP digit ${idx + 1}`}
          className="otp-digit-input"
          value={d}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
        />
      ))}
    </div>
  );
}

export function AuthModal() {
  const {
    authModalOpen,
    authModalMode,
    setAuthModalMode,
    closeAuthModal,
    pendingOtp,
    requestOtp,
    resendOtp,
    verifyOtp,
    completePasswordReset,
    signIn,
    signUp,
  } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Embedded Systems Engineer");
  const [organization, setOrganization] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    setError("");
    setInfoMsg("");
    setShowPass(false);
    setOtpDigits(["", "", "", "", "", ""]);
  }, [authModalMode, authModalOpen]);

  useEffect(() => {
    if (!authModalOpen || authModalMode !== "otp-verify") return;
    const timer = setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(timer);
  }, [authModalOpen, authModalMode]);

  useEffect(() => {
    if (!authModalOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeAuthModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await signIn({ email, password });
      if (!res.ok) setError(res.error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await signUp({ name, email, password, confirmPassword, role, organization });
      if (!res.ok) setError(res.error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");
    setSubmitting(true);
    try {
      const res = await verifyOtp(otpDigits.join(""));
      if (!res.ok) setError(res.error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendClick = async () => {
    setError("");
    setInfoMsg("");
    setSubmitting(true);
    try {
      const res = await resendOtp();
      if (!res.ok) {
        setError(res.error);
      } else {
        setOtpDigits(["", "", "", "", "", ""]);
        setInfoMsg(`A new 6-digit OTP has been sent to ${pendingOtp?.email}.`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPasswordClick = async () => {
    setError("");
    setSubmitting(true);
    try {
      const res = await requestOtp({ email, purpose: "reset" });
      if (!res.ok) {
        setError(res.error || "Enter your registered email address first.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await completePasswordReset({ newPassword: password, confirmPassword });
      if (!res.ok) setError(res.error);
    } finally {
      setSubmitting(false);
    }
  };

  const secondsLeft = pendingOtp ? Math.max(0, Math.ceil((pendingOtp.expiresAt - nowMs) / 1000)) : 0;
  const resendWait = pendingOtp ? Math.max(0, Math.ceil((pendingOtp.resendAvailableAt - nowMs) / 1000)) : 0;
  const minsPart = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secsPart = String(secondsLeft % 60).padStart(2, "0");

  return createPortal(
    <div
      className="comp-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={closeAuthModal}
    >
      <div className="auth-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="auth-modal-top">
          <div>
            <div className="eyebrow" style={{ marginBottom: "4px" }}>
              <ShieldCheck size={13} /> MGIXLAB WORKSPACE ACCOUNT
            </div>
            <h2 id="auth-modal-title" style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.32rem" }}>
              {authModalMode === "otp-verify"
                ? "Verify Your Email OTP"
                : authModalMode === "reset-password"
                ? "Set New Password"
                : authModalMode === "signin"
                ? "Sign In"
                : "Create Account"}
            </h2>
          </div>
          <button type="button" className="icon-btn" aria-label="Close modal" onClick={closeAuthModal}>
            <X size={18} />
          </button>
        </div>

        {(authModalMode === "signin" || authModalMode === "signup") && (
          <div className="auth-tabs">
            <button
              type="button"
              className={"auth-tab " + (authModalMode === "signin" ? "active" : "")}
              onClick={() => setAuthModalMode("signin")}
            >
              Sign In
            </button>
            <button
              type="button"
              className={"auth-tab " + (authModalMode === "signup" ? "active" : "")}
              onClick={() => setAuthModalMode("signup")}
            >
              Sign Up
            </button>
          </div>
        )}

        {error && (
          <div className="auth-alert error" style={{ marginBottom: "12px" }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {infoMsg && (
          <div className="auth-alert ok" style={{ marginBottom: "12px" }}>
            <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
            <span>{infoMsg}</span>
          </div>
        )}

        {/* VIEW 1: STANDARD SIGN IN (EMAIL + PASSWORD ONLY) */}
        {authModalMode === "signin" && (
          <form onSubmit={handleSignInSubmit} className="auth-form" noValidate>
            <div className="auth-field">
              <label htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                type="email"
                placeholder="you@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label htmlFor="auth-pass" style={{ marginBottom: "5px" }}>
                  Password
                </label>
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={handleForgotPasswordClick}
                  disabled={submitting}
                >
                  Forgot password?
                </button>
              </div>
              <div className="auth-pass-wrap">
                <input
                  id="auth-pass"
                  type={showPass ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  aria-label={showPass ? "Hide password" : "Show password"}
                  onClick={() => setShowPass((v) => !v)}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "4px" }} disabled={submitting}>
              {submitting ? <Loader2 size={16} /> : <LogIn size={16} />}
              <span>{submitting ? "Signing In..." : "Sign In"}</span>
            </button>
          </form>
        )}

        {/* VIEW 2: STANDARD SIGN UP (SENDS OTP TO GMAIL) */}
        {authModalMode === "signup" && (
          <form onSubmit={handleSignUpSubmit} className="auth-form" noValidate>
            <div className="auth-field">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                type="text"
                placeholder="e.g., Mudit Gupta"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="auth-signup-email">Email Address</label>
              <input
                id="auth-signup-email"
                type="email"
                placeholder="you@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-two-col">
              <div className="auth-field">
                <label htmlFor="auth-signup-pass">Password</label>
                <div className="auth-pass-wrap">
                  <input
                    id="auth-signup-pass"
                    type={showPass ? "text" : "password"}
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    aria-label={showPass ? "Hide password" : "Show password"}
                    onClick={() => setShowPass((v) => !v)}
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="auth-signup-confirm">Confirm Password</label>
                <input
                  id="auth-signup-confirm"
                  type={showPass ? "text" : "password"}
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-two-col">
              <div className="auth-field">
                <label htmlFor="auth-role">Role</label>
                <select id="auth-role" value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="Embedded Systems Engineer">Embedded Systems Engineer</option>
                  <option value="Hardware / PCB Designer">Hardware / PCB Designer</option>
                  <option value="Electronics Student">Electronics Student</option>
                  <option value="Educator / Researcher">Educator / Researcher</option>
                </select>
              </div>

              <div className="auth-field">
                <label htmlFor="auth-org">Lab / University (Optional)</label>
                <input
                  id="auth-org"
                  type="text"
                  placeholder="e.g., Robotics Club"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "4px" }} disabled={submitting}>
              {submitting ? <Loader2 size={16} /> : <MailCheck size={16} />}
              <span>{submitting ? "Sending OTP to Gmail..." : "Sign Up & Send OTP"}</span>
            </button>
          </form>
        )}

        {/* VIEW 3: ENTER 6-DIGIT OTP RECEIVED IN GMAIL */}
        {authModalMode === "otp-verify" && pendingOtp && (
          <form onSubmit={handleVerifyOtpSubmit} className="auth-form">
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
                padding: "11px 13px",
                borderRadius: "var(--radius-md)",
                background: "var(--bg)",
                border: "1px solid var(--border-strong)",
                fontSize: "0.84rem",
                color: "var(--text-muted)",
                lineHeight: 1.5,
              }}
            >
              <Mail size={18} style={{ color: "var(--accent)", flexShrink: 0, marginTop: "2px" }} />
              <div>
                We sent a 6-digit OTP to <strong style={{ color: "var(--text)" }}>{pendingOtp.email}</strong>.
                Check your Gmail inbox (or Spam folder) and enter the code below to complete login.
              </div>
            </div>

            <OtpSixBoxInput
              digits={otpDigits}
              setDigits={setOtpDigits}
              disabled={secondsLeft === 0 || submitting}
            />

            <div className="otp-meta-bar">
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <Clock size={13} />
                {secondsLeft > 0 ? (
                  <>
                    Expires in <strong style={{ color: "var(--text)" }}>{minsPart}:{secsPart}</strong>
                  </>
                ) : (
                  <strong style={{ color: "#f87171" }}>OTP Expired</strong>
                )}
              </span>

              <button
                type="button"
                className="auth-link-btn"
                disabled={resendWait > 0 || submitting}
                style={{ opacity: resendWait > 0 ? 0.5 : 1 }}
                onClick={handleResendClick}
              >
                <RefreshCw size={12} style={{ marginRight: "4px", verticalAlign: "middle" }} />
                {resendWait > 0 ? `Resend in ${resendWait}s` : "Resend OTP"}
              </button>
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ width: "100%" }}
              disabled={otpDigits.join("").length !== 6 || secondsLeft === 0 || submitting}
            >
              {submitting ? <Loader2 size={16} /> : <CheckCircle2 size={16} />}
              <span>{submitting ? "Verifying..." : "Verify OTP & Log In"}</span>
            </button>

            <button
              type="button"
              className="btn-secondary"
              style={{ width: "100%", fontSize: "0.82rem" }}
              onClick={() => setAuthModalMode(pendingOtp.purpose === "signup" ? "signup" : "signin")}
            >
              <ArrowLeft size={14} />
              <span>Back</span>
            </button>
          </form>
        )}

        {/* VIEW 4: RESET PASSWORD AFTER EMAIL OTP VERIFICATION */}
        {authModalMode === "reset-password" && (
          <form onSubmit={handleResetPasswordSubmit} className="auth-form">
            <div className="auth-alert ok">
              <CheckCircle2 size={16} />
              <span>Email verified for {pendingOtp?.email}. Choose a new password below.</span>
            </div>

            <div className="auth-field">
              <label htmlFor="reset-new-pass">New Password</label>
              <input
                id="reset-new-pass"
                type="password"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="reset-confirm-pass">Confirm New Password</label>
              <input
                id="reset-confirm-pass"
                type="password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: "100%" }} disabled={submitting}>
              <KeyRound size={16} />
              <span>{submitting ? "Saving..." : "Save Password & Log In"}</span>
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}

export function UserProfileModal() {
  const {
    currentUser,
    profileModalOpen,
    setProfileModalOpen,
    updateProfile,
    changePassword,
    signOut,
  } = useAuth();

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [organization, setOrganization] = useState("");
  const [bio, setBio] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [currPass, setCurrPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [passMsg, setPassMsg] = useState("");

  useEffect(() => {
    if (currentUser && profileModalOpen) {
      setName(currentUser.name || "");
      setRole(currentUser.role || "");
      setOrganization(currentUser.organization || "");
      setBio(currentUser.bio || "");
      setStatusMsg("");
      setErrorMsg("");
      setPassMsg("");
      setCurrPass("");
      setNewPass("");
    }
  }, [currentUser, profileModalOpen]);

  if (!currentUser || !profileModalOpen) return null;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setStatusMsg("");
    setErrorMsg("");
    const res = await updateProfile({ name, role, organization, bio });
    if (res.ok) {
      setStatusMsg("Profile updated and saved.");
    } else {
      setErrorMsg(res.error);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPassMsg("");
    const res = await changePassword({ currentPassword: currPass, newPassword: newPass });
    if (res.ok) {
      setPassMsg("Password changed successfully.");
      setCurrPass("");
      setNewPass("");
    } else {
      setPassMsg(res.error);
    }
  };

  return createPortal(
    <div
      className="comp-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={() => setProfileModalOpen(false)}
    >
      <div className="auth-modal-card" style={{ maxWidth: "560px" }} onClick={(e) => e.stopPropagation()}>
        <div className="auth-modal-top">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span className="auth-avatar" style={{ width: "42px", height: "42px", fontSize: "0.95rem" }}>
              {getInitials(currentUser.name)}
            </span>
            <div>
              <h2 id="profile-modal-title" style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.2rem" }}>
                {currentUser.name}
              </h2>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "2px" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  {currentUser.email}
                </span>
                <span className="verified-pill">Verified</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close profile"
            onClick={() => setProfileModalOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="auth-form">
          {statusMsg && (
            <div className="auth-alert ok">
              <CheckCircle2 size={16} />
              <span>{statusMsg}</span>
            </div>
          )}
          {errorMsg && (
            <div className="auth-alert error">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="auth-two-col">
            <div className="auth-field">
              <label>Display Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="auth-field">
              <label>Engineering Role</label>
              <input type="text" value={role} onChange={(e) => setRole(e.target.value)} />
            </div>
          </div>

          <div className="auth-field">
            <label>Organization / University</label>
            <input
              type="text"
              placeholder="e.g., MGIXLAB Research"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
            />
          </div>

          <div className="auth-field">
            <label>Bio / Focus Areas</label>
            <input
              type="text"
              placeholder="e.g., Embedded C++, Motor Control, SPICE Simulation"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", gap: "10px", justifyContent: "space-between", flexWrap: "wrap" }}>
            <button type="submit" className="btn-primary" style={{ padding: "9px 16px", fontSize: "0.85rem" }}>
              Save Profile Changes
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: "9px 14px", fontSize: "0.85rem", color: "#f87171", borderColor: "rgba(248,113,113,0.35)" }}
              onClick={signOut}
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </form>

        <div className="auth-dropdown-sep" style={{ margin: "16px 0" }} />

        <form onSubmit={handleUpdatePassword} className="auth-form">
          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", fontWeight: 700 }}>
            <KeyRound size={15} style={{ color: "var(--accent)" }} />
            <span>Change Password</span>
          </div>
          {passMsg && (
            <div style={{ fontSize: "0.8rem", color: passMsg.includes("success") ? "var(--ok)" : "#f87171" }}>
              {passMsg}
            </div>
          )}
          <div className="auth-two-col">
            <div className="auth-field">
              <input
                type="password"
                placeholder="Current password"
                value={currPass}
                onChange={(e) => setCurrPass(e.target.value)}
              />
            </div>
            <div className="auth-field">
              <input
                type="password"
                placeholder="New password (6+ chars)"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" className="btn-secondary" style={{ padding: "8px 14px", fontSize: "0.82rem", width: "fit-content" }}>
            Update Password
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
}
