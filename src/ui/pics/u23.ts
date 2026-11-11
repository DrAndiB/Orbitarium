// Pictures for the idea card of unit 23. Ids start with 'u23-'. Draw with the helpers in ../picKit.
// Red and blue are reserved for charges: the route without a catalyst is drawn in the ink colour, the catalyst and
// its route in amber, ΔH in green. The humps in 'u23-share' are drawn to scale (75, 56, 49 and 8 kJ/mol); the shares
// are e^(−Ea/RT) at 25 °C from kinetics.ts.
import { AMB, B, FOG, GREY, INK, OK, OXY, arrow, ball, cap, line, n1, strong, svg, t } from '../picKit';

const DARK = '#0d1330';
const walker = (x: number, y: number, fill: string) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="3.2" fill="${fill}" stroke="${DARK}" stroke-width="0.8"/>`;
/** A small hump whose height shows a barrier of `ea` kJ/mol (75 kJ/mol = 20 px). */
const hump = (x: number, base: number, ea: number, stroke: string) => {
  const top = base - (20 * ea) / 75;
  return line(x, base, x + 40, base, FOG, 1) + `<path d="M${x + 2} ${base} C${x + 12} ${base} ${x + 12} ${n1(top)} ${x + 20} ${n1(top)} C${x + 28} ${n1(top)} ${x + 28} ${base} ${x + 38} ${base}" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>`;
};

export const PICS_U23: Record<string, () => string> = {
  // 1. The mountain pass: nobody is pushed harder, a lower way is opened.
  'u23-pass': () => svg(320, 176,
    `<path d="M8 124 L52 92 L84 70 L112 44 L134 24 L158 52 L178 76 L196 90 L212 92 L232 78 L258 56 L284 80 L312 108 L312 124 Z" fill="#232a4d" stroke="${FOG}" stroke-width="1.6" stroke-linejoin="round"/>`
    + line(150, 140, 136, 30, INK, 1.6, '2 5') + line(162, 140, 203, 95, AMB, 2.2, '2 5')
    + walker(147, 116, INK) + walker(143, 84, INK) + walker(137, 38, INK)
    + walker(168, 133, AMB) + walker(175, 126, AMB) + walker(181, 119, AMB) + walker(188, 112, AMB) + walker(194, 105, AMB) + walker(200, 98, AMB) + walker(206, 86, AMB) + walker(214, 84, AMB)
    + ball(156, 146, 5, GREY)
    + t(156, 164, B('everyone starts here', 'hier starten alle'), { fill: FOG, size: 11.5 })
    + t(60, 16, B('over the summit:', 'über den Gipfel:'), { size: 12, weight: 700 }) + t(60, 30, B('few make it', 'wenige schaffen es'), { size: 11.5 })
    + t(250, 26, B('over the pass:', 'über den Pass:'), { fill: AMB, size: 12, weight: 700 }) + t(250, 40, B('many make it', 'viele schaffen es'), { fill: AMB, size: 12 })
    + cap(160, 180, B('the walkers are no stronger: the way across is lower', 'die Wanderer sind nicht stärker: Der Weg hinüber ist niedriger')),
    B('A mountain ridge seen from the front: a steep route over the summit that only a few walkers manage, and a much lower pass beside it that many walkers cross', 'Ein Bergkamm von vorn: ein steiler Weg über den Gipfel, den nur wenige Wanderer schaffen, und daneben ein viel niedrigerer Pass, über den viele Wanderer kommen')),

  // 2. Same start, same end: only the hump differs.
  'u23-same': () => svg(320, 196,
    arrow(22, 150, 22, 14, FOG, 1.4) + t(26, 12, B('energy', 'Energie'), { fill: FOG, size: 11.5, anchor: 'start' })
    + arrow(22, 150, 306, 150, FOG, 1.4) + t(302, 164, B('course of the reaction', 'Verlauf der Reaktion'), { fill: FOG, size: 11.5, anchor: 'end' })
    + line(86, 76, 300, 76, FOG, 1, '3 4')
    + `<path d="M34 76 H86 C112 76 116 32 140 32 C166 32 172 128 204 128 H262" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`
    + `<path d="M86 76 C110 76 120 56 140 56 C162 56 172 128 204 128" fill="none" stroke="${AMB}" stroke-width="2.6" stroke-linecap="round"/>`
    + t(60, 94, B('start', 'Anfang'), { size: 12 }) + t(234, 144, B('end', 'Ende'), { size: 12 })
    + strong(140, 22, B('without catalyst', 'ohne Katalysator'))
    + t(206, 50, B('with catalyst', 'mit Katalysator'), { fill: AMB, size: 13, weight: 700, anchor: 'start' }) + line(202, 47, 164, 58, AMB, 1.2)
    + arrow(284, 78, 284, 126, OK, 2.2) + t(278, 100, 'ΔH', { fill: OK, size: 13, weight: 700, anchor: 'end' }) + t(278, 114, B('the same', 'gleich'), { fill: OK, size: 11.5, anchor: 'end' })
    + cap(160, 182, B('only the hump changes · start, end and ΔH stay', 'nur der Berg ändert sich · Anfang, Ende und ΔH bleiben')),
    B('A reaction profile with two routes from the same start to the same end: a high hump without catalyst and a lower hump with catalyst; the drop delta H is the same for both', 'Ein Energiediagramm mit zwei Wegen vom selben Anfang zum selben Ende: ein hoher Berg ohne Katalysator und ein niedrigerer mit Katalysator; das Gefälle Delta H ist bei beiden gleich')),

  // 3. A lower hump lets vastly more collisions succeed.
  'u23-share': () => {
    const rows: [string, number, string, boolean][] = [
      [B('no catalyst', 'ohne Katalysator'), 75, B('1 in 14 trillion', '1 von 14 Billionen'), false],
      [B('iodide ions', 'Iodid-Ionen'), 56, B('1 in 6.5 billion', '1 von 6,5 Milliarden'), true],
      [B('platinum', 'Platin'), 49, B('1 in 380 million', '1 von 380 Millionen'), true],
      [B('catalase', 'Katalase'), 8, B('1 in 25', '1 von 25'), true],
    ];
    return svg(320, 178,
      t(160, 15, B('hydrogen peroxide at 25 °C: collisions with enough energy', 'Wasserstoffperoxid bei 25 °C: Stöße mit genug Energie'), { size: 12, weight: 700 })
      + rows.map(([name, ea, share, cat], i) => {
        const y = 52 + i * 32;
        return hump(12, y, ea, cat ? AMB : INK)
          + t(62, y - 10, name, { size: 12.5, weight: 700, anchor: 'start' })
          + t(62, y + 3, B(`${ea === 8 ? 'about ' : ''}${ea} kJ/mol`, `${ea === 8 ? 'etwa ' : ''}${ea} kJ/mol`), { fill: FOG, size: 11.5, anchor: 'start' })
          + `<text x="310" y="${n1(y - 3)}" fill="${cat ? AMB : INK}" font-size="13" font-weight="700" text-anchor="end" font-family="inherit">${share}</text>`;
      }).join('')
      + cap(160, 172, B('the lower the hump, the more collisions get over it', 'je niedriger der Berg, desto mehr Stöße kommen darüber')),
      B('Four rows for hydrogen peroxide at 25 °C: without catalyst, 75 kJ/mol, 1 collision in 14 trillion has enough energy; with iodide, 56, 1 in 6.5 billion; on platinum, 49, 1 in 380 million; with catalase, about 8, 1 in 25', 'Vier Zeilen für Wasserstoffperoxid bei 25 °C: ohne Katalysator, 75 kJ/mol, 1 von 14 Billionen Stößen hat genug Energie; mit Iodid, 56, 1 von 6,5 Milliarden; an Platin, 49, 1 von 380 Millionen; mit Katalase, etwa 8, 1 von 25'));
  },

  // 4. The catalyst takes part, comes out unchanged and works again and again.
  'u23-cycle': () => svg(320, 180,
    `<path d="M146 40 A40 40 0 0 0 146 112" fill="none" stroke="${FOG}" stroke-width="2"/>` + arrow(143.2, 110.9, 146, 112, FOG, 2)
    + `<path d="M174 112 A40 40 0 0 0 174 40" fill="none" stroke="${FOG}" stroke-width="2"/>` + arrow(176.8, 41.1, 174, 40, FOG, 2)
    + ball(160, 36, 12, AMB, B('cat', 'Kat'), DARK, 10)
    + ball(160, 116, 12, AMB, B('cat', 'Kat'), DARK, 10) + line(171, 108, 183, 100, FOG, 2.4) + ball(176, 105, 5.5, OXY) + ball(185, 98, 5.5, OXY)
    + t(160, 73, B('again and', 'immer'), { fill: FOG, size: 11.5 }) + t(160, 87, B('again', 'wieder'), { fill: FOG, size: 11.5 })
    + strong(160, 14, B('catalyst, free', 'Katalysator, frei'), AMB)
    + t(160, 144, B('holds a molecule for a moment', 'hält kurz ein Molekül fest'), { fill: FOG, size: 11.5 })
    + arrow(58, 62, 112, 70, INK, 2) + strong(46, 50, 'H₂O₂') + t(46, 80, B('goes in', 'kommt dazu'), { fill: FOG, size: 11 })
    + arrow(208, 76, 262, 68, OK, 2) + strong(268, 54, 'H₂O + O₂', OK) + t(268, 86, B('come out', 'kommen heraus'), { fill: OK, size: 11 })
    + cap(160, 166, B('the catalyst takes part and comes out unchanged', 'der Katalysator macht mit und kommt unverändert heraus')),
    B('A cycle: the free catalyst takes up a hydrogen peroxide molecule, holds it for a moment, releases water and oxygen and is free again, round and round', 'Ein Kreislauf: Der freie Katalysator nimmt ein Wasserstoffperoxid-Molekül auf, hält es kurz fest, gibt Wasser und Sauerstoff ab und ist wieder frei, immer wieder')),
};
