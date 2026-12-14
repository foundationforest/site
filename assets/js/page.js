// The landing page around the boards.
//
// Each scene is drawn on a stage, like a slide: 390 wide on a tall screen (a phone, an upright tablet) and 1440 wide
// on a wide one (a laptop, a tablet on its side). The stage's height follows the screen's shape within the range the
// boards are made for, and the whole stage is scaled to fit. So a scene fills any common screen, and nothing in it
// can ever slide into anything else.
//
// The first scene starts once the fonts are in. Right after, while it plays, every other scene is built one by one with its
// clock held on its first moment: its files download, its 3D, pictures and film get ready. Each one then plays from the start
// the first time half of it is on screen, so nothing is set up, loaded or faded in while someone is looking at it.
// Turning the phone keeps the same scene on screen.
// A reload comes back to the scene it left (remembered in this tab only); a new visit starts at the top.
(function () {
  'use strict';

  var root = document.documentElement;
  var scenes = Array.prototype.slice.call(document.querySelectorAll('.scene[data-board]'));
  if (!scenes.length) return;

  // ---------- the stage ----------
  var TALL = { w: 390, min: 680, max: 860 };
  var WIDE = { w: 1440, min: 760, max: 960 };
  var scale = 1;

  // A stage drawn bigger than its size would blur its pictures, so the boards are told the screen is that much sharper.
  var desc = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio') || Object.getOwnPropertyDescriptor(Object.getPrototypeOf(window), 'devicePixelRatio');
  var realDpr = function () { return (desc && desc.get ? desc.get.call(window) : 1) || 1; };
  try {
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: function () { return Math.min(3, realDpr() * Math.max(1, scale)); } });
  } catch (e) { /* keep the real one */ }

  // A phone draws its stage at the screen's real size, with no zoom, so the words come out sharp: the boards are
  // sized in parts of their stage, so they look the same. A wider screen, or a big tablet held upright (whose real
  // size would pass for a laptop's), draws the stage at its set size and zooms it to fit.
  var st = { native: false, sh: 0, my: 0 }, seenW = 0, seenH = 0;
  function stage() {
    var W = scenes[0].clientWidth, H = scenes[0].clientHeight;
    if (!W || !H) return;
    seenW = W; seenH = H;
    var s = H / W > 1.15 ? TALL : WIDE;
    if (s === TALL) {
      var lo = s.min / s.w, hi = s.max / s.w, sw = W, sh = H;
      if (H / W > hi) sh = Math.round(W * hi);
      else if (H / W < lo) sw = Math.round(H / lo);
    }
    if (s === TALL && sw < 690) {
      scale = 1;
      st = { native: true, sh: sh, my: Math.round((H - sh) / 2) };
      root.classList.add('native');
      root.style.setProperty('--sw', sw);
      root.style.setProperty('--sh', sh);
      root.style.setProperty('--sc', 1);
      root.style.setProperty('--mx', Math.round((W - sw) / 2) + 'px');
      root.style.setProperty('--my', st.my + 'px');
      return;
    }
    var h = Math.round(Math.min(s.max, Math.max(s.min, s.w * H / W)));
    scale = Math.min(W / s.w, H / h);
    st = { native: false, sh: h, my: 0 };
    root.classList.remove('native');
    root.style.setProperty('--sw', s.w);
    root.style.setProperty('--sh', h);
    root.style.setProperty('--sc', scale.toFixed(4));
  }
  stage();

  // ---------- which scene is on screen, kept when the screen turns ----------
  var current = 0, settling = 0;
  function settle() {
    settling = Date.now();
    var go = function () { scenes[current].scrollIntoView({ block: 'start', behavior: 'instant' }); };
    requestAnimationFrame(go);
    setTimeout(go, 250);
    setTimeout(go, 600);
  }
  var KEY = 'forest-scene';
  function remember(i) { try { sessionStorage.setItem(KEY, String(i)); } catch (e) {} }
  try {
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var back = nav && nav.type === 'reload' ? parseInt(sessionStorage.getItem(KEY), 10) || 0 : 0;
    if (back > 0 && back < scenes.length) { current = back; settle(); }
  } catch (e) {}
  // ---------- a phone keyboard ----------
  // Typing in the email box, a phone's keyboard can make the page shorter, which would turn the stage into the laptop one.
  // While a text box has the focus and the width stays the same, the stage keeps its size, and its bottom (where the box is)
  // sits on the bottom of what is left of the screen.
  var keyboard = false, before = 0, closing = 0;
  function typing() { var a = document.activeElement; return !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName); }
  function lift() {
    var H = scenes[0].clientHeight, up = 0;
    if (keyboard) up = st.native ? st.my + st.sh - H : (st.sh * scale - H) / 2;
    if (up > 0) up += 14; // a little air between the email box and the keyboard
    root.style.setProperty('--lift', Math.max(0, Math.round(up)) + 'px');
  }
  function unlift() { clearTimeout(closing); keyboard = false; lift(); stage(); settle(); }
  document.addEventListener('focusin', function () {
    clearTimeout(closing);
    if (typing() && !keyboard) { keyboard = true; before = scenes[0].clientHeight; }
  });
  document.addEventListener('focusout', function () {
    setTimeout(function () {
      if (!keyboard || typing()) return;
      if (scenes[0].clientHeight >= before - 2) unlift();
      else closing = setTimeout(unlift, 1000);
    }, 50);
  });

  var lastW = window.innerWidth;
  window.addEventListener('resize', function () {
    if (keyboard && window.innerWidth === lastW) {
      if (!typing() && scenes[0].clientHeight >= before - 2) unlift();
      else { lift(); settle(); }
      return;
    }
    stage();
    if (window.innerWidth !== lastW) { lastW = window.innerWidth; settle(); }
  });
  window.addEventListener('orientationchange', function () { stage(); settle(); });
  // A phone browser can settle on its final size after the page has measured it, sometimes without telling the page
  // (Chrome on an iPhone, on a first visit): the stage then stays the size of a taller screen until a reload. So the
  // screen's real size is watched too, and the stage is measured again whenever it changes (not while typing, where
  // the keyboard code above decides).
  if (window.ResizeObserver) {
    new ResizeObserver(function () {
      if (keyboard) return;
      if (scenes[0].clientWidth !== seenW || scenes[0].clientHeight !== seenH) stage();
    }).observe(scenes[0]);
  }

  // ---------- loading and starting the scenes ----------
  var loaded = {};
  function need(src) {
    if (!src || loaded[src]) return;
    loaded[src] = true;
    var s = document.createElement('script');
    s.src = src;
    s.async = true;
    document.body.appendChild(s);
  }
  function needs(sec) { (sec.getAttribute('data-needs') || '').split(' ').forEach(need); }

  var started = {}, built = {}, onScreen = {};
  // a scene with no part on screen is marked away, so its pictures stop drawing (its clock keeps going)
  function mark(id) { if (built[id]) built[id].away = onScreen[id] === false; }
  function start(sec) {
    var id = sec.getAttribute('data-board');
    if (started[id]) return;
    started[id] = true;
    if (built[id]) { window.DC.wake(built[id]); return; }
    needs(sec);
    built[id] = window.DC.mount(id, sec.querySelector('.mount'));
    mark(id);
  }
  // built ahead, held on its first moment. The first scene keeps its own clock, so it is never built ahead.
  function prepare(sec) {
    var id = sec.getAttribute('data-board');
    if (started[id] || built[id] || sec === scenes[0]) return;
    needs(sec);
    try { built[id] = window.DC.mount(id, sec.querySelector('.mount'), { held: true }); mark(id); } catch (e) { built[id] = null; }
  }
  // one at a time, in order, after the first scene's opening, each in a quiet moment if one comes soon, so all are ready
  // a few seconds in and the scene on screen keeps playing as smoothly as it can
  function prepareAll() {
    var queue = scenes.filter(function (sec, i) { return i !== current; });
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 50); };
    (function next() {
      var sec = queue.shift();
      if (!sec) return;
      idle(function () { prepare(sec); setTimeout(next, 250); }, { timeout: 400 });
    })();
  }

  function go() {
    // the keys that scroll (arrows, space, page down) reach the frame the page scrolls in
    var frame = scenes[0].parentNode;
    if (frame && frame.focus && (!document.activeElement || document.activeElement === document.body)) { try { frame.focus({ preventScroll: true }); } catch (e) {} }
    start(scenes[current]);
    // the heavy files for later scenes download now (the page asked for them early), then the scenes are built
    scenes.forEach(needs);
    setTimeout(prepareAll, 1500);
    if (!('IntersectionObserver' in window)) { scenes.forEach(start); return; }
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var i = scenes.indexOf(e.target);
        if (e.intersectionRatio >= 0.6 && Date.now() - settling > 900 && current !== i) { current = i; remember(i); }
        if (e.intersectionRatio >= 0.5) start(e.target);
      });
    }, { threshold: [0, 0.5, 0.6, 1] });
    scenes.forEach(function (sec) { seen.observe(sec); });
    var away = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var id = e.target.getAttribute('data-board'); onScreen[id] = e.isIntersecting; mark(id); });
    }, { threshold: [0] });
    scenes.forEach(function (sec) { away.observe(sec); });
  }

  // Start once the fonts are in (at most a second and a half), so no scene is first drawn in a stand-in font.
  var begun = false;
  function begin() { if (!begun) { begun = true; go(); } }
  if (document.fonts && document.fonts.ready) {
    Promise.all([document.fonts.load('600 1em Fraunces'), document.fonts.load('500 1em Figtree')]).then(begin, begin);
    setTimeout(begin, 1500);
  } else begin();
})();

// The email box in the last scene: the board calls this with the address and shows what comes back.
window.ForestSubscribe = function (email) {
  return fetch('/api/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email })
  }).then(function (r) { return r.ok; }, function () { return false; });
};
