// Review bank for unit 22 (rate and temperature): three or more variants per concept (predict, why, transfer),
// every trap option tagged.
// Numbers: e^(−Ea/RT) from kinetics.ts (fraction, rateRatio), as in docs/process/batch-21-25.md and the header of
// unit22.ts. NO + O₃ (Ea 10 kJ/mol): 1.8 % at 25 °C, 4.9 % at 125 °C, 13.5 % at 600 K (327 °C). Ea 75: 1 collision
// in 1.4 × 10¹³ at 25 °C, 2.67 times as many at 35 °C. From 25 to 35 °C: 1.14 times (Ea 10), 1.92 (50), 2.67 (75),
// 3.70 (100). From 20 to 4 °C: 2.0 times slower for Ea 30, 8.4 times slower for Ea 90. Collision frequency in a gas
// grows with √T: +1.7 % from 20 to 30 °C (kelvin temperature +3.4 %), +16 % from 25 to 125 °C.
import type { Bi } from '../../i18n';
import type { Item } from '../items';

const b = (en: string, de: string): Bi => ({ en, de });

export const BANK_U22: Item[] = [
  // ---------- u22.distribution ----------
  { id: 'i22a', unit: 22, kind: 'choice', format: 'predict', withConfidence: true, concepts: ['u22.distribution'], targets: ['all-same-speed'],
    prompt: b('A closed bottle of air has stood in a room at 20 °C for hours. How do its molecules move?', 'Eine verschlossene Flasche Luft steht seit Stunden in einem Zimmer bei 20 °C. Wie bewegen sich ihre Moleküle?'),
    options: [
      { text: b('All at the same speed, the speed that belongs to 20 °C', 'Alle gleich schnell, mit der Geschwindigkeit, die zu 20 °C gehört'), mis: 'all-same-speed' },
      { text: b('At many speeds: most middling, a few slow, a few very fast', 'Ganz verschieden schnell: die meisten mittel, einige langsam, einige wenige sehr schnell'), correct: true },
      { text: b('Ever more slowly, until they come to rest at the bottom', 'Immer langsamer, bis sie am Boden zur Ruhe kommen') },
      { text: b('Half of them fast and half of them slow, with nothing in between', 'Die eine Hälfte schnell, die andere langsam, nichts dazwischen') },
    ],
    explain: b('The molecules have a wide spread of speeds and energies, however long the bottle stands. Collisions keep sharing the energy out afresh. 20 °C fixes only the average.', 'Die Moleküle haben ganz unterschiedliche Geschwindigkeiten und Energien, egal wie lange die Flasche steht. Stöße verteilen die Energie ständig neu. 20 °C legen nur den Durchschnitt fest.') },
  { id: 'i22b', unit: 22, kind: 'choice', format: 'why', evidence: 'explain', withConfidence: true, concepts: ['u22.distribution'], targets: ['all-same-speed'],
    prompt: b('Why do the particles of a gas not all have the same energy, even when the temperature is the same everywhere?', 'Warum haben die Teilchen eines Gases nicht alle dieselbe Energie, auch wenn die Temperatur überall gleich ist?'),
    options: [
      { text: b('Each collision shares the energy unevenly: one leaves faster, one slower', 'Jeder Stoß verteilt die Energie ungleich: Eines fliegt schneller weiter, eines langsamer'), correct: true },
      { text: b('They do have the same energy: that is what one temperature means', 'Sie haben dieselbe Energie: Genau das bedeutet eine einheitliche Temperatur'), mis: 'all-same-speed' },
      { text: b('Some particles are hotter inside than others from the start', 'Manche Teilchen sind von Anfang an innen heißer als andere') },
      { text: b('The fast ones are a different substance mixed into the gas', 'Die schnellen sind ein anderer Stoff, der dem Gas beigemischt ist') },
    ],
    explain: b('In a collision the two particles rarely leave with equal shares of the energy. After billions of collisions a second, the result is a steady spread: the [[energy-distribution]]. Temperature measures its average.', 'Bei einem Stoß gehen die beiden Teilchen selten mit gleichen Anteilen der Energie auseinander. Bei Milliarden Stößen pro Sekunde entsteht so eine gleichbleibende Verteilung: die [[energy-distribution]]. Die Temperatur misst ihren Durchschnitt.') },
  { id: 'i22c', unit: 22, kind: 'choice', format: 'predict', evidence: 'transfer', withConfidence: true, concepts: ['u22.distribution'], targets: ['all-same-speed'],
    prompt: b('A puddle dries up at 20 °C, far below the boiling point of water. How can molecules leave the liquid at all?', 'Eine Pfütze trocknet bei 20 °C aus, weit unter der Siedetemperatur von Wasser. Wie können Moleküle die Flüssigkeit überhaupt verlassen?'),
    options: [
      { text: b('A few molecules at the surface are fast enough to break free of the liquid', 'Einige wenige Moleküle an der Oberfläche sind schnell genug, um sich aus der Flüssigkeit zu lösen'), correct: true },
      { text: b('They cannot: at 20 °C no molecule has enough energy, so the wind carries drops away', 'Gar nicht: Bei 20 °C hat kein Molekül genug Energie, also trägt der Wind Tröpfchen fort'), mis: 'all-same-speed' },
      { text: b('Tiny spots of the puddle are at 100 °C and boil without being seen', 'Winzige Stellen der Pfütze sind 100 °C heiß und sieden unbemerkt') },
      { text: b('The molecules break up into hydrogen and oxygen, which are gases', 'Die Moleküle zerfallen in Wasserstoff und Sauerstoff, und das sind Gase') },
    ],
    explain: b('The same spread of energies is at work. Even at 20 °C a small share of the water molecules is fast enough to break free of its neighbours, and collisions keep refilling that fast end. Whole molecules leave; none breaks up.', 'Hier wirkt dieselbe Energieverteilung. Auch bei 20 °C ist ein kleiner Teil der Wassermoleküle schnell genug, um sich von den Nachbarn zu lösen, und Stöße füllen dieses schnelle Ende immer wieder auf. Es gehen ganze Moleküle; keines zerfällt.') },

  // ---------- u22.tail ----------
  { id: 'i22d', unit: 22, kind: 'choice', format: 'predict', withConfidence: true, concepts: ['u22.tail'], targets: ['heat-lowers-barrier'],
    prompt: b('Nitric oxide and ozone react with a barrier of 10 kJ/mol. At 25 °C (298 K), 1.8 % of their collisions have enough energy. What is the share at 327 °C (600 K)?', 'Stickstoffmonoxid und Ozon reagieren mit einer Barriere von 10 kJ/mol. Bei 25 °C (298 K) haben 1,8 % ihrer Stöße genug Energie. Wie groß ist der Anteil bei 327 °C (600 K)?'),
    options: [
      { text: b('Still 1.8 %: the barrier is the same', 'Weiter 1,8 %: Die Barriere ist dieselbe') },
      { text: b('About 3.6 %: twice the kelvin temperature, twice the share', 'Etwa 3,6 %: doppelte Kelvin-Temperatur, doppelter Anteil') },
      { text: b('About 13.5 %: the tail grows much faster than the temperature', 'Etwa 13,5 %: Der Ausläufer wächst viel schneller als die Temperatur'), correct: true },
      { text: b('100 %: at that heat the barrier is gone', '100 %: Bei dieser Hitze ist die Barriere verschwunden'), mis: 'heat-lowers-barrier' },
    ],
    explain: b('13.5 %, more than seven times the share at 25 °C, although the kelvin temperature only doubled. The barrier is unchanged; much more of the spread of energies now lies beyond it. Even so, most collisions are still just bounces.', '13,5 %, mehr als das Siebenfache des Anteils bei 25 °C, obwohl sich die Kelvin-Temperatur nur verdoppelt hat. Die Barriere ist unverändert; viel mehr von der Energieverteilung liegt jetzt jenseits davon. Trotzdem prallen die meisten Teilchen weiterhin nur ab.') },
  { id: 'i22e', unit: 22, kind: 'choice', format: 'why', evidence: 'explain', withConfidence: true, concepts: ['u22.tail'], targets: ['heat-lowers-barrier'],
    prompt: b('A mixture reacts faster when it is warmed. What has the warming done to the activation energy?', 'Ein Gemisch reagiert schneller, wenn man es erwärmt. Was hat das Erwärmen mit der Aktivierungsenergie gemacht?'),
    options: [
      { text: b('Lowered it: the warmth has done part of the work in advance', 'Gesenkt: Die Wärme hat einen Teil der Arbeit schon erledigt'), mis: 'heat-lowers-barrier' },
      { text: b('Nothing: it is unchanged, but more collisions now carry that much energy', 'Nichts: Sie ist unverändert, aber mehr Stöße bringen jetzt so viel Energie mit'), correct: true },
      { text: b('Raised it, but the faster particles more than make up for that', 'Erhöht, aber die schnelleren Teilchen gleichen das mehr als aus') },
      { text: b('Removed it: above a certain temperature every collision reacts', 'Beseitigt: Oberhalb einer bestimmten Temperatur führt jeder Stoß zur Reaktion'), mis: 'heat-lowers-barrier' },
    ],
    explain: b('The [[activation-energy]] belongs to the reaction: it is what it takes to loosen the old bonds, at any temperature. Warming changes the particles, not the barrier: a larger share of the collisions now reaches it. Lowering the barrier itself is what a catalyst does (unit 23).', 'Die [[activation-energy]] gehört zur Reaktion: So viel ist nötig, um die alten Bindungen zu lockern, bei jeder Temperatur. Erwärmen verändert die Teilchen, nicht die Barriere: Ein größerer Anteil der Stöße erreicht sie jetzt. Die Barriere selbst zu senken, ist die Sache eines Katalysators (Einheit 23).') },
  { id: 'i22f', unit: 22, kind: 'choice', format: 'predict', evidence: 'transfer', withConfidence: true, concepts: ['u22.tail', 'u22.barrier-size'],
    prompt: b('Hydrogen peroxide slowly breaks down in its bottle. The barrier is 75 kJ/mol: at 25 °C only about 1 collision in 14 trillion (1.4 × 10¹³) has enough energy. The bottle is left in a car at 35 °C. What happens to that share?', 'Wasserstoffperoxid zerfällt in der Flasche langsam. Die Barriere beträgt 75 kJ/mol: Bei 25 °C hat nur etwa 1 von 14 Billionen (1,4 · 10¹³) Stößen genug Energie. Die Flasche bleibt bei 35 °C im Auto liegen. Was passiert mit diesem Anteil?'),
    options: [
      { text: b('It stays the same: ten degrees are nothing against 75 kJ/mol', 'Er bleibt gleich: Zehn Grad sind nichts gegenüber 75 kJ/mol') },
      { text: b('It grows by about 3 %, like the kelvin temperature', 'Er wächst um etwa 3 %, wie die Kelvin-Temperatur') },
      { text: b('It becomes about 2.7 times as big', 'Er wird etwa 2,7-mal so groß'), correct: true },
      { text: b('It jumps to nearly 100 %: the bottle bursts', 'Er springt auf fast 100 %: Die Flasche platzt') },
    ],
    explain: b('About 2.7 times as big: 1 collision in about 5 trillion instead of 1 in 14 trillion. The share is still tiny, but a tiny share is exactly what a small shift of the spread multiplies. This is why such bottles are to be kept cool.', 'Etwa 2,7-mal so groß: 1 von etwa 5 Billionen Stößen statt 1 von 14 Billionen. Der Anteil ist immer noch winzig, aber gerade einen winzigen Anteil vervielfacht eine kleine Verschiebung der Verteilung. Deshalb soll man solche Flaschen kühl lagern.') },
  { id: 'i22s', unit: 22, kind: 'choice', format: 'odd', concepts: ['u22.tail', 'u22.not-frequency'],
    prompt: b('A gas mixture is warmed from 20 to 30 °C. Three of these change. Which one does not?', 'Ein Gasgemisch wird von 20 auf 30 °C erwärmt. Drei dieser Größen ändern sich. Welche nicht?'),
    options: [
      { text: b('The average energy of the particles', 'Die mittlere Energie der Teilchen') },
      { text: b('The number of collisions per second', 'Die Zahl der Stöße pro Sekunde') },
      { text: b('The share of collisions with enough energy', 'Der Anteil der Stöße mit genug Energie') },
      { text: b('The activation energy of the reaction', 'Die Aktivierungsenergie der Reaktion'), correct: true },
    ],
    explain: b('The activation energy stays put. The average energy rises by about 3 %, the collisions by 1.7 %, and the share with enough energy by far the most: about twice for a barrier near 50 kJ/mol.', 'Die Aktivierungsenergie bleibt, wie sie ist. Die mittlere Energie steigt um etwa 3 %, die Zahl der Stöße um 1,7 %, und der Anteil mit genug Energie mit Abstand am stärksten: etwa auf das Doppelte bei einer Barriere um 50 kJ/mol.') },

  // ---------- u22.not-frequency ----------
  { id: 'i22g', unit: 22, kind: 'choice', format: 'predict', withConfidence: true, concepts: ['u22.not-frequency'], targets: ['rate-from-collision-frequency'],
    prompt: b('A gas is warmed from 20 °C to 30 °C. How much more often do its particles collide?', 'Ein Gas wird von 20 °C auf 30 °C erwärmt. Wie viel häufiger stoßen seine Teilchen zusammen?'),
    options: [
      { text: b('About 1.7 % more often', 'Etwa 1,7 % häufiger'), correct: true },
      { text: b('About 50 % more often, like the Celsius temperature', 'Etwa 50 % häufiger, wie die Celsius-Temperatur') },
      { text: b('About twice as often, like the rate of many reactions', 'Etwa doppelt so oft, wie die Geschwindigkeit vieler Reaktionen'), mis: 'rate-from-collision-frequency' },
      { text: b('Not at all: the number of particles is the same', 'Gar nicht: Die Zahl der Teilchen ist dieselbe') },
    ],
    explain: b('About 1.7 %. The particles move a little faster, so they meet a little more often: the count grows with the square root of the kelvin temperature, from 293 K to 303 K. That is far too little to double a rate.', 'Etwa 1,7 %. Die Teilchen bewegen sich etwas schneller und treffen sich deshalb etwas häufiger: Die Zahl wächst mit der Wurzel aus der Kelvin-Temperatur, von 293 K auf 303 K. Das ist viel zu wenig, um eine Geschwindigkeit zu verdoppeln.') },
  { id: 'i22h', unit: 22, kind: 'choice', format: 'why', evidence: 'explain', withConfidence: true, concepts: ['u22.not-frequency', 'u22.tail'], targets: ['rate-from-collision-frequency', 'heat-lowers-barrier'],
    prompt: b('From 20 to 30 °C many reactions become about twice as fast. What is the main reason?', 'Von 20 auf 30 °C werden viele Reaktionen etwa doppelt so schnell. Was ist der Hauptgrund?'),
    options: [
      { text: b('The particles are faster, so they collide about twice as often', 'Die Teilchen sind schneller, also stoßen sie etwa doppelt so oft zusammen'), mis: 'rate-from-collision-frequency' },
      { text: b('About twice as many collisions have at least the activation energy', 'Etwa doppelt so viele Stöße haben mindestens die Aktivierungsenergie'), correct: true },
      { text: b('The activation energy is about half as high at 30 °C', 'Die Aktivierungsenergie ist bei 30 °C etwa halb so hoch'), mis: 'heat-lowers-barrier' },
      { text: b('The particles are bigger when warm, so they are easier to hit', 'Die Teilchen sind in der Wärme größer und deshalb leichter zu treffen') },
    ],
    explain: b('The collisions become only 1.7 % more frequent, and the barrier does not change. What roughly doubles is the small share of collisions hard enough to get over it.', 'Die Stöße werden nur 1,7 % häufiger, und die Barriere ändert sich nicht. Ungefähr verdoppelt wird der kleine Anteil der Stöße, die heftig genug sind, um darüberzukommen.') },
  { id: 'i22i', unit: 22, kind: 'estimate', format: 'estimate', evidence: 'transfer', concepts: ['u22.not-frequency', 'u22.tail'], targets: ['rate-from-collision-frequency'],
    prompt: b('Nitric oxide and ozone are warmed from 25 °C to 125 °C. The particles collide 16 % more often (1.16 times), and the share of collisions with enough energy goes from 1.8 % to 4.9 % (2.7 times). About how many times faster is the reaction?', 'Stickstoffmonoxid und Ozon werden von 25 °C auf 125 °C erwärmt. Die Teilchen stoßen 16 % häufiger zusammen (1,16-mal so oft), und der Anteil der Stöße mit genug Energie steigt von 1,8 % auf 4,9 % (2,7-mal so groß). Um welchen Faktor ist die Reaktion etwa schneller?'),
    min: 1, max: 10, step: 0.1, answer: 3.2, tolerance: 0.3, suffix: ' ×',
    near: [
      { value: 1.2, tol: 0.1, note: b('That is the gain in collisions alone. The share of collisions with enough energy grew as well, and by much more.', 'Das ist nur der Zuwachs bei den Stößen. Der Anteil der Stöße mit genug Energie ist auch gewachsen, und zwar viel stärker.') },
      { value: 2.7, tol: 0.1, note: b('That is the gain in the share alone. There are also 16 % more collisions; multiply the two factors.', 'Das ist nur der Zuwachs beim Anteil. Es gibt außerdem 16 % mehr Stöße; multipliziere die beiden Faktoren.') },
      { value: 3.9, tol: 0.1, note: b('The two factors multiply, they do not add: 1.16 × 2.7.', 'Die beiden Faktoren werden multipliziert, nicht addiert: 1,16 · 2,7.') },
    ],
    explain: b('About 3.2 times: 1.16 × 2.75. Successful collisions per second are collisions per second times the share that succeeds. Of the two factors the share does almost all the work.', 'Etwa 3,2-mal: 1,16 · 2,75. Wirksame Stöße pro Sekunde sind Stöße pro Sekunde mal dem Anteil, der wirksam ist. Von den beiden Faktoren leistet der Anteil fast die ganze Arbeit.') },

  // ---------- u22.rule ----------
  { id: 'i22j', unit: 22, kind: 'choice', format: 'predict', withConfidence: true, concepts: ['u22.rule'], targets: ['rate-from-collision-frequency'],
    prompt: b('A reaction that follows the doubling rule takes 80 s at 20 °C. About how long does it take at 40 °C?', 'Eine Reaktion, die der Verdopplungsregel (RGT-Regel) folgt, braucht bei 20 °C 80 s. Wie lange braucht sie etwa bei 40 °C?'),
    options: [
      { text: b('About 78 s: collisions are hardly more frequent', 'Etwa 78 s: Die Stöße sind kaum häufiger'), mis: 'rate-from-collision-frequency' },
      { text: b('About 40 s: twice the temperature, half the time', 'Etwa 40 s: doppelte Temperatur, halbe Zeit') },
      { text: b('About 8 s: twenty degrees, ten times faster', 'Etwa 8 s: zwanzig Grad, zehnmal so schnell') },
      { text: b('About 20 s: two steps of ten degrees, halved twice', 'Etwa 20 s: zwei Schritte von zehn Grad, zweimal halbiert'), correct: true },
    ],
    explain: b('About 20 s. Each step of 10 degrees doubles the rate and so halves the time: 80 s, 40 s, 20 s. The rule counts steps of ten degrees; “twice the Celsius temperature” means nothing to the particles.', 'Etwa 20 s. Jeder Schritt von 10 K verdoppelt die Geschwindigkeit und halbiert damit die Zeit: 80 s, 40 s, 20 s. Die Regel zählt Schritte von zehn Grad; „doppelte Celsius-Temperatur“ bedeutet für die Teilchen nichts.') },
  { id: 'i22k', unit: 22, kind: 'choice', format: 'why', evidence: 'explain', withConfidence: true, concepts: ['u22.rule', 'u22.barrier-size'],
    prompt: b('“Ten degrees warmer, twice as fast” fits many reactions near room temperature, but not all. Why not all?', '„Zehn Grad wärmer, doppelt so schnell“ passt bei Raumtemperatur zu vielen Reaktionen, aber nicht zu allen. Warum nicht zu allen?'),
    options: [
      { text: b('The factor depends on the barrier: it is about 2 only near 50 kJ/mol', 'Der Faktor hängt von der Barriere ab: Nur bei etwa 50 kJ/mol liegt er bei etwa 2'), correct: true },
      { text: b('It does fit all: every reaction gains the same share of collisions', 'Sie passt zu allen: Jede Reaktion gewinnt denselben Anteil an Stößen') },
      { text: b('It fits only reactions that give out energy', 'Sie passt nur zu Reaktionen, die Energie abgeben') },
      { text: b('It fits only gases, because only gas particles collide', 'Sie passt nur zu Gasen, weil nur Gasteilchen zusammenstoßen') },
    ],
    explain: b('The factor per 10 degrees depends on how far out in the tail the barrier lies: about 1.1 for 10 kJ/mol, about 2 near 50 kJ/mol, almost 4 for 100 kJ/mol. Many everyday reactions have barriers near 50 kJ/mol, which is why the rule is so popular.', 'Der Faktor pro 10 K hängt davon ab, wie weit draußen im Ausläufer die Barriere liegt: etwa 1,1 bei 10 kJ/mol, etwa 2 bei rund 50 kJ/mol, fast 4 bei 100 kJ/mol. Viele Reaktionen des Alltags haben Barrieren um 50 kJ/mol, deshalb ist die Regel so beliebt.') },
  { id: 'i22l', unit: 22, kind: 'choice', format: 'predict', evidence: 'transfer', withConfidence: true, concepts: ['u22.rule'],
    prompt: b('On a hot day at 30 °C a sauce is noticeably off after 8 hours. By the doubling rule, about how long would the same change take at 0 °C?', 'An einem heißen Tag mit 30 °C ist eine Soße nach 8 Stunden merklich verdorben. Wie lange würde dieselbe Veränderung nach der Verdopplungsregel etwa bei 0 °C dauern?'),
    options: [
      { text: b('About 9 hours: cold hardly matters', 'Etwa 9 Stunden: Kälte macht kaum etwas aus') },
      { text: b('About 64 hours: three steps, doubled three times', 'Etwa 64 Stunden: drei Schritte, dreimal verdoppelt'), correct: true },
      { text: b('About 24 hours: three steps, three times as long', 'Etwa 24 Stunden: drei Schritte, dreimal so lange') },
      { text: b('For ever: at 0 °C reactions stop', 'Ewig: Bei 0 °C hören Reaktionen auf') },
    ],
    explain: b('About 64 hours: 8 → 16 → 32 → 64. The rule works in both directions, and its steps multiply. It is a rough estimate, and cold only slows reactions down; it does not stop them.', 'Etwa 64 Stunden: 8 → 16 → 32 → 64. Die Regel gilt in beide Richtungen, und ihre Schritte multiplizieren sich. Das ist eine grobe Schätzung, und Kälte bremst Reaktionen nur; sie hält sie nicht an.') },
  { id: 'i22t', unit: 22, kind: 'estimate', format: 'estimate', concepts: ['u22.rule'],
    prompt: b('A reaction follows the doubling rule. About how many times faster does it run at 50 °C than at 20 °C?', 'Eine Reaktion folgt der Verdopplungsregel (RGT-Regel). Um welchen Faktor läuft sie bei 50 °C etwa schneller ab als bei 20 °C?'),
    min: 1, max: 20, step: 0.5, answer: 8, tolerance: 0.5, suffix: ' ×',
    near: [
      { value: 6, tol: 0.5, note: b('That is 3 steps times 2. Doublings multiply: 2 × 2 × 2.', 'Das ist 3 Schritte mal 2. Verdopplungen multiplizieren sich: 2 · 2 · 2.') },
      { value: 2.5, tol: 0.5, note: b('That is the ratio of the Celsius temperatures. The rule counts steps of ten degrees: there are three.', 'Das ist das Verhältnis der Celsius-Temperaturen. Die Regel zählt Schritte von zehn Grad: Es sind drei.') },
    ],
    explain: b('8 times: three steps of ten degrees, 2 × 2 × 2. For a barrier of 53 kJ/mol the exact factor is 7.5, so the rule is close.', '8-mal: drei Schritte von zehn Grad, 2 · 2 · 2. Für eine Barriere von 53 kJ/mol beträgt der genaue Faktor 7,5; die Regel liegt also nah daran.') },

  // ---------- u22.barrier-size ----------
  { id: 'i22m', unit: 22, kind: 'rank', format: 'rank', concepts: ['u22.barrier-size'],
    prompt: b('Four reactions are warmed from 25 to 35 °C. Rank them by how strongly their rate grows, strongest first. The barriers:', 'Vier Reaktionen werden von 25 auf 35 °C erwärmt. Ordne sie danach, wie stark ihre Geschwindigkeit wächst, die stärkste zuerst. Die Barrieren:'),
    order: [b('100 kJ/mol', '100 kJ/mol'), b('75 kJ/mol', '75 kJ/mol'), b('50 kJ/mol', '50 kJ/mol'), b('10 kJ/mol', '10 kJ/mol')],
    explain: b('3.7 times, 2.7 times, 1.9 times and 1.14 times. The higher the barrier, the further out in the thin tail it lies, and the more the same ten degrees multiply the share of collisions that reach it.', 'Auf das 3,7-Fache, das 2,7-Fache, das 1,9-Fache und das 1,14-Fache. Je höher die Barriere, desto weiter draußen im dünnen Ausläufer liegt sie, und desto stärker vervielfachen dieselben zehn Grad den Anteil der Stöße, die sie erreichen.') },
  { id: 'i22n', unit: 22, kind: 'choice', format: 'why', evidence: 'explain', withConfidence: true, concepts: ['u22.barrier-size'], targets: ['heat-lowers-barrier', 'rate-from-collision-frequency'],
    prompt: b('Why does a reaction with a high barrier respond more strongly to warming than one with a low barrier?', 'Warum reagiert eine Reaktion mit hoher Barriere stärker auf Erwärmen als eine mit niedriger Barriere?'),
    options: [
      { text: b('Warmth lowers a high barrier by more than a low one', 'Wärme senkt eine hohe Barriere stärker als eine niedrige'), mis: 'heat-lowers-barrier' },
      { text: b('Its particles gain more extra collisions from the warmth', 'Ihre Teilchen gewinnen durch die Wärme mehr zusätzliche Stöße'), mis: 'rate-from-collision-frequency' },
      { text: b('Its barrier lies far out in the tail, where a small shift multiplies the share', 'Ihre Barriere liegt weit draußen im Ausläufer, wo eine kleine Verschiebung den Anteil vervielfacht'), correct: true },
      { text: b('It releases more energy, and that energy heats the mixture further', 'Sie setzt mehr Energie frei, und diese Energie heizt das Gemisch weiter auf') },
    ],
    explain: b('Far out in the tail the curve is almost at zero, so a small shift of the whole spread changes the share there by a large factor. Near the peak of the curve the same shift adds only a little. The barrier itself and the collision count are the same story for both reactions.', 'Weit draußen im Ausläufer liegt die Kurve fast bei null, deshalb ändert eine kleine Verschiebung der ganzen Verteilung den Anteil dort um einen großen Faktor. Nah am Gipfel der Kurve bringt dieselbe Verschiebung nur wenig zusätzlich. Die Barriere selbst und die Zahl der Stöße verhalten sich bei beiden Reaktionen gleich.') },
  { id: 'i22o', unit: 22, kind: 'choice', format: 'predict', evidence: 'transfer', withConfidence: true, concepts: ['u22.barrier-size'],
    prompt: b('Two reactions run equally fast in a kitchen at 20 °C: X with a barrier of 30 kJ/mol, Y with a barrier of 90 kJ/mol. Both are put in the fridge at 4 °C. Which is faster now?', 'Zwei Reaktionen laufen in einer Küche bei 20 °C gleich schnell ab: X mit einer Barriere von 30 kJ/mol, Y mit einer Barriere von 90 kJ/mol. Beide kommen in den Kühlschrank bei 4 °C. Welche ist jetzt schneller?'),
    options: [
      { text: b('Still equal: the same cooling has the same effect', 'Weiter gleich: Dieselbe Abkühlung wirkt gleich') },
      { text: b('X: it slows down about 2 times, Y about 8 times', 'X: Sie wird etwa 2-mal langsamer, Y etwa 8-mal'), correct: true },
      { text: b('Y: its high barrier shields it from the cold', 'Y: Ihre hohe Barriere schirmt sie gegen die Kälte ab') },
      { text: b('Neither runs: below 5 °C no collision gets over a barrier', 'Keine läuft: Unter 5 °C kommt kein Stoß über eine Barriere') },
    ],
    explain: b('X is faster: cooling by 16 degrees slows it about 2 times, but Y about 8 times. A high barrier makes a reaction more sensitive to temperature in both directions. Cooling sorts reactions: the ones with high barriers fall behind the most.', 'X ist schneller: Die Abkühlung um 16 K macht sie etwa 2-mal langsamer, Y aber etwa 8-mal. Eine hohe Barriere macht eine Reaktion in beide Richtungen temperaturempfindlicher. Abkühlen sortiert Reaktionen: Die mit hohen Barrieren fallen am weitesten zurück.') },

  // ---------- u22.curve ----------
  { id: 'i22p', unit: 22, kind: 'choice', format: 'predict', withConfidence: true, concepts: ['u22.curve'],
    prompt: b('In the Reaction Box the number of NO particles falls from 20 to 10 in the first 10 s and from 10 to 8 in the next 10 s. When was the rate higher?', 'In der Reaktionsbox sinkt die Zahl der NO-Teilchen in den ersten 10 s von 20 auf 10 und in den nächsten 10 s von 10 auf 8. Wann war die Reaktionsgeschwindigkeit höher?'),
    options: [
      { text: b('In the first 10 s: the curve falls more steeply there', 'In den ersten 10 s: Dort fällt die Kurve steiler'), correct: true },
      { text: b('In the second 10 s: fewer particles share the same warmth', 'In den zweiten 10 s: Weniger Teilchen teilen sich dieselbe Wärme') },
      { text: b('Equal: the temperature did not change', 'Gleich: Die Temperatur hat sich nicht geändert') },
      { text: b('Impossible to say without the activation energy', 'Das lässt sich ohne die Aktivierungsenergie nicht sagen') },
    ],
    explain: b('In the first 10 s: one NO particle per second reacted, against one every 5 s afterwards. The rate is how steeply an amount changes with time, and it can be read straight off the curve.', 'In den ersten 10 s: Da reagierte ein NO-Teilchen pro Sekunde, danach nur noch eines alle 5 s. Die Reaktionsgeschwindigkeit gibt an, wie steil sich eine Menge mit der Zeit ändert, und lässt sich direkt an der Kurve ablesen.') },
  { id: 'i22q', unit: 22, kind: 'choice', format: 'why', evidence: 'explain', withConfidence: true, concepts: ['u22.curve'],
    prompt: b('At a constant temperature, the curve of a reactant against time falls steeply at first and then flattens. Why does it flatten?', 'Bei gleichbleibender Temperatur fällt die Kurve eines Edukts gegen die Zeit erst steil ab und wird dann flacher. Warum wird sie flacher?'),
    options: [
      { text: b('Fewer reactant particles are left, so they meet each other less often', 'Es sind weniger Eduktteilchen übrig, also treffen sie sich seltener'), correct: true },
      { text: b('The barrier grows as the products pile up', 'Die Barriere wächst, je mehr Produkte sich ansammeln') },
      { text: b('The fast particles are used up for good; only slow ones remain', 'Die schnellen Teilchen sind endgültig verbraucht; nur langsame bleiben übrig') },
      { text: b('The mixture cools down because the reaction uses up its warmth', 'Das Gemisch kühlt ab, weil die Reaktion seine Wärme verbraucht') },
    ],
    explain: b('Fewer reactant particles mean fewer collisions between them, so fewer reactions per second (unit 21). The spread of energies does not run out of fast particles: collisions keep refilling the fast end as long as the temperature is held.', 'Weniger Eduktteilchen bedeuten weniger Stöße zwischen ihnen, also weniger Reaktionen pro Sekunde (Einheit 21). Der Energieverteilung gehen die schnellen Teilchen nicht aus: Stöße füllen das schnelle Ende immer wieder auf, solange die Temperatur gehalten wird.') },
  { id: 'i22r', unit: 22, kind: 'choice', format: 'predict', evidence: 'transfer', withConfidence: true, concepts: ['u22.curve', 'u22.tail'],
    prompt: b('The same mixture is run twice, at 20 °C and at 40 °C. Both times the reaction goes to the end. How do the two curves of product against time differ?', 'Dasselbe Gemisch reagiert zweimal, bei 20 °C und bei 40 °C. Beide Male läuft die Reaktion bis zum Ende. Wie unterscheiden sich die beiden Kurven des Produkts gegen die Zeit?'),
    options: [
      { text: b('The 40 °C curve ends higher: more warmth, more product', 'Die 40-°C-Kurve endet höher: mehr Wärme, mehr Produkt') },
      { text: b('The 40 °C curve starts steeper and levels off sooner, at the same height', 'Die 40-°C-Kurve beginnt steiler und wird früher flach, auf derselben Höhe'), correct: true },
      { text: b('Both have the same shape; the 40 °C curve just starts later', 'Beide haben dieselbe Form; die 40-°C-Kurve beginnt nur später') },
      { text: b('The 40 °C curve is a straight line, the 20 °C curve is bent', 'Die 40-°C-Kurve ist eine Gerade, die 20-°C-Kurve ist gekrümmt') },
    ],
    explain: b('Steeper at the start and finished sooner, but at the same height. Temperature changes how fast the product forms, not how much of it the reactants can give. (Reactions that stop part-way are the subject of unit 24.)', 'Am Anfang steiler und früher fertig, aber auf derselben Höhe. Die Temperatur ändert, wie schnell das Produkt entsteht, nicht wie viel davon die Edukte liefern können. (Reaktionen, die auf halbem Weg stehen bleiben, sind das Thema von Einheit 24.)') },
];
