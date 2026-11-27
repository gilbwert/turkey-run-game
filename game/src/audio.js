'use strict';

// Sound effects synthesized with WebAudio: no audio files, nothing to load.
// A lazy AudioContext is created on the first user gesture, and every effect
// is a short oscillator or noise burst shaped by an envelope.

const SoundBox = {
  context: null,
  muted: false,

  ensureContext() {
    if (this.context === null) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.context = new AudioCtor();
    }
    if (this.context && this.context.state === 'suspended') {
      this.context.resume();
    }
    return this.context;
  },

  tone(frequency, seconds, type, volume, slideTo) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + seconds);
  },

  noiseBurst(seconds, volume) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.connect(gain).connect(ctx.destination);
    source.start();
  },

  gobble() {
    // A wobbly little gobble: three quick descending chirps.
    for (let i = 0; i < 3; i++) {
      setTimeout(() => this.tone(620 - i * 90, 0.09, 'square', 0.05, 300), i * 70);
    }
  },

  jump() { this.tone(300, 0.16, 'sine', 0.12, 640); },
  flap() { this.noiseBurst(0.12, 0.10); this.tone(500, 0.1, 'sine', 0.06, 760); },
  thud() { this.noiseBurst(0.18, 0.22); this.tone(120, 0.2, 'triangle', 0.18, 60); },
  chime() { this.tone(880, 0.12, 'sine', 0.10); setTimeout(() => this.tone(1320, 0.16, 'sine', 0.08), 60); },
  goldenChime() {
    this.tone(784, 0.1, 'sine', 0.10);
    setTimeout(() => this.tone(988, 0.1, 'sine', 0.10), 70);
    setTimeout(() => this.tone(1319, 0.2, 'sine', 0.10), 140);
  },
  whistle() { this.tone(1500, 0.22, 'sine', 0.05, 2100); },
  caughtSting() {
    this.tone(392, 0.18, 'sawtooth', 0.10);
    setTimeout(() => this.tone(330, 0.18, 'sawtooth', 0.10), 150);
    setTimeout(() => this.tone(262, 0.34, 'sawtooth', 0.12), 300);
  },
  escapeFanfare() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((note, i) => setTimeout(() => this.tone(note, 0.22, 'triangle', 0.12), i * 110));
  },

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },
};
