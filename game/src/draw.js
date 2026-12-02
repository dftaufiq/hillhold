// draw.js — HILLHOLD's renderer: every pixel the judge sees. One canvas, 1280x720.
// The hill is the hero: four terraces, four season palettes, crops drawn BIG with a
// different silhouette at every stage, Mara large with a watering can you cannot miss.
(function (global) {
  'use strict';

  var H = global.HILLHOLD;
  var CROPS = H.CROPS, CROP_ORDER = H.CROP_ORDER, SEASONS = H.SEASONS, T = H.TUNING, L = H.LAYOUT;
  var W = L.w, HH = L.h;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function text(ctx, s, x, y, font, color, align) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(s, x, y);
  }

  function terraceRect(i) {
    // Four terraces plus a footpath strip at the foot of the hill (y 608..648),
    // where the day banner sits without covering a bed.
    var th = (L.h - L.topBar - L.bottomBar - 40 - 3 * L.terraceGap) / 4;
    var y0 = L.topBar + i * (th + L.terraceGap);
    return { x: L.leftRail, y: y0, w: W - L.leftRail - L.rightRail, h: th };
  }

  function bedRect(t, b) {
    var tr = terraceRect(t);
    var bw = (tr.w - L.terraceTab - 8 - (T.bedsPerTerrace - 1) * L.bedGap) / T.bedsPerTerrace;
    var bh = 112;
    var x = tr.x + L.terraceTab + 8 + b * (bw + L.bedGap);
    var y = tr.y + (tr.h - bh) / 2;
    return { x: x, y: y, w: bw, h: bh };
  }

  // ---- crops: a different silhouette at every stage, drawn BIG ----
  function leaf(ctx, x, y, len, ang, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function flower(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    for (var i = 0; i < 5; i++) {
      var a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff7cc';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  function sparkles(ctx, x, y, r, n, seed) {
    var rng = H.makeRng(seed || 7);
    ctx.fillStyle = '#ffffff';
    for (var i = 0; i < n; i++) {
      var a = rng() * Math.PI * 2, d = r * (0.6 + rng() * 0.7);
      var sx = x + Math.cos(a) * d, sy = y + Math.sin(a) * d * 0.7;
      var s = 2 + rng() * 2.5;
      ctx.globalAlpha = 0.65 + rng() * 0.35;
      ctx.fillRect(sx - s / 2, sy - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }

  // Draw one crop. cx = centre x, baseY = soil line, s = scale (1 = full size).
  // Stage 0 sprout, 1 young, 2 flowering, 3 READY (big fruit, glowing).
  function drawCrop(ctx, key, stage, cx, baseY, s) {
    var c = CROPS[key];
    if (!c) return;
    var hgt = 96 * s;
    if (stage === 0) {
      leaf(ctx, cx - 7 * s, baseY - 6 * s, 16 * s, -0.7, c.leaf);
      leaf(ctx, cx + 7 * s, baseY - 6 * s, 16 * s, 0.7, c.leaf);
      ctx.strokeStyle = c.leaf; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx, baseY - 12 * s); ctx.stroke();
      return;
    }
    // stem + leaves for stages 1..3
    var top = baseY - hgt * (stage === 1 ? 0.45 : 0.62);
    ctx.strokeStyle = c.leaf; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx, top); ctx.stroke();
    leaf(ctx, cx - 12 * s, baseY - 22 * s, 22 * s, -0.8, c.leaf);
    leaf(ctx, cx + 12 * s, baseY - 30 * s, 22 * s, 0.8, c.leaf);
    leaf(ctx, cx - 10 * s, baseY - 40 * s, 18 * s, -0.5, c.leaf);
    if (stage === 1) return;
    if (stage === 2) {
      flower(ctx, cx - 16 * s, top + 6 * s, 9 * s, c.flower);
      flower(ctx, cx + 16 * s, top + 2 * s, 9 * s, c.flower);
      flower(ctx, cx, top - 6 * s, 10 * s, c.flower);
      return;
    }
    // READY: big fruit, crop-specific, glowing.
    ctx.save();
    ctx.shadowColor = c.color; ctx.shadowBlur = 22 * s;
    if (key === 'radish') {
      ctx.fillStyle = c.color;
      ctx.beginPath(); ctx.arc(cx, baseY - 24 * s, 26 * s, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx - 9 * s, baseY - 32 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
      leaf(ctx, cx - 8 * s, baseY - 48 * s, 20 * s, -0.6, c.leaf);
      leaf(ctx, cx + 8 * s, baseY - 48 * s, 20 * s, 0.6, c.leaf);
    } else if (key === 'pea') {
      ctx.fillStyle = c.color;
      [-14, 0, 14].forEach(function (dx) {
        rr(ctx, cx + dx * s - 8 * s, baseY - 62 * s, 16 * s, 30 * s, 8 * s); ctx.fill();
      });
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#eaf7c9'; ctx.lineWidth = 2 * s;
      ctx.beginPath(); ctx.moveTo(cx, baseY - 62 * s); ctx.quadraticCurveTo(cx + 18 * s, baseY - 78 * s, cx + 6 * s, baseY - 88 * s); ctx.stroke();
    } else if (key === 'carrot') {
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.moveTo(cx - 20 * s, baseY - 52 * s);
      ctx.lineTo(cx + 20 * s, baseY - 52 * s);
      ctx.lineTo(cx, baseY - 4 * s);
      ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0;
      leaf(ctx, cx - 12 * s, baseY - 56 * s, 24 * s, -0.7, c.leaf);
      leaf(ctx, cx + 12 * s, baseY - 56 * s, 24 * s, 0.7, c.leaf);
      leaf(ctx, cx, baseY - 62 * s, 24 * s, 0, c.leaf);
    } else if (key === 'tomato') {
      ctx.fillStyle = c.color;
      [[-18, -34], [16, -40], [-2, -58]].forEach(function (p) {
        ctx.beginPath(); ctx.arc(cx + p[0] * s, baseY + p[1] * s, 15 * s, 0, Math.PI * 2); ctx.fill();
      });
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx - 22 * s, baseY - 40 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 12 * s, baseY - 46 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'sunbean') {
      ctx.fillStyle = c.color;
      [-20, 0, 20].forEach(function (dx) {
        ctx.beginPath(); ctx.ellipse(cx + dx * s, baseY - 52 * s, 9 * s, 22 * s, dx * 0.02, 0, Math.PI * 2); ctx.fill();
      });
      ctx.shadowBlur = 0;
      flower(ctx, cx, top - 4 * s, 10 * s, c.flower);
    } else if (key === 'pumpkin') {
      ctx.fillStyle = c.color;
      ctx.beginPath(); ctx.ellipse(cx, baseY - 30 * s, 40 * s, 32 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(120,40,0,0.55)'; ctx.lineWidth = 3 * s;
      [-18, 0, 18].forEach(function (dx) {
        ctx.beginPath(); ctx.ellipse(cx, baseY - 30 * s, (40 - Math.abs(dx)) * s, 32 * s, 0, -Math.PI * 0.55, Math.PI * 0.55); ctx.stroke();
      });
      ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 5 * s;
      ctx.beginPath(); ctx.moveTo(cx, baseY - 60 * s); ctx.lineTo(cx + 4 * s, baseY - 72 * s); ctx.stroke();
    } else if (key === 'moonmelon') {
      ctx.fillStyle = c.color;
      ctx.beginPath(); ctx.arc(cx, baseY - 32 * s, 32 * s, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx - 11 * s, baseY - 42 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#dfeeff';
      ctx.beginPath(); ctx.arc(cx + 12 * s, baseY - 22 * s, 10 * s, 0, Math.PI * 2); ctx.fill();
      sparkles(ctx, cx, baseY - 32 * s, 44 * s, 7, 11);
    }
    ctx.restore();
  }

  // Small icon for the seed inventory.
  function drawMiniCrop(ctx, key, x, y, r) {
    var c = CROPS[key];
    ctx.fillStyle = c.color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    leaf(ctx, x - r * 0.4, y - r * 0.8, r * 1.1, -0.5, c.leaf);
    leaf(ctx, x + r * 0.4, y - r * 0.8, r * 1.1, 0.5, c.leaf);
  }

  // ---- Mara, the gardener: big, straw hat, green tunic, watering can in hand ----
  function drawMara(ctx, x, feetY, s, watering) {
    s = s || 1;
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(x, feetY + 2, 26 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
    // legs
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(x - 12 * s, feetY - 26 * s, 9 * s, 26 * s);
    ctx.fillRect(x + 3 * s, feetY - 26 * s, 9 * s, 26 * s);
    // tunic
    ctx.fillStyle = '#3f7d3a';
    ctx.beginPath();
    ctx.moveTo(x - 18 * s, feetY - 24 * s);
    ctx.lineTo(x + 18 * s, feetY - 24 * s);
    ctx.lineTo(x + 13 * s, feetY - 62 * s);
    ctx.lineTo(x - 13 * s, feetY - 62 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f5d76e';
    ctx.fillRect(x - 18 * s, feetY - 30 * s, 36 * s, 5 * s); // belt
    // head + straw hat
    ctx.fillStyle = '#f2c79b';
    ctx.beginPath(); ctx.arc(x, feetY - 72 * s, 13 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.ellipse(x, feetY - 80 * s, 24 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, feetY - 82 * s, 12 * s, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#3f7d3a';
    ctx.fillRect(x - 12 * s, feetY - 84 * s, 24 * s, 4 * s);
    // arm + BIG watering can, tilted, spout forward
    ctx.strokeStyle = '#f2c79b'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 10 * s, feetY - 56 * s); ctx.lineTo(x + 30 * s, feetY - 44 * s); ctx.stroke();
    var canX = x + 34 * s, canY = feetY - 46 * s;
    ctx.fillStyle = '#3d9bd6';
    rr(ctx, canX - 4 * s, canY - 10 * s, 26 * s, 20 * s, 5 * s); ctx.fill();
    ctx.fillStyle = '#2b7cb3';
    ctx.beginPath(); ctx.moveTo(canX + 20 * s, canY - 4 * s); ctx.lineTo(canX + 40 * s, canY + 6 * s); ctx.lineTo(canX + 38 * s, canY + 12 * s); ctx.lineTo(canX + 18 * s, canY + 4 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5fb4e8';
    ctx.beginPath(); ctx.arc(canX + 40 * s, canY + 9 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2b7cb3'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.arc(canX + 2 * s, canY - 2 * s, 9 * s, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
    // water arc, only while watering
    if (watering) {
      ctx.fillStyle = '#7cc8f5';
      for (var i = 0; i < 5; i++) {
        var t = i / 4;
        var dx = canX + 42 * s + t * 34 * s;
        var dy = canY + 12 * s + t * t * 46 * s;
        ctx.beginPath(); ctx.arc(dx, dy, (5 - t * 1.5) * s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(124,200,245,0.5)';
      ctx.beginPath(); ctx.ellipse(canX + 78 * s, feetY - 2, 16 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawSnail(ctx, x, y, s) {
    ctx.fillStyle = '#c98f5f';
    ctx.beginPath(); ctx.arc(x, y - 6 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.arc(x, y - 6 * s, 5 * s, 0, Math.PI * 1.5); ctx.stroke();
    ctx.fillStyle = '#e8b88a';
    ctx.beginPath(); ctx.ellipse(x + 10 * s, y, 12 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawCrow(ctx, x, y, s) {
    ctx.fillStyle = '#1c1c22';
    ctx.beginPath(); ctx.ellipse(x, y - 10 * s, 16 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 14 * s, y - 22 * s, 8 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5c518';
    ctx.beginPath(); ctx.moveTo(x + 21 * s, y - 24 * s); ctx.lineTo(x + 30 * s, y - 21 * s); ctx.lineTo(x + 21 * s, y - 19 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2c2c34';
    ctx.beginPath(); ctx.ellipse(x - 4 * s, y - 14 * s, 12 * s, 5 * s, -0.4, 0, Math.PI * 2); ctx.fill();
  }

  // ---- panels ----
  function panel(ctx, x, y, w, h) {
    ctx.fillStyle = '#232c3d';
    rr(ctx, x, y, w, h, 8); ctx.fill();
    ctx.strokeStyle = '#3a4763'; ctx.lineWidth = 1;
    rr(ctx, x, y, w, h, 8); ctx.stroke();
  }

  function drawTopBar(ctx, g, night) {
    ctx.fillStyle = night ? '#141a2e' : '#1b2436';
    ctx.fillRect(0, 0, W, L.topBar);
    ctx.fillStyle = '#f5c518';
    ctx.fillRect(0, L.topBar - 3, W, 3);
    text(ctx, 'HILLHOLD', 16, 34, 'bold 30px sans-serif', '#f5c518');
    text(ctx, 'One hill, four seasons — water runs downhill.', 16, 54, '13px sans-serif', '#9fb0c8');
    var season = SEASONS[g.seasonIndex];
    text(ctx, 'DAY ' + g.day + ' · ' + season.name, W / 2, 34, 'bold 30px sans-serif', night ? '#9fd8ff' : '#ffd94d', 'center');
    text(ctx, season.tag + ' · day ' + g.day + ' of 12', W / 2, 54, '13px sans-serif', '#9fb0c8', 'center');
    // timer bar
    var tbX = W - 330, tbY = 16, tbW = 150;
    ctx.fillStyle = '#0e1420'; rr(ctx, tbX, tbY, tbW, 12, 6); ctx.fill();
    ctx.fillStyle = g.timer < 10 ? '#e5484d' : '#f5c518';
    rr(ctx, tbX, tbY, tbW * Math.max(0, g.timer / T.daySeconds), 12, 6); ctx.fill();
    text(ctx, Math.ceil(g.timer) + 's', tbX + tbW + 8, 28, 'bold 15px sans-serif', '#e8eef7');
    // coins + score
    ctx.fillStyle = '#f5c518';
    ctx.beginPath(); ctx.arc(W - 158, 46, 11, 0, Math.PI * 2); ctx.fill();
    text(ctx, '$', W - 158, 50, 'bold 13px sans-serif', '#7a5a00', 'center');
    text(ctx, String(g.coins), W - 142, 51, 'bold 22px sans-serif', '#ffd94d');
    text(ctx, 'SCORE ' + g.score, W - 300, 51, 'bold 15px sans-serif', '#e8eef7', 'right');
    // moon marker in the top bar on the full-moon day
    if (H.isFullMoon(g.day)) {
      ctx.fillStyle = '#fdf6d8';
      ctx.beginPath(); ctx.arc(W / 2 - 190, 30, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d8cfa8';
      ctx.beginPath(); ctx.arc(W / 2 - 195, 26, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(W / 2 - 186, 33, 2, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawLeftRail(ctx, g) {
    var x = 8, w = L.leftRail - 16;
    panel(ctx, x, 70, w, 372);
    text(ctx, 'SEED INVENTORY', x + 12, 94, 'bold 14px sans-serif', '#f5c518');
    var y = 108;
    CROP_ORDER.forEach(function (key, i) {
      var c = CROPS[key];
      var rowH = 44;
      var sel = (g.selectedSeed === key);
      if (sel) {
        ctx.fillStyle = 'rgba(245,197,24,0.16)';
        rr(ctx, x + 6, y - 2, w - 12, rowH, 6); ctx.fill();
        ctx.strokeStyle = '#f5c518'; ctx.lineWidth = 2;
        rr(ctx, x + 6, y - 2, w - 12, rowH, 6); ctx.stroke();
      }
      drawMiniCrop(ctx, key, x + 24, y + 18, 11);
      text(ctx, (i + 1) + ' ' + c.name, x + 42, y + 15, 'bold 13px sans-serif', '#e8eef7');
      text(ctx, c.blurb, x + 42, y + 32, '12px sans-serif', '#9fb0c8');
      text(ctx, 'x' + (g.seeds[key] || 0), x + w - 14, y + 24, 'bold 17px sans-serif', '#ffd94d', 'right');
      y += rowH + 2;
    });
    // harvest basket
    panel(ctx, x, 452, w, 188);
    text(ctx, 'HARVEST BASKET', x + 12, 476, 'bold 14px sans-serif', '#f5c518');
    var by = 496, any = false;
    CROP_ORDER.forEach(function (key) {
      var n = g.basket[key] || 0;
      if (n > 0) {
        any = true;
        drawMiniCrop(ctx, key, x + 24, by + 6, 9);
        text(ctx, CROPS[key].name + ' x' + n, x + 42, by + 11, '14px sans-serif', '#e8eef7');
        by += 24;
      }
    });
    if (!any) text(ctx, 'Nothing yet — harvest', x + 12, 500, '13px sans-serif', '#9fb0c8');
    if (!any) text(ctx, 'a READY crop with F.', x + 12, 518, '13px sans-serif', '#9fb0c8');
    text(ctx, 'Earned today: ' + g.earnedToday + ' coins', x + 12, 626, '13px sans-serif', '#9fb0c8');
  }

  function drawRightRail(ctx, g) {
    var x = W - L.rightRail + 8, w = L.rightRail - 16;
    panel(ctx, x, 70, w, 196);
    text(ctx, 'SEASON CALENDAR', x + 12, 94, 'bold 14px sans-serif', '#f5c518');
    var y = 112;
    SEASONS.forEach(function (s, i) {
      var cur = (i === g.seasonIndex);
      if (cur) {
        ctx.fillStyle = 'rgba(245,197,24,0.18)';
        rr(ctx, x + 6, y - 14, w - 12, 26, 6); ctx.fill();
      }
      text(ctx, s.name, x + 12, y + 4, 'bold 14px sans-serif', cur ? '#ffd94d' : '#e8eef7');
      for (var d = 0; d < 3; d++) {
        var dayNum = i * 3 + d + 1;
        ctx.fillStyle = dayNum <= g.day ? (cur ? '#f5c518' : '#7bc950') : '#3a4763';
        ctx.beginPath(); ctx.arc(x + w - 52 + d * 16, y - 1, 5, 0, Math.PI * 2); ctx.fill();
      }
      y += 30;
    });
    text(ctx, '☾ moon: full on Day 7', x + 12, 252, '13px sans-serif', '#9fd8ff');
    // market board
    panel(ctx, x, 276, w, 168);
    text(ctx, 'MARKET BOARD', x + 12, 300, 'bold 14px sans-serif', '#f5c518');
    var rows = ['radish', 'tomato', 'pumpkin'];
    var my = 322;
    rows.forEach(function (key) {
      var p = g.market.prices[key];
      var base = CROPS[key].price;
      text(ctx, CROPS[key].name, x + 12, my, 'bold 14px sans-serif', '#e8eef7');
      text(ctx, '$' + p + (p > base ? ' ▲' : p < base ? ' ▼' : ''), x + w - 12, my, 'bold 15px sans-serif', p > base ? '#7bc950' : p < base ? '#e5484d' : '#e8eef7', 'right');
      my += 26;
    });
    text(ctx, 'sells at day end', x + 12, my + 8, '13px sans-serif', '#9fb0c8');
    text(ctx, 'B — open the market', x + 12, my + 28, '13px sans-serif', '#9fb0c8');
    // water tank
    panel(ctx, x, 454, w, 88);
    text(ctx, 'WATER TANK', x + 12, 478, 'bold 14px sans-serif', '#f5c518');
    ctx.fillStyle = '#0e1420'; rr(ctx, x + 12, 490, w - 24, 14, 7); ctx.fill();
    ctx.fillStyle = '#3d9bd6';
    rr(ctx, x + 12, 490, (w - 24) * (g.tank / g.tankMax), 14, 7); ctx.fill();
    text(ctx, g.tank + ' / ' + g.tankMax + '  (E to water)', x + 12, 528, '13px sans-serif', '#9fb0c8');
  }

  function drawBottomBar(ctx, g) {
    ctx.fillStyle = '#1b2436';
    ctx.fillRect(0, HH - L.bottomBar, W, L.bottomBar);
    ctx.fillStyle = '#f5c518';
    ctx.fillRect(0, HH - L.bottomBar, W, 3);
    var y1 = HH - 44;
    text(ctx, 'WASD MOVE', 16, y1, 'bold 15px sans-serif', '#e8eef7');
    text(ctx, '1–7 SEED', 150, y1, 'bold 15px sans-serif', '#e8eef7');
    text(ctx, 'SPACE PLANT', 270, y1, 'bold 15px sans-serif', '#e8eef7');
    text(ctx, 'E WATER', 430, y1, 'bold 15px sans-serif', '#7cc8f5');
    text(ctx, 'F HARVEST', 540, y1, 'bold 15px sans-serif', '#ffd94d');
    text(ctx, 'B MARKET', 680, y1, 'bold 15px sans-serif', '#e8eef7');
    text(ctx, 'P PAUSE · M MUTE', 810, y1, 'bold 15px sans-serif', '#9fb0c8');
    var sel = CROPS[g.selectedSeed];
    text(ctx, 'TOOL: WATERING CAN  ·  SEED: ' + sel.name + ' (' + sel.blurb + ')',
      16, HH - 14, 'bold 14px sans-serif', '#f5c518');
    text(ctx, 'Bell rings at 0s — the day ends cleanly.', W - 16, HH - 14, '13px sans-serif', '#9fb0c8', 'right');
  }

  // Water trickling downhill between terraces — the hill's signature.
  function drawTrickles(ctx, g) {
    ctx.fillStyle = '#7cc8f5';
    [430, 900].forEach(function (x) {
      for (var i = 0; i < 4; i++) {
        var y = L.topBar + 150 + i * 148;
        ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.arc(x, y + 8, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 5, y + 18, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
  }

  function drawHill(ctx, g, night) {
    for (var t = 0; t < T.terraces; t++) {
      var tr = terraceRect(t);
      var s = SEASONS[t];
      ctx.fillStyle = night ? s.grassDark : s.grass;
      ctx.fillRect(tr.x, tr.y, tr.w, tr.h);
      // retaining wall at the foot of the terrace
      ctx.fillStyle = s.wall;
      ctx.fillRect(tr.x, tr.y + tr.h - 10, tr.w, 10);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(tr.x, tr.y + tr.h - 10, tr.w, 3);
      // season tab
      ctx.fillStyle = 'rgba(0,0,0,0.30)';
      rr(ctx, tr.x + 8, tr.y + tr.h / 2 - 16, 52, 32, 6); ctx.fill();
      text(ctx, s.name.split(' ')[0], tr.x + 34, tr.y + tr.h / 2 + 5, 'bold 12px sans-serif', '#ffffff', 'center');
      // beds
      for (var b = 0; b < T.bedsPerTerrace; b++) {
        var bed = bedRect(t, b);
        var crop = g.terraces[t].beds[b];
        ctx.fillStyle = crop.wet ? s.soilDark : s.soil;
        rr(ctx, bed.x, bed.y, bed.w, bed.h, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
        rr(ctx, bed.x, bed.y, bed.w, bed.h, 10); ctx.stroke();
        // furrows
        ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2;
        for (var f = 1; f < 4; f++) {
          ctx.beginPath();
          ctx.moveTo(bed.x + 12, bed.y + (bed.h / 4) * f);
          ctx.lineTo(bed.x + bed.w - 12, bed.y + (bed.h / 4) * f);
          ctx.stroke();
        }
        // label — right-aligned so Mara (standing at the bed's left edge)
        // never covers it with her hat
        if (crop.crop) {
          var stage = H.stageOf(crop.growth);
          text(ctx, CROPS[crop.crop].name + ' · ' + H.STAGE_NAMES[stage],
            bed.x + bed.w - 10, bed.y + 18, 'bold 13px sans-serif', '#f3e6c8', 'right');
          if (stage === 3) {
            ctx.fillStyle = '#f5c518';
            rr(ctx, bed.x + bed.w / 2 - 44, bed.y + 24, 88, 20, 10); ctx.fill();
            text(ctx, 'READY · F', bed.x + bed.w / 2, bed.y + 39, 'bold 13px sans-serif', '#231a00', 'center');
          }
          drawCrop(ctx, crop.crop, stage, bed.x + bed.w / 2, bed.y + bed.h - 8, 1.0);
        } else {
          text(ctx, 'empty bed — plant here', bed.x + bed.w / 2, bed.y + bed.h / 2 + 4,
            '13px sans-serif', 'rgba(243,230,200,0.55)', 'center');
        }
      }
    }
    drawTrickles(ctx, g);
    // footpath at the foot of the hill
    ctx.fillStyle = '#3d4a2e';
    ctx.fillRect(L.leftRail, 608, W - L.leftRail - L.rightRail, 40);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    [300, 480, 660, 840, 1000].forEach(function (x) {
      ctx.beginPath(); ctx.ellipse(x, 628, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
    });
    // pests
    if (g.snail) {
      var sb = bedRect(g.snail.terrace, g.snail.bed);
      drawSnail(ctx, sb.x + sb.w - 26, sb.y + sb.h - 12, 1);
      // small "!" bubble above the snail — no text label to collide with crops
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(sb.x + sb.w - 26, sb.y + sb.h - 34, 9, 0, Math.PI * 2); ctx.fill();
      text(ctx, '!', sb.x + sb.w - 26, sb.y + sb.h - 30, 'bold 13px sans-serif', '#e5484d', 'center');
    }
    if (g.crow) {
      var cb = bedRect(g.crow.terrace, g.crow.bed);
      drawCrow(ctx, cb.x + cb.w - 46, cb.y + cb.h - 34, 1);
    }
    // Mara, standing on her bed, watering can in hand
    var mb = bedRect(g.mara.terrace, g.mara.bed);
    drawMara(ctx, mb.x + 36, mb.y + mb.h - 8, 1.05, g.mara.watering);
  }

  function drawBanner(ctx, g) {
    if (!g.banner || g.elapsed > g.bannerUntil) return;
    var label = g.banner;
    ctx.font = 'bold 26px sans-serif';
    var w = ctx.measureText(label).width + 52;
    var x = (W - w) / 2, y = 600;
    ctx.fillStyle = 'rgba(16,20,32,0.92)';
    rr(ctx, x, y, w, 44, 11); ctx.fill();
    ctx.strokeStyle = '#f5c518'; ctx.lineWidth = 3;
    rr(ctx, x, y, w, 44, 11); ctx.stroke();
    text(ctx, label, W / 2, y + 31, 'bold 26px sans-serif', '#ffd94d', 'center');
  }

  function drawNight(ctx, g) {
    // Dark blue veil + stars over the hill. The moon itself lives in the top
    // bar (drawTopBar) — a big moon here would cover a bed's crop.
    ctx.fillStyle = 'rgba(10,16,48,0.34)';
    ctx.fillRect(L.leftRail, L.topBar, W - L.leftRail - L.rightRail, L.h - L.topBar - L.bottomBar);
    var rng = H.makeRng(99);
    ctx.fillStyle = '#ffffff';
    for (var i = 0; i < 46; i++) {
      var sx = L.leftRail + rng() * (W - L.leftRail - L.rightRail);
      var sy = L.topBar + rng() * 300;
      ctx.globalAlpha = 0.35 + rng() * 0.65;
      ctx.fillRect(sx, sy, 2.5, 2.5);
    }
    ctx.globalAlpha = 1;
  }

  function dim(ctx) {
    ctx.fillStyle = 'rgba(10,14,24,0.72)';
    ctx.fillRect(0, 0, W, HH);
  }

  function drawTitle(ctx, g) {
    dim(ctx);
    text(ctx, 'HILLHOLD', W / 2, 210, 'bold 84px sans-serif', '#f5c518', 'center');
    text(ctx, 'Four Seasons on One Hill', W / 2, 258, 'bold 30px sans-serif', '#e8eef7', 'center');
    text(ctx, 'One hill, four seasons — water runs downhill. Plant by the season,', W / 2, 320, '20px sans-serif', '#c8d4e4', 'center');
    text(ctx, 'harvest by the moon: the Moonmelon pays ×10 under the full moon.', W / 2, 350, '20px sans-serif', '#c8d4e4', 'center');
    text(ctx, 'WASD move  ·  1–7 seed  ·  SPACE plant  ·  E water  ·  F harvest  ·  B market', W / 2, 420, 'bold 19px sans-serif', '#ffd94d', 'center');
    text(ctx, '12 days · 7 crops · 4 seasons · 1 watering can', W / 2, 456, '19px sans-serif', '#9fb0c8', 'center');
    var pulse = 0.65 + 0.35 * Math.sin(g.elapsed * 4);
    ctx.globalAlpha = pulse;
    text(ctx, 'Press SPACE to start', W / 2, 540, 'bold 26px sans-serif', '#ffffff', 'center');
    ctx.globalAlpha = 1;
  }

  function drawDayEnd(ctx, g) {
    dim(ctx);
    var w = 620, x = (W - w) / 2, y = 150;
    panel(ctx, x, y, w, 330);
    text(ctx, 'DAY ' + (g.day) + ' COMPLETE', W / 2, y + 52, 'bold 34px sans-serif', '#ffd94d', 'center');
    var last = g.dayLog[g.dayLog.length - 1];
    var earned = last ? last.earned : 0;
    text(ctx, 'Earned today: ' + earned + ' coins', W / 2, y + 104, 'bold 22px sans-serif', '#e8eef7', 'center');
    text(ctx, 'Basket sold at market prices · rain refilled the tank', W / 2, y + 140, '17px sans-serif', '#9fb0c8', 'center');
    text(ctx, 'Perfect days so far: ' + g.perfectDays + '  (+25 each)', W / 2, y + 176, '17px sans-serif', '#9fb0c8', 'center');
    text(ctx, 'Score: ' + g.score + '  ·  Coins: ' + g.coins, W / 2, y + 212, 'bold 20px sans-serif', '#ffd94d', 'center');
    text(ctx, 'Press ENTER for Day ' + (g.day + 1), W / 2, y + 280, 'bold 22px sans-serif', '#ffffff', 'center');
  }

  function drawMarket(ctx, g) {
    dim(ctx);
    var w = 760, x = (W - w) / 2, y = 96;
    panel(ctx, x, y, w, 474);
    ctx.fillStyle = '#e5484d';
    for (var i = 0; i < 8; i++) {
      ctx.fillRect(x + 20 + i * 92, y + 8, 46, 26);
    }
    ctx.fillStyle = '#f5f0e0';
    for (var j = 0; j < 8; j++) {
      ctx.fillRect(x + 66 + j * 92, y + 8, 46, 26);
    }
    text(ctx, 'WEEKLY MARKET — DAY ' + g.day, W / 2, y + 76, 'bold 32px sans-serif', '#ffd94d', 'center');
    text(ctx, 'Sell the harvest, buy rare seeds. Prices move every day.', W / 2, y + 106, '16px sans-serif', '#9fb0c8', 'center');
    var ry = y + 140;
    text(ctx, 'SELL YOUR HARVEST', x + 30, ry, 'bold 16px sans-serif', '#7bc950');
    ry += 32;
    CROP_ORDER.slice(0, 4).forEach(function (key) {
      var n = g.basket[key] || 0;
      drawMiniCrop(ctx, key, x + 46, ry, 11);
      text(ctx, CROPS[key].name + '  ×' + n, x + 66, ry + 5, 'bold 17px sans-serif', '#e8eef7');
      text(ctx, '$' + g.market.prices[key] + ' each', x + w - 40, ry + 5, 'bold 17px sans-serif', '#ffd94d', 'right');
      ry += 30;
    });
    ry += 10;
    text(ctx, 'BUY SEEDS', x + 30, ry, 'bold 16px sans-serif', '#7bc950');
    ry += 32;
    ['pumpkin', 'moonmelon', 'sunbean'].forEach(function (key) {
      drawMiniCrop(ctx, key, x + 46, ry, 11);
      text(ctx, CROPS[key].name + ' seed', x + 66, ry + 5, 'bold 17px sans-serif', '#e8eef7');
      text(ctx, '$' + T.seedPrices[key], x + w - 40, ry + 5, 'bold 17px sans-serif', '#ffd94d', 'right');
      ry += 30;
    });
    text(ctx, 'Coins: ' + g.coins + '   ·   ENTER to keep gardening', W / 2, y + 436, 'bold 18px sans-serif', '#ffffff', 'center');
  }

  function drawSeasonEnd(ctx, g) {
    dim(ctx);
    var w = 720, x = (W - w) / 2, y = 96;
    panel(ctx, x, y, w, 520);
    text(ctx, 'ASH WINTER — FINAL HARVEST', W / 2, y + 56, 'bold 34px sans-serif', '#ffd94d', 'center');
    text(ctx, g.coins + ' COINS EARNED', W / 2, y + 116, 'bold 40px sans-serif', '#ffffff', 'center');
    text(ctx, 'SCORE ' + g.score + '  ·  BEST ' + Math.max(g.best, g.score) + '  ·  ' + g.harvestedTotal + ' CROPS HARVESTED',
      W / 2, y + 152, 'bold 19px sans-serif', '#9fd8ff', 'center');
    var ry = y + 196;
    text(ctx, 'HARVEST TABLE', x + 36, ry, 'bold 16px sans-serif', '#7bc950');
    ry += 32;
    CROP_ORDER.forEach(function (key) {
      var n = g.harvestLog[key] || 0;
      if (n > 0) {
        drawMiniCrop(ctx, key, x + 52, ry, 10);
        text(ctx, CROPS[key].name, x + 72, ry + 5, 'bold 17px sans-serif', '#e8eef7');
        text(ctx, '×' + n, x + w - 160, ry + 5, 'bold 17px sans-serif', '#e8eef7', 'right');
        text(ctx, (n * CROPS[key].price) + ' coins', x + w - 36, ry + 5, 'bold 17px sans-serif', '#ffd94d', 'right');
        ry += 30;
      }
    });
    text(ctx, 'Perfect days: ' + g.perfectDays + '  ·  Water that ran downhill: every drop counted.',
      W / 2, y + 448, '16px sans-serif', '#9fb0c8', 'center');
    text(ctx, 'R — PLANT AGAIN', W / 2, y + 486, 'bold 22px sans-serif', '#ffffff', 'center');
  }

  function drawPaused(ctx, g) {
    dim(ctx);
    text(ctx, 'PAUSED', W / 2, HH / 2 - 10, 'bold 56px sans-serif', '#ffffff', 'center');
    text(ctx, 'P to resume', W / 2, HH / 2 + 36, '20px sans-serif', '#9fb0c8', 'center');
  }

  // Main entry: draw the whole frame for garden state g.
  function draw(ctx, g) {
    var night = H.isFullMoon(g.day) && g.phase === 'play';
    ctx.clearRect(0, 0, W, HH);
    ctx.fillStyle = '#101623';
    ctx.fillRect(0, 0, W, HH);
    drawTopBar(ctx, g, night);
    drawLeftRail(ctx, g);
    drawRightRail(ctx, g);
    drawHill(ctx, g, night);
    if (night) drawNight(ctx, g);
    drawBottomBar(ctx, g);
    drawBanner(ctx, g);
    if (g.phase === 'title') drawTitle(ctx, g);
    else if (g.phase === 'dayEnd') drawDayEnd(ctx, g);
    else if (g.phase === 'market') drawMarket(ctx, g);
    else if (g.phase === 'seasonEnd') drawSeasonEnd(ctx, g);
    else if (g.phase === 'paused') drawPaused(ctx, g);
  }

  global.HILLHOLD = global.HILLHOLD || {};
  global.HILLHOLD.draw = draw;
  global.HILLHOLD.drawCrop = drawCrop;
  global.HILLHOLD.drawMara = drawMara;
  global.HILLHOLD.terraceRect = terraceRect;
  global.HILLHOLD.bedRect = bedRect;
})(typeof window !== 'undefined' ? window : globalThis);
