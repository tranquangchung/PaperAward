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

  /* ---------- scene 1: one size fits all ---------- */
  step("ResNet pays for its deepest layer on every image - even a crisp airplane that is obvious after a few blocks.", "One network, one depth for all inputs", function (g) {
    panel(g, 40, 110, 470, 300, "Every image pays full price");
    panel(g, 530, 110, 390, 300, "SkipNet's answer", C.teal);
    TX(g, 60, 168, "Crisp airplane  -  obvious early", { "font-size": 14, fill: C.sub });
    for (var i = 0; i < 40; i++) {
      S("rect", { x: 58 + i * 11, y: 178, width: 9, height: 14, rx: 2, fill: i < 12 ? C.teal : C.line }, g);
    }
    TX(g, 58, 216, "101 blocks executed anyway  -  89 wasted", { "font-size": 13, fill: C.red });
    TX(g, 60, 262, "Blurry cat  -  genuinely hard", { "font-size": 14, fill: C.sub });
    for (var j = 0; j < 40; j++) {
      S("rect", { x: 58 + j * 11, y: 272, width: 9, height: 14, rx: 2, fill: C.orange }, g);
    }
    TX(g, 58, 310, "All 101 blocks needed", { "font-size": 13, fill: C.orange });
    TX(g, 60, 356, "Same depth, same cost, for both images.", { "font-size": 15, fill: C.ink });
    TX(g, 60, 382, "R-101 scores 77.37% top-1 on ImageNet -", { "font-size": 14, fill: C.sub });
    TX(g, 60, 400, "but every input walks the whole net.", { "font-size": 14, fill: C.sub });
    bullets(g, 550, 170, [
      "One gate per block, per input",
      "Easy image: skip most blocks",
      "Hard image: run everything",
      "Same weights, different routes"
    ], C.sub, 15, 30);
    TX(g, 550, 320, "Depth becomes a decision.", { "font-size": 18, "font-weight": 700, fill: C.teal });
    TX(g, 550, 350, "Learned at train time,", { "font-size": 14, fill: C.sub });
    TX(g, 550, 370, "chosen per image at run time.", { "font-size": 14, fill: C.sub });
    panel(g, 40, 432, 880, 52, " ", C.teal);
    TX(g, 480, 464, "The tax: easy inputs subsidize hard ones - at full price", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  });

  /* ---------- scene 2: gated block ---------- */
  step("Equation 1: the gate reuses the residual form - setting it to 0 selects the identity path that already exists.", "Run it or bypass it", function (g) {
    panel(g, 40, 106, 880, 300, " ");
    S("rect", { x: 70, y: 216, width: 110, height: 60, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 125, 252, "x_i", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    arrow(g, 180, 246, 268, 246, C.dim);
    S("circle", { cx: 330, cy: 246, r: 50, fill: C.bg, stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 330, 240, "G_i(x_i)", { "font-size": 17, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    TX(g, 330, 262, "gate: 0 or 1", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 372, 216, 520, 156, C.teal);
    arrow(g, 372, 276, 520, 336, C.dim);
    S("rect", { x: 520, y: 122, width: 190, height: 66, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 615, 152, "Block F_i", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 615, 174, "executed - pays cost C_i", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 520, y: 302, width: 190, height: 66, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 615, 332, "identity", { "font-size": 18, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    TX(g, 615, 354, "skip - reward (1 - g_i)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 710, 156, 800, 216, C.dim);
    arrow(g, 710, 336, 800, 276, C.dim);
    S("rect", { x: 800, y: 216, width: 100, height: 60, rx: 10, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 850, 252, "x_i+1", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 392, 136, "g = 1  ->  run", { "font-size": 16, "font-weight": 700, fill: C.teal });
    TX(g, 368, 372, "g = 0  ->  bypass", { "font-size": 16, "font-weight": 700, fill: C.dim });
    TX(g, 330, 330, "hard threshold at 0.5", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 448, "x_i+1  =  G_i(x_i) . F_i(x_i)  +  (1 - G_i(x_i)) . x_i        (Eq. 1)", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 478, "No new plumbing: skip means selecting the identity the residual net already has.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  });

  /* ---------- scene 3: gate cost ---------- */
  step("Gates cost compute too - so the paper makes them nearly free with one shared LSTM instead of per-block convs.", "Gate designs and their overhead", function (g) {
    panel(g, 40, 110, 450, 320, "Gate overhead (% of a block)");
    panel(g, 510, 110, 410, 320, "Two designs, one winner", C.teal);
    TX(g, 60, 167, "FFGate-I: two 3x3 convs", { "font-size": 13, fill: C.sub });
    TX(g, 60, 220, "FFGate-II: stride-2 conv", { "font-size": 13, fill: C.sub });
    TX(g, 60, 273, "RNNGate: shared LSTM", { "font-size": 13, fill: C.sub });
    hbar(g, 320, 150, 120, 19, 20, C.orange, "");
    hbar(g, 320, 203, 120, 12.5, 20, C.orange, "");
    S("rect", { x: 320, y: 256, width: 6, height: 24, rx: 3, fill: C.teal, opacity: 0.9 }, g);
    TX(g, 336, 273, "0.04%", { "font-size": 15, "font-weight": 700, fill: C.teal });
    TX(g, 60, 316, "RNNGate wins on accuracy AND cost:", { "font-size": 14, fill: C.ink });
    bullets(g, 60, 344, ["one LSTM shared by all N blocks", "sees previous gates' hidden state", "0.04% overhead - gates nearly free"], C.sub, 13, 22);
    bullets(g, 530, 165, [
      "(a) FFGate: unique conv gate per block",
      "     private parameters, real overhead",
      "(b) RNNGate: one recurrent gate",
      "     threaded through every block",
      "     cost shared across the network"
    ], C.sub, 14, 30);
    TX(g, 530, 330, "Recurrent gates save MORE compute", { "font-size": 17, "font-weight": 700, fill: C.teal });
    TX(g, 530, 358, "the savings they unlock outweigh", { "font-size": 14, fill: C.sub });
    TX(g, 530, 378, "the cost they add.", { "font-size": 14, fill: C.sub });
  });  /* ---------- scene 4: two-stage training ---------- */
  step("Discrete gates kill naive gradients: pre-train with soft gates, then optimize the hard policy with REINFORCE.", "The hybrid recipe", function (g) {
    panel(g, 40, 110, 420, 176, "Stage 1: supervised pre-train", C.blue);
    bullets(g, 60, 166, ["gates relaxed: soft score S(x)", "forward hard (>= 0.5), soft backward", "ordinary cross-entropy", "saves compute even before RL"], C.sub, 14, 26);
    panel(g, 480, 110, 440, 176, "Stage 2: hard RL (HRL)", C.purple);
    bullets(g, 500, 166, ["sample a hard gate sequence", "reward (1 - g_i) for each skip", "loss + REINFORCE (Eq. 6)", "knob alpha = accuracy vs cost"], C.sub, 14, 26);
    arrow(g, 460, 198, 480, 198, C.dim);
    panel(g, 40, 310, 880, 160, "Why both stages are needed", C.red);
    xmark(g, 80, 366, 9);
    TX(g, 104, 372, "Pure RL from scratch: ~10% accuracy on CIFAR-10 - the policy never finds the signal.", { "font-size": 15, fill: C.sub });
    xmark(g, 80, 412, 9);
    TX(g, 104, 418, "Train soft, test hard: 23.4% vs 88.1% on SkipNet-110 (CIFAR-10) - mismatch collapses it.", { "font-size": 15, fill: C.sub });
    TX(g, 104, 452, "Stage 1 finds the signal; stage 2 fixes the mismatch. Order matters.", { "font-size": 15, "font-weight": 700, fill: C.ink });
  });

  /* ---------- scene 5: compute savings ---------- */
  step("At matched accuracy (within 0.5% of base ResNets), SkipNet removes a third to nearly all of the compute.", "FLOPs saved, gates included", function (g) {
    panel(g, 40, 110, 880, 300, "FLOPs saved vs un-skipped base model (RNNGate + SP + HRL)");
    var rows = [
      ["SVHN (R-152)", 86, C.teal],
      ["CIFAR-10 (R-110)", 50, C.teal],
      ["CIFAR-100 (R-110)", 37, C.blue],
      ["ImageNet (R-101)", 30, C.blue]
    ];
    for (var i = 0; i < rows.length; i++) {
      hbar(g, 320, 185 + i * 55, 400, rows[i][1], 90, rows[i][2], rows[i][0]);
    }
    TX(g, 60, 440, "Top-1 accuracy preserved within 0.5%: e.g. R-101 77.37%, R-50 76.15%, R-34 73.30% on ImageNet.", { "font-size": 15, fill: C.sub });
    panel(g, 40, 452, 880, 40, " ", C.teal);
    TX(g, 480, 478, "86% less compute on SVHN  -  30% on ImageNet  -  same top-1", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  });

  /* ---------- scene 6: where savings live ---------- */
  step("Inspecting the learned policy on ImageNet: early and final block groups are never skipped - the middle is redundant.", "The verdict (Fig. 13)", function (g) {
    panel(g, 40, 110, 440, 320, "Skip ratio by block group (R-101)");
    var base = 356, maxh = 170;
    var groups = [["1", 0.06, C.teal], ["2", 0.06, C.teal], ["3", 0.78, C.orange], ["4", 0.10, C.teal]];
    S("line", { x1: 80, y1: base, x2: 440, y2: base, stroke: C.line, "stroke-width": 2 }, g);
    for (var i = 0; i < groups.length; i++) {
      var cx = 120 + i * 90, h = maxh * groups[i][1];
      S("rect", { x: cx - 24, y: base - h, width: 48, height: h, rx: 4, fill: groups[i][2], opacity: 0.9 }, g);
      TX(g, cx, base + 24, "Group " + groups[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, cx, base - h - 8, i === 2 ? "most skipped" : "barely skipped", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    }
    TX(g, 60, 416, "Group 3 holds 23 blocks - all the room you need.", { "font-size": 13, fill: C.sub });
    panel(g, 500, 110, 420, 320, "The verdict", C.teal);
    bullets(g, 520, 166, [
      "Early + final blocks: run for all inputs",
      "The 23-block middle: skipping gold",
      "Easy inputs skip more layers",
      "One alpha knob traces the frontier",
      "Beats SACT, ACT, LCCL, PFEFC, SDV"
    ], C.sub, 14, 30);
    TX(g, 520, 330, "Which blocks matter is a property", { "font-size": 14, fill: C.sub });
    TX(g, 520, 350, "of the network, learned from data -", { "font-size": 14, fill: C.sub });
    TX(g, 520, 370, "not set once by hand.", { "font-size": 14, fill: C.sub });
    panel(g, 40, 452, 880, 40, " ", C.teal);
    TX(g, 480, 478, "Same accuracy. 30-86% less compute.", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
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
      headTx.textContent = ["One network - every image pays the same price", "A gate turns each block into a choice", "The cheap gate wins", "Train hard-then-RL, or not at all", "Same accuracy, far less compute", "The savings live in the middle"][cur];;
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  SkipNet: Learning Dynamic Routing in Convolutional Networks (Wang et al.; ECCV 2018)";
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