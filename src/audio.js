import { GameState, isPlayingMode } from './state.js';

/**
 * Centralized Web Audio API Mixer + Multi-Layer Dynamic Sci-Fi Music Sequencer:
 *   MUSIC / SFX / UI / AMBIENCE -> DynamicsCompressor (Limiter) -> MASTER -> Output
 * Tuned for clear audibility on standard laptop speakers without clipping.
 */
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.compressor = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.uiGain = null;
    this.ambGain = null;

    this.initialized = false;
    this.audioEnabled = true;
    this.sfxEnabled = true;
    this.musicEnabled = true;

    // Continuous ambience & motor voices
    this.windGain = null;
    this.windFilter = null;
    this.coreHumOsc = null;
    this.coreHumGain = null;
    this.motorAOsc = null;
    this.motorAGain = null;
    this.motorBOsc = null;
    this.motorBGain = null;
    this.potHumOsc = null;
    this.potHumGain = null;

    // Dynamic music pad voices + step sequencer
    this.padOsc1 = null;
    this.padOsc2 = null;
    this.padOsc3 = null;
    this.padFilter = null;
    this.padGain = null;
    this.noiseBuffer = null;

    this.musicStepTimer = 0;
    this.musicStepIndex = 0;
    this.lastPotTickValue = 50;
    this.wasInTarget = false;
    this.wasExactLock = false;
    this.wasGustActive = false;
    this.lastAlarmTime = 0;
    this.lastCritTime = 0;
    this.lastHoverTime = 0;
    this.lastUpdateRealTime = 0;
  }

  unlock() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      this.ctx = new AudioCtx();

      // Master compressor / limiter prevents clipping across intense storms & layered synths
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -10;
      this.compressor.knee.value = 8;
      this.compressor.ratio.value = 10;
      this.compressor.attack.value = 0.003;
      this.compressor.release.value = 0.14;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.88;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.88;

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.9;

      this.uiGain = this.ctx.createGain();
      this.uiGain.gain.value = 0.9;

      this.ambGain = this.ctx.createGain();
      this.ambGain.gain.value = 0.85;

      this.musicGain.connect(this.compressor);
      this.sfxGain.connect(this.compressor);
      this.uiGain.connect(this.compressor);
      this.ambGain.connect(this.compressor);

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this._buildNoiseBuffer();
      this._setupAmbienceAndMotors();
      this._setupMusicBed();
      this.lastUpdateRealTime = performance.now() * 0.001;
      this.initialized = true;
    } catch {
      this.initialized = false;
    }
  }

  _buildNoiseBuffer() {
    const ctx = this.ctx;
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.045 * white) / 1.045;
      lastOut = data[i];
      data[i] *= 3.2;
    }
    this.noiseBuffer = noiseBuffer;
  }

  _setupAmbienceAndMotors() {
    const ctx = this.ctx;

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = this.noiseBuffer;
    noiseSource.loop = true;

    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 380;
    this.windFilter.Q.value = 0.9;

    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0.04;

    noiseSource.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.ambGain);
    noiseSource.start();

    // Motor A (Cyan): clean midrange-present harmonic turbine tone
    this.motorAOsc = ctx.createOscillator();
    this.motorAOsc.type = 'triangle';
    this.motorAOsc.frequency.value = 110;
    const filterA = ctx.createBiquadFilter();
    filterA.type = 'lowpass';
    filterA.frequency.value = 420;
    this.motorAGain = ctx.createGain();
    this.motorAGain.gain.value = 0.0;
    this.motorAOsc.connect(filterA);
    filterA.connect(this.motorAGain);
    this.motorAGain.connect(this.ambGain);
    this.motorAOsc.start();

    // Motor B (Amber): warmer low-mid mechanical tone
    this.motorBOsc = ctx.createOscillator();
    this.motorBOsc.type = 'sawtooth';
    this.motorBOsc.frequency.value = 82;
    const filterB = ctx.createBiquadFilter();
    filterB.type = 'lowpass';
    filterB.frequency.value = 320;
    this.motorBGain = ctx.createGain();
    this.motorBGain.gain.value = 0.0;
    this.motorBOsc.connect(filterB);
    filterB.connect(this.motorBGain);
    this.motorBGain.connect(this.ambGain);
    this.motorBOsc.start();

    // Central core harmonic hum
    this.coreHumOsc = ctx.createOscillator();
    this.coreHumOsc.type = 'sine';
    this.coreHumOsc.frequency.value = 110;
    this.coreHumGain = ctx.createGain();
    this.coreHumGain.gain.value = 0.0;
    this.coreHumOsc.connect(this.coreHumGain);
    this.coreHumGain.connect(this.ambGain);
    this.coreHumOsc.start();

    // Potentiometer electrical feedback hum while dragging
    this.potHumOsc = ctx.createOscillator();
    this.potHumOsc.type = 'triangle';
    this.potHumOsc.frequency.value = 220;
    this.potHumGain = ctx.createGain();
    this.potHumGain.gain.value = 0.0;
    this.potHumOsc.connect(this.potHumGain);
    this.potHumGain.connect(this.sfxGain);
    this.potHumOsc.start();
  }

  _setupMusicBed() {
    const ctx = this.ctx;

    // Midrange-present 3-oscillator D-minor sci-fi atmospheric pad (clearly audible on laptop speakers)
    this.padFilter = ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.value = 780;
    this.padFilter.Q.value = 1.6;

    this.padGain = ctx.createGain();
    this.padGain.gain.value = 0.24;

    this.padOsc1 = ctx.createOscillator();
    this.padOsc1.type = 'sawtooth';
    this.padOsc1.frequency.value = 146.83; // D3 (audible on small speakers)

    this.padOsc2 = ctx.createOscillator();
    this.padOsc2.type = 'triangle';
    this.padOsc2.frequency.value = 220.0; // A3

    this.padOsc3 = ctx.createOscillator();
    this.padOsc3.type = 'sawtooth';
    this.padOsc3.frequency.value = 293.66; // D4 harmonic shimmer
    this.padOsc3.detune.value = 6;

    const osc3Gain = ctx.createGain();
    osc3Gain.gain.value = 0.42;

    this.padOsc1.connect(this.padFilter);
    this.padOsc2.connect(this.padFilter);
    this.padOsc3.connect(osc3Gain);
    osc3Gain.connect(this.padFilter);
    this.padFilter.connect(this.padGain);
    this.padGain.connect(this.musicGain);

    this.padOsc1.start();
    this.padOsc2.start();
    this.padOsc3.start();
  }

  _computeMusicParams(state) {
    if (state.mode === GameState.WIN) {
      return {
        mode: 'WIN',
        tier: 0,
        stepInterval: 0.42,
        padVol: 0.28,
        padCutoff: 960,
        pulseVol: 0.22,
        arpVol: 0.16,
        percVol: 0,
        tension: 0,
        padNotes: [146.83, 220.0, 369.99], // D major warm chord
      };
    }

    if (state.mode === GameState.LOSE) {
      return {
        mode: 'LOSE',
        tier: 0,
        stepInterval: 0.65,
        padVol: 0.12,
        padCutoff: 280,
        pulseVol: 0.08,
        arpVol: 0,
        percVol: 0,
        tension: 0,
        padNotes: [110.0, 146.83, 155.56],
      };
    }

    const inPlay = (isPlayingMode(state.mode) || state.mode === GameState.LEVEL_INTRO) && !state.isPaused;
    if (!inPlay) {
      // Atmospheric menu / pause / level-select bed
      return {
        mode: state.isPaused ? 'PAUSED' : 'MENU',
        tier: 0,
        stepInterval: 0.44,
        padVol: state.isPaused ? 0.11 : 0.22,
        padCutoff: state.isPaused ? 420 : 720,
        pulseVol: state.isPaused ? 0.08 : 0.22,
        arpVol: state.isPaused ? 0.04 : 0.13,
        percVol: 0,
        tension: 0,
        padNotes: [146.83, 220.0, 293.66],
      };
    }

    const lvl = state.level || 1;
    let tier = 1; // Level 01-05: low tension
    if (lvl >= 20) tier = 5; // Level 20: maximum intensity
    else if (lvl >= 16) tier = 4; // Level 16-19: heavy storm tension
    else if (lvl >= 11) tier = 3; // Level 11-15: high tension
    else if (lvl >= 6) tier = 2; // Level 06-10: increasing rhythm

    const stab = state.stability;
    let stabTension = 0; // >70%: calm
    if (stab < 20) stabTension = 3; // <20%: critical
    else if (stab < 40) stabTension = 2; // 20-40%: high tension
    else if (stab <= 70) stabTension = 1; // 40-70%: tension

    const stepInterval = Math.max(0.145, 0.33 - tier * 0.032 - stabTension * 0.022);
    const padCutoff = 680 + tier * 150 + stabTension * 220;
    const padVol = state.winSequence.active ? 0.28 : 0.22 + tier * 0.022;
    const pulseVol = state.loseSequence.active ? 0.08 : 0.26 + tier * 0.032 + stabTension * 0.022;
    const arpVol = state.loseSequence.active ? 0 : 0.13 + tier * 0.024 + stabTension * 0.02;
    const percVol = tier >= 2 && !state.winSequence.active && !state.loseSequence.active ? 0.09 + tier * 0.022 + stabTension * 0.015 : 0;

    return {
      mode: 'PLAY',
      tier,
      stepInterval,
      padVol,
      padCutoff,
      pulseVol,
      arpVol,
      percVol,
      tension: stabTension,
      padNotes: stabTension >= 2 ? [146.83, 220.0, 311.13] : [146.83, 220.0, 293.66],
    };
  }

  _triggerMusicStep(params, now) {
    if (!this.ctx || !this.audioEnabled || !this.musicEnabled || this.ctx.state !== 'running') return;
    if (params.mode === 'LOSE') return;

    // Bass notes sit in 110-220Hz range so normal laptop speakers reproduce them clearly
    const calmBass = [146.83, 146.83, 220.0, 196.0, 146.83, 174.61, 220.0, 164.81]; // D3, A3, G3, F3, E3
    const tenseBass = [146.83, 293.66, 155.56, 220.0, 146.83, 261.63, 174.61, 233.08]; // adds Eb3 / Bb3 tension
    const winBass = [146.83, 185.0, 220.0, 293.66, 220.0, 185.0, 146.83, 220.0]; // D major resolution

    const arpNotes = [293.66, 349.23, 440.0, 523.25, 440.0, 329.63, 392.0, 440.0];
    const critArp = [293.66, 311.13, 440.0, 466.16, 587.33, 466.16, 349.23, 311.13];
    const winArp = [293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 440.0, 587.33];

    const step = this.musicStepIndex % 8;
    const bar = Math.floor(this.musicStepIndex / 8);
    this.musicStepIndex = (this.musicStepIndex + 1) % 64;

    const bassArray = params.mode === 'WIN' ? winBass : params.tension >= 2 ? tenseBass : calmBass;
    const bassFreq = bassArray[step];
    const playBass = params.tier === 0 ? step % 2 === 0 : true;

    if (playBass && params.pulseVol > 0.01) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = params.tier >= 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(bassFreq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620 + params.tier * 180 + params.tension * 220, now);
      filter.frequency.exponentialRampToValueAtTime(240, now + params.stepInterval * 0.9);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(params.pulseVol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + params.stepInterval * 0.92);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + params.stepInterval);
    }

    // Melodic / arpeggio synth pulse in 293-587Hz (cuts through cleanly on all speakers)
    if (params.arpVol > 0.01 && (params.tier >= 2 || step % 2 === 1)) {
      const arpScale = params.mode === 'WIN' ? winArp : params.tension >= 2 ? critArp : arpNotes;
      const arpFreq = arpScale[(step + bar) % 8];
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = params.tension >= 2 ? 'triangle' : 'sine';
      osc2.frequency.setValueAtTime(arpFreq, now);

      gain2.gain.setValueAtTime(0.001, now);
      gain2.gain.linearRampToValueAtTime(params.arpVol, now + 0.012);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + params.stepInterval * 0.8);

      osc2.connect(gain2);
      gain2.connect(this.musicGain);
      osc2.start(now);
      osc2.stop(now + params.stepInterval * 0.84);
    }

    // Rhythmic percussive transient on tiers 2..5 (kick pulse on downbeats, crisp hi-hat on offbeats)
    if (params.percVol > 0.01) {
      if (step % 2 === 0) {
        const kick = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(145, now);
        kick.frequency.exponentialRampToValueAtTime(52, now + 0.09);
        kGain.gain.setValueAtTime(params.percVol * 1.1, now);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        kick.connect(kGain);
        kGain.connect(this.musicGain);
        kick.start(now);
        kick.stop(now + 0.12);
      } else if (params.tier >= 3 || params.tension >= 1) {
        const hat = this.ctx.createBufferSource();
        hat.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 3400;
        const hGain = this.ctx.createGain();
        hGain.gain.setValueAtTime(params.percVol * 0.38, now);
        hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        hat.connect(hp);
        hp.connect(hGain);
        hGain.connect(this.musicGain);
        hat.start(now);
        hat.stop(now + 0.05);
      }
    }
  }

  update(state) {
    if (!this.initialized || !this.ctx) return;

    const s = state.settings;
    this.audioEnabled = Boolean(s.audioEnabled);
    this.musicEnabled = this.audioEnabled && !s.muteMusic;
    this.sfxEnabled = this.audioEnabled && !s.muteSfx;

    const masterVal = this.audioEnabled ? s.masterVolume : 0;
    const musicVal = this.musicEnabled ? (typeof s.musicVolume === 'number' ? s.musicVolume : 0.88) : 0;
    const sfxVal = this.sfxEnabled ? (typeof s.sfxVolume === 'number' ? s.sfxVolume : 0.9) : 0;

    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(masterVal * 1.25, now, 0.05);
    this.musicGain.gain.setTargetAtTime(musicVal * 1.15, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(sfxVal * 1.05, now, 0.05);
    this.uiGain.gain.setTargetAtTime(sfxVal * 1.0, now, 0.05);
    this.ambGain.gain.setTargetAtTime(sfxVal * 0.92, now, 0.06);

    const realNow = performance.now() * 0.001;
    const dt = Math.max(0, Math.min(0.08, realNow - this.lastUpdateRealTime));
    this.lastUpdateRealTime = realNow;

    const musicParams = this._computeMusicParams(state);
    if (this.padFilter && this.padGain) {
      this.padFilter.frequency.setTargetAtTime(musicParams.padCutoff, now, 0.24);
      this.padGain.gain.setTargetAtTime(musicParams.padVol, now, 0.26);
      this.padOsc1.frequency.setTargetAtTime(musicParams.padNotes[0], now, 0.25);
      this.padOsc2.frequency.setTargetAtTime(musicParams.padNotes[1], now, 0.25);
      this.padOsc3.frequency.setTargetAtTime(musicParams.padNotes[2], now, 0.25);
    }

    this.musicStepTimer += dt;
    if (this.musicStepTimer >= musicParams.stepInterval) {
      this.musicStepTimer %= musicParams.stepInterval;
      this._triggerMusicStep(musicParams, now);
    }

    const inPlay = isPlayingMode(state.mode);
    if (!inPlay || state.isPaused) {
      const idleWind = state.mode === GameState.MENU || state.mode === GameState.LEVEL_SELECT ? 0.04 : 0.015;
      this.windGain.gain.setTargetAtTime(idleWind, now, 0.16);
      this.motorAGain.gain.setTargetAtTime(0.014, now, 0.16);
      this.motorBGain.gain.setTargetAtTime(0.014, now, 0.16);
      if (this.coreHumGain) this.coreHumGain.gain.setTargetAtTime(0.018, now, 0.16);
      if (this.potHumGain) this.potHumGain.gain.setTargetAtTime(0, now, 0.08);
      this.wasInTarget = false;
      this.wasExactLock = false;
      this.wasGustActive = false;
      return;
    }

    // Wind audio scaling + gust burst cue
    const windNorm = state.windIntensity / 100;
    const isGust = state.windPhase === 'GUST';
    if (isGust && !this.wasGustActive) {
      this.playWindGustBurst();
    }
    this.wasGustActive = isGust;

    const windVol = state.winSequence.active ? 0.025 : 0.035 + windNorm * 0.28 + (isGust ? 0.09 : 0);
    const windFreq = 260 + windNorm * 880 + (isGust ? 220 : 0);
    this.windGain.gain.setTargetAtTime(windVol, now, 0.1);
    this.windFilter.frequency.setTargetAtTime(windFreq, now, 0.12);

    // Central core hum
    if (this.coreHumOsc && this.coreHumGain) {
      const coreFreq = 92 + state.machine.hubSpeed * 22;
      const coreVol = state.loseSequence.active ? 0.008 : 0.048;
      this.coreHumOsc.frequency.setTargetAtTime(coreFreq, now, 0.1);
      this.coreHumGain.gain.setTargetAtTime(coreVol, now, 0.1);
    }

    // Twin motor hums (Motor A cyan clean tone, Motor B deeper amber tone)
    const freqA = 92 + (state.motorA.rpm / 5200) * 145;
    const freqB = 72 + (state.motorB.rpm / 5200) * 118;
    const volA = state.loseSequence.active ? 0.01 : 0.026 + (state.motorA.power / 100) * 0.082;
    const volB = state.loseSequence.active ? 0.01 : 0.026 + (state.motorB.power / 100) * 0.074;

    this.motorAOsc.frequency.setTargetAtTime(freqA, now, 0.08);
    this.motorBOsc.frequency.setTargetAtTime(freqB, now, 0.08);
    this.motorAGain.gain.setTargetAtTime(volA, now, 0.08);
    this.motorBGain.gain.setTargetAtTime(volB, now, 0.08);

    // Potentiometer continuous drag electrical hum + tactile detent ticks
    if (this.potHumOsc && this.potHumGain) {
      const potSpeed = Math.min(1, Math.abs(state.potentiometer.velocity) / 70);
      const dragVol = state.potentiometer.isDragging || potSpeed > 0.15 ? 0.018 + potSpeed * 0.045 : 0;
      this.potHumOsc.frequency.setTargetAtTime(180 + (state.potentiometer.value / 100) * 260, now, 0.05);
      this.potHumGain.gain.setTargetAtTime(dragVol, now, 0.05);
    }

    if (Math.abs(state.potentiometer.value - this.lastPotTickValue) >= 3.2) {
      this.lastPotTickValue = state.potentiometer.value;
      this.playPotTick(state.potentiometer.value / 100);
    }

    const err = Math.abs(state.potentiometer.value - state.targetA);
    const tol = state.levelParams ? state.levelParams.tolerance : 7.0;
    const inTarget = err <= tol;
    const exactLock = err <= 1.6;

    if (inTarget && !this.wasInTarget) {
      this.playTargetConfirm(false);
    }
    if (exactLock && !this.wasExactLock) {
      this.playTargetConfirm(true);
    }
    this.wasInTarget = inTarget;
    this.wasExactLock = exactLock;

    // Warning alarms
    if (!state.winSequence.active && !state.loseSequence.active) {
      if (state.windPhase === 'GUST_WARNING' && now - this.lastAlarmTime > 1.05) {
        this.lastAlarmTime = now;
        this.playWarningAlarm();
      }
      if (state.stability < 32 && now - this.lastCritTime > 0.72) {
        this.lastCritTime = now;
        this.playStabilityWarning(state.stability / 32);
      }
    }
  }

  _canPlaySfx() {
    return this.initialized && this.sfxEnabled && this.ctx && this.ctx.state === 'running';
  }

  playHover() {
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastHoverTime < 0.06) return;
    this.lastHoverTime = now;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.03);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(gain);
    gain.connect(this.uiGain);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  playClick(pitch = 640) {
    this.unlock();
    if (!this.initialized || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.48, now + 0.06);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(this.uiGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playBack() {
    this.playClick(420);
  }

  playLocked() {
    this.unlock();
    if (!this.initialized || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.setValueAtTime(145, now + 0.06);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.uiGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playPotTick(ratio) {
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(560 + ratio * 320, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.025);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  playTargetConfirm(strong) {
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(strong ? 880 : 660, now);
    if (strong) osc.frequency.setValueAtTime(1174.66, now + 0.045);
    gain.gain.setValueAtTime(strong ? 0.15 : 0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (strong ? 0.18 : 0.1));
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playWindGustBurst() {
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(155, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.45);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  playMirrorRotate(engaged) {
    this.unlock();
    if (!this.initialized || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(engaged ? 360 : 680, now);
    filter.frequency.exponentialRampToValueAtTime(engaged ? 900 : 320, now + 0.28);
    filter.Q.value = 2.6;

    osc.frequency.setValueAtTime(engaged ? 160 : 260, now);
    osc.frequency.exponentialRampToValueAtTime(engaged ? 290 : 145, now + 0.28);

    gain.gain.setValueAtTime(0.19, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  playWarningAlarm() {
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.setValueAtTime(500, now + 0.11);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  playStabilityWarning(urgencyNorm) {
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 760 + (1 - urgencyNorm) * 280;
    osc.frequency.setValueAtTime(baseFreq, now);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playSystemStall() {
    if (!this.initialized || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(580, now);
    filter.frequency.exponentialRampToValueAtTime(75, now + 1.25);

    osc.frequency.setValueAtTime(185, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 1.25);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 1.38);
  }

  playSystemStabilized() {
    if (!this.initialized || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const notes = [293.66, 369.99, 440.0, 587.33]; // D major celebratory lift
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const start = now + idx * 0.085;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.95);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 1.0);
    });
  }

  playLevelUnlock() {
    if (!this.initialized || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const notes = [587.33, 880.0];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const start = now + 0.35 + idx * 0.09;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(this.uiGain);
      osc.start(start);
      osc.stop(start + 0.5);
    });
  }
}
