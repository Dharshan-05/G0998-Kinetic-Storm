import { PALETTE, isPlayingMode } from '../state.js';

/**
 * Draws the high-tech reflective Mirror Panels with environmental reflections
 * (Cyan core, Amber core, storm sky, lightning & metallic highlights) that shift
 * dynamically as the mirror rotates smoothly 0° <-> 45°.
 */
export function drawMirrorAssembly(ctx, mirror, pivotX, pivotY, hubX, hubY, side, state, lightningAlpha = 0) {
  const isA = side === 'A';
  const sign = isA ? 1 : -1;
  const accent = isA ? PALETTE.cyan : PALETTE.amber;
  const bright = isA ? PALETTE.cyanBright : PALETTE.amberBright;
  const oppGlow = isA ? 'rgba(255, 145, 0, 0.16)' : 'rgba(0, 229, 255, 0.16)';
  const misaligned =
    mirror.alignmentError > 0.35 && isPlayingMode(state.mode);

  const rotRad = (mirror.angle * Math.PI) / 180;
  const wingTilt = sign * rotRad * 0.78;
  const rotProgress = mirror.angle / 45;
  const powerNorm = (isA ? state.motorA.power : state.motorB.power) / 100;

  ctx.save();

  // 1. Articulated Mechanical Arms & Chrome Hydraulic Pistons
  const upperAnchorX = hubX - sign * 38;
  const upperAnchorY = hubY - 208;
  const lowerAnchorX = hubX - sign * 265;
  const lowerAnchorY = hubY + 132;

  const armJointX = pivotX - sign * 52 + Math.sin(wingTilt) * 20;
  const armJointY = pivotY - 94;
  const lowerJointX = pivotX - sign * 48 - Math.sin(wingTilt) * 16;
  const lowerJointY = pivotY + 96;

  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(upperAnchorX, upperAnchorY + 6);
  ctx.lineTo(armJointX, armJointY + 6);
  ctx.lineTo(pivotX + sign * 26, pivotY - 58);
  ctx.stroke();

  ctx.strokeStyle = '#1E2939';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(upperAnchorX, upperAnchorY);
  ctx.lineTo(armJointX, armJointY);
  ctx.lineTo(pivotX + sign * 26, pivotY - 64);
  ctx.stroke();

  ctx.strokeStyle = '#6A819E';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.strokeStyle = '#1C2636';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(lowerAnchorX, lowerAnchorY);
  ctx.lineTo(lowerJointX, lowerJointY);
  ctx.lineTo(pivotX + sign * 18, pivotY + 68);
  ctx.stroke();

  ctx.strokeStyle = mirror.rotating ? bright : '#7890AF';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(lowerAnchorX, lowerAnchorY);
  ctx.lineTo(lowerJointX, lowerJointY);
  ctx.stroke();

  // Rotating mechanical hinge knuckles with slotted pin heads
  for (const [jx, jy] of [
    [armJointX, armJointY],
    [lowerJointX, lowerJointY],
  ]) {
    ctx.save();
    ctx.translate(jx, jy);
    ctx.rotate(wingTilt * 1.4);
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#263447';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#7B93B2';
    ctx.stroke();

    ctx.strokeStyle = mirror.rotating ? accent : '#9FB6D4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(5, 0);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Reflected Kinetic Energy Beam into Central Hub
  if (!state.loseSequence.active || state.loseSequence.progress < 0.72) {
    const beamAligned = mirror.alignmentError < 0.25;
    const beamEndX = hubX + (beamAligned ? 0 : sign * 80);
    const beamEndY = hubY + (beamAligned ? 0 : -125);

    ctx.save();
    const beamGrad = ctx.createLinearGradient(pivotX + sign * 30, pivotY, beamEndX, beamEndY);
    beamGrad.addColorStop(
      0,
      beamAligned
        ? isA
          ? `rgba(0, 229, 255, ${0.3 + powerNorm * 0.26})`
          : `rgba(255, 145, 0, ${0.3 + powerNorm * 0.26})`
        : 'rgba(255, 42, 75, 0.36)'
    );
    beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = beamAligned ? 28 : 13;
    ctx.beginPath();
    ctx.moveTo(pivotX + sign * 30, pivotY);
    ctx.lineTo(beamEndX, beamEndY);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Reflective Wing Panel
  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(wingTilt);

  const outerX = -sign * 92;
  const innerX = sign * 92;
  const outerTopY = -148;
  const outerBotY = 148;
  const innerTopY = -62;
  const innerBotY = 62;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
  ctx.beginPath();
  ctx.moveTo(outerX + 6, outerTopY + 8);
  ctx.lineTo(innerX + 6, innerTopY + 8);
  ctx.lineTo(innerX + 6, innerBotY + 8);
  ctx.lineTo(outerX + 6, outerBotY + 8);
  ctx.closePath();
  ctx.fill();

  const frameGrad = ctx.createLinearGradient(outerX, outerTopY, innerX, outerBotY);
  frameGrad.addColorStop(0, '#445771');
  frameGrad.addColorStop(0.5, '#1D2736');
  frameGrad.addColorStop(1, '#0F151F');

  ctx.save();
  // Soften outer glow ~15% (especially on left mirror) so central core remains the visual hero
  const glowScale = isA ? 0.85 : 0.92;
  ctx.shadowColor = misaligned ? PALETTE.red : accent;
  ctx.shadowBlur = (mirror.angle > 20 ? 22 : 11) * glowScale;
  ctx.fillStyle = frameGrad;
  ctx.strokeStyle = misaligned ? PALETTE.red : mirror.angle > 20 ? bright : '#657C9B';
  ctx.lineWidth = misaligned ? 3.0 : 2.6;
  ctx.beginPath();
  ctx.moveTo(outerX, outerTopY);
  ctx.lineTo(innerX, innerTopY);
  ctx.lineTo(innerX, innerBotY);
  ctx.lineTo(outerX, outerBotY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  for (const [bx, by] of [
    [outerX + sign * 10, outerTopY + 18],
    [outerX + sign * 10, outerBotY - 18],
    [innerX - sign * 10, innerTopY + 12],
    [innerX - sign * 10, innerBotY - 12],
  ]) {
    ctx.beginPath();
    ctx.arc(bx, by, 3.8, 0, Math.PI * 2);
    ctx.fillStyle = '#8AA3C4';
    ctx.fill();
  }

  // Environmental Mirror Glass Surface (Cyan + Amber Core + Storm Light + Machine Highlights)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(outerX + sign * 15, outerTopY + 22);
  ctx.lineTo(innerX - sign * 15, innerTopY + 14);
  ctx.lineTo(innerX - sign * 15, innerBotY - 14);
  ctx.lineTo(outerX + sign * 15, outerBotY - 22);
  ctx.closePath();
  ctx.clip();

  const glassGrad = ctx.createLinearGradient(outerX, outerTopY, innerX, outerBotY);
  glassGrad.addColorStop(0, '#07101E');
  glassGrad.addColorStop(0.35, '#14294A');
  glassGrad.addColorStop(0.68, '#1E3B63');
  glassGrad.addColorStop(1, '#070E18');
  ctx.fillStyle = glassGrad;
  ctx.fillRect(-110, -160, 220, 320);

  // Reflected storm cloud silhouettes shifting with mirror rotation angle
  ctx.fillStyle = `rgba(110, 165, 225, ${0.14 + rotProgress * 0.11})`;
  ctx.beginPath();
  ctx.ellipse(-sign * 15, -36 + mirror.angle * 0.75, 68, 28, -0.25 * sign, 0, Math.PI * 2);
  ctx.fill();

  // Reflected primary Cyan / Amber core energy on inner side
  const bounceGrad = ctx.createRadialGradient(innerX - sign * 10, 0, 8, innerX - sign * 10, 0, 145);
  bounceGrad.addColorStop(
    0,
    isA
      ? `rgba(0, 229, 255, ${(0.22 + powerNorm * 0.28) * (0.85 + rotProgress * 0.3)})`
      : `rgba(255, 145, 0, ${(0.24 + powerNorm * 0.30) * (0.85 + rotProgress * 0.3)})`
  );
  bounceGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bounceGrad;
  ctx.fillRect(-110, -160, 220, 320);

  // Subtle cross-reflection from opposite core channel (Section 9)
  const crossGrad = ctx.createRadialGradient(outerX + sign * 18, 40, 6, outerX + sign * 18, 40, 95);
  crossGrad.addColorStop(0, oppGlow);
  crossGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = crossGrad;
  ctx.fillRect(-110, -160, 220, 320);

  // Lightning flash reflection
  if (lightningAlpha > 0.05) {
    ctx.fillStyle = `rgba(210, 238, 255, ${lightningAlpha * 0.44})`;
    ctx.fillRect(-110, -160, 220, 320);
  }

  // Dynamic specular reflection sweep driven by angle & time
  const sweepPos =
    ((Math.sin(state.gameTime * 1.45 + mirror.angle * 0.09) + 1) * 0.5) * 180 - 90;
  const specIntensity = 0.24 + rotProgress * 0.16;
  const specGrad = ctx.createLinearGradient(sweepPos - 48, -150, sweepPos + 48, 150);
  specGrad.addColorStop(0, 'rgba(255,255,255,0)');
  specGrad.addColorStop(
    0.5,
    isA ? `rgba(170, 248, 255, ${specIntensity})` : `rgba(255, 224, 165, ${specIntensity})`
  );
  specGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = specGrad;
  ctx.fillRect(-110, -160, 220, 320);

  ctx.strokeStyle = isA ? 'rgba(0, 229, 255, 0.42)' : 'rgba(255, 145, 0, 0.42)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(outerX + sign * 26, outerTopY + 38);
  ctx.lineTo(0, -10);
  ctx.lineTo(innerX - sign * 20, innerBotY - 22);
  ctx.moveTo(0, -10);
  ctx.lineTo(outerX + sign * 32, outerBotY - 42);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = misaligned ? PALETTE.red : accent;
  ctx.lineWidth = 2.2;
  ctx.globalAlpha = 0.68 + rotProgress * 0.32;
  ctx.beginPath();
  ctx.moveTo(outerX + sign * 15, outerTopY + 22);
  ctx.lineTo(innerX - sign * 15, innerTopY + 14);
  ctx.lineTo(innerX - sign * 15, innerBotY - 14);
  ctx.lineTo(outerX + sign * 15, outerBotY - 22);
  ctx.closePath();
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Rotating center hinge boss
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#202B3C';
  ctx.fill();
  ctx.strokeStyle = mirror.angle > 20 ? bright : '#758CA8';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fillStyle = mirror.angle > 20 ? bright : '#9BB2CE';
  ctx.fill();

  ctx.restore();

  // 4. Integrated Actuator Badge & Wing Click Hitbox
  const isGameplayHud =
    isPlayingMode(state.mode) ||
    state.mode === 'PAUSED' ||
    state.mode === 'WIN' ||
    state.mode === 'LOSE';

  if (isGameplayHud) {
    state.ui.buttons.push({
      id: isA ? 'mirrorA_wing' : 'mirrorB_wing',
      x: pivotX - 96,
      y: pivotY - 150,
      w: 192,
      h: 300,
      action: isA ? 'TOGGLE_MIRROR_A' : 'TOGGLE_MIRROR_B',
      enabled: !state.winSequence.active && !state.loseSequence.active,
    });

    const btnW = 136;
    const btnH = 28;
    const btnX = pivotX - sign * 20 - btnW * 0.5;
    const btnY = pivotY + 142;
    const btnId = isA ? 'mirrorA_btn' : 'mirrorB_btn';
    const isHovered =
      state.ui.hoveredId === btnId || state.ui.hoveredId === (isA ? 'mirrorA_wing' : 'mirrorB_wing');
    const isEngaged = mirror.requiredActive;
    const pulse = misaligned ? 0.5 + 0.5 * Math.sin(state.gameTime * 10) : 0;

    ctx.fillStyle = misaligned
      ? `rgba(128, 16, 34, ${0.78 + pulse * 0.2})`
      : isHovered
      ? 'rgba(28, 40, 58, 0.94)'
      : 'rgba(10, 15, 24, 0.88)';
    ctx.strokeStyle = misaligned ? PALETTE.red : isEngaged ? accent : '#4A5F7C';
    ctx.lineWidth = misaligned ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, btnW, btnH, 5);
    ctx.fill();
    ctx.stroke();

    const keyHint = isA ? 'Q' : 'E';
    const label = misaligned
      ? isEngaged
        ? `RESET 0° [${keyHint}]`
        : `ROTATE 45° [${keyHint}]`
      : `MIRROR ${mirror.id}: ${Math.round(mirror.angle)}° [${keyHint}]`;

    ctx.fillStyle = misaligned ? '#FFD4DC' : isEngaged ? bright : '#9BB2CE';
    ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, btnX + btnW * 0.5, btnY + btnH * 0.5 + 0.5);

    state.ui.buttons.push({
      id: btnId,
      x: btnX,
      y: btnY,
      w: btnW,
      h: btnH,
      action: isA ? 'TOGGLE_MIRROR_A' : 'TOGGLE_MIRROR_B',
      enabled: !state.winSequence.active && !state.loseSequence.active,
    });
  }

  ctx.restore();
}
