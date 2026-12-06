// Redox data for the Cell Bench (units 31–34, The Battery). Standard reduction potentials at 25 °C from the CRC
// Handbook of Chemistry and Physics (Zn²⁺/Zn −0.76 V, Fe²⁺/Fe −0.45 V, Cu²⁺/Cu +0.34 V, Ag⁺/Ag +0.80 V;
// O₂ + 2 H₂O + 4 e⁻ → 4 OH⁻ +0.40 V), molar masses from the same source, Faraday constant 96 485 C/mol.
import type { Bi } from '../i18n';

export type Metal = 'Zn' | 'Fe' | 'Cu' | 'Ag';
export const FARADAY = 96485;
export const E_OXYGEN = 0.40;
export const METALS: Record<Metal, { E: number; z: number; M: number; ion: string; name: Bi; ions: Bi; color: number; sol: number; solOp: number }> = {
  Zn: { E: -0.76, z: 2, M: 65.38, ion: 'Zn²⁺', name: { en: 'zinc', de: 'Zink' }, ions: { en: 'zinc ions', de: 'Zink-Ionen' }, color: 0x9fb0c6, sol: 0xa9c4ef, solOp: 0.3 },
  Fe: { E: -0.45, z: 2, M: 55.85, ion: 'Fe²⁺', name: { en: 'iron', de: 'Eisen' }, ions: { en: 'iron ions', de: 'Eisen-Ionen' }, color: 0x6f7682, sol: 0xa8d49c, solOp: 0.42 },
  Cu: { E: 0.34, z: 2, M: 63.55, ion: 'Cu²⁺', name: { en: 'copper', de: 'Kupfer' }, ions: { en: 'copper ions', de: 'Kupfer-Ionen' }, color: 0xcf7a45, sol: 0x2f86e6, solOp: 0.62 },
  Ag: { E: 0.80, z: 1, M: 107.87, ion: 'Ag⁺', name: { en: 'silver', de: 'Silber' }, ions: { en: 'silver ions', de: 'Silber-Ionen' }, color: 0xe6eaf2, sol: 0xa9c4ef, solOp: 0.3 },
};
/** Real cells. Voltages are the usual nominal values per cell: alkaline 1.5 V, lead–acid 2.05 V (from the standard
 *  potentials PbSO₄/Pb −0.36 V and PbO₂/PbSO₄ +1.69 V), lithium-ion with cobalt oxide 3.7 V. Li⁺/Li: −3.04 V. */
export const CHEMS: Record<string, { name: Bi; E: number; neg: Bi; pos: Bi; eqNeg: string; eqPos: string; colors: [number, number] }> = {
  alkaline: { name: { en: 'Alkaline cell', de: 'Alkali-Mangan-Zelle' }, E: 1.5, neg: { en: 'zinc', de: 'Zink' }, pos: { en: 'manganese dioxide', de: 'Mangandioxid' },
    eqNeg: 'Zn + 2 OH⁻ → ZnO + H₂O + 2 e⁻', eqPos: '2 MnO₂ + H₂O + 2 e⁻ → Mn₂O₃ + 2 OH⁻', colors: [0x9fb0c6, 0x3a3432] },
  lead: { name: { en: 'Lead–acid cell', de: 'Bleiakku-Zelle' }, E: 2.05, neg: { en: 'lead', de: 'Blei' }, pos: { en: 'lead dioxide', de: 'Bleidioxid' },
    eqNeg: 'Pb + SO₄²⁻ → PbSO₄ + 2 e⁻', eqPos: 'PbO₂ + 4 H⁺ + SO₄²⁻ + 2 e⁻ → PbSO₄ + 2 H₂O', colors: [0x7c8291, 0x5a3b2e] },
  liion: { name: { en: 'Lithium-ion cell', de: 'Lithium-Ionen-Zelle' }, E: 3.7, neg: { en: 'graphite holding lithium', de: 'Graphit mit eingelagertem Lithium' }, pos: { en: 'cobalt oxide', de: 'Cobaltoxid' },
    eqNeg: 'LiC₆ → C₆ + Li⁺ + e⁻', eqPos: 'CoO₂ + Li⁺ + e⁻ → LiCoO₂', colors: [0x30343c, 0x24406e] },
};
/** Voltage of a cell of two metals in solutions of their own ions (standard conditions). */
export const cellVoltage = (a: Metal, b: Metal) => Math.abs(METALS[a].E - METALS[b].E);
/** The half-equation of a metal, as oxidation (metal gives electrons) or reduction, with its oxidation states. */
export function half(m: Metal, oxidation: boolean, electrons = METALS[m].z): string {
  const k = METALS[m], n = electrons / k.z, c = n === 1 ? '' : n + ' ', e = `${electrons === 1 ? '' : electrons + ' '}e⁻`;
  return oxidation ? `${c}${m} → ${c}${k.ion} + ${e}   (0 → +${k.z})` : `${c}${k.ion} + ${e} → ${c}${m}   (+${k.z} → 0)`;
}
