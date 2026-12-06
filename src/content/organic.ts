// Organic molecules for the Molecule Viewer (units 35–45). A molecule is written as a SMILES string (a small subset:
// C N O S F Cl Br I, aromatic c, = and #, branches, ring digits); hydrogens are added by valence and the atoms are
// placed in 3D by relaxing bond lengths, bond angles and the flatness of double bonds and aromatic rings. The shapes
// are good ball-and-stick models, not measured geometries. Boiling points (°C, at normal pressure) and the bond
// lengths quoted in notes are from the CRC Handbook of Chemistry and Physics.
import type { Bi } from '../i18n';

export interface Atom { el: string; x: number; y: number; z: number; heavy: number; }
export interface Bond { a: number; b: number; order: number; }
export interface Shape { atoms: Atom[]; bonds: Bond[]; error: number; }
const VAL: Record<string, number> = { C: 4, N: 3, O: 2, S: 2, F: 1, Cl: 1, Br: 1, I: 1, H: 1 };
const RAD: Record<string, number> = { C: 0.76, N: 0.71, O: 0.66, S: 1.05, F: 0.57, Cl: 1.02, Br: 1.2, I: 1.39, H: 0.31 };

/** Atoms and bonds of a SMILES string, with all hydrogens (each atom's `heavy` is its index among the non-hydrogens,
 *  in the order written; a hydrogen carries the index of the atom it sits on). */
export function parse(smiles: string): { atoms: Atom[]; bonds: Bond[] } {
  const atoms: Atom[] = [], bonds: Bond[] = [], aromatic: boolean[] = [], stack: number[] = [], rings: Record<string, { at: number; order: number }> = {};
  let prev = -1, order = 1;
  for (let i = 0; i < smiles.length; i++) {
    const ch = smiles[i];
    if (ch === '(') stack.push(prev);
    else if (ch === ')') prev = stack.pop()!;
    else if (ch === '=') order = 2;
    else if (ch === '#') order = 3;
    else if (/\d/.test(ch)) {
      const open = rings[ch];
      if (open) { bonds.push({ a: open.at, b: prev, order: aromatic[open.at] && aromatic[prev] ? 1.5 : Math.max(order, open.order) }); delete rings[ch]; } else rings[ch] = { at: prev, order };
      order = 1;
    } else {
      const two = smiles.slice(i, i + 2), el = two === 'Cl' || two === 'Br' ? two : ch.toUpperCase();
      if (el.length === 2) i++;
      const arom = ch === 'c';
      atoms.push({ el, x: 0, y: 0, z: 0, heavy: atoms.length }); aromatic.push(arom);
      const me = atoms.length - 1;
      if (prev >= 0) bonds.push({ a: prev, b: me, order: arom && aromatic[prev] && order === 1 ? 1.5 : order });
      prev = me; order = 1;
    }
  }
  const heavy = atoms.length;
  for (let a = 0; a < heavy; a++) {
    const mine = bonds.filter((b) => b.a === a || b.b === a);
    const used = aromatic[a] ? mine.length + 1 : mine.reduce((s, b) => s + b.order, 0);
    for (let k = 0; k < VAL[atoms[a].el] - used; k++) { atoms.push({ el: 'H', x: 0, y: 0, z: 0, heavy: a }); bonds.push({ a, b: atoms.length - 1, order: 1 }); }
  }
  return { atoms, bonds };
}

/** Place the atoms in 3D. The best of a few seeded tries is kept, so a molecule always comes out the same. */
export function embed(smiles: string, cisPair?: [number, number]): Shape {
  const { atoms, bonds } = parse(smiles), n = atoms.length;
  const nb: number[][] = atoms.map(() => []), ord: Record<string, number> = {};
  for (const b of bonds) { nb[b.a].push(b.b); nb[b.b].push(b.a); ord[`${b.a},${b.b}`] = ord[`${b.b},${b.a}`] = b.order; }
  const len = (a: number, b: number) => { const o = ord[`${a},${b}`]; return (RAD[atoms[a].el] + RAD[atoms[b].el]) * (o === 2 ? 0.87 : o === 3 ? 0.78 : o === 1.5 ? 0.91 : 1); };
  const angle = (c: number) => { const os = nb[c].map((x) => ord[`${c},${x}`]); return os.includes(3) || os.filter((o) => o === 2).length > 1 ? Math.PI : os.some((o) => o > 1) ? (2 * Math.PI) / 3 : 1.911; };
  type Pair = { a: number; b: number; d: number; d2?: number; w: number };
  const pairs: Pair[] = [], fixed = new Set<string>();
  const put = (p: Pair) => { pairs.push(p); fixed.add(`${Math.min(p.a, p.b)},${Math.max(p.a, p.b)}`); };
  for (const b of bonds) put({ a: b.a, b: b.b, d: len(b.a, b.b), w: 1 });
  for (let c = 0; c < n; c++) for (let i = 0; i < nb[c].length; i++) for (let j = i + 1; j < nb[c].length; j++) {
    const a = nb[c][i], b = nb[c][j], la = len(a, c), lb = len(b, c);
    put({ a, b, d: Math.sqrt(la * la + lb * lb - 2 * la * lb * Math.cos(angle(c))), w: 0.8 });
  }
  /** The atoms of the smallest ring through the bond a–b (up to eight atoms), or null if it is in no ring. */
  const ringOf = (a: number, b: number): Set<number> | null => {
    const from = new Map<number, number>([[a, -1]]);
    let edge = [a];
    for (let depth = 0; depth < 7 && edge.length; depth++) {
      const next: number[] = [];
      for (const u of edge) for (const w of nb[u]) {
        if (from.has(w) || (u === a && w === b)) continue;
        from.set(w, u);
        if (w === b) { const out = new Set<number>(); for (let k = b; k !== -1; k = from.get(k)!) out.add(k); return out; }
        next.push(w);
      }
      edge = next;
    }
    return null;
  };
  // flat double bonds and aromatic rings: every 1–4 pair across such a bond sits either cis or trans
  for (const b of bonds) if (b.order === 2 || b.order === 1.5) for (const x of nb[b.a]) for (const y of nb[b.b]) {
    if (x === b.b || y === b.a || x === y || fixed.has(`${Math.min(x, y)},${Math.max(x, y)}`)) continue;
    const L = len(b.a, b.b), lx = len(x, b.a), ly = len(y, b.b), dx = L + 0.5 * lx + 0.5 * ly;
    const cis = Math.hypot(dx, 0.866 * (lx - ly)), trans = Math.hypot(dx, 0.866 * (lx + ly)), ring = ringOf(b.a, b.b);
    // in a ring the answer is fixed: two ring atoms (or two atoms outside it) are cis, one of each is trans
    if (ring) put({ a: x, b: y, d: ring.has(x) === ring.has(y) ? cis : trans, w: 0.6 });
    else if (cisPair && b.order === 2 && [x, y].some((q) => cisPair.includes(q))) put({ a: x, b: y, d: (x === cisPair[0] || x === cisPair[1]) === (y === cisPair[0] || y === cisPair[1]) ? cis : trans, w: 0.6 });
    else put({ a: x, b: y, d: cis, d2: trans, w: 0.6 });
  }
  let best: Shape | null = null;
  for (let seed = 1; seed <= 6; seed++) {
    let s = seed * 7919;
    const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 - 0.5; };
    const p = atoms.map(() => [rnd() * 2.5 * Math.cbrt(n), rnd() * 2.5 * Math.cbrt(n), rnd() * 2.5 * Math.cbrt(n)]);
    const move = (a: number, b: number, target: number, w: number) => {
      const dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], dz = p[b][2] - p[a][2], d = Math.hypot(dx, dy, dz) || 1e-6, k = ((d - target) / d) * 0.5 * w;
      p[a][0] += dx * k; p[a][1] += dy * k; p[a][2] += dz * k; p[b][0] -= dx * k; p[b][1] -= dy * k; p[b][2] -= dz * k;
    };
    const dist = (a: number, b: number) => Math.hypot(p[b][0] - p[a][0], p[b][1] - p[a][1], p[b][2] - p[a][2]);
    for (let it = 0; it < 900; it++) {
      for (const q of pairs) move(q.a, q.b, q.d2 !== undefined && Math.abs(dist(q.a, q.b) - q.d2) < Math.abs(dist(q.a, q.b) - q.d) ? q.d2 : q.d, q.w);
      // everything else keeps its distance, a little more than it must, so chains stretch out
      const soft = it < 600 ? 1.25 : 1;
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
        if (fixed.has(`${a},${b}`)) continue;
        const min = (atoms[a].el === 'H' ? 1.1 : 1.6) + (atoms[b].el === 'H' ? 1.1 : 1.6), d = dist(a, b);
        if (d < min * soft) move(a, b, min * soft, 0.35);
      }
    }
    let err = 0;
    for (const q of pairs) { const d = dist(q.a, q.b); err += q.w * Math.min(Math.abs(d - q.d), q.d2 !== undefined ? Math.abs(d - q.d2) : 9) ** 2; }
    if (!best || err < best.error) {
      const c = [0, 1, 2].map((k) => p.reduce((t, v) => t + v[k], 0) / n);
      best = { atoms: atoms.map((a, i) => ({ ...a, x: p[i][0] - c[0], y: p[i][1] - c[1], z: p[i][2] - c[2] })), bonds, error: Math.sqrt(err / pairs.length) };
    }
  }
  return settle(best!);
}

/** Turn a shape so that it is longest along x and flattest along z: a flat ring then faces the viewer. */
function settle(s: Shape): Shape {
  const m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (const a of s.atoms) { const p = [a.x, a.y, a.z]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i][j] += p[i] * p[j]; }
  for (let sweep = 0; sweep < 30; sweep++) for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {   // Jacobi rotations
    if (Math.abs(m[p][q]) < 1e-9) continue;
    const th = 0.5 * Math.atan2(2 * m[p][q], m[q][q] - m[p][p]), c = Math.cos(th), sn = Math.sin(th);
    for (let k = 0; k < 3; k++) { const a = m[k][p], b = m[k][q]; m[k][p] = c * a - sn * b; m[k][q] = sn * a + c * b; }
    for (let k = 0; k < 3; k++) { const a = m[p][k], b = m[q][k]; m[p][k] = c * a - sn * b; m[q][k] = sn * a + c * b; }
    for (let k = 0; k < 3; k++) { const a = v[k][p], b = v[k][q]; v[k][p] = c * a - sn * b; v[k][q] = sn * a + c * b; }
  }
  const order = [0, 1, 2].sort((a, b) => m[b][b] - m[a][a]), ax = order.map((o) => [v[0][o], v[1][o], v[2][o]]);
  // keep the hand: the third axis is the cross product of the first two
  ax[2] = [ax[0][1] * ax[1][2] - ax[0][2] * ax[1][1], ax[0][2] * ax[1][0] - ax[0][0] * ax[1][2], ax[0][0] * ax[1][1] - ax[0][1] * ax[1][0]];
  const dot = (a: Atom, e: number[]) => a.x * e[0] + a.y * e[1] + a.z * e[2];
  return { ...s, atoms: s.atoms.map((a) => ({ ...a, x: dot(a, ax[0]), y: dot(a, ax[1]), z: dot(a, ax[2]) })) };
}

/** The mirror image of a shape. */
export const mirror = (s: Shape): Shape => ({ ...s, atoms: s.atoms.map((a) => ({ ...a, x: -a.x })) });
/** R or S at a stereocentre whose three highest-ranking neighbours are given in order (the fourth is a hydrogen). */
export function hand(s: Shape, centre: number, ranked: [number, number, number]): 'R' | 'S' {
  const at = (h: number) => s.atoms.find((a) => a.el !== 'H' && a.heavy === h)!, c = at(centre);
  const [a, b, d] = ranked.map((h) => { const q = at(h); return [q.x - c.x, q.y - c.y, q.z - c.z]; });
  const triple = a[0] * (b[1] * d[2] - b[2] * d[1]) - a[1] * (b[0] * d[2] - b[2] * d[0]) + a[2] * (b[0] * d[1] - b[1] * d[0]);
  return triple < 0 ? 'R' : 'S';
}
const SUB = '₀₁₂₃₄₅₆₇₈₉';
/** The molecular formula, carbon and hydrogen first: C₂H₆O. */
export function formula(smiles: string): string {
  const count: Record<string, number> = {};
  for (const a of parse(smiles).atoms) count[a.el] = (count[a.el] ?? 0) + 1;
  const els = Object.keys(count).sort((x, y) => (x === 'C' ? -2 : x === 'H' ? -1 : 0) - (y === 'C' ? -2 : y === 'H' ? -1 : 0) || x.localeCompare(y));
  return els.map((e) => e + (count[e] > 1 ? String(count[e]).split('').map((d) => SUB[+d]).join('') : '')).join('');
}

export interface Mol { smiles: string; name: Bi; bp?: number; /** two heavy atoms that sit on the same side of a double bond */ cis?: [number, number]; /** heavy atoms of the group to light up */ glow?: number[]; group?: Bi; note?: Bi; }
const m = (smiles: string, en: string, de: string, bp?: number, extra: Partial<Mol> = {}): Mol => ({ smiles, name: { en, de }, bp, ...extra });
export const MOLS: Record<string, Mol> = {
  c1: m('C', 'Methane', 'Methan', -162), c2: m('CC', 'Ethane', 'Ethan', -89), c3: m('CCC', 'Propane', 'Propan', -42), c4: m('CCCC', 'Butane', 'Butan', -1),
  c5: m('CCCCC', 'Pentane', 'Pentan', 36), c6: m('CCCCCC', 'Hexane', 'Hexan', 69), c7: m('CCCCCCC', 'Heptane', 'Heptan', 98), c8: m('CCCCCCCC', 'Octane', 'Octan', 126),
  isooctane: m('CC(C)(C)CC(C)C', '2,2,4-Trimethylpentane (“iso-octane”)', '2,2,4-Trimethylpentan („Isooctan“)', 99, { glow: [0, 1, 4, 5, 7] }),
  isobutane: m('CC(C)C', 'Methylpropane', 'Methylpropan', -12), isopentane: m('CC(C)CC', 'Methylbutane', 'Methylbutan', 28), neopentane: m('CC(C)(C)C', 'Dimethylpropane', 'Dimethylpropan', 10),
  ethanol: m('CCO', 'Ethanol', 'Ethanol', 78, { glow: [2], group: { en: 'hydroxy group, –OH: an alcohol', de: 'Hydroxygruppe, –OH: ein Alkohol' } }),
  ethanal: m('CC=O', 'Ethanal', 'Ethanal', 20, { glow: [1, 2], group: { en: 'aldehyde group, –CHO: an aldehyde', de: 'Aldehydgruppe, –CHO: ein Aldehyd' } }),
  acetic: m('CC(=O)O', 'Ethanoic acid (acetic acid)', 'Ethansäure (Essigsäure)', 118, { glow: [1, 2, 3], group: { en: 'carboxy group, –COOH: a carboxylic acid', de: 'Carboxygruppe, –COOH: eine Carbonsäure' } }),
  ethylamine: m('CCN', 'Ethylamine', 'Ethylamin', 17, { glow: [2], group: { en: 'amino group, –NH₂: an amine', de: 'Aminogruppe, –NH₂: ein Amin' } }),
  ether: m('COC', 'Dimethyl ether', 'Dimethylether', -25, { glow: [1], group: { en: 'an oxygen between two carbons: an ether', de: 'ein Sauerstoff zwischen zwei Kohlenstoffatomen: ein Ether' } }),
  chfclbr: m('C(F)(Cl)Br', 'Bromochlorofluoromethane', 'Bromchlorfluormethan'), ch2clbr: m('C(Cl)Br', 'Bromochloromethane', 'Bromchlormethan'),
  carvone: m('CC1=CCC(CC1=O)C(C)=C', 'Carvone', 'Carvon', 231),
  cyclohexene: m('C1=CCCCC1', 'Cyclohexene', 'Cyclohexen', 83, { glow: [0, 1], note: { en: 'One double bond: 134 pm. The single bonds: about 150 pm.', de: 'Eine Doppelbindung: 134 pm. Die Einfachbindungen: etwa 150 pm.' } }),
  benzene: m('c1ccccc1', 'Benzene', 'Benzol', 80, { note: { en: 'All six bonds in the ring are equal: 139 pm.', de: 'Alle sechs Bindungen im Ring sind gleich: 139 pm.' } }),
  dibromide: m('BrC1CCCCC1Br', '1,2-Dibromocyclohexane', '1,2-Dibromcyclohexan', undefined, { glow: [0, 7] }),
  vanillin: m('COc1cc(C=O)ccc1O', 'Vanillin', 'Vanillin', undefined, { glow: [2, 3, 4, 7, 8, 9] }),
  aspirin: m('CC(=O)Oc1ccccc1C(=O)O', 'Acetylsalicylic acid (aspirin)', 'Acetylsalicylsäure (Aspirin)', undefined, { glow: [4, 5, 6, 7, 8, 9] }),
  paracetamol: m('CC(=O)Nc1ccc(O)cc1', 'Paracetamol', 'Paracetamol', undefined, { glow: [4, 5, 6, 7, 9, 10] }),
  styrene: m('C=Cc1ccccc1', 'Styrene', 'Styrol', 145, { glow: [2, 3, 4, 5, 6, 7] }),
  // module 10: reactions
  ethene: m('C=C', 'Ethene', 'Ethen', -104, { glow: [0, 1] }), water: m('O', 'Water', 'Wasser', 100), h2: m('HH', 'Hydrogen', 'Wasserstoff'),
  cl2: m('ClCl', 'Chlorine', 'Chlor'), hcl: m('Cl', 'Hydrogen chloride', 'Chlorwasserstoff'), chloromethane: m('CCl', 'Chloromethane', 'Chlormethan', -24, { glow: [1] }),
  bromomethane: m('CBr', 'Bromomethane', 'Brommethan', 4, { glow: [0] }), methanol: m('CO', 'Methanol', 'Methanol', 65, { glow: [1] }),
  tbutyl: m('CC(C)(C)Br', '2-Bromo-2-methylpropane', '2-Brom-2-methylpropan', 73, { glow: [1] }),
  hexene: m('CCC=CCC', 'cis-Hex-3-ene', 'cis-Hex-3-en', 66, { glow: [2, 3], cis: [1, 4] }),
  butanoic: m('CCCC(=O)O', 'Butanoic acid', 'Butansäure', 164, { glow: [3, 4, 5], group: { en: 'carboxy group, –COOH', de: 'Carboxygruppe, –COOH' } }),
  ester: m('CCCC(=O)OCC', 'Ethyl butanoate', 'Butansäureethylester', 121, { glow: [3, 4, 5], group: { en: 'ester group, –COO–: an ester', de: 'Estergruppe, –COO–: ein Ester' } }),
  banana: m('CC(=O)OCCC(C)C', '3-Methylbutyl ethanoate', 'Essigsäure-3-methylbutylester', 142, { glow: [1, 2, 3] }),
  glycine: m('NCC(=O)O', 'Glycine', 'Glycin', undefined, { glow: [0, 2, 3, 4] }), alanine: m('CC(N)C(=O)O', 'Alanine', 'Alanin', undefined, { glow: [2, 3, 4, 5] }),
  dipeptide: m('NCC(=O)NC(C)C(=O)O', 'Glycylalanine (a dipeptide)', 'Glycylalanin (ein Dipeptid)', undefined, { glow: [2, 3, 4], group: { en: 'peptide bond, –CO–NH–', de: 'Peptidbindung, –CO–NH–' } }),
  isoamyl: m('CC(C)CCO', '3-Methylbutan-1-ol', '3-Methylbutan-1-ol', 131, { glow: [5] }),
  pe2: m('CCCC', 'A chain of 2 ethene units', 'Eine Kette aus 2 Ethen-Einheiten'), pe3: m('CCCCCC', 'A chain of 3 ethene units', 'Eine Kette aus 3 Ethen-Einheiten'), pe4: m('CCCCCCCC', 'A chain of 4 ethene units', 'Eine Kette aus 4 Ethen-Einheiten'),
  pe5: m('CCCCCCCCCC', 'A chain of 5 ethene units', 'Eine Kette aus 5 Ethen-Einheiten'), pe6: m('CCCCCCCCCCCC', 'A chain of 6 ethene units', 'Eine Kette aus 6 Ethen-Einheiten'),
};
