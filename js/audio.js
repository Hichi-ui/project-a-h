/* ============================================================================
   SISTEMA DE ÁUDIO NÁUTICO (SEM DEPENDÊNCIAS EXTERNAS)
   ============================================================================
   Gera suavemente o som de ondas do oceano + arpejo instrumental relaxante
   usando a Web Audio API nativa do navegador (funciona 100% no GitHub Pages).

   COMO USAR UM MP3 PRÓPRIO NO FUTURO (OPCIONAL):
   1. Coloque um arquivo chamado "musica.mp3" dentro da pasta "assets/audio/".
   2. Descomente o bloco indicado com "MP3 OPCIONAL" abaixo.
   ============================================================================ */

class NauticalAudioEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.masterGain = null;
    this.musicTimer = null;
    this.stepIndex = 0;

    /* MP3 OPCIONAL — Descomente caso adicione um arquivo próprio:
    this.bgTrack = new Audio("assets/audio/musica.mp3");
    this.bgTrack.loop = true;
    this.bgTrack.volume = 0.35;
    */
  }

  initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0;
      this.masterGain.connect(this.ctx.destination);
      this.startOceanAmbience();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // Cria som suave de ondas quebrando ao longe (ruído filtrado + LFO lento)
  startOceanAmbience() {
    const bufferSize = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 360;

    const waveGain = this.ctx.createGain();
    waveGain.gain.value = 0.14;

    // LFO lento para simular ir e vir das ondas
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    noise.connect(filter);
    filter.connect(waveGain);
    waveGain.connect(this.masterGain);

    noise.start();
    lfo.start();
  }

  // Toca notas suaves estilo harpa/piano acústico em escala nostálgica (Lá menor / Dó maior)
  startGentleMelody() {
    if (this.musicTimer) return;
    const notes = [220.0, 261.63, 329.63, 392.0, 329.63, 293.66, 261.63, 196.0];

    const playNextNote = () => {
      if (!this.isPlaying || !this.ctx) return;
      const freq = notes[this.stepIndex % notes.length];
      this.stepIndex++;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.6);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 2.7);
    };

    playNextNote();
    this.musicTimer = setInterval(playNextNote, 1950);
  }

  stopGentleMelody() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
    return this.isPlaying;
  }

  play() {
    this.initContext();
    this.isPlaying = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.75, now, 0.5);
    this.startGentleMelody();

    /* MP3 OPCIONAL:
    if (this.bgTrack) this.bgTrack.play().catch(() => {});
    */
    this.syncButtons();
  }

  pause() {
    this.isPlaying = false;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.35);
    }
    this.stopGentleMelody();

    /* MP3 OPCIONAL:
    if (this.bgTrack) this.bgTrack.pause();
    */
    this.syncButtons();
  }

  syncButtons() {
    document.querySelectorAll(".audio-pill").forEach((btn) => {
      btn.classList.toggle("is-playing", this.isPlaying);
      const label = btn.querySelector(".audio-label");
      if (label) {
        if (btn.id === "splash-audio-btn") {
          label.textContent = this.isPlaying ? "Som: Ligado" : "Som: Desligado";
        } else {
          label.textContent = this.isPlaying ? "Som On" : "Som Off";
        }
      }
    });
  }

  // Efeitos sonoros discretos de interação
  playSfx(type = "click") {
    if (!this.isPlaying) return;
    this.initContext();
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.masterGain);

    if (type === "click") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.08);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.13);
    } else if (type === "page") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.14);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.17);
    } else if (type === "chime") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(659.25, now);
      osc.frequency.setValueAtTime(880, now + 0.1);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.46);
    } else if (type === "victory") {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(freq, now + idx * 0.11);
        g.gain.setValueAtTime(0.07, now + idx * 0.11);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.55);
        o.connect(g);
        g.connect(this.masterGain);
        o.start(now + idx * 0.11);
        o.stop(now + idx * 0.11 + 0.56);
      });
    }
  }
}

window.NauticalAudio = new NauticalAudioEngine();