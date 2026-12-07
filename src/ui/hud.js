import { PALETTE, isPlayingMode } from '../state.js';

/**
 * Integrated Spacecraft / Industrial Machine Control Frame HUD:
 * - Preserves all data, labels, placement & interactive hitboxes
 * - Connects Top Bar into one overhead structural gantry frame
 * - Connects TARGET SPLIT into the central machine's upper hydraulic spine
 * - Uses darker smoked-glass & metallic borders so the Machine stays the brightest hero
 * - Keeps GUST MONITOR calm until a gust approaches or strikes
 */
export function drawHUD(ctx, state) {
  _drawOverheadFrameBridge(ctx);
  _drawTopLeftTitle(ctx);
  _drawTopCenterPods(ctx, state);
  _drawTopRightWindAndButtons(ctx, state);
  _drawMotorPod(ctx, state, state.motorA, 52, 266, 334, 214, 'A');
  _drawMotorPod(ctx, state, state.motorB, 1534, 266, 334, 214, 'B');
  _drawBottomLeftGust(ctx, state);
  _drawBottomRightStability(ctx, state);
}

function _drawOverheadFrameBridge(ctx) {
  // Subtle brushed steel structural rail linking Top Left -> Top Center -> Top Right
  ctx.save();
  ctx.fillStyle = '#0D131D';
  ctx.strokeStyle = 'rgba(95, 125, 165, 0.32)';
  ctx.lineWidth = 1.6;
  ctx.fillRect(0, 0, 1920, 14);
  ctx.beginPath();
  ctx.moveTo(560, 48);
  ctx.lineTo(766, 48);
  ctx.moveTo(1154, 48);
  ctx.lineTo(1218, 48);
  ctx.stroke();
  ctx.restore();
}

function _drawChamferPath(ctx, x, y, w, h, cut = 14) {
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

function _drawMachineControlFrame(ctx, x, y, w, h, borderColor, glowColor = null, cut = 14) {
  ctx.save();
  // Smoked translucent dark glass + metallic edge (subtle so machine dominates)
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, 'rgba(13, 19, 29, 0.84)');
  bg.addColorStop(1, 'rgba(5, 8, 13, 0.90)');

  if (glowColor) {
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 12;
  }

  _drawChamferPath(ctx, x, y, w, h, cut);
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Thin brushed metal top highlight
  ctx.strokeStyle = 'rgba(200, 226, 255, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + cut + 4, y + 2);
  ctx.lineTo(x + w - cut - 4, y + 2);
  ctx.stroke();
  ctx.restore();
}

function _drawTopLeftTitle(ctx) {
  _drawMachineControlFrame(ctx, 18, 16, 66, 66, 'rgba(0, 229, 255, 0.55)', null, 10);
  ctx.save();
  ctx.strokeStyle = PALETTE.cyanBright;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const ox of [44, 60]) {
    ctx.beginPath();
    ctx.moveTo(ox + 6, 36);
    ctx.lineTo(ox - 6, 49);
    ctx.lineTo(ox + 6, 62);
    ctx.stroke();
  }

  _drawMachineControlFrame(ctx, 90, 16, 476, 66, 'rgba(110, 145, 185, 0.4)', null, 12);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = 'italic 900 35px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#E6EFF8';
  ctx.fillText('KINETIC', 112, 41);

  ctx.save();
  ctx.shadowColor = '#FF334B';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#FF3852';
  ctx.fillText('STORM', 268, 41);
  ctx.restore();

  ctx.fillStyle = '#B0C4DC';
  ctx.font = '600 13.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Balance the machine. Survive the storm.', 114, 68);
  ctx.restore();
}

function _drawTopCenterPods(ctx, state) {
  const lp = state.levelParams || {};
  const levelAccent = state.level <= 5 ? PALETTE.cyan : state.level <= 15 ? PALETTE.amber : PALETTE.red;
  const lvlCode = String(state.level).padStart(2, '0');
  _drawMachineControlFrame(ctx, 766, 14, 388, 72, 'rgba(120, 155, 195, 0.45)', null, 14);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#EBF3FA';
  ctx.font = '800 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`LEVEL ${lvlCode} / 20`, 960, 38);

  ctx.fillStyle = levelAccent;
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  const subLabel = `${lp.title || 'CALIBRATION'}  •  ${lp.difficultyLabel || 'NORMAL'}`;
  ctx.fillText(subLabel, 960, 65, 356);

  // Structural bracket links connecting LEVEL pod -> TARGET SPLIT pod -> Central Hub Spine
  ctx.strokeStyle = '#3B4E67';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(890, 86);
  ctx.lineTo(890, 98);
  ctx.moveTo(1030, 86);
  ctx.lineTo(1030, 98);
  ctx.stroke();

  const isShiftWarn = state.targetShiftCountdown > 0;
  const potErr = Math.abs(state.potentiometer.value - state.targetA);
  const tol = state.levelParams ? state.levelParams.tolerance : 7.0;
  const inTarget = potErr <= tol;
  const splitBorder = isShiftWarn
    ? 'rgba(255, 145, 0, 0.82)'
    : inTarget
    ? 'rgba(0, 230, 118, 0.68)'
    : potErr > 15
    ? 'rgba(255, 145, 0, 0.65)'
    : 'rgba(0, 229, 255, 0.55)';
  _drawMachineControlFrame(
    ctx,
    728,
    96,
    464,
    114,
    splitBorder,
    isShiftWarn ? PALETTE.amberGlow : inTarget ? PALETTE.greenGlow : null,
    14
  );

  ctx.fillStyle = isShiftWarn ? PALETTE.amberBright : inTarget ? PALETTE.green : '#C9DCF0';
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(
    isShiftWarn
      ? `TARGET SHIFT IN ${state.targetShiftCountdown.toFixed(1)}s:`
      : inTarget
      ? 'TARGET SPLIT  •  LOCKED'
      : 'TARGET SPLIT:',
    960,
    116
  );

  ctx.font = '900 26px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.cyan;
  ctx.fillText(`A ${state.targetA}%`, 944, 144);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7D95B2';
  ctx.fillText('/', 960, 144);

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText(`B ${state.targetB}%`, 976, 144);

  ctx.textAlign = 'center';
  ctx.fillStyle = isShiftWarn ? PALETTE.amberBright : '#9EB6D2';
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(state.levelData.instruction, 960, 174, 424);

  const barX = 762;
  const barY = 191;
  const barW = 396;
  ctx.fillStyle = '#060A10';
  ctx.fillRect(barX, barY, barW, 8);
  const prog = Math.max(0.02, state.levelData.overallProgress);
  const pGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  pGrad.addColorStop(0, PALETTE.cyan);
  pGrad.addColorStop(1, PALETTE.green);
  ctx.fillStyle = pGrad;
  ctx.fillRect(barX, barY, barW * prog, 8);
  ctx.restore();
}

function _drawTopRightWindAndButtons(ctx, state) {
  const windPct = Math.round(state.windIntensity);
  const isGust = state.windPhase === 'GUST' || state.windPhase === 'GUST_WARNING';
  const borderColor = isGust ? 'rgba(255, 145, 0, 0.7)' : 'rgba(0, 229, 255, 0.45)';

  _drawMachineControlFrame(ctx, 1218, 16, 488, 66, borderColor, isGust ? PALETTE.amberGlow : null, 12);

  ctx.save();
  ctx.strokeStyle = PALETTE.cyanBright;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const wy = 38 + i * 10;
    ctx.beginPath();
    ctx.moveTo(1240, wy);
    ctx.lineTo(1276 + (i === 1 ? 8 : 0), wy);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(1274, 34, 5, Math.PI * 0.5, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#D0E0F2';
  ctx.font = '800 17px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('WIND', 1296, 40);

  ctx.fillStyle = state.windDirection >= 0 ? PALETTE.cyanBright : PALETTE.amberBright;
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(state.windDirection >= 0 ? 'W → E' : 'E ← W', 1296, 61);

  const segCount = 8;
  const active = Math.round((windPct / 100) * segCount);
  for (let i = 0; i < segCount; i++) {
    const sx = 1372 + i * 24;
    const sy = 36;
    ctx.beginPath();
    ctx.moveTo(sx + 6, sy);
    ctx.lineTo(sx + 22, sy);
    ctx.lineTo(sx + 16, sy + 24);
    ctx.lineTo(sx, sy + 24);
    ctx.closePath();
    ctx.fillStyle =
      i >= active
        ? '#172130'
        : i >= 6
        ? PALETTE.red
        : i >= 4
        ? PALETTE.amber
        : PALETTE.cyan;
    ctx.fill();
  }

  ctx.fillStyle = windPct > 65 ? PALETTE.amberBright : '#E8F2FC';
  ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${windPct}%`, 1684, 50);

  const circleBtns = [
    { id: 'hud_pause', cx: 1746, cy: 49, r: 29, action: 'PAUSE', icon: 'PAUSE' },
    { id: 'hud_restart', cx: 1814, cy: 49, r: 29, action: 'RESTART', icon: 'RESTART' },
    { id: 'hud_audio', cx: 1876, cy: 49, r: 22, action: 'TOGGLE_AUDIO', icon: 'AUDIO' },
  ];

  for (const b of circleBtns) {
    const hovered = state.ui.hoveredId === b.id || state.ui.focusedButtonId === b.id;
    const pressed = state.ui.activeId === b.id;
    const grad = ctx.createRadialGradient(b.cx - 8, b.cy - 8, 2, b.cx, b.cy, b.r);
    grad.addColorStop(0, pressed ? '#4A6282' : hovered ? '#3B4F6B' : '#243144');
    grad.addColorStop(1, '#0A0F17');

    ctx.beginPath();
    ctx.arc(b.cx, b.cy, pressed ? b.r - 1.5 : b.r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = hovered ? 2.6 : 1.8;
    ctx.strokeStyle = hovered ? PALETTE.cyan : '#526885';
    ctx.stroke();

    ctx.fillStyle = '#E8F2FC';
    ctx.strokeStyle = '#E8F2FC';
    if (b.icon === 'PAUSE') {
      ctx.fillRect(b.cx - 7, b.cy - 10, 5, 20);
      ctx.fillRect(b.cx + 2, b.cy - 10, 5, 20);
    } else if (b.icon === 'RESTART') {
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 11, -Math.PI * 0.25, Math.PI * 1.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(b.cx + 6, b.cy - 12);
      ctx.lineTo(b.cx + 13, b.cy - 6);
      ctx.lineTo(b.cx + 4, b.cy - 3);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.font = '800 10px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = state.settings.audioEnabled ? PALETTE.cyan : PALETTE.amber;
      ctx.fillText(state.settings.audioEnabled ? 'SFX' : 'MUTE', b.cx, b.cy + 1);
    }

    if (isPlayingMode(state.mode)) {
      state.ui.buttons.push({
        id: b.id,
        x: b.cx - b.r,
        y: b.cy - b.r,
        w: b.r * 2,
        h: b.r * 2,
        action: b.action,
        enabled: true,
      });
    }
  }
  ctx.restore();
}

function _drawMotorPod(ctx, state, motor, x, y, w, h, side) {
  const isA = side === 'A';
  const accent = isA ? PALETTE.cyan : PALETTE.amber;
  const border = isA ? 'rgba(0, 229, 255, 0.52)' : 'rgba(255, 145, 0, 0.52)';
  const targetPower = isA ? state.targetA : state.targetB;

  // Integrated brushed-steel mounting bracket connecting pod to side bay frame
  ctx.save();
  ctx.fillStyle = '#141D2A';
  ctx.strokeStyle = '#384A63';
  ctx.lineWidth = 1.6;
  const bracketX = isA ? 0 : x + w;
  const bracketW = isA ? x : 1920 - (x + w);
  ctx.fillRect(bracketX, y + 72, bracketW, 70);
  ctx.strokeRect(bracketX, y + 72, bracketW, 70);
  ctx.restore();

  _drawMachineControlFrame(ctx, x, y, w, h, border, null, 16);

  ctx.save();
  const icx = x + 46;
  const icy = y + 40;
  ctx.save();
  ctx.translate(icx, icy);
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fillStyle = isA ? 'rgba(0, 229, 255, 0.14)' : 'rgba(255, 145, 0, 0.14)';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.rotate(motor.angle);
  ctx.fillStyle = accent;
  for (let i = 0; i < 3; i++) {
    ctx.rotate((Math.PI * 2) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 13, -0.35, 0.35);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = '#E6EFF8';
  ctx.font = '800 22px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`MOTOR ${side}`, x + 78, y + 41);

  const overloadThreshold = state.levelParams ? state.levelParams.overloadThreshold || 84 : 84;
  const isOverloaded = motor.load >= overloadThreshold;

  ctx.textAlign = 'right';
  const pulseLed = 0.6 + 0.4 * Math.sin(state.gameTime * (isOverloaded ? 12 : 4));
  ctx.fillStyle = isOverloaded ? PALETTE.red : accent;
  ctx.globalAlpha = pulseLed;
  ctx.beginPath();
  ctx.arc(x + w - 84, y + 40, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(isOverloaded ? 'OVERLOAD' : `${Math.round(motor.power)}% PWR`, x + w - 24, y + 41);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#92A8C4';
  ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('RPM', x + 28, y + 92);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#EEF5FC';
  ctx.font = '800 30px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${Math.round(motor.rpm)}`, x + w - 28, y + 92);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#92A8C4';
  ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('LOAD', x + 28, y + 136);

  ctx.textAlign = 'right';
  const loadPct = Math.round(motor.load);
  ctx.fillStyle = isOverloaded ? PALETTE.red : loadPct > overloadThreshold - 8 ? PALETTE.amberBright : '#EEF5FC';
  ctx.font = '800 30px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${loadPct}%`, x + w - 28, y + 136);

  const bx = x + 26;
  const by = y + 168;
  const bw = w - 52;
  const bh = 18;

  ctx.fillStyle = '#06090F';
  ctx.strokeStyle = '#2B3B50';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 9);
  ctx.fill();
  ctx.stroke();

  const fillW = Math.max(10, (bw - 4) * (motor.power / 100));
  ctx.save();
  ctx.shadowColor = accent;
  ctx.shadowBlur = 10;
  ctx.fillStyle = motor.stress > 0.78 ? PALETTE.red : accent;
  ctx.beginPath();
  ctx.roundRect(bx + 2, by + 2, fillW, bh - 4, 7);
  ctx.fill();
  ctx.restore();

  const tx = bx + (targetPower / 100) * bw;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(tx, by - 4);
  ctx.lineTo(tx, by + bh + 4);
  ctx.stroke();

  ctx.restore();
}

function _drawBottomLeftGust(ctx, state) {
  const x = 22;
  const y = 924;
  const w = 312;
  const h = 128;

  const isGust = state.windPhase === 'GUST' || state.windPhase === 'GUST_WARNING';
  const isLull = state.windPhase === 'LULL' || state.windPhase === 'LULL_WARNING';
  const pulse = 0.5 + 0.5 * Math.sin(state.gameTime * 9);

  // Calm state stays understated; gust warning/active flares dramatically!
  const border = isGust
    ? PALETTE.red
    : isLull
    ? PALETTE.amber
    : 'rgba(180, 70, 90, 0.45)';
  const glow = isGust ? PALETTE.redGlow : isLull ? PALETTE.amberGlow : null;

  _drawMachineControlFrame(ctx, x, y, w, h, border, glow, 14);

  ctx.save();
  const tx = x + 54;
  const ty = y + 64;
  ctx.strokeStyle = isGust ? PALETTE.red : isLull ? PALETTE.amber : '#A84A58';
  ctx.lineWidth = 3.0;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(tx, ty - 28);
  ctx.lineTo(tx + 30, ty + 24);
  ctx.lineTo(tx - 30, ty + 24);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = isGust ? PALETTE.red : isLull ? PALETTE.amber : '#A84A58';
  ctx.font = '900 26px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', tx, ty + 6);

  const title =
    state.windPhase === 'GUST_WARNING'
      ? `GUST IN ${state.gustCountdown.toFixed(1)}s`
      : state.windPhase === 'GUST'
      ? 'GUST ACTIVE'
      : state.windPhase === 'LULL_WARNING'
      ? `LULL IN ${state.gustCountdown.toFixed(1)}s`
      : state.windPhase === 'LULL'
      ? 'WIND LULL'
      : 'GUST MONITOR';

  ctx.fillStyle = isGust ? '#FF7589' : isLull ? PALETTE.amberBright : '#B86A78';
  ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 104, y + 46);

  const stripeCount = 6;
  const lit = isGust ? stripeCount : Math.max(1, Math.round((state.windIntensity / 100) * stripeCount));
  for (let i = 0; i < stripeCount; i++) {
    const sx = x + 106 + i * 30;
    const sy = y + 68;
    ctx.beginPath();
    ctx.moveTo(sx + 8, sy);
    ctx.lineTo(sx + 26, sy);
    ctx.lineTo(sx + 18, sy + 18);
    ctx.lineTo(sx, sy + 18);
    ctx.closePath();
    ctx.fillStyle =
      i < lit
        ? isGust
          ? PALETTE.red
          : isLull
          ? PALETTE.amber
          : '#9A4050'
        : '#1B1116';
    ctx.globalAlpha = isGust && i < lit ? 0.65 + pulse * 0.35 : 0.9;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Compact Gust Warning Waveform (subtle when calm, energetic during gust/warning)
  const gwX = x + 106;
  const gwY = y + 104;
  const gwW = 178;
  const gwAmp = isGust ? 7.5 : isLull ? 4.0 : 1.6;
  const gwFreq = isGust ? 14 : 5;
  ctx.strokeStyle = isGust ? PALETTE.red : isLull ? PALETTE.amber : 'rgba(180, 80, 95, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const px = gwX + (i / 24) * gwW;
    const py = gwY + Math.sin(state.gameTime * gwFreq + i * 0.65) * gwAmp;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

function _drawBottomRightStability(ctx, state) {
  const x = 1586;
  const y = 924;
  const w = 312;
  const h = 128;

  const stab = Math.round(state.stability);
  const color = stab >= 65 ? PALETTE.green : stab >= 32 ? PALETTE.amber : PALETTE.red;
  const glow = stab < 32 ? PALETTE.redGlow : null;

  _drawMachineControlFrame(
    ctx,
    x,
    y,
    w,
    h,
    stab < 32 ? PALETTE.red : stab < 65 ? 'rgba(255, 145, 0, 0.6)' : 'rgba(0, 230, 118, 0.45)',
    glow,
    14
  );

  ctx.save();
  const wx = x + 18;
  const wy = y + 62;
  const ww = 92;
  const wh = 44;

  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  const wave = state.stabilityWave;
  for (let i = 0; i < wave.length; i++) {
    const px = wx + (i / (wave.length - 1)) * ww;
    const py = wy + wave[i] * wh * 0.62;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#E4EFFA';
  ctx.font = '800 16px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('STABILITY', x + 122, y + 32);

  ctx.fillStyle = '#F2F8FC';
  ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${stab}%`, x + w - 18, y + 32);

  const bx = x + 122;
  const by = y + 58;
  const bw = w - 142;
  const bh = 13;
  ctx.fillStyle = '#060A10';
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = color;
  ctx.fillRect(bx, by, bw * (stab / 100), bh);

  ctx.fillStyle = color;
  ctx.font = '800 11.5px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.stabilityReason, x + 122, y + 96, w - 140);

  ctx.restore();
}
