// The mission player. A mission is a short brief, then three stages inside one 3D engine, then the wrap-up
// (a star lights up, the little star's closing line, what we found, one fact). Text lives in content.ts; each mission's wiring to
// its engine is a small "lab" below. No quiz and no typed answers: the last stage is a harder case without the helper.
import './quest.css';
import { h, clear, rich } from '../ui/dom';
import { L, num, type Bi } from '../i18n';
import { getState, save, today } from '../model/store';
import { onLeave } from '../ui/lifecycle';
import { go } from '../router';
import { ZoomLadderUI } from '../sim/zoomLadderUI';
import { setPlainNumbers } from '../sim/zoomLadder';
import { AtomUI } from '../sim/orbitalsUI';
import { LatticeUI } from '../sim/latticeUI';
import { ConductUI } from '../sim/conductUI';
import { ParticleBoxUI } from '../sim/particleBoxUI';
import { createTable, type TableHandle } from '../ui/ptable';
import { byZ } from '../content/elements';
import { groundConfig, shellCounts } from '../content/atoms';
import { LEVEL_NAME, FRAME, missionById, type Mission } from './content';
import { starPic, skyPic } from './art';
import { withStar } from './home';

const B = (en: string, de: string): Bi => ({ en, de });
/** Fill {el} and {n} in a line from content.ts. */
const fill = (line: Bi, v: { el?: Bi; n?: number }): Bi => {
  const name = (s: string, lang: 'en' | 'de') => (!v.el ? '' : lang === 'en' && !s.startsWith('{el}') ? v.el.en.toLowerCase() : v.el[lang]);
  const f = (s: string, lang: 'en' | 'de') => s.replace('{el}', name(s, lang)).replace('{n}', v.n !== undefined ? String(v.n) : '');
  return { en: f(line.en, 'en'), de: f(line.de, 'de') };
};
const elName = (z: number): Bi => ({ en: byZ(z).en, de: byZ(z).de });

interface LabApi {
  /** The stage is solved; `found` replaces the stage's standard line. */
  solve(found?: Bi): void;
  /** A line of feedback under the controls (null clears it). */
  note(text: Bi | null): void;
  redraw(): void;
}
interface Lab {
  /** Set the engine up for a stage (0, 1, 2). */
  enter(stage: number): void;
  /** Draw the mission's own controls for a stage. */
  controls?(stage: number, panel: HTMLElement): void;
  dispose(): void;
}
type Mount = (host: HTMLElement, api: LabApi, m: Mission) => Lab;

// ---------- level 1: the map of the elements ----------

const saltLab: Mount = (host, api, m) => {
  let table: TableHandle | null = null;
  let stage = 0;
  const pick = (z: number) => {
    const el = elName(z);
    if (stage === 0) { if (z === 11) api.solve(); else api.note(fill(m.lines.notSodium, { el })); return; }
    if (stage === 1) { if (z === 19) api.solve(); else api.note(fill(m.lines.notPotassium, { el })); return; }
    if (z === 17) api.note(m.lines.chlorine);
    else if (z === 35) api.solve(m.lines.bromine);
    else if (z === 9) api.solve(m.lines.fluorine);
    else if (z === 53) api.solve(m.lines.iodine);
    else if (byZ(z).g === 17) api.note(fill(m.lines.tooRare, { el }));
    else api.note(fill(m.lines.otherFamily, { el }));
  };
  return {
    enter(s) {
      stage = s;
      table?.dispose();
      const overlay = s === 2 ? 'shells' : 'category';
      table = createTable({ pick: true, zoomed: true, allow3d: true, overlay, overlays: [overlay], onSelect: pick });
      host.replaceChildren(table.el);
      if (s === 1) table.select(11);
    },
    dispose() { table?.dispose(); table = null; },
  };
};

// ---------- level 1: the atom viewer ----------

const balloonLab: Mount = (host, api, m) => {
  const ui = new AtomUI({ start: 1, maxZ: 18, view: 'shells', plain: true, controls: { view: false, stepper: true, boxes: false } });
  host.replaceChildren(ui.el);
  let stage = 0;
  ui.on('element', (z: number) => { if (stage === 0 && z === 2) api.solve(); else api.note(null); });
  const check = () => {
    const z = ui.stage.Z, el = elName(z), shells = shellCounts(groundConfig(z));
    if (stage === 1) {
      if (z === 10) api.solve();
      else if (shells.length < 2) api.note(fill(m.lines.firstShell, { el }));
      else if (shells.length > 2) api.note(fill(m.lines.tooFar, { el }));
      else api.note(fill(m.lines.notFull, { el, n: shells[1] }));
    } else if (z === 18) api.solve();
    else if (z === 2 || z === 10) api.note(fill(m.lines.already, { el }));
    else api.note(fill(m.lines.notEight, { el, n: shells[shells.length - 1] }));
  };
  return {
    enter(s) { stage = s; if (s === 0) ui.setElement(1); },
    controls(s, panel) {
      if (s === 0) return;
      panel.append(h('button', { class: 'btn block', type: 'button', onclick: check }, L(s === 1 ? m.lines.commit2 : m.lines.commit3)));
    },
    dispose() { ui.dispose(); },
  };
};

const twinsLab: Mount = (host, api, m) => {
  const ui = new AtomUI({ start: 11, maxZ: 37, view: 'shells', plain: true, controls: { view: false, stepper: true, boxes: false } });
  host.replaceChildren(ui.el);
  // the viewer's own controls: hidden in the last stage, where the answer comes before the picture
  const own = () => ui.el.querySelectorAll<HTMLElement>('.atom-stepper, .atom-buttons');
  let stage = 0;
  ui.on('element', (z: number) => { if (stage === 0 && z === 3) api.solve(); else api.note(null); });
  const check = () => {
    const z = ui.stage.Z, el = elName(z), shells = shellCounts(groundConfig(z));
    if (z === 19) api.solve();
    else if (z === 11) api.note(m.lines.itself);
    else if (z === 3 || z === 1) api.note(fill(m.lines.above, { el }));
    else api.note(fill(m.lines.notOne, { el, n: shells[shells.length - 1] }));
  };
  return {
    enter(s) {
      stage = s;
      own().forEach((e) => { e.hidden = s === 2; });
      if (s === 0) ui.setElement(11);
      if (s === 2) ui.setElement(19);
    },
    controls(s, panel) {
      if (s === 1) panel.append(h('button', { class: 'btn block', type: 'button', onclick: check }, L(m.lines.commit)));
      if (s === 2) panel.append(h('div', { class: 'q-who' }, starPic(44, 'thinking'), h('p', { class: 'q-bubble', style: 'flex:1' }, L(m.lines.guess))), h('div', { class: 'q-options' },
        ([['optA', 'missA'], ['optB', ''], ['optC', 'missC']] as const).map(([opt, miss]) =>
          h('button', { class: 'q-opt', type: 'button', onclick: () => { if (miss) api.note(m.lines[miss]); else { ui.setElement(37); api.solve(); } } }, L(m.lines[opt])))));
    },
    dispose() { ui.dispose(); },
  };
};

const glowLab: Mount = (host, api, m) => {
  const ui = new AtomUI({ start: 1, maxZ: 1, view: 'shells', plain: true, compact: true, controls: { view: false, stepper: false, boxes: false, spectrum: true } });
  host.replaceChildren(ui.el);
  host.classList.add('q-noshells');
  let stage = 0;
  ui.on('jump', (a: number, b: number, nm: number) => {
    const visible = nm >= 380 && nm <= 750;
    if (stage === 0) { if (a === 3 && b === 2) api.solve(); else api.note(null); return; }
    if (stage === 1) {
      if (a === 6 && b === 2) api.solve();
      else if (!visible) api.note(null);
      else api.note(fill(m.lines.other, { el: nm < 470 ? B('blue', 'blaues') : nm < 510 ? B('blue-green', 'blaugrünes') : B('red', 'rotes') }));
      return;
    }
    if (visible) api.note(m.lines.visible); else api.solve(nm < 380 ? m.lines.ultraviolet : m.lines.infrared);
  });
  return { enter(s) { stage = s; }, dispose() { host.classList.remove('q-noshells'); ui.dispose(); } };
};

// ---------- level 2: prediction buttons shared by the last stages ----------

/** Two or three statements to choose from before the engine shows the answer. `right` marks the true one. */
function predictButtons(panel: HTMLElement, options: { text: Bi; right?: boolean }[], picked: boolean | null, onPick: (right: boolean) => void, guess?: Bi) {
  if (picked !== null) return;
  // the little star goes first, usually with the guess most people would make
  if (guess) panel.append(h('div', { class: 'q-who' }, starPic(44, 'thinking'), h('p', { class: 'q-bubble', style: 'flex:1' }, L(guess))));
  panel.append(h('div', { class: 'q-options' }, options.map((o) => h('button', { class: 'q-opt', type: 'button', onclick: () => onPick(!!o.right) }, L(o.text)))));
}
/** The stage's standard line with "As you expected." or "Not this time." in front, when a prediction was made. */
const withVerdict = (m: Mission, stage: number, guess: boolean | null): Bi => {
  const f = m.stages[stage].found, pre = guess === null ? B('', '') : guess ? m.lines.right : m.lines.wrong;
  return { en: pre.en + f.en, de: pre.de + f.de };
};

// ---------- level 2: the Lattice Builder ----------

const shatterLab: Mount = (host, api, m) => {
  const ui = new LatticeUI({ salts: ['NaCl'], start: 'NaCl', controls: { transfer: false, centre: false, heat: false, shift: false, gauge: false } });
  host.replaceChildren(ui.el);
  let stage = 0, guess: boolean | null = null;
  ui.on('transfer', () => { if (stage === 0) api.solve(); });
  ui.on('neighbours', () => { if (stage === 1) api.solve(); });
  ui.on('shift', () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); });
  return {
    enter(s) { stage = s; guess = null; ui.stage.select(null); ui.stage.backToCrystal(); },
    controls(s, panel) {
      if (s === 0) panel.append(h('button', { class: 'btn block', type: 'button', onclick: () => ui.stage.playTransfer() }, L(m.lines.transfer)));
      if (s === 1) panel.append(h('button', { class: 'btn block', type: 'button', onclick: () => ui.stage.selectCentre() }, L(m.lines.centre)));
      if (s === 2) {
        predictButtons(panel, [{ text: m.lines.optBend }, { text: m.lines.optSplit, right: true }], guess, (right) => { guess = right; ui.stage.playShift(); api.redraw(); }, m.lines.guess);
        if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.watch)));
      }
    },
    dispose() { ui.dispose(); },
  };
};

// ---------- level 2: the conductivity tester ----------

const wetLab: Mount = (host, api, m) => {
  let ui: ConductUI | null = null;
  let stage = 0, guess: boolean | null = null;
  const build = (s: number) => {
    ui?.dispose();
    const materials = s === 0 ? ['water'] as const : s === 1 ? ['NaCl', 'NaCl-aq'] as const : ['sugar-aq'] as const;
    const t = ui = new ConductUI({ start: materials[0], materials: [...materials], controls: { battery: true, swap: false, meter: false } });
    host.replaceChildren(t.el);
    t.on('noCurrent', (mat: string) => {
      if (stage === 0 && mat === 'water') api.solve();
      else if (stage === 1 && mat === 'NaCl') api.note(m.lines.dry);
      else if (stage === 2 && mat === 'sugar-aq') api.solve(withVerdict(m, 2, guess === null ? null : guess));
    });
    t.on('drift', (mat: string) => {
      if (stage === 1 && mat === 'NaCl-aq') api.solve();
      else if (stage === 1 && mat === 'NaCl-melt') api.note(m.lines.molten);
    });
  };
  return {
    enter(s) { stage = s; guess = null; build(s); },
    controls(s, panel) {
      if (s !== 2) return;
      predictButtons(panel, [{ text: m.lines.optYes }, { text: m.lines.optNo, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.test)));
    },
    dispose() { ui?.dispose(); ui = null; },
  };
};

// ---------- level 2: the Particle Box, water and what is poured into it ----------

const vinaigretteLab: Mount = (host, api, m) => {
  const ui = new ParticleBoxUI({ start: 'H2O', subs: ['H2O'], temp: 20, mixes: ['C6H14', 'C2H5OH'], controls: { compare: false, views: ['hbonds'], temp: false } });
  host.replaceChildren(ui.el);
  host.classList.add('q-nofacts');
  let stage = 0, guess: boolean | null = null, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  ui.stage.on('mix', (mix: string | null) => {
    if (stage === 0 && mix === 'C6H14') later(4500, () => { if (stage === 0) api.solve(); });
    if (stage === 2 && mix === 'C2H5OH') later(4500, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); });
  });
  ui.on('view', (v: string, on: boolean) => { if (stage === 1 && v === 'hbonds' && on) later(2000, () => { if (stage === 1) api.solve(); }); });
  return {
    enter(s) { stage = s; guess = null; clearTimeout(timer); if (s === 0) ui.setMix(null); },
    controls(s, panel) {
      if (s !== 2) return;
      predictButtons(panel, [{ text: m.lines.optLayer }, { text: m.lines.optMix, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.pour)));
    },
    dispose() { clearTimeout(timer); host.classList.remove('q-nofacts'); ui.dispose(); },
  };
};

// ---------- level 3: the Zoom Ladder ----------

const redgoldLab: Mount = (host, api, m) => {
  setPlainNumbers(true);
  const ui = new ZoomLadderUI({ mode: 'sample', start: 'Au', samples: ['Au', 'Cu', 'Ag'], grams: 197, plain: true });
  host.replaceChildren(ui.el);
  let stage = 0;
  ui.on('rung', (r: string) => { if (stage === 0 && r === 'particles') api.solve(); });
  ui.on('masses', () => { if (stage === 1 && Math.round(ui.countRatio * 100) === 100) api.solve(); else api.redraw(); });
  return {
    enter(s) {
      stage = s;
      ui.setSample(2, s === 2 ? 'Ag' : 'Cu', true);
      ui.setMasses(s === 2 ? 50 : 197, s === 2 ? 50 : 197);
      ui.setRung('grams', true);
    },
    controls(s, panel) {
      if (s === 0) { panel.append(h('p', { class: 'muted small', style: 'margin:0' }, L(m.lines.ladderNote))); return; }
      const metal = s === 2 ? B('Silver', 'Silber') : B('Copper', 'Kupfer');
      const step = (d: number) => { api.note(null); ui.setMasses(s === 2 ? 50 : 197, Math.max(1, ui.mass2 + d)); };
      panel.append(
        h('div', { class: 'q-readout' }, s === 1 ? `${L(m.lines.counter)}: ${num(ui.countRatio, 2)}` : L(m.lines.counterOff)),
        h('div', { class: 'q-controls' },
          h('div', { class: 'q-label' }, L({ en: `${L(metal)} on the balance: ${num(ui.mass2, 0)} g`, de: `${L(metal)} auf der Waage: ${num(ui.mass2, 0)} g` })),
          h('div', { class: 'q-row' }, (s === 1 ? [-50, -10, -1, 1, 10] : [-10, -1, 1, 10]).map((d) =>
            h('button', { class: 'btn quiet small', type: 'button', onclick: () => step(d) }, `${d > 0 ? '+' : '−'} ${Math.abs(d)} g`)))));
      if (s === 2) panel.append(h('button', { class: 'btn block', type: 'button', onclick: () => {
        if (ui.countRatio >= 0.96 && ui.countRatio <= 1.04) api.solve(); else api.note(ui.countRatio > 1 ? m.lines.tooMuch : m.lines.tooLittle);
      } }, L(m.lines.melt)));
    },
    dispose() { ui.dispose(); setPlainNumbers(false); },
  };
};

const LABS: Record<string, Mount> = { salt: saltLab, balloon: balloonLab, twins: twinsLab, glow: glowLab, shatter: shatterLab, wet: wetLab, vinaigrette: vinaigretteLab, redgold: redgoldLab };

// ---------- the player ----------

export function renderMission(root: HTMLElement, id: string) {
  const M = missionById(id);
  if (!M || !LABS[M.id]) { go('#/'); return; }
  const top = h('div', { class: 'q-top' });
  const body = h('div', { class: 'q-visit' });
  root.append(top, body);
  let lab: Lab | null = null;
  const drop = () => { lab?.dispose(); lab = null; };
  onLeave(drop);

  const bar = (stage: number) => {
    clear(top);
    top.append(h('button', { class: 'link-btn', type: 'button', onclick: () => go('#/') }, L(B('‹ Sky', '‹ Himmel'))),
      h('div', { class: 'q-dots', role: 'img', 'aria-label': L({ en: `Stage ${Math.max(stage, 0) + 1} of 3`, de: `Etappe ${Math.max(stage, 0) + 1} von 3` }) },
        M.stages.map((_, k) => h('i', { class: k <= stage ? 'on' : '' }))));
  };

  const brief = () => {
    bar(-1);
    body.append(
      h('p', { class: 'q-beat' }, `${L(LEVEL_NAME[M.level])} · ${L(M.engine)}`),
      h('div', { class: 'q-who' }, starPic(76, 'curious'), h('div', null, h('p', { class: 'muted', style: 'margin:0' }, withStar(FRAME.wonders)), h('h2', null, L(M.question)))),
      h('div', { class: 'q-bubbles' }, M.brief.map((t) => h('p', { class: 'q-bubble' }, L(t)))),
      h('ol', { class: 'q-stages' }, M.stages.map((s) => h('li', null, L(s.title)))),
      h('button', { class: 'btn block', type: 'button', onclick: () => { clear(body); play(); } }, L(FRAME.toLab)));
  };

  const play = () => {
    let stage = 0, solved = false, hint = false, note: Bi | null = null, found: Bi | null = null;
    const beat = h('p', { class: 'q-beat' });
    const goal = h('div', { class: 'q-goal' });
    const host = h('div', { class: 'q-lab' });
    const panel = h('div', { class: 'q-game' });
    body.append(beat, goal, host, panel);

    const draw = () => {
      const S = M.stages[stage];
      bar(stage);
      beat.textContent = L({ en: `Stage ${stage + 1} of 3 · ${L(S.title)}`, de: `Etappe ${stage + 1} von 3 · ${L(S.title)}` });
      goal.className = 'q-goal' + (solved ? ' done' : '');
      goal.replaceChildren(h('span', { class: 'q-goal-mark', 'aria-hidden': 'true' }, solved ? '✓' : '◎'), h('span', null, rich(S.goal, { terms: false })));
      clear(panel);
      if (solved) {
        panel.append(h('p', { class: 'q-note ok', role: 'status' }, rich(found ?? S.found, { terms: false })),
          h('button', { class: 'btn block', type: 'button', onclick: next }, stage < 2 ? L(B('Next stage', 'Nächste Etappe')) : L(FRAME.solved)));
        return;
      }
      lab!.controls?.(stage, panel);
      if (note) panel.append(h('p', { class: 'q-note miss', role: 'status' }, rich(note, { terms: false })));
      panel.append(hint ? h('p', { class: 'q-note' }, rich(S.hint, { terms: false }))
        : h('button', { class: 'link-btn', type: 'button', onclick: () => { hint = true; draw(); } }, L(B('A hint, please', 'Bitte einen Tipp'))));
    };
    const next = () => {
      if (stage === 2) { drop(); clear(body); wrap(); return; }
      stage++; solved = false; hint = false; note = null; found = null;
      lab!.enter(stage);
      draw();
      window.scrollTo(0, 0);
    };
    const api: LabApi = {
      solve: (f) => { if (solved) return; solved = true; found = f ?? null; note = null; draw(); panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); },
      note: (t) => { if (solved) return; note = t; draw(); },
      redraw: () => { if (!solved) draw(); },
    };
    lab = LABS[M.id](host, api, M);
    lab.enter(0);
    draw();
    window.scrollTo(0, 0);
  };

  const wrap = () => {
    bar(2);
    const st = getState();
    st.quest = { ...st.quest, lit: { ...(st.quest?.lit ?? {}), [M.id]: st.quest?.lit?.[M.id] ?? today() } };
    save();
    body.append(
      h('p', { class: 'q-beat' }, L(FRAME.lit)),
      skyPic(st.quest.lit, { ignite: M.id, only: M.constellation }),
      h('div', { class: 'q-who' }, starPic(64, 'happy'), h('p', { class: 'q-bubble', style: 'flex:1' }, L(M.reflect))),
      h('div', { class: 'q-log' }, h('small', null, L(FRAME.log)), rich(M.log, { terms: false })),
      h('p', { class: 'q-bridge' }, L(M.fact)),
      h('button', { class: 'btn block', type: 'button', onclick: () => go('#/') }, L(B('Back to the sky', 'Zurück zum Himmel'))));
    window.scrollTo(0, 0);
  };

  brief();
}
