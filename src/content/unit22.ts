// Unit 22 — Rate and temperature, on the Reaction Box.
// Numbers: all fractions and rate factors are e^(−Ea/RT) from kinetics.ts (fraction, rateRatio), as listed in
// docs/process/batch-21-25.md: NO + O₃ (Ea 10 kJ/mol) 0.23 % at −75 °C, 1.8 % at 25 °C, 2.0 % at 35 °C, 4.9 % at
// 125 °C; 1 in 300 at −62 °C. From 25 to 35 °C: 1.14 times (Ea 10), 1.92 (50), 2.00 (53), 2.67 (75), 3.70 (100).
// Ea 50: 1 in 5.8 × 10⁸ at 25 °C, 1 in 3.0 × 10⁸ at 35 °C. Ea 100 at 35 °C: 1 in 8.9 × 10¹⁶. Ea 75: 5.9 times from
// 4 to 20 °C, 98 times from −18 to 20 °C. Ea 53: 0.20, 1, 2.05, 4.0, 13.6 times the 20 °C rate at 0, 20, 30, 40, 60 °C;
// 1.21 times from 300 to 310 °C; 2.4 times from 100 to 120 °C. Ea 85: 4.0 times from 100 to 120 °C.
// Collision frequency in a gas grows with √T (T in kelvin): +1.7 % from 20 to 30 °C, +3.4 % from 20 to 40 °C,
// +16 % from 25 to 125 °C, −2.8 % from 20 to 4 °C, +2.6 % from 100 to 120 °C.
// Fetched sources for everything else:
// - Sodium thiosulfate + hydrochloric acid, time until a cross disappears: about 250 s at 20 °C, about 125 s at
//   30 °C, about 60–70 s at 40 °C; collision rate up "by just under 2 %" for 10 °C (Jim Clark, chemguide,
//   "Effect of temperature on rates of reaction", chemguide.co.uk/14to16/rates/temperature.html). The same author's
//   page chemguide.co.uk/physical/basicrates/temperature.html gives "an increase of 1.7% for a 10° rise" (293 → 303 K).
// - Pressure cooker: 15 psi above the surrounding air, 250 °F / 121 °C; "roughly quadruples how quickly culinary
//   reactions can occur"; "cutting cooking times by ~60–70%" (eatingrules.com/pressure-cooker-science).
// - Glow stick: "a hydrogen peroxide solution and a solution containing a phenyl oxalate ester" with a dye; in hot
//   water it "will glow brighter" and "for a shorter amount of time"; cold "will not stop the reaction, but it will
//   slow down the reaction" (Steve Spangler Science, "Light Sticks – Liquid Light").
// - Enzymes: denaturation can set in from about 45 °C; the rule is given as 2 to 4 times per 10 K (Studyflix,
//   "RGT-Regel", studyflix.de/chemie/rgt-regel-9240). Some reactions need 20 to 30 K to double, others only 5 K
//   (Lernhelfer Schülerlexikon, "RGT-Regel").
// - HI decomposition, Ea about 180 kJ/mol: OpenStax Chemistry 2e, section 12.5, Example 12.13.
// The spoilage barrier of 75 kJ/mol and the glow-stick barrier of 53 kJ/mol are assumed values (models), and the
// text says so.
import type { Bi } from '../i18n';
import type { ChoiceItem, RankItem, FlawItem, EstimateItem } from './items';
import type { Idea } from './unit06';
import type { UnitContent } from './unitTypes';

const b = (en: string, de: string): Bi => ({ en, de });

// Clauses that state a misconception rule out the idea they contradict. Each starts with a guard against negation,
// because a contra pattern is tested without the matcher's negation check.
const NO_NEG_EN = '^(?!.*(\\bnot\\b|n\'t|\\bno\\b|\\bnever\\b|\\bwithout\\b|\\bmyth\\b|\\bwrong\\b|\\bsame\\b|unchanged))';
const NO_NEG_DE = '^(?!.*(\\bnicht\\b|\\bkein\\w*|\\bnie\\b|\\bohne\\b|\\bfalsch\\b|\\bgleich\\b|unverändert))';
const EA_EN = '(activation energy|barrier|hump|\\bea\\b)';
const EA_DE = '(aktivierungsenergie|energiebarriere|barriere|\\bea\\b|mindestenergie)';
// "Heating lowers the activation energy."
const HEAT_LOWERS = {
  en: new RegExp(`${NO_NEG_EN}(?=.*(heat|warm|temperature|hot|degrees)).*((lower|reduc|decreas|shrink|remov|cut)\\w*.{0,25}${EA_EN}|${EA_EN} (\\w+ ){0,3}(drops?|falls?|sinks?|shrinks?|gets? (lower|smaller)|becomes? (lower|smaller)|is (lowered|reduced)|decreases?|goes down|disappears?))`),
  de: new RegExp(`${NO_NEG_DE}(?=.*(wärm|erhitz|temperatur|heiß|hitze|grad)).*((senk|sinkt|sinken|fällt|schrumpf|verschwind|verringer|verkleiner|erniedrig|reduzier|herabsetz)\\w*.{0,25}${EA_DE}|${EA_DE} (\\S+ ){0,3}(sinkt|fällt|wird (kleiner|niedriger|geringer)|nimmt ab|verringert sich|verschwindet|gesenkt|herabgesetzt|verringert|senk\\w*))`),
};
// "The particles collide twice as often." Not meant: "twice as many collisions have enough energy".
const TWICE_OFTEN = {
  en: /^(?!.*(\bnot\b|n't|\bno\b|\bnever\b|\bmyth\b|\bwrong\b|enough energy|activation|barrier|hard enough|successful)).*((collide|collisions?|bump|meet|hit)\w* .{0,30}(twice|double|two times|2 times) (as )?(often|frequent\w*|as many)|(twice|double|doubled|two times) (as many|the number of|the) collisions)/,
  de: /^(?!.*(\bnicht\b|\bkein\w*|\bnie\b|\bfalsch\b|genug energie|aktivierung|barriere|wirksam|heftig genug)).*((stoßen|stöße|zusammenstöße|treffen)\w* .{0,30}(doppelt|zweimal) (so )?(oft|häufig\w*|viele)|(doppelt so viele|die doppelte zahl an|die doppelte anzahl an|doppelt so viel) (stöße|zusammenstöße))/,
};
// "All particles have the same energy / speed."
const ALL_SAME = {
  en: /^(?!.*(\bnot\b|n't|\bno\b|\bnever\b|\bmyth\b|\bwrong\b|average|on average|mean)).*\b(all|every|each)\b (\w+ ){0,5}(the same|equal|identical|exactly the) (kinetic )?(energy|speed|velocity)|^(?!.*(\bnot\b|n't|\bno\b|\bnever\b)).*\b(all|every|each)\b (\w+ ){0,4}(equally fast|at the same speed|at one speed)/,
  de: /^(?!.*(\bnicht\b|\bkein\w*|\bnie\b|\bfalsch\b|mittel|durchschnitt)).*\b(alle|jedes)\b (\S+ ){0,5}(gleich schnell|dieselbe (energie|geschwindigkeit)|die gleiche (energie|geschwindigkeit)|gleich viel energie)/,
};

// Idea 1: a spread of energies. The bare names "energy distribution" or "Maxwell–Boltzmann" do not pass.
const SPREAD_EN = new RegExp([
  String.raw`(different|differing|a range of|a (wide |broad |whole )?spread of|a (wide |broad )?distribution of|varying|all sorts of|unequal) (amounts of )?(kinetic )?(energ\w+|speeds?|velocit\w+)`,
  String.raw`(energ\w+|speeds?|velocit\w+) (\w+ ){0,3}(are|is) (\w+ ){0,2}(spread|distributed|different|unequal|uneven)`,
  String.raw`(not all|don't all|do not all) (\w+ ){0,4}(the same|equally|alike|as fast)`,
  String.raw`(a few|some|a small (share|fraction|part|number|minority)|only (a )?few) (\w+ ){0,5}(very|much|far|really|extremely|a lot) (\w+ ){0,2}(fast|faster|energetic|high|higher|more energy)`,
  String.raw`most (\w+ ){0,5}(middling|average|medium|in the middle|moderate)`,
].join('|'));
const SPREAD_DE = new RegExp([
  String.raw`(unterschiedlich|verschieden|ungleich)\w* (\S+ )?(kinetische )?(energie|geschwindigkeit|schnell)\w*`,
  String.raw`(energie\w*|geschwindigkeit\w*) (\S+ ){0,3}(sind|ist) (\S+ ){0,2}(verteilt|unterschiedlich|verschieden|ungleich)`,
  String.raw`nicht alle (\S+ ){0,4}(gleich|dieselbe|die gleiche)`,
  String.raw`(einige|wenige|ein paar|ein kleiner (teil|anteil)|nur wenige) (\S+ ){0,5}(sehr|viel|besonders|extrem) (\S+ ){0,2}(schnell|schneller|energiereich|hohe|höhere|mehr energie)`,
  String.raw`die meisten (\S+ ){0,5}(mittel|mittlere|durchschnitt)\w*`,
].join('|'));

// Idea 2: heating puts many more collisions above the activation energy.
const ENOUGH_EN = String.raw`(enough energy|sufficient energy|energy of at least|at least (the )?(activation energy|\bea\b)|(reach|clear|exceed|overcome|surmount|get over|above|beyond|over)\w* (the )?(activation energy|barrier|hump|\bea\b)|hard enough|energetic enough|e ?(≥|>=|>) ?ea)`;
const MORE_EN = String.raw`(more\b|larger|bigger|greater|higher|grow\w*|rises?|rising|increas\w+|doubl\w+|multipl\w+|twice|several times)`;
const TAIL_EN = new RegExp(`${MORE_EN}.{0,70}${ENOUGH_EN}|${ENOUGH_EN}.{0,60}${MORE_EN}|tail.{0,40}(grow|bigger|larger|increas|fatter|doubl|swell)`);
const ENOUGH_DE = String.raw`(genug energie|genügend energie|ausreichend energie|mindestens die aktivierungsenergie|(aktivierungsenergie|barriere|\bea\b|mindestenergie) (\S+ ){0,2}(erreich|überwind|überschreit|übertreff|aufbring|schaff|überspring)\w*|(erreich|überwind|überschreit|aufbring|schaff)\w* (\S+ ){0,4}(aktivierungsenergie|barriere|\bea\b|mindestenergie)|(über|oberhalb|jenseits) (der|die) (aktivierungsenergie|barriere|mindestenergie)|energiereich genug|heftig genug|stark genug|e ?(≥|>=|>) ?ea)`;
const MORE_DE = String.raw`(mehr\b|größer\w*|höher\w*|wächst|wachsen|steigt|steigen|nimmt (\S+ )?zu|verdoppel\w+|vervielfach\w+|doppelt|mehrfach)`;
const TAIL_DE = new RegExp(`${MORE_DE}.{0,70}${ENOUGH_DE}|${ENOUGH_DE}.{0,60}${MORE_DE}|ausläufer.{0,40}(wächst|größer|nimmt (\\S+ )?zu|verdoppel)`);

// Idea 3: collisions become only slightly more frequent; that is not the reason. Negations inside these alternatives
// are written out literally, so the matcher accepts them.
const FREQ_EN = String.raw`(more (frequent )?collisions|more often|more frequently|collision frequency|number of collisions|collid\w+ more|how often)`;
const NOT_EN = String.raw`(not because|not due|not explained|not the|not mainly|not what|not why|not enough|not explain|doesn't explain|cannot explain|can't explain|not account|doesn't account|cannot account|can't account|isn't the|isn't because|isn't why|isn't what|not a|no real|not much|not make)`;
const NOTFREQ_EN = new RegExp([
  String.raw`(only|just|barely|hardly|scarcely|merely|slightly|a little|a bit|a few percent|1\.7 ?%|2 ?%|two percent) .{0,25}more (often|frequent\w*|collisions)`,
  String.raw`${FREQ_EN}.{0,60}(only|just|barely|hardly|scarcely|merely).{0,40}(slightly|a little|a bit|percent|%|small|minor|tiny)`,
  String.raw`collide (only )?(slightly|a little|a bit|hardly|barely|scarcely) more`,
  String.raw`${FREQ_EN}.{0,50}${NOT_EN}`,
  String.raw`${NOT_EN}.{0,60}${FREQ_EN}`,
  String.raw`(small|minor|tiny|little) part.{0,40}(collision|collid)`,
  String.raw`(collision frequency|number of collisions|collisions|collide).{0,50}(square root|√|sqrt)`,
].join('|'));
const FREQ_DE = String.raw`(mehr stöße|häufiger\w*|öfter|stoßzahl|stoßhäufigkeit|zahl der stöße|anzahl der stöße|stoßfrequenz)`;
const NOT_DE = String.raw`(nicht der grund|nicht die ursache|nicht daran|nicht an|nicht durch|nicht mit|nicht erklären|nicht erklärt|nicht aus|nicht entscheidend|nicht wesentlich|nicht hauptsächlich|nicht viel|keine erklärung|nicht das)`;
const NOTFREQ_DE = new RegExp([
  String.raw`(nur|kaum|bloß|lediglich|gerade mal|wenig|etwas|geringfügig|unwesentlich|minimal|1,7 ?%|2 ?%|zwei prozent) .{0,30}(häufiger\w*|öfter|mehr stöße)`,
  String.raw`${FREQ_DE}.{0,50}(nur|kaum|bloß|lediglich) .{0,30}(%|prozent|wenig|gering|leicht|etwas|minimal)`,
  String.raw`${FREQ_DE}.{0,50}${NOT_DE}`,
  String.raw`${NOT_DE}.{0,60}${FREQ_DE}`,
  String.raw`(kleine[nr]?|geringe[nr]?) teil.{0,40}(stöße|stoß)`,
  String.raw`(stoßzahl|stoßhäufigkeit|stöße|stoßfrequenz).{0,50}(wurzel|√)`,
].join('|'));

// Idea 4: about twice as fast per 10 K. The bare names "RGT" or "van 't Hoff" do not pass.
const TEN_EN = String.raw`(10|ten) ?(k\b|°c|degrees?|kelvin|°)`;
const TWICE_EN = String.raw`(doubl\w+|twice|two times|2 times|2x|×2|x2|factor (of )?(2|two)|two to four|2 to 4|2-4|2–4|two- to four)`;
const RULE_EN = new RegExp(`${TEN_EN}.{0,60}${TWICE_EN}|${TWICE_EN}.{0,60}${TEN_EN}`);
const TEN_DE = String.raw`(10|zehn) ?(k\b|°c|grad|kelvin|°)`;
const TWICE_DE = String.raw`(verdoppel\w+|doppelt|zweimal|zweifach\w*|2-?fach\w*|2x|×2|x2|faktor (2|zwei)|2- bis 4|zwei- bis vier|2 bis 4|2–4|2-4)`;
const RULE_DE = new RegExp(`${TEN_DE}.{0,60}${TWICE_DE}|${TWICE_DE}.{0,60}${TEN_DE}`);

// Idea 5: the higher the barrier, the more strongly the rate depends on temperature.
const T_WORD_EN = String.raw`(temperature|heat\w*|warm\w*|degrees|depend\w*|sensitive|gains?|speeds? up|faster|effect|matters?|respond\w*)`;
const SIZE_EN = new RegExp([
  String.raw`(higher|bigger|larger|greater) the (activation energy|barrier|hump|ea\b).{0,60}(more|strong|greater|bigger|larger|steeper|sensitiv)`,
  String.raw`(high|higher|large|larger|big|bigger) (activation energ\w+|barriers?|humps?|ea\b).{0,70}(more|strong\w*|greater|bigger|larger|sensitiv\w*|most|much) .{0,40}${T_WORD_EN}`,
  String.raw`(low|lower|small|smaller) (activation energ\w+|barriers?|humps?|ea\b).{0,70}(less|hardly|barely|little|weak\w*|least|slightly) .{0,40}${T_WORD_EN}`,
  String.raw`(depend\w*|sensitiv\w*|respond\w*|react\w*) (\w+ ){0,3}(on|to) (the )?temperature.{0,40}(high|higher|bigger|larger) (activation|barrier|ea\b)`,
  String.raw`(factor|effect|doubling|rule) (\w+ ){0,4}depends? on (the )?(size of the |height of the )?(activation energy|barrier|ea\b|hump)`,
].join('|'));
const T_WORD_DE = String.raw`(temperatur\w*|wärme|erwärm\w*|grad|abhäng\w*|schneller|wirkung|effekt|aus\b|ab\b)`;
const SIZE_DE = new RegExp([
  String.raw`je (höher|größer)\w* (die |der )?(aktivierungsenergie|barriere|ea\b|energiebarriere).{0,60}(desto|umso) (stärker|mehr|größer|deutlicher|empfindlicher)`,
  String.raw`(hohe[rn]?|höhere[rn]?|große[rn]?|größere[rn]?) (aktivierungsenergie|barriere|ea\b|energiebarriere).{0,70}(stärker|mehr|größer\w*|deutlicher|empfindlicher|am stärksten|viel) .{0,40}${T_WORD_DE}`,
  String.raw`(niedrige[rn]?|kleine[rn]?|kleinere[rn]?|geringe[rn]?) (aktivierungsenergie|barriere|ea\b).{0,70}(weniger|kaum|schwächer|wenig|geringer) .{0,40}${T_WORD_DE}`,
  String.raw`(faktor|wirkung|effekt|verdopplung|regel) (\S+ ){0,4}hängt (\S+ ){0,3}von der (höhe der |größe der )?(aktivierungsenergie|barriere) ab`,
  String.raw`temperaturabhängig\w*.{0,50}(höher|größer|hohe)\w* (aktivierungsenergie|barriere)`,
].join('|'));

export const UNIT22: UnitContent = {
  n: 22,
  title: b('Rate and temperature', 'Geschwindigkeit und Temperatur'),
  lead: b('Milk keeps for days in the fridge and turns within hours on a warm table. This unit shows what a few degrees do to a reaction, and why.',
    'Milch hält im Kühlschrank tagelang und kippt auf einem warmen Tisch binnen Stunden. Diese Einheit zeigt, was ein paar Grad mit einer Reaktion machen, und warum.'),

  puzzle: {
    title: b('Ten degrees warmer, twice as fast', 'Zehn Grad wärmer, doppelt so schnell'),
    lead: b('Food keeps longer in the fridge because the reactions that spoil it run more slowly there. A simple experiment puts numbers on this. Mix a sodium thiosulfate solution with a little acid and sulfur slowly forms, until the liquid is so cloudy that a cross drawn under the glass disappears.',
      'Im Kühlschrank halten Lebensmittel länger, weil die Reaktionen, die sie verderben, dort langsamer ablaufen. Ein einfacher Versuch macht daraus Zahlen. Mischt man eine Natriumthiosulfat-Lösung mit etwas Säure, bildet sich langsam Schwefel, bis die Flüssigkeit so trüb ist, dass ein Kreuz unter dem Glas verschwindet.'),
    data: {
      caption: b('Same solutions, three temperatures. Times measured (chemguide, rounded). The collision column is calculated for gas particles; in a liquid the count differs, but there too it grows far less than the rate.',
        'Dieselben Lösungen, drei Temperaturen. Zeiten gemessen (chemguide, gerundet). Die Spalte mit den Stößen ist für Gasteilchen berechnet; in einer Flüssigkeit ist die Zahl anders, wächst aber auch dort viel weniger als die Geschwindigkeit.'),
      head: [b('Temperature', 'Temperatur'), b('Collisions per second (20 °C = 1)', 'Stöße pro Sekunde (20 °C = 1)'), b('Time until the cross is gone', 'Zeit, bis das Kreuz weg ist'), b('Rate (20 °C = 1)', 'Geschwindigkeit (20 °C = 1)')],
      rows: [
        { cells: ['20 °C', '1.000', '250 s', '1'] },
        { cells: ['30 °C', '1.017', '125 s', '2'], mystery: true },
        { cells: ['40 °C', '1.034', b('about 65 s', 'etwa 65 s'), b('about 4', 'etwa 4')] },
      ],
      numeric: [1],
    },
    clash: b('At 30 °C the particles collide 1.7 % more often than at 20 °C. Yet the reaction is twice as fast, and at 40 °C twice as fast again. A reaction happens only when a collision is hard enough to get over the barrier, the [[activation-energy]] (unit 21). So where does the doubling come from?',
      'Bei 30 °C stoßen die Teilchen 1,7 % häufiger zusammen als bei 20 °C. Trotzdem läuft die Reaktion doppelt so schnell, und bei 40 °C noch einmal doppelt so schnell. Eine Reaktion findet nur statt, wenn ein Stoß heftig genug ist, um über die Barriere zu kommen, die [[activation-energy]] (Einheit 21). Woher kommt also die Verdopplung?'),
    question: {
      id: 'u22-puzzle', unit: 22, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'predict',
      concepts: ['u22.tail', 'u22.not-frequency'], targets: ['rate-from-collision-frequency', 'heat-lowers-barrier', 'all-same-speed'],
      prompt: b('Your best guess:', 'Deine beste Vermutung:'),
      options: [
        { text: b('The table hides it: in truth the particles collide about twice as often', 'Die Tabelle verschweigt es: In Wahrheit stoßen die Teilchen etwa doppelt so oft zusammen'), mis: 'rate-from-collision-frequency' },
        { text: b('Warmth lowers the barrier, so the same collisions now get over it', 'Wärme senkt die Barriere, also kommen dieselben Stöße jetzt darüber'), mis: 'heat-lowers-barrier' },
        { text: b('Hard collisions are rare, and a little warmth makes them far less rare', 'Heftige Stöße sind selten, und etwas Wärme macht sie viel weniger selten'), correct: true },
        { text: b('All particles speed up equally, and at 30 °C all of them are fast enough', 'Alle Teilchen werden gleich viel schneller, und bei 30 °C sind alle schnell genug'), mis: 'all-same-speed' },
      ],
      explain: b('Hard collisions are rare, and a little warmth makes them far less rare. The particles do not all move alike: most collisions are gentle, and only a small share is hard enough to get over the barrier. Ten degrees raise the average energy by only about 3 %, but they roughly double that small share. The collision count is right as it stands: 1.7 % more. And the barrier does not change with temperature: it belongs to the bonds, not to the warmth. The four pictures below show where the doubling comes from.',
        'Heftige Stöße sind selten, und etwas Wärme macht sie viel weniger selten. Die Teilchen bewegen sich nicht alle gleich: Die meisten Stöße sind sanft, und nur ein kleiner Anteil ist heftig genug für die Barriere. Zehn Grad erhöhen die mittlere Energie nur um etwa 3 %, aber sie verdoppeln ungefähr diesen kleinen Anteil. Die Zahl der Stöße stimmt so, wie sie dasteht: 1,7 % mehr. Und die Barriere ändert sich mit der Temperatur nicht: Sie gehört zu den Bindungen, nicht zur Wärme. Die vier Bilder unten zeigen, woher die Verdopplung kommt.'),
    } as ChoiceItem,
    after: b('Next: watch the share of hard collisions grow and shrink in the Reaction Box as you change the temperature.',
      'Als Nächstes: Sieh in der Reaktionsbox zu, wie der Anteil der heftigen Stöße wächst und schrumpft, wenn du die Temperatur änderst.'),
  },

  idea: {
    title: b('The fast few', 'Die wenigen Schnellen'),
    steps: [
      { pic: 'u22-spread', text: b('At one temperature the particles do not all move alike. They collide all the time, and each collision shares the energy out afresh: one particle leaves faster, the other slower. The result is a wide spread: most have a middling energy, a few are slow, and a few are very fast. Temperature only tells you the average, just as the average income of a town says nothing about its few very rich people.',
        'Bei einer Temperatur bewegen sich die Teilchen nicht alle gleich. Sie stoßen ständig zusammen, und jeder Stoß verteilt die Energie neu: Ein Teilchen fliegt schneller weiter, das andere langsamer. So entsteht eine breite Verteilung: Die meisten haben eine mittlere Energie, einige sind langsam, und einige wenige sind sehr schnell. Die Temperatur gibt nur den Durchschnitt an, so wie das Durchschnittseinkommen einer Stadt nichts über ihre wenigen sehr Reichen sagt.') },
      { pic: 'u22-tail', text: b('A collision leads to a reaction only if it brings at least the activation energy (unit 21). In the picture that is the line marked “barrier”. Everything to the left of it bounces apart unchanged. Only the thin tail on the right counts. For nitric oxide and ozone at 25 °C that is about 2 collisions in 100.',
        'Ein Stoß führt nur zur Reaktion, wenn er mindestens die Aktivierungsenergie mitbringt (Einheit 21). Im Bild ist das die Linie „Barriere“. Alles links davon prallt unverändert ab. Nur der dünne Ausläufer rechts zählt. Bei Stickstoffmonoxid und Ozon sind das bei 25 °C etwa 2 von 100 Stößen.') },
      { pic: 'u22-heat', text: b('Warming shifts the whole spread a little to the right and flattens it. The barrier stays where it is. The hump hardly moves, but out in the tail, where the curve was almost at zero, a small shift is a big change. Think of waves at a sea wall: raise the water by a hand\'s width and the average wave is barely taller, yet several times as many waves come over the wall.',
        'Erwärmen verschiebt die ganze Verteilung ein wenig nach rechts und macht sie flacher. Die Barriere bleibt, wo sie ist. Der Buckel bewegt sich kaum, aber weit draußen im Ausläufer, wo die Kurve fast bei null lag, ist eine kleine Verschiebung eine große Änderung. Denk an Wellen an einer Ufermauer: Steigt das Wasser um eine Handbreit, ist die durchschnittliche Welle kaum höher, und trotzdem schwappen mehrmals so viele Wellen über die Mauer.') },
      { pic: 'u22-barrier', text: b('How much ten degrees matter depends on the barrier. A low barrier sits where the curve is still thick, and warming adds little. A high barrier sits far out in the thin tail, and the same warming multiplies what is there. For barriers near 50 kJ/mol (kilojoules per mole of reaction) the rate about doubles for every 10 degrees. Many reactions in the kitchen and in living things have barriers of about that size.',
        'Wie viel zehn Grad ausmachen, hängt von der Barriere ab. Eine niedrige Barriere liegt dort, wo die Kurve noch dick ist, und Erwärmen bringt wenig dazu. Eine hohe Barriere liegt weit draußen im dünnen Ausläufer, und dieselbe Erwärmung vervielfacht, was dort ist. Bei Barrieren um 50 kJ/mol (Kilojoule pro Mol Reaktion) verdoppelt sich die Geschwindigkeit etwa alle 10 K. Viele Reaktionen in der Küche und in Lebewesen haben Barrieren dieser Größe.') },
    ],
    close: b('The spread is called the energy distribution (Maxwell–Boltzmann distribution). “Ten degrees warmer, about twice as fast” is an old rule of thumb, often named after van \'t Hoff.',
      'Die Verteilung heißt Energieverteilung (Maxwell-Boltzmann-Verteilung). „Zehn Grad wärmer, etwa doppelt so schnell“ ist eine alte Faustregel, die RGT-Regel (Reaktionsgeschwindigkeit-Temperatur-Regel) nach van ’t Hoff.'),
  },

  explore: {
    guided: true,
    title: b('The Reaction Box', 'Die Reaktionsbox'),
    intro: b('The box holds nitric oxide (NO) and ozone (O₃) again, as in unit 21: a flash marks a collision that led to a reaction. The panel with the collision energies shows how the collisions are spread at the temperature you set: gentle ones on the left, hard ones on the right. The vertical line is the barrier, 10 kJ/mol for this reaction, and the shaded area beyond it is the share of collisions with enough energy. The slider is in °C; a step of 100 °C is also a step of 100 K. The box is a model: about 40 particles stand for some 10²² molecules.',
      'In der Box sind wieder Stickstoffmonoxid (NO) und Ozon (O₃) wie in Einheit 21: Ein Blitz markiert einen Stoß, der zur Reaktion geführt hat. Das Feld mit den Stoßenergien zeigt, wie die Stöße bei der eingestellten Temperatur verteilt sind: sanfte links, heftige rechts. Die senkrechte Linie ist die Barriere, bei dieser Reaktion 10 kJ/mol, und die getönte Fläche dahinter ist der Anteil der Stöße mit genug Energie. Der Regler zeigt °C; ein Schritt von 100 °C ist auch ein Schritt von 100 K. Die Box ist ein Modell: Etwa 40 Teilchen stehen für rund 10²² Moleküle.'),
    tasks: [
      { id: 'spread', key: true, text: b('Open the panel with the collision energies under the box. At 25 °C, how big is the shaded share beyond the barrier?',
        'Öffne unter der Box das Feld mit den Stoßenergien. Wie groß ist bei 25 °C der getönte Anteil jenseits der Barriere?') },
      { id: 'heat', key: true, text: b('Change the temperature by 100 degrees or more, up or down. Watch the shaded area and the barrier line. The curve from before stays as a pale line.',
        'Ändere die Temperatur um 100 K oder mehr, nach oben oder nach unten. Achte auf die getönte Fläche und auf die Linie der Barriere. Die Kurve von vorher bleibt als blasse Linie stehen.') },
      { id: 'race', key: true, text: b('Now time it. Let the box run until half of the NO is gone and note the time. Then set a temperature at least 100 degrees away, press “Start again” and time it once more.',
        'Jetzt mit der Uhr. Lass die Box laufen, bis die Hälfte des NO verbraucht ist, und merk dir die Zeit. Stell dann eine Temperatur ein, die mindestens 100 K entfernt liegt, drück „Neu starten“ und miss noch einmal.') },
      { id: 'curve', key: true, text: b('Start a fresh run and open the panel with the amounts while it is going. Where is the NO curve steepest?',
        'Starte einen neuen Durchlauf und öffne währenddessen das Feld mit den Mengen. Wo ist die NO-Kurve am steilsten?') },
      { id: 'high', text: b('What if the barrier were higher? Set the what-if barrier to 50 kJ/mol or more, go back to the collision energies and compare the share at 25 °C and at 35 °C.',
        'Was wäre, wenn die Barriere höher wäre? Stell die Was-wäre-wenn-Barriere auf 50 kJ/mol oder mehr, geh zurück zu den Stoßenergien und vergleiche den Anteil bei 25 °C und bei 35 °C.') },
      { id: 'rare', challenge: true, text: b('Set the barrier back to the real 10 kJ/mol. Find a temperature at which fewer than 1 collision in 300 has enough energy.',
        'Stell die Barriere zurück auf die echten 10 kJ/mol. Finde eine Temperatur, bei der weniger als 1 von 300 Stößen genug Energie hat.') },
    ],
    notes: {
      spread: b('At 25 °C the shaded share is 1.8 %: fewer than 2 collisions in 100 have enough energy. The curve shows why. The collisions are not all alike: gentle ones are common, and the further right you look, the rarer they become. This spread is the [[energy-distribution]]. The barrier line cuts off only its thin end.',
        'Bei 25 °C beträgt der getönte Anteil 1,8 %: Weniger als 2 von 100 Stößen haben genug Energie. Die Kurve zeigt, warum. Die Stöße sind nicht alle gleich: Sanfte sind häufig, und je weiter rechts du schaust, desto seltener werden sie. Diese Verteilung ist die [[energy-distribution]]. Die Linie der Barriere schneidet nur ihr dünnes Ende ab.'),
      heat: b('The curve as a whole moved only a little, but the shaded area changed a lot. At 125 °C it is 4.9 %, almost three times the 1.8 % at 25 °C. At −75 °C it is only 0.2 %. The barrier line did not move at all. Warming does not change the barrier: it changes how many collisions reach it.',
        'Die Kurve als Ganzes hat sich nur wenig bewegt, aber die getönte Fläche hat sich stark verändert. Bei 125 °C sind es 4,9 %, fast dreimal so viel wie die 1,8 % bei 25 °C. Bei −75 °C sind es nur 0,2 %. Die Linie der Barriere hat sich gar nicht bewegt. Erwärmen ändert nicht die Barriere, sondern wie viele Stöße sie erreichen.'),
      race: b('The warmer run reached “half gone” clearly sooner. Two things changed, and they are very unequal. From 25 to 125 °C the particles collide about 16 % more often, but almost three times as many of those collisions have enough energy. Together that makes the reaction a little over three times as fast. With only 40 particles, chance plays a part, so your two times will not match this exactly.',
        'Der wärmere Durchlauf war deutlich früher bei „Hälfte verbraucht“. Zwei Dinge haben sich geändert, und sie sind sehr ungleich. Von 25 auf 125 °C stoßen die Teilchen etwa 16 % häufiger zusammen, aber fast dreimal so viele dieser Stöße haben genug Energie. Zusammen macht das die Reaktion gut dreimal so schnell. Bei nur 40 Teilchen spielt der Zufall mit, deshalb passen deine zwei Zeiten nicht genau dazu.'),
      curve: b('The NO curve falls steeply at the start and then flattens. Its steepness is the [[reaction-rate]]: a steep curve means many particles reacting per second. It flattens because fewer NO and O₃ particles are left to meet (unit 21). The temperature stayed the same throughout. A warmer run starts steeper and is over sooner.',
        'Die NO-Kurve fällt am Anfang steil ab und wird dann flacher. Ihre Steilheit ist die [[reaction-rate]]: Eine steile Kurve bedeutet, dass pro Sekunde viele Teilchen reagieren. Sie wird flacher, weil immer weniger NO- und O₃-Teilchen übrig sind, die sich treffen können (Einheit 21). Die Temperatur war die ganze Zeit gleich. Ein wärmerer Durchlauf beginnt steiler und ist früher vorbei.'),
      high: b('With a barrier of 50 kJ/mol only about 1 collision in 600 million has enough energy at 25 °C, and about 1 in 300 million at 35 °C: twice the share for ten degrees. That is why the box hardly reacts at all now. With the real barrier of 10 kJ/mol the same ten degrees took the share only from 1.8 % to 2.0 %.',
        'Mit einer Barriere von 50 kJ/mol hat bei 25 °C nur etwa 1 von 600 Millionen Stößen genug Energie, bei 35 °C etwa 1 von 300 Millionen: der doppelte Anteil für zehn Grad. Deshalb reagiert in der Box jetzt fast nichts mehr. Mit der echten Barriere von 10 kJ/mol haben dieselben zehn Grad den Anteil nur von 1,8 % auf 2,0 % gebracht.'),
      rare: b('Below about −62 °C fewer than 1 collision in 300 gets over even this low barrier; at −75 °C it is about 1 in 430. Nothing about the molecules or the barrier has changed. Cooling has only thinned out the fast end of the spread. A freezer does the same to the reactions that spoil food.',
        'Unter etwa −62 °C kommt weniger als 1 von 300 Stößen selbst über diese niedrige Barriere; bei −75 °C ist es etwa 1 von 430. An den Molekülen und an der Barriere hat sich nichts geändert. Das Abkühlen hat nur das schnelle Ende der Verteilung ausgedünnt. Ein Gefrierschrank macht dasselbe mit den Reaktionen, die Lebensmittel verderben.'),
    },
    check: {
      id: 'u22-check', unit: 22, kind: 'rank', format: 'rank', evidence: 'predict', concepts: ['u22.tail', 'u22.distribution'],
      prompt: b('Nitric oxide and ozone, barrier 10 kJ/mol. Rank the temperatures by the share of collisions with enough energy, largest share first.',
        'Stickstoffmonoxid und Ozon, Barriere 10 kJ/mol. Ordne die Temperaturen nach dem Anteil der Stöße mit genug Energie, der größte Anteil zuerst.'),
      order: [b('325 °C', '325 °C'), b('125 °C', '125 °C'), b('25 °C', '25 °C'), b('−75 °C', '−75 °C')],
      explain: b('About 13 %, 4.9 %, 1.8 % and 0.2 %. The barrier is the same every time. The warmer it is, the further the spread of energies reaches to the right, and the more of it lies beyond the barrier.',
        'Etwa 13 %, 4,9 %, 1,8 % und 0,2 %. Die Barriere ist jedes Mal dieselbe. Je wärmer es ist, desto weiter reicht die Energieverteilung nach rechts, und desto mehr davon liegt jenseits der Barriere.'),
    } as RankItem,
  },

  predictions: [
    {
      item: {
        id: 'u22-barrier', unit: 22, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'predict',
        concepts: ['u22.barrier-size', 'u22.rule'], targets: ['rate-from-collision-frequency'],
        prompt: b('Reaction A has a barrier of 10 kJ/mol, reaction B one of 100 kJ/mol. Both are warmed from 25 to 35 °C. What happens to their rates?',
          'Reaktion A hat eine Barriere von 10 kJ/mol, Reaktion B eine von 100 kJ/mol. Beide werden von 25 auf 35 °C erwärmt. Was passiert mit ihren Geschwindigkeiten?'),
        options: [
          { text: b('Both about double: ten degrees double every reaction', 'Beide verdoppeln sich etwa: Zehn Grad verdoppeln jede Reaktion') },
          { text: b('A gains more: the easy reaction makes more of the extra warmth', 'A gewinnt mehr: Die leichte Reaktion macht mehr aus der zusätzlichen Wärme') },
          { text: b('B gains far more: almost 4 times, against A\'s 1.1 times', 'B gewinnt viel mehr: fast das 4-Fache, A nur das 1,1-Fache'), correct: true },
          { text: b('Both gain about 2 %, like the number of collisions', 'Beide gewinnen etwa 2 %, wie die Zahl der Stöße'), mis: 'rate-from-collision-frequency' },
        ],
        explain: b('B gains far more: its rate grows 3.7 times, A\'s only 1.14 times. B\'s barrier lies far out in the thin tail of the spread, where a small shift multiplies the share. A\'s barrier lies where the curve is still thick. The doubling rule fits neither: it belongs to barriers near 50 kJ/mol.',
          'B gewinnt viel mehr: Seine Geschwindigkeit wächst auf das 3,7-Fache, die von A nur auf das 1,14-Fache. Die Barriere von B liegt weit draußen im dünnen Ausläufer der Verteilung, wo eine kleine Verschiebung den Anteil vervielfacht. Die Barriere von A liegt dort, wo die Kurve noch dick ist. Die Verdopplungsregel passt zu keiner von beiden: Sie gehört zu Barrieren um 50 kJ/mol.'),
      } as ChoiceItem,
      show: { engine: 'react', reaction: 'no-o3', temp: 35, barrier: 100, panel: 'energies' },
      revealText: b('The panel shows reaction B\'s barrier at 35 °C: the line sits so far out that only about 1 collision in 9 × 10¹⁶ reaches it. At 25 °C it was about 1 in 33 × 10¹⁶, so ten degrees make that share 3.7 times as big. For reaction A the share only goes from 1.8 % to 2.0 %, which is 1.14 times.',
        'Das Feld zeigt die Barriere von Reaktion B bei 35 °C: Die Linie liegt so weit draußen, dass nur etwa 1 von 9 · 10¹⁶ Stößen sie erreicht. Bei 25 °C war es etwa 1 von 33 · 10¹⁶, zehn Grad machen diesen Anteil also 3,7-mal so groß. Bei Reaktion A steigt der Anteil nur von 1,8 % auf 2,0 %, das ist das 1,14-Fache.'),
      extra: {
        title: b('Where does each barrier sit in the spread?', 'Wo liegt jede Barriere in der Verteilung?'),
        steps: [
          b('Picture the spread of collision energies: common gentle collisions on the left, a thinning tail of hard ones on the right.', 'Stell dir die Verteilung der Stoßenergien vor: links die häufigen sanften Stöße, rechts ein immer dünnerer Ausläufer mit den heftigen.'),
          b('Barrier A, 10 kJ/mol, sits close to the thick part. About 2 collisions in 100 already get over it, and ten degrees add only a little: 1.8 % becomes 2.0 %.', 'Barriere A, 10 kJ/mol, liegt nah am dicken Teil. Schon etwa 2 von 100 Stößen kommen darüber, und zehn Grad bringen nur wenig dazu: Aus 1,8 % werden 2,0 %.'),
          b('Barrier B, 100 kJ/mol, sits ten times further out, where the curve is almost at zero. There the same small shift of the curve multiplies what little there is.', 'Barriere B, 100 kJ/mol, liegt zehnmal so weit draußen, wo die Kurve fast bei null ist. Dort vervielfacht dieselbe kleine Verschiebung der Kurve das wenige, das da ist.'),
          b('So B grows 3.7 times and A 1.14 times. In between, near 50 kJ/mol, the factor is about 2.', 'Also wächst B auf das 3,7-Fache und A auf das 1,14-Fache. Dazwischen, bei etwa 50 kJ/mol, liegt der Faktor bei etwa 2.'),
        ],
      },
    },
    {
      item: {
        id: 'u22-cooker', unit: 22, kind: 'choice', format: 'predict', withConfidence: true, evidence: 'transfer',
        concepts: ['u22.rule', 'u22.not-frequency'], targets: ['rate-from-collision-frequency'],
        prompt: b('In an open pot, water boils at 100 °C and gets no hotter. A pressure cooker holds it at about 120 °C. By the doubling rule, roughly how much faster do the reactions run that make food soft?',
          'Im offenen Topf siedet Wasser bei 100 °C und wird nicht heißer. Ein Schnellkochtopf hält es bei etwa 120 °C. Wie viel schneller laufen nach der Verdopplungsregel ungefähr die Reaktionen ab, die das Essen gar machen?'),
        options: [
          { text: b('About 1.03 times: the particles collide only 3 % more often', 'Etwa 1,03-mal so schnell: Die Teilchen stoßen nur 3 % häufiger zusammen'), mis: 'rate-from-collision-frequency' },
          { text: b('About 1.2 times: 120 °C is a fifth more than 100 °C', 'Etwa 1,2-mal so schnell: 120 °C sind ein Fünftel mehr als 100 °C') },
          { text: b('About 2 times: one doubling for the whole step', 'Etwa 2-mal so schnell: eine Verdopplung für den ganzen Schritt') },
          { text: b('About 4 times: two steps of ten degrees, doubled twice', 'Etwa 4-mal so schnell: zwei Schritte von zehn Grad, zweimal verdoppelt'), correct: true },
        ],
        explain: b('About 4 times: 100 → 110 °C doubles the rate, 110 → 120 °C doubles it again, and doublings multiply. Cooks find about that: pressure cooking cuts cooking times by roughly 60 to 70 %. The collisions themselves become only about 3 % more frequent.',
          'Etwa 4-mal so schnell: 100 → 110 °C verdoppelt die Geschwindigkeit, 110 → 120 °C verdoppelt sie noch einmal, und Verdopplungen multiplizieren sich. Das passt zur Küchenerfahrung: Im Schnellkochtopf sinken die Garzeiten um etwa 60 bis 70 %. Die Stöße selbst werden nur etwa 3 % häufiger.'),
      } as ChoiceItem,
      show: { engine: 'react', reaction: 'no-o3', temp: 120, barrier: 85, panel: 'energies' },
      revealText: b('The box cannot cook, so the panel stands in with a what-if barrier of 85 kJ/mol at 120 °C: for that barrier the share of collisions with enough energy is almost exactly 4 times as big at 120 °C as at 100 °C. The rule is rough. With a barrier of 53 kJ/mol, which doubles the rate near room temperature, the same step would give only 2.4 times, because every factor shrinks slowly as it gets hotter.',
        'Kochen kann die Box nicht, deshalb zeigt das Feld ersatzweise eine Was-wäre-wenn-Barriere von 85 kJ/mol bei 120 °C: Bei dieser Barriere ist der Anteil der Stöße mit genug Energie bei 120 °C fast genau 4-mal so groß wie bei 100 °C. Die Regel ist grob. Mit einer Barriere von 53 kJ/mol, die bei Raumtemperatur die Geschwindigkeit verdoppelt, ergäbe derselbe Schritt nur das 2,4-Fache, weil jeder Faktor langsam schrumpft, wenn es heißer wird.'),
      extra: {
        title: b('Doublings multiply', 'Verdopplungen multiplizieren sich'),
        steps: [
          b('Count the steps of ten degrees: from 100 to 120 °C there are two.', 'Zähle die Schritte von zehn Grad: Von 100 auf 120 °C sind es zwei.'),
          b('Each step doubles the rate. After the first step it is 2 times the starting rate, after the second 2 × 2 = 4 times.', 'Jeder Schritt verdoppelt die Geschwindigkeit. Nach dem ersten Schritt ist sie 2-mal so groß wie am Anfang, nach dem zweiten 2 · 2 = 4-mal.'),
          b('Four times the rate means about a quarter of the time: a stew that needs 2 hours in an open pot needs roughly half an hour.', 'Die vierfache Geschwindigkeit bedeutet etwa ein Viertel der Zeit: Ein Schmorgericht, das im offenen Topf 2 Stunden braucht, braucht ungefähr eine halbe Stunde.'),
          b('Check against the collisions: they become only about 3 % more frequent, so they cannot be the reason.', 'Vergleiche mit den Stößen: Sie werden nur etwa 3 % häufiger, können also nicht der Grund sein.'),
        ],
      },
    },
  ],

  examples: [
    {
      title: b('Milk in the fridge', 'Milch im Kühlschrank'), tag: '4 °C', show: { engine: 'react', reaction: 'no-o3', temp: 4, barrier: 75, panel: 'energies' },
      numbers: [{ v: '75 kJ/mol', label: b('assumed barrier of a reaction that spoils milk', 'angenommene Barriere einer Reaktion, die Milch verdirbt') }, { v: '3 %', label: b('fewer collisions at 4 °C than at 20 °C', 'weniger Stöße bei 4 °C als bei 20 °C') }, { v: '5.9', label: b('times slower at 4 °C than at 20 °C', 'mal langsamer bei 4 °C als bei 20 °C') }],
      body: b('Spoiling is chemistry: reactions in the food and in the microbes living on it. Take one with a barrier of 75 kJ/mol, an assumed but typical size. Cooling from 20 °C to 4 °C makes collisions only 3 % rarer, but it cuts the share with enough energy to about a sixth.',
        'Verderben ist Chemie: Reaktionen im Lebensmittel und in den Mikroben, die darauf leben. Nimm eine mit einer Barriere von 75 kJ/mol, ein angenommener, aber typischer Wert. Abkühlen von 20 °C auf 4 °C macht die Stöße nur 3 % seltener, senkt aber den Anteil mit genug Energie auf etwa ein Sechstel.'),
      soWhat: b('By this estimate, what turns in one day on the table lasts about six days in the fridge. At −18 °C in the freezer the same reaction runs about 100 times more slowly than at 20 °C. It is an estimate for one reaction, not a shelf life for a real food.',
        'Nach dieser Abschätzung hält im Kühlschrank etwa sechs Tage, was auf dem Tisch in einem Tag kippt. Bei −18 °C im Gefrierschrank läuft dieselbe Reaktion etwa 100-mal langsamer ab als bei 20 °C. Das ist eine Abschätzung für eine einzelne Reaktion, keine Haltbarkeit für ein echtes Lebensmittel.'),
    },
    {
      title: b('A glow stick in hot and in cold water', 'Ein Knicklicht in heißem und in kaltem Wasser'), tag: 'H2O2', show: { engine: 'react', reaction: 'no-o3', temp: 40, barrier: 53, panel: 'energies' },
      numbers: [{ v: '4', label: b('times faster at 40 °C than at 20 °C (model)', 'mal schneller bei 40 °C als bei 20 °C (Modell)') }, { v: '5', label: b('times slower at 0 °C than at 20 °C (model)', 'mal langsamer bei 0 °C als bei 20 °C (Modell)') }, { v: '53 kJ/mol', label: b('assumed barrier', 'angenommene Barriere') }],
      body: b('Bend a glow stick and a thin glass tube inside breaks. A hydrogen peroxide solution mixes with a second solution that holds an ester and a dye, and their reaction gives off light instead of heat. So the brightness shows the rate directly. In hot water the stick glows brighter but for a shorter time; in cold water it glows dimly for longer.',
        'Knickt man ein Knicklicht, bricht innen ein dünnes Glasröhrchen. Eine Wasserstoffperoxid-Lösung mischt sich mit einer zweiten Lösung, die einen Ester und einen Farbstoff enthält, und ihre Reaktion gibt Licht statt Wärme ab. Die Helligkeit zeigt also direkt die Geschwindigkeit. In heißem Wasser leuchtet das Knicklicht heller, aber kürzer; in kaltem Wasser leuchtet es schwach und länger.'),
      soWhat: b('The numbers are a model: they assume a barrier of 53 kJ/mol, the size for which the doubling rule fits. Cold does not stop the reaction, it only slows it: a glowing stick put in the freezer still has light left the next evening.',
        'Die Zahlen sind ein Modell: Sie nehmen eine Barriere von 53 kJ/mol an, die Größe, bei der die Verdopplungsregel passt. Kälte hält die Reaktion nicht an, sie bremst sie nur: Ein leuchtendes Knicklicht aus dem Gefrierschrank hat am nächsten Abend noch Licht übrig.'),
    },
    {
      title: b('Where the doubling rule ends', 'Wo die Verdopplungsregel endet'), tag: '×2', show: { engine: 'react', reaction: 'no-o3', temp: 35, barrier: 10, panel: 'energies' },
      numbers: [{ v: '1.14', label: b('times faster per 10 degrees for a barrier of 10 kJ/mol', 'mal schneller pro 10 K bei einer Barriere von 10 kJ/mol') }, { v: '3.7', label: b('times faster per 10 degrees for a barrier of 100 kJ/mol', 'mal schneller pro 10 K bei einer Barriere von 100 kJ/mol') }, { v: '45 °C', label: b('and above: many enzymes begin to unfold', 'und darüber: Viele Enzyme beginnen sich zu entfalten') }],
      body: b('The doubling rule is a rule of thumb, not a law. It fits barriers near 50 kJ/mol near room temperature. Even one and the same barrier does not keep its factor: 53 kJ/mol gives 2.0 times from 25 to 35 °C, but only 1.2 times from 300 to 310 °C. The law behind all these factors is the [[arrhenius]].',
        'Die Verdopplungsregel ist eine Faustregel, kein Gesetz. Sie passt zu Barrieren um 50 kJ/mol in der Nähe der Raumtemperatur. Selbst ein und dieselbe Barriere behält ihren Faktor nicht: 53 kJ/mol ergeben von 25 auf 35 °C das 2,0-Fache, von 300 auf 310 °C aber nur das 1,2-Fache. Das Gesetz hinter all diesen Faktoren ist die [[arrhenius]].'),
      soWhat: b('And sometimes warming slows a reaction down. Enzymes, the catalysts of living cells (unit 23), are folded proteins. From about 45 °C many of them begin to lose their shape, and the reactions they drive slow down or stop. The spread of energies is still there; the helper is gone.',
        'Und manchmal bremst Erwärmen eine Reaktion. Enzyme, die Katalysatoren lebender Zellen (Einheit 23), sind gefaltete Proteine. Ab etwa 45 °C beginnen viele von ihnen ihre Form zu verlieren, und die Reaktionen, die sie antreiben, werden langsamer oder hören auf. Die Energieverteilung ist weiter da; der Helfer fehlt.'),
    },
  ],

  flaw: {
    id: 'u22-flaw', unit: 22, kind: 'flaw', format: 'flaw', evidence: 'transfer', concepts: ['u22.tail'], targets: ['heat-lowers-barrier'],
    prompt: b('Where does this reasoning first go wrong?', 'Wo geht diese Überlegung zum ersten Mal schief?'),
    lines: [
      b('A reaction has an activation energy of 50 kJ/mol. At 25 °C only about 1 collision in 600 million has that much energy.', 'Eine Reaktion hat eine Aktivierungsenergie von 50 kJ/mol. Bei 25 °C hat nur etwa 1 von 600 Millionen Stößen so viel Energie.'),
      b('Warming to 35 °C raises the average energy of the particles by about 3 %.', 'Erwärmen auf 35 °C erhöht die mittlere Energie der Teilchen um etwa 3 %.'),
      b('Warmer particles need less of a push, so at 35 °C the activation energy is only about 48 kJ/mol.', 'Wärmere Teilchen brauchen weniger Anstoß, also beträgt die Aktivierungsenergie bei 35 °C nur noch etwa 48 kJ/mol.'),
      b('Because the barrier is lower, about twice as many collisions get over it, and the rate doubles.', 'Weil die Barriere niedriger ist, kommen etwa doppelt so viele Stöße darüber, und die Geschwindigkeit verdoppelt sich.'),
      b('Keep warming and the barrier keeps shrinking, until at some temperature it is gone and every collision reacts.', 'Erwärmt man weiter, schrumpft die Barriere immer mehr, bis sie bei irgendeiner Temperatur verschwunden ist und jeder Stoß zur Reaktion führt.'),
    ],
    flaw: 2,
    alsoFalse: [3, 4],
    near: [{ step: 1, note: b('Step 2 is fine: the average energy grows with the temperature in kelvin, here from 298 K to 308 K, about 3 %. Look at what the next step does to the barrier.', 'Schritt 2 passt: Die mittlere Energie wächst mit der Temperatur in Kelvin, hier von 298 K auf 308 K, etwa 3 %. Sieh dir an, was der nächste Schritt mit der Barriere macht.') }],
    explain: b('Step 3 is the first wrong step. Step 1 is true: 50 kJ/mol lies far out in the tail. Step 2 is true: about 3 % more average energy. But the activation energy does not change with temperature: it is the energy needed to loosen the old bonds, and it stays 50 kJ/mol. Step 4 reaches a true result for a wrong reason: the rate does about double, because twice as many collisions reach the unchanged barrier. Step 5 only follows from step 3: however hot it gets, the barrier stays, and only a share of the collisions gets over it.',
      'Schritt 3 ist der erste falsche Schritt. Schritt 1 stimmt: 50 kJ/mol liegen weit draußen im Ausläufer. Schritt 2 stimmt: etwa 3 % mehr mittlere Energie. Die Aktivierungsenergie ändert sich aber mit der Temperatur nicht: Sie ist die Energie, die nötig ist, um die alten Bindungen zu lockern, und sie bleibt bei 50 kJ/mol. Schritt 4 kommt aus einem falschen Grund zu einem richtigen Ergebnis: Die Geschwindigkeit verdoppelt sich tatsächlich etwa, weil doppelt so viele Stöße die unveränderte Barriere erreichen. Schritt 5 folgt nur aus Schritt 3: Wie heiß es auch wird, die Barriere bleibt, und nur ein Teil der Stöße kommt darüber.'),
  } as FlawItem,

  deeper: {
    id: 'u22-deeper', unit: 22, kind: 'estimate', format: 'estimate', evidence: 'transfer', concepts: ['u22.rule', 'u22.curve'],
    prompt: b('The thiosulfate experiment from the start: the cross disappeared after 250 s at 20 °C, 125 s at 30 °C and about 65 s at 40 °C. Estimate the time at 60 °C.',
      'Der Thiosulfat-Versuch vom Anfang: Das Kreuz verschwand bei 20 °C nach 250 s, bei 30 °C nach 125 s und bei 40 °C nach etwa 65 s. Schätze die Zeit bei 60 °C.'),
    min: 0, max: 130, step: 1, answer: 17, tolerance: 4, suffix: ' s',
    near: [
      { value: 32, tol: 3, note: b('That is one more halving, which takes you to 50 °C. 60 °C is two steps beyond 40 °C.', 'Das ist eine weitere Halbierung, und die führt zu 50 °C. 60 °C liegen zwei Schritte über 40 °C.') },
      { value: 2, tol: 2, note: b('A straight line through the measurements would hit zero before 60 °C. The time does not fall by a fixed amount per step: it halves.', 'Eine Gerade durch die Messwerte wäre schon vor 60 °C bei null. Die Zeit sinkt nicht pro Schritt um einen festen Betrag: Sie halbiert sich.') },
    ],
    explain: b('About 16 to 18 s. The time halves for every 10 degrees: 65 s at 40 °C, about 32 s at 50 °C, about 16 s at 60 °C. A barrier of 53 kJ/mol, which fits the measured doubling, gives about 18 s, a little more, because the factor per 10 degrees shrinks slowly as it gets hotter. Both are estimates: the source reports measurements only up to 40 °C.',
      'Etwa 16 bis 18 s. Die Zeit halbiert sich alle 10 K: 65 s bei 40 °C, etwa 32 s bei 50 °C, etwa 16 s bei 60 °C. Eine Barriere von 53 kJ/mol, die zur gemessenen Verdopplung passt, ergibt etwa 18 s, also etwas mehr, weil der Faktor pro 10 K langsam schrumpft, wenn es heißer wird. Beides sind Schätzungen: Die Quelle nennt Messwerte nur bis 40 °C.'),
  } as EstimateItem,

  explain: {
    prompt: b('In your own words: why does a reaction run so much faster when it is only ten degrees warmer?', 'In eigenen Worten: Warum läuft eine Reaktion so viel schneller ab, wenn es nur zehn Grad wärmer ist?'),
    ideas: [
      { id: 'spread', concept: 'u22.distribution', idea: b('At one temperature the particles have very different energies: most are middling, a few are very fast', 'Bei einer Temperatur haben die Teilchen ganz unterschiedliche Energien: die meisten mittlere, einige wenige sehr hohe'),
        contra: ALL_SAME, en: SPREAD_EN, de: SPREAD_DE },
      { id: 'tail', concept: 'u22.tail', idea: b('Warming makes the share of collisions with at least the activation energy much bigger; the barrier itself stays the same', 'Erwärmen macht den Anteil der Stöße mit mindestens der Aktivierungsenergie viel größer; die Barriere selbst bleibt gleich'),
        contra: HEAT_LOWERS, en: TAIL_EN, de: TAIL_DE },
      { id: 'notfreq', concept: 'u22.not-frequency', idea: b('The particles collide only slightly more often (about 2 % per 10 degrees): that is not the reason', 'Die Teilchen stoßen nur wenig häufiger zusammen (etwa 2 % pro 10 K): Das ist nicht der Grund'),
        contra: TWICE_OFTEN, en: NOTFREQ_EN, de: NOTFREQ_DE },
      { id: 'rule', concept: 'u22.rule', idea: b('Rule of thumb: 10 degrees warmer, about twice as fast (for barriers near 50 kJ/mol)', 'Faustregel: 10 K wärmer, etwa doppelt so schnell (bei Barrieren um 50 kJ/mol)'),
        en: RULE_EN, de: RULE_DE },
      { id: 'size', concept: 'u22.barrier-size', idea: b('The higher the barrier, the more strongly the rate depends on temperature', 'Je höher die Barriere, desto stärker hängt die Geschwindigkeit von der Temperatur ab'),
        en: SIZE_EN, de: SIZE_DE },
    ] as Idea[],
    tightened: b('At any one temperature the particles have very different energies: most are middling, and a few are very fast. Only collisions with at least the activation energy lead to a reaction, and warming makes the share of collisions with enough energy much larger, while the barrier itself stays the same. The particles collide only about 2 % more often when it is 10 degrees warmer, so more frequent collisions are not the reason. For barriers near 50 kJ/mol the rate about doubles for every 10 degrees, a rule of thumb. The higher the barrier, the more strongly the rate depends on temperature.',
      'Bei einer Temperatur haben die Teilchen ganz unterschiedliche Energien: Die meisten liegen im mittleren Bereich, einige wenige sind sehr schnell. Nur Stöße mit mindestens der Aktivierungsenergie führen zur Reaktion, und beim Erwärmen wächst der Anteil der Stöße mit genug Energie stark, während die Barriere gleich bleibt. Die Teilchen stoßen bei 10 K mehr nur etwa 2 % häufiger zusammen, also sind häufigere Stöße nicht der Grund. Bei Barrieren um 50 kJ/mol verdoppelt sich die Geschwindigkeit etwa alle 10 K, eine Faustregel (RGT-Regel). Je höher die Barriere, desto stärker hängt die Geschwindigkeit von der Temperatur ab.'),
  },

  terms: ['energy-distribution', 'arrhenius', 'activation-energy', 'reaction-rate', 'collision-theory'],

  readings: [
    {
      lang: 'en', kind: 'quick',
      title: b('Effect of temperature on rates of reaction', 'Effect of temperature on rates of reaction'), source: 'chemguide (14–16)',
      url: 'https://www.chemguide.co.uk/14to16/rates/temperature.html',
      lookFor: [
        b('The thiosulfate times it reports: about 250 s at 20 °C and 125 s at 30 °C. Are they the numbers of this unit\'s puzzle?', ''),
        b('It says the collision rate rises by “just under 2 %” for 10 °C. Which number did this unit give for 20 to 30 °C?', ''),
        b('Why does it warn against taking the doubling rule literally (9 °C, 11 °C)? Compare with the third example, “Where the doubling rule ends”.', ''),
      ],
    },
    {
      lang: 'en', kind: 'deeper',
      title: b('Collision Theory', 'Collision Theory'), source: 'OpenStax Chemistry 2e, section 12.5',
      url: 'https://openstax.org/books/chemistry-2e/pages/12-5-collision-theory',
      lookFor: [
        b('Figure 12.15(b): one activation energy, two temperatures. Which shaded area is the “tail beyond the barrier” of this unit?', ''),
        b('The Arrhenius equation k = A·e^(−Ea/RT): which part is the share of collisions with enough energy, and what does the factor A stand for?', ''),
        b('Example 12.13 finds an activation energy of about 180 kJ/mol for hydrogen iodide. Should its rate respond to 10 degrees more strongly or more weakly than a reaction with 50 kJ/mol?', ''),
      ],
    },
    {
      lang: 'de', kind: 'quick',
      title: b('RGT-Regel', 'RGT-Regel'), source: 'Lernhelfer Schülerlexikon',
      url: 'https://www.lernhelfer.de/schuelerlexikon/chemie/artikel/rgt-regel',
      lookFor: [
        b('', '„Verdoppelt bis vervierfacht“ pro 10 K: Welche Barriere aus dieser Einheit passt zum Faktor 2, welche fast zum Faktor 4?'),
        b('', 'Der Artikel nennt Reaktionen, die 20 bis 30 K für eine Verdopplung brauchen, und andere, denen 5 K genügen. Welche davon haben die höhere Barriere?'),
        b('', 'Wie beschreibt der Artikel die Energieverteilung der Teilchen? Vergleiche mit dem Bild vom Ausläufer jenseits der Barriere.'),
      ],
    },
  ],

  misconceptions: [
    { id: 'heat-lowers-barrier', name: b('Heating lowers the activation energy', 'Erwärmen senkt die Aktivierungsenergie') },
    { id: 'rate-from-collision-frequency', name: b('Reactions run faster when warm mainly because the particles collide more often', 'Reaktionen laufen in der Wärme vor allem deshalb schneller ab, weil die Teilchen häufiger zusammenstoßen') },
    { id: 'all-same-speed', name: b('At one temperature all particles have the same speed and energy', 'Bei einer Temperatur haben alle Teilchen dieselbe Geschwindigkeit und Energie') },
  ],

  glossary: {
    'energy-distribution': {
      en: 'energy distribution', de: 'Energieverteilung', unit: 22,
      def: { en: 'How the particles of a substance share the energy at one temperature: most have a middling energy, a few very little and a few very much. Its curve is the Maxwell–Boltzmann distribution. Temperature measures the average.',
        de: 'Wie sich die Energie bei einer Temperatur auf die Teilchen eines Stoffes verteilt: Die meisten haben eine mittlere Energie, einige sehr wenig und einige wenige sehr viel. Ihre Kurve ist die Maxwell-Boltzmann-Verteilung. Die Temperatur misst den Durchschnitt.' },
      falseFriend: { en: 'German: "Energieverteilung" or "Maxwell-Boltzmann-Verteilung".', de: 'Auch: Maxwell-Boltzmann-Verteilung; englisch „energy distribution“.' },
    },
    arrhenius: {
      en: 'Arrhenius equation', de: 'Arrhenius-Gleichung', unit: 22,
      def: { en: 'The law behind the tail: the share of collisions with at least the activation energy Ea is e^(−Ea ÷ (R·T)), with T in kelvin and R = 8.314 J/(mol·K), and the rate grows in step with this share. For 10 kJ/mol = 10 000 J/mol at 25 °C (298 K): 10 000 ÷ (8.314 × 298) = 4.0, and e^(−4.0) = 0.018, that is 1.8 %.',
        de: 'Das Gesetz hinter dem Ausläufer: Der Anteil der Stöße mit mindestens der Aktivierungsenergie Ea ist e^(−Ea : (R·T)), mit T in Kelvin und R = 8,314 J/(mol·K), und die Reaktionsgeschwindigkeit wächst im gleichen Maß wie dieser Anteil. Für 10 kJ/mol = 10 000 J/mol bei 25 °C (298 K): 10 000 : (8,314 · 298) = 4,0, und e^(−4,0) = 0,018, also 1,8 %.' },
    },
  },
};
