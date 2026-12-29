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
  /* ---------- Scene 1: the 2018 complexity problem ---------- */
  step("By 2018, pose leaders stacked hourglasses and multi-stage refinement - each detail worth little.",
    "ECCV 2018 | Sec. 1: 'How good can a simple method be?'",
    function (g) {
      var g0 = S("g", null, g), g1 = S("g", null, g), g2 = S("g", null, g);
      TX(g0, 60, 120, "Hourglass: recursive stacks", { "font-size": 15, "font-weight": 700, fill: C.ink });
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 60 + i * 14, y: 135 + i * 42, width: 150, height: 36, rx: 6, fill: C.slate, stroke: C.line }, g0);
        TX(g0, 135 + i * 14, 158 + i * 42, "hourglass stage " + (i + 1), { "text-anchor": "middle", "font-size": 12, fill: C.sub });
      }
      TX(g0, 60, 330, "66.9 AP (8-stack, 256x192)", { fill: C.dim, "font-size": 13 });
      TX(g1, 330, 120, "CPN [6]: multi-stage refinement", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var st = ["ResNet", "feat. fusion", "stage 2", "stage 3", "+OHKM loss"];
      for (var j = 0; j < st.length; j++) {
        S("rect", { x: 330, y: 135 + j * 40, width: 170, height: 32, rx: 6, fill: j === 4 ? C.line : C.slate, stroke: j === 4 ? C.orange : C.line }, g1);
        TX(g1, 415, 156 + j * 40, st[j], { "text-anchor": "middle", "font-size": 12, fill: C.ink });
      }
      TX(g1, 330, 350, "71.6 AP best (with OHKM, 384x288)", { fill: C.dim, "font-size": 13 });
      S("rect", { x: 600, y: 135, width: 300, height: 180, rx: 10, fill: "none", stroke: C.teal, "stroke-dasharray": "7 6" }, g2);
      TX(g2, 750, 185, "?", { "text-anchor": "middle", "font-size": 54, fill: C.teal, "font-weight": 800 });
      TX(g2, 750, 230, "What if a plain ResNet", { "text-anchor": "middle", "font-size": 15, fill: C.ink });
      TX(g2, 750, 252, "+ 3 deconv layers", { "text-anchor": "middle", "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g2, 750, 274, "was just as good?", { "text-anchor": "middle", "font-size": 15, fill: C.ink });
      TX(g2, 600, 350, "73.7 AP test-dev - it was (Table 4)", { fill: C.teal, "font-size": 13, "font-weight": 700 });
      TX(g, 480, 430, "complexity bought tiny accuracy gaps", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return { update: function (t) { fade([g0], clamp(t * 2, 0, 1)); fade([g1], clamp((t - 0.25) * 2, 0, 1)); fade([g2], clamp((t - 0.55) * 2.2, 0, 1)); } };
    });

  /* ---------- Scene 2: the three-layer deconv head ---------- */
  step("The head: ResNet-C5 features, three stride-2 deconv layers, Gaussian targets, plain MSE.",
    "Sec. 2 | 256 filters, 4x4 kernel, BN+ReLU per layer; heatmaps 64x48",
    function (g) {
      var g0 = S("g", null, g), g1 = S("g", null, g), g2 = S("g", null, g);
      S("rect", { x: 40, y: 140, width: 120, height: 120, rx: 8, fill: C.slate }, g0);
      TX(g0, 100, 190, "ResNet", { "text-anchor": "middle", "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g0, 100, 212, "C5 stage", { "text-anchor": "middle", "font-size": 12, fill: C.sub });
      arrow(g0, 165, 200, 200, 200, C.dim);
      var sizes = [96, 72, 52];
      for (var i = 0; i < 3; i++) {
        var x = 205 + i * 120, s = sizes[i];
        S("rect", { x: x + (96 - s) / 2, y: 200 - s / 2, width: s, height: s, rx: 5, fill: C.teal, opacity: 0.25, stroke: C.teal }, g0);
        TX(g0, x + 48, 205, "DeConv", { "text-anchor": "middle", "font-size": 12, fill: C.ink, "font-weight": 700 });
        if (i < 2) arrow(g0, x + 100, 200, x + 116, 200, C.dim);
      }
      TX(g0, 385, 282, "each layer: 256 filters | 4x4 kernel | stride 2 | BN + ReLU", { "text-anchor": "middle", "font-size": 12, fill: C.sub });
      arrow(g0, 560, 200, 595, 200, C.dim);
      TX(g0, 578, 186, "1x1", { "text-anchor": "middle", "font-size": 10, fill: C.sub });
      S("rect", { x: 600, y: 140, width: 150, height: 120, rx: 8, fill: C.line, stroke: C.teal }, g0);
      TX(g0, 675, 165, "k heatmaps", { "text-anchor": "middle", "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g0, 675, 184, "64 x 48", { "text-anchor": "middle", "font-size": 11, fill: C.sub });
      var joints = [[640, 215], [675, 205], [710, 220], [660, 235], [700, 240]];
      for (var j = 0; j < joints.length; j++) {
        S("circle", { cx: joints[j][0], cy: joints[j][1], r: 9, fill: C.teal, opacity: 0.35 }, g0);
        S("circle", { cx: joints[j][0], cy: joints[j][1], r: 3, fill: C.teal }, g0);
      }
      TX(g1, 40, 300, "Target: 2D Gaussian on each joint | Loss: MSE - no OHKM, no structured loss.", { fill: C.sub });
      TX(g1, 40, 328, "Ablation (Table 2): resolution dominates; 3 layers beat 2 (70.4 vs 67.9).", { fill: C.sub });
      S("rect", { x: 40, y: 350, width: 710, height: 40, rx: 8, fill: C.line }, g2);
      TX(g2, 395, 376, "loss = sum over k of ||H - Gaussian||^2   (MSE, Eq. Sec. 2)", { "text-anchor": "middle", fill: C.teal, "font-weight": 700, "font-size": 15 });
      TX(g, 480, 430, "one fixed-depth head replaces the hourglass", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return { update: function (t) { fade([g0], clamp(t * 1.8, 0, 1)); fade([g1], clamp((t - 0.35) * 2, 0, 1)); fade([g2], clamp((t - 0.65) * 2.5, 0, 1)); } };
    });

  /* ---------- Scene 3: the ablation ladder ---------- */
  step("Table 2 says it: input resolution and backbone depth do the work, kernel tricks barely.",
    "COCO val2017 AP | bars grow to scale (AP-55)/20 x 220",
    function (g) {
      var bars = [];
      function mkbar(g, x, ap, label, col, vstr) {
        var h = (ap - 55) / 20 * 220;
        var r = S("rect", { x: x, y: 380, width: 64, height: 0, rx: 4, fill: col }, g);
        var v = TX(g, x + 32, 372, vstr || String(ap), { "text-anchor": "middle", "font-size": 14, fill: C.ink, "font-weight": 700 });
        TX(g, x + 32, 402, label, { "text-anchor": "middle", "font-size": 11, fill: C.sub });
        bars.push({ r: r, v: v, h: h, x: x });
      }
      var gA = S("g", null, g);
      TX(gA, 60, 110, "Input resolution (R50)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      mkbar(gA, 70, 60.6, "128x96", C.slate);
      mkbar(gA, 170, 70.4, "256x192", C.blue);
      mkbar(gA, 270, 72.2, "384x288", C.teal);
      S("line", { x1: 50, y1: 380, x2: 360, y2: 380, stroke: C.line, "stroke-width": 2 }, gA);
      var gB = S("g", null, g);
      TX(gB, 440, 110, "Backbone (256x192)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      mkbar(gB, 450, 70.4, "R50", C.blue);
      mkbar(gB, 550, 71.4, "R101", C.blue);
      mkbar(gB, 650, 72, "R152", C.teal, "72.0");
      S("line", { x1: 430, y1: 380, x2: 740, y2: 380, stroke: C.line, "stroke-width": 2 }, gB);
      var gC = S("g", null, g);
      TX(gC, 920, 150, "3 layers: 70.4", { "text-anchor": "end", fill: C.sub, "font-size": 12 });
      TX(gC, 920, 172, "2 layers: 67.9", { "text-anchor": "end", fill: C.sub, "font-size": 12 });
      TX(gC, 920, 200, "4x4 kernel: 70.4", { "text-anchor": "end", fill: C.sub, "font-size": 12 });
      TX(gC, 920, 222, "2x2 kernel: 70.1", { "text-anchor": "end", fill: C.sub, "font-size": 12 });
      TX(g, 480, 430, "simple pieces + resolution + depth = SOTA head", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.4, 0, 1));
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            b.r.setAttribute("height", String(b.h * e));
            b.r.setAttribute("y", String(380 - b.h * e));
            b.v.setAttribute("y", String(372 - b.h * e));
            b.v.setAttribute("opacity", String(clamp((t - 0.5) * 2.5, 0, 1)));
          }
          fade([gA], clamp(t * 2, 0, 1));
          fade([gB], clamp((t - 0.15) * 2, 0, 1));
          fade([gC], clamp((t - 0.6) * 2, 0, 1));
        }
      };
    });

  /* ---------- Scene 4: flow-based tracking loop ---------- */
  step("Tracking: propagate last poses with flow, merge boxes by NMS, match ids on flow similarity.",
    "Sec. 3.2 | FlowNet2S + queue Q; Eq. (1) single-frame, SFlow multi-frame",
    function (g) {
      function stick(g, x, y, col) {
        S("circle", { cx: x, cy: y - 26, r: 5, fill: "none", stroke: col, "stroke-width": 2 }, g);
        S("line", { x1: x, y1: y - 21, x2: x, y2: y - 2, stroke: col, "stroke-width": 2 }, g);
        S("line", { x1: x - 9, y1: y - 14, x2: x + 9, y2: y - 14, stroke: col, "stroke-width": 2 }, g);
        S("line", { x1: x, y1: y - 2, x2: x - 7, y2: y + 12, stroke: col, "stroke-width": 2 }, g);
        S("line", { x1: x, y1: y - 2, x2: x + 7, y2: y + 12, stroke: col, "stroke-width": 2 }, g);
      }
      var g0 = S("g", null, g), g1 = S("g", null, g), g2 = S("g", null, g);
      S("rect", { x: 40, y: 130, width: 190, height: 140, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g0);
      TX(g0, 135, 152, "Frame t-1", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      stick(g0, 105, 215, C.blue);
      stick(g0, 170, 220, C.violet);
      TX(g0, 135, 258, "prev poses + queue Q", { "text-anchor": "middle", "font-size": 11, fill: C.dim });
      arrow(g0, 235, 200, 295, 200, C.orange);
      TX(g0, 265, 188, "flow", { "text-anchor": "middle", "font-size": 11, fill: C.orange });
      S("rect", { x: 300, y: 172, width: 130, height: 56, rx: 8, fill: C.line, stroke: C.orange }, g0);
      TX(g0, 365, 196, "FlowNet2S", { "text-anchor": "middle", "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g0, 365, 214, "(dx, dy) per pixel", { "text-anchor": "middle", "font-size": 10, fill: C.sub });
      arrow(g0, 435, 200, 495, 200, C.dim);
      S("rect", { x: 500, y: 130, width: 190, height: 140, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g0);
      TX(g0, 595, 152, "Frame t", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      S("rect", { x: 528, y: 178, width: 62, height: 72, rx: 4, fill: "none", stroke: C.orange, "stroke-dasharray": "5 4" }, g1);
      S("rect", { x: 536, y: 186, width: 62, height: 72, rx: 4, fill: "none", stroke: C.teal }, g1);
      stick(g1, 560, 225, C.blue);
      S("rect", { x: 612, y: 186, width: 62, height: 72, rx: 4, fill: "none", stroke: C.teal }, g1);
      stick(g1, 643, 228, C.violet);
      TX(g1, 595, 282, "detector boxes (dashed) + propagated (solid)", { "text-anchor": "middle", "font-size": 10, fill: C.dim });
      TX(g2, 40, 320, "NMS unifies both box sets, then:", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g2, 40, 348, "S = OKS(propagated, detected)   |   SFlow averages OKS over queue Q", { fill: C.sub, "font-size": 13 });
      TX(g2, 40, 374, "Greedy bipartite matching -> ids; drop tracks below 0.5 / 0.4", { fill: C.sub, "font-size": 13 });
      TX(g, 480, 430, "motion history beats box overlap for stable ids", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return { update: function (t) { fade([g0], clamp(t * 1.8, 0, 1)); fade([g1], clamp((t - 0.3) * 2, 0, 1)); fade([g2], clamp((t - 0.55) * 2.2, 0, 1)); } };
    });

  /* ---------- Scene 5: headline results ---------- */
  step("Headline: one simple model tops COCO test-dev and wins PoseTrack by a wide margin.",
    "Tables 4 and 8 | single ResNet-152, 384x288, no extra data, no ensembling",
    function (g) {
      var bars = [];
      function mkbar(g, x, ap, label, col, w, vstr) {
        var h = (ap - 60) / 15 * 230;
        var r = S("rect", { x: x, y: 390, width: w, height: 0, rx: 4, fill: col }, g);
        var v = TX(g, x + w / 2, 382, vstr || String(ap), { "text-anchor": "middle", "font-size": 15, fill: C.ink, "font-weight": 800 });
        TX(g, x + w / 2, 412, label, { "text-anchor": "middle", "font-size": 11, fill: C.sub });
        bars.push({ r: r, v: v, h: h });
      }
      var g0 = S("g", null, g);
      TX(g0, 60, 110, "COCO test-dev AP", { "font-size": 15, "font-weight": 700, fill: C.ink });
      mkbar(g0, 80, 72.1, "CPN", C.slate, 80);
      mkbar(g0, 200, 73.0, "CPN+ (ens.)", C.blue, 80, "73.0");
      mkbar(g0, 320, 73.7, "Ours", C.teal, 80);
      S("line", { x1: 60, y1: 390, x2: 430, y2: 390, stroke: C.line, "stroke-width": 2 }, g0);
      TX(g0, 60, 140, "+1.6 over best single model", { fill: C.dim, "font-size": 12 });
      TX(g0, 60, 160, "+0.7 over submitted ensemble", { fill: C.dim, "font-size": 12 });
      var g1 = S("g", null, g);
      S("rect", { x: 560, y: 130, width: 340, height: 88, rx: 10, fill: C.line, stroke: C.teal }, g1);
      TX(g1, 590, 172, "74.6", { "font-size": 34, "font-weight": 800, fill: C.teal });
      TX(g1, 700, 160, "mAP - PoseTrack Task 2", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g1, 700, 182, "leaderboard, train+val*", { "font-size": 11, fill: C.sub });
      S("rect", { x: 560, y: 234, width: 340, height: 88, rx: 10, fill: C.line, stroke: C.teal }, g1);
      TX(g1, 590, 276, "57.8", { "font-size": 34, "font-weight": 800, fill: C.teal });
      TX(g1, 700, 264, "MOTA - PoseTrack Task 3", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g1, 700, 286, "runner-up: 63.2 mAP / 51.8 MOTA", { "font-size": 11, fill: C.sub });
      var g2 = S("g", null, g);
      TX(g2, 560, 356, "val2017: 72.2 AP vs CPN+OHKM 71.6", { fill: C.sub, "font-size": 13 });
      TX(g2, 560, 380, "PoseTrack val: 76.7 mAP / 65.4 MOTA", { fill: C.sub, "font-size": 13 });
      TX(g, 480, 430, "the simple baseline became the field's default", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.4, 0, 1));
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            b.r.setAttribute("height", String(b.h * e));
            b.r.setAttribute("y", String(390 - b.h * e));
            b.v.setAttribute("y", String(382 - b.h * e));
            b.v.setAttribute("opacity", String(clamp((t - 0.5) * 2.5, 0, 1)));
          }
          fade([g0], clamp(t * 1.8, 0, 1));
          fade([g1], clamp((t - 0.35) * 2, 0, 1));
          fade([g2], clamp((t - 0.65) * 2.5, 0, 1));
        }
      };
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
    TX(svg, 40, 54, "Simple Baselines for Human Pose Estimation and Tracking", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Xiao, Wu, Wei | ECCV 2018 | arXiv 1804.06208", { "font-size": 16, fill: C.sub });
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
