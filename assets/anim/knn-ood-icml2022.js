/* ICML 2022 "Out-of-Distribution Detection with Deep Nearest Neighbors"
 * (Sun, Ming, Zhu, Li - UW-Madison). OOD detection = a level-set test on
 * MINUS the k-th nearest neighbour distance of L2-normalized penultimate
 * features. KNN (CE) / KNN+ (SupCon) beat SSD+ by 24.77 FPR95 points on
 * ImageNet-1k at lower inference cost; normalization alone is worth 61.05%.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/knn-ood-icml2022.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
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

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* horizontal bar row helper: label left, bar, value at end. returns {set(t)} */
  function barRow(parent, x, y, wMax, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var bar = S("rect", { x: x + 12, y: y - 11, width: 0, height: 18, rx: 3, fill: col || C.blue, opacity: 0.9 }, parent);
    var val = TX(parent, x + 20, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (t) {
        var w = row.v * scale * ease(t);
        bar.setAttribute("width", w.toFixed(1));
        val.setAttribute("x", (x + 12 + w + 8).toFixed(1));
        val.textContent = row.dis || row.v;
      }
    };
  }

  /* ============ scene 1 — a level-set test, not a better classifier ============ */
  step("The failure mode: a softmax classifier says 99.9% confident even about an OOD image - the boundary simply does not cover unknown. The fix is not a better classifier but a level-set test on ONE id-ness score S(x): keep (ID) when S(x) >= lambda, reject (OOD) otherwise. Lambda is calibrated on ID validation data alone - 95% of ID samples must pass - so nothing about the unknown distribution is ever needed.",
    "Sec 1 & 3: level-set test; OOD-agnostic threshold at 95% ID coverage",
    function (g) {
      var els = [], i;
      els.push(TX(g, 60, 122, "Softmax says 99.9% 'cat' even for a generated sunset:", { "font-size": 15, fill: C.ink, "font-weight": 700 }));
      els.push(TX(g, 60, 146, "the decision boundary does not cover unknown. Test on a score instead.", { "font-size": 14, fill: C.dim }));
      els.push(S("line", { x1: 120, y1: 300, x2: 860, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g));
      els.push.apply(els, ARW(g, 120, 300, 60, 300, C.line));
      els.push(TX(g, 864, 305, "S(x): id-ness", { "font-size": 13, fill: C.dim }));
      /* OOD side: red dots left of threshold */
      for (i = 0; i < 14; i++) {
        els.push(S("circle", { cx: 150 + (i * 61) % 330, cy: 235 + (i * 47) % 60, r: 4, fill: C.red, opacity: 0.75 }, g));
      }
      /* ID side: teal dots right of threshold */
      for (i = 0; i < 22; i++) {
        els.push(S("circle", { cx: 570 + (i * 37) % 270, cy: 225 + (i * 53) % 70, r: 4, fill: C.teal, opacity: 0.75 }, g));
      }
      els.push(S("line", { x1: 520, y1: 190, x2: 520, y2: 340, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "7 5" }, g));
      els.push(TX(g, 520, 178, "λ", { "font-size": 20, "font-weight": 800, fill: C.orange, "text-anchor": "middle" }));
      els.push(TX(g, 520, 366, "λ from ID validation data only", { "font-size": 13, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 310, 195, "S(x) < λ  ->  OOD, reject", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" }));
      els.push(TX(g, 710, 195, "S(x) ≥ λ  ->  ID, keep", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 60, 402, "No distributional assumption, no OOD examples, no covariance inverse - just geometry in feature space.", { "font-size": 14, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "ID coverage at threshold λ" },
        { x: 530, c: C.orange, label: "OOD examples used" },
        { x: 800, c: C.blue, label: "distributional assumptions" }
      ]);
      return {
        update: function (tt) {
          stagger(els, clamp(tt * 1.6, 0, 1));
          cnt.set(["95%", "zero", "none"]);
        }
      };
    });

  /* ============ scene 2 — the score: minus k-th NN distance ============ */
  step("The score is one distance. The encoder's penultimate feature is L2-normalized onto the unit sphere - z = phi(x)/‖phi(x)‖ - and every training image is stored as a normalized embedding. At test time the normalized feature z* is matched against all of them with Euclidean distance (exact Faiss IndexFlatL2); the score is minus the distance to the k-th nearest neighbour. Deep inside the ID cloud means a short radius, so a high score.",
    "Sec 3 & App A: normalized penultimate features, r_k as the score, Faiss IndexFlatL2",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 70, y: 106, width: 110, height: 44, rx: 8, fill: "#141b23", stroke: C.line }, g));
      els.push(TX(g, 125, 133, "image x*", { "font-size": 14, "text-anchor": "middle", fill: C.ink }));
      els.push.apply(els, ARW(g, 184, 128, 236, 128, C.sub));
      els.push(S("rect", { x: 240, y: 106, width: 120, height: 44, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.4 }, g));
      els.push(TX(g, 300, 133, "encoder φ", { "font-size": 14, "text-anchor": "middle", fill: C.ink }));
      els.push.apply(els, ARW(g, 364, 128, 416, 128, C.sub));
      els.push(S("rect", { x: 420, y: 106, width: 190, height: 44, rx: 8, fill: "#173229", stroke: C.teal, "stroke-width": 1.6 }, g));
      els.push(TX(g, 515, 126, "z = φ / ‖φ‖₂", { "font-size": 14, "text-anchor": "middle", fill: C.teal, "font-weight": 700 }));
      els.push(TX(g, 515, 143, "normalize to unit sphere", { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
      /* training cloud around test point */
      var cx = 420, cy = 285;
      for (i = 0; i < 26; i++) {
        els.push(S("circle", { cx: cx + (i * 43) % 150 - 75, cy: cy + (i * 67) % 90 - 45, r: 3.5, fill: C.blue, opacity: 0.55 }, g));
      }
      els.push(S("circle", { cx: cx, cy: cy, r: 7, fill: C.teal }, g));
      els.push(TX(g, cx, cy - 14, "z*  (test)", { "font-size": 13, "text-anchor": "middle", fill: C.teal, "font-weight": 700 }));
      /* k-th neighbour */
      els.push(S("circle", { cx: cx + 95, cy: cy + 42, r: 6, fill: C.orange }, g));
      els.push(TX(g, cx + 108, cy + 60, "k-th NN", { "font-size": 13, fill: C.orange, "font-weight": 700 }));
      els.push.apply(els, ARW(g, cx + 8, cy + 4, cx + 87, cy + 36, C.orange));
      els.push(TX(g, cx - 145, cy + 82, "r_k = ‖z* − z₍ₖ₎‖₂", { "font-size": 15, fill: C.orange, "font-weight": 700 }));
      els.push(TX(g, 640, 210, "sort all n training embeddings", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 640, 234, "by distance to z*", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 640, 262, "score = −r_k", { "font-size": 16, fill: C.ink, "font-weight": 800 }));
      els.push(TX(g, 640, 290, "ID  if  −r_k ≥ λ", { "font-size": 15, fill: C.teal, "font-weight": 700 }));
      els.push(TX(g, 640, 318, "small radius = dense ID territory", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 60, 402, "One scalar, no training, no covariance inverse - the whole detector.", { "font-size": 14, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "k on CIFAR-10" },
        { x: 530, c: C.teal, label: "feature dim, ImageNet" },
        { x: 800, c: C.orange, label: "index over train embeddings" }
      ]);
      return {
        update: function (tt) {
          stagger(els, clamp(tt * 1.6, 0, 1));
          cnt.set(["k = 50", "2048", "Faiss L2"]);
        }
      };
    });

  /* ============ scene 3 — why L2 normalization is make-or-break ============ */
  step("Naive KNN fails for a subtle reason: ID embeddings have LARGER L2 norms than OOD ones (Fig 4a), so raw Euclidean distance inflates ID-to-ID distances - the ID density lands to the RIGHT of OOD, backwards (Fig 4b). Projecting onto the unit sphere keeps only direction, which flips the ordering: ID densities now sit left of OOD (Fig 4c). Normalization alone improves average FPR95 by 61.05% - e.g. ~98 -> ~30 on iNaturalist.",
    "Sec 5 & Fig 4: norm artifact and the 61.05% FPR95 gain from normalization",
    function (g) {
      var els = [];
      /* left panel: unnormalized, backwards ordering */
      els.push(TX(g, 250, 118, "raw features: BACKWARDS", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" }));
      els.push(S("line", { x1: 90, y1: 300, x2: 420, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g));
      els.push(TX(g, 420, 320, "r_k", { "font-size": 13, fill: C.dim }));
      els.push(S("path", { d: "M120,300 C160,298 165,180 200,182 C235,184 240,298 280,300", fill: C.dim, opacity: 0.5 }, g));
      els.push(S("path", { d: "M220,300 C265,296 270,140 310,142 C350,144 355,296 400,300", fill: C.blue, opacity: 0.55 }, g));
      els.push(TX(g, 196, 168, "OOD", { "font-size": 13, "text-anchor": "middle", fill: C.sub, "font-weight": 700 }));
      els.push(TX(g, 358, 150, "ID", { "font-size": 13, "text-anchor": "middle", fill: C.blue, "font-weight": 700 }));
      els.push(TX(g, 250, 344, "ID norms are larger -> ID looks FARther", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim }));
      /* right panel: normalized, correct ordering */
      els.push(TX(g, 700, 118, "L2-normalized: correct", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      els.push(S("line", { x1: 540, y1: 300, x2: 870, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g));
      els.push(TX(g, 870, 320, "r_k", { "font-size": 13, fill: C.dim }));
      els.push(S("path", { d: "M570,300 C610,298 615,150 650,152 C685,154 690,298 730,300", fill: C.blue, opacity: 0.55 }, g));
      els.push(S("path", { d: "M700,300 C740,296 745,178 780,180 C815,182 820,296 860,300", fill: C.dim, opacity: 0.5 }, g));
      els.push(TX(g, 650, 138, "ID", { "font-size": 13, "text-anchor": "middle", fill: C.blue, "font-weight": 700 }));
      els.push(TX(g, 782, 164, "OOD", { "font-size": 13, "text-anchor": "middle", fill: C.sub, "font-weight": 700 }));
      els.push(TX(g, 700, 344, "direction only: ID is closer, OOD is farther", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 60, 392, "Same distance rule - normalization alone flips the whole ranking the right way.", { "font-size": 14.5, "font-weight": 700, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "FPR95 improvement, average" },
        { x: 530, c: C.orange, label: "iNaturalist FPR95, raw" },
        { x: 800, c: C.blue, label: "iNaturalist FPR95, normalized" }
      ]);
      return {
        update: function (tt) {
          stagger(els, clamp(tt * 1.6, 0, 1));
          cnt.set(["61.05%", "~98", "~30"]);
        }
      };
    });

  /* ============ scene 4 — CIFAR-10 benchmark ============ */
  step("On the standard CIFAR-10 benchmark (SVHN / LSUN / iSUN / Textures / Places365 as OOD), the score wins under both encoders. KNN with plain cross-entropy already beats Mahalanobis, 29.15 vs 37.94 average FPR95 - non-parametric beats parametric. Swap in supervised-contrastive embeddings (KNN+) and it beats the best prior method SSD+ by 5.45 points: 11.07 vs 16.52, a 32.99% relative error reduction, while ID accuracy even improves to 95.07%.",
    "Table 1: CIFAR-10 average FPR95 / AUROC; Table 2: hard-OOD sets, KNN+ wins all",
    function (g) {
      var els = [];
      var rows = [
        { lab: "MSP", v: 57.67, col: C.dim },
        { lab: "Mahalanobis", v: 37.94, col: C.dim },
        { lab: "KNN (CE)", v: 29.15, col: C.blue },
        { lab: "CSI", v: 24.16, col: C.blue },
        { lab: "SSD+", v: 16.52, col: C.orange },
        { lab: "KNN+ (SupCon)", v: 11.07, col: C.teal }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push(barRow(g, 260, 142 + i * 42, 520, rows[i], 520 / 57.67, rows[i].col));
      }
      els.push(TX(g, 260, 114, "CIFAR-10 average FPR95, % (lower is better)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 60, 400, "Same ResNet-18, same features; KNN+ also wins every hard-OOD set (21.52 vs 29.86 on LSUN-FIX).", { "font-size": 13.5, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "KNN+ avg FPR95" },
        { x: 530, c: C.orange, label: "relative error cut vs SSD+" },
        { x: 800, c: C.blue, label: "KNN+ ID accuracy" }
      ]);
      return {
        update: function (tt) {
          for (var k = 0; k < bars.length; k++) bars[k].set(clamp(tt * 1.3 - k * 0.06, 0, 1));
          stagger(els, clamp(tt * 1.6, 0, 1));
          cnt.set(["11.07", "32.99%", "95.07%"]);
        }
      };
    });

  /* ============ scene 5 — headline: ImageNet-1k ============ */
  step("Headline result at scale. On ImageNet-1k against iNaturalist, SUN, Places and Textures, KNN+ cuts average FPR95 from SSD+'s 63.24 to 38.47 - a 24.77-point reduction, with AUROC up from 80.09 to 90.91 - while costing LESS time: 10.47 ms per image vs SSD+'s 28.31 ms. Sampling only 1% of the training embeddings (10 per class) keeps 39.18 at 7.04 ms, the same as a plain forward pass. Adding ReAct on top reaches 26.45 (Table 6).",
    "Table 4 (ImageNet-1k, MOS), Table 6 (ReAct); Fig 2 (k and alpha sampling)",
    function (g) {
      var els = [];
      els.push(TX(g, 60, 118, "ImageNet-1k vs 4 OOD sets: iNaturalist, SUN, Places, Textures", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      /* left group: avg FPR95 */
      els.push(TX(g, 90, 156, "average FPR95 (%)", { "font-size": 13.5, fill: C.sub, "font-weight": 700 }));
      els.push(TX(g, 90, 186, "SSD+", { "font-size": 13, fill: C.sub }));
      els.push(S("rect", { x: 90, y: 194, width: 300, height: 24, rx: 4, fill: C.red, opacity: 0.85 }, g));
      els.push(TX(g, 398, 211, "63.24", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 90, 246, "KNN+", { "font-size": 13, fill: C.sub }));
      els.push(S("rect", { x: 90, y: 254, width: 182, height: 24, rx: 4, fill: C.teal, opacity: 0.9 }, g));
      els.push(TX(g, 280, 271, "38.47", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 90, 306, "KNN+ α=1%", { "font-size": 13, fill: C.sub }));
      els.push(S("rect", { x: 90, y: 314, width: 186, height: 24, rx: 4, fill: C.teal, opacity: 0.5 }, g));
      els.push(TX(g, 284, 331, "39.18", { "font-size": 14, "font-weight": 700, fill: C.sub }));
      els.push(TX(g, 480, 240, "−24.77 pts", { "font-size": 22, "font-weight": 800, fill: C.orange, "text-anchor": "middle" }));
      els.push(TX(g, 480, 264, "AUROC 80.09 → 90.91", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      /* right group: inference time */
      els.push(TX(g, 600, 156, "inference (ms / image)", { "font-size": 13.5, fill: C.sub, "font-weight": 700 }));
      els.push(TX(g, 600, 186, "SSD+", { "font-size": 13, fill: C.sub }));
      els.push(S("rect", { x: 600, y: 194, width: 255, height: 24, rx: 4, fill: C.red, opacity: 0.85 }, g));
      els.push(TX(g, 862, 211, "28.31", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 600, 246, "KNN+", { "font-size": 13, fill: C.sub }));
      els.push(S("rect", { x: 600, y: 254, width: 94, height: 24, rx: 4, fill: C.teal, opacity: 0.9 }, g));
      els.push(TX(g, 702, 271, "10.47", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 600, 306, "KNN+ α=1%", { "font-size": 13, fill: C.sub }));
      els.push(S("rect", { x: 600, y: 314, width: 63, height: 24, rx: 4, fill: C.teal, opacity: 0.5 }, g));
      els.push(TX(g, 671, 331, "7.04", { "font-size": 14, "font-weight": 700, fill: C.sub }));
      els.push(TX(g, 60, 384, "α=1% = 10 images/class: same detection power at plain-classifier speed. +ReAct -> 26.45 FPR95.", { "font-size": 13.5, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "FPR95 points cut vs SSD+" },
        { x: 530, c: C.teal, label: "KNN+ avg FPR95" },
        { x: 800, c: C.blue, label: "ms/image, α=1%" }
      ]);
      return {
        update: function (tt) {
          stagger(els, clamp(tt * 1.6, 0, 1));
          cnt.set(["24.77", "38.47", "7.04"]);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "12px";
    root.style.padding = "10px 10px 8px";
    root.style.boxShadow = "0 2px 18px rgba(0,0,0,0.45)";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 24, 54, "KNN OOD Detection with Deep Nearest Neighbors", {
      "font-size": 28, "font-weight": 800, fill: C.ink
    });
    TX(svg, 24, 84, "Sun et al. (ICML 2022) - a non-parametric OOD score: minus the k-th NN distance of normalized features", {
      "font-size": 15, fill: C.sub
    });
    S("line", { x1: 24, y1: 496, x2: 936, y2: 496, stroke: C.line }, svg);
    var capTx = null, indTx = null, btnPrev, btnPause, btnNext;
    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var ft = TX(g, 24, 522, st.footer, { "font-size": 14.5, fill: C.dim });
      var scene = st.build(g);
      return { g: g, scene: scene, st: st, ft: ft };
    });
    var DUR = 2600, HOLD = 500;
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    function mkBtn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      return b;
    }
    btnPrev = mkBtn("Prev"); btnPause = mkBtn("Pause"); btnNext = mkBtn("Next");
    capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13.5px;line-height:1.4;";
    indTx = document.createElement("span");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(btnPrev); bar.appendChild(btnPause); bar.appendChild(btnNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);
    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].scene.update(clamp(state.t, 0, 1));
      scenes[state.idx].ft.setAttribute("opacity", 1);
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      btnPause.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }
    btnPrev.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnNext.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnPause.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };
    state.raf = requestAnimationFrame(tick);
    render();
    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();