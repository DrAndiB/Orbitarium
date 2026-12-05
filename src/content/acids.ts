// Acid–base data for the pH Bench (units 26–30, The Lemon). All values at 25 °C.
// Sources: CRC Handbook of Chemistry and Physics (acetic acid pKa 4.756, so Ka = 1.75 · 10⁻⁵; ion product of water
// pKw 13.995, taken as Kw = 1.0 · 10⁻¹⁴; M(CH₃COOH) = 60.05 g/mol). Table vinegar is sold with 5 g of acetic acid
// per 100 mL (EU: at least 5 %), which is 50 g/L ÷ 60.05 g/mol = 0.833 mol/L. Everyday pH values are typical
// textbook figures (lemon juice 2.2–2.4, black coffee 5.0, milk 6.5–6.9, blood 7.35–7.45, sea water about 8,
// household ammonia about 11.5): they vary from sample to sample, so texts say "about".
import type { Bi } from '../i18n';

export const KW = 1.0e-14;
export const KA_ACETIC = 1.75e-5;
export const M_ACETIC = 60.05;

/** What is in the beaker: volume in mL, amounts in mol. Sodium acetate is `hac` and `naoh` in equal amounts. */
export interface Sol { mL: number; hcl: number; naoh: number; hac: number; }

/** pH from the charge balance [H₃O⁺] + [Na⁺] = [OH⁻] + [Cl⁻] + [CH₃COO⁻], solved by bisection (no approximations). */
export function pH(s: Sol): number {
  const V = s.mL / 1000, na = s.naoh / V, cl = s.hcl / V, w = s.hac / V;
  const f = (p: number) => { const h = 10 ** -p; return h + na - KW / h - cl - (w * KA_ACETIC) / (KA_ACETIC + h); };
  let lo = -1, hi = 15;   // f falls as pH rises
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (f(mid) > 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

export type PresetId = 'water' | 'hcl' | 'hcl2' | 'hac' | 'buffer' | 'vinegar' | 'vinegar2';
/** Ready-made beakers. `vinegar`: 10 mL of 5 % table vinegar made up to 50 mL; `vinegar2`: the same with 10 %. */
export const PRESETS: Record<PresetId, { sol: Sol; name: Bi; what: Bi }> = {
  water: { sol: { mL: 100, hcl: 0, naoh: 0, hac: 0 }, name: { en: 'Pure water', de: 'Reines Wasser' }, what: { en: '100 mL', de: '100 mL' } },
  hcl: { sol: { mL: 100, hcl: 0.01, naoh: 0, hac: 0 }, name: { en: 'Hydrochloric acid', de: 'Salzsäure' }, what: { en: '100 mL, 0.1 mol/L', de: '100 mL, 0,1 mol/L' } },
  hcl2: { sol: { mL: 100, hcl: 0.001, naoh: 0, hac: 0 }, name: { en: 'Hydrochloric acid', de: 'Salzsäure' }, what: { en: '100 mL, 0.01 mol/L', de: '100 mL, 0,01 mol/L' } },
  hac: { sol: { mL: 100, hcl: 0, naoh: 0, hac: 0.01 }, name: { en: 'Acetic acid', de: 'Essigsäure' }, what: { en: '100 mL, 0.1 mol/L', de: '100 mL, 0,1 mol/L' } },
  buffer: { sol: { mL: 100, hcl: 0, naoh: 0.01, hac: 0.02 }, name: { en: 'Buffer', de: 'Puffer' }, what: { en: '100 mL: acetic acid and sodium acetate, 0.1 mol/L each', de: '100 mL: Essigsäure und Natriumacetat, je 0,1 mol/L' } },
  vinegar: { sol: { mL: 50, hcl: 0, naoh: 0, hac: 0.00833 }, name: { en: 'Table vinegar', de: 'Tafelessig' }, what: { en: '10 mL of vinegar, made up to 50 mL with water', de: '10 mL Essig, mit Wasser auf 50 mL aufgefüllt' } },
  vinegar2: { sol: { mL: 50, hcl: 0, naoh: 0, hac: 0.01665 }, name: { en: 'The bottle without a label', de: 'Die Flasche ohne Etikett' }, what: { en: '10 mL of it, made up to 50 mL with water', de: '10 mL davon, mit Wasser auf 50 mL aufgefüllt' } },
};

/** Everyday marks on the pH scale (typical values, see the sources above). */
export const EVERYDAY: { pH: number; name: Bi }[] = [
  { pH: 2.3, name: { en: 'lemon juice', de: 'Zitronensaft' } },
  { pH: 5, name: { en: 'coffee', de: 'Kaffee' } },
  { pH: 7.4, name: { en: 'blood', de: 'Blut' } },
  { pH: 11.5, name: { en: 'ammonia cleaner', de: 'Salmiakgeist' } },
];
