import * as THREE from "three";
import { G, add, std, glow, group, canvasTex, FONT, neonTex, lathe, damp } from "../core/util.js";
import { PROFILE } from "../content.js";

// Amateur MMA: a heavy bag that swings when you hit it, 30-second rounds.
const PIVOT = new THREE.Vector3(-4.45, 3.06, 2.05);
const L = 1.62; // pivot to bag centre

export function build(ctx) {
  const g = group(ctx.scene);
  const steel = std(0x22252c, { r: 0.4, m: 0.75 });
  const chrome = std(0xa9b0ba, { r: 0.25, m: 1 });

  // mat with a painted octagon
  const matTex = canvasTex(1024, 1024, (c, w, h) => {
    c.fillStyle = "#121318"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(255,255,255,.05)"; c.lineWidth = 3;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * w / 4, 0); c.lineTo(i * w / 4, h); c.stroke(); c.beginPath(); c.moveTo(0, i * h / 4); c.lineTo(w, i * h / 4); c.stroke(); }
    const oct = (r, lw, col) => {
      c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
      for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i / 8) * Math.PI * 2; c.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); }
      c.closePath(); c.stroke();
    };
    oct(440, 14, "#a3212e"); oct(418, 3, "rgba(163,33,46,.6)");
    c.fillStyle = "rgba(163,33,46,.85)"; c.font = `italic 600 64px ${FONT.serif}`; c.textAlign = "center";
    c.fillText("Train hard. Stay humble.", w / 2, h - 70);
  });
  add(ctx.scene, G.box(3.1, 0.025, 3.7), std(0xffffff, { r: 0.8, map: matTex }), [-4.43, 0.0125, 2.35], { cast: false });

  // wall bracket
  add(g, G.box(0.08, 0.3, 0.22), steel, [-5.93, 3.02, PIVOT.z]);
  add(g, G.box(1.5, 0.07, 0.07), steel, [-5.2, 3.1, PIVOT.z]);
  add(g, G.box(0.08, 0.3, 0.22), steel, [-5.93, 2.45, PIVOT.z]);
  const brace = add(g, G.box(1.0, 0.05, 0.05), steel, [-5.5, 2.77, PIVOT.z]);
  brace.rotation.z = 0.62;
  add(g, G.cyl(0.03, 0.03, 0.06, 12), chrome, [PIVOT.x, 3.05, PIVOT.z]);

  // the swinging assembly
  const swing = group(g, PIVOT.toArray());
  for (let i = 0; i < 7; i++) {
    add(swing, G.torus(0.028, 0.007, 6, 12), chrome, [0, -0.06 - i * 0.075, 0], { rot: [0, (i % 2) * Math.PI / 2, 0] });
  }
  add(swing, G.sph(0.03, 12, 8), chrome, [0, -0.62, 0]);
  const spin = group(swing, [0, -L, 0]);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const strap = add(spin, G.cyl(0.006, 0.006, 0.4, 4), chrome, [Math.cos(a) * 0.09, L - 0.82, Math.sin(a) * 0.09]);
    strap.rotation.set(-Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4);
  }
  const bagTex = canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = "#1a1b20"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    c.fillStyle = "#9d1f2b";
    c.fillRect(0, 40, w, 40); c.fillRect(0, h - 80, w, 40);
    c.fillStyle = "rgba(0,0,0,.35)";
    for (let x = 0; x < w; x += 256) c.fillRect(x, 0, 3, h);
    c.save(); c.translate(w * 0.25, h / 2); c.rotate(-Math.PI / 2);
    c.fillStyle = "#e9e4da"; c.font = `600 52px ${FONT.mono}`; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("HEAVY", 0, 0); c.restore();
  });
  const bagProfile = [[0, -0.6], [0.14, -0.6], [0.19, -0.56], [0.2, -0.5], [0.2, 0.5], [0.19, 0.56], [0.14, 0.6], [0, 0.6]];
  const bagMat = std(0xffffff, { r: 0.5, map: bagTex });
  const bag = add(spin, lathe(bagProfile, 40), bagMat, [0, 0, 0]);
  bag.userData.action = "bag";
  add(spin, G.cyl(0.07, 0.07, 0.03, 16), chrome, [0, 0.61, 0]);

  // neon
  const neon = neonTex("Discipline", { color: "#ff3b52" });
  add(g, G.plane(2.3, 0.5), glow(0xffffff, 1.9, { map: neon, transparent: true, add: true }), [-5.955, 2.62, 2.25], { rot: [0, Math.PI / 2, 0], cast: false });
  const neonLight = new THREE.PointLight(0xff3b52, 2.4, 4.2, 1.8);
  neonLight.position.set(-5.4, 2.55, 2.25);
  ctx.scene.add(neonLight);

  // gloves on a hook
  add(g, G.cyl(0.012, 0.012, 0.12, 8), chrome, [-5.9, 1.72, 3.75], { rot: [0, 0, Math.PI / 2] });
  for (const [dz, rz] of [[-0.09, 0.15], [0.09, -0.12]]) {
    const gl = group(g, [-5.86, 1.48, 3.75 + dz]);
    gl.rotation.set(rz, 0, 0.12);
    add(gl, G.sph(0.11, 20, 14), std(0xa3212e, { r: 0.45 }), [0, 0, 0], { s: [0.85, 1.15, 0.95] });
    add(gl, G.cyl(0.065, 0.07, 0.12, 16), std(0x16171b, { r: 0.6 }), [0, 0.15, 0]);
    add(gl, G.sph(0.045, 12, 10), std(0xa3212e, { r: 0.45 }), [0.06, -0.02, 0.07]);
  }
  // photo frame (uses PROFILE.fightPhoto if set)
  const frame = group(g, [-5.95, 1.75, 0.75]);
  frame.rotation.y = Math.PI / 2;
  add(frame, G.box(0.66, 0.84, 0.04), std(0x111216, { r: 0.4 }), [0, 0, 0]);
  const ph = canvasTex(512, 640, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2a1418"); gr.addColorStop(1, "#0d0f14");
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(229,196,131,.6)"; c.setLineDash([12, 10]); c.lineWidth = 4; c.strokeRect(40, 40, w - 80, h - 80); c.setLineDash([]);
    c.fillStyle = "#e9e4da"; c.textAlign = "center"; c.font = `italic 500 64px ${FONT.serif}`; c.fillText("Fight night", w / 2, h / 2 - 20);
    c.fillStyle = "#e5c483"; c.font = `500 22px ${FONT.mono}`; c.fillText("ADD A PHOTO:", w / 2, h / 2 + 50); c.fillText("photos/fight.jpg", w / 2, h / 2 + 84);
  });
  const photoMat = std(0xffffff, { r: 0.6, map: ph, e: 0xffffff, ei: 0.25, emap: ph });
  add(frame, G.plane(0.58, 0.76), photoMat, [0, 0, 0.021], { cast: false });
  if (PROFILE.fightPhoto) {
    new THREE.TextureLoader().load(PROFILE.fightPhoto, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      const ia = t.image.width / t.image.height, fa = 0.58 / 0.76;
      if (ia > fa) { t.repeat.set(fa / ia, 1); t.offset.set((1 - fa / ia) / 2, 0); } else { t.repeat.set(1, ia / fa); t.offset.set(0, (1 - ia / fa) / 2); }
      photoMat.map = t; photoMat.emissiveMap = t; photoMat.needsUpdate = true;
    });
  }
  // water bottle + towel
  add(g, G.cyl(0.04, 0.04, 0.22, 16), std(0x2f6aa3, { r: 0.3, m: 0.2 }), [-3.15, 0.135, 3.95]);
  add(g, G.cyl(0.025, 0.03, 0.04, 12), std(0x111111), [-3.15, 0.265, 3.95]);
  add(g, G.rbox(0.42, 0.04, 0.26, 0.02), std(0xe9e4da, { r: 0.95 }), [-3.45, 0.045, 4.0], { rot: [0, 0.4, 0] });

  // ── physics + game ────────────────────────────────────────────────────────
  const a = new THREE.Vector2(), w = new THREE.Vector2();
  let tw = 0, tws = 0, squash = 0;
  const K = 9.81 / L;
  let best = 0;
  try { best = +localStorage.getItem("room-bag-best") || 0; } catch {}
  const R = { on: false, end: 0, strikes: 0, combo: 0, bestCombo: 0, last: -9, jabCross: 0 };
  let now = 0, refreshPanel = null;
  const tmpV = new THREE.Vector3(), right = new THREE.Vector3(), centre = new THREE.Vector3();

  function strike(hit) {
    const cam = ctx.camera;
    // direction of the punch: from the camera through the hit point, flattened
    tmpV.copy(hit.point).sub(cam.position); tmpV.y = 0; tmpV.normalize();
    right.set(1, 0, 0).applyQuaternion(cam.quaternion); right.y = 0; right.normalize();
    spin.getWorldPosition(centre);
    const lat = hit.point.clone().sub(centre).dot(right);
    const y = hit.point.y - centre.y;
    let name;
    if (y > 0.15) name = lat < -0.07 ? "Left hook" : lat > 0.07 ? "Right hook" : (R.jabCross++ % 2 ? "Cross" : "Jab");
    else if (y > -0.22) name = lat < -0.07 ? "Left body shot" : lat > 0.07 ? "Right body shot" : "Uppercut";
    else name = Math.abs(lat) < 0.06 ? "Knee" : lat < 0 ? "Left low kick" : "Right low kick";
    const kick = name.includes("kick") || name === "Knee";
    if (!R.on) { R.on = true; R.end = now + 30; R.strikes = 0; R.combo = 0; R.bestCombo = 0; ctx.sound.bell(); }
    R.combo = now - R.last < 0.8 ? R.combo + 1 : 1;
    R.last = now;
    R.strikes++;
    R.bestCombo = Math.max(R.bestCombo, R.combo);
    const power = Math.min(99, Math.round(68 + Math.random() * 18 + R.combo * 2 + (kick ? 6 : 0)));
    const imp = (0.18 + power / 400) * (kick ? 1.3 : 1);
    w.x += tmpV.x * imp; w.y += tmpV.z * imp;
    tws += lat * 9 * (name.includes("hook") ? 1.6 : 1);
    squash = 1;
    ctx.sound.thud(power / 100);
    ctx.ui.pop(hit.point.clone().add(new THREE.Vector3(0, 0.25, 0)), `${name} · ${power}${R.combo > 1 ? ` · ×${R.combo}` : ""}`, "strike");
    refreshPanel?.();
  }

  const fmt = (s) => `0:${String(Math.max(0, Math.ceil(s))).padStart(2, "0")}`;

  return {
    id: "fight",
    group: g,
    pose: { pos: [-1.35, 2.35, 5.6], target: [-4.6, 1.5, 1.85] },
    anchor: new THREE.Vector3(-4.45, 3.45, 2.05),
    label: () => (R.on ? `ROUND · ${fmt(R.end - now)} · ${R.strikes} strikes` : "HEAVY BAG · READY"),
    hover(hit) { return hit.object.userData.action === "bag" ? "Throw a strike" : null; },
    click(hit) {
      if (hit.object.userData.action === "bag") { strike(hit); return true; }
      return false;
    },
    update(dt) {
      now += dt;
      // pendulum
      w.x += (-K * a.x - 0.55 * w.x) * dt; w.y += (-K * a.y - 0.55 * w.y) * dt;
      a.x += w.x * dt; a.y += w.y * dt;
      swing.rotation.z = a.x; swing.rotation.x = -a.y;
      tws += (-3 * tw - 1.2 * tws) * dt; tw += tws * dt;
      spin.rotation.y = tw;
      squash = damp(squash, 0, 9, dt);
      bag.scale.set(1 - squash * 0.05, 1 + squash * 0.02, 1 - squash * 0.05);
      if (R.on && now >= R.end) {
        R.on = false;
        ctx.sound.bell();
        const pb = R.strikes > best;
        if (pb) { best = R.strikes; try { localStorage.setItem("room-bag-best", String(best)); } catch {} }
        ctx.ui.toast(`Round over: ${R.strikes} strikes, best combo ×${R.bestCombo}.${pb ? " New personal best!" : ""}`);
        refreshPanel?.();
      }
      if (R.on && refreshPanel && Math.floor(now * 4) !== Math.floor((now - dt) * 4)) refreshPanel();
    },
    widget(el) {
      el.innerHTML = `
        <h3>Hit the bag</h3>
        <p class="small">Click or tap the bag. Where you hit decides the strike: head height for jabs, crosses and hooks, the middle for body shots, low for kicks. Strikes less than a second apart build a combo. A round lasts 30 seconds.</p>
        <div class="tiles four">
          <div><b id="f-time">0:30</b><span>Round</span></div>
          <div><b id="f-n">0</b><span>Strikes</span></div>
          <div><b id="f-c">×0</b><span>Best combo</span></div>
          <div><b id="f-pb">0</b><span>Personal best</span></div>
        </div>`;
      const $ = (id) => el.querySelector("#" + id);
      refreshPanel = () => {
        if (!$("f-n")) { refreshPanel = null; return; }
        $("f-time").textContent = R.on ? fmt(R.end - now) : "0:30";
        $("f-n").textContent = R.strikes;
        $("f-c").textContent = "×" + R.bestCombo;
        $("f-pb").textContent = best;
      };
      refreshPanel();
    },
  };
}
