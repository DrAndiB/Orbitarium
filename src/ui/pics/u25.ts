// Pictures for the idea card of unit 25. Ids start with 'u25-'. Draw with the helpers in ../picKit.
// NO₂ is brown and N₂O₄ pale, as in the Reaction Box (red and blue stay reserved for charges); both are named in
// every picture. 'u25-add' uses the box's own numbers at 25 °C (about 8 NO₂ + 16 N₂O₄; 10 NO₂ added: 18 + 16; settled
// again: about 10 + 20): joining goes with the square of the NO₂ count (5 times as fast with 18 as with 8), falling apart
// with the number of pairs (16 : 16 : 20, so 1.3 times at the end); the bars are drawn 64 : 324 and 83 : 83. 'u25-squeeze' shows the box's own counts at 25 °C
// (8 + 16 in the full box, about 6 + 17 in half the volume).
import { AMB, B, CLOUD, FOG, INK, arrow, ball, cap, line, rect, strong, svg, t } from '../picKit';

const BROWN = '#c8742f', PALE = '#e9e4d4';
const no2 = (x: number, y: number, r = 6) => ball(x, y, r, BROWN);
/** N₂O₄: two pale spheres joined, lying along `ang` (degrees). */
const n2o4 = (x: number, y: number, ang = 0, r = 6) => {
  const dx = r * 0.8 * Math.cos((ang * Math.PI) / 180), dy = r * 0.8 * Math.sin((ang * Math.PI) / 180);
  return ball(x - dx, y - dy, r, PALE) + ball(x + dx, y + dy, r, PALE);
};
const frame = (x: number, y: number, w: number, hgt: number) => `<rect x="${x}" y="${y}" width="${w}" height="${hgt}" rx="5" fill="none" stroke="${FOG}" stroke-width="1.4"/>`;
const small = (x: number, y: number, s: string, fill = FOG, anchor = 'middle') => t(x, y, s, { fill, size: 11, anchor });

export const PICS_U25: Record<string, () => string> = {
  // 1. An equilibrium is two rates in balance.
  'u25-balance': () => svg(320, 150,
    no2(52, 52, 9) + no2(76, 62, 9) + strong(64, 92, '2 NO₂', BROWN) + small(64, 106, B('brown', 'braun'))
    + n2o4(256, 56, 20, 10) + strong(256, 92, 'N₂O₄', PALE) + small(256, 106, B('colourless pair', 'farbloses Paar'))
    + arrow(104, 46, 216, 46, AMB, 2.6) + t(160, 37, B('joining', 'verbinden'), { fill: AMB, size: 12, weight: 700 })
    + arrow(216, 68, 104, 68, CLOUD, 2.6) + t(160, 84, B('falling apart', 'zerfallen'), { fill: CLOUD, size: 12, weight: 700 })
    + cap(160, 130, B('equally many per second each way: the amounts stay', 'pro Sekunde gleich viele in jede Richtung: Die Mengen bleiben')),
    B('Two brown NO2 molecules and one pale N2O4 pair with two arrows of equal length between them: joining and falling apart run equally fast', 'Zwei braune NO2-Moleküle und ein blasses N2O4-Paar mit zwei gleich langen Pfeilen dazwischen: Verbinden und Zerfallen laufen gleich schnell')),

  // 2. More NO₂: joining runs ahead until falling apart has caught up.
  'u25-add': () => {
    const x = 118, k = 0.55, rowH = 46;
    const rows: [string, string, number, number][] = [
      [B('before', 'vorher'), '8 NO₂ · 16 N₂O₄', 64, 64],
      [B('10 NO₂ added', '10 NO₂ dazu'), '18 NO₂ · 16 N₂O₄', 324, 64],
      [B('settled again', 'neu eingestellt'), '10 NO₂ · 20 N₂O₄', 83, 83],
    ];
    return svg(320, 196,
      rect(x, 6, 12, 9, AMB) + small(x + 17, 14, B('joining', 'verbinden'), AMB, 'start')
      + rect(x + 92, 6, 12, 9, CLOUD) + small(x + 109, 14, B('falling apart', 'zerfallen'), CLOUD, 'start')
      + small(x - 8, 14, B('per second:', 'pro Sekunde:'), FOG, 'end')
      + rows.map(([lab, counts, join, split], i) => {
        const y = 26 + i * rowH;
        return t(x - 8, y + 13, lab, { anchor: 'end', size: 12, weight: 700 }) + small(x - 8, y + 27, counts, FOG, 'end')
          + rect(x, y, join * k, 13, AMB) + rect(x, y + 17, split * k, 13, CLOUD)
          + (i === 1 ? small(x + join * k - 6, y + 10.5, B('5 times', '5-mal'), '#0d1330', 'end') : '')
          + (i === 2 ? small(x + join * k + 8, y + 19, B('equal again', 'wieder gleich'), INK, 'start') : '');
      }).join('')
      + line(x, 22, x, 26 + 3 * rowH - 12, FOG, 1)
      + cap(160, 172, B('more pairs than before, and still a little more NO₂', 'mehr Paare als vorher und immer noch etwas mehr NO₂')),
      B('Bars for the two rates at three moments: equal before; joining five times as fast just after NO2 was added; equal again, and both a little higher, once the mixture has settled', 'Balken für die beiden Geschwindigkeiten zu drei Zeitpunkten: vorher gleich; das Verbinden fünfmal so schnell direkt nach der Zugabe von NO2; wieder gleich und beide etwas höher, sobald sich das Gemisch neu eingestellt hat'));
  },

  // 3. Squeezing: two NO₂ meet more often, a pair falls apart by itself. The box of 25 °C: 8 NO₂ + 16 N₂O₄ in the full
  // volume, about 6 + 17 in half of it (40 NO₂ at the start: 8 + 2 · 16 = 40, 6 + 2 · 17 = 40).
  'u25-squeeze': () => {
    const fill = (n: number, p: number, x0: number, y0: number, cols: number, rows: number, pw: number, ph: number) => {
      // n NO₂ and p pairs on a jittered grid of cols × rows slots; the slots are taken in a fixed scattered order
      const slots = cols * rows, step = 7 % slots === 0 ? 5 : 7;
      let out = '';
      for (let i = 0; i < n + p; i++) {
        const k = (i * step + 3) % slots, cx = x0 + (k % cols) * pw + pw / 2 + (((i * 5) % 3 - 1) * 0.5), cy = y0 + Math.floor(k / cols) * ph + ph / 2;
        out += i < n ? no2(cx, cy, 4) : n2o4(cx, cy, [0, 20, -20][i % 3], 4);
      }
      return out;
    };
    return svg(320, 196,
      frame(16, 22, 124, 104) + fill(8, 16, 18, 24, 8, 8, 15.2, 12.5)
      + small(78, 16, B('full volume · 25 °C', 'ganzes Volumen · 25 °C'), INK)
      + small(78, 142, '8 NO₂ · 16 N₂O₄')
      + arrow(148, 100, 172, 100, FOG, 1.8)
      + rect(180, 22, 124, 52, '#2a3050', 5) + line(242, 26, 242, 62, FOG, 2) + arrow(242, 50, 242, 70, FOG, 2)
      + frame(180, 22, 124, 104) + line(180, 74, 304, 74, INK, 2.4)
      + fill(6, 17, 182, 76, 8, 4, 15.2, 12.5)
      + small(242, 16, B('half the volume · 25 °C', 'halbes Volumen · 25 °C'), INK)
      + small(242, 142, '6 NO₂ · 17 N₂O₄')
      + cap(160, 166, B('closer together, two NO₂ meet more often: pairs gain', 'dichter beisammen treffen sich zwei NO₂ öfter: Paare gewinnen')),
      B('Left: a full box with 8 brown NO2 and 16 pale N2O4. Right: the same gas in half the volume, settled again with 6 NO2 and 17 N2O4', 'Links: eine ganze Box mit 8 braunen NO2 und 16 blassen N2O4. Rechts: dasselbe Gas im halben Volumen, neu eingestellt mit 6 NO2 und 17 N2O4'));
  },

  // 4. Heating helps the uphill direction more.
  'u25-heat': () => svg(320, 196,
    arrow(22, 150, 22, 14, FOG, 1.4) + small(27, 14, B('energy', 'Energie'), FOG, 'start')
    + `<path d="M40 52 H104 C150 52 162 122 208 122 H282" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`
    + line(104, 52, 300, 52, FOG, 1, '3 4')
    + no2(58, 38, 7) + no2(76, 38, 7) + strong(68, 72, '2 NO₂', BROWN)
    + n2o4(246, 108, 0, 7) + strong(246, 140, 'N₂O₄', PALE)
    + arrow(130, 60, 176, 110, AMB, 2.2) + t(108, 96, B('joining:', 'verbinden:'), { fill: AMB, size: 11.5, weight: 700 }) + t(108, 109, B('almost no barrier', 'fast keine Barriere'), { fill: AMB, size: 11.5, weight: 700 })
    + arrow(292, 120, 292, 56, CLOUD, 2.4) + t(286, 80, B('falling apart:', 'zerfallen:'), { fill: CLOUD, size: 11.5, weight: 700, anchor: 'end' }) + t(286, 93, B('55 kJ/mol uphill', '55 kJ/mol bergauf'), { fill: CLOUD, size: 11.5, weight: 700, anchor: 'end' })
    + rect(60, 158, 22, 12, PALE, 3) + small(88, 168, B('cold: pale', 'kalt: blass'), INK, 'start')
    + rect(190, 158, 22, 12, BROWN, 3) + small(218, 168, B('hot: brown', 'heiß: braun'), INK, 'start')
    + cap(160, 188, B('heating helps the uphill direction more', 'Erwärmen hilft der Richtung bergauf mehr')),
    B('An energy diagram: two NO2 at the top left, N2O4 lower on the right. Joining runs downhill with almost no barrier; falling apart leads 55 kJ/mol uphill. A cold tube is pale, a hot tube brown', 'Ein Energiediagramm: zwei NO2 oben links, N2O4 tiefer rechts. Das Verbinden läuft fast ohne Barriere bergab; das Zerfallen führt 55 kJ/mol bergauf. Ein kaltes Rohr ist blass, ein heißes braun')),
};
