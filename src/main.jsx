import { AuthProvider } from "./context/AuthContext.jsx";
import { TopRightAuthControls, AuthModal, UserProfileModal } from "./components/AuthModals.jsx";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, NavLink, Link, useLocation, Navigate } from "react-router-dom";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  CircuitBoard,
  Cpu,
  Info,
  Lightbulb,
  Menu,
  Microchip,
  Moon,
  Search,
  Settings,
  Shield,
  Sun,
  User,
  X,
} from "lucide-react";
import "./style.css";
import { OverviewPage, IdeaPage, TechnologyPage, ComponentsPage } from "./pages/PrimaryPages.jsx";
import { UserGuidePage, SettingsPage, AboutPage, InfoPage, AccountPrivacyPage } from './pages/SecondaryPages.jsx';
import { COMPONENTS_LIBRARY } from "./data/siteData.js";

const PREFS_STORAGE_KEY = "mgixlab_portal_prefs_v2";

const DEFAULT_PREFS = {
  theme: "dark",
  accent: "cobalt",
  contrast: "standard",
  scale: "100",
  spacing: "balanced",
  radius: "balanced",
  motion: "smooth",
  showHints: true,
  confirmReset: true,
};

const NAV_SECTIONS = [
  { label: "Overview", to: "/", icon: Activity },
  { label: "Idea", to: "/idea", icon: Lightbulb },
  { label: "Technology", to: "/technology", icon: Cpu },
  { label: "Components", to: "/components", icon: Microchip },
  { label: "User Guide", to: "/user-guide", icon: BookOpen },
  { label: "Settings", to: "/settings", icon: Settings },
  { label: "About", to: "/about", icon: User },
  { label: "Info", to: "/info", icon: Info },
];

function App() {
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem(PREFS_STORAGE_KEY);
      return saved ? { ...DEFAULT_PREFS, ...JSON.parse(saved) } : DEFAULT_PREFS;
    } catch {
      return DEFAULT_PREFS;
    }
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = prefs.theme;
    root.dataset.accent = prefs.accent;
    root.dataset.contrast = prefs.contrast;
    root.dataset.scale = prefs.scale;
    root.dataset.spacing = prefs.spacing;
    root.dataset.radius = prefs.radius;
    root.dataset.motion = prefs.motion;
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const updatePref = (key, value) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  };

  const resetPrefs = () => {
    setPrefs(DEFAULT_PREFS);
  };

  const q = searchQuery.trim().toLowerCase();
  const matchingSections = NAV_SECTIONS.filter((s) => s.label.toLowerCase().includes(q));
  const matchingComponents = q
    ? COMPONENTS_LIBRARY.filter((c) => c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)).slice(0, 5)
    : [];

  return (
    <BrowserRouter>
      <div className="app-shell">
        <aside className={"sidebar " + (mobileMenuOpen ? "open" : "")}>
          <Link to="/" className="brand" onClick={() => setMobileMenuOpen(false)}>
            <span className="brand-mark">
              <CircuitBoard size={21} />
            </span>
            <span className="brand-text">
              <b>
                MGIX<span>LAB</span>
              </b>
              <small>ENGINEERING PORTAL</small>
            </span>
          </Link>

          <div className="nav-section-label">SECTIONS</div>
          <nav aria-label="Primary Navigation">
            {NAV_SECTIONS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) => "nav-item " + (isActive ? "active" : "")}
              >
                <item.icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="sidebar-footer">
            <p>Unified Electronics, Multi-MCU Co-Simulation &amp; Virtual HIL Documentation Portal.</p>
          </div>
        </aside>

        {mobileMenuOpen && <div className="scrim" onClick={() => setMobileMenuOpen(false)} />}

        <div className="main-area">
          <header className="topbar">
            <div className="scroll-progress-track" aria-hidden="true">
              <div className="scroll-progress-bar" style={{ transform: `scaleX(${scrollProgress})` }} />
            </div>
            <div className="topbar-left">
              <button
                type="button"
                className="icon-btn mobile-toggle"
                aria-label="Open navigation"
                onClick={() => setMobileMenuOpen((v) => !v)}
              >
                <Menu size={18} />
              </button>
              {prefs.showHints && (
                <div className="breadcrumb">
                  <span>MGIXLAB</span>
                  <ChevronRight size={14} />
                  <CurrentSectionTitle />
                </div>
              )}
            </div>

            <TopRightAuthControls />
          </header>

          <PageTransitionOutlet prefs={prefs} updatePref={updatePref} resetPrefs={resetPrefs} />

          <footer className="site-footer">
            <span>MGIXLAB &copy; 2026</span>
            <span>Overview &bull; Idea &bull; Technology &bull; Components &bull; User Guide &bull; Settings &bull; About &bull; Info</span>
          </footer>
        </div>

        {searchOpen && (
          <div className="modal-backdrop" onClick={() => setSearchOpen(false)}>
            <div className="search-modal" onClick={(e) => e.stopPropagation()}>
              <div className="search-modal-head">
                <Search size={17} style={{ color: "var(--accent)" }} />
                <input
                  autoFocus
                  placeholder="Jump to Overview, Idea, Technology, Components, User Guide..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="button" className="icon-btn" style={{ width: 28, height: 28 }} onClick={() => setSearchOpen(false)}>
                  <X size={15} />
                </button>
              </div>
              <div className="search-modal-list">
                {matchingSections.map((sec) => (
                  <Link
                    key={sec.to}
                    to={sec.to}
                    className="search-modal-link"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery("");
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                      <sec.icon size={16} />
                      {sec.label}
                    </span>
                    <ArrowUpRight size={14} />
                  </Link>
                ))}
                {matchingComponents.map((comp) => (
                  <Link
                    key={comp.id}
                    to="/components"
                    className="search-modal-link"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery("");
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                      <Microchip size={16} />
                      Component: {comp.name}
                    </span>
                    <ArrowUpRight size={14} />
                  </Link>
                ))}
                {matchingSections.length === 0 && matchingComponents.length === 0 && (
                  <div style={{ padding: "14px", fontSize: "0.88rem", color: "var(--text-muted)" }}>
                    No matching sections or components found.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </BrowserRouter>
  );
}

function CurrentSectionTitle() {
  const location = useLocation();
  const current = NAV_SECTIONS.find((s) => s.to === location.pathname);
  return <b>{current ? current.label : "Overview"}</b>;
}

function PageTransitionOutlet({ prefs, updatePref, resetPrefs }) {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: prefs.motion === "none" ? "auto" : "smooth" });
    if (prefs.motion === "none") return;

    const targets = Array.from(
      document.querySelectorAll(".surface-card, .tech-card, .journey-card, .guide-card, .settings-group")
    );
    targets.forEach((el) => el.classList.add("scroll-reveal"));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
    const fallbackTimer = setTimeout(() => {
      targets.forEach((el) => el.classList.add("is-visible"));
    }, 350);

    return () => {
      observer.disconnect();
      clearTimeout(fallbackTimer);
    };
  }, [location.pathname, prefs.motion]);

  return (
    <main key={location.pathname} className="page-container page-enter">
      <Routes location={location}>
        <Route path="/" element={<OverviewPage />} />
        <Route path="/idea" element={<IdeaPage />} />
        <Route path="/technology" element={<TechnologyPage />} />
        <Route path="/components" element={<ComponentsPage />} />
        <Route path="/user-guide" element={<UserGuidePage />} />
        <Route path="/settings" element={<SettingsPage prefs={prefs} updatePref={updatePref} resetPrefs={resetPrefs} />} />
          <Route path="/account-privacy" element={<AccountPrivacyPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/info" element={<InfoPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
      <AuthModal />
      <UserProfileModal />
    </AuthProvider>
  </React.StrictMode>
);