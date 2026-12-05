// The pH Bench as a screen component (units 26–30): a beaker with a pH meter, an indicator, tenfold dilution, a
// burette and the curve of pH against the volume let in. The pH comes from src/content/acids.ts (exact charge
// balance), so strong and weak acids, buffers and titrations all come out of the same sum.
import './acidBench.css';
import { AcidBenchStage } from './acidBench';
import { PRESETS, EVERYDAY, pH as pHof, type PresetId, type Sol } from '../content/acids';
import { h, s as svg } from '../ui/dom';
import { L, num, numTrim } from '../i18n';
import { buzz } from '../platform';

export type Indicator = 'universal' | 'phph' | null;
export interface Burette { what: 'hcl' | 'naoh'; c: number; steps: number[]; cap: number; }
export interface AcidBenchOptions {
  start: PresetId;
  /** Beakers offered as chips (none: only the start beaker). */
  fills?: PresetId[];
  indicator?: Indicator;
  /** A button that takes 10 mL and makes it up to 100 mL. */
  dilute?: boolean;
  burette?: Burette | null;
  /** Draw pH against the volume let in from the burette. */
  curve?: boolean;
  /** Everyday marks under the pH scale. */
  everyday?: boolean;
}
type Fn = (...a: any[]) => void;   // eslint-disable-line @typescript-eslint/no-explicit-any

/** Universal indicator, pH → colour (the usual chart: red, orange, yellow, green at 7, blue, violet). */
const UNIVERSAL: [number, number][] = [[0, 0xd7263d], [2, 0xe8452c], [3, 0xf26b21], [4, 0xf7941d], [5, 0xf9c23c], [6, 0xd9d94a], [7, 0x4caf50], [8, 0x2aa198], [9, 0x2f7fd1], [10, 0x3b5bbf], [11, 0x5a43a8], [14, 0x6a2c91]];
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
function universal(p: number): number {
  const x = Math.max(0, Math.min(14, p));
  let i = 0; while (i < UNIVERSAL.length - 2 && UNIVERSAL[i + 1][0] <= x) i++;
  const [p0, c0] = UNIVERSAL[i], [p1, c1] = UNIVERSAL[i + 1], k = (x - p0) / (p1 - p0);
  const ch = (c: number, sh: number) => (c >> sh) & 255, mix = (sh: number) => Math.round(ch(c0, sh) + (ch(c1, sh) - ch(c0, sh)) * k);
  return (mix(16) << 16) | (mix(8) << 8) | mix(0);
}
/** Colour and opacity of the solution with this indicator. Phenolphthalein turns pink between pH 8.2 and 10. */
function look(p: number, ind: Indicator): [number, number] {
  if (ind === 'universal') return [universal(p), 0.72];
  if (ind === 'phph' && p > 8.2) return [0xff4f9a, Math.min(0.75, 0.4 + (p - 8.2) * 0.35)];
  return [0xa9c4ef, 0.36];
}
const TITRANT = { hcl: { en: 'hydrochloric acid', de: 'Salzsäure' }, naoh: { en: 'sodium hydroxide solution', de: 'Natronlauge' } };
const INDICATOR = { universal: { en: 'with universal indicator', de: 'mit Universalindikator' }, phph: { en: 'with phenolphthalein', de: 'mit Phenolphthalein' } };

export class AcidBenchUI {
  readonly el: HTMLElement;
  readonly stage: AcidBenchStage;
  /** A place right under the picture for what a mission adds (a lens, a line of its own). */
  readonly slot: HTMLElement;
  private o: AcidBenchOptions;
  private stageEl: HTMLElement;
  private head = h('div', { class: 'acid-head' });
  private meter = h('div', { class: 'acid-meter' });
  private strip = h('div', { class: 'acid-strip' });
  private chips?: HTMLElement;
  private buttons = h('div', { class: 'atom-buttons wrap' });
  private readout = h('p', { class: 'muted small acid-read', style: 'margin:0' });
  private curveEl?: HTMLElement;
  private listeners = new Map<string, Set<Fn>>();
  preset: PresetId;
  sol: Sol;
  /** mL let in from the burette since the beaker was filled. */
  added = 0;
  /** Tenfold dilutions since the beaker was filled. */
  dilutions = 0;
  private points: [number, number][] = [];

  constructor(o: AcidBenchOptions) {
    this.o = o;
    this.preset = o.start; this.sol = { ...PRESETS[o.start].sol };
    this.stageEl = h('div', { class: 'wb-stage acid-stage' + (o.burette ? ' tall' : '') });
    this.slot = h('div', { class: 'acid-slot' });
    this.el = h('div', { class: 'workbench acid' }, this.head, this.stageEl, this.slot, this.meter, this.strip);
    this.strip.hidden = !!o.curve;   // the curve shows the same, with its history
    this.stage = new AcidBenchStage(this.stageEl, !!o.burette);
    if (o.fills && o.fills.length > 1) {
      this.chips = h('div', { class: 'chip-row wrap', role: 'group', 'aria-label': L({ en: 'Beaker', de: 'Becherglas' }) });
      for (const id of o.fills) this.chips.append(h('button', { class: 'chip', type: 'button', 'data-id': id, 'aria-pressed': 'false', onclick: () => this.fill(id) }, L(PRESETS[id].name)));
      this.el.append(this.chips);
    }
    if (o.dilute) this.buttons.append(h('button', { class: 'btn small', type: 'button', 'data-act': 'dilute', onclick: () => this.dilute() }, L({ en: 'Dilute tenfold', de: 'Zehnfach verdünnen' })));
    if (o.burette) {
      for (const st of o.burette.steps) this.buttons.append(h('button', { class: 'btn small', type: 'button', 'data-add': String(st), onclick: () => this.add(st) }, `+ ${numTrim(st, 1)} mL`));
      this.buttons.append(h('button', { class: 'btn small quiet', type: 'button', 'data-act': 'fresh', onclick: () => this.fill(this.preset) }, L({ en: 'Fresh beaker', de: 'Neues Becherglas' })));
    }
    this.el.append(this.buttons, this.readout);
    if (o.curve) { this.curveEl = h('div', { class: 'panel acid-curve' }); this.el.append(this.curveEl); }
    this.refresh(false);
  }

  on(evt: string, f: Fn) { if (!this.listeners.has(evt)) this.listeners.set(evt, new Set()); this.listeners.get(evt)!.add(f); return () => this.listeners.get(evt)!.delete(f); }
  private emit(evt: string, ...a: unknown[]) { this.listeners.get(evt)?.forEach((f) => f(...a)); }

  get pH() { return pHof(this.sol); }
  /** Show the picture of the bench, or hide it while a mission shows something else in the slot. */
  showStage(on: boolean) { this.stageEl.hidden = !on; }

  fill(id: PresetId) {
    this.preset = id; this.sol = { ...PRESETS[id].sol }; this.added = 0; this.dilutions = 0; this.points = [];
    buzz('light'); this.refresh(false); this.emit('fill', id);
  }
  /** Take 10 mL of the solution and make it up to 100 mL with water. */
  dilute() {
    const k = 10 / this.sol.mL;
    this.sol = { mL: 100, hcl: this.sol.hcl * k, naoh: this.sol.naoh * k, hac: this.sol.hac * k };
    this.dilutions++; buzz('light'); this.refresh(false); this.emit('dilute', this.dilutions, this.pH);
  }
  /** Let `mL` run in from the burette. */
  add(mL: number) {
    const b = this.o.burette;
    if (!b) return;
    const v = Math.min(mL, Math.round((b.cap - this.added) * 100) / 100);
    if (v <= 0) return;
    if (!this.points.length) this.points.push([0, this.pH]);
    this.sol.mL += v; this.sol[b.what] += (b.c * v) / 1000; this.added = Math.round((this.added + v) * 100) / 100;
    this.points.push([this.added, this.pH]);
    buzz('light'); this.refresh(true); this.emit('add', this.added, this.pH);
  }

  private refresh(drip: boolean) {
    const o = this.o, p = this.pH, pre = PRESETS[this.preset], b = o.burette;
    const [col, op] = look(p, o.indicator ?? null);
    this.stage.set(this.sol.mL, col, op);
    if (b) this.stage.setBurette(1 - this.added / b.cap, drip);
    const what = this.dilutions ? L({ en: `100 mL, diluted tenfold ${this.dilutions === 1 ? 'once' : this.dilutions + ' times'}`, de: `100 mL, ${this.dilutions === 1 ? 'einmal' : this.dilutions + '-mal'} zehnfach verdünnt` })
      : this.added ? `${L(pre.what)} + ${num(this.added, 1)} mL` : L(pre.what);
    this.head.replaceChildren(h('div', { class: 'wb-formula' }, L(pre.name)), h('div', { class: 'muted small' }, what + (o.indicator ? ' · ' + L(INDICATOR[o.indicator]) : '')));
    this.meter.replaceChildren(h('span', { class: 'muted small' }, L({ en: 'pH meter', de: 'pH-Meter' })), h('strong', { class: 'acid-ph' }, `pH ${num(p, 2)}`));
    this.drawStrip(p);
    this.chips?.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String((c as HTMLElement).dataset.id === this.preset)));
    this.readout.textContent = b ? L({ en: `Let in from the burette: ${num(this.added, 1)} mL of ${L(TITRANT[b.what])} (${numTrim(b.c, 2)} mol/L)`, de: `Aus der Bürette zugegeben: ${num(this.added, 1)} mL ${L(TITRANT[b.what])} (${numTrim(b.c, 2)} mol/L)` }) : '';
    this.readout.hidden = !b;
    this.stage.setLabel(L({ en: `${L(pre.name)}, ${num(this.sol.mL, 0)} mL, pH ${num(p, 2)}`, de: `${L(pre.name)}, ${num(this.sol.mL, 0)} mL, pH ${num(p, 2)}` }));
    this.drawCurve();
  }

  private drawStrip(p: number) {
    const pct = (x: number) => `${(Math.max(0, Math.min(14, x)) / 14) * 100}%`;
    const bar = h('div', { class: 'acid-bar', style: `background:linear-gradient(90deg,${UNIVERSAL.map(([x, c]) => `${hex(c)} ${(x / 14) * 100}%`).join(',')})` },
      h('i', { class: 'acid-mark', style: `left:${pct(p)}` }));
    const ticks = h('div', { class: 'acid-ticks' }, [0, 2, 4, 6, 7, 8, 10, 12, 14].map((t) => h('span', { style: `left:${pct(t)}` }, String(t))));
    const ends = h('div', { class: 'acid-ends muted small' }, h('span', null, L({ en: 'acidic', de: 'sauer' })), h('span', null, L({ en: 'neutral', de: 'neutral' })), h('span', null, L({ en: 'basic', de: 'basisch' })));
    this.strip.replaceChildren(bar, ticks, ends);
    if (this.o.everyday) this.strip.append(h('div', { class: 'acid-every muted small' }, EVERYDAY.map((e) => h('span', { style: `left:${pct(e.pH)}` }, L(e.name)))));
  }

  private drawCurve() {
    const b = this.o.burette;
    if (!this.curveEl || !b) return;
    const W = 320, H = 132, l = 30, r = 8, t = 8, bt = 22, X = (v: number) => l + (v / b.cap) * (W - l - r), Y = (p: number) => t + (1 - Math.max(0, Math.min(14, p)) / 14) * (H - t - bt);
    const g = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'acid-plot', role: 'img', 'aria-label': L({ en: 'pH against the volume let in', de: 'pH-Wert gegen das zugegebene Volumen' }) });
    for (const p of [0, 7, 14]) {
      g.appendChild(svg('line', { x1: l, x2: W - r, y1: Y(p), y2: Y(p), class: p === 7 ? 'mid' : 'grid' }));
      g.appendChild(svg('text', { x: l - 5, y: Y(p) + 3.5, 'text-anchor': 'end' }, String(p)));
    }
    const stepX = b.cap <= 30 ? 5 : 50;
    for (let v = 0; v <= b.cap; v += stepX) g.appendChild(svg('text', { x: X(v), y: H - 7, 'text-anchor': 'middle' }, String(v)));
    g.appendChild(svg('text', { x: W - r - 3, y: H - bt - 5, 'text-anchor': 'end', class: 'unit' }, 'mL'));
    g.appendChild(svg('text', { x: l + 5, y: t + 11, class: 'unit' }, 'pH'));
    if (this.points.length > 1) g.appendChild(svg('polyline', { points: this.points.map(([v, p]) => `${X(v).toFixed(1)},${Y(p).toFixed(1)}`).join(' '), class: 'line' }));
    for (const [v, p] of this.points.slice(-1)) g.appendChild(svg('circle', { cx: X(v), cy: Y(p), r: 3.5, class: 'dot' }));
    this.curveEl.replaceChildren(g);
  }

  dispose() { this.listeners.clear(); this.stage.dispose(); }
}
