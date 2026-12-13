import * as THREE from "three";
import { G, add, std, glow, group, canvasTex, rng, FONT, lathe } from "./core/util.js";

export const ROOM = { x0: -6, x1: 6, z0: -4.5, z1: 4.5, h: 3.4 };

export function buildRoom(ctx) {
  const { scene } = ctx;
  const root = group(scene);
  const lights = {};

  // ── floor ──────────────────────────────────────────────────────────────────
  const floorTex = canvasTex(1024, 1024, (g, w, h) => {
    const r = rng(7);
    const plankH = 64;
    for (let row = 0; row < h / plankH; row++) {
      let x = -Math.floor(r() * 400);
      while (x < w) {
        const len = 260 + Math.floor(r() * 380);
        const l = 24 + r() * 10, s = 30 + r() * 12, hue = 22 + r() * 8;
        g.fillStyle = `hsl(${hue} ${s}% ${l}%)`;
        g.fillRect(x, row * plankH, len, plankH);
        // grain
        for (let k = 0; k < 14; k++) {
          g.strokeStyle = `rgba(${r() < 0.5 ? "40,22,10" : "120,80,50"},${0.05 + r() * 0.08})`;
          g.lineWidth = 1 + r() * 1.5;
          const y0 = row * plankH + 4 + r() * (plankH - 8);
          g.beginPath(); g.moveTo(x, y0);
          g.bezierCurveTo(x + len * 0.3, y0 + (r() - 0.5) * 8, x + len * 0.7, y0 + (r() - 0.5) * 8, x + len, y0 + (r() - 0.5) * 4);
          g.stroke();
        }
        g.fillStyle = "rgba(10,5,2,.55)";
        g.fillRect(x, row * plankH, 2, plankH);
        x += len;
      }
      g.fillStyle = "rgba(10,5,2,.6)";
      g.fillRect(0, row * plankH, w, 2);
    }
  }, { repeat: [3, 2.25] });
  const floorMat = std(0xffffff, { r: 0.58, map: floorTex });
  add(root, G.box(12.4, 0.3, 9.2), floorMat, [0, -0.15, -0.1], { cast: false });
  // floor edge (front lip)
  add(root, G.box(12.4, 0.02, 0.02), std(0x3b2a1e, { r: 0.6 }), [0, 0.0, 4.5], { cast: false });

  // ── walls ──────────────────────────────────────────────────────────────────
  const wallTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#1b2231"; g.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},${r() * 0.025})`;
      g.fillRect(r() * w, r() * h, 2, 2);
    }
  }, { repeat: [4, 1.2] });
  const wallMat = std(0xffffff, { r: 0.92, map: wallTex });
  const wainMat = std(0x121722, { r: 0.7 });
  const trimMat = std(0x2a3346, { r: 0.55 });
  const capMat = std(0x3a4459, { r: 0.6 });
  const H = ROOM.h;

  // back wall
  add(root, G.box(12.4, H, 0.2), wallMat, [0, H / 2, -4.6]);
  add(root, G.box(12.4, 0.04, 0.24), capMat, [0, H + 0.02, -4.6]);
  // left wall
  add(root, G.box(0.2, H, 9.2), wallMat, [-6.1, H / 2, -0.1]);
  add(root, G.box(0.24, 0.04, 9.2), capMat, [-6.1, H + 0.02, -0.1]);
  // wainscot panels + chair rail + skirting
  add(root, G.box(12.0, 1.0, 0.03), wainMat, [0, 0.5, -4.49], { cast: false });
  add(root, G.box(0.03, 1.0, 9.0), wainMat, [-5.99, 0.5, 0], { cast: false });
  add(root, G.box(12.0, 0.05, 0.06), trimMat, [0, 1.0, -4.47]);
  add(root, G.box(0.06, 0.05, 9.0), trimMat, [-5.97, 1.0, 0]);
  add(root, G.box(12.0, 0.12, 0.04), std(0x0c0f16, { r: 0.6 }), [0, 0.06, -4.47], { cast: false });
  add(root, G.box(0.04, 0.12, 9.0), std(0x0c0f16, { r: 0.6 }), [-5.97, 0.06, 0], { cast: false });
  for (let x = -5.5; x < 6; x += 1.0) add(root, G.box(0.82, 0.7, 0.012), std(0x161c29, { r: 0.65 }), [x, 0.5, -4.47], { cast: false });
  for (let z = -4.0; z < 4.5; z += 1.0) add(root, G.box(0.012, 0.7, 0.82), std(0x161c29, { r: 0.65 }), [-5.97, 0.5, z], { cast: false });
  // corner trim
  add(root, G.box(0.08, H, 0.08), capMat, [-5.98, H / 2, -4.48]);

  // ── pendant light over the chart table ─────────────────────────────────────
  const pend = group(root, [-0.3, 0.5, -1.0]);
  add(pend, G.cyl(0.006, 0.006, 1.6, 6), std(0x111111), [0, 3.25, 0], { cast: false });
  const shade = add(pend, lathe([[0.02, 0.18], [0.07, 0.16], [0.24, 0.0], [0.245, -0.01]], 40), std(0x1d2430, { r: 0.4, m: 0.7, side: THREE.DoubleSide }), [0, 2.3, 0], { cast: false });
  add(pend, G.sph(0.06, 16, 12), glow(0xffd29a, 5), [0, 2.32, 0], { cast: false });
  add(pend, G.ring(0.0, 0.235, 40), glow(0xffc88a, 1.2, { side: THREE.DoubleSide, op: 0.5 }), [0, 2.295, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  lights.pendant = new THREE.PointLight(0xffb46b, 7, 8, 1.6);
  lights.pendant.position.set(-0.3, 2.65, -1.0);
  scene.add(lights.pendant);

  // ── floor lamp by the desk ─────────────────────────────────────────────────
  const fl = group(root, [5.4, 0, 1.3]);
  const dark = std(0x16191f, { r: 0.4, m: 0.6 });
  add(fl, G.cyl(0.18, 0.2, 0.03, 32), dark, [0, 0.015, 0]);
  add(fl, G.cyl(0.012, 0.012, 1.55, 8), dark, [0, 0.8, 0]);
  add(fl, G.cyl(0.17, 0.24, 0.3, 32, true), std(0xf2e2c4, { r: 0.9, e: 0xffc88a, ei: 0.45, side: THREE.DoubleSide }), [0, 1.65, 0], { cast: false });
  lights.floor = new THREE.PointLight(0xffb46b, 2.4, 6, 1.7);
  lights.floor.position.set(5.4, 1.6, 1.3);
  scene.add(lights.floor);

  // ── plants ─────────────────────────────────────────────────────────────────
  plant(root, [1.45, 0, -4.0], 1.35, 11);
  plant(root, [-5.45, 0, 4.0], 1.0, 5);
  plant(root, [5.7, 0, 0.35], 0.8, 21);

  // ── lights ─────────────────────────────────────────────────────────────────
  scene.add(new THREE.HemisphereLight(0x7d8fc4, 0x2a1a10, 0.55));
  const key = new THREE.SpotLight(0xffe3c4, 26, 0, 0.82, 0.9, 1.15);
  key.position.set(2.5, 10, 6);
  key.target.position.set(-0.6, 0, -1.0);
  key.castShadow = true;
  key.shadow.mapSize.set(ctx.mobile ? 1024 : 2048, ctx.mobile ? 1024 : 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  key.shadow.camera.near = 4; key.shadow.camera.far = 22;
  scene.add(key, key.target);
  lights.key = key;
  const fill = new THREE.DirectionalLight(0x8ea4ff, 0.4);
  fill.position.set(-3, 5, 9);
  scene.add(fill);

  return { root, lights, update() {} };
}

function plant(parent, p, scale = 1, seed = 1) {
  const g = group(parent, p);
  g.scale.setScalar(scale);
  const r = rng(seed);
  add(g, lathe([[0, 0], [0.17, 0], [0.2, 0.36], [0.215, 0.38], [0.0, 0.38]], 32), std(0xd9d2c5, { r: 0.85 }), [0, 0, 0]);
  add(g, G.cyl(0.19, 0.19, 0.02, 24), std(0x2a1d14, { r: 1 }), [0, 0.37, 0], { cast: false });
  const leaf = std(0x3f6b45, { r: 0.7, side: THREE.DoubleSide });
  const leaf2 = std(0x2f5537, { r: 0.7, side: THREE.DoubleSide });
  const stem = std(0x3a4a2a, { r: 0.9 });
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, tilt = 0.15 + r() * 0.5, len = 0.45 + r() * 0.55;
    const s = new THREE.Group(); s.position.y = 0.38; s.rotation.set(Math.sin(a) * tilt, 0, Math.cos(a) * tilt); g.add(s);
    add(s, G.cyl(0.008, 0.01, len, 5), stem, [0, len / 2, 0], { cast: false });
    const lf = add(s, G.sph(0.11, 12, 8), i % 2 ? leaf : leaf2, [0, len + 0.06, 0.04], { s: [0.9, 1.25, 0.18], rot: [0.5 + r() * 0.4, a, 0] });
    lf.castShadow = true;
  }
  return g;
}

export { plant };
