import { PALETTE } from '../state.js';

/**
 * Enhanced Physical Industrial KINETIC POTENTIOMETER Console:
 * - Preserves exact interactive rail & knob coordinates
 * - Adds cast floor shadow, brushed steel bevel highlights, hex bolts,
 *   cyan/amber light spill onto surrounding metal, glass depth & knurled chrome knob
 */
export function drawPotentiometer(ctx, state) {
  const pot = state.potentiometer;

  const railX = 456;
  const railW = 1008;
  const railY = 804;
  const railH = 56;

  pot.railRect = { x: railX, y: railY - 18, w: railW, h: railH + 36 };
  const norm = pot.value / 100;
  pot.knobX = railX + norm * railW;
  pot.knobY = railY + railH * 0.5;
  pot.knobRadius = 50;

  const valA = Math.round(pot.value);
  const valB = 100 - valA;
  const tol = state.levelParams ? state.levelParams.tolerance : 7.0;
  const inTarget = Math.abs(pot.value - state.targetA) <= tol;

  ctx.save();

  // Cast drop shadow onto wet floor deck
  ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
  ctx.beginPath();
  ctx.ellipse(960, 1048, 610, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // 1. Stepped Upper Armored Bridge Plate ("KINETIC POTENTIOMETER")
  const topGrad = ctx.createLinearGradient(670, 696, 670, 756);
  topGrad.addColorStop(0, '#2C3A4E');
  topGrad.addColorStop(0.5, '#192331');
  topGrad.addColorStop(1, '#0F151F');
  ctx.fillStyle = topGrad;
  ctx.strokeStyle = '#627997';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(670, 756);
  ctx.lineTo(705, 696);
  ctx.lineTo(1215, 696);
  ctx.lineTo(1250, 756);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top bevel specular edge
  ctx.strokeStyle = 'rgba(210, 234, 255, 0.32)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(708, 698);
  ctx.lineTo(1212, 698);
  ctx.stroke();

  ctx.fillStyle = '#ECF4FC';
  ctx.font = '800 23px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KINETIC POTENTIOMETER', 960, 728);

  _drawChevronShoulder(ctx, 560, 720, 128, 38, 'LEFT', state);
  _drawChevronShoulder(ctx, 1232, 720, 128, 38, 'RIGHT', state);

  // 2. Main Monumental Beveled Steel Console Housing
  const bodyGrad = ctx.createLinearGradient(350, 756, 350, 1046);
  bodyGrad.addColorStop(0, '#2E3C52');
  bodyGrad.addColorStop(0.14, '#18212F');
  bodyGrad.addColorStop(0.75, '#0C121B');
  bodyGrad.addColorStop(1, '#06090F');

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = pot.isDragging ? PALETTE.cyanBright : '#5D7390';
  ctx.lineWidth = pot.isDragging ? 2.8 : 2.4;
  ctx.beginPath();
  ctx.moveTo(410, 756);
  ctx.lineTo(1510, 756);
  ctx.lineTo(1590, 816);
  ctx.lineTo(1560, 1018);
  ctx.lineTo(1490, 1046);
  ctx.lineTo(430, 1046);
  ctx.lineTo(360, 1018);
  ctx.lineTo(330, 816);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top edge metallic highlight + recessed inner chamfer line
  ctx.strokeStyle = 'rgba(210, 232, 255, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(414, 758);
  ctx.lineTo(1506, 758);
  ctx.stroke();

  // Subtle Cyan (left) & Amber (right) light spill onto sloped console metal
  const cSpill = ctx.createRadialGradient(690, 832, 20, 690, 832, 320);
  cSpill.addColorStop(0, `rgba(0, 229, 255, ${0.06 + (pot.value / 100) * 0.1})`);
  cSpill.addColorStop(1, 'rgba(0, 229, 255, 0)');
  ctx.fillStyle = cSpill;
  ctx.fillRect(360, 760, 620, 270);

  const aSpill = ctx.createRadialGradient(1230, 832, 20, 1230, 832, 320);
  aSpill.addColorStop(0, `rgba(255, 145, 0, ${0.06 + ((100 - pot.value) / 100) * 0.1})`);
  aSpill.addColorStop(1, 'rgba(255, 145, 0, 0)');
  ctx.fillStyle = aSpill;
  ctx.fillRect(940, 760, 620, 270);

  // Heavy side clamp brackets & bolts
  for (const sign of [-1, 1]) {
    const bx = sign < 0 ? 355 : 1565;
    const clGrad = ctx.createLinearGradient(bx - 26, 792, bx + 26, 872);
    clGrad.addColorStop(0, '#36465C');
    clGrad.addColorStop(1, '#121923');
    ctx.fillStyle = clGrad;
    ctx.strokeStyle = '#6E85A3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx - 26, 792, 52, 80, 6);
    ctx.fill();
    ctx.stroke();

    for (const by of [810, 854]) {
      ctx.beginPath();
      ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = '#87A0BF';
      ctx.fill();
    }
  }

  // Machined corner screw rivets on main console face
  for (const [rx, ry] of [
    [418, 774],
    [1502, 774],
    [388, 998],
    [1532, 998],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#3B4C64';
    ctx.fill();
    ctx.strokeStyle = '#7990AE';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // 3. Recessed Black Glass Track Surface
  ctx.fillStyle = '#030509';
  ctx.strokeStyle = '#3B4E67';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(railX - 18, railY - 4, railW + 36, railH + 8, 12);
  ctx.fill();
  ctx.stroke();

  // Inner glass top reflection highlight
  const glassSheen = ctx.createLinearGradient(0, railY - 4, 0, railY + 28);
  glassSheen.addColorStop(0, 'rgba(195, 228, 255, 0.14)');
  glassSheen.addColorStop(1, 'rgba(195, 228, 255, 0)');
  ctx.fillStyle = glassSheen;
  ctx.beginPath();
  ctx.roundRect(railX - 14, railY, railW + 28, 26, 8);
  ctx.fill();

  for (let i = 0; i <= 40; i++) {
    const tx = railX + (i / 40) * railW;
    const major = i % 10 === 0;
    ctx.strokeStyle = major ? 'rgba(170, 200, 235, 0.45)' : 'rgba(95, 122, 155, 0.25)';
    ctx.lineWidth = major ? 1.8 : 1;
    ctx.beginPath();
    ctx.moveTo(tx, railY + 2);
    ctx.lineTo(tx, railY + (major ? 11 : 6));
    ctx.moveTo(tx, railY + railH - 2);
    ctx.lineTo(tx, railY + railH - (major ? 11 : 6));
    ctx.stroke();
  }

  // Target bracket on glass rail
  const targetX = railX + (state.targetA / 100) * railW;
  const tolPx = (tol / 100) * railW;
  ctx.fillStyle = inTarget ? 'rgba(0, 230, 118, 0.15)' : 'rgba(255, 255, 255, 0.05)';
  ctx.strokeStyle = inTarget ? PALETTE.green : 'rgba(225, 240, 255, 0.58)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(targetX - tolPx, railY + 4, tolPx * 2, railH - 8, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = inTarget ? PALETTE.green : '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(targetX, railY - 12);
  ctx.lineTo(targetX + 7, railY - 3);
  ctx.lineTo(targetX, railY + 6);
  ctx.lineTo(targetX - 7, railY - 3);
  ctx.closePath();
  ctx.fill();

  // Blazing Cyan (left) & Amber (right) Laser-Plasma Channels
  const knobClampedX = Math.max(railX + 12, Math.min(railX + railW - 12, pot.knobX));
  const cyTrack = pot.knobY;

  ctx.save();
  if (knobClampedX > railX + 6) {
    ctx.shadowColor = PALETTE.cyan;
    ctx.shadowBlur = 26;
    const cGrad = ctx.createLinearGradient(railX, 0, knobClampedX, 0);
    cGrad.addColorStop(0, '#0088AA');
    cGrad.addColorStop(0.55, PALETTE.cyan);
    cGrad.addColorStop(1, '#CCFAFF');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.roundRect(railX, cyTrack - 9, knobClampedX - railX, 18, 9);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(240, 254, 255, 0.88)';
    ctx.beginPath();
    ctx.roundRect(railX + 8, cyTrack - 3, Math.max(4, knobClampedX - railX - 16), 6, 3);
    ctx.fill();
  }

  if (railX + railW - knobClampedX > 6) {
    ctx.shadowColor = PALETTE.amber;
    ctx.shadowBlur = 26;
    const aGrad = ctx.createLinearGradient(knobClampedX, 0, railX + railW, 0);
    aGrad.addColorStop(0, '#FFE4AE');
    aGrad.addColorStop(0.45, PALETTE.amber);
    aGrad.addColorStop(1, '#CC4B00');
    ctx.fillStyle = aGrad;
    ctx.beginPath();
    ctx.roundRect(knobClampedX, cyTrack - 9, railX + railW - knobClampedX, 18, 9);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 246, 224, 0.88)';
    ctx.beginPath();
    ctx.roundRect(knobClampedX + 8, cyTrack - 3, Math.max(4, railX + railW - knobClampedX - 16), 6, 3);
    ctx.fill();
  }
  ctx.restore();

  // Flowing energy particles along glass channel
  for (let i = 0; i < 12; i++) {
    const t = (state.gameTime * 0.9 + i / 12) % 1;
    const px = railX + 12 + t * (railW - 24);
    ctx.beginPath();
    ctx.arc(px, cyTrack, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = px < knobClampedX ? '#FFFFFF' : '#FFF1D0';
    ctx.globalAlpha = 0.72;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (const tr of pot.trail) {
    const tx = railX + (tr.value / 100) * railW;
    ctx.beginPath();
    ctx.arc(tx, pot.knobY, 34, 0, Math.PI * 2);
    ctx.fillStyle = pot.value >= 50 ? PALETTE.cyan : PALETTE.amber;
    ctx.globalAlpha = tr.alpha * 0.16;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 4. Heavy Machined Circular Metal Knob
  ctx.save();
  ctx.translate(pot.knobX, pot.knobY);

  // Soft outer drop shadow + crisp inner contact shadow under knob
  ctx.beginPath();
  ctx.arc(0, 12, pot.knobRadius + 9, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 5, pot.knobRadius + 2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
  ctx.fill();

  ctx.rotate(pot.overshoot * 0.26);

  const rimGrad = ctx.createLinearGradient(-pot.knobRadius, -pot.knobRadius, pot.knobRadius, pot.knobRadius);
  rimGrad.addColorStop(0, '#9FB6D2');
  rimGrad.addColorStop(0.35, '#465872');
  rimGrad.addColorStop(0.7, '#1B2432');
  rimGrad.addColorStop(1, '#586E8C');

  ctx.beginPath();
  ctx.arc(0, 0, pot.knobRadius, 0, Math.PI * 2);
  ctx.fillStyle = rimGrad;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = pot.isDragging || state.ui.hoveredId === 'potentiometer' ? '#D6EAFF' : '#738CA9';
  ctx.stroke();

  // Subtle top-left metallic rim highlight arc
  ctx.beginPath();
  ctx.arc(0, 0, pot.knobRadius - 1.5, Math.PI * 0.95, Math.PI * 1.65);
  ctx.strokeStyle = 'rgba(230, 244, 255, 0.42)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Machined radial knurling notches around outer bevel
  ctx.strokeStyle = 'rgba(210, 232, 255, 0.24)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (pot.knobRadius - 7), Math.sin(a) * (pot.knobRadius - 7));
    ctx.lineTo(Math.cos(a) * (pot.knobRadius - 2), Math.sin(a) * (pot.knobRadius - 2));
    ctx.stroke();
  }

  const faceGrad = ctx.createRadialGradient(-12, -14, 4, 0, 0, pot.knobRadius - 9);
  faceGrad.addColorStop(0, '#788FA9');
  faceGrad.addColorStop(0.55, '#2A374A');
  faceGrad.addColorStop(1, '#121924');
  ctx.beginPath();
  ctx.arc(0, 0, pot.knobRadius - 9, 0, Math.PI * 2);
  ctx.fillStyle = faceGrad;
  ctx.fill();

  const knobGlowColor = inTarget ? PALETTE.green : pot.value >= 50 ? PALETTE.cyan : PALETTE.amber;
  ctx.save();
  ctx.shadowColor = knobGlowColor;
  ctx.shadowBlur = 16;
  ctx.strokeStyle = knobGlowColor;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, pot.knobRadius - 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fillStyle = '#141B26';
  ctx.fill();
  ctx.strokeStyle = '#7E96B5';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = knobGlowColor;
  ctx.beginPath();
  ctx.roundRect(-2.5, -12, 5, 24, 2.5);
  ctx.fill();
  ctx.restore();

  // 5. Recessed Lower Readout Deck (60% / 40%)
  ctx.fillStyle = '#060A10';
  ctx.strokeStyle = '#3B4E67';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(645, 900);
  ctx.lineTo(1275, 900);
  ctx.lineTo(1245, 996);
  ctx.lineTo(675, 996);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  for (let i = 0; i < 4; i++) {
    const lx = 445 + i * 42;
    const rx = 1475 - i * 42;
    ctx.fillStyle = '#161F2D';
    ctx.strokeStyle = '#40536E';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lx, 916);
    ctx.lineTo(lx + 24, 916);
    ctx.lineTo(lx + 10, 976);
    ctx.lineTo(lx - 14, 976);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rx, 916);
    ctx.lineTo(rx - 24, 916);
    ctx.lineTo(rx - 10, 976);
    ctx.lineTo(rx + 14, 976);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.textBaseline = 'middle';
  ctx.font = '900 44px "Segoe UI", system-ui, sans-serif';

  ctx.save();
  ctx.shadowColor = PALETTE.cyan;
  ctx.shadowBlur = 14;
  ctx.fillStyle = PALETTE.cyan;
  ctx.textAlign = 'right';
  ctx.fillText(`${valA}%`, 915, 948);
  ctx.restore();

  ctx.fillStyle = '#7C93B0';
  ctx.font = '800 34px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('/', 960, 948);

  ctx.save();
  ctx.shadowColor = PALETTE.amber;
  ctx.shadowBlur = 14;
  ctx.fillStyle = PALETTE.amber;
  ctx.font = '900 44px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${valB}%`, 1005, 948);
  ctx.restore();

  ctx.fillStyle = '#6A7F9B';
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DRAG KNOB  •  A / D OR ◄ / ►  •  MIRRORS: Q / E', 960, 1022);

  ctx.restore();
}

function _drawChevronShoulder(ctx, x, y, w, h, side, state) {
  const isLeft = side === 'LEFT';
  const color = isLeft ? PALETTE.cyan : PALETTE.amber;

  ctx.save();
  ctx.fillStyle = '#111824';
  ctx.strokeStyle = '#4A5F7C';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.fill();
  ctx.stroke();

  const phase = (state.gameTime * 3.2) % 3;
  for (let i = 0; i < 3; i++) {
    const cx = isLeft ? x + 36 + i * 24 : x + w - 36 - i * 24;
    const cy = y + h * 0.5;
    const active = Math.floor(phase) === 2 - i;
    ctx.strokeStyle = color;
    ctx.globalAlpha = active ? 1.0 : 0.36;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (isLeft) {
      ctx.moveTo(cx + 6, cy - 8);
      ctx.lineTo(cx - 5, cy);
      ctx.lineTo(cx + 6, cy + 8);
    } else {
      ctx.moveTo(cx - 6, cy - 8);
      ctx.lineTo(cx + 5, cy);
      ctx.lineTo(cx - 6, cy + 8);
    }
    ctx.stroke();
  }
  ctx.restore();
}
