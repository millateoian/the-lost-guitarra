import { Ctx, part, mid, tinted } from './assets'; import { World, Target, Shot, Item } from './world'; import { rnd, clamp, pick, star, INK } from './fx'; import { sfx } from './audio';
export const OX = 1290, OY = 1232, S = .44, GREEN = '#208000';
type R = { af: number; /* 0 rest .. 1 rubber-arm strike */ leg: number; arm: number; as: number; jaw: number; tail: number; lean: number; sq: number };
export function drawPeje(c: Ctx, r: R, walk = 0) {
  c.save(); c.scale(1 + r.sq, 1 - r.sq); const bob = -r.leg * 6;
  const leg = (k: string, x: number, y: number, a: number) => { c.save(); c.translate(x - OX, y - OY); c.rotate(a); c.strokeStyle = INK; c.lineWidth = 58; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-2, -60); c.lineTo(0, 2); c.stroke(); c.strokeStyle = GREEN; c.lineWidth = 46; c.beginPath(); c.moveTo(-2, -62); c.lineTo(0, 12); c.stroke(); part(c, k, x, y); c.restore(); };
  const body = (f: () => void) => { c.save(); c.translate(0, -230 + bob); c.rotate(r.lean); c.translate(0, 230); f(); c.restore(); };
  body(() => { c.save(); c.translate(1396 - OX, 885 - OY); c.rotate(r.tail); part(c, 'p_tail', 1396, 885); c.restore(); });
  leg('p_legR', 1338, 1000, -Math.sin(walk) * .34); leg('p_legL', 1268, 1028, Math.sin(walk) * .34);
  body(() => {
    part(c, 'p_body', OX, OY);
    // mouth: hinge at the corner, dark inside, the lower lip is its own cut-out
    const hx = 1184 - OX, hy = 828 - OY, ca = Math.cos(-r.jaw), sa = Math.sin(-r.jaw), rot = (x: number, y: number) => [hx + (x - 1184) * ca - (y - 828) * sa, hy + (x - 1184) * sa + (y - 828) * ca];
    if (r.jaw > .02) { c.beginPath(); c.moveTo(hx, hy); for (const [x, y] of [[1130, 834], [1070, 866], [1010, 915]]) c.lineTo(x - OX, y - OY); for (const [x, y] of [[1006, 918], [1070, 872], [1130, 838]]) { const q = rot(x, y); c.lineTo(q[0], q[1]); } c.closePath(); c.fillStyle = '#4a0b16'; c.strokeStyle = INK; c.lineWidth = 9; c.lineJoin = 'round'; c.stroke(); c.fill(); }
    c.save(); c.translate(hx, hy); c.rotate(-r.jaw); part(c, 'p_jaw', 1184, 828); c.restore();
    c.save(); c.translate(1300 - OX, 738 - OY); c.fillStyle = GREEN; c.beginPath(); c.arc(4, 4, 40, 0, 7); c.fill();
    if (r.af < .06) { c.rotate(r.arm); c.scale(r.as, r.as); part(c, 'p_arm', 1300, 738); }
    else { const u = r.af, hx2 = 190 - 790 * u, hy2 = -80 + 250 * u - Math.sin(u * 3.14) * 330, mx = 120 - 390 * u, my = -215 - 90 * Math.sin(u * 3.14) - 20 * u, cx = 2 * mx - hx2 / 2, cy = 2 * my - hy2 / 2, a = Math.atan2(hy2 - cy, hx2 - cx);
      const h = (w: number, col: string, f: number) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 14; i++) { const t = f + (1 - f) * i / 14, v = 1 - t; c.lineTo(2 * v * t * cx + t * t * hx2, 2 * v * t * cy + t * t * hy2); } c.stroke(); };
      h(64, INK, .13); h(46, GREEN, 0); c.translate(hx2, hy2); c.rotate(a - 1.35); c.scale(1.5, 1.5); part(c, 'p_claw', 1488, 655); }
    c.restore();
  }); c.restore();
}
class Cat implements Target { w = 90; h = 120; alive = true; t = 0; st = 'sit'; vx = 0; vy = 0; face = 1; hp = 2; m = 0; flash = 0; cool = rnd(.9, 1.8);
  constructor(public x: number, public y: number, public real: boolean, public b: Boss) { }
  hit(d: number, dir: number, _l: boolean, w: World) { if (!this.alive) return false; this.flash = .12; sfx('meow', .8, this.real ? .8 : 1.4); if (!this.real) { this.alive = false; w.fx.poof(this.x, this.y - 60, 60); w.fx.add({ k: 'word', x: this.x, y: this.y - 120, vy: -60, d: .8, r: 38, s: '¡Era falso!', col: '#d8c8ff' }); w.items.push(new Item('pua', this.x, this.y - 60)); return true; } this.hp--; this.b.dmg(d + 1, w); this.vx = dir * 200; if (this.hp <= 0 || !this.b.alive) { this.alive = false; this.b.uncat(this.x, w); } return true; }
  update(w: World, dt: number) { this.t += dt; this.m -= dt; this.flash -= dt; const p = w.p; if (this.st === 'sit') { this.vx *= Math.exp(-8 * dt); this.face = Math.sign(p.x - this.x) || 1; if (this.t > this.cool) { this.st = 'crouch'; this.t = 0; sfx('meow', .5, rnd(.9, 1.3)); this.m = .5; } } else if (this.st === 'crouch') { if (this.t > .4) { const q = w.plats[this.b.near(p.x)]; const tx = clamp(p.x + rnd(-40, 40), q.x + 40, q.x + q.w - 40), T = .72; this.vx = (tx - this.x) / T; this.vy = (q.y - this.y - .5 * 2200 * T * T) / T; this.st = 'air'; this.t = 0; sfx('jump', .5, 1.4); } }
    else { if (Math.abs(p.x - this.x) < 52 && this.y > p.y - 130 && this.y - 80 < p.y) p.hurt(w, Math.sign(this.vx) || 1); }
    const y0 = this.y; this.vy += 2200 * dt; this.x += this.vx * dt; this.y += this.vy * dt; if (this.vy > 0) { const f = w.floorAt(this.x, y0, this.y); if (f !== null) { this.y = f; this.vy = 0; if (this.st === 'air') { this.st = 'sit'; this.t = 0; this.cool = rnd(.9, 1.7); w.fx.dust(this.x, f, 4); } } } if (this.y > 60) { this.y = w.plats[1].y - 300; this.x = w.plats[1].x + 180; this.vy = 0; this.vx = 0; } }
  draw(c: Ctx) { c.save(); c.translate(this.x, this.y); c.scale(-this.face, 1); const sq = this.st === 'crouch' ? .22 : this.st === 'air' ? -.12 : Math.sin(this.t * 6) * .03; c.scale(.36 * (1 + sq), .36 * (1 - sq)); c.translate(0, -186); if (this.st === 'air') c.rotate(-.4); const tell = this.real && Math.sin(this.b.time * 5) > .55; tinted(c, tell ? '#39c414' : '#fff', this.flash > 0 ? .8 : tell ? .5 : 0, 400, q => mid(q, this.m > 0 ? 'c_2' : 'c_1')); c.restore(); }
}
export class Boss implements Target {
  w = 190; h = 290; max = 52; hp = 52; alive = true; st = 'drop'; t = 0; time = 0; x: number; y: number; vx = 0; vy = 0; face = -1; r: R = { af: 0, leg: 0, arm: 0, as: 1, jaw: 0, tail: 0, lean: 0, sq: 0 }; rot = 0; hops = 0; flash = 0; cats: Cat[] = []; catN = 0; last = ''; n = 0; walk = 0; seq = 0; spinV = 0; over = 0; tx = 0;
  onGift = () => { };
  constructor(public W: World) { const q = W.plats[2]; this.x = q.x + q.w / 2; this.y = q.y - 1000; }
  get rage() { return this.hp < this.max * .3 ? 2 : this.hp < this.max * .62 ? 1 : 0; }
  near(x: number) { let b = 0, d = 1e9; this.W.plats.forEach((q, i) => { const e = Math.abs(q.x + q.w / 2 - x); if (e < d) { d = e; b = i; } }); return b; }
  gift = 0; dmg(d: number, w: World) { this.hp -= d; if (this.hp > 0 && this.hp < this.max * [.75, .5, .25, 0][this.gift]) { this.gift++; this.onGift(); } this.flash = .1; if (this.hp <= 0 && this.alive) { this.alive = false; this.hp = 0; for (const c of this.cats) if (c.alive) { c.alive = false; if (c.real) { this.x = c.x; this.y = c.y; } } this.cats = []; this.go('dead'); w.slow = 1.4; w.impact(.3, 24); sfx('roar', 1.2); sfx('ko'); w.shots = []; } }
  hit(d: number) { if (['drop', 'cats', 'poof', 'dead', 'fly'].includes(this.st)) return false; if (this.st === 'ball' || this.st === 'rev') { this.dmg(d * .5, this.W); return true; } this.dmg(this.st === 'dizzy' ? d * 1.5 : d, this.W); return true; }
  go(s: string) { this.st = s; this.t = 0; this.seq = 0; }
  hop(x: number, y: number, T: number, g = 2300) { this.vx = (x - this.x) / T; this.vy = (y - this.y - .5 * g * T * T) / T; }
  uncat(x: number, w: World) { for (const c of this.cats) if (c.alive) { c.alive = false; w.fx.poof(c.x, c.y - 60, 60); } this.cats = []; const i = this.near(x), q = w.plats[i]; this.x = clamp(x, q.x + 100, q.x + q.w - 100); this.y = q.y; w.fx.poof(this.x, this.y - 140, 150); sfx('poof'); sfx('roar', .8); this.go(this.alive ? 'dizzy' : 'dead'); }
  choose() {
    const w = this.W, p = w.p, me = this.near(this.x), same = this.near(p.x) === me && Math.abs(p.y - this.y) < 150; this.n++;
    if (this.hp < this.max * .42 && this.catN < 1 || this.hp < this.max * .16 && this.catN < 2) { this.catN++; return this.go('poof'); }
    if (same && Math.abs(p.x - this.x) < 230 && this.last !== 'swipe' && Math.random() < .6) { this.last = 'swipe'; return this.go('swipe'); }
    const o = ['spin', 'leap', 'spit', 'spin'].filter(k => k !== this.last); this.last = this.n % 3 === 0 && this.last !== 'spin' ? 'spin' : pick(o); if (this.last === 'spin') this.hops = [2, 3, 4][this.rage]; this.go(this.last === 'spin' ? 'curl' : this.last);
    if (this.rage && Math.random() < .48) { const P = w.plats; for (const x of [P[0].x + P[0].w + 35, P[1].x + P[1].w + 35]) w.shots.push(new Shot('geyser', x, 0, 0, 0)); }
  }
  update(dt: number) {
    const w = this.W, p = w.p, r = this.r; this.t += dt; this.time += dt; this.flash -= dt; const t = this.t, k = 1 + this.rage * .12;
    const T: R = { af: 0, leg: Math.sin(this.time * 4) * .5 + .5, arm: Math.sin(this.time * 2.4) * .12, as: 1, jaw: Math.max(0, Math.sin(this.time * 2.1)) * .1, tail: Math.sin(this.time * 2.7) * .16, lean: Math.sin(this.time * 2) * .02, sq: Math.sin(this.time * 4) * .015 }; let rate = 14;
    const face = () => { if (Math.abs(p.x - this.x) > 20) this.face = Math.sign(p.x - this.x); }, inFront = (d: number) => { const f = (p.x - this.x) * this.face; return f > -50 && f < d && p.y > this.y - 250 && p.y < this.y + 60; };
    const touch = (rad: number, cy: number) => Math.abs(p.x - this.x) < rad + 16 && p.y > this.y - cy - rad && p.y - 130 < this.y - cy + rad;
    switch (this.st) {
      case 'drop': T.arm = -.9; T.jaw = .5; T.sq = -.1; this.fly(dt); if (this.land(dt)) { w.fx.poof(this.x, this.y - 40, 150, '#c8ff9a'); w.fx.dust(this.x, this.y, 12); w.impact(0, 18); sfx('stomp', 1.2); sfx('roar', 1.2); this.go('roar'); } break; // he falls in with Alvaro
      case 'roar': T.jaw = .5; T.arm = -.5 + Math.sin(t * 40) * .06; T.lean = .1; T.tail = Math.sin(t * 22) * .3; w.fx.shake = Math.max(w.fx.shake, 5); break;
      case 'idle': face(); if (t > [1.08, .84, .66][this.rage]) this.choose(); break;
      case 'swipe': if (t < .88 / k) { face(); T.arm = .5; T.as = 1.1; T.lean = .16; T.jaw = .28; T.sq = .04; rate = 12; } else if (t < .88 / k + .2) { if (!this.seq) { this.seq = 1; sfx('whoosh', 1, .7); w.fx.dust(this.x + this.face * 60, this.y, 4); } T.af = 1; T.lean = -.14; T.jaw = .1; rate = 34; if (inFront(235)) p.hurt(w, this.face); } else { if (t < .88 / k + .42) { T.af = 1; T.lean = -.1; } rate = 9; if (this.rage && this.seq === 1 && t > .88 / k + .3) { this.seq = 2; } if (t > 1.64 / k) this.go('idle'); } break;
      case 'leap': if (t < .53 / k) { face(); T.sq = .2; T.jaw = .2; T.arm = .4; rate = 18; } else if (!this.seq) { this.seq = 1; const q = w.plats[this.near(p.x)]; this.hop(clamp(p.x, q.x + 90, q.x + q.w - 90), q.y, .78 / Math.sqrt(k)); this.y -= 2; sfx('jump', 1, .5); w.fx.dust(this.x, this.y, 8); } else if (this.seq === 1) { T.sq = -.12; T.arm = -.9; T.jaw = .35; T.tail = -.4; this.fly(dt); if (this.vy > 0 && touch(70, 70)) p.hurt(w, Math.sign(p.x - this.x) || 1); if (this.land(dt)) { this.seq = 2; this.t = 1; w.impact(0, 16); sfx('stomp'); w.fx.dust(this.x, this.y, 12); for (const d of [-1, 1]) w.shots.push(new Shot('wave', this.x + d * 60, this.y, d * (285 + this.rage * 40), 0)); } } else { T.sq = t < 1.12 ? .22 : 0; rate = 16; if (t > 1.65) this.go('idle'); } break;
      case 'spit': { const N = 2 + this.rage; if (t < .5 / k) { face(); T.lean = .16; T.jaw = .15; T.sq = -.05; rate = 10; } else { T.lean = -.08; T.jaw = .55; rate = 26; if (this.seq < N && t > .5 / k + this.seq * .2) { this.seq++; const mx = this.x + this.face * 135, my = this.y - 165, F = rnd(.75, 1), tx = p.x + (this.seq - 2) * rnd(40, 90); w.shots.push(new Shot('glob', mx, my, (tx - mx) / F, (p.y - 40 - my - .5 * 1150 * F * F) / F)); sfx('spit'); T.sq = .1; } if (t > .5 / k + N * .2 + .55) this.go('idle'); } break; }
      // his spin: curls into the spiked ball of the drawing and bounces from floor to floor
      case 'curl': T.sq = .3; rate = 20; if (t > .22) { w.fx.poof(this.x, this.y - 90, 90, '#c8ff9a'); sfx('poof'); this.go('rev'); this.rot = 0; } break;
      case 'rev': this.spinV = Math.min(26, 6 + t * 28); this.rot += this.spinV * dt * this.face; face(); if (Math.floor(t * 10) !== Math.floor((t - dt) * 10)) { w.fx.dust(this.x - this.face * 40, this.y, 2); sfx('spin', .45, .7 + t * .7); } if (t > .93 / k) { this.go('ball'); this.nextHop(); } break;
      case 'ball': this.rot += 20 * dt * (Math.sign(this.vx) || 1); this.fly(dt); if (touch(48, 78)) p.hurt(w, Math.sign(p.x - this.x) || 1); if (this.land(dt)) { w.fx.dust(this.x, this.y, 8); w.impact(0, 9); sfx('stomp', .8, 1.2); if (--this.hops <= 0) { w.fx.poof(this.x, this.y - 110, 110, '#c8ff9a'); this.go('dizzy'); } else this.nextHop(); } break;
      case 'dizzy': T.lean = Math.sin(t * 5) * .13; T.arm = Math.sin(t * 5) * .4 + .3; T.jaw = .25; T.tail = Math.sin(t * 5 + 1) * .3; if (t > [2.8, 2.55, 2.3][this.rage]) this.go('idle'); break;
      case 'poof': T.sq = .3; if (t > .35) { w.fx.poof(this.x, this.y - 140, 150); sfx('poof'); sfx('meow'); const me = this.near(this.x), pi = this.near(p.x), spots = [0, 1, 2].filter(i => i !== pi); const re = Math.random() < .5 ? 0 : 1; this.cats = spots.map((i, j) => new Cat(w.plats[i].x + w.plats[i].w / 2, w.plats[i].y - (i === me ? 0 : 260), j === re, this)); w.targets.push(...this.cats); this.go('cats'); } break;
      case 'cats': for (const c of this.cats) if (c.alive) c.update(w, dt); break;
      case 'dead': if (w.floorAt(this.x, this.y - 2, this.y + 2) === null) { this.vx = 0; this.vy = Math.max(this.vy, 0); this.fly(dt); this.land(dt); } T.lean = Math.sin(t * 9) * .2; T.arm = Math.sin(t * 13) * .8; T.jaw = .5; T.tail = Math.sin(t * 11) * .5; if (Math.floor(t * 7) !== Math.floor((t - dt) * 7) && t < 2.6) { w.fx.hit(this.x + rnd(-110, 110), this.y - rnd(40, 280), Math.random() < .4); sfx('hit', .6); w.fx.shake = 9; } if (t > 2.7) { w.fx.poof(this.x, this.y - 120, 150, '#c8ff9a'); sfx('poof'); this.go('fly'); this.vy = -900; this.vx = 260 * (Math.sign(this.x - 660) || 1); } break;
      case 'fly': this.vy += 1700 * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.rot += 14 * dt; if (this.y > 20 && !this.over) { this.over = 1; w.fx.drops(this.x, 0, 34, '#8dff3a', 900); sfx('splash', 1.3); } break;
    }
    const q = 1 - Math.exp(-rate * dt); for (const a in r) (r as any)[a] += ((T as any)[a] - (r as any)[a]) * q;
  }
  nextHop() { const w = this.W, P = w.plats, me = this.near(this.x); let i: number; if (this.rage && this.hops % 2 === 0) i = this.near(w.p.x); else i = me === 0 ? 1 : me === 2 ? 1 : this.vx > 0 ? 2 : 0; if (me === 1 && Math.abs(this.vx) < 5) i = w.p.x > this.x ? 2 : 0; const q = P[i]; const x = this.rage && this.near(w.p.x) === i ? clamp(w.p.x, q.x + 60, q.x + q.w - 60) : q.x + q.w / 2 + rnd(-80, 80); this.hop(x, q.y, [1.01, .9, .81][this.rage]); this.tx = q.y; }
  fly(dt: number) { this.vy += 2300 * dt; this.x += this.vx * dt; this.y += this.vy * dt; }
  land(dt: number) { if (this.vy <= 0) return false; const f = this.W.floorAt(this.x, this.y - this.vy * dt, this.y); if (f === null) { if (this.y > 40) { const q = this.W.plats[this.near(this.x)]; this.x = q.x + q.w / 2; this.y = q.y; return true; } return false; } this.y = f; this.vy = 0; return true; }
  draw(c: Ctx) {
    if (this.st === 'cats') { for (const q of this.cats) if (q.alive) q.draw(c); return; } if (this.st === 'fly' && this.over) return;
    c.save(); c.translate(this.x, this.y);
    const peje = () => { c.scale(-this.face * S, S); tinted(c, '#fff', this.flash > 0 ? .55 : 0, 620, q => drawPeje(q, this.r, this.walk)); };
    if (this.st === 'rev' || this.st === 'ball' || this.st === 'fly') { c.translate(0, -80); if (this.st === 'ball') { c.globalAlpha = .28; for (const i of [1, 2]) { c.save(); c.translate(-this.vx * .022 * i, -this.vy * .022 * i); c.rotate(this.rot - i * .4); c.scale(.34, .34); mid(c, 'p_ball'); c.restore(); } c.globalAlpha = 1; } c.rotate(this.rot); const s = .34; c.scale(s, s); tinted(c, '#fff', this.flash > 0 ? .55 : 0, 620, q => { q.save(); q.translate(0, 0); mid(q, 'p_ball'); q.restore(); }); }
    else { peje(); if (this.st === 'dizzy') for (let i = 0; i < 4; i++) { const a = this.t * 5 + i * 1.57; star(c, -120 + Math.cos(a) * 230, -780 + Math.sin(a) * 50, 42, 5, a, '#ffd83a', .45, 12); } }
    c.restore();
  }
}
