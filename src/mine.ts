// Level 5: the president in his cage, the falling mine and the ride in the mine carts (Alvaro's story).
import { Ctx, mid, size, img } from './assets'; import { World, Target, Robot } from './world'; import { Rock } from './foes';
import { drawRig, LUCHA, LPOSES, POSES, lerpPose, copy } from './rig'; import { rnd, clamp, txt, star, pua, heart, INK } from './fx'; import * as I from './input'; import { sfx } from './audio';
export const CAGE = 3560;
/** the cage of the president: three blows open it */
export class Cage implements Target { x = CAGE; y = 0; w = 190; h = 250; alive = true; hp = 3; flash = 0;
  hit(d: number, _dir: number, _l: boolean, w: World) { this.hp -= Math.max(1, d); this.flash = .2; if (this.hp <= 0) { this.alive = false; w.fx.poof(this.x, -120, 150, '#d8d8e4'); w.impact(.1, 14); sfx('bighit', 1, 1.4); } return true; }
  /** bars in front of the president, so that he can be seen */
  front(c: Ctx, t: number) { c.save(); c.translate(this.x + Math.sin(t * 70) * 26 * Math.max(0, this.flash), 6); c.lineCap = 'butt'; for (const [l, q] of [[13, INK], [6, '#8d95a0']] as [number, string][]) { c.strokeStyle = q; c.lineWidth = l; for (const x of [-92, -46, 46, 92]) { c.beginPath(); c.moveTo(x, -22); c.lineTo(x, -196); c.stroke(); } } c.fillStyle = '#ffcf33'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(46, -52, 11, Math.PI, 0); c.stroke(); c.beginPath(); c.roundRect(28, -52, 36, 30, 6); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(46, -38, 5, 0, 7); c.fill(); c.restore(); }
  draw(c: Ctx, t: number) { const [a, b] = size('cage'), s = 270 / b; c.save(); c.translate(this.x + Math.sin(t * 70) * 26 * Math.max(0, this.flash), 6); c.drawImage(img.cage, -a * s / 2, -b * s, a * s, b * s); c.restore(); } }
/** the president, a crab, walks behind Alvaro */
export class President { x = CAGE; y = 0; free = false; run = 0; face = -1; hop = 0; t = 0;
  update(w: World, dt: number) { this.t += dt; if (!this.free) return; const p = w.p, tx = p.x - p.face * 105, d = tx - this.x, v = Math.abs(d) < 16 ? 0 : clamp(d * 4, -430, 430); this.x += v * dt; this.run += Math.abs(v) * dt / 60; if (Math.abs(v) > 30) this.face = Math.sign(v); else this.face = p.face; const f = w.floorAt(this.x, Math.min(this.y, p.y) - 40, 9999) ?? 0; this.y += (f - this.y) * (1 - Math.exp(-13 * dt)); this.hop = Math.abs(v) > 30 ? Math.abs(Math.sin(this.run * 1.6)) * 20 : 0; }
  draw(c: Ctx) { const S = this.free ? .4 : .52, sad = !this.free, j = sad ? Math.sin(this.t * 14) * 3 : 0; c.save(); c.translate(this.x + j, this.y - this.hop - (sad ? 18 : 0)); c.scale(S * -this.face, S * (1 + Math.sin(this.t * 6) * .025)); c.rotate(this.hop ? Math.sin(this.run * 1.6) * .1 : 0); const k = this.hop && Math.floor(this.run) % 2 ? 'pres_2' : 'pres_1'; c.translate(0, -size(k)[1] / 2); mid(c, k); c.restore(); } }
/** after the cage opens the mine falls down: rocks from the roof and a wall of rubble that comes from the left */
export class Collapse { x = 0; t = 0; next = 1.4; on = false; balls = Array.from({ length: 26 }, () => ({ x: rnd(-420, 10), y: rnd(-640, 0), r: rnd(.16, .46), a: rnd(0, 6), v: rnd(-3, 3) }));
  update(w: World, cam: number, dt: number) { const p = w.p; this.t += dt; if (!this.on) { this.on = true; this.x = Math.min(cam - 80, p.x - 620); }
    w.fx.shake = Math.max(w.fx.shake, 2.5); if (Math.floor(this.t / .55) !== Math.floor((this.t - dt) / .55)) sfx('stomp', .35, .7);
    this.x = Math.max(this.x + 205 * dt, p.x - 780); if (this.x > p.x - 26 && p.st !== 'dead') { if (p.hurt(w, 1)) p.vx = 620; this.x -= 330; }
    if ((this.next -= dt) <= 0) { this.next = rnd(.85, 1.35); w.shots.push(new Rock(p.x + p.vx * .75 + rnd(-90, 260))); } if (Math.random() < .5) w.fx.dust(this.x + rnd(-60, 30), rnd(-40, 0), 1, '#d8b98a'); }
  draw(c: Ctx, cam: number) { if (!this.on || this.x < cam - 60) return; const g = c.createLinearGradient(this.x - 340, 0, this.x + 60, 0); g.addColorStop(0, 'rgba(150,104,66,.96)'); g.addColorStop(1, 'rgba(170,124,84,0)'); c.fillStyle = g; c.fillRect(cam - 60, -800, this.x + 60 - cam + 60, 810); for (const b of this.balls) { c.save(); c.translate(this.x + b.x * (.45 - b.y / -1300), -((-b.y - this.t * 260 % 640 + 640) % 640) + 6); c.rotate(b.a + this.t * b.v); mid(c, 'm_ball', b.r); c.restore(); } } }
// -------------------------------------------------------------------- the ride
type Ob = { k: 'gap' | 'rock' | 'low' | 'lu'; x: number; w: number; dead?: number; vx?: number };
const PLAN: [Ob['k'], number][] = [['rock', 900], ['gap', 800], ['low', 820], ['rock', 760], ['lu', 720], ['gap', 780], ['low', 800], ['rock', 760], ['gap', 760], ['lu', 720], ['low', 800], ['gap', 800], ['rock', 760], ['lu', 720], ['low', 800], ['gap', 800]];
export class Ride {
  x = 0; v = 0; y = 0; vy = 0; on = true; t = 0; a = 0; punch = 9; duck = 0; over = 0; obs: Ob[] = []; picks: { x: number; y: number; k: string; got?: boolean }[] = []; past: number[] = []; len: number; pose = copy(POSES.idle); fell = false; junk = Array.from({ length: 12 }, () => ({ u: rnd(0, 1), x: rnd(0, 1), r: rnd(.1, .3), a: rnd(0, 6) }));
  constructor(public w: World) { let x = 500; for (const [k, d] of PLAN) { x += d; this.obs.push({ k, x, w: k === 'gap' ? rnd(170, 205) : 0 }); if (k === 'gap') for (let i = 0; i < 5; i++) this.picks.push({ k: 'pua', x: x - 30 + i * 70, y: -150 - Math.sin((i + .5) / 5 * 3.14) * 105 }); else if (k === 'rock' && this.obs.length % 2) this.picks.push({ k: 'pua', x: x + 330, y: -90 }); } this.picks.push({ k: 'heart', x: this.obs[7].x + 380, y: -190 }, { k: 'heart', x: this.obs[11].x + 380, y: -190 }); this.len = x + 1000; this.y = this.rail(0); w.p.st = 'norm'; w.p.face = 1; w.p.ctl = true; }
  rail(x: number) { const m = clamp(x / 900, 0, 1); return (-Math.sin(x / 900) * 58 - Math.sin(x / 410 + 1) * 26 + 20) * m; }
  gap(x: number) { return this.obs.some(o => o.k === 'gap' && x > o.x && x < o.x + o.w); }
  get part() { return clamp(this.x / this.len, 0, 1); }
  /** Alvaro loses a heart but the cart never stops */
  bump() { const p = this.w.p; if (p.inv > 0 || p.god || p.st === 'dead') return; p.hp--; p.inv = 1.5; p.flash = .15; this.w.impact(.1, 14); sfx('hurt'); this.w.fx.hit(p.x, p.y - 90); if (p.hp <= 0) { p.st = 'dead'; p.t = 0; p.vy = -640; p.on = false; sfx('ko'); this.w.slow = .6; } }
  update(dt: number, bot: Robot) {
    const w = this.w, p = w.p; this.t += dt; p.inv -= dt; p.flash -= dt; p.anim += dt; p.t += dt; p.a = null; const dead = p.st === 'dead';
    this.v += ((dead ? 0 : this.x > this.len - 120 ? 700 : 470 + this.part * 90) - this.v) * (1 - Math.exp(-(dead ? 2.5 : 1.6) * dt)); const x0 = this.x; this.x += this.v * dt; bot.x += this.x - x0;
    if (!dead) { if (this.on && I.hit('jump')) { this.vy = -900; this.on = false; sfx('jump'); } if (!this.on && !I.held('jump') && this.vy < -380) this.vy += 2600 * dt; if (this.punch > .34 && (I.hit('punch') || I.hit('kick'))) { this.punch = 0; sfx('whoosh', .8); } }
    this.punch += dt; const dk = !dead && this.on && I.st.y > .5; this.duck += ((dk ? 1 : 0) - this.duck) * (1 - Math.exp(-22 * dt));
    const r = this.rail(this.x), hole = this.gap(this.x) && this.gap(this.x - 60) && this.gap(this.x + 15);
    if (this.on) { if (hole) { this.on = false; this.vy = 60; } else this.y = r; } if (!this.on) { this.vy += 2350 * dt; this.y += this.vy * dt; if (!hole && this.vy > 0 && this.y > r && this.y < r + 60) { this.y = r; this.on = true; this.vy = 0; sfx('land', .8, .7); w.fx.shake = Math.max(w.fx.shake, 5); w.fx.dust(this.x, r, 5, '#ffd27a'); } else if (this.y > r + 85) { this.bump(); this.y = r + 60; this.vy = -930; sfx('jump', .7, .7); } }
    this.a += ((this.on ? Math.atan((this.rail(this.x + 30) - this.rail(this.x - 30)) / 60) : clamp(this.vy / 3400, -.24, .24)) - this.a) * (1 - Math.exp(-14 * dt)); this.past[Math.floor(this.x / 8)] = this.y;
    if (this.on && Math.random() < .3) w.fx.add({ k: 'line', x: this.x - 40, y: this.y - 4, vx: -260 + this.v, vy: -rnd(60, 220), d: .22, r: 6, col: '#ffd83a' });
    for (const o of this.obs) { if (o.dead !== undefined) { o.dead += dt; continue; } const d = o.x - this.x; if (d < -200 || d > 420 || o.k === 'gap') continue; const oy = this.rail(o.x);
      if (o.k !== 'low' && this.punch < .3 && d > -20 && d < 205 && this.y < oy + 60 && this.y > oy - 190) { o.dead = 0; o.vx = this.v + rnd(420, 560); w.fx.hit(o.x, oy - 60, true); w.impact(.05, 8); sfx('bighit'); w.picks++; if (o.k === 'rock') w.fx.poof(o.x, oy - 40, 70, '#b98a5a'); else sfx('ko', .7); p.meter = Math.min(5, p.meter + .4); }
      else if (o.k !== 'low' && Math.abs(d) < 60 && this.y > oy - (o.k === 'lu' ? 118 : 62)) { this.bump(); o.dead = 0; o.vx = this.v + 480; if (o.k === 'rock') w.fx.poof(o.x, oy - 40, 70, '#b98a5a'); }
      else if (o.k === 'low' && Math.abs(d) < 26 && (this.duck < .4 || !this.on)) { this.bump(); o.dead = 0; w.fx.poof(o.x, oy - 170, 60, '#b98a5a'); } }
    for (const q of this.picks) if (!q.got && Math.abs(q.x - this.x) < 60 && Math.abs(this.rail(q.x) + q.y - (this.y - 95)) < 105) { q.got = true; if (q.k === 'heart') { p.hp = Math.min(p.maxHp, p.hp + 1); sfx('heart'); w.fx.add({ k: 'word', x: q.x, y: this.y - 200, vx: this.v, vy: -60, d: .7, r: 34, s: '+1', col: '#ff7a7a' }); } else { w.picks++; p.meter = Math.min(5, p.meter + .2); sfx('ui', .8, 1.6); } }
    if (Math.floor(this.t / 2.6) !== Math.floor((this.t - dt) / 2.6)) { w.fx.shake = Math.max(w.fx.shake, 7); sfx('stomp', .5, .7); }
    p.x = this.x; if (!dead) { p.y = this.y - 34 + this.duck * 8; p.on = true; const P = this.punch < .07 ? POSES.windup : this.punch < .28 ? POSES.punch : this.duck > .5 ? POSES.crouch : !this.on ? POSES.jump : POSES.idle, o = lerpPose(p.pose, P, 1 - Math.exp(-(this.punch < .3 ? 55 : 20) * dt)); o.hd = P.hd; o.bflip = P.bflip; p.pose = o; }
    else { p.vy += 2200 * dt; p.y = Math.min(this.y - 60, p.y + p.vy * dt); p.on = p.y >= this.y - 61; }
    if (this.x > this.len) this.over += dt; }
  /** the president's cart does what Alvaro's did a moment before */
  back() { const x = this.x - 172, y = this.past[Math.floor(x / 8)] ?? this.rail(x), y2 = this.past[Math.floor((x + 32) / 8)] ?? y; return { x, y, a: clamp(Math.atan((y2 - y) / 32), -.4, .4) }; }
  /** origin at the rail height, x already in world units */
  draw(c: Ctx, cam: number, W: number, H: number) {
    const x0 = Math.floor((cam - 60) / 40) * 40, x1 = cam + W + 60, w = this.w, p = w.p;
    for (let x = Math.floor(cam / 240) * 240; x < x1; x += 240) if (!this.gap(x) && !this.gap(x + 14) && !this.gap(x - 14)) { const y = this.rail(x); for (const [l, q] of [[26, INK], [15, '#7a5230']] as [number, string][]) { c.strokeStyle = q; c.lineWidth = l; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x, y + 10); c.lineTo(x, H); c.moveTo(x - 46, y + 130); c.lineTo(x + 46, y + 40); c.stroke(); } }
    for (let x = x0; x < x1; x += 40) if (!this.gap(x)) { const y = this.rail(x); c.fillStyle = '#8a5a34'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.rect(x - 9, y + 4, 18, 13); c.fill(); c.stroke(); }
    const seg = (a: number, b: number) => { for (const [l, q] of [[13, INK], [6, '#b9bccb']] as [number, string][]) { c.strokeStyle = q; c.lineWidth = l; c.lineCap = 'round'; c.beginPath(); c.moveTo(a, this.rail(a)); for (let x = Math.ceil(a / 24) * 24; x < b; x += 24) c.lineTo(x, this.rail(x)); c.lineTo(b, this.rail(b)); c.stroke(); } }; let a = Math.max(x0, -900); for (const o of this.obs) if (o.k === 'gap' && o.x + o.w > x0 && o.x < x1) { if (o.x > a) seg(a, o.x); a = o.x + o.w; const y = this.rail(o.x) - 74 - Math.abs(Math.sin(this.t * 7)) * 8; if (o.x - this.x > 60) { star(c, o.x - 40, y, 24, 3, Math.PI / 2 + Math.PI, '#ffd83a', .55, 5); txt(c, '!', o.x - 40, y + 2, 22, INK, 'center', 0); } } if (a < x1) seg(a, Math.min(x1, this.len + 700));
    for (const o of this.obs) { if (o.x < cam - 300 || o.x > x1 + 200) continue; const y = this.rail(o.x);
      if (o.k === 'rock' && o.dead === undefined) { c.save(); c.translate(o.x, y - 38); c.rotate(o.x); mid(c, 'm_ball', .27); c.restore(); }
      if (o.k === 'low' && !(o.dead! > 0)) { for (const q of [-52, 52]) for (const [l, z] of [[10, INK], [5, '#b08a5a']] as [number, string][]) { c.strokeStyle = z; c.lineWidth = l; c.beginPath(); c.moveTo(o.x + q, -900); c.lineTo(o.x + q, y - 210); c.stroke(); } const [q, z] = size('m_crate'), s = 150 / q; c.drawImage(img.m_crate, o.x - 75, y - 150 - z * s, 150, z * s); }
      if (o.k === 'lu') { const u = o.dead ?? 0; c.save(); if (o.dead !== undefined) { c.translate(o.x + o.vx! * u, y - 90 - 620 * u + 900 * u * u); c.rotate(u * 10); c.scale(.45, .45); mid(c, 'l_ko'); } else { c.translate(o.x, y); c.scale(-.27, .27); drawRig(c, LUCHA, lerpPose(LPOSES.guard, LPOSES.jump, .5 + Math.sin(this.t * 9) * .5), Math.floor(this.t * 12)); } c.restore(); } }
    for (const q of this.picks) if (!q.got && q.x > cam - 40 && q.x < x1) { const y = this.rail(q.x) + q.y + Math.sin(this.t * 4 + q.x) * 5; q.k === 'heart' ? heart(c, q.x, y, 1.7, true) : pua(c, q.x, y, 1.15, this.t * 3 + q.x); }
    const b = this.back(); c.save(); c.translate(b.x, b.y - 4); c.rotate(b.a); c.scale(.5, .5); mid2(c, 'pres_cart'); c.restore(); for (const [l, q] of [[9, INK], [4, '#8a8a96']] as [number, string][]) { c.strokeStyle = q; c.lineWidth = l; c.beginPath(); c.moveTo(b.x + 40, b.y - 38); c.lineTo(this.x - 50, this.y - 38); c.stroke(); }
    if (p.st === 'dead') { this.cart(c); p.draw(c); } else { p.draw(c); this.cart(c); }
    for (const j of this.junk) { const u = (this.t * .55 + j.u) % 1; c.save(); c.translate(cam + j.x * W * .17 - 60, -720 + u * 1100); c.rotate(j.a + this.t * 3); c.globalAlpha = .9; mid(c, 'm_ball', j.r); c.restore(); }
    const g = c.createLinearGradient(cam, 0, cam + W * .26, 0); g.addColorStop(0, 'rgba(160,112,72,.9)'); g.addColorStop(1, 'rgba(170,124,84,0)'); c.fillStyle = g; c.fillRect(cam - 20, -900, W * .27, 1500); }
  cart(c: Ctx) { c.save(); c.translate(this.x, this.y - 4); c.rotate(this.a); c.scale(.56, .5); mid2(c, 'cart'); c.restore(); }
}
/** centred, standing on the origin */
const mid2 = (c: Ctx, k: string) => { c.translate(0, -size(k)[1] / 2); mid(c, k); };
