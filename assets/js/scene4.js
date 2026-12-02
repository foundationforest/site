// Scene 4: the steps and the invitation.
//
// A little 3D film, all in one soft clay look: a ring passes over you and leaves your check on your chest;
// your profiles come out of that check already carrying it; your AI listens; and each thing you ask hops over
// to its profile, which flips into a real little post. Then the invitation. It plays once; Replay plays it again.

import { still, clamp, sm, ease, eout, back, setClass, isPhone, fontsReady } from './util.js';

const END = 19.5;           // seconds: everything has settled and the invitation is up
const STEP_AT = [0, 3.0, 5.8, 8.0];
const EMERGE = [3.2, 3.45, 3.7];     // when each profile leaves your check
const LISTEN_AT = 5.9;               // "Connect your AI": the profiles turn toward you, a bubble waits with three dots
const ASK = [8.3, 10.0, 11.7];       // when each thing is asked
const HOP_AFTER = 0.8, HOP_TIME = 0.7, FLIP_TIME = 0.55;
const RING_AT = 0.55, RING_TIME = 1.7;

// The three profiles: where each stands (cart, wrench, ball), and the order they get asked in.
const ORDER = [2, 0, 1];             // ask 1 goes to the ball profile, ask 2 to the cart, ask 3 to the wrench
const POSTS = [
  { icon: 'cart', col: '#f0c47e', tag: 'For sale', title: 'Phone, 128 GB, like new', price: '$250' },
  { icon: 'wrench', col: '#9fd5d1', tag: 'Request', title: 'Need a plumber', chip: 'Leaking sink' },
  { icon: 'ball', col: '#d3e49a', tag: 'Request', title: 'Looking for a tennis coach', chip: 'Weekends' },
];
const ASKS = ['Find me a tennis coach', 'Sell my old phone', 'Find me a plumber'];

// Where things go, in world units (you stand at x = 0, your feet at y = 0). "wide" is the laptop picture, "tall" the phone one.
// Each ask pops up beside you, then hops up to its profile and docks just under the post, its tail pointing at it.
const LAYOUT = {
  wide: {
    box: [-2.8, 2.8, -0.2, 5.15], bk: 1,
    slots: [[-1.85, 2.95], [0, 4.0], [1.85, 2.95]],
    asks: [
      { pop: [1.45, 1.45], arc: [0.15, 0.5, 0.7] },
      { pop: [-1.4, 1.2], arc: [-0.1, 0.5, 0.7] },
      { pop: [1.4, 0.62], arc: [-0.9, 0.3, 0.8] },
    ],
  },
  tall: {
    box: [-1.9, 1.9, -0.2, 5.4], bk: 0.78,
    slots: [[-1.15, 2.6], [0, 4.45], [1.15, 2.6]],
    asks: [
      { pop: [1.22, 1.45], arc: [0.1, 0.45, 0.7] },
      { pop: [-1.18, 1.2], arc: [-0.1, 0.45, 0.7] },
      { pop: [1.25, 0.62], arc: [-0.6, 0.4, 0.8] },
    ],
  },
};
const PS = 0.8;                       // you, a little smaller than the profiles: they are the heroes
const CW = 1.12, CH = 1.3;            // a post
const DR = 0.5;                       // a profile disc
const BH = 0.36;                      // a bubble's height
const TL = 0.17;                      // a bubble's tail
const REST_YAW = -0.3;                // the slight angle that shows the thickness
const LISTEN_YAW = [0.42, 0.0, -0.62];   // cart, wrench, ball: each turns a little toward you
const POST_YAW = [0.14, 0.0, -0.14];      // and the finished posts fan gently toward the viewer

let threePromise = null;
function loadThree() {
  if (window.THREE) return Promise.resolve(window.THREE);
  return threePromise || (threePromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = '/vendor/three.min.js';
    s.onload = () => (window.THREE ? resolve(window.THREE) : reject(new Error('three.js did not load')));
    s.onerror = () => reject(new Error('three.js did not load'));
    document.head.appendChild(s);
  }));
}

export function createScene4(root) {
  const $ = (s) => root.querySelector(s);
  const cv = $('.s4-cv'), play = $('.s4-play'), fh = $('.s4-fh'), fs = $('.s4-fs'), btn = $('.s4-btn'), rp = $('.s4-rp');
  const stepEls = [...root.querySelectorAll('.s4-st')];

  const S = { T: still ? END : 0, active: false, world: null, building: null, failed: false, t: 0 };

  // ---------- the 3D world ----------
  function build(THREE) {
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
    } catch (e) { return null; }
    THREE.ColorManagement.legacyMode = false;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setClearColor(0x000000, 0);
    const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
    // soft warm light from above, the green of the page bouncing up from below: matte clay, like the film
    scene.add(new THREE.HemisphereLight(0xfff8ee, 0x6f8a7b, 0.95));
    const key = new THREE.DirectionalLight(0xfffaf2, 1.55); key.position.set(-4, 6.5, 5.5); scene.add(key);
    const fill = new THREE.DirectionalLight(0xf2fff7, 0.28); fill.position.set(4, 2, 4); scene.add(fill);

    const clay = new THREE.MeshStandardMaterial({ color: 0xf3eee3, roughness: 0.96, metalness: 0 });
    const green = new THREE.MeshStandardMaterial({ color: 0x1e5e43, roughness: 0.78, metalness: 0 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xf7f3e8, roughness: 0.85, metalness: 0 });
    const ink = new THREE.MeshStandardMaterial({ color: 0x1e3f30, roughness: 0.8, metalness: 0 });

    // ---- textures drawn on a canvas ----
    const tex = (w, h, draw) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); draw(g, w, h);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = aniso; return t;
    };
    const ICON = {
      cart: (g) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 2.1;
        g.beginPath(); g.moveTo(2.6, 4); g.lineTo(5.2, 4); g.lineTo(7.4, 15.2); g.lineTo(18.6, 15.2); g.stroke();
        g.beginPath(); g.moveTo(6.1, 6.6); g.lineTo(20.6, 6.6); g.lineTo(19, 12.6); g.lineTo(7.3, 12.6); g.closePath(); g.fill();
        g.lineWidth = 1.9; g.beginPath(); g.arc(9, 19.2, 1.55, 0, 6.283); g.stroke(); g.beginPath(); g.arc(17, 19.2, 1.55, 0, 6.283); g.stroke(); },
      wrench: (g) => g.fill(new Path2D('M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z')),
      ball: (g) => g.fill(new Path2D('M3.81 6.28C2.67 7.9 2 9.87 2 12s.67 4.1 1.81 5.72C6.23 16.95 8 14.68 8 12S6.23 7.05 3.81 6.28zM20.19 6.28C17.77 7.05 16 9.32 16 12s1.77 4.95 4.19 5.72C21.33 16.1 22 14.13 22 12s-.67-4.1-1.81-5.72zM14 12c0-3.28 1.97-6.09 4.79-7.33C17.01 3.02 14.63 2 12 2S6.99 3.02 5.21 4.67C8.03 5.91 10 8.72 10 12s-1.97 6.09-4.79 7.33C6.99 20.98 9.37 22 12 22s5.01-1.02 6.79-2.67C15.97 18.09 14 15.28 14 12z')),
      person: (g) => g.fill(new Path2D('M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z')),
    };
    const icon = (g, name, cx, cy, size, color) => { g.save(); g.fillStyle = color; g.strokeStyle = color; g.translate(cx - size / 2, cy - size / 2); g.scale(size / 24, size / 24); ICON[name](g); g.restore(); };
    const discTex = (name) => tex(512, 512, (g, w, h) => { g.fillStyle = '#f5f0e5'; g.fillRect(0, 0, w, h); icon(g, name, w / 2, h / 2, 250, '#1e5e43'); });
    const personTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#f5f0e5'; g.fillRect(0, 0, w, h); icon(g, 'person', w / 2, h / 2 + 8, 170, '#1e5e43'); });

    // a tiny real post, in the style of the cards in scenes 2 and 3: a colour band, a tag, a short title, a price or a detail
    const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const wrap = (g, text, max) => { const out = []; let line = ''; text.split(' ').forEach((w) => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; }); out.push(line); return out; };
    const postTex = (p) => tex(600, Math.round(600 * CH / CW), (g, w, h) => {
      g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, w, h);
      const bh = h * 0.3; g.fillStyle = p.col; g.fillRect(0, 0, w, bh);
      icon(g, p.icon, w * 0.64, bh * 0.56, 124, '#123b2b');
      const pad = w * 0.08; let y = bh + w * 0.13;
      g.textBaseline = 'alphabetic'; g.fillStyle = '#4b6a5b'; g.font = `700 ${w * 0.062}px Figtree, system-ui, sans-serif`;
      if ('letterSpacing' in g) g.letterSpacing = w * 0.008 + 'px';
      g.fillText(p.tag.toUpperCase(), pad, y);
      if ('letterSpacing' in g) g.letterSpacing = '0px';
      g.fillStyle = '#123b2b'; g.font = `600 ${w * 0.125}px Fraunces, Georgia, serif`;
      y += w * 0.15;
      wrap(g, p.title, w - pad * 2).slice(0, 3).forEach((ln, i) => g.fillText(ln, pad, y + i * w * 0.14));
      if (p.price) { g.font = `700 ${w * 0.14}px Figtree, system-ui, sans-serif`; g.fillText(p.price, pad, h - pad * 1.0); }
      if (p.chip) {
        g.font = `700 ${w * 0.08}px Figtree, system-ui, sans-serif`;
        const tw = g.measureText(p.chip).width, cw = tw + w * 0.11, ch = w * 0.14, cy = h - pad - ch;
        g.fillStyle = '#dfeadc'; rr(g, pad, cy, cw, ch, ch / 2); g.fill();
        g.fillStyle = '#1e5e43'; g.fillText(p.chip, pad + w * 0.05, cy + ch * 0.7);
      }
    });

    // soft shadows, drawn as blurred shapes on cards behind each object (one clay look, no hard shadows)
    const shadowCache = {};
    const blobTex = (w, h, r, blur) => {
      const key = [w, h, r, blur].join('_'); if (shadowCache[key]) return shadowCache[key];
      const K = 150, m = blur * 1.6, W = Math.ceil((w + 2 * m) * K), H = Math.ceil((h + 2 * m) * K), OFF = 2000;
      const t = tex(W, H, (g) => { g.shadowColor = '#000'; g.shadowBlur = blur * K; g.shadowOffsetX = OFF; g.fillStyle = '#000'; rr(g, m * K - OFF, m * K, w * K, h * K, r * K); g.fill(); });
      t.encoding = THREE.LinearEncoding; t.userData = { w: w + 2 * m, h: h + 2 * m }; return (shadowCache[key] = t);
    };
    const shadowMesh = (w, h, r, blur, opacity) => {
      const t = blobTex(w, h, r, blur);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(t.userData.w, t.userData.h), new THREE.MeshBasicMaterial({ map: t, color: 0x000000, transparent: true, opacity, depthWrite: false }));
      m.renderOrder = -1; return m;
    };

    // ---- a rounded flat shape, thick and soft-edged ----
    const roundRect = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
    // map a canvas texture onto an extruded shape's front and back faces (their UVs are the shape's own coordinates)
    const fitTo = (t, minX, minY, w, h) => { t.repeat.set(1 / w, 1 / h); t.offset.set(-minX / w, -minY / h); return t; };

    // ---- the check seal: a little scalloped badge with a check, a real object ----
    const VP = [[23, 12], [20.56, 9.21], [20.9, 5.52], [17.29, 4.7], [15.4, 1.5], [12, 2.96], [8.6, 1.5], [6.71, 4.69], [3.1, 5.5], [3.44, 9.2], [1, 12], [3.44, 14.79], [3.1, 18.49], [6.71, 19.31], [8.6, 22.5], [12, 21.03], [15.4, 22.49], [17.29, 19.3], [20.9, 18.48], [20.56, 14.79]];
    const sealGeo = {};
    const seal = (size) => {
      const sh = new THREE.Shape();
      VP.forEach((q, i) => { const x = (q[0] - 12) / 24 * size, y = (12 - q[1]) / 24 * size; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); });
      const g = new THREE.ExtrudeGeometry(sh, { depth: size * 0.1, bevelEnabled: true, bevelThickness: size * 0.045, bevelSize: size * 0.03, bevelSegments: 4, curveSegments: 1 });
      g.translate(0, 0, -size * 0.05);
      const grp = new THREE.Group(); grp.add(new THREE.Mesh(g, green));
      const pts = [[7.7, 12.4], [10.5, 15.1], [16.3, 9.3]].map((q) => new THREE.Vector3((q[0] - 12) / 24 * size, (12 - q[1]) / 24 * size, size * 0.105));
      const cp = new THREE.CurvePath(); cp.add(new THREE.LineCurve3(pts[0], pts[1])); cp.add(new THREE.LineCurve3(pts[1], pts[2]));
      const r = size * 0.055;
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(cp, 24, r, 12, false), cream));
      pts.forEach((q) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), cream); b.position.copy(q); grp.add(b); });
      return grp;
    };

    // ---- you ----
    const person = new THREE.Group(); person.scale.setScalar(PS); scene.add(person);
    const prof = [[0, 0], [0.49, 0], [0.545, 0.025], [0.568, 0.09], [0.565, 0.55], [0.54, 0.84], [0.475, 1.04], [0.365, 1.19], [0.2, 1.28], [0, 1.3]].map((q) => new THREE.Vector2(q[0], q[1]));
    person.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 80), clay));
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.41, 64, 40), clay); head.position.y = 1.78; person.add(head);
    const chest = seal(0.34); chest.position.set(0.24, 0.8, 0.52); chest.rotation.set(-0.05, 0.42, 0); chest.scale.setScalar(0.001); person.add(chest);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.3), new THREE.MeshBasicMaterial({ map: tex(256, 160, (g, w, h) => {
      g.translate(w / 2, h / 2); g.scale(1, h / w);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.9)'); gr.addColorStop(0.5, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(-w / 2, -w / 2, w, w);
    }), color: 0x000000, transparent: true, opacity: 0.6, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0.12, 0.004, 0.05); floor.renderOrder = -2; person.add(floor);

    // the ring: it passes over you, hugging you as it goes, and where it crosses your chest it leaves the check
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xfaf6ec, emissive: 0x8d8777, emissiveIntensity: 0.55, roughness: 0.7, transparent: true, opacity: 0 });
    const echoMat = ringMat.clone();
    const ringGeo = new THREE.TorusGeometry(1, 0.036, 20, 180);
    const ring = new THREE.Mesh(ringGeo, ringMat), echo = new THREE.Mesh(ringGeo, echoMat);
    ring.rotation.x = echo.rotation.x = Math.PI / 2; person.add(ring, echo);
    const surface = (y) => { // how wide you are at height y (your own shape), so the ring can follow it
      let r = 0; for (let i = 1; i < prof.length; i++) { const a = prof[i - 1], b = prof[i]; if (y >= a.y && y <= b.y) { r = a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y); break; } }
      const dy = y - 1.78; if (Math.abs(dy) < 0.41) r = Math.max(r, Math.sqrt(0.41 * 0.41 - dy * dy));
      return r;
    };
    const ringAt = (p, lag) => { // the ring's height and width, a little behind itself for the echo
      const q = clamp(p - lag), y = 2.75 - 2.9 * ease(q);
      let r = surface(y) + 0.075; if (y > 1.25 && y < 1.5) r = Math.max(r, 0.34); // the narrow of your neck
      return { y, r: Math.max(0.3, r), q };
    };

    // ---- the profiles: a disc that flips into a post ----
    const slots = POSTS.map((p, k) => {
      const slot = new THREE.Group(); scene.add(slot);
      const shadow = shadowMesh(DR * 2, DR * 2, DR, 0.2, 0.62); shadow.position.set(0.08, -0.12, -0.16); slot.add(shadow);
      const shadow2 = shadowMesh(CW, CH, 0.07, 0.2, 0.62); shadow2.position.set(0.09, -0.13, -0.16); shadow2.visible = false; slot.add(shadow2);
      // the disc: a thick coin with a soft rim
      const disc = new THREE.Group(); slot.add(disc);
      const T2 = 0.065, B = 0.032, lp = [new THREE.Vector2(0, T2)];
      lp.push(new THREE.Vector2(DR - B, T2));
      for (let i = 1; i <= 6; i++) { const a = i / 6 * Math.PI / 2; lp.push(new THREE.Vector2(DR - B + Math.sin(a) * B, T2 - B + Math.cos(a) * B)); }
      for (let i = 1; i <= 6; i++) { const a = i / 6 * Math.PI / 2; lp.push(new THREE.Vector2(DR - Math.cos(a) * B, -(T2 - B) - Math.sin(a) * B)); }
      lp.push(new THREE.Vector2(DR - B, -T2), new THREE.Vector2(0, -T2));
      const dg = new THREE.LatheGeometry(lp, 72); dg.rotateX(Math.PI / 2);
      disc.add(new THREE.Mesh(dg, clay));
      const face = new THREE.Mesh(new THREE.CircleGeometry(DR - B - 0.004, 72), new THREE.MeshStandardMaterial({ map: discTex(p.icon), roughness: 0.95 })); face.position.z = T2 + 0.001; disc.add(face);
      const ds = seal(0.27); ds.position.set(DR * 0.69, -DR * 0.69, T2 + 0.012); disc.add(ds);
      // the post: a thick card with a real little post on it, and your photo and check at its corner
      const card = new THREE.Group(); card.rotation.y = Math.PI; card.visible = false; slot.add(card);
      const D = 0.11;
      const cg = new THREE.ExtrudeGeometry(roundRect(CW, CH, 0.075), { depth: D, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 8 });
      cg.translate(0, 0, -D / 2);
      const pt = fitTo(postTex(p), -CW / 2, -CH / 2, CW, CH);
      card.add(new THREE.Mesh(cg, [new THREE.MeshStandardMaterial({ map: pt, roughness: 0.95 }), clay]));
      const av = new THREE.Group(); av.position.set(-CW / 2 + 0.04, CH / 2 - 0.04, D / 2 + 0.03); card.add(av);
      const ag = new THREE.CylinderGeometry(0.17, 0.17, 0.07, 48); ag.rotateX(Math.PI / 2); av.add(new THREE.Mesh(ag, clay));
      const avf = new THREE.Mesh(new THREE.CircleGeometry(0.162, 48), new THREE.MeshStandardMaterial({ map: personTex, roughness: 0.95 })); avf.position.z = 0.0355; av.add(avf);
      const ms = seal(0.155); ms.position.set(0.12, -0.125, 0.055); av.add(ms);
      return { slot, disc, card, shadow, shadow2, pos: [0, 0] };
    });

    // ---- bubbles: soft, thick, tail toward the profile ----
    const bubbles = [];
    const bubbleTextPx = 62;
    function makeBubble(text, tail, wOverride) {
      const m = document.createElement('canvas').getContext('2d');
      const TS = 520;
      m.font = `600 ${bubbleTextPx}px Figtree, system-ui, sans-serif`;
      const tw = text ? m.measureText(text).width / TS : 0;
      const W = wOverride || tw + 0.4, H = BH, r = H * 0.47, tl = TL, tb = 0.1;
      const hw = W / 2, hh = H / 2, s = new THREE.Shape();
      s.moveTo(-hw + r, -hh); s.lineTo(hw - r, -hh); s.absarc(hw - r, -hh + r, r, -Math.PI / 2, 0, false);
      s.lineTo(hw, hh - r); s.absarc(hw - r, hh - r, r, 0, Math.PI / 2, false);
      if (tail === 'up') { s.lineTo(tb, hh); s.lineTo(0, hh + tl); s.lineTo(-tb, hh); }
      s.lineTo(-hw + r, hh); s.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI, false);
      if (tail === 'left' || tail === 'right') { s.lineTo(-hw, tb); s.lineTo(-hw - tl, 0); s.lineTo(-hw, -tb); }
      s.lineTo(-hw, -hh + r); s.absarc(-hw + r, -hh + r, r, Math.PI, Math.PI * 1.5, false);
      let sh = s;
      if (tail === 'right') { // the same shape, turned around
        const pts = s.getPoints(24).map((q) => new THREE.Vector2(-q.x, q.y)).reverse(); sh = new THREE.Shape(pts);
      }
      const minX = -hw - (tail === 'left' ? tl : 0), maxX = hw + (tail === 'right' ? tl : 0), maxY = hh + (tail === 'up' ? tl : 0);
      const bw = maxX - minX, bhh = maxY + hh;
      const D = 0.07, geo = new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 8 });
      geo.translate(0, 0, -D / 2);
      const t = tex(Math.ceil(bw * TS), Math.ceil(bhh * TS), (g, w, h) => {
        g.fillStyle = '#f7f3e8'; g.fillRect(0, 0, w, h);
        if (text) { g.fillStyle = '#1e3f30'; g.font = `600 ${bubbleTextPx}px Figtree, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, (-minX) * TS, maxY * TS + 3); }
      });
      fitTo(t, minX, -hh, bw, bhh);
      const grp = new THREE.Group(), inner = new THREE.Group(); grp.add(inner);
      inner.add(new THREE.Mesh(geo, [new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), cream]));
      const sdw = shadowMesh(W, H, H * 0.47, 0.14, 0.6); sdw.position.set(0.06, -0.09, -0.13); inner.add(sdw);
      return { grp, inner, W, tail };
    }
    // the small empty bubble with three dots: your AI, listening
    let dotsB = null;

    // ---- layout: where everything stands for this screen shape ----
    const rig = { tall: null, lay: null, askData: [] };
    function layout() {
      const tall = isPhone(cv);
      if (rig.tall === tall) return;
      rig.tall = tall; const L = rig.lay = tall ? LAYOUT.tall : LAYOUT.wide;
      slots.forEach((o, k) => { o.pos = L.slots[k]; });
      bubbles.forEach((b) => { scene.remove(b.grp); b.grp.traverse((n) => { if (n.geometry) n.geometry.dispose(); }); });
      bubbles.length = 0;
      const k = L.bk;
      rig.askData = ASKS.map((text, a) => {
        const cfg = L.asks[a], slotK = ORDER[a], sp = L.slots[slotK];
        const popTail = cfg.pop[0] > 0 ? 'left' : 'right';   // while it waits beside you, its tail points at you
        const wait = makeBubble(text, popTail), docked = makeBubble(text, 'up'); // once docked, it points up at the post
        [wait, docked].forEach((b) => { b.grp.userData.k = k; scene.add(b.grp); bubbles.push(b); });
        // just under the post, the tip of its tail touching the post's lower edge
        const dock = [sp[0], sp[1] - CH / 2 - 0.02 - k * (TL + BH / 2)];
        return { wait, docked, cfg, slotK, dock };
      });
      if (dotsB) { scene.remove(dotsB.grp); dotsB.grp.traverse((n) => { if (n.geometry && n.geometry.type !== 'SphereGeometry') n.geometry.dispose(); }); }
      dotsB = makeBubble('', L.asks[0].pop[0] > 0 ? 'left' : 'right', 0.78); dotsB.grp.userData.k = k; scene.add(dotsB.grp);
      const dg = new THREE.SphereGeometry(0.036, 20, 14);
      dotsB.dots = [0, 1, 2].map((i) => { const d = new THREE.Mesh(dg, ink); d.position.set((i - 1) * 0.15, 0, 0.065); dotsB.inner.add(d); return d; });
      // camera: fit the box this layout needs
      const box = L.box, w = cv.clientWidth, h = cv.clientHeight;
      const tn = Math.tan(13 * Math.PI / 180), asp = w / h;
      const bw = box[1] - box[0], bhh = box[3] - box[2];
      const d = Math.max(bhh / (2 * tn), bw / (2 * tn * asp)) * 1.02, cy = (box[2] + box[3]) / 2, cx = (box[0] + box[1]) / 2;
      camera.position.set(cx, cy + 0.5, d); camera.lookAt(cx, cy, 0);
    }

    let lastW = 0, lastH = 0;
    function size() {
      const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false;
      if (w !== lastW || h !== lastH) {
        lastW = w; lastH = h; renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(w, h, false);
        camera.aspect = w / h; camera.updateProjectionMatrix(); rig.tall = null;
      }
      layout(); return true;
    }

    // ---- one frame, from the time alone ----
    const chestW = new THREE.Vector3();
    function frame(T, t) {
      if (!size()) return;
      // you
      person.scale.setScalar(PS * Math.max(0.001, back((T - 0.05) / 0.5)));
      // 1. the ring flows over you, tight to your shape; where it crosses your chest it leaves the check
      const rp = clamp((T - RING_AT) / RING_TIME);
      const R1 = ringAt(rp, 0), R2 = ringAt(rp, 0.075);
      const wob = Math.sin(rp * 9) * 0.05;
      ring.position.y = R1.y; ring.scale.set(R1.r, R1.r, 1); ring.rotation.set(Math.PI / 2 + wob, 0, wob * 0.8);
      echo.position.y = R2.y; echo.scale.set(R2.r * 1.015, R2.r * 1.015, 0.6); echo.rotation.set(Math.PI / 2 + wob * 0.8, 0, wob * 0.6);
      const vis = rp <= 0 || rp >= 1 ? 0 : Math.min(1, rp * 7, (1 - rp) * 6);
      ringMat.opacity = vis; echoMat.opacity = vis * 0.4;
      const tCross = RING_AT + RING_TIME * 0.5655;
      chest.scale.setScalar(Math.max(0.001, back((T - tCross) / 0.5)));
      person.updateMatrixWorld(true); chest.getWorldPosition(chestW);

      // 2, 3. profiles come out of your check, then turn toward you as your AI connects
      const lis = sm((T - LISTEN_AT) / 1.0);
      slots.forEach((o, k) => {
        const e = clamp((T - EMERGE[k]) / 1.05), ee = eout(e);
        const ak = ORDER.indexOf(k), A = ASK[ak], sp = o.pos;
        const cx = sp[0] * 0.55, cy = sp[1] + 0.35;
        const x = (1 - ee) * (1 - ee) * chestW.x + 2 * (1 - ee) * ee * cx + ee * ee * sp[0];
        const y = (1 - ee) * (1 - ee) * chestW.y + 2 * (1 - ee) * ee * cy + ee * ee * sp[1];
        o.bob = e >= 1 ? Math.sin(t * 1.1 + k * 1.7) * 0.035 : 0;
        o.slot.position.set(x, y + o.bob, chestW.z * (1 - ee) + 0.0);
        o.slot.scale.setScalar(Math.max(0.001, 0.12 + 0.88 * back(e)));
        o.slot.visible = e > 0;
        // 4. as the bubble lands, the profile flips into its post
        const f = clamp((T - (A + HOP_AFTER + HOP_TIME) ) / FLIP_TIME), fe = ease(f);
        const listen = REST_YAW + (LISTEN_YAW[k] - REST_YAW) * lis;
        const yaw = listen + (POST_YAW[k] - listen) * fe + (e >= 1 ? Math.sin(t * 0.8 + k) * 0.045 : 0);
        o.slot.rotation.set(Math.sin(lis * Math.PI) * -0.05, yaw + Math.PI * fe, 0);
        o.disc.visible = fe < 0.5; o.card.visible = fe >= 0.5;
        o.shadow.visible = fe < 0.5; o.shadow2.visible = fe >= 0.5;
      });

      // your AI, listening: a small empty bubble with three dots beside you; the first ask fills it
      const L = rig.lay, dBubble = dotsB;
      if (dBubble) {
        const s0 = back((T - LISTEN_AT) / 0.45) * (1 - sm((T - ASK[0]) / 0.22));
        dBubble.grp.visible = s0 > 0.002;
        const p0 = L.asks[0].pop, hw = dBubble.W / 2 * L.bk, ww = rig.askData[0].wait.W / 2 * L.bk;
        const px = p0[0] > 0 ? p0[0] - ww + hw : p0[0] + ww - hw;
        dBubble.grp.position.set(px, p0[1] + Math.sin(t * 1.6) * 0.012, 0.35);
        dBubble.grp.rotation.set(0, -0.12, 0);
        dBubble.grp.scale.setScalar(Math.max(0.001, s0 * L.bk));
        dBubble.dots.forEach((d, i) => { const ph = t * 5 - i * 0.7; d.position.y = Math.max(0, Math.sin(ph)) * 0.04; d.scale.setScalar(0.85 + 0.25 * Math.max(0, Math.sin(ph))); });
      }

      // 4. each ask pops up beside you, then hops to its profile and settles against it
      rig.askData.forEach((a, i) => {
        const A = ASK[i], cfg = a.cfg, o = slots[a.slotK];
        const vis = T >= A;
        const h = ease(clamp((T - A - HOP_AFTER) / HOP_TIME)), air = Math.sin(Math.PI * h);
        // the tail swings round to the profile in mid-air: the waiting bubble hands over to the docked one at the top of the hop
        a.wait.grp.visible = vis && h < 0.5;
        a.docked.grp.visible = vis && h >= 0.5;
        if (!vis) return;
        const pop = back((T - A) / 0.45);
        const landed = T - A - HOP_AFTER - HOP_TIME;
        const bob = landed > 0 ? o.bob : Math.sin(t * 1.7 + i) * 0.014;
        const z0 = 0.35, z1 = 0.12;
        const x = cfg.pop[0] + (a.dock[0] - cfg.pop[0]) * h + cfg.arc[0] * air;
        const y = cfg.pop[1] + (a.dock[1] - cfg.pop[1]) * h + cfg.arc[1] * air + bob;
        const z = z0 + (z1 - z0) * h + cfg.arc[2] * air * 0.5;
        // a stretch in the air, a soft squash as it lands
        const land = landed > 0 ? Math.exp(-7 * landed) * Math.sin(26 * landed) * 0.12 : 0;
        const sx = 1 + air * 0.06 - land * 0.6, sy = 1 - air * 0.07 + land;
        [a.wait, a.docked].forEach((b) => {
          b.grp.position.set(x, y, z);
          b.inner.scale.set(sx, sy, 1);
          b.grp.scale.setScalar(Math.max(0.001, pop * L.bk));
          b.grp.rotation.set(air * -0.08, -0.12, air * 0.04);
        });
      });

      renderer.render(scene, camera);
    }

    return { frame, dispose() { renderer.dispose(); } };
  }

  // ---------- the page around it ----------
  function ensureWorld() {
    if (S.world || S.building || S.failed) return;
    S.building = Promise.all([loadThree(), fontsReady()]).then(([THREE]) => {
      const w = build(THREE);
      if (!w) throw new Error('no webgl');
      S.world = w;
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail(); });
    }).catch(() => fail());
  }
  function fail() { S.failed = true; S.T = END; root.classList.add('s4-static'); render(); }

  function render() {
    const T = S.T;
    let cur = 0; for (let i = 0; i < STEP_AT.length; i++) if (T >= STEP_AT[i]) cur = i;
    stepEls.forEach((el, k) => setClass(el, 's4-st' + (k === cur ? ' cur' : '')));
    setClass(play, 's4-play' + (T >= 14.8 ? ' end' : ''));
    setClass(fh, 's4-fh' + (T >= 15.4 ? ' v' : ''));
    setClass(fs, 's4-fs' + (T >= 16.0 ? ' v' : ''));
    const showBtn = T >= 16.6;
    setClass(btn, 's4-btn' + (showBtn ? ' v' : '')); btn.tabIndex = showBtn ? 0 : -1;
    const showRp = T >= 18.0;
    setClass(rp, 's4-rp' + (showRp ? ' v' : '')); rp.tabIndex = showRp ? 0 : -1;
  }

  rp.addEventListener('click', () => { if (!S.active) return; S.T = 0; S.failed = false; root.classList.remove('s4-static'); ensureWorld(); render(); btn.blur(); });

  render();
  const api = {
    root,
    preloadThree() { if (!still) loadThree().catch(() => {}); },
    enter() { S.active = true; if (S.T < END) ensureWorld(); render(); },
    leave() { S.active = false; },
    tick(dt) {
      if (!S.active) return;
      S.t += dt;
      if (S.T < END && (S.world || still)) S.T = Math.min(END, S.T + dt);
      render();
      // once it has ended, the picture is faded out: one last frame, then nothing left to draw
      if (S.world) {
        if (S.T < END) { S.world.frame(S.T, S.t); S._drewEnd = false; }
        else if (!S._drewEnd) { S.world.frame(END, S.t); S._drewEnd = true; }
      }
    },
    // a scroll down on scene 4 fast-forwards to the ending; once it is there, the deck moves on
    down() { if (S.T < END) { S.T = END; render(); return true; } return false; },
    up() { return false; },
    finish() { if (S.T < END) { S.T = END; render(); } },
    hold() {},
  };
  return api;
}
