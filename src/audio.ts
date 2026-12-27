let ac: AudioContext | null = null, master: GainNode, mg: GainNode, el: HTMLAudioElement | null = null, cur = '';
export let muted = localStorage.getItem('tlg.mute') === '1';
const buf: Record<string, AudioBuffer> = {};
type F = (t: number, n: () => number) => number;
const env = (t: number, a: number, d: number) => t < a ? t / a : Math.exp(-(t - a) / d);
let ph = 0; const S = (f: number, sr: number) => { ph += f / sr; return Math.sin(ph * 6.2832); }, Q = (f: number, sr: number) => { ph += f / sr; return (ph % 1) < .5 ? 1 : -1; };
function make(name: string, dur: number, f: (sr: number) => F) {
  const sr = ac!.sampleRate, b = ac!.createBuffer(1, sr * dur | 0, sr), d = b.getChannelData(0); let lp = 0; ph = 0; const g = f(sr);
  const n = () => { lp += (Math.random() * 2 - 1 - lp) * .5; return lp; };
  for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = Math.tanh(g(t, n)) * Math.min(1, (dur - t) * 60); } buf[name] = b;
}
function synth() {
  make('jump', .22, sr => t => S(240 + t * 1900, sr) * .4 * env(t, .01, .09));
  make('land', .16, sr => (t, n) => (S(95 - t * 200, sr) + n()) * .5 * env(t, .003, .04));
  make('whoosh', .2, () => (t, n) => n() * 1.0 * Math.sin(Math.min(1, t / .18) * 3.14) ** 2);
  make('hit', .26, sr => (t, n) => (S(190 * Math.exp(-t * 16) + 45, sr) * 1.5 + n() * 2.2 * Math.exp(-t * 60)) * env(t, .001, .07));
  make('bighit', .5, sr => (t, n) => (S(150 * Math.exp(-t * 9) + 34, sr) * 2 + n() * 2.4 * Math.exp(-t * 24)) * env(t, .001, .14));
  make('hurt', .4, sr => t => Q(420 - t * 620, sr) * .35 * env(t, .004, .15));
  make('ko', .7, sr => t => (Q(700 * Math.exp(-t * 3.4) + 60, sr) * .3 + S(120, sr) * .1) * env(t, .004, .3));
  make('dash', .3, sr => (t, n) => (n() * 1.1 + S(700 - t * 1500, sr) * .15) * env(t, .02, .1));
  make('heart', .5, sr => t => S([660, 880, 1320][Math.min(2, t / .09 | 0)], sr) * .35 * env(t, .004, .2));
  make('ready', .5, sr => t => S([440, 554, 659, 880][Math.min(3, t / .07 | 0)], sr) * .35 * env(t, .004, .22));
  make('super', 1, sr => (t, n) => (Q(110 + t * 330, sr) * .4 + Q(166 + t * 495, sr) * .3 + n() * .6) * env(t, .03, .5));
  make('ui', .1, sr => t => Q(620, sr) * .2 * env(t, .002, .03));
  make('talk', .07, sr => t => Q(480 + Math.sin(t * 200) * 160, sr) * .14 * env(t, .004, .03));
  make('meow', .7, sr => t => { const f = 520 + 420 * Math.sin(Math.min(1, t / .6) * 3.14); return (S(f, sr) + .4 * Math.sin(ph * 12.566) + .2 * Math.sin(ph * 18.85)) * .4 * env(t, .05, .4); });
  make('roar', 1.2, sr => (t, n) => (Q(88 + 22 * Math.sin(t * 40) - t * 24, sr) * .7 + n() * 1.4) * env(t, .06, .5));
  make('spit', .3, sr => (t, n) => (S(500 - t * 1100, sr) * .5 + n() * .7) * env(t, .01, .1));
  make('spin', .5, sr => (t, n) => (S(120 + 60 * Math.sin(t * 90), sr) * .5 + n() * .6) * Math.sin(t / .5 * 3.14));
  make('splash', .6, sr => (t, n) => (n() * 1.6 + S(300 - t * 380, sr) * .4) * env(t, .01, .17));
  make('rain', 1.1, () => (t, n) => n() * .55 * Math.sin(t / 1.1 * 3.14));
  make('poof', .45, () => (t, n) => n() * 1.5 * env(t, .01, .12));
  make('stomp', .5, sr => (t, n) => (S(80 * Math.exp(-t * 5) + 28, sr) * 2 + n() * 1.2 * Math.exp(-t * 15)) * env(t, .002, .16));
  // the guitar chord of a finished level (plucked strings with drive)
  make('zap', .45, sr => (t, n) => (Q(900 * Math.exp(-t * 7) + 90 + 60 * Math.sin(t * 300), sr) * .5 + n() * 1.8 * Math.exp(-t * 9)) * env(t, .002, .14));
  make('laser', .4, sr => t => (Q(1300 - t * 2300, sr) * .3 + S(300 - t * 400, sr) * .5) * env(t, .004, .16));
  make('burp', .9, sr => (t, n) => (Q(70 + 26 * Math.sin(t * 31) + 40 * Math.sin(t * 7), sr) * .7 + n() * .5) * env(t, .04, .4));
  make('win', 2.6, sr => { const st = [82.4, 123.5, 164.8, 207.7, 246.9, 329.6].map((f, i) => ({ b: Float32Array.from({ length: sr / f | 0 }, () => Math.random() * 2 - 1), p: 0, at: i * .035 }));
    return t => { let o = 0; for (const s of st) if (t > s.at) { const q = (s.p + 1) % s.b.length, v = s.b[s.p]; s.b[s.p] = (v + s.b[q]) * .4985; s.p = q; o += v; } return Math.tanh(o * 2.2) * .6; }; });
}
export function unlock() {
  if (!ac) { ac = new (window.AudioContext || (window as any).webkitAudioContext)(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; const c = ac.createDynamicsCompressor(); master.connect(c); c.connect(ac.destination);
    mg = ac.createGain(); mg.gain.value = .5; mg.connect(master); synth(); if (cur) { const k = cur; cur = ''; music(k); } }
  if (ac.state !== 'running') ac.resume(); if (el && el.paused && !document.hidden) el.play().catch(() => {});
}
export function sfx(k: string, v = 1, rate = 1) { if (!ac || !buf[k] || muted) return; const s = ac.createBufferSource(); s.buffer = buf[k]; s.playbackRate.value = rate * (.94 + Math.random() * .12); const g = ac.createGain(); g.gain.value = v * .7; s.connect(g); g.connect(master); s.start(); }
const els: Record<string, HTMLAudioElement> = {};
export function music(k: string) {
  if (cur === k) return; cur = k; if (el) { el.pause(); el = null; } if (!ac || !k) return;
  if (!els[k]) { const a = new Audio(`./audio/${k}.mp3`); a.loop = true; ac.createMediaElementSource(a).connect(mg); els[k] = a; }
  el = els[k]; el.currentTime = 0; el.play().catch(() => {});
}
export function duck(v: number) { if (ac) mg.gain.setTargetAtTime(.5 * v, ac.currentTime, .15); }
export function toggleMute() { muted = !muted; localStorage.setItem('tlg.mute', muted ? '1' : '0'); if (ac) master.gain.value = muted ? 0 : 1; }
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { el?.pause(); ac.suspend(); } else { ac.resume(); el?.play().catch(() => {}); } });
