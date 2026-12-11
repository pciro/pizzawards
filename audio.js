/**
 * PizzArcade Awards 2026 — Enhanced TGA Broadcast Sound & Genre Theme Engine
 * Rich multi-layered Web Audio API synthesizer (formant choir, waveshaper overdrive,
 * stereo delay, hall reverb, orchestral percussion & genre-authentic category anthems),
 * plus optional custom MP3/WAV overrides via `event.showAudio` and `category.audio`.
 */
(() => {
  'use strict';

  const NOTE_FREQ = {
  G1: 49.0, A1: 55.0, Bb1: 58.27, B1: 61.74,
  C2: 65.41, Cs2: 69.3, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.5, G2: 98.0, Gs2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Gs3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Gs4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, Cs6: 1108.73, D6: 1174.66, Eb6: 1244.51, E6: 1318.51, F6: 1396.91, Fs6: 1479.98, G6: 1567.98, A6: 1760.0
};

// Dramatic TGA-style 8-bar ceremony underscore progression (104 BPM)
const SHOW_PROGRESSION = [
  {
    bass: 'D2',
    pad: ['D3', 'A3', 'E4', 'F4'],
    ostinato: ['D4', 'A4', 'F4', 'A4', 'D4', 'A4', 'E4', 'A4'],
    arp: ['D5', null, 'A5', null, 'F5', null, 'E5', 'A4']
  },
  {
    bass: 'Bb1',
    pad: ['Bb2', 'F3', 'A3', 'D4'],
    ostinato: ['Bb3', 'F4', 'D4', 'F4', 'Bb3', 'F4', 'C4', 'F4'],
    arp: ['D5', null, 'F5', null, 'A5', null, 'D5', null]
  },
  {
    bass: 'C2',
    pad: ['C3', 'G3', 'D4', 'E4'],
    ostinato: ['C4', 'G4', 'E4', 'G4', 'C4', 'G4', 'D4', 'G4'],
    arp: ['E5', null, 'G5', null, 'D5', null, 'C5', 'G4']
  },
  {
    bass: 'A1',
    pad: ['A2', 'E3', 'G3', 'Cs4'],
    ostinato: ['A3', 'E4', 'Cs4', 'E4', 'A3', 'E4', 'G4', 'E4'],
    arp: ['E5', null, 'Cs5', null, 'A5', null, 'G5', 'E5']
  }
];

const DEFAULT_INTRO_AUDIO = './Pizzarcade Auòrds pre show.mp3';
const DEFAULT_OUTRO_AUDIO = './Pizzarcade Auòrds post show.mp3';

function resolveAudioUrl(url) {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    return encodeURI(decodeURI(trimmed));
  } catch {
    return encodeURI(trimmed);
  }
}

  class ShowAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bedBus = null;
    this.sfxBus = null;
    this.reverbSend = null;
    this.reverbNode = null;
    this.delayNode = null;
    this.delaySend = null;
    this.noiseBuffer = null;
    this.driveCurve = null;

    this.isMuted = false;
    this.isShowRunning = false;
    this.schedulerTimer = null;
    this.nextStepTime = 0;
    this.currentStep = 0;

    this.showAudioUrl = '';
    this.introAudioUrl = DEFAULT_INTRO_AUDIO;
    this.outroAudioUrl = DEFAULT_OUTRO_AUDIO;
    this.activeShowAudio = null;
    this.activeCustomAudio = null;
    this.activeIntroAudio = null;
    this.activeOutroAudio = null;
    this.pendingIntroSeek = null;
    this.pendingOutroSeek = null;
    this.isIntroActive = false;
    this.isOutroActive = false;
    this.introBlocked = false;
    this.outroBlocked = false;
    this.onStateChange = null;
    this.onIntroEnded = null;
    this.suspenseBus = null;
    this.suspenseOscs = [];
    this.unduckTimer = null;
  }

  setStateChangeHandler(callback) {
    this.onStateChange = typeof callback === 'function' ? callback : null;
  }

  setIntroEndedHandler(callback) {
    this.onIntroEnded = typeof callback === 'function' ? callback : null;
  }

  notifyStateChange() {
    if (this.onStateChange) {
      this.onStateChange();
    }
  }

  setShowAudioUrl(url) {
    this.showAudioUrl = typeof url === 'string' ? url.trim() : '';
  }

  setIntroAudioUrl(url) {
    const next = typeof url === 'string' && url.trim() ? url.trim() : DEFAULT_INTRO_AUDIO;
    this.introAudioUrl = next;
  }

  setOutroAudioUrl(url) {
    const next = typeof url === 'string' && url.trim() ? url.trim() : DEFAULT_OUTRO_AUDIO;
    this.outroAudioUrl = next;
  }

  get isIntroStreamRunning() {
    return Boolean(this.isIntroActive && this.activeIntroAudio && !this.activeIntroAudio.paused);
  }

  getStreamPlaybackState(isActive, audio, blocked) {
    if (!isActive || !audio) {
      return {
        active: false,
        playing: false,
        currentTime: 0,
        duration: 0,
        blocked,
        muted: this.isMuted
      };
    }
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    const currentTime = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    return {
      active: true,
      playing: !audio.paused && !audio.ended,
      currentTime,
      duration,
      blocked,
      muted: this.isMuted
    };
  }

  seekStream(audio, seconds, pendingKey) {
    const target = Math.max(0, Number(seconds) || 0);
    if (!audio) {
      this[pendingKey] = target;
      return false;
    }
    if (audio.readyState >= 1 && Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = Math.min(target, Math.max(0, audio.duration - 0.05));
      this[pendingKey] = null;
      return true;
    }
    this[pendingKey] = target;
    return false;
  }

  getIntroPlaybackState() {
    return this.getStreamPlaybackState(this.isIntroActive, this.activeIntroAudio, this.introBlocked);
  }

  seekIntro(seconds) {
    return this.seekStream(this.activeIntroAudio, seconds, 'pendingIntroSeek');
  }

  getOutroPlaybackState() {
    return this.getStreamPlaybackState(this.isOutroActive, this.activeOutroAudio, this.outroBlocked);
  }

  seekOutro(seconds) {
    return this.seekStream(this.activeOutroAudio, seconds, 'pendingOutroSeek');
  }

  get isOutroStreamRunning() {
    return Boolean(this.isOutroActive && this.activeOutroAudio && !this.activeOutroAudio.paused);
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -13;
      compressor.knee.value = 16;
      compressor.ratio.value = 4.5;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.22;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.85;

      this.bedBus = this.ctx.createGain();
      this.bedBus.gain.value = 0.44;

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.92;

      // Concert Hall Convolver Reverb
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createHallImpulse(2.5, 2.7);
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.36;

      // Subtle Broadcast Stereo Delay
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.288; // dotted 8th-ish at 104 BPM
      const delayFb = this.ctx.createGain();
      delayFb.gain.value = 0.26;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2200;
      this.delayNode.connect(delayFilter);
      delayFilter.connect(delayFb);
      delayFb.connect(this.delayNode);

      this.delaySend = this.ctx.createGain();
      this.delaySend.gain.value = 0.16;

      this.noiseBuffer = this.createNoiseBuffer(2.0);
      this.driveCurve = this.createDriveCurve(48);

      this.bedBus.connect(compressor);
      this.sfxBus.connect(compressor);

      this.bedBus.connect(this.reverbSend);
      this.sfxBus.connect(this.reverbSend);
      this.reverbSend.connect(this.reverbNode);
      this.reverbNode.connect(compressor);

      this.sfxBus.connect(this.delaySend);
      this.delaySend.connect(this.delayNode);
      this.delayNode.connect(compressor);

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
        lp = lp * 0.74 + white * 0.26;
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

  createDriveCurve(amount) {
    const samples = 256;
    const curve = new Float32Array(samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    if (!this.isMuted && !this.ctx) {
      this.ensureContext();
    }
    if (this.ctx && this.masterGain) {
      if (!this.isMuted && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.85, now, 0.04);
    }
    if (this.activeCustomAudio) {
      this.activeCustomAudio.muted = this.isMuted;
    }
    if (this.activeShowAudio) {
      this.activeShowAudio.muted = this.isMuted;
    }
    if (this.activeIntroAudio) {
      this.activeIntroAudio.muted = this.isMuted;
    }
    if (this.activeOutroAudio) {
      this.activeOutroAudio.muted = this.isMuted;
    }
    this.notifyStateChange();
    return this.isMuted;
  }

  toggleMute() {
    return this.setMuted(!this.isMuted);
  }

  async startIntro() {
    this.stopOutro();
    this.stopWinnerAudio();
    if (this.isShowRunning) {
      this.stopShow();
    }

    const resolvedUrl = resolveAudioUrl(this.introAudioUrl);
    if (!resolvedUrl) return { started: false, blocked: false };

    if (this.activeIntroAudio && !this.activeIntroAudio.paused && this.activeIntroAudio.dataset?.sourceUrl === resolvedUrl) {
      this.isIntroActive = true;
      this.introBlocked = false;
      this.notifyStateChange();
      return { started: true, blocked: false };
    }

    this.isIntroActive = true;
    let audio = this.activeIntroAudio;
    if (!audio || audio.dataset?.sourceUrl !== resolvedUrl) {
      if (audio) {
        audio.pause();
      }
      audio = new Audio(resolvedUrl);
      audio.loop = false;
      audio.preload = 'auto';
      audio.volume = 0.72;
      audio.muted = this.isMuted;
      audio.dataset.sourceUrl = resolvedUrl;
      audio.addEventListener('loadedmetadata', () => {
        if (this.activeIntroAudio === audio && this.pendingIntroSeek !== null) {
          const seekTarget = this.pendingIntroSeek;
          this.pendingIntroSeek = null;
          this.seekIntro(seekTarget);
        }
      });
      audio.addEventListener('ended', () => {
        if (this.isIntroActive && this.activeIntroAudio === audio) {
          this.isIntroActive = false;
          this.notifyStateChange();
          this.onIntroEnded?.();
        }
      });
      this.activeIntroAudio = audio;
    } else {
      audio.muted = this.isMuted;
    }

    if (this.pendingIntroSeek !== null && audio.readyState >= 1) {
      const seekTarget = this.pendingIntroSeek;
      this.pendingIntroSeek = null;
      this.seekIntro(seekTarget);
    }

    try {
      await audio.play();
      if (!this.isIntroActive || this.activeIntroAudio !== audio) {
        audio.pause();
        audio.currentTime = 0;
        return { started: false, blocked: false };
      }
      this.introBlocked = false;
      this.notifyStateChange();
      return { started: true, blocked: false };
    } catch (err) {
      if (!this.isIntroActive || this.activeIntroAudio !== audio) {
        return { started: false, blocked: false };
      }
      this.introBlocked = true;
      this.notifyStateChange();
      return { started: false, blocked: true, error: err };
    }
  }

  stopIntro() {
    this.isIntroActive = false;
    this.introBlocked = false;
    this.pendingIntroSeek = null;
    if (this.activeIntroAudio) {
      this.activeIntroAudio.pause();
      this.activeIntroAudio.currentTime = 0;
      this.activeIntroAudio = null;
    }
    this.notifyStateChange();
  }

  async startOutro() {
    this.stopIntro();
    this.stopWinnerAudio();
    this.stopShow();

    const resolvedUrl = resolveAudioUrl(this.outroAudioUrl);
    if (!resolvedUrl) return { started: false, blocked: false };

    if (this.activeOutroAudio && !this.activeOutroAudio.paused && this.activeOutroAudio.dataset?.sourceUrl === resolvedUrl) {
      this.isOutroActive = true;
      this.outroBlocked = false;
      this.notifyStateChange();
      return { started: true, blocked: false };
    }

    this.isOutroActive = true;
    let audio = this.activeOutroAudio;
    if (!audio || audio.dataset?.sourceUrl !== resolvedUrl) {
      if (audio) {
        audio.pause();
      }
      audio = new Audio(resolvedUrl);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.78;
      audio.muted = this.isMuted;
      audio.dataset.sourceUrl = resolvedUrl;
      audio.addEventListener('loadedmetadata', () => {
        if (this.activeOutroAudio === audio && this.pendingOutroSeek !== null) {
          const seekTarget = this.pendingOutroSeek;
          this.pendingOutroSeek = null;
          this.seekOutro(seekTarget);
        }
      });
      this.activeOutroAudio = audio;
    } else {
      audio.muted = this.isMuted;
    }

    if (this.pendingOutroSeek !== null && audio.readyState >= 1) {
      const seekTarget = this.pendingOutroSeek;
      this.pendingOutroSeek = null;
      this.seekOutro(seekTarget);
    }

    try {
      await audio.play();
      if (!this.isOutroActive || this.activeOutroAudio !== audio) {
        audio.pause();
        audio.currentTime = 0;
        return { started: false, blocked: false };
      }
      this.outroBlocked = false;
      this.notifyStateChange();
      return { started: true, blocked: false };
    } catch (err) {
      if (!this.isOutroActive || this.activeOutroAudio !== audio) {
        return { started: false, blocked: false };
      }
      this.outroBlocked = true;
      this.notifyStateChange();
      return { started: false, blocked: true, error: err };
    }
  }

  stopOutro() {
    this.isOutroActive = false;
    this.outroBlocked = false;
    this.pendingOutroSeek = null;
    if (this.activeOutroAudio) {
      this.activeOutroAudio.pause();
      this.activeOutroAudio.currentTime = 0;
      this.activeOutroAudio = null;
    }
    this.notifyStateChange();
  }

  startShow() {
    this.stopIntro();
    this.stopOutro();

    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.isShowRunning) return true;

    this.isShowRunning = true;

    // Optional custom MP3 underscore configured via `event.showAudio`
    if (this.showAudioUrl) {
      const audio = new Audio(resolveAudioUrl(this.showAudioUrl));
      audio.loop = true;
      audio.muted = this.isMuted;
      audio.volume = 0.45;
      this.activeShowAudio = audio;
      audio.play().catch(() => {
        if (this.activeShowAudio === audio) this.activeShowAudio = null;
        this.startSynthShowBed();
      });
      this.notifyStateChange();
      return true;
    }

    this.startSynthShowBed();
    this.notifyStateChange();
    return true;
  }

  startSynthShowBed() {
    if (!this.ctx || !this.isShowRunning) return;
    this.currentStep = 0;
    this.nextStepTime = this.ctx.currentTime + 0.05;

    const now = this.ctx.currentTime;
    this.bedBus.gain.cancelScheduledValues(now);
    this.bedBus.gain.setValueAtTime(0.01, now);
    this.bedBus.gain.linearRampToValueAtTime(0.44, now + 0.8);

    // Grand TGA Show Opening Sting
    this.playImpactBoom(now + 0.01, 56, 0.5, this.sfxBus);
    this.playCrashWash(now + 0.02, 1.5, 0.09, this.sfxBus);
    this.playBrassChord(['D3', 'A3', 'D4', 'E4', 'A4'], now + 0.04, 1.4, 0.24, 2100, this.sfxBus);
    this.playChimeArp(['D5', 'A5', 'E6', 'D6'], now + 0.08, 0.09, 1.0, 0.14, 0.6);

    this.schedulerTimer = window.setInterval(() => this.scheduleShowSteps(), 90);
  }

  stopShow() {
    this.isShowRunning = false;
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.activeShowAudio) {
      this.activeShowAudio.pause();
      this.activeShowAudio.currentTime = 0;
      this.activeShowAudio = null;
    }
    if (this.ctx && this.bedBus) {
      const now = this.ctx.currentTime;
      this.bedBus.gain.cancelScheduledValues(now);
      this.bedBus.gain.setTargetAtTime(0.0001, now, 0.18);
    }
    this.notifyStateChange();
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
    const stepDur = 0.28846; // 8th note at 104 BPM
    const lookahead = 0.26;

    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      const barIdx = Math.floor(this.currentStep / 16) % SHOW_PROGRESSION.length;
      const stepIn2Bars = this.currentStep % 16;
      const stepInBar = this.currentStep % 8;
      const chord = SHOW_PROGRESSION[barIdx];

      if (stepIn2Bars === 0) {
        this.playWarmPad(chord.pad, this.nextStepTime, stepDur * 15.8, 0.25, this.bedBus);
        this.playBassNote(chord.bass, this.nextStepTime, stepDur * 7.8, 0.28, this.bedBus);
        if (barIdx === 0) {
          this.playCrashWash(this.nextStepTime, 1.3, 0.045, this.bedBus);
        }
      } else if (stepIn2Bars === 8) {
        this.playBassNote(chord.bass, this.nextStepTime, stepDur * 7.6, 0.24, this.bedBus);
      }

      // Broadcast cinematic string ostinato (driving 8ths)
      const ostNote = chord.ostinato[stepInBar];
      if (ostNote) {
        const accent = stepInBar % 2 === 0 ? 0.11 : 0.075;
        this.playSpiccatoString(ostNote, this.nextStepTime, stepDur * 0.72, accent, ((stepInBar % 4) - 1.5) * 0.18, this.bedBus);
      }

      // Heartbeat pulse kick on beats 1 & 3 + soft snare pulse on beat 3 of bar 2
      if (stepInBar === 0 || stepInBar === 4) {
        this.playSoftPulseKick(this.nextStepTime, stepInBar === 0 ? 0.26 : 0.17);
      }
      if (stepIn2Bars === 12) {
        this.playSnareCrack(this.nextStepTime, 0.06, this.bedBus);
      }

      // Off-beat shimmer hi-hat
      if (stepInBar % 2 === 1) {
        this.playSoftTick(this.nextStepTime, 0.045);
      }

      // Broadcast celesta shimmer
      const arpNote = chord.arp[stepInBar];
      if (arpNote) {
        const pan = ((stepInBar % 4) - 1.5) * 0.28;
        this.playPluckBell(arpNote, this.nextStepTime, stepDur * 1.5, 0.095, pan, this.bedBus);
      }

      this.nextStepTime += stepDur;
      this.currentStep += 1;
    }
  }

  duckBed(durationSec = 4.2) {
    if (!this.isShowRunning) return;
    if (this.unduckTimer) {
      clearTimeout(this.unduckTimer);
      this.unduckTimer = null;
    }
    if (this.activeShowAudio) {
      this.activeShowAudio.volume = 0.11;
    }
    if (this.ctx && this.bedBus) {
      const now = this.ctx.currentTime;
      this.bedBus.gain.cancelScheduledValues(now);
      this.bedBus.gain.setTargetAtTime(0.1, now, 0.14);
    }

    this.unduckTimer = window.setTimeout(() => {
      this.unduckBed();
    }, durationSec * 1000);
  }

  unduckBed() {
    if (this.unduckTimer) {
      clearTimeout(this.unduckTimer);
      this.unduckTimer = null;
    }
    if (!this.isShowRunning) return;
    if (this.activeShowAudio) {
      this.activeShowAudio.volume = 0.45;
    }
    if (this.ctx && this.bedBus) {
      const now = this.ctx.currentTime;
      this.bedBus.gain.cancelScheduledValues(now);
      this.bedBus.gain.setTargetAtTime(0.44, now, 0.55);
    }
  }

  playFlip() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.0;
    filter.frequency.setValueAtTime(480, now);
    filter.frequency.exponentialRampToValueAtTime(2600, now + 0.19);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.2, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxBus);
    src.start(now);
    src.stop(now + 0.26);

    this.playPluckBell('D6', now + 0.02, 0.18, 0.13, 0, this.sfxBus);
  }

  stopSuspense() {
    if (this.suspenseBus && this.ctx) {
      const now = this.ctx.currentTime;
      this.suspenseBus.gain.cancelScheduledValues(now);
      this.suspenseBus.gain.setTargetAtTime(0.0001, now, 0.03);
    }
    this.suspenseOscs.forEach((node) => {
      try {
        node.stop(this.ctx ? this.ctx.currentTime + 0.08 : 0);
      } catch {
        // already stopped
      }
    });
    this.suspenseOscs = [];
  }

  playSuspenseRoll(durationSec = 3.0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stopSuspense();
    this.duckBed(durationSec + 0.5);

    const now = ctx.currentTime;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.001, now);
    bus.gain.linearRampToValueAtTime(0.7, now + 0.25);
    bus.gain.setValueAtTime(0.85, now + Math.max(0.3, durationSec - 0.12));
    bus.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.05);
    bus.connect(this.sfxBus);
    this.suspenseBus = bus;

    // Rising atmospheric cymbal/air shimmer swell
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.noiseBuffer;
    noiseSrc.loop = true;
    const nFilter = ctx.createBiquadFilter();
    nFilter.type = 'bandpass';
    nFilter.Q.value = 1.6;
    nFilter.frequency.setValueAtTime(380, now);
    nFilter.frequency.exponentialRampToValueAtTime(2800, now + durationSec);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.exponentialRampToValueAtTime(0.18, now + durationSec - 0.06);
    noiseSrc.connect(nFilter);
    nFilter.connect(nGain);
    nGain.connect(bus);
    noiseSrc.start(now);
    noiseSrc.stop(now + durationSec + 0.08);
    this.suspenseOscs.push(noiseSrc);

    // Subtle rising D-sus tension pad
    ['D3', 'A3', 'E4'].forEach((n, idx) => {
      const f = this.freq(n);
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(f, now);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(1900, now + durationSec);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.08, now + durationSec * 0.85);
      osc.connect(filter);
      filter.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + durationSec + 0.08);
      this.suspenseOscs.push(osc);
    });
  }

  playSpotlightTick(stepIdx = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.suspenseBus) return;
    const now = ctx.currentTime;
    const scale = ['D5', 'E5', 'F5', 'A5', 'C6', 'D6'];
    const note = scale[stepIdx % scale.length];
    this.playPluckBell(note, now, 0.22, 0.11, ((stepIdx % 3) - 1) * 0.35, this.suspenseBus);
  }

  stopWinnerAudio() {
    this.stopSuspense();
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

    if (category?.audio && category.audio.trim()) {
      const audio = new Audio(resolveAudioUrl(category.audio));
      audio.muted = this.isMuted;
      audio.volume = 0.88;
      this.activeCustomAudio = audio;
      this.duckBed(45);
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
      'game-of-the-year': 7.0,
      'best-game-direction': 5.0,
      'most-anticipated': 5.2,
      'best-score-music': 5.0,
      'best-rpg': 4.8
    };
    this.duckBed(durationMap[categoryId] || 4.4);

    switch (categoryId) {
      // 01. Miglior Adattamento — Hollywood Trailer BRAAAM + Cinema Horn Theme
      case 'best-adaptation': {
        this.playImpactBoom(t, 52, 0.65);
        this.playBrassChord(['D2', 'A2', 'D3', 'Fs3'], t + 0.03, 1.0, 0.34, 1400);
        this.playSnareCrack(t + 0.88, 0.22);
        this.playImpactBoom(t + 1.02, 58, 0.58);
        this.playBrassChord(['Bb2', 'F3', 'Bb3', 'D4'], t + 1.02, 0.72, 0.3, 2100);
        this.playBrassChord(['C3', 'G3', 'C4', 'E4'], t + 1.72, 0.62, 0.32, 2300);
        this.playImpactBoom(t + 2.34, 52, 0.62);
        this.playCrashWash(t + 2.34, 1.8, 0.14);
        this.playBrassChord(['D3', 'A3', 'D4', 'Fs4', 'A4'], t + 2.34, 2.2, 0.36, 2600);
        this.playHeroMelody(['A4', 'D5', 'E5', 'Fs5', 'A5'], t + 1.05, 0.32, 0.2);
        break;
      }

      // 02. Miglior Gioco Continuativo — Live-Service Synthwave Lobby Anthem
      case 'best-ongoing': {
        const beat = 0.25;
        const bassSeq = ['D2', 'D2', 'F2', 'F2', 'G2', 'G2', 'A2', 'A2', 'D2', 'D2', 'C2', 'C2', 'Bb1', 'Bb1', 'D2'];
        bassSeq.forEach((n, i) => {
          this.playSynthBass(n, t + i * beat, beat * 0.85, 0.26);
          if (i % 2 === 0) this.playImpactBoom(t + i * beat, 70, 0.34);
          if (i % 4 === 2) this.playSnareCrack(t + i * beat, 0.16);
        });
        this.playStringsSwell(['D3', 'A3', 'E4', 'F4'], t, 2.0, 0.24);
        this.playStringsSwell(['Bb2', 'F3', 'D4', 'A4'], t + 2.0, 2.2, 0.28);
        this.playHeroMelody(['D5', 'F5', 'A5', 'G5', 'F5', 'E5', 'D5', 'A5'], t + 0.5, 0.42, 0.22);
        break;
      }

      // 03. Miglior Multigiocatore — Esports Arena Crowd + Victory Brass Drop
      case 'best-multiplayer': {
        this.playCrashWash(t, 1.4, 0.14); // stadium roar
        this.playImpactBoom(t + 0.05, 76, 0.58);
        this.playBrassChord(['F3', 'C4', 'F4'], t + 0.06, 0.22, 0.28, 2500);
        this.playBrassChord(['F3', 'C4', 'A4'], t + 0.32, 0.22, 0.28, 2600);
        this.playBrassChord(['G3', 'D4', 'Bb4'], t + 0.58, 0.24, 0.3, 2700);
        this.playImpactBoom(t + 0.9, 68, 0.65);
        this.playSnareCrack(t + 0.9, 0.25);
        this.playBrassChord(['F3', 'C4', 'F4', 'A4', 'C5'], t + 0.9, 2.4, 0.36, 2900);
        this.playChimeArp(['F5', 'A5', 'C6', 'F6', 'C6', 'A5'], t + 0.94, 0.1, 1.1, 0.18, 0.8);
        break;
      }

      // 04. Miglior Sportivo / Corse — Turbo Pass-By L->R + Stadium Horn
      case 'best-sports-racing': {
        this.playRaceCarPass(t, 1.15);
        this.playImpactBoom(t + 1.05, 78, 0.62);
        this.playSnareCrack(t + 1.05, 0.26);
        this.playBrassChord(['G3', 'D4', 'G4', 'B4', 'D5'], t + 1.06, 0.7, 0.34, 2900);
        this.playBrassChord(['C3', 'G3', 'C4', 'E4', 'G4'], t + 1.82, 0.45, 0.32, 2800);
        this.playImpactBoom(t + 2.3, 72, 0.6);
        this.playBrassChord(['G3', 'D4', 'G4', 'B4', 'D5', 'G5'], t + 2.3, 2.1, 0.36, 3100);
        this.playChimeArp(['G5', 'B5', 'D6', 'G6'], t + 2.35, 0.08, 1.0, 0.18, 0.75);
        break;
      }

      // 05. Miglior Simulazione / Strategia — Precision Clockwork + Grand Empire March
      case 'best-sim-strategy': {
        const snareSteps = [0, 0.25, 0.375, 0.5, 0.75, 1.0, 1.125, 1.25, 1.5];
        snareSteps.forEach((s, idx) => {
          this.playSnareCrack(t + s, idx % 3 === 0 ? 0.18 : 0.1);
        });
        this.playChimeArp(['D5', 'A4', 'F5', 'E5', 'D5', 'A4', 'Cs5', 'E5'], t, 0.18, 0.65, 0.18, 0.75);
        this.playImpactBoom(t + 1.5, 62, 0.54);
        this.playBrassChord(['D3', 'A3', 'D4', 'Fs4', 'A4'], t + 1.52, 2.5, 0.34, 2400);
        this.playHeroMelody(['D5', 'E5', 'Fs5', 'A5'], t + 1.55, 0.36, 0.2);
        break;
      }

      // 06. Miglior Gioco per Famiglie — Joyful Platformer Big-Band Bounce
      case 'best-family': {
        const bounce = [
          ['C3', 'C5'], ['G2', 'E5'], ['C3', 'G5'], ['E3', 'E5'],
          ['F2', 'A5'], ['C3', 'G5'], ['G2', 'B5'], ['G2', 'G5'],
          ['C3', 'C6']
        ];
        bounce.forEach(([b, m], i) => {
          const stepT = t + i * 0.26;
          this.playBassNote(b, stepT, 0.22, 0.28);
          this.playPluckBell(m, stepT, 0.45, 0.22, ((i % 2) - 0.5) * 0.5);
          if (i % 2 === 1) this.playSnareCrack(stepT, 0.11);
        });
        this.playWarmPad(['C3', 'G3', 'E4', 'B4', 'D5'], t + 2.08, 2.2, 0.3);
        this.playChimeArp(['C5', 'E5', 'G5', 'B5', 'C6', 'E6'], t + 2.1, 0.08, 1.2, 0.18, 0.85);
        break;
      }

      // 07. Miglior Picchiaduro — Arcade K.O. Overdrive Guitar Riff + Gong
      case 'best-fighting': {
        this.playImpactBoom(t, 92, 0.72);
        this.playCrashWash(t, 1.4, 0.18);
        const riff = [
          ['E2', 0.0, 0.22], ['E2', 0.24, 0.18], ['G2', 0.44, 0.22], ['A2', 0.68, 0.22],
          ['Bb2', 0.92, 0.24], ['A2', 1.18, 0.2], ['G2', 1.4, 0.22], ['E2', 1.66, 1.7]
        ];
        riff.forEach(([note, offset, dur]) => {
          this.playOverdrivePowerChord(note, t + offset, dur, 0.28);
          this.playImpactBoom(t + offset, 84, 0.42);
        });
        [0.24, 0.68, 1.18, 1.66].forEach((offset) => this.playSnareCrack(t + offset, 0.26));
        this.playRetroLead(['E5', 'G5', 'A5', 'B5', 'E6'], t + 1.68, 0.11, 0.85, 0.2);
        break;
      }

      // 08. Miglior Gioco di Ruolo — Mythic Choir + Harp + Heroic French Horns
      case 'best-rpg': {
        this.playChimeArp(['D4', 'A4', 'D5', 'E5', 'F5', 'A5'], t, 0.11, 1.0, 0.16, 0.7);
        this.playFormantChoir(['D3', 'A3', 'D4', 'F4'], t + 0.1, 1.5, 0.34);
        this.playImpactBoom(t + 1.5, 54, 0.56);
        this.playFormantChoir(['Bb2', 'F3', 'Bb3', 'D4'], t + 1.5, 1.1, 0.34);
        this.playBrassChord(['C3', 'G3', 'C4', 'E4'], t + 2.55, 0.65, 0.3, 2200);
        this.playImpactBoom(t + 3.2, 50, 0.66);
        this.playCrashWash(t + 3.2, 1.8, 0.13);
        this.playFormantChoir(['D3', 'A3', 'D4', 'Fs4', 'A4'], t + 3.2, 2.2, 0.38);
        this.playBrassChord(['D3', 'A3', 'D4', 'Fs4', 'A4'], t + 3.2, 2.2, 0.32, 2500);
        break;
      }

      // 09. Miglior Azione / Avventura — Swashbuckling Blockbuster Overture
      case 'best-action-adventure': {
        this.playImpactBoom(t, 64, 0.55);
        this.playHeroMelody(['D4', 'A4', 'Bb4', 'C5', 'D5', 'F5', 'E5', 'D5', 'A5'], t + 0.05, 0.28, 0.24);
        this.playBrassChord(['D3', 'A3', 'D4', 'F4'], t + 0.05, 0.9, 0.26, 2200);
        this.playBrassChord(['Bb2', 'F3', 'Bb3', 'D4'], t + 1.0, 0.7, 0.28, 2400);
        this.playImpactBoom(t + 1.75, 58, 0.62);
        this.playSnareCrack(t + 1.75, 0.24);
        this.playBrassChord(['D3', 'A3', 'D4', 'Fs4', 'A4', 'D5'], t + 1.75, 2.3, 0.36, 2800);
        break;
      }

      // 10. Miglior Gioco d'Azione — Heavy Industrial Cyber Pulse
      case 'best-action': {
        for (let i = 0; i < 8; i++) {
          const stepT = t + i * 0.22;
          this.playOverdrivePowerChord(i < 4 ? 'D2' : (i < 6 ? 'F2' : 'G2'), stepT, 0.19, 0.24);
          this.playImpactBoom(stepT, 88, 0.45);
          if (i % 2 === 1) this.playSnareCrack(stepT, 0.26);
        }
        this.playImpactBoom(t + 1.78, 56, 0.7);
        this.playCrashWash(t + 1.78, 1.6, 0.16);
        this.playOverdrivePowerChord('D2', t + 1.78, 2.0, 0.3);
        this.playBrassChord(['D3', 'A3', 'D4', 'A4', 'D5'], t + 1.78, 2.2, 0.34, 3100);
        break;
      }

      // 11. Miglior Gioco Indipendente — 8-Bit Chiptune Cascade + Dreamy Lo-Fi Pad
      case 'best-independent': {
        this.playWarmPad(['D3', 'A3', 'E4', 'Fs4'], t + 0.1, 3.8, 0.26);
        const chipNotes = ['D5', 'Fs5', 'A5', 'Cs6', 'D6', 'A5', 'Fs5', 'E5', 'D5', 'E5', 'Fs5', 'A5', 'D6'];
        this.playRetroLead(chipNotes, t, 0.14, 0.28, 0.16);
        this.playBassNote('D2', t, 1.6, 0.24);
        this.playBassNote('A1', t + 1.6, 2.2, 0.24);
        this.playChimeArp(['D5', 'Fs5', 'A5', 'D6'], t + 1.9, 0.14, 1.4, 0.17, 0.75);
        break;
      }

      // 12. Miglior Interpretazione — Expressive Piano & Solo Strings Spotlight
      case 'best-performance': {
        const pianoChords = [
          ['F4', 'A4', 'C5', 'E5'],
          ['G4', 'B4', 'D5', 'G5'],
          ['A4', 'C5', 'E5', 'B5']
        ];
        pianoChords.forEach((notes, idx) => {
          this.playChimeArp(notes, t + idx * 0.85, 0.08, 1.6, 0.19, 0.45);
        });
        this.playStringsSwell(['F3', 'C4', 'E4', 'A4'], t + 0.1, 1.5, 0.26);
        this.playStringsSwell(['A3', 'E4', 'G4', 'C5', 'E5'], t + 1.65, 2.6, 0.32);
        this.playHeroMelody(['C5', 'D5', 'E5', 'A5'], t + 1.7, 0.45, 0.18);
        break;
      }

      // 13. Miglior Audio Design — 360° Spatial Panning Showcase + Sub Drop
      case 'best-audio-design': {
        this.playSpatialSweep(t, 1.25);
        this.playChimeArp(['E5', 'B5', 'Fs6', 'B6', 'E6'], t + 0.15, 0.12, 1.1, 0.18, 0.95);
        this.playImpactBoom(t + 1.25, 48, 0.74);
        this.playWarmPad(['D3', 'A3', 'E4', 'A4', 'E5'], t + 1.28, 2.6, 0.28);
        this.playSpatialSweep(t + 1.6, 1.4);
        break;
      }

      // 14. Miglior Colonna Sonora — Symphonic Harp Glissando & Full Orchestra
      case 'best-score-music': {
        this.playChimeArp(
          ['D4', 'E4', 'F4', 'A4', 'D5', 'E5', 'F5', 'A5', 'D6', 'E6', 'F6'],
          t, 0.075, 1.2, 0.18, 0.9
        );
        this.playStringsSwell(['D3', 'A3', 'F4', 'C5', 'E5'], t + 0.35, 2.0, 0.32);
        this.playBrassChord(['Bb2', 'F3', 'D4', 'A4'], t + 1.4, 1.1, 0.28, 2200);
        this.playImpactBoom(t + 2.45, 52, 0.62);
        this.playCrashWash(t + 2.45, 1.8, 0.13);
        this.playStringsSwell(['D3', 'A3', 'Fs4', 'A4', 'D5', 'Fs5'], t + 2.45, 2.4, 0.36);
        this.playBrassChord(['D3', 'A3', 'D4', 'Fs4', 'A4'], t + 2.48, 2.3, 0.32, 2600);
        break;
      }

      // 15. Miglior Direzione Artistica — Dreamy Lydian Art Gallery Soundscape
      case 'best-art-direction': {
        this.playStringsSwell(['F3', 'C4', 'E4', 'G4', 'B4'], t, 2.2, 0.28);
        this.playChimeArp(['G5', 'B5', 'E6', 'C6', 'G5', 'D6'], t + 0.1, 0.22, 1.6, 0.18, 0.85);
        this.playStringsSwell(['G3', 'D4', 'Fs4', 'A4', 'E5'], t + 2.0, 2.5, 0.3);
        this.playBassNote('F2', t, 2.0, 0.22);
        this.playBassNote('G2', t + 2.0, 2.4, 0.24);
        break;
      }

      // 16. Miglior Narrativa — Emotional Cinema Piano Motif & Strings
      case 'best-narrative': {
        const motif = ['D4', 'A4', 'F5', 'E5', 'D5', 'A4', 'C5', 'E5', 'D5'];
        motif.forEach((n, i) => {
          this.playPluckBell(n, t + i * 0.34, 1.4, 0.2, ((i % 3) - 1) * 0.28);
        });
        this.playStringsSwell(['D3', 'A3', 'F4', 'A4'], t + 0.34, 1.6, 0.24);
        this.playStringsSwell(['Bb2', 'F3', 'D4', 'A4'], t + 1.8, 2.4, 0.3);
        break;
      }

      // 17. Gioco Più Atteso — World Premiere Tension Countdown & Neon Drop
      case 'most-anticipated': {
        const ticks = [0, 0.32, 0.62, 0.9, 1.16, 1.38, 1.58, 1.75];
        ticks.forEach((offset, idx) => {
          this.playSoftTick(t + offset, 0.14 + idx * 0.02);
          this.playImpactBoom(t + offset, 64 + idx * 4, 0.32 + idx * 0.03);
        });
        this.playSweepUp(120, 820, t + 0.9, 1.0, 0.24);
        // Dramatic blackout breath (1.92 -> 2.25) then massive drop!
        this.playImpactBoom(t + 2.25, 48, 0.76);
        this.playCrashWash(t + 2.25, 2.2, 0.18);
        this.playBrassChord(['D3', 'A3', 'E4', 'A4', 'D5'], t + 2.26, 2.6, 0.38, 3000);
        this.playChimeArp(['D5', 'A5', 'E6', 'A6'], t + 2.3, 0.1, 1.4, 0.2, 0.85);
        break;
      }

      // 18. Miglior Regia — Director's Timpani Roll & Stately Prestige Fanfare
      case 'best-game-direction': {
        [0, 0.18, 0.36, 0.54, 0.72].forEach((s, idx) => {
          this.playImpactBoom(t + s, 54 + idx * 2, 0.4 + idx * 0.04);
        });
        this.playBrassChord(['Bb2', 'F3', 'D4', 'A4'], t + 0.72, 0.75, 0.3, 2200);
        this.playBrassChord(['C3', 'G3', 'E4', 'C5'], t + 1.5, 0.75, 0.32, 2400);
        this.playImpactBoom(t + 2.28, 50, 0.7);
        this.playCrashWash(t + 2.28, 2.0, 0.15);
        this.playBrassChord(['D3', 'A3', 'D4', 'Fs4', 'A4', 'D5'], t + 2.28, 2.6, 0.38, 2800);
        this.playHeroMelody(['A4', 'D5', 'E5', 'Fs5', 'A5'], t + 2.32, 0.34, 0.22);
        break;
      }

      // 19. Gioco dell'Anno — THE GRAND FINALE TGA GOTY SYMPHONIC ANTHEM
      case 'game-of-the-year':
      default: {
        // Opening timpani & sub-boom
        this.playImpactBoom(t, 48, 0.78);
        this.playCrashWash(t, 1.6, 0.16);
        this.playBrassChord(['D3', 'A3', 'F4', 'A4'], t + 0.04, 0.95, 0.32, 2200);
        this.playStringsSwell(['D3', 'A3', 'D4', 'F4', 'A4'], t + 0.04, 1.8, 0.3);

        // Bar 2: Bb -> C climb
        this.playImpactBoom(t + 1.0, 54, 0.65);
        this.playBrassChord(['Bb2', 'F3', 'Bb3', 'D4', 'F4'], t + 1.0, 0.95, 0.32, 2400);

        this.playImpactBoom(t + 1.98, 58, 0.68);
        this.playSnareCrack(t + 1.98, 0.24);
        this.playBrassChord(['C3', 'G3', 'C4', 'E4', 'G4'], t + 1.98, 0.9, 0.34, 2700);
        this.playSweepUp(160, 760, t + 2.1, 0.8, 0.22);

        // Bar 4-6: Heroic D-Major Grand Finale Climax!
        this.playImpactBoom(t + 2.95, 46, 0.85);
        this.playSnareCrack(t + 2.95, 0.3);
        this.playCrashWash(t + 2.95, 2.8, 0.2);
        this.playBrassChord(['D3', 'A3', 'D4', 'Fs4', 'A4', 'D5'], t + 2.96, 3.6, 0.4, 3200);
        this.playStringsSwell(['D3', 'A3', 'Fs4', 'A4', 'D5', 'Fs5'], t + 2.98, 3.8, 0.34);
        this.playFormantChoir(['D3', 'A3', 'D4', 'Fs4', 'A4'], t + 3.0, 3.5, 0.32);
        this.playHeroMelody(['D5', 'E5', 'Fs5', 'A5', 'D6'], t + 3.0, 0.42, 0.24);
        this.playChimeArp(['D5', 'Fs5', 'A5', 'D6', 'Fs6', 'A6'], t + 3.1, 0.11, 1.8, 0.2, 0.9);
        break;
      }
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
      filter.frequency.linearRampToValueAtTime(980, start + dur * 0.45);
      filter.frequency.linearRampToValueAtTime(480, start + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(perNote, start + Math.min(0.45, dur * 0.3));
      g.gain.setValueAtTime(perNote * 0.85, start + dur * 0.72);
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

  playSpiccatoString(note, start, dur, vol, pan = 0, bus = this.bedBus) {
    const ctx = this.ctx;
    const f = this.freq(note);
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f, start);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, start);
    filter.frequency.exponentialRampToValueAtTime(520, start + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(filter);
    filter.connect(g);
    this.connectWithPan(g, pan, bus);

    osc.start(start);
    osc.stop(start + dur + 0.04);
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
      osc1.frequency.setValueAtTime(f * 0.996, start);
      osc2.frequency.setValueAtTime(f * 1.004, start);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(650, start);
      filter.frequency.linearRampToValueAtTime(2100, start + dur * 0.42);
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

  playBrassChord(notes, start, dur, vol, cutoff = 2400, bus = this.sfxBus) {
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
      filter.Q.value = 1.5;
      filter.frequency.setValueAtTime(480, start);
      filter.frequency.exponentialRampToValueAtTime(cutoff, start + 0.09);
      filter.frequency.exponentialRampToValueAtTime(Math.max(680, cutoff * 0.45), start + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(perNote, start + 0.045);
      g.gain.setValueAtTime(perNote * 0.82, start + dur * 0.65);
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

  playFormantChoir(notes, start, dur, vol, bus = this.sfxBus) {
    const ctx = this.ctx;
    const perNote = vol / Math.max(1, notes.length);

    notes.forEach((n, idx) => {
      const f = this.freq(n);
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(f * 0.995, start);
      osc2.frequency.setValueAtTime(f * 1.005, start);

      // Vowel "Ah/Oh" dual bandpass formants
      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.setValueAtTime(680, start);
      f1.Q.value = 3.2;

      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.setValueAtTime(1180, start);
      f2.Q.value = 3.8;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(perNote, start + Math.min(0.45, dur * 0.35));
      g.gain.setValueAtTime(perNote * 0.85, start + dur * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc1.connect(f1);
      osc2.connect(f1);
      osc1.connect(f2);
      osc2.connect(f2);
      f1.connect(g);
      f2.connect(g);

      const pan = notes.length > 1 ? ((idx / (notes.length - 1)) - 0.5) * 0.75 : 0;
      this.connectWithPan(g, pan, bus);

      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + dur + 0.06);
      osc2.stop(start + dur + 0.06);
    });
  }

  playOverdrivePowerChord(rootNote, start, dur, vol, bus = this.sfxBus) {
    const ctx = this.ctx;
    const f = this.freq(rootNote);
    const ratios = [1, 1.498, 2]; // root + fifth + octave

    const shaper = ctx.createWaveShaper();
    shaper.curve = this.driveCurve;
    shaper.oversample = '2x';

    const cab = ctx.createBiquadFilter();
    cab.type = 'lowpass';
    cab.frequency.setValueAtTime(2400, start);
    cab.frequency.exponentialRampToValueAtTime(1250, start + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    ratios.forEach((r) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * r, start);
      osc.connect(shaper);
      osc.start(start);
      osc.stop(start + dur + 0.05);
    });

    shaper.connect(cab);
    cab.connect(g);
    g.connect(bus);
  }

  playHeroMelody(notes, start, step, vol) {
    const ctx = this.ctx;
    notes.forEach((n, i) => {
      const t = start + i * step;
      const dur = i === notes.length - 1 ? step * 3.2 : step * 1.15;
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(this.freq(n), t);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, t);
      filter.frequency.exponentialRampToValueAtTime(1100, t + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(filter);
      filter.connect(g);
      this.connectWithPan(g, 0.12, this.sfxBus);

      osc.start(t);
      osc.stop(t + dur + 0.05);
    });
  }

  playSynthBass(note, start, dur, vol, bus = this.sfxBus) {
    const ctx = this.ctx;
    const f = this.freq(note);
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f, start);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 3.2;
    filter.frequency.setValueAtTime(720, start);
    filter.frequency.exponentialRampToValueAtTime(170, start + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(filter);
    filter.connect(g);
    g.connect(bus);

    osc.start(start);
    osc.stop(start + dur + 0.04);
  }

  playBassNote(note, start, dur, vol, bus = this.sfxBus) {
    const ctx = this.ctx;
    const f = this.freq(note);
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, start);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, start);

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
      filter.frequency.setValueAtTime(2300, t);
      filter.frequency.exponentialRampToValueAtTime(950, t + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(filter);
      filter.connect(g);
      this.connectWithPan(g, ((i % 2) - 0.5) * 0.4, this.sfxBus);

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
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.78);

    osc.connect(g);
    g.connect(bus);
    osc.start(start);
    osc.stop(start + 0.82);
  }

  playSoftPulseKick(start, vol = 0.22) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(88, start);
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

  playSnareCrack(start, vol = 0.22, bus = this.sfxBus) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, start);
    filter.Q.value = 0.8;

    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);

    src.connect(filter);
    filter.connect(g);
    g.connect(bus);
    src.start(start);
    src.stop(start + 0.24);
  }

  playCrashWash(start, dur = 1.6, vol = 0.12, bus = this.sfxBus) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(3600, start);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(bus);
    src.start(start);
    src.stop(start + dur + 0.05);
  }

  playRaceCarPass(start, dur = 1.15) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    // Doppler shift: revving high -> dropping fast as it flies past!
    osc.frequency.setValueAtTime(95, start);
    osc.frequency.exponentialRampToValueAtTime(280, start + dur * 0.45);
    osc.frequency.exponentialRampToValueAtTime(115, start + dur);

    const shaper = ctx.createWaveShaper();
    shaper.curve = this.driveCurve;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.8;
    filter.frequency.setValueAtTime(420, start);
    filter.frequency.exponentialRampToValueAtTime(1600, start + dur * 0.45);
    filter.frequency.exponentialRampToValueAtTime(420, start + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(0.24, start + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(shaper);
    shaper.connect(filter);
    filter.connect(g);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(-0.95, start);
      panner.pan.linearRampToValueAtTime(0.95, start + dur);
      g.connect(panner);
      panner.connect(this.sfxBus);
    } else {
      g.connect(this.sfxBus);
    }

    osc.start(start);
    osc.stop(start + dur + 0.05);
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
    filter.frequency.exponentialRampToValueAtTime(2800, start + dur);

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
    filter.frequency.setValueAtTime(280, start);
    filter.frequency.exponentialRampToValueAtTime(3400, start + dur * 0.55);
    filter.frequency.exponentialRampToValueAtTime(850, start + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(0.26, start + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    src.connect(filter);
    filter.connect(g);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(-0.95, start);
      panner.pan.linearRampToValueAtTime(0.95, start + dur * 0.6);
      panner.pan.linearRampToValueAtTime(0, start + dur);
      g.connect(panner);
      panner.connect(this.sfxBus);
    } else {
      g.connect(this.sfxBus);
    }

    src.start(start);
    src.stop(start + dur + 0.05);
  }

  playPizzinoProtest() {
    if (this.isMuted) return;
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;

    if (this.isShowRunning) {
      this.duckBed(2.6);
    }

    const t = ctx.currentTime + 0.01;

    // 1. Bullhorn switch-on crack + brief feedback squeal
    this.playSnareCrack(t, 0.18, this.sfxBus);
    const chirpOsc = ctx.createOscillator();
    chirpOsc.type = 'square';
    chirpOsc.frequency.setValueAtTime(640, t);
    chirpOsc.frequency.exponentialRampToValueAtTime(1480, t + 0.12);
    const chirpFilter = ctx.createBiquadFilter();
    chirpFilter.type = 'bandpass';
    chirpFilter.frequency.setValueAtTime(1550, t);
    chirpFilter.Q.value = 3.2;
    const chirpGain = ctx.createGain();
    chirpGain.gain.setValueAtTime(0.0001, t);
    chirpGain.gain.linearRampToValueAtTime(0.14, t + 0.02);
    chirpGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    chirpOsc.connect(chirpFilter);
    chirpFilter.connect(chirpGain);
    chirpGain.connect(this.sfxBus);
    chirpOsc.start(t);
    chirpOsc.stop(t + 0.17);

    // 2. Three indignant megaphone squawks + furious foot stomps
    const squawks = [
      { offset: 0.14, dur: 0.25, f0: 510, fPeak: 670, fEnd: 390, pan: -0.25 },
      { offset: 0.48, dur: 0.25, f0: 570, fPeak: 740, fEnd: 420, pan: 0.22 },
      { offset: 0.84, dur: 0.48, f0: 650, fPeak: 870, fEnd: 310, pan: 0.0 }
    ];

    squawks.forEach((sq) => {
      const st = t + sq.offset;
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = 'sawtooth';
      oscB.type = 'square';

      oscA.frequency.setValueAtTime(sq.f0, st);
      oscA.frequency.exponentialRampToValueAtTime(sq.fPeak, st + sq.dur * 0.38);
      oscA.frequency.exponentialRampToValueAtTime(sq.fEnd, st + sq.dur);

      oscB.frequency.setValueAtTime(sq.f0 * 1.015, st);
      oscB.frequency.exponentialRampToValueAtTime(sq.fPeak * 1.015, st + sq.dur * 0.38);
      oscB.frequency.exponentialRampToValueAtTime(sq.fEnd * 0.99, st + sq.dur);

      const shaper = ctx.createWaveShaper();
      shaper.curve = this.driveCurve;

      const hornFilter = ctx.createBiquadFilter();
      hornFilter.type = 'bandpass';
      hornFilter.frequency.setValueAtTime(1350, st);
      hornFilter.Q.value = 2.1;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.22, st + 0.025);
      g.gain.setValueAtTime(0.2, st + sq.dur * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0001, st + sq.dur);

      oscA.connect(shaper);
      oscB.connect(shaper);
      shaper.connect(hornFilter);
      hornFilter.connect(g);
      this.connectWithPan(g, sq.pan, this.sfxBus);

      oscA.start(st);
      oscB.start(st);
      oscA.stop(st + sq.dur + 0.04);
      oscB.stop(st + sq.dur + 0.04);
    });

    [0.14, 0.46, 0.78, 1.12].forEach((offset) => {
      this.playImpactBoom(t + offset, 96, 0.36, this.sfxBus);
      this.playSnareCrack(t + offset + 0.03, 0.14, this.sfxBus);
    });

    // 3. Comic protest horn accent ("HONK-HONK!")
    this.playBrassChord(['B4', 'F5'], t + 1.42, 0.2, 0.22, 2400, this.sfxBus);
    this.playBrassChord(['B4', 'F5'], t + 1.7, 0.36, 0.24, 2600, this.sfxBus);
  }
}

  window.PizzArcade = window.PizzArcade || {};
  window.PizzArcade.ShowAudioEngine = ShowAudioEngine;
})();
