// Data for module 6 (rates and equilibrium, units 21–25) and the Reaction Box.
// Sources: NO + O₃ → NO₂ + O₂: Ea about 10 kJ/mol, ΔH about −200 kJ/mol (general-chemistry textbook values, e.g.
// Ebbing/Gammon, General Chemistry, ch. 14 exercises). Hydrogen peroxide: Ea about 75 kJ/mol uncatalysed, about
// 56 kJ/mol with iodide (Moelwyn-Hughes, quoted in the MIT OpenCourseWare demonstration notes and in RSC Education,
// "Investigating activation energies"), about 49 kJ/mol on platinum and below 8 kJ/mol with catalase (Purdue
// University chemistry demonstration sheets 19.6; school measurements of catalase give 15–23 kJ/mol, RSC Education).
// 2 NO₂ ⇌ N₂O₄ and N₂ + 3 H₂ ⇌ 2 NH₃: thermo.ts (OpenStax Chemistry 2e, Appendix G).
import { dH, dS } from './thermo';

export const R = 8.314;   // J/(mol·K)
export const kelvin = (celsius: number) => celsius + 273.15;

export type ReactId = 'no-o3' | 'h2o2' | 'n2o4';
export interface Catalyst { id: string; name: { en: string; de: string }; ea: number; }
export interface KineticReaction {
  id: ReactId;
  equation: string;                       // with {{…}}-free plain formulas, e.g. 'NO + O3 → NO2 + O2'
  name: { en: string; de: string };
  /** activation energy of the forward reaction, kJ/mol */
  ea: number;
  /** reaction enthalpy as written, kJ/mol */
  dH: number;
  reversible: boolean;
  catalysts: Catalyst[];
}

export const KINETICS: Record<ReactId, KineticReaction> = {
  'no-o3': { id: 'no-o3', equation: 'NO + O3 → NO2 + O2', name: { en: 'Nitric oxide and ozone', de: 'Stickstoffmonoxid und Ozon' }, ea: 10, dH: -200, reversible: false, catalysts: [] },
  h2o2: {
    id: 'h2o2', equation: '2 H2O2 → 2 H2O + O2', name: { en: 'Hydrogen peroxide breaks down', de: 'Wasserstoffperoxid zerfällt' }, ea: 75, dH: Math.round(dH('h2o2') * 10) / 10, reversible: false,
    catalysts: [
      { id: 'iodide', name: { en: 'iodide ions', de: 'Iodid-Ionen' }, ea: 56 },
      { id: 'platinum', name: { en: 'platinum', de: 'Platin' }, ea: 49 },
      { id: 'catalase', name: { en: 'catalase (an enzyme)', de: 'Katalase (ein Enzym)' }, ea: 8 },
    ],
  },
  n2o4: { id: 'n2o4', equation: '2 NO2 ⇌ N2O4', name: { en: 'Nitrogen dioxide pairs up', de: 'Stickstoffdioxid dimerisiert' }, ea: 0, dH: Math.round(dH('no2-dimer') * 10) / 10, reversible: true, catalysts: [] },
};

/** Fraction of collisions with at least the activation energy (line-of-centres model): e^(−Ea/RT). Ea in kJ/mol, T in K. */
export const fraction = (ea: number, T: number) => Math.exp((-ea * 1000) / (R * T));
/** How many times faster a reaction runs when its barrier drops from ea1 to ea2 at temperature T (same collision factor). */
export const speedup = (ea1: number, ea2: number, T: number) => fraction(ea2, T) / fraction(ea1, T);
/** Factor by which the rate grows from T1 to T2 for a barrier ea (Arrhenius, same A). */
export const rateRatio = (ea: number, T1: number, T2: number) => fraction(ea, T2) / fraction(ea, T1);
/** Equilibrium constant K (relative to 1 bar) of a thermo.ts reaction at T in K, with ΔH and ΔS taken as constant. */
export const Keq = (thermoId: string, T: number) => Math.exp(-(dH(thermoId) * 1000 - T * dS(thermoId)) / (R * T));
