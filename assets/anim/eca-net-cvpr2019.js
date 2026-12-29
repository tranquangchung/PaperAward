/* OpenResearcher: A Fully Open Pipeline for Long-Horizon Deep Research Trajectory Synthesis (Li et al., EMNLP 2026) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/openresearcher-emnlp2026.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

  // ---- Scene 1: the SE recipe and its hidden cost ----
  step("The SE recipe: squeeze, excite, repeat", "step 1 / 6  -  ECA-Net: Efficient Channel Attention for Deep Convolutional Neural Networks (Wang et al.; CVPR 2019)", function (g) {
    panel(g, 60, 120, 400, 250, "SE block internals", C.teal);
    bullets(g, 80, 178, [
      "GAP: each channel -> 1 number",
      "W1: squeeze C -> C/r",
      "ReLU + W2: expand back to C",
      "sigmoid -> one weight per channel",
      "cost: 2 x C^2/r params per block",
    ], C.sub, 14, 30);
    panel(g, 490, 120, 410, 250, "the hidden cost", C.orange);
    bullets(g, 510, 178, [
      "squeeze severs channel <-> its weight",
      "SE-Var2 (no squeeze): 77.07 > SE 76.71",
      "SE-Var3 (full C x C matrix): 77.42",
      "but a full matrix costs C^2 params",
      "group convs isolate groups: no gain",
    ], C.sub, 14, 30);
    var by = 400;
    S("rect", { x: 60, y: by, width: 840, height: 60, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 26, "ECA wants all three at once: no reduction, real cross-channel interaction,", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
    TX(g, 480, by + 48, "and fewer parameters than SE - on ImageNet with ResNet-50.", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });

  // ---- Scene 2: Table 2 diagnosis ----
  step("Diagnosis: what does the squeeze cost?", "step 2 / 6  -  ECA-Net: Efficient Channel Attention for Deep Convolutional Neural Networks (Wang et al.; CVPR 2019)", function (g) {
    TX(g, 60, 120, "Top-1 accuracy on ImageNet, ResNet-50 backbone (Table 2)", { "font-size": 17, "font-weight": 700, fill: C.ink });
    function bar(x, y, wMax, val, vmax, color, lab, name) {
      var w = Math.max(4, wMax * val / vmax);
      S("rect", { x: x, y: y, width: w, height: 26, rx: 5, fill: color, opacity: 0.75 }, g);
      TX(g, x + w + 10, y + 18, lab, { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, x - 10, y + 18, name, { "font-size": 13.5, fill: C.sub, "text-anchor": "end" });
    }
    var x0 = 330, wMax = 250, vmax = 3.2;
    bar(x0, 150, wMax, 75.20 - 74.5, vmax, C.dim, "75.20", "Vanilla (0 params)");
    bar(x0, 200, wMax, 76.71 - 74.5, vmax, C.blue, "76.71", "SE (2C^2/r)");
    bar(x0, 250, wMax, 77.07 - 74.5, vmax, C.orange, "77.07", "SE-Var2 (C)");
    bar(x0, 300, wMax, 77.42 - 74.5, vmax, C.purple, "77.42", "SE-Var3 (C^2)");
    bar(x0, 350, wMax, 77.43 - 74.5, vmax, C.teal, "77.43", "ECA (k = 3)");
    panel(g, 660, 150, 240, 226, "read the table", C.teal);
    bullets(g, 676, 200, [
      "no squeeze alone",
      "beats SE: 77.07",
      "vs 76.71",
      "",
      "interaction adds",
      "more: 77.42",
      "",
      "ECA matches it",
      "with k params",
    ], C.sub, 12.5, 21);
    var by = 410;
    S("rect", { x: 60, y: by, width: 840, height: 56, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 24, "dimensionality reduction hurts; cross-channel interaction helps;", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
    TX(g, 480, by + 45, "ECA needs the second without paying for the first  (bar lengths scaled above 74.5)", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });

  // ---- Scene 3: the ECA module ----
  step("ECA module: one line of convolution", "step 3 / 6  -  ECA-Net: Efficient Channel Attention for Deep Convolutional Neural Networks (Wang et al.; CVPR 2019)", function (g) {
    var boxes = [
      [70, "X", "W x H x C"],
      [240, "GAP", "y in R^C, no reduction"],
      [430, "1D conv", "kernel k, shared w"],
      [620, "sigmoid", "weights omega"],
      [790, "rescale", "X x  element-wise"],
    ];
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      S("rect", { x: b[0], y: 150, width: 130, height: 76, rx: 8, fill: C.panel, stroke: C.line }, g);
      TX(g, b[0] + 65, 182, b[1], { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, b[0] + 65, 206, b[2], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      if (i < boxes.length - 1) arrow(g, b[0] + 130, 188, boxes[i + 1][0] - 4, 188, C.dim);
    }
    arrow(g, 135, 226, 855, 260, C.purple);
    TX(g, 480, 282, "identity: original features are rescaled, never replaced", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
    TX(g, 480, 340, "omega = sigma( C1D_k(y) )    (Eq. 9)", { "font-size": 22, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 480, 372, "each channel's weight = weighted sum of its k neighbors; all positions share the k weights", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var by = 410;
    S("rect", { x: 60, y: by, width: 840, height: 56, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 24, "the entire module costs k parameters - 80 added to ResNet-50's 24.37M,", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
    TX(g, 480, by + 45, "with 4.7e-4 extra GFLOPs and no measurable speed loss.", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });  // ---- Scene 4: adaptive kernel size ----
  step("Adaptive kernel size: k from channel width", "step 4 / 6  -  ECA-Net: Efficient Channel Attention for Deep Convolutional Neural Networks (Wang et al.; CVPR 2019)", function (g) {
    TX(g, 480, 160, "k = | log2(C)/gamma + b/gamma |  odd,    gamma = 2,  b = 1", { "font-size": 24, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 192, "the exponential map C = 2^(gamma*k - b), inverted; rounded to nearest odd (Eq. 12)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var cards = [
      [70, "narrow block", "small C -> small k", "short-range interaction", C.blue],
      [365, "wide block", "large C -> large k", "long-range interaction", C.purple],
      [660, "no tuning", "adaptive usually beats", "fixed k in {3, 5, 7, 9} (Fig. 4)", C.teal],
    ];
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      panel(g, c[0], 230, 260, 140, c[1], c[4]);
      bullets(g, c[0] + 18, 288, [c[2], c[3]], C.sub, 13.5, 26);
    }
    var by = 400;
    S("rect", { x: 60, y: by, width: 840, height: 60, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 26, "fixed k has a different optimum per backbone (9 for R50, 5 for R101) and wobbles ~0.5%;", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
    TX(g, 480, by + 48, "the formula picks k per block and stays stable (Fig. 4).", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });

  // ---- Scene 5: same params, more accuracy ----
  step("Same parameters, more accuracy", "step 5 / 6  -  ECA-Net: Efficient Channel Attention for Deep Convolutional Neural Networks (Wang et al.; CVPR 2019)", function (g) {
    TX(g, 60, 120, "Top-1 on ImageNet, ResNet-50 family (Table 3)", { "font-size": 17, "font-weight": 700, fill: C.ink });
    function bar(x, y, wMax, val, vmax, color, lab, name) {
      var w = Math.max(4, wMax * val / vmax);
      S("rect", { x: x, y: y, width: w, height: 26, rx: 5, fill: color, opacity: 0.75 }, g);
      TX(g, x + w + 10, y + 18, lab, { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, x - 10, y + 18, name, { "font-size": 13.5, fill: C.sub, "text-anchor": "end" });
    }
    var x0 = 320, wMax = 280, vmax = 3.2;
    bar(x0, 150, wMax, 75.20 - 74.8, vmax, C.dim, "75.20", "ResNet-50");
    bar(x0, 200, wMax, 76.71 - 74.8, vmax, C.blue, "76.71", "SENet (26.77M)");
    bar(x0, 250, wMax, 77.34 - 74.8, vmax, C.blue, "77.34", "CBAM (26.77M)");
    bar(x0, 300, wMax, 77.70 - 74.8, vmax, C.orange, "77.70", "GCNet (28.08M)");
    bar(x0, 350, wMax, 77.48 - 74.8, vmax, C.teal, "77.48", "ECA-Net50 (24.37M)");
    panel(g, 650, 150, 250, 226, "the trade is free", C.teal);
    bullets(g, 666, 200, [
      "ECA-Net50: 24.37M",
      "params, 3.86 GFLOPs -",
      "identical to ResNet-50",
      "",
      "785 train FPS vs",
      "759 for SENet50",
      "",
      "R101: 78.65 (+1.8)",
      "R152: 78.92 (+1.3)",
    ], C.sub, 12.5, 21);
    var by = 410;
    S("rect", { x: 60, y: by, width: 840, height: 56, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 24, "+2.28% Top-1 over plain ResNet-50 at zero added parameters;", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
    TX(g, 480, by + 45, "beats SENet, CBAM and MobileNetV2+SE too  (bar lengths scaled above 74.8)", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });

  // ---- Scene 6: headline ----
  step("80 parameters. Plus 2.28% on ImageNet.", "step 6 / 6  -  ECA-Net: Efficient Channel Attention for Deep Convolutional Neural Networks (Wang et al.; CVPR 2019)", function (g) {
    var stats = [
      [70, "+2.28%", "Top-1 on ResNet-50", C.teal],
      [365, "+1.8%", "Top-1 on ResNet-101", C.teal],
      [660, "80", "added parameters", C.purple],
    ];
    for (var i = 0; i < stats.length; i++) {
      var s = stats[i];
      panel(g, s[0], 130, 260, 110, "", s[3]);
      TX(g, s[0] + 130, 180, s[1], { "font-size": 30, "font-weight": 700, fill: s[3], "text-anchor": "middle" });
      TX(g, s[0] + 130, 212, s[2], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    }
    TX(g, 60, 290, "It transfers: COCO val2017, Faster R-CNN, ResNet-101 backbone - box AP", { "font-size": 16, "font-weight": 700, fill: C.ink });
    function bar(x, y, wMax, val, vmax, color, lab, name) {
      var w = Math.max(4, wMax * val / vmax);
      S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.75 }, g);
      TX(g, x + w + 10, y + 17, lab, { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, x - 10, y + 17, name, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
    }
    bar(300, 310, 350, 38.7 - 38.0, 2.5, C.dim, "38.7", "ResNet");
    bar(300, 344, 350, 39.6 - 38.0, 2.5, C.blue, "39.6", "+ SE");
    bar(300, 378, 350, 40.3 - 38.0, 2.5, C.teal, "40.3", "+ ECA");
    TX(g, 700, 330, "ECA: same params as", { "font-size": 13, fill: C.sub });
    TX(g, 700, 350, "plain ResNet, beats SE", { "font-size": 13, fill: C.sub });
    TX(g, 700, 370, "by +0.7 AP; gains biggest", { "font-size": 13, fill: C.sub });
    TX(g, 700, 390, "on small objects (Tables 5, 6)", { "font-size": 13, fill: C.sub });
    var by = 420;
    S("rect", { x: 60, y: by, width: 840, height: 52, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 22, "a single 1D convolution as the plug-in block:", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
    TX(g, 480, by + 42, "ImageNet classification, COCO detection and segmentation, ResNets and MobileNetV2 alike", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["The SE recipe: squeeze, excite, repeat", "Diagnosis: what does the squeeze cost?", "ECA module: one line of convolution", "Adaptive kernel size: k from channel width", "Same parameters, more accuracy", "80 parameters. Plus 2.28% on ImageNet."][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  ECA-Net: Efficient Channel Attention for Deep Convolutional Neural Networks (Wang et al.; CVPR 2019)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();