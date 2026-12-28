// Rubber-hose rig. Heads, gloves and boots are cut from the original drawings; sleeves, legs and torso are redrawn
// between them with the same ink width and colours. Key poses are traced from the drawings (source pixels, origin = ground).
import { Ctx, part, mid } from './assets';
export type Pose = { p: number[]; n: number[]; h: number; hd: string; bh: number[]; be: number[]; fh: number[]; fe: number[]; bf: number[]; bk: number[]; bfa: number; bflip: number; ff: number[]; fk: number[]; ffa: number };
const INK = '#060406';
export const POSES: Record<string, Pose> = {
  idle:  { p:[-8,-258], n:[16,-470], h:0, hd:'a_head', bh:[-160,-290], be:[-138,-392], fh:[205,-405], fe:[110,-372], bf:[-62,-62], bk:[-84,-165], bfa:-12, bflip:1, ff:[72,-62], fk:[82,-168], ffa:0 },
  windup:{ p:[-38,-245], n:[-52,-452], h:-12, hd:'a_mad', bh:[-120,-470], be:[-190,-385], fh:[-90,-300], fe:[-20,-260], bf:[-105,-62], bk:[-120,-160], bfa:-8, bflip:1, ff:[80,-62], fk:[88,-170], ffa:0 },
  punch: { p:[2,-225], n:[34,-470], h:4, hd:'a_punch', bh:[-222,-372], be:[-172,-478], fh:[350,-440], fe:[190,-452], bf:[-95,-62], bk:[-84,-150], bfa:-8, bflip:1, ff:[92,-62], fk:[104,-160], ffa:0 },
  punch2:{ p:[16,-228], n:[60,-462], h:10, hd:'a_punch', bh:[365,-415], be:[210,-420], fh:[-60,-330], fe:[30,-300], bf:[-110,-62], bk:[-88,-150], bfa:25, bflip:0, ff:[98,-62], fk:[112,-160], ffa:0 },
  upwind:{ p:[-10,-170], n:[20,-370], h:16, hd:'a_mad', bh:[-170,-300], be:[-130,-370], fh:[60,-120], fe:[110,-230], bf:[-90,-62], bk:[-130,-130], bfa:-8, bflip:1, ff:[90,-62], fk:[140,-140], ffa:0 },
  upper: { p:[-2,-262], n:[-50,-486], h:0, hd:'a_grin', bh:[-225,-335], be:[-150,-236], fh:[135,-730], fe:[92,-560], bf:[-36,-70], bk:[-34,-170], bfa:-14, bflip:1, ff:[84,-128], fk:[60,-200], ffa:4 },
  kickw: { p:[-10,-262], n:[-44,-470], h:-14, hd:'a_mad', bh:[-170,-330], be:[-150,-420], fh:[120,-440], fe:[60,-380], bf:[-20,-62], bk:[-40,-165], bfa:-8, bflip:1, ff:[70,-210], fk:[130,-300], ffa:30 },
  kick:  { p:[44,-272], n:[-62,-440], h:-42, hd:'a_head', bh:[-78,-180], be:[-112,-292], fh:[120,-535], fe:[42,-455], bf:[4,-62], bk:[10,-160], bfa:-8, bflip:1, ff:[332,-292], fk:[200,-308], ffa:-74 },
  airkick:{ p:[10,-250], n:[-80,-420], h:-30, hd:'a_grin', bh:[-190,-330], be:[-160,-430], fh:[70,-520], fe:[10,-440], bf:[-70,-150], bk:[60,-170], bfa:30, bflip:0, ff:[300,-210], fk:[180,-262], ffa:-50 },
  jump:  { p:[-6,-270], n:[14,-485], h:-6, hd:'a_grin', bh:[-190,-330], be:[-140,-430], fh:[170,-620], fe:[140,-470], bf:[-90,-120], bk:[-30,-190], bfa:40, bflip:0, ff:[90,-150], fk:[110,-240], ffa:18 },
  fall:  { p:[-4,-268], n:[8,-478], h:8, hd:'a_worry', bh:[-185,-600], be:[-160,-470], fh:[190,-590], fe:[165,-460], bf:[-80,-80], bk:[-70,-180], bfa:24, bflip:0, ff:[84,-100], fk:[100,-190], ffa:10 },
  crouch:{ p:[-14,-135], n:[14,-315], h:6, hd:'a_mad', bh:[-120,-150], be:[-140,-250], fh:[150,-300], fe:[110,-215], bf:[-90,-62], bk:[-150,-120], bfa:-8, bflip:1, ff:[84,-62], fk:[146,-125], ffa:0 },
  dash:  { p:[-60,-200], n:[90,-380], h:26, hd:'a_grin', bh:[-120,-420], be:[-40,-420], fh:[-60,-300], fe:[30,-260], bf:[-300,-130], bk:[-170,-150], bfa:60, bflip:0, ff:[-190,-70], fk:[-90,-120], ffa:50 },
  sit:   { p:[-8,-258], n:[16,-470], h:0, hd:'a_mad', bh:[-168,-285], be:[-140,-385], fh:[175,-290], fe:[150,-390], bf:[-62,-62], bk:[-84,-165], bfa:-12, bflip:1, ff:[72,-62], fk:[82,-168], ffa:0 },
};
export const LPOSES: Record<string, Pose> = {
  idle:  { p:[0,-225], n:[-6,-392], h:0, hd:'l_head', bh:[-262,-150], be:[-170,-275], fh:[250,-205], fe:[165,-320], bf:[-58,-6], bk:[-52,-110], bfa:0, bflip:0, ff:[62,-6], fk:[56,-110], ffa:0 },
  guard: { p:[-10,-222], n:[4,-385], h:3, hd:'l_head', bh:[130,-300], be:[-10,-262], fh:[215,-345], fe:[165,-270], bf:[-78,-6], bk:[-66,-110], bfa:0, bflip:0, ff:[76,-6], fk:[80,-112], ffa:0 },
  windup:{ p:[-34,-212], n:[-60,-372], h:-12, hd:'l_head', bh:[-250,-330], be:[-190,-260], fh:[-140,-560], fe:[-10,-520], bf:[-110,-6], bk:[-96,-104], bfa:0, bflip:0, ff:[84,-6], fk:[70,-112], ffa:0 },
  punch: { p:[28,-210], n:[46,-372], h:6, hd:'l_head', bh:[-200,-170], be:[-130,-262], fh:[385,-335], fe:[220,-345], bf:[-110,-6], bk:[-60,-108], bfa:0, bflip:0, ff:[120,-6], fk:[126,-112], ffa:0 },
  kickw: { p:[-10,-228], n:[-40,-394], h:-10, hd:'l_head', bh:[-250,-230], be:[-180,-320], fh:[170,-430], fe:[130,-350], bf:[-40,-6], bk:[-44,-110], bfa:0, bflip:0, ff:[120,-140], fk:[130,-220], ffa:0 },
  kick:  { p:[10,-232], n:[-90,-380], h:-24, hd:'l_head', bh:[-170,-40], be:[-190,-190], fh:[205,-420], fe:[70,-420], bf:[-16,-6], bk:[-20,-110], bfa:0, bflip:0, ff:[372,-262], fk:[180,-258], ffa:0 },
  jump:  { p:[0,-250], n:[0,-415], h:0, hd:'l_head', bh:[-230,-520], be:[-190,-390], fh:[250,-540], fe:[200,-400], bf:[-120,-70], bk:[-90,-160], bfa:0, bflip:0, ff:[130,-90], fk:[110,-180], ffa:0 },
  hurt:  { p:[-20,-215], n:[-90,-362], h:-28, hd:'l_head', bh:[-250,-420], be:[-210,-320], fh:[120,-520], fe:[90,-400], bf:[-50,-6], bk:[-20,-110], bfa:0, bflip:0, ff:[130,-60], fk:[90,-140], ffa:0 },
};
export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const o: any = { hd: t < .5 ? a.hd : b.hd, bflip: t < .5 ? a.bflip : b.bflip };
  for (const k in a) { const x = (a as any)[k], y = (b as any)[k]; if (Array.isArray(x)) o[k] = [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t]; else if (typeof x === 'number' && k !== 'bflip') o[k] = x + (y - x) * t; }
  return o;
}
export const copy = (a: Pose) => lerpPose(a, a, 0);
/** Run cycle built around the three running drawings (IMG_8575). ph in turns. */
export function runPose(base: Pose, ph: number, lucha = false, amt = 1): Pose {
  const o = copy(base), T = Math.PI * 2, foot = lucha ? -6 : -62, st = (lucha ? 105 : 150) * amt, up = (lucha ? 75 : 105) * amt;
  const leg = (f: number) => { const a = f * T, x = Math.cos(a) * st, lift = Math.max(0, -Math.sin(a)) * up; return { x: x - 8, y: foot - lift, lift: lift / up, a: -Math.sin(a) > 0 ? 55 * Math.sin((f % 1 - .5) * T) * -1 * (Math.cos(a) < 0 ? 1 : -.35) : (Math.cos(a) > .5 ? -16 : Math.cos(a) < -.5 ? 24 : 0) }; };
  const A = leg(((ph % 1) + 1) % 1), B = leg((((ph + .5) % 1) + 1) % 1), bob = Math.abs(Math.sin(ph * T)) * (lucha ? 16 : 26) * amt, lean = (lucha ? 18 : 34) * amt;
  o.p = [base.p[0], base.p[1] + 6 - bob]; o.n = [base.n[0] + lean, base.n[1] + 10 - bob]; o.h = base.h + 5 * amt;
  o.ff = [A.x, A.y]; o.fk = [(o.p[0] + A.x) / 2 + 34 + A.lift * 46, (o.p[1] + A.y) / 2 - A.lift * 26]; o.ffa = A.a;
  o.bf = [B.x, B.y]; o.bk = [(o.p[0] + B.x) / 2 + 34 + B.lift * 46, (o.p[1] + B.y) / 2 - B.lift * 26]; o.bfa = B.a; o.bflip = 0;
  const s = Math.cos(ph * T), sh = o.n[1] + 45;
  // arms hang from the shoulders and swing against the legs; the elbow bends only a little, more when the hand is in front
  const arm = (x: number, w: number) => { const an = .08 + w * .7 * amt, bend = .12 + Math.max(0, w) * .62, sy = o.n[1] + 40, e = [x + Math.sin(an - .1) * 98, sy + Math.cos(an - .1) * 98]; return [[e[0] + Math.sin(an + bend) * 100, e[1] + Math.cos(an + bend) * 100], e]; };
  [o.fh, o.fe] = arm(o.n[0] + 30, -s); [o.bh, o.be] = arm(o.n[0] - 34, s);
  if (lucha) { o.fh = [o.n[0] + 185 - s * 60, sh + 95 - s * 40]; o.fe = [o.n[0] + 150 - s * 30, sh + 30]; o.bh = [o.n[0] - 190 + s * 60, sh + 110 + s * 40]; o.be = [o.n[0] - 150 + s * 30, sh + 40]; }
  return o;
}
type Skin = { lucha: boolean; body: string; limb: string; arm: number; leg: number; tw: number; bw: number; cop?: boolean; wolf?: boolean; hat?: (c: Ctx) => void };
export const ALVARO: Skin = { lucha: false, body: '#8a1ee6', limb: INK, arm: 34, leg: 40, tw: 50, bw: 55 };
/** Alvaro bitten by a wolf: his own drawings with brown fur, no shirt, strong (his idea) */
export const WOLFMAN: Skin = { ...ALVARO, wolf: true, body: '#96623a', arm: 52, leg: 44, tw: 72, bw: 50 };
export const LUCHA: Skin = { lucha: true, body: '#878787', limb: '#878787', arm: 52, leg: 74, tw: 56, bw: 80 };
export const COP: Skin = { ...LUCHA, body: '#0b0b84', cop: true };
let jit = 0; const J = (k: number) => Math.sin(jit * 12.9898 + k * 78.233) * 2.2; // ink "boil", a new drawing 12 times a second
function hose(c: Ctx, a: number[], m: number[], b: number[], w: number, col: string, cap: CanvasLineCap, from = 0) {
  const cx = 2 * m[0] - (a[0] + b[0]) / 2, cy = 2 * m[1] - (a[1] + b[1]) / 2;
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap; c.beginPath();
  if (!from) { c.moveTo(a[0], a[1]); c.quadraticCurveTo(cx, cy, b[0], b[1]); }
  else for (let i = 0; i <= 10; i++) { const t = from + (1 - from) * i / 10, u = 1 - t; const x = u * u * a[0] + 2 * u * t * cx + t * t * b[0], y = u * u * a[1] + 2 * u * t * cy + t * t * b[1]; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke();
}
export function drawRig(c: Ctx, S: Skin, P: Pose, frame = 0) {
  jit = frame % 7; const { p, n } = P, OL = 20; // outline adds 10 px each side, like the drawings
  c.lineJoin = 'round';
  const ax = n[0] - p[0], ay = n[1] - p[1], L = Math.hypot(ax, ay) || 1, ux = ax / L, uy = ay / L, rx = -uy, ry = ux; // r = to the front
  const at = (o: number[], f: number, u: number) => [o[0] + rx * f + ux * u, o[1] + ry * f + uy * u];
  const sb = at(n, S.lucha ? -38 : -36, S.lucha ? -34 : -34), sf = at(n, S.lucha ? 38 : 34, S.lucha ? -34 : -34);
  const hb = [p[0] - (S.lucha ? 42 : 36), p[1] - 6], hf = [p[0] + (S.lucha ? 42 : 32), p[1] - 6];
  const boil = (a: number[], k: number) => [a[0] + J(k), a[1] + J(k + 9)];
  const be = boil(P.be, 1), fe = boil(P.fe, 2), bk = boil(P.bk, 3), fk = boil(P.fk, 4);
  const torso = () => { const a = at(n, -S.tw, S.lucha ? -26 : 2), b = at(n, S.tw, S.lucha ? -26 : 2), d = at(p, S.bw + J(5), 0), e = at(p, -S.bw + J(6), 0), w1 = at(p, S.bw - 6, L * .5), w2 = at(p, -S.bw + 6, L * .5);
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.quadraticCurveTo(w1[0], w1[1], d[0], d[1]); c.lineTo(e[0], e[1]); c.quadraticCurveTo(w2[0], w2[1], a[0], a[1]); c.closePath(); };
  const boot = (f: number[], a: number, flip: number) => { c.save(); c.translate(f[0], f[1]); if (flip) c.scale(-1, 1); c.rotate((flip ? -a : a) * Math.PI / 180); part(c, S.wolf ? 'w_boot' : 'a_boot', 618, 1252); c.restore(); };
  const glove = (h: number[], e: number[], front: boolean) => { c.save(); c.translate(h[0], h[1]); const an = Math.atan2(h[1] - e[1], h[0] - e[0]);
    if (!S.lucha) { c.rotate(an); if (S.wolf) { c.save(); c.scale(1.22, 1.22); c.fillStyle = '#fff3d6'; c.strokeStyle = INK; c.lineWidth = 5; c.lineJoin = 'round'; for (const y of [-26, -2, 22]) { c.beginPath(); c.moveTo(32, y - 9); c.lineTo(66, y + 3); c.lineTo(32, y + 11); c.closePath(); c.stroke(); c.fill(); } part(c, 'a_glove', 756, 941); c.restore(); } else part(c, 'a_glove', 756, 941); } else if (front) { c.rotate(an - .75); part(c, 'l_gloveF', 836, 1072); } else { c.rotate(an - 2.2); part(c, 'l_gloveB', 322, 1120); } c.restore(); };
  if (S.lucha) {
    hose(c, sb, be, P.bh, S.arm + OL, INK, 'round'); hose(c, hb, bk, P.bf, S.leg + OL, INK, 'butt');
    const cap = (f: number[], k: number[], o: number[]) => { const a = Math.atan2(f[1] - (2 * k[1] - (o[1] + f[1]) / 2), f[0] - (2 * k[0] - (o[0] + f[0]) / 2)); c.save(); c.translate(f[0], f[1]); c.rotate(a); c.fillStyle = INK; c.fillRect(-3, -(S.leg + OL) / 2, 11, S.leg + OL); c.restore(); };
    cap(P.bf, bk, hb); hose(c, hf, fk, P.ff, S.leg + OL, INK, 'butt'); hose(c, sf, fe, P.fh, S.arm + OL, INK, 'round'); torso(); c.strokeStyle = INK; c.lineWidth = OL; c.stroke();
    hose(c, sb, be, P.bh, S.arm, S.body, 'round'); hose(c, hb, bk, P.bf, S.leg, S.body, 'butt');
    hose(c, hf, fk, P.ff, S.leg + OL, INK, 'butt', .22); cap(P.ff, fk, hf);
    torso(); c.fillStyle = S.body; c.fill(); c.beginPath(); c.arc(hb[0], hb[1], S.leg / 2, 0, 7); c.arc(hf[0], hf[1], S.leg / 2, 0, 7); c.fill();
    hose(c, hf, fk, P.ff, S.leg, S.body, 'butt');
    if (S.cop) { hose(c, hb, bk, P.bf, S.leg, '#878787', 'butt', .72); hose(c, hf, fk, P.ff, S.leg, '#878787', 'butt', .72); hose(c, sb, be, P.bh, S.arm, '#878787', 'butt', .62); const m = at(p, 14, L * .58); c.save(); c.translate(m[0], m[1]); c.rotate(Math.atan2(ux, -uy)); mid(c, 'lp_badge', .72); c.restore(); }
  } else {
    if (S.wolf) { const w = Math.sin(frame * .55) * 26, X = p[0] - 34, Y = p[1] - 4; for (const [l, q] of [[50, INK], [30, '#7e5030']] as [number, string][]) { c.strokeStyle = q; c.lineWidth = l; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X - 100, Y + 40, X - 150, Y - 50 + w); c.stroke(); } }
    hose(c, hb, bk, P.bf, S.leg, INK, 'butt'); boot(P.bf, P.bfa, P.bflip);
    hose(c, hf, fk, P.ff, S.leg, INK, 'butt'); boot(P.ff, P.ffa, 0);
    hose(c, sb, be, P.bh, S.arm + OL, INK, 'round'); hose(c, sf, fe, P.fh, S.arm + OL, INK, 'round'); torso(); c.strokeStyle = INK; c.lineWidth = OL; c.stroke();
    hose(c, sb, be, P.bh, S.arm, S.body, 'round'); torso(); c.fillStyle = S.body; c.fill();
    if (S.wolf) { const q = (f: number, k: number) => at(p, f, L * k); c.save(); torso(); c.clip(); c.fillStyle = '#c99a66'; c.beginPath(); const m = q(16, .52); c.ellipse(m[0], m[1], 40, L * .5, Math.atan2(uy, ux) + 1.571, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (const [a, b, e, g] of [[-22, .62, 16, .55], [16, .55, 52, .62], [-8, .38, 38, .38], [-6, .22, 36, .22]]) { const u = q(a, b), v = q(e, g); c.moveTo(u[0], u[1]); c.lineTo(v[0], v[1]); } c.stroke(); c.restore(); }
  }
  glove(P.bh, be, false);
  const head = () => { c.save(); c.translate(n[0], n[1]); c.rotate(P.h * Math.PI / 180 + J(7) * .004);
    const hk = S.wolf ? 'w' + P.hd.slice(1) : P.hd; if (S.cop) part(c, 'lp_head', 572, 868); else if (S.lucha) part(c, 'l_head', 572, 860); else if (P.hd === 'a_grin') part(c, hk, 1012, 850); else if (P.hd === 'a_punch') part(c, hk, 1632, 838); else if (P.hd === 'a_worry') part(c, hk, 1745, 822); else if (P.hd === 'a_angry') part(c, hk, 803, 776); else if (P.hd === 'a_mad') part(c, hk, 1210, 822); else part(c, S.wolf ? 'w_head' : 'a_head', 565, 874);
    S.hat?.(c); c.restore(); };
  const over = P.fh[1] < n[1] - 20; if (!over) head();
  hose(c, sf, fe, P.fh, S.arm + OL, INK, 'butt', .3); hose(c, sf, fe, P.fh, S.arm, S.body, 'round'); if (S.cop) hose(c, sf, fe, P.fh, S.arm, '#878787', 'butt', .62);
  if (over) head(); glove(P.fh, fe, true);
}
