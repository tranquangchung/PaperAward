/* assets/anim/vicreg-iclr2022.js - animated explainer for
   VICReg: Variance-Invariance-Covariance Regularization (ICLR 2022, Bardes et al.)
   Shared engine lineage.
 * Usage: <script src="assets/anim/vicreg-iclr2022.js"></script>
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
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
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

  /* ---------- local helpers ---------- */
  function chip(g, x, y, w, txt, col, size) {
    S("rect", { x: x, y: y, width: w, height: 32, rx: 8, fill: "rgba(61,73,86,0.25)", stroke: col, "stroke-width": 1.4 }, g);
    TX(g, x + 14, y + 22, txt, { "font-size": size || 14, fill: col });
  }
  function scatterPos(seed, CX, CY, R) {
    var a = seed * 2.399963, r = R * (0.35 + 0.65 * ((seed * 37) % 97) / 97);
    return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
  }

  /* ================= scene 1 - the collapse trap ================= */
  step(
    "The only term that knows about the two views is the invariance loss: mean squared distance between paired embeddings. Minimized alone, its favorite solution is degenerate - map every image to the same vector and the loss is exactly zero. That is representation collapse.",
    "Similarity alone: the cheapest way to get zero loss is one constant embedding",
    function (g) {
      var ctr = makeCounters(g, [
        { x: 640, c: C.blue, label: "embeddings in batch" },
        { x: 830, c: C.red, label: "distinct points" }
      ]);
      var CX = 280, CY = 240, R = 150;
      S("circle", { cx: CX, cy: CY, r: R + 24, fill: "none", stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 6" }, g);
      TX(g, CX, CY + R + 58, "one batch of embeddings (2-D sketch)", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var dots = [];
      for (var i = 0; i < 8; i++) {
        dots.push(S("circle", { cx: CX, cy: CY, r: 6, fill: i % 2 ? C.blue : C.teal }, g));
      }
      var hub = S("circle", { cx: CX, cy: CY, r: 4, fill: C.red, opacity: 0 }, g);
      TX(g, 560, 140, "s(Z, Z') =", { "font-size": 17, fill: C.sub });
      TX(g, 560, 168, "(1/n) sum ||z_i - z'_i||^2", { "font-size": 15, fill: C.sub });
      chip(g, 560, 196, 300, "pulls views of one image together", C.teal, 14);
      chip(g, 560, 240, 300, "rewarded most by: all points equal", C.red, 14);
      chip(g, 560, 284, 300, "loss 0, no information left", C.red, 14);
      TX(g, 560, 350, "BYOL / SimSiam dodge this with", { "font-size": 14, fill: C.dim });
      TX(g, 560, 370, "stop-gradient or momentum encoders -", { "font-size": 14, fill: C.dim });
      TX(g, 560, 390, "VICReg makes it explicit instead.", { "font-size": 14, fill: C.sub });
      ctr.set(["0", "0"]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 8; i++) {
            var p = scatterPos(i + 3, CX, CY, R);
            dots[i].setAttribute("cx", p[0] + (CX - p[0]) * e);
            dots[i].setAttribute("cy", p[1] + (CY - p[1]) * e);
            dots[i].setAttribute("opacity", 1 - 0.75 * e);
          }
          hub.setAttribute("opacity", e);
          ctr.set([String(Math.round(8 * (1 - e) + 8 * e)), String(Math.max(1, Math.round(8 - 7 * e)))]);
        }
      };
    }
  );

  /* ================= scene 2 - the architecture ================= */
  step(
    "VICReg keeps the simplest joint-embedding architecture: two branches, each an encoder (ResNet-50, 2048-dim) followed by an expander (three 8192-wide layers). The loss acts only on the embeddings; the expander is discarded after pretraining.",
    "Two views -> encoder -> expander -> loss; nothing else is required of the branches",
    function (g) {
      function box(x, y, w, h, txt, col, sub) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "rgba(61,73,86,0.22)", stroke: col, "stroke-width": 1.5 }, g);
        TX(g, x + w / 2, y + (sub ? 24 : h / 2 + 6), txt, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (sub) TX(g, x + w / 2, y + 44, sub, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      box(60, 200, 110, 60, "I", C.sub, "batch of images");
      arrow(g, 170, 215, 235, 150, C.line);
      arrow(g, 170, 250, 235, 315, C.line);
      TX(g, 176, 172, "x = t(i)", { "font-size": 13, fill: C.dim });
      TX(g, 176, 300, "x' = t'(i)", { "font-size": 13, fill: C.dim });
      box(240, 122, 150, 56, "encoder f", C.blue, "ResNet-50 -> 2048");
      box(240, 287, 150, 56, "encoder f'", C.blue, "any weights / arch");
      arrow(g, 390, 150, 455, 150, C.line);
      arrow(g, 390, 315, 455, 315, C.line);
      box(460, 122, 150, 56, "expander h", C.teal, "3 x 8192, BN+ReLU");
      box(460, 287, 150, 56, "expander h'", C.teal, "3 x 8192, BN+ReLU");
      arrow(g, 610, 150, 672, 150, C.line);
      arrow(g, 610, 315, 672, 315, C.line);
      box(678, 126, 90, 48, "Z", C.ink, null);
      box(678, 291, 90, 48, "Z'", C.ink, null);
      arrow(g, 723, 174, 723, 226, C.teal);
      arrow(g, 723, 291, 723, 239, C.teal);
      var pulse = dot(g, 723, 180, 4, C.teal);
      chip(g, 790, 200, 150, "s: MSE pulls", C.teal, 13);
      TX(g, 800, 250, "pairs together", { "font-size": 13, fill: C.teal });
      chip(g, 258, 212, 330, "v: std of each dimension >= 1   (per branch)", C.orange, 13);
      chip(g, 258, 254, 330, "c: off-diagonal covariances -> 0   (per branch)", C.purple, 13);
      TX(g, 60, 388, "The two branches may share nothing: not weights, not architecture, not modality.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 110, "augmented views:", { "font-size": 13, fill: C.dim });
      TX(g, 60, 128, "crops + color distortions", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var ph = 0.5 - 0.5 * Math.cos(4 * Math.PI * t);
          pulse.setAttribute("cy", 180 + 100 * ph);
          pulse.setAttribute("opacity", 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(2 * Math.PI * t)));
        }
      };
    }
  );

  /* ================= scene 3 - variance hinge ================= */
  step(
    "The variance term is the paper's new ingredient: for every embedding dimension, a hinge keeps the batch standard deviation above a target (gamma = 1). If a dimension stops varying, the loss fires and pushes it back. The hinge uses std, not variance, so its gradient never dies near the mean.",
    "Per-dimension alarm: std below 1 -> loss fires -> dimension spreads out again",
    function (g) {
      var Y0 = 320, DIMS = 6, bw = 34, gap = 18;
      var LY = 150; /* y for std = 1 (target line) */
      var bars = [], barsR = [];
      for (var i = 0; i < DIMS; i++) {
        var xL = 90 + i * (bw + gap), xR = 560 + i * (bw + gap);
        bars.push(S("rect", { x: xL, y: Y0 - 40, width: bw, height: 40, fill: C.red, rx: 3 }, g));
        barsR.push(S("rect", { x: xR, y: LY, width: bw, height: Y0 - LY, fill: C.teal, rx: 3, opacity: 0.85 }, g));
        TX(g, xL + bw / 2, Y0 + 22, "d" + (i + 1), { "font-size": 13, "text-anchor": "middle", fill: C.dim });
        TX(g, xR + bw / 2, Y0 + 22, "d" + (i + 1), { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      }
      S("line", { x1: 70, y1: LY, x2: 920, y2: LY, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "7 6" }, g);
      TX(g, 920, LY + 26, "std = 1", { "font-size": 13, fill: C.orange, "text-anchor": "end" });
      TX(g, 70, 120, "without hinge: dims shrink together (collapse)", { "font-size": 15, fill: C.red });
      TX(g, 540, 120, "with variance hinge", { "font-size": 15, fill: C.teal });
      chip(g, 70, 366, 460, "v(Z) = (1/d) sum_j max(0, gamma - S(z_j)),  gamma = 1", C.orange, 14);
      TX(g, 560, 388, "S(x) = sqrt(Var(x) + eps): square root keeps", { "font-size": 13, fill: C.dim });
      TX(g, 560, 406, "the gradient alive exactly when collapse starts", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          var shrink = 1 - 0.85 * Math.min(1, e * 1.6);
          for (var i = 0; i < DIMS; i++) {
            var hL = Math.max(3, (Y0 - LY) * shrink);
            bars[i].setAttribute("y", Y0 - hL);
            bars[i].setAttribute("height", hL);
            var wob = 1 - 0.25 * Math.abs(Math.sin(e * 9 + i));
            barsR[i].setAttribute("y", LY + (Y0 - LY) * (1 - wob) * 0.4);
            barsR[i].setAttribute("height", (Y0 - LY) * wob * 1.0 + (Y0 - LY) * 0.4 * (1 - wob));
          }
        }
      };
    }
  );
  /* ================= scene 4 - covariance decorrelation ================= */
  step(
    "The covariance term, borrowed from Barlow Twins, drives the off-diagonal entries of the batch covariance matrix to zero. Dimensions stop moving together, so they stop encoding the same information - informational collapse is gone even though each dimension still varies.",
    "Decorrelation: every dimension must carry its own information",
    function (g) {
      var ctr = makeCounters(g, [{ x: 800, c: C.purple, label: "avg off-diag correlation" }]);
      var CX = 250, CY = 230;
      S("rect", { x: 90, y: 120, width: 320, height: 220, rx: 10, fill: "none", stroke: C.line }, g);
      TX(g, 250, 370, "two embedding dimensions, one batch", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var dots = [];
      for (var i = 0; i < 26; i++) {
        var u = ((i * 53) % 100) / 100 - 0.5, v = ((i * 31) % 100) / 100 - 0.5;
        dots.push({ e: S("circle", { cx: CX, cy: CY, r: 4.5, fill: i % 3 ? C.blue : C.teal }, g), u: u, v: v });
      }
      var MX = 560, MY = 130, N = 6, cw = 30;
      TX(g, MX + N * cw / 2, 116, "covariance of 6 dimensions", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var cells = [];
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var col = r === c ? C.teal : (r + c) % 2 ? C.purple : C.blue;
          cells.push({ e: S("rect", { x: MX + c * (cw + 2), y: MY + r * (cw + 2), width: cw, height: cw, fill: col, rx: 2 }, g), r: r, c: c });
        }
      }
      chip(g, 560, 344, 380, "c(Z) = (1/d) sum over i != j of [C(Z)]_ij ^ 2", C.purple, 14);
      TX(g, 560, 404, "diagonal (variance) handled by the hinge - not this term", { "font-size": 13, fill: C.dim });
      ctr.set(["0.00"]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < dots.length; i++) {
            var d = dots[i];
            var cx = d.u * 260, cy = d.u * 170 + d.v * 26;
            var tx = d.u * 250, ty = d.v * 170;
            d.e.setAttribute("cx", CX + cx + (tx - cx) * e);
            d.e.setAttribute("cy", CY + cy + (ty - cy) * e);
          }
          for (i = 0; i < cells.length; i++) {
            var cl = cells[i];
            var op = cl.r === cl.c ? 0.9 : 0.9 * (1 - e) + 0.06;
            cl.e.setAttribute("opacity", op);
          }
          ctr.set([(0.82 * (1 - e)).toFixed(2)]);
        }
      };
    }
  );

  /* ================= scene 5 - branches need not match ================= */
  step(
    "Because variance and covariance are computed on each branch separately, the two networks never have to be compared to each other. Barlow Twins' cross-correlation term compares the branches, so it needs similar output statistics; VICReg does not. The difference shows up exactly when the branches stop matching.",
    "Per-branch regularization: shared weights, same architecture, even same modality - none required",
    function (g) {
      function card(x, y, w, h, col) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "rgba(61,73,86,0.2)", stroke: col, "stroke-width": 1.5 }, g);
      }
      card(60, 106, 400, 142, C.teal);
      TX(g, 80, 142, "VICReg", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 80, 168, "v and c regularize each branch on its own;", { "font-size": 14, fill: C.sub });
      TX(g, 80, 188, "nothing compares branch 1 to branch 2.", { "font-size": 14, fill: C.sub });
      TX(g, 80, 212, "-> different weights, R50/R101, R50/ViT-S,", { "font-size": 14, fill: C.dim });
      TX(g, 80, 230, "or even raw audio vs mel spectrograms.", { "font-size": 14, fill: C.dim });
      card(500, 106, 400, 142, C.orange);
      TX(g, 520, 142, "Barlow Twins", { "font-size": 17, "font-weight": 700, fill: C.orange });
      TX(g, 520, 168, "cross-correlation matrix compares the", { "font-size": 14, fill: C.sub });
      TX(g, 520, 188, "two branches directly - they must match.", { "font-size": 14, fill: C.sub });
      var rows = [
        ["shared weights -> different weights", "2.1%", "4.5%"],
        ["ResNet-50 / ResNet-101", "68.1%", "65.3%"],
        ["ResNet-50 / ViT-S", "66.2%", "63.9%"]
      ];
      TX(g, 60, 278, "ImageNet linear top-1 after 100 epochs (Table 5)", { "font-size": 15, fill: C.sub });
      TX(g, 660, 278, "VICReg", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(g, 800, 278, "Barlow Twins", { "font-size": 14, "font-weight": 700, fill: C.orange });
      var rowEls = [];
      for (var i = 0; i < 3; i++) {
        var y = 296 + i * 34;
        rowEls.push([
          TX(g, 60, y + 16, rows[i][0], { "font-size": 14, fill: C.sub }),
          TX(g, 690, y + 16, rows[i][1], { "font-size": 15, fill: C.teal }),
          TX(g, 830, y + 16, rows[i][2], { "font-size": 15, fill: C.orange })
        ]);
        S("line", { x1: 60, y1: y + 26, x2: 900, y2: y + 26, stroke: C.line }, g);
      }
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) {
            var o = clamp((e - i * 0.22) / 0.3, 0, 1);
            for (var j = 0; j < 3; j++) rowEls[i][j].setAttribute("opacity", o);
          }
        }
      };
    }
  );

  /* ================= scene 6 - headline result ================= */
  step(
    "The scorecard: 73.2% top-1 linear evaluation on ImageNet - on par with Barlow Twins, with no negatives, clusters, momentum encoders or stop-gradients. The variance term even fixes other methods (BYOL 69.3 -> 70.2%), and it carries VICReg to raw-audio and spectrogram branches (78.4% on ESC-50).",
    "State-of-the-art, simpler mechanism - and a stabilizer other methods borrow",
    function (g) {
      /* mini std-evolution chart */
      var X0 = 70, Y0 = 330, W = 330, H = 190;
      S("rect", { x: X0, y: Y0 - H, width: W, height: H, rx: 8, fill: "none", stroke: C.line }, g);
      TX(g, X0 + 8, Y0 - H - 10, "feature std during pretraining", { "font-size": 14, fill: C.sub });
      S("line", { x1: X0, y1: Y0 - H + 26, x2: X0 + W, y2: Y0 - H + 26, stroke: C.orange, "stroke-dasharray": "5 5", "stroke-width": 1.6 }, g);
      TX(g, X0 + W - 6, Y0 - H + 18, "target", { "font-size": 12, fill: C.orange, "text-anchor": "end" });
      var blue = S("polyline", { fill: "none", stroke: C.blue, "stroke-width": 2.6 }, g);
      var teal = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 2.6 }, g);
      TX(g, X0 + W - 10, Y0 - 12, "epochs ->", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(g, X0 + 14, Y0 - 46, "BYOL / SimSiam: slow shrinkage", { "font-size": 13, fill: C.blue });
      TX(g, X0 + 14, Y0 - 26, "with variance hinge: holds target", { "font-size": 13, fill: C.teal });
      function card(x, y, big, small, col) {
        S("rect", { x: x, y: y, width: 460, height: 78, rx: 10, fill: "rgba(61,73,86,0.2)", stroke: col, "stroke-width": 1.5 }, g);
        TX(g, x + 24, y + 46, big, { "font-size": 30, "font-weight": 800, fill: col });
        TX(g, x + 24 + big.length * 26, y + 36, small[0], { "font-size": 14, fill: C.sub });
        TX(g, x + 24 + big.length * 26, y + 56, small[1], { "font-size": 13, fill: C.dim });
      }
      card(470, 112, "73.2%", ["ImageNet linear top-1 = Barlow Twins,", "no negatives / clusters / tricks (Table 1)"], C.teal);
      card(470, 206, "+0.9", ["BYOL improved by the variance term,", "69.3 -> 70.2, 100 epochs (Table 4)"], C.blue);
      card(470, 300, "78.4%", ["ESC-50 audio: waveform + mel branches,", "vs 75.4 Barlow Twins (Table 6)"], C.purple);
      var ptsB = [], ptsT = [];
      for (var i = 0; i <= 40; i++) {
        var x = X0 + (W - 20) * i / 40 + 10;
        var rise = 30 * Math.exp(-i / 4);
        var bY = Y0 - H + 26 + rise + 55 * (i / 40);
        var tY = Y0 - H + 26 + rise + 3 * Math.sin(i * 1.7) * Math.exp(-i / 18);
        ptsB.push(x.toFixed(1) + "," + clamp(bY, Y0 - H + 20, Y0 - 8).toFixed(1));
        ptsT.push(x.toFixed(1) + "," + clamp(tY, Y0 - H + 20, Y0 - 8).toFixed(1));
      }
      return {
        update: function (t) {
          var n = Math.max(2, Math.floor(ease(t) * 41));
          blue.setAttribute("points", ptsB.slice(0, n).join(" "));
          teal.setAttribute("points", ptsT.slice(0, n).join(" "));
        }
      };
    }
  );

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
    TX(svg, 40, 54, "VICREG: KILL COLLAPSE WITH TWO LOSS TERMS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Invariance pulls views together; variance and covariance keep every dimension alive", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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