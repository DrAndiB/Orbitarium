// Small explanatory pictures for the "idea" cards of a unit (see UnitContent.idea). Each one is an inline SVG
// drawn in the app's colours: red = δ− / negative, blue = δ+ / positive, as in the engines.
import { L } from '../i18n';
import { h } from './dom';

const RED = '#ff6b6b', BLUE = '#5aa9ff', CLOUD = '#9aa3d6', INK = '#ece6d6', FOG = '#aab1cc';
let uid = 0;

const svg = (w: number, hgt: number, body: string, label: string) =>
  `<svg viewBox="0 0 ${w} ${hgt}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block">${body}</svg>`;
const text = (x: number, y: number, s: string, o: { fill?: string; size?: number; anchor?: string; weight?: number } = {}) =>
  `<text x="${x}" y="${y}" fill="${o.fill ?? INK}" font-size="${o.size ?? 13}" font-weight="${o.weight ?? 400}" text-anchor="${o.anchor ?? 'middle'}" font-family="inherit">${s}</text>`;

/** One two-atom molecule: two nuclei in an electron cloud. tip: 0 even, +1 electrons to the right, −1 to the left. */
function molecule(cx: number, cy: number, rx: number, ry: number, tip: number, signs = true): string {
  const id = `pg${uid++}`;
  const left = tip === 0 ? CLOUD : tip > 0 ? BLUE : RED, right = tip === 0 ? CLOUD : tip > 0 ? RED : BLUE;
  const grad = `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${left}"/><stop offset="0.5" stop-color="${CLOUD}"/><stop offset="1" stop-color="${right}"/></linearGradient>`;
  const nuc = (x: number) => `<circle cx="${x}" cy="${cy}" r="${Math.max(3, ry * 0.16)}" fill="#1b2245" stroke="${INK}" stroke-width="1"/>`;
  const sign = (x: number, s: string, c: string) => text(x, cy - ry - 6, s, { fill: c, size: 14, weight: 600 });
  return `<defs>${grad}</defs><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})" opacity="0.85"/>${nuc(cx - rx * 0.38)}${nuc(cx + rx * 0.38)}`
    + (tip !== 0 && signs ? sign(cx - rx * 0.8, tip > 0 ? 'δ+' : 'δ−', tip > 0 ? BLUE : RED) + sign(cx + rx * 0.8, tip > 0 ? 'δ−' : 'δ+', tip > 0 ? RED : BLUE) : '');
}

const PICS: Record<string, () => string> = {
  /** the cloud, even on average */
  'cloud-even': () => svg(320, 130,
    molecule(160, 62, 70, 34, 0)
    + text(160, 118, L({ en: 'electron cloud: even on average, no charged ends', de: 'Wolke im Mittel gleichmäßig: keine geladenen Enden' }), { fill: FOG, size: 11.5 }),
    L({ en: 'A two-atom molecule with an even electron cloud', de: 'Ein zweiatomiges Molekül mit gleichmäßiger Elektronenwolke' })),
  /** the cloud, lopsided for an instant, then the other way */
  'cloud-tipped': () => svg(320, 130,
    molecule(86, 66, 58, 28, 1) + molecule(234, 66, 58, 28, -1)
    + text(160, 71, '⇄', { fill: FOG, size: 20 })
    + text(86, 118, L({ en: 'this instant', de: 'in diesem Augenblick' }), { fill: FOG, size: 12 })
    + text(234, 118, L({ en: 'a moment later', de: 'einen Moment später' }), { fill: FOG, size: 12 }),
    L({ en: 'The same molecule lopsided one way, then the other', de: 'Dasselbe Molekül, erst zur einen, dann zur anderen Seite verschoben' })),
  /** two neighbours tipping together */
  'cloud-pair': () => svg(320, 140,
    molecule(88, 62, 58, 28, 1) + molecule(232, 62, 58, 28, 1)
    + `<path d="M149 56 l8 6 -8 6 M171 56 l-8 6 8 6" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    + text(88, 114, L({ en: '1 · tips first', de: '1 · kippt zuerst' }), { fill: FOG, size: 12 })
    + text(232, 114, L({ en: '2 · tips with it', de: '2 · kippt mit' }), { fill: FOG, size: 12 })
    + text(160, 134, L({ en: 'δ− faces δ+: the two attract', de: 'δ− steht δ+ gegenüber: Anziehung' }), { size: 12.5, weight: 600 }),
    L({ en: 'Two neighbouring molecules, lopsided the same way, attracting', de: 'Zwei Nachbarmoleküle, gleich verschoben, die sich anziehen' })),
  /** the halogens: bigger cloud, higher boiling point */
  'cloud-size': () => {
    const rows: [string, number, string, string][] = [['F₂', 18, '−188', L({ en: 'gas', de: 'Gas' })], ['Cl₂', 34, '−34', L({ en: 'gas', de: 'Gas' })], ['Br₂', 70, '59', L({ en: 'liquid', de: 'flüssig' })], ['I₂', 106, '184', L({ en: 'solid', de: 'fest' })]];
    const xs = [36, 104, 184, 274];
    return svg(320, 150,
      rows.map(([f, e, bp, st], i) => {
        const rx = 11 + e * 0.25, ry = rx * 0.52;
        return molecule(xs[i], 44, rx, ry, 0, false) + text(xs[i], 88, f, { weight: 600, size: 14 })
          + text(xs[i], 105, `${e} e⁻`, { fill: FOG, size: 12 }) + text(xs[i], 123, `${bp} °C`, { size: 13 }) + text(xs[i], 140, st, { fill: FOG, size: 12 });
      }).join(''),
      L({ en: 'Fluorine, chlorine, bromine, iodine: bigger clouds, higher boiling points', de: 'Fluor, Chlor, Brom, Iod: größere Wolken, höhere Siedetemperaturen' }));
  },
};

import { PICS2 } from './pictures2';
import { PICS_U21 } from './pics/u21';
import { PICS_U22 } from './pics/u22';
import { PICS_U23 } from './pics/u23';
import { PICS_U24 } from './pics/u24';
import { PICS_U25 } from './pics/u25';
const PICS3: Record<string, () => string> = { ...PICS_U21, ...PICS_U22, ...PICS_U23, ...PICS_U24, ...PICS_U25 };

import type { Bi } from '../i18n';
import { rich } from './dom';

/** The picture with this id as an element (an empty box if the id is unknown). */
export function picture(id: string): HTMLElement {
  const box = h('div', { class: 'idea-pic' });
  const make = PICS[id] ?? PICS2[id] ?? PICS3[id];
  if (make) box.innerHTML = make();
  return box;
}

export const hasPicture = (id: string) => id in PICS || id in PICS2 || id in PICS3;
export const pictureIds = () => [...Object.keys(PICS), ...Object.keys(PICS2), ...Object.keys(PICS3)];

/** "The idea": a unit's teaching beat, a few numbered steps, each a picture with two to four plain sentences. */
export function ideaSection(I: { title: Bi; steps: { pic: string; text: Bi }[]; close?: Bi }): HTMLElement {
  return h('section', { class: 'idea' },
    h('div', { class: 'idea-kicker' }, L({ en: 'The idea', de: 'Die Idee' })),
    h('h2', null, rich(I.title)),
    h('ol', { class: 'idea-steps' }, I.steps.map((st, i) => h('li', { class: 'panel idea-step' },
      h('div', { class: 'idea-num', 'aria-hidden': 'true' }, String(i + 1)), picture(st.pic), h('p', null, rich(st.text))))),
    I.close ? h('p', { class: 'idea-close' }, rich(I.close)) : null);
}
