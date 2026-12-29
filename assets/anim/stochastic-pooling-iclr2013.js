/* stochastic-pooling-iclr2013.js — animation for "Stochastic Pooling for Regularization of
   Deep Convolutional Neural Networks" — Zeiler, Fergus — ICLR 2013
   6 scenes: sampling mechanism -> three pooling rules -> CIFAR-10 curves -> Table 5
   test-rule ablation -> Fig. 4 region sweep -> headline numbers.
   Engine copied from perceptual-losses-eccv2016.js */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5 }, g);
    return {
      title: TX(g, x + 14, y + 26, "", { "font-size": 15, "font-weight": 700, fill: color }),
      line: function (i, str, attrs) {
        return TX(g, x + 14, y + 52 + i * 22, str, Object.assign({ "font-size": 14, fill: C.sub }, attrs || {}));
      }
    };
  }

  /* shared helpers for the 3x3 activation region */
  var VALS = [[1.6, 0, 0], [0, 0, 0], [0, 0, 2.4]];
  function grid3(g, x, y, cell, vals, fmt, hot) {
    var cells = [];
    for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
      var v = vals[r][c];
      var rect = S("rect", {
        x: x + c * cell, y: y + r * cell, width: cell - 6, height: cell - 6, rx: 6,
        fill: hot && v > 0 ? C.orange : C.grey, stroke: C.line, "stroke-width": 1
      }, g);
      if (hot && v > 0) rect.setAttribute("opacity", 0.3 + 0.55 * v / 2.4);
      var t = TX(g, x + c * cell + (cell - 6) / 2, y + r * cell + (cell - 6) / 2 + 5, fmt(v), {
        "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle"
      });
      cells.push({ rect: rect, tx: t, v: v, r: r, c: c });
    }
    return cells;
  }

  /* ================= Scene 1 — the mechanism (Fig. 1) ================= */
  step("Step 1: The mechanism (Fig. 1). After ReLU the 3×3 region holds activations like 1.6 and 2.4 with zeros elsewhere. Stochastic pooling turns them into probabilities pᵢ = aᵢ ⁄ Σa, then samples ONE location — the drawn cell keeps the full activation and the gradient.",
    "Fig. 1 — normalize region activations to probabilities, then sample one location",
    function (g) {
      TX(g, 40, 128, "Probabilities over the region, then one draw", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* panel A: raw activations */
      grid3(g, 50, 160, 62, VALS, function (v) { return String(v); }, true);
      TX(g, 50, 382, "region after ReLU", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(g, 50, 402, "a = [1.6, 0, …, 2.4]", { "font-size": 14, fill: C.dim });
      /* arrow A -> B */
      TX(g, 294, 238, "pᵢ = aᵢ ⁄ Σa", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("path", { d: "M 258 256 L 328 256 M 320 250 L 328 256 L 320 262", stroke: C.teal, "stroke-width": 2, fill: "none" }, g);
      /* panel B: probabilities */
      var cellsB = grid3(g, 350, 160, 62, [[0.4, 0, 0], [0, 0, 0], [0, 0, 0.6]],
        function (v) { return v === 0 ? "0" : String(v); }, false);
      var hotB = cellsB.filter(function (c) { return c.v > 0; });
      hotB.forEach(function (c) {
        c.rect.setAttribute("stroke", C.teal);
        c.rect.setAttribute("opacity", 0);
        c.tx.setAttribute("fill", C.teal);
        c.tx.setAttribute("opacity", 0);
      });
      TX(g, 350, 382, "probabilities", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(g, 350, 402, "p = [0.4, 0, …, 0.6]", { "font-size": 14, fill: C.dim });
      /* arrow B -> C */
      TX(g, 590, 238, "sample one", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      S("path", { d: "M 556 256 L 626 256 M 618 250 L 626 256 L 618 262", stroke: C.orange, "stroke-width": 2, fill: "none" }, g);
      /* panel C: sampled output */
      var outG = S("g", { opacity: 0 }, g);
      S("rect", { x: 650, y: 178, width: 156, height: 156, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, outG);
      TX(outG, 728, 252, "s = 2.4", { "font-size": 27, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(outG, 728, 288, "the drawn cell", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 650, 382, "output of the layer", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(g, 650, 402, "gradient flows only to (3,3)", { "font-size": 14, fill: C.dim });
      /* sampling highlight that flickers over panel B */
      var hl = S("rect", { x: 350, y: 160, width: 56, height: 56, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 3, opacity: 0 }, g);
      return {
        update: function (t) {
          var e1 = clamp((t - 0.05) / 0.25, 0, 1);
          hotB.forEach(function (c) {
            c.rect.setAttribute("opacity", e1);
            c.tx.setAttribute("opacity", e1);
          });
          if (t < 0.32) {
            hl.setAttribute("opacity", 0);
          } else if (t < 0.72) {
            var k = Math.floor((t - 0.32) / 0.4 * 7) % 2; /* flicker between the two hot cells */
            var pos = k === 0 ? [350, 160] : [474, 284];
            hl.setAttribute("x", pos[0]); hl.setAttribute("y", pos[1]);
            hl.setAttribute("opacity", 1);
          } else {
            hl.setAttribute("x", 474); hl.setAttribute("y", 284);
            hl.setAttribute("opacity", clamp(1 - (t - 0.72) / 0.1, 0, 1));
          }
          outG.setAttribute("opacity", clamp((t - 0.74) / 0.22, 0, 1));
        }
      };
    });

  /* ================= Scene 2 — three rules on one region ================= */
  step("Step 2: The same region under three rules. Averaging gives 0.44 — every location contributes and gets memorized. Max gives 2.4 — the same winner every pass. Stochastic sampling has the same expected value as averaging, but exposes only ONE location per pass, like dropout.",
    "E[sample] = Σ pᵢaᵢ = the average — but one location per draw",
    function (g) {
      TX(g, 40, 128, "Three rules on the region [1.6, 0 … 0, 2.4]", { "font-size": 20, "font-weight": 800, fill: C.ink });
      grid3(g, 50, 170, 54, VALS, function (v) { return String(v); }, true);
      TX(g, 50, 356, "region after ReLU", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(g, 50, 376, "Σa = 4.0", { "font-size": 14, fill: C.dim });
      var g1 = S("g", { opacity: 0 }, g);
      var c1 = card(g1, 260, 128, 650, 96, C.blue);
      c1.title.textContent = "Average pooling → 0.44";
      c1.line(0, "(1.6 + 2.4) ⁄ 9 — every location contributes; the network memorizes all nine.");
      var g2 = S("g", { opacity: 0 }, g);
      var c2 = card(g2, 260, 238, 650, 96, C.red);
      c2.title.textContent = "Max pooling → 2.4";
      c2.line(0, "Winner-takes-all picks the same cell every pass — memorizes one location.");
      var g3 = S("g", { opacity: 0 }, g);
      var c3 = card(g3, 260, 348, 650, 120, C.teal);
      c3.title.textContent = "Stochastic pooling → sample";
      c3.line(0, "Draw 1.6 with p = 0.4 or 2.4 with p = 0.6. Same expectation as averaging,");
      c3.line(1, "but a single location per pass — dropout-like regularization, no new hyper-parameter.");
      function reveal(gr, t, t0) {
        var e = ease(clamp((t - t0) / 0.2, 0, 1));
        gr.setAttribute("opacity", e);
        gr.setAttribute("transform", "translate(" + (1 - e) * 30 + ",0)");
      }
      return {
        update: function (t) {
          reveal(g1, t, 0.08);
          reveal(g2, t, 0.34);
          reveal(g3, t, 0.6);
        }
      };
    });
  /* ================= Scene 3 — Fig. 3 learning curves (CIFAR-10) ================= */
  function curvePts(g, px, py, pw, ph, pts, color, width) {
    var pl = S("polyline", {
      points: "", fill: "none", stroke: color, "stroke-width": width || 2.5,
      "stroke-linecap": "round", "stroke-linejoin": "round"
    }, g);
    function X(u) { return px + 14 + u * (pw - 28); }
    function Y(e) { return py + ph - 12 - e * (ph - 30) / 95; }
    function at(f) {
      if (f <= 0) return "";
      var segs = [], total = 0, i;
      for (i = 1; i < pts.length; i++) {
        var dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1];
        var L = Math.sqrt(dx * dx + dy * dy); segs.push(L); total += L;
      }
      var target = total * clamp(f, 0, 1), out = [pts[0]], acc = 0;
      for (i = 1; i < segs.length; i++) {
        if (acc + segs[i - 1] <= target) { out.push(pts[i]); acc += segs[i - 1]; }
        else {
          var r = (target - acc) / segs[i - 1];
          out.push([pts[i - 1][0] + r * (pts[i][0] - pts[i - 1][0]),
                    pts[i - 1][1] + r * (pts[i][1] - pts[i - 1][1])]);
          break;
        }
      }
      return out.map(function (p) { return X(p[0]) + "," + Y(p[1]); }).join(" ");
    }
    return { el: pl, at: at, X: X, Y: Y };
  }

  step("Step 3: Learning curves on CIFAR-10 (Fig. 3). Max pooling drives train error to 0% while test error stays flat at 19.40 — pure memorization. Averaging keeps train error low but test error flat at 19.24. Stochastic pooling keeps train error alive (~3.4%) and its test error falls to 15.13 — the sampling noise regularizes the convolutional layers.",
    "Fig. 3 — CIFAR-10: train (red) vs test (teal) error over training epochs",
    function (g) {
      TX(g, 40, 124, "CIFAR-10 error curves — the gap is the story", { "font-size": 19, "font-weight": 800, fill: C.ink });
      S("line", { x1: 700, y1: 118, x2: 726, y2: 118, stroke: C.red, "stroke-width": 3 }, g);
      TX(g, 732, 123, "train", { "font-size": 14, fill: C.sub });
      S("line", { x1: 796, y1: 118, x2: 822, y2: 118, stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, 828, 123, "test", { "font-size": 14, fill: C.sub });
      var panels = [
        { px: 40, name: "Average", note: "train 1.92 · test 19.24",
          tr: [[0, 85], [0.08, 40], [0.2, 8], [0.5, 2.5], [1, 1.92]],
          te: [[0, 90], [0.15, 55], [0.4, 30], [0.7, 22], [1, 19.24]], fin: "19.24" },
        { px: 350, name: "Max", note: "train 0.00 · test 19.40",
          tr: [[0, 85], [0.08, 30], [0.2, 3], [0.4, 0.3], [1, 0]],
          te: [[0, 90], [0.15, 55], [0.4, 30], [0.7, 22], [1, 19.4]], fin: "19.40" },
        { px: 660, name: "Stochastic", note: "train 3.40 · test 15.13",
          tr: [[0, 85], [0.08, 35], [0.2, 5], [0.4, 1.5], [0.6, 2.6], [1, 3.4]],
          te: [[0, 90], [0.15, 55], [0.4, 32], [0.7, 20], [1, 15.13]], fin: "15.13" }
      ];
      var anim = [];
      panels.forEach(function (p, k) {
        var py = 150, pw = 260, ph = 200;
        S("rect", { x: p.px, y: py, width: pw, height: ph, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
        var ttl = TX(g, p.px + 12, py - 10, p.name + " pooling", { "font-size": 16, "font-weight": 700, fill: k === 2 ? C.teal : C.ink });
        var cv = curvePts(g, p.px, py, pw, ph, p.te, C.teal, 3);
        var cr = curvePts(g, p.px, py, pw, ph, p.tr, C.red, 2.5);
        var lab = TX(g, p.px + pw - 14, cv.Y(parseFloat(p.fin)) - 10, p.fin, {
          "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "end", opacity: 0
        });
        anim.push({ cv: cv, cr: cr, lab: lab, k: k });
      });
      TX(g, 40, 396, "Max memorizes (0% train) · average dilutes · stochastic keeps the train error alive while test keeps falling.",
        { "font-size": 15, fill: C.sub });
      TX(g, 40, 420, "3-layer conv net, 3×3 regions, CIFAR-10 (Table 1: 3.40 train / 15.13 test).", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          anim.forEach(function (a) {
            var f = clamp((t - 0.08 - a.k * 0.12) / 0.55, 0, 1);
            a.cv.el.setAttribute("points", a.cv.at(f));
            a.cr.el.setAttribute("points", a.cr.at(clamp(f * 1.15, 0, 1)));
            a.lab.setAttribute("opacity", clamp((f - 0.85) / 0.15, 0, 1));
          });
        }
      };
    });

  /* ================= Scene 4 — Table 5: swapping the test rule ================= */
  step("Step 4: Keep stochastic training, swap the TEST rule (Table 5). One test-time sample costs 2.3 points versus probability weighting; averaging activations at test time destroys the features (53.50). But sampling n = 100 reaches 15.12 — pooling each region with n samples approximates averaging n^d different models.",
    "Table 5 — CIFAR-10 test error %: stochastic training, different test-time pooling",
    function (g) {
      TX(g, 40, 126, "Training stays stochastic — only the test rule changes", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var rows = [
        ["stoch → probability weighting", 15.20, C.teal],
        ["stoch → sampling (n = 1)", 17.49, C.purple],
        ["stoch → sampling (n = 10)", 15.51, C.blue],
        ["stoch → sampling (n = 100)", 15.12, C.teal],
        ["stoch → max", 17.66, C.red],
        ["stoch → average", 53.50, C.orange]
      ];
      var x0 = 340, scale = 9.4; /* 53.5 * 9.4 = 503 px */
      var bars = rows.map(function (r, i) {
        var y = 152 + i * 46;
        TX(g, 40, y + 19, r[0], { "font-size": 15, fill: C.sub });
        var bar = S("rect", { x: x0, y: y, width: 0, height: 26, rx: 5, fill: r[2], opacity: 0.9 }, g);
        var vt = TX(g, x0 + r[1] * scale + 10, y + 19, r[1].toFixed(2), {
          "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0
        });
        return { bar: bar, vt: vt, v: r[1], i: i };
      });
      var ring = S("rect", { x: 32, y: 152 + 3 * 46 - 8, width: 896, height: 42, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      TX(g, 40, 462, "n = 100 ≈ averaging n^d models — 15.12 matches probability weighting (15.20). Test-time averaging: 53.50.",
        { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          bars.forEach(function (b) {
            var f = ease(clamp((t - 0.06 - b.i * 0.09) / 0.5, 0, 1));
            b.bar.setAttribute("width", b.v * scale * f);
            b.vt.setAttribute("opacity", clamp((f - 0.75) / 0.25, 0, 1));
          });
          ring.setAttribute("opacity", clamp((t - 0.78) / 0.18, 0, 1));
        }
      };
    });
  /* ================= Scene 5 — Fig. 4 region-size sweep ================= */
  step("Step 5: Region-size sweep (Fig. 4). Bigger regions average more activations, so the sampling noise shrinks — 3×3 is the sweet spot for stochastic pooling (15.13). Max pooling is worse at every size and stops improving once regions grow.",
    "Fig. 4 — CIFAR-10 test error % by pooling region size (stochastic vs max)",
    function (g) {
      TX(g, 40, 124, "Pool region size vs CIFAR-10 test error", { "font-size": 19, "font-weight": 800, fill: C.ink });
      S("rect", { x: 620, y: 108, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 642, 120, "stochastic (test)", { "font-size": 14, fill: C.sub });
      S("rect", { x: 790, y: 108, width: 14, height: 14, rx: 3, fill: C.red }, g);
      TX(g, 812, 120, "max (test)", { "font-size": 14, fill: C.sub });
      var groups = [["2×2", 16.55, 21.11], ["3×3", 15.13, 19.53], ["4×4", 15.71, 18.59], ["5×5", 15.86, 19.25]];
      var base = 428, scale = 13; /* 21.11*13 = 274 -> top y ≈ 154 */
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [];
      groups.forEach(function (grp, i) {
        var cx = 170 + i * 200;
        TX(g, cx, 458, grp[0], { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
        var b1 = S("rect", { x: cx - 58, y: base, width: 52, height: 0, rx: 4, fill: C.teal }, g);
        var b2 = S("rect", { x: cx + 6, y: base, width: 52, height: 0, rx: 4, fill: C.red }, g);
        var t1 = TX(g, cx - 32, base - 8, grp[1].toFixed(2), { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        var t2 = TX(g, cx + 32, base - 8, grp[2].toFixed(2), { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
        bars.push({ b1: b1, b2: b2, t1: t1, t2: t2, s: grp[1], m: grp[2], i: i });
      });
      var hl = S("rect", { x: 370 - 58 - 4, y: base - 15.13 * scale - 4, width: 60, height: 15.13 * scale + 8, rx: 6, fill: "none", stroke: C.ink, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 40, 486, "3×3 is best for stochastic (15.13); max trails at every size — larger stochastic regions train slower (3.18 → 6.40 train error).",
        { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          bars.forEach(function (b) {
            var f = ease(clamp((t - 0.08 - b.i * 0.09) / 0.5, 0, 1));
            var h1 = b.s * scale * f, h2 = b.m * scale * f;
            b.b1.setAttribute("height", h1); b.b1.setAttribute("y", base - h1);
            b.b2.setAttribute("height", h2); b.b2.setAttribute("y", base - h2);
            b.t1.setAttribute("y", base - h1 - 8); b.t2.setAttribute("y", base - h2 - 8);
            b.t1.setAttribute("opacity", clamp((f - 0.7) / 0.3, 0, 1));
            b.t2.setAttribute("opacity", clamp((f - 0.7) / 0.3, 0, 1));
          });
          hl.setAttribute("opacity", clamp((t - 0.72) / 0.2, 0, 1));
        }
      };
    });

  /* ================= Scene 6 — headline numbers ================= */
  step("Step 6: The headline. One change to the pooling rule — no new hyper-parameter, no extra training cost — improves every benchmark: CIFAR-10 15.13% vs 19.40 for max, CIFAR-100 42.51% beating the previous 45.17 state of the art, SVHN 2.80% (43% relative), MNIST 0.47%.",
    "Tables 1–4 — stochastic pooling test error %",
    function (g) {
      TX(g, 40, 128, "Same network, same cost — only the pooling rule changes", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var tiles = [
        ["CIFAR-10", "15.13%", "vs 19.40 max pooling (Table 1)", C.teal, 45, 152],
        ["CIFAR-100", "42.51%", "beats prior SOTA 45.17 (Table 3)", C.blue, 495, 152],
        ["SVHN", "2.80%", "−43% relative error vs 4.90 (Table 4)", C.purple, 45, 312],
        ["MNIST", "0.47%", "vs 0.55 max pooling (Table 2)", C.orange, 495, 312]
      ];
      var gs = tiles.map(function (tl, i) {
        var gg = S("g", { opacity: 0 }, g);
        S("rect", { x: tl[4], y: tl[5], width: 420, height: 140, rx: 12, fill: "none", stroke: tl[3], "stroke-width": 2 }, gg);
        TX(gg, tl[4] + 20, tl[5] + 34, tl[0], { "font-size": 17, "font-weight": 700, fill: tl[3] });
        TX(gg, tl[4] + 20, tl[5] + 92, tl[1], { "font-size": 44, "font-weight": 800, fill: C.ink });
        TX(gg, tl[4] + 20, tl[5] + 122, tl[2], { "font-size": 15, fill: C.sub });
        return { gg: gg, i: i };
      });
      TX(g, 480, 484, "No hyper-parameter added — the pooling rule is the only difference.", {
        "font-size": 15, fill: C.dim, "text-anchor": "middle"
      });
      return {
        update: function (t) {
          gs.forEach(function (o) {
            var e = ease(clamp((t - 0.06 - o.i * 0.16) / 0.22, 0, 1));
            o.gg.setAttribute("opacity", e);
            o.gg.setAttribute("transform", "translate(0," + (1 - e) * 18 + ")");
          });
        }
      };
    });

  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Stochastic Pooling for Regularization of Deep Convolutional Neural Networks", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zeiler, Fergus — ICLR 2013 — sample the pooling region instead of taking its max", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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