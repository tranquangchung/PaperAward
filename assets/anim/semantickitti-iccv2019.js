/* vggt-cvpr2025 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vggt-cvpr2025.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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
  /* ---------- local scene helpers: card / line / arrow / barF ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 32, title, { "font-size": 16, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function line(parent, x, y, str, attrs) {
    return TX(parent, x, y, str, attrs || { "font-size": 15 });
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function barF(parent, x, y, w, label, value, max, color, unit) {
    var grp = S("g", {}, parent);
    if (label) TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 20, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 20, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 15, "", { "font-size": 15, "font-weight": 700, fill: color });
    function __set(t) {
      var v = value * clamp(t, 0, 1);
      fill.setAttribute("width", Math.max(0, w * v / max));
      if (unit === "%") vt.textContent = Math.round(v) + "%";
      else if (unit === "") vt.textContent = "";
      else if (unit) vt.textContent = v.toFixed(1) + unit;
      else vt.textContent = v.toFixed(2);
    }
    return { g: grp, __set: __set, tx: vt };
  }
  function mkbar(parent, x, y, w, value, color, max) {
    var m = max || 100;
    S("rect", { x: x, y: y, width: w, height: 11, rx: 4, fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 0.75 }, parent);
    var fill = S("rect", { x: x, y: y, width: 0, height: 11, rx: 4, fill: color }, parent);
    var vt = TX(parent, x + w + 10, y + 10, "", { "font-size": 13, "font-weight": 700, fill: color });
    return {
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / m));
        vt.textContent = v.toFixed(2);
      }
    };
  }  function fade(t, d, sp) { return clamp((t - d) * (sp || 4), 0, 1); }

  step("Before SemanticKITTI, semantic LiDAR datasets held 3–140 scans, none sequential — deep learning had no data to learn from.",
    "SemanticKITTI — the data bottleneck",
    function (g) {
      var o = [];
      var c1 = card(g, 60, 110, 410, 140, "TRAINING SET · SEQ 00–10", C.teal); o.push(c1);
      line(c1, 80, 178, "23,201 scans", { "font-size": 27, "font-weight": 800, fill: C.ink });
      line(c1, 80, 212, "Sequence 08 held out as validation", { "font-size": 13.5, fill: C.sub });
      var c2 = card(g, 490, 110, 410, 140, "TEST SET · SEQ 11–21", C.teal); o.push(c2);
      line(c2, 510, 178, "20,351 scans", { "font-size": 27, "font-weight": 800, fill: C.ink });
      line(c2, 510, 212, "Labels hidden, scored on an online server", { "font-size": 13.5, fill: C.sub });
      var c3 = card(g, 60, 270, 410, 140, "TOTAL", C.blue); o.push(c3);
      line(c3, 80, 338, "43,000+ scans", { "font-size": 27, "font-weight": 800, fill: C.ink });
      line(c3, 80, 372, "Velodyne HDL-64E · 360° LiDAR", { "font-size": 13.5, fill: C.sub });
      var c4 = card(g, 490, 270, 410, 140, "DENSITY", C.blue); o.push(c4);
      line(c4, 510, 338, "4,549 million points", { "font-size": 27, "font-weight": 800, fill: C.ink });
      line(c4, 510, 372, "28 classes, point-wise labels", { "font-size": 13.5, fill: C.sub });
      var c5 = card(g, 60, 424, 840, 60, "THE GAP · PRIOR SEMANTIC LiDAR SETS", C.orange); o.push(c5);
      line(c5, 80, 474, "Zhang et al. 140 scans · Oakland3d 17 · Freiburg 77 — none sequential; SemanticKITTI is the largest public set.", { "font-size": 13, fill: C.sub });
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.15)); };
      return { update: up };
    });

  step("A two-pass pipeline turns raw sequences into labels: tile, SLAM-register, aggregate >20M points, label 28 classes, then verify — over 1,700 human hours.",
    "The labeling pipeline",
    function (g) {
      var o = [];
      var c1 = card(g, 50, 110, 270, 130, "1 · TILE", C.blue); o.push(c1);
      line(c1, 70, 168, "sequences → overlapping", { "font-size": 13.5, fill: C.sub });
      line(c1, 70, 190, "100 m × 100 m tiles,", { "font-size": 13.5, fill: C.sub });
      line(c1, 70, 212, "borders share objects", { "font-size": 13.5, fill: C.sub });
      var c2 = card(g, 345, 110, 270, 130, "2 · REGISTER", C.blue); o.push(c2);
      arrow(c2, 322, 175, 343, 175, C.dim);
      line(c2, 365, 168, "laser SLAM merges each", { "font-size": 13.5, fill: C.sub });
      line(c2, 365, 190, "tile's scans into one", { "font-size": 13.5, fill: C.sub });
      line(c2, 365, 212, "map; loop closure ×3 seq", { "font-size": 13.5, fill: C.sub });
      var c3 = card(g, 640, 110, 270, 130, "3 · AGGREGATE", C.blue); o.push(c3);
      arrow(c3, 617, 175, 638, 175, C.dim);
      line(c3, 660, 168, ">20M-point cloud per tile", { "font-size": 13.5, fill: C.sub });
      line(c3, 660, 190, "labeled in an OpenGL tool", { "font-size": 13.5, fill: C.sub });
      line(c3, 660, 212, "that runs on the GPU", { "font-size": 13.5, fill: C.sub });
      var c4 = card(g, 640, 310, 270, 130, "4 · LABEL", C.teal); o.push(c4);
      arrow(c4, 775, 242, 775, 308, C.dim);
      line(c4, 660, 368, "28 classes, every point;", { "font-size": 13.5, fill: C.sub });
      line(c4, 660, 390, "6 carry a moving /", { "font-size": 13.5, fill: C.sub });
      line(c4, 660, 412, "non-moving attribute", { "font-size": 13.5, fill: C.sub });
      var c5 = card(g, 345, 310, 270, 130, "5 · VERIFY", C.teal); o.push(c5);
      arrow(c5, 638, 375, 617, 375, C.dim);
      line(c5, 365, 368, "10–60 min × 518 tiles —", { "font-size": 13.5, fill: C.sub });
      line(c5, 365, 390, ">1,700 human hours total", { "font-size": 13.5, fill: C.sub });
      var note = TX(g, 50, 474, "Cost: ~4.5 h per residential tile, ~1.5 h for highway tiles.", { "font-size": 13.5, fill: C.dim }); o.push(note);
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.12)); };
      return { update: up };
    });

  step("Three benchmarks probe different abilities: per-scan labeling, multi-scan temporal context, and completing a full 3D volume from one sparse scan.",
    "Three benchmark tasks",
    function (g) {
      var o = [];
      var t1 = card(g, 60, 110, 270, 270, "TASK 1 · SINGLE SCAN", C.blue); o.push(t1);
      line(t1, 80, 168, "Label every point of one", { "font-size": 13.5, fill: C.sub });
      line(t1, 80, 190, "LiDAR scan.", { "font-size": 13.5, fill: C.sub });
      line(t1, 80, 234, "19 classes (moving &", { "font-size": 13.5, fill: C.sub });
      line(t1, 80, 256, "non-moving merged).", { "font-size": 13.5, fill: C.sub });
      line(t1, 80, 300, "Baselines: PointNet,", { "font-size": 13.5, fill: C.sub });
      line(t1, 80, 322, "SqueezeSeg, DarkNet*Seg.", { "font-size": 13.5, fill: C.sub });
      line(t1, 80, 344, "Best: DarkNet53Seg 49.9.", { "font-size": 13.5, fill: C.ink });
      var t2 = card(g, 345, 110, 270, 270, "TASK 2 · PAST SCANS", C.teal); o.push(t2);
      line(t2, 365, 168, "Current scan + the 4", { "font-size": 13.5, fill: C.sub });
      line(t2, 365, 190, "previous scans = 5 scans.", { "font-size": 13.5, fill: C.sub });
      line(t2, 365, 234, "25 classes — motion", { "font-size": 13.5, fill: C.sub });
      line(t2, 365, 256, "becomes observable.", { "font-size": 13.5, fill: C.sub });
      line(t2, 365, 300, "Rescues moving objects:", { "font-size": 13.5, fill: C.sub });
      line(t2, 365, 322, "car IoU 61.5, person 15.2", { "font-size": 13.5, fill: C.sub });
      line(t2, 365, 344, "(Table 4).", { "font-size": 13.5, fill: C.ink });
      var t3 = card(g, 630, 110, 270, 270, "TASK 3 · SSC", C.purple); o.push(t3);
      line(t3, 650, 168, "One sparse scan → full", { "font-size": 13.5, fill: C.sub });
      line(t3, 650, 190, "3D semantic volume:", { "font-size": 13.5, fill: C.sub });
      line(t3, 650, 234, "256 × 256 × 32 voxels", { "font-size": 13.5, fill: C.sub });
      line(t3, 650, 256, "at 0.2 m (51.2 m ahead,", { "font-size": 13.5, fill: C.sub });
      line(t3, 650, 278, "25.6 m sides, 6.4 m up).", { "font-size": 13.5, fill: C.sub });
      line(t3, 650, 322, "TS3D + SATNet: 50.60", { "font-size": 13.5, fill: C.sub });
      line(t3, 650, 344, "completion IoU (Table 5).", { "font-size": 13.5, fill: C.ink });
      var c4 = card(g, 60, 408, 840, 64, "SPLIT & SCORING", C.orange); o.push(c4);
      line(c4, 80, 452, "Seq 00–10 train (08 validation), 11–21 test — test labels stay hidden; submissions are scored on an online server.", { "font-size": 13, fill: C.sub });
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.18)); };
      return { update: up };
    });

  step("Table 2 (single scan, mIoU): dense projection networks dominate point-based ones — DarkNet53Seg reaches 49.9, more than triple PointNet.",
    "Single-scan leaderboard",
    function (g) {
      var o = [];
      var bars = [];
      bars.push(barF(g, 60, 122, 560, "PointNet", 14.6, 50, C.red, null));
      bars.push(barF(g, 60, 176, 560, "PointNet++", 20.1, 50, C.red, null));
      bars.push(barF(g, 60, 230, 560, "SqueezeSeg", 29.5, 50, C.blue, null));
      bars.push(barF(g, 60, 284, 560, "SqueezeSegV2", 39.7, 50, C.blue, null));
      bars.push(barF(g, 60, 338, 560, "DarkNet21Seg", 47.4, 50, C.teal, null));
      bars.push(barF(g, 60, 392, 560, "DarkNet53Seg", 49.9, 50, C.teal, null));
      for (var i = 0; i < bars.length; i++) o.push(bars[i].g);
      var note = TX(g, 60, 466, "Scene completion (Table 5): TS3D + DarkNet53Seg + SATNet → 50.60 completion IoU / 17.70 mIoU.", { "font-size": 14, fill: C.sub }); o.push(note);
      var up = function (t) {
        var e = ease(t);
        for (var i = 0; i < bars.length; i++) bars[i].__set(e);
        for (var j = 0; j < o.length; j++) o[j].setAttribute("opacity", fade(t, j * 0.1));
      };
      return { update: up };
    });

  step("SemanticKITTI remains the reference benchmark for LiDAR scene understanding.",
    "Why it matters",
    function (g) {
      var o = [];
      var h1 = TX(g, 480, 190, "SemanticKITTI", { "font-size": 46, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }); o.push(h1);
      var h2 = TX(g, 480, 248, "43,000+ labeled LiDAR scans · 28 classes · 3 benchmarks", { "font-size": 20, fill: C.ink, "text-anchor": "middle" }); o.push(h2);
      var h3 = TX(g, 480, 302, "The standard for LiDAR scene understanding — and proof that past scans rescue moving objects.", { "font-size": 15.5, fill: C.sub, "text-anchor": "middle" }); o.push(h3);
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.25)); };
      return { update: up };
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
    TX(svg, 40, 54, "SemanticKITTI: data for LiDAR segmentation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "22 driving sequences, 28 classes, three benchmarks — the largest semantic LiDAR dataset", { "font-size": 17, fill: C.sub });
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