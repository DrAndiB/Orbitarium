// Review bank for unit 23 (catalysts): three or more variants per concept (predict, why, transfer), every trap
// option tagged.
// Numbers: kinetics.ts, as in the header of unit23.ts. Hydrogen peroxide: Ea 75 kJ/mol without catalyst, 56 with
// iodide, 49 on platinum, about 8 with catalase; ΔH −196.1 kJ/mol as written; e^(−Ea/RT) at 25 °C: 1 in 1.4 × 10¹³,
// 1 in 6.5 × 10⁹, 1 in 3.8 × 10⁸, 1 in 25. speedup at 25 °C: 2100 times for 75 → 56; 3200 times for any drop of
// 20 kJ/mol (100 → 80, 50 → 30); 1.5 times per 1 kJ/mol. Way back over the hump: 271 kJ/mol without catalyst, 252 with
// iodide. thermo.ts: H₂ + ½ O₂ → H₂O(l) −285.8 kJ/mol ('h2-burn-l' ÷ 2).
// Statements from outside the app, NOT FETCHED (quoted from memory of general-chemistry textbooks; check before
// release): manganese dioxide catalyses the breakdown of hydrogen peroxide and can be filtered off unchanged;
// plant oils are hardened with hydrogen on finely divided nickel; hydrogen and oxygen react on platinum at room
// temperature (Döbereiner's lighter, 1823); washing powders contain enzymes that break down protein and fat stains
// at 30 to 40 °C; chlorine atoms break down stratospheric ozone in the cycle Cl + O₃ → ClO + O₂, ClO + O → Cl + O₂;
// one enzyme, carbonic anhydrase, speeds up CO₂ + H₂O ⇌ H₂CO₃ in both directions (tissues and lungs).
import type { Bi } from '../../i18n';
import type { Item } from '../items';

const b = (en: string, de: string): Bi => ({ en, de });

export const BANK_U23: Item[] = [
  // ---------- u23.lower ----------
  { id: 'i23a', unit: 23, kind: 'choice', format: 'predict', withConfidence: true, concepts: ['u23.lower'], targets: ['catalyst-adds-energy', 'catalyst-changes-dh'],
    prompt: b('Iodide ions are added to hydrogen peroxide. How does the reaction profile with iodide differ from the one without?', 'Zu Wasserstoffperoxid werden Iodid-Ionen gegeben. Wie unterscheidet sich das Energiediagramm mit Iodid von dem ohne?'),
    options: [
      { text: b('The start lies higher: the molecules have been given energy', 'Der Anfang liegt höher: Die Moleküle haben Energie bekommen'), mis: 'catalyst-adds-energy' },
      { text: b('The end lies lower: more energy is given out', 'Das Ende liegt tiefer: Es wird mehr Energie abgegeben'), mis: 'catalyst-changes-dh' },
      { text: b('The hump is lower: start and end are where they were', 'Der Berg ist niedriger: Anfang und Ende liegen, wo sie lagen'), correct: true },
      { text: b('The hump is gone: every collision now succeeds', 'Der Berg ist weg: Jetzt ist jeder Stoß erfolgreich') },
    ],
    explain: b('Only the hump differs: 56 kJ/mol with iodide against 75 kJ/mol without. The molecules start with the same energy and the products end at the same level. A hump remains, so most collisions are still plain bounces.', 'Nur der Berg ist anders: 56 kJ/mol mit Iodid gegenüber 75 kJ/mol ohne. Die Moleküle beginnen mit derselben Energie, und die Produkte liegen auf demselben Niveau. Ein Berg bleibt, also sind die meisten Stöße weiterhin bloße Abpraller.') },
  { id: 'i23b', unit: 23, kind: 'choice', format: 'why', evidence: 'explain', withConfidence: true, concepts: ['u23.lower'], targets: ['catalyst-adds-energy'],
    prompt: b('A trace of a catalyst makes a reaction run much faster at the same temperature. What is the best explanation?', 'Eine Spur eines Katalysators lässt eine Reaktion bei gleicher Temperatur viel schneller ablaufen. Was ist die beste Erklärung?'),
    options: [
      { text: b('It opens a route in other steps, with a lower activation energy', 'Er eröffnet einen Weg über andere Schritte, mit niedrigerer Aktivierungsenergie'), correct: true },
      { text: b('It passes some of its own energy on to the reacting molecules', 'Er gibt einen Teil seiner eigenen Energie an die reagierenden Moleküle weiter'), mis: 'catalyst-adds-energy' },
      { text: b('It makes the molecules move faster, as warming would', 'Er macht die Moleküle schneller, so wie Erwärmen es täte'), mis: 'catalyst-adds-energy' },
      { text: b('It pushes the molecules together, so that they collide far more often', 'Er drückt die Moleküle zusammen, sodass sie viel häufiger zusammenstoßen') },
    ],
    explain: b('The molecules are exactly as fast as before: the temperature is the same. What is new is a route. On it the reaction runs in different steps, in which the [[catalyst]] takes part, and the barrier of these steps is lower.', 'Die Moleküle sind genauso schnell wie vorher: Die Temperatur ist dieselbe. Neu ist ein Weg. Auf ihm läuft die Reaktion in anderen Schritten ab, an denen der [[catalyst]] beteiligt ist, und die Barriere dieser Schritte ist niedriger.') },
  { id: 'i23c', unit: 23, kind: 'choice', format: 'predict', evidence: 'transfer', withConfidence: true, concepts: ['u23.lower', 'u23.not-consumed'], targets: ['catalyst-adds-energy', 'catalyst-used-up'],
    prompt: b('Liquid plant oil and hydrogen gas hardly react with each other, even when warm. With finely divided nickel in the mixture they react readily at the same temperature, and the oil turns into solid fat. What does the nickel do?', 'Flüssiges Pflanzenöl und Wasserstoffgas reagieren kaum miteinander, auch nicht in der Wärme. Mit fein verteiltem Nickel im Gemisch reagieren sie bei derselben Temperatur bereitwillig, und aus dem Öl wird festes Fett. Was macht das Nickel?'),
    options: [
      { text: b('It heats the hydrogen at its surface until the molecules are fast enough', 'Es erhitzt den Wasserstoff an seiner Oberfläche, bis die Moleküle schnell genug sind'), mis: 'catalyst-adds-energy' },
      { text: b('It joins the oil and ends up in the fat, which is why the fat is solid', 'Es verbindet sich mit dem Öl und steckt am Ende im Fett, deshalb ist das Fett fest'), mis: 'catalyst-used-up' },
      { text: b('It thins the oil, so that the hydrogen can mix with it more easily', 'Es macht das Öl dünnflüssiger, sodass sich der Wasserstoff leichter untermischt') },
      { text: b('The molecules settle on its surface, where a route with a lower barrier is open', 'Die Moleküle setzen sich auf seine Oberfläche, wo ein Weg mit niedrigerer Barriere offen ist'), correct: true },
    ],
    explain: b('Nickel is a catalyst here. Hydrogen and oil molecules settle on the metal surface, where the bond in the hydrogen molecule is loosened: a route with a lower barrier. The fat leaves the surface, and the nickel is filtered off afterwards, unchanged.', 'Nickel ist hier ein Katalysator. Wasserstoff- und Ölmoleküle setzen sich auf die Metalloberfläche, wo die Bindung im Wasserstoffmolekül gelockert wird: ein Weg mit niedrigerer Barriere. Das Fett löst sich von der Oberfläche, und das Nickel wird danach unverändert abfiltriert.') },

  // ---------- u23.not-consumed ----------
  { id: 'i23d', unit: 23, kind: 'choice', format: 'predict', withConfidence: true, concepts: ['u23.not-consumed'], targets: ['catalyst-used-up'],
    prompt: b('0.5 g of manganese dioxide, a black powder, is stirred into a hydrogen peroxide solution. It foams strongly. When the foaming has stopped, the powder is filtered off, dried and weighed. What is its mass?', '0,5 g Mangandioxid (Braunstein), ein schwarzes Pulver, werden in eine Wasserstoffperoxid-Lösung gerührt. Es schäumt stark. Als das Schäumen aufgehört hat, wird das Pulver abfiltriert, getrocknet und gewogen. Welche Masse hat es?'),
    options: [
      { text: b('0.5 g: it is a catalyst and is all still there', '0,5 g: Es ist ein Katalysator und noch vollständig da'), correct: true },
      { text: b('About 0.25 g: half of it was used up in the foaming', 'Etwa 0,25 g: Die Hälfte wurde beim Schäumen verbraucht'), mis: 'catalyst-used-up' },
      { text: b('Nothing is left: the foaming stopped when it ran out', 'Es ist nichts übrig: Das Schäumen hörte auf, als es aufgebraucht war'), mis: 'catalyst-used-up' },
      { text: b('About 1 g: the oxygen from the peroxide is now in the powder', 'Etwa 1 g: Der Sauerstoff aus dem Peroxid steckt jetzt im Pulver') },
    ],
    explain: b('0.5 g. The foaming stopped because the peroxide ran out, not the powder. A catalyst takes part in the reaction and is formed again each time, so the same powder would set off the next portion of peroxide just as well.', '0,5 g. Das Schäumen hörte auf, weil das Peroxid aufgebraucht war, nicht das Pulver. Ein Katalysator nimmt an der Reaktion teil und wird jedes Mal zurückgebildet, deshalb würde dasselbe Pulver die nächste Portion Peroxid genauso zum Schäumen bringen.') },
  { id: 'i23e', unit: 23, kind: 'choice', format: 'why', evidence: 'explain', withConfidence: true, concepts: ['u23.not-consumed'], targets: ['catalyst-used-up'],
    prompt: b('Why can a trace of a catalyst convert a large amount of a starting substance?', 'Warum kann eine Spur eines Katalysators eine große Menge eines Edukts umsetzen?'),
    options: [
      { text: b('It is used up like the rest, but far more slowly', 'Er wird verbraucht wie alles andere, nur viel langsamer'), mis: 'catalyst-used-up' },
      { text: b('It acts from a distance and never touches the molecules', 'Er wirkt aus der Ferne und berührt die Moleküle nie') },
      { text: b('Each catalyst particle is set free again and serves the next molecule', 'Jedes Katalysator-Teilchen wird wieder frei und bedient das nächste Molekül'), correct: true },
      { text: b('Once started, the reaction no longer needs the catalyst', 'Einmal gestartet, braucht die Reaktion den Katalysator nicht mehr') },
    ],
    explain: b('A catalyst particle does take part: it holds a molecule for a moment or reacts with it. But at the end of the route it is back as it was and ready for the next molecule, again and again. Take the catalyst out and the reaction falls back to its slow route.', 'Ein Katalysator-Teilchen macht bei der Reaktion mit: Es hält ein Molekül kurz fest oder reagiert mit ihm. Am Ende des Wegs ist es aber wieder wie vorher und bereit für das nächste Molekül, immer wieder. Nimmt man den Katalysator heraus, fällt die Reaktion auf ihren langsamen Weg zurück.') },
  { id: 'i23f', unit: 23, kind: 'choice', format: 'predict', evidence: 'transfer', withConfidence: true, concepts: ['u23.not-consumed', 'u23.lower'], targets: ['catalyst-used-up'],
    prompt: b('In the stratosphere ozone is broken down in two steps: Cl + {{O3}} → ClO + {{O2}}, then ClO + O → Cl + {{O2}}. Which particle is the catalyst?', 'In der Stratosphäre wird Ozon in zwei Schritten abgebaut: Cl + {{O3}} → ClO + {{O2}}, dann ClO + O → Cl + {{O2}}. Welches Teilchen ist der Katalysator?'),
    options: [
      { text: b('{{O3}}: it is there at the start and gone at the end', '{{O3}}: Es ist am Anfang da und am Ende weg') },
      { text: b('Cl: it is used in step 1 and formed again in step 2', 'Cl: Es wird in Schritt 1 gebraucht und in Schritt 2 zurückgebildet'), correct: true },
      { text: b('ClO: it forms in step 1 and is used up in step 2', 'ClO: Es entsteht in Schritt 1 und wird in Schritt 2 verbraucht'), mis: 'catalyst-used-up' },
      { text: b('{{O2}}: it comes out of both steps', '{{O2}}: Es entsteht in beiden Schritten') },
    ],
    explain: b('The chlorine atom. Added up, the two steps give {{O3}} + O → 2 {{O2}}: chlorine does not appear, because it goes in and comes out again. That is the mark of a catalyst, and it is why one chlorine atom can destroy a great many ozone molecules. ClO only exists in between; {{O3}} is a starting substance and {{O2}} the product.', 'Das Chloratom. Zusammengezählt ergeben die beiden Schritte {{O3}} + O → 2 {{O2}}: Chlor kommt nicht vor, weil es hineingeht und wieder herauskommt. Daran erkennt man einen Katalysator, und deshalb kann ein Chloratom sehr viele Ozonmoleküle zerstören. ClO gibt es nur zwischendurch; {{O3}} ist ein Edukt und {{O2}} das Produkt.') },
  { id: 'i23s', unit: 23, kind: 'estimate', format: 'estimate', concepts: ['u23.not-consumed'], targets: ['catalyst-used-up'],
    prompt: b('A Reaction Box holds 20 hydrogen peroxide molecules and 4 iodide ions. It runs until all 20 peroxide molecules have reacted. How many iodide ions are in the box then?', 'Eine Reaktionsbox enthält 20 Wasserstoffperoxid-Moleküle und 4 Iodid-Ionen. Sie läuft, bis alle 20 Peroxid-Moleküle reagiert haben. Wie viele Iodid-Ionen sind dann in der Box?'),
    min: 0, max: 24, step: 1, answer: 4, tolerance: 0, suffix: '',
    near: [
      { value: 0, tol: 0, note: b('That would be a starting substance. A catalyst is formed again each time it has taken part.', 'Das wäre ein Edukt. Ein Katalysator wird jedes Mal zurückgebildet, wenn er beteiligt war.') },
      { value: 24, tol: 0, note: b('The peroxide has become water and oxygen, not iodide. The iodide ions are neither used up nor made.', 'Aus dem Peroxid sind Wasser und Sauerstoff geworden, kein Iodid. Die Iodid-Ionen werden weder verbraucht noch neu gebildet.') },
    ],
    explain: b('4. The 20 peroxide molecules have become 20 water molecules and 10 oxygen molecules. Each iodide ion has taken part several times and come out unchanged each time.', '4. Aus den 20 Peroxid-Molekülen sind 20 Wassermoleküle und 10 Sauerstoffmoleküle geworden. Jedes Iodid-Ion war mehrmals beteiligt und ist jedes Mal unverändert daraus hervorgegangen.') },

  // ---------- u23.same-dh ----------
  { id: 'i23g', unit: 23, kind: 'choice', format: 'predict', withConfidence: true, concepts: ['u23.same-dh'], targets: ['catalyst-changes-dh', 'catalyst-adds-energy'],
    prompt: b('In a closed bottle 2 mol of hydrogen peroxide break down over many months and give out 196 kJ in all. The same amount breaks down within seconds when catalase is added. How much energy is given out then?', 'In einer verschlossenen Flasche zerfallen 2 mol Wasserstoffperoxid über viele Monate und geben dabei insgesamt 196 kJ ab. Dieselbe Menge zerfällt mit Katalase innerhalb von Sekunden. Wie viel Energie wird dann abgegeben?'),
    options: [
      { text: b('Far more than 196 kJ: a fast reaction gives out more', 'Viel mehr als 196 kJ: Eine schnelle Reaktion gibt mehr ab'), mis: 'catalyst-changes-dh' },
      { text: b('Less than 196 kJ: the lower hump leaves less to give out', 'Weniger als 196 kJ: Der niedrigere Berg lässt weniger zum Abgeben übrig'), mis: 'catalyst-changes-dh' },
      { text: b('196 kJ plus the energy that the catalase supplies', '196 kJ und dazu die Energie, die die Katalase liefert'), mis: 'catalyst-adds-energy' },
      { text: b('196 kJ: the same amount, only in a much shorter time', '196 kJ: dieselbe Menge, nur in viel kürzerer Zeit'), correct: true },
    ],
    explain: b('196 kJ. Start (hydrogen peroxide) and end (water and oxygen) are the same, so ΔH is the same. The solution does get warmer with catalase, but only because the same heat arrives in seconds and has no time to escape.', '196 kJ. Anfang (Wasserstoffperoxid) und Ende (Wasser und Sauerstoff) sind dieselben, also ist ΔH dasselbe. Die Lösung wird mit Katalase zwar wärmer, aber nur, weil dieselbe Wärme in Sekunden frei wird und keine Zeit hat zu entweichen.') },
  { id: 'i23h', unit: 23, kind: 'choice', format: 'why', evidence: 'explain', withConfidence: true, concepts: ['u23.same-dh'], targets: ['catalyst-changes-dh'],
    prompt: b('Why can a catalyst not change the ΔH of a reaction?', 'Warum kann ein Katalysator das ΔH einer Reaktion nicht ändern?'),
    options: [
      { text: b('ΔH depends only on start and end, and a catalyst changes only the route', 'ΔH hängt nur von Anfang und Ende ab, und ein Katalysator ändert nur den Weg'), correct: true },
      { text: b('It does change it: a lower hump means a smaller ΔH', 'Er ändert es doch: Ein niedrigerer Berg bedeutet ein kleineres ΔH'), mis: 'catalyst-changes-dh' },
      { text: b('Too little catalyst is present to make a measurable difference', 'Es ist zu wenig Katalysator da, um einen messbaren Unterschied zu machen') },
      { text: b('ΔH is fixed by the temperature, which stays the same', 'ΔH wird von der Temperatur festgelegt, und die bleibt gleich') },
    ],
    explain: b('ΔH is the difference in level between products and starting substances, whatever the route between them (unit 18). A catalyst leaves both levels where they are and changes only the hump in between. The amount of catalyst has nothing to do with it.', 'ΔH ist der Niveauunterschied zwischen Produkten und Edukten, egal auf welchem Weg (Einheit 18). Ein Katalysator lässt beide Niveaus, wo sie sind, und ändert nur den Berg dazwischen. Mit der Menge des Katalysators hat das nichts zu tun.') },
  { id: 'i23i', unit: 23, kind: 'choice', format: 'predict', evidence: 'transfer', withConfidence: true, concepts: ['u23.same-dh', 'u23.lower'], targets: ['catalyst-changes-dh', 'catalyst-adds-energy'],
    prompt: b('Hydrogen and oxygen can stand mixed at room temperature for years without reacting. On platinum they react at once; a lighter built around 1823 used this. In a flame, forming 1 mol of liquid water gives out 286 kJ. How much is it on platinum?', 'Wasserstoff und Sauerstoff können bei Raumtemperatur jahrelang gemischt stehen, ohne zu reagieren. An Platin reagieren sie sofort; ein Feuerzeug aus der Zeit um 1823 nutzte das. In einer Flamme werden bei der Bildung von 1 mol flüssigem Wasser 286 kJ frei. Wie viel ist es an Platin?'),
    options: [
      { text: b('Much less: without a flame hardly any energy is set free', 'Viel weniger: Ohne Flamme wird kaum Energie frei'), mis: 'catalyst-changes-dh' },
      { text: b('286 kJ: hydrogen and oxygen in, water out, as in the flame', '286 kJ: Wasserstoff und Sauerstoff hinein, Wasser heraus, wie in der Flamme'), correct: true },
      { text: b('More: the platinum adds the energy that the spark would give', 'Mehr: Das Platin gibt die Energie dazu, die sonst der Funke liefert'), mis: 'catalyst-adds-energy' },
      { text: b('None: on platinum the reaction takes in heat', 'Keine: An Platin nimmt die Reaktion Wärme auf'), mis: 'catalyst-changes-dh' },
    ],
    explain: b('286 kJ per mol of water, as in the flame: same start, same end. Platinum supplies no energy. It opens a route with a barrier so low that room temperature is enough, and the heat of the reaction then made the platinum glow and lit the gas.', '286 kJ pro mol Wasser, wie in der Flamme: derselbe Anfang, dasselbe Ende. Platin liefert keine Energie. Es eröffnet einen Weg mit so niedriger Barriere, dass Raumtemperatur genügt, und die Reaktionswärme brachte dann das Platin zum Glühen und entzündete das Gas.') },
  { id: 'i23t', unit: 23, kind: 'choice', format: 'odd', concepts: ['u23.same-dh', 'u23.lower'],
    prompt: b('A catalyst is added to a reaction mixture at constant temperature. Three of these stay as they were. Which one changes?', 'Zu einem Reaktionsgemisch wird bei gleichbleibender Temperatur ein Katalysator gegeben. Drei dieser Größen bleiben, wie sie waren. Welche ändert sich?'),
    options: [
      { text: b('The energy given out per mole (ΔH)', 'Die pro Mol abgegebene Energie (ΔH)') },
      { text: b('The products that form', 'Die Produkte, die entstehen') },
      { text: b('The barrier of the route the reaction takes', 'Die Barriere des Wegs, den die Reaktion nimmt'), correct: true },
      { text: b('The spread of the collision energies', 'Die Verteilung der Stoßenergien') },
    ],
    explain: b('The barrier of the route taken: the reaction now mostly runs over a lower hump. ΔH and the products belong to start and end, and the spread of the collision energies belongs to the temperature. None of these three changes.', 'Die Barriere des genommenen Wegs: Die Reaktion läuft jetzt überwiegend über einen niedrigeren Berg ab. ΔH und die Produkte gehören zu Anfang und Ende, und die Verteilung der Stoßenergien gehört zur Temperatur. Keine dieser drei Größen ändert sich.') },

  // ---------- u23.fraction ----------
  { id: 'i23j', unit: 23, kind: 'choice', format: 'predict', withConfidence: true, concepts: ['u23.fraction'], targets: ['every-collision-reacts'],
    prompt: b('A catalyst takes the barrier of a reaction from 75 to 56 kJ/mol, about a quarter less. The temperature stays at 25 °C. What happens to the share of collisions with enough energy?', 'Ein Katalysator bringt die Barriere einer Reaktion von 75 auf 56 kJ/mol, etwa ein Viertel weniger. Die Temperatur bleibt bei 25 °C. Was passiert mit dem Anteil der Stöße mit genug Energie?'),
    options: [
      { text: b('It stays the same: the temperature has not changed', 'Er bleibt gleich: Die Temperatur hat sich nicht geändert') },
      { text: b('It grows by about a quarter, like the drop in the barrier', 'Er wächst um etwa ein Viertel, so wie die Barriere gesunken ist') },
      { text: b('It becomes about 2000 times as big', 'Er wird etwa 2000-mal so groß'), correct: true },
      { text: b('It rises to 100 %: with a catalyst every collision succeeds', 'Er steigt auf 100 %: Mit Katalysator ist jeder Stoß erfolgreich'), mis: 'every-collision-reacts' },
    ],
    explain: b('About 2000 times as big: 1 collision in 6.5 billion instead of 1 in 14 trillion. The barrier lies far out where hard collisions are very rare, and there every step towards lower energies multiplies the share. Even so, nearly all collisions are still plain bounces.', 'Etwa 2000-mal so groß: 1 von 6,5 Milliarden Stößen statt 1 von 14 Billionen. Die Barriere liegt weit draußen, wo heftige Stöße sehr selten sind, und dort vervielfacht jeder Schritt zu niedrigeren Energien den Anteil. Trotzdem sind fast alle Stöße weiterhin bloße Abpraller.') },
  { id: 'i23k', unit: 23, kind: 'choice', format: 'why', evidence: 'explain', withConfidence: true, concepts: ['u23.fraction'], targets: ['catalyst-adds-energy'],
    prompt: b('The collisions are no harder with a catalyst than without. Why do so many more of them lead to a reaction?', 'Mit Katalysator sind die Stöße nicht heftiger als ohne. Warum führen trotzdem so viel mehr von ihnen zur Reaktion?'),
    options: [
      { text: b('The catalyst tops up the energy of the collisions that fall short', 'Der Katalysator füllt die Energie der Stöße auf, denen etwas fehlt'), mis: 'catalyst-adds-energy' },
      { text: b('Gentler collisions are far more common, and now they are enough', 'Schwächere Stöße sind viel häufiger, und jetzt genügen sie'), correct: true },
      { text: b('The catalyst particles collide with each other and react in their place', 'Die Katalysator-Teilchen stoßen miteinander zusammen und reagieren an ihrer Stelle') },
      { text: b('With a catalyst the particles no longer need to collide at all', 'Mit Katalysator müssen die Teilchen gar nicht mehr zusammenstoßen') },
    ],
    explain: b('The spread of collision energies is the same: many gentle collisions, very few hard ones (unit 22). A lower barrier is reached by collisions that are much more common. At 25 °C every single kJ/mol less makes the share about 1.5 times as big.', 'Die Verteilung der Stoßenergien ist dieselbe: viele schwache Stöße, sehr wenige heftige (Einheit 22). Eine niedrigere Barriere wird von Stößen erreicht, die viel häufiger sind. Bei 25 °C macht jedes einzelne kJ/mol weniger den Anteil etwa 1,5-mal so groß.') },
  { id: 'i23l', unit: 23, kind: 'choice', format: 'predict', evidence: 'transfer', withConfidence: true, concepts: ['u23.fraction'],
    prompt: b('Two reactions at 25 °C each get a catalyst that lowers the barrier by 20 kJ/mol: reaction X from 100 to 80 kJ/mol, reaction Y from 50 to 30 kJ/mol. By the model of the collision energies, which gains more speed?', 'Zwei Reaktionen bei 25 °C bekommen je einen Katalysator, der die Barriere um 20 kJ/mol senkt: Reaktion X von 100 auf 80 kJ/mol, Reaktion Y von 50 auf 30 kJ/mol. Welche wird nach dem Modell der Stoßenergien stärker beschleunigt?'),
    options: [
      { text: b('X: a fifth of a high barrier is the bigger step', 'X: Ein Fünftel einer hohen Barriere ist der größere Schritt') },
      { text: b('Y: its barrier falls by 40 %, that of X by only 20 %', 'Y: Ihre Barriere sinkt um 40 %, die von X nur um 20 %') },
      { text: b('Both alike: about 3000 times, because the drop is the same', 'Beide gleich: etwa 3000-mal, weil die Senkung dieselbe ist'), correct: true },
      { text: b('Neither: at 25 °C both barriers are still too high', 'Keine: Bei 25 °C sind beide Barrieren immer noch zu hoch') },
    ],
    explain: b('Both become about 3000 times as fast. At one temperature every kJ/mol less multiplies the share of collisions with enough energy by the same factor, wherever the barrier started. Y is still by far the faster reaction, as it was before: its barrier is lower.', 'Beide werden etwa 3000-mal so schnell. Bei einer Temperatur vervielfacht jedes kJ/mol weniger den Anteil der Stöße mit genug Energie um denselben Faktor, egal wo die Barriere vorher lag. Y bleibt trotzdem die viel schnellere Reaktion, wie vorher schon: Ihre Barriere ist niedriger.') },

  // ---------- u23.enzymes ----------
  { id: 'i23m', unit: 23, kind: 'choice', format: 'predict', withConfidence: true, concepts: ['u23.enzymes'], targets: ['catalyst-used-up'],
    prompt: b('A drop of hydrogen peroxide is put on a piece of raw liver and on a piece of liver that was boiled for ten minutes. What happens?', 'Ein Tropfen Wasserstoffperoxid kommt auf ein Stück rohe Leber und auf ein Stück Leber, das zehn Minuten gekocht wurde. Was passiert?'),
    options: [
      { text: b('Both foam alike: boiling does not remove the catalase', 'Beide schäumen gleich: Kochen entfernt die Katalase nicht') },
      { text: b('The raw piece foams, the boiled one hardly at all', 'Das rohe Stück schäumt, das gekochte kaum'), correct: true },
      { text: b('The boiled piece foams more: warmth speeds up reactions', 'Das gekochte Stück schäumt stärker: Wärme beschleunigt Reaktionen') },
      { text: b('Neither foams: the catalase was used up while the animal lived', 'Keines schäumt: Die Katalase wurde verbraucht, als das Tier lebte'), mis: 'catalyst-used-up' },
    ],
    explain: b('Only the raw liver foams. Catalase is an [[enzyme]], a folded protein with a pocket that fits hydrogen peroxide. Boiling unfolds the protein for good, and with the pocket the lower route is gone. Both pieces are at room temperature again when the drop falls.', 'Nur die rohe Leber schäumt. Katalase ist ein [[enzyme]], ein gefaltetes Protein mit einer Tasche, in die Wasserstoffperoxid passt. Kochen entfaltet das Protein dauerhaft, und mit der Tasche ist auch der niedrigere Weg weg. Beide Stücke haben wieder Raumtemperatur, wenn der Tropfen fällt.') },
  { id: 'i23n', unit: 23, kind: 'choice', format: 'why', evidence: 'explain', withConfidence: true, concepts: ['u23.enzymes'], targets: ['catalyst-adds-energy'],
    prompt: b('Catalase breaks down hydrogen peroxide at great speed but leaves starch untouched. Amylase from saliva breaks down starch but not peroxide. Why is an enzyme so choosy?', 'Katalase zersetzt Wasserstoffperoxid rasend schnell, lässt Stärke aber unberührt. Amylase aus dem Speichel baut Stärke ab, aber kein Peroxid. Warum ist ein Enzym so wählerisch?'),
    options: [
      { text: b('Each enzyme carries just enough energy for one kind of reaction', 'Jedes Enzym trägt gerade genug Energie für eine Art von Reaktion'), mis: 'catalyst-adds-energy' },
      { text: b('Its pocket has a shape that only one kind of molecule fits into', 'Seine Tasche hat eine Form, in die nur eine Sorte von Molekülen passt'), correct: true },
      { text: b('Each enzyme works only in the organ in which it was made', 'Jedes Enzym arbeitet nur in dem Organ, in dem es gebildet wurde') },
      { text: b('Starch molecules move too slowly to collide with catalase', 'Stärkemoleküle bewegen sich zu langsam, um mit Katalase zusammenzustoßen') },
    ],
    explain: b('An enzyme is a large folded protein with a pocket. Only a molecule that fits the pocket is held in the way that opens the lower route. Metals such as platinum are far less choosy: many different molecules settle on their surface.', 'Ein Enzym ist ein großes gefaltetes Protein mit einer Tasche. Nur ein Molekül, das in die Tasche passt, wird so festgehalten, dass sich der niedrigere Weg öffnet. Metalle wie Platin sind viel weniger wählerisch: Auf ihrer Oberfläche setzen sich viele verschiedene Moleküle ab.') },
  { id: 'i23o', unit: 23, kind: 'choice', format: 'predict', evidence: 'transfer', withConfidence: true, concepts: ['u23.enzymes', 'u23.lower'], targets: ['catalyst-adds-energy', 'catalyst-used-up'],
    prompt: b('Egg and blood stains are proteins that plain washing powder removes only in a very hot wash. A powder with added enzymes removes them at 30 °C. How?', 'Ei- und Blutflecken bestehen aus Proteinen, die ein einfaches Waschmittel nur in sehr heißer Wäsche entfernt. Ein Waschmittel mit zugesetzten Enzymen entfernt sie bei 30 °C. Wie?'),
    options: [
      { text: b('The enzymes give off heat, so the stain itself gets very hot', 'Die Enzyme geben Wärme ab, sodass der Fleck selbst sehr heiß wird'), mis: 'catalyst-adds-energy' },
      { text: b('Each enzyme molecule joins one protein molecule and is washed out with it', 'Jedes Enzymmolekül verbindet sich mit einem Proteinmolekül und wird mit ihm ausgewaschen'), mis: 'catalyst-used-up' },
      { text: b('They open a route with a lower barrier for cutting up the proteins', 'Sie eröffnen einen Weg mit niedrigerer Barriere für das Zerschneiden der Proteine'), correct: true },
      { text: b('At 30 °C proteins fall apart by themselves; the enzymes only add scent', 'Bei 30 °C zerfallen Proteine von selbst; die Enzyme geben nur Duft dazu') },
    ],
    explain: b('The hot wash and the enzymes are the two ways to speed up the same reaction: heat lets more collisions get over the high barrier, the enzymes offer a lower one. Each enzyme molecule cuts many protein molecules, one after another. In a very hot wash such a powder loses its advantage, because the enzymes unfold.', 'Die heiße Wäsche und die Enzyme sind die zwei Wege, dieselbe Reaktion zu beschleunigen: Hitze lässt mehr Stöße über die hohe Barriere kommen, die Enzyme bieten eine niedrigere an. Jedes Enzymmolekül zerschneidet viele Proteinmoleküle nacheinander. In sehr heißer Wäsche verliert ein solches Waschmittel seinen Vorteil, weil sich die Enzyme entfalten.') },

  // ---------- u23.both-ways ----------
  { id: 'i23p', unit: 23, kind: 'choice', format: 'predict', withConfidence: true, concepts: ['u23.both-ways'],
    prompt: b('In a reaction profile the start lies at 0, the top of the hump at +75 and the end at −196 kJ/mol. A catalyst brings the top down to +56. What happens to the hump for the way back, from the end to the start?', 'In einem Energiediagramm liegt der Anfang bei 0, die Spitze des Bergs bei +75 und das Ende bei −196 kJ/mol. Ein Katalysator bringt die Spitze auf +56. Was passiert mit dem Berg für den Rückweg, vom Ende zum Anfang?'),
    options: [
      { text: b('It stays at 271 kJ/mol: a catalyst works in one direction only', 'Er bleibt bei 271 kJ/mol: Ein Katalysator wirkt nur in eine Richtung') },
      { text: b('It falls from 271 to 252 kJ/mol: 19 less, as on the way there', 'Er sinkt von 271 auf 252 kJ/mol: 19 weniger, wie auf dem Hinweg'), correct: true },
      { text: b('It rises to 290 kJ/mol: what helps one way hinders the other', 'Er steigt auf 290 kJ/mol: Was in eine Richtung hilft, bremst in der anderen') },
      { text: b('It falls to 56 kJ/mol: both ways now have the same hump', 'Er sinkt auf 56 kJ/mol: Beide Richtungen haben jetzt denselben Berg') },
    ],
    explain: b('From 271 to 252 kJ/mol. The way back climbs to the same top, only from the lower side. If the top comes down by 19 kJ/mol, it comes down for both directions.', 'Von 271 auf 252 kJ/mol. Der Rückweg führt auf dieselbe Spitze, nur von der tieferen Seite aus. Liegt die Spitze 19 kJ/mol tiefer, dann liegt sie für beide Richtungen tiefer.') },
  { id: 'i23q', unit: 23, kind: 'choice', format: 'why', evidence: 'explain', withConfidence: true, concepts: ['u23.both-ways'], targets: ['catalyst-adds-energy'],
    prompt: b('Why does a catalyst speed up the reverse reaction just as much as the forward reaction?', 'Warum beschleunigt ein Katalysator die Rückreaktion genauso stark wie die Hinreaktion?'),
    options: [
      { text: b('It gives its energy to whichever side has less of it', 'Er gibt seine Energie an die Seite ab, die weniger davon hat'), mis: 'catalyst-adds-energy' },
      { text: b('It does not: a catalyst fits the starting substances only', 'Das tut er nicht: Ein Katalysator passt nur zu den Edukten') },
      { text: b('The reverse reaction is always as fast as the forward reaction', 'Die Rückreaktion ist immer so schnell wie die Hinreaktion') },
      { text: b('Both use the same route, and its top is lower from either side', 'Beide nehmen denselben Weg, und dessen Spitze liegt von beiden Seiten aus tiefer'), correct: true },
    ],
    explain: b('The new route can be walked in both directions, like a mountain pass. Its top lies lower by the same amount whether you come from the starting substances or from the products, so both directions gain the same factor. Which direction is faster in the end still depends on the two heights to be climbed.', 'Der neue Weg lässt sich in beide Richtungen gehen, wie ein Gebirgspass. Seine Spitze liegt um denselben Betrag tiefer, egal ob man von den Edukten oder von den Produkten kommt, also gewinnen beide Richtungen denselben Faktor. Welche Richtung am Ende schneller ist, hängt weiter von den beiden Höhen ab, die zu überwinden sind.') },
  { id: 'i23r', unit: 23, kind: 'choice', format: 'predict', evidence: 'transfer', withConfidence: true, concepts: ['u23.both-ways', 'u23.enzymes'], targets: ['catalyst-used-up'],
    prompt: b('In your muscles carbon dioxide and water join to form carbonic acid, so that the blood can carry it away. In the lungs the carbonic acid falls apart again into carbon dioxide and water. Both must happen within a fraction of a second. How many kinds of enzyme does this take?', 'In deinen Muskeln verbinden sich Kohlenstoffdioxid und Wasser zu Kohlensäure, damit das Blut es abtransportieren kann. In der Lunge zerfällt die Kohlensäure wieder in Kohlenstoffdioxid und Wasser. Beides muss in Sekundenbruchteilen geschehen. Wie viele Enzymsorten braucht es dafür?'),
    options: [
      { text: b('One: the same enzyme speeds up both directions', 'Eine: Dasselbe Enzym beschleunigt beide Richtungen'), correct: true },
      { text: b('Two: one enzyme for joining, a different one for falling apart', 'Zwei: ein Enzym für das Verbinden, ein anderes für das Zerfallen') },
      { text: b('One, but it is used up in the muscle and rebuilt in the lungs', 'Eine, aber sie wird im Muskel verbraucht und in der Lunge neu gebildet'), mis: 'catalyst-used-up' },
      { text: b('None for the way back: falling apart needs no catalyst', 'Für den Rückweg keine: Zerfallen braucht keinen Katalysator') },
    ],
    explain: b('One enzyme does both. It opens a lower route between carbon dioxide with water on one side and carbonic acid on the other, and that route is open in both directions. Which way the reaction runs depends on how much of each substance is present: more on that in units 24 and 25.', 'Ein Enzym erledigt beides. Es eröffnet einen niedrigeren Weg zwischen Kohlenstoffdioxid mit Wasser auf der einen Seite und Kohlensäure auf der anderen, und dieser Weg ist in beide Richtungen offen. In welche Richtung die Reaktion läuft, hängt davon ab, wie viel von jedem Stoff vorhanden ist: mehr dazu in den Einheiten 24 und 25.') },
];
