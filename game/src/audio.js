// audio.js — all sound is synthesised with WebAudio, no audio files.
// Whistle: two detuned square waves. Kick: a short filtered thump.
// Cheer: filtered noise that swells, like a crowd rising to its feet.
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  /** Create the AudioContext on the first user gesture (browsers demand it). */
  unlock() {
    if (!this.ctx) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Ctor();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  tone(freq, seconds, type, gainValue, when = 0) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(gainValue, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  noise(seconds, gainValue, filterFreq, when = 0) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.ctx.currentTime + when;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 0.8;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainValue, t0 + seconds * 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    source.connect(filter).connect(gain).connect(this.ctx.destination);
    source.start(t0);
    source.stop(t0 + seconds);
  }

  /** A referee's whistle: one long blast, or three short ones for full time. */
  whistle(blasts = 1) {
    this.unlock();
    for (let i = 0; i < blasts; i++) {
      this.tone(2350, 0.45, 'square', 0.06, i * 0.55);
      this.tone(2480, 0.45, 'square', 0.04, i * 0.55);
    }
  }

  /** The thump of a boot meeting the ball. */
  kick(power = 1) {
    this.tone(150, 0.09, 'sine', 0.25 * power);
    this.noise(0.06, 0.12 * power, 900);
  }

  /** A pass is a softer tap. */
  pass() {
    this.tone(190, 0.07, 'sine', 0.14);
  }

  /** The crowd roars after a goal. */
  cheer() {
    this.noise(2.4, 0.22, 1100);
    this.noise(2.4, 0.12, 500, 0.15);
  }

  /** A soft click for menus and kick-off. */
  click() {
    this.tone(660, 0.06, 'sine', 0.1);
  }
}
