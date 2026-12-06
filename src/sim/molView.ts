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
  show(shapes: (Shape | null)[], glow: (number[] | undefined)[] = []) {
    const two = !!shapes[1];
    let reach = 1;
    shapes.forEach((s, slot) => {
      const g = this.slots[slot];
      for (const c of [...g.children]) { g.remove(c); const m = c as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material)?.dispose(); }
      g.quaternion.identity();
      if (!s) return;
      const r = Math.max(...s.atoms.map((a) => Math.hypot(a.x, a.y, a.z))) + 0.6;
      reach = Math.max(reach, r);
      const lit = glow[slot] ? new Set(glow[slot]) : null, pos = s.atoms.map((a) => new THREE.Vector3(a.x, a.y, a.z));
      s.atoms.forEach((a, i) => {
        const on = !lit || lit.has(a.heavy);
        const mat = new THREE.MeshStandardMaterial({ color: COLOR[a.el] ?? 0xcccccc, roughness: 0.35, metalness: 0.05, transparent: !on, opacity: on ? 1 : 0.28 });
        if (lit && on) { mat.emissive.setHex(0xffb347); mat.emissiveIntensity = 0.35; }
        const ball = new THREE.Mesh(new THREE.SphereGeometry(SIZE[a.el] ?? 0.36, 24, 18), mat);
        ball.position.copy(pos[i]); g.add(ball);
      });
      for (const b of s.bonds) {
        const A = pos[b.a], B = pos[b.b], dir = B.clone().sub(A), len = dir.length(), mid = A.clone().add(B).multiplyScalar(0.5);
        const on = !lit || (lit.has(s.atoms[b.a].heavy) && lit.has(s.atoms[b.b].heavy));
        // a second stick for double (and, thinner, aromatic) bonds, set off inside the plane of the neighbours
        const other = s.bonds.find((o) => o !== b && (o.a === b.a || o.b === b.a || o.a === b.b || o.b === b.b));
        let side = new THREE.Vector3(0, 0, 1);
        if (other) { const p = pos[other.a === b.a || other.a === b.b ? other.b : other.a].clone().sub(mid); side = p.sub(dir.clone().multiplyScalar(p.dot(dir) / (len * len))).normalize(); }
        const sticks: [number, number][] = b.order === 2 ? [[0.07, -0.1], [0.07, 0.1]] : b.order === 3 ? [[0.06, -0.14], [0.06, 0], [0.06, 0.14]] : b.order === 1.5 ? [[0.085, 0], [0.04, 0.17]] : [[0.085, 0]];
        for (const [rad, off] of sticks) {
          const stick = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 12), new THREE.MeshStandardMaterial({ color: 0xb9c0d0, roughness: 0.5, transparent: !on, opacity: on ? 1 : 0.22 }));
          stick.position.copy(mid).add(side.clone().multiplyScalar(off)); stick.quaternion.setFromUnitVectors(UP, dir.clone().normalize()); g.add(stick);
        }
      }
    });
    this.slots[0].position.x = two ? -reach * 0.95 : 0; this.slots[1].position.x = two ? reach * 0.95 : 0;
    this.slots[1].visible = two; this.turnTo = null;
    const far = (two ? reach * 2.1 : reach * 1.15) / Math.tan((34 * Math.PI) / 360) * 0.72 + 2;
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
