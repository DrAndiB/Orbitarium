// Unit 23 — Catalysts, on the Reaction Box (2 H₂O₂ → 2 H₂O + O₂).
// Numbers from the app: kinetics.ts (KINETICS.h2o2: ΔH −196.1 kJ/mol as written; Ea 75 kJ/mol without catalyst, 56 with
// iodide, 49 on platinum, about 8 with catalase by the usual textbook figure, school measurements 15–23), and
// fraction(Ea, T) = e^(−Ea/RT) at 25 °C: 1 in 1.4 × 10¹³ (75), 1 in 6.5 × 10⁹ (56), 1 in 3.8 × 10⁸ (49), 1 in 25 (8).
// speedup(75, x, 298.15 K): iodide 2100 times, platinum 36 000 times, catalase 5.5 × 10¹¹ times. The uncatalysed
// share equals the iodide share of 25 °C at 399 K (126 °C); at 120 °C it is 1 in 9.2 × 10⁹. Way back over the hump:
// 75 + 196 = 271 kJ/mol without catalyst, 56 + 196 = 252 kJ/mol with iodide. thermo.ts: CO + ½ O₂ → CO₂,
// ΔH −283.0 kJ/mol ('co-co2'). Reaction Box times (docs/process/batch-21-25.md, "as built"): h2o2 with 20 particles
// at 25 °C, half gone after about 235 s without catalyst and about 3 s with catalase.
// Statements from outside the app, quoted from memory of the named sources (the web-fetch tool was refused in the
// writing session). The accuracy reviewer and the main session found no error in them on 2026-11-11; none carries a
// number that a calculation in the unit depends on:
// - A 3 % hydrogen peroxide solution keeps for months in its closed brown bottle; it foams on a cut because blood
//   contains catalase (pharmacy leaflets; RSC Education, "Hydrogen peroxide decomposition using different catalysts").
// - Catalase occurs in nearly all cells that use oxygen; raw liver and potato foam with peroxide, boiled liver does
//   not (RSC Education, "Testing for catalase enzymes"). Amylase in saliva breaks down starch.
// - Catalytic converter: a ceramic honeycomb thinly coated with platinum, palladium and rhodium turns CO, unburnt
//   hydrocarbons and nitrogen oxides into CO₂, water and N₂; it works only when hot; lead poisons it (OpenStax
//   Chemistry 2e, section 12.7, "Automobile Catalytic Converters").
// - Iodide route in two steps: H₂O₂ + I⁻ → H₂O + IO⁻ (slow), then IO⁻ + H₂O₂ → H₂O + O₂ + I⁻ (general-chemistry
//   textbooks, e.g. OpenStax Chemistry 2e, chapter 12 exercises; Purdue demonstration sheet 19.6).
// The "share of collisions with enough energy" is the gas-collision model of unit 22 applied to every route; the unit
// calls it a model, most clearly in the third example.
import type { Bi } from '../i18n';
import type { ChoiceItem, RankItem, FlawItem, EstimateItem } from './items';
import type { Idea } from './unit06';
import type { UnitContent } from './unitTypes';

const b = (en: string, de: string): Bi => ({ en, de });
const any = (...parts: string[]) => new RegExp(parts.map((p) => `(?:${p})`).join('|'));

// ---------- explain-back patterns ----------
// Clauses are split at " and " / " und " and at most commas, so no pattern may need words on both sides of one.
// A contra pattern is tested without the matcher's negation check, so each starts with a guard against negation.
const NO_NEG_EN = String.raw`^(?!.*(\bnot\b|n't|\bno\b|\bnever\b|\bwithout\b|\bmyth\b|\bwrong\b|\bneither\b))`;
const NO_NEG_DE = String.raw`^(?!.*(\bnicht\b|\bnichts\b|\bkein\w*|\bnie\b|\bohne\b|\bfalsch\b|\bweder\b|unverbraucht))`;
const CAT_EN = String.raw`(catalysts?|enzymes?|iodide|platinum|catalase)`;
const CAT_DE = String.raw`(katalysator\S*|enzym\S*|iodid\S*|platin|katalase)`;
const EA_EN = String.raw`(activation energy|energy barrier|barrier|hump|hill|\bea\b)`;
const EA_DE = String.raw`(aktivierungsenergie|energiebarriere|barriere|energieberg|berg|\bea\b)`;

// "The catalyst gives the molecules extra energy." Contradicts ideas 1 and 2.
const ADDS_ENERGY = {
  en: new RegExp(NO_NEG_EN + '.*(' + [
    String.raw`(gives?|adds?|suppl\w+|provid\w+|delivers?|lends?|transfers?|pumps?|feeds?) (\w+ ){0,4}(extra|more|additional|needed|missing|necessary|enough|some|kinetic) energy`,
    String.raw`(gives?|suppl\w+|provid\w+|delivers?|lends?) (the |them the |it the )?(activation energy|energy needed|energy they need)`,
    String.raw`(gives?|lends?) (the )?(molecules|particles|reactants|peroxide|them) (\w+ ){0,2}(energy|a push|heat)`,
    String.raw`makes? (the )?(molecules|particles|them) (\w+ ){0,2}(faster|hotter|more energetic|collide harder|hit harder)`,
    String.raw`(heats?|warms?) (up )?the (molecules|particles|reaction|mixture|solution)`,
  ].join('|') + ')'),
  de: new RegExp(NO_NEG_DE + '.*(' + [
    String.raw`(gibt|liefert|spendet|überträgt|verleiht|bringt|führt|schenkt) (\S+ ){0,4}(zusätzliche|mehr|die nötige|die fehlende|genug|extra|genügend) energie`,
    String.raw`(liefert|bringt|gibt|stellt) (\S+ ){0,3}(die )?aktivierungsenergie( bereit| auf| mit)?$`,
    String.raw`(liefert|bringt|gibt|stellt) (\S+ ){0,2}die aktivierungsenergie`,
    String.raw`macht die (teilchen|moleküle) (\S+ ){0,2}(schneller|heißer|energiereicher)`,
    String.raw`energie (zuführt|hinzufügt|zugeführt|hinzugibt)`,
    String.raw`(erwärmt|erhitzt|heizt) (die|das) (teilchen|moleküle|reaktion|gemisch|lösung)`,
  ].join('|') + ')'),
};
// "The catalyst is used up."
const USED_UP = {
  en: new RegExp(NO_NEG_EN + '.*(' + [
    String.raw`${CAT_EN} .{0,40}(is|are|gets?|being|becomes?|will be|has been) (\w+ ){0,2}(used up|consumed|eaten up|spent|exhausted|gone)`,
    String.raw`(uses? up|consumes?|eats? up) (the |its )?${CAT_EN}`,
    String.raw`${CAT_EN} (\w+ ){0,3}(runs? out|disappears?|is a (reactant|starting substance))`,
  ].join('|') + ')'),
  de: new RegExp(NO_NEG_DE + '.*(' + [
    String.raw`${CAT_DE} .{0,40}(verbraucht|aufgebraucht|verschwunden|verloren)`,
    String.raw`(verbraucht|verbrauchen) (den|das|die) ${CAT_DE}`,
    String.raw`${CAT_DE} (\S+ ){0,3}(verschwindet|geht verloren|ist ein edukt|ist ein ausgangsstoff)`,
  ].join('|') + ')'),
};
// "With a catalyst the reaction gives out more (or less) energy" / "… gives different products".
const CHANGES_DH = {
  en: new RegExp(NO_NEG_EN + '.*(' + [
    String.raw`(more|less|extra|additional) (energy|heat) (\w+ ){0,2}(given out|released|comes out|set free|produced)`,
    String.raw`(gives out|releases|frees|sets free|produces) (\w+ ){0,2}(more|less|extra) (energy|heat)`,
    String.raw`(δh|delta h|enthalpy|energy released|energy given out) (\w+ ){0,3}(becomes|gets|is|turns) (\w+ ){0,2}(lower|smaller|larger|bigger|higher|more negative|less negative|more|less|reduced|changed)`,
    String.raw`(lowers?|raises?|changes?|reduces?|increases?|alters?) (the )?(δh|delta h|enthalpy|reaction enthalpy|energy released|energy given out)`,
    String.raw`(more|less) exothermic`,
    String.raw`(different|other|new) products`,
  ].join('|') + ')'),
  de: new RegExp(NO_NEG_DE + '.*(' + [
    String.raw`(mehr|weniger|zusätzliche) (energie|wärme) (\S+ ){0,3}(frei|abgegeben|freigesetzt|ab)`,
    String.raw`(gibt|setzt|liefert) (\S+ ){0,3}(mehr|weniger) (energie|wärme)`,
    String.raw`(δh|delta h|\S*enthalpie) (\S+ ){0,3}(wird|ist) (\S+ ){0,2}(kleiner|größer|niedriger|höher|negativer|geringer|verändert|geändert)`,
    String.raw`(senkt|erhöht|ändert|verändert|verkleinert|vergrößert|verringert) (\S+ ){0,2}(δh|delta h|\S*enthalpie)`,
    String.raw`(stärker|schwächer|weniger) exotherm`,
    String.raw`andere produkte`,
  ].join('|') + ')'),
};

// Idea 1: another route with a lower activation energy.
const ROUTE_EN = String.raw`(route|path|pathway|way|mechanism|pass|road)s?\b`;
const LOWER_EN = any(
  String.raw`(another|different|alternative|new|second|easier|lower|other|separate) (reaction )?${ROUTE_EN}`,
  String.raw`(lower|smaller|reduced|decreased) ${EA_EN}`,
  String.raw`(lowers?|lowering|reduc\w+|decreas\w+|cuts?|shrinks?) (the |its |this )?${EA_EN}`,
  String.raw`${EA_EN} (\w+ ){0,3}(is|gets|becomes|are) (\w+ ){0,2}(lower|smaller|reduced|lowered)`,
  String.raw`${ROUTE_EN} (\w+ ){0,3}(with|over|across|that has|having) (a |an )?(\w+ )?(lower|smaller) `,
  String.raw`shortcut`);
const WEG_DE = String.raw`(reaktionsweg\S*|weg\S*|route|pfad|mechanismus|reaktionsmechanismus|pass|übergang)`;
const LOWER_DE = any(
  String.raw`(ander\S*|alternativ\S*|neue[nrs]?|zweite[nrs]?|leichtere[nrs]?|niedrigere[nrs]?|eigene[nrs]?) ${WEG_DE}`,
  String.raw`(niedrigere\S*|kleinere\S*|geringere\S*|herabgesetzte\S*|verringerte\S*|gesenkte\S*) ${EA_DE}`,
  String.raw`(senkt|senken|setzt|setzen|verringert|verringern|erniedrigt|verkleinert|reduziert|herabsetz\S*|absenk\S*|senkung|herabsetzung) (\S+ ){0,3}${EA_DE}`,
  String.raw`${EA_DE} (\S+ ){0,4}(niedriger|kleiner|geringer|gesenkt|herabgesetzt|sinkt|verringert)`,
  String.raw`abkürzung`);

// Idea 2: with the lower barrier far more collisions have enough energy.
const ENOUGH_EN = String.raw`(enough energy|sufficient energy|energy of at least|at least (the )?(activation energy|\bea\b)|(clear\w*|reach\w*|exceed\w*|overcome\w*|surmount\w*|get over|gets over|make it over|makes it over|get across|gets across|cross\w*|climb\w*|pass|passes|above|beyond|over) (the |this |that |a )?(\w+ )?${EA_EN}|hard enough|energetic enough|successful|succeed\w*|effective collisions?)`;
const MORE_EN = String.raw`(more\b|larger|bigger|greater|higher|grow\w*|rises?|increas\w+|multipl\w+|times as many|thousands? of times|billions? of times)`;
const SHARE_EN = new RegExp(`${MORE_EN}.{0,70}${ENOUGH_EN}|${ENOUGH_EN}.{0,60}${MORE_EN}`);
const ENOUGH_DE = String.raw`(genug energie|genügend energie|ausreichend energie|mindestens die aktivierungsenergie|${EA_DE} (\S+ ){0,2}(erreich|überwind|überschreit|schaff|aufbring|überquer)\S*|(erreich|überwind|überschreit|schaff|überquer)\S* (\S+ ){0,4}${EA_DE}|komm\S* (\S+ ){0,3}(darüber|hinüber|drüber)|über (die|den) (\S+ )?${EA_DE}|energiereich genug|heftig genug|wirksam\S*|erfolgreich\S*)`;
const MORE_DE = String.raw`(mehr\b|größer\S*|höher\S*|wächst|wachsen|steigt|steigen|nimmt (\S+ )?zu|vervielfach\S+|mal so viele|tausend\S*|milliarden\S*)`;
const SHARE_DE = new RegExp(`${MORE_DE}.{0,70}${ENOUGH_DE}|${ENOUGH_DE}.{0,60}${MORE_DE}`);

// Idea 3: same start, same end: products and ΔH do not change. Negations inside these alternatives are written out
// literally, so the matcher accepts them.
const DH_EN = String.raw`(δh|delta h|\w*enthalpy|products?|energy (that is )?(given out|released)|released energy|heat (given out|released)|energy change|overall energy|energy difference|amount of (heat|energy)|(start|end|final|initial|starting) (levels?|states?|points?))`;
const KEEP_EN = String.raw`(the same|unchanged|does not change|do not change|doesn't change|don't change|not changed|not affected|isn't affected|aren't affected|stays?\b|remains?\b|identical|no different)`;
const SAME_EN = any(
  String.raw`${DH_EN} .{0,50}${KEEP_EN}`,
  String.raw`(same|identical|unchanged) (\w+ ){0,2}${DH_EN}`,
  String.raw`(does not change|doesn't change|cannot change|can't change|does not alter|doesn't alter|does not affect|doesn't affect|no effect on|leaves) (the |its )?(\w+ ){0,2}${DH_EN}`,
  String.raw`\b(start|beginning|end)s? (\w+ ){0,2}(stay|stays|remain|remains|is|are) (\w+ ){0,2}(the same|unchanged|where)`,
  String.raw`same (start|beginning|end)\b`);
const DH_DE = String.raw`(δh|delta h|\S*enthalpie|produkte?n?|(abgegebene|freigesetzte|frei werdende) (energie|wärme)|energieumsatz|energiedifferenz|energiebilanz|wärmemenge|energiemenge|(anfangs|end)(zustand|niveau|punkt)\S*|niveaus|anfang|ende|edukte)`;
const KEEP_DE = String.raw`(gleich|dieselbe\S*|unverändert|(ändert|ändern|verändert|verändern) sich nicht|nicht verändert|nicht geändert|bleib\S*|nicht beeinflusst|unberührt|identisch)`;
const SAME_DE = any(
  String.raw`${DH_DE} .{0,50}${KEEP_DE}`,
  String.raw`(gleiche[nrs]?|dieselben?|dasselbe|unveränderte[nrs]?) (\S+ ){0,2}${DH_DE}`,
  String.raw`(ändert|verändert|beeinflusst) (\S+ ){0,4}${DH_DE} nicht`,
  String.raw`(ändert|verändert) nichts an (\S+ ){0,2}${DH_DE}`,
  String.raw`keinen einfluss auf (\S+ ){0,2}${DH_DE}`);

// Idea 4: the catalyst takes part but is formed again: it is not used up.
const NOTUSED_EN = any(
  String.raw`not used up|isn't used up|aren't used up|never used up|not get used up|doesn't get used up|not consumed|isn't consumed|aren't consumed|not being used up`,
  String.raw`regenerat\w+|re-?formed|formed again|made again|recovered|gets? (it|them) back|given back|released again|set free again`,
  String.raw`again and again|over and over|time after time|can be (re-?)?used again|reus\w+|re-used`,
  String.raw`${CAT_EN} .{0,50}(unchanged|as it (was|went in)|still (all )?there|all still there|is left|same (amount|mass|weight|number))`,
  String.raw`(comes?|emerges?) out (\w+ ){0,3}(unchanged|as it went in|the same)`,
  String.raw`(same|all) (amount |mass |weight )?(of )?(the )?${CAT_EN} (\w+ ){0,3}(left|afterwards|at the end|remains?|as before)`);
const NOTUSED_DE = any(
  String.raw`nicht verbraucht|nicht selbst verbraucht|nicht aufgebraucht|verbraucht sich nicht|unverbraucht|ohne (\S+ ){0,2}verbraucht zu werden|ohne sich zu verbrauchen`,
  String.raw`zurückgebildet|zurückgewonnen|bildet sich zurück|wieder gebildet|wieder frei|wieder freigesetzt|regenerier\S*|neu gebildet`,
  String.raw`immer wieder|wiederverwend\S*|wieder verwend\S*|erneut (verwend|benutz|einsetz)\S*|mehrfach (verwend|benutz|einsetz)\S*`,
  String.raw`${CAT_DE} .{0,50}(unverändert|noch (vollständig |ganz |komplett )?da|bleibt erhalten|bleibt übrig|gleiche (menge|masse)|dieselbe (menge|masse))`,
  String.raw`(geht|kommt|liegt) (\S+ ){0,3}unverändert`,
  String.raw`unverändert (wieder )?(vor|heraus|hervor|zurück)`);

// Idea 5: enzymes are the catalysts of living things. The bare word "enzyme" does not pass.
const ENZ_EN = any(
  String.raw`enzym\w* (\w+ ){0,7}(catalys\w*|biocatalys\w*)`,
  String.raw`catalys\w* (\w+ ){0,7}enzym\w*`,
  String.raw`biological catalys\w*|biocatalys\w*|nature's catalys\w*`,
  String.raw`catalys\w* (\w+ ){0,3}(living|life|cells?|body|bodies|organisms?|nature)`,
  String.raw`enzym\w* (\w+ ){0,5}(lower\w*|reduc\w+) (\w+ ){0,3}${EA_EN}`);
const ENZ_DE = any(
  String.raw`enzym\S* (\S+ ){0,7}(katalysator\S*|biokatalysator\S*|katalysier\S*)`,
  String.raw`katalysator\S* (\S+ ){0,7}enzym\S*`,
  String.raw`biokatalysator\S*|biologische\S* katalysator\S*`,
  String.raw`katalysator\S* (\S+ ){0,3}(lebewesen|leben|lebens|lebender|zelle\S*|körper\S*|organism\S*|natur)`,
  String.raw`enzym\S* (\S+ ){0,5}(senk|setz|verringer)\S* (\S+ ){0,3}${EA_DE}`);

export const UNIT23: UnitContent = {
  n: 23,
  title: b('Catalysts', 'Katalysatoren'),
  lead: b('A bottle of hydrogen peroxide keeps for months, and a drop of it on a cut foams at once. This unit shows what a catalyst changes in a reaction, and what it leaves alone.',
    'Eine Flasche Wasserstoffperoxid hält monatelang, und ein Tropfen davon schäumt auf einer Wunde sofort. Diese Einheit zeigt, was ein Katalysator an einer Reaktion ändert und was er lässt, wie es ist.'),

  puzzle: {
    title: b('A trace is enough', 'Eine Spur genügt'),
    lead: b('Hydrogen peroxide ({{H2O2}}) slowly breaks down into water and oxygen: 2 {{H2O2}} → 2 {{H2O}} + {{O2}}. In its brown bottle the weak solution from the pharmacy keeps for months. Put a drop on a small cut and it foams at once: the foam is oxygen, and what sets it off is catalase, a substance in your blood.',
      'Wasserstoffperoxid ({{H2O2}}) zerfällt langsam in Wasser und Sauerstoff: 2 {{H2O2}} → 2 {{H2O}} + {{O2}}. In der braunen Flasche hält die verdünnte Lösung aus der Apotheke monatelang. Gibt man einen Tropfen auf eine kleine Wunde, schäumt er sofort: Der Schaum ist Sauerstoff, und der Auslöser ist Katalase, ein Stoff in deinem Blut.'),
    data: {
      caption: b('Hydrogen peroxide at 25 °C, alone and with a small amount of three different substances. The barrier is the activation energy (unit 21). The last column is the share of collisions that bring at least that much energy, calculated as in unit 22 (a model). For catalase the usual textbook figure is given; school measurements find 15 to 23 kJ/mol.',
        'Wasserstoffperoxid bei 25 °C, allein und mit einer kleinen Menge von drei verschiedenen Stoffen. Die Barriere ist die Aktivierungsenergie (Einheit 21). Die letzte Spalte ist der Anteil der Stöße, die mindestens so viel Energie mitbringen, berechnet wie in Einheit 22 (ein Modell). Für Katalase steht hier der übliche Lehrbuchwert; Schulmessungen ergeben 15 bis 23 kJ/mol.'),
      head: [b('Added', 'Zugegeben'), b('Temperature', 'Temperatur'), b('Barrier', 'Barriere'), b('Collisions with enough energy', 'Stöße mit genug Energie')],
      rows: [
        { cells: [b('nothing', 'nichts'), '25 °C', '75 kJ/mol', b('1 in 14 trillion', '1 von 14 Billionen')] },
        { cells: [b('a few iodide ions', 'einige Iodid-Ionen'), '25 °C', '56 kJ/mol', b('1 in 6.5 billion', '1 von 6,5 Milliarden')] },
        { cells: [b('a piece of platinum', 'ein Stück Platin'), '25 °C', '49 kJ/mol', b('1 in 380 million', '1 von 380 Millionen')] },
        { cells: [b('a trace of catalase', 'eine Spur Katalase'), '25 °C', b('about 8 kJ/mol', 'etwa 8 kJ/mol'), b('1 in 25', '1 von 25')], mystery: true },
      ],
    },
    clash: b('Nothing was heated: it is 25 °C in every row. Nothing was added in quantity: a trace is enough. Unit 22 showed that the barrier belongs to the reaction and that warming does not move it. Yet here it is different in every row. What does the added substance, the [[catalyst]], do?',
      'Nichts wurde erwärmt: In allen vier Fällen sind es 25 °C. Nichts wurde in größerer Menge zugegeben: Eine Spur genügt. Einheit 22 hat gezeigt, dass die Barriere zur Reaktion gehört und sich durch Erwärmen nicht verschiebt. Trotzdem ist sie hier in jedem Fall anders. Was macht der zugegebene Stoff, der [[catalyst]]?'),
    question: {
      id: 'u23-puzzle', unit: 23, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'predict',
      concepts: ['u23.lower', 'u23.fraction'], targets: ['catalyst-adds-energy', 'catalyst-used-up', 'catalyst-changes-dh'],
      prompt: b('Your best guess:', 'Deine beste Vermutung:'),
      options: [
        { text: b('It hands the peroxide molecules extra energy, enough for the 75 kJ/mol', 'Er gibt den Peroxid-Molekülen zusätzliche Energie, genug für die 75 kJ/mol'), mis: 'catalyst-adds-energy' },
        { text: b('It reacts with the peroxide and is used up, like any starting substance', 'Er reagiert mit dem Peroxid und wird verbraucht wie jeder Ausgangsstoff'), mis: 'catalyst-used-up' },
        { text: b('It opens another route from the same start to the same end, over a lower hump', 'Er eröffnet einen anderen Weg vom selben Anfang zum selben Ende, über einen niedrigeren Berg'), correct: true },
        { text: b('It makes the reaction give out more energy, and that drives it faster', 'Er sorgt dafür, dass die Reaktion mehr Energie abgibt, und das treibt sie schneller an'), mis: 'catalyst-changes-dh' },
      ],
      explain: b('It opens another route over a lower hump. The peroxide molecules have exactly the energies they had before, because the temperature is the same. The old route over 75 kJ/mol is still there. But with the catalyst the molecules can react in different steps with a lower barrier, and far more collisions get over a lower barrier. The catalyst takes part in these steps and comes out of them unchanged, so a trace is enough. The energy given out is the same on every route: 196 kJ for 2 mol of peroxide. The four pictures below take this one step at a time.',
        'Er eröffnet einen anderen Weg über einen niedrigeren Berg. Die Peroxid-Moleküle haben genau die Energien, die sie vorher hatten, denn die Temperatur ist dieselbe. Der alte Weg über 75 kJ/mol ist weiter da. Mit dem Katalysator können die Moleküle aber in anderen Schritten reagieren, deren Barriere niedriger ist, und über eine niedrigere Barriere kommen viel mehr Stöße. Der Katalysator ist an diesen Schritten beteiligt und geht unverändert aus ihnen hervor, deshalb genügt eine Spur. Die abgegebene Energie ist auf jedem Weg dieselbe: 196 kJ für 2 mol Peroxid. Die vier Bilder unten gehen das Schritt für Schritt durch.'),
    } as ChoiceItem,
    after: b('Next: add a catalyst in the Reaction Box and watch what changes in the reaction profile, and what does not.',
      'Als Nächstes: Gib in der Reaktionsbox einen Katalysator dazu und sieh nach, was sich im Energiediagramm ändert und was nicht.'),
  },

  idea: {
    title: b('A lower pass', 'Ein niedrigerer Pass'),
    steps: [
      { pic: 'u23-pass', text: b('Picture a mountain ridge between two valleys. The only way across leads over the summit, and only the few fittest walkers manage it. Then a road is opened over a pass far below the summit. The walkers are exactly as fit as before, yet now far more of them get across. A catalyst does this for a reaction: it does not push the molecules harder, it opens a lower way.',
        'Stell dir einen Bergkamm zwischen zwei Tälern vor. Der einzige Weg hinüber führt über den Gipfel, und nur die wenigen fittesten Wanderer schaffen ihn. Dann wird eine Straße über einen Pass weit unterhalb des Gipfels eröffnet. Die Wanderer sind genauso fit wie vorher, und trotzdem kommen jetzt viel mehr hinüber. Das macht ein Katalysator für eine Reaktion: Er schiebt die Moleküle nicht stärker an, er eröffnet einen niedrigeren Weg.') },
      { pic: 'u23-same', text: b('In the reaction profile of unit 21 the new route is a second, lower hump. It starts at the same starting substances and ends at the same products. So the difference in height between start and end, ΔH, is the same as well: 2 mol of hydrogen peroxide give out 196 kJ, with or without a catalyst. A catalyst changes how fast the energy comes, not how much.',
        'Im Energiediagramm aus Einheit 21 ist der neue Weg ein zweiter, niedrigerer Berg. Er beginnt bei denselben Edukten (Ausgangsstoffen) und endet bei denselben Produkten. Also ist auch der Höhenunterschied zwischen Anfang und Ende, ΔH, derselbe: 2 mol Wasserstoffperoxid geben 196 kJ ab, mit oder ohne Katalysator. Ein Katalysator ändert, wie schnell die Energie kommt, nicht wie viel.') },
      { pic: 'u23-share', text: b('Why does a lower hump matter so much? At one temperature only the hardest collisions get over the barrier (unit 22), and with every step the barrier lies higher, such collisions become many times rarer. Without a catalyst, 1 collision in 14 trillion has the 75 kJ/mol. With iodide ions the barrier is 56 kJ/mol, and about 2000 times as many collisions have enough. With catalase it is about 1 collision in 25.',
        'Warum macht ein niedrigerer Berg so viel aus? Bei einer Temperatur kommen nur die heftigsten Stöße über die Barriere (Einheit 22), und mit jedem Stück, das die Barriere höher liegt, werden solche Stöße um ein Vielfaches seltener. Ohne Katalysator hat 1 von 14 Billionen Stößen die 75 kJ/mol. Mit Iodid-Ionen beträgt die Barriere 56 kJ/mol, und etwa 2000-mal so viele Stöße haben genug. Mit Katalase ist es etwa 1 von 25 Stößen.') },
      { pic: 'u23-cycle', text: b('The catalyst does take part. It holds a peroxide molecule for a moment, and in that contact the old bonds come apart more easily. Then water and oxygen come away, and the catalyst is as it was, free for the next molecule. That is why a trace is enough. Living cells build their own catalysts, the enzymes: catalase is one of them, and each kind fits just one kind of reaction.',
        'Der Katalysator macht bei der Reaktion mit. Er hält ein Peroxid-Molekül einen Moment lang fest, und dabei lösen sich die alten Bindungen leichter. Dann lösen sich Wasser und Sauerstoff ab, und der Katalysator ist wie vorher, frei für das nächste Molekül. Deshalb genügt eine Spur. Lebende Zellen bilden ihre eigenen Katalysatoren, die Enzyme: Katalase ist eines davon, und jede Sorte passt zu genau einer Art von Reaktion.') },
    ],
    close: b('A substance that opens a lower route for a reaction and comes out of it unchanged is called a catalyst. The catalysts of living things are called enzymes.',
      'Ein Stoff, der einer Reaktion einen niedrigeren Weg eröffnet und unverändert daraus hervorgeht, heißt Katalysator. Die Katalysatoren der Lebewesen heißen Enzyme.'),
  },

  explore: {
    guided: true,
    title: b('The Reaction Box', 'Die Reaktionsbox'),
    intro: b('The box holds hydrogen peroxide molecules: when two of them collide hard enough, they become two water molecules and one oxygen molecule, and a flash marks the spot. With the catalyst chips you add iodide ions, platinum or catalase; a few catalyst particles then appear in the box. The reaction profile under the box shows the hump and the levels of start and end in kJ/mol. The box is a model: 20 particles stand for some 10²² molecules, a gas stands in for a solution in water, the reaction happens in a single collision where the real route has several steps, and the barrier in the box is scaled down so that you can see reactions at all. The panels give the real numbers.',
      'In der Box sind Wasserstoffperoxid-Moleküle: Stoßen zwei von ihnen heftig genug zusammen, werden daraus zwei Wassermoleküle und ein Sauerstoffmolekül, und ein Blitz markiert die Stelle. Mit den Katalysator-Knöpfen gibst du Iodid-Ionen, Platin oder Katalase dazu; dann erscheinen einige Katalysator-Teilchen in der Box. Das Energiediagramm unter der Box zeigt den Berg und die Niveaus von Anfang und Ende in kJ/mol. Die Box ist ein Modell: 20 Teilchen stehen für rund 10²² Moleküle, ein Gas steht für eine Lösung in Wasser, die Reaktion geschieht in einem einzigen Stoß, wo der echte Weg mehrere Schritte hat, und die Barriere in der Box ist verkleinert, damit du überhaupt Reaktionen siehst. Die Diagramme zeigen die echten Zahlen.'),
    tasks: [
      { id: 'plain', key: true, text: b('Start without a catalyst. Let the box run until the counter shows 50 collisions between {{H2O2}} molecules: how many of them were successful?',
        'Beginne ohne Katalysator. Lass die Box laufen, bis der Zähler 50 Stöße zwischen {{H2O2}}-Molekülen zeigt: Wie viele davon waren wirksam?') },
      { id: 'iodide', key: true, text: b('Add iodide ions with the catalyst chips and look at the reaction profile. What is new, and what has stayed where it was?',
        'Gib mit den Katalysator-Knöpfen Iodid-Ionen dazu und sieh dir das Energiediagramm an. Was ist neu, und was ist geblieben, wo es war?') },
      { id: 'catalase', key: true, text: b('Switch to catalase and let the box run until it reports that half of the {{H2O2}} is gone. How long did it take?',
        'Wechsle zu Katalase und lass die Box laufen, bis sie meldet, dass die Hälfte des {{H2O2}} verbraucht ist. Wie lange hat es gedauert?') },
      { id: 'same', key: true, text: b('Look at the reaction profile once without a catalyst and once with one. Compare at what height the products lie.',
        'Sieh dir das Energiediagramm einmal ohne und einmal mit Katalysator an. Vergleiche, auf welcher Höhe die Produkte liegen.') },
      { id: 'numbers', text: b('With a catalyst on, open the panel with the collision energies. Where does the barrier line stand now, how big is the share beyond it, and where is the orange dot on the scale?',
        'Öffne mit eingeschaltetem Katalysator das Feld mit den Stoßenergien. Wo steht die Linie der Barriere jetzt, wie groß ist der Anteil dahinter, und wo liegt der orange Punkt auf der Skala?') },
      { id: 'heat', challenge: true, text: b('Switch the catalyst off. Using heat alone, find a temperature at which about as many collisions have enough energy as with iodide at 25 °C (1 in 6.5 billion).',
        'Schalte den Katalysator aus. Finde allein durch Erwärmen eine Temperatur, bei der etwa so viele Stöße genug Energie haben wie mit Iodid bei 25 °C (1 von 6,5 Milliarden).') },
    ],
    notes: {
      plain: b('Of 50 collisions, none or perhaps one led to a reaction: the rest were plain bounces. And the box is being generous, because its barrier is scaled down. With the real barrier of 75 kJ/mol only 1 collision in 14 trillion has enough energy at 25 °C. That is why the bottle keeps for months.',
        'Von 50 Stößen hat keiner oder vielleicht einer zu einer Reaktion geführt: Der Rest waren bloße Abpraller. Dabei ist die Box noch großzügig, denn ihre Barriere ist verkleinert. Mit der echten Barriere von 75 kJ/mol hat bei 25 °C nur 1 von 14 Billionen Stößen genug Energie. Deshalb hält die Flasche monatelang.'),
      iodide: b('A second, lower hump has appeared in the profile: 56 kJ/mol with iodide, beside the 75 kJ/mol without. The levels of start and end have not moved. In the box the flashes come more often, although it is still 25 °C. The iodide ions have opened another route for the reaction. The old route is still there; it is just used far less.',
        'Im Diagramm ist ein zweiter, niedrigerer Berg erschienen: 56 kJ/mol mit Iodid, neben den 75 kJ/mol ohne. Die Niveaus von Anfang und Ende haben sich nicht bewegt. In der Box blitzt es häufiger, obwohl es weiter 25 °C sind. Die Iodid-Ionen haben der Reaktion einen anderen Weg eröffnet. Der alte Weg ist noch da; er wird nur viel seltener genommen.'),
      catalase: b('In the box, half of the hydrogen peroxide was gone after about 3 seconds. Without a catalyst the same box needs about 4 minutes. The box barrier is scaled down so that reactions are visible, so these times hold for the box only. The real shares are those of the table: with catalase the hump is only about 8 kJ/mol high (the usual textbook figure), and about 1 collision in 25 gets over that, against 1 in 14 trillion without a catalyst. That is a speed-up of hundreds of billions of times, not 80. This is the foaming on a cut: blood contains catalase.',
        'In der Box war die Hälfte des Wasserstoffperoxids nach etwa 3 Sekunden verbraucht. Ohne Katalysator braucht dieselbe Box etwa 4 Minuten. Die Barriere der Box ist verkleinert, damit man Reaktionen sieht, die Zeiten gelten also nur für die Box. Die echten Anteile stehen in der Tabelle: Mit Katalase ist der Berg nur etwa 8 kJ/mol hoch (der übliche Lehrbuchwert), und darüber kommt etwa 1 von 25 Stößen, gegenüber 1 von 14 Billionen ohne Katalysator. Das ist eine Beschleunigung um mehr als das Hundertmilliardenfache, nicht um das 80-Fache. So entsteht das Schäumen auf einer Wunde: Blut enthält Katalase.'),
      same: b('With and without a catalyst the products lie at the same level: 196 kJ/mol below the start. Only the hump in between differs. The energy a reaction gives out depends on where it starts and where it ends, not on the way between the two (unit 18). The profile is drawn for the equation as written, so the 196 kJ belong to 2 mol of hydrogen peroxide.',
        'Mit und ohne Katalysator liegen die Produkte auf demselben Niveau: 196 kJ/mol unter dem Anfang. Nur der Berg dazwischen ist verschieden. Wie viel Energie eine Reaktion abgibt, hängt davon ab, wo sie beginnt und wo sie endet, nicht vom Weg dazwischen (Einheit 18). Das Diagramm gilt für die Gleichung, wie sie dasteht: Die 196 kJ gehören also zu 2 mol Wasserstoffperoxid.'),
      numbers: b('The curve is where it was: the temperature is the same, so the collisions are spread exactly as before. What has moved is the barrier line. It now stands further left, where the curve is higher. With iodide, 1 collision in 6.5 billion lies beyond it instead of 1 in 14 trillion: about 2000 times as many, and the orange dot moves along the scale accordingly. Heating moved the curve (unit 22); a catalyst moves the line.',
        'Die Kurve ist, wo sie war: Die Temperatur ist dieselbe, also sind die Stöße genau wie vorher verteilt. Verschoben hat sich die Linie der Barriere. Sie steht jetzt weiter links, wo die Kurve höher ist. Mit Iodid liegt 1 von 6,5 Milliarden Stößen dahinter statt 1 von 14 Billionen: etwa 2000-mal so viele, und der orange Punkt wandert entsprechend auf der Skala. Erwärmen hat die Kurve verschoben (Einheit 22); ein Katalysator verschiebt die Linie.'),
      heat: b('At about 126 °C the reaction without a catalyst has the share that iodide gives at 25 °C. So there are two ways to make a reaction faster. Heating leaves the barrier alone and gives more collisions the energy to get over it. A catalyst leaves the collisions alone and offers a lower barrier. A living body cannot heat itself to 126 °C: it has to take the second way.',
        'Bei etwa 126 °C hat die Reaktion ohne Katalysator den Anteil, den Iodid bei 25 °C liefert. Es gibt also zwei Wege, eine Reaktion schneller zu machen. Erwärmen lässt die Barriere, wie sie ist, und gibt mehr Stößen die Energie, darüberzukommen. Ein Katalysator lässt die Stöße, wie sie sind, und bietet eine niedrigere Barriere an. Ein lebender Körper kann sich nicht auf 126 °C erhitzen: Ihm bleibt nur der zweite Weg.'),
    },
    check: {
      id: 'u23-check', unit: 23, kind: 'rank', format: 'rank', evidence: 'predict', concepts: ['u23.fraction', 'u23.lower'],
      prompt: b('Hydrogen peroxide at 25 °C in the Reaction Box. Rank the four cases by the time the box needs until half of the peroxide is gone, shortest time first.',
        'Wasserstoffperoxid bei 25 °C in der Reaktionsbox. Ordne die vier Fälle nach der Zeit, die die Box braucht, bis die Hälfte des Peroxids verbraucht ist, die kürzeste Zeit zuerst.'),
      order: [b('with catalase', 'mit Katalase'), b('on platinum', 'an Platin'), b('with iodide ions', 'mit Iodid-Ionen'), b('without a catalyst', 'ohne Katalysator')],
      explain: b('The shortest time belongs to the largest share of collisions with enough energy: about 1 in 25 with catalase, then 1 in 380 million on platinum, 1 in 6.5 billion with iodide and 1 in 14 trillion without. The temperature is the same every time, so the collisions are the same. The lower the hump of the route, the more of them get over it and the sooner half of the peroxide is gone.',
        'Die kürzeste Zeit gehört zum größten Anteil der Stöße mit genug Energie: etwa 1 von 25 mit Katalase, dann 1 von 380 Millionen an Platin, 1 von 6,5 Milliarden mit Iodid und 1 von 14 Billionen ohne. Die Temperatur ist jedes Mal dieselbe, also sind es dieselben Stöße. Je niedriger der Berg auf dem Weg, desto mehr von ihnen kommen darüber und desto früher ist die Hälfte des Peroxids verbraucht.'),
    } as RankItem,
  },

  predictions: [
    {
      item: {
        id: 'u23-left', unit: 23, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'transfer',
        concepts: ['u23.not-consumed'], targets: ['catalyst-used-up'],
        prompt: b('A litre of solution holds 0.010 mol of iodide ions. Then 1.00 mol of hydrogen peroxide is added, and all of it breaks down. The route has two steps: (1) {{H2O2}} + {{I-}} → {{H2O}} + {{IO-}}, then (2) {{IO-}} + {{H2O2}} → {{H2O}} + {{O2}} + {{I-}}. How much iodide is in the litre when the foaming has stopped?',
          'Ein Liter Lösung enthält 0,010 mol Iodid-Ionen. Dann wird 1,00 mol Wasserstoffperoxid zugegeben, und alles davon zerfällt. Der Weg hat zwei Schritte: (1) {{H2O2}} + {{I-}} → {{H2O}} + {{IO-}}, danach (2) {{IO-}} + {{H2O2}} → {{H2O}} + {{O2}} + {{I-}}. Wie viel Iodid ist im Liter, wenn das Schäumen aufgehört hat?'),
        options: [
          { text: b('None: step 1 takes one iodide ion for every peroxide molecule, and there is far more peroxide', 'Keins: Schritt 1 verbraucht für jedes Peroxid-Molekül ein Iodid-Ion, und es gibt viel mehr Peroxid'), mis: 'catalyst-used-up' },
          { text: b('Less than 0.010 mol: part of the iodide ends up in the water and the oxygen', 'Weniger als 0,010 mol: Ein Teil des Iodids steckt jetzt im Wasser und im Sauerstoff'), mis: 'catalyst-used-up' },
          { text: b('More than 0.010 mol: step 2 makes iodide, and step 1 takes none away', 'Mehr als 0,010 mol: Schritt 2 bildet Iodid, und Schritt 1 nimmt keins weg') },
          { text: b('0.010 mol: every ion taken in step 1 is formed again in step 2', '0,010 mol: Jedes Ion, das Schritt 1 verbraucht, wird in Schritt 2 zurückgebildet'), correct: true },
        ],
        explain: b('0.010 mol. Count one ion through both steps: step 1 takes it, step 2 gives it back, and it is free for the next peroxide molecule. Water and oxygen contain no iodine, so no iodide can have gone into them. Added up, the two steps give 2 {{H2O2}} → 2 {{H2O}} + {{O2}}, with no iodine in it.',
          '0,010 mol. Verfolge ein Ion durch beide Schritte: Schritt 1 verbraucht es, Schritt 2 bildet es zurück, und es ist frei für das nächste Peroxid-Molekül. Wasser und Sauerstoff enthalten kein Iod, also kann kein Iodid darin stecken. Zusammengezählt ergeben die beiden Schritte 2 {{H2O2}} → 2 {{H2O}} + {{O2}}, ohne Iod darin.'),
      } as ChoiceItem,
      show: { engine: 'react', reaction: 'h2o2', temp: 25, amount: 20, catalyst: 'iodide', panel: 'counts' },
      revealText: b('The box runs the reaction with iodide and shows the amounts over time. The {{H2O2}} curve falls, the curves of water and oxygen rise. Now count the iodide ions in the box: there are as many at the end as at the start. The same ions could break down a second portion of peroxide, and a third.',
        'Die Box lässt die Reaktion mit Iodid ablaufen und zeigt die Mengen im Zeitverlauf. Die {{H2O2}}-Kurve fällt, die Kurven von Wasser und Sauerstoff steigen. Zähl jetzt die Iodid-Ionen in der Box: Am Ende sind es so viele wie am Anfang. Dieselben Ionen könnten noch eine zweite Portion Peroxid zersetzen und eine dritte.'),
      extra: {
        title: b('Where could the iodide have gone?', 'Wohin hätte das Iodid gehen können?'),
        steps: [
          b('Write down what goes in and what comes out: 2 {{H2O2}} → 2 {{H2O}} + {{O2}}. Iodide stands on neither side.', 'Schreib auf, was hineingeht und was herauskommt: 2 {{H2O2}} → 2 {{H2O}} + {{O2}}. Iodid steht auf keiner Seite.'),
          b('Every atom in the products comes from the peroxide: hydrogen and oxygen. There is no product that an iodine atom could end up in.', 'Jedes Atom in den Produkten stammt aus dem Peroxid: Wasserstoff und Sauerstoff. Es gibt kein Produkt, in dem ein Iod-Atom landen könnte.'),
          b('Follow one iodide ion: step 1 turns it into {{IO-}}, step 2 turns {{IO-}} back into {{I-}}. It is free again.', 'Verfolge ein Iodid-Ion: Schritt 1 macht daraus {{IO-}}, Schritt 2 macht aus {{IO-}} wieder {{I-}}. Es ist wieder frei.'),
          b('So the litre holds 0.010 mol of iodide before and after, however much peroxide it has broken down.', 'Also enthält der Liter vorher und nachher 0,010 mol Iodid, egal wie viel Peroxid er zersetzt hat.'),
        ],
      },
    },
    {
      item: {
        id: 'u23-converter', unit: 23, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'transfer',
        concepts: ['u23.same-dh', 'u23.lower'], targets: ['catalyst-changes-dh', 'catalyst-adds-energy', 'catalyst-used-up'],
        prompt: b('Car exhaust contains poisonous carbon monoxide (CO). It can burn to carbon dioxide, 2 CO + {{O2}} → 2 {{CO2}}, and burning 1 mol of CO gives out 283 kJ. In the exhaust pipe this happens far too slowly. In the catalytic converter the gas is led over platinum and palladium, and the converter becomes very hot, hotter than the exhaust entering it. The metals are not used up. Where does the extra heat come from?',
          'Autoabgas enthält giftiges Kohlenstoffmonoxid (CO). Es kann zu Kohlenstoffdioxid verbrennen, 2 CO + {{O2}} → 2 {{CO2}}, und beim Verbrennen von 1 mol CO werden 283 kJ frei. Im Auspuffrohr geschieht das viel zu langsam. Im Abgaskatalysator wird das Gas über Platin und Palladium geleitet, und der Katalysator wird sehr heiß, heißer als das Abgas, das hineinströmt. Die Metalle werden nicht verbraucht. Woher kommt die zusätzliche Wärme?'),
        options: [
          { text: b('From the metals: they hand over energy of their own', 'Von den Metallen: Sie geben eigene Energie ab'), mis: 'catalyst-adds-energy' },
          { text: b('From the burning itself: the same 283 kJ per mol, now set free quickly in a small space', 'Vom Verbrennen selbst: dieselben 283 kJ pro mol, jetzt schnell auf engem Raum frei'), correct: true },
          { text: b('From the lower hump: a route over a lower hump gives out more energy', 'Vom niedrigeren Berg: Ein Weg über einen niedrigeren Berg gibt mehr Energie ab'), mis: 'catalyst-changes-dh' },
          { text: b('From the metals themselves: they wear away slowly and burn', 'Von den Metallen selbst: Sie nutzen sich langsam ab und verbrennen'), mis: 'catalyst-used-up' },
        ],
        explain: b('From the burning itself. Carbon monoxide and oxygen go in, carbon dioxide comes out: start and end are the same as on the slow route, so the energy is the same, 283 kJ per mol of CO. The converter changes only the route in between. That makes the reaction fast, so the heat is set free in a small space within moments, and nothing is added by the metals.',
          'Vom Verbrennen selbst. Kohlenstoffmonoxid und Sauerstoff gehen hinein, Kohlenstoffdioxid kommt heraus: Anfang und Ende sind dieselben wie auf dem langsamen Weg, also ist auch die Energie dieselbe, 283 kJ pro mol CO. Der Abgaskatalysator ändert nur den Weg dazwischen. Dadurch läuft die Reaktion schnell ab, die Wärme wird in kurzer Zeit auf engem Raum frei, und die Metalle fügen nichts hinzu.'),
      } as ChoiceItem,
      show: { engine: 'react', reaction: 'h2o2', temp: 25, amount: 20, catalyst: 'platinum', panel: 'profile' },
      revealText: b('The box cannot burn carbon monoxide, so the profile of hydrogen peroxide on platinum stands in for it: two routes, a high one and a low one, with one start level and one end level. For carbon monoxide the picture has the same shape, with the end 283 kJ/mol below the start on both routes. The heat of the converter is this same heat, set free quickly in a small space, not extra heat from the metals.',
        'Kohlenstoffmonoxid verbrennen kann die Box nicht, deshalb steht das Energiediagramm von Wasserstoffperoxid an Platin stellvertretend da: zwei Wege, ein hoher und ein niedriger, mit einem Anfangsniveau und einem Endniveau. Für Kohlenstoffmonoxid hat das Bild dieselbe Form, und das Ende liegt auf beiden Wegen 283 kJ/mol unter dem Anfang. Die Wärme im Abgaskatalysator ist genau diese Wärme, die schnell und auf engem Raum frei wird, keine zusätzliche Wärme aus den Metallen.'),
      extra: {
        title: b('Start and end decide the energy', 'Anfang und Ende bestimmen die Energie'),
        steps: [
          b('Find the start: CO and {{O2}}. Find the end: {{CO2}}. Neither changes when the metals are there.', 'Such den Anfang: CO und {{O2}}. Such das Ende: {{CO2}}. Beides ändert sich nicht, wenn die Metalle da sind.'),
          b('ΔH is the difference in level between end and start (unit 17). Same levels, same difference: 283 kJ given out per mol of CO.', 'ΔH ist der Niveauunterschied zwischen Ende und Anfang (Einheit 17). Gleiche Niveaus, gleicher Unterschied: 283 kJ werden pro mol CO frei.'),
          b('What the metals change is the hump in between. It is lower, so many more of the molecules that land on the surface react.', 'Die Metalle ändern den Berg dazwischen. Er ist niedriger, also reagieren viel mehr der Moleküle, die auf der Oberfläche landen.'),
          b('Think of the pass: the two valleys lie where they lay. Only the way across has become lower.', 'Denk an den Pass: Die beiden Täler liegen, wo sie lagen. Nur der Weg hinüber ist niedriger geworden.'),
        ],
      },
    },
  ],

  examples: [
    {
      title: b('Catalase in liver and potato', 'Katalase in Leber und Kartoffel'), tag: 'H2O2', show: { engine: 'react', reaction: 'h2o2', temp: 25, amount: 20, catalyst: 'catalase', panel: 'counts' },
      numbers: [{ v: '8 kJ/mol', label: b('barrier with catalase (textbook figure)', 'Barriere mit Katalase (Lehrbuchwert)') }, { v: '4 %', label: b('of the collisions with enough energy (model)', 'der Stöße mit genug Energie (Modell)') }, { v: '37 °C', label: b('body temperature: warm enough for this route', 'Körpertemperatur: warm genug für diesen Weg') }],
      body: b('Hydrogen peroxide forms all the time as a by-product in living cells, and it damages them. So nearly every cell that uses oxygen builds catalase: a large protein with a pocket into which a peroxide molecule just fits. Put a drop of peroxide on raw liver or on a cut potato and it foams with oxygen.',
        'Wasserstoffperoxid entsteht in lebenden Zellen ständig als Nebenprodukt, und es schädigt sie. Deshalb bildet fast jede Zelle, die Sauerstoff nutzt, Katalase: ein großes Protein mit einer Tasche (dem aktiven Zentrum), in die ein Peroxid-Molekül gerade hineinpasst. Gibt man einen Tropfen Peroxid auf rohe Leber oder eine aufgeschnittene Kartoffel, schäumt es: Der Schaum ist Sauerstoff.'),
      soWhat: b('Boil the liver first and nothing foams: heat unfolds the protein, and the pocket is gone (unit 22). And catalase handles peroxide only. Starch is the business of another [[enzyme]], amylase in your saliva: each kind of enzyme fits one kind of molecule.',
        'Kocht man die Leber vorher, schäumt nichts: Hitze lässt das Protein seine Form verlieren (es denaturiert), und die Tasche ist weg (Einheit 22). Außerdem kümmert sich Katalase nur um Peroxid. Für Stärke ist ein anderes [[enzyme]] zuständig, die Amylase im Speichel: Jede Enzymsorte passt zu einer Sorte von Molekülen, wie ein Schlüssel ins Schloss (Schlüssel-Schloss-Prinzip).'),
    },
    {
      title: b('The catalytic converter of a car', 'Der Abgaskatalysator im Auto'), tag: 'Pt', show: { engine: 'react', reaction: 'h2o2', temp: 25, amount: 20, catalyst: 'platinum', panel: 'profile' },
      numbers: [{ v: '3', label: b('precious metals: platinum, palladium, rhodium', 'Edelmetalle: Platin, Palladium, Rhodium') }, { v: '283 kJ', label: b('per mol of CO, with or without the metals', 'pro mol CO frei, mit oder ohne die Metalle') }, { v: '0 g', label: b('of the metals used up by the reactions', 'der Metalle verbraucht durch die Reaktionen') }],
      body: b('The exhaust flows through a ceramic honeycomb that carries a very thin layer of the metals. Carbon monoxide, unburnt fuel and nitrogen oxides attach to the metal surface (adsorption), where their bonds are loosened. They leave as carbon dioxide, water and nitrogen, and the surface is free again. The box shows platinum with hydrogen peroxide instead: the principle is the same.',
        'Das Abgas strömt durch eine Keramikwabe, die eine hauchdünne Schicht der Metalle trägt. Kohlenstoffmonoxid, unverbrannter Kraftstoff und Stickoxide lagern sich an die Metalloberfläche an (Adsorption), wo ihre Bindungen gelockert werden. Sie lösen sich als Kohlenstoffdioxid, Wasser und Stickstoff wieder ab, und die Oberfläche ist wieder frei. Die Box zeigt stattdessen Platin mit Wasserstoffperoxid: Das Prinzip ist dasselbe.'),
      soWhat: b('The metals are not used up, but they can be poisoned: lead sticks to the surface for good and blocks it, one reason why petrol is sold unleaded. And the converter works only when it is hot, so the first minutes after a cold start are the dirtiest.',
        'Die Metalle werden nicht verbraucht, aber sie können vergiftet werden: Blei bleibt dauerhaft auf der Oberfläche haften und blockiert sie, ein Grund dafür, dass Benzin bleifrei verkauft wird. Außerdem arbeitet der Katalysator nur, wenn er heiß ist, deshalb sind die ersten Minuten nach einem Kaltstart die schmutzigsten.'),
    },
    {
      title: b('Where “lowers the barrier” is too simple', 'Wo „senkt die Barriere“ zu einfach ist'), tag: 'I⁻', show: { engine: 'react', reaction: 'h2o2', temp: 25, amount: 20, catalyst: 'iodide', panel: 'profile' },
      numbers: [{ v: '2', label: b('steps on the route with iodide', 'Schritte auf dem Weg mit Iodid') }, { v: '56 kJ/mol', label: b('barrier of the slower of the two steps', 'Barriere des langsameren der beiden Schritte') }, { v: '75 kJ/mol', label: b('barrier of the old route, still there', 'Barriere des alten Wegs, weiter vorhanden') }],
      body: b('A catalyst does not shave the top off the old hump: it makes a different route possible, with different steps. With iodide the first step is {{H2O2}} + {{I-}} → {{H2O}} + {{IO-}}, and the second is {{IO-}} + {{H2O2}} → {{H2O}} + {{O2}} + {{I-}}. Added up, that is 2 {{H2O2}} → 2 {{H2O}} + {{O2}}: the iodide ion is used up in the first step and formed again in the second.',
        'Ein Katalysator trägt nicht die Spitze des alten Bergs ab: Er macht einen anderen Weg möglich, mit anderen Schritten. Mit Iodid lautet der erste Schritt {{H2O2}} + {{I-}} → {{H2O}} + {{IO-}} und der zweite {{IO-}} + {{H2O2}} → {{H2O}} + {{O2}} + {{I-}}. Zusammengezählt ergibt das 2 {{H2O2}} → 2 {{H2O}} + {{O2}}: Das Iodid-Ion wird im ersten Schritt verbraucht und im zweiten zurückgebildet.'),
      soWhat: b('So the real profile of this route has two humps, one for each step, and the single lower hump in the box is a simplification. The “share of collisions with enough energy” is a model too, most of all for an enzyme, where the reaction happens inside a pocket and not in a free collision.',
        'Das echte Energiediagramm dieses Wegs hat also zwei Berge, einen für jeden Schritt, und der eine niedrigere Berg in der Box ist eine Vereinfachung. Auch der „Anteil der Stöße mit genug Energie“ ist ein Modell, vor allem bei einem Enzym, bei dem die Reaktion in einer Tasche abläuft und nicht bei einem freien Stoß.'),
    },
  ],

  flaw: {
    id: 'u23-flaw', unit: 23, kind: 'flaw', format: 'flaw', evidence: 'transfer', concepts: ['u23.same-dh'], targets: ['catalyst-changes-dh'],
    prompt: b('Where does this reasoning first go wrong?', 'Wo geht diese Überlegung zum ersten Mal schief?'),
    lines: [
      b('Without a catalyst, hydrogen peroxide breaks down over a barrier of 75 kJ/mol, and 2 mol of it give out 196 kJ.', 'Ohne Katalysator zerfällt Wasserstoffperoxid über eine Barriere von 75 kJ/mol, und 2 mol davon geben 196 kJ ab.'),
      b('With iodide ions the reaction takes a route whose barrier is 56 kJ/mol.', 'Mit Iodid-Ionen nimmt die Reaktion einen Weg, dessen Barriere 56 kJ/mol beträgt.'),
      b('At 25 °C about 2000 times as many collisions have 56 kJ/mol as have 75 kJ/mol, so the reaction runs much faster.', 'Bei 25 °C haben etwa 2000-mal so viele Stöße 56 kJ/mol wie 75 kJ/mol, also läuft die Reaktion viel schneller ab.'),
      b('On this route the molecules have to climb 19 kJ/mol less, so 19 kJ more is left over at the end: the reaction now gives out 215 kJ.', 'Auf diesem Weg müssen die Moleküle 19 kJ/mol weniger hinaufsteigen, also bleiben am Ende 19 kJ mehr übrig: Die Reaktion gibt jetzt 215 kJ ab.'),
      b('So the same amount of peroxide gives out more heat in total with iodide than without.', 'Dieselbe Menge Peroxid gibt also mit Iodid insgesamt mehr Wärme ab als ohne.'),
    ],
    flaw: 3,
    alsoFalse: [4],
    near: [{ step: 2, note: b('Step 3 is fine: 1 collision in 6.5 billion against 1 in 14 trillion is about 2000 times as many. Look at what the next step does with the 19 kJ/mol.', 'Schritt 3 passt: 1 von 6,5 Milliarden Stößen gegenüber 1 von 14 Billionen sind etwa 2000-mal so viele. Sieh dir an, was der nächste Schritt mit den 19 kJ/mol macht.') }],
    explain: b('Step 4 is the first wrong step. Steps 1 to 3 are true: the catalysed route has a lower barrier, and far more collisions get over it. But whoever climbs less on the way up also falls less on the way down: the drop from the top of the lower hump to the products is 19 kJ/mol shorter as well. What the reaction gives out is the difference between start and end, and both are where they were: 196 kJ. Step 5 only follows from step 4. The solution does get warmer with iodide, but only because the same heat arrives in minutes and not over months and has no time to escape.',
      'Schritt 4 ist der erste falsche Schritt. Die Schritte 1 bis 3 stimmen: Der Weg mit Katalysator hat eine niedrigere Barriere, und viel mehr Stöße kommen darüber. Wer aber beim Aufstieg weniger steigt, fällt beim Abstieg auch weniger tief: Das Gefälle von der Spitze des niedrigeren Bergs zu den Produkten ist ebenfalls 19 kJ/mol kürzer. Die Reaktion gibt den Unterschied zwischen Anfang und Ende ab, und beide liegen, wo sie lagen: 196 kJ. Schritt 5 folgt nur aus Schritt 4. Die Lösung wird mit Iodid zwar wärmer, aber nur, weil dieselbe Wärme in Minuten statt über Monate frei wird und keine Zeit hat zu entweichen.'),
  } as FlawItem,

  deeper: {
    id: 'u23-deeper', unit: 23, kind: 'estimate', format: 'estimate', evidence: 'transfer', concepts: ['u23.both-ways', 'u23.same-dh'],
    prompt: b('The reaction profile of 2 {{H2O2}} → 2 {{H2O}} + {{O2}} with iodide: the top of the hump lies 56 kJ/mol above the start, and the end lies 196 kJ/mol below the start. Now read the profile from right to left, from water and oxygen back to hydrogen peroxide. How high is the climb from the products up to the top of the hump?',
      'Das Energiediagramm von 2 {{H2O2}} → 2 {{H2O}} + {{O2}} mit Iodid: Die Spitze des Bergs liegt 56 kJ/mol über dem Anfang, und das Ende liegt 196 kJ/mol unter dem Anfang. Lies das Diagramm jetzt von rechts nach links, von Wasser und Sauerstoff zurück zu Wasserstoffperoxid. Wie hoch ist der Aufstieg von den Produkten bis zur Spitze des Bergs?'),
    min: 0, max: 300, step: 1, answer: 252, tolerance: 2, suffix: ' kJ/mol',
    near: [
      { value: 271, tol: 2, note: b('That is the way back without a catalyst: 196 up to the start level and 75 more to the old top. With iodide the top lies lower.', 'Das ist der Rückweg ohne Katalysator: 196 hinauf zum Anfangsniveau und 75 weiter zur alten Spitze. Mit Iodid liegt die Spitze tiefer.') },
      { value: 56, tol: 2, note: b('That is the hump seen from the left. Coming from the right you start 196 kJ/mol further down.', 'Das ist der Berg von links gesehen. Von rechts kommend beginnst du 196 kJ/mol weiter unten.') },
      { value: 140, tol: 2, note: b('The end lies below the start and the top above it, so the two distances add up: 196 + 56.', 'Das Ende liegt unter dem Anfang und die Spitze darüber, also addieren sich die beiden Abstände: 196 + 56.') },
      { value: 19, tol: 2, note: b('That is how much lower the top lies with iodide. The question asks for the whole climb from the products to that top.', 'So viel tiefer liegt die Spitze mit Iodid. Gefragt ist der ganze Aufstieg von den Produkten bis zu dieser Spitze.') },
    ],
    explain: b('252 kJ/mol: 196 up from the end to the start level, then 56 more to the top. Without a catalyst the way back is 271 kJ/mol high. So the catalyst lowers the hump by the same 19 kJ/mol in both directions, and it speeds up the way there and the way back by the same factor, about 2000 by the model. A pass is lower from both sides. For hydrogen peroxide the way back stays out of reach all the same: practically no collision brings 252 kJ/mol. For reactions that run noticeably in both directions it matters a great deal: that is the subject of unit 24.',
      '252 kJ/mol: 196 vom Ende hinauf zum Anfangsniveau, dann noch 56 bis zur Spitze. Ohne Katalysator ist der Rückweg 271 kJ/mol hoch. Der Katalysator senkt den Berg also in beiden Richtungen um dieselben 19 kJ/mol und beschleunigt Hin- und Rückweg um denselben Faktor, nach dem Modell etwa 2000. Ein Pass ist von beiden Seiten niedriger. Bei Wasserstoffperoxid bleibt der Rückweg trotzdem unerreichbar: Praktisch kein Stoß bringt 252 kJ/mol mit. Bei Reaktionen, die merklich in beide Richtungen ablaufen, ist das sehr wichtig: Das ist das Thema von Einheit 24.'),
  } as EstimateItem,

  explain: {
    prompt: b('In your own words: how does a catalyst make a reaction faster, and what does it leave unchanged? Take hydrogen peroxide as your example.',
      'In eigenen Worten: Wie macht ein Katalysator eine Reaktion schneller, und was lässt er unverändert? Nimm Wasserstoffperoxid als Beispiel.'),
    ideas: [
      { id: 'lower', concept: 'u23.lower', idea: b('A catalyst opens another route for the reaction, with a lower activation energy', 'Ein Katalysator eröffnet der Reaktion einen anderen Weg mit niedrigerer Aktivierungsenergie'),
        contra: ADDS_ENERGY, en: LOWER_EN, de: LOWER_DE },
      { id: 'share', concept: 'u23.fraction', idea: b('At the same temperature far more collisions have enough energy for the lower barrier', 'Bei gleicher Temperatur haben viel mehr Stöße genug Energie für die niedrigere Barriere'),
        contra: ADDS_ENERGY, en: SHARE_EN, de: SHARE_DE },
      { id: 'same', concept: 'u23.same-dh', idea: b('Start and end stay the same: the products and ΔH do not change', 'Anfang und Ende bleiben gleich: Die Produkte und ΔH ändern sich nicht'),
        contra: CHANGES_DH, en: SAME_EN, de: SAME_DE },
      { id: 'notused', concept: 'u23.not-consumed', idea: b('The catalyst takes part but is formed again: it is not used up', 'Der Katalysator nimmt teil, wird aber zurückgebildet: Er wird nicht verbraucht'),
        contra: USED_UP, en: NOTUSED_EN, de: NOTUSED_DE },
      { id: 'enzymes', concept: 'u23.enzymes', idea: b('Enzymes are the catalysts of living things, each fitted to one reaction', 'Enzyme sind die Katalysatoren der Lebewesen, jedes passend zu einer Reaktion'),
        en: ENZ_EN, de: ENZ_DE },
    ] as Idea[],
    tightened: b('A catalyst opens another route for the reaction, with a lower activation energy. At the same temperature far more collisions have enough energy for the lower barrier, so the reaction runs faster. Start and end stay the same: the products and ΔH do not change. The catalyst takes part in the reaction but is formed again, so it is not used up. Enzymes are the catalysts of living things, each fitted to one reaction.',
      'Ein Katalysator eröffnet der Reaktion einen anderen Weg mit niedrigerer Aktivierungsenergie. Bei gleicher Temperatur haben viel mehr Stöße genug Energie für die niedrigere Barriere, also läuft die Reaktion schneller ab. Anfang und Ende bleiben gleich: Die Produkte und ΔH ändern sich nicht. Der Katalysator nimmt an der Reaktion teil, wird aber zurückgebildet und deshalb nicht verbraucht. Enzyme sind die Katalysatoren der Lebewesen, jedes passend zu einer Reaktion.'),
  },

  terms: ['catalyst', 'enzyme', 'activation-energy', 'reaction-profile', 'reaction-rate'],

  // Checked by the main session on 2026-11-11: OpenStax 12.7 fetched (catalytic converters, enzymes, chlorine and ozone);
  // chemie.de found by search (definition: not used up). chemguide answered with a bot check, so its page was not
  // read again: the lookFor prompts for it rest on memory of the page.
  readings: [
    {
      lang: 'en', kind: 'quick',
      title: b('The effect of catalysts on rates of reaction', 'The effect of catalysts on rates of reaction'), source: 'chemguide',
      url: 'https://www.chemguide.co.uk/physical/basicrates/catalyst.html',
      lookFor: [
        b('How does the page word what a catalyst does to the activation energy, and which wording does it warn against? Compare with the third example of this unit.', ''),
        b('Its energy profile with and without a catalyst: do the levels of start and end differ? Compare with the 196 kJ/mol in the Reaction Box.', ''),
        b('Its curve of particle energies with two activation energies marked: what has the catalyst moved, the curve or the line? Compare with 1 in 14 trillion and 1 in 6.5 billion.', ''),
      ],
    },
    {
      lang: 'en', kind: 'deeper',
      title: b('Catalysis', 'Catalysis'), source: 'OpenStax Chemistry 2e, section 12.7',
      url: 'https://openstax.org/books/chemistry-2e/pages/12-7-catalysis',
      lookFor: [
        b('Its reaction diagram for a catalysed and an uncatalysed route: how many humps does the catalysed route have? Compare with the two steps of the iodide route.', ''),
        b('The part on catalytic converters in cars: which gases go in and which come out? Compare with the 283 kJ per mol of carbon monoxide.', ''),
        b('The pictures of an enzyme and the molecule it works on: how do they show that one enzyme fits one kind of molecule? Compare with the pocket of catalase.', ''),
      ],
    },
    {
      lang: 'de', kind: 'quick',
      title: b('Katalysator', 'Katalysator'), source: 'chemie.de Lexikon',
      url: 'https://www.chemie.de/lexikon/Katalysator.html',
      lookFor: [
        b('', 'Wie beschreibt der Artikel, was ein Katalysator mit der Aktivierungsenergie macht? Vergleiche mit den 75 und 56 kJ/mol aus dieser Einheit.'),
        b('', 'Was sagt der Artikel dazu, ob ein Katalysator verbraucht wird? Vergleiche mit der Platinfolie, die vorher und nachher 1,00 g hat.'),
        b('', 'Welche Beispiele aus Technik und Lebewesen nennt der Artikel? Findest du den Abgaskatalysator oder die Enzyme wieder?'),
      ],
    },
  ],

  misconceptions: [
    { id: 'catalyst-used-up', name: b('A catalyst is used up in the reaction like a starting substance', 'Ein Katalysator wird bei der Reaktion verbraucht wie ein Edukt') },
    { id: 'catalyst-adds-energy', name: b('A catalyst gives the particles extra energy', 'Ein Katalysator gibt den Teilchen zusätzliche Energie') },
    { id: 'catalyst-changes-dh', name: b('A catalyst changes how much energy a reaction gives out (ΔH) or what it produces', 'Ein Katalysator ändert, wie viel Energie eine Reaktion abgibt (ΔH), oder was dabei entsteht') },
  ],

  glossary: {
    catalyst: {
      en: 'catalyst', de: 'Katalysator', unit: 23,
      def: { en: 'A substance that makes a reaction faster by opening a route with a lower activation energy. It takes part in the reaction but is formed again, so it is not used up, and it changes neither the products nor ΔH.',
        de: 'Ein Stoff, der eine Reaktion schneller macht, indem er einen Weg mit niedrigerer Aktivierungsenergie eröffnet. Er nimmt an der Reaktion teil, wird aber zurückgebildet und deshalb nicht verbraucht, und er ändert weder die Produkte noch ΔH.' },
      falseFriend: { en: 'In everyday German "Katalysator" (short "Kat") usually means a car\'s catalytic converter.', de: 'Englisch „catalyst“; der Abgaskatalysator im Auto heißt „catalytic converter“.' },
    },
    enzyme: {
      en: 'enzyme', de: 'Enzym', unit: 23,
      def: { en: 'A catalyst built by a living cell, nearly always a protein. Each enzyme fits one kind of molecule or reaction and works at the temperature of the living thing. Catalase, which breaks down hydrogen peroxide, is one.',
        de: 'Ein Katalysator, den eine lebende Zelle baut, fast immer ein Protein. Jedes Enzym passt zu einer Sorte von Molekülen oder Reaktionen und arbeitet bei der Temperatur des Lebewesens. Katalase, die Wasserstoffperoxid zersetzt, ist eines davon.' },
    },
  },
};
