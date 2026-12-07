import { PALETTE } from '../state.js';

/**
 * Draws the Left / Right Heavy Rotary Motor Pedestal Assembly and the 3D-shaded
 * ribbed S-bend glass-and-plasma energy conduit linking each Motor Pod to the center.
 * Returns an arrival pulse strength [0..1] when a periodic energy wave reaches the machine.
 */
export function drawMotorPedestalAndConduit(ctx, motor, podX, podY, baseX, baseY, side, state) {
  const isA = side === 'A';
  const sign = isA ? 1 : -1;
  const primary = isA ? PALETTE.cyan : PALETTE.amber;
  const bright = isA ? PALETTE.cyanBright : PALETTE.amberBright;
  const glow = isA ? PALETTE.cyanGlow : PALETTE.amberGlow;

  const powerNorm = Math.max(0.08, motor.power / 100);
  const flickerDim = 1 - motor.flicker * 0.65;
  const stalled = state.loseSequence.active && state.loseSequence.progress > 0.72;
  const isGustUnstable = state.windPhase === 'GUST' && !state.winSequence.active;

  // Periodic traveling energy surge wave along the conduit (Section 7)
  const pulsePhase = ((state.gameTime * (0.55 + powerNorm * 0.85) + (isA ? 0 : 0.48)) % 1);
  const arrivalPulse = stalled ? 0 : Math.max(0, 1 - Math.abs(pulsePhase - 0.92) * 10) * powerNorm;

  ctx.save();

  // 1. Heavy 3D Ribbed S-Curve Energy Conduit (Pod -> Motor Base)
  const startX = podX;
  const startY = podY;
  const endX = baseX - sign * 108;
  const endY = baseY - 10;
  const cp1x = startX + sign * 92;
  const cp1y = startY + 6;
  const cp2x = endX - sign * 82;
  const cp2y = endY;

  ctx.lineCap = 'round';

  // Cast shadow beneath conduit
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.lineWidth = 48;
  ctx.beginPath();
  ctx.moveTo(startX, startY + 8);
  ctx.bezierCurveTo(cp1x, cp1y + 8, cp2x, cp2y + 8, endX, endY + 8);
  ctx.stroke();

  // Dark metallic outer sheath
  ctx.strokeStyle = '#18212E';
  ctx.lineWidth = 40;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY);
  ctx.stroke();

  // Inner dark glass channel
  ctx.strokeStyle = '#05080D';
  ctx.lineWidth = 28;
  ctx.stroke();

  // Flowing Plasma Energy Stream (width & glow scale visibly with power)
  if (!stalled) {
    ctx.save();
    const gustFlicker = isGustUnstable ? 0.78 + 0.22 * Math.sin(state.gameTime * 34) : 1;
    ctx.shadowColor = primary;
    ctx.shadowBlur = 18 + powerNorm * 16 + arrivalPulse * 8;
    ctx.strokeStyle = primary;
    ctx.lineWidth = 7 + powerNorm * 15;
    ctx.globalAlpha = (0.36 + powerNorm * 0.58) * flickerDim * gustFlicker;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY);
    ctx.stroke();

    ctx.strokeStyle = bright;
    ctx.lineWidth = 2.5 + powerNorm * 4.5;
    ctx.globalAlpha = (0.45 + powerNorm * 0.52) * flickerDim * gustFlicker;
    ctx.stroke();
    ctx.restore();

    // Periodic bright surge pulse packet illuminating nearby tube & geometry
    const surgePt = _cubicBezierPoint(pulsePhase, startX, startY, cp1x, cp1y, cp2x, cp2y, endX, endY);
    ctx.save();
    const surgeR = 42 + powerNorm * 26;
    const surgeGrad = ctx.createRadialGradient(surgePt.x, surgePt.y, 2, surgePt.x, surgePt.y, surgeR);
    surgeGrad.addColorStop(0, '#FFFFFF');
    surgeGrad.addColorStop(0.38, isA ? 'rgba(0, 229, 255, 0.85)' : 'rgba(255, 145, 0, 0.85)');
    surgeGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = surgeGrad;
    ctx.globalAlpha = (0.42 + powerNorm * 0.56) * flickerDim;
    ctx.beginPath();
    ctx.arc(surgePt.x, surgePt.y, surgeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Top 3D glass specular reflection highlight
  ctx.strokeStyle = 'rgba(210, 238, 255, 0.16)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(startX, startY - 11);
  ctx.bezierCurveTo(cp1x, cp1y - 11, cp2x, cp2y - 11, endX, endY - 11);
  ctx.stroke();

  // Machined metallic clamp collars along conduit
  const collarSteps = 10;
  for (let i = 1; i < collarSteps; i++) {
    const t = i / collarSteps;
    const pt = _cubicBezierPoint(t, startX, startY, cp1x, cp1y, cp2x, cp2y, endX, endY);
    const tan = _cubicBezierTangent(t, startX, startY, cp1x, cp1y, cp2x, cp2y, endX, endY);
    const ang = Math.atan2(tan.y, tan.x);

    // Subtle collar illumination as periodic pulse passes nearby
    const nearPulse = stalled ? 0 : Math.max(0, 1 - Math.abs(t - pulsePhase) * 6) * powerNorm;

    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(ang);
    const colGrad = ctx.createLinearGradient(0, -21, 0, 21);
    colGrad.addColorStop(0, nearPulse > 0.2 ? bright : '#5B708C');
    colGrad.addColorStop(0.35, '#283548');
    colGrad.addColorStop(1, '#0E141D');
    ctx.fillStyle = colGrad;
    ctx.strokeStyle = nearPulse > 0.2 ? primary : '#6B82A0';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-4.5, -21, 9, 42, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Flowing energy particles toward central machine (fast halo without per-orb shadowBlur overhead)
  if (!stalled) {
    const orbCount = Math.round(2 + powerNorm * 10);
    for (let i = 0; i < orbCount; i++) {
      const t = (motor.conduitPhase + i / orbCount) % 1;
      const pt = _cubicBezierPoint(t, startX, startY, cp1x, cp1y, cp2x, cp2y, endX, endY);
      const r = 3.0 + powerNorm * 4.8;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.globalAlpha = (0.2 + powerNorm * 0.25) * flickerDim;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = (0.45 + powerNorm * 0.55) * flickerDim;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // 2. Heavy Cylindrical Rotary Motor Pedestal Assembly
  ctx.save();
  ctx.translate(baseX, baseY);

  if (motor.stress > 0.45 && !state.winSequence.active) {
    const j = (motor.stress - 0.45) * 4.5;
    ctx.translate((Math.random() - 0.5) * j, (Math.random() - 0.5) * j);
  }

  if (!stalled) {
    const aura = ctx.createRadialGradient(0, 18, 22, 0, 18, 175);
    aura.addColorStop(0, glow);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.globalAlpha = (0.36 + powerNorm * 0.62 + arrivalPulse * 0.2) * flickerDim;
    ctx.beginPath();
    ctx.ellipse(0, 22, 175, 78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
  ctx.beginPath();
  ctx.ellipse(0, 68, 134, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  const plinthGrad = ctx.createLinearGradient(-132, -8, 132, 64);
  plinthGrad.addColorStop(0, '#36465C');
  plinthGrad.addColorStop(0.28, '#1B2534');
  plinthGrad.addColorStop(0.7, '#111822');
  plinthGrad.addColorStop(1, '#090D14');

  ctx.fillStyle = plinthGrad;
  ctx.strokeStyle = '#5B708D';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-128, 62);
  ctx.lineTo(-112, -8);
  ctx.lineTo(112, -8);
  ctx.lineTo(128, 62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(200, 225, 255, 0.32)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-110, -7);
  ctx.lineTo(110, -7);
  ctx.stroke();

  if (!stalled) {
    ctx.save();
    ctx.shadowColor = primary;
    ctx.shadowBlur = 20 + arrivalPulse * 8;
    ctx.fillStyle = primary;
    ctx.globalAlpha = (0.45 + powerNorm * 0.55) * flickerDim;
    ctx.beginPath();
    ctx.roundRect(-102, 41, 204, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.7 * flickerDim;
    ctx.fillRect(-82, 44, 164, 3.5);
    ctx.restore();
  }

  // Recessed turbine drum window
  ctx.fillStyle = '#06090F';
  ctx.strokeStyle = '#4A5E79';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-94, -48, 188, 42, 10);
  ctx.fill();
  ctx.stroke();

  // Distinct Motor A (10 sleek cyan plasma fins) vs Motor B (7 heavy amber thermal vanes)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-88, -42, 176, 30, 6);
  ctx.clip();

  const finCount = isA ? 10 : 7;
  const finWidth = isA ? 11 : 17;
  const phaseNorm = ((motor.angle / (Math.PI * 2)) % 1 + 1) % 1;
  for (let i = -1; i <= finCount; i++) {
    const fx = -88 + ((i + phaseNorm) / finCount) * 176;
    const fGrad = ctx.createLinearGradient(fx, 0, fx + finWidth, 0);
    fGrad.addColorStop(0, '#4E6380');
    fGrad.addColorStop(0.5, '#253346');
    fGrad.addColorStop(1, '#0F1620');
    ctx.fillStyle = fGrad;
    ctx.fillRect(fx, -42, finWidth, 30);

    if (!stalled) {
      ctx.fillStyle = primary;
      ctx.globalAlpha = 0.35 + powerNorm * 0.58;
      if (isA) {
        ctx.fillRect(fx + 2, -39, 3, 24);
      } else {
        // Dual copper-amber thermal slots on Motor B vanes
        ctx.fillRect(fx + 3, -38, 4, 10);
        ctx.fillRect(fx + 3, -24, 4, 10);
      }
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();

  // Upper mounting collar & bolts
  const capGrad = ctx.createLinearGradient(-72, -66, 72, -46);
  capGrad.addColorStop(0, '#495C76');
  capGrad.addColorStop(0.5, '#243042');
  capGrad.addColorStop(1, '#121924');
  ctx.fillStyle = capGrad;
  ctx.strokeStyle = motor.stress > 0.72 ? PALETTE.red : arrivalPulse > 0.3 ? primary : '#6A819F';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-72, -66, 144, 20, 5);
  ctx.fill();
  ctx.stroke();

  for (const bx of [-96, -48, 0, 48, 96]) {
    ctx.beginPath();
    ctx.arc(bx, 22, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#6D83A1';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bx - 0.8, 21.2, 1.3, 0, Math.PI * 2);
    ctx.fillStyle = '#BFD6F0';
    ctx.fill();
  }

  ctx.restore();
  ctx.restore();

  return arrivalPulse;
}

function _cubicBezierPoint(t, x0, y0, x1, y1, x2, y2, x3, y3) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * x0 + 3 * uu * t * x1 + 3 * u * tt * x2 + ttt * x3,
    y: uuu * y0 + 3 * uu * t * y1 + 3 * u * tt * y2 + ttt * y3,
  };
}

function _cubicBezierTangent(t, x0, y0, x1, y1, x2, y2, x3, y3) {
  const u = 1 - t;
  return {
    x: 3 * u * u * (x1 - x0) + 6 * u * t * (x2 - x1) + 3 * t * t * (x3 - x2),
    y: 3 * u * u * (y1 - y0) + 6 * u * t * (y2 - y1) + 3 * t * t * (y3 - y2),
  };
}
