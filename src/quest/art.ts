// Pictures for the observatory: the little star and the sky with its constellations.
import { s } from '../ui/dom';
import { L } from '../i18n';
import { CONSTELLATIONS, MISSIONS } from './content';

const CHALK = '#ece6d6', FOG = '#9aa3bf', LINE = '#2e3a69', AMBER = '#ffc15e';

/** Deterministic pseudo-random numbers, so a picture looks the same on every redraw. */
function rng(seed: number) { let x = seed; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); }

// ---------- the little star ----------

export type StarMood = 'curious' | 'happy' | 'thinking';

/** The sidekick: a small five-pointed star with a face. It bobs gently (CSS class q-sidekick). */
export function starPic(size = 72, mood: StarMood = 'curious'): SVGElement {
  const svg = s('svg', { viewBox: '0 0 96 96', width: size, height: size, class: 'q-sidekick', 'aria-hidden': 'true' });
  const id = 'sk' + Math.random().toString(36).slice(2, 7);
  svg.appendChild(s('defs', {}, s('radialGradient', { id }, s('stop', { offset: '0%', 'stop-color': AMBER, 'stop-opacity': '0.55' }), s('stop', { offset: '100%', 'stop-color': AMBER, 'stop-opacity': '0' }))));
  svg.appendChild(s('circle', { cx: 48, cy: 50, r: 46, fill: `url(#${id})` }));
  // five points, rounded: outer radius 34, inner 17, a little plump
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 34 : 17.5, a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(48 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`);
  }
  svg.appendChild(s('polygon', { points: pts.join(' '), fill: '#ffd98a', stroke: '#ffd98a', 'stroke-width': 9, 'stroke-linejoin': 'round' }));
  svg.appendChild(s('polygon', { points: pts.join(' '), fill: 'none', stroke: '#f2b95a', 'stroke-width': 1.2, 'stroke-linejoin': 'round', opacity: 0.6, transform: 'translate(48 52) scale(1.13) translate(-48 -52)' }));
  const ink = '#4a3414';
  const look = mood === 'thinking' ? -2.2 : mood === 'curious' ? -0.8 : 0;
  if (mood === 'happy') {
    svg.appendChild(s('path', { d: 'M38 51 q3.5 -5 7 0 M51 51 q3.5 -5 7 0', fill: 'none', stroke: ink, 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
    svg.appendChild(s('path', { d: 'M41 58 Q48 66 55 58', fill: 'none', stroke: ink, 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
    svg.appendChild(s('circle', { cx: 36, cy: 58, r: 3, fill: '#ff9a7a', opacity: 0.55 }));
    svg.appendChild(s('circle', { cx: 60, cy: 58, r: 3, fill: '#ff9a7a', opacity: 0.55 }));
  } else {
    for (const x of [41.5, 54.5]) {
      svg.appendChild(s('circle', { cx: x, cy: 51, r: 4.2, fill: '#fffaf0' }));
      svg.appendChild(s('circle', { cx: x + (mood === 'thinking' ? 1.4 : 0.6), cy: 51 + look, r: 2.3, fill: ink }));
    }
    if (mood === 'thinking') svg.appendChild(s('path', { d: 'M44 61 h8', stroke: ink, 'stroke-width': 2, 'stroke-linecap': 'round' }));
    else svg.appendChild(s('ellipse', { cx: 48, cy: 61, rx: 2.6, ry: 3, fill: ink }));
  }
  return svg;
}

// ---------- the sky ----------

/** Height of the whole sky: it grows with the lowest star. */
const SKY_H = Math.max(580, ...MISSIONS.map((m) => m.at[1] + 62));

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
    : [0, 0, 360, SKY_H];
  const svg = s('svg', { viewBox: box.join(' '), class: 'constellation', role: 'img', 'aria-label': L({ en: 'The sky over the observatory', de: 'Der Himmel über dem Observatorium' }) });
  const id = 'qglow' + Math.random().toString(36).slice(2, 7);
  svg.appendChild(s('defs', {}, s('radialGradient', { id }, s('stop', { offset: '0%', 'stop-color': AMBER, 'stop-opacity': '0.7' }), s('stop', { offset: '100%', 'stop-color': AMBER, 'stop-opacity': '0' }))));
  const r = rng(11);
  for (let i = 0; i < 120; i++) svg.appendChild(s('circle', { cx: (r() * 360).toFixed(1), cy: (r() * SKY_H).toFixed(1), r: (0.4 + r() * 0.8).toFixed(2), fill: FOG, opacity: (0.1 + r() * 0.28).toFixed(2) }));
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

// ---------- the home sky ----------

/** Anchors for constellations still to come, top to bottom. One taken by a real constellation is skipped, and only
 *  the next two are drawn, so the sky stays about one screen tall and grows as constellations are added. */
const FUTURE: [number, number][] = [[150, 404], [318, 470], [120, 536], [262, 602], [110, 668], [300, 734]];
const HOME_K = 0.45;

/**
 * The whole sky in the manner of the original Orbitarium map: small constellations along a winding path from the
 * top (where a beginner starts) downwards, no frame and no names on the stars. A lit star glows, the next question of each
 * constellation carries a ring, the rest are faint. The clusters at the top are questions not thought of yet.
 */
export function homeSky(lit: Record<string, string>, onStar: (id: string) => void, flicker: Set<string> = new Set()): SVGElement {
  const svg = s('svg', { viewBox: '0 28 400 640', class: 'q-sky', role: 'group', 'aria-label': L({ en: 'The sky over the observatory', de: 'Der Himmel über dem Observatorium' }) });
  const id = 'qhome' + Math.random().toString(36).slice(2, 7);
  svg.appendChild(s('defs', {}, s('radialGradient', { id }, s('stop', { offset: '0%', 'stop-color': AMBER, 'stop-opacity': '0.65' }), s('stop', { offset: '100%', 'stop-color': AMBER, 'stop-opacity': '0' }))));
  const r = rng(7);
  for (let i = 0; i < 90; i++) svg.appendChild(s('circle', { cx: (r() * 400).toFixed(1), cy: (28 + r() * 720).toFixed(1), r: (0.4 + r() * 0.8).toFixed(2), fill: FOG, opacity: (0.12 + r() * 0.2).toFixed(2) }));

  // every constellation shrunk around its anchor
  const drawn = CONSTELLATIONS.map((c) => {
    const mine = MISSIONS.filter((m) => m.constellation === c.id);
    const all = [...c.dark, ...mine.map((m) => m.at)];
    const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const to = (p: [number, number]): [number, number] => [c.home[0] + (p[0] - cx) * HOME_K, c.home[1] + (p[1] - cy) * HOME_K];
    return { c, mine, to, bottom: c.home[1] + (Math.max(...ys) - cy) * HOME_K };
  });
  // faint clusters for what is still to come, drawn like the original's spirals
  const faint = FUTURE.filter((f) => !CONSTELLATIONS.some((c) => Math.hypot(c.home[0] - f[0], c.home[1] - f[1]) < 60)).slice(0, 2).map((f, k) =>
    [0, 1, 2, 3, 4].slice(0, 4 + (k % 2)).map((i): [number, number] => { const a = -2.4 + i * 1.1 + (k % 2 ? 0 : 0.5), rad = 16 + i * 6.5; return [f[0] + rad * Math.cos(a), f[1] + rad * Math.sin(a) * 0.8]; }));

  // the path from one constellation to the next, and on to the faint ones
  const ends = [...drawn.filter((d) => d.mine.length).map((d) => ({ first: d.to(d.mine[0].at), last: d.to(d.mine[d.mine.length - 1].at) })), ...faint.map((f) => ({ first: f[0], last: f[f.length - 1] }))];
  for (let i = 1; i < ends.length; i++) svg.appendChild(s('line', { x1: ends[i - 1].last[0].toFixed(1), y1: ends[i - 1].last[1].toFixed(1), x2: ends[i].first[0].toFixed(1), y2: ends[i].first[1].toFixed(1), stroke: LINE, 'stroke-width': 1, 'stroke-dasharray': '2 5' }));
  for (const f of faint) {
    for (let i = 1; i < f.length; i++) svg.appendChild(s('line', { x1: f[i - 1][0].toFixed(1), y1: f[i - 1][1].toFixed(1), x2: f[i][0].toFixed(1), y2: f[i][1].toFixed(1), stroke: LINE, 'stroke-width': 0.8 }));
    for (const [x, y] of f) svg.appendChild(s('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 1.7, fill: FOG, opacity: 0.4 }));
  }

  const low = Math.max(...faint.flat().map((p) => p[1]), ...drawn.map((d) => d.bottom + 24));
  svg.setAttribute('viewBox', `0 28 400 ${Math.ceil(low + 30 - 28)}`);

  for (const { c, mine, to, bottom } of drawn) {
    const at = (key: string) => to(key.startsWith('dark:') ? c.dark[+key.slice(5)] : mine.find((m) => m.id === key)!.at);
    for (const [a, b] of c.lines) {
      const on = !!lit[a] && !!lit[b];
      const [x1, y1] = at(a), [x2, y2] = at(b);
      svg.appendChild(s('line', { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), stroke: on ? '#c9c3b3' : LINE, 'stroke-width': on ? 0.9 : 0.8, opacity: on ? 0.55 : 1 }));
    }
    for (const d of c.dark) { const [x, y] = to(d); svg.appendChild(s('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 1.6, fill: FOG, opacity: 0.4 })); }
    const done = mine.filter((m) => lit[m.id]).length;
    const text = `${L(c.name)} · ${done}/${mine.length}`;
    const tw = text.length * 6.1;
    const label = s('text', { x: Math.min(394 - tw / 2, Math.max(6 + tw / 2, c.home[0])).toFixed(1), y: (bottom + 24).toFixed(1), 'text-anchor': 'middle', fill: FOG, 'font-size': 11.5 });
    label.textContent = text;
    svg.appendChild(label);
    const next = mine.find((m) => !lit[m.id])?.id;
    for (const m of mine) {
      const [x, y] = to(m.at), on = !!lit[m.id];
      const g = s('g', { class: 'q-star tap', tabindex: 0, role: 'button', 'aria-label': `${L(c.name)}: ${L(m.title)}` });
      if (on && flicker.has(m.id)) {   // a star that has begun to fade: smaller, and its glow comes and goes
        g.appendChild(s('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 11, fill: `url(#${id})`, class: 'q-flicker' }));
        g.appendChild(s('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 2.7, fill: '#d9bd8a' }));
      } else if (on) {
        g.appendChild(s('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 15, fill: `url(#${id})` }));
        g.appendChild(s('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 3.6, fill: '#ffe2a8' }));
      } else {
        g.appendChild(s('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: m.id === next ? 2.8 : 1.9, fill: m.id === next ? CHALK : FOG, opacity: m.id === next ? 0.9 : 0.5 }));
        if (m.id === next) g.appendChild(s('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 8.5, fill: 'none', stroke: AMBER, 'stroke-width': 1.2, class: 'q-pulse' }));
      }
      g.appendChild(s('circle', { class: 'halo', cx: x.toFixed(1), cy: y.toFixed(1), r: 13, fill: 'transparent' }));
      g.addEventListener('click', () => onStar(m.id));
      g.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k === 'Enter' || k === ' ') { e.preventDefault(); onStar(m.id); } });
      svg.appendChild(g);
    }
  }
  return svg;
}

