import React, { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Info,
  KeyRound,
  Layers,
  Lock,
  LogIn,
  LogOut,
  RotateCcw,
  Server,
  Settings,
  Shield,
  Sparkles,
  User,
  UserCheck,
  UserPlus,
  Workflow,
} from "lucide-react";
import { GITHUB_PROFILE_URL } from "../data/siteData.js";

export function UserGuidePage() {
  const [copiedBlink, setCopiedBlink] = useState(false);
  const [activeWalkIdx, setActiveWalkIdx] = useState(0);

  const blinkDslSnippet = `// 1. Declare Components (Alias = ModelType)
UNO  = ArduinoUno
R1   = Resistor(resistance=220)
LED1 = LED

// 2. Wire Component Pins (Source.pin -> Target.pin [color])
UNO.D13      -> R1.1         [yellow]
R1.2         -> LED1.anode   [green]
LED1.cathode -> UNO.GND      [black]

// 3. Embed Arduino C++ Firmware
sketch {
  int ticks = 0;
  bool ledOn = false;

  void setup() {
    pinMode(13, OUTPUT);
  }

  void loop() {
    ticks = ticks + 1;
    if (ticks >= 6) {        // Toggle every 6 x 25ms = 150ms
      ticks = 0;
      ledOn = !ledOn;
      digitalWrite(13, ledOn ? HIGH : LOW);
    }
    delay(25);
  }
}`;

  const walkthroughSteps = [
    {
      code: "UNO = ArduinoUno",
      title: "Step 1 — Instantiate the Microcontroller",
      desc: "Creates an Arduino Uno R3 instance named UNO on the canvas. You can give any component a short alias (like UNO, R1, LED1, or BTN1) to reference its pins later.",
    },
    {
      code: "R1 = Resistor(resistance=220)   |   LED1 = LED",
      title: "Step 2 — Add Passive & Semiconductor Parts",
      desc: "Declares a 220 Ω resistor (R1) and a standard LED (LED1). Optional parameters go inside parentheses in base SI units—ohms for resistance, farads for capacitance, and volts for DC supplies.",
    },
    {
      code: "UNO.D13 -> R1.1 [yellow]   |   R1.2 -> LED1.anode [green]",
      title: "Step 3 — Route Signal Wires with Pin Dot Syntax",
      desc: "Connects Arduino digital pin D13 to terminal 1 of R1 using a yellow wire, then routes terminal 2 of R1 into LED1's positive leg (anode) with a green wire.",
    },
    {
      code: "LED1.cathode -> UNO.GND [black]",
      title: "Step 4 — Close the Ground Return Path",
      desc: "Connects LED1's negative leg (cathode) back to UNO.GND with a black ground wire. Every SPICE circuit needs a closed current loop to a common GND node.",
    },
    {
      code: "sketch { void setup() { ... } void loop() { ... } }",
      title: "Step 5 — Attach Embedded C++ Firmware",
      desc: "Everything inside sketch { ... } compiles directly into the UNO microcontroller. When digitalWrite(13, HIGH) executes, the SPICE solver drives D13 to 5.0 V, pushing ~13.6 mA through R1 and lighting LED1.",
    },
  ];

  const handleCopyBlink = () => {
    navigator.clipboard?.writeText(blinkDslSnippet);
    setCopiedBlink(true);
    setTimeout(() => setCopiedBlink(false), 1800);
  };

  return (
    <div>
      <div className="page-header">
        <div className="eyebrow">
          <BookOpen size={14} /> HANDS-ON DOCUMENTATION &amp; DSL SYNTAX
        </div>
        <h1>MGIXLAB User Guide</h1>
        <p>
          Everything you need to build circuits visually, write Code-to-Circuit netlists with embedded C++
          sketches, and run deterministic Multi-MCU + SPICE simulations.
        </p>
      </div>

      {/* Quick-Jump Section Pills */}
      <div className="ug-jump-bar">
        <a href="#ug-workflow" className="ug-jump-pill">1. 4-Step Lab Workflow</a>
        <a href="#ug-dsl-mechanism" className="ug-jump-pill">2. How Code-to-Circuit Works</a>
        <a href="#ug-blink-example" className="ug-jump-pill">3. Arduino Uno Blink Walkthrough</a>
        <a href="#ug-syntax-table" className="ug-jump-pill">4. DSL Syntax Cheat Sheet</a>
      </div>

      {/* Section 1: 4-Step Visual Lab Workflow */}
      <h2 id="ug-workflow" className="section-title" style={{ scrollMarginTop: "90px" }}>
        1. Core Laboratory Workflow
      </h2>
      <p className="section-sub">
        From blank breadboard to verified transient waveforms in four straightforward steps.
      </p>

      <div className="ug-workflow-grid">
        <div className="ug-step-card">
          <div className="ug-step-num">01</div>
          <h4>Place &amp; Inspect Parts</h4>
          <p>
            Drag microcontrollers, ICs, sensors, or passives from the component drawer onto the canvas. Hover any
            pin dot to verify its exact electrical port name.
          </p>
        </div>

        <div className="ug-step-card">
          <div className="ug-step-num">02</div>
          <h4>Route Nets &amp; Power</h4>
          <p>
            Click any component pin or breadboard hole to draw color-coded jumper wires. Always tie external
            modules and supplies to a shared <strong style={{ color: "var(--text)" }}>GND</strong> reference.
          </p>
        </div>

        <div className="ug-step-card">
          <div className="ug-step-num">03</div>
          <h4>Write Firmware or DSL</h4>
          <p>
            Open the firmware editor to write standard Arduino C++, or paste a{" "}
            <strong style={{ color: "var(--text)" }}>Code-to-Circuit</strong> script to auto-generate parts,
            wires, and code in one click.
          </p>
        </div>

        <div className="ug-step-card">
          <div className="ug-step-num">04</div>
          <h4>Run Lockstep Simulation</h4>
          <p>
            Press <strong style={{ color: "var(--text)" }}>Run</strong> to execute firmware and transient SPICE
            together. Toggle buttons, tune pots live, and inspect per-pin voltages.
          </p>
        </div>
      </div>

      {/* Section 2: How Code-to-Circuit Mechanism Works */}
      <div id="ug-dsl-mechanism" className="ug-dsl-banner" style={{ scrollMarginTop: "90px" }}>
        <div className="eyebrow">
          <Code2 size={14} /> CODE-TO-CIRCUIT SYNTHESIS ENGINE
        </div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", margin: "0 0 8px" }}>
          How the Code-to-Circuit Mechanism Works
        </h2>
        <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.94rem", maxWidth: "74ch" }}>
          Instead of manually dragging dozens of components and wires, MGIXLAB includes a declarative hardware
          description syntax paired with an embedded C++ <code style={{ color: "var(--accent)" }}>sketch &#123; ... &#125;</code>{" "}
          block. When you click <strong style={{ color: "var(--text)" }}>Generate Circuit</strong>, the parser
          compiles three distinct sections into a ready-to-run simulation:
        </p>

        <div className="ug-anatomy-grid">
          <div className="ug-anatomy-box">
            <code>ALIAS = ModelType(param=val)</code>
            <h4>Part 1: Component Declarations</h4>
            <p>
              Each line instantiates a calibrated hardware model and assigns it a short variable name. Electrical
              values like <code style={{ margin: 0, padding: "1px 5px" }}>resistance=220</code> or{" "}
              <code style={{ margin: 0, padding: "1px 5px" }}>voltage=9</code> configure the SPICE model directly.
            </p>
          </div>

          <div className="ug-anatomy-box">
            <code>A.pin -&gt; B.pin [color]</code>
            <h4>Part 2: Netlist Wire Routing</h4>
            <p>
              The arrow operator (<code style={{ margin: 0, padding: "1px 5px" }}>-&gt;</code>) links two named
              component pins into an electrical node, while <code style={{ margin: 0, padding: "1px 5px" }}>[color]</code>{" "}
              sets the jumper wire color on the 2D canvas.
            </p>
          </div>

          <div className="ug-anatomy-box">
            <code>sketch &#123; setup() loop() &#125;</code>
            <h4>Part 3: Embedded Firmware</h4>
            <p>
              Standard Arduino C++ inside <code style={{ margin: 0, padding: "1px 5px" }}>sketch &#123; ... &#125;</code>{" "}
              is extracted automatically, loaded into the declared MCU, and synchronized with your wired pins.
            </p>
          </div>
        </div>
      </div>

      {/* Section 3: Worked Beginner Example — Arduino Uno LED Blink */}
      <h2 id="ug-blink-example" className="section-title" style={{ scrollMarginTop: "90px" }}>
        2. Worked Example: Blinking an LED with Arduino Uno
      </h2>
      <p className="section-sub">
        Here is a complete, minimal Code-to-Circuit script that wires an LED + 220 Ω resistor to pin D13 on an
        Arduino Uno and blinks it every 500 ms. Click any explanation card on the right to inspect each step.
      </p>

      <div className="ug-blink-studio">
        <div className="ug-code-window">
          <div className="ug-code-bar">
            <span>arduino_uno_blink.mgix</span>
            <button type="button" className="ug-copy-btn" onClick={handleCopyBlink}>
              {copiedBlink ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedBlink ? "Copied!" : "Copy Code"}</span>
            </button>
          </div>
          <pre className="tech-code-pre" style={{ border: 0, borderRadius: 0, flex: 1 }}>
            {blinkDslSnippet}
          </pre>
        </div>

        <div className="ug-walkthrough-list">
          {walkthroughSteps.map((st, idx) => (
            <div
              key={st.title}
              className={"ug-walk-item " + (activeWalkIdx === idx ? "active" : "")}
              onClick={() => setActiveWalkIdx(idx)}
            >
              <code>{st.code}</code>
              <strong style={{ display: "block", fontSize: "0.88rem", marginBottom: "3px" }}>
                {st.title}
              </strong>
              <p>{st.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Section 4: Syntax Cheat Sheet Table */}
      <h2 id="ug-syntax-table" className="section-title" style={{ scrollMarginTop: "90px" }}>
        3. Code-to-Circuit Syntax Reference
      </h2>
      <p className="section-sub">
        Use these conventions when writing your own custom Code-to-Circuit scripts in MGIXLAB.
      </p>

      <div className="pin-ref-table-wrap" style={{ maxHeight: "none" }}>
        <table className="pin-ref-table">
          <thead>
            <tr>
              <th>Construct</th>
              <th>Syntax Example</th>
              <th>Rule &amp; Behavior</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ fontWeight: 600 }}>Microcontrollers</td>
              <td style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}>
                UNO = ArduinoUno &nbsp;|&nbsp; MEGA = ArduinoMega &nbsp;|&nbsp; ESP = ESP32
              </td>
              <td style={{ color: "var(--text-muted)" }}>
                Spawns the board and binds the <code style={{ color: "var(--text)" }}>sketch &#123; ... &#125;</code>{" "}
                firmware block to it.
              </td>
            </tr>
            <tr>
              <td style={{ fontWeight: 600 }}>Parameterized Parts</td>
              <td style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}>
                R1 = Resistor(resistance=1000) &nbsp;|&nbsp; C1 = Capacitor(capacitance=0.000001)
              </td>
              <td style={{ color: "var(--text-muted)" }}>
                Always use standard SI units: Ohms (<code style={{ color: "var(--text)" }}>1000</code> = 1 kΩ),
                Farads (<code style={{ color: "var(--text)" }}>0.000001</code> = 1 µF), Volts (<code style={{ color: "var(--text)" }}>9</code> = 9 V).
              </td>
            </tr>
            <tr>
              <td style={{ fontWeight: 600 }}>Pin Connections</td>
              <td style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}>
                UNO.5V -&gt; BTN1.a [red] &nbsp;|&nbsp; BTN1.b -&gt; UNO.D2 [blue]
              </td>
              <td style={{ color: "var(--text-muted)" }}>
                Use exact pin IDs from the Components catalog (e.g., <code style={{ color: "var(--text)" }}>.D13</code>,{" "}
                <code style={{ color: "var(--text)" }}>.A0</code>, <code style={{ color: "var(--text)" }}>.1</code>,{" "}
                <code style={{ color: "var(--text)" }}>.2</code>, <code style={{ color: "var(--text)" }}>.anode</code>,{" "}
                <code style={{ color: "var(--text)" }}>.cathode</code>).
              </td>
            </tr>
            <tr>
              <td style={{ fontWeight: 600 }}>Wire Color Tags</td>
              <td style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}>
                [red] [black] [yellow] [green] [blue] [orange] [cyan] [purple]
              </td>
              <td style={{ color: "var(--text-muted)" }}>
                Optional bracketed tag at the end of a connection line to color-code power, ground, and signal nets.
              </td>
            </tr>
            <tr>
              <td style={{ fontWeight: 600 }}>Comments</td>
              <td style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}>
                // Section header or note
              </td>
              <td style={{ color: "var(--text-muted)" }}>
                Single-line <code style={{ color: "var(--text)" }}>//</code> comments can organize power rails,
                sub-circuits, and firmware sections cleanly.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SettingsPage({ prefs, updatePref, resetPrefs }) {
  const { labUrl, updateLabUrl, launchLaboratory } = useAuth();
  const [labInput, setLabInput] = useState(labUrl);
  const [labSavedMsg, setLabSavedMsg] = useState("");
  React.useEffect(() => { setLabInput(labUrl); }, [labUrl]);
  const [statusMsg, setStatusMsg] = useState("");

  const notify = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 2200);
  };

  const exportPreferences = () => {
    const blob = new Blob([JSON.stringify(prefs, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mgixlab-portal-preferences.json";
    a.click();
    URL.revokeObjectURL(url);
    notify("Portal preferences exported as JSON.");
  };

  const handleReset = () => {
    if (prefs.confirmReset && !window.confirm("Reset all portal appearance and interface preferences to defaults?")) {
      return;
    }
    resetPrefs();
    notify("All portal settings restored to factory defaults.");
  };

  return (
    <div>
      <div className="page-header">
        <div className="eyebrow">
          <Settings size={14} /> PORTAL PREFERENCES
        </div>
        <h1>Settings</h1>
        <p>
          Customize the look, typography, layout spacing, accessibility, and navigation behavior of this website.
          (The MGIXLab Laboratory manages its own dedicated simulator settings separately inside the workbench.)
        </p>
      </div>

      {/* 1. Theme & Color Palette */}
      <section className="settings-group">
        <h3>Appearance &amp; Color Palette</h3>
        <p>Personalize surface contrast and highlight colors across every portal page.</p>

        <div className="setting-item">
          <div>
            <b>Surface Theme</b>
            <small>Switch between Deep Navy Dark, Daylight Light, and Neutral Slate surfaces.</small>
          </div>
          <select
            className="setting-control"
            value={prefs.theme}
            onChange={(e) => updatePref("theme", e.target.value)}
          >
            <option value="dark">Deep Navy (Dark)</option>
            <option value="light">Daylight Studio (Light)</option>
            <option value="slate">Neutral Graphite (Slate)</option>
          </select>
        </div>

        <div className="setting-item">
          <div>
            <b>Brand Accent Color</b>
            <small>Choose the primary highlight color for active links, badges, and buttons.</small>
          </div>
          <select
            className="setting-control"
            value={prefs.accent}
            onChange={(e) => updatePref("accent", e.target.value)}
          >
            <option value="cobalt">Engineering Cobalt</option>
            <option value="teal">Circuit Teal</option>
            <option value="amber">Instrument Amber</option>
            <option value="violet">Ultraviolet</option>
          </select>
        </div>

        <div className="setting-item">
          <div>
            <b>Border &amp; Text Contrast</b>
            <small>Increase border definition and secondary text contrast for bright environments.</small>
          </div>
          <select
            className="setting-control"
            value={prefs.contrast}
            onChange={(e) => updatePref("contrast", e.target.value)}
          >
            <option value="standard">Standard Contrast</option>
            <option value="high">High Contrast</option>
          </select>
        </div>
      </section>

      {/* 2. Typography, Density & Geometry */}
      <section className="settings-group">
        <h3>Typography, Density &amp; Geometry</h3>
        <p>Adjust text scaling, card padding, and corner radius to match your display size.</p>

        <div className="setting-item">
          <div>
            <b>Reading Font Scale</b>
            <small>Scale base typography globally across documentation and component tables.</small>
          </div>
          <select
            className="setting-control"
            value={prefs.scale}
            onChange={(e) => updatePref("scale", e.target.value)}
          >
            <option value="90">90% (Compact Text)</option>
            <option value="100">100% (Default)</option>
            <option value="110">110% (Large Reading Text)</option>
          </select>
        </div>

        <div className="setting-item">
          <div>
            <b>Layout Spacing Density</b>
            <small>Control outer page margins, grid gaps, and card padding.</small>
          </div>
          <select
            className="setting-control"
            value={prefs.spacing}
            onChange={(e) => updatePref("spacing", e.target.value)}
          >
            <option value="compact">Compact</option>
            <option value="balanced">Balanced (Default)</option>
            <option value="spacious">Spacious</option>
          </select>
        </div>

        <div className="setting-item">
          <div>
            <b>Card &amp; Control Corner Radius</b>
            <small>Switch between crisp technical edges, balanced corners, or soft rounded panels.</small>
          </div>
          <select
            className="setting-control"
            value={prefs.radius}
            onChange={(e) => updatePref("radius", e.target.value)}
          >
            <option value="sharp">Sharp Technical (2–6px)</option>
            <option value="balanced">Balanced (6–14px)</option>
            <option value="soft">Soft Rounded (10–22px)</option>
          </select>
        </div>
      </section>

      {/* 3. Motion, Navigation & Accessibility */}
      <section className="settings-group">
        <h3>Navigation, Motion &amp; Accessibility</h3>
        <p>Configure page transition animations, top bar indicators, and preference safeguards.</p>

        <div className="setting-item">
          <div>
            <b>Page Transition Motion</b>
            <small>Control route entry animations when navigating between sections.</small>
          </div>
          <select
            className="setting-control"
            value={prefs.motion}
            onChange={(e) => updatePref("motion", e.target.value)}
          >
            <option value="smooth">Smooth Choreography (Default)</option>
            <option value="expressive">Expressive (Spring &amp; Stagger)</option>
            <option value="reduced">Reduced Motion</option>
            <option value="none">Instant (No Animation)</option>
          </select>
        </div>

        <div className="setting-item">
          <div>
            <b>Topbar Breadcrumbs &amp; Shortcut Hints</b>
            <small>Display current route breadcrumbs and Ctrl+K shortcut badges in the header.</small>
          </div>
          <select
            className="setting-control"
            value={prefs.showHints ? "show" : "hide"}
            onChange={(e) => updatePref("showHints", e.target.value === "show")}
          >
            <option value="show">Show Breadcrumbs &amp; Hints</option>
            <option value="hide">Minimal Header</option>
          </select>
        </div>

        <div className="setting-item">
          <div>
            <b>Confirm Before Resetting Preferences</b>
            <small>Ask for confirmation before restoring default portal settings.</small>
          </div>
          <select
            className="setting-control"
            value={prefs.confirmReset ? "yes" : "no"}
            onChange={(e) => updatePref("confirmReset", e.target.value === "yes")}
          >
            <option value="yes">Ask Confirmation</option>
            <option value="no">Reset Immediately</option>
          </select>
        </div>
      </section>

      {/* 4. Backup & Reset */}
      <section className="settings-group">
        <h3>Preference Backup &amp; Restore</h3>
        <p>All changes save automatically to your browser storage.</p>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            <button type="button" className="btn-secondary" onClick={exportPreferences}>
              <Download size={15} /> Export Preferences (JSON)
            </button>
            <button type="button" className="btn-secondary" onClick={handleReset}>
              <RotateCcw size={15} /> Reset Portal Defaults
            </button>
          </div>
          {statusMsg && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "var(--ok)", fontSize: "0.86rem", fontWeight: 500 }}>
              <Check size={15} /> {statusMsg}
            </span>
          )}
        </div>
      </section>
    
      <div className="surface-card" style={{ marginTop: "24px" }}>
        <div className="eyebrow">MGIXLAB LABORATORY REDIRECT ENDPOINT</div>
        <h3 style={{ marginTop: 0 }}>Laboratory Redirect URL</h3>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", maxWidth: "68ch" }}>
          Configure the target URL used when redirecting from Overview, Sample Circuits, or the top-right
          Open Lab button into the MGIXLab interactive simulation environment.
        </p>
        {labSavedMsg && (
          <div className="auth-alert ok" style={{ marginBottom: "12px" }}>
            <CheckCircle2 size={16} />
            <span>{labSavedMsg}</span>
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const saved = updateLabUrl(labInput);
            setLabInput(saved);
            setLabSavedMsg(`Laboratory redirect URL updated to ${saved}`);
            setTimeout(() => setLabSavedMsg(""), 2500);
          }}
          style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}
        >
          <input
            type="url"
            value={labInput}
            onChange={(e) => setLabInput(e.target.value)}
            placeholder="http://127.0.0.1:5175"
            style={{
              flex: "1 1 300px",
              padding: "9px 12px",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border-strong)",
              background: "var(--bg)",
              color: "var(--text)",
              fontFamily: "var(--font-mono)",
              fontSize: "0.84rem",
            }}
          />
          <button type="submit" className="btn-primary" style={{ padding: "9px 15px", fontSize: "0.84rem" }}>
            Save URL
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: "9px 15px", fontSize: "0.84rem" }}
            onClick={() => launchLaboratory()}
          >
            Test Redirect Now
          </button>
        </form>
      </div>

    </div>
  );
}

export function AboutPage() {
  return (
    <div>
      <div className="page-header">
        <div className="eyebrow">
          <User size={14} /> CREATOR &amp; DEVELOPER
        </div>
        <h1>About Me</h1>
        <p>
          The developer behind MGIXLAB—designing and building unified tools for electronics simulation,
          embedded firmware co-execution, and hardware verification.
        </p>
      </div>

      <div className="grid-2">
        <div className="surface-card">
          <div className="eyebrow">DEVELOPER PROFILE</div>
          <h2 style={{ fontFamily: "var(--font-display)", margin: "0 0 10px", fontSize: "1.45rem" }}>
            Creator of MGIXLAB
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", marginBottom: "14px" }}>
            I am an electronics and software developer focused on bridging physical hardware engineering with
            accessible, browser-native simulation tools. I built MGIXLAB to give students, researchers, and
            embedded engineers a unified workspace where analog circuits and multi-microcontroller firmware can
            be tested together in real time.
          </p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", marginBottom: "22px" }}>
            My work spans circuit simulation engines, embedded systems architecture (ATmega2560, ESP32),
            automated Virtual Hardware-in-the-Loop (HIL) testing, and interactive web interfaces.
          </p>

          <a
            href={GITHUB_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            <Code2 size={16} />
            <span>Visit My GitHub Profile</span>
            <ExternalLink size={15} />
          </a>
          <p style={{ margin: "10px 0 0", fontSize: "0.8rem", color: "var(--text-dim)" }}>
            GitHub link target is configured via <code>GITHUB_PROFILE_URL</code> in <code>src/data/siteData.js</code> for easy updating.
          </p>
        </div>

        <div className="surface-card">
          <div className="eyebrow">
            <Sparkles size={14} /> ENGINEERING FOCUS AREAS
          </div>
          <h3 style={{ marginTop: 0 }}>What I Build &amp; Research</h3>
          <ul style={{ margin: 0, paddingLeft: "18px", color: "var(--text-muted)", fontSize: "0.92rem", display: "grid", gap: "12px" }}>
            <li>
              <strong style={{ color: "var(--text)" }}>Coupled Circuit &amp; Firmware Simulation:</strong>{" "}
              Synchronizing ngspice transient solvers with deterministic microcontroller instruction/peripheral loops.
            </li>
            <li>
              <strong style={{ color: "var(--text)" }}>Virtual Hardware-in-the-Loop (HIL):</strong>{" "}
              Automating fault injection, rail brown-out testing, and timing assertions across thousands of test vectors.
            </li>
            <li>
              <strong style={{ color: "var(--text)" }}>Developer Tools &amp; Web Interfaces:</strong>{" "}
              Crafting fast, responsive browser interfaces for interactive breadboarding, pin inspection, and technical documentation.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export function InfoPage() {
  const highlights = [
    {
      label: "VERIFIED HARDWARE MODELS",
      value: "131+",
      detail: "MCUs, passives, op-amps, timers, drivers, sensors & displays",
      accent: "#38bdf8",
    },
    {
      label: "VIRTUAL HIL ASSERTIONS",
      value: "5,000+",
      detail: "Automated fault-injection, timing & per-pin electrical checks",
      accent: "#34d399",
    },
    {
      label: "CO-SIMULATION ENGINES",
      value: "3-in-1",
      detail: "Transient SPICE + AVR/ESP32 lockstep + Virtual Testbench",
      accent: "#a78bfa",
    },
    {
      label: "SOLVER STEP RESOLUTION",
      value: "< 50 µs",
      detail: "Adaptive nonlinear MNA solver with warm UIC state retention",
      accent: "#fbbf24",
    },
  ];

  const projectProgress = [
    {
      phase: "PHASE 01 · COMPLETED",
      pct: 100,
      color: "#34d399",
      title: "Transient SPICE Solver & 131+ Component Library",
      summary:
        "Implemented Modified Nodal Analysis (MNA) with adaptive Newton-Raphson convergence across RLC passives, diodes, BJTs, MOSFETs, LM741 op-amps, NE555 timers, L298N drivers, DC motors, servos, and sensors.",
    },
    {
      phase: "PHASE 02 · COMPLETED",
      pct: 100,
      color: "#34d399",
      title: "2D Breadboard Canvas, Oscilloscope & Code-to-Circuit DSL",
      summary:
        "Built interactive drag-and-drop wiring, multi-channel waveform probing, live pin telemetry inspection, and declarative C++/DSL netlist synthesis.",
    },
    {
      phase: "PHASE 03 · COMPLETED",
      pct: 100,
      color: "#34d399",
      title: "Engineering Portal, Gmail OTP Auth & Lab Circuit Handoff",
      summary:
        "Delivered full-stack documentation portal with real 6-digit SMTP email OTP verification, scrypt password hashing, 7-day Bearer sessions, and one-click sample circuit pre-loading into the simulator.",
    },
    {
      phase: "PHASE 04 · IN PROGRESS (75%)",
      pct: 75,
      color: "#38bdf8",
      title: "Multi-MCU Clock Synchronization & 5,000+ Virtual HIL Suite",
      summary:
        "Expanding deterministic dual-core ESP32 FreeRTOS task scheduling alongside AVR timers and automating large-scale fault-injection regression suites.",
    },
    {
      phase: "PHASE 05 · PLANNED (30%)",
      pct: 30,
      color: "#a78bfa",
      title: "Custom SPICE .SUBCKT Importer & PCB Netlist Export",
      summary:
        "Upcoming support for importing vendor-supplied SPICE subcircuit models, multi-user cloud circuit persistence, and KiCad/Gerber netlist export.",
    },
  ];

  const projectLimitations = [
    {
      code: "LIM-01 · FREQUENCY & RF DOMAIN",
      title: "Lumped-Element Transient Scope (No Full-Wave RF)",
      desc: "Simulation targets DC, analog, audio, and PWM/switching frequencies. Transmission-line reflections, PCB trace parasitic inductance, EMI radiation, and ESP32 Wi-Fi/BLE wireless packet propagation are abstracted.",
    },
    {
      code: "LIM-02 · FIRMWARE API SURFACE",
      title: "High-Level Arduino C++ APIs vs. Raw Assembly",
      desc: "Microcontroller execution models core Arduino C++ primitives (GPIO, PWM, ADC, Serial, Servo, Wire, SPI, tone, external interrupts) rather than cycle-exact raw AVR/Xtensa assembly or custom DMA register manipulation.",
    },
    {
      code: "LIM-03 · BROWSER COMPUTE CEILING",
      title: "Matrix Size & Sub-Microsecond Step Throughput",
      desc: "Because MNA matrix factorization and telemetry rendering run locally, dense schematics exceeding ~150 nonlinear nodes at sub-microsecond step sizes may run slower than real-time wall-clock speed.",
    },
    {
      code: "LIM-04 · THERMAL & DESTRUCTIVE PHYSICS",
      title: "Diagnostic Over-Stress Flags Without Physical Burnout",
      desc: "Exceeding LED forward current, voltage regulator dissipation, or motor stall limits triggers real-time telemetry warnings rather than simulating permanent component destruction or thermal drift.",
    },
    {
      code: "LIM-05 · STORAGE & SESSION PERSISTENCE",
      title: "Local JSON User Store & In-Memory OTP/Session Cache",
      desc: "Account records persist locally in server/data/users.json while active OTP challenges and Bearer session tokens reside in server memory—restarting the OTP backend clears active sessions until sign-in.",
    },
    {
      code: "LIM-06 · SINGLE-CLOCK BUS ABSTRACTION",
      title: "Idealized I²C / SPI / UART Framing",
      desc: "Digital serial buses verify pin connectivity, addressing, and payload framing cleanly, without modeling analog bus capacitance slew-rate distortion or clock-stretching metastability.",
    },
  ];

  const pipelineStages = [
    {
      step: "01",
      title: "2D Breadboard & Code-to-Circuit Synthesis",
      desc: "Wire components visually on an interactive grid or generate complete multi-chip schematics directly from declarative C++ / DSL netlists with automatic pin routing.",
      badge: "Visual + DSL",
    },
    {
      step: "02",
      title: "Multi-MCU Firmware Execution",
      desc: "Write and run embedded C++ sketches across Arduino Uno (ATmega328P), Mega 2560, and ESP32 boards with synchronized GPIO, PWM, ADC, UART, I2C, and SPI peripherals.",
      badge: "AVR · ESP32",
    },
    {
      step: "03",
      title: "Nonlinear Transient SPICE Solver",
      desc: "Every microcontroller pin interacts electrically with analog components—resistors, capacitors, inductors, diodes, BJTs, MOSFETs, LM741 op-amps, NE555 timers, and L298N drivers.",
      badge: "MNA Engine",
    },
    {
      step: "04",
      title: "Oscilloscope, Logic Probe & Virtual HIL",
      desc: "Inspect real-time multi-channel waveforms, measure duty cycles and peak voltages, monitor serial UART streams, and run automated hardware-in-the-loop verification suites.",
      badge: "Live Telemetry",
    },
  ];

  const serviceEndpoints = [
    {
      service: "MGIXLAB Engineering Portal",
      endpoint: "http://localhost:5174",
      role: "Documentation, Component Catalog, User Guide & Authenticated Entry",
      status: "Active",
    },
    {
      service: "MGIXLab Simulation Laboratory",
      endpoint: "http://localhost:8000",
      role: "Interactive 2D Breadboard, SPICE Engine, MCU Runtime & Oscilloscope",
      status: "Active",
    },
    {
      service: "OTP & Session Auth Service",
      endpoint: "http://127.0.0.1:5173",
      role: "Gmail SMTP 6-Digit OTP Delivery, scrypt Credential Store & Session API",
      status: "Active",
    },
  ];

  return (
    <div>
      {/* Hero Banner (No Open MGIXLab Laboratory button) */}
      <div
        className="surface-card"
        style={{
          marginBottom: "24px",
          background:
            "linear-gradient(135deg, rgba(15, 23, 42, 0.96) 0%, rgba(12, 24, 44, 0.94) 60%, rgba(14, 116, 144, 0.22) 100%)",
          borderColor: "rgba(56, 189, 248, 0.32)",
        }}
      >
        <div className="eyebrow" style={{ marginBottom: "8px" }}>
          <Info size={14} /> PLATFORM SPECIFICATIONS, PROGRESS &amp; LIMITATIONS
        </div>
        <h1 style={{ margin: "0 0 10px", fontSize: "clamp(1.65rem, 2.6vw, 2.25rem)" }}>
          About the <span style={{ color: "var(--accent)" }}>MGIXLAB</span> Unified Simulation Stack
        </h1>
        <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.96rem", lineHeight: 1.65, maxWidth: "74ch" }}>
          MGIXLAB combines cycle-accurate microcontroller firmware execution, nonlinear transient
          SPICE circuit analysis, and automated Virtual Hardware-in-the-Loop (HIL) diagnostics in
          one browser-native engineering workspace. Below is the complete breakdown of system
          architecture, current build progress, and known technical boundaries.
        </p>
      </div>

      {/* 4 Key Metric Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(215px, 1fr))",
          gap: "16px",
          marginBottom: "28px",
        }}
      >
        {highlights.map((h) => (
          <div
            key={h.label}
            className="surface-card"
            style={{
              padding: "18px",
              borderTop: `2px solid ${h.accent}`,
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.7rem",
                letterSpacing: "0.07em",
                color: "var(--text-muted)",
                marginBottom: "6px",
              }}
            >
              {h.label}
            </div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.85rem",
                fontWeight: 800,
                color: h.accent,
                lineHeight: 1.15,
                marginBottom: "6px",
              }}
            >
              {h.value}
            </div>
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", lineHeight: 1.45 }}>
              {h.detail}
            </div>
          </div>
        ))}
      </div>

      {/* PROJECT PROGRESS & ENGINEERING ROADMAP */}
      <div style={{ marginBottom: "28px" }}>
        <div className="eyebrow" style={{ marginBottom: "6px" }}>
          <CheckCircle2 size={14} /> PROJECT PROGRESS &amp; DEVELOPMENT MILESTONES
        </div>
        <h2 style={{ margin: "0 0 14px", fontSize: "1.3rem" }}>
          Current Build Status &amp; Engineering Roadmap
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {projectProgress.map((item) => (
            <div key={item.phase} className="surface-card" style={{ padding: "18px" }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  marginBottom: "8px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.71rem",
                      fontWeight: 800,
                      padding: "3px 9px",
                      borderRadius: "999px",
                      background: "rgba(15, 23, 42, 0.9)",
                      border: `1px solid ${item.color}`,
                      color: item.color,
                    }}
                  >
                    {item.phase}
                  </span>
                  <h3 style={{ margin: 0, fontSize: "1.02rem" }}>{item.title}</h3>
                </div>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    color: item.color,
                  }}
                >
                  {item.pct}%
                </span>
              </div>

              <div
                style={{
                  width: "100%",
                  height: "6px",
                  borderRadius: "999px",
                  background: "rgba(30, 41, 59, 0.9)",
                  overflow: "hidden",
                  marginBottom: "10px",
                }}
              >
                <div
                  style={{
                    width: `${item.pct}%`,
                    height: "100%",
                    background: item.color,
                    borderRadius: "999px",
                  }}
                />
              </div>

              <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-muted)", lineHeight: 1.55 }}>
                {item.summary}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* TECHNICAL LIMITATIONS & KNOWN CONSTRAINTS */}
      <div style={{ marginBottom: "28px" }}>
        <div className="eyebrow" style={{ marginBottom: "6px" }}>
          <AlertCircle size={14} /> TECHNICAL LIMITATIONS &amp; SYSTEM BOUNDARIES
        </div>
        <h2 style={{ margin: "0 0 14px", fontSize: "1.3rem" }}>
          Known Constraints &amp; Modeling Scope
        </h2>

        <div className="grid-2">
          {projectLimitations.map((lim) => (
            <div
              key={lim.code}
              className="surface-card"
              style={{
                padding: "18px",
                borderLeft: "3px solid rgba(251, 191, 36, 0.7)",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  color: "#fbbf24",
                  marginBottom: "6px",
                }}
              >
                {lim.code}
              </div>
              <h3 style={{ margin: "0 0 7px", fontSize: "1.0rem" }}>{lim.title}</h3>
              <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-muted)", lineHeight: 1.55 }}>
                {lim.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 4-Stage Co-Simulation Pipeline */}
      <div style={{ marginBottom: "28px" }}>
        <div className="eyebrow" style={{ marginBottom: "6px" }}>
          <Workflow size={14} /> END-TO-END SIMULATION PIPELINE
        </div>
        <h2 style={{ margin: "0 0 14px", fontSize: "1.3rem" }}>
          How Circuits &amp; Firmware Run Together
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "16px",
          }}
        >
          {pipelineStages.map((st) => (
            <div key={st.step} className="surface-card" style={{ padding: "18px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "10px",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.78rem",
                    fontWeight: 800,
                    color: "#38bdf8",
                    padding: "3px 8px",
                    borderRadius: "6px",
                    background: "rgba(56, 189, 248, 0.14)",
                    border: "1px solid rgba(56, 189, 248, 0.32)",
                  }}
                >
                  STAGE {st.step}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.7rem",
                    color: "var(--text-muted)",
                  }}
                >
                  {st.badge}
                </span>
              </div>
              <h3 style={{ margin: "0 0 8px", fontSize: "1.02rem" }}>{st.title}</h3>
              <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-muted)", lineHeight: 1.55 }}>
                {st.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Active Stack Services */}
      <div className="surface-card" style={{ padding: "20px" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
            marginBottom: "14px",
          }}
        >
          <div>
            <div className="eyebrow" style={{ marginBottom: "4px" }}>
              <Server size={14} /> LOCAL STACK SERVICES &amp; RUNTIME TOPOLOGY
            </div>
            <h3 style={{ margin: 0 }}>Active Platform Services</h3>
          </div>
          <span className="verified-pill">v2.4 · All Systems Operational</span>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "0.86rem",
              textAlign: "left",
            }}
          >
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-strong)", color: "var(--text-muted)" }}>
                <th style={{ padding: "10px 12px" }}>Service</th>
                <th style={{ padding: "10px 12px" }}>Endpoint</th>
                <th style={{ padding: "10px 12px" }}>Responsibility</th>
                <th style={{ padding: "10px 12px" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {serviceEndpoints.map((row) => (
                <tr key={row.service} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "10px 12px", fontWeight: 600 }}>{row.service}</td>
                  <td
                    style={{
                      padding: "10px 12px",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.78rem",
                      color: "#7dd3fc",
                    }}
                  >
                    {row.endpoint}
                  </td>
                  <td style={{ padding: "10px 12px", color: "var(--text-muted)" }}>{row.role}</td>
                  <td style={{ padding: "10px 12px" }}>
                    <span className="verified-pill">{row.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AccountPrivacyPage() {
  const {
    currentUser,
    openAuthModal,
    signOut,
    updateProfile,
    changePassword,
  } = useAuth();

  const [name, setName] = useState(currentUser?.name || "");
  const [role, setRole] = useState(currentUser?.role || "");
  const [organization, setOrganization] = useState(currentUser?.organization || "");
  const [bio, setBio] = useState(currentUser?.bio || "");
  const [profileNotice, setProfileNotice] = useState("");
  const [profileError, setProfileError] = useState("");

  const [currPass, setCurrPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [passNotice, setPassNotice] = useState("");

  React.useEffect(() => {
    setName(currentUser?.name || "");
    setRole(currentUser?.role || "");
    setOrganization(currentUser?.organization || "");
    setBio(currentUser?.bio || "");
    setProfileNotice("");
    setProfileError("");
  }, [currentUser]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileNotice("");
    setProfileError("");
    const res = await updateProfile({ name, role, organization, bio });
    if (res.ok) {
      setProfileNotice("Account profile updated successfully.");
    } else {
      setProfileError(res.error || "Unable to update profile.");
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setPassNotice("");
    const res = await changePassword({ currentPassword: currPass, newPassword: newPass });
    if (res.ok) {
      setPassNotice("Password updated successfully.");
      setCurrPass("");
      setNewPass("");
    } else {
      setPassNotice(res.error || "Password update failed.");
    }
  };

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      account: currentUser,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mgixlab-account-export.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div className="eyebrow">
          <Shield size={14} /> ACCOUNT, SECURITY &amp; PRIVACY
        </div>
        <h1>Account &amp; Privacy</h1>
        <p>
          Manage your MGIXLAB engineer profile, update your account password, or export your saved
          account data.
        </p>
      </div>

      {!currentUser ? (
        <div className="surface-card">
          <div className="eyebrow">
            <UserCheck size={14} /> GUEST SESSION
          </div>
          <h3 style={{ marginTop: 0 }}>Sign In or Create an Account</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.92rem", maxWidth: "66ch" }}>
            Register with your email address and verify your 6-digit Gmail OTP to create an account,
            or sign in using your email and password.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "14px" }}>
            <button type="button" className="btn-primary" onClick={() => openAuthModal("signin")}>
              <LogIn size={16} />
              <span>Sign In</span>
            </button>
            <button type="button" className="btn-secondary" onClick={() => openAuthModal("signup")}>
              <UserPlus size={16} />
              <span>Sign Up</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid-2">
          <div className="surface-card">
            <div className="eyebrow">
              <UserCheck size={14} /> ACCOUNT PROFILE
            </div>
            <h3 style={{ marginTop: 0 }}>Engineer Identity</h3>

            <form onSubmit={handleProfileSave} className="auth-form">
              {profileNotice && (
                <div className="auth-alert ok">
                  <CheckCircle2 size={16} />
                  <span>{profileNotice}</span>
                </div>
              )}
              {profileError && (
                <div className="auth-alert error">
                  <AlertCircle size={16} />
                  <span>{profileError}</span>
                </div>
              )}

              <div className="auth-field">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "5px" }}>
                  <label style={{ margin: 0 }}>Email Address</label>
                  <span className="verified-pill">Verified</span>
                </div>
                <input type="email" value={currentUser.email} disabled style={{ opacity: 0.78 }} />
              </div>

              <div className="auth-two-col">
                <div className="auth-field">
                  <label>Full Name</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="auth-field">
                  <label>Role</label>
                  <input type="text" value={role} onChange={(e) => setRole(e.target.value)} />
                </div>
              </div>

              <div className="auth-field">
                <label>Organization / Lab</label>
                <input
                  type="text"
                  placeholder="e.g., MGIXLAB Hardware Lab"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                />
              </div>

              <div className="auth-field">
                <label>Engineering Focus / Bio</label>
                <input
                  type="text"
                  placeholder="e.g., Multi-MCU Firmware & SPICE Modeling"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "4px" }}>
                <button type="submit" className="btn-primary" style={{ padding: "9px 16px", fontSize: "0.85rem" }}>
                  Save Account Details
                </button>
                <button type="button" className="btn-secondary" style={{ padding: "9px 14px", fontSize: "0.85rem" }} onClick={handleExportData}>
                  <Download size={15} />
                  <span>Export JSON</span>
                </button>
              </div>
            </form>
          </div>

          <div className="surface-card">
            <div className="eyebrow">
              <Lock size={14} /> PASSWORD &amp; SESSION
            </div>
            <h3 style={{ marginTop: 0 }}>Account Credentials</h3>

            <form onSubmit={handlePasswordSave} className="auth-form">
              {passNotice && (
                <div
                  className={
                    "auth-alert " +
                    (passNotice.includes("success") ? "ok" : "error")
                  }
                >
                  <span>{passNotice}</span>
                </div>
              )}

              <div className="auth-field">
                <label>Current Password</label>
                <input
                  type="password"
                  placeholder="Enter current password"
                  value={currPass}
                  onChange={(e) => setCurrPass(e.target.value)}
                />
              </div>

              <div className="auth-field">
                <label>New Password</label>
                <input
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "4px" }}>
                <button type="submit" className="btn-secondary" style={{ padding: "9px 15px", fontSize: "0.85rem" }}>
                  <KeyRound size={15} />
                  <span>Change Password</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{
                    padding: "9px 15px",
                    fontSize: "0.85rem",
                    color: "#f87171",
                    borderColor: "rgba(248, 113, 113, 0.35)",
                  }}
                  onClick={signOut}
                >
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
