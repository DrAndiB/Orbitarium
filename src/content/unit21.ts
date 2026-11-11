// Unit 21 — Collisions and activation energy, on the Reaction Box (NO + O₃ → NO₂ + O₂).
// Data from the app: kinetics.ts (NO + O₃: Ea 10 kJ/mol, ΔH −200 kJ/mol; fraction(Ea, T) = e^(−Ea/RT) at 25 °C:
// 13 % for 5 kJ/mol, 1.8 % for 10, 1 in 3200 for 20, 1 in 180 000 for 30, 1 in 10 million for 40, 1 in 2 × 10²⁶ for
// 150); thermo.ts (methane burns to CO₂ and liquid water: ΔH −890.6 kJ/mol).
// Measured values from outside the app (checked by the main session on 2026-11-11: collision frequency 7.1 × 10⁹ s⁻¹
// for N₂ at 25 °C and 1 atm, CSU East Bay physical chemistry notes and Giambattista, College Physics; steric factors
// 0.16 and 1.7 × 10⁻⁶ in the standard collision-theory table, NPTEL lecture 32; the three reading links load):
// - Collision frequency in air at room conditions: an N₂ molecule makes about 7 × 10⁹ collisions per second at 25 °C
//   and 1 atm (Atkins, Physical Chemistry, kinetic model of gases; other texts give 5 × 10⁹). The unit only says
//   "several billion".
// - Methane ignites by itself in air at about 595 °C (GESTIS substance database, DIN 51794; other test methods give
//   537–600 °C). The unit says "about 550 to 600 °C".
// - Steric factors (Atkins, Physical Chemistry, table "Arrhenius parameters for gas-phase reactions"; also in
//   Chemistry LibreTexts, "Collision Theory"): 2 NOCl → 2 NO + Cl₂: P = 0.16; H₂ + C₂H₄ → C₂H₆: P = 1.7 × 10⁻⁶
//   (about 1 in 600 000).
// - The rate of NO + O₃ is proportional to both concentrations (rate = k·[NO]·[O₃]; general-chemistry textbooks).
// - Ozone is used up by fresh NO beside busy roads (NO + O₃ → NO₂ + O₂, "titration" of ozone; air-quality texts).
// Burning methane is a chain of many steps with radicals; the unit says so once and keeps to the one-hump picture.
import type { Bi } from '../i18n';
import type { ChoiceItem, RankItem, FlawItem, EstimateItem } from './items';
import type { Idea } from './unit06';
import type { UnitContent } from './unitTypes';

const b = (en: string, de: string): Bi => ({ en, de });
const any = (...parts: (string | RegExp)[]) => new RegExp(parts.map((p) => `(?:${typeof p === 'string' ? p : p.source})`).join('|'));

// ---------- explain-back patterns ----------
// Clauses are split at " and " / " und ", so no pattern may need words on both sides of one.
// Idea 1: particles must collide to react. ("Collision theory" as a bare name does not pass.)
const HIT_EN = String.raw`(?:collid\w*|collisions?(?! theory)|meet|meets|meeting|bump\w*|\bhits?\b|run into|runs into|crash\w*|come together|comes together|encounter\w*|touch\w*)`;
const COLLIDE_EN = any(
  `${HIT_EN}.{0,60}(?:\\breact\\w*|rearrang\\w*|swap\\w* atoms?|new bonds?)`,
  `(?:must|have to|has to|need to|needs to)\\b.{0,30}${HIT_EN}`,
  `\\breact\\w*.{0,60}(?:only|must|have to|has to|need\\w*|requires?|when|if|where|by)\\b.{0,30}${HIT_EN}`,
  /without (a |any )?collisions?,? (there is |there's |there can be )?no reaction/,
  /a reaction (is|starts with|begins with|needs|requires|takes) a collision/);
const HIT_DE = String.raw`(?:zusammenst\S*|stoßen|stößt|stoß(?!theorie)|stöße\S*|treffen|trifft|aufeinandertr\S*|aufeinanderprall\S*|kollidier\S*|kollision\S*|begegn\S*|berühr\S*)`;
const COLLIDE_DE = any(
  `${HIT_DE}.{0,60}(?:reagier\\S*|reaktion\\S*|neue bindung\\S*)`,
  `(?:müssen|muss)\\b.{0,30}${HIT_DE}`,
  `(?:reagier\\S*|reaktion\\S*).{0,60}(?:nur|müssen|muss|wenn|braucht|brauchen|voraussetzung|dafür|dazu|durch)\\b.{0,40}${HIT_DE}`,
  /ohne (stoß|zusammenstoß|kollision) (gibt es )?keine reaktion/,
  /eine reaktion (ist|beginnt mit|braucht|erfordert) (ein\w* )?(stoß|zusammenstoß|kollision)/);

// Idea 2: only collisions with at least the activation energy lead to a reaction.
const ENOUGH_EN = String.raw`(?:hard enough|energetic enough|violent enough|forceful enough|fast enough|enough (?:\w+ )?(?:energy|force|speed)|sufficient (?:\w+ )?energy|minimum (?:\w+ )?energy|at least (?:the |as much as the |as much energy as the )?(?:activation energy|ea\b|barrier)|(?:more|greater|higher) (?:energy )?than the (?:activation energy|barrier|ea\b))`;
const EA_EN = String.raw`(?:activation energy|\bea\b|energy barrier|barrier|hump|hill)`;
const ENERGY_EN = any(
  `${HIT_EN}.{0,60}${ENOUGH_EN}`,
  `${HIT_EN}.{0,40}(?:must|have to|has to|needs?\\b|with|having|carr\\w*|bring\\w*).{0,30}(?:activation energy|\\bea\\b)`,
  `${ENOUGH_EN}.{0,60}(?:\\breact\\w*|break\\w*|bonds?|succe\\w*|rearrang\\w*|get over|gets over|overcome|clear\\w*|${HIT_EN})`,
  `${EA_EN}.{0,50}(?:minimum|least|needed|required|must|needs?\\b|have to|has to|overcome|get over|gets over|clear\\w*|reach\\w*|bring\\w*|carry|carries|suppl\\w*).{0,50}(?:${HIT_EN}|\\breact\\w*|energy|bonds?)`,
  `(?:${HIT_EN}|\\breact\\w*|molecules?|particles?).{0,50}(?:get over|gets over|overcome|clear|clears|climb|climbs|cross|crosses|make it over|makes it over) (?:the |a |that |this )?${EA_EN}`,
  /(most|many|nearly all|almost all) (of the |of them |\w+ )?(collisions?|hits|encounters?)?.{0,40}(too (gentle|soft|weak|slow)|just bounce|only bounce|bounce (off|apart|away)|plain bounces|unsuccessful|lead to nothing|do nothing|change nothing)(.{0,50}(not hard enough|isn't hard enough|aren't hard enough|not enough energy|not energetic enough|not fast enough))?/,
  /(collisions?|hits?|impacts?|they|them|most|many).{0,60}(not hard enough|isn't hard enough|aren't hard enough|not enough energy|not energetic enough|not fast enough|too (gentle|soft|weak|slow))/,
  /only (a few|some|a small (share|fraction|part|number)|a tiny (share|fraction|part|number)|very few|few|the (hard|hardest|fast|fastest|energetic|most energetic|strong|strongest)\w*)( of the| of all)? (collisions?|hits|encounters?)/);
const ENOUGH_DE = String.raw`(?:heftig genug|stark genug|kräftig genug|schnell genug|energiereich genug|genug (?:\S+ )?(?:energie|schwung|wucht)|genügend (?:\S+ )?energie|ausreichend\S* (?:\S+ )?energie|mindestenergie|mind(?:estens)? (?:die |der |so viel energie wie die )?(?:aktivierungsenergie|ea\b|barriere)|(?:mehr|höhere) energie als die (?:aktivierungsenergie|barriere))`;
const EA_DE = String.raw`(?:aktivierungsenergie|\bea\b|energiebarriere|barriere|energieberg|berg|hügel|schwelle)`;
const ENERGY_DE = any(
  `${HIT_DE}.{0,60}${ENOUGH_DE}`,
  `${HIT_DE}.{0,40}(?:muss|müssen|braucht|brauchen|benötig\\S*|hat|haben|mit).{0,30}(?:aktivierungsenergie|\\bea\\b)`,
  `${ENOUGH_DE}.{0,60}(?:reagier\\S*|reaktion\\S*|bindung\\S*|lösen|brechen|spalten|wirksam\\S*|erfolgreich\\S*|überw\\S*|${HIT_DE})`,
  `${EA_DE}.{0,50}(?:mindest\\S*|nötig|notwendig|erforderlich|muss|müssen|braucht|brauchen|überw\\S*|aufbring\\S*|mitbring\\S*|erreich\\S*).{0,50}(?:${HIT_DE}|reagier\\S*|reaktion\\S*|energie|bindung\\S*)`,
  `(?:${HIT_DE}|reagier\\S*|moleküle?n?|teilchen).{0,50}(?:über (?:den |die |diesen |diese )?${EA_DE}|${EA_DE} (?:überwinden|überwindet|überwunden|schaffen|schafft|aufbringen|aufbringt|erreichen|erreicht))`,
  /(die meisten|viele|fast alle|nahezu alle) (\S+ )?(stöße|zusammenstöße|kollisionen)?.{0,40}(zu (schwach|sanft|sachte|langsam)|prallen (\S+ ){0,2}(ab|voneinander ab)|abpraller|folgenlos|wirkungslos|unwirksam|erfolglos|ohne folgen|bewirken nichts|führen zu nichts)(.{0,50}(nicht heftig genug|nicht stark genug|nicht genug energie|nicht schnell genug|nicht energiereich genug))?/,
  /(stoß|stöße|zusammenstoß|zusammenstöße|kollision\S*|sie|meisten|viele).{0,60}(nicht heftig genug|nicht stark genug|nicht genug energie|nicht schnell genug|nicht energiereich genug|zu (schwach|sanft|sachte|langsam))/,
  /nur (wenige|einige|ein kleiner (teil|anteil|bruchteil)|ein winziger (teil|anteil|bruchteil)|ein bruchteil|die (heftig|heftigsten|schnell|schnellsten|energiereich|energiereichsten|stärksten)\S*)( der| aller)? (stöße|zusammenstöße|kollisionen)/,
  /wirksame\S* (stoß|stöße|zusammenstoß|zusammenstöße).{0,60}(energie|heftig|stark|aktivierungsenergie)/);
// The misconception "every collision reacts" rules idea 2 out. A contra pattern is tested without the matcher's
// negation check, so it starts with a guard against negations and against the qualified, correct statement.
const EVERY_COLLISION = {
  en: /^(?!.*(\bnot\b|n't|\bno\b|\bnever\b|\bwithout\b|\bmyth\b|\bwrong\b|hard enough|enough energy|energetic|sufficient|activation|at least|right way|orient|successful collision)).*\b(every|each|all|any)\b (single |of the )?(collisions?|hits?|encounters?|time (they|two \w+) (collide|meet|hit))\b.{0,40}(\breact|reaction|success|\bworks?\b|\bforms?\b|\bgives?\b|\bleads?\b|\bresults?\b|\bmakes?\b|\bproduces?\b)/,
  de: /^(?!.*(nicht|kein|\bnie\b|\bohne\b|falsch|heftig genug|genug energie|genügend|ausreichend|aktivierungsenergie|mindest|richtig|wirksame)).*\b(jeder|jede|jedem|alle|sämtliche) (einzelne |einzelner )?(stoß|zusammenstoß|stöße|zusammenstöße|kollision\S*|treffer|begegnung\S*).{0,40}(reagier|reaktion|erfolgreich|wirksam|führ|ergibt|bildet|entsteh)/,
};

// Idea 3: the right way round.
const ORIENT_EN = /((orient\w*|steric\w*|geometry|align\w*).{0,50}(must|has to|have to|needs?\b|matters?|counts?|right|correct|suitable|proper|favou?rable|fits?\b|important|also|too\b|requirement|decides?)|(must|has to|have to|needs?\b|right|correct|suitable|proper|favou?rable|also|depends on|a matter of).{0,40}(orient\w*|steric\w*|geometry|align\w*)|right way (round|around|up)|wrong way (round|around)|(right|correct|proper|suitable|matching) (\w+ )?(ends?|sides?|parts?|atoms?|angles?|directions?|positions?|spots?|places?|orientation|way)|which (end|way|side)|lined? up|\bn (atom |end )?(of (the )?no )?(must |has to |needs to |should )?(hit|hits|meet|meets|strike|strikes|touch|touches)|nitrogen (atom |end )?.{0,30}(hit|meet|strike|touch)\w* .{0,30}(oxygen|\bo\b|end)|key.{0,30}lock)/;
const ORIENT_DE = /((orientier\S*|ausricht\S*|ausgerichtet|räumlich\S*|sterisch\S*|geometrie).{0,50}(muss|müssen|passen|passt|stimmen|stimmt|richtig|günstig|geeignet|wichtig|zählt|entscheid\S*|auch|ebenfalls|kommt es an|sein)|(muss|müssen|richtig|günstig|geeignet|passend|auch|ebenfalls|kommt es auf|hängt von).{0,40}(orientier\S*|ausricht\S*|ausgerichtet|räumlich\S*|sterisch\S*|geometrie)|(richtig|passend|geeignet|günstig)\S* (\S+ )?(seiten?|enden?|ende|stellen?|lage|winkel|richtung|position|atome?n?|orientierung|ausrichtung|stellung)|richtig herum|falsch herum|richtig (zueinander|aufeinander)|n-atom.{0,30}(treff|trifft|stoß|stöß|berühr)|stickstoff\S*.{0,30}(treff|trifft|stoß|stöß|berühr)\S*.{0,30}(sauerstoff|o-atom|ende)|schlüssel.{0,30}schloss)/;

// Idea 4: more particles in the same space, more collisions, a faster reaction.
const CROWD_EN = String.raw`(?:(?:more|twice as many|double the|doubling the|doubled|a (?:higher|greater|larger) number of|(?:higher|greater|larger) (?:number|amount|concentration|density) of) (?:\w+ ){0,2}(?:particles?|molecules?|reactants?|ozone|gas\w*|of them|of each|of both)|(?:higher|greater|larger|increas\w*|doubl\w*|rising|more) (?:concentrations?|pressure|density|amounts?)|concentrat\w*|(?:fuller|crowded|denser|packed|busier) (?:box|space|container|gas|room)|(?:same|smaller) (?:space|box|volume))`;
const MORE_EN = String.raw`(?:more (?:frequent |often )?(?:collisions?|encounters?|meetings?|hits)|(?:collide|meet|bump|hit|react|run into each other)\w* (?:each other |one another )?(?:more|twice as) (?:often|frequently)|more often|more frequently|faster|quicker|higher rate|rate (?:rises|increases|goes up|grows|doubles|quadruples)|speeds? up|four times|4 times|4x)`;
const CROWD_DE = String.raw`(?:(?:mehr|doppelt so viele|je mehr|höhere (?:zahl|anzahl|menge) (?:an|von)) (?:\S+ ){0,2}(?:teilchen|moleküle?n?|edukte?n?|ozon|gas\S*|davon)|(?:höher\S*|größer\S*|steigend\S*|doppelt\S*|verdoppel\S*|mehr) (?:konzentration|druck|dichte|teilchenzahl|teilchendichte|menge\S*)|konzentration\S*|(?:voller\S*|dichter\S*|enger\S*) (?:box|raum|gas|behälter|gefäß)|(?:selben|gleichen|kleineren) (?:raum|volumen))`;
const MORE_DE = String.raw`(?:mehr (?:\S+ )?(?:stöße\S*|zusammenstöße\S*|kollisionen|treffer|begegnungen)|häufiger|öfter|schneller|höher\S* (?:reaktions)?geschwindigkeit|(?:reaktions)?geschwindigkeit (?:steigt|wächst|nimmt zu|verdoppelt|vervierfacht)\S*|vierfach\S*|viermal|4-mal|4 mal|beschleunig\S*)`;
const CONC_EN = any(`${CROWD_EN}.{0,70}${MORE_EN}`, `${MORE_EN}.{0,60}${CROWD_EN}`);
const CONC_DE = any(`${CROWD_DE}.{0,70}${MORE_DE}`, `${MORE_DE}.{0,60}${CROWD_DE}`);

// Idea 5: the activation energy is the hump between reactants and products; it is not ΔH. The idea is itself a
// negative statement, so its negations are written out word for word (the matcher accepts a negation inside a match
// only when the pattern's source contains it literally).
const HUMP_EN = String.raw`(?:hump|hill|barrier|peak|mountain|bump|summit)`;
const DH_EN = String.raw`(?:δ ?h|\bdh\b|enthalpy|energy (?:that is |that's |which is )?(?:released|given out|given off|taken in|set free)|exothermic\w*|endothermic\w*|how much energy|overall energy|energy overall|heat (?:released|given out|given off)|where the path ends|the drop|start and end)`;
const NOT_EN = String.raw`(?:nothing to do with|independent of|independent from|not the same as|not the same thing as|is not the|isn't the|is not δh|isn't δh|is not dh|isn't dh|are not the same|different from|a different (?:thing|matter|question)|separate from|unrelated to|regardless of|no matter|does not depend on|doesn't depend on|says nothing about|tells you nothing about|not related to|have nothing in common|not δh|not dh)`;
const RATE_EN = String.raw`(?:fast\w*|rate|speed|pace|how quickly|${HUMP_EN}|activation|\bea\b)`;
const PROFILE_EN = any(
  `${HUMP_EN}\\b.{0,50}\\bbetween\\b.{0,40}(?:reactants?|start\\w*|educts?|beginning|the two|them\\b)`,
  `(?:height|top|size) of the ${HUMP_EN}.{0,40}(?:activation energy|\\bea\\b)`,
  `(?:activation energy|\\bea\\b) (?:is|=) (?:the |a |an )?(?:energy )?${HUMP_EN}.{0,60}(?:on the way|get over|to climb|to cross|be crossed|overcome)`,
  `(?:activation energy|\\bea\\b).{0,40}(?:height|size|how high|the top).{0,20}${HUMP_EN}`,
  `(?:activation energy|\\bea\\b|${HUMP_EN}).{0,120}${NOT_EN}.{0,60}${DH_EN}`,
  `(?:activation energy|\\bea\\b|${HUMP_EN}).{0,30}(?:is not δh|isn't δh|is not dh|isn't dh|is not the same as δh|is not the same as dh|≠ ?δh|!= ?δh)`,
  `(?:activation energy|\\bea\\b|${HUMP_EN}).{0,40}${DH_EN}.{0,40}${NOT_EN}`,
  `${DH_EN}.{0,40}(?:activation energy|\\bea\\b|${HUMP_EN}).{0,40}${NOT_EN}`,
  `(?:not the same as|not the same thing as) (?:δ ?h|dh|enthalpy|the energy (?:that is |that's )?(?:released|given out|given off|taken in))`,
  `${DH_EN}.{0,80}(?:${NOT_EN}|does not decide|doesn't decide|does not say|doesn't say|does not tell|doesn't tell|does not determine|doesn't determine|does not make|doesn't make|does not set|doesn't set|plays no part|plays no role|not how fast|not the rate|not the speed).{0,60}${RATE_EN}`);
const HUMP_DE = String.raw`(?:berg|energieberg|hügel|barriere|energiebarriere|höcker|buckel|maximum|schwelle|gipfel)`;
const DH_DE = String.raw`(?:δ ?h|\bdh\b|\S*enthalpie|(?:abgegeben\S*|freigesetzt\S*|frei werdend\S*|freiwerdend\S*|aufgenommen\S*) (?:\S+ )?(?:energie|wärme)|energie,? die (?:insgesamt )?(?:frei wird|abgegeben wird|freigesetzt wird|aufgenommen wird)|exotherm\S*|endotherm\S*|wie viel energie|energiebilanz|anfang und ende)`;
const NOT_DE = String.raw`(?:nichts zu tun|nichts miteinander zu tun|unabhängig von|unabhängig davon|nicht dasselbe wie|nicht das gleiche wie|nicht dasselbe|nicht gleich|ist nicht δh|ist nicht dh|ist nicht die|etwas anderes als|eine andere frage|hängt nicht von|hängt nicht davon|sagt nichts über|sagt nichts darüber|nichts gemeinsam|egal,? wie|ganz gleich,? wie|nicht δh|nicht dh)`;
const RATE_DE = String.raw`(?:schnell\S*|geschwindigkeit\S*|reaktionsgeschwindigkeit\S*|tempo|${HUMP_DE}|aktivierung\S*|\bea\b)`;
const PROFILE_DE = any(
  `${HUMP_DE}.{0,50}zwischen.{0,40}(?:edukt\\S*|ausgangsstoff\\S*|anfang|start|den beiden|ihnen)`,
  `höhe (?:des |der |dieses |dieser )?${HUMP_DE}\\S*.{0,40}(?:aktivierungsenergie|\\bea\\b)`,
  `(?:aktivierungsenergie|\\bea\\b).{0,40}(?:höhe|wie hoch).{0,20}${HUMP_DE}`,
  `(?:aktivierungsenergie|\\bea\\b|${HUMP_DE}).{0,120}${NOT_DE}.{0,60}${DH_DE}`,
  `(?:aktivierungsenergie|\\bea\\b) (?:ist|=) (?:der |die |das |ein |eine )?${HUMP_DE}\\S*.{0,60}(?:auf dem weg|überw\\S*|hinüber|genommen werden)`,
  `(?:aktivierungsenergie|\\bea\\b|${HUMP_DE}).{0,30}(?:ist nicht δh|ist nicht dh|ist nicht dasselbe wie δh|ist nicht dasselbe wie dh|≠ ?δh|!= ?δh)`,
  `(?:aktivierungsenergie|\\bea\\b|${HUMP_DE}).{0,40}${DH_DE}.{0,60}${NOT_DE}`,
  `${DH_DE}.{0,40}(?:aktivierungsenergie|\\bea\\b|${HUMP_DE}).{0,40}${NOT_DE}`,
  `nicht (?:dasselbe|das gleiche) wie (?:δ ?h|dh|\\S*enthalpie|die energie.{0,30}(?:frei|abgegeben|aufgenommen))`,
  `nichts damit zu tun,? (?:wie viel|wieviel|ob).{0,40}(?:frei|abgegeben|aufgenommen|am ende|insgesamt)`,
  `nichts mit (?:δ ?h|dh|\\S*enthalpie|der (?:insgesamt )?(?:frei werdenden|abgegebenen|freigesetzten) (?:energie|wärme)) zu tun`,
  `${DH_DE}.{0,80}(?:${NOT_DE}|entscheidet nicht|bestimmt nicht|nicht wie schnell|nicht, wie schnell|nicht die geschwindigkeit|nicht über die geschwindigkeit|spielt keine rolle).{0,60}${RATE_DE}`);
// The misconceptions "Ea is ΔH" and "the more energy comes out, the faster" rule idea 5 out.
const EA_IS_DH = {
  en: /^(?!.*(\bnot\b|n't|\bno\b|\bnever\b|\bnothing\b|\bwithout\b|\bmyth\b|\bwrong\b|independent|separate|different|regardless)).*((activation energy|\bea\b).{0,30}\b(is|equals|means|=)\b.{0,25}(δ ?h|\bdh\b|(the )?(energy|heat) (that is |which is |that the reaction )?(released|releases|given out|gives out|given off|taken in|takes in|absorbed)|(the )?(reaction )?enthalpy)|(more|most|strongly|highly|very) exothermic.{0,40}(faster|fastest|quicker|fast\b)|(more|a lot of|much|most) energy.{0,30}(released|given out|comes out|releases|gives out).{0,40}(faster|fastest|quicker|fast\b)|(faster|fastest|quicker).{0,40}because.{0,40}(more energy|exothermic|releases|gives out))/,
  de: /^(?!.*(nicht|nichts|kein|\bnie\b|\bohne\b|falsch|unabhängig|etwas anderes|egal)).*((aktivierungsenergie|\bea\b).{0,30}(ist|entspricht|bedeutet|=).{0,25}(δ ?h|\bdh\b|(die )?(abgegebene|freigesetzte|frei werdende|aufgenommene) (energie|wärme)|(die )?\S*enthalpie)|(stärker|stark|sehr|am stärksten) exotherm.{0,40}(schneller|am schnellsten|schnell)|(mehr|viel|am meisten) energie.{0,30}(frei|abgegeben|abgibt|freigesetzt|freisetzt).{0,40}(schneller|am schnellsten|schnell)|(schneller|am schnellsten).{0,40}weil.{0,40}(mehr energie|exotherm|frei wird|abgibt))/,
};

const NO_O3 = { engine: 'react', reaction: 'no-o3', temp: 25, amount: 20 } as const;

export const UNIT21: UnitContent = {
  n: 21,
  title: b('Collisions and activation energy', 'Stöße und Aktivierungsenergie'),
  lead: b('Gas and air mix above a hob, and nothing happens until a spark comes. This unit shows what a reaction needs before it can start.',
    'Gas und Luft mischen sich über dem Herd, und nichts passiert, bis ein Funke kommt. Diese Einheit zeigt, was eine Reaktion braucht, um in Gang zu kommen.'),

  puzzle: {
    title: b('Billions of collisions, no flame', 'Milliarden Stöße, keine Flamme'),
    lead: b('Turn the knob of a gas hob without pressing the igniter. Methane streams out and mixes with the oxygen of the air. Burning methane gives out a lot of energy, and the molecules in the mixture are anything but idle.',
      'Dreh den Knopf eines Gasherds auf, ohne den Zünder zu drücken. Methan strömt aus und mischt sich mit dem Sauerstoff der Luft. Wenn Methan verbrennt, wird viel Energie frei, und die Moleküle im Gemisch sind alles andere als träge.'),
    data: {
      caption: b('A mixture of methane and air at 20 °C and normal air pressure. kJ: kilojoules; 1 mol of methane is 16 g (unit 12).',
        'Ein Gemisch aus Methan und Luft bei 20 °C und normalem Luftdruck. kJ: Kilojoule; 1 mol Methan sind 16 g (Einheit 12).'),
      head: [b('What is measured', 'Was gemessen wird'), b('Value', 'Wert')],
      rows: [
        { cells: [b('Collisions of one molecule with others', 'Zusammenstöße eines Moleküls mit anderen'), b('several billion per second', 'mehrere Milliarden pro Sekunde')] },
        { cells: [b('Energy given out when 1 mol of methane burns', 'Energie, die frei wird, wenn 1 mol Methan verbrennt'), '890 kJ'] },
        { cells: [b('The mixture catches fire by itself', 'Das Gemisch entzündet sich von selbst'), b('only above about 550 to 600 °C', 'erst oberhalb von etwa 550 bis 600 °C')] },
        { cells: [b('Reaction at 20 °C without a spark', 'Reaktion bei 20 °C ohne Funken'), b('none that you could notice', 'keine merkliche')], mystery: true },
      ],
    },
    clash: b('Every molecule is hit several billion times each second. And the reaction would give out energy, not cost any. Still the mixture sits there unchanged until a spark comes. Why does almost none of all these collisions lead to a reaction?',
      'Jedes Molekül wird in jeder Sekunde mehrere Milliarden Mal getroffen. Und bei der Reaktion würde Energie frei, sie würde keine kosten. Trotzdem bleibt das Gemisch unverändert, bis ein Funke kommt. Warum führt fast keiner dieser vielen Stöße zu einer Reaktion?'),
    question: {
      id: 'u21-puzzle', unit: 21, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'predict',
      concepts: ['u21.collide', 'u21.energy'], targets: ['ea-is-dh'],
      prompt: b('Your best guess:', 'Deine beste Vermutung:'),
      options: [
        { text: b('In a cold gas the molecules do not really touch; only heat brings them together', 'In einem kalten Gas berühren sich die Moleküle nicht wirklich; erst Wärme bringt sie zusammen') },
        { text: b('The reaction needs energy overall, and only the spark can supply it', 'Die Reaktion braucht insgesamt Energie, und nur der Funke kann sie liefern'), mis: 'ea-is-dh' },
        { text: b('Nearly all collisions are too gentle; only a very hard one can break bonds', 'Fast alle Stöße sind zu schwach; nur ein sehr heftiger kann Bindungen lösen'), correct: true },
        { text: b('The collisions do react, but the products turn straight back into methane', 'Die Stöße führen zur Reaktion, aber die Produkte werden sofort wieder zu Methan') },
      ],
      explain: b('Nearly all collisions are too gentle. Before methane and oxygen can form new bonds, old bonds have to give way, and only a very hard collision manages that. The molecules do touch, cold or not: several billion times a second. And the reaction does not need energy overall. It gives out 890 kJ per mole; it only needs a little to get going. The four pictures below show what a collision needs.',
        'Fast alle Stöße sind zu schwach. Bevor Methan und Sauerstoff neue Bindungen bilden können, müssen alte nachgeben, und das schafft nur ein sehr heftiger Stoß. Die Moleküle berühren sich durchaus, ob kalt oder warm: mehrere Milliarden Mal pro Sekunde. Und die Reaktion braucht insgesamt keine Energie. Sie gibt 890 kJ pro Mol ab; sie braucht nur ein wenig, um in Gang zu kommen. Die vier Bilder unten zeigen, was ein Stoß braucht.'),
    } as ChoiceItem,
    after: b('Next: watch nitric oxide and ozone collide in the Reaction Box, and count how many collisions succeed.',
      'Als Nächstes: Sieh in der Reaktionsbox zu, wie Stickstoffmonoxid und Ozon zusammenstoßen, und zähle, wie viele Stöße Erfolg haben.'),
  },

  idea: {
    title: b('What a collision needs to become a reaction', 'Was ein Stoß braucht, damit daraus eine Reaktion wird'),
    steps: [
      { pic: 'u21-meet', text: b('Molecules can only react where they meet. In a gas they fly about at several hundred metres per second and keep running into each other. A reaction is a collision after which the atoms are joined up differently. So the first condition is simple: the two partners must collide.',
        'Moleküle können nur dort reagieren, wo sie sich treffen. In einem Gas fliegen sie mit mehreren Hundert Metern pro Sekunde umher und stoßen ständig zusammen. Eine Reaktion ist ein Zusammenstoß, nach dem die Atome anders verknüpft sind. Die erste Bedingung ist also einfach: Die beiden Partner müssen zusammenstoßen.') },
      { pic: 'u21-bounce', text: b('Most collisions are plain bounces, as between two billiard balls. Before new bonds can form, old bonds must be stretched and loosened, and that costs energy. Only a collision that is hard enough brings this energy with it. The least energy a collision must bring is called the activation energy, written Ea.',
        'Die meisten Stöße sind bloße Abpraller, wie zwischen zwei Billardkugeln. Bevor neue Bindungen entstehen können, müssen alte gedehnt und gelockert werden, und das kostet Energie. Nur ein Stoß, der heftig genug ist, bringt diese Energie mit. Die Energie, die ein Stoß mindestens mitbringen muss, nennt man Aktivierungsenergie, kurz Ea.') },
      { pic: 'u21-orient', text: b('Hard enough is still not everything. When nitric oxide, NO, reacts with ozone, O₃, the nitrogen atom takes over an oxygen atom from one end of the ozone molecule. So the nitrogen must hit an end of the ozone. If NO arrives with its oxygen atom first, the two bounce apart, however hard the collision. It is like a key: it only works the right way round.',
        'Heftig genug ist noch nicht alles. Wenn Stickstoffmonoxid, NO, mit Ozon, O₃, reagiert, übernimmt das Stickstoffatom ein Sauerstoffatom von einem Ende des Ozonmoleküls. Also muss der Stickstoff ein Ende des Ozons treffen. Kommt NO mit dem Sauerstoffatom voran, prallen die beiden voneinander ab, so heftig der Stoß auch ist. Es ist wie bei einem Schlüssel: Er passt nur richtig herum.') },
      { pic: 'u21-profile', text: b('Chemists draw this as a path over a hill. On the left are the starting substances, on the right the products, in between a hump: its height is the activation energy. Whether the path ends lower or higher than it began is a different matter. That difference is the energy the reaction gives out or takes in overall, ΔH (unit 17). Methane and oxygen end far below their start, but a high hump lies in between. The spark lifts the first molecules over it. The heat of their reaction carries the next ones over, and the flame keeps itself going.',
        'In der Chemie zeichnet man das als Weg über einen Berg. Links stehen die Ausgangsstoffe, rechts die Produkte, dazwischen ein Berg: Seine Höhe ist die Aktivierungsenergie. Ob der Weg am Ende tiefer oder höher liegt als am Anfang, ist eine andere Frage. Dieser Unterschied ist die Energie, die die Reaktion insgesamt abgibt oder aufnimmt, ΔH (Einheit 17). Bei Methan und Sauerstoff liegt das Ende weit unter dem Anfang, aber dazwischen liegt ein hoher Berg. Der Funke hebt die ersten Moleküle hinüber. Die Wärme ihrer Reaktion bringt die nächsten hinüber, und die Flamme hält sich selbst in Gang.') },
    ],
    close: b('This view of a reaction is called collision theory: the particles must collide, hard enough, and the right way round.',
      'Diese Vorstellung nennt man Stoßtheorie: Die Teilchen müssen zusammenstoßen, heftig genug und in der richtigen Ausrichtung. Einen Stoß, der zur Reaktion führt, nennt man einen wirksamen Stoß.'),
  },

  explore: {
    guided: true,
    title: b('The Reaction Box', 'Die Reaktionsbox'),
    intro: b('In this box nitric oxide (NO) and ozone (O₃) fly about and collide; the two really do react like this in city air that is polluted by exhaust. The legend under the picture names the particles. A flash marks a collision in which NO and O₃ turn into nitrogen dioxide (NO₂) and oxygen (O₂); the line below counts all collisions and the successful ones. The box is a model: each particle stands for a huge number of real molecules, and it only checks how hard a collision is, not which way round the particles meet.',
      'In dieser Box fliegen Stickstoffmonoxid (NO) und Ozon (O₃) umher und stoßen zusammen; genau so reagieren die beiden in Stadtluft, die mit Abgasen belastet ist. Die Legende unter dem Bild nennt die Teilchen. Ein Blitz markiert einen Stoß, bei dem aus NO und O₃ Stickstoffdioxid (NO₂) und Sauerstoff (O₂) werden; die Anzeige darunter zählt alle Stöße und die erfolgreichen. Die Box ist ein Modell: Jedes Teilchen steht für sehr viele echte Moleküle, und sie prüft nur, wie heftig ein Stoß ist, nicht, wie herum sich die Teilchen treffen.'),
    tasks: [
      { id: 'watch', key: true, text: b('Let the box run until the counter shows 50 collisions. How many of them were successful?',
        'Lass die Box laufen, bis der Zähler 50 Stöße anzeigt. Wie viele davon waren wirksam?') },
      { id: 'first', key: true, text: b('Set the motion to “Slow” and wait for a flash. Which particles collide there, and which fly apart afterwards?',
        'Stell die Bewegung auf „Langsam“ und warte auf einen Blitz. Welche Teilchen stoßen hier zusammen, und welche fliegen danach auseinander?') },
      { id: 'crowd', key: true, text: b('Set the motion to “Fast”. With 20 particles of each kind, let the box run until it reports that half of the NO is gone, and note the time. Then choose 40 of each and time it again.',
        'Stell die Bewegung auf „Schnell“. Lass die Box mit 20 Teilchen von jeder Sorte laufen, bis sie meldet, dass die Hälfte des NO verbraucht ist, und merk dir die Zeit. Wähle dann 40 von jeder Sorte und miss noch einmal.') },
      { id: 'profile', key: true, text: b('Open the reaction profile under the picture. How high is the hump, and how far below the start do the products lie?',
        'Öffne das Energiediagramm (Reaktionsprofil) unter dem Bild. Wie hoch ist der Berg, und wie weit unter dem Anfang liegen die Produkte?') },
      { id: 'barrier', text: b('Move the barrier slider to 20 kJ/mol or more and count 50 collisions again.',
        'Stell den Barriere-Regler auf 20 kJ/mol oder mehr und zähl wieder 50 Stöße.') },
      { id: 'used', challenge: true, text: b('Let the reaction run until the box reports that the NO is nearly used up. Use “Fast”, and if it still takes too long, lower the barrier with the slider. Watch the pace on the way: does it stay the same?',
        'Lass die Reaktion laufen, bis die Box meldet, dass das NO fast verbraucht ist. Nimm „Schnell“, und wenn es immer noch zu lange dauert, senk die Barriere am Regler. Achte unterwegs auf das Tempo: Bleibt es gleich?') },
    ],
    notes: {
      watch: b('Of 50 collisions one or two at most were successful, perhaps none at all. All the others were plain bounces: the particles met and flew apart unchanged. Meeting alone is not enough.',
        'Von 50 Stößen waren höchstens ein bis zwei wirksam, vielleicht gar keiner. Alle anderen waren bloße Abpraller: Die Teilchen trafen sich und flogen unverändert auseinander. Sich zu treffen, reicht allein nicht.'),
      first: b('One NO and one O₃ collided, there was a flash, and one NO₂ and one O₂ flew apart. This collision was hard enough to regroup the atoms: one oxygen atom moved from the ozone to the NO. The number of particles stayed the same; their kind changed.',
        'Ein NO und ein O₃ stießen zusammen, es blitzte, und ein NO₂ und ein O₂ flogen auseinander. Dieser Stoß war heftig genug, um die Atome neu zu verknüpfen: Ein Sauerstoffatom wechselte vom Ozon zum NO. Die Zahl der Teilchen blieb gleich; ihre Art hat sich geändert.'),
      crowd: b('With 40 of each, half of the NO was gone in about half the time it took with 20 of each (times in this small box scatter). That is not “twice as fast”: half of the NO is now 20 particles instead of 10, used up in half the time. In the fuller box every NO has more O₃ particles around it and runs into one more often. The share of collisions that succeed is the same; there are simply more collisions per second. How fast a starting substance disappears or a product appears is called the [[reaction-rate]].',
        'Mit 40 von jeder Sorte war die Hälfte des NO in etwa halb so langer Zeit verbraucht wie mit 20 (die Zeiten in so einer kleinen Box schwanken). Das bedeutet nicht „doppelt so schnell“: Die Hälfte des NO sind jetzt 20 Teilchen statt 10, verbraucht in halber Zeit. In der volleren Box hat jedes NO mehr O₃-Teilchen um sich und trifft öfter auf eines. Der Anteil der wirksamen Stöße ist derselbe; es gibt einfach mehr Stöße pro Sekunde. Wie schnell ein Ausgangsstoff verschwindet oder ein Produkt entsteht, nennt man die [[reaction-rate]].'),
      profile: b('The hump is 10 kJ/mol high, and the products end 200 kJ/mol below the start (kJ/mol: kilojoules per mole of reaction, that is, when the reaction happens 6 · 10²³ times over, as the equation is written). The hump is the [[activation-energy]]: what a collision must bring to get over. The drop is the energy the reaction gives out overall, ΔH = −200 kJ/mol. The two numbers are independent of each other. The picture exaggerates the hump so that you can see it; to scale it would be a twentieth of the drop.',
        'Der Berg ist 10 kJ/mol hoch, und die Produkte liegen 200 kJ/mol unter dem Anfang (kJ/mol: Kilojoule pro Mol Formelumsatz, also wenn die Reaktion 6 · 10²³-mal so abläuft, wie die Gleichung dasteht). Der Berg ist die [[activation-energy]]: das, was ein Stoß mitbringen muss, um hinüberzukommen. Das Gefälle ist die Energie, die die Reaktion insgesamt abgibt, ΔH = −200 kJ/mol. Die beiden Zahlen sind voneinander unabhängig. Das Bild zeichnet den Berg übertrieben hoch, damit du ihn siehst; maßstabsgetreu wäre er nur ein Zwanzigstel des Gefälles.'),
      barrier: b('With the higher barrier, 50 collisions went by with hardly ever a reaction among them. The particles collide just as often and just as hard as before; only the bar they must clear is higher. At 20 kJ/mol about 1 collision in 3200 is hard enough, instead of about 2 in 100. With the slider you play through an imagined case: the real barrier of this reaction is 10 kJ/mol.',
        'Mit der höheren Barriere vergingen 50 Stöße fast immer ohne eine einzige Reaktion. Die Teilchen stoßen genauso oft und genauso heftig zusammen wie vorher; nur die Hürde, die sie nehmen müssen, ist höher. Bei 20 kJ/mol ist etwa 1 von 3200 Stößen heftig genug, statt etwa 2 von 100. Mit dem Regler spielst du einen gedachten Fall durch: Die echte Barriere dieser Reaktion beträgt 10 kJ/mol.'),
      used: b('Towards the end the flashes came more and more rarely. The fewer NO and O₃ particles are left, the more rarely two of them meet. A reaction is fastest at the start and slows down as its starting substances are used up.',
        'Gegen Ende blitzte es immer seltener. Je weniger NO- und O₃-Teilchen übrig sind, desto seltener treffen sich zwei von ihnen. Eine Reaktion ist am Anfang am schnellsten und wird langsamer, während ihre Ausgangsstoffe verbraucht werden.'),
    },
    check: {
      id: 'u21-check', unit: 21, kind: 'rank', format: 'rank', evidence: 'predict', concepts: ['u21.concentration', 'u21.energy'],
      prompt: b('Four runs of the box at 25 °C. Rank them by the time until half of the NO is gone, shortest first. (With a barrier of 10 kJ/mol about 2 collisions in 100 are hard enough; with 40 kJ/mol about 1 in 10 million.)',
        'Vier Durchläufe der Box bei 25 °C. Ordne sie nach der Zeit, bis die Hälfte des NO verbraucht ist, die kürzeste zuerst. (Bei einer Barriere von 10 kJ/mol sind etwa 2 von 100 Stößen heftig genug; bei 40 kJ/mol etwa 1 von 10 Millionen.)'),
      order: [b('40 of each · barrier 10 kJ/mol', '40 je Sorte · Barriere 10 kJ/mol'), b('20 of each · barrier 10 kJ/mol', '20 je Sorte · Barriere 10 kJ/mol'), b('10 of each · barrier 10 kJ/mol', '10 je Sorte · Barriere 10 kJ/mol'), b('20 of each, barrier 40', '20 von jeder Sorte, Barriere 40')],
      explain: b('With the same barrier, the fuller box is faster: more particles in the same space collide more often. The run with the barrier at 40 kJ/mol comes last by far. Its particles collide as often as in the second run, but only about 1 collision in 10 million is hard enough.',
        'Bei gleicher Barriere ist die vollere Box schneller: Mehr Teilchen im selben Raum stoßen öfter zusammen. Der Durchlauf mit der Barriere von 40 kJ/mol kommt mit großem Abstand zuletzt. Seine Teilchen stoßen so oft zusammen wie im zweiten Durchlauf, aber nur etwa 1 von 10 Millionen Stößen ist heftig genug.'),
    } as RankItem,
  },

  predictions: [
    {
      item: {
        id: 'u21-double', unit: 21, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'transfer',
        concepts: ['u21.concentration', 'u21.rate'],
        prompt: b('A box holds 10 NO and 10 O₃ particles at 25 °C. Now the same box is filled with 40 of each, at the same temperature. How does the number of reactions per second at the start change?',
          'Eine Box enthält 10 NO- und 10 O₃-Teilchen bei 25 °C. Jetzt wird dieselbe Box mit 40 von jeder Sorte gefüllt, bei derselben Temperatur. Wie ändert sich die Zahl der Reaktionen pro Sekunde am Anfang?'),
        options: [
          { text: b('Not at all: the temperature is the same, so the collisions are just as hard', 'Gar nicht: Die Temperatur ist gleich, also sind die Stöße genauso heftig') },
          { text: b('About 4 times as many: four times the particles, four times the reactions', 'Etwa viermal so viele: viermal so viele Teilchen, viermal so viele Reaktionen') },
          { text: b('About 16 times as many: four times as many NO, and each meets four times as many O₃', 'Etwa 16-mal so viele: viermal so viele NO, und jedes trifft viermal so viele O₃'), correct: true },
          { text: b('Fewer: in the crowded box the particles get in each other\'s way', 'Weniger: In der vollen Box stehen sich die Teilchen gegenseitig im Weg') },
        ],
        explain: b('About 16 times as many. Each NO now has four times as many O₃ particles to run into, so each NO reacts four times as often, and there are four times as many NO. The collisions are just as hard as before, and the same share of them succeeds; but there are 16 times as many collisions between NO and O₃ per second.',
          'Etwa 16-mal so viele. Jedes NO hat jetzt viermal so viele O₃-Teilchen, auf die es treffen kann, also reagiert jedes NO viermal so oft, und es gibt viermal so viele NO. Die Stöße sind zwar genauso heftig wie vorher, und derselbe Anteil hat Erfolg; es gibt aber 16-mal so viele Stöße zwischen NO und O₃ pro Sekunde.'),
      } as ChoiceItem,
      show: { ...NO_O3, amount: 40, panel: 'counts' },
      revealText: b('The box now runs with 40 of each. Compared with 10 of each, half of the NO (20 particles instead of 5) is gone about four times sooner: four times as many particles to use up, at 16 times the pace. Measurements on the real gases agree: with both concentrations doubled, this reaction runs four times as fast. With so few particles the results scatter, so your times only roughly fit.',
        'Die Box läuft jetzt mit 40 von jeder Sorte. Verglichen mit 10 von jeder Sorte ist die Hälfte des NO (20 Teilchen statt 5) schon nach etwa einem Viertel der Zeit verbraucht: viermal so viele Teilchen in einem Viertel der Zeit, also das 16-fache Tempo. Messungen an den echten Gasen zeigen dasselbe: Verdoppelt man beide Konzentrationen, läuft diese Reaktion viermal so schnell. Bei nur wenigen Teilchen schwanken die Ergebnisse, deine Zeiten stimmen also nur ungefähr.'),
      extra: {
        title: b('Follow one NO, then count them all', 'Erst ein NO verfolgen, dann alle zählen'),
        steps: [
          b('Follow a single NO particle. With 40 instead of 10 O₃ in the same box, it runs into an O₃ four times as often.', 'Verfolge ein einzelnes NO-Teilchen. Mit 40 statt 10 O₃ in derselben Box trifft es viermal so oft auf ein O₃.'),
          b('The share of collisions that are hard enough has not changed: same temperature, same barrier. So this one NO reacts four times as often.', 'Der Anteil der Stöße, die heftig genug sind, hat sich nicht geändert: gleiche Temperatur, gleiche Barriere. Dieses eine NO reagiert also viermal so oft.'),
          b('Now count the NO particles: 40 instead of 10. Four times as many, and each one reacts four times as often.', 'Zähl jetzt die NO-Teilchen: 40 statt 10. Viermal so viele, und jedes reagiert viermal so oft.'),
          b('4 · 4 = 16: about 16 times as many reactions per second.', '4 · 4 = 16: etwa 16-mal so viele Reaktionen pro Sekunde.'),
        ],
      },
    },
    {
      item: {
        id: 'u21-hump', unit: 21, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'predict',
        concepts: ['u21.profile', 'u21.energy'], targets: ['exothermic-means-fast', 'every-collision-reacts'],
        prompt: b('Two made-up reactions between gases, both at 25 °C and with the same amounts. Reaction A gives out 900 kJ/mol overall (ΔH = −900 kJ/mol); its activation energy is 150 kJ/mol. Reaction B gives out 20 kJ/mol (ΔH = −20 kJ/mol); its activation energy is 20 kJ/mol. Which one runs faster?',
          'Zwei ausgedachte Reaktionen zwischen Gasen, beide bei 25 °C und mit denselben Mengen. Reaktion A gibt insgesamt 900 kJ/mol ab (ΔH = −900 kJ/mol); ihre Aktivierungsenergie beträgt 150 kJ/mol. Reaktion B gibt 20 kJ/mol ab (ΔH = −20 kJ/mol); ihre Aktivierungsenergie beträgt 20 kJ/mol. Welche läuft schneller?'),
        options: [
          { text: b('A: it gives out far more energy, so it is driven much harder', 'A: Sie gibt viel mehr Energie ab, also wird sie viel stärker angetrieben'), mis: 'exothermic-means-fast' },
          { text: b('A: with the larger activation energy, its collisions carry more energy', 'A: Mit der größeren Aktivierungsenergie bringen ihre Stöße mehr Energie mit') },
          { text: b('B: its hump is far lower, so far more collisions get over it', 'B: Ihr Berg ist viel niedriger, also kommen viel mehr Stöße hinüber'), correct: true },
          { text: b('Both the same: same temperature and amounts, so equally many collisions', 'Beide gleich: gleiche Temperatur und Mengen, also gleich viele Stöße'), mis: 'every-collision-reacts' },
        ],
        explain: b('B is faster, and by an enormous factor. What decides is the hump: a collision must bring at least the activation energy, and far more collisions bring 20 kJ/mol than 150. How much energy comes out at the end (ΔH) plays no part in the pace. The number of collisions is the same in both, but a collision only counts when it is hard enough.',
          'B ist schneller, und zwar um einen gewaltigen Faktor. Es entscheidet der Berg: Ein Stoß muss mindestens die Aktivierungsenergie mitbringen, und 20 kJ/mol bringen viel mehr Stöße mit als 150. Wie viel Energie am Ende frei wird (ΔH), spielt für das Tempo keine Rolle. Die Zahl der Stöße ist zwar in beiden gleich, aber ein Stoß zählt nur, wenn er heftig genug ist.'),
      } as ChoiceItem,
      show: { ...NO_O3, barrier: 15, panel: 'profile' },
      revealText: b('B is faster, by a factor of about 6 · 10²² (at 25 °C about 1 collision in 3200 brings 20 kJ/mol, about 1 in 2 · 10²⁶ brings 150). The energy given out at the end, ΔH, does not enter into it: the molecules must first get over the hump. The box cannot show two made-up reactions. It shows nitric oxide and ozone with the barrier set to 15 kJ/mol as a stand-in for B (at 20 kJ/mol you would wait minutes for a single flash): now and then a collision succeeds. With 150 kJ/mol you would wait longer than the universe is old.',
        'B ist schneller, und zwar um etwa das 6 · 10²²-Fache (bei 25 °C bringt etwa 1 von 3200 Stößen 20 kJ/mol mit, etwa 1 von 2 · 10²⁶ bringt 150 mit). Die Energie, die am Ende frei wird, ΔH, spielt dabei keine Rolle: Die Moleküle müssen erst über den Berg. Die Box kann keine zwei ausgedachten Reaktionen zeigen. Sie zeigt Stickstoffmonoxid und Ozon mit der Barriere auf 15 kJ/mol als Ersatz für B (bei 20 kJ/mol würdest du minutenlang auf einen einzigen Blitz warten): Hin und wieder hat ein Stoß Erfolg. Mit 150 kJ/mol würdest du länger warten, als das Universum alt ist.'),
      extra: {
        title: b('First the hump, then the drop', 'Erst der Berg, dann das Gefälle'),
        steps: [
          b('Ask what a single collision needs in order to succeed: at least the activation energy. That is 150 kJ/mol for A and 20 kJ/mol for B.', 'Frag, was ein einzelner Stoß braucht, um Erfolg zu haben: mindestens die Aktivierungsenergie. Das sind 150 kJ/mol bei A und 20 kJ/mol bei B.'),
          b('Gentle collisions are common, very hard ones are rare. So many more collisions clear B\'s low hump than A\'s high one.', 'Schwache Stöße sind häufig, sehr heftige selten. Also nehmen viel mehr Stöße den niedrigen Berg von B als den hohen von A.'),
          b('ΔH only says how far below the start the products end. A collision that never gets over the hump never gets to that drop.', 'ΔH sagt nur, wie weit unter dem Anfang die Produkte liegen. Ein Stoß, der nie über den Berg kommt, erreicht dieses Gefälle nie.'),
          b('So B is faster, although A would give out 45 times as much energy.', 'Also ist B schneller, obwohl A 45-mal so viel Energie abgeben würde.'),
        ],
      },
    },
  ],

  examples: [
    {
      title: b('The gas hob and its spark', 'Der Gasherd und sein Funke'), tag: 'CH4', show: { ...NO_O3, barrier: 100, panel: 'profile' },
      numbers: [{ v: '> 10⁹', label: b('collisions per molecule each second', 'Stöße pro Molekül in jeder Sekunde') }, { v: '890 kJ', label: b('given out per mole of methane burned', 'werden pro Mol verbranntem Methan frei') }, { v: '550–600 °C', label: b('before the mixture ignites by itself', 'bis sich das Gemisch von selbst entzündet') }],
      body: b('In a cold mixture of methane and air nothing noticeable happens, although every molecule collides several billion times a second: the collisions are far too gentle for the high hump of this reaction. The spark heats a tiny volume so strongly that some molecules there get over the hump. Their reaction gives out heat, the heat helps the neighbours over, and the flame feeds itself. The picture stands in with the box\'s barrier set to 100 kJ/mol: plenty of collisions, no reactions.',
        'In einem kalten Gemisch aus Methan und Luft passiert nichts Merkliches, obwohl jedes Molekül mehrere Milliarden Mal pro Sekunde zusammenstößt: Die Stöße sind viel zu schwach für den hohen Berg dieser Reaktion. Der Funke erhitzt ein winziges Volumen so stark, dass dort einige Moleküle über den Berg kommen. Ihre Reaktion gibt Wärme ab, die Wärme hilft den Nachbarn hinüber, und die Flamme erhält sich selbst. Das Bild zeigt als Ersatz die Box mit einer Barriere von 100 kJ/mol: viele Stöße, keine Reaktionen.'),
      soWhat: b('That is why a hob needs a spark once and never again while the gas flows, and why a gas leak is so dangerous: the mixture waits, and one spark from a light switch is enough. Burning methane is really a chain of many small steps, but each of them obeys the same rule.',
        'Deshalb braucht ein Herd einmal einen Funken und danach nie wieder, solange das Gas strömt. Und deshalb ist ein Gasleck so gefährlich: Das Gemisch wartet, und ein Funke aus einem Lichtschalter genügt. Genau genommen läuft die Verbrennung von Methan über eine Kette vieler kleiner Schritte, aber für jeden gilt dieselbe Regel.'),
    },
    {
      title: b('Nitric oxide and ozone in city air', 'Stickstoffmonoxid und Ozon in der Stadtluft'), tag: 'NO', show: { ...NO_O3, panel: 'profile' },
      numbers: [{ v: '10 kJ/mol', label: b('activation energy', 'Aktivierungsenergie') }, { v: '−200 kJ/mol', label: b('ΔH: given out overall', 'ΔH: wird insgesamt frei') }, { v: '1.8 %', label: b('of collisions are hard enough at 25 °C', 'der Stöße sind bei 25 °C heftig genug') }],
      body: b('Car engines give off nitric oxide, NO. In the air it meets ozone, O₃, and takes one oxygen atom from it: NO + O₃ → NO₂ + O₂. The hump of this reaction is low, only 10 kJ/mol. So even at 25 °C about 2 collisions in 100 are hard enough, and no spark is needed.',
        'Automotoren stoßen Stickstoffmonoxid, NO, aus. In der Luft trifft es auf Ozon, O₃, und übernimmt von ihm ein Sauerstoffatom: NO + O₃ → NO₂ + O₂. Der Berg dieser Reaktion ist niedrig, nur 10 kJ/mol. Deshalb sind schon bei 25 °C etwa 2 von 100 Stößen heftig genug, und es braucht keinen Funken.'),
      soWhat: b('This is why there is often less ozone right beside a busy road than a few kilometres downwind: fresh NO from the exhaust uses it up. What forms instead is NO₂, the brown gas of city smog.',
        'Deshalb misst man direkt an einer viel befahrenen Straße oft weniger Ozon als ein paar Kilometer weiter in Windrichtung: Frisches NO aus dem Abgas verbraucht es. Dafür entsteht NO₂, das braune Gas im Smog der Städte.'),
    },
    {
      title: b('Where the model breaks: hard enough, but the wrong way round', 'Wo das Modell versagt: heftig genug, aber falsch herum'), tag: 'C2H4', show: { ...NO_O3, panel: 'counts' },
      numbers: [{ v: '100 %', label: b('of hard-enough collisions react in the box', 'der genügend heftigen Stöße reagieren in der Box') }, { v: '16 %', label: b('of them fit for two NOCl molecules', 'davon passen bei zwei NOCl-Molekülen') }, { v: '0.0002 %', label: b('of them fit for H₂ with ethene, C₂H₄', 'davon passen bei H₂ mit Ethen, C₂H₄') }],
      body: b('Counting energy alone gives rates that are too high. The Reaction Box lets every collision react that is hard enough, whichever way the particles face. Real molecules must also meet with the right ends, and that cuts the successful collisions further: for two small NOCl molecules to about 1 in 6, for hydrogen adding to ethene to about 1 in 600,000. The picture is only a stand-in: the box shows NO and O₃, and it ignores which way round particles meet.',
        'Wer nur die Energie zählt, sagt zu hohe Geschwindigkeiten voraus. Die Reaktionsbox lässt jeden Stoß reagieren, der heftig genug ist, egal wie die Teilchen zueinander stehen. Echte Moleküle müssen sich außerdem mit den richtigen Enden treffen, und das verringert die Zahl der wirksamen Stöße weiter: bei zwei kleinen NOCl-Molekülen auf etwa 1 von 6, bei der Anlagerung von Wasserstoff an Ethen auf etwa 1 von 600 000. Das Bild zeigt nur einen Ersatz: Die Box zeigt NO und O₃ und ignoriert, wie herum sich die Teilchen treffen.'),
      soWhat: b('The larger and more awkward the molecules, the fewer collisions fit. Enzymes get around this: they hold the partners in just the right position (unit 23).',
        'Je größer und sperriger die Moleküle, desto weniger Stöße passen. Enzyme umgehen das: Sie halten die Partner in genau der richtigen Lage fest (Einheit 23).'),
    },
  ],

  flaw: {
    id: 'u21-flaw', unit: 21, kind: 'flaw', format: 'flaw', evidence: 'transfer', concepts: ['u21.profile', 'u21.energy'], targets: ['ea-is-dh'],
    prompt: b('Where does this reasoning first go wrong?', 'Wo geht diese Überlegung zum ersten Mal schief?'),
    lines: [
      b('Burning methane gives out 890 kJ per mole: the products lie far below the starting substances in energy.', 'Wenn Methan verbrennt, werden 890 kJ pro Mol frei: Die Produkte liegen in der Energie weit unter den Ausgangsstoffen.'),
      b('A cold mixture of methane and air does not react noticeably, although its molecules collide all the time.', 'Ein kaltes Gemisch aus Methan und Luft reagiert nicht merklich, obwohl seine Moleküle ständig zusammenstoßen.'),
      b('So the reaction must need energy overall, and the spark is what supplies this energy.', 'Also muss die Reaktion insgesamt Energie brauchen, und der Funke liefert diese Energie.'),
      b('The flame therefore goes out as soon as the sparking stops.', 'Die Flamme erlischt deshalb, sobald keine Funken mehr kommen.'),
    ],
    flaw: 2,
    alsoFalse: [3],
    near: [{ step: 1, note: b('Step 2 is true: the molecules do collide, several billion times a second, and still nothing happens. Look at what the next step concludes from that.', 'Schritt 2 stimmt: Die Moleküle stoßen zusammen, mehrere Milliarden Mal pro Sekunde, und trotzdem passiert nichts. Sieh dir an, was der nächste Schritt daraus schließt.') }],
    explain: b('Step 3 is the first wrong step. Step 1 is true: the reaction gives out 890 kJ per mole. Step 2 is true: the collisions happen, but they are too gentle for the high hump. Step 3 confuses the hump with the overall balance: the spark only lifts the first molecules over the hump, and step 1 has already said that energy comes out overall. Step 4 only follows from step 3: once lit, the flame supplies the heat for the next molecules itself.',
      'Schritt 3 ist der erste falsche Schritt. Schritt 1 stimmt: Die Reaktion gibt 890 kJ pro Mol ab. Schritt 2 stimmt: Die Stöße finden statt, sind aber zu schwach für den hohen Berg. Schritt 3 verwechselt den Berg mit der Gesamtbilanz: Der Funke hebt nur die ersten Moleküle über den Berg, und Schritt 1 hat schon gesagt, dass insgesamt Energie frei wird. Schritt 4 folgt nur aus Schritt 3: Einmal gezündet, liefert die Flamme die Wärme für die nächsten Moleküle selbst.'),
  } as FlawItem,

  deeper: {
    id: 'u21-deeper', unit: 21, kind: 'estimate', format: 'estimate', evidence: 'transfer', concepts: ['u21.concentration', 'u21.rate'],
    prompt: b('Suppose a box with 20 NO and 20 O₃ particles shows about 8 reactions in its first second. The same box at the same temperature is now filled with 60 NO and 10 O₃. Estimate the number of reactions in its first second.',
      'Angenommen, eine Box mit 20 NO- und 20 O₃-Teilchen zeigt in ihrer ersten Sekunde etwa 8 Reaktionen. Dieselbe Box wird jetzt bei derselben Temperatur mit 60 NO und 10 O₃ gefüllt. Schätze die Zahl der Reaktionen in ihrer ersten Sekunde.'),
    min: 0, max: 60, step: 1, answer: 12, tolerance: 2, suffix: '',
    near: [
      { value: 24, tol: 2, note: b('That triples the rate for three times as many NO, which is right. But each NO now finds only half as many O₃ to run into.', 'Das verdreifacht die Geschwindigkeit für dreimal so viele NO, und das stimmt. Aber jedes NO findet jetzt nur halb so viele O₃, auf die es treffen kann.') },
      { value: 4, tol: 1, note: b('That halves the rate for half as many O₃, which is right. But there are now three times as many NO, each with that chance.', 'Das halbiert die Geschwindigkeit für halb so viele O₃, und das stimmt. Aber es gibt jetzt dreimal so viele NO, jedes mit dieser Chance.') },
      { value: 8, tol: 1, note: b('The total is not what counts: 70 particles instead of 40, but what matters is how many NO there are and how many O₃ each of them can meet.', 'Auf die Gesamtzahl kommt es nicht an: 70 Teilchen statt 40, aber es zählt, wie viele NO es gibt und wie viele O₃ jedes von ihnen treffen kann.') },
    ],
    explain: b('About 12. Each NO finds half as many O₃ particles as before (10 instead of 20), so it reacts half as often. But there are three times as many NO (60 instead of 20). 8 · 3 · ½ = 12. The number of collisions between the two kinds grows with the product of the two amounts: 20 · 20 = 400 before, 60 · 10 = 600 now.',
      'Etwa 12. Jedes NO findet halb so viele O₃-Teilchen wie vorher (10 statt 20), es reagiert also halb so oft. Dafür gibt es dreimal so viele NO (60 statt 20). 8 · 3 · ½ = 12. Die Zahl der Stöße zwischen den beiden Sorten wächst mit dem Produkt der beiden Mengen: vorher 20 · 20 = 400, jetzt 60 · 10 = 600.'),
  } as EstimateItem,

  explain: {
    prompt: b('In your own words: what does it take for two molecules to react, and why do most collisions change nothing?',
      'In eigenen Worten: Was braucht es, damit zwei Moleküle reagieren, und warum ändern die meisten Stöße nichts?'),
    ideas: [
      { id: 'collide', concept: 'u21.collide', idea: b('Particles can only react when they collide', 'Teilchen können nur reagieren, wenn sie zusammenstoßen'),
        contra: EVERY_COLLISION, en: COLLIDE_EN, de: COLLIDE_DE },
      { id: 'energy', concept: 'u21.energy', idea: b('Most collisions are plain bounces: only one with at least the activation energy leads to a reaction', 'Die meisten Stöße sind Abpraller: Nur ein Stoß mit mindestens der Aktivierungsenergie führt zur Reaktion'),
        contra: EVERY_COLLISION, en: ENERGY_EN, de: ENERGY_DE },
      { id: 'orientation', concept: 'u21.orientation', idea: b('The particles must also meet the right way round', 'Die Teilchen müssen außerdem in der richtigen Ausrichtung aufeinandertreffen'),
        en: ORIENT_EN, de: ORIENT_DE },
      { id: 'crowd', concept: 'u21.concentration', idea: b('More particles in the same space collide more often, so the reaction runs faster', 'Mehr Teilchen im selben Raum stoßen häufiger zusammen, also läuft die Reaktion schneller'),
        en: CONC_EN, de: CONC_DE },
      { id: 'hump', concept: 'u21.profile', idea: b('The activation energy is the hump between start and end; it is not ΔH, the energy given out or taken in overall', 'Die Aktivierungsenergie ist der Berg zwischen Anfang und Ende; sie ist nicht ΔH, die insgesamt abgegebene oder aufgenommene Energie'),
        contra: EA_IS_DH, en: PROFILE_EN, de: PROFILE_DE },
    ] as Idea[],
    tightened: b('Molecules can only react when they collide. Most collisions are plain bounces: only a collision with at least the activation energy is hard enough to loosen the old bonds. The molecules must also meet the right way round. More particles in the same space collide more often, so the reaction runs faster. In the reaction profile the activation energy is the hump between the starting substances and the products; it is independent of ΔH, the energy given out or taken in overall.',
      'Moleküle können nur reagieren, wenn sie zusammenstoßen. Die meisten Stöße sind bloße Abpraller: Nur ein Stoß mit mindestens der Aktivierungsenergie ist heftig genug, um die alten Bindungen zu lockern (ein wirksamer Stoß). Außerdem müssen die Moleküle in der richtigen Ausrichtung aufeinandertreffen. Mehr Teilchen im selben Raum stoßen häufiger zusammen, also läuft die Reaktion schneller. Im Energiediagramm ist die Aktivierungsenergie der Berg zwischen den Edukten (Ausgangsstoffen) und den Produkten. Mit ΔH hat die Aktivierungsenergie nichts zu tun: ΔH ist die Energie, die insgesamt abgegeben oder aufgenommen wird.'),
  },

  terms: ['activation-energy', 'collision-theory', 'reaction-rate', 'reaction-profile', 'exothermic'],

  readings: [
    {
      lang: 'en', kind: 'quick',
      title: b('An introduction to the collision theory in rates of reaction', 'An introduction to the collision theory in rates of reaction'), source: 'chemguide',
      url: 'https://www.chemguide.co.uk/physical/basicrates/introduction.html',
      lookFor: [
        b('Its example for the right way round is ethene meeting hydrogen chloride. Which end of HCl has to hit the double bond, and how does that compare with the N of NO hitting an end of O₃?', ''),
        b('Its energy profile for a reaction that gives out energy: where is the activation energy drawn, and where the overall energy change? Compare with the 10 and the −200 kJ/mol of the Reaction Box.', ''),
        b('Near the end it draws how the energies of gas particles are spread. Which part of that curve are the “hard enough” collisions you counted? (Unit 22 builds on this picture.)', ''),
      ],
    },
    {
      lang: 'en', kind: 'deeper',
      title: b('Collision Theory', 'Collision Theory'), source: 'OpenStax Chemistry 2e, section 12.5',
      url: 'https://openstax.org/books/chemistry-2e/pages/12-5-collision-theory',
      lookFor: [
        b('Its picture of carbon monoxide meeting oxygen: which atom of CO must touch the O₂ for CO₂ to form? Same idea as in this unit\'s third picture.', ''),
        b('Its reaction diagram labels both the activation energy and ΔH. Are the two drawn as independent of each other, as in this unit?', ''),
        b('It packs “how often” and “which way round” into one number, the frequency factor A. Which card of this unit does that match?', ''),
      ],
    },
    {
      lang: 'de', kind: 'quick',
      title: b('Bedingungen für Reaktionen', 'Bedingungen für Reaktionen'), source: 'Lernhelfer Schülerlexikon',
      url: 'https://www.lernhelfer.de/schuelerlexikon/chemie/artikel/bedingungen-fuer-reaktionen',
      lookFor: [
        b('', 'Welche Bedingungen für einen wirksamen Zusammenstoß nennt der Artikel? Vergleiche mit den drei aus dieser Einheit: zusammenstoßen, heftig genug, richtig herum.'),
        b('', 'Wie beschreibt der Artikel die Aktivierungsenergie? Passt das zu den 10 kJ/mol, die ein Stoß in der Reaktionsbox mindestens mitbringen muss?'),
        b('', 'Nennt der Artikel eine Reaktion, die erst nach dem Anzünden abläuft? Vergleiche mit dem Gasherd und seinem Funken.'),
      ],
    },
  ],

  misconceptions: [
    { id: 'every-collision-reacts', name: b('Every collision between the right particles leads to a reaction', 'Jeder Zusammenstoß der richtigen Teilchen führt zur Reaktion') },
    { id: 'exothermic-means-fast', name: b('The more energy a reaction gives out, the faster it runs', 'Je mehr Energie eine Reaktion abgibt, desto schneller läuft sie') },
    { id: 'ea-is-dh', name: b('Activation energy and ΔH are the same: a reaction that needs a spark takes in energy overall', 'Aktivierungsenergie und ΔH sind dasselbe: Eine Reaktion, die einen Funken braucht, nimmt insgesamt Energie auf') },
  ],

  glossary: {
    'activation-energy': {
      en: 'activation energy', de: 'Aktivierungsenergie', unit: 21,
      def: { en: 'The least energy a collision must bring for the particles to react: the height of the hump between starting substances and products. Written Ea, given in kJ/mol, always positive.', de: 'Die Energie, die ein Stoß mindestens mitbringen muss, damit die Teilchen reagieren: die Höhe des Bergs zwischen Edukten und Produkten. Kurz Ea, angegeben in kJ/mol, immer positiv.' },
    },
    'collision-theory': {
      en: 'collision theory', de: 'Stoßtheorie', unit: 21,
      def: { en: 'The model that particles react only when they collide hard enough and the right way round.', de: 'Das Modell, nach dem Teilchen nur reagieren, wenn sie heftig genug und in der richtigen Ausrichtung zusammenstoßen.' },
      falseFriend: { en: 'German calls a collision that leads to a reaction a "wirksamer Stoß" (effective collision).', de: 'Ein Stoß, der zur Reaktion führt, ist ein „wirksamer Stoß“; englisch „successful“ oder „effective collision“.' },
    },
    'reaction-rate': {
      en: 'rate of reaction', de: 'Reaktionsgeschwindigkeit', unit: 21,
      def: { en: 'How fast a starting substance is used up or a product forms: the change of its amount (or concentration) per unit of time.', de: 'Wie schnell ein Edukt verbraucht wird oder ein Produkt entsteht: die Änderung seiner Menge (oder Konzentration) pro Zeit.' },
      falseFriend: { en: 'German says "Reaktionsgeschwindigkeit", literally "reaction speed".', de: 'Englisch „rate of reaction“ oder kurz „rate“, nicht „speed“.' },
    },
    'reaction-profile': {
      en: 'reaction profile', de: 'Energiediagramm', unit: 21,
      def: { en: 'A drawing of the energy along the course of a reaction: starting substances, the hump (activation energy) and products. The difference between start and end is ΔH.', de: 'Eine Zeichnung der Energie im Verlauf einer Reaktion: Edukte, der Berg (Aktivierungsenergie) und Produkte. Der Unterschied zwischen Anfang und Ende ist ΔH.' },
      falseFriend: { en: 'Also called an energy profile or reaction coordinate diagram; German "Energiediagramm".', de: 'Auch „Reaktionsprofil“ oder „Energieprofil“; englisch „reaction profile“.' },
    },
  },
};
