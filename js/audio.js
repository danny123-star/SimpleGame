(function (global) {
  'use strict';

  const STORAGE_KEY = 'neon_ttt_muted';
  let audioCtx = null;
  let muted = loadMuteState();

  function loadMuteState() {
    try {
      return global.localStorage.getItem(STORAGE_KEY) === 'true';
    } catch (_) {
      return false;
    }
  }

  function saveMuteState(value) {
    try {
      global.localStorage.setItem(STORAGE_KEY, value ? 'true' : 'false');
    } catch (_) {
      // Ignore storage errors in restricted contexts
    }
  }

  function getContext() {
    if (muted) {
      return null;
    }
    const AudioContextClass = global.AudioContext || global.webkitAudioContext;
    if (!AudioContextClass) {
      return null;
    }
    if (!audioCtx) {
      try {
        audioCtx = new AudioContextClass();
      } catch (_) {
        return null;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function scheduleTone(ctx, opts) {
    const now = ctx.currentTime + (opts.delay || 0);
    const duration = opts.duration || 0.12;
    const peakGain = opts.volume != null ? opts.volume : 0.14;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = opts.type || 'triangle';
    osc.frequency.setValueAtTime(opts.freq, now);
    if (opts.endFreq && opts.endFreq !== opts.freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playPlaceX() {
    const ctx = getContext();
    if (!ctx) return;
    scheduleTone(ctx, { freq: 520, endFreq: 780, duration: 0.11, type: 'triangle', volume: 0.14 });
    scheduleTone(ctx, { freq: 1040, endFreq: 1320, duration: 0.09, delay: 0.03, type: 'sine', volume: 0.06 });
  }

  function playPlaceO() {
    const ctx = getContext();
    if (!ctx) return;
    scheduleTone(ctx, { freq: 410, endFreq: 280, duration: 0.13, type: 'sine', volume: 0.15 });
    scheduleTone(ctx, { freq: 615, endFreq: 460, duration: 0.09, delay: 0.02, type: 'triangle', volume: 0.05 });
  }

  function playWin() {
    const ctx = getContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach(function (freq, idx) {
      scheduleTone(ctx, {
        freq: freq,
        endFreq: freq * 1.01,
        duration: idx === notes.length - 1 ? 0.32 : 0.14,
        delay: idx * 0.085,
        type: 'triangle',
        volume: 0.14,
      });
      scheduleTone(ctx, {
        freq: freq * 2,
        duration: 0.12,
        delay: idx * 0.085 + 0.015,
        type: 'sine',
        volume: 0.045,
      });
    });
  }

  function playLose() {
    const ctx = getContext();
    if (!ctx) return;
    const notes = [392.0, 369.99, 329.63, 246.94];
    notes.forEach(function (freq, idx) {
      scheduleTone(ctx, {
        freq: freq,
        endFreq: freq * 0.94,
        duration: idx === notes.length - 1 ? 0.34 : 0.13,
        delay: idx * 0.1,
        type: 'sawtooth',
        volume: 0.075,
      });
    });
  }

  function playDraw() {
    const ctx = getContext();
    if (!ctx) return;
    scheduleTone(ctx, { freq: 440, duration: 0.12, delay: 0, type: 'sine', volume: 0.11 });
    scheduleTone(ctx, { freq: 523.25, duration: 0.18, delay: 0.12, type: 'sine', volume: 0.1 });
  }

  function playUiClick() {
    const ctx = getContext();
    if (!ctx) return;
    scheduleTone(ctx, { freq: 720, endFreq: 880, duration: 0.045, type: 'sine', volume: 0.08 });
  }

  function isMuted() {
    return muted;
  }

  function setMuted(value) {
    muted = Boolean(value);
    saveMuteState(muted);
    return muted;
  }

  function toggleMute() {
    muted = !muted;
    saveMuteState(muted);
    if (!muted) {
      playUiClick();
    }
    return muted;
  }

  global.TicTacToe = global.TicTacToe || {};
  global.TicTacToe.Audio = {
    isMuted,
    setMuted,
    toggleMute,
    playPlaceX,
    playPlaceO,
    playWin,
    playLose,
    playDraw,
    playUiClick,
  };
})(window);
