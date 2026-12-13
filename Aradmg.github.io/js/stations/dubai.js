import * as THREE from "three";
import { G, add, std, glow, group, canvasTex, FONT, rng, html } from "../core/util.js";
import { ENQUIRIES } from "../content.js";

// Client advisory, Dubai: a chart table with a live container-ship route,
// clocks for London and Dubai, and a lightbox of the Dubai skyline.
const LON0 = -14, LON1 = 64, LAT0 = 6, LAT1 = 60;
const TW = 2.06, TD = 1.7;

export function build(ctx) {
  const g = group(ctx.scene);
  const walnut = std(0x3e2617, { r: 0.55 });
  const metal = std(0x1a1d23, { r: 0.35, m: 0.7 });
  const brass = std(0xc9a35d, { r: 0.3, m: 0.9 });

  // ── compass rug (not clickable, so added straight to the scene) ───────────
  const rugTex = canvasTex(1024, 1024, (c, w, h) => {
    const cx = w / 2, cy = h / 2;
    c.fillStyle = "#16233d"; c.beginPath(); c.arc(cx, cy, 510, 0, 7); c.fill();
    c.strokeStyle = "#c9a35d"; c.lineWidth = 10; c.beginPath(); c.arc(cx, cy, 480, 0, 7); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, 455, 0, 7); c.stroke();
    c.beginPath(); c.arc(cx, cy, 300, 0, 7); c.stroke();
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2, l = i % 9 === 0 ? 36 : 16;
      c.lineWidth = i % 9 === 0 ? 4 : 2;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * 455, cy + Math.sin(a) * 455); c.lineTo(cx + Math.cos(a) * (455 - l), cy + Math.sin(a) * (455 - l)); c.stroke();
    }
    const star = (n, R, r, rot, fill) => {
      c.fillStyle = fill; c.beginPath();
      for (let i = 0; i < n * 2; i++) {
        const a = rot + (i / (n * 2)) * Math.PI * 2, rad = i % 2 ? r : R;
        c.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
      }
      c.closePath(); c.fill();
    };
    star(4, 250, 50, -Math.PI / 2 + Math.PI / 4, "#22365c");
    star(4, 390, 60, -Math.PI / 2, "#c9a35d");
    star(4, 390, 60, -Math.PI / 2, "rgba(0,0,0,0)");
    c.fillStyle = "#16233d"; c.beginPath(); c.arc(cx, cy, 34, 0, 7); c.fill();
    c.fillStyle = "#c9a35d"; c.font = `600 54px ${FONT.serif}`; c.textAlign = "center"; c.textBaseline = "middle";
    [["N", 0, -405], ["E", 405, 0], ["S", 0, 405], ["W", -405, 0]].forEach(([t, x, y]) => c.fillText(t, cx + x, cy + y));
  });
  const rug = add(ctx.scene, G.cyl(2.05, 2.05, 0.012, 64), [std(0x1a2440, { r: 1 }), std(0xffffff, { r: 0.97, map: rugTex }), std(0x1a2440)], [-0.3, 0.006, -0.95], { cast: false });
  rug.rotation.y = 0;

  // ── chart table ────────────────────────────────────────────────────────────
  const t = group(g, [-0.3, 0, -1.05]);
  add(t, G.rbox(TW + 0.2, 0.08, TD + 0.2, 0.02), walnut, [0, 0.9, 0]);
  for (const x of [-0.85, 0.85]) {
    add(t, G.box(0.08, 0.86, 0.08), walnut, [x, 0.43, -0.6]);
    add(t, G.box(0.08, 0.86, 0.08), walnut, [x, 0.43, 0.6]);
  }
  add(t, G.box(1.7, 0.05, 0.05), walnut, [0, 0.2, 0]);
  add(t, G.box(1.82, 0.03, 0.03), brass, [0, 0.86, TD / 2 + 0.1]);
  const chart = chartTexture();
  const mapMat = std(0x000000, { r: 0.9, e: 0xffffff, ei: 1, emap: chart.tex });
  mapMat.envMapIntensity = 0;
  const mapMesh = add(t, G.plane(TW, TD), mapMat, [0, 0.942, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  mapMesh.userData.action = "map";
  const mapLight = new THREE.PointLight(0x5fa8ff, 1.6, 2.6, 1.8);
  mapLight.position.set(-0.3, 1.25, -1.05);
  mapLight.userData.minor = true;
  ctx.scene.add(mapLight);

  // the ship
  const ship = group(t, [0, 0.95, 0]);
  add(ship, G.rbox(0.15, 0.022, 0.04, 0.008), std(0x1c2230, { r: 0.5 }), [0, 0.011, 0]);
  add(ship, G.box(0.15, 0.006, 0.041), std(0x9b2b2b, { r: 0.6 }), [0, 0.004, 0], { cast: false });
  const cc = [0xc2462e, 0x2f6aa3, 0xd9a03f, 0x3f7f5b, 0xc8c3b8];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) add(ship, G.box(0.022, 0.016, 0.016), std(cc[(i + j * 2) % 5], { r: 0.6 }), [-0.04 + i * 0.024, 0.03, -0.009 + j * 0.018]);
  add(ship, G.box(0.02, 0.03, 0.03), std(0xe9e4da, { r: 0.6 }), [0.055, 0.036, 0]);
  const wake = add(ship, G.plane(0.18, 0.03), glow(0x9fd2ff, 1.6, { op: 0.45, add: true }), [-0.15, 0.002, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // pulsing rings at the two ports
  const ringMat = glow(0xe5c483, 2.2, { op: 0.8, add: true, side: THREE.DoubleSide });
  const ports = [chart.toTable(0.12, 51.5), chart.toTable(55.03, 25.0)].map(([x, z]) => {
    const r = add(t, G.ring(0.02, 0.028, 40), ringMat.clone(), [x, 0.95, z], { rot: [-Math.PI / 2, 0, 0], cast: false });
    return r;
  });

  // ── back wall: sideboard, containers, skyline lightbox, clocks ────────────
  const sb = group(g, [-0.3, 0, -4.22]);
  add(sb, G.rbox(2.0, 0.7, 0.46, 0.015), std(0x1e2431, { r: 0.55 }), [0, 0.4, 0]);
  for (const x of [-0.5, 0.5]) add(sb, G.box(0.96, 0.62, 0.005), std(0x252c3b, { r: 0.5 }), [x, 0.4, 0.232], { cast: false });
  for (const x of [-0.05, 0.05]) add(sb, G.box(0.012, 0.18, 0.02), brass, [x, 0.42, 0.25]);
  for (const x of [-0.92, 0.92]) add(sb, G.box(0.03, 0.06, 0.03), metal, [x, 0.03, 0.18]);
  const containerTex = (col) => canvasTex(128, 64, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 6) { c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(x, 0, 2, h); }
    c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
  }, { aniso: 4 });
  const cols = ["#b5452f", "#2f6aa3", "#d39b3a", "#3f7f5b", "#7d3b5c", "#c8c3b8"];
  const stack = [[-0.45, 0], [-0.08, 0], [0.29, 0], [-0.27, 1], [0.1, 1], [-0.08, 2]];
  stack.forEach(([x, lvl], i) => {
    const tx = containerTex(cols[i]);
    add(sb, G.box(0.36, 0.15, 0.15), std(0xffffff, { r: 0.6, map: tx }), [x, 0.75 + 0.075 + lvl * 0.152, 0.02], { rot: [0, (i % 2 ? 0.04 : -0.03), 0] });
  });

  const sky = skylineTex();
  add(g, G.box(1.9, 1.05, 0.06), std(0x0e1118, { r: 0.4, m: 0.4 }), [-0.3, 1.85, -4.47]);
  add(g, G.plane(1.8, 0.95), std(0x000000, { e: 0xffffff, ei: 1.15, emap: sky, map: sky, r: 0.3 }), [-0.3, 1.85, -4.438], { cast: false });
  const lb = new THREE.PointLight(0xff9a6b, 1.1, 2.4, 2);
  lb.position.set(-0.3, 1.85, -4.0);
  lb.userData.minor = true;
  ctx.scene.add(lb);

  const clocks = [
    clock(g, [-0.85, 2.88, -4.47], "LONDON", "Europe/London"),
    clock(g, [0.25, 2.88, -4.47], "DUBAI", "Asia/Dubai"),
  ];

  // ── ship along the route ──────────────────────────────────────────────────
  const route = chart.route;
  let s = 0, dir = 1, pause = 0;
  const tmp = new THREE.Vector2();

  function timeIn(tz) {
    try { return new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()); }
    catch { return "--:--"; }
  }

  let quiz = { i: 0, score: 0, answered: false };

  return {
    id: "dubai",
    group: g,
    pose: { pos: [1.25, 4.25, 2.8], target: [-0.4, 1.2, -1.95] },
    anchor: new THREE.Vector3(-0.3, 3.45, -3.9),
    label: () => `LDN ${timeIn("Europe/London")} · DXB ${timeIn("Asia/Dubai")}`,
    hover(hit) { return hit.object.userData.action === "map" ? "London → Dubai, via Suez" : null; },
    update(dt, time) {
      clocks.forEach((c) => c.update());
      if (pause > 0) { pause -= dt; }
      else {
        s += (dt / 26) * dir;
        if (s >= 1 || s <= 0) { s = Math.min(1, Math.max(0, s)); dir *= -1; pause = 2.5; }
      }
      const p = route.at(s, tmp), ahead = route.at(Math.min(1, Math.max(0, s + 0.004 * dir)), new THREE.Vector2());
      ship.position.x = p.x; ship.position.z = p.y;
      const ang = Math.atan2(-(ahead.y - p.y), ahead.x - p.x);
      if (Math.hypot(ahead.x - p.x, ahead.y - p.y) > 1e-5) ship.rotation.y = ang;
      wake.material.opacity = pause > 0 ? 0.1 : 0.45;
      ports.forEach((r, i) => {
        const k = (time * 0.6 + i * 0.5) % 1;
        r.scale.setScalar(1 + k * 2.4);
        r.material.opacity = 0.85 * (1 - k);
      });
    },
    widget(el) {
      el.innerHTML = `
        <div class="clocks"><div><span>London</span><b id="ck-l"></b></div><div><span>Dubai</span><b id="ck-d"></b></div></div>
        <h3>Handle the enquiry</h3>
        <p class="small">A short role-play: three calls a client advisor gets every week. Pick the reply you'd give.</p>
        <div class="quiz" id="quiz"></div>`;
      const ck = () => {
        const l = el.querySelector("#ck-l"), d = el.querySelector("#ck-d");
        if (!l) return false;
        l.textContent = timeIn("Europe/London"); d.textContent = timeIn("Asia/Dubai");
        return true;
      };
      ck();
      const iv = setInterval(() => { if (!ck()) clearInterval(iv); }, 5000);
      const box = el.querySelector("#quiz");
      const render = () => {
        if (quiz.i >= ENQUIRIES.length) {
          const verdict = quiz.score === 3 ? "Every client handled well." : quiz.score === 2 ? "Nearly there." : "Have another go.";
          box.innerHTML = `<div class="q-card done"><p class="eyebrow">Result</p><p class="q-score">${quiz.score} / ${ENQUIRIES.length}</p><p>${verdict}</p><button class="btn ghost" id="q-again">Start again</button></div>`;
          box.querySelector("#q-again").onclick = () => { quiz = { i: 0, score: 0, answered: false }; render(); };
          return;
        }
        const q = ENQUIRIES[quiz.i];
        box.innerHTML = `<div class="q-card">
          <p class="eyebrow">${quiz.i + 1} / ${ENQUIRIES.length} · ${html(q.from)}</p>
          <p class="q-text">“${html(q.q)}”</p>
          <div class="q-opts">${q.options.map((o, i) => `<button class="q-opt" data-i="${i}"><span>${"ABC"[i]}</span>${html(o.t)}</button>`).join("")}</div>
          <div class="q-why" hidden></div></div>`;
        box.querySelectorAll(".q-opt").forEach((b) => b.onclick = () => {
          if (quiz.answered) return;
          quiz.answered = true;
          const o = q.options[+b.dataset.i];
          if (o.ok) quiz.score++;
          ctx.sound.chime(o.ok);
          box.querySelectorAll(".q-opt").forEach((bb, i) => { bb.disabled = true; if (q.options[i].ok) bb.classList.add("good"); else if (bb === b) bb.classList.add("bad"); });
          const why = box.querySelector(".q-why");
          why.hidden = false;
          why.innerHTML = `<b>${o.ok ? "Good call." : "Not quite."}</b> ${html(q.why)}<br><button class="btn gold small" id="q-next">${quiz.i + 1 < ENQUIRIES.length ? "Next enquiry →" : "See result →"}</button>`;
          why.querySelector("#q-next").onclick = () => { quiz.i++; quiz.answered = false; render(); };
        });
      };
      render();
    },
  };
}

function clock(parent, p, city, tz) {
  const g = group(parent, p);
  add(g, G.cyl(0.25, 0.25, 0.05, 48), std(0x15181f, { r: 0.35, m: 0.6 }), [0, 0, 0.025], { rot: [Math.PI / 2, 0, 0] });
  const face = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = "#efe9dc"; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill();
    c.fillStyle = "#1a1d24";
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2, big = i % 5 === 0;
      c.save(); c.translate(256, 256); c.rotate(a);
      c.fillRect(-(big ? 4 : 1.5), -232, big ? 8 : 3, big ? 30 : 14); c.restore();
    }
    c.font = `600 34px ${FONT.mono}`; c.textAlign = "center"; c.fillStyle = "#9a7a3c"; c.fillText(city, 256, 175);
    c.font = `400 20px ${FONT.mono}`; c.fillStyle = "#6b7280"; c.fillText(city === "LONDON" ? "GMT / BST" : "GST · UTC+4", 256, 360);
  });
  add(g, G.circle(0.23, 48), std(0xffffff, { r: 0.6, map: face, e: 0xffffff, ei: 0.12, emap: face }), [0, 0, 0.051], { cast: false });
  add(g, G.torus(0.235, 0.012, 8, 48), std(0xc9a35d, { r: 0.3, m: 0.9 }), [0, 0, 0.05]);
  const hand = (len, w, col, z) => {
    const h = new THREE.Group(); h.position.z = z; g.add(h);
    add(h, G.box(w, len, 0.004), std(col, { r: 0.4 }), [0, len / 2 - 0.02, 0], { cast: false });
    return h;
  };
  const hh = hand(0.12, 0.014, 0x1a1d24, 0.056), mm = hand(0.18, 0.009, 0x1a1d24, 0.06), ss = hand(0.2, 0.004, 0xb5452f, 0.064);
  add(g, G.cyl(0.012, 0.012, 0.02, 12), std(0xc9a35d, { r: 0.3, m: 0.9 }), [0, 0, 0.066], { rot: [Math.PI / 2, 0, 0] });
  let fmt = null;
  try { fmt = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "numeric", minute: "numeric", second: "numeric", hour12: false }); } catch {}
  return {
    update() {
      const now = new Date();
      let H = now.getHours(), M = now.getMinutes(), S = now.getSeconds();
      if (fmt) {
        const parts = Object.fromEntries(fmt.formatToParts(now).map((x) => [x.type, x.value]));
        H = +parts.hour % 24; M = +parts.minute; S = +parts.second;
      }
      const sec = S + now.getMilliseconds() / 1000;
      ss.rotation.z = -(sec / 60) * Math.PI * 2;
      mm.rotation.z = -((M + sec / 60) / 60) * Math.PI * 2;
      hh.rotation.z = -(((H % 12) + M / 60) / 12) * Math.PI * 2;
    },
  };
}

// ── the dot-matrix chart ─────────────────────────────────────────────────────
const LAND = [
  // Europe, Africa and Asia in one outline (lon, lat)
  [[-8.9,37.0],[-9.5,38.7],[-8.7,41.2],[-9.3,43.0],[-8.0,43.7],[-4.0,43.5],[-1.8,43.4],[-1.25,44.6],[-1.2,46.2],[-2.2,47.2],[-4.4,47.8],[-4.8,48.4],[-3.0,48.8],[-1.6,48.7],[-1.9,49.7],[-1.2,49.4],[0.2,49.5],[1.6,50.2],[1.9,51.0],[3.2,51.4],[4.0,52.0],[4.7,52.9],[6.0,53.5],[8.6,53.9],[8.6,55.4],[8.1,56.6],[10.6,57.7],[10.3,56.5],[10.9,55.4],[10.0,54.6],[11.0,54.0],[13.6,54.3],[16.0,54.3],[18.6,54.5],[21.0,55.3],[21.0,56.9],[23.5,57.0],[24.3,57.9],[23.4,59.0],[24.8,59.5],[28.0,59.5],[30.2,59.9],[28.0,60.5],[25.0,60.2],[22.0,63],[25,65.5],[21,64],[17.5,62.5],[18.5,60.5],[18.9,59.3],[16.5,57.5],[16.0,56.2],[14.2,55.4],[12.9,55.6],[12.6,56.2],[11.8,57.7],[11.0,59.0],[10.5,59.4],[9.0,58.6],[8.0,58.0],[6.6,58.1],[5.5,59.0],[5.0,60.5],[5.0,62.5],[10,66],[30,70],[70,70],[70,25.2],[64,25.2],[61.6,25.2],[58.8,25.6],[57.3,25.8],[56.4,27.1],[55.0,26.7],[53.5,26.9],[51.5,27.9],[50.3,29.4],[49.0,30.2],[48.5,29.9],[47.9,29.4],[48.6,28.0],[49.7,26.9],[50.2,26.2],[50.8,25.0],[51.2,26.1],[51.6,25.3],[51.6,24.6],[52.5,24.2],[54.0,24.2],[55.0,25.0],[55.4,25.3],[55.9,25.7],[56.2,26.3],[56.4,26.2],[56.3,25.0],[56.6,24.4],[57.9,23.7],[59.8,22.5],[58.7,20.4],[57.7,19.0],[56.6,18.0],[55.0,17.0],[52.2,15.6],[49.5,14.6],[48.0,14.0],[45.0,12.8],[43.5,12.7],[42.8,14.8],[42.6,16.5],[41.5,18.5],[40.0,20.5],[39.2,21.5],[38.2,24.0],[36.6,26.0],[35.2,28.0],[34.9,29.5],[34.5,28.5],[34.2,27.8],[33.5,28.3],[32.6,29.9],[32.6,29.5],[33.4,28.0],[33.9,27.0],[35.5,24.0],[37.2,21.0],[38.5,18.0],[39.5,15.5],[41.5,13.5],[43.3,11.8],[44.5,10.4],[47.5,11.2],[51.2,11.8],[51.0,10.4],[50.0,8.0],[49.0,6.0],[47,2],[10,0],[-10,2],[-13.5,8.0],[-15.0,10.8],[-16.8,12.6],[-17.5,14.7],[-16.5,16.5],[-16.1,18.0],[-16.9,21.0],[-15.9,23.7],[-14.5,26.0],[-13.2,27.7],[-11.5,28.3],[-9.8,29.9],[-9.6,31.5],[-8.5,33.3],[-6.8,34.1],[-5.9,35.8],[-5.3,35.9],[-2.9,35.2],[-1.0,35.7],[3.0,36.8],[6.6,37.1],[9.8,37.3],[11.0,37.0],[10.5,36.4],[11.1,35.2],[10.2,34.2],[11.0,33.2],[13.2,32.9],[15.2,32.3],[17.0,31.0],[19.0,30.3],[20.1,31.3],[20.0,32.1],[21.5,32.9],[23.0,32.6],[25.0,31.6],[27.5,31.3],[29.9,31.2],[31.0,31.6],[32.3,31.3],[34.2,31.3],[34.8,32.1],[35.0,33.0],[35.5,33.9],[35.9,34.8],[35.8,35.8],[36.2,36.6],[35.5,36.6],[34.6,36.8],[33.5,36.1],[32.0,36.5],[30.7,36.9],[29.5,36.2],[28.0,36.7],[27.3,37.4],[26.6,38.4],[26.2,39.4],[26.3,40.1],[26.2,40.6],[25.0,40.9],[23.7,40.6],[22.9,40.6],[22.6,39.5],[23.0,38.2],[23.7,37.9],[23.1,36.5],[22.4,36.4],[21.6,36.9],[21.1,37.9],[21.6,38.3],[20.8,38.9],[20.2,39.6],[19.4,40.3],[19.5,41.8],[18.5,42.4],[17.0,43.0],[15.5,43.9],[14.5,45.2],[13.7,45.6],[12.3,45.4],[12.3,44.5],[13.6,43.6],[14.2,42.4],[16.0,41.9],[16.9,41.1],[18.5,40.1],[17.2,40.4],[16.5,39.6],[17.1,39.0],[16.1,38.0],[15.6,38.3],[15.9,39.5],[15.3,40.0],[14.2,40.8],[13.0,41.3],[12.3,41.7],[11.1,42.4],[10.5,43.0],[10.2,43.9],[9.5,44.2],[8.9,44.4],[8.0,43.9],[7.3,43.7],[6.2,43.1],[5.0,43.4],[4.0,43.5],[3.2,43.0],[3.2,42.2],[2.2,41.4],[1.0,41.0],[0.0,39.8],[-0.3,39.5],[0.2,38.8],[-0.5,38.3],[-0.8,37.6],[-2.1,36.7],[-4.4,36.7],[-5.4,36.1],[-6.3,36.5],[-7.4,37.2]],
  // Great Britain
  [[-5.7,50.07],[-5.2,49.96],[-4.1,50.35],[-2.45,50.5],[-1.3,50.7],[-0.1,50.8],[1.4,51.1],[1.45,51.38],[0.9,51.5],[1.15,51.8],[1.75,52.48],[1.3,52.93],[0.3,52.95],[0.1,53.6],[-0.08,54.1],[-0.6,54.5],[-1.4,55.0],[-2.0,55.77],[-3.0,56.0],[-2.6,56.3],[-2.08,57.15],[-1.78,57.5],[-2.0,57.69],[-4.2,57.5],[-3.1,58.44],[-3.37,58.67],[-5.0,58.62],[-5.2,57.9],[-5.8,57.0],[-5.9,56.4],[-5.7,55.3],[-4.9,55.8],[-5.0,54.9],[-3.4,54.9],[-3.2,54.1],[-3.0,53.4],[-4.5,53.4],[-4.7,52.8],[-4.1,52.4],[-5.3,51.88],[-4.0,51.6],[-3.2,51.45],[-3.1,51.2],[-4.5,51.0],[-4.95,50.55]],
  // Ireland
  [[-10.0,51.6],[-8.5,51.6],[-6.4,52.2],[-6.0,53.3],[-6.0,54.0],[-5.5,54.6],[-6.2,55.2],[-7.3,55.35],[-8.5,54.8],[-8.7,54.3],[-10.0,54.2],[-9.9,53.5],[-9.0,53.2],[-9.9,52.5],[-10.4,52.1]],
  [[12.4,37.8],[13.4,38.2],[15.6,38.3],[15.1,37.4],[15.1,36.7],[14.3,36.8]],
  [[8.4,39.0],[9.6,39.2],[9.8,40.5],[9.5,41.2],[8.2,41.0],[8.4,39.9]],
  [[8.6,41.4],[9.4,41.4],[9.5,42.8],[9.3,43.0],[8.6,42.4]],
  [[23.5,35.3],[26.3,35.3],[26.2,35.0],[24.0,34.9]],
  [[32.3,34.7],[34.0,34.9],[34.6,35.7],[33.0,35.4],[32.3,35.1]],
  [[2.4,39.4],[3.4,39.5],[3.2,39.9],[2.6,39.8]],
];
const WATER = [
  // Black Sea
  [[28.9,41.3],[31.5,41.2],[33.5,42.0],[35.2,42.0],[36.8,41.3],[38.5,40.95],[40.5,41.0],[41.6,41.6],[41.5,42.5],[40.0,43.4],[38.0,44.6],[36.6,45.2],[35.5,45.1],[34.0,44.5],[33.4,45.2],[32.6,45.4],[33.5,46.0],[31.7,46.6],[30.7,46.5],[29.8,45.4],[28.7,44.3],[28.0,43.2],[27.9,42.5],[28.0,41.6]],
  // Caspian Sea
  [[47.2,46.0],[49.5,46.6],[51.5,47.0],[53.0,46.6],[53.0,45.3],[51.3,44.5],[51.2,43.5],[52.7,42.5],[53.0,41.5],[52.8,40.0],[53.6,39.0],[53.9,37.5],[53.0,36.9],[51.5,36.8],[50.0,37.4],[49.0,38.2],[49.3,39.5],[50.3,40.4],[49.5,41.0],[48.5,41.9],[47.6,43.0],[47.5,44.0],[47.0,44.6]],
];
const ROUTE = [[0.6,51.45],[1.6,51.0],[-1.0,50.2],[-5.0,49.6],[-8.2,47.0],[-9.9,43.5],[-9.8,38.7],[-9.2,36.6],[-5.6,35.95],[-2.0,36.2],[3.0,37.6],[11.6,37.4],[15.0,35.8],[22.0,34.2],[28.0,32.6],[32.35,31.4],[32.55,30.4],[32.6,29.7],[33.3,28.0],[34.6,26.4],[38.6,20.5],[41.4,16.0],[43.4,12.6],[46.0,12.3],[50.0,13.2],[54.0,14.8],[57.5,18.5],[60.4,22.4],[58.5,24.3],[56.6,26.55],[56.0,26.4],[55.3,25.6],[55.03,25.05]];

function chartTexture() {
  const W = 1600, H = 1320;
  const X = (lon) => ((lon - LON0) / (LON1 - LON0)) * W;
  const Y = (lat) => ((LAT1 - lat) / (LAT1 - LAT0)) * H;
  // land mask
  const mask = document.createElement("canvas"); mask.width = W; mask.height = H;
  const mg = mask.getContext("2d");
  mg.fillStyle = "#000"; mg.fillRect(0, 0, W, H);
  const poly = (pts, col) => { mg.fillStyle = col; mg.beginPath(); pts.forEach(([lo, la], i) => (i ? mg.lineTo(X(lo), Y(la)) : mg.moveTo(X(lo), Y(la)))); mg.closePath(); mg.fill(); };
  LAND.forEach((p) => poly(p, "#fff"));
  WATER.forEach((p) => poly(p, "#000"));
  const md = mg.getImageData(0, 0, W, H).data;
  const isLand = (x, y) => md[(Math.floor(y) * W + Math.floor(x)) * 4] > 128;

  const tex = canvasTex(W, H, (c) => {
    const bg = c.createRadialGradient(W * 0.55, H * 0.5, 100, W * 0.5, H * 0.5, W * 0.8);
    bg.addColorStop(0, "#0b1d3b"); bg.addColorStop(1, "#060d1c");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    // graticule
    c.strokeStyle = "rgba(120,170,230,.10)"; c.lineWidth = 2;
    for (let lo = -10; lo <= 60; lo += 10) { c.beginPath(); c.moveTo(X(lo), 0); c.lineTo(X(lo), H); c.stroke(); }
    for (let la = 10; la <= 60; la += 10) { c.beginPath(); c.moveTo(0, Y(la)); c.lineTo(W, Y(la)); c.stroke(); }
    // dots
    const step = 13;
    for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) {
      if (isLand(x, y)) { c.fillStyle = "rgba(130,180,240,.62)"; c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill(); }
      else { c.fillStyle = "rgba(130,180,240,.07)"; c.fillRect(x - 1, y - 1, 2, 2); }
    }
    // route glow + dashes
    const path = () => { c.beginPath(); ROUTE.forEach(([lo, la], i) => (i ? c.lineTo(X(lo), Y(la)) : c.moveTo(X(lo), Y(la)))); };
    c.lineJoin = "round"; c.lineCap = "round";
    c.strokeStyle = "rgba(229,196,131,.18)"; c.lineWidth = 16; path(); c.stroke();
    c.strokeStyle = "#f1d391"; c.lineWidth = 4; c.setLineDash([16, 12]); path(); c.stroke(); c.setLineDash([]);
    // places
    const place = (lon, lat, name, big, dx = 18, dy = -14, align = "left") => {
      c.fillStyle = big ? "#ffe3a6" : "rgba(229,196,131,.8)";
      c.beginPath(); c.arc(X(lon), Y(lat), big ? 9 : 5, 0, 7); c.fill();
      c.font = `${big ? 600 : 500} ${big ? 30 : 21}px ${FONT.mono}`; c.textAlign = align;
      c.fillStyle = big ? "#ffe3a6" : "rgba(200,215,235,.75)";
      c.fillText(name, X(lon) + dx, Y(lat) + dy);
    };
    place(0.12, 51.5, "LONDON", true, 22, -16);
    place(55.03, 25.0, "JEBEL ALI · DUBAI", true, -20, 46, "right");
    place(-5.6, 35.95, "GIBRALTAR", false, 14, 34);
    place(32.55, 30.6, "SUEZ", false, -14, -14, "right");
    place(43.4, 12.6, "BAB-EL-MANDEB", false, -16, 30, "right");
    place(56.5, 26.6, "HORMUZ", false, 14, -14);
    // title + scale
    c.textAlign = "left"; c.fillStyle = "#e5c483"; c.font = `500 26px ${FONT.mono}`;
    c.fillText("LONDON ⇄ DUBAI  ·  VIA SUEZ  ·  ≈ 6,300 NM", 46, H - 52);
    c.strokeStyle = "rgba(229,196,131,.5)"; c.lineWidth = 2; c.strokeRect(24, 24, W - 48, H - 48);
  }, { aniso: 8 });

  // route in table coordinates, parametrised by length
  const kx = Math.cos((33 * Math.PI) / 180);
  const toTable = (lon, lat) => [((lon - LON0) / (LON1 - LON0) - 0.5) * TW, ((LAT1 - lat) / (LAT1 - LAT0) - 0.5) * TD];
  const pts = ROUTE.map(([lo, la]) => new THREE.Vector2(...toTable(lo, la)));
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const total = cum[cum.length - 1];
  const route = {
    at(s, out) {
      const d = s * total;
      let i = 1;
      while (i < cum.length - 1 && cum[i] < d) i++;
      const k = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
      return out.copy(pts[i - 1]).lerp(pts[i], Math.min(1, Math.max(0, k)));
    },
  };
  void kx;
  return { tex, route, toTable };
}

function skylineTex() {
  return canvasTex(1200, 632, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#0d1430"); sky.addColorStop(0.45, "#2b2350"); sky.addColorStop(0.72, "#c4565a"); sky.addColorStop(0.86, "#f29a5c");
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    const r = rng(9);
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.6})`; c.fillRect(r() * w, r() * h * 0.4, 1.5, 1.5); }
    const water = h * 0.84;
    c.fillStyle = "#120e22";
    const towers = [];
    for (let x = 0; x < w; x += 26 + r() * 30) towers.push([x, 30 + r() * 46, 70 + r() * 170]);
    towers.forEach(([x, tw, th]) => { c.fillRect(x, water - th, tw, th); });
    // the tall spire
    const sx = w * 0.56;
    c.beginPath();
    const steps = [[54, 0], [44, 120], [34, 200], [24, 290], [16, 360], [9, 420], [4, 470], [1, 520]];
    c.moveTo(sx - steps[0][0], water);
    steps.forEach(([hw, y]) => c.lineTo(sx - hw, water - y));
    c.lineTo(sx, water - 545);
    [...steps].reverse().forEach(([hw, y]) => c.lineTo(sx + hw, water - y));
    c.lineTo(sx + steps[0][0], water); c.closePath(); c.fill();
    // a sail-shaped hotel on the right
    const hx = w * 0.86;
    c.beginPath(); c.moveTo(hx, water); c.lineTo(hx, water - 250); c.quadraticCurveTo(hx + 90, water - 150, hx + 70, water); c.closePath(); c.fill();
    // lit windows
    towers.forEach(([x, tw, th]) => {
      for (let yy = water - th + 8; yy < water - 6; yy += 9) for (let xx = x + 4; xx < x + tw - 4; xx += 7) {
        if (r() < 0.35) { c.fillStyle = `rgba(255,${200 + r() * 40},${130 + r() * 60},${0.4 + r() * 0.5})`; c.fillRect(xx, yy, 3, 4); }
      }
    });
    for (let yy = water - 500; yy < water - 10; yy += 11) if (r() < 0.7) { c.fillStyle = "rgba(255,226,170,.8)"; c.fillRect(sx - 1.5, yy, 3, 4); }
    // reflection
    const ref = c.createLinearGradient(0, water, 0, h);
    ref.addColorStop(0, "#2a1d3a"); ref.addColorStop(1, "#0a0a18");
    c.fillStyle = ref; c.fillRect(0, water, w, h - water);
    for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,190,140,${r() * 0.25})`; c.fillRect(r() * w, water + r() * (h - water), 10 + r() * 30, 1.5); }
    c.fillStyle = "rgba(229,196,131,.9)"; c.font = `500 22px ${FONT.mono}`; c.fillText("DUBAI · 25.20°N 55.27°E", 28, h - 22);
  });
}
