import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

import { ORDER, STATIONS } from "./content.js";
import { buildRoom } from "./room.js";
import { Rig } from "./core/rig.js";
import { Sound } from "./core/audio.js";
import { UI } from "./ui.js";
import * as desk from "./stations/desk.js";
import * as study from "./stations/study.js";
import * as dubai from "./stations/dubai.js";
import * as store from "./stations/store.js";
import * as gym from "./stations/gym.js";
import * as fight from "./stations/fight.js";

const HOME = { pos: [9.2, 8.7, 12.3], target: [-0.35, 0.5, -0.8] };
const params = new URLSearchParams(location.search);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
let lite = params.has("lite");

async function fontsReady() {
  if (!document.fonts) return;
  const want = ['400 40px "Fraunces"', 'italic 600 40px "Fraunces"', '300 40px "Inter"', '400 20px "Inter"', '700 20px "Inter"', '500 20px "JetBrains Mono"', '600 20px "JetBrains Mono"'];
  try { await Promise.race([Promise.all(want.map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]); } catch {}
}

boot();

async function boot() {
  const app = { mode: "home", sound: new Sound(), camera: null };
  const ui = new UI(app);
  app.ui = ui;
  ui.bindProfile();
  await fontsReady();

  // ── renderer ──────────────────────────────────────────────────────────────
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    if (!renderer.getContext()) throw new Error("no gl");
  } catch (e) {
    ui.noWebGL();
    return;
  }
  const stage = document.getElementById("stage");
  const small = () => innerWidth < 760;
  const pr = () => Math.min(devicePixelRatio || 1, lite ? 1 : coarse ? 1.5 : 2);
  renderer.setPixelRatio(pr());
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.25;
  stage.appendChild(renderer.domElement);
  stage.classList.add("grab");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07090d);
  scene.fog = new THREE.Fog(0x07090d, 18, 34);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.22;

  const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 80);
  app.camera = camera;
  const rig = new Rig(camera, reduced);

  // ── build the room ────────────────────────────────────────────────────────
  const ctx = { scene, camera, renderer, ui, sound: app.sound, mobile: coarse || small(), lite };
  const room = buildRoom(ctx);
  const list = [desk, study, dubai, store, gym, fight].map((m) => m.build(ctx));
  const stations = Object.fromEntries(list.map((s) => [s.id, s]));
  const pickables = [];
  for (const s of list) s.group.traverse((o) => { if (o.isMesh) { o.userData.station = s.id; pickables.push(o); } });
  room.root.traverse((o) => { if (o.isMesh) pickables.push(o); });
  ui.buildLabels(list);
  // tiny objects don't need to cast shadows (saves draw calls)
  scene.updateMatrixWorld(true);
  const _s = new THREE.Vector3();
  scene.traverse((o) => {
    if (!o.isMesh || !o.castShadow || o.isInstancedMesh) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    o.getWorldScale(_s);
    if (o.geometry.boundingSphere.radius * Math.max(_s.x, _s.y, _s.z) < 0.07) o.castShadow = false;
  });

  // ── post-processing ───────────────────────────────────────────────────────
  const size = new THREE.Vector2();
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: lite ? 0 : 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.62, 0.55, 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  if (lite) applyLite();

  function applyLite() {
    lite = true;
    bloom.strength = 0.45;
    renderer.setPixelRatio(pr());
    room.lights.key.shadow.mapSize.set(1024, 1024);
    if (room.lights.key.shadow.map) { room.lights.key.shadow.map.dispose(); room.lights.key.shadow.map = null; }
    scene.traverse((o) => { if (o.isLight && o.userData.minor) o.visible = false; });
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    resize();
  }

  // ── navigation ────────────────────────────────────────────────────────────
  function layoutOffset() {
    const w = innerWidth, h = innerHeight;
    const panelOpen = app.mode !== "home" && !(ui.touring && small());
    if (small()) {
      if (app.mode === "home") rig.setOffset(0, h * 0.2);
      else rig.setOffset(0, panelOpen ? h * 0.27 : h * 0.12);
    } else {
      rig.setOffset(panelOpen ? Math.min(460, w * 0.4) / 2 : app.mode === "home" ? -w * 0.05 : 0, 0);
    }
  }
  app.go = (id, opts = {}) => {
    if (!stations[id]) return;
    if (ui.listOpen) ui.showList(false);
    if (ui.touring && !opts.tour) ui.endTour();
    app.mode = id;
    rig.go(stations[id].pose, { yaw: 0.32, pitch: 0.14, scale: innerWidth / innerHeight < 0.8 ? 1.4 : 1 });
    ui.open(id, stations[id], opts);
    ui.markExplored(id);
    ui.hero(false);
    ui.syncDock(id);
    layoutOffset();
    try { history.replaceState(null, "", "#" + id); } catch {}
  };
  app.home = () => {
    if (ui.touring) ui.endTour();
    app.mode = "home";
    rig.go(HOME, { yaw: 0.5, pitch: 0.18 });
    ui.close();
    ui.hero(true);
    ui.syncDock("home");
    layoutOffset();
    try { history.replaceState(null, "", location.pathname + location.search); } catch {}
  };
  app.step = (d) => {
    const seq = ORDER;
    const i = app.mode === "home" ? (d > 0 ? -1 : 0) : seq.indexOf(app.mode);
    app.go(seq[(i + d + seq.length) % seq.length]);
  };

  // ── input ─────────────────────────────────────────────────────────────────
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const canvas = renderer.domElement;
  let down = null, hoverAt = null;
  function pick(x, y) {
    ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(pickables, false);
    return hits.find((h) => h.object.visible) || null;
  }
  canvas.addEventListener("pointerdown", (e) => {
    down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (down && down.id === e.pointerId) {
      if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down.moved = true; stage.classList.add("dragging"); ui.tip(null); }
      if (down.moved) { rig.drag(e.clientX - down.lx, e.clientY - down.ly); down.lx = e.clientX; down.ly = e.clientY; }
      return;
    }
    if (e.pointerType === "mouse") hoverAt = { x: e.clientX, y: e.clientY };
  });
  const end = (e) => {
    if (!down || down.id !== e.pointerId) return;
    const wasClick = !down.moved;
    down = null;
    stage.classList.remove("dragging");
    if (wasClick && e.type === "pointerup") click(e.clientX, e.clientY);
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("pointerleave", () => { hoverAt = null; ui.tip(null); stage.classList.remove("point"); });
  canvas.addEventListener("wheel", (e) => { e.preventDefault(); rig.wheel(e.deltaY); }, { passive: false });

  function click(x, y) {
    const hit = pick(x, y);
    const id = hit?.object.userData.station;
    if (!id) return;
    if (app.mode === id) { stations[id].click?.(hit); return; }
    app.go(id);
  }
  function hover() {
    if (!hoverAt || down) return;
    const hit = pick(hoverAt.x, hoverAt.y);
    const id = hit?.object.userData.station;
    let text = null;
    if (id) text = app.mode === id ? stations[id].hover?.(hit) ?? null : STATIONS[id].nav;
    stage.classList.toggle("point", !!text);
    ui.tip(text, hoverAt.x, hoverAt.y);
  }

  addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("input, textarea, select")) return;
    if (e.key === "Escape") {
      if (ui.listOpen) ui.showList(false);
      else app.home();
    } else if (!ui.listOpen && e.key === "ArrowRight") { e.preventDefault(); ui.touring ? ui.tourStep(ui.tourIndex + 1) : app.step(1); }
    else if (!ui.listOpen && e.key === "ArrowLeft") { e.preventDefault(); ui.touring ? ui.tourStep(ui.tourIndex - 1) : app.step(-1); }
  });

  // ── resize ────────────────────────────────────────────────────────────────
  function resize() {
    const w = innerWidth, h = innerHeight, a = w / h;
    renderer.setPixelRatio(pr());
    renderer.setSize(w, h);
    composer.setPixelRatio(pr());
    composer.setSize(w, h);
    camera.aspect = a;
    camera.fov = a < 0.8 ? 50 : a < 1.25 ? 42 : 32;
    rig.fit = a < 0.8 ? 1.12 : 1;
    camera.updateProjectionMatrix();
    layoutOffset();
  }
  addEventListener("resize", resize);
  resize();

  // ── start ─────────────────────────────────────────────────────────────────
  const start = location.hash.slice(1);
  rig.go(HOME, { instant: true, yaw: 0.5, pitch: 0.18 });
  // a gentle fly-in
  if (!reduced) { rig.sph.radius *= 1.35; rig.sph.theta += 0.35; rig.sph.phi -= 0.12; }
  if (stations[start]) setTimeout(() => app.go(start), 400);
  layoutOffset();

  const clock = new THREE.Clock();
  let t = 0, frames = 0, perfT = 0, perfN = 0, perfDone = lite || params.has("hq");
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt;
    rig.update(dt, innerWidth, innerHeight);
    for (const s of list) s.update?.(dt, t, app.mode === s.id);
    hover();
    if (lite && frames % 3 === 0) renderer.shadowMap.needsUpdate = true;
    if (!ui.listOpen) composer.render(dt);
    ui.updateLabels(camera, innerWidth, innerHeight, dt);
    frames++;
    if (frames === 3) setTimeout(() => document.getElementById("loader").classList.add("done"), 250);
    // drop to a lighter mode on slow devices
    if (!perfDone && frames > 30) {
      perfT += dt; perfN++;
      if (perfN === 90) { perfDone = true; if (perfT / perfN > 1 / 28) applyLite(); }
    }
  });

  window.__room = { app, rig, stations, renderer, scene, camera, composer, applyLite };
}
