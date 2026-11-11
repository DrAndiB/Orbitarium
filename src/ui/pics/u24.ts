// Pictures for the idea card of unit 24. Ids start with 'u24-'. Draw with the helpers in ../picKit.
// Colours as in the Reaction Box: NO₂ brown, N₂O₄ pale (two joined spheres). Red and blue stay reserved for charges.
// 'u24-rates' is a schematic (two exponentials that meet), not a measured curve. The counts in 'u24-k' are the
// Reaction Box's steady states with 40 NO₂ (NO₂ + 2 · N₂O₄ = 40; 34 + 3 at 100 °C, K values calculated) (docs/process/batch-21-25.md), K from kinetics.ts (Keq).
import { AMB, B, CLOUD, FOG, GREY, INK, OK, PUR, WHITE, arrow, ball, cap, line, n1, rect, strong, svg, t } from '../picKit';

const DARK = '#0d1330', BROWN = '#c8742f', PALE = '#e9e4d4';
const no2 = (x: number, y: number, r = 10) => ball(x, y, r, BROWN, 'NO₂', '#ffffff', r * 0.78);
/** N₂O₄ as in the box: two joined pale spheres (the formula goes underneath). */
const n2o4 = (x: number, y: number, r = 10) => ball(x - r * 0.8, y, r, PALE) + ball(x + r * 0.8, y, r, PALE);

// 'u24-rates': the two rates against time.
const X0 = 40, X1 = 300, BASE = 118, TOP = 30, LEVEL = 78, TAU = 0.2;
const jx = (u: number) => X0 + (X1 - X0) * u;
const joinY = (u: number) => LEVEL - (LEVEL - TOP) * Math.exp(-u / TAU);
const splitY = (u: number) => LEVEL + (BASE - LEVEL) * Math.exp(-u / TAU);
const path = (f: (u: number) => number, stroke: string) => {
  const p: string[] = [];
  for (let i = 0; i <= 80; i++) p.push(`${n1(jx(i / 80))} ${n1(f(i / 80))}`);
  return `<path d="M${p.join(' L')}" fill="none" stroke="${stroke}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
};

// 'u24-carpark': 24 parked cars in neutral colours.
const CARS = [CLOUD, AMB, WHITE, OK, GREY, PUR, WHITE, CLOUD, GREY, PUR, CLOUD, WHITE, AMB, GREY, OK, CLOUD, WHITE, GREY, AMB, CLOUD, PUR, WHITE, GREY, OK];
const car = (x: number, y: number, fill: string) => rect(x, y, 17, 10, fill, 3, `stroke="${DARK}" stroke-width="0.8"`);

export const PICS_U24: Record<string, () => string> = {
  // 1. A reaction that runs both ways.
  'u24-both': () => svg(320, 190,
    strong(160, 15, B('two NO₂ meet and join', 'zwei NO₂ treffen sich und verbinden sich'), INK)
    + no2(62, 46) + no2(110, 46) + arrow(76, 46, 84, 46, FOG, 1.6) + arrow(96, 46, 88, 46, FOG, 1.6)
    + arrow(140, 46, 186, 46, BROWN, 2.4)
    + n2o4(236, 46)
    + cap(86, 74, B('brown', 'braun')) + cap(236, 74, B('N₂O₄, colourless', 'N₂O₄, farblos'))
    + line(20, 86, 300, 86, FOG, 0.6, '2 4')
    + strong(160, 104, B('one N₂O₄ falls apart again', 'ein N₂O₄ zerfällt wieder'), INK)
    + no2(70, 134) + no2(102, 134) + arrow(54, 134, 40, 134, FOG, 1.6) + arrow(118, 134, 132, 134, FOG, 1.6)
    + arrow(196, 134, 150, 134, PALE, 2.4)
    + n2o4(236, 134)
    + cap(86, 162, '2 NO₂') + cap(236, 162, 'N₂O₄')
    + cap(160, 182, B('both happen in the same tube, at the same time', 'beides geschieht im selben Röhrchen, gleichzeitig')),
    B('Top: two brown NO2 molecules collide and join into one colourless N2O4. Bottom: one N2O4 falls apart into two NO2 again', 'Oben: Zwei braune NO2-Moleküle stoßen zusammen und verbinden sich zu einem farblosen N2O4. Unten: Ein N2O4 zerfällt wieder in zwei NO2')),

  // 2. One rate falls, the other rises.
  'u24-rates': () => svg(320, 164,
    line(X0, BASE, X1 + 6, BASE, FOG, 1.4) + line(X0, BASE, X0, 20, FOG, 1.4)
    + t(X1 + 6, BASE + 14, B('time →', 'Zeit →'), { fill: FOG, size: 11, anchor: 'end' })
    + t(X0 - 14, 14, B('reactions per second ↑', 'Reaktionen pro Sekunde ↑'), { fill: FOG, size: 11, anchor: 'start' })
    + line(jx(0.62), 96, jx(0.62), 44, FOG, 1, '3 4')
    + path(joinY, BROWN) + path(splitY, PALE)
    + t(jx(0.07), 36, B('joining: slows down', 'Verbinden: wird langsamer'), { fill: BROWN, size: 12, weight: 700, anchor: 'start' })
    + t(jx(0.24), 111, B('falling apart: speeds up', 'Zerfallen: wird schneller'), { fill: PALE, size: 12, weight: 700, anchor: 'start' })
    + t(jx(0.81), 62, B('equally fast', 'gleich schnell'), { fill: AMB, size: 12, weight: 700 })
    + t(X0 + 2, BASE + 14, B('start: only NO₂', 'Start: nur NO₂'), { fill: FOG, size: 11, anchor: 'start' })
    + cap(160, 150, B('one rate falls, the other rises, until they meet', 'eine Geschwindigkeit sinkt, die andere steigt, bis sie sich treffen')),
    B('Two curves against time: the rate of joining starts high and falls, the rate of falling apart starts at zero and rises; they meet and then run on together', 'Zwei Kurven über der Zeit: Die Geschwindigkeit des Verbindens beginnt hoch und sinkt, die des Zerfallens beginnt bei null und steigt; sie treffen sich und laufen dann gemeinsam weiter')),

  // 3. The full car park: constant, and busy.
  'u24-carpark': () => svg(320, 168,
    strong(160, 15, B('always 24 cars in the car park', 'immer 24 Autos auf dem Parkplatz'), INK)
    + `<rect x="62" y="28" width="196" height="84" rx="6" fill="none" stroke="${FOG}" stroke-width="1.4"/>`
    + CARS.map((c, i) => car(72 + (i % 8) * 22.6, 40 + Math.floor(i / 8) * 24, c)).join('')
    + arrow(10, 70, 56, 70, AMB, 2.6) + t(32, 58, B('3 in', '3 rein'), { fill: AMB, size: 12, weight: 700 })
    + arrow(264, 70, 310, 70, AMB, 2.6) + t(288, 58, B('3 out', '3 raus'), { fill: AMB, size: 12, weight: 700 })
    + t(32, 90, B('per', 'pro'), { fill: FOG, size: 11 }) + t(32, 102, B('minute', 'Minute'), { fill: FOG, size: 11 })
    + t(288, 90, B('per', 'pro'), { fill: FOG, size: 11 }) + t(288, 102, B('minute', 'Minute'), { fill: FOG, size: 11 })
    + t(160, 130, B('the number stays the same, the cars do not', 'die Zahl bleibt gleich, die Autos nicht'), { fill: INK, size: 12 })
    + cap(160, 150, B('in the tube: as many pairs form as fall apart', 'im Röhrchen: so viele Paare entstehen wie zerfallen')),
    B('A car park with 24 cars; three cars drive in per minute and three drive out, so the number stays at 24', 'Ein Parkplatz mit 24 Autos; pro Minute fahren drei Autos hinein und drei hinaus, also bleibt die Zahl bei 24')),

  // 4. Constant is not equal: where the balance lies, and K.
  'u24-k': () => {
    const rows: [string, number, number, string][] = [['−20 °C', 2, 19, B('K = 169', 'K = 169')], ['25 °C', 8, 16, B('K = 3.2', 'K = 3,2')], ['100 °C', 34, 3, B('K = 0.036', 'K = 0,036')]];
    const x = 66, s = 3.6;
    return svg(320, 176,
      ball(74, 14, 6, BROWN) + t(84, 18, 'NO₂', { fill: BROWN, size: 12, weight: 700, anchor: 'start' })
      + ball(128, 14, 6, PALE) + ball(137, 14, 6, PALE) + t(148, 18, 'N₂O₄', { fill: PALE, size: 12, weight: 700, anchor: 'start' })
      + t(226, 18, B('start: 40 NO₂', 'Start: 40 NO₂'), { fill: FOG, size: 11 })
      + rows.map(([temp, a, p, k], i) => {
        const y = 34 + i * 32;
        return t(x - 8, y + 14, temp, { anchor: 'end', weight: 600, size: 12 })
          + rect(x, y, a * s, 20, BROWN, 2) + rect(x + a * s, y, p * s, 20, PALE, 2)
          + t(224, y + 14, `${a} + ${p}`, { size: 12 })
          + t(314, y + 14, k, { fill: AMB, size: 12, weight: 700, anchor: 'end' });
      }).join('')
      + t(160, 142, B('large K: mostly pairs · small K: mostly single NO₂', 'großes K: vor allem Paare · kleines K: vor allem einzelne NO₂'), { fill: INK, size: 12 })
      + cap(160, 162, B('constant at every temperature, equal at none', 'bei jeder Temperatur konstant, bei keiner gleich groß')),
      B('Bars for the settled mixture in the Reaction Box filled with 40 NO2: at minus 20 °C about 2 NO2 and 19 N2O4, K 169; at 25 °C about 8 and 16, K 3.2; at 100 °C about 34 and 3, K 0.036', 'Balken für das eingestellte Gemisch in der mit 40 NO2 gefüllten Reaktionsbox: bei minus 20 °C etwa 2 NO2 und 19 N2O4, K 169; bei 25 °C etwa 8 und 16, K 3,2; bei 100 °C etwa 34 und 3, K 0,036'));
  },
};
