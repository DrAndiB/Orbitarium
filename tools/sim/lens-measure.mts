// Measures the lens model of the pH Bench: how many weak acid / base molecules are ionised on average, how often a
// proton changes hands, and how long the strong cases take.  npx tsx tools/sim/lens-measure.mts
import { LensSim, WEAK, type Counts, type Kind } from '../../src/sim/acidLens';
function run(name: string, counts: Counts, watch: Kind, secs: number, fwd: string) {
  const res: string[] = [];
  for (const seed of [7, 8, 9]) {
    const s = new LensSim(); s.reset(counts, seed);
    let sum = 0, n = 0, max = 0, zeroAt = -1;
    for (let t = 0; t < secs; t += 1 / 120) { s.step(1 / 120); const c = s.count(watch); sum += c; n++; max = Math.max(max, c); if (zeroAt < 0 && c === 0 && t > 1) zeroAt = t; }
    res.push(`mean ${(sum / n).toFixed(2)} max ${max} ${fwd} ${s.fired[fwd] ?? 0}x in ${secs}s first-zero ${zeroAt.toFixed(1)}s`);
  }
  console.log(name, '(' + watch + '):', res.join(' | '));
}
console.log('WEAK', WEAK);
run('acetic 12', { HAc: 12, H2O: 16 }, 'H3O', 300, 'weak');
run('ammonia 8', { NH3: 8, H2O: 16 }, 'OH', 300, 'base');
run('HCl 8', { HCl: 8, H2O: 16 }, 'HCl', 60, 'strong');
run('neutralise', { H3O: 6, Cl: 6, Mg: 3, OH: 6, H2O: 8 }, 'H3O', 120, 'neutral');
run('buffer +3', { HAc: 6, Ac: 6, Na: 6, H3O: 3, Cl: 3, H2O: 8 }, 'H3O', 120, 'weak-back');
