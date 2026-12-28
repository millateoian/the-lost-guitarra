// Level 11: the bomb in the bank. A clock runs during the whole level; at the end three wires must be cut in the order 82 says.
import { Ctx } from './assets'; import { World } from './world'; import { END } from './levels'; import { rnd, clamp, txt, INK, HAND } from './fx'; import { sfx } from './audio'; import * as I from './input';
/** seconds on the clock when the level (or a checkpoint) begins */
const TIME = [165, 130, 95, 65]; export const BOMB = END - 210;
const COL: Record<string, string> = { AZUL: '#2b3bff', ROJO: '#ff2020', VERDE: '#14e03c' };
const mix = <T>(a: T[]) => a.map(v => [Math.random(), v] as [number, T]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
export const clock = (s: number) => { const n = Math.max(0, Math.ceil(s)); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); };
export class Bomb {
  st: 'tick' | 'wires' | 'off' | 'boom' = 'tick'; t = 0; left: number; time = 0; wires = mix(Object.keys(COL)); order = mix(Object.keys(COL)); cut: string[] = []; sel = 1; bad = 0; pop = 0;
  constructor(check: number, falls: number) { this.left = TIME[check] + Math.min(3, falls) * 20; }
  go(s: Bomb['st']) { this.st = s; this.t = 0; }
  /** the clock; true once, when it explodes */
  tick(dt: number) {
    this.t += dt; this.time += dt; this.bad -= dt; this.pop -= dt; if (this.st === 'off' || this.st === 'boom') return false; const a = this.left; this.left -= dt;
    const every = this.left < 10 ? .5 : this.left < 30 ? 1 : 0; if (every && Math.floor(a / every) !== Math.floor(this.left / every)) sfx('ui', 1.1, this.left < 10 ? 2 : 1.5);
    if (this.left <= 0) { this.left = 0; this.go('boom'); return true; } return false;
  }
  /** the three wires: left and right to choose, punch (or a finger) to cut; true once, when the last one is cut */
  play(W: number, H: number) {
    if (this.st !== 'wires' || this.t < .5) return false; let go = -1;
    if (I.hit('left')) { this.sel = (this.sel + 2) % 3; sfx('ui'); } if (I.hit('right')) { this.sel = (this.sel + 1) % 3; sfx('ui'); }
    if (I.hit('punch') || I.hit('kick') || I.hit('ok')) go = this.sel; for (const q of I.taps) for (let i = 0; i < 3; i++) if (Math.abs(q.x - this.wx(i, W)) < 62 && Math.abs(q.y - H * .5) < 170) { this.sel = i; go = i; }
    if (go < 0) return false; I.clear(); const k = this.wires[go]; if (this.cut.includes(k)) return false;
    if (k !== this.order[this.cut.length]) { this.left = Math.max(.1, this.left - 10); this.bad = 1; sfx('hurt'); return false; }
    this.cut.push(k); this.pop = .35; sfx('hit', 1, 1.6); sfx('zap', .6, 1.3); if (this.cut.length < 3) return false; this.go('off'); return true;
  }
  wx(i: number, W: number) { return W / 2 + (i - 1) * 130; }
  /** the vault door at the end of the bank and the bomb in front of it (world coordinates) */
  draw(c: Ctx, cam: number, W: number, time: number, open: boolean) {
    const x = BOMB; if (x > cam + W + 400) return; c.save(); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK;
    c.lineWidth = 9; c.fillStyle = '#5d6f80'; c.beginPath(); c.roundRect(x - 60, -420, 330, 424, 14); c.fill(); c.stroke(); const q = (r: number, f: string, l = 7) => { c.fillStyle = f; c.lineWidth = l; c.beginPath(); c.arc(x + 105, -205, r, 0, 7); c.fill(); c.stroke(); };
    q(150, '#8fa3b5', 9); q(122, '#b9c9d6'); for (let i = 0; i < 12; i++) { const a = i * .5236; c.fillStyle = '#5d6f80'; c.lineWidth = 4; c.beginPath(); c.arc(x + 105 + Math.cos(a) * 136, -205 + Math.sin(a) * 136, 7, 0, 7); c.fill(); c.stroke(); }
    for (const [l, k] of [[20, INK], [10, '#f0b52a']] as [number, string][]) { c.strokeStyle = k; c.lineWidth = l; for (let i = 0; i < 4; i++) { const a = i * .785 + .3; c.beginPath(); c.moveTo(x + 105 - Math.cos(a) * 74, -205 - Math.sin(a) * 74); c.lineTo(x + 105 + Math.cos(a) * 74, -205 + Math.sin(a) * 74); c.stroke(); } } c.strokeStyle = INK; q(26, '#f0b52a');
    c.fillStyle = 'rgba(40,14,40,.28)'; c.beginPath(); c.ellipse(x, 4, 96, 16, 0, 0, 7); c.fill(); const sh = this.st === 'tick' && this.left < 30 ? 2 : 0; c.translate(x + rnd(-sh, sh), -58 + rnd(-sh, sh)); this.body(c, .62, time); c.restore();
    if (open && this.st === 'tick') { const y = -205 + Math.sin(time * 6) * 8; c.fillStyle = '#ffcf33'; c.strokeStyle = INK; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 30, y); c.lineTo(x + 30, y); c.lineTo(x, y + 40); c.closePath(); c.stroke(); c.fill(); }
  }
  /** three red sticks tied together, with a clock and the wires; centred on the origin */
  body(c: Ctx, s: number, time: number) {
    c.save(); c.scale(s, s); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; for (let i = -1.5; i < 2; i++) { c.fillStyle = i % 2 === .5 ? '#d8261c' : '#e8392c'; c.lineWidth = 8; c.beginPath(); c.roundRect(i * 58 - 29, -92, 58, 184, 12); c.fill(); c.stroke(); c.fillStyle = '#ff8a72'; c.fillRect(i * 58 - 17, -76, 9, 150); }
    c.fillStyle = '#2e2433'; c.lineWidth = 7; for (const y of [-62, 50]) { c.beginPath(); c.rect(-120, y, 240, 20); c.fill(); c.stroke(); }
    this.wires.forEach((k, i) => { const x = (i - 1) * 46, on = !this.cut.includes(k); for (const [l, q] of [[17, INK], [9, COL[k]]] as [number, string][]) { c.strokeStyle = q; c.lineWidth = l; c.beginPath(); c.moveTo(x, -50); if (on) c.bezierCurveTo(x - 14, -120, x + 46, -150, x + 64, -96); else c.quadraticCurveTo(x - 10, -96, x - 24, -112); c.stroke(); } });
    c.strokeStyle = INK; c.fillStyle = '#4a4352'; c.lineWidth = 8; c.beginPath(); c.roundRect(-84, -40, 168, 82, 14); c.fill(); c.stroke(); c.fillStyle = '#170d14'; c.lineWidth = 5; c.beginPath(); c.roundRect(-68, -26, 136, 54, 8); c.fill(); c.stroke();
    const off = this.st === 'off', f = off || this.left > 30 || Math.floor(time * 6) % 2 === 0; txt(c, off ? 'FIN' : clock(this.left), 0, 4, 46, off ? '#6dff6a' : f ? '#ff4a3a' : '#7a1c14', 'center', 0); c.restore();
  }
  /** clock on top of the screen */
  hud(c: Ctx, W: number, time: number) { const hot = this.left < 30 && this.st !== 'off', s = hot ? 1 + Math.abs(Math.sin(time * 6)) * .09 : 1; c.save(); c.translate(W / 2 + 40, 50); c.scale(s, s); c.fillStyle = hot ? '#7a1220' : '#3a2438'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.roundRect(-92, -30, 184, 60, 16); c.stroke(); c.fill(); c.save(); c.translate(-88, 2); this.body(c, .27, time); c.restore(); txt(c, clock(this.left), 22, 3, 44, this.st === 'off' ? '#6dff6a' : hot ? '#ffcf33' : '#fff3d6', 'center', 8); c.restore(); }
  /** close-up of the wires */
  panel(c: Ctx, W: number, H: number, touch: boolean, time: number) {
    const u = this.st === 'wires' ? clamp(this.t * 4, 0, 1) : clamp(1 - (this.t - .9) * 4, 0, 1); if (u <= 0) return; const y = H * .5, sh = this.bad > .6 ? 8 : 0; c.save(); c.globalAlpha = u; c.fillStyle = 'rgba(26,10,30,.62)'; c.fillRect(0, 0, W, H); c.translate(rnd(-sh, sh), rnd(-sh, sh) + (1 - u) * 60); c.lineJoin = c.lineCap = 'round';
    c.fillStyle = this.bad > 0 ? '#a8323a' : '#6f6478'; c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.roundRect(W / 2 - 270, y - 185, 540, 370, 30); c.stroke(); c.fill(); c.fillStyle = '#2a1c2c'; c.lineWidth = 7; c.beginPath(); c.roundRect(W / 2 - 236, y - 148, 472, 296, 20); c.fill(); c.stroke();
    for (const [a, b] of [[-252, -167], [252, -167], [-252, 167], [252, 167]]) { c.fillStyle = '#c9bfd0'; c.lineWidth = 4; c.beginPath(); c.arc(W / 2 + a, y + b, 8, 0, 7); c.fill(); c.stroke(); }
    this.wires.forEach((k, i) => { const x = this.wx(i, W), on = !this.cut.includes(k), me = this.sel === i && on && this.st === 'wires', w = Math.sin(time * 3 + i) * 7; if (me) { c.fillStyle = 'rgba(255,207,51,.24)'; c.beginPath(); c.roundRect(x - 56, y - 138, 112, 276, 18); c.fill(); }
      for (const [l, q] of [[30, INK], [18, COL[k]], [4, 'rgba(255,255,255,.55)']] as [number, string][]) { c.strokeStyle = q; c.lineWidth = l; const o = l === 4 ? -4 : 0; c.beginPath(); c.moveTo(x + o, y - 128); if (on) c.bezierCurveTo(x - 34 + w + o, y - 44, x + 34 - w + o, y + 44, x + o, y + 128); else { c.quadraticCurveTo(x - 20 + o, y - 80, x - 30 + o, y - 46); c.moveTo(x + o, y + 128); c.quadraticCurveTo(x + 20 + o, y + 82, x + 32 + o, y + 52); } c.stroke(); }
      for (const d of [-1, 1]) { c.fillStyle = '#f0b52a'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(x - 22, y + d * 128 - 14, 44, 28, 7); c.fill(); c.stroke(); } if (me && !touch) { const Y = y + 160 + Math.sin(time * 7) * 5; c.fillStyle = '#ffcf33'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 20, Y + 28); c.lineTo(x + 20, Y + 28); c.lineTo(x, Y); c.closePath(); c.stroke(); c.fill(); } });
    if (this.st === 'wires') { const k = this.order[this.cut.length]; c.font = `40px ${HAND}`; const a = '82: «¡Corta el cable', ww = c.measureText(a).width + 210; c.fillStyle = '#fffaf0'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(W / 2 - ww / 2, y - 262, ww, 62, 20); c.stroke(); c.fill(); c.fillStyle = '#20101c'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(a, W / 2 - ww / 2 + 20, y - 230); txt(c, k, W / 2 + ww / 2 - 108, y - 229, 40, COL[k], 'center', 7); c.fillStyle = '#20101c'; c.font = `40px ${HAND}`; c.textAlign = 'left'; c.fillText('!»', W / 2 + ww / 2 - 42, y - 230);
      txt(c, this.bad > 0 ? '¡Ese no! ¡10 segundos menos!' : touch ? 'Toca el cable' : 'A y D: elegir · J: cortar', W / 2, y + 222, 34, this.bad > 0 ? '#ff7a5a' : '#fff3d6'); }
    c.restore();
  }
}
