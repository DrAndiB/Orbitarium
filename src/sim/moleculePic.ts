// Flat drawings that go with the Particle Box: one molecule as balls and sticks (which atoms it is made of and how
// they are connected), and the live close-up of the marked pair in the electron-cloud view.
import type { Bead } from './particleBox';
import { h } from '../ui/dom';
import { L } from '../i18n';

const hex = (c: number) => '#' + c.toString(16).padStart(6, '0');
const SUB = '₀₁₂₃₄₅₆₇₈₉';

/** Atom counts of a molecule in the usual order (C, H, then the rest), e.g. [['C', 5], ['H', 12]]. Null if a bead has no element. */
export function atomCounts(beads: Bead[]): [string, number][] | null {
  const m = new Map<string, number>();
  for (const b of beads) { if (!b.el) return null; m.set(b.el, (m.get(b.el) ?? 0) + 1); }
  const order = (e: string) => (e === 'C' ? 0 : e === 'H' ? 1 : 2);
  return [...m.entries()].sort((a, b) => order(a[0]) - order(b[0]) || a[0].localeCompare(b[0]));
}

/** One molecule as balls and sticks, with element letters, and its atom count underneath. Null when the look has no atoms to show. */
export function moleculePicture(beads: Bead[], name: string, written?: string): HTMLElement | null {
  const counts = atomCounts(beads);
  if (!counts) return null;
  const spanX = Math.max(...beads.map((b) => b.p[0])) - Math.min(...beads.map((b) => b.p[0]));
  const spanY = Math.max(...beads.map((b) => b.p[1])) - Math.min(...beads.map((b) => b.p[1]));
  const flat = spanY > 1.25 * spanX;   // a chain lies along the picture
  const pts = beads.map((b) => {
    const [x0, y0, z0] = b.p;
    // a hydrogen sits further out than in the space-filling picture, so its bond to the carbon is visible
    const c = b.el === 'H' && b.to !== undefined ? beads[b.to].p : null;
    const [x, y, z] = c ? [c[0] + 1.75 * (x0 - c[0]), c[1] + 1.75 * (y0 - c[1]), c[2] + 1.75 * (z0 - c[2])] : [x0, y0, z0];
    return flat ? { X: 1.5 * y + 0.42 * z, Y: -x - 0.3 * z, z, b } : { X: x + 0.42 * z, Y: -y - 0.3 * z, z, b };
  });
  // balls and sticks: atoms drawn small and pulled apart a little, so every bond shows
  const ball = (b: Bead) => (b.el === 'H' ? 0.5 : 0.36) * b.r;
  const minX = Math.min(...pts.map((p) => p.X - ball(p.b))), maxX = Math.max(...pts.map((p) => p.X + ball(p.b)));
  const minY = Math.min(...pts.map((p) => p.Y - ball(p.b))), maxY = Math.max(...pts.map((p) => p.Y + ball(p.b)));
  const W = 170, H = 78, pad = 5;
  const k = Math.min((W - 2 * pad) / Math.max(0.01, maxX - minX), (H - 2 * pad) / Math.max(0.01, maxY - minY), 95);
  const ox = (W - k * (maxX - minX)) / 2 - k * minX, oy = (H - k * (maxY - minY)) / 2 - k * minY;
  const px = (p: typeof pts[number]) => [ox + k * p.X, oy + k * p.Y];
  let body = '';
  pts.forEach((p) => {
    if (p.b.to === undefined) return;
    const [x1, y1] = px(p), [x2, y2] = px(pts[p.b.to]);
    body += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#d8d2c2" stroke-width="2.4" stroke-linecap="round"/>`;
  });
  [...pts].sort((a, b) => a.z - b.z).forEach((p) => {
    const [x, y] = px(p), r = Math.max(3.2, k * ball(p.b));
    body += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${hex(p.b.color)}" stroke="#0d1330" stroke-width="1"/>`;
    if (r >= 6.5) body += `<text x="${x.toFixed(1)}" y="${(y + r * 0.36).toFixed(1)}" font-size="${Math.min(12, r * 1.15).toFixed(1)}" text-anchor="middle" font-weight="700" fill="${p.b.el === 'H' ? '#2a3050' : '#ffffff'}" font-family="inherit">${p.b.el}</text>`;
  });
  const pic = h('div', { class: 'mol-pic' });
  const label = L({ en: `One ${name} molecule, drawn as balls and sticks`, de: `Ein Molekül ${name}, als Kugel-Stab-Modell gezeichnet` });
  pic.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const total = counts.reduce((s, c) => s + c[1], 0);
  // hydrocarbons and their relatives: the summed-up formula (C₅H₁₂ for both pentanes); otherwise the usual way of writing it (NH₃, not H₃N)
  const summed = counts.map(([e, n]) => e + (n > 1 ? String(n).split('').map((d) => SUB[+d]).join('') : '')).join('');
  const formula = counts[0][0] === 'C' || !written ? summed : written.replace(/\d/g, (d) => SUB[+d]);
  const sw = (e: string) => h('i', { style: `background:${hex(beads.find((b) => b.el === e)!.color)}` });
  return h('div', { class: 'mol-card' }, pic,
    h('div', { class: 'mol-count' },
      total === 1 ? L({ en: 'single atoms', de: 'einzelne Atome' }) : h('span', null, ...counts.flatMap(([e, n]) => [sw(e), `${n} ${e} `]), total > 2 ? `= ${formula}` : '')));
}

// ---------------------------------------------------------------------------------------------------------------

const RED = [255, 107, 107], BLUE = [90, 169, 255], CLOUD = [154, 163, 214];
const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
let uid = 0;

/**
 * The marked pair of the cloud view, seen from the side and held still: two clouds whose colours follow the live
 * values. The signs sit at fixed places and only change when a cloud really tips the other way.
 */
export class PairCloseup {
  readonly el: HTMLElement;
  private stops: SVGStopElement[][] = [];
  private signs: SVGTextElement[][] = [];
  private arrows!: SVGElement;
  private caption!: SVGTextElement;
  private shown = [0, 0];
  private sign = [1, 1];
  private pull = false;

  constructor(formula: string) {
    const id = `pc${uid++}`;
    const mol = (k: number, cx: number) => `<defs><linearGradient id="${id}-${k}" x1="0" x2="1"><stop offset="0"/><stop offset="0.5" stop-color="rgb(${CLOUD.join(',')})"/><stop offset="1"/></linearGradient></defs>`
      + `<ellipse cx="${cx}" cy="52" rx="58" ry="26" fill="url(#${id}-${k})" opacity="0.9"/>`
      + [-22, 22].map((d) => `<circle cx="${cx + d}" cy="52" r="4.5" fill="#1b2245" stroke="#ece6d6" stroke-width="1"/>`).join('')
      + [-46, 46].map((d) => `<text data-sign="${k}" x="${cx + d}" y="19" font-size="15" font-weight="700" text-anchor="middle" font-family="inherit"></text>`).join('');
    this.el = h('div', { class: 'pair-closeup', hidden: true });
    this.el.innerHTML = `<div class="pair-title">${L({ en: 'The marked pair, close up', de: 'Das markierte Paar aus der Nähe' })}</div>`
      + `<svg viewBox="0 0 320 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${mol(0, 92)}${mol(1, 228)}`
      + `<g data-arrows><path d="M150 46 l8 6 -8 6 M170 46 l-8 6 8 6" stroke="#ece6d6" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`
      + `<text x="92" y="92" font-size="12" text-anchor="middle" fill="#aab1cc" font-family="inherit">${formula}</text><text x="228" y="92" font-size="12" text-anchor="middle" fill="#aab1cc" font-family="inherit">${formula}</text>`
      + `<text data-caption x="160" y="110" font-size="12.5" font-weight="600" text-anchor="middle" fill="#ece6d6" font-family="inherit"></text></svg>`;
    for (let k = 0; k < 2; k++) {
      const st = this.el.querySelectorAll<SVGStopElement>(`#${id}-${k} stop`);
      this.stops.push([st[0], st[2]]);
      this.signs.push([...this.el.querySelectorAll<SVGTextElement>(`text[data-sign="${k}"]`)]);
    }
    this.arrows = this.el.querySelector('[data-arrows]')!;
    this.caption = this.el.querySelector('[data-caption]')!;
  }

  /** tips: the two clouds' tip along the line between the molecules (−1 … 1), or null when no pair is marked. dt in seconds. */
  update(tips: [number, number] | null, dt: number) {
    this.el.hidden = !tips;
    if (!tips) return;
    const f = 1 - Math.exp(-dt / 0.2);
    for (let k = 0; k < 2; k++) {
      const v = (this.shown[k] += (tips[k] - this.shown[k]) * f), a = Math.min(1, Math.abs(v));
      if (v * this.sign[k] < -0.12) this.sign[k] = -this.sign[k];
      const s = this.sign[k], strength = v * s > 0 ? a : 0;
      // positive: electrons towards the right end, so right is δ− (red) and left δ+ (blue)
      this.stops[k][0].setAttribute('stop-color', mix(CLOUD, s > 0 ? BLUE : RED, strength));
      this.stops[k][1].setAttribute('stop-color', mix(CLOUD, s > 0 ? RED : BLUE, strength));
      const op = String(Math.max(0, Math.min(1, (strength - 0.1) / 0.25)).toFixed(2));
      this.signs[k][0].textContent = s > 0 ? 'δ+' : 'δ−'; this.signs[k][0].setAttribute('fill', s > 0 ? '#5aa9ff' : '#ff6b6b'); this.signs[k][0].setAttribute('opacity', op);
      this.signs[k][1].textContent = s > 0 ? 'δ−' : 'δ+'; this.signs[k][1].setAttribute('fill', s > 0 ? '#ff6b6b' : '#5aa9ff'); this.signs[k][1].setAttribute('opacity', op);
    }
    const prod = this.shown[0] * this.shown[1];
    if (prod > 0.07) this.pull = true; else if (prod < 0.02) this.pull = false;
    this.arrows.setAttribute('opacity', this.pull ? '1' : '0.12');
    this.caption.textContent = this.pull
      ? L({ en: 'δ− faces δ+: the two attract', de: 'δ− steht δ+ gegenüber: Die beiden ziehen sich an' })
      : L({ en: 'just now: clouds nearly even, hardly any pull', de: 'gerade: Wolken fast gleichmäßig, kaum Anziehung' });
  }
}
