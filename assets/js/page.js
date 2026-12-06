// The landing page: each scene starts the first time half of it is on screen, the first one at once.
// The 3D files (three.js for scene 4, the film for scene 5) load only once their scene is a screen away.
(function () {
  'use strict';

  var loaded = {};
  function need(src) {
    if (!src || loaded[src]) return;
    loaded[src] = true;
    var s = document.createElement('script');
    s.src = src;
    s.async = true;
    document.body.appendChild(s);
  }

  var scenes = Array.prototype.slice.call(document.querySelectorAll('.scene[data-board]'));
  var started = {};
  function start(sec) {
    var id = sec.getAttribute('data-board');
    if (started[id]) return;
    started[id] = true;
    (sec.getAttribute('data-needs') || '').split(' ').forEach(need);
    window.DC.mount(id, sec.querySelector('.mount'));
  }

  if (!('IntersectionObserver' in window)) { scenes.forEach(start); return; }

  var near = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      (e.target.getAttribute('data-needs') || '').split(' ').forEach(need);
      near.unobserve(e.target);
    });
  }, { rootMargin: '100% 0px' });

  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting && e.intersectionRatio >= 0.5) { start(e.target); seen.unobserve(e.target); }
    });
  }, { threshold: [0, 0.5, 1] });

  scenes.forEach(function (sec, i) {
    if (i === 0) start(sec);
    else { near.observe(sec); seen.observe(sec); }
  });
})();

// The email box in the last scene: the board calls this with the address and shows what comes back.
window.ForestSubscribe = function (email) {
  return fetch('/api/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email })
  }).then(function (r) { return r.ok; }, function () { return false; });
};
