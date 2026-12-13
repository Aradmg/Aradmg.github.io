import * as THREE from "three";
import { PROFILE, SKILLS, STATIONS, ORDER, TOUR } from "./content.js";
import { html, isPh } from "./core/util.js";

const $ = (id) => document.getElementById(id);

export class UI {
  constructor(app) {
    this.app = app;
    this.labels = {};
    this.explored = new Set();
    try { JSON.parse(localStorage.getItem("room-explored") || "[]").forEach((id) => STATIONS[id] && this.explored.add(id)); } catch {}
    this.tourIndex = -1;
    this._v = new THREE.Vector3();
    this._labelTick = 0;
    this.panel = $("panel");
  }

  // ── static text ────────────────────────────────────────────────────────────
  bindProfile() {
    document.querySelectorAll("[data-bind]").forEach((el) => { el.innerHTML = html(PROFILE[el.dataset.bind] ?? ""); });
    const nm = PROFILE.name.replace("✎", "").trim();
    if (!isPh(PROFILE.name)) document.title = `${nm} · The Room`;
    $("btn-cv").href = PROFILE.cv;
    $("exp-t").textContent = ORDER.length;
    $("dashes").innerHTML = ORDER.map(() => "<i></i>").join("");
    this.renderExplored();
    this.buildDock();
    this.renderList();

    $("brand-home").onclick = () => this.app.home();
    $("btn-list").onclick = $("btn-list2").onclick = () => this.showList(true);
    $("btn-contact").onclick = () => this.app.go("desk", { scrollTo: "contact" });
    $("btn-tour").onclick = () => this.startTour();
    $("p-close").onclick = () => this.app.home();
    $("p-prev").onclick = () => this.app.step(-1);
    $("p-next").onclick = () => this.app.step(1);
    $("t-back").onclick = () => this.tourStep(this.tourIndex - 1);
    $("t-next").onclick = () => this.tourStep(this.tourIndex + 1);
    $("t-exit").onclick = () => this.endTour();
    const sb = $("btn-sound");
    sb.setAttribute("aria-pressed", String(this.app.sound.on));
    sb.onclick = () => sb.setAttribute("aria-pressed", String(this.app.sound.toggle()));
  }

  buildDock() {
    const d = $("dock");
    d.innerHTML = `<button class="home" data-id="home" aria-label="Whole room"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z" fill="currentColor"/></svg></button>` +
      ORDER.map((id) => `<button data-id="${id}">${STATIONS[id].nav}<span class="seen"></span></button>`).join("");
    d.querySelectorAll("button").forEach((b) => b.onclick = () => (b.dataset.id === "home" ? this.app.home() : this.app.go(b.dataset.id)));
    this.syncDock("home");
  }
  syncDock(mode) {
    $("dock").querySelectorAll("button").forEach((b) => {
      b.classList.toggle("on", b.dataset.id === mode);
      b.classList.toggle("visited", this.explored.has(b.dataset.id));
      if (b.dataset.id === mode) b.scrollIntoView?.({ block: "nearest", inline: "center", behavior: "smooth" });
    });
  }

  markExplored(id) {
    if (this.explored.has(id)) return;
    this.explored.add(id);
    try { localStorage.setItem("room-explored", JSON.stringify([...this.explored])); } catch {}
    this.renderExplored();
    if (this.explored.size === ORDER.length) setTimeout(() => this.toast("You've seen the whole room. Thanks for having a look around!"), 1200);
  }
  renderExplored() {
    $("exp-n").textContent = this.explored.size;
    [...$("dashes").children].forEach((el, i) => el.classList.toggle("on", i < this.explored.size));
  }

  // ── panel ──────────────────────────────────────────────────────────────────
  open(id, station, opts = {}) {
    const c = STATIONS[id];
    $("p-eyebrow").innerHTML = html(c.eyebrow);
    $("p-title").innerHTML = html(c.title);
    let b = "";
    if (c.meta) b += `<p class="meta">${c.meta.map((m) => `<span>${html(m)}</span>`).join("")}</p>`;
    (c.text || []).forEach((t) => (b += `<p>${html(t)}</p>`));
    if (c.stats) b += `<div class="tiles">${c.stats.map((s) => `<div><b>${html(s.n)}</b><span>${html(s.l)}</span></div>`).join("")}</div>`;
    if (c.bullets) b += `<h3>What I did</h3><ul class="bul">${c.bullets.map((x) => `<li>${html(x)}</li>`).join("")}</ul>`;
    if (c.list) b += `<h3>${html(c.listTitle || "More")}</h3><ul class="bul">${c.list.map((x) => `<li>${html(x)}</li>`).join("")}</ul>`;
    b += `<div class="widget"></div>`;
    const body = $("p-body");
    body.innerHTML = b;
    body.scrollTop = 0;
    station.widget?.(body.querySelector(".widget"));
    const i = ORDER.indexOf(id);
    $("p-prev").textContent = "← " + STATIONS[ORDER[(i - 1 + ORDER.length) % ORDER.length]].nav;
    $("p-next").textContent = STATIONS[ORDER[(i + 1) % ORDER.length]].nav + " →";
    this.panel.classList.add("open");
    this.panel.removeAttribute("inert");
    this.panel.setAttribute("aria-hidden", "false");
    document.body.classList.add("panel-open");
    if (opts.scrollTo) setTimeout(() => body.querySelector("#" + opts.scrollTo)?.scrollIntoView({ behavior: "smooth", block: "start" }), 350);
    for (const k in this.labels) this.labels[k].el.classList.toggle("active", k === id);
  }
  close() {
    this.panel.classList.remove("open");
    this.panel.setAttribute("inert", "");
    this.panel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("panel-open");
    for (const k in this.labels) this.labels[k].el.classList.remove("active");
  }
  hero(show) { $("hero").classList.toggle("hide", !show); }

  // ── floating labels ────────────────────────────────────────────────────────
  buildLabels(stations) {
    const layer = $("labels");
    for (const s of stations) {
      const el = document.createElement("div");
      el.className = "lbl";
      el.innerHTML = `<span class="dot" role="button" aria-label="${STATIONS[s.id].nav}"></span><span class="tag"></span>`;
      el.querySelector(".dot").onclick = () => this.app.go(s.id);
      layer.appendChild(el);
      this.labels[s.id] = { el, tag: el.querySelector(".tag"), s, text: "", w: 0 };
    }
  }
  updateLabels(camera, w, h, dt) {
    this._labelTick -= dt;
    const refreshText = this._labelTick <= 0;
    if (refreshText) this._labelTick = 0.25;
    for (const k in this.labels) {
      const L = this.labels[k];
      if (refreshText) {
        const t = L.s.label();
        if (t !== L.text) {
          L.text = t;
          const [a, ...rest] = t.split(" · ");
          L.tag.innerHTML = `<b>${a}</b>${rest.length ? " · " + rest.join(" · ") : ""}`;
          L.w = L.tag.offsetWidth;
        }
      }
      this._v.copy(L.s.anchor).project(camera);
      const x = (this._v.x * 0.5 + 0.5) * w, y = (-this._v.y * 0.5 + 0.5) * h;
      const off = this._v.z > 1 || x < -40 || x > w + 40 || y < -40 || y > h + 40;
      L.el.classList.toggle("hidden", off);
      if (off) continue;
      const flip = x + L.w + 30 > w - (document.body.classList.contains("panel-open") && w > 760 ? 460 : 0);
      L.el.style.flexDirection = flip ? "row-reverse" : "row";
      L.el.style.transform = `translate3d(${(flip ? x - L.w - 13 : x).toFixed(1)}px, ${(y - 12).toFixed(1)}px, 0)`;
    }
  }

  // ── little messages ────────────────────────────────────────────────────────
  tip(text, x, y) {
    const t = $("tip");
    if (!text) { t.classList.remove("show"); return; }
    if (t.textContent !== text) t.textContent = text;
    t.style.left = x + "px"; t.style.top = y + "px";
    t.classList.add("show");
  }
  toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(this._toast);
    this._toast = setTimeout(() => t.classList.remove("show"), 4200);
  }
  pop(world, text, cls = "") {
    const cam = this.app.camera;
    if (!cam) return;
    const v = world.clone().project(cam);
    if (v.z > 1) return;
    const w = innerWidth, h = innerHeight;
    const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
    if (x < 0 || x > w || y < 0 || y > h) return;
    const el = document.createElement("div");
    el.className = "pop " + cls;
    el.textContent = text;
    el.style.left = x + "px"; el.style.top = y + "px";
    $("pops").appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }

  // ── tour ───────────────────────────────────────────────────────────────────
  startTour() {
    $("t-dashes").innerHTML = TOUR.map(() => "<i></i>").join("");
    document.body.classList.add("touring");
    $("tour").hidden = false;
    this.tourStep(0);
  }
  tourStep(i) {
    if (i < 0) i = 0;
    if (i >= TOUR.length) { this.endTour(true); return; }
    this.tourIndex = i;
    const s = TOUR[i];
    $("t-count").textContent = `Highlights · ${i + 1} / ${TOUR.length}`;
    $("t-title").textContent = s.title;
    $("t-text").textContent = s.text;
    $("t-back").disabled = i === 0;
    $("t-next").textContent = i === TOUR.length - 1 ? "Finish" : "Next →";
    [...$("t-dashes").children].forEach((d, k) => d.classList.toggle("on", k <= i));
    this.app.go(s.station, { tour: true });
  }
  endTour(finished = false) {
    this.tourIndex = -1;
    $("tour").hidden = true;
    document.body.classList.remove("touring");
    if (finished) {
      this.app.home();
      setTimeout(() => this.toast("That's the highlights. The bar at the bottom takes you to every corner."), 700);
    }
  }
  get touring() { return this.tourIndex >= 0; }

  // ── list view ──────────────────────────────────────────────────────────────
  renderList() {
    const sec = (id) => {
      const c = STATIONS[id];
      let b = `<section><p class="eyebrow">${html(c.eyebrow)}</p><h2>${html(c.title)}</h2>`;
      if (c.meta) b += `<p class="meta">${c.meta.map((m) => `<span>${html(m)}</span>`).join("")}</p>`;
      (c.text || []).forEach((t) => (b += `<p>${html(t)}</p>`));
      if (c.stats) b += `<div class="tiles">${c.stats.map((s) => `<div><b>${html(s.n)}</b><span>${html(s.l)}</span></div>`).join("")}</div>`;
      if (c.bullets) b += `<ul class="bul">${c.bullets.map((x) => `<li>${html(x)}</li>`).join("")}</ul>`;
      if (c.list) b += `<p class="meta">${html(c.listTitle || "")}</p><ul class="bul">${c.list.map((x) => `<li>${html(x)}</li>`).join("")}</ul>`;
      if (id === "desk") {
        b += `<p class="meta" style="margin-top:22px">Core skills</p><ul class="chips">${SKILLS.map((s) => `<li>${html(s)}</li>`).join("")}</ul>`;
        b += `<dl class="facts" style="margin-top:22px">
          <dt>Languages</dt><dd>${html(PROFILE.languages)}</dd>
          <dt>Certifications</dt><dd>${html(PROFILE.certifications)}</dd>
          <dt>Email</dt><dd>${isPh(PROFILE.email) ? html(PROFILE.email) : `<a href="mailto:${PROFILE.email}">${html(PROFILE.email)}</a>`}</dd>
          <dt>Phone</dt><dd>${html(PROFILE.phone)}</dd>
          ${PROFILE.linkedin ? `<dt>LinkedIn</dt><dd><a href="${PROFILE.linkedin}" target="_blank" rel="noopener">View profile</a></dd>` : ""}
        </dl>`;
      }
      return b + "</section>";
    };
    $("list-inner").innerHTML = `
      <div class="list-top">
        <button class="btn ghost small" id="l-back">← Back to the room</button>
        <a class="btn gold small" href="${PROFILE.cv}" download>Download CV</a>
      </div>
      <p class="eyebrow" style="margin-top:56px">${html(PROFILE.eyebrow)}</p>
      <h1 style="margin-top:14px">${html(PROFILE.name)}</h1>
      <p class="lede">${html(PROFILE.tagline)}</p>
      ${ORDER.map(sec).join("")}`;
    $("l-back").onclick = () => this.showList(false);
  }
  showList(on) {
    const l = $("list");
    l.classList.toggle("show", on);
    l.setAttribute("aria-hidden", String(!on));
    if (on) { l.removeAttribute("inert"); l.scrollTop = 0; $("l-back").focus(); this.listOpen = true; }
    else { l.setAttribute("inert", ""); this.listOpen = false; }
  }
  noWebGL() {
    this.showList(true);
    $("l-back").hidden = true;
    $("loader").classList.add("done");
  }
}
