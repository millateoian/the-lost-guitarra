// Level 16 (Alvaro's mission): help the engineer (drawing 8595) build a house while the scientists (drawing 8594) try to beat you.
// Four stages: fetch a material, bring it, keep the scientists away while he hammers. Finished stages stay after a knock-out.
import { Ctx, img, size, mid } from './assets'; import { World, Luchador, Shot } from './world'; import { rnd, clamp, pick, star, txt, INK } from './fx'; import * as I from './input'; import { sfx } from './audio';
export const HOUSE = 1500, YARD = 3000; const LEDGE = -272;
type Stage = { k: string; name: string; at: [number, number]; n: number; max: number; kinds: string[]; last?: string };
export const STAGES: Stage[] = [
  { k: 'h_wood', name: 'la madera', at: [680, -58], n: 4, max: 2, kinds: ['norm'] },
  { k: 'h_brick', name: 'los ladrillos', at: [2760, -58], n: 5, max: 2, kinds: ['norm', 'net'] },
  { k: 'h_door', name: 'la puerta y las ventanas', at: [560, LEDGE - 62], n: 6, max: 3, kinds: ['norm', 'fast', 'net'] },
  { k: 'h_tile', name: 'las tejas', at: [2450, LEDGE - 58], n: 7, max: 3, kinds: ['norm', 'fast', 'net'], last: 'big' }];
/** picture k stretched from one point to another; (ax,ay) and (bx,by) are those points in the picture, 0 to 1 */
function limb(c: Ctx, k: string, x0: number, y0: number, x1: number, y1: number, ax: number, ay: number, bx: number, by: number) {
  const [w, h] = size(k), px = (bx - ax) * w, py = (by - ay) * h, l = Math.hypot(px, py), s = clamp(Math.hypot(x1 - x0, y1 - y0) / l, .7, 1.35);
  c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.scale(s, Math.min(1.08, Math.max(.9, s))); c.rotate(-Math.atan2(py, px)); c.drawImage(img[k], -ax * w, -ay * h, w, h); c.restore();
}
export function flask(c: Ctx, r: number, s: number, col = '#7be03a') { c.save(); c.rotate(r); c.scale(s, s); c.lineJoin = 'round'; c.beginPath(); c.moveTo(-8, -34); c.lineTo(8, -34); c.lineTo(8, -12); c.lineTo(26, 20); c.quadraticCurveTo(28, 30, 18, 30); c.lineTo(-18, 30); c.quadraticCurveTo(-28, 30, -26, 20); c.lineTo(-8, -12); c.closePath(); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.fillStyle = '#eafaff'; c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.lineTo(24, 20); c.quadraticCurveTo(26, 28, 18, 28); c.lineTo(-18, 28); c.quadraticCurveTo(-26, 28, -24, 20); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(-8, 14, 4, 0, 7); c.arc(5, 8, 3, 0, 7); c.fill(); c.fillStyle = '#b07a4a'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.roundRect(-10, -44, 20, 12, 3); c.stroke(); c.fill(); c.restore(); }
class Flask extends Shot { constructor(x: number, y: number, tx: number) { super('net', x, y, clamp((tx - x) / .85, -760, 760), -330); }
  update(w: World, dt: number) { this.t += dt; this.vy += 1250 * dt; const y0 = this.y; this.x += this.vx * dt; this.y += this.vy * dt; const p = w.p;
    if (Math.abs(p.x - this.x) < 40 && this.y + 18 > p.y - (p.crouch ? 88 : 140) && this.y - 18 < p.y) { p.hurt(w, Math.sign(this.vx) || 1); return this.pop(w, null); }
    const f = this.vy > 0 ? w.floorAt(this.x, y0 + 16, this.y + 16) : null; if (f !== null) this.pop(w, f); else if (this.y > 40) this.gone = true; }
  pop(w: World, f: number | null = null) { this.gone = true; w.fx.drops(this.x, this.y, 10, '#7be03a', 420); sfx('splash', .7, 1.3); sfx('hit', .3, 2); if (f !== null) { w.shots.push(new Acid(this.x, f)); site?.splash(w, this.x); } }
  draw(c: Ctx) { c.save(); c.translate(this.x, this.y); flask(c, this.t * 9, .8); c.restore(); } }
class Acid extends Shot { constructor(x: number, y: number) { super('acid', x, y, 0, 0); }
  update(w: World, dt: number) { this.t += dt; const p = w.p; if (this.t > .15 && this.t < 1.7 && p.on && Math.abs(p.x - this.x) < 52 && Math.abs(p.y - this.y) < 14) p.hurt(w, Math.sign(p.x - this.x) || 1); if (Math.random() < .2) w.fx.add({ x: this.x + rnd(-40, 40), y: this.y - 4, vy: -60, r: 5, d: .5, col: '#b8ff7a' }); if (this.t > 2) this.gone = true; }
  draw(c: Ctx) { const u = Math.min(1, this.t * 8) * clamp((2 - this.t) * 3, 0, 1); c.fillStyle = '#7be03a'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.ellipse(this.x, this.y + 3, 62 * u, 12 * u, 0, 0, 7); c.stroke(); c.fill(); c.fillStyle = '#d6ffb0'; c.beginPath(); c.ellipse(this.x - 16 * u, this.y, 16 * u, 3 * u, 0, 0, 7); c.fill(); } }
/** a scientist: he moves like a Luchador, with the parts Alvaro drew for him (they look to the left) */
export function scientist(c: Ctx, P: { p: number[]; n: number[]; h: number; bh: number[]; fh: number[]; bf: number[]; ff: number[] }, holds = false) {
  const { p, n } = P, a = Math.atan2(n[0] - p[0], p[1] - n[1]), cx = (p[0] + n[0]) / 2, cy = (p[1] + n[1]) / 2 + 22; c.save(); c.scale(-1, 1);
  const arm = (x: number, h: number[]) => { const sx = -(cx + x * Math.cos(a)), sy = cy - 42 + x * Math.sin(a); limb(c, 'sc_arm', sx, sy, -h[0], h[1], .24, .06, .7, .9); };
  const leg = (x: number, f: number[]) => limb(c, 'sc_leg', -(p[0] + x), p[1] - 12, -f[0], f[1] + 4, .24, .05, .62, .97);
  arm(-88, P.bh); leg(-34, P.bf); leg(34, P.ff);
  c.save(); c.translate(-cx, cy); c.rotate(-a); mid(c, 'sc_body', 1.02); c.restore();
  const [w, h] = size('sc_head'); c.save(); c.translate(-n[0], n[1] + 34); c.rotate(-P.h * Math.PI / 180); c.drawImage(img.sc_head, -w * .5, -h * .96, w, h); c.restore();
  arm(88, P.fh); if (holds) { c.save(); c.translate(-P.fh[0], P.fh[1] - 26); flask(c, 0, 2.6); c.restore(); } c.restore();
}
export class Cientifico extends Luchador {
  constructor(x: number, y: number, kind: string) { super(x, y, kind); if (kind === 'norm') this.hp = 3; }
  toss(w: World) { return new Flask(this.x + this.face * 44, this.y - 165, w.p.x + w.p.vx * .25); }
  rig(c: Ctx) { scientist(c, this.pose, this.kind === 'net' && (this.st === 'cast' || this.netT < .6)); }
  ko(c: Ctx) { c.rotate(-1.45); mid(c, 'sc_full', .62); }
}
/** the engineer on his point; up: 0 to 1, the hammer raised */
export function engineer(c: Ctx, s: number, t: number, up = 0, hammer = true, dizzy = false, party = false) {
  c.save(); c.scale(s, s); const b = Math.sin(t * 4) * 5; if (dizzy) c.rotate(Math.sin(t * 7) * .12);
  const arm = (x: number, hx: number, hy: number, k: string, f: number) => { c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, -286); c.bezierCurveTo(x + f * 80, -300, hx + f * 40, (hy - 290) / 2, hx, hy); c.stroke(); };
  const hy = party ? -420 - b * 3 : -190 - up * 250, hx = party ? 140 : 128 + up * 14, by = party ? -420 + b * 3 : -178 + b;
  arm(-54, -128, by, 'en_gl', -1); const [w, h] = size('en_body'); c.drawImage(img.en_body, -w * .62, -h, w, h); arm(54, hx, hy, 'en_gr', 1);
  c.save(); c.translate(-128, by + 18); if (party) c.scale(1, -1); mid(c, 'en_gl', 1); c.restore();
  if (hammer) { c.save(); c.translate(hx, hy); c.rotate(-.5 - up * .9 + (1 - up) * 1.1); c.translate(34, -52); mid(c, 'j_ham', 1.35); c.restore(); }
  c.save(); c.translate(hx, hy + 14); if (party) c.scale(1, -1); mid(c, 'en_gr', 1); c.restore();
  if (dizzy) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; star(c, Math.cos(a) * 130, -500 + Math.sin(a) * 26, 24, 5, a, '#ffd83a', .45, 7); } c.restore();
}
/** the house so far: done = finished stages, part = 0 to 1 of the next one. The foot of the wall is at 0,0 */
export function house(c: Ctx, s: number, done: number, part: number) {
  const [w, h] = size('h_frame'); c.save(); c.scale(s, s); c.translate(-w / 2, -h * .991);
  const lay = (k: string, u: number, y0: number, y1: number) => { if (u <= 0) return; c.save(); if (u < 1) { const top = y1 - (y1 - y0) * u; c.beginPath(); c.rect(-20, top * h, w + 40, h - top * h + 20); c.clip(); } c.drawImage(img[k], 0, 0, w, h); c.restore(); };
  const u = (i: number) => done > i ? 1 : done === i ? part : 0; if (u(1) < 1 || u(2) < 1) lay('h_frame', u(0), 0, 1); lay('h_wall', u(1), .05, 1); lay('h_open', u(2), .3, 1); lay('h_roof', u(3), 0, .4); c.restore();
}
let kept = 0, site: Site | null = null;
export class Site { stage: number; st: 'fetch' | 'carry' | 'build' | 'end' = 'fetch'; t = 0; part = 0; left = 0; next = 0; swing = 0; stun = 0; x = HOUSE - 190; won = 0; helped = 0; said = new Set<string>(); foes: Cientifico[] = [];
  constructor(public w: World, fresh: boolean) { if (fresh) kept = 0; this.stage = kept; site = this; w.right = YARD; if (kept) w.p.x = 900; }
  get all() { return (this.stage + (this.st === 'build' ? this.part * .9 : 0)) / STAGES.length; }
  splash(w: World, x: number) { if (this.st === 'build' && Math.abs(x - this.x) < 110 && this.stun <= 0) { this.stun = 2.4; w.fx.add({ k: 'word', x: this.x, y: -250, vy: -40, d: .9, r: 38, s: '¡Ay!', col: '#ffe08a' }); sfx('hurt', .6, 1.4); } }
  /** true at the moment the house is finished */
  update(w: World, dt: number, cam: number, W: number, say: (s: string, m: string) => void): boolean {
    const p = w.p; this.t += dt; this.stun -= dt; if (this.won) { this.won += dt; return false; } if (p.st === 'dead' || !p.ctl) return false; const S = STAGES[this.stage]; this.foes = this.foes.filter(e => e.alive);
    if (this.st === 'fetch' && Math.abs(p.x - S.at[0]) < 85 && Math.abs(p.y - 62 - S.at[1]) < 110) { this.st = 'carry'; sfx('heart', 1, 1.2); w.fx.poof(S.at[0], S.at[1], 70, '#ffe9a8'); say(`¡Tienes ${S.name}! ¡Llévale todo al ingeniero!`, 'r_happy'); this.left = S.n; this.next = 1.2; }
    if (this.st === 'carry' && Math.abs(p.x - this.x) < 150 && p.y > -60) { this.st = 'build'; this.part = 0; sfx('ready', 1.2); w.fx.poof(this.x + 60, -90, 80, '#ffe9a8'); say(this.stage ? '¡Está construyendo! ¡No dejes que lo molesten!' : '¡Protege al ingeniero mientras construye! ' + (I.st.touch ? 'Con PUÑO a su lado, tú también martillas.' : 'Con J a su lado, tú también martillas.'), 'r_mad'); }
    // the scientists come in from both sides while he carries and while the engineer builds
    if (this.st === 'carry' || this.st === 'build') { this.next -= dt; const max = this.st === 'carry' ? Math.min(2, S.max) : S.max; if (this.left > 0 && this.next <= 0 && this.foes.length < max) { this.left--; this.next = rnd(.8, 1.8); const kind = !this.left && S.last ? S.last : pick(S.kinds), x = Math.random() < .5 ? cam - 70 : cam + W + 70, e = new Cientifico(clamp(x, -70, YARD + 70), 0, kind); this.foes.push(e); w.targets.push(e); if (kind === 'net' && !this.said.has('net')) { this.said.add('net'); say('¡Cuidado, ese lanza frascos! ¡No pises el líquido verde!', 'r_mad'); } } }
    if (this.st === 'build') { if (this.stun <= 0 && this.part < 1) { const s0 = this.swing; this.swing = (this.swing + dt * 2.2) % 1; if (this.swing < s0) { sfx('hit', .35, 1.8); w.fx.add({ k: 'star', x: this.x + 62, y: -70, r: 24, d: .15, col: '#ffd83a' }); } this.part = Math.min(1, this.part + dt / (11 + this.stage)); }
      if (this.helped <= 0 && Math.abs(p.x - this.x) < 230 && p.y > -60 && p.a && !this.foes.some(e => Math.abs(e.x - p.x) < 170) && this.part < 1) { this.helped = .24; this.part = Math.min(1, this.part + .022); w.fx.hit(p.x + p.face * 80, -90); w.fx.add({ k: 'word', x: p.x + p.face * 60, y: -200, vy: -70, d: .5, r: 28, s: pick(['¡Toc!', '¡Tac!', '¡Clac!']), col: '#ffe08a' }); sfx('hit', .6, 1.5); } this.helped -= dt;
      if (this.part >= 1 && !this.left && !this.foes.length) { this.stage++; kept = this.stage; this.part = 0; sfx('win', .7, 1.3); w.impact(0, 8); for (let i = -2; i < 3; i++) w.fx.poof(HOUSE + i * 130, -200 - (this.stage > 1 ? 160 : 0), 70, '#ffe9a8'); if (this.stage === STAGES.length) { this.st = 'end'; this.won = .01; w.shots.length = 0; return true; } this.st = 'fetch'; const N = STAGES[this.stage]; say(`¡Qué bien va la casa! Ahora trae ${N.name}. ${N.at[1] < LEDGE ? '¡Está en una plataforma!' : ''}`, 'r_happy'); this.gift = true; } }
    return false; }
  gift = false;
  back(c: Ctx) { const S = STAGES[this.stage]; c.fillStyle = 'rgba(40,14,40,.25)'; c.beginPath(); c.ellipse(HOUSE, 4, 330, 20, 0, 0, 7); c.fill(); if (!this.stage && this.st !== 'build') { c.save(); c.globalAlpha = .2 + Math.sin(this.t * 3) * .05; house(c, .72, 1, 0); c.restore(); } c.save(); c.translate(HOUSE, 4); house(c, .72, this.stage, this.part); c.restore();
    if (this.st === 'fetch' && S) { const [x, y] = S.at, g = Math.sin(this.t * 4) * 5; star(c, x, y + g, 86, 12, this.t, 'rgba(255,240,150,.55)', .72, 0); c.save(); c.translate(x, y + g); mid(c, S.k, 112 / size(S.k)[1]); c.restore(); }
    c.save(); c.translate(this.x, 4); if (this.st === 'fetch' || this.st === 'carry') c.translate(0, -Math.abs(Math.sin(this.t * 5)) * 10); if (this.won) c.translate(0, -Math.abs(Math.sin(this.t * 8)) * 34); const q = this.swing; engineer(c, .41, this.t, this.st === 'build' && this.stun <= 0 && this.part < 1 ? q < .7 ? q / .7 : (1 - q) / .3 : 0, !this.won, this.stun > 0 && !this.won, !!this.won); c.restore();
    if (this.st === 'build') { const x = this.x, y = -246; c.fillStyle = '#3a2438'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(x - 70, y, 140, 18, 8); c.stroke(); c.fill(); c.fillStyle = this.part >= 1 ? '#3fb950' : '#ffb03a'; c.beginPath(); c.roundRect(x - 70, y, Math.max(8, 140 * this.part), 18, 8); c.fill(); } }
  front(c: Ctx, p: { x: number; y: number }) { if (this.st === 'carry') { const k = STAGES[this.stage].k; c.save(); c.translate(p.x, p.y - 212 + Math.sin(this.t * 7) * 4); mid(c, k, 84 / size(k)[1]); c.restore(); } }
  target(): [number, number] | null { return this.st === 'fetch' ? this.w.p && STAGES[this.stage] ? STAGES[this.stage].at : null : this.st === 'carry' ? [this.x, -230] : null; }
  hud(c: Ctx, W: number) { STAGES.forEach((s, i) => { const x = W - 316 + i * 68, on = this.stage > i, now = this.stage === i; c.fillStyle = on ? '#3fb950' : now && this.st !== 'fetch' ? '#ffcf33' : 'rgba(40,16,40,.6)'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(x - 30, 20, 60, 58, 12); c.stroke(); c.fill(); c.save(); c.globalAlpha = on || now ? 1 : .5; c.translate(x, 49); mid(c, s.k, 44 / Math.max(...size(s.k))); c.restore(); });
    const n = this.left + this.foes.length; if ((this.st === 'build' || this.st === 'carry') && n) txt(c, `Científicos: ${n}`, W - 214, 104, 26, '#fff3d6'); } }
