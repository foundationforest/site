// Scene 1: the story. Drawn and timed in the design file; here it is plain JavaScript.
// It runs on its own and on scrolling: one gesture moves one line, and scrolling fast-forwards
// the story without skipping any of it.

import { still, sm, ease, mix, setClass, setText, isPhone, fontsReady } from './util.js';

const DUR = [2.9, 3.1, 3.2, 3.1, 2.8, 3.8, 10];
const LINES = ['The web was meant to be open.', "But strangers couldn't find and trust each other.", 'So platforms solved it,', 'capturing it along the way.', 'Forest returns the web to its roots,', 'allowing strangers to find and trust each other directly.'];
const HEADLINE = 'Get found for being good.';
const NAMES = ['Amazon', 'Uber', 'Airbnb', 'Instagram', 'Google', 'eBay', 'Etsy', 'TikTok', 'YouTube', 'Fiverr', 'Upwork', 'Booking.com', 'DoorDash', 'Mercado Libre', 'LinkedIn', 'Facebook', 'Yelp'];

export function createScene1(root) {
  const $ = (s) => root.querySelector(s);
  const cv = $('.k-cv'), track = $('.k-track'), list = $('.k-list'), fin = $('.k-fin'), replayBtn = $('.k-rp');
  const lineEls = [...root.querySelectorAll('.k-line')].map((b) => ({ b, a: b.querySelector('.k-t'), r: b.querySelector('.k-rest') }));
  const itemEls = [...root.querySelectorAll('.k-item')];
  const hEl = { k: $('.k-h .k-t'), r: $('.k-h .k-rest') };

  const S = { step: still ? 6 : 0, el: still ? 99 : 0, paused: false, sid: 0, prev: null, active: false, t: 0, hEnd: 6, ty: undefined, heldUntil: 0 };

  function go(n) { n = Math.max(0, Math.min(6, n)); S.paused = false; S.prev = S.step; S.step = n; S.sid++; S.el = 0; }
  // jump to the end of the closing
  function finish() { if (S.step !== 6) return false; const t = S.hEnd + 1.1; if (S.el < t) { S.paused = false; S.el = t; return true; } return false; }
  function finished() { return S.step === 6 && S.el >= S.hEnd + 1.1; }
  function next() { if (S.step < 6) { go(S.step + 1); return true; } return finish(); }

  // ---- the globe: people on a sphere, linked, then the platforms' names and the money sign ----
  let seed = 7, i, j, k;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const d2 = (a, b) => { const x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return x * x + y * y + z * z; };
  const N = 240, P = [], ga = Math.PI * (3 - Math.sqrt(5));
  for (i = 0; i < N; i++) { const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), th = ga * i; P.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
  // the surface: each person linked to their neighbours
  const E = [], seen = {};
  for (i = 0; i < N; i++) {
    const near = []; for (j = 0; j < N; j++) if (j !== i) near.push([d2(P[i], P[j]), j]);
    near.sort((a, b) => a[0] - b[0]);
    for (k = 0; k < 3; k++) { const a = Math.min(i, near[k][1]), b = Math.max(i, near[k][1]); if (!seen[a + '_' + b]) { seen[a + '_' + b] = 1; E.push([a, b]); } }
  }
  // links across, between strangers
  function pairs(count, minD, sv) { seed = sv; const out = []; let guard = 0; while (out.length < count && guard < 20000) { guard++; const u = Math.floor(rnd() * N), v = Math.floor(rnd() * N); if (u !== v && d2(P[u], P[v]) > minD) out.push([u, v, rnd()]); } return out; }
  const WP = pairs(110, 1.5, 11), GP = pairs(72, 1.1, 29);
  let anch = [], nmSid = -1;
  // the money sign, made of the same people
  let DT = null, AS = null;
  const DL = []; seed = 53; for (i = 0; i < N; i++) DL.push(rnd() * 0.32);
  function buildDollar() {
    const SZ = 320, c = document.createElement('canvas'); c.width = SZ; c.height = SZ; const x = c.getContext('2d');
    x.font = '600 ' + Math.round(SZ * 0.92) + 'px Fraunces, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const m = x.measureText('$'), asc = m.actualBoundingBoxAscent || SZ * 0.7, desc = m.actualBoundingBoxDescent || SZ * 0.1;
    x.fillText('$', SZ / 2, SZ / 2 + (asc - desc) / 2);
    const d = x.getImageData(0, 0, SZ, SZ).data; let pts = [], kk, rr, cc;
    for (kk = 12; kk >= 2; kk--) { pts = []; for (rr = 0; rr * kk < SZ; rr++) for (cc = 0; cc * kk + (rr % 2) * kk / 2 < SZ; cc++) { const px = Math.floor(cc * kk + (rr % 2) * kk / 2), py = rr * kk; if (d[(py * SZ + px) * 4 + 3] > 150) pts.push([px, py]); } if (pts.length >= N) break; }
    if (pts.length < N) return;
    seed = 71; const outp = [], stp = pts.length / N;
    for (let q = 0; q < N; q++) { const p = pts[Math.floor(q * stp)]; outp.push([(p[0] - SZ / 2 + (rnd() - 0.5) * 1.2) / SZ, (p[1] - SZ / 2 + (rnd() - 0.5) * 1.2) / SZ]); }
    const di = [], pi = []; for (let q = 0; q < N; q++) { di.push(q); pi.push(q); }
    di.sort((a, b) => P[b][1] - P[a][1]); pi.sort((a, b) => outp[a][1] - outp[b][1]);
    const as = new Array(N); for (let q = 0; q < N; q++) as[di[q]] = pi[q];
    DT = outp; AS = as;
  }
  fontsReady().then(buildDollar);

  const pm = { A: still ? 1 : 0, W: still ? 1 : 0, GL: 0, NM: 0, M: 0, C: still ? 1 : 0 };
  const app = (key, target, dt, dur) => { const v = pm[key]; pm[key] = v < target ? Math.min(target, v + dt / dur) : Math.max(target, v - dt / dur); };
  const g = cv.getContext('2d');
  let phone = false;

  function draw(dt) {
    const s = S.step, el = S.el;
    const vs = (el < 0.2 && S.prev !== null) ? S.prev : s;
    if (!still) {
      // every change runs at reading speed, so it lands while the line is read
      app('A', 1, dt, 1.4);
      app('W', (vs === 0 || vs === 5 || vs === 6) && !(s === 0 && el < 0.2) ? 1 : 0, dt, 1.5);
      app('GL', (vs === 2 || vs === 3) ? 1 : 0, dt, 1.1);
      app('NM', (vs === 2 || vs === 3) ? 1 : 0, dt, 1.0);
      app('M', vs === 3 ? 1 : 0, dt, 1.7);
      app('C', vs === 6 ? 1 : 0, dt, vs === 6 ? 2.0 : 1.4);
    }
    const dpr = Math.min(3, (window.devicePixelRatio || 1) * 1.5);
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); phone = isPhone(cv); }
    // on a phone the lines scroll inside a small window: keep the current one at its bottom
    if (phone && s < 6) {
      const ln = track.children[s], win = track.parentElement;
      if (ln && win) {
        const ty = Math.round(win.clientHeight - 4 - ((ln.offsetParent === track ? track.offsetTop : 0) + ln.offsetTop + ln.offsetHeight));
        if (S.ty === undefined) { track.style.transition = 'none'; track.style.transform = 'translateY(' + ty + 'px)'; void track.offsetHeight; track.style.transition = ''; S.ty = ty; }
        else if (Math.abs(ty - S.ty) > 0.5) { track.style.transform = 'translateY(' + ty + 'px)'; S.ty = ty; }
      }
    } else if (!phone && S.ty !== undefined) { track.style.transform = ''; S.ty = undefined; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const cl = ease(pm.C);
    const cx0 = phone ? w * 0.5 : w * 0.715, cy0 = phone ? h * 0.64 : h * 0.5, R0 = phone ? Math.min(w * 0.36, h * 0.2) : Math.min(w * 0.2, h * 0.31);
    const cx = mix(cx0, w * 0.5, cl), cy = mix(cy0, h * 0.5, cl), R = R0 * (1 + (phone ? 0.5 : 0.3) * cl);
    const GA = sm(pm.A) * (1 - 0.84 * cl);
    if (GA < 0.004) return;
    const t = S.t, ang = still ? 0.6 : t * 0.15, ca = Math.cos(ang), sa = Math.sin(ang), tilt = 0.38, ct = Math.cos(tilt), st = Math.sin(tilt);
    const pr = (p) => { const x = p[0] * ca + p[2] * sa; let z = -p[0] * sa + p[2] * ca; const y = p[1] * ct - z * st; z = p[1] * st + z * ct; const q = 3.4 / (3.4 - z); return [cx + x * R * q, cy - y * R * q, z, q]; };
    const dep = (z) => 0.2 + 0.8 * Math.pow((z + 1) / 2, 1.3);
    const Q = P.map(pr), M = pm.M, sc = Math.max(0.75, Math.min(1.15, R / 280)), D = R * 2.25;
    const X = new Array(N), Y = new Array(N), MP = new Array(N);
    for (i = 0; i < N; i++) {
      const mi = (DT && M > 0) ? ease((M - DL[i]) / 0.68) : 0; MP[i] = mi;
      if (mi > 0) { const tg = DT[AS[i]]; X[i] = mix(Q[i][0], cx + tg[0] * D, mi); Y[i] = mix(Q[i][1], cy + tg[1] * D + Math.sin(t * 1.4 + i) * 0.7, mi); }
      else { X[i] = Q[i][0]; Y[i] = Q[i][1]; }
    }
    g.lineCap = 'round';
    // the surface
    const sa2 = GA * (1 - sm(M * 1.5));
    if (sa2 > 0.003) {
      g.lineWidth = 0.75;
      for (i = 0; i < E.length; i++) { const e0 = E[i][0], e1 = E[i][1]; g.strokeStyle = 'rgba(247,243,232,' + (sa2 * 0.3 * dep((Q[e0][2] + Q[e1][2]) / 2)).toFixed(3) + ')'; g.beginPath(); g.moveTo(X[e0], Y[e0]); g.lineTo(X[e1], Y[e1]); g.stroke(); }
    }
    // white links across, forming and fading
    const Wv = sm(pm.W);
    if (Wv > 0.002) {
      g.lineWidth = 1.15;
      for (k = 0; k < WP.length; k++) {
        const ph = ((t * 0.19 + WP[k][2]) % 1 + 1) % 1; let grow = sm(ph / 0.2) * Wv, life = ph < 0.78 ? 1 : 1 - sm((ph - 0.78) / 0.17);
        if (still) { grow = 1; life = k % 2 ? 1 : 0.4; }
        const qa = Q[WP[k][0]], qb = Q[WP[k][1]]; if (grow < 0.01 || life < 0.01) continue;
        g.strokeStyle = 'rgba(255,255,255,' + (GA * 0.74 * life * (0.3 + 0.7 * Wv) * dep((qa[2] + qb[2]) / 2)).toFixed(3) + ')';
        g.beginPath(); g.moveTo(qa[0], qa[1]); g.lineTo(mix(qa[0], qb[0], grow), mix(qa[1], qb[1], grow)); g.stroke();
      }
    }
    // gold links: the platforms' network, drawn one by one
    const Gv = sm(pm.GL) * (1 - sm(M * 1.4));
    if (Gv > 0.002) {
      g.lineWidth = 1.1;
      for (k = 0; k < GP.length; k++) {
        const gr = s === 2 ? sm((el - 0.3 - k * 0.026) / 0.7) : 1; if (gr < 0.01) continue;
        const u = GP[k][0], v = GP[k][1];
        g.strokeStyle = 'rgba(222,190,120,' + (GA * 0.66 * Gv * dep((Q[u][2] + Q[v][2]) / 2)).toFixed(3) + ')';
        g.beginPath(); g.moveTo(X[u], Y[u]); g.lineTo(mix(X[u], X[v], gr), mix(Y[u], Y[v], gr)); g.stroke();
      }
    }
    // soft light behind the money sign
    if (M > 0.01) { const gd = g.createRadialGradient(cx, cy, 0, cx, cy, R * 0.95); gd.addColorStop(0, 'rgba(222,190,120,' + (0.13 * GA * sm(M)).toFixed(3) + ')'); gd.addColorStop(1, 'rgba(222,190,120,0)'); g.fillStyle = gd; g.beginPath(); g.arc(cx, cy, R * 0.95, 0, 6.283); g.fill(); }
    // people
    for (i = 0; i < N; i++) {
      const al = dep(Q[i][2]), m2 = MP[i];
      g.fillStyle = 'rgba(' + Math.round(mix(247, 228, m2)) + ',' + Math.round(mix(243, 196, m2)) + ',' + Math.round(mix(232, 126, m2)) + ',' + (GA * mix(al, 0.95, m2)).toFixed(3) + ')';
      g.beginPath(); g.arc(X[i], Y[i], mix((1.1 + 1.3 * al) * Q[i][3] * sc, 2.3 * sc, m2), 0, 6.283); g.fill();
    }
    // the names, rising in one by one at a steady rhythm
    if (s === 2 && nmSid !== S.sid) { nmSid = S.sid; anch = []; }
    const Nv = sm(pm.NM) * (1 - sm(M * 1.4));
    if (Nv > 0.003) {
      g.textBaseline = 'middle'; const elN = s === 2 ? el : 99;
      for (let n = 0; n < NAMES.length; n++) {
        const tn = 0.45 + n * 0.12;
        if (anch[n] === undefined) {
          if (s !== 2 || elN < tn) continue;
          let best = -1, bd = -1; for (i = 0; i < N; i++) { if (Q[i][2] < 0.45) continue; let md = 9; for (j = 0; j < anch.length; j++) if (anch[j] !== undefined) md = Math.min(md, d2(P[i], P[anch[j]])); if (md > bd) { bd = md; best = i; } }
          anch[n] = best < 0 ? n * 13 % N : best;
        }
        const di2 = anch[n], qq = Q[di2], ap = sm((elN - tn) / 0.5);
        const na = GA * Nv * ap * sm((qq[2] + 0.25) / 0.55) * (n < 4 ? 1 : 0.86); if (na < 0.01) continue;
        const fs = (n < 4 ? 15 : 12) * qq[3] * sc; g.font = (n < 4 ? '600 ' : '500 ') + fs.toFixed(1) + 'px Figtree, system-ui, sans-serif';
        const tw = g.measureText(NAMES[n]).width; let lx = X[di2] > cx ? X[di2] + 7 : X[di2] - 7 - tw; lx = Math.max(6, Math.min(w - tw - 6, lx));
        g.fillStyle = 'rgba(240,221,170,' + na.toFixed(3) + ')'; g.fillText(NAMES[n], lx, Y[di2] + (1 - ap) * 5);
      }
    }
  }

  // ---- the words ----
  // typing at a reading rhythm, with a short breath after commas and periods
  function typed(text, start, sp) { let t = start, n = 0; for (let q = 0; q < text.length; q++) { t += sp; if (q > 0 && (text[q - 1] === ',' || text[q - 1] === '.')) t += 0.14; if (S.el < t) break; n = q + 1; } return n; }
  function tdur(text, sp) { let t = 0; for (let q = 0; q < text.length; q++) { t += sp; if (q > 0 && (text[q - 1] === ',' || text[q - 1] === '.')) t += 0.14; } return t; }
  const hStart = 4.5, hSp = 0.042;
  S.hEnd = hStart + tdur(HEADLINE, hSp);

  function render() {
    const s = S.step, el = S.el, pz = S.paused;
    setClass(list, 'k-list' + (s === 6 ? ' gone' : ''));
    setClass(fin, 'k-fin' + (s === 6 ? ' fin' : ''));
    // one caret for the whole story: solid while it types, blinking while it waits, then it moves down a line
    for (let q = 0; q < 6; q++) {
      const tx = LINES[q]; let n = 0, c = '', kc = '';
      if (s === 6 || q < s) { n = tx.length; c = (s !== 6 && q === s - 1) ? 'prev' : 'old'; }
      else if (q === s) { const sp = Math.min(0.034, 1.7 / tx.length), st0 = 0.3, end = st0 + tdur(tx, sp); n = typed(tx, st0, sp); c = 'cur'; kc = (pz || el > end + 0.05) ? 'on bl' : 'on'; }
      const L = lineEls[q];
      setText(L.a, tx.slice(0, n)); setText(L.r, tx.slice(n));
      setClass(L.b, 'k-line ' + c + ((q === 2 || q === 3) ? ' gold' : ''));
      setClass(L.a, 'k-t ' + kc);
    }
    // the three costs land one by one, with time to read each, then get struck together
    for (let q = 0; q < 3; q++) { const at = 1.3 + q * 0.65, sk = 3.6; setClass(itemEls[q], 'k-item ' + (s === 6 ? ((el > at ? 'in ' : '') + (el > sk ? 'struck' : '')) : '')); }
    const hn = s === 6 ? typed(HEADLINE, hStart, hSp) : 0;
    setText(hEl.k, HEADLINE.slice(0, hn)); setText(hEl.r, HEADLINE.slice(hn));
    setClass(hEl.k, 'k-t ' + ((s !== 6 || el < hStart - 0.45) ? '' : ((!pz && el > hStart - 0.05 && el < S.hEnd + 0.05) ? 'on' : 'on bl')));
    const showRp = s === 6 && el > S.hEnd + 1.0;
    setClass(replayBtn, 'k-rp' + (showRp ? ' show' : ''));
    replayBtn.tabIndex = showRp ? 0 : -1;
  }

  // a line you tap: an earlier one takes you back to it, the current or a later one moves you on
  lineEls.forEach((L, n) => L.b.addEventListener('click', () => { if (deckHeld() || !S.active) return; if (n < S.step) go(n); else next(); }));
  replayBtn.addEventListener('click', () => { if (deckHeld() || !S.active) return; go(0); });
  let deckHeld = () => false;

  render();

  return {
    root,
    setHeld(fn) { deckHeld = fn; },
    // the scene starts when it arrives; coming back always shows the finished closing, never a replay
    enter(info) {
      S.active = true;
      if (info.returning && !still) { S.step = 6; S.el = 99; S.prev = null; S.paused = false; }
      render();
    },
    leave() { S.active = false; S.paused = false; },
    tick(dt) {
      if (!S.active) return;
      S.t += dt;
      if (!S.paused) {
        S.el += dt;
        // it never loops on the page: the closing stays until you scroll on (or press Replay)
        if (S.step < 6 && S.el > DUR[S.step]) go(S.step + 1);
      }
      render();
      draw(dt);
    },
    // one scroll or swipe: down moves the story on a line, then fast-forwards the closing, then lets go
    down() { if (S.step < 6) { go(S.step + 1); return true; } return finish(); },
    up() { if (S.step > 0) { go(S.step - 1); return true; } return false; },
    isFinished: finished,
    // press and hold: the story waits; let go and it carries on
    hold(on) { if (on && !S.paused) S.paused = true; else if (!on && S.paused) S.paused = false; },
    redraw() { S.ty = undefined; cv.width = 0; },
  };
}
