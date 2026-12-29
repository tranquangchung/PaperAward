/* assets/anim/pyramid-match-kernel-iccv2005.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/dpr-emnlp2020.js (word2vec/glove/longformer lineage).
 * Usage: <script src="assets/anim/pyramid-match-kernel-iccv2005.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }
  /* rounded chip with centered text; returns the chip rect */
  function chip(g, x, y, w, h, fill, stroke, label, lsize, lcol) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: fill, stroke: stroke || C.line }, g);
    TX(g, x + w / 2, y + h / 2 + (lsize || 14) * 0.36, label, {
      "font-size": lsize || 14, fill: lcol || C.ink, "text-anchor": "middle", "font-weight": 700
    });
    return r;
  }
  /* deterministic wobble so scatter looks organic without a RNG */
  function wob(i, k) { return Math.sin(i * 12.9898 + k * 78.233) * 43758.5453 % 1; }

  /* ================= scene 1 — the problem: two unordered bags ================= */
  step(
    "After local feature detection an image is an unordered set of descriptors: image A gives 153 PCA-SIFT points on average on ETH-80, image B up to 4,118 on Caltech-101. No ordering, unequal counts, clutter everywhere — and the optimal correspondence matching is exponential in the worst case.",
    "The problem: unordered variable-size feature sets; exact matching is exponential",
    function (g) {
      TX(g, 60, 126, "IMAGE A → FEATURE SET", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      S("rect", { x: 60, y: 140, width: 300, height: 180, fill: "#121a24", stroke: C.line }, g);
      var ya = [[100, 170], [150, 200], [210, 165], [260, 230], [180, 260], [300, 190], [120, 290], [240, 300]];
      var da = [], i;
      for (i = 0; i < ya.length; i++) da.push(dot(g, ya[i][0], ya[i][1], 5, C.blue));
      TX(g, 560, 126, "IMAGE B → FEATURE SET", { "font-size": 14, fill: C.red, "font-weight": 700 });
      S("rect", { x: 560, y: 140, width: 340, height: 180, fill: "#121a24", stroke: C.line }, g);
      var yb = [[600, 165], [640, 210], [690, 175], [730, 240], [780, 190], [830, 260], [870, 170], [620, 280], [680, 300], [760, 300], [850, 300], [700, 155], [800, 160], [660, 250]];
      var db = [], i;
      for (i = 0; i < yb.length; i++) db.push(dot(g, yb[i][0], yb[i][1], 5, C.red));
      TX(g, 450, 235, "no ordering", { "font-size": 15, fill: C.dim, "text-anchor": "middle", "font-weight": 700 });
      var note = TX(g, 60, 352, "exact bipartite matching: exponential in the worst case", { "font-size": 15, fill: C.sub });
      var note2 = TX(g, 60, 380, "match kernel O(dm²) • Bhattacharyya O(dm³) • KL kernels need a density model", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "exact optimal matching" },
        { x: 480, c: C.orange, label: "match kernel cost" },
        { x: 780, c: C.orange, label: "Bhattacharyya kernel cost" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < da.length; i++) da[i].setAttribute("opacity", e > 0.05 * i ? 1 : 0);
          for (i = 0; i < db.length; i++) db[i].setAttribute("opacity", e > 0.25 + 0.03 * i ? 1 : 0);
          note.setAttribute("opacity", e > 0.6 ? 1 : 0);
          note2.setAttribute("opacity", e > 0.75 ? 1 : 0);
          ctr.set([e > 0.5 ? "exp" : "—", e > 0.65 ? "O(dm²)" : "—", e > 0.8 ? "O(dm³)" : "—"]);
        }
      };
    });

  /* ================= scene 2 — build the histogram pyramid ================= */
  step(
    "The feature map Ψ hashes one set into a pyramid of histograms: bins of side 2⁰ at the finest level put every feature in its own bin, side 2¹ next, and so on up to level L = ⌈log₂ D⌉ where a single bin holds everything. Only O(m log D) nonzero entries are stored.",
    "Step 2: Ψ(x) = [H⁻¹, H⁰, …, Hᴸ] — bins double in size at every level",
    function (g) {
      TX(g, 60, 122, "ONE SET → HISTOGRAMS WITH DOUBLING BINS", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var px = [80, 110, 170, 240, 300, 380, 470, 560, 650, 720, 770];
      var rows = [], i, j;
      for (j = 0; j < 3; j++) {
        var y = 150 + j * 62, bw = 20 * Math.pow(2, j);
        var grp = [];
        for (var x = 60; x <= 800; x += bw) {
          grp.push(S("line", { x1: x, y1: y - 16, x2: x, y2: y + 16, stroke: C.line, "stroke-width": 1 }, g));
        }
        for (i = 0; i < px.length; i++) grp.push(dot(g, px[i], y, 5, j === 0 ? C.blue : (j === 1 ? C.teal : C.orange)));
        rows.push(grp);
        TX(g, 830, y + 5, "2" + (j === 0 ? "⁰" : j === 1 ? "¹" : "²"), { "font-size": 15, fill: C.sub });
      }
      TX(g, 60, 348, "Ψ(x) = [H⁻¹(x), H⁰(x), …, Hᴸ(x)],   L = ⌈log₂ D⌉", { "font-size": 16, fill: C.ink });
      var note = TX(g, 60, 380, "finest level: every point in its own bin  •  coarsest level: one bin for all", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "bin side, level 0" },
        { x: 480, c: C.teal, label: "bin side, level 1" },
        { x: 780, c: C.orange, label: "bin side, level 2" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), j, i;
          for (j = 0; j < 3; j++) {
            var f = clamp(e * 3 - j, 0, 1);
            for (i = 0; i < rows[j].length; i++) rows[j][i].setAttribute("opacity", f > 0.02 * i ? 1 : 0);
          }
          note.setAttribute("opacity", e > 0.85 ? 1 : 0);
          ctr.set([e > 0.3 ? "1" : "—", e > 0.55 ? "2" : "—", e > 0.8 ? "4" : "—"]);
        }
      };
    });

  /* ================= scene 3 — match level by level (Figure 2 numbers) ================= */
  step(
    "Two features are matched the moment they share a bin. Level 0 matches 2 pairs (I₀ = 2); level 1 adds 2 more (I₁ = 4); level 2 adds 1 (I₂ = 5). Subtracting successive intersections, N = (2, 2, 1), credits every pair exactly once at its finest agreement.",
    "Step 3–4: I = 2, 4, 5 per level → new matches N = 2, 2, 1 (paper's Figure 2)",
    function (g) {
      TX(g, 60, 122, "MATCH LEVEL BY LEVEL — FIRST SHARED BIN WINS", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      /* 5 pairs; pair p matches at level pl(p) */
      var pairLvl = [0, 0, 1, 1, 2];
      var rowEls = [[], [], []], i, j;
      for (j = 0; j < 3; j++) {
        var y = 160 + j * 74;
        rowEls[j].push(TX(g, 60, y + 5, "level " + j, { "font-size": 15, fill: C.dim }));
        for (i = 0; i < 5; i++) {
          var py = y - 24 + i * 12;
          rowEls[j].push(dot(g, 200, py, 4, C.blue));
          rowEls[j].push(dot(g, 360, py, 4, C.red));
          if (pairLvl[i] <= j) {
            var isNew = pairLvl[i] === j;
            rowEls[j].push(S("line", {
              x1: 208, y1: py, x2: 352, y2: py,
              stroke: isNew ? C.teal : C.gray, "stroke-width": 2,
              "stroke-dasharray": isNew ? "5 4" : "none"
            }, g));
          }
        }
        rowEls[j].push(chip(g, 560, y - 20, 130, 38, "#121a24", C.line, "I" + (j === 0 ? "₀" : j === 1 ? "₁" : "₂") + " = " + (j === 0 ? 2 : j === 1 ? 4 : 5), 15, C.ink));
        rowEls[j].push(chip(g, 720, y - 20, 150, 38, "#123528", C.teal, "N" + (j === 0 ? "₀" : j === 1 ? "₁" : "₂") + " = " + ["2", "2", "1"][j], 14, C.teal));
      }
      TX(g, 60, 372, "Nᵢ = I(Hⁱ(y), Hⁱ(z)) − I(Hⁱ⁻¹(y), Hⁱ⁻¹(z))", { "font-size": 16, fill: C.ink });
      var note = TX(g, 60, 400, "each pair is credited once — at the finest bin where it agrees", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "matches at finest level" },
        { x: 480, c: C.blue, label: "intersections at coarsest" },
        { x: 780, c: C.teal, label: "pairs credited once" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), j, i;
          for (j = 0; j < 3; j++) {
            var f = clamp(e * 3 - j, 0, 1);
            for (i = 0; i < rowEls[j].length; i++) rowEls[j][i].setAttribute("opacity", f > 0.03 * i ? 1 : 0);
          }
          note.setAttribute("opacity", e > 0.85 ? 1 : 0);
          ctr.set([e > 0.3 ? "2" : "—", e > 0.6 ? "5" : "—", e > 0.85 ? "5" : "—"]);
        }
      };
    });

  /* ================= scene 4 — weighted sum: 3.25 ================= */
  step(
    "New matches are weighted by bin size: w = 1/2ⁱ, because a level-i bin spans up to 2ⁱ√d (its diagonal), so a match there only guarantees closeness at that coarser scale. On the paper's example the contributions are 2×1 = 2.0, 2×½ = 1.0 and 1×¼ = 0.25, giving K̃ = 3.25 before normalization.",
    "Step 5: weight by 1/2ⁱ and sum — the example scores 3.25",
    function (g) {
      TX(g, 60, 126, "WEIGHTED SUM OF NEW MATCHES", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      TX(g, 60, 156, "K̃ = Σ wᵢ·Nᵢ,   wᵢ = 1/2ⁱ", { "font-size": 16, fill: C.ink });
      var contrib = [2, 1, 0.25], labs = ["N₀ · w = 1", "N₁ · w = ½", "N₂ · w = ¼"];
      var vals = ["2×1 = 2.0", "2×½ = 1.0", "1×¼ = 0.25"];
      var ybase = 360, scaleY = 80, bars = [], tops = [], i;
      for (i = 0; i < 3; i++) {
        bars.push(S("rect", { x: 140 + i * 160, y: ybase, width: 70, height: 0, fill: i === 0 ? C.teal : i === 1 ? C.blue : C.orange, rx: 4 }, g));
        tops.push(TX(g, 175 + i * 160, ybase - contrib[i] * scaleY - 8, vals[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }));
        TX(g, 175 + i * 160, 384, labs[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 100, y1: ybase, x2: 620, y2: ybase, stroke: C.line, "stroke-width": 2 }, g);
      var kchip = chip(g, 700, 180, 200, 48, "#123528", C.teal, "K̃ = 3.25", 20, C.teal);
      var note = TX(g, 700, 268, "fine matches worth most,", { "font-size": 15, fill: C.sub });
      var note2 = TX(g, 700, 292, "coarse ones still count", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "kernel value K̃ (example)" },
        { x: 480, c: C.orange, label: "weight per level" },
        { x: 780, c: C.blue, label: "intersections I₀, I₁, I₂" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var f = clamp(e * 2.4 - i * 0.5, 0, 1);
            var h = contrib[i] * scaleY * f;
            bars[i].setAttribute("height", h); bars[i].setAttribute("y", ybase - h);
            tops[i].setAttribute("opacity", f > 0.9 ? 1 : 0);
          }
          kchip.setAttribute("opacity", e > 0.7 ? 1 : 0);
          note.setAttribute("opacity", e > 0.8 ? 1 : 0);
          note2.setAttribute("opacity", e > 0.88 ? 1 : 0);
          ctr.set([e > 0.7 ? "3.25" : "—", e > 0.5 ? "1/2ⁱ" : "—", e > 0.3 ? "2, 4, 5" : "—"]);
        }
      };
    });

  /* ================= scene 5 — tracks the optimum, ignores clutter ================= */
  step(
    "Simulation over 10,000 random 2-D set comparisons: with equal sizes the pyramid match and the L1 embedding both stay under 9% from the optimal matching. With unequal sizes the pyramid keeps tracking the optimum (still < 9%) while L1 — which forces every point to match something — reaches 400% average error.",
    "Figure 3: < 9% from optimal matching, even when set sizes differ",
    function (g) {
      TX(g, 60, 122, "10,000 RANDOM SET PAIRS vs THE LP OPTIMUM", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var ybase = 310, i, j;
      S("rect", { x: 60, y: 140, width: 380, height: 190, fill: "#121a24", stroke: C.line }, g);
      S("rect", { x: 520, y: 140, width: 380, height: 190, fill: "#121a24", stroke: C.line }, g);
      TX(g, 250, 132, "equal sizes (100 pts)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 710, 132, "unequal sizes (5–100 pts)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      function curve(x0, i, n) { var t = i / (n - 1); return [x0 + t * 360, ybase - 150 * Math.pow(t, 1.6)]; }
      var N = 18, groups = [[], []], i2, j2;
      for (j2 = 0; j2 < 2; j2++) {
        var x0 = j2 === 0 ? 60 : 520;
        for (i2 = 0; i2 < N; i2++) {
          var c = curve(x0, i2, N);
          groups[j2].push(dot(g, c[0], c[1], 3, C.red));
          groups[j2].push(dot(g, c[0] + wob(i2, j2) * 8, c[1] + wob(i2, j2 + 3) * 8, 3, C.blue));
          if (j2 === 0) groups[0].push(dot(g, c[0] + wob(i2, 5) * 12, c[1] + wob(i2, 9) * 12, 3, C.gray));
          else groups[1].push(dot(g, c[0] + wob(i2, 5) * 10, Math.max(152, c[1] - 24 - 90 * Math.abs(wob(i2, 9))), 3, C.gray));
        }
      }
      var lab1 = TX(g, 250, 352, "pyramid & L1: < 9% off optimal", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var lab2 = TX(g, 620, 352, "pyramid: < 9% off", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var lab3 = TX(g, 800, 352, "L1: 400% off", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "pyramid deviation, both regimes" },
        { x: 480, c: C.red, label: "L1 deviation, unequal sizes" },
        { x: 780, c: C.blue, label: "set comparisons run" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k, j3;
          for (j3 = 0; j3 < 2; j3++) {
            for (k = 0; k < groups[j3].length; k++) {
              groups[j3][k].setAttribute("opacity", e > 0.6 * (k / groups[j3].length) ? 1 : 0);
            }
          }
          lab1.setAttribute("opacity", e > 0.7 ? 1 : 0);
          lab2.setAttribute("opacity", e > 0.8 ? 1 : 0);
          lab3.setAttribute("opacity", e > 0.88 ? 1 : 0);
          ctr.set([e > 0.5 ? "<9%" : "—", e > 0.7 ? "400%" : "—", e > 0.9 ? "10,000" : "—"]);
        }
      };
    });

  /* ================= scene 6 — headline results ================= */
  step(
    "Headline: on ETH-80 the pyramid match kernel reaches 83% with 153 PCA-SIFT points (T = 8) where polynomial-time kernels needed 74% at 40 features; on cluttered Caltech-101 it gets 43% versus 1% chance at 0.05 s per image match — all at O(T dm log D), linear in features.",
    "ETH-80 83% • Caltech-101 43% vs 1% chance • 0.05 s per image • linear in features",
    function (g) {
      TX(g, 60, 122, "ETH-80: CROSS-VALIDATED RECOGNITION ACCURACY", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var acc = [74, 85, 83, 73];
      var names = ["match [25]", "Bhattach. [12]", "PMK T=8", "PMK"];
      var subs = ["40 SIFT", "120 pts", "153 pts", "40 pts"];
      var cols = [C.gray, C.orange, C.teal, C.blue];
      var ybase = 340, scaleY = 6, bars = [], tops = [], i;
      for (i = 0; i < 4; i++) {
        var x = 90 + i * 130;
        bars.push(S("rect", { x: x, y: ybase, width: 60, height: 0, fill: cols[i], rx: 4 }, g));
        tops.push(TX(g, x + 30, ybase - (acc[i] - 55) * scaleY - 8, acc[i] + "%", { "font-size": 16, fill: i === 2 ? C.teal : C.ink, "text-anchor": "middle", "font-weight": 800 }));
        TX(g, x + 30, 366, names[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + 30, 386, subs[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: ybase, x2: 600, y2: ybase, stroke: C.line, "stroke-width": 2 }, g);
      var c1 = chip(g, 640, 150, 280, 42, "#123528", C.teal, "Caltech-101: 43% vs 1% chance", 15, C.teal);
      var c2 = chip(g, 640, 204, 280, 42, "#123528", C.teal, "0.05 s per image match", 15, C.teal);
      var c3 = chip(g, 640, 258, 280, 42, "#16202b", C.blue, "O(T dm log D): linear in m", 15, C.ink);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ETH-80, PMK with 153 points" },
        { x: 480, c: C.teal, label: "Caltech-101 recognition" },
        { x: 780, c: C.blue, label: "time per image match" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 4; i++) {
            var f = clamp(e * 2.6 - i * 0.45, 0, 1);
            var h = (acc[i] - 55) * scaleY * f;
            bars[i].setAttribute("height", h); bars[i].setAttribute("y", ybase - h);
            tops[i].setAttribute("opacity", f > 0.9 ? 1 : 0);
          }
          c1.setAttribute("opacity", e > 0.55 ? 1 : 0);
          c2.setAttribute("opacity", e > 0.7 ? 1 : 0);
          c3.setAttribute("opacity", e > 0.85 ? 1 : 0);
          ctr.set([e > 0.5 ? "83%" : "—", e > 0.65 ? "43%" : "—", e > 0.8 ? "0.05 s" : "—"]);
        }
      };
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
    TX(svg, 40, 54, "PYRAMID MATCH KERNEL: SETS COMPARED AS HISTOGRAM PYRAMIDS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hash both feature sets into histograms with doubling bins: fine matches count most, coarse ones are fallbacks", { "font-size": 16, fill: C.sub });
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