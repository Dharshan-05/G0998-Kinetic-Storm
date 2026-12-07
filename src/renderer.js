import { LOGICAL_WIDTH, LOGICAL_HEIGHT, PALETTE, GameState, isPlayingMode } from './state.js';
import { drawKineticMachine } from './entities/machine.js';
import { drawPotentiometer } from './entities/potentiometer.js';
import { drawHUD } from './ui/hud.js';
import { drawScreens } from './ui/screens.js';

/**
 * Multi-Layer Depth Renderer:
 * Layer 1 (BACKGROUND): Storm sky, volumetric clouds, occasional distant lightning, distant mountain/industrial horizon
 * Layer 2 (MIDGROUND): Large rotating storm turbines, industrial side bays, volumetric bay light cones, wet reflective steel floor
 * Layer 3 (MACHINE): Hero central kinetic rotor, mirror wings, motor pedestals, ribbed plasma S-conduits
 * Layer 4 (FOREGROUND): Wind streaks, debris, dust, electrical sparks, potentiometer console, integrated HUD & dynamic lighting
 */
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.view = {
      width: window.innerWidth,
      height: window.innerHeight,
      dpr: 1,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
    };

    this.lightningTimer = 4.5;
    this.lightningAlpha = 0;
    this.lightningSide = 1;
    this.lightningBolts = [];

    this.gridPattern = null;
    this._buildProceduralTextures();
    this.resize();
  }

  _buildProceduralTextures() {
    const tile = document.createElement('canvas');
    tile.width = 48;
    tile.height = 48;
    const tctx = tile.getContext('2d');
    tctx.strokeStyle = 'rgba(130, 175, 225, 0.06)';
    tctx.lineWidth = 1;
    tctx.beginPath();
    tctx.moveTo(0, 0);
    tctx.lineTo(48, 0);
    tctx.moveTo(0, 0);
    tctx.lineTo(0, 48);
    tctx.stroke();
    this.gridPattern = this.ctx.createPattern(tile, 'repeat');
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    this.canvas.width = Math.floor(vw * dpr);
    this.canvas.height = Math.floor(vh * dpr);
    this.canvas.style.width = `${vw}px`;
    this.canvas.style.height = `${vh}px`;

    const scale = Math.min(vw / LOGICAL_WIDTH, vh / LOGICAL_HEIGHT);
    const offsetX = (vw - LOGICAL_WIDTH * scale) * 0.5;
    const offsetY = (vh - LOGICAL_HEIGHT * scale) * 0.5;

    this.view = { width: vw, height: vh, dpr, scale, offsetX, offsetY };
  }

  clientToLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const cssX = clientX - rect.left;
    const cssY = clientY - rect.top;
    return {
      x: (cssX - this.view.offsetX) / this.view.scale,
      y: (cssY - this.view.offsetY) / this.view.scale,
    };
  }

  _updateLightning(state) {
    const windNorm = state.windIntensity / 100;
    if (this.lastTime === undefined) this.lastTime = state.gameTime;
    const dt = Math.max(0, Math.min(0.05, state.gameTime - this.lastTime));
    this.lastTime = state.gameTime;

    this.lightningTimer -= dt * (0.35 + windNorm * 1.1);
    this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 4.0);

    // Rare dramatic distant lightning (never flashing constantly)
    if (this.lightningTimer <= 0 && !state.winSequence.active) {
      this.lightningTimer = 5.5 + Math.random() * (6.5 - windNorm * 2.5);
      this.lightningAlpha = 0.72 + Math.random() * 0.28;
      this.lightningSide = Math.random() < 0.5 ? -1 : 1;
      this.lightningBolts = this._generateBolt(
        this.lightningSide < 0 ? 440 + Math.random() * 160 : 1320 + Math.random() * 160,
        24,
        390 + Math.random() * 140
      );
    }
  }

  _generateBolt(startX, startY, endY) {
    const pts = [{ x: startX, y: startY }];
    let cx = startX;
    let cy = startY;
    const steps = 10;
    const dy = (endY - startY) / steps;
    for (let i = 0; i < steps; i++) {
      cx += (Math.random() - 0.5) * 70;
      cy += dy;
      pts.push({ x: cx, y: cy });
    }
    return pts;
  }

  render(state, particles) {
    const ctx = this.ctx;
    const { dpr, scale, offsetX, offsetY } = this.view;

    this._updateLightning(state);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = PALETTE.bgDeep;
    ctx.fillRect(0, 0, this.view.width, this.view.height);

    state.ui.buttons.length = 0;

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    ctx.beginPath();
    ctx.rect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.clip();

    // LAYER 1 — BACKGROUND: Storm Sky, Clouds, Lightning & Distant Ridge
    this._drawBackgroundStorm(ctx, state);

    // LAYER 2 — MIDGROUND: Large Rotating Wind Turbines, Industrial Bays, Rain & Wet Reflective Floor
    this._drawMidgroundTurbinesAndHorizon(ctx, state);
    particles.renderWindBack(ctx, state);
    this._drawLaboratoryArchitecture(ctx, state);
    this._drawReflectiveFloor(ctx, state);
    particles.renderFloorSplashes(ctx, state);

    // LAYER 3 — CENTRAL HERO MACHINE (with subtle emergency camera shake)
    ctx.save();
    ctx.translate(state.ui.screenShakeX, state.ui.screenShakeY);
    drawKineticMachine(ctx, state, this.lightningAlpha);
    ctx.restore();

    // LAYER 4 — FOREGROUND: Wind Streaks, Dust Motes, Debris, Sparks, Potentiometer & Integrated HUD
    particles.renderWindFront(ctx, state);

    const showGameplayUI =
      isPlayingMode(state.mode) ||
      state.mode === GameState.LEVEL_INTRO ||
      state.mode === GameState.PAUSED ||
      state.mode === GameState.WIN ||
      state.mode === GameState.LOSE;

    if (showGameplayUI) {
      drawPotentiometer(ctx, state);
      drawHUD(ctx, state);
    }

    this._drawDynamicSceneLighting(ctx, state);
    drawScreens(ctx, state);

    ctx.restore();
  }

  _drawBackgroundStorm(ctx, state) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 800);
    skyGrad.addColorStop(0, '#070E1C');
    skyGrad.addColorStop(0.28, '#162A4C');
    skyGrad.addColorStop(0.62, '#244170');
    skyGrad.addColorStop(1, '#0A1322');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, 810);

    // Storm-cloud lightning atmospheric bloom
    if (this.lightningAlpha > 0.02) {
      const lx = this.lightningSide < 0 ? 500 : 1420;
      const flashGrad = ctx.createRadialGradient(lx, 175, 20, lx, 220, 680);
      flashGrad.addColorStop(0, `rgba(205, 238, 255, ${this.lightningAlpha * 0.55})`);
      flashGrad.addColorStop(0.45, `rgba(95, 165, 245, ${this.lightningAlpha * 0.22})`);
      flashGrad.addColorStop(1, 'rgba(20, 45, 95, 0)');
      ctx.fillStyle = flashGrad;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, 760);
    }

    // Multi-layered procedural volumetric clouds
    const drift = (state.gameTime * (11 + state.windIntensity * 0.42) * state.windDirection) % 520;
    const clouds = [
      { x: 260, y: 145, rx: 340, ry: 130, c: 'rgba(12, 22, 42, 0.88)' },
      { x: 560, y: 120, rx: 390, ry: 150, c: 'rgba(56, 90, 146, 0.55)' },
      { x: 960, y: 195, rx: 460, ry: 165, c: 'rgba(34, 58, 98, 0.64)' },
      { x: 1360, y: 130, rx: 390, ry: 150, c: 'rgba(52, 84, 138, 0.56)' },
      { x: 1660, y: 155, rx: 340, ry: 130, c: 'rgba(12, 22, 42, 0.88)' },
      { x: 480, y: 315, rx: 310, ry: 115, c: 'rgba(84, 128, 192, 0.34)' },
      { x: 1440, y: 315, rx: 310, ry: 115, c: 'rgba(84, 128, 192, 0.34)' },
      { x: 960, y: 390, rx: 580, ry: 155, c: 'rgba(98, 145, 210, 0.24)' },
    ];
    for (const cl of clouds) {
      const cx = cl.x + Math.sin(state.gameTime * 0.14 + cl.x * 0.01) * 26 + drift * 0.06;
      const cg = ctx.createRadialGradient(cx, cl.y, cl.rx * 0.1, cx, cl.y, cl.rx);
      cg.addColorStop(0, cl.c);
      cg.addColorStop(1, 'rgba(8, 15, 28, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cl.y, cl.rx, cl.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant lightning bolt
    if (this.lightningAlpha > 0.14 && this.lightningBolts.length > 2) {
      ctx.save();
      ctx.strokeStyle = `rgba(225, 246, 255, ${this.lightningAlpha})`;
      ctx.lineWidth = 3.2;
      ctx.shadowColor = '#89DCFF';
      ctx.shadowBlur = 22;
      ctx.beginPath();
      this.lightningBolts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();

      const mid = this.lightningBolts[3];
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(mid.x, mid.y);
      ctx.lineTo(mid.x + this.lightningSide * 54, mid.y + 56);
      ctx.lineTo(mid.x + this.lightningSide * 86, mid.y + 108);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawMidgroundTurbinesAndHorizon(ctx, state) {
    // Distant misty storm ridge
    ctx.fillStyle = '#0B1424';
    ctx.beginPath();
    ctx.moveTo(0, 760);
    ctx.lineTo(220, 670);
    ctx.lineTo(440, 705);
    ctx.lineTo(680, 650);
    ctx.lineTo(960, 685);
    ctx.lineTo(1240, 650);
    ctx.lineTo(1480, 705);
    ctx.lineTo(1700, 670);
    ctx.lineTo(1920, 750);
    ctx.lineTo(1920, 810);
    ctx.lineTo(0, 810);
    ctx.closePath();
    ctx.fill();

    // Large Storm Wind Turbines behind the machine
    const gustBoost = state.windPhase === 'GUST' ? 1.8 : 0;
    const turbineSpeed = 0.65 + (state.windIntensity / 100) * 4.4 + gustBoost;
    this._drawTurbine(ctx, 468, 295, state.gameTime * turbineSpeed, state, -1);
    this._drawTurbine(ctx, 1452, 295, state.gameTime * turbineSpeed * 0.93 + 1.2, state, 1);

    // Soft drifting atmospheric storm fog/haze bands
    for (let i = 0; i < 3; i++) {
      const hx = ((state.gameTime * (18 + i * 9) * state.windDirection) % 1920 + 1920) % 1920 - 400;
      const hy = 520 + i * 85;
      const hGrad = ctx.createRadialGradient(hx + 450, hy, 40, hx + 450, hy, 520);
      hGrad.addColorStop(0, 'rgba(62, 98, 148, 0.12)');
      hGrad.addColorStop(1, 'rgba(15, 28, 48, 0)');
      ctx.fillStyle = hGrad;
      ctx.fillRect(0, hy - 120, LOGICAL_WIDTH, 240);
    }
  }

  _drawTurbine(ctx, hx, hy, angle, state, sideSign) {
    ctx.save();

    // Tapered heavy steel mast tower with subtle storm rim light
    const mastGrad = ctx.createLinearGradient(hx - 16, hy, hx + 16, hy);
    mastGrad.addColorStop(0, '#09101C');
    mastGrad.addColorStop(0.48, '#23354F');
    mastGrad.addColorStop(1, '#080E17');
    ctx.fillStyle = mastGrad;
    ctx.beginPath();
    ctx.moveTo(hx - 11, hy);
    ctx.lineTo(hx + 11, hy);
    ctx.lineTo(hx + 28, 785);
    ctx.lineTo(hx - 28, 785);
    ctx.closePath();
    ctx.fill();

    // Subtle lightning rim highlight on mast
    if (this.lightningAlpha > 0.08) {
      ctx.strokeStyle = `rgba(180, 225, 255, ${this.lightningAlpha * 0.45})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hx + sideSign * 11, hy);
      ctx.lineTo(hx + sideSign * 28, 785);
      ctx.stroke();
    }

    // Rotating 3-blade rotor
    ctx.translate(hx, hy);
    ctx.rotate(angle);
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 3);
      const bladeGrad = ctx.createLinearGradient(0, -12, 0, -265);
      bladeGrad.addColorStop(0, '#22334C');
      bladeGrad.addColorStop(0.55, '#152236');
      bladeGrad.addColorStop(1, 'rgba(65, 96, 140, 0.72)');
      ctx.fillStyle = bladeGrad;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-4, -262);
      ctx.lineTo(4, -265);
      ctx.lineTo(14, -46);
      ctx.lineTo(10, 0);
      ctx.closePath();
      ctx.fill();

      // Specular leading edge highlight
      ctx.strokeStyle = 'rgba(130, 175, 225, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-4, -262);
      ctx.stroke();
      ctx.restore();
    }

    // Nacelle hub + warning aviation beacon
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#1B283C';
    ctx.fill();
    ctx.strokeStyle = state.windPhase === 'GUST' ? PALETTE.amber : '#49668E';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = state.windPhase === 'GUST' ? PALETTE.red : sideSign < 0 ? PALETTE.cyan : PALETTE.amber;
    ctx.fill();
    ctx.restore();
  }

  _drawLaboratoryArchitecture(ctx, state) {
    ctx.save();
    // Overhead circular industrial gantry ring framing the central machine
    const ringGrad = ctx.createRadialGradient(960, -26, 170, 960, -26, 265);
    ringGrad.addColorStop(0, '#070B12');
    ringGrad.addColorStop(0.75, '#172233');
    ringGrad.addColorStop(1, '#090E16');

    ctx.fillStyle = ringGrad;
    ctx.strokeStyle = '#364862';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(960, -24, 255, 0, Math.PI);
    ctx.fill();
    ctx.stroke();

    // Inner ribbed bolts & glow on overhead ring
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(960, -24, 218, 0.14, Math.PI - 0.14);
    ctx.stroke();

    this._drawSideBay(ctx, 'LEFT', state);
    this._drawSideBay(ctx, 'RIGHT', state);
    ctx.restore();
  }

  _drawSideBay(ctx, side, state) {
    const isLeft = side === 'LEFT';
    const x0 = isLeft ? 0 : 1920;
    const dir = isLeft ? 1 : -1;
    const accent = isLeft ? PALETTE.cyan : PALETTE.amber;
    const powerGlow = isLeft ? state.motorA.power / 100 : state.motorB.power / 100;

    // Industrial bay shadow depth gradient
    const wallGrad = ctx.createLinearGradient(x0, 0, x0 + dir * 260, 0);
    wallGrad.addColorStop(0, '#060A10');
    wallGrad.addColorStop(0.62, '#141E2D');
    wallGrad.addColorStop(1, 'rgba(14, 21, 31, 0)');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(isLeft ? 0 : 1660, 60, 260, 735);

    // Vertical structural steel girders with beveled highlight
    for (let i = 0; i < 3; i++) {
      const gx = isLeft ? 28 + i * 68 : 1892 - i * 68;
      const gGrad = ctx.createLinearGradient(gx - 12, 0, gx + 12, 0);
      gGrad.addColorStop(0, '#0A0F17');
      gGrad.addColorStop(0.5, '#1D293B');
      gGrad.addColorStop(1, '#090D14');
      ctx.fillStyle = gGrad;
      ctx.strokeStyle = '#2B3B52';
      ctx.lineWidth = 1.6;
      ctx.fillRect(gx - 12, 70, 24, 720);
      ctx.strokeRect(gx - 12, 70, 24, 720);
    }

    // Horizontal gallery ribs + glowing industrial bay strips + subtle volumetric light cone
    const lightRows = [142, 224, 488, 578];
    for (const ly of lightRows) {
      ctx.fillStyle = '#141D2A';
      ctx.fillRect(isLeft ? 0 : 1710, ly, 210, 12);

      ctx.save();
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.36 + powerGlow * 0.5;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 18;
      ctx.fillRect(isLeft ? 20 : 1785, ly + 3, 115, 5);
      ctx.restore();
    }

    // Angled heavy metallic lower buttress ramp
    const buttGrad = ctx.createLinearGradient(x0, 640, x0 + dir * 320, 795);
    buttGrad.addColorStop(0, '#182232');
    buttGrad.addColorStop(1, '#0C121B');
    ctx.fillStyle = buttGrad;
    ctx.strokeStyle = '#3B4E68';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x0, 640);
    ctx.lineTo(x0 + dir * 190, 640);
    ctx.lineTo(x0 + dir * 330, 792);
    ctx.lineTo(x0, 792);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.45 + powerGlow * 0.45;
    ctx.beginPath();
    ctx.moveTo(x0 + dir * 185, 644);
    ctx.lineTo(x0 + dir * 322, 788);
    ctx.stroke();
    ctx.restore();
  }

  _drawReflectiveFloor(ctx, state) {
    const floorY = 784;
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, LOGICAL_HEIGHT);
    floorGrad.addColorStop(0, '#060A11');
    floorGrad.addColorStop(0.45, '#09101B');
    floorGrad.addColorStop(1, '#030508');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, LOGICAL_WIDTH, LOGICAL_HEIGHT - floorY);

    if (this.gridPattern) {
      ctx.fillStyle = this.gridPattern;
      ctx.fillRect(0, floorY, LOGICAL_WIDTH, LOGICAL_HEIGHT - floorY);
    }

    ctx.save();
    // Perspective steel deck grating lines
    ctx.strokeStyle = 'rgba(120, 160, 210, 0.16)';
    ctx.lineWidth = 1.4;
    for (let i = -8; i <= 8; i++) {
      const topX = 960 + i * 110;
      const botX = 960 + i * 218;
      ctx.beginPath();
      ctx.moveTo(topX, floorY);
      ctx.lineTo(botX, LOGICAL_HEIGHT);
      ctx.stroke();
    }
    for (let r = 1; r <= 6; r++) {
      const ry = floorY + Math.pow(r / 6, 1.55) * (LOGICAL_HEIGHT - floorY);
      ctx.beginPath();
      ctx.moveTo(0, ry);
      ctx.lineTo(LOGICAL_WIDTH, ry);
      ctx.stroke();
    }

    // Wet puddle reflection pools cast from Motor A (Cyan), Motor B (Amber), and Central Machine
    const cyanA = 0.2 + (state.motorA.power / 100) * 0.3;
    const amberA = 0.2 + (state.motorB.power / 100) * 0.3;

    const reflLeft = ctx.createRadialGradient(600, 960, 20, 600, 960, 420);
    reflLeft.addColorStop(0, `rgba(0, 229, 255, ${cyanA})`);
    reflLeft.addColorStop(1, 'rgba(0, 229, 255, 0)');
    ctx.fillStyle = reflLeft;
    ctx.fillRect(80, floorY, 880, LOGICAL_HEIGHT - floorY);

    const reflRight = ctx.createRadialGradient(1320, 960, 20, 1320, 960, 420);
    reflRight.addColorStop(0, `rgba(255, 145, 0, ${amberA})`);
    reflRight.addColorStop(1, 'rgba(255, 145, 0, 0)');
    ctx.fillStyle = reflRight;
    ctx.fillRect(960, floorY, 880, LOGICAL_HEIGHT - floorY);

    // Subtle mirrored machine silhouette reflection on wet metallic floor
    const centerRefl = ctx.createRadialGradient(960, 815, 18, 960, 830, 260);
    centerRefl.addColorStop(0, 'rgba(130, 210, 255, 0.13)');
    centerRefl.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = centerRefl;
    ctx.fillRect(680, floorY, 560, 140);

    // Inverted soft reflection streaks of machine silhouette & puddle shimmer
    for (let i = 0; i < 20; i++) {
      const sy = floorY + 20 + i * 14;
      const w = 90 + ((i * 79) % 260);
      const sx = ((i * 227) % 1620) + 60;
      ctx.fillStyle = sx < 940 ? `rgba(0, 229, 255, ${cyanA * 0.36})` : `rgba(255, 145, 0, ${amberA * 0.36})`;
      ctx.fillRect(sx, sy, w, 2.2);
    }

    // Stability & Gust edge floor reflections
    const stabColor =
      state.stability >= 65
        ? 'rgba(0, 230, 118, 0.2)'
        : state.stability >= 32
        ? 'rgba(255, 145, 0, 0.22)'
        : 'rgba(255, 42, 75, 0.3)';
    const reflStab = ctx.createRadialGradient(1740, 1045, 10, 1740, 1045, 210);
    reflStab.addColorStop(0, stabColor);
    reflStab.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = reflStab;
    ctx.fillRect(1500, 880, 420, 200);

    if (state.windPhase === 'GUST' || state.windPhase === 'GUST_WARNING') {
      const reflGust = ctx.createRadialGradient(180, 1045, 10, 180, 1045, 220);
      reflGust.addColorStop(0, 'rgba(255, 42, 75, 0.28)');
      reflGust.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = reflGust;
      ctx.fillRect(0, 880, 420, 200);
    }
    ctx.restore();
  }

  _drawDynamicSceneLighting(ctx, state) {
    // Dynamic environmental color washes driven by game state (60% dark, 15% cyan, 15% amber, 5% white, 5% red/green)
    const cyanWash = ctx.createRadialGradient(340, 460, 40, 340, 460, 540);
    cyanWash.addColorStop(0, `rgba(0, 229, 255, ${0.03 + (state.motorA.power / 100) * 0.08})`);
    cyanWash.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = cyanWash;
    ctx.fillRect(0, 0, 960, LOGICAL_HEIGHT);

    const amberWash = ctx.createRadialGradient(1580, 460, 40, 1580, 460, 540);
    amberWash.addColorStop(0, `rgba(255, 145, 0, ${0.03 + (state.motorB.power / 100) * 0.08})`);
    amberWash.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = amberWash;
    ctx.fillRect(960, 0, 960, LOGICAL_HEIGHT);

    // Subtle cinematic edge vignette
    const vig = ctx.createRadialGradient(960, 470, 560, 960, 510, 1180);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2, 4, 8, 0.56)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Emergency RED lighting during gust warning/active or critical stability
    const isGameplay = isPlayingMode(state.mode);
    if (isGameplay && !state.winSequence.active) {
      if (state.stability < 35) {
        const danger = (1 - state.stability / 35) * (0.24 + 0.16 * Math.sin(state.gameTime * 11));
        const redVig = ctx.createRadialGradient(960, 480, 420, 960, 520, 1080);
        redVig.addColorStop(0, 'rgba(255, 42, 75, 0)');
        redVig.addColorStop(1, `rgba(255, 42, 75, ${danger})`);
        ctx.fillStyle = redVig;
        ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      } else if (state.windPhase === 'GUST_WARNING' || state.windPhase === 'GUST') {
        const gPulse = 0.08 + 0.08 * Math.sin(state.gameTime * 7);
        const gustVig = ctx.createRadialGradient(220, 920, 60, 220, 920, 520);
        gustVig.addColorStop(0, `rgba(255, 42, 75, ${gPulse})`);
        gustVig.addColorStop(1, 'rgba(255, 42, 75, 0)');
        ctx.fillStyle = gustVig;
        ctx.fillRect(0, 450, 750, 630);
      }
    }

    if (state.ui.flashCyan > 0) {
      ctx.fillStyle = `rgba(0, 229, 255, ${state.ui.flashCyan * 0.14})`;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }
    if (state.ui.flashGreen > 0) {
      ctx.fillStyle = `rgba(0, 230, 118, ${state.ui.flashGreen * 0.22})`;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }
    if (state.ui.flashRed > 0) {
      ctx.fillStyle = `rgba(255, 42, 75, ${state.ui.flashRed * 0.28})`;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }
  }
}
