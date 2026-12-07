import { GameState, LOGICAL_WIDTH, LOGICAL_HEIGHT, PALETTE } from '../state.js';
import { LEVEL_CONFIGS } from '../levels.js';

/**
 * Renders Start Screen (with LEVELS button), 20-Level Select Grid, Level Intro,
 * How To Play (with visual diagrams), Settings, Pause, Win (Score + Stars), and Lose overlays.
 */
export function drawScreens(ctx, state) {
  switch (state.mode) {
    case GameState.MENU:
      _drawStartScreen(ctx, state);
      break;
    case GameState.LEVEL_SELECT:
      _drawLevelSelectScreen(ctx, state);
      break;
    case GameState.LEVEL_INTRO:
      _drawLevelIntroOverlay(ctx, state);
      break;
    case GameState.HOW_TO_PLAY:
      _drawHowToPlayScreen(ctx, state);
      break;
    case GameState.SETTINGS:
      _drawSettingsScreen(ctx, state);
      break;
    case GameState.PAUSED:
      _drawPausedOverlay(ctx, state);
      break;
    case GameState.WIN:
      _drawWinOverlay(ctx, state);
      break;
    case GameState.LOSE:
      _drawLoseOverlay(ctx, state);
      break;
    default:
      break;
  }
}

function _chamferPath(ctx, x, y, w, h, cut = 14) {
  ctx.beginPath();
  ctx.moveTo(x + cut, y);
  ctx.lineTo(x + w - cut, y);
  ctx.lineTo(x + w, y + cut);
  ctx.lineTo(x + w, y + h - cut);
  ctx.lineTo(x + w - cut, y + h);
  ctx.lineTo(x + cut, y + h);
  ctx.lineTo(x, y + h - cut);
  ctx.lineTo(x, y + cut);
  ctx.closePath();
}

function _drawMachinePanel(ctx, x, y, w, h, border = PALETTE.cyan, bgAlpha = 0.9) {
  ctx.save();
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, `rgba(18, 26, 39, ${bgAlpha})`);
  bg.addColorStop(1, `rgba(7, 11, 18, ${Math.min(0.97, bgAlpha + 0.05)})`);
  _chamferPath(ctx, x, y, w, h, 16);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  _chamferPath(ctx, x + 5, y + 5, w - 10, h - 10, 12);
  ctx.strokeStyle = 'rgba(180, 212, 245, 0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function _drawButton(ctx, state, btn) {
  const hovered = state.ui.hoveredId === btn.id;
  const focused = state.ui.focusedButtonId === btn.id;
  const pressed = state.ui.activeId === btn.id;
  const activeVisual = hovered || focused;
  const accent = btn.accent || PALETTE.cyan;
  const dy = pressed ? 1.5 : 0;

  ctx.save();
  if (activeVisual) {
    ctx.shadowColor = accent;
    ctx.shadowBlur = focused ? 20 : 16;
  }

  const grad = ctx.createLinearGradient(btn.x, btn.y + dy, btn.x, btn.y + btn.h + dy);
  grad.addColorStop(0, pressed ? 'rgba(42, 62, 88, 0.98)' : activeVisual ? 'rgba(34, 50, 72, 0.96)' : 'rgba(15, 22, 34, 0.92)');
  grad.addColorStop(1, pressed ? 'rgba(20, 32, 48, 0.98)' : activeVisual ? 'rgba(16, 24, 36, 0.98)' : 'rgba(8, 12, 20, 0.95)');

  _chamferPath(ctx, btn.x, btn.y + dy, btn.w, btn.h, 11);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = activeVisual ? accent : 'rgba(130, 165, 205, 0.5)';
  ctx.lineWidth = activeVisual ? 2.4 : 1.8;
  ctx.stroke();
  ctx.shadowBlur = 0;

  if (focused) {
    _chamferPath(ctx, btn.x - 3, btn.y - 3 + dy, btn.w + 6, btn.h + 6, 13);
    ctx.strokeStyle = 'rgba(232, 246, 255, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.fillStyle = accent;
  ctx.fillRect(btn.x + 12, btn.y + 10 + dy, 5, btn.h - 20);

  ctx.fillStyle = activeVisual ? '#FFFFFF' : '#EBF4FC';
  ctx.font = `800 ${btn.fontSize || 18}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(btn.label, btn.x + btn.w * 0.5 + 3, btn.y + btn.h * 0.5 + 1 + dy);
  ctx.restore();

  state.ui.buttons.push({ ...btn, enabled: true });
}

function _drawStarIcon(ctx, cx, cy, r, filled, color = PALETTE.amberBright) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.44;
    const ang = -Math.PI * 0.5 + (i * Math.PI) / 5;
    const x = cx + Math.cos(ang) * rad;
    const y = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (filled) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(28, 38, 54, 0.85)';
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.strokeStyle = filled ? '#FFF3D1' : 'rgba(110, 135, 168, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function _drawStartScreen(ctx, state) {
  const vig = ctx.createRadialGradient(960, 430, 180, 960, 540, 1020);
  vig.addColorStop(0, 'rgba(4, 8, 16, 0.16)');
  vig.addColorStop(0.7, 'rgba(4, 8, 16, 0.58)');
  vig.addColorStop(1, 'rgba(3, 6, 11, 0.88)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  ctx.save();
  const cx = LOGICAL_WIDTH * 0.5;

  // Top Header Plaque
  const pulseAlpha = 0.45 + 0.2 * Math.sin(state.gameTime * 2.2);
  _drawMachinePanel(ctx, cx - 350, 26, 700, 140, `rgba(0, 229, 255, ${pulseAlpha})`, 0.86);

  ctx.fillStyle = PALETTE.cyan;
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('G0998  //  KINETIC POTENTIOMETER SYSTEM', cx, 50);

  ctx.font = 'italic 900 62px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#F0F7FF';
  ctx.textAlign = 'right';
  ctx.fillText('KINETIC', cx - 12, 98);

  ctx.save();
  ctx.shadowColor = '#FF334B';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#FF3852';
  ctx.textAlign = 'left';
  ctx.fillText('STORM', cx + 10, 98);
  ctx.restore();

  ctx.fillStyle = '#C8D8EC';
  ctx.font = '600 19px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Balance the machine. Survive the storm.', cx, 142);

  // Lower Console Button Rack with 5 matched machine buttons
  _drawMachinePanel(ctx, cx - 220, 684, 440, 344, 'rgba(130, 165, 205, 0.45)', 0.88);

  const btnW = 372;
  const bx = cx - btnW * 0.5;

  _drawButton(ctx, state, {
    id: 'menu_start',
    label: 'START SYSTEM',
    x: bx,
    y: 706,
    w: btnW,
    h: 52,
    fontSize: 18,
    accent: PALETTE.cyan,
    action: 'START_CURRENT_LEVEL',
  });

  _drawButton(ctx, state, {
    id: 'menu_levels',
    label: 'LEVELS',
    x: bx,
    y: 768,
    w: btnW,
    h: 50,
    fontSize: 17,
    accent: PALETTE.cyan,
    action: 'OPEN_LEVEL_SELECT',
  });

  _drawButton(ctx, state, {
    id: 'menu_storm',
    label: 'STORM PROTOCOL',
    x: bx,
    y: 828,
    w: btnW,
    h: 50,
    fontSize: 17,
    accent: PALETTE.amber,
    action: 'START_STORM_PROTOCOL',
  });

  _drawButton(ctx, state, {
    id: 'menu_howto',
    label: 'HOW TO PLAY',
    x: bx,
    y: 888,
    w: btnW,
    h: 50,
    fontSize: 16,
    accent: PALETTE.cyan,
    action: 'OPEN_HOW_TO_PLAY',
  });

  _drawButton(ctx, state, {
    id: 'menu_settings',
    label: 'SETTINGS',
    x: bx,
    y: 948,
    w: btnW,
    h: 50,
    fontSize: 16,
    accent: PALETTE.metalHighlight,
    action: 'OPEN_SETTINGS',
  });

  const prog = state.progression;
  const curCode = String(prog.currentLevel).padStart(2, '0');
  const compCount = String(prog.completedLevels.length).padStart(2, '0');
  ctx.fillStyle = '#7E94B2';
  ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `LEVEL ${curCode} READY  •  COMPLETED ${compCount} / 20  •  [SPACE] LAUNCH  •  [▲/▼] NAVIGATE`,
    cx,
    1050
  );
  ctx.restore();
}

function _drawLevelIntroOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(4, 7, 13, 0.56)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const pw = 660;
  const ph = 268;
  const px = (LOGICAL_WIDTH - pw) * 0.5;
  const py = (LOGICAL_HEIGHT - ph) * 0.5 - 20;
  const lp = state.levelParams || {};
  const lvlCode = String(state.level).padStart(2, '0');
  const accent = state.level <= 5 ? PALETTE.cyan : state.level <= 15 ? PALETTE.amber : PALETTE.red;

  _drawMachinePanel(ctx, px, py, pw, ph, accent, 0.93);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = accent;
  ctx.font = '800 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`PROTOCOL ${lvlCode} / 20  •  ${lp.difficultyLabel || 'NORMAL'}  •  WIND: ${lp.windLabel || 'LOW'}`, LOGICAL_WIDTH * 0.5, py + 44);

  ctx.fillStyle = '#F2F8FC';
  ctx.font = '900 40px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(lp.title || 'CALIBRATION', LOGICAL_WIDTH * 0.5, py + 94);

  ctx.font = '800 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#C9DCF0';
  ctx.fillText(`INITIAL TARGET:  A ${state.targetA}%  /  B ${state.targetB}%`, LOGICAL_WIDTH * 0.5, py + 144);

  ctx.fillStyle = '#92A8C4';
  ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(lp.specialRules || 'STABILIZE MOTORS THROUGH STORM PHASES', LOGICAL_WIDTH * 0.5, py + 180);

  const barW = 420;
  const barX = LOGICAL_WIDTH * 0.5 - barW * 0.5;
  const barY = py + 212;
  const frac = Math.max(0, Math.min(1, state.levelIntro.timer / Math.max(0.2, state.levelIntro.duration)));
  ctx.fillStyle = '#070C13';
  ctx.fillRect(barX, barY, barW, 8);
  ctx.fillStyle = accent;
  ctx.fillRect(barX, barY, barW * frac, 8);

  ctx.fillStyle = '#7E96B4';
  ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('ENGAGING SYSTEMS... [SPACE / CLICK TO START NOW]', LOGICAL_WIDTH * 0.5, py + 242);

  state.ui.buttons.push({
    id: 'intro_skip',
    x: px,
    y: py,
    w: pw,
    h: ph,
    action: 'SKIP_INTRO',
    enabled: true,
  });
  ctx.restore();
}

function _drawLevelSelectScreen(ctx, state) {
  ctx.fillStyle = 'rgba(4, 7, 13, 0.80)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const pw = 1220;
  const ph = 884;
  const px = (LOGICAL_WIDTH - pw) * 0.5;
  const py = (LOGICAL_HEIGHT - ph) * 0.5;

  _drawMachinePanel(ctx, px, py, pw, ph, 'rgba(0, 229, 255, 0.55)', 0.94);

  ctx.save();
  _drawButton(ctx, state, {
    id: 'levels_back',
    label: '← BACK',
    x: px + 44,
    y: py + 36,
    w: 164,
    h: 48,
    fontSize: 15,
    accent: PALETTE.cyan,
    action: 'GO_MENU',
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('KINETIC STORM  //  20-STAGE PROTOCOL', LOGICAL_WIDTH * 0.5, py + 40);

  ctx.fillStyle = '#F2F8FC';
  ctx.font = '800 32px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SELECT LEVEL', LOGICAL_WIDTH * 0.5, py + 74);

  ctx.fillStyle = '#92A8C4';
  ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('COMPLETE EACH STAGE TO UNLOCK THE NEXT PROTOCOL', LOGICAL_WIDTH * 0.5, py + 104);

  // 5 x 4 Grid for Levels 01..20
  const cols = 5;
  const cardW = 204;
  const cardH = 136;
  const gapX = 24;
  const gapY = 20;
  const gridW = cols * cardW + (cols - 1) * gapX;
  const startX = (LOGICAL_WIDTH - gridW) * 0.5;
  const startY = py + 140;

  const highest = state.progression.highestUnlockedLevel;
  const currentLvl = state.progression.currentLevel;
  const completedSet = new Set(state.progression.completedLevels);
  const bestScores = state.progression.bestScores || {};
  const bestStars = state.progression.bestStars || {};

  for (let i = 0; i < LEVEL_CONFIGS.length; i++) {
    const cfg = LEVEL_CONFIGS[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = startX + col * (cardW + gapX);
    const cy = startY + row * (cardH + gapY);

    const isCompleted = completedSet.has(cfg.id);
    const isUnlocked = cfg.id <= highest;
    const isCurrent = isUnlocked && cfg.id === currentLvl;
    const cardId = `lvl_card_${cfg.id}`;
    const hovered = state.ui.hoveredId === cardId || state.ui.focusedButtonId === cardId;
    const lockedShaking = !isUnlocked && state.ui.lockedCardId === cfg.id && state.ui.lockedCardTimer > 0;
    const shakeX = lockedShaking ? Math.sin(state.ui.lockedCardTimer * 48) * 5 : 0;
    const pulse = isCurrent ? 0.55 + 0.45 * Math.sin(state.gameTime * 5) : 0;

    const borderColor = lockedShaking
      ? PALETTE.red
      : !isUnlocked
      ? hovered
        ? 'rgba(130, 150, 180, 0.5)'
        : 'rgba(85, 102, 126, 0.3)'
      : isCurrent
      ? PALETTE.cyanBright
      : isCompleted
      ? hovered
        ? PALETTE.green
        : 'rgba(0, 230, 118, 0.65)'
      : hovered
      ? PALETTE.cyanBright
      : 'rgba(0, 229, 255, 0.55)';

    ctx.save();
    if (isCurrent || (isUnlocked && hovered)) {
      ctx.shadowColor = isCurrent ? PALETTE.cyanBright : isCompleted ? PALETTE.green : PALETTE.cyan;
      ctx.shadowBlur = isCurrent ? 14 + pulse * 10 : 16;
    }

    const cardGrad = ctx.createLinearGradient(cx + shakeX, cy, cx + shakeX, cy + cardH);
    if (!isUnlocked) {
      cardGrad.addColorStop(0, hovered ? 'rgba(18, 24, 36, 0.84)' : 'rgba(13, 18, 27, 0.78)');
      cardGrad.addColorStop(1, 'rgba(7, 10, 16, 0.86)');
    } else if (hovered || isCurrent) {
      cardGrad.addColorStop(0, 'rgba(26, 41, 62, 0.96)');
      cardGrad.addColorStop(1, 'rgba(11, 18, 29, 0.98)');
    } else {
      cardGrad.addColorStop(0, 'rgba(17, 25, 38, 0.92)');
      cardGrad.addColorStop(1, 'rgba(8, 13, 22, 0.95)');
    }

    _chamferPath(ctx, cx + shakeX, cy, cardW, cardH, 12);
    ctx.fillStyle = cardGrad;
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = isCurrent ? 2.6 : hovered ? 2.4 : 1.7;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Top accent bar
    ctx.fillStyle = !isUnlocked ? '#273242' : isCurrent ? PALETTE.cyanBright : isCompleted ? PALETTE.green : PALETTE.cyan;
    ctx.fillRect(cx + 14 + shakeX, cy + 11, 34, 3);

    // Status icon on top-right
    if (!isUnlocked) {
      _drawLockIcon(ctx, cx + cardW - 24 + shakeX, cy + 25, lockedShaking ? PALETTE.red : '#566982');
    } else if (isCompleted) {
      _drawCheckIcon(ctx, cx + cardW - 24 + shakeX, cy + 23, PALETTE.green);
    } else {
      ctx.beginPath();
      ctx.arc(cx + cardW - 24 + shakeX, cy + 22, isCurrent ? 5.2 : 4.2, 0, Math.PI * 2);
      ctx.fillStyle = isCurrent ? PALETTE.cyanBright : PALETTE.cyan;
      ctx.fill();
    }

    // Level Number
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = !isUnlocked ? '#4C5E75' : isCompleted ? '#E8FFF2' : '#F0F7FF';
    ctx.font = '900 30px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(cfg.code, cx + 16 + shakeX, cy + 42);

    // Current badge
    if (isCurrent) {
      ctx.fillStyle = PALETTE.cyanBright;
      ctx.font = '800 10px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('CURRENT', cx + 64 + shakeX, cy + 40);
    }

    // Level Title
    ctx.fillStyle = !isUnlocked ? '#47586E' : isCompleted ? PALETTE.green : PALETTE.cyanBright;
    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(cfg.title, cx + 16 + shakeX, cy + 72, cardW - 30);

    // Stars + Best Score or Difficulty / Locked tag
    if (isCompleted) {
      const stars = bestStars[cfg.id] || 1;
      for (let sIdx = 0; sIdx < 3; sIdx++) {
        _drawStarIcon(ctx, cx + 24 + sIdx * 18 + shakeX, cy + 96, 6.5, sIdx < stars, PALETTE.amberBright);
      }
      const best = bestScores[cfg.id];
      ctx.fillStyle = '#9BB2CE';
      ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(best ? `${best.toLocaleString()}` : cfg.difficultyLabel, cx + cardW - 14 + shakeX, cy + 97);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#738CA8';
      ctx.font = '600 10.5px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(`COMPLETED • ${cfg.difficultyLabel}`, cx + 16 + shakeX, cy + 118, cardW - 30);
    } else {
      ctx.fillStyle = !isUnlocked ? '#3E4D61' : '#8CA4C2';
      ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(!isUnlocked ? 'LOCKED' : `AVAILABLE • ${cfg.difficultyLabel}`, cx + 16 + shakeX, cy + 104, cardW - 30);
    }

    ctx.restore();

    // Every card is interactive (locked cards play locked cue + shake)
    state.ui.buttons.push({
      id: cardId,
      x: cx,
      y: cy,
      w: cardW,
      h: cardH,
      action: isUnlocked ? `SELECT_LEVEL:${cfg.id}` : `LOCKED_LEVEL:${cfg.id}`,
      enabled: true,
    });
  }

  // Footer Progress Indicator
  const unlockedStr = String(highest).padStart(2, '0');
  const completedStr = String(state.progression.completedLevels.length).padStart(2, '0');
  const totalScore = Object.values(bestScores).reduce((sum, v) => sum + v, 0);
  ctx.fillStyle = '#B8CCE2';
  ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `COMPLETED: ${completedStr} / 20   •   UNLOCKED: ${unlockedStr} / 20   •   CAMPAIGN SCORE: ${totalScore.toLocaleString()}`,
    LOGICAL_WIDTH * 0.5,
    py + ph - 38
  );

  ctx.restore();
}

function _drawLockIcon(ctx, x, y, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 5, 5, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x - 7, y - 4, 14, 11, 2);
  ctx.fill();
  ctx.restore();
}

function _drawCheckIcon(ctx, x, y, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 7, y);
  ctx.lineTo(x - 2, y + 5);
  ctx.lineTo(x + 7, y - 5);
  ctx.stroke();
  ctx.restore();
}

function _drawHowToPlayScreen(ctx, state) {
  ctx.fillStyle = 'rgba(4, 7, 13, 0.80)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const pw = 1140;
  const ph = 780;
  const px = (LOGICAL_WIDTH - pw) * 0.5;
  const py = (LOGICAL_HEIGHT - ph) * 0.5;

  _drawMachinePanel(ctx, px, py, pw, ph, PALETTE.cyan, 0.94);

  ctx.save();
  ctx.fillStyle = PALETTE.cyanBright;
  ctx.font = '800 30px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SYSTEM OPERATION BRIEFING', LOGICAL_WIDTH * 0.5, py + 46);

  ctx.fillStyle = '#92A8C4';
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('POWER SPLIT • MOTORS • POTENTIOMETER • MIRRORS • WIND • STABILITY • WIN / FAILURE', LOGICAL_WIDTH * 0.5, py + 76);

  const cards = [
    {
      title: '1. POTENTIOMETER & POWER SPLIT',
      desc: 'Drag the bottom knob (or hold A / D, ◄ / ►) to split 100% energy between Motor A and Motor B. Align inside the white target bracket.',
      drawIcon: (x, y) => {
        ctx.fillStyle = '#05080E';
        ctx.fillRect(x, y + 26, 94, 10);
        ctx.fillStyle = PALETTE.cyan;
        ctx.fillRect(x, y + 26, 54, 10);
        ctx.fillStyle = PALETTE.amber;
        ctx.fillRect(x + 54, y + 26, 40, 10);
        ctx.beginPath();
        ctx.arc(x + 54, y + 31, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#4A5E7A';
        ctx.fill();
        ctx.strokeStyle = PALETTE.green;
        ctx.lineWidth = 2;
        ctx.stroke();
      },
    },
    {
      title: '2. MOTOR A (CYAN) & MOTOR B (AMBER)',
      desc: 'Left Motor A runs on Cyan power; Right Motor B runs on Amber power. Match Target Split to control RPM and prevent thermal LOAD overload.',
      drawIcon: (x, y) => {
        ctx.beginPath();
        ctx.arc(x + 26, y + 31, 16, 0, Math.PI * 2);
        ctx.strokeStyle = PALETTE.cyan;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x + 68, y + 31, 16, 0, Math.PI * 2);
        ctx.strokeStyle = PALETTE.amber;
        ctx.stroke();
        ctx.fillStyle = '#E8F2FC';
        ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('A', x + 26, y + 32);
        ctx.fillText('B', x + 68, y + 32);
      },
    },
    {
      title: '3. MIRRORS (0° ↔ 45°) [Q / E]',
      desc: 'Click either triangular mirror wing (or press Q for Left A / E for Right B) to pivot 45° and deflect storm shear into the central core.',
      drawIcon: (x, y) => {
        ctx.save();
        ctx.translate(x + 48, y + 32);
        ctx.rotate(-0.45);
        ctx.fillStyle = 'rgba(0, 229, 255, 0.25)';
        ctx.strokeStyle = PALETTE.cyanBright;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-26, -18);
        ctx.lineTo(26, -8);
        ctx.lineTo(26, 8);
        ctx.lineTo(-26, 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
    },
    {
      title: '4. WIND & STORM GUSTS',
      desc: 'Watch WIND speed, direction (W→E / E←W), and GUST INCOMING alerts. Strong gusts raise motor load; lulls shift required balance.',
      drawIcon: (x, y) => {
        ctx.strokeStyle = PALETTE.red;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x + 48, y + 10);
        ctx.lineTo(x + 70, y + 48);
        ctx.lineTo(x + 26, y + 48);
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = PALETTE.red;
        ctx.font = '900 18px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', x + 48, y + 36);
      },
    },
    {
      title: '5. STABILITY, WIN & FAILURE',
      desc: 'WIN: Hold targets & mirror alignments across all phases until the green progress bar completes. FAIL: Stability drops to 0% (System Stall) or time expires.',
      drawIcon: (x, y) => {
        ctx.strokeStyle = PALETTE.green;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i <= 18; i++) {
          const wx = x + 6 + i * 4.5;
          const wy = y + 31 + Math.sin(i * 0.85) * 12;
          if (i === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      },
    },
  ];

  let sy = py + 104;
  for (const c of cards) {
    _drawMachinePanel(ctx, px + 44, sy, pw - 88, 102, 'rgba(120, 155, 195, 0.36)', 0.88);
    c.drawIcon(px + 66, sy + 20);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#F0F6FC';
    ctx.font = '800 17px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(c.title, px + 186, sy + 32);

    ctx.fillStyle = '#A8BDD8';
    ctx.font = '500 14.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(c.desc, px + 186, sy + 64, pw - 252);
    sy += 114;
  }

  _drawButton(ctx, state, {
    id: 'howto_begin',
    label: 'START MISSION',
    x: LOGICAL_WIDTH * 0.5 - 290,
    y: py + ph - 82,
    w: 270,
    h: 54,
    accent: PALETTE.green,
    action: 'START_CURRENT_LEVEL',
  });

  _drawButton(ctx, state, {
    id: 'howto_back',
    label: 'BACK',
    x: LOGICAL_WIDTH * 0.5 + 20,
    y: py + ph - 82,
    w: 240,
    h: 54,
    accent: PALETTE.metalHighlight,
    action: 'GO_MENU',
  });
  ctx.restore();
}

function _drawSettingsScreen(ctx, state) {
  ctx.fillStyle = 'rgba(4, 7, 13, 0.80)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const pw = 840;
  const ph = 810;
  const px = (LOGICAL_WIDTH - pw) * 0.5;
  const py = (LOGICAL_HEIGHT - ph) * 0.5;
  const s = state.settings;

  _drawMachinePanel(ctx, px, py, pw, ph, 'rgba(130, 165, 205, 0.6)', 0.94);

  ctx.save();
  ctx.fillStyle = '#F0F6FC';
  ctx.font = '800 28px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SYSTEM SETTINGS', LOGICAL_WIDTH * 0.5, py + 44);

  const rows = [
    { label: 'AUDIO SYSTEM', value: s.audioEnabled ? 'ENABLED' : 'MUTED', id: 'set_audio', action: 'TOGGLE_AUDIO', accent: s.audioEnabled ? PALETTE.cyan : PALETTE.amber },
    { label: 'MASTER VOLUME', value: `${Math.round(s.masterVolume * 100)}%`, ratio: s.masterVolume, id: 'set_vol', action: 'CYCLE_VOLUME', accent: PALETTE.cyan },
    { label: 'MUSIC VOLUME', value: `${Math.round((s.musicVolume ?? 0.88) * 100)}%`, ratio: s.musicVolume ?? 0.88, id: 'set_music', action: 'CYCLE_MUSIC_VOLUME', accent: PALETTE.cyan },
    { label: 'SFX VOLUME', value: `${Math.round((s.sfxVolume ?? 0.9) * 100)}%`, ratio: s.sfxVolume ?? 0.9, id: 'set_sfx', action: 'CYCLE_SFX_VOLUME', accent: PALETTE.amber },
    { label: 'MUTE MUSIC', value: s.muteMusic ? 'MUTED' : 'ACTIVE', id: 'set_mute_music', action: 'TOGGLE_MUTE_MUSIC', accent: s.muteMusic ? PALETTE.red : PALETTE.cyan },
    { label: 'MUTE SFX', value: s.muteSfx ? 'MUTED' : 'ACTIVE', id: 'set_mute_sfx', action: 'TOGGLE_MUTE_SFX', accent: s.muteSfx ? PALETTE.red : PALETTE.amber },
    { label: 'SCREEN SHAKE', value: s.screenShake >= 0.9 ? 'FULL' : s.screenShake > 0.1 ? 'REDUCED' : 'OFF', id: 'set_shake', action: 'CYCLE_SHAKE', accent: PALETTE.amber },
    { label: 'POTENTIOMETER SENSITIVITY', value: s.sensitivity > 1.15 ? 'HIGH' : s.sensitivity < 0.85 ? 'LOW' : 'STANDARD', id: 'set_sens', action: 'CYCLE_SENSITIVITY', accent: PALETTE.cyan },
    { label: 'GRAPHICS QUALITY', value: s.graphicsQuality === 'BALANCED' ? 'BALANCED' : 'HIGH', id: 'set_gfx', action: 'CYCLE_GRAPHICS', accent: PALETTE.green },
  ];

  let ry = py + 84;
  for (const r of rows) {
    _drawMachinePanel(ctx, px + 44, ry, pw - 88, 60, 'rgba(110, 145, 185, 0.35)', 0.88);
    ctx.fillStyle = '#B0C4DD';
    ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(r.label, px + 70, ry + 30);

    if (typeof r.ratio === 'number') {
      const bx = px + 360;
      const by = ry + 25;
      const bw = 200;
      ctx.fillStyle = '#070B12';
      ctx.fillRect(bx, by, bw, 10);
      ctx.fillStyle = r.accent;
      ctx.fillRect(bx, by, bw * Math.max(0, Math.min(1, r.ratio)), 10);
    }

    _drawButton(ctx, state, {
      id: r.id,
      label: r.value,
      x: px + pw - 236,
      y: ry + 9,
      w: 168,
      h: 42,
      fontSize: 14,
      accent: r.accent,
      action: r.action,
    });
    ry += 68;
  }

  _drawButton(ctx, state, {
    id: 'settings_back',
    label: 'RETURN TO MENU',
    x: LOGICAL_WIDTH * 0.5 - 150,
    y: py + ph - 76,
    w: 300,
    h: 50,
    accent: PALETTE.cyan,
    action: 'GO_MENU',
  });
  ctx.restore();
}

function _drawPausedOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(4, 7, 13, 0.72)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const pw = 500;
  const ph = 450;
  const px = (LOGICAL_WIDTH - pw) * 0.5;
  const py = (LOGICAL_HEIGHT - ph) * 0.5;

  _drawMachinePanel(ctx, px, py, pw, ph, PALETTE.cyan, 0.94);

  ctx.save();
  ctx.fillStyle = '#F0F6FC';
  ctx.font = '800 30px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SYSTEM PAUSED', LOGICAL_WIDTH * 0.5, py + 58);

  _drawButton(ctx, state, { id: 'pause_resume', label: 'RESUME', x: LOGICAL_WIDTH * 0.5 - 150, y: py + 112, w: 300, h: 52, accent: PALETTE.cyan, action: 'RESUME' });
  _drawButton(ctx, state, { id: 'pause_restart', label: 'RESTART LEVEL', x: LOGICAL_WIDTH * 0.5 - 150, y: py + 180, w: 300, h: 52, accent: PALETTE.amber, action: 'RESTART' });
  _drawButton(ctx, state, { id: 'pause_levels', label: 'LEVEL SELECT', x: LOGICAL_WIDTH * 0.5 - 150, y: py + 248, w: 300, h: 52, accent: PALETTE.cyan, action: 'OPEN_LEVEL_SELECT' });
  _drawButton(ctx, state, { id: 'pause_menu', label: 'MAIN MENU', x: LOGICAL_WIDTH * 0.5 - 150, y: py + 316, w: 300, h: 52, accent: PALETTE.metalHighlight, action: 'GO_MENU' });
  ctx.restore();
}

function _drawWinOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(4, 8, 14, 0.72)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const pw = 720;
  const ph = 610;
  const px = (LOGICAL_WIDTH - pw) * 0.5;
  const py = (LOGICAL_HEIGHT - ph) * 0.5;

  _drawMachinePanel(ctx, px, py, pw, ph, PALETTE.green, 0.94);

  ctx.save();
  const lvlCode = String(state.level).padStart(2, '0');
  const res = state.lastRunResult || {
    score: 5000,
    bestScore: 5000,
    isNewBest: false,
    stars: 3,
    avgStability: Math.round(state.stability),
    accuracy: 90,
    completionTime: state.metrics.completionTime,
  };

  ctx.fillStyle = PALETTE.green;
  ctx.font = '900 36px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SYSTEM STABILIZED', LOGICAL_WIDTH * 0.5, py + 48);

  ctx.fillStyle = '#E8F4FC';
  ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`LEVEL ${lvlCode} COMPLETE`, LOGICAL_WIDTH * 0.5, py + 84);

  // 3-Star Rating Row
  for (let i = 0; i < 3; i++) {
    _drawStarIcon(ctx, LOGICAL_WIDTH * 0.5 - 48 + i * 48, py + 124, 17, i < res.stars, PALETTE.amberBright);
  }

  if (state.newlyUnlockedLevel) {
    const nextCode = String(state.newlyUnlockedLevel).padStart(2, '0');
    const pulse = 0.7 + 0.3 * Math.sin(state.gameTime * 8);
    ctx.fillStyle = PALETTE.cyanBright;
    ctx.globalAlpha = pulse;
    ctx.font = '800 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`NEXT LEVEL UNLOCKED  —  LEVEL ${nextCode}`, LOGICAL_WIDTH * 0.5, py + 162);
    ctx.globalAlpha = 1;
  } else if (state.level === 20) {
    ctx.fillStyle = PALETTE.amberBright;
    ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('ALL 20 STORM PROTOCOLS MASTERED — CAMPAIGN COMPLETE', LOGICAL_WIDTH * 0.5, py + 162);
  } else if (res.isNewBest) {
    ctx.fillStyle = PALETTE.amberBright;
    ctx.font = '800 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('NEW PERSONAL BEST RECORD', LOGICAL_WIDTH * 0.5, py + 162);
  }

  const stats = [
    ['SCORE', `${res.score.toLocaleString()}`, `BEST: ${res.bestScore.toLocaleString()}`],
    ['TIME', `${res.completionTime.toFixed(1)}s`, `GUSTS SURVIVED: ${state.metrics.gustsSurvived}`],
    ['STABILITY', `${res.avgStability}%`, `MIN: ${Math.round(state.metrics.minStability)}%`],
    ['ACCURACY', `${res.accuracy}%`, `MIRROR MOVES: ${state.metrics.mirrorSwitches}`],
  ];

  for (let i = 0; i < stats.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const sx = px + 58 + col * 310;
    const ry = py + 188 + row * 98;

    _drawMachinePanel(ctx, sx, ry, 294, 82, 'rgba(0, 230, 118, 0.42)', 0.9);
    ctx.fillStyle = '#9BB2CE';
    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(stats[i][0], sx + 18, ry + 23);

    ctx.fillStyle = i === 0 ? PALETTE.amberBright : PALETTE.green;
    ctx.font = '900 26px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(stats[i][1], sx + 18, ry + 54);

    ctx.fillStyle = '#7E96B4';
    ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(stats[i][2], sx + 276, ry + 23);
  }

  if (state.level < 20) {
    _drawButton(ctx, state, {
      id: 'win_next',
      label: 'NEXT LEVEL',
      x: LOGICAL_WIDTH * 0.5 - 280,
      y: py + ph - 148,
      w: 265,
      h: 54,
      accent: PALETTE.green,
      action: 'START_NEXT_LEVEL',
    });
    _drawButton(ctx, state, {
      id: 'win_levels',
      label: 'LEVEL SELECT',
      x: LOGICAL_WIDTH * 0.5 + 15,
      y: py + ph - 148,
      w: 265,
      h: 54,
      accent: PALETTE.cyan,
      action: 'OPEN_LEVEL_SELECT',
    });
  } else {
    _drawButton(ctx, state, {
      id: 'win_replay20',
      label: 'REPLAY FINALE',
      x: LOGICAL_WIDTH * 0.5 - 280,
      y: py + ph - 148,
      w: 265,
      h: 54,
      accent: PALETTE.green,
      action: 'RESTART',
    });
    _drawButton(ctx, state, {
      id: 'win_levels20',
      label: 'LEVEL SELECT',
      x: LOGICAL_WIDTH * 0.5 + 15,
      y: py + ph - 148,
      w: 265,
      h: 54,
      accent: PALETTE.cyan,
      action: 'OPEN_LEVEL_SELECT',
    });
  }

  _drawButton(ctx, state, {
    id: 'win_replay',
    label: 'REPLAY',
    x: LOGICAL_WIDTH * 0.5 - 220,
    y: py + ph - 76,
    w: 205,
    h: 46,
    fontSize: 15,
    accent: PALETTE.amber,
    action: 'RESTART',
  });

  _drawButton(ctx, state, {
    id: 'win_menu',
    label: 'MAIN MENU',
    x: LOGICAL_WIDTH * 0.5 + 15,
    y: py + ph - 76,
    w: 205,
    h: 46,
    fontSize: 15,
    accent: PALETTE.metalHighlight,
    action: 'GO_MENU',
  });
  ctx.restore();
}

function _drawLoseOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(12, 4, 7, 0.76)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const pw = 640;
  const ph = 420;
  const px = (LOGICAL_WIDTH - pw) * 0.5;
  const py = (LOGICAL_HEIGHT - ph) * 0.5;

  _drawMachinePanel(ctx, px, py, pw, ph, PALETTE.red, 0.95);

  ctx.save();
  const lvlCode = String(state.level).padStart(2, '0');
  ctx.fillStyle = PALETTE.red;
  ctx.font = '900 40px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SYSTEM FAILURE', LOGICAL_WIDTH * 0.5, py + 62);

  ctx.fillStyle = '#FFD4DC';
  ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`STABILITY CRITICAL  •  LEVEL ${lvlCode} FAILED`, LOGICAL_WIDTH * 0.5, py + 106);

  ctx.fillStyle = '#B8C8DC';
  ctx.font = '600 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`PRIMARY CAUSE: ${state.stabilityReason}`, LOGICAL_WIDTH * 0.5, py + 152);

  _drawButton(ctx, state, {
    id: 'lose_retry',
    label: 'RETRY',
    x: LOGICAL_WIDTH * 0.5 - 250,
    y: py + 212,
    w: 240,
    h: 58,
    accent: PALETTE.red,
    action: 'RESTART',
  });

  _drawButton(ctx, state, {
    id: 'lose_levels',
    label: 'LEVEL SELECT',
    x: LOGICAL_WIDTH * 0.5 + 10,
    y: py + 212,
    w: 240,
    h: 58,
    accent: PALETTE.cyan,
    action: 'OPEN_LEVEL_SELECT',
  });

  _drawButton(ctx, state, {
    id: 'lose_menu',
    label: 'MAIN MENU',
    x: LOGICAL_WIDTH * 0.5 - 120,
    y: py + 296,
    w: 240,
    h: 46,
    fontSize: 15,
    accent: PALETTE.metalHighlight,
    action: 'GO_MENU',
  });
  ctx.restore();
}
