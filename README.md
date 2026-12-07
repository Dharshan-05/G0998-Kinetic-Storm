# G0998 — KINETIC STORM

**Balance the machine. Survive the storm.**

Single-screen 2D HTML5 Canvas kinetic-machine balancing game implementing the **G0998: Kinetic Potentiometer** specification.

## Running Locally

Serve the `G0998-Kinetic-Storm` directory with any static HTTP server (ES modules require HTTP rather than `file://`):

```bash
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080` in a modern browser.

## Controls

- **Mouse / Touch**:
  - Drag the **Kinetic Potentiometer** knob (or click along the rail) to shift power between Motor A (Cyan) and Motor B (Orange).
  - Click the **Mirror A / Mirror B** actuator switches to rotate the mirror panels by 45 degrees.
  - Click **Pause**, **Restart**, or **Audio** controls in the top-right HUD.
- **Keyboard**:
  - `A` / `D` or `ArrowLeft` / `ArrowRight`: Adjust potentiometer with physical momentum.
  - `Q` / `E`: Toggle Left Mirror (A) / Right Mirror (B) 45° deflection.
  - `Space`: Confirm / Continue on menus and end screens.
  - `R`: Instant restart during gameplay.
  - `Esc`: Pause / Resume.

## Project Structure

- `index.html`, `style.css` — Full-viewport responsive Canvas host.
- `src/main.js` — Entry point & `requestAnimationFrame` delta-time loop.
- `src/state.js` — Centralized state machine (`BOOT`, `MENU`, `HOW_TO_PLAY`, `SETTINGS`, `LEVEL_1`, `LEVEL_2`, `PAUSED`, `WIN`, `LOSE`) and data model.
- `src/game.js` — Main orchestration (`INPUT -> STATE -> PHYSICS -> RULES -> ANIMATION -> RENDER -> HUD`).
- `src/physics.js` — Potentiometer momentum, motor RPM/load, mirror alignment, and stability rules.
- `src/levels.js` — Level 1 (Calibration) and Level 2 (Storm Protocol) timelines & readable events.
- `src/particles.js` — Pooled particle system for wind streaks, debris, energy conduits, sparks, and mirror effects.
- `src/audio.js` — Procedural Web Audio API synthesizer for motors, wind, servo mirrors, alarms, and feedback.
- `src/input.js` — Pointer, touch, and keyboard input mapped to logical 1920x1080 coordinates.
- `src/renderer.js` — Layered Canvas 2D renderer with procedural metal textures, bloom/glow, screen shake, and vignette.
- `src/entities/` — `machine.js`, `motor.js`, `mirror.js`, `potentiometer.js`, `wind.js`.
- `src/ui/` — `hud.js`, `screens.js`.
