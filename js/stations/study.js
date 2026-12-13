import * as THREE from "three";
import { G, add, std, glow, group, canvasTex, FONT, rng, damp, clamp, roundRect } from "../core/util.js";

// Education: bookshelf, drafting table and a working gear train on the wall.
export function build(ctx) {
  const g = group(ctx.scene);
  const wood = std(0x3b2417, { r: 0.6 });
  const woodDark = std(0x24160e, { r: 0.7 });
  const metal = std(0x1a1d23, { r: 0.35, m: 0.7 });

  // ── bookshelf ──────────────────────────────────────────────────────────────
  const bs = group(g, [-4.65, 0, -4.28]);
  const W = 2.2, H = 2.45, D = 0.38;
  add(bs, G.box(W, H, 0.03), woodDark, [0, H / 2, -D / 2 + 0.015]);
  for (const x of [-W / 2 + 0.025, W / 2 - 0.025]) add(bs, G.box(0.05, H, D), wood, [x, H / 2, 0]);
  add(bs, G.box(0.04, H - 0.1, D - 0.02), wood, [0, H / 2, 0]);
  const shelfY = [0.08, 0.56, 1.03, 1.5, 1.97, 2.42];
  for (const y of shelfY) add(bs, G.box(W, 0.04, D), wood, [0, y, 0]);
  // warm LED strips under each shelf
  const led = glow(0xffc98a, 2.2);
  for (const y of shelfY.slice(1)) {
    add(bs, G.box(W - 0.12, 0.008, 0.012), led, [0, y - 0.026, D / 2 - 0.03], { cast: false });
  }
  const shelfLight = new THREE.PointLight(0xffb870, 2.2, 3.2, 1.8);
  shelfLight.position.set(-4.65, 1.4, -3.6);
  shelfLight.userData.minor = true;
  ctx.scene.add(shelfLight);

  // books as instanced meshes (one draw call)
  const r = rng(42);
  const palette = [0x7a1f24, 0x1f3354, 0x2c4a36, 0xb48a3c, 0xd9d0bd, 0x15181d, 0x5a2c4a, 0x3d5d7a, 0x8c5a2b, 0x6e1616, 0x23354f];
  const books = [];
  const objects = [];
  shelfY.slice(0, 5).forEach((y, si) => {
    for (const side of [-1, 1]) {
      let x = side < 0 ? -W / 2 + 0.06 : 0.03;
      const end = side < 0 ? -0.03 : W / 2 - 0.06;
      const objectAt = r() < 0.55 ? (side < 0 ? -W / 2 + 0.06 + r() * 0.5 : 0.03 + r() * 0.5) : null;
      let placed = false;
      while (x < end - 0.03) {
        if (objectAt !== null && !placed && x >= objectAt) {
          objects.push({ si, side, x: x + 0.13, y });
          placed = true;
          x += 0.27; continue;
        }
        const bw = 0.025 + r() * 0.03, bh = 0.24 + r() * 0.15 * (si === 0 ? 1.2 : 1), bd = 0.2 + r() * 0.1;
        if (x + bw > end) break;
        const lean = r() < 0.06 ? (0.12 + r() * 0.1) : 0;
        books.push({ x: x + bw / 2 + lean * bh * 0.5, y: y + 0.02 + bh / 2, z: 0.02, w: bw, h: bh, d: bd, lean, c: palette[Math.floor(r() * palette.length)] });
        x += bw + (lean ? 0.06 : 0.003);
      }
    }
  });
  const bookGeo = G.box(1, 1, 1);
  const bookMesh = new THREE.InstancedMesh(bookGeo, std(0xffffff, { r: 0.7 }), books.length);
  const bandMesh = new THREE.InstancedMesh(bookGeo, std(0xd8b46a, { r: 0.35, m: 0.8 }), books.length * 2);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
  let bands = 0;
  books.forEach((b, i) => {
    e.set(0, 0, -b.lean); q.setFromEuler(e);
    m4.compose(new THREE.Vector3(b.x, b.y, b.z), q, new THREE.Vector3(b.w, b.h, b.d));
    bookMesh.setMatrixAt(i, m4);
    col.setHex(b.c).multiplyScalar(0.8 + r() * 0.3);
    bookMesh.setColorAt(i, col);
    if (r() < 0.55) for (const t of [0.32, -0.3]) {
      m4.compose(new THREE.Vector3(b.x, b.y + b.h * t, b.z + b.d / 2 + 0.001), q, new THREE.Vector3(b.w * 0.9, 0.008, 0.002));
      bandMesh.setMatrixAt(bands++, m4);
    }
  });
  bandMesh.count = bands;
  bookMesh.castShadow = bookMesh.receiveShadow = true;
  bs.add(bookMesh, bandMesh);

  // objects on the shelves
  const yellow = std(0xf2b705, { r: 0.45 });
  objects.forEach((o, i) => {
    const p = [o.x, o.y + 0.02, 0.02];
    const kind = i % 4;
    if (kind === 0) { // hard hat
      add(bs, new THREE.SphereGeometry(0.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), yellow, p, { s: [1, 0.85, 1.12] });
      add(bs, G.cyl(0.125, 0.13, 0.012, 32), yellow, [p[0], p[1] + 0.006, p[2] + 0.02], { s: [1, 1, 1.2] });
    } else if (kind === 1) { // calculator
      add(bs, G.rbox(0.1, 0.17, 0.02, 0.006), std(0x22252b, { r: 0.5 }), [p[0], p[1] + 0.085, p[2] - 0.05], { rot: [-0.25, 0, 0] });
      add(bs, G.box(0.08, 0.035, 0.002), std(0x9fb39a, { r: 0.4, e: 0x9fb39a, ei: 0.3 }), [p[0], p[1] + 0.13, p[2] - 0.033], { rot: [-0.25, 0, 0], cast: false });
    } else if (kind === 2) { // stacked books lying flat
      for (let k = 0; k < 3; k++) add(bs, G.box(0.2 - k * 0.02, 0.035, 0.16), std(palette[(i + k * 3) % palette.length], { r: 0.7 }), [p[0], p[1] + 0.018 + k * 0.036, p[2]], { rot: [0, (k - 1) * 0.12, 0] });
    } else { // trophy-style cup
      add(bs, G.cyl(0.04, 0.05, 0.03, 20), std(0x15181d, { r: 0.4 }), [p[0], p[1] + 0.015, p[2]]);
      add(bs, G.cyl(0.008, 0.008, 0.06, 8), std(0xd8b46a, { r: 0.25, m: 0.95 }), [p[0], p[1] + 0.06, p[2]]);
      add(bs, G.cyl(0.05, 0.025, 0.07, 20), std(0xd8b46a, { r: 0.25, m: 0.95 }), [p[0], p[1] + 0.12, p[2]]);
    }
  });

  // framed title above the shelf
  const signTex = canvasTex(1024, 300, (c, w, h) => {
    c.fillStyle = "#11151e"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(229,196,131,.5)"; c.lineWidth = 3; c.strokeRect(22, 22, w - 44, h - 44);
    c.fillStyle = "#efe9de"; c.textAlign = "center";
    c.font = `italic 400 78px ${FONT.serif}`; c.fillText("Engineering with Business", w / 2, 150);
    c.fillStyle = "#e5c483"; c.font = `500 26px ${FONT.mono}`; c.fillText("CITY, UNIVERSITY OF LONDON  ·  YEAR 3", w / 2, 215);
  });
  add(g, G.box(1.74, 0.52, 0.04), std(0x2a1a10, { r: 0.5 }), [-4.65, 2.95, -4.47]);
  add(g, G.plane(1.62, 0.46), std(0xffffff, { r: 0.6, map: signTex, e: 0xffffff, ei: 0.25, emap: signTex }), [-4.65, 2.95, -4.448], { cast: false });

  // ── drafting table ─────────────────────────────────────────────────────────
  const dt = group(g, [-2.55, 0, -3.9]);
  for (const x of [-0.52, 0.52]) {
    add(dt, G.box(0.04, 0.9, 0.04), metal, [x, 0.45, -0.25]);
    add(dt, G.box(0.04, 0.78, 0.04), metal, [x, 0.39, 0.25]);
    add(dt, G.box(0.04, 0.04, 0.56), metal, [x, 0.12, 0]);
  }
  const board = group(dt, [0, 0.86, 0]);
  board.rotation.x = -0.42;
  add(board, G.rbox(1.15, 0.03, 0.78, 0.01), std(0xe9e4da, { r: 0.8 }), [0, 0, 0]);
  const bp = blueprint();
  add(board, G.plane(1.05, 0.68), std(0xffffff, { r: 0.85, map: bp, e: 0xffffff, ei: 0.18, emap: bp }), [0, 0.0162, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(board, G.box(0.9, 0.012, 0.03), std(0x7a5233, { r: 0.6 }), [0.05, 0.03, 0.36]); // T-square edge
  add(board, G.box(0.03, 0.012, 0.6), std(0x7a5233, { r: 0.6 }), [-0.42, 0.03, 0.07]);
  add(board, G.cyl(0.004, 0.004, 0.15, 6), std(0xe5c483, { r: 0.4, m: 0.6 }), [0.3, 0.025, 0.1], { rot: [0, 0, Math.PI / 2], cast: false });
  // stool
  add(dt, G.cyl(0.17, 0.17, 0.05, 24), std(0x2b3140, { r: 0.8 }), [0.05, 0.66, 0.75]);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    add(dt, G.cyl(0.012, 0.012, 0.66, 6), metal, [0.05 + Math.sin(a) * 0.1, 0.33, 0.75 + Math.cos(a) * 0.1], { rot: [Math.cos(a) * 0.15, 0, -Math.sin(a) * 0.15] });
  }
  // architect lamp
  add(dt, G.cyl(0.015, 0.015, 0.5, 8), metal, [-0.5, 1.15, -0.3], { rot: [0, 0, 0.35] });
  add(dt, G.cyl(0.012, 0.012, 0.42, 8), metal, [-0.33, 1.47, -0.18], { rot: [0.5, 0, -1.0] });
  add(dt, G.cyl(0.03, 0.08, 0.12, 20, true), std(0x1a1d23, { r: 0.4, m: 0.6, side: THREE.DoubleSide }), [-0.12, 1.5, -0.05], { rot: [0.45, 0, 0.35], cast: false });
  add(dt, G.sph(0.025, 10, 8), glow(0xffe2bb, 6), [-0.12, 1.47, -0.03], { cast: false });
  const dl = new THREE.PointLight(0xffd2a0, 1.6, 2.6, 1.8);
  dl.position.set(-2.67, 1.4, -3.9);
  dl.userData.minor = true;
  ctx.scene.add(dl);

  // ── gear train on the wall ────────────────────────────────────────────────
  add(g, G.rbox(1.38, 0.98, 0.04, 0.012), std(0x1a130d, { r: 0.75 }), [-2.55, 2.25, -4.475]);
  const holes = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = "#2a1f16"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#120c08";
    for (let x = 16; x < w; x += 32) for (let y = 16; y < h; y += 32) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
  }, { repeat: [3, 2] });
  add(g, G.plane(1.3, 0.9), std(0xffffff, { r: 0.85, map: holes }), [-2.55, 2.25, -4.453], { cast: false });

  const m = 0.022, N = [28, 18, 12];
  const R = N.map((n) => (m * n) / 2);
  const c1 = new THREE.Vector2(-2.86, 2.27);
  const phi = -0.38, psi = 0.78;
  const c2 = c1.clone().add(new THREE.Vector2(Math.cos(phi), Math.sin(phi)).multiplyScalar(R[0] + R[1]));
  const c3 = c2.clone().add(new THREE.Vector2(Math.cos(psi), Math.sin(psi)).multiplyScalar(R[1] + R[2]));
  const brass = std(0xc9a35d, { r: 0.3, m: 0.92 });
  const steel = std(0xa7b0bb, { r: 0.28, m: 0.92 });
  const copper = std(0xc07a4a, { r: 0.32, m: 0.92 });
  const gears = [
    add(g, gearGeo(N[0], m, 5), brass, [c1.x, c1.y, -4.44]),
    add(g, gearGeo(N[1], m, 4), steel, [c2.x, c2.y, -4.44]),
    add(g, gearGeo(N[2], m, 0), copper, [c3.x, c3.y, -4.44]),
  ];
  gears.forEach((gm, i) => {
    gm.userData.action = "gear";
    add(g, G.cyl(0.02, 0.02, 0.06, 12), metal, [gm.position.x, gm.position.y, -4.42], { rot: [Math.PI / 2, 0, 0] });
  });
  // crank handle on the big gear
  const crank = group(gears[0], [R[0] * 0.62, 0, 0.03]);
  add(crank, G.cyl(0.018, 0.018, 0.07, 12), std(0x7a1f24, { r: 0.5 }), [0, 0, 0.035], { rot: [Math.PI / 2, 0, 0] });
  const C2 = phi * (1 + N[0] / N[1]) + Math.PI - Math.PI / N[1];
  const C3 = psi * (1 + N[1] / N[2]) + Math.PI - Math.PI / N[2];
  let th = 0, w = 0.25;

  const gearLabel = canvasTex(512, 64, (c, w2, h2) => {
    c.fillStyle = "#e5c483"; c.font = `500 26px ${FONT.mono}`; c.fillText("28 : 18 : 12  ·  TURN ME", 8, 40);
  });
  add(g, G.plane(0.6, 0.075), std(0x000000, { e: 0xffffff, ei: 0.7, emap: gearLabel, op: 0.95 }), [-2.38, 1.86, -4.448], { cast: false });

  return {
    id: "study",
    group: g,
    pose: { pos: [-2.55, 2.45, 1.85], target: [-3.55, 1.6, -4.3] },
    anchor: new THREE.Vector3(-3.6, 3.05, -4.0),
    label: () => "EDUCATION · YEAR 3",
    hover(hit) { return hit.object.userData.action === "gear" ? "Turn the gears" : null; },
    click(hit) {
      if (hit.object.userData.action === "gear") { w += 3.2; ctx.sound.tick(); return true; }
      return false;
    },
    update(dt) {
      w = damp(w, 0.25, 0.9, dt);
      th += w * dt;
      gears[0].rotation.z = th;
      gears[1].rotation.z = -(N[0] / N[1]) * th + C2;
      gears[2].rotation.z = -(N[1] / N[2]) * gears[1].rotation.z + C3;
    },
    widget: breakEven,
  };
}

function gearGeo(n, m, holes) {
  const r = (m * n) / 2, ra = r + m, rr = r - 1.25 * m, p = (Math.PI * 2) / n;
  const s = new THREE.Shape();
  for (let i = 0; i < n; i++) {
    const c = i * p;
    const pts = [[rr, c - 0.5 * p], [rr, c - 0.27 * p], [ra, c - 0.13 * p], [ra, c + 0.13 * p], [rr, c + 0.27 * p]];
    pts.forEach(([rad, a], k) => {
      const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
      if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y);
    });
  }
  s.closePath();
  const hub = new THREE.Path(); hub.absarc(0, 0, Math.max(0.018, r * 0.12), 0, Math.PI * 2, true); s.holes.push(hub);
  for (let i = 0; i < holes; i++) {
    const a = (i / holes) * Math.PI * 2, d = r * 0.55;
    const h = new THREE.Path(); h.absarc(Math.cos(a) * d, Math.sin(a) * d, r * 0.2, 0, Math.PI * 2, true); s.holes.push(h);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1, curveSegments: 16 });
  geo.translate(0, 0, -0.011);
  return geo;
}

function blueprint() {
  return canvasTex(1024, 664, (c, w, h) => {
    c.fillStyle = "#123462"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(255,255,255,.08)"; c.lineWidth = 1;
    for (let x = 0; x < w; x += 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y < h; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.strokeStyle = "rgba(235,243,255,.85)"; c.lineWidth = 2.2;
    c.strokeRect(20, 20, w - 40, h - 40);
    // gear outline
    const cx = 330, cy = 320, n = 24, r = 190, ra = r + 14, rr = r - 18, p = (Math.PI * 2) / n;
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = i * p;
      [[rr, a - 0.5 * p], [rr, a - 0.27 * p], [ra, a - 0.13 * p], [ra, a + 0.13 * p], [rr, a + 0.27 * p]].forEach(([rad, an], k) => {
        const x = cx + Math.cos(an) * rad, y = cy + Math.sin(an) * rad;
        i === 0 && k === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      });
    }
    c.closePath(); c.stroke();
    c.beginPath(); c.arc(cx, cy, 40, 0, 7); c.stroke();
    c.setLineDash([10, 6, 2, 6]); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(cx - 240, cy); c.lineTo(cx + 240, cy); c.moveTo(cx, cy - 240); c.lineTo(cx, cy + 240); c.stroke();
    c.setLineDash([]);
    // dimension
    c.beginPath(); c.moveTo(cx - ra, cy + 245); c.lineTo(cx + ra, cy + 245); c.stroke();
    c.fillStyle = "rgba(235,243,255,.9)"; c.font = `500 20px ${FONT.mono}`; c.textAlign = "center";
    c.fillText("Ø 208", cx, cy + 236);
    // side view + title block
    c.strokeRect(640, 120, 60, 400);
    c.strokeRect(700, 260, 180, 120);
    c.textAlign = "left";
    c.strokeRect(620, 520, 360, 110);
    c.font = `600 22px ${FONT.mono}`; c.fillText("GEAR TRAIN  28:18:12", 640, 555);
    c.font = `400 16px ${FONT.mono}`; c.fillText("ENGINEERING WITH BUSINESS", 640, 585);
    c.fillText("SCALE 1:2   SHEET 1/1   REV B", 640, 610);
  });
}

// Panel widget: a little break-even calculator (engineering meets business).
function breakEven(el) {
  el.innerHTML = `
    <h3>Engineering × business: break-even</h3>
    <p class="small">Every design decision ends up on a cost line. Move the sliders to see where a product starts making money.</p>
    <div class="be">
      <label>Fixed costs <output id="be-f"></output><input type="range" id="be-fi" min="1000" max="30000" step="500" value="8000"></label>
      <label>Price per unit <output id="be-p"></output><input type="range" id="be-pi" min="5" max="80" step="1" value="30"></label>
      <label>Cost per unit <output id="be-c"></output><input type="range" id="be-ci" min="1" max="60" step="1" value="14"></label>
      <canvas id="be-chart" width="720" height="380" aria-label="Break-even chart"></canvas>
      <p class="be-out" id="be-out" aria-live="polite"></p>
    </div>`;
  const $ = (id) => el.querySelector("#" + id);
  const cv = $("be-chart"), c = cv.getContext("2d");
  const gbp = (v) => "£" + Math.round(v).toLocaleString("en-GB");
  function draw() {
    const F = +$("be-fi").value, P = +$("be-pi").value, V = +$("be-ci").value;
    $("be-f").textContent = gbp(F); $("be-p").textContent = gbp(P); $("be-c").textContent = gbp(V);
    const be = P > V ? F / (P - V) : Infinity;
    const maxU = isFinite(be) ? Math.max(50, Math.ceil((be * 2) / 50) * 50) : 1000;
    const maxY = Math.max(P * maxU, F + V * maxU) * 1.05;
    const w = cv.width, h = cv.height, L = 70, B = 44, T = 16, Rr = 16;
    const X = (u) => L + (u / maxU) * (w - L - Rr), Y = (v) => h - B - (v / maxY) * (h - B - T);
    c.clearRect(0, 0, w, h);
    c.strokeStyle = "rgba(255,255,255,.08)"; c.lineWidth = 1;
    c.font = `400 18px ${FONT.mono}`; c.fillStyle = "#8b93a1";
    for (let i = 0; i <= 4; i++) {
      const v = (maxY / 4) * i, y = Y(v);
      c.beginPath(); c.moveTo(L, y); c.lineTo(w - Rr, y); c.stroke();
      c.textAlign = "right"; c.fillText(v >= 1000 ? "£" + Math.round(v / 1000) + "k" : "£" + Math.round(v), L - 10, y + 6);
    }
    c.textAlign = "center";
    for (let i = 0; i <= 4; i++) { const u = (maxU / 4) * i; c.fillText(Math.round(u), X(u), h - B + 26); }
    // profit / loss areas
    if (isFinite(be)) {
      c.fillStyle = "rgba(255,107,107,.10)";
      c.beginPath(); c.moveTo(X(0), Y(F)); c.lineTo(X(be), Y(F + V * be)); c.lineTo(X(0), Y(0)); c.closePath(); c.fill();
      c.fillStyle = "rgba(122,211,164,.12)";
      c.beginPath(); c.moveTo(X(be), Y(P * be)); c.lineTo(X(maxU), Y(P * maxU)); c.lineTo(X(maxU), Y(F + V * maxU)); c.closePath(); c.fill();
    }
    const line = (f, col) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(X(0), Y(f(0))); c.lineTo(X(maxU), Y(f(maxU))); c.stroke(); };
    line(() => F, "rgba(255,255,255,.25)");
    line((u) => F + V * u, "#7fb4ff");
    line((u) => P * u, "#e5c483");
    if (isFinite(be)) {
      c.fillStyle = "#fff"; c.beginPath(); c.arc(X(be), Y(P * be), 7, 0, 7); c.fill();
      c.setLineDash([6, 6]); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(X(be), Y(P * be)); c.lineTo(X(be), h - B); c.stroke(); c.setLineDash([]);
    }
    c.textAlign = "left"; c.font = `500 18px ${FONT.mono}`;
    c.fillStyle = "#e5c483"; c.fillText("Revenue", L + 12, T + 20);
    c.fillStyle = "#7fb4ff"; c.fillText("Total cost", L + 130, T + 20);
    $("be-out").innerHTML = isFinite(be)
      ? `Break-even at <b>${Math.ceil(be).toLocaleString("en-GB")} units</b>, or ${gbp(Math.ceil(be) * P)} of sales.`
      : `The price has to be above the cost per unit, or the product never breaks even.`;
  }
  el.querySelectorAll("input").forEach((i) => i.addEventListener("input", draw));
  draw();
}
