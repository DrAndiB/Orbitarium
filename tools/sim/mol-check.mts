// Checks the Molecule Viewer's shapes: formula, residual error of the 3D placing (Å), and the hand of carvone.
//   npx tsx tools/sim/mol-check.mts
import { MOLS, embed, formula, hand, mirror } from '../../src/content/organic';
let bad = 0;
for (const [id, mol] of Object.entries(MOLS)) {
  const s = embed(mol.smiles, mol.cis), flag = s.error > 0.12 ? '  <-- high' : '';
  if (flag) bad++;
  console.log(id.padEnd(12), formula(mol.smiles).padEnd(10), `${s.atoms.length} atoms`, `error ${s.error.toFixed(3)}${flag}`);
}
const c = embed(MOLS.carvone.smiles);
console.log('carvone as placed:', hand(c, 4, [8, 5, 3]), '· mirrored:', hand(mirror(c), 4, [8, 5, 3]));
console.log(bad ? `${bad} shapes with a high error` : 'All shapes fine');
// flat rings: how far the ring atoms of benzene stand out of their own plane (z after settling), in Å
const bz = embed(MOLS.benzene.smiles);
console.log('benzene thickness:', Math.max(...bz.atoms.map((a) => Math.abs(a.z))).toFixed(3), 'Å · ring C–C:', Math.hypot(bz.atoms[0].x - bz.atoms[1].x, bz.atoms[0].y - bz.atoms[1].y, bz.atoms[0].z - bz.atoms[1].z).toFixed(2), 'Å');
