// The lens of the pH Bench (units 26–30): a few particles of a solution, drawn large, moving and handing protons to
// each other when they meet. It is a model: a real solution has about 55 mol of water per litre, the lens shows a
// handful of water molecules, and a weak acid or base is shown more ionised than it is (see WEAK below), or nothing
// would ever be seen among a dozen molecules. Positive particles are blue, negative ones red, neutral ones pale; every
// particle carries its formula and charge.
import { h } from '../ui/dom';
import { L } from '../i18n';

export type Kind = 'H2O' | 'H3O' | 'OH' | 'HCl' | 'Cl' | 'HAc' | 'Ac' | 'NH3' | 'NH4' | 'Na' | 'Mg';
export const LOOK: Record<Kind, { label: string; q: number; r: number; wide?: boolean }> = {
  H2O: { label: 'H₂O', q: 0, r: 12 }, H3O: { label: 'H₃O⁺', q: 1, r: 14 }, OH: { label: 'OH⁻', q: -1, r: 13 },
  HCl: { label: 'HCl', q: 0, r: 15 }, Cl: { label: 'Cl⁻', q: -1, r: 14 },
  HAc: { label: 'CH₃COOH', q: 0, r: 20, wide: true }, Ac: { label: 'CH₃COO⁻', q: -1, r: 20, wide: true },
  NH3: { label: 'NH₃', q: 0, r: 14 }, NH4: { label: 'NH₄⁺', q: 1, r: 15 }, Na: { label: 'Na⁺', q: 1, r: 12 }, Mg: { label: 'Mg²⁺', q: 2, r: 13 },
};
/** Chance that a weak acid (or base) molecule hands over (takes) a proton when it meets a water molecule. Tuned with
 *  tools/sim/lens-measure.mts: of 12 acetic acid molecules about one is ionised on average (at most four or five),
 *  with a transfer every 2 to 3 s; of 8 ammonia molecules about 0.7. Real figure at 0.1 mol/L: about 1.3 % for both. */
export const WEAK = { acid: 0.055, base: 0.09 };
interface Rule { id: string; donor: Kind; acceptor: Kind; to: [Kind, Kind]; p: number; }
/** The donor gives one proton to the acceptor: donor becomes to[0], acceptor becomes to[1]. */
const RULES: Rule[] = [
  { id: 'strong', donor: 'HCl', acceptor: 'H2O', to: ['Cl', 'H3O'], p: 1 },
  { id: 'weak', donor: 'HAc', acceptor: 'H2O', to: ['Ac', 'H3O'], p: WEAK.acid },
  { id: 'weak-back', donor: 'H3O', acceptor: 'Ac', to: ['H2O', 'HAc'], p: 1 },
  { id: 'base', donor: 'H2O', acceptor: 'NH3', to: ['OH', 'NH4'], p: WEAK.base },
  { id: 'base-back', donor: 'NH4', acceptor: 'OH', to: ['NH3', 'H2O'], p: 1 },
  { id: 'neutral', donor: 'H3O', acceptor: 'OH', to: ['H2O', 'H2O'], p: 1 },
  { id: 'mop', donor: 'HAc', acceptor: 'OH', to: ['Ac', 'H2O'], p: 1 },
];
const PULL: Partial<Record<Kind, number>> = { H3O: 1, NH4: 1, OH: -1, Ac: -1 };
export const BOX = { w: 340, h: 236 };
interface P { kind: Kind; x: number; y: number; vx: number; vy: number; cool: number; }
interface Fx { x0: number; y0: number; to: P; t: number; }
export type Counts = Partial<Record<Kind, number>>;

/** The particles and their rules, without any drawing (so it can be measured in a script). */
export class LensSim {
  ps: P[] = [];
  fx: Fx[] = [];
  /** How often each rule has fired since the last reset. */
  fired: Record<string, number> = {};
  time = 0;
  private seed = 7;
  onRule: (id: string) => void = () => { /* set by the owner */ };
  private rnd = () => { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0; return this.seed / 4294967296; };

  reset(counts: Counts, seed = 7) {
    this.seed = seed; this.ps = []; this.fx = []; this.fired = {}; this.time = 0;
    for (const [k, n] of Object.entries(counts) as [Kind, number][]) this.add(k, n);
  }
  /** Put in more particles, from the top edge when `pour` is set. */
  add(kind: Kind, n: number, pour = false) {
    for (let i = 0; i < n; i++) {
      const r = LOOK[kind].r, a = this.rnd() * Math.PI * 2, sp = 30 + this.rnd() * 14;
      let x = 0, y = 0;
      for (let tries = 0; tries < 40; tries++) {
        x = r + this.rnd() * (BOX.w - 2 * r); y = pour ? r + this.rnd() * 30 : r + this.rnd() * (BOX.h - 2 * r);
        if (!this.ps.some((p) => Math.hypot(p.x - x, p.y - y) < LOOK[p.kind].r + r + 2)) break;
      }
      this.ps.push({ kind, x, y, vx: Math.cos(a) * sp, vy: pour ? Math.abs(Math.sin(a) * sp) + 10 : Math.sin(a) * sp, cool: 0.5 });
    }
  }
  count(kind: Kind) { let n = 0; for (const p of this.ps) if (p.kind === kind) n++; return n; }

  step(dt: number) {
    this.time += dt;
    const ps = this.ps;
    // the ions that can pass a proton on pull on each other a little, so partners meet sooner (the onlooker ions
    // Cl⁻, Na⁺ and Mg²⁺ are left out, or they would hold the others in pairs)
    for (let i = 0; i < ps.length; i++) {
      const a = ps[i], qa = PULL[a.kind] ?? 0;
      if (!qa) continue;
      for (let j = i + 1; j < ps.length; j++) {
        const b = ps[j], qb = PULL[b.kind] ?? 0;
        if (!qb) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d2 = Math.max(400, dx * dx + dy * dy), d = Math.sqrt(d2);
        const f = (-qa * qb * 2500) / d * dt;
        a.vx += (dx / d) * f; a.vy += (dy / d) * f; b.vx -= (dx / d) * f; b.vy -= (dy / d) * f;
      }
    }
    for (const p of ps) {
      // keep every particle near its own steady speed
      const sp = Math.hypot(p.vx, p.vy) || 1, want = p.kind === 'H2O' ? 44 : 36, k = 1 + (want / sp - 1) * Math.min(1, dt * 3);
      p.vx *= k; p.vy *= k;
      p.x += p.vx * dt; p.y += p.vy * dt; p.cool -= dt;
      const r = LOOK[p.kind].r;
      if (p.x < r) { p.x = r; p.vx = Math.abs(p.vx); } else if (p.x > BOX.w - r) { p.x = BOX.w - r; p.vx = -Math.abs(p.vx); }
      if (p.y < r) { p.y = r; p.vy = Math.abs(p.vy); } else if (p.y > BOX.h - r) { p.y = BOX.h - r; p.vy = -Math.abs(p.vy); }
    }
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], b = ps[j], dx = b.x - a.x, dy = b.y - a.y, min = LOOK[a.kind].r + LOOK[b.kind].r, d = Math.hypot(dx, dy);
      if (d >= min || d === 0) continue;
      const nx = dx / d, ny = dy / d, push = (min - d) / 2;
      a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rel < 0) { a.vx += rel * nx; a.vy += rel * ny; b.vx -= rel * nx; b.vy -= rel * ny; }
      if (a.cool > 0 || b.cool > 0) continue;
      for (const r of RULES) {
        const fwd = a.kind === r.donor && b.kind === r.acceptor, rev = b.kind === r.donor && a.kind === r.acceptor;
        if (!fwd && !rev) continue;
        if (this.rnd() < r.p) {
          const don = fwd ? a : b, acc = fwd ? b : a;
          this.fx.push({ x0: don.x, y0: don.y, to: acc, t: 0 });
          don.kind = r.to[0]; acc.kind = r.to[1]; don.cool = acc.cool = 0.9;
          this.fired[r.id] = (this.fired[r.id] ?? 0) + 1;
          this.onRule(r.id);
        } else a.cool = b.cool = 0.25;
        break;
      }
    }
    for (const f of this.fx) f.t += dt;
    this.fx = this.fx.filter((f) => f.t < 0.9);
  }
}

const COL = { pos: '#5b9dff', neg: '#ff6f7d', mol: '#e9dfc6', water: 'rgba(150,178,235,0.22)' };

/** The lens as a screen component: the moving picture and a tally of the particles under it. */
export class AcidLens {
  readonly el: HTMLElement;
  readonly sim = new LensSim();
  private canvas: HTMLCanvasElement;
  private tally: HTMLElement;
  private raf = 0;
  private last = 0;
  private shown: Kind[] = [];
  private listeners = new Set<(id: string) => void>();

  constructor(counts: Counts, opts: { tally?: Kind[]; seed?: number } = {}) {
    this.canvas = h('canvas', { class: 'lens-canvas', role: 'img' }) as HTMLCanvasElement;
    this.tally = h('div', { class: 'lens-tally' });
    this.el = h('div', { class: 'lens' }, this.canvas, this.tally,
      h('p', { class: 'muted small', style: 'margin:0' }, L({ en: 'A model: a few particles, drawn very large. Blue is positive, red negative. The bright dot is a proton changing hands.', de: 'Ein Modell: wenige Teilchen, sehr groß gezeichnet. Blau ist positiv, rot negativ. Der helle Punkt ist ein Proton, das den Besitzer wechselt.' })));
    this.shown = opts.tally ?? [];
    this.sim.onRule = (id) => { this.drawTally(); this.listeners.forEach((f) => f(id)); };
    this.sim.reset(counts, opts.seed ?? 7);
    this.drawTally();
    this.raf = requestAnimationFrame(this.loop);
  }
  /** Called with the rule's id each time a proton changes hands. */
  onTransfer(f: (id: string) => void) { this.listeners.add(f); }
  add(kind: Kind, n: number) { this.sim.add(kind, n, true); this.drawTally(); }
  count(kind: Kind) { return this.sim.count(kind); }

  private drawTally() {
    this.tally.replaceChildren(...this.shown.map((k) => {
      const q = LOOK[k].q;
      return h('span', { class: 'lens-chip ' + (q > 0 ? 'pos' : q < 0 ? 'neg' : 'mol') }, LOOK[k].label, h('strong', null, String(this.sim.count(k))));
    }));
    this.canvas.setAttribute('aria-label', this.shown.map((k) => `${LOOK[k].label}: ${this.sim.count(k)}`).join(', '));
  }

  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000); this.last = now;
    for (let k = 0; k < 2; k++) this.sim.step(dt / 2);
    this.draw();
  };

  private draw() {
    const c = this.canvas, cssW = c.clientWidth || BOX.w, dpr = Math.min(window.devicePixelRatio || 1, 2), s = cssW / BOX.w;
    const W = Math.round(cssW * dpr), H = Math.round(BOX.h * s * dpr);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; c.style.height = `${BOX.h * s}px`; }
    const g = c.getContext('2d')!;
    g.setTransform(s * dpr, 0, 0, s * dpr, 0, 0);
    g.clearRect(0, 0, BOX.w, BOX.h);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const pass of [0, 1]) for (const p of this.sim.ps) {
      const lk = LOOK[p.kind], water = p.kind === 'H2O';
      if ((pass === 0) !== water) continue;
      const fresh = Math.max(0, p.cool) / 0.9;
      g.beginPath();
      if (lk.wide) g.roundRect(p.x - 25, p.y - 11, 50, 22, 11); else g.arc(p.x, p.y, lk.r, 0, Math.PI * 2);
      g.fillStyle = water ? COL.water : lk.q > 0 ? COL.pos : lk.q < 0 ? COL.neg : COL.mol;
      g.fill();
      if (fresh > 0 && !water) { g.lineWidth = 2.5; g.strokeStyle = `rgba(255,236,170,${fresh.toFixed(2)})`; g.stroke(); }
      g.font = `600 ${lk.wide ? 9 : water ? 9 : 10.5}px "Atkinson Hyperlegible Next", system-ui, sans-serif`;
      g.fillStyle = water ? 'rgba(210,222,250,0.75)' : '#0d1530';
      g.fillText(lk.label, p.x, p.y + 0.5);
    }
    for (const f of this.sim.fx) {
      const k = Math.min(1, f.t / 0.45), x = f.x0 + (f.to.x - f.x0) * k, y = f.y0 + (f.to.y - f.y0) * k, fade = f.t < 0.45 ? 1 : 1 - (f.t - 0.45) / 0.45;
      g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fillStyle = `rgba(255,236,170,${(0.28 * fade).toFixed(2)})`; g.fill();
      g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fillStyle = `rgba(255,248,225,${fade.toFixed(2)})`; g.fill();
    }
  }

  dispose() { cancelAnimationFrame(this.raf); this.listeners.clear(); }
}
