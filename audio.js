/**
 * PizzArcade Awards 2026 — TGA Broadcast Sound & Music Engine
 * 100% Web Audio API procedural synthesis (DMCA-safe for live streaming),
 * plus optional custom audio file override per category via `category.audio`.
 */

const NOTE_FREQ = {
  A1: 55.0, Bb1: 58.27, B1: 61.74,
  C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.0, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Gs3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Gs4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, F6: 1396.91, G6: 1567.98, A6: 1760.0
};

const SHOW_PROGRESSION = [
  { bass: 'D2', pad: ['D3', 'A3', 'E4', 'F4'], arp: ['D5', 'A4', 'F5', 'E5', 'A5', 'E5', 'F5', 'A4'] },
  { bass: 'Bb1', pad: ['Bb2', 'F3', 'A3', 'D4'], arp: ['D5', 'F5', 'A4', 'D5', 'G5', 'F5', 'D5', 'A4'] },
  { bass: 'C2', pad: ['C3', 'G3', 'D4', 'E4'], arp: ['E5', 'G5', 'D5', 'C5', 'G5', 'E5', 'D5', 'G4'] },
  { bass: 'A1', pad: ['A2', 'E3', 'G3', 'Cs4'], arp: ['E5', 'Cs5', 'A4', 'E5', 'G5', 'E5', 'Cs5', 'A4'] }
];

export class ShowAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bedBus = null;
    this.sfxBus = null;
    this.reverbSend = null;
    this.reverbNode = null;
    this.noiseBuffer = null;

    this.isMuted = false;
    this.isShowRunning = false;
    this.schedulerTimer = null;
    this.nextStepTime = 0;
    this.currentStep = 0;

    this.activeCustomAudio = null;
    this.unduckTimer = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.25;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.82;

      this.bedBus = this.ctx.createGain();
      this.bedBus.gain.value = 0.42;

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.9;

      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createHallImpulse(2.3, 2.8);

      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.34;

      this.noiseBuffer = this.createNoiseBuffer(1.2);

      this.bedBus.connect(compressor);
      this.sfxBus.connect(compressor);
      this.bedBus.connect(this.reverbSend);
      this.sfxBus.connect(this.reverbSend);
      this.reverbSend.connect(this.reverbNode);
      this.reverbNode.connect(compressor);

      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  createHallImpulse(durationSec, decay) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        const white = (Math.random() * 2 - 1) * env;
        lp = lp * 0.72 + white * 0.28;
        data[i] = lp;
      }
    }
    return impulse;
  }

  createNoiseBuffer(durationSec) {
    const length = Math.floor(this.ctx.sampleRate * durationSec);
    const buf = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.82, now, 0.04);
    }
    if (this.activeCustomAudio) {
      this.activeCustomAudio.muted = this.isMuted;
    }
    return this.isMuted;
  }

  toggleMute() {
    return this.setMuted(!this.isMuted);
  }

  startShow() {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.isShowRunning) return true;

    this.isShowRunning = true;
    this.currentStep = 0;
    this.nextStepTime = ctx.currentTime + 0.06;

    const now = ctx.currentTime;
    this.bedBus.gain.cancelScheduledValues(now);
    this.bedBus.gain.setValueAtTime(0.01, now);
    this.bedBus.gain.linearRampToValueAtTime(0.42, now + 0.9);

    // Subtle opening cue
    this.playImpactBoom(now + 0.02, 58, 0.35, this.sfxBus);
    this.playChimeArp(['D5', 'A5', 'D6'], now + 0.06, 0.09, 0.8, 0.14, 0.5);

    this.schedulerTimer = window.setInterval(() => this.scheduleShowSteps(), 100);
    return true;
  }

  stopShow() {
    this.isShowRunning = false;
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.ctx && this.bedBus) {
      const now = this.ctx.currentTime;
      this.bedBus.gain.cancelScheduledValues(now);
      this.bedBus.gain.setTargetAtTime(0.0001, now, 0.18);
    }
    return false;
  }

  toggleShow() {
    if (this.isShowRunning) {
      this.stopShow();
      return false;
    }
    return this.startShow();
  }

  scheduleShowSteps() {
    if (!this.isShowRunning || !this.ctx) return;
    const stepDur = 0.3125; // 8th note at 96 BPM (8 steps per bar = 2.5s)
    const lookahead = 0.28;

    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      const barIdx = Math.floor(this.currentStep / 16) % SHOW_PROGRESSION.length;
      const stepIn2Bars = this.currentStep % 16;
      const stepInBar = this.currentStep % 8;
      const chord = SHOW_PROGRESSION[barIdx];

      // Pad & deep bass on start of each 2-bar phrase
      if (stepIn2Bars === 0) {
        this.playWarmPad(chord.pad, this.nextStepTime, stepDur * 15.8, 0.24, this.bedBus);
        this.playBassNote(chord.bass, this.nextStepTime, stepDur * 7.8, 0.26, this.bedBus);
      } else if (stepIn2Bars === 8) {
        this.playBassNote(chord.bass, this.nextStepTime, stepDur * 7.6, 0.22, this.bedBus);
      }

      // Subtle broadcast heartbeat pulse on beats 1 and 3 (steps 0 and 4)
      if (stepInBar === 0 || stepInBar === 4) {
        this.playSoftPulseKick(this.nextStepTime, stepInBar === 0 ? 0.24 : 0.16);
      }

      // Light hi-shimmer tick on off-beats
      if (stepInBar % 2 === 1) {
        this.playSoftTick(this.nextStepTime, 0.045);
      }

      // Gentle TGA shimmer arpeggio note
      const arpNote = chord.arp[stepInBar];
      if (arpNote) {
        const pan = ((stepInBar % 4) - 1.5) * 0.26;
        this.playPluckBell(arpNote, this.nextStepTime, stepDur * 1.4, 0.095, pan, this.bedBus);
      }

      this.nextStepTime += stepDur;
      this.currentStep += 1;
    }
  }

  duckBed(durationSec = 2.6) {
    if (!this.ctx || !this.bedBus || !this.isShowRunning) return;
    if (this.unduckTimer) {
      clearTimeout(this.unduckTimer);
      this.unduckTimer = null;
    }
    const now = this.ctx.currentTime;
    this.bedBus.gain.cancelScheduledValues(now);
    this.bedBus.gain.setTargetAtTime(0.11, now, 0.12);

    this.unduckTimer = window.setTimeout(() => {
      this.unduckBed();
    }, durationSec * 1000);
  }

  unduckBed() {
    if (this.unduckTimer) {
      clearTimeout(this.unduckTimer);
      this.unduckTimer = null;
    }
    if (!this.ctx || !this.bedBus || !this.isShowRunning) return;
    const now = this.ctx.currentTime;
    this.bedBus.gain.cancelScheduledValues(now);
    this.bedBus.gain.setTargetAtTime(0.42, now, 0.45);
  }

  playFlip() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Airy card spin whoosh
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.2;
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.18);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxBus);
    src.start(now);
    src.stop(now + 0.26);

    // Crisp metallic tick
    this.playPluckBell('D6', now + 0.02, 0.16, 0.12, 0, this.sfxBus);
  }

  stopWinnerAudio() {
    if (this.activeCustomAudio) {
      this.activeCustomAudio.pause();
      this.activeCustomAudio.currentTime = 0;
      this.activeCustomAudio = null;
    }
    this.unduckBed();
  }

  playCategoryWinner(category) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stopWinnerAudio();

    // Optional user-supplied MP3/WAV override
    if (category?.audio && category.audio.trim()) {
      const audio = new Audio(category.audio.trim());
      audio.muted = this.isMuted;
      audio.volume = 0.85;
      this.activeCustomAudio = audio;
      this.duckBed(30);
      audio.addEventListener('ended', () => {
        if (this.activeCustomAudio === audio) {
          this.activeCustomAudio = null;
          this.unduckBed();
        }
      });
      audio.play().catch(() => {
        if (this.activeCustomAudio === audio) this.activeCustomAudio = null;
        this.playSynthTheme(category?.id);
      });
      return;
    }

    this.playSynthTheme(category?.id);
  }

  playSynthTheme(categoryId) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;

    const durationMap = {
      'game-of-the-year': 4.8,
      'best-game-direction': 3.4,
      'most-anticipated': 3.4,
      'best-score-music': 3.3
    };
    this.duckBed(durationMap[categoryId] || 2.8);

    switch (categoryId) {
      case 'best-adaptation':
        this.playImpactBoom(t, 64, 0.45);
        this.playBrassChord(['D3', 'A3', 'Fs4'], t + 0.06, 0.55, 0.22, 1700);
        this.playBrassChord(['D3', 'A3', 'D4', 'Fs4', 'A4'], t + 0.45, 2.0, 0.28, 2300);
        this.playChimeArp(['D5', 'A5', 'D6'], t + 0.48, 0.09, 1.1, 0.14, 0.55);
        break;

      case 'best-ongoing':
        this.playStringsSwell(['D3', 'A3', 'E4', 'F4'], t, 2.2, 0.24);
        this.playChimeArp(['D5', 'E5', 'A5', 'D6', 'A5', 'E6'], t + 0.04, 0.13, 0.85, 0.16, 0.7);
        this.playBassNote('D2', t, 2.1, 0.28);
        break;

      case 'best-multiplayer':
        this.playImpactBoom(t, 72, 0.42);
        this.playBrassChord(['F3', 'C4', 'F4'], t + 0.04, 0.18, 0.24, 2400);
        this.playBrassChord(['F3', 'C4', 'A4'], t + 0.22, 0.18, 0.25, 2400);
        this.playBrassChord(['F3', 'C4', 'F4', 'A4', 'C5'], t + 0.4, 1.9, 0.3, 2800);
        this.playChimeArp(['F5', 'A5', 'C6', 'G6'], t + 0.44, 0.08, 0.9, 0.14, 0.6);
        break;

      case 'best-sports-racing':
        this.playSweepUp(120, 440, t, 0.32, 0.24);
        this.playImpactBoom(t + 0.32, 82, 0.5);
        this.playBrassChord(['G3', 'D4', 'G4', 'B4', 'D5'], t + 0.32, 1.8, 0.32, 2900);
        this.playChimeArp(['G5', 'B5', 'D6', 'G6'], t + 0.36, 0.07, 0.75, 0.15, 0.65);
        break;

      case 'best-sim-strategy':
        this.playChimeArp(['D5', 'A4', 'F5', 'E5', 'C5', 'G5', 'A5', 'D6'], t, 0.1, 0.65, 0.18, 0.75);
        this.playStringsSwell(['D3', 'A3', 'E4', 'A4'], t + 0.42, 1.9, 0.24);
        this.playBassNote('D2', t + 0.42, 1.8, 0.26);
        break;

      case 'best-family':
        this.playChimeArp(['C5', 'E5', 'G5', 'B5', 'C6', 'E6'], t, 0.09, 0.95, 0.2, 0.75);
        this.playWarmPad(['C3', 'G3', 'E4', 'B4'], t + 0.18, 2.0, 0.26);
        this.playBassNote('C2', t + 0.18, 1.8, 0.22);
        break;

      case 'best-fighting':
        this.playImpactBoom(t, 92, 0.62);
        this.playSnareCrack(t + 0.18, 0.26);
        this.playImpactBoom(t + 0.32, 80, 0.56);
        this.playRetroLead(['E4', 'G4', 'A4', 'B4', 'E5'], t + 0.04, 0.075, 0.5, 0.2);
        this.playBrassChord(['E3', 'B3', 'E4', 'G4', 'B4'], t + 0.32, 1.75, 0.32, 3100);
        break;

      case 'best-rpg':
        this.playImpactBoom(t, 56, 0.48);
        this.playStringsSwell(['D3', 'A3', 'F4'], t, 0.85, 0.24);
        this.playStringsSwell(['Bb2', 'F3', 'D4', 'F4'], t + 0.55, 0.75, 0.25);
        this.playBrassChord(['D3', 'A3', 'D4', 'Fs4', 'A4'], t + 1.05, 2.0, 0.3, 2200);
        this.playChimeArp(['D5', 'Fs5', 'A5', 'D6'], t + 1.08, 0.11, 1.0, 0.14, 0.5);
        break;

      case 'best-action-adventure':
        this.playImpactBoom(t, 66, 0.45);
        this.playBrassChord(['G3', 'D4', 'Bb4'], t + 0.05, 0.35, 0.25, 2200);
        this.playBrassChord(['A3', 'E4', 'C5'], t + 0.35, 0.35, 0.26, 2400);
        this.playBrassChord(['D3', 'A3', 'D4', 'F4', 'A4', 'D5'], t + 0.68, 1.9, 0.32, 2700);
        break;

      case 'best-action':
        this.playImpactBoom(t, 88, 0.6);
        this.playSnareCrack(t + 0.14, 0.22);
        this.playBrassChord(['D3', 'A3', 'D4', 'F4'], t + 0.16, 0.26, 0.28, 2800);
        this.playImpactBoom(t + 0.42, 74, 0.56);
        this.playBrassChord(['D3', 'A3', 'D4', 'A4', 'D5'], t + 0.42, 1.8, 0.34, 3000);
        break;

      case 'best-independent':
        // Warm arcade retro-pulse meets cinematic sparkle
        this.playRetroLead(['D5', 'E5', 'Fs5', 'A5', 'Cs6', 'D6'], t, 0.095, 0.42, 0.16);
        this.playWarmPad(['D3', 'A3', 'E4', 'Fs4'], t + 0.28, 2.1, 0.26);
        this.playChimeArp(['A5', 'D6', 'Fs6'], t + 0.55, 0.12, 1.0, 0.15, 0.65);
        break;

      case 'best-performance':
        this.playPluckBell('F4', t, 1.1, 0.2, -0.35);
        this.playPluckBell('A4', t + 0.14, 1.1, 0.2, 0.2);
        this.playPluckBell('E5', t + 0.28, 1.4, 0.22, 0.35);
        this.playStringsSwell(['F3', 'C4', 'E4', 'A4', 'C5'], t + 0.32, 2.2, 0.27);
        break;

      case 'best-audio-design':
        this.playSpatialSweep(t, 1.1);
        this.playImpactBoom(t + 0.45, 52, 0.52);
        this.playChimeArp(['D5', 'A5', 'E6', 'F6'], t + 0.48, 0.09, 1.2, 0.18, 0.9);
        this.playWarmPad(['D3', 'A3', 'E4', 'A4'], t + 0.48, 1.9, 0.24);
        break;

      case 'best-score-music':
        this.playChimeArp(['D4', 'A4', 'D5', 'E5', 'F5', 'A5', 'D6', 'E6', 'F6'], t, 0.085, 1.15, 0.17, 0.85);
        this.playStringsSwell(['D3', 'A3', 'F4', 'C5', 'E5'], t + 0.35, 2.4, 0.3);
        this.playBrassChord(['D3', 'A3', 'D4', 'A4'], t + 0.72, 2.0, 0.24, 1900);
        break;

      case 'best-art-direction':
        this.playStringsSwell(['F3', 'C4', 'E4', 'G4', 'B4'], t, 2.5, 0.27);
        this.playChimeArp(['G5', 'B5', 'E6', 'C6'], t + 0.15, 0.16, 1.2, 0.15, 0.7);
        this.playBassNote('F2', t, 2.2, 0.22);
        break;

      case 'best-narrative':
        this.playPluckBell('D4', t, 0.9, 0.18, -0.3);
        this.playPluckBell('A4', t + 0.22, 0.9, 0.18, 0.25);
        this.playPluckBell('F5', t + 0.44, 1.1, 0.2, 0.0);
        this.playPluckBell('E5', t + 0.68, 1.5, 0.2, -0.2);
        this.playStringsSwell(['Bb2', 'F3', 'D4', 'A4'], t + 0.44, 2.1, 0.25);
        break;

      case 'most-anticipated':
        // Tension ticks -> drop -> futuristic chord
        for (let i = 0; i < 4; i++) {
          this.playSoftTick(t + i * 0.2, 0.14 + i * 0.03);
          this.playBassNote('D2', t + i * 0.2, 0.14, 0.18 + i * 0.04);
        }
        this.playSweepUp(140, 620, t + 0.35, 0.45, 0.2);
        this.playImpactBoom(t + 0.84, 54, 0.64);
        this.playBrassChord(['D3', 'A3', 'E4', 'A4', 'D5'], t + 0.85, 2.3, 0.32, 2800);
        this.playChimeArp(['D5', 'A5', 'E6', 'A6'], t + 0.88, 0.1, 1.2, 0.18, 0.7);
        break;

      case 'best-game-direction':
        this.playImpactBoom(t, 60, 0.46);
        this.playImpactBoom(t + 0.28, 56, 0.52);
        this.playBrassChord(['Bb2', 'F3', 'D4', 'A4'], t + 0.05, 0.55, 0.25, 2100);
        this.playBrassChord(['C3', 'G3', 'E4', 'C5'], t + 0.52, 0.55, 0.27, 2300);
        this.playBrassChord(['D3', 'A3', 'D4', 'Fs4', 'A4', 'D5'], t + 1.0, 2.2, 0.34, 2600);
        this.playChimeArp(['D5', 'A5', 'D6'], t + 1.05, 0.1, 1.1, 0.16, 0.6);
        break;

      case 'game-of-the-year':
      default:
        // THE GRAND FINALE ANTHEM
        this.playImpactBoom(t, 52, 0.68);
        this.playBrassChord(['D3', 'A3', 'F4', 'A4'], t + 0.04, 0.68, 0.28, 2200);
        this.playStringsSwell(['D3', 'A3', 'D4', 'F4', 'A4'], t + 0.04, 1.3, 0.26);

        this.playImpactBoom(t + 0.72, 58, 0.58);
        this.playBrassChord(['Bb2', 'F3', 'Bb3', 'D4', 'F4'], t + 0.72, 0.68, 0.3, 2400);

        this.playBrassChord(['C3', 'G3', 'C4', 'E4', 'G4'], t + 1.4, 0.62, 0.32, 2600);
        this.playSweepUp(180, 740, t + 1.4, 0.6, 0.2);

        // Grand Picardy D-Major Resolution
        this.playImpactBoom(t + 2.02, 50, 0.75);
        this.playSnareCrack(t + 2.02, 0.24);
        this.playBrassChord(['D3', 'A3', 'D4', 'Fs4', 'A4', 'D5'], t + 2.02, 2.6, 0.38, 3000);
        this.playStringsSwell(['D3', 'A3', 'Fs4', 'A4', 'D5', 'Fs5'], t + 2.05, 2.7, 0.32);
        this.playChimeArp(['D5', 'Fs5', 'A5', 'D6', 'Fs6', 'A6'], t + 2.06, 0.1, 1.4, 0.2, 0.85);
        break;
    }
  }

  /* ------------------------------------------------------------------------
     Synthesis Primitives
     ------------------------------------------------------------------------ */

  freq(name) {
    return NOTE_FREQ[name] || 440;
  }

  connectWithPan(node, panValue, bus) {
    if (typeof this.ctx.createStereoPanner === 'function' && panValue !== 0) {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, panValue));
      node.connect(panner);
      panner.connect(bus);
    } else {
      node.connect(bus);
    }
  }

  playWarmPad(notes, start, dur, vol, bus = this.sfxBus) {
    const ctx = this.ctx;
    const perNote = vol / Math.max(1, notes.length);

    notes.forEach((n, idx) => {
      const f = this.freq(n);
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(f, start);
      osc2.frequency.setValueAtTime(f * 1.003, start);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(380, start);
      filter.frequency.linearRampToValueAtTime(920, start + dur * 0.45);
      filter.frequency.linearRampToValueAtTime(480, start + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(perNote, start + Math.min(0.45, dur * 0.3));
      g.gain.setValueAtTime(perNote * 0.85, start + dur * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(g);
      const pan = notes.length > 1 ? ((idx / (notes.length - 1)) - 0.5) * 0.6 : 0;
      this.connectWithPan(g, pan, bus);

      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + dur + 0.05);
      osc2.stop(start + dur + 0.05);
    });
  }

  playStringsSwell(notes, start, dur, vol, bus = this.sfxBus) {
    const ctx = this.ctx;
    const perNote = vol / Math.max(1, notes.length);

    notes.forEach((n, idx) => {
      const f = this.freq(n);
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(f * 0.997, start);
      osc2.frequency.setValueAtTime(f * 1.003, start);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(650, start);
      filter.frequency.linearRampToValueAtTime(1950, start + dur * 0.4);
      filter.frequency.linearRampToValueAtTime(1100, start + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(perNote, start + Math.min(0.32, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(g);
      const pan = notes.length > 1 ? ((idx / (notes.length - 1)) - 0.5) * 0.7 : 0;
      this.connectWithPan(g, pan, bus);

      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + dur + 0.05);
      osc2.stop(start + dur + 0.05);
    });
  }

  playBrassChord(notes, start, dur, vol, cutoff = 2300, bus = this.sfxBus) {
    const ctx = this.ctx;
    const perNote = vol / Math.max(1, notes.length);

    notes.forEach((n, idx) => {
      const f = this.freq(n);
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(f * 0.996, start);
      osc2.frequency.setValueAtTime(f * 1.004, start);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = 1.4;
      filter.frequency.setValueAtTime(480, start);
      filter.frequency.exponentialRampToValueAtTime(cutoff, start + 0.09);
      filter.frequency.exponentialRampToValueAtTime(Math.max(650, cutoff * 0.45), start + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(perNote, start + 0.045);
      g.gain.setValueAtTime(perNote * 0.8, start + dur * 0.65);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(g);
      const pan = notes.length > 1 ? ((idx / (notes.length - 1)) - 0.5) * 0.65 : 0;
      this.connectWithPan(g, pan, bus);

      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + dur + 0.05);
      osc2.stop(start + dur + 0.05);
    });
  }

  playBassNote(note, start, dur, vol, bus = this.sfxBus) {
    const ctx = this.ctx;
    const f = this.freq(note);
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, start);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, start);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(filter);
    filter.connect(g);
    g.connect(bus);

    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  playPluckBell(note, start, dur, vol, pan = 0, bus = this.sfxBus) {
    const ctx = this.ctx;
    const f = this.freq(note);
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(f, start);
    osc2.frequency.setValueAtTime(f * 2, start);

    const g1 = ctx.createGain();
    const g2 = ctx.createGain();
    g1.gain.setValueAtTime(0.0001, start);
    g1.gain.linearRampToValueAtTime(vol, start + 0.012);
    g1.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    g2.gain.setValueAtTime(0.0001, start);
    g2.gain.linearRampToValueAtTime(vol * 0.25, start + 0.01);
    g2.gain.exponentialRampToValueAtTime(0.0001, start + dur * 0.45);

    osc1.connect(g1);
    osc2.connect(g2);
    this.connectWithPan(g1, pan, bus);
    this.connectWithPan(g2, pan, bus);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + dur + 0.05);
    osc2.stop(start + dur + 0.05);
  }

  playChimeArp(notes, start, step, dur, vol, panSpread = 0.6) {
    notes.forEach((n, i) => {
      const pan = notes.length > 1 ? ((i / (notes.length - 1)) - 0.5) * panSpread * 2 : 0;
      this.playPluckBell(n, start + i * step, dur, vol, pan, this.sfxBus);
    });
  }

  playRetroLead(notes, start, step, dur, vol) {
    const ctx = this.ctx;
    notes.forEach((n, i) => {
      const t = start + i * step;
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(this.freq(n), t);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2100, t);
      filter.frequency.exponentialRampToValueAtTime(900, t + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(filter);
      filter.connect(g);
      this.connectWithPan(g, ((i % 2) - 0.5) * 0.35, this.sfxBus);

      osc.start(t);
      osc.stop(t + dur + 0.04);
    });
  }

  playImpactBoom(start, startPitch = 65, vol = 0.55, bus = this.sfxBus) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startPitch * 1.9, start);
    osc.frequency.exponentialRampToValueAtTime(34, start + 0.35);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.75);

    osc.connect(g);
    g.connect(bus);
    osc.start(start);
    osc.stop(start + 0.8);
  }

  playSoftPulseKick(start, vol = 0.2) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(86, start);
    osc.frequency.exponentialRampToValueAtTime(38, start + 0.14);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);

    osc.connect(g);
    g.connect(this.bedBus);
    osc.start(start);
    osc.stop(start + 0.26);
  }

  playSoftTick(start, vol = 0.05) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(5200, start);

    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.045);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.bedBus);
    src.start(start);
    src.stop(start + 0.05);
  }

  playSnareCrack(start, vol = 0.22) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1850, start);
    filter.Q.value = 0.8;

    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxBus);
    src.start(start);
    src.stop(start + 0.24);
  }

  playSweepUp(fromHz, toHz, start, dur, vol) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(fromHz, start);
    osc.frequency.exponentialRampToValueAtTime(toHz, start + dur);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(500, start);
    filter.frequency.exponentialRampToValueAtTime(2600, start + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur + 0.08);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.sfxBus);
    osc.start(start);
    osc.stop(start + dur + 0.1);
  }

  playSpatialSweep(start, dur) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 5.5;
    filter.frequency.setValueAtTime(320, start);
    filter.frequency.exponentialRampToValueAtTime(3200, start + dur * 0.55);
    filter.frequency.exponentialRampToValueAtTime(950, start + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(0.24, start + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    src.connect(filter);
    filter.connect(g);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(-0.9, start);
      panner.pan.linearRampToValueAtTime(0.9, start + dur * 0.6);
      panner.pan.linearRampToValueAtTime(0, start + dur);
      g.connect(panner);
      panner.connect(this.sfxBus);
    } else {
      g.connect(this.sfxBus);
    }

    src.start(start);
    src.stop(start + dur + 0.05);
  }
}
