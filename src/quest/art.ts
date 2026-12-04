// Pictures for the observatory: visitor portraits and the sky with its constellations.
import { s } from '../ui/dom';
import { L } from '../i18n';
import { CONSTELLATIONS, MISSIONS, type VisitorId } from './content';

const GOLD = '#e8b84a', CHALK = '#ece6d6', FOG = '#9aa3bf', LINE = '#2e3a69', DOME3 = '#222d55', AMBER = '#ffc15e';

/** Deterministic pseudo-random numbers, so a picture looks the same on every redraw. */
function rng(seed: number) { let x = seed; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); }

// ---------- portraits ----------

export function portrait(who: VisitorId, size = 96): SVGElement {
  const svg = s('svg', { viewBox: '0 0 96 96', width: size, height: size, class: 'portrait', 'aria-hidden': 'true' });
  svg.appendChild(s('circle', { cx: 48, cy: 48, r: 47, fill: DOME3, stroke: LINE, 'stroke-width': 1.5 }));
  const clip = s('clipPath', { id: `pc-${who}-${size}` }, s('circle', { cx: 48, cy: 48, r: 46 }));
  svg.appendChild(s('defs', {}, clip));
  const g = s('g', { 'clip-path': `url(#pc-${who}-${size})` });
  const face = (skin: string, cy = 42, r = 17) => g.appendChild(s('circle', { cx: 48, cy, r, fill: skin }));
  const eyes = (cy: number, dx = 6.5) => { g.appendChild(s('circle', { cx: 48 - dx, cy, r: 1.9, fill: '#1c1b2e' })); g.appendChild(s('circle', { cx: 48 + dx, cy, r: 1.9, fill: '#1c1b2e' })); };
  const smile = (cy: number, w = 5) => g.appendChild(s('path', { d: `M${48 - w} ${cy} Q48 ${cy + 4.5} ${48 + w} ${cy}`, fill: 'none', stroke: '#1c1b2e', 'stroke-width': 1.6, 'stroke-linecap': 'round' }));
  if (who === 'fenna') {
    g.appendChild(s('path', { d: 'M14 96 Q16 66 48 64 Q80 66 82 96Z', fill: '#5d8a66' }));
    g.appendChild(s('path', { d: 'M36 96 L38 70 Q48 76 58 70 L60 96Z', fill: '#e9dfc6' }));
    face('#e7b48f');
    g.appendChild(s('path', { d: 'M29 40 Q30 20 48 20 Q66 20 67 40 Q58 28 48 29 Q38 28 29 40Z', fill: '#c96f4a' }));
    g.appendChild(s('path', { d: 'M29 40 Q26 52 33 58 L33 44Z', fill: '#c96f4a' }));
    g.appendChild(s('path', { d: 'M67 40 Q70 52 63 58 L63 44Z', fill: '#c96f4a' }));
    eyes(42); smile(49);
    g.appendChild(s('path', { d: 'M74 78 q0 -9 6 -12 q1 8 -6 12 M74 78 q-6 -3 -6 -10 q7 1 6 10 M74 78 v8', fill: 'none', stroke: '#9fd6a4', 'stroke-width': 1.8, 'stroke-linecap': 'round' }));
  } else if (who === 'jonah') {
    g.appendChild(s('path', { d: 'M20 96 Q22 72 48 70 Q74 72 76 96Z', fill: '#4f79c2' }));
    face('#c98f66', 46, 18);
    g.appendChild(s('path', { d: 'M29 44 Q27 24 48 25 Q69 24 67 44 Q62 33 55 36 Q50 30 44 36 Q36 32 29 44Z', fill: '#2a2233' }));
    eyes(47, 7); smile(54, 6);
    g.appendChild(s('path', { d: 'M62 74 l20 -7 l5 15 l-20 8z', fill: '#cfd6e2', stroke: '#8f9bb3', 'stroke-width': 1 }));
    g.appendChild(s('path', { d: 'M66 77 l14 -5 M68 82 l14 -5', stroke: '#f4f6fb', 'stroke-width': 1.2 }));
  } else if (who === 'mateo') {
    g.appendChild(s('path', { d: 'M14 96 Q16 66 48 64 Q80 66 82 96Z', fill: '#e9e4d8' }));
    g.appendChild(s('path', { d: 'M44 66 v30 M52 66 v30', stroke: '#b9b3a3', 'stroke-width': 1 }));
    face('#d9a57c', 44);
    g.appendChild(s('path', { d: 'M33 30 q-9 -4 -5 -13 q4 -8 12 -4 q3 -7 10 -6 q7 0 9 7 q9 -3 12 5 q3 8 -6 11z', fill: '#f4f1e8', stroke: '#b9b3a3', 'stroke-width': 1 }));
    g.appendChild(s('rect', { x: 33, y: 28, width: 30, height: 6, rx: 2, fill: '#f4f1e8', stroke: '#b9b3a3', 'stroke-width': 1 }));
    eyes(43);
    g.appendChild(s('path', { d: 'M40 50 q4 -3 8 0 q4 -3 8 0 q-4 4 -8 1 q-4 3 -8 -1z', fill: '#3a2a22' }));
    g.appendChild(s('path', { d: 'M70 70 v18 M66 70 q0 9 4 9 q4 0 4 -9', fill: 'none', stroke: '#c9c3b3', 'stroke-width': 1.8, 'stroke-linecap': 'round' }));
  } else if (who === 'ilse') {
    g.appendChild(s('path', { d: 'M14 96 Q16 66 48 64 Q80 66 82 96Z', fill: '#3f7f86' }));
    face('#edc3a4');
    g.appendChild(s('path', { d: 'M30 42 Q28 21 48 21 Q68 21 66 42 Q62 30 48 30 Q34 30 30 42Z', fill: '#c9cdd6' }));
    g.appendChild(s('circle', { cx: 48, cy: 18, r: 7, fill: '#c9cdd6' }));
    eyes(42); smile(49);
    g.appendChild(s('circle', { cx: 41.5, cy: 42, r: 5, fill: 'none', stroke: '#2a2233', 'stroke-width': 1.2 }));
    g.appendChild(s('circle', { cx: 54.5, cy: 42, r: 5, fill: 'none', stroke: '#2a2233', 'stroke-width': 1.2 }));
    g.appendChild(s('path', { d: 'M46.5 42 h3', stroke: '#2a2233', 'stroke-width': 1.2 }));
    g.appendChild(s('path', { d: 'M62 86 q4 -16 12 -12 q8 4 6 -10', fill: 'none', stroke: '#ff8fc0', 'stroke-width': 3.2, 'stroke-linecap': 'round' }));
    g.appendChild(s('path', { d: 'M62 86 q4 -16 12 -12 q8 4 6 -10', fill: 'none', stroke: '#ffe3f0', 'stroke-width': 1, 'stroke-linecap': 'round' }));
  } else {
    g.appendChild(s('path', { d: 'M14 96 Q16 66 48 64 Q80 66 82 96Z', fill: '#6b4a3a' }));
    g.appendChild(s('path', { d: 'M34 96 L37 70 Q48 75 59 70 L62 96Z', fill: '#8c6248' }));
    face('#a8734f');
    g.appendChild(s('circle', { cx: 48, cy: 19, r: 8, fill: '#1d1a26' }));
    g.appendChild(s('path', { d: 'M30 42 Q29 23 48 23 Q67 23 66 42 Q60 31 48 31 Q36 31 30 42Z', fill: '#1d1a26' }));
    eyes(42); smile(49);
    g.appendChild(s('circle', { cx: 73, cy: 79, r: 7, fill: 'none', stroke: GOLD, 'stroke-width': 3 }));
    g.appendChild(s('path', { d: 'M70 71 l3 -4 l3 4z', fill: '#f6d9d0' }));
  }
  svg.appendChild(g);
  return svg;
}

// ---------- the sky ----------

/**
 * The sky: every constellation with its mission stars and the faint stars of missions still to come.
 * `only` draws one constellation larger (the wrap-up of a mission); `ignite` plays the lighting-up of one star.
 */
export function skyPic(lit: Record<string, string>, opts: { ignite?: string; only?: string; onStar?: (id: string) => void } = {}): SVGElement {
  const cons = CONSTELLATIONS.filter((c) => !opts.only || c.id === opts.only);
  const pts = cons.flatMap((c) => [...c.dark, ...MISSIONS.filter((m) => m.constellation === c.id).map((m) => m.at)]);
  // one constellation alone: crop to it, with room for the labels
  const box = opts.only
    ? (() => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); const x0 = Math.min(...xs) - 70, y0 = Math.min(...ys) - 34; return [x0, y0, Math.max(...xs) + 70 - x0, Math.max(...ys) + 40 - y0]; })()
    : [0, 0, 360, 580];
  const svg = s('svg', { viewBox: box.join(' '), class: 'constellation', role: 'img', 'aria-label': L({ en: 'The sky over the observatory', de: 'Der Himmel über dem Observatorium' }) });
  const id = 'qglow' + Math.random().toString(36).slice(2, 7);
  svg.appendChild(s('defs', {}, s('radialGradient', { id }, s('stop', { offset: '0%', 'stop-color': AMBER, 'stop-opacity': '0.7' }), s('stop', { offset: '100%', 'stop-color': AMBER, 'stop-opacity': '0' }))));
  const r = rng(11);
  for (let i = 0; i < 120; i++) svg.appendChild(s('circle', { cx: (r() * 360).toFixed(1), cy: (r() * 580).toFixed(1), r: (0.4 + r() * 0.8).toFixed(2), fill: FOG, opacity: (0.1 + r() * 0.28).toFixed(2) }));
  for (const c of cons) {
    const mine = MISSIONS.filter((m) => m.constellation === c.id);
    const at = (key: string): [number, number] => (key.startsWith('dark:') ? c.dark[+key.slice(5)] : mine.find((m) => m.id === key)!.at);
    const isLit = (key: string) => !key.startsWith('dark:') && !!lit[key];
    for (const [a, b] of c.lines) {
      const on = isLit(a) && isLit(b);
      const [x1, y1] = at(a), [x2, y2] = at(b);
      svg.appendChild(s('line', { x1, y1, x2, y2, stroke: on ? '#c9c3b3' : LINE, 'stroke-width': on ? 1.2 : 0.9, 'stroke-dasharray': on ? '0' : '2 5', opacity: on ? 0.7 : 1, class: on && (opts.ignite === a || opts.ignite === b) ? 'q-draw' : '' }));
    }
    for (const [x, y] of c.dark) svg.appendChild(s('circle', { cx: x, cy: y, r: 1.9, fill: FOG, opacity: 0.5 }));
    const cx = [...c.dark, ...mine.map((m) => m.at)].reduce((a, p) => a + p[0], 0) / (c.dark.length + mine.length);
    const top = Math.min(...[...c.dark, ...mine.map((m) => m.at)].map((p) => p[1]));
    if (!opts.only) {
      const name = s('text', { x: cx.toFixed(0), y: top - 24, 'text-anchor': 'middle', fill: FOG, 'font-size': 12.5, 'font-family': 'Young Serif, Georgia, serif' });
      name.textContent = L(c.name);
      svg.appendChild(name);
    }
    for (const m of mine) {
      const [x, y] = m.at;
      const on = !!lit[m.id];
      const g = s('g', { class: 'q-star' + (opts.onStar ? ' tap' : '') });
      if (on) {
        g.appendChild(s('circle', { cx: x, cy: y, r: 20, fill: `url(#${id})`, class: opts.ignite === m.id ? 'q-ignite' : '' }));
        g.appendChild(s('circle', { cx: x, cy: y, r: 4.6, fill: '#ffe2a8' }));
      } else {
        g.appendChild(s('circle', { cx: x, cy: y, r: 3, fill: CHALK, opacity: 0.85 }));
        g.appendChild(s('circle', { cx: x, cy: y, r: 9.5, fill: 'none', stroke: AMBER, 'stroke-width': 1.2, class: 'q-pulse' }));
      }
      const label = s('text', { x, y: y + 24, 'text-anchor': 'middle', fill: on ? CHALK : FOG, 'font-size': 11.5, stroke: '#0c1227', 'stroke-width': 3.5, 'paint-order': 'stroke' });
      label.textContent = L(m.title);
      g.appendChild(label);
      if (opts.onStar) {
        g.appendChild(s('circle', { cx: x, cy: y, r: 24, fill: 'transparent' }));
        g.addEventListener('click', () => opts.onStar!(m.id));
      }
      svg.appendChild(g);
    }
  }
  return svg;
}
