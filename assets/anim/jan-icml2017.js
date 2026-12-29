/* PaperAward animation — Deep Transfer Learning with Joint Adaptation Networks (ICML 2017), id: jan-icml2017
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, str, col, op) {
    S("rect", { x: x, y: y, width: w, height: 36, rx: 9, fill: "#131c26", stroke: C.line, "stroke-width": 1 }, g);
    return TX(g, x + 14, y + 24, str, { "font-size": 14, "font-weight": 700, fill: col || C.ink, opacity: op === undefined ? 1 : op });
  }

  /* Scene 1 — the problem: same classes, three cameras, shifted distributions */
  step("Office-31 shares 31 categories across Amazon, Webcam and DSLR — same labels, but each camera shifts the pixel and feature distributions.",
    "§1: dataset shift moves the joint P(X,Y); marginal-only matching misses how the layers move together.",
    function (g) {
      TX(g, 40, 130, "Same classes, three cameras — the distribution moves", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 158, "Office-31: 4,652 images, 31 shared categories, 6 transfer tasks (e.g. A→W).", { "font-size": 15, fill: C.dim });
      var doms = [
        { x: 70, name: "A — Amazon", col: C.teal, note: "product photos", pts: [[55, 60], [110, 40], [160, 75], [80, 110], [140, 120], [105, 80]] },
        { x: 370, name: "W — Webcam", col: C.orange, note: "cluttered desk shots", pts: [[40, 90], [95, 55], [150, 45], [70, 125], [125, 105], [170, 95]] },
        { x: 670, name: "D — DSLR", col: C.purple, note: "high-res studio", pts: [[60, 45], [120, 70], [165, 50], [85, 105], [135, 125], [100, 135]] }
      ];
      var panels = [];
      doms.forEach(function (d, di) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: d.x, y: 190, width: 220, height: 170, rx: 12, fill: "#131c26", stroke: C.line, "stroke-width": 1.5 }, grp);
        TX(grp, d.x + 16, 220, d.name, { "font-size": 16, "font-weight": 700, fill: C.ink });
        d.pts.forEach(function (p) {
          S("circle", { cx: d.x + p[0], cy: 235 + p[1], r: 7, fill: d.col, opacity: 0.85 }, grp);
        });
        TX(grp, d.x + 16, 385, d.note, { "font-size": 13, fill: C.dim });
        panels.push(grp);
      });
      var c1 = chip(g, 70, 415, 480, "labels agree, pixels differ: P(X_s) ≠ Q(X_t)", C.ink, 0);
      var c2 = chip(g, 570, 415, 350, "even the coupling P(X,Y) can move", C.ink, 0);
      return {
        update: function (t) {
          panels.forEach(function (p, i) {
            p.setAttribute("opacity", ease(clamp((t - i * 0.16) / 0.25, 0, 1)));
          });
          c1.setAttribute("opacity", t > 0.62 ? 1 : 0);
          c2.setAttribute("opacity", t > 0.74 ? 1 : 0);
        }
      };
    });

  /* Scene 2 — the architecture: tap several high layers, embed the joint */
  step("One shared CNN is tapped at the layers where features turn task-specific; their activations are embedded jointly and the JMMD gap becomes the penalty.",
    "Fig. 1(a): AlexNet taps fc6/fc7/fc8, ResNet taps pool5/fc; the tensor kernel keeps JMMD computable.",
    function (g) {
      TX(g, 40, 130, "Tap the high layers, align them jointly", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 158, "Early layers stay general and transfer safely; late layers carry the shift.", { "font-size": 15, fill: C.dim });
      var boxes = [
        { t: "image", s: "source or target", col: C.sub, tap: false },
        { t: "conv 1–5", s: "generic features", col: C.sub, tap: false },
        { t: "pool5", s: "ResNet tap", col: C.orange, tap: true },
        { t: "fc6", s: "AlexNet tap", col: C.orange, tap: true },
        { t: "fc7", s: "AlexNet tap", col: C.orange, tap: true },
        { t: "fc8", s: "classifier", col: C.blue, tap: false }
      ];
      var bw = 128, gap = 22, x0 = 52, y0 = 200, bh = 84;
      var grps = [], taps = [];
      boxes.forEach(function (b, i) {
        var x = x0 + i * (bw + gap);
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y0, width: bw, height: bh, rx: 10, fill: "#131c26", stroke: b.col, "stroke-width": b.tap ? 2.5 : 1.5 }, grp);
        TX(grp, x + 14, y0 + 34, b.t, { "font-size": 18, "font-weight": 800, fill: C.ink });
        TX(grp, x + 14, y0 + 60, b.s, { "font-size": 11.5, fill: C.dim });
        grps.push(grp);
        if (b.tap) taps.push([x + bw / 2, y0 + bh]);
        if (i > 0) arrow(g, x - gap + 3, y0 + bh / 2, x - 5, y0 + bh / 2, C.dim);
      });
      var ten = S("g", { opacity: 0 }, g);
      S("rect", { x: 340, y: 350, width: 440, height: 46, rx: 10, fill: "#131c26", stroke: C.purple, "stroke-width": 2.5 }, ten);
      TX(ten, 366, 380, "⊗  tensor-product RKHS", { "font-size": 17, "font-weight": 800, fill: C.purple });
      var tapLines = taps.map(function (p, i) {
        var ln = S("line", { x1: p[0], y1: p[1], x2: p[0], y2: p[1], stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
        return [ln, p];
      });
      var c1 = chip(g, 70, 420, 420, "minimize  CE(source) + λ · JMMD(P, Q)", C.ink, 0);
      var c2 = chip(g, 510, 420, 410, "JMMD = 0  ⟺  joint activations match exactly", C.ink, 0);
      return {
        update: function (t) {
          grps.forEach(function (e, i) { e.setAttribute("opacity", ease(clamp((t - i * 0.08) / 0.2, 0, 1))); });
          var te = ease(clamp((t - 0.5) / 0.25, 0, 1));
          ten.setAttribute("opacity", te);
          tapLines.forEach(function (tl, i) {
            var le = ease(clamp((t - 0.55 - i * 0.06) / 0.2, 0, 1));
            tl[0].setAttribute("opacity", le > 0 ? 1 : 0);
            tl[0].setAttribute("y2", tl[1][1] + (350 - tl[1][1]) * le);
          });
          c1.setAttribute("opacity", t > 0.78 ? 1 : 0);
          c2.setAttribute("opacity", t > 0.88 ? 1 : 0);
        }
      };
    });

  /* Scene 3 — toy example: identical marginals, opposite coupling */
  step("Toy activations: source has Z2 = +Z1, target has Z2 = −Z1. Every marginal matches, so per-layer MMD is blind — the joint gap JMMD ≈ 0.964 shouts.",
    "k(a,b) = exp(−(a−b)²): within ≈ 0.500, cross ≈ 0.018 = e⁻⁴; quadratic JMMD ≈ 1 − 2×0.018 ≈ 0.964.",
    function (g) {
      TX(g, 40, 130, "Identical marginals, opposite coupling", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 158, "Each layer's values are ±1 with probability ½ in both domains — yet the layers move together differently.", { "font-size": 15, fill: C.dim });
      function plot(cx, cy, col, tag, pts) {
        S("line", { x1: cx - 100, y1: cy, x2: cx + 100, y2: cy, stroke: C.line, "stroke-width": 1.5 }, g);
        S("line", { x1: cx, y1: cy - 100, x2: cx, y2: cy + 100, stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, cx + 104, cy + 5, "Z₁", { "font-size": 13, fill: C.dim });
        TX(g, cx + 8, cy - 104, "Z₂", { "font-size": 13, fill: C.dim });
        TX(g, cx - 90, cy - 120, tag, { "font-size": 16, "font-weight": 700, fill: col });
        var dots = pts.map(function (p) {
          return S("circle", { cx: cx + p[0] * 62, cy: cy - p[1] * 62, r: 9, fill: col, opacity: 0 }, g);
        });
        return dots;
      }
      var sd = plot(250, 300, C.teal, "source:  Z₂ = +Z₁", [[1, 1], [-1, -1]]);
      var td = plot(710, 300, C.red, "target:  Z₂ = −Z₁", [[1, -1], [-1, 1]]);
      var m1 = chip(g, 70, 420, 500, "per-layer MMD: marginals match → 0", C.ink, 0);
      var m2 = chip(g, 590, 420, 330, "JMMD ≈ 0.964 — coupling caught", C.teal, 0);
      return {
        update: function (t) {
          sd.forEach(function (d, i) { d.setAttribute("opacity", ease(clamp((t - i * 0.1) / 0.2, 0, 1)) * 0.9); });
          td.forEach(function (d, i) { d.setAttribute("opacity", ease(clamp((t - 0.25 - i * 0.1) / 0.2, 0, 1)) * 0.9); });
          m1.setAttribute("opacity", t > 0.6 ? 1 : 0);
          m2.setAttribute("opacity", t > 0.78 ? 1 : 0);
        }
      };
    });

  /* Scene 4 — linear-time unbiased estimator */
  step("The quadratic estimator needs every pair; pairing adjacent samples (2i−1, 2i) keeps the estimator unbiased and drops the cost to linear time.",
    "Eq. 11: equal source/target counts per batch cancel the size bias; gradients back-prop in O(n).",
    function (g) {
      TX(g, 40, 130, "From O(n²) pairs to one SGD-friendly average", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 158, "Same expectation structure — just a different way to sample the pairs.", { "font-size": 15, fill: C.dim });
      TX(g, 90, 210, "quadratic: all pairs", { "font-size": 16, "font-weight": 700, fill: C.sub });
      TX(g, 570, 210, "linear-time: pairs (2i−1, 2i)", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var quadLines = [], linLines = [];
      var i, j;
      for (i = 0; i < 6; i++) {
        for (j = i + 1; j < 6; j++) {
          var qx1 = 100 + i * 52, qx2 = 100 + j * 52, qh = 10 + (j - i) * 8;
          quadLines.push(S("path", { d: "M " + qx1 + " 268 Q " + ((qx1 + qx2) / 2) + " " + (268 - qh) + " " + qx2 + " 268", fill: "none", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
        }
      }
      for (i = 0; i < 6; i++) {
        S("circle", { cx: 100 + i * 52, cy: 268, r: 7, fill: C.blue }, g);
        S("circle", { cx: 580 + i * 52, cy: 268, r: 7, fill: C.teal }, g);
      }
      for (i = 0; i < 5; i += 2) {
        linLines.push(S("line", { x1: 580 + i * 52, y1: 268, x2: 580 + (i + 1) * 52, y2: 268, stroke: C.teal, "stroke-width": 4, opacity: 0 }, g));
      }
      TX(g, 100, 300, "15 kernel evaluations for 6 samples", { "font-size": 13, fill: C.dim });
      TX(g, 580, 300, "3 pairs for 6 samples — O(n) total", { "font-size": 13, fill: C.dim });
      var c1 = chip(g, 70, 340, 430, "n = n_s: equal source & target per batch", C.ink, 0);
      var c2 = chip(g, 520, 340, 400, "λ_p = 2/(1+e^(−10p)) − 1: ramp 0 → 1", C.ink, 0);
      var c3 = chip(g, 70, 392, 850, "pairs average kernel products over layers — one backward pass per step, exactly like cross-entropy", C.ink, 0);
      return {
        update: function (t) {
          quadLines.forEach(function (l, k) { l.setAttribute("opacity", ease(clamp((t - k * 0.02) / 0.15, 0, 1)) * 0.45); });
          linLines.forEach(function (l, k) { l.setAttribute("opacity", ease(clamp((t - 0.4 - k * 0.08) / 0.15, 0, 1))); });
          c1.setAttribute("opacity", t > 0.62 ? 1 : 0);
          c2.setAttribute("opacity", t > 0.72 ? 1 : 0);
          c3.setAttribute("opacity", t > 0.84 ? 1 : 0);
        }
      };
    });

  /* Scene 5 — JAN-A: adversarial heads maximize the JMMD */
  step("JAN-A replaces the fixed kernel with learned heads θ that maximize the same JMMD, while the CNN minimizes it — a richer, easier-to-train discrepancy test.",
    "Eq. 12: min_f max_θ CE + λ·JMMD(θ); unlike RevGrad's discriminator, this adversary trains easily.",
    function (g) {
      TX(g, 40, 130, "JAN-A: the discrepancy gets a learned adversary", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 158, "Fixed Gaussian kernels can vanish in high dimensions; learned statistics find any shift.", { "font-size": 15, fill: C.dim });
      var feat = S("g", { opacity: 0 }, g);
      S("rect", { x: 380, y: 195, width: 200, height: 60, rx: 10, fill: "#131c26", stroke: C.sub, "stroke-width": 1.5 }, feat);
      TX(feat, 400, 232, "shared CNN layers", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var fBox = S("g", { opacity: 0 }, g);
      S("rect", { x: 110, y: 320, width: 200, height: 60, rx: 10, fill: "#131c26", stroke: C.teal, "stroke-width": 2 }, fBox);
      TX(fBox, 130, 357, "f  classifier", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var tBox = S("g", { opacity: 0 }, g);
      S("rect", { x: 650, y: 320, width: 200, height: 60, rx: 10, fill: "#131c26", stroke: C.purple, "stroke-width": 2 }, tBox);
      TX(tBox, 670, 357, "θ  heads", { "font-size": 16, "font-weight": 700, fill: C.purple });
      var aL = arrow(g, 380, 255, 240, 315, C.teal);
      var aR = arrow(g, 580, 255, 720, 315, C.purple);
      aL.setAttribute("opacity", 0); aR.setAttribute("opacity", 0);
      var tL = TX(g, 150, 290, "minimize", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
      var tR = TX(g, 652, 276, "maximize", { "font-size": 14, "font-weight": 700, fill: C.purple, opacity: 0 });
      var c1 = chip(g, 70, 400, 400, "min_f  max_θ  CE + λ · JMMD(θ)", C.ink, 0);
      var c2 = chip(g, 490, 400, 430, "Fig. 1(b): heads tap the same layers as JAN", C.ink, 0);
      return {
        update: function (t) {
          feat.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
          var e1 = ease(clamp((t - 0.25) / 0.25, 0, 1));
          fBox.setAttribute("opacity", e1); aL.setAttribute("opacity", e1); tL.setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.5) / 0.25, 0, 1));
          tBox.setAttribute("opacity", e2); aR.setAttribute("opacity", e2); tR.setAttribute("opacity", e2);
          c1.setAttribute("opacity", t > 0.74 ? 1 : 0);
          c2.setAttribute("opacity", t > 0.86 ? 1 : 0);
        }
      };
    });

  /* Scene 6 — headline: Office-31 ResNet average accuracy */
  step("Office-31 with ResNet, average over all 6 transfer tasks: joint alignment lifts the average to 84.3 (JAN) and 84.6 (JAN-A), beating the best prior method by 2.4 points.",
    "Table 1: ResNet 76.1 · DDC 78.3 · DAN 80.4 · RTN 81.6 · RevGrad 82.2 · JAN 84.3 · JAN-A 84.6.",
    function (g) {
      TX(g, 40, 130, "Office-31 (ResNet): average accuracy, all 6 tasks", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var methods = [
        { n: "ResNet", v: 76.1, col: C.dim },
        { n: "DAN", v: 80.4, col: C.blue },
        { n: "RTN", v: 81.6, col: C.blue },
        { n: "RevGrad", v: 82.2, col: C.blue },
        { n: "JAN", v: 84.3, col: C.teal },
        { n: "JAN-A", v: 84.6, col: C.orange }
      ];
      var yb = 402, maxH = 205, bw = 88, gap = 40, x0 = 84;
      var bars = [];
      methods.forEach(function (m, i) {
        var h = m.v / 86 * maxH;
        var x = x0 + i * (bw + gap);
        var r = S("rect", { x: x, y: yb, width: bw, height: 0, rx: 6, fill: m.col, opacity: 0.9 }, g);
        var lab = TX(g, x + 10, yb - 10, m.v.toFixed(1), { "font-size": 16, "font-weight": 800, fill: C.ink, opacity: 0 });
        TX(g, x + 6, yb + 28, m.n, { "font-size": 15, "font-weight": 700, fill: i >= 4 ? C.ink : C.sub });
        bars.push([r, lab, h, i]);
      });
      var c1 = chip(g, 70, 445, 440, "+2.4 avg over RevGrad — the best prior method", C.ink, 0);
      var c2 = chip(g, 530, 445, 390, "hardest task W→A: 70.7 vs 67.4 (RevGrad)", C.ink, 0);
      return {
        update: function (t) {
          bars.forEach(function (b) {
            var e = ease(clamp((t - b[3] * 0.09) / 0.3, 0, 1));
            b[0].setAttribute("height", b[2] * e);
            b[0].setAttribute("y", yb - b[2] * e);
            b[1].setAttribute("y", yb - b[2] * e - 8);
            b[1].setAttribute("opacity", e > 0.9 ? 1 : 0);
          });
          c1.setAttribute("opacity", t > 0.82 ? 1 : 0);
          c2.setAttribute("opacity", t > 0.9 ? 1 : 0);
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Deep Transfer Learning with Joint Adaptation Networks", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Match the joint distribution of activations across several high layers — not each layer's marginal.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();