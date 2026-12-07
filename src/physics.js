// Physics, Momentum Potentiometer, Motor Dynamics & Stability Rules

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

export function approach(current, target, rate) {
  const diff = target - current;
  if (Math.abs(diff) <= rate) return target;
  return current + Math.sign(diff) * rate;
}

/**
 * Updates the physical momentum-based potentiometer (0..100).
 * Supports responsive dragging with subtle overshoot inertia and smooth keyboard control.
 */
export function updatePotentiometerPhysics(state, input, dt) {
  const pot = state.potentiometer;
  const sens = state.settings.sensitivity;
  const prevValue = pot.value;

  if (pot.isDragging) {
    // Spring-damper pull toward pointer position so rapid sweeps create slight momentum
    const diff = pot.pointerTarget - pot.value;
    const stiffness = 240 * sens;
    const damping = 26;
    const accel = diff * stiffness - pot.velocity * damping;
    pot.velocity += accel * dt;
    pot.value += pot.velocity * dt;

    // Keep tight precision near slow drags while preserving flick momentum
    if (Math.abs(diff) < 0.25 && Math.abs(pot.velocity) < 1.5) {
      pot.value = pot.pointerTarget;
      pot.velocity = 0;
    }
  } else {
    const keyAxis = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (keyAxis !== 0) {
      const accel = keyAxis * 220 * sens;
      pot.velocity += accel * dt;
      const maxSpeed = 88 * sens;
      pot.velocity = clamp(pot.velocity, -maxSpeed, maxSpeed);
    } else {
      // Smooth exponential damping with natural inertia glide on release
      pot.velocity *= Math.exp(-11.5 * dt);
      if (Math.abs(pot.velocity) < 0.08) pot.velocity = 0;

      // Subtle tactile magnetic detent when settling very close to target
      const distToTarget = Math.abs(pot.value - state.targetA);
      if (distToTarget < 1.2 && Math.abs(pot.velocity) < 6) {
        pot.value = lerp(pot.value, state.targetA, dt * 3.5);
      }
    }
    pot.value += pot.velocity * dt;
  }

  // Soft end-stop bounce if pushed rapidly into 0 or 100
  if (pot.value < 0) {
    pot.value = 0;
    if (pot.velocity < 0) pot.velocity = -pot.velocity * 0.18;
  } else if (pot.value > 100) {
    pot.value = 100;
    if (pot.velocity > 0) pot.velocity = -pot.velocity * 0.18;
  }

  const deltaSpeed = Math.abs(pot.value - prevValue) / Math.max(dt, 0.001);
  pot.overshoot = lerp(pot.overshoot, clamp(pot.velocity / 90, -1, 1), dt * 14);
  pot.glowEnergy = lerp(pot.glowEnergy, clamp(deltaSpeed / 70, 0.15, 1), dt * 10);

  // Record subtle motion trail for knob energy ribbon
  if (Math.abs(pot.velocity) > 3 || pot.isDragging) {
    pot.trail.push({ value: pot.value, alpha: 0.75 });
    if (pot.trail.length > 14) pot.trail.shift();
  }
  for (let i = pot.trail.length - 1; i >= 0; i--) {
    pot.trail[i].alpha -= dt * 2.6;
    if (pot.trail[i].alpha <= 0) pot.trail.splice(i, 1);
  }
}

/**
 * Updates mirror angles toward target (0 or 45 deg) using damped spring mechanics.
 */
export function updateMirrorPhysics(mirror, dt, isLossSequence = false) {
  const target = mirror.requiredActive ? 45 : 0;
  mirror.targetAngle = target;

  const diff = target - mirror.angle;
  if (Math.abs(diff) > 0.08 || Math.abs(mirror.angularVelocity) > 0.08) {
    // ~420ms damped spring settling cleanly inside 350-600ms spec
    const accel = diff * 155 - mirror.angularVelocity * 19;
    mirror.angularVelocity += accel * dt;
    mirror.angle += mirror.angularVelocity * dt;
    mirror.rotating = true;
    mirror.highlightSweep = (mirror.highlightSweep + dt * 2.4) % 1;
  } else {
    mirror.angle = target;
    mirror.angularVelocity = 0;
    mirror.rotating = false;
  }

  if (isLossSequence) {
    mirror.angle += Math.sin(performance.now() * 0.045 + (mirror.id === 'A' ? 0 : 2)) * 1.8;
  }

  mirror.switchPulse = Math.max(0, mirror.switchPulse - dt * 2.2);
}

/**
 * Updates Motor A and Motor B power, RPM, Load, and Central Machine kinematics.
 */
export function updateMotorsAndMachine(state, dt) {
  const powerA = state.potentiometer.value;
  const powerB = 100 - powerA;
  const lp = state.levelParams || {};
  const responseRate = lp.responseRate || 6.5;
  const rpmScale = lp.rpmScale || 1.0;
  const loadStrictness = lp.loadStrictness || 1.0;

  const mA = state.motorA;
  const mB = state.motorB;

  mA.power = lerp(mA.power, powerA, dt * responseRate);
  mB.power = lerp(mB.power, powerB, dt * responseRate);

  const windFactor = state.windIntensity / 100;
  const gustSurge = state.windPhase === 'GUST' ? 12 : state.windPhase === 'LULL' ? -10 : 0;
  const dirBiasA = state.windDirection > 0 ? windFactor * 6 : -windFactor * 3;
  const dirBiasB = state.windDirection < 0 ? windFactor * 6 : -windFactor * 3;

  // During loss sequence, motors spin down and flicker
  if (state.loseSequence.active) {
    const decay = 1 - state.loseSequence.progress;
    mA.targetRpm = 280 * decay;
    mB.targetRpm = 240 * decay;
    mA.targetLoad = 96;
    mB.targetLoad = 98;
    mA.flicker = 0.4 + 0.6 * Math.abs(Math.sin(state.gameTime * 32));
    mB.flicker = 0.4 + 0.6 * Math.abs(Math.cos(state.gameTime * 29));
  } else if (state.winSequence.active) {
    // Synchronize smoothly during win sequence
    mA.targetRpm = 3000;
    mB.targetRpm = 3000;
    mA.targetLoad = 42;
    mB.targetLoad = 42;
    mA.flicker = 0;
    mB.flicker = 0;
  } else {
    // RPM scales with allocated power + wind aerodynamic coupling + level rpmScale
    const flutterA = (Math.sin(state.gameTime * 11.3) * 0.5 + Math.cos(state.gameTime * 17.7) * 0.5) * windFactor * 180;
    const flutterB = (Math.cos(state.gameTime * 10.7) * 0.5 + Math.sin(state.gameTime * 19.1) * 0.5) * windFactor * 180;

    mA.targetRpm = clamp((900 + mA.power * 38 + windFactor * 360 + flutterA) * rpmScale, 400, 5600);
    mB.targetRpm = clamp((900 + mB.power * 38 + windFactor * 360 + flutterB) * rpmScale, 400, 5600);

    // Load stays safe when on-target & mirrors aligned; spikes on power imbalance, misalignment & thermal stress
    const errA = Math.abs(mA.power - state.targetA);
    const errB = Math.abs(mB.power - state.targetB);
    const mirrorPenaltyA = state.mirrorA.alignmentError * 26 * loadStrictness;
    const mirrorPenaltyB = state.mirrorB.alignmentError * 26 * loadStrictness;
    const highPowerA = Math.max(0, mA.power - 62) * 0.42 * Math.max(0, loadStrictness - 1);
    const highPowerB = Math.max(0, mB.power - 62) * 0.42 * Math.max(0, loadStrictness - 1);

    mA.targetLoad = clamp(
      20 + mA.power * 0.42 + errA * 0.95 * loadStrictness + gustSurge + dirBiasA + mirrorPenaltyA + highPowerA,
      12,
      100
    );
    mB.targetLoad = clamp(
      20 + mB.power * 0.42 + errB * 0.95 * loadStrictness + gustSurge + dirBiasB + mirrorPenaltyB + highPowerB,
      12,
      100
    );

    mA.flicker = mA.stress > 0.6 ? (mA.stress - 0.6) * 1.8 * Math.abs(Math.sin(state.gameTime * 24)) : 0;
    mB.flicker = mB.stress > 0.6 ? (mB.stress - 0.6) * 1.8 * Math.abs(Math.cos(state.gameTime * 26)) : 0;
  }

  mA.rpm = lerp(mA.rpm, mA.targetRpm, dt * 6.5);
  mB.rpm = lerp(mB.rpm, mB.targetRpm, dt * 6.5);
  mA.load = lerp(mA.load, mA.targetLoad, dt * 6.0);
  mB.load = lerp(mB.load, mB.targetLoad, dt * 6.0);

  mA.stress = clamp((mA.load - 58) / 42, 0, 1);
  mB.stress = clamp((mB.load - 58) / 42, 0, 1);

  // Spin motor rotors proportional to RPM
  mA.angle = (mA.angle + (mA.rpm / 60) * Math.PI * 0.35 * dt) % (Math.PI * 2);
  mB.angle = (mB.angle - (mB.rpm / 60) * Math.PI * 0.35 * dt) % (Math.PI * 2);

  mA.conduitPhase = (mA.conduitPhase + (0.6 + mA.power * 0.028) * dt) % 1;
  mB.conduitPhase = (mB.conduitPhase + (0.6 + mB.power * 0.028) * dt) % 1;

  // Central kinetic machine assembly
  const mach = state.machine;
  const avgRpm = (mA.rpm + mB.rpm) * 0.5;
  const targetHubSpeed = state.loseSequence.active
    ? 0.08
    : state.winSequence.active
    ? 1.15
    : 0.45 + (avgRpm / 3600) * 1.35;

  mach.hubSpeed = lerp(mach.hubSpeed, targetHubSpeed, dt * 4);
  mach.hubAngle = (mach.hubAngle + mach.hubSpeed * dt) % (Math.PI * 2);
  mach.outerRingAngle = (mach.outerRingAngle - mach.hubSpeed * 0.52 * dt) % (Math.PI * 2);
  mach.innerRingAngle = (mach.innerRingAngle + mach.hubSpeed * 1.45 * dt) % (Math.PI * 2);
  mach.pistonPhase = (mach.pistonPhase + mach.hubSpeed * 3.1 * dt) % (Math.PI * 2);

  // Torque tilt reflects Motor A vs Motor B imbalance
  const torqueImbalance = (mA.power - mB.power) / 100;
  mach.torqueTilt = lerp(mach.torqueTilt, torqueImbalance * 0.065, dt * 7);
  mach.armFlexA = lerp(mach.armFlexA, (mA.power - 50) * 0.14 + state.mirrorA.angle * 0.18, dt * 8);
  mach.armFlexB = lerp(mach.armFlexB, (mB.power - 50) * 0.14 + state.mirrorB.angle * 0.18, dt * 8);

  // Vibration & screen shake mapped cleanly to stability tiers (Sections 17 & 19)
  const stab = state.stability;
  const winCalm = state.winSequence.active ? 0.04 : 1;
  const gustVib = state.windPhase === 'GUST' ? 0.55 : state.windPhase === 'LULL' ? 0.2 : 0;
  const lossVib = state.loseSequence.active ? 1.5 : 0;

  let stabVib = 0;
  if (stab < 20) stabVib = 9.5;
  else if (stab < 50) stabVib = 5.0;
  else if (stab < 80) stabVib = 1.8;

  const targetVib = (stabVib + gustVib * 5.2 + lossVib * 9.0) * winCalm;
  mach.vibrationIntensity = lerp(mach.vibrationIntensity, targetVib, dt * 8);

  mach.vibrationX = (Math.sin(state.gameTime * 57) * 0.6 + Math.cos(state.gameTime * 89) * 0.4) * mach.vibrationIntensity;
  mach.vibrationY = (Math.cos(state.gameTime * 63) * 0.6 + Math.sin(state.gameTime * 97) * 0.4) * mach.vibrationIntensity;

  // Screen shake: 0 in normal state, very small/small on gust, brief impact on stall
  const critShake = stab < 20 ? 3.5 : stab < 50 ? 1.4 : 0;
  const gustShake = state.windPhase === 'GUST' ? 2.2 : state.windPhase === 'GUST_WARNING' ? 0.6 : 0;
  const stallShake = state.loseSequence.active ? 8.0 * (1 - state.loseSequence.progress * 0.55) : 0;
  const shakeAmp = (critShake + gustShake + stallShake) * winCalm * state.settings.screenShake;
  state.ui.screenShakeAmp = lerp(state.ui.screenShakeAmp, shakeAmp, dt * 10);
  state.ui.screenShakeX = (Math.random() * 2 - 1) * state.ui.screenShakeAmp;
  state.ui.screenShakeY = (Math.random() * 2 - 1) * state.ui.screenShakeAmp;
}

/**
 * Evaluates stability rules and updates the transparent stability reason & oscilloscope waveform.
 */
export function updateStabilityRules(state, dt, mirrorRequirement) {
  if (state.winSequence.active || state.loseSequence.active) {
    updateStabilityWave(state, dt);
    return;
  }

  const lp = state.levelParams || {};
  const powerError = Math.abs(state.motorA.power - state.targetA);
  const tolerance = lp.tolerance || 7.0;
  const drainScale = lp.drainScale || 1.0;
  const gainScale = lp.gainScale || 1.0;
  const loadStrictness = lp.loadStrictness || 1.0;

  // Mirror alignment check (1 = misaligned, 0 = aligned)
  const reqA = mirrorRequirement.a ? 45 : 0;
  const reqB = mirrorRequirement.b ? 45 : 0;
  state.mirrorA.alignmentError = clamp(Math.abs(state.mirrorA.angle - reqA) / 45, 0, 1);
  state.mirrorB.alignmentError = clamp(Math.abs(state.mirrorB.angle - reqB) / 45, 0, 1);

  const mirrorErrorSum = state.mirrorA.alignmentError + state.mirrorB.alignmentError;
  const overloadThreshold = lp.overloadThreshold || 84;
  const overloadPenalty =
    (Math.max(0, state.motorA.load - overloadThreshold) + Math.max(0, state.motorB.load - overloadThreshold)) * 0.25 * loadStrictness;

  if (state.motorA.load >= overloadThreshold || state.motorB.load >= overloadThreshold) {
    state.metrics.overloadSeconds += dt;
  }

  // Compute stability rate of change
  let delta = 0;
  let reason = 'SYSTEM BALANCED';

  if (powerError <= tolerance && mirrorErrorSum < 0.2 && overloadPenalty < 1.2) {
    // Reward good balancing
    const accuracyBonus = 1 - powerError / tolerance;
    delta = 8.8 * gainScale * (0.45 + 0.55 * accuracyBonus);
    if (state.windPhase === 'GUST') {
      delta *= 0.68;
      reason = 'HOLDING AGAINST GUST';
    }
    state.metrics.timeInBalance += dt;
  } else {
    // Transparently diagnose primary instability cause
    const powerPenalty = Math.max(0, powerError - tolerance) * 0.78 * drainScale;
    const mirrorPenalty = mirrorErrorSum * 8.4 * drainScale;
    const windPenalty = (state.windPhase === 'GUST' ? 3.8 : state.windPhase === 'LULL' ? 2.5 : 0) * drainScale;

    delta = -(powerPenalty + mirrorPenalty + windPenalty + overloadPenalty);

    if (mirrorErrorSum >= 0.5 && mirrorPenalty >= powerPenalty) {
      if (state.mirrorA.alignmentError > 0.4) {
        reason = reqA === 45 ? 'ROTATE MIRROR A 45° [Q]' : 'RESET MIRROR A 0° [Q]';
      } else {
        reason = reqB === 45 ? 'ROTATE MIRROR B 45° [E]' : 'RESET MIRROR B 0° [E]';
      }
    } else if (overloadPenalty >= 1.8 && powerError <= tolerance) {
      reason = state.motorA.load > state.motorB.load ? 'MOTOR A THERMAL OVERLOAD' : 'MOTOR B THERMAL OVERLOAD';
    } else if (powerError > tolerance) {
      reason = state.motorA.power < state.targetA
        ? 'SHIFT POWER TO MOTOR A'
        : 'SHIFT POWER TO MOTOR B';
    } else if (state.windPhase === 'GUST') {
      reason = 'GUST SURGE — STABILIZE';
    } else if (state.windPhase === 'LULL') {
      reason = 'WIND LULL — COMPENSATE';
    }
  }

  state.stabilityDelta = delta;
  state.stabilityReason = reason;
  state.stability = clamp(state.stability + delta * dt, 0, 100);

  if (state.stability >= 65) {
    state.stabilityStatus = 'OPTIMAL';
  } else if (state.stability >= 32) {
    state.stabilityStatus = 'CAUTION';
  } else if (state.stability > 0) {
    state.stabilityStatus = 'CRITICAL';
  } else {
    state.stabilityStatus = 'STALLED';
  }

  // Track metrics
  const powerAcc = clamp(1 - powerError / Math.max(12, tolerance * 2.4), 0, 1);
  const mirrorAcc = clamp(1 - mirrorErrorSum * 0.5, 0, 1);
  state.metrics.accuracySum += powerAcc * 0.72 + mirrorAcc * 0.28;
  state.metrics.accuracySamples += 1;
  state.metrics.minStability = Math.min(state.metrics.minStability, state.stability);
  state.metrics.stabilitySum += state.stability;
  state.metrics.stabilitySamples += 1;

  updateStabilityWave(state, dt);
}

function updateStabilityWave(state, dt) {
  const stabNorm = state.stability / 100;
  state.wavePhase += dt * (4 + (1 - stabNorm) * 14);
  const wave = state.stabilityWave;
  wave.shift();

  let sample = 0;
  if (state.loseSequence.active) {
    sample = (Math.random() * 2 - 1) * (1 - state.loseSequence.progress) * 0.9;
  } else if (state.winSequence.active) {
    sample = Math.sin(state.wavePhase) * 0.25;
  } else {
    const jitter = (1 - stabNorm) * (Math.random() * 2 - 1) * 0.65;
    const harmonic = Math.sin(state.wavePhase) * (0.28 + (1 - stabNorm) * 0.45);
    sample = clamp(harmonic + jitter, -1, 1);
  }
  wave.push(sample);
}
