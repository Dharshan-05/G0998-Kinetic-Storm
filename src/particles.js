import { LOGICAL_WIDTH, LOGICAL_HEIGHT, PALETTE, isPlayingMode } from './state.js';

/**
 * Zero-GC Pooled Particle System for:
 * - Wind streaks (background & foreground parallax)
 * - Diagonal storm rain + floor splash highlights
 * - Dust motes lit by Cyan / Amber machine lights
 * - Tumbling storm debris
 * - Electrical sparks on mirror rotation, conduits, and overload
 */
export class ParticleSystem {
  constructor() {
    this.windCount = 135;
    this.windStreaks = Array.from({ length: this.windCount }, () => ({
      x: Math.random() * LOGICAL_WIDTH,
      y: Math.random() * 820,
      len: 60 + Math.random() * 165,
      speedMul: 0.65 + Math.random() * 0.85,
      alpha: 0.06 + Math.random() * 0.18,
      thickness: 0.9 + Math.random() * 1.4,
      layer: Math.random(),
    }));

    this.rainCount = 165;
    this.rain = Array.from({ length: this.rainCount }, () => ({
      x: Math.random() * LOGICAL_WIDTH,
      y: Math.random() * 860,
      len: 16 + Math.random() * 28,
      speed: 780 + Math.random() * 520,
      alpha: 0.07 + Math.random() * 0.18,
    }));

    // Floor raindrop ripple highlights
    this.splashCount = 28;
    this.splashes = Array.from({ length: this.splashCount }, () => ({
      x: 100 + Math.random() * 1720,
      y: 790 + Math.random() * 260,
      life: Math.random(),
      speed: 1.8 + Math.random() * 1.6,
      maxR: 7 + Math.random() * 9,
    }));

    // Atmospheric dust motes catching cyan / amber machine light
    this.dustCount = 55;
    this.dust = Array.from({ length: this.dustCount }, () => ({
      x: 180 + Math.random() * 1560,
      y: 120 + Math.random() * 680,
      size: 1.1 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      speed: 18 + Math.random() * 34,
    }));

    this.debrisCount = 38;
    this.debris = Array.from({ length: this.debrisCount }, () => ({
      x: Math.random() * LOGICAL_WIDTH,
      y: 80 + Math.random() * 700,
      size: 2.0 + Math.random() * 3.8,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 8,
      alpha: 0.18 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
    }));

    this.sparkPoolSize = 128;
    this.sparks = Array.from({ length: this.sparkPoolSize }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      color: PALETTE.cyan,
      size: 2.2,
    }));
    this.sparkCursor = 0;
  }

  emitSparks(x, y, count, color, speed = 220) {
    for (let i = 0; i < count; i++) {
      const s = this.sparks[this.sparkCursor];
      this.sparkCursor = (this.sparkCursor + 1) % this.sparkPoolSize;
      const angle = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.85);
      s.active = true;
      s.x = x;
      s.y = y;
      s.vx = Math.cos(angle) * spd;
      s.vy = Math.sin(angle) * spd;
      s.maxLife = 0.24 + Math.random() * 0.36;
      s.life = s.maxLife;
      s.color = color;
      s.size = 1.6 + Math.random() * 2.4;
    }
  }

  update(state, dt) {
    const windNorm = state.windIntensity / 100;
    const dir = state.windDirection;
    const baseSpeed = 190 + windNorm * 1550;
    const verticalDrift = Math.sin(state.gameTime * 1.5) * (14 + windNorm * 44);

    for (let i = 0; i < this.windCount; i++) {
      const p = this.windStreaks[i];
      const spd = baseSpeed * p.speedMul * (0.55 + p.layer * 0.75);
      p.x += dir * spd * dt;
      p.y += verticalDrift * (0.4 + p.layer * 0.6) * dt;

      if (dir > 0 && p.x - p.len > LOGICAL_WIDTH) {
        p.x = -p.len - Math.random() * 140;
        p.y = Math.random() * 820;
      } else if (dir < 0 && p.x + p.len < 0) {
        p.x = LOGICAL_WIDTH + p.len + Math.random() * 140;
        p.y = Math.random() * 820;
      }
      if (p.y > 820) p.y = 20;
      if (p.y < 0) p.y = 810;
    }

    const rainSlant = dir * (160 + windNorm * 640);
    for (let i = 0; i < this.rainCount; i++) {
      const r = this.rain[i];
      const sp = r.speed * (0.65 + windNorm * 0.7);
      r.x += rainSlant * dt;
      r.y += sp * dt;
      if (r.y > 850) {
        r.y = -20 - Math.random() * 80;
        r.x = Math.random() * LOGICAL_WIDTH;
      }
      if (r.x > LOGICAL_WIDTH + 40) r.x -= LOGICAL_WIDTH + 80;
      if (r.x < -40) r.x += LOGICAL_WIDTH + 80;
    }

    for (let i = 0; i < this.splashCount; i++) {
      const sp = this.splashes[i];
      sp.life += sp.speed * (0.7 + windNorm * 0.9) * dt;
      if (sp.life >= 1) {
        sp.life = 0;
        sp.x = 80 + Math.random() * 1760;
        sp.y = 785 + Math.random() * 265;
      }
    }

    for (let i = 0; i < this.dustCount; i++) {
      const d = this.dust[i];
      d.phase += dt * 1.8;
      d.x += dir * (d.speed + windNorm * 140) * dt;
      d.y += Math.sin(d.phase) * 14 * dt;
      if (dir > 0 && d.x > 1800) d.x = 120;
      if (dir < 0 && d.x < 120) d.x = 1800;
    }

    for (let i = 0; i < this.debrisCount; i++) {
      const d = this.debris[i];
      d.phase += dt * (2.2 + windNorm * 5);
      d.rot += d.rotSpeed * dt;
      d.x += dir * (105 + windNorm * 740) * (0.6 + d.size * 0.1) * dt;
      d.y += Math.sin(d.phase) * (22 + windNorm * 80) * dt;

      if (dir > 0 && d.x > LOGICAL_WIDTH + 20) {
        d.x = -20;
        d.y = 70 + Math.random() * 700;
      } else if (dir < 0 && d.x < -20) {
        d.x = LOGICAL_WIDTH + 20;
        d.y = 70 + Math.random() * 700;
      }
    }

    // Mirror mechanical rotation sparks
    if (state.mirrorA.rotating && Math.random() < 0.6) {
      this.emitSparks(715, 368, 2, PALETTE.cyanBright, 165);
    }
    if (state.mirrorB.rotating && Math.random() < 0.6) {
      this.emitSparks(1205, 368, 2, PALETTE.amberBright, 165);
    }

    // Occasional conduit / motor electrical sparks under high allocation or overload
    if (!state.winSequence.active && isPlayingMode(state.mode)) {
      if ((state.motorA.stress > 0.68 || state.motorA.power > 72) && Math.random() < 0.22) {
        this.emitSparks(480 + Math.random() * 140, 520 + Math.random() * 70, 1, PALETTE.cyanBright, 140);
      }
      if ((state.motorB.stress > 0.68 || state.motorB.power > 72) && Math.random() < 0.22) {
        this.emitSparks(1300 + Math.random() * 140, 520 + Math.random() * 70, 1, PALETTE.amberBright, 140);
      }
      if (state.motorA.stress > 0.72 && Math.random() < 0.25) {
        this.emitSparks(670 + (Math.random() - 0.5) * 70, 610, 2, PALETTE.red, 180);
      }
      if (state.motorB.stress > 0.72 && Math.random() < 0.25) {
        this.emitSparks(1250 + (Math.random() - 0.5) * 70, 610, 2, PALETTE.red, 180);
      }
    }

    for (let i = 0; i < this.sparkPoolSize; i++) {
      const s = this.sparks[i];
      if (!s.active) continue;
      s.life -= dt;
      if (s.life <= 0) {
        s.active = false;
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 260 * dt;
      s.vx *= Math.exp(-2.4 * dt);
    }
  }

  renderWindBack(ctx, state) {
    const windNorm = state.windIntensity / 100;
    const isGust = state.windPhase === 'GUST';
    const isLull = state.windPhase === 'LULL';
    const dir = state.windDirection;
    const step = state.settings?.graphicsQuality === 'BALANCED' ? 2 : 1;

    ctx.save();
    const rainDx = dir * (5 + windNorm * 20);
    for (let i = 0; i < this.rainCount; i += step) {
      const r = this.rain[i];
      ctx.strokeStyle = `rgba(155, 205, 250, ${r.alpha * (0.35 + windNorm * 0.75)})`;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x + rainDx, r.y + r.len);
      ctx.stroke();
    }

    for (let i = 0; i < this.windCount; i += step) {
      const p = this.windStreaks[i];
      if (p.layer > 0.55) continue;
      const streakLen = p.len * (0.45 + windNorm * 1.25);
      const alpha = p.alpha * (isLull ? 0.32 : 0.45 + windNorm * 0.85);
      ctx.strokeStyle = isGust
        ? `rgba(255, 160, 96, ${alpha})`
        : `rgba(150, 212, 250, ${alpha})`;
      ctx.lineWidth = p.thickness;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - dir * streakLen, p.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  renderFloorSplashes(ctx, state) {
    const windNorm = state.windIntensity / 100;
    ctx.save();
    for (let i = 0; i < this.splashCount; i++) {
      const sp = this.splashes[i];
      const alpha = (1 - sp.life) * (0.14 + windNorm * 0.22);
      const rx = Math.max(0.2, sp.life * sp.maxR);
      const ry = Math.max(0.1, rx * 0.34);
      ctx.strokeStyle = sp.x < 960
        ? `rgba(125, 235, 255, ${alpha})`
        : `rgba(255, 190, 110, ${alpha})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  renderWindFront(ctx, state) {
    const windNorm = state.windIntensity / 100;
    const isGust = state.windPhase === 'GUST';
    const isLull = state.windPhase === 'LULL';
    const dir = state.windDirection;

    ctx.save();
    for (let i = 0; i < this.windCount; i++) {
      const p = this.windStreaks[i];
      if (p.layer <= 0.55) continue;
      const streakLen = p.len * (0.5 + windNorm * 1.35);
      const alpha = p.alpha * (isLull ? 0.25 : 0.42 + windNorm * 0.85);
      ctx.strokeStyle = isGust
        ? `rgba(255, 130, 74, ${alpha})`
        : `rgba(182, 234, 255, ${alpha * 0.78})`;
      ctx.lineWidth = p.thickness;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - dir * streakLen, p.y);
      ctx.stroke();
    }

    // Lit atmospheric dust motes
    for (let i = 0; i < this.dustCount; i++) {
      const d = this.dust[i];
      const isLeft = d.x < 960;
      ctx.fillStyle = isLeft ? '#9BF4FF' : '#FFD99E';
      ctx.globalAlpha = 0.16 + 0.16 * Math.sin(d.phase);
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Debris
    for (let i = 0; i < this.debrisCount; i++) {
      const d = this.debris[i];
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      ctx.globalAlpha = d.alpha * (0.35 + windNorm * 0.65);
      ctx.fillStyle = d.x < 960 ? '#78A8CC' : '#C98F4E';
      ctx.fillRect(-d.size * 0.6, -d.size * 0.35, d.size * 1.2, d.size * 0.7);
      ctx.restore();
    }

    // Sparks
    for (let i = 0; i < this.sparkPoolSize; i++) {
      const s = this.sparks[i];
      if (!s.active) continue;
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
