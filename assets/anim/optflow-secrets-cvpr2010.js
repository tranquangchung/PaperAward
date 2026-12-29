/* optflow-secrets-cvpr2010 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/intriguing-iclr2014.js.
 * Usage: <script src="assets/anim/optflow-secrets-cvpr2010.js"></script>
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

  function arrowMarker(g, id, color) {
    var defs = S("defs", null, g);
    var mk = S("marker", { id: id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: color }, mk);
  }

  /* one flow-vector arrow (color-coded like the paper's flow maps) */
  function fvec(parent, x, y, dx, dy, color, w) {
    var g = S("g", null, parent);
    S("line", { x1: x, y1: y, x2: x + dx, y2: y + dy, stroke: color, "stroke-width": w || 2.5, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(dy, dx);
    var hx = x + dx, hy = y + dy, s = 5;
    S("path", {
      d: "M " + hx + " " + hy +
         " L " + (hx - s * Math.cos(ang - 0.5)) + " " + (hy - s * Math.sin(ang - 0.5)) +
         " L " + (hx - s * Math.cos(ang + 0.5)) + " " + (hy - s * Math.sin(ang + 0.5)) + " z",
      fill: color
    }, g);
    return g;
  }

  /* ============ scene 1 — the classical pipeline, fully specified ============ */
  step("Optical flow = dense per-pixel motion (u,v). The 'classical' recipe minimizes a data term plus smoothness over a pyramid — but for decades nobody knew which ingredients actually mattered.",
    "ROF 20:1 · pyramid top 20–30 px · 10 warping steps/level · GNC · 5×5 MF · λ = 5",
    function (g) {
      arrowMarker(g, "arrS1", C.dim);
      /* two frames with motion */
      S("rect", { x: 70, y: 130, width: 120, height: 92, rx: 8, fill: "#1a222c", stroke: C.grey, "stroke-width": 1.5 }, g);
      S("rect", { x: 108, y: 152, width: 120, height: 92, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      TX(g, 78, 248, "I₁", { "font-size": 15, "font-weight": 700, fill: C.sub });
      TX(g, 216, 268, "I₂ warped by (u,v)", { "font-size": 13, fill: C.dim });
      fvec(g, 140, 176, 34, 0, C.teal, 3);
      fvec(g, 140, 200, 22, 8, C.teal, 3);
      TX(g, 70, 300, "estimate u,v so colors match", { "font-size": 14, fill: C.sub });
      /* pipeline chips */
      var chips = ["ROF\n20:1", "pyramid", "warp +\nderivatives", "solve Eq.(1)\n+ GNC", "5×5 MF\n×10 steps"];
      var cx = 330, i, y0 = 130;
      for (i = 0; i < chips.length; i++) {
        var chip = S("g", { opacity: 0 }, g);
        S("rect", { x: cx, y: y0 + i * 46, width: 210, height: 38, rx: 9, fill: "#16202b", stroke: i === 4 ? C.teal : C.line, "stroke-width": i === 4 ? 2 : 1.5 }, chip);
        var lines = chips[i].split("\n");
        TX(chip, cx + 105, y0 + i * 46 + (lines.length > 1 ? 16 : 24), lines[0], { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: i === 4 ? C.teal : C.ink });
        if (lines.length > 1) TX(chip, cx + 105, y0 + i * 46 + 32, lines[1], { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        if (i < chips.length - 1) S("path", { d: "M " + (cx + 105) + " " + (y0 + i * 46 + 38) + " L " + (cx + 105) + " " + (y0 + (i + 1) * 46 - 4), stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arrS1)", fill: "none" }, chip);
        chips[i] = chip;
      }
      var note = TX(g, 600, 150, "Every 'secret' in the", { "font-size": 15, fill: C.orange, opacity: 0 });
      var note2 = TX(g, 600, 172, "literature gets ablated —", { "font-size": 15, fill: C.orange, opacity: 0 });
      var note3 = TX(g, 600, 194, "one change at a time,", { "font-size": 15, fill: C.orange, opacity: 0 });
      var note4 = TX(g, 600, 216, "Wilcoxon p < 0.05.", { "font-size": 15, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "warping steps per level" },
        { x: 480, c: C.teal, label: "median filter size (px)" },
        { x: 780, c: C.orange, label: "λ, chosen from [1,3,5,8,10]" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < chips.length; k++) chips[k].setAttribute("opacity", clamp(t * 3 - k * 0.4, 0, 1));
          var nOp = clamp(t * 3 - 1.6, 0, 1);
          note.setAttribute("opacity", nOp); note2.setAttribute("opacity", nOp);
          note3.setAttribute("opacity", clamp(t * 3 - 1.7, 0, 1)); note4.setAttribute("opacity", clamp(t * 3 - 1.8, 0, 1));
          ctr.set([String(Math.round(10 * ease(clamp(t * 3, 0, 1)))), Math.round(5 * ease(clamp(t * 3 - 0.8, 0, 1))) + "×5", String(Math.round(5 * ease(clamp(t * 3 - 1.6, 0, 1))))]);
        }
      };
    });

  /* ============ scene 2 — penalty functions: robustness vs optimizer traps ============ */
  step("The penalty ρ decides how outliers are forgone. Charbonnier (convex) beats Lorentzian; generalized Charbonnier (x²+ε²)^a with a = 0.45 is slightly non-convex and significantly better (p = 0.0156); a = 0.25 gains nothing.",
    "ρ(x): x² · √(x²+ε²) · log(1+x²/2σ²) · (x²+ε²)^a — Figure 1",
    function (g) {
      /* axes */
      S("line", { x1: 90, y1: 350, x2: 470, y2: 350, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 90, y1: 350, x2: 90, y2: 130, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 466, 372, "residual x", { "font-size": 13, fill: C.dim });
      TX(g, 60, 128, "ρ(x)", { "font-size": 13, fill: C.dim });
      /* schematic curves: quadratic steep, charbonnier medium, lorentzian flat-ish, gc-0.45 between */
      var curves = [
        { d: "M 100 348 C 160 340 220 250 260 140", c: C.red, lab: "x² (HS)" },
        { d: "M 100 346 C 170 330 250 270 460 236", c: C.teal, lab: "√(x²+ε²)" },
        { d: "M 100 344 C 180 320 260 288 460 274", c: C.orange, lab: "log(1+x²/2σ²)" },
        { d: "M 100 347 C 165 334 245 262 460 214", c: C.purple, lab: "(x²+ε²)^0.45" }
      ];
      var paths = [], i;
      for (i = 0; i < curves.length; i++) {
        var p = S("path", { d: curves[i].d, stroke: curves[i].c, "stroke-width": 2.5, fill: "none", opacity: 0 }, g);
        var l = TX(g, 480, 150 + i * 26, curves[i].lab, { "font-size": 14, fill: curves[i].c, opacity: 0 });
        paths.push({ p: p, l: l });
      }
      TX(g, 96, 384, "flatter = robust to outliers, but more local minima", { "font-size": 13, fill: C.dim, opacity: 0.9 });
      var right = [
        TX(g, 640, 150, "Training EPE (Table 3):", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }),
        TX(g, 640, 180, "Charbonnier baseline   0.298", { "font-size": 14, fill: C.sub, opacity: 0 }),
        TX(g, 640, 204, "GC a=0.45 (λ=3)        0.292  p=0.0156 ✓", { "font-size": 14, fill: C.teal, opacity: 0 }),
        TX(g, 640, 228, "GC a=0.25 (λ=0.7)     0.298  p=1.0", { "font-size": 14, fill: C.dim, opacity: 0 }),
        TX(g, 640, 252, "Classic++ (best combo) 0.285  p=0.0078 ✓", { "font-size": 14, fill: C.orange, opacity: 0 })
      ];
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "GC-0.45 train EPE" },
        { x: 480, c: C.orange, label: "Classic++ train EPE" },
        { x: 780, c: C.purple, label: "non-convexity that pays off" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < paths.length; k++) {
            var f = ease(clamp(t * 3 - k * 0.35, 0, 1));
            paths[k].p.setAttribute("opacity", f);
            paths[k].l.setAttribute("opacity", clamp(t * 3 - 0.5 - k * 0.35, 0, 1));
          }
          for (var r = 0; r < right.length; r++) right[r].setAttribute("opacity", clamp(t * 3 - 0.8 - r * 0.3, 0, 1));
          ctr.set([(0.292 * ease(clamp(t * 3 - 1.2, 0, 1))).toFixed(3), (0.285 * ease(clamp(t * 3 - 1.6, 0, 1))).toFixed(3), "a=0.45"]);
        }
      };
    });

  /* ============ scene 3 — the median-filter paradox ============ */
  step("Removing the 5×5 median filter after each warping step is the ONE significant degradation: EPE 0.298 → 0.352 (p = 0.0078) — yet its energy under Eq.(1) is LOWER on every sequence. Outlier vectors fool the data term.",
    "Table 3: w/o MF 0.352 p=0.0078 · Table 4 + Fig 2: energy 449 vs 502 (×10⁶, RubberWhale)",
    function (g) {
      TX(g, 130, 128, "(a) WITH median filtering", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 560, 128, "(b) WITHOUT", { "font-size": 15, "font-weight": 700, fill: C.red });
      var panelA = S("g", null, g), panelB = S("g", null, g), i, j;
      S("rect", { x: 70, y: 140, width: 380, height: 190, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, panelA);
      S("rect", { x: 500, y: 140, width: 390, height: 190, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, panelB);
      var outliers = [];
      for (i = 0; i < 6; i++) for (j = 0; j < 4; j++) {
        var ax = 100 + i * 60, ay = 172 + j * 44;
        fvec(panelA, ax, ay, 26, 4, C.teal, 2.5);
        var bad = (i === 1 && j === 2) || (i === 4 && j === 1);
        var ov = bad ? fvec(panelB, 530 + i * 60, 172 + j * 44, -30, 26, C.red, 3)
                     : fvec(panelB, 530 + i * 60, 172 + j * 44, 26, 4, C.blue, 2.5);
        if (bad) outliers.push(ov);
      }
      TX(panelA, 260, 352, "clean field, energy 502, 387", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(panelB, 695, 352, "red = outliers, energy 449, 290", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var note = TX(g, 70, 396, "Lower energy, worse flow ⇒ the median filter is NOT optimizing Eq.(1) — it optimizes something else.", { "font-size": 15, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "baseline EPE (w/ MF)" },
        { x: 480, c: C.red, label: "EPE without MF" },
        { x: 780, c: C.orange, label: "p-value (Wilcoxon)" }
      ]);
      return {
        update: function (t) {
          var f = ease(clamp(t * 3, 0, 1));
          panelA.setAttribute("opacity", f);
          panelB.setAttribute("opacity", ease(clamp(t * 3 - 0.6, 0, 1)));
          for (var k = 0; k < outliers.length; k++) outliers[k].setAttribute("opacity", clamp(t * 3 - 1.4 - k * 0.2, 0, 1));
          note.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
          ctr.set([(0.298 * ease(clamp(t * 3 - 0.4, 0, 1))).toFixed(3), (0.298 + 0.054 * ease(clamp(t * 3 - 1.4, 0, 1))).toFixed(3), (0.0078 * ease(clamp(t * 3 - 1.8, 0, 1))).toFixed(4)]);
        }
      };
    });

  /* ============ scene 4 — Eq.(2) and why the median emerges ============ */
  step("Eq.(2): E_A = E(u,v) + λ₂‖u−û‖² + λ₃Σ|û−û′| over neighborhoods. One E_A-step on fixed neighbors ≈ median. Alternating Eqs.(4)–(7) yields the lowest Eq.(2) energy on every training sequence (Table 6), i.e. the new objective, not Eq.(1).",
    "Table 6 (Grove3, ×10⁶): Eq.(2) 2.976 vs 3.144 · Table 5: EPE 0.305, p=0.8125 (n.s.)",
    function (g) {
      TX(g, 70, 126, "A 5×5 neighborhood of û near one pixel u:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var vals = [2, 3, 1, 50, 2, 3, 2, 2, 4, 1, 2, 50, 2, 3, 2, 2, 3, 1, 2, 4, 2, 3, 2, 1, 2];
      var cells = [], i, x0 = 90, y0 = 142;
      for (i = 0; i < 25; i++) {
        var cxi = x0 + (i % 5) * 54, cyi = y0 + Math.floor(i / 5) * 42;
        var big = vals[i] >= 50;
        S("rect", { x: cxi, y: cyi, width: 48, height: 36, rx: 6, fill: big ? "#2a1620" : "#16202b", stroke: big ? C.red : C.line, "stroke-width": 1.5 }, g);
        cells.push(TX(g, cxi + 24, cyi + 25, String(vals[i]), { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: big ? C.red : C.sub }));
      }
      var med = TX(g, 200, 380, "median = 2", { "font-size": 22, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 200, 402, "outliers 50 cannot move it", { "font-size": 13, fill: C.dim });
      var eqs = [
        TX(g, 430, 150, "E_A(u,v;û) = E(u,v) + λ₂‖u − û‖² + λ₃ Σ |û − û′|", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 }),
        TX(g, 430, 190, "E_A-step ≈ median(Neighbors(û⁰) ∪ {u})   (Eq. 4)", { "font-size": 15, fill: C.teal, opacity: 0 }),
        TX(g, 430, 218, "û⁽¹⁾ ≈ median(N⁽⁰⁾ ∪ {û⁰})                (Eq. 5)", { "font-size": 15, fill: C.teal, opacity: 0 }),
        TX(g, 430, 258, "alternate Eq.(4) ×5  ↔  Eq.(6)(7) ×10 steps/level", { "font-size": 15, fill: C.sub, opacity: 0 }),
        TX(g, 430, 286, "λ₂: 10⁻⁴ → 10² (coarse → fine consistency)", { "font-size": 15, fill: C.sub, opacity: 0 }),
        TX(g, 430, 326, "Result: LOWEST energy of all variants under the original Eq.(1).", { "font-size": 15, "font-weight": 700, fill: C.orange, opacity: 0 })
      ];
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "Eq.(2) energy, Grove3 (×10⁶)" },
        { x: 480, c: C.blue, label: "Classic-C energy, Grove3 (×10⁶)" },
        { x: 780, c: C.orange, label: "EPE change vs baseline" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < eqs.length; k++) eqs[k].setAttribute("opacity", clamp(t * 3 - 0.5 - k * 0.4, 0, 1));
          med.setAttribute("opacity", clamp(t * 3 - 1, 0, 1));
          ctr.set([(2.976 * ease(clamp(t * 3 - 0.8, 0, 1))).toFixed(3), (3.144 * ease(clamp(t * 3 - 1.4, 0, 1))).toFixed(3), "+" + (0.007 * ease(clamp(t * 3 - 1.8, 0, 1))).toFixed(3) + " n.s."]);
        }
      };
    });

  /* ============ scene 5 — weighted non-local, the rifle stays sharp ============ */
  step("Eq.(8): add Σ w·|û−û′| over non-local neighborhoods; weights Eq.(9) combine position (σ₁=7, Lab), appearance and occlusion votes o′/o. Eq.(10) solves it as a weighted median. Thin structures survive: the rifle is no longer over-smoothed.",
    "Eqs.(8)–(10): Sobel-dilated boundary → 15×15 weighted window · p=0.8203 vs full NL (Table 7)",
    function (g) {
      arrowMarker(g, "arrS5", C.dim);
      TX(g, 90, 126, "(a) Classic++ — smoothness wins", { "font-size": 15, "font-weight": 700, fill: C.sub });
      TX(g, 540, 126, "(b) Classic+NL — Eq.(9) weights", { "font-size": 15, "font-weight": 700, fill: C.teal });
      /* blurry rifle (a): fat grey blob */
      S("ellipse", { cx: 210, cy: 235, rx: 150, ry: 26, fill: C.grey, opacity: 0.9 }, g);
      S("ellipse", { cx: 90, cy: 250, rx: 46, ry: 20, fill: C.grey, opacity: 0.9 }, g);
      /* sharp rifle (b): outlined */
      var rifle = S("g", { opacity: 0 }, g);
      S("path", { d: "M 470 232 L 780 226 L 800 220 L 806 228 L 780 238 L 640 244 L 636 258 L 610 258 L 616 244 L 540 246 L 500 262 L 478 258 L 496 244 L 470 242 Z", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, rifle);
      S("rect", { x: 440, y: 236, width: 34, height: 12, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, rifle);
      var cues = ["position  |i−i′|² / 2σ₁², σ₁=7", "color  |I−I′|² / 2σ₂², Lab", "occlusion  o(i′,j′) / o(i,j)"];
      var cueTx = [];
      for (var i = 0; i < cues.length; i++) cueTx.push(TX(g, 500, 296 + i * 24, cues[i], { "font-size": 14, fill: C.sub, opacity: 0 }));
      var eq = TX(g, 500, 380, "w ∝ exp(−Δpos/2σ₁² − Δcol/2σ₂²) · o′/o", { "font-size": 16, "font-weight": 700, fill: C.purple, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "NL train EPE (fast)" },
        { x: 480, c: C.blue, label: "NL vs full NL (p)" },
        { x: 780, c: C.orange, label: "runtime Urban (MATLAB)" }
      ]);
      return {
        update: function (t) {
          rifle.setAttribute("opacity", ease(clamp(t * 3 - 0.8, 0, 1)));
          for (var k = 0; k < cueTx.length; k++) cueTx[k].setAttribute("opacity", clamp(t * 3 - 1 - k * 0.3, 0, 1));
          eq.setAttribute("opacity", clamp(t * 3 - 1.9, 0, 1));
          ctr.set([(0.221 * ease(clamp(t * 3 - 0.6, 0, 1))).toFixed(3), "0.8203", "16 vs 70 min"]);
        }
      };
    });

  /* ============ scene 6 — headline: best classical flow ============ */
  step("Every trick ablated, every principle named. The re-tuned classical method beats every 2010 entry on Middlebury: rank 6.2, EPE 0.319 — 1st in AAE and EPE (March 2010). Ten years later it won the Longuet-Higgins Prize.",
    "Table 8: rank 6.2, EPE 0.319 · 1st in AAE+EPE, Middlebury March 2010 · CVPR 2020 prize",
    function (g) {
      TX(g, 70, 128, "Middlebury test EPE (lower is better):", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rows = [
        { k: "Classic-C (start, 2010)", v: 0.408, r: "rank 14.9", c: C.grey },
        { k: "Classic++ (best of ablations)", v: 0.406, r: "rank 13.4", c: C.blue },
        { k: "Classic+NL  ← this paper", v: 0.319, r: "rank 6.2", c: C.teal }
      ];
      var bars = [], i, y = 150;
      for (i = 0; i < rows.length; i++) {
        TX(g, 70, y + 16, rows[i].k, { "font-size": 15, fill: C.sub });
        var bw = (rows[i].v / 0.45) * 300;
        var bar = S("rect", { x: 430, y: y, width: 0, height: 24, rx: 5, fill: rows[i].c, opacity: i === 2 ? 1 : 0.55 }, g);
        var vt = TX(g, 0, y + 18, "", { "font-size": 16, "font-weight": 800, fill: rows[i].c });
        bars.push({ bar: bar, vt: vt, w: bw, r: rows[i].r });
        y += 46;
      }
      var star = TX(g, 70, 320, "1st in AAE and EPE among all methods, Middlebury — March 2010", { "font-size": 19, "font-weight": 800, fill: C.orange, opacity: 0 });
      var star2 = TX(g, 70, 352, "1669 citations · CVPR 2020 Longuet-Higgins Prize", { "font-size": 15, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "train EPE (Adrenaline)" },
        { x: 480, c: C.orange, label: "test EPE, full pipeline" },
        { x: 780, c: C.blue, label: "Middlebury rank" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var f = ease(clamp(t * 3 - k * 0.5, 0, 1));
            bars[k].bar.setAttribute("width", bars[k].w * f);
            bars[k].vt.setAttribute("x", 440 + bars[k].w * f + 10);
            bars[k].vt.textContent = (rows[k].v * f).toFixed(3) + "  (" + bars[k].r + ")";
          }
          star.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1));
          star2.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
          ctr.set([(0.221 * ease(clamp(t * 3, 0, 1))).toFixed(3), (0.319 * ease(clamp(t * 3 - 1, 0, 1))).toFixed(3), String(Math.round(6.2 * ease(clamp(t * 3 - 1.4, 0, 1))))]);
        }
      };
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
    TX(svg, 40, 54, "Secrets of Optical Flow Estimation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sun, Roth & Black, CVPR 2010 — ablate the folklore, keep the principles (Longuet-Higgins Prize 2020)", { "font-size": 17, fill: C.sub });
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