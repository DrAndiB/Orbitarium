// The Reaction Box's picture (units 21–25): the particles of reactSim.ts in the Particle Box's box. One sphere per
// molecule in the substance's colour (N₂O₄: two joined spheres, because it is two NO₂ stuck together); a small ring
// where a reactant pair merely bounced, a bright flash with the products' names where a collision succeeded; a lid
// that comes down for "half the volume"; for NO₂ the back wall turns browner the more NO₂ there is per volume.
import * as THREE from 'three';
import { Stage3D } from './stage';
import { ReactSim, HX, HY, HZ, CAP, type SimSetup } from './reactSim';

/** How the catalyst particles look (the iodide ion is an anion: red, as everywhere in the app). */
export const CATALYST_LOOK: Record<string, { color: number; r: number }> = {
  iodide: { color: 0xff6b6b, r: 0.3 },
  platinum: { color: 0xaeb6c9, r: 0.42 },
  catalase: { color: 0xa98ee0, r: 0.5 },
};
const BROWN = 0xc8742f;

const tmpM = new THREE.Matrix4();
const tmpC = new THREE.Color();
const WHITE = new THREE.Color(0xffffff);

interface Fx { sprite: THREE.Sprite; life: number; span: number; size: number; }

function glowTexture(ring: boolean): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d')!;
  if (ring) {
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 7;
    g.beginPath(); g.arc(48, 48, 36, 0, Math.PI * 2); g.stroke();
  } else {
    const grad = g.createRadialGradient(48, 48, 2, 48, 48, 46);
    grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.25, 'rgba(255,236,170,0.95)');
    grad.addColorStop(0.6, 'rgba(255,193,94,0.4)'); grad.addColorStop(1, 'rgba(255,193,94,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 96, 96);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class ReactBoxStage extends Stage3D {
  readonly sim = new ReactSim();
  /** playback: 1 normal, 0.3 slow, 0 paused */
  speed = 1;
  /** texts shown at a successful collision (set by the screen component, in the learner's language) */
  flashText: { forward: string; reverse: string } = { forward: '', reverse: '' };
  /** short name tags for the catalyst particles, by catalyst id (set by the screen component) */
  catalystTags: Record<string, string> = {};
  private readonly mesh: THREE.InstancedMesh;
  private readonly lid = new THREE.Group();
  private readonly haze: THREE.Mesh;
  private readonly hazeMat: THREE.MeshBasicMaterial;
  private readonly fxGroup = new THREE.Group();
  private readonly flashes: Fx[] = [];
  private readonly rings: Fx[] = [];
  private readonly glowTex = glowTexture(false);
  private readonly ringTex = glowTexture(true);
  private texts: Fx[] = [];
  private catTags: THREE.Sprite[] = [];
  private catTagFor = '';
  private lastFrame = 0;

  constructor(host: HTMLElement, private readonly compact = false) {
    super(host, { distance: compact ? 14.6 : 13.8, minDistance: 7, maxDistance: 30, autoRotate: false });
    const dir = new THREE.Vector3(2.2, 2.4, 12.6).normalize();
    this.controls.target.set(0, -0.25, 0);
    this.camera.position.copy(this.controls.target).addScaledVector(dir, compact ? 14.6 : 13.8);

    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2 * HX, 2 * HY, 2 * HZ)), new THREE.LineBasicMaterial({ color: 0x9aa3bf, transparent: true, opacity: 0.45 }));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX, 2 * HZ), new THREE.MeshBasicMaterial({ color: 0x9aa3bf, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -HY + 0.002;
    // the back wall: tinted brown by the NO₂ in front of it
    this.hazeMat = new THREE.MeshBasicMaterial({ color: BROWN, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    this.haze = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX, 1), this.hazeMat);
    this.haze.position.z = -HZ + 0.004;
    // the lid (a piston plate) for "half the volume"
    const plate = new THREE.Mesh(new THREE.BoxGeometry(2 * HX, 0.1, 2 * HZ), new THREE.MeshBasicMaterial({ color: 0xb8c2e0, transparent: true, opacity: 0.4, depthWrite: false }));
    plate.position.y = 0.05;
    const rim = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2 * HX, 0.1, 2 * HZ)), new THREE.LineBasicMaterial({ color: 0xeef2ff, transparent: true, opacity: 0.95 }));
    rim.position.y = 0.05;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2 * HY, 12), new THREE.MeshBasicMaterial({ color: 0xb8c2e0, transparent: true, opacity: 0.5, depthWrite: false }));
    rod.position.y = 0.1 + HY;
    this.lid.add(plate, rim, rod);
    this.lid.visible = false;

    const seg = compact ? 14 : 18;
    this.mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, seg, seg - 4), new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.02 }), 2 * CAP);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    for (let i = 0; i < 2 * CAP; i++) this.mesh.setColorAt(i, WHITE);

    for (let k = 0; k < 8; k++) this.flashes.push(this.fx(this.glowTex, true));
    if (!this.reducedMotion) for (let k = 0; k < 14; k++) this.rings.push(this.fx(this.ringTex, false));
    this.root.add(edges, floor, this.haze, this.lid, this.mesh, this.fxGroup);
    this.draw();
  }

  private fx(tex: THREE.Texture, add: boolean): Fx {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, opacity: 0, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
    sprite.visible = false; sprite.renderOrder = 8;
    this.fxGroup.add(sprite);
    return { sprite, life: 0, span: 1, size: 1 };
  }

  // ---------- what the screen component calls ----------

  /** Fill the box anew. */
  start(s: Partial<SimSetup>) {
    this.sim.start(s);
    this.sim.moveLid(0, true);
    this.clearFx();
    this.syncCatTags();
    this.draw();
  }
  setSpeed(f: number) { this.speed = f; }
  setTemp(celsius: number) { this.sim.setTemp(celsius); }
  setBarrier(kJ: number | null) { this.sim.setBarrier(kJ); }
  setCatalyst(id: string | null) { this.sim.setCatalyst(id); this.syncCatTags(); this.draw(); }
  setVolume(f: number) { this.sim.setVolume(f); if (this.reducedMotion) this.sim.moveLid(0, true); }
  addNO2(n: number): number { const k = this.sim.addNO2(n); this.draw(); return k; }

  private clearFx() {
    for (const f of [...this.flashes, ...this.rings]) { f.life = 0; f.sprite.visible = false; }
    for (const t of this.texts) { this.fxGroup.remove(t.sprite); t.sprite.material.dispose(); }
    this.texts = [];
  }

  /** Name tags that follow the catalyst particles. */
  private syncCatTags() {
    const id = this.sim.setup.reaction === 'h2o2' ? this.sim.setup.catalyst ?? '' : '';
    if (id === this.catTagFor) return;
    this.catTagFor = id;
    for (const t of this.catTags) { this.fxGroup.remove(t); t.material.dispose(); }
    this.catTags = [];
    const look = CATALYST_LOOK[id];
    if (!look) return;
    for (let k = 0; k < 3; k++) { const t = this.label(this.catalystTags[id] ?? id, 0.36, '#ece6d6', 'rgba(14,21,48,0.78)'); t.renderOrder = 9; this.catTags.push(t); this.fxGroup.add(t); }
  }

  // ---------- frame ----------

  protected tick(dt: number, t: number) {
    const sim = this.sim;
    sim.moveLid(dt);
    if (this.speed > 0) sim.advance(dt * this.speed * (this.reducedMotion ? 0.5 : 1));
    if (sim.events.length) {
      for (const e of sim.events) {
        if (e.type === 'bounce') this.ring(e.x, e.y, e.z);
        else if (e.type === 'reacted') {
          this.flash(e.x, e.y, e.z, e.direction);
          this.emit('reacted', e.direction, sim.forward, sim.reverse);
        } else if (e.type === 'collisions') this.emit('collisions', e.total, e.successful);
        else if (e.type === 'half') this.emit('half', e.seconds);
        else if (e.type === 'usedUp') this.emit('usedUp', e.seconds);
        else this.emit('steady', e.counts);
      }
      sim.events.length = 0;
    }
    this.fade(dt);
    this.draw();
    // readouts: about eight times a second
    if (t - this.lastFrame > 0.12 || t < this.lastFrame) { this.lastFrame = t; this.emit('frame'); }
  }

  private ring(x: number, y: number, z: number) {
    if (this.reducedMotion) return;
    // many particles: only every bounce that finds a free ring is drawn, the count shows them all
    const f = this.rings.find((r) => r.life <= 0);
    if (!f) return;
    f.life = f.span = 0.32; f.size = 0.5;
    f.sprite.position.set(x, y, z); f.sprite.visible = true;
  }

  private flash(x: number, y: number, z: number, direction: 'forward' | 'reverse') {
    const f = this.flashes.find((r) => r.life <= 0) ?? this.flashes[0];
    // the reversible reaction can fire many times a second: smaller, shorter flashes and at most two name tags at once
    const busy = this.sim.setup.reaction === 'n2o4';
    f.life = f.span = this.reducedMotion ? 0.9 : busy ? 0.5 : 0.7;
    f.size = busy ? (direction === 'forward' ? 1.35 : 1.15) : 1.9;
    f.sprite.position.set(x, y, z); f.sprite.visible = true;
    const text = this.flashText[direction];
    if (!text || this.texts.length >= (busy ? 2 : 4)) return;
    const s = this.label(text, this.compact ? 0.5 : 0.44, '#1a1405', direction === 'forward' ? 'rgba(255,214,130,0.96)' : 'rgba(236,230,214,0.96)');
    s.position.set(Math.max(-HX + 0.9, Math.min(HX - 0.9, x)), Math.min(HY - 0.3, y + 0.62), z);
    this.fxGroup.add(s);
    this.texts.push({ sprite: s, life: 1.7, span: 1.7, size: 1 });
  }

  private fade(dt: number) {
    for (const f of this.flashes) {
      if (f.life <= 0) continue;
      f.life -= dt;
      const k = Math.max(0, f.life / f.span);
      const grow = this.reducedMotion ? 1 : 0.45 + 0.55 * (1 - k);
      f.sprite.scale.setScalar(f.size * grow);
      f.sprite.material.opacity = Math.min(1, 1.6 * k);
      if (f.life <= 0) f.sprite.visible = false;
    }
    for (const f of this.rings) {
      if (f.life <= 0) continue;
      f.life -= dt;
      const k = Math.max(0, f.life / f.span);
      f.sprite.scale.setScalar(f.size * (0.6 + 0.6 * (1 - k)));
      f.sprite.material.opacity = 0.55 * k;
      if (f.life <= 0) f.sprite.visible = false;
    }
    if (this.texts.length) {
      for (const t of this.texts) {
        t.life -= dt;
        t.sprite.material.opacity = Math.min(1, t.life / 0.5);
        if (!this.reducedMotion) t.sprite.position.y += 0.18 * dt;
      }
      while (this.texts.length && this.texts[0].life <= 0) { const old = this.texts.shift()!; this.fxGroup.remove(old.sprite); old.sprite.material.dispose(); }
    }
  }

  private draw() {
    const sim = this.sim, kinds = sim.kinds, mesh = this.mesh;
    const cat = CATALYST_LOOK[sim.setup.catalyst ?? ''];
    let m = 0, tag = 0;
    for (let i = 0; i < sim.n; i++) {
      const kd = kinds[sim.kind[i]];
      // a particle that has just been made swells for a moment and starts out bright
      const age = sim.time - sim.born[i];
      const fresh = age < 0.9 ? 1 - age / 0.9 : 0;
      const pulse = this.reducedMotion ? 1 : 1 + 0.45 * fresh * fresh;
      let r = kd.r, color = kd.color;
      if (kd.catalyst && cat) { r = cat.r; color = cat.color; }
      tmpC.setHex(color);
      if (fresh > 0) tmpC.lerp(WHITE, 0.45 * fresh);
      if (kd.double) {
        const lr = 0.74 * r * pulse, off = 0.42 * r;
        tmpM.makeScale(lr, lr, lr).setPosition(sim.x[i] + off * sim.ax[i], sim.y[i] + off * sim.ay[i], sim.z[i] + off * sim.az[i]);
        mesh.setMatrixAt(m, tmpM); mesh.setColorAt(m++, tmpC);
        tmpM.setPosition(sim.x[i] - off * sim.ax[i], sim.y[i] - off * sim.ay[i], sim.z[i] - off * sim.az[i]);
        mesh.setMatrixAt(m, tmpM); mesh.setColorAt(m++, tmpC);
      } else {
        const s = r * pulse;
        tmpM.makeScale(s, s, s).setPosition(sim.x[i], sim.y[i], sim.z[i]);
        mesh.setMatrixAt(m, tmpM); mesh.setColorAt(m++, tmpC);
        if (kd.catalyst && tag < this.catTags.length) this.catTags[tag++].position.set(sim.x[i], sim.y[i] + r + 0.26, sim.z[i]);
      }
    }
    mesh.count = m;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    for (let k = 0; k < this.catTags.length; k++) this.catTags[k].visible = k < tag;
    // lid and brown haze
    const h = sim.top + HY;
    this.lid.visible = sim.top < HY - 0.01;
    this.lid.position.y = sim.top;
    if (sim.setup.reaction === 'n2o4') {
      this.haze.visible = true;
      this.haze.scale.y = h; this.haze.position.y = -HY + h / 2;
      // as brown as the NO₂ is concentrated: 40 NO₂ in the full box give the deepest tint
      this.hazeMat.opacity = Math.min(0.5, 0.42 * (sim.counts[0] / 40) * ((2 * HY) / h));
    } else this.haze.visible = false;
  }

  dispose() {
    this.clearFx();
    for (const t of this.catTags) t.material.dispose();
    for (const f of [...this.flashes, ...this.rings]) f.sprite.material.dispose();
    this.glowTex.dispose(); this.ringTex.dispose();
    super.dispose();
  }
}
