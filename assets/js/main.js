import { createDeck } from './deck.js';
import { createScene1 } from './scene1.js';
import { createScene2 } from './scene2.js';
import { createScene3 } from './scene3.js';

const $ = (id) => document.getElementById(id);

// Scene 4 (and three.js, the heaviest part of the page) is only fetched when it gets close:
// its small script once you reach scene 2, three.js itself once you reach scene 3.
function lazyScene4(el) {
  let real = null, failed = false, entered = null, wantEnd = false, loading = null;
  const load = () => loading || (loading = import('./scene4.js').then((m) => {
    real = m.createScene4(el);
    if (entered) real.enter(entered);
    if (wantEnd) real.finish();
  }).catch(() => {
    // if it cannot load, the invitation is still there for anyone who wants it
    failed = true; el.classList.add('s4-static');
  }));
  return {
    root: el,
    preload: load,
    preloadThree() { load().then(() => real && real.preloadThree()); },
    enter(info) { entered = info; if (real) real.enter(info); else load(); },
    leave() { entered = null; if (real) real.leave(); },
    tick(dt) { if (real) real.tick(dt); },
    // a scroll down on scene 4 fast-forwards to its ending, then moves on
    down() { if (real) return real.down(); if (failed) return false; wantEnd = true; return true; },
    up() { return real ? real.up() : false; },
    hold() {},
    reveal() { if (real) real.finish(); else wantEnd = true; },
  };
}

const s4 = lazyScene4($('s4'));
const scenes = [
  { el: $('s1'), api: createScene1($('s1')) },
  { el: $('s2'), api: createScene2($('s2')) },
  { el: $('s3'), api: createScene3($('s3')) },
  { el: $('s4'), api: s4 },
];

const deck = createDeck({
  stage: $('stage'),
  scenes,
  footer: $('foot'),
  onEnter(n) {
    if (n >= 1) s4.preload();
    if (n >= 2) s4.preloadThree();
  },
});
scenes[0].api.setHeld(deck.held);
deck.start();
document.documentElement.classList.remove('no-js');
