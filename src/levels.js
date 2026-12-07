// 20-Level Progression Sequencer for G0998 — KINETIC STORM

export const LEVEL_CONFIGS = [
  {
    id: 1,
    code: '01',
    title: 'CALIBRATION',
    windLabel: 'LOW',
    difficultyLabel: 'EASY',
    tolerance: 10.0,
    drainScale: 0.6,
    gainScale: 1.25,
    loadStrictness: 0.9,
    overloadThreshold: 88,
    rpmScale: 0.95,
    responseRate: 5.5,
    startPot: 35,
    timeLimit: 60,
    gustFrequency: 'LOW',
    gustStrength: 24,
    specialRules: 'TEACHES CORE POTENTIOMETER BALANCE',
    phases: [
      { type: 'hold', targetA: 50, targetB: 50, windPhase: 'CALM', wind: 18, dir: 1, mA: false, mB: false, req: 3.2, instr: 'DRAG POTENTIOMETER TO BALANCE 50% / 50%' },
      { type: 'hold', targetA: 50, targetB: 50, windPhase: 'NORMAL', wind: 24, dir: 1, mA: false, mB: false, req: 3.0, instr: 'MAINTAIN 50% / 50% THROUGH LIGHT BREEZE' },
    ],
  },
  {
    id: 2,
    code: '02',
    title: 'FIRST SHIFT',
    windLabel: 'LOW',
    difficultyLabel: 'EASY',
    tolerance: 8.5,
    drainScale: 0.78,
    gainScale: 1.15,
    loadStrictness: 0.95,
    overloadThreshold: 88,
    rpmScale: 1.0,
    responseRate: 6.0,
    startPot: 50,
    timeLimit: 60,
    gustFrequency: 'LOW',
    gustStrength: 38,
    specialRules: 'DIRECTIONAL WIND SHIFT TO 60% / 40%',
    phases: [
      { type: 'hold', targetA: 60, targetB: 40, windPhase: 'CALM', wind: 24, dir: 1, mA: false, mB: false, req: 3.2, instr: 'SHIFT POWER TO A 60% / B 40%' },
      { type: 'hold', targetA: 60, targetB: 40, windPhase: 'NORMAL', wind: 38, dir: 1, mA: false, mB: false, req: 3.6, instr: 'HOLD 60% / 40% AGAINST DIRECTIONAL WIND' },
    ],
  },
  {
    id: 3,
    code: '03',
    title: 'COUNTER BALANCE',
    windLabel: 'MODERATE',
    difficultyLabel: 'EASY+',
    tolerance: 8.0,
    drainScale: 0.85,
    gainScale: 1.1,
    loadStrictness: 1.0,
    overloadThreshold: 86,
    rpmScale: 1.0,
    responseRate: 6.4,
    startPot: 58,
    timeLimit: 65,
    gustFrequency: 'MODERATE',
    gustStrength: 48,
    specialRules: 'FASTER COUNTER-BALANCE CORRECTION 40% / 60%',
    phases: [
      { type: 'hold', targetA: 40, targetB: 60, windPhase: 'NORMAL', wind: 34, dir: -1, mA: false, mB: false, req: 3.2, instr: 'COUNTER-BALANCE QUICKLY TO A 40% / B 60%' },
      { type: 'timed', targetA: 40, targetB: 60, windPhase: 'GUST_WARNING', wind: 42, dir: -1, mA: false, mB: false, dur: 2.6, countdown: true, instr: 'GUST INCOMING — HOLD 40% / 60% STEADY' },
      { type: 'hold', targetA: 40, targetB: 60, windPhase: 'GUST', wind: 48, dir: -1, mA: false, mB: false, req: 3.4, instr: 'SURVIVE GUST AT 40% / 60%' },
    ],
  },
  {
    id: 4,
    code: '04',
    title: 'DUAL MIRROR',
    windLabel: 'MODERATE',
    difficultyLabel: 'MODERATE',
    tolerance: 7.8,
    drainScale: 0.92,
    gainScale: 1.05,
    loadStrictness: 1.05,
    rpmScale: 1.0,
    responseRate: 6.8,
    startPot: 50,
    phases: [
      { type: 'hold', targetA: 60, targetB: 40, windPhase: 'NORMAL', wind: 38, dir: 1, mA: true, mB: false, req: 3.5, warnShift: 1.2, instr: 'SET MIRROR A 45° [Q] & BALANCE 60% / 40%' },
      { type: 'hold', targetA: 45, targetB: 55, windPhase: 'GUST', wind: 54, dir: 1, mA: true, mB: true, req: 4.0, instr: 'SHIFT 45% / 55% — ENGAGE BOTH MIRRORS 45° [Q & E]' },
    ],
  },
  {
    id: 5,
    code: '05',
    title: 'CROSSWIND',
    windLabel: 'MODERATE',
    difficultyLabel: 'MODERATE',
    tolerance: 7.2,
    drainScale: 1.0,
    gainScale: 1.0,
    loadStrictness: 1.08,
    rpmScale: 1.02,
    responseRate: 7.2,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 62, targetB: 38, windPhase: 'NORMAL', wind: 46, dir: -1, mA: false, mB: true, dur: 5.5, instr: 'CROSSWIND EAST→WEST — HOLD 62% / 38% (MIRROR B 45°)' },
      { type: 'timed', targetA: 62, targetB: 38, windPhase: 'GUST_WARNING', wind: 52, dir: -1, mA: true, mB: true, dur: 2.4, countdown: true, instr: 'CROSS-GUST IMMINENT — ENGAGE BOTH MIRRORS 45°' },
      { type: 'hold', targetA: 42, targetB: 58, windPhase: 'GUST', wind: 62, dir: -1, mA: true, mB: true, req: 4.0, instr: 'SHIFT TO 42% / 58% AGAINST CROSSWIND' },
    ],
  },
  {
    id: 6,
    code: '06',
    title: 'TURBULENCE',
    windLabel: 'HIGH',
    difficultyLabel: 'MODERATE',
    tolerance: 7.0,
    drainScale: 1.15,
    gainScale: 0.98,
    loadStrictness: 1.1,
    rpmScale: 1.05,
    responseRate: 7.5,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 58, targetB: 42, windPhase: 'GUST_WARNING', wind: 50, dir: 1, mA: true, mB: false, dur: 2.5, countdown: true, instr: 'TURBULENCE WAVE 1 — MIRROR A 45° & 58% / 42%' },
      { type: 'timed', targetA: 58, targetB: 42, windPhase: 'GUST', wind: 68, dir: 1, mA: true, mB: false, dur: 5.5, instr: 'GUST ACTIVE — HOLD 58% / 42%' },
      { type: 'timed', targetA: 44, targetB: 56, windPhase: 'LULL', wind: 16, dir: 1, mA: false, mB: true, dur: 4.5, instr: 'TURBULENT LULL — 44% / 56% (MIRROR B 45°)' },
      { type: 'hold', targetA: 55, targetB: 45, windPhase: 'GUST', wind: 66, dir: 1, mA: true, mB: true, req: 4.2, instr: 'FINAL SURGE — LOCK 55% / 45% (BOTH MIRRORS 45°)' },
    ],
  },
  {
    id: 7,
    code: '07',
    title: 'SPLIT VECTOR',
    windLabel: 'HIGH',
    difficultyLabel: 'HARD',
    tolerance: 6.8,
    drainScale: 1.18,
    gainScale: 0.95,
    loadStrictness: 1.12,
    rpmScale: 1.06,
    responseRate: 7.8,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 60, targetB: 40, windPhase: 'NORMAL', wind: 52, dir: 1, mA: true, mB: false, dur: 6.5, instr: 'VECTOR A: HOLD 60% / 40% (MIRROR A 45°)' },
      { type: 'timed', targetA: 40, targetB: 60, windPhase: 'GUST', wind: 70, dir: -1, mA: false, mB: true, dur: 6.5, instr: 'VECTOR FLIP: SHIFT TO 40% / 60% (MIRROR B 45°)' },
      { type: 'hold', targetA: 60, targetB: 40, windPhase: 'GUST', wind: 72, dir: 1, mA: true, mB: false, req: 4.5, instr: 'RETURN TO 60% / 40% (MIRROR A 45°) TO STABILIZE' },
    ],
  },
  {
    id: 8,
    code: '08',
    title: 'MIRROR STORM',
    windLabel: 'HIGH',
    difficultyLabel: 'HARD',
    tolerance: 6.6,
    drainScale: 1.2,
    gainScale: 0.95,
    loadStrictness: 1.15,
    rpmScale: 1.08,
    responseRate: 8.2,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 65, targetB: 35, windPhase: 'GUST', wind: 72, dir: 1, mA: true, mB: false, dur: 6.0, instr: 'DEFLECT PORT STREAM: MIRROR A 45° & 65% / 35%' },
      { type: 'timed', targetA: 45, targetB: 55, windPhase: 'GUST', wind: 76, dir: -1, mA: false, mB: true, dur: 6.0, instr: 'DEFLECT STARBOARD: MIRROR B 45° & 45% / 55%' },
      { type: 'hold', targetA: 55, targetB: 45, windPhase: 'GUST', wind: 78, dir: 1, mA: true, mB: true, req: 4.5, instr: 'DUAL STORM DEFLECTION: BOTH MIRRORS 45° & 55% / 45%' },
    ],
  },
  {
    id: 9,
    code: '09',
    title: 'OVERLOAD',
    windLabel: 'HIGH',
    difficultyLabel: 'HARD',
    tolerance: 6.4,
    drainScale: 1.22,
    gainScale: 0.94,
    loadStrictness: 1.48,
    rpmScale: 1.1,
    responseRate: 8.5,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 65, targetB: 35, windPhase: 'GUST', wind: 70, dir: 1, mA: true, mB: false, dur: 6.0, instr: 'HIGH LOAD RISK — AVOID MOTOR A OVERLOAD AT 65% / 35%' },
      { type: 'timed', targetA: 35, targetB: 65, windPhase: 'GUST', wind: 72, dir: -1, mA: false, mB: true, dur: 6.0, instr: 'SHIFT TO 35% / 65% — PROTECT MOTOR B THERMAL LIMIT' },
      { type: 'hold', targetA: 50, targetB: 50, windPhase: 'NORMAL', wind: 58, dir: 1, mA: true, mB: true, req: 4.5, instr: 'EQUALIZE AT 50% / 50% (BOTH MIRRORS 45°)' },
    ],
  },
  {
    id: 10,
    code: '10',
    title: 'HALF STORM',
    windLabel: 'SEVERE',
    difficultyLabel: 'HARD',
    tolerance: 6.2,
    drainScale: 1.25,
    gainScale: 0.92,
    loadStrictness: 1.22,
    rpmScale: 1.12,
    responseRate: 8.8,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 65, targetB: 35, windPhase: 'GUST_WARNING', wind: 56, dir: 1, mA: true, mB: false, dur: 2.3, countdown: true, instr: 'STORM PROTOCOL — MIRROR A 45° & 65% / 35%' },
      { type: 'timed', targetA: 65, targetB: 35, windPhase: 'GUST', wind: 80, dir: 1, mA: true, mB: false, dur: 5.5, instr: 'STRONG GUST — HOLD 65% / 35%' },
      { type: 'timed', targetA: 45, targetB: 55, windPhase: 'LULL', wind: 16, dir: -1, mA: false, mB: true, dur: 5.5, instr: 'LULL DROP — 45% / 55% (MIRROR B 45°)' },
      { type: 'hold', targetA: 55, targetB: 45, windPhase: 'GUST', wind: 82, dir: 1, mA: true, mB: true, req: 4.8, instr: 'STABILIZE 55% / 45% (BOTH MIRRORS 45°)' },
    ],
  },
  {
    id: 11,
    code: '11',
    title: 'REVERSE WIND',
    windLabel: 'SEVERE',
    difficultyLabel: 'HARD',
    tolerance: 6.0,
    drainScale: 1.28,
    gainScale: 0.92,
    loadStrictness: 1.22,
    rpmScale: 1.12,
    responseRate: 9.0,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 64, targetB: 36, windPhase: 'GUST', wind: 76, dir: -1, mA: false, mB: true, dur: 5.5, instr: 'WIND REVERSED (EAST→WEST) — 64% / 36% & MIRROR B 45°' },
      { type: 'timed', targetA: 38, targetB: 62, windPhase: 'GUST', wind: 80, dir: 1, mA: true, mB: false, dur: 5.5, instr: 'DIRECTION FLIP (WEST→EAST) — 38% / 62% & MIRROR A 45°' },
      { type: 'hold', targetA: 56, targetB: 44, windPhase: 'GUST', wind: 78, dir: -1, mA: true, mB: true, req: 4.8, instr: 'REVERSAL LOCK — 56% / 44% (BOTH MIRRORS 45°)' },
    ],
  },
  {
    id: 12,
    code: '12',
    title: 'DUAL TARGET',
    windLabel: 'SEVERE',
    difficultyLabel: 'VERY HARD',
    tolerance: 5.8,
    drainScale: 1.32,
    gainScale: 0.9,
    loadStrictness: 1.25,
    rpmScale: 1.14,
    responseRate: 9.2,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 55, targetB: 45, windPhase: 'NORMAL', wind: 62, dir: 1, mA: true, mB: false, dur: 5.5, instr: 'DUAL TARGET A: HOLD 55% / 45%' },
      { type: 'timed', targetA: 35, targetB: 65, windPhase: 'GUST', wind: 82, dir: -1, mA: false, mB: true, dur: 6.0, instr: 'DUAL TARGET B: SHIFT TO 35% / 65% (MIRROR B 45°)' },
      { type: 'timed', targetA: 55, targetB: 45, windPhase: 'GUST', wind: 80, dir: 1, mA: true, mB: true, dur: 5.5, instr: 'ALTERNATE BACK: 55% / 45% (BOTH MIRRORS 45°)' },
      { type: 'hold', targetA: 35, targetB: 65, windPhase: 'NORMAL', wind: 66, dir: -1, mA: false, mB: true, req: 4.8, instr: 'FINAL TARGET: LOCK 35% / 65% (MIRROR B 45°)' },
    ],
  },
  {
    id: 13,
    code: '13',
    title: 'HIGH RPM',
    windLabel: 'SEVERE',
    difficultyLabel: 'VERY HARD',
    tolerance: 5.8,
    drainScale: 1.34,
    gainScale: 0.9,
    loadStrictness: 1.28,
    rpmScale: 1.26,
    responseRate: 11.2,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 70, targetB: 30, windPhase: 'GUST', wind: 80, dir: 1, mA: true, mB: false, dur: 5.8, instr: 'HIGH-RPM SURGE — DRIVE 70% / 30% (MIRROR A 45°)' },
      { type: 'timed', targetA: 40, targetB: 60, windPhase: 'GUST', wind: 84, dir: -1, mA: false, mB: true, dur: 5.8, instr: 'RAPID RESPONSE — SHIFT TO 40% / 60% (MIRROR B 45°)' },
      { type: 'hold', targetA: 60, targetB: 40, windPhase: 'GUST', wind: 82, dir: 1, mA: true, mB: true, req: 5.0, instr: 'SYNCHRONIZE ROTORS AT 60% / 40% (BOTH 45°)' },
    ],
  },
  {
    id: 14,
    code: '14',
    title: 'TURBULENCE CORE',
    windLabel: 'SEVERE',
    difficultyLabel: 'VERY HARD',
    tolerance: 5.6,
    drainScale: 1.44,
    gainScale: 0.88,
    loadStrictness: 1.3,
    rpmScale: 1.15,
    responseRate: 9.6,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 58, targetB: 42, windPhase: 'GUST', wind: 82, dir: 1, mA: true, mB: false, dur: 5.5, instr: 'CORE VOLATILITY HIGH — PRECISION HOLD 58% / 42%' },
      { type: 'timed', targetA: 42, targetB: 58, windPhase: 'LULL', wind: 14, dir: -1, mA: false, mB: true, dur: 5.0, instr: 'CORE LULL — TIGHT BALANCE 42% / 58% (MIRROR B 45°)' },
      { type: 'hold', targetA: 62, targetB: 38, windPhase: 'GUST', wind: 84, dir: 1, mA: true, mB: true, req: 5.0, instr: 'STABILIZE VOLATILE CORE AT 62% / 38% (BOTH 45°)' },
    ],
  },
  {
    id: 15,
    code: '15',
    title: 'STORM SURGE',
    windLabel: 'SEVERE',
    difficultyLabel: 'VERY HARD',
    tolerance: 5.5,
    drainScale: 1.46,
    gainScale: 0.88,
    loadStrictness: 1.34,
    rpmScale: 1.16,
    responseRate: 9.8,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 66, targetB: 34, windPhase: 'GUST_WARNING', wind: 64, dir: 1, mA: true, mB: false, dur: 2.0, countdown: true, instr: 'SURGE IMMINENT — 66% / 34% & MIRROR A 45°' },
      { type: 'timed', targetA: 66, targetB: 34, windPhase: 'GUST', wind: 88, dir: 1, mA: true, mB: false, dur: 6.0, instr: 'MAJOR BURST — HOLD 66% / 34%' },
      { type: 'timed', targetA: 36, targetB: 64, windPhase: 'GUST', wind: 86, dir: -1, mA: false, mB: true, dur: 6.0, instr: 'COUNTER-BURST — 36% / 64% (MIRROR B 45°)' },
      { type: 'hold', targetA: 52, targetB: 48, windPhase: 'GUST', wind: 84, dir: 1, mA: true, mB: true, req: 5.0, instr: 'SURVIVE SURGE AT 52% / 48% (BOTH 45°)' },
    ],
  },
  {
    id: 16,
    code: '16',
    title: 'MIRROR CASCADE',
    windLabel: 'EXTREME',
    difficultyLabel: 'EXTREME',
    tolerance: 5.4,
    drainScale: 1.5,
    gainScale: 0.86,
    loadStrictness: 1.35,
    rpmScale: 1.16,
    responseRate: 10.0,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 62, targetB: 38, windPhase: 'GUST', wind: 84, dir: 1, mA: true, mB: false, dur: 5.0, instr: 'CASCADE 1: MIRROR A 45° / B 0° AT 62% / 38%' },
      { type: 'timed', targetA: 50, targetB: 50, windPhase: 'GUST', wind: 88, dir: 1, mA: true, mB: true, dur: 5.2, instr: 'CASCADE 2: BOTH MIRRORS 45° AT 50% / 50%' },
      { type: 'timed', targetA: 38, targetB: 62, windPhase: 'GUST', wind: 86, dir: -1, mA: false, mB: true, dur: 5.2, instr: 'CASCADE 3: MIRROR A 0° / B 45° AT 38% / 62%' },
      { type: 'hold', targetA: 58, targetB: 42, windPhase: 'GUST', wind: 88, dir: 1, mA: true, mB: true, req: 5.2, instr: 'CASCADE LOCK: BOTH 45° AT 58% / 42%' },
    ],
  },
  {
    id: 17,
    code: '17',
    title: 'CRITICAL LOAD',
    windLabel: 'EXTREME',
    difficultyLabel: 'EXTREME',
    tolerance: 5.2,
    drainScale: 1.55,
    gainScale: 0.85,
    loadStrictness: 1.72,
    rpmScale: 1.18,
    responseRate: 10.2,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 68, targetB: 32, windPhase: 'GUST', wind: 86, dir: 1, mA: true, mB: false, dur: 5.5, instr: 'CRITICAL THERMAL LOAD — PRECISE 68% / 32% (A 45°)' },
      { type: 'timed', targetA: 32, targetB: 68, windPhase: 'GUST', wind: 86, dir: -1, mA: false, mB: true, dur: 5.5, instr: 'THERMAL SHIFT — 32% / 68% (MIRROR B 45°)' },
      { type: 'hold', targetA: 50, targetB: 50, windPhase: 'GUST', wind: 84, dir: 1, mA: true, mB: true, req: 5.4, instr: 'COOL DOWN CORE AT 50% / 50% (BOTH 45°)' },
    ],
  },
  {
    id: 18,
    code: '18',
    title: 'CHAOS VECTOR',
    windLabel: 'EXTREME',
    difficultyLabel: 'EXTREME',
    tolerance: 5.0,
    drainScale: 1.62,
    gainScale: 0.84,
    loadStrictness: 1.45,
    rpmScale: 1.2,
    responseRate: 10.5,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 65, targetB: 35, windPhase: 'GUST', wind: 90, dir: 1, mA: true, mB: false, dur: 5.0, instr: 'CHAOS I — 65% / 35% (MIRROR A 45°)' },
      { type: 'timed', targetA: 35, targetB: 65, windPhase: 'LULL', wind: 14, dir: -1, mA: false, mB: true, dur: 4.5, instr: 'CHAOS II — SUDDEN LULL 35% / 65% (MIRROR B 45°)' },
      { type: 'timed', targetA: 60, targetB: 40, windPhase: 'GUST', wind: 92, dir: -1, mA: true, mB: true, dur: 5.2, instr: 'CHAOS III — REVERSE GUST 60% / 40% (BOTH 45°)' },
      { type: 'hold', targetA: 45, targetB: 55, windPhase: 'GUST', wind: 90, dir: 1, mA: true, mB: true, req: 5.4, instr: 'CHAOS LOCK — 45% / 55% (BOTH MIRRORS 45°)' },
    ],
  },
  {
    id: 19,
    code: '19',
    title: 'FINAL STORM',
    windLabel: 'EXTREME',
    difficultyLabel: 'EXTREME',
    tolerance: 4.9,
    drainScale: 1.72,
    gainScale: 0.82,
    loadStrictness: 1.52,
    rpmScale: 1.22,
    responseRate: 10.8,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 68, targetB: 32, windPhase: 'GUST', wind: 92, dir: 1, mA: true, mB: false, dur: 5.0, instr: 'FINAL STORM I — 68% / 32% (MIRROR A 45°)' },
      { type: 'timed', targetA: 38, targetB: 62, windPhase: 'GUST', wind: 92, dir: -1, mA: false, mB: true, dur: 5.0, instr: 'FINAL STORM II — 38% / 62% (MIRROR B 45°)' },
      { type: 'timed', targetA: 60, targetB: 40, windPhase: 'GUST', wind: 94, dir: 1, mA: true, mB: true, dur: 5.2, instr: 'FINAL STORM III — 60% / 40% (BOTH 45°)' },
      { type: 'hold', targetA: 45, targetB: 55, windPhase: 'GUST', wind: 92, dir: -1, mA: true, mB: true, req: 5.6, instr: 'FINAL LOCK — 45% / 55% (BOTH MIRRORS 45°)' },
    ],
  },
  {
    id: 20,
    code: '20',
    title: 'KINETIC STORM',
    windLabel: 'EXTREME',
    difficultyLabel: 'FINAL',
    tolerance: 4.8,
    drainScale: 1.82,
    gainScale: 0.8,
    loadStrictness: 1.65,
    rpmScale: 1.24,
    responseRate: 11.2,
    startPot: 50,
    phases: [
      { type: 'timed', targetA: 65, targetB: 35, windPhase: 'GUST', wind: 92, dir: 1, mA: true, mB: false, dur: 6.0, instr: 'FINALE I — 65% / 35% (MIRROR A 45°)' },
      { type: 'timed', targetA: 35, targetB: 65, windPhase: 'GUST', wind: 95, dir: -1, mA: false, mB: true, dur: 6.0, instr: 'FINALE II — 35% / 65% (MIRROR B 45°)' },
      { type: 'timed', targetA: 70, targetB: 30, windPhase: 'LULL', wind: 18, dir: -1, mA: true, mB: true, dur: 5.0, instr: 'FINALE III — EYE LULL 70% / 30% (BOTH 45°)' },
      { type: 'timed', targetA: 40, targetB: 60, windPhase: 'GUST', wind: 96, dir: 1, mA: false, mB: true, dur: 6.0, instr: 'FINALE IV — MAX GUST 40% / 60% (MIRROR B 45°)' },
      { type: 'hold', targetA: 55, targetB: 45, windPhase: 'GUST', wind: 95, dir: 1, mA: true, mB: true, req: 6.5, instr: 'MASTER CORE LOCK — HOLD 55% / 45% (BOTH 45°)' },
    ],
  },
];

export function getNominalDuration(cfg) {
  return cfg.phases.reduce((sum, p) => sum + (p.req || p.dur || 4.0), 0);
}

export function getLevelConfig(levelNum) {
  const idx = Math.max(1, Math.min(20, Number(levelNum) || 1)) - 1;
  const raw = LEVEL_CONFIGS[idx];
  const nominalDuration = getNominalDuration(raw);
  const maxWind = raw.phases.reduce((m, p) => Math.max(m, p.wind || 0), 0);
  const gustCount = raw.phases.filter((p) => p.windPhase === 'GUST').length;
  const overloadThreshold =
    raw.overloadThreshold ??
    (raw.id === 9 ? 80 : raw.id === 17 ? 78 : raw.id === 20 ? 81 : raw.id >= 14 ? 83 : 86);

  return {
    ...raw,
    nominalDuration,
    overloadThreshold,
    timeLimit: raw.timeLimit ?? Math.max(55, Math.round(nominalDuration * 2.8)),
    gustStrength: raw.gustStrength ?? maxWind,
    gustFrequency: raw.gustFrequency ?? (gustCount >= 3 ? 'HIGH' : gustCount >= 1 ? 'MODERATE' : 'LOW'),
    specialRules: raw.specialRules ?? (raw.id >= 16 ? 'DYNAMIC MIRRORS + GUST SURGES' : 'STANDARD KINETIC PROTOCOL'),
  };
}

export class LevelController {
  constructor() {
    this.mirrorRequirement = { a: false, b: false };
    this.phaseElapsed = 0;
    this.gustCountedInPhase = false;
  }

  reset(state, levelNum) {
    const cfg = getLevelConfig(levelNum);
    this.phaseElapsed = 0;
    this.gustCountedInPhase = false;

    const first = cfg.phases[0];
    this.mirrorRequirement = { a: first.mA, b: first.mB };

    state.level = cfg.id;
    state.progression.currentLevel = cfg.id;
    state.newlyUnlockedLevel = null;
    state.lastRunResult = null;

    state.stability = 90;
    state.stabilityStatus = 'OPTIMAL';
    state.stabilityReason = 'INITIALIZING';
    state.winSequence.active = false;
    state.winSequence.progress = 0;
    state.winSequence.complete = false;
    state.loseSequence.active = false;
    state.loseSequence.progress = 0;
    state.loseSequence.complete = false;

    state.mirrorA.angle = 0;
    state.mirrorA.targetAngle = 0;
    state.mirrorA.angularVelocity = 0;
    state.mirrorA.requiredActive = false;
    state.mirrorA.rotating = false;
    state.mirrorA.alignmentError = 0;

    state.mirrorB.angle = 0;
    state.mirrorB.targetAngle = 0;
    state.mirrorB.angularVelocity = 0;
    state.mirrorB.requiredActive = false;
    state.mirrorB.rotating = false;
    state.mirrorB.alignmentError = 0;

    state.potentiometer.value = cfg.startPot;
    state.potentiometer.pointerTarget = cfg.startPot;
    state.potentiometer.velocity = 0;
    state.potentiometer.isDragging = false;
    state.potentiometer.trail = [];

    state.levelParams = {
      tolerance: cfg.tolerance,
      drainScale: cfg.drainScale,
      gainScale: cfg.gainScale,
      loadStrictness: cfg.loadStrictness,
      overloadThreshold: cfg.overloadThreshold,
      rpmScale: cfg.rpmScale,
      responseRate: cfg.responseRate,
      timeLimit: cfg.timeLimit,
      nominalDuration: cfg.nominalDuration,
      windLabel: cfg.windLabel,
      difficultyLabel: cfg.difficultyLabel,
      title: cfg.title,
      specialRules: cfg.specialRules,
    };

    state.levelIntro.timer = 0;
    state.levelIntro.duration = 1.25;

    state.targetA = first.targetA;
    state.targetB = first.targetB;
    const nextPhase = cfg.phases[1] || null;
    state.nextTargetA = nextPhase ? nextPhase.targetA : null;
    state.nextTargetB = nextPhase ? nextPhase.targetB : null;
    state.targetShiftCountdown = 0;

    state.windDirection = first.dir;
    state.windPhase = first.windPhase;
    state.targetWindIntensity = first.wind;
    state.windIntensity = Math.max(15, first.wind - 4);
    state.gustCountdown = 0;

    state.metrics = {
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
    };

    state.levelData = {
      phaseIndex: 0,
      totalPhases: cfg.phases.length,
      phaseName: `${cfg.title}`,
      instruction: first.instr,
      holdProgress: 0,
      holdRequired: first.req || first.dur || 4.0,
      overallProgress: 0,
      stabilityProgress: 0,
    };
  }

  getMirrorRequirement() {
    return this.mirrorRequirement;
  }

  update(state, dt) {
    if (state.winSequence.active || state.loseSequence.active) return;

    state.metrics.completionTime += dt;

    const cfg = getLevelConfig(state.level);
    if (state.metrics.completionTime >= cfg.timeLimit) {
      state.stabilityReason = 'CYCLE TIME LIMIT EXCEEDED';
      state.loseSequence.active = true;
      state.loseSequence.progress = 0;
      state.potentiometer.isDragging = false;
      return;
    }

    const ld = state.levelData;
    const phase = cfg.phases[ld.phaseIndex];
    const nextPhase = cfg.phases[ld.phaseIndex + 1] || null;

    state.targetA = phase.targetA;
    state.targetB = phase.targetB;
    state.nextTargetA = nextPhase ? nextPhase.targetA : null;
    state.nextTargetB = nextPhase ? nextPhase.targetB : null;

    state.windDirection = phase.dir;
    state.windPhase = phase.windPhase;
    state.targetWindIntensity = phase.wind;
    this.mirrorRequirement = { a: phase.mA, b: phase.mB };
    ld.instruction = phase.instr;

    if (phase.windPhase === 'GUST' && !this.gustCountedInPhase) {
      this.gustCountedInPhase = true;
      state.metrics.gustsSurvived += 1;
    }

    const err = Math.abs(state.motorA.power - state.targetA);
    const aligned = state.mirrorA.alignmentError < 0.25 && state.mirrorB.alignmentError < 0.25;
    const inBalance = err <= cfg.tolerance && aligned;

    let phaseFraction = 0;

    if (phase.type === 'hold') {
      ld.holdRequired = phase.req;
      state.gustCountdown = 0;
      state.targetShiftCountdown = 0;

      if (inBalance) {
        ld.holdProgress += dt;
      } else {
        ld.holdProgress = Math.max(0, ld.holdProgress - dt * 0.35);
      }

      phaseFraction = Math.min(1, ld.holdProgress / ld.holdRequired);

      if (ld.holdProgress >= ld.holdRequired) {
        this._advancePhase(state, cfg);
      }
    } else {
      // Timed phase with readable advance shift / gust countdowns
      this.phaseElapsed += dt;
      const dur = phase.dur;
      const remaining = Math.max(0, dur - this.phaseElapsed);

      state.gustCountdown = phase.countdown ? remaining : 0;

      const shiftImminent =
        nextPhase && (nextPhase.targetA !== phase.targetA || nextPhase.mA !== phase.mA || nextPhase.mB !== phase.mB);
      state.targetShiftCountdown = shiftImminent && remaining <= 2.4 ? remaining : 0;

      phaseFraction = Math.min(1, this.phaseElapsed / dur);

      if (this.phaseElapsed >= dur) {
        this._advancePhase(state, cfg);
      }
    }

    ld.overallProgress = Math.min(1, (ld.phaseIndex + phaseFraction) / ld.totalPhases);
  }

  _advancePhase(state, cfg) {
    const ld = state.levelData;
    if (ld.phaseIndex + 1 < cfg.phases.length) {
      ld.phaseIndex += 1;
      ld.holdProgress = 0;
      this.phaseElapsed = 0;
      this.gustCountedInPhase = false;
      state.ui.flashCyan = 0.55;
    } else {
      this._triggerWin(state);
    }
  }

  _triggerWin(state) {
    state.winSequence.active = true;
    state.winSequence.progress = 0;
    state.winSequence.complete = false;
    state.stabilityStatus = 'OPTIMAL';
    state.stabilityReason = 'KINETIC BALANCE ACHIEVED';
    state.ui.flashGreen = 0.8;
  }
}
