// Bosses of worlds 2-4: El Espiritu de la Arena, El Gordote Radiactivo, El Conejo Guerrero (3 phases).
import { Ctx, part, mid, tinted } from './assets'; import { World, Target, Shot } from './world'; import { rnd, clamp, pick, star, INK, txt } from './fx'; import { sfx } from './audio'; import { bend, Beam, Strike, Carrot, Swoop, Wave, Gas, Mob, boom } from './foes';
export abstract class Big implements Target {
  w = 180; h = 280; alive = true; hp: number; st = 'wait'; t = 0; time = 0; vx = 0; vy = 0; face = -1; flash = 0; seq = 0; n = 0; last = ''; ready = false; over = false; gift = 0; cards: [string, string][] = []; abstract title: string; abstract sub: string; color = '#5fd42a'; marks: number[] = []; tip = ''; onGift = () => { }; steal = 0;
  constructor(public W: World, public x: number, public y: number, public max: number) { this.hp = max; }
  get closed() { return !this.ready; }
  hit(d: number) { if (this.closed || !this.alive) return false; this.dmg(this.st === 'dizzy' ? d * 1.5 : d); return true; }
  dmg(d: number) { this.hp -= d; this.flash = .1; if (this.hp > 0 && this.hp < this.max * [.75, .5, .25, 0][this.gift]) { this.gift++; this.onGift(); } this.hurt(); if (this.hp <= 0 && this.alive) { this.alive = false; this.hp = 0; this.W.slow = 1.4; this.W.impact(.3, 24); sfx('roar', 1.2, .7); for (const s of this.W.shots) s.gone = true; for (const m of this.W.targets) if (m instanceof Mob && m.alive) m.die(this.W, 1); this.go('dead'); } }
  hurt() { }
  go(s: string) { this.st = s; this.t = 0; this.seq = 0; }
  begin() { this.go('enter'); }
  start() { this.ready = true; this.go('idle'); }
  look() { const d = this.W.p.x - this.x; if (Math.abs(d) > 24) this.face = Math.sign(d); }
  touch(r: number, h: number) { const p = this.W.p; if (Math.abs(p.x - this.x) < r + 16 && p.y > this.y - h && p.y - 130 < this.y) p.hurt(this.W, Math.sign(p.x - this.x) || 1); }
  every(at: number, gap: number, n: number, f: (i: number) => void) { if (this.seq < n && this.t >= at + this.seq * gap) f(this.seq++); }
  sparks() { if (Math.floor(this.t * 7) !== Math.floor((this.t - 1 / 60) * 7)) { this.W.fx.hit(this.x + rnd(-110, 110), this.y - rnd(40, 280), Math.random() < .4); sfx('hit', .6); } }
  choose(o: string[]) { this.n++; const k = pick(o.filter(q => q !== this.last)); this.last = k; this.go(k); }
  update(dt: number) { this.t += dt; this.time += dt; this.flash -= dt; this.tick(dt); }
  abstract tick(dt: number): void; abstract draw(c: Ctx): void;
}
// ------------------------------------------------------------------ the sand spirit: steals Robot and wears it as a mask
export class Espiritu extends Big {
  title = 'El Espíritu de la Arena'; sub = 'El ladrón de robots'; color = '#c9b400'; w = 170; h = 250; depth = 1; tx = 0; tip = '¡Salta cuando la línea morada se quede quieta!'; pose = 's_1'; sq = 0;
  constructor(W: World) { super(W, 950, 0, 69); }
  get closed() { return !this.ready || this.depth > .45; }
  get rage() { return this.hp < this.max * .5; }
  eye = () => { const s = .82, f = -this.face; return this.pose === 's_3' ? [this.x + f * -23 * s, this.y - 287 * s] : [this.x + f * -37 * s, this.y - 255 * s]; };
  tick(dt: number) {
    const w = this.W, p = w.p, t = this.t, k = this.rage ? 1.25 : 1; this.sq *= Math.exp(-6 * dt); const sand = (n = 1) => { if (Math.random() < .7) w.fx.dust(this.x + rnd(-90, 90), 0, n, '#e2c876'); };
    switch (this.st) {
      case 'enter': this.look(); this.depth = Math.max(0, 1 - t / .7); if (t < .8) { sand(2); w.fx.shake = Math.max(w.fx.shake, 4); } if (t > .8 && !this.seq) { this.seq = 1; sfx('roar', 1.1, .8); this.sq = .25; } if (t > 1.3 && this.seq === 1) { this.seq = 2; this.steal = 1; sfx('whoosh', 1, .7); } if (t > 2.05 && this.seq === 2) { this.seq = 3; this.steal = 2; this.pose = 's_2'; w.fx.poof(this.x, this.y - 190, 130, '#d9b3ff'); sfx('zap'); w.impact(0, 14); this.cards.push([this.title, this.sub]); } if (t > 4.1) this.start(); break;
      case 'idle': this.look(); this.pose = 's_2'; if (t > .85 / k) this.choose(Math.abs(p.x - this.x) < 170 && this.last !== 'dive' ? ['dive'] : this.rage ? ['ray', 'sky', 'hands', 'dive', 'storm'] : ['ray', 'sky', 'hands', 'dive']); break;
      case 'ray': { this.look(); this.pose = 's_3'; const N = this.rage ? 3 : 2; this.every(.15, 1.37 / k, N, () => w.shots.push(new Beam(this.eye, 'ray', .66 / k, .42, .27))); if (t > N * 1.37 / k + .35) this.go('tired'); break; }
      case 'sky': this.pose = 's_2'; this.every(.3, .85 / k, 3, i => { const o = i % 2 ? 105 : 0; for (let q = -3; q <= 3; q++) { const x = p.x + q * 215 + o; if (x > 30 && x < w.right - 30) w.shots.push(new Strike(x, 'sky', 1.1)); } this.sq = -.12; sfx('spin', .6, .6); }); if (t > 3.6) this.go('tired'); break;
      case 'hands': this.pose = 's_3'; this.every(.2, .6 / k, this.rage ? 5 : 4, () => w.shots.push(new Strike(clamp(p.x + p.vx * .35, 40, w.right - 40), 'hand', .84))); if (t > 3) this.go('tired'); break;
      case 'storm': this.pose = 's_3'; this.look(); this.every(.2, .42, 6, i => w.shots.push(new Strike(i < 3 ? 120 + i * 200 : w.right - 120 - (i - 3) * 200, 'sky', .8))); if (!this.n || t > .6 && this.seq > 2 && this.n > 0 && !w.shots.some(s => s instanceof Beam) && t < 2.2) w.shots.push(new Beam(this.eye, 'ray', .75, .43, .27)); if (t > 3.8) this.go('tired'); break;
      case 'tired': this.pose = 's_2'; this.look(); if (t > 1.15 / k) this.go('idle'); break; // the moment to hit him
      case 'dive': if (t < .45) { this.depth = t / .45; sand(2); } else if (t < 1.35 / k) { this.depth = 1; if (!this.seq) { this.seq = 1; sfx('splash', .8, .5); } this.tx = clamp(p.x, 120, w.right - 120); this.x += clamp(this.tx - this.x, -430 * dt * k, 430 * dt * k); sand(1); } else if (t < 1.35 / k + .53) { this.depth = 1; sand(3); w.fx.shake = Math.max(w.fx.shake, 5); } else { this.depth = Math.max(0, 1 - (t - 1.35 / k - .53) / .16); if (this.seq === 1) { this.seq = 2; sfx('splash', 1.1, .7); this.sq = -.3; } if (t < 1.35 / k + .81) this.touch(61, 210); if (t > 1.35 / k + 1.03) { this.look(); this.go('tired'); } } break;
      case 'dead': if (t < 2) { this.pose = 's_2'; this.sparks(); } else { if (!this.seq) { this.seq = 1; this.pose = 's_1'; this.steal = 3; w.fx.poof(this.x, this.y - 200, 130, '#d9b3ff'); sfx('poof'); } this.depth = Math.min(1, (t - 2.5) / 1.1); sand(2); if (t > 3.6) this.over = true; } break;
    }
  }
  draw(c: Ctx) { if (this.st === 'wait') return; const S = .82, wob = this.st === 'dead' ? 30 : 12, T = this.time;
    if (this.depth > .02) { c.fillStyle = '#d9b75c'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.ellipse(this.x, 6, 118, 26 + Math.sin(T * 20) * 5, 0, Math.PI, 0); c.fill(); c.stroke(); } if (this.depth >= 1) return;
    c.save(); c.beginPath(); c.rect(this.x - 400, -900, 800, 908); c.clip(); c.translate(this.x, this.y + this.depth * 330); const f = -this.face; c.scale(f * S * (1 + this.sq), S * (1 - this.sq) * (1 + Math.sin(T * 3) * .02));
    const [ax, ay] = this.pose === 's_1' ? [915, 1140] : this.pose === 's_2' ? [1270, 1140] : [1615, 1127];
    tinted(c, '#fff', this.flash > 0 ? .5 : 0, 330, q => bend(q, this.pose, ax, ay, u => (Math.sin(T * 3.2 - u * 2.6) * wob + Math.sin(T * 7 - u * 6) * 3) * u * u, 30)); c.restore();
    if (this.pose !== 's_1' && Math.random() < .3) { const [x, y] = this.eye(); this.W.fx.add({ k: 'line', x, y, vx: rnd(-260, 260), vy: rnd(-260, 260), d: .18, r: 5, col: '#d08aff' }); } }
}
// ------------------------------------------------------------------ the big radioactive one
type G = { sx: number; head: number; hy: number; aL: number; aR: number; lL: number; lR: number; lean: number; open: number };
export class Gordote extends Big {
  title = 'El Gordote Radiactivo'; sub = 'Come barriles de desayuno'; color = '#a8f53a'; w = 210; h = 260; g: G = { sx: 0, head: 0, hy: 0, aL: 0, aR: 0, lL: 0, lR: 0, lean: 0, open: 0 }; jel = 0; jv = 0; walk = 0; air = false; fat = 1; rot = 0; tip = '¡Súbete a las plataformas cuando se tire de panza!';
  constructor(W: World) { super(W, 950, -1100, 80); }
  get rage() { return this.hp < this.max * .5; }
  hurt() { this.jv += 5; }
  land() { this.air = false; this.y = 0; this.vy = 0; this.jv -= 13; this.W.fx.dust(this.x, 0, 14); this.W.impact(0, 20); sfx('stomp', 1.4, .8); }
  tick(dt: number) {
    const w = this.W, p = w.p, t = this.t, k = this.rage ? 1.22 : 1; const T: G = { sx: 0, head: Math.sin(this.time * 2.2) * .08, hy: 0, aL: Math.sin(this.time * 3) * .1, aR: -Math.sin(this.time * 3) * .1, lL: 0, lR: 0, lean: 0, open: 0 }; let rate = 12;
    this.jv += (-this.jel * 190 - this.jv * 5) * dt; this.jel += this.jv * dt; if (this.air) { this.vy += 2300 * dt; this.x += this.vx * dt; this.y += this.vy * dt; if (this.y >= 0 && this.vy > 0) this.land(); }
    switch (this.st) {
      case 'enter': if (!this.seq) { this.seq = 1; this.air = true; this.vy = 200; this.vx = 0; } if (this.air) { T.aL = .8; T.aR = -.8; } if (!this.air && this.seq === 1) { this.seq = 2; this.t = 0; } if (this.seq === 2 && t > .7 && t < 2.2) { T.open = 1; T.head = -.25; w.fx.shake = Math.max(w.fx.shake, 5); if (t - dt <= .7) { sfx('burp', 1.4); this.cards.push([this.title, this.sub]); } if (Math.random() < .4) w.fx.add({ x: this.x + this.face * 60, y: -290, vx: this.face * rnd(100, 300), vy: rnd(-90, 60), r: rnd(10, 24), d: .6, col: '#a8f53a' }); } if (this.seq === 2 && t > 2.9) this.start(); break;
      case 'idle': { this.look(); const v = this.face * 95 * k; this.x = clamp(this.x + v * dt, 150, w.right - 150); this.walk += dt * 7; T.lL = Math.sin(this.walk) * .35; T.lR = -Math.sin(this.walk) * .35; T.lean = Math.sin(this.walk) * .05; if (t > .9 / k) this.choose(this.rage ? ['slam', 'spit', 'gas', 'charge', 'slam'] : ['slam', 'spit', 'gas', 'charge']); break; }
      case 'slam': { const N = this.rage ? 2 : 1; if (!this.air && this.seq % 2 === 0 && this.seq < N * 2) { this.look(); T.sx = .2; T.aL = -.6; T.aR = .6; if (t > .67) { this.seq++; this.air = true; const D = .98; this.vx = (clamp(p.x, 150, w.right - 150) - this.x) / D; this.vy = -.5 * 2300 * D; sfx('jump', 1.2, .45); this.jv += 9; } } else if (this.air) { T.aL = .9; T.aR = -.9; T.lL = .5; T.lR = -.5; T.open = 1; if (this.vy > 0) this.touch(106, 150); } else if (this.seq % 2 === 1) { this.seq++; for (const d of [-1, 1]) w.shots.push(new Wave(this.x + d * 90, 0, d * 440, '#b8f56a')); this.touch(106, 150); this.t = 0; } else if (t > .5) this.go('dizzy'); break; }
      case 'spit': this.look(); T.head = t < .55 ? .3 : -.2; T.open = t > .5 ? 1 : 0; T.sx = t < .55 ? .12 : 0; this.every(.6, .2 / k, this.rage ? 6 : 4, i => { const x = this.x + this.face * 80, y = -285, F = rnd(.85, 1.15), tx = p.x + (i - 1.5) * 105; w.shots.push(new Carrot(x, y, (tx - x) / F, (-30 - y - .5 * 1150 * F * F) / F, 1150, 'p_barrel', .24)); sfx('spit', .9, .7); this.jv += 2.5; }); if (t > 2.4) this.go('dizzy'); break;
      case 'gas': this.look(); T.aL = -.5; T.aR = .5; T.open = t > .5 && t < 1.3 ? 1 : 0; T.head = -.15; if (t > .55 && !this.seq) { this.seq = 1; sfx('burp', 1.3, .9); for (let i = 0; i < (this.rage ? 4 : 3); i++) w.shots.push(new Gas(this.x + this.face * (90 + i * 30), -270 + i * 60, this.face * (80 + i * 60))); } if (t > 1.9) this.go('idle'); break;
      case 'charge': if (t < .92) { this.look(); T.lean = -.16; T.sx = .1; this.walk += dt * 26; T.lL = Math.sin(this.walk) * .5; T.lR = -T.lL; if (Math.random() < .5) w.fx.dust(this.x - this.face * 90, 0, 1); rate = 20; } else { if (!this.seq) { this.seq = 1; sfx('roar', .9, 1.3); } this.walk += dt * 24; T.lL = Math.sin(this.walk) * .6; T.lR = -T.lL; T.lean = .2; T.aL = Math.sin(this.walk) * 1.2; T.aR = Math.cos(this.walk) * 1.2; T.open = 1; rate = 26; this.x += this.face * 590 * k * dt; this.touch(82, 230); if (Math.random() < .5) w.fx.dust(this.x, 0, 1); if (this.x < 150 || this.x > w.right - 150) { this.x = clamp(this.x, 150, w.right - 150); w.impact(.05, 20); sfx('stomp', 1.2); this.jv -= 12; this.go('dizzy'); } } break;
      case 'dizzy': T.head = Math.sin(t * 6) * .3; T.lean = Math.sin(t * 4) * .07; T.aL = Math.sin(t * 5) * .3; T.aR = Math.cos(t * 5) * .3; if (t > (this.rage ? 1.5 : 1.9)) this.go('idle'); break;
      case 'dead': if (t < 2.2) { this.sparks(); T.open = 1; this.fat = 1 + Math.min(.55, t * .25); T.aL = .6; T.aR = -.6; if (this.y < 0 && !this.air) this.air = true; } else { if (!this.seq) { this.seq = 1; sfx('burp', 1.5, 1.6); this.air = false; } this.fat = Math.max(.35, this.fat - dt * .5); const a = (t - 2.2) * 7; this.x += Math.cos(a) * 760 * dt; this.y += (Math.sin(a) * 420 - 380) * dt; this.rot += dt * 11; if (Math.random() < .8) w.fx.add({ x: this.x, y: this.y - 100, vx: rnd(-90, 90), vy: rnd(0, 140), r: rnd(10, 26), d: .6, col: '#a8f53a' }); if (t > 4.4) this.over = true; } break;
    }
    const q = 1 - Math.exp(-rate * dt); for (const a in this.g) (this.g as any)[a] += ((T as any)[a] - (this.g as any)[a]) * q;
  }
  draw(c: Ctx) { if (this.st === 'wait') return; const S = .46 * this.fat, g = this.g, sx = clamp(1 - this.jel * .5 + g.sx, .7, 1.4), sy = clamp(1 + this.jel * .5 - g.sx, .65, 1.35), OX = 1110, OY = 1262;
    c.save(); c.translate(this.x, this.y); if (this.rot) { c.translate(0, -120); c.rotate(this.rot); c.translate(0, 120); } c.scale(-this.face * S, S);
    tinted(c, '#fff', this.flash > 0 ? .5 : 0, 640, q => {
      const J = (k: string, x: number, y: number, a: number) => { q.save(); q.translate(x - OX, y - OY); q.rotate(a); part(q, k, x, y); q.restore(); };
      J('g_legL', 1045, 1062, g.lL); J('g_legR', 1158, 1068, g.lR); q.save(); q.translate(0, 1050 - OY); q.rotate(-g.lean); q.scale(sx, sy); q.translate(0, OY - 1050);
      q.save(); q.translate(1165 - OX, 772 - OY); q.rotate(g.head); if (g.open > .5) { q.scale(1.51, 1.51); part(q, 'g_open', 1129, 1016); } else part(q, 'g_head', 1165, 768); q.restore();
      J('g_armL', 938, 878, g.aL); J('g_armR', 1324, 878, g.aR); part(q, 'g_body', OX, OY); q.restore();
    });
    if (this.st === 'dizzy') for (let i = 0; i < 4; i++) { const a = this.t * 5 + i * 1.57; star(c, 40 + Math.cos(a) * 170, -700 + Math.sin(a) * 40, 34, 5, a, '#ffd83a', .45, 12); } c.restore(); }
}
// ------------------------------------------------------------------ the warrior rabbit, three phases
export class Conejo extends Big {
  title = 'El Guardián Conejo'; sub = 'Primera fase: el general'; color = '#ff8a2a'; w = 150; h = 270; ph = 1; sq = 0; lean = 0; rot = 0; walk = 0; stepT = 0; tx = 0; pose = 'w_1'; marks = [1 / 3, 2 / 3]; rise = 1; foot = [[-70, 0], [70, 0]]; under = 0; arm = 0; held = ''; tip = '¡Salta las zanahorias bajas y agáchate con las altas!';
  constructor(W: World) { super(W, 1010, -1000, 76); }
  get closed() { return !this.ready || this.st === 'change' || (this.ph === 2 && this.st === 'dig'); }
  hurt() { const lim = this.max * (3 - this.ph) / 3; if (this.ph < 3 && this.hp <= lim) { this.hp = lim; this.ph++; for (const s of this.W.shots) s.gone = true; for (const m of this.W.targets) if (m instanceof Mob && m.alive) m.die(this.W, 1); this.onGift(); this.W.slow = .8; this.W.impact(.2, 22); sfx('roar', 1.1, 1.2); this.go('change'); } }
  arc(x: number, T: number, g = 2300) { this.vx = (x - this.x) / T; this.vy = (0 - this.y - .5 * g * T * T) / T; }
  fly(dt: number) { this.vy += 2300 * dt; this.x = clamp(this.x + this.vx * dt, 70, this.W.right - 70); this.y += this.vy * dt; if (this.y >= 0 && this.vy > 0) { this.y = 0; this.vy = 0; return true; } return false; }
  eye = () => [this.x - this.face * -17, this.y - 497 * .92 + 20]; gun = () => [this.x + this.face * 205, this.y - 212]; muzzle = () => [this.x + this.face * 196, this.y - 160];
  tick(dt: number) {
    const w = this.W, p = w.p, t = this.t; this.sq *= Math.exp(-7 * dt); let lean = Math.sin(this.time * 2.4) * .015; const R = w.right;
    if (this.st === 'enter') { this.look(); if (this.y < 0) { if (!this.seq) { this.seq = 1; this.vy = 300; this.vx = 0; } this.sq = -.1; if (this.fly(dt)) { this.sq = .3; w.fx.dust(this.x, 0, 12); w.impact(0, 16); sfx('stomp'); this.t = 0; } } else if (this.seq === 1 && t > .5) { this.seq = 2; this.pose = 'w_2'; sfx('ready'); this.cards.push([this.title, this.sub]); } if (this.seq === 2 && t > 2.5) this.start(); }
    else if (this.st === 'change') {
      // out of the uniform jumps the little rabbit, hits the floor with its head and buries itself
      if (this.ph === 2) { if (t < .9) { this.y = Math.min(0, this.y + 600 * dt); this.sparks(); this.sq = Math.sin(t * 50) * .1; } else if (!this.seq) { this.seq = 1; w.fx.poof(this.x, -140, 190, '#7f9a5a'); boom(w, this.x, -150, 120, false); this.pose = 'w_c'; this.w = 130; this.h = 215; this.cards.push(['¡Sin uniforme!', 'Segunda fase: bajo tierra']); sfx('ready', 1, 1.4); this.y = -60; this.vy = -900; this.vx = 0; }
        else if (this.seq === 1) { if (this.vy > -200) { this.pose = 'w_b'; } if (t > 1 && this.fly(dt)) { this.seq = 2; w.impact(.08, 22); sfx('bighit', 1.2, .7); w.fx.hit(this.x, -30, true); w.fx.dust(this.x, 0, 14, '#8a5a34'); this.tx = t; } }
        else { this.under = Math.min(1, (t - this.tx - .35) / .6); if (this.under < 0) this.under = 0; else w.fx.dust(this.x + rnd(-40, 40), 0, 1, '#8a5a34'); if (t > this.tx + 1.5) this.go('dig'); } }
      else { if (t < .8) { this.y = Math.min(0, this.y + 900 * dt); this.sparks(); } else if (t < 2.2) { if (!this.seq) { this.seq = 1; sfx('spin', 1.2, .5); this.pose = 'mech'; this.under = 0; this.rise = 1; this.rot = 0; this.y = 0; this.w = 190; this.h = 440; this.foot = [[this.x - 70, 0], [this.x + 70, 0]]; w.fx.poof(this.x, -40, 160); } this.rise = Math.max(0, 1 - (t - .8) / 1.3); w.fx.shake = Math.max(w.fx.shake, 7); w.fx.dust(this.x + rnd(-150, 150), 0, 1); } else if (this.seq === 1) { this.seq = 2; sfx('roar', 1.3, .6); w.impact(0, 20); this.cards.push(['¡El Mega Robot!', 'Tercera y última fase']); } if (t > 4.1) this.go('idle'); }
    } else if (this.st === 'dead') { if (t < 2.6) { this.sparks(); if (Math.random() < .06) boom(w, this.x + rnd(-120, 120), -rnd(80, 420), 90, false); lean = Math.sin(t * 40) * .03; } else { if (!this.seq) { this.seq = 1; boom(w, this.x, -250, 260, false); for (let i = 0; i < 4; i++) boom(w, this.x + rnd(-160, 160), -rnd(60, 420), 150, false); w.impact(.15, 30); this.pose = 'w_b'; this.y = -260; this.vy = -1250; this.vx = 420; } this.vy += 1500 * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.rot += dt * 14; if (t > 4.4) this.over = true; } }
    else if (this.ph === 1) this.general(dt); else if (this.ph === 2) this.bunny(dt); else lean = this.mech(dt);
    this.lean += (lean - this.lean) * (1 - Math.exp(-14 * dt)); void R;
  }
  general(dt: number) { const w = this.W, p = w.p, t = this.t, R = w.right;
    switch (this.st) {
      case 'idle': this.look(); this.pose = 'w_1'; if (t > .75) this.choose(Math.abs(p.x - this.x) < 190 ? ['jump', 'jump', 'volley'] : ['volley', 'drop', 'dyn', 'guns']); break;
      case 'volley': this.look(); this.pose = 'w_2'; this.every(.65, .6, 4, i => { const [x, y] = this.muzzle(), lo = (i + this.n) % 2 === 0, h = lo ? -38 : -118; w.shots.push(new Carrot(x, lo ? y : h, this.face * 465, lo ? 0 : 0, 0, 'k_car', .3)); const s = w.shots[w.shots.length - 1]; if (lo) { s.vy = (h - y) / .22; (s as any).lvl = h; } this.sq = .06; w.fx.hit(x, y); sfx('spit', 1, 1.3); }); for (const s of w.shots) if ((s as any).lvl && s.y >= (s as any).lvl) { s.y = (s as any).lvl; s.vy = 0; } if (t > 3.5) this.go('tired'); break;
      case 'drop': this.pose = 'w_1'; if (!this.seq) { sfx('ready', 1, .7); this.sq = -.12; } this.every(.3, .45, 4, () => w.targets.push(new Mob(clamp(p.x + rnd(-260, 260), 60, R - 60), -760, 'par', false))); if (t > 2.4) this.go('idle'); break;
      case 'dyn': this.pose = 'w_1'; this.look(); this.every(.45, .7, 2, () => { const m = new Mob(this.x + this.face * 80, 0, 'dyn', false); m.vx = this.face * 300; w.targets.push(m); this.sq = .12; sfx('whoosh'); }); if (t > 1.8) this.go('idle'); break;
      case 'guns': this.pose = 'w_1'; if (!this.seq) { sfx('ready', 1, .7); this.sq = -.12; } this.every(.35, .6, w.targets.length > 3 ? 1 : 2, i => w.targets.push(new Mob(i ? -50 : R + 50, 0, 'gun', false))); if (t > 1.9) this.go('idle'); break;
      case 'jump': if (!this.seq) { this.pose = 'w_1'; this.sq = Math.min(.2, this.sq + dt * 2.4); if (t > .4) { this.seq = 1; this.arc(p.x > R / 2 ? 190 : R - 190, .95); this.sq = -.2; sfx('jump', 1, .6); } } else if (this.seq === 1) { if (this.vy > 0) this.touch(56, 200); if (this.fly(dt)) { this.seq = 2; this.t = 0; this.sq = .28; w.fx.dust(this.x, 0, 10); w.impact(0, 12); sfx('stomp', 1); this.look(); } } else if (t > .5) this.go('idle'); break;
      case 'tired': this.pose = 'w_1'; this.look(); if (t > 1.1) this.go('idle'); break;
    } }
  /** phase 2: the smiling rabbit comes out of the ground, throws carrots with its paw, laughs and hides again */
  bunny(dt: number) { const w = this.W, p = w.p, t = this.t, R = w.right; this.rot = 0; this.pose = 'bust'; this.held = ''; let arm = Math.sin(this.time * 5) * .12, rate = 10;
    const dirt = () => w.fx.dust(this.x + rnd(-60, 60), 0, 1, '#8a5a34');
    switch (this.st) {
      case 'idle': this.go('dig'); break;
      case 'dig': if (t < .35) { this.under = Math.max(this.under, t / .35); dirt(); break; } this.under = 1; if (!this.seq) { this.seq = 1; this.tx = p.x > R / 2 ? rnd(140, 420) : rnd(R - 420, R - 140); sfx('spin', .6, .5); } this.x += clamp(this.tx - this.x, -620 * dt, 620 * dt); dirt(); if (t > 1 && Math.abs(this.tx - this.x) < 4) { this.sq = -.3; sfx('splash', .8, .7); w.fx.dust(this.x, 0, 12, '#8a5a34'); this.go('launch'); } break;
      case 'launch': { this.look(); this.under = Math.max(0, 1 - t / .3); const K = [['k_car', 'k_ray', 'k_rad'], ['k_ice', 'k_car', 'k_bat'], ['k_skull', 'k_rad', 'k_ray'], ['k_rad', 'k_bat', 'k_ice'], ['k_car', 'k_ray', 'k_skull']][this.n % 5];
        const next = .95 + this.seq * 1.5 - t; if (this.seq < 3 && next < .75) { this.held = K[this.seq]; if (next < .5) { arm = .55; rate = 12; } } if (this.seq && t - (.95 + (this.seq - 1) * 1.5) < .28) { arm = -1.25; rate = 34; } // wind up with the carrot in the paw, then throw over the head
        this.every(.95, 1.5, 3, i => { const k = K[i], x = this.x + this.face * 20, y = -215, lob = (F: number, tx: number, g = 1150) => w.shots.push(new Carrot(x, y, (tx - x) / F, (-20 - y - .5 * g * F * F) / F, g, k, .38)); this.held = ''; this.sq = .1; sfx('whoosh', 1, 1.2);
          if (k === 'k_rad') { const tx = clamp(p.x + p.vx * .4, 60, R - 60); lob(1.2, tx); w.shots.push(new Mark(tx, 1.2)); } else if (k === 'k_car') for (const o of [-150, 0, 150]) lob(1.05 + o / 1200, clamp(p.x + o, 40, R - 40)); else if (k === 'k_ray') w.shots.push(new Carrot(x, y - 20, this.face * 940, 0, 0, k, .38, 0, 1)); else if (k === 'k_ice') w.shots.push(new Carrot(x, y, this.face * 270, -120, 0, k, .38, 3.2)); else if (k === 'k_skull') w.shots.push(new Carrot(x, y, this.face * 270, -110, 0, k, .38, 3.4)); else w.shots.push(new Swoop(x, y)); });
        if (t > 5.1) { this.n++; this.go('tired'); } break; }
      case 'tired': this.under = 0; this.look(); if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) { this.sq = .12; sfx('talk', .7, .7); } if (!this.seq) { this.seq = 1; w.fx.add({ k: 'word', x: this.x, y: -300, vy: -25, d: 1.3, r: 40, s: '¡Ja, ja, ja!', col: '#ffb3d9' }); } if (t > 2.2) this.go('dig'); break;
    } this.arm += (arm - this.arm) * (1 - Math.exp(-rate * dt)); }
  mech(dt: number) { const w = this.W, p = w.p, t = this.t, R = w.right; let lean = Math.sin(this.time * 2) * .02;
    const march = (v: number) => { this.x = clamp(this.x + v * dt, 170, R - 170); this.stepT += dt * 2.1; const s = this.stepT % 2; for (let i = 0; i < 2; i++) { const u = (s + i) % 2, F = this.foot[i], home = this.x + (i ? 70 : -70); if (u < 1) { F[0] += (home + Math.sign(v) * 40 - F[0]) * (1 - Math.exp(-9 * dt)); F[1] = -Math.sin(u * Math.PI) * 60; if (u + dt * 2.1 >= 1) { F[1] = 0; w.fx.dust(F[0], 0, 5); sfx('stomp', .6, .9); w.fx.shake = Math.max(w.fx.shake, 5); } } } };
    switch (this.st) {
      case 'idle': this.rise = 0; this.look(); march(clamp((p.x - this.face * 330 - this.x) * 2, -130, 130)); if (t > 1.1) { this.foot.forEach(F => F[1] = 0); this.choose(Math.abs(p.x - this.x) < 230 ? ['laser', 'double'] : ['laser', 'double', 'rain']); } break;
      case 'laser': this.look(); this.every(.1, 1.5, 3, () => w.shots.push(new Beam(this.eye, 'laser', .7, .5, .25))); if (t > 4.8) this.go('tired'); break;
      case 'double': this.look(); this.every(.1, 2.2, 1, () => { w.shots.push(new Beam(this.eye, 'laser', .7, .5, .25), new Beam(this.gun, 'laser', 1.68, .5, .25)); lean = -.07; }); if (t > 3) this.go('tired'); break;
      case 'rain': lean = -.05; this.every(.2, .85, 3, i => { const o = (i % 2) * 110; for (let q = -3; q <= 3; q++) { const x = p.x + q * 220 + o; if (x > 30 && x < R - 30) w.shots.push(new Strike(x, 'red', 1.05)); } }); if (t > 3.3) this.go('tired'); break;
      case 'tired': { lean = Math.sin(t * 6) * .05; for (let i = 0; i < 2; i++) this.foot[i][0] += (this.x + (i ? 70 : -70) - this.foot[i][0]) * dt * 3; if (Math.random() < .2) w.fx.add({ x: this.x + rnd(-60, 60), y: -300, vx: 0, vy: -120, r: 14, d: .6, col: '#cfcfcf' }); if (t > 1.5) this.go('idle'); break; }
    } return lean; }
  draw(c: Ctx) { if (this.st === 'wait') return; c.save();
    const fl = this.flash > 0 ? .5 : 0, sx = 1 + this.sq, sy = 1 - this.sq;
    if (this.pose === 'mech') { const S = .92, drop = this.rise * 520; c.beginPath(); c.rect(this.x - 700, -1200, 1400, 1206); c.clip(); const hip = -200 + Math.sin(this.time * 3) * 4 + drop;
      const leg = (i: number) => { const hx = this.x + (i ? 34 : -34), hy = hip, F = this.foot[i], fx = F[0], fy = F[1] + drop, mx = (hx + fx) / 2, my = (hy + fy) / 2, L = Math.hypot(fx - hx, fy - hy) || 1, l = 118, h = Math.sqrt(Math.max(0, l * l - L * L / 4)), kx = mx + (fy - hy) / L * h * -this.face * -1, ky = my - (fx - hx) / L * h * this.face; const seg = (x: number, y: number, X: number, Y: number) => { const a = Math.atan2(Y - y, X - x), d = Math.hypot(X - x, Y - y); c.save(); c.translate((x + X) / 2, (y + Y) / 2); c.rotate(a); c.scale(d / 163, .74); mid(c, 'm_seg'); c.restore(); }; seg(hx, hy, kx, ky); seg(kx, ky, fx, fy - 26); c.save(); c.translate(kx, ky); c.rotate(this.time * .2 + i); mid(c, 'm_knee', .56); c.restore(); c.save(); c.translate(fx, fy - 26); c.scale(-this.face, 1); mid(c, 'm_foot', .8); c.restore(); };
      leg(this.face > 0 ? 0 : 1); leg(this.face > 0 ? 1 : 0); c.translate(this.x, hip + 20); c.rotate(this.lean * this.face); c.scale(-this.face * S, S); tinted(c, '#fff', fl, 440, q => part(q, 'm_body', 1190, 1070)); c.restore(); return; }
    if (this.under > 0) { c.beginPath(); c.rect(this.x - 300, -900, 600, 908); c.clip(); }
    c.translate(this.x, this.y + this.under * (this.pose === 'bust' ? 260 : 150));
    if (this.pose === 'bust') { const S = .76, T = this.time, bx = 743, by = 1172; c.save(); c.beginPath(); c.rect(-400, -900, 800, 904 - this.under * 260); c.clip(); c.scale(-this.face * S * sx, S * sy); c.rotate(Math.sin(T * 3) * .03 - this.arm * .1); tinted(c, '#fff', fl, 420, q => { q.save(); q.translate(812 - bx, 1040 - by); q.rotate(this.arm); part(q, 'w_arm', 812, 1040); if (this.held) { q.save(); q.translate(92, -168); q.rotate(.55); mid(q, this.held, .62); q.restore(); } q.restore(); part(q, 'w_bust', bx, by); }); c.restore();
      if (this.under < .9) { c.translate(0, -this.under * 260); c.fillStyle = '#6b4023'; c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-92, 5); for (const [x, y, X, Y] of [[-80, -26, -56, -20], [-44, -42, -20, -26], [2, -40, 22, -24], [50, -38, 62, -18], [86, -20, 92, 5]]) c.quadraticCurveTo(x, y, X, Y); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#8a5a34'; for (const [x, y] of [[-50, -8], [-8, -14], [40, -9]]) { c.beginPath(); c.ellipse(x, y, 9, 5, 0, 0, 7); c.fill(); } } c.restore(); return; }
    if (this.pose === 'w_1' || this.pose === 'w_2') { c.scale(-this.face * .5 * sx, .5 * sy); const T = this.time; tinted(c, '#fff', fl, 660, q => bend(q, this.pose, this.pose === 'w_1' ? 655 : 1545, this.pose === 'w_1' ? 1168 : 1178, u => Math.sin(T * 3.4 - u) * 9 * u + this.lean * 300 * u, 24)); }
    else { const h = this.pose === 'w_b' ? 60 : 98; c.translate(0, -h); c.rotate(this.rot); c.scale(-this.face * .62 * sx, .62 * sy); tinted(c, '#fff', fl, 330, q => mid(q, this.pose)); if (this.st === 'dizzy') for (let i = 0; i < 4; i++) { const a = this.t * 5 + i * 1.57; star(c, Math.cos(a) * 130, -200 + Math.sin(a) * 30, 24, 5, a, '#ffd83a', .45, 8); } }
    c.restore(); }
}
export class Mark extends Shot { constructor(x: number, public d: number) { super('mark', x, 0, 0, 0); } update(_w: World, dt: number) { this.t += dt; if (this.t > this.d + .7) this.gone = true; } draw(c: Ctx) { const s = .7 + Math.sin(this.t * 18) * .12; c.save(); c.globalAlpha = .7; c.fillStyle = '#ff5a2a'; c.beginPath(); c.ellipse(this.x, 2, 40 * s, 10 * s, 0, 0, 7); c.fill(); c.restore(); txt(c, '!', this.x, -26, 34 * s, '#ffd83a'); } }
