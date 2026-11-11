// Unit 25 — Le Chatelier: disturbing an equilibrium, on the Reaction Box (2 NO₂ ⇌ N₂O₄).
// Data from the app: kinetics.ts / thermo.ts (2 NO₂ ⇌ N₂O₄: ΔH −55.3 kJ/mol for pairing up; K for pairing up, relative
// to 1 bar, ΔH and ΔS taken as constant: 25 at 0 °C, 3.2 at 25 °C, 0.57 at 50 °C, 0.036 at 100 °C.
// N₂ + 3 H₂ ⇌ 2 NH₃: ΔH −91.8 kJ/mol; K = 5.4 × 10⁵ at 25 °C and 1.9 × 10⁻⁴ at 450 °C, same model; the ratio of the
// two is 2.8 × 10⁹, "about three billion").
// Counts quoted for the Reaction Box are steady-state averages of reactSim.ts with 40 NO₂ (the lab starts with 40; every
// pair of counts satisfies NO₂ + 2 · N₂O₄ = 40, or 50 after "+10 NO₂"): full box 0 °C 4 + 18, 25 °C 8 + 16, 50 °C 16 + 12,
// 100 °C 32 + 4; half volume 0 °C 2 + 19, 25 °C 6 + 17, 50 °C 12 + 14, 100 °C 28 + 6. Single runs differ by two or three.
// The model catalyst leaves them unchanged (25 °C: 8 + 16).
// Fetched source (chemguide, Jim Clark, "The Haber Process", https://www.chemguide.co.uk/physical/equilibria/haber.html,
// fetched 2026-11-11): 400–450 °C; 200 atmospheres (the unit says "about 200 bar"); iron catalyst; about 15 % of the
// gas converted per pass; ammonia liquefied by cooling and the unreacted gas recycled, about 98 % converted overall;
// "the lower the temperature you use, the slower the reaction becomes"; higher pressure is better for the rate and
// for the equilibrium, and its limit is cost; "the catalyst has no effect whatsoever on the position of the equilibrium".
// Checked by the main session on 2026-11-11: chemguide "Le Chatelier's Principle" fetched (concentration, pressure,
// temperature, catalysts do not shift the position); the Studyflix link was wrong and is now the page "Prinzip vom
// kleinsten Zwang" (found by search: pressure, temperature, concentration, use in industry).
// Not checked against a source: the syringe demonstration (NO₂/N₂O₄ compressed: the brown deepens at once and then
// fades a little; a standard school demonstration). Ammonia as the raw material of nitrogen fertiliser is stated
// without a number.
// General chemistry, no measured value: for ideal gases an unreactive gas added at constant volume shifts nothing.
import type { Bi } from '../i18n';
import type { ChoiceItem, RankItem, FlawItem } from './items';
import type { Idea } from './unit06';
import type { UnitContent } from './unitTypes';

const b = (en: string, de: string): Bi => ({ en, de });
const any = (...parts: (string | RegExp)[]) => new RegExp(parts.map((p) => `(?:${typeof p === 'string' ? p : p.source})`).join('|'));

// ---------- explain-back patterns ----------
// Clauses are split at " and " / " und " and at most commas, so no pattern may need words on both sides of one
// ("Hin- und Rückreaktion" is split too). The formula NO₂ is never required: lowercased it can read as the word "no".
// Idea 1: one of the two rates changes more than the other; the mixture shifts until they are equal again, and the
// change is offset only in part.
const RATE_EN = String.raw`(?:rates?|reactions?|directions?|speeds?)`;
const DISTURB_EN = any(
  `(?:one|only one) (?:of the (?:two |2 )?)?${RATE_EN}.{0,50}?(?:more than|faster than|slower than|ahead of|harder than) the other`,
  `(?:one|only one) (?:of the (?:two |2 )?)?${RATE_EN} (?:has |had |is |gets |becomes |got |became )?(?:chang\\w*|faster|slower|speeds? up|sped up|slows?(?: down)?|slowed(?: down)?|gains?|runs? ahead|ran ahead)`,
  `${RATE_EN}.{0,60}?no longer (?:equal|balanced|in balance|the same|match\\w*)`,
  `(?:until|till) .{0,50}?(?:${RATE_EN}|they|both|the two).{0,30}?(?:equal|balance\\w*|match\\w*|the same|level|as fast)(?: \\w+){0,3} (?:again|once more|anew)`,
  `(?:until|till) .{0,40}?(?:catch\\w* up|caught up)`,
  `${RATE_EN}.{0,80}?new (?:balance|equilibrium)`,
  `new (?:balance|equilibrium).{0,60}?(?:${RATE_EN}|equally fast|as fast as)`,
  /(partly|partially|in part|part of|some of|only part|not completely|not fully|not entirely).{0,40}?(offset\w*|undo\w*|undone|cancel\w*|counteract\w*|compensat\w*|oppos\w*|made up for|balanced out)/,
  /(offsets?|undoes|undone|cancels?|cancelled|counteracts?|compensates?|opposes?|makes up for).{0,40}?(partly|partially|in part|only part|part of|some of|not completely|not fully|not entirely)/);
const RATE_DE = String.raw`(?:geschwindigkeit\S*|reaktionsgeschwindigkeit\S*|reaktion\S*|richtung\S*|hinreaktion|rückreaktion)`;
const DISTURB_DE = any(
  `(?:eine|einer|nur eine) (?:der (?:beiden |zwei |2 )?)?${RATE_DE}.{0,60}?(?:stärker|mehr|schneller|langsamer) (?:\\S+ ){0,3}?als die andere`,
  `(?:eine|nur eine) (?:der (?:beiden |zwei |2 )?)?${RATE_DE} (?:\\S+ ){0,2}?(?:ändert sich|geändert|schneller|langsamer|überwiegt|gewinnt|läuft voraus)`,
  `${RATE_DE}.{0,60}?nicht mehr (?:gleich|im gleichgewicht|ausgeglichen)`,
  `bis .{0,60}?wieder (?:gleich|ausgeglichen|im gleichgewicht|übereinstimm\\S*)`,
  `bis .{0,40}?(?:aufgeholt|aufholt|nachgezogen|nachzieht)`,
  `(?:${RATE_DE}|gleich schnell).{0,80}?neue\\S* (?:gleichgewicht|gg\\b)`,
  `neue\\S* (?:gleichgewicht|gg\\b).{0,60}?(?:${RATE_DE}|gleich schnell)`,
  /(teilweise|zum teil|nur zum teil|ein teil|nicht ganz|nicht vollständig|nicht völlig).{0,40}?(ausgeglichen|ausgleich\S*|rückgängig|aufgehoben|aufheb\S*|entgegen\S*|kompensier\S*|abgeschwächt|abgefangen|wettgemacht)/,
  /(ausgeglichen|ausgleich\S*|gleicht \S+ (\S+ )?aus|rückgängig|aufgehoben|kompensiert|abgeschwächt|wirkt \S+ (\S+ )?entgegen).{0,40}?(teilweise|zum teil|nur zum teil|nicht ganz|nicht vollständig|nicht völlig)/,
  /weicht (dem |einem |diesem )?(äußeren )?(zwang|störung) (\S+ )?aus/);

// Idea 2: adding a substance speeds up the reaction that uses it up: the mixture shifts away from what was added.
// "More product" as a result ("heat gives more product") is not an addition: a bare "more" only counts before a
// starting substance, and a bare "faster" only together with the meeting or joining that it speeds up.
const ADD_EN = String.raw`(?:add\w*|put\w* in|let\w* in|extra|additional|increas\w*|rais\w*|higher|more of (?:a|an|one|the|either|any|it|them|something|one of)|more (?=no[2₂]|nitrogen dioxide|n[2₂]o[4₄]|reactants?|starting))`;
const STUFF_EN = String.raw`(?:substances?|reactants?|products?|starting (?:material|substance)s?|nitrogen dioxide|no[2₂]|n[2₂]o[4₄]|of (?:it|one|them)|concentrations?|something|stuff|particles of one)`;
const AWAY_EN = String.raw`(?:use[sd]? up|uses? (?:it|them|that) up|using (?:it|them) up|consum\w*|away from|removes? (?:it|them)|(?:to|towards) the other side|(?:to|towards) the (?:products?|reactants?|pairs?|n[2₂]o[4₄])|(?:to|towards) n[2₂]o[4₄]|more (?:n[2₂]o[4₄]|pairs)|(?:meet|collide|bump|hit)\w* (?:each other |one another )?more (?:often|frequently)|(?:joining|pairing|pairs? form\w*|form\w* pairs)(?: \w+){0,3}? (?:faster|ahead|speeds? up|more often|more quickly|wins out|outpac\w*|outrun\w*))`;
const CONC_EN = any(
  `${ADD_EN}.{0,50}?${STUFF_EN}.{0,80}?${AWAY_EN}`,
  `(?:shift\\w*|moves?|goes).{0,30}?away from.{0,40}?(?:added|add\\w*|more of|extra|put in)`,
  `(?:use[sd]? up|consum\\w*).{0,40}?(?:added|extra|additional)`,
  `(?:reaction|direction)s? (?:that|which) (?:use[sd]?|consum\\w*|remov\\w*)(?: \\w+){0,2}? (?:speeds? up|goes faster|runs faster|is faster|gets faster|becomes faster|gain\\w*)`,
  `(?:speeds? up|accelerat\\w*|boosts?) the (?:reaction|direction) (?:that|which) (?:use[sd]?|consum\\w*|remov\\w*)`,
  `(?:remov\\w*|tak\\w* (?:out|away)|less of|fewer of).{0,60}?(?:shift\\w*|moves?|goes|replace\\w*|make\\w* up).{0,40}?(?:towards?|to) (?:it|that|the side|what|them)`);
const ADD_DE = String.raw`(?:zugabe|zugeben|zugegeben\S*|gibt man|gibst du|hinzu\S*|dazugeb\S*|dazugegeben\S*|dazu gibt|dazu\b|zusätzlich\S*|erhöh\S*|höhere|mehr vo[nm]|mehr (?=no[2₂]|stickstoffdioxid|n[2₂]o[4₄]|edukt|ausgangsstoff))`;
const STUFF_DE = String.raw`(?:stoff\S*|edukt\S*|produkt\S*|ausgangsstoff\S*|stickstoffdioxid|no[2₂]|n[2₂]o[4₄]|davon|konz\b|konzentration\S*)`;
const AWAY_DE = String.raw`(?:verbrauch\S*|weg von|vo[nm] (?:\S+ ){1,3}?weg|davon weg|abgebaut|abbau\S*|(?:zur|auf die) anderen? seite|richtung (?:produkt\S*|edukt\S*)|zu den (?:produkten|edukten|paaren)|zum n[2₂]o[4₄]|produktseite|eduktseite|mehr (?:n[2₂]o[4₄]|paare)|(?:treffen|stoßen|begegnen)\S*(?: \S+){0,3}? (?:häufiger|öfter)|(?:häufiger|öfter)(?: \S+){0,3}? (?:treffen|zusammenstoßen|zusammen)|(?:verbinden|paarbildung|paare entstehen|entstehen paare)(?: \S+){0,3}? (?:schneller|voraus|häufiger|überwieg\S*))`;
const CONC_DE = any(
  `${ADD_DE}.{0,50}?${STUFF_DE}.{0,80}?${AWAY_DE}`,
  `${STUFF_DE}.{0,30}?(?:erhöh\\S*|zugeben|zugegeben\\S*|zugabe|dazugeb\\S*|hinzu\\S*).{0,80}?${AWAY_DE}`,
  `(?:verschiebt|verschieb\\S*|verlagert).{0,40}?(?:weg vo[nm]|vo[nm] (?:\\S+ ){1,3}?weg).{0,40}?(?:zugegeben\\S*|zugefügt\\S*|dazugegeben\\S*|zugabe|mehr)`,
  `(?:verbrauch\\S*).{0,40}?(?:zugegeben\\S*|zugefügt\\S*|zusätzlich\\S*|dazugegeben\\S*)`,
  `(?:reaktion|richtung) (?:die|welche|\\S+) (?:\\S+ ){0,2}?verbrauch\\S*.{0,30}?(?:schneller|beschleunigt)`,
  `(?:schneller|beschleunigt\\S*).{0,40}?(?:reaktion|richtung),? (?:die|welche) (?:\\S+ ){0,2}?verbrauch\\S*`,
  `(?:entfern\\S*|entnimmt|entnommen|wegnimmt|weggenommen|weniger).{0,60}?(?:verschiebt|verschieb\\S*|nachgebildet|nachgeliefert|bildet sich nach).{0,40}?(?:zu ihm|dorthin|zu dieser seite|auf diese seite|nach)`);

// Idea 3: squeezing shifts a gas mixture towards the side with fewer gas particles. "Pressure makes them react more"
// alone does not pass: the pattern needs the fewer particles, or two joining into one.
const SQUEEZE_EN = String.raw`(?:squeez\w*|compress\w*|(?:a )?smaller volume|half the volume|halv\w* the volume|less (?:room|space|volume)|reduc\w* the volume|(?:higher|more|increas\w*|rais\w*|high|greater) pressure|pressure (?:rises|goes up|is raised|increase\w*|up)|press\w* together|push\w* (?:in|together))`;
const FEWER_EN = String.raw`(?:(?:fewer|less|smaller number of|lower number of|least) (?:gas |gaseous )?(?:particles|molecules|moles)|fewer moles of gas|smaller (?:particle )?(?:count|number)|takes? up less (?:room|space))`;
const JOIN_EN = String.raw`(?:join\w*|pair\w*|two (?:particles|molecules) (?:into|become|to|make|form) one|two become one|2 (?:become|to|into|→|->) 1|n[2₂]o[4₄])`;
const GAIN_EN = String.raw`(?:more often|more frequent\w*|faster|speeds? up|sped up|gains?|favou?r\w*|wins?|ahead)`;
const PRESS_EN = any(
  // the longer form first: it takes the natural negation ("falling apart does not") into the match
  `${SQUEEZE_EN}.{0,80}?${JOIN_EN}.{0,40}?${GAIN_EN}.{0,30}?(?:falling apart|fall\\w* apart|split\\w*|the (?:other|reverse|back) (?:one|reaction|direction)) (?:doesn't|does not|do not|don't|isn't|is not)`,
  `${SQUEEZE_EN}.{0,100}?${FEWER_EN}`,
  `${FEWER_EN}.{0,80}?(?:squeez\\w*|compress\\w*|pressure|smaller volume|half the volume)`,
  `${SQUEEZE_EN}.{0,80}?${JOIN_EN}.{0,40}?${GAIN_EN}`,
  // the result on its own, when a comma has cut off the squeezing: "…, the side with fewer particles gains"
  `(?:side|direction) (?:with|that has|of) (?:the )?${FEWER_EN}.{0,40}?(?:gains?|wins?|favou?red|preferred|grows?|comes out ahead)`,
  `(?:favou?rs?|helps?|shifts? (?:it |the \\w+ )?(?:to|towards)|moves? (?:to|towards)|goes (?:to|towards)) the (?:side|direction) (?:with|that has|of) (?:the )?${FEWER_EN}`);
const SQUEEZE_DE = String.raw`(?:drück\S* (?:\S+ ){0,4}?zusammen|press\S* (?:\S+ ){0,4}?zusammen|zusammendrück\S*|zusammengedrückt|zusammenpress\S*|zusammengepresst|komprimier\S*|kompression|verdichte\S*|kleiner\S* volumen|halbe\S* volumen|volumen (?:halbier\S*|verkleiner\S*|verringer\S*)|volumenverkleinerung|weniger (?:raum|platz|volumen)|druckerhöhung|(?:höher\S*|mehr|steigend\S*|erhöht\S*|hoher|hohem|größer\S*) druck|druck (?:steigt|erhöh\S*|wird erhöht|nimmt zu|hoch))`;
const FEWER_DE = String.raw`(?:weniger (?:gas\S* )?(?:gasteilchen|teilchen|moleküle?n?|gasmoleküle?n?|mol\b)|(?:kleiner\S*|geringer\S*|niedriger\S*) (?:teilchenzahl|teilchenanzahl|zahl|anzahl|stoffmenge|gasvolumen)|kleiner\S* volumen|weniger (?:raum|platz) (?:braucht|brauchen|einnimmt|einnehmen))`;
const JOIN_DE = String.raw`(?:paar\S*|verbind\S*|verbunden|zwei teilchen (?:zu )?ein\S*|aus zwei (?:\S+ )?(?:wird |werden )?eins?|n[2₂]o[4₄])`;
const GAIN_DE = String.raw`(?:häufiger|öfter|schneller|begünstigt|gewinn\S*|bevorzugt|voraus|überwieg\S*)`;
const PRESS_DE = any(
  `${SQUEEZE_DE}.{0,80}?${JOIN_DE}.{0,40}?${GAIN_DE}.{0,30}?(?:zerfall\\S*|zerfällt|die (?:andere|rückreaktion)) (?:aber |jedoch |dagegen )?nicht`,
  `${SQUEEZE_DE}.{0,100}?${FEWER_DE}`,
  `(?:weniger (?:gas\\S* )?(?:gasteilchen|teilchen|moleküle?n?)|(?:kleiner\\S*|geringer\\S*) (?:teilchenzahl|teilchenanzahl)).{0,80}?(?:druck\\S*|zusammendrück\\S*|zusammengedrückt|komprim\\S*|kleiner\\S* volumen|halbe\\S* volumen)`,
  `${SQUEEZE_DE}.{0,80}?${JOIN_DE}.{0,40}?${GAIN_DE}`,
  // das Ergebnis allein, wenn ein Komma das Zusammendrücken abgetrennt hat: „…, gewinnt die Seite mit weniger Teilchen“
  `(?:seite|richtung) mit (?:den |der |dem )?${FEWER_DE}.{0,40}?(?:gewinn\\S*|begünstigt|bevorzugt|liegt vorn|im vorteil)`,
  `(?:gewinnt|begünstigt (?:wird )?|bevorzugt (?:wird )?|verschiebt sich (?:\\S+ ){0,3}?(?:zur|auf die|in richtung der)|geht es zur) (?:die |der )?(?:seite|richtung) mit (?:den |der |dem )?${FEWER_DE}`);

// Idea 4: heating shifts the equilibrium in the direction that takes in energy (and changes K).
const HEAT_EN = String.raw`(?:heat\w*|warm\w*|hot\w*|rais\w* t\b|higher t\b|increas\w* t\b|(?:a )?higher temperatures?|rais\w* the temperature|temperature (?:rises|goes up|increase\w*|is raised)|increas\w* (?:the |in )?temperature)`;
const ENDO_EN = String.raw`(?:endotherm\w*|tak\w* in (?:energy|heat)|takes (?:energy|heat) in|absorb\w* (?:energy|heat)|consum\w* (?:energy|heat)|us\w* up (?:energy|heat)|needs? (?:energy|heat)|costs? energy|uphill|(?:higher|larger|bigger) (?:barrier|activation energy|hump)|falling apart|fall\w* apart|split\w*|break\w* apart|dissociat\w*)`;
const COOL_EN = String.raw`(?:cool\w*|cold\w*|chill\w*|(?:a )?lower temperatures?|lower\w* the temperature|temperature (?:falls|drops|goes down))`;
const EXO_EN = String.raw`(?:exotherm\w*|giv\w* out (?:energy|heat)|gives (?:energy|heat) out|releas\w* (?:energy|heat)|giv\w* off (?:energy|heat)|downhill)`;
const TEMP_EN = any(`${HEAT_EN}.{0,100}?${ENDO_EN}`, `${ENDO_EN}.{0,80}?${HEAT_EN}`, `${COOL_EN}.{0,100}?${EXO_EN}`, `${EXO_EN}.{0,80}?${COOL_EN}`);
const HEAT_DE = String.raw`(?:erwärm\S*|erhitz\S*|heiz\S*|wärmer\S*|hitze|heiß\S*|höher\S* temperatur\S*|temperaturerhöhung|temperatur (?:steigt|erhöh\S*|wird erhöht)|wärmezufuhr)`;
const ENDO_DE = String.raw`(?:endotherm\S*|(?:energie|wärme) (?:aufnimmt|aufnehmen|aufnehmend\S*|verbraucht|verbrauchen|benötigt|braucht|kostet)|nimmt (?:energie|wärme) auf|(?:energie|wärme)verbrauchend\S*|bergauf|höher\S* (?:barriere|aktivierungsenergie)|zerfall\S*|zerfällt|zerfallen|spaltung)`;
const COOL_DE = String.raw`(?:abkühl\S*|kühl\S*|kälte|kalt\S*|kälter\S*|tiefer\S* temperatur\S*|niedriger\S* temperatur\S*|temperatur (?:sinkt|senk\S*|fällt)|temperaturerniedrigung|temperatursenkung)`;
const EXO_DE = String.raw`(?:exotherm\S*|(?:energie|wärme) (?:abgibt|abgeben|freisetzt|freisetzen|liefert|liefern)|gibt (?:energie|wärme) ab|setzt (?:energie|wärme) frei|wärmeliefernd\S*|bergab)`;
const TEMP_DE = any(`${HEAT_DE}.{0,100}?${ENDO_DE}`, `${ENDO_DE}.{0,80}?${HEAT_DE}`, `${COOL_DE}.{0,100}?${EXO_DE}`, `${EXO_DE}.{0,80}?${COOL_DE}`);
// "Heat always gives more product" rules idea 4 out. A contra pattern is tested without the matcher's negation check,
// so it starts with a guard against negations.
const HEAT_ALWAYS = {
  en: /^(?!.*(\bnot\b|n't|\bno\b|\bnever\b|\bwithout\b|\bmyth\b|\bwrong\b|endotherm|takes? in)).*(heat\w*|hot\w*|hotter|warm\w*|higher temperatures?).{0,50}(always|every time|in every case|in any case|generally).{0,50}(more (of the )?products?|higher yield|(to|towards) the products?|product side|forward)/,
  de: /^(?!.*(nicht|nichts|kein|\bnie\b|\bohne\b|falsch|endotherm|aufnimmt|nimmt .{0,10}auf)).*(erwärm\S*|erhitz\S*|hitze|wärme|höher\S* temperatur\S*|heiß\S*).{0,50}(immer|stets|in jedem fall|grundsätzlich|generell).{0,50}(mehr produkt\S*|höhere ausbeute|zu den produkten|produktseite|richtung produkt\S*)/,
};

// Idea 5: a catalyst does not shift the equilibrium; it speeds up both directions alike. The idea is itself a negative
// statement, so its negations are written out word for word (the matcher accepts a negation inside a match only when
// the pattern's source contains it literally).
const CAT_EN = any(
  /(catalyst\w*|enzymes?).{0,80}?(does not shift|doesn't shift|do not shift|don't shift|cannot shift|can't shift|not shift\w*|no shift|does not change the|doesn't change the|does not change where|doesn't change where|does not change k\b|doesn't change k\b|does not move|doesn't move|cannot move|can't move|does not affect|doesn't affect|no effect on|no influence on|cannot give more|can't give more|does not give more|doesn't give more|does not make more|doesn't make more|no more product|no extra product|leaves the (equilibrium|position|mixture|amounts|balance))/,
  /(catalyst\w*|enzymes?).{0,80}?(both (directions|reactions|rates|ways)|the two (directions|reactions|rates)).{0,40}?(alike|equally|the same|by the same|same factor|just as much)/,
  // "… speeds up the forward and the back reaction": the matcher splits at " and ", so the clause ends in "forward"
  /(catalyst\w*|enzymes?).{0,40}?(speeds? up|accelerat\w*|faster|lowers?|acts on|helps).{0,40}?\bforward$/,
  /(catalyst\w*|enzymes?).{0,80}?(alike|equally|by the same factor).{0,30}?(both|the two)/,
  /(catalyst\w*|enzymes?).{0,60}?only .{0,40}?(sooner|faster|quicker|earlier|more quickly)/,
  /(catalyst\w*|enzymes?).{0,80}?same (mixture|equilibrium|position|amounts|place|point).{0,30}?(sooner|faster|quicker|earlier|more quickly)/,
  /(catalyst\w*|enzymes?).{0,80}?(sooner|faster|quicker|earlier|more quickly).{0,40}?same (mixture|equilibrium|position|amounts|place|point)/,
  /(no shift|nothing shifts|not shift\w*).{0,40}?(catalyst\w*|enzymes?)/);
const CAT_DE = any(
  /(katalysator\S*|\bkat\b|enzym\S*).{0,80}?(verschiebt (das gleichgewicht |das gg |die lage |die gleichgewichtslage |es |sie |hier |also )?nicht|nicht verschoben|nicht verschieben|keine verschiebung|ändert (das gleichgewicht |das gg |die lage |die gleichgewichtslage |die mengen |das gemisch |die zusammensetzung |k |daran |an der lage )?nicht|ändert nichts an|keinen einfluss auf|kein einfluss auf|keine wirkung auf|keinen effekt auf|nicht die lage|nicht mehr produkt|kein zusätzliches produkt|lässt (das gleichgewicht|die lage|das gemisch|die mengen))/,
  /(katalysator\S*|\bkat\b|enzym\S*).{0,80}?(beide (richtungen|reaktionen|geschwindigkeiten)|hin- wie rückreaktion|hinreaktion wie rückreaktion|die zwei richtungen).{0,40}?(gleich|gleichermaßen|im gleichen maß|um denselben faktor)/,
  // „… beschleunigt Hin- und Rückreaktion“: Der Abgleich trennt bei „ und “, der Teilsatz endet also auf „hin-“
  /(katalysator\S*|\bkat\b|enzym\S*).{0,40}?(beschleunig\S*|schneller|senkt|wirkt auf|hilft).{0,40}?hin-$/,
  /(katalysator\S*|\bkat\b|enzym\S*).{0,80}?(gleich stark|gleichermaßen|um denselben faktor).{0,30}?beide/,
  /(katalysator\S*|\bkat\b|enzym\S*).{0,60}?nur .{0,40}?(schneller|früher|eher|rascher)/,
  /(katalysator\S*|\bkat\b|enzym\S*).{0,80}?(dasselbe|das gleiche|gleiche\S*) (gemisch|gleichgewicht|lage).{0,30}?(schneller|früher|eher|rascher)/,
  /(katalysator\S*|\bkat\b|enzym\S*).{0,80}?(schneller|früher|eher|rascher).{0,40}?(dasselbe|das gleiche|gleiche\S*) (gemisch|gleichgewicht|lage)/,
  /(keine verschiebung|nichts verschiebt sich|nicht verschoben).{0,40}?(katalysator\S*|\bkat\b|enzym\S*)/);
// The misconception "a catalyst shifts the equilibrium / gives more product" rules idea 5 out.
const CAT_SHIFTS = {
  en: /^(?!.*(\bnot\b|n't|\bno\b|\bnever\b|\bneither\b|\bwithout\b|\bmyth\b|\bwrong\b|\bcannot\b|alike|equally|\bboth\b|same factor)).*(catalyst\w*|enzymes?).{0,60}((only|just) (\w+ ){0,3}?(the )?forward|forward (reaction |rate )?(only|alone)|shifts?|shifted|pushes|drives?|moves? (the|it)|more (of the )?(products?|ammonia|yield)|higher yield|(increases?|raises?|improves?) the yield|larger k\b|(increases?|raises?) k\b|(to|towards) the products?|product side)/,
  de: /^(?!.*(nicht|nichts|kein|\bnie\b|\bohne\b|falsch|\bbeide|gleichermaßen|gleich stark|denselben faktor)).*(katalysator\S*|\bkat\b|enzym\S*).{0,60}(nur (\S+ ){0,3}?hinreaktion|verschiebt|verschieb\S*|verschoben|verlagert|mehr (produkt\S*|ammoniak|ausbeute)|höhere ausbeute|(erhöht|steigert|verbessert) die ausbeute|größeres k\b|zu den produkten|produktseite|richtung produkt\S*)/,
};

const BOX = { engine: 'react', reaction: 'n2o4', amount: 40, panel: 'counts' } as const;

export const UNIT25: UnitContent = {
  n: 25,
  title: b('Le Chatelier: disturbing an equilibrium', 'Le Chatelier: ein Gleichgewicht stören'),
  lead: b('An equilibrium stays put only as long as its conditions do. This unit shows what happens when you heat it, squeeze it or add to it, and why.',
    'Ein Gleichgewicht bleibt nur bestehen, solange sich seine Bedingungen nicht ändern. Diese Einheit zeigt, was passiert, wenn man es erwärmt, zusammendrückt oder etwas dazugibt, und warum.'),

  puzzle: {
    title: b('The wrong temperature?', 'Die falsche Temperatur?'),
    lead: b('Ammonia, NH₃, is the raw material of nitrogen fertiliser. It is made from the nitrogen of the air and hydrogen: N₂ + 3 H₂ ⇌ 2 NH₃. The reaction is reversible (unit 24) and gives out energy, and the table shows where its equilibrium lies at two temperatures.',
      'Ammoniak, NH₃, ist der Grundstoff für Stickstoffdünger. Man stellt es aus dem Stickstoff der Luft und Wasserstoff her: N₂ + 3 H₂ ⇌ 2 NH₃. Die Reaktion ist umkehrbar (Einheit 24) und gibt Energie ab, und die Tabelle zeigt, wo ihr Gleichgewicht bei zwei Temperaturen liegt.'),
    data: {
      caption: b('K is the equilibrium constant from unit 24: a large K means mostly ammonia at equilibrium, a small K mostly unreacted gas. The values are calculated with the heat and the entropy of the reaction taken as constant, a model: tabulated values at 450 °C are a few times smaller. They hold for gases at normal pressure (1 bar).',
        'K ist die Gleichgewichtskonstante aus Einheit 24: Ein großes K bedeutet im Gleichgewicht überwiegend Ammoniak, ein kleines K überwiegend die Ausgangsgase. Die Werte sind berechnet, wobei Reaktionswärme und Entropie als konstant genommen werden (ein Modell): Tabellenwerte bei 450 °C sind einige Male kleiner. Sie gelten für Gase bei normalem Druck (1 bar).'),
      head: [b('', ''), b('at 25 °C', 'bei 25 °C'), b('at 450 °C', 'bei 450 °C')],
      rows: [
        { cells: [b('K', 'K'), b('540,000', '540 000'), b('0.0002 (model)', '0,0002 (Modell)')] },
        { cells: [b('The mixture at equilibrium, at 1 bar', 'Das Gemisch im Gleichgewicht, bei 1 bar'), b('almost only ammonia', 'fast nur Ammoniak'), b('hardly any ammonia', 'kaum Ammoniak')] },
        { cells: [b('What ammonia plants use', 'Was Ammoniakanlagen nutzen'), b('no plant', 'keine Anlage'), b('plants run at about 400–500 °C', 'Anlagen laufen bei etwa 400–500 °C')], mystery: true },
      ],
    },
    clash: b('In the cold almost everything would end up as ammonia, in the heat almost nothing: K is billions of times smaller at 450 °C than at 25 °C. Yet ammonia plants heat their gas to about 400–500 °C. Why would anyone run this reaction hot?',
      'In der Kälte würde fast alles zu Ammoniak, in der Hitze fast nichts: K ist bei 450 °C um Milliarden Mal kleiner als bei 25 °C. Trotzdem heizen Ammoniakanlagen ihr Gas auf etwa 400–500 °C. Warum lässt man diese Reaktion heiß ablaufen?'),
    question: {
      id: 'u25-puzzle', unit: 25, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'predict',
      concepts: ['u25.compromise', 'u25.temperature'], targets: ['rate-vs-position', 'catalyst-shifts-equilibrium', 'ea-is-dh'],
      prompt: b('Your best guess:', 'Deine beste Vermutung:'),
      options: [
        { text: b('At 450 °C the reaction runs faster, and a faster reaction ends with more ammonia', 'Bei 450 °C läuft die Reaktion schneller, und eine schnellere Reaktion endet mit mehr Ammoniak'), mis: 'rate-vs-position' },
        { text: b('The catalyst in the reactor shifts the hot equilibrium back towards ammonia', 'Der Katalysator im Reaktor verschiebt das heiße Gleichgewicht zurück zum Ammoniak'), mis: 'catalyst-shifts-equilibrium' },
        { text: b('In the cold the mixture would be far too slow; heat buys speed and costs yield', 'In der Kälte käme das Gemisch viel zu langsam voran; Wärme bringt Tempo und kostet Ausbeute'), correct: true },
        { text: b('The reaction takes in energy overall, so it must be fed with heat to run at all', 'Die Reaktion nimmt insgesamt Energie auf, also muss man ihr Wärme zuführen, damit sie überhaupt läuft'), mis: 'ea-is-dh' },
      ],
      explain: b('Heat buys speed. Where an equilibrium lies and how fast it is reached are two separate questions. At 25 °C the equilibrium would be almost pure ammonia, but nitrogen and hydrogen react so slowly there that the plant would produce next to nothing. At about 400–500 °C the gas reacts in the short time it spends in the reactor. The price is an equilibrium with far less ammonia (at 1 bar, hardly any), and the catalyst does not change that price: it speeds up both directions alike. The reaction gives out energy overall; the heat is not its fuel. Why heating moves this equilibrium away from ammonia, the four pictures below explain with a simpler reaction.',
        'Wärme bringt Tempo. Wo ein Gleichgewicht liegt und wie schnell es sich einstellt, sind zwei getrennte Fragen. Bei 25 °C bestünde das Gleichgewicht fast nur aus Ammoniak, aber Stickstoff und Wasserstoff reagieren dort so langsam, dass die Anlage so gut wie nichts herstellen würde. Bei etwa 400–500 °C reagiert das Gas in der kurzen Zeit, die es im Reaktor verbringt. Der Preis ist ein Gleichgewicht mit viel weniger Ammoniak (bei 1 bar fast keinem), und der Katalysator ändert diesen Preis nicht: Er beschleunigt beide Richtungen gleich stark. Die Reaktion gibt insgesamt Energie ab; die Wärme ist nicht ihr Brennstoff. Warum Erwärmen dieses Gleichgewicht vom Ammoniak wegbewegt, erklären die vier Bilder unten an einer einfacheren Reaktion.'),
    } as ChoiceItem,
    after: b('Next: disturb an equilibrium yourself in the Reaction Box. Heat it, squeeze it, add to it.',
      'Als Nächstes: Störe in der Reaktionsbox selbst ein Gleichgewicht. Erwärme es, drück es zusammen, gib etwas dazu.'),
  },

  idea: {
    title: b('What happens when an equilibrium is disturbed', 'Was passiert, wenn ein Gleichgewicht gestört wird'),
    steps: [
      { pic: 'u25-balance', text: b('Take the brown gas of unit 24. Two NO₂ molecules can join into a colourless pair, N₂O₄, and a pair can fall apart again. At equilibrium as many pairs form each second as fall apart, so the amounts stay put. It is like a bathtub with the tap running and the plug out: the water level holds as long as inflow and outflow are equal. Change one flow more than the other, and the level moves until the two are equal again.',
        'Nimm das braune Gas aus Einheit 24. Zwei NO₂-Moleküle können sich zu einem farblosen Paar verbinden, N₂O₄, und ein Paar kann wieder zerfallen. Im Gleichgewicht entstehen in jeder Sekunde so viele Paare, wie zerfallen, also bleiben die Mengen gleich. Es ist wie bei einer Badewanne mit laufendem Hahn und offenem Abfluss: Der Wasserstand hält sich, solange Zufluss und Abfluss gleich groß sind. Ändert sich der eine stärker als der andere, wandert der Wasserstand, bis beide wieder gleich groß sind.') },
      { pic: 'u25-add', text: b('Put more NO₂ into the tube. Now NO₂ molecules meet each other more often, so pairs form faster than before. Pairs still fall apart at the old pace, so their number grows, and the more pairs there are, the more fall apart each second. Soon both rates are equal again: with more N₂O₄ than before, and still a little more NO₂. The mixture has moved away from what was added, but only part of the way. Open the tap further and the level rises until the fuller tub drains as fast as it fills; it does not sink back.',
        'Gib mehr NO₂ in das Röhrchen. Jetzt treffen sich NO₂-Moleküle häufiger, also entstehen Paare schneller als vorher. Die Paare zerfallen noch im alten Tempo, also werden es mehr, und je mehr Paare es gibt, desto mehr zerfallen pro Sekunde. Bald sind beide Geschwindigkeiten wieder gleich groß: mit mehr N₂O₄ als vorher und immer noch etwas mehr NO₂. Das Gemisch hat sich von dem wegbewegt, was dazukam, aber nur einen Teil des Weges. Dreh den Hahn weiter auf, und der Wasserstand steigt, bis die vollere Wanne so schnell abläuft, wie sie sich füllt; er sinkt nicht zurück.') },
      { pic: 'u25-squeeze', text: b('Push the same gas into half the volume. Every NO₂ now meets another NO₂ twice as often, so pairs form faster. A pair falls apart all by itself. It needs no partner, so crowding does not speed that up. Joining wins out until fewer NO₂ and more pairs are left. Squeezing favours the side with fewer particles: here one N₂O₄ in place of two NO₂.',
        'Drück dasselbe Gas auf das halbe Volumen zusammen. Jedes NO₂ trifft jetzt doppelt so oft auf ein anderes NO₂, also entstehen Paare schneller. Ein Paar zerfällt ganz von allein. Es braucht keinen Partner, also wird der Zerfall im Gedränge nicht schneller. Das Verbinden überwiegt, bis weniger NO₂ und mehr Paare übrig sind. Zusammendrücken begünstigt die Seite mit weniger Teilchen: hier ein N₂O₄ anstelle von zwei NO₂.') },
      { pic: 'u25-heat', text: b('Heat makes both reactions faster, but not equally. Joining gives out 55 kJ/mol (kilojoules per mole), so falling apart has to take that energy in: it is the uphill direction, the one with the higher barrier. Unit 22 showed that warming helps a reaction more, the higher its barrier is. So in the heat falling apart gains more, and a hot tube is deep brown; in ice joining keeps the upper hand, and the tube turns pale. Unlike adding or squeezing, heating changes K itself: for joining it is 3.2 at 25 °C and 0.036 at 100 °C (calculated with ΔH and ΔS taken as constant; measured values at 25 °C are roughly twice as large).',
        'Wärme macht beide Reaktionen schneller, aber nicht gleich stark. Beim Verbinden werden 55 kJ/mol frei (Kilojoule pro Mol), also muss der Zerfall diese Energie aufnehmen: Es ist die Richtung bergauf, die mit der höheren Barriere. Einheit 22 hat gezeigt, dass Erwärmen einer Reaktion umso mehr hilft, je höher ihre Barriere ist. In der Wärme gewinnt also der Zerfall mehr, und ein heißes Röhrchen ist tiefbraun; in Eis behält das Verbinden die Oberhand, und das Röhrchen wird blass. Anders als Zugeben oder Zusammendrücken ändert Erwärmen K selbst: Für das Verbinden liegt es bei 3,2 bei 25 °C und 0,036 bei 100 °C (berechnet, ΔH und ΔS als konstant genommen; gemessene Werte liegen bei 25 °C etwa doppelt so hoch).') },
    ],
    close: b('A catalyst speeds up both directions alike, so it shifts nothing; the equilibrium only arrives sooner. Chemists sum all of this up as Le Chatelier\'s principle: change a condition of an equilibrium, and the mixture shifts in the direction that offsets part of the change. The principle names the direction. The reason is always that one of the two rates changed more than the other.',
      'Ein Katalysator beschleunigt beide Richtungen gleich stark, also verschiebt er nichts; das Gleichgewicht stellt sich nur schneller ein. In der Chemie fasst man all das als Prinzip von Le Chatelier zusammen (auch: Prinzip vom kleinsten Zwang): Ändert man eine Bedingung eines Gleichgewichts, verschiebt sich das Gemisch in die Richtung, die einen Teil der Änderung ausgleicht. Das Prinzip nennt die Richtung. Der Grund ist immer, dass sich eine der beiden Geschwindigkeiten stärker geändert hat als die andere.'),
  },

  explore: {
    guided: true,
    title: b('The Reaction Box', 'Die Reaktionsbox'),
    intro: b('The box holds the brown gas NO₂ and its colourless pairs N₂O₄ from unit 24, starting as 40 NO₂ at 25 °C. The cards under the picture count both kinds, and the panel “Amounts over time” draws the counts and marks every change you make. When the amounts have stopped changing, the line under the picture says so and gives their average: wait for it after each change. The box is a model. Its few particles stand for some 10²² molecules, so single runs differ by two or three.',
      'In der Box sind das braune Gas NO₂ und seine farblosen Paare N₂O₄ aus Einheit 24, am Anfang 40 NO₂ bei 25 °C. Die Karten unter dem Bild zählen beide Sorten, und das Feld „Mengen im Zeitverlauf“ zeichnet die Zahlen auf und markiert jede Änderung, die du vornimmst. Wenn sich die Mengen nicht mehr ändern, steht das unter dem Bild, mit ihrem Mittelwert: Warte nach jeder Änderung darauf. Die Box ist ein Modell. Ihre wenigen Teilchen stehen für etwa 10²² Moleküle, deshalb unterscheiden sich einzelne Läufe um zwei oder drei.'),
    tasks: [
      { id: 'settle', key: true, text: b('Let the box run at 25 °C until the line under the picture says that the amounts have stopped changing. Note the two numbers in that message.',
        'Lass die Box bei 25 °C laufen, bis unter dem Bild steht, dass sich die Mengen nicht mehr ändern. Merk dir die beiden Zahlen in dieser Meldung.') },
      { id: 'heat', key: true, text: b('Set the temperature to 80 °C or more and wait until the amounts are steady again. Which of the two counts went up?',
        'Stell die Temperatur auf 80 °C oder mehr und warte, bis die Mengen wieder gleich bleiben. Welche der beiden Zahlen ist gestiegen?') },
      { id: 'squeeze', key: true, text: b('Stay hot. Choose “half the volume” and follow the two counts from the moment the wall has moved in until they are steady.',
        'Bleib bei der hohen Temperatur. Wähle „halbes Volumen“ und verfolge die beiden Zahlen von dem Moment an, in dem die Wand hereingefahren ist, bis sie gleich bleiben.') },
      { id: 'add', key: true, text: b('Press “+10 NO₂”. Read the NO₂ count at once, and again when the amounts are steady.',
        'Drück auf „+10 NO₂“. Lies die Zahl der NO₂-Teilchen sofort ab und noch einmal, wenn die Mengen gleich bleiben.') },
      { id: 'cool', text: b('Cool the box to 0 °C or below and let it settle. Give it time: in the cold everything is slower.',
        'Kühl die Box auf 0 °C oder darunter ab und warte, bis sich die Mengen nicht mehr ändern. Lass ihr Zeit: In der Kälte läuft alles langsamer.') },
      { id: 'catalyst', challenge: true, text: b('Note the two numbers in the message under the picture as they are now. Then switch on the “model catalyst” and wait until the amounts are steady again. What has changed, and what has not?',
        'Merk dir die beiden Zahlen in der Meldung unter dem Bild, wie sie jetzt sind. Schalte dann den „Modell-Katalysator“ ein und warte, bis die Mengen wieder gleich bleiben. Was hat sich geändert, und was nicht?') },
    ],
    notes: {
      settle: b('The counts stopped changing with both kinds in the box (about 8 NO₂ and 16 N₂O₄; single runs differ by two or three). The flashes went on all the same. Pairs form as fast as they fall apart. This is the [[dynamic-equilibrium]] of unit 24, and it is the starting point for every disturbance that follows.',
        'Die Zahlen haben sich nicht mehr geändert, und beide Sorten waren in der Box (etwa 8 NO₂ und 16 N₂O₄; einzelne Läufe unterscheiden sich um zwei oder drei). Die Blitze gingen trotzdem weiter. Paare entstehen so schnell, wie sie zerfallen. Das ist, wie in Einheit 24, ein [[dynamic-equilibrium]], und es ist der Ausgangspunkt für jede Störung, die jetzt folgt.'),
      heat: b('After heating, the NO₂ count climbed and the number of pairs dropped: in the hot box most particles are single NO₂. Both reactions became faster, but falling apart gained far more. It is the direction that takes in energy, and in this model joining has almost no barrier, so falling apart has one of about 55 kJ/mol. So for a while more pairs fell apart than formed. With fewer pairs left, fewer could fall apart, and the two rates met again at a new mixture.',
        'Nach dem Erwärmen ist die Zahl der NO₂-Teilchen gestiegen und die Zahl der Paare gesunken: In der heißen Box sind die meisten Teilchen einzelne NO₂. Beide Reaktionen wurden schneller, aber der Zerfall hat viel mehr gewonnen. Es ist die Richtung, die Energie aufnimmt, und in diesem Modell hat das Verbinden fast keine Barriere, das Zerfallen also eine von etwa 55 kJ/mol. Eine Zeit lang zerfielen deshalb mehr Paare, als entstanden. Mit weniger Paaren konnten weniger zerfallen, und die beiden Geschwindigkeiten trafen sich bei einem neuen Gemisch wieder.'),
      squeeze: b('Just after the wall had moved in, nothing had reacted yet: the same particles in half the room. Then the NO₂ count fell by a few and the number of pairs rose. In half the volume every NO₂ meets another twice as often, so joining sped up. Falling apart needs no partner and kept its pace. The mixture shifted to the side with fewer particles.',
        'Kurz nachdem die Wand hereingefahren war, hatte noch nichts reagiert: dieselben Teilchen im halben Raum. Dann ist die Zahl der NO₂-Teilchen um einige gesunken und die Zahl der Paare gestiegen. Im halben Volumen trifft jedes NO₂ doppelt so oft auf ein anderes, also wurde das Verbinden schneller. Der Zerfall braucht keinen Partner und blieb bei seinem Tempo. Das Gemisch hat sich zur Seite mit weniger Teilchen verschoben.'),
      add: b('Right after the button the NO₂ count was 10 higher. Then it sank by a few, and the number of pairs grew: more NO₂ particles meet more often, so joining was faster than falling apart for a while. But the NO₂ count did not sink back to where it was before. The new balance has more pairs and also more NO₂ than the old one. The addition was offset in part, not undone.',
        'Gleich nach dem Knopfdruck waren es 10 NO₂ mehr. Dann ist die Zahl um einige gesunken, und die Zahl der Paare ist gewachsen: Mehr NO₂-Teilchen treffen sich häufiger, also war das Verbinden eine Zeit lang schneller als der Zerfall. Aber die Zahl der NO₂-Teilchen ist nicht auf den alten Wert zurückgesunken. Das neue Gleichgewicht hat mehr Paare und auch mehr NO₂ als das alte. Die Zugabe wurde zum Teil ausgeglichen, nicht rückgängig gemacht.'),
      cool: b('In the cold nearly all NO₂ disappeared into pairs, and the back wall turned pale. Cooling slows both reactions, but falling apart, the one with the high barrier, loses far more. Joining gives out energy, and the direction that gives out energy comes out ahead when it gets colder. It also took longer to settle: both reactions are slow now.',
        'In der Kälte ist fast alles NO₂ in Paaren verschwunden, und die Rückwand wurde blass. Abkühlen bremst beide Reaktionen, aber der Zerfall, die Reaktion mit der hohen Barriere, verliert viel mehr. Beim Verbinden wird Energie frei, und die Richtung, die Energie abgibt, liegt vorn, wenn es kälter wird. Es hat auch länger gedauert, bis sich die Mengen nicht mehr änderten: Beide Reaktionen sind jetzt langsam.'),
      catalyst: b('The flashes came about four times as often, in both directions, and the two counts stayed where they were, apart from the usual wobble. The model catalyst speeds up joining and falling apart by the same factor, so two equal rates stay equal. A [[catalyst]] cannot shift an equilibrium. It only gets the mixture there sooner.',
        'Die Blitze kamen etwa viermal so oft, in beiden Richtungen, und die beiden Zahlen blieben, wo sie waren, abgesehen vom üblichen Schwanken. Der Modell-Katalysator beschleunigt Verbinden und Zerfallen um denselben Faktor, also bleiben zwei gleich große Geschwindigkeiten gleich groß. Ein [[catalyst]] kann ein Gleichgewicht nicht verschieben. Er bringt das Gemisch nur schneller dorthin.'),
    },
    check: {
      id: 'u25-check', unit: 25, kind: 'rank', format: 'rank', evidence: 'predict', concepts: ['u25.temperature', 'u25.pressure'],
      prompt: b('Four boxes with the same number of nitrogen atoms, each settled. Rank them by the number of single NO₂ particles, most first.',
        'Vier Boxen mit gleich vielen Stickstoffatomen, jede im Gleichgewicht. Ordne sie nach der Zahl der einzelnen NO₂-Teilchen, die meisten zuerst.'),
      order: [b('100 °C, full box', '100 °C, ganze Box'), b('100 °C, half the volume', '100 °C, halbes Volumen'), b('0 °C, full box', '0 °C, ganze Box'), b('0 °C, half the volume', '0 °C, halbes Volumen')],
      explain: b('Heat favours falling apart, the direction that takes in energy, so both hot boxes hold far more single NO₂ than both cold ones. At each temperature squeezing favours joining, because two NO₂ meet more often in less room: the half volume holds fewer NO₂ than the full box. Here the temperature makes the bigger difference.',
        'Wärme begünstigt der Zerfall, die Richtung, die Energie aufnimmt; deshalb enthalten beide heißen Boxen viel mehr einzelne NO₂ als beide kalten. Bei jeder Temperatur begünstigt Zusammendrücken das Verbinden, weil sich zwei NO₂ auf weniger Raum häufiger treffen: Im halben Volumen sind es weniger NO₂ als in der ganzen Box. Hier macht die Temperatur den größeren Unterschied.'),
    } as RankItem,
  },

  predictions: [
    {
      item: {
        id: 'u25-syringe', unit: 25, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'predict',
        concepts: ['u25.pressure', 'u25.disturb'], targets: ['shift-undoes-fully'],
        prompt: b('A gas syringe holds the brown equilibrium mixture of NO₂ and N₂O₄ at room temperature. You push the plunger in quickly, to half the volume. At that moment the gas looks darker: the same NO₂ in half the room. What do you see in the seconds after, while the temperature stays the same?',
          'Eine Gasspritze enthält das braune Gleichgewichtsgemisch aus NO₂ und N₂O₄ bei Raumtemperatur. Du drückst den Kolben schnell hinein, auf das halbe Volumen. In diesem Moment sieht das Gas dunkler aus: dasselbe NO₂ im halben Raum. Was siehst du in den Sekunden danach, während die Temperatur gleich bleibt?'),
        options: [
          { text: b('The gas stays exactly that dark: nothing can get in or out', 'Das Gas bleibt genau so dunkel: Es kann nichts hinein oder hinaus') },
          { text: b('It fades all the way back to the colour before the push', 'Es hellt sich wieder auf, bis zur Farbe vor dem Zusammendrücken'), mis: 'shift-undoes-fully' },
          { text: b('It grows darker still: under pressure more NO₂ forms', 'Es wird noch dunkler: Unter Druck entsteht mehr NO₂') },
          { text: b('It fades a little but stays darker than before the push', 'Es hellt sich etwas auf, bleibt aber dunkler als vor dem Zusammendrücken'), correct: true },
        ],
        explain: b('It fades a little and stays darker than before. In half the volume NO₂ molecules meet more often, so pairs form faster than they fall apart, and brown NO₂ turns into colourless N₂O₄. That goes on only until the two rates are equal again, and that point comes long before the old colour is back. The shift offsets part of the squeeze, never all of it.',
          'Es hellt sich etwas auf und bleibt dunkler als vorher. Im halben Volumen treffen sich NO₂-Moleküle häufiger, also entstehen Paare schneller, als sie zerfallen, und braunes NO₂ wird zu farblosem N₂O₄. Das geht nur so lange, bis beide Geschwindigkeiten wieder gleich groß sind, und dieser Punkt ist erreicht, lange bevor die alte Farbe zurück ist. Die Verschiebung gleicht einen Teil des Zusammendrückens aus, nie alles.'),
      } as ChoiceItem,
      show: { ...BOX, temp: 50, volume: 0.5 },
      revealText: b('In the real experiment the brown deepens at the push and then fades a little. The box shows why, at 50 °C, where the shift is easy to see. The full box settles at about 16 NO₂ and 12 N₂O₄; the picture shows it in half the volume, where it settles at about 12 NO₂ and 14 N₂O₄ (single runs differ by two or three). Twelve NO₂ in half the room are still more NO₂ per volume than 16 in the full box, so the squeezed gas stays darker than it was at the start.',
        'Im echten Versuch wird das Braun beim Zusammendrücken kräftiger und verblasst dann etwas. Die Box zeigt, warum, und zwar bei 50 °C, wo die Verschiebung gut zu sehen ist. In der ganzen Box stellen sich etwa 16 NO₂ und 12 N₂O₄ ein; das Bild zeigt sie mit halbem Volumen, wo sich etwa 12 NO₂ und 14 N₂O₄ einstellen (einzelne Läufe unterscheiden sich um zwei oder drei). Zwölf NO₂ im halben Raum sind immer noch mehr NO₂ pro Volumen als 16 in der ganzen Box, also bleibt das zusammengedrückte Gas dunkler, als es am Anfang war.'),
      extra: {
        title: b('Count the NO₂ per volume', 'Zähle die NO₂ pro Volumen'),
        steps: [
          b('Before the push: the box at 50 °C holds about 16 NO₂ in the full volume.', 'Vor dem Zusammendrücken: Die Box enthält bei 50 °C etwa 16 NO₂ im ganzen Volumen.'),
          b('Just after the push nothing has reacted yet: 16 NO₂ in half the volume. That is as dense as 32 in the full box, so the gas looks darker.', 'Kurz danach hat noch nichts reagiert: 16 NO₂ im halben Volumen. Das ist so dicht wie 32 in der ganzen Box, also sieht das Gas dunkler aus.'),
          b('Now every NO₂ meets another twice as often, and pairs form faster than they fall apart. The NO₂ count sinks to about 12.', 'Jetzt trifft jedes NO₂ doppelt so oft auf ein anderes, und Paare entstehen schneller, als sie zerfallen. Die Zahl der NO₂ sinkt auf etwa 12.'),
          b('12 in half the volume are as dense as 24 in the full box: paler than 32, still darker than 16.', '12 im halben Volumen sind so dicht wie 24 in der ganzen Box: blasser als 32, immer noch dunkler als 16.'),
        ],
      },
    },
    {
      item: {
        id: 'u25-ammonia', unit: 25, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'transfer',
        concepts: ['u25.pressure', 'u25.compromise'], targets: ['catalyst-shifts-equilibrium', 'rate-vs-position'],
        prompt: b('Back to ammonia: N₂ + 3 H₂ ⇌ 2 NH₃ gives out energy, and 4 gas particles become 2. In a reactor the mixture has settled at 450 °C and 200 bar (about 200 times normal air pressure). Which change leaves more ammonia in the mixture once it has settled again?',
          'Zurück zum Ammoniak: N₂ + 3 H₂ ⇌ 2 NH₃ gibt Energie ab, und aus 4 Gasteilchen werden 2. In einem Reaktor hat sich das Gleichgewicht bei 450 °C und 200 bar eingestellt (etwa das 200-Fache des normalen Luftdrucks). Welche Änderung führt zu mehr Ammoniak im Gemisch, sobald es wieder im Gleichgewicht ist?'),
        options: [
          { text: b('A more active catalyst: it turns more of the gas into ammonia', 'Ein wirksamerer Katalysator: Er setzt mehr von dem Gas zu Ammoniak um'), mis: 'catalyst-shifts-equilibrium' },
          { text: b('300 bar instead of 200 bar: 4 particles become 2 on the way to ammonia', '300 bar statt 200 bar: Auf dem Weg zum Ammoniak werden aus 4 Teilchen 2'), correct: true },
          { text: b('550 °C instead of 450 °C: the hotter gas reacts faster', '550 °C statt 450 °C: Das heißere Gas reagiert schneller'), mis: 'rate-vs-position' },
          { text: b('Ten times as long in the reactor: more time, more ammonia', 'Zehnmal so lange im Reaktor: mehr Zeit, mehr Ammoniak') },
        ],
        explain: b('More pressure. Squeezing favours the direction that lowers the number of gas particles, and on the way to ammonia 4 particles become 2. A better catalyst and more time change nothing in a mixture that has already settled: both reactions already run equally fast. And 550 °C would make the gas react faster but leave less ammonia, because heating favours the direction that takes in energy, here the way back.',
          'Mehr Druck. Zusammendrücken begünstigt die Richtung, in der die Zahl der Gasteilchen sinkt, und auf dem Weg zum Ammoniak werden aus 4 Teilchen 2. Ein besserer Katalysator und mehr Zeit ändern nichts an einem Gemisch, das schon im Gleichgewicht ist: Beide Reaktionen laufen bereits gleich schnell. Und bei 550 °C würde das Gas schneller reagieren, aber weniger Ammoniak übrig lassen, weil Erwärmen die Richtung begünstigt, die Energie aufnimmt, hier den Rückweg.'),
      } as ChoiceItem,
      show: { ...BOX, temp: 0, volume: 0.5 },
      revealText: b('More pressure gives more ammonia, and it makes the gas react faster as well. That is why plants work at about 200 bar; still higher pressures would help further, but the vessels and pumps would cost more than the extra ammonia is worth. The box cannot show ammonia. It shows 2 NO₂ ⇌ N₂O₄, which also gives out energy and also has fewer particles on the product side, under the conditions that favour the product most: cold and squeezed, about 2 NO₂ beside 19 N₂O₄.',
        'Mehr Druck bringt mehr Ammoniak, und das Gas reagiert außerdem schneller. Deshalb arbeiten Anlagen bei etwa 200 bar; noch höhere Drücke würden weiter helfen, aber Behälter und Pumpen würden mehr kosten, als das zusätzliche Ammoniak wert ist. Die Box kann kein Ammoniak zeigen. Sie zeigt 2 NO₂ ⇌ N₂O₄, das ebenfalls Energie abgibt und ebenfalls weniger Teilchen auf der Produktseite hat, unter den Bedingungen, die das Produkt am stärksten begünstigen: kalt und zusammengedrückt, etwa 2 NO₂ neben 19 N₂O₄.'),
      extra: {
        title: b('Four changes, one at a time', 'Vier Änderungen, eine nach der anderen'),
        steps: [
          b('A catalyst speeds up both directions alike. The mixture arrives sooner, but at the same place.', 'Ein Katalysator beschleunigt beide Richtungen gleich stark. Das Gemisch kommt früher an, aber am selben Ort.'),
          b('More time changes nothing either: at equilibrium both reactions already run equally fast.', 'Mehr Zeit ändert auch nichts: Im Gleichgewicht laufen beide Reaktionen bereits gleich schnell.'),
          b('Heating helps the direction that takes in energy. Here that is the way back, from ammonia to N₂ and H₂: hotter means less ammonia.', 'Erwärmen hilft der Richtung, die Energie aufnimmt. Das ist hier der Rückweg, vom Ammoniak zu N₂ und H₂: Heißer bedeutet weniger Ammoniak.'),
          b('Squeezing helps the direction that lowers the number of particles. On the way to ammonia 4 become 2: more pressure, more ammonia.', 'Zusammendrücken hilft der Richtung, in der die Teilchenzahl sinkt. Auf dem Weg zum Ammoniak werden aus 4 Teilchen 2: mehr Druck, mehr Ammoniak.'),
        ],
      },
    },
  ],

  examples: [
    {
      title: b('The NO₂ tube in ice and in hot water', 'Das NO₂-Röhrchen in Eis und in heißem Wasser'), tag: 'NO2', show: { ...BOX, temp: 0 },
      numbers: [{ v: 'K = 25', label: b('for joining at 0 °C', 'für das Verbinden bei 0 °C') }, { v: 'K = 0.036', label: b('for joining at 100 °C', 'für das Verbinden bei 100 °C') }, { v: 'ΔH = −55 kJ/mol', label: b('for joining: energy is given out', 'für das Verbinden: Energie wird frei') }],
      body: b('A sealed tube of NO₂ is pale yellow in ice water and deep brown in hot water, as often as you like. Joining gives out 55 kJ/mol, so falling apart is the direction that takes in energy and has the higher barrier. Heating speeds it up far more than joining; cooling slows it down far more. In the box that means about 4 NO₂ beside 18 N₂O₄ at 0 °C (the picture) and about 32 NO₂ beside 4 N₂O₄ at 100 °C.',
        'Ein zugeschmolzenes Röhrchen mit NO₂ ist in Eiswasser hellgelb und in heißem Wasser tiefbraun, so oft man will. Beim Verbinden werden 55 kJ/mol frei, also ist der Zerfall die Richtung, die Energie aufnimmt und die höhere Barriere hat. Erwärmen beschleunigt es viel stärker als das Verbinden; Abkühlen bremst es viel stärker. In der Box bedeutet das etwa 4 NO₂ neben 18 N₂O₄ bei 0 °C (das Bild) und etwa 32 NO₂ neben 4 N₂O₄ bei 100 °C.'),
      soWhat: b('A change of temperature is the one disturbance that changes K itself. That is why every value of K comes with a temperature, and why the tube works as a thermometer you can read by its colour.',
        'Eine Temperaturänderung ist die einzige Störung, die K selbst ändert. Deshalb gehört zu jedem Wert von K eine Temperatur, und deshalb taugt das Röhrchen als Thermometer, das man an der Farbe abliest.'),
    },
    {
      title: b('The ammonia plant: a compromise', 'Die Ammoniakanlage: ein Kompromiss'), tag: 'NH3', show: { ...BOX, temp: 100, volume: 0.5 },
      numbers: [{ v: '400–500 °C', label: b('in the reactor, on an iron catalyst', 'im Reaktor, an einem Eisenkatalysator') }, { v: '≈ 200 bar', label: b('pressure in the reactor', 'Druck im Reaktor') }, { v: '15 %', label: b('of the gas reacts on one pass', 'des Gases reagieren bei einem Durchgang') }],
      body: b('Cold, the equilibrium would be almost pure ammonia, but the reaction would hardly move, even with a catalyst. Hot, it is fast, but K falls from 540,000 at 25 °C to about 0.0002 at 450 °C (calculated values, as in the puzzle). At 1 bar that leaves hardly any ammonia. Pressure helps twice: it shifts the mixture towards ammonia (2 particles instead of 4) and makes the gas react faster; at 200 bar the equilibrium mixture holds roughly a third ammonia instead of half a percent. The picture stands in with the NO₂ box, hot and squeezed: heat pushes it towards single NO₂, the squeeze brings back a part (about 28 NO₂ beside 6 N₂O₄, against 32 beside 4 in the full box).',
        'Kalt bestünde das Gleichgewicht fast nur aus Ammoniak, aber die Reaktion käme kaum voran, selbst mit Katalysator. Heiß ist sie schnell, aber K fällt von 540 000 bei 25 °C auf etwa 0,0002 bei 450 °C (berechnete Werte wie im Rätsel). Bei 1 bar bleibt dann kaum Ammoniak übrig. Druck hilft doppelt: Er verschiebt das Gemisch zum Ammoniak (2 Teilchen statt 4) und lässt das Gas schneller reagieren; bei 200 bar enthält das Gleichgewichtsgemisch etwa ein Drittel Ammoniak statt eines halben Prozents. Das Bild zeigt als Ersatz die NO₂-Box, heiß und zusammengedrückt: Die Wärme schiebt sie zu einzelnen NO₂, das Zusammendrücken holt einen Teil zurück (etwa 28 NO₂ neben 6 N₂O₄, gegenüber 32 neben 4 in der ganzen Box).'),
      soWhat: b('The plant makes up for the poor yield per pass with a trick from this unit: the gas is cooled until the ammonia turns liquid and runs off, and the unreacted nitrogen and hydrogen go round again. Taking the product away keeps the mixture from ever settling, and in the end about 98 % of the gas becomes ammonia.',
        'Die geringe Ausbeute pro Durchgang gleicht die Anlage mit einem Kniff aus dieser Einheit aus: Das Gas wird abgekühlt, bis das Ammoniak flüssig wird und abläuft, und der unverbrauchte Stickstoff und Wasserstoff gehen wieder in den Reaktor. Weil das Produkt entfernt wird, kommt das Gemisch nie zur Ruhe, und am Ende werden etwa 98 % des Gases zu Ammoniak.'),
    },
    {
      title: b('Where the model breaks: a rule for the direction only', 'Wo das Modell versagt: eine Regel nur für die Richtung'), tag: 'Ar', show: { ...BOX, temp: 50 },
      numbers: [{ v: '≈ 16 + 12', label: b('NO₂ and N₂O₄ in the box at 50 °C', 'NO₂ und N₂O₄ in der Box bei 50 °C') }, { v: 'K = 0.57', label: b('for joining at 50 °C, with or without argon', 'für das Verbinden bei 50 °C, mit oder ohne Argon') }, { v: 'ΔH = −55 kJ/mol', label: b('without its sign, no forecast for heating', 'ohne das Vorzeichen keine Vorhersage fürs Erwärmen') }],
      body: b('Le Chatelier\'s principle tells you which way a mixture shifts, never how far. For that you need K. For a change of temperature it does not even give the direction until you know which direction takes in energy. And it can mislead: pump argon, a gas that does not react, into the tube at the same volume, and the pressure rises, yet nothing shifts. The NO₂ molecules meet each other exactly as often as before, and the pairs fall apart as before. Neither rate has changed.',
        'Das Prinzip von Le Chatelier sagt dir, in welche Richtung sich ein Gemisch verschiebt, aber nie, wie weit. Dafür braucht man K. Bei einer Temperaturänderung nennt es nicht einmal die Richtung, solange man nicht weiß, welche Richtung Energie aufnimmt. Und es kann in die Irre führen: Pumpt man Argon, ein Gas, das nicht reagiert, bei gleichem Volumen in das Röhrchen, steigt der Druck, und trotzdem verschiebt sich nichts. Die NO₂-Moleküle treffen sich genauso oft wie vorher, und die Paare zerfallen wie vorher. Keine der beiden Geschwindigkeiten hat sich geändert.'),
      soWhat: b('When the rule and your intuition disagree, ask the question behind the rule: which of the two rates changed, and which did not? That question also works where the rule is silent.',
        'Wenn die Regel und dein Gefühl nicht zusammenpassen, stell die Frage hinter der Regel: Welche der beiden Geschwindigkeiten hat sich geändert, und welche nicht? Diese Frage hilft auch dort, wo die Regel schweigt.'),
    },
  ],

  flaw: {
    id: 'u25-flaw', unit: 25, kind: 'flaw', format: 'flaw', evidence: 'transfer', concepts: ['u25.compromise', 'u25.temperature'], targets: ['rate-vs-position'],
    prompt: b('Where does this reasoning first go wrong?', 'Wo geht diese Überlegung zum ersten Mal schief?'),
    lines: [
      b('In the ammonia synthesis 4 gas particles become 2, and energy is given out.', 'Bei der Ammoniaksynthese werden aus 4 Gasteilchen 2, und es wird Energie frei.'),
      b('Higher pressure makes nitrogen and hydrogen meet more often, so the reaction runs faster.', 'Bei höherem Druck treffen sich Stickstoff und Wasserstoff häufiger, also läuft die Reaktion schneller.'),
      b('Higher pressure also shifts the equilibrium to the side with fewer particles: more ammonia.', 'Höherer Druck verschiebt außerdem das Gleichgewicht zur Seite mit weniger Teilchen: mehr Ammoniak.'),
      b('A higher temperature makes the reaction faster too, so it likewise shifts the equilibrium towards ammonia.', 'Auch eine höhere Temperatur macht die Reaktion schneller, also verschiebt sie das Gleichgewicht ebenfalls zum Ammoniak.'),
      b('So the hotter the reactor, the more ammonia the mixture contains at equilibrium.', 'Je heißer also der Reaktor, desto mehr Ammoniak enthält das Gemisch im Gleichgewicht.'),
    ],
    flaw: 3,
    alsoFalse: [4],
    near: [{ step: 1, note: b('Step 2 is true, and it is only about speed. Step 3 is a separate statement about where the equilibrium lies. Look for the step that treats the two as one.', 'Schritt 2 stimmt, und er handelt nur vom Tempo. Schritt 3 ist eine eigene Aussage darüber, wo das Gleichgewicht liegt. Such den Schritt, der beides gleichsetzt.') }],
    explain: b('Step 4 is the first wrong step. Steps 1 to 3 are true: pressure happens to help both the speed and the position, for two different reasons. Step 4 concludes the position from the speed. Heating does make the reaction faster, but it favours the direction that takes in energy, and step 1 says the way to ammonia gives energy out: hotter means less ammonia at equilibrium. Step 5 only follows from step 4.',
      'Schritt 4 ist der erste falsche Schritt. Die Schritte 1 bis 3 stimmen: Druck hilft zufällig beidem, dem Tempo und der Lage, aus zwei verschiedenen Gründen. Schritt 4 schließt vom Tempo auf die Lage. Erwärmen macht die Reaktion zwar schneller, begünstigt aber die Richtung, die Energie aufnimmt, und nach Schritt 1 wird auf dem Weg zum Ammoniak Energie frei: Heißer bedeutet weniger Ammoniak im Gleichgewicht. Schritt 5 folgt nur aus Schritt 4.'),
  } as FlawItem,

  deeper: {
    id: 'u25-deeper', unit: 25, kind: 'rank', format: 'rank', evidence: 'transfer', concepts: ['u25.pressure', 'u25.temperature', 'u25.disturb'],
    prompt: b('Four settled boxes, each filled with 40 NO₂ at the start. The more NO₂ there is per volume, the browner the gas looks: a count in a half-volume box is as dense as double that count in a full box. Rank the boxes from brownest to palest.',
      'Vier Boxen im Gleichgewicht, jede am Anfang mit 40 NO₂ gefüllt. Je mehr NO₂ pro Volumen, desto brauner sieht das Gas aus: Eine Zahl in einer halben Box ist so dicht wie die doppelte Zahl in einer ganzen. Ordne die Boxen von der braunsten zur blassesten.'),
    order: [b('full box, 100 °C: 32 NO₂', 'ganze Box, 100 °C: 32 NO₂'), b('half the volume, 50 °C: 12 NO₂', 'halbes Volumen, 50 °C: 12 NO₂'), b('full box, 50 °C: 16 NO₂', 'ganze Box, 50 °C: 16 NO₂'), b('half the volume, 25 °C: 6 NO₂', 'halbes Volumen, 25 °C: 6 NO₂')],
    explain: b('What counts is NO₂ per volume, so the particles in a half box count double: 12 there are as dense as 24 in a full box, and 6 as dense as 12. That gives 32, 24, 16 and 12. The squeezed box at 50 °C holds fewer NO₂ than the full one, and still looks browner: the shift took back only part of what the squeeze did.',
      'Es zählt das NO₂ pro Volumen, also zählen die Teilchen in einer halben Box doppelt: 12 sind dort so dicht wie 24 in einer ganzen Box, und 6 so dicht wie 12. Das ergibt 32, 24, 16 und 12. Die zusammengedrückte Box bei 50 °C enthält weniger NO₂ als die ganze und sieht trotzdem brauner aus: Die Verschiebung hat nur einen Teil dessen zurückgenommen, was das Zusammendrücken bewirkt hat.'),
  } as RankItem,

  explain: {
    prompt: b('In your own words: why does a disturbed equilibrium shift, and why only part of the way? Use adding a substance, squeezing, heating and a catalyst as examples.',
      'In eigenen Worten: Warum verschiebt sich ein gestörtes Gleichgewicht, und warum nur ein Stück weit? Nimm als Beispiele das Zugeben eines Stoffes, das Zusammendrücken, das Erwärmen und einen Katalysator.'),
    ideas: [
      { id: 'rates', concept: 'u25.disturb', idea: b('A disturbance changes one of the two rates more than the other; the mixture shifts until they are equal again, and the change is offset only in part', 'Eine Störung ändert eine der beiden Geschwindigkeiten stärker als die andere; das Gemisch verschiebt sich, bis sie wieder gleich sind, und die Änderung wird nur teilweise ausgeglichen'),
        en: DISTURB_EN, de: DISTURB_DE },
      { id: 'add', concept: 'u25.concentration', idea: b('Adding a substance speeds up the reaction that uses it up: the equilibrium shifts away from it', 'Gibt man einen Stoff zu, läuft die Reaktion schneller, die ihn verbraucht: Das Gleichgewicht verschiebt sich von ihm weg'),
        en: CONC_EN, de: CONC_DE },
      { id: 'squeeze', concept: 'u25.pressure', idea: b('Squeezing a gas mixture shifts it towards the side with fewer gas particles', 'Zusammendrücken verschiebt ein Gasgemisch zur Seite mit weniger Gasteilchen'),
        en: PRESS_EN, de: PRESS_DE },
      { id: 'heat', concept: 'u25.temperature', idea: b('Heating shifts the equilibrium in the direction that takes in energy (the endothermic one) and changes K', 'Erwärmen verschiebt das Gleichgewicht in die Richtung, die Energie aufnimmt (die endotherme), und ändert K'),
        contra: HEAT_ALWAYS, en: TEMP_EN, de: TEMP_DE },
      { id: 'catalyst', concept: 'u25.catalyst-no', idea: b('A catalyst does not shift the equilibrium: it speeds up both directions alike, and the same mixture is reached sooner', 'Ein Katalysator verschiebt das Gleichgewicht nicht: Er beschleunigt beide Richtungen gleich stark, und dasselbe Gemisch stellt sich schneller ein'),
        contra: CAT_SHIFTS, en: CAT_EN, de: CAT_DE },
    ] as Idea[],
    tightened: b('At equilibrium the forward and the back reaction run equally fast. A change of conditions changes one of the two rates more than the other, and the mixture shifts until both rates are equal again; the change is offset only in part (Le Chatelier\'s principle). Adding a substance speeds up the reaction that uses it up, so the equilibrium shifts away from what was added. Squeezing a gas mixture shifts it towards the side with fewer gas particles. Heating shifts it in the endothermic direction, the one that takes in energy, and changes K. A catalyst does not shift the equilibrium: it speeds up both directions alike, and the same mixture is reached sooner.',
      'Im Gleichgewicht laufen Hin- und Rückreaktion gleich schnell ab. Eine Änderung der Bedingungen ändert eine der beiden Geschwindigkeiten stärker als die andere, und das Gemisch verschiebt sich, bis beide wieder gleich groß sind; die Änderung wird nur teilweise ausgeglichen (Prinzip von Le Chatelier). Gibt man einen Stoff zu, läuft die Reaktion schneller, die ihn verbraucht: Das Gleichgewicht verschiebt sich von ihm weg. Zusammendrücken verschiebt ein Gasgemisch zur Seite mit weniger Gasteilchen. Erwärmen verschiebt es in die endotherme Richtung, also die, die Energie aufnimmt, und ändert K. Ein Katalysator verschiebt das Gleichgewicht nicht: Er beschleunigt beide Richtungen gleich stark, und dasselbe Gemisch stellt sich nur schneller ein.'),
  },

  terms: ['le-chatelier', 'haber-process', 'dynamic-equilibrium', 'equilibrium-constant', 'catalyst', 'endothermic'],

  readings: [
    {
      lang: 'en', kind: 'quick',
      title: b('The Haber Process', 'The Haber Process'), source: 'chemguide',
      url: 'https://www.chemguide.co.uk/physical/equilibria/haber.html',
      lookFor: [
        b('It calls 400–450 °C a compromise temperature. Which two wishes pull in opposite directions there? Compare with the K values 540,000 and 0.0002 from the puzzle.', ''),
        b('For the pressure it counts the molecules on each side of the equation, as you did for the prediction. What does it say stops plants from going far beyond 200 atmospheres?', ''),
        b('What does it say the iron catalyst does to the position of the equilibrium? Compare with what the model catalyst did to the counts in the box.', ''),
      ],
    },
    {
      lang: 'en', kind: 'deeper',
      title: b('Le Chatelier\'s Principle', 'Le Chatelier\'s Principle'), source: 'chemguide',
      url: 'https://www.chemguide.co.uk/physical/equilibria/lechatelier.html',
      lookFor: [
        b('It states the principle in one sentence. Put it beside this unit\'s version: does it say that the change is offset in part, or in full?', ''),
        b('In its section on pressure it counts gas molecules on both sides of a made-up reaction. Do the same count for 2 NO₂ ⇌ N₂O₄ and check it against what the box did when you halved the volume.', ''),
        b('The page remarks that the principle is a guide and not an explanation. Which explanation did this unit give for the shift after adding NO₂?', ''),
      ],
    },
    {
      lang: 'de', kind: 'quick',
      title: b('Prinzip vom kleinsten Zwang', 'Prinzip vom kleinsten Zwang'), source: 'Studyflix',
      url: 'https://studyflix.de/chemie/prinzip-vom-kleinsten-zwang-4675',
      lookFor: [
        b('', 'Wie formuliert der Artikel das Prinzip vom kleinsten Zwang? Vergleiche mit dieser Einheit: Wird die Störung dort ganz oder nur teilweise ausgeglichen?'),
        b('', 'Welche Störungen behandelt der Artikel (Konzentration, Druck, Temperatur)? Prüfe die Druckregel an 2 NO₂ ⇌ N₂O₄: Auf welcher Seite stehen weniger Gasteilchen?'),
        b('', 'Am Ende geht es darum, wie die Industrie Temperatur, Druck und Konzentration zusammen nutzt. Vergleiche mit dem Kompromiss bei der Ammoniaksynthese aus dieser Einheit.'),
      ],
    },
  ],

  misconceptions: [
    { id: 'rate-vs-position', name: b('Whatever makes a reaction faster also gives more product at equilibrium', 'Was eine Reaktion schneller macht, bringt auch mehr Produkt im Gleichgewicht') },
    { id: 'catalyst-shifts-equilibrium', name: b('A catalyst shifts the equilibrium towards the products', 'Ein Katalysator verschiebt das Gleichgewicht zu den Produkten') },
    { id: 'shift-undoes-fully', name: b('A shifting equilibrium undoes the change completely: everything returns to its old value', 'Ein Gleichgewicht, das sich verschiebt, macht die Änderung vollständig rückgängig: Alles kehrt zum alten Wert zurück') },
  ],

  glossary: {
    'le-chatelier': {
      en: 'Le Chatelier\'s principle', de: 'Prinzip von Le Chatelier', unit: 25,
      def: { en: 'A rule for a disturbed equilibrium: if a condition is changed (an amount, the pressure, the temperature), the mixture shifts in the direction that offsets part of the change. The reason is that one of the two rates changed more than the other.', de: 'Eine Regel für ein gestörtes Gleichgewicht: Ändert man eine Bedingung (eine Menge, den Druck, die Temperatur), verschiebt sich das Gemisch in die Richtung, die einen Teil der Änderung ausgleicht. Der Grund ist, dass sich eine der beiden Reaktionsgeschwindigkeiten stärker geändert hat als die andere.' },
      falseFriend: { en: 'German also calls it "Prinzip vom kleinsten Zwang" (principle of least constraint).', de: 'Auch „Prinzip vom kleinsten Zwang“; englisch „Le Chatelier’s principle“.' },
    },
    'haber-process': {
      en: 'Haber process', de: 'Haber-Bosch-Verfahren', unit: 25,
      def: { en: 'The industrial synthesis of ammonia from nitrogen and hydrogen, N₂ + 3 H₂ ⇌ 2 NH₃, at about 400–500 °C and about 200 bar on an iron catalyst. Only about 15 % of the gas reacts per pass; the rest is sent through again.', de: 'Die technische Synthese von Ammoniak aus Stickstoff und Wasserstoff, N₂ + 3 H₂ ⇌ 2 NH₃, bei etwa 400–500 °C und etwa 200 bar an einem Eisenkatalysator. Pro Durchgang reagieren nur etwa 15 % des Gases; der Rest wird erneut durch den Reaktor geleitet.' },
      falseFriend: { en: 'German names both inventors: "Haber-Bosch-Verfahren"; English also says "Haber–Bosch process".', de: 'Englisch meist nur „Haber process“, auch „Haber–Bosch process“.' },
    },
  },
};
