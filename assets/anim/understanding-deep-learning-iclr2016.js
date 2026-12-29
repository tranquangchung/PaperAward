/* understanding-deep-learning-iclr2016.js — animation for "Understanding Deep Learning
   Requires Rethinking Generalization" — Zhang, Bengio, Hardt, Recht, Vinyals — ICLR 2016
   5 scenes: randomization protocol -> learning curves -> corruption sweep -> regularizer
   toggles -> interpolation theorem + headline. Engine from perceptual-losses-eccv2016.js */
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

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }

  /* ================= Scene 1 — the randomization protocol ================= */
  step("Step 1: The randomization test. Train identical networks on CIFAR10 with the labels or pixels deliberately destroyed — same SGD settings, no changes. If classical capacity or regularization explained generalization, training should visibly break.",
    "Randomization test: destroy the label-image link; the nets memorize anyway",
    function (g) {
      TX(g, 40, 124, "The randomization test: train the SAME nets on DESTROYED data", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* CIFAR10 card */
      S("rect", { x: 46, y: 150, width: 216, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, 178, "CIFAR10  ·  50k 32×32 images", { "font-size": 13.5, "font-weight": 700, fill: C.sub });
      var imgCols = [C.teal, C.orange, C.blue, C.purple, C.red, C.orange, C.blue, C.teal, C.purple];
      for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
        var tx0 = 62 + c * 64, ty0 = 192 + r * 64;
        S("rect", { x: tx0, y: ty0, width: 58, height: 58, rx: 4, fill: "#161c24", stroke: C.line }, g);
        S("circle", { cx: tx0 + 16 + (c * 7 + r * 5) % 24, cy: ty0 + 20 + (c * 5 + r * 3) % 18, r: 7, fill: imgCols[r * 3 + c], opacity: 0.85 }, g);
        S("rect", { x: tx0 + 8, y: ty0 + 40, width: 30, height: 10, rx: 2, fill: imgCols[r * 3 + c], opacity: 0.5 }, g);
      }
      TX(g, 46, 428, "true inputs", { "font-size": 13, fill: C.dim });
      /* arrow into the net */
      S("line", { x1: 274, y1: 260, x2: 326, y2: 260, stroke: C.dim, "stroke-width": 2 }, g);
      arrowHead(330, 260, "r", C.dim, g);
      /* network box */
      S("rect", { x: 336, y: 165, width: 150, height: 200, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      var lH = [50, 110, 80, 40];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 352 + i * 32, y: 265 - lH[i] / 2, width: 16, height: lH[i], rx: 3, fill: C.blue, opacity: 0.35 + i * 0.15 }, g);
      }
      TX(g, 411, 392, "Inception · AlexNet · MLPs", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 411, 412, "same SGD settings", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      /* variant chips */
      var chips = [
        ["true labels", "baseline", C.teal],
        ["p% random labels", "each label flips w.p. p", C.orange],
        ["100% random labels", "pure noise targets", C.red],
        ["shuffled pixels", "one permutation, all images", C.blue],
        ["random pixels", "new permutation per image", C.red],
        ["Gaussian pixels", "i.i.d. noise images", C.purple]
      ];
      var chipRects = [];
      for (var k = 0; k < chips.length; k++) {
        var cx = 520 + (k % 2) * 196, cy = 160 + Math.floor(k / 2) * 78;
        var rc = S("rect", { x: cx, y: cy, width: 186, height: 60, rx: 9, fill: "none", stroke: chips[k][2], "stroke-width": 1.5 }, g);
        TX(g, cx + 13, cy + 24, chips[k][0], { "font-size": 13.5, "font-weight": 700, fill: chips[k][2] });
        TX(g, cx + 13, cy + 44, chips[k][1], { "font-size": 11.5, fill: C.dim });
        chipRects.push(rc);
      }
      S("line", { x1: 512, y1: 260, x2: 496, y2: 260, stroke: C.dim, "stroke-width": 2 }, g);
      arrowHead(494, 260, "l", C.dim, g);
      TX(g, 40, 472, "Expectation: destroyed labels or pixels should visibly break training — or slow it a lot", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var act = Math.min(5, Math.floor(ease(clamp(t, 0, 1)) * 6));
          for (var i = 0; i < chipRects.length; i++) {
            var on = i === act;
            chipRects[i].setAttribute("stroke-width", on ? 3 : 1.5);
            chipRects[i].setAttribute("fill", on ? chips[i][2] : "none");
            chipRects[i].setAttribute("fill-opacity", on ? 0.12 : 0);
          }
        }
      };
    });

  /* ================= Scene 2 — learning curves (Fig. 1a) ================= */
  step("Step 2: It never breaks (Fig. 1a). Training loss decays to zero for true labels, random labels and Gaussian noise alike — the nets memorize the noise by brute force, losing only a small constant factor of speed.",
    "Fig. 1a: training loss decays to zero for true labels, random labels and noise",
    function (g) {
      TX(g, 40, 124, "Training loss → 0 even when labels or pixels are pure noise (Fig. 1a)", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* axes */
      S("line", { x1: 90, y1: 165, x2: 90, y2: 440, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 90, y1: 440, x2: 880, y2: 440, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 90, 152, "training loss", { "font-size": 12.5, fill: C.dim });
      TX(g, 880, 462, "SGD steps", { "font-size": 12.5, fill: C.dim, "text-anchor": "end" });
      /* legend */
      var leg = [[C.teal, "true labels"], [C.orange, "random labels"], [C.purple, "Gaussian pixels"]];
      for (var i = 0; i < 3; i++) {
        S("line", { x1: 640, y1: 176 + i * 22, x2: 672, y2: 176 + i * 22, stroke: leg[i][0], "stroke-width": 3 }, g);
        TX(g, 680, 180 + i * 22, leg[i][1], { "font-size": 12.5, fill: C.sub });
      }
      /* curves */
      var paths = [
        ["M 90 200 L 210 300 L 330 385 L 450 425 L 570 436 L 880 437", C.teal],
        ["M 90 200 L 210 315 L 350 402 L 510 430 L 670 436 L 880 437", C.orange],
        ["M 90 200 L 210 292 L 320 372 L 440 415 L 560 433 L 880 437", C.purple]
      ];
      var els = [];
      for (var j = 0; j < paths.length; j++) {
        els.push(S("path", {
          d: paths[j][0], fill: "none", stroke: paths[j][1], "stroke-width": 3,
          pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1, "stroke-linecap": "round"
        }, g));
      }
      TX(g, 400, 478, "Every setting reaches ~zero training loss — the net memorized the noise", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(clamp(t, 0, 1));
          for (var i = 0; i < els.length; i++) els[i].setAttribute("stroke-dashoffset", String(1 - e));
        }
      };
    });
  /* ================= Scene 3 — corruption sweep (Fig. 1b–c) ================= */
  step("Step 3: As corruption p grows (Fig. 1b–c), convergence slows only slightly, while test error — equal to the generalization error since train error is 0 — climbs from 0.1 toward the 0.9 chance level.",
    "Fig. 1b-c: modest slowdown; test error climbs from 0.1 to chance (~0.9)",
    function (g) {
      TX(g, 40, 124, "Corrupt more labels (p): training slows a little, test error climbs to chance", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* left panel: slowdown */
      S("line", { x1: 100, y1: 175, x2: 100, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 100, y1: 420, x2: 460, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 100, 162, "slower training (relative steps)", { "font-size": 11.5, fill: C.dim });
      TX(g, 280, 445, "corruption p → 1", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      var slowP = S("path", {
        d: "M 100 400 C 190 396 270 372 340 318 C 390 280 430 230 450 196",
        fill: "none", stroke: C.orange, "stroke-width": 3, pathLength: 1,
        "stroke-dasharray": "1 1", "stroke-dashoffset": 1, "stroke-linecap": "round"
      }, g);
      var slowDot = S("circle", { cx: 100, cy: 400, r: 5, fill: C.orange }, g);
      TX(g, 150, 320, "slowdown: small", { "font-size": 12.5, fill: C.orange });
      TX(g, 150, 338, "constant factor", { "font-size": 12.5, fill: C.orange });
      /* right panel: test error */
      S("line", { x1: 570, y1: 175, x2: 570, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 570, y1: 420, x2: 930, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 570, 162, "test error", { "font-size": 11.5, fill: C.dim });
      TX(g, 750, 445, "corruption p → 1", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 560, y1: 205, x2: 930, y2: 205, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0.5 }, g);
      TX(g, 928, 195, "chance ≈ 0.9", { "font-size": 12, fill: C.red, "text-anchor": "end" });
      var errP = S("path", {
        d: "M 570 418 C 650 412 720 352 790 262 C 840 224 890 208 920 205",
        fill: "none", stroke: C.red, "stroke-width": 3, pathLength: 1,
        "stroke-dasharray": "1 1", "stroke-dashoffset": 1, "stroke-linecap": "round"
      }, g);
      var errDot = S("circle", { cx: 570, cy: 418, r: 5, fill: C.red }, g);
      TX(g, 578, 408, "p=0: error 0.1", { "font-size": 11.5, fill: C.sub });
      TX(g, 480, 480, "train error = 0 everywhere → test error = generalization error", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(clamp(t, 0, 1));
          slowP.setAttribute("stroke-dashoffset", String(1 - e));
          errP.setAttribute("stroke-dashoffset", String(1 - e));
          var L = slowP.getTotalLength();
          if (L > 0) {
            var p1 = slowP.getPointAtLength(L * e);
            slowDot.setAttribute("cx", String(p1.x)); slowDot.setAttribute("cy", String(p1.y));
            var p2 = errP.getPointAtLength(errP.getTotalLength() * e);
            errDot.setAttribute("cx", String(p2.x)); errDot.setAttribute("cy", String(p2.y));
          }
        }
      };
    });

  /* ================= Scene 4 — regularizer toggles, ImageNet (Table 2) ================= */
  step("Step 4: Explicit regularizers help but are not the story (Table 2). Turning everything off costs 18% top-1 on ImageNet (77.84% → 59.80%) yet stays far above the 0.1% chance level; batch normalization adds only 3-4%.",
    "Table 2: all-off loses 18% top-1 on ImageNet — but stays far above chance",
    function (g) {
      TX(g, 40, 124, "What explicit regularizers actually buy — ImageNet top-1 (Table 2)", { "font-size": 20, "font-weight": 800, fill: C.ink });
      TX(g, 40, 152, "Inception V3 on ImageNet — top-1 validation accuracy", { "font-size": 14, fill: C.sub });
      S("line", { x1: 100, y1: 430, x2: 900, y2: 430, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [
        [77.84, C.teal, ["all regularizers", "on"]],
        [72.95, C.blue, ["augmentation", "only"]],
        [59.80, C.orange, ["none", "(no regularizers)"]],
        [0.1, C.grey, ["random", "chance"]]
      ];
      var rects = [], vTxs = [];
      for (var i = 0; i < 4; i++) {
        var bx = 150 + i * 200, h = Math.max(2, bars[i][0] * 2.9);
        rects.push(S("rect", { x: bx, y: 430, width: 90, height: 0, rx: 4, fill: bars[i][1], opacity: 0.85 }, g));
        vTxs.push(TX(g, bx + 45, 430 - h - 10, bars[i][0] === 0.1 ? "0.1%" : bars[i][0].toFixed(2) + "%",
          { "font-size": 20, "font-weight": 800, fill: bars[i][1], "text-anchor": "middle", opacity: 0 }));
        TX(g, bx + 45, 452, bars[i][2][0], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        TX(g, bx + 45, 468, bars[i][2][1], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 500, 488, "Even with no regularization: 59.80% top-1, far above the 0.1% chance level", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(clamp(t, 0, 1));
          for (var i = 0; i < 4; i++) {
            var h = Math.max(2, bars[i][0] * 2.9) * e;
            rects[i].setAttribute("y", String(430 - h));
            rects[i].setAttribute("height", String(h));
            vTxs[i].setAttribute("opacity", String(clamp((t - 0.55) * 2.4, 0, 1)));
          }
        }
      };
    });
  /* ================= Scene 5 — theorem + headline ================= */
  step("Step 5: Theory agrees. A 2-layer ReLU net with 2n+d parameters interpolates any sample (Theorem 1) — memorization is trivial, so the open problem becomes explaining generalization itself.",
    "Headline: deep nets memorize random labels; capacity no longer explains generalization",
    function (g) {
      TX(g, 40, 124, "Theorem 1: memorization is easy — generalization is the mystery", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* theorem card */
      var th = card(g, 46, 150, 440, 175, C.purple);
      th.title.textContent = "Theorem 1 — finite-sample memorization";
      var thLines = [
        "A 2-layer ReLU net with 2n + d weights",
        "interpolates ANY function on n points",
        "in d dimensions — pick a and thresholds b",
        "so projections interleave; Aw = y solves."
      ];
      var thTxs = [];
      for (var i = 0; i < 4; i++) thTxs.push(th.line(i, thLines[i], { opacity: 0 }));
      /* interleaving diagram */
      var dia = S("g", { opacity: 0 }, g);
      S("line", { x1: 80, y1: 385, x2: 460, y2: 385, stroke: C.dim, "stroke-width": 1.5 }, dia);
      for (var j = 0; j < 8; j++) {
        S("line", { x1: 95 + j * 45, y1: 377, x2: 95 + j * 45, y2: 393, stroke: C.red, "stroke-width": 2 }, dia);
        S("circle", { cx: 117 + j * 45, cy: 385, r: 5, fill: C.teal }, dia);
      }
      TX(dia, 80, 416, "b (thresholds)", { "font-size": 11.5, fill: C.red });
      TX(dia, 210, 416, "x (sample points)", { "font-size": 11.5, fill: C.teal });
      TX(g, 46, 444, "Lemma 1: the matrix max{xᵢ − bⱼ, 0} is lower-triangular,", { "font-size": 12, fill: C.dim });
      TX(g, 46, 462, "full rank — so a linear solve always finds the weights.", { "font-size": 12, fill: C.dim });
      /* stat tiles */
      var tiles = [
        [C.teal, "CIFAR10 · 100% random labels", "100% train · 9.78% test", "test error ≈ chance — pure memorization"],
        [C.orange, "ImageNet · 1M random labels", "95.20% top-1 train accuracy", "no regularizers: 59.80% test top-1"],
        [C.blue, "ImageNet · all regularizers off", "−18% top-1", "regularizers help — but cannot explain generalization"]
      ];
      var tileEls = [];
      for (var k = 0; k < 3; k++) {
        var ty = 150 + k * 86;
        var tg = S("g", { opacity: 0 }, g);
        S("rect", { x: 520, y: ty, width: 396, height: 76, rx: 10, fill: "none", stroke: tiles[k][0], "stroke-width": 1.5 }, tg);
        TX(tg, 534, ty + 20, tiles[k][1], { "font-size": 12.5, "font-weight": 700, fill: tiles[k][0] });
        TX(tg, 534, ty + 46, tiles[k][2], { "font-size": 21, "font-weight": 800, fill: C.ink });
        TX(tg, 534, ty + 66, tiles[k][3], { "font-size": 11.5, fill: C.sub });
        tileEls.push(tg);
      }
      TX(g, 520, 434, "Optimization is empirically easy even when", { "font-size": 14, fill: C.sub });
      TX(g, 520, 456, "generalization is not — two different stories.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) thTxs[i].setAttribute("opacity", String(clamp((t - i * 0.12) * 3, 0, 1)));
          dia.setAttribute("opacity", String(clamp((t - 0.3) * 2.5, 0, 1)));
          for (var k = 0; k < 3; k++) tileEls[k].setAttribute("opacity", String(clamp((t - 0.25 - k * 0.18) * 3, 0, 1)));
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
    TX(svg, 40, 54, "Understanding Deep Learning Requires Rethinking Generalization", { "font-size": 20.5, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ICLR 2016 — nets fit random labels; capacity ≠ generalization", { "font-size": 17, fill: C.sub });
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