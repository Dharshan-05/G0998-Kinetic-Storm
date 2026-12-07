import { KineticStormGame } from './game.js';

const canvas = document.getElementById('game-canvas');
const game = new KineticStormGame(canvas);

// Expose read-only reference for debugging/verification if needed
window.__KINETIC_STORM__ = game;

let lastTime = performance.now();

function frame(now) {
  const rawDt = (now - lastTime) / 1000;
  lastTime = now;
  // Clamp delta time to [0, 0.05] to prevent negative frame deltas or tab-switch spikes
  const dt = Math.max(0, Math.min(rawDt, 0.05));

  game.step(dt);
  game.render();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
