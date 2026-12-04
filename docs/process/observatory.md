# Orbitarium Observatory: the mission format

This branch (`observatory`) is a fork of Orbitarium with its own Android app (`lu.andreasbraun.observatory`,
"Orbitarium Observatory"). It installs next to Orbitarium and keeps its own progress. Andreas asked for it on
2026-12-04 after finding the seven-step units too long (36–48 min), too heavy on numbers and mental arithmetic, and
too full of presumed knowledge. The old units stay in the code but are not reachable in this app.

## What a mission is

The home screen is a sky of constellations. A star lights up when a question that someone brings to the
observatory is answered in a **mission**:

1. **Brief**: the visitor, two short speech bubbles with a real problem, the three stage titles.
2. **Three stages inside one 3D engine.** Each has a goal, an optional hint and a clear solved moment. Stage 1 is
   guided, stage 2 is the main step, stage 3 is a harder case **without the helper** used before (family colours
   switched off, atom counter off). There is no quiz, no confidence slider and no typed explanation: solving
   stage 3 is the proof.
3. **Wrap-up**: the star lights, the visitor's thanks, one logbook line (the idea in plain words), one fact from
   the real world.

Length follows the problem: about 6 minutes at level 1, about 10 at level 3.

## The four levels

Every mission is written to one level. A constellation has one level; the level follows the curriculum module.

| Level | Modules | Language | Symbols and formulas | Numbers | Guidance | Who asks |
|---|---|---|---|---|---|---|
| 1 First look | 0–1 the map, atoms | everyday words only | element symbols, nothing else | counting and comparing by eye | fully guided, hint always there | a child, a market seller |
| 2 Naming things | 2–3 bonding, forces | proper terms, each explained once and tappable afterwards | formulas such as H₂O as names, not as maths | more and less, no arithmetic | hints on request | a cook, a painter |
| 3 Measuring | 4–6 mole, energy, rates | terms used without re-explaining atoms | one formula per constellation, shown when it has been used | rounded (197, 64); the app does the sums | last stage without the helper | a goldsmith, a baker |
| 4 Working alone | 7–10 acids, redox, organic | as in a good popular-science text | formulas are tools the learner reaches for | real values; estimate first, then check | fewer stages spelled out | a brewer, a battery engineer |

Two rules hold on every level:

- A mission may presume only what earlier logbook entries say. Anything else is explained where it appears.
- Plain, curious tone. No "obviously", no "simply", no teleology (atoms do not "want").

## Where things are

- `src/quest/content.ts`: **all story text** (constellations, missions, every line of feedback), English and German.
  To reword a character, edit here.
- `src/quest/mission.ts`: the mission player and one small "lab" per mission that wires it to its engine
  (`saltLab`, `balloonLab`, `twinsLab`, `glowLab`, `shatterLab`, `wetLab`, `vinaigretteLab`, `redgoldLab`). A lab gets `enter(stage)`, optional `controls(stage, panel)` and calls
  `api.solve()`, `api.note()` or `api.redraw()`.
- `src/quest/home.ts`: home sky, first-launch screen, settings. `src/quest/art.ts`: portraits and the sky.
- Engines take small opt-in options for missions: `plain` on the Zoom Ladder (rounded numbers, own controls,
  `setMasses`) and on the Orbital Viewer (no configuration line, shells labelled in words, hydrogen's light with
  colour names and the 3D electron performing the fall), `zoomed` on the table. Missions hide an engine's own
  number panels and jargon notes with CSS on `.q-lab` (see the end of `src/quest/quest.css`), and switch an engine's
  built-in buttons off where the mission supplies its own (Lattice Builder).
- Mission text may use `**bold**` for a term on first use (levels 2 and up) and `{{H2O}}` for formulas.
- Last stages that ask for a prediction use `predictButtons` and `withVerdict` ("As you expected." / "Not this time.").

## Adding a mission

1. Pick the constellation and level; write the mission in `content.ts` to that level's rules.
2. Write its lab in `mission.ts` and add it to `LABS`. Check that stage 3 can be solved with what is on screen.
3. Add a branch to `tools/sim/mission.py` with one wrong try per stage, run it in EN and DE and look at the
   screenshots as a contact sheet.
4. `npx tsc --noEmit -p .`, then commit and push to `observatory`.

## Checks

    npx vite --port 5174
    python3 tools/sim/mission.py http://localhost:5174/ en <dir>      # all missions; add ",salt" style ids to pick

## Not built yet

Fading stars with a two-minute rekindle; tappable explanations for terms once introduced (level 2 rule; terms are
bold on first use only); level 1: atom size; level 2: polar bonds (Charge Field), molecule shapes (Molecule
Workbench), boiling and forces (Particle Box), hydrogen bonds; the rest of The Scales and constellations for
modules 5–10; an export of lit stars (they are stored on the device only).
