// Unit 24 — Dynamic equilibrium, on the Reaction Box (2 NO₂ ⇌ N₂O₄).
// Numbers from the app: kinetics.ts / thermo.ts as listed in docs/process/batch-21-25.md: pairing up has
// ΔH −55.3 kJ/mol; K (relative to 1 bar, ΔH and ΔS taken as constant) 169 at −20 °C, 25 at 0 °C, 3.2 at 25 °C,
// 0.57 at 50 °C, 0.036 at 100 °C. Diamond → graphite: ΔG(298) = −2.9 kJ/mol (thermo.ts, unit 20).
// Reaction Box, steady states (docs/process/batch-21-25.md, "The Reaction Box as built", and a check of reactSim.ts
// over six seeded runs each, averaged from 60 to 120 s): with 40 NO₂ about 8 NO₂ + 16 N₂O₄ at 25 °C (2 + 19 at −20 °C,
// 32 + 4 at 100 °C); with 20 NO₂ about 6 + 7 (5.2 + 7.4 from NO₂, 4.2 + 7.9 from N₂O₄); with 10 NO₂ about 4 + 3. Every
// pair of counts satisfies NO₂ + 2 · N₂O₄ = the starting number of NO₂. A single run wanders by two or three. With 20 NO₂ about one reaction in each direction per 10 s at equilibrium (four times
// that with the model catalyst). Settles in 10–15 s at 25 °C, 3–5 s with the model catalyst, about 25 s at −20 °C.
// Fetched sources for everything else:
// - The NO₂/N₂O₄ tube: "the tube in ice water becomes a light yellow color", "the tube in boiling water becomes a dark
//   brown color" (Harvard Natural Sciences Lecture Demonstrations, "Effect of Temperature on Nitrogen Dioxide
//   Equilibrium", sciencedemonstrations.fas.harvard.edu); "NO2 is brown and N2O4 is colorless", "The intensity of the
//   brown color decreases as the temperature decreases" (Purdue demonstration sheet 21.1, chemed.chem.purdue.edu).
// - Sparkling water: in the sealed bottle CO₂ molecules leave the water and return to it and "the rates of departure
//   and return are equal"; once the top is off, the drink loses its gas and goes flat (Louis Bloomfield, How Everything
//   Works, howeverythingworks.org/?p=1504). "The CO₂ above the liquid and the CO₂ dissolved in the liquid reach
//   chemical equilibrium" (The Conversation, "The bubbly chemistry behind carbonated beverages").
// - Pressure in soft-drink bottles: sodas "generally contain pressures between 2.7 and 4.7 bar" (ChemEd X, "What Is
//   the Pressure Inside a Bottle of Soda?", chemedx.org).
// - CO₂ in air: 426 ppm, monthly mean at Mauna Loa for September 2026 (NOAA Global Monitoring Laboratory,
//   gml.noaa.gov/ccgg/trends); the unit says 0.04 %.
// - "You get exactly the same equilibrium mixture irrespective of which side of the equation you start from"; closed
//   system: "Nothing can be added to the system or taken away from it apart from energy" (Jim Clark, chemguide,
//   "An introduction to chemical equilibria").
// The car park in the idea is a comparison for constant numbers with constant exchange; it is not a closed system,
// and the text does not use it for that point.
import type { Bi } from '../i18n';
import type { ChoiceItem, FlawItem, EstimateItem } from './items';
import type { Idea } from './unit06';
import type { UnitContent } from './unitTypes';

const b = (en: string, de: string): Bi => ({ en, de });
const any = (...parts: (string | RegExp)[]) => new RegExp(parts.map((p) => `(?:${typeof p === 'string' ? p : p.source})`).join('|'));

// ---------- explain-back patterns ----------
// Clauses are split at " and " / " und " and at most commas, so no pattern needs words on both sides of one.
// The matcher lowercases the text, so the formula NO would read as the word "no": patterns use "no2" and "n2o4" only
// as optional context and never depend on them. A negation inside a match counts only when it is written out
// literally in the pattern ("no longer change", "nothing can escape").

// Idea 1: the reaction runs in both directions.
const BOTH_EN_CORE = any(
  /\b(both|two|either|opposite) (directions?|ways)\b/,
  /\brevers(ible|ibly|ed)\b|\b(reverse|back|backward) (reaction|direction|process|step)|\b(runs?|goes?|turns?|changes?|converts?|reacts?|switch\w*) back\b|\bbackwards?\b|\bback again\b/,
  /\b(fall|fell|break|broke|split|come|came)\w* (\w+ ){0,2}(apart|up|down)\b.{0,30}\bagain\b|\bapart again\b|\bagain into (two|2)\b|\b(fall|fell|break|broke|split)\w* (\w+ ){0,4}again\b/,
  /\b(keep|keeps|kept) (on )?(join\w*|pair\w*( up)?|form\w*) and (split\w*|fall\w* apart|break\w* (up|apart)|com\w* apart)/,
  /⇌|<=>|<->/);
const BOTH_DE_CORE = any(
  /(beide|beiden|zwei|entgegengesetzte\S*) richtungen/,
  /hinreaktion|rückreaktion|rückwärts|umkehrbar\S*|reversib\S*|zurückreagier\S*|reagier\S* (\S+ ){0,2}zurück|zurück (\S+ ){0,2}(reagier\S*|verwandel\S*|zerfall\S*)|wieder zurück/,
  /(zerf\S+|spalte\S+|trenn\S+|teil\S+) (\S+ ){0,3}wieder|wieder (\S+ ){0,3}(zerf\S+|auseinander|in zwei)/,
  /⇌|<=>|<->/);

// Idea 2: at equilibrium both reactions keep going, equally fast.
const TWO_EN = String.raw`(?:both|the two|two|forward|forwards|back|backward|backwards|reverse|opposite|joining|pairing|falling apart|splitting|formation|decomposition|each direction)`;
const EVEN_EN = String.raw`(?:equally fast|equally often|equally quick\w*|(?:the |at the |with the |at )?same (?:rate|speed|pace)|equal rates?|equal speeds?|just as (?:fast|often|quickly|many)|as fast as|as often as|as quickly as|balance\w*|cancel\w*|in step)`;
// A clause may go on to say that nothing has stopped, or that the amounts are not equal: the optional tails keep such
// a clause from being read as a negation of the idea.
const STILL_EN = String.raw`(?:.{0,80}(?:nothing has stopped|nothing stops|never stops|has not stopped|hasn't stopped|does not stop|doesn't stop|(?:amounts?|concentrations?|numbers?|colou?r|mixture) (?:\w+ ){0,2}(?:no longer changes|no longer change|do not change|does not change|don't change|doesn't change)))?`;
const STILL_DE = String.raw`(?:.{0,80}(?:nichts hat aufgehört|aufgehört hat nichts|nichts hört auf|hört nie auf|hört nicht auf|hat nicht aufgehört|(?:ändert|ändern|verändert|verändern) sich (?:\S+ ){0,4}nicht mehr))?`;
const UNEQUAL_EN = String.raw`(?:.{0,50}(?:not equal|not necessarily equal|not the same amount|not the same number|not the same size|need not be equal|not have to be equal|unequal))?`;
const UNEQUAL_DE = String.raw`(?:.{0,50}(?:nicht gleich groß|nicht gleich viel|nicht gleich|nicht unbedingt gleich|nicht dieselbe menge|ungleich))?`;
const WIDE = (u: string) => u.replace('{0,50}', '{0,110}');
const tail = (re: RegExp, t: string) => new RegExp(`(?:${re.source})${t}`);
const DYNAMIC_EN_CORE = any(
  `${TWO_EN}\\b.{0,60}${EVEN_EN}`,
  `${EVEN_EN}.{0,40}(?:in both directions|both ways|forwards? and back\\w*|as the (?:reverse|back|other)\\b)`,
  /\b(rates?|speeds?) (of (the )?(two|both) (reactions|directions|processes) )?(are|is|become|becomes|have become|get|gets|end up) (exactly )?(equal|the same|balanced|identical)\b/,
  /\b(rate|speed|v)\w* ?\(?(of the |of |for the )?(forward|forth|joining)\w*\)?.{0,25}(=|equals|is equal to|is the same as|matches).{0,30}(back|reverse|return|falling apart)/,
  /\bas many (\w+ ){0,3}(form|join|pair up|are made|are formed|appear)\w*( \w+){0,3} as (\w+ ){0,3}(fall|break|split|come|disappear|decompose|are lost|are used)/,
  /\b(the )?same (number|amount) (\w+ ){0,3}(join\w*|form\w*|pair\w*) as (\w+ ){0,3}(split\w*|fall\w*|break\w*|com\w* apart)/,
  /\bas many (\w+ ){0,3}(fall|break|split|come) (apart|up)( \w+){0,3} as (\w+ ){0,3}(form|join|pair|are made|are formed)/,
  /\b(both|the two|two) (reactions|directions|processes) (\w+ ){0,2}(keep|kept|still|continue|go on|carry on|are going on|are still)\b/,
  /\b(reactions?|joining|pairing|falling apart|molecules|particles|pairs)\b.{0,40}\b(keep|keeps|kept|continu\w+|carry on|carries on|go on|goes on|still) (on )?(going|running|happening|reacting|forming|joining|falling apart|taking place|react|form|join|fall apart)\b/,
  /\b(both|joining|pairing|falling apart|reactions?|pairs|molecules)\b.{0,40}\b(continu\w+|go on|goes on|carry on|carries on|keep happening|keeps happening)\b/,
  /\bnever stops?\b|\bnever stopped\b|\bnothing has stopped\b|\bnothing stops\b|\bhas not stopped\b|\bhasn't stopped\b|\bdoes not stop\b|\bdoesn't stop\b|\bdo not stop\b|\bdon't stop\b/);
const DYNAMIC_EN = tail(DYNAMIC_EN_CORE, STILL_EN + WIDE(UNEQUAL_EN));
const BOTH_EN = tail(BOTH_EN_CORE, STILL_EN);
const TWO_DE = String.raw`(?:beide\S*|die zwei|zwei|hin\S*|rück\S*|entgegengesetzt\S*|verbinden|zerfallen|zerfall|bildung|jede richtung)`;
const EVEN_DE = String.raw`(?:gleich schnell|gleich oft|gleich häufig|gleich\S* (?:geschwindigkeit|reaktionsgeschwindigkeit|tempo|rate)|genauso (?:schnell|oft|häufig|viele)|ebenso (?:schnell|oft|häufig|viele)|so schnell wie|so oft wie|halten sich die waage|gleichen sich aus|heben sich auf|im gleichschritt)`;
const DYNAMIC_DE_CORE = any(
  `${TWO_DE}.{0,60}${EVEN_DE}`,
  `${EVEN_DE}.{0,40}(?:in beide\\S* richtungen|hin und zurück|wie die (?:rückreaktion|andere))`,
  /(reaktionsgeschwindigkeit\S*|geschwindigkeit\S*|raten) (\S+ ){0,4}(sind|werden|ist|wird) (genau )?gleich/,
  /v ?\(?hin\)? ?= ?v ?\(?rück\)?|v_?hin ?= ?v_?rück/,
  /(genauso|ebenso|gleich|so) viele (\S+ ){0,3}(bilden|entstehen|verbinden|gebildet)\S*( \S+){0,3} wie (\S+ ){0,3}(zerf\S+|verschwind\S+|gespalten)/,
  /(genauso|ebenso|gleich|so) viele (\S+ ){0,3}(zerf\S+)( \S+){0,3} wie (\S+ ){0,3}(bilden|entstehen|verbinden|gebildet)\S*/,
  /(beide|die beiden|die zwei|hin- und rück|hin und rück)\s?(reaktion\S*|richtung\S*|vorgänge\S*) (laufen|gehen|finden) (\S+ ){0,4}(weiter|ab|statt)/,
  /(laufen|gehen|finden) (\S+ ){0,2}(beide|die beiden|die zwei|hin- und rück)\s?(reaktion\S*|richtung\S*|vorgänge\S*) (\S+ ){0,4}(weiter|ab|statt)/,
  /(genauso|ebenso|gleich|so) viele (\S+ ){0,3}wie (\S+ ){0,3}(zerf\S+|entstehen|sich bilden|gebildet werden|verschwinden)/,
  /(reaktion\S*|vorgänge|moleküle|teilchen|paare)\b.{0,40}(laufen|läuft|gehen|geht|reagieren|reagiert|finden|findet) (\S+ ){0,3}(weiter|weiterhin statt|ständig statt)/,
  /hört nie auf|hören nie auf|nichts hat aufgehört|nichts hört auf|hat nicht aufgehört|hört nicht auf|hören nicht auf|aufgehört hat nichts/);
const DYNAMIC_DE = tail(DYNAMIC_DE_CORE, STILL_DE + WIDE(UNEQUAL_DE));
const BOTH_DE = tail(BOTH_DE_CORE, STILL_DE);
// The misconception "at equilibrium the reaction has stopped" rules idea 2 out. A contra pattern is tested without the
// matcher's negation check, so it starts with a guard against the negated and the "only seems to" statements.
const STOPPED = {
  en: /^(?!.*(\bnot\b|n't|\bnever\b|\bnothing (has |had |really )?(stopp|ended|ceas|finish)|\bno (standstill|halt|stop|end)\b|\bmyth\b|\bwrong\b|\bseems?\b|\blooks?\b|\bappears?\b|as if|as though|although|even though)).*(\b(reactions?|both|everything|it|molecules|particles)\b.{0,40}\b(stops?(?! changing)|stopped(?! changing)|has ended|have ended|ends\b|is over|are over|ceas\w+|is finished|are finished|has finished|have finished|comes? to (a |an )?(halt|stop|standstill|end|rest))|\bnothing (happens|reacts|is happening|is reacting|more happens|goes on|is going on)\b|\bno (more |further )?reactions? (happens?|takes? place|occurs?|goes? on|any ?more|is going on|are going on)|\bno longer (react|reacts|reacting|happen|happens)\b)/,
  de: /^(?!.*(\bnicht\b|\bnie\b|falsch|scheint|\bsieht\b|\bwirkt\b|als ob|obwohl|nichts (hat |ist )?(aufgehört|gestoppt|angehalten|zum stillstand)|aufgehört hat nichts|kein\w* (stillstand|ende)\b)).*((reaktion\S*|beide|alles|\bsie\b|\bes\b|moleküle|teilchen)\b.{0,40}(hört auf|hören auf|aufgehört|gestoppt|stoppt|beendet|endet\b|zu ende|vorbei|stillstand|steht still|stehen still|zum erliegen|abgeschlossen|fertig)|nichts (passiert|reagiert|geschieht|läuft|mehr passiert|mehr reagiert)|keine reaktion\S* mehr|reagiert nichts mehr|reagieren keine)/,
};

// Idea 3: the amounts stay constant; they can be quite unequal.
const AMOUNT_EN = String.raw`(?:amounts?|numbers?|concentrations?|quantit\w+|counts?|colou?r|mixture|composition|how much|how many|proportions?|ratio)`;
const CONSTANT_EN_CORE = any(
  `${AMOUNT_EN}\\b.{0,40}\\b(?:stays? (?:\\w+ )?(?:constant|the same|fixed|steady|put|unchanged|as (?:it is|they are))|remains? (?:\\w+ )?(?:constant|the same|fixed|steady|unchanged)|(?:is|are) (?:\\w+ )?(?:constant|steady|fixed|unchanged)|constant|no longer changes?|do not change|does not change|don't change|doesn't change|stops? changing|stopped changing|not changing|never changes?|hold steady|holds steady|settle\\w*|level\\w* (?:off|out))`,
  `(?:constant|unchanging|steady|fixed|unchanged) ${AMOUNT_EN}`,
  /\bno (net|overall) change\b|\bnet change is (zero|nil)\b/,
  /\b(not equal|not necessarily equal|not the same amount|not the same number|not equal amounts|need not be equal|need not be the same|not have to be equal|unequal|lopsided|different amounts|different numbers|more (pairs|n2o4|no2|of one) than)\b/);
const CONSTANT_EN = tail(CONSTANT_EN_CORE, UNEQUAL_EN);
const AMOUNT_DE = String.raw`(?:menge\S*|stoffmenge\S*|anzahl\S*|zahl\S*|konzentration\S*|konz\b|teilchenzahl\S*|farbe|gemisch|zusammensetzung|verhältnis|wie viel\S*|\bc\b)`;
const CONSTANT_DE_CORE = any(
  `${AMOUNT_DE}.{0,40}(?:bleib\\S* (?:\\S+ ){0,2}(?:konstant|gleich|unverändert|erhalten|bestehen|stehen|wie sie)|(?:ist|sind) (?:\\S+ )?(?:konstant|unverändert)|konstant|konst\\b|ändern sich nicht mehr|ändert sich nicht mehr|ändern sich nicht|ändert sich nicht|nicht mehr ändern|nicht mehr ändert|verändern sich nicht|verändert sich nicht|stell\\S* sich ein|pendel\\S* sich ein)`,
  `(?:konstant\\S*|gleichbleibend\\S*|unverändert\\S*|fest\\S*) ${AMOUNT_DE}`,
  `(?:ändern|ändert|verändern|verändert) sich (?:\\S+ ){0,3}${AMOUNT_DE}(?: \\S+){0,2} nicht mehr`,
  `(?:ändern|ändert|verändern|verändert) sich (?:\\S+ ){0,3}${AMOUNT_DE}(?: \\S+){0,2} nicht\\b`,
  /keine (netto\S*|gesamt\S*)?änderung|netto (ändert sich|passiert) nichts/,
  /nicht gleich groß|nicht gleich viel|nicht gleich sein|nicht unbedingt gleich|müssen nicht gleich|nicht dieselbe menge|ungleich\S*|unterschiedlich\S* (mengen|groß|viel\S*|konzentration\S*)|verschieden\S* (mengen|groß|viel\S*|konzentration\S*)|mehr (paare|n2o4|no2) als/);
const CONSTANT_DE = tail(CONSTANT_DE_CORE, UNEQUAL_DE);
// The misconception "equilibrium means equal amounts" rules idea 3 out (rates may of course be equal).
const EQUAL_AMOUNTS = {
  en: /^(?!.*(\bnot\b|n't|\bneed\b|necessar|unequal|\bnever\b|rarely|\brates?\b|\bfast\b|often|speeds?|per second|\bmyth\b|\bwrong\b)).*(\bequal (amounts?|numbers?|concentrations?|quantities|parts|shares)\b|\b(amounts?|numbers?|concentrations?|quantities) (of (both|the two|each|no2 and n2o4|n2o4 and no2|reactants? and products?|products? and reactants?) )?(are|is|become|becomes|get|gets|have become|end up) (exactly )?(equal|identical|the same as each other|equally large|equally big)\b|\bsame (amount|number|concentration)s? of (both|each|no2 and n2o4|n2o4 and no2|reactants? and products?|products? and reactants?)\b|\bas (much|many) (no2|n2o4|reactants?|products?|singles?|pairs?|of one) as (no2|n2o4|reactants?|products?|singles?|pairs?|of the other)\b|\bhalf and half\b|\b50 ?[:/] ?50\b|fifty.fifty)/,
  de: /^(?!.*(\bnicht\b|\bnie\b|ungleich|unterschiedlich|verschieden|geschwindigkeit|schnell|\boft\b|häufig|pro sekunde|falsch)).*(gleich viel\S* (no2|n2o4|edukt\S*|produkt\S*|von beiden|von jedem|teilchen von)|gleich(e|en|er)? (mengen?|stoffmengen?|anzahl|konzentration\S*|teile|anteile) (von|an|der|beider)|(mengen|stoffmengen|konzentrationen|anzahlen|teilchenzahlen) (der \S+ |von \S+ und \S+ |beider \S+ )?(sind|werden) (genau )?gleich( groß)?\b|genauso viel\S* (no2|n2o4|edukt\S*|produkt\S*) wie|halb und halb|hälfte.{0,20}hälfte|50 ?[:/] ?50|fifty.fifty)/,
};

// Idea 4: the same mixture is reached from either side.
const SAME_EN = String.raw`(?:the same|same|identical)`;
const EITHER_EN = any(
  `\\b(?:either|both|any|whichever|which|each|the other|opposite|product|reactant|n2o4|no2|pair) (?:side|sides|end|ends|direction|directions|start|starting point)\\b.{0,70}${SAME_EN}`,
  `${SAME_EN} (?:equilibrium |final |end )?(?:mixture|equilibrium|amounts?|numbers?|composition|state|point|result|balance|place|position|mix|counts?)\\b.{0,70}\\b(?:either|both|whichever|which|any|the other|n2o4|pure|start\\w*|begin\\w*|began|side|sides|where|whether|regardless|no matter)\\b`,
  `\\b(?:no matter|regardless of|whether|independent of|irrespective of|does not matter|doesn't matter|whichever|wherever)\\b.{0,60}\\b(?:start\\w*|begin\\w*|began|side|sides|which|where|fill\\w*)\\b`,
  `\\bstart\\w*\\b.{0,50}\\b(?:n2o4|pairs|products?|other side|the other end|only|pure)\\b.{0,70}${SAME_EN}`,
  `\\b(?:fill\\w*|start\\w*|begin\\w*|began)\\b.{0,70}\\b(?:instead of|rather than|other than|or with|or only)\\b.{0,80}${SAME_EN}`,
  `\\b(?:from|starting from|coming from) (?:both|either|the other|each) (?:sides?|ends?|directions?)\\b`);
const SAME_DE = String.raw`(?:gleiche\S*|dasselbe|dieselbe|derselbe|denselben|demselben|selbe\S*)`;
const EITHER_DE = any(
  `(?:beiden|beide|welcher|jeder|der anderen|egal welcher|edukt\\S*|produkt\\S*) (?:seiten?|richtung\\S*)\\b.{0,70}${SAME_DE}`,
  `${SAME_DE} (?:gemisch|gleichgewicht\\S*|mengen?|zusammensetzung|zustand|ergebnis|mischung|verhältnis|stelle|punkt|lage|teilchenzahlen|zahlen)\\b.{0,70}(?:beiden|beide|egal|\\bob\\b|womit|\\bwo\\b|n2o4|rein\\S*|start\\S*|beginn\\S*|begonnen|seiten?\\b|anfang\\S*|anfäng\\S*|unabhängig)`,
  `(?:egal|gleichgültig|unabhängig davon|ganz gleich|einerlei)\\b.{0,60}(?:start\\S*|beginn\\S*|begonnen|anfang\\S*|anfäng\\S*|seite|\\bob\\b|\\bwo\\b|womit|woher|füll\\S*)`,
  `(?:start\\S*|beginn\\S*|begonnen|anfang\\S*|anfäng\\S*) (?:\\S+ ){0,4}(?:n2o4|paare\\S*|produkt\\S*|anderen seite|rein\\S*)\\b.{0,70}${SAME_DE}`,
  `\\bob\\b.{0,50}(?:start\\S*|beginn\\S*|anfängt|anfangt|füllt|gefüllt).{0,60}(?:egal|gleichgültig|einerlei|keine rolle|${SAME_DE})`,
  `(?:füll\\S*|gefüllt|start\\S*|beginn\\S*|begonnen)\\b.{0,70}\\b(?:statt|anstatt|anstelle|oder nur|oder mit)\\b.{0,80}${SAME_DE}`,
  `(?:\\bmit\\b|\\bnur\\b).{0,70}\\b(?:statt|anstatt|anstelle|oder nur)\\b.{0,100}${SAME_DE}`,
  `von (?:beiden|beiden seiten|jeder seite|der anderen seite|beiden richtungen) (?:aus|her)\\b|von beiden seiten`);

// Idea 5: only in a closed system.
const SHUT_EN = String.raw`(?:closed|sealed|shut|stoppered|airtight|capped|corked)`;
const CLOSED_EN = any(
  `\\b(?:only|needs?|need|needed|must|has to|have to|requires?|required|as long as|because|since|provided|if|when|unless)\\b.{0,60}\\b${SHUT_EN}\\b`,
  `\\b${SHUT_EN}\\b.{0,70}\\b(?:needed|necessary|required|essential|a must|matters|condition|otherwise|or else|stays? inside|stay in|stays in|keeps? (?:everything|all|the gas|it|them) in|so that|only)\\b`,
  /\b(nothing can escape|nothing escapes|nothing can leave|nothing leaves|nothing gets out|nothing can get out|nothing gets in or out|nothing can get in or out|nothing is lost|no gas can escape|no gas escapes|no gas can leave|no particle can escape|no particles can escape|no particle escapes|no particles escape|no molecule can escape|no molecules can escape|no molecules escape|cannot escape|can't escape|cannot leave|can't leave|cannot get out|can't get out)\b/,
  /\bopen\b (\w+ ){0,3}(system|bottle|tube|vessel|container|box|jar|flask)?.{0,60}\b(escap\w+|leaks?|leaves|leave|drift\w*|is lost|are lost|gets? away|goes flat|go flat|runs? out)\b(.{0,60}(never settle|never settles|cannot settle|can't settle|no equilibrium|never reach|never reaches|never comes to rest))?/,
  /\b(escap\w+|leak\w*|drift\w* (off|away)|gets? away)\b.{0,60}\b(open|opened|uncapped|unsealed)\b/);
const SHUT_DE = String.raw`(?:geschlossen\S*|geschl\b|verschlossen\S*|abgeschlossen\S*|zugeschmolzen\S*|dicht\S*|zugeschraubt\S*)`;
const CLOSED_DE = any(
  `(?:\\bnur\\b|braucht|brauchen|nötig|notwendig|muss|müssen|voraussetzung|bedingung|solange|\\bweil\\b|\\bda\\b|\\bwenn\\b|sofern|erforder\\S*)\\b.{0,60}${SHUT_DE}`,
  `${SHUT_DE}.{0,70}(?:nötig|notwendig|voraussetzung|bedingung|erforder\\S*|sonst|andernfalls|bleib\\S* drin|drinbleib\\S*|drin bleib\\S*|\\bnur\\b|damit)`,
  /nichts entweicht|nichts kann entweichen|nichts entweichen kann|nichts kann raus|nichts raus kann|nichts geht verloren|nichts verloren geht|nichts kann hinaus|nichts hinein oder hinaus|nichts rein oder raus|kein gas entweicht|kein gas kann entweichen|kein gas entweichen kann|kein teilchen entweicht|keine teilchen entweichen|kein teilchen kann entweichen|kein stoff entweicht|kein stoff kann entweichen|nicht entweichen kann|nicht entweichen können|kann nicht entweichen|können nicht entweichen|nicht entweichen|nicht heraus kann|nicht raus kann|nicht hinaus kann/,
  /offen\S* (\S+ ){0,3}(system|flasche|röhrchen|gefäß|behälter|box|kolben)?.{0,60}(entweich\S*|entwich\S*|verschwind\S*|geht verloren|gehen verloren|verlier\S*|wird schal|strömt aus|haut ab|ist weg|sind weg)(.{0,60}(kein gleichgewicht|nie ein gleichgewicht|nie zur ruhe|nicht einstellen|nie einstellen))?/,
  /(entweich\S*|entwich\S*|strömt aus|geht verloren).{0,60}(offen\S*|geöffnet\S*|aufgeschraubt\S*)/);

const BOX = { engine: 'react', reaction: 'n2o4', temp: 25 } as const;

export const UNIT24: UnitContent = {
  n: 24,
  title: b('Dynamic equilibrium', 'Dynamisches Gleichgewicht'),
  lead: b('A sealed tube of brown gas turns pale in ice and dark in boiling water, and at a steady temperature it keeps its colour for as long as you like. This unit shows what goes on inside a reaction that seems to have stopped.',
    'Ein zugeschmolzenes Röhrchen mit braunem Gas wird in Eis blass und in siedendem Wasser dunkel, und bei gleichbleibender Temperatur behält es seine Farbe, solange du willst. Diese Einheit zeigt, was in einer Reaktion vor sich geht, die scheinbar aufgehört hat.'),

  puzzle: {
    title: b('A reaction that seems to stand still', 'Eine Reaktion, die stillzustehen scheint'),
    lead: b('A sealed glass tube holds nitrogen dioxide, NO₂, a brown gas (you met the tube in unit 20). Two NO₂ molecules can join into one molecule of N₂O₄, which is colourless. So the colour of the tube tells you at every moment how much NO₂ is in it.',
      'Ein zugeschmolzenes Glasröhrchen enthält Stickstoffdioxid, NO₂, ein braunes Gas (das Röhrchen kennst du aus Einheit 20). Zwei NO₂-Moleküle können sich zu einem Molekül N₂O₄ verbinden, und das ist farblos. Die Farbe des Röhrchens zeigt also in jedem Moment, wie viel NO₂ darin ist.'),
    data: {
      caption: b('One sealed tube, moved from bath to bath. Colours as seen in the classroom demonstration.',
        'Ein zugeschmolzenes Röhrchen, von Bad zu Bad getragen. Farben wie im Schauversuch beobachtet.'),
      head: [b('Where the tube is', 'Wo das Röhrchen ist'), b('Colour', 'Farbe'), b('What is inside', 'Was darin ist')],
      rows: [
        { cells: [b('in ice water', 'in Eiswasser'), b('light yellow', 'hellgelb'), b('little NO₂, mostly N₂O₄', 'wenig NO₂, vor allem N₂O₄')] },
        { cells: [b('in boiling water', 'in siedendem Wasser'), b('dark brown', 'dunkelbraun'), b('mostly NO₂', 'vor allem NO₂')] },
        { cells: [b('back in ice water', 'wieder in Eiswasser'), b('light yellow again', 'wieder hellgelb'), b('the NO₂ has paired up again', 'das NO₂ hat sich wieder verbunden')] },
        { cells: [b('left at room temperature', 'bei Raumtemperatur stehen gelassen'), b('brown, and it stays exactly that brown', 'braun, und es bleibt genau bei diesem Braun'), '?'], mystery: true },
      ],
    },
    clash: b('The tube goes from pale to dark and back as often as you like. So this reaction can run in both directions: pairs form in the cold, and pairs fall apart in the heat. Yet at room temperature the colour does not change at all, however long you wait. Has the reaction stopped?',
      'Das Röhrchen wird blass, dunkel und wieder blass, so oft du willst. Diese Reaktion kann also in beide Richtungen ablaufen: In der Kälte bilden sich Paare, in der Hitze zerfallen sie. Bei Raumtemperatur ändert sich die Farbe aber überhaupt nicht, egal wie lange du wartest. Hat die Reaktion aufgehört?'),
    question: {
      id: 'u24-puzzle', unit: 24, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'predict',
      concepts: ['u24.dynamic', 'u24.constant'], targets: ['equilibrium-stopped', 'equilibrium-equal-amounts', 'equilibrium-one-way'],
      prompt: b('Your best guess:', 'Deine beste Vermutung:'),
      options: [
        { text: b('Yes: the NO₂ that was able to react has been used up', 'Ja: Das NO₂, das reagieren konnte, ist verbraucht'), mis: 'equilibrium-stopped' },
        { text: b('Yes: it stops once there is as much NO₂ as N₂O₄', 'Ja: Sie hört auf, sobald es gleich viel NO₂ wie N₂O₄ gibt'), mis: 'equilibrium-equal-amounts' },
        { text: b('No: pairs form and fall apart all the time, equally fast', 'Nein: Ständig bilden sich Paare und zerfallen, gleich schnell'), correct: true },
        { text: b('No: it still runs towards N₂O₄, only too slowly to see', 'Nein: Sie läuft weiter in Richtung N₂O₄, nur zu langsam, um es zu sehen'), mis: 'equilibrium-one-way' },
      ],
      explain: b('Pairs form and fall apart all the time, equally fast. Every second a vast number of NO₂ molecules join into pairs, and just as many pairs fall apart again. So the amount of NO₂ stays the same, and with it the colour. Nothing has been used up: put the tube in hot water and it darkens at once. The two amounts do not have to be equal either. And a slow one-way drift towards N₂O₄ would make the tube paler and paler. The four pictures below show how this comes about.',
        'Ständig bilden sich Paare und zerfallen, gleich schnell. In jeder Sekunde verbinden sich ungeheuer viele NO₂-Moleküle zu Paaren, und genauso viele Paare zerfallen wieder. Deshalb bleibt die Menge an NO₂ gleich und mit ihr die Farbe. Verbraucht ist nichts: Stell das Röhrchen in heißes Wasser, und es wird sofort dunkler. Gleich groß müssen die beiden Mengen auch nicht sein. Und wenn die Reaktion langsam nur in Richtung N₂O₄ weiterliefe, würde das Röhrchen immer blasser. Die vier Bilder unten zeigen, wie es dazu kommt.'),
    } as ChoiceItem,
    after: b('Next: watch single molecules join and fall apart in the Reaction Box, and count them.',
      'Als Nächstes: Sieh in der Reaktionsbox zu, wie sich einzelne Moleküle verbinden und wieder zerfallen, und zähl mit.'),
  },

  idea: {
    title: b('Busy, but in balance', 'Viel los, und doch im Gleichgewicht'),
    steps: [
      { pic: 'u24-both', text: b('Some reactions can run backwards. When two brown NO₂ molecules collide, they can join into one colourless N₂O₄. And an N₂O₄ that is shaken hard enough by the warmth around it falls apart into two NO₂ again. Both things happen in the same tube at the same time.',
        'Manche Reaktionen können auch rückwärts ablaufen. Wenn zwei braune NO₂-Moleküle zusammenstoßen, können sie sich zu einem farblosen N₂O₄ verbinden. Und ein N₂O₄, das von der Wärme ringsum heftig genug geschüttelt wird, zerfällt wieder in zwei NO₂. Beides geschieht im selben Röhrchen zur selben Zeit.') },
      { pic: 'u24-rates', text: b('Fill a tube with NO₂ only. At first many NO₂ molecules meet, so many pairs form every second, and there are no pairs yet that could fall apart. Then the NO₂ thins out and joining slows down (fewer particles, fewer collisions: unit 21). Meanwhile the pairs pile up, and the more pairs there are, the more of them fall apart every second.',
        'Füll ein Röhrchen nur mit NO₂. Am Anfang treffen sich viele NO₂-Moleküle, also bilden sich in jeder Sekunde viele Paare, und es gibt noch keine Paare, die zerfallen könnten. Dann wird das NO₂ knapper, und das Verbinden wird langsamer (weniger Teilchen, weniger Stöße: Einheit 21). Gleichzeitig sammeln sich die Paare an, und je mehr Paare es gibt, desto mehr von ihnen zerfallen in jeder Sekunde.') },
      { pic: 'u24-carpark', text: b('One rate falls and the other rises until both are equally fast. From then on, every pair that forms is made up for by one that falls apart, and the amounts stop changing although nothing has stopped. Think of a full car park where three cars drive in every minute and three drive out. The number of cars stays the same, but they are not the same cars.',
        'Die eine Geschwindigkeit sinkt und die andere steigt, bis beide gleich groß sind. Von da an wird jedes Paar, das sich bildet, durch eines ausgeglichen, das zerfällt, und die Mengen ändern sich nicht mehr, obwohl nichts aufgehört hat. Denk an einen vollen Parkplatz, auf den jede Minute drei Autos fahren und den drei verlassen. Die Zahl der Autos bleibt gleich, aber es sind nicht dieselben Autos.') },
      { pic: 'u24-k', text: b('Equal rates do not mean equal amounts. Which mixture makes the two rates equal depends on the reaction and the temperature: in the Reaction Box, filled with 40 NO₂, it is at 25 °C about 8 single NO₂ and 16 pairs. A number called K says where the balance lies: a large K points to mostly products (here the pairs), a small K to mostly starting substance. For this reaction K is about 3 at 25 °C, 169 at −20 °C and 0.036 at 100 °C (calculated with a simple model; measured values differ somewhat).',
        'Gleiche Geschwindigkeiten bedeuten nicht gleiche Mengen. Bei welchem Gemisch die beiden Geschwindigkeiten gleich groß werden, hängt von der Reaktion und der Temperatur ab: In der Reaktionsbox, mit 40 NO₂ gefüllt, sind das bei 25 °C etwa 8 einzelne NO₂ und 16 Paare. Eine Zahl namens K gibt an, wo das Gleichgewicht liegt: Ein großes K bedeutet: vor allem Produkte (hier die Paare); ein kleines K: vor allem Ausgangsstoff. Für diese Reaktion ist K bei 25 °C etwa 3, bei −20 °C 169 und bei 100 °C 0,036 (berechnet mit einem einfachen Modell; gemessene Werte weichen etwas ab).') },
    ],
    close: b('This state is called dynamic equilibrium. A reaction that runs both ways is a reversible reaction, written with a double arrow: 2 NO₂ ⇌ N₂O₄. K is the equilibrium constant.',
      'Man nennt diesen Zustand dynamisches Gleichgewicht (chemisches Gleichgewicht). Eine Reaktion, die in beide Richtungen abläuft, ist eine umkehrbare Reaktion mit Hin- und Rückreaktion; man schreibt sie mit einem Doppelpfeil: 2 NO₂ ⇌ N₂O₄. K ist die Gleichgewichtskonstante.'),
  },

  explore: {
    guided: true,
    title: b('The Reaction Box', 'Die Reaktionsbox'),
    intro: b('The box now holds the gas from the tube: brown spheres are NO₂, pale double spheres are N₂O₄. A flash marks a reaction, in either direction: two NO₂ joining, or one N₂O₄ falling apart. The two counters under the box, “joined” and “fallen apart”, add these up since the last start. The cards show how many particles of each kind are in the box right now, and the panel “Amounts over time” draws those numbers as two lines. The green status line gives the average once the amounts have stopped changing; the cards show single moments and jump around it by two or three. The temperature stays at 25 °C. The box is closed: no particle gets in or out. It is a model: its handful of particles stands for some 10²² molecules.',
      'In der Box ist jetzt das Gas aus dem Röhrchen: Braune Kugeln sind NO₂, blasse Doppelkugeln sind N₂O₄. Ein Blitz markiert eine Reaktion, in beiden Richtungen: Zwei NO₂ verbinden sich, oder ein N₂O₄ zerfällt. Die beiden Zähler unter der Box, „verbunden“ und „zerfallen“, zählen das seit dem letzten Start mit. Die Karten zeigen, wie viele Teilchen jeder Sorte gerade in der Box sind, und das Feld „Mengen im Zeitverlauf“ zeichnet diese Zahlen als zwei Linien. Die grüne Statuszeile nennt den Mittelwert, sobald sich die Mengen nicht mehr ändern; die Karten zeigen einzelne Augenblicke und springen um zwei oder drei darum herum. Die Temperatur bleibt bei 25 °C. Die Box ist geschlossen: Kein Teilchen kommt hinein oder hinaus. Sie ist ein Modell: Ihre Handvoll Teilchen steht für etwa 10²² Moleküle.'),
    tasks: [
      { id: 'forward', key: true, text: b('The box starts with 20 NO₂ and nothing else. Let it run until the status line reports that the amounts have stopped changing (“Fast” shortens the wait). Does the NO₂ run out?',
        'Die Box startet mit 20 NO₂ und sonst nichts. Lass sie laufen, bis die Statuszeile meldet, dass sich die Mengen nicht mehr ändern („Schnell“ verkürzt das Warten). Geht das NO₂ zur Neige?') },
      { id: 'busy', key: true, text: b('Now watch the two counters, “joined” and “fallen apart”. Let the box run on until each of them has gone up by five (about a quarter of a minute on “Fast”). Keep an eye on the two numbers in the status line while you wait.',
        'Achte jetzt auf die beiden Zähler „verbunden“ und „zerfallen“. Lass die Box weiterlaufen, bis jeder von ihnen um fünf gestiegen ist (auf „Schnell“ etwa eine Viertelminute). Behalte dabei die beiden Zahlen in der Statuszeile im Auge.') },
      { id: 'reverse', key: true, text: b('Now come from the other side. Tap “start with N₂O₄”: the box begins with 10 pairs and not a single NO₂. Let it run until the amounts stop changing again.',
        'Jetzt von der anderen Seite. Tippe auf „Start mit N₂O₄“: Die Box beginnt mit 10 Paaren und keinem einzigen NO₂. Lass sie laufen, bis sich die Mengen wieder nicht mehr ändern.') },
      { id: 'graph', key: true, text: b('Look at the panel “Amounts over time” under the box (tap its tab if it is closed). Follow the two lines from the start to now.',
        'Sieh dir das Feld „Mengen im Zeitverlauf“ unter der Box an (tippe auf seinen Reiter, falls es zu ist). Verfolge die beiden Linien vom Start bis jetzt.') },
      { id: 'catalyst', text: b('Switch on the model catalyst and let the box settle once more. What changes: where it settles, or how soon?',
        'Schalte den Modell-Katalysator ein und lass die Box noch einmal laufen, bis sich die Mengen nicht mehr ändern. Was ändert sich: wo das geschieht oder wie schnell?') },
      { id: 'double', challenge: true, text: b('Switch the catalyst off. Let the box settle with 10 NO₂ and then with 40 NO₂, and read the two numbers in the status line each time. Four times the gas: do you get four times as much of each?',
        'Schalte den Katalysator aus. Lass die Box mit 10 NO₂ und dann mit 40 NO₂ laufen, bis sich die Mengen nicht mehr ändern, und lies jedes Mal die beiden Zahlen in der Statuszeile ab. Viermal so viel Gas: Bekommst du von beidem viermal so viel?') },
    ],
    notes: {
      forward: b('The NO₂ did not run out. Its number fell quickly at first, then more slowly, and stopped changing at about 6 NO₂ beside about 7 N₂O₄ (the status line gives the average; the cards jump around it by two or three, and a single run differs by as much). The reason is the way back: the more pairs there were, the more of them fell apart each second, until as many NO₂ came back as went away.',
        'Das NO₂ ist nicht zur Neige gegangen. Seine Zahl ist erst schnell gesunken, dann langsamer, und hat sich bei etwa 6 NO₂ neben etwa 7 N₂O₄ nicht mehr geändert (die Statuszeile nennt den Mittelwert; die Karten springen um zwei oder drei darum herum, und ein einzelner Durchlauf weicht ebenso ab). Der Grund ist der Rückweg: Je mehr Paare es gab, desto mehr von ihnen zerfielen pro Sekunde, bis so viele NO₂ zurückkamen, wie verschwanden.'),
      busy: b('Five more pairs formed and five more fell apart, and the amounts are still at about 6 and 7. So nothing has stopped. Each joining takes two NO₂ away, each falling apart puts two back, and both happen equally often. This state is a [[dynamic-equilibrium]]. In the box you see the numbers wobble by one or two; among the 10²² molecules of a real tube the wobble is far too small to see.',
        'Fünf weitere Paare haben sich gebildet und fünf weitere sind zerfallen, und die Mengen liegen immer noch bei etwa 6 und 7. Aufgehört hat also nichts. Jedes Verbinden nimmt zwei NO₂ weg, jeder Zerfall bringt zwei zurück, und beides geschieht gleich oft. Dieser Zustand ist ein [[dynamic-equilibrium]]. In der Box siehst du die Zahlen um eins oder zwei schwanken; bei den 10²² Molekülen eines echten Röhrchens ist die Schwankung viel zu klein, um sie zu sehen.'),
      reverse: b('From the other side the box arrived at the same mixture: again about 6 NO₂ and 7 N₂O₄. This time falling apart was the busy direction at first, and joining caught up as the NO₂ built up. The two rates depend only on what is in the box now, so they balance at the same mixture whichever way you come. A reaction that runs both ways like this is a [[reversible-reaction]].',
        'Von der anderen Seite ist die Box beim selben Gemisch angekommen: wieder etwa 6 NO₂ und 7 N₂O₄. Diesmal war am Anfang der Zerfall die schnelle Richtung, und das Verbinden holte auf, als sich NO₂ ansammelte. Die beiden Geschwindigkeiten hängen nur davon ab, was jetzt in der Box ist, deshalb gleichen sie sich beim selben Gemisch aus, egal von wo du kommst. Eine Reaktion, die so in beide Richtungen abläuft, ist eine [[reversible-reaction]].'),
      graph: b('Both lines are steep at the start and then run flat. Flat does not mean that nothing reacts: the line stays level because every step down is followed by a step up. And the two flat lines lie at different heights, about 6 and about 7. At equilibrium the amounts are constant, not equal.',
        'Beide Linien sind am Anfang steil und verlaufen dann flach. Flach bedeutet nicht, dass nichts reagiert: Die Linie bleibt auf ihrer Höhe, weil auf jeden Schritt nach unten ein Schritt nach oben folgt. Und die beiden flachen Linien liegen verschieden hoch, bei etwa 6 und bei etwa 7. Im Gleichgewicht sind die Mengen konstant, nicht gleich groß.'),
      catalyst: b('The lines went flat much sooner, after about 4 seconds instead of 10 to 15, and at the same about 6 NO₂ and 7 N₂O₄. The counters now tick four times as fast. A catalyst speeds up the way there and the way back alike (unit 23), so the two rates meet at the same mixture as before, only earlier. This one is a model: the real reaction needs no catalyst.',
        'Die Linien wurden viel früher flach, nach etwa 4 Sekunden statt nach 10 bis 15, und zwar bei denselben etwa 6 NO₂ und 7 N₂O₄. Die Zähler laufen jetzt viermal so schnell. Ein Katalysator beschleunigt Hin- und Rückweg gleichermaßen (Einheit 23), deshalb treffen sich die beiden Geschwindigkeiten beim selben Gemisch wie vorher, nur früher. Dieser hier ist ein Modell: Die echte Reaktion braucht keinen Katalysator.'),
      double: b('With 10 NO₂ the box settled at about 4 NO₂ and 3 N₂O₄, with 40 NO₂ at about 8 and 16. Four times the gas gave only twice the single NO₂, but five times the pairs. The reason: joining needs two NO₂ to meet, so it gains much more from a fuller box than falling apart does, which each pair manages alone. What stays about the same is the ratio N₂O₄ ÷ (NO₂ × NO₂): 3 ÷ (4 × 4) and 16 ÷ (8 × 8) both come out at about a fifth to a quarter. K is this kind of ratio, taken with pressures or concentrations instead of particle counts, so it is not the same number.',
        'Mit 10 NO₂ blieben die Zahlen bei etwa 4 NO₂ und 3 N₂O₄ stehen, mit 40 NO₂ bei etwa 8 und 16. Viermal so viel Gas ergab nur doppelt so viele einzelne NO₂, aber fünfmal so viele Paare. Der Grund: Zum Verbinden müssen sich zwei NO₂ treffen, deshalb gewinnt es durch eine vollere Box viel mehr als der Zerfall, den jedes Paar allein schafft. Etwa gleich bleibt der Quotient N₂O₄ : (NO₂ · NO₂): 3 : (4 · 4) und 16 : (8 · 8) ergeben beide etwa ein Fünftel bis ein Viertel. K ist ein Quotient dieser Art, nur mit Drücken oder Konzentrationen statt mit Teilchenzahlen, also nicht dieselbe Zahl.'),
    },
    check: {
      id: 'u24-check', unit: 24, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'predict',
      concepts: ['u24.dynamic'], targets: ['equilibrium-stopped', 'equilibrium-one-way'],
      prompt: b('In the box the numbers now stay at about 6 NO₂ and 7 N₂O₄. What has actually stopped?', 'In der Box bleiben die Zahlen jetzt bei etwa 6 NO₂ und 7 N₂O₄. Was hat tatsächlich aufgehört?'),
      options: [
        { text: b('The joining of NO₂ into pairs', 'Das Verbinden von NO₂ zu Paaren'), mis: 'equilibrium-one-way' },
        { text: b('Both the joining and the falling apart', 'Das Verbinden und der Zerfall, beide'), mis: 'equilibrium-stopped' },
        { text: b('Only the change in the amounts: pairs still form and still fall apart', 'Nur die Änderung der Mengen: Paare bilden sich weiter und zerfallen weiter'), correct: true },
        { text: b('The falling apart of the pairs', 'Der Zerfall der Paare') },
      ],
      explain: b('Only the change in the amounts. Pairs keep forming and keep falling apart, as the two counters show. Because both happen equally often, the numbers of NO₂ and N₂O₄ stay where they are.',
        'Nur die Änderung der Mengen. Es bilden sich weiter Paare, und es zerfallen weiter Paare, wie die beiden Zähler zeigen. Weil beides gleich oft geschieht, bleiben die Zahlen von NO₂ und N₂O₄, wo sie sind.'),
    } as ChoiceItem,
  },

  predictions: [
    {
      item: {
        id: 'u24-mix', unit: 24, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'predict',
        concepts: ['u24.either-side', 'u24.constant'], targets: ['equilibrium-equal-amounts', 'equilibrium-one-way'],
        prompt: b('Filled with 40 NO₂ at 25 °C, the Reaction Box settles at about 8 NO₂ and 16 N₂O₄. Suppose you could fill it differently: with 20 NO₂ and 10 N₂O₄ from the start. Those are the same atoms, half of them already paired. Where does this box end up?',
          'Mit 40 NO₂ gefüllt, bleiben in der Reaktionsbox bei 25 °C die Zahlen bei etwa 8 NO₂ und 16 N₂O₄ stehen. Angenommen, du könntest sie anders füllen: von Anfang an mit 20 NO₂ und 10 N₂O₄. Das sind dieselben Atome, die Hälfte davon schon zu Paaren verbunden. Wo landet diese Box?'),
        options: [
          { text: b('It stays at 20 and 10: a box that holds both is already at equilibrium', 'Sie bleibt bei 20 und 10: Eine Box, die beides enthält, ist schon im Gleichgewicht') },
          { text: b('At about 13 NO₂ and 13 N₂O₄: the two amounts even out', 'Bei etwa 13 NO₂ und 13 N₂O₄: Die beiden Mengen gleichen sich an'), mis: 'equilibrium-equal-amounts' },
          { text: b('At about 8 NO₂ and 16 N₂O₄: the same mixture as before', 'Bei etwa 8 NO₂ und 16 N₂O₄: beim selben Gemisch wie vorher'), correct: true },
          { text: b('At almost no NO₂: joining goes on until the NO₂ is used up', 'Bei fast keinem NO₂: Das Verbinden läuft weiter, bis das NO₂ verbraucht ist'), mis: 'equilibrium-one-way' },
        ],
        explain: b('At about 8 NO₂ and 16 N₂O₄, as before. With 20 NO₂ and 10 N₂O₄ in the box, joining is still faster than falling apart: 20 NO₂ meet each other far more often than 8 do, and 10 pairs fall apart less often than 16 do. So the NO₂ goes on falling until the two rates are equal, and that happens at the same mixture whatever the box started with. Holding both substances is not enough for an equilibrium: the two rates must match.',
          'Bei etwa 8 NO₂ und 16 N₂O₄, wie vorher. Mit 20 NO₂ und 10 N₂O₄ in der Box ist das Verbinden noch schneller als der Zerfall: 20 NO₂ treffen sich viel öfter als 8, und 10 Paare zerfallen seltener als 16. Also nimmt das NO₂ weiter ab, bis beide Geschwindigkeiten gleich groß sind, und das ist beim selben Gemisch der Fall, egal womit die Box begonnen hat. Dass beide Stoffe da sind, reicht für ein Gleichgewicht nicht: Die beiden Geschwindigkeiten müssen übereinstimmen.'),
      } as ChoiceItem,
      show: { ...BOX, amount: 40, start: 'reactants', panel: 'counts' },
      revealText: b('The box cannot start from a mixture, so it starts here with 40 NO₂. Watch the amounts: after a few seconds the lines pass through 20 NO₂ and 10 N₂O₄ without a pause and run on to about 8 and 16. A box filled with 20 and 10 is this same run, joined a few seconds late. Started with 20 N₂O₄ instead, the box reaches about 8 and 16 from the other side.',
        'Die Box kann nicht mit einem Gemisch starten, deshalb startet sie hier mit 40 NO₂. Achte auf die Mengen: Nach ein paar Sekunden laufen die Linien ohne Halt durch 20 NO₂ und 10 N₂O₄ und weiter bis etwa 8 und 16. Eine Box, die mit 20 und 10 gefüllt wird, ist derselbe Durchlauf, nur ein paar Sekunden später begonnen. Startet man stattdessen mit 20 N₂O₄, erreicht die Box etwa 8 und 16 von der anderen Seite.'),
      extra: {
        title: b('Which is faster right now?', 'Was ist gerade schneller?'),
        steps: [
          b('For any mixture, ask one question: which is faster at this moment, joining or falling apart?', 'Stell bei jedem Gemisch eine einzige Frage: Was ist in diesem Moment schneller, das Verbinden oder der Zerfall?'),
          b('At 8 NO₂ and 16 N₂O₄ the two are equally fast. That is why the amounts stopped changing there.', 'Bei 8 NO₂ und 16 N₂O₄ sind beide gleich schnell. Deshalb haben sich die Mengen dort nicht mehr geändert.'),
          b('At 20 NO₂ and 10 N₂O₄ there are more NO₂ to meet each other, so joining is faster than at equilibrium. There are fewer pairs, so falling apart is slower.', 'Bei 20 NO₂ und 10 N₂O₄ gibt es mehr NO₂, die sich treffen können, also ist das Verbinden schneller als im Gleichgewicht. Es gibt weniger Paare, also ist der Zerfall langsamer.'),
          b('Joining is ahead, so NO₂ goes down and N₂O₄ goes up, until the two rates are equal again: at about 8 and 16.', 'Das Verbinden liegt vorn, also nimmt NO₂ ab und N₂O₄ zu, bis beide Geschwindigkeiten wieder gleich groß sind: bei etwa 8 und 16.'),
        ],
      },
    },
    {
      item: {
        id: 'u24-bottle', unit: 24, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'transfer',
        concepts: ['u24.closed', 'u24.dynamic'], targets: ['equilibrium-stopped'],
        prompt: b('In sparkling water, carbon dioxide (CO₂) molecules keep leaving the water for the gas space above it, and CO₂ molecules from the gas keep going back into the water. One bottle stays closed. A second one stands open on the table. Which of the two can be at equilibrium?',
          'In Sprudelwasser verlassen ständig Moleküle von Kohlenstoffdioxid (CO₂) das Wasser in Richtung Gasraum darüber, und CO₂-Moleküle aus dem Gas gehen ständig zurück ins Wasser. Eine Flasche bleibt zu. Eine zweite steht offen auf dem Tisch. Welche der beiden kann im Gleichgewicht sein?'),
        options: [
          { text: b('The open one: only there can the gas spread until everything is even', 'Die offene: Nur dort kann sich das Gas verteilen, bis alles ausgeglichen ist') },
          { text: b('The closed one: leaving and returning balance; from the open one the CO₂ drifts off', 'Die geschlossene: Verlassen und Zurückkehren gleichen sich aus; aus der offenen zieht das CO₂ ab'), correct: true },
          { text: b('Both: at the same temperature each settles at the same mixture', 'Beide: Bei gleicher Temperatur stellt sich in jeder dasselbe Gemisch ein') },
          { text: b('Neither: in the closed one nothing moves any more, the open one just empties', 'Keine: In der geschlossenen bewegt sich nichts mehr, die offene läuft einfach leer'), mis: 'equilibrium-stopped' },
        ],
        explain: b('The closed one. Under the cap the escaped CO₂ collects until, every second, as many molecules go back into the water as leave it: a dynamic equilibrium, and the water stays fizzy. From the open bottle the molecules that leave drift off into the room and do not come back. Leaving is never made up for, and the water goes flat. An equilibrium needs a [[closed-system]]. (This is dissolving, not a chemical reaction, but the balance of two opposite processes is the same.)',
          'Die geschlossene. Unter dem Deckel sammelt sich das entwichene CO₂, bis in jeder Sekunde so viele Moleküle ins Wasser zurückgehen, wie es verlassen: ein dynamisches Gleichgewicht, und das Wasser bleibt spritzig. Aus der offenen Flasche ziehen die Moleküle, die das Wasser verlassen, in den Raum ab und kommen nicht zurück. Der Verlust wird nie ausgeglichen, und das Wasser wird schal. Ein Gleichgewicht braucht ein [[closed-system]]. (Hier löst sich ein Gas, es ist keine chemische Reaktion, aber das Gleichgewicht zweier entgegengesetzter Vorgänge ist dasselbe.)'),
      } as ChoiceItem,
      show: { ...BOX, amount: 20, start: 'reactants', panel: 'counts' },
      revealText: b('The box cannot show a bottle, so it stands in for the closed one: its walls keep every particle in, as the cap does, and that is why two opposite processes can come into balance in it. In closed soft-drink bottles the gas pressure is generally between 2.7 and 4.7 bar. Take the cap off and the pressure drops to that of the room. From then on CO₂ leaves and is not replaced, until the drink is flat.',
        'Eine Flasche kann die Box nicht zeigen, deshalb steht sie für die geschlossene: Ihre Wände halten jedes Teilchen drin, wie der Deckel, und deshalb können sich in ihr zwei entgegengesetzte Vorgänge ausgleichen. In geschlossenen Limonadenflaschen liegt der Gasdruck meist zwischen 2,7 und 4,7 bar. Nimmst du den Deckel ab, fällt der Druck auf den des Zimmers. Von da an entweicht CO₂ und wird nicht ersetzt, bis das Getränk schal ist.'),
      extra: {
        title: b('Follow each direction on its own', 'Verfolge jede Richtung für sich'),
        steps: [
          b('Leaving: CO₂ molecules escape from the water all the time, in both bottles.', 'Verlassen: CO₂-Moleküle entweichen ständig aus dem Wasser, in beiden Flaschen.'),
          b('Returning: a molecule can only go back into the water if it is still in the gas just above it. In the closed bottle it is. From the open bottle it has drifted into the room.', 'Zurückkehren: Ein Molekül kann nur ins Wasser zurück, wenn es noch im Gas direkt darüber ist. In der geschlossenen Flasche ist es das. Aus der offenen ist es in den Raum abgezogen.'),
          b('Closed: the gas under the cap gets denser until returning is as fast as leaving. From then on the amounts stay constant.', 'Geschlossen: Das Gas unter dem Deckel wird dichter, bis das Zurückkehren so schnell ist wie das Verlassen. Von da an bleiben die Mengen konstant.'),
          b('Open: returning never catches up with leaving, so the water keeps losing CO₂. No balance, no equilibrium.', 'Offen: Das Zurückkehren holt das Verlassen nie ein, also verliert das Wasser immer weiter CO₂. Kein Ausgleich, kein Gleichgewicht.'),
        ],
      },
    },
  ],

  examples: [
    {
      title: b('The tube in one number', 'Das Röhrchen in einer Zahl'), tag: 'K', show: { ...BOX, amount: 40, start: 'reactants', panel: 'counts' },
      numbers: [{ v: 'K = 3.2', label: b('at 25 °C (calculated): the brown tube', 'bei 25 °C (berechnet): das braune Röhrchen') }, { v: 'K = 25', label: b('at 0 °C (calculated): the pale tube in ice', 'bei 0 °C (berechnet): das blasse Röhrchen im Eis') }, { v: 'K = 0.036', label: b('at 100 °C (calculated): the dark tube in boiling water', 'bei 100 °C (berechnet): das dunkle Röhrchen in siedendem Wasser') }],
      body: b('The [[equilibrium-constant]] K describes the settled mixture in one number. For this reaction it is the pressure of N₂O₄ divided by the square of the NO₂ pressure (pressure times pressure), both in bar; the NO₂ pressure enters twice because two NO₂ make one pair. These K values are calculated with a simple model; measured ones differ somewhat (at 25 °C roughly twice as large). At 25 °C, K is 3.2: in a tube at about 1 bar a little more than half of the gas is pairs, and plenty of brown NO₂ is left.',
        'Die [[equilibrium-constant]] K beschreibt das eingestellte Gemisch in einer Zahl. Für diese Reaktion ist sie der Druck von N₂O₄ geteilt durch das Quadrat des NO₂-Drucks (Druck mal Druck), beide in bar; der NO₂-Druck geht zweimal ein, weil zwei NO₂ ein Paar ergeben. Diese K-Werte sind mit einem einfachen Modell berechnet; gemessene weichen etwas ab (bei 25 °C etwa doppelt so groß). Bei 25 °C ist K 3,2: In einem Röhrchen bei etwa 1 bar besteht etwas mehr als die Hälfte des Gases aus Paaren, und es bleibt reichlich braunes NO₂ übrig.'),
      soWhat: b('Read K like this: a large K means mostly products, a small K means mostly starting substances. From ice to boiling water K falls from 25 to 0.036, and the tube goes from light yellow to dark brown.',
        'So liest du K: Ein großes K bedeutet vor allem Produkte, ein kleines K vor allem Ausgangsstoffe (Edukte). Vom Eis bis zum siedenden Wasser fällt K von 25 auf 0,036, und das Röhrchen wird von hellgelb zu dunkelbraun.'),
    },
    {
      title: b('Closed bottle, open bottle', 'Flasche zu, Flasche offen'), tag: 'CO₂', show: { ...BOX, amount: 20, start: 'products', panel: 'counts' },
      numbers: [{ v: '2.7–4.7 bar', label: b('gas pressure in closed soft-drink bottles', 'Gasdruck in geschlossenen Limonadenflaschen') }, { v: '1 bar', label: b('above the drink once the cap is off', 'über dem Getränk, sobald der Deckel ab ist') }, { v: '0.04 %', label: b('of ordinary air is CO₂', 'der normalen Luft sind CO₂') }],
      body: b('Under the cap, CO₂ leaves the water and returns to it at the same rate: a dynamic equilibrium, with several bar of CO₂ above the water. Take the cap off and the gas above the water is ordinary air with hardly any CO₂ in it. Now far more CO₂ leaves than returns, and what leaves is carried away. (Strictly, the open drink settles too, with the trace of CO₂ in the air: flat.)',
        'Unter dem Deckel verlässt CO₂ das Wasser und kehrt gleich schnell zurück: ein dynamisches Gleichgewicht, mit mehreren bar CO₂ über dem Wasser. Nimmst du den Deckel ab, ist das Gas über dem Wasser normale Luft, in der kaum CO₂ ist. Jetzt verlässt viel mehr CO₂ das Wasser, als zurückkehrt, und was es verlässt, wird fortgetragen. (Genau genommen stellt sich auch beim offenen Getränk ein Gleichgewicht ein, mit dem Spurengas CO₂ der Luft: schal.)'),
      soWhat: b('That is why a drink goes flat only after it has been opened, and why screwing the cap back on helps: the escaping CO₂ collects again until the two rates match. The Reaction Box stands in for the closed bottle here: nothing gets out of it.',
        'Deshalb wird ein Getränk erst schal, nachdem es geöffnet wurde, und deshalb hilft es, den Deckel wieder zuzudrehen: Das entweichende CO₂ sammelt sich wieder, bis beide Geschwindigkeiten gleich groß sind. Die Reaktionsbox steht hier für die geschlossene Flasche: Aus ihr kommt nichts heraus.'),
    },
    {
      title: b('What K does not tell you', 'Was K nicht verrät'), tag: 'K', show: { ...BOX, temp: -20, amount: 40, start: 'reactants', panel: 'counts' },
      numbers: [{ v: 'K = 169', label: b('at −20 °C (calculated): almost everything is paired', 'bei −20 °C (berechnet): fast alles zu Paaren verbunden') }, { v: '25 s', label: b('for the box model to settle at −20 °C, against 10 to 15 s at 25 °C', 'bis sich die Mengen in der Reaktionsbox bei −20 °C nicht mehr ändern, gegenüber 10 bis 15 s bei 25 °C') }, { v: '−2.9 kJ/mol', label: b('ΔG for diamond → graphite at 25 °C', 'ΔG für Diamant → Graphit bei 25 °C') }],
      body: b('K tells you where a reaction ends up, not how long it takes to get there. At −20 °C, K is 169, far larger than at 25 °C, and yet the box model needs about twice as long to settle, because in the cold the pairs fall apart more rarely. And K holds for one temperature only: at another temperature it has another value.',
        'K sagt dir, wo eine Reaktion ankommt, nicht, wie lange sie dafür braucht. Bei −20 °C ist K 169, viel mehr als bei 25 °C, und trotzdem braucht die Reaktionsbox etwa doppelt so lange, bis sich die Mengen nicht mehr ändern, weil die Paare in der Kälte seltener zerfallen. Und K gilt nur für eine Temperatur: Bei einer anderen Temperatur hat es einen anderen Wert.'),
      soWhat: b('Diamond is the extreme case. At room conditions the equilibrium lies on the side of graphite (ΔG is negative, unit 20), but the way there is so slow that nobody has ever watched a diamond arrive. A catalyst shortens the wait and leaves K as it is (unit 23).',
        'Diamant ist der Extremfall. Bei Raumbedingungen liegt das Gleichgewicht auf der Seite von Graphit (ΔG ist negativ, Einheit 20), aber der Weg dorthin ist so langsam, dass noch niemand einen Diamanten dort hat ankommen sehen. Ein Katalysator verkürzt das Warten und lässt K, wie es ist (Einheit 23).'),
    },
  ],

  flaw: {
    id: 'u24-flaw', unit: 24, kind: 'flaw', format: 'flaw', evidence: 'transfer', concepts: ['u24.dynamic', 'u24.constant'], targets: ['equilibrium-stopped'],
    prompt: b('Where does this reasoning first go wrong?', 'Wo geht diese Überlegung zum ersten Mal schief?'),
    lines: [
      b('A sealed tube was filled with brown NO₂ and has been kept at 25 °C. For a week its colour has not changed.', 'Ein zugeschmolzenes Röhrchen wurde mit braunem NO₂ gefüllt und bei 25 °C aufbewahrt. Seit einer Woche hat sich seine Farbe nicht geändert.'),
      b('Only NO₂ is coloured, so the amount of NO₂ in the tube is constant. Nothing can get out, so the amount of N₂O₄ is constant too.', 'Nur NO₂ ist farbig, also ist die Menge an NO₂ im Röhrchen konstant. Es kann nichts hinaus, also ist auch die Menge an N₂O₄ konstant.'),
      b('The tube is paler than it was just after filling, so some of the NO₂ has joined into N₂O₄.', 'Das Röhrchen ist blasser als gleich nach dem Füllen, also hat sich ein Teil des NO₂ zu N₂O₄ verbunden.'),
      b('Since the amounts no longer change, no NO₂ molecules join any more and no N₂O₄ molecules fall apart.', 'Da sich die Mengen nicht mehr ändern, verbinden sich keine NO₂-Moleküle mehr, und es zerfallen keine N₂O₄-Moleküle mehr.'),
      b('So a molecule that is an N₂O₄ today will still be the very same N₂O₄ a year from now.', 'Ein Molekül, das heute ein N₂O₄ ist, wird also in einem Jahr noch genau dasselbe N₂O₄ sein.'),
    ],
    flaw: 3,
    alsoFalse: [4],
    near: [{ step: 1, note: b('Step 2 is fine: a constant colour does mean constant amounts. Look at what a later step concludes from that.', 'Schritt 2 passt: Eine konstante Farbe bedeutet tatsächlich konstante Mengen. Sieh dir an, was ein späterer Schritt daraus folgert.') }],
    explain: b('Step 4 is the first wrong step. Step 1 is the observation. Step 2 is true: the colour measures the NO₂, and a sealed tube loses nothing. Step 3 is true: the reaction did run. But constant amounts do not mean that the reactions have ended: NO₂ molecules keep joining and N₂O₄ molecules keep falling apart, equally fast, so the amounts stay as they are. Step 5 only follows from step 4: in truth a pair falls apart after a while, and its two NO₂ sooner or later join with other partners.',
      'Schritt 4 ist der erste falsche Schritt. Schritt 1 ist die Beobachtung. Schritt 2 stimmt: Die Farbe misst das NO₂, und ein zugeschmolzenes Röhrchen verliert nichts. Schritt 3 stimmt: Die Reaktion ist abgelaufen. Konstante Mengen bedeuten aber nicht, dass die Reaktionen zu Ende sind: Es verbinden sich weiter NO₂-Moleküle, und es zerfallen weiter N₂O₄-Moleküle, gleich schnell, deshalb bleiben die Mengen, wie sie sind. Schritt 5 folgt nur aus Schritt 4: In Wahrheit zerfällt ein Paar nach einer Weile, und seine beiden NO₂ verbinden sich früher oder später mit anderen Partnern.'),
  } as FlawItem,

  deeper: {
    id: 'u24-deeper', unit: 24, kind: 'estimate', format: 'estimate', evidence: 'transfer', concepts: ['u24.constant-k'],
    prompt: b('At 25 °C the equilibrium constant for 2 NO₂ ⇌ N₂O₄ is K = 3.2. In a tube at equilibrium the NO₂ has a pressure of 0.5 bar. Estimate the pressure of the N₂O₄.',
      'Bei 25 °C beträgt die Gleichgewichtskonstante für 2 NO₂ ⇌ N₂O₄ K = 3,2. In einem Röhrchen im Gleichgewicht hat das NO₂ einen Druck von 0,5 bar. Schätze den Druck des N₂O₄.'),
    min: 0, max: 4, step: 0.1, answer: 0.8, tolerance: 0.1, suffix: ' bar',
    near: [
      { value: 1.6, tol: 0.1, note: b('That is 3.2 × 0.5. The NO₂ pressure enters K twice, because two NO₂ make one pair: multiply by 0.5 once more.', 'Das ist 3,2 · 0,5. Der NO₂-Druck geht zweimal in K ein, weil zwei NO₂ ein Paar ergeben: Multipliziere noch einmal mit 0,5.') },
      { value: 3.2, tol: 0.1, note: b('That is K itself. K is not a pressure: it is the pressure of N₂O₄ divided by the square of the NO₂ pressure.', 'Das ist K selbst. K ist kein Druck: Es ist der Druck von N₂O₄ geteilt durch das Quadrat des NO₂-Drucks (Druck mal Druck).') },
    ],
    explain: b('About 0.8 bar. K is the pressure of N₂O₄ divided by the square of the NO₂ pressure, so the pressure of N₂O₄ is K × 0.5 × 0.5 = 3.2 × 0.25 = 0.8 bar. At this pressure there is more N₂O₄ than NO₂. Now thin the gas out until the NO₂ has only 0.25 bar: the N₂O₄ falls to 3.2 × 0.25 × 0.25 = 0.2 bar, less than the NO₂. K is the same, the mixture is not, which is what the box showed with 10 and with 40 NO₂.',
      'Etwa 0,8 bar. K ist der Druck von N₂O₄ geteilt durch das Quadrat des NO₂-Drucks, also ist der Druck von N₂O₄ gleich K · 0,5 · 0,5 = 3,2 · 0,25 = 0,8 bar. Bei diesem Druck gibt es mehr N₂O₄ als NO₂. Verdünne das Gas nun, bis das NO₂ nur noch 0,25 bar hat: Das N₂O₄ fällt auf 3,2 · 0,25 · 0,25 = 0,2 bar, weniger als das NO₂. K ist dasselbe, das Gemisch nicht, und genau das hat die Box mit 10 und mit 40 NO₂ gezeigt.'),
  } as EstimateItem,

  explain: {
    prompt: b('In your own words: the colour of the tube no longer changes. What is going on inside, and what does it take for such an equilibrium to settle?',
      'In eigenen Worten: Die Farbe des Röhrchens ändert sich nicht mehr. Was geht darin vor, und was braucht es, damit sich so ein Gleichgewicht einstellt?'),
    ideas: [
      { id: 'both', concept: 'u24.reversible', idea: b('The reaction runs in both directions: brown molecules join into colourless pairs, and the pairs fall apart again', 'Die Reaktion läuft in beide Richtungen ab: Braune Moleküle verbinden sich zu farblosen Paaren, und die Paare zerfallen wieder'),
        en: BOTH_EN, de: BOTH_DE },
      { id: 'dynamic', concept: 'u24.dynamic', idea: b('At equilibrium both reactions keep going, equally fast', 'Im Gleichgewicht laufen beide Reaktionen weiter, gleich schnell'),
        contra: STOPPED, en: DYNAMIC_EN, de: DYNAMIC_DE },
      { id: 'constant', concept: 'u24.constant', idea: b('The amounts stay constant, and they can be quite unequal', 'Die Mengen bleiben konstant und können dabei ganz ungleich sein'),
        contra: EQUAL_AMOUNTS, en: CONSTANT_EN, de: CONSTANT_DE },
      { id: 'either', concept: 'u24.either-side', idea: b('The same mixture is reached from either side', 'Dasselbe Gemisch stellt sich von beiden Seiten ein'),
        en: EITHER_EN, de: EITHER_DE },
      { id: 'closed', concept: 'u24.closed', idea: b('An equilibrium only settles in a closed system, where every particle stays inside', 'Ein Gleichgewicht stellt sich nur in einem geschlossenen System ein, in dem alle Teilchen drinbleiben'),
        en: CLOSED_EN, de: CLOSED_DE },
    ] as Idea[],
    tightened: b('The reaction runs in both directions: brown molecules join into colourless pairs, and the pairs fall apart again. At equilibrium both reactions keep going, equally fast. That is why the amounts stay constant, although they can be quite unequal. The same mixture is reached from either side, whether the tube was filled with single molecules or with pairs. And an equilibrium only settles in a closed system, because from an open one the gas would escape.',
      'Die Reaktion läuft in beide Richtungen ab: Braune Moleküle verbinden sich zu farblosen Paaren, und die Paare zerfallen wieder. Im Gleichgewicht laufen beide Reaktionen weiter, und zwar gleich schnell. Deshalb bleiben die Mengen konstant, obwohl sie ganz ungleich sein können. Dasselbe Gemisch stellt sich von beiden Seiten ein, egal ob das Röhrchen mit einzelnen Molekülen oder mit Paaren gefüllt wurde. Und ein Gleichgewicht stellt sich nur in einem geschlossenen System ein, weil aus einem offenen das Gas entweichen würde.'),
  },

  terms: ['reversible-reaction', 'dynamic-equilibrium', 'equilibrium-constant', 'closed-system', 'reaction-rate'],

  readings: [
    {
      lang: 'en', kind: 'quick',
      title: b('An introduction to chemical equilibria', 'An introduction to chemical equilibria'), source: 'chemguide',
      url: 'https://www.chemguide.co.uk/physical/equilibria/introduction.html',
      lookFor: [
        b('The dice game with blue and orange squares settles near 12 orange to 4 blue. Which sentence of this unit does that illustrate: “constant”, or “equal”?', ''),
        b('The page says you get the same equilibrium mixture whichever side of the equation you start from. Which task in the Reaction Box showed you that?', ''),
        b('How does the page define a closed system: what may still pass in and out, and what may not? Compare with the two bottles.', ''),
      ],
    },
    {
      lang: 'en', kind: 'deeper',
      title: b('Chemical Equilibria', 'Chemical Equilibria'), source: 'OpenStax Chemistry 2e, section 13.1',
      url: 'https://openstax.org/books/chemistry-2e/pages/13-1-chemical-equilibria',
      lookFor: [
        b('Figure 13.2 starts with pure N₂O₄, the other side from the box\'s first run. In its panel with the two rates, which rate starts at zero?', ''),
        b('Figure 13.3, the jugglers: what stays constant, and what keeps moving? Compare with the car park.', ''),
        b('Figure 13.4 shows bromine in a sealed container. Which two opposite processes balance there, as they do in the closed bottle?', ''),
      ],
    },
    {
      lang: 'de', kind: 'quick',
      title: b('Chemisches Gleichgewicht', 'Chemisches Gleichgewicht'), source: 'Lernhelfer Schülerlexikon',
      url: 'https://www.lernhelfer.de/schuelerlexikon/chemie/artikel/chemisches-gleichgewicht',
      lookFor: [
        b('', 'Der Artikel sagt, dass Hin- und Rückreaktion gleich schnell ablaufen. Welche beiden Zähler der Reaktionsbox haben dir das gezeigt?'),
        b('', 'Er verlangt ein geschlossenes System, dem kein Stoff entnommen oder zugefügt wird. Welche der beiden Flaschen erfüllt das?'),
        b('', 'Das Gleichgewicht stellt sich von den Ausgangsstoffen wie von den Produkten aus ein. Bei welchen Teilchenzahlen kam die Box von beiden Seiten an?'),
      ],
    },
  ],

  misconceptions: [
    { id: 'equilibrium-stopped', name: b('At equilibrium the reaction has stopped', 'Im Gleichgewicht hat die Reaktion aufgehört') },
    { id: 'equilibrium-equal-amounts', name: b('At equilibrium there are equal amounts of reactants and products', 'Im Gleichgewicht liegen gleiche Mengen an Edukten und Produkten vor') },
    { id: 'equilibrium-one-way', name: b('A reaction only runs one way: products do not turn back into reactants', 'Eine Reaktion läuft nur in eine Richtung: Produkte werden nicht wieder zu Edukten') },
  ],

  glossary: {
    'reversible-reaction': {
      en: 'reversible reaction', de: 'umkehrbare Reaktion', unit: 24,
      def: { en: 'A reaction that can run in both directions: the starting substances form products, and the products turn back into the starting substances. Written with a double arrow, 2 NO₂ ⇌ N₂O₄.',
        de: 'Eine Reaktion, die in beide Richtungen ablaufen kann: Aus den Edukten entstehen Produkte (Hinreaktion), und aus den Produkten entstehen wieder die Edukte (Rückreaktion). Man schreibt sie mit einem Doppelpfeil, 2 NO₂ ⇌ N₂O₄.' },
      falseFriend: { en: 'German: "umkehrbare Reaktion" or "reversible Reaktion"; the two directions are "Hinreaktion" and "Rückreaktion".', de: 'Englisch „reversible reaction“; Hin- und Rückreaktion heißen „forward“ und „reverse reaction“.' },
    },
    'dynamic-equilibrium': {
      en: 'dynamic equilibrium', de: 'dynamisches Gleichgewicht', unit: 24,
      def: { en: 'The state of a reversible reaction in which the forward and the reverse reaction run equally fast. The amounts of all substances stay constant, although both reactions keep going.',
        de: 'Der Zustand einer umkehrbaren Reaktion, in dem Hin- und Rückreaktion gleich schnell ablaufen. Die Mengen aller Stoffe bleiben konstant, obwohl beide Reaktionen weiterlaufen. Auch: chemisches Gleichgewicht.' },
    },
    'equilibrium-constant': {
      en: 'equilibrium constant', de: 'Gleichgewichtskonstante', unit: 24,
      def: { en: 'A number K that says where an equilibrium lies at one temperature: products over starting substances in the settled mixture. For 2 NO₂ ⇌ N₂O₄ it is the pressure of N₂O₄ divided by the square of the NO₂ pressure, both in bar. A large K means mostly products, a small K mostly starting substances.',
        de: 'Eine Zahl K, die angibt, wo ein Gleichgewicht bei einer Temperatur liegt: Produkte geteilt durch Edukte im eingestellten Gemisch. Für 2 NO₂ ⇌ N₂O₄ ist sie der Druck von N₂O₄ geteilt durch das Quadrat des NO₂-Drucks, beide in bar. Ein großes K bedeutet vor allem Produkte, ein kleines K vor allem Edukte.' },
    },
    'closed-system': {
      en: 'closed system', de: 'geschlossenes System', unit: 24,
      def: { en: 'A vessel that no substance can enter or leave, such as a sealed tube or a bottle with its cap on. Energy, for example heat, can still pass through its walls.',
        de: 'Ein Gefäß, in das kein Stoff hinein- und aus dem keiner herauskommt, etwa ein zugeschmolzenes Röhrchen oder eine Flasche mit Deckel. Energie, zum Beispiel Wärme, kann weiterhin durch die Wand gehen.' },
    },
  },
};
