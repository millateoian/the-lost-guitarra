// Level 17 (Alvaro's idea): the clown Yingim, who lives in a jack-in-the-box and throws balls that bounce. The balls can be punched back at him.
import { Ctx, mid, size, tinted } from './assets'; import { World } from './world'; import { rnd, clamp, txt, star, INK, pick } from './fx'; import { sfx } from './audio'; import { Mob, Wave } from './foes'; import { Big } from './bosses';
const TOP = 111; // where the clown comes out of the box
export class Ball extends Mob {
  back = false; spin = 0; n = 0; R: number;
  constructor(public king: Yingim, x: number, y: number, vx: number, vy: number, public beach = false, public max = 5) { super(x, y, 'toss', false); this.vx = vx; this.vy = vy; this.R = beach ? 66 : 32; this.w = this.h = this.R * 2; }
  hit(_d: number, _dir: number, _l: boolean, w: World) { if (this.back || !this.alive) return false; this.back = true; this.flash = .15; this.t = 0; const k = this.king, T = .42, ty = k.y - (k.ext > .5 ? 210 : 60); this.vx = (k.x - this.x) / T; this.vy = (ty - this.y - .5 * 900 * T * T) / T; sfx('bighit', 1, 1.3); w.fx.add({ k: 'word', x: this.x, y: this.y - 90, vy: -50, d: .7, r: 44, s: '¡DE VUELTA!', col: '#8dff6a' }); return true; }
  die(w: World) { if (!this.alive) return; this.alive = false; this.gone = true; w.fx.poof(this.x, this.y - this.R, this.R * 1.6, this.beach ? '#8dd8ff' : '#ffd83a'); sfx('poof', .6, 1.5); }
  update(w: World, dt: number) {
    this.t += dt; this.flash -= dt; this.spin += this.vx * dt / this.R; const k = this.king, p = w.p, y0 = this.y; this.vy += (this.back ? 900 : this.beach ? 1250 : 1700) * dt; this.x += this.vx * dt; this.y += this.vy * dt;
    if (this.back) { if (k.alive && Math.abs(this.x - k.x) < 105 && this.y > k.y - 340) { if (k.closed) { sfx('hit', .8, .6); w.fx.add({ k: 'word', x: k.x, y: k.y - 190, vy: -40, d: .6, r: 34, s: '¡CLONC!', col: '#fff3d6' }); } else { k.hit(this.beach ? 5 : 3); w.impact(.08, 12); sfx('bighit'); } w.fx.hit(this.x, this.y - this.R, true); return this.die(w); } if (this.t > 1.3) this.die(w); return; }
    const cx = clamp(p.x, this.x - this.R, this.x + this.R), top = p.y - (p.crouch ? 78 : 138), cy = clamp(this.y - this.R, top, p.y); if (this.t > .12 && Math.hypot(cx - this.x, cy - (this.y - this.R)) < this.R * .86 && Math.abs(p.x - this.x) < this.R + 14) p.hurt(w, Math.sign(this.vx) || 1);
    const r = w.right - this.R; if ((this.x < this.R && this.vx < 0) || (this.x > r && this.vx > 0)) { this.vx *= -1; this.x = clamp(this.x, this.R, r); sfx('land', .6, 1.5); }
    if (this.vy > 0 && w.floorAt(this.x, y0, this.y, true) !== null) { this.y = 0; if (++this.n > this.max) return this.die(w); this.vy = this.beach ? -900 : -rnd(700, 860); w.fx.dust(this.x, 0, 3); sfx('land', .7, this.beach ? .8 : 1.6); if (!k.alive) this.die(w); }
  }
  draw(c: Ctx) { const f = clamp(1 + this.y / 420, .3, 1); c.fillStyle = `rgba(30,8,20,${.3 * f})`; c.beginPath(); c.ellipse(this.x, 3, this.R * f, this.R * .2 * f, 0, 0, 7); c.fill(); const q = this.y > -14 ? .82 : 1; ball(c, this.x, this.y - this.R * q, this.R, this.spin, this.beach, q, this.back ? '#8dff6a' : '#fff', this.flash > 0 ? .85 : this.back ? .3 : 0); }
}
export function ball(c: Ctx, x: number, y: number, R: number, rot: number, beach = false, q = 1, col = '#fff', al = 0) { const k = beach ? 'y_beach' : 'y_ball', s = R * 2 / size(k)[0]; c.save(); c.translate(x, y); c.scale(1 / q, q); c.rotate(rot); c.scale(s, s); tinted(c, col, al, 160, g => mid(g, k)); c.restore(); }
/** the box with its foot on the origin; ext 0 shut, 1 the clown is out; reach > 0 stretches the spring to the front */
export function jack(c: Ctx, s: number, ext: number, pose: string, lean = 0, reach = 0, sq = 0, white = 0, hold = 0) {
  c.save(); c.scale(s * (1 + sq), s * (1 - sq)); const B = ext > .08 ? 'y_box2' : 'y_box1', [bw, bh] = size(B), bs = .72, X = -95, box = (g: Ctx) => { g.save(); g.scale(bs, bs); g.drawImage(im(B), X / bs, -bh, bw, bh); g.restore(); };
  tinted(c, '#fff', white, 420, box);
  if (ext > .08) {
    c.save(); c.beginPath(); c.moveTo(-600, -700); c.lineTo(900, -700); c.lineTo(900, 60); c.lineTo(110, 60); c.lineTo(110, -TOP - 35); c.lineTo(64, -TOP - 35); c.lineTo(20, -TOP + 3); c.lineTo(-600, -TOP + 3); c.closePath(); c.clip();
    const [w, h] = size(pose), k = .56, a = lean + (reach ? 1.74 * Math.min(1, reach * 3) : 0), L = (reach ? 60 + reach * 250 : 24 + ext * 18) * ext, x0 = -17, y0 = -TOP - 6, x1 = x0 + Math.sin(a) * L, y1 = y0 - Math.cos(a) * L; void w;
    const N = Math.max(5, Math.round(L / 14)); c.lineCap = c.lineJoin = 'round'; for (const [l, q] of [[17, INK], [8, '#c9ccd8']] as [number, string][]) { c.strokeStyle = q; c.lineWidth = l; c.beginPath(); c.moveTo(x0, y0 + 30); for (let i = 0; i <= N; i++) { const u = i / N, z = i % 2 ? 30 : -30; c.lineTo(x0 + (x1 - x0) * u + Math.cos(a) * z, y0 + (y1 - y0) * u + Math.sin(a) * z); } c.lineTo(x1, y1); c.stroke(); }
    c.translate(x1, y1 + (1 - ext) * h * k); c.rotate(a * (reach ? .9 : 1)); c.scale(k, k); tinted(c, '#fff', white, 420, g => { g.save(); g.translate(pose === 'y_throw' ? 0 : 0, -h / 2 + 6); mid(g, pose); g.restore(); }); if (hold) ball(c, -120, -h - 12, hold, 0, hold > 80); c.restore();
  }
  c.restore();
}
import { img } from './assets'; const im = (k: string) => img[k];
export class Yingim extends Big {
  title = 'El payaso Yingim'; sub = '¡Sorpresa, sorpresa!'; color = '#e0483a'; w = 150; h = 130; ext = 0; lean = 0; sq = 0; reach = 0; pose = 'y_open'; hold = 0; mad = 0; marks = [.5]; x0 = 0; tx = 0; tip = '¡Lanza pelotas que rebotan! ¡Pégales y se las devuelves!';
  constructor(W: World) { super(W, 965, 0, 96); this.st = 'wait'; }
  get rage() { return this.mad > 0; }
  get closed() { return !this.ready || this.ext < .4 || this.st === 'rage'; }
  hurt() { if (!this.mad && this.hp <= this.max * .5) { this.mad = 1; this.hp = this.max * .5; this.W.slow = .5; this.W.impact(.18, 18); this.clear(); this.go('rage'); } if (this.hp <= 0) this.clear(); }
  clear() { for (const m of this.W.targets) if (m instanceof Ball && m.alive) m.die(this.W); }
  balls() { return this.W.targets.filter(e => e instanceof Ball && e.alive).length; }
  throwBall(beach: boolean, i = 0) { const w = this.W, x = this.x - this.face * 40, y = this.y - 330, d = Math.abs(w.p.x - this.x); w.targets.push(new Ball(this, x, y + (beach ? 60 : 0), this.face * (beach ? 235 : clamp(d * .75, 200, 420) + (i % 2 ? 70 : -30)), beach ? -200 : -330, beach, beach ? 6 : this.rage ? 5 : 4)); this.sq = .08; sfx('whoosh', 1, beach ? .6 : 1.1); }
  note() { this.W.fx.add({ k: 'word', x: this.x + rnd(-60, 60), y: this.y - 190, vy: -70, d: .8, r: 38, s: pick(['♪', '♫']), col: pick(['#ffd83a', '#ff9ad0', '#8dd8ff']) }); sfx('ready', .35, [1, 1.12, 1.26, 1.5, 1.33][this.seq % 5]); }
  pop() { this.W.fx.poof(this.x, this.y - 130, 90, '#ffd83a'); for (let i = 0; i < 14; i++) this.W.fx.add({ x: this.x, y: this.y - 150, vx: rnd(-420, 420), vy: rnd(-700, -200), g: 900, r: rnd(5, 9), d: 1.2, col: pick(['#ff5fae', '#ffd83a', '#5fc8ff', '#8dff6a']) }); this.sq = -.2; sfx('laugh', .9, 1.3); sfx('jump', 1, .7); }
  tick(dt: number) {
    const w = this.W, p = w.p, t = this.t, R = w.right, k = this.rage ? 1.2 : 1; this.sq *= Math.exp(-7 * dt); let ext = 1, lean = Math.sin(this.time * 3) * .07, reach = 0, pose = 'y_open'; this.hold = 0; let er = 14;
    switch (this.st) {
      case 'enter': ext = 0; if (t < 2) { this.every(.1, .3, 6, () => this.note()); this.sq = Math.sin(t * 34) * .03 * t; } else { ext = 1; er = 22; pose = 'y_laugh'; if (this.seq < 7) { this.seq = 7; this.pop(); w.impact(0, 14); this.cards.push([this.title, this.sub]); } if (t > 4) this.start(); } this.look(); break;
      case 'idle': this.look(); pose = this.n % 2 ? 'y_laugh' : 'y_open'; if (t > .6 / k) { const near = Math.abs(p.x - this.x) < 260; this.choose([...(this.balls() < 4 ? ['balls', 'balls'] : []), ...(this.balls() < 2 ? ['beach'] : []), 'hop', 'boo', ...(near ? ['boo'] : []), ...(this.rage ? ['rain'] : [])]); } break;
      case 'balls': { const N = this.rage ? 4 : 3, G = .7 / k, u = (t - .15) % G; this.look(); if (this.seq < N) { pose = u < G * .72 ? 'y_throw' : 'y_open'; if (pose === 'y_throw') this.hold = 55; lean = u < G * .72 ? -.16 : .2; } this.every(.15 + G * .72, G, N, i => this.throwBall(false, i)); if (t > N * G + .5) this.go('tired'); break; }
      case 'beach': this.look(); if (t < .8) { pose = 'y_throw'; this.hold = 112 * Math.min(1, t * 2); lean = -.12; } else { lean = .2; if (!this.seq) { this.seq = 1; this.throwBall(true); } } if (t > 1.5) this.go(this.rage ? 'balls' : 'tired'); break;
      case 'hop': { ext = 0; er = 20; const N = this.rage ? 4 : 3, G = .95 / k, i = Math.floor((t - .3) / G), u = (t - .3) - i * G; if (t < .3) break; if (i < N) { if (this.seq <= i) { this.seq = i + 1; this.x0 = this.x; this.look(); this.tx = clamp(p.x, 120, R - 120); this.tx = this.x + clamp(this.tx - this.x, -400, 400); sfx('jump', .8, .6); } const q = clamp((u - .24) / (G - .24), 0, 1); if (u < .24) this.sq = u * .9; else { const y1 = this.y; this.x = this.x0 + (this.tx - this.x0) * q; this.y = -4 * 210 * q * (1 - q); if (this.y > y1) this.touch(66, 130); if (u + dt >= G) { this.y = 0; this.sq = .2; w.impact(.02, 14); sfx('stomp', 1.1, 1); w.fx.dust(this.x, 0, 10); for (const d of [-1, 1]) w.shots.push(new Wave(this.x + d * 60, 0, d * 430, '#ffd36a', .75)); } } } else { this.y = 0; ext = 1; if (this.seq < 90) { this.seq = 90; this.pop(); } if (t > .3 + N * G + .3) this.go('tired'); } break; }
      case 'boo': { this.look2(t); const D = 1.15 / k; if (t < D) { ext = 0; er = 20; this.every(.1, .2, 5, () => this.note()); this.sq = Math.sin(t * 38) * .05 * (t / D); if (t > D - .45) w.fx.shake = Math.max(w.fx.shake, 3); } else { const u = t - D; if (this.seq < 90) { this.seq = 90; this.pop(); this.ext = 1; } pose = 'y_laugh'; reach = u < .1 ? u * 10 : u < .5 ? 1 : Math.max(.02, 1 - (u - .5) * 4); er = 40; if (u < .5) { const f = (p.x - this.x) * this.face; if (f > -10 && f < 400 * this.reach + 40 && p.y > -170) p.hurt(w, this.face); } if (u > .78) this.go('tired'); } break; }
      case 'rain': pose = 'y_laugh'; lean = Math.sin(t * 14) * .12; this.every(.35, .34, 8, i => { const x = i % 3 ? rnd(60, R - 60) : clamp(p.x + rnd(-30, 30), 50, R - 50); w.shots.push(new Drop(x)); }); if (!this.last || t > 3.6) this.go('tired'); break;
      case 'tired': this.look(); pose = 'y_ko'; lean = Math.sin(t * 6) * .16; if (t > (this.rage ? 1.35 : 1.65)) this.go('idle'); break; // the moment to hit him
      case 'rage': this.y = Math.min(0, this.y + 900 * dt); pose = 'y_laugh'; lean = Math.sin(t * 22) * .12; if (!this.seq && t > .5) { this.seq = 1; this.cards.push(['¡MÁS PELOTAS!', 'Yingim está furioso']); sfx('laugh', 1.3, .9); w.impact(0, 16); } if (t > 2.2) { this.last = 'rain'; this.go('rain'); } break;
      case 'dead': pose = 'y_ko'; if (t < 1.9) { this.y = Math.min(0, this.y + 900 * dt); this.sparks(); lean = Math.sin(t * 30) * .2; } else { ext = 0; er = 10; if (this.seq === 0) { this.seq = 1; this.sq = .25; sfx('poof', 1.2, .8); } if (t > 2.3 && this.seq === 1) { this.seq = 2; w.fx.poof(this.x, -70, 120, '#ff9ad0'); sfx('land', 1.2, .6); } if (t > 3.3) this.over = true; } break;
    }
    this.pose = pose; this.reach += (reach - this.reach) * (1 - Math.exp(-30 * dt)); if (reach === 0 && this.reach < .02) this.reach = 0; this.lean += (lean - this.lean) * (1 - Math.exp(-14 * dt)); this.ext += (ext - this.ext) * (1 - Math.exp(-er * dt)); this.h = 150 + this.ext * 190; this.w = 150 + this.reach * 160;
  }
  look2(t: number) { if (t < .75) this.look(); }
  draw(c: Ctx) { c.save(); c.translate(this.x, this.y); c.scale(this.face, 1); if (this.st === 'boo' && this.ext < .3 && this.t > .75) { c.fillStyle = `rgba(255,60,60,${.18 + Math.sin(this.t * 30) * .1})`; c.beginPath(); c.roundRect(0, -8, 430, 12, 6); c.fill(); } jack(c, 1, this.ext, this.pose, this.lean, this.reach, this.sq, this.flash > 0 ? .5 : 0, this.hold); c.restore();
    if (this.st === 'boo' && this.ext < .3 && this.t > .6) txt(c, '!', this.x + this.face * 20, this.y - 190, 60, '#ff4a3a'); if (this.st === 'tired') for (let i = 0; i < 3; i++) { const a = this.t * 5 + i * 2.1; star(c, this.x + Math.cos(a) * 90, -385 + Math.sin(a) * 18, 15, 5, a, '#ffd83a', .45, 5); } }
}
import { Shot } from './world';
/** a ball that falls from the top of the tent: its shadow tells where */
class Drop extends Shot { constructor(x: number) { super('strike', x, -760, 0, 0); this.t = 0; }
  update(w: World, dt: number) { this.t += dt; if (this.t < .8) return; this.vy += 2000 * dt; this.y += this.vy * dt; const p = w.p; if (Math.abs(p.x - this.x) < 46 && this.y > p.y - (p.crouch ? 80 : 138) && this.y - 60 < p.y) p.hurt(w, Math.sign(p.x - this.x) || 1); if (this.y > 0) { this.gone = true; w.fx.poof(this.x, -26, 52, '#ffd83a'); sfx('poof', .5, 1.6); } }
  draw(c: Ctx) { const u = Math.min(1, this.t / .9); c.fillStyle = `rgba(200,20,60,${.2 + u * .35})`; c.beginPath(); c.ellipse(this.x, 2, 14 + u * 30, 4 + u * 6, 0, 0, 7); c.fill(); if (this.t > .8) ball(c, this.x, this.y - 32, 32, this.t * 6); } }
