/* Lift, Splat, Shoot: Six Cameras to One BEV Grid — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/lift-splat-shoot-eccv2020.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

function box(g, x, y, w, h, fill, stroke) {
  const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  r.setAttribute("x", x); r.setAttribute("y", y);
  r.setAttribute("width", w); r.setAttribute("height", h);
  r.setAttribute("rx", 8);
  r.setAttribute("fill", fill); r.setAttribute("stroke", stroke);
  r.setAttribute("stroke-width", "1.5");
  g.appendChild(r); return r;
}
function ramp(t, t0, dur) { return Math.max(0, Math.min(1, (t - t0) / dur)); }
function chip(g, x, y, w, label, color) {
  const r = box(g, x, y, w, 26, "#141b23", color);
  const tx = document.createElementNS("http://www.w3.org/2000/svg", "text");
  tx.setAttribute("x", x + w / 2); tx.setAttribute("y", y + 17);
  tx.setAttribute("text-anchor", "middle"); tx.setAttribute("fill", color);
  tx.setAttribute("font-size", "12"); tx.textContent = label;
  g.appendChild(tx); return r;
}
function flatify(els) {
  const out = [];
  for (const e of els) { if (Array.isArray(e[0])) out.push(...flatify(e[0])); else out.push(e); }
  return out;
}

step("Step 1: the setup - cameras in, top-down map out", "the planner wants a BEV map; the car only has cameras", function (g) {
  const els = [];
  els.push([box(g, 40, 110, 360, 250, "#1d242e", C.line), 0.05]);
  els.push([TX(g, 220, 136, "6 surround cameras", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  els.push([box(g, 150, 250, 140, 60, "#242c38", C.line), 0.15]);
  els.push([TX(g, 220, 285, "ego car", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.18]);
  els.push([chip(g, 60, 160, 100, "front", C.teal), 0.22]);
  els.push([chip(g, 280, 160, 100, "side L", C.teal), 0.25]);
  els.push([chip(g, 60, 320, 100, "back", C.teal), 0.28]);
  els.push([chip(g, 280, 320, 100, "side R", C.teal), 0.31]);
  els.push([TX(g, 470, 240, "no lidar", {"text-anchor": "middle", fill: C.red, "font-size": 13}), 0.36]);
  els.push([TX(g, 470, 262, "no depth sensor", {"text-anchor": "middle", fill: C.red, "font-size": 13}), 0.39]);
  els.push([box(g, 610, 120, 300, 230, "#242c38", C.teal), 0.45]);
  els.push([TX(g, 760, 146, "bird's-eye-view grid", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.48]);
  els.push([chip(g, 630, 170, 120, "drivable area", C.orange), 0.52]);
  els.push([chip(g, 630, 206, 120, "lane lines", C.teal), 0.55]);
  els.push([chip(g, 630, 242, 120, "vehicles", C.blue), 0.58]);
  els.push([TX(g, 760, 300, "one aligned map, 200 x 200 cells", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.62]);
  els.push([TX(g, 760, 322, "0.5 m per cell, 50 m range", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.65]);
  els.push([chip(g, 230, 400, 500, "old route: detect per image, then fuse in 3D - hard and lossy", C.red), 0.75]);
  els.push([chip(g, 230, 436, 500, "this paper: fuse first, in BEV, from raw images", C.teal), 0.82]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 2: lift - every pixel gets a depth distribution", "one image becomes a frustum of features", function (g) {
  const els = [];
  els.push([box(g, 50, 120, 200, 150, "#242c38", C.line), 0.05]);
  els.push([TX(g, 150, 145, "one camera image", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.08]);
  els.push([box(g, 80, 165, 60, 85, "#2a3442", C.blue), 0.12]);
  els.push([TX(g, 175, 190, "pixel p", {"fill": C.ink, "font-size": 12}), 0.15]);
  els.push([chip(g, 160, 200, 80, "context c", C.teal), 0.18]);
  els.push([TX(g, 310, 130, "depth dist over 42 bins", {"fill": C.sub, "font-size": 13}), 0.24]);
  els.push([chip(g, 310, 150, 160, "4 m  to  45 m", C.blue), 0.27]);
  const bars = [0.3, 0.55, 0.9, 0.7, 0.4, 0.25, 0.15];
  for (let i = 0; i < bars.length; i++) {
    els.push([box(g, 310 + i * 24, 250 - Math.round(bars[i] * 70), 18, Math.round(bars[i] * 70), C.teal, "none"), 0.3 + i * 0.02]);
  }
  els.push([TX(g, 394, 268, "alpha: 42 scores, softmax", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.46]);
  const wedge = S("polygon", {points: "540,205 830,130 830,280", fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.5}, g);
  els.push([wedge, 0.55]);
  els.push([TX(g, 545, 195, "camera", {"fill": C.sub, "font-size": 11}), 0.55]);
  const ray = [[610, 190], [680, 172], [750, 155], [620, 225], [700, 210], [780, 195], [630, 250], [720, 240], [800, 225]];
  for (let i = 0; i < ray.length; i++) {
    els.push([S("circle", {cx: ray[i][0], cy: ray[i][1], r: 3, fill: C.teal}, g), 0.6 + i * 0.015]);
  }
  els.push([TX(g, 690, 300, "frustum: features smeared", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.78]);
  els.push([TX(g, 690, 318, "along each ray, c x alpha", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.8]);
  els.push([chip(g, 120, 370, 340, "confident pixel: sharp depth peak", C.teal), 0.84]);
  els.push([chip(g, 500, 370, 340, "sky pixel: flat spread over all bins", C.orange), 0.87]);
  els.push([chip(g, 120, 406, 720, "pseudo-lidar (one depth) and OFT (uniform) are special cases; depth is learned from BEV labels alone", C.dim), 0.92]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 3: splat - all cameras sum into one grid", "frustum pooling: any camera count, fixed-size tensor", function (g) {
  const els = [];
  const cams = [["front", 90], ["side L", 230], ["side R", 370]];
  for (let i = 0; i < cams.length; i++) {
    els.push([box(g, cams[i][1], 120, 110, 70, "#242c38", C.line), 0.05 + i * 0.05]);
    els.push([TX(g, cams[i][1] + 55, 150, cams[i][0], {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.08 + i * 0.05]);
    els.push([TX(g, cams[i][1] + 55, 172, "frustum of features", {"text-anchor": "middle", fill: C.teal, "font-size": 10}), 0.11 + i * 0.05]);
  }
  els.push([chip(g, 520, 130, 240, "camera n? just add another frustum", C.blue), 0.28]);
  for (let i = 0; i < cams.length; i++) {
    const ax = cams[i][1] + 55;
    const ln = S("line", {x1: ax, y1: 196, x2: 400 + i * 50, y2: 286, stroke: C.teal, "stroke-width": 2}, g);
    els.push([ln, 0.3 + i * 0.06]);
  }
  els.push([box(g, 300, 290, 300, 140, "#1d242e", C.teal), 0.5]);
  els.push([TX(g, 450, 316, "BEV grid: 200 x 200", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.53]);
  els.push([box(g, 330, 330, 240, 80, "#242c38", C.line), 0.56]);
  els.push([chip(g, 345, 352, 100, "sum pooling", C.orange), 0.6]);
  els.push([chip(g, 455, 352, 100, "pillar cells", C.blue), 0.63]);
  els.push([TX(g, 450, 452, "every feature stamped into its cell; duplicates add up", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.7]);
  els.push([chip(g, 660, 300, 240, "works for 1 camera or 6", C.teal), 0.76]);
  els.push([chip(g, 660, 336, 240, "no camera-specific layers", C.teal), 0.8]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 4: shoot - plan from the BEV cost map", "the same grid feeds trajectory planning", function (g) {
  const els = [];
  els.push([box(g, 60, 130, 260, 260, "#1d242e", C.line), 0.05]);
  els.push([TX(g, 190, 156, "BEV cost map", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.08]);
  els.push([chip(g, 80, 180, 100, "road: cheap", C.teal), 0.12]);
  els.push([chip(g, 80, 216, 100, "car: costly", C.red), 0.15]);
  els.push([chip(g, 80, 252, 100, "lane: follow", C.blue), 0.18]);
  els.push([TX(g, 190, 330, "one grid, three jobs:", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.22]);
  els.push([TX(g, 190, 350, "segment / predict / plan", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.25]);
  els.push([box(g, 400, 130, 300, 260, "#1d242e", C.line), 0.32]);
  els.push([TX(g, 550, 156, "1000 template trajectories", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.35]);
  const tr = [
    ["M430,350 Q520,330 660,180", C.dim],
    ["M430,350 Q560,300 620,170", C.dim],
    ["M430,350 Q500,260 480,160", C.teal],
    ["M430,350 Q580,340 680,300", C.dim]
  ];
  for (let i = 0; i < tr.length; i++) {
    const pa = S("path", {d: tr[i][0], stroke: tr[i][1], "stroke-width": 2.5, fill: "none"}, g);
    els.push([pa, 0.4 + i * 0.05]);
  }
  els.push([TX(g, 480, 366, "best (argmax)", {"fill": C.teal, "font-size": 11}), 0.62]);
  els.push([TX(g, 550, 396, "K-Means on expert drives", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.6]);
  els.push([chip(g, 740, 180, 170, "score = sum of costs", C.orange), 0.68]);
  els.push([TX(g, 740, 232, "along a template", {"fill": C.sub, "font-size": 12}), 0.71]);
  els.push([chip(g, 740, 250, 170, "softmax over templates", C.blue), 0.74]);
  els.push([TX(g, 740, 302, "pick the lowest cost,", {"fill": C.sub, "font-size": 12}), 0.77]);
  els.push([TX(g, 740, 320, "train with cross-entropy", {"fill": C.sub, "font-size": 12}), 0.8]);
  els.push([chip(g, 260, 420, 460, "top-20 planning accuracy 27.99 - lidar gets 41.93 (Table 6)", C.dim), 0.88]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 5: robustness - drop cameras, the grid stays complete", "trained with random camera dropout on purpose", function (g) {
  const els = [];
  els.push([box(g, 50, 120, 390, 240, "#1d242e", C.line), 0.05]);
  els.push([TX(g, 245, 146, "all 6 cameras", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.08]);
  els.push([box(g, 150, 170, 190, 150, "#242c38", C.teal), 0.12]);
  els.push([chip(g, 170, 195, 150, "crisp lanes, cars, road", C.teal), 0.16]);
  els.push([box(g, 520, 120, 390, 240, "#1d242e", C.line), 0.24]);
  els.push([TX(g, 715, 146, "front camera removed", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.27]);
  els.push([box(g, 620, 170, 190, 150, "#242c38", C.orange), 0.31]);
  els.push([chip(g, 636, 186, 158, "front region fuzzier", C.orange), 0.35]);
  els.push([chip(g, 636, 222, 158, "lanes extrapolated", C.blue), 0.38]);
  els.push([chip(g, 636, 258, 158, "car body completed", C.blue), 0.41]);
  els.push([chip(g, 130, 390, 330, "train: drop one camera per sample", C.teal), 0.52]);
  els.push([chip(g, 130, 426, 330, "test: dropout still gives the best model", C.teal), 0.56]);
  els.push([chip(g, 500, 390, 430, "new rig at test time (nuScenes to Lyft):", C.blue), 0.64]);
  els.push([chip(g, 500, 426, 430, "Lift-Splat 21.35 vs CNN 7.00 car IoU (Table 4)", C.blue), 0.68]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 6: headline - camera-only BEV beats the old fusion-free routes", "Table 1, car IoU on nuScenes and Lyft Level 5", function (g) {
  const els = [];
  const groups = [["CNN", 22.78, 30.71], ["Frozen Enc", 25.51, 35.28], ["OFT", 29.72, 39.48], ["Lift-Splat", 32.06, 43.09]];
  const base = 420, scale = 4.4;
  for (let i = 0; i < groups.length; i++) {
    const x0 = 110 + i * 200;
    const last = i === 3;
    const cA = last ? C.teal : C.dim, cB = last ? C.blue : C.line;
    const hA = Math.round(groups[i][1] * scale), hB = Math.round(groups[i][2] * scale);
    els.push([box(g, x0, base - hA, 56, hA, last ? "rgba(45,212,167,0.35)" : "#2a3442", cA), 0.08 + i * 0.07]);
    els.push([box(g, x0 + 66, base - hB, 56, hB, last ? "rgba(90,167,240,0.35)" : "#2a3442", cB), 0.12 + i * 0.07]);
    els.push([TX(g, x0 + 28, base - hA - 8, String(groups[i][1]), {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.14 + i * 0.07]);
    els.push([TX(g, x0 + 94, base - hB - 8, String(groups[i][2]), {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.17 + i * 0.07]);
    els.push([TX(g, x0 + 61, base + 24, groups[i][0], {"text-anchor": "middle", fill: last ? C.ink : C.sub, "font-size": 13, "font-weight": last ? 700 : 400}), 0.2 + i * 0.07]);
  }
  els.push([S("line", {x1: 70, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5}, g), 0.05]);
  els.push([TX(g, 64, 424, "0", {"text-anchor": "end", fill: C.dim, "font-size": 11}), 0.05]);
  els.push([chip(g, 170, 120, 260, "teal: nuScenes car IoU", C.teal), 0.45]);
  els.push([chip(g, 500, 120, 260, "blue: Lyft car IoU", C.blue), 0.48]);
  els.push([chip(g, 240, 152, 480, "Lift-Splat: +9.3 over CNN, +2.3 over OFT on nuScenes", C.teal), 0.58]);
  els.push([chip(g, 240, 184, 480, "same architecture, same budget, only the view transform changes", C.sub), 0.62]);
  els.push([chip(g, 150, 458, 620, "lidar oracle PointPillars: 40.26 nuScenes car IoU - camera-only depth is still the ceiling (Table 5)", C.orange), 0.74]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Lift, Splat, Shoot: Six Cameras to One BEV Grid", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Camera-only bird's-eye-view perception for driving - ECCV 2020", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();