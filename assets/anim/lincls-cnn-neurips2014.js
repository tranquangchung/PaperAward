/* lincls-cnn-neurips2014 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/social-circles-neurips2012.js.
 * Usage: <script src="assets/anim/lincls-cnn-neurips2014.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - the problem: test-time cost of a deep CNN ============ */
  step("A 15-layer CNN on ImageNet classifies each test image with millions of FLOPs. The early convolutional layers dominate — and trained filters are hugely redundant.",
    "Denton et al., NeurIPS 2014 · compressing inference, not training", function (g) {
      var a = [], arrow = arrowFn(a);
      /* image */
      a.push(S("rect", { x: 60, y: 230, width: 110, height: 90, rx: 10, fill: C.grey, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
      TX(g, 115, 272, "test image", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 115, 294, "3×224×224", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      arrow(175, 275, 215, 275, C.sub, g);
      /* layer stack: 5 conv, 3 FC, softmax */
      var names = ["conv1 3→96", "conv2 96→256", "conv3–5", "FC1–3", "softmax 1000"];
      var cols = [C.red, C.orange, C.blue, C.grey, C.grey];
      var i;
      for (i = 0; i < names.length; i++) {
        var y = 150 + i * 62;
        a.push(S("rect", { x: 225, y: y, width: 250, height: 46, rx: 8, fill: cols[i], "fill-opacity": i < 2 ? 0.28 : 0.12, stroke: cols[i], opacity: 0 }, g));
        TX(g, 350, y + 29, names[i], { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        if (i < 4) arrow(350, y + 46, 350, y + 60, C.dim, g);
      }
      /* right: redundancy insight */
      a.push(S("rect", { x: 560, y: 150, width: 330, height: 230, rx: 12, fill: C.line, "fill-opacity": 0.4, stroke: C.line, opacity: 0 }, g));
      TX(g, 725, 182, "the redundancy insight", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 725, 212, "conv1–2 dominate test-time compute", { "font-size": 13, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 725, 236, "~10^8 parameters · overparameterized", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 725, 260, "...but wasteful at test time", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 725, 296, "compress each layer with a", { "font-size": 13.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 725, 318, "low-rank approximation,", { "font-size": 13.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 725, 340, "then fine-tune the top layers", { "font-size": 13.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 150, y: 456, width: 660, height: 30, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 476, "Goal: 2x faster test-time evaluation, accuracy loss < 1%", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 2 - monochromatic layer 1 ============ */
  step("Layer-1 filters are thin clouds in RGB color space. Rank-1 SVD projects each filter onto a line; similar filters share one color — C' = 6 colors in the paper's best setting.",
    "Monochromatic approximation · conv1: 96 filters, 3×7×7", function (g) {
      var a = [], arrow = arrowFn(a);
      /* left panel: RGB cloud */
      a.push(S("rect", { x: 60, y: 130, width: 330, height: 280, rx: 12, fill: C.bg, stroke: C.line, opacity: 0 }, g));
      TX(g, 225, 158, "original filter weights in RGB", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var cols3 = ["#e05c5c", "#5cae6a", "#5c8fe0"];
      var clouds = [[150, 250], [250, 320], [200, 210]];
      var i, j;
      for (i = 0; i < 3; i++) {
        for (j = 0; j < 8; j++) {
          a.push(S("circle", { cx: clouds[i][0] + ((j * 37) % 60) - 30, cy: clouds[i][1] + ((j * 53) % 50) - 25, r: 5, fill: cols3[i], "fill-opacity": 0.85, opacity: 0 }, g));
        }
      }
      TX(g, 225, 388, "each filter = 72 colored points (thin ellipsoids)", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      arrow(400, 270, 450, 270, C.teal, g);
      TX(g, 425, 255, "rank-1 SVD", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      /* right panel: projected lines */
      a.push(S("rect", { x: 460, y: 130, width: 440, height: 280, rx: 12, fill: C.bg, stroke: C.line, opacity: 0 }, g));
      TX(g, 680, 158, "after monochromatic approximation", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var lines = [[[520, 350], [640, 220]], [[600, 360], [720, 230]], [[700, 360], [820, 230]]];
      var lcols = [C.red, C.orange, C.teal];
      for (i = 0; i < 3; i++) {
        a.push(S("line", { x1: lines[i][0][0], y1: lines[i][0][1], x2: lines[i][1][0], y2: lines[i][1][1], stroke: lcols[i], "stroke-width": 4, "stroke-linecap": "round", opacity: 0 }, g));
      }
      TX(g, 680, 200, "filters sharing a color read one", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 680, 220, "'intermediate channel' — cluster c_f", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 680, 392, "W̃_f = Ũ_f S̃_f Ṽ_fᵀ  with shared color basis U_{c_f}", { "font-size": 15, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 150, y: 446, width: 660, height: 40, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 466, "conv1 · C' = 6 colors → 3× fewer weights for +0.43% error", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 482, "2–2.5× speedup on CPU and GPU (Table 2, Figure 3)", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 3 - biclustering + low-rank blocks ============ */
  step("Deeper layers have no color geometry, but their weight tensors have blocks: bicluster rows and columns into G×H groups, then compress each block with SVD or rank-1 outer products.",
    "Biclustering approximation · conv2: 96→256 filters, 5×5", function (g) {
      var a = [], arrow = arrowFn(a);
      /* left: weight matrix with grid */
      TX(g, 210, 140, "weight tensor (inputs × filters)", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      a.push(S("rect", { x: 90, y: 160, width: 240, height: 240, fill: C.grey, "fill-opacity": 0.35, stroke: C.line, opacity: 0 }, g));
      var i, j;
      for (i = 1; i < 4; i++) {
        a.push(S("line", { x1: 90 + i * 60, y1: 160, x2: 90 + i * 60, y2: 400, stroke: C.bg, "stroke-width": 3, opacity: 0 }, g));
        a.push(S("line", { x1: 90, y1: 160 + i * 60, x2: 330, y2: 160 + i * 60, stroke: C.bg, "stroke-width": 3, opacity: 0 }, g));
      }
      a.push(S("rect", { x: 210, y: 220, width: 60, height: 60, fill: C.teal, "fill-opacity": 0.5, opacity: 0 }, g));
      TX(g, 210, 424, "G × H equal-size clusters (balanced k-means)", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      arrow(345, 280, 400, 280, C.sub, g);
      /* right: two decompositions */
      a.push(S("rect", { x: 410, y: 150, width: 240, height: 130, rx: 10, fill: C.blue, "fill-opacity": 0.12, stroke: C.blue, opacity: 0 }, g));
      TX(g, 530, 178, "outer products (GPU)", { "font-size": 14, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 530, 208, "W ≈ Σₖ αₖ ⊗ βₖ ⊗ γₖ", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 530, 238, "alternating least squares, K = 6", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 530, 262, "G=48, H=2 → 5.3× weights, +0.68%", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      a.push(S("rect", { x: 410, y: 300, width: 240, height: 130, rx: 10, fill: C.purple, "fill-opacity": 0.12, stroke: C.purple, opacity: 0 }, g));
      TX(g, 530, 328, "truncated SVD (CPU)", { "font-size": 14, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      TX(g, 530, 358, "error ≤ s_{t+1} · ‖I‖_F", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 530, 388, "ranks K₁ = 19, K₂ = 24, G=H=2", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 530, 412, "→ 3.9× weights, +0.9%", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 672, y: 200, width: 230, height: 130, rx: 10, fill: C.line, "fill-opacity": 0.5, opacity: 0 }, g));
      TX(g, 787, 236, "best factorization", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 787, 264, "depends on hardware:", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 787, 292, "outer product → GPU", { "font-size": 13, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 787, 314, "SVD → CPU", { "font-size": 13, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 4 - sensitivity metrics ============ */
  step("Which weights can be shrunk hardest? Backpropagated gradients on the 'most dangerous' wrong classes give per-weight sensitivities α_p — or just use the empirical input covariance.",
    "Approximate Mahalanobis vs data-covariance metrics", function (g) {
      var a = [], arrow = arrowFn(a);
      /* left: mahalanobis */
      a.push(S("rect", { x: 70, y: 120, width: 390, height: 230, rx: 12, fill: C.bg, stroke: C.line, opacity: 0 }, g));
      TX(g, 265, 148, "approximate Mahalanobis (Eqs. 1–2)", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 265, 186, "d = ∇_W ( U(Iₙ, Θ) − δ(i−l) )", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 265, 220, "α_p = ( Σ_{n,l} d(p)² )^½", { "font-size": 16, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 265, 254, "‖W‖²_maha = Σ_p α_p W(p)²", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 265, 292, "shrink the weights the network", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 265, 312, "provably cares about least", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 265, 338, "l: top 'most dangerous' wrong classes", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* right: data covariance */
      a.push(S("rect", { x: 500, y: 120, width: 390, height: 230, rx: 12, fill: C.bg, stroke: C.line, opacity: 0 }, g));
      TX(g, 695, 148, "data covariance (Eq. 3)", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 695, 196, "‖W‖_data = ‖ Σ̂^½ W_F ‖_F", { "font-size": 17, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 695, 236, "Σ̂: empirical input covariance", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 695, 260, "W_F: weights, first 3 dims folded", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 695, 296, "compress hardest the directions", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 695, 316, "the data never visits", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 695, 340, "no gradients needed — just data", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* banner: alpha trick */
      a.push(S("rect", { x: 110, y: 386, width: 740, height: 64, rx: 10, fill: C.line, "fill-opacity": 0.6, opacity: 0 }, g));
      TX(g, 480, 410, "The α-scaling trick: W′ = α ·∗ W → solve the standard L₂ problem → divide by α̃⁻¹", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 436, "any off-the-shelf low-rank solver now minimizes the sensitivity-weighted norm", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 5 - speedup vs accuracy trade-off (Figures 3-4) ============ */
  step("The trade-off curves (Figures 3–4): every configuration buys 2–2.5x speed for under 1% top-5 error, and both metrics land in the same sweet spot.",
    "Speedup vs accuracy loss · ImageNet12, 50K validation images", function (g) {
      var a = [], arrow = arrowFn(a);
      /* axes: x = percent loss 0..1, y = speedup 1..3 */
      var x0 = 140, x1 = 880, y0 = 400, y1 = 140;
      a.push(S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: x0, y1: y0, x2: x0, y2: y1 - 20, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      TX(g, 510, 432, "percent loss in performance →", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 90, 270, "speed ×", { "font-size": 13, fill: C.sub, "text-anchor": "middle", transform: "rotate(-90 90 270)", opacity: 0 });
      var i;
      for (i = 0; i <= 4; i++) TX(g, x0 + i * (x1 - x0) / 4, y0 + 20, (i * 0.25).toFixed(2), { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      for (i = 1; i <= 3; i++) TX(g, x0 - 10, y0 - ((i - 1) / 2) * (y0 - y1) + 4, "×" + i, { "font-size": 11, "text-anchor": "end", fill: C.dim, opacity: 0 });
      /* points: [loss, speedup, color, label, dx, dy, anchor] */
      var pts = [
        [0.43, 2.05, C.teal, "conv1 mono C′=6", -10, -12, "end"],
        [0.68, 2.4, C.blue, "conv2 outer G=48,H=2", 10, -10, "start"],
        [0.9, 2.2, C.purple, "conv2 SVD G=2,H=2", -10, 20, "end"],
        [0.3, 2.5, C.orange, "conv1 GPU best", -10, 16, "end"]
      ];
      for (i = 0; i < pts.length; i++) {
        var px = x0 + pts[i][0] * (x1 - x0);
        var py = y0 - ((pts[i][1] - 1) / 2) * (y0 - y1);
        a.push(S("circle", { cx: px, cy: py, r: 8, fill: pts[i][2], opacity: 0 }, g));
        TX(g, px + pts[i][4], py + pts[i][5], pts[i][3], { "font-size": 13, fill: pts[i][2], "text-anchor": pts[i][6], opacity: 0 });
      }
      /* 1% reference line */
      var rx = x0 + 1.0 * (x1 - x0);
      a.push(S("line", { x1: rx, y1: y0, x2: rx, y2: y1, stroke: C.red, "stroke-dasharray": "6 5", opacity: 0 }, g));
      TX(g, rx - 8, y1 + 4, "1% loss limit", { "font-size": 12, fill: C.red, "text-anchor": "end", opacity: 0 });
      TX(g, 510, 466, "cascading conv1 (6 colors) + conv2 (outer product) stays within 1% after one fine-tune pass", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 6 - headline results ============ */
  step("The takeaway: trained CNN redundancy is real and exploitable — 2x faster conv layers on CPU and GPU under 1% loss, and FC weights shrink up to 13.4x.",
    "Headline numbers · Denton et al., NeurIPS 2014 · 1,900+ citations", function (g) {
      var a = [], arrow = arrowFn(a);
      function card(x, y, w, big, bigCol, l1, l2) {
        a.push(S("rect", { x: x, y: y, width: w, height: 118, rx: 12, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
        TX(g, x + w / 2, y + 52, big, { "font-size": 34, "font-weight": 800, "text-anchor": "middle", fill: bigCol, opacity: 0 });
        TX(g, x + w / 2, y + 80, l1, { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, x + w / 2, y + 100, l2, { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      card(90, 130, 370, "2–2.5×", C.teal, "conv-layer speedup, CPU and GPU", "abstract headline: within 1% of original accuracy");
      card(500, 130, 370, "3× / 5.3×", C.blue, "fewer conv weights (conv1 / conv2)", "+0.43% and +0.68% top-5 error (Table 2)");
      card(90, 268, 370, "13.4×", C.orange, "FC layer 1 weight reduction", "matrix SVD K=250 · only +0.8394% error");
      card(500, 268, 370, "<1%", C.purple, "accuracy loss across conv layers", "fine-tune < 2 passes over ImageNet12");
      /* banner */
      a.push(S("rect", { x: 110, y: 418, width: 740, height: 56, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 442, "Linear structure inside trained convolutions is abundant: color lines for layer 1,", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 462, "biclustered low-rank blocks above — the seed of modern model compression.", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Exploiting Linear Structure Within Convolutional Networks", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Denton, Zaremba, Bruna, LeCun, Fergus · NYU · NeurIPS 2014", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();