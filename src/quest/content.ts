// Orbitarium Observatory: all story text, in English and German, in one place.
// The app is a sky of constellations. A star lights up when a question someone brings to the observatory is answered
// in a mission: a short brief, then three stages inside one 3D engine, the last one a harder case without the helper.
// Every mission is written to one of four levels (docs/process/observatory.md):
//   1 first look: everyday words, no formulas, compare by eye, fully guided
//   2 naming things: proper terms, each explained once; formulas as names
//   3 measuring: rounded numbers, the app does the sums, one formula per constellation
//   4 working alone: real values, estimate first, formulas as tools
import type { Bi } from '../i18n';

const b = (en: string, de: string): Bi => ({ en, de });

export type VisitorId = 'fenna' | 'jonah' | 'noor';
export type Level = 1 | 2 | 3 | 4;

export interface MissionStage {
  title: Bi;
  goal: Bi;
  hint: Bi;
  /** Shown when the stage is solved (a mission may replace it, e.g. with a line about the element picked). */
  found: Bi;
}

export interface Mission {
  id: string;
  level: Level;
  constellation: string;
  /** Position of the star on the sky (viewBox 0 0 360 430). */
  at: [number, number];
  visitor: VisitorId;
  who: Bi;
  title: Bi;
  /** The question the star is named after. */
  question: Bi;
  engine: Bi;
  minutes: number;
  brief: Bi[];
  stages: MissionStage[];
  thanks: Bi;
  log: Bi;
  /** One fact from the real world, shown with the logbook entry. */
  fact: Bi;
  /** Extra lines the mission's code picks from (feedback for particular answers). */
  lines: Record<string, Bi>;
}

export interface Constellation {
  id: string;
  level: Level;
  name: Bi;
  lead: Bi;
  /** Lines between stars: mission ids, or 'dark:N' for the Nth dark star below. */
  lines: [string, string][];
  /** Stars of missions still to come. */
  dark: [number, number][];
  /** A constellation from further up the ladder, open as a look ahead. */
  ahead?: boolean;
}

export const LEVEL_NAME: Record<Level, Bi> = {
  1: b('Level 1 · First look', 'Stufe 1 · Erster Blick'),
  2: b('Level 2 · Naming things', 'Stufe 2 · Dinge benennen'),
  3: b('Level 3 · Measuring', 'Stufe 3 · Messen'),
  4: b('Level 4 · Working alone', 'Stufe 4 · Allein arbeiten'),
};

export const FRAME = {
  app: b('Orbitarium Observatory', 'Orbitarium Observatory'),
  home: b('The observatory', 'Das Observatorium'),
  intro: b(
    'The sky over the observatory has gone dark. The old logbook has a single rule: a star lights up when a question brought to the door is answered. Someone is knocking.',
    'Der Himmel über dem Observatorium ist dunkel geworden. Im alten Logbuch steht eine einzige Regel: Ein Stern geht an, wenn eine Frage beantwortet wird, die jemand an die Tür bringt. Es klopft.'),
  some: b('The sky is filling up. Whoever knocks next, the door is open.', 'Der Himmel füllt sich. Wer auch als Nächstes klopft, die Tür steht offen.'),
  welcome: b('Chemistry as questions people bring to an observatory. Each answer is a short mission in a 3D lab, and each one lights a star.',
    'Chemie als Fragen, die Menschen zu einem Observatorium bringen. Jede Antwort ist eine kurze Mission in einem 3D-Labor, und jede lässt einen Stern leuchten.'),
  enter: b('Open the observatory', 'Observatorium öffnen'),
  ahead: b('A look ahead', 'Ein Blick voraus'),
  darkNote: b('The faint stars are questions nobody has brought yet.', 'Die blassen Sterne sind Fragen, die noch niemand gebracht hat.'),
};

export const CONSTELLATIONS: Constellation[] = [
  { id: 'map', level: 1, name: b('The Map', 'Die Karte'),
    lead: b('How the elements are sorted, and what their place tells you.', 'Wie die Elemente sortiert sind und was ihr Platz verrät.'),
    lines: [['salt', 'balloon'], ['balloon', 'dark:0'], ['salt', 'dark:1'], ['dark:1', 'dark:2']],
    dark: [[232, 300], [66, 372], [150, 392]] },
  { id: 'scales', level: 3, name: b('The Scales', 'Die Waage'), ahead: true,
    lead: b('Counting what is too small to count.', 'Zählen, was zum Zählen zu klein ist.'),
    lines: [['dark:0', 'redgold'], ['dark:0', 'dark:1'], ['redgold', 'dark:2'], ['dark:1', 'dark:3']],
    dark: [[214, 52], [130, 118], [318, 170], [100, 176]] },
];

export const MISSIONS: Mission[] = [
  {
    id: 'salt', level: 1, constellation: 'map', at: [84, 318], visitor: 'fenna', minutes: 6,
    who: b('Fenna, runs a stall at the market', 'Fenna, hat einen Stand auf dem Markt'),
    title: b('The other salt', 'Das andere Salz'),
    question: b('Why can potassium stand in for sodium?', 'Warum kann Kalium das Natrium ersetzen?'),
    engine: b('The map of the elements, flat or as a 3D landscape', 'Die Karte der Elemente, flach oder als 3D-Landschaft'),
    brief: [
      b('A customer asked me for salt with less sodium. I found this packet. On the back it says potassium.',
        'Eine Kundin wollte Salz mit weniger Natrium. Ich habe dieses Päckchen gefunden. Hinten drauf steht Kalium.'),
      b('It tastes salty all the same. How can a different element do sodium\'s job? You keep a map of all the elements up here. Can it tell us?',
        'Es schmeckt trotzdem salzig. Wie kann ein anderes Element die Arbeit von Natrium übernehmen? Ihr habt hier oben eine Karte aller Elemente. Kann sie es uns sagen?'),
    ],
    stages: [
      { title: b('Find sodium', 'Finde Natrium'),
        goal: b('This is the map of the elements. Each tile is one element, with a short symbol. Table salt contains sodium, symbol Na. Find it and tap it.',
          'Das ist die Karte der Elemente. Jedes Feld ist ein Element, mit einem kurzen Symbol. Kochsalz enthält Natrium, Symbol Na. Finde es und tippe es an.'),
        hint: b('Na is at the far left, in the third row from the top.', 'Na steht ganz links, in der dritten Reihe von oben.'),
        found: b('That is sodium. Look at the tiles above and below it: they have the same colour. On this map, one colour marks one family of elements.',
          'Das ist Natrium. Schau auf die Felder darüber und darunter: Sie haben dieselbe Farbe. Auf dieser Karte steht eine Farbe für eine Familie von Elementen.') },
      { title: b('Find its stand-in', 'Finde den Ersatz'),
        goal: b('The packet says potassium, symbol K. Find it. One clue: it belongs to the same family as sodium.',
          'Auf dem Päckchen steht Kalium, Symbol K. Finde es. Ein Hinweis: Es gehört zur selben Familie wie Natrium.'),
        hint: b('Look directly below sodium.', 'Schau direkt unter Natrium.'),
        found: b('Potassium sits directly under sodium. The elements in one column are a family: they behave alike. That is why potassium can take sodium\'s place in salt.',
          'Kalium steht direkt unter Natrium. Die Elemente einer Spalte sind eine Familie: Sie verhalten sich ähnlich. Deshalb kann Kalium im Salz den Platz von Natrium einnehmen.') },
      { title: b('Without the family colours', 'Ohne die Familienfarben'),
        goal: b('The family colours are gone: now each row has a colour. The other half of table salt is chlorine, Cl, near the right edge. Pools use chlorine to keep the water clean. Find a relative of chlorine that could do a similar job.',
          'Die Familienfarben sind weg: Jetzt hat jede Reihe eine Farbe. Die andere Hälfte von Kochsalz ist Chlor, Cl, nahe am rechten Rand. Schwimmbäder halten mit Chlor das Wasser sauber. Finde einen Verwandten von Chlor, der Ähnliches leisten könnte.'),
        hint: b('Relatives share a column. Find Cl, then look straight up or down.', 'Verwandte stehen in derselben Spalte. Finde Cl und schau dann gerade nach oben oder unten.'),
        found: b('A relative of chlorine: same column, same family.', 'Ein Verwandter von Chlor: gleiche Spalte, gleiche Familie.') },
    ],
    lines: {
      notSodium: b('That is {el}. Sodium has the symbol Na.', 'Das ist {el}. Natrium hat das Symbol Na.'),
      notPotassium: b('That is {el}. Potassium has the symbol K, and it is in sodium\'s family.', 'Das ist {el}. Kalium hat das Symbol K und gehört zur Familie von Natrium.'),
      chlorine: b('That is chlorine itself. Now find a relative: an element in the same column.', 'Das ist Chlor selbst. Finde jetzt einen Verwandten: ein Element in derselben Spalte.'),
      otherFamily: b('That is {el}. It is in a different column, so it belongs to another family. Relatives of chlorine sit straight above or below it.',
        'Das ist {el}. Es steht in einer anderen Spalte, gehört also zu einer anderen Familie. Verwandte von Chlor stehen gerade darüber oder darunter.'),
      tooRare: b('That is {el}: same column, so same family. But it is so rare and short-lived that nobody could fill a pool with it. Try a relative closer to chlorine.',
        'Das ist {el}: gleiche Spalte, also gleiche Familie. Aber es ist so selten und kurzlebig, dass niemand ein Becken damit füllen könnte. Probier einen Verwandten näher an Chlor.'),
      bromine: b('Bromine, directly under chlorine: same family. Hot tubs really do use bromine instead of chlorine to keep the water clean.',
        'Brom, direkt unter Chlor: gleiche Familie. In Whirlpools wird tatsächlich Brom statt Chlor verwendet, um das Wasser sauber zu halten.'),
      fluorine: b('Fluorine, directly above chlorine: same family. You meet it every morning, as fluoride in toothpaste.',
        'Fluor, direkt über Chlor: gleiche Familie. Du begegnest ihm jeden Morgen, als Fluorid in der Zahnpasta.'),
      iodine: b('Iodine, two places below chlorine: same family. It is the brown liquid used to disinfect wounds.',
        'Iod, zwei Plätze unter Chlor: gleiche Familie. Es ist die braune Flüssigkeit, mit der man Wunden desinfiziert.'),
    },
    thanks: b('So your map is sorted like my stall: relatives stay together. I\'ll tell my customer she can trust the packet.',
      'Eure Karte ist also sortiert wie mein Stand: Verwandte bleiben zusammen. Ich sage meiner Kundin, dass sie dem Päckchen trauen kann.'),
    log: b('A column of the periodic table is a family. Its elements behave alike.', 'Eine Spalte des Periodensystems ist eine Familie. Ihre Elemente verhalten sich ähnlich.'),
    fact: b('Low-sodium salt from the shop is usually a mix of ordinary salt and potassium chloride.', 'Natriumarmes Salz aus dem Laden ist meist eine Mischung aus gewöhnlichem Salz und Kaliumchlorid.'),
  },
  {
    id: 'balloon', level: 1, constellation: 'map', at: [168, 262], visitor: 'jonah', minutes: 6,
    who: b('Jonah, nine years old, lives down the hill', 'Jonah, neun Jahre alt, wohnt unten am Hang'),
    title: b('The safe balloon', 'Der sichere Ballon'),
    question: b('Why does hydrogen burn and helium not?', 'Warum brennt Wasserstoff und Helium nicht?'),
    engine: b('In the 3D lab · the atom viewer', 'Im 3D-Labor · der Atom-Betrachter'),
    brief: [
      b('My balloon is filled with helium. Grandpa says they used hydrogen long ago, and it could catch fire.',
        'Mein Ballon ist mit Helium gefüllt. Opa sagt, früher hat man Wasserstoff genommen, und der konnte Feuer fangen.'),
      b('On your map the two are right next to each other. Why is one dangerous and the other one not? Can we look inside them?',
        'Auf eurer Karte stehen die beiden direkt nebeneinander. Warum ist der eine gefährlich und der andere nicht? Können wir in sie hineinschauen?'),
    ],
    stages: [
      { title: b('Look inside both', 'Schau in beide hinein'),
        goal: b('This is a hydrogen atom: one electron, the small dot, in a shell that has room for two. Step one element further, to helium.',
          'Das ist ein Wasserstoffatom: ein Elektron, der kleine Punkt, in einer Schale mit Platz für zwei. Geh ein Element weiter, zu Helium.'),
        hint: b('Tap “Next” under the picture.', 'Tippe unter dem Bild auf „Weiter“.'),
        found: b('Helium has two electrons, and the first shell holds exactly two: it is full. An atom whose outer shell is full hardly reacts with anything. Hydrogen\'s shell is not full, so hydrogen reacts, for example by burning.',
          'Helium hat zwei Elektronen, und die erste Schale fasst genau zwei: Sie ist voll. Ein Atom mit voller Außenschale reagiert mit fast nichts. Die Schale von Wasserstoff ist nicht voll, also reagiert Wasserstoff, zum Beispiel indem er brennt.') },
      { title: b('Find the next quiet one', 'Finde das nächste ruhige'),
        goal: b('Keep stepping. The second shell holds eight electrons. Stop at the element where it is full, then tap the button.',
          'Geh weiter. Die zweite Schale fasst acht Elektronen. Halte bei dem Element an, bei dem sie voll ist, und tippe dann auf den Knopf.'),
        hint: b('Watch the line “shells” at the top of the picture. You are looking for 2 · 8.', 'Achte auf die Zeile „Schalen“ oben im Bild. Du suchst 2 · 8.'),
        found: b('Neon: 2 · 8, both shells full. Like helium, neon reacts with almost nothing. It is the gas that glows in red neon signs.',
          'Neon: 2 · 8, beide Schalen voll. Wie Helium reagiert Neon mit fast nichts. Es ist das Gas, das in roten Leuchtreklamen leuchtet.') },
      { title: b('One more of the family', 'Noch eines aus der Familie'),
        goal: b('Old light bulbs are filled with a gas from this quiet family, so that the glowing wire does not burn up. It is the next one after neon. Find it.',
          'Alte Glühbirnen sind mit einem Gas aus dieser ruhigen Familie gefüllt, damit der glühende Draht nicht verbrennt. Es ist das nächste nach Neon. Finde es.'),
        hint: b('The quiet ones have eight electrons in their outer shell. Step on until the last number in “shells” is 8 again.',
          'Die ruhigen haben acht Elektronen in der Außenschale. Geh weiter, bis die letzte Zahl bei „Schalen“ wieder 8 ist.'),
        found: b('Argon: 2 · 8 · 8, eight outer electrons again. Helium, neon and argon stand in one column of the map: the noble gases, a family that reacts with almost nothing.',
          'Argon: 2 · 8 · 8, wieder acht Außenelektronen. Helium, Neon und Argon stehen in einer Spalte der Karte: die Edelgase, eine Familie, die mit fast nichts reagiert.') },
    ],
    lines: {
      commit2: b('The second shell is full here', 'Hier ist die zweite Schale voll'),
      commit3: b('This is the one', 'Das ist es'),
      notFull: b('{el} has {n} of 8 electrons in its second shell. Not full yet.', '{el} hat {n} von 8 Elektronen in der zweiten Schale. Noch nicht voll.'),
      tooFar: b('{el} has already started a third shell. Go back to the element where the second one has just filled up.',
        '{el} hat schon eine dritte Schale begonnen. Geh zurück zu dem Element, bei dem die zweite gerade voll geworden ist.'),
      firstShell: b('{el} has no second shell yet, or nothing in it. Keep stepping.', '{el} hat noch keine zweite Schale oder nichts darin. Geh weiter.'),
      notEight: b('{el} has {n} outer electrons. The quiet family has eight.', '{el} hat {n} Außenelektronen. Die ruhige Familie hat acht.'),
      already: b('You have already met {el}. The bulb gas is the next one of the family after neon.', '{el} kennst du schon. Das Glühbirnen-Gas ist das nächste aus der Familie nach Neon.'),
    },
    thanks: b('So helium just keeps to itself. That\'s why my balloon is safe!', 'Helium bleibt also einfach für sich. Deshalb ist mein Ballon sicher!'),
    log: b('Atoms with a full outer shell, or with eight outer electrons, hardly react. They form one family: the noble gases.',
      'Atome mit voller Außenschale oder mit acht Außenelektronen reagieren kaum. Sie bilden eine Familie: die Edelgase.'),
    fact: b('Airships were filled with hydrogen until the 1930s. Today balloons and airships use helium.', 'Luftschiffe wurden bis in die 1930er-Jahre mit Wasserstoff gefüllt. Heute nimmt man für Ballons und Luftschiffe Helium.'),
  },
  {
    id: 'redgold', level: 3, constellation: 'scales', at: [262, 104], visitor: 'noor', minutes: 10,
    who: b('Noor, goldsmith from the lower town', 'Noor, Goldschmiedin aus der Unterstadt'),
    title: b('Noor\'s red gold', 'Noors Rotgold'),
    question: b('Same mass, same number of atoms?', 'Gleiche Masse, gleich viele Atome?'),
    engine: b('In the 3D lab · the Zoom Ladder', 'Im 3D-Labor · die Zoomleiter'),
    brief: [
      b('A customer wants a ring of red gold with one copper atom for every gold atom.', 'Eine Kundin möchte einen Ring aus Rotgold mit einem Kupferatom auf jedes Goldatom.'),
      b('I melted equal masses of gold and copper, and the colour came out far too red. Can we find out on your balance what I missed?',
        'Ich habe gleiche Massen Gold und Kupfer geschmolzen, und die Farbe ist viel zu rot geworden. Können wir auf eurer Waage herausfinden, was ich übersehen habe?'),
    ],
    stages: [
      { title: b('See what went wrong', 'Sieh nach, was schiefging'),
        goal: b('Equal masses are on the balance: 197 g each. Climb down the ladder to the particles. How many copper atoms are there for each gold atom?',
          'Auf der Waage liegen gleiche Massen: je 197 g. Klettere die Leiter hinunter bis zu den Teilchen. Wie viele Kupferatome kommen auf ein Goldatom?'),
        hint: b('Tap “4 Particles” under the picture.', 'Tippe unter dem Bild auf „4 Teilchen“.'),
        found: b('About three copper atoms per gold atom. Copper has the smaller molar mass, 64 g/mol against 197 g/mol, so the same mass is about three times the amount.',
          'Etwa drei Kupferatome pro Goldatom. Kupfer hat die kleinere molare Masse, 64 g/mol gegenüber 197 g/mol, also ist die gleiche Masse etwa die dreifache Stoffmenge.') },
      { title: b('Fix the mix', 'Bring die Mischung in Ordnung'),
        goal: b('Change the copper until both samples are the same amount in moles. Every level of the ladder shows how close you are.',
          'Ändere das Kupfer, bis beide Proben dieselbe Stoffmenge in Mol haben. Jede Stufe der Leiter zeigt dir, wie nah du bist.'),
        hint: b('On “2 Moles” the gold fills exactly one box: 1 mol. Take copper away until it fills exactly one box as well.',
          'Auf „2 Mol“ füllt das Gold genau einen Kasten: 1 mol. Nimm Kupfer weg, bis es auch genau einen Kasten füllt.'),
        found: b('1 mol of each: 197 g of gold, 64 g of copper. Equal amounts, so equal numbers of atoms, at very different masses. In short: n = m ÷ M.',
          'Von jedem 1 mol: 197 g Gold, 64 g Kupfer. Gleiche Stoffmengen, also gleich viele Atome, bei ganz verschiedenen Massen. Kurz: n = m ÷ M.') },
      { title: b('A harder order', 'Ein schwierigerer Auftrag'),
        goal: b('Next ring, a pale gold: one silver atom per gold atom, and only 50 g of gold. The atom counter is off. Find the mass of silver with the ladder, then melt.',
          'Nächster Ring, ein helles Gold: ein Silberatom pro Goldatom, und nur 50 g Gold. Der Atomzähler ist aus. Finde die Masse an Silber mit der Leiter, dann schmilz.'),
        hint: b('Equal numbers of atoms means equal amounts. Go to “2 Moles” and change the silver until both samples show the same value.',
          'Gleich viele Atome heißt gleiche Stoffmengen. Geh auf „2 Mol“ und ändere das Silber, bis beide Proben denselben Wert zeigen.'),
        found: b('One to one again: 50 g of gold and about 27 g of silver are both about 0.25 mol. You found it without the counter.',
          'Wieder eins zu eins: 50 g Gold und etwa 27 g Silber sind beide etwa 0,25 mol. Du hast es ohne den Zähler gefunden.') },
    ],
    lines: {
      ladderNote: b('The ladder shows the same two samples at four zoom levels. Tap a level under the picture to climb.',
        'Die Leiter zeigt dieselben zwei Proben auf vier Zoomstufen. Tippe unter dem Bild auf eine Stufe, um zu klettern.'),
      counter: b('Copper atoms per gold atom', 'Kupferatome pro Goldatom'),
      counterOff: b('Atom counter: off', 'Atomzähler: aus'),
      melt: b('Melt the ring', 'Ring schmelzen'),
      tooMuch: b('The ring comes out too pale: counted in atoms, there is more silver than gold. Take some off and melt again.',
        'Der Ring wird zu blass: In Atomen gezählt ist mehr Silber als Gold drin. Nimm etwas weg und schmilz noch einmal.'),
      tooLittle: b('The ring comes out too yellow: some gold atoms have no silver partner. Add silver and melt again.',
        'Der Ring wird zu gelb: Manche Goldatome haben keinen Silberpartner. Gib Silber dazu und schmilz noch einmal.'),
    },
    thanks: b('So I weigh out by amount, not by mass. And my red gold is three quarters gold by mass, yet half and half by atoms. I won\'t forget that.',
      'Ich wiege also nach Stoffmenge ab, nicht nach Masse. Und mein Rotgold ist nach Masse zu drei Vierteln Gold, nach Atomen aber halb und halb. Das vergesse ich nicht.'),
    log: b('Equal amounts in moles are equal numbers of particles, not equal masses: n = m ÷ M.', 'Gleiche Stoffmengen in Mol sind gleich viele Teilchen, nicht gleiche Massen: n = m ÷ M.'),
    fact: b('Red gold with one copper atom per gold atom is about three quarters gold by mass. Jewellers call that 18 carat.',
      'Rotgold mit einem Kupferatom pro Goldatom besteht nach Masse zu etwa drei Vierteln aus Gold. Juweliere nennen das 18 Karat.'),
  },
];

export const missionById = (id: string): Mission | undefined => MISSIONS.find((m) => m.id === id);
