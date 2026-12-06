// The Molecule Viewer in 3D (units 35–45): one or two ball-and-stick molecules that can be turned by hand. Carbon is
// dark grey, hydrogen white, oxygen red, nitrogen blue, the halogens green to brown (the usual model-kit colours).
// A group of atoms can be lit up; the second molecule can be turned on its own, in steps, to compare the two.
import * as THREE from 'three';
import { Stage3D } from './stage';
import type { Shape } from '../content/organic';

const COLOR: Record<string, number> = { C: 0x474d5c, H: 0xf1f3f8, O: 0xff5a5a, N: 0x5b8cff, F: 0xb6f07a, Cl: 0x45d17a, Br: 0xb5532a, I: 0x9b6bd6, S: 0xf2d24b };
const SIZE: Record<string, number> = { C: 0.36, H: 0.22, O: 0.34, N: 0.34, F: 0.3, Cl: 0.43, Br: 0.48, I: 0.52, S: 0.44 };
const UP = new THREE.Vector3(0, 1, 0);

export class MolStage extends Stage3D {
  private slots: THREE.Group[] = [new THREE.Group(), new THREE.Group()];
  private turnTo: THREE.Quaternion | null = null;

  constructor(host: HTMLElement) {
    super(host, { distance: 9, fov: 34, autoRotate: true, minDistance: 3, maxDistance: 30 });
    this.slots.forEach((g) => this.root.add(g));
  }

  /** Show molecules (one, or two side by side). `glow`: indices of heavy atoms to light up, with their hydrogens. */
  show(shapes: (Shape | null)[], glow: (number[] | undefined)[] = [], upright = false) {
    const two = !!shapes[1];
    let reach = 1, tall = 1;
    const wide: number[] = [1, 1];
    shapes.forEach((s, slot) => {
      const g = this.slots[slot];
      for (const c of [...g.children]) { g.remove(c); const m = c as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material)?.dispose(); }
      g.quaternion.identity();
      if (!s) return;
      // two different molecules stand upright side by side (their long axis vertical), so both fit the picture
      if (two && upright) g.rotation.z = Math.PI / 2;
      const r = Math.max(...s.atoms.map((a) => Math.hypot(a.x, a.y, a.z))) + 0.6;
      reach = Math.max(reach, r); tall = Math.max(tall, Math.max(...s.atoms.map((a) => Math.abs(a.x))) + 0.6);
      wide[slot] = upright ? Math.max(...s.atoms.map((a) => Math.hypot(a.y, a.z))) + 0.7 : r;
      const lit = glow[slot] ? new Set(glow[slot]) : null, pos = s.atoms.map((a) => new THREE.Vector3(a.x, a.y, a.z));
      s.atoms.forEach((a, i) => {
        const mat = new THREE.MeshStandardMaterial({ color: COLOR[a.el] ?? 0xcccccc, roughness: 0.35, metalness: 0.05 });
        const ball = new THREE.Mesh(new THREE.SphereGeometry(SIZE[a.el] ?? 0.36, 24, 18), mat);
        ball.position.copy(pos[i]); g.add(ball);
        if (lit?.has(a.heavy) && a.el !== 'H') {   // a soft amber halo marks the group; the atoms keep their colours
          const halo = new THREE.Mesh(new THREE.SphereGeometry((SIZE[a.el] ?? 0.36) * 1.75, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.3, depthWrite: false }));
          halo.position.copy(pos[i]); g.add(halo);
        }
      });
      for (const b of s.bonds) {
        const A = pos[b.a], B = pos[b.b], dir = B.clone().sub(A), len = dir.length(), mid = A.clone().add(B).multiplyScalar(0.5);
        // a second stick for double (and, thinner, aromatic) bonds, set off inside the plane of the neighbours
        const other = s.bonds.find((o) => o !== b && (o.a === b.a || o.b === b.a || o.a === b.b || o.b === b.b));
        let side = new THREE.Vector3(0, 0, 1);
        if (other) { const p = pos[other.a === b.a || other.a === b.b ? other.b : other.a].clone().sub(mid); side = p.sub(dir.clone().multiplyScalar(p.dot(dir) / (len * len))).normalize(); }
        const sticks: [number, number][] = b.order === 2 ? [[0.07, -0.1], [0.07, 0.1]] : b.order === 3 ? [[0.06, -0.14], [0.06, 0], [0.06, 0.14]] : b.order === 1.5 ? [[0.085, 0], [0.04, 0.17]] : [[0.085, 0]];
        for (const [rad, off] of sticks) {
          const stick = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 12), new THREE.MeshStandardMaterial({ color: 0xb9c0d0, roughness: 0.5 }));
          stick.position.copy(mid).add(side.clone().multiplyScalar(off)); stick.quaternion.setFromUnitVectors(UP, dir.clone().normalize()); g.add(stick);
        }
      }
    });
    const half = two ? wide[0] + wide[1] : reach;   // half the width of the whole picture
    this.slots[0].position.x = two ? -wide[1] : 0; this.slots[1].position.x = two ? wide[0] : 0;
    if (!(two && upright)) this.slots.forEach((g) => { g.rotation.set(0, 0, 0); });
    this.slots[1].visible = two; this.turnTo = null;
    const t = Math.tan((34 * Math.PI) / 360), far = Math.max(half / (t * 1.05), (two && upright ? tall : reach) / t) * 1.08 + 0.5;
    this.camera.position.setLength(far); this.controls.autoRotate = !two && !this.reducedMotion;
  }

  /** Turn the second molecule by a third of a turn about an axis (given in its own frame), smoothly. */
  turnSecond(axis: THREE.Vector3) {
    const base = this.turnTo ?? this.slots[1].quaternion.clone();
    this.turnTo = base.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axis.clone().normalize(), (2 * Math.PI) / 3));
    return this.turnTo.clone();
  }

  protected tick(dt: number) {
    if (this.turnTo) { this.slots[1].quaternion.slerp(this.turnTo, Math.min(1, dt * 7)); if (this.slots[1].quaternion.angleTo(this.turnTo) < 0.01) { this.slots[1].quaternion.copy(this.turnTo); this.turnTo = null; } }
  }
}
