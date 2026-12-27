import atlasJson from './atlas.json';
const atlas = atlasJson as unknown as Record<string, number[]>;
export const img: Record<string, HTMLImageElement> = {};
export async function loadAll(progress: (p: number) => void, base = './') {
  const keys = Object.keys(atlas).filter(k => !['p_full','evilbot','arena','l_kick'].includes(k)); let n = 0;
  await Promise.all(keys.map(async k => {
    for (let t = 0; t < 4; t++) {
      try { const i = new Image(); i.src = `${base}img/${k}.webp`; await i.decode(); img[k] = i; break; }
      catch (e) { if (t === 3) throw new Error('img ' + k); await new Promise(r => setTimeout(r, 400 * (t + 1))); }
    }
    progress(++n / keys.length);
  }));
}
export type Ctx = CanvasRenderingContext2D;
/** Draw a cut-out so that pixel (ax,ay) of the original screenshot lands on the origin. */
export function part(c: Ctx, k: string, ax: number, ay: number) { const a = atlas[k]; c.drawImage(img[k], a[0] - ax, a[1] - ay, a[2], a[3]); }
/** Draw centred on the origin. */
export function mid(c: Ctx, k: string, s = 1) { const a = atlas[k]; c.drawImage(img[k], -a[2] * s / 2, -a[3] * s / 2, a[2] * s, a[3] * s); }
export const box = (k: string) => atlas[k];
export const size = (k: string) => [atlas[k][2], atlas[k][3]];
// flash a whole character white/red without ctx.filter (Safari has none)
const off = document.createElement('canvas'); off.width = off.height = 900; const oc = off.getContext('2d')!;
export function tinted(c: Ctx, color: string, alpha: number, half: number, draw: (c: Ctx) => void) {
  if (alpha <= 0) return draw(c);
  const s = 450 / half; oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.globalAlpha = 1; oc.clearRect(0, 0, 900, 900);
  oc.setTransform(s, 0, 0, s, 450, 450 + half * .5 * s); draw(oc);
  oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-atop'; oc.globalAlpha = alpha; oc.fillStyle = color; oc.fillRect(0, 0, 900, 900);
  c.drawImage(off, -half, -half * 1.5, half * 2, half * 2);
}
