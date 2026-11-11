// The Reaction Box (units 21–25): gas particles that react when they collide hard enough. PLACEHOLDER: the public
// surface below is final (units are wired against it); the engine helper replaces the body. Spec: docs/process/batch-21-25.md.
import { h } from '../ui/dom';
import type { ReactId } from '../content/kinetics';
import type { Show } from '../content/unitTypes';

export type ReactPanel = 'counts' | 'energies' | 'profile';
export interface ReactBoxUIOptions {
  compact?: boolean;
  reaction?: ReactId;
  /** reactions offered as chips (default: only `reaction`) */
  reactions?: ReactId[];
  /** temperature in °C at the start */
  temp?: number;
  /** particles of each reactant at the start: 10, 20 or 40 */
  amount?: number;
  controls?: { temp?: boolean; amount?: boolean; barrier?: boolean; catalyst?: boolean; volume?: boolean; add?: boolean; startSide?: boolean; panels?: ReactPanel[] };
  /** panel open at the start */
  panel?: ReactPanel;
}
type Fn = (...a: any[]) => void;   // eslint-disable-line @typescript-eslint/no-explicit-any

export class ReactBoxUI {
  readonly el: HTMLElement;
  private listeners = new Map<string, Set<Fn>>();
  constructor(_opts: ReactBoxUIOptions = {}) { this.el = h('div', { class: 'workbench rbox' }, h('div', { class: 'wb-stage' })); }
  on(evt: string, f: Fn) { if (!this.listeners.has(evt)) this.listeners.set(evt, new Set()); this.listeners.get(evt)!.add(f); return () => this.listeners.get(evt)!.delete(f); }
  show(_s: Extract<Show, { engine: 'react' }>) { /* engine helper */ }
  dispose() { this.listeners.clear(); }
}
