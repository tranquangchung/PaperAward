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

  /* ---------- scene 1: one sentence, one box ---------- */
  step("Task: point cloud + sentence -> exactly one bounding box.",
       "The sentence must pick the right object among same-class candidates.",
       function (g) {
         TX(g, 40, 118, "\"the black chair in the corner\"", { "font-size": 19, "font-style": "italic", fill: C.teal });
         S("rect", { x: 40, y: 138, width: 360, height: 282, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
         var seed = 7;
         function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
         for (var i = 0; i < 90; i++) {
           S("circle", { cx: 52 + rnd() * 336, cy: 150 + rnd() * 258, r: 1.6, fill: C.dim, opacity: 0.7 }, g);
         }
         S("rect", { x: 70, y: 340, width: 74, height: 54, rx: 4, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 3 }, g);
         TX(g, 70, 412, "black chair (target)", { "font-size": 13, fill: C.teal });
         S("rect", { x: 210, y: 200, width: 62, height: 46, rx: 4, fill: "none", stroke: C.dim, "stroke-width": 2 }, g);
         TX(g, 210, 262, "armchair", { "font-size": 12, fill: C.dim });
         S("rect", { x: 300, y: 300, width: 58, height: 50, rx: 4, fill: "none", stroke: C.dim, "stroke-width": 2 }, g);
         TX(g, 300, 366, "folding chair", { "font-size": 12, fill: C.dim });

         panel(g, 440, 100, 480, 350, "The ScanRefer recipe");
         bullets(g, 464, 150, [
           "Input: 40,000-point scan + one sentence",
           "Detect: 256 candidate boxes (VoteNet-style)",
           "Fuse: sentence embedding into every box",
           "Score: softmax over candidates, take argmax",
           "Output: exactly one axis-aligned box",
           "IoU >= 0.5 against ground truth = correct",
         ], C.sub, 15, 40);
         TX(g, 464, 420, "Category alone cannot disambiguate - language must.", { "font-size": 14, fill: C.orange });

         TX(g, 40, 478, "Language-based 3D object localization: scenes hold several same-class objects on average.", { "font-size": 15, fill: C.sub });
       });

  /* ---------- scene 2: dataset ---------- */
  step("Dataset: 51,583 human descriptions over 800 ScanNet scenes.",
       "Annotate, then verify each description identifies one object uniquely.",
       function (g) {
         panel(g, 40, 100, 430, 350, "ScanRefer in numbers");
         bullets(g, 64, 150, [
           "800 ScanNet scenes, 11,046 objects",
           "265 object categories",
           "Avg 13.81 objects and 64.48 descriptions / scene",
           "Avg 4.67 descriptions per object",
           "Splits (disjoint scenes):",
           "  36,665 train / 9,508 val / 5,410 test",
           "Val: 1,875 unique vs 7,663 multiple samples",
         ], C.sub, 15, 38);

         panel(g, 500, 100, 420, 350, "What people write about");
         var hb = [["spatial", 98.7, C.teal], ["color", 74.7, C.blue], ["shape", 64.9, C.purple], ["size", 14.2, C.orange]];
         for (var i = 0; i < hb.length; i++) {
           hbar(g, 700, 145 + i * 48, 170, hb[i][1], 100, hb[i][2], hb[i][0]);
         }
         TX(g, 524, 145, "% of descriptions", { "font-size": 13, fill: C.dim });
         TX(g, 524, 360, "mentions of each cue type", { "font-size": 13, fill: C.dim });
         TX(g, 524, 400, "2,734 superlative + 672 comparative", { "font-size": 13, fill: C.dim });

         TX(g, 40, 478, "Verification filters descriptions that match more than the target object - uniqueness is the point.", { "font-size": 15, fill: C.sub });
       });

  /* ---------- scene 3: two branches ---------- */
  step("Architecture: a geometry branch and a language branch.",
       "PointNet++ + voting proposes; GloVE + GRU encodes the sentence.",
       function (g) {
         function chip(x, y, w, text, color) {
           S("rect", { x: x, y: y, width: w, height: 42, rx: 8, fill: C.panel, stroke: color || C.line, "stroke-width": 2 }, g);
           TX(g, x + w / 2, y + 27, text, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
         }
         panel(g, 40, 100, 430, 350, "Geometry branch");
         chip(70, 140, 370, "40,000 points, 135-d features", C.blue);
         arrow(g, 255, 182, 255, 202, C.dim);
         chip(70, 202, 370, "PointNet++ backbone", C.blue);
         arrow(g, 255, 244, 255, 264, C.dim);
         chip(70, 264, 370, "Voting -> 256 point clusters", C.blue);
         arrow(g, 255, 306, 255, 326, C.dim);
         chip(70, 326, 370, "objectness + box + 18-class", C.teal);
         TX(g, 70, 400, "Proposal module output: C in R^(M x 128)", { "font-size": 13, fill: C.dim });

         panel(g, 500, 100, 420, 350, "Language branch");
         chip(530, 140, 360, "sentence: \"the black chair...\"", C.purple);
         arrow(g, 710, 182, 710, 202, C.dim);
         chip(530, 202, 360, "SpaCy tokens -> GloVE 300-d", C.purple);
         arrow(g, 710, 244, 710, 264, C.dim);
         chip(530, 264, 360, "GRU (one layer)", C.purple);
         arrow(g, 710, 306, 710, 326, C.dim);
         chip(530, 326, 360, "sentence embedding e in R^256", C.teal);
         TX(g, 530, 400, "Extra head: language -> 18-class proxy loss", { "font-size": 13, fill: C.dim });

         TX(g, 40, 478, "Point features: projected multi-view ENet (128-d) + height + mesh surface normals.", { "font-size": 15, fill: C.sub });
       });  /* ---------- scene 4: fusion ---------- */
  step("Fusion: the sentence is injected into every proposal.",
       "Concatenate, mask invalid clusters by objectness, then an MLP.",
       function (g) {
         panel(g, 40, 100, 380, 350, "256 proposals");
         var seed = 21;
         function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
         for (var r = 0; r < 12; r++) {
           for (var c = 0; c < 15; c++) {
             var v = rnd();
             var col = v < 0.45 ? C.teal : v < 0.6 ? C.blue : "#1c242e";
             S("rect", { x: 62 + c * 22, y: 142 + r * 22, width: 18, height: 18, rx: 3, fill: col, opacity: v < 0.6 ? 0.85 : 1 }, g);
           }
         }
         TX(g, 62, 428, "each cell = one cluster; dark = masked out", { "font-size": 13, fill: C.dim });

         panel(g, 450, 100, 470, 350, "Fusion module (Fig. 15)");
         bullets(g, 474, 150, [
           "Replicate e across all 256 clusters",
           "Concat: [cluster (128-d), e (256-d)]",
           "Objectness mask D_objn zeroes invalid rows",
           "MLP maps raw fused features",
           "Output: fused C' in R^(M x 128)",
         ], C.sub, 15, 40);
         TX(g, 474, 370, "Every candidate box is now judged", { "font-size": 14, fill: C.orange });
         TX(g, 474, 396, "in the context of the sentence.", { "font-size": 14, fill: C.orange });

         TX(g, 40, 478, "Fusion is per-proposal - one shared encoder cannot resolve which box the sentence means.", { "font-size": 15, fill: C.sub });
       });

  /* ---------- scene 5: localization ---------- */
  step("Localization: softmax over 256 scores, argmax wins.",
       "The highest-IoU proposal is the training target.",
       function (g) {
         TX(g, 40, 128, "L_loc = -sum_i  t_i log(s_i)", { "font-size": 18, fill: C.ink });
         TX(g, 40, 152, "t_i = 1 for the highest-IoU proposal, else 0", { "font-size": 13, fill: C.dim });
         var hs = [40, 70, 55, 90, 170, 60, 45, 80, 50, 65, 42, 58];
         var best = 4;
         for (var i = 0; i < hs.length; i++) {
           var x = 56 + i * 30, h = hs[i] * 1.1;
           S("rect", { x: x, y: 420 - h, width: 22, height: h, rx: 4, fill: i === best ? C.teal : "#2a3644" }, g);
         }
         arrow(g, 56 + best * 30 + 11, 420 - hs[best] * 1.1 - 26, 56 + best * 30 + 11, 420 - hs[best] * 1.1 - 6, C.teal);
         TX(g, 56 + best * 30 - 14, 420 - hs[best] * 1.1 - 34, "argmax", { "font-size": 14, "font-weight": 700, fill: C.teal });
         S("line", { x1: 48, y1: 420, x2: 430, y2: 420, stroke: C.line }, g);
         TX(g, 48, 444, "proposal confidence (schematic)", { "font-size": 13, fill: C.dim });

         panel(g, 470, 100, 450, 350, "Training");
         bullets(g, 494, 150, [
           "Total: 0.1*L_loc + 10*L_det + 1*L_cls",
           "L_det: VoteNet-style composite loss",
           "L_cls: 18-class language -> category proxy",
           "ADAM, lr 1e-3, weight decay 1e-5",
           "~130,000 iterations",
           "Augment: +-5 deg rotation, +-0.5 m shift",
           "Inference: NMS first, then localize",
         ], C.sub, 15, 38);

         TX(g, 40, 478, "End-to-end beats two-stage (VoteNet + frozen GRU): 41.19 vs 39.52 overall Acc@0.25 on val.", { "font-size": 15, fill: C.sub });
       });

  /* ---------- scene 6: results ---------- */
  step("Results: language grounding is far from solved.",
       "Overall Acc@0.5 on the validation split (Table 4).",
       function (g) {
         var data = [["VoteNet Rand", 5.28, "#2a3644"], ["SCRC", 6.45, "#2a3644"], ["One-stage", 9.04, "#2a3644"], ["Ours", 27.40, C.teal], ["VoteNet Best", 54.33, C.orange]];
         var base = 400, scale = 4.6;
         for (var i = 0; i < data.length; i++) {
           var x = 80 + i * 100, h = data[i][1] * scale;
           S("rect", { x: x, y: base - h, width: 62, height: h, rx: 5, fill: data[i][2] }, g);
           TX(g, x + 31, base - h - 10, data[i][1].toFixed(2), { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
           TX(g, x + 31, base + 24, data[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
         }
         S("line", { x1: 60, y1: base, x2: 590, y2: base, stroke: C.line }, g);
         TX(g, 60, 128, "overall val Acc@0.5, %", { "font-size": 14, fill: C.dim });

         panel(g, 620, 100, 300, 350, "The gap that matters");
         bullets(g, 644, 150, [
           "multiple subset, Acc@0.5:",
           "  VoteNetRand:  2.81",
           "  Ours:        21.11",
           "  VoteNetBest: 46.42",
           "Language is worth",
           "roughly 18 points over",
           "category-only picking.",
         ], C.sub, 15, 34);

         TX(g, 40, 478, "OracleRefer with perfect proposals still reaches 40.06 - better fusion is the open problem.", { "font-size": 15, fill: C.sub });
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
      headTx.textContent = ["One sentence, one box", "51,583 descriptions, pinned to real rooms", "Two branches: geometry and language", "Fuse the sentence into every proposal", "256 scores, one softmax, one box", "Where language actually matters"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  ScanRefer (Chen, Chang, Nießner; ECCV 2020)";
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