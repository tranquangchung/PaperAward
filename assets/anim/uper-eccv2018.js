/* Unified Perceptual Parsing for Scene Understanding
   Xiao, Liu, Zhou, Jiang, Sun - ECCV 2018 - 5 scenes.
   All numbers from the paper (arxiv 1807.10221): Tables 1-3, Sec 3-4. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
// ---------- Scene 1: the task - five concept levels ----------
step("One image, five levels of visual concepts", "Xiao et al., ECCV 2018 - the Unified Perceptual Parsing task", function (g, t) {
  var y0 = 165, w = 170, h = 170;
  var cards = [
    { col: C.blue, title: "scene", lines: ["living room", "", "365 classes", "image-level", "label"] },
    { col: C.teal, title: "object", lines: ["sofa, table,", "coffee table", "335 classes", "pixel-level,", "densely labeled"] },
    { col: C.orange, title: "part", lines: ["seat cushion,", "legs, top", "152 classes", "pixel-level,", "sparse regions"] },
    { col: C.red, title: "material", lines: ["wood, fabric,", "brick", "26 classes", "partially", "annotated"] },
    { col: C.blue, title: "texture", lines: ["knitted,", "waffled,", "stratified", "47 classes", "image-level"] }
  ];
  for (var i = 0; i < cards.length; i++) {
    var x = 40 + i * 180;
    card(g, x, y0, w, h, cards[i].col, cards[i].title, cards[i].lines);
    if (i < 4) arrow(g, x + w + 2, y0 + h / 2, x + 178, y0 + h / 2, C.dim);
  }
  TX(g, 480, y0 + h + 44, "Humans parse all five at once. UPER makes that one task - and one network must emit",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, y0 + h + 68, "all five outputs from heterogeneous labels (Broden+: 57,095 images, 5 datasets).",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  return { update: function (tt) {} };
});

// ---------- Scene 2: why FPN + PPM ----------
step("Dilated nets use only the deepest map - FPN keeps them all", "ADE20K val, ResNet-50, no multi-scale inference (Table 2)", function (g, t) {
  var y0 = 165, w = 205, h = 200;
  var xs = [35, 268, 501, 734];
  card(g, xs[0], y0, w, h, C.dim, "Backbone (ResNet-50)", [
    "stages C2..C5 at",
    "rates 4, 8, 16, 32",
    "keep every level:",
    "low levels carry",
    "texture & detail"
  ]);
  card(g, xs[1], y0, w, h, C.orange, "+ PPM on C5", [
    "pyramid pooling,",
    "global context",
    "fixes the small",
    "receptive field:",
    "+4.87 mIoU"
  ]);
  card(g, xs[2], y0, w, h, C.blue, "FPN pyramid", [
    "top-down + lateral",
    "gives P2..P5,",
    "bilinear upsampling",
    "34.46 mIoU already",
    "at rate /16, 18.1h"
  ]);
  card(g, xs[3], y0, w, h, C.teal, "Fuse all levels", [
    "resize to P2,",
    "concat + 1x1 conv",
    "all levels > one:",
    "41.22 mIoU vs",
    "35.26 without"
  ]);
  for (var i = 0; i < 3; i++) arrow(g, xs[i] + w + 2, y0 + h / 2, xs[i + 1] - 2, y0 + h / 2, C.dim);
  TX(g, 480, y0 + h + 44, "Object-only training: 41.22 vs PSPNet's 41.68 mIoU - in 38.7h vs 61.1h,",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, y0 + h + 68, "about 63% of the training time, no deep supervision, no extra augmentation.",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  return { update: function (tt) {} };
});

// ---------- Scene 3: head placement - the core design ----------
step("Each head reads the feature map where its concept lives", "UPerNet: head-to-level assignment (Figure 4)", function (g, t) {
  var rows = [
    { lvl: "P5 after PPM  (deepest)", head: "scene head", col: C.blue, why: "global avg-pool: high-level semantics, image-level label", y: 180 },
    { lvl: "P2-P5 fused  (all levels)", head: "object + part heads", col: C.teal, why: "semantics from deep + detail from shallow, concatenated", y: 244 },
    { lvl: "P2  (highest resolution)", head: "material head", col: C.red, why: "object context says 'cup', appearance says 'paper or plastic'", y: 308 },
    { lvl: "C2  (early block)", head: "texture head", col: C.orange, why: "gradients blocked from backbone; fine-tuned last, ~64x64", y: 372 }
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    TX(g, 350, r.y, r.lvl, { fill: C.ink, "font-size": 15, "text-anchor": "end", "font-weight": 600 });
    arrow(g, 366, r.y - 5, 428, r.y - 5, C.dim);
    TX(g, 444, r.y, r.head, { fill: r.col, "font-size": 16, "font-weight": 700 });
    TX(g, 444, r.y + 24, r.why, { fill: C.sub, "font-size": 13 });
  }
  TX(g, 480, 442, "Scene deep, material shallow, texture detached - this assignment is the whole design.",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  return { update: function (tt) {} };
});

// ---------- Scene 4: per-source gradient routing ----------
step("One data source sampled per iteration - only its paths update", "training on heterogeneous annotations (Section 3.1)", function (g, t) {
  var srcs = [
    { name: "ADE20K", n: "22,210 imgs", heads: [0], col: C.blue },
    { name: "Pascal-C / Pascal-Part", n: "10,103 imgs", heads: [0], col: C.teal },
    { name: "OpenSurfaces", n: "19,142 imgs", heads: [1], col: C.red },
    { name: "DTD", n: "5,640 imgs", heads: [2], col: C.orange }
  ];
  var heads = [
    { name: "scene + object + part", y: 176, col: C.teal },
    { name: "material", y: 262, col: C.red },
    { name: "texture (fine-tune)", y: 348, col: C.orange }
  ];
  var y0 = 150, ch = 62, sp = 76;
  var boxes = [], arrows = [];
  for (var i = 0; i < srcs.length; i++) {
    (function (j) {
      var y = y0 + j * sp;
      var grp = S("g", null, g);
      card(grp, 60, y, 300, ch, srcs[j].col, srcs[j].name, [srcs[j].n]);
      boxes.push(grp);
      for (var k = 0; k < srcs[j].heads.length; k++) {
        var hy = heads[srcs[j].heads[k]].y;
        var grpA = S("g", null, g);
        arrow(grpA, 372, y + ch / 2, 560, hy, srcs[j].col);
        grpA.setAttribute("opacity", 0);
        arrows.push({ el: grpA, src: j });
      }
    })(i);
  }
  for (var m = 0; m < heads.length; m++) {
    TX(g, 575, heads[m].y + 5, heads[m].name, { fill: heads[m].col, "font-size": 16, "font-weight": 700 });
  }
  var status = TX(g, 575, 180 + 60, "", { fill: C.sub, "font-size": 14 });
  TX(g, 480, 470, "Mixed batches shrink each task's effective batch - routing keeps gradients clean.",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  return {
    update: function (tt) {
      var idx = Math.floor(tt * 5) % 4;
      for (var j = 0; j < boxes.length; j++) {
        boxes[j].setAttribute("opacity", j === idx ? 1 : 0.35);
      }
      for (var a2 = 0; a2 < arrows.length; a2++) {
        arrows[a2].el.setAttribute("opacity", arrows[a2].src === idx ? 0.9 : 0);
      }
      status.textContent = "update: " + srcs[idx].name;
      status.setAttribute("y", heads[0].y + 56);
    }
  };
});

// ---------- Scene 5: headline ----------
step("PSPNet-level accuracy at 63% of the training time", "ADE20K val mean IoU, ResNet-50 (Table 2)", function (g, t) {
  var bars = [
    { label: "DilatedNet (Res-50)", val: 34.28, color: C.dim },
    { label: "FPN (/4)", val: 35.26, color: C.dim },
    { label: "FPN + PPM", val: 40.13, color: C.dim },
    { label: "FPN + PPM + Fusion", val: 41.22, color: C.teal },
    { label: "PSPNet (Res-50)", val: 41.68, color: C.dim }
  ];
  var x0 = 300, W = 440, y0 = 170, sp = 52, h = 18, SCALE = 45;
  var ups = [];
  for (var jj = 0; jj < bars.length; jj++) {
    (function (j) {
      var y = y0 + j * sp;
      TX(g, x0 - 14, y + 13, bars[j].label, { fill: C.sub, "font-size": 14, "text-anchor": "end" });
      var b = hbar(g, x0, y, W, h, bars[j].color, "", "");
      var vt = TX(g, 0, y + 13, "", { fill: bars[j].color, "font-size": 14, "font-weight": "bold" });
      vt.setAttribute("opacity", 0);
      ups.push(function (tt) {
        var f = clamp(tt * 1.6 - j * 0.06, 0, 1);
        b.set(f * bars[j].val / SCALE, f > 0.9);
        vt.textContent = bars[j].val.toFixed(2);
        vt.setAttribute("x", x0 + W * bars[j].val / SCALE * f + 8);
        vt.setAttribute("opacity", f > 0.9 ? 1 : 0);
      });
    })(jj);
  }
  TX(g, 480, y0 + bars.length * sp + 26, "One network, one pass on Broden+: scene 71.35 top-1,",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, y0 + bars.length * sp + 50, "object 23.36, part 28.75, material 54.19, texture 35.10 mIoU-class scores.",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Unified Perceptual Parsing for Scene Understanding", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Xiao et al., ECCV 2018 — one FPN+PPM pyramid, five heads, one per concept level; PSPNet-level accuracy at 63% of the training time.",
      { "font-size": 17, fill: C.sub });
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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