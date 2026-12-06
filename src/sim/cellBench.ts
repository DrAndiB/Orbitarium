// The Cell Bench in 3D (units 31–34): one or two beakers, up to two metal electrodes, a salt bridge and a wire with
// electrons running along it. The screen component (cellBenchUI.ts) decides what happens; this stage shows it:
// which metals, how thick they are, what coats them, the colour of each solution, and the electron flow.
import * as THREE from 'three';
import { Stage3D } from './stage';

export type Layout = 'dip' | 'one' | 'two';
type Side = 0 | 1;
const H = 2.3, TOP = 3.9;

export class CellStage extends Stage3D {
  private x: [number, number];
  private rods: THREE.Mesh[] = [];
  private coats: THREE.Mesh[] = [];
  private liquids: THREE.Mesh[] = [];
  private want: { color: THREE.Color; op: number }[] = [];
  private bridge?: THREE.Object3D;
  private wire = new THREE.Group();
  private dots: THREE.Mesh[] = [];
  private flow = 0;
  private phase = 0;

  constructor(host: HTMLElement, private layout: Layout) {
    const far = layout === 'two' ? 11.5 : layout === 'one' ? 10.2 : 7.4;
    super(host, { distance: far, fov: 34, autoRotate: false, minDistance: 5, maxDistance: 16 });
    this.camera.position.set(0.8, layout === 'dip' ? 2.9 : 3.6, far);
    this.controls.target.set(0, layout === 'dip' ? 1.45 : 2.1, 0);
    this.controls.minPolarAngle = 1.0; this.controls.maxPolarAngle = 1.62;
    this.x = layout === 'two' ? [-1.65, 1.65] : layout === 'one' ? [-0.8, 0.8] : [0, 0];
    const glass = new THREE.MeshStandardMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.16, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false });
    const add = (m: THREE.Object3D, x = 0, y = 0, z = 0, to: THREE.Object3D = this.root) => { m.position.set(x, y, z); to.add(m); return m; };
    add(new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.12, 64), new THREE.MeshStandardMaterial({ color: 0x232b47, roughness: 0.9 })), 0, -0.07, 0);
    const beakers: [number, number][] = layout === 'two' ? [[-1.65, 1.08], [1.65, 1.08]] : [[0, layout === 'one' ? 1.75 : 1.25]];
    for (const [bx, r] of beakers) {
      add(new THREE.Mesh(new THREE.CylinderGeometry(r + 0.04, r + 0.04, H, 56, 1, true), glass), bx, H / 2, 0);
      add(new THREE.Mesh(new THREE.CylinderGeometry(r + 0.04, r + 0.04, 0.05, 56), glass), bx, 0.025, 0);
      const liq = new THREE.Mesh(new THREE.CylinderGeometry(r, r, H * 0.62, 56), new THREE.MeshStandardMaterial({ color: 0xa9c4ef, transparent: true, opacity: 0.3, roughness: 0.25, depthWrite: false }));
      liq.renderOrder = 1;   // coats are drawn after the liquid, so they stay visible through it
      add(liq, bx, 0.05 + H * 0.31, 0);
      this.liquids.push(liq); this.want.push({ color: new THREE.Color(0xa9c4ef), op: 0.3 });
    }
    for (const s of [0, 1] as Side[]) {
      const rod = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.7, 0.14), new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.4, metalness: 0.75 }));
      add(rod, this.x[s], 1.55, 0); rod.visible = false; this.rods.push(rod);
      const coat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.28, 0.22), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, metalness: 0.3, transparent: true, opacity: 0, depthTest: true }));
      add(coat, this.x[s], 0.2 + 0.64, 0); coat.visible = false; coat.renderOrder = 2; this.coats.push(coat);
    }
    if (layout === 'two') {
      const b = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.11, 12, 40, Math.PI), new THREE.MeshStandardMaterial({ color: 0xf1ead8, transparent: true, opacity: 0.8, roughness: 0.5 }));
      this.bridge = add(b, 0, 1.75, 0.45);
    }
    if (layout !== 'dip') {
      const copper = new THREE.MeshStandardMaterial({ color: 0x9a6a4a, roughness: 0.5, metalness: 0.6 });
      const seg = (len: number, x: number, y: number, flat: boolean) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, len, 8), copper); if (flat) m.rotation.z = Math.PI / 2; add(m, x, y, 0, this.wire); };
      seg(TOP - 2.9, this.x[0], (TOP + 2.9) / 2, false); seg(TOP - 2.9, this.x[1], (TOP + 2.9) / 2, false); seg(this.x[1] - this.x[0], 0, TOP, true);
      add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.3), new THREE.MeshStandardMaterial({ color: 0x1b2340, roughness: 0.6 })), 0, TOP, 0, this.wire);
      add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.02), new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc15e, emissiveIntensity: 0.5 })), 0, TOP, 0.16, this.wire);
      for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff8fa3 })); this.wire.add(d); this.dots.push(d); }
      this.root.add(this.wire);
    }
  }

  /** The metal of an electrode (null: none there) and how thick it is (1 = as new). */
  setRod(s: Side, color: number | null, thick = 1) {
    const r = this.rods[s]; r.visible = color !== null;
    if (color !== null) (r.material as THREE.MeshStandardMaterial).color.setHex(color);
    r.scale.set(Math.max(0.3, thick), 1, Math.max(0.3, thick));
    this.coats[s].scale.set(Math.max(0.3, thick), 1, Math.max(0.3, thick));
  }
  /** A coat on the part of the electrode that is in the solution: its colour and how much of it (0 to 1). */
  setCoat(s: Side, color: number, amount: number) {
    const c = this.coats[s], m = c.material as THREE.MeshStandardMaterial;
    c.visible = amount > 0.02 && this.rods[s].visible; m.color.setHex(color); m.opacity = Math.min(1, amount) * 0.97;
  }
  setLiquid(i: number, color: number, op: number) { const w = this.want[Math.min(i, this.want.length - 1)]; w.color.setHex(color); w.op = op; }
  setBridge(on: boolean) { if (this.bridge) this.bridge.visible = on; }
  setWire(on: boolean) { this.wire.visible = on; }
  /** Electrons along the wire: positive from the left electrode to the right one, 0 for none. */
  setFlow(f: number) { this.flow = f; }

  protected tick(dt: number) {
    const k = Math.min(1, dt * 3);
    this.liquids.forEach((l, i) => { const m = l.material as THREE.MeshStandardMaterial; m.color.lerp(this.want[i].color, k); m.opacity += (this.want[i].op - m.opacity) * k; });
    if (this.layout === 'dip') return;
    const up = TOP - 2.9, across = this.x[1] - this.x[0], total = 2 * up + across;
    this.phase = (this.phase + (dt * this.flow * 1.6) / total + 1) % 1;
    this.dots.forEach((d, i) => {
      d.visible = Math.abs(this.flow) > 0.01;
      const u = ((this.phase + i / this.dots.length) % 1) * total;
      if (u < up) d.position.set(this.x[0], 2.9 + u, 0.06);
      else if (u < up + across) d.position.set(this.x[0] + (u - up), TOP, 0.06);
      else d.position.set(this.x[1], TOP - (u - up - across), 0.06);
    });
  }
}
