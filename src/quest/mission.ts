// The mission player. A mission is a short brief, then three stages inside one 3D engine, then the wrap-up
// (a star lights up, the little star's closing line, what we found, one fact). Text lives in content.ts; each mission's wiring to
// its engine is a small "lab" below. No quiz and no typed answers: the last stage is a harder case without the helper.
import './quest.css';
import { h, s, clear, rich } from '../ui/dom';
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
import { BondUI, type BondPreset } from '../sim/bondUI';
import { WorkbenchUI } from '../sim/workbenchUI';
import { LabBenchUI } from '../sim/labBenchUI';
import { EnergyLandscapeUI } from '../sim/energyLandscapeUI';
import { ReactBoxUI } from '../sim/reactBoxUI';
import { AcidBenchUI } from '../sim/acidBenchUI';
import { AcidLens } from '../sim/acidLens';
import { CellBenchUI } from '../sim/cellBenchUI';
import { MolViewUI, type MolViewOptions } from '../sim/molViewUI';
import { MOLS } from '../content/organic';
import { ArrowBoard } from '../sim/arrowBoard';
import type { PresetId } from '../content/acids';
import { massShares, sideCount, equation } from '../content/stoich';
import { createTable, type TableHandle } from '../ui/ptable';
import { byZ } from '../content/elements';
import { groundConfig, shellCounts } from '../content/atoms';
import { LEVEL_NAME, FRAME, missionById, type Mission } from './content';
import { starPic, skyPic } from './art';
import { withStar } from './home';
import { qtext } from './termsUI';
import { posOf } from './terms';
import { keep } from './keep';

const B = (en: string, de: string): Bi => ({ en, de });
/** Fill {el} and {n} in a line from content.ts. */
const fill = (line: Bi, v: { el?: Bi; n?: number }): Bi => {
  const name = (s: string, lang: 'en' | 'de') => (!v.el ? '' : lang === 'en' && !s.startsWith('{el}') ? v.el.en.toLowerCase() : v.el[lang]);
  const f = (s: string, lang: 'en' | 'de') => s.replace('{el}', name(s, lang)).replace('{n}', v.n !== undefined ? String(v.n) : '');
  return { en: f(line.en, 'en'), de: f(line.de, 'de') };
};
/** Fill any {key} in a line from content.ts. */
const put = (line: Bi, v: Record<string, string | number>): Bi => {
  const f = (t: string) => t.replace(/\{(\w+)\}/g, (all, k: string) => (k in v ? String(v[k]) : all));
  return { en: f(line.en), de: f(line.de) };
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


/** Two circles to compare by eye: lithium as an outline, the atom on screen filled. */
function sizePic(z: number, label: Bi): HTMLElement {
  const k = 0.19, li = (byZ(3).r ?? 145) * k, now = (byZ(z).r ?? 100) * k;
  const svg = s('svg', { viewBox: '0 0 220 92', class: 'q-size', role: 'img', 'aria-label': L(label) });
  svg.append(s('circle', { cx: 62, cy: 40, r: li, fill: 'none', stroke: '#9aa3bf', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }),
    s('circle', { cx: 158, cy: 40, r: li, fill: 'none', stroke: '#9aa3bf', 'stroke-width': 1, 'stroke-dasharray': '2 5', opacity: 0.6 }),
    s('circle', { cx: 158, cy: 40, r: now, fill: '#ffc15e', opacity: 0.85 }));
  const text = (x: number, t: string) => { const e = s('text', { x, y: 88, 'text-anchor': 'middle', 'font-size': 12, fill: '#9aa3bf' }); e.textContent = t; return e; };
  svg.append(text(62, L(elName(3))), text(158, L(elName(z))));
  return h('div', { class: 'q-sizebox' }, h('div', { class: 'q-label' }, L(label)), svg);
}

const limpLab: Mount = (host, api, m) => {
  const ui = new AtomUI({ start: 3, maxZ: 11, view: 'shells', plain: true, controls: { view: false, stepper: true, boxes: false, size: true } });
  host.replaceChildren(ui.el);
  host.classList.add('q-nosize');
  const own = () => ui.el.querySelectorAll<HTMLElement>('.atom-stepper, .atom-buttons');
  let stage = 0;
  ui.on('element', (z: number) => {
    if (stage === 2) return;
    if (z < 3) { ui.setElement(3); api.note(m.lines.back); return; }
    if ((stage === 0 && z === 10) || (stage === 1 && z === 11)) api.solve(); else api.note(null);
  });
  return {
    enter(st) {
      stage = st;
      own().forEach((e) => { e.hidden = st === 2; });
      if (st === 0) ui.setElement(3);
      if (st === 1 && ui.stage.Z !== 10) ui.setElement(10);
    },
    controls(st, panel) {
      panel.append(sizePic(ui.stage.Z, m.lines.size));
      if (st === 2) panel.append(h('div', { class: 'q-who' }, starPic(44, 'thinking'), h('p', { class: 'q-bubble', style: 'flex:1' }, L(m.lines.guess))), h('div', { class: 'q-options' },
        ([['optBig', 'missBig'], ['optMid', 'missMid'], ['optSmall', '']] as const).map(([opt, miss]) =>
          h('button', { class: 'q-opt', type: 'button', onclick: () => { if (miss) api.note(m.lines[miss]); else { ui.setElement(2); api.solve(); } } }, L(m.lines[opt])))));
    },
    dispose() { host.classList.remove('q-nosize'); ui.dispose(); },
  };
};

const labelLab: Mount = (host, api, m) => {
  const ui = new AtomUI({ start: 11, maxZ: 18, view: 'shells', plain: true, controls: { view: false, stepper: false, boxes: false } });
  host.replaceChildren(ui.el);
  let stage = 0, q = 0, guess: boolean | null = null;
  const Z = () => [11, 12, 17][stage];
  const set = (nq: number) => {
    q = nq;
    if (q === 0) ui.setElement(Z()); else ui.setIon(Z(), q);
    if (stage === 0) { if (q === 1) api.solve(); else api.note(null); return; }
    if (stage === 1) { if (q === 2) api.solve(); else api.note(q === 1 ? m.lines.one : null); return; }
    if (q === -1) api.solve(withVerdict(m, 2, guess)); else api.note(q === 1 ? m.lines.away : null);
  };
  return {
    enter(st) { stage = st; q = 0; guess = null; ui.setElement(Z()); },
    controls(st, panel) {
      if (st === 2) {
        predictButtons(panel, [{ text: m.lines.optGive }, { text: m.lines.optTake, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess === null) return;
        panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.tryIt)));
      }
      const btn = (label: Bi, d: number, quiet = false) => h('button', { class: 'btn' + (quiet ? ' quiet' : ''), type: 'button', onclick: () => set(q + d) }, L(label));
      const row = h('div', { class: 'q-row' });
      if (q < (st === 1 ? 2 : 1)) row.append(btn(m.lines.take, 1));
      if (q > 0) row.append(btn(m.lines.give, -1, true));
      else if (st === 2) row.append(btn(m.lines.add, -1));
      panel.append(row);
    },
    dispose() { ui.dispose(); },
  };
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

const wireLab: Mount = (host, api, m) => {
  let ui: ConductUI | null = null;
  let stage = 0, guess: boolean | null = null, swapped = false;
  const seen = new Set<string>();
  const build = (s: number) => {
    ui?.dispose();
    const t = ui = new ConductUI({ start: 'Cu', materials: s === 2 ? ['Cu', 'NaCl-aq'] : ['Cu'], controls: { battery: true, swap: s === 1, meter: false } });
    host.replaceChildren(t.el);
    // the second stage starts with the current flowing, so the swap shows the electrons turning round
    if (s === 1) t.stage.setPower(true);
    t.on('reverse', () => {
      if (stage !== 1) return;
      if (t.stage.power) { swapped = true; api.note(null); } else api.note(m.lines.needPower);
    });
    t.on('power', (on: boolean) => { if (stage === 1 && !on) swapped = false; });
    t.on('drift', (mat: string) => {
      if (stage === 0 && mat === 'Cu') api.solve();
      else if (stage === 1 && swapped) api.solve();
      else if (stage === 2) {
        seen.add(mat);
        if (seen.has('Cu') && seen.has('NaCl-aq')) api.solve(withVerdict(m, 2, guess));
        else api.note(mat === 'Cu' ? m.lines.cuSeen : m.lines.aqSeen);
      }
    });
  };
  return {
    enter(s) { stage = s; guess = null; swapped = false; seen.clear(); build(s); },
    controls(s, panel) {
      if (s !== 2) return;
      predictButtons(panel, [{ text: m.lines.optSalt }, { text: m.lines.optCu, right: true }, { text: m.lines.optSame }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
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

// ---------- level 2: the Charge Field ----------

const plateLab: Mount = (host, api, m) => {
  let ui: BondUI | null = null;
  let stage = 0, guess: boolean | null = null, loaded = false, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const P = (a: string, b: string): BondPreset => ({ a, b, order: 1 });
  const build = (st: number) => {
    ui?.dispose();
    const presets = [P('H', 'H'), P('H', 'Cl'), ...(st > 0 ? [P('C', 'H'), P('O', 'H')] : []), ...(st === 2 ? [P('Na', 'Cl')] : [])];
    const t = ui = new BondUI({ start: st === 0 ? P('H', 'H') : P('H', 'Cl'), presets, controls: { presets: true, picker: false, dial: false, scale: false } });
    host.replaceChildren(t.el);
    t.on('bond', (a: string, b: string) => {
      const name = `${a}–${b}`;
      clearTimeout(timer);
      if (stage === 0) { if (name === 'H–Cl') later(1600, () => { if (stage === 0) api.solve(); }); return; }
      if (stage === 1) { loaded = name === 'O–H'; api.note(loaded ? null : fill(m.lines.notOH, { el: B(name, name) })); return; }
      if (name === 'Na–Cl') later(1800, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); });
    });
  };
  return {
    enter(st) { stage = st; guess = null; loaded = false; clearTimeout(timer); build(st); },
    controls(st, panel) {
      if (st === 1 && loaded) panel.append(h('p', { class: 'q-label', style: 'margin:0' }, L(m.lines.which)), h('div', { class: 'q-options' },
        h('button', { class: 'q-opt', type: 'button', onclick: () => api.solve() }, L(m.lines.endO)),
        h('button', { class: 'q-opt', type: 'button', onclick: () => api.note(m.lines.missH) }, L(m.lines.endH))));
      if (st === 2) {
        predictButtons(panel, [{ text: m.lines.optEven }, { text: m.lines.optBit }, { text: m.lines.optAll, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.load)));
      }
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

// ---------- level 2: the Molecule Workbench ----------

const fizzLab: Mount = (host, api, m) => {
  const ui = new WorkbenchUI({ presets: ['CO2'], start: 'CO2', controls: { lonePairs: false, dipole: false, wrongModel: false, lambda: false, builder: false, leavesOut: false } });
  host.replaceChildren(ui.el);
  let stage = 0, guess: boolean | null = null, off = false, tried = false, built = false, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  return {
    enter(st) {
      stage = st; guess = null; off = false; tried = false; built = false; clearTimeout(timer);
      if (st === 0) { ui.load('CO2'); ui.wb.setShowDipole(false); }
      if (st === 1) { ui.load('H2O'); ui.wb.setShowLonePairs(true); ui.wb.setShowDipole(true); }
    },
    controls(st, panel) {
      const btn = (label: Bi, f: () => void) => h('button', { class: 'btn block', type: 'button', onclick: f }, L(label));
      if (st === 0) panel.append(btn(m.lines.pulls, () => { ui.wb.setShowDipole(true); later(1800, () => { if (stage === 0) api.solve(); }); }));
      if (st === 1) panel.append(btn(off ? m.lines.pushOn : m.lines.pushOff, () => {
        off = !off;
        ui.wb.setIgnoreLonePairs(off);
        if (off) { tried = true; api.note(m.lines.straight); } else { api.note(null); if (tried) later(2400, () => { if (stage === 1) api.solve(); }); }
      }));
      if (st === 2) {
        predictButtons(panel, [{ text: m.lines.optFlat }, { text: m.lines.optPyramid, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess !== null && !built) panel.append(btn(m.lines.build, () => { built = true; ui.load('NH3'); api.redraw(); later(2600, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }); }));
      }
    },
    dispose() { clearTimeout(timer); ui.dispose(); },
  };
};

// ---------- level 2: the Particle Box, chains of different length ----------

const lighterLab: Mount = (host, api, m) => {
  const ui = new ParticleBoxUI({ start: 'C4H10', subs: ['C4H10', 'C8H18'], temp: 20, controls: { compare: false, views: ['clouds'], whatIf: false, temp: true } });
  host.replaceChildren(ui.el);
  host.classList.add('q-nofacts');
  let stage = 0, guess: boolean | null = null, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const part = (sel: string) => ui.el.querySelector<HTMLElement>(sel);
  ui.on('substance', (id: string) => { if (stage === 0 && id === 'C8H18') later(3500, () => { if (stage === 0) api.solve(); }); });
  ui.on('view', (v: string, on: boolean) => { if (stage === 1 && v === 'clouds' && on) later(4000, () => { if (stage === 1) api.solve(); }); });
  ui.on('state', (id: string, state: string) => { if (stage === 2 && id === 'C4H10' && state === 'liquid') later(9000, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }); });
  return {
    enter(st) {
      stage = st; guess = null; clearTimeout(timer);
      const heat = part('.pbox-heat'), subs = part('.pbox-chiprow:not(.pbox-speed)'), views = part('.pbox-views');
      if (heat) heat.hidden = st < 2;
      if (subs) subs.hidden = st > 0;
      if (views) views.hidden = st !== 1;
      if (st === 0) { ui.setView('plain'); ui.load(1, 'C4H10'); ui.setTemp(20); }
      if (st === 1) ui.load(1, 'C8H18');
      if (st === 2) { ui.setView('plain'); ui.load(1, 'C4H10'); ui.setTemp(20); }
    },
    controls(st, panel) {
      if (st !== 2) return;
      predictButtons(panel, [{ text: m.lines.optGas }, { text: m.lines.optLiquid, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.cool)));
    },
    dispose() { clearTimeout(timer); host.classList.remove('q-nofacts'); ui.dispose(); },
  };
};

// ---------- level 2: the Particle Box, water and ice ----------

const iceLab: Mount = (host, api, m) => {
  const ui = new ParticleBoxUI({ start: 'H2O', subs: ['H2O'], temp: 20, mixes: ['ice'], controls: { compare: false, views: ['hbonds'], whatIf: false, temp: true } });
  host.replaceChildren(ui.el);
  host.classList.add('q-nofacts');
  let stage = 0, guess: boolean | null = null, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  ui.on('view', (v: string, on: boolean) => { if (stage === 0 && v === 'hbonds' && on) later(3500, () => { if (stage === 0) api.solve(); }); });
  ui.on('freeze', () => { if (stage === 1) later(4500, () => { if (stage === 1) api.solve(withVerdict(m, 1, guess)); }); });
  ui.on('mix', (mix: string | null) => { if (stage === 2 && mix === 'ice') later(6000, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }); });
  const heat = () => ui.el.querySelector<HTMLElement>('.pbox-heat');
  const mixRow = () => ui.el.querySelector('[data-mix]')?.closest<HTMLElement>('.pbox-chiprow') ?? null;
  return {
    enter(st) {
      stage = st; guess = null; clearTimeout(timer);
      if (st === 0) { ui.setMix(null); ui.setTemp(20); }
      if (st === 1) ui.setView('hbonds');
      if (st === 2) { ui.setTemp(20); ui.setView('plain'); }
    },
    controls(st, panel) {
      // the engine's own slider and ice button appear once the prediction is made
      const h1 = heat(), m1 = mixRow();
      if (h1) h1.hidden = !(st === 1 && guess !== null);
      if (m1) m1.hidden = !(st === 2 && guess !== null);
      if (st === 0) return;
      const opts = st === 1 ? [{ text: m.lines.optLess }, { text: m.lines.optMore, right: true }] : [{ text: m.lines.optBottom }, { text: m.lines.optTop, right: true }];
      predictButtons(panel, opts, guess, (right) => { guess = right; api.redraw(); }, st === 1 ? m.lines.guess2 : m.lines.guess);
      if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(st === 1 ? m.lines.cool : m.lines.drop)));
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

// ---------- level 3: formulas, equations, reactions on the Zoom Ladder ----------

/** The parts list of one molecule with whole-number atomic masses: 2 × H · 2 × 1 · 2. */
function partsCard(f: string, m: Mission): HTMLElement {
  const rows = massShares(f).map((x) => ({ el: x.el, n: x.n, a: Math.round(x.mass / x.n) }));
  const total = rows.reduce((t, r) => t + r.n * r.a, 0);
  return h('div', { class: 'q-parts' }, h('div', { class: 'q-label' }, L(m.lines.parts)),
    ...rows.map((r) => h('div', { class: 'q-part' }, h('span', null, `${r.n} × ${r.el}`), h('span', { class: 'muted' }, `${r.n} × ${r.a} =`), h('strong', null, String(r.n * r.a)))),
    h('div', { class: 'q-part total' }, h('span', null, L(put(m.lines.total, { n: total })))));
}

const sugarLab: Mount = (host, api, m) => {
  setPlainNumbers(true);
  const ui = new ZoomLadderUI({ mode: 'sample', start: 'H2O', samples: ['H2O', 'C12H22O11'], grams: 18, plain: true });
  host.replaceChildren(ui.el);
  let stage = 0, open = false, guess: boolean | null = null, both = false, grams = 100, rung = 'grams', timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const done = () => { if (stage === 2 && both && guess !== null && (rung === 'moles' || rung === 'count')) later(1800, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }); };
  ui.on('rung', (r: string) => { rung = r; done(); });
  return {
    enter(st) {
      stage = st; open = false; guess = null; both = false; grams = 100; rung = 'grams'; clearTimeout(timer);
      ui.setSample(2, null, true);
      ui.setSample(1, st === 1 ? 'C12H22O11' : 'H2O', true);
      ui.setMasses(st === 0 ? 18 : st === 1 ? grams : 200);
      ui.setRung('grams', true);
    },
    controls(st, panel) {
      const btn = (label: Bi, f: () => void) => h('button', { class: 'btn block', type: 'button', onclick: f }, L(label));
      if (st === 0) {
        if (open) panel.append(partsCard('H2O', m));
        else panel.append(btn(m.lines.open, () => { open = true; ui.setRung('moles'); api.redraw(); later(4000, () => { if (stage === 0) api.solve(); }); }));
      }
      if (st === 1) {
        const step = (d: number) => { grams = Math.max(1, Math.min(1000, grams + d)); ui.setMasses(grams); if (grams === 342) api.solve(); else api.redraw(); };
        panel.append(partsCard('C12H22O11', m), h('div', { class: 'q-controls' },
          h('div', { class: 'q-label' }, L(put(m.lines.onBalance, { n: grams }))),
          h('div', { class: 'q-row' }, [-100, -10, -1, 1, 10, 100].map((d) => h('button', { class: 'btn quiet small', type: 'button', onclick: () => step(d) }, `${d > 0 ? '+' : '−'} ${Math.abs(d)} g`)))));
      }
      if (st === 2) {
        predictButtons(panel, [{ text: m.lines.optBag }, { text: m.lines.optSame }, { text: m.lines.optGlass, right: true }], guess, (right) => { guess = right; api.redraw(); done(); }, m.lines.guess);
        if (guess === null) return;
        if (!both) panel.append(btn(m.lines.both, () => { both = true; ui.setSample(2, 'C12H22O11', true); ui.setMasses(200, 1000); api.redraw(); done(); }));
        else panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.climb)));
      }
    },
    dispose() { clearTimeout(timer); ui.dispose(); setPlainNumbers(false); },
  };
};

const exhaustLab: Mount = (host, api, m) => {
  setPlainNumbers(true);
  const ui = new ZoomLadderUI({ mode: 'equation', start: 'h2o', equations: ['h2o', 'ch4'], plain: true });
  host.replaceChildren(ui.el);
  let stage = 0, guess: boolean | null = null, rung = 'particles', timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const eq = () => equation(stage === 0 ? 'h2o' : 'ch4')!;
  const done = () => { if (stage === 2 && guess !== null && rung === 'grams') later(2800, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }); };
  ui.on('coeffs', (_id: string, _c: number[], ok: boolean) => { if (stage < 2 && !ok) { clearTimeout(timer); api.note(null); } });
  ui.on('balanced', (_id: string, _c: number[], smallest: boolean) => {
    if (stage > 1) return;
    if (smallest) { api.redraw(); later(1200, () => { if (stage < 2) api.solve(); }); } else api.note(m.lines.halve);
  });
  ui.on('rung', (r: string) => { rung = r; done(); });
  return {
    enter(st) {
      stage = st; guess = null; clearTimeout(timer);
      ui.setEquation(st === 0 ? 'h2o' : 'ch4', true);
      if (st === 2) ui.setCoeffs([1, 2, 1, 2]);
      ui.setRung('particles', true); rung = 'particles';
    },
    controls(st, panel) {
      if (st === 2) {
        predictButtons(panel, [{ text: m.lines.optLess }, { text: m.lines.optSame }, { text: m.lines.optMore, right: true }], guess, (right) => { guess = right; api.redraw(); done(); }, m.lines.guess);
        if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.climb)));
        return;
      }
      const e = eq(), sp = [...e.reactants, ...e.products], nr = e.reactants.length, c = ui.coeffsNow;
      const steppers = h('div', { class: 'q-eq' });
      sp.forEach((x, k) => {
        if (k === nr) steppers.append(h('span', { class: 'q-eq-arrow', 'aria-hidden': 'true' }, '→'));
        steppers.append(h('div', { class: 'q-eq-item' },
          h('button', { class: 'btn quiet small', type: 'button', 'aria-label': `− ${x.f}`, onclick: () => ui.setCoeff(k, -1) }, '−'),
          h('strong', null, String(c[k])),
          h('button', { class: 'btn quiet small', type: 'button', 'aria-label': `+ ${x.f}`, onclick: () => ui.setCoeff(k, 1) }, '+'),
          h('span', { class: 'q-eq-f' }, rich(`{{${x.f}}}`, { terms: false }))));
      });
      const l = sideCount(e.reactants, c.slice(0, nr)), r = sideCount(e.products, c.slice(nr));
      const tally = h('div', { class: 'q-tally' }, h('div', { class: 'q-tally-row head' }, h('span', null, ''), h('span', null, L(m.lines.left)), h('span', null, L(m.lines.rightSide)), h('span', null, '')));
      for (const el of Object.keys({ ...l, ...r })) {
        const ok = (l[el] ?? 0) === (r[el] ?? 0);
        tally.append(h('div', { class: 'q-tally-row' + (ok ? ' ok' : ' off') }, h('strong', null, el), h('span', null, String(l[el] ?? 0)), h('span', null, String(r[el] ?? 0)), h('span', null, ok ? '✓' : '≠')));
      }
      panel.append(h('div', { class: 'q-label' }, L(m.lines.molecules)), steppers, h('div', { class: 'q-label' }, L(m.lines.atoms)), tally);
    },
    dispose() { clearTimeout(timer); ui.dispose(); setPlainNumbers(false); },
  };
};

const flameLab: Mount = (host, api, m) => {
  setPlainNumbers(true);
  const ui = new ZoomLadderUI({ mode: 'reaction', start: 'ch4', equations: ['ch4'], plain: true, controls: { yield: false } });
  host.replaceChildren(ui.el);
  let stage = 0, guess: boolean | null = null, lit = false, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  ui.on('react', (_id: string, _a: number[], limiting: number, leftover: number[]) => {
    if (stage === 0) later(4500, () => { if (stage === 0) api.solve(); });
    else if (stage === 1) later(3800, () => { if (stage !== 1) return; if (limiting === -1) api.solve(); else { lit = false; api.note(leftover[0] > 0 ? m.lines.leftMethane : m.lines.leftOxygen); } });
    else later(4500, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); });
  });
  return {
    enter(st) {
      stage = st; guess = null; lit = false; clearTimeout(timer);
      if (st === 2) { ui.setAmounts('g', [16, 32]); ui.setRung('grams', true); } else { ui.setAmounts('particles', [3, 4]); ui.setRung('particles', true); }
    },
    controls(st, panel) {
      const light = () => h('button', { class: 'btn block', type: 'button', disabled: lit, onclick: () => {
        if (st < 2 && ui.molecules.every((x) => x === 0)) { api.note(m.lines.none); return; }
        lit = true; api.note(null); ui.react();
      } }, L(m.lines.light));
      if (st === 1) {
        const n = ui.molecules;
        const row = (k: number, label: Bi) => h('div', { class: 'q-row', style: 'align-items:center' },
          h('button', { class: 'btn quiet small', type: 'button', 'aria-label': `− ${k}`, onclick: () => { const a = ui.molecules; a[k] = Math.max(0, a[k] - 1); lit = false; ui.setAmounts('particles', a); api.note(null); } }, '−'),
          h('button', { class: 'btn quiet small', type: 'button', 'aria-label': `+ ${k}`, onclick: () => { const a = ui.molecules; a[k] = Math.min(12, a[k] + 1); lit = false; ui.setAmounts('particles', a); api.note(null); } }, '+'),
          h('span', { class: 'q-label' }, L(put(label, { n: n[k] }))));
        panel.append(h('div', { class: 'q-controls' }, row(0, m.lines.methane), row(1, m.lines.oxygen)));
      }
      if (st === 2) {
        predictButtons(panel, [{ text: m.lines.optFits }, { text: m.lines.optOxygen }, { text: m.lines.optMethane, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess === null) return;
      }
      panel.append(light());
    },
    dispose() { clearTimeout(timer); ui.dispose(); setPlainNumbers(false); },
  };
};

// ---------- level 3: the Lab Bench ----------

const dripLab: Mount = (host, api, m) => {
  const ui = new LabBenchUI({ start: 'NaCl', solutes: ['NaCl'], controls: { dilute: false, sample: false, beaker: false, zoom: true } });
  host.replaceChildren(ui.el);
  let stage = 0, guess: boolean | null = null, have = false, saltDots = 0, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const dots = () => ui.el.querySelectorAll('.bench-dots .dot').length;
  // the mission's own line sits right under the balance buttons: what the weighed salt will make in this flask
  const plan = h('div', { class: 'q-readout q-plan', 'aria-live': 'polite' });
  ui.el.querySelector('.bench-weigh')?.after(plan);
  const showPlan = () => {
    const g = ui.boatG, V = ui.flaskML;
    plan.hidden = stage === 1 || (stage === 2 && guess === null);
    plan.textContent = L(g > 0 ? put(m.lines.plan, { v: V, n: num(g / (V / 1000), 1) }) : m.lines.empty);
  };
  ui.on('boat', () => { showPlan(); api.note(null); });
  ui.on('flask', () => { have = false; showPlan(); });
  ui.on('made', (_id: string, g: number, V: number) => {
    const gl = g / (V / 1000), want = stage === 2 ? 50 : 9, tol = stage === 2 ? 1 : 0.1;
    const fits = Math.abs(gl - want) <= tol;
    have = stage === 2 ? false : fits || stage === 1;
    showPlan();
    if (stage === 1) return;
    if (!fits) { api.note(put(gl > want ? m.lines.tooMuch : m.lines.tooLittle, { n: num(gl, 1) })); return; }
    if (stage === 0) { api.solve(); return; }
    ui.setZoom(true);
    later(2500, () => {
      if (stage !== 2) return;
      const v = withVerdict(m, 2, guess), d = put(m.lines.dots, { a: saltDots, b: dots() });
      api.solve({ en: `${d.en} ${v.en}`, de: `${d.de} ${v.de}` });
    });
  });
  ui.on('zoom', (on: boolean) => {
    if (stage !== 1 || !on) return;
    if (!have) { api.note(m.lines.first); return; }
    later(2500, () => { if (stage === 1) { saltDots = dots(); api.solve(); } });
  });
  return {
    enter(st) {
      stage = st; guess = null; clearTimeout(timer);
      if (st === 0) { ui.setZoom(false); have = false; }
      if (st === 2) { if (!saltDots) saltDots = dots(); ui.setSolute('C6H12O6'); ui.setZoom(false); have = false; }
      showPlan();
    },
    controls(st, panel) {
      if (st !== 2) return;
      predictButtons(panel, [{ text: m.lines.optMore }, { text: m.lines.optFewer }, { text: m.lines.optSame, right: true }], guess, (right) => { guess = right; showPlan(); api.redraw(); }, m.lines.guess);
      if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.make)));
    },
    dispose() { clearTimeout(timer); ui.dispose(); },
  };
};

// ---------- level 3: the Energy Landscape and the spreading box ----------

const heatLab: Mount = (host, api, m) => {
  let ui: EnergyLandscapeUI | null = null;
  let stage = 0, guess: boolean | null = null, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const build = (id: string) => {
    ui?.dispose();
    const t = ui = new EnergyLandscapeUI({ mode: 'bonds', start: id, reactions: [id], controls: { measured: false } });
    host.replaceChildren(t.el);
    t.on('broken', () => { if (stage === 0) later(2600, () => { if (stage === 0) api.solve(withVerdict(m, 0, guess)); }); });
    t.on('formed', () => {
      if (stage === 1) later(2800, () => { if (stage === 1) api.solve(); });
      if (stage === 2) later(2800, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); });
    });
  };
  return {
    enter(st) {
      stage = st; guess = null; clearTimeout(timer);
      if (st === 0 || !ui) build('ch4');
      if (st === 2) build('h2o');
    },
    controls(st, panel) {
      if (st === 1) return;
      const opts = st === 0 ? [{ text: m.lines.optBreak }, { text: m.lines.optMake, right: true }] : [{ text: m.lines.optMethane }, { text: m.lines.optSame }, { text: m.lines.optHydrogen, right: true }];
      predictButtons(panel, opts, guess, (right) => { guess = right; api.redraw(); }, st === 0 ? m.lines.guess1 : m.lines.guess);
      if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(st === 0 ? m.lines.doBreak : m.lines.doBoth)));
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const detourLab: Mount = (host, api, m) => {
  let ui: EnergyLandscapeUI | null = null;
  let stage = 0, guess: boolean | null = null, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const build = (target: string, steps: string[]) => {
    ui?.dispose();
    const t = ui = new EnergyLandscapeUI({ mode: 'hess', start: target, reactions: [target], steps, controls: { elements: false } });
    host.replaceChildren(t.el);
    t.on('route', (_id: string, _keys: string[], complete: boolean) => {
      clearTimeout(timer);
      if (complete) later(2200, () => api.solve(stage === 2 ? withVerdict(m, 2, guess) : undefined));
    });
  };
  return {
    enter(st) {
      stage = st; guess = null; clearTimeout(timer);
      if (st === 0) build('c-co2', ['c-co2']);
      if (st === 1) build('c-co2', ['c-co', 'co-co2']);
      if (st === 2) build('diamond-graphite', ['diamond-burn', 'c-co2']);
    },
    controls(st, panel) {
      if (st !== 2) return;
      predictButtons(panel, [{ text: m.lines.optCost }, { text: m.lines.optNone }, { text: m.lines.optGive, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.build)));
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const scentLab: Mount = (host, api, m) => {
  const ui = new ParticleBoxUI({ start: 'Ar', subs: ['Ar'], temp: 20, spread: { n: 4 }, controls: { spread: true, temp: false, compare: false } });
  host.replaceChildren(ui.el);
  host.classList.add('q-nofacts', 'q-spread');
  let stage = 0, guess: boolean | null = null, open = false, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  ui.on('partition', (isOpen: boolean) => {
    open = isOpen; clearTimeout(timer);
    if (!isOpen) return;
    if (stage === 1) later(14000, () => { if (stage === 1) api.solve(); });
    if (stage === 2) later(11000, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); });
  });
  ui.on('allLeft', () => { if (stage === 0 && open) later(700, () => { if (stage === 0) api.solve(); }); });
  return {
    enter(st) { stage = st; guess = null; open = false; clearTimeout(timer); ui.setSpread([4, 40, 100][st]); ui.setPartition(false); },
    controls(st, panel) {
      const wall = ui.el.querySelector<HTMLElement>('.pbox-wallbtn');
      if (wall) wall.hidden = st === 2 && guess === null;
      if (st !== 2) return;
      predictButtons(panel, [{ text: m.lines.optSoon }, { text: m.lines.optLaw }, { text: m.lines.optNever, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.open)));
    },
    dispose() { clearTimeout(timer); host.classList.remove('q-nofacts', 'q-spread'); ui.dispose(); },
  };
};

const meltLab: Mount = (host, api, m) => {
  let ui: EnergyLandscapeUI | null = null;
  let stage = 0, guess: boolean | null = null, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const build = (id: string) => {
    ui?.dispose();
    const t = ui = new EnergyLandscapeUI({ mode: 'gibbs', start: id, reactions: [id] });
    host.replaceChildren(t.el);
    t.on('crossover', () => {
      if (stage === 1) later(900, () => { if (stage === 1) api.solve(); });
      if (stage === 2) later(900, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); });
    });
  };
  return {
    enter(st) {
      stage = st; guess = null; clearTimeout(timer);
      if (st === 0 || !ui) build('ice-melt');
      if (st === 2) build('caco3');
      host.classList.toggle('q-noslider', st === 0);
      host.classList.toggle('q-nozones', st === 2);
    },
    controls(st, panel) {
      host.classList.toggle('q-noslider', st === 0 || (st === 2 && guess === null));
      if (st === 0) panel.append(h('p', { class: 'q-label', style: 'margin:0' }, L(m.lines.which)), h('div', { class: 'q-options' },
        h('button', { class: 'q-opt', type: 'button', onclick: () => api.note(m.lines.missUp) }, L(m.lines.up)),
        h('button', { class: 'q-opt', type: 'button', onclick: () => api.solve() }, L(m.lines.down))));
      if (st === 2) {
        predictButtons(panel, [{ text: m.lines.optNever }, { text: m.lines.optCold }, { text: m.lines.optHot, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.slide)));
      }
    },
    dispose() { clearTimeout(timer); host.classList.remove('q-noslider', 'q-nozones'); ui?.dispose(); ui = null; },
  };
};

// ---------- level 3: the Reaction Box ----------

const both = (...parts: Bi[]): Bi => ({ en: parts.map((p) => p.en).join(' '), de: parts.map((p) => p.de).join(' ') });

const sparkLab: Mount = (host, api, m) => {
  let ui: ReactBoxUI | null = null;
  let stage = 0, guess: boolean | null = null, bar = 10, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const check = () => {
    clearTimeout(timer);
    if (stage === 1 && bar <= 1) later(5000, () => { if (stage === 1) api.solve(); });
    if (stage === 2 && bar >= 50 && guess !== null) later(9000, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); });
  };
  const build = (barrier: boolean) => {
    ui?.dispose();
    const t = ui = new ReactBoxUI({ reaction: 'no-o3', temp: 25, amount: 20, controls: barrier ? { barrier: true } : {} });
    host.replaceChildren(t.el);
    t.on('collisions', (total: number, ok: number) => { if (stage === 0 && total >= 120) api.solve(both(put(m.lines.count, { n: ok, k: total }), m.stages[0].found)); });
    t.on('barrier', (v: number) => { bar = v; check(); });
  };
  return {
    enter(st) { stage = st; guess = null; bar = 10; clearTimeout(timer); build(st > 0); },
    controls(st, panel) {
      if (st !== 2) return;
      const row = ui?.el.querySelector<HTMLElement>('.rbox-whatif');
      if (row) row.hidden = guess === null;
      predictButtons(panel, [{ text: m.lines.optSlower }, { text: m.lines.optSame }, { text: m.lines.optNothing, right: true }], guess, (right) => { guess = right; api.redraw(); check(); }, m.lines.guess);
      if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.raise)));
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const fridgeLab: Mount = (host, api, m) => {
  let ui: ReactBoxUI | null = null;
  let stage = 0, guess: boolean | null = null, T = 25, lo = 25, hi = 25, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const build = (energies: boolean) => {
    ui?.dispose();
    const t = ui = new ReactBoxUI({ reaction: 'no-o3', temp: 25, amount: 20, controls: energies ? { temp: true, panels: ['energies'] } : { temp: true }, panel: energies ? 'energies' : undefined });
    host.replaceChildren(t.el);
    t.on('temp', (c: number) => {
      T = c; lo = Math.min(lo, c); hi = Math.max(hi, c);
      if (stage === 1 && hi - lo >= 250) later(1800, () => { if (stage === 1) api.solve(); });
    });
    t.on('collisions', (total: number, ok: number) => {
      if (total < 120) return;
      const count = put(m.lines.count, { n: ok, k: total });
      if (stage === 0 && T >= 300) api.solve(both(count, m.stages[0].found));
      if (stage === 2 && T <= -70 && guess !== null) api.solve(both(count, withVerdict(m, 2, guess)));
    });
  };
  return {
    enter(st) { stage = st; guess = null; T = lo = hi = 25; clearTimeout(timer); build(st === 1); },
    controls(st, panel) {
      if (st !== 2) return;
      const row = ui?.el.querySelector<HTMLElement>('.rbox-slider.heat');
      if (row) row.hidden = guess === null;
      predictButtons(panel, [{ text: m.lines.optThird }, { text: m.lines.optHalf }, { text: m.lines.optNone, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.cool)));
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const quietLab: Mount = (host, api, m) => {
  let ui: ReactBoxUI | null = null;
  let stage = 0, guess: boolean | null = null, cat: string | null = null, fresh = false, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const build = (catalyst: boolean) => {
    ui?.dispose();
    const t = ui = new ReactBoxUI({ reaction: 'h2o2', temp: 25, amount: 20, controls: catalyst ? { catalyst: true, panels: ['profile'] } : {}, panel: catalyst ? 'profile' : undefined });
    host.replaceChildren(t.el);
    cat = null;
    t.on('collisions', (total: number, ok: number) => { if (stage === 0 && total >= 60) api.solve(both(put(m.lines.count, { n: ok, k: total }), m.stages[0].found)); });
    t.on('catalyst', (id: string | null) => { cat = id; if (stage === 1) api.note(id && id !== 'catalase' ? m.lines.other : null); });
    t.on('half', () => {
      if (stage === 1 && cat === 'catalase') later(1800, () => { if (stage === 1) api.solve(); });
      if (stage === 2 && fresh) later(1500, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); });
    });
  };
  return {
    enter(st) {
      stage = st; guess = null; fresh = false; clearTimeout(timer);
      if (st < 2 || !ui) build(st > 0);
      if (st === 2 && cat !== 'catalase') ui!.setCatalyst('catalase');
    },
    controls(st, panel) {
      if (st !== 2) return;
      const slot = ui?.el.querySelector<HTMLElement>('.rbox-slot');
      if (slot) slot.hidden = true;
      predictButtons(panel, [{ text: m.lines.optHalf }, { text: m.lines.optNone }, { text: m.lines.optAll, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess !== null && !fresh) panel.append(h('button', { class: 'btn block', type: 'button', onclick: () => { fresh = true; ui?.restart(); api.redraw(); } }, L(m.lines.fresh)));
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

type Mix = { NO2: number; N2O4: number };

const closedLab: Mount = (host, api, m) => {
  const ui = new ReactBoxUI({ reaction: 'n2o4', temp: 25, controls: {} });
  host.replaceChildren(ui.el);
  let stage = 0, guess: boolean | null = null, fw = 0, rv = 0, fw0 = 0, rv0 = 0, started = false;
  let first: Mix = { NO2: 8, N2O4: 16 };
  ui.on('steady', (c: Mix, info: { startSide: string }) => {
    if (stage === 0) { first = c; api.solve(both(put(m.lines.settled, { a: c.NO2, b: c.N2O4 }), m.stages[0].found)); }
    if (stage === 2 && started && info.startSide === 'products') api.solve(both(put(m.lines.again, { a: first.NO2, b: first.N2O4, c: c.NO2, d: c.N2O4 }), withVerdict(m, 2, guess)));
  });
  ui.on('reacted', (_dir: string, f: number, r: number) => {
    fw = f; rv = r;
    if (stage === 1 && fw - fw0 >= 5 && rv - rv0 >= 5) api.solve();
  });
  return {
    enter(st) { stage = st; guess = null; started = false; fw0 = fw; rv0 = rv; },
    controls(st, panel) {
      if (st !== 2) return;
      predictButtons(panel, [{ text: m.lines.optPairs }, { text: m.lines.optHalf }, { text: m.lines.optSame, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess !== null && !started) panel.append(h('button', { class: 'btn block', type: 'button', onclick: () => { started = true; ui.setStartSide('products'); api.redraw(); } }, L(m.lines.start)));
    },
    dispose() { ui.dispose(); },
  };
};

const openedLab: Mount = (host, api, m) => {
  const ui = new ReactBoxUI({ reaction: 'n2o4', temp: 25, controls: { temp: true } });
  host.replaceChildren(ui.el);
  let stage = 0, guess: boolean | null = null, base: Mix = { NO2: 8, N2O4: 16 }, at50: Mix | null = null, squeezed: Mix | null = null, opened = false;
  const change = (a: Mix, b: Mix) => put(m.lines.now, { a: a.NO2, b: a.N2O4, c: b.NO2, d: b.N2O4 });
  ui.on('steady', (c: Mix, info: { temp: number; volume: number }) => {
    if (stage === 0) { if (info.temp >= 80) api.solve(both(change(base, c), m.stages[0].found)); else { base = c; api.redraw(); } }
    if (stage === 1) {
      if (info.volume === 1) { at50 = c; api.redraw(); }
      else if (at50) { squeezed = c; api.solve(c.NO2 < at50.NO2 ? both(change(at50, c), m.stages[1].found) : m.stages[1].found); }
    }
    if (stage === 2) {
      if (info.volume !== 1) { squeezed = c; api.redraw(); }
      else if (opened && squeezed) api.solve(c.NO2 > squeezed.NO2 ? both(change(squeezed, c), withVerdict(m, 2, guess)) : withVerdict(m, 2, guess));   // with so few particles a run can come out level: then the numbers are left out
    }
  });
  return {
    enter(st) {
      stage = st; guess = null; opened = false;
      const heat = ui.el.querySelector<HTMLElement>('.rbox-slider.heat');
      if (heat) heat.hidden = st > 0;
      if (st === 1) { at50 = null; ui.setVolume(1); ui.setTemp(50); }
    },
    controls(st, panel) {
      const btn = (label: Bi, f: () => void) => h('button', { class: 'btn block', type: 'button', onclick: f }, L(label));
      if (st === 0) panel.append(h('p', { class: 'q-readout' }, L(put(m.lines.was, { a: base.NO2, b: base.N2O4 }))));
      if (st === 1) panel.append(at50 ? btn(m.lines.half, () => ui.setVolume(0.5)) : h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.settling)));
      if (st === 2) {
        predictButtons(panel, [{ text: m.lines.optPairs }, { text: m.lines.optStay }, { text: m.lines.optSingles, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess !== null && !opened) panel.append(squeezed ? btn(m.lines.full, () => { opened = true; ui.setVolume(1); api.redraw(); }) : h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.settling)));
      }
    },
    dispose() { ui.dispose(); },
  };
};

// ---------- level 4: the pH Bench and its lens ----------

/** Options that stay on screen and can be tried again (a decision after measuring, not a prediction). */
function choices(panel: HTMLElement, options: { text: Bi; right?: boolean }[], onPick: (right: boolean) => void) {
  panel.append(h('div', { class: 'q-options' }, options.map((o) => h('button', { class: 'q-opt', type: 'button', onclick: () => onPick(!!o.right) }, L(o.text)))));
}

const tabletLab: Mount = (host, api, m) => {
  let lens: AcidLens | null = null;
  let stage = 0, guess: boolean | null = null, poured = false, timer = 0, fallback = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const build = (s: number) => {
    lens?.dispose(); clearTimeout(timer); clearTimeout(fallback);
    const l = lens = s === 0 ? new AcidLens({ HCl: 8, H2O: 16 }, { tally: ['HCl', 'H3O', 'Cl'] })
      : s === 1 ? new AcidLens({ NH3: 8, H2O: 16 }, { tally: ['NH3', 'NH4', 'OH'] })
        : new AcidLens({ H3O: 6, Cl: 6, H2O: 10 }, { tally: ['H3O', 'OH', 'H2O'] });
    host.replaceChildren(l.el);
    const t0 = performance.now();
    l.onTransfer(() => {
      if (stage === 0 && l.count('HCl') === 0) later(1400, () => { if (stage === 0) api.solve(); });
      else if (stage === 1 && (l.sim.fired.base ?? 0) >= 2 && (l.sim.fired['base-back'] ?? 0) >= 1) later(Math.max(900, 14000 - (performance.now() - t0)), () => { if (stage === 1) api.solve(); });
      else if (stage === 2 && poured && l.count('H3O') === 0) later(1400, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); });
    });
    // ammonia: nobody should wait for chance longer than this
    if (s === 1) fallback = window.setTimeout(() => { if (stage === 1) api.solve(); }, 40000);
  };
  return {
    enter(s) { stage = s; guess = null; poured = false; build(s); },
    controls(s, panel) {
      if (s !== 2) return;
      predictButtons(panel, [{ text: m.lines.optBoth }, { text: m.lines.optWater, right: true }, { text: m.lines.optAcid }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess === null) return;
      if (!poured) panel.append(h('button', { class: 'btn block', type: 'button', onclick: () => { lens?.add('OH', 6); lens?.add('Mg', 3); poured = true; api.redraw(); } }, L(m.lines.pour)));
      else panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.watch)));
    },
    dispose() { clearTimeout(timer); clearTimeout(fallback); lens?.dispose(); lens = null; },
  };
};

const stepsLab: Mount = (host, api, m) => {
  let ui: AcidBenchUI | null = null;
  let stage = 0, guess: boolean | null = null, base = 0;
  const build = (start: PresetId) => {
    ui?.dispose();
    const t = ui = new AcidBenchUI({ start, dilute: true, indicator: 'universal', everyday: true });
    host.replaceChildren(t.el);
    t.on('dilute', (n: number) => {
      if (stage === 0 && n === 2) api.solve();
      else if (stage === 1 && n === 3) api.solve(withVerdict(m, 1, guess));
      else if (stage === 2 && n - base === 3) api.solve(withVerdict(m, 2, guess));
    });
  };
  return {
    enter(s) {
      stage = s; guess = null;
      if (s === 0) build('hcl');
      else if (s === 1) build('hcl2');
      else { build('hcl2'); base = 3; for (let k = 0; k < 3; k++) ui!.dilute(); }   // the pH 5 solution of stage 2, whatever was done there
    },
    controls(s, panel) {
      if (s === 1) {
        predictButtons(panel, [{ text: m.lines.est25 }, { text: m.lines.est30 }, { text: m.lines.est1000, right: true }], guess, (right) => { guess = right; api.redraw(); });
        if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.count)));
      } else if (s === 2) {
        predictButtons(panel, [{ text: m.lines.opt8 }, { text: m.lines.opt7, right: true }, { text: m.lines.opt5 }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.go)));
      }
    },
    dispose() { ui?.dispose(); ui = null; },
  };
};

const dressingLab: Mount = (host, api, m) => {
  let ui: AcidBenchUI | null = null, lens: AcidLens | null = null;
  let stage = 0, guess: boolean | null = null, timer = 0;
  const done = new Set<string>();
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const build = (s: number) => {
    ui?.dispose(); lens?.dispose(); lens = null; done.clear(); clearTimeout(timer);
    const t = ui = new AcidBenchUI({ start: s === 1 ? 'hac' : 'hcl', fills: s === 1 ? undefined : ['hcl', 'hac'], indicator: 'universal', burette: s === 2 ? { what: 'naoh', c: 1, steps: [1, 5], cap: 15 } : null });
    host.replaceChildren(t.el);
    if (s === 0) t.on('fill', (id: string) => { if (id === 'hac') later(1600, () => { if (stage === 0) api.solve(); }); });
    if (s === 1) {
      const l = lens = new AcidLens({ HAc: 12, H2O: 16 }, { tally: ['HAc', 'Ac', 'H3O'] });
      t.showStage(false); t.slot.append(l.el);
      const t0 = performance.now();
      l.onTransfer(() => {
        if (stage === 1 && (l.sim.fired.weak ?? 0) >= 2 && (l.sim.fired['weak-back'] ?? 0) >= 1) later(Math.max(900, 14000 - (performance.now() - t0)), () => { if (stage === 1) api.solve(); });
      });
    }
    if (s === 2) t.on('add', (added: number) => {
      if (added < 10 || done.has(t.preset)) return;
      done.add(t.preset);
      if (done.size === 2) api.solve(withVerdict(m, 2, guess)); else api.note(t.preset === 'hcl' ? m.lines.hclDone : m.lines.hacDone);
    });
  };
  return {
    enter(s) { stage = s; guess = null; build(s); },
    controls(s, panel) {
      if (s !== 2) return;
      predictButtons(panel, [{ text: m.lines.optLess }, { text: m.lines.optSame, right: true }, { text: m.lines.optMore }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.test)));
    },
    dispose() { clearTimeout(timer); ui?.dispose(); lens?.dispose(); ui = null; lens = null; },
  };
};

const bloodLab: Mount = (host, api, m) => {
  let ui: AcidBenchUI | null = null, lens: AcidLens | null = null;
  let stage = 0, guess: boolean | null = null, timer = 0, tried = false, inside = false, caught = -1;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const build = (s: number) => {
    ui?.dispose(); lens?.dispose(); lens = null; clearTimeout(timer); tried = false; inside = false; caught = -1;
    const t = ui = new AcidBenchUI({ start: s === 0 ? 'water' : 'buffer', indicator: 'universal', burette: { what: 'hcl', c: s === 2 ? 1 : 0.1, steps: [1], cap: s === 2 ? 15 : 3 }, curve: s === 2 });
    host.replaceChildren(t.el);
    t.on('fill', () => { tried = false; api.redraw(); });
    t.on('add', (added: number) => {
      if (stage === 0 && added >= 1) api.solve();
      else if (stage === 1 && !tried) { tried = true; api.note(m.lines.inside); }
      else if (stage === 2 && added >= 12) api.solve(withVerdict(m, 2, guess));
    });
  };
  const look = () => {
    if (!ui || lens) return;
    const l = lens = new AcidLens({ HAc: 6, Ac: 6, Na: 6, H2O: 8 }, { tally: ['HAc', 'Ac', 'H3O'] });
    ui.showStage(false); ui.slot.append(l.el); inside = true; api.note(null);
    l.onTransfer(() => {
      if (stage === 1 && caught >= 0 && (l.sim.fired['weak-back'] ?? 0) - caught >= 3) later(1400, () => { if (stage === 1) api.solve(withVerdict(m, 1, guess)); });
    });
  };
  return {
    enter(s) { stage = s; guess = null; build(s); },
    controls(s, panel) {
      if (s === 1) {
        predictButtons(panel, [{ text: m.lines.estFour }, { text: m.lines.estOne }, { text: m.lines.estNone, right: true }], guess, (right) => { guess = right; api.redraw(); });
        if (guess === null) return;
        if (!tried) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.try)));
        else if (!inside) panel.append(h('button', { class: 'btn block', type: 'button', onclick: () => { look(); api.redraw(); } }, L(m.lines.look)));
        else if (caught < 0) panel.append(h('button', { class: 'btn block', type: 'button', onclick: () => { if (!lens) return; caught = lens.sim.fired['weak-back'] ?? 0; lens.add('H3O', 3); lens.add('Cl', 3); api.redraw(); } }, L(m.lines.acid)));
        else panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.follow)));
      } else if (s === 2) {
        predictButtons(panel, [{ text: m.lines.optEver }, { text: m.lines.optUntil, right: true }, { text: m.lines.optEven }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.go)));
      }
    },
    dispose() { clearTimeout(timer); ui?.dispose(); lens?.dispose(); ui = null; lens = null; },
  };
};

const percentLab: Mount = (host, api, m) => {
  let ui: AcidBenchUI | null = null;
  let stage = 0, end: number | null = null;
  const v = () => num(end ?? 0, 1);
  const build = (s: number) => {
    ui?.dispose(); end = null;
    const t = ui = new AcidBenchUI({ start: s === 2 ? 'vinegar2' : 'vinegar', indicator: 'phph', burette: { what: 'naoh', c: 1, steps: s === 0 ? [1] : s === 1 ? [1, 0.1] : [5, 1, 0.1], cap: 25 }, curve: true });
    host.replaceChildren(t.el);
    t.on('fill', () => { end = null; api.note(null); api.redraw(); });
    t.on('add', (added: number, p: number) => {
      if (p <= 8.2 || end !== null) return;
      end = added;
      if (stage === 0) api.solve();
      else if (stage === 1 && end > 8.5) api.note(put(m.lines.over, { v: v() }));
      else api.redraw();
    });
  };
  return {
    enter(s) { stage = s; build(s); },
    controls(s, panel) {
      if (s === 1 && end !== null && end <= 8.5) {
        panel.append(h('p', { style: 'margin:0' }, L(put(m.lines.sum, { v: v() }))));
        choices(panel, [{ text: m.lines.g05 }, { text: m.lines.g5, right: true }, { text: m.lines.g50 }], (right) => { if (right) api.solve(); else api.note(put(m.lines.sumWrong, { v: v() })); });
      } else if (s === 2) {
        panel.append(h('div', { class: 'q-who' }, starPic(44, 'thinking'), h('p', { class: 'q-bubble', style: 'flex:1' }, L(m.lines.guess))));
        choices(panel, [{ text: m.lines.opt5 }, { text: m.lines.opt10, right: true }, { text: m.lines.opt25 }], (right) => {
          if (end === null) api.note(m.lines.first); else if (right) api.solve(); else api.note(put(m.lines.again, { v: v() }));
        });
      }
    },
    dispose() { ui?.dispose(); ui = null; },
  };
};

// ---------- level 4: the Cell Bench ----------

const rodLab: Mount = (host, api, m) => {
  let ui: CellBenchUI | null = null;
  let stage = 0, guess: boolean | null = null;
  const seen = new Set<string>();
  const build = (s: number) => {
    ui?.dispose(); seen.clear();
    const t = ui = new CellBenchUI(s === 0 ? { mode: 'dip', left: 'Fe', bath: 'Cu' } : s === 1 ? { mode: 'dip', left: 'Cu', bath: 'Fe', bathChoices: ['Fe', 'Ag'] } : { mode: 'dip', left: 'Zn', leftChoices: ['Zn', 'Ag'], bath: 'Cu' });
    host.replaceChildren(t.el);
    t.on('dip', (_reacts: boolean, strip: string, bath: string) => {
      if (stage === 0) { api.solve(); return; }
      seen.add(stage === 1 ? bath : strip);
      if (seen.size === 2) api.solve(stage === 2 ? withVerdict(m, 2, guess) : undefined);
      else api.note(stage === 1 ? (bath === 'Fe' ? m.lines.feSeen : m.lines.agSeen) : strip === 'Zn' ? m.lines.znSeen : m.lines.agStrip);
    });
  };
  return {
    enter(s) { stage = s; guess = null; build(s); },
    controls(s, panel) {
      if (s !== 2) return;
      predictButtons(panel, [{ text: m.lines.optBoth }, { text: m.lines.optZn, right: true }, { text: m.lines.optAg }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.test)));
    },
    dispose() { ui?.dispose(); ui = null; },
  };
};

const cellLab: Mount = (host, api, m) => {
  let ui: CellBenchUI | null = null;
  let stage = 0, guess: boolean | null = null, timer = 0;
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const build = (s: number) => {
    ui?.dispose(); clearTimeout(timer);
    const t = ui = new CellBenchUI({ mode: 'cell', left: 'Zn', right: 'Cu', closed: s !== 0, bridgeToggle: s === 1, rightChoices: s === 2 ? ['Cu', 'Ag'] : undefined });
    host.replaceChildren(t.el);
    t.on('wire', (on: boolean) => { if (stage === 0 && on) later(4500, () => { if (stage === 0) api.solve(); }); else clearTimeout(timer); });
    t.on('bridge', (on: boolean) => { if (stage === 1 && !on) later(3000, () => { if (stage === 1) api.solve(); }); else clearTimeout(timer); });
    t.on('reset', () => { if (stage === 2 && t.right === 'Ag') later(3000, () => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }); else clearTimeout(timer); });
  };
  return {
    enter(s) { stage = s; guess = null; build(s); },
    controls(s, panel) {
      if (s !== 2) return;
      predictButtons(panel, [{ text: m.lines.opt064 }, { text: m.lines.opt110 }, { text: m.lines.opt156, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.test)));
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const spoonLab: Mount = (host, api, m) => {
  let ui: CellBenchUI | null = null;
  let stage = 0, guess: boolean | null = null, timer = 0, armed = false;
  const build = (s: number) => {
    ui?.dispose(); clearTimeout(timer); armed = false;
    const t = ui = new CellBenchUI(s === 0 ? { mode: 'cell', left: 'Zn', right: 'Cu', source: true } : { mode: 'plate', left: 'Cu', right: 'Ag', spoonMinus: s === 2 });
    host.replaceChildren(t.el);
    t.on('source', (u: number) => {
      if (stage !== 0) return;
      if (u > 1.13 && !armed) { armed = true; timer = window.setTimeout(() => { if (stage === 0) api.solve(); }, 3000); }
      else if (u <= 1.13) { armed = false; clearTimeout(timer); }
    });
    t.on('plate', (grams: number, _min: number, minus: boolean, lost: number) => {
      if (stage === 1 && !minus && lost > 0.3) api.note(m.lines.dissolves);
      else if (stage === 1 && minus && grams >= 0.3) api.solve(withVerdict(m, 1, guess));
      else if (stage === 2 && grams >= 1) api.solve(withVerdict(m, 2, guess));
    });
    t.on('reset', () => api.note(null));
  };
  return {
    enter(s) { stage = s; guess = null; build(s); },
    controls(s, panel) {
      if (s === 1) {
        predictButtons(panel, [{ text: m.lines.optPlus }, { text: m.lines.optMinus, right: true }, { text: m.lines.optAny }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.test)));
      } else if (s === 2) {
        predictButtons(panel, [{ text: m.lines.est15s }, { text: m.lines.est15m, right: true }, { text: m.lines.est15h }], guess, (right) => { guess = right; api.redraw(); });
        if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.run)));
      }
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const hullLab: Mount = (host, api, m) => {
  let ui: CellBenchUI | null = null;
  let stage = 0, guess: boolean | null = null, solved = false;
  const build = (s: number) => {
    ui?.dispose(); solved = false;
    const t = ui = new CellBenchUI({ mode: 'rust', left: 'Fe', right: s === 0 ? null : s === 1 ? 'Cu' : 'Zn' });
    host.replaceChildren(t.el);
    t.on('rust', (rust: number, zinc: number) => {
      if (solved || (stage === 2 ? zinc : rust) < 0.6) return;
      solved = true; api.solve(stage === 0 ? undefined : withVerdict(m, stage, guess));
    });
  };
  return {
    enter(s) { stage = s; guess = null; build(s); },
    controls(s, panel) {
      if (s === 1) {
        predictButtons(panel, [{ text: m.lines.estFast, right: true }, { text: m.lines.estSlow }, { text: m.lines.estSame }], guess, (right) => { guess = right; api.redraw(); });
        if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.run)));
      } else if (s === 2) {
        predictButtons(panel, [{ text: m.lines.optBoth }, { text: m.lines.optZn, right: true }, { text: m.lines.optFe }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.run)));
      }
    },
    dispose() { ui?.dispose(); ui = null; },
  };
};

// ---------- level 4: the Molecule Viewer ----------

const pumpLab: Mount = (host, api, m) => {
  let ui: MolViewUI | null = null;
  let stage = 0, guess: boolean | null = null, n = 1, shown = false, timer = 0;
  const build = (o: MolViewOptions) => { ui?.dispose(); ui = new MolViewUI(o); host.replaceChildren(ui.el); };
  return {
    enter(s) {
      stage = s; guess = null; n = 1; shown = false; clearTimeout(timer);
      build(s === 0 ? { start: 'c1' } : s === 1 ? { start: 'isooctane' } : { start: 'c8', second: 'isooctane', groups: false, bp: false });
    },
    controls(s, panel) {
      if (s === 0) {
        const step = (d: number) => { n = Math.max(1, Math.min(8, n + d)); ui?.show('c' + n); if (n === 8) timer = window.setTimeout(() => { if (stage === 0) api.solve(); }, 1500); };
        panel.append(h('div', { class: 'atom-buttons' }, h('button', { class: 'btn small', type: 'button', onclick: () => step(1) }, L(m.lines.more)), h('button', { class: 'btn small quiet', type: 'button', onclick: () => step(-1) }, L(m.lines.less))));
      } else if (s === 1) choices(panel, [{ text: m.lines.five, right: true }, { text: m.lines.six }, { text: m.lines.eight }], (right) => { if (right) api.solve(); else api.note(m.lines.count); });
      else {
        predictButtons(panel, [{ text: m.lines.optSame }, { text: m.lines.optLow, right: true }, { text: m.lines.optHigh }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess !== null && !shown) panel.append(h('button', { class: 'btn block', type: 'button', onclick: () => { shown = true; build({ start: 'c8', second: 'isooctane', groups: false }); api.redraw(); timer = window.setTimeout(() => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }, 1800); } }, L(m.lines.show)));
      }
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const wineLab: Mount = (host, api, m) => {
  let ui: MolViewUI | null = null;
  let stage = 0, guess: boolean | null = null, step = 0, timer = 0;
  const seen = new Set<string>();
  const four = ['ethanol', 'ethanal', 'acetic', 'ethylamine'];
  return {
    enter(s) {
      stage = s; guess = null; step = 0; seen.clear(); clearTimeout(timer); ui?.dispose();
      const t = ui = new MolViewUI(s === 0 ? { start: 'c2', second: 'ethanol', groups: true } : s === 1 ? { start: 'ethanol', choices: four, groups: true } : { start: 'ethanol', groups: true });
      host.replaceChildren(t.el); seen.add('ethanol');
      t.on('pick', (id: string) => seen.add(id));
    },
    controls(s, panel) {
      if (s === 0) choices(panel, [{ text: m.lines.oneO, right: true }, { text: m.lines.twoO }, { text: m.lines.oneC }], (right) => { if (right) api.solve(); else api.note(m.lines.again); });
      else if (s === 1) choices(panel, four.map((id) => ({ text: MOLS[id].name, right: id === 'acetic' })), (right) => { if (seen.size < 4) api.note(m.lines.all); else if (right) api.solve(); else api.note(m.lines.notAcid); });
      else {
        predictButtons(panel, [{ text: m.lines.optFly }, { text: m.lines.optOx, right: true }, { text: m.lines.optC }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess !== null && step < 2) panel.append(h('button', { class: 'btn block', type: 'button', onclick: () => {
          step++; ui?.show(step === 1 ? 'ethanal' : 'acetic');
          if (step === 1) api.note(m.lines.step1); else { api.note(null); api.redraw(); timer = window.setTimeout(() => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }, 1800); }
        } }, L(m.lines.act)));
      }
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const etherLab: Mount = (host, api, m) => {
  let ui: MolViewUI | null = null;
  let stage = 0, guess: boolean | null = null, shown = false, timer = 0;
  const seen = new Set<string>();
  const build = (o: MolViewOptions) => { ui?.dispose(); const t = ui = new MolViewUI(o); host.replaceChildren(t.el); t.on('pick', (id: string) => { seen.add(id); if (stage === 1 && seen.size === 3) timer = window.setTimeout(() => { if (stage === 1) api.solve(withVerdict(m, 1, guess)); }, 1500); }); };
  return {
    enter(s) {
      stage = s; guess = null; shown = false; seen.clear(); clearTimeout(timer);
      build(s === 1 ? { start: 'c5', choices: ['c5', 'isopentane', 'neopentane'] } : { start: 'ethanol', second: 'ether', groups: true, bp: false });
      seen.add('c5');
    },
    controls(s, panel) {
      if (s === 0) choices(panel, [{ text: m.lines.endMid, right: true }, { text: m.lines.bothEnd }, { text: m.lines.twoO }], (right) => { if (right) api.solve(); else api.note(m.lines.again); });
      else if (s === 1) {
        predictButtons(panel, [{ text: m.lines.est2 }, { text: m.lines.est3, right: true }, { text: m.lines.est5 }], guess, (right) => { guess = right; api.redraw(); });
        if (guess !== null) panel.append(h('p', { class: 'muted', style: 'margin:0' }, L(m.lines.look)));
      } else {
        predictButtons(panel, [{ text: m.lines.optEthanol }, { text: m.lines.optEther, right: true }, { text: m.lines.optNone }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess !== null && !shown) panel.append(h('button', { class: 'btn block', type: 'button', onclick: () => { shown = true; build({ start: 'ethanol', second: 'ether', groups: true }); api.redraw(); timer = window.setTimeout(() => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }, 1800); } }, L(m.lines.show)));
      }
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const mintLab: Mount = (host, api, m) => {
  let ui: MolViewUI | null = null;
  let stage = 0, guess: boolean | null = null, shown = false, timer = 0;
  return {
    enter(s) {
      stage = s; guess = null; shown = false; clearTimeout(timer); ui?.dispose();
      const t = ui = new MolViewUI(s === 0 ? { start: 'chfclbr', second: 'mirror', turns: true } : s === 1 ? { start: 'ch2clbr', second: 'mirror', turns: true } : { start: 'carvone' });
      host.replaceChildren(t.el);
      t.on('turn', (turns: number, match: number) => {
        if ((stage === 0 && turns >= 5) || (stage === 1 && match === 4)) { clearTimeout(timer); timer = window.setTimeout(() => { if (stage === s) api.solve(); }, 1000); }
      });
    },
    controls(s, panel) {
      if (s !== 2) return;
      predictButtons(panel, [{ text: m.lines.optSame }, { text: m.lines.optDiff, right: true }, { text: m.lines.optNone }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess !== null && !shown) panel.append(h('button', { class: 'btn block', type: 'button', onclick: () => { shown = true; ui?.show('carvone', 'mirror'); api.redraw(); timer = window.setTimeout(() => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }, 2500); } }, L(m.lines.show)));
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const ringLab: Mount = (host, api, m) => {
  let ui: MolViewUI | null = null;
  let stage = 0, guess: boolean | null = null, timer = 0;
  const seen = new Set<string>(), done = new Set<string>();
  return {
    enter(s) {
      stage = s; guess = null; seen.clear(); done.clear(); clearTimeout(timer); ui?.dispose();
      const t = ui = new MolViewUI(s === 1 ? { start: 'vanillin', choices: ['vanillin', 'aspirin', 'paracetamol', 'styrene'], groups: true } : { start: 'cyclohexene', choices: ['cyclohexene', 'benzene'] });
      host.replaceChildren(t.el); seen.add(s === 1 ? 'vanillin' : 'cyclohexene');
      t.on('pick', (id: string) => {
        seen.add(id);
        if ((stage === 0 && seen.size === 2) || (stage === 1 && seen.size === 4)) { clearTimeout(timer); timer = window.setTimeout(() => { if (stage === s) api.solve(); }, 2200); }
      });
    },
    controls(s, panel) {
      if (s !== 2) return;
      predictButtons(panel, [{ text: m.lines.optFast }, { text: m.lines.optSame }, { text: m.lines.optNot, right: true }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess === null) return;
      const add = (which: string) => {
        ui?.show(which === 'hexene' ? 'dibromide' : 'benzene'); done.add(which); api.note(which === 'hexene' ? m.lines.gone : m.lines.stays);
        if (done.size === 2) timer = window.setTimeout(() => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }, 1800);
      };
      panel.append(h('div', { class: 'atom-buttons' }, h('button', { class: 'btn small', type: 'button', onclick: () => add('hexene') }, L(m.lines.brHexene)), h('button', { class: 'btn small', type: 'button', onclick: () => add('benzene') }, L(m.lines.brBenzene))));
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

// ---------- level 4: reactions in the Molecule Viewer ----------

/** A stage that shows molecules and has one button that swaps them for the products. */
function reactButton(panel: HTMLElement, label: Bi, onTap: () => void) {
  panel.append(h('button', { class: 'btn block', type: 'button', onclick: onTap }, L(label)));
}

const yeastLab: Mount = (host, api, m) => {
  let ui: MolViewUI | null = null;
  let stage = 0, guess: boolean | null = null, done = false, timer = 0;
  const build = (o: MolViewOptions) => { ui?.dispose(); ui = new MolViewUI(o); host.replaceChildren(ui.el); };
  const finish = (s: number, found?: Bi) => { timer = window.setTimeout(() => { if (stage === s) api.solve(found); }, 2200); };
  return {
    enter(s) { stage = s; guess = null; done = false; clearTimeout(timer); build(s === 0 ? { start: 'ethene', second: 'water', bp: false } : s === 1 ? { start: 'ethanol', bp: false } : { start: 'c1', second: 'cl2', bp: false }); },
    controls(s, panel) {
      if (s === 2) { predictButtons(panel, [{ text: m.lines.optNone }, { text: m.lines.optSwap, right: true }, { text: m.lines.optBoth }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess); if (guess === null) return; }
      if (done) return;
      reactButton(panel, s === 0 ? m.lines.react : s === 1 ? m.lines.back : m.lines.light, () => {
        done = true;
        if (s === 0) { ui?.show('ethanol', null); ui?.caption(L(m.lines.eqAdd)); finish(0); }
        else if (s === 1) { ui?.show('ethene', 'water'); ui?.caption(L(m.lines.eqElim)); finish(1); }
        else { ui?.show('chloromethane', 'hcl'); ui?.caption(L(m.lines.eqSub)); finish(2, withVerdict(m, 2, guess)); }
        api.redraw();
      });
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const arrowLab: Mount = (host, api, m) => {
  let board: ArrowBoard | null = null, ui: MolViewUI | null = null;
  let stage = 0, guess: boolean | null = null, q = 0, shown = false, timer = 0;
  return {
    enter(s) {
      stage = s; guess = null; q = 0; shown = false; clearTimeout(timer); ui?.dispose(); ui = null; board = null;
      if (s < 2) { board = new ArrowBoard(); board.show(s === 0 ? 0 : 1); host.replaceChildren(board.el); } else { ui = new MolViewUI({ start: 'bromomethane', bp: false }); host.replaceChildren(ui.el); }
    },
    controls(s, panel) {
      if (s === 0) choices(panel, [{ text: m.lines.c, right: true }, { text: m.lines.br }, { text: m.lines.hy }], (right) => { if (right) { board?.show(1); api.solve(); } else api.note(m.lines.notC); });
      else if (s === 1 && q === 0) {
        panel.append(h('p', { style: 'margin:0' }, L(m.lines.q1)));
        choices(panel, [{ text: m.lines.a1lone, right: true }, { text: m.lines.a1c }, { text: m.lines.a1br }], (right) => { if (right) { board?.show(2); q = 1; api.note(null); api.redraw(); } else api.note(m.lines.no1); });
      } else if (s === 1 && q === 1) {
        panel.append(h('p', { style: 'margin:0' }, L(m.lines.q2)));
        choices(panel, [{ text: m.lines.a2br, right: true }, { text: m.lines.a2h }, { text: m.lines.a2none }], (right) => {
          if (!right) { api.note(m.lines.no2); return; }
          board?.show(3); q = 2; api.note(null); api.redraw();
          timer = window.setTimeout(() => { if (stage !== 1) return; board?.show(4); timer = window.setTimeout(() => { if (stage === 1) api.solve(); }, 1500); }, 1800);
        });
      } else if (s === 2) {
        predictButtons(panel, [{ text: m.lines.optBig }, { text: m.lines.optSmall, right: true }, { text: m.lines.optSame }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess !== null && !shown) reactButton(panel, m.lines.show, () => { shown = true; ui?.show('bromomethane', 'tbutyl'); api.redraw(); timer = window.setTimeout(() => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }, 3500); });
      }
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; board = null; },
  };
};

/** Two buttons that each try something on one of two molecules and report it; solved when both were tried. */
function twoTests(panel: HTMLElement, a: { label: Bi; run: () => void }, b: { label: Bi; run: () => void }) {
  panel.append(h('div', { class: 'atom-buttons' }, h('button', { class: 'btn small', type: 'button', onclick: a.run }, L(a.label)), h('button', { class: 'btn small', type: 'button', onclick: b.run }, L(b.label))));
}

const margarineLab: Mount = (host, api, m) => {
  let ui: MolViewUI | null = null;
  let stage = 0, guess: boolean | null = null, done = false, timer = 0;
  const tried = new Set<string>();
  return {
    enter(s) {
      stage = s; guess = null; done = false; tried.clear(); clearTimeout(timer); ui?.dispose();
      ui = new MolViewUI(s === 0 ? { start: 'c6', second: 'hexene', bp: false } : s === 1 ? { start: 'hexene', second: 'h2', bp: false } : { start: 'hexene', second: 'c6', bp: false });
      host.replaceChildren(ui.el);
    },
    controls(s, panel) {
      if (s === 0) choices(panel, [{ text: m.lines.kink, right: true }, { text: m.lines.longer }, { text: m.lines.same }], (right) => { if (right) api.solve(); else api.note(m.lines.again); });
      else if (s === 1 && !done) reactButton(panel, m.lines.add, () => { done = true; ui?.show('c6', null); ui?.caption(L(m.lines.eq)); api.redraw(); timer = window.setTimeout(() => { if (stage === 1) api.solve(); }, 2200); });
      else if (s === 2) {
        predictButtons(panel, [{ text: m.lines.optBoth }, { text: m.lines.optOil, right: true }, { text: m.lines.optFat }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess === null) return;
        const test = (which: string) => () => { tried.add(which); api.note(which === 'kink' ? m.lines.gone : m.lines.stays); if (tried.size === 2) timer = window.setTimeout(() => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }, 1800); };
        twoTests(panel, { label: m.lines.brKink, run: test('kink') }, { label: m.lines.brStraight, run: test('straight') });
      }
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const pineappleLab: Mount = (host, api, m) => {
  let ui: MolViewUI | null = null;
  let stage = 0, guess: boolean | null = null, done = false, timer = 0;
  return {
    enter(s) {
      stage = s; guess = null; done = false; clearTimeout(timer); ui?.dispose();
      ui = new MolViewUI(s === 0 ? { start: 'butanoic', second: 'ethanol', groups: true, bp: false } : s === 1 ? { start: 'ester', second: 'water', groups: true, bp: false } : { start: 'banana', bp: false });
      host.replaceChildren(ui.el);
    },
    controls(s, panel) {
      if (s === 0 && !done) reactButton(panel, m.lines.warm, () => { done = true; ui?.show('ester', 'water'); ui?.caption(L(m.lines.eq)); api.redraw(); timer = window.setTimeout(() => { if (stage === 0) api.solve(); }, 2200); });
      else if (s === 1) choices(panel, [{ text: m.lines.remove, right: true }, { text: m.lines.addW }, { text: m.lines.cool }], (right) => { if (right) api.solve(); else api.note(m.lines.noW); });
      else if (s === 2) {
        predictButtons(panel, [{ text: m.lines.optVinegar, right: true }, { text: m.lines.optButter }, { text: m.lines.optFive }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess !== null && !done) reactButton(panel, m.lines.split, () => { done = true; ui?.show('acetic', 'isoamyl'); api.redraw(); timer = window.setTimeout(() => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }, 2200); });
      }
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const bagLab: Mount = (host, api, m) => {
  let ui: MolViewUI | null = null;
  let stage = 0, guess: boolean | null = null, n = 1, done = false, timer = 0;
  const tried = new Set<string>();
  return {
    enter(s) {
      stage = s; guess = null; n = 1; done = false; tried.clear(); clearTimeout(timer); ui?.dispose();
      ui = new MolViewUI(s === 0 ? { start: 'ethene', bp: false, groups: false } : s === 1 ? { start: 'glycine', second: 'alanine', bp: false } : { start: 'dipeptide', second: 'pe4', bp: false, groups: true });
      host.replaceChildren(ui.el);
    },
    controls(s, panel) {
      if (s === 0 && n < 6) reactButton(panel, m.lines.more, () => { n++; ui?.show('pe' + n, null); ui?.caption(L(put(m.lines.units, { n }))); if (n === 6) { api.redraw(); timer = window.setTimeout(() => { if (stage === 0) api.solve(); }, 1800); } });
      else if (s === 1 && !done) reactButton(panel, m.lines.join, () => { done = true; ui?.show('dipeptide', 'water'); ui?.caption(L(m.lines.eq)); api.redraw(); timer = window.setTimeout(() => { if (stage === 1) api.solve(); }, 2200); });
      else if (s === 2) {
        predictButtons(panel, [{ text: m.lines.optBoth }, { text: m.lines.optProtein, right: true }, { text: m.lines.optPlastic }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
        if (guess === null) return;
        const test = (which: string) => () => {
          tried.add(which); if (which === 'peptide') ui?.show('glycine', 'alanine'); else ui?.show('pe6', null);
          api.note(which === 'peptide' ? m.lines.splitP : m.lines.stayC);
          if (tried.size === 2) timer = window.setTimeout(() => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }, 1800);
        };
        twoTests(panel, { label: m.lines.wPeptide, run: test('peptide') }, { label: m.lines.wChain, run: test('chain') });
      }
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const rowLab: Mount = (host, api, m) => {
  let ui: CellBenchUI | null = null;
  let stage = 0, guess: boolean | null = null, timer = 0;
  const tried = new Set<string>();
  return {
    enter(s) {
      stage = s; guess = null; tried.clear(); clearTimeout(timer); ui?.dispose();
      const t = ui = new CellBenchUI(s === 0 ? { mode: 'pack', left: 'Zn', chem: 'lead', count: true } : s === 1 ? { mode: 'pack', left: 'Zn', chem: 'alkaline', chems: ['alkaline', 'lead', 'liion'] } : { mode: 'pack', left: 'Zn', chem: 'lead', chems: ['lead', 'alkaline'] });
      host.replaceChildren(t.el);
      t.on('pack', (n: number, chem: string) => {
        clearTimeout(timer);
        if (stage === 0) { if (n === 6) { api.note(null); timer = window.setTimeout(() => { if (stage === 0) api.solve(); }, 1300); } else api.note(n > 6 ? m.lines.over : null); }
        else if (stage === 1 && chem === 'liion') timer = window.setTimeout(() => { if (stage === 1) api.solve(); }, 1800);
      });
    },
    controls(s, panel) {
      if (s !== 2) return;
      predictButtons(panel, [{ text: m.lines.optAll }, { text: m.lines.optBuilt, right: true }, { text: m.lines.optNone }], guess, (right) => { guess = right; api.redraw(); }, m.lines.guess);
      if (guess === null) return;
      const test = (which: string) => () => { tried.add(which); api.note(which === 'lead' ? m.lines.leadOk : m.lines.alkNo); if (tried.size === 2) timer = window.setTimeout(() => { if (stage === 2) api.solve(withVerdict(m, 2, guess)); }, 2000); };
      twoTests(panel, { label: m.lines.chLead, run: test('lead') }, { label: m.lines.chAlk, run: test('alk') });
    },
    dispose() { clearTimeout(timer); ui?.dispose(); ui = null; },
  };
};

const LABS: Record<string, Mount> = {
  salt: saltLab, balloon: balloonLab, twins: twinsLab, limp: limpLab, label: labelLab, glow: glowLab,
  shatter: shatterLab, wet: wetLab, wire: wireLab,
  plate: plateLab, fizz: fizzLab, lighter: lighterLab, vinaigrette: vinaigretteLab, ice: iceLab,
  redgold: redgoldLab, sugar: sugarLab, exhaust: exhaustLab, flame: flameLab, drip: dripLab,
  heat: heatLab, detour: detourLab, scent: scentLab, melt: meltLab,
  spark: sparkLab, fridge: fridgeLab, quiet: quietLab, closed: closedLab, opened: openedLab,
  tablet: tabletLab, steps: stepsLab, dressing: dressingLab, blood: bloodLab, percent: percentLab,
  rod: rodLab, cell: cellLab, spoon: spoonLab, hull: hullLab, row: rowLab,
  pump: pumpLab, wine: wineLab, ether: etherLab, mint: mintLab, ring: ringLab,
  yeast: yeastLab, arrow: arrowLab, margarine: margarineLab, pineapple: pineappleLab, bag: bagLab,
};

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
      h('div', { class: 'q-bubbles' }, M.brief.map((t) => h('p', { class: 'q-bubble' }, qtext(t, posOf(M, -1))))),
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
      goal.replaceChildren(h('span', { class: 'q-goal-mark', 'aria-hidden': 'true' }, solved ? '✓' : '◎'), h('span', null, qtext(S.goal, posOf(M, stage))));
      clear(panel);
      if (solved) {
        panel.append(h('p', { class: 'q-note ok', role: 'status' }, qtext(found ?? S.found, posOf(M, stage + 0.5))),
          h('button', { class: 'btn block', type: 'button', onclick: next }, stage < 2 ? L(B('Next stage', 'Nächste Etappe')) : L(FRAME.solved)));
        return;
      }
      lab!.controls?.(stage, panel);
      if (note) panel.append(h('p', { class: 'q-note miss', role: 'status' }, qtext(note, posOf(M, stage))));
      panel.append(hint ? h('p', { class: 'q-note' }, qtext(S.hint, posOf(M, stage)))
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
    const st = getState(), again = !!st.quest?.lit?.[M.id];
    st.quest = { ...st.quest, lit: { ...(st.quest?.lit ?? {}), [M.id]: st.quest?.lit?.[M.id] ?? today() } };
    save();
    if (again) keep(M.id, null);   // playing a mission again rekindles its star
    body.append(
      h('p', { class: 'q-beat' }, L(FRAME.lit)),
      skyPic(st.quest.lit, { ignite: M.id, only: M.constellation }),
      h('div', { class: 'q-who' }, starPic(64, 'happy'), h('p', { class: 'q-bubble', style: 'flex:1' }, qtext(M.reflect, posOf(M, 9)))),
      h('div', { class: 'q-log' }, h('small', null, L(FRAME.log)), qtext(M.log, posOf(M, 9))),
      h('p', { class: 'q-bridge' }, qtext(M.fact, posOf(M, 9))),
      h('button', { class: 'btn block', type: 'button', onclick: () => go('#/') }, L(B('Back to the sky', 'Zurück zum Himmel'))));
    window.scrollTo(0, 0);
  };

  brief();
}
