/* assets/anim/glove-emnlp2014.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/word2vec-arxiv2013.js.
 * Usage: <script src="assets/anim/glove-emnlp2014.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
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

  /* ============ scene 1 — count co-occurrences into X ============ */
  step("Step 1: slide a 10+10 window over the corpus. Every pair adds 1/d to matrix X — most of X stays zero.",
    "paper: symmetric window of 10 words left + 10 right · distance weight 1/d · 75–95% of X is empty",
    function (g) {
      var toks = ["the", "ice", "cream", "was", "cold", "steam", "rose", "lake"];
      var x0 = 50, cw = 70, i;
      TX(g, 50, 140, "corpus (tokenized, lowercased)", { "font-size": 15, fill: C.dim });
      for (i = 0; i < 8; i++) S("rect", { x: x0 + i * cw, y: 156, width: 64, height: 32, rx: 6, fill: "#16202b", stroke: C.line }, g);
      var ttx = [];
      for (i = 0; i < 8; i++)
        ttx.push(TX(g, x0 + i * cw + 32, 177, toks[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" }));
      var win = S("rect", { x: x0, y: 150, width: 4 * cw, height: 44, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var pairs = [["ice", "cream", "1/1"], ["ice", "cold", "1/3"], ["steam", "rose", "1/1"], ["steam", "lake", "1/2"]];
      TX(g, 50, 236, "pairs inside the window get +1/d:", { "font-size": 15, fill: C.dim });
      var chips = [], ptx = [];
      for (i = 0; i < 4; i++) {
        chips.push(S("rect", { x: 50 + i * 150, y: 252, width: 142, height: 36, rx: 8, fill: "#1b2530", stroke: C.line }, g));
        ptx.push(TX(g, 121 + i * 150, 275, pairs[i][0] + "+" + pairs[i][1] + " +" + pairs[i][2],
          { "font-size": 13, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" }));
      }
      TX(g, 660, 140, "matrix X (word × word)", { "font-size": 15, fill: C.dim });
      var cells = [], lit = [[1, 2], [2, 1], [1, 4], [4, 1], [5, 6], [6, 5], [5, 7], [7, 5], [2, 4]];
      var r0 = 0, c0 = 0;
      for (r0 = 0; r0 < 8; r0++) for (c0 = 0; c0 < 8; c0++)
        cells.push({ n: S("rect", { x: 660 + c0 * 26, y: 156 + r0 * 26, width: 22, height: 22, rx: 3, fill: "#16202b", stroke: C.line }, g), on: false });
      for (i = 0; i < lit.length; i++) {
        var cc = cells[lit[i][0] * 8 + lit[i][1]];
        cc.on = true;
        cc.n.setAttribute("fill", C.teal);
        cc.n.setAttribute("opacity", 0);
      }
      TX(g, 660, 380, "dark = never co-occurred", { "font-size": 14, fill: C.dim });
      TX(g, 660, 400, "= 75–95% of every entry", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "window (paper)" },
        { x: 480, c: C.ink, label: "zeros in X" },
        { x: 780, c: C.blue, label: "distance weight" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          var wx = x0 + clamp((e - 0.1) / 0.7, 0, 1) * 3 * cw;
          win.setAttribute("x", wx);
          for (i = 0; i < 8; i++) {
            var inside = (x0 + i * cw) >= wx - 6 && (x0 + i * cw) <= wx + 4 * cw - 20;
            ttx[i].setAttribute("fill", inside ? C.ink : C.dim);
          }
          for (i = 0; i < 4; i++) ptx[i].setAttribute("opacity", e > 0.2 + i * 0.15 ? 1 : 0.25);
          for (i = 0; i < lit.length; i++) {
            var cell = cells[lit[i][0] * 8 + lit[i][1]];
            cell.n.setAttribute("opacity", e > 0.25 + i * 0.07 ? 0.85 : 0);
          }
          ctr.set([e > 0.2 ? "10+10" : "—", e > 0.5 ? "75–95%" : "—", e > 0.8 ? "1/d" : "—"]);
        }
      };
    });

  /* ============ scene 2 — the ratio insight (Table 1) ============ */
  step("Step 2: the ratio insight (Table 1, 6B tokens). Dividing P(k|ice) by P(k|steam) cancels words that suit both.",
    "solid → 8.9 (discriminates) · water → 1.36, fashion → 0.96 (suit both, cancel out)",
    function (g) {
      TX(g, 60, 140, "context k", { "font-size": 15, fill: C.dim });
      TX(g, 220, 140, "P(k|ice)", { "font-size": 15, fill: C.teal });
      TX(g, 380, 140, "P(k|steam)", { "font-size": 15, fill: C.orange });
      TX(g, 560, 140, "ratio", { "font-size": 15, fill: C.ink });
      var rows = [
        ["solid", "1.9×10⁻⁴", "2.2×10⁻⁵", 8.9, C.teal],
        ["gas", "6.6×10⁻⁵", "7.8×10⁻⁴", 0.085, C.gray],
        ["water", "3.0×10⁻³", "2.2×10⁻³", 1.36, C.blue],
        ["fashion", "1.7×10⁻⁵", "1.8×10⁻⁵", 0.96, C.blue]
      ];
      var bars = [], vals = [], i;
      for (i = 0; i < 4; i++) {
        var y = 164 + i * 46;
        TX(g, 60, y + 20, rows[i][0], { "font-size": 16, fill: C.ink, "font-family": "monospace" });
        TX(g, 220, y + 20, rows[i][1], { "font-size": 15, fill: C.sub, "font-family": "monospace" });
        TX(g, 380, y + 20, rows[i][2], { "font-size": 15, fill: C.sub, "font-family": "monospace" });
        bars.push(S("rect", { x: 560, y: y + 4, width: 0, height: 22, rx: 4, fill: rows[i][4] }, g));
        vals.push(TX(g, 570, y + 21, "", { "font-size": 15, fill: C.ink, "font-weight": 700 }));
      }
      TX(g, 60, 368, "water and fashion suit ice AND steam → ratio ≈ 1 → they cancel.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 390, "solid suits only ice → 8.9. Meaning lives in the ratios, not the counts.", { "font-size": 15, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ratio(solid)" },
        { x: 480, c: C.blue, label: "ratio(water)" },
        { x: 780, c: C.ink, label: "corpus tokens" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 4; i++) {
            var f = clamp((e - 0.15 - i * 0.16) * 3, 0, 1);
            var w = Math.min(1, rows[i][3] / 8.9) * 320 * f;
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", 568 + w);
            vals[i].textContent = f > 0.85 ? String(rows[i][3]) : "";
          }
          ctr.set([e > 0.3 ? "8.9" : "—", e > 0.6 ? "1.36" : "—", e > 0.85 ? "6B" : "—"]);
        }
      };
    });
  /* ============ scene 3 — ratios become sums (logs) ============ */
  step("Step 3: ratios multiply, logs add. The model fits log X_ik = w_i·w̃_k + b_i + b̃_k — four desiderata force this form.",
    "desiderata: depend on w_i − w_j → dot product → symmetric in word/context → ratios become sums",
    function (g) {
      S("rect", { x: 60, y: 150, width: 260, height: 120, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 190, 186, "co-occurrence ratio", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 190, 240, "8.9", { "font-size": 44, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      arrow(g, 330, 210, 420, 210, C.orange);
      TX(g, 375, 194, "log", { "font-size": 17, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      S("rect", { x: 430, y: 150, width: 260, height: 120, rx: 10, fill: "#1b2530", stroke: C.teal }, g);
      TX(g, 560, 186, "additive target", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 560, 240, "2.19", { "font-size": 44, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 730, 200, "log 8.9 ≈ 2.19", { "font-size": 16, fill: C.sub });
      TX(g, 730, 226, "ratios → sums", { "font-size": 16, fill: C.sub });
      S("rect", { x: 60, y: 300, width: 840, height: 64, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 480, 340, "w_ice · w̃_solid  +  b_ice  +  b̃_solid   ≈   log X(ice, solid)",
        { "font-size": 19, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 60, 398, "1 difference · 2 dot product · 3 symmetric in word/context · 4 ratios → sums", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "log 8.9" },
        { x: 480, c: C.orange, label: "desiderata" },
        { x: 780, c: C.ink, label: "vector dims (paper)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.3 ? "2.19" : "—", e > 0.6 ? "4" : "—", e > 0.85 ? "300" : "—"]);
        }
      };
    });

  /* ============ scene 4 — the weighting function f ============ */
  step("Step 4: weight every pair. f(X) = (X/100)^0.75 below x_max, capped at 1; zero counts get weight 0 and are skipped.",
    "paper: x_max = 100, α = 3/4 — zeros free, rare pairs fair, frequent pairs capped",
    function (g) {
      var ox = 120, oy = 400, xw = 240, yh = 240;
      S("path", { d: "M" + ox + " 140 L" + ox + " " + oy + " L640 " + oy, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      var pts = [], x, i;
      for (i = 0; i <= 20; i++) {
        x = i * 5;
        pts.push((ox + x * 2.4) + " " + (oy - Math.pow(x / 100, 0.75) * yh));
      }
      pts.push("640 " + (oy - yh));
      S("path", { d: "M" + pts.join(" L"), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, ox - 8, 148, "f", { "font-size": 16, fill: C.sub, "text-anchor": "end" });
      TX(g, 640, 424, "X_ij", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 360, 424, "x_max = 100", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, ox - 8, oy - yh + 5, "1.0", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      S("path", { d: "M360 " + oy + " l0 6", stroke: C.line, "stroke-width": 1 }, g);
      S("path", { d: "M" + (ox - 6) + " " + (oy - yh) + " l6 0", stroke: C.line, "stroke-width": 1 }, g);
      var mk = dot(g, ox, oy, 7, C.orange);
      var ring50 = dot(g, ox + 50 * 2.4, oy - Math.pow(0.5, 0.75) * yh, 5, C.blue);
      TX(g, ox + 50 * 2.4 + 12, oy - Math.pow(0.5, 0.75) * yh - 8, "X=50 → 0.59", { "font-size": 14, fill: C.blue });
      TX(g, 680, 180, "X = 0 → weight 0", { "font-size": 16, fill: C.ink });
      TX(g, 680, 206, "= entry skipped", { "font-size": 14, fill: C.dim });
      TX(g, 680, 246, "X = 50 → 0.59", { "font-size": 16, fill: C.blue });
      TX(g, 680, 272, "rare pairs stay fair", { "font-size": 14, fill: C.dim });
      TX(g, 680, 312, "X ≥ 100 → 1", { "font-size": 16, fill: C.teal });
      TX(g, 680, 338, "frequent pairs capped", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "x_max" },
        { x: 480, c: C.teal, label: "α (paper)" },
        { x: 780, c: C.blue, label: "f(50) (toy)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), xv, py;
          if (e < 0.75) { xv = e / 0.75 * 100; py = oy - Math.pow(xv / 100, 0.75) * yh; }
          else { xv = 100; py = oy - yh; }
          mk.setAttribute("cx", ox + xv * 2.4);
          mk.setAttribute("cy", py);
          ring50.setAttribute("opacity", e > 0.4 ? 1 : 0);
          ctr.set([e > 0.2 ? "100" : "—", e > 0.5 ? "3/4" : "—", e > 0.8 ? "0.59" : "—"]);
        }
      };
    });

  /* ============ scene 5 — train on nonzeros only ============ */
  step("Step 5: stochastic least squares over the nonzero entries — AdaGrad, lr 0.05, 50–100 iterations. Cost O(|C|^0.8).",
    "the 75–95% zeros are never touched · final vectors: W + W̃ summed",
    function (g) {
      TX(g, 80, 140, "nonzero entries of X (the only work)", { "font-size": 15, fill: C.dim });
      var nz = [[0, 1], [1, 0], [1, 3], [2, 5], [3, 1], [3, 7], [4, 2], [5, 5], [5, 9 - 2], [6, 0], [6, 8], [7, 4]];
      var cells = [], i;
      for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++)
        cells.push(S("rect", { x: 80 + c * 30, y: 156 + r * 30, width: 26, height: 26, rx: 4, fill: "#16202b", stroke: C.line }, g));
      var hits = [];
      for (i = 0; i < nz.length; i++) {
        var n = cells[nz[i][0] * 8 + nz[i][1]];
        n.setAttribute("fill", C.orange);
        n.setAttribute("opacity", 0);
        hits.push(n);
      }
      S("rect", { x: 420, y: 150, width: 480, height: 250, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 660, 190, "weighted least squares", { "font-size": 19, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 660, 228, "AdaGrad · lr 0.05", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 660, 258, "50 iterations (d < 300) · 100 otherwise", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 660, 288, "cost grows like O(|C|^0.8)", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M460 312 L860 312", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 660, 344, "two vector sets, symmetric X:", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 660, 374, "final = W + W̃", { "font-size": 20, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "learning rate" },
        { x: 480, c: C.teal, label: "iterations" },
        { x: 780, c: C.ink, label: "training cost" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < hits.length; i++)
            hits[i].setAttribute("opacity", e > 0.1 + i * 0.07 ? 0.9 : 0);
          ctr.set([e > 0.2 ? "0.05" : "—", e > 0.5 ? "50–100" : "—", e > 0.8 ? "O(|C|^0.8)" : "—"]);
        }
      };
    });

  /* ============ scene 6 — headline results (Table 2) ============ */
  step("Step 6 (Table 2): weighted counting wins. GloVe on 42B tokens: 75.0% total analogy accuracy — above re-trained word2vec.",
    "19,544 'a:b :: c:?' questions, exact match · † re-trained by the authors on the same corpus",
    function (g) {
      var rows = [
        ["GloVe 300d · 42B", 75.0, C.teal],
        ["GloVe 300d · 6B", 71.7, C.teal],
        ["skip-gram† 300d · 6B", 69.1, C.blue],
        ["CBOW† 300d · 6B", 65.7, C.blue],
        ["SVD-L 300d · 42B", 49.2, C.gray]
      ];
      var X0 = 330, W = 500, i;
      TX(g, X0, 132, "total analogy accuracy (%)", { "font-size": 14, fill: C.dim });
      for (i = 0; i <= 8; i++) {
        TX(g, X0 + i / 8 * W, 408, String(i * 10), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var bars = [], vals = [];
      for (i = 0; i < 5; i++) {
        TX(g, 60, 168 + i * 50, rows[i][0], { "font-size": 15, fill: i < 2 ? C.ink : C.sub, "font-family": "monospace" });
        bars.push(S("rect", { x: X0, y: 152 + i * 50, width: 0, height: 24, rx: 4, fill: rows[i][2] }, g));
        vals.push(TX(g, 0, 169 + i * 50, "", { "font-size": 15, fill: rows[i][2], "font-weight": 700 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "GloVe 42B, total" },
        { x: 480, c: C.ink, label: "analogy questions" },
        { x: 780, c: C.blue, label: "corpus tokens" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 5; i++) {
            var f = clamp((e - i * 0.12) * 2.2, 0, 1);
            var w = rows[i][1] / 80 * W * f;
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", X0 + w + 8);
            vals[i].textContent = f > 0.9 ? rows[i][1].toFixed(1) : "";
          }
          ctr.set([e > 0.3 ? "75.0%" : "—", e > 0.55 ? "19,544" : "—", e > 0.8 ? "42B" : "—"]);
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
    TX(svg, 40, 54, "GLOVE: WORDS FROM CO-OCCURRENCE COUNTS", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One weighted regression on log counts — 71.7% vs 69.1% for skip-gram on the same 6B corpus; 75.0% on 42B", { "font-size": 17, fill: C.sub });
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