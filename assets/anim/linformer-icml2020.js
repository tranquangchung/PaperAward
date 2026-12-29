/* Linear Transformers (ICML 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/linformer-icml2020.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label + value, returns update(e) */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(2, w * frac));
        val.setAttribute("opacity", showVal ? 1 : 0);
      }
    };
  }

  /* ============ scene 1 — the quadratic wall ============ */
  step("Softmax attention compares every token with every other token: an NxN matrix. Double N, quadruple cost.",
    "8 tokens: 64 scores. 16,384 tokens: 268 million scores — this is the wall linear attention breaks.",
    function (g) {
      heading(g, "Why N tokens cost NxN scores");
      /* left: softmax NxN matrix */
      TX(g, 210, 165, "Softmax attention", { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 210, 190, "one score per (query, key) pair", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var n = 12, cell = 17, ox = 210 - (n * cell) / 2, oy = 205;
      var cells = [];
      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) {
          var rect = S("rect", {
            x: ox + c * cell, y: oy + r * cell, width: cell - 2, height: cell - 2, rx: 3,
            fill: C.red, opacity: 0
          }, g);
          cells.push({ el: rect, d: (r + c) / (2 * n) });
        }
      }
      S("rect", { x: ox - 4, y: oy - 4, width: n * cell + 4, height: n * cell + 4, rx: 6, fill: "none", stroke: C.line }, g);
      var cnt = TX(g, 210, oy + n * cell + 30, "0 scores", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      /* right: linear state */
      TX(g, 700, 165, "Linear attention", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 700, 190, "all queries read ONE shared state", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var st = S("rect", { x: 620, y: 220, width: 160, height: 120, rx: 10, fill: C.teal, opacity: 0.12, stroke: C.teal, "stroke-width": 2 }, g);
      var lab0 = TX(g, 700, 275, "state", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var lab1 = TX(g, 700, 300, "C x M matrix", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var dots = [];
      for (var q = 0; q < 8; q++) {
        var dy = 370;
        var dot = S("circle", { cx: 560 + q * 40, cy: dy, r: 9, fill: C.blue, opacity: 0 }, g);
        var arr = S("line", { x1: 560 + q * 40, y1: dy - 14, x2: 700, y2: 345, stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
        dots.push({ dot: dot, arr: arr });
      }
      var qLab = TX(g, 630, 410, "queries i = 1 ... N, each one a tiny dot product", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var shown = Math.floor(e * cells.length * 1.15);
          for (var i = 0; i < cells.length; i++) cells[i].el.setAttribute("opacity", i < shown ? 0.55 : 0);
          cnt.textContent = fmt(Math.min(n * n, shown)) + " scores";
          var e2 = clamp(e * 1.6 - 0.5, 0, 1);
          st.setAttribute("opacity", 0.12 * clamp(e2 * 2, 0, 1));
          lab0.setAttribute("opacity", e2 > 0.3 ? 1 : 0);
          lab1.setAttribute("opacity", e2 > 0.3 ? 1 : 0);
          for (var j = 0; j < dots.length; j++) {
            var d = clamp(e2 * 2 - j / dots.length, 0, 1);
            dots[j].dot.setAttribute("opacity", d);
            dots[j].arr.setAttribute("opacity", d * 0.7);
          }
          qLab.setAttribute("opacity", e2 > 0.6 ? 1 : 0);
        }
      };
    });

  /* ============ scene 2 — swap exp for any positive similarity ============ */
  step("exp(q·k) needs an infinite-dimensional feature map, so it cannot be linearized. Any positive similarity can.",
    "phi(x) = elu(x) + 1 is positive everywhere and keeps nonzero gradients — unlike relu's dead zones.",
    function (g) {
      heading(g, "The one swap that unlocks everything");
      TX(g, 90, 170, "Softmax kernel (exact, expensive)", { "font-size": 17, "font-weight": 700, fill: C.red });
      TX(g, 90, 205, "sim(q,k) = exp(q^T k / sqrt(D))", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var bad = TX(g, 90, 235, "no finite phi with phi(q)^T phi(k) = exp(q^T k / sqrt(D))  —  infinite dimensions",
        { "font-size": 14, fill: C.red, opacity: 0 });
      /* elu curve */
      TX(g, 640, 170, "Cheaper positive kernel", { "font-size": 17, "font-weight": 700, fill: C.teal });
      var cx = 640, cy = 330, w = 260, h = 130;
      S("rect", { x: cx, y: cy - h, width: w, height: 2 * h, rx: 8, fill: "none", stroke: C.line }, g);
      S("line", { x1: cx, y1: cy, x2: cx + w, y2: cy, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: cx + w / 2, y1: cy - h, x2: cx + w / 2, y2: cy + h, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, cx + w - 6, cy - h + 18, "elu(x) + 1", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
      var dpath = "M";
      for (var i = 0; i <= 40; i++) {
        var u = -3 + i * (6 / 40);
        var v = u >= 0 ? u : Math.exp(u) - 1;
        var px = cx + w / 2 + u * (w / 7);
        var py = cy - v * (h / 3.2);
        dpath += px.toFixed(1) + "," + py.toFixed(1) + (i < 40 ? " L" : "");
      }
      var curve = S("path", { d: dpath, fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-linecap": "round" }, g);
      curve.setAttribute("stroke-dasharray", 700);
      var good = TX(g, 90, 300, "phi(x) = elu(x) + 1", { "font-size": 22, "font-weight": 800, fill: C.ink, opacity: 0 });
      var good2 = TX(g, 90, 330, "always positive -> phi(q)^T phi(k) is a valid similarity", { "font-size": 14, fill: C.sub, opacity: 0 });
      var good3 = TX(g, 90, 356, "elu keeps gradients everywhere (relu's are exactly zero when x < 0)", { "font-size": 14, fill: C.sub, opacity: 0 });
      var pos = TX(g, cx + 8, cy + h - 10, "output > 0 everywhere", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          bad.setAttribute("opacity", e > 0.25 ? 1 : 0);
          curve.setAttribute("stroke-dashoffset", 700 * (1 - clamp(e * 1.5 - 0.3, 0, 1)));
          good.setAttribute("opacity", e > 0.45 ? 1 : 0);
          good2.setAttribute("opacity", e > 0.55 ? 1 : 0);
          good3.setAttribute("opacity", e > 0.65 ? 1 : 0);
          pos.setAttribute("opacity", e > 0.8 ? 1 : 0);
        }
      };
    });

  /* ============ scene 3 — associativity ============ */
  step("Reorder the product: phi(Q)(phi(K)^T V) instead of (phi(Q)phi(K)^T)V. The inner term folds all N keys into one C x M matrix.",
    "One pass over N keys costs N*C*M; every query then reads the same state for another N*C*M — linear in N.",
    function (g) {
      heading(g, "Associativity: fold K and V exactly once");
      TX(g, 90, 170, "Softmax order (what we normally compute)", { "font-size": 15, fill: C.sub });
      var badEq = TX(g, 90, 200, "(phi(Q) phi(K)^T) V", { "font-size": 21, "font-weight": 800, fill: C.ink });
      var badCost = TX(g, 90, 228, "scores matrix is N x N  ->  cost O(N^2 D)", { "font-size": 14, fill: C.red, opacity: 0 });
      var goodEq = TX(g, 90, 275, "phi(Q) (phi(K)^T V)", { "font-size": 21, "font-weight": 800, fill: C.ink, opacity: 0 });
      var goodCost = TX(g, 90, 303, "state S = phi(K)^T V is C x M  ->  cost O(N D^2 M)  (linear in N when N > D^2)", { "font-size": 14, fill: C.teal, opacity: 0 });
      /* visual: N key columns folding into state */
      var foldX = 600, foldY = 300;
      var cols = [];
      for (var i = 0; i < 10; i++) {
        var rect = S("rect", { x: foldX + i * 30, y: foldY, width: 20, height: 90, rx: 3, fill: C.blue, opacity: 0.7 }, g);
        TX(g, foldX + i * 30 + 10, foldY + 112, "k" + (i + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        cols.push(rect);
      }
      var stBox = S("rect", { x: foldX + 40, y: 165, width: 150, height: 64, rx: 8, fill: C.teal, opacity: 0, stroke: C.teal, "stroke-width": 2 }, g);
      var stTxt = TX(g, foldX + 115, 192, "S  (C x M)", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var stTxt2 = TX(g, foldX + 115, 214, "sum_j phi(k_j) v_j^T", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var arrows = [];
      for (var j = 0; j < cols.length; j++) {
        var ar = S("line", { x1: foldX + j * 30 + 10, y1: foldY - 6, x2: foldX + 115, y2: 233, stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
        arrows.push(ar);
      }
      return {
        update: function (t) {
          var e = ease(t);
          badCost.setAttribute("opacity", e > 0.2 ? 1 : 0);
          goodEq.setAttribute("opacity", e > 0.35 ? 1 : 0);
          goodCost.setAttribute("opacity", e > 0.45 ? 1 : 0);
          for (var j = 0; j < cols.length; j++) {
            var d = clamp(e * 2 - 0.4 - j * 0.05, 0, 1);
            cols[j].setAttribute("opacity", 0.7 * (1 - d) + 0.3);
            arrows[j].setAttribute("opacity", d > 0 && d < 1 ? 0.9 : 0);
          }
          var f = clamp(e * 2 - 1.2, 0, 1);
          stBox.setAttribute("opacity", 0.14 * f);
          stTxt.setAttribute("opacity", f);
          stTxt2.setAttribute("opacity", f);
        }
      };
    });

  /* ============ scene 4 — inference is an RNN ============ */
  step("With causal masking the running sums S and Z are all a token needs: update them, read the output, forget the past. That is an RNN.",
    "Token 1 and token 16,384 cost exactly the same: one C x M state update and two dot products.",
    function (g) {
      heading(g, "Causal inference = an RNN in disguise");
      /* code block on the left */
      var code = [
        "S <- S + phi(K_i) V_i^T",
        "Z <- Z + phi(K_i)",
        "V_i_bar = phi(Q_i)^T S / (phi(Q_i)^T Z)"
      ];
      TX(g, 70, 168, "for i = 1 ... N:   (equations 10-12)", { "font-size": 16, "font-weight": 700, fill: C.ink, "font-family": "ui-monospace, monospace" });
      var codeTx = [];
      for (var i = 0; i < code.length; i++) {
        codeTx.push(TX(g, 95, 202 + i * 30, code[i], { "font-size": 17, "font-weight": 700, fill: i === 2 ? C.teal : C.blue, "font-family": "ui-monospace, monospace", opacity: 0 }));
      }
      var tokLab = TX(g, 95, 320, "hidden states: s = S (C x M),  z = Z (C)  — fixed size forever", { "font-size": 14, fill: C.sub, opacity: 0 });
      /* state boxes on the right */
      var sBox = S("rect", { x: 620, y: 170, width: 260, height: 90, rx: 10, fill: C.blue, opacity: 0.12, stroke: C.blue, "stroke-width": 2 }, g);
      var sTx = TX(g, 750, 208, "S   (C x M)", { "font-size": 17, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      var sFill = S("rect", { x: 626, y: 176, width: 0, height: 78, rx: 7, fill: C.blue, opacity: 0.3 }, g);
      var zBox = S("rect", { x: 620, y: 285, width: 260, height: 60, rx: 10, fill: C.orange, opacity: 0.12, stroke: C.orange, "stroke-width": 2 }, g);
      var zTx = TX(g, 750, 322, "Z   (C)", { "font-size": 17, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      var zFill = S("rect", { x: 626, y: 291, width: 0, height: 48, rx: 7, fill: C.orange, opacity: 0.3 }, g);
      /* moving token */
      var tok = S("circle", { cx: 570, cy: 230, r: 13, fill: C.teal, opacity: 0 }, g);
      var tokTx = TX(g, 570, 235, "i", { "font-size": 14, "font-weight": 800, fill: C.bg, "text-anchor": "middle", opacity: 0 });
      var outTx = TX(g, 750, 400, "output for token i", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var outBar = S("rect", { x: 620, y: 412, width: 260, height: 26, rx: 6, fill: C.teal, opacity: 0 }, g);
      var note = TX(g, 480, 465, "same work for every i: constant cost per token, constant memory", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < codeTx.length; i++) codeTx[i].setAttribute("opacity", e > 0.12 * i + 0.08 ? 1 : 0);
          tokLab.setAttribute("opacity", e > 0.4 ? 1 : 0);
          var ph = (e * 3) % 1;
          var on = e > 0.25 ? 1 : 0;
          tok.setAttribute("opacity", on);
          tokTx.setAttribute("opacity", on);
          tok.setAttribute("cx", lerp(570, 600, ph));
          sFill.setAttribute("width", 248 * clamp(ph * 1.4, 0, 1));
          zFill.setAttribute("width", 248 * clamp(ph * 1.1, 0, 1));
          outTx.setAttribute("opacity", e > 0.3 ? 1 : 0);
          outBar.setAttribute("opacity", (0.25 + 0.5 * Math.abs(Math.sin(ph * Math.PI))) * on);
          note.setAttribute("opacity", e > 0.7 ? 1 : 0);
        }
      };
    });

  /* ============ scene 5 — constant-memory backward pass ============ */
  step("Training also stays linear: a prefix scan gives grad_phi(Q), a suffix scan gives grad_V and grad_phi(K). ~200 lines of CUDA.",
    "One 11GB GPU: softmax attention tops out at 4,096 tokens; the linear version trains at 16,384.",
    function (g) {
      heading(g, "Backprop without storing every activation");
      /* sequence strip */
      var nT = 12, tw = 58, ox = 70, oy = 190;
      var toks = [];
      for (var i = 0; i < nT; i++) {
        var r = S("rect", { x: ox + i * (tw + 8), y: oy, width: tw, height: 44, rx: 7, fill: C.line, stroke: C.line }, g);
        TX(g, ox + i * (tw + 8) + tw / 2, oy + 28, "t" + (i + 1), { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        toks.push(r);
      }
      /* prefix scan arrow (left to right, above) */
      var pre = S("line", { x1: ox + 10, y1: oy - 22, x2: ox + nT * (tw + 8) - 6, y2: oy - 22, stroke: C.blue, "stroke-width": 3, "stroke-linecap": "round" }, g);
      pre.setAttribute("stroke-dasharray", 840);
      var preLab = TX(g, 480, oy - 34, "prefix scan  i = 1 -> N :   grad_phi(Q_i) = G_i S^T", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      /* suffix scan arrow (right to left, below) */
      var suf = S("line", { x1: ox + nT * (tw + 8) - 6, y1: oy + 66, x2: ox + 10, y2: oy + 66, stroke: C.orange, "stroke-width": 3, "stroke-linecap": "round" }, g);
      suf.setAttribute("stroke-dasharray", 840);
      var sufLab = TX(g, 480, oy + 92, "suffix scan  i = N -> 1 :   grad_V_i = S^T phi(K_i),   grad_phi(K_i) = S V_i", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      /* memory comparison */
      TX(g, 90, 360, "Memory while training (one 11GB GPU)", { "font-size": 16, "font-weight": 800, fill: C.ink });
      var b1 = hbar(g, 90, 385, 320, 20, C.red, "Softmax: max sequence", "4,096");
      var b2 = hbar(g, 90, 435, 320, 20, C.teal, "Linear attention: max sequence", "16,384");
      var txt4x = TX(g, 620, 400, "4x longer sequences", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var txt4000 = TX(g, 620, 432, "and 4000x faster end-to-end generation", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var dPre = 840 * (1 - clamp(e * 1.8, 0, 1));
          pre.setAttribute("stroke-dashoffset", dPre);
          preLab.setAttribute("opacity", e > 0.4 ? 1 : 0);
          suf.setAttribute("stroke-dashoffset", 840 * (1 - clamp(e * 1.8 - 0.5, 0, 1)));
          sufLab.setAttribute("opacity", e > 0.7 ? 1 : 0);
          b1.set(clamp(e * 1.5 - 0.2, 0, 1) * 0.25, e > 0.5);
          b2.set(clamp(e * 1.5 - 0.3, 0, 1), e > 0.6);
          txt4x.setAttribute("opacity", e > 0.75 ? 1 : 0);
          txt4000.setAttribute("opacity", e > 0.85 ? 1 : 0);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("The payoff: 317x faster MNIST generation and 4,462x faster CIFAR-10 generation, with quality that barely moves.",
    "MNIST 0.644 vs 0.621 bits/dim; CIFAR-10 3.40 vs 3.47 bits/dim — similar quality, orders of magnitude faster.",
    function (g) {
      heading(g, "Speed payoff, quality intact");
      TX(g, 90, 170, "Images per second (log scale)", { "font-size": 16, "font-weight": 800, fill: C.ink });
      /* MNIST group */
      TX(g, 130, 203, "MNIST", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var m1 = hbar(g, 130, 240, 420, 22, C.red, "Softmax  (0.45 img/s)", "");
      var m2 = hbar(g, 130, 300, 420, 22, C.teal, "Linear  (142.8 img/s)", "");
      var mSpeed = TX(g, 600, 292, "317x", { "font-size": 26, "font-weight": 800, fill: C.teal, opacity: 0 });
      /* CIFAR group */
      TX(g, 130, 355, "CIFAR-10", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var c1 = hbar(g, 130, 392, 420, 22, C.red, "Softmax  (0.004 img/s)", "");
      var c2 = hbar(g, 130, 452, 420, 22, C.teal, "Linear  (17.85 img/s)", "");
      var cSpeed = TX(g, 600, 444, "4,462x", { "font-size": 26, "font-weight": 800, fill: C.teal, opacity: 0 });
      /* quality note */
      var qLab = TX(g, 130, 484, "bits/dim on test:  MNIST 0.644 vs 0.621     CIFAR-10 3.40 vs 3.47   (lower is better)", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      /* log-scaled widths: log10(0.45)~-0.35 -> use fixed small widths */
      return {
        update: function (t) {
          var e = ease(t);
          m1.set(0.06 * clamp(e * 2, 0, 1), e > 0.2);
          m2.set(0.55 * clamp(e * 2 - 0.1, 0, 1), e > 0.3);
          mSpeed.setAttribute("opacity", e > 0.45 ? 1 : 0);
          c1.set(0.02 * clamp(e * 2 - 0.2, 0, 1), e > 0.5);
          c2.set(0.35 * clamp(e * 2 - 0.3, 0, 1), e > 0.6);
          cSpeed.setAttribute("opacity", e > 0.7 ? 1 : 0);
          qLab.setAttribute("opacity", e > 0.85 ? 1 : 0);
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
    TX(svg, 40, 54, "Transformers are RNNs: linear attention", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Katharopoulos et al., ICML 2020 - fold keys and values into one shared state; every query is a constant-size read.",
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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
