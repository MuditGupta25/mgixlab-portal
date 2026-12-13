import { MGIXLAB_LAB_URL } from "../data/siteData.js";

export const LAB_URL_STORAGE_KEY = "mgixlab_lab_endpoint_v1";

export function getLabBaseUrl() {
  try {
    const saved = localStorage.getItem(LAB_URL_STORAGE_KEY);
    if (saved && /^https?:\/\//i.test(saved.trim()) && !saved.includes(":8000")) {
      return saved.trim().replace(/\/+$/, "");
    }
  } catch {
    // Ignore storage errors
  }
  return (MGIXLAB_LAB_URL || "http://localhost:5175").replace(/\/+$/, "");
}

export function setLabBaseUrl(url) {
  const clean = String(url || "").trim().replace(/\/+$/, "");
  try {
    if (clean && /^https?:\/\//i.test(clean)) {
      localStorage.setItem(LAB_URL_STORAGE_KEY, clean);
    } else {
      localStorage.removeItem(LAB_URL_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  return getLabBaseUrl();
}

export function buildLabUrl({ baseUrl = "", circuit = "", user = null } = {}) {
  const root = (baseUrl || getLabBaseUrl()).replace(/\/+$/, "");
  try {
    const url = new URL(root + "/");
    if (circuit) {
      url.searchParams.set("circuit", circuit);
    }
    if (user?.name) {
      url.searchParams.set("engineer", user.name);
    }
    if (user?.email) {
      url.searchParams.set("email", user.email);
    }
    if (typeof window !== "undefined" && window.location?.origin) {
      url.searchParams.set("portal", window.location.origin);
    }
    return url.toString();
  } catch {
    return circuit ? `${root}/?circuit=${encodeURIComponent(circuit)}` : root;
  }
}
