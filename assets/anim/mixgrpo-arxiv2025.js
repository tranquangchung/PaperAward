/* MixGRPO:Accurate and Efficient GRPO for Flow Matching (Xie et al., arXiv 2507.21802) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/mixgrpo-arxiv2025.js"></script>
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
  /* bar with explicit value text and lo/hi scale */
  function hb2(g, x, y, wMax, val, lo, hi, color, label, txt) {
    var f = clamp((val - lo) / (hi - lo), 0.02, 1);
    var w = Math.max(4, wMax * f);
    S("rect", { x: x, y: y, width: w, height: 22, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 8, y + 16, txt, { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 16, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }  /* ---------- shared drawing: a timeline of denoising steps ---------- */
  /* n steps from x0..x1 at height y; win = [i0,i1) step indices drawn as SDE dots */
  function stepsRow(g, x0, x1, y, n, colOde, colSde, win) {
    var dx = (x1 - x0) / (n - 1);
    S("line", { x1: x0, y1: y, x2: x1, y2: y, stroke: C.line, "stroke-width": 2 }, g);
    for (var i = 0; i < n; i++) {
      var x = x0 + i * dx;
      var inWin = win && i >= win[0] && i < win[1];
      if (inWin) {
        S("circle", { cx: x, cy: y, r: 6, fill: colSde }, g);
        var off = [ -9, 7, -5, 9 ][i % 4];
        S("path", { d: "M " + (x - 8) + " " + (y - 16) + " L " + (x - 3) + " " + (y - 16 + off) +
          " L " + (x + 2) + " " + (y - 16 - off) + " L " + (x + 8) + " " + (y - 16), stroke: colSde, fill: "none", "stroke-width": 1.6 }, g);
      } else {
        S("circle", { cx: x, cy: y, r: 4, fill: colOde }, g);
      }
    }
  }

  /* ---------- Scene 1: noise everywhere is expensive ---------- */
  step("Noise everywhere is expensive", "", function (g) {
    panel(g, 40, 110, 420, 360, "The flow-matching MDP");
    bullets(g, 62, 170, [
      "State: partial image  x(t)  at noise level t",
      "Action: denoising step toward the image",
      "Policy: the model's velocity  v(theta)",
      "Reward R: the FINAL image only"
    ], C.sub, 15, 30);
    /* trajectory */
    var ys = 330;
    for (var i = 0; i < 6; i++) {
      S("circle", { cx: 80 + i * 52, cy: ys, r: 9, fill: C.panel, stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 80 + i * 52, ys + 30, i === 0 ? "x(T)" : (i === 5 ? "x(0)" : ""), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    }
    arrow(g, 340, ys, 385, ys, C.blue);
    S("circle", { cx: 415, cy: ys, r: 16, fill: C.teal }, g);
    TX(g, 415, ys + 6, "R", { "font-size": 16, "font-weight": 800, fill: C.bg, "text-anchor": "middle" });
    TX(g, 62, 400, "One rollout = one trajectory; only its end is scored,", { "font-size": 14, fill: C.dim });
    TX(g, 62, 422, "so every intermediate step is a policy decision.", { "font-size": 14, fill: C.dim });

    panel(g, 500, 110, 420, 360, "Global-SDE: DanceGRPO / Flow-GRPO", C.orange);
    stepsRow(g, 540, 880, 220, 25, C.orange, C.orange, [0, 25]);
    TX(g, 540, 260, "all T = 25 steps stochastic (noise g dw)", { "font-size": 14, fill: C.orange });
    bullets(g, 522, 300, [
      "Exploration: inject noise at every step",
      "Every step needs a log-prob for GRPO",
      "Deterministic ODE steps throw away",
      "exploration they cannot score anyway"
    ], C.sub, 15, 28);
    TX(g, 522, 428, "Cost on FLUX.1-dev: 291 s per iteration (Table 1)", { "font-size": 15, "font-weight": 700, fill: C.red });
  });

  /* ---------- Scene 2: confine the noise to a window ---------- */
  step("Confine the noise to a window", "", function (g) {
    panel(g, 40, 110, 880, 185, "One sampling run: ODE outside, SDE inside");
    TX(g, 60, 200, "x(T) noise", { "font-size": 13, fill: C.dim });
    TX(g, 900, 200, "x(0) image", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
    stepsRow(g, 130, 830, 215, 25, C.blue, C.teal, [10, 14]);
    /* window bracket */
    var wx0 = 130 + 10 * (700 / 24) - 12, wx1 = 130 + 13 * (700 / 24) + 12;
    S("rect", { x: wx0, y: 190, width: wx1 - wx0, height: 52, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
    TX(g, (wx0 + wx1) / 2, 262, "SDE window  [t(l), t(r))", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 480, 286, "everything else is a deterministic probability-flow ODE step", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });

    panel(g, 40, 315, 430, 155, "Mixed update (Eq. 7)");
    bullets(g, 62, 375, [
      "inside window  (SDE):",
      "   x + mu(theta) dt + sigma sqrt(dt) eps",
      "outside window (ODE):",
      "   x + v(theta) dt"
    ], C.sub, 15, 26);

    panel(g, 500, 315, 420, 155, "Why GRPO still works", C.teal);
    bullets(g, 522, 375, [
      "SDE steps give a Gaussian policy (Eq. 8):",
      "   real noise + real log-probs to score",
      "clipped ratio + closed-form KL only",
      "inside the window (Eqs. 9-10)"
    ], C.sub, 15, 26);
  });

  /* ---------- Scene 3: the window slides ---------- */
  step("The window slides, noise ramps up", "", function (g) {
    panel(g, 40, 110, 880, 175, "Sliding window  W(l),  l <= T - w");
    stepsRow(g, 130, 830, 215, 25, C.blue, C.teal, [3, 7]);
    var dx = 700 / 24;
    /* ghost windows at other positions */
    [8, 14].forEach(function (i0) {
      S("rect", { x: 130 + i0 * dx - 10, y: 192, width: 4 * dx + 20, height: 48, rx: 8, fill: "none", stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
    });
    S("rect", { x: 130 + 3 * dx - 10, y: 192, width: 4 * dx + 20, height: 48, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    arrow(g, 130 + 7 * dx + 22, 252, 130 + 8 * dx - 16, 252, C.teal);
    arrow(g, 130 + 12 * dx + 22, 252, 130 + 14 * dx - 16, 252, C.teal);
    TX(g, 480, 280, "every tau = 25 steps:  l  ->  min(l + s, T - w)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });

    panel(g, 40, 305, 430, 165, "Progressive-constant schedule");
    bullets(g, 62, 365, [
      "start: window at the LOW-SNR (noisy) end",
      "coarse layout decisions explored first",
      "end: window at the HIGH-SNR end,",
      "fine detail refined last (curriculum)"
    ], C.sub, 14.5, 26);

    panel(g, 500, 305, 420, 165, "Defaults that hold up (Tables 4, 6, 7)", C.teal);
    bullets(g, 522, 365, [
      "w = 4 steps per window, shift s = 1",
      "tau = 25, constant window strength",
      "frozen window also works,",
      "slightly below the moving one"
    ], C.sub, 14.5, 26);
  });  /* ---------- Scene 4: 2x fewer NFE, better rewards (Table 1) ---------- */
  step("2x fewer NFE, better rewards", "", function (g) {
    panel(g, 40, 110, 520, 360, "Iteration time, FLUX.1-dev (Table 1)");
    TX(g, 200, 165, "old NFE | new NFE", { "font-size": 13, fill: C.dim });
    hb2(g, 200, 190, 200, 291.3, 0, 300, C.red, "DanceGRPO", "25 | 14   291.3 s");
    hb2(g, 200, 240, 200, 150.1, 0, 300, C.orange, "DanceGRPO frz", "25 | 4*   150.1 s");
    hb2(g, 200, 290, 200, 149.3, 0, 300, C.teal, "MixGRPO", "25 | 4    149.3 s");
    TX(g, 62, 360, "Only 4 stochastic steps need the model's log-probs;", { "font-size": 14, fill: C.dim });
    TX(g, 62, 382, "the other 21 stay cheap deterministic ODE steps.", { "font-size": 14, fill: C.dim });
    TX(g, 62, 424, "Same quality, ~2x faster than Global-SDE GRPO.", { "font-size": 15, "font-weight": 700, fill: C.teal });

    panel(g, 590, 110, 330, 360, "Quality vs DanceGRPO (Table 1)", C.teal);
    bullets(g, 612, 168, [
      "HPS-v2.1:   0.369  vs  0.356",
      "Pick Score:  0.238  vs  0.233",
      "ImageReward: 1.645  vs  1.436",
      "Unified Rwd: 3.419  vs  3.397"
    ], C.ink, 15, 34);
    TX(g, 612, 330, "Untrained FLUX.1-dev starts at", { "font-size": 14, fill: C.dim });
    TX(g, 612, 356, "HPS 0.313 / Unified 3.370.", { "font-size": 14, fill: C.dim });
    TX(g, 612, 402, "Every human-preference reward", { "font-size": 14, fill: C.sub });
    TX(g, 612, 426, "moves UP, not just speed.", { "font-size": 14, fill: C.sub });
  });

  /* ---------- Scene 5: MixGRPO-Flash ---------- */
  step("MixGRPO-Flash: 71% less time", "", function (g) {
    panel(g, 40, 110, 880, 185, "Accelerate only AFTER the window");
    stepsRow(g, 130, 830, 205, 25, C.blue, C.teal, [6, 10]);
    var dx = 700 / 24;
    TX(g, 235, 250, "1st-order ODE", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
    xmark(g, 235, 268, 7);
    TX(g, 235, 288, "accelerating here breaks rewards", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 130 + 6 * dx - 10, y: 182, width: 4 * dx + 20, height: 46, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 660, 250, "2nd-order midpoint (safe)", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
    TX(g, 660, 272, "DPM-Solver++ reformulated for FM", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

    panel(g, 40, 310, 880, 165, "Iteration time on FLUX.1-dev (Tables 1, 9)");
    hb2(g, 230, 350, 300, 291.3, 0, 300, C.red, "DanceGRPO", "291.3 s");
    hb2(g, 230, 382, 300, 149.3, 0, 300, C.blue, "MixGRPO", "149.3 s");
    hb2(g, 230, 414, 300, 83.3, 0, 300, C.teal, "Flash* (8 NFE)", "83.3 s   -71%");
    TX(g, 640, 366, "Flash (progressive): 16 NFE, 112.4 s", { "font-size": 13.5, fill: C.sub });
    TX(g, 640, 392, "Flash* (frozen window): 8 NFE, 83.3 s", { "font-size": 13.5, fill: C.sub });
    TX(g, 640, 418, "rewards hold: HPS 0.357, IR 1.624 (Table 9)", { "font-size": 13.5, fill: C.sub });
  });

  /* ---------- Scene 6: better rewards, and it scales ---------- */
  step("Better rewards, and it scales", "", function (g) {
    panel(g, 40, 110, 470, 360, "Unified Reward, FLUX.1-dev (Table 1)");
    hb2(g, 210, 175, 220, 3.370, 3.30, 3.45, C.dim, "FLUX base", "3.370");
    hb2(g, 210, 225, 220, 3.397, 3.30, 3.45, C.orange, "DanceGRPO", "3.397");
    hb2(g, 210, 275, 220, 3.402, 3.30, 3.45, C.blue, "Flash*", "3.402");
    hb2(g, 210, 325, 220, 3.419, 3.30, 3.45, C.teal, "MixGRPO", "3.419");
    TX(g, 62, 385, "Bars start at 3.30 to make the gap visible.", { "font-size": 13, fill: C.dim });
    TX(g, 62, 409, "MixGRPO also wins HPS 0.373 vs 0.367 and IR 1.396 vs 1.141", { "font-size": 13, fill: C.dim });
    TX(g, 62, 433, "under HPS-v2.1-only training (Table 2).", { "font-size": 13, fill: C.dim });

    panel(g, 540, 110, 380, 360, "One recipe, many models", C.teal);
    bullets(g, 562, 168, [
      "SD3.5-M:  HPS 0.342 vs Flow-GRPO 0.331",
      "            (Table 3, 10 -> 4 NFE)",
      "Robust to the reward mix:",
      "   HPS-only, HPS+CLIP, 4-reward sum",
      "   (Table 2)",
      "Video:  HunyuanVideo-1.5, 64 H800 GPUs",
      "   (Fig. 8)",
      "Text-to-image 80B:  HunyuanImage-3.0,",
      "   512 GPUs (Fig. 7)"
    ], C.sub, 14, 30);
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
      headTx.textContent = ["Noise everywhere is expensive", "Confine the noise to a window", "The window slides, noise ramps up", "2x fewer NFE, better rewards", "MixGRPO-Flash: 71% less time", "Better rewards, and it scales"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  MixGRPO (Xie et al.; arXiv 2025)";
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