// Synthesized Web Audio API Sound Engine for G0700 - Luthier Centrifuge
(function (global) {
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.haptics = true;
      this.humOsc = null;
      this.humSub = null;
      this.humGain = null;
      this.humActive = false;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (this.muted) {
        this.stopHum();
      }
    }

    vibrate(ms = 12) {
      if (this.haptics && navigator.vibrate) {
        try {
          navigator.vibrate(ms);
        } catch (_) {}
      }
    }

    playClick() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.045);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    }

    playRotate() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.08);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    }

    playLaunch() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.11);

      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    }

    playCollect(combo = 1, resonant = false) {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const baseFreq = pentatonic[(Math.max(1, combo) - 1) % pentatonic.length];

      // Acoustic plucked string + chime overtone
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(baseFreq, now);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(resonant ? baseFreq * 2 : baseFreq * 1.5, now);

      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (resonant ? 0.36 : 0.26));

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.38);
      osc2.stop(now + 0.38);
    }

    playMiss() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.exponentialRampToValueAtTime(85, now + 0.18);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.21);
    }

    playTempShift(isHot) {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isHot ? 320 : 540, now);
      osc.frequency.exponentialRampToValueAtTime(isHot ? 620 : 260, now + 0.28);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.31);
    }

    playLevelComplete() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.5];
      const now = ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + idx * 0.09;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.13, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.44);
      });
    }

    playLevelFail() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const notes = [392.0, 349.23, 293.66];
      const now = ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + idx * 0.12;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.11, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.34);
      });
    }

    updateHum(running, speedFactor) {
      if (this.muted || !running) {
        if (this.humActive) this.stopHum();
        return;
      }

      const ctx = this.ensureContext();
      if (!ctx) return;

      if (!this.humActive) {
        this.humOsc = ctx.createOscillator();
        this.humSub = ctx.createOscillator();
        this.humGain = ctx.createGain();

        this.humOsc.type = 'sine';
        this.humSub.type = 'triangle';

        const now = ctx.currentTime;
        this.humGain.gain.setValueAtTime(0.001, now);
        this.humGain.gain.linearRampToValueAtTime(0.032, now + 0.2);

        this.humOsc.connect(this.humGain);
        this.humSub.connect(this.humGain);
        this.humGain.connect(ctx.destination);

        this.humOsc.start(now);
        this.humSub.start(now);
        this.humActive = true;
      }

      const base = 72 + Math.min(2.5, Math.max(0.4, speedFactor)) * 34;
      const now = ctx.currentTime;
      this.humOsc.frequency.setTargetAtTime(base, now, 0.08);
      this.humSub.frequency.setTargetAtTime(base * 1.5, now, 0.08);
    }

    stopHum() {
      if (!this.humActive || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        if (this.humGain) {
          this.humGain.gain.cancelScheduledValues(now);
          this.humGain.gain.setTargetAtTime(0.0001, now, 0.05);
        }
        const o1 = this.humOsc;
        const o2 = this.humSub;
        setTimeout(() => {
          try { o1 && o1.stop(); } catch (_) {}
          try { o2 && o2.stop(); } catch (_) {}
        }, 120);
      } catch (_) {}
      this.humOsc = null;
      this.humSub = null;
      this.humGain = null;
      this.humActive = false;
    }
  }

  global.LuthierAudio = new AudioEngine();
})(window);
