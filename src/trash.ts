// Level 15: the trash monster and his opossum (Alvaro's drawing 8607 and his mission). Nothing hurts the monster: build the
// machine out of eight pieces (the last one is the knife stuck in the sign; he carries two at a time), wait on the platform until he walks under it, and cut. One touch and Alvaro is out.
import { Ctx, img, box, size, mid } from './assets'; import { World, Target, Shot } from './world'; import { rnd, clamp, star, txt, INK } from './fx'; import * as I from './input'; import { sfx } from './audio';
export const GATE = 1960, LEVER = GATE - 214, SIGN = 3960, WIDE = 4180, HIGH = -272; const S = .3, OPEN = -418;
export const PARTS = ['post1', 'post2', 'beam', 'gear', 'motor', 'rope', 'lever', 'knife'] as const; type Part = typeof PARTS[number];
const NAME: Record<Part, string> = { post1: 'un poste', post2: 'un poste', beam: 'la viga', gear: 'el engranaje', motor: 'el motor', rope: 'la cuerda', lever: 'la palanca', knife: 'el cuchillo' };
const PIC: Partial<Record<Part, string>> = { post1: 't_post', post2: 't_post', beam: 't_beam', gear: 't_gear', motor: 't_motor', knife: 't_knife' }, ALL = PARTS.length;
/** where each piece goes on the machine */
const SPOT: Record<Part, [number, number]> = { post1: [GATE - 178, -260], post2: [GATE + 178, -260], beam: [GATE, -552], gear: [GATE - 178, -452], motor: [GATE + 178, -450], rope: [GATE - 40, -480], lever: [LEVER, HIGH - 60], knife: [GATE, OPEN] };
/** the lever with its foot at 0,0; k: how far it is pulled */
function lever(c: Ctx, k: number) { c.save(); c.fillStyle = '#7c4a34'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(-20, -26, 40, 28, 6); c.stroke(); c.fill(); c.rotate(-.55 + k * 1.2); c.lineCap = 'round'; for (const [l, q] of [[14, INK], [7, '#c9ced8']] as [number, string][]) { c.strokeStyle = q; c.lineWidth = l; c.beginPath(); c.moveTo(0, -22); c.lineTo(0, -86); c.stroke(); } c.fillStyle = '#e02828'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(0, -94, 15, 0, 7); c.stroke(); c.fill(); c.restore(); }
function coil(c: Ctx) { for (const [l, q] of [[13, INK], [7, '#c9a56a']] as [number, string][]) { c.strokeStyle = q; c.lineWidth = l; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 12 - i * 11, 34, 13, 0, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(30, 14); c.quadraticCurveTo(48, 20, 42, 34); c.stroke(); } }
/** a piece as a small picture, m = its longest side */
export function icon(c: Ctx, k: Part, x: number, y: number, m: number, r = 0, al = 1) { c.save(); c.globalAlpha *= al; c.translate(x, y); const n = PIC[k]; if (n) { const s = m / Math.max(...size(n)); c.rotate(r + (k === 'post1' ? .7 : k === 'post2' ? -.7 : k === 'beam' ? -.2 : 0)); c.scale(s, s); mid(c, n); } else { c.scale(m / 95, m / 95); if (k === 'rope') coil(c); else { c.translate(18, 44); lever(c, 0); } } c.restore(); }
/** one of the monster's own pictures, in the units of the drawing (the page starts at 0,0; his feet are at 355,885) */
const piece = (c: Ctx, k: string) => { const a = box(k); c.drawImage(img[k], a[0], a[1], a[2], a[3]); };
export function monster(c: Ctx, s: number, face: number, t: number, walk = 1, squash = 0) {
  const q = Math.sin(t * 5) * .018 * walk + squash; c.save(); c.scale(s * -face, s); c.rotate(Math.sin(t * 2.5) * .02 * walk); c.scale(1 + q, 1 - q); c.translate(-355, -878);
  const part = (k: string, x: number, y: number, r: number) => { c.save(); c.translate(x, y); c.rotate(r); c.translate(-x, -y); piece(c, k); c.restore(); };
  piece(c, 't_body'); part('t_armR', 575, 235, Math.sin(t * 2.5 + 1) * .06 * walk); part('t_armL', 122, 350, Math.sin(t * 2.5) * .09 * walk); c.restore();
}
export function opossum(c: Ctx, w: number, face: number, t: number, run = 1) { const [a, b] = size('t_opo'), s = w / a; c.save(); c.scale(-face * s, s); c.rotate(Math.sin(t * 16) * .045 * run); c.scale(1 + Math.sin(t * 16) * .03 * run, 1); c.drawImage(img.t_opo, -a / 2, -b); c.restore(); }
/** what the monster throws at whoever waits too long up there */
class Junk extends Shot { constructor(x: number, y: number, tx: number, ty: number, public pic: string) { super('junk', x, y, (tx - x) / .95, 0); this.vy = (ty - y - .5 * 1300 * .95 * .95) / .95; }
  update(w: World, dt: number) { this.t += dt; this.vy += 1300 * dt; this.x += this.vx * dt; this.y += this.vy * dt; const p = w.p; if (Math.abs(p.x - this.x) < 42 && this.y + 20 > p.y - (p.crouch ? 88 : 142) && this.y - 20 < p.y && p.hurt(w, Math.sign(this.vx) || 1)) this.pop(w); if (this.y > -10) this.pop(w); }
  pop(w: World) { this.gone = true; w.fx.dust(this.x, Math.min(0, this.y), 6, '#b7a58c'); sfx('land', .6, 1.4); }
  draw(c: Ctx) { const [, b] = size(this.pic), s = 54 / b; c.save(); c.translate(this.x, this.y); c.rotate(this.t * 7); c.scale(s, s); mid(c, this.pic); c.restore(); } }
class Opossum implements Target { x = 2700; y = 0; w = 120; h = 66; alive = true; face = -1; t = 0; stun = 0; goal = 2500; away = false; rest = 0; /* after a bite he leaves Alvaro alone for a while */
  hit(_d: number, dir: number, _l: boolean, w: World) { if (this.stun > 0 || this.away) return false; this.stun = 4; this.face = -dir; w.fx.add({ k: 'word', x: this.x, y: -110, vy: -50, d: .8, r: 34, s: '¡Hiii!', col: '#ffe08a' }); sfx('hit', .8, 1.6); return true; }
  update(w: World, m: Monster, dt: number) { this.t += dt; const p = w.p; if (this.away) { this.face = 1; this.x += 620 * dt; return; } if (this.stun > 0) { this.stun -= dt; return; }
    if (Math.abs(this.goal - this.x) < 20) this.goal = clamp(m.x + m.face * rnd(60, 520) - (Math.random() < .3 ? m.face * 420 : 0), 120, WIDE - 120);
    const d = this.goal - this.x; this.face = Math.sign(d) || 1; this.x += this.face * Math.min(195 * dt, Math.abs(d)); this.rest -= dt; if (this.rest <= 0 && Math.abs(p.x - this.x) < 62 && p.y > -44 && p.hurt(w, Math.sign(p.x - this.x) || 1)) { this.rest = 4; this.goal = clamp(this.x - (Math.sign(p.x - this.x) || 1) * 420, 120, WIDE - 120); } }
  draw(c: Ctx) { c.save(); c.translate(this.x, 4); if (this.stun > 0) { c.translate(0, -44); c.scale(1, -1); opossum(c, 190, this.face, this.t, .4); c.restore(); for (let i = 0; i < 3; i++) { const a = this.t * 5 + i * 2.1; star(c, this.x + Math.cos(a) * 46, -86 + Math.sin(a) * 9, 10, 5, a, '#ffd83a', .45, 4); } return; } opossum(c, 190, this.face, this.t); c.restore(); } }
class Monster { x = 3000; face = -1; t = 0; st = 'walk'; u = 0; lost = 0; toss = 5; cut = 0; step = 0;
  go(s: string) { this.st = s; this.u = 0; }
  update(w: World, ready: boolean, dt: number) { const p = w.p; this.u += dt; const d = p.x - this.x, ahead = d * this.face, low = p.y > HIGH + 30, alive = p.ctl && p.st !== 'dead';
    if (this.st === 'cut') { this.cut += dt; return; } this.t += dt * (this.st === 'chase' ? 1.7 : 1);
    if (this.st === 'turn') { if (this.u > .7) { this.face = -this.face; this.go('walk'); } }
    else { const v = this.st === 'chase' ? this.u < .5 ? 0 : 174 : 112; this.x += this.face * v * dt; this.step += v * dt; if (this.step > 130) { this.step = 0; const near = clamp(1 - Math.abs(d) / 1100, 0, 1); w.fx.shake = Math.max(w.fx.shake, 7 * near); sfx('stomp', .5 * near, .7); w.fx.dust(this.x, 0, 3, '#b7a58c'); }
      if (this.st === 'walk' && alive && low && ahead > 40 && ahead < 400) { this.go('chase'); this.lost = 0; sfx('roar', .9, .7); w.fx.add({ k: 'word', x: this.x, y: -320, vy: -20, d: .8, r: 62, s: '¡!', col: '#ff4a3a' }); }
      if (this.st === 'chase') { this.lost = low && ahead > -60 && ahead < 540 && alive ? 0 : this.lost + dt; if (this.lost > .5) this.go('walk'); }
      const far = ready ? (this.x - GATE) * this.face > 430 : ahead < -820; if ((this.face < 0 && this.x < 230) || (this.face > 0 && this.x > WIDE - 230) || (this.st === 'walk' && far && this.u > 1)) this.go('turn'); }
    this.toss -= dt; if (this.toss < 0 && alive && !low && Math.abs(d) < 640 && Math.abs(d) > 170) { this.toss = ready ? 4.2 : 3.6; w.shots.push(new Junk(this.x + this.face * 40, -230, p.x, p.y - 70, Math.random() < .5 ? 't_apple' : 't_can')); sfx('spit', .9, .7); }
    if (Math.abs(d) < 84 && p.y > HIGH + 44 && alive && !p.god) { p.inv = 0; p.st = 'norm'; p.hp = 1; p.hurt(w, Math.sign(d) || 1); caught = true; } }
  draw(c: Ctx) { c.save(); c.translate(this.x, 4);
    if (this.st === 'cut') { const u = this.cut; for (const d of [-1, 1]) { c.save(); c.translate(d * (100 + Math.min(110, u * 240)), 0); c.rotate(d * Math.min(1.5, u * u * 1.6)); c.translate(-d * 100, 0); c.globalAlpha = clamp(3.2 - u, 0, 1); c.beginPath(); c.rect(d < 0 ? -300 : 0, -420, 300, 460); c.clip(); monster(c, S, this.face, this.t, 0); c.restore(); } }
    else monster(c, S, this.face, this.t, this.st === 'turn' ? .4 : 1, this.st === 'turn' ? Math.sin(this.u / .7 * 3.14) * .06 : 0); c.restore(); } }
let caught = false, kept: Part[] = []; // the pieces already on the machine stay there after a knock-out
export class Dump { got: Part[]; carry: Part[] = []; m = new Monster(); o = new Opossum(); blade = OPEN; st: 'up' | 'fall' | 'rise' = 'up'; t = 0; tug = 0; won = 0; pull = 0; px = 0; near = false; said = new Set<string>();
  at: Record<Part, [number, number]> = { gear: [600, HIGH - 48], post1: [900, -62], rope: [1260, HIGH - 44], post2: [2190, -62], motor: [2560, HIGH - 42], beam: [3200, HIGH - 44], lever: [3730, HIGH - 48], knife: [SIGN, -196] };
  constructor(w: World, fresh: boolean) { if (fresh) kept = []; this.got = kept; caught = false; w.right = WIDE; w.targets.push(this.o); if (this.got.length) this.m.x = 3400; }
  get ready() { return this.got.length === ALL; } get caught() { return caught; }
  get part() { return this.got.length / ALL; }
  tip(k: string, say: (s: string, m: string) => void, s: string, m = 'r_mad') { if (this.said.has(k)) return; this.said.add(k); say(s, m); }
  /** returns true at the moment of the cut */
  update(w: World, dt: number, say: (s: string, m: string) => void, touched = false): boolean { // touched: a finger on the lever itself
    const p = w.p; this.px = p.x; this.t += dt; this.o.update(w, this.m, dt); this.m.update(w, this.ready, dt); this.pull *= Math.exp(-5 * dt); if (this.won) { this.won += dt; return false; } if (p.st === 'dead' || !p.ctl) return false;
    if (this.carry.length < 2) for (const k of PARTS) if (this.left(k)) { const [x, y] = this.at[k];
      if (k === 'knife') { if (Math.abs(p.x - x) < 120 && p.y > -120) { this.tip('tug', say, I.st.touch ? '¡Toca PUÑO tres veces para sacar el cuchillo!' : '¡Presiona J tres veces para sacar el cuchillo!'); if (I.hit('punch') || I.hit('kick')) { this.tug++; w.impact(0, 6); sfx('hit', .8, 1.4); w.fx.hit(x - 40, y); } if (this.tug >= 3) this.take(w, k, say); } }
      else if (Math.abs(p.x - x) < 70 && Math.abs(p.y - 70 - y) < 110) { this.take(w, k, say); break; } }
    if (this.carry.length && Math.abs(p.x - GATE) < 260) { for (const k of this.carry) { this.got.push(k); w.fx.poof(SPOT[k][0], SPOT[k][1], 80, '#ffe9a8'); } this.carry = []; sfx('ready', 1.2); w.impact(0, 8); this.tug = 0; const n = ALL - this.got.length; if (n) say(`¡Muy bien! ${n === 1 ? 'Falta una pieza' : 'Faltan ' + n + ' piezas'}. ${n === 1 && this.left('knife') ? '¡El cuchillo está en el cartel!' : ''}`, 'r_happy'); else { sfx('win', .8, 1.3); say('¡La máquina está lista! Sube a la plataforma y espera a que pase.', 'r_happy'); this.said.delete('lever'); } }
    if (this.ready) { const by = p.x > LEVER - 300 && p.x < LEVER + 80 && p.y < HIGH + 20; this.near = by; // anywhere on its platform
      if (touched && !by) say('¡Sube a la plataforma para mover la palanca!', 'r_mad');
      if (by) this.tip('lever', say, I.st.touch ? 'Cuando esté en el medio de la máquina… ¡toca la palanca!' : 'Cuando esté en el medio de la máquina… ¡presiona J!', 'r_ok');
      if (this.st === 'up' && by && (touched || I.hit('punch') || I.hit('kick'))) { this.st = 'fall'; this.pull = 1; sfx('ready'); }
      if (this.st === 'fall') { this.blade += 2600 * dt; const top = -250; if (this.blade > top && this.m.st !== 'cut' && Math.abs(this.m.x - GATE) < 105) { this.blade = -96; this.m.x = GATE; this.m.go('cut'); this.o.away = true; this.won = .01; w.shots.length = 0; w.impact(.16, 34); w.slow = .5; sfx('bighit', 1.3, .7); sfx('roar', 1.2, .6); w.fx.hit(GATE, -150, true); for (let i = 0; i < 26; i++) w.fx.add({ k: 'drop', x: GATE + rnd(-60, 60), y: -rnd(30, 240), vx: rnd(-520, 520), vy: rnd(-900, -200), g: 1500, r: rnd(6, 15), d: rnd(.7, 1.3), col: ['#22392f', '#3f6b4f', '#c9c9cf', '#a31f3a', '#e8cf94'][i % 5] }); w.fx.poof(GATE, -130, 170, '#9db39a'); return true; }
        if (this.blade > -96) { this.blade = -96; this.st = 'rise'; w.impact(0, 14); sfx('stomp', 1, 1.3); say('¡Casi! Espera a que esté justo en el medio.', 'r_mad'); } }
      else if (this.st === 'rise') { this.blade = Math.max(OPEN, this.blade - 280 * dt); if (this.blade <= OPEN) this.st = 'up'; } }
    return false; }
  take(w: World, k: Part, say: (s: string, m: string) => void) { this.carry.push(k); sfx('heart', 1, 1.2); w.fx.poof(this.at[k][0], this.at[k][1], 60, '#ffe9a8'); say(`¡Tienes ${NAME[k]}! ${this.carry.length === 2 ? 'Ya llevas dos piezas: ¡a la máquina!' : 'Llega a la máquina o busca otra pieza.'}`, 'r_happy'); }
  left(k: Part) { return !this.got.includes(k) && !this.carry.includes(k); }
  pic(c: Ctx, k: Part, x: number, y: number, h: number, r = 0, al = 1) { const n = 't_' + k, s = h / size(n)[1]; c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(r); c.scale(s, s); mid(c, n); c.restore(); }
  /** behind the player: the posts, the sign, the pieces that wait, the monster */
  back(c: Ctx) { const glow = Math.sin(this.t * 4) * 6; let [a, b] = size('t_post'); for (const d of [-1, 1]) { c.save(); c.globalAlpha = this.got.includes(d < 0 ? 'post1' : 'post2') ? 1 : .28; c.drawImage(img.t_post, GATE + d * 178 - 36, -520, 72, 526); c.restore(); } void a; void b;
    [a, b] = size('t_sign'); const s = 300 / b; c.save(); c.translate(SIGN, 6); c.rotate(Math.sin(this.t * 40) * .02 * (this.tug ? 1 : 0)); c.drawImage(img.t_sign, -a * s / 2, -300, a * s, 300); txt(c, '¡Cuidado!', 0, -238, 27, '#ff5a4a', 'center', 6); if (!this.left('knife')) txt(c, 'Monstruo', 0, -196, 25, '#fff3d6', 'center', 6); c.restore();
    for (const k of PARTS) if (this.left(k)) { const [x, y] = this.at[k]; if (k === 'knife') this.pic(c, k, x + 26 + this.tug * 9, y, 62, -.5 + this.tug * .14); else { star(c, x, y + glow * .6, 62, 12, this.t, 'rgba(255,240,150,.5)', .7, 0); icon(c, k, x, y + glow * .6, k === 'beam' ? 150 : k.startsWith('post') ? 120 : 94, k === 'gear' ? this.t : 0); } }
    this.o.draw(c); this.m.draw(c); }
  /** in front of him: the blade, the beam, the gear and the motor; faint while they are missing */
  front(c: Ctx, p: { x: number; y: number }) { const has = (k: Part) => this.got.includes(k) ? 1 : .28, spin = this.ready ? this.t * 3 : 0;
    { c.save(); c.globalAlpha = has('rope'); c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(GATE - 40, -520); c.lineTo(GATE - 40, this.blade - 70); c.stroke(); c.strokeStyle = '#c9a56a'; c.lineWidth = 5; c.stroke(); c.restore(); this.pic(c, 'knife', GATE + 36, this.blade, 124, 0, has('knife')); }
    c.save(); c.globalAlpha = has('beam'); c.drawImage(img.t_beam, GATE - 236, -592, 472, 80); c.restore(); this.pic(c, 'gear', GATE - 178, -452, 112, spin, has('gear')); this.pic(c, 'motor', GATE + 178, -450, 100, 0, has('motor'));
    c.save(); c.globalAlpha = has('lever'); c.translate(LEVER, HIGH); lever(c, this.pull); c.restore();
    if (this.ready) { if (this.near && this.st === 'up' && !this.won) { const u = .5 + Math.sin(this.t * 7) * .5; star(c, LEVER - 40, HIGH - 74, 62 + u * 14, 12, this.t, `rgba(255,236,130,${.45 + u * .3})`, .72, 0); } 
      if (this.st === 'up' && !this.won) { const on = Math.abs(this.m.x - GATE) < 80, y = -330 + Math.sin(this.t * 6) * 6; if (on) txt(c, '¡AHORA!', GATE, y, 62, '#ffcf33'); } }
    this.carry.forEach((k, i) => icon(c, k, p.x + (this.carry.length === 2 ? i * 84 - 42 : 0), p.y - 205 + Math.sin(this.t * 7 + i) * 4, 78, k === 'gear' ? this.t : 0)); }
  /** where to go now */
  target(): [number, number] { if (this.ready) return [LEVER, HIGH - 60]; const n = this.carry.length, x = this.px, side = Math.sign(x - GATE), k = PARTS.filter(q => this.left(q) && (!n || (this.at[q][0] - GATE) * side > 0)).sort((a, b) => Math.abs(this.at[a][0] - x) - Math.abs(this.at[b][0] - x))[0]; return n === 2 || !k ? [GATE, -300] : this.at[k]; }
  hud(c: Ctx, W: number) { PARTS.forEach((k, i) => { const x = W - 292 + i % 4 * 60, y = 40 + (i >> 2) * 58, on = this.got.includes(k); c.fillStyle = on ? '#3fb950' : this.carry.includes(k) ? '#ffcf33' : 'rgba(40,16,40,.6)'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(x - 26, y - 25, 52, 50, 11); c.stroke(); c.fill(); icon(c, k, x, y, 42, 0, this.left(k) ? .55 : 1); }); } }
