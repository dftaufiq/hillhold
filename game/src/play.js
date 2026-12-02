// play.js — HILLHOLD's loop: input, day timer, phases. Boots on DOMContentLoaded.
(function (global) {
  'use strict';

  var H = global.HILLHOLD;
  var T = H.TUNING, CROPS = H.CROPS, CROP_ORDER = H.CROP_ORDER;

  function start(canvas) {
    var ctx = canvas.getContext('2d');
    var controls = H.makeControls();
    controls.attach(canvas);
    var sound = H.makeSound();
    var g = H.newGarden(1);
    var last = performance.now();
    // Expose the live garden so capture.js (?shot=...) can stage a scene
    // before the first animation frame draws.
    H.live = { garden: function () { return g; } };

    function moveMara(dt, dTerrace) {
      g.mara.terrace = Math.max(0, Math.min(T.terraces - 1, g.mara.terrace + dt));
      g.mara.bed = Math.max(0, Math.min(T.bedsPerTerrace - 1, g.mara.bed + dTerrace));
      g.mara.watering = false;
      H.squashSnail(g);
      H.scareCrow(g);
    }

    function act(key) {
      var m = g.mara;
      if (g.phase === 'title') {
        if (key === ' ' || key === 'Enter') { g.phase = 'play'; sound.bell(); }
        return;
      }
      if (g.phase === 'seasonEnd') {
        if (key === 'r') { g = H.newGarden((g.seed + 1) % 997 + 1); g.phase = 'play'; }
        return;
      }
      if (g.phase === 'dayEnd') {
        if (key === 'Enter' || key === ' ') { g.phase = 'play'; }
        return;
      }
      if (g.phase === 'market') {
        if (key === 'Enter' || key === ' ' || key === 'b') { g.market.open = false; g.phase = 'play'; }
        return;
      }
      if (key === 'p') {
        g.phase = (g.phase === 'paused') ? 'play' : 'paused';
        return;
      }
      if (g.phase !== 'play') return;
      if (key === 'm') { sound.toggleMute(); return; }
      if (key === 'r') { g = H.newGarden(g.seed); g.phase = 'play'; return; }
      if (key === 'ArrowUp' || key === 'w') { moveMara(-1, 0); return; }
      if (key === 'ArrowDown' || key === 's') { moveMara(1, 0); return; }
      if (key === 'ArrowLeft' || key === 'a') { moveMara(0, -1); return; }
      if (key === 'ArrowRight' || key === 'd') { moveMara(0, 1); return; }
      var seedIdx = CROP_ORDER.indexOf(key) >= 0 ? CROP_ORDER.indexOf(key) : -1;
      if (key >= '1' && key <= '7') {
        var idx = parseInt(key, 10) - 1;
        if (CROP_ORDER[idx]) g.selectedSeed = CROP_ORDER[idx];
        return;
      }
      if (key === ' ') {
        var r = H.plant(g, m.terrace, m.bed);
        if (r === 'ok') sound.plant();
        else sound.error();
        return;
      }
      if (key === 'e') {
        var w = H.water(g, m.terrace, m.bed);
        if (w === 'ok') { g.mara.watering = true; sound.water(); }
        else sound.error();
        return;
      }
      if (key === 'f') {
        var h = H.harvest(g, m.terrace, m.bed);
        if (h) {
          sound.harvest();
          if (h.mult > 1) H.setBanner(g, 'COMBO x' + h.mult + ' — ' + h.earned + ' coins!', 2);
          else if (CROPS[h.crop].moon && H.isFullMoon(g.day)) H.setBanner(g, 'MOONMELON RIPE! x10 — ' + h.earned + ' coins!', 2.5);
        } else sound.error();
        return;
      }
      if (key === 'b') { g.phase = 'market'; g.market.open = true; return; }
    }

    function clickBed(c) {
      if (g.phase !== 'play') return;
      for (var t = 0; t < T.terraces; t++) {
        for (var b = 0; b < T.bedsPerTerrace; b++) {
          var r = H.bedRect(t, b);
          if (c.x >= r.x && c.x <= r.x + r.w && c.y >= r.y && c.y <= r.y + r.h) {
            g.mara.terrace = t; g.mara.bed = b;
            H.squashSnail(g);
            H.scareCrow(g);
            return;
          }
        }
      }
    }

    function frame(now) {
      var dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      g.elapsed += dt;
      controls.takePressed().forEach(act);
      var click = controls.takeClick();
      if (click) clickBed(click);
      if (g.phase === 'play') {
        g.timer -= dt;
        if (g.timer <= 0) {
          sound.bell();
          var res = H.endDay(g);
          if (g.phase === 'seasonEnd') {
            H.setBanner(g, 'FINAL HARVEST!', 99);
          } else {
            g.phase = 'dayEnd';
            if (res.perfect) H.setBanner(g, 'PERFECT DAY! +25', 3);
          }
        }
      }
      H.draw(ctx, g);
      requestAnimationFrame(frame);
    }

    // Seed the first garden so the title screen already shows a living hill.
    H.stageGarden(g, {
      day: 1, seasonIndex: 0, timer: 60, coins: 40, score: 0, tank: 72,
      mara: { terrace: 1, bed: 1, watering: false },
      beds: [
        { t: 0, b: 0, crop: 'radish', growth: 0.1 }, { t: 0, b: 1, crop: 'pea', growth: 0.4 },
        { t: 0, b: 2, crop: 'radish', growth: 0.8, wet: true },
        { t: 1, b: 0, crop: 'tomato', growth: 0.3 }, { t: 1, b: 1, crop: 'sunbean', growth: 0.6, wet: true },
        { t: 1, b: 2, crop: 'tomato', growth: 0.9, wet: true },
        { t: 2, b: 0, crop: 'carrot', growth: 0.55 }, { t: 2, b: 1, crop: 'pumpkin', growth: 0.85, wet: true },
        { t: 3, b: 0, crop: 'moonmelon', growth: 0.2 }, { t: 3, b: 1, crop: 'moonmelon', growth: 0.65 },
      ],
      phase: 'title',
    });
    requestAnimationFrame(frame);
    return { garden: function () { return g; } };
  }

  // Autopilot for headless verification: plays the whole 12-day season with a
  // fixed strategy and returns the outcome. Deterministic per seed.
  function autopilot(seed) {
    var g = H.newGarden(seed);
    g.phase = 'play';
    var log = [];
    for (var day = 1; day <= T.daysTotal; day++) {
      // plant every empty bed with a crop that loves that terrace's season
      for (var t = 0; t < T.terraces; t++) {
        for (var b = 0; b < T.bedsPerTerrace; b++) {
          var bed = g.terraces[t].beds[b];
          if (!bed.crop) {
            var loved = CROP_ORDER.filter(function (k) { return CROPS[k].season === t; });
            var key = loved[(day + b) % loved.length];
            if ((g.seeds[key] || 0) > 0) {
              g.selectedSeed = key;
              H.plant(g, t, b);
            } else {
              // fall back to any seed we hold
              var any = CROP_ORDER.find(function (k) { return (g.seeds[k] || 0) > 0; });
              if (any) { g.selectedSeed = any; H.plant(g, t, b); }
            }
          }
          // water everything we can afford
          if (bed.crop && !bed.wet && g.tank >= T.waterCost) H.water(g, t, b);
          // harvest anything ready
          if (bed.crop && H.stageOf(bed.growth) === 3) H.harvest(g, t, b);
        }
      }
      // buy the cheapest seed we are out of, if we can afford it
      CROP_ORDER.forEach(function (k) {
        if ((g.seeds[k] || 0) === 0 && g.coins >= T.seedPrices[k]) H.buySeed(g, k);
      });
      var res = H.endDay(g);
      log.push({ day: day, coins: g.coins, score: g.score, sold: res.sold, wilted: res.wilted });
      if (g.phase === 'seasonEnd') break;
      if (g.phase === 'market' || g.phase === 'dayEnd') g.phase = 'play';
    }
    return { seed: seed, finalDay: g.day, phase: g.phase, coins: g.coins,
             score: g.score, harvested: g.harvestedTotal, perfectDays: g.perfectDays,
             log: log };
  }

  global.HILLHOLD = global.HILLHOLD || {};
  global.HILLHOLD.start = start;
  global.HILLHOLD.autopilot = autopilot;

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () {
      var canvas = document.getElementById('game');
      if (canvas) start(canvas);
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
