import { mesh, safari } from './hunt'; import { umbrella } from './rain'; import { Ctx, part, tinted, size, mid, box } from './assets';
import { ALVARO, WOLFMAN, LUCHA, COP, POSES, LPOSES, Pose, lerpPose, copy, runPose, drawRig } from './rig';
import { Fx, rnd, clamp, pick, star, pua, heart, txt, INK } from './fx';
import * as I from './input'; import { sfx } from './audio';
export const hook = {} as { net: (x: number, y: number, tx: number) => Shot }; // set by jungle.ts, which needs this file first
export type Plat = { x: number; y: number; w: number };
export interface Target { x: number; y: number; w: number; h: number; alive: boolean; hit(dmg: number, dir: number, launch: boolean, w: World, px: number, py: number): boolean }
export class World {
  plats: Plat[] = []; ground = true; left = 0; right = 1e4; fx = new Fx(); freeze = 0; t = 0; p!: Player; targets: Target[] = []; items: Item[] = []; shots: Shot[] = []; ko = 0; picks = 0; slow = 0; umb = false; /* there is an umbrella in this level */ acid = false; /* it is raining acid now */
  floorAt(x: number, y0: number, y1: number, drop = false) { let best: number | null = this.ground && y1 >= 0 ? 0 : null; if (!drop) for (const q of this.plats) if (x > q.x - 14 && x < q.x + q.w + 14 && y0 <= q.y + 4 && y1 >= q.y && (best === null || q.y < best)) best = q.y; return best; }
  impact(f: number, s: number) { this.freeze = Math.max(this.freeze, f); this.fx.shake = Math.max(this.fx.shake, s); }
}
const ease = (cur: Pose, tgt: Pose, r: number, dt: number) => { const o = lerpPose(cur, tgt, 1 - Math.exp(-r * dt)); o.hd = tgt.hd; o.bflip = tgt.bflip; return o; };
const breathe = (b: Pose, t: number, a = 7, sp = 4.2) => { const o = copy(b), s = Math.sin(t * sp) * a, q = Math.sin(t * sp - .7) * a; o.p[1] += s * .5; o.n[1] += s; o.bh[1] += q * 1.3; o.fh[1] += q * 1.5; o.be[1] += q; o.fe[1] += q; o.h += Math.sin(t * sp - .4) * 1.5; return o; };
const COWER: Pose = { ...LPOSES.idle, p: [0, -170], n: [10, -320], h: 10, bh: [-70, -620], be: [-190, -430], fh: [110, -620], fe: [215, -420], bk: [-90, -100], fk: [96, -100] }; // hands over the head: it rains acid
export const HUNT = { ...LUCHA, hat: (c: Ctx) => { const b = box('l_head'); c.save(); c.translate(b[0] - 572 + b[2] / 2, b[1] - 860 + b[3] * .09); c.rotate(-.06); safari(c, b[2] * .86); c.restore(); } };
type Atk = { n: string; total: number; w: number; on: number; off: number; dmg: number; reach: number; up: number; wp: string; pose: string; launch?: boolean; snd: string };
const ATK: Record<string, Atk> = {
  p1: { n: 'p1', total: .25, w: .045, on: .05, off: .15, dmg: 1, reach: 118, up: 175, wp: 'windup', pose: 'punch', snd: 'whoosh' }, p2: { n: 'p2', total: .25, w: .045, on: .05, off: .15, dmg: 1, reach: 122, up: 175, wp: 'windup', pose: 'punch2', snd: 'whoosh' },
  p3: { n: 'p3', total: .42, w: .1, on: .1, off: .26, dmg: 2, reach: 112, up: 260, wp: 'upwind', pose: 'upper', launch: true, snd: 'whoosh' },
  k: { n: 'k', total: .42, w: .11, on: .11, off: .25, dmg: 2, reach: 138, up: 180, wp: 'kickw', pose: 'kick', snd: 'whoosh' }, air: { n: 'air', total: .42, w: .04, on: .05, off: .38, dmg: 2, reach: 120, up: 170, wp: 'jump', pose: 'airkick', snd: 'whoosh' },
};
export class Player {
  x = 150; y = 0; vx = 0; vy = 0; face = 1; on = true; hp = 5; maxHp = 5; meter = 0; inv = 0; st = 'norm'; t = 0; a: Atk | null = null; combo = 0; comboT = 0; seen = new Set<Target>(); pose = copy(POSES.idle); run = 0; coy = 0; cd = 0; sq = 0; drop = 0; airDash = true; flash = 0; ghosts: { x: number; y: number; f: number; p: Pose; t: number }[] = []; ctl = true; anim = 0; god = false; airA = true; fling = false; chill = 0; poison = 0; poisonT = 0; umb = false; umbK = 0; robo = false; /* 82 is the one who fights (level 14) */ bombT = 0; kick = 0; net = 0; /* caught in a hunter's net */ wolf = false; /* bitten: a strong werewolf (level 18) */
  get crouch() { return this.on && I.st.y > .5 && this.st === 'norm' && this.ctl && Math.abs(I.st.x) < .5; }
  hurt(w: World, dir: number) {
    if (this.inv > 0 || this.st === 'super' || this.st === 'dead' || this.st === 'win' || !this.ctl || this.god) return false;
    this.hp--; this.flash = .15; w.impact(.1, 14); sfx('hurt'); sfx('hit', .6); this.a = null; w.fx.hit(this.x, this.y - 90);
    if (this.hp <= 0) { this.st = 'dead'; this.t = 0; this.vx = dir * 260; this.vy = -620; this.on = false; sfx('ko'); w.slow = .7; return true; }
    this.st = 'hurt'; this.fling = false; this.t = 0; this.inv = 1.6; this.vx = dir * 330; this.vy = -330; this.on = false; return true;
  }
  /** green carrot: three hearts go one by one; picking up a heart cures him */
  sick(w: World) { this.poisonT = 2; if (this.god) { this.poison--; return; } if (this.hp <= 1) { this.inv = 0; if (this.hurt(w, 0)) this.poison = 0; else this.poisonT = .3; return; } this.poison--; this.hp--; this.flash = .15; sfx('hurt', .8, .8); for (let i = 0; i < 6; i++) w.fx.add({ x: this.x + rnd(-30, 30), y: this.y - rnd(20, 140), vx: 0, vy: -90, r: rnd(6, 13), d: .7, col: '#7fe04a' }); }
  update(w: World, dt: number) {
    this.anim += dt; this.bombT -= dt; this.kick *= Math.exp(-12 * dt); this.chill -= dt; if (this.net > 0) { this.net -= dt; if (this.ctl && (I.hit('punch') || I.hit('kick') || I.hit('jump') || I.hit('dash'))) { this.net -= .45; this.sq = .14; sfx('hit', .5, 1.7); } if (this.net <= 0) { w.fx.poof(this.x, this.y - 80, 60, '#e8cf94'); sfx('poof', .6, 1.4); } } const ice = this.chill > 0; this.t += ice && this.a ? dt * .5 : dt; if (this.poison > 0 && this.ctl && this.st !== 'dead' && (this.poisonT -= dt) <= 0) this.sick(w); this.inv -= dt; this.cd -= dt; this.comboT -= dt; this.flash -= dt; this.drop -= dt; this.sq *= Math.exp(-14 * dt); const ix = this.ctl ? I.st.x : 0, free = this.st === 'norm' && this.ctl && this.net <= 0; this.umb = w.umb && free && !this.a && I.held('umb'); this.umbK += ((this.umb ? 1 : 0) - this.umbK) * (1 - Math.exp(-22 * dt));
    this.coy = this.on ? .1 : this.coy - dt; if (this.on) { this.airDash = true; this.airA = true; }
    if (free) {
      if (I.hit('super') && this.meter >= 5) { this.meter = 0; this.st = 'super'; this.t = 0; this.seen.clear(); this.vy = 0; this.vx = this.face * 1150; this.a = null; sfx('super'); w.impact(.18, 10); }
      else if (I.hit('dash') && this.cd <= 0 && (this.on || this.airDash)) { if (ix) this.face = Math.sign(ix); this.airDash = false; this.st = 'dash'; this.t = 0; this.a = null; this.vx = this.face * 820; this.vy = 0; this.inv = Math.max(this.inv, .26); sfx('dash'); w.fx.dust(this.x, this.y, 5); }
      else if (this.coy > 0 && I.st.y > .5 && w.plats.some(q => Math.abs(q.y - this.y) < 4 && this.x > q.x - 14 && this.x < q.x + q.w + 14) && w.ground && I.hit('jump')) { this.drop = .22; this.on = false; this.y += 6; this.coy = 0; }
      else if (this.coy > 0 && !(this.a && this.a.n === 'p3' && this.t < .2) && I.hit('jump')) { this.vy = -930; this.on = false; this.coy = 0; this.a = null; this.sq = -.22; sfx('jump'); w.fx.dust(this.x, this.y, 5); }
      if (!I.held('jump') && this.vy < -330 && !this.a) this.vy += 3600 * dt;
      const ready = !this.a || this.t > this.a.total - .02;
      if (ready) {
        if (this.a) { this.a = null; }
        const pu = I.hit('punch') || (I.held('punch') && this.comboT > 0), ki = I.hit('kick') && !(this.robo && this.bombT > 0);
        if ((pu || ki) && st4(this) && !this.umb) {
          if (ix) this.face = Math.sign(ix); this.seen.clear(); this.t = 0;
          if (!this.on) { this.a = ATK.air; this.airA = false; } else if (ki) { this.a = ATK.k; this.combo = 0; } else { this.combo = this.comboT > 0 ? this.combo % 3 + 1 : 1; this.a = ATK['p' + this.combo]; }
          this.comboT = this.a.total + .28; sfx(this.a.snd, .8); if (this.robo) this.fire(w, ki); else if (this.on) this.vx = this.face * (this.a.n === 'k' ? 260 : 210); if (this.a.n === 'p3' && !this.robo) { this.vy = -300; this.on = false; }
        }
      }
    }
    if (this.a && this.t > this.a.on && this.t < this.a.off) this.strike(w, this.a.dmg * (this.wolf ? 1.7 : 1), this.a.reach + (this.wolf ? 22 : 0), this.a.up, !!this.a.launch);
    const max = this.chill > 0 ? 145 : this.umb ? 250 : this.wolf ? 405 : 335; if (this.net > 0 && this.on) this.vx *= Math.exp(-14 * dt);
    if (free) { const tgt = this.crouch ? 0 : ix * max * (this.a && this.on ? .28 : 1); this.vx += (tgt - this.vx) * (1 - Math.exp(-(this.on ? 16 : 8) * dt)); if (ix && !this.a) this.face = Math.sign(ix); }
    else if (this.st === 'dash') { if (Math.floor(this.t * 40) !== Math.floor((this.t - dt) * 40)) this.ghosts.push({ x: this.x, y: this.y, f: this.face, p: this.pose, t: .2 }); if (this.t > .22) { this.st = 'norm'; this.cd = .32; this.vx *= .45; } }
    else if (this.st === 'super') { this.strike(w, 8, 150, 210, true, 60); w.fx.shake = Math.max(w.fx.shake, 5); if (Math.random() < .6) w.fx.add({ k: 'line', x: this.x - this.face * 60, y: this.y - rnd(20, 170), vx: -this.face * 700, vy: 0, d: .25, r: 8, col: '#ff5555' }); if (this.t > .75 || (this.t > .3 && this.x <= w.left + 40) || (this.t > .3 && this.x >= w.right - 40)) { this.st = 'norm'; this.inv = .9; this.vx *= .2; this.vy = -260; } }
    else if (this.st === 'hurt') { if (!this.fling) this.vx *= Math.exp(-2 * dt); if (this.t > .42 || (this.fling && this.on)) { this.st = 'norm'; this.fling = false; } }
    else if (this.st === 'dead') this.vx *= Math.exp(-(this.on ? 7 : 1) * dt);
    else this.vx *= Math.exp(-12 * dt);
    const y0 = this.y, was = this.on, v0 = this.vy; if (this.st !== 'dash' && this.st !== 'super') this.vy = Math.min(1250, this.vy + (this.vy > 0 ? 2850 : 2450) * dt); else this.vy = 0; if (this.robo && this.ctl && I.held('jump')) this.vy = Math.min(this.vy, 260); if (this.umb) this.vy = Math.min(this.vy, 230); // he floats down
    this.x = clamp(this.x + this.vx * dt, w.left + 28, w.right - 28); this.y += this.vy * dt; this.on = false;
    if (this.vy >= 0) { const f = w.floorAt(this.x, y0, this.y, this.drop > 0); if (f !== null) { this.y = f; this.on = true; this.vy = 0; if (!was) { this.sq = clamp(v0 / 4200, .08, .28); w.fx.dust(this.x, f, 4); sfx('land', .5); if (this.a?.n === 'air') this.a = null; } } }
    for (const g of this.ghosts) g.t -= dt; this.ghosts = this.ghosts.filter(g => g.t > 0);
    // pose
    let tg: Pose, r = 24; const sp = Math.abs(this.vx);
    if (this.a) { const wind = this.t < this.a.w; tg = POSES[wind ? this.a.wp : this.a.pose]; r = wind ? 38 : 60; if (this.t > this.a.off + .05) { r = 18; } }
    else if (this.st === 'dash') { tg = POSES.dash; r = 50; }
    else if (!this.on) { tg = this.vy < 120 ? POSES.jump : POSES.fall; r = 16; tg = breathe(tg, this.anim, 9, 16); }
    else if (this.crouch) tg = breathe(POSES.crouch, this.anim, 4);
    else if (sp > 40) { this.run += sp * dt / 262; tg = runPose(POSES.idle, this.run, false, clamp(sp / 260, .45, 1)); r = 40; if (Math.floor(this.run * 2) !== Math.floor((this.run - sp * dt / 262) * 2) && sp > 200) { w.fx.add({ x: this.x - this.face * 14, y: this.y - 4, vx: -this.face * 60, vy: -30, r: 8, d: .3, col: '#f3e3cf' }); } }
    else { tg = breathe(POSES.idle, this.anim); if (this.hp === 1) tg.hd = 'a_worry'; r = 16; }
    if (this.umb) { tg = copy(tg); tg.fh = [165, -610]; tg.fe = [188, -470]; }
    this.pose = ease(this.pose, tg, r, dt);
  }
  /** 82's weapons (Alvaro's idea): a laser out of his eye and bombs shaped like hearts */
  fire(w: World, bomb: boolean) { this.airA = true; this.kick = 1; const x = this.x + this.face * 34, y = this.y - 96; if (bomb) { this.bombT = .8; w.shots.push(new HeartBomb(x, y - 20, this.face * 560 + this.vx * .4, -430)); sfx('spit', 1, 1.5); } else { const big = this.a!.n === 'p3'; w.shots.push(new Laser(x, y, this.face, big)); sfx('laser', big ? .7 : .4, big ? 1.2 : 1.7); } w.fx.hit(x, y); }
  strike(w: World, dmg: number, reach: number, up: number, launch: boolean, back = 0) {
    if (this.robo && this.st !== 'super') return; // he shoots instead
    const x0 = this.face > 0 ? this.x - back : this.x - reach, x1 = this.face > 0 ? this.x + reach : this.x + back, y0 = this.y - up, y1 = this.y - 8;
    for (const e of w.targets) if (e.alive && !this.seen.has(e) && e.x + e.w / 2 > x0 && e.x - e.w / 2 < x1 && e.y > y0 && e.y - e.h < y1) {
      this.seen.add(e); const hx = clamp(this.x + this.face * reach * .8, e.x - e.w * .4, e.x + e.w * .4), hy = clamp(this.y - (launch ? 150 : 100), e.y - e.h * .9, e.y - e.h * .15);
      if (e.hit(dmg, this.face, launch, w, hx, hy)) { const big = dmg > 1; w.fx.hit(hx, hy, big); w.impact(big ? .09 : .055, big ? 9 : 4); sfx(big ? 'bighit' : 'hit'); if (this.st !== 'super') this.meter = Math.min(5, this.meter + dmg * .16); if (this.a?.n === 'air') { this.vy = Math.min(this.vy, -430); } }
    }
  }
  /** 82 fights himself: he floats and shoots instead of using fists */
  drawRobo(c: Ctx) { const dead = this.st === 'dead', b = dead && this.on ? 0 : Math.sin(this.anim * 5) * 6, hot = this.kick > .15, y = this.y - (dead ? this.on ? 40 : 80 : 96) + b; for (const g of this.ghosts) { c.save(); c.globalAlpha = g.t * 2; c.translate(g.x, g.y - 96); c.scale(.24, .24); mid(c, 'r_mad'); c.restore(); }
    if (hot && !dead) star(c, this.x + this.face * 46, y, 34 * this.kick + 8, 8, this.anim * 20, '#aee6ff', .5, 5);
    c.save(); c.translate(this.x - this.face * this.kick * 12, y); if (this.inv > 0 && this.st === 'norm' && Math.floor(this.inv * 16) % 2) c.globalAlpha = .45; if (this.st === 'super') { star(c, 0, 0, 120 + Math.sin(this.t * 50) * 14, 12, this.t * 14, '#1fa8ff', .6, 7); c.rotate(this.t * 26 * this.face); } else c.rotate(dead ? (this.on ? 1.4 : this.t * 5) : this.st === 'hurt' ? -this.t * 9 * this.face : clamp(this.vx / 1500, -.3, .3) + (hot ? -.12 * this.face : 0)); const k = .235 * (1 + this.sq * .6); c.scale(k, k); tinted(c, '#fff', this.flash > 0 ? .8 : 0, 420, q => mid(q, dead ? 'r_calm' : this.st === 'win' ? 'r_happy' : this.a || this.st !== 'norm' ? 'r_mad' : 'r_ok')); c.restore(); }
  draw(c: Ctx) {
    if (this.robo) return this.drawRobo(c); const S = this.wolf ? .262 : .235, A = this.wolf ? WOLFMAN : ALVARO, n = this.wolf ? 'w' : 'a';
    for (const g of this.ghosts) { c.save(); c.globalAlpha = g.t * 2; c.translate(g.x, g.y); c.scale(S * g.f, S); drawRig(c, A, g.p); c.restore(); }
    c.save(); c.translate(this.x, this.y); c.scale(this.face, 1); if (this.inv > 0 && this.st === 'norm' && Math.floor(this.inv * 16) % 2) c.globalAlpha = .45;
    if (this.st === 'super') { c.translate(0, -88 + Math.sin(this.t * 60) * 3); const k = .28, pu = 1 + Math.sin(this.t * 45) * .05; c.save(); c.scale(k * pu * 1.08, k * pu); c.globalAlpha = .5; mid(c, 'aura'); c.restore(); c.scale(k, k); c.translate(70, 10); mid(c, n + '_super'); }
    else if (this.st === 'hurt') { c.translate(0, -88); c.rotate(-this.t * .5); c.scale(S, S); tinted(c, '#fff', this.flash > 0 ? .8 : 0, 680, q => { q.save(); q.translate(0, 0); mid(q, n + '_hurt'); q.restore(); }); }
    else if (this.st === 'dead') { if (this.on) { c.translate(0, -38); c.scale(S * 1.05, S * 1.05); mid(c, n + '_ko'); c.translate(130, -190); for (let i = 0; i < 3; i++) { const a = this.t * 5 + i * 2.1; star(c, Math.cos(a) * 150, Math.sin(a) * 40, 34, 5, a, '#ffd83a', .45, 12); } } else { c.translate(0, -88); c.rotate(-this.t * 4); c.scale(S, S); mid(c, n + '_hurt'); } }
    else if (this.st === 'win') { const b = Math.abs(Math.sin(this.t * 7)); c.translate(0, -90 - b * 26); c.scale(S, S * (1 + b * .05)); mid(c, n + '_win'); }
    else { c.scale(S * (1 + this.sq), S * (1 - this.sq)); tinted(c, this.flash > 0 ? '#fff' : this.chill > 0 ? '#7fe0ff' : '#6ad43a', this.flash > 0 ? .8 : this.chill > 0 ? .5 : this.poison > 0 ? .3 + Math.sin(this.anim * 9) * .15 : 0, 640, q => drawRig(q, A, this.pose, Math.floor(this.anim * 12))); if (this.umbK > .12) { c.translate(this.pose.fh[0], this.pose.fh[1]); c.rotate(-.2); umbrella(c, this.umbK); } }
    c.restore(); if (this.net > 0) { c.save(); c.translate(this.x + Math.sin(this.anim * 30) * 2, this.y - 80); mesh(c, 74); c.restore(); } if (this.chill > 0) for (let i = 0; i < 5; i++) { const a = this.anim * 1.4 + i * 1.257; star(c, this.x + Math.cos(a) * 46, this.y - 82 + Math.sin(a * 1.7) * 62, 13, 6, a, '#aef0ff', .35, 4); } if (this.poison > 0) for (let i = 0; i < 4; i++) { const u = (this.anim * .9 + i / 4) % 1; c.fillStyle = '#7fe04a'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(this.x - 30 + i * 20, this.y - 60 - u * 100, 8 * (1 - u) + 2, 0, 7); c.stroke(); c.fill(); }
  }
}
const st4 = (p: Player) => p.on || p.airA;
export class Luchador implements Target {
  w = 74; h = 160; hp: number; alive = true; st = 'enter'; t = 0; vx = 0; vy = 0; face = -1; on = false; pose = copy(LPOSES.idle); anim = rnd(0, 9); run = 0; next = ''; flash = 0; gone = false; rot = 0; sc: number; speed: number; cool = rnd(.3, 1); did = false; spot = rnd(80, 150); bnc = 0; side = pick([-1, 1]); netT = rnd(.6, 1.6);
  constructor(public x: number, public y: number, public kind: string, public asleep = false, public cop = false, public hunt = false) { this.hp = kind === 'big' ? 8 : 4; this.sc = kind === 'big' ? .335 : rnd(.262, .285); this.speed = kind === 'fast' ? 250 : kind === 'big' ? 120 : 180; if (kind === 'big') { this.w = 96; this.h = 200; } }
  hit(d: number, dir: number, launch: boolean, w: World) {
    if (!this.alive) return false; this.hp -= d; this.flash = .12; this.asleep = false; this.face = -dir;
    if (this.hp <= 0) { this.alive = false; this.st = 'ko'; this.t = 0; this.vx = dir * rnd(420, 640); this.vy = launch ? -900 : -560; this.on = false; w.ko++; sfx('ko', .7); if (Math.random() < .13) w.items.push(new Item('heart', this.x, this.y - 100)); else for (let i = 0; i < 2; i++) w.items.push(new Item('pua', this.x + rnd(-20, 20), this.y - 100, rnd(-160, 160))); return true; }
    if (this.kind === 'big' && d < 2 && this.st === 'wind') return true;
    this.st = 'hurt'; this.t = 0; this.vx = dir * (launch ? 240 : d > 1 ? 330 : 150); if (launch) { this.vy = -520; this.on = false; } return true;
  }
  update(w: World, dt: number) {
    this.t += dt; this.anim += dt; this.flash -= dt; this.cool -= dt; const p = w.p, dx = p.x - this.x, ad = Math.abs(dx); let tg = LPOSES.idle, r = 18;
    if (this.asleep) { if (ad < 520) this.asleep = false; else { this.pose = ease(this.pose, breathe(LPOSES.idle, this.anim, 6), 12, dt); this.phys(w, dt); return; } }
    if (this.st === 'ko') { this.rot += dt * 9 * Math.sign(this.vx); this.vy += 2200 * dt; this.x += this.vx * dt; this.y += this.vy * dt; const f = w.floorAt(this.x, this.y - this.vy * dt, this.y); if (f !== null && this.vy > 0) { this.y = f; if (this.bnc++ < 1) { this.vy = -360; this.vx *= .5; w.fx.dust(this.x, f, 6); sfx('stomp', .5); } else { this.vy = 0; this.vx *= Math.exp(-10 * dt); this.rot = 0; this.on = true; } } if (this.t > 1.7) { this.gone = true; w.fx.poof(this.x, this.y - 30, 50); sfx('poof', .5); } return; }
    if (this.st === 'hurt') { tg = LPOSES.hurt; r = 40; this.vx *= Math.exp(-5 * dt); if (this.t > .34 && this.on) { this.st = 'walk'; this.cool = rnd(.25, .8); } }
    else if (this.st === 'enter' || this.st === 'walk') {
      if (this.on) {
        if (w.acid) { this.vx *= Math.exp(-9 * dt); this.pose = ease(this.pose, COWER, 16, dt); this.pose.n[0] += Math.sin(this.anim * 34) * 3; this.phys(w, dt); return; }
        if (this.x > w.left && this.x < w.right) this.st = 'walk'; // arrived: from here on he can also climb down from a ledge
        if (ad > 12) this.face = Math.sign(dx); const near = w.targets.filter(e => e instanceof Luchador && e.alive && e !== this) as Luchador[], busy = near.filter(e => e.st === 'wind' || e.st === 'act').length; let want = p.x - this.face * (this.cool > 0 || busy > 1 ? this.spot + 90 : 78);
        for (const e of near) if (Math.abs(e.x - this.x) < 62) want += (this.x < e.x || (this.x === e.x && this.side < 0) ? -70 : 70);
        const d = want - this.x; const v = Math.abs(d) > 14 ? Math.sign(d) * this.speed : 0; this.vx += (v - this.vx) * (1 - Math.exp(-10 * dt));
        if (Math.abs(this.vx) > 30) { this.run += this.vx * this.face * dt / 190; tg = runPose(LPOSES.idle, this.run, true, .95); r = 30; } else tg = breathe(LPOSES.guard, this.anim, 8, 7);
        if (this.kind === 'net' && (this.netT -= dt) <= 0 && p.st !== 'dead' && p.ctl && p.net <= 0 && ad > 190 && ad < 620 && this.x > w.left && this.x < w.right && !w.shots.some(q => q.k === 'net') && !near.some(e => e.st === 'cast')) { this.st = 'cast'; this.t = 0; }
        else if (p.st !== 'dead' && p.ctl && this.cool <= 0 && busy < 2) { if (ad < 125 && Math.abs(p.y - this.y) < 110) { this.next = Math.random() < (this.kind === 'fast' ? .35 : .4) ? 'kick' : 'punch'; this.st = 'wind'; this.t = 0; } else if (p.y < this.y - 100 && ad < 300 && Math.random() < .02) { this.vy = -930; this.vx = dx * 1.5; this.on = false; this.st = 'leap'; this.t = 0; sfx('jump', .5, .7); } }
      } else { tg = LPOSES.jump; }
    }
    else if (this.st === 'leap') { tg = LPOSES.jump; if (this.on && this.t > .1) { this.st = 'walk'; this.cool = rnd(.4, .9); } }
    else if (this.st === 'cast') { tg = LPOSES.windup; r = 14; this.vx *= Math.exp(-12 * dt); if (this.t > .62) { w.shots.push(this.toss(w)); this.st = 'walk'; this.cool = rnd(1.2, 2); this.netT = rnd(3.5, 5.5); sfx('whoosh', 1, .7); } }
    else if (this.st === 'wind') { tg = LPOSES[this.next === 'kick' ? 'kickw' : 'windup']; r = 14; this.vx *= Math.exp(-12 * dt); if (this.t > (this.kind === 'fast' ? .4 : .52)) { this.st = 'act'; this.t = 0; this.did = false; this.vx = this.face * (this.kind === 'big' ? 330 : 270); sfx('whoosh', .7, .8); } }
    else if (this.st === 'act') { tg = LPOSES[this.next]; r = 55; this.vx *= Math.exp(-7 * dt); if (!this.did && this.t < .16) { const re = (this.kind === 'big' ? 150 : 124), f = (p.x - this.x) * this.face; if (f > -18 && f < re && p.y > this.y - this.h && p.y - (p.crouch ? 88 : 140) < this.y - (this.next === 'kick' ? 40 : 88)) if (p.hurt(w, this.face)) this.did = true; } if (this.t > .5) { this.st = 'walk'; this.cool = rnd(.7, 1.7); this.spot = rnd(80, 170); } }
    this.pose = ease(this.pose, tg, r, dt); this.phys(w, dt);
  }
  phys(w: World, dt: number) { const y0 = this.y; this.vy += 2400 * dt; this.x = this.st === 'enter' && (this.x < w.left || this.x > w.right) ? this.x + this.vx * dt : clamp(this.x + this.vx * dt, w.left + 20, w.right - 20); this.y += this.vy * dt; const was = this.on; this.on = false; if (this.vy >= 0) { const f = w.floorAt(this.x, y0, this.y, this.vy < 500 && y0 < -30 && w.p.y > -20 && this.st === 'walk'); if (f !== null) { if (!was && this.vy > 500) { w.fx.dust(this.x, f, 6); sfx('land', .5, .8); } this.y = f; this.vy = 0; this.on = true; } } }
  toss(w: World): Shot { return hook.net(this.x + this.face * 40, this.y - 150, w.p.x); }
  rig(c: Ctx) { drawRig(c, this.cop ? COP : this.hunt ? HUNT : LUCHA, this.pose, Math.floor(this.anim * 12)); }
  ko(c: Ctx) { this.cop ? mid(c, 'lp_ko', .6) : mid(c, 'l_ko'); }
  draw(c: Ctx) {
    c.save(); c.translate(this.x, this.y); c.scale(this.face, 1); const s = this.sc;
    if (this.st === 'ko') { if (this.t > 1.2 && Math.floor(this.t * 18) % 2) c.globalAlpha = .35; const k = s * 1.62; if (this.on) { c.translate(0, -34); c.scale(k, k); this.ko(c); } else { c.translate(0, -70); c.rotate(this.rot * this.face); c.scale(k, k); this.ko(c); } }
    else { c.scale(s, s); tinted(c, '#fff', this.flash > 0 ? .85 : 0, 640, q => this.rig(q)); if (this.st === 'wind' || this.st === 'cast') { c.scale(this.face, 1); const u = Math.min(1, this.t * 9); txt(c, '!', 0, -700, 190 * u, '#ff4a3a'); } if (this.asleep) { c.scale(this.face, 1); const u = this.anim % 1.6 / 1.6; c.globalAlpha = 1 - u; txt(c, 'z', 100 + u * 60, -640 - u * 130, 90, '#fff'); } }
    c.restore();
  }
}
export class Item {
  t = rnd(0, 5); gone = false; vy = -300; on = false; constructor(public k: string, public x: number, public y: number, public vx = 0, public fixed = false) { }
  update(w: World, dt: number) { this.t += dt; if (!this.fixed && !this.on) { this.vy += 1300 * dt; const y0 = this.y; this.y += this.vy * dt; this.x = clamp(this.x + this.vx * dt, w.left + 20, w.right - 20); const f = this.vy > 0 ? w.floorAt(this.x, y0 + 26, this.y + 26) : null; if (f !== null) { this.y = f - 26; this.on = true; } if (this.y > 200) this.gone = true; }
    const p = w.p; if (Math.abs(p.x - this.x) < 46 && this.y > p.y - 190 && this.y < p.y + 20 && p.st !== 'dead') { this.gone = true; if (this.k === 'heart') { p.hp = Math.min(p.maxHp, p.hp + 1); p.poison = 0; sfx('heart'); w.fx.add({ k: 'word', x: this.x, y: this.y - 40, vy: -60, d: .7, r: 34, s: '+1', col: '#ff7a7a' }); } else { w.picks++; p.meter = Math.min(5, p.meter + .2); sfx('ui', .8, 1.6); } for (let i = 0; i < 5; i++) w.fx.add({ k: 'line', x: this.x, y: this.y, vx: rnd(-300, 300), vy: rnd(-300, 300), d: .2, r: 6, col: '#fff3b0' }); } }
  draw(c: Ctx) { const y = this.y + Math.sin(this.t * 4) * 5; if (this.k === 'heart') { heart(c, this.x, y - 6, 1.7 + Math.sin(this.t * 6) * .1, true); } else pua(c, this.x, y, 1.15, this.t * 3); }
}
/** what 82 shoots hits enemies, never the player */
const struck = (w: World, x: number, y: number, rx: number, ry: number) => w.targets.filter(e => e.alive && Math.abs(e.x - x) < rx + e.w / 2 && y + ry > e.y - e.h && y - ry < e.y);
export class Shot { t = 0; gone = false; constructor(public k: string, public x: number, public y: number, public vx: number, public vy: number) { }
  update(w: World, dt: number) { this.t += dt; const p = w.p, near = (r: number, yy = this.y) => Math.abs(p.x - this.x) < r + 20 && yy + r > p.y - (p.crouch ? 90 : 145) && yy - r < p.y;
    if (this.k === 'glob') { this.vy += 1150 * dt; const y0 = this.y; this.x += this.vx * dt; this.y += this.vy * dt; if (Math.random() < .4) w.fx.add({ k: 'drop', x: this.x, y: this.y, vy: 20, g: 600, r: 6, d: .35, col: '#8dff3a' }); if (near(22)) { if (p.hurt(w, Math.sign(this.vx) || 1)) this.pop(w); } const f = this.vy > 0 ? w.floorAt(this.x, y0 + 14, this.y + 14) : null; if (f !== null) { this.pop(w); w.fx.add({ k: 'puddle', x: this.x, y: f + 3, r: 46, d: .9, col: '#8dff3a' }); } if (this.y > 20) this.pop(w); }
    else if (this.k === 'wave') { this.x += this.vx * dt; const q = w.plats.find(a => this.x > a.x && this.x < a.x + a.w && Math.abs(a.y - this.y) < 6); if (!q || this.t > 1.6) this.gone = true; if (Math.random() < .5) w.fx.dust(this.x, this.y, 1, '#d8ffc0'); if (Math.abs(p.x - this.x) < 34 && p.y > this.y - 40 && p.y < this.y + 8) p.hurt(w, Math.sign(this.vx)); }
    else if (this.k === 'geyser') { if (this.t < 1) { if (Math.random() < .35) w.fx.drops(this.x, 0, 1, '#8dff3a', 260); } else { if (this.t - dt < 1) { sfx('splash'); w.fx.shake = Math.max(w.fx.shake, 6); } if (Math.random() < .7) w.fx.drops(this.x, -this.top(), 1, '#baff7a', 260); if (Math.abs(p.x - this.x) < 46 && p.y > -this.top() - 10) p.hurt(w, Math.sign(p.x - this.x) || 1); if (this.t > 2) this.gone = true; } } }
  top() { const u = (this.t - 1); return u < 0 ? 0 : 470 * Math.min(1, u * 6) * (u > .8 ? (1 - u) * 5 : 1); }
  pop(w: World) { this.gone = true; w.fx.drops(this.x, this.y, 7); sfx('splash', .4, 1.5); }
  draw(c: Ctx) {
    if (this.k === 'glob') { c.save(); c.translate(this.x, this.y); c.rotate(Math.atan2(this.vy, this.vx)); c.fillStyle = '#8dff3a'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.ellipse(-4, 0, 26, 18, 0, 0, 7); c.stroke(); c.fill(); c.fillStyle = '#e2ffc0'; c.beginPath(); c.ellipse(4, -6, 7, 4, .4, 0, 7); c.fill(); c.restore(); }
    else if (this.k === 'wave') { const h = 40 + Math.sin(this.t * 40) * 6; c.fillStyle = '#c8ff8a'; c.strokeStyle = INK; c.lineWidth = 5; const d = Math.sign(this.vx); c.beginPath(); c.moveTo(this.x - d * 34, this.y); c.quadraticCurveTo(this.x, this.y - 4, this.x + d * 8, this.y - h); c.quadraticCurveTo(this.x + d * 34, this.y - h * .5, this.x + d * 26, this.y); c.closePath(); c.fill(); c.stroke(); }
    else if (this.t > 1) { const h = this.top(), wob = Math.sin(this.t * 40) * 5; c.fillStyle = '#7dea2e'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(this.x - 46, 20); c.lineTo(this.x - 34 + wob, -h); c.quadraticCurveTo(this.x, -h - 50, this.x + 34 - wob, -h); c.lineTo(this.x + 46, 20); c.fill(); c.stroke(); c.fillStyle = '#c9ff8f'; c.fillRect(this.x - 12, -h + 14, 16, h); }
    else { star(c, this.x, -26 - Math.sin(this.t * 14) * 6, 20, 3, -Math.PI / 2, '#ffd83a', .55, 5); txt(c, '!', this.x, -26 - Math.sin(this.t * 14) * 6, 20, INK, 'center', 0); } }
}
/** Alvaro's robot friend: follows him and gives tips */
export class Laser extends Shot { constructor(x: number, y: number, public dir: number, public big: boolean) { super('mine', x, y, dir * 1350, 0); }
  update(w: World, dt: number) { this.t += dt; this.x += this.vx * dt; const e = struck(w, this.x, this.y, 30, this.big ? 34 : 18)[0]; if (e && e.hit(this.big ? 2.2 : 1.1, this.dir, this.big, w, this.x, this.y)) { this.gone = true; w.fx.hit(e.x - this.dir * e.w * .3, this.y, this.big); w.impact(.03, this.big ? 7 : 3); sfx(this.big ? 'bighit' : 'hit', .7, 1.3); w.p.meter = Math.min(5, w.p.meter + (this.big ? .24 : .13)); } if (this.t > .75 || this.x < w.left - 80 || this.x > w.right + 80) this.gone = true; }
  draw(c: Ctx) { const L = this.big ? 130 : 86, k = this.big ? 1.6 : 1; c.lineCap = 'round'; for (const [l, q] of [[24, INK], [15, '#1fa8ff'], [6, '#fff']] as [number, string][]) { c.strokeStyle = q; c.lineWidth = l * k; c.beginPath(); c.moveTo(this.x - this.dir * L / 2, this.y); c.lineTo(this.x + this.dir * L / 2, this.y); c.stroke(); } } }
export class HeartBomb extends Shot { constructor(x: number, y: number, vx: number, vy: number) { super('mine', x, y, vx, vy); }
  update(w: World, dt: number) { this.t += dt; this.vy += 1350 * dt; const y0 = this.y; this.x += this.vx * dt; this.y += this.vy * dt; if (Math.random() < .5) w.fx.add({ k: 'line', x: this.x, y: this.y - 30, vx: rnd(-120, 120), vy: rnd(-200, -40), d: .2, r: 5, col: '#ffd83a' }); const f = this.vy > 0 ? w.floorAt(this.x, y0 + 24, this.y + 24) : null; if (struck(w, this.x, this.y, 20, 22).length || f !== null || this.t > 2) this.boom(w); }
  boom(w: World) { this.gone = true; for (const e of struck(w, this.x, this.y, 120, 130)) if (e.hit(4.4, Math.sign(e.x - this.x) || 1, true, w, e.x, e.y - 80)) { w.fx.hit(e.x, e.y - 90, true); w.p.meter = Math.min(5, w.p.meter + .45); } w.shots.push(new HeartBoom(this.x, this.y)); w.impact(.05, 14); sfx('bighit', 1, .8); sfx('heart', .7, 1.2); }
  draw(c: Ctx) { c.save(); c.translate(this.x, this.y); c.rotate(this.t * 6 * (Math.sign(this.vx) || 1)); c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -16); c.quadraticCurveTo(6, -36, 18, -34); c.stroke(); star(c, 20, -36, 11 + Math.sin(this.t * 50) * 4, 6, this.t * 9, '#ffd83a', .45, 3); heart(c, 0, 0, 2, true); c.restore(); } }
class HeartBoom extends Shot { constructor(x: number, y: number) { super('mine', x, y, 0, 0); }
  update(_w: World, dt: number) { this.t += dt; if (this.t > .5) this.gone = true; }
  draw(c: Ctx) { const u = this.t / .5, r = 40 + 110 * Math.sqrt(u); c.save(); c.globalAlpha = 1 - u * u; star(c, this.x, this.y, r, 12, u, '#ff9ac0', .66, 6); heart(c, this.x, this.y, 2 + 3.6 * Math.sqrt(u), true); for (let i = 0; i < 9; i++) { const a = i * .698; heart(c, this.x + Math.cos(a) * r * 1.25, this.y + Math.sin(a) * r * 1.1 + u * u * 40, 1.1 * (1 - u * .4), true); } c.restore(); } }
export class Robot { x = 0; y = -200; t = 0; mood = 'r_ok'; say = ''; st = 0; q: [string, string][] = [];
  tell(s: string, mood = 'r_happy') { this.q.push([s, mood]); if (this.q.length > 2) this.q.shift(); }
  update(w: World, dt: number) { this.t += dt; this.st -= dt; const p = w.p; const tx = p.x - p.face * 105, ty = p.y - 205 + Math.sin(this.t * 2.6) * 12; this.x += (tx - this.x) * (1 - Math.exp(-3.4 * dt)); this.y += (ty - this.y) * (1 - Math.exp(-3.8 * dt)); if (this.st <= 0) { if (this.q.length) { const [s, m] = this.q.shift()!; this.say = s; this.mood = m; this.st = 2 + s.length * .055; sfx('talk'); } else { this.say = ''; this.mood = p.st === 'hurt' ? 'r_mad' : p.st === 'dead' ? 'r_calm' : p.hp <= 1 ? 'r_mad' : 'r_ok'; } } else if (Math.random() < .12 && this.st > 1.6) sfx('talk', .5); }
  draw(c: Ctx) { c.save(); c.translate(this.x, this.y); c.rotate(Math.sin(this.t * 1.7) * .07); const k = .165 * (1 + (this.st > 1.6 ? Math.sin(this.t * 22) * .015 : 0)); c.scale(k, k); mid(c, this.mood); c.restore(); }
}
export { part, size };
