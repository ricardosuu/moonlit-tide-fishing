// Tiny synthesized sounds: no audio files, just WebAudio oscillators and
// filtered noise for splashes. Created lazily on the first user gesture.
export class TideAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  noise(dur, gain = 0.1, freq = 900) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(t);
  }

  play(event) {
    if (!this.ctx || this.muted) return;
    switch (event) {
      case 'cast': this.noise(0.28, 0.05, 1600); this.tone(520, 0.22, 'sine', 0.04, 900); break;
      case 'splash': this.noise(0.32, 0.13, 800); break;
      case 'nibble': this.tone(340, 0.09, 'sine', 0.05, 260); break;
      case 'bite': this.tone(880, 0.16, 'square', 0.07); this.tone(1174, 0.22, 'square', 0.07, null, 0.1); this.noise(0.3, 0.14, 900); break;
      case 'hook': this.tone(220, 0.3, 'triangle', 0.14, 440); this.noise(0.4, 0.16, 700); break;
      case 'telegraph': this.tone(660, 0.14, 'sine', 0.06, 990); break;
      case 'surge': this.noise(0.45, 0.15, 600); this.tone(180, 0.4, 'sawtooth', 0.05, 120); break;
      case 'caught':
        [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.34, 'triangle', 0.12, null, i * 0.11));
        this.noise(0.5, 0.12, 1000);
        break;
      case 'snap': this.tone(1200, 0.18, 'square', 0.08, 200); break;
      case 'escape': this.tone(440, 0.4, 'sine', 0.09, 196); break;
      case 'scare': this.noise(0.25, 0.1, 900); this.tone(300, 0.25, 'sine', 0.07, 180); break;
      case 'sell': [988, 1318].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.1, null, i * 0.09)); break;
      case 'buy': [784, 988, 1174].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.1, null, i * 0.08)); break;
      case 'spot': this.tone(392, 0.25, 'sine', 0.07, 587); break;
      case 'dayover': [392, 330, 262].forEach((f, i) => this.tone(f, 0.4, 'triangle', 0.1, null, i * 0.16)); break;
      default: break;
    }
  }
}
