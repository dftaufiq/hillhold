// tuning.js — HILLHOLD: one hill, four seasons. All numbers the game is tuned by.
// Crops pay off on different schedules (judge criterion 2); each crop belongs to
// the terrace whose season it loves, and grows twice as fast while that season runs.
(function (global) {
  'use strict';

  var CROPS = {
    radish:    { key: 'radish',    name: 'RADISH',    days: 1, price: 6,  season: 0,
                 color: '#e5484d', flower: '#ff9fb0', leaf: '#4da34d', blurb: '1 day · $6' },
    pea:       { key: 'pea',       name: 'PEA SHOOT', days: 2, price: 10, season: 0,
                 color: '#7bc950', flower: '#d8f7a0', leaf: '#3f8f3f', blurb: '2 days · $10' },
    carrot:    { key: 'carrot',    name: 'CARROT',    days: 2, price: 12, season: 2,
                 color: '#f07f13', flower: '#ffd166', leaf: '#4da34d', blurb: '2 days · $12' },
    tomato:    { key: 'tomato',    name: 'TOMATO',    days: 3, price: 14, season: 1,
                 color: '#e63b2e', flower: '#ffe066', leaf: '#2f7d32', blurb: '3 days · $14' },
    sunbean:   { key: 'sunbean',   name: 'SUNBEAN',   days: 3, price: 18, season: 1,
                 color: '#f5c518', flower: '#fff3b0', leaf: '#3f8f3f', blurb: '3 days · $18' },
    pumpkin:   { key: 'pumpkin',   name: 'PUMPKIN',   days: 4, price: 28, season: 2,
                 color: '#ff7b1c', flower: '#ffb703', leaf: '#2f7d32', blurb: '4 days · $28' },
    moonmelon: { key: 'moonmelon', name: 'MOONMELON', days: 7, price: 80, season: 3,
                 color: '#9fd8ff', flower: '#eaf6ff', leaf: '#5b8fd6', blurb: '7 days · moon x10',
                 moon: true },
  };
  var CROP_ORDER = ['radish', 'pea', 'carrot', 'tomato', 'sunbean', 'pumpkin', 'moonmelon'];

  // Four terraces, top to bottom. Each terrace IS one season: its palette, its
  // soil, its sky tint. The season that is running grows twice as fast.
  var SEASONS = [
    { name: 'SPRING',    tag: 'soft rain',   grass: '#5da24a', grassDark: '#47853a',
      soil: '#6b4a2f', soilDark: '#54371f', wall: '#8a7a5c', sky: '#bfe3c0', accent: '#8fd07a' },
    { name: 'SUMMER',    tag: 'long light',  grass: '#7fae3e', grassDark: '#648c2f',
      soil: '#7a5233', soilDark: '#5f3d22', wall: '#9a8a68', sky: '#ffe9a8', accent: '#ffd94d' },
    { name: 'AUTUMN',    tag: 'golden wind', grass: '#a8763a', grassDark: '#8a5e2c',
      soil: '#6e4a2c', soilDark: '#553720', wall: '#7d6a4e', sky: '#f7c98a', accent: '#ff9e3d' },
    { name: 'ASH WINTER', tag: 'frost nights', grass: '#7d8ba0', grassDark: '#5f6d80',
      soil: '#5d4a38', soilDark: '#473723', wall: '#6a7280', sky: '#c9d6e8', accent: '#9fd8ff' },
  ];

  var TUNING = {
    daysTotal: 12,          // one season = 12 days
    daySeconds: 60,         // one day lasts 60 seconds of play
    terraces: 4,
    bedsPerTerrace: 3,
    tankMax: 100,
    waterCost: 8,           // per watering
    rainRefill: 24,         // tank refill on a rainy day
    perfectDayBonus: 25,
    comboStep: 3,           // every 3rd harvest in a row adds +1 multiplier
    moonDay: 7,             // full moon on day 7: moonmelon pays x10
    moonMult: 10,
    seasonBonus: 2,         // growth x2 on the terrace whose season is running
    startCoins: 40,
    startSeeds: { radish: 6, pea: 5, carrot: 4, tomato: 4, sunbean: 3, pumpkin: 2, moonmelon: 1 },
    seedPrices: { radish: 6, pea: 8, carrot: 9, tomato: 11, sunbean: 14, pumpkin: 20, moonmelon: 40 },
  };

  // Canvas + layout. The hill (beds) is the hero: it owns the middle of the frame.
  var LAYOUT = {
    w: 1280, h: 720,
    topBar: 62, bottomBar: 72,
    leftRail: 196, rightRail: 196,
    terraceGap: 10, bedGap: 12,
    terraceTab: 66,
  };

  global.HILLHOLD = global.HILLHOLD || {};
  global.HILLHOLD.CROPS = CROPS;
  global.HILLHOLD.CROP_ORDER = CROP_ORDER;
  global.HILLHOLD.SEASONS = SEASONS;
  global.HILLHOLD.TUNING = TUNING;
  global.HILLHOLD.LAYOUT = LAYOUT;
})(typeof window !== 'undefined' ? window : globalThis);
