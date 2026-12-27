// Level 9: showers of acid rain. The umbrella (or a beam overhead) keeps it off; the enemies cover their heads and wait.
import { Ctx } from './assets'; import { World } from './world'; import { rnd, clamp, txt, INK } from './fx'; import { sfx } from './audio';
const WARN = 2.4, POUR = 5;
/** open umbrella, held at the origin, in the units of the drawings; k 0..1 is how far it is open */
export function umbrella(c: Ctx, k: number) {
  const R = 60 + 280 * k, h = 230 - 40 * k, y = -190; c.lineJoin = c.lineCap = 'round'; for (const [l, q] of [[30, INK], [14, '#c98a3a']] as [number, string][]) { c.strokeStyle = q; c.lineWidth = l; c.beginPath(); c.moveTo(0, y - h - 26); c.lineTo(0, 34); c.quadraticCurveTo(-4, 78, -44, 60); c.stroke(); }
  const e = [-1, -.55, 0, .55, 1], C = ['#8a1ee6', '#ffcf33', '#8a1ee6', '#ffcf33']; c.strokeStyle = INK; c.lineWidth = 15;
  for (let i = 0; i < 4; i++) { const a = e[i] * R, b = e[i + 1] * R; c.beginPath(); c.moveTo(0, y - h); c.quadraticCurveTo(a * .95, y - h * .86, a, y); c.quadraticCurveTo((a + b) / 2, y - 46 * k - 8, b, y); c.quadraticCurveTo(b * .95, y - h * .86, 0, y - h); c.closePath(); c.fillStyle = C[i]; c.fill(); c.stroke(); }
}
export class Rain {
  st: 'dry' | 'warn' | 'pour' = 'dry'; t = 0; wait = 5; time = 0; wet = 0; n = 0;
  covered(w: World, x: number, y: number) { return w.plats.some(q => q.y < -200 && q.y < y - 100 && x > q.x && x < q.x + q.w); }
  update(w: World, dt: number) {
    this.t += dt; this.time += dt; const p = w.p, to = (s: Rain['st']) => { this.st = s; this.t = 0; }; w.acid = this.st === 'pour';
    if (this.st === 'dry') { this.wet = 0; if (this.t > this.wait && p.ctl) { to('warn'); sfx('zap', .5, .5); } return; }
    if (this.st === 'warn') { if (this.t > WARN) { to('pour'); this.n++; } return; }
    if (Math.floor(this.t / .55) !== Math.floor((this.t - dt) / .55)) sfx('rain', .8); if (this.t > POUR || !p.ctl) { to('dry'); this.wait = rnd(11, 15); w.acid = false; return; }
    if (p.umb || p.inv > 0 || p.st === 'super' || p.st === 'dead' || this.covered(w, p.x, p.y)) { this.wet = Math.max(0, this.wet - dt * 2); return; }
    this.wet += dt; if (Math.random() < .5) w.fx.add({ x: p.x + rnd(-30, 30), y: p.y - rnd(90, 160), vx: 0, vy: -70, r: rnd(5, 10), d: .5, col: '#c8ff7a' }); if (this.wet > 1.15) { this.wet = 0; p.hurt(w, 0); }
  }
  /** in world coordinates: x from cam to cam + W, the floor at 0 and the sky at -top */
  draw(c: Ctx, w: World, cam: number, W: number, top: number, low: number) {
    const k = this.st === 'warn' ? clamp(this.t, 0, 1) * .6 : this.st === 'pour' ? Math.min(1, .6 + this.t * 2, (POUR - this.t) * 2) : 0; if (!k) return; c.fillStyle = `rgba(40,80,10,${.3 * k})`; c.fillRect(cam - 20, -top - 20, W + 40, top + low + 40);
    c.fillStyle = `rgba(52,74,34,${.95 * Math.min(1, k * 1.6)})`; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(cam - 40, -top - 60); for (let i = 0; i <= 12; i++) { const x = cam - 40 + (W + 80) * i / 12, y = -top - 60 + (70 + Math.sin(i * 2.3 + this.time) * 12) * Math.min(1, k * 1.6); c.quadraticCurveTo(x - (W + 80) / 24, y + 52, x, y); } c.lineTo(cam + W + 40, -top - 60); c.closePath(); c.fill(); c.stroke(); if (this.st !== 'pour') return;
    const p = w.p, roofs = w.plats.filter(q => q.y < -200 && q.x < cam + W && q.x + q.w > cam); c.lineCap = 'round'; const N = Math.round(W / 6), hash = (v: number) => { const q = Math.sin(v) * 43758.5453; return q - Math.floor(q); }, H = top + 60, splash: number[][] = [];
    for (let i = 0; i < N; i++) { const a = hash(i * 12.9898 + 1), v = this.time * (1.5 + a * .5) + a * 7, u = v % 1, x = cam + hash(i * 78.233 + Math.floor(v) * 37.719) * W, y = -top - 40 + u * H * 1.02; let stop = 0; for (const q of roofs) if (x > q.x - 8 && x < q.x + q.w + 8) stop = Math.min(stop, q.y); if (p.umb && Math.abs(x - p.x - p.face * 22) < 84) stop = Math.min(stop, p.y - 205);
      if (y > stop) { if (y < stop + 90) splash.push([x, stop]); continue; } c.strokeStyle = i % 3 ? 'rgba(190,255,90,.85)' : 'rgba(120,220,40,.9)'; c.lineWidth = 3 + a * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, Math.max(y - 46, -top - 60)); c.stroke(); }
    c.strokeStyle = 'rgba(200,255,110,.9)'; c.lineWidth = 3; for (const [x, y] of splash) { c.beginPath(); c.moveTo(x - 5, y - 4); c.lineTo(x - 13, y - 14); c.moveTo(x + 5, y - 4); c.lineTo(x + 13, y - 14); c.stroke(); }
  }
  banner(c: Ctx, W: number, H: number, touch: boolean, umb: boolean) { if (this.st === 'dry' || umb && this.st === 'pour') return; const f = Math.floor(this.time * 5) % 2; txt(c, '¡LLUVIA ÁCIDA!', W / 2, H * .24, 60, f ? '#c8ff4a' : '#ffcf33', 'center', 13); if (!umb) txt(c, touch ? 'Mantén el botón PARAGUAS' : 'Mantén la tecla U: ¡paraguas!', W / 2, H * .24 + 52, 32); }
}
