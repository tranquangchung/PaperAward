/* test-time-compute-iclr2025 — animated explainer for Snell, Lee, Xu, Kumar,
 * ICLR 2025, "Scaling LLM Test-Time Compute Optimally can be More Effective
 * than Scaling Model Parameters" (arXiv 2408.03314).
 * Scenes: 1 the budget question and two spending axes; 2 difficulty bins;
 * 3 compute-optimal search vs best-of-N; 4 sequential revisions;
 * 5 the sequential-to-parallel ratio; 6 headline FLOPs-matched showdown.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function arrow(g, x1, y1, x2, y2, col) {
    var grp = S("g", { opacity: 0 }, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }
  function curve(g, pts, col, wdt) {
    var d = "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L");
    return S("path", { d: d, fill: "none", stroke: col, "stroke-width": wdt || 3, "stroke-linecap": "round" }, g);
  }
  function star(g, cx, cy, r, col) {
    var d = "";
    for (var i = 0; i < 10; i++) {
      var rr = i % 2 === 0 ? r : r * 0.45;
      var a = -Math.PI / 2 + i * Math.PI / 5;
      d += (i === 0 ? "M" : "L") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return S("path", { d: d + "Z", fill: col, stroke: C.bg, "stroke-width": 1 }, g);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- scene 1: the budget question and two spending axes ---- */
  step("Extra inference compute is two levers, not one",
    "Step 1 — spend the generation budget on search against a verifier, or on sequential revisions",
    function (g) {
      var left = S("g", { opacity: 0 }, g);
      box(left, 60, 120, 400, 185, [], C.teal);
      TX(left, 260, 150, "SEARCH against a verifier", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 80, y: 168 + i * 34, width: 210, height: 26, rx: 6, fill: "#1a222c", stroke: i === 0 ? C.teal : C.line, "stroke-width": i === 0 ? 2 : 1 }, left);
        TX(left, 92, 186 + i * 34, "chain " + (i + 1) + " (N samples)", { "font-size": 14, fill: C.ink });
        S("rect", { x: 300, y: 168 + i * 34, width: 140, height: 26, rx: 6, fill: "#141b23", stroke: C.line }, left);
        TX(left, 370, 186 + i * 34, "PRM score 0." + (8 - i * 3), { "font-size": 14, fill: i === 0 ? C.teal : C.sub, "text-anchor": "middle" });
      }
      TX(left, 260, 288, "best-of-N / beam / lookahead, verifier picks", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var right = S("g", { opacity: 0 }, g);
      box(right, 520, 120, 380, 185, [], C.orange);
      TX(right, 710, 150, "REFINE the proposal", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      box(right, 550, 180, 110, 44, ["draft"], C.line);
      box(right, 760, 180, 110, 44, ["revise"], C.line);
      arrow(right, 662, 202, 756, 202, C.orange);
      S("path", { d: "M815 178 L815 162 L605 162 L605 176", fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "4 4" }, right);
      TX(right, 710, 252, "context: up to 4 previous answers", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(right, 710, 288, "sequential, self-correcting revisions", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var bot = S("g", { opacity: 0 }, g);
      TX(bot, 60, 348, "Questions differ in difficulty — a flat budget treats them alike", { "font-size": 16, fill: C.ink });
      var cols = [C.teal, C.teal, C.teal, C.orange, C.orange, C.orange, C.red, C.red, C.red];
      cols.forEach(function (cc, i) { S("circle", { cx: 84 + i * 36, cy: 378, r: 8, fill: cc }, bot); });
      TX(bot, 420, 383, "easy → hard", { "font-size": 14, fill: C.sub });
      var bUni = S("rect", { x: 80, y: 402, width: 0, height: 18, rx: 4, fill: C.grey }, bot);
      TX(bot, 300, 436, "uniform N for every question", { "font-size": 14, fill: C.sub });
      var segs = [S("rect", { x: 80, y: 448, width: 0, height: 18, rx: 4, fill: C.teal }, bot),
                  S("rect", { x: 80, y: 448, width: 0, height: 18, rx: 4, fill: C.orange }, bot),
                  S("rect", { x: 80, y: 448, width: 0, height: 18, rx: 4, fill: C.red }, bot)];
      TX(bot, 300, 484, "compute-optimal budget per difficulty bin", { "font-size": 14, fill: C.sub });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 560, 402, "flat spend: up to 4× compute", { "font-size": 15, fill: C.red });
      TX(note, 560, 428, "for the same accuracy", { "font-size": 15, fill: C.red });
      TX(note, 560, 462, "pay per bin instead", { "font-size": 15, fill: C.teal });
      return {
        update: function (t) {
          left.setAttribute("opacity", fade(t, 0.04, 0.18).toFixed(3));
          right.setAttribute("opacity", fade(t, 0.22, 0.36).toFixed(3));
          bot.setAttribute("opacity", fade(t, 0.4, 0.54).toFixed(3));
          note.setAttribute("opacity", fade(t, 0.66, 0.8).toFixed(3));
          bUni.setAttribute("width", (340 * ease(fade(t, 0.46, 0.6))).toFixed(1));
          var ws = [90, 120, 150];
          segs.forEach(function (r, i) {
            var e = ease(fade(t, 0.52 + i * 0.05, 0.66 + i * 0.05));
            r.setAttribute("width", (ws[i] * e).toFixed(1));
            r.setAttribute("x", (80 + [0, 95, 220][i]).toString());
          });
        }
      };
    });

  /* ---- scene 2: difficulty bins from 2048 samples ---- */
  step("Estimate difficulty, then allocate per bin",
    "Step 2 — pass@1 over 2048 samples splits questions into five quantile bins; PRM scores work without labels",
    function (g) {
      TX(g, 60, 128, "Difficulty = pass@1 over 2048 samples, binned into five quantiles", { "font-size": 17, fill: C.ink });
      var hist = S("g", { opacity: 0 }, g);
      var hs = [6, 10, 16, 24, 34, 46, 58, 70, 80, 88, 92, 90, 84, 76, 66, 54, 42, 30, 20, 12];
      var bars = hs.map(function (h, i) {
        return S("rect", { x: 74 + i * 17, y: 330, width: 13, height: 0, fill: i < 4 ? C.teal : i < 8 ? C.teal : i < 12 ? C.orange : i < 16 ? C.orange : C.red }, hist);
      });
      S("line", { x1: 70, y1: 330, x2: 420, y2: 330, stroke: C.dim, "stroke-width": 1 }, hist);
      TX(hist, 70, 352, "pass@1 across the 500-question MATH split", { "font-size": 14, fill: C.sub });
      var cuts = S("g", { opacity: 0 }, g);
      [1, 2, 3, 4].forEach(function (i) {
        S("line", { x1: 70 + i * 70, y1: 170, x2: 70 + i * 70, y2: 330, stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "5 5" }, cuts);
      });
      var bl = S("g", { opacity: 0 }, g);
      ["bin 1 easy", "bin 2", "bin 3", "bin 4", "bin 5 hard"].forEach(function (lb, i) {
        TX(bl, 105 + i * 70, 374, lb, { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      });
      var chips = S("g", { opacity: 0 }, g);
      box(chips, 500, 160, 400, 62, ["bins 1-2: revisions, fully sequential"], C.teal);
      box(chips, 500, 240, 400, 62, ["bins 3-4: search or a balanced mix"], C.orange);
      box(chips, 500, 320, 400, 62, ["bin 5: no search method progresses"], C.red);
      var ars = S("g", { opacity: 0 }, g);
      arrow(ars, 440, 191, 496, 191, C.teal);
      arrow(ars, 440, 271, 496, 271, C.orange);
      arrow(ars, 440, 351, 496, 351, C.red);
      var note = S("g", { opacity: 0 }, g);
      TX(note, 70, 412, "PRM-predicted bins overlap the oracle bins almost perfectly", { "font-size": 15, fill: C.ink });
      TX(note, 70, 438, "2-fold cross-validation: the samples never both define a bin", { "font-size": 15, fill: C.sub });
      TX(note, 70, 462, "and certify the policy that is scored on them", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          hist.setAttribute("opacity", fade(t, 0.04, 0.16).toFixed(3));
          bars.forEach(function (b, i) {
            var e = ease(fade(t, 0.06 + i * 0.012, 0.2 + i * 0.012));
            b.setAttribute("height", (hs[i] * 1.4 * e).toFixed(1));
            b.setAttribute("y", (330 - hs[i] * 1.4 * e).toFixed(1));
          });
          cuts.setAttribute("opacity", fade(t, 0.36, 0.48).toFixed(3));
          bl.setAttribute("opacity", fade(t, 0.4, 0.5).toFixed(3));
          chips.setAttribute("opacity", fade(t, 0.52, 0.64).toFixed(3));
          ars.setAttribute("opacity", fade(t, 0.56, 0.68).toFixed(3));
          note.setAttribute("opacity", fade(t, 0.7, 0.84).toFixed(3));
        }
      };
    });

  /* ---- scene 3: compute-optimal search vs best-of-N ---- */
  step("Search: pay 16 generations where best-of-N pays 64",
    "Step 3 — compute-optimal search nearly matches best-of-N with up to 4× less test-time compute",
    function (g) {
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 90, y1: 400, x2: 470, y2: 400, stroke: C.dim, "stroke-width": 1 }, ax);
      S("line", { x1: 90, y1: 400, x2: 90, y2: 150, stroke: C.dim, "stroke-width": 1 }, ax);
      ["2¹", "2³", "2⁵", "2⁷", "2⁹"].forEach(function (lb, i) {
        TX(ax, 90 + i * 92, 424, lb, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      });
      TX(ax, 60, 160, "40%", { "font-size": 13, fill: C.sub });
      TX(ax, 60, 400, "10%", { "font-size": 13, fill: C.sub });
      TX(ax, 280, 452, "generation budget", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var xf = function (n) { return 90 + (Math.log(n) / Math.LN2 - 1) / 8 * 370; };
      var yf = function (a) { return 400 - (a - 8) / 32 * 250; };
      var bon = curve(g, [[1, 10.5], [2, 14], [4, 27], [8, 33], [16, 37], [32, 38], [64, 38]].map(function (p) { return [xf(p[0]), yf(p[1])]; }), C.teal, 3);
      var cop = curve(g, [[1, 10.5], [2, 13.5], [4, 25], [8, 30.5], [16, 34], [32, 37], [64, 39.5]].map(function (p) { return [xf(p[0]), yf(p[1])]; }), C.blue, 3);
      var leg = S("g", { opacity: 0 }, g);
      S("line", { x1: 100, y1: 128, x2: 130, y2: 128, stroke: C.teal, "stroke-width": 3 }, leg);
      TX(leg, 138, 133, "best-of-N (PRM)", { "font-size": 14, fill: C.sub });
      S("line", { x1: 330, y1: 128, x2: 360, y2: 128, stroke: C.blue, "stroke-width": 3 }, leg);
      TX(leg, 368, 133, "compute-optimal search", { "font-size": 14, fill: C.sub });
      var mark = S("g", { opacity: 0 }, g);
      S("line", { x1: xf(16), y1: yf(35) - 6, x2: xf(16), y2: 400, stroke: C.purple, "stroke-width": 1, "stroke-dasharray": "4 4" }, mark);
      S("line", { x1: xf(64), y1: yf(35) - 6, x2: xf(64), y2: 400, stroke: C.purple, "stroke-width": 1, "stroke-dasharray": "4 4" }, mark);
      arrow(mark, xf(60), yf(35) - 6, xf(20), yf(35) - 6, C.purple);
      arrow(mark, xf(20), yf(35) - 6, xf(60), yf(35) - 6, C.purple);
      arrow(mark, 366, 250, 330, 250, C.purple);
      TX(mark, 372, 246, "same accuracy,", { "font-size": 14, fill: C.purple });
      TX(mark, 372, 268, "4× less compute", { "font-size": 14, fill: C.purple });
      var rt = S("g", { opacity: 0 }, g);
      S("line", { x1: 540, y1: 400, x2: 900, y2: 400, stroke: C.dim, "stroke-width": 1 }, rt);
      S("line", { x1: 540, y1: 400, x2: 540, y2: 150, stroke: C.dim, "stroke-width": 1 }, rt);
      curve(rt, [[560, 190], [640, 192], [720, 205], [800, 215], [880, 220]], C.red, 3).setAttribute("stroke-dasharray", "6 5");
      curve(rt, [[560, 380], [640, 330], [720, 270], [800, 210], [880, 170]], C.purple, 3);
      TX(rt, 720, 178, "hard bins 3-4: beam search wins", { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
      TX(rt, 745, 368, "easy bins: beam over-optimizes the PRM", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      TX(rt, 745, 390, "and degrades as budget grows", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      TX(rt, 720, 424, "budget on the hardest bin: flat", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 90, 470, "search pays on hard questions; on easy ones the PRM over-optimizes and accuracy falls", { "font-size": 15, fill: C.ink });
      return {
        update: function (t) {
          ax.setAttribute("opacity", fade(t, 0.04, 0.16).toFixed(3));
          var e1 = ease(fade(t, 0.12, 0.4)), e2 = ease(fade(t, 0.2, 0.48));
          bon.setAttribute("stroke-dasharray", "600"); bon.setAttribute("stroke-dashoffset", (600 * (1 - e1)).toFixed(1));
          cop.setAttribute("stroke-dasharray", "600"); cop.setAttribute("stroke-dashoffset", (600 * (1 - e2)).toFixed(1));
          leg.setAttribute("opacity", fade(t, 0.4, 0.52).toFixed(3));
          mark.setAttribute("opacity", fade(t, 0.54, 0.68).toFixed(3));
          rt.setAttribute("opacity", fade(t, 0.5, 0.66).toFixed(3));
          note.setAttribute("opacity", fade(t, 0.74, 0.88).toFixed(3));
        }
      };
    });

  /* ---- scene 4: sequential revisions ---- */
  step("Revisions: rewriting beats resampling, with a verifier",
    "Step 4 — pass@1 rises at every revision step; sequential generation narrowly beats parallel sampling",
    function (g) {
      TX(g, 60, 128, "Pass@1 at each revision step", { "font-size": 17, fill: C.ink });
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 80, y1: 380, x2: 450, y2: 380, stroke: C.dim, "stroke-width": 1 }, ax);
      S("line", { x1: 80, y1: 380, x2: 80, y2: 160, stroke: C.dim, "stroke-width": 1 }, ax);
      ["0", "16", "32", "48", "64"].forEach(function (lb, i) {
        TX(ax, 80 + i * 92, 404, lb, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      });
      TX(ax, 80 + 4 * 92, 428, "generations (4 trajectories of length 64)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var dots = [[0, 18.2], [5, 20.2], [10, 22.0], [15, 24.0], [20, 23.2], [25, 23.8], [30, 24.8], [35, 24.0], [40, 24.6], [45, 24.4], [50, 25.2], [55, 24.2], [60, 24.6], [64, 24.0]];
      var dg = S("g", { opacity: 0 }, g);
      dots.forEach(function (p) {
        S("circle", { cx: 80 + p[0] / 64 * 368, cy: 380 - (p[1] - 17) / 9 * 200, r: 5, fill: C.blue }, dg);
      });
      S("line", { x1: 103, y1: 160, x2: 103, y2: 380, stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "4 4" }, dg);
      TX(dg, 110, 152, "trained depth = 4 steps", { "font-size": 13, fill: C.orange });
      var rt = S("g", { opacity: 0 }, g);
      TX(rt, 520, 128, "Sequential vs parallel at N = 64", { "font-size": 17, fill: C.ink });
      S("line", { x1: 540, y1: 380, x2: 900, y2: 380, stroke: C.dim, "stroke-width": 1 }, rt);
      S("line", { x1: 540, y1: 380, x2: 540, y2: 160, stroke: C.dim, "stroke-width": 1 }, rt);
      curve(rt, [[540, 372], [600, 366], [660, 320], [720, 262], [780, 218], [840, 190], [900, 172]], C.blue, 3);
      curve(rt, [[540, 374], [600, 370], [660, 336], [720, 296], [780, 258], [840, 226], [900, 200]], C.orange, 3);
      TX(rt, 720, 156, "sequential (blue) vs parallel (orange)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(rt, 720, 404, "with verifier or majority selection", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var note = S("g", { opacity: 0 }, g);
      box(note, 60, 440, 840, 44, [], C.red);
      TX(note, 480, 467, "naive chaining: ~38% of correct answers revert to incorrect — selection keeps progress monotone",
        { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      return {
        update: function (t) {
          ax.setAttribute("opacity", fade(t, 0.04, 0.16).toFixed(3));
          dg.setAttribute("opacity", fade(t, 0.1, 0.24).toFixed(3));
          rt.setAttribute("opacity", fade(t, 0.34, 0.5).toFixed(3));
          note.setAttribute("opacity", fade(t, 0.68, 0.84).toFixed(3));
        }
      };
    });

  /* ---- scene 5: the sequential-to-parallel ratio ---- */
  step("One ratio per difficulty: easy goes fully sequential",
    "Step 5 — at budget 128, easy bins peak at full sequential compute; hard bins peak at a balanced mix",
    function (g) {
      TX(g, 60, 128, "Best sequential-to-parallel ratio per bin, at 128 generations", { "font-size": 17, fill: C.ink });
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 100, y1: 400, x2: 880, y2: 400, stroke: C.dim, "stroke-width": 1 }, ax);
      S("line", { x1: 100, y1: 400, x2: 100, y2: 160, stroke: C.dim, "stroke-width": 1 }, ax);
      ["0", "50", "100"].forEach(function (lb, i) {
        TX(ax, 88, 404 - i * 120, lb, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
      });
      TX(ax, 60, 176, "% correct in bin", { "font-size": 13, fill: C.sub });
      var hs = [93, 60, 37, 16, 2];
      var cols = [C.teal, C.teal, C.orange, C.orange, C.red];
      var bars = [], marks = [];
      hs.forEach(function (h, i) {
        bars.push(S("rect", { x: 150 + i * 150, y: 400, width: 90, height: 0, rx: 4, fill: cols[i] }, g));
        marks.push(TX(g, 195 + i * 150, 0, ["fully sequential", "mostly sequential", "balanced", "mostly parallel", "more parallel"][i],
          { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, 195 + i * 150, 424, "bin " + (i + 1), { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 100, 462, "At high budgets an interior ratio beats both extremes (Figure 7 left)", { "font-size": 15, fill: C.ink });
      TX(note, 100, 486, "Easy questions: rewrite once, carefully. Hard ones: explore in parallel.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          ax.setAttribute("opacity", fade(t, 0.04, 0.16).toFixed(3));
          bars.forEach(function (b, i) {
            var e = ease(fade(t, 0.1 + i * 0.08, 0.3 + i * 0.08));
            b.setAttribute("height", (hs[i] * 2.4 * e).toFixed(1));
            b.setAttribute("y", (400 - hs[i] * 2.4 * e).toFixed(1));
            marks[i].setAttribute("y", (400 - hs[i] * 2.4 - 12).toFixed(1));
            marks[i].setAttribute("opacity", fade(t, 0.4 + i * 0.08, 0.52 + i * 0.08).toFixed(3));
          });
          note.setAttribute("opacity", fade(t, 0.76, 0.9).toFixed(3));
        }
      };
    });

  /* ---- scene 6: headline, FLOPs-matched showdown ---- */
  step("Headline: inference scaling beats a 14× model at low R",
    "Step 6 — at matched FLOPs, test-time compute wins when R is low or questions are easy; pretraining wins otherwise",
    function (g) {
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 90, y1: 400, x2: 540, y2: 400, stroke: C.dim, "stroke-width": 1 }, ax);
      S("line", { x1: 90, y1: 400, x2: 90, y2: 150, stroke: C.dim, "stroke-width": 1 }, ax);
      ["0", "2²", "2⁴", "2⁶", "2⁸"].forEach(function (lb, i) {
        TX(ax, 90 + i * 112, 424, lb, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      });
      TX(ax, 315, 448, "inference budget (∝ Y = 2·N·D_inference)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(ax, 52, 166, "100%", { "font-size": 13, fill: C.sub });
      TX(ax, 60, 400, "0%", { "font-size": 13, fill: C.sub });
      var xf = function (n) { return 90 + n / 8 * 430; };
      var yf = function (a) { return 400 - a / 100 * 240; };
      var easy = curve(g, [[0, 59], [1, 73], [2, 82], [3, 87], [4, 89], [5, 90], [6, 91], [7, 93], [8, 92]].map(function (p) { return [xf(p[0]), yf(p[1])]; }), C.teal, 3);
      var mid = curve(g, [[0, 22], [1, 30], [2, 41], [3, 48], [4, 53], [5, 58], [6, 59], [7, 60], [8, 62]].map(function (p) { return [xf(p[0]), yf(p[1])]; }), C.orange, 3);
      var hard = curve(g, [[0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 5], [6, 5], [7, 5], [8, 6]].map(function (p) { return [xf(p[0]), yf(p[1])]; }), C.blue, 3);
      var st = S("g", { opacity: 0 }, g);
      [[4, "R = 0.16"], [6, "R = 0.79"], [8, "R = 22"]].forEach(function (rp) {
        var x = xf(rp[0]);
        S("line", { x1: x, y1: 160, x2: x, y2: 400, stroke: C.purple, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0.7 }, st);
        star(st, x, yf(86), 8, C.teal);
        star(st, x, yf(50), 8, C.orange);
        star(st, x, yf(4), 8, C.blue);
        TX(st, x, 148, rp[1], { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
      });
      var an = S("g", { opacity: 0 }, g);
      TX(an, 100, 470, "R ≪ 1 or easy bins: stars below the curves", { "font-size": 15, fill: C.teal });
      TX(an, 100, 492, "R ≫ 1 or hard bins: stars above → pretrain bigger", { "font-size": 15, fill: C.red });
      var rt = S("g", { opacity: 0 }, g);
      box(rt, 580, 160, 330, 66, ["X = 6·N·D_pretrain", "Y = 2·N·D_inference"], C.line);
      box(rt, 580, 242, 330, 66, ["parameter scale M matched by", "M + 3(D_p/D_i)(M−1) inference FLOPs"], C.line);
      box(rt, 580, 324, 330, 66, ["stars: greedy pass@1 of a", "~14× larger pretrained model"], C.line);
      TX(rt, 745, 420, "match the FLOPs before", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(rt, 745, 442, "claiming inference wins", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          ax.setAttribute("opacity", fade(t, 0.04, 0.16).toFixed(3));
          [[easy, 0.1, 0.34], [mid, 0.18, 0.42], [hard, 0.26, 0.5]].forEach(function (cc) {
            var e = ease(fade(t, cc[1], cc[2]));
            cc[0].setAttribute("stroke-dasharray", "700");
            cc[0].setAttribute("stroke-dashoffset", (700 * (1 - e)).toFixed(1));
          });
          st.setAttribute("opacity", fade(t, 0.5, 0.66).toFixed(3));
          an.setAttribute("opacity", fade(t, 0.6, 0.76).toFixed(3));
          rt.setAttribute("opacity", fade(t, 0.44, 0.6).toFixed(3));
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Test-time compute, spent where it pays", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Snell, Lee, Xu, Kumar — ICLR 2025 (arXiv 2408.03314)",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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