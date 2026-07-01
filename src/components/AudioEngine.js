/**
 * AudioEngine.js — Motor de síntesis de audio ambiental procedimental.
 * Crea sonidos únicos por destino usando Web Audio API puro (sin archivos).
 * Se activa/desactiva con el botón de audio de la navbar.
 *
 * @module components/AudioEngine
 */
import { bus } from '../core/EventBus.js';
import { State } from '../core/State.js';

export class AudioEngine {
  #ctx = null;
  #gains = {};
  #initialized = false;

  mount(audioBtn) {
    audioBtn.addEventListener('click', () => this.#toggle(audioBtn));
    bus.on('state:destination', dest => {
      if (State.get().audioActive) this.#crossfade(dest.id);
    });
    return this;
  }

  // ─── Toggle público ──────────────────────────────────────────────────────

  #toggle(btn) {
    const active = !State.get().audioActive;
    State.setAudio(active);
    btn.classList.toggle('audio-on', active);
    btn.setAttribute('aria-pressed', active);
    btn.querySelector('.btn-text').textContent = active ? 'Sonido ON' : 'Sonido OFF';

    if (active) {
      if (!this.#initialized) this.#init();
      if (this.#ctx.state === 'suspended') this.#ctx.resume();
      this.#crossfade(State.get().activeId);
    } else {
      this.#fadeAllOut();
    }
  }

  // ─── Audio Engine ────────────────────────────────────────────────────────

  #init() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    this.#ctx = new Ctx();
    this.#initialized = true;

    const noise = this.#makeNoiseBuffer(2.0);

    // ── A. Machu Picchu — viento andino + zampoña ──────────────────────────
    const andesFilter = this.#filteredNoise(noise, 'bandpass', 850, 22);
    this.#lfo(andesFilter.frequency, 'triangle', 0.15, 70);

    const flute = this.#osc('triangle', 220);
    const fluteLP = this.#filter('lowpass', 320);
    this.#lfo(flute.frequency, 'sine', 4.2, 1.3);
    flute.connect(fluteLP);

    this.#gains.machu_picchu = this.#gainNode(0);
    andesFilter.connect(this.#gains.machu_picchu);
    fluteLP.connect(this.#gains.machu_picchu);
    this.#gains.machu_picchu.connect(this.#ctx.destination);

    // ── B. Nazca — brisa sorda del desierto ───────────────────────────────
    this.#gains.nazca = this.#gainNode(0);
    this.#filteredNoise(noise, 'bandpass', 200, 3.5).connect(this.#gains.nazca);
    this.#gains.nazca.connect(this.#ctx.destination);

    // ── C. Amazonas — zumbido profundo + grillos procedurales ─────────────
    this.#gains.amazonas = this.#gainNode(0);
    this.#osc('sine', 65).connect(this.#gains.amazonas);
    this.#gains.amazonas.connect(this.#ctx.destination);
    this.#spawnCrickets();

    // ── D. Titicaca — olas lentas del lago ────────────────────────────────
    const lakeFilter = this.#filteredNoise(noise, 'lowpass', 300);
    this.#lfo(lakeFilter.frequency, 'sine', 0.12, 100);
    this.#gains.titicaca = this.#gainNode(0);
    lakeFilter.connect(this.#gains.titicaca);
    this.#gains.titicaca.connect(this.#ctx.destination);
  }

  #crossfade(targetId) {
    if (!this.#ctx) return;
    const t = this.#ctx.currentTime;
    Object.entries(this.#gains).forEach(([id, g]) => {
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(
        id === targetId ? (id === 'machu_picchu' ? 0.25 : 0.55) : 0,
        t + 1.2,
      );
    });
  }

  #fadeAllOut() {
    if (!this.#ctx) return;
    const t = this.#ctx.currentTime;
    Object.values(this.#gains).forEach(g =>
      g.gain.linearRampToValueAtTime(0, t + 0.3),
    );
  }

  // ─── Web Audio helpers ───────────────────────────────────────────────────

  #makeNoiseBuffer(duration) {
    const buf = this.#ctx.createBuffer(1, this.#ctx.sampleRate * duration, this.#ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  #filteredNoise(buffer, type, freq, Q = 1) {
    const src = this.#ctx.createBufferSource();
    src.buffer = buffer; src.loop = true; src.start();
    const f = this.#filter(type, freq, Q);
    src.connect(f);
    return f;
  }

  #osc(type, freq) {
    const o = this.#ctx.createOscillator();
    o.type = type; o.frequency.value = freq; o.start();
    return o;
  }

  #filter(type, freq, Q = 1) {
    const f = this.#ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = Q;
    return f;
  }

  #gainNode(value) {
    const g = this.#ctx.createGain();
    g.gain.value = value;
    return g;
  }

  #lfo(target, type, rate, depth) {
    const l = this.#osc(type, rate);
    const g = this.#gainNode(depth);
    l.connect(g); g.connect(target);
  }

  #spawnCrickets() {
    const spawn = () => {
      const { audioActive, activeId } = State.get();
      if (!audioActive || activeId !== 'amazonas') {
        return setTimeout(spawn, 1200 + Math.random() * 2000);
      }
      const c = this.#osc('sine', 3100 + Math.random() * 500);
      const cg = this.#gainNode(0);
      c.connect(cg); cg.connect(this.#gains.amazonas);
      const t = this.#ctx.currentTime;
      cg.gain.setValueAtTime(0, t);
      cg.gain.linearRampToValueAtTime(0.01, t + 0.04);
      cg.gain.setValueAtTime(0.01, t + 0.3);
      cg.gain.linearRampToValueAtTime(0, t + 0.35);
      c.stop(t + 0.4);
      setTimeout(spawn, 300 + Math.random() * 900);
    };
    spawn();
  }
}
