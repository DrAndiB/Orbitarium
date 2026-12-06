# Orbitarium Observatory (branch `observatory`): read this first

This branch is a **fork with its own Android app**, "Orbitarium Observatory" (`lu.andreasbraun.observatory`), started
on 2026-12-04. It replaces the seven-step units with short **missions** inside the 3D engines, written to four
complexity levels. Read `docs/process/observatory.md` before anything else: format, levels, files, checks.
- Every push to `observatory` builds an APK and publishes it as release `observatory-N` (same signing key as
  Orbitarium, different app ID, so both apps can be installed side by side). `main` is untouched by this branch.
- Missions so far (48): **The Map**, level 1: The other salt (periodic table), The safe balloon, Relatives not twins,
  The limp balloon (atom size), Sodium to drink (ions), The colour of a fall (all Orbital Viewer). **The Crystal**,
  level 2: The salt that shatters (Lattice Builder), Wet hands, The dry wire (conductivity
  tester; metals). **The Droplet**, level 2: The
  cold plate (Charge Field), The fizz (Molecule Workbench), Gas petrol wax, The vinaigrette, The floating ice
  (Particle Box). **The Scales**, level 3: Red gold, The glass and the bag, The heavy exhaust, The smothered flame
  (Zoom Ladder), The drip (Lab Bench). **The Fire**, level 3: The heat of a flame, The biscuit label, Exactly zero
  (Energy Landscape), The smell of coffee (Particle Box, spreading). **The Hourglass**, level 3: The gas that waits,
  The fridge, The quiet bottle, The closed bottle, The opened bottle (Reaction Box). **The Lemon**, level 4 (acids
  and bases, units 26–30, built 2026-12-05 on a new engine, the **pH Bench** with its lens): The stomach tablet,
  Three small steps, Vinegar on the salad, Stubborn at 7.4, Five percent. **The Battery**, level 4 (redox and
  electrochemistry, units 31–34, built 2026-12-06 on a new engine, the **Cell Bench**): The blue bath, Two beakers
  and a wire, The silver spoon, The zinc on the hull, Six in a row (real batteries, added 2026-12-06). **The Chain**, level 4 (organic structures, units 35–39, built
  2026-12-06 on a new engine, the **Molecule Viewer**, molecules from SMILES): The number on the pump, Wine into
  vinegar, One formula two bottles, Caraway and mint, The ring that holds. **The Workshop**, level 4 (organic
  reactions, units 40–45, same day, Molecule Viewer plus an arrow board): Alcohol without yeast, The curved arrow,
  Oil into margarine, Rancid butter pineapple, A gas to carry shopping in. **All units 0–45 of the curriculum now
  have missions.** Also built on 2026-12-06 (observatory.md, "Terms, fading stars, the sky file"): terms from bold
  words are tappable in later texts, lit stars flicker after 3 to 180 days and are rekindled with one to three
  questions, and the settings save and load the sky as a file. Andreas said "build the next
  part" after The Lemon but has not commented on level 4 itself. The table in observatory.md maps units to missions.
- **Home sky (2026-12-05):** Andreas found the original Orbitarium star map nicer than the Observatory's framed,
  labelled sky. The home sky now follows the original: no frame, no star names, small constellations on a winding
  path from the top, faint clusters for what is to come (`homeSky`, observatory.md).
  Andreas approved the level 1 voice on 2026-12-04, the level 2 missions on 2026-12-05 ("It works well") and the
  level 3 missions of The Scales and The Fire the same evening ("Seems to work fine").
- **Sidekick, not visitors (2026-12-05):** the questions come from a little star the learner names; the earlier
  visitors (Fenna, Jonah, Noor, Ilse, Mateo) are gone. Write new missions in the star's voice (observatory.md).
- The rest of this file describes the original Orbitarium on `main`. Its unit code is still in this branch but is
  not reachable in the app; its commands and conventions (bilingual text, German rules, colours) still apply.

# Orbitarium: handoff for the next session

Orbitarium is Andreas's offline chemistry learning app for Android, in English and German, built from his chemistry
curriculum (10 modules, units 0–45, listed in src/content/curriculum.ts). Private first. Vite + TypeScript (strict,
noUnusedLocals) + Three.js, wrapped with Capacitor; GitHub Actions builds the APK.

**Status (read the rework note below first: it changed every unit after the review of units 0–20):** units 0–25 are
playable (modules 1–6: periodic table, atoms, bonding, forces between molecules, the mole, thermodynamics, rates and
equilibrium). Units 21–25 were built and reviewed on 2026-11-11 with a new engine, the **Reaction Box** (a hard-sphere
gas that reacts on collision; docs/process/engines.md and docs/process/batch-21-25.md hold its spec and measured half
times and steady amounts). **Next:** module 7, units 26–30 (proton transfer, pH and the log scale, strong
and weak acids, buffers, titration: Molecule Workbench, Lab Bench, Particle Box).
Open, owner decisions: units take 36–43 min for a careful beginner against the header's 27 (honest header or more
trimming); estimate items use a slider, reviewers ask for a number field; a fold-out for the "where the model breaks"
cards; the progress-file download in the web preview (the viewer blocks it). From the review of 21–25: a careful
beginner needs 41–48 min per unit (unit 25 the longest; splitting it in two was suggested); a "jump to steady"
button for the waiting tasks in the Reaction Box; the font's slashed zero reads like Ø to a German reader; the
spot-the-flaw items all follow one pattern (the recurring misconception), reviewers ask for varied slips.

**Rework of 2026-11-11 (pushed to `main` the same day at Andreas's request; the first build after build-42):** Andreas
found the language "not very educational" and the labs hard to read, tried a reworked unit 8, liked it ("The idea"
most of all) and asked for all units. What now holds for every unit:
- **The idea** (`idea` in UnitContent, also unit 6): a teaching beat after the puzzle, four steps, each a picture
  (src/ui/pictures.ts for unit 8, pictures2.ts for the rest; `#/dev/pics` shows them all) with two to four plain
  sentences. New units need one. Write for a curious adult, not for an exam candidate: the exam asides are gone
  from all units and banks (about 30 sentences per language), and "Written out as in an exam" became "step by step".
- **Guided lab** (default; `explore.guided: false` switches it off): the note for the task just done and the next
  task sit directly under the picture, the first sentence of the intro stays and the rest folds away, the full
  task list folds away. Units 0 and 6 keep their own lab layout.
- **Particle Box:** motion follows the clock, not the frame rate (MODEL_RATE; it ran twice as fast on a 120 Hz phone);
  Pause / Slow / Normal; cloud view marks one pair, dims the rest and shows it side-on under the box (PairCloseup in
  src/sim/moleculePic.ts); the neighbours' cloud coupling has the right sign and is bounded (it used to make like
  sides face each other and ran away numerically); hydrocarbons, alcohols and the unit 9 and 10 molecules are drawn
  atom by atom with their hydrogens (withHydrogens, explicit bead lists); a ball-and-stick drawing with the atom
  count sits under the box; the entropy view tints its two halves.
- **Zoom Ladder:** the particle comparison keeps the true ratio (carbon : gold 16 : 1, up to 20 : 1, beyond that it
  says so); 18.02 g of water is one full mole box.
- **Warm-up** ends with a closing line.
Not done: numbers in the mole and thermodynamics units are still quoted to three decimals (196.967) in items and
examples, where the calculations use them; puzzle feedback texts outside unit 8 were not shortened, so they overlap
a little with the idea that follows; the Orbital Viewer, Lattice Builder and Charge Field were not reworked; unit 0
has no idea card. The review personas only ever read the exported script: look at screenshots of every lab state.
Do not edit source files while tools/sim/flow.py runs: the dev server reloads the page and the walk times out.

**Owner preferences:** Andreas works on Windows: give command-line examples for PowerShell, not bash or curl. He
likes workflows and data flows shown visually. He reads English and German (native German).

## Where things are

- `src/content/`: unit content (unitNN.ts, UnitContent format), review banks (bank/uNN.ts), curriculum (concepts,
  misconceptions, playable units), glossary, data (elements, atoms, ions, bonds, substances), `ideas.ts` (explain-back
  hint matcher), `registry.ts` (registers content units).
- `src/sim/`: the engines (see docs/process/engines.md). `src/units/`: the generic seven-step player (generic.ts),
  engine wiring and explore-task ticking (engines.ts), one small file per unit. `src/ui/`: screens. `src/model/`:
  learner model (FSRS memory, understanding ladder, misconception ledger), progress file.
- `tools/sim/`: checks and simulations (below). `docs/process/`: how to write units, build engines, review, and the
  batch-brief template. `android/`, `.github/workflows/android.yml`: the APK build.

## Commands (run in the repo; on Windows PowerShell write `python` for `python3`, otherwise the same)

    npm install
    npx vite --port 5174                          # dev server for flow.py (engine helpers use 5181–5189 each);
                                                  # #/dev/box, #/dev/conduct, #/dev/hbond mount one engine
    npx tsc --noEmit -p .                         # must be clean before any commit
    npx tsx tools/sim/audit-content.mts           # content coverage, traps, glossary: must print "Problems: none"
    npx tsx tools/sim/lint-de.mts [unitNN]        # German wording rules: new units must have no errors or warnings
                                                  # (units 0–6 and the UI still carry 43 old warnings: clean them when touched)
    npx tsx tools/sim/regress-hints.mts [--update]# explain-back snapshot: tightened versions 5/5, no unintended changes
    npx tsx tools/sim/rubric-test.ts [out.json]   # wrong, negated and keyword-list answers get no credit (✓/✗ line)
    npx tsx tools/sim/hint-explain.mts N de "1,2" "<text>"   # what the explain step shows for one text
    python3 tools/sim/flow.py http://localhost:5174/ de <dir> N   # walk unit N in a phone-sized browser
    npx tsx tools/sim/export-units.mts en <dir> 12,13          # student script + feedback key for reviews
    npx tsx tools/sim/run.ts [out.json]           # ten-week learner model on the real units (default model-sim.json)
    npm run build:single && python3 tools/make_artifact.py <out.html>   # single-file web preview

## Release and secrets

- Every push to `main` builds an APK and publishes it as release `build-N` (pre-release). Andreas has agreed that
  finished, checked work is committed and pushed to `main` this way. Push only when tsc and the checks pass: a
  half-finished push publishes a broken build or a failing run.
- Builds are signed with Andreas's own key from the repository secrets (ANDROID_KEYSTORE_B64,
  ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS), so each APK installs over the previous one and keeps progress.
  Certificate SHA-256 `3B:21:43:85:D7:91:F1:13:EA:AA:9A:B2:49:43:48:EB:3E:24:5D:9F:62:C0:05:7B:7E:7F:4F:CB:0B:1B:21:3C`;
  check a release with `python3 -I tools/sim/apk-cert.py <apk>` (needs `pip install androguard`). Download release
  assets with `gh api -H "Accept: application/octet-stream" repos/DrAndiB/Orbitarium/releases/assets/<id>`.
- The repo is public. Never commit a keystore, a password or `seed.local.md` (Andreas's personal progress seed;
  git-ignored; CI reads it from the SEED_PROGRESS secret).
- Web preview: the claude.ai artifact https://claude.ai/artifact/GGQ15QkdxibE2FQ7VC6yQu (update it in place with the
  Artifact tool and that url). Review history: the Claude Doc "Orbitarium — Learner Simulation" (artifact id
  4dsupNqDzzMWwJ5xx6vaJN; edit it with the Claude Docs tools, one section per batch, newest on top).

## Conventions (details in docs/process/authoring.md)

- Every visible string is bilingual: `b('en', 'de')` in content, `L({ en, de })` in code. German: school terms,
  du-form, „…“ quotes, decimal commas, no thousands separator up to four digits, narrow space from five, "6 · 10⁷".
- Colours follow textbook potential maps: red = δ− / negative, blue = δ+ / positive; cations blue, anions red,
  electrons small red-pink dots, lone pairs purple. Never colour alone: label the sign.
- Content markup: {{H2O}} formulas, [[term-id]] glossary chips, **bold**, Z_{eff} subscripts.
- No teleology (atoms do not "want"), models are called models, every number comes from a data file or a cited source.
- Regular expressions over German text: `\b` does not see a boundary before an umlaut; use `(?<!\p{L})` with the u flag.

## How to build a batch of units cheaply

The batch of units 7–11 cost about 13 million helper tokens, 90 % of it because each helper was forked from a very long
conversation and started with its whole history. Work like this instead:

1. **Start each batch in a fresh session.** Read this file, then write `docs/process/batch-<first>-<last>.md` from
   docs/process/batch-brief-template.md (concepts, engine specs, task ids, ideas, flaw shapes). Do the shared changes
   it lists (concepts, data, Show types, placeholders, factories, empty banks) and commit.
2. **Use fresh general-purpose helpers with short prompts, never forks.** Each prompt names its job, the batch brief,
   the guide (authoring.md, engines.md or review.md) and the files it owns. Run the engine helpers and the unit
   helpers in parallel; unit helpers only need the engine spec, not the finished engine.
3. **Pick the model by judgement needed:** engines, unit writing and Priya's accuracy check on the strongest model;
   Marie's walkthrough, German lint follow-ups, test runs and exports on a smaller one.
4. **Wire and check** (main session): unit players `src/units/uNN.ts`; `PLAYERS` in `src/ui/player.ts`;
   `CONTENT_UNITS` in `src/content/registry.ts`; the playable list at the end of `src/content/curriculum.ts`; engine
   wiring in `src/units/engines.ts`; `src/ui/lab.ts`; unit blurbs in `src/ui/home.ts`; `ENGINE[n]` and `showText` in
   `tools/sim/export-units.mts`; an explore branch in `tools/sim/flow.py`. Add the helpers' hint test texts to
   `tools/sim/fixtures/explain-texts.json` and update the snapshot. Then tsc, audit, lint-de, regress-hints,
   rubric-test, flow.py in EN and DE. Commit and push.
5. **One review round** (docs/process/review.md): three personas, sort-findings.py, one fix helper per unit, shared
   fixes in the main session, add every false hint to tools/sim/fixtures/explain-texts.json and update the snapshot.
6. **Targeted re-check** of changed passages only (Priya, Jonas), one more small fix round if needed.
7. **Ship:** push, wait for the build, check the signature, update the web preview and the Learner Simulation doc,
   tell Andreas the APK link and what changed in plain words.

Keep the main session lean: read only the parts of files you need, ask helpers for short reports, look at screenshots
as one contact sheet, and do not paste long outputs into the conversation.

**Lessons from batch 12–16** (about 4.9 M helper tokens for the whole batch, against 13 M for 7–11: build 2.0 M,
review 0.65 M, fixes 1.6 M of which 0.7 M was helpers stopped before editing, re-checks 0.45 M; seven Opus helpers at
once used up the account's usage window in about 90 minutes and stalled the batch for three hours):
- Pace the helpers: **at most three at a time**. Start the two engines and one unit, then the next units as slots free.
- Every helper spends about 140 k tokens reading CLAUDE.md, the brief and the guides before it edits anything, so
  never start a helper you might stop, and resume a stopped helper with SendMessage instead of starting a new one.
- Models: Opus for engines, unit writing and Priya; **Sonnet for fix helpers, Marie and Jonas**.
- Fix a unit with about ten findings or fewer in the main session instead of a helper.
- Priya's accuracy review is the most expensive step (about 2½ hours, 100+ tool calls); give her a numbers list from
  stoich.ts up front so she checks claims rather than recomputing every value.

**Batch 21–25** (about 3.3 M helper tokens: build about 1.9 M, review 0.6 M, fixes 0.8 M; the build figure includes
an estimate for the first wave). What changed in the approach, and what it showed:
- **Reviewers look at the real screens.** flow.py screenshots of every step and the `#/dev/pics` sheets go to the
  reviewers together with the script. That found what the script hides: a panel on which nothing visibly changed, a
  lab wider than the phone in German, status line and counters disagreeing, a hump too low to see.
- **The German reviewer is a curious adult (the owner's own profile), not an exam candidate**; the accuracy reviewer
  and the English beginner stay. Reviewers do not read CLAUDE.md or the brief (about 170–230 k tokens each instead of 300 k+).
- **Re-checks resume the same reviewers with SendMessage** instead of starting new ones: they already hold the context.
- **Fix helpers on the smaller model with one shared fix brief** (what the main session already changed, the policy on
  model values, the order of priorities) plus three lines per unit: about 130–180 k tokens each.
- Give every unit helper the measured engine numbers before it writes: units written before the engine was measured
  quoted counts that could not add up (NO₂ + 2 · N₂O₄ must equal the start).
- A helper that tests hints must pass only the ticks a learner would set and read what the matcher found; passing
  all five ideas just echoes them back.
- Run flow.py at most three at a time: under load the box falls behind the clock and waits time out. Do not run it
  against `vite preview` (it imports the store from the dev server).
- Helpers' WebFetch was refused in half the sessions: the main session has to verify their readings and outside facts.
- The account's usage window ran out once during the review (three reviewers on top of the build); resumed after the reset.

**Batch 17–20** (about 3.9 M helper tokens: build 1.8 M, review 0.5 M, fixes 1.1 M, re-checks and last fixes 0.5 M;
three helpers at a time, no usage stall). With a numbers list up front Priya's review took 9 minutes instead of 2½ hours.
- Shared matcher changes (src/content/ideas.ts) can create new false hints elsewhere: after each one run regress-hints
  AND ask the re-checkers to retest the reported texts. Fixture now 362 texts.
- Check before helpers write that no prediction is answered on screen earlier (explore panels, chips, notes) and
  that every challenge can actually be solved with the options given.
