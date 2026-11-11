// Pictures for the idea card of unit 21. Ids start with 'u21-'. Draw with the helpers in ../picKit.
// Neutral molecules: nitrogen green, oxygen sand (red and blue stay reserved for charges). Every atom is labelled.
import { AMB, B, FOG, INK, OK, OXY, arrow, ball, cap, line, strong, svg, t } from '../picKit';

const DARK = '#0d1330';
const rad = (deg: number) => (deg * Math.PI) / 180;
const N = (x: number, y: number) => ball(x, y, 8.5, OK, 'N', DARK, 9.5);
const O = (x: number, y: number) => ball(x, y, 7.5, OXY, 'O', DARK, 9);
const bond = (x1: number, y1: number, x2: number, y2: number) => line(x1, y1, x2, y2, FOG, 3);
/** NO: the nitrogen atom points towards `ang` (degrees, 0 = right, 90 = down). */
const no = (x: number, y: number, ang: number) => {
  const dx = 7.5 * Math.cos(rad(ang)), dy = 7.5 * Math.sin(rad(ang));
  return bond(x - dx, y - dy, x + dx, y + dy) + O(x - dx, y - dy) + N(x + dx, y + dy);
};
/** O₃: a bent chain of three oxygen atoms; the open side of the bend points towards `ang`. */
const o3 = (x: number, y: number, ang: number) => {
  const p = (a: number, d: number): [number, number] => [x + d * Math.cos(rad(a)), y + d * Math.sin(rad(a))];
  const [mx, my] = p(ang + 180, 4), [ax, ay] = p(ang - 62, 13), [bx, by] = p(ang + 62, 13);
  return bond(mx, my, ax, ay) + bond(mx, my, bx, by) + O(ax, ay) + O(bx, by) + O(mx, my);
};
/** NO₂: nitrogen in the middle of a bent molecule. */
const no2 = (x: number, y: number) => bond(x, y - 3, x - 13, y + 5) + bond(x, y - 3, x + 13, y + 5) + O(x - 13, y + 5) + O(x + 13, y + 5) + N(x, y - 3);
const o2 = (x: number, y: number) => bond(x - 7, y, x + 7, y) + O(x - 7, y) + O(x + 7, y);
const flash = (x: number, y: number, r = 11) =>
  Array.from({ length: 8 }, (_, i) => line(x + 0.45 * r * Math.cos(rad(i * 45)), y + 0.45 * r * Math.sin(rad(i * 45)), x + r * Math.cos(rad(i * 45)), y + r * Math.sin(rad(i * 45)), AMB, 2)).join('');
const frame = (x: number, y: number, w: number, hgt: number) => `<rect x="${x}" y="${y}" width="${w}" height="${hgt}" rx="6" fill="none" stroke="${FOG}" stroke-width="1.4"/>`;

export const PICS_U21: Record<string, () => string> = {
  // 1. Molecules must meet.
  'u21-meet': () => svg(320, 150,
    frame(14, 8, 292, 104)
    + no(52, 34, 200) + arrow(70, 30, 86, 24, FOG, 1.4) + o3(268, 34, 90) + arrow(250, 40, 236, 50, FOG, 1.4)
    + o3(54, 88, 300) + arrow(72, 84, 88, 78, FOG, 1.4) + no(270, 90, 60) + arrow(254, 84, 240, 76, FOG, 1.4)
    + `<circle cx="160" cy="60" r="36" fill="none" stroke="${AMB}" stroke-width="1.4" stroke-dasharray="4 4"/>`
    + no(134, 60, 0) + o3(192, 60, 118) + arrow(108, 60, 119, 60, AMB) + arrow(222, 60, 211, 60, AMB)
    + strong(128, 34, 'NO') + strong(204, 34, 'O₃')
    + cap(160, 130, B('a reaction can only start where two particles meet', 'eine Reaktion kann nur beginnen, wo sich zwei Teilchen treffen')),
    B('Nitric oxide and ozone molecules flying about in a box; one NO and one O3 are about to collide', 'Stickstoffmonoxid- und Ozonmoleküle fliegen in einer Box umher; ein NO und ein O3 stoßen gleich zusammen')),

  // 2. Gentle collision: a bounce. Hard collision: a reaction.
  'u21-bounce': () => svg(320, 186,
    strong(160, 15, B('gentle collision: a bounce', 'schwacher Stoß: ein Abpraller'), INK)
    + no(52, 48, 0) + o3(106, 48, 118) + arrow(26, 48, 36, 48, FOG, 1.6) + arrow(136, 48, 126, 48, FOG, 1.6)
    + arrow(150, 48, 172, 48, FOG)
    + no(224, 48, 0) + o3(274, 48, 118) + arrow(208, 48, 198, 48, FOG, 1.6) + arrow(294, 48, 304, 48, FOG, 1.6)
    + cap(248, 78, B('unchanged', 'unverändert'))
    + line(20, 90, 300, 90, FOG, 0.6, '2 4')
    + strong(160, 108, B('hard enough: a reaction', 'heftig genug: eine Reaktion'), AMB)
    + no(52, 140, 0) + o3(106, 140, 118) + arrow(8, 140, 36, 140, AMB, 2.6) + arrow(148, 140, 126, 140, AMB, 2.6)
    + flash(77, 140, 7)
    + arrow(160, 140, 184, 140, FOG)
    + no2(222, 140) + o2(280, 140)
    + cap(222, 168, 'NO₂') + cap(280, 168, 'O₂')
    + cap(80, 168, 'NO + O₃'),
    B('Top: NO and O3 collide gently and bounce apart unchanged. Bottom: they collide hard and become NO2 and O2', 'Oben: NO und O3 stoßen schwach zusammen und prallen unverändert ab. Unten: Sie stoßen heftig zusammen und werden zu NO2 und O2')),

  // 3. The right way round.
  'u21-orient': () => svg(320, 186,
    strong(160, 15, B('N hits an end of O₃: a reaction', 'N trifft ein Ende von O₃: eine Reaktion'), OK)
    + no(52, 48, 0) + o3(106, 48, 118) + arrow(8, 48, 36, 48, AMB, 2.6) + arrow(148, 48, 126, 48, AMB, 2.6)
    + arrow(160, 48, 184, 48, FOG) + no2(222, 48) + o2(280, 48)
    + cap(222, 78, 'NO₂') + cap(280, 78, 'O₂')
    + line(20, 90, 300, 90, FOG, 0.6, '2 4')
    + strong(160, 108, B('O first, just as hard: a bounce', 'O voran, genauso heftig: ein Abpraller'), INK)
    + no(52, 140, 180) + o3(106, 140, 118) + arrow(8, 140, 36, 140, AMB, 2.6) + arrow(148, 140, 126, 140, AMB, 2.6)
    + arrow(158, 140, 180, 140, FOG)
    + no(224, 140, 180) + o3(274, 140, 118) + arrow(208, 140, 198, 140, FOG, 1.6) + arrow(294, 140, 304, 140, FOG, 1.6)
    + cap(248, 170, B('unchanged', 'unverändert')),
    B('Top: the nitrogen atom of NO hits an end oxygen of O3 and they react. Bottom: NO arrives oxygen first, equally hard, and the two bounce apart', 'Oben: Das Stickstoffatom des NO trifft ein Endatom des O3, und sie reagieren. Unten: NO kommt mit dem Sauerstoff voran, genauso heftig, und die beiden prallen ab')),

  // 4. The reaction profile: the hump (Ea) and the drop (ΔH).
  'u21-profile': () => svg(320, 196,
    arrow(22, 150, 22, 14, FOG, 1.4) + t(26, 12, B('energy', 'Energie'), { fill: FOG, size: 11.5, anchor: 'start' })
    + arrow(22, 150, 306, 150, FOG, 1.4) + t(302, 164, B('course of the reaction', 'Verlauf der Reaktion'), { fill: FOG, size: 11.5, anchor: 'end' })
    + `<path d="M34 76 H86 C112 76 116 34 140 34 C166 34 172 128 204 128 H262" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`
    + line(86, 76, 300, 76, FOG, 1, '3 4')
    + ball(52, 68, 6.5, AMB)
    + t(60, 94, B('start', 'Anfang'), { size: 12 }) + t(234, 144, B('end', 'Ende'), { size: 12 })
    + arrow(140, 74, 140, 38, AMB, 2.2) + strong(140, 26, B('activation energy', 'Aktivierungsenergie'), AMB)
    + arrow(284, 78, 284, 126, OK, 2.2) + t(278, 100, 'ΔH', { fill: OK, size: 13, weight: 700, anchor: 'end' }) + t(278, 114, B('given out', 'wird frei'), { fill: OK, size: 11.5, anchor: 'end' })
    + cap(160, 182, B('the hump sets the pace · the drop is the energy given out', 'der Berg bestimmt das Tempo · das Gefälle ist die abgegebene Energie')),
    B('A reaction profile: from the start over a hump, the activation energy, down to a lower end; the drop is delta H', 'Ein Energiediagramm: vom Anfang über einen Berg, die Aktivierungsenergie, hinunter zu einem tieferen Ende; das Gefälle ist Delta H')),
};
