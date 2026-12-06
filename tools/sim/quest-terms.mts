// Lists the Observatory's terms as the app derives them from the bold words in content.ts, and how often each is
// linked later on.  npx tsx tools/sim/quest-terms.mts [en|de] [--all]
import { MISSIONS } from '../../src/quest/content';
import { glossary, splitTerms, posOf } from '../../src/quest/terms';
const lang = (process.argv[2] === 'de' ? 'de' : 'en') as 'en' | 'de', all = process.argv.includes('--all');
const g = glossary(lang), uses = new Map<string, number>();
MISSIONS.forEach((m) => {
  const texts: [string, number][] = [...m.brief.map((t): [string, number] => [t[lang], posOf(m, -1)]), [m.reflect[lang], posOf(m, 9)], [m.log[lang], posOf(m, 9)], [m.fact[lang], posOf(m, 9)]];
  m.stages.forEach((s, k) => texts.push([s.goal[lang], posOf(m, k)], [s.hint[lang], posOf(m, k)], [s.found[lang].replace(/\*\*[^*]+\*\*/g, ' '), posOf(m, k + 0.5)]));
  for (const [t, pos] of texts) for (const piece of splitTerms(t, lang, pos)) if (typeof piece !== 'string') uses.set(piece.term.term, (uses.get(piece.term.term) ?? 0) + 1);
});
console.log(`${g.terms.length} terms (${lang}), ${[...uses.values()].reduce((a, b) => a + b, 0)} later mentions linked`);
for (const t of g.terms) if (all || t.def.length < 60 || !uses.get(t.term)) console.log(`${t.term.padEnd(26)} [${t.mission}] ${uses.get(t.term) ?? 0}×  ${t.def.slice(0, 150)}`);
