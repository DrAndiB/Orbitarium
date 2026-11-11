// Pictures for the idea card of unit 22. Ids start with 'u22-'. Draw with the helpers in ../picKit.
// The curve is a schematic spread of energies (a peak with a long tail, E^1.5 · e^(−E/kT), so that the peak sits clear
// of the axis; the real Maxwell–Boltzmann curve peaks further left). The temperatures in 'u22-heat' are 25 °C and
// 125 °C (ratio 1 : 1.34), and the shaded tails there differ by a factor of about 2.7, as the numbers in the text do.
// Red and blue are reserved for charges, so the cooler curve is lilac and the warmer one amber.
import { AMB, B, CLOUD, FOG, INK, arrow, cap, line, n1, rect, strong, svg, t } from '../picKit';

const X0 = 34, X1 = 300, BASE = 112, XMAX = 9;
const px = (e: number) => X0 + ((X1 - X0) * e) / XMAX;
/** Height of the spread at energy e (in units of kT at the cooler temperature) for a temperature `tau` times as high. */
const f = (e: number, tau: number) => (Math.pow(e / tau, 1.5) * Math.exp(-e / tau)) / tau;
const PEAK = f(1.5, 1), H = 62, EA = 5.5;
const py = (e: number, tau: number) => BASE - (H * f(e, tau)) / PEAK;
const pts = (tau: number, from = 0, to = XMAX) => {
  const out: string[] = [];
  for (let i = 0; i <= 90; i++) { const e = from + ((to - from) * i) / 90; out.push(`${n1(px(e))} ${n1(py(e, tau))}`); }
  return out;
};
const curve = (tau: number, stroke: string, w = 2.4) => `<path d="M${pts(tau).join(' L')}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const tail = (tau: number, fill: string, op = 0.55) => `<path d="M${n1(px(EA))} ${BASE} L${pts(tau, EA).join(' L')} L${n1(px(XMAX))} ${BASE} Z" fill="${fill}" opacity="${op}"/>`;
const axes = () => line(X0, BASE, X1 + 6, BASE, FOG, 1.4) + line(X0, BASE, X0, 22, FOG, 1.4)
  + t(X1 + 6, BASE + 14, B('energy →', 'Energie →'), { fill: FOG, size: 11, anchor: 'end' })
  + `<text x="${X0 - 9}" y="${BASE - 6}" fill="${FOG}" font-size="11" font-family="inherit" transform="rotate(-90 ${X0 - 9} ${BASE - 6})">${B('how many →', 'wie viele →')}</text>`;
const barrier = (label: string, top = 24) => line(px(EA), BASE, px(EA), top, INK, 1.6, '4 3') + t(px(EA), top - 5, label, { size: 11.5, weight: 700 });
const amb = (x: number, y: number, s: string) => t(x, y, s, { fill: AMB, size: 11.5, weight: 700 });

export const PICS_U22: Record<string, () => string> = {
  'u22-spread': () => svg(320, 150,
    axes() + curve(1, CLOUD)
    + t(X0 + 2, BASE + 14, B('← a few slow', '← einige langsam'), { fill: FOG, size: 11, anchor: 'start' })
    + strong(px(2.6), 40, B('most: in the middle', 'die meisten: mittel'))
    + amb(px(6.9), 70, B('a few very fast', 'einige sehr schnell')) + arrow(px(6.9), 75, px(6.5), 100, AMB, 1.3)
    + cap(160, 144, B('one temperature, many different energies', 'eine Temperatur, viele verschiedene Energien')),
    B('A curve of how many particles have which energy: a peak in the middle and a long tail towards high energies', 'Eine Kurve, wie viele Teilchen welche Energie haben: ein Gipfel in der Mitte und ein langer Ausläufer zu hohen Energien')),

  'u22-tail': () => svg(320, 150,
    axes() + tail(1, AMB, 0.75) + curve(1, CLOUD) + barrier(B('barrier Ea', 'Barriere Ea'))
    + t(px(2.1), 30, B('not enough energy:', 'zu wenig Energie:'), { fill: FOG, size: 11.5 }) + t(px(2.1), 43, B('they bounce apart', 'sie prallen ab'), { fill: FOG, size: 11.5 })
    + amb(px(7.6), 56, B('enough energy:', 'genug Energie:')) + amb(px(7.6), 69, B('they can react', 'Reaktion möglich'))
    + arrow(px(7.2), 74, px(6.3), 102, AMB, 1.3)
    + cap(160, 144, B('only the tail beyond the barrier counts', 'nur der Ausläufer jenseits der Barriere zählt')),
    B('The same curve with a vertical line for the activation energy; only the small shaded tail to its right has enough energy', 'Dieselbe Kurve mit einer senkrechten Linie für die Aktivierungsenergie; nur der kleine getönte Ausläufer rechts davon hat genug Energie')),

  'u22-heat': () => svg(320, 162,
    axes() + tail(1.335, AMB, 0.5) + tail(1, CLOUD, 0.9) + curve(1, CLOUD) + curve(1.335, AMB) + barrier(B('barrier: unchanged', 'Barriere: unverändert'))
    + t(px(1.5), 43, '25 °C', { fill: CLOUD, size: 12, weight: 700 }) + t(px(3.55), 64, '125 °C', { fill: AMB, size: 12, weight: 700, anchor: 'start' })
    + amb(px(7.5), 50, B('tail: almost', 'Ausläufer: fast')) + amb(px(7.5), 63, B('3 times as big', '3-mal so groß'))
    + arrow(px(7.4), 68, px(6.6), 96, AMB, 1.3)
    + cap(160, 144, B('the peak shifts a little, the tail grows a lot', 'der Gipfel verschiebt sich wenig, der Ausläufer wächst stark')),
    B('Two curves, at 25 °C and at 125 °C: the warmer one is flatter and reaches further right, and its tail beyond the unchanged barrier is almost three times as big', 'Zwei Kurven, bei 25 °C und bei 125 °C: Die wärmere ist flacher und reicht weiter nach rechts, und ihr Ausläufer jenseits der unveränderten Barriere ist fast dreimal so groß')),

  'u22-barrier': () => {
    const x = 100, w = 150, max = 3, rows: [string, number, string][] = [['10 kJ/mol', 1.14, B('1.1 times', '1,1-mal')], ['50 kJ/mol', 1.92, B('1.9 times', '1,9-mal')], ['75 kJ/mol', 2.67, B('2.7 times', '2,7-mal')]];
    return svg(320, 150,
      t(160, 16, B('10 degrees warmer (25 → 35 °C): how much faster?', '10 Grad wärmer (25 → 35 °C): wie viel schneller?'), { size: 12, weight: 700 })
      + t(x - 8, 36, B('barrier', 'Barriere'), { fill: FOG, size: 11, anchor: 'end' })
      + line(x + (w * 2) / max, 40, x + (w * 2) / max, 122, INK, 1.2, '3 3') + t(x + (w * 2) / max, 36, B('twice', 'doppelt'), { fill: INK, size: 11 })
      + rows.map(([lab, v, txt], i) => t(x - 8, 58 + i * 26, lab, { anchor: 'end', weight: 600, size: 12 }) + rect(x, 47 + i * 26, (w * v) / max, 15, i === 1 ? AMB : CLOUD)
        + t(x + w - 4, 59 + i * 26, txt, { anchor: 'start', size: 12 })).join('')
      + cap(160, 140, B('the higher the barrier, the more ten degrees matter', 'je höher die Barriere, desto mehr machen zehn Grad aus')),
      B('Bars: from 25 to 35 °C the rate grows 1.1 times for a barrier of 10 kJ/mol, 1.9 times for 50 and 2.7 times for 75', 'Balken: Von 25 auf 35 °C wächst die Geschwindigkeit bei einer Barriere von 10 kJ/mol auf das 1,1-Fache, bei 50 auf das 1,9-Fache und bei 75 auf das 2,7-Fache'));
  },
};
