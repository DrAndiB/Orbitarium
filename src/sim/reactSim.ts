// The Reaction Box's model (units 21–25), without any drawing: hard spheres in the Particle Box's box that bounce
// elastically and react when a collision is hard enough. Testable on its own (tools: npx tsx).
//
// What is real and what is a model:
// - Speeds follow the temperature (each velocity component has the spread √(kT/M)); the walls keep them there.
// - A reactant pair reacts if the energy along the line of centres, ½·μ·v_n², is at least the barrier. For thermal
//   speeds the share of such collisions is e^(−Ea/RT): the box reproduces the textbook fraction by itself.
// - h2o2 uses a barrier scaled down (real Ea ÷ 6), or nothing would ever happen among 40 particles.
// - n2o4: two NO₂ that collide join with a fixed probability; each N₂O₄ falls apart with a rate constant k(T)
//   (Arrhenius, 55 kJ/mol) that does not depend on collisions. The two constants are tuned (see TUNE) so that the box
//   holds about one third NO₂ particles at 25 °C; how the mixture shifts with temperature and volume then follows.
import { KINETICS, R, kelvin, type ReactId } from '../content/kinetics';

// Half sizes of the box: the same box as the Particle Box (particleBox.ts exports the same numbers; they are
// repeated here so that the model can be loaded without three.js).
export const HX = 2.7, HY = 3.1, HZ = 2.7;

export const CAP = 100;
/** fixed physics step in model seconds */
export const STEP = 1 / 120;
const MAX_STEPS = 10;   // room for the Fast speed (4 times) at 60 frames a second
/** spread of one velocity component for a particle of 40 g/mol at 25 °C (it then crosses the box in 2–3 s) */
const SIGMA0 = 1.4;
const T0 = 298.15;

export interface KindDef {
  id: string;
  /** plain formula, e.g. 'NO2' */
  formula: string;
  name: { en: string; de: string };
  /** molar mass, g/mol */
  M: number;
  /** radius of the collision sphere in box units */
  r: number;
  color: number;
  /** drawn as two joined spheres (N₂O₄: two NO₂ stuck together) */
  double?: boolean;
  /** a catalyst particle: bounces, never changes */
  catalyst?: boolean;
}

/** Colours: one hue per substance (red and blue stay reserved for charges; the iodide ion is an anion, so it is red). */
export const KINDS: Record<ReactId, KindDef[]> = {
  'no-o3': [
    { id: 'NO', formula: 'NO', name: { en: 'nitric oxide', de: 'Stickstoffmonoxid' }, M: 30.01, r: 0.25, color: 0x4fc9a4 },
    { id: 'O3', formula: 'O3', name: { en: 'ozone', de: 'Ozon' }, M: 48.0, r: 0.3, color: 0xf0cf4a },
    { id: 'NO2', formula: 'NO2', name: { en: 'nitrogen dioxide', de: 'Stickstoffdioxid' }, M: 46.01, r: 0.29, color: 0xc8742f },
    { id: 'O2', formula: 'O2', name: { en: 'oxygen', de: 'Sauerstoff' }, M: 32.0, r: 0.25, color: 0xd9deea },
  ],
  h2o2: [
    { id: 'H2O2', formula: 'H2O2', name: { en: 'hydrogen peroxide', de: 'Wasserstoffperoxid' }, M: 34.01, r: 0.29, color: 0xf0cf4a },
    { id: 'H2O', formula: 'H2O', name: { en: 'water', de: 'Wasser' }, M: 18.02, r: 0.23, color: 0x4fc9a4 },
    { id: 'O2', formula: 'O2', name: { en: 'oxygen', de: 'Sauerstoff' }, M: 32.0, r: 0.25, color: 0xd9deea },
    { id: 'cat', formula: '', name: { en: 'catalyst', de: 'Katalysator' }, M: 300, r: 0.4, color: 0x9aa3bf, catalyst: true },
  ],
  n2o4: [
    { id: 'NO2', formula: 'NO2', name: { en: 'nitrogen dioxide (brown)', de: 'Stickstoffdioxid (braun)' }, M: 46.01, r: 0.4, color: 0xc8742f },
    { id: 'N2O4', formula: 'N2O4', name: { en: 'dinitrogen tetroxide (colourless)', de: 'Distickstofftetroxid (farblos)' }, M: 92.01, r: 0.5, color: 0xe9e4d4, double: true },
  ],
};

/**
 * Tuning of the reversible reaction. Measured with 40 NO₂ in the full box: about 8 NO₂ + 16 N₂O₄ at 25 °C,
 * 2 + 19 at −20 °C, 33 + 3 at 100 °C; half the volume at 25 °C: about 6 + 17. Steady after roughly 15 s.
 */
export const TUNE = {
  /** chance that two NO₂ that collide stay together */
  join: 0.25,
  /** rate constant for N₂O₄ falling apart at 25 °C, per model second */
  k25: 0.024,
  /** Arrhenius barrier for falling apart, kJ/mol (close to the 55.3 kJ/mol the pairing releases) */
  eaSplit: 55,
  /** the "model catalyst" multiplies both directions by this */
  catalyst: 4,
};
/** largest drift of the averaged NO₂ count between two successive 6 s that still counts as steady */
export const STEADY_DRIFT = 2;
/** the real barrier is divided by this in the h2o2 box */
export const H2O2_SCALE = 6;
/** the what-if barrier is used unscaled up to this value, kJ/mol */
export const BARRIER_CLAMP = 30;

export interface SimSetup {
  reaction: ReactId;
  /** particles of each reactant (n2o4: NO₂, or half as many N₂O₄) */
  amount: number;
  start: 'reactants' | 'products';
  /** °C */
  temp: number;
  /** 1 or 0.5 */
  volume: number;
  /** what-if barrier in kJ/mol, or null for the reaction's own */
  barrier: number | null;
  /** catalyst id (h2o2: iodide / platinum / catalase; n2o4: 'model'), or null */
  catalyst: string | null;
}

export type SimEvent =
  /** a reactant pair collided and bounced */
  | { type: 'bounce'; x: number; y: number; z: number }
  | { type: 'reacted'; direction: 'forward' | 'reverse'; x: number; y: number; z: number }
  | { type: 'collisions'; total: number; successful: number }
  | { type: 'half'; seconds: number }
  | { type: 'usedUp'; seconds: number }
  | { type: 'steady'; counts: number[] };

let seed = 0;
let rand: () => number = Math.random;
/** For tests: a repeatable random source (mulberry32). Pass null for Math.random. */
export function setSeed(s: number | null) {
  if (s === null) { rand = Math.random; return; }
  seed = s >>> 0;
  rand = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const gauss = () => { let u = 0; while (u < 1e-12) u = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand()); };

/** The barrier the box uses, kJ/mol (h2o2: the real or what-if value ÷ 6; otherwise a what-if value counts as set, up to 30). */
export function boxBarrier(s: Pick<SimSetup, 'reaction' | 'barrier' | 'catalyst'>): number {
  const k = KINETICS[s.reaction];
  // a what-if barrier: h2o2 keeps its scale (or the real 75 would react and a what-if 74 would not); otherwise as set, up to 30
  if (s.barrier !== null) return s.reaction === 'h2o2' ? Math.max(0, s.barrier) / H2O2_SCALE : Math.min(BARRIER_CLAMP, Math.max(0, s.barrier));
  if (s.reaction === 'h2o2') return (k.catalysts.find((c) => c.id === s.catalyst)?.ea ?? k.ea) / H2O2_SCALE;
  return k.ea;
}
/** The barrier the panels talk about, kJ/mol (what-if: as set; else the measured value, with the catalyst's if one is on). */
export function realBarrier(s: Pick<SimSetup, 'reaction' | 'barrier' | 'catalyst'>): number {
  if (s.barrier !== null) return Math.max(0, s.barrier);
  const k = KINETICS[s.reaction];
  return k.catalysts.find((c) => c.id === s.catalyst)?.ea ?? k.ea;
}
/** Rate constant for N₂O₄ falling apart, per model second, at T in °C. */
export const kSplit = (celsius: number, catalyst = false) =>
  TUNE.k25 * Math.exp((-TUNE.eaSplit * 1000 / R) * (1 / kelvin(celsius) - 1 / T0)) * (catalyst ? TUNE.catalyst : 1);

export class ReactSim {
  n = 0;
  readonly x = new Float64Array(CAP); readonly y = new Float64Array(CAP); readonly z = new Float64Array(CAP);
  readonly vx = new Float64Array(CAP); readonly vy = new Float64Array(CAP); readonly vz = new Float64Array(CAP);
  /** axis of a double particle (and its slow tumbling) */
  readonly ax = new Float64Array(CAP); readonly ay = new Float64Array(CAP); readonly az = new Float64Array(CAP);
  private readonly wx = new Float64Array(CAP); private readonly wy = new Float64Array(CAP); private readonly wz = new Float64Array(CAP);
  readonly kind = new Int8Array(CAP);
  /** model time at which the particle was made or changed (−10: there from the start) */
  readonly born = new Float64Array(CAP);
  kinds: KindDef[] = KINDS['no-o3'];
  setup: SimSetup = { reaction: 'no-o3', amount: 20, start: 'reactants', temp: 25, volume: 1, barrier: null, catalyst: null };
  /** model seconds since the last start */
  time = 0;
  /** collisions between reactant partners since the last start, and how many of them reacted */
  collisions = 0;
  successful = 0;
  forward = 0;
  reverse = 0;
  /** every collision of any two particles since the last start */
  allCollisions = 0;
  /** particles per kind */
  readonly counts: number[] = [0, 0, 0, 0];
  /** height of the lid (the piston): HY for the full box, 0 for half the volume */
  top = HY;
  /** amounts over time, sampled four times a model second: t, then one count per kind */
  readonly history: number[][] = [];
  events: SimEvent[] = [];
  private acc = 0;
  private sampleAt = 0;
  private startCount = 0;
  private halfDone = false;
  private usedDone = false;
  private steadyDone = false;
  private steadyFrom = 0;
  private steadyHeld = 0;
  private eps = 0;
  private kT = SIGMA0 * SIGMA0 * 40;
  private pendingO2: number[] = [];
  private dead = false;

  constructor() { this.start({}); }

  /** Fill the box anew. */
  start(s: Partial<SimSetup>) {
    this.setup = { ...this.setup, ...s };
    const su = this.setup;
    this.kinds = KINDS[su.reaction];
    this.n = 0; this.time = 0; this.acc = 0; this.sampleAt = 0;
    this.collisions = 0; this.successful = 0; this.forward = 0; this.reverse = 0; this.allCollisions = 0;
    this.history.length = 0; this.events = [];
    this.halfDone = false; this.usedDone = false;
    this.top = HY * (2 * su.volume - 1);
    this.refreshParams();
    const a = Math.max(2, Math.min(40, Math.round(su.amount)));
    if (su.reaction === 'no-o3') { for (let i = 0; i < a; i++) this.add(0); for (let i = 0; i < a; i++) this.add(1); }
    else if (su.reaction === 'h2o2') { for (let i = 0; i < a; i++) this.add(0); this.syncCatalyst(); }
    else if (su.start === 'products') for (let i = 0; i < Math.round(a / 2); i++) this.add(1);
    else for (let i = 0; i < a; i++) this.add(0);
    this.startCount = a;
    this.rearm();
    this.count();
    this.sample();
  }

  private refreshParams() {
    const su = this.setup, T = kelvin(su.temp);
    this.kT = SIGMA0 * SIGMA0 * 40 * (T / T0);
    this.eps = (boxBarrier(su) * 1000) / (R * T);
  }

  private sigma(k: number) { return Math.sqrt(this.kT / this.kinds[k].M); }

  /** Add one particle of a kind at a free place, with a thermal velocity. Returns its index, or −1 if the box is full. */
  private add(k: number, at?: [number, number, number]): number {
    if (this.n >= CAP) return -1;
    const i = this.n, r = this.kinds[k].r;
    const { x, y, z } = this;
    if (at) { x[i] = at[0]; y[i] = at[1]; z[i] = at[2]; }
    else {
      for (let tries = 0; tries < 60; tries++) {
        x[i] = (rand() * 2 - 1) * (HX - r);
        y[i] = -HY + r + rand() * (this.top + HY - 2 * r);
        z[i] = (rand() * 2 - 1) * (HZ - r);
        let ok = true;
        for (let j = 0; j < i && ok; j++) {
          const rr = r + this.kinds[this.kind[j]].r + 0.03;
          ok = (x[i] - x[j]) ** 2 + (y[i] - y[j]) ** 2 + (z[i] - z[j]) ** 2 >= rr * rr;
        }
        if (ok) break;
      }
    }
    this.kind[i] = k;
    const s = this.sigma(k);
    this.vx[i] = s * gauss(); this.vy[i] = s * gauss(); this.vz[i] = s * gauss();
    this.spin(i);
    this.born[i] = this.time > 0 ? this.time : -10;
    this.n++;
    return i;
  }

  private spin(i: number, nx?: number, ny?: number, nz?: number) {
    if (nx === undefined) {
      let a = gauss(), b = gauss(), c = gauss();
      const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
      this.ax[i] = a; this.ay[i] = b; this.az[i] = c;
    } else { this.ax[i] = nx; this.ay[i] = ny!; this.az[i] = nz!; }
    this.wx[i] = 0.7 * gauss(); this.wy[i] = 0.7 * gauss(); this.wz[i] = 0.7 * gauss();
  }

  private remove(i: number) {
    const l = --this.n;
    if (i === l) return;
    for (const a of [this.x, this.y, this.z, this.vx, this.vy, this.vz, this.ax, this.ay, this.az, this.wx, this.wy, this.wz, this.born]) a[i] = a[l];
    this.kind[i] = this.kind[l];
  }

  private count() {
    const c = this.counts;
    c[0] = c[1] = c[2] = c[3] = 0;
    for (let i = 0; i < this.n; i++) c[this.kind[i]]++;
  }

  private sample() {
    const row = [this.time];
    for (let k = 0; k < this.kinds.length; k++) if (!this.kinds[k].catalyst) row.push(this.counts[k]);
    this.history.push(row);
    // long runs: thin out the older half
    if (this.history.length > 720) { const h = this.history; let w = 0; for (let r = 0; r < h.length; r++) if (r >= 360 || r % 2 === 0) h[w++] = h[r]; h.length = w; }
  }

  /** Any change of the conditions: the steady-state watch starts over. */
  private rearm() { this.steadyDone = false; this.steadyFrom = this.time; this.steadyHeld = 0; }

  // ---------- changes while it runs ----------

  setTemp(celsius: number) {
    const f = Math.sqrt(kelvin(celsius) / kelvin(this.setup.temp));
    this.setup.temp = celsius;
    for (let i = 0; i < this.n; i++) { this.vx[i] *= f; this.vy[i] *= f; this.vz[i] *= f; }
    this.refreshParams();
    this.rearm();
  }

  setBarrier(kJ: number | null) { this.setup.barrier = kJ; this.refreshParams(); this.rearm(); }

  setCatalyst(id: string | null) {
    this.setup.catalyst = id;
    this.refreshParams();
    if (this.setup.reaction === 'h2o2') { this.syncCatalyst(); this.count(); }
    this.rearm();
  }

  /** h2o2: three catalyst particles in the box while a catalyst is on. */
  private syncCatalyst() {
    const want = this.setup.catalyst ? 3 : 0;
    let have = 0;
    for (let i = this.n - 1; i >= 0; i--) if (this.kind[i] === 3) { if (have >= want) this.remove(i); else have++; }
    for (; have < want; have++) this.add(3);
  }

  /** 1: the full box; 0.5: the lid comes down to half the height (moveLid animates it). */
  setVolume(f: number) { this.setup.volume = f; this.rearm(); }

  /** n2o4: put in more NO₂. Returns how many went in. */
  addNO2(count: number): number {
    if (this.setup.reaction !== 'n2o4') return 0;
    let done = 0;
    for (let i = 0; i < count; i++) {
      // never more than 90 NO₂ worth of particles
      if (this.counts[0] + 2 * this.counts[1] + done >= 90 || this.add(0) < 0) break;
      done++;
    }
    this.count();
    this.rearm();
    return done;
  }

  /** The lid follows the chosen volume (real seconds, also while paused); particles are pushed along. */
  moveLid(dt: number, instant = false): boolean {
    const target = HY * (2 * this.setup.volume - 1);
    if (this.top === target) return false;
    const d = instant ? Infinity : (HY * dt) / 0.9;
    this.top = this.top < target ? Math.min(target, this.top + d) : Math.max(target, this.top - d);
    for (let i = 0; i < this.n; i++) {
      const lim = this.top - this.kinds[this.kind[i]].r;
      if (this.y[i] > lim) { this.y[i] = lim; this.vy[i] = -Math.abs(this.vy[i]); }
    }
    return true;
  }

  // ---------- the clock ----------

  /** Advance by dt model seconds (the caller multiplies the frame time by the speed factor). */
  advance(dt: number) {
    this.acc = Math.min(this.acc + dt, MAX_STEPS * STEP);
    while (this.acc >= STEP) { this.step(STEP); this.acc -= STEP; }
  }

  /** For tests: run a number of model seconds at once. */
  run(seconds: number) { for (let k = Math.round(seconds / STEP); k > 0; k--) this.step(STEP); }

  private step(h: number) {
    const { x, y, z, vx, vy, vz, kind, kinds } = this;
    const su = this.setup, rx = su.reaction;
    let n = this.n;
    this.time += h;
    for (let i = 0; i < n; i++) {
      x[i] += vx[i] * h; y[i] += vy[i] * h; z[i] += vz[i] * h;
      const kd = kinds[kind[i]], r = kd.r;
      const wx = HX - r, wz = HZ - r, lo = -HY + r, hi = this.top - r;
      let hit = 0;
      if (x[i] > wx) { x[i] = 2 * wx - x[i]; vx[i] = -Math.abs(vx[i]); hit = 1; } else if (x[i] < -wx) { x[i] = -2 * wx - x[i]; vx[i] = Math.abs(vx[i]); hit = 1; }
      if (y[i] > hi) { y[i] = Math.max(lo, 2 * hi - y[i]); vy[i] = -Math.abs(vy[i]); hit = 2; } else if (y[i] < lo) { y[i] = 2 * lo - y[i]; vy[i] = Math.abs(vy[i]); hit = 2; }
      if (z[i] > wz) { z[i] = 2 * wz - z[i]; vz[i] = -Math.abs(vz[i]); hit = 3; } else if (z[i] < -wz) { z[i] = -2 * wz - z[i]; vz[i] = Math.abs(vz[i]); hit = 3; }
      // The walls are the thermostat: every second bounce off a wall, the particle leaves with a fresh speed for
      // the box's temperature (a wall at that temperature). A thermostat that rescales the whole box instead
      // would pin the total energy and thin out the fast tail, and with it the share of successful collisions.
      if (hit && rand() < 0.5) {
        const s = Math.sqrt(this.kT / kd.M), out = s * Math.sqrt(-2 * Math.log(Math.max(1e-12, rand())));
        const a = s * gauss(), b = s * gauss();
        if (hit === 1) { vx[i] = vx[i] < 0 ? -out : out; vy[i] = a; vz[i] = b; }
        else if (hit === 2) { vy[i] = vy[i] < 0 ? -out : out; vx[i] = a; vz[i] = b; }
        else { vz[i] = vz[i] < 0 ? -out : out; vx[i] = a; vy[i] = b; }
      }
      if (kd.double) {
        // slow tumbling of the pair's axis
        const a = this.ax[i], b = this.ay[i], c = this.az[i], p = this.wx[i], q = this.wy[i], s = this.wz[i];
        let na = a + (q * c - s * b) * h, nb = b + (s * a - p * c) * h, nc = c + (p * b - q * a) * h;
        const l = Math.hypot(na, nb, nc) || 1; na /= l; nb /= l; nc /= l;
        this.ax[i] = na; this.ay[i] = nb; this.az[i] = nc;
      }
    }
    let changed = false;
    this.dead = false;
    for (let i = 0; i < n; i++) {
      if (kind[i] < 0) continue;
      for (let j = i + 1; j < n; j++) {
        if (kind[j] < 0) continue;
        const ki = kinds[kind[i]], kj = kinds[kind[j]];
        const rr = ki.r + kj.r;
        const dx = x[i] - x[j];
        if (dx > rr || dx < -rr) continue;
        const dy = y[i] - y[j], dz = z[i] - z[j];
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= rr * rr || d2 < 1e-12) continue;
        const d = Math.sqrt(d2);
        let nx = dx / d, ny = dy / d, nz = dz / d;
        const ux = vx[i] - vx[j], uy = vy[i] - vy[j], uz = vz[i] - vz[j];
        let rel = ux * nx + uy * ny + uz * nz;
        const push = (rr - d) / 2;
        x[i] += nx * push; y[i] += ny * push; z[i] += nz * push;
        x[j] -= nx * push; y[j] -= ny * push; z[j] -= nz * push;
        if (rel >= 0) continue;
        // The step noticed the pair a little after they touched. Go back to the moment of contact for the line of
        // centres: without this, glancing hits look weaker than they were and too few collisions reach the barrier.
        const u2 = ux * ux + uy * uy + uz * uz, bq = dx * ux + dy * uy + dz * uz;
        const back = (bq + Math.sqrt(bq * bq + u2 * (rr * rr - d2))) / u2;
        if (back > 0 && back < 3 * h) {
          nx = (dx - ux * back) / rr; ny = (dy - uy * back) / rr; nz = (dz - uz * back) / rr;
          rel = ux * nx + uy * ny + uz * nz;
          if (rel >= 0) continue;
        }
        this.allCollisions++;
        const mi = ki.M, mj = kj.M;
        const a = kind[i], b = kind[j];
        const pair = rx === 'no-o3' ? (a === 0 && b === 1) || (a === 1 && b === 0) : a === 0 && b === 0;
        let reacts = false;
        if (pair) {
          this.collisions++;
          if (rx === 'n2o4') reacts = rand() < TUNE.join * (su.catalyst ? TUNE.catalyst : 1);
          else reacts = (0.5 * ((mi * mj) / (mi + mj)) * rel * rel) / this.kT >= this.eps;
          if (this.collisions % 25 === 0) this.events.push({ type: 'collisions', total: this.collisions, successful: this.successful + (reacts ? 1 : 0) });
        }
        const cx = x[j] + (dx * kj.r) / rr, cy = y[j] + (dy * kj.r) / rr, cz = z[j] + (dz * kj.r) / rr;
        if (reacts && rx === 'n2o4') {
          // the two stay together: one particle at the centre of mass, its axis along the line of the collision
          x[i] = (x[i] + x[j]) / 2; y[i] = (y[i] + y[j]) / 2; z[i] = (z[i] + z[j]) / 2;
          vx[i] = (vx[i] + vx[j]) / 2; vy[i] = (vy[i] + vy[j]) / 2; vz[i] = (vz[i] + vz[j]) / 2;
          kind[i] = 1; this.born[i] = this.time; this.spin(i, nx, ny, nz);
          kind[j] = -1; this.dead = true;
        } else {
          const pi = (2 * mj * rel) / (mi + mj), pj = (2 * mi * rel) / (mi + mj);
          vx[i] -= pi * nx; vy[i] -= pi * ny; vz[i] -= pi * nz;
          vx[j] += pj * nx; vy[j] += pj * ny; vz[j] += pj * nz;
          if (reacts) {
            if (rx === 'no-o3') { this.become(i, a === 0 ? 2 : 3); this.become(j, b === 0 ? 2 : 3); }
            else { this.become(i, 1); this.become(j, 1); this.pendingO2.push(cx, cy, cz, nx, ny, nz); }
          }
        }
        if (reacts) {
          this.successful++; this.forward++; changed = true;
          this.events.push({ type: 'reacted', direction: 'forward', x: cx, y: cy, z: cz });
          if (kind[i] < 0 || kind[i] !== a) break;   // i is something else now: its other partners wait for the next step
        } else if (pair) this.events.push({ type: 'bounce', x: cx, y: cy, z: cz });
      }
    }
    if (this.dead) { for (let i = n - 1; i >= 0; i--) if (kind[i] < 0) this.remove(i); n = this.n; }
    // h2o2: the oxygen molecule appears beside the two new water molecules and moves off sideways
    if (this.pendingO2.length) {
      const p = this.pendingO2;
      for (let q = 0; q < p.length; q += 6) {
        // a direction at right angles to the line of the collision
        let ux = gauss(), uy = gauss(), uz = gauss();
        const dot = ux * p[q + 3] + uy * p[q + 4] + uz * p[q + 5];
        ux -= dot * p[q + 3]; uy -= dot * p[q + 4]; uz -= dot * p[q + 5];
        const l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l;
        const off = 0.5, r = kinds[2].r;
        const clampTo = (v: number, lim: number) => Math.max(-lim, Math.min(lim, v));
        const k = this.add(2, [clampTo(p[q] + off * ux, HX - r), Math.max(-HY + r, Math.min(this.top - r, p[q + 1] + off * uy)), clampTo(p[q + 2] + off * uz, HZ - r)]);
        if (k >= 0) { const s = this.sigma(2) * 1.2; vx[k] = s * ux; vy[k] = s * uy; vz[k] = s * uz; }
      }
      p.length = 0; n = this.n;
    }
    // n2o4: each pair falls apart by itself, with the rate constant k(T)
    if (rx === 'n2o4') {
      const pSplit = kSplit(su.temp, !!su.catalyst) * h;
      for (let i = n - 1; i >= 0; i--) {
        if (kind[i] !== 1 || this.n >= CAP || rand() >= pSplit) continue;
        const nx = this.ax[i], ny = this.ay[i], nz = this.az[i];
        const r = kinds[0].r + 0.01, s = Math.sqrt(this.kT / (2 * kinds[0].M));
        let ux = s * gauss(), uy = s * gauss(), uz = s * gauss();
        // the two halves move apart along the axis
        const along = ux * nx + uy * ny + uz * nz;
        if (along < 0) { ux -= 2 * along * nx; uy -= 2 * along * ny; uz -= 2 * along * nz; }
        const cx = x[i], cy = y[i], cz = z[i], wx = vx[i], wy = vy[i], wz = vz[i];
        const j = this.n++;
        kind[i] = 0; kind[j] = 0;
        x[i] = cx + r * nx; y[i] = cy + r * ny; z[i] = cz + r * nz;
        x[j] = cx - r * nx; y[j] = cy - r * ny; z[j] = cz - r * nz;
        vx[i] = wx + ux; vy[i] = wy + uy; vz[i] = wz + uz;
        vx[j] = wx - ux; vy[j] = wy - uy; vz[j] = wz - uz;
        this.born[i] = this.born[j] = this.time;
        this.spin(i); this.spin(j);
        this.reverse++; changed = true;
        this.events.push({ type: 'reacted', direction: 'reverse', x: cx, y: cy, z: cz });
      }
    }
    if (changed) { this.count(); this.milestones(); }
    if (this.time >= this.sampleAt) {
      this.sampleAt += 0.25;
      this.sample();
      if (rx === 'n2o4') this.watchSteady();
    }
  }

  private become(i: number, k: number) {
    const f = Math.sqrt(this.kinds[this.kind[i]].M / this.kinds[k].M);
    this.vx[i] *= f; this.vy[i] *= f; this.vz[i] *= f;
    this.kind[i] = k; this.born[i] = this.time;
  }

  private milestones() {
    if (this.setup.reaction === 'n2o4') return;
    const left = this.counts[0];
    if (!this.halfDone && left <= this.startCount / 2) { this.halfDone = true; this.events.push({ type: 'half', seconds: this.time }); }
    // 'usedUp' fires when at most one particle in twenty is left: the very last pair can take minutes to meet
    if (!this.usedDone && left <= Math.max(1, Math.round(this.startCount / 20))) { this.usedDone = true; this.events.push({ type: 'usedUp', seconds: this.time }); }
  }

  /**
   * Steady: the NO₂ count, averaged over the last 6 s, is within STEADY_DRIFT of its average over the 6 s before
   * (single counts jump by 2 with every reaction, so averages are compared). It has to hold for a full second.
   */
  private watchSteady() {
    if (this.steadyDone || this.time - this.steadyFrom < 12) return;
    const h = this.history, t0 = this.time - 12, t1 = this.time - 6;
    let all = 0, nAll = 0, before = 0, nBefore = 0;
    for (let k = h.length - 1; k >= 0 && h[k][0] >= t0; k--) { if (h[k][0] >= t1) { all += h[k][1]; nAll++; } else { before += h[k][1]; nBefore++; } }
    if (nAll < 12 || nBefore < 12) return;
    if (Math.abs(all / nAll - before / nBefore) > STEADY_DRIFT) { this.steadyHeld = 0; return; }
    if (++this.steadyHeld < 4) return;
    this.steadyDone = true;
    // the counts reported are the average of the 6 s, as whole particles that add up
    const atoms = this.counts[0] + 2 * this.counts[1];
    const no2 = all / nAll;
    const n2o4 = Math.max(0, Math.min(Math.floor(atoms / 2), Math.round((atoms - no2) / 2)));
    this.events.push({ type: 'steady', counts: [atoms - 2 * n2o4, n2o4] });
  }
}
