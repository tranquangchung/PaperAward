/* GMFlow (arXiv 2111.13680, CVPR 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/gmflow-cvpr2022.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
    /* ============ scene 1 — feature extraction ============ */
  step("Step 1 — a weight-sharing CNN extracts 8×-downsampled features from both frames (strides 1 and 2 also give 1/4 features for refinement).",
    "Backbone: weight-sharing conv, strides 1 & 2 → 1/4 + 1/8 features (TridentNet-style, beats FPN)",
    function (g) {
      TX(g, 480, 118, "Two frames in, dense features out", { "font-size": 19, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      /* frame 1 panel */
      S("rect", { x: 90, y: 140, width: 190, height: 130, rx: 6, fill: "#101820", stroke: C.line, "stroke-width": 1.5 }, g);
      S("rect", { x: 90, y: 140, width: 190, height: 52, rx: 6, fill: "#16222e" }, g);
      S("circle", { cx: 150, cy: 225, r: 16, fill: C.orange }, g);
      TX(g, 185, 292, "frame 1", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      /* frame 2 panel: ball moved right */
      S("rect", { x: 680, y: 140, width: 190, height: 130, rx: 6, fill: "#101820", stroke: C.line, "stroke-width": 1.5 }, g);
      S("rect", { x: 680, y: 140, width: 190, height: 52, rx: 6, fill: "#16222e" }, g);
      S("circle", { cx: 185 + 560, cy: 225, r: 16, fill: C.orange }, g);
      TX(g, 775, 292, "frame 2", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 400, 225, 452, 225, C.orange);
      TX(g, 426, 212, "motion", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* backbone + features */
      var bb = box(g, 490, 150, 170, 56, C.teal, "weight-sharing CNN");
      TX(g, 575, 228, "strides 1 & 2", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 285, 205, 486, 185, C.dim);
      arrow(g, 676, 205, 664, 185, C.dim);
      arrow(g, 575, 240, 575, 268, C.dim);
      box(g, 465, 272, 220, 48, C.blue, "F₁, F₂  @ 1/8  (D ch)");
      TX(g, 480, 356, "1/4 features are kept for the refinement stage (Step 7)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "backbone strides" },
        { x: 480, c: C.blue, label: "matching resolution" },
        { x: 720, c: C.orange, label: "GMFlow params" }
      ]);
      return { update: function (t) { ctr.set(["1 & 2", "1/8", "4.7M"]); } };
    });

  /* ============ scene 2 — transformer enhancement ============ */
  step("Step 2 — a Transformer encoder enhances both frames before matching: cross-attention between frames, self-attention, FFN — inside 2×2 shifted windows (Eq. 5).",
    "F̂₁ = T(F₁+P, F₂+P),  F̂₂ = T(F₂+P, F₁+P) — windows split K×K, shifted by (H/2K, W/2K) every two windows",
    function (g) {
      TX(g, 480, 118, "Let the two frames talk before matching", { "font-size": 19, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      function featBlock(x, label, color) {
        S("rect", { x: x, y: 150, width: 150, height: 110, rx: 6, fill: "#101820", stroke: color, "stroke-width": 1.8 }, g);
        S("line", { x1: x + 75, y1: 150, x2: x + 75, y2: 260, stroke: C.line, "stroke-width": 1 }, g);
        S("line", { x1: x, y1: 205, x2: x + 150, y2: 205, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, x + 75, 284, label, { "font-size": 15, fill: color, "text-anchor": "middle", "font-weight": 700 });
      }
      featBlock(120, "F₁ + P", C.blue);
      featBlock(690, "F₂ + P", C.violet);
      arrow(g, 285, 185, 675, 185, C.violet);
      TX(g, 480, 172, "cross-attention (query ↔ key/value)", { "font-size": 14, fill: C.violet, "text-anchor": "middle" });
      arrow(g, 675, 235, 285, 235, C.blue);
      TX(g, 480, 256, "self-attention + FFN in each layer", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      TX(g, 480, 316, "2×2 windows (K=2), partition shifted by (H/2K, W/2K) every two windows — Swin-style, size-adaptive", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 480, 330, 480, 348, C.dim);
      box(g, 380, 352, 200, 40, C.teal, "F̂₁, F̂₂ enhanced");
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "window split (K×K)" },
        { x: 480, c: C.blue, label: "components per layer" },
        { x: 720, c: C.orange, label: "attention cost" }
      ]);
      return { update: function (t) { ctr.set(["2×2", "3", "windowed"]); } };
    });

  /* ============ scene 3 — global correlation ============ */
  step("Step 3 — global correlation: one matrix multiply compares every pixel of frame 1 with every pixel of frame 2 (Eq. 1). No local cost volume.",
    "C = F₁F₂ᵀ / √D  ∈  ℝ^(H×W×H×W) — entry (i,j) is the similarity of pixel i (frame 1) and pixel j (frame 2)",
    function (g) {
      TX(g, 480, 116, "C = F₁ F₂ᵀ / √D", { "font-size": 21, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      /* feature strips */
      S("rect", { x: 90, y: 150, width: 150, height: 26, rx: 4, fill: "#16222e", stroke: C.blue, "stroke-width": 1.4 }, g);
      TX(g, 165, 142, "F₁  (H·W pixels)", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
      S("rect", { x: 90, y: 240, width: 150, height: 26, rx: 4, fill: "#1c1626", stroke: C.violet, "stroke-width": 1.4 }, g);
      TX(g, 165, 288, "F₂  (H·W pixels)", { "font-size": 13, fill: C.violet, "text-anchor": "middle" });
      /* matrix */
      var mx = 360, my = 140, ms = 220, n = 8, i;
      S("rect", { x: mx, y: my, width: ms, height: ms, rx: 4, fill: "#101820", stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 1; i < n; i++) {
        S("line", { x1: mx + i * ms / n, y1: my, x2: mx + i * ms / n, y2: my + ms, stroke: C.line, "stroke-width": 0.7 }, g);
        S("line", { x1: mx, y1: my + i * ms / n, x2: mx + ms, y2: my + i * ms / n, stroke: C.line, "stroke-width": 0.7 }, g);
      }
      S("rect", { x: mx + 3 * ms / n, y: my + 2 * ms / n, width: ms / n, height: ms / n, fill: C.teal, opacity: 0.85 }, g);
      arrow(g, 250, 163, 352, 190, C.blue);
      arrow(g, 250, 253, 352, 260, C.violet);
      TX(g, 700, 180, "every pixel vs", { "font-size": 15, fill: C.sub });
      TX(g, 700, 202, "every pixel", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 700, 236, "long-range matches", { "font-size": 14, fill: C.teal });
      TX(g, 700, 258, "work by construction", { "font-size": 14, fill: C.teal });
      TX(g, 480, 388, "one batched matrix multiplication — global matching replaces the locally-searched 3D cost volume", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "matching range" },
        { x: 480, c: C.blue, label: "matrix multiplies" },
        { x: 720, c: C.orange, label: "local search windows" }
      ]);
      return { update: function (t) { ctr.set(["all ↔ all", "1", "0"]); } };
    });

  /* ============ scene 4 — softmax matching ============ */
  step("Step 4 — softmax matching: normalize each correlation row, average frame-2 coordinates by the weights (Ĝ = MG), subtract origins to get flow (Eqs. 2–4).",
    "M = softmax(C) over the last two dims — a differentiable soft argmax; V = Ĝ − G in one pass, no iterations",
    function (g) {
      TX(g, 480, 116, "M = softmax(C)      Ĝ = M G      V = Ĝ − G", { "font-size": 19, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      /* source pixel */
      S("rect", { x: 90, y: 210, width: 46, height: 46, rx: 6, fill: "#16222e", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 113, 282, "pixel i", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      /* candidates with softmax weights */
      var ws = [0.05, 0.08, 0.62, 0.15, 0.10], xs = [240, 350, 460, 570, 680], i;
      TX(g, 465, 168, "softmax weights over candidate matches in frame 2", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      for (i = 0; i < 5; i++) {
        var hgt = 20 + ws[i] * 130;
        S("rect", { x: xs[i] + 12, y: 330 - hgt, width: 46, height: hgt, rx: 3, fill: i === 2 ? C.teal : C.line }, g);
        S("rect", { x: xs[i], y: 336, width: 70, height: 34, rx: 5, fill: "#101820", stroke: i === 2 ? C.teal : C.dim, "stroke-width": 1.4 }, g);
        TX(g, xs[i] + 35, 358, "j" + (i + 1), { "font-size": 13, fill: i === 2 ? C.teal : C.sub, "text-anchor": "middle" });
        TX(g, xs[i] + 35, 392, ws[i].toFixed(2), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      arrow(g, 140, 233, 232, 250, C.dim);
      /* result */
      arrow(g, 758, 250, 806, 250, C.teal);
      box(g, 812, 216, 110, 66, C.teal, "Ĝ = MG");
      TX(g, 867, 306, "V = Ĝ − G", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 145, "(toy weights, drawn for illustration)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "matching layer" },
        { x: 480, c: C.blue, label: "passes for flow" },
        { x: 720, c: C.orange, label: "refinement iterations" }
      ]);
      return { update: function (t) { ctr.set(["soft argmax", "1", "0"]); } };
    });

  /* ============ scene 5 — flow propagation ============ */
  step("Step 5 — flow propagation: softmax matching assumes both pixels are visible, so a self-attention layer spreads matched flow into occluded and out-of-boundary pixels (Eqs. 6–7).",
    "V̂ = softmax(F̂₁F̂₂ᵀ/√D)G − G,  then  Ṽ = softmax(F̂₁F̂₁ᵀ/√D)V̂ — the flow field shares structure with the image",
    function (g) {
      TX(g, 480, 118, "Ṽ = softmax(F̂₁ F̂₁ᵀ / √D) V̂", { "font-size": 19, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      /* frame grid: matched teal, occluded red cluster */
      var gx = 150, gy = 150, cs = 30, r, c;
      var occ = [[2, 1], [3, 1], [2, 2], [3, 2], [3, 3], [4, 2]];
      for (r = 0; r < 5; r++) for (c = 0; c < 7; c++) {
        var isOcc = occ.some(function (o) { return o[0] === r && o[1] === c; });
        S("rect", { x: gx + c * cs, y: gy + r * cs, width: cs - 4, height: cs - 4, rx: 4,
          fill: isOcc ? "#2a1420" : "#12241f", stroke: isOcc ? C.red : C.teal, "stroke-width": 1.3 }, g);
      }
      TX(g, gx + 105, gy + 178, "frame 1 pixels", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      /* self-attention arcs from matched region into occluded cluster */
      S("path", { d: "M 240 195 Q 300 130 330 185", fill: "none", stroke: C.violet, "stroke-width": 1.6 }, g);
      S("path", { d: "M 210 255 Q 280 300 320 250", fill: "none", stroke: C.violet, "stroke-width": 1.6 }, g);
      S("path", { d: "M 355 165 Q 380 120 300 165", fill: "none", stroke: C.violet, "stroke-width": 1.6 }, g);
      TX(g, 560, 190, "feature self-similarity", { "font-size": 15, fill: C.violet, "font-weight": 700 });
      TX(g, 560, 214, "lets well-matched pixels", { "font-size": 14, fill: C.sub });
      TX(g, 560, 236, "vote on occluded ones", { "font-size": 14, fill: C.sub });
      S("rect", { x: 560, y: 262, width: 16, height: 16, rx: 3, fill: "#2a1420", stroke: C.red, "stroke-width": 1.3 }, g);
      TX(g, 586, 276, "occluded / unmatched", { "font-size": 13, fill: C.red });
      S("rect", { x: 560, y: 288, width: 16, height: 16, rx: 3, fill: "#12241f", stroke: C.teal, "stroke-width": 1.3 }, g);
      TX(g, 586, 302, "matched (good flow)", { "font-size": 13, fill: C.teal });
      TX(g, 480, 384, "Ablation (Table 2d): propagation brings significant gains in unmatched regions", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.violet, label: "propagation equations" },
        { x: 480, c: C.teal, label: "extra forward passes" },
        { x: 720, c: C.orange, label: "Sintel-test unmatched EPE" }
      ]);
      return { update: function (t) { ctr.set(["6–7", "0", "10.56 px"]); } };
    });

  /* ============ scene 6 — backward flow for free ============ */
  step("Step 6 — backward flow costs nothing extra: transpose the correlation matrix to swap the frames' roles; forward–backward consistency then flags occlusions.",
    "Cᵀ gives frame-2 → frame-1 matching without forwarding the network twice (Fig. 3)",
    function (g) {
      TX(g, 480, 118, "Transpose C — backward flow for free", { "font-size": 19, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      function mat(x, y, s, label, color) {
        S("rect", { x: x, y: y, width: s, height: s, rx: 4, fill: "#101820", stroke: color, "stroke-width": 1.6 }, g);
        S("line", { x1: x, y1: y, x2: x + s, y2: y + s, stroke: color, "stroke-width": 1, opacity: 0.5 }, g);
        S("line", { x1: x + s, y1: y, x2: x, y2: y + s, stroke: color, "stroke-width": 1, opacity: 0.5 }, g);
        TX(g, x + s / 2, y + s + 26, label, { "font-size": 15, fill: color, "text-anchor": "middle", "font-weight": 700 });
      }
      mat(150, 160, 150, "C  (frame 1 → 2)", C.blue);
      mat(620, 160, 150, "Cᵀ  (frame 2 → 1)", C.violet);
      arrow(g, 330, 210, 590, 210, C.teal);
      TX(g, 460, 196, "transpose", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 460, 250, "no second", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 460, 268, "forward pass", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* occlusion strip */
      S("rect", { x: 300, y: 352, width: 340, height: 40, rx: 8, fill: "#141b23", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 470, 377, "forward–backward consistency → occlusion map", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      arrow(g, 460, 350, 460, 316, C.red);
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "extra forward passes" },
        { x: 480, c: C.blue, label: "flow directions" },
        { x: 720, c: C.orange, label: "occlusion detection" }
      ]);
      return { update: function (t) { ctr.set(["0", "2", "1 check"]); } };
    });

  /* ============ scene 7 — headline result ============ */
  step("Step 7 — headline: one GMFlow refinement beats RAFT's 31 on Sintel and converts A100 parallelism into a bigger speedup (Table 3).",
    "Sintel (train, final) EPE 2.48 vs 2.69 px · 151 vs 170 ms on V100 · A100 speedup 2.29× vs 1.87× (Table 3)",
    function (g) {
      TX(g, 480, 116, "One refinement beats 31 — Table 3, Sintel resolution 436×1024", { "font-size": 18, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      function group(cx, title, v1, v2, l1, l2, scale, unit) {
        var base = 370, h1 = v1 * scale, h2 = v2 * scale;
        S("rect", { x: cx - 78, y: base - h1, width: 62, height: h1, rx: 4, fill: C.red }, g);
        S("rect", { x: cx + 16, y: base - h2, width: 62, height: h2, rx: 4, fill: C.teal }, g);
        TX(g, cx - 47, base - h1 - 10, l1, { "font-size": 15, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
        TX(g, cx + 47, base - h2 - 10, l2, { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
        TX(g, cx, base + 24, title, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        S("line", { x1: cx - 110, y1: base, x2: cx + 110, y2: base, stroke: C.line, "stroke-width": 1.4 }, g);
      }
      group(190, "Sintel final EPE (px)", 2.69, 2.48, "RAFT-31 2.69", "GMFlow-1 2.48", 55, "px");
      group(480, "V100 time (ms)", 170, 151, "170", "151", 0.95, "ms");
      group(770, "A100 speedup (×)", 1.87, 2.29, "RAFT 1.87×", "GMFlow 2.29×", 70, "×");
      TX(g, 480, 145, "red = RAFT (31 refinements)   teal = GMFlow (1 refinement)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "GMFlow Sintel-final EPE" },
        { x: 480, c: C.blue, label: "V100 time, 1 refinement" },
        { x: 720, c: C.orange, label: "A100 speedup (RAFT 1.87×)" }
      ]);
      return { update: function (t) { ctr.set(["2.48 px", "151 ms", "2.29×"]); } };
    });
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
    TX(svg, 40, 54, "GMFlow: optical flow as global matching", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Correlation + softmax match every pixel globally — one refinement beats RAFT-31.",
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