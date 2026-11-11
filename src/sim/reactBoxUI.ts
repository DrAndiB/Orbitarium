// The Reaction Box as a screen component (units 21–25): gas particles that react when they collide hard enough.
// Under the picture: a named legend with live counts, then the controls, then up to three small panels (amounts
// over time, collision energies, energy profile). Spec: docs/process/batch-21-25.md.
import './reactBox.css';
import { ReactBoxStage, CATALYST_LOOK } from './reactBox';
import { KINDS, TUNE, BARRIER_CLAMP, realBarrier, type KindDef } from './reactSim';
import { KINETICS, R, fraction, kelvin, type ReactId } from '../content/kinetics';
import { h, chem, chemText } from '../ui/dom';
import { L, num, numTrim, type Bi } from '../i18n';
import { buzz } from '../platform';
import type { Show } from '../content/unitTypes';

export type ReactPanel = 'counts' | 'energies' | 'profile';
export interface ReactBoxUIOptions {
  compact?: boolean;
  reaction?: ReactId;
  /** reactions offered as chips (default: only `reaction`) */
  reactions?: ReactId[];
  /** temperature in °C at the start */
  temp?: number;
  /** particles of each reactant at the start: 10, 20 or 40 (default 20; n2o4: 40 NO₂) */
  amount?: number;
  controls?: { temp?: boolean; amount?: boolean; barrier?: boolean; catalyst?: boolean; volume?: boolean; add?: boolean; startSide?: boolean; panels?: ReactPanel[] };
  /** panel open at the start */
  panel?: ReactPanel;
}
type Fn = (...a: any[]) => void;   // eslint-disable-line @typescript-eslint/no-explicit-any
type Side = 'reactants' | 'products';
type RowKey = 'reaction' | 'temp' | 'amount' | 'barrier' | 'catalyst' | 'volume' | 'add' | 'side';

const TEMP_RANGE: Record<ReactId, [number, number]> = { 'no-o3': [-75, 325], h2o2: [0, 150], n2o4: [-30, 110] };
const AMOUNTS = [10, 20, 40];
const defaultAmount = (r: ReactId) => (r === 'n2o4' ? 40 : 20);
const MODEL_CATALYST = 'model';
const PANEL_NAME: Record<ReactPanel, Bi> = {
  counts: { en: 'Amounts over time', de: 'Mengen im Zeitverlauf' },
  energies: { en: 'Collision energies', de: 'Stoßenergien' },
  profile: { en: 'Reaction profile', de: 'Energiediagramm' },
};
const CAT_TAG: Record<string, Bi> = { iodide: { en: 'I⁻', de: 'I⁻' }, platinum: { en: 'Pt', de: 'Pt' }, catalase: { en: 'enzyme', de: 'Enzym' } };

const hex = (c: number) => '#' + c.toString(16).padStart(6, '0');
const minus = (s: string) => s.replace(/^-/, '−');
const deg = (v: number) => `${minus(num(v, 0))} °C`;
const kJ = (v: number) => `${minus(numTrim(v, 1))} kJ/mol`;
const secs = (v: number) => `${num(v, 0)} s`;
const f1 = (v: number) => v.toFixed(1);
/** 'NO + O3 → NO2 + O2' with unicode subscripts; coefficients stay as they are. */
const eqText = (s: string) => s.replace(/(?<=[A-Za-z)])\d+/g, (d) => d.split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[+c]).join(''));
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** "1.8 %" for ordinary shares, "1 in 14 000 000 000 000" for tiny ones. */
function shareText(f: number): { big: string; rest: Bi } {
  const rest = { en: 'of collisions have enough energy', de: 'der Stöße haben genug Energie' };
  if (f >= 0.9995) return { big: '100 %', rest };
  if (f >= 0.001) { const p = f * 100; return { big: `${num(p, p >= 1 ? 1 : 2)} %`, rest }; }
  const n = Number((1 / f).toPrecision(2));
  // from a million on in words: "1 in 14 trillion" reads more easily than fourteen digits
  const WORDS: [number, Bi][] = [[1e18, { en: 'quintillion', de: 'Trillionen' }], [1e15, { en: 'quadrillion', de: 'Billiarden' }], [1e12, { en: 'trillion', de: 'Billionen' }], [1e9, { en: 'billion', de: 'Milliarden' }], [1e6, { en: 'million', de: 'Millionen' }]];
  const w = n < 1e21 ? WORDS.find(([v]) => n >= v) : undefined;
  const big = w ? `${num(Number((n / w[0]).toPrecision(2)), 1).replace(/[.,]0$/, '')} ${L(w[1])}` : n >= 1e21 ? `10${String(Math.round(Math.log10(n))).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')}` : num(n, 0);
  return { big: L({ en: `1 in ${big}`, de: `1 von ${big}` }), rest: { en: 'collisions has enough energy', de: 'Stößen hat genug Energie' } };
}

// One molecule as balls and sticks for the legend: which atoms a sphere in the box stands for.
const ATOM: Record<string, { c: string; r: number }> = { H: { c: '#e9e3d3', r: 3.6 }, N: { c: '#93a6c9', r: 5.6 }, O: { c: '#d2bfa6', r: 5.6 } };
const MOLS: Record<string, { a: [string, number, number][]; b: [number, number][] }> = {
  NO: { a: [['N', 0, 0], ['O', 1, 0]], b: [[0, 1]] },
  O2: { a: [['O', 0, 0], ['O', 1, 0]], b: [[0, 1]] },
  O3: { a: [['O', 0, 0.5], ['O', 0.85, 0], ['O', 1.7, 0.5]], b: [[0, 1], [1, 2]] },
  NO2: { a: [['O', 0, 0.5], ['N', 0.85, 0], ['O', 1.7, 0.5]], b: [[0, 1], [1, 2]] },
  H2O: { a: [['H', 0, 0.55], ['O', 0.7, 0], ['H', 1.4, 0.55]], b: [[0, 1], [1, 2]] },
  H2O2: { a: [['H', 0, 0.6], ['O', 0.6, 0], ['O', 1.5, 0.35], ['H', 2.1, -0.25]], b: [[0, 1], [1, 2], [2, 3]] },
  N2O4: { a: [['O', 0, -0.25], ['O', 0, 0.85], ['N', 0.7, 0.3], ['N', 1.65, 0.3], ['O', 2.35, -0.25], ['O', 2.35, 0.85]], b: [[0, 2], [1, 2], [2, 3], [3, 4], [3, 5]] },
};
function molIcon(formula: string): string {
  const m = MOLS[formula];
  if (!m) return '';
  const k = 11.5, xs = m.a.map((p) => p[1] * k), ys = m.a.map((p) => p[2] * k);
  const x0 = Math.min(...xs) - 7, y0 = Math.min(...ys) - 7, w = Math.max(...xs) + 7 - x0, hgt = Math.max(...ys) + 7 - y0;
  let body = '';
  for (const [i, j] of m.b) body += `<line x1="${f1(xs[i])}" y1="${f1(ys[i])}" x2="${f1(xs[j])}" y2="${f1(ys[j])}" stroke="#d8d2c2" stroke-width="2"/>`;
  m.a.forEach(([el], i) => {
    const a = ATOM[el];
    body += `<circle cx="${f1(xs[i])}" cy="${f1(ys[i])}" r="${a.r}" fill="${a.c}" stroke="#0d1330" stroke-width="0.8"/>`
      + `<text x="${f1(xs[i])}" y="${f1(ys[i] + (el === 'H' ? 2.2 : 2.9))}" font-size="${el === 'H' ? 6 : 8}" text-anchor="middle" font-weight="700" fill="#1a2140">${el}</text>`;
  });
  return `<svg viewBox="${f1(x0)} ${f1(y0)} ${f1(w)} ${f1(hgt)}" width="${f1(w)}" height="${f1(hgt)}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

interface Cond { temp: number; ea: number; }

export class ReactBoxUI {
  readonly el: HTMLElement;
  readonly stage: ReactBoxStage;
  private listeners = new Map<string, Set<Fn>>();
  private readonly compact: boolean;
  private readonly ctl: NonNullable<ReactBoxUIOptions['controls']>;
  private readonly reactions: ReactId[];
  // ---- state ----
  private reaction: ReactId;
  private temp: number;
  private amount: number;
  private side: Side = 'reactants';
  private barrier: number | null = null;
  private catalyst: string | null = null;
  private volume = 1;
  private panel: ReactPanel | null;
  private speed = 1;
  /** conditions before the last change, for the ghost curve */
  private ghost: Cond | null = null;
  private lastCondChange = 0;
  /** changes made while the box ran (n2o4), marked in the amounts panel */
  private marks: { t: number; text: string }[] = [];
  private statusText = '';
  private frame = 0;
  // ---- elements ----
  private hudLeft = h('div', { class: 'rbox-tag' });
  private hudRight = h('div', { class: 'rbox-tag rbox-read', 'aria-live': 'off' });
  private readNums: HTMLElement[] = [];
  private timeOut = h('span');
  private legend = h('div', { class: 'rbox-legend stage-caption' });
  private countOut: (HTMLElement | null)[] = [];
  private status = h('div', { class: 'rbox-status stage-caption', 'aria-live': 'polite' });
  private rows: Partial<Record<RowKey, HTMLElement>> = {};
  private speedRow?: HTMLElement;
  private tempIn?: HTMLInputElement;
  private tempOut?: HTMLElement;
  private barIn?: HTMLInputElement;
  private barHead?: HTMLElement;
  private barNote?: HTMLElement;
  private barReset?: HTMLButtonElement;
  private addBtn?: HTMLButtonElement;
  private tabs?: HTMLElement;
  private panelBox = h('div', { class: 'rbox-panel' });
  private panelPic = h('div', { class: 'rbox-pic' });
  private panelRead = h('div', { class: 'rbox-readout', 'aria-live': 'polite' });
  private panelCap = h('p', { class: 'rbox-cap' });

  constructor(opts: ReactBoxUIOptions = {}) {
    this.compact = !!opts.compact;
    this.ctl = this.compact ? {} : (opts.controls ?? {});
    this.reaction = opts.reaction ?? opts.reactions?.[0] ?? 'no-o3';
    this.reactions = opts.reactions?.length ? opts.reactions : [this.reaction];
    this.temp = opts.temp ?? 25;
    this.amount = opts.amount ?? defaultAmount(this.reaction);
    const panels = this.ctl.panels ?? [];
    this.panel = opts.panel ?? (this.compact ? null : panels[0] ?? null);

    const stageEl = h('div', { class: 'wb-stage rbox-stage' + (this.compact ? ' compact' : '') });
    stageEl.append(h('div', { class: 'wb-hud rbox-hud' }, this.hudLeft), h('div', { class: 'rbox-hud-bottom' }, this.hudRight));
    this.el = h('div', { class: 'workbench rbox' + (this.compact ? ' compact' : '') }, stageEl, this.legend, this.status);
    this.stage = new ReactBoxStage(stageEl, this.compact);
    this.stage.catalystTags = Object.fromEntries(Object.entries(CAT_TAG).map(([k, v]) => [k, L(v)]));

    if (!this.compact) this.buildControls(panels);
    this.panelBox.append(this.panelPic, this.panelRead, this.panelCap);
    this.el.append(this.panelBox);

    this.stage.on('frame', () => this.onFrame());
    this.stage.on('collisions', (total: number, ok: number) => this.emit('collisions', total, ok));
    this.stage.on('reacted', (dir: string, fw: number, rv: number) => this.emit('reacted', dir, fw, rv));
    this.stage.on('half', (t: number) => {
      const who = chemText(KINDS[this.reaction][0].formula);
      this.setStatus(L({ en: `Half of the ${who} particles are gone after ${secs(t)}.`, de: `Nach ${secs(t)} ist die Hälfte der ${who}-Teilchen verbraucht.` }));
      this.emit('half', t, this.info());
    });
    this.stage.on('usedUp', (t: number) => {
      const who = chemText(KINDS[this.reaction][0].formula);
      this.setStatus(L({ en: `After ${secs(t)} the ${who} is nearly used up: at most 1 particle in 20 is left.`, de: `Nach ${secs(t)} ist das ${who} fast verbraucht: Höchstens 1 von 20 Teilchen ist noch übrig.` }));
      this.emit('usedUp', t, this.info());
    });
    this.stage.on('steady', (c: number[]) => {
      this.setStatus(L({
        en: `The amounts have stopped changing: on average about ${c[0]} NO₂ and ${c[1]} N₂O₄ (the counts above jump around these). Both reactions keep going.`,
        de: `Die Mengen ändern sich nicht mehr: im Mittel etwa ${c[0]} NO₂ und ${c[1]} N₂O₄ (die Zahlen oben schwanken darum). Beide Reaktionen laufen weiter.`,
      }));
      this.emit('steady', { NO2: c[0], N2O4: c[1] }, { temp: this.temp, volume: this.volume, catalyst: this.catalyst, startSide: this.side, amount: this.amount });
    });
    this.restartBox();
  }

  on(evt: string, f: Fn) { if (!this.listeners.has(evt)) this.listeners.set(evt, new Set()); this.listeners.get(evt)!.add(f); return () => this.listeners.get(evt)!.delete(f); }
  private emit(evt: string, ...a: unknown[]) { this.listeners.get(evt)?.forEach((f) => f(...a)); }

  private info() { return { temp: this.temp, amount: this.amount, barrier: realBarrier(this.setup()), catalyst: this.catalyst }; }
  private setup() { return { reaction: this.reaction, amount: this.amount, start: this.side, temp: this.temp, volume: this.volume, barrier: this.barrier, catalyst: this.catalyst }; }
  private get reversible() { return KINETICS[this.reaction].reversible; }

  // ---------- controls ----------

  private chips<T extends string | number>(key: RowKey | null, label: Bi, items: { id: T; text: string | Node }[], pick: (id: T) => void): HTMLElement {
    const row = h('div', { class: 'rbox-chiprow' },
      h('div', { class: 'rbox-row-label' }, L(label)),
      h('div', { class: 'chip-row wrap', role: 'group', 'aria-label': L(label) },
        ...items.map((it) => h('button', { class: 'chip small', type: 'button', 'data-id': String(it.id), 'aria-pressed': 'false', onclick: () => { buzz('light'); pick(it.id); } }, it.text))));
    if (key) this.rows[key] = row;
    return row;
  }
  private press(row: HTMLElement | undefined, id: string | number) {
    row?.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String((c as HTMLElement).dataset.id === String(id))));
  }

  private buildControls(panels: ReactPanel[]) {
    const c = this.ctl;
    // motion and "start again", right under the picture
    this.speedRow = this.chips(null, { en: 'Motion', de: 'Bewegung' }, [
      { id: 0, text: L({ en: 'Pause', de: 'Pause' }) }, { id: 0.3, text: L({ en: 'Slow', de: 'Langsam' }) }, { id: 1, text: L({ en: 'Normal', de: 'Normal' }) }, { id: 4, text: L({ en: 'Fast', de: 'Schnell' }) },
    ], (f) => this.setSpeed(f));
    this.speedRow.classList.add('rbox-speed');
    this.speedRow.querySelector('.chip-row')!.classList.remove('wrap');
    this.speedRow.querySelector('.chip-row')!.append(h('button', { class: 'btn small quiet rbox-again', type: 'button', onclick: () => { buzz('medium'); this.restart(); } }, L({ en: 'Start again', de: 'Neu starten' })));
    this.el.append(this.speedRow);

    if (this.reactions.length > 1) {
      this.el.append(this.chips('reaction', { en: 'Reaction', de: 'Reaktion' }, this.reactions.map((id) => ({ id, text: this.equation(id) })), (id) => this.setReaction(id)));
    }
    if (c.temp) {
      this.tempOut = h('strong', { class: 'temp-out' });
      this.tempIn = h('input', { type: 'range', step: '5', 'aria-label': L({ en: 'Temperature in °C', de: 'Temperatur in °C' }) }) as HTMLInputElement;
      this.tempIn.addEventListener('input', () => this.setTemp(+this.tempIn!.value, true));
      this.tempIn.addEventListener('change', () => this.settle());
      this.rows.temp = h('div', { class: 'wb-equation heat rbox-slider' },
        h('label', { class: 'wb-eq-head' }, h('span', null, L({ en: 'Temperature', de: 'Temperatur' })), this.tempOut), this.tempIn);
      this.el.append(this.rows.temp);
    }
    if (c.amount) this.el.append(this.chips('amount', this.reaction === 'n2o4' ? { en: 'Filling (counted as NO₂)', de: 'Füllmenge (als NO₂ gezählt)' } : { en: 'Particles of each reactant', de: 'Teilchen je Edukt' }, AMOUNTS.map((n) => ({ id: n, text: String(n) })), (n) => this.setAmount(n)));
    if (c.startSide) {
      this.el.append(this.chips('side', { en: 'What is in the box at the start', de: 'Was am Anfang in der Box ist' }, [
        { id: 'reactants', text: h('span', null, L({ en: 'start with ', de: 'Start mit ' }), chem('NO2')) },
        { id: 'products', text: h('span', null, L({ en: 'start with ', de: 'Start mit ' }), chem('N2O4')) },
      ], (s: Side) => this.setStartSide(s)));
    }
    if (c.barrier) {
      this.barHead = h('span');
      this.barIn = h('input', { type: 'range', min: '0', max: '100', step: '1', 'aria-label': L({ en: 'Barrier in kJ/mol (what-if)', de: 'Gedachte Barriere in kJ/mol' }) }) as HTMLInputElement;
      this.barIn.addEventListener('input', () => this.setBarrier(+this.barIn!.value, true));
      this.barIn.addEventListener('change', () => this.settle());
      this.barReset = h('button', { class: 'btn small quiet', type: 'button', onclick: () => { buzz('light'); this.setBarrier(null); } }, L({ en: 'Real value', de: 'Echter Wert' })) as HTMLButtonElement;
      this.barNote = h('div', { class: 'rbox-note' });
      this.rows.barrier = h('div', { class: 'wb-equation rbox-slider rbox-whatif' },
        h('label', { class: 'wb-eq-head' }, this.barHead, this.barReset), this.barIn, this.barNote);
      this.el.append(this.rows.barrier);
    }
    if (c.catalyst) {
      this.rows.catalyst = h('div', { class: 'rbox-slot' });
      this.el.append(this.rows.catalyst);
    }
    if (c.volume) {
      this.el.append(this.chips('volume', { en: 'Volume', de: 'Volumen' }, [
        { id: 1, text: L({ en: 'full box', de: 'ganze Box' }) }, { id: 0.5, text: L({ en: 'half the volume', de: 'halbes Volumen' }) },
      ], (f) => this.setVolume(f)));
    }
    if (c.add) {
      this.addBtn = h('button', { class: 'btn small rbox-add', type: 'button', onclick: () => { buzz('medium'); this.add(10); } }, '+10 ', chem('NO2')) as HTMLButtonElement;
      this.rows.add = h('div', { class: 'rbox-chiprow' }, h('div', { class: 'rbox-row-label' }, L({ en: 'Put in more', de: 'Mehr dazugeben' })), h('div', null, this.addBtn));
      this.el.append(this.rows.add);
    }
    if (panels.length >= 1) {   // also for a single panel: a unit may start with it closed
      this.tabs = this.chips(null, { en: 'Show underneath', de: 'Darunter anzeigen' }, panels.map((p) => ({ id: p, text: L(PANEL_NAME[p]) })), (p) => this.setPanel(p));
      this.el.append(this.tabs);
    }
  }

  /** The catalyst chips depend on the reaction. */
  private buildCatalystRow() {
    const slot = this.rows.catalyst;
    if (!slot) return;
    const cats = this.reaction === 'h2o2' ? KINETICS.h2o2.catalysts.map((c) => ({ id: c.id, text: L(c.name) }))
      : this.reaction === 'n2o4' ? [{ id: MODEL_CATALYST, text: L({ en: 'model catalyst', de: 'Modell-Katalysator' }) }] : [];
    slot.hidden = !cats.length;
    if (!cats.length) { slot.replaceChildren(); return; }
    const row = this.chips(null, { en: 'Catalyst', de: 'Katalysator' }, [{ id: '', text: L({ en: 'none', de: 'keiner' }) }, ...cats], (id: string) => this.setCatalyst(id || null));
    slot.replaceChildren(row);
  }

  private equation(id: ReactId): HTMLElement {
    const span = h('span', { class: 'rbox-eq' });
    KINETICS[id].equation.split(' ').forEach((tok, i) => { if (i) span.append(' '); span.append(/[A-Z]/.test(tok) ? chem(tok) : tok); });
    return span;
  }

  // ---------- actions (each also answers a control) ----------

  setSpeed(f: number, quiet = false) {
    this.speed = f;
    this.stage.setSpeed(f);
    this.press(this.speedRow, f);
    if (!quiet) this.emit('speed', f);
  }

  /** Fill the box anew with the current settings. */
  restart() {
    if (this.speed === 0) this.setSpeed(1, true);
    this.restartBox();
    this.emit('restart');
  }

  setReaction(id: ReactId, quiet = false) {
    if (!KINETICS[id]) return;
    const changed = id !== this.reaction;
    this.reaction = id;
    if (changed) { this.catalyst = null; this.barrier = null; this.side = 'reactants'; this.volume = 1; this.ghost = null; this.amount = this.rows.amount ? this.amount : defaultAmount(id); }
    const [lo, hi] = TEMP_RANGE[id];
    this.temp = Math.max(lo, Math.min(hi, this.temp));
    this.restartBox();
    if (!quiet) this.emit('reaction', id);
  }

  /** live: while the slider is being dragged (the speeds follow at once; an irreversible reaction starts anew on release) */
  setTemp(celsius: number, live = false, quiet = false) {
    const [lo, hi] = TEMP_RANGE[this.reaction];
    const t = Math.max(lo, Math.min(hi, Math.round(celsius)));
    if (t !== this.temp) {
      this.keepGhost();
      this.mark(deg(t));
      this.temp = t;
      this.stage.setTemp(t);
    }
    if (!live) this.settle();
    this.refresh();
    if (!quiet) this.emit('temp', t);
  }

  setAmount(n: number, quiet = false) {
    this.amount = Math.max(2, Math.min(40, Math.round(n)));
    this.restartBox();
    if (!quiet) this.emit('amount', this.amount);
  }

  /** What-if barrier in kJ/mol; null: back to the reaction's own. */
  setBarrier(kJmol: number | null, live = false, quiet = false) {
    if (this.reversible) return;
    const b = kJmol === null ? null : Math.max(0, Math.min(100, Math.round(kJmol)));
    if (b !== this.barrier) {
      this.keepGhost();
      this.barrier = b;
      this.stage.setBarrier(b);
    }
    if (!live) this.settle();
    this.refresh();
    if (!quiet) this.emit('barrier', realBarrier(this.setup()));
  }

  setCatalyst(id: string | null, quiet = false) {
    const ok = this.reaction === 'h2o2' ? KINETICS.h2o2.catalysts.some((c) => c.id === id) : this.reaction === 'n2o4' && !!id;
    const c = ok ? (this.reaction === 'n2o4' ? MODEL_CATALYST : id) : null;
    if (c !== this.catalyst) {
      this.keepGhost();
      this.mark(c ? L({ en: 'catalyst', de: 'Katalysator' }) : L({ en: 'no catalyst', de: 'ohne Kat.' }));
      this.catalyst = c;
      // a real catalyst replaces a what-if barrier
      if (c && this.barrier !== null) { this.barrier = null; this.stage.setBarrier(null); }
      this.stage.setCatalyst(c);
    }
    this.settle();
    this.refresh();
    if (!quiet) this.emit('catalyst', this.catalyst);
  }

  setVolume(f: number, quiet = false) {
    const v = f <= 0.75 ? 0.5 : 1;
    if (v !== this.volume) {
      this.mark(v === 1 ? L({ en: 'full box', de: 'ganze Box' }) : L({ en: 'half volume', de: 'halbes Vol.' }));
      this.volume = v;
      this.stage.setVolume(v);
    }
    this.settle();
    this.refresh();
    if (!quiet) this.emit('volume', v);
  }

  /** n2o4: put in n more NO₂ while the box runs. */
  add(n: number) {
    if (this.reaction !== 'n2o4') return;
    const k = this.stage.addNO2(n);
    if (!k) return;
    this.mark(`+${k} NO₂`);
    this.setStatus('');
    this.refresh();
    this.emit('added', k);
  }

  setStartSide(s: Side, quiet = false) {
    if (this.reaction !== 'n2o4') return;
    this.side = s === 'products' ? 'products' : 'reactants';
    this.restartBox();
    if (!quiet) this.emit('startSide', this.side);
  }

  setPanel(p: ReactPanel | null, quiet = false) {
    this.panel = p;
    this.refresh();
    if (p && !quiet) this.emit('panel', p);
  }

  /** Show what a reveal or worked example asks for. */
  show(s: Extract<Show, { engine: 'react' }>) {
    this.reaction = KINETICS[s.reaction] ? s.reaction : this.reaction;
    const [lo, hi] = TEMP_RANGE[this.reaction];
    this.temp = Math.max(lo, Math.min(hi, Math.round(s.temp ?? 25)));
    this.amount = Math.max(2, Math.min(40, Math.round(s.amount ?? defaultAmount(this.reaction))));
    this.side = this.reaction === 'n2o4' && s.start === 'products' ? 'products' : 'reactants';
    this.barrier = this.reversible || s.barrier === undefined || s.barrier === null ? null : Math.max(0, Math.min(100, s.barrier));
    const cat = s.catalyst ?? null;
    this.catalyst = this.reaction === 'h2o2' ? (KINETICS.h2o2.catalysts.some((c) => c.id === cat) ? cat : null) : this.reaction === 'n2o4' && cat ? MODEL_CATALYST : null;
    this.volume = s.volume === 0.5 ? 0.5 : 1;
    if (s.panel) this.panel = s.panel; else if (this.compact) this.panel = null;
    this.ghost = null;
    this.setSpeed(s.run === false ? 0 : this.speed || 1, true);
    this.restartBox();
  }

  // ---------- internals ----------

  /** After a change of conditions: an irreversible reaction starts anew, so every run is a clean comparison. */
  private settle() {
    if (!this.reversible) this.restartBox();
    else this.setStatus('');
  }

  private restartBox() {
    this.marks = [];
    this.statusText = '';
    this.stage.flashText = this.reaction === 'no-o3' ? { forward: '→ NO₂ + O₂', reverse: '' }
      : this.reaction === 'h2o2' ? { forward: '→ 2 H₂O + O₂', reverse: '' } : { forward: '→ N₂O₄', reverse: '→ 2 NO₂' };
    this.stage.start(this.setup());
    this.buildCatalystRow();
    this.buildLegend();
    this.buildHud();
    this.refresh();
  }

  private keepGhost() {
    const now = performance.now();
    // one drag of a slider is one change: the ghost keeps the conditions from before it began
    if (now - this.lastCondChange > 1200) this.ghost = { temp: this.temp, ea: realBarrier(this.setup()) };
    this.lastCondChange = now;
  }

  private mark(text: string) {
    if (!this.reversible || this.stage.sim.time < 0.5) return;
    const last = this.marks[this.marks.length - 1];
    if (last && this.stage.sim.time - last.t < 1.5) last.text = text; else this.marks.push({ t: this.stage.sim.time, text });
    if (this.marks.length > 8) this.marks.shift();
  }

  private setStatus(text: string) {
    this.statusText = text;
    this.status.textContent = text;
    this.status.hidden = !text;
  }

  private kindsShown(): KindDef[] { return KINDS[this.reaction].filter((k) => !k.catalyst); }

  private buildHud() {
    const k = KINDS[this.reaction];
    this.hudLeft.replaceChildren(h('div', { class: 'rbox-eqline' }, this.equation(this.reaction)), h('div', { class: 'rbox-sub2' }, this.timeOut));
    const pair = this.reaction === 'no-o3' ? `${chemText(k[0].formula)} + ${chemText(k[1].formula)}` : `${chemText(k[0].formula)} + ${chemText(k[0].formula)}`;
    const rows: [string, string][] = this.reaction === 'n2o4'
      ? [[L({ en: 'joined:', de: 'verbunden:' }), ''], [L({ en: 'fallen apart:', de: 'zerfallen:' }), '']]
      : [[L({ en: `collisions ${pair}:`, de: `Stöße ${pair}:` }), ''], [L({ en: 'successful:', de: 'davon wirksam:' }), 'ok']];
    this.readNums = rows.map(() => h('b', null, '0'));
    this.hudRight.replaceChildren(...rows.map((r, i) => h('span', { class: r[1] }, r[0], ' ', this.readNums[i])));
  }

  private buildLegend() {
    const kinds = KINDS[this.reaction];
    this.countOut = kinds.map(() => null);
    const card = (kd: KindDef, idx: number) => {
      const out = h('b', { class: 'rbox-n' }, '0');
      this.countOut[idx] = out;
      const mol = h('span', { class: 'rbox-mol' }); mol.innerHTML = molIcon(kd.formula);
      return h('div', { class: 'rbox-sub' },
        h('i', { class: 'rbox-dot' + (kd.double ? ' double' : ''), style: `--c:${hex(kd.color)}` }),
        h('span', { class: 'rbox-f' }, chem(kd.formula)), out,
        h('span', { class: 'rbox-name' }, mol, h('span', null, L(kd.name))));
    };
    const reactants = this.reaction === 'no-o3' ? [0, 1] : [0];
    const products = this.reaction === 'no-o3' ? [2, 3] : this.reaction === 'h2o2' ? [1, 2] : [1];
    const col = (title: Bi, ids: number[]) => h('div', { class: 'rbox-col' }, h('div', { class: 'rbox-col-h' }, L(title)), ...ids.map((i) => card(kinds[i], i)));
    const parts: (HTMLElement | null)[] = [h('div', { class: 'rbox-cols' },
      col({ en: 'Reactants', de: 'Edukte' }, reactants),
      h('div', { class: 'rbox-arrow', 'aria-hidden': 'true' }, this.reversible ? '⇌' : '→'),
      col({ en: 'Products', de: 'Produkte' }, products))];
    const cat = this.reaction === 'h2o2' ? KINETICS.h2o2.catalysts.find((c) => c.id === this.catalyst) : undefined;
    if (cat) {
      parts.push(h('div', { class: 'rbox-catline' },
        h('i', { class: 'rbox-dot', style: `--c:${hex(CATALYST_LOOK[cat.id].color)}` }),
        h('span', null, h('b', null, L(CAT_TAG[cat.id])), ': ', L({ en: `${L(cat.name)}, the catalyst. It is not used up.`, de: `${L(cat.name)}, der Katalysator. Er wird nicht verbraucht.` }))));
    } else if (this.reaction === 'n2o4' && this.catalyst) {
      parts.push(h('div', { class: 'rbox-catline' }, L({ en: `Model catalyst on: joining and falling apart both run ${TUNE.catalyst} times as fast.`, de: `Modell-Katalysator an: Verbinden und Zerfallen laufen beide ${TUNE.catalyst}-mal so schnell.` })));
    }
    // how to read the picture
    const pairName = this.reaction === 'n2o4' ? L({ en: 'two NO₂ only bounced', de: 'zwei NO₂ prallen nur ab' }) : L({ en: 'collision, only a bounce', de: 'Stoß, nur abgeprallt' });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    parts.push(h('div', { class: 'rbox-key' },
      reduced ? null : h('span', null, h('i', { class: 'rbox-ring' }), pairName),
      h('span', null, h('i', { class: 'rbox-flash' }), L({ en: 'bright flash: a reaction; new particles stay pale for a moment', de: 'heller Blitz: eine Reaktion; neue Teilchen sind kurz blass' }))));
    let note = L({ en: 'Model: the particles in this box stand for some 10²² molecules.', de: 'Modell: Die Teilchen in dieser Box stehen für etwa 10²² Moleküle.' });
    if (this.reaction === 'h2o2') note += ' ' + L({ en: 'The box’s barrier is scaled down so that you can see reactions; the panels give the real numbers.', de: 'Die Barriere in der Box ist verkleinert, damit du Reaktionen siehst; die Diagramme zeigen die echten Zahlen.' });
    if (this.reaction === 'n2o4') note += ' ' + L({ en: 'Background: the browner, the more NO₂ per volume.', de: 'Hintergrund: je brauner, desto mehr NO₂ pro Volumen.' });
    parts.push(h('div', { class: 'rbox-modelnote' }, note));
    this.legend.replaceChildren(...parts.filter((p): p is HTMLElement => !!p));
  }

  private onFrame() {
    const sim = this.stage.sim;
    for (let k = 0; k < this.countOut.length; k++) { const o = this.countOut[k]; if (o) { const v = String(sim.counts[k]); if (o.textContent !== v) o.textContent = v; } }
    const nums = this.reaction === 'n2o4' ? [sim.forward, sim.reverse] : [sim.collisions, sim.successful];
    nums.forEach((v, i) => { const o = this.readNums[i]; if (o && o.textContent !== String(v)) o.textContent = String(v); });
    const tt = `${deg(this.temp)} · ${L({ en: 'time', de: 'Zeit' })} ${secs(Math.floor(sim.time))}`;
    if (this.timeOut.textContent !== tt) this.timeOut.textContent = tt;
    if (this.panel === 'counts' && ++this.frame % 3 === 0) this.drawCounts();
  }

  private refresh() {
    const rx = this.reaction, kin = KINETICS[rx];
    // controls follow the state
    this.press(this.speedRow, this.speed);
    this.press(this.rows.reaction, rx);
    this.press(this.rows.amount, this.amount);
    this.press(this.rows.side, this.side);
    this.press(this.rows.volume, this.volume);
    this.press(this.rows.catalyst, this.catalyst ?? '');
    this.press(this.tabs, this.panel ?? '');
    if (this.rows.side) this.rows.side.hidden = rx !== 'n2o4';
    if (this.rows.add) this.rows.add.hidden = rx !== 'n2o4';
    if (this.rows.barrier) this.rows.barrier.hidden = kin.reversible;
    if (this.addBtn) { const s = this.stage.sim; this.addBtn.disabled = s.counts[0] + 2 * s.counts[1] > 80; }
    if (this.tempIn) {
      const [lo, hi] = TEMP_RANGE[rx];
      this.tempIn.min = String(lo); this.tempIn.max = String(hi); this.tempIn.value = String(this.temp);
      this.tempOut!.textContent = deg(this.temp);
    }
    if (this.barIn) {
      const real = realBarrier({ reaction: rx, barrier: null, catalyst: this.catalyst });
      this.barIn.value = String(this.barrier ?? Math.round(real));
      this.barHead!.textContent = this.barrier === null
        ? L({ en: `Barrier: ${kJ(real)} (the real value)`, de: `Barriere: ${kJ(real)} (der echte Wert)` })
        : L({ en: `Trying a barrier: ${kJ(this.barrier)} (model)`, de: `Barriere ausprobieren: ${kJ(this.barrier)} (Modell)` });
      this.barReset!.hidden = this.barrier === null;
      const over = this.barrier !== null && this.barrier > BARRIER_CLAMP;
      this.barNote!.textContent = this.barrier === null
        ? L({ en: 'Move the slider to try a different barrier.', de: 'Zieh den Regler, um eine andere Barriere auszuprobieren.' })
        : rx === 'h2o2' ? L({ en: 'The panels use your value; the box scales it down like the real one.', de: 'Die Diagramme nehmen deinen Wert; die Box verkleinert ihn wie den echten.' })
        : over ? L({ en: `The box uses at most ${BARRIER_CLAMP} kJ/mol (beyond that nothing would happen for hours); the panels use your value.`, de: `Die Box rechnet höchstens mit ${BARRIER_CLAMP} kJ/mol (darüber passiert stundenlang nichts); die Diagramme nehmen deinen Wert.` })
        : L({ en: 'The box and the panels now use your value.', de: 'Box und Diagramme rechnen jetzt mit deinem Wert.' });
    }
    this.status.textContent = this.statusText;
    this.status.hidden = !this.statusText;
    const eq = chemText(kin.equation.replace(/ /g, ' ')).replace(/ /g, ' ');
    this.stage.setLabel(`${L({ en: 'Reaction Box', de: 'Reaktionsbox' })}: ${eq}, ${deg(this.temp)}`);
    this.drawPanel();
  }

  // ---------- panels ----------

  private drawPanel() {
    const p = this.panel;
    this.panelBox.hidden = !p;
    if (!p) return;
    this.panelBox.dataset.panel = p;
    if (p === 'counts') this.drawCounts();
    else if (p === 'energies') this.drawEnergies();
    else this.drawProfile();
  }

  private setPic(svgBody: string, w: number, hgt: number, label: string, read: (string | Node)[] | null, cap: string) {
    this.panelPic.hidden = !svgBody;
    this.panelPic.innerHTML = !svgBody ? '' : `<svg viewBox="0 0 ${w} ${hgt}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg" font-family="inherit">${svgBody}</svg>`;
    if (read) this.panelRead.replaceChildren(...read);
    this.panelRead.hidden = !read;
    if (this.panelCap.textContent !== cap) this.panelCap.textContent = cap;
  }

  /** Amounts against time since the last start. */
  private drawCounts() {
    const sim = this.stage.sim, hist = sim.history, kinds = this.kindsShown();
    const W = 340, H = 156, x0 = 30, x1 = 286, y0 = 126, y1 = 12;
    const tMax = Math.max(20, Math.ceil((sim.time + 0.5) / 10) * 10);
    let top = 10;
    for (const row of hist) for (let k = 1; k < row.length; k++) if (row[k] > top) top = row[k];
    const yMax = Math.ceil(top / 10) * 10;
    const X = (t: number) => x0 + ((x1 - x0) * t) / tMax, Y = (v: number) => y0 - ((y0 - y1) * v) / yMax;
    let b = '';
    for (const v of [0, yMax / 2, yMax]) b += `<line x1="${x0}" y1="${f1(Y(v))}" x2="${x1}" y2="${f1(Y(v))}" stroke="#2e3a69" stroke-width="1"/><text x="${x0 - 5}" y="${f1(Y(v) + 3.5)}" font-size="10.5" text-anchor="end" fill="#9aa3bf">${v}</text>`;
    for (const t of [0, tMax / 2, tMax]) b += `<text x="${f1(X(t))}" y="${y0 + 13}" font-size="10.5" text-anchor="middle" fill="#9aa3bf">${t} s</text>`;
    b += `<text x="${(x0 + x1) / 2 + 40}" y="${H - 3}" font-size="10.5" text-anchor="middle" fill="#9aa3bf">${L({ en: 'time since the start', de: 'Zeit seit dem Start' })}</text>`;
    this.marks.forEach((m, i) => {
      // what was changed while the box ran; the names step down so that neighbours do not overlap
      const x = X(m.t), end = x > x1 - 60;
      b += `<line x1="${f1(x)}" y1="${y1}" x2="${f1(x)}" y2="${y0}" stroke="#ffc15e" stroke-width="1" stroke-dasharray="3 3"/>`;
      if (i < this.marks.length - 3) return;   // older changes keep their line only: more names would overlap
      b += `<text x="${f1(end ? x - 3 : x + 3)}" y="${y1 + 9 + 10 * (i % 3)}" font-size="9.5" fill="#ffc15e" text-anchor="${end ? 'end' : 'start'}">${esc(m.text)}</text>`;
    });
    const ends: { y: number; text: string; color: string }[] = [];
    kinds.forEach((kd, k) => {
      const col = hex(kd.color);
      let d = '';
      for (let r = 0; r < hist.length; r++) { const x = f1(X(hist[r][0])), y = f1(Y(hist[r][k + 1])); d += r ? `H${x}V${y}` : `M${x},${y}`; }
      d += `H${f1(X(sim.time))}`;
      if (this.reversible) {
        // single counts jump by two with every reaction: the thick line is the average over 6 s
        b += `<path d="${d}" fill="none" stroke="${col}" stroke-width="1" opacity="0.45"/>`;
        // (3 s to either side; near both ends the window shrinks, so the line neither lags nor runs ahead)
        let s = '', lo = 0, hi = 0, sum = hist.length ? hist[0][k + 1] : 0;
        const tEnd = hist.length ? hist[hist.length - 1][0] : 0;
        for (let r = 0; r < hist.length; r++) {
          const t = hist[r][0], half = Math.min(3, t - hist[0][0], tEnd - t);
          while (hi + 1 < hist.length && hist[hi + 1][0] <= t + half) sum += hist[++hi][k + 1];
          while (hist[lo][0] < t - half) sum -= hist[lo++][k + 1];
          s += `${r ? 'L' : 'M'}${f1(X(t))},${f1(Y(sum / (hi - lo + 1)))}`;
        }
        b += `<path d="${s}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round"/>`;
      } else b += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round"${k % 2 && this.reaction === 'no-o3' ? ' stroke-dasharray="5 5"' : ''}/>`;   // partners with equal counts lie on top of each other: the second is dashed
      ends.push({ y: Y(sim.counts[KINDS[this.reaction].indexOf(kd)]), text: chemText(kd.formula), color: col });
    });
    // names at the right end, kept apart
    ends.sort((a, c) => a.y - c.y);
    for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 12) ends[i].y = ends[i - 1].y + 12;
    if (ends.length && ends[0].y < y1 + 4) { const up = y1 + 4 - ends[0].y; for (const e of ends) e.y += up; }
    for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 12) ends[i].y = ends[i - 1].y + 12;
    const overflow = ends.length ? Math.max(0, ends[ends.length - 1].y - (y0 + 2)) : 0;
    for (const e of ends) b += `<text x="${x1 + 6}" y="${f1(e.y - overflow + 3.5)}" font-size="11.5" font-weight="700" fill="${e.color}">${e.text}</text>`;
    const cap = this.reversible
      ? L({ en: 'How many particles of each substance are in the box, from the start until now. Thick line: the average over 6 s.', de: 'Wie viele Teilchen jedes Stoffs in der Box sind, vom Start bis jetzt. Dicke Linie: der Mittelwert über 6 s.' })
      : L({ en: 'How many particles of each substance are in the box, from the start until now.', de: 'Wie viele Teilchen jedes Stoffs in der Box sind, vom Start bis jetzt.' });
    this.setPic(b, W, H, L({ en: 'Amounts over time', de: 'Mengen im Zeitverlauf' }), null, cap);
  }

  /** The spread of collision energies, the barrier as a line, the share beyond it shaded. */
  private drawEnergies() {
    const W = 340, H = 214, x0 = 16, x1 = 326, y0 = 112, y1 = 16;
    const now: Cond = { temp: this.temp, ea: realBarrier(this.setup()) };
    const g = this.ghost && (this.ghost.temp !== now.temp || this.ghost.ea !== now.ea) ? this.ghost : null;
    if (this.reversible) {
      const txt = L({ en: 'Two NO₂ need no extra energy to join: there is no barrier in this direction.', de: 'Zwei NO₂ brauchen keine zusätzliche Energie, um sich zu verbinden: In dieser Richtung gibt es keine Barriere.' });
      this.setPic('', W, H, txt, [txt],
        L({ en: `In the box one collision in ${Math.round(1 / TUNE.join)} joins the two (model). Falling apart needs about ${TUNE.eaSplit} kJ/mol: see the energy profile.`, de: `In der Box verbindet jeder ${Math.round(1 / TUNE.join)}. Stoß die beiden (Modell). Für den Zerfall braucht es etwa ${TUNE.eaSplit} kJ/mol: siehe Energieprofil.` }));
      return;
    }
    const eMax = Math.max(30, Math.ceil((1.2 * Math.max(now.ea, g?.ea ?? 0)) / 10) * 10);
    const rt = (c: Cond) => (R * kelvin(c.temp)) / 1000;   // kJ/mol
    // the textbook sketch of the spread: a hump near the left edge and a long tail (√E · e^(−E/RT))
    const dens = (e: number, c: Cond) => Math.sqrt(e / rt(c)) * Math.exp(-e / rt(c)) / rt(c);
    const peak = Math.max(dens(rt(now) / 2, now), g ? dens(rt(g) / 2, g) : 0) * 1.05;
    const X = (e: number) => x0 + ((x1 - x0) * e) / eMax, Y = (v: number) => y0 - ((y0 - y1) * v) / peak;
    const curve = (c: Cond, from = 0) => {
      let d = '';
      const n = 160;
      for (let i = 0; i <= n; i++) { const e = from + (eMax - from) * (from ? i / n : (i / n) ** 2); d += `${i ? 'L' : 'M'}${f1(X(e))},${f1(Y(dens(e, c)))}`; }
      return d;
    };
    let b = `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="#9aa3bf" stroke-width="1.2"/>`;
    const tick = eMax > 60 ? 20 : 10;
    for (let e = 0; e <= eMax; e += tick) b += `<line x1="${f1(X(e))}" y1="${y0}" x2="${f1(X(e))}" y2="${y0 + 4}" stroke="#9aa3bf"/><text x="${f1(X(e))}" y="${y0 + 15}" font-size="10.5" text-anchor="middle" fill="#9aa3bf">${e}</text>`;
    b += `<text x="${(x0 + x1) / 2}" y="${y0 + 30}" font-size="10.5" text-anchor="middle" fill="#9aa3bf">${L({ en: 'energy of a collision in kJ/mol: gentle on the left, hard on the right', de: 'Energie eines Stoßes in kJ/mol: links sanft, rechts heftig' })}</text>`;
    if (g) {
      b += `<path d="${curve(g)}" fill="none" stroke="#9aa3bf" stroke-width="1.6" stroke-dasharray="4 4"/>`;
      if (g.ea !== now.ea) b += `<line x1="${f1(X(g.ea))}" y1="${y1 + 14}" x2="${f1(X(g.ea))}" y2="${y0}" stroke="#9aa3bf" stroke-width="1.4" stroke-dasharray="4 4"/>`;
    }
    const ea = Math.min(now.ea, eMax);
    b += `<path d="${curve(now, ea)}L${x1},${y0}L${f1(X(ea))},${y0}Z" fill="#ffc15e" opacity="0.8"/>`;
    b += `<path d="${curve(now)}" fill="none" stroke="#ece6d6" stroke-width="2.4"/>`;
    b += `<line x1="${f1(X(ea))}" y1="${y1}" x2="${f1(X(ea))}" y2="${y0}" stroke="#ffc15e" stroke-width="2.2"/>`;
    const right = X(ea) > x1 - 120;
    const lab = `${L({ en: 'barrier', de: 'Barriere' })} ${kJ(now.ea)}`;
    b += `<text x="${f1(X(ea) + (right ? -6 : 6))}" y="${y1 + 9}" font-size="11.5" font-weight="700" text-anchor="${right ? 'end' : 'start'}" fill="#ffc15e">${lab}</text>`;
    b += `<text x="${f1(X(ea) + (right ? -6 : 6))}" y="${y1 + 23}" font-size="10.5" text-anchor="${right ? 'end' : 'start'}" fill="#ffc15e">${L({ en: 'enough energy', de: 'genug Energie' })} →</text>`;
    // the share on a scale of powers of ten: the shaded area itself is usually too thin to see
    {
      const ys = 186, lo = -18, SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
      const P = (fr: number) => x0 + 4 + ((x1 - x0 - 12) * Math.max(lo, Math.min(0, Math.log10(fr)))) / lo;   // 1 on the left, rarer to the right, like the curve above
      b += `<text x="${x0}" y="${ys - 22}" font-size="10.5" fill="#9aa3bf">${L({ en: 'collisions with enough energy: 1 in …', de: 'Stöße mit genug Energie: 1 von …' })}</text>`;
      b += `<line x1="${f1(P(10 ** lo))}" y1="${ys}" x2="${f1(P(1))}" y2="${ys}" stroke="#9aa3bf" stroke-width="1.2"/>`;
      for (let k = 0; k >= lo; k -= 3) {
        const lab = k === 0 ? '1' : k === -3 ? L({ en: '1000', de: '1000' }) : `10${String(-k).split('').map((c) => SUP[+c]).join('')}`;
        b += `<line x1="${f1(P(10 ** k))}" y1="${ys - 4}" x2="${f1(P(10 ** k))}" y2="${ys + 4}" stroke="#9aa3bf"/><text x="${f1(P(10 ** k))}" y="${ys + 16}" font-size="10" text-anchor="middle" fill="#9aa3bf">${lab}</text>`;
      }
      b += `<text x="${x1}" y="${ys - 22}" font-size="10" text-anchor="end" fill="#9aa3bf">${L({ en: '1000 times rarer per step →', de: 'je Schritt 1000-mal seltener →' })}</text>`;
      const dot = (c: Cond, fill: string, stroke: string) => `<circle cx="${f1(P(fraction(c.ea, kelvin(c.temp))))}" cy="${ys}" r="5.5" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;
      if (g) b += dot(g, '#141b3c', '#9aa3bf') + `<text x="${f1(P(fraction(g.ea, kelvin(g.temp))))}" y="${ys - 9}" font-size="9.5" text-anchor="middle" fill="#9aa3bf">${L({ en: 'before', de: 'vorher' })}</text>`;
      b += dot(now, '#ffc15e', '#ffc15e');
    }
    const sh = shareText(fraction(now.ea, kelvin(now.temp)));
    const read: (string | Node)[] = [h('div', { class: 'rbox-share' }, h('b', null, sh.big), ' ', L(sh.rest), h('span', { class: 'muted' }, ` (${deg(now.temp)})`))];
    if (g) {
      const gs = shareText(fraction(g.ea, kelvin(g.temp)));
      read.push(h('div', { class: 'rbox-before' }, h('i', { class: 'rbox-dash' }), L({ en: `before: ${gs.big} at ${deg(g.temp)}, barrier ${kJ(g.ea)}`, de: `vorher: ${gs.big} bei ${deg(g.temp)}, Barriere ${kJ(g.ea)}` })));
    }
    this.setPic(b, W, H, L({ en: 'Spread of collision energies', de: 'Verteilung der Stoßenergien' }), read,
      L({ en: 'Most collisions are gentle, a few are hard. Only the collisions to the right of the line (shaded) can react. That area is often too thin to see, so the dot on the scale below shows the share. The curve is a sketch; the number is calculated.', de: 'Die meisten Stöße sind sanft, wenige heftig. Nur die Stöße rechts von der Linie (eingefärbte Fläche) können zur Reaktion führen. Diese Fläche ist oft zu schmal, um sie zu sehen; deshalb zeigt der Punkt auf der Skala darunter den Anteil. Die Kurve ist eine Skizze, die Zahl ist berechnet.' }));
  }

  /** Energy against the progress of the reaction: reactants, the hump, products. */
  private drawProfile() {
    const kin = KINETICS[this.reaction];
    const W = 340, H = 176, yTop = 46, yBot = 144;
    const base = kin.ea, active = realBarrier(this.setup());
    const two = !this.reversible && active !== base;
    const eHi = Math.max(base, active, 8), eLo = Math.min(kin.dH, 0);
    const Y = (e: number) => yTop + ((yBot - yTop) * (eHi - e)) / (eHi - eLo);
    const yR = Y(0), yP = Y(kin.dH);
    // a hump that would be lower than 14 px is drawn taller than to scale, and the panel says so
    let stretched = false;
    const yH = (ea: number) => { const y = Y(ea); if (ea > 0 && y > yR - 14) { stretched = true; return yR - 14 - Math.min(8, ea / 4); } return y; };
    const path = (ea: number) => ea > 0
      ? `M20,${f1(yR)}H142C172,${f1(yR)} 176,${f1(yH(ea))} 200,${f1(yH(ea))}C224,${f1(yH(ea))} 232,${f1(yP)} 262,${f1(yP)}H322`
      : `M20,${f1(yR)}H170C215,${f1(yR)} 220,${f1(yP)} 262,${f1(yP)}H322`;
    const names = kin.equation.split(/ [→⇌] /).map(eqText);
    // the reactants' level carried across, and the products' level carried back to the ΔH arrow
    let b = `<line x1="142" y1="${f1(yR)}" x2="322" y2="${f1(yR)}" stroke="#9aa3bf" stroke-width="1" stroke-dasharray="2 4"/>`
      + `<line x1="52" y1="${f1(yP)}" x2="262" y2="${f1(yP)}" stroke="#9aa3bf" stroke-width="1" stroke-dasharray="2 4"/>`;
    if (two) b += `<path d="${path(base)}" fill="none" stroke="#9aa3bf" stroke-width="1.8"/>`;
    b += `<path d="${path(active)}" fill="none" stroke="${two ? '#ffc15e' : '#ece6d6'}" stroke-width="2.6"${two && this.barrier !== null ? ' stroke-dasharray="6 4"' : ''}/>`;
    b += `<text x="22" y="${f1(yR - 7)}" font-size="12" font-weight="700" fill="#ece6d6">${names[0]}</text>`;
    b += `<text x="22" y="${f1(yR - 21)}" font-size="10.5" fill="#9aa3bf">${L({ en: 'reactants', de: 'Edukte' })}</text>`;
    b += `<text x="320" y="${f1(yP - 7)}" font-size="12" font-weight="700" text-anchor="end" fill="#ece6d6">${names[1]}</text>`;
    b += `<text x="320" y="${f1(yP + 13)}" font-size="10.5" text-anchor="end" fill="#9aa3bf">${L({ en: 'products', de: 'Produkte' })}</text>`;
    // ΔH: an arrow from the reactants' level down to the products'
    b += `<line x1="62" y1="${f1(yR + 3)}" x2="62" y2="${f1(yP - 6)}" stroke="#ece6d6" stroke-width="1.4"/><path d="M58,${f1(yP - 9)}L62,${f1(yP - 1.5)}L66,${f1(yP - 9)}Z" fill="#ece6d6"/>`;
    b += `<text x="70" y="${f1((yR + yP) / 2 + 4)}" font-size="11.5" fill="#ece6d6">ΔH ${kJ(kin.dH)}</text>`;
    const read: (string | Node)[] = [];
    let cap: string;
    if (this.reversible) {
      b += `<line x1="296" y1="${f1(yP - 24)}" x2="296" y2="${f1(yR + 7)}" stroke="#ffc15e" stroke-width="1.4"/><path d="M292,${f1(yR + 10)}L296,${f1(yR + 2.5)}L300,${f1(yR + 10)}Z" fill="#ffc15e"/>`;
      read.push(h('div', null, L({ en: `Joining: no barrier. Falling apart again: about ${TUNE.eaSplit} kJ/mol uphill (orange arrow).`, de: `Verbinden: keine Barriere. Wieder zerfallen: etwa ${TUNE.eaSplit} kJ/mol bergauf (oranger Pfeil).` })));
      if (this.catalyst) read.push(h('div', { class: 'rbox-before' }, L({ en: 'The model catalyst makes both directions faster; the two levels stay where they are.', de: 'Der Modell-Katalysator macht beide Richtungen schneller; die beiden Niveaus bleiben, wo sie sind.' })));
      cap = L({ en: 'Energy on the way from two NO₂ to one N₂O₄: downhill by ΔH. The way back leads uphill by the same amount.', de: 'Energie auf dem Weg von zwei NO₂ zu einem N₂O₄: um ΔH bergab. Der Rückweg führt um denselben Betrag bergauf.' });
    } else {
      const lab = (y: number, text: string, color: string) => `<text x="200" y="${f1(y)}" font-size="11" font-weight="700" text-anchor="middle" fill="${color}">${esc(text)}</text>`;
      const peak = yH(Math.max(base, active));
      if (two) {
        const cat = kin.catalysts.find((c) => c.id === this.catalyst);
        const activeText = `${this.barrier !== null ? L({ en: 'what if', de: 'gedacht' }) : L({ en: 'with catalyst', de: 'mit Katalysator' })}: ${kJ(active)}`;
        const baseText = `${kin.catalysts.length ? L({ en: 'without catalyst', de: 'ohne Katalysator' }) : L({ en: 'real barrier', de: 'echte Barriere' })}: ${kJ(base)}`;
        // both humps are named above the higher one, each in the colour of its line
        b += lab(peak - 21, baseText, '#9aa3bf') + lab(peak - 8, activeText, '#ffc15e');
        read.push(h('div', null, this.barrier !== null
          ? L({ en: `What-if barrier ${kJ(active)} (model); the real one is ${kJ(base)}.`, de: `Gedachte Barriere ${kJ(active)} (Modell); die echte beträgt ${kJ(base)}.` })
          : L({ en: `With ${L(cat!.name)} the hump is ${kJ(active)} high instead of ${kJ(base)}. Start and end stay the same.`, de: `Mit ${L(cat!.name)} ist der Berg ${kJ(active)} hoch statt ${kJ(base)}. Anfang und Ende bleiben gleich.` })));
      } else b += lab(peak - 8, `${L({ en: 'barrier', de: 'Barriere' })} Eₐ: ${kJ(active)}`, '#ffc15e');
      cap = L({ en: 'Energy on the way from reactants to products: first up over the hump (the activation energy Eₐ), then down. ΔH is the difference between start and end.', de: 'Energie auf dem Weg von den Edukten zu den Produkten: erst über den Berg (die Aktivierungsenergie Eₐ), dann hinunter. ΔH ist der Unterschied zwischen Anfang und Ende.' });
    }
    if (stretched) read.push(h('div', { class: 'rbox-before' }, L({ en: 'Not to scale: next to the large drop the small hump would be too low to see, so it is drawn taller.', de: 'Nicht maßstäblich: Neben dem großen Gefälle wäre der kleine Berg kaum zu sehen, deshalb ist er höher gezeichnet.' })));
    b += `<text x="170" y="${H - 4}" font-size="10.5" text-anchor="middle" fill="#9aa3bf">${L({ en: 'progress of the reaction →', de: 'Reaktionsverlauf →' })}</text>`;
    b += `<text x="8" y="11" font-size="10.5" fill="#9aa3bf">${L({ en: 'energy', de: 'Energie' })} ↑</text>`;
    this.setPic(b, W, H, L({ en: 'Energy profile of the reaction', de: 'Energieprofil der Reaktion' }), read.length ? read : null, cap);
  }

  dispose() {
    this.stage.dispose();
    this.listeners.clear();
  }
}
