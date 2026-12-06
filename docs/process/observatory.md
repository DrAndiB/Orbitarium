# Orbitarium Observatory: the mission format

This branch (`observatory`) is a fork of Orbitarium with its own Android app (`lu.andreasbraun.observatory`,
"Orbitarium Observatory"). It installs next to Orbitarium and keeps its own progress. Andreas asked for it on
2026-12-04 after finding the seven-step units too long (36–48 min), too heavy on numbers and mental arithmetic, and
too full of presumed knowledge. The old units stay in the code but are not reachable in this app.

## What a mission is

The home screen is a sky of constellations. The learner explores it with **a little star** that fell into the
observatory (Andreas's idea, 2026-12-05; it replaced a cast of visitors, who felt unnatural once they kept
arriving with chemistry questions). The star has watched the world from above, never understood how it works, and
wants to find out together with the learner, who names it on first launch (default "Nova"; `{star}` in a text).
A star in the sky lights up when one of its questions is answered in a **mission**:

1. **Brief**: the little star, two short speech bubbles (something it has seen down there, and what it wonders),
   the three stage titles.
2. **Three stages inside one 3D engine.** Each has a goal, an optional hint and a clear solved moment. Stage 1 is
   guided, stage 2 is the main step, stage 3 is a harder case **without the helper** used before (family colours
   switched off, atom counter off). There is no quiz, no confidence slider and no typed explanation: solving
   stage 3 is the proof.
3. **Wrap-up**: a star lights, the little star's closing line, "What we found" (the idea in plain words), one fact
   from the real world.

**The star's voice:** first person, curious, short sentences, speaks to the learner as "you" (du). It notices
everyday things (a market stall, a kitchen, glowing signs) and asks why. It does not know chemistry and never
explains it: goals, findings and hints stay in the neutral narrator's voice. Before a prediction it goes first
with a guess: sometimes the common wrong idea, sometimes right, sometimes openly unsure, so that its guess cannot
be used as a key. It is never cute for its own sake and never cocky.

Length follows the problem: about 6 minutes at level 1, about 10 at level 3.

## The four levels

Every mission is written to one level. A constellation has one level; the level follows the curriculum module.

| Level | Modules | Language | Symbols and formulas | Numbers | Guidance | What the star has noticed |
|---|---|---|---|---|---|---|
| 1 First look | 0–1 the map, atoms | everyday words only | element symbols, nothing else | counting and comparing by eye | fully guided, hint always there | things a child would ask about: balloons, salt, glowing signs |
| 2 Naming things | 2–3 bonding, forces | proper terms, each explained once and tappable afterwards | formulas such as H₂O as names, not as maths | more and less, no arithmetic | hints on request | kitchens and workshops: a dropped crystal, a dressing that separates |
| 3 Measuring | 4–6 mole, energy, rates | terms used without re-explaining atoms | one formula per constellation, shown when it has been used | rounded (197, 64); the app does the sums | last stage without the helper | trades that weigh and measure: a goldsmith, a baker |
| 4 Working alone | 7–10 acids, redox, organic | as in a good popular-science text | formulas are tools the learner reaches for | real values; estimate first, then check | fewer stages spelled out | how things are made: a brewery, a battery |

Two rules hold on every level:

- A mission may presume only what earlier logbook entries say. Anything else is explained where it appears.
- Plain, curious tone. No "obviously", no "simply", no teleology (atoms do not "want").

## Where things are

- `src/quest/content.ts`: **all story text** (constellations, missions, every line of feedback), English and German.
  To reword a character, edit here.
- `src/quest/mission.ts`: the mission player and one small "lab" per mission that wires it to its engine
  (`saltLab` … `redgoldLab`, listed in `LABS`). A lab gets `enter(stage)`, optional `controls(stage, panel)` and calls
  `api.solve()`, `api.note()` or `api.redraw()`.
- `src/quest/home.ts`: home sky, first-launch screen (naming the star), settings. `src/quest/art.ts`: the little
  star (`starPic`, moods curious / happy / thinking) and the sky.
- Engines take small opt-in options for missions: `plain` on the Zoom Ladder (rounded numbers, own controls,
  `setMasses`) and on the Orbital Viewer (no configuration line, shells labelled in words, hydrogen's light with
  colour names and the 3D electron performing the fall), `zoomed` on the table. Missions hide an engine's own
  number panels and jargon notes with CSS on `.q-lab` (see the end of `src/quest/quest.css`), and switch an engine's
  built-in buttons off where the mission supplies its own (Lattice Builder).
- In `plain` mode the Zoom Ladder draws no controls in any of its three modes; a mission supplies them and calls
  `setMasses`, `setCoeff` / `setCoeffs` / `coeffsNow`, `setAmounts` / `molecules` / `react`. Molar masses are whole
  numbers there (CH₄ 16, O₂ 32), so 16 g + 64 g → 44 g + 36 g comes out even. The Lab Bench keeps its own controls;
  `boatG`, `flaskML`, `setSolute`, `setZoom` and the `boat` event let a mission add one line of its own
  ("this makes 9 g per litre") right under the balance.
- The Energy Landscape has one mode per instance, so its labs build a new one per stage where the reaction or the
  step cards change (`heatLab`, `detourLab`, `meltLab`). Missions hide its verdict line, the worked sum, the
  crossover line and the table of cases (they answer the stage's question); `q-noslider` and `q-nozones` on the lab
  host hide the temperature slider and its coloured zones. The Fire's one formula is ΔG = ΔH − T·ΔS.
- The Reaction Box has fixed controls per instance, so its labs build a new box per stage where the controls change
  (`sparkLab`, `fridgeLab`, `quietLab`) and keep one box where the state has to carry over (`closedLab`,
  `openedLab`). Waits: 120 collisions take about 15 s, a steady state 10 to 25 s. Counts from so few particles
  wobble by 2 or 3, so found texts say "about", and The opened bottle leaves its numbers out if a run comes out level.
- Mission text may use `**bold**` for a term on first use (levels 2 and up) and `{{H2O}}` for formulas.
- Last stages that ask for a prediction use `predictButtons` and `withVerdict` ("As you expected." / "Not this time.").
- **The home sky** (`homeSky` in `art.ts`) follows the original Orbitarium map, which Andreas prefers: no frame, no
  names on the stars, small constellations along a winding path that starts at the top. Each constellation has a
  `home` anchor (400 units wide); its stars are its roomy layout shrunk to 45 % around that anchor. A lit star
  glows, the first unlit star of each constellation has a ring, the others are faint; the label under a
  constellation is its name and count ("The Map · 4/6"). `FUTURE` holds the anchors for constellations to come: give
  a new constellation the next free one as `home`; the two after it are drawn as faint clusters.
- The roomy layout (`at`, `dark`, 360 units wide, names under the stars) is only used for the wrap-up picture of
  one constellation now. Keep a constellation's stars at least 40 units apart there, and its titles short. A star's title is drawn
  under it at 11.5 px: keep titles short (German up to about 22 letters) and stars at least 40 units apart
  vertically where their titles would overlap. Look at the sky in German after adding a star.

## Which unit became which mission

| Unit (original Orbitarium) | Mission | Engine | Level |
|---|---|---|---|
| 0–1 periodic table, shells | The other salt, The safe balloon, Relatives not twins, The colour of a fall | table, Orbital Viewer | 1 |
| 2 atom size | The limp balloon | Orbital Viewer in true size | 1 |
| 3 ions | Sodium to drink | Orbital Viewer (`setIon`, mission buttons) | 1 |
| 4 ionic bond, lattice | The salt that shatters, Wet hands | Lattice Builder, conductivity tester | 2 |
| 5 polar bonds | The cold plate | Charge Field (presets only) | 2 |
| 6 molecule shapes | The fizz | Molecule Workbench (mission buttons) | 2 |
| 26 proton transfer | The stomach tablet | pH Bench, lens only (HCl, NH₃, H₃O⁺ + OH⁻) | 4 |
| 27 pH and the log scale | Three small steps | pH Bench (tenfold dilution, pH scale with everyday marks) | 4 |
| 28 strong and weak acids | Vinegar on the salad | pH Bench (two beakers, lens, burette with NaOH) | 4 |
| 29 buffers | Stubborn at 7.4 | pH Bench (water against buffer, lens, curve) | 4 |
| 30 titration | Five percent | pH Bench (phenolphthalein, burette, curve) | 4 |
| 31 oxidation states | The blue bath | Cell Bench, dip (strip in a solution of another metal's ions) | 4 |
| 32 galvanic cells | Two beakers and a wire | Cell Bench, cell (wire, salt bridge, zinc with copper or silver) | 4 |
| 33 electrolysis | The silver spoon | Cell Bench, cell with a source, and plate (poles, clock) | 4 |
| 34 batteries and corrosion | The zinc on the hull | Cell Bench, rust (iron alone, wired to copper, wired to zinc) | 4 |
| 34 batteries and corrosion | Six in a row | Cell Bench, pack (lead–acid, alkaline, lithium-ion; cells in series) | 4 |
| 35 carbon skeletons and naming | The number on the pump | Molecule Viewer (alkanes C1–C8, iso-octane) | 4 |
| 36 functional groups | Wine into vinegar | Molecule Viewer (groups lit, ethanol → ethanal → acetic acid) | 4 |
| 37 isomers | One formula, two bottles | Molecule Viewer (two molecules side by side) | 4 |
| 38 chirality | Caraway and mint | Molecule Viewer (mirror image, turning game, carvone) | 4 |
| 39 benzene and aromatic rings | The ring that holds | Molecule Viewer (cyclohexene, benzene, everyday aromatics) | 4 |
| 40 reaction types | Alcohol without yeast | Molecule Viewer (reactants swapped for products, equation line) | 4 |
| 41 electron-flow arrows, 42 substitution | The curved arrow | arrow board (2D), then Molecule Viewer | 4 |
| 43 addition to double bonds | Oil into margarine | Molecule Viewer (cis double bond, hydrogen, bromine test) | 4 |
| 44 esters and condensation | Rancid butter, pineapple | Molecule Viewer (acid + alcohol → ester + water) | 4 |
| 45 polymers and biomolecules | A gas to carry shopping in | Molecule Viewer (growing chain, dipeptide, hydrolysis) | 4 |
| 7 metals, who carries the charge | The dry wire | conductivity tester (copper, pole swap, copper against salt water) | 2 |
| 8–9 forces between molecules | Gas, petrol, wax | Particle Box (butane, octane) | 2 |
| 10–11 hydrogen bonds, mixing | The vinaigrette, The floating ice | Particle Box (water) | 2 |
| 12 the mole | Red gold | Zoom Ladder (samples) | 3 |
| 13 formulas and molar mass | The glass and the bag | Zoom Ladder (samples; the mission's own parts list) | 3 |
| 14 balancing equations | The heavy exhaust | Zoom Ladder (equation; the mission's own steppers and atom tally) | 3 |
| 15 limiting reagent | The smothered flame | Zoom Ladder (reaction; `setAmounts`, `react`) | 3 |
| 16 concentration | The drip | Lab Bench (its own balance and flask; table of symbols hidden) | 3 |
| 17 bond energy and enthalpy | The heat of a flame | Energy Landscape (bonds) | 3 |
| 18 Hess's law | The biscuit label | Energy Landscape (hess; one target and its step cards per stage) | 3 |
| 19 entropy | The smell of coffee | Particle Box (spreading view: 4, 40, 100 particles) | 3 |
| 20 free energy | Exactly zero | Energy Landscape (gibbs: ice, then limestone) | 3 |
| 21 collisions and activation energy | The gas that waits | Reaction Box (NO + O₃, what-if barrier) | 3 |
| 22 rate and temperature | The fridge | Reaction Box (temperature, collision energies panel) | 3 |
| 23 catalysts | The quiet bottle | Reaction Box (H₂O₂, catalase, reaction profile) | 3 |
| 24 dynamic equilibrium | The closed bottle | Reaction Box (NO₂ ⇌ N₂O₄ from both sides) | 3 |
| 25 Le Chatelier | The opened bottle | Reaction Box (heat, half volume, full box) | 3 |

Unit 7 (metals) is The dry wire, the third star of The Crystal, which now has no faint stars left. It names atom
cores, the sea of electrons (German: Elektronengas) and the metallic bond. The bonding triangle of unit 7 is not
taught as a triangle: its three corners are The salt that shatters, The cold plate and The dry wire. The line on
the electrons' drift speed (under a millimetre per second) follows HyperPhysics, "Microscopic view of electric current".

## The pH Bench (level 4, The Lemon)

Units 26–30 were never built in the original app, so their engine is new and belongs to this branch:
`src/content/acids.ts` (Ka, Kw, presets, the pH from the exact charge balance), `src/sim/acidBench.ts` (3D beaker,
pH probe, burette), `src/sim/acidBenchUI.ts` (meter, pH scale, indicator colour, tenfold dilution, burette steps,
curve) and `src/sim/acidLens.ts` (a 2D lens: a few labelled particles that pass protons on when they meet).
- Every pH in a mission text is what the bench shows: recompute with `pH()` when a preset or a step changes.
- The lens is a model and says so on screen: few water molecules, and weak acids and bases far more ionised than
  in reality (about 1 of 12 against 1 of 75). `tools/sim/lens-measure.mts` prints the averages and waiting times;
  run it after any change to `WEAK`, the pull between ions or particle sizes.
- Level 4 format as built: stage 2 or 3 asks for an estimate before the measurement (`predictButtons` without the
  star's guess), the last stage of Five percent is a decision after measuring (`choices`, can be tried again), and
  the constellation's formula is pH = −log c(H₃O⁺). Terms: hydronium ion in English, Oxonium-Ion in German.
- Andreas has not yet seen level 4; adjust the format here once he has.

## The Cell Bench (level 4, The Battery)

Units 31–34, also new in this branch: `src/content/redox.ts` (standard potentials, molar masses, Faraday constant,
balanced half-equations with oxidation states), `src/sim/cellBench.ts` (3D: one or two beakers, electrodes that thin
and get coats, salt bridge, wire with electron dots) and `src/sim/cellBenchUI.ts` with four set-ups: `dip`, `cell`
(optionally with a source pushing back), `plate` and `rust`.
- Voltages and the plating clock are real (E = E(cathode) − E(anode); 1 g of silver at 1 A takes 894 C, 14.9 min).
  How fast coats grow and rust forms on screen is a model without numbers: the rust set-up shows bars, no values.
- Real batteries are Six in a row (`pack`, `CHEMS` in redox.ts): the scene draws one cell with the electrode
  colours of the chosen kind; the voltmeter multiplies by the number of cells. The charging stage is told in notes,
  not simulated.
- The liquid is drawn without writing depth so that coats under the surface stay visible; keep that.

## The Molecule Viewer (level 4, The Chain)

Units 35–39, new in this branch: `src/content/organic.ts` (a small SMILES reader, hydrogens by valence, 3D placing
by relaxing bond lengths, angles and flat double bonds and rings, then turned to its principal axes; the molecule
table `MOLS` with names, boiling points and the group to light up), `src/sim/molView.ts` (ball-and-stick in 3D,
amber halo on a group, two molecules side by side) and `src/sim/molViewUI.ts`.
- A new molecule is one line in `MOLS`. Run `npx tsx tools/sim/mol-check.mts` afterwards: it prints each formula and
  the residual of the placing, the hand (R/S) of carvone and the flatness of benzene. In a ring, cis and trans across
  a double or aromatic bond are decided from ring membership; without that rule benzene came out buckled.
- The turning game (Caraway and mint) sets the molecule so that two arms of the central atom lie in the mirror
  plane. Only then do the mirror image's four directions coincide with the original's, and thirds of a turn about
  the arms reach every position: at most 2 of 4 arms match for four different arms, 4 of 4 with two equal ones.
- Shapes are models, not measured geometries: quote bond lengths and boiling points from the table, never from
  the picture.

## Reactions in the Molecule Viewer (level 4, The Workshop)

Units 40–45. A reaction is shown by swapping the molecules in the viewer for the products (`ui.show(a, b)`) and
writing the equation under the picture (`ui.caption`). Atoms are not tracked from reactants to products: the texts
say which atoms go where. `src/sim/arrowBoard.ts` is a flat drawing of one step (OH⁻ + CH₃Br) on which the two
curved arrows appear; it is the only 2D mechanism so far. `MOLS[id].cis` holds a double bond's two neighbours on
the same side (cis-hex-3-ene, the kinked chain). Polyethene is shown as chains of 2 to 6 units with hydrogen at
both ends, and the mission text says so.

## Adding a mission

1. Pick the constellation and level; write the mission in `content.ts` to that level's rules.
2. Write its lab in `mission.ts` and add it to `LABS`. Check that stage 3 can be solved with what is on screen.
3. Add a branch to `tools/sim/mission.py` with one wrong try per stage, run it in EN and DE and look at the
   screenshots as a contact sheet.
4. `npx tsc --noEmit -p .`, `npx tsx tools/sim/lint-de.mts quest` (it reads `src/quest` too; the star's own
   exclamation marks are the only accepted warnings), then commit and push to `observatory`.
5. Check every hook against what really happens. One was dropped for this reason: the water stream that bends
   towards a rubbed balloon is usually explained with polar molecules, but the measured cause is charge induced on
   the stream, so the polar bond mission uses the microwave oven instead.

## Checks

    npx vite --port 5174
    python3 tools/sim/mission.py http://localhost:5174/ en <dir>      # all missions; add ",salt" style ids to pick

## Terms, fading stars, the sky file (2026-12-06)

- **Terms** (`src/quest/terms.ts`, `termsUI.ts`): every word a `found` text prints in bold is a term, explained by
  the sentence it stands in (plus the sentence before, when that one only points back: "That is …"). From the next
  text on, in that mission and all later ones, the term is underlined with dots, once per text, and a tap opens a
  card with that sentence and the mission's title. Nothing is maintained by hand: write the introducing sentence so
  that it can stand alone. `npx tsx tools/sim/quest-terms.mts [de] [--all]` lists terms, explanations and how often
  each is linked. German: a bold plural ("Ionen") also matches its singular; nouns match only with a capital.
- **Fading stars** (`keep.ts`, `rekindle.ts`): a lit star flickers after 3 days, then after 7, 16, 35, 80 and 180
  days, counted from its last rekindling. A flickering star opens the rekindle instead of the mission: the
  mission's question with three logbook entries to choose from, then up to two sentences with a term missing (wrong
  choices only from this or earlier missions). It always shines again; without a slip the next interval is longer.
  Playing the mission again also rekindles. Settings: "Stars stay lit" switches fading off. State:
  `quest.kept[id] = { last, n }`, `quest.fade`.
- **Sky file** (settings): saves lit stars, rekindlings and the star's name as JSON through the share sheet (a
  download in the browser) and loads such a file again. Loading merges and never darkens a star.
- `python3 tools/sim/features.py http://localhost:5174/ en <dir>` walks all three with set dates (`?today=`).

## Not built yet

Reaction mechanisms beyond the one arrow-board step. Known weak spots: in The floating ice the piece of ice floats
nine tenths under water, as it should, which is hard to see in a small box; the sodium atom in true size fills the
picture and its "shell 3" label is cut off; on the Zoom Ladder's Moles rung a handful of molecules reads as
5 · 10⁻²⁴ mol, which nobody needs in The smothered flame; the Energy Landscape shows its values to one decimal
(−393.5 kJ/mol) where level 3 would round; in The smell of coffee four particles take anything from a few seconds
to a minute to turn up on the left together; the Reaction Box pages are long (legend, motion buttons and sliders
under the picture), so its sliders sit below the first screen.
