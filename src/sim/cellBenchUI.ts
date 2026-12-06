// The Cell Bench as a screen component (units 31–34). Four set-ups on one scene:
//  dip   a metal strip in a solution of another metal's ions (who gives electrons to whom)
//  cell  two half-cells, a salt bridge and a wire: a galvanic cell, optionally with a voltage source pushing back
//  plate one bath of silver ions, a spoon and a silver bar on a source of 1 A (electroplating, with a clock)
//  rust  an iron nail in salt water, alone or wired to copper or zinc (corrosion and the sacrificial anode)
//  pack  a real cell (alkaline, lead–acid, lithium-ion) and how many of them stand in a row; one cell is drawn
// Voltages and masses come from src/content/redox.ts. How fast coats grow and rust forms on screen is a model.
import './acidBench.css';
import { CellStage } from './cellBench';
import { METALS, CHEMS, FARADAY, cellVoltage, half, type Metal } from '../content/redox';
import { h } from '../ui/dom';
import { L, num } from '../i18n';
import { buzz } from '../platform';

export interface CellOptions {
  mode: 'dip' | 'cell' | 'plate' | 'rust' | 'pack';
  left: Metal;
  /** pack: the kind of cell at the start, the kinds offered as chips, and buttons to put cells in a row. */
  chem?: string;
  chems?: string[];
  count?: boolean;
  right?: Metal | null;
  /** Chips for the left electrode (dip: the strip), the right one ('none' allowed in rust) and the bath of dip. */
  leftChoices?: Metal[];
  rightChoices?: (Metal | 'none')[];
  bath?: Metal;
  bathChoices?: Metal[];
  /** cell: is the wire connected at the start (default yes), and is there a button for the salt bridge. */
  closed?: boolean;
  bridgeToggle?: boolean;
  /** cell: a voltage source in the wire that pushes against the cell, 0 to 2 V. */
  source?: boolean;
  /** plate: the spoon starts on the minus pole. */
  spoonMinus?: boolean;
}
type Fn = (...a: any[]) => void;   // eslint-disable-line @typescript-eslint/no-explicit-any
const RUST = 0xb5532a;
const mix = (a: number, b: number, k: number) => { const c = (sh: number) => Math.round(((a >> sh) & 255) + (((b >> sh) & 255) - ((a >> sh) & 255)) * k); return (c(16) << 16) | (c(8) << 8) | c(0); };
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export class CellBenchUI {
  readonly el: HTMLElement;
  readonly stage: CellStage;
  private o: CellOptions;
  private head = h('div', { class: 'acid-head' });
  private meter = h('div', { class: 'acid-meter' });
  private status = h('p', { class: 'cell-status', style: 'margin:0' });
  private ledger = h('div', { class: 'cell-ledger' });
  private rows = h('div', { class: 'cell-rows' });
  private buttons = h('div', { class: 'atom-buttons wrap' });
  private listeners = new Map<string, Set<Fn>>();
  private raf = 0;
  private last = 0;
  private told = '';
  left: Metal; right: Metal | null; bath: Metal;
  closed: boolean; bridge = true; U = 0; spoonMinus = false; running = false;
  /** dip: how far the coat has grown (0 to 1), and seconds since the strip went in. */
  p = 0; since = 0;
  /** cell: how thick each electrode is. plate: minutes run and grams of silver on the spoon. rust: rust and zinc lost. */
  chem = 'lead'; cells = 1;
  thick: [number, number] = [1, 1]; minutes = 0; grams = 0; spoonLost = 0; rust = 0; zincLost = 0;

  constructor(o: CellOptions) {
    this.o = o;
    this.left = o.left; this.right = o.right ?? null; this.bath = o.bath ?? 'Cu'; this.closed = o.closed ?? true; this.spoonMinus = !!o.spoonMinus; this.chem = o.chem ?? 'lead';
    const stageEl = h('div', { class: 'wb-stage acid-stage tall' });
    this.el = h('div', { class: 'workbench acid cell' }, this.head, stageEl, this.meter, this.status, this.ledger, this.rows, this.buttons);
    this.stage = new CellStage(stageEl, o.mode === 'dip' ? 'dip' : o.mode === 'cell' || o.mode === 'pack' ? 'two' : 'one');
    this.build();
    this.refresh();
    this.raf = requestAnimationFrame(this.loop);
  }
  on(evt: string, f: Fn) { if (!this.listeners.has(evt)) this.listeners.set(evt, new Set()); this.listeners.get(evt)!.add(f); }
  private emit(evt: string, ...a: unknown[]) { this.listeners.get(evt)?.forEach((f) => f(...a)); }

  private build() {
    const o = this.o;
    const chips = (label: string, kind: string, ids: string[], pick: (id: string) => void, name: (id: string) => string) => {
      const row = h('div', { class: 'chip-row wrap', role: 'group', 'aria-label': label, 'data-kind': kind }, h('span', { class: 'muted small cell-label' }, label));
      for (const id of ids) row.append(h('button', { class: 'chip', type: 'button', 'data-id': id, 'aria-pressed': 'false', onclick: () => { buzz('light'); pick(id); } }, name(id)));
      this.rows.append(row);
    };
    const metal = (id: string) => (id === 'none' ? L({ en: 'nothing', de: 'nichts' }) : cap(L(METALS[id as Metal].name)));
    if (o.leftChoices) chips(o.mode === 'dip' ? L({ en: 'Strip', de: 'Blech' }) : L({ en: 'Left', de: 'Links' }), 'left', o.leftChoices, (id) => { this.left = id as Metal; this.reset(); }, metal);
    if (o.bathChoices) chips(L({ en: 'Solution of', de: 'Lösung mit' }), 'bath', o.bathChoices, (id) => { this.bath = id as Metal; this.reset(); }, (id) => L(METALS[id as Metal].ions));
    if (o.rightChoices) chips(o.mode === 'rust' ? L({ en: 'Wired to', de: 'Verbunden mit' }) : L({ en: 'Right', de: 'Rechts' }), 'right', o.rightChoices, (id) => { this.right = id === 'none' ? null : (id as Metal); this.reset(); }, metal);
    if (o.chems) chips(L({ en: 'Kind of cell', de: 'Zellentyp' }), 'chem', o.chems, (id) => { this.chem = id; this.refresh(); this.emit('pack', this.cells, this.chem); }, (id) => L(CHEMS[id].name));
    const btn = (act: string, f: () => void) => { const b = h('button', { class: 'btn small', type: 'button', 'data-act': act, onclick: () => { buzz('light'); f(); this.refresh(); } }); this.buttons.append(b); };
    if (o.mode === 'cell' && o.closed === false) btn('wire', () => { this.closed = !this.closed; this.emit('wire', this.closed); });
    if (o.bridgeToggle) btn('bridge', () => { this.bridge = !this.bridge; this.emit('bridge', this.bridge); });
    if (o.count) { btn('more', () => { this.cells = Math.min(8, this.cells + 1); this.emit('pack', this.cells, this.chem); }); btn('less', () => { this.cells = Math.max(1, this.cells - 1); this.emit('pack', this.cells, this.chem); }); }
    if (o.mode === 'plate') btn('poles', () => { this.spoonMinus = !this.spoonMinus; this.emit('poles', this.spoonMinus); });
    if (o.mode === 'plate' || o.mode === 'rust') { btn('run', () => { this.running = !this.running; }); btn('fresh', () => this.reset()); }
    if (o.source) {
      const out = h('strong', null, '');
      const sl = h('input', { type: 'range', min: '0', max: '2', step: '0.05', value: '0', 'aria-label': L({ en: 'Voltage of the source', de: 'Spannung der Quelle' }), oninput: () => { this.U = Number((sl as HTMLInputElement).value); out.textContent = `${num(this.U, 2)} V`; this.refresh(); this.emit('source', this.U); } }) as HTMLInputElement;
      out.textContent = `${num(0, 2)} V`;
      this.rows.append(h('label', { class: 'cell-slider' }, h('span', { class: 'muted small' }, L({ en: 'Source, pushing back', de: 'Quelle, die dagegen drückt' })), sl, out));
    }
  }

  /** A fresh strip, nail, spoon or pair of electrodes. */
  reset() {
    this.p = 0; this.since = 0; this.thick = [1, 1]; this.minutes = 0; this.grams = 0; this.spoonLost = 0; this.rust = 0; this.zincLost = 0; this.running = false; this.told = '';
    this.refresh(); this.emit('reset');
  }
  /** dip: does this strip give electrons to the ions of this bath. */
  get reacts() { return this.left !== this.bath && METALS[this.bath].E > METALS[this.left].E; }
  get voltage() { return this.right ? cellVoltage(this.left, this.right) : 0; }
  /** cell: electrons along the wire, positive from left to right, between −1 and 1. */
  get flow(): number {
    const o = this.o;
    if (o.mode === 'cell') {
      if (!this.right || !this.closed || !this.bridge) return 0;
      const dir = METALS[this.right].E > METALS[this.left].E ? 1 : -1, net = this.voltage - (o.source ? this.U : 0);
      return Math.abs(net) < 0.03 ? 0 : dir * Math.max(-1, Math.min(1, net / 1.1));
    }
    if (o.mode === 'pack') return Math.min(1, 0.25 + (CHEMS[this.chem].E * this.cells) / 14);
    if (o.mode === 'plate') return this.running ? (this.spoonMinus ? -0.8 : 0.8) : 0;
    if (o.mode === 'rust') return !this.running || !this.right ? 0 : this.right === 'Zn' ? -0.6 : 0.6;
    return 0;
  }

  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.1, (now - (this.last || now)) / 1000); this.last = now;
    const o = this.o, f = this.flow;
    if (o.mode === 'dip') {
      this.since += dt;
      if (this.reacts) this.p = Math.min(1, this.p + dt / 7);
      const key = `${this.left}${this.bath}`;
      if (this.told !== key && (this.reacts ? this.p >= 0.55 : this.since > 2.8)) { this.told = key; this.emit('dip', this.reacts, this.left, this.bath); }
    } else if (o.mode === 'cell' && f !== 0) {
      const d = dt * 0.035 * f;   // the giver thins, the taker grows
      this.thick = [Math.max(0.45, Math.min(1.5, this.thick[0] - d)), Math.max(0.45, Math.min(1.5, this.thick[1] + d))];
    } else if (o.mode === 'plate' && this.running) {
      const full = FARADAY / METALS.Ag.M / 60;   // minutes at 1 A for one gram of silver
      const step = this.spoonMinus ? Math.min(dt * 2, (1 - this.grams) * full) : dt * 2;   // one second on screen is two minutes
      this.minutes += step;
      if (this.spoonMinus) this.grams = Math.min(1, this.grams + ((step * 60) / FARADAY) * METALS.Ag.M); else this.spoonLost = Math.min(1, this.spoonLost + step / 14);
      if (this.grams >= 0.99999 || this.spoonLost >= 1) { this.running = false; if (this.spoonMinus) this.grams = 1; }
      this.emit('plate', this.grams, this.minutes, this.spoonMinus, this.spoonLost);
    } else if (o.mode === 'rust' && this.running) {
      if (this.right === 'Zn') this.zincLost = Math.min(1, this.zincLost + dt / 7); else this.rust = Math.min(1, this.rust + dt / (this.right === 'Cu' ? 3 : 9));
      if (this.rust >= 1 || this.zincLost >= 1) this.running = false;
      this.emit('rust', this.rust, this.zincLost, this.right);
    } else return;
    this.refresh();
  };

  private refresh() {
    const o = this.o, st = this.stage, M = METALS, f = this.flow;
    const name = (m: Metal) => L(M[m].name), set = (key: string, on: string, off: string, state: boolean) => { const b = this.buttons.querySelector(`[data-act="${key}"]`); if (b) b.textContent = state ? on : off; };
    let title = '', sub = '', read = '', what = '', eqs: string[] = [];
    if (o.mode === 'dip') {
      st.setRod(0, M[this.left].color, 1); st.setCoat(0, M[this.bath].color, this.p);
      st.setLiquid(0, mix(M[this.bath].sol, M[this.left].sol, this.p), M[this.bath].solOp + (M[this.left].solOp - M[this.bath].solOp) * this.p);
      title = L({ en: `${cap(name(this.left))} in a solution of ${L(M[this.bath].ions)}`, de: `${cap(name(this.left))} in einer Lösung mit ${L(M[this.bath].ions)}` });
      what = this.left === this.bath ? L({ en: 'The same metal on both sides: nothing to exchange.', de: 'Dasselbe Metall auf beiden Seiten: nichts auszutauschen.' })
        : !this.reacts ? (this.since > 2.5 ? L({ en: 'Nothing happens.', de: 'Es passiert nichts.' }) : '…')
          : L({ en: `A coat of ${name(this.bath)} grows on the ${name(this.left)}.`, de: `Auf dem ${cap(name(this.left))} wächst eine Schicht ${cap(name(this.bath))}.` });
      if (this.reacts && this.p > 0.1) eqs = [half(this.left, true, 2), half(this.bath, false, 2)];
    } else if (o.mode === 'cell' && this.right) {
      const giver = M[this.right].E > M[this.left].E ? this.left : this.right, taker = giver === this.left ? this.right : this.left, back = f !== 0 && (f > 0) !== (giver === this.left);
      st.setRod(0, M[this.left].color, this.thick[0]); st.setRod(1, M[this.right].color, this.thick[1]);
      st.setLiquid(0, M[this.left].sol, M[this.left].solOp); st.setLiquid(1, M[this.right].sol, M[this.right].solOp);
      st.setBridge(this.bridge); st.setWire(this.closed); st.setFlow(f);
      title = L({ en: `${cap(name(this.left))} and ${name(this.right)}`, de: `${cap(name(this.left))} und ${cap(name(this.right))}` });
      sub = L({ en: 'each metal in a solution of its own ions', de: 'jedes Metall in einer Lösung seiner eigenen Ionen' });
      read = !this.closed ? '– V' : !this.bridge ? `${num(0, 2)} V` : `${num(this.voltage, 2)} V`;
      what = !this.closed ? L({ en: 'The wire is not connected.', de: 'Der Draht ist nicht angeschlossen.' })
        : !this.bridge ? L({ en: 'No salt bridge: no electrons flow.', de: 'Keine Salzbrücke: Es fließen keine Elektronen.' })
          : f === 0 ? L({ en: 'Cell and source push equally hard: nothing flows.', de: 'Zelle und Quelle drücken gleich stark: Es fließt nichts.' })
            : back ? L({ en: `Forced back: electrons run from ${name(taker)} to ${name(giver)}.`, de: `Zurückgezwungen: Elektronen laufen vom ${cap(name(taker))} zum ${cap(name(giver))}.` })
              : L({ en: `Electrons run through the wire from ${name(giver)} to ${name(taker)}.`, de: `Elektronen laufen durch den Draht vom ${cap(name(giver))} zum ${cap(name(taker))}.` });
      if (f !== 0) eqs = back ? [half(taker, true, 2), half(giver, false, 2)] : [half(giver, true, 2), half(taker, false, 2)];
      set('wire', L({ en: 'Disconnect the wire', de: 'Draht trennen' }), L({ en: 'Connect the wire', de: 'Draht anschließen' }), this.closed);
      set('bridge', L({ en: 'Take out the salt bridge', de: 'Salzbrücke herausnehmen' }), L({ en: 'Put the salt bridge back', de: 'Salzbrücke wieder einsetzen' }), this.bridge);
    } else if (o.mode === 'pack') {
      const c = CHEMS[this.chem], total = c.E * this.cells;
      st.setRod(0, c.colors[0], 1); st.setRod(1, c.colors[1], 1); st.setLiquid(0, 0xa9c4ef, 0.3); st.setLiquid(1, 0xa9c4ef, 0.3); st.setBridge(true); st.setWire(true); st.setFlow(f);
      title = L(c.name);
      sub = L({ en: `one cell is drawn · ${this.cells === 1 ? 'a single cell' : this.cells + ' cells in a row'}`, de: `gezeichnet ist eine Zelle · ${this.cells === 1 ? 'eine einzelne Zelle' : this.cells + ' Zellen in einer Reihe'}` });
      read = this.cells === 1 ? `${num(c.E, 2)} V` : `${this.cells} · ${num(c.E, 2)} V = ${num(total, 1)} V`;
      what = L({ en: `Electrons run through the wire from the ${L(c.neg)} to the ${L(c.pos)}.`, de: `Elektronen laufen durch den Draht: von ${L(c.neg)} zu ${L(c.pos)}.` });
      eqs = [c.eqNeg, c.eqPos];
      set('more', L({ en: '+ one cell', de: '+ eine Zelle' }), '', true); set('less', L({ en: '− one cell', de: '− eine Zelle' }), '', true);
    } else if (o.mode === 'plate') {
      st.setRod(0, M.Cu.color, 1 - 0.55 * this.spoonLost); st.setRod(1, M.Ag.color, 1 - 0.3 * this.grams + 0.3 * this.spoonLost);
      st.setCoat(0, M.Ag.color, this.grams); st.setLiquid(0, mix(M.Ag.sol, M.Cu.sol, this.spoonLost), M.Ag.solOp + 0.3 * this.spoonLost); st.setFlow(f);
      title = L({ en: 'The plating bath', de: 'Das Versilberungsbad' });
      sub = L({ en: `left: the spoon, on the ${this.spoonMinus ? 'minus' : 'plus'} pole · right: a bar of silver · solution of silver ions · 1 A`, de: `links: der Löffel, am ${this.spoonMinus ? 'Minuspol' : 'Pluspol'} · rechts: ein Silberbarren · Lösung mit Silber-Ionen · 1 A` });
      read = L({ en: `${num(this.minutes, 1)} min · ${num(this.minutes * 60, 0)} C · ${num(this.grams, 2)} g`, de: `${num(this.minutes, 1)} min · ${num(this.minutes * 60, 0)} C · ${num(this.grams, 2)} g` });
      what = this.spoonLost > 0.05 ? L({ en: 'The spoon itself is dissolving, and the bath turns blue.', de: 'Der Löffel selbst löst sich auf, und das Bad wird blau.' })
        : this.grams > 0.02 ? L({ en: 'Silver grows on the spoon.', de: 'Auf dem Löffel wächst Silber.' }) : L({ en: 'The source is off.', de: 'Die Quelle ist aus.' });
      if (this.running || this.grams > 0 || this.spoonLost > 0) eqs = this.spoonMinus ? [half('Ag', false) + L({ en: '   at the spoon', de: '   am Löffel' }), half('Ag', true) + L({ en: '   at the bar', de: '   am Barren' })] : [half('Cu', true, 2) + L({ en: '   at the spoon', de: '   am Löffel' }), half('Ag', false, 2) + L({ en: '   at the bar', de: '   am Barren' })];
      set('poles', L({ en: 'Spoon to the plus pole', de: 'Löffel an den Pluspol' }), L({ en: 'Spoon to the minus pole', de: 'Löffel an den Minuspol' }), this.spoonMinus);
    } else if (o.mode === 'rust') {
      st.setRod(0, M.Fe.color, 1 - 0.35 * this.rust); st.setCoat(0, RUST, this.rust);
      st.setRod(1, this.right ? M[this.right].color : null, 1 - 0.6 * this.zincLost); st.setWire(!!this.right); st.setFlow(f);
      st.setLiquid(0, mix(0xa9c4ef, 0xc9824a, this.rust * 0.8), 0.3 + 0.2 * this.rust);
      title = this.right ? L({ en: `Iron wired to ${name(this.right)}, in salt water`, de: `Eisen, mit ${cap(name(this.right))} verbunden, in Salzwasser` }) : L({ en: 'Iron in salt water', de: 'Eisen in Salzwasser' });
      sub = L({ en: 'open to the air · time-lapse', de: 'offen an der Luft · Zeitraffer' });
      what = this.zincLost > 0.05 ? L({ en: 'The zinc dissolves. The iron stays bright.', de: 'Das Zink löst sich auf. Das Eisen bleibt blank.' })
        : this.rust > 0.05 ? L({ en: 'Rust forms on the iron.', de: 'Auf dem Eisen bildet sich Rost.' }) : L({ en: 'Start the time-lapse.', de: 'Starte den Zeitraffer.' });
      if (this.rust > 0.05 || this.zincLost > 0.05) eqs = [half(this.right === 'Zn' ? 'Zn' : 'Fe', true, 4), 'O₂ + 2 H₂O + 4 e⁻ → 4 OH⁻   (0 → −2)'];
      this.meter.replaceChildren(...[[L({ en: 'Iron lost', de: 'Eisen verloren' }), this.rust], [L({ en: 'Zinc lost', de: 'Zink verloren' }), this.zincLost]].slice(0, this.right === 'Zn' ? 2 : 1).map(([t, v]) => h('div', { class: 'cell-bar' }, h('span', { class: 'muted small' }, t as string), h('i', null, h('b', { style: `width:${Math.round((v as number) * 100)}%` })))));
    }
    set('run', L({ en: 'Pause', de: 'Pause' }), o.mode === 'plate' ? L({ en: 'Switch the source on', de: 'Quelle einschalten' }) : L({ en: 'Run the time-lapse', de: 'Zeitraffer starten' }), this.running);
    set('fresh', '', o.mode === 'plate' ? L({ en: 'Fresh bath', de: 'Neues Bad' }) : L({ en: 'Fresh nail', de: 'Neuer Nagel' }), false);
    this.head.replaceChildren(h('div', { class: 'wb-formula' }, title), h('div', { class: 'muted small' }, sub));
    if (o.mode !== 'rust') { this.meter.hidden = !read; this.meter.replaceChildren(h('span', { class: 'muted small' }, o.mode === 'plate' ? L({ en: 'Time · charge · silver on the spoon', de: 'Zeit · Ladung · Silber auf dem Löffel' }) : L({ en: 'Voltmeter', de: 'Voltmeter' })), h('strong', { class: 'acid-ph' + (o.mode === 'plate' || (o.mode === 'pack' && this.cells > 1) ? ' small' : '') }, read)); this.meter.classList.toggle('stack', o.mode === 'plate'); }
    this.status.textContent = what;
    this.ledger.replaceChildren(...eqs.map((e, i) => h('div', null, h('span', { class: 'muted small' }, i === 0 ? L({ en: 'gives electrons', de: 'gibt Elektronen ab' }) : L({ en: 'takes electrons', de: 'nimmt Elektronen auf' })), h('code', null, e))));
    this.ledger.hidden = !eqs.length;
    for (const [kind, id] of [['left', this.left], ['bath', this.bath], ['right', this.right ?? 'none'], ['chem', this.chem]] as const) this.rows.querySelectorAll(`[data-kind="${kind}"] .chip`).forEach((c) => c.setAttribute('aria-pressed', String((c as HTMLElement).dataset.id === id)));
    st.setLabel(`${title}. ${what}`);
  }

  dispose() { cancelAnimationFrame(this.raf); this.listeners.clear(); this.stage.dispose(); }
}
