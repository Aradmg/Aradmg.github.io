import * as THREE from "three";
import { G, add, std, glow, group, canvasTex, FONT, plain, isPh, html, roundRect, wrapText, lathe } from "../core/util.js";
import { PROFILE, SKILLS, STATIONS } from "../content.js";
import { plant } from "../room.js";

// About: the desk in the front-right corner, with a laptop and the CV on it.
export function build(ctx) {
  const g = group(ctx.scene, [4.15, 0, 2.55], 0.56);
  const walnut = std(0x4a2d1c, { r: 0.55 });
  const metal = std(0x1a1d23, { r: 0.35, m: 0.7 });

  // desk
  add(g, G.rbox(1.7, 0.05, 0.78, 0.015), walnut, [0, 0.755, 0]);
  for (const x of [-0.78, 0.78]) {
    add(g, G.box(0.04, 0.72, 0.04), metal, [x, 0.37, -0.32]);
    add(g, G.box(0.04, 0.72, 0.04), metal, [x, 0.37, 0.32]);
    add(g, G.box(0.04, 0.04, 0.66), metal, [x, 0.06, 0]);
  }
  add(g, G.box(1.56, 0.04, 0.03), metal, [0, 0.7, -0.33]);
  // drawer unit
  add(g, G.rbox(0.42, 0.55, 0.6, 0.01), std(0x2a2f38, { r: 0.6 }), [-0.5, 0.3, -0.04]);
  for (const y of [0.42, 0.2]) add(g, G.box(0.14, 0.015, 0.015), std(0xc9a35d, { r: 0.3, m: 0.9 }), [-0.5, y, 0.27]);

  // laptop
  const lap = group(g, [0.12, 0.78, -0.08]);
  const alu = std(0x8a9099, { r: 0.35, m: 0.85 });
  add(lap, G.rbox(0.5, 0.018, 0.34, 0.008), alu, [0, 0.009, 0]);
  add(lap, G.box(0.42, 0.002, 0.16), std(0x1c1f25, { r: 0.6 }), [0, 0.019, -0.04], { cast: false });
  const lid = group(lap, [0, 0.018, -0.17]);
  lid.rotation.x = -0.32;
  add(lid, G.rbox(0.5, 0.32, 0.012, 0.008), alu, [0, 0.16, -0.006]);
  const screenTex = laptopScreen();
  add(lid, G.plane(0.47, 0.29), std(0x000000, { r: 0.25, e: 0xffffff, ei: 0.95, emap: screenTex }), [0, 0.16, 0.0005], { cast: false });

  // CV on the desk
  const cvTex = cvSheet();
  const cv = add(g, G.box(0.297 * 0.95, 0.003, 0.42 * 0.95), [
    std(0xbfbab0), std(0xbfbab0), std(0xc9c4ba, { r: 0.9, map: cvTex }), std(0xbfbab0), std(0xbfbab0), std(0xbfbab0),
  ], [-0.46, 0.783, 0.1], { rot: [0, 0.18, 0] });
  cv.userData.action = "cv";
  add(g, G.box(0.28, 0.002, 0.4), std(0xb5b0a6, { r: 0.9 }), [-0.43, 0.7805, 0.08], { rot: [0, 0.3, 0], cast: false });

  // mug, notebook, pen, phone
  add(g, lathe([[0, 0], [0.042, 0], [0.045, 0.1], [0.04, 0.1], [0.037, 0.008], [0, 0.008]], 24), std(0xe8e1d3, { r: 0.4 }), [0.62, 0.78, -0.18]);
  add(g, G.torus(0.025, 0.007, 6, 14), std(0xe8e1d3, { r: 0.4 }), [0.665, 0.83, -0.18], { rot: [0, 0, Math.PI / 2] });
  add(g, G.cyl(0.037, 0.037, 0.004, 20), std(0x2b160a, { r: 0.2 }), [0.62, 0.86, -0.18], { cast: false });
  add(g, G.rbox(0.18, 0.02, 0.24, 0.006), std(0x8e2a2a, { r: 0.7 }), [0.6, 0.79, 0.14], { rot: [0, -0.2, 0] });
  add(g, G.cyl(0.004, 0.004, 0.15, 8), std(0xc9a35d, { r: 0.3, m: 0.9 }), [0.66, 0.805, 0.13], { rot: [Math.PI / 2, 0, 0.3] });
  add(g, G.rbox(0.075, 0.008, 0.15, 0.006), std(0x111318, { r: 0.3, m: 0.4 }), [0.42, 0.784, 0.2], { rot: [0, 0.4, 0] });

  // desk lamp
  const lamp = group(g, [-0.66, 0.78, -0.24]);
  add(lamp, G.cyl(0.07, 0.08, 0.02, 24), metal, [0, 0.01, 0]);
  const arm1 = add(lamp, G.cyl(0.008, 0.008, 0.38, 8), metal, [0.05, 0.19, 0.03], { rot: [0.25, 0, -0.3] });
  const arm2 = add(lamp, G.cyl(0.008, 0.008, 0.3, 8), metal, [0.2, 0.39, 0.08], { rot: [0.3, 0, 1.15] });
  add(lamp, lathe([[0.0, 0.08], [0.03, 0.075], [0.075, 0.0]], 24), std(0x1a1d23, { r: 0.4, m: 0.6, side: THREE.DoubleSide }), [0.34, 0.41, 0.12], { rot: [0.2, 0, -0.5], cast: false });
  add(lamp, G.sph(0.022, 12, 8), glow(0xffd8a8, 3), [0.33, 0.4, 0.12], { cast: false });
  const lampLight = new THREE.PointLight(0xffc07a, 0.9, 2.2, 2);
  lampLight.position.set(0.3, 0.33, 0.14);
  lampLight.userData.minor = true;
  lamp.add(lampLight);

  // chair
  const ch = group(g, [0.12, 0, 0.78], Math.PI + 0.35);
  const fabric = std(0x2b3140, { r: 0.85 });
  add(ch, G.rbox(0.48, 0.07, 0.46, 0.03), fabric, [0, 0.48, 0]);
  add(ch, G.rbox(0.46, 0.5, 0.06, 0.03), fabric, [0, 0.8, -0.22], { rot: [-0.08, 0, 0] });
  add(ch, G.cyl(0.025, 0.025, 0.38, 10), metal, [0, 0.27, 0]);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    add(ch, G.box(0.03, 0.025, 0.3), metal, [Math.sin(a) * 0.14, 0.05, Math.cos(a) * 0.14], { rot: [0, a, 0] });
    add(ch, G.sph(0.025, 8, 6), metal, [Math.sin(a) * 0.28, 0.025, Math.cos(a) * 0.28]);
  }

  plant(g, [0.72, 0.78, -0.24], 0.32, 33);

  g.updateMatrixWorld(true);
  const W = (x, y, z) => g.localToWorld(new THREE.Vector3(x, y, z)).toArray();

  return {
    id: "desk",
    group: g,
    pose: { pos: W(0.5, 2.35, 3.0), target: W(-0.05, 0.78, 0.0) },
    anchor: new THREE.Vector3(...W(0, 1.55, 0)),
    label: () => "ABOUT · CV ON THE DESK",
    hover(hit) { return hit.object.userData.action === "cv" ? "Open my CV" : null; },
    click(hit) {
      if (hit.object.userData.action === "cv") { window.open(PROFILE.cv, "_blank", "noopener"); return true; }
      return false;
    },
    widget(el) {
      el.innerHTML = `
        <h3>Core skills</h3>
        <ul class="chips">${SKILLS.map((s) => `<li>${html(s)}</li>`).join("")}</ul>
        <h3>Details</h3>
        <dl class="facts">
          <dt>Based in</dt><dd>${html(PROFILE.location)}</dd>
          <dt>Languages</dt><dd>${html(PROFILE.languages)}</dd>
          <dt>Certifications</dt><dd>${html(PROFILE.certifications)}</dd>
        </dl>
        <h3 id="contact">Contact</h3>
        <dl class="facts">
          <dt>Email</dt><dd>${isPh(PROFILE.email) ? html(PROFILE.email) : `<a href="mailto:${PROFILE.email}">${html(PROFILE.email)}</a>`}</dd>
          <dt>Phone</dt><dd>${isPh(PROFILE.phone) ? html(PROFILE.phone) : `<a href="tel:${PROFILE.phone.replace(/\s/g, "")}">${html(PROFILE.phone)}</a>`}</dd>
          ${PROFILE.linkedin ? `<dt>LinkedIn</dt><dd><a href="${PROFILE.linkedin}" target="_blank" rel="noopener">View profile</a></dd>` : ""}
        </dl>
        <div class="row"><a class="btn gold" href="${PROFILE.cv}" download>Download CV</a><a class="btn ghost" href="${PROFILE.cv}" target="_blank" rel="noopener">Open in new tab</a></div>`;
    },
  };
}

function laptopScreen() {
  return canvasTex(1024, 632, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, "#141a26"); gr.addColorStop(1, "#0b0f17");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#1e2533"; g.fillRect(0, 0, w, 34);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(22 + i * 22, 17, 6, 0, 7); g.fill(); });
    g.fillStyle = "#e5c483"; g.font = `500 20px ${FONT.mono}`; g.fillText("LONDON · ENGINEERING WITH BUSINESS", 64, 120);
    g.fillStyle = "#f1ede6"; g.font = `400 84px ${FONT.serif}`;
    g.fillText(plain(PROFILE.name), 60, 215);
    g.fillStyle = "#9aa1ad"; g.font = `400 26px ${FONT.sans}`;
    wrapText(g, "Third-year student at City, University of London. Retail, gym operations, client advisory and amateur MMA.", 64, 270, 820, 36, 2);
    const cards = [["Shop floor", "Kensington"], ["Gym", "3 years"], ["Dubai", "Client advisor"], ["MMA", "Amateur"]];
    cards.forEach(([a, b], i) => {
      const x = 64 + i * 228, y = 380;
      roundRect(g, x, y, 208, 150, 16); g.fillStyle = "#18202d"; g.fill();
      g.strokeStyle = "rgba(229,196,131,.35)"; g.lineWidth = 2; g.stroke();
      g.fillStyle = "#f1ede6"; g.font = `500 30px ${FONT.serif}`; g.fillText(a, x + 20, y + 60);
      g.fillStyle = "#8b93a1"; g.font = `400 20px ${FONT.mono}`; g.fillText(b.toUpperCase(), x + 20, y + 100);
    });
  }, { aniso: 8 });
}

function cvSheet() {
  return canvasTex(600, 848, (g, w, h) => {
    g.fillStyle = "#fbfaf6"; g.fillRect(0, 0, w, h);
    const ink = "#1d2129", grey = "#c9c6bf";
    g.fillStyle = ink; g.font = `600 40px ${FONT.serif}`; g.fillText(plain(PROFILE.name).toUpperCase(), 44, 80);
    g.fillStyle = "#6b7280"; g.font = `400 14px ${FONT.sans}`;
    g.fillText(`${plain(PROFILE.location)}  ·  ${plain(PROFILE.email)}  ·  ${plain(PROFILE.phone)}`, 44, 108);
    let y = 150;
    const section = (title, lines) => {
      g.fillStyle = "#b08a45"; g.font = `600 15px ${FONT.sans}`; g.fillText(title, 44, y);
      g.fillStyle = "#e5ded0"; g.fillRect(44, y + 8, w - 88, 2);
      y += 30;
      for (const l of lines) {
        if (typeof l === "string") { g.fillStyle = ink; g.font = `600 14px ${FONT.sans}`; g.fillText(l, 44, y); y += 22; }
        else { g.fillStyle = grey; g.fillRect(56, y - 9, l * (w - 112), 7); y += 15; }
      }
      y += 14;
    };
    section("PROFESSIONAL PROFILE", [0.98, 0.95, 0.97, 0.9, 0.6]);
    section("PROFESSIONAL EXPERIENCE", [
      "Store Expert & Supervisor · IQOS, Kensington", 0.9, 0.8, 0.85,
      "Gym Manager · 3 years", 0.88, 0.75, 0.82,
      "Client Advisor · Shipping Office, Dubai", 0.8, 0.86, 0.7,
    ]);
    section("EDUCATION", ["BEng Engineering with Business · City, University of London", 0.4]);
    section("CORE SKILLS", [0.95, 0.7]);
    section("ADDITIONAL ACTIVITIES", ["Amateur MMA Fighter", 0.9, 0.5]);
  }, { aniso: 8 });
}

export const content = STATIONS.desk;
