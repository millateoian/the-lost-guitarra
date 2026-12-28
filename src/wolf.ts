// Level 18 (Alvaro's idea): in a wood at night a wolf bites Alvaro and he becomes a strong brown werewolf without a shirt. He is still good and finishes his mission.
import { Ctx, mid, size, tinted } from './assets'; import { World } from './world'; import { rnd, clamp, txt, star, INK } from './fx'; import { sfx } from './audio'; import { Mob } from './foes';
/** a wolf with its paws on the origin, looking right */
export function wolf(c: Ctx, k: string, ww: number, white = 0) { const [a, b] = size(k), s = ww / a; c.save(); c.scale(s, s); tinted(c, '#fff', white, 300, q => { q.save(); q.translate(0, -b / 2 + 4); mid(q, k); q.restore(); }); c.restore(); }
/** runs at Alvaro, crouches and leaps: the leap bites */
export class Lobo extends Mob {
  constructor(x: number, y: number) { super(x, y, 'wolf'); this.cool = rnd(.3, 1); }
  hit(d: number, dir: number, launch: boolean, w: World) { if (!this.alive) return false; this.nap = false; this.hp -= d; this.flash = .12; this.vx = dir * (launch ? 420 : 280); this.vy = -200; this.on = false; this.st = 'hurt'; this.t = 0; if (this.hp <= 0) this.die(w, dir); return true; }
  update(w: World, dt: number) {
    if (this.st === 'ko' || this.nap) return super.update(w, dt); this.t += dt; this.anim += dt; this.flash -= dt; this.cool -= dt; const p = w.p, dx = p.x - this.x, ad = Math.abs(dx), inn = this.x > w.left + 40 && this.x < w.right - 40;
    if (this.st === 'hurt') { this.vx *= Math.exp(-5 * dt); if (this.t > .35 && this.on) { this.st = 'go'; this.cool = rnd(.4, 1); } }
    else if (this.st === 'go') { if (ad > 20) this.face = Math.sign(dx); const back = this.cool > .3 && inn, want = back ? p.x - this.face * 330 : p.x - this.face * 170, d = want - this.x; if (Math.abs(d) > 24) { this.vx += (Math.sign(d) * 330 - this.vx) * (1 - Math.exp(-7 * dt)); if (back && Math.abs(d) > 60) this.face = Math.sign(d); } else this.vx *= Math.exp(-10 * dt); if (this.cool <= 0 && ad < 300 && inn && this.on && p.ctl && p.st !== 'dead' && w.targets.filter(e => e instanceof Lobo && e.alive && (e.st === 'wind' || e.st === 'leap')).length < 2) { this.st = 'wind'; this.t = 0; this.face = Math.sign(dx) || 1; sfx('roar', .35, 2); } }
    else if (this.st === 'wind') { this.vx = -this.face * 40; if (this.t > .5) { this.st = 'leap'; this.t = 0; this.vx = this.face * clamp(ad * 1.75, 330, 560); this.vy = -500; this.on = false; sfx('whoosh', .8, 1.2); } }
    else if (this.st === 'leap') { if (Math.abs(p.x - this.x) < 74 && p.y > this.y - 95 && p.y - (p.crouch ? 78 : 138) < this.y - 20) p.hurt(w, this.face); if (this.on && this.t > .15) { this.st = 'rest'; this.t = 0; w.fx.dust(this.x, this.y, 5); } }
    else if (this.st === 'rest') { this.vx *= Math.exp(-7 * dt); if (this.t > .6) { this.st = 'go'; this.cool = rnd(.9, 1.8); } }
    const y0 = this.y; this.vy += 2300 * dt; this.x += this.vx * dt; if (inn) this.x = clamp(this.x, w.left + 41, w.right - 41); this.y += this.vy * dt; this.on = false; if (this.vy >= 0) { const f = w.floorAt(this.x, y0, this.y, y0 < -30 && p.y > -20); if (f !== null) { this.y = f; this.vy = 0; this.on = true; } }
  }
  draw(c: Ctx) { c.save(); c.translate(this.x, this.y); if (this.st === 'ko') { c.translate(0, -45); c.rotate(this.rot * .6); c.translate(0, 45); } c.scale(this.face, 1); const go = Math.abs(this.vx) > 60, f = Math.floor(this.anim * 9) % 2, W = 186; if (this.st === 'wind') { c.translate(Math.sin(this.t * 60) * 2, 0); c.scale(1.05, .82); } else if (this.on && !go) c.scale(1, 1 + Math.sin(this.anim * 6) * .02); else if (this.st === 'go') c.translate(0, f ? -8 : 0); if (this.st === 'leap') c.rotate(clamp(this.vy / 1800, -.3, .3)); wolf(c, this.st === 'ko' ? 'lo_ko' : this.st === 'leap' || this.st === 'wind' ? 'lo_bite' : go && f ? 'lo_run1' : 'lo_run2', W, this.flash > 0 ? .8 : 0); c.restore(); if (this.st === 'wind') txt(c, '!', this.x, this.y - 125, 44, '#ff4a3a'); }
}
/** the big wolf that bites him, and the change under the moon. t: seconds since it began */
export class Bite {
  t = 0; x = 0; y = 0; k = 'lo_run1'; on = true; constructor(public px: number) { this.x = px + 900; }
  /** returns the word for what has just happened */
  step(w: World, dt: number): string { const t0 = this.t; this.t += dt; const t = this.t, at = (u: number) => t >= u && t0 < u, px = this.px; this.k = Math.floor(t * 9) % 2 ? 'lo_run1' : 'lo_run2'; this.y = 0;
    if (t < 1.1) this.x = px + 900 - t / 1.1 * 640; else if (t < 1.5) { const u = (t - 1.1) / .4; this.x = px + 260 - u * 205; this.y = -4 * 90 * u * (1 - u) - 60 * u; this.k = 'lo_bite'; } else if (t < 2.1) { this.x = px + 55 + Math.sin(t * 50) * 4; this.y = -60; this.k = 'lo_bite'; } else if (t < 2.4) { this.x += 420 * dt; this.y = -60 * (1 - (t - 2.1) / .3); } else { this.x += 620 * dt; }
    if (this.x > px + 1300 && t > 3) this.on = false; if (at(.1)) return 'run'; if (at(1.5)) { w.impact(.12, 18); w.fx.hit(px + 20, -100, true); return 'bite'; } if (at(2.3)) return 'ouch'; if (at(3.6)) return 'moon'; if (at(5.6)) return 'change'; if (at(8.4)) return 'end'; return ''; }
  get shake() { return this.t > 3.6 && this.t < 5.6 ? (this.t - 3.6) * 5 : 0; }
  draw(c: Ctx) { if (!this.on) return; const left = this.t > 2.1; c.save(); c.translate(this.x, this.y); c.fillStyle = 'rgba(20,10,40,.3)'; c.beginPath(); c.ellipse(0, -this.y + 3, 90, 12, 0, 0, 7); c.fill(); c.scale(left ? 1 : -1, 1); wolf(c, this.k, 260); c.restore(); }
  /** beams of moonlight round him while he changes */
  glow(c: Ctx) { const t = this.t; if (t < 3.6 || t > 6.6) return; const u = clamp((t - 3.6) / 2, 0, 1) * clamp((6.6 - t) * 2, 0, 1); c.save(); c.globalAlpha = u * .75; star(c, this.px, -95, 150 + Math.sin(t * 20) * 16 + u * 60, 14, t * 1.5, '#e8f0ff', .55, 6); c.restore(); }
}
void INK;
