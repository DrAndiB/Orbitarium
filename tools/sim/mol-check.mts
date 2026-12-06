// Checks the Molecule Viewer's shapes: formula, residual error of the 3D placing (Å), and the hand of carvone.
//   npx tsx tools/sim/mol-check.mts
import { MOLS, embed, formula, hand, mirror } from '../../src/content/organic';
let bad = 0;
for (const [id, mol] of Object.entries(MOLS)) {
  const s = embed(mol.smiles), flag = s.error > 0.12 ? '  <-- high' : '';
  if (flag) bad++;
  console.log(id.padEnd(12), formula(mol.smiles).padEnd(10), `${s.atoms.length} atoms`, `error ${s.error.toFixed(3)}${flag}`);
}
const c = embed(MOLS.carvone.smiles);
console.log('carvone as placed:', hand(c, 4, [8, 5, 3]), '· mirrored:', hand(mirror(c), 4, [8, 5, 3]));
console.log(bad ? `${bad} shapes with a high error` : 'All shapes fine');
