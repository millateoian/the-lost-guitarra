import { unlock } from './audio';
export type Btn = 'jump' | 'punch' | 'kick' | 'dash' | 'super' | 'umb' | 'pause' | 'ok' | 'up' | 'down' | 'left' | 'right';
const down = new Set<string>(), pressed = new Map<string, number>(); let clock = 0;
export const st = { x: 0, y: 0, touch: matchMedia('(pointer:coarse)').matches };
const KEYS: Record<string, Btn[]> = { KeyA: ['left'], ArrowLeft: ['left'], KeyD: ['right'], ArrowRight: ['right'], KeyW: ['jump', 'up'], ArrowUp: ['jump', 'up'], Space: ['jump', 'ok'], KeyS: ['down'], ArrowDown: ['down'],
  KeyJ: ['punch', 'ok'], KeyX: ['punch', 'ok'], KeyK: ['kick'], KeyC: ['kick'], ShiftLeft: ['dash'], ShiftRight: ['dash'], KeyI: ['dash'], KeyU: ['umb'], KeyE: ['umb'], KeyL: ['super'], KeyV: ['super'], KeyQ: ['super'], Enter: ['ok'], Escape: ['pause'], KeyP: ['pause'] };
const press = (b: string, id: string) => { if (![...down].some(d => d.startsWith(b + ':'))) pressed.set(b, clock); down.add(b + ':' + id); }, rel = (b: string, id: string) => down.delete(b + ':' + id);
export const held = (b: Btn) => { for (const d of down) if (d.startsWith(b + ':')) return true; return false; };
/** true once per press; presses are remembered a moment so that none gets lost while an animation ends */
export function hit(b: Btn, buffer = .13) { const t = pressed.get(b); if (t === undefined || clock - t > buffer) return false; pressed.delete(b); return true; }
export const d3 = { on: false }; // level 19 walks in all directions: up is a direction, not a jump
export const clear = () => pressed.clear();
addEventListener('keydown', e => { unlock(); if (KEYS[e.code]) { e.preventDefault(); st.touch = false; if (!e.repeat) KEYS[e.code].forEach(b => { if (!(d3.on && b === 'jump' && e.code !== 'Space')) press(b, e.code); }); } });
addEventListener('keyup', e => KEYS[e.code]?.forEach(b => rel(b, e.code)));
addEventListener('blur', () => { down.clear(); own.clear(); stick.on = false; });
// ---- touch: the stick appears wherever the left thumb lands, buttons on the right
// `on` says if it is in use: never tell it from the id, iPads number their touches with negative ids too
export const stick = { on: false, id: 0, bx: 0, by: 0, x: 0, y: 0 };
export type TB = { b: Btn; x: number; y: number; r: number; label: string; col: string };
export let buttons: TB[] = []; export const setButtons = (b: TB[]) => buttons = b;
export const taps: { x: number; y: number }[] = []; let cssToView = (x: number, y: number) => ({ x, y }); export const setMap = (f: typeof cssToView) => cssToView = f;
const own = new Map<number, Btn>(); export let playing = { on: false, w: 1280 };
const find = (p: { x: number; y: number }) => { let best: TB | null = null, d = 1e9; for (const b of buttons) { const q = Math.hypot(p.x - b.x, p.y - b.y) - b.r; if (q < 26 && q < d) { d = q; best = b; } } return best; };
const c = document.getElementById('c')!;
c.addEventListener('pointerdown', e => { e.preventDefault(); unlock(); const p = cssToView(e.clientX, e.clientY); if (e.pointerType !== 'mouse') st.touch = true; else { st.touch = false; if (playing.on && !e.button && !find(p)) { press('punch', 'm'); own.set(e.pointerId, 'punch'); return; } if (playing.on && e.button === 2) { press('kick', 'm'); own.set(e.pointerId, 'kick'); return; } }
  taps.push(p); if (!playing.on) return; const b = find(p); if (b) { press(b.b, 't' + e.pointerId); own.set(e.pointerId, b.b); }
  else if (p.x < playing.w * .45) { stick.on = true; stick.id = e.pointerId; stick.bx = stick.x = p.x; stick.by = stick.y = p.y; } });
addEventListener('pointermove', e => { const p = cssToView(e.clientX, e.clientY); if (stick.on && e.pointerId === stick.id) { stick.x = p.x; stick.y = p.y; const d = Math.hypot(p.x - stick.bx, p.y - stick.by); if (d > 70) { stick.bx += (p.x - stick.bx) * (1 - 70 / d); stick.by += (p.y - stick.by) * (1 - 70 / d); } return; }
  const o = own.get(e.pointerId); if (o && e.pointerType !== 'mouse') { const b = find(p); if (b && b.b !== o) { rel(o, 't' + e.pointerId); press(b.b, 't' + e.pointerId); own.set(e.pointerId, b.b); } } });
const up = (e: PointerEvent) => { if (e.pointerId === stick.id) stick.on = false; const o = own.get(e.pointerId); if (o) { rel(o, 't' + e.pointerId); rel(o, 'm'); own.delete(e.pointerId); } };
addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', e => e.preventDefault());
for (const t of ['touchstart', 'touchmove', 'touchend', 'gesturestart']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
// ---- gamepad
const PAD: [number, Btn[]][] = [[0, ['jump', 'ok']], [2, ['punch']], [3, ['kick']], [1, ['dash']], [5, ['dash']], [4, ['super']], [7, ['super']], [6, ['umb']], [9, ['pause', 'ok']], [12, ['up']], [13, ['down']], [14, ['left']], [15, ['right']]]; const pd: boolean[] = [];
export function poll(dt: number) {
  clock += dt; let x = (held('right') ? 1 : 0) - (held('left') ? 1 : 0), y = (held('down') ? 1 : 0) - (held('up') ? 1 : 0);
  if (stick.on) { const dx = stick.x - stick.bx, dy = stick.y - stick.by; if (Math.abs(dx) > 14) x = Math.sign(dx) * Math.min(1, Math.abs(dx) / 42); if (dy > 40 && dy > Math.abs(dx)) y = 1; if (dy < -40) y = -1; }
  const g = navigator.getGamepads?.()[0]; if (g) { PAD.forEach(([i, bs]) => { const d = !!g.buttons[i]?.pressed; if (d !== !!pd[i]) { pd[i] = d; bs.forEach(b => d ? press(b, 'g') : rel(b, 'g')); if (d) unlock(); } }); if (Math.abs(g.axes[0]) > .3) x = g.axes[0]; if (Math.abs(g.axes[1]) > .5) y = Math.sign(g.axes[1]); }
  st.x = x; st.y = y;
}
export const endFrame = () => { taps.length = 0; };
