import { lerp } from '../physics.js';

/**
 * Procedural Storm Wind Controller.
 * Drives atmospheric wind streaks, gusts (with readable countdown warnings),
 * wind lulls, and subtle directional storm shifts.
 */
export function updateWindSystem(state, dt, isGameplay) {
  if (!isGameplay) {
    // Calm atmospheric ambience on menu/how-to-play screens
    state.windPhase = 'NORMAL';
    state.targetWindIntensity = 22 + Math.sin(state.gameTime * 0.4) * 6;
    state.windIntensity = lerp(state.windIntensity, state.targetWindIntensity, dt * 2.0);
    return;
  }

  if (state.winSequence.active) {
    state.windPhase = 'CALM';
    state.targetWindIntensity = 8;
    state.windIntensity = lerp(state.windIntensity, 8, dt * 2.4);
    return;
  }

  if (state.loseSequence.active) {
    state.targetWindIntensity = 65;
    state.windIntensity = lerp(state.windIntensity, 65, dt * 1.5);
    return;
  }

  // Smooth wind fluctuation around target intensity
  const turbulence =
    Math.sin(state.gameTime * 1.7) * (state.level === 1 ? 3 : 6) +
    Math.cos(state.gameTime * 3.1) * (state.level === 1 ? 1.5 : 4);

  const desired = Math.max(5, Math.min(100, state.targetWindIntensity + turbulence));
  state.windIntensity = lerp(state.windIntensity, desired, dt * (state.level === 1 ? 2.2 : 3.8));
}
