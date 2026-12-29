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

/* scene 1: the sepia trap */
step("The sepia trap: averaging kills color", "L2 regression was the default objective in 2015 - and its minimizer is the mean of plausible colors.", function (g) {
  panel(g, 60, 120, 400, 300, "One pixel, two plausible colors");
  S("circle", { cx: 165, cy: 220, r: 34, fill: "#e0654a", opacity: 0.9 }, g);
  S("circle", { cx: 325, cy: 220, r: 34, fill: "#a97b4f", opacity: 0.9 }, g);
  TX(g, 165, 280, "saturated", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(g, 325, 280, "desaturated", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  S("circle", { cx: 245, cy: 355, r: 26, fill: "#8a8f96", opacity: 0.95 }, g);
  TX(g, 245, 402, "the L2 answer: gray", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  arrow(g, 190, 250, 232, 335, C.dim);
  arrow(g, 300, 250, 258, 335, C.dim);
  panel(g, 520, 120, 380, 300, "Why the mean is gray");
  bullets(g, 540, 190, [
    "In natural images, desaturated",
    "colors are orders of magnitude",
    "more common than saturated ones.",
    "And plausible sets are non-convex:",
    "the mean can fall outside both.",
    "So regression answers gray -",
    "the sepia look of every 2015",
    "colorizer, straight from Eq. 1."], C.sub, 15, 28);
});

/* scene 2: classification view */
step("Colorization as classification", "Give up on naming one color: predict a distribution over 313 quantized bins.", function (g) {
  panel(g, 60, 120, 420, 300, "Quantize ab into 313 bins");
  var gx = 95, gy = 180, sz = 40, gap = 7;
  var hot = [[2, 1], [1, 2], [2, 2], [3, 2], [2, 3]];
  for (var r = 0; r < 5; r++) {
    for (var c = 0; c < 7; c++) {
      var on = false;
      for (var k = 0; k < hot.length; k++) { if (hot[k][0] === r && hot[k][1] === c) on = true; }
      S("rect", { x: gx + c * (sz + gap), y: gy + r * (sz + gap), width: sz, height: sz, rx: 5,
                  fill: on ? C.teal : "#1b2530", opacity: on ? 0.85 : 1, stroke: C.line }, g);
    }
  }
  TX(g, 270, 445, "grid size 10 - 313 in-gamut ab pairs", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  panel(g, 540, 120, 360, 300, "A distribution, not a number");
  bullets(g, 560, 190, [
    "Each pixel gets 313",
    "probabilities.",
    "Soft encode: light the 5",
    "nearest bins with Gaussian",
    "weights, sigma = 5.",
    "Loss: multinomial cross-",
    "entropy (Eq. 2).",
    "Ambiguity is now the signal",
    "being learned, not the enemy."], C.sub, 15, 28);
});

/* scene 3: architecture */
step("Fully convolutional, 313 ways", "A VGG-style net with no pooling: every pixel keeps its own distribution.", function (g) {
  var b = [
    [48, "L in", ["Lightness only.", "Color is removed -", "the net sees gray,", "predicts (a, b)."]],
    [286, "Conv blocks", ["VGG-style: 2-3 conv", "per block, ReLU,", "BatchNorm, and", "NO pooling layers."]],
    [524, "Dilated conv", ["conv5-6 use atrous", "(dilated) convs:", "wide context while", "staying full-res."]],
    [762, "313-way out", ["Per-pixel (a, b)", "distribution; at the", "end, recombine with", "L to form Lab."]]
  ];
  for (var i = 0; i < b.length; i++) {
    panel(g, b[i][0], 130, 195, 250, b[i][1]);
    bullets(g, b[i][0] + 16, 195, b[i][2], C.sub, 14, 26);
    if (i < 3) arrow(g, b[i][0] + 203, 255, b[i + 1][0] - 8, 255, C.dim);
  }
  bullets(g, 48, 430, [
    "All resolution changes come from spatial down- and upsampling between blocks.",
    "Trained on 1.3M ImageNet images; 22.1 ms per image on a Titan X."], C.sub, 15, 28);
});/* scene 4: rebalancing + ablation */
step("Rebalance against the gray majority", "The ablation says it all: no single trick fools a human eye.", function (g) {
  panel(g, 60, 120, 380, 320, "The gray majority problem");
  bullets(g, 80, 185, [
    "Clouds, pavement, dirt and walls",
    "make desaturated ab values",
    "orders of magnitude more common.",
    "Plain cross-entropy learns to be timid.",
    "",
    "Fix: weight each pixel's loss by color",
    "rarity (Eq. 4):  w ~ 1 / ((1-l)*e_p + l/Q)",
    "lam = 1/2, normalized to E[w] = 1 -",
    "rare colors get louder gradients."], C.sub, 14, 25);
  panel(g, 480, 120, 420, 320, "AMT fooled (%) by trick");
  var rows = [
    ["L2 loss", 21.2, C.dim],
    ["L2, finetuned", 23.9, C.dim],
    ["class loss", 25.2, C.orange],
    ["full system", 32.3, C.teal]
  ];
  for (var i = 0; i < rows.length; i++) {
    hbar(g, 700, 185 + i * 52, 150, rows[i][1], 35, rows[i][2], rows[i][0]);
  }
  TX(g, 480 + 210, 415, "ground truth scores 50 - random scores 13", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
});

/* scene 5: annealed mean */
step("One knob: the annealed mean", "Sharpen the distribution before averaging - temperature trades vibrancy for coherence.", function (g) {
  var P = [
    [48, "Mean, T = 1", ["#9a8f85", "#a29589", "#8f8880", "#a89a8c", "#93877d"]],
    [345, "Annealed, T = 0.38", ["#e0654a", "#d9a441", "#4a9de0", "#c95a4a", "#cf9a3a"]],
    [642, "Mode, T to 0", ["#e0654a", "#d9a441", "#4a9de0", "#e0654a", "#4a9de0"]]
  ];
  for (var p = 0; p < P.length; p++) {
    panel(g, P[p][0], 120, 270, 240, P[p][1]);
    for (var i = 0; i < 5; i++) {
      var cx = P[p][0] + 55 + (i % 3) * 80 + (p === 2 ? (i * 37) % 40 - 20 : 0);
      var cy = 210 + Math.floor(i / 3) * 80 + (p === 2 ? (i * 53) % 30 - 15 : 0);
      S("circle", { cx: cx, cy: cy, r: 24, fill: P[p][2][i], opacity: 0.9 }, g);
    }
  }
  bullets(g, 48, 410, [
    "T re-normalizes the predicted distribution (Eq. 5) before the mean is taken.",
    "T = 1 is the sepia mean; T to 0 is the mode - vibrant but patchy;",
    "0.38 keeps most of the vibrancy with spatial coherence."], C.sub, 15, 28);
});

/* scene 6: the verdict */
step("The real-vs-fake verdict", "AMT: 40 participants per method, 40 one-second forced-choice pairs.", function (g) {
  panel(g, 60, 120, 360, 300, "The test");
  bullets(g, 80, 185, [
    "Real photo vs colorization,",
    "shown 1 second each: pick the",
    "computer-generated one.",
    "Random fakes were caught 87%",
    "of the time - 50 is chance.",
    "Ground truth scores 50 by design.",
    "Ours beats every baseline;",
    "Larsson is closest at 27.2."], C.sub, 14, 26);
  panel(g, 480, 120, 420, 300, "AMT fooled (%)");
  var rows = [
    ["Ground truth", 50, C.teal],
    ["Ours (full)", 32.3, C.teal],
    ["Larsson et al.", 27.2, C.dim],
    ["Ours (L2)", 21.2, C.dim],
    ["Dahl", 18.3, C.dim],
    ["Random", 13.0, C.dim]
  ];
  for (var i = 0; i < rows.length; i++) {
    hbar(g, 700, 175 + i * 40, 150, rows[i][1], 50, rows[i][2], rows[i][0]);
  }
  panel(g, 60, 440, 840, 70, " ", C.teal);
  TX(g, 480, 485, "32.3% fooled AMT  -  67.3 rebalanced AuC  -  22.1 ms / image",
     { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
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
      headTx.textContent = ["The sepia trap: averaging kills color", "Colorization as classification", "Fully convolutional, 313 ways", "Rebalance against the gray majority", "One knob: the annealed mean", "The real-vs-fake verdict"][cur];;
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Colorful Image Colorization (Zhang, Isola, Efros; ECCV 2016)";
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