import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import nodemailer from "nodemailer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const ENV_PATH = path.join(ROOT_DIR, ".env");
const DATA_DIR = path.join(__dirname, "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

fs.mkdirSync(DATA_DIR, { recursive: true });

function loadEnvFile() {
  if (!fs.existsSync(ENV_PATH)) return;
  const raw = fs.readFileSync(ENV_PATH, "utf-8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    process.env[key] = key === "SMTP_PASS" ? val.replace(/\s+/g, "") : val;
  }
}

loadEnvFile();

function saveEnvConfig({ host, port, user, pass, from }) {
  const cleanHost = String(host || "smtp.gmail.com").trim();
  const cleanPort = String(port || "465").trim();
  const secure = cleanPort === "465" ? "true" : "false";
  const cleanUser = String(user || "").trim();
  const cleanPass = String(pass || "").replace(/\s+/g, "");
  const cleanFrom = String(from || cleanUser).trim();

  const content = [
    `OTP_PORT=${process.env.OTP_PORT || "5173"}`,
    `SMTP_HOST=${cleanHost}`,
    `SMTP_PORT=${cleanPort}`,
    `SMTP_SECURE=${secure}`,
    `SMTP_USER=${cleanUser}`,
    `SMTP_PASS=${cleanPass}`,
    `SMTP_FROM=${cleanFrom}`,
    "",
  ].join("\n");

  fs.writeFileSync(ENV_PATH, content, "utf-8");
  process.env.SMTP_HOST = cleanHost;
  process.env.SMTP_PORT = cleanPort;
  process.env.SMTP_SECURE = secure;
  process.env.SMTP_USER = cleanUser;
  process.env.SMTP_PASS = cleanPass;
  process.env.SMTP_FROM = cleanFrom;
}

function isSmtpConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

function createTransporter() {
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, key] = storedHash.split(":");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(key, "hex"), Buffer.from(derived, "hex"));
}

function readUsers() {
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, "[]", "utf-8");
    return [];
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
}

function sanitizeUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role || "Embedded Systems Engineer",
    organization: u.organization || "",
    bio: u.bio || "",
    emailVerified: Boolean(u.emailVerified),
    twoFactorEnabled: Boolean(u.twoFactorEnabled),
    createdAt: u.createdAt,
  };
}

// In-memory OTP store (never exposed via API; hashed with SHA-256 + salt)
// email -> { codeHash, salt, purpose, expiresAt, resendAvailableAt, attemptsLeft, payload, verified, resetToken }
const otpStore = new Map();

// In-memory active session tokens: token -> userId
const sessionStore = new Map();

function hashOtp(email, code, salt) {
  return crypto.createHash("sha256").update(`${email}:${code}:${salt}`).digest("hex");
}

async function sendOtpEmail({ to, code, purpose }) {
  const transporter = createTransporter();
  const purposeLabel =
    {
      signup: "Verify your MGIXLAB account",
      signin: "Sign in to MGIXLAB",
      "2fa": "Two-Factor Authentication code",
      reset: "Reset your MGIXLAB password",
    }[purpose] || "MGIXLAB verification code";

  const fromAddr = process.env.SMTP_FROM || process.env.SMTP_USER;
  await transporter.sendMail({
    from: `"MGIXLAB Security" <${fromAddr}>`,
    to,
    subject: `${code} is your MGIXLAB verification code`,
    text: `${purposeLabel}\n\nYour 6-digit One-Time Password (OTP) is: ${code}\n\nThis code expires in 5 minutes. If you did not request this code, you can safely ignore this email.`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#0b1120;color:#f1f5f9;border-radius:12px;border:1px solid #1e293b;">
        <div style="font-size:12px;letter-spacing:0.08em;color:#38bdf8;font-weight:700;text-transform:uppercase;">MGIXLAB ENGINEERING PORTAL</div>
        <h2 style="margin:8px 0 12px;font-size:20px;color:#ffffff;">${purposeLabel}</h2>
        <p style="margin:0 0 18px;font-size:14px;color:#94a3b8;line-height:1.5;">
          Enter the 6-digit verification code below in your MGIXLAB browser window to continue:
        </p>
        <div style="padding:16px;text-align:center;background:#0f172a;border:1px solid #38bdf8;border-radius:8px;font-family:monospace;font-size:32px;font-weight:800;letter-spacing:8px;color:#38bdf8;">
          ${code}
        </div>
        <p style="margin:16px 0 0;font-size:12px;color:#64748b;">
          Expires in 5 minutes. Never share this code with anyone.
        </p>
      </div>
    `,
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function createSession(userId) {
  const token = crypto.randomBytes(32).toString("hex");
  sessionStore.set(token, { userId, expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000 });
  return token;
}

function getAuthenticatedUser(req) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return null;
  const session = sessionStore.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    sessionStore.delete(token);
    return null;
  }
  return readUsers().find((u) => u.id === session.userId) || null;
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    return sendJson(res, 200, { ok: true });
  }

  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  try {
    // Health & SMTP configuration status
    if (req.method === "GET" && pathname === "/api/auth/health") {
      const u = process.env.SMTP_USER || "";
      const masked = u.includes("@")
        ? u.slice(0, 2) + "***@" + u.split("@")[1]
        : "";
      return sendJson(res, 200, {
        ok: true,
        smtpConfigured: isSmtpConfigured(),
        smtpHost: process.env.SMTP_HOST || "smtp.gmail.com",
        smtpPort: process.env.SMTP_PORT || "465",
        smtpUserMasked: masked,
      });
    }

    // Request real 6-digit OTP sent to user's email
    if (req.method === "POST" && pathname === "/api/auth/request-otp") {
      const body = await parseBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const purpose = String(body.purpose || "signin");
      const payload = body.payload || {};

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { ok: false, error: "Please enter a valid email address." });
      }

      if (!isSmtpConfigured()) {
        return sendJson(res, 503, {
          ok: false,
          smtpNotConfigured: true,
          error:
            "Email SMTP server is not configured yet. Enter your Gmail & 16-character App Password below to send real OTP emails.",
        });
      }

      const nowCheck = Date.now();
      const existing = otpStore.get(email);
      if (existing && nowCheck < existing.resendAvailableAt) {
        const waitSec = Math.ceil((existing.resendAvailableAt - nowCheck) / 1000);
        return sendJson(res, 429, {
          ok: false,
          error: `Please wait ${waitSec}s before requesting another OTP.`,
        });
      }
      const recentWindow = (existing?.requestTimestamps || []).filter((ts) => nowCheck - ts < 15 * 60 * 1000);
      if (recentWindow.length >= 5) {
        return sendJson(res, 429, {
          ok: false,
          error: "Too many OTP requests for this email. Please try again in 15 minutes.",
        });
      }

      const users = readUsers();
      if (purpose === "signup") {
        if (users.some((u) => u.email.toLowerCase() === email)) {
          return sendJson(res, 409, {
            ok: false,
            error: "An account with this email already exists. Please sign in.",
          });
        }
        if (!payload.name || String(payload.name).trim().length < 2) {
          return sendJson(res, 400, { ok: false, error: "Full name is required." });
        }
        if (!payload.password || String(payload.password).length < 6) {
          return sendJson(res, 400, {
            ok: false,
            error: "Password must be at least 6 characters long.",
          });
        }
      } else if (purpose === "signin" || purpose === "reset") {
        if (!users.some((u) => u.email.toLowerCase() === email)) {
          return sendJson(res, 404, {
            ok: false,
            error: "No account found with this email address. Please sign up first.",
          });
        }
      }

      const code = String(crypto.randomInt(100000, 1000000));
      const salt = crypto.randomBytes(16).toString("hex");
      const now = Date.now();

      await sendOtpEmail({ to: email, code, purpose });

      otpStore.set(email, {
        requestTimestamps: [...recentWindow, Date.now()],
        codeHash: hashOtp(email, code, salt),
        salt,
        purpose,
        expiresAt: now + 5 * 60 * 1000,
        resendAvailableAt: now + 30 * 1000,
        attemptsLeft: 5,
        payload,
        verified: false,
        resetToken: null,
      });

      // Never return `code` in response — user must read it from their real email inbox
      return sendJson(res, 200, {
        ok: true,
        email,
        expiresInSec: 300,
        resendCooldownSec: 30,
        message: `6-digit OTP sent to ${email}. Check your inbox.`,
      });
    }

    // Verify 6-digit OTP entered by user
    if (req.method === "POST" && pathname === "/api/auth/verify-otp") {
      const body = await parseBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const code = String(body.code || "").replace(/\D/g, "");

      const record = otpStore.get(email);
      if (!record || record.verified) {
        return sendJson(res, 400, {
          ok: false,
          error: "No active unused OTP found for this email. Request a new code.",
        });
      }
      if (code.length !== 6) {
        return sendJson(res, 400, {
          ok: false,
          error: "Please enter all 6 digits from your email.",
        });
      }
      if (Date.now() > record.expiresAt) {
        otpStore.delete(email);
        return sendJson(res, 400, {
          ok: false,
          error: "This OTP has expired. Click Resend OTP to receive a new email.",
        });
      }
      if (record.attemptsLeft <= 0) {
        otpStore.delete(email);
        return sendJson(res, 400, {
          ok: false,
          error: "Too many failed attempts. Please request a new OTP.",
        });
      }

      const candidateHash = hashOtp(email, code, record.salt);
      const isMatch = crypto.timingSafeEqual(
        Buffer.from(candidateHash, "hex"),
        Buffer.from(record.codeHash, "hex")
      );

      if (!isMatch) {
        record.attemptsLeft -= 1;
        return sendJson(res, 401, {
          ok: false,
          error:
            record.attemptsLeft > 0
              ? `Invalid OTP code. ${record.attemptsLeft} attempt${record.attemptsLeft === 1 ? "" : "s"} remaining.`
              : "Invalid OTP code. Maximum attempts reached — please resend a new OTP.",
        });
      }

      const users = readUsers();

      if (record.purpose === "signup") {
        const newUser = {
          id: "usr_" + crypto.randomBytes(6).toString("hex"),
          name: String(record.payload.name).trim(),
          email,
          passwordHash: hashPassword(record.payload.password),
          role: String(record.payload.role || "Embedded Systems Engineer").trim(),
          organization: String(record.payload.organization || "").trim(),
          bio: "",
          emailVerified: true,
          twoFactorEnabled: false,
          createdAt: new Date().toISOString(),
        };
        users.unshift(newUser);
        writeUsers(users);
        otpStore.delete(email);

        const token = createSession(newUser.id);
        return sendJson(res, 200, { ok: true, token, user: sanitizeUser(newUser) });
      }

      if (record.purpose === "signin" || record.purpose === "2fa") {
        const found = users.find((u) => u.email.toLowerCase() === email);
        if (!found) {
          return sendJson(res, 404, { ok: false, error: "Account not found." });
        }
        found.emailVerified = true;
        writeUsers(users);
        otpStore.delete(email);

        const token = createSession(found.id);
        return sendJson(res, 200, { ok: true, token, user: sanitizeUser(found) });
      }

      if (record.purpose === "reset") {
        const resetToken = crypto.randomBytes(24).toString("hex");
        record.verified = true;
        record.resetToken = resetToken;
        return sendJson(res, 200, { ok: true, resetToken });
      }

      return sendJson(res, 400, { ok: false, error: "Unsupported OTP flow." });
    }

    // Password sign-in (triggers 2FA OTP email if enabled)
    if (req.method === "POST" && pathname === "/api/auth/signin") {
      const body = await parseBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");

      const users = readUsers();
      const found = users.find((u) => u.email.toLowerCase() === email);
      if (!found || !verifyPassword(password, found.passwordHash)) {
        return sendJson(res, 401, {
          ok: false,
          error: "Invalid email or password.",
        });
      }

      if (found.twoFactorEnabled) {
        if (!isSmtpConfigured()) {
          return sendJson(res, 503, {
            ok: false,
            smtpNotConfigured: true,
            error: "2FA is enabled, but SMTP email delivery is not configured.",
          });
        }
        const code = String(crypto.randomInt(100000, 1000000));
        const salt = crypto.randomBytes(16).toString("hex");
        const now = Date.now();
        await sendOtpEmail({ to: email, code, purpose: "2fa" });
        otpStore.set(email, {
          codeHash: hashOtp(email, code, salt),
          salt,
          purpose: "2fa",
          expiresAt: now + 5 * 60 * 1000,
          resendAvailableAt: now + 30 * 1000,
          attemptsLeft: 5,
          payload: {},
          verified: false,
          resetToken: null,
        });
        return sendJson(res, 200, {
          ok: true,
          requiresOtp: true,
          email,
          expiresInSec: 300,
          resendCooldownSec: 30,
        });
      }

      const token = createSession(found.id);
      return sendJson(res, 200, { ok: true, token, user: sanitizeUser(found) });
    }

    // Complete password reset after OTP verification
    if (req.method === "POST" && pathname === "/api/auth/reset-password") {
      const body = await parseBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const resetToken = String(body.resetToken || "");
      const newPassword = String(body.newPassword || "");

      const record = otpStore.get(email);
      if (!record || !record.verified || record.resetToken !== resetToken) {
        return sendJson(res, 403, {
          ok: false,
          error: "Please verify your OTP before resetting your password.",
        });
      }
      if (newPassword.length < 6) {
        return sendJson(res, 400, {
          ok: false,
          error: "New password must be at least 6 characters long.",
        });
      }

      const users = readUsers();
      const target = users.find((u) => u.email.toLowerCase() === email);
      if (!target) {
        return sendJson(res, 404, { ok: false, error: "Account not found." });
      }
      target.passwordHash = hashPassword(newPassword);
      target.emailVerified = true;
      writeUsers(users);
      otpStore.delete(email);

      const token = createSession(target.id);
      return sendJson(res, 200, { ok: true, token, user: sanitizeUser(target) });
    }

    // Restore current session
    if (req.method === "GET" && pathname === "/api/auth/me") {
      const user = getAuthenticatedUser(req);
      if (!user) return sendJson(res, 401, { ok: false, error: "Not authenticated" });
      return sendJson(res, 200, { ok: true, user: sanitizeUser(user) });
    }

    // Update profile
    if (req.method === "POST" && pathname === "/api/auth/profile") {
      const user = getAuthenticatedUser(req);
      if (!user) return sendJson(res, 401, { ok: false, error: "Not authenticated" });
      const body = await parseBody(req);
      const cleanName = String(body.name || "").trim();
      if (cleanName.length < 2) {
        return sendJson(res, 400, { ok: false, error: "Name must be at least 2 characters." });
      }
      const users = readUsers();
      const target = users.find((u) => u.id === user.id);
      target.name = cleanName;
      target.role = String(body.role || target.role).trim();
      target.organization = String(body.organization || "").trim();
      target.bio = String(body.bio || "").trim();
      writeUsers(users);
      return sendJson(res, 200, { ok: true, user: sanitizeUser(target) });
    }

    // Toggle 2FA
    if (req.method === "POST" && pathname === "/api/auth/toggle-2fa") {
      const user = getAuthenticatedUser(req);
      if (!user) return sendJson(res, 401, { ok: false, error: "Not authenticated" });
      if (!user.twoFactorEnabled && !isSmtpConfigured()) {
        return sendJson(res, 400, {
          ok: false,
          error: "Configure SMTP email delivery first before enabling 2FA OTP.",
        });
      }
      const users = readUsers();
      const target = users.find((u) => u.id === user.id);
      target.twoFactorEnabled = !target.twoFactorEnabled;
      writeUsers(users);
      return sendJson(res, 200, {
        ok: true,
        enabled: target.twoFactorEnabled,
        user: sanitizeUser(target),
      });
    }

    // Change password
    if (req.method === "POST" && pathname === "/api/auth/change-password") {
      const user = getAuthenticatedUser(req);
      if (!user) return sendJson(res, 401, { ok: false, error: "Not authenticated" });
      const body = await parseBody(req);
      if (!verifyPassword(body.currentPassword, user.passwordHash)) {
        return sendJson(res, 400, { ok: false, error: "Current password is incorrect." });
      }
      if (String(body.newPassword || "").length < 6) {
        return sendJson(res, 400, {
          ok: false,
          error: "New password must be at least 6 characters.",
        });
      }
      const users = readUsers();
      const target = users.find((u) => u.id === user.id);
      target.passwordHash = hashPassword(body.newPassword);
      writeUsers(users);
      return sendJson(res, 200, { ok: true });
    }

    // Sign out
    if (req.method === "POST" && pathname === "/api/auth/signout") {
      const auth = req.headers.authorization || "";
      const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
      if (token) sessionStore.delete(token);
      return sendJson(res, 200, { ok: true });
    }

    return sendJson(res, 404, { ok: false, error: "Not found" });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message || "Internal server error" });
  }
});

const PORT = Number(process.env.OTP_PORT || 5173);
server.listen(PORT, "127.0.0.1", () => {
  console.log(`[MGIXLAB OTP Server] Listening on http://127.0.0.1:${PORT} (SMTP configured: ${isSmtpConfigured()})`);
});
