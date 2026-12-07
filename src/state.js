// Centralized Game State Machine, Persistent Progression & Data Model for G0998 — KINETIC STORM

export const LOGICAL_WIDTH = 1920;
export const LOGICAL_HEIGHT = 1080;

export const PROGRESS_STORAGE_KEY = 'g0998_kinetic_storm_progress_v1';
export const SETTINGS_STORAGE_KEY = 'g0998_kinetic_storm_settings_v1';
export const AUDIO_SETTINGS_STORAGE_KEY = 'g0998_kinetic_storm_audio_v1';

export const GameState = Object.freeze({
  BOOT: 'BOOT',
  MENU: 'MENU',
  LEVEL_SELECT: 'LEVEL_SELECT',
  LEVEL_INTRO: 'LEVEL_INTRO',
  HOW_TO_PLAY: 'HOW_TO_PLAY',
  SETTINGS: 'SETTINGS',
  PLAYING: 'PLAYING',
  LEVEL_1: 'LEVEL_1', // Legacy alias mapped to PLAYING
  LEVEL_2: 'LEVEL_2', // Legacy alias mapped to PLAYING
  PAUSED: 'PAUSED',
  WIN: 'WIN',
  LOSE: 'LOSE',
});

export function isPlayingMode(mode) {
  return mode === GameState.PLAYING || mode === GameState.LEVEL_1 || mode === GameState.LEVEL_2;
}

export const PALETTE = Object.freeze({
  bgDeep: '#04060A',
  bgObsidian: '#080C12',
  bgPanel: '#0D131C',
  bgPanelAlpha: 'rgba(10, 15, 23, 0.88)',

  metalDark: '#161E29',
  metalMid: '#243040',
  metalLight: '#3A4A60',
  metalHighlight: '#6B7E99',
  borderSubtle: 'rgba(110, 138, 175, 0.24)',

  cyan: '#00E5FF',
  cyanMid: '#00A8C6',
  cyanBright: '#8CF4FF',
  cyanGlow: 'rgba(0, 229, 255, 0.35)',

  amber: '#FF9100',
  amberDeep: '#FF5E00',
  amberBright: '#FFD180',
  amberGlow: 'rgba(255, 145, 0, 0.35)',

  red: '#FF2A4B',
  redDeep: '#B3122C',
  redGlow: 'rgba(255, 42, 75, 0.42)',

  green: '#00E676',
  greenDeep: '#00A854',
  greenGlow: 'rgba(0, 230, 118, 0.35)',

  textPrimary: '#E8F1FA',
  textSecondary: '#8DA0B8',
  textMuted: '#53647A',
});

function sanitizeScoreMap(rawMap, minVal, maxVal) {
  const out = {};
  if (!rawMap || typeof rawMap !== 'object') return out;
  for (let lvl = 1; lvl <= 20; lvl++) {
    const val = Number(rawMap[lvl] ?? rawMap[String(lvl)]);
    if (Number.isFinite(val) && val >= minVal && val <= maxVal) {
      out[lvl] = Math.round(val);
    }
  }
  return out;
}

export function loadProgression() {
  const fallback = {
    highestUnlockedLevel: 1,
    completedLevels: [],
    currentLevel: 1,
    bestScores: {},
    bestStars: {},
  };
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const highest = Math.max(1, Math.min(20, Number(parsed.highestUnlockedLevel) || 1));
    const completed = Array.isArray(parsed.completedLevels)
      ? [...new Set(parsed.completedLevels.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 20))].sort((a, b) => a - b)
      : [];
    const current = Math.max(1, Math.min(highest, Number(parsed.currentLevel) || 1));
    return {
      highestUnlockedLevel: highest,
      completedLevels: completed,
      currentLevel: current,
      bestScores: sanitizeScoreMap(parsed.bestScores, 0, 999999),
      bestStars: sanitizeScoreMap(parsed.bestStars, 1, 3),
    };
  } catch {
    return fallback;
  }
}

export function saveProgression(progression) {
  try {
    window.localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        highestUnlockedLevel: progression.highestUnlockedLevel,
        completedLevels: progression.completedLevels,
        currentLevel: progression.currentLevel,
        bestScores: progression.bestScores || {},
        bestStars: progression.bestStars || {},
      })
    );
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function loadSettings() {
  const fallback = {
    audioEnabled: true,
    masterVolume: 0.88,
    musicVolume: 0.88,
    sfxVolume: 0.9,
    muteMusic: false,
    muteSfx: false,
    screenShake: 1.0,
    sensitivity: 1.0,
    graphicsQuality: 'HIGH',
  };
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const rawAudio = window.localStorage.getItem(AUDIO_SETTINGS_STORAGE_KEY);
    const audioParsed = rawAudio ? JSON.parse(rawAudio) : {};
    const merged = { ...parsed, ...audioParsed };
    const qual = merged.graphicsQuality === 'BALANCED' ? 'BALANCED' : 'HIGH';
    return {
      audioEnabled: typeof merged.audioEnabled === 'boolean' ? merged.audioEnabled : fallback.audioEnabled,
      masterVolume: clampUnit(merged.masterVolume, fallback.masterVolume),
      musicVolume: clampUnit(merged.musicVolume, fallback.musicVolume),
      sfxVolume: clampUnit(merged.sfxVolume, fallback.sfxVolume),
      muteMusic: typeof merged.muteMusic === 'boolean' ? merged.muteMusic : fallback.muteMusic,
      muteSfx: typeof merged.muteSfx === 'boolean' ? merged.muteSfx : fallback.muteSfx,
      screenShake: clampUnit(merged.screenShake, fallback.screenShake),
      sensitivity: typeof merged.sensitivity === 'number' && !Number.isNaN(merged.sensitivity) ? merged.sensitivity : fallback.sensitivity,
      graphicsQuality: qual,
    };
  } catch {
    return fallback;
  }
}

export function saveSettings(settings) {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    window.localStorage.setItem(
      AUDIO_SETTINGS_STORAGE_KEY,
      JSON.stringify({
        audioEnabled: settings.audioEnabled,
        masterVolume: settings.masterVolume,
        musicVolume: settings.musicVolume,
        sfxVolume: settings.sfxVolume,
        muteMusic: settings.muteMusic,
        muteSfx: settings.muteSfx,
      })
    );
  } catch {
    // Ignore storage errors gracefully
  }
}

function clampUnit(val, def) {
  if (typeof val !== 'number' || Number.isNaN(val)) return def;
  return Math.max(0, Math.min(1, val));
}

export function createMotorState(id, initialPower = 50) {
  return {
    id,
    power: initialPower,
    targetPower: initialPower,
    rpm: 2400,
    targetRpm: 2400,
    load: 50,
    targetLoad: 50,
    angle: 0,
    stress: 0,
    flicker: 0,
    conduitPhase: 0,
  };
}

export function createMirrorState(id) {
  return {
    id,
    angle: 0,
    targetAngle: 0,
    angularVelocity: 0,
    requiredActive: false,
    rotating: false,
    alignmentError: 0,
    highlightSweep: 0,
    switchPulse: 0,
  };
}

export function createInitialState() {
  const waveSamples = new Array(72).fill(0);
  const progression = loadProgression();
  const settings = loadSettings();

  return {
    mode: GameState.BOOT,
    activeLevelState: GameState.PLAYING,
    level: progression.currentLevel,
    progression,
    newlyUnlockedLevel: null,
    gameTime: 0,
    stateTime: 0,
    isPaused: false,

    // Wind environment
    windIntensity: 24,
    targetWindIntensity: 24,
    windDirection: 1,
    windPhase: 'NORMAL',
    gustTimer: 12,
    gustCountdown: 0,
    gustDuration: 0,
    windTurbulence: 0.15,

    // Potentiometer (0..100 -> Motor A = value, Motor B = 100 - value)
    potentiometer: {
      value: 50,
      velocity: 0,
      isDragging: false,
      pointerTarget: 50,
      overshoot: 0,
      glowEnergy: 0,
      railRect: { x: 456, y: 786, w: 1008, h: 92 },
      knobX: 960,
      knobY: 832,
      knobRadius: 50,
      trail: [],
    },

    // Twin Motors
    motorA: createMotorState('A', 50),
    motorB: createMotorState('B', 50),

    // Targets & Level Parameters
    targetA: 50,
    targetB: 50,
    baseTargetA: 50,
    baseTargetB: 50,
    nextTargetA: null,
    nextTargetB: null,
    targetShiftCountdown: 0,
    levelParams: {
      tolerance: 10,
      drainScale: 1.0,
      gainScale: 1.0,
      loadStrictness: 1.0,
      overloadThreshold: 86,
      rpmScale: 1.0,
      responseRate: 6.5,
      timeLimit: 75,
      windLabel: 'LOW',
      difficultyLabel: 'CALIBRATION',
      title: 'CALIBRATION',
      specialRules: '',
    },

    levelIntro: {
      duration: 1.25,
      timer: 0,
    },

    // Mirror Panels
    mirrorA: createMirrorState('A'),
    mirrorB: createMirrorState('B'),

    // Central Machine
    machine: {
      hubAngle: 0,
      hubSpeed: 0.9,
      outerRingAngle: 0,
      innerRingAngle: 0,
      armFlexA: 0,
      armFlexB: 0,
      pistonPhase: 0,
      vibrationX: 0,
      vibrationY: 0,
      vibrationIntensity: 0,
      torqueTilt: 0,
      coreCharge: 0.8,
      energyFlowSpeed: 1.0,
    },

    // Stability System
    stability: 92,
    stabilityStatus: 'OPTIMAL',
    stabilityReason: 'SYSTEM CALIBRATING',
    stabilityDelta: 0,
    stabilityWave: waveSamples,
    wavePhase: 0,

    // Cinematic transition states
    winSequence: {
      active: false,
      progress: 0,
      complete: false,
    },
    loseSequence: {
      active: false,
      progress: 0,
      complete: false,
    },

    // Level Progress
    levelData: {
      phaseIndex: 0,
      totalPhases: 2,
      phaseName: 'CALIBRATION',
      instruction: 'DRAG POTENTIOMETER TO BALANCE 50% / 50%',
      holdProgress: 0,
      holdRequired: 4.0,
      overallProgress: 0,
      stabilityProgress: 0,
    },

    // Run Performance Metrics
    metrics: {
      minStability: 100,
      stabilitySum: 0,
      stabilitySamples: 0,
      accuracySum: 0,
      accuracySamples: 0,
      overloadSeconds: 0,
      timeInBalance: 0,
      gustsSurvived: 0,
      mirrorSwitches: 0,
      completionTime: 0,
    },

    lastRunResult: null,

    // Persistent User Settings
    settings,

    // Interactive UI & Visual FX state
    ui: {
      hoveredId: null,
      activeId: null,
      focusedButtonId: null,
      lockedCardId: null,
      lockedCardTimer: 0,
      buttons: [],
      screenShakeX: 0,
      screenShakeY: 0,
      screenShakeAmp: 0,
      flashRed: 0,
      flashGreen: 0,
      flashCyan: 0,
      alertPulse: 0,
    },
  };
}

export function transitionState(state, nextMode) {
  const normalized =
    nextMode === GameState.LEVEL_1 || nextMode === GameState.LEVEL_2 ? GameState.PLAYING : nextMode;
  state.mode = normalized;
  state.stateTime = 0;
  state.ui.hoveredId = null;
  state.ui.activeId = null;
  state.ui.focusedButtonId = null;

  if (normalized !== GameState.PLAYING) {
    state.potentiometer.isDragging = false;
  }

  if (normalized === GameState.PLAYING) {
    state.activeLevelState = GameState.PLAYING;
    state.isPaused = false;
  } else if (normalized === GameState.PAUSED) {
    state.isPaused = true;
  } else {
    state.isPaused = false;
  }
}

export function computeRunResult(state, nominalDuration = 20) {
  const m = state.metrics;
  const avgStability = m.stabilitySamples > 0 ? m.stabilitySum / m.stabilitySamples : state.stability;
  const accuracy = m.accuracySamples > 0 ? (m.accuracySum / m.accuracySamples) * 100 : 100;
  const minStability = Math.max(0, Math.min(100, m.minStability));
  const time = Math.max(0.1, m.completionTime);

  const basePoints = 1200 + state.level * 220;
  const stabilityPoints = Math.round((avgStability / 100) * 2600);
  const accuracyPoints = Math.round((accuracy / 100) * 2600);
  const speedRatio = Math.max(0, Math.min(1.2, (nominalDuration * 1.45 - time) / Math.max(4, nominalDuration * 0.65)));
  const speedPoints = Math.round(speedRatio * 1400);
  const gustPoints = m.gustsSurvived * 220;
  const overloadPenalty = Math.min(900, Math.round(m.overloadSeconds * 140));

  const score = Math.max(500, basePoints + stabilityPoints + accuracyPoints + speedPoints + gustPoints - overloadPenalty);

  let stars = 1;
  if (avgStability >= 78 && accuracy >= 76 && minStability >= 38) {
    stars = 3;
  } else if (avgStability >= 56 && accuracy >= 56 && minStability >= 18) {
    stars = 2;
  }

  return {
    level: state.level,
    score,
    stars,
    avgStability: Math.round(avgStability),
    minStability: Math.round(minStability),
    accuracy: Math.round(accuracy),
    completionTime: time,
    gustsSurvived: m.gustsSurvived,
  };
}

export function unlockNextLevelOnWin(state, nominalDuration = 20) {
  const completedLvl = state.level;
  const prog = state.progression;
  if (!prog.completedLevels.includes(completedLvl)) {
    prog.completedLevels.push(completedLvl);
    prog.completedLevels.sort((a, b) => a - b);
  }

  const result = computeRunResult(state, nominalDuration);
  if (!prog.bestScores) prog.bestScores = {};
  if (!prog.bestStars) prog.bestStars = {};

  const prevBest = prog.bestScores[completedLvl] || 0;
  const prevStars = prog.bestStars[completedLvl] || 0;
  const isNewBest = result.score > prevBest;

  prog.bestScores[completedLvl] = Math.max(prevBest, result.score);
  prog.bestStars[completedLvl] = Math.max(prevStars, result.stars);
  result.bestScore = prog.bestScores[completedLvl];
  result.isNewBest = isNewBest;
  state.lastRunResult = result;

  const prevHighest = prog.highestUnlockedLevel;
  if (completedLvl < 20 && prog.highestUnlockedLevel < completedLvl + 1) {
    prog.highestUnlockedLevel = completedLvl + 1;
    state.newlyUnlockedLevel = completedLvl + 1;
  } else {
    state.newlyUnlockedLevel = null;
  }
  prog.currentLevel = completedLvl < 20 ? completedLvl + 1 : 20;
  saveProgression(prog);
  return prog.highestUnlockedLevel > prevHighest;
}
