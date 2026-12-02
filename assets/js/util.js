// Small helpers the scenes share.

export const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const eout = (x) => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
export const back = (x) => { x = clamp(x); const c = 1.5; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const mix = (a, b, m) => a + (b - a) * m;

// Sets a className only when it changed, so a scene can describe itself every frame cheaply.
export function setClass(el, value) {
  if (el._cls !== value) { el._cls = value; el.className = value; }
}
export function setText(el, value) {
  if (el._txt !== value) { el._txt = value; el.textContent = value; }
}

// The CSS decides what counts as a phone (a container query on the scene's frame), and exposes the answer
// as a custom property on the scene's canvas, so the drawing code and the layout can never disagree.
export function isPhone(el) {
  return getComputedStyle(el).getPropertyValue('--phone').trim() === '1';
}

// Fonts the drawing code needs before it measures or paints text.
export function fontsReady() {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  return Promise.all([
    document.fonts.load("600 40px Fraunces"),
    document.fonts.load("500 40px Fraunces"),
    document.fonts.load("600 40px Figtree"),
    document.fonts.load("500 40px Figtree"),
  ]).catch(() => {});
}
