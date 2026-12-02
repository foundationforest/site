// The deck: one scene per screen, one gesture to the next.
//
// A scene is { el, api }. api.enter({ returning }) / api.leave() start and pause it, api.tick(dt) runs it,
// and api.down() / api.up() let a scene use a gesture itself (scene 1 moves a line, scene 4 fast-forwards)
// before the deck moves on. They return true when they used it.

const LOCK_MS = 900;      // after a move, wait for the new scene to settle
const BURST_GAP = 170;    // wheel events closer together than this are one flick (trackpad momentum included)
const FLICK = 6;          // how much wheel movement counts as a deliberate flick
const SWIPE = 28;         // finger travel that counts as a swipe

export function createDeck({ stage, scenes, footer, onEnter }) {
  let i = 0, footerOn = false, lockUntil = 0, heldUntil = 0, last = 0, started = false;
  const visited = scenes.map(() => false);
  const cur = () => scenes[i].api;
  const locked = () => performance.now() < lockUntil;

  function place() {
    scenes.forEach((s, k) => { s.el.dataset.pos = k < i ? 'before' : k > i ? 'after' : 'on'; });
    stage.classList.toggle('foot-on', footerOn);
    footer.setAttribute('aria-hidden', 'false');
  }

  function show(n) {
    if (n === i && started) return;
    if (started) scenes[i].api.leave();
    const from = i; i = n;
    place();
    scenes[n].api.enter({ returning: visited[n], from });
    visited[n] = true;
    started = true;
    onEnter && onEnter(n);
  }

  function move(n) { lockUntil = performance.now() + LOCK_MS; show(n); }

  // one gesture: a scene may use it first, then the deck moves on
  function gesture(dir) {
    if (locked()) return;
    const api = cur();
    if (dir > 0) {
      if (footerOn) return;
      if (api.down()) return;
      if (i < scenes.length - 1) move(i + 1);
      else { footerOn = true; lockUntil = performance.now() + 600; place(); }
    } else {
      if (footerOn) { footerOn = false; lockUntil = performance.now() + 600; place(); return; }
      if (api.up()) return;
      if (i > 0) move(i - 1);
    }
  }

  // ---- scroll wheel and trackpad: one flick is one gesture, and momentum never adds a second ----
  let burst = { sum: 0, fired: false, at: 0 };
  stage.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return; // pinch to zoom keeps working
    e.preventDefault();
    const now = performance.now(), gap = now - burst.at; burst.at = now;
    if (gap > BURST_GAP) { burst.sum = 0; burst.fired = false; }
    if (burst.fired) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    burst.sum += e.deltaY * unit;
    if (Math.abs(burst.sum) >= FLICK) { burst.fired = true; gesture(burst.sum > 0 ? 1 : -1); }
  }, { passive: false });

  // ---- keys ----
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    const onControl = e.target.closest && e.target.closest('a, button, input, select, textarea');
    let dir = 0;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') dir = 1;
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') dir = -1;
    else if (e.key === ' ' && !onControl) dir = e.shiftKey ? -1 : 1;
    if (!dir) return;
    e.preventDefault();
    gesture(dir);
  });

  // ---- touch and press: a swipe is one gesture; press and hold pauses scene 1 ----
  let pd = null, holdT = 0;
  const held = () => performance.now() < heldUntil;
  let paused = false;
  const release = () => { clearTimeout(holdT); if (paused) { paused = false; cur().hold && cur().hold(false); heldUntil = performance.now() + 350; } };
  stage.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    pd = { y: e.clientY, touch: e.pointerType !== 'mouse', moved: false, swiped: false };
    clearTimeout(holdT);
    holdT = setTimeout(() => { if (pd && !pd.moved && cur().hold) { paused = true; cur().hold(true); } }, 220);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!pd) return;
    const dy = e.clientY - pd.y;
    if (Math.abs(dy) > 8 && !pd.moved) { pd.moved = true; clearTimeout(holdT); if (paused) { paused = false; cur().hold(false); } }
    if (pd.touch && !pd.swiped && Math.abs(dy) > SWIPE) { pd.swiped = true; heldUntil = performance.now() + 400; gesture(dy < 0 ? 1 : -1); }
  });
  const up = () => { release(); pd = null; };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
  stage.addEventListener('pointerleave', up);
  stage.addEventListener('contextmenu', (e) => { if (i === 0) e.preventDefault(); });

  // ---- keyboard users tabbing into a scene bring it on screen ----
  stage.addEventListener('focusin', (e) => {
    const k = scenes.findIndex((s) => s.el.contains(e.target));
    if (k >= 0 && k !== i) { lockUntil = 0; footerOn = false; move(k); }
    if (footer.contains(e.target) && i !== scenes.length - 1) { footerOn = true; move(scenes.length - 1); }
    else if (footer.contains(e.target)) { footerOn = true; place(); }
    if (k >= 0 && scenes[k].api.reveal) scenes[k].api.reveal(e.target);
  });

  // the footer's height decides how far the last scene slides up to make room for it
  function measure() { stage.style.setProperty('--foot-h', footer.offsetHeight + 'px'); }
  new ResizeObserver(measure).observe(footer);
  measure();

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (started && !document.hidden) cur().tick(dt);
  }

  return {
    start() { last = performance.now(); show(0); requestAnimationFrame(frame); },
    held,
    goTo: move,
  };
}
