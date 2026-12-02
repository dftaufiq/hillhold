// controls.js — keyboard + pointer input. Mara walks the terraces; one key per job.
(function (global) {
  'use strict';

  function makeControls() {
    var keys = {};
    var pressed = [];   // edge-triggered keys, consumed once per frame
    var click = null;   // {x, y} in canvas pixels, consumed once per frame

    function onKeyDown(e) {
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.key) >= 0) e.preventDefault();
      if (!keys[k]) pressed.push(k);
      keys[k] = true;
    }
    function onKeyUp(e) {
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      keys[k] = false;
    }
    function onPointer(e, canvas) {
      var r = canvas.getBoundingClientRect();
      click = { x: (e.clientX - r.left) * (canvas.width / r.width),
                y: (e.clientY - r.top) * (canvas.height / r.height) };
    }

    function attach(canvas) {
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      canvas.addEventListener('pointerdown', function (e) { onPointer(e, canvas); });
    }
    function detach() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    }
    // Read and clear the edge-triggered queue. Call once per frame.
    function takePressed() { var q = pressed; pressed = []; return q; }
    function takeClick() { var c = click; click = null; return c; }
    function held(k) { return !!keys[k]; }

    return { attach: attach, detach: detach, takePressed: takePressed,
             takeClick: takeClick, held: held };
  }

  global.HILLHOLD = global.HILLHOLD || {};
  global.HILLHOLD.makeControls = makeControls;
})(typeof window !== 'undefined' ? window : globalThis);
