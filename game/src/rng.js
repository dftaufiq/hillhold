// rng.js — tiny seeded RNG (mulberry32) so sims and screenshot scenes are deterministic.
(function (global) {
  'use strict';

  function makeRng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }

  global.HILLHOLD = global.HILLHOLD || {};
  global.HILLHOLD.makeRng = makeRng;
  global.HILLHOLD.pick = pick;
})(typeof window !== 'undefined' ? window : globalThis);
