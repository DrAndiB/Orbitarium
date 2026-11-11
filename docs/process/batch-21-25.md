# Batch brief: units 21–25 (module 6, rates and equilibrium)

Five units on two questions: what decides how fast a reaction runs, and why do many reactions stop part-way?
All five use one new engine, the **Reaction Box** (`react`): gas particles in a box that react when they collide hard
enough, with three small panels under the picture (amounts over time, collision energies, reaction profile).

Who we write for: Andreas, the owner, a curious adult who learns for understanding (no exam advice anywhere). His
verdict on units 0–20 was "the language is not very educational"; what he liked best in the rework was **The idea**
(the teaching beat after the puzzle). Model for tone and structure: `src/content/unit08.ts` with
`src/content/bank/u08.ts` (the reworked unit), then docs/process/authoring.md.

Already done by the main session (do not redo): concepts in curriculum.ts; `src/content/kinetics.ts` (KINETICS,
`fraction(Ea, T)`, `speedup`, `rateRatio`, `Keq`); the `react` Show variant in unitTypes.ts; the placeholder
`src/sim/reactBoxUI.ts` with its final options; `ctx.react()`; dev route `#/dev/react?start=<id>`; empty banks
`src/content/bank/u21.ts … u25.ts`; empty picture files `src/ui/pics/u21.ts … u25.ts` (registered); the drawing kit
`src/ui/picKit.ts`. The main session wires the units (engines.ts, uNN.ts, registry, player, lab, flow.py) afterwards.

## Numbers (use exactly these; all come from kinetics.ts / thermo.ts)

Check any other value with a one-liner, e.g.
`npx tsx -e "import {fraction,speedup,rateRatio,Keq} from './src/content/kinetics.ts'; console.log(fraction(75,298.15))"`.

- **NO + O₃ → NO₂ + O₂** (id `no-o3`): Ea 10 kJ/mol, ΔH −200 kJ/mol (textbook values). Fraction of collisions with
  at least Ea, e^(−Ea/RT): 0.24 % at 200 K, 1.8 % at 25 °C, 4.9 % at 400 K, 13.5 % at 600 K.
- **2 H₂O₂ → 2 H₂O + O₂** (id `h2o2`): ΔH −196.1 kJ/mol as written. Ea 75 kJ/mol uncatalysed; 56 with iodide ions;
  49 on platinum; about 8 with the enzyme catalase (school measurements give 15–23: say "about 8 by the usual
  textbook figure"). Fractions at 25 °C: 7.2 × 10⁻¹⁴ (75), 1.5 × 10⁻¹⁰ (56), 2.6 × 10⁻⁹ (49), 4.0 × 10⁻² (8).
  Speed-up at 25 °C with the same collision factor: iodide about 2100 times, platinum about 36 000 times, catalase
  about 5 × 10¹¹ times. The uncatalysed reaction would need 399 K (126 °C) for the fraction iodide gives at 25 °C.
- **Temperature rule:** from 25 to 35 °C the rate grows 1.14 times for Ea 10, 1.92 times for Ea 50, 2.00 times for
  Ea 53, 3.70 times for Ea 100 kJ/mol. Collision frequency grows only with √T: +1.7 % from 20 to 30 °C. Milk-like
  spoilage with Ea 75 kJ/mol: 5.9 times faster at 20 °C than at 4 °C.
- **2 NO₂ ⇌ N₂O₄** (id `n2o4`; NO₂ brown, N₂O₄ colourless): ΔH −55.3 kJ/mol for pairing up (exothermic), ΔS
  −175.8 J/(mol·K). K for pairing up (relative to 1 bar, ΔH and ΔS taken as constant: a model): 169 at −20 °C, 25 at
  0 °C, 3.2 at 25 °C, 0.57 at 50 °C, 0.036 at 100 °C.
- **N₂ + 3 H₂ ⇌ 2 NH₃** (thermo id `nh3`): ΔH −91.8 kJ/mol, ΔS −198.1 J/(mol·K); K = 5.4 × 10⁵ at 25 °C and
  1.9 × 10⁻⁴ at 450 °C (same model). Industrial conditions (Haber–Bosch): about 400–500 °C, 150–250 bar, iron
  catalyst, roughly 15 % conversion per pass, unreacted gas recycled (fetch a source for these before using them).
- Anything else measured (collision frequencies in air, shelf lives, enzyme turnover numbers, catalytic converters)
  needs a fetched source named in a comment at the top of the unit file.

Signs and words: Ea is always positive; ΔH keeps its sign. "Rate" (EN) / "Reaktionsgeschwindigkeit" (DE). German:
Aktivierungsenergie, Stoßtheorie, wirksamer Stoß, Katalysator, Hin- und Rückreaktion, chemisches Gleichgewicht,
Gleichgewichtskonstante, Prinzip von Le Chatelier (Prinzip vom kleinsten Zwang), Edukte/Produkte; du-form; „…“;
decimal commas; ":" for division. No teleology: a system does not "want" to restore anything; it shifts because one
of the two rates changed.

## The Reaction Box (engine spec)

Files (engine helper owns them): `src/sim/reactSim.ts` (the model, no three.js, testable with tsx),
`src/sim/reactBox.ts` (Stage3D subclass), `src/sim/reactBoxUI.ts` (replaces the placeholder; keep its exported names
and option types, extend if needed), `src/sim/reactBox.css`.

**What must be unmistakable at a glance:** which particle is which substance (named legend under the picture, class
`stage-caption`); that most collisions are just bounces and a few are reactions (a clear flash and a colour/shape
change on a successful collision; a running readout "collisions: 132 · successful: 3"); in the reversible reaction,
that reactions keep happening in both directions while the counts stay put.

**Model.** N ≤ 90 hard spheres in the box of the Particle Box (reuse `HX, HY, HZ` from particleBox.ts), elastic
collisions with real relative masses, walls reflect, speeds from the temperature (∝ √(T/M)) and kept there by a
gentle thermostat. Time follows the clock, never the frame rate (fixed step with an accumulator, as in
particleBox.ts `tick`), and there is a speed factor (Pause 0, Slow 0.3, Normal 1). Target pace at Normal: a particle
crosses the box in about 2–3 s at 25 °C, and with 20 + 20 particles there are roughly 5–10 collisions per second.
- `no-o3` (NO + O₃ → NO₂ + O₂, irreversible): a collision between an NO and an O₃ reacts if its energy along the
  line of centres is at least the barrier; with thermal speeds that makes the reacting fraction e^(−Ea/RT), so use
  the criterion `e_loc / kT ≥ Ea / (R·T)`. Both particles change kind.
- `h2o2` (2 H₂O₂ → 2 H₂O + O₂, irreversible): two H₂O₂ collide and react by the same criterion; they become two
  H₂O and one extra O₂ particle. The real fraction (7 × 10⁻¹⁴) would never show in a box of 40, so the box uses a
  **scaled barrier** (real Ea ÷ 6) and says so under the picture ("model: the box's barrier is scaled down so that
  you can see reactions; the panels give the real numbers"). Catalyst chips none / iodide / platinum / catalase
  switch the barrier (KINETICS.h2o2.catalysts); draw a few catalyst particles that are not used up.
- `n2o4` (2 NO₂ ⇌ N₂O₄, reversible): two NO₂ that collide join with a fixed probability (one N₂O₄ particle replaces
  them); each N₂O₄ falls apart again with a rate constant k(T) per second (Arrhenius, 55 kJ/mol), independent of
  collisions, so that compressing the box really shifts the mixture. Tune so that, at full volume with 40 N atoms'
  worth of particles: about one third of the particles are NO₂ at 25 °C, nearly all N₂O₄ at −20 °C, nearly all NO₂
  at 100 °C, and a steady state is reached in 10–25 s at Normal speed. A "model catalyst" multiplies both directions
  by 4. Test the tuning with a tsx script on reactSim.ts and report the steady-state counts at −20, 0, 25, 50, 100 °C
  for both volumes.
- The box says it is a model: about 40 particles stand for some 10²² molecules.

**Controls** (`controls` option; none in compact mode): speed chips (always, as in the Particle Box);
`temp` slider (°C; range per reaction: no-o3 −75…325, h2o2 0…150, n2o4 −30…110); `amount` chips 10 / 20 / 40
(particles of each reactant; n2o4: that many NO₂ or half as many N₂O₄); `barrier` what-if slider 0…100 kJ/mol
(label "What if the barrier were … ? (model)"; the box then uses that barrier unscaled up to 30 and clamps the
visible fraction, the panels use the value as set); `catalyst` chips (h2o2: none/iodide/platinum/catalase; n2o4:
none/"model catalyst"); `volume` chips "full box" / "half the volume" (a wall moves in, particles are pushed along);
`add` button "+10 NO₂" (n2o4) ; `startSide` chips "start with NO₂" / "start with N₂O₄" (n2o4); a "Start again"
button (always). `panels`: which of the three panels are offered as tabs under the picture.

**Panels** (SVG, each with a one-line caption in plain words):
- `counts`: number of particles of each substance against time since the last start (colours as in the legend).
- `energies`: the spread of collision energies at the current temperature as a curve, the barrier as a vertical
  line, the area beyond it shaded, and the readout "1.8 % of collisions have enough energy" (very small values as
  "1 in 14 000 000 000 000"). When the temperature or the barrier changes, the previous curve stays as a ghost.
- `profile`: energy against reaction progress: reactants, the hump (Ea), products (ΔH), with the catalysed route as
  a second, lower hump when a catalyst is on; values labelled in kJ/mol.

**Events** (`ui.on(name, f)`; exact names and arguments):
`reaction(id)`, `temp(celsius)`, `amount(n)`, `barrier(kJ)`, `catalyst(id | null)`, `volume(f)`, `added(n)`,
`startSide('reactants' | 'products')`, `panel(name)`, `restart()`, `speed(f)`;
`collisions(total, successful)` after every 25th collision since the last start;
`reacted(direction, totalForward, totalReverse)` on each reaction (`direction` 'forward' | 'reverse');
`usedUp` fires when at most 1 particle in 20 of the first reactant is left (the last pair can take minutes).
`half(seconds, info)` when half of the starting reactant is gone (irreversible reactions; `info` = { temp, amount,
barrier, catalyst }); `usedUp(seconds, info)` when a reactant is gone;
`steady(counts, info)` for n2o4 when no count has drifted by more than 2 for 6 s (re-armed by any change; `counts`
= { NO2, N2O4 }, `info` = { temp, volume, catalyst, startSide, amount }).
Time in these events is model seconds at Normal speed, so Slow does not change the numbers.

**show(s)** (`Extract<Show, { engine: 'react' }>`): sets reaction, temp, amount, start side, barrier, catalyst,
volume, opens a panel and starts (run defaults to true). Idempotent; works repeatedly on one compact instance.

**Shared rules** (docs/process/engines.md): bilingual strings, phone first (412 px wide), reduced motion, no console
output, tsc clean. Colours: red (0xff6b6b) and blue (0x5aa9ff) are reserved for charges, so give the substances
other hues (NO₂ brown as in reality, N₂O₄ pale, the rest distinct and readable on the dark background) and name
them in the legend. Draw molecules atom by atom if cheap (`beadsOf`-style small bead groups), else as one labelled
sphere per molecule. A `window.__dev` test hook exists through the dev route.

## The Reaction Box as built (read this if you write a unit)

- One sphere per molecule in its substance colour (N₂O₄: two joined pale spheres); the legend under the picture has
  "reactants / products" cards with live counts. A small ring marks a bounce between two reactant particles; a flash
  and a tag ("→ NO₂ + O₂") mark a reaction.
- The readout counts only collisions between reactant particles: "collisions NO + O₃: 132 · successful: 3". Say
  "collisions between NO and O₃" in tasks, not "collisions" in general.
- The energies panel shows a curve that falls from left (gentle collisions, the most common) to right (hard ones,
  rare), with the barrier as a line and the area beyond it shaded: **no hump**. Do not describe a hump there. (The
  spread of the molecules' own speeds does have a hump; a picture may show that, but then say which is which.)
- Irreversible reactions start again whenever a condition changes; the n2o4 box changes live and marks the moment in
  the amounts panel. There is a "Start again" button ("Neu starten").
- Speed chips: Pause, Slow, Normal, **Fast** (4 times; being added). Times in the readouts are model seconds, the
  same at every speed. "Half gone after … s" is shown as a readout (being added).
- Pace at Normal, no-o3 with 20 + 20: about 9 NO–O₃ collisions per second; half gone after about 107 s at 25 °C,
  41 s at 125 °C, 11 s at 325 °C; with 40 + 40 about 68 s at 25 °C; with 10 + 10 several minutes (do not ask for
  it). h2o2 with 20, 25 °C: half gone after about 235 s without catalyst, 90 s with iodide, 54 s on platinum, 3 s
  with catalase. Ask for "half gone" only where it takes under about 100 s at Normal, and suggest Fast.
- n2o4 with amount 40 (particles NO₂ + N₂O₄ at steady state, ±2–3 in a single run): −20 °C 2 + 19; 0 °C 3 + 18;
  25 °C 8 + 16; 50 °C 16 + 12; 100 °C 33 + 3. Half volume: 25 °C 5.5 + 17; 50 °C 11 + 14; 100 °C 28 + 6. It settles
  in 10–15 s at 25 °C (3–5 s with the model catalyst, about 25 s at −20 °C). The shift on squeezing is weak at
  25 °C and clear at 50 °C: for unit 25, squeeze at 50 °C or above. The back wall turns browner with more NO₂ per
  volume. Catalyst id for n2o4: `'model'`.
- Names in the interface: "Reaction Box" / „Reaktionsbox“; panels "Amounts over time" / „Mengen im Zeitverlauf“,
  "Collision energies" / „Stoßenergien“, "Reaction profile" / „Energiediagramm“.

## Units

Each unit: `src/content/unitNN.ts` (UnitContent with `idea`), `src/content/bank/uNN.ts` (at least 18 items),
`src/ui/pics/uNN.ts` (four pictures for the idea, ids `uNN-…`). Explore is guided (default): write every note as
"what you just saw". `intro`: one opening sentence, then what is needed to read the picture.

### Unit 21, Collisions and activation energy

- Concepts: u21.collide, u21.energy, u21.orientation, u21.concentration, u21.profile, u21.rate.
- Hook: a gas hob. Methane and air mix and nothing happens until a spark; yet in a gas every molecule collides
  billions of times a second (fetch the collision frequency in air at room conditions). Why does not every collision
  react? Traps: "the molecules do not touch until heated", "the reaction needs energy overall" (it gives out energy).
- Engine: `ctx.react({ reaction: 'no-o3', temp: 25, amount: 20, controls: { temp: true, amount: true, barrier: true,
  panels: ['counts', 'profile'] } })`. Ozone and nitric oxide react in exhaust-polluted air; say that the box is
  a model.
- Tasks (event that ticks): `watch` **key**: let 50 collisions happen and compare with the number that succeeded
  (`collisions` total ≥ 50); `first` **key**: see one successful collision (`reacted`); `crowd` **key**: measure the
  time until half is gone with 20 and with 40 particles of each, on Fast (`half` with two different amounts); `profile`
  **key**: open the reaction profile (`panel('profile')`); `barrier`: set the what-if barrier to 20 kJ/mol or more
  and count 50 collisions (`collisions` ≥ 50 while barrier ≥ 20); `used` **challenge**: run until one reactant is
  used up (`usedUp`).
- Idea: (1) molecules must meet: a reaction is a collision; (2) most collisions are just bounces: only a hard enough
  one breaks bonds, the energy needed is the activation energy; (3) and the right ends must meet (orientation; the
  N of NO must hit an O at the end of O₃); (4) the profile: a hump between reactants and products; its height is
  Ea and has nothing to do with ΔH. The spark only gets the first molecules over the hump; the heat of their
  reaction carries the rest.
- Predictions: (1) **transfer**: both amounts doubled in the same box: how does the rate change (about 4 times:
  each NO meets twice as many O₃, and there are twice as many NO; traps "2 times", "no change: same temperature");
  (2) two reactions, one with ΔH −900 kJ/mol and Ea 150, one with ΔH −20 and Ea 20: which is faster at room
  temperature (the second; trap "more energy released, faster" = `exothermic-means-fast`).
- Examples: the gas hob and its spark; nitric oxide and ozone in city air; **where the model breaks**: counting
  energy alone predicts rates too high, because orientation cuts the successful collisions further (for large
  molecules by factors of thousands).
- Misconceptions to introduce: `every-collision-reacts`, `exothermic-means-fast`, `ea-is-dh`.
- Glossary: `activation-energy`, `collision-theory`, `reaction-rate`, `reaction-profile`.

### Unit 22, Rate and temperature

- Concepts: u22.distribution, u22.tail, u22.not-frequency, u22.rule, u22.barrier-size, u22.curve.
- Hook: food in the fridge (fetch shelf-life or spoilage data, or use the rule numbers above). Table: temperature,
  collisions per second (relative), rate (relative). From 20 to 30 °C collisions become 1.7 % more frequent, yet many
  reactions run about twice as fast. Where does the doubling come from? Traps: "molecules collide twice as often",
  "heat lowers the activation energy" (`heat-lowers-barrier`).
- Engine: `ctx.react({ reaction: 'no-o3', temp: 25, amount: 20, panel: 'energies', controls: { temp: true, barrier:
  true, panels: ['energies', 'counts'] } })`.
- Tasks: `spread` **key**: open the energies panel (`panel('energies')`); `heat` **key**: change the temperature by
  100 K or more and watch the shaded area (`temp`, two values ≥ 100 apart); `race` **key**: time "half gone" at two
  temperatures at least 100 K apart (`half` twice); `curve` **key**: open the amounts panel while it runs
  (`panel('counts')`); `high`: set the what-if barrier to 50 kJ/mol or more and compare 25 °C with 35 °C in the
  energies panel (`barrier` ≥ 50 then `temp` 25 and 35 within ±2); `rare` **challenge**: find a temperature at
  which fewer than 1 in 300 collisions has enough energy for the real barrier (`temp` ≤ −65 with barrier 10; e^(−Ea/RT)
  = 1/300 at 211 K = −62 °C).
- Idea: (1) at one temperature, molecules do not all move alike: a few are very fast, most are middling;
  (2) only the collisions in the fast tail clear the barrier; (3) heating shifts the whole spread a little, but the
  tail beyond the barrier grows a lot; (4) the higher the barrier, the more the tail matters: about twice per 10 K
  near 50 kJ/mol.
- Predictions: (1) which grows more from 25 to 35 °C, a reaction with Ea 10 or one with Ea 100 kJ/mol (the high
  barrier: 3.7 times against 1.14 times; trap "the easy one, it is faster anyway"); (2) **transfer**: a pressure
  cooker reaches about 120 °C: roughly how much faster do cooking reactions run than at 100 °C (about 4 times by the
  doubling rule; fetch a source for the temperature).
- Examples: the fridge (5.9 times slower at 4 °C for Ea 75); a glow stick in hot and in cold water; **where the
  model breaks**: the doubling rule holds only for barriers near 50 kJ/mol and near room temperature, and enzymes
  stop working when heat unfolds them.
- Misconceptions: `heat-lowers-barrier`, `rate-from-collision-frequency`, `all-same-speed`.
- Glossary: `energy-distribution`, `arrhenius`.

### Unit 23, Catalysts

- Concepts: u23.lower, u23.not-consumed, u23.same-dh, u23.fraction, u23.enzymes, u23.both-ways.
- Hook: a bottle of hydrogen peroxide keeps for months; a drop on a cut foams at once (catalase in blood). Table: Ea
  and the fraction of collisions with enough energy for no catalyst, iodide, platinum, catalase. Nothing was heated
  and nothing was added in quantity: what did the catalyst change? Traps: "it gives the molecules extra energy",
  "it is a reactant that gets used up" (`catalyst-used-up`), "it makes the reaction give out more energy".
- Engine: `ctx.react({ reaction: 'h2o2', temp: 25, amount: 20, panel: 'profile', controls: { temp: true, catalyst:
  true, panels: ['profile', 'energies', 'counts'] } })`.
- Tasks: `plain` **key**: let 50 collisions happen without a catalyst (`collisions` ≥ 50, catalyst null); `iodide`
  **key**: add iodide and look at the profile (`catalyst('iodide')`); `catalase` **key**: switch to catalase and
  time "half gone" (`half` with catalyst catalase); `same` **key**: open the profile with and without a catalyst and
  compare where the products end (`panel('profile')` seen with catalyst null and with a catalyst); `numbers`: open
  the energies panel with a catalyst on (`panel('energies')` while catalyst ≠ null); `heat` **challenge**: without a
  catalyst, find the temperature that gives the fraction iodide gives at 25 °C (`temp` ≥ 120 with catalyst null).
- Idea: (1) a mountain pass: the catalyst does not push anyone harder, it opens a lower route; (2) same start, same
  end: ΔH and the products do not change; (3) a lower hump lets vastly more collisions succeed (the numbers above);
  (4) the catalyst comes out unchanged and works again and again; enzymes are the catalysts of living things.
- Predictions: (1) after the foaming stops, how much of the catalyst is left (all of it; trap half/none);
  (2) **transfer**: a car's catalytic converter turns CO into CO₂ faster: does it change how much energy that
  reaction gives out (no; fetch a source on converters).
- Examples: catalase in liver and potato; the catalytic converter (platinum, palladium, rhodium); **where the model
  breaks**: "lowers the barrier" is shorthand: the catalysed reaction runs through different steps with their own,
  lower humps, and a catalyst can be poisoned.
- Misconceptions: `catalyst-used-up`, `catalyst-adds-energy`, `catalyst-changes-dh`.
- Glossary: `catalyst`, `enzyme`.

### Unit 24, Dynamic equilibrium

- Concepts: u24.reversible, u24.dynamic, u24.constant, u24.either-side, u24.closed, u24.constant-k.
- Hook: a sealed glass tube of brown NO₂ gas: cooled in ice it turns pale, warmed in the hand it darkens again, back
  and forth as often as you like, and at a fixed temperature the colour stays the same for years. Has the reaction
  stopped? Traps: "yes, it has run out of reactant" (`equilibrium-stopped`), "it stops when both amounts are equal"
  (`equilibrium-equal-amounts`).
- Engine: `ctx.react({ reaction: 'n2o4', temp: 25, amount: 20, panel: 'counts', controls: { amount: true, startSide:
  true, catalyst: true, panels: ['counts'] } })`.
- Tasks: `forward` **key**: start with NO₂ only and wait until the amounts stop changing (`steady` with startSide
  reactants); `busy` **key**: at steady state, watch five more reactions in each direction (`reacted` counted after
  `steady`: 5 forward and 5 reverse); `reverse` **key**: start with N₂O₄ only and wait again (`steady` with
  startSide products); `graph` **key**: look at the amounts over time (`panel('counts')`); `catalyst`: switch on the
  model catalyst and let it settle (`steady` with catalyst on); `double` **challenge**: let it settle with 10 and
  with 40 (`steady` with two different amounts).
- Idea: (1) a reaction that can run backwards: pairs form, pairs fall apart; (2) at first only one direction is
  busy; as product builds up, the way back speeds up; (3) when both run equally fast, the amounts stop changing
  although nothing has stopped (a full car park with cars entering and leaving at the same rate, or an escalator
  walked down at its own speed); (4) constant does not mean equal: where the balance lies is given by K.
- Predictions: (1) started from N₂O₄ instead of NO₂ at the same temperature, where does it end up (the same
  mixture; traps "mostly N₂O₄, that is where it started", "half and half"); (2) **transfer**: a bottle of sparkling
  water, closed and then left open: which one is at equilibrium, and what happens to the other (CO₂ escapes: an
  open system never settles).
- Examples: the NO₂ tube; the closed and the open bottle; **where the model breaks**: K is constant only at one
  temperature, and it says nothing about how long the equilibrium takes to arrive (diamond and graphite, unit 20).
  Include K = 3.2 at 25 °C for pairing up, with the reading "large K, mostly products".
- Misconceptions: `equilibrium-stopped`, `equilibrium-equal-amounts`, `equilibrium-one-way`.
- Glossary: `reversible-reaction`, `dynamic-equilibrium`, `equilibrium-constant`, `closed-system`.

### Unit 25, Le Chatelier

- Concepts: u25.disturb, u25.concentration, u25.pressure, u25.temperature, u25.catalyst-no, u25.compromise.
- Hook: the ammonia synthesis that feeds half the world (fetch a source for that claim or drop it): it gives out
  energy, so a cold reactor should give the most ammonia, yet the plants run at about 450 °C and 200 bar. Table: K
  at 25 °C and at 450 °C. Why run it hot, and why squeeze it? Traps: "heat always gives more product",
  "pressure pushes molecules together so they react more" (rate and position confused: `rate-vs-position`).
- Engine: `ctx.react({ reaction: 'n2o4', temp: 25, amount: 20, panel: 'counts', controls: { temp: true, volume: true,
  add: true, catalyst: true, panels: ['counts'] } })`.
- Tasks: `settle` **key**: let it settle at 25 °C (`steady`); `heat` **key**: heat to 80 °C or more and let it settle
  (`steady` with temp ≥ 80); `squeeze` **key**: halve the volume and let it settle (`steady` with volume 0.5);
  `add` **key**: add 10 NO₂ and let it settle (`added` then `steady`); `cool`: cool to 0 °C or below and let it
  settle (`steady` with temp ≤ 0); `catalyst` **challenge**: switch the model catalyst on at equilibrium and compare
  the amounts (`steady` with catalyst on after a `steady` without).
- Idea: (1) an equilibrium is two rates in balance; change a condition and one rate changes more than the other;
  (2) more of a substance: the reaction that uses it up speeds up until the balance returns (it shifts away from
  what was added); (3) squeezing a gas: collisions that join two particles into one become more frequent, the
  falling apart does not, so the side with fewer particles gains; (4) heating helps the direction that takes in
  energy more (its barrier is the higher one), and K itself changes. A catalyst speeds both alike: no shift.
- Predictions: (1) the NO₂ tube pushed into a smaller volume: darker or paler once it has settled (paler than just
  after squeezing, since pairs form; traps "darker, more gas in less room" is true only for the first moment);
  (2) **transfer**: ammonia synthesis, exothermic, 4 gas particles become 2: which conditions give the most ammonia
  at equilibrium (cold and high pressure) and why is it run hot anyway (rate).
- Examples: the NO₂ tube in ice and in hot water; the ammonia plant as a compromise (numbers above, with source);
  **where the model breaks**: the principle predicts the direction, not the amount, and for temperature it only
  works together with the sign of ΔH; adding an unreactive gas at constant volume shifts nothing.
- Misconceptions: `rate-vs-position`, `catalyst-shifts-equilibrium`, `shift-undoes-fully`.
- Glossary: `le-chatelier`, `haber-process`.

## What to report back (keep it short)

Files written; for every number not in the list above, the value and its fetched source; the outcome of the checks
you could run (tsc for your files, `npx tsx tools/sim/lint-de.mts unitNN`, the explain-back test texts from
authoring.md "Checks" with 5/5 for the tightened version in both languages); and under "Requests" anything you
needed outside your own files.
