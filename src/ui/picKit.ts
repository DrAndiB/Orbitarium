// Drawing kit for the pictures of the idea cards: small inline SVGs, 320 wide, built from a few helpers.
// Colours as everywhere in the app: red = negative / δ−, blue = positive / δ+.
import { L } from '../i18n';

export const RED = '#ff6b6b', BLUE = '#5aa9ff', CLOUD = '#9aa3d6', INK = '#ece6d6', FOG = '#aab1cc', AMB = '#ffc15e', OK = '#7bd389',
  PUR = '#b48cff', GREY = '#7a8198', WHITE = '#f3f0e8', OXY = '#d2bfa6', EL = '#ff8f8f';
export const B = (en: string, de: string) => L({ en, de });
export const n1 = (v: number) => v.toFixed(1);

export const svg = (w: number, hgt: number, body: string, label: string) => {
  // a caption that wrapped onto a second line may reach below the planned height
  const lowest = Math.max(hgt, ...[...body.matchAll(/<text x="[\d.]+" y="([\d.]+)"/g)].map((m) => +m[1] + 6));
  return `<svg viewBox="0 0 ${w} ${n1(lowest)}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block">${body}</svg>`;
};
export type TO = { fill?: string; size?: number; anchor?: string; weight?: number };
/** Text that shrinks to stay inside the 320-wide picture (all pictures here are 320 wide). */
export const t = (x: number, y: number, s: string, o: TO = {}) => {
  const anchor = o.anchor ?? 'middle';
  const avail = anchor === 'middle' ? 2 * Math.min(x, 320 - x) - 6 : anchor === 'start' ? 316 - x : x - 4;
  const want = o.size ?? 12.5, per = (o.weight ?? 400) >= 600 ? 0.62 : 0.55;
  const size = Math.max(8.5, Math.min(want, avail / (per * Math.max(1, s.length))));
  return `<text x="${n1(x)}" y="${n1(y)}" fill="${o.fill ?? INK}" font-size="${n1(size)}" font-weight="${o.weight ?? 400}" text-anchor="${anchor}" font-family="inherit">${s}</text>`;
};
/** A caption; one that would have to shrink below 10.5 px breaks into two lines at the space nearest its middle. */
export const cap = (x: number, y: number, s: string) => {
  const avail = 2 * Math.min(x, 320 - x) - 6;
  if (avail / (0.55 * s.length) >= 10.5 || !s.includes(' ')) return t(x, y, s, { fill: FOG, size: 12 });
  let cut = -1;
  for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (cut < 0 || Math.abs(i - s.length / 2) < Math.abs(cut - s.length / 2))) cut = i;
  return t(x, y, s.slice(0, cut), { fill: FOG, size: 12 }) + t(x, y + 13, s.slice(cut + 1), { fill: FOG, size: 12 });
};
export const strong = (x: number, y: number, s: string, fill = INK) => t(x, y, s, { fill, size: 13, weight: 700 });
export const line = (x1: number, y1: number, x2: number, y2: number, stroke = INK, w = 2, dash = '') =>
  `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
export const arrow = (x1: number, y1: number, x2: number, y2: number, stroke = INK, w = 2.2) => {
  const a = Math.atan2(y2 - y1, x2 - x1), hl = 7;
  const p = (da: number) => `${n1(x2 - hl * Math.cos(a + da))} ${n1(y2 - hl * Math.sin(a + da))}`;
  return line(x1, y1, x2, y2, stroke, w) + `<path d="M${p(0.5)} L${n1(x2)} ${n1(y2)} L${p(-0.5)}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
};
export const ball = (x: number, y: number, r: number, fill: string, label = '', lf = '#ffffff', ls = 0) =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${fill}" stroke="#0d1330" stroke-width="1"/>` + (label ? t(x, y + (ls || r * 0.9) * 0.36, label, { fill: lf, size: ls || Math.min(13, r * 0.9), weight: 700 }) : '');
export const ring = (x: number, y: number, r: number, stroke = FOG, w = 1.2, dash = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="none" stroke="${stroke}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
export const rect = (x: number, y: number, w: number, hgt: number, fill: string, rx = 3, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(0, w))}" height="${n1(hgt)}" rx="${rx}" fill="${fill}" ${extra}/>`;
export const ion = (x: number, y: number, r: number, plus: boolean, label = '') => ball(x, y, r, plus ? BLUE : RED, label || (plus ? '+' : '−'), '#ffffff', Math.min(13, r * 1.1));
export const dots = (x: number, y: number, k: number, r: number, fill = EL, phase = 0) =>
  Array.from({ length: k }, (_, i) => { const a = phase + (i * 2 * Math.PI) / k; return `<circle cx="${n1(x + r * Math.cos(a))}" cy="${n1(y + r * Math.sin(a))}" r="2.6" fill="${fill}"/>`; }).join('');
/** An atom as shells: a nucleus with its label and one ring per shell with its electrons. */
export const shells = (x: number, y: number, counts: number[], nuc: string, r0 = 15, dr = 10, nfill = BLUE) =>
  counts.map((k, i) => ring(x, y, r0 + i * dr) + dots(x, y, k, r0 + i * dr, EL, 0.4 + i)).join('') + ball(x, y, 9, nfill, nuc, '#ffffff', 9);
/** A water molecule: oxygen with two hydrogens on the side `ang` points to (degrees, 0 = right, 90 = down). */
export const water = (x: number, y: number, ang: number, s = 1) => {
  const h1 = ((ang - 52) * Math.PI) / 180, h2 = ((ang + 52) * Math.PI) / 180, d = 10 * s;
  return ball(x + d * Math.cos(h1), y + d * Math.sin(h1), 4.6 * s, WHITE) + ball(x + d * Math.cos(h2), y + d * Math.sin(h2), 4.6 * s, WHITE) + ball(x, y, 8 * s, OXY);
};
/** Rows of horizontal bars: label, value, text after the bar. */
export const bars = (x: number, y: number, w: number, rows: [string, number, string, string?][], max: number, rowH = 24) =>
  rows.map(([lab, v, txt, col], i) => t(x - 8, y + i * rowH + 12, lab, { anchor: 'end', weight: 600 }) + rect(x, y + i * rowH + 2, (w * v) / max, 14, col ?? CLOUD) + t(x + (w * v) / max + 6, y + i * rowH + 13, txt, { anchor: 'start', size: 12 })).join('');
/** A pair of electrons between two atoms. */
export const pair = (x: number, y: number) => `<circle cx="${n1(x)}" cy="${n1(y - 5)}" r="3" fill="${EL}"/><circle cx="${n1(x)}" cy="${n1(y + 5)}" r="3" fill="${EL}"/>`;
/** A small beaker outline with its liquid. */
export const beaker = (x: number, y: number, w: number, hgt: number, fill: string, level = 0.75) =>
  rect(x + 2, y + hgt * (1 - level), w - 4, hgt * level - 2, fill, 2, 'opacity="0.55"') + `<path d="M${x} ${y} V${y + hgt} H${x + w} V${y}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
export const scatter = (x: number, y: number, w: number, hgt: number, k: number, fill: string, seed = 1) => {
  let out = '', a = seed * 9301 + 49297;
  for (let i = 0; i < k; i++) { a = (a * 9301 + 49297) % 233280; const px = x + 4 + (a / 233280) * (w - 8); a = (a * 9301 + 49297) % 233280; const py = y + 4 + (a / 233280) * (hgt - 8); out += `<circle cx="${n1(px)}" cy="${n1(py)}" r="2.6" fill="${fill}"/>`; }
  return out;
};
/** A dumbbell-shaped polar molecule: δ− end towards angle `ang` (degrees). */
export const dipole = (x: number, y: number, ang: number, s = 1, signs = false) => {
  const a = (ang * Math.PI) / 180, dx = 11 * s * Math.cos(a), dy = 11 * s * Math.sin(a);
  return ball(x - dx, y - dy, 9 * s, BLUE) + ball(x + dx, y + dy, 10 * s, RED) + (signs ? t(x - dx, y - dy + 4, 'δ+', { fill: '#ffffff', size: 9.5, weight: 700 }) + t(x + dx, y + dy + 4, 'δ−', { fill: '#ffffff', size: 9.5, weight: 700 }) : '');
};

