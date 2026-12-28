// Level 14: the Three Eyes (Alvaro's drawing and story). He asks "do you trust me?".
// No: Alvaro fights him (Ojos). Yes: the eyes get into Alvaro's head and 82 has to beat the bad Alvaro (Malo) to free him.
import { Ctx, part, mid, tinted } from './assets'; import { World, Shot } from './world'; import { rnd, clamp, star, INK } from './fx'; import { sfx } from './audio'; import { Beam, Wave, Strike } from './foes'; import { Big } from './bosses';
import { ALVARO, POSES, Pose, copy, lerpPose, runPose, drawRig } from './rig';
const S = .47, OX = 926, OY = 1250, E = [[843, 846], [977, 823], [934, 942]], T = [[768, 866], [1050, 864]]; // foot, eyes and roots of the tentacles in the drawing's pixels
const near = (w: World, x: number, y: number, r: number) => { const p = w.p; return Math.abs(p.x - x) < r + 18 && y + r > p.y - (p.crouch ? 88 : 142) && y - r < p.y; };
/** one eye with its crown, centred; s = 1 is about 165 wide */
export function eye(c: Ctx, i: number, s: number, r = 0) { c.save(); c.scale(s, s); c.rotate(r); part(c, 'o_e' + (i + 1), E[i][0], E[i][1]); c.restore(); }
/** the whole monster with his foot on the origin; open 0 is a closed capsule, 1 is as drawn */
export function ojos(c: Ctx, s: number, open: number, t: number, out: boolean[] = [], lash = 0, white = 0, sq = 0) {
  c.save(); c.scale(s * (1 + sq), s * (1 - sq)); const dy = 292 * (1 - open);
  tinted(c, '#fff', white, 800, q => {
    if (open > .15) { q.fillStyle = '#646464'; q.strokeStyle = INK; q.lineWidth = 7; q.beginPath(); q.rect(801 - OX, 715 - OY + dy, 238, 1062 - 715 - dy); q.fill(); q.beginPath(); for (const x of [801, 1039]) { q.moveTo(x - OX, 715 - OY + dy); q.lineTo(x - OX, 1052 - OY); } q.stroke();
      T.forEach(([x, y], i) => { q.save(); q.translate(x - OX, y - OY + dy * .5); q.scale(open, open); q.rotate((i ? 1 : -1) * (Math.sin(t * 3.4 + i * 2) * .1 - lash * .25)); q.scale(1 + lash * 1.5, 1 - lash * .25); part(q, 'o_t' + (i + 1), x, y); q.restore(); }); }
    part(q, 'o_top', OX, OY - dy);
    if (open > .3) E.forEach(([x, y], i) => { if (out[i]) return; q.save(); q.translate(x - OX, y - OY + dy * .5 + Math.sin(t * 3 + i * 2.1) * 6); eye(q, i, open, Math.sin(t * 2.3 + i) * .05); q.restore(); });
    part(q, 'o_low', OX, OY); }); c.restore();
}
/** an eye that flies out, turns round and comes home */
class Flying extends Shot { sx: number; sy: number; tx: number; ty: number; constructor(public b: Ojos, public i: number, tx: number, ty: number, public T: number) { const [x, y] = b.at(i); super('carrot', x, y, 0, 0); this.sx = x; this.sy = y; this.tx = tx; this.ty = ty; }
  update(w: World, dt: number) { this.t += dt; const x0 = this.x, y0 = this.y, u = this.t / this.T; let hx = this.sx, hy = this.sy; if (u > .5) [hx, hy] = this.b.at(this.i); const k = Math.sin(Math.min(1, u) * Math.PI), a = Math.sin(Math.min(1, u) * Math.PI * 2) * (this.i % 2 ? 70 : -70); this.x = hx + (this.tx - hx) * k; this.y = Math.min(-34, hy + (this.ty - hy) * k + a); this.vx = (this.x - x0) / dt; this.vy = (this.y - y0) / dt; if (near(w, this.x, this.y, 20)) w.p.hurt(w, Math.sign(this.vx) || 1); if (u >= 1) { this.gone = true; this.b.out[this.i] = false; } }
  draw(c: Ctx) { c.save(); c.translate(this.x, this.y); eye(c, this.i, .47, this.t * 7 * (Math.sign(this.vx) || 1)); c.restore(); } }
/** the ball with the star, spat out by the mouth */
class Ball extends Shot { constructor(x: number, y: number, vx: number, vy: number) { super('ball', x, y, vx, vy); }
  update(w: World, dt: number) { this.t += dt; this.vy += 1350 * dt; this.x += this.vx * dt; this.y += this.vy * dt; if (near(w, this.x, this.y, 24)) { w.p.hurt(w, Math.sign(this.vx) || 1); this.pop(w); } else if (this.y > -24) { this.pop(w); for (const d of [-1, 1]) w.shots.push(new Wave(this.x + d * 24, 0, d * 330, '#ff78fa', .42)); } }
  pop(w: World) { this.gone = true; w.fx.poof(this.x, this.y, 50, '#ff9afc'); w.fx.shake = Math.max(w.fx.shake, 5); sfx('stomp', .6, 1.3); }
  draw(c: Ctx) { c.save(); c.translate(this.x, this.y); c.rotate(this.t * 7); mid(c, 'o_ball', .32); c.restore(); } }
export class Ojos extends Big {
  title = 'Los Tres Ojos'; sub = 'No confíes en él'; color = '#e84df0'; w = 180; h = 320; marks = [.5]; tip = '¡Cuando abra la boca y se maree, pégale!'; open = 0; to = 0; out = [false, false, false]; lash = 0; sq = 0; rot = 0; mad = false; tx = 0;
  constructor(W: World) { super(W, 950, -900, 74); }
  hurt() { if (!this.mad && this.hp <= this.max * .5) { this.mad = true; this.cards.push(['¡Los Tres Ojos se enojaron!', 'Ahora es más rápido']); sfx('roar', 1.2, 1.3); } if (this.hp <= 0) this.out = [false, false, false]; }
  at(i: number) { return [this.x + (E[i][0] - OX) * S, this.y + (E[i][1] - OY) * S]; }
  tick(dt: number) {
    const w = this.W, p = w.p, t = this.t, R = w.right, k = this.mad ? 1.25 : 1; this.sq *= Math.exp(-7 * dt); this.lash *= Math.exp(-6 * dt); let to = 1; if (this.st !== 'eyes' && this.st !== 'dead') this.out = [false, false, false];
    switch (this.st) {
      case 'enter': to = 0; if (this.y < 0) { this.vy += 2300 * dt; this.y = Math.min(0, this.y + this.vy * dt); if (this.y >= 0) { this.t = 0; this.seq = 1; this.sq = .2; w.impact(0, 20); w.fx.dust(this.x, 0, 14); sfx('stomp', 1.3, .7); } } else { to = t > .5 ? 1 : 0; if (t > .5 && this.seq === 1) { this.seq = 2; sfx('roar', 1.1, 1.4); this.cards.push([this.title, this.sub]); } if (t > 2.4) this.start(); } break;
      case 'idle': this.look(); if (t > .7 / k) { const c = Math.abs(p.x - this.x) < 230; this.choose(c ? ['whip', 'jump', 'eyes', 'balls'] : ['eyes', 'jump', 'balls', 'rays']); } break;
      case 'whip': if (t < .95 / k) { this.sq = Math.sin(t * 30) * .02 + .05; if (!this.seq) { this.seq = 1; sfx('ready', .9, .7); w.fx.add({ k: 'word', x: this.x, y: -400, vy: 0, d: .6, r: 60, s: '¡!', col: '#ff4a3a' }); } } else { if (this.seq === 1) { this.seq = 2; this.lash = 1; sfx('whoosh', 1.3, .7); } if (t < .95 / k + .2) { this.lash = 1; if (Math.abs(p.x - this.x) < 250 && p.y > -90) p.hurt(w, Math.sign(p.x - this.x) || 1); } if (t > .95 / k + .5) this.go('tired'); } break;
      case 'eyes': { const G = .95 / k, N = this.mad ? 3 : 2; if (this.seq < N) this.sq = Math.sin(t * 24) * .015; this.every(.45, G, N, i => { this.out[i] = true; w.shots.push(new Flying(this, i, clamp(p.x + (p.x - this.x > 0 ? 70 : -70), 40, R - 40), i === 1 ? -170 : -56, 1.8 / k)); sfx('whoosh', 1, 1.3); this.sq = .1; }); if (this.seq === N && !this.out.some(Boolean)) this.go('tired'); break; }
      case 'rays': this.every(.3, 1.15 / k, this.mad ? 3 : 2, i => w.shots.push(new Beam(() => this.at(i % 3), 'ray', .7 / k, .36, .26))); if (t > .3 + 1.15 / k * (this.mad ? 3 : 2) + .4) this.go('tired'); break;
      case 'balls': this.every(.5, .42 / k, this.mad ? 5 : 3, () => { const T = .95, x = this.x, y = -200, tx = clamp(p.x + p.vx * .4 + rnd(-110, 110), 40, R - 40); w.shots.push(new Ball(x, y, (tx - x) / T, (-24 - y - .5 * 1350 * T * T) / T)); this.sq = -.09; sfx('spit', 1, .7); }); if (t > .5 + .42 / k * (this.mad ? 5 : 3) + .5) this.go('tired'); break;
      case 'jump': to = 0; if (t < .55) { this.sq = .12 * Math.min(1, t * 4); if (!this.seq) { this.seq = 1; sfx('ready', .9, .6); } } else if (this.seq === 1) { this.seq = 2; this.vy = -1250; this.tx = clamp(p.x, 130, R - 130); this.vx = (this.tx - this.x) / .92; this.sq = -.14; sfx('jump', 1.2, .5); } else { this.vy += 2700 * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.rot = clamp(this.vx / 2600, -.25, .25) * Math.sign(this.vy || 1); if (this.vy > 0) this.touch(84, 180); if (this.y >= 0) { this.y = 0; this.rot = 0; this.sq = .2; w.impact(.03, 20); w.fx.dust(this.x, 0, 14); sfx('stomp', 1.4, .7); for (const d of [-1, 1]) w.shots.push(new Wave(this.x + d * 90, 0, d * 430 * k, '#ff78fa')); if (this.mad && this.last !== 'jump2' && Math.random() < .5) { this.go('jump'); this.last = 'jump2'; } else { this.last = 'jump'; this.go('tired'); } } } break;
      case 'tired': this.sq = Math.sin(t * 8) * .015; if (t > (this.mad ? 1.25 : 1.5)) this.go('idle'); break;
      case 'dead': if (t < 2) { this.sparks(); this.rot = Math.sin(t * 40) * .05; } else { if (!this.seq) { this.seq = 1; w.fx.poof(this.x, -160, 200, '#ff9afc'); sfx('poof', 1.3); w.impact(.1, 24); this.out = [true, true, true]; } this.rot = 0; to = 0; if (t > 3.8) this.over = true; } break;
    }
    this.open += (to - this.open) * (1 - Math.exp(-(to ? 9 : 16) * dt));
  }
  draw(c: Ctx) { if (this.st === 'wait') return; c.save(); c.translate(this.x, this.y); c.rotate(this.rot); ojos(c, S, this.open, this.time * (this.mad ? 1.8 : 1), this.out, this.lash, this.flash > 0 ? .5 : 0, this.sq); c.restore();
    if (this.st === 'tired') for (let i = 0; i < 3; i++) { const a = this.t * 5 + i * 2.1; star(c, this.x + Math.cos(a) * 96, -375 + Math.sin(a) * 18, 15, 5, a, '#ffd83a', .45, 5); }
    if (this.st === 'dead' && this.seq) flyAway(c, this.x, this.y - 200, this.t - 2, S); }
}
/** the three eyes run away through the air */
export function flyAway(c: Ctx, x: number, y: number, u: number, s: number) { for (let i = 0; i < 3; i++) { const d = i - 1; c.save(); c.translate(x + d * 60 + d * u * 260 + Math.sin(u * 9 + i * 2) * 26, y - u * u * 230 - u * 60); eye(c, i, s, Math.sin(u * 12 + i) * .4); c.restore(); } }
/** blood running from his two eyes and from the three: [x, y, length, width], in head units. The owner asked for it all through level 14, always smiling */
const WEEP: number[][][] = [[[-52, -166, 34, 12], [-35, -158, 88, 17], [-14, -156, 44, 12]], [[56, -142, 30, 11], [72, -136, 80, 17], [88, -144, 40, 12]], [[-112, -248, 22, 10], [-99, -246, 52, 14]], [[112, -254, 22, 10], [124, -252, 50, 14]], [[24, -240, 14, 9], [36, -240, 28, 13]]];
function weep(c: Ctx) { c.save(); c.lineCap = c.lineJoin = 'round';
  WEEP.forEach((L, g) => { const D = L.map(([x, y, l, w], i) => [x, y, l * (.86 + .14 * Math.sin(blink * 7 + g * 2 + i * 1.7)), w]);
    for (const [o, q] of [[6, INK], [0, '#c40d18']] as [number, string][]) { c.fillStyle = c.strokeStyle = q; c.lineWidth = 11 + o * 2; c.beginPath(); D.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
      for (const [x, y, l, w] of D) { c.lineWidth = w + o * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + l); c.stroke(); c.beginPath(); c.ellipse(x, y + l, w * .7 + o, w * .9 + o, 0, 0, 7); c.fill(); }
      const [x, y, l, w] = D[1], u = (blink * 1.6 + g * .37) % 1; c.globalAlpha = 1 - u * u; c.beginPath(); c.ellipse(x, y + l + 14 + u * u * 190, w * .42 + o, w * .62 + o, 0, 0, 7); c.fill(); c.globalAlpha = 1; } });
  c.restore(); }
/** the bad Alvaro: his own body with the three eyes looking out of his forehead */
export const BAD = { ...ALVARO, hat: (c: Ctx) => { three(c); weep(c); } }; let blink = 0;
export function three(c: Ctx, k = 1) { blink += .004; [[-76, -268], [88, -272], [6, -252]].forEach(([x, y], i) => { c.save(); c.translate(x, y); eye(c, i, .56 * k * (1 + Math.sin(blink * 9 + i * 2) * .04), i === 0 ? -.2 : i === 1 ? .2 : 0); c.restore(); }); }
export class Malo extends Big {
  title = 'Álvaro Malo'; sub = 'Los Tres Ojos lo controlan'; color = '#8a1ee6'; w = 80; h = 170; marks = [.5]; tip = '¡Soy yo, 82! ¡Tengo que salvar a Álvaro!'; pose: Pose = copy(POSES.idle); run = 0; mad = false; did = false; good = false; face = -1;
  constructor(W: World) { super(W, 1000, 0, 72); }
  hurt() { if (!this.mad && this.hp <= this.max * .5) { this.mad = true; this.cards.push(['¡Los ojos se enojaron!', '¡Resiste, Álvaro!']); sfx('roar', 1.1, 1.4); } }
  eyeAt() { return [this.x + this.face * 6, this.y - 168]; }
  blow(r: number, top = 0) { const p = this.W.p, f = (p.x - this.x) * this.face; if (!this.did && f > -30 && f < r && p.y > this.y - 150 + top && p.y - 140 < this.y && p.hurt(this.W, this.face)) this.did = true; }
  tick(dt: number) {
    const w = this.W, p = w.p, t = this.t, R = w.right, k = this.mad ? 1.22 : 1; let tg: Pose = POSES.idle, r = 22;
    switch (this.st) {
      case 'enter': this.look(); tg = copy(POSES.idle); tg.hd = 'a_grin'; if (!this.seq && t > .3) { this.seq = 1; sfx('roar', 1, 1.6); this.cards.push([this.title, this.sub]); } if (t > .3 && t < 1.7) { tg = copy(POSES.upper); } if (t > 2.3) this.start(); break;
      case 'idle': { this.look(); const d = p.x - this.x, a = Math.abs(d); if (a > 130) { this.vx = this.face * 270 * k; this.x = clamp(this.x + this.vx * dt, 40, R - 40); this.run += Math.abs(this.vx) * dt / 262; tg = runPose(POSES.idle, this.run, false, 1); r = 40; } else { tg = copy(POSES.idle); tg.n[1] += Math.sin(this.time * 6) * 7; } tg.hd = 'a_mad'; if (t > .65 / k) this.choose(a < 190 ? ['combo', 'jump', 'storm', 'rays'] : ['charge', 'jump', 'rays', 'storm', 'rays']); break; }
      case 'combo': { const G = .46 / k, A = .62, i = Math.floor((t - A) / G), u = (t - A) - i * G; r = 50; if (t < A) { tg = POSES.windup; r = 20; if (!this.seq) { this.seq = 1; this.look(); w.fx.add({ k: 'word', x: this.x, y: -250, vy: 0, d: .4, r: 50, s: '¡!', col: '#ff4a3a' }); } } else if (i < 3) { if (this.seq < i + 2) { this.seq = i + 2; this.did = false; if (i) this.look(); sfx('whoosh', 1); } tg = i === 2 ? POSES.upper : u < .06 ? POSES.windup : i ? POSES.punch2 : POSES.punch; if (u < .18) { this.x = clamp(this.x + this.face * 260 * dt, 40, R - 40); if (u > .04) this.blow(i === 2 ? 100 : 114); } } else this.go('tired'); break; }
      case 'charge': if (t < .72) { this.look(); tg = copy(POSES.crouch); if (!this.seq) { this.seq = 1; this.did = false; sfx('ready', .9, .8); w.fx.add({ k: 'word', x: this.x, y: -230, vy: 0, d: .5, r: 56, s: '¡!', col: '#ff4a3a' }); } } else { if (this.seq === 1) { this.seq = 2; sfx('dash', 1.2); } tg = POSES.dash; r = 50; this.x += this.face * 780 * k * dt; this.blow(70, 40); if (Math.random() < .6) w.fx.dust(this.x - this.face * 40, 0, 1, '#e0a0ff'); if (t > 1.35 || this.x < 60 || this.x > R - 60) { this.x = clamp(this.x, 60, R - 60); this.go('tired'); } } break;
      case 'jump': if (t < .3) { tg = POSES.crouch; } else { if (!this.seq) { this.seq = 1; this.did = false; this.look(); this.vy = -1080; this.vx = clamp((p.x - this.x) / .8, -700, 700); sfx('jump'); } this.vy += 2600 * dt; this.x = clamp(this.x + this.vx * dt, 40, R - 40); this.y += this.vy * dt; tg = this.vy < 0 ? POSES.jump : POSES.airkick; r = 30; if (this.vy > 0) this.blow(105, 20); if (this.y >= 0) { this.y = 0; w.fx.dust(this.x, 0, 8); w.fx.shake = Math.max(w.fx.shake, 9); sfx('stomp', 1); if (this.mad) for (const d of [-1, 1]) w.shots.push(new Wave(this.x + d * 50, 0, d * 420, '#ff78fa', 1.1)); this.go('tired'); } } break;
      case 'rays': this.look(); tg = copy(POSES.idle); tg.hd = 'a_angry'; tg.h = 10; this.every(.25, 1.1 / k, this.mad ? 3 : 2, () => w.shots.push(new Beam(() => this.eyeAt(), 'ray', .66 / k, .36, .26))); if (t > .25 + 1.1 / k * (this.mad ? 3 : 2) + .4) this.go('tired'); break;
      case 'storm': tg = copy(POSES.upper); tg.hd = 'a_angry'; this.every(.3, .8 / k, 2, i => { for (let q = -3; q <= 3; q++) { const x = p.x + q * 220 + (i % 2 ? 110 : 0); if (x > 30 && x < R - 30) w.shots.push(new Strike(x, 'sky', 1)); } sfx('zap', .5, 1.6); }); if (t > 2.3) this.go('tired'); break;
      case 'tired': this.look(); tg = copy(POSES.idle); tg.hd = 'a_worry'; tg.n[0] += Math.sin(t * 9) * 14; tg.n[1] += 26; if (t > (this.mad ? 1.2 : 1.45)) this.go('idle'); break;
      case 'dead': this.y = Math.min(0, this.y + 700 * dt); if (t < 1.8) { if (t < 1.6) this.sparks(); tg = copy(POSES.fall); tg.n[0] += Math.sin(t * 40) * 16; } else { if (!this.good) { this.good = true; w.fx.poof(this.x, -190, 140, '#ff9afc'); sfx('poof', 1.3); w.impact(.08, 20); w.fx.add({ k: 'word', x: this.x, y: -260, vy: -40, d: 1, r: 54, s: '¡PLOP!', col: '#ff9afc' }); } { const q = p.x - (p.x > R / 2 ? 170 : -170); this.x += (q - this.x) * (1 - Math.exp(-4 * dt)); } this.look(); tg = copy(POSES.idle); tg.hd = t < 3.4 ? 'a_worry' : 'a_grin'; if (t > 3.9) this.over = true; } break;
    }
    const m = lerpPose(this.pose, tg, 1 - Math.exp(-r * dt)); m.hd = this.good ? tg.hd : 'a_grin'; m.bflip = tg.bflip; this.pose = m;
  }
  draw(c: Ctx) { c.save(); c.translate(this.x, this.y); c.scale(this.face * .235, .235); tinted(c, '#fff', this.flash > 0 ? .7 : 0, 760, q => drawRig(q, this.good ? ALVARO : BAD, this.pose, Math.floor(this.time * 12))); c.restore();
    if (this.st === 'tired') for (let i = 0; i < 3; i++) { const a = this.t * 5 + i * 2.1; star(c, this.x + Math.cos(a) * 60, this.y - 262 + Math.sin(a) * 14, 13, 5, a, '#ffd83a', .45, 4); }
    if (this.good) flyAway(c, this.x, this.y - 190, this.t - 1.8, .25); }
}
