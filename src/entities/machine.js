import { PALETTE } from '../state.js';
import { drawMotorPedestalAndConduit } from './motor.js';
import { drawMirrorAssembly } from './mirror.js';

/**
 * Draws the Hero KINETIC MACHINE with layered metallic depth,
 * stability-reactive central core, orbiting energy motes, and pulse arrival glow.
 */
export function drawKineticMachine(ctx, state, lightningAlpha = 0) {
  const cx = 960;
  const cy = 408;
  const mach = state.machine;

  const mirrorAX = 714;
  const mirrorAY = 374;
  const mirrorBX = 1206;
  const mirrorBY = 374;

  const baseAX = 682;
  const baseAY = 602;
  const baseBX = 1238;
  const baseBY = 602;

  const podAX = 356;
  const podAY = 434;
  const podBX = 1564;
  const podBY = 434;

  ctx.save();
  ctx.translate(mach.vibrationX, mach.vibrationY);

  // Subtle physical torque lean under power split imbalance
  ctx.translate(cx, cy);
  ctx.rotate(mach.torqueTilt * 0.65);
  ctx.translate(-cx, -cy);

  // 1. Heavy Vertical Hydraulic Spine & Lower Deck Cradle
  _drawCentralSpineAndCradle(ctx, cx, cy, mach, state);

  // 2. Twin Rotary Motor Pedestals & Glowing S-Curve Plasma Conduits (with surge pulses)
  const pulseA = drawMotorPedestalAndConduit(ctx, state.motorA, podAX, podAY, baseAX, baseAY, 'A', state);
  const pulseB = drawMotorPedestalAndConduit(ctx, state.motorB, podBX, podBY, baseBX, baseBY, 'B', state);

  // 3. Structural Steel Cross-Trusses joining Hub, Mirrors & Base
  _drawStructuralCrossBraces(ctx, cx, cy);

  // 4. Reflective Mirror Wings (0° <-> 45° with core & storm reflections)
  drawMirrorAssembly(ctx, state.mirrorA, mirrorAX, mirrorAY, cx, cy, 'A', state, lightningAlpha);
  drawMirrorAssembly(ctx, state.mirrorB, mirrorBX, mirrorBY, cx, cy, 'B', state, lightningAlpha);

  // 5. Central Rotor & Stability-Reactive Energy Core
  _drawCentralRotorHub(ctx, cx, cy, mach, state, Math.max(pulseA, pulseB));

  ctx.restore();
}

function _drawCentralSpineAndCradle(ctx, cx, cy, mach, state) {
  const pistonMove = Math.sin(mach.pistonPhase) * 6;

  const baseGrad = ctx.createLinearGradient(cx - 400, cy + 230, cx + 400, cy + 310);
  baseGrad.addColorStop(0, '#0F151F');
  baseGrad.addColorStop(0.5, '#27364B');
  baseGrad.addColorStop(1, '#0F151F');
  ctx.fillStyle = baseGrad;
  ctx.strokeStyle = '#566C8A';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cx - 392, cy + 238, 784, 62, 8);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(205, 230, 255, 0.24)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 384, cy + 240);
  ctx.lineTo(cx + 384, cy + 240);
  ctx.stroke();

  const colGrad = ctx.createLinearGradient(cx - 34, 0, cx + 34, 0);
  colGrad.addColorStop(0, '#101722');
  colGrad.addColorStop(0.5, '#2F3F55');
  colGrad.addColorStop(1, '#0D131C');

  ctx.fillStyle = colGrad;
  ctx.strokeStyle = '#5B708E';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(cx - 32, cy - 235, 64, 125, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = state.winSequence.active ? PALETTE.green : PALETTE.cyan;
  ctx.globalAlpha = 0.56;
  ctx.fillRect(cx - 6, cy - 220 + pistonMove * 0.5, 12, 92);
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#2A384C';
  ctx.strokeStyle = '#748CAA';
  ctx.beginPath();
  ctx.roundRect(cx - 52, cy - 182, 104, 24, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = colGrad;
  ctx.strokeStyle = '#5B708E';
  ctx.beginPath();
  ctx.roundRect(cx - 38, cy + 130, 76, 124, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2A384C';
  ctx.strokeStyle = '#748CAA';
  ctx.beginPath();
  ctx.roundRect(cx - 58, cy + 168, 116, 26, 5);
  ctx.fill();
  ctx.stroke();

  if (!state.loseSequence.active || state.loseSequence.progress < 0.72) {
    ctx.fillStyle = state.stability < 20 ? PALETTE.red : PALETTE.cyan;
    ctx.globalAlpha = 0.65;
    ctx.fillRect(cx - 6, cy + 140, 12, 102);
    ctx.globalAlpha = 1;
  }
}

function _drawStructuralCrossBraces(ctx, cx, cy) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(0,0,0,0.48)';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(cx - 135, cy + 78);
  ctx.lineTo(cx - 265, cy + 186);
  ctx.moveTo(cx + 135, cy + 78);
  ctx.lineTo(cx + 265, cy + 186);
  ctx.stroke();

  ctx.strokeStyle = '#263345';
  ctx.lineWidth = 14;
  ctx.stroke();

  ctx.strokeStyle = '#607694';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function _drawCentralRotorHub(ctx, cx, cy, mach, state, arrivalPulse) {
  const stalled = state.loseSequence.active && state.loseSequence.progress > 0.7;
  const winGlow = state.winSequence.active;
  const powerANorm = state.motorA.power / 100;
  const powerBNorm = state.motorB.power / 100;
  const stab = state.stability;
  const stabNorm = stab / 100;

  // Stability-driven core color & pulse character (Section 3)
  let coreColor = PALETTE.cyan;
  let corePulse = 1 + Math.sin(state.gameTime * 3.2) * 0.045;
  if (winGlow) {
    coreColor = PALETTE.green;
    corePulse = 1.08 + Math.sin(state.gameTime * 4) * 0.05;
  } else if (stab < 20) {
    // Critical: shifts toward red/white warning energy
    const critMix = 0.5 + 0.5 * Math.sin(state.gameTime * 16);
    coreColor = critMix > 0.45 ? PALETTE.red : '#FFD9DF';
    corePulse = 1 + Math.sin(state.gameTime * 18) * 0.14;
  } else if (stab < 50) {
    // Danger: irregular pulse + amber-red warning edge
    coreColor = Math.sin(state.gameTime * 13) > 0.25 ? PALETTE.amber : PALETTE.cyan;
    corePulse = 1 + (Math.sin(state.gameTime * 11) * 0.07 + Math.cos(state.gameTime * 17) * 0.05);
  } else if (stab < 80) {
    // Warning: slightly irregular cyan pulse
    coreColor = PALETTE.cyan;
    corePulse = 1 + (Math.sin(state.gameTime * 7) * 0.05 + Math.cos(state.gameTime * 11) * 0.03);
  }

  // Slight brightness lift when conduit energy pulse reaches center
  const pulseBoost = 1 + arrivalPulse * 0.12;

  ctx.save();
  ctx.translate(cx, cy);

  if (!stalled) {
    const leftBloom = ctx.createRadialGradient(-52, 0, 18, -52, 0, 230);
    leftBloom.addColorStop(0, `rgba(0, 229, 255, ${(0.24 + powerANorm * 0.28) * pulseBoost})`);
    leftBloom.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = leftBloom;
    ctx.beginPath();
    ctx.arc(-52, 0, 230, 0, Math.PI * 2);
    ctx.fill();

    const rightBloom = ctx.createRadialGradient(52, 0, 18, 52, 0, 230);
    rightBloom.addColorStop(0, `rgba(255, 145, 0, ${(0.24 + powerBNorm * 0.28) * pulseBoost})`);
    rightBloom.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rightBloom;
    ctx.beginPath();
    ctx.arc(52, 0, 230, 0, Math.PI * 2);
    ctx.fill();
  }

  // Drop shadow behind main drum
  ctx.beginPath();
  ctx.arc(0, 9, 175, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
  ctx.fill();

  // Outer heavy beveled bezel ring
  const outerGrad = ctx.createRadialGradient(-38, -44, 28, 0, 0, 166);
  outerGrad.addColorStop(0, '#4A5E7A');
  outerGrad.addColorStop(0.54, '#1D2736');
  outerGrad.addColorStop(0.88, '#101620');
  outerGrad.addColorStop(1, '#080C12');
  ctx.beginPath();
  ctx.arc(0, 0, 166, 0, Math.PI * 2);
  ctx.fillStyle = outerGrad;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#6B83A2';
  ctx.stroke();

  // Subtle top-left metallic rim highlight
  ctx.beginPath();
  ctx.arc(0, 0, 164, Math.PI * 0.95, Math.PI * 1.65);
  ctx.strokeStyle = 'rgba(220, 238, 255, 0.26)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 16 outer mechanical gear teeth & perimeter bolts
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = '#2A384C';
    ctx.strokeStyle = '#738BA9';
    ctx.lineWidth = 1.4;
    ctx.fillRect(150, -7, 18, 14);
    ctx.strokeRect(150, -7, 18, 14);

    ctx.beginPath();
    ctx.arc(144, 0, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#8CA4C4';
    ctx.fill();
    ctx.restore();
  }

  // Glowing Cyan (Left) & Amber (Right) Energy Arcs
  if (!stalled) {
    ctx.save();
    ctx.shadowBlur = 22 + arrivalPulse * 10;

    ctx.shadowColor = winGlow ? PALETTE.green : PALETTE.cyan;
    ctx.strokeStyle = winGlow ? PALETTE.green : PALETTE.cyan;
    ctx.lineWidth = 9 + powerANorm * 5.5;
    ctx.globalAlpha = Math.min(1, (0.58 + powerANorm * 0.42) * pulseBoost);
    ctx.beginPath();
    ctx.arc(0, 0, 134, Math.PI * 0.54, Math.PI * 1.46);
    ctx.stroke();

    ctx.shadowColor = winGlow ? PALETTE.green : PALETTE.amber;
    ctx.strokeStyle = winGlow ? PALETTE.green : PALETTE.amber;
    ctx.lineWidth = 9 + powerBNorm * 5.5;
    ctx.globalAlpha = Math.min(1, (0.58 + powerBNorm * 0.42) * pulseBoost);
    ctx.beginPath();
    ctx.arc(0, 0, 134, -Math.PI * 0.46, Math.PI * 0.46);
    ctx.stroke();
    ctx.restore();
  }

  // Recessed dark cavity with inner drop-shadow ring
  ctx.beginPath();
  ctx.arc(0, 0, 118, 0, Math.PI * 2);
  ctx.fillStyle = '#05080D';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#36475F';
  ctx.stroke();

  // Outer slow counter-rotating segmented ring
  ctx.save();
  ctx.rotate(mach.outerRingAngle);
  for (let i = 0; i < 12; i++) {
    const a0 = (i / 12) * Math.PI * 2 + 0.06;
    const a1 = ((i + 1) / 12) * Math.PI * 2 - 0.06;
    ctx.beginPath();
    ctx.arc(0, 0, 108, a0, a1);
    ctx.strokeStyle = i % 2 === 0 ? '#5C7290' : '#29374B';
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  ctx.restore();

  // Inner faster toothed mechanism ring
  ctx.save();
  ctx.rotate(mach.innerRingAngle * 0.55);
  ctx.strokeStyle = '#3D4F69';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 94, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 89, Math.sin(a) * 89);
    ctx.lineTo(Math.cos(a) * 97, Math.sin(a) * 97);
    ctx.strokeStyle = i % 2 === 0 ? '#7890B0' : '#35455C';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  // Primary Heavy Sculpted Rotor Blades
  ctx.save();
  ctx.rotate(mach.hubAngle);
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i / 8) * Math.PI * 2);
    const bGrad = ctx.createLinearGradient(22, -10, 94, 10);
    bGrad.addColorStop(0, '#536885');
    bGrad.addColorStop(0.5, '#2A374A');
    bGrad.addColorStop(1, '#151D29');
    ctx.fillStyle = bGrad;
    ctx.strokeStyle = '#738BA8';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(24, -8);
    ctx.lineTo(90, -15);
    ctx.lineTo(93, 9);
    ctx.lineTo(24, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!stalled) {
      ctx.fillStyle = i % 2 === 0 ? PALETTE.cyan : PALETTE.amber;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(42, -2.5, 34, 5);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  ctx.restore();

  // Inner counter-rotating reticle ring
  ctx.save();
  ctx.rotate(mach.innerRingAngle);
  ctx.strokeStyle = stalled ? '#3A1820' : coreColor;
  ctx.lineWidth = 3.5;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(0, 0, 54, a + 0.22, a + Math.PI * 0.5 - 0.22);
    ctx.stroke();
  }
  ctx.restore();

  // Small orbiting energy particles inside core chamber
  if (!stalled) {
    for (let i = 0; i < 6; i++) {
      const a = state.gameTime * (2.4 + (1 - stabNorm) * 2.5) + (i / 6) * Math.PI * 2;
      const r = 42 + Math.sin(state.gameTime * 4 + i) * 5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? PALETTE.cyanBright : PALETTE.amberBright;
      ctx.globalAlpha = 0.72;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Stability-Reactive Central Bright Energy Core + Radial Light Spill onto Nearby Rotor Components
  if (!stalled) {
    // Subtle radial light spill across inner blades & reticle without extra shadowBlur cost
    const spillGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 114);
    spillGrad.addColorStop(0, winGlow ? 'rgba(0, 230, 118, 0.32)' : stab < 20 ? 'rgba(255, 42, 75, 0.32)' : 'rgba(0, 229, 255, 0.28)');
    spillGrad.addColorStop(0.55, 'rgba(0, 200, 245, 0.08)');
    spillGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spillGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 114, 0, Math.PI * 2);
    ctx.fill();

    // Small harmonic expanding energy pulse ring around core
    const ringPhase = (state.gameTime * 1.15) % 1;
    ctx.beginPath();
    ctx.arc(0, 0, 34 + ringPhase * 42, 0, Math.PI * 2);
    ctx.strokeStyle = coreColor;
    ctx.globalAlpha = (1 - ringPhase) * 0.26;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.shadowColor = coreColor;
    ctx.shadowBlur = 34 + arrivalPulse * 14;
    const coreR = 37 * corePulse * (1 + arrivalPulse * 0.08);
    const coreGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, coreR);
    coreGrad.addColorStop(0, '#FFFFFF');
    coreGrad.addColorStop(0.42, coreColor);
    coreGrad.addColorStop(1, 'rgba(0, 20, 40, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, coreR, 0, Math.PI * 2);
    ctx.fill();

    const flareW = 108 * corePulse;
    const hFlare = ctx.createLinearGradient(-flareW, 0, flareW, 0);
    hFlare.addColorStop(0, 'rgba(255,255,255,0)');
    hFlare.addColorStop(0.5, 'rgba(235, 253, 255, 0.92)');
    hFlare.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hFlare;
    ctx.fillRect(-flareW, -1.8, flareW * 2, 3.6);
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#2A0B12';
    ctx.fill();
    ctx.strokeStyle = PALETTE.red;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  ctx.restore();
}
