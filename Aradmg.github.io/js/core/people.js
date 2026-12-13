import * as THREE from "three";
import { G, add, std, damp } from "./util.js";

// Simple stylised figures used on the shop floor.
const SKIN = [0xe8c4a6, 0xc99a78, 0x9b6b4a, 0x6e4a33, 0xf0d2bc];

export function makePerson({ body = 0x3d4a66, skin, staff = false, lead = false, seed = 0 } = {}) {
  const root = new THREE.Group();
  const bob = new THREE.Group();
  root.add(bob);
  const mats = [];
  const M = (c, o) => { const m = std(c, o); mats.push(m); return m; };
  const bodyMat = M(body, { r: 0.75 });
  const legMat = M(staff ? 0x1a1d24 : new THREE.Color(body).multiplyScalar(0.45).getHex(), { r: 0.8 });
  const skinMat = M(skin ?? SKIN[seed % SKIN.length], { r: 0.6 });

  // legs
  const legs = [];
  for (const x of [-0.07, 0.07]) {
    const l = add(bob, G.caps(0.055, 0.38, 4, 8), legMat, [x, 0.27, 0]);
    legs.push(l);
  }
  // torso
  add(bob, G.caps(0.16, 0.36, 6, 14), bodyMat, [0, 0.83, 0], { s: [1, 1, 0.78] });
  // arms
  const arms = [];
  for (const x of [-0.2, 0.2]) arms.push(add(bob, G.caps(0.045, 0.36, 4, 8), bodyMat, [x, 0.82, 0], { rot: [0, 0, x * 0.25] }));
  // head
  add(bob, G.sph(0.115, 20, 14), skinMat, [0, 1.3, 0]);
  // hair cap
  const hairCol = [0x1b1410, 0x3a2617, 0x6b4a2a, 0x111111, 0x8a6a4a][seed % 5];
  add(bob, new THREE.SphereGeometry(0.122, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(hairCol, { r: 0.9 }), [0, 1.31, -0.01], { s: [1, 0.85, 1] });

  if (staff) {
    // name badge + lanyard
    add(bob, G.box(0.07, 0.04, 0.01), M(0xe5c483, { r: 0.3, m: 0.6, e: 0xe5c483, ei: lead ? 0.6 : 0.15 }), [0.08, 0.98, 0.13]);
    if (lead) add(bob, G.torus(0.125, 0.012, 6, 24), M(0xe5c483, { r: 0.3, m: 0.8, e: 0xe5c483, ei: 0.8 }), [0, 1.13, 0], { rot: [Math.PI / 2, 0, 0] });
  }
  // shopping bag (hidden until served)
  const bag = add(bob, G.box(0.14, 0.17, 0.06), M(0xf3efe7, { r: 0.7 }), [0.26, 0.55, 0.02]);
  bag.visible = false;

  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
  return { root, bob, legs, arms, bag, mats };
}

// Moves a person along way-points.
export class Walker {
  constructor(person, pos, speed = 1.15) {
    this.p = person;
    this.root = person.root;
    this.root.position.set(pos[0], 0, pos[1]);
    this.speed = speed * (0.9 + Math.random() * 0.2);
    this.path = [];
    this.phase = Math.random() * 6;
    this.opacity = 1;
    this.gOpacity = 1;
    this.face = null;
  }
  to(points, face = null) { this.path = points.map((p) => new THREE.Vector2(p[0], p[1])); this.face = face; }
  get moving() { return this.path.length > 0; }
  setOpacity(v) {
    this.opacity = v;
    for (const m of this.p.mats) {
      const t = v < 0.999;
      if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; }
      m.opacity = v;
    }
    this.root.visible = v > 0.01;
  }
  update(dt) {
    const r = this.root;
    let walking = false;
    if (this.path.length) {
      const tgt = this.path[0];
      const dx = tgt.x - r.position.x, dz = tgt.y - r.position.z;
      const d = Math.hypot(dx, dz);
      const step = this.speed * dt;
      if (d <= step) {
        r.position.x = tgt.x; r.position.z = tgt.y; this.path.shift();
      } else {
        r.position.x += (dx / d) * step; r.position.z += (dz / d) * step;
        const want = Math.atan2(dx, dz);
        r.rotation.y = angDamp(r.rotation.y, want, 10, dt);
        walking = true;
      }
    } else if (this.face !== null) {
      r.rotation.y = angDamp(r.rotation.y, this.face, 6, dt);
    }
    this.phase += dt * (walking ? 9 : 1.6);
    const s = walking ? 1 : 0;
    this.p.bob.position.y = walking ? Math.abs(Math.sin(this.phase)) * 0.03 : Math.sin(this.phase) * 0.004;
    this.p.legs[0].rotation.x = Math.sin(this.phase) * 0.45 * s;
    this.p.legs[1].rotation.x = -Math.sin(this.phase) * 0.45 * s;
    this.p.arms[0].rotation.x = -Math.sin(this.phase) * 0.35 * s;
    this.p.arms[1].rotation.x = Math.sin(this.phase) * 0.35 * s;
    if (Math.abs(this.opacity - this.gOpacity) > 0.001) this.setOpacity(damp(this.opacity, this.gOpacity, 4, dt));
    return walking;
  }
}

function angDamp(a, b, k, dt) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * (1 - Math.exp(-k * dt));
}
