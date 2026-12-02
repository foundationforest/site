// Scene 2: you offer something. Rotating example cards; the words type and untype.

import { still, setClass, setText } from './util.js';

const CARDS = [
  { w: 'teach piano.', tag: 'Lessons', t: 'Piano lessons for beginners', r: '9.6', n: '48 reviews', p: '$25', per: '/ hour', col: '#cdbde9', d: 'M3 6h18v12H3zM7.5 12v6M12 12v6M16.5 12v6M6.2 6v6h2.6V6M10.7 6v6h2.6V6M15.2 6v6h2.6V6' },
  { w: 'fix cars.', tag: 'Repairs', t: 'Car repairs and tune-ups', r: '9.8', n: '112 reviews', p: '$40', per: '/ hour', col: '#f0c47e', d: 'M15 4.5a4.5 4.5 0 0 0-5.8 5.8L4 15.5 8.5 20l5.2-5.2A4.5 4.5 0 0 0 19.5 9l-2.8 2.8-3-.7-.7-3z' },
  { w: 'bake cakes.', tag: 'Food and drinks', t: 'Birthday cakes, made to order', r: '9.7', n: '64 reviews', p: '$50', per: '/ cake', col: '#f4b6c8', d: 'M4 20h16M5.5 20v-6h13v6M7.5 14v-3h9v3M12 11V8.5M12 5.2c1 .9 1 2 0 3-1-1-1-2.1 0-3z' },
  { w: 'run a hair salon.', tag: 'Beauty', t: 'Haircuts and color, downtown', r: '9.8', n: '206 reviews', p: '$20', per: '/ haircut', col: '#ef9a82', d: 'M4 6.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M4 17.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M8.6 8.1L20 18.5M8.6 15.9L20 5.5' },
  { w: 'rent out a room.', tag: 'Stays', t: 'Quiet room near downtown', r: '9.8', n: '57 reviews', p: '$30', per: '/ night', col: '#aedcb6', d: 'M3 18V7M3 13h18v5M21 18v-3.5A2.5 2.5 0 0 0 18.5 12H11v1M5 10.5a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0' },
  { w: 'speak Spanish.', tag: 'Language exchange', t: 'Spanish for your English', r: '9.9', n: '38 reviews', p: 'Free', per: '', col: '#f2d0a0', d: 'M4 5h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-4-3h-3' },
  { w: 'walk dogs.', tag: 'Pet care', t: 'Dog walks, any size', r: '9.9', n: '93 reviews', p: '$12', per: '/ walk', col: '#aacaf0', d: 'M12 12.5c-2.6 0-5 2.6-5 4.8 0 1.6 1.3 2.4 2.7 2.4.9 0 1.5-.4 2.3-.4s1.4.4 2.3.4c1.4 0 2.7-.8 2.7-2.4 0-2.2-2.4-4.8-5-4.8zM4.6 10a1.5 1.9 0 1 0 3 0a1.5 1.9 0 1 0-3 0M8.4 6.5a1.5 1.9 0 1 0 3 0a1.5 1.9 0 1 0-3 0M12.6 6.5a1.5 1.9 0 1 0 3 0a1.5 1.9 0 1 0-3 0M16.4 10a1.5 1.9 0 1 0 3 0a1.5 1.9 0 1 0-3 0' },
  { w: 'give rides.', tag: 'Rides', t: 'Airport rides, any hour', r: '9.7', n: '141 reviews', p: '$25', per: '/ ride', col: '#d3e49a', d: 'M4 16v-3l2-5h12l2 5v3zM4 16v2.5h3V16M17 16v2.5h3V16M4 13h16M7.5 13.5v.01M16.5 13.5v.01' },
  { w: 'build websites.', tag: 'Software', t: 'Websites for small businesses', r: '9.5', n: '31 reviews', p: '$40', per: '/ hour', col: '#9fd5d1', d: 'M9 8l-4 4 4 4M15 8l4 4-4 4M13.2 6l-2.4 12' },
];

// when each card's word starts, and how long the whole loop is
function times() {
  const B = []; let t = 0;
  for (let i = 0; i < CARDS.length; i++) { B.push(t); t += 0.2 + CARDS[i].w.length * 0.055 + 2.3 + CARDS[i].w.length * 0.0275; }
  return { B, L: t };
}

const STAR = '<svg viewBox="0 0 24 24" width="1.05em" height="1.05em" fill="#1e5e43" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"></path></svg>';
const TICK = '<svg viewBox="0 0 24 24" width="1.05em" height="1.05em" fill="none" stroke="#1e5e43" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5l4.5 4.5 10-10"></path></svg>';

export function createScene2(root) {
  const grid = root.querySelector('.o-g'), exEl = root.querySelector('.o-ex'), stack = root.querySelector('.o-stack');
  const { B, L } = times();
  // the cards are made here, one per example; the backs of the stack are in the markup
  const cardEls = CARDS.map((c) => {
    const el = document.createElement('div');
    el.className = 'o-card';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      `<div class="o-ico"><svg viewBox="0 0 24 24" fill="none" stroke="#123b2b" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${c.d}"></path></svg></div>` +
      `<div class="o-pad"><div class="o-tag">${c.tag}</div><div class="o-t">${c.t}</div>` +
      `<div class="o-m"><div class="o-row">${STAR}<span class="o-rate">${c.r}</span><span aria-hidden="true">·</span><span>${c.n}</span></div><div class="o-row o-ver">${TICK}Verified person</div></div>` +
      `<div class="o-foot"><span class="o-p">${c.p} <span class="o-per">${c.per}</span></span><span class="o-msg">Message</span></div></div>`;
    // the icon band's colour is set here, because the page's security header allows no inline style attributes
    el.firstChild.style.background = c.col;
    stack.appendChild(el);
    return el;
  });

  let vt = still ? 1.5 : 0, active = false, introduced = false;

  function render() {
    const tt = ((vt % L) + L) % L; let idx = 0;
    for (let k = 0; k < B.length; k++) if (tt >= B[k]) idx = k;
    const w = CARDS[idx].w, lt = tt - B[idx] - 0.2, tl = w.length * 0.055; let n;
    if (lt < 0) n = 0; else if (lt < tl) n = Math.min(w.length, Math.floor(lt / 0.055) + 1); else if (lt < tl + 2.3) n = w.length; else n = Math.max(0, w.length - Math.floor((lt - tl - 2.3) / 0.0275));
    const prev = (idx + CARDS.length - 1) % CARDS.length;
    setText(exEl, w.slice(0, n));
    cardEls.forEach((el, i) => {
      setClass(el, 'o-card' + (i === idx ? ' is' : (i === prev ? ' was' : '')));
      if (i === idx) { if (el.getAttribute('aria-hidden') !== 'false') el.setAttribute('aria-hidden', 'false'); }
      else if (el.getAttribute('aria-hidden') !== 'true') el.setAttribute('aria-hidden', 'true');
    });
  }

  render();
  return {
    root,
    enter() {
      active = true;
      if (!introduced) { introduced = true; requestAnimationFrame(() => grid.classList.add('on')); }
      render();
    },
    leave() { active = false; },
    tick(dt) { if (!active || still) return; vt += dt; render(); },
    down: () => false, up: () => false,
  };
}
