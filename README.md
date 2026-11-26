# LUMINA — Interactive Mirrors & Lenses Studio

An interactive, browser-based physics and geometric optics laboratory built with HTML5 Canvas, Tailwind CSS, and vanilla JavaScript. Explore real-time ray tracing, curved mirrors, thin lenses, reflection puzzles, hands-on lab missions, and a mastery quiz—no build tools or backend required.

---

## Folder Structure

```text
lumina-optics-studio/
├── html/
│   └── index.html      # Main studio markup linked to ../css/styles.css and ../js/app.js
├── css/
│   └── styles.css      # Cosmic-Aurora Dark & Museum Light theme tokens and UI styles
├── js/
│   └── app.js          # Ray-tracing physics engine, puzzles, missions, quiz & Web Audio FX
└── readme/
    └── README.md       # Project documentation and setup guide
```

> **Tip for GitHub Pages / Repository Hosting:** If you publish this project to GitHub, you can also copy `readme/README.md` into the root `lumina-optics-studio/` folder so GitHub displays it automatically on your repository homepage.

---

## Features & Modules

1. **Interactive Hero Optical Cavity**
   - Drag the glowing Light Orb in real time across 3 cavity modes: **Focus Cavity** (biconvex), **Prism Fan** (diverging chromatic spread), and **Twin Lens**.
   - Trigger expanding **Pulse Wave** animations with synthesized sound effects.

2. **Section 1 — The 3 Golden Rules of Image Formation**
   - Switch between all 4 optical devices (**Concave Mirror**, **Convex Mirror**, **Convex Lens**, **Concave Lens**).
   - Click **Fire Photon!** on each rule card (**Parallel Highway**, **Center Shortcut**, **Focus Reverse**) to animate individual rays and earn Explorer XP.
   - Side-by-side reference banner contrasting **Real Images** vs. **Virtual Images**.

3. **Section 2 — The Big Light Lab (Interactive Optical Bench)**
   - High-DPI HTML5 canvas supporting direct pointer dragging of the **Object** and **Focal Point (F)**.
   - 6 selectable objects (Candle, Rocket, Duck, Pencil, Butterfly, Diamond) and 6 **Zone Presets** (`Very Far (∞)`, `Beyond 2F`, `At 2F (C)`, `Between F & 2F`, `At Focus (F)`, `Inside F`).
   - **Solar Spark Mode:** Selecting `Very Far (∞)` on a Concave Mirror or Convex Lens converges parallel sunbeams to ignite sparks at the focal point.
   - Toggleable **Rainbow Rays**, **Wavefronts**, **Grid & Rays**, and **Fullscreen** bench view.
   - **Live Viewfinder** (Real projection vs. Virtual hologram) and live **Optical Telemetry** using Cartesian sign conventions.

4. **Section 3 — Laser Crystal Puzzle**
   - 4 multi-mirror reflection levels with obstacle shields and an Emerald Crystal target.
   - Click and drag mirrors directly on the canvas or fine-tune mirror angles using the slider and `-5° / +5°` controls.

5. **Section 4 — Optical Lab Missions**
   - 6 hands-on physics challenges (Solar Spark Igniter, Magnifying Glass Effect, Exact Twin at 2F, Cinema Projector Mode, Wide-Angle Rearview, Nearsighted Lens Lab) that auto-verify in real time as you experiment in the Big Light Lab.

6. **Section 5 — Real-World Optical Wonders**
   - 6 everyday optical devices (Solar Cooker & Telescope, Car Side-View Mirror, Jeweler Magnifying Glass, Cinema Movie Projector, Nearsightedness Glasses, Dentist & Makeup Mirror) with 1-click **Simulate in Lab** presets.

7. **Section 6 — Optics Mastery Quiz & Explorer Rank**
   - 6-question interactive quiz with instant explanations, score tracking, XP progression (`Novice` → `Photon Master`), confetti celebrations, Web Audio SFX toggle, and Dark / Museum Light theme toggle.

---

## Optics Physics & Sign Conventions

The Big Light Lab computes image distance ($v$), magnification ($m$), orientation, and nature using standard Cartesian sign conventions (object placed on the left with $u < 0$):

| Optical Device | Formula | Focal Length ($f$) | Magnification ($m$) |
| :--- | :--- | :--- | :--- |
| **Concave Mirror** | $\frac{1}{f} = \frac{1}{v} + \frac{1}{u}$ | Negative ($f < 0$) | $m = -\frac{v}{u}$ |
| **Convex Mirror** | $\frac{1}{f} = \frac{1}{v} + \frac{1}{u}$ | Positive ($f > 0$) | $m = -\frac{v}{u}$ |
| **Convex Lens** | $\frac{1}{f} = \frac{1}{v} - \frac{1}{u}$ | Positive ($f > 0$) | $m = \frac{v}{u}$ |
| **Concave Lens** | $\frac{1}{f} = \frac{1}{v} - \frac{1}{u}$ | Negative ($f < 0$) | $m = \frac{v}{u}$ |

---

## How to Run

No installation or local build step is needed:

1. Extract the ZIP archive (`lumina-optics-studio-v2.zip`).
2. Open `lumina-optics-studio/html/index.html` directly in any modern browser (Chrome, Edge, Firefox, or Safari).
3. *(Optional)* Run a local static server from inside `lumina-optics-studio/`:
   ```bash
   python3 -m http.server 8000
   ```
   Then visit `http://localhost:8000/html/index.html`.

---

## Tech Stack

- **HTML5 & Canvas 2D API** — Real-time geometric ray tracing, laser reflections, wavefronts, and particle systems.
- **Tailwind CSS (CDN) & Custom CSS** — Glassmorphic UI, CSS custom properties, and Dark/Light theme switching.
- **Vanilla JavaScript (ES6+)** — Zero external JS framework dependencies.
- **Web Audio API** — Procedurally synthesized UI and photon sound effects.
- **Google Fonts** — `Outfit` and `JetBrains Mono`.
