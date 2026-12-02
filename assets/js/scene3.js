// Scene 3: you look for something. The Mexican party: the AI's first guess, "Bro.", then the real one.

import { still, setClass } from './util.js';

// what the AI first thinks a Mexican party is
const FAKE = [
  { tag: 'Food and drinks', t: 'Chimichangas for 50', r: '9.4', n: '38 reviews', p: '$400', col: '#f0c47e', d: 'M7 3v18M5 3v5a2 2 0 0 0 4 0V3M17 21V3c-2 0-3.5 2.5-3.5 6s1.5 4.5 3.5 4.5' },
  { tag: 'Food and drinks', t: 'Nacho cheese fountain', r: '9.3', n: '22 reviews', p: '$150', col: '#f2d0a0', d: 'M12 2.5v3.5M8.5 6h7l-.8 1.8H9.3zM12 7.8v4.2M6.5 12h11l-1.2 2.2H7.7zM12 14.2v3.8M4.5 18h15l-1.4 2.5H5.9zM9.6 8.2v1.4M14.4 8.2v1.4M8.6 14.6v1.6M15.4 14.6v1.6' },
  { tag: 'Food and drinks', t: 'Neon frozen margaritas', r: '9.5', n: '41 reviews', p: '$350', col: '#aedcb6', d: 'M4 7h16l-8 8zM12 15v5M8 20h8M14.5 3.5L12.6 9' },
  { tag: 'Entertainment', t: 'DJ Latino Cha Cha (Macarena, Despacito)', r: '9.2', n: '57 reviews', p: '$400', col: '#aacaf0', d: 'M6 3h12v18H6zM8.5 15a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M11 7.5a1 1 0 1 0 2 0a1 1 0 1 0-2 0' },
  { tag: 'Rentals', t: '50 sombreros and mustaches', r: '9.4', n: '19 reviews', p: '$250', col: '#cdbde9', d: 'M2 15.6c1.6 2.1 5.5 3 10 3s8.4-.9 10-3c-1.7.6-3.6.9-5.6.9M2 15.6c1.7.6 3.6.9 5.6.9M7.6 16.5c0-5.1 1.9-10 4.4-10s4.4 4.9 4.4 10M8 13.6c2.6.6 5.4.6 8 0' },
  { tag: 'Entertainment', t: 'Burro rides', r: '9.6', n: '27 reviews', p: '$500', col: '#f4b6c8', d: 'M9 9.2C7.8 6.4 7.8 3 8.8 2.4c1.4.4 2.1 3.4 1.9 6.4M15 9.2c1.2-2.8 1.2-6.2.2-6.8-1.4.4-2.1 3.4-1.9 6.4M8.6 9.6c-.9 1-1.2 2.5-1 4l.8 4.4c.3 1.8 1.8 3 3.6 3s3.3-1.2 3.6-3l.8-4.4c.2-1.5-.1-3-1-4-1-.9-2.1-1.3-3.4-1.3s-2.4.4-3.4 1.3zM9.6 17.4h4.8M10.6 19.1h.01M13.4 19.1h.01M10 12.8h.01M14 12.8h.01' },
];
// and what a real one looks like
const REAL = [
  { tag: 'Food and drinks', t: 'Tacos al pastor Don Pepe', r: '9.8', n: '128 reviews', p: '$450', col: '#ef9a82', d: 'M7 3v18M5 3v5a2 2 0 0 0 4 0V3M17 21V3c-2 0-3.5 2.5-3.5 6s1.5 4.5 3.5 4.5' },
  { tag: 'Food and drinks', t: 'Elotes El Güero', r: '9.7', n: '64 reviews', p: '$250', col: '#d3e49a', d: 'M12 2.8c2.4 0 3.8 3.2 3.8 7.6S14.4 17.5 12 17.5s-3.8-2.7-3.8-7.1S9.6 2.8 12 2.8zM10.2 6.2h.01M13.8 6.2h.01M12 7.8h.01M10.2 9.4h.01M13.8 9.4h.01M12 11h.01M10.2 12.6h.01M13.8 12.6h.01M12 14.2h.01M12 21.2c-1-2.2-4.5-3-5.6-7.6M12 21.2c1-2.2 4.5-3 5.6-7.6' },
  { tag: 'Food and drinks', t: 'Michelada bar', r: '9.6', n: '44 reviews', p: '$300', col: '#9fd5d1', d: 'M6 7h10v13H6zM16 10h2.3a1.7 1.7 0 0 1 1.7 1.7v3.6a1.7 1.7 0 0 1-1.7 1.7H16M6 11h10M8 4.5l1 2.5M11 3.5v3.5M14 4.5l-1 2.5' },
  { tag: 'Entertainment', t: 'Sonido Relámpago (cumbias, salsa)', r: '9.8', n: '52 reviews', p: '$350', col: '#aacaf0', d: 'M6 3h12v18H6zM8.5 15a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M11 7.5a1 1 0 1 0 2 0a1 1 0 1 0-2 0' },
  { tag: 'Rentals', t: 'Tent, tables and chairs for 50', r: '9.7', n: '87 reviews', p: '$550', col: '#cdbde9', d: 'M3 10l9-6 9 6zM5 10v10M19 10v10M8.5 20v-5h7v5' },
  { tag: 'Food and drinks', t: 'Chocolate cake (safe for face shoving)', r: '9.9', n: '96 reviews', p: '$50', col: '#f4b6c8', d: 'M4 20h16M5.5 20v-6h13v6M7.5 14v-3h9v3M12 11V8.5M12 5.2c1 .9 1 2 0 3-1-1-1-2.1 0-3z' },
];

const STAR = '<svg viewBox="0 0 24 24" width="1.05em" height="1.05em" fill="#1e5e43" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"></path></svg>';
const TICK = '<svg viewBox="0 0 24 24" width="1.05em" height="1.05em" fill="none" stroke="#1e5e43" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5l4.5 4.5 10-10"></path></svg>';

function cardHTML(c) {
  return `<div class="l-ico"><svg viewBox="0 0 24 24" width="1.75em" height="1.75em" fill="none" stroke="#123b2b" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${c.d}"></path></svg></div>` +
    `<div class="l-pad"><div class="l-tag">${c.tag}</div><div class="l-t">${c.t}</div>` +
    `<div class="l-m"><div>${STAR}<strong class="l-rate">${c.r}</strong><span aria-hidden="true">·</span><span>${c.n}</span></div><div class="l-ver">${TICK}Verified person</div></div>` +
    `<div class="l-p">${c.p}</div></div>`;
}

const P1 = 'Plan me a Mexican party for 50', P2 = 'Bro. A real Mexican party.', SP = 0.065;
const LOOP = 33.5;

export function createScene3(root) {
  const grid = root.querySelector('.l-g'), r = root.querySelector('.l-r');
  const inBox = root.querySelector('.l-in'), inText = root.querySelector('.l-tx'), cr = root.querySelector('.l-cr'), go = root.querySelector('.l-go'), goSvg = go.querySelector('svg');
  const r1 = root.querySelector('.l-r1'), r2 = root.querySelector('.l-r2'), k1 = root.querySelector('.l-k1'), k2 = root.querySelector('.l-k2');
  const e1 = root.querySelector('.l-e1'), e2 = root.querySelector('.l-e2');
  const gridEl = root.querySelector('.l-grid');

  // the AI's words arrive one by one, the way an answer streams in
  const words = (host, text) => { host.innerHTML = ''; return text.split(' ').map((w, i, a) => { const s = document.createElement('span'); s.className = 'l-w'; s.textContent = w + (i < a.length - 1 ? ' ' : ''); host.appendChild(s); return s; }); };
  const w1 = words(root.querySelector('.l-w1'), 'No problemo.');
  const w2 = words(root.querySelector('.l-w2'), 'Arre pues.');
  const x1 = words(e1, 'Six people near you. $2,050 in total. Want me to reach out?');
  const x2 = words(e2, 'Six people near you. $1,950 in total. Want me to reach out?');

  const cells = FAKE.map((f, i) => {
    const cell = document.createElement('div'); cell.className = 'l-cell';
    const a = document.createElement('div'), b = document.createElement('div');
    a.className = 'l-c'; b.className = 'l-c'; a.innerHTML = cardHTML(f); b.innerHTML = cardHTML(REAL[i]);
    a.firstChild.style.background = f.col; b.firstChild.style.background = REAL[i].col;
    cell.append(a, b); gridEl.appendChild(cell);
    return { a, b };
  });

  let T = still ? 27 : 0, active = false, introduced = false;
  function render() {
    const typed = (text, start, sp) => { let t = start, n = 0; for (let q = 0; q < text.length; q++) { t += sp; if (q > 0 && (text[q - 1] === ',' || text[q - 1] === '.')) t += 0.14; if (T < t) break; n = q + 1; } return n; };
    let txt, crs;
    if (T < 0.8) { txt = 'Ask your AI anything'; crs = ''; }
    else if (T < 15.0) { const n1 = typed(P1, 0.8, SP); txt = P1.slice(0, n1); crs = T < 3.3 ? (n1 < P1.length ? 'on' : 'on bl') : ''; }
    else if (T < 15.2) { txt = ''; crs = 'on bl'; }
    else { const n2 = typed(P2, 15.2, SP); txt = P2.slice(0, n2); crs = T < 17.5 ? (n2 < P2.length ? 'on' : 'on bl') : ''; }
    const hasText = T >= 0.8 && txt.length > 0;
    if (inText._t !== txt) { inText._t = txt; inText.textContent = txt; }
    setClass(inBox, 'l-in' + (T < 0.8 ? ' ph' : ''));
    setClass(cr, 'l-cr ' + crs);
    setClass(go, 'l-go' + (hasText ? ' has' : '') + (((T >= 3.15 && T < 3.4) || (T >= 17.4 && T < 17.65)) ? ' hit' : ''));
    setClass(r, 'l-r l-fi' + (T >= 32.5 ? ' out' : '') + ((T >= 4.0 && T < 17.8) ? ' mx' : ''));
    setClass(r1, (T >= 3.5 && T < 15.0) ? 'v' : ''); setClass(k1, 'l-think' + ((T >= 4.6 && T < 9.9) ? ' v' : ''));
    setClass(r2, T >= 17.8 ? 'v' : ''); setClass(k2, 'l-think' + ((T >= 18.8 && T < 24.1) ? ' v' : ''));
    setClass(e1, 'l-ai' + ((T >= 10.0 && T < 17.6) ? ' v' : '')); setClass(e2, 'l-ai' + (T >= 24.2 ? ' v' : ''));
    const wv = (arr, start, per) => arr.forEach((s, i) => setClass(s, 'l-w' + (T >= start + i * per ? ' v' : '')));
    wv(w1, 3.6, 0.22); wv(w2, 17.9, 0.22); wv(x1, 10.1, 0.13); wv(x2, 24.3, 0.13);
    cells.forEach((c, i) => {
      const fc = T < 5.2 + i * 0.8 ? '' : (T < 18.0 ? 'in' : (T < 19.4 + i * 0.8 ? 'in gh' : 'in gh out'));
      setClass(c.a, 'l-c ' + fc); setClass(c.b, 'l-c ' + (T >= 19.4 + i * 0.8 ? 'in' : ''));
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
    tick(dt) { if (!active || still) return; T += dt; if (T >= LOOP) T = 0; render(); },
    down: () => false, up: () => false,
  };
}
