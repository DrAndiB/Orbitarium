// The pH Bench in 3D (units 26–30): one beaker with a pH probe in it and, when asked for, a burette above it. The
// screen component (acidBenchUI.ts) does the chemistry and tells this stage how full the beaker is, what colour the
// indicator gives the solution and how much is left in the burette. One scene unit is about 3 cm.
import * as THREE from 'three';
import { Stage3D } from './stage';

const R = 1.15, H = 2.5;          // beaker, inside
const FULL = 260;                 // mL at the brim
const B_Y = 3.15, B_H = 2.7, B_R = 0.11;   // burette: lower end, length, radius

export class AcidBenchStage extends Stage3D {
  private liquid: THREE.Mesh;
  private target = new THREE.Color(0xa9c4ef);
  private opacity = 0.4;
  private level = 0.5;
  private want = 0.5;
  private titrant?: THREE.Mesh;
  private left = 1;
  private drops: { m: THREE.Mesh; t: number }[] = [];

  constructor(host: HTMLElement, burette = false) {
    super(host, { distance: burette ? 11.5 : 8.2, fov: 34, autoRotate: false, minDistance: 6, maxDistance: 16 });
    const cy = burette ? 2.7 : 1.25;
    this.camera.position.set(0.8, cy + 1.5, burette ? 11.5 : 8.2);
    this.controls.target.set(0, cy, 0);
    this.controls.minPolarAngle = 1.0; this.controls.maxPolarAngle = 1.62;
    const glass = new THREE.MeshStandardMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.16, roughness: 0.1, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
    const metal = new THREE.MeshStandardMaterial({ color: 0x8b93a8, roughness: 0.45, metalness: 0.6 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x232b47, roughness: 0.9 });
    const add = (m: THREE.Object3D, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); this.root.add(m); return m; };
    add(new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.12, 64), dark), 0, -0.07, 0);
    add(new THREE.Mesh(new THREE.CylinderGeometry(R + 0.04, R + 0.04, H, 56, 1, true), glass), 0, H / 2, 0);
    add(new THREE.Mesh(new THREE.CylinderGeometry(R + 0.04, R + 0.04, 0.05, 56), glass), 0, 0.025, 0);
    const rim = add(new THREE.Mesh(new THREE.TorusGeometry(R + 0.05, 0.035, 10, 56), new THREE.MeshStandardMaterial({ color: 0xdfe9ff, transparent: true, opacity: 0.55 })), 0, H, 0);
    rim.rotation.x = Math.PI / 2;
    // graduation marks every 50 mL
    for (let mL = 50; mL <= 200; mL += 50) {
      const tick = add(new THREE.Mesh(new THREE.TorusGeometry(R + 0.045, 0.012, 6, 24, 0.5), new THREE.MeshBasicMaterial({ color: 0xe9e2d0, transparent: true, opacity: 0.6 })), 0, 0.05 + (mL / FULL) * H, 0);
      tick.rotation.x = Math.PI / 2; tick.rotation.z = -1.82;
    }
    this.liquid = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 1, 56), new THREE.MeshStandardMaterial({ color: 0xa9c4ef, transparent: true, opacity: 0.4, roughness: 0.25 }));
    this.liquid.renderOrder = 1;
    this.root.add(this.liquid);
    // the pH probe: a glass rod with a dark head, leaning on the rim, and its cable
    const probe = new THREE.Group();
    probe.add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.9, 16), new THREE.MeshStandardMaterial({ color: 0xe6ecff, transparent: true, opacity: 0.75, roughness: 0.2 })));
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.6, 16), dark); head.position.y = 1.6; probe.add(head);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffc15e, emissive: 0xffc15e, emissiveIntensity: 0.4 })); bulb.position.y = -1.45; probe.add(bulb);
    probe.rotation.z = -0.24; add(probe, 0.62, 1.72, 0.25);
    if (burette) {
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.4, 12), metal), -1.9, 3.2, -0.5);
      add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 1.1), metal), -1.6, 0.06, -0.5);
      const arm = add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.0, 8), metal), -0.95, B_Y + B_H * 0.55, -0.25);
      arm.rotation.z = Math.PI / 2; arm.rotation.y = 0.26;
      add(new THREE.Mesh(new THREE.CylinderGeometry(B_R + 0.02, B_R + 0.02, B_H, 20, 1, true), glass), 0, B_Y + B_H / 2, 0);
      add(new THREE.Mesh(new THREE.ConeGeometry(B_R + 0.02, 0.45, 16, 1, true), glass), 0, B_Y - 0.22, 0).rotation.x = Math.PI;
      add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.09), new THREE.MeshStandardMaterial({ color: 0xffc15e, roughness: 0.5 })), 0, B_Y + 0.02, 0);
      this.titrant = new THREE.Mesh(new THREE.CylinderGeometry(B_R, B_R, 1, 20), new THREE.MeshStandardMaterial({ color: 0xbcd2f5, transparent: true, opacity: 0.7 }));
      this.root.add(this.titrant);
    }
    this.place();
  }

  /** How full the beaker is (mL) and the colour and opacity the indicator gives it. */
  set(mL: number, color: number, opacity: number) {
    this.want = Math.max(0.03, Math.min(1, mL / FULL));
    this.target.setHex(color); this.opacity = opacity;
  }
  /** Fraction of the burette still filled, and a drop falling if something was let out. */
  setBurette(left: number, drip: boolean) {
    this.left = Math.max(0, Math.min(1, left));
    if (!drip || this.reducedMotion) return;
    for (let k = 0; k < 3; k++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.9 }));
      this.root.add(m); this.drops.push({ m, t: -k * 0.16 });
    }
  }

  private place() {
    const hgt = this.level * H;
    this.liquid.scale.y = hgt; this.liquid.position.y = 0.05 + hgt / 2;
    if (this.titrant) { const t = Math.max(0.001, this.left) * (B_H - 0.1); this.titrant.scale.y = t; this.titrant.position.y = B_Y + 0.05 + t / 2; this.titrant.visible = this.left > 0.002; }
  }

  protected tick(dt: number) {
    const k = Math.min(1, dt * 4), mat = this.liquid.material as THREE.MeshStandardMaterial;
    this.level += (this.want - this.level) * k;
    mat.color.lerp(this.target, k); mat.opacity += (this.opacity - mat.opacity) * k;
    this.place();
    const top = 0.05 + this.level * H;
    for (const d of this.drops) {
      d.t += dt;
      d.m.visible = d.t >= 0;
      d.m.position.set(0, Math.max(top, B_Y - 0.45 - 9 * Math.max(0, d.t) ** 2), 0);
      if (d.m.position.y <= top) { this.root.remove(d.m); d.m.geometry.dispose(); (d.m.material as THREE.Material).dispose(); d.t = 99; }
    }
    this.drops = this.drops.filter((d) => d.t < 99);
  }
}
