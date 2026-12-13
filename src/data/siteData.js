import componentsCatalog from "./componentsCatalog.json";

export const MGIXLAB_LAB_URL =
  import.meta.env.VITE_SIM_URL ||
  (typeof window !== "undefined" && window.location.port === "8000"
    ? "/app"
    : typeof window !== "undefined"
    ? `http://${window.location.hostname}:8000`
    : "http://localhost:5175");

export const GITHUB_PROFILE_URL = "https://github.com/";

export const IDEA_JOURNEY = [
  {
    phase: "01",
    title: "The Fragmentation Problem",
    summary:
      "Hardware learners and embedded engineers routinely switch between disconnected tools: one tool for analog SPICE circuits, another for single-board microcontroller sketches, and physical hardware just to test basic peripheral timing.",
    detail:
      "When an I2C sensor stalls, a PWM motor driver sags the 5V rail, or two microcontrollers exchange UART frames, isolated simulators fail to show the true coupled electrical and firmware behavior.",
  },
  {
    phase: "02",
    title: "Unifying Transient SPICE & Multi-MCU Execution",
    summary:
      "MGIXLAB began with a core architectural goal: step nonlinear analog circuit solving and multiple microcontroller firmware runtimes together on a single deterministic clock.",
    detail:
      "By caching warm operating points and synchronizing GPIO, ADC, PWM, UART, and I2C states on every timestep, complex 40+ component circuits execute smoothly at 1.00x real-time speed inside a standard browser.",
  },
  {
    phase: "03",
    title: "From Firmware Code to Automated HIL Verification",
    summary:
      "The platform evolved beyond manual breadboard wiring to include Code-to-Circuit synthesis and a 5,000+ vector Virtual Hardware-in-the-Loop (HIL) testbench.",
    detail:
      "Engineers can write C++ firmware, inspect synthesized pin connections, inject brown-out or stall faults, and verify hardware resilience before ordering a single PCB.",
  },
];

export const TECHNOLOGY_FEATURES = [
  {
    id: "breadboard",
    category: "Workspace",
    title: "Interactive 2D Breadboard & Schematic Canvas",
    summary: "Construct circuits visually with snap-to-pin routing, color-coded nets, and live interactive actuators.",
    capabilities: [
      "Drag-and-drop placement across 153+ verified electronic components with automatic netlist generation.",
      "Color-coded wire routing with ground, power rail, and signal continuity verification.",
      "Interactive runtime controls including pushbuttons, DIP switches, potentiometers, and tiltable IMU sensors.",
    ],
  },
  {
    id: "spice",
    category: "Solver Core",
    title: "Nonlinear Transient SPICE Engine",
    summary: "Accurate analog circuit simulation powered by ngspice with warm operating-point state caching.",
    capabilities: [
      "Solves node voltages, branch currents, op-amp slewing, RC time constants, and semiconductor switching.",
      "Warm UIC initial-condition reuse eliminates convergence stalls during continuous interactive tuning.",
      "Maintains deterministic 1.00x real-time cadence across multi-stage mixed-signal designs.",
    ],
  },
  {
    id: "multimcu",
    category: "Embedded Runtime",
    title: "Lockstep Multi-Microcontroller Co-Simulation",
    summary: "Run multiple Arduino Mega 2560 and ESP32 microcontrollers simultaneously in the same circuit.",
    capabilities: [
      "Simulates inter-MCU communication over UART serial, I2C master/slave buses, and shared GPIO triggers.",
      "Supports hardware timers, 8-bit/12-bit PWM generation, analog-to-digital conversion, and external interrupts.",
      "Per-MCU firmware editor and live multi-channel 9600/115200-baud UART Serial Monitor.",
    ],
  },
  {
    id: "code2circuit",
    category: "Synthesis",
    title: "Code-to-Circuit Firmware Synthesis",
    summary: "Translate embedded C++ pin declarations and peripheral calls directly into wired circuit topologies.",
    capabilities: [
      "Parses pinMode, digitalWrite, analogWrite, and Wire/SPI initializations to infer required hardware connections.",
      "Automatically inserts appropriate current-limiting resistors, pull-up networks, and power rails.",
      "Accelerates rapid prototyping from firmware logic straight to testable breadboard schematics.",
    ],
  },
  {
    id: "hil",
    category: "Verification",
    title: "Virtual Hardware-in-the-Loop (HIL) Testbench",
    summary: "Automated fault injection and assertion testing across 5,000+ validation scenarios.",
    capabilities: [
      "Injects supply rail brown-outs, motor stall over-currents, open feedback loops, and bus contention.",
      "Evaluates timing assertions, watchdog reset recovery, and output voltage bounds automatically.",
      "Generates structured pass/fail diagnostic reports for regression testing firmware updates.",
    ],
  },
  {
    id: "probing",
    category: "Diagnostics",
    title: "Per-Pin Electrical Inspection & Telemetry",
    summary: "Inspect real-time voltage, current, and logic state on any pin or net without halting execution.",
    capabilities: [
      "Click any placed component to read instantaneous pin voltages, branch currents, and power dissipation.",
      "Stream transient telemetry through a 15-frame jitter-resilient pipeline with automatic session recovery.",
      "Export circuit netlists, firmware projects, and verification logs for team review.",
    ],
  },
];

export const COMPONENTS_LIBRARY = componentsCatalog;

export const USER_GUIDE_SECTIONS = [
  {
    id: "getting-started",
    title: "1. Navigating the Portal & Launching the Laboratory",
    summary: "How the informational portal connects to the interactive MGIXLAB simulation laboratory.",
    steps: [
      "Use the left navigation sidebar to explore Overview, Idea, Technology, Components, User Guide, Settings, About, and Info.",
      "Open the Overview page and click Open MGIXLab Laboratory to enter the full 2D breadboard, multi-MCU, and Virtual HIL workspace.",
      "Use Ctrl+K (or Cmd+K on macOS) at any time to open the quick-jump command palette across all portal sections.",
    ],
  },
  {
    id: "building-circuits",
    title: "2. Wiring Circuits on the 2D Breadboard",
    summary: "Best practices for placing components, routing nets, and establishing clean power rails.",
    steps: [
      "Select components from the 153+ part drawer in the laboratory and place them onto the 2D breadboard or schematic grid.",
      "Click any component pin to start a wire net and click the destination pin; color-coded nets help distinguish VCC, GND, PWM, and I2C buses.",
      "Ensure every microcontroller, sensor, and external power supply shares a common GND net reference before starting a transient run.",
    ],
  },
  {
    id: "multi-mcu-firmware",
    title: "3. Multi-MCU Firmware & Serial Monitoring",
    summary: "Running synchronized Arduino Mega 2560 and ESP32 nodes with live UART output.",
    steps: [
      "Select any placed microcontroller in the laboratory to open its dedicated C++ firmware editor.",
      "Write standard setup() and loop() firmware using GPIO, analogWrite(), analogRead(), Serial, or Wire (I2C) APIs.",
      "Start the simulation to observe synchronized multi-MCU execution and inspect real-time UART messages in the Serial Monitor.",
    ],
  },
  {
    id: "pin-probing-hil",
    title: "4. Pin Probing & Virtual HIL Verification",
    summary: "Inspecting live electrical values and running automated fault assertions.",
    steps: [
      "Click any component during an active simulation run to inspect instantaneous per-pin voltages and branch currents.",
      "Open the Virtual HIL panel to execute automated fault sweeps (supply sags, stall currents, I2C pull-up checks) across 5,000+ test vectors.",
      "Review pass/fail assertion diagnostics and refine resistor values or firmware debouncing/watchdog logic accordingly.",
    ],
  },
];

export const INFO_DATA = {
  release: "v2.6.0 — Unified Portal & Co-Simulation Release",
  architectureSummary:
    "MGIXLAB separates its lightweight React documentation & component portal from the high-throughput FastAPI + ngspice + Multi-MCU simulation laboratory so documentation browsing stays instantaneous while heavy transient simulations run in isolated per-session sandboxes.",
  requirements: [
    { label: "Supported Browsers", value: "Chrome 115+, Edge 115+, Firefox 118+, Safari 17+ (WebGL / Canvas2D enabled)" },
    { label: "Recommended Viewport", value: "1280 × 800 or wider desktop/laptop display (responsive mobile navigation supported)" },
    { label: "Simulation Backend", value: "Python FastAPI + ngspice transient solver + deterministic Multi-MCU runtime" },
    { label: "Component Library", value: `${componentsCatalog.length} verified analog, digital, sensor, actuator, and microcontroller models` },
  ],
  credits: [
    { name: "ngspice", role: "Mixed-level / mixed-signal circuit simulator core for nonlinear transient analysis" },
    { name: "React & Vite", role: "Modular frontend architecture and optimized static asset bundling" },
    { name: "Lucide Icons", role: "Clean geometric iconography across navigation and technical documentation" },
  ],
  faqs: [
    {
      q: "Where do I open the MGIXLAB simulation laboratory?",
      a: "The redirecting link to the MGIXLab Laboratory is located exclusively on the Overview page.",
    },
    {
      q: "Why does Settings only control portal appearance and behavior?",
      a: "The MGIXLab Laboratory maintains its own dedicated simulation settings inside the workbench. Portal Settings strictly govern theme, typography, layout density, accessibility, and navigation preferences.",
    },
    {
      q: "How do I inspect the pinout and explanation for a component?",
      a: "Open the Components section and click any component card to launch its interactive Pinout & Datasheet Card with labeled pins and full electrical documentation.",
    },
  ],
};
