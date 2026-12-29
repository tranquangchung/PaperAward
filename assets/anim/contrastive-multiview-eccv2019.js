/* OpenResearcher: A Fully Open Pipeline for Long-Horizon Deep Research Trajectory Synthesis (Li et al., EMNLP 2026) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/openresearcher-emnlp2026.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

  /* ---------- Scene 1: many views of one thing ---------- */
  step(
    "A photo is not one signal - it is many aligned views of the same scene.",
    "Contrastive Multiview Coding (Tian, Krishnan, Isola; ECCV 2019)",
    function (g) {
      panel(g, 40, 100, 440, 350, "One scene, four views");
      S("rect", { x: 190, y: 150, width: 160, height: 80, rx: 8, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 270, 196, "one scene", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var chips = [
        [110, 300, "L (brightness)", C.orange], [290, 300, "ab (color)", C.purple],
        [110, 380, "depth", C.blue], [290, 380, "optical flow", C.teal]
      ];
      for (var i = 0; i < chips.length; i++) {
        var cx = chips[i][0], cy = chips[i][1];
        S("rect", { x: cx, y: cy, width: 140, height: 46, rx: 9, fill: C.panel, stroke: chips[i][3], "stroke-width": 2 }, g);
        TX(g, cx + 70, cy + 28, chips[i][2], { "font-size": 14, "font-weight": 700, fill: chips[i][3], "text-anchor": "middle" });
        arrow(g, 270, 232, cx + 70, cy - 4, C.dim);
      }
      panel(g, 520, 100, 400, 370, "Aligned = the only requirement");
      bullets(g, 540, 160, [
        "L & ab: SplitBrain color split",
        "of a single photo",
        "depth + normals: same 3D scene",
        "frames + flow: one video",
        "any channels of one content"
      ], C.sub, 15, 26);
      TX(g, 540, 330, "No labels needed - alignment is free.", { "font-size": 15, fill: C.teal });
      TX(g, 540, 366, "Each view gets its own encoder,", { "font-size": 15, fill: C.sub });
      TX(g, 540, 392, "and matching teaches the encoders.", { "font-size": 15, fill: C.sub });
      TX(g, 40, 478, "Views can differ in format completely - what they share is content.", { "font-size": 16, fill: C.sub });
    });

  /* ---------- Scene 2: predictive vs contrastive ---------- */
  step(
    "Two ways to use views: reconstruct the pixels, or align the embeddings.",
    "Figure 2 - loss measured in output space vs representation space",
    function (g) {
      panel(g, 40, 100, 880, 165, "Predictive learning", C.orange);
      var yA = 175;
      S("rect", { x: 80, y: yA, width: 90, height: 46, rx: 9, fill: C.panel, stroke: C.line }, g);
      TX(g, 125, yA + 28, "view v1", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      arrow(g, 175, yA + 23, 235, yA + 23);
      S("rect", { x: 240, y: yA, width: 130, height: 46, rx: 9, fill: C.panel, stroke: C.orange }, g);
      TX(g, 305, yA + 28, "encoder", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      arrow(g, 375, yA + 23, 435, yA + 23);
      S("rect", { x: 440, y: yA, width: 150, height: 46, rx: 9, fill: C.panel, stroke: C.line }, g);
      TX(g, 515, yA + 28, "predict v2 (pixels)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 595, yA + 23, 655, yA + 23);
      S("rect", { x: 660, y: yA - 6, width: 130, height: 58, rx: 9, fill: "none", stroke: C.red, "stroke-dasharray": "5 4" }, g);
      TX(g, 725, yA + 18, "L1 / L2 loss", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(g, 725, yA + 38, "in pixel space", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      panel(g, 40, 288, 880, 158, "Contrastive learning", C.teal);
      var yB = 348;
      S("rect", { x: 80, y: yB, width: 90, height: 46, rx: 9, fill: C.panel, stroke: C.line }, g);
      TX(g, 125, yB + 28, "view v1", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      arrow(g, 175, yB + 23, 235, yB + 23);
      S("rect", { x: 240, y: yB, width: 130, height: 46, rx: 9, fill: C.panel, stroke: C.teal }, g);
      TX(g, 240 + 65, yB + 28, "encoder f1", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      arrow(g, 375, yB + 23, 435, yB + 23);
      S("rect", { x: 440, y: yB, width: 110, height: 46, rx: 9, fill: C.panel, stroke: C.line }, g);
      TX(g, 495, yB + 28, "z1", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      arrow(g, 555, yB + 23, 615, yB + 23);
      S("rect", { x: 620, y: yB - 6, width: 180, height: 58, rx: 9, fill: "none", stroke: C.teal, "stroke-dasharray": "5 4" }, g);
      TX(g, 710, yB + 18, "cos(z1, z2)", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 710, yB + 38, "in embedding space", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 125, yB + 80, "v2 -> f2 -> z2 joins the same comparison", { "font-size": 13, fill: C.dim });
      TX(g, 40, 478, "Pixel losses treat dimensions independently; contrastive scoring compares whole representations.", { "font-size": 16, fill: C.sub });
    });

  /* ---------- Scene 3: 1 vs k softmax ---------- */
  step(
    "The loss is a classification game: find the true partner among k impostors.",
    "Critic = exp(cos / tau); optimal critic is the pointwise MI density ratio",
    function (g) {
      panel(g, 40, 100, 520, 330, "One positive vs k negatives");
      S("rect", { x: 80, y: 240, width: 100, height: 52, rx: 9, fill: C.panel, stroke: C.ink }, g);
      TX(g, 130, 262, "z1", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 130, 282, "f(v1)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 185, 252, 390, 175, C.teal);
      TX(g, 250, 195, "match", { "font-size": 13, "font-weight": 700, fill: C.teal });
      S("rect", { x: 395, y: 148, width: 110, height: 46, rx: 9, fill: C.panel, stroke: C.teal }, g);
      TX(g, 450, 176, "z2 (positive)", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var negs = [235, 295, 355];
      for (var i = 0; i < negs.length; i++) {
        arrow(g, 185, 272, 390, negs[i] + 18, C.dim);
        S("rect", { x: 395, y: negs[i], width: 110, height: 36, rx: 8, fill: C.panel, stroke: C.line }, g);
        TX(g, 450, negs[i] + 23, i === 2 ? "... x k" : "negative " + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 80, 420, "L = -log  exp(s+) / sum_j exp(sj)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      panel(g, 600, 100, 320, 330, "What makes it work");
      bullets(g, 620, 160, [
        "tau = 0.07 sharpens scores",
        "loss symmetrized: both anchors",
        "memory bank: 16,384 stale",
        "negatives, momentum 0.5",
        "optimal critic = PMI of pair",
        "bound: I >= log(k) - L"
      ], C.sub, 15, 30);
      TX(g, 620, 372, "More negatives raise the", { "font-size": 14, fill: C.teal });
      TX(g, 620, 394, "ceiling of the bound.", { "font-size": 14, fill: C.teal });
      TX(g, 40, 468, "Fig. 5 reality check: measured MI only loosely tracks accuracy - the bound motivates, it does not guarantee.", { "font-size": 15, fill: C.sub });
    });  /* ---------- Scene 4: core-view vs full-graph ---------- */
  step(
    "Scale beyond two views: anchor on one, or connect every pair.",
    "Figure 3 - same loss, different information weighting",
    function (g) {
      panel(g, 40, 100, 430, 330, "Core-view: 3 objectives");
      var core = { x1: 130, y1: 260, xs: [330, 330, 330], ys: [180, 255, 330] };
      arrow(g, core.x1 + 26, core.y1, core.xs[0] - 26, core.ys[0] + 14, C.teal);
      arrow(g, core.x1 + 26, core.y1, core.xs[1] - 26, core.ys[1] + 14, C.teal);
      arrow(g, core.x1 + 26, core.y1, core.xs[2] - 26, core.ys[2] + 14, C.teal);
      S("circle", { cx: core.x1, cy: core.y1, r: 26, fill: C.panel, stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, core.x1, core.y1 + 5, "V1", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      for (var i = 0; i < 3; i++) {
        S("circle", { cx: core.xs[i], cy: core.ys[i], r: 24, fill: C.panel, stroke: C.line }, g);
        TX(g, core.xs[i], core.ys[i] + 5, "V" + (i + 2), { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, core.xs[0] + 36, core.ys[0] + 5, "core", { "font-size": 12, fill: C.dim });
      bullets(g, 60, 388, [
        "optimizes the deployed view, cheaply",
        "information that skips V1 gets weight 0"
      ], C.sub, 13, 22);
      panel(g, 500, 100, 420, 330, "Full-graph: 6 objectives");
      var fg = [[600, 185], [820, 185], [600, 335], [820, 335]];
      var pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
      for (var p = 0; p < pairs.length; p++) {
        var a = fg[pairs[p][0]], b = fg[pairs[p][1]];
        arrow(g, a[0], a[1], b[0], b[1], p === 5 ? C.dim : C.blue);
      }
      for (var j = 0; j < 4; j++) {
        S("circle", { cx: fg[j][0], cy: fg[j][1], r: 24, fill: C.panel, stroke: C.blue }, g);
        TX(g, fg[j][0], fg[j][1] + 5, "V" + (j + 1), { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      }
      TX(g, 710, 268, "4-way info weighted 6x", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      bullets(g, 520, 388, [
        "every pair contributes; consensus counted most",
        "tolerates views that go missing"
      ], C.sub, 13, 22);
      TX(g, 40, 468, "4 views, 6 objectives: the diagrams mark how much weight each partition of shared information gets.", { "font-size": 16, fill: C.sub });
    });

  /* ---------- Scene 5: more views, wider encoders ---------- */
  step(
    "Both dials turn: wider view-encoders and more views keep raising accuracy.",
    "ImageNet linear eval (Table 1) and NYU-Depth-V2 (Fig. 4)",
    function (g) {
      panel(g, 40, 100, 520, 350, "ImageNet: R-50, {L, ab} views");
      var base = 396, maxh = 230;
      var bars = [
        [100, 57.5, C.blue, "x0.5"], [225, 64.0, C.blue, "x1"],
        [350, 68.3, C.blue, "x2"], [475, 70.6, C.teal, "x2 + RA"]
      ];
      for (var i = 0; i < bars.length; i++) {
        var bx = bars[i][0], h = maxh * (bars[i][1] - 40) / 35;
        S("rect", { x: bx, y: base - h, width: 62, height: h, rx: 6, fill: bars[i][2], opacity: 0.9 }, g);
        TX(g, bx + 31, base - h - 10, bars[i][1].toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, bx + 31, base + 24, bars[i][3], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 60, 166, "top-1 %, single crop, linear probe", { "font-size": 13, fill: C.dim });
      panel(g, 600, 100, 320, 350, "NYU: add the views");
      bullets(g, 620, 160, [
        "start: L only",
        "+ ab, + depth, + normals",
        "IoU 31.7 -> 34.1 (Fig. 4)",
        "pixel acc 54.1 -> 57.3",
        "supervised bound: 35.9 mIoU",
        "random encoder: 21.4 mIoU"
      ], C.sub, 15, 30);
      TX(g, 620, 372, "Every added view helps -", { "font-size": 14, fill: C.teal });
      TX(g, 620, 394, "and none carry labels.", { "font-size": 14, fill: C.teal });
      TX(g, 40, 480 - 14, "68.3% from color alone; 70.6% with RandAugment - rivaling fully supervised pretraining of 2019.", { "font-size": 16, fill: C.sub });
    });

  /* ---------- Scene 6: STL-10 headline ---------- */
  step(
    "Same encoders, same data: scoring in embedding space beats pixel reconstruction.",
    "Table 5 - STL-10 transfer accuracy, frozen features",
    function (g) {
      panel(g, 40, 100, 880, 330, "STL-10 transfer accuracy (%)");
      S("rect", { x: 620, y: 118, width: 14, height: 14, rx: 3, fill: C.orange }, g);
      TX(g, 642, 130, "predictive (pixels)", { "font-size": 13, fill: C.sub });
      S("rect", { x: 780, y: 118, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 802, 130, "contrastive (views)", { "font-size": 13, fill: C.sub });
      var base = 380, scale = function (v) { return (v - 50) * 9; };
      var groups = [
        [140, "L + depth", 55.5, 58.3],
        [420, "L + normals", 58.4, 60.1],
        [700, "L + seg. maps", 57.7, 59.2]
      ];
      for (var i = 0; i < groups.length; i++) {
        var gx = groups[i][0];
        var h1 = scale(groups[i][2]), h2 = scale(groups[i][3]);
        S("rect", { x: gx, y: base - h1, width: 56, height: h1, rx: 6, fill: C.orange, opacity: 0.85 }, g);
        S("rect", { x: gx + 70, y: base - h2, width: 56, height: h2, rx: 6, fill: C.teal, opacity: 0.9 }, g);
        TX(g, gx + 28, base - h1 - 8, groups[i][2].toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
        TX(g, gx + 98, base - h2 - 8, groups[i][3].toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        TX(g, gx + 63, base + 26, groups[i][1], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 70, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 70, base + 46, "axis starts at 50%", { "font-size": 12, fill: C.dim });
      TX(g, 40, 468, "Random encoder: 25.2%   |   fully supervised: 65.1%   -   contrastive closes the gap with zero labels.", { "font-size": 16, fill: C.sub });
    });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Many views of one thing - no labels needed", "Predict the pixels, or align the embeddings", "One positive vs 16,384 negatives", "Two recipes: core-view or full-graph", "Wider encoders, more views - both climb", "Contrastive wins on STL-10"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Contrastive Multiview Coding (Tian, Krishnan, Isola; ECCV 2019)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();