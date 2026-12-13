import { useAuth } from "../context/AuthContext.jsx";
import { buildLabUrl } from "../utils/labRedirect.js";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  Gauge,
  Layers,
  Lightbulb,
  Microchip,
  Play,
  Search,
  ShieldAlert,
  Sparkles,
  Waves,
  X,
} from "lucide-react";
import {
  COMPONENTS_LIBRARY,
  IDEA_JOURNEY,
  MGIXLAB_LAB_URL,
  TECHNOLOGY_FEATURES,
} from "../data/siteData.js";

const SAMPLE_CIRCUITS = [
  {
    id: "uno-led-blink",
    badge: "BEGINNER // GPIO & SPICE",
    title: "Arduino Uno LED Blink",
    summary:
      "Digital pin D13 driving a 220 Ω current-limiting resistor and red LED with real forward-voltage drop and transient current telemetry.",
    parts: ["Arduino Uno R3", "Resistor 220 Ω", "Red LED"],
    image: "/circuits/uno-led-blink.png",
  },
  {
    id: "uno-button-buzzer",
    badge: "DIGITAL I/O // INPUT_PULLUP",
    title: "Pushbutton & Piezo Buzzer Alert",
    summary:
      "Edge-detected pushbutton input on D2 with internal pull-up latching an active piezo buzzer on D8 with zero external pull-up resistors.",
    parts: ["Arduino Uno R3", "Pushbutton", "Piezo Buzzer"],
    image: "/circuits/uno-button-buzzer.png",
  },
  {
    id: "uno-button-servo",
    badge: "ACTUATORS // 50 HZ PWM",
    title: "Pushbutton SG90 Servo Controller",
    summary:
      "Hardware PWM servo control on D9 driven by an edge-latched pushbutton on D2, switching smoothly between 30° and 140° positions.",
    parts: ["Arduino Uno R3", "Pushbutton", "SG90 Micro Servo"],
    image: "/circuits/uno-button-servo.png",
  },
];












function HeroWorkflowShowcase() {
  const [dutyPct, setDutyPct] = useState(65);
  const [activeNode, setActiveNode] = useState("mcu"); // "mcu" | "spice" | "pwm" | "hil"
  const [tick, setTick] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  const cardRef = useRef(null);
  const svgRef = useRef(null);
  const targetCursor = useRef({ nx: 0, ny: 0, sx: 225, sy: 125, px: 50, py: 50 });
  const [cursor, setCursor] = useState({ nx: 0, ny: 0, sx: 225, sy: 125, px: 50, py: 50 });

  useEffect(() => {
    let rafId;
    let lastTime = performance.now();

    const animate = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      setTick((t) => (t + dt * 28) % 1000);
      setCursor((prev) => {
        const ease = 0.16;
        return {
          nx: prev.nx + (targetCursor.current.nx - prev.nx) * ease,
          ny: prev.ny + (targetCursor.current.ny - prev.ny) * ease,
          sx: prev.sx + (targetCursor.current.sx - prev.sx) * ease,
          sy: prev.sy + (targetCursor.current.sy - prev.sy) * ease,
          px: prev.px + (targetCursor.current.px - prev.px) * ease,
          py: prev.py + (targetCursor.current.py - prev.py) * ease,
        };
      });

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleMouseMove = (e) => {
    setIsHovering(true);
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      targetCursor.current.nx = (relX - 0.5) * 2;
      targetCursor.current.ny = (relY - 0.5) * 2;
      targetCursor.current.px = relX * 100;
      targetCursor.current.py = relY * 100;
    }
    if (svgRef.current) {
      const sRect = svgRef.current.getBoundingClientRect();
      const sx = ((e.clientX - sRect.left) / sRect.width) * 450;
      const sy = ((e.clientY - sRect.top) / sRect.height) * 250;
      targetCursor.current.sx = Math.max(16, Math.min(434, sx));
      targetCursor.current.sy = Math.max(16, Math.min(234, sy));
    }
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    targetCursor.current = { nx: 0, ny: 0, sx: 225, sy: 125, px: 50, py: 50 };
  };

  const accent = "#38bdf8";
  const secondary = "#34d399";
  const vOut = ((dutyPct / 100) * 5.0).toFixed(2) + " V";
  const iLoad = ((dutyPct / 100) * 22.7).toFixed(1) + " mA";
  const formula = `OCR1A = 0x${Math.round((dutyPct / 100) * 255)
    .toString(16)
    .toUpperCase()
    .padStart(2, "0")}  ·  V_avg = ${((dutyPct / 100) * 5).toFixed(2)}V  ·  Δt = 25µs`;

  const nodes = {
    mcu: {
      tag: "01 · FIRMWARE C++ ENGINE",
      metric: "PORTB.5 · 16.000 MHz",
      desc: "Timer1 Fast-PWM register updates coupled cycle-for-cycle to analog pin source impedance.",
    },
    spice: {
      tag: "02 · NONLINEAR SPICE SOLVER",
      metric: `${iLoad} · 3 ITER`,
      desc: "Modified Nodal Analysis (MNA) resolves diode Vf drop and RC ripple in lockstep.",
    },
    pwm: {
      tag: "03 · REAL-TIME PIN WAVEFORM",
      metric: `${dutyPct}% DUTY · 31.25 kHz`,
      desc: "Sub-microsecond digital edge transitions drive reactive loads without sampling alias.",
    },
    hil: {
      tag: "04 · VIRTUAL HIL GUARD",
      metric: "5,000+ ASSERTIONS PASS",
      desc: "Continuous current-limit, rail-sag, and floating-net verification on every tick.",
    },
  };

  const focused = nodes[activeNode];

  const distToDie = Math.hypot(cursor.sx - 225, cursor.sy - 125);
  const proximityBoost = isHovering ? Math.max(0, 1 - distToDie / 220) : 0;
  const speed = 0.75 + (dutyPct / 100) * 1.5 + proximityBoost * 1.4;
  const p1 = ((tick * speed * 1.6) % 100) / 100;
  const p2 = (((tick * speed * 1.6) + 50) % 100) / 100;

  const tracePoint = (x1, y1, xm, ym, x2, y2, t) => {
    if (t < 0.5) {
      const k = t * 2;
      return { x: x1 + (xm - x1) * k, y: y1 + (ym - y1) * k };
    }
    const k = (t - 0.5) * 2;
    return { x: xm + (x2 - xm) * k, y: ym + (y2 - ym) * k };
  };

  const pulseTL = tracePoint(138, 54, 158, 54, 182, 86, p1);
  const pulseTR = tracePoint(268, 86, 292, 54, 312, 54, p2);
  const pulseBL = tracePoint(182, 164, 158, 196, 138, 196, p2);
  const pulseBR = tracePoint(268, 164, 292, 196, 312, 196, p1);

  const anchors = [
    { id: "mcu", x: 138, y: 54, color: accent },
    { id: "spice", x: 312, y: 54, color: secondary },
    { id: "pwm", x: 138, y: 196, color: accent },
    { id: "hil", x: 312, y: 196, color: secondary },
    { id: "die", x: 225, y: 125, color: accent },
  ];

  const buildMiniWave = () => {
    const pts = [];
    const w = 96;
    const base = 22;
    const amp = 12;
    const dutyFrac = Math.max(0.12, Math.min(0.88, dutyPct / 100));
    for (let x = 0; x <= w; x += 2) {
      const phase = ((x / w) * 2 + tick * 0.022) % 1;
      const y = phase < dutyFrac ? base - amp : base + amp * 0.75;
      pts.push(`${x === 0 ? "M" : "L"}${x},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  const tiltX = isHovering ? (-cursor.ny * 4.5).toFixed(2) : "0.00";
  const tiltY = isHovering ? (cursor.nx * 5.5).toFixed(2) : "0.00";
  const dieShiftX = isHovering ? (cursor.nx * 4.5).toFixed(2) : "0";
  const dieShiftY = isHovering ? (cursor.ny * 4.5).toFixed(2) : "0";
  const gyroAngle = (tick * (1.8 + proximityBoost * 3.5)) % 360;

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        borderRadius: "18px",
        border: isHovering
          ? `1px solid ${accent}`
          : "1px solid rgba(56, 189, 248, 0.28)",
        background: `radial-gradient(420px circle at ${cursor.px.toFixed(1)}% ${cursor.py.toFixed(
          1
        )}%, rgba(56, 189, 248, ${isHovering ? "0.16" : "0.06"}), transparent 65%), linear-gradient(165deg, rgba(14, 21, 38, 0.97) 0%, rgba(6, 10, 19, 0.99) 100%)`,
        boxShadow: isHovering
          ? "0 32px 80px rgba(2, 6, 23, 0.82), 0 0 28px rgba(56, 189, 248, 0.14), inset 0 1px 0 rgba(226, 232, 240, 0.14)"
          : "0 26px 65px rgba(2, 6, 23, 0.72), inset 0 1px 0 rgba(226, 232, 240, 0.08)",
        transform: `perspective(1100px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
        transition: isHovering
          ? "border-color 0.2s ease, box-shadow 0.25s ease"
          : "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, box-shadow 0.3s ease",
        transformStyle: "preserve-3d",
        padding: "18px 20px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        position: "relative",
        overflow: "hidden",
        willChange: "transform",
      }}
    >
      {/* Top Bar: Single Unified Hardware Badge */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: accent,
              boxShadow: `0 0 12px ${accent}`,
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.7rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#e2e8f0",
            }}
          >
            SILICON + SPICE LIVE CORE
          </span>
        </div>

        <span
          style={{
            padding: "4px 10px",
            borderRadius: "999px",
            fontFamily: "var(--font-mono)",
            fontSize: "0.68rem",
            fontWeight: 700,
            border: "1px solid rgba(56, 189, 248, 0.45)",
            background: "rgba(56, 189, 248, 0.12)",
            color: "#7dd3fc",
          }}
        >
          ATmega328P · 16 MHz
        </span>
      </div>

      {/* Central Interactive PCB & Cursor-Reactive Silicon Die Canvas */}
      <div
        style={{
          borderRadius: "14px",
          background: "#050914",
          border: "1px solid rgba(30, 41, 59, 0.95)",
          padding: "8px",
          position: "relative",
        }}
      >
        <svg
          ref={svgRef}
          viewBox="0 0 450 250"
          style={{ width: "100%", height: "238px", display: "block", overflow: "visible" }}
        >
          <defs>
            <pattern id="mgix-pcb-dots" width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.85" fill="rgba(71, 85, 105, 0.36)" />
            </pattern>
            <radialGradient id="mgix-die-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={accent} stopOpacity={0.28 + proximityBoost * 0.25} />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="mgix-probe-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="mgix-chip-body" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="50%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#090e1a" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width="450" height="250" rx="10" fill="url(#mgix-pcb-dots)" />

          <circle
            cx={225 + Number(dieShiftX) * 0.5}
            cy={125 + Number(dieShiftY) * 0.5}
            r={66 + Math.sin(tick * 0.16) * 4 + proximityBoost * 14}
            fill="url(#mgix-die-glow)"
          />

          {/* 45-Degree Manhattan Copper PCB Traces */}
          <polyline
            points="138,54 158,54 182,86"
            fill="none"
            stroke={activeNode === "mcu" ? accent : "#1e293b"}
            strokeWidth={activeNode === "mcu" ? "2.4" : "1.8"}
          />
          <polyline
            points="138,62 153,62 177,94"
            fill="none"
            stroke="rgba(51, 65, 85, 0.55)"
            strokeWidth="1.2"
          />

          <polyline
            points="268,86 292,54 312,54"
            fill="none"
            stroke={activeNode === "spice" ? secondary : "#1e293b"}
            strokeWidth={activeNode === "spice" ? "2.4" : "1.8"}
          />
          <polyline
            points="273,94 297,62 312,62"
            fill="none"
            stroke="rgba(51, 65, 85, 0.55)"
            strokeWidth="1.2"
          />

          <polyline
            points="182,164 158,196 138,196"
            fill="none"
            stroke={activeNode === "pwm" ? accent : "#1e293b"}
            strokeWidth={activeNode === "pwm" ? "2.4" : "1.8"}
          />

          <polyline
            points="268,164 292,196 312,196"
            fill="none"
            stroke={activeNode === "hil" ? secondary : "#1e293b"}
            strokeWidth={activeNode === "hil" ? "2.4" : "1.8"}
          />

          {/* Cursor-Reactive Magnetic Coupling Arcs */}
          {isHovering &&
            anchors.map((a) => {
              const d = Math.hypot(cursor.sx - a.x, cursor.sy - a.y);
              if (d > 165) return null;
              const strength = Math.max(0.15, 1 - d / 165);
              const mx = (cursor.sx + a.x) / 2;
              const my = (cursor.sy + a.y) / 2 - 14 * strength;
              return (
                <g key={a.id}>
                  <path
                    d={`M ${cursor.sx.toFixed(1)} ${cursor.sy.toFixed(1)} Q ${mx.toFixed(
                      1
                    )} ${my.toFixed(1)} ${a.x} ${a.y}`}
                    fill="none"
                    stroke={a.color}
                    strokeWidth={(1.2 + strength * 1.2).toFixed(2)}
                    strokeDasharray="4 4"
                    strokeDashoffset={(-tick * 1.4).toFixed(1)}
                    opacity={(strength * 0.85).toFixed(2)}
                  />
                  <circle
                    cx={a.x}
                    cy={a.y}
                    r={(3 + strength * 2.5).toFixed(1)}
                    fill={a.color}
                    opacity={strength.toFixed(2)}
                  />
                </g>
              );
            })}

          {/* Traveling Signal Pulses along Copper Traces */}
          <circle cx={pulseTL.x} cy={pulseTL.y} r="3.4" fill={accent} />
          <circle cx={pulseTR.x} cy={pulseTR.y} r="3.4" fill={secondary} />
          <circle cx={pulseBL.x} cy={pulseBL.y} r="3.4" fill={accent} />
          <circle cx={pulseBR.x} cy={pulseBR.y} r="3.4" fill={secondary} />

          {/* CENTRAL QFP SILICON PACKAGE */}
          <g transform={`translate(${175 + Number(dieShiftX)}, ${75 + Number(dieShiftY)})`}>
            {[16, 30, 44, 58, 72, 84].map((offset) => (
              <g key={offset}>
                <rect x={offset - 2} y="-8" width="4" height="8" rx="1" fill="#64748b" />
                <rect x={offset - 2} y="100" width="4" height="8" rx="1" fill="#64748b" />
                <rect x="-8" y={offset - 2} width="8" height="4" rx="1" fill="#64748b" />
                <rect x="100" y={offset - 2} width="8" height="4" rx="1" fill="#64748b" />
              </g>
            ))}

            <rect
              x="0"
              y="0"
              width="100"
              height="100"
              rx="12"
              fill="url(#mgix-chip-body)"
              stroke={accent}
              strokeWidth="1.6"
            />
            <circle cx="12" cy="12" r="2.6" fill={accent} />

            <rect
              x="18"
              y="18"
              width="64"
              height="64"
              rx="8"
              fill="#060b16"
              stroke="rgba(148, 163, 184, 0.32)"
              strokeWidth="1"
            />

            <circle
              cx="50"
              cy="50"
              r="27"
              fill="none"
              stroke={accent}
              strokeWidth="0.9"
              strokeDasharray="6 4"
              opacity={0.45 + proximityBoost * 0.45}
              transform={`rotate(${gyroAngle.toFixed(1)} 50 50)`}
            />
            <circle
              cx="50"
              cy="50"
              r="22"
              fill="none"
              stroke={secondary}
              strokeWidth="0.8"
              strokeDasharray="3 5"
              opacity={0.4 + proximityBoost * 0.45}
              transform={`rotate(${(-gyroAngle * 1.4).toFixed(1)} 50 50)`}
            />

            <line x1="18" y1="32" x2="9" y2="26" stroke="#fbbf24" strokeWidth="1" opacity="0.8" />
            <line x1="18" y1="68" x2="9" y2="74" stroke="#fbbf24" strokeWidth="1" opacity="0.8" />
            <line x1="82" y1="32" x2="91" y2="26" stroke="#fbbf24" strokeWidth="1" opacity="0.8" />
            <line x1="82" y1="68" x2="91" y2="74" stroke="#fbbf24" strokeWidth="1" opacity="0.8" />

            <text
              x="50"
              y="43"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="8.5"
              fontWeight="800"
              fontFamily="monospace"
            >
              CO-SIM
            </text>
            <text
              x="50"
              y="55"
              textAnchor="middle"
              fill={accent}
              fontSize="8"
              fontWeight="700"
              fontFamily="monospace"
            >
              {vOut}
            </text>
            <text
              x="50"
              y="67"
              textAnchor="middle"
              fill={secondary}
              fontSize="7.5"
              fontFamily="monospace"
            >
              {iLoad}
            </text>
          </g>

          {/* NODE 1 (TOP-LEFT): FIRMWARE C++ ENGINE */}
          <g
            style={{ cursor: "pointer" }}
            onMouseEnter={() => setActiveNode("mcu")}
            onClick={() => setActiveNode("mcu")}
          >
            <rect
              x="12"
              y="18"
              width="126"
              height="68"
              rx="10"
              fill={activeNode === "mcu" ? "rgba(15, 23, 42, 0.98)" : "rgba(15, 23, 42, 0.84)"}
              stroke={activeNode === "mcu" ? accent : "#334155"}
              strokeWidth={activeNode === "mcu" ? "1.6" : "1.1"}
            />
            <text x="23" y="36" fill={accent} fontSize="8" fontWeight="800" fontFamily="monospace">
              01 · FIRMWARE C++
            </text>
            <text x="23" y="52" fill="#f8fafc" fontSize="9.5" fontWeight="700" fontFamily="monospace">
              ATmega328P
            </text>
            <text x="23" y="68" fill="#94a3b8" fontSize="8" fontFamily="monospace">
              16 MHz · Lockstep
            </text>
          </g>

          {/* NODE 2 (TOP-RIGHT): TRANSIENT SPICE SOLVER */}
          <g
            style={{ cursor: "pointer" }}
            onMouseEnter={() => setActiveNode("spice")}
            onClick={() => setActiveNode("spice")}
          >
            <rect
              x="312"
              y="18"
              width="126"
              height="68"
              rx="10"
              fill={activeNode === "spice" ? "rgba(15, 23, 42, 0.98)" : "rgba(15, 23, 42, 0.84)"}
              stroke={activeNode === "spice" ? secondary : "#334155"}
              strokeWidth={activeNode === "spice" ? "1.6" : "1.1"}
            />
            <text x="323" y="36" fill={secondary} fontSize="8" fontWeight="800" fontFamily="monospace">
              02 · SPICE ENGINE
            </text>
            <text x="323" y="52" fill="#f8fafc" fontSize="9.5" fontWeight="700" fontFamily="monospace">
              V={vOut} I={iLoad}
            </text>
            <text x="323" y="68" fill="#94a3b8" fontSize="8" fontFamily="monospace">
              131 Parts · MNA Solver
            </text>
          </g>

          {/* NODE 3 (BOTTOM-LEFT): LIVE PIN WAVEFORM */}
          <g
            style={{ cursor: "pointer" }}
            onMouseEnter={() => setActiveNode("pwm")}
            onClick={() => setActiveNode("pwm")}
          >
            <rect
              x="12"
              y="164"
              width="126"
              height="68"
              rx="10"
              fill={activeNode === "pwm" ? "rgba(15, 23, 42, 0.98)" : "rgba(15, 23, 42, 0.84)"}
              stroke={activeNode === "pwm" ? accent : "#334155"}
              strokeWidth={activeNode === "pwm" ? "1.6" : "1.1"}
            />
            <text x="23" y="181" fill={accent} fontSize="8" fontWeight="800" fontFamily="monospace">
              03 · PIN WAVEFORM
            </text>
            <g transform="translate(24, 187)">
              <path d={buildMiniWave()} fill="none" stroke={accent} strokeWidth="1.7" />
            </g>
          </g>

          {/* NODE 4 (BOTTOM-RIGHT): VIRTUAL HIL VERIFICATION */}
          <g
            style={{ cursor: "pointer" }}
            onMouseEnter={() => setActiveNode("hil")}
            onClick={() => setActiveNode("hil")}
          >
            <rect
              x="312"
              y="164"
              width="126"
              height="68"
              rx="10"
              fill={activeNode === "hil" ? "rgba(15, 23, 42, 0.98)" : "rgba(15, 23, 42, 0.84)"}
              stroke={activeNode === "hil" ? secondary : "#334155"}
              strokeWidth={activeNode === "hil" ? "1.6" : "1.1"}
            />
            <text x="323" y="182" fill={secondary} fontSize="8" fontWeight="800" fontFamily="monospace">
              04 · VIRTUAL HIL
            </text>
            <text x="323" y="198" fill="#f8fafc" fontSize="9.5" fontWeight="700" fontFamily="monospace">
              5,000+ Checks
            </text>
            <text x="323" y="214" fill="#34d399" fontSize="8" fontWeight="700" fontFamily="monospace">
              ● ALL ASSERTIONS PASS
            </text>
          </g>

          {/* MAGNETIC CURSOR FIELD PROBE RETICLE */}
          {isHovering && (
            <g
              transform={`translate(${cursor.sx.toFixed(1)}, ${cursor.sy.toFixed(1)})`}
              style={{ pointerEvents: "none" }}
            >
              <circle cx="0" cy="0" r="26" fill="url(#mgix-probe-glow)" />
              <circle
                cx="0"
                cy="0"
                r={12 + Math.sin(tick * 0.25) * 2}
                fill="none"
                stroke={accent}
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.85"
              />
              <line x1="-8" y1="0" x2="8" y2="0" stroke="#f8fafc" strokeWidth="1" opacity="0.85" />
              <line x1="0" y1="-8" x2="0" y2="8" stroke="#f8fafc" strokeWidth="1" opacity="0.85" />
              <circle cx="0" cy="0" r="2.2" fill={secondary} />
              <g transform="translate(12, -16)">
                <rect
                  x="0"
                  y="0"
                  width="76"
                  height="16"
                  rx="4"
                  fill="rgba(5, 9, 20, 0.92)"
                  stroke={accent}
                  strokeWidth="0.8"
                />
                <text
                  x="38"
                  y="11"
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="7.2"
                  fontFamily="monospace"
                >
                  {`PROBE ${(1.2 + proximityBoost * 3.8).toFixed(2)}V`}
                </text>
              </g>
            </g>
          )}
        </svg>
      </div>

      {/* Interactive Stimulus Slider */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          padding: "8px 12px",
          borderRadius: "10px",
          background: "rgba(15, 23, 42, 0.85)",
          border: "1px solid rgba(51, 65, 85, 0.65)",
          flexWrap: "wrap",
        }}
      >
        <label
          htmlFor="mgix-hero-duty"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            flex: "1 1 220px",
            fontFamily: "var(--font-mono)",
            fontSize: "0.72rem",
            color: "#cbd5e1",
            cursor: "pointer",
          }}
        >
          <span style={{ whiteSpace: "nowrap", color: "#94a3b8" }}>STIMULUS</span>
          <input
            id="mgix-hero-duty"
            type="range"
            min="10"
            max="95"
            value={dutyPct}
            onChange={(e) => setDutyPct(Number(e.target.value))}
            style={{ flex: 1, accentColor: accent, cursor: "pointer" }}
          />
          <strong style={{ color: accent, minWidth: "36px", textAlign: "right" }}>
            {dutyPct}%
          </strong>
        </label>

        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.68rem",
            padding: "4px 9px",
            borderRadius: "999px",
            background: "rgba(16, 185, 129, 0.12)",
            border: "1px solid rgba(16, 185, 129, 0.35)",
            color: "#34d399",
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
        >
          {isHovering ? "● FIELD PROBE ACTIVE" : "MOVE CURSOR TO PROBE"}
        </span>
      </div>

      {/* Focused Node Live Readout */}
      <div
        style={{
          borderRadius: "10px",
          background: "rgba(5, 9, 20, 0.92)",
          border: "1px solid rgba(30, 41, 59, 0.95)",
          padding: "10px 12px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "8px",
            marginBottom: "4px",
            fontFamily: "var(--font-mono)",
            fontSize: "0.69rem",
          }}
        >
          <span style={{ color: accent, fontWeight: 800 }}>{focused.tag}</span>
          <span style={{ color: secondary, fontWeight: 700 }}>{focused.metric}</span>
        </div>
        <div style={{ fontSize: "0.78rem", color: "#cbd5e1", lineHeight: 1.45, marginBottom: "6px" }}>
          {focused.desc}
        </div>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.68rem",
            color: "#64748b",
            borderTop: "1px solid rgba(30, 41, 59, 0.85)",
            paddingTop: "5px",
          }}
        >
          {formula}
        </div>
      </div>
    </div>
  );
}

export function OverviewPage() {
  const { currentUser, launchLaboratory } = useAuth();
  return (
    <div>
      <section className="overview-hero">
        <div>
<h1>
            One environment for <span>circuits, firmware,</span> and hardware verification.
          </h1>
          <p>
            MGIXLAB bridges the gap between analog circuit simulation and embedded microcontroller programming.
            Instead of testing firmware in isolation from real electrical behavior, engineers and learners can
            wire 2D breadboard circuits, execute multiple microcontrollers in lockstep with a transient SPICE
            solver, synthesize schematics from C++ code, and validate designs across 5,000+ Virtual HIL checks.
          </p>

          <div className="lab-cta-box">
            <a
              href={buildLabUrl({ user: currentUser })}
              onClick={(e) => {
                e.preventDefault();
                launchLaboratory();
              }}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
             style={{ background: "linear-gradient(135deg, #0284c7 0%, #2563eb 100%)", color: "#ffffff", border: "1px solid rgba(125, 211, 252, 0.6)", fontWeight: 700, boxShadow: "0 8px 24px rgba(2, 132, 199, 0.38)" }}>
              <span>Open MGIXLab Laboratory</span>
              <ExternalLink size={16} />
            </a>
            <span>
              Direct launch to the interactive 2D Breadboard, Multi-MCU &amp; Virtual HIL simulation laboratory.
            </span>
          </div>
        </div>

        <HeroWorkflowShowcase />
      </section>

      {/* Sample Circuits Showcase with One-Click Default Launch in MGIXLAB */}
      <section className="section-gap">
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "18px" }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: "6px" }}>
              <Play size={13} /> READY-TO-RUN SAMPLE CIRCUITS
            </div>
            <h2 className="section-title" style={{ marginBottom: "4px" }}>
              Launch Sample Circuits Directly in MGIXLAB
            </h2>
            <p className="section-sub" style={{ margin: 0 }}>
              Pick any reference hardware rig below to open MGIXLAB with that circuit pre-wired and loaded by default.
            </p>
          </div>
        </div>

        <div className="sample-circuits-grid">
          {SAMPLE_CIRCUITS.map((sc) => {
            const launchHref = `${MGIXLAB_LAB_URL}${MGIXLAB_LAB_URL.includes("?") ? "&" : "?"}circuit=${encodeURIComponent(sc.id)}`;
            return (
              <article key={sc.id} className="circuit-showcase-card">
                <div className="circuit-stage-preview">
                  <img src={sc.image} alt={sc.title} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
                </div>

                <div className="circuit-showcase-body">
                  <h3>{sc.title}</h3>
                  <p>{sc.summary}</p>

                  <div className="circuit-parts-pills">
                    {sc.parts.map((part) => (
                      <span key={part} className="circuit-part-pill">
                        {part}
                      </span>
                    ))}
                  </div>

                  <a
                    href={launchHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                    style={{ width: "100%", padding: "10px 14px", fontSize: "0.86rem" }}
                  >
                    <span>Simulate it in MGIXLAB</span>
                    <ExternalLink size={15} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section-gap">
        <h2 className="section-title">What MGIXLAB Brings Together</h2>
        <p className="section-sub">
          Explore the core documentation, architecture, and component references across this portal.
        </p>

        <div className="grid-3">
          <div className="surface-card">
            <div className="eyebrow">
              <Lightbulb size={14} /> MOTIVATION
            </div>
            <h3 style={{ marginTop: 0 }}>The Engineering Idea</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "0.92rem" }}>
              Understand why disconnected circuit and firmware tools slow down hardware development and how
              deterministic lockstep co-simulation solves it.
            </p>
            <Link to="/idea" className="btn-secondary">
              Read Journey &amp; Motivation <ArrowRight size={15} />
            </Link>
          </div>

          <div className="surface-card">
            <div className="eyebrow">
              <Cpu size={14} /> CAPABILITIES
            </div>
            <h3 style={{ marginTop: 0 }}>Platform Technology</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "0.92rem" }}>
              Interact with MGIXLAB&apos;s live SPICE waveform simulator, Code-to-Circuit synthesizer, and Virtual
              HIL fault matrix.
            </p>
            <Link to="/technology" className="btn-secondary">
              Explore Technology <ArrowRight size={15} />
            </Link>
          </div>

          <div className="surface-card">
            <div className="eyebrow">
              <Microchip size={14} /> PART LIBRARY ({COMPONENTS_LIBRARY.length})
            </div>
            <h3 style={{ marginTop: 0 }}>Components &amp; Pinouts</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "0.92rem" }}>
              Browse all {COMPONENTS_LIBRARY.length} calibrated hardware components—click any card to inspect
              every pin on the diagram with live cursor hover tooltips.
            </p>
            <Link to="/components" className="btn-secondary">
              Browse All {COMPONENTS_LIBRARY.length} Components <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export function IdeaPage() {
  return (
    <div>
      <div className="page-header">
        <div className="eyebrow">
          <Lightbulb size={14} /> ORIGIN &amp; VISION
        </div>
        <h1>The Idea Behind MGIXLAB</h1>
        <p>
          The engineering motivation, architectural breakthroughs, and development journey that shaped a unified
          electronics and multi-microcontroller simulation environment.
        </p>
      </div>

      <div className="grid-2" style={{ marginBottom: "32px" }}>
        <div className="surface-card">
          <div className="eyebrow">CORE MOTIVATION</div>
          <h3 style={{ marginTop: 0 }}>Why Hardware &amp; Firmware Must Be Simulated Together</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.94rem", marginBottom: "12px" }}>
            In real electronics, microcontroller firmware never runs in a vacuum. A motor driver draws surge
            current that dips the supply rail, an I2C bus relies on proper pull-up resistance to meet rise-time
            specs, and analog sensors introduce noise and impedance loading on ADC inputs.
          </p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.94rem", margin: 0 }}>
            MGIXLAB was created so students, makers, and embedded engineers can observe these true physical-digital
            interactions immediately—without risking burned components or juggling incompatible desktop tools.
          </p>
        </div>

        <div className="surface-card">
          <div className="eyebrow">DESIGN PRINCIPLES</div>
          <h3 style={{ marginTop: 0 }}>Guided by Four Engineering Pillars</h3>
          <ul style={{ margin: 0, paddingLeft: "18px", color: "var(--text-muted)", fontSize: "0.92rem", display: "grid", gap: "10px" }}>
            <li>
              <strong style={{ color: "var(--text)" }}>True Multi-MCU Co-Simulation:</strong> Support multiple
              interacting controllers (such as Arduino Mega 2560 and ESP32) sharing buses and analog loads.
            </li>
            <li>
              <strong style={{ color: "var(--text)" }}>Real-Time Interactive Cadence:</strong> Keep transient SPICE
              solving responsive at 1.00× speed while toggling switches, potentiometers, and sensors live.
            </li>
            <li>
              <strong style={{ color: "var(--text)" }}>Firmware-to-Schematic Continuity:</strong> Bridge C++ code
              directly to breadboard connections through Code-to-Circuit synthesis.
            </li>
            <li>
              <strong style={{ color: "var(--text)" }}>Automated Fault Resilience:</strong> Verify edge cases
              systematically with 5,000+ Virtual HIL assertions before hardware assembly.
            </li>
          </ul>
        </div>
      </div>

      <h2 className="section-title">Development Journey</h2>
      <p className="section-sub">
        How MGIXLAB progressed from solving single-circuit convergence bottlenecks to a full Virtual HIL suite.
      </p>

      <div className="journey-list">
        {IDEA_JOURNEY.map((step) => (
          <div key={step.phase} className="journey-card">
            <div className="journey-phase">{step.phase}</div>
            <div>
              <h3>{step.title}</h3>
              <p>{step.summary}</p>
              <p>{step.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const PIPELINE_STAGES = [
  {
    id: "stage-01",
    num: "STAGE 01",
    title: "2D Breadboard & AST Synthesis",
    short: "Calibrated visual wiring + C++ firmware-to-circuit extraction.",
    deepDive:
      "Every placed wire, breadboard terminal strip, and microcontroller GPIO pin compiles into a unified electrical netlist. Simultaneously, the C++ AST parser scans setup() and loop() calls (pinMode, analogWrite, Wire, SPI) to auto-generate missing hardware topologies.",
    metrics: [
      { label: "Calibrated Models", value: `${COMPONENTS_LIBRARY.length} Parts` },
      { label: "Netlist Compilation", value: "< 4.2 ms" },
      { label: "Bus Protocols", value: "UART / I2C / SPI / PWM" },
    ],
  },
  {
    id: "stage-02",
    num: "STAGE 02",
    title: "Multi-MCU Lockstep Runtime",
    short: "Deterministic cycle-accurate execution across multiple boards.",
    deepDive:
      "Unlike single-chip simulators, MGIXLAB schedules multiple heterogeneous MCUs (such as an 8-bit ATmega2560 at 16 MHz alongside a dual-core ESP32 at 240 MHz) on a shared deterministic time quantum so cross-board interrupts and serial buses stay phase-locked.",
    metrics: [
      { label: "Sync Quantum", value: "10 µs Lockstep" },
      { label: "Concurrent MCUs", value: "Multi-Node Ready" },
      { label: "Pin Electrical Coupling", value: "Bidirectional ADC/DAC" },
    ],
  },
  {
    id: "stage-03",
    num: "STAGE 03",
    title: "Transient SPICE Analog Core",
    short: "Nonlinear MNA solver with warm UIC state & surge modeling.",
    deepDive:
      "Modified Nodal Analysis (MNA) solves nonlinear semiconductor junctions, MOSFET switching transients, H-bridge back-EMF, and RC time constants continuously. Warm Use-Initial-Conditions (UIC) preserves capacitor charge and inductor flux between live interactive parameter tweaks.",
    metrics: [
      { label: "Solver Method", value: "Adaptive Trapezoidal MNA" },
      { label: "State Continuity", value: "Warm UIC Cache" },
      { label: "Realtime Cadence", value: "1.00× Interactive" },
    ],
  },
  {
    id: "stage-04",
    num: "STAGE 04",
    title: "Virtual HIL & Fault Verification",
    short: "5,000+ automated assertions & per-pin electrical diagnostics.",
    deepDive:
      "Virtual Hardware-in-the-Loop injects supply brownouts, bus contention, sensor drift, and duty-cycle edge cases automatically—verifying node voltage envelopes, timing windows, and serial telemetry against deterministic engineering assertions.",
    metrics: [
      { label: "HIL Test Matrix", value: "5,000+ Checks" },
      { label: "Telemetry Resolution", value: "Per-Pin V / I / State" },
      { label: "Failure Isolation", value: "Net-Level Root Cause" },
    ],
  },
];

const CODE_SYNTH_PRESETS = [
  {
    id: "motor-rig",
    name: "L298N PWM Motor & Ultrasonic Rig",
    mcu: "Arduino Mega 2560",
    code: `void setup() {
  pinMode(9, OUTPUT);   // ENA PWM Speed
  pinMode(7, OUTPUT);   // IN1 Forward
  pinMode(8, OUTPUT);   // IN2 Reverse
  pinMode(22, OUTPUT);  // HC-SR04 TRIG
  pinMode(23, INPUT);   // HC-SR04 ECHO
}
void loop() {
  digitalWrite(7, HIGH);
  digitalWrite(8, LOW);
  analogWrite(9, 192);  // 75% Duty Cycle
}`,
    nets: [
      { net: "NET_PWM_ENA", from: "Mega2560.D9 (PWM)", to: "L298N.ENA", status: "490 Hz @ 75% Duty" },
      { net: "NET_DIR_A1", from: "Mega2560.D7", to: "L298N.IN1", status: "Logic HIGH (5.00 V)" },
      { net: "NET_DIR_A2", from: "Mega2560.D8", to: "L298N.IN2", status: "Logic LOW (0.00 V)" },
      { net: "NET_US_TRIG", from: "Mega2560.D22", to: "HC-SR04.TRIG", status: "10 µs Pulse Ready" },
      { net: "NET_US_ECHO", from: "HC-SR04.ECHO", to: "Mega2560.D23", status: "Pulse-Width Input" },
    ],
  },
  {
    id: "dual-mcu-i2c",
    name: "Dual-MCU I2C Telemetry & OLED Bus",
    mcu: "ESP32 + Arduino Uno",
    code: `#include <Wire.h>
void setup() {
  Wire.begin(21, 22);   // SDA=21, SCL=22
  Serial2.begin(115200);// RX=16, TX=17
  pinMode(34, INPUT);   // Analog Sensor
}
void loop() {
  int raw = analogRead(34);
  Wire.beginTransmission(0x3C); // SSD1306
  Wire.write(raw >> 4);
  Wire.endTransmission();
}`,
    nets: [
      { net: "BUS_I2C_SDA", from: "ESP32.GPIO21", to: "SSD1306.SDA + Pullup", status: "400 kHz Fast-Mode" },
      { net: "BUS_I2C_SCL", from: "ESP32.GPIO22", to: "SSD1306.SCL + Pullup", status: "3.3 V Open-Drain" },
      { net: "LINK_UART2", from: "ESP32.TX2 (17)", to: "Uno.RX0 (D0)", status: "115200 Baud Lockstep" },
      { net: "NET_ADC_CH6", from: "Sensor.AOUT", to: "ESP32.GPIO34", status: "12-bit SAR ADC" },
    ],
  },
  {
    id: "ne555-astable",
    name: "NE555 Astable Oscillator + Counter",
    mcu: "Analog Timer + 74HC595",
    code: `// Synthesized Mixed-Signal Topology:
// NE555 Astable -> 74HC595 Shift Clock
// RA = 10k, RB = 47k, C1 = 100nF
// f_out = 1.44 / ((RA + 2*RB) * C1)
//       = 138.46 Hz Square Wave`,
    nets: [
      { net: "NET_555_OUT", from: "NE555.OUTPUT (Pin 3)", to: "74HC595.SRCLK", status: "138.5 Hz Edge Clock" },
      { net: "NET_RC_NODE", from: "NE555.THRESHOLD", to: "NE555.TRIGGER + C1", status: "1.67V – 3.33V Ramp" },
      { net: "NET_DISCH", from: "NE555.DISCHARGE", to: "RA / RB Junction", status: "Open-Collector Sink" },
      { net: "RAIL_VCC_5V", from: "DC_Supply.+5V", to: "NE555.VCC & 74HC595.VCC", status: "5.00 V Regulated" },
    ],
  },
];

const HIL_FAULT_CASES = [
  {
    id: "motor-surge",
    title: "L298N Motor Stall Surge & Rail Droop",
    severity: "PASSED // GUARD TRIGGERED",
    injectedFault: "Locked-rotor 2.4 A inductive surge on VMS (12 V) rail with 47 µF bulk decoupling.",
    observedBehavior: "VMS dipped transiently from 12.00 V to 10.84 V for 1.8 ms; onboard 5 V LDO maintained 4.98 V without resetting ATmega2560 brownout detector.",
    assertion: "ASSERT(V_mcu_5v >= 4.75V && Reset_Count == 0) -> VERIFIED",
  },
  {
    id: "i2c-pullup",
    title: "Missing I2C Pull-Up Rise-Time Violation",
    severity: "CAUGHT // DIAGNOSTIC ALERT",
    injectedFault: "400 kHz Fast-Mode I2C bus loaded with 180 pF trace capacitance and weak 47 kΩ pull-up.",
    observedBehavior: "SPICE transient solver measured SCL rise time t_r = 1.92 µs (exceeding 300 ns spec), causing NACK bit corruption on frame 4.",
    assertion: "DIAGNOSTIC: Reduce I2C pull-up resistor to 2.2 kΩ – 4.7 kΩ -> PINPOINTED",
  },
  {
    id: "555-duty",
    title: "NE555 Control Voltage Modulation Drift",
    severity: "PASSED // ENVELOPE VERIFIED",
    injectedFault: "10 nF bypass omitted on Pin 5 (CONTROL) under 150 mVpp supply ripple.",
    observedBehavior: "Upper comparator threshold modulated ±100 mV, shifting output frequency by 4.3%; adding 10 nF to GND stabilized jitter below 0.12%.",
    assertion: "ASSERT(Freq_Jitter_Pct < 0.25%) -> VERIFIED",
  },
];

export function TechnologyPage() {
  const { currentUser, launchLaboratory } = useAuth();
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [wbTab, setWbTab] = useState("spice");

  // Interactive SPICE PWM + RC Filter state
  const [dutyCycle, setDutyCycle] = useState(62);
  const [rcTauMs, setRcTauMs] = useState(2.2);

  // Code-to-Circuit preset state
  const [presetIdx, setPresetIdx] = useState(0);

  // Virtual HIL fault case state
  const [hilIdx, setHilIdx] = useState(0);

  const scopePaths = useMemo(() => {
    const width = 560;
    const periods = 4;
    const periodW = width / periods;
    const dutyFrac = dutyCycle / 100;
    const highY = 24;
    const lowY = 138;
    const spanY = lowY - highY;

    let pwmPoints = [];
    for (let p = 0; p < periods; p++) {
      const x0 = p * periodW;
      const xFall = x0 + periodW * dutyFrac;
      const xEnd = (p + 1) * periodW;
      if (dutyCycle <= 0) {
        pwmPoints.push(`${x0},${lowY} ${xEnd},${lowY}`);
      } else if (dutyCycle >= 100) {
        pwmPoints.push(`${x0},${highY} ${xEnd},${highY}`);
      } else {
        pwmPoints.push(`${x0},${lowY} ${x0},${highY} ${xFall},${highY} ${xFall},${lowY} ${xEnd},${lowY}`);
      }
    }

    const periodMs = 2.0;
    const dt = (periods * periodMs) / 160;
    const alpha = Math.min(0.95, dt / Math.max(0.25, rcTauMs));
    let vNorm = dutyFrac;
    const analogPts = [];
    let vMin = 1;
    let vMax = 0;

    for (let i = 0; i <= 160; i++) {
      const tMs = i * dt;
      const phase = (tMs % periodMs) / periodMs;
      const target = phase < dutyFrac ? 1 : 0;
      vNorm += alpha * (target - vNorm);
      if (i > 40) {
        if (vNorm < vMin) vMin = vNorm;
        if (vNorm > vMax) vMax = vNorm;
      }
      const x = (i / 160) * width;
      const y = lowY - vNorm * spanY;
      analogPts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }

    const avgVolts = (5.0 * dutyFrac).toFixed(2);
    const rippleMv = Math.max(4, Math.round(Math.max(0, vMax - vMin) * 5000));
    const loadCurrentMa = ((5.0 * dutyFrac) / 0.047).toFixed(1);

    return {
      pwmPolyline: pwmPoints.join(" "),
      analogPolyline: analogPts.join(" "),
      avgVolts,
      rippleMv,
      loadCurrentMa,
    };
  }, [dutyCycle, rcTauMs]);

  const activeStage = PIPELINE_STAGES[activeStageIdx];
  const activePreset = CODE_SYNTH_PRESETS[presetIdx];
  const activeHil = HIL_FAULT_CASES[hilIdx];

  return (
    <div>
      <div className="page-header">
        <div className="eyebrow">
          <Sparkles size={14} /> UNIFIED CO-SIMULATION ARCHITECTURE
        </div>
        <h1>Platform Technology &amp; Live Engine Lab</h1>
        <p>
          Explore how MGIXLAB fuses a cycle-accurate Multi-MCU runtime, an adaptive transient SPICE analog
          solver, Code-to-Circuit AST synthesis, and automated Virtual HIL verification into one deterministic engine.
        </p>
      </div>

      {/* Hero Architecture Banner with Live Engineering KPIs */}
      <section className="tech-hero-banner">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: "6px" }}>
              <Activity size={14} /> DETERMINISTIC LOCKSTEP ENGINE
            </div>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.45rem", margin: 0 }}>
              Real Electrical Physics Coupled to Embedded C++ Firmware
            </h2>
          </div>
          <a
            href={buildLabUrl({ user: currentUser })}
              onClick={(e) => {
                e.preventDefault();
                launchLaboratory();
              }}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
            style={{ padding: "10px 16px", fontSize: "0.86rem" }}
          >
            <span>Launch Live Simulator</span>
            <ExternalLink size={15} />
          </a>
        </div>

        <div className="tech-kpi-strip">
          <div className="tech-kpi-box">
            <div className="tech-kpi-val">{COMPONENTS_LIBRARY.length}</div>
            <div className="tech-kpi-lbl">Calibrated Hardware Parts</div>
          </div>
          <div className="tech-kpi-box">
            <div className="tech-kpi-val">10 µs</div>
            <div className="tech-kpi-lbl">Multi-MCU Lockstep Quantum</div>
          </div>
          <div className="tech-kpi-box">
            <div className="tech-kpi-val">5,000+</div>
            <div className="tech-kpi-lbl">Virtual HIL Fault Checks</div>
          </div>
          <div className="tech-kpi-box">
            <div className="tech-kpi-val">Warm UIC</div>
            <div className="tech-kpi-lbl">Transient SPICE Continuity</div>
          </div>
        </div>
      </section>

      {/* Interactive 4-Stage Co-Simulation Pipeline */}
      <h2 className="section-title">Interactive Co-Simulation Pipeline</h2>
      <p className="section-sub">
        Click any stage below to inspect how electrical signals and firmware instructions flow through the engine.
      </p>

      <div className="tech-pipeline-grid">
        {PIPELINE_STAGES.map((stage, idx) => (
          <button
            key={stage.id}
            type="button"
            className={"tech-stage-btn " + (activeStageIdx === idx ? "active" : "")}
            onClick={() => setActiveStageIdx(idx)}
          >
            <div className="tech-stage-num">
              <span>{stage.num}</span>
              <ArrowRight size={13} />
            </div>
            <h4>{stage.title}</h4>
            <p>{stage.short}</p>
          </button>
        ))}
      </div>

      <div className="tech-stage-inspector">
        <div>
          <div className="eyebrow">
            <Gauge size={14} /> {activeStage.num} DEEP DIVE
          </div>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.22rem", margin: "0 0 8px" }}>
            {activeStage.title}
          </h3>
          <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.92rem", lineHeight: 1.65 }}>
            {activeStage.deepDive}
          </p>
        </div>
        <div className="tech-stage-metrics">
          {activeStage.metrics.map((m) => (
            <div key={m.label} className="tech-metric-row">
              <span>{m.label}</span>
              <strong>{m.value}</strong>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Live Engine Workbench */}
      <h2 className="section-title">Interactive Engine Workbench</h2>
      <p className="section-sub">
        Test MGIXLAB&apos;s three signature technologies directly in your browser: live SPICE PWM/RC waveforms,
        Code-to-Circuit synthesis, and Virtual HIL fault injection.
      </p>

      <div className="tech-workbench">
        <div className="tech-wb-header">
          <div className="tech-wb-tabs" role="tablist">
            <button
              type="button"
              className={"tech-wb-tab " + (wbTab === "spice" ? "active" : "")}
              onClick={() => setWbTab("spice")}
            >
              <Waves size={15} /> Transient SPICE Oscilloscope
            </button>
            <button
              type="button"
              className={"tech-wb-tab " + (wbTab === "code" ? "active" : "")}
              onClick={() => setWbTab("code")}
            >
              <Code2 size={15} /> Code-to-Circuit Synthesizer
            </button>
            <button
              type="button"
              className={"tech-wb-tab " + (wbTab === "hil" ? "active" : "")}
              onClick={() => setWbTab("hil")}
            >
              <ShieldAlert size={15} /> Virtual HIL Fault Matrix
            </button>
          </div>

          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--ok)" }}>
            ● ENGINE STATUS: CONVERGED (1.00×)
          </span>
        </div>

        <div className="tech-wb-body">
          {wbTab === "spice" && (
            <div className="tech-sim-layout">
              <div className="tech-sim-controls">
                <div className="eyebrow" style={{ marginBottom: 0 }}>
                  LIVE CIRCUIT PARAMETERS
                </div>
                <div className="tech-slider-group">
                  <label>
                    MCU PWM Duty Cycle <span>{dutyCycle}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={dutyCycle}
                    onChange={(e) => setDutyCycle(Number(e.target.value))}
                  />
                </div>

                <div className="tech-slider-group">
                  <label>
                    RC Filter Time Constant (τ) <span>{rcTauMs.toFixed(1)} ms</span>
                  </label>
                  <input
                    type="range"
                    min="0.4"
                    max="8.0"
                    step="0.2"
                    value={rcTauMs}
                    onChange={(e) => setRcTauMs(Number(e.target.value))}
                  />
                </div>

                <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-muted)", lineHeight: 1.55 }}>
                  Adjusting <strong style={{ color: "var(--text)" }}>Duty Cycle</strong> or{" "}
                  <strong style={{ color: "var(--text)" }}>RC τ</strong> updates the coupled digital PWM gate
                  trace (amber) and solved analog capacitor voltage (cyan) in real time.
                </p>
              </div>

              <div className="tech-scope-box">
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "#94a3b8", marginBottom: "8px" }}>
                  <span>CH1: MCU D9 PWM (5.0V) // CH2: ANALOG V_OUT</span>
                  <span>500 Hz // 2.0 ms/div</span>
                </div>

                <svg viewBox="0 0 560 165" style={{ width: "100%", height: "185px", display: "block" }}>
                  <line x1="0" y1="24" x2="560" y2="24" stroke="#1e293b" strokeDasharray="3 3" />
                  <line x1="0" y1="81" x2="560" y2="81" stroke="#1e293b" strokeDasharray="3 3" />
                  <line x1="0" y1="138" x2="560" y2="138" stroke="#1e293b" strokeDasharray="3 3" />

                  <polyline
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeOpacity="0.88"
                    points={scopePaths.pwmPolyline}
                  />
                  <polyline
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.8"
                    points={scopePaths.analogPolyline}
                  />
                </svg>

                <div className="tech-scope-readouts">
                  <div className="tech-scope-pill">
                    <small>Mean Analog V_out</small>
                    <strong>{scopePaths.avgVolts} V</strong>
                  </div>
                  <div className="tech-scope-pill">
                    <small>Peak-to-Peak Ripple</small>
                    <strong>{scopePaths.rippleMv} mV</strong>
                  </div>
                  <div className="tech-scope-pill">
                    <small>Load Current (47 Ω)</small>
                    <strong>{scopePaths.loadCurrentMa} mA</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {wbTab === "code" && (
            <div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
                {CODE_SYNTH_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={presetIdx === idx ? "btn-primary" : "btn-secondary"}
                    style={{ padding: "7px 13px", fontSize: "0.82rem" }}
                    onClick={() => setPresetIdx(idx)}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>

              <div className="grid-2">
                <div>
                  <div className="eyebrow">
                    SOURCE FIRMWARE ({activePreset.mcu})
                  </div>
                  <pre className="tech-code-pre">{activePreset.code}</pre>
                </div>

                <div>
                  <div className="eyebrow">
                    SYNTHESIZED ELECTRICAL NETLIST ({activePreset.nets.length} NETS)
                  </div>
                  <div className="tech-netlist-list">
                    {activePreset.nets.map((n) => (
                      <div key={n.net} className="tech-net-row">
                        <div>
                          <div style={{ color: "var(--accent)", fontWeight: 700 }}>{n.net}</div>
                          <div style={{ color: "var(--text-muted)", fontSize: "0.74rem" }}>
                            {n.from} → {n.to}
                          </div>
                        </div>
                        <span style={{ color: "var(--ok)", fontWeight: 600 }}>{n.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {wbTab === "hil" && (
            <div className="tech-hil-grid">
              <div>
                <div className="eyebrow">SELECT FAULT SCENARIO</div>
                {HIL_FAULT_CASES.map((hc, idx) => (
                  <button
                    key={hc.id}
                    type="button"
                    className={"tech-hil-btn " + (hilIdx === idx ? "active" : "")}
                    onClick={() => setHilIdx(idx)}
                  >
                    {hc.title}
                  </button>
                ))}
              </div>

              <div className="surface-card" style={{ background: "var(--bg)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
                  <span className="tech-badge">{activeHil.severity}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--ok)", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    <CheckCircle2 size={14} /> HIL HARNESS ACTIVE
                  </span>
                </div>
                <h3 style={{ marginTop: 0 }}>{activeHil.title}</h3>
                <p style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
                  <strong style={{ color: "var(--text)" }}>Injected Fault:</strong> {activeHil.injectedFault}
                </p>
                <p style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
                  <strong style={{ color: "var(--text)" }}>Transient SPICE Observation:</strong>{" "}
                  {activeHil.observedBehavior}
                </p>
                <div
                  style={{
                    marginTop: "12px",
                    padding: "10px 12px",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--bg-subtle)",
                    border: "1px solid var(--accent-border)",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.78rem",
                    color: "var(--accent)",
                  }}
                >
                  {activeHil.assertion}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* All 6 Platform Subsystems (No filter bar needed for 6 cards) */}
      <h2 className="section-title">Complete Platform Subsystems ({TECHNOLOGY_FEATURES.length})</h2>
      <p className="section-sub">
        The six integrated layers powering every simulation session in MGIXLAB.
      </p>

      <div className="grid-2">
        {TECHNOLOGY_FEATURES.map((feat, idx) => (
          <article key={feat.id} className="tech-card">
            <div className="tech-card-head">
              <span className="tech-badge">{feat.category}</span>
              <span className="tech-card-index">SYS-{String(idx + 1).padStart(2, "0")}</span>
            </div>
            <h3>{feat.title}</h3>
            <p>{feat.summary}</p>
            <ul>
              {feat.capabilities.map((cap, cIdx) => (
                <li key={cIdx}>{cap}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}

/* Exact MGIXLAB Port-Calibrated Interactive Hardware Diagram with Smaller Blue Dots & Instant Hover Tooltip */
function CalibratedComponentDiagram({ comp, hoveredPinId, setHoveredPinId }) {
  const { width, height, trim, image, name, pins } = comp;

  const minDim = Math.max(24, Math.min(width, height));
  const dotR = Math.max(0.95, Math.min(2.1, minDim * 0.011));
  const hoverDotR = dotR * 1.55;
  const hitR = Math.max(4.2, dotR * 3.5);
  const strokeW = Math.max(0.35, dotR * 0.34);

  const hoveredPin = useMemo(
    () => (hoveredPinId ? pins.find((p) => p.id === hoveredPinId) || null : null),
    [hoveredPinId, pins]
  );

  const tooltipMetrics = useMemo(() => {
    if (!hoveredPin) return null;
    const scale = Math.max(width, height) / 360;
    const fontSizeTitle = Math.max(6.2, 10.2 * scale);
    const fontSizeSub = Math.max(5.2, 8.5 * scale);
    const titleText = hoveredPin.name;
    const subText = hoveredPin.purpose;
    const maxChars = Math.max(titleText.length * 1.15, subText.length);
    const boxW = Math.max(74 * scale, maxChars * fontSizeSub * 0.62 + 16 * scale);
    const boxH = 27 * scale;
    const pad = 5 * scale;
    const placeBelow = hoveredPin.y < boxH + pad + hoverDotR * 2;
    const rawCenterX = hoveredPin.x;
    const clampedX = Math.max(boxW / 2 - width * 0.06, Math.min(width - boxW / 2 + width * 0.06, rawCenterX));
    const boxY = placeBelow
      ? hoveredPin.y + hoverDotR + pad
      : hoveredPin.y - hoverDotR - pad - boxH;

    return {
      fontSizeTitle,
      fontSizeSub,
      titleText,
      subText,
      boxW,
      boxH,
      boxX: clampedX - boxW / 2,
      boxY,
      textX: clampedX,
      titleY: boxY + boxH * 0.42,
      subY: boxY + boxH * 0.80,
      rx: 4 * scale,
      strokeW: Math.max(0.55, 1.0 * scale),
    };
  }, [hoveredPin, width, height, hoverDotR]);

  const padX = width * 0.08;
  const padY = height * 0.14;

  return (
    <div className="comp-svg-frame" onMouseLeave={() => setHoveredPinId(null)}>
      <svg
        className="comp-calibrated-svg"
        viewBox={`${-padX} ${-padY} ${width + padX * 2} ${height + padY * 2}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`${name} calibrated pinout diagram`}
      >
        {trim ? (
          <svg
            x={0}
            y={0}
            width={width}
            height={height}
            viewBox={`${trim.x} ${trim.y} ${trim.w} ${trim.h}`}
            preserveAspectRatio="none"
            pointerEvents="none"
          >
            <image href={image} x={0} y={0} width={trim.imgW} height={trim.imgH} />
          </svg>
        ) : (
          <image
            href={image}
            x={0}
            y={0}
            width={width}
            height={height}
            preserveAspectRatio="none"
            pointerEvents="none"
          />
        )}

        {pins.map((pin) => {
          const isHovered = hoveredPinId === pin.id;
          return (
            <g
              key={pin.id}
              transform={`translate(${pin.x}, ${pin.y})`}
              className={"mgix-pin-group" + (isHovered ? " is-hovered" : "")}
              onMouseEnter={() => setHoveredPinId(pin.id)}
              onMouseLeave={() => setHoveredPinId(null)}
            >
              <circle r={hitR} fill="transparent" />
              {isHovered && <circle r={hoverDotR * 1.65} className="mgix-pin-halo" />}
              <circle
                r={isHovered ? hoverDotR : dotR}
                className="mgix-pin-dot"
                strokeWidth={strokeW}
              />
            </g>
          );
        })}

        {hoveredPin && tooltipMetrics && (
          <g pointerEvents="none">
            <rect
              x={tooltipMetrics.boxX}
              y={tooltipMetrics.boxY}
              width={tooltipMetrics.boxW}
              height={tooltipMetrics.boxH}
              rx={tooltipMetrics.rx}
              fill="#090e1a"
              stroke="#38bdf8"
              strokeWidth={tooltipMetrics.strokeW}
            />
            <text
              x={tooltipMetrics.textX}
              y={tooltipMetrics.titleY}
              textAnchor="middle"
              fill="#38bdf8"
              fontSize={tooltipMetrics.fontSizeTitle}
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              {tooltipMetrics.titleText}
            </text>
            <text
              x={tooltipMetrics.textX}
              y={tooltipMetrics.subY}
              textAnchor="middle"
              fill="#f1f5f9"
              fontSize={tooltipMetrics.fontSizeSub}
              fontFamily="Inter, sans-serif"
              fontWeight="500"
            >
              {tooltipMetrics.subText}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

export function ComponentsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [activeCompId, setActiveCompId] = useState(null);
  const [hoveredPinId, setHoveredPinId] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const gridTopRef = useRef(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(COMPONENTS_LIBRARY.map((c) => c.category)));
    return [
      { name: "All", count: COMPONENTS_LIBRARY.length },
      ...unique.map((name) => ({
        name,
        count: COMPONENTS_LIBRARY.filter((c) => c.category === name).length,
      })),
    ];
  }, []);

  const filteredComponents = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = COMPONENTS_LIBRARY.filter((c) => {
      const matchesCat = category === "All" || c.category === category;
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.howItWorks.toLowerCase().includes(q) ||
        c.pins.some(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.purpose.toLowerCase().includes(q)
        );
      return matchesCat && matchesQuery;
    });

    if (sortBy === "az") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "pins-desc") {
      return [...list].sort((a, b) => b.pinCount - a.pinCount || a.name.localeCompare(b.name));
    }
    return list;
  }, [query, category, sortBy]);

  const activeIndex = useMemo(
    () => (activeCompId ? filteredComponents.findIndex((c) => c.id === activeCompId) : -1),
    [activeCompId, filteredComponents]
  );
  const activeComp = activeIndex >= 0 ? filteredComponents[activeIndex] : null;

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 380);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!activeComp) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setActiveCompId(null);
        setHoveredPinId(null);
      } else if (e.key === "ArrowRight" && activeIndex < filteredComponents.length - 1) {
        setHoveredPinId(null);
        setActiveCompId(filteredComponents[activeIndex + 1].id);
      } else if (e.key === "ArrowLeft" && activeIndex > 0) {
        setHoveredPinId(null);
        setActiveCompId(filteredComponents[activeIndex - 1].id);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [activeComp, activeIndex, filteredComponents]);

  const handleCategorySelect = (catName) => {
    setCategory(catName);
    if (gridTopRef.current) {
      const rect = gridTopRef.current.getBoundingClientRect();
      if (rect.top < 110) {
        gridTopRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const openComponentCard = (comp) => {
    setHoveredPinId(null);
    setActiveCompId(comp.id);
  };

  return (
    <div>
      <div className="page-header">
        <div className="eyebrow">
          <Microchip size={14} /> CALIBRATED HARDWARE &amp; IC LIBRARY ({COMPONENTS_LIBRARY.length} COMPONENTS)
        </div>
        <h1>Components &amp; Calibrated Pinouts</h1>
        <p>
          Browse all {COMPONENTS_LIBRARY.length} port-calibrated MGIXLAB hardware components. Click any component
          card to inspect its full-size diagram, move your cursor over any blue pin dot for its instant label and
          purpose, and read detailed circuit integration guides.
        </p>
      </div>

      {/* Sticky Component Navigation & Search Bar */}
      <div className="comp-sticky-nav">
        <div className="comp-search-row">
          <div className="comp-search">
            <Search size={17} />
            <input
              type="text"
              placeholder={`Search ${COMPONENTS_LIBRARY.length} components by name, ID, or pin label (e.g., Mega, SDA, TRIG, GATE, 74HC595)...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="comp-clear-btn"
                onClick={() => setQuery("")}
              >
                Clear
              </button>
            )}
          </div>

          <select
            aria-label="Sort components"
            className="comp-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="featured">Sort: Default Order</option>
            <option value="az">Sort: A → Z</option>
            <option value="pins-desc">Sort: Most Pins First</option>
          </select>

          <span style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
            Showing <strong>{filteredComponents.length}</strong> of <strong>{COMPONENTS_LIBRARY.length}</strong>
          </span>
        </div>

        <div className="comp-category-pills" role="tablist" aria-label="Component Categories">
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className={"cat-pill " + (category === cat.name ? "active" : "")}
              onClick={() => handleCategorySelect(cat.name)}
            >
              {cat.name}
              <span>({cat.count})</span>
            </button>
          ))}
        </div>
      </div>

      <div ref={gridTopRef} style={{ scrollMarginTop: "185px" }} />

      {filteredComponents.length > 0 ? (
        <div className="comp-gallery-grid">
          {filteredComponents.map((comp) => (
            <button
              key={comp.id}
              type="button"
              className="comp-card"
              onClick={() => openComponentCard(comp)}
            >
              <div className="comp-card-media">
                <span className="comp-card-cat">{comp.category}</span>
                <span className="comp-card-pins-badge">{comp.pinCount} PINS</span>
                <img src={comp.image} alt={comp.name} loading="lazy" />
              </div>

              <div className="comp-card-body">
                <h3>{comp.name}</h3>
                <p>{comp.howItWorks}</p>
                <div className="comp-card-footer">
                  <span className="comp-card-supply">
                    {comp.breadboardMountable ? "Breadboard Ready" : "Module / Board"}
                  </span>
                  <span className="comp-card-cta">
                    Inspect Pinout <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="surface-card" style={{ textAlign: "center", padding: "36px 24px" }}>
          <p style={{ margin: "0 0 12px", color: "var(--text-muted)" }}>
            No components match your current search or category filter.
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
          >
            Reset Filters
          </button>
        </div>
      )}

      {showScrollTop && (
        <button
          type="button"
          className="scroll-top-fab"
          aria-label="Scroll back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <ArrowUp size={15} /> Top
        </button>
      )}

      {/* Viewport-Centered Component Datasheet Card via createPortal(document.body) */}
      {activeComp &&
        createPortal(
          <div
            className="comp-modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="comp-modal-title"
            onClick={() => {
              setActiveCompId(null);
              setHoveredPinId(null);
            }}
          >
            <div className="comp-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="comp-modal-header">
                <div>
                  <div className="eyebrow">{activeComp.category}</div>
                  <h2 id="comp-modal-title">{activeComp.name}</h2>
                  <div className="comp-modal-specs">
                    <span className="spec-chip">
                      Calibrated Pins: <strong>{activeComp.pinCount}</strong>
                    </span>
                    <span className="spec-chip">
                      Mounting:{" "}
                      <strong>
                        {activeComp.breadboardMountable ? "Breadboard / Through-Hole" : "Standalone / Header Board"}
                      </strong>
                    </span>
                    <span className="spec-chip">
                      Card:{" "}
                      <strong>
                        {activeIndex + 1} / {filteredComponents.length}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="comp-modal-nav-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    title="Previous component (Left Arrow)"
                    aria-label="Previous component"
                    disabled={activeIndex <= 0}
                    style={{ opacity: activeIndex <= 0 ? 0.4 : 1 }}
                    onClick={() => {
                      if (activeIndex > 0) {
                        setHoveredPinId(null);
                        setActiveCompId(filteredComponents[activeIndex - 1].id);
                      }
                    }}
                  >
                    <ArrowLeft size={17} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    title="Next component (Right Arrow)"
                    aria-label="Next component"
                    disabled={activeIndex >= filteredComponents.length - 1}
                    style={{ opacity: activeIndex >= filteredComponents.length - 1 ? 0.4 : 1 }}
                    onClick={() => {
                      if (activeIndex < filteredComponents.length - 1) {
                        setHoveredPinId(null);
                        setActiveCompId(filteredComponents[activeIndex + 1].id);
                      }
                    }}
                  >
                    <ArrowRight size={17} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Close component datasheet"
                    onClick={() => {
                      setActiveCompId(null);
                      setHoveredPinId(null);
                    }}
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="comp-modal-body">
                {/* Large Calibrated Diagram with Smaller Blue Pin Dots & Cursor Hover Tooltip */}
                <div className="comp-canvas-stage">
                  <div className="comp-canvas-topbar">
                    <span>Hover Cursor Over Any Blue Pin Dot to Inspect Label &amp; Purpose</span>
                    <span>All {activeComp.pinCount} Pins Mapped</span>
                  </div>

                  <CalibratedComponentDiagram
                    comp={activeComp}
                    hoveredPinId={hoveredPinId}
                    setHoveredPinId={setHoveredPinId}
                  />
                </div>

                {/* Deep Component Explanations */}
                <div className="comp-explain-grid">
                  <div className="comp-explain-box">
                    <h4>How It Works</h4>
                    <p>{activeComp.howItWorks}</p>
                  </div>
                  <div className="comp-explain-box">
                    <h4>Wiring &amp; Circuit Integration</h4>
                    <p>{activeComp.wiringGuide}</p>
                  </div>
                  <div className="comp-explain-box">
                    <h4>Key Applications</h4>
                    <p>{activeComp.applications}</p>
                  </div>
                </div>

                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.05rem", margin: "0 0 10px" }}>
                  Complete Pin Reference ({activeComp.pinCount} Pins)
                </h3>
                <div
                  className="pin-ref-table-wrap"
                  onMouseLeave={() => setHoveredPinId(null)}
                >
                  <table className="pin-ref-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Pin Label</th>
                        <th>Purpose</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeComp.pins.map((pin, idx) => (
                        <tr
                          key={pin.id}
                          className={hoveredPinId === pin.id ? "row-active" : ""}
                          onMouseEnter={() => setHoveredPinId(pin.id)}
                          onMouseLeave={() => setHoveredPinId(null)}
                        >
                          <td style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>{idx + 1}</td>
                          <td style={{ fontFamily: "var(--font-mono)", color: "var(--accent)", fontWeight: 600 }}>
                            {pin.name}
                          </td>
                          <td style={{ color: "var(--text-muted)" }}>{pin.purpose}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
