/* ICLR 2021 FedBN (Li et al.). Federated Learning on Non-IID Features via
 * Local Batch Normalization. Clients share labels but not input statistics
 * (feature shift); BatchNorm gains fit each client's own inputs, so FedAvg's
 * averaging corrupts them. Fix: exclude BN parameters from the server average
 * (Algorithm 1). NTK theory: local BN block-diagonalizes the Gram matrix,
 * raising lambda-min (mu0* >= mu0) and speeding linear convergence (Cor 4.6).
 * Results: SVHN 71.04 vs FedAvg 62.86 (Table 11), Office-W 90.5, ABIDE NYU
 * 65.6 (Table 1), MNIST 96.57 vs centralized 96.53 (Table 12).
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/fedbn-iclr2021.js"></script>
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

  /* ============ scene 1 — feature shift: same labels, different pixels ============ */
  step("Federated clients share labels but not input statistics: SVHN is colorful and high-contrast, USPS is grayscale with clean strokes. BatchNorm gains are tuned to each client's own inputs, yet FedAvg averages them - producing a compromise BN that fits nobody.",
    "Same labels, different pixels: shared BN gets mis-normalized for everyone (Sec 3).",
    function (g) {
      var els = [], i, r, c;
      els.push(S("rect", { x: 60, y: 118, width: 330, height: 150, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 80, 146, "Client 1 - SVHN", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(S("rect", { x: 80, y: 160, width: 130, height: 88, rx: 4, fill: "#10161d", stroke: C.line, opacity: 0 }, g));
      var cols = [C.teal, C.orange, C.blue, C.red];
      for (i = 0; i < 8; i++) {
        els.push(S("circle", { cx: 96 + (i % 4) * 32, cy: 184 + Math.floor(i / 4) * 40, r: 10, fill: cols[i % 4], opacity: 0 }, g));
      }
      els.push(TX(g, 226, 196, "colorful,", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 226, 214, "high-contrast", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 226, 232, "pixels", { "font-size": 12.5, fill: C.sub }));
      els.push(S("rect", { x: 570, y: 118, width: 330, height: 150, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 590, 146, "Client 2 - USPS", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(S("rect", { x: 590, y: 160, width: 130, height: 88, rx: 4, fill: "#dfe5ea", opacity: 0 }, g));
      for (i = 0; i < 4; i++) {
        els.push(S("line", { x1: 606 + i * 30, y1: 174, x2: 616 + i * 30, y2: 234, stroke: "#20262c", "stroke-width": 5, "stroke-linecap": "round", opacity: 0 }, g));
      }
      els.push(TX(g, 736, 196, "grayscale,", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 736, 214, "clean strokes,", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 736, 232, "different P(x)", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 480, 200, "same", { "font-size": 15, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 480, 220, "labels", { "font-size": 15, fill: C.dim, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 396, 200, 440, 200, C.dim));
      els.push.apply(els, ARW(g, 564, 200, 520, 200, C.dim));
      els.push(S("rect", { x: 280, y: 296, width: 400, height: 52, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 480, 318, "FedAvg: average ALL layers,", { "font-size": 14, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 480, 338, "including each BN gain and shift", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 300, 272, 420, 292, C.dim, true));
      els.push.apply(els, ARW(g, 660, 272, 540, 292, C.dim, true));
      els.push(S("rect", { x: 280, y: 368, width: 400, height: 40, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 480, 394, "the shared BN gain fits neither client", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle" }));
      els.push(TX(g, 480, 442, "Feature shift: clients' inputs differ even when labels agree (Sec 3).", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 2 — toy example: BN harmonizes, averaging fails ============ */
  step("Toy problem y = cos(w_true x) + epsilon with two clients whose input variances differ. Without BN, each client's loss valley sits at a different w, so the averaged w fails (error 1.23). With local BN (gamma 4.48 and 2.12), both loss surfaces harmonize and one shared w works.",
    "Toy task y = cos(w x) + eps: local error 0.25 becomes 1.23 after averaging w and gamma (Fig 2).",
    function (g) {
      var els = [], i, kk, pts, d, w;
      function curve(x0, x1, yb, yt, fn) {
        pts = [];
        for (i = 0; i <= 60; i++) {
          w = i / 60;
          pts.push([(x0 + (x1 - x0) * w).toFixed(1), (yb - (yb - yt) * clamp(fn(w), 0, 1)).toFixed(1)]);
        }
        d = "M" + pts.map(function (p) { return p[0] + "," + p[1]; }).join(" L ");
        return d;
      }
      function v1(w) { return 1 - Math.exp(-Math.pow(w * 12 - 2.1, 2) / 1.4); }
      function v2(w) { return 1 - Math.exp(-Math.pow(w * 12 - 8.9, 2) / 1.4); }
      els.push(S("rect", { x: 60, y: 112, width: 400, height: 268, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 80, 140, "Without BN: valleys apart", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(S("line", { x1: 90, y1: 340, x2: 440, y2: 340, stroke: C.line, opacity: 0 }, g));
      els.push(S("line", { x1: 90, y1: 160, x2: 90, y2: 340, stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 90, 358, "w = 0", { "font-size": 11.5, fill: C.dim }));
      els.push(TX(g, 440, 358, "w = 12", { "font-size": 11.5, fill: C.dim, "text-anchor": "end" }));
      els.push(S("path", { d: curve(90, 440, 336, 168, v1), stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0 }, g));
      els.push(S("path", { d: curve(90, 440, 336, 168, v2), stroke: C.orange, "stroke-width": 2, fill: "none", opacity: 0 }, g));
      var mx = 90 + (5.5 / 12) * 350;
      els.push(S("line", { x1: mx, y1: 168, x2: mx, y2: 336, stroke: C.red, "stroke-dasharray": "4 4", opacity: 0 }, g));
      els.push(S("circle", { cx: mx, cy: 336 - (336 - 168) * clamp(1 - Math.exp(-Math.pow(5.5 - 2.1, 2) / 1.4), 0, 1), r: 5, fill: C.red, opacity: 0 }, g));
      els.push(TX(g, mx + 10, 161, "avg w", { "font-size": 12, fill: C.red }));
      els.push(TX(g, 96, 161, "client 1 wants w ~ 2.1", { "font-size": 12, fill: C.teal }));
      els.push(TX(g, 318, 161, "client 2 wants w ~ 8.9", { "font-size": 12, fill: C.orange }));
      els.push(S("rect", { x: 500, y: 112, width: 400, height: 268, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 520, 140, "With local BN: harmonized", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(S("line", { x1: 530, y1: 340, x2: 880, y2: 340, stroke: C.line, opacity: 0 }, g));
      els.push(S("line", { x1: 530, y1: 160, x2: 530, y2: 340, stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 530, 358, "w = 0", { "font-size": 11.5, fill: C.dim }));
      els.push(TX(g, 880, 358, "w = 12", { "font-size": 11.5, fill: C.dim, "text-anchor": "end" }));
      function flat(w) { return 0.06 + 0.02 * Math.sin(w * 18); }
      els.push(S("path", { d: curve(530, 880, 336, 250, flat), stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0 }, g));
      els.push(S("path", { d: curve(530, 880, 334, 252, flat), stroke: C.orange, "stroke-width": 2, fill: "none", opacity: 0, "stroke-dasharray": "1 0" }, g));
      els.push(TX(g, 545, 220, "gamma = 4.48 / 2.12 per client", { "font-size": 12, fill: C.sub }));
      els.push(TX(g, 545, 240, "both surfaces flatten and align", { "font-size": 12, fill: C.sub }));
      els.push(TX(g, 620, 300, "one shared w now works", { "font-size": 12.5, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 480, 402, "BN = scale input by local empirical std; it removes the variance mismatch (Sec 2.1).", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      var ctr = makeCounters(g, [
        { x: 380, c: C.teal, label: "error at each local optimum" },
        { x: 620, c: C.red, label: "error at averaged w, gamma" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["0.25", "1.23"]);
        }
      };
    });

  /* ============ scene 3 — the FedBN rule ============ */
  step("FedBN is FedAvg with one exclusion: BatchNorm parameters are never averaged. Clients still run E epochs of local SGD over all layers, so their BN statistics stay fitted to local data; the server averages only conv and FC weights. Communication volume is unchanged.",
    "One exclusion in the averaging step - communication cost stays exactly FedAvg (Alg 1).",
    function (g) {
      var els = [], i, j;
      function client(yTop, name) {
        els.push(S("rect", { x: 60, y: yTop, width: 280, height: 104, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, 78, yTop + 26, name, { "font-size": 14, "font-weight": 700, fill: C.ink }));
        var bx = 78;
        var blocks = [["conv", C.teal], ["BN", C.orange], ["FC", C.teal]];
        for (j = 0; j < 3; j++) {
          els.push(S("rect", { x: bx, y: yTop + 40, width: 72, height: 34, rx: 5, fill: "#10161d", stroke: blocks[j][1], "stroke-width": 1.6, opacity: 0 }, g));
          els.push(TX(g, bx + 36, yTop + 62, blocks[j][0], { "font-size": 13, fill: blocks[j][1], "text-anchor": "middle", "font-weight": 700 }));
          bx += 84;
        }
        els.push(TX(g, 78, yTop + 94, "local SGD, E epochs - BN stats from local batches", { "font-size": 11.5, fill: C.dim }));
      }
      client(118, "Client 1");
      client(238, "Client 2");
      els.push(S("rect", { x: 620, y: 150, width: 280, height: 150, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 640, 178, "Server (every E-th step)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(S("rect", { x: 640, y: 192, width: 110, height: 30, rx: 5, fill: "#10161d", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 695, 212, "conv + FC", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", "font-weight": 700 }));
      els.push(TX(g, 762, 212, "averaged", { "font-size": 12.5, fill: C.sub }));
      els.push(S("rect", { x: 640, y: 232, width: 110, height: 30, rx: 5, fill: "#10161d", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 695, 252, "BN gamma, beta", { "font-size": 11.5, fill: C.red, "text-anchor": "middle", "font-weight": 700 }));
      els.push(TX(g, 762, 252, "never averaged", { "font-size": 12.5, fill: C.red }));
      els.push(TX(g, 640, 286, "weights travel; BN stays on device", { "font-size": 11.5, fill: C.dim }));
      els.push.apply(els, ARW(g, 348, 170, 612, 196, C.blue));
      els.push.apply(els, ARW(g, 612, 236, 348, 262, C.teal));
      els.push(TX(g, 480, 180, "local models", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 480, 262, "global weights", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("rect", { x: 60, y: 366, width: 840, height: 44, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 480, 394, "gamma, beta live on each client forever - a new hospital warms up its own BN, nobody retrains", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 4 — theory: block-diagonal kernel ============ */
  step("NTK analysis: FedAvg's limiting Gram matrix G couples all clients' samples together. FedBN's G* is block-diagonal - same-client pairs only. Block-diagonalizing raises the smallest eigenvalue (mu0* >= mu0), so the linear rate (1 - eta*mu/2)^t contracts at least as fast.",
    "Block-diagonal kernel: lambda_min rises, so FedBN's linear rate beats FedAvg (Cor 4.6).",
    function (g) {
      var els = [], i, j, kk;
      function grid(x0, y0, fedAvg) {
        var n = 6, cs = 18;
        for (i = 0; i < n; i++) {
          for (j = 0; j < n; j++) {
            var sameBlock = (i < 3) === (j < 3);
            var fill;
            if (sameBlock) fill = fedAvg ? "#1b3a31" : "#1f5c4c";
            else fill = fedAvg ? "#4a2530" : "#10161d";
            els.push(S("rect", { x: x0 + j * cs, y: y0 + i * cs, width: cs - 2, height: cs - 2, fill: fill, stroke: "#0e1217", opacity: 0 }, g));
          }
        }
        els.push(S("line", { x1: x0 + 3 * cs, y1: y0 - 4, x2: x0 + 3 * cs, y2: y0 + n * cs, stroke: C.red, "stroke-dasharray": "3 3", opacity: 0 }, g));
        els.push(S("line", { x1: x0 - 4, y1: y0 + 3 * cs, x2: x0 + n * cs, y2: y0 + 3 * cs, stroke: C.red, "stroke-dasharray": "3 3", opacity: 0 }, g));
      }
      els.push(TX(g, 60, 132, "FedAvg kernel G(infinity)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      grid(60, 148, true);
      els.push(TX(g, 60, 290, "all samples coupled:", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 60, 308, "cross-client cells pull lambda_min down", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 540, 132, "FedBN kernel G*(infinity)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      grid(540, 148, false);
      els.push(TX(g, 540, 290, "block-diagonal: clients interact", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 540, 308, "only within their own block", { "font-size": 12.5, fill: C.sub }));
      els.push(S("rect", { x: 60, y: 336, width: 840, height: 48, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 480, 358, "lambda_min(G*) >= lambda_min(G)  =>  mu0* >= mu0", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 480, 377, "error contracts as (1 - eta*mu0/2)^t  with mu0* >= mu0  =>  FedBN is at least as fast (Thm 4.4, Cor 4.5-4.6)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 5 — digits benchmark ============ */
  step("Digits benchmark: one dataset per client, only 10% of samples, E = 1 local epoch. FedBN posts 71.04 on SVHN where FedAvg stalls at 62.86 - below single-client training - and it wins all five datasets.",
    "FedBN wins all five digit datasets; FedAvg can even lose to single-client training (Table 11).",
    function (g) {
      var els = [], kk;
      var rows = [
        { y: 150, label: "SingleSet", v: 65.25, w: 123, c: "#66737f" },
        { y: 200, label: "FedAvg", v: 62.86, w: 94, c: C.orange },
        { y: 250, label: "FedProx", v: 63.08, w: 97, c: "#66737f" },
        { y: 300, label: "FedBN", v: 71.04, w: 193, c: C.teal }
      ];
      els.push(TX(g, 60, 128, "SVHN test accuracy (%)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        els.push(TX(g, 60, r.y + 16, r.label, { "font-size": 14, "font-weight": 700, fill: r.c === "#66737f" ? C.sub : r.c }));
        els.push(S("rect", { x: 160, y: r.y, width: r.w, height: 24, rx: 4, fill: r.c, opacity: 0 }, g));
        els.push(TX(g, 160 + r.w + 10, r.y + 17, r.v.toFixed(2), { "font-size": 14, "font-weight": 700, fill: C.ink }));
      }
      els.push(TX(g, 60, 368, "FedBN also wins USPS 96.97, SynthDigits 83.19, MNIST-M 78.33, MNIST 96.57", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 380, c: C.teal, label: "FedBN SVHN accuracy" },
        { x: 620, c: C.orange, label: "FedAvg SVHN accuracy" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["71.04", "62.86"]);
        }
      };
    });

  /* ============ scene 6 — headline: real-world feature shift ============ */
  step("Real-world feature shift: FedBN reaches 90.5 on Office-Caltech10 W, 65.6 on ABIDE NYU hospital data, and 96.57 on MNIST - matching 96.53 from centralized training with pooled data.",
    "FedBN matches centralized training that sees every sample (Table 12).",
    function (g) {
      var els = [], kk, i;
      els.push(S("rect", { x: 60, y: 116, width: 840, height: 64, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 480, 143, "One-line change: exclude BatchNorm from the server average", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 480, 165, "local BN + FedAvg everywhere else; communication cost unchanged (Algorithm 1)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      var cards = [
        { x: 60, v: "90.5", l1: "Office-Caltech10 W", l2: "vs 85.1 FedAvg, 84.4 FedProx" },
        { x: 350, v: "65.6", l1: "ABIDE NYU (medical)", l2: "vs 63.3 FedProx, 62.7 FedAvg" },
        { x: 640, v: "96.57", l1: "MNIST", l2: "vs 96.53 centralized" }
      ];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        els.push(S("rect", { x: cd.x, y: 204, width: 260, height: 118, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, cd.x + 130, 254, cd.v, { "font-size": 34, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }));
        els.push(TX(g, cd.x + 130, 282, cd.l1, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        els.push(TX(g, cd.x + 130, 304, cd.l2, { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(TX(g, 480, 360, "FedBN >= baselines on digits, domain-shift and hospital data (Tables 1, 11, 12)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
      var ctr = makeCounters(g, [
        { x: 380, c: C.teal, label: "mean gain, Office-Caltech10" },
        { x: 620, c: C.blue, label: "extra comms vs FedAvg" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["+6%", "0"]);
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "FedBN: Don't Average BatchNorm", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Li et al. (ICLR 2021): local BatchNorm + FedAvg averaging fixes feature shift with zero extra cost", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      return { g: g, build: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);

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
      scenes[state.idx].build.update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capTx.textContent = STEPS[state.idx].caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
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

    prevB.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    nextB.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    playB.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };

    state.raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();