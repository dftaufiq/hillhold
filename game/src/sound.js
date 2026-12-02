// sound.js — tiny WebAudio bleeps: plant, water, harvest, bell, coin. No files.
(function (global) {
  'use strict';

  function makeSound() {
    var ctx = null;
    var muted = false;
    function ac() {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    function beep(freq, dur, type, gain) {
      if (muted) return;
      var c = ac();
      if (!c) return;
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.08, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      o.connect(g); g.connect(c.destination);
      o.start(); o.stop(c.currentTime + dur);
    }
    return {
      plant: function () { beep(420, 0.12, 'triangle', 0.07); },
      water: function () { beep(660, 0.08, 'sine', 0.05); setTimeout(function () { beep(520, 0.1, 'sine', 0.05); }, 70); },
      harvest: function () { beep(880, 0.1, 'triangle', 0.08); setTimeout(function () { beep(1174, 0.14, 'triangle', 0.08); }, 80); },
      coin: function () { beep(1320, 0.09, 'square', 0.04); },
      bell: function () { beep(784, 0.4, 'sine', 0.09); setTimeout(function () { beep(1046, 0.5, 'sine', 0.08); }, 180); },
      error: function () { beep(160, 0.15, 'square', 0.05); },
      toggleMute: function () { muted = !muted; return muted; },
      isMuted: function () { return muted; },
    };
  }

  global.HILLHOLD = global.HILLHOLD || {};
  global.HILLHOLD.makeSound = makeSound;
})(typeof window !== 'undefined' ? window : globalThis);
