import { getLabBaseUrl, setLabBaseUrl, buildLabUrl } from "../utils/labRedirect.js";
import React, { createContext, useContext, useEffect, useState } from "react";

const TOKEN_STORAGE_KEY = "mgixlab_auth_token_v2";
const OTP_DIRECT_BASE = "http://127.0.0.1:5173";

async function apiRequest(path, { method = "POST", body = null, token = "" } = {}) {
  const endpoints = [path, `${OTP_DIRECT_BASE}${path}`];
  let lastError = "Unable to reach authentication server.";

  for (let i = 0; i < endpoints.length; i++) {
    const url = endpoints[i];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const headers = {};
      if (body !== null) headers["Content-Type"] = "application/json";
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(url, {
        method,
        headers,
        body: body !== null ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      const text = await res.text();
      let data = null;
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }

      if (i === 0 && !data && [404, 405, 409].includes(res.status)) {
        lastError = `Proxy missed ${path} (HTTP ${res.status}).`;
        continue;
      }

      if (data && typeof data === "object") {
        if (!res.ok || data.ok === false) {
          return {
            ...data,
            ok: false,
            error: data.error || data.message || `Request failed (HTTP ${res.status}).`,
          };
        }
        return data;
      }

      lastError = `Server returned non-JSON response (HTTP ${res.status}).`;
    } catch (err) {
      if (err?.name === "AbortError") {
        lastError = "Email request timed out. Please try again.";
      } else {
        lastError = "Authentication server is offline. Start node server/otpServer.js.";
      }
    } finally {
      clearTimeout(timer);
    }
  }

  return { ok: false, error: lastError };
}

function apiPost(path, body = {}, token = "") {
  return apiRequest(path, { method: "POST", body, token });
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY) || "";
    } catch {
      return "";
    }
  });
  const [currentUser, setCurrentUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  // "signin" | "signup" | "otp-verify" | "reset-password"
  const [authModalMode, setAuthModalMode] = useState("signin");
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [pendingOtp, setPendingOtp] = useState(null);
  const [labUrl, setLabUrlState] = useState(() => getLabBaseUrl());
  const [redirectTarget, setRedirectTarget] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
  }, []);

  useEffect(() => {
    if (!token) {
      setCurrentUser(null);
      return;
    }
    apiRequest("/api/auth/me", { method: "GET", token })
      .then((data) => {
        if (data.ok && data.user) {
          setCurrentUser(data.user);
        } else {
          setToken("");
          setCurrentUser(null);
          try {
            localStorage.removeItem(TOKEN_STORAGE_KEY);
          } catch {
            // Ignore
          }
        }
      })
      .catch(() => {});
  }, [token]);

  const saveSession = (newToken, userObj) => {
    setToken(newToken || "");
    setCurrentUser(userObj || null);
    try {
      if (newToken) {
        localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch {
      // Ignore
    }
  };

  const openAuthModal = (mode = "signin") => {
    setPendingOtp(null);
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setPendingOtp(null);
  };

  const requestOtp = async ({ email, purpose, payload = {}, force = false }) => {
    const res = await apiPost("/api/auth/request-otp", { email, purpose, payload, force });
    if (res.ok) {
      const now = Date.now();
      setPendingOtp({
        email: res.email,
        purpose,
        expiresAt: now + (res.expiresInSec || 300) * 1000,
        resendAvailableAt: now + (res.resendCooldownSec || 30) * 1000,
        resetToken: null,
      });
      setAuthModalMode("otp-verify");
    }
    return res;
  };

  const resendOtp = async () => {
    if (!pendingOtp) return { ok: false, error: "No active OTP request." };
    return requestOtp({
      email: pendingOtp.email,
      purpose: pendingOtp.purpose,
      force: true,
    });
  };

  const verifyOtp = async (enteredCode) => {
    if (!pendingOtp) {
      return { ok: false, error: "OTP session expired. Please request a new code." };
    }
    const res = await apiPost("/api/auth/verify-otp", {
      email: pendingOtp.email,
      code: enteredCode,
    });
    if (!res.ok) return res;

    if (pendingOtp.purpose === "reset") {
      setPendingOtp({ ...pendingOtp, resetToken: res.resetToken });
      setAuthModalMode("reset-password");
      return { ok: true };
    }

    saveSession(res.token, res.user);
    setPendingOtp(null);
    setAuthModalOpen(false);
    return { ok: true };
  };

  const completePasswordReset = async ({ newPassword, confirmPassword }) => {
    if (!pendingOtp || pendingOtp.purpose !== "reset" || !pendingOtp.resetToken) {
      return { ok: false, error: "Please verify your email OTP first." };
    }
    if (newPassword !== confirmPassword) {
      return { ok: false, error: "Passwords do not match." };
    }
    const res = await apiPost("/api/auth/reset-password", {
      email: pendingOtp.email,
      resetToken: pendingOtp.resetToken,
      newPassword,
    });
    if (res.ok) {
      saveSession(res.token, res.user);
      setPendingOtp(null);
      setAuthModalOpen(false);
    }
    return res;
  };

  // Standard Sign In: Email + Password -> Immediate Login
  const signIn = async ({ email, password }) => {
    const res = await apiPost("/api/auth/signin", { email, password });
    if (!res.ok) return res;
    saveSession(res.token, res.user);
    setAuthModalOpen(false);
    return { ok: true };
  };

  // Standard Sign Up: Sends 6-digit OTP to user's Gmail, then logs in once verified
  const signUp = async ({ name, email, password, confirmPassword, role, organization }) => {
    const cleanName = String(name || "").trim();
    if (cleanName.length < 2) {
      return { ok: false, error: "Please enter your full name (at least 2 characters)." };
    }
    if (String(password || "").length < 6) {
      return { ok: false, error: "Password must be at least 6 characters long." };
    }
    if (password !== confirmPassword) {
      return { ok: false, error: "Passwords do not match." };
    }

    return requestOtp({
      email,
      purpose: "signup",
      payload: {
        name: cleanName,
        password,
        role: String(role || "Embedded Systems Engineer").trim(),
        organization: String(organization || "").trim(),
      },
    });
  };

  const signOut = async () => {
    if (token) {
      await apiPost("/api/auth/signout", {}, token).catch(() => {});
    }
    saveSession("", null);
    setProfileModalOpen(false);
  };

  const updateProfile = async ({ name, role, organization, bio }) => {
    const res = await apiPost("/api/auth/profile", { name, role, organization, bio }, token);
    if (res.ok && res.user) setCurrentUser(res.user);
    return res;
  };

  const changePassword = async ({ currentPassword, newPassword }) => {
    return apiPost("/api/auth/change-password", { currentPassword, newPassword }, token);
  };

  const updateLabUrl = (nextUrl) => {
    const updated = setLabBaseUrl(nextUrl);
    setLabUrlState(updated);
    return updated;
  };

  const cancelRedirect = () => {
    setRedirectTarget("");
  };

  const launchLaboratory = ({ circuit = "", customUrl = "" } = {}) => {
    const target = buildLabUrl({
      baseUrl: customUrl || labUrl,
      circuit,
      user: currentUser,
    });
    setRedirectTarget(target);
    window.setTimeout(() => {
      window.location.assign(target);
    }, 450);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        closeAuthModal,
        profileModalOpen,
        setProfileModalOpen,
        pendingOtp,
        requestOtp,
        resendOtp,
        verifyOtp,
        completePasswordReset,
        signIn,
        signUp,
        signOut,
        updateProfile,
        changePassword,
        labUrl,
        updateLabUrl,
        redirectTarget,
        cancelRedirect,
        launchLaboratory,
      }}
    >
      {children}
      {redirectTarget && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(7, 11, 20, 0.86)",
            backdropFilter: "blur(8px)",
            display: "grid",
            placeItems: "center",
            padding: "20px",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "460px",
              borderRadius: "14px",
              border: "1px solid rgba(56, 189, 248, 0.45)",
              background: "#0f172a",
              padding: "24px",
              boxShadow: "0 24px 60px rgba(0, 0, 0, 0.6)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.72rem",
                letterSpacing: "0.1em",
                color: "#38bdf8",
                fontWeight: 700,
                marginBottom: "8px",
              }}
            >
              CONNECTING TO SIMULATION WORKSPACE
            </div>
            <h3 style={{ margin: "0 0 8px", fontSize: "1.25rem", color: "#f8fafc" }}>
              Redirecting to MGIXLab Laboratory...
            </h3>
            <p style={{ margin: "0 0 14px", fontSize: "0.84rem", color: "#94a3b8" }}>
              {currentUser
                ? `Signing in as ${currentUser.name} (${currentUser.email})`
                : "Launching interactive 2D Breadboard & SPICE environment"}
            </p>
            <div
              style={{
                padding: "8px 10px",
                borderRadius: "8px",
                background: "#090e1a",
                border: "1px solid #1e293b",
                fontFamily: "var(--font-mono)",
                fontSize: "0.72rem",
                color: "#7dd3fc",
                wordBreak: "break-all",
                marginBottom: "16px",
              }}
            >
              {redirectTarget}
            </div>
            <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
              <a
                href={redirectTarget}
                className="btn-primary"
                style={{ padding: "8px 14px", fontSize: "0.82rem", textDecoration: "none" }}
              >
                Open Now
              </a>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: "8px 14px", fontSize: "0.82rem" }}
                onClick={cancelRedirect}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
