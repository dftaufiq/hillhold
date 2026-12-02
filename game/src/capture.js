// capture.js — deterministic screenshot scenes for the dossier.
// ?shot=cover | moon | market | end  (default: cover)
// Each scene stages the garden with exact crops/stages, then the game's own
// renderer draws one frame. Nothing here is composited or edited afterwards.
(function (global) {
  'use strict';

  var H = global.HILLHOLD;

  var SCENES = {
    cover: {
      day: 6, seasonIndex: 1, timer: 34, coins: 340, score: 312, tank: 72,
      earnedToday: 312,
      seeds: { radish: 6, pea: 5, carrot: 3, tomato: 4, sunbean: 3, pumpkin: 2, moonmelon: 1 },
      basket: { radish: 3, carrot: 2 },
      mara: { terrace: 1, bed: 1, watering: true },
      beds: [
        { t: 0, b: 0, crop: 'radish', growth: 0.12 },
        { t: 0, b: 1, crop: 'pea', growth: 0.38, wet: true },
        { t: 0, b: 2, crop: 'radish', growth: 0.62, wet: true },
        { t: 1, b: 0, crop: 'tomato', growth: 0.30 },
        { t: 1, b: 1, crop: 'sunbean', growth: 0.60, wet: true },
        { t: 1, b: 2, crop: 'tomato', growth: 0.92, wet: true },
        { t: 2, b: 0, crop: 'carrot', growth: 0.45, wet: true },
        { t: 2, b: 1, crop: 'pumpkin', growth: 0.70, wet: true },
        { t: 2, b: 2, crop: 'pumpkin', growth: 0.95, wet: true },
        { t: 3, b: 0, crop: 'moonmelon', growth: 0.20 },
        { t: 3, b: 1, crop: 'moonmelon', growth: 0.58, wet: true },
        { t: 3, b: 2, crop: 'radish', growth: 0.90, wet: true },
      ],
      snail: { terrace: 3, bed: 2 },
      phase: 'play',
    },
    moon: {
      day: 7, seasonIndex: 2, timer: 22, coins: 512, score: 486, tank: 54,
      earnedToday: 486,
      seeds: { radish: 4, pea: 3, carrot: 3, tomato: 2, sunbean: 2, pumpkin: 1, moonmelon: 1 },
      basket: { moonmelon: 1, pumpkin: 2 },
      mara: { terrace: 3, bed: 1, watering: false },
      beds: [
        { t: 0, b: 0, crop: 'radish', growth: 0.15 },
        { t: 0, b: 1, crop: 'pea', growth: 0.42, wet: true },
        { t: 0, b: 2, crop: 'radish', growth: 0.88, wet: true },
        { t: 1, b: 0, crop: 'tomato', growth: 0.55, wet: true },
        { t: 1, b: 1, crop: 'sunbean', growth: 0.66, wet: true },
        { t: 1, b: 2, crop: 'sunbean', growth: 0.93, wet: true },
        { t: 2, b: 0, crop: 'carrot', growth: 0.60, wet: true },
        { t: 2, b: 1, crop: 'pumpkin', growth: 0.94, wet: true },
        { t: 2, b: 2, crop: 'pumpkin', growth: 0.35 },
        { t: 3, b: 0, crop: 'moonmelon', growth: 0.25 },
        { t: 3, b: 1, crop: 'moonmelon', growth: 0.97, wet: true },
        { t: 3, b: 2, crop: 'radish', growth: 0.40 },
      ],
      crow: { terrace: 1, bed: 2 },
      banner: 'FULL MOON — Moonmelon pays x10!',
      phase: 'play',
    },
    market: {
      day: 6, seasonIndex: 1, timer: 41, coins: 486, score: 486, tank: 66,
      earnedToday: 174,
      seeds: { radish: 5, pea: 4, carrot: 2, tomato: 3, sunbean: 2, pumpkin: 1, moonmelon: 1 },
      basket: { radish: 4, tomato: 2, pumpkin: 1 },
      mara: { terrace: 1, bed: 0, watering: false },
      beds: [
        { t: 0, b: 0, crop: 'radish', growth: 0.12 },
        { t: 0, b: 1, crop: 'pea', growth: 0.38, wet: true },
        { t: 1, b: 1, crop: 'sunbean', growth: 0.60, wet: true },
        { t: 1, b: 2, crop: 'tomato', growth: 0.92, wet: true },
        { t: 2, b: 2, crop: 'pumpkin', growth: 0.95, wet: true },
        { t: 3, b: 1, crop: 'moonmelon', growth: 0.58, wet: true },
      ],
      phase: 'market',
      marketOpen: true,
    },
    end: {
      day: 12, seasonIndex: 3, timer: 0, coins: 1240, score: 1240, tank: 30,
      earnedToday: 0,
      seeds: { radish: 2, pea: 1, carrot: 1, tomato: 0, sunbean: 1, pumpkin: 0, moonmelon: 0 },
      basket: {},
      mara: { terrace: 3, bed: 1, watering: false },
      beds: [
        { t: 0, b: 0, crop: 'radish', growth: 0.95, wet: true },
        { t: 1, b: 2, crop: 'tomato', growth: 0.90, wet: true },
        { t: 2, b: 2, crop: 'pumpkin', growth: 0.97, wet: true },
        { t: 3, b: 1, crop: 'moonmelon', growth: 0.99, wet: true },
      ],
      harvestLog: { radish: 9, pea: 5, carrot: 6, tomato: 5, sunbean: 4, pumpkin: 3, moonmelon: 1 },
      best: 1480, perfectDays: 7,
      dayLog: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (d) {
        return { day: d, earned: 40 + d * 9 };
      }),
      phase: 'seasonEnd',
    },
  };

  function applyScene(g, name) {
    var scene = SCENES[name] || SCENES.cover;
    // Selected seed shown in the bottom bar: moonmelon for cover (the x10 hook),
    // radish for the moon shot (Mara just harvested the moonmelon).
    g.selectedSeed = (name === 'cover') ? 'moonmelon' : 'radish';
    H.stageGarden(g, scene);
    g.elapsed = 1.0;
    return scene;
  }

  global.HILLHOLD = global.HILLHOLD || {};
  global.HILLHOLD.SCENES = SCENES;
  global.HILLHOLD.applyScene = applyScene;

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () {
      var params = new URLSearchParams(window.location.search);
      var shot = params.get('shot');
      if (!shot) return;
      var live = global.HILLHOLD.live;
      if (live) applyScene(live.garden(), shot);
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
