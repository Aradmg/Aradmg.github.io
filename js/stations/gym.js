import * as THREE from "three";
import { G, add, std, glow, group, canvasTex, FONT, rng, damp } from "../core/util.js";

// Gym management: the dumbbell rack is out of order. Swap pairs to fix it.
const WEIGHTS = [6, 8, 10, 12, 14, 16];
const RAIL_Y = 0.8;
const slotZ = (k) => -1.45 - k * 0.4;
const RACK_X = -5.55;

export function build(ctx) {
  const g = group(ctx.scene);
  const steel = std(0x2a2e36, { r: 0.4, m: 0.75 });
  const chrome = std(0xbfc6cf, { r: 0.18, m: 1 });
  const rubber = std(0x15171b, { r: 0.75 });

  // rubber floor
  const mat = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = "#16181c"; c.fillRect(0, 0, w, h);
    const r = rng(5);
    for (let i = 0; i < 5000; i++) { c.fillStyle = r() < 0.8 ? "rgba(255,255,255,.05)" : "rgba(80,140,200,.12)"; c.fillRect(r() * w, r() * h, 2, 2); }
    c.strokeStyle = "rgba(0,0,0,.6)"; c.lineWidth = 4; c.strokeRect(0, 0, w, h);
  }, { repeat: [2.5, 3.5] });
  add(ctx.scene, G.box(2.5, 0.02, 3.6), std(0xffffff, { r: 0.85, map: mat }), [-4.73, 0.01, -2.55], { cast: false });

  // rack frame
  for (const z of [-1.12, -3.78]) {
    add(g, G.box(0.06, 0.9, 0.06), steel, [-5.82, 0.45, z]);
    add(g, G.box(0.06, 0.9, 0.06), steel, [-5.28, 0.45, z]);
    add(g, G.box(0.6, 0.05, 0.06), steel, [-5.55, 0.04, z]);
  }
  for (const x of [-5.8, -5.3]) add(g, G.box(0.04, 0.04, 2.72), steel, [x, RAIL_Y - 0.06, -2.45]);
  add(g, G.box(0.6, 0.03, 2.72), steel, [-5.55, 0.36, -2.45]);
  const ledMat = glow(0xe5c483, 1.6);
  add(g, G.box(0.01, 0.01, 2.6), ledMat, [-5.255, RAIL_Y - 0.06, -2.45], { cast: false });

  // kettlebells on the lower shelf
  const kb = (z, s, col) => {
    const k = group(g, [-5.55, 0.375, z]);
    add(k, G.sph(0.09 * s, 20, 14), std(col, { r: 0.5, m: 0.3 }), [0, 0.085 * s, 0], { s: [1, 0.92, 1] });
    add(k, G.torus(0.055 * s, 0.014 * s, 8, 20, Math.PI), std(col, { r: 0.5, m: 0.3 }), [0, 0.15 * s, 0], { rot: [0, Math.PI / 2, 0] });
  };
  [[-1.45, 0.85, 0x1d1f24], [-1.9, 0.95, 0x1d1f24], [-2.4, 1.05, 0x7a1f24], [-2.95, 1.12, 0x1d1f24], [-3.45, 1.2, 0x3d5a80]].forEach(([z, s, c]) => kb(z, s, c));

  // dumbbells
  const labelTex = (w) => canvasTex(128, 128, (c) => {
    c.fillStyle = "#0e0f12"; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill();
    c.strokeStyle = "#e5c483"; c.lineWidth = 5; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.stroke();
    c.fillStyle = "#f4efe6"; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `700 54px ${FONT.sans}`; c.fillText(String(w), 64, 58);
    c.font = `600 18px ${FONT.mono}`; c.fillStyle = "#e5c483"; c.fillText("KG", 64, 95);
  }, { aniso: 4 });
  const dbs = WEIGHTS.map((w, i) => {
    const R = 0.05 + w * 0.0026, L = 0.055 + w * 0.0024, half = 0.1 + L;
    const d = group(g, [RACK_X, RAIL_Y + R, slotZ(i)]);
    const mats = [std(0x1b1d22, { r: 0.55 }), std(0x1b1d22, { r: 0.55 })];
    const heads = [];
    for (const s of [-1, 1]) {
      const h = add(d, G.cyl(R, R, L, 6), mats[s < 0 ? 0 : 1], [s * (0.1 + L / 2), 0, 0], { rot: [Math.PI / 6, 0, Math.PI / 2] });
      heads.push(h);
      add(d, G.cyl(R * 0.62, R * 0.62, 0.012, 20), chrome, [s * 0.103, 0, 0], { rot: [0, 0, Math.PI / 2] });
    }
    add(d, G.cyl(0.017, 0.017, 0.2, 12), chrome, [0, 0, 0], { rot: [0, 0, Math.PI / 2] });
    const lt = labelTex(w);
    add(d, G.circle(R * 0.82, 32), std(0xffffff, { r: 0.5, map: lt, e: 0xffffff, ei: 0.55, emap: lt }), [half + 0.0015, 0, 0], { rot: [0, Math.PI / 2, 0], cast: false });
    d.traverse((o) => { if (o.isMesh) o.userData.db = i; });
    return { g: d, w, R, slot: i, mats, lift: 0, gLift: 0, anim: null };
  });

  // flat bench, plates, med ball
  const bench = group(g, [-4.25, 0, -2.35]);
  add(bench, G.rbox(1.15, 0.09, 0.3, 0.03), std(0x1c1f26, { r: 0.6 }), [0, 0.45, 0]);
  add(bench, G.box(1.0, 0.04, 0.08), steel, [0, 0.38, 0]);
  for (const x of [-0.42, 0.42]) { add(bench, G.box(0.06, 0.36, 0.06), steel, [x, 0.2, 0]); add(bench, G.box(0.06, 0.04, 0.42), steel, [x, 0.02, 0]); }
  for (const [z, r] of [[-4.12, 0.22], [-4.06, 0.19], [-4.0, 0.15]]) {
    add(g, G.cyl(r, r, 0.04, 36), rubber, [-5.7, r + 0.02, z + 0.08], { rot: [Math.PI / 2 - 0.15, 0, 0] });
  }
  add(g, G.sph(0.16, 24, 16), std(0x3a2a22, { r: 0.8 }), [-3.6, 0.17, -1.25]);

  // whiteboard
  const wb = canvasTex(1024, 576, (c, w, h) => {
    c.fillStyle = "#f2f2ee"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#1d3c7a"; c.font = `700 56px ${FONT.sans}`; c.fillText("GYM FLOOR", 48, 92);
    c.fillStyle = "#333"; c.font = `500 34px ${FONT.sans}`;
    c.fillText("Open 06:00 – 22:00", 48, 160);
    c.fillStyle = "#7a1f24"; c.font = `600 34px ${FONT.sans}`;
    c.fillText("Classes:", 48, 230);
    c.fillStyle = "#333"; c.font = `500 30px ${FONT.sans}`;
    c.fillText("HIIT 07:00  ·  Boxing 18:30  ·  Mobility 20:00", 48, 276);
    c.fillStyle = "#1f6b45"; c.font = `600 32px ${FONT.sans}`;
    ["✓ Members checked in", "✓ Equipment check", "□ Rerack the dumbbells!"].forEach((t, i) => c.fillText(t, 48, 360 + i * 50));
    c.strokeStyle = "#7a1f24"; c.lineWidth = 5; c.beginPath(); c.moveTo(48, 480); c.quadraticCurveTo(300, 500, 480, 474); c.stroke();
  });
  add(g, G.box(0.05, 0.98, 1.72), std(0xbfc4cc, { r: 0.3, m: 0.7 }), [-5.97, 1.85, -2.45]);
  add(g, G.plane(1.64, 0.9), std(0xd9d9d4, { r: 0.5, map: wb, e: 0xffffff, ei: 0.05, emap: wb }), [-5.94, 1.85, -2.45], { rot: [0, Math.PI / 2, 0], cast: false });
  const gl = new THREE.PointLight(0xdfe8ff, 1.3, 4, 1.8);
  gl.position.set(-4.6, 2.3, -2.4);
  gl.userData.minor = true;
  ctx.scene.add(gl);

  // ── the game ───────────────────────────────────────────────────────────────
  const order = () => dbs.slice().sort((a, b) => a.slot - b.slot).map((d) => d.w);
  const inPlace = () => order().filter((w, k) => w === WEIGHTS[k]).length;
  let moves = 0, best = 0, selected = null, solved = false, refreshPanel = null;

  function minSwaps(perm) {
    const seen = new Array(perm.length).fill(false);
    let cycles = 0;
    for (let i = 0; i < perm.length; i++) {
      if (seen[i]) continue; cycles++;
      let j = i; while (!seen[j]) { seen[j] = true; j = perm[j]; }
    }
    return perm.length - cycles;
  }
  function shuffle(instant = false) {
    let perm;
    do {
      perm = [0, 1, 2, 3, 4, 5];
      for (let i = perm.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    } while (minSwaps(perm) < 3);
    // perm[k] = which weight index sits in slot k
    perm.forEach((wi, k) => {
      const d = dbs[wi];
      const from = d.g.position.clone();
      d.slot = k;
      const to = new THREE.Vector3(RACK_X, RAIL_Y + d.R, slotZ(k));
      if (instant) d.g.position.copy(to); else d.anim = { from, to, t: 0, h: 0.18 };
    });
    // slot k holds weight perm[k]; target slot of weight perm[k] is perm[k] -> mapping
    const target = new Array(6); perm.forEach((wi, k) => (target[k] = wi));
    best = minSwaps(target);
    moves = 0; solved = false; select(null);
    refreshPanel?.();
  }
  function select(i) {
    if (selected !== null) { dbs[selected].gLift = 0; dbs[selected].mats.forEach((m) => m.emissive.setHex(0x000000)); }
    selected = i;
    if (i !== null) { dbs[i].gLift = 0.12; dbs[i].mats.forEach((m) => { m.emissive.setHex(0xe5c483); m.emissiveIntensity = 0.35; }); }
  }
  function swap(a, b) {
    const A = dbs[a], B = dbs[b];
    [A.slot, B.slot] = [B.slot, A.slot];
    for (const d of [A, B]) d.anim = { from: d.g.position.clone(), to: new THREE.Vector3(RACK_X, RAIL_Y + d.R, slotZ(d.slot)), t: 0, h: 0.28 };
    moves++;
    ctx.sound.clack();
    select(null);
    if (inPlace() === 6) {
      solved = true;
      setTimeout(() => {
        ctx.sound.chime(true);
        ctx.ui.toast(moves <= best ? `Rack sorted in ${moves} swaps. That's the fewest possible.` : `Rack sorted in ${moves} swaps. Fewest possible: ${best}.`);
      }, 450);
    }
    refreshPanel?.();
  }
  shuffle(true);

  return {
    id: "gym",
    group: g,
    pose: { pos: [-1.0, 2.85, 0.7], target: [-5.2, 1.05, -2.45] },
    anchor: new THREE.Vector3(-5.5, 2.75, -2.45),
    slots: () => dbs.map((d) => d.slot),
    label: () => (solved ? "RACK · SORTED ✓" : `RACK · ${inPlace()} of 6 in place`),
    hover(hit) {
      const i = hit.object.userData.db;
      if (i === undefined) return null;
      if (solved) return "Shuffle in the panel to play again";
      return selected === null || selected === i ? `Pick up ${dbs[i].w} kg` : `Swap with ${dbs[i].w} kg`;
    },
    click(hit) {
      const i = hit.object.userData.db;
      if (i === undefined || solved) return i !== undefined;
      if (selected === null) { select(i); ctx.sound.tick(); }
      else if (selected === i) select(null);
      else swap(selected, i);
      return true;
    },
    update(dt, t) {
      for (const d of dbs) {
        d.lift = damp(d.lift, d.gLift, 10, dt);
        if (d.anim) {
          d.anim.t = Math.min(1, d.anim.t + dt / 0.55);
          const k = d.anim.t * d.anim.t * (3 - 2 * d.anim.t);
          d.g.position.lerpVectors(d.anim.from, d.anim.to, k);
          d.g.position.y += Math.sin(Math.PI * k) * d.anim.h;
          if (d.anim.t >= 1) d.anim = null;
        } else {
          d.g.position.y = RAIL_Y + d.R + d.lift;
        }
      }
      const k = solved ? 1.8 + Math.sin(t * 4) * 0.8 : 0.6 + (inPlace() / 6) * 1.2;
      if (solved) ledMat.color.setRGB(0.5, 1, 0.7).multiplyScalar(k); else ledMat.color.setRGB(0.9, 0.77, 0.51).multiplyScalar(k);
    },
    widget(el) {
      el.innerHTML = `
        <h3>Mini-game: rerack the dumbbells</h3>
        <p class="small">Somebody left the rack in a mess. Click a dumbbell, then another to swap them. Get them in order from 6 kg on the left to 16 kg on the right.</p>
        <div class="tiles">
          <div><b id="g-in">0/6</b><span>In place</span></div>
          <div><b id="g-moves">0</b><span>Swaps</span></div>
          <div><b id="g-best">0</b><span>Fewest possible</span></div>
        </div>
        <div class="row"><button class="btn ghost" id="g-shuffle">Shuffle again</button></div>
        <p class="small dim" id="g-msg"></p>`;
      const $ = (id) => el.querySelector("#" + id);
      $("g-shuffle").onclick = () => { shuffle(false); ctx.sound.clack(); };
      refreshPanel = () => {
        if (!$("g-in")) { refreshPanel = null; return; }
        $("g-in").textContent = `${inPlace()}/6`;
        $("g-moves").textContent = moves;
        $("g-best").textContent = best;
        $("g-msg").textContent = solved ? (moves <= best ? "Perfect: the fewest swaps possible." : "Sorted. Can you do it in fewer swaps?") : "";
      };
      refreshPanel();
    },
  };
}
