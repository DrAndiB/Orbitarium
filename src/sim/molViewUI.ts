// The Molecule Viewer as a screen component (units 35–45): a molecule in 3D with its name, formula and boiling
// point, chips to switch between molecules, a second molecule beside it, a group lit up, and for mirror images
// the "turn it by one arm" buttons with a count of how many arms match.
import './acidBench.css';
import * as THREE from 'three';
import { MolStage } from './molView';
import { MOLS, embed, formula, mirror, type Shape } from '../content/organic';
import { h } from '../ui/dom';
import { L, num } from '../i18n';
import { buzz } from '../platform';

export interface MolViewOptions {
  start: string;
  /** Molecules offered as chips. */
  choices?: string[];
  /** A second molecule on the right: another id, or 'mirror' for the mirror image of the first. */
  second?: string | 'mirror';
  /** Light up each molecule's group and name it. */
  groups?: boolean;
  /** Show the boiling point (default yes when the molecule has one). */
  bp?: boolean;
  /** With 'mirror': buttons that turn the right molecule about each bond of its central atom, and the match count. */
  turns?: boolean;
}
type Fn = (...a: any[]) => void;   // eslint-disable-line @typescript-eslint/no-explicit-any
const cache = new Map<string, Shape>();
const short = (name: string) => name.replace(/ \(.*\)$/, '');
const shapeOf = (id: string) => { if (!cache.has(id)) cache.set(id, embed(MOLS[id].smiles, MOLS[id].cis)); return cache.get(id)!; };

export class MolViewUI {
  readonly el: HTMLElement;
  readonly stage: MolStage;
  private o: MolViewOptions;
  private head = h('div', { class: 'acid-head' });
  private facts = h('div', { class: 'mol-facts' });
  private chips?: HTMLElement;
  private turnRow = h('div', { class: 'chip-row wrap' });
  private listeners = new Map<string, Set<Fn>>();
  private right = new THREE.Quaternion();
  id: string; second: string | null;
  /** Turns made on the right molecule, and how many of its four arms now point like the left one's. */
  turns = 0; match = 0;
  private note = '';
  /** A line of the mission's own under the picture (a reaction equation, a count of pieces). */
  caption(text: string) { this.note = text; this.refresh(); }

  constructor(o: MolViewOptions) {
    this.o = o; this.id = o.start; this.second = o.second ?? null;
    const stageEl = h('div', { class: 'wb-stage acid-stage tall' });
    this.el = h('div', { class: 'workbench acid mol' }, this.head, stageEl, this.facts, this.turnRow);
    this.stage = new MolStage(stageEl);
    if (o.choices && o.choices.length > 1) {
      this.chips = h('div', { class: 'chip-row wrap', role: 'group', 'aria-label': L({ en: 'Molecule', de: 'Molekül' }) });
      for (const id of o.choices) this.chips.append(h('button', { class: 'chip', type: 'button', 'data-id': id, 'aria-pressed': 'false', onclick: () => { buzz('light'); this.show(id); } }, short(L(MOLS[id].name))));
      this.el.append(this.chips);
    }
    this.show(o.start, o.second, true);
  }
  on(evt: string, f: Fn) { if (!this.listeners.has(evt)) this.listeners.set(evt, new Set()); this.listeners.get(evt)!.add(f); }
  private emit(evt: string, ...a: unknown[]) { this.listeners.get(evt)?.forEach((f) => f(...a)); }

  /** Show a molecule, optionally with a second one beside it ('mirror', an id, or null for none). */
  show(id: string, second: string | null | undefined = this.second, quiet = false) {
    this.id = id; this.second = second ?? null; this.turns = 0; this.right.identity();
    const a = this.base(), b = this.second === 'mirror' ? mirror(a) : this.second ? shapeOf(this.second) : null;
    const glow = (mid: string) => (this.o.groups || MOLS[mid].glow && this.o.groups !== false && !this.o.turns ? MOLS[mid].glow : undefined);
    this.stage.show([a, b], [glow(id), this.second && this.second !== 'mirror' ? glow(this.second) : glow(id)], !!this.second && this.second !== 'mirror');
    this.refresh();
    if (!quiet) this.emit('pick', id);
  }

  /** The first molecule as shown. For the turning game it is set so that two of the central atom's arms lie in the
   *  mirror plane: the mirror image then has the same four directions, with the other two arms exchanged. */
  private base(): Shape {
    const s = shapeOf(this.id);
    if (!this.o.turns) return s;
    const arms = this.arms(s), twin = arms.findIndex((a, i) => arms.some((b, j) => j > i && b.el === a.el)), j = twin > 0 ? twin : 1;
    const q = new THREE.Quaternion().setFromUnitVectors(arms[0].dir.clone().cross(arms[j].dir).normalize(), new THREE.Vector3(1, 0, 0));
    return { ...s, atoms: s.atoms.map((a) => { const v = new THREE.Vector3(a.x, a.y, a.z).applyQuaternion(q); return { ...a, x: v.x, y: v.y, z: v.z }; }) };
  }
  /** The arms of the central atom (heavy atom 0) of a shape: element and direction. */
  private arms(s: Shape) {
    const c = s.atoms[0], out: { el: string; dir: THREE.Vector3 }[] = [];
    for (const b of s.bonds) if (b.a === 0 || b.b === 0) { const q = s.atoms[b.a === 0 ? b.b : b.a]; out.push({ el: q.el, dir: new THREE.Vector3(q.x - c.x, q.y - c.y, q.z - c.z).normalize() }); }
    return out;
  }
  private countMatch() {
    const left = this.arms(this.base()), right = this.arms(mirror(this.base())).map((r) => ({ el: r.el, dir: r.dir.clone().applyQuaternion(this.right) }));
    const used = new Set<number>(); let n = 0;
    for (const r of right) { const k = left.findIndex((l, i) => !used.has(i) && l.el === r.el && l.dir.angleTo(r.dir) < 0.6); if (k >= 0) { used.add(k); n++; } }
    return n;
  }
  private turn(k: number) {
    const arm = this.arms(mirror(this.base()))[k];
    this.right = this.stage.turnSecond(arm.dir); this.turns++; this.match = this.countMatch();
    buzz('light'); this.refresh(); this.emit('turn', this.turns, this.match);
  }

  private refresh() {
    const o = this.o, mol = MOLS[this.id], two = this.second && this.second !== 'mirror' ? MOLS[this.second] : null;
    const line = (id: string) => { const q = MOLS[id]; return [formula(q.smiles), q.bp !== undefined && o.bp !== false ? L({ en: `boils at ${num(q.bp, 0)} °C`, de: `siedet bei ${num(q.bp, 0)} °C` }) : ''].filter(Boolean).join(' · '); };
    this.head.replaceChildren(h('div', { class: 'wb-formula' }, two ? `${short(L(mol.name))} · ${short(L(two.name))}` : L(mol.name) + (this.second === 'mirror' ? L({ en: ' and its mirror image', de: ' und sein Spiegelbild' }) : '')),
      h('div', { class: 'muted small' }, two ? `${line(this.id)}  |  ${line(this.second!)}` : line(this.id)));
    const rows: (HTMLElement | null)[] = [];
    if (o.groups) for (const id of [this.id, two ? this.second! : '']) if (id && MOLS[id].group) rows.push(h('div', null, h('span', { class: 'mol-dot' }), `${two ? L(MOLS[id].name) + ': ' : ''}${L(MOLS[id].group!)}`));
    if (mol.note) rows.push(h('div', null, L(mol.note)));
    if (this.note) rows.push(h('div', { class: 'mol-caption' }, this.note));
    if (o.turns) {
      this.match = this.countMatch();
      rows.push(h('div', { class: 'mol-match' }, h('span', { class: 'muted small' }, L({ en: 'Arms pointing the same way', de: 'Arme, die gleich ausgerichtet sind' })), h('strong', { class: 'acid-ph small' }, L({ en: `${this.match} of 4`, de: `${this.match} von 4` }))));
      const arms = this.arms(mirror(this.base()));
      this.turnRow.replaceChildren(h('span', { class: 'muted small cell-label' }, L({ en: 'Turn the right one about its', de: 'Dreh das rechte um seinen Arm mit' })), ...arms.map((a, k) => h('button', { class: 'chip', type: 'button', 'data-arm': String(k), onclick: () => this.turn(k) }, a.el)));
    }
    this.turnRow.hidden = !o.turns;
    this.facts.replaceChildren(...rows.filter((r): r is HTMLElement => !!r)); this.facts.hidden = !rows.length;
    this.chips?.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String((c as HTMLElement).dataset.id === this.id)));
    this.stage.setLabel(`${L(mol.name)}, ${formula(mol.smiles)}`);
  }

  dispose() { this.listeners.clear(); this.stage.dispose(); }
}
