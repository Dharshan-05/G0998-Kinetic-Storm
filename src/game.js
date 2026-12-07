import {
  GameState,
  createInitialState,
  transitionState,
  isPlayingMode,
  unlockNextLevelOnWin,
  saveProgression,
  saveSettings,
} from './state.js';
import {
  updatePotentiometerPhysics,
  updateMirrorPhysics,
  updateMotorsAndMachine,
  updateStabilityRules,
} from './physics.js';
import { updateWindSystem } from './entities/wind.js';
import { ParticleSystem } from './particles.js';
import { LevelController } from './levels.js';
import { AudioEngine } from './audio.js';
import { Renderer } from './renderer.js';
import { InputController } from './input.js';

/**
 * Central Game Orchestrator following deterministic flow:
 * INPUT -> STATE -> PHYSICS -> RULES -> ANIMATION -> RENDER -> HUD
 */
export class KineticStormGame {
  constructor(canvas) {
    this.state = createInitialState();
    this.renderer = new Renderer(canvas);
    this.particles = new ParticleSystem();
    this.levels = new LevelController();
    this.audio = new AudioEngine();

    this.input = new InputController(canvas, this.renderer, this.state, {
      unlockAudio: () => this.audio.unlock(),
      onHover: () => this.audio.playHover(),
      handleAction: (action) => this.handleAction(action),
    });

    this._onResizeBound = () => this.renderer.resize();
    window.addEventListener('resize', this._onResizeBound);

    transitionState(this.state, GameState.MENU);
  }

  destroy() {
    window.removeEventListener('resize', this._onResizeBound);
    this.input.destroy();
  }

  startLevel(levelNum, immediate = false) {
    const s = this.state;
    const clamped = Math.max(1, Math.min(20, Number(levelNum) || 1));
    // Enforce progression lock: cannot skip locked levels
    if (clamped > s.progression.highestUnlockedLevel) {
      s.ui.lockedCardId = clamped;
      s.ui.lockedCardTimer = 0.45;
      this.audio.playLocked();
      return false;
    }
    this.input.resetInputs();
    this.levels.reset(s, clamped);
    saveProgression(s.progression);
    transitionState(s, immediate ? GameState.PLAYING : GameState.LEVEL_INTRO);
    return true;
  }

  handleAction(action) {
    const s = this.state;

    if (typeof action === 'string' && action.startsWith('SELECT_LEVEL:')) {
      const lvl = Number(action.split(':')[1]);
      if (this.startLevel(lvl, false)) {
        this.audio.playClick(760);
      }
      return;
    }

    if (typeof action === 'string' && action.startsWith('LOCKED_LEVEL:')) {
      const lvl = Number(action.split(':')[1]);
      s.ui.lockedCardId = lvl;
      s.ui.lockedCardTimer = 0.45;
      this.audio.playLocked();
      return;
    }

    switch (action) {
      case 'START_CURRENT_LEVEL':
        this.audio.playClick(720);
        this.startLevel(s.progression.currentLevel, false);
        break;

      case 'SKIP_INTRO':
        if (s.mode === GameState.LEVEL_INTRO) {
          this.audio.playClick(740);
          transitionState(s, GameState.PLAYING);
        }
        break;

      case 'START_LEVEL_1':
        this.audio.playClick(720);
        this.startLevel(1, false);
        break;

      case 'START_LEVEL_2':
        if (s.progression.highestUnlockedLevel >= 2) {
          this.audio.playClick(780);
          this.startLevel(2, false);
        } else {
          this.audio.playClick(640);
          transitionState(s, GameState.LEVEL_SELECT);
        }
        break;

      case 'START_STORM_PROTOCOL':
        if (s.progression.highestUnlockedLevel >= 2) {
          this.audio.playClick(780);
          this.startLevel(s.progression.highestUnlockedLevel, false);
        } else {
          this.audio.playClick(640);
          transitionState(s, GameState.LEVEL_SELECT);
        }
        break;

      case 'START_NEXT_LEVEL':
        this.audio.playClick(780);
        this.startLevel(Math.min(20, s.level + 1), false);
        break;

      case 'OPEN_LEVEL_SELECT':
        this.input.resetInputs();
        this.audio.playClick(660);
        transitionState(s, GameState.LEVEL_SELECT);
        break;

      case 'OPEN_HOW_TO_PLAY':
        this.audio.playClick(640);
        transitionState(s, GameState.HOW_TO_PLAY);
        break;

      case 'OPEN_SETTINGS':
        this.audio.playClick(640);
        transitionState(s, GameState.SETTINGS);
        break;

      case 'GO_MENU':
        this.input.resetInputs();
        this.audio.playBack();
        transitionState(s, GameState.MENU);
        break;

      case 'PAUSE':
        if (isPlayingMode(s.mode)) {
          this.input.resetInputs();
          this.audio.playClick(520);
          transitionState(s, GameState.PAUSED);
        }
        break;

      case 'RESUME':
        if (s.mode === GameState.PAUSED) {
          this.input.resetInputs();
          this.audio.playClick(680);
          transitionState(s, GameState.PLAYING);
        }
        break;

      case 'RESTART':
        this.audio.playClick(700);
        this.startLevel(s.level, true);
        break;

      case 'TOGGLE_MIRROR_A':
        s.mirrorA.requiredActive = !s.mirrorA.requiredActive;
        s.mirrorA.switchPulse = 1;
        s.metrics.mirrorSwitches += 1;
        this.audio.playMirrorRotate(s.mirrorA.requiredActive);
        this.particles.emitSparks(714, 374, 10, '#00E5FF', 180);
        break;

      case 'TOGGLE_MIRROR_B':
        s.mirrorB.requiredActive = !s.mirrorB.requiredActive;
        s.mirrorB.switchPulse = 1;
        s.metrics.mirrorSwitches += 1;
        this.audio.playMirrorRotate(s.mirrorB.requiredActive);
        this.particles.emitSparks(1206, 374, 10, '#FF9100', 180);
        break;

      case 'TOGGLE_AUDIO':
        s.settings.audioEnabled = !s.settings.audioEnabled;
        saveSettings(s.settings);
        if (s.settings.audioEnabled) this.audio.playClick(700);
        break;

      case 'TOGGLE_MUTE_MUSIC':
        s.settings.muteMusic = !s.settings.muteMusic;
        saveSettings(s.settings);
        this.audio.playClick(640);
        break;

      case 'TOGGLE_MUTE_SFX':
        s.settings.muteSfx = !s.settings.muteSfx;
        saveSettings(s.settings);
        if (!s.settings.muteSfx) this.audio.playClick(640);
        break;

      case 'CYCLE_VOLUME': {
        const steps = [0.25, 0.5, 0.7, 0.88, 1.0];
        const idx = steps.findIndex((v) => Math.abs(v - s.settings.masterVolume) < 0.08);
        s.settings.masterVolume = steps[(idx + 1) % steps.length];
        saveSettings(s.settings);
        this.audio.playClick(640);
        break;
      }

      case 'CYCLE_MUSIC_VOLUME': {
        const steps = [0.0, 0.25, 0.5, 0.7, 0.88, 1.0];
        const cur = typeof s.settings.musicVolume === 'number' ? s.settings.musicVolume : 0.88;
        const idx = steps.findIndex((v) => Math.abs(v - cur) < 0.08);
        s.settings.musicVolume = steps[(idx + 1) % steps.length];
        saveSettings(s.settings);
        this.audio.playClick(640);
        break;
      }

      case 'CYCLE_SFX_VOLUME': {
        const steps = [0.0, 0.25, 0.5, 0.7, 0.9, 1.0];
        const cur = typeof s.settings.sfxVolume === 'number' ? s.settings.sfxVolume : 0.9;
        const idx = steps.findIndex((v) => Math.abs(v - cur) < 0.08);
        s.settings.sfxVolume = steps[(idx + 1) % steps.length];
        saveSettings(s.settings);
        this.audio.playClick(640);
        break;
      }

      case 'CYCLE_SHAKE': {
        const vals = [1.0, 0.5, 0.0];
        const idx = vals.findIndex((v) => Math.abs(v - s.settings.screenShake) < 0.1);
        s.settings.screenShake = vals[(idx + 1) % vals.length];
        saveSettings(s.settings);
        this.audio.playClick(640);
        break;
      }

      case 'CYCLE_SENSITIVITY': {
        const vals = [0.75, 1.0, 1.35];
        const idx = vals.findIndex((v) => Math.abs(v - s.settings.sensitivity) < 0.1);
        s.settings.sensitivity = vals[(idx + 1) % vals.length];
        saveSettings(s.settings);
        this.audio.playClick(640);
        break;
      }

      case 'CYCLE_GRAPHICS':
        s.settings.graphicsQuality = s.settings.graphicsQuality === 'HIGH' ? 'BALANCED' : 'HIGH';
        saveSettings(s.settings);
        this.audio.playClick(640);
        break;

      default:
        break;
    }
  }

  step(dt) {
    const s = this.state;

    s.ui.flashCyan = Math.max(0, s.ui.flashCyan - dt * 1.8);
    s.ui.flashGreen = Math.max(0, s.ui.flashGreen - dt * 1.4);
    s.ui.flashRed = Math.max(0, s.ui.flashRed - dt * 1.6);
    if (s.ui.lockedCardTimer > 0) {
      s.ui.lockedCardTimer = Math.max(0, s.ui.lockedCardTimer - dt);
      if (s.ui.lockedCardTimer === 0) s.ui.lockedCardId = null;
    }

    if (s.mode === GameState.PAUSED) {
      this.audio.update(s);
      return;
    }

    s.gameTime += dt;
    s.stateTime += dt;

    if (s.mode === GameState.LEVEL_INTRO) {
      s.levelIntro.timer += dt;
      updateWindSystem(s, dt, false);
      updateMirrorPhysics(s.mirrorA, dt, false);
      updateMirrorPhysics(s.mirrorB, dt, false);
      updateMotorsAndMachine(s, dt);
      this.particles.update(s, dt);

      if (s.levelIntro.timer >= s.levelIntro.duration) {
        transitionState(s, GameState.PLAYING);
      }
      this.audio.update(s);
      return;
    }

    if (isPlayingMode(s.mode)) {
      if (s.winSequence.active) {
        if (s.winSequence.progress === 0) {
          this.input.resetInputs();
          this.audio.playSystemStabilized();
          const unlocked = unlockNextLevelOnWin(s, s.levelParams.nominalDuration || 20);
          if (unlocked) {
            this.audio.playLevelUnlock();
          }
        }
        s.winSequence.progress += dt / 1.6;
        if (s.winSequence.progress >= 1) {
          s.winSequence.progress = 1;
          s.winSequence.complete = true;
          transitionState(s, GameState.WIN);
        }
      } else if (s.loseSequence.active) {
        if (s.loseSequence.progress === 0) {
          this.input.resetInputs();
          this.audio.playSystemStall();
          s.ui.flashRed = 0.9;
        }
        s.loseSequence.progress += dt / 1.7;
        if (s.loseSequence.progress >= 1) {
          s.loseSequence.progress = 1;
          s.loseSequence.complete = true;
          transitionState(s, GameState.LOSE);
        }
      } else {
        updatePotentiometerPhysics(s, this.input.getAxisInput(), dt);
        this.levels.update(s, dt);
        updateStabilityRules(s, dt, this.levels.getMirrorRequirement());

        if (s.stability <= 0 && !s.loseSequence.active) {
          s.loseSequence.active = true;
          s.loseSequence.progress = 0;
          s.potentiometer.isDragging = false;
        }
      }

      updateWindSystem(s, dt, true);
      updateMirrorPhysics(s.mirrorA, dt, s.loseSequence.active);
      updateMirrorPhysics(s.mirrorB, dt, s.loseSequence.active);
      updateMotorsAndMachine(s, dt);
      this.particles.update(s, dt);
    } else {
      if (
        s.mode === GameState.MENU ||
        s.mode === GameState.LEVEL_SELECT ||
        s.mode === GameState.HOW_TO_PLAY ||
        s.mode === GameState.SETTINGS
      ) {
        s.potentiometer.value = 50 + Math.sin(s.gameTime * 0.55) * 14;
        s.targetA = 50;
        s.targetB = 50;
        s.stability = 94;
        s.stabilityStatus = 'OPTIMAL';
      }
      updateWindSystem(s, dt, false);
      updateMirrorPhysics(s.mirrorA, dt, false);
      updateMirrorPhysics(s.mirrorB, dt, false);
      updateMotorsAndMachine(s, dt);
      this.particles.update(s, dt);
    }

    this.audio.update(s);
  }

  render() {
    this.renderer.render(this.state, this.particles);
  }
}
