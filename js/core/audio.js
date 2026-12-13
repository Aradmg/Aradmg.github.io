// Tiny synthesised sound effects (no audio files). Only plays after a click.
export class Sound {
  constructor() {
    this.ac = null;
    try { this.on = localStorage.getItem("room-sound") !== "off"; } catch { this.on = true; }
  }
  ctx() {
    if (!this.on) return null;
    if (!this.ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ac = new AC();
      this.master = this.ac.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ac.destination);
    }
    if (this.ac.state === "suspended") this.ac.resume();
    return this.ac;
  }
  toggle() {
    this.on = !this.on;
    try { localStorage.setItem("room-sound", this.on ? "on" : "off"); } catch {}
    return this.on;
  }
  _noise(dur) {
    const ac = this.ac, n = Math.floor(ac.sampleRate * dur);
    const b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = ac.createBufferSource(); s.buffer = b; return s;
  }
  _env(gain, t, a, peak, dur) {
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + a);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  // heavy bag hit
  thud(power = 0.8) {
    const ac = this.ctx(); if (!ac) return;
    const t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(110 + power * 30, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    this._env(g, t, 0.004, 0.9 * power, 0.22);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.25);
    const n = this._noise(0.12), f = ac.createBiquadFilter(), ng = ac.createGain();
    f.type = "lowpass"; f.frequency.value = 900 + power * 900;
    this._env(ng, t, 0.002, 0.5 * power, 0.1);
    n.connect(f).connect(ng).connect(this.master); n.start(t);
  }
  bell() {
    const ac = this.ctx(); if (!ac) return;
    const t = ac.currentTime;
    for (const [f, a] of [[880, 0.35], [1320, 0.18], [2210, 0.1], [2960, 0.06]]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = f; this._env(g, t, 0.003, a, 1.6);
      o.connect(g).connect(this.master); o.start(t); o.stop(t + 1.7);
    }
  }
  clack() {
    const ac = this.ctx(); if (!ac) return;
    const t = ac.currentTime;
    const n = this._noise(0.06), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = "bandpass"; f.frequency.value = 2400; f.Q.value = 3;
    this._env(g, t, 0.001, 0.6, 0.07);
    n.connect(f).connect(g).connect(this.master); n.start(t);
    const o = ac.createOscillator(), og = ac.createGain();
    o.type = "triangle"; o.frequency.value = 620; this._env(og, t, 0.001, 0.15, 0.12);
    o.connect(og).connect(this.master); o.start(t); o.stop(t + 0.14);
  }
  tick() {
    const ac = this.ctx(); if (!ac) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = "square"; o.frequency.value = 1800; this._env(g, t, 0.001, 0.05, 0.03);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.04);
  }
  chime(good = true) {
    const ac = this.ctx(); if (!ac) return;
    const t = ac.currentTime;
    const notes = good ? [660, 880, 1320] : [330, 262];
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = f;
      this._env(g, t + i * 0.09, 0.005, 0.22, 0.5);
      o.connect(g).connect(this.master); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.55);
    });
  }
  ding() {
    const ac = this.ctx(); if (!ac) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.value = 1568; this._env(g, t, 0.003, 0.12, 0.6);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.65);
  }
}
