// The pictures of the "idea" cards for all units except unit 8 (those are in pictures.ts). Small inline SVGs built
// from a few helpers. Colours as everywhere in the app: red = negative / δ−, blue = positive / δ+.
import { L } from '../i18n';

const RED = '#ff6b6b', BLUE = '#5aa9ff', CLOUD = '#9aa3d6', INK = '#ece6d6', FOG = '#aab1cc', AMB = '#ffc15e', OK = '#7bd389',
  PUR = '#b48cff', GREY = '#7a8198', WHITE = '#f3f0e8', OXY = '#d2bfa6', EL = '#ff8f8f';
const B = (en: string, de: string) => L({ en, de });
const n1 = (v: number) => v.toFixed(1);

const svg = (w: number, hgt: number, body: string, label: string) => {
  // a caption that wrapped onto a second line may reach below the planned height
  const lowest = Math.max(hgt, ...[...body.matchAll(/<text x="[\d.]+" y="([\d.]+)"/g)].map((m) => +m[1] + 6));
  return `<svg viewBox="0 0 ${w} ${n1(lowest)}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block">${body}</svg>`;
};
type TO = { fill?: string; size?: number; anchor?: string; weight?: number };
/** Text that shrinks to stay inside the 320-wide picture (all pictures here are 320 wide). */
const t = (x: number, y: number, s: string, o: TO = {}) => {
  const anchor = o.anchor ?? 'middle';
  const avail = anchor === 'middle' ? 2 * Math.min(x, 320 - x) - 6 : anchor === 'start' ? 316 - x : x - 4;
  const want = o.size ?? 12.5, per = (o.weight ?? 400) >= 600 ? 0.62 : 0.55;
  const size = Math.max(8.5, Math.min(want, avail / (per * Math.max(1, s.length))));
  return `<text x="${n1(x)}" y="${n1(y)}" fill="${o.fill ?? INK}" font-size="${n1(size)}" font-weight="${o.weight ?? 400}" text-anchor="${anchor}" font-family="inherit">${s}</text>`;
};
/** A caption; one that would have to shrink below 10.5 px breaks into two lines at the space nearest its middle. */
const cap = (x: number, y: number, s: string) => {
  const avail = 2 * Math.min(x, 320 - x) - 6;
  if (avail / (0.55 * s.length) >= 10.5 || !s.includes(' ')) return t(x, y, s, { fill: FOG, size: 12 });
  let cut = -1;
  for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (cut < 0 || Math.abs(i - s.length / 2) < Math.abs(cut - s.length / 2))) cut = i;
  return t(x, y, s.slice(0, cut), { fill: FOG, size: 12 }) + t(x, y + 13, s.slice(cut + 1), { fill: FOG, size: 12 });
};
const strong = (x: number, y: number, s: string, fill = INK) => t(x, y, s, { fill, size: 13, weight: 700 });
const line = (x1: number, y1: number, x2: number, y2: number, stroke = INK, w = 2, dash = '') =>
  `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const arrow = (x1: number, y1: number, x2: number, y2: number, stroke = INK, w = 2.2) => {
  const a = Math.atan2(y2 - y1, x2 - x1), hl = 7;
  const p = (da: number) => `${n1(x2 - hl * Math.cos(a + da))} ${n1(y2 - hl * Math.sin(a + da))}`;
  return line(x1, y1, x2, y2, stroke, w) + `<path d="M${p(0.5)} L${n1(x2)} ${n1(y2)} L${p(-0.5)}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
};
const ball = (x: number, y: number, r: number, fill: string, label = '', lf = '#ffffff', ls = 0) =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${fill}" stroke="#0d1330" stroke-width="1"/>` + (label ? t(x, y + (ls || r * 0.9) * 0.36, label, { fill: lf, size: ls || Math.min(13, r * 0.9), weight: 700 }) : '');
const ring = (x: number, y: number, r: number, stroke = FOG, w = 1.2, dash = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="none" stroke="${stroke}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const rect = (x: number, y: number, w: number, hgt: number, fill: string, rx = 3, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(0, w))}" height="${n1(hgt)}" rx="${rx}" fill="${fill}" ${extra}/>`;
const ion = (x: number, y: number, r: number, plus: boolean, label = '') => ball(x, y, r, plus ? BLUE : RED, label || (plus ? '+' : '−'), '#ffffff', Math.min(13, r * 1.1));
const dots = (x: number, y: number, k: number, r: number, fill = EL, phase = 0) =>
  Array.from({ length: k }, (_, i) => { const a = phase + (i * 2 * Math.PI) / k; return `<circle cx="${n1(x + r * Math.cos(a))}" cy="${n1(y + r * Math.sin(a))}" r="2.6" fill="${fill}"/>`; }).join('');
/** An atom as shells: a nucleus with its label and one ring per shell with its electrons. */
const shells = (x: number, y: number, counts: number[], nuc: string, r0 = 15, dr = 10, nfill = BLUE) =>
  counts.map((k, i) => ring(x, y, r0 + i * dr) + dots(x, y, k, r0 + i * dr, EL, 0.4 + i)).join('') + ball(x, y, 9, nfill, nuc, '#ffffff', 9);
/** A water molecule: oxygen with two hydrogens on the side `ang` points to (degrees, 0 = right, 90 = down). */
const water = (x: number, y: number, ang: number, s = 1) => {
  const h1 = ((ang - 52) * Math.PI) / 180, h2 = ((ang + 52) * Math.PI) / 180, d = 10 * s;
  return ball(x + d * Math.cos(h1), y + d * Math.sin(h1), 4.6 * s, WHITE) + ball(x + d * Math.cos(h2), y + d * Math.sin(h2), 4.6 * s, WHITE) + ball(x, y, 8 * s, OXY);
};
/** Rows of horizontal bars: label, value, text after the bar. */
const bars = (x: number, y: number, w: number, rows: [string, number, string, string?][], max: number, rowH = 24) =>
  rows.map(([lab, v, txt, col], i) => t(x - 8, y + i * rowH + 12, lab, { anchor: 'end', weight: 600 }) + rect(x, y + i * rowH + 2, (w * v) / max, 14, col ?? CLOUD) + t(x + (w * v) / max + 6, y + i * rowH + 13, txt, { anchor: 'start', size: 12 })).join('');
/** A pair of electrons between two atoms. */
const pair = (x: number, y: number) => `<circle cx="${n1(x)}" cy="${n1(y - 5)}" r="3" fill="${EL}"/><circle cx="${n1(x)}" cy="${n1(y + 5)}" r="3" fill="${EL}"/>`;
/** A small beaker outline with its liquid. */
const beaker = (x: number, y: number, w: number, hgt: number, fill: string, level = 0.75) =>
  rect(x + 2, y + hgt * (1 - level), w - 4, hgt * level - 2, fill, 2, 'opacity="0.55"') + `<path d="M${x} ${y} V${y + hgt} H${x + w} V${y}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
const scatter = (x: number, y: number, w: number, hgt: number, k: number, fill: string, seed = 1) => {
  let out = '', a = seed * 9301 + 49297;
  for (let i = 0; i < k; i++) { a = (a * 9301 + 49297) % 233280; const px = x + 4 + (a / 233280) * (w - 8); a = (a * 9301 + 49297) % 233280; const py = y + 4 + (a / 233280) * (hgt - 8); out += `<circle cx="${n1(px)}" cy="${n1(py)}" r="2.6" fill="${fill}"/>`; }
  return out;
};
/** A dumbbell-shaped polar molecule: δ− end towards angle `ang` (degrees). */
const dipole = (x: number, y: number, ang: number, s = 1, signs = false) => {
  const a = (ang * Math.PI) / 180, dx = 11 * s * Math.cos(a), dy = 11 * s * Math.sin(a);
  return ball(x - dx, y - dy, 9 * s, BLUE) + ball(x + dx, y + dy, 10 * s, RED) + (signs ? t(x - dx, y - dy + 4, 'δ+', { fill: '#ffffff', size: 9.5, weight: 700 }) + t(x + dx, y + dy + 4, 'δ−', { fill: '#ffffff', size: 9.5, weight: 700 }) : '');
};

export const PICS2: Record<string, () => string> = {
  // ---------------- unit 1 ----------------
  'u1-ladder': () => svg(320, 150,
    [130, 78, 52, 38].map((y, i) => line(110, y, 210, y, i === 2 ? AMB : INK, 2.4) + t(98, y + 4, `${i + 1}`, { fill: FOG, anchor: 'end' })).join('')
    + ball(160, 52, 5, EL) + arrow(60, 135, 60, 35, FOG, 1.6) + t(60, 148, B('energy', 'Energie'), { fill: FOG, size: 11.5 })
    + t(264, 56, B('allowed', 'erlaubt'), { fill: AMB, size: 12 }) + t(264, 108, B('nothing in', 'dazwischen'), { fill: FOG, size: 12 }) + t(264, 122, B('between', 'nichts'), { fill: FOG, size: 12 }),
    B('An energy ladder with four rungs and an electron on the third', 'Eine Energieleiter mit vier Sprossen und einem Elektron auf der dritten')),
  'u1-drop': () => svg(320, 150,
    [122, 78, 52, 38].map((y, i) => line(80, y, 200, y, INK, 2.2) + t(68, y + 4, `${i + 1}`, { fill: FOG, anchor: 'end' })).join('')
    + arrow(120, 52, 120, 76, '#ff5a4a', 3) + arrow(160, 38, 160, 76, '#4ad0c8', 3)
    + `<path d="M206 66 q6 -8 12 0 t12 0 t12 0" fill="none" stroke="#ff5a4a" stroke-width="2.2"/><path d="M206 50 q4 -8 8 0 t8 0 t8 0 t8 0 t8 0" fill="none" stroke="#4ad0c8" stroke-width="2.2"/>`
    + t(284, 70, B('red', 'rot'), { fill: '#ff5a4a', weight: 700 }) + t(284, 48, B('blue-green', 'blaugrün'), { fill: '#4ad0c8', weight: 700, size: 11.5 })
    + cap(140, 146, B('small drop: red light · bigger drop: bluer light', 'kleiner Sprung: rotes Licht · größerer Sprung: blaueres Licht')),
    B('An electron dropping from rung 3 to 2 gives red light, from 4 to 2 blue-green light', 'Ein Elektron fällt von Sprosse 3 auf 2 und gibt rotes Licht ab, von 4 auf 2 blaugrünes')),
  'u1-shells': () => svg(320, 150,
    ring(160, 70, 22) + ring(160, 70, 40) + ring(160, 70, 58) + dots(160, 70, 2, 22) + dots(160, 70, 8, 40, EL, 0.3) + dots(160, 70, 8, 58, EL, 0.1) + ball(160, 70, 9, BLUE, '+', '#ffffff', 11)
    + t(160, 144, B('shell 1: up to 2 · shell 2: up to 8 · shell 3: up to 18', 'Schale 1: bis 2 · Schale 2: bis 8 · Schale 3: bis 18'), { fill: FOG, size: 11.5 }),
    B('An atom with three shells holding 2, 8 and 8 electrons', 'Ein Atom mit drei Schalen, besetzt mit 2, 8 und 8 Elektronen')),
  'u1-orbitals': () => svg(320, 140,
    `<defs><radialGradient id="u1o"><stop offset="0" stop-color="${CLOUD}" stop-opacity="0.95"/><stop offset="1" stop-color="${CLOUD}" stop-opacity="0.05"/></radialGradient></defs>`
    + `<circle cx="80" cy="62" r="40" fill="url(#u1o)"/>` + `<ellipse cx="216" cy="62" rx="34" ry="24" fill="url(#u1o)"/><ellipse cx="270" cy="62" rx="34" ry="24" fill="url(#u1o)" transform="translate(-10 0)"/>`
    + ball(80, 62, 3.5, BLUE) + ball(238, 62, 3.5, BLUE)
    + strong(80, 122, B('s orbital: a ball', 's-Orbital: eine Kugel')) + strong(238, 122, B('p orbital: a dumbbell', 'p-Orbital: eine Hantel'))
    + cap(160, 137, B('a cloud of where the electron is likely to be, not a path', 'eine Wolke: wo sich das Elektron wahrscheinlich aufhält, keine Bahn')),
    B('An s orbital as a round cloud and a p orbital as a dumbbell-shaped cloud', 'Ein s-Orbital als runde Wolke und ein p-Orbital als hantelförmige Wolke')),

  // ---------------- unit 2 ----------------
  'u2-shield': () => svg(320, 150,
    `<circle cx="120" cy="70" r="34" fill="${EL}" opacity="0.22"/>` + ring(120, 70, 34, EL, 1.2, '3 3') + ball(120, 70, 13, BLUE, '11+', '#ffffff', 10) + ring(120, 70, 58)
    + `<circle cx="178" cy="70" r="4" fill="${EL}"/>` + arrow(172, 70, 158, 70, AMB, 2.2)
    + t(238, 108, B('10 inner electrons', '10 innere Elektronen'), { fill: EL, size: 11.5 }) + t(238, 122, B('in between', 'dazwischen'), { fill: EL, size: 11.5 }) + t(238, 62, B('felt pull:', 'spürbare Anziehung:'), { fill: FOG, size: 12 }) + strong(238, 80, '11 − 10 ≈ 1', AMB)
    + cap(160, 146, B('sodium: the inner electrons cancel most of the nucleus’s pull', 'Natrium: Die inneren Elektronen heben den Großteil der Kernanziehung auf')),
    B('A sodium atom: nucleus 11+, ten inner electrons, one outer electron feeling a pull of about 1', 'Ein Natriumatom: Kern 11+, zehn innere Elektronen, ein Außenelektron spürt etwa 1')),
  'u2-na-cl': () => svg(320, 160,
    ring(86, 82, 54) + `<circle cx="86" cy="82" r="22" fill="${EL}" opacity="0.22"/>` + ball(86, 82, 11, BLUE, '11+', '#ffffff', 9) + dots(86, 82, 1, 54)
    + ring(236, 82, 30) + `<circle cx="236" cy="82" r="16" fill="${EL}" opacity="0.22"/>` + ball(236, 82, 11, BLUE, '17+', '#ffffff', 9) + dots(236, 82, 7, 30)
    + strong(86, 154, B('Na: pull ≈ 1', 'Na: Anziehung ≈ 1')) + strong(236, 154, B('Cl: pull ≈ 7', 'Cl: Anziehung ≈ 7')) + cap(160, 16, B('same outer shell (3), very different pull', 'dieselbe Außenschale (3), ganz andere Anziehung')),
    B('Sodium is large with a weak pull on its outer shell, chlorine is small with a strong pull', 'Natrium ist groß mit schwacher Anziehung auf die Außenschale, Chlor klein mit starker Anziehung')),
  'u2-group': () => svg(320, 150,
    [[60, 2, 'Li'], [150, 3, 'Na'], [258, 4, 'K']].map(([x, k, name]) => Array.from({ length: k as number }, (_, i) => ring(x as number, 66, 12 + i * 12)).join('') + ball(x as number, 66, 6, BLUE) + dots(x as number, 66, 1, 12 + ((k as number) - 1) * 12)
      + strong(x as number, 132, `${name}: ${k} ${B('shells', 'Schalen')}`)).join('')
    + cap(160, 148, B('down a group: a new shell each time, about the same pull', 'in der Gruppe nach unten: jedes Mal eine neue Schale, etwa gleiche Anziehung')),
    B('Lithium, sodium and potassium with two, three and four shells, growing in size', 'Lithium, Natrium und Kalium mit zwei, drei und vier Schalen, immer größer')),
  'u2-ions': () => svg(320, 150,
    ring(48, 50, 34, FOG, 1.2, '3 3') + ball(48, 50, 34 * 0.0 + 8, GREY) + t(48, 100, 'Na', { weight: 700 }) + arrow(90, 50, 112, 50, FOG) + ball(142, 50, 16, BLUE, 'Na⁺', '#fff', 10) + t(142, 100, B('smaller', 'kleiner'), { fill: FOG })
    + ball(206, 50, 17, GREY, 'Cl', '#fff', 10) + arrow(230, 50, 250, 50, FOG) + ball(286, 50, 27, RED, 'Cl⁻', '#fff', 11) + t(286, 100, B('bigger', 'größer'), { fill: FOG })
    + cap(96, 124, B('loses its outer shell', 'verliert die Außenschale')) + cap(246, 124, B('one more electron,', 'ein Elektron mehr,')) + cap(246, 138, B('same pull', 'gleiche Anziehung')),
    B('A sodium atom shrinks to a small Na+ ion, a chlorine atom swells to a larger Cl− ion', 'Ein Natriumatom schrumpft zum kleinen Na+-Ion, ein Chloratom wächst zum größeren Cl−-Ion')),

  // ---------------- unit 3 ----------------
  'u3-na': () => svg(320, 120,
    bars(96, 20, 150, [[B('1st electron', '1. Elektron'), 496, '496', OK], [B('2nd electron', '2. Elektron'), 4562, '4562', RED]], 4700, 34)
    + cap(160, 108, B('sodium: energy to remove each electron, in kJ/mol', 'Natrium: Energie, um jedes Elektron zu entfernen, in kJ/mol')),
    B('Sodium: removing the first electron costs 496 kJ/mol, the second 4562', 'Natrium: Das erste Elektron kostet 496 kJ/mol, das zweite 4562')),
  'u3-mg': () => svg(320, 140,
    bars(96, 12, 130, [[B('1st', '1.'), 738, '738', OK], [B('2nd', '2.'), 1451, '1451', OK], [B('3rd', '3.'), 7733, '7733', RED]], 7900, 30)
    + line(96, 69, 250, 69, AMB, 1.5, '4 3') + t(286, 62, B('the cliff', 'die Klippe'), { fill: AMB, size: 12, weight: 700 })
    + cap(160, 128, B('magnesium: two come off, the third is out of reach → Mg²⁺', 'Magnesium: Zwei lassen sich entfernen, das dritte nicht → Mg²⁺')),
    B('Magnesium: 738, 1451, then 7733 kJ/mol for the third electron', 'Magnesium: 738, 1451, dann 7733 kJ/mol für das dritte Elektron')),
  'u3-gain': () => svg(320, 140,
    shells(80, 62, [2, 8, 7], '17+', 14, 12) + `<circle cx="150" cy="62" r="4" fill="${EL}"/>` + arrow(146, 62, 124, 62, AMB) + arrow(176, 62, 200, 62, FOG)
    + shells(248, 62, [2, 8, 8], '17+', 14, 12) + strong(80, 124, 'Cl: 2 · 8 · 7') + strong(248, 124, 'Cl⁻: 2 · 8 · 8', RED)
    + cap(160, 138, B('taking in one electron is far easier than losing seven', 'ein Elektron aufzunehmen ist viel leichter, als sieben abzugeben')),
    B('A chlorine atom takes in one electron and becomes Cl−', 'Ein Chloratom nimmt ein Elektron auf und wird zu Cl−')),
  'u3-notneon': () => svg(320, 140,
    shells(86, 58, [2, 8], '11+', 16, 14) + shells(234, 58, [2, 8], '10+', 16, 14, GREY)
    + strong(86, 112, B('Na⁺: 11 protons, charge +1', 'Na⁺: 11 Protonen, Ladung +1'), BLUE) + strong(234, 112, B('Ne: 10 protons, no charge', 'Ne: 10 Protonen, keine Ladung'))
    + t(160, 62, '≠', { size: 22, weight: 700, fill: AMB }) + cap(160, 134, B('same electron arrangement, different nucleus', 'gleiche Elektronenanordnung, anderer Kern')),
    B('Na+ and neon have the same electrons but different nuclei', 'Na+ und Neon haben dieselben Elektronen, aber verschiedene Kerne')),

  // ---------------- unit 4 ----------------
  'u4-transfer': () => svg(320, 130,
    ball(52, 50, 20, GREY, 'Na') + `<circle cx="84" cy="36" r="4" fill="${EL}"/>` + `<path d="M90 30 Q112 8 134 30" fill="none" stroke="${AMB}" stroke-width="2.2"/><path d="M128 20 L134 30 L123 31" fill="none" stroke="${AMB}" stroke-width="2.2"/>` + ball(112 + 46, 50, 20, GREY, 'Cl')
    + arrow(190, 50, 212, 50, FOG) + ion(244, 50, 15, true, 'Na⁺') + ion(290, 50, 22, false, 'Cl⁻')
    + cap(105, 100, B('sodium gives up one electron', 'Natrium gibt ein Elektron ab')) + cap(266, 100, B('two ions', 'zwei Ionen')),
    B('A sodium atom hands one electron to a chlorine atom, giving Na+ and Cl−', 'Ein Natriumatom gibt ein Elektron an ein Chloratom ab: Na+ und Cl−')),
  'u4-lattice': () => svg(320, 150,
    Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, c) => ion(85 + c * 30, 22 + r * 30, (r + c) % 2 ? 13 : 9, (r + c) % 2 === 0)).join('')).join('')
    + ring(175, 52, 17, AMB, 2) + cap(160, 146, B('every ion is surrounded by ions of the opposite charge', 'jedes Ion ist von Ionen der entgegengesetzten Ladung umgeben')),
    B('A lattice of alternating positive and negative ions', 'Ein Gitter aus abwechselnd positiven und negativen Ionen')),
  'u4-strength': () => svg(320, 140,
    ion(60, 36, 10, true, '1+') + ion(98, 36, 15, false, '1−') + line(60, 58, 98, 58, FOG, 1.2) + cap(79, 72, '283 pm') + strong(79, 96, 'NaCl') + t(79, 114, B('melts at 801 °C', 'schmilzt bei 801 °C'), { size: 12 })
    + ion(222, 36, 9, true, '2+') + ion(250, 36, 13, false, '2−') + line(222, 58, 250, 58, FOG, 1.2) + cap(236, 72, '212 pm') + strong(236, 96, 'MgO') + t(236, 114, B('melts at 2852 °C', 'schmilzt bei 2852 °C'), { size: 12 })
    + cap(160, 134, B('bigger charges, closer together: a much stronger pull', 'größere Ladungen, dichter beisammen: viel stärkere Anziehung')),
    B('NaCl with single charges 283 pm apart, MgO with double charges 212 pm apart', 'NaCl mit einfachen Ladungen im Abstand 283 pm, MgO mit doppelten im Abstand 212 pm')),
  'u4-shatter': () => svg(320, 150,
    [0, 1].map((r) => Array.from({ length: 4 }, (_, c) => ion(30 + c * 26, 40 + r * 26, 10, (r + c) % 2 === 0)).join('')).join('')
    + arrow(140, 53, 168, 53, FOG)
    + Array.from({ length: 4 }, (_, c) => ion(196 + 26 + c * 26, 40, 10, c % 2 === 0)).join('') + Array.from({ length: 4 }, (_, c) => ion(196 + c * 26, 66, 10, (1 + c) % 2 === 0)).join('')
    + arrow(206, 18, 226, 18, AMB) + cap(69, 100, B('before', 'vorher')) + cap(246, 100, B('top layer pushed along by one ion', 'obere Schicht um ein Ion verschoben'))
    + strong(160, 128, B('like charges meet: they repel, the crystal splits', 'gleiche Ladungen treffen aufeinander: Der Kristall bricht'), INK).replace('font-size="13"', 'font-size="11.5"'),
    B('Shifting one layer of an ionic lattice puts like charges next to each other', 'Verschiebt man eine Schicht im Ionengitter, liegen gleiche Ladungen nebeneinander')),

  // ---------------- unit 5 ----------------
  'u5-share': () => svg(320, 120,
    `<circle cx="126" cy="54" r="34" fill="${CLOUD}" opacity="0.35"/><circle cx="194" cy="54" r="34" fill="${CLOUD}" opacity="0.35"/>` + ball(118, 54, 9, BLUE, '+', '#fff', 11) + ball(202, 54, 9, BLUE, '+', '#fff', 11) + pair(160, 54)
    + arrow(132, 54, 150, 54, AMB, 1.8) + arrow(188, 54, 170, 54, AMB, 1.8)
    + cap(160, 108, B('both nuclei attract the shared pair: this holds the atoms together', 'beide Kerne ziehen das gemeinsame Paar an: Das hält die Atome zusammen')),
    B('Two atoms with a shared pair of electrons between their nuclei', 'Zwei Atome mit einem gemeinsamen Elektronenpaar zwischen den Kernen')),
  'u5-even': () => svg(320, 110,
    ball(110, 46, 24, GREY, 'Cl') + ball(210, 46, 24, GREY, 'Cl') + pair(160, 46) + cap(160, 96, B('equal pull: the pair sits in the middle, no charged ends', 'gleich starke Anziehung: Das Paar sitzt in der Mitte, keine geladenen Enden')),
    B('Cl–Cl with the shared pair exactly in the middle', 'Cl–Cl mit dem gemeinsamen Paar genau in der Mitte')),
  'u5-polar': () => svg(320, 120,
    ball(112, 54, 14, BLUE, 'H') + ball(206, 54, 26, RED, 'Cl') + pair(170, 54) + strong(112, 24, 'δ+', BLUE) + strong(206, 18, 'δ−', RED) + arrow(132, 54, 158, 54, AMB, 1.8)
    + cap(160, 108, B('chlorine pulls harder: the pair leans towards it', 'Chlor zieht stärker: Das Paar verschiebt sich zu ihm')),
    B('H–Cl with the shared pair shifted towards chlorine', 'H–Cl mit dem gemeinsamen Paar zum Chlor verschoben')),
  'u5-scale': () => svg(320, 130,
    rect(30, 50, 32, 16, CLOUD) + rect(62, 50, 110, 16, '#8f7fd0') + rect(172, 50, 120, 16, '#c06a9a')
    + t(46, 44, B('even', 'gleich'), { size: 11 }) + t(117, 44, B('polar', 'polar'), { size: 11.5 }) + t(232, 44, B('ionic', 'ionisch'), { size: 11.5 })
    + t(30, 82, '0', { fill: FOG, size: 11 }) + t(62, 82, '0.4', { fill: FOG, size: 11 }).replace('0.4', B('0.4', '0,4')) + t(172, 82, B('1.8', '1,8'), { fill: FOG, size: 11 })
    + [[30, 'Cl–Cl'], [107, 'H–Cl'], [209, 'Na–Cl']].map(([x, s]) => `<path d="M${x} 102 l-5 8 h10 z" fill="${AMB}" transform="rotate(180 ${x} 100)"/>` + t(x as number, 122, s as string, { size: 11.5, weight: 700, anchor: x === 30 ? 'start' : 'middle' })).join('')
    + cap(160, 16, B('difference in electronegativity', 'Elektronegativitätsdifferenz')),
    B('A scale of electronegativity difference: even share up to 0.4, polar up to 1.8, ionic beyond', 'Skala der Elektronegativitätsdifferenz: gleichmäßig bis 0,4, polar bis 1,8, darüber ionisch')),

  // ---------------- unit 6 ----------------
  'u6-push': () => svg(320, 130,
    [[-90], [30], [150]].map(([a]) => { const r = (a * Math.PI) / 180; return `<ellipse cx="${n1(160 + 34 * Math.cos(r))}" cy="${n1(62 + 34 * Math.sin(r))}" rx="26" ry="15" fill="${CLOUD}" opacity="0.75" transform="rotate(${a} ${n1(160 + 34 * Math.cos(r))} ${n1(62 + 34 * Math.sin(r))})"/>`; }).join('')
    + ball(160, 62, 9, GREY) + cap(160, 124, B('clouds of negative charge push each other as far apart as they can', 'Wolken negativer Ladung drücken sich so weit wie möglich auseinander')),
    B('Three electron clouds around a central atom, spread evenly', 'Drei Elektronenwolken um ein Zentralatom, gleichmäßig verteilt')),
  'u6-count': () => svg(320, 140,
    line(22, 50, 82, 50, INK, 2.4) + ball(22, 50, 7, WHITE) + ball(82, 50, 7, WHITE) + ball(52, 50, 9, GREY) + strong(52, 96, '2 → 180°') + cap(52, 112, B('a line', 'gerade'))
    + [-90, 30, 150].map((a) => { const r = (a * Math.PI) / 180; return line(160, 54, 160 + 30 * Math.cos(r), 54 + 30 * Math.sin(r), INK, 2.4) + ball(160 + 30 * Math.cos(r), 54 + 30 * Math.sin(r), 7, WHITE); }).join('') + ball(160, 54, 9, GREY) + strong(160, 96, '3 → 120°') + cap(160, 112, B('a flat triangle', 'flaches Dreieck'))
    + [[0, -30], [-27, 16], [27, 16], [6, 6]].map(([dx, dy], i) => line(268, 50, 268 + dx, 50 + dy, INK, i === 3 ? 4 : 2.4) + ball(268 + dx, 50 + dy, i === 3 ? 8.5 : 7, WHITE)).join('') + ball(268, 50, 9, GREY) + strong(268, 96, B('4 → 109.5°', '4 → 109,5°')) + cap(268, 112, B('a tetrahedron', 'Tetraeder'))
    + cap(160, 134, B('number of directions around the central atom', 'Zahl der Richtungen um das Zentralatom')),
    B('Two directions give a line, three a flat triangle, four a tetrahedron', 'Zwei Richtungen ergeben eine Gerade, drei ein flaches Dreieck, vier einen Tetraeder')),
  'u6-nh3': () => svg(320, 140,
    `<ellipse cx="160" cy="28" rx="13" ry="20" fill="${PUR}" opacity="0.85"/>` + [[-36, 34], [36, 34], [0, 46]].map(([dx, dy]) => line(160, 60, 160 + dx, 60 + dy, INK, 2.4) + ball(160 + dx, 60 + dy, 8, WHITE, 'H', '#2a3050', 9)).join('') + ball(160, 60, 12, GREY, 'N')
    + t(214, 30, B('lone pair', 'freies Paar'), { fill: PUR, weight: 700, anchor: 'start' }) + cap(160, 132, B('ammonia: 3 bonds + 1 lone pair = 4 directions → a pyramid', 'Ammoniak: 3 Bindungen + 1 freies Paar = 4 Richtungen → Pyramide')),
    B('Ammonia: three hydrogens below the nitrogen and a lone pair on top', 'Ammoniak: drei Wasserstoffatome unter dem Stickstoff, ein freies Elektronenpaar darüber')),
  'u6-angles': () => svg(320, 140,
    [[54, 'CH₄', B('109.5°', '109,5°'), 0], [160, 'NH₃', '107°', 1], [266, 'H₂O', B('104.5°', '104,5°'), 2]].map(([x, f, a, lp]) => {
      const X = x as number;
      return (lp as number >= 1 ? `<ellipse cx="${X - (lp === 2 ? 10 : 0)}" cy="26" rx="8" ry="13" fill="${PUR}" opacity="0.85" transform="rotate(${lp === 2 ? -25 : 0} ${X} 48)"/>` : line(X, 48, X, 22, INK, 2.2) + ball(X, 22, 6, WHITE))
        + (lp === 2 ? `<ellipse cx="${X + 10}" cy="26" rx="8" ry="13" fill="${PUR}" opacity="0.85" transform="rotate(25 ${X} 48)"/>` : '')
        + line(X, 48, X - 24, 70, INK, 2.2) + line(X, 48, X + 24, 70, INK, 2.2) + ball(X - 24, 70, 6, WHITE) + ball(X + 24, 70, 6, WHITE) + ball(X, 48, 9, GREY)
        + strong(X, 100, f as string) + t(X, 117, a as string, { fill: AMB, weight: 700 });
    }).join('') + cap(160, 136, B('each lone pair squeezes the bond angle a little more', 'jedes freie Paar staucht den Bindungswinkel etwas mehr')),
    B('Bond angles: methane 109.5°, ammonia 107°, water 104.5°', 'Bindungswinkel: Methan 109,5°, Ammoniak 107°, Wasser 104,5°')),

  // ---------------- unit 7 ----------------
  'u7-need': () => svg(320, 120,
    rect(40, 26, 240, 44, 'rgba(255,255,255,.06)', 8) + [70, 120, 170, 220].map((x) => ion(x, 48, 9, false) + arrow(x + 14, 48, x + 30, 48, AMB, 1.8)).join('')
    + strong(160, 96, B('current = charge on the move', 'Strom = bewegte Ladung')) + cap(160, 113, B('needed: charged particles that are free to move', 'nötig: geladene Teilchen, die sich frei bewegen können')),
    B('Charged particles moving in one direction', 'Geladene Teilchen bewegen sich in eine Richtung')),
  'u7-metal': () => svg(320, 148,
    Array.from({ length: 3 }, (_, r) => Array.from({ length: 6 }, (_, c) => ion(60 + c * 40, 24 + r * 34, 11, true)).join('')).join('')
    + scatter(42, 10, 236, 98, 16, EL, 3) + arrow(110, 124, 210, 124, EL, 2.2) + t(96, 128, 'e⁻', { fill: EL, weight: 700 }) + t(26, 62, '−', { size: 20, weight: 700 }) + t(296, 62, '+', { size: 20, weight: 700 })
    + cap(190, 143, B('electrons drift between the fixed atom cores', 'Elektronen wandern zwischen den festen Atomrümpfen')).replace('font-size="12"', 'font-size="11"'),
    B('A metal: fixed positive atom cores with electrons moving between them towards the positive pole', 'Ein Metall: feste positive Atomrümpfe, dazwischen Elektronen, die zum Pluspol wandern')),
  'u7-salt': () => svg(320, 150,
    [0, 1, 2].map((r) => [0, 1, 2].map((c) => ion(34 + c * 26, 30 + r * 26, 10, (r + c) % 2 === 0)).join('')).join('') + strong(60, 122, B('solid: locked', 'fest: gebunden')) + cap(60, 138, B('no current', 'kein Strom'))
    + line(140, 14, 140, 130, FOG, 1, '3 3')
    + rect(160, 16, 6, 88, GREY, 2) + rect(296, 16, 6, 88, GREY, 2) + t(163, 12, '−', { weight: 700 }) + t(299, 12, '+', { weight: 700 })
    + [[262, 34], [228, 70]].map(([x, y]) => ion(x, y, 9, true) + arrow(x - 13, y, x - 30, y, BLUE, 1.8)).join('') + [[204, 44], [232, 92]].map(([x, y]) => ion(x, y, 11, false) + arrow(x + 15, y, x + 32, y, RED, 1.8)).join('')
    + strong(231, 122, B('molten or dissolved: free', 'geschmolzen oder gelöst: frei')) + cap(231, 138, B('Na⁺ to the − pole, Cl⁻ to the + pole', 'Na⁺ zum Minuspol, Cl⁻ zum Pluspol')),
    B('Solid salt with locked ions next to molten salt with ions drifting to the poles', 'Festes Salz mit gebundenen Ionen neben geschmolzenem Salz, dessen Ionen zu den Polen wandern')),
  'u7-sugar': () => svg(320, 120,
    beaker(100, 14, 120, 76, BLUE) + [[122, 46], [156, 66], [190, 44], [176, 78], [134, 76]].map(([x, y]) => `<rect x="${x - 9}" y="${y - 6}" width="18" height="12" rx="6" fill="${GREY}" stroke="#0d1330"/>`).join('')
    + t(250, 50, B('no net', 'keine'), { fill: FOG, anchor: 'start', size: 12 }) + t(250, 65, B('charge', 'Ladung'), { fill: FOG, anchor: 'start', size: 12 })
    + cap(160, 112, B('sugar: whole neutral molecules, nothing to carry a current', 'Zucker: ganze neutrale Moleküle, nichts, was Strom tragen könnte')),
    B('Sugar molecules dissolved in water, without any charge', 'In Wasser gelöste Zuckermoleküle ohne Ladung')),

  // ---------------- unit 9 ----------------
  'u9-perm': () => svg(320, 120,
    dipole(160, 50, 0, 2.1) + strong(137, 14, 'δ+', BLUE) + strong(184, 12, 'δ−', RED) + cap(160, 100, B('a polar molecule: the same ends all the time', 'ein polares Molekül: immer dieselben Enden'))
    + cap(160, 115, B('(in unit 8 the ends lasted only an instant)', '(in Einheit 8 hielten die Enden nur einen Augenblick)')),
    B('A polar molecule with a permanent positive and negative end', 'Ein polares Molekül mit dauerhaft positivem und negativem Ende')),
  'u9-align': () => svg(320, 120,
    [56, 126, 196, 266].map((x) => dipole(x, 34, 0, 1.15, true)).join('') + [91, 161, 231].map((x) => `<path d="M${x - 8} 29 l5 5 -5 5 M${x + 8} 29 l-5 5 5 5" stroke="${AMB}" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('')
    + [91, 161, 231].map((x) => dipole(x, 78, 180, 1.15, true)).join('')
    + cap(160, 114, B('δ− next to δ+: neighbours line up and attract', 'δ− neben δ+: Nachbarn richten sich aus und ziehen sich an')),
    B('Polar molecules lined up head to tail', 'Polare Moleküle, Kopf an Schwanz ausgerichtet')),
  'u9-compare': () => svg(320, 120,
    bars(132, 18, 110, [[B('butane (no dipole)', 'Butan (kein Dipol)'), 30, B('about 0 °C', 'etwa 0 °C'), CLOUD], [B('acetone (dipole)', 'Aceton (Dipol)'), 86, '56 °C', '#c06a9a']], 100, 34).replace(/font-size="12.5" font-weight="600"/g, 'font-size="11.5" font-weight="600"')
    + cap(160, 104, B('about the same size (34 and 32 electrons), boiling points far apart', 'etwa gleich groß (34 und 32 Elektronen), Siedetemperaturen weit auseinander')).replace('font-size="12"', 'font-size="11"'),
    B('Butane boils at about 0 °C, acetone at 56 °C', 'Butan siedet bei etwa 0 °C, Aceton bei 56 °C')),
  'u9-co2': () => svg(320, 120,
    line(110, 46, 210, 46, INK, 5) + ball(110, 46, 17, RED, 'O') + ball(210, 46, 17, RED, 'O') + ball(160, 46, 14, BLUE, 'C') + arrow(150, 80, 112, 80, AMB) + arrow(170, 80, 208, 80, AMB)
    + strong(110, 18, 'δ−', RED) + strong(210, 18, 'δ−', RED) + strong(160, 22, 'δ+', BLUE)
    + cap(160, 108, B('CO₂: two equal pulls in opposite directions cancel, no overall dipole', 'CO₂: zwei gleich starke Bindungsdipole in entgegengesetzte Richtungen heben sich auf')).replace('font-size="12"', 'font-size="11.5"'),
    B('Carbon dioxide: two polar bonds pointing in opposite directions cancel', 'Kohlenstoffdioxid: Zwei polare Bindungen in entgegengesetzte Richtungen heben sich auf')),

  // ---------------- unit 10 ----------------
  'u10-donor': () => svg(320, 120,
    line(140, 54, 196, 54, INK, 3) + ball(134, 54, 20, RED, 'O') + ball(200, 54, 10, BLUE, 'H') + pair(158, 54) + strong(134, 20, 'δ−', RED) + strong(206, 30, 'δ+', BLUE) + arrow(186, 80, 160, 80, AMB, 1.8)
    + cap(160, 108, B('N, O or F pull the shared pair far away from hydrogen', 'N, O oder F ziehen das gemeinsame Paar weit vom Wasserstoff weg')),
    B('An O–H bond with the shared pair pulled towards oxygen, leaving hydrogen strongly positive', 'Eine O–H-Bindung, deren Elektronenpaar zum Sauerstoff gezogen ist; der Wasserstoff ist stark positiv')),
  'u10-hbond': () => svg(320, 130,
    line(70, 50, 118, 50, INK, 3) + line(64, 50, 46, 78, INK, 3) + line(234, 50, 258, 30, INK, 3) + line(234, 50, 258, 72, INK, 3) + ball(64, 50, 18, RED, 'O') + ball(46, 78, 9, BLUE, 'H') + ball(122, 50, 9, BLUE, 'H')
    + line(134, 50, 196, 50, PUR, 3, '2 6') + `<ellipse cx="208" cy="50" rx="13" ry="8" fill="${PUR}" opacity="0.9"/>` + ball(234, 50, 18, RED, 'O') + ball(258, 30, 9, BLUE, 'H') + ball(258, 72, 9, BLUE, 'H')
    + strong(165, 38, B('hydrogen bond', 'Wasserstoffbrücke'), PUR).replace('font-size="13"', 'font-size="11.5"')
    + cap(84, 112, B('donor: offers the H', 'Donor: gibt das H')) + cap(236, 112, B('acceptor: offers a lone pair', 'Akzeptor: bietet ein freies Paar')),
    B('A hydrogen bond between the H of one water molecule and a lone pair on the O of another', 'Eine Wasserstoffbrücke zwischen dem H eines Wassermoleküls und einem freien Elektronenpaar am O eines anderen')),
  'u10-strength': () => svg(320, 110,
    bars(150, 14, 110, [[B('O–H bond (inside)', 'O–H-Bindung (innen)'), 464, '464', '#c06a9a'], [B('hydrogen bond (between)', 'Wasserstoffbrücke (zwischen)'), 20, B('about 20', 'etwa 20'), PUR]], 480, 32).replace(/font-size="12.5" font-weight="600"/g, 'font-size="11" font-weight="600"')
    + cap(160, 98, B('energy to break one mole, in kJ', 'Energie, um ein Mol zu trennen, in kJ')),
    B('An O–H bond takes 464 kJ/mol to break, a hydrogen bond about 20', 'Eine O–H-Bindung braucht 464 kJ/mol, eine Wasserstoffbrücke etwa 20')),
  'u10-trend': () => svg(320, 140,
    line(40, 66, 300, 66, FOG, 1) + t(36, 70, '0 °C', { fill: FOG, size: 10.5, anchor: 'end' })
    + [[78, 100, 'H₂O', RED], [146, -60, 'H₂S', CLOUD], [214, -41, 'H₂Se', CLOUD], [282, -2, 'H₂Te', CLOUD]].map(([x, v, f, c]) => {
      const X = x as number, V = v as number, hgt = Math.abs(V) * 0.42, y = V >= 0 ? 66 - hgt : 66;
      return rect(X - 14, y, 28, Math.max(1.5, hgt), c as string) + t(X, V >= 0 ? y - 5 : y + Math.max(1.5, hgt) + 14, `${V} °C`.replace('-', '−'), { size: 11.5, weight: 700 }) + t(X, V >= 0 ? 82 : 58, f as string, { size: 12, fill: FOG });
    }).join('') + cap(160, 134, B('boiling points: water is far above its heavier relatives', 'Siedetemperaturen: Wasser liegt weit über seinen schwereren Verwandten')),
    B('Boiling points: water 100 °C, H2S −60, H2Se −41, H2Te −2', 'Siedetemperaturen: Wasser 100 °C, H2S −60, H2Se −41, H2Te −2')),

  // ---------------- unit 11 ----------------
  'u11-four': () => svg(320, 140,
    [[-58, -30, 40], [58, -30, 140], [-52, 36, -30], [52, 36, 210]].map(([dx, dy, a]) => line(160 + dx * 0.25, 64 + dy * 0.25, 160 + dx * 0.78, 64 + dy * 0.78, PUR, 2.6, '2 5') + water(160 + dx, 64 + dy, a, 0.95)).join('') + water(160, 64, 90, 1.25)
    + cap(160, 134, B('one water molecule can hold four neighbours', 'ein Wassermolekül kann vier Nachbarn festhalten')),
    B('A water molecule with four neighbours held by hydrogen bonds', 'Ein Wassermolekül mit vier über Wasserstoffbrücken gebundenen Nachbarn')),
  'u11-ice': () => svg(320, 140,
    [0, 60, 120, 180, 240, 300].map((a) => { const r = (a * Math.PI) / 180, r2 = ((a + 60) * Math.PI) / 180; return line(82 + 36 * Math.cos(r), 60 + 36 * Math.sin(r), 82 + 36 * Math.cos(r2), 60 + 36 * Math.sin(r2), PUR, 2, '2 4') + water(82 + 36 * Math.cos(r), 60 + 36 * Math.sin(r), a + 200, 0.75); }).join('')
    + strong(82, 118, B('ice: open, with gaps', 'Eis: offen, mit Lücken'))
    + [[214, 34, 20], [240, 50, 130], [262, 34, 240], [222, 66, 300], [250, 78, 60], [276, 62, 170], [234, 90, 200], [206, 84, 90], [270, 92, 10]].map(([x, y, a]) => water(x, y, a, 0.75)).join('')
    + strong(242, 118, B('liquid: packed closer', 'flüssig: dichter gepackt')) + cap(160, 136, B('so ice is less dense than water and floats', 'deshalb ist Eis weniger dicht als Wasser und schwimmt')),
    B('Ice as an open ring of water molecules, liquid water packed more closely', 'Eis als offener Ring aus Wassermolekülen, flüssiges Wasser dichter gepackt')),
  'u11-salt': () => svg(320, 140,
    [0, 72, 144, 216, 288].map((a) => { const r = (a * Math.PI) / 180; return water(84 + 34 * Math.cos(r), 60 + 34 * Math.sin(r), a, 0.85); }).join('') + ion(84, 60, 12, true, 'Na⁺')
    + [0, 72, 144, 216, 288].map((a) => { const r = (a * Math.PI) / 180; return water(236 + 40 * Math.cos(r), 60 + 40 * Math.sin(r), a + 180, 0.85); }).join('') + ion(236, 60, 17, false, 'Cl⁻')
    + cap(84, 122, B('oxygen ends (δ−) face Na⁺', 'Sauerstoffenden (δ−) zu Na⁺')) + cap(236, 122, B('hydrogen ends (δ+) face Cl⁻', 'Wasserstoffenden (δ+) zu Cl⁻')),
    B('Water molecules surrounding a sodium ion with their oxygen ends and a chloride ion with their hydrogen ends', 'Wassermoleküle umgeben ein Natriumion mit den Sauerstoffenden und ein Chloridion mit den Wasserstoffenden')),
  'u11-oil': () => svg(320, 140,
    beaker(96, 10, 128, 104, BLUE, 0.55) + rect(98, 30, 124, 26, AMB, 2, 'opacity="0.5"')
    + [[120, 44], [160, 40], [198, 46]].map(([x, y]) => `<rect x="${x - 12}" y="${y - 5}" width="24" height="10" rx="5" fill="${GREY}" stroke="#0d1330"/>`).join('')
    + [[118, 76, 30], [146, 92, 200], [172, 74, 110], [200, 94, 300], [132, 100, 250], [188, 104, 20]].map(([x, y, a]) => water(x, y, a, 0.7)).join('')
    + t(236, 46, B('oil', 'Öl'), { anchor: 'start', weight: 700 }) + t(236, 90, B('water', 'Wasser'), { anchor: 'start', weight: 700 })
    + cap(160, 134, B('water molecules hold on to each other and leave the oil out', 'Wassermoleküle halten aneinander fest und lassen das Öl außen vor')),
    B('A layer of oil floating on water', 'Eine Ölschicht, die auf Wasser schwimmt')),

  // ---------------- unit 12 ----------------
  'u12-coins': () => svg(320, 120,
    [0, 1, 2, 3, 4].map((i) => `<ellipse cx="70" cy="${78 - i * 9}" rx="26" ry="8" fill="${AMB}" stroke="#7a5a1a"/>`).join('') + rect(30, 88, 80, 10, GREY, 3)
    + t(190, 40, B('1 coin = 7.5 g', '1 Münze = 7,5 g'), { anchor: 'start' }) + t(190, 60, B('the bag = 750 g', 'der Beutel = 750 g'), { anchor: 'start' }) + strong(190, 84, B('→ 100 coins', '→ 100 Münzen'), AMB).replace('text-anchor="middle"', 'text-anchor="start"')
    + cap(160, 112, B('number = mass of the sample ÷ mass of one piece', 'Anzahl = Masse der Probe ÷ Masse eines Stücks')),
    B('Counting coins by weighing: 750 g divided by 7.5 g per coin is 100 coins', 'Münzen zählen durch Wiegen: 750 g geteilt durch 7,5 g pro Münze sind 100 Münzen')),
  'u12-mole': () => svg(320, 110,
    strong(84, 30, B('a dozen', 'ein Dutzend')) + t(84, 56, '12', { size: 22, weight: 700, fill: AMB }) + scatter(44, 62, 80, 30, 12, CLOUD, 5)
    + strong(232, 30, B('a mole', 'ein Mol')) + t(232, 56, B('6.022 × 10²³', '6,022 · 10²³'), { size: 19, weight: 700, fill: AMB }) + t(232, 80, B('602 200 000 000 000 000 000 000', '602 200 000 000 000 000 000 000'), { size: 9.5, fill: FOG })
    + cap(160, 104, B('both are just numbers of things', 'beides sind einfach Stückzahlen')),
    B('A dozen is 12, a mole is 6.022 × 10²³', 'Ein Dutzend sind 12, ein Mol sind 6,022 · 10²³')),
  'u12-molar': () => svg(320, 120,
    ball(52, 36, 10, GREY, 'C') + t(72, 40, B('1 atom ≈ 12 u', '1 Atom ≈ 12 u'), { anchor: 'start' }) + arrow(176, 36, 200, 36, FOG) + strong(256, 40, B('1 mol ≈ 12 g', '1 mol ≈ 12 g'), AMB)
    + ball(52, 78, 14, AMB, 'Au', '#3a2a00') + t(72, 82, B('1 atom ≈ 197 u', '1 Atom ≈ 197 u'), { anchor: 'start' }) + arrow(176, 78, 200, 78, FOG) + strong(256, 82, B('1 mol ≈ 197 g', '1 mol ≈ 197 g'), AMB)
    + cap(160, 114, B('the same number, once in u per atom, once in grams per mole', 'dieselbe Zahl, einmal in u pro Atom, einmal in Gramm pro Mol')),
    B('Carbon: about 12 u per atom and 12 g per mole; gold: about 197 u and 197 g', 'Kohlenstoff: etwa 12 u pro Atom und 12 g pro Mol; Gold: etwa 197 u und 197 g')),
  'u12-equal': () => svg(320, 130,
    rect(30, 84, 110, 8, GREY, 3) + scatter(36, 40, 98, 44, 29, CLOUD, 7) + strong(85, 110, B('100 g aluminium', '100 g Aluminium')) + cap(85, 126, B('many light atoms', 'viele leichte Atome'))
    + rect(180, 84, 110, 8, GREY, 3) + [[214, 74], [236, 74], [258, 74], [225, 58]].map(([x, y]) => ball(x, y, 9, AMB)).join('') + strong(235, 110, B('100 g gold', '100 g Gold')) + cap(235, 126, B('few heavy atoms', 'wenige schwere Atome'))
    + t(160, 62, '=', { size: 20, weight: 700, fill: FOG }) + cap(160, 16, B('same mass, about 7 times as many aluminium atoms', 'gleiche Masse, etwa 7-mal so viele Aluminiumatome')),
    B('100 g of aluminium holds about seven times as many atoms as 100 g of gold', '100 g Aluminium enthalten etwa siebenmal so viele Atome wie 100 g Gold')),

  // ---------------- unit 13 ----------------
  'u13-read': () => svg(320, 120,
    t(70, 40, 'H₂O', { size: 26, weight: 700 }) + arrow(108, 34, 132, 34, FOG) + ball(152, 34, 7, WHITE) + ball(170, 34, 7, WHITE) + ball(196, 34, 11, OXY) + t(262, 38, B('2 H, 1 O', '2 H, 1 O'), { weight: 700 })
    + t(70, 88, 'Ca(OH)₂', { size: 21, weight: 700 }) + arrow(118, 82, 132, 82, FOG) + ball(150, 82, 12, GREY, 'Ca', '#fff', 8) + [176, 212].map((x) => ball(x, 82, 10, OXY) + ball(x + 13, 82, 6, WHITE)).join('') + t(274, 86, B('1 Ca, 2 O, 2 H', '1 Ca, 2 O, 2 H'), { weight: 700, size: 11.5 })
    + cap(160, 114, B('a small number counts what stands just before it', 'eine kleine Zahl zählt, was direkt davor steht')),
    B('H2O is two H and one O; Ca(OH)2 is one Ca, two O and two H', 'H2O sind zwei H und ein O; Ca(OH)2 sind ein Ca, zwei O und zwei H')),
  'u13-sum': () => svg(320, 110,
    ball(48, 40, 9, WHITE, 'H', '#2a3050', 9) + t(48, 68, B('1.008', '1,008')) + t(74, 44, '+', { weight: 700 }) + ball(100, 40, 9, WHITE, 'H', '#2a3050', 9) + t(100, 68, B('1.008', '1,008')) + t(128, 44, '+', { weight: 700 })
    + ball(160, 40, 15, OXY, 'O', '#3a2a20', 11) + t(160, 68, B('16.00', '16,00')) + t(194, 44, '=', { weight: 700 }) + t(254, 46, B('18.02 g/mol', '18,02 g/mol'), { size: 17, weight: 700, fill: AMB })
    + cap(160, 100, B('molar mass of water: every atom’s mass, added up', 'molare Masse von Wasser: die Massen aller Atome addiert')),
    B('Molar mass of water: 1.008 + 1.008 + 16.00 = 18.02 g/mol', 'Molare Masse von Wasser: 1,008 + 1,008 + 16,00 = 18,02 g/mol')),
  'u13-share': () => svg(320, 110,
    rect(40, 30, 27, 26, WHITE, 3) + rect(67, 30, 213, 26, OXY, 3) + t(53, 22, 'H', { weight: 700 }) + t(173, 22, 'O', { weight: 700 }) + t(53, 47, '11 %', { fill: '#2a3050', size: 10, weight: 700 }) + t(173, 48, '89 %', { fill: '#3a2a20', weight: 700 })
    + cap(160, 80, B('share of water’s mass', 'Anteil an der Masse des Wassers')) + cap(160, 98, B('an oxygen atom is 16 times heavier than a hydrogen atom', 'ein Sauerstoffatom ist 16-mal schwerer als ein Wasserstoffatom')).replace('font-size="12"', 'font-size="11.5"'),
    B('Hydrogen makes up 11 % of the mass of water, oxygen 89 %', 'Wasserstoff macht 11 % der Masse des Wassers aus, Sauerstoff 89 %')),
  'u13-unit': () => svg(320, 130,
    Array.from({ length: 3 }, (_, r) => Array.from({ length: 6 }, (_, c) => ion(80 + c * 32, 22 + r * 30, (r + c) % 2 ? 13 : 9, (r + c) % 2 === 0)).join('')).join('')
    + `<rect x="128" y="36" width="64" height="32" rx="16" fill="none" stroke="${AMB}" stroke-width="2.4"/>` + t(262, 20, '', {}) + cap(160, 122, B('one Na⁺ and one Cl⁻: one formula unit of NaCl', 'ein Na⁺ und ein Cl⁻: eine Formeleinheit NaCl')),
    B('An ionic lattice with one Na+ and one Cl− outlined as a formula unit', 'Ein Ionengitter, in dem ein Na+ und ein Cl− als Formeleinheit umrandet sind')),

  // ---------------- unit 14 ----------------
  'u14-rearrange': () => svg(320, 120,
    [[30, 34], [30, 72]].map(([x, y]) => ball(x, y, 7, WHITE) + ball(x + 13, y, 7, WHITE)).join('') + ball(78, 52, 10, OXY) + ball(96, 52, 10, OXY)
    + arrow(128, 52, 168, 52, FOG) + [[206, 34], [206, 76]].map(([x, y]) => ball(x - 9, y + 7, 6.5, WHITE) + ball(x + 9, y + 7, 6.5, WHITE) + ball(x, y, 10, OXY)).join('')
    + t(266, 48, B('4 H, 2 O', '4 H, 2 O'), { weight: 700 }) + t(266, 66, B('before and after', 'vorher und nachher'), { fill: FOG, size: 11 })
    + cap(160, 112, B('atoms only change partners; none appears, none is lost', 'Atome wechseln nur die Partner; keines entsteht, keines geht verloren')),
    B('Two hydrogen molecules and one oxygen molecule become two water molecules', 'Zwei Wasserstoffmoleküle und ein Sauerstoffmolekül werden zu zwei Wassermolekülen')),
  'u14-unbalanced': () => svg(320, 120,
    t(160, 30, 'H₂ + O₂ → H₂O', { size: 20, weight: 700 })
    + ball(52, 66, 7, WHITE) + ball(65, 66, 7, WHITE) + ball(100, 66, 10, OXY) + ball(118, 66, 10, OXY) + arrow(140, 66, 170, 66, FOG) + ball(196, 72, 6.5, WHITE) + ball(214, 72, 6.5, WHITE) + ball(205, 64, 10, OXY)
    + ball(262, 66, 10, OXY) + ring(262, 66, 15, RED, 2, '3 3') + t(262, 96, B('left over', 'übrig'), { fill: RED, weight: 700, size: 12 })
    + cap(140, 112, B('2 O go in, only 1 comes out: not balanced', '2 O gehen hinein, nur 1 kommt heraus: nicht ausgeglichen')),
    B('H2 + O2 → H2O leaves one oxygen atom unaccounted for', 'H2 + O2 → H2O lässt ein Sauerstoffatom übrig')),
  'u14-coeff': () => svg(320, 120,
    t(84, 40, '2 H₂O', { size: 24, weight: 700 }) + `<path d="M40 50 h16" stroke="${OK}" stroke-width="3"/>` + t(84, 72, B('two water molecules', 'zwei Wassermoleküle'), { fill: OK, size: 12, weight: 700 })
    + t(236, 40, 'H₂O₂', { size: 24, weight: 700 }) + line(204, 20, 268, 50, RED, 3) + t(236, 72, B('hydrogen peroxide:', 'Wasserstoffperoxid:'), { fill: RED, size: 12, weight: 700 }) + t(236, 88, B('a different substance', 'ein anderer Stoff'), { fill: RED, size: 12, weight: 700 })
    + cap(160, 112, B('change the number in front, never the small numbers', 'ändere die Zahl davor, nie die kleinen Zahlen')),
    B('Use a coefficient, 2 H2O; do not change the formula to H2O2', 'Nimm einen Koeffizienten, 2 H2O; ändere nicht die Formel zu H2O2')),
  'u14-balanced': () => svg(320, 110,
    t(160, 34, '2 H₂ + O₂ → 2 H₂O', { size: 21, weight: 700 }) + t(100, 62, B('4 H · 2 O', '4 H · 2 O'), { fill: OK, weight: 700 }) + t(160, 62, '=', { fill: OK, weight: 700 }) + t(222, 62, B('4 H · 2 O', '4 H · 2 O'), { fill: OK, weight: 700 })
    + cap(160, 88, B('2 molecules of hydrogen for 1 of oxygen', '2 Moleküle Wasserstoff auf 1 Molekül Sauerstoff')) + cap(160, 103, B('(or 2 mol for 1 mol; not grams)', '(oder 2 mol auf 1 mol; nicht Gramm)')),
    B('The balanced equation 2 H2 + O2 → 2 H2O with four H and two O on each side', 'Die ausgeglichene Gleichung 2 H2 + O2 → 2 H2O mit vier H und zwei O auf jeder Seite')),

  // ---------------- unit 15 ----------------
  'u15-sandwich': () => svg(320, 130,
    Array.from({ length: 10 }, (_, i) => rect(20 + (i % 5) * 20, 16 + Math.floor(i / 5) * 18, 16, 12, '#c9a36a', 3)).join('') + Array.from({ length: 3 }, (_, i) => rect(26 + i * 22, 62, 18, 8, AMB, 2)).join('')
    + arrow(132, 44, 160, 44, FOG)
    + [0, 1, 2].map((i) => rect(176 + i * 30, 26, 24, 9, '#c9a36a', 3) + rect(178 + i * 30, 36, 20, 6, AMB, 2) + rect(176 + i * 30, 43, 24, 9, '#c9a36a', 3)).join('')
    + Array.from({ length: 4 }, (_, i) => rect(182 + i * 20, 70, 16, 12, '#c9a36a', 3, 'opacity="0.55"')).join('') + t(292, 80, B('left', 'übrig'), { fill: FOG, size: 11.5 }).replace('x="292.0"', 'x="286.0"')
    + cap(66, 96, B('10 bread, 3 cheese', '10 Brot, 3 Käse')) + cap(222, 106, B('3 sandwiches, 4 slices of bread left over', '3 Sandwiches, 4 Scheiben Brot übrig')).replace('font-size="12"', 'font-size="11.5"')
    + strong(160, 126, B('the cheese runs out first: it sets the limit', 'der Käse geht zuerst aus: Er setzt die Grenze'), AMB).replace('font-size="13"', 'font-size="12"'),
    B('Ten slices of bread and three of cheese make three sandwiches with four slices of bread left', 'Zehn Scheiben Brot und drei Scheiben Käse ergeben drei Sandwiches, vier Scheiben Brot bleiben übrig')),
  'u15-limit': () => svg(320, 130,
    t(160, 18, '2 H₂ + O₂ → 2 H₂O', { size: 14, weight: 700, fill: FOG })
    + [0, 1, 2, 3].map((i) => ball(22 + (i % 2) * 36, 42 + Math.floor(i / 2) * 24, 6, WHITE) + ball(33 + (i % 2) * 36, 42 + Math.floor(i / 2) * 24, 6, WHITE)).join('')
    + [0, 1, 2].map((i) => ball(98, 40 + i * 24, 8, OXY) + ball(112, 40 + i * 24, 8, OXY)).join('')
    + arrow(136, 60, 160, 60, FOG)
    + [0, 1, 2, 3].map((i) => { const x = 184 + (i % 2) * 36, y = 40 + Math.floor(i / 2) * 28; return ball(x - 8, y + 6, 5.5, WHITE) + ball(x + 8, y + 6, 5.5, WHITE) + ball(x, y, 8.5, OXY); }).join('')
    + ball(276, 54, 8, OXY) + ball(290, 54, 8, OXY) + ring(283, 54, 20, AMB, 1.6, '3 3') + t(283, 90, B('left over', 'übrig'), { fill: AMB, size: 11.5, weight: 700 })
    + cap(160, 108, B('4 H₂ and 3 O₂: hydrogen runs out first', '4 H₂ und 3 O₂: Der Wasserstoff geht zuerst aus')) + strong(160, 125, B('hydrogen is the limiting reactant', 'Wasserstoff ist der begrenzende Reaktionspartner'), AMB).replace('font-size="13"', 'font-size="12"'),
    B('Four hydrogen molecules and three oxygen molecules give four water molecules and one oxygen molecule left over', 'Vier Wasserstoff- und drei Sauerstoffmoleküle ergeben vier Wassermoleküle, ein Sauerstoffmolekül bleibt übrig')),
  'u15-steps': () => svg(320, 100,
    [[52, B('grams', 'Gramm')], [160, B('moles', 'Mol')], [268, B('÷ coefficient', '÷ Koeffizient')]].map(([x, s]) => rect((x as number) - 46, 22, 92, 30, 'rgba(255,255,255,.08)', 8, `stroke="${FOG}" stroke-width="1"`) + t(x as number, 42, s as string, { weight: 700 })).join('')
    + arrow(100, 37, 112, 37, AMB) + arrow(208, 37, 220, 37, AMB) + t(106, 16, 'n = m ÷ M', { fill: AMB, size: 11 })
    + cap(160, 76, B('the smallest result is the reactant that runs out first', 'das kleinste Ergebnis gehört zum Stoff, der zuerst ausgeht')) + cap(160, 92, B('(not necessarily the one with the smaller mass)', '(nicht unbedingt der mit der kleineren Masse)')),
    B('From grams to moles, then divide by the coefficient; the smallest result is the limiting reactant', 'Von Gramm zu Mol, dann durch den Koeffizienten teilen; das kleinste Ergebnis ist der begrenzende Stoff')),
  'u15-yield': () => svg(320, 110,
    bars(130, 16, 150, [[B('theoretical yield', 'theoretische Ausbeute'), 100, '100 %', CLOUD], [B('actual yield', 'tatsächliche Ausbeute'), 80, B('e.g. 80 %', 'z. B. 80 %'), OK]], 100, 32).replace(/font-size="12.5" font-weight="600"/g, 'font-size="11" font-weight="600"')
    + cap(160, 96, B('lost product, side reactions, or the reaction stops early', 'Verluste, Nebenreaktionen, oder die Reaktion läuft nicht vollständig ab')).replace('font-size="12"', 'font-size="11.5"'),
    B('The actual yield is smaller than the theoretical yield', 'Die tatsächliche Ausbeute ist kleiner als die theoretische')),

  // ---------------- unit 16 ----------------
  'u16-crowd': () => svg(320, 130,
    beaker(50, 14, 80, 80, BLUE) + scatter(54, 38, 72, 52, 6, AMB, 2) + beaker(190, 14, 80, 80, BLUE) + scatter(194, 38, 72, 52, 26, AMB, 4)
    + strong(90, 112, B('dilute', 'verdünnt')) + strong(230, 112, B('concentrated', 'konzentriert')) + cap(160, 127, B('same volume, more dissolved particles: c = n ÷ V', 'gleiches Volumen, mehr gelöste Teilchen: c = n ÷ V')).replace('font-size="12"', 'font-size="11"'),
    B('Two beakers of the same volume with few and many dissolved particles', 'Zwei Bechergläser gleichen Volumens mit wenigen und vielen gelösten Teilchen')),
  'u16-flask': () => svg(320, 140,
    [70, 220].map((x, k) => `<path d="M${x - 7} 10 V56 L${x - 32} 104 Q${x - 36} 116 ${x - 22} 116 H${x + 22} Q${x + 36} 116 ${x + 32} 104 L${x + 7} 56 V10" fill="${k ? 'rgba(90,169,255,.4)' : 'none'}" stroke="${INK}" stroke-width="1.8"/>` + line(x - 12, 34, x + 12, 34, AMB, 2)).join('')
    + `<path d="M48 90 L38 104 Q36 114 48 114 H92 Q104 114 102 104 L92 90 Z" fill="rgba(90,169,255,.4)"/>` + rect(213, 34, 14, 24, 'rgba(90,169,255,.4)', 0)
    + t(110, 38, B('ring mark', 'Ringmarke'), { fill: AMB, anchor: 'start', size: 11.5, weight: 700 }) + arrow(134, 76, 168, 76, FOG)
    + cap(70, 134, B('1. dissolve', '1. lösen')) + cap(226, 134, B('2. fill to the mark', '2. zur Marke auffüllen')),
    B('A volumetric flask: first dissolve the solid in a little water, then fill up to the ring mark', 'Ein Messkolben: Erst den Feststoff in wenig Wasser lösen, dann bis zur Ringmarke auffüllen')),
  'u16-dilute': () => svg(320, 130,
    beaker(40, 44, 50, 50, BLUE) + scatter(44, 58, 42, 34, 14, AMB, 3) + arrow(108, 68, 150, 68, FOG) + t(129, 58, B('+ water', '+ Wasser'), { fill: BLUE, size: 11.5, weight: 700 })
    + beaker(170, 14, 110, 80, BLUE) + scatter(174, 36, 102, 56, 14, AMB, 6)
    + cap(65, 110, B('14 particles', '14 Teilchen')) + cap(225, 110, B('the same 14, more room', 'dieselben 14, mehr Platz')) + strong(160, 127, 'c₁ × V₁ = c₂ × V₂', AMB),
    B('Diluting: the same dissolved particles in a larger volume', 'Verdünnen: dieselben gelösten Teilchen in einem größeren Volumen')),
  'u16-portion': () => svg(320, 120,
    beaker(50, 14, 110, 80, BLUE) + scatter(54, 36, 102, 56, 24, AMB, 8) + arrow(176, 60, 206, 60, FOG) + beaker(222, 54, 46, 40, BLUE) + scatter(226, 64, 38, 28, 6, AMB, 9)
    + cap(160, 112, B('a portion: fewer particles, but just as crowded', 'eine Portion: weniger Teilchen, aber genauso dicht')),
    B('A portion poured from a solution has the same concentration', 'Eine abgegossene Portion einer Lösung hat dieselbe Konzentration')),

  // ---------------- unit 17 ----------------
  'u17-break': () => svg(320, 110,
    ball(60, 44, 14, GREY) + ball(84, 44, 14, GREY) + arrow(114, 44, 146, 44, FOG) + ball(190, 44, 14, GREY) + ball(256, 44, 14, GREY) + arrow(206, 44, 196 + 44, 44, BLUE, 1.6) + arrow(240, 44, 206, 44, BLUE, 1.6)
    + strong(223, 22, B('energy in', 'Energie hinein'), BLUE) + cap(160, 94, B('breaking a bond always costs energy', 'eine Bindung zu spalten kostet immer Energie')).replace('font-size="12"', 'font-size="11.5"'),
    B('Two bonded atoms are pulled apart: energy goes in', 'Zwei gebundene Atome werden getrennt: Energie wird aufgenommen')),
  'u17-make': () => svg(320, 110,
    ball(50, 44, 14, GREY) + ball(116, 44, 14, GREY) + arrow(66, 44, 80, 44, RED, 1.6) + arrow(100, 44, 86, 44, RED, 1.6) + arrow(146, 44, 178, 44, FOG) + ball(222, 44, 14, GREY) + ball(246, 44, 14, GREY)
    + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => line(234 + sx * 30, 44 + sy * 22, 234 + sx * 42, 44 + sy * 32, AMB, 2)).join('')
    + strong(234, 16, B('energy out', 'Energie heraus'), RED) + cap(160, 94, B('making a bond gives out exactly that energy', 'beim Knüpfen einer Bindung wird genau diese Energie frei')),
    B('Two atoms join into a bond: energy is given out', 'Zwei Atome verbinden sich: Energie wird abgegeben')),
  'u17-net': () => svg(320, 150,
    line(40, 96, 110, 96, INK, 2.4) + line(130, 26, 200, 26, INK, 2.4) + line(220, 124, 300, 124, INK, 2.4)
    + arrow(120, 94, 120, 30, BLUE, 2.6) + arrow(210, 28, 210, 120, RED, 2.6)
    + t(75, 112, B('methane + oxygen', 'Methan + Sauerstoff'), { size: 11 }) + t(165, 18, B('separate atoms', 'einzelne Atome'), { size: 11 }) + t(260, 140, B('CO₂ + water', 'CO₂ + Wasser'), { size: 11 })
    + t(112, 64, '+2660', { fill: BLUE, weight: 700, anchor: 'end' }) + t(218, 76, '−3340', { fill: RED, weight: 700, anchor: 'start' })
    + line(110, 96, 300, 96, FOG, 1, '3 3') + arrow(288, 98, 288, 121, AMB, 2) + t(282, 112, B('net −680', 'netto −680'), { fill: AMB, size: 11, weight: 700, anchor: 'end' }),
    B('Energy diagram for burning methane: 2660 kJ in to break bonds, 3340 kJ out when new bonds form', 'Energiediagramm der Methanverbrennung: 2660 kJ zum Spalten, 3340 kJ werden beim Knüpfen frei')),
  'u17-exo': () => svg(320, 130,
    line(30, 40, 80, 40, INK, 2.4) + line(96, 86, 146, 86, INK, 2.4) + arrow(88, 44, 88, 82, RED, 2.4) + strong(88, 108, B('ΔH < 0', 'ΔH < 0'), RED) + cap(88, 124, B('exothermic: warms', 'exotherm: erwärmt'))
    + line(180, 86, 230, 86, INK, 2.4) + line(246, 40, 296, 40, INK, 2.4) + arrow(238, 82, 238, 44, BLUE, 2.4) + strong(238, 108, B('ΔH > 0', 'ΔH > 0'), BLUE) + cap(238, 124, B('endothermic: cools', 'endotherm: kühlt'))
    + cap(55, 32, B('before', 'vorher')) + cap(121, 78, B('after', 'nachher')) + cap(205, 78, B('before', 'vorher')) + cap(271, 32, B('after', 'nachher')),
    B('Exothermic: the products lie lower in energy; endothermic: they lie higher', 'Exotherm: Die Produkte liegen energetisch tiefer; endotherm: Sie liegen höher')),

  // ---------------- unit 18 ----------------
  'u18-height': () => svg(320, 130,
    `<path d="M20 110 L120 30 L190 70 L250 24 L300 110 Z" fill="rgba(255,255,255,.07)" stroke="${FOG}" stroke-width="1.2"/>` + `<path d="M40 104 Q90 90 110 44 T246 30" fill="none" stroke="${AMB}" stroke-width="2.4" stroke-dasharray="5 4"/>` + `<path d="M40 104 Q200 120 246 30" fill="none" stroke="${OK}" stroke-width="2.4" stroke-dasharray="5 4"/>`
    + ball(40, 104, 5, INK) + ball(246, 28, 5, INK) + line(290, 28, 290, 104, FOG, 1) + line(284, 28, 296, 28, FOG, 1) + line(284, 104, 296, 104, FOG, 1)
    + cap(160, 126, B('two paths, the same difference in height', 'zwei Wege, derselbe Höhenunterschied')),
    B('Two different paths up a mountain cover the same height difference', 'Zwei verschiedene Wege auf einen Berg überwinden denselben Höhenunterschied')),
  'u18-routes': () => svg(320, 150,
    line(30, 24, 120, 24, INK, 2.4) + t(75, 16, 'C + O₂', { weight: 700 }) + line(130, 64, 220, 64, INK, 2.4) + t(182, 56, 'CO + ½ O₂', { weight: 700, size: 12 }) + line(30, 124, 300, 124, INK, 2.4) + t(160, 142, 'CO₂', { weight: 700 })
    + arrow(50, 28, 50, 120, AMB, 2.6) + t(58, 82, B('−393.5', '−393,5'), { fill: AMB, weight: 700, anchor: 'start' })
    + arrow(140, 28, 140, 60, OK, 2.6) + t(132, 50, '?', { fill: OK, weight: 700, anchor: 'end', size: 15 }) + arrow(240, 68, 240, 120, OK, 2.6) + t(248, 98, B('−283.0', '−283,0'), { fill: OK, weight: 700, anchor: 'start' }),
    B('Carbon to CO2 directly, −393.5 kJ/mol, or in two steps via CO', 'Kohlenstoff zu CO2 direkt, −393,5 kJ/mol, oder in zwei Schritten über CO')),
  'u18-sum': () => svg(320, 90,
    t(160, 30, B('? + (−283.0) = −393.5', '? + (−283,0) = −393,5'), { size: 16, weight: 700 }) + t(160, 60, B('? = −110.5 kJ/mol', '? = −110,5 kJ/mol'), { size: 18, weight: 700, fill: OK })
    + cap(160, 82, B('the step nobody can measure cleanly, worked out', 'der Schritt, den niemand sauber messen kann, berechnet')),
    B('The unknown step: −393.5 minus −283.0 equals −110.5 kJ/mol', 'Der unbekannte Schritt: −393,5 minus −283,0 ergibt −110,5 kJ/mol')),
  'u18-reverse': () => svg(320, 120,
    line(40, 30, 110, 30, INK, 2.4) + line(40, 84, 110, 84, INK, 2.4) + arrow(60, 34, 60, 80, RED, 2.6) + t(68, 62, '−283', { fill: RED, weight: 700, anchor: 'start' }) + cap(75, 104, B('forwards', 'vorwärts'))
    + line(200, 30, 270, 30, INK, 2.4) + line(200, 84, 270, 84, INK, 2.4) + arrow(220, 80, 220, 34, BLUE, 2.6) + t(228, 62, '+283', { fill: BLUE, weight: 700, anchor: 'start' }) + cap(235, 104, B('backwards: sign flips', 'rückwärts: Vorzeichen kehrt sich um')).replace('font-size="12"', 'font-size="11"'),
    B('Running a step backwards flips the sign of its enthalpy change', 'Läuft ein Schritt rückwärts, kehrt sich das Vorzeichen seiner Enthalpieänderung um')),

  // ---------------- unit 19 ----------------
  'u19-four': () => svg(320, 130,
    [[0, 1], [1, 4], [2, 6], [3, 4], [4, 1]].map(([k, ways]) => {
      const x = 44 + k * 58;
      return rect(x - 18, 96 - ways * 12, 36, ways * 12, k === 2 ? AMB : CLOUD) + t(x, 90 - ways * 12, String(ways), { weight: 700 }) + t(x, 112, `${4 - k} : ${k}`, { fill: FOG, size: 11.5 });
    }).join('') + cap(160, 127, B('4 atoms: arrangements for each split, left : right', '4 Atome: Anordnungen je Aufteilung, links : rechts')).replace('font-size="12"', 'font-size="11"'),
    B('Four atoms in two halves: 1, 4, 6, 4 and 1 arrangements for the five possible splits', 'Vier Atome in zwei Hälften: 1, 4, 6, 4 und 1 Anordnungen für die fünf möglichen Aufteilungen')),
  'u19-many': () => svg(320, 120,
    line(30, 92, 290, 92, FOG, 1) + `<path d="M30 92 L140 92 Q152 92 156 30 Q160 10 164 30 Q168 92 180 92 L290 92" fill="${AMB}" opacity="0.8" stroke="${AMB}"/>`
    + t(30, 106, B('all left', 'alle links'), { fill: FOG, size: 11, anchor: 'start' }) + t(160, 106, '50 : 50', { fill: FOG, size: 11 }) + t(290, 106, B('all right', 'alle rechts'), { fill: FOG, size: 11, anchor: 'end' })
    + t(60, 60, B('1 in 10³⁰', '1 zu 10³⁰'), { fill: RED, weight: 700, size: 12 }) + arrow(52, 66, 36, 86, RED, 1.6)
    + cap(160, 119, B('100 atoms: almost every arrangement is close to half and half', '100 Atome: Fast jede Anordnung liegt nah an halb und halb')).replace('font-size="12"', 'font-size="11.5"'),
    B('For 100 atoms the arrangements pile up sharply around an even split', 'Bei 100 Atomen häufen sich die Anordnungen scharf um die gleichmäßige Aufteilung')),
  'u19-states': () => svg(320, 130,
    Array.from({ length: 9 }, (_, i) => ball(34 + (i % 3) * 16, 34 + Math.floor(i / 3) * 16, 7, CLOUD)).join('') + strong(50, 100, B('solid', 'fest'))
    + [[132, 70], [148, 62], [164, 72], [140, 52], [158, 48], [176, 58], [150, 78], [170, 44], [128, 56]].map(([x, y]) => ball(x, y, 7, CLOUD)).join('') + strong(152, 100, B('liquid', 'flüssig'))
    + rect(222, 16, 84, 66, 'rgba(255,255,255,.05)', 6) + scatter(226, 20, 76, 58, 9, CLOUD, 11).replace(/r="2.6"/g, 'r="6"') + strong(264, 100, B('gas', 'gasförmig'))
    + arrow(40, 118, 284, 118, AMB, 2) + t(160, 113, B('entropy S rises', 'Entropie S steigt'), { fill: AMB, weight: 700, size: 12 }),
    B('Solid, liquid, gas: more and more ways to arrange the particles', 'Fest, flüssig, gasförmig: immer mehr Möglichkeiten, die Teilchen anzuordnen')),
  'u19-ice': () => svg(320, 120,
    Array.from({ length: 9 }, (_, i) => ball(40 + (i % 3) * 18, 26 + Math.floor(i / 3) * 18, 8, '#bcd8ff')).join('') + arrow(110, 44, 190, 44, FOG) + t(150, 34, B('+6 kJ/mol', '+6 kJ/mol'), { fill: BLUE, weight: 700, size: 12 }) + t(150, 62, B('energy taken in', 'Energie aufgenommen'), { fill: FOG, size: 10.5 })
    + [[214, 34], [232, 24], [250, 38], [222, 54], [244, 58], [266, 28], [270, 52], [286, 40], [256, 70]].map(([x, y]) => ball(x, y, 8, '#bcd8ff')).join('')
    + strong(160, 96, B('more possibilities: entropy rises', 'mehr Möglichkeiten: Die Entropie steigt'), AMB) + cap(160, 113, B('that is why ice melts by itself in a warm room', 'deshalb schmilzt Eis in einem warmen Raum von selbst')),
    B('Ice melting: it takes in energy, but the liquid has far more possible arrangements', 'Schmelzendes Eis nimmt Energie auf, aber die Flüssigkeit hat weit mehr mögliche Anordnungen')),

  // ---------------- unit 20 ----------------
  'u20-two': () => svg(320, 120,
    `<path d="M160 30 L160 84 M120 100 H200" stroke="${INK}" stroke-width="2.4" fill="none"/>` + line(70, 36, 250, 36, INK, 2.4)
    + rect(40, 42, 60, 30, 'rgba(255,107,107,.25)', 6, `stroke="${RED}"`) + t(70, 62, B('energy', 'Energie'), { weight: 700 }) + t(70, 86, 'ΔH', { fill: RED, weight: 700 })
    + rect(220, 42, 60, 30, 'rgba(255,193,94,.25)', 6, `stroke="${AMB}"`) + t(250, 62, B('entropy', 'Entropie'), { weight: 700 }) + t(250, 86, 'ΔS', { fill: AMB, weight: 700 })
    + cap(160, 114, B('two things count: giving out energy and gaining entropy', 'zwei Dinge zählen: Energie abgeben und Entropie gewinnen')),
    B('A balance weighing the energy change against the entropy change', 'Eine Waage wägt die Energieänderung gegen die Entropieänderung ab')),
  'u20-gibbs': () => svg(320, 110,
    t(160, 40, 'ΔG = ΔH − T · ΔS', { size: 24, weight: 700 }) + t(66, 66, B('free energy', 'freie Enthalpie'), { fill: FOG, size: 10.5 }) + t(146, 66, B('energy', 'Energie'), { fill: RED, size: 10.5 }) + t(240, 66, B('temperature × entropy', 'Temperatur × Entropie'), { fill: AMB, size: 10.5 })
    + strong(90, 96, B('ΔG < 0: can run', 'ΔG < 0: kann ablaufen'), OK) + strong(232, 96, B('ΔG > 0: cannot', 'ΔG > 0: kann nicht'), RED),
    B('ΔG = ΔH − T·ΔS; negative means the reaction can run by itself', 'ΔG = ΔH − T·ΔS; negativ bedeutet, die Reaktion kann von selbst ablaufen')),
  'u20-temp': () => svg(320, 140,
    line(40, 70, 300, 70, FOG, 1) + t(34, 74, '0', { fill: FOG, size: 11, anchor: 'end' }) + line(40, 14, 40, 124, FOG, 1) + t(46, 20, 'ΔG', { fill: FOG, size: 11, anchor: 'start' }) + t(300, 86, 'T', { fill: FOG, size: 11 })
    + line(50, 24, 290, 116, AMB, 2.6) + ball(170, 70, 5, INK) + t(214, 50, B('about 850 °C', 'etwa 850 °C'), { weight: 700, size: 12 }) + line(174, 66, 196, 54, FOG, 1)
    + t(96, 60, B('cannot run', 'kann nicht ablaufen'), { fill: RED, size: 11, weight: 700 }) + t(246, 64, B('can run', 'kann ablaufen'), { fill: OK, size: 11, weight: 700 })
    + cap(170, 136, B('limestone → quicklime + CO₂: heat makes the entropy term win', 'Kalkstein → Branntkalk + CO₂: Hitze lässt den Entropieterm gewinnen')).replace('font-size="12"', 'font-size="11"'),
    B('ΔG for burning limestone falls with temperature and crosses zero at about 850 °C', 'ΔG für das Kalkbrennen sinkt mit der Temperatur und wird bei etwa 850 °C null')),
  'u20-slow': () => svg(320, 110,
    `<path d="M64 30 L96 30 L112 50 L80 86 L48 50 Z" fill="rgba(188,216,255,.5)" stroke="${INK}" stroke-width="1.6"/><path d="M48 50 H112 M64 30 L80 50 L96 30 M80 50 V86" stroke="${INK}" stroke-width="1" fill="none"/>`
    + arrow(132, 56, 200, 56, FOG) + t(166, 46, 'ΔG < 0', { fill: OK, weight: 700, size: 12 }) + t(166, 76, B('but far too slow', 'aber viel zu langsam'), { fill: RED, weight: 700, size: 11.5 })
    + [0, 1, 2].map((i) => rect(224, 36 + i * 13, 64, 7, GREY, 2)).join('') + cap(80, 104, B('diamond', 'Diamant')) + cap(256, 104, B('graphite', 'Graphit')),
    B('Diamond could turn into graphite, but the reaction is far too slow to notice', 'Diamant könnte zu Graphit werden, aber die Reaktion ist viel zu langsam, um sie zu bemerken')),
};
