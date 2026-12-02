// garden.js — HILLHOLD's state and rules: terraces, beds, water that runs downhill,
// seasons, market prices, pests, days. No drawing here; draw.js owns the canvas.
(function (global) {
  'use strict';

  var H = global.HILLHOLD;
  var CROPS = H.CROPS, CROP_ORDER = H.CROP_ORDER, SEASONS = H.SEASONS, T = H.TUNING;

  // Growth stage from 0..1 growth: sprout / young / flowering / READY.
  function stageOf(growth) {
    if (growth >= 0.75) return 3;
    if (growth >= 0.5) return 2;
    if (growth >= 0.25) return 1;
    return 0;
  }
  var STAGE_NAMES = ['sprout', 'young', 'flowering', 'READY'];

  function emptyBed() {
    return { crop: null, growth: 0, wet: false, wilted: false, daysPlanted: 0 };
  }

  function newGarden(seed) {
    var rng = H.makeRng(seed || 1);
    var terraces = [];
    for (var t = 0; t < T.terraces; t++) {
      var beds = [];
      for (var b = 0; b < T.bedsPerTerrace; b++) beds.push(emptyBed());
      terraces.push({ season: t, beds: beds });
    }
    var seeds = {};
    CROP_ORDER.forEach(function (k) { seeds[k] = T.startSeeds[k] || 0; });
    return {
      seed: seed || 1, rng: rng,
      day: 1, seasonIndex: 0, timer: T.daySeconds,
      coins: T.startCoins, score: 0, best: 0,
      tank: 72, tankMax: T.tankMax,
      seeds: seeds, basket: {}, earnedToday: 0,
      terraces: terraces,
      mara: { terrace: 1, bed: 1, watering: false, facing: 1 },
      selectedSeed: 'radish',
      market: { open: false, prices: basePrices(rng) },
      snail: null, crow: null,
      banner: null, bannerUntil: 0,
      phase: 'title', // title | play | dayEnd | market | seasonEnd | paused
      perfectDays: 0, combo: 0, harvestedTotal: 0,
      harvestLog: {}, // crop key -> count, for the final harvest table
      dayLog: [],     // {day, earned} per day, for the final screen
      wiltedToday: 0, wateredToday: 0,
      elapsed: 0,
    };
  }

  function basePrices(rng) {
    var prices = {};
    CROP_ORDER.forEach(function (k) {
      var base = CROPS[k].price;
      prices[k] = Math.max(1, Math.round(base * (0.8 + rng() * 0.5)));
    });
    return prices;
  }

  // Which season is running on a given day: 3 days per season, 12 days total.
  function seasonForDay(day) {
    return Math.min(3, Math.floor((day - 1) / 3));
  }

  function isFullMoon(day) { return day === T.moonDay; }

  function cropPrice(g, key) {
    var p = g.market.prices[key] || CROPS[key].price;
    if (CROPS[key].moon && isFullMoon(g.day)) return p * T.moonMult;
    return p;
  }

  function plant(g, terrace, bed) {
    var b = g.terraces[terrace].beds[bed];
    if (b.crop) return 'taken';
    var key = g.selectedSeed;
    if ((g.seeds[key] || 0) <= 0) return 'noseed';
    g.seeds[key]--;
    b.crop = key; b.growth = 0.05; b.wet = false; b.wilted = false; b.daysPlanted = g.day;
    return 'ok';
  }

  // Watering a bed also trickles downhill: the bed directly below gains moisture.
  function water(g, terrace, bed) {
    var b = g.terraces[terrace].beds[bed];
    if (!b.crop || b.wet) return 'dry';
    if (g.tank < T.waterCost) return 'notank';
    g.tank -= T.waterCost;
    b.wet = true;
    g.wateredToday++;
    if (terrace + 1 < T.terraces) {
      var below = g.terraces[terrace + 1].beds[bed];
      if (below.crop && !below.wet) below.wet = true; // the trickle
    }
    return 'ok';
  }

  function harvest(g, terrace, bed) {
    var b = g.terraces[terrace].beds[bed];
    if (!b.crop || stageOf(b.growth) < 3) return null;
    var key = b.crop;
    var price = cropPrice(g, key);
    g.combo++;
    var mult = 1 + Math.floor(g.combo / T.comboStep);
    var earned = price * mult;
    g.coins += earned;
    g.score += earned;
    g.earnedToday += earned;
    g.basket[key] = (g.basket[key] || 0) + 1;
    g.harvestLog[key] = (g.harvestLog[key] || 0) + 1;
    g.harvestedTotal++;
    g.terraces[terrace].beds[bed] = emptyBed();
    return { crop: key, earned: earned, mult: mult };
  }

  // One day passes: crops grow (wet beds grow; the running season's terrace x2),
  // dry crops on frost nights wilt, the basket sells at market prices.
  function endDay(g) {
    var season = seasonForDay(g.day);
    var frost = (season === 3);
    var sold = 0;
    CROP_ORDER.forEach(function (k) {
      var n = g.basket[k] || 0;
      if (n > 0) { sold += n * (g.market.prices[k] || CROPS[k].price); g.basket[k] = 0; }
    });
    g.coins += sold;
    g.score += sold;
    g.earnedToday += sold;
    var wilted = 0;
    g.terraces.forEach(function (ter, ti) {
      ter.beds.forEach(function (b) {
        if (!b.crop) return;
        if (frost && !b.wet) { b.wilted = true; wilted++; return; }
        if (b.wet) {
          // A crop ripens in about its stated days of watering; the terrace
          // whose season is running grows twice as fast.
          var rate = (1.0 / CROPS[b.crop].days) * (ti === season ? T.seasonBonus : 1);
          b.growth = Math.min(1, b.growth + rate);
          b.wet = false;
        }
      });
    });
    g.wiltedToday = wilted;
    g.dayLog.push({ day: g.day, earned: g.earnedToday });
    var perfect = (wilted === 0 && g.wateredToday > 0);
    if (perfect) {
      g.perfectDays++;
      g.coins += T.perfectDayBonus; g.score += T.perfectDayBonus;
      g.earnedToday += T.perfectDayBonus;
    }
    g.earnedToday = 0; g.wateredToday = 0; g.combo = 0;
    g.market.prices = basePrices(g.rng);
    if (g.rng() < 0.35) g.tank = Math.min(g.tankMax, g.tank + T.rainRefill); // rain
    // Pests: a snail wanders in, a crow eyes the ripest crop.
    g.snail = (g.rng() < 0.5) ? { terrace: Math.floor(g.rng() * 4), bed: Math.floor(g.rng() * 3) } : null;
    g.crow = null;
    g.terraces.forEach(function (ter, ti) {
      ter.beds.forEach(function (b, bi) {
        if (b.crop && stageOf(b.growth) === 3 && g.rng() < 0.25) g.crow = { terrace: ti, bed: bi };
      });
    });
    if (g.day >= T.daysTotal) {
      g.phase = 'seasonEnd';
      g.best = Math.max(g.best, g.score);
    } else {
      g.day++;
      g.seasonIndex = seasonForDay(g.day);
      g.timer = T.daySeconds;
      g.phase = (g.day % 3 === 0) ? 'market' : 'play';
      if (g.phase === 'market') g.market.open = true;
    }
    return { sold: sold, wilted: wilted, perfect: perfect };
  }

  function squashSnail(g) {
    if (!g.snail) return false;
    var s = g.snail;
    if (g.mara.terrace === s.terrace && g.mara.bed === s.bed) {
      g.snail = null; g.coins += 2; g.score += 2;
      return true;
    }
    return false;
  }

  function scareCrow(g) {
    if (!g.crow) return false;
    var c = g.crow;
    if (Math.abs(g.mara.terrace - c.terrace) + Math.abs(g.mara.bed - c.bed) <= 1) {
      g.crow = null;
      return true;
    }
    return false;
  }

  function buySeed(g, key) {
    var price = T.seedPrices[key];
    if (g.coins < price) return 'poor';
    g.coins -= price;
    g.seeds[key] = (g.seeds[key] || 0) + 1;
    return 'ok';
  }

  function setBanner(g, text, seconds) {
    g.banner = text;
    g.bannerUntil = g.elapsed + (seconds || 2.5);
  }

  // A scripted state for a screenshot scene: plant exact crops at exact stages.
  // Still the game's own state, rendered by the game's own renderer.
  function stageGarden(g, spec) {
    // spec: {day, seasonIndex, timer, coins, score, tank, mara:{terrace,bed,watering},
    //        beds:[{t,b,crop,growth,wet}], seeds, basket, banner, phase, marketOpen}
    if (spec.day) g.day = spec.day;
    g.seasonIndex = (spec.seasonIndex != null) ? spec.seasonIndex : seasonForDay(g.day);
    if (spec.timer != null) g.timer = spec.timer;
    if (spec.coins != null) g.coins = spec.coins;
    if (spec.score != null) g.score = spec.score;
    if (spec.tank != null) g.tank = spec.tank;
    if (spec.seeds) g.seeds = spec.seeds;
    if (spec.basket) g.basket = spec.basket;
    if (spec.mara) { g.mara.terrace = spec.mara.terrace; g.mara.bed = spec.mara.bed;
      g.mara.watering = !!spec.mara.watering; }
    if (spec.beds) spec.beds.forEach(function (s) {
      var b = g.terraces[s.t].beds[s.b];
      b.crop = s.crop; b.growth = s.growth; b.wet = !!s.wet; b.wilted = !!s.wilted;
    });
    if (spec.snail) g.snail = spec.snail;
    if (spec.crow) g.crow = spec.crow;
    if (spec.banner) setBanner(g, spec.banner, 99);
    if (spec.phase) g.phase = spec.phase;
    if (spec.marketOpen) { g.market.open = true; }
    if (spec.earnedToday != null) g.earnedToday = spec.earnedToday;
    if (spec.harvestLog) {
      g.harvestLog = spec.harvestLog;
      g.harvestedTotal = Object.keys(spec.harvestLog).reduce(function (s, k) { return s + spec.harvestLog[k]; }, 0);
    }
    if (spec.best != null) g.best = spec.best;
    if (spec.perfectDays != null) g.perfectDays = spec.perfectDays;
    if (spec.dayLog) g.dayLog = spec.dayLog;
    return g;
  }

  global.HILLHOLD = global.HILLHOLD || {};
  global.HILLHOLD.stageOf = stageOf;
  global.HILLHOLD.STAGE_NAMES = STAGE_NAMES;
  global.HILLHOLD.newGarden = newGarden;
  global.HILLHOLD.seasonForDay = seasonForDay;
  global.HILLHOLD.isFullMoon = isFullMoon;
  global.HILLHOLD.cropPrice = cropPrice;
  global.HILLHOLD.plant = plant;
  global.HILLHOLD.water = water;
  global.HILLHOLD.harvest = harvest;
  global.HILLHOLD.endDay = endDay;
  global.HILLHOLD.squashSnail = squashSnail;
  global.HILLHOLD.scareCrow = scareCrow;
  global.HILLHOLD.buySeed = buySeed;
  global.HILLHOLD.setBanner = setBanner;
  global.HILLHOLD.stageGarden = stageGarden;
})(typeof window !== 'undefined' ? window : globalThis);
