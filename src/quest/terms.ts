// Terms of the Observatory. A term is whatever a mission's "found" text prints in bold; its explanation is the
// sentence it was introduced in (with the sentence before it when that one only points back). From then on, in
// that mission's later stages and in every later mission, the term is underlined with dots and can be tapped: a
// small card repeats the sentence and names the mission it comes from. Nothing is written twice: the glossary is
// read out of content.ts, so a new mission adds its terms by itself. `npx tsx tools/sim/quest-terms.mts` lists them.
import { MISSIONS, type Mission } from './content';
import type { Bi, Lang } from '../i18n';

export interface Term { term: string; def: string; mission: string; /** where in the course it was introduced */ pos: number; }
/** Place of a text in the course: missions in order, ten steps each; stage k is k, its found text k + 0.5. */
export const posOf = (m: Mission, step: number) => MISSIONS.indexOf(m) * 10 + step;
const POINTS_BACK = /^(That|This|Such|These|Those|It|Its|Hence|Both|Das|Dies|Diese|Dieser|Dieses|Solche|So|Daher|Ein solche[rs]?|Eine solche|Beide|Chemists|Man)\b/;

function build(lang: Lang): Term[] {
  const out: Term[] = [], seen = new Set<string>();
  MISSIONS.forEach((m, mi) => m.stages.forEach((s, k) => {
    const sentences = s.found[lang].split(/(?<=[.!?])\s+/);
    sentences.forEach((sen, i) => {
      for (const hit of sen.matchAll(/\*\*([^*]+)\*\*/g)) {
        const term = hit[1], key = term.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        const lead = i > 0 && (POINTS_BACK.test(sen) || sen.length < 70) ? sentences[i - 1] + ' ' : '';
        out.push({ term, def: lead + sen, mission: m.id, pos: mi * 10 + k + 0.5 });
      }
    });
  }));
  return out;
}
const cache: Partial<Record<Lang, { terms: Term[]; re: RegExp; by: Map<string, Term> }>> = {};
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** All terms of a language, with one pattern that finds them (longest first) and their plain plural or case endings. */
export function glossary(lang: Lang) {
  if (cache[lang]) return cache[lang]!;
  const terms = build(lang), by = new Map<string, Term>(), forms: string[] = [];
  for (const t of terms) {
    const base = [t.term];
    // German plurals in bold ("Ionen", "Enantiomere") are also met in the singular
    if (lang === 'de' && /[a-zäöü]{4,}(en|e)$/.test(t.term)) base.push(t.term.replace(/(en|e)$/, ''));
    for (const b of base) if (!by.has(b.toLowerCase())) { by.set(b.toLowerCase(), t); forms.push(b); }
  }
  forms.sort((a, b) => b.length - a.length);
  const tail = lang === 'de' ? '(?:en|es|er|e|n|s)?' : '(?:es|s)?';
  // not inside a compound written with a hyphen or dash ("lead–acid", "Zink-Ionen")
  const re = new RegExp(`(?<![\\p{L}\\p{N}\\-–])(${forms.map(esc).join('|')})${tail}(?![\\p{L}\\p{N}\\-–])`, 'giu');
  return (cache[lang] = { terms, re, by });
}

/** The pieces of a plain stretch of text: strings, and terms introduced before `pos` (with the text as written). */
export function splitTerms(text: string, lang: Lang, pos: number): (string | { shown: string; term: Term })[] {
  const g = glossary(lang), out: (string | { shown: string; term: Term })[] = [];
  let last = 0;
  for (const hit of text.matchAll(g.re)) {
    const term = g.by.get(hit[1].toLowerCase());
    // a German noun is only itself with a capital letter ("Base", not "base")
    if (!term || term.pos >= pos || (lang === 'de' && /^[A-ZÄÖÜ]/.test(term.term) && !/^[A-ZÄÖÜ]/.test(hit[0]))) continue;
    if (hit.index! > last) out.push(text.slice(last, hit.index));
    out.push({ shown: hit[0], term });
    last = hit.index! + hit[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
export const termTitle = (t: Term): Bi => MISSIONS.find((m) => m.id === t.mission)!.title;
