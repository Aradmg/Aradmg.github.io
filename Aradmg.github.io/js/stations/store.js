import * as THREE from "three";
import { G, add, std, glow, group, canvasTex, FONT, glass } from "../core/util.js";
import { makePerson, Walker } from "../core/people.js";

// Premium retail, Kensington: a small live simulation of the shop floor.
// Customers walk in, queue and get served. As supervisor you decide when to
// open the second till.
const TILL = [[3.25, -2.3], [4.65, -2.3]];
const STAFF = [[3.25, -3.62], [4.65, -3.62]];
const RESTOCK = [2.55, -3.85];
const SLOT = (k) => [3.95, -1.55 + k * 0.55];
const ENTRY = [6.1, -1.0], INSIDE = [5.5, -1.05];
const EXIT = [[5.6, -1.95], [6.1, -1.75]];
const MAXQ = 6;

export function build(ctx) {
  const g = group(ctx.scene);
  const charcoal = std(0x1b1f27, { r: 0.45 });
  const white = std(0xece9e3, { r: 0.35 });
  const gold = std(0xd8b46a, { r: 0.28, m: 0.9 });

  // stone floor under the store
  const tile = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = "#3b3d42"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2000; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * 0.04})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 3;
    for (let x = 0; x <= w; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y <= h; y += 128) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  }, { repeat: [1, 0.66] });
  add(ctx.scene, G.box(3.9, 0.01, 2.6), std(0xffffff, { r: 0.32, map: tile }), [3.95, 0.005, -3.2], { cast: false });

  // ── display wall ───────────────────────────────────────────────────────────
  const dw = group(g, [3.9, 0, -4.33]);
  add(dw, G.box(3.4, 2.55, 0.28), charcoal, [0, 1.275, 0]);
  add(dw, G.box(1.0, 1.75, 0.02), std(0x8a6a4a, { r: 0.55 }), [0, 1.02, 0.15], { cast: false });
  add(dw, G.rbox(0.5, 0.5, 0.02, 0.01), std(0x1b1f27, { r: 0.4 }), [0, 1.15, 0.165], { cast: false });
  add(dw, G.box(0.36, 0.012, 0.01), glow(0xe5c483, 1.2), [0, 1.15, 0.177], { cast: false });
  const sign = canvasTex(1024, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = "#f6f1e7"; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `300 96px ${FONT.sans}`;
    if ("letterSpacing" in c) c.letterSpacing = "18px";
    c.fillText("KENSINGTON", w / 2 + 9, h / 2 - 10);
    if ("letterSpacing" in c) c.letterSpacing = "6px";
    c.font = `500 30px ${FONT.mono}`; c.fillStyle = "#e5c483"; c.fillText("LONDON · W8", w / 2 + 3, h / 2 + 70);
  }, { aniso: 4 });
  add(dw, G.plane(1.9, 0.48), glow(0xffffff, 1.5, { map: sign, transparent: true }), [0, 2.2, 0.16], { cast: false });
  const led = glow(0xeaf4ff, 3);
  const items = [0x1d1f24, 0x9aa3ad, 0x3d5a80, 0xc9a35d, 0xe9e5dd, 0x7a1f24, 0x2f5a5a];
  for (const side of [-1, 1]) {
    const cx = side * 1.1;
    add(dw, G.box(1.0, 1.7, 0.005), std(0x0f1218, { r: 0.3 }), [cx, 1.05, 0.141], { cast: false });
    for (let s = 0; s < 3; s++) {
      const y = 0.55 + s * 0.52;
      add(dw, G.box(0.96, 0.012, 0.22), glass({ op: 0.3 }), [cx, y, 0.15], { cast: false });
      add(dw, G.box(0.94, 0.006, 0.01), led, [cx, y + 0.42, 0.25], { cast: false });
      for (let k = 0; k < 5; k++) {
        const x = cx - 0.36 + k * 0.18;
        const col = items[(s * 5 + k + (side > 0 ? 3 : 0)) % items.length];
        if ((s + k) % 2) {
          add(dw, G.rbox(0.05, 0.13, 0.025, 0.012), std(col, { r: 0.35, m: 0.3 }), [x, y + 0.072, 0.17]);
        } else {
          add(dw, G.rbox(0.09, 0.06, 0.05, 0.005), std(col, { r: 0.5 }), [x, y + 0.036, 0.16]);
          add(dw, G.box(0.06, 0.005, 0.001), std(0xe5c483, { r: 0.4, m: 0.5 }), [x, y + 0.045, 0.186], { cast: false });
        }
      }
    }
  }
  const shopLight = new THREE.PointLight(0xe6f0ff, 3.2, 5, 1.6);
  shopLight.position.set(3.9, 2.6, -2.9);
  ctx.scene.add(shopLight);

  // ── counter ────────────────────────────────────────────────────────────────
  const ct = group(g, [3.95, 0, -2.95]);
  add(ct, G.rbox(2.6, 0.92, 0.56, 0.03), charcoal, [0, 0.46, 0]);
  add(ct, G.rbox(2.7, 0.05, 0.64, 0.02), white, [0, 0.945, 0]);
  add(ct, G.box(2.5, 0.025, 0.01), glow(0xe5c483, 1.4), [0, 0.06, 0.285], { cast: false });
  add(ct, G.box(2.4, 0.4, 0.01), std(0x232833, { r: 0.4 }), [0, 0.5, 0.282], { cast: false });
  // glass case in the middle
  add(ct, G.box(0.8, 0.26, 0.4), glass({ op: 0.22 }), [0, 1.1, 0], { cast: false });
  add(ct, G.box(0.8, 0.012, 0.4), gold, [0, 1.235, 0], { cast: false });
  for (let k = 0; k < 4; k++) add(ct, G.rbox(0.045, 0.11, 0.022, 0.01), std(items[k + 1], { r: 0.35, m: 0.3 }), [-0.27 + k * 0.18, 1.03, 0], { rot: [0, 0.4, 0] });
  // tills
  for (const x of [TILL[0][0] - 3.95, TILL[1][0] - 3.95]) {
    add(ct, G.cyl(0.04, 0.05, 0.03, 16), charcoal, [x, 0.985, -0.12]);
    add(ct, G.box(0.02, 0.14, 0.02), charcoal, [x, 1.05, -0.12]);
    add(ct, G.rbox(0.26, 0.18, 0.015, 0.008), std(0x111318, { r: 0.3 }), [x, 1.16, -0.1], { rot: [-0.35, Math.PI, 0] });
    add(ct, G.plane(0.24, 0.16), std(0x000000, { e: 0x9fc6ff, ei: 0.55 }), [x, 1.16, -0.091], { rot: [-0.35, 0, 0], cast: false });
    add(ct, G.rbox(0.07, 0.015, 0.11, 0.006), std(0x111318, { r: 0.4 }), [x + 0.25, 0.978, 0.12]);
  }

  // ── people ─────────────────────────────────────────────────────────────────
  const you = new Walker(makePerson({ body: 0x22262e, staff: true, lead: true, seed: 2 }), STAFF[0]);
  const mate = new Walker(makePerson({ body: 0x22262e, staff: true, seed: 3 }), RESTOCK);
  you.face = 0; mate.face = Math.PI;
  ctx.scene.add(you.root, mate.root);
  const tills = [
    { staff: you, open: true, ready: true, busy: null },
    { staff: mate, open: false, ready: false, busy: null },
  ];
  const COLS = [0x3d4a66, 0x6b3a3a, 0x4a5a3a, 0x8a7a5a, 0x50596b, 0x5a4a6b, 0x2f5a5a, 0x7a5a3a, 0x9a8f80];
  const customers = [];
  const queue = [];
  const st = { served: 0, walkouts: 0, waits: [], rushUntil: -1, next: 0.5, time: 0, seed: 0, pops: [] };

  function spawn(initialSlot = null) {
    const p = makePerson({ body: COLS[st.seed % COLS.length], seed: st.seed + 5 });
    st.seed++;
    const c = { w: new Walker(p, initialSlot ?? ENTRY), state: "queue", t0: st.time };
    ctx.scene.add(p.root);
    customers.push(c);
    if (initialSlot) { c.w.setOpacity(1); queue.push(c); c.w.face = Math.PI; return; }
    c.w.setOpacity(0); c.w.gOpacity = 1;
    if (queue.length >= MAXQ) {
      c.state = "balk";
      c.w.to([INSIDE, [5.4, -0.8], ENTRY]);
      st.walkouts++;
      ctx.ui.pop(new THREE.Vector3(5.4, 1.9, -0.8), "Walked out: queue too long", "warn");
      return;
    }
    queue.push(c);
    c.w.to([INSIDE, SLOT(queue.length - 1)], Math.PI);
  }
  function reslot() {
    queue.forEach((c, k) => { c.w.to([SLOT(k)], Math.PI); });
  }
  function setTill2(open) {
    tills[1].open = open;
    if (open) { mate.to([[RESTOCK[0], -3.62], STAFF[1]], 0); }
    ctx.sound.ding();
  }
  // a couple of customers already waiting
  spawn(SLOT(0)); spawn(SLOT(1));

  function update(dt) {
    st.time += dt;
    // arrivals
    st.next -= dt;
    if (st.next <= 0) {
      spawn();
      const mean = st.time < st.rushUntil ? 1.7 : 6.5;
      st.next = -Math.log(1 - Math.random()) * mean + 0.4;
    }
    // staff
    if (tills[1].open && !mate.moving && !tills[1].ready) tills[1].ready = true;
    if (!tills[1].open && tills[1].ready && !tills[1].busy) {
      tills[1].ready = false;
      mate.to([[mate.root.position.x, -3.62], [RESTOCK[0], -3.62], RESTOCK], Math.PI);
    }
    // assign customers to free tills
    tills.forEach((t, i) => {
      if (!t.open || !t.ready || t.busy || !queue.length) return;
      const c = queue[0];
      if (c.w.path.length > 1) return; // still walking in
      queue.shift();
      t.busy = c; c.state = "toTill"; c.till = i;
      st.waits.push(st.time - c.t0); if (st.waits.length > 15) st.waits.shift();
      c.w.to([[TILL[i][0], -1.95], TILL[i]], Math.PI);
      reslot();
    });
    for (let i = customers.length - 1; i >= 0; i--) {
      const c = customers[i];
      c.w.update(dt);
      if (c.state === "toTill" && !c.w.moving) { c.state = "service"; c.left = 3.2 + Math.random() * 3.2; }
      else if (c.state === "service") {
        c.left -= dt;
        if (c.left <= 0) {
          st.served++;
          c.w.p.bag.visible = true;
          tills[c.till].busy = null;
          c.state = "leaving";
          c.w.to([[TILL[c.till][0], -1.95], ...EXIT]);
          ctx.ui.pop(new THREE.Vector3(TILL[c.till][0], 1.75, -2.3), "Served ✓", "ok");
        }
      } else if ((c.state === "leaving" || c.state === "balk") && c.w.path.length <= 1) {
        c.w.gOpacity = 0;
        if (!c.w.moving && c.w.opacity < 0.02) {
          ctx.scene.remove(c.w.root);
          customers.splice(i, 1);
        }
      }
    }
    you.update(dt); mate.update(dt);
  }

  const avgWait = () => (st.waits.length ? st.waits.reduce((a, b) => a + b, 0) / st.waits.length : 0);
  const rush = () => st.time < st.rushUntil;

  return {
    id: "store",
    group: g,
    pose: { pos: [1.75, 3.2, 2.45], target: [4.0, 1.2, -3.0] },
    anchor: new THREE.Vector3(3.9, 3.0, -3.9),
    label: () => `SHOP FLOOR · ${rush() ? "RUSH HOUR · " : ""}${queue.length} waiting`,
    update,
    widget(el) {
      el.innerHTML = `
        <h3>Live floor</h3>
        <p class="small">A small simulation running in the room right now. Customers arrive at random and each takes a few seconds to serve. You're the supervisor in gold.</p>
        <div class="tiles four">
          <div><b id="s-served">0</b><span>Served</span></div>
          <div><b id="s-wait">0</b><span>Waiting</span></div>
          <div><b id="s-avg">0s</b><span>Avg wait</span></div>
          <div><b id="s-out">0</b><span>Walked out</span></div>
        </div>
        <div class="row">
          <button class="btn gold" id="s-rush">Rush hour</button>
          <button class="btn ghost" id="s-till">Open till 2</button>
        </div>
        <p class="small dim" id="s-note"></p>`;
      const $ = (id) => el.querySelector("#" + id);
      $("s-rush").onclick = () => { st.rushUntil = st.time + 30; st.next = 0.2; ctx.sound.ding(); refresh(); };
      $("s-till").onclick = () => { setTill2(!tills[1].open); refresh(); };
      function refresh() {
        if (!$("s-served")) return false;
        $("s-served").textContent = st.served;
        $("s-wait").textContent = queue.length;
        $("s-avg").textContent = avgWait().toFixed(1) + "s";
        $("s-out").textContent = st.walkouts;
        $("s-till").textContent = tills[1].open ? "Close till 2" : "Open till 2";
        $("s-rush").disabled = rush();
        $("s-rush").textContent = rush() ? `Rush hour · ${Math.ceil(st.rushUntil - st.time)}s` : "Rush hour";
        $("s-note").textContent = rush() && !tills[1].open
          ? "The queue is building. Open the second till."
          : tills[1].open && !rush() && !queue.length ? "Quiet again. You can send your colleague back to restocking." : "";
        return true;
      }
      refresh();
      const iv = setInterval(() => { if (!refresh()) clearInterval(iv); }, 250);
    },
  };
}
