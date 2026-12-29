/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
  function arw(g, x1, y1, x2, y2, col, dash) {
    var ag = S("g", {opacity: 0}, g);
    arrow(ag, x1, y1, x2, y2, col, dash);
    return ag;
  }
  function fadeN(nodes, t) {
    var n = nodes.length, stag = n > 1 ? 0.62 / (n - 1) : 0;
    for (var i = 0; i < n; i++) { nodes[i].setAttribute("opacity", ease(clamp((t - i * stag) / 0.25, 0, 1))); }
  }

  // Scene 1: the plateau — GPU + models rise, dataset flat (Fig 1)
  step("The curious case of vision datasets", "2012-2016: GPU power and model size explode, the biggest dataset stays at ~1M images", function (svg) {
    var g = S("g", {}, svg);
    var ax = S("line", {x1: 90, y1: 330, x2: 480, y2: 330, stroke: C.line, "stroke-width": 1.5, opacity: 0}, g);
    var ay = S("line", {x1: 90, y1: 330, x2: 90, y2: 118, stroke: C.line, "stroke-width": 1.5, opacity: 0}, g);
    var yrs = [], xt = [110, 190, 270, 350, 430], yl = ["2012", "2013", "2014", "2015", "2016"];
    for (var i = 0; i < 5; i++) yrs.push(TX(g, xt[i], 352, yl[i], {fill: C.dim, "font-size": 12, "text-anchor": "middle", opacity: 0}));
    var gpu = S("polyline", {points: "110,305 190,272 270,235 350,195 440,150", fill: "none", stroke: C.orange, "stroke-width": 3, opacity: 0}, g);
    var mdl = S("polyline", {points: "110,315 190,290 270,245 350,185 440,125", fill: "none", stroke: C.violet, "stroke-width": 3, opacity: 0}, g);
    var dat = S("polyline", {points: "110,322 190,320 270,319 350,318 440,317", fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0}, g);
    var lg1 = TX(g, 455, 155, "GPU power", {fill: C.orange, "font-size": 13, opacity: 0});
    var lg2 = TX(g, 455, 128, "model size", {fill: C.violet, "font-size": 13, opacity: 0});
    var lg3 = TX(g, 452, 310, "dataset size", {fill: C.teal, "font-size": 13, opacity: 0});
    var flat = TX(g, 250, 300, "stuck at ~1.2M (ImageNet)", {fill: C.teal, "font-size": 13, opacity: 0});
    var t1 = TX(g, 560, 150, "AlexNet \u2192 Inception-ResNet-v2", {fill: C.ink, "font-size": 15, "font-weight": 700, opacity: 0});
    var t2 = TX(g, 560, 180, "Models grew 100x, GPUs 10x\u2026", {fill: C.sub, "font-size": 14, opacity: 0});
    var t3 = TX(g, 560, 203, "\u2026and yet the training data", {fill: C.sub, "font-size": 14, opacity: 0});
    var t4 = TX(g, 560, 226, "did not grow at all.", {fill: C.red, "font-size": 15, "font-weight": 700, opacity: 0});
    var t5 = TX(g, 560, 275, "What if we spent the same", {fill: C.sub, "font-size": 14, opacity: 0});
    var t6 = TX(g, 560, 298, "resources on DATA instead?", {fill: C.ink, "font-size": 15, "font-weight": 700, opacity: 0});
    return {update: function (t) { fadeN([ax, ay, gpu, mdl, dat, lg1, lg2, lg3, flat, t1, t2, t3, t4, t5, t6].concat(yrs), t); }};
  });

  // Scene 2: JFT-300M + training recipe
  step("JFT-300M: data at web scale", "300M images, 375M verified labels, 18,291 hierarchical classes, ~20% noise", function (svg) {
    var g = S("g", {}, svg);
    var bx = S("rect", {x: 60, y: 115, width: 330, height: 230, fill: C.slate, stroke: C.line, rx: 8, opacity: 0}, g);
    var bt = TX(g, 225, 148, "JFT-300M", {fill: C.ink, "font-size": 18, "font-weight": 800, "text-anchor": "middle", opacity: 0});
    var rows = ["300M images  |  375M labels", "1.26 labels per image", "18,291 categories, 12-level hierarchy", "long tail: 2M flowers vs 131 conductors", "~20% noisy web labels"];
    var rws = [];
    for (var i = 0; i < rows.length; i++) rws.push(TX(g, 85, 188 + i * 31, rows[i], {fill: C.sub, "font-size": 14, opacity: 0}));
    var p1 = S("rect", {x: 470, y: 125, width: 170, height: 60, fill: C.slate, stroke: C.line, rx: 6, opacity: 0}, g);
    var p1t = TX(g, 555, 153, "ResNet-101", {fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0});
    var p1s = TX(g, 555, 173, "backbone", {fill: C.dim, "font-size": 12, "text-anchor": "middle", opacity: 0});
    var p2 = S("rect", {x: 690, y: 125, width: 170, height: 60, fill: C.slate, stroke: C.teal, rx: 6, opacity: 0}, g);
    var p2t = TX(g, 775, 153, "FC: 18,291 out", {fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0});
    var p2s = TX(g, 775, 173, "36M params, split x50", {fill: C.dim, "font-size": 12, "text-anchor": "middle", opacity: 0});
    var a1 = arw(g, 640, 155, 686, 155, C.sub);
    var l1 = TX(g, 470, 230, "loss = per-label logistic (no softmax)", {fill: C.teal, "font-size": 14, "font-weight": 700, opacity: 0});
    var l2 = TX(g, 470, 255, "each category = independent binary call", {fill: C.sub, "font-size": 13, opacity: 0});
    var l3 = TX(g, 470, 278, "hierarchy fills in missing labels", {fill: C.sub, "font-size": 13, opacity: 0});
    var h1 = TX(g, 470, 322, "50 K80 GPUs, 17 param servers", {fill: C.ink, "font-size": 14, opacity: 0});
    var h2 = TX(g, 470, 345, "Downpour SGD, lr 1e-3, batch 32", {fill: C.sub, "font-size": 13, opacity: 0});
    var h3 = TX(g, 60, 400, "36M iterations \u2248 4 epochs \u2248 2 months — features from web-scale data, not 1.2M curated images", {fill: C.ink, "font-size": 15, "font-weight": 700, opacity: 0});
    return {update: function (t) { fadeN([bx, bt].concat(rws).concat([p1, p1t, p1s, p2, p2t, p2s, a1, l1, l2, l3, h1, h2, h3]), t); }};
  });

  // Scene 3: FastEval14k crossover (Fig 3)
  step("Scale costs a slow start", "FastEval14k (mAP@100): ImageNet init leads for ~15M steps, then from-scratch JFT wins", function (svg) {
    var g = S("g", {}, svg);
    var ax = S("line", {x1: 90, y1: 330, x2: 500, y2: 330, stroke: C.line, "stroke-width": 1.5, opacity: 0}, g);
    var ay = S("line", {x1: 90, y1: 330, x2: 90, y2: 118, stroke: C.line, "stroke-width": 1.5, opacity: 0}, g);
    var xt = [90, 200, 310, 420, 500], xl = ["0", "9M", "18M", "27M", "36M"];
    var xs = [];
    for (var i = 0; i < 5; i++) xs.push(TX(g, xt[i], 352, xl[i], {fill: C.dim, "font-size": 12, "text-anchor": "middle", opacity: 0}));
    var yl = TX(g, 40, 200, "mAP@100", {fill: C.dim, "font-size": 12, opacity: 0});
    var ini = S("polyline", {points: "90,300 150,245 210,210 270,193 330,185 400,180 490,177", fill: "none", stroke: C.orange, "stroke-width": 3, opacity: 0}, g);
    var fs = S("polyline", {points: "90,322 150,292 210,258 270,222 330,192 400,168 490,152", fill: "none", stroke: C.blue, "stroke-width": 3, opacity: 0}, g);
    var mk = S("circle", {cx: 345, cy: 188, r: 6, fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0}, g);
    var mkt = TX(g, 322, 148, "crossover \u2248 15M steps", {fill: C.red, "font-size": 13, "font-weight": 700, opacity: 0});
    var lg1 = TX(g, 560, 160, "ImageNet init", {fill: C.orange, "font-size": 14, "font-weight": 700, opacity: 0});
    var lg1b = TX(g, 560, 182, "better early\u2026", {fill: C.sub, "font-size": 13, opacity: 0});
    var lg2 = TX(g, 560, 225, "from scratch on JFT", {fill: C.blue, "font-size": 14, "font-weight": 700, opacity: 0});
    var lg2b = TX(g, 560, 247, "\u2026then catches up and wins", {fill: C.sub, "font-size": 13, opacity: 0});
    var note = TX(g, 560, 295, "Big data pays off —", {fill: C.ink, "font-size": 14, opacity: 0});
    var note2 = TX(g, 560, 318, "just not immediately.", {fill: C.ink, "font-size": 14, opacity: 0});
    return {update: function (t) { fadeN([ax, ay, ini, fs, mk, mkt, lg1, lg1b, lg2, lg2b, note, note2].concat(xs).concat([yl]), t); }};
  });

  // Scene 4: one checkpoint, four tasks
  step("One checkpoint, four tasks", "Only the backbone init changes — architecture, schedules and hyperparameters stay fixed", function (svg) {
    var g = S("g", {}, svg);
    var ck = S("rect", {x: 300, y: 118, width: 300, height: 66, fill: C.slate, stroke: C.teal, rx: 8, opacity: 0}, g);
    var ckt = TX(g, 450, 146, "ResNet-101 backbone", {fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0});
    var cks = TX(g, 450, 168, "pretrained on JFT-300M, 36M iters", {fill: C.sub, "font-size": 12, "text-anchor": "middle", opacity: 0});
    var tasks = [
      {x: 105, t: "Classification", d: "ImageNet fine-tune", v: "79.2 top-1", s: "vs 77.5 random"},
      {x: 325, t: "Detection", d: "Faster R-CNN, COCO", v: "37.4 AP", s: "vs 34.3 ImageNet init"},
      {x: 545, t: "Segmentation", d: "DeepLab-ASPP-L, VOC", v: "76.5 mIOU", s: "vs 73.6 ImageNet init"},
      {x: 760, t: "Pose", d: "G-RMI, COCO", v: "64.8 AP", s: "vs 62.4 ImageNet init"}
    ];
    var groups = [], arrows = [];
    for (var i = 0; i < 4; i++) {
      var tk = tasks[i];
      var box = S("rect", {x: tk.x - 90, y: 268, width: 180, height: 112, fill: C.slate, stroke: C.line, rx: 8, opacity: 0}, g);
      var tt = TX(g, tk.x, 296, tk.t, {fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0});
      var dd = TX(g, tk.x, 318, tk.d, {fill: C.dim, "font-size": 12, "text-anchor": "middle", opacity: 0});
      var vv = TX(g, tk.x, 348, tk.v, {fill: C.teal, "font-size": 18, "font-weight": 800, "text-anchor": "middle", opacity: 0});
      var ss = TX(g, tk.x, 370, tk.s, {fill: C.sub, "font-size": 11, "text-anchor": "middle", opacity: 0});
      groups.push(box, tt, dd, vv, ss);
      arrows.push(arw(g, 450 + (tk.x - 450) * 0.12, 188, tk.x, 264, C.sub));
    }
    var note = TX(g, 450, 412, "Same task hyperparameters for every init — the gap is pure pretraining data", {fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0});
    return {update: function (t) { fadeN([ck, ckt, cks].concat(arrows).concat(groups).concat([note]), t); }};
  });

  // Scene 5: log-linear scaling (Fig 4)
  step("Log-linear to 300M", "Every 10x of pretraining data buys a constant AP gain — no plateau in sight", function (svg) {
    var g = S("g", {}, svg);
    var ax = S("line", {x1: 90, y1: 330, x2: 520, y2: 330, stroke: C.line, "stroke-width": 1.5, opacity: 0}, g);
    var ay = S("line", {x1: 90, y1: 330, x2: 90, y2: 118, stroke: C.line, "stroke-width": 1.5, opacity: 0}, g);
    var xt = [90, 198, 305, 413, 520], xl = ["1M", "10M", "30M", "100M", "300M"];
    var xs = [];
    for (var i = 0; i < 5; i++) xs.push(TX(g, xt[i], 352, xl[i], {fill: C.dim, "font-size": 12, "text-anchor": "middle", opacity: 0}));
    var xtl = TX(g, 305, 378, "pretraining images (log scale)", {fill: C.dim, "font-size": 12, "text-anchor": "middle", opacity: 0});
    var ytl = TX(g, 30, 200, "AP", {fill: C.dim, "font-size": 12, opacity: 0});
    var coco = S("polyline", {points: "90,300 198,262 305,230 413,196 520,160", fill: "none", stroke: C.violet, "stroke-width": 3, opacity: 0}, g);
    var voc = S("polyline", {points: "90,275 198,240 305,212 413,182 520,150", fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0}, g);
    var lg1 = TX(g, 430, 145, "COCO", {fill: C.violet, "font-size": 13, "font-weight": 700, opacity: 0});
    var lg2 = TX(g, 430, 172, "VOC", {fill: C.teal, "font-size": 13, "font-weight": 700, opacity: 0});
    var t1 = TX(g, 580, 160, "Straight lines on log-x:", {fill: C.ink, "font-size": 15, "font-weight": 700, opacity: 0});
    var t2 = TX(g, 580, 190, "AP \u2248 a\u00B7log\u2081\u2080(N) + b", {fill: C.teal, "font-size": 16, "font-weight": 700, opacity: 0});
    var t3 = TX(g, 580, 230, "Same trend for segmentation", {fill: C.sub, "font-size": 13, opacity: 0});
    var t4 = TX(g, 580, 253, "(Fig. 6 right) — and fine-tuning", {fill: C.sub, "font-size": 13, opacity: 0});
    var t5 = TX(g, 580, 276, "helps at every scale.", {fill: C.sub, "font-size": 13, opacity: 0});
    return {update: function (t) { fadeN([ax, ay, coco, voc, lg1, lg2, t1, t2, t3, t4, t5].concat(xs).concat([xtl, ytl]), t); }};
  });

  // Scene 6: headline result
  step("Data beats design", "JFT init lifts every task at once — the bottleneck was data, not architecture", function (svg) {
    var g = S("g", {}, svg);
    var cards = [
      {t: "COCO detection", a: "34.3 \u2192 37.4", d: "+3.1 mAP@[.5,.95]", col: C.teal},
      {t: "ImageNet cls", a: "77.5 \u2192 79.2", d: "+1.7 top-1", col: C.orange},
      {t: "VOC 2007 det", a: "76.3 \u2192 81.4", d: "+5.1 mean AP", col: C.blue},
      {t: "VOC 2012 seg", a: "73.6 \u2192 76.5", d: "+2.9 mIOU", col: C.violet}
    ];
    var groups = [];
    for (var i = 0; i < 4; i++) {
      var cd = cards[i], cx = 60 + i * 210;
      var box = S("rect", {x: cx, y: 90, width: 190, height: 130, fill: C.slate, stroke: cd.col, rx: 8, "stroke-width": 2, opacity: 0}, g);
      var tt = TX(g, cx + 95, 120, cd.t, {fill: C.sub, "font-size": 13, "text-anchor": "middle", opacity: 0});
      var aa = TX(g, cx + 95, 158, cd.a, {fill: C.ink, "font-size": 21, "font-weight": 800, "text-anchor": "middle", opacity: 0});
      var dd = TX(g, cx + 95, 192, cd.d, {fill: cd.col, "font-size": 14, "font-weight": 700, "text-anchor": "middle", opacity: 0});
      groups.push(box, tt, aa, dd);
    }
    var l1 = TX(g, 450, 285, "More JFT epochs keep helping (35.0 \u2192 36.8 AP)", {fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0});
    var l2 = TX(g, 450, 310, "18K classes beat 1K on identical images (31.9 vs 31.2 AP)", {fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0});
    var big = TX(g, 450, 375, "The unreasonable effectiveness of DATA", {fill: C.teal, "font-size": 24, "font-weight": 800, "text-anchor": "middle", opacity: 0});
    var big2 = TX(g, 450, 405, "Sun et al., ICCV 2017 — JFT-300M, arXiv 1707.02968", {fill: C.dim, "font-size": 13, "text-anchor": "middle", opacity: 0});
    return {update: function (t) { fadeN(groups.concat([l1, l2, big, big2]), t); }};
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Revisiting Unreasonable Effectiveness of Data in Deep Learning Era", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sun et al. (ICCV 2017): pretrain on JFT-300M, then fine-tune - data scale beats architecture on 4 vision tasks", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
