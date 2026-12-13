import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, lambda, dt) => a + (b - a) * (1 - Math.exp(-lambda * dt));
export const smooth = (t) => t * t * (3 - 2 * t);

export function rng(seed = 1) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Placeholders: strings that start with ✎
export const isPh = (s) => typeof s === "string" && s.trim().startsWith("✎");
export const plain = (s) => (typeof s === "string" ? s.replace("✎", "").trim() : s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const html = (s) => (isPh(s) ? `<span class="ph" title="Edit this in js/content.js">${esc(plain(s))}</span>` : esc(s));

export const FONT = {
  serif: '"Fraunces", Georgia, "Times New Roman", serif',
  sans: '"Inter", system-ui, -apple-system, Segoe UI, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace',
};

// ── materials ────────────────────────────────────────────────────────────────
export function std(color, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.8, metalness: o.m ?? 0 });
  if (o.map) m.map = o.map;
  if (o.e !== undefined) {
    m.emissive = new THREE.Color(o.e);
    m.emissiveIntensity = o.ei ?? 1;
    if (o.emap) m.emissiveMap = o.emap;
  }
  if (o.op !== undefined) { m.transparent = true; m.opacity = o.op; m.depthWrite = o.dw ?? false; }
  if (o.rmap) m.roughnessMap = o.rmap;
  if (o.bmap) { m.bumpMap = o.bmap; m.bumpScale = o.bs ?? 1; }
  if (o.side) m.side = o.side;
  if (o.flat) m.flatShading = true;
  return m;
}

// Unlit colour that can be pushed above 1.0 so it blooms.
export function glow(color, intensity = 2, o = {}) {
  const c = new THREE.Color(color).multiplyScalar(intensity);
  const m = new THREE.MeshBasicMaterial({
    color: c, toneMapped: false, map: o.map || null,
    transparent: !!o.transparent || o.op !== undefined, opacity: o.op ?? 1,
    depthWrite: o.depthWrite ?? !(o.transparent || o.op !== undefined), side: o.side ?? THREE.FrontSide,
  });
  if (o.add) m.blending = THREE.AdditiveBlending;
  return m;
}

export function glass(o = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: o.color ?? 0xdfefff, roughness: o.r ?? 0.05, metalness: 0, transmission: 0,
    transparent: true, opacity: o.op ?? 0.18, depthWrite: false, envMapIntensity: 2.5, clearcoat: 1,
  });
}

// ── geometry ─────────────────────────────────────────────────────────────────
export const G = {
  box: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  rbox: (w, h, d, r = 0.02, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2, h / 2, d / 2) - 1e-4),
  cyl: (a, b, h, s = 24, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open),
  sph: (r, w = 24, h = 16) => new THREE.SphereGeometry(r, w, h),
  plane: (w, h) => new THREE.PlaneGeometry(w, h),
  circle: (r, s = 40) => new THREE.CircleGeometry(r, s),
  torus: (r, t, rs = 12, ts = 40, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, rs, ts, arc),
  ring: (a, b, s = 48) => new THREE.RingGeometry(a, b, s),
  caps: (r, l, cs = 6, rs = 14) => new THREE.CapsuleGeometry(r, l, cs, rs),
};

export function add(parent, geo, material, p = [0, 0, 0], o = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(p[0], p[1], p[2]);
  if (o.rot) m.rotation.set(o.rot[0] || 0, o.rot[1] || 0, o.rot[2] || 0);
  if (o.s !== undefined) Array.isArray(o.s) ? m.scale.set(o.s[0], o.s[1], o.s[2]) : m.scale.setScalar(o.s);
  m.castShadow = o.cast ?? true;
  m.receiveShadow = o.recv ?? true;
  if (o.name) m.name = o.name;
  parent.add(m);
  return m;
}

export function group(parent, p = [0, 0, 0], ry = 0) {
  const g = new THREE.Group();
  g.position.set(p[0], p[1], p[2]);
  g.rotation.y = ry;
  parent.add(g);
  return g;
}

// ── canvas textures ──────────────────────────────────────────────────────────
export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = o.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = o.aniso ?? 8;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
  t.redraw = (fn = draw) => { fn(g, w, h); t.needsUpdate = true; };
  t.ctx = g;
  return t;
}

export function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function wrapText(g, text, x, y, maxW, lh, maxLines = 99) {
  const words = String(text).split(/\s+/);
  let line = "", n = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + " " + words[i] : words[i];
    if (g.measureText(test).width > maxW && line) {
      g.fillText(line, x, y + n * lh); n++; line = words[i];
      if (n >= maxLines) return n;
    } else line = test;
  }
  if (line) { g.fillText(line, x, y + n * lh); n++; }
  return n;
}

// Neon sign: text on transparent canvas, used with a glow material.
export function neonTex(text, { w = 1024, h = 220, color = "#ff4d5e", font = `italic 600 130px ${FONT.serif}` } = {}) {
  return canvasTex(w, h, (g) => {
    g.clearRect(0, 0, w, h);
    g.font = font; g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = color; g.lineJoin = "round";
    for (const [blur, lw, a] of [[40, 16, 0.35], [18, 9, 0.6], [6, 5, 1]]) {
      g.shadowBlur = blur; g.lineWidth = lw; g.globalAlpha = a; g.strokeStyle = color;
      g.strokeText(text, w / 2, h / 2 + 6);
    }
    g.globalAlpha = 1; g.shadowBlur = 8; g.lineWidth = 2.2; g.strokeStyle = "#fff4f4";
    g.strokeText(text, w / 2, h / 2 + 6);
  }, { aniso: 4 });
}

// Lathe from a list of [radius, y] points
export function lathe(points, seg = 32) {
  return new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), seg);
}

export function fadeIn(el) { el.classList.add("show"); }
