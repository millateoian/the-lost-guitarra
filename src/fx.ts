import { Ctx } from './assets';
export const FONT = "'Luckiest Guy'", HAND = "'Patrick Hand'", INK = '#120812';
export const rnd = (a: number, b: number) => a + Math.random() * (b - a), clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v, pick = <T>(a: T[]) => a[Math.random() * a.length | 0];
export function txt(c: Ctx, s: string, x: number, y: number, size: number, fill = '#fff3d6', align: CanvasTextAlign = 'center', stroke = size * .2, font = FONT) {
  if (font === FONT) s = s.toUpperCase(); // its lowercase is a jumpy small-caps
  c.font = `${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (stroke) { c.strokeStyle = INK; c.lineWidth = stroke; c.strokeText(s, x, y); } c.fillStyle = fill; c.fillText(s, x, y);
}
export function star(c: Ctx, x: number, y: number, r: number, n: number, rot: number, fill: string, k = .5, lw = 5) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } }
export function wrap(c: Ctx, s: string, w: number) { const out: string[] = []; let l = ''; for (const q of s.split(' ')) { if (l && c.measureText(l + ' ' + q).width > w) { out.push(l); l = q; } else l = l ? l + ' ' + q : q; } if (l) out.push(l); return out; }
export function heart(c: Ctx, x: number, y: number, s: number, full: boolean) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 11); c.bezierCurveTo(-20, -3, -12, -16, 0, -7); c.bezierCurveTo(12, -16, 20, -3, 0, 11); c.closePath(); c.fillStyle = full ? '#ff3b3b' : '#4a3a48'; c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.fill(); if (full) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-6, -5, 3, 2, -.6, 0, 7); c.fill(); } c.restore(); }
/** guitar pick */
export function pua(c: Ctx, x: number, y: number, s: number, rot: number, col = '#ffcf33') { c.save(); c.translate(x, y); c.scale(s * Math.cos(rot), s); c.beginPath(); c.moveTo(0, 15); c.quadraticCurveTo(-18, -6, -13, -11); c.quadraticCurveTo(0, -17, 13, -11); c.quadraticCurveTo(18, -6, 0, 15); c.closePath(); c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); c.fillStyle = col; c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-5, -7, 3.5, 2, -.4, 0, 7); c.fill(); c.restore(); }
type P = { k: string; x: number; y: number; vx: number; vy: number; g: number; t: number; d: number; r: number; rot: number; vr: number; col: string; s?: string };
export class Fx {
  list: P[] = []; shake = 0;
  add(o: Partial<P>) { if (this.list.length < 220) this.list.push({ k: 'dust', x: 0, y: 0, vx: 0, vy: 0, g: 0, t: 0, d: .4, r: 12, rot: 0, vr: 0, col: '#fff', ...o }); }
  dust(x: number, y: number, n = 4, col = '#f3e3cf') { for (let i = 0; i < n; i++) this.add({ x: x + rnd(-18, 18), y: y - rnd(0, 8), vx: rnd(-110, 110), vy: rnd(-90, -10), r: rnd(9, 18), d: rnd(.25, .5), col }); }
  poof(x: number, y: number, r = 90, col = '#f7f0ff') { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; this.add({ x: x + Math.cos(a) * r * .3, y: y + Math.sin(a) * r * .4, vx: Math.cos(a) * r * 2.6, vy: Math.sin(a) * r * 2.4, r: rnd(r * .22, r * .42), d: rnd(.35, .65), col }); } }
  hit(x: number, y: number, big = false) { this.add({ k: 'star', x, y, r: big ? 92 : 58, d: big ? .24 : .17, rot: rnd(0, 6), col: big ? '#ff9d1f' : '#ffd83a' }); for (let i = 0; i < (big ? 9 : 5); i++) { const a = rnd(0, 6.28), v = rnd(260, 620); this.add({ k: 'line', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, d: rnd(.14, .26), r: rnd(5, 9), col: '#fff3b0' }); }
    if (big) this.add({ k: 'word', x: x + rnd(-30, 30), y: y - 80, vy: -70, d: .6, r: 46, rot: rnd(-.2, .2), s: pick(['¡POW!', '¡ZAS!', '¡PUM!', '¡BAM!', '¡TOMA!']), col: pick(['#ffd83a', '#ff7a3a', '#8dff6a', '#ff5ea8']) }); }
  drops(x: number, y: number, n = 10, col = '#8dff3a', up = 520) { for (let i = 0; i < n; i++) this.add({ k: 'drop', x: x + rnd(-26, 26), y, vx: rnd(-220, 220), vy: rnd(-up, -up * .3), g: 1500, r: rnd(5, 12), d: rnd(.5, .9), col }); }
  update(dt: number) { this.shake = Math.max(0, this.shake - dt * 40); for (const p of this.list) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.k === 'dust') { p.vx *= .93; p.vy *= .93; } } this.list = this.list.filter(p => p.t < p.d); }
  draw(c: Ctx) { for (const p of this.list) { const u = p.t / p.d; c.save();
    if (p.k === 'dust') { c.globalAlpha = (1 - u) * .95; c.fillStyle = p.col; c.strokeStyle = 'rgba(30,14,30,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, p.r * (.6 + u * .9), 0, 7); c.fill(); c.stroke(); }
    else if (p.k === 'star') { const r = p.r * (.55 + Math.min(1, u * 3) * .55); star(c, p.x, p.y, r, 9, p.rot, p.col, .55, 6); star(c, p.x, p.y, r * .55, 8, p.rot + .3, '#fffbe6', .55, 0); }
    else if (p.k === 'line') { c.strokeStyle = p.col; c.lineWidth = p.r * (1 - u); c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .05, p.y - p.vy * .05); c.stroke(); }
    else if (p.k === 'drop') { c.fillStyle = p.col; c.strokeStyle = '#1d5a10'; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, p.r * (1 - u * .5), 0, 7); c.fill(); c.stroke(); }
    else if (p.k === 'word') { c.translate(p.x, p.y); c.rotate(p.rot); const s = u < .2 ? .5 + u * 3.5 : 1.2 - (u - .2) * .25; c.scale(s, s); c.globalAlpha = u > .75 ? (1 - u) * 4 : 1; txt(c, p.s!, 0, 0, p.r, p.col); }
    else if (p.k === 'puddle') { c.globalAlpha = 1 - u; c.fillStyle = p.col; c.beginPath(); c.ellipse(p.x, p.y, p.r, 7, 0, 0, 7); c.fill(); }
    c.restore(); } }
}
