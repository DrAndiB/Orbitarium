import type { Bi } from '../i18n';

export interface Concept { id: string; name: Bi; }
export interface UnitInfo {
  n: number;
  module: number;
  name: Bi;
  engine: string;
  phase: number;          // build phase that delivers the unit
  concepts: Concept[];
  playable?: boolean;
}
export interface ModuleInfo { n: number; name: Bi; }

export const MODULES: ModuleInfo[] = [
  { n: 0, name: { en: 'The map', de: 'Die Karte' } },
  { n: 1, name: { en: 'Atoms', de: 'Atome' } },
  { n: 2, name: { en: 'Bonding', de: 'Bindung' } },
  { n: 3, name: { en: 'Intermolecular forces', de: 'Zwischenmolekulare Kräfte' } },
  { n: 4, name: { en: 'The mole', de: 'Das Mol' } },
  { n: 5, name: { en: 'Thermodynamics', de: 'Thermodynamik' } },
  { n: 6, name: { en: 'Kinetics and equilibrium', de: 'Kinetik und Gleichgewicht' } },
  { n: 7, name: { en: 'Acids and bases', de: 'Säuren und Basen' } },
  { n: 8, name: { en: 'Redox and electrochemistry', de: 'Redox und Elektrochemie' } },
  { n: 9, name: { en: 'Organic structures', de: 'Organische Strukturen' } },
  { n: 10, name: { en: 'Organic reactions', de: 'Organische Reaktionen' } },
];

const c = (id: string, en: string, de: string): Concept => ({ id, name: { en, de } });
const u = (n: number, module: number, en: string, de: string, engine: string, phase: number, concepts: Concept[] = []): UnitInfo =>
  ({ n, module, name: { en, de }, engine, phase, concepts: concepts.length ? concepts : [c(`u${n}.core`, en, de)] });

export const UNITS: UnitInfo[] = [
  u(0, 0, 'The periodic table as a map', 'Das Periodensystem als Karte', 'Periodic Table', 0, [
    c('u0.rows-shells', 'A row is a shell', 'Die Periode gibt die Zahl der Schalen an'),
    c('u0.columns-outer', 'A main-group column counts outer electrons', 'Eine Hauptgruppen-Spalte zählt Außenelektronen'),
    c('u0.families', 'A column is a family that behaves alike', 'Eine Spalte ist eine Familie mit ähnlichem Verhalten'),
    c('u0.blocks', 'Blocks show which orbitals are filling', 'Blöcke zeigen, welche Orbitale sich füllen'),
    c('u0.core-elements', 'The core elements and where they sit', 'Die Kernelemente und wo sie stehen'),
    c('u0.mass-average', 'Atomic mass is an isotope average', 'Die Atommasse ist ein Isotopen-Mittelwert'),
  ]),
  u(1, 1, 'Shells and orbitals', 'Schalen und Orbitale', 'Orbital Viewer', 1, [
    c('u1.levels-light', 'Electrons have only certain energies; a jump down gives light of one colour', 'Elektronen haben nur bestimmte Energien; ein Sprung nach unten sendet Licht einer bestimmten Wellenlänge aus'),
    c('u1.shells', 'Shell n holds up to 2n² electrons', 'Schale n fasst bis zu 2n² Elektronen'),
    c('u1.subshells', 's, p, d, f hold 2, 6, 10, 14; shell n has n subshells', 's, p, d, f fassen 2, 6, 10, 14; Schale n hat n Unterschalen'),
    c('u1.orbit-vs-orbital', 'Orbitals are clouds, not paths', 'Orbitale sind Wolken, keine Bahnen'),
    c('u1.filling-order', 'The lowest-energy free orbitals fill first: 4s before 3d', 'Die energieärmsten freien Orbitale werden zuerst besetzt: 4s vor 3d'),
    c('u1.config', 'Reading and writing an electron configuration', 'Elektronenkonfigurationen lesen und schreiben'),
  ]),
  u(2, 1, 'Z_{eff} and atomic radius', 'Z_{eff} und Atomradius', 'Orbital Viewer', 1, [
    c('u2.zeff', 'Z_{eff} ≈ Z − inner electrons: the effective nuclear charge the outer electrons feel', 'Z_{eff} ≈ Z − innere Elektronen: die effektive Kernladung, die die Außenelektronen spüren'),
    c('u2.shielding', 'Inner electrons shield the outer ones from the nucleus', 'Innere Elektronen schirmen die äußeren vom Kern ab'),
    c('u2.radius-trend', 'Radius shrinks across a period, grows down a group', 'Der Atomradius sinkt in der Periode und wächst in der Gruppe'),
    c('u2.distance', 'Down a group, the extra shell wins: Z_{eff} stays about the same', 'In der Gruppe nach unten entscheidet die zusätzliche Schale: Die effektive Kernladung bleibt etwa gleich'),
    c('u2.ions-size', 'Positive ions are smaller than their atoms, negative ions bigger', 'Positive Ionen sind kleiner als ihre Atome, negative größer'),
    c('u2.isoelectronic', 'Same number of electrons, more protons: smaller', 'Gleich viele Elektronen, mehr Protonen: kleiner'),
  ]),
  u(3, 1, 'Ionization and ion charges', 'Ionisierung und Ionenladungen', 'Orbital Viewer', 1, [
    c('u3.ie-definition', 'Ionization energy: the energy to pull off the outermost electron', 'Ionisierungsenergie: die Energie, um das äußerste Elektron abzuziehen'),
    c('u3.ie-trend', 'First ionization energy rises across a period, falls down a group', 'Die erste Ionisierungsenergie steigt in der Periode und fällt in der Gruppe'),
    c('u3.ie-cliff', 'The ionization cliff reveals the outer electrons', 'Der Sprung der Ionisierungsenergie zeigt die Außenelektronen'),
    c('u3.ion-charges', 'Ion charges from the group', 'Ionenladungen aus der Gruppe'),
    c('u3.noble-config', 'Ions often have a noble gas\'s electron configuration but stay their own element', 'Ionen haben oft die Elektronenkonfiguration eines Edelgases, bleiben aber ihr eigenes Element'),
    c('u3.gain-vs-lose', 'Metals lose electrons, non-metals gain them', 'Metalle geben Elektronen ab, Nichtmetalle nehmen sie auf'),
  ]),
  u(4, 2, 'Ionic bonding', 'Ionenbindung', 'Lattice Builder', 1, [
    c('u4.transfer', 'Electron transfer turns atoms into ions', 'Durch Elektronenübergang werden aus Atomen Ionen'),
    c('u4.lattice', 'Salts form an ionic lattice, not molecules', 'Salze bilden ein Ionengitter, keine Moleküle'),
    c('u4.coulomb', 'Lattice energy grows with the charges and falls with distance', 'Die Gitterenergie wächst mit den Ladungen und sinkt mit dem Abstand'),
    c('u4.formula-ratio', 'Charges balance: the formula is the ion ratio', 'Ladungen gleichen sich aus: Die Formel ist das Ionenverhältnis'),
    c('u4.properties', 'High melting points; conducts only when molten or dissolved', 'Hohe Schmelzpunkte; Salze leiten nur geschmolzen oder gelöst'),
    c('u4.brittle', 'A shifted layer puts like charges side by side: brittle', 'Eine verschobene Schicht bringt gleich geladene Ionen nebeneinander: spröde'),
  ]),
  u(5, 2, 'Covalent bonds and electronegativity', 'Atombindung und Elektronegativität', 'Charge Field', 1, [
    c('u5.sharing', 'A covalent bond is a shared electron pair', 'Eine Atombindung ist ein gemeinsames Elektronenpaar'),
    c('u5.bond-count', 'Each shared pair counts for both atoms; small atoms usually bond until they count eight (the octet rule)', 'Jedes gemeinsame Elektronenpaar zählt für beide Atome; kleine Atome binden meist, bis sie ein Elektronenoktett haben (Oktettregel)'),
    c('u5.multiple-bonds', 'Double and triple bonds are shorter and stronger', 'Doppel- und Dreifachbindungen sind kürzer und stärker'),
    c('u5.en', 'Electronegativity: how strongly an atom attracts shared electrons', 'Elektronegativität: wie stark ein Atom gemeinsame Elektronen anzieht'),
    c('u5.partial-charges', 'Unequal sharing leaves partial charges, δ+ and δ−', 'Ungleiches Teilen erzeugt Partialladungen, δ+ und δ−'),
    c('u5.delta-chi', 'Δχ bands: nonpolar, polar, ionic', 'ΔEN-Bereiche: unpolar, polar, ionisch'),
  ]),
  u(6, 2, 'Lone pairs and shape', 'Freie Elektronenpaare und Molekülgestalt', 'Molecule Workbench', 0, [
    c('u6.pairs-repel', 'Electron pairs spread as far apart as possible', 'Elektronenpaare verteilen sich so weit wie möglich'),
    c('u6.lp-count', 'Lone pairs take up directions too', 'Freie Paare besetzen auch Richtungen'),
    c('u6.shape-from-atoms', 'The shape is named from the atoms only', 'Die Gestalt wird nur nach den Atomen benannt'),
    c('u6.lp-squeeze', 'Lone pairs squeeze bond angles', 'Freie Paare stauchen Bindungswinkel'),
    c('u6.multiple-bond', 'A double or triple bond counts as one direction', 'Doppel- und Dreifachbindung zählen als eine Richtung'),
    c('u6.symmetry', 'Symmetric shapes cancel bond dipoles', 'Symmetrische Gestalten heben Bindungsdipole auf'),
  ]),
  u(7, 2, 'Who carries the charge', 'Wer trägt die Ladung', 'Lattice Builder', 1, [
    c('u7.carriers', 'Conduction needs charged particles that can move', 'Leitfähigkeit braucht bewegliche geladene Teilchen'),
    c('u7.metallic', 'In a metal, outer electrons spread over the whole lattice and carry the current', 'Im Metall verteilen sich die Außenelektronen über das ganze Gitter und tragen den Strom'),
    c('u7.salt-solid', 'Solid salts do not conduct: their ions are held in place', 'Feste Salze leiten nicht: Ihre Ionen sitzen fest im Gitter'),
    c('u7.salt-free', 'Molten or dissolved, a salt conducts: its ions move, positive ones to the negative pole', 'Geschmolzen oder gelöst leitet ein Salz: Die Ionen wandern, die positiven zum Minuspol'),
    c('u7.molecular', 'Molecular substances barely conduct, even polar ones: no free charges', 'Molekulare Stoffe leiten kaum, auch polare: keine freien Ladungen'),
    c('u7.bond-types', 'Metallic, ionic or covalent: the bond type predicts the properties', 'Metall-, Ionen- oder Atombindung: Die Bindungsart sagt die Eigenschaften voraus'),
  ]),
  u(8, 3, 'Dispersion', 'Dispersionskräfte', 'Particle Box', 1, [
    c('u8.instant-dipole', 'Moving electrons make brief dipoles that pull on neighbours: dispersion', 'Bewegte Elektronen erzeugen kurzlebige Dipole, die Nachbarn anziehen: Dispersion'),
    c('u8.dispersion', 'More electrons, stronger dispersion', 'Mehr Elektronen, stärkere Dispersion'),
    c('u8.shape', 'Long molecules touch more than compact ones', 'Lange Moleküle berühren sich stärker als kompakte'),
    c('u8.boiling', 'Boiling separates whole molecules; the bonds inside them stay', 'Beim Sieden trennen sich ganze Moleküle; die Bindungen in ihnen bleiben'),
    c('u8.everywhere', 'Dispersion acts between all particles, polar or not', 'Dispersion wirkt zwischen allen Teilchen, ob polar oder nicht'),
    c('u8.state', 'Stronger attraction, higher boiling point: gas, liquid or solid at room temperature', 'Stärkere Anziehung, höherer Siedepunkt: gasförmig, flüssig oder fest bei Raumtemperatur'),
  ]),
  u(9, 3, 'Dipole–dipole', 'Dipol-Dipol-Kräfte', 'Particle Box', 1, [
    c('u9.dipole', 'Permanent dipoles attract end to end', 'Permanente Dipole ziehen sich an den Enden an'),
    c('u9.polar-needed', 'Only polar molecules have dipole–dipole forces; symmetric ones like CO₂ do not', 'Nur polare Moleküle haben Dipol-Dipol-Kräfte; symmetrische wie CO₂ nicht'),
    c('u9.fair-compare', 'Compare molecules of similar size: then the polar one boils higher', 'Moleküle ähnlicher Größe vergleichen: Dann siedet das polare höher'),
    c('u9.dispersion-wins', 'Dispersion can outweigh a dipole: HI boils above HCl', 'Dispersion kann einen Dipol übertreffen: HI siedet höher als HCl'),
    c('u9.scale', 'Forces between molecules are far weaker than the bonds inside them', 'Kräfte zwischen Molekülen sind viel schwächer als die Bindungen in ihnen'),
    c('u9.add-up', 'Real molecules feel several forces at once, and they add up', 'Echte Moleküle spüren mehrere Kräfte zugleich, und sie addieren sich'),
  ]),
  u(10, 3, 'Hydrogen-bond donors and acceptors', 'Wasserstoffbrücken: Donor und Akzeptor', 'Molecule Workbench', 1, [
    c('u10.donor-acceptor', 'Donor: H on N, O or F; acceptor: a lone pair on N, O or F', 'Donor: H an N, O oder F; Akzeptor: freies Paar an N, O oder F'),
    c('u10.why-nof', 'Strong hydrogen bonds need N, O or F: strongly electronegative and small', 'Starke Wasserstoffbrücken brauchen N, O oder F: stark elektronegativ und klein'),
    c('u10.anomaly', 'H₂O, HF and NH₃ boil far above the trend of their groups', 'H₂O, HF und NH₃ sieden weit über dem Trend ihrer Gruppen'),
    c('u10.count', 'Donors and acceptors must pair up: water has two of each', 'Donoren und Akzeptoren müssen sich paaren: Wasser hat von beiden zwei'),
    c('u10.acceptor-only', 'Acceptors without donors (ethers, ketones) bond to water but not to each other', 'Akzeptoren ohne Donor (Ether, Ketone) binden an Wasser, aber nicht aneinander'),
    c('u10.not-covalent', 'A hydrogen bond is an attraction, usually between molecules, far weaker than a covalent bond', 'Eine Wasserstoffbrücke ist eine Anziehung, meist zwischen Molekülen, viel schwächer als eine Atombindung'),
  ]),
  u(11, 3, "Water's network and solubility", 'Das Netzwerk des Wassers und Löslichkeit', 'Particle Box', 1, [
    c('u11.network', 'Each water molecule can take part in four hydrogen bonds: a network', 'Jedes Wassermolekül kann an vier Wasserstoffbrücken beteiligt sein: ein Netzwerk'),
    c('u11.ice', 'Ice is an open network, less dense than liquid water, so it floats', 'Eis ist ein offenes Netzwerk, weniger dicht als flüssiges Wasser, deshalb schwimmt es'),
    c('u11.like', 'Like dissolves like: mixing needs new attractions about as strong as the old ones', 'Ähnliches löst sich in Ähnlichem: Mischen braucht neue Anziehungen, etwa so stark wie die alten'),
    c('u11.hydration', 'Water dissolves a salt by surrounding each ion with turned water molecules', 'Wasser löst ein Salz, indem es jedes Ion mit ausgerichteten Wassermolekülen umgibt'),
    c('u11.chain', 'The longer the nonpolar chain, the less an alcohol dissolves in water', 'Je länger die unpolare Kette, desto schlechter löst sich ein Alkohol in Wasser'),
    c('u11.no-repulsion', 'Oil and water do not repel: water molecules simply attract each other more', 'Öl und Wasser stoßen sich nicht ab: Wassermoleküle ziehen sich einfach stärker an'),
  ]),
  u(12, 4, 'Counting by weighing', 'Zählen durch Wiegen', 'Zoom Ladder', 2, [
    c('u12.too-many', 'Atoms are far too small and too many to count one by one', 'Atome sind viel zu klein und zu zahlreich, um sie einzeln zu zählen'),
    c('u12.weigh-to-count', 'Identical items can be counted by weighing', 'Gleiche Teilchen kann man durch Wiegen zählen'),
    c('u12.mole', 'The mole is a count: 1 mol = 6.022 × 10²³ particles (Avogadro constant)', 'Das Mol ist eine Anzahl: 1 mol = 6,022 · 10²³ Teilchen (Avogadro-Konstante)'),
    c('u12.molar-mass', "An element's molar mass in g/mol has the same number as its atomic mass in u", 'Die molare Masse eines Elements in g/mol hat denselben Zahlenwert wie seine Atommasse in u'),
    c('u12.n-m-M', 'n = m / M turns a mass into an amount in moles', 'n = m / M rechnet eine Masse in eine Stoffmenge um'),
    c('u12.equal-moles', 'Equal amounts in moles hold equal numbers of particles, not equal masses', 'Gleiche Stoffmengen enthalten gleich viele Teilchen, nicht gleiche Massen'),
  ]),
  u(13, 4, 'Formulas and molar mass', 'Formeln und molare Masse', 'Zoom Ladder', 2, [
    c('u13.formula-count', 'A formula counts the atoms in one particle; a subscript counts the atom (or bracket) before it', 'Eine Formel zählt die Atome in einem Teilchen; der Index gilt für das Atom (oder die Klammer) davor'),
    c('u13.molar-mass-sum', "A compound's molar mass is the sum of its atoms' masses, each times its count", 'Die molare Masse einer Verbindung ist die Summe der Atommassen, jede mal ihre Anzahl'),
    c('u13.mol-of-atoms', '1 mol of a compound holds its atoms in the same ratio: 1 mol H₂O has 2 mol H atoms', '1 mol einer Verbindung enthält die Atome im selben Verhältnis: 1 mol H₂O enthält 2 mol H-Atome'),
    c('u13.formula-unit', 'Ionic compounds have no molecules: the formula gives the ion ratio (a formula unit)', 'Ionenverbindungen bestehen nicht aus Molekülen: Die Formel gibt das Ionenverhältnis an (eine Formeleinheit)'),
    c('u13.mass-fraction', "An element's mass fraction is its share of the molar mass", 'Der Massenanteil eines Elements ist sein Anteil an der molaren Masse'),
    c('u13.empirical', 'From mass fractions to a formula: divide by atomic masses, then find the smallest whole-number ratio', 'Von Massenanteilen zur Formel: durch die Atommassen teilen, dann das kleinste ganzzahlige Verhältnis suchen'),
  ]),
  u(14, 4, 'Balancing equations', 'Reaktionsgleichungen ausgleichen', 'Zoom Ladder', 2, [
    c('u14.conservation', 'Atoms are rearranged, never made or destroyed: each element counts the same on both sides', 'Atome werden umgeordnet, nicht erzeugt oder vernichtet: Jedes Element zählt auf beiden Seiten gleich'),
    c('u14.coefficients', 'Balance with coefficients in front; changing a subscript makes a different substance', 'Ausgleichen mit Koeffizienten davor; ein geänderter Index ergibt einen anderen Stoff'),
    c('u14.ratio', 'Coefficients give the ratio of particles and of moles, not of masses', 'Koeffizienten geben das Verhältnis der Teilchen und Stoffmengen an, nicht der Massen'),
    c('u14.mass', 'Total mass stays the same, also when a gas escapes or is taken up', 'Die Gesamtmasse bleibt gleich, auch wenn ein Gas entweicht oder aufgenommen wird'),
    c('u14.method', 'A method: start with the most complex substance, leave single elements for last', 'Ein Vorgehen: mit dem kompliziertesten Stoff anfangen, Elemente zuletzt ausgleichen'),
    c('u14.diatomic', 'Hydrogen, oxygen, nitrogen and the halogens are written as molecules: H₂, O₂, N₂, Cl₂', 'Wasserstoff, Sauerstoff, Stickstoff und die Halogene schreibt man als Moleküle: H₂, O₂, N₂, Cl₂'),
  ]),
  u(15, 4, 'Limiting reagent and yield', 'Limitierendes Edukt und Ausbeute', 'Zoom Ladder', 2, [
    c('u15.ratio', 'The equation fixes the ratio in which reactants are used up', 'Die Reaktionsgleichung legt fest, in welchem Verhältnis die Edukte verbraucht werden'),
    c('u15.limiting', 'The reactant that runs out first is limiting; it decides how much product forms', 'Das Edukt, das zuerst aufgebraucht ist, ist limitierend; es bestimmt, wie viel Produkt entsteht'),
    c('u15.compare', 'Find it by comparing moles divided by coefficients, not masses', 'Man findet es, indem man Stoffmenge durch Koeffizient vergleicht, nicht die Massen'),
    c('u15.theoretical', 'Theoretical yield: the most product the limiting reactant can make', 'Theoretische Ausbeute: die größte Produktmenge, die das limitierende Edukt ergeben kann'),
    c('u15.percent', 'Percent yield = actual ÷ theoretical × 100 %; real yields stay below 100 %', 'Ausbeute in Prozent = tatsächliche ÷ theoretische Menge · 100 %; echte Ausbeuten bleiben unter 100 %'),
    c('u15.excess', 'Industry often puts the cheaper reactant in excess to use up the costly one', 'Die Industrie setzt oft das billigere Edukt im Überschuss ein, um das teure aufzubrauchen'),
  ]),
  u(16, 4, 'Concentration', 'Konzentration', 'Lab Bench', 2, [
    c('u16.concentration', 'Concentration c = n / V: moles of solute per litre of solution', 'Stoffmengenkonzentration c = n / V: Mol gelöster Stoff pro Liter Lösung'),
    c('u16.solution-volume', 'V is the volume of the whole solution: fill a volumetric flask to the mark', 'V ist das Volumen der ganzen Lösung: Messkolben bis zur Eichmarke auffüllen'),
    c('u16.make', 'To make a solution: weigh m = c × V × M, dissolve, then fill to the mark', 'Eine Lösung ansetzen: m = c · V · M abwiegen, lösen, dann bis zur Marke auffüllen'),
    c('u16.dilution', 'Diluting keeps the moles of solute: c₁ × V₁ = c₂ × V₂', 'Beim Verdünnen bleibt die Stoffmenge gleich: c₁ · V₁ = c₂ · V₂'),
    c('u16.portion', 'A portion poured off has the same concentration but fewer moles', 'Eine abgegossene Portion hat dieselbe Konzentration, aber weniger Stoffmenge'),
    c('u16.particles', 'Mass concentration (g/L) is not particle concentration: salts split into ions', 'Massenkonzentration (g/L) ist nicht Teilchenkonzentration: Salze zerfallen in Ionen'),
  ]),
  u(17, 5, 'Bond energy and enthalpy', 'Bindungsenergie und Enthalpie', 'Energy Landscape', 2, [
    c('u17.break-make', 'Breaking bonds costs energy; making bonds releases it', 'Bindungen zu spalten kostet Energie; Bindungen zu knüpfen setzt Energie frei'),
    c('u17.balance', 'A reaction releases energy when the new bonds are stronger than the old ones', 'Eine Reaktion setzt Energie frei, wenn die neuen Bindungen stärker sind als die alten'),
    c('u17.sign', 'Exothermic: ΔH < 0, energy goes to the surroundings; endothermic: ΔH > 0', 'Exotherm: ΔH < 0, Energie geht an die Umgebung; endotherm: ΔH > 0'),
    c('u17.estimate', 'ΔH ≈ energy of bonds broken − energy of bonds formed', 'ΔH ≈ Energie der gespaltenen Bindungen − Energie der geknüpften Bindungen'),
    c('u17.average', 'Average bond energies give estimates; measured values can differ', 'Mittlere Bindungsenergien liefern Schätzwerte; Messwerte können abweichen'),
    c('u17.diagram', 'An energy diagram shows reactants, products and ΔH as levels', 'Ein Energiediagramm zeigt Edukte, Produkte und ΔH als Niveaus'),
  ]),
  u(18, 5, "Hess's law", 'Satz von Hess', 'Energy Landscape', 2, [
    c('u18.path', 'ΔH depends only on start and end, not on the route', 'ΔH hängt nur von Anfang und Ende ab, nicht vom Weg'),
    c('u18.reverse', 'Reverse a step and its ΔH changes sign', 'Kehrt man einen Schritt um, wechselt ΔH das Vorzeichen'),
    c('u18.scale', 'Double a step and its ΔH doubles', 'Verdoppelt man einen Schritt, verdoppelt sich ΔH'),
    c('u18.formation', 'Standard enthalpy of formation: from the elements; elements count zero', 'Standardbildungsenthalpie: aus den Elementen; Elemente zählen null'),
    c('u18.products-reactants', 'ΔrH = sum of ΔfH of products − sum of ΔfH of reactants', 'ΔrH = Summe ΔfH der Produkte − Summe ΔfH der Edukte'),
    c('u18.unmeasurable', 'Hess cycles give values that cannot be measured directly', 'Hess-Kreisläufe liefern Werte, die man nicht direkt messen kann'),
  ]),
  u(19, 5, 'Entropy', 'Entropie', 'Particle Box', 2, [
    c('u19.not-energy', 'Some processes run by themselves although they take in energy', 'Manche Vorgänge laufen von selbst ab, obwohl sie Energie aufnehmen'),
    c('u19.ways', 'Entropy measures the number of microstates: the ways particles and their energy can be spread', 'Entropie ist ein Maß für die Zahl der Mikrozustände: der Möglichkeiten, Teilchen und Energie zu verteilen'),
    c('u19.probable', 'Spreading out happens because spread-out arrangements vastly outnumber the rest', 'Verteilung geschieht, weil verteilte Anordnungen weit in der Überzahl sind'),
    c('u19.states', 'Gas > liquid > solid: S rises with freedom of movement', 'Gas > Flüssigkeit > Feststoff: S steigt mit der Bewegungsfreiheit'),
    c('u19.gas-moles', 'More moles of gas in the products: ΔS is usually positive', 'Mehr Mol Gas in den Produkten: ΔS ist meist positiv'),
    c('u19.mixing', 'Mixing and dissolving raise entropy', 'Mischen und Lösen erhöhen die Entropie'),
  ]),
  u(20, 5, 'Free energy', 'Freie Enthalpie', 'Energy Landscape', 2, [
    c('u20.gibbs', 'ΔG = ΔH − T·ΔS combines energy and entropy', 'ΔG = ΔH − T·ΔS verbindet Energie und Entropie'),
    c('u20.sign', 'ΔG < 0: the reaction can run by itself (exergonic)', 'ΔG < 0: Die Reaktion kann von selbst ablaufen (exergonisch)'),
    c('u20.temperature', 'Temperature weights the entropy term: T can flip the sign of ΔG', 'Die Temperatur bestimmt, wie stark der Entropieterm zählt: T kann das Vorzeichen von ΔG umkehren'),
    c('u20.crossover', 'The switch happens at T = ΔH / ΔS', 'Der Wechsel liegt bei T = ΔH / ΔS'),
    c('u20.four-cases', 'Signs of ΔH and ΔS give four cases', 'Die Vorzeichen von ΔH und ΔS ergeben vier Fälle'),
    c('u20.not-rate', 'ΔG says whether, not how fast', 'ΔG sagt, ob, nicht wie schnell'),
  ]),
  u(21, 6, 'Collisions and activation energy', 'Stöße und Aktivierungsenergie', 'Reaction Box', 2, [
    c('u21.collide', 'Particles must collide to react', 'Teilchen müssen zusammenstoßen, um zu reagieren'),
    c('u21.energy', 'Only collisions with at least the activation energy lead to a reaction', 'Nur Stöße mit mindestens der Aktivierungsenergie führen zur Reaktion'),
    c('u21.orientation', 'The colliding particles must also meet the right way round', 'Die Teilchen müssen außerdem in der richtigen Ausrichtung zusammenstoßen'),
    c('u21.concentration', 'More particles in the same space: more collisions, a faster reaction', 'Mehr Teilchen im selben Raum: mehr Stöße, schnellere Reaktion'),
    c('u21.profile', 'The activation energy is the hump between reactants and products; it is not ΔH', 'Die Aktivierungsenergie ist der Berg zwischen Edukten und Produkten; sie ist nicht ΔH'),
    c('u21.rate', 'The rate says how fast a reactant is used up or a product forms', 'Die Reaktionsgeschwindigkeit gibt an, wie schnell ein Edukt verbraucht wird oder ein Produkt entsteht'),
  ]),
  u(22, 6, 'Rate and temperature', 'Geschwindigkeit und Temperatur', 'Reaction Box', 2, [
    c('u22.distribution', 'At any temperature the particles have a wide spread of energies', 'Bei jeder Temperatur haben die Teilchen ganz unterschiedliche Energien'),
    c('u22.tail', 'Heating puts many more collisions above the activation energy', 'Erwärmen bringt viel mehr Stöße über die Aktivierungsenergie'),
    c('u22.not-frequency', 'More frequent collisions explain only a small part of the speed-up', 'Häufigere Stöße erklären nur einen kleinen Teil der Beschleunigung'),
    c('u22.rule', 'Rule of thumb: 10 K warmer roughly doubles the rate (for barriers around 50 kJ/mol)', 'Faustregel: 10 K wärmer verdoppelt etwa die Geschwindigkeit (bei Barrieren um 50 kJ/mol)'),
    c('u22.barrier-size', 'The higher the barrier, the more strongly the rate depends on temperature', 'Je höher die Barriere, desto stärker hängt die Geschwindigkeit von der Temperatur ab'),
    c('u22.curve', 'A rate is read from how steeply an amount changes with time', 'Eine Geschwindigkeit liest man daran ab, wie steil sich eine Menge mit der Zeit ändert'),
  ]),
  u(23, 6, 'Catalysts', 'Katalysatoren', 'Reaction Box', 2, [
    c('u23.lower', 'A catalyst opens another route with a lower activation energy', 'Ein Katalysator eröffnet einen anderen Weg mit niedrigerer Aktivierungsenergie'),
    c('u23.not-consumed', 'A catalyst takes part but is formed again: it is not used up', 'Ein Katalysator nimmt teil, wird aber zurückgebildet: Er wird nicht verbraucht'),
    c('u23.same-dh', 'Start and end stay the same: the same products and the same ΔH', 'Anfang und Ende bleiben gleich: dieselben Produkte und dasselbe ΔH'),
    c('u23.fraction', 'A lower barrier lets far more collisions succeed', 'Eine niedrigere Barriere lässt weit mehr Stöße erfolgreich sein'),
    c('u23.enzymes', 'Enzymes are the catalysts of living things: specific and very effective', 'Enzyme sind die Katalysatoren der Lebewesen: spezifisch und sehr wirksam'),
    c('u23.both-ways', 'A catalyst speeds up the forward and the reverse reaction alike', 'Ein Katalysator beschleunigt Hin- und Rückreaktion gleichermaßen'),
  ]),
  u(24, 6, 'Dynamic equilibrium', 'Dynamisches Gleichgewicht', 'Reaction Box', 2, [
    c('u24.reversible', 'Many reactions run in both directions', 'Viele Reaktionen laufen in beide Richtungen ab'),
    c('u24.dynamic', 'At equilibrium both reactions go on, at equal rates', 'Im Gleichgewicht laufen beide Reaktionen weiter, gleich schnell'),
    c('u24.constant', 'At equilibrium the amounts stay constant; they need not be equal', 'Im Gleichgewicht bleiben die Mengen konstant; gleich groß müssen sie nicht sein'),
    c('u24.either-side', 'The same equilibrium is reached from either side', 'Dasselbe Gleichgewicht stellt sich von beiden Seiten ein'),
    c('u24.closed', 'An equilibrium needs a closed system', 'Ein Gleichgewicht braucht ein geschlossenes System'),
    c('u24.constant-k', 'The equilibrium constant K describes the mixture: a large K means mostly products', 'Die Gleichgewichtskonstante K beschreibt das Gemisch: Ein großes K bedeutet überwiegend Produkte'),
  ]),
  u(25, 6, 'Le Chatelier', 'Le Chatelier', 'Reaction Box', 2, [
    c('u25.disturb', 'A disturbed equilibrium shifts so that the change is partly undone', 'Ein gestörtes Gleichgewicht verschiebt sich so, dass die Änderung teilweise ausgeglichen wird'),
    c('u25.concentration', 'Adding a substance shifts the equilibrium away from it', 'Gibt man einen Stoff zu, verschiebt sich das Gleichgewicht von ihm weg'),
    c('u25.pressure', 'Compressing a gas mixture shifts it towards the side with fewer gas particles', 'Zusammendrücken verschiebt ein Gasgemisch zur Seite mit weniger Gasteilchen'),
    c('u25.temperature', 'Heating shifts the equilibrium in the endothermic direction and changes K', 'Erwärmen verschiebt das Gleichgewicht in die endotherme Richtung und ändert K'),
    c('u25.catalyst-no', 'A catalyst does not shift an equilibrium; it is only reached sooner', 'Ein Katalysator verschiebt ein Gleichgewicht nicht; es stellt sich nur schneller ein'),
    c('u25.compromise', 'Industry chooses compromise conditions: the ammonia synthesis', 'Die Industrie wählt Kompromissbedingungen: die Ammoniaksynthese'),
  ]),
  u(26, 7, 'Proton transfer', 'Protonenübertragung', 'Molecule Workbench', 3),
  u(27, 7, 'pH and the log scale', 'pH und die Logarithmusskala', 'Lab Bench', 3),
  u(28, 7, 'Strong vs weak acids', 'Starke und schwache Säuren', 'Particle Box', 3),
  u(29, 7, 'Buffers', 'Puffer', 'Lab Bench', 3),
  u(30, 7, 'Titration', 'Titration', 'Lab Bench', 3),
  u(31, 8, 'Oxidation states', 'Oxidationszahlen', 'Zoom Ladder', 3),
  u(32, 8, 'Galvanic cells', 'Galvanische Zellen', 'Lab Bench', 3),
  u(33, 8, 'Electrolysis', 'Elektrolyse', 'Lab Bench', 3),
  u(34, 8, 'Batteries and corrosion', 'Batterien und Korrosion', 'Lab Bench', 3),
  u(35, 9, 'Carbon skeletons and naming', 'Kohlenstoffgerüste und Benennung', 'Molecule Workbench', 3),
  u(36, 9, 'Functional groups', 'Funktionelle Gruppen', 'Molecule Workbench', 3),
  u(37, 9, 'Isomers', 'Isomere', 'Molecule Workbench', 3),
  u(38, 9, 'Chirality', 'Chiralität', 'Molecule Workbench', 3),
  u(39, 9, 'Benzene and aromatic rings', 'Benzol und aromatische Ringe', 'Molecule Workbench', 3),
  u(40, 10, 'Reaction types', 'Reaktionstypen', 'Molecule Workbench', 3),
  u(41, 10, 'Electron-flow arrows', 'Elektronenfluss-Pfeile', 'Molecule Workbench', 3),
  u(42, 10, 'Substitution', 'Substitution', 'Molecule Workbench', 3),
  u(43, 10, 'Addition to double bonds', 'Addition an Doppelbindungen', 'Molecule Workbench', 3),
  u(44, 10, 'Esters and condensation', 'Ester und Kondensation', 'Molecule Workbench', 3),
  u(45, 10, 'Polymers and biomolecules', 'Polymere und Biomoleküle', 'Molecule Workbench', 3),
];
for (const n of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25]) unitByNumber(n).playable = true;
function unitByNumber(n: number) { return UNITS.find((x) => x.n === n)!; }

export const unitByN = (n: number) => UNITS.find((x) => x.n === n)!;
export const moduleByN = (n: number) => MODULES.find((m) => m.n === n)!;
export const PLAYABLE = () => UNITS.filter((u) => u.playable).map((u) => u.n);
export const allConcepts = () => UNITS.flatMap((x) => x.concepts.map((cc) => ({ ...cc, unit: x.n })));
export const conceptUnit = (id: string) => Number(id.split('.')[0].slice(1));

export interface Misconception { id: string; name: Bi; unit: number; }
export const MISCONCEPTIONS: Misconception[] = [
  { id: 'mass-is-one-atom', unit: 0, name: { en: 'Atomic mass describes a single atom', de: 'Die Atommasse beschreibt ein einzelnes Atom' } },
  { id: 'order-by-mass', unit: 0, name: { en: 'The table is ordered by mass', de: 'Das Periodensystem ist nach Masse geordnet' } },
  { id: 'rows-columns-swapped', unit: 0, name: { en: 'Rows and columns swapped (a row counts outer electrons)', de: 'Zeilen und Spalten vertauscht (eine Zeile zählt Außenelektronen)' } },
  { id: 'group-number-literal', unit: 0, name: { en: 'Groups 13–18: the group number taken as the outer-electron count', de: 'Gruppen 13–18: Gruppennummer als Zahl der Außenelektronen genommen' } },
  { id: 'bohr-orbits', unit: 1, name: { en: 'Bohr orbits vs quantum orbitals', de: 'Bohr-Bahnen statt Orbitalen' } },
  { id: 'd-in-shell-2', unit: 1, name: { en: 'd orbitals in shell 2', de: 'd-Orbitale in Schale 2' } },
  { id: 'kbr-charges', unit: 3, name: { en: 'KBr ion charges (K²⁺)', de: 'Ionenladungen in KBr (K²⁺)' } },
  { id: 'molecular-vs-electron-geometry', unit: 6, name: { en: 'Molecular vs electron geometry', de: 'Molekülgestalt vs. Elektronenpaar-Anordnung' } },
  { id: 'lone-pairs-ignored', unit: 6, name: { en: 'Lone pairs take no space', de: 'Freie Paare brauchen keinen Platz' } },
  { id: 'bond-type-sets-geometry', unit: 6, name: { en: 'Counting electron pairs instead of directions', de: 'Elektronenpaare statt Richtungen gezählt' } },
  { id: 'always-tetrahedral', unit: 6, name: { en: 'Bonds always meet at 109.5°', de: 'Bindungen treffen sich immer bei 109,5°' } },
  { id: 'polar-bonds-polar-molecule', unit: 6, name: { en: 'Polar bonds always make a polar molecule', de: 'Polare Bindungen ergeben immer ein polares Molekül' } },
  { id: 'symmetric-means-nonpolar', unit: 6, name: { en: 'A symmetric-looking shape always cancels the pulls', de: 'Eine symmetrisch wirkende Gestalt hebt die Bindungsdipole immer auf' } },
  { id: 'polarity-conduction', unit: 7, name: { en: 'Polarity as the cause of conduction', de: 'Polarität als Ursache der Leitfähigkeit' } },
  { id: 'dispersion-direction', unit: 8, name: { en: 'Trend the wrong way round: more electrons, weaker attraction', de: 'Trend falsch herum: mehr Elektronen, schwächere Anziehung' } },
  { id: 'hbond-donor-acceptor', unit: 10, name: { en: 'Hydrogen-bond donor and acceptor mixed up', de: 'Donor und Akzeptor einer Wasserstoffbrücke verwechselt' } },
];
