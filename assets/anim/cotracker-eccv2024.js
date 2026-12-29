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

  /* ---------- Scene 1: separate vs joint ---------- */
  step("Track points one by one - or together?", "", function (g) {
    function dots(g, x, y, n, dx, color) {
      for (var i = 0; i < n; i++) {
        S("circle", { cx: x + 14 + i * 16 + dx, cy: y + 16 + (i % 2) * 22, r: 3.5, fill: color }, g);
      }
    }
    panel(g, 30, 100, 430, 262, "Separate tracks", C.orange);
    S("rect", { x: 55, y: 175, width: 120, height: 84, rx: 6, fill: C.panel, stroke: C.line }, g);
    dots(g, 62, 182, 4, 0, C.blue);
    S("rect", { x: 125, y: 226, width: 26, height: 18, rx: 3, fill: C.red }, g);
    TX(g, 95, 282, "t = 1", { "font-size": 14 });
    arrow(g, 185, 217, 245, 217, C.dim);
    S("rect", { x: 255, y: 175, width: 120, height: 84, rx: 6, fill: C.panel, stroke: C.line }, g);
    dots(g, 262, 182, 4, 18, C.blue);
    S("rect", { x: 325, y: 226, width: 26, height: 18, rx: 3, fill: C.red }, g);
    TX(g, 295, 282, "t = 10", { "font-size": 14 });
    TX(g, 395, 195, "object", { "font-size": 14, fill: C.red });
    TX(g, 395, 215, "moves ->", { "font-size": 14, fill: C.red });
    TX(g, 395, 240, "bg points", { "font-size": 14, fill: C.blue });
    TX(g, 395, 258, "get dragged", { "font-size": 14, fill: C.blue });
    panel(g, 30, 378, 430, 72, "", null);
    bullets(g, 50, 406, ["Each track is an independent problem -", "no evidence from the other points."], C.sub, 14, 22);

    panel(g, 500, 100, 430, 262, "Joint tracks", C.teal);
    S("rect", { x: 525, y: 175, width: 120, height: 84, rx: 6, fill: C.panel, stroke: C.line }, g);
    dots(g, 532, 182, 4, 0, C.blue);
    S("rect", { x: 595, y: 226, width: 26, height: 18, rx: 3, fill: C.red }, g);
    TX(g, 565, 282, "t = 1", { "font-size": 14 });
    arrow(g, 655, 217, 715, 217, C.dim);
    S("rect", { x: 725, y: 175, width: 120, height: 84, rx: 6, fill: C.panel, stroke: C.line }, g);
    dots(g, 732, 182, 4, 0, C.blue);
    S("rect", { x: 795, y: 226, width: 26, height: 18, rx: 3, fill: C.red }, g);
    TX(g, 765, 282, "t = 10", { "font-size": 14 });
    TX(g, 865, 195, "object", { "font-size": 14, fill: C.red });
    TX(g, 865, 215, "moves ->", { "font-size": 14, fill: C.red });
    TX(g, 858, 240, "bg stays,", { "font-size": 14, fill: C.blue });
    TX(g, 858, 258, "fg moves", { "font-size": 14, fill: C.blue });
    panel(g, 500, 378, 430, 72, "", null);
    bullets(g, 520, 406, ["Table 4: joint tracking adds +6.6 AJ on", "TAP-Vid, +8.8 δocc on Dynamic Replica."], C.sub, 14, 22);
    TX(g, 40, 478, "Fig. 2: when points are tracked together, background points keep still while object points follow the object.", { "font-size": 14, fill: C.dim });
  });

  /* ---------- Scene 2: CNN features and the token grid ---------- */
  step("One CNN, one token grid", "", function (g) {
    for (var i = 0; i < 12; i++) {
      S("rect", { x: 40 + i * 46, y: 115, width: 40, height: 34, rx: 4, fill: i < 8 ? C.teal : C.panel, opacity: i < 8 ? 0.85 : 1, stroke: C.line }, g);
    }
    TX(g, 40, 168, "12 frames - the first window covers frames 1-8", { "font-size": 14 });
    S("rect", { x: 40, y: 195, width: 200, height: 60, rx: 8, fill: C.panel, stroke: C.teal }, g);
    TX(g, 140, 220, "CNN  φ(I_t)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 140, 242, "stride 4 · 128 ch", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 245, 225, 285, 225, C.dim);
    S("rect", { x: 290, y: 195, width: 200, height: 60, rx: 8, fill: C.panel, stroke: C.blue }, g);
    TX(g, 390, 220, "avg-pool x3", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 390, 242, "S = 4 scales", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 120, 260, 100, 305, C.dim);
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < 6; c++) {
        S("rect", { x: 60 + c * 26, y: 310 + r * 24, width: 18, height: 16, rx: 3, fill: r === 0 ? C.teal : C.panel, stroke: C.line, opacity: r === 0 ? 0.9 : 1 }, g);
      }
    }
    TX(g, 230, 325, "token grid:", { "font-size": 15, fill: C.ink });
    TX(g, 230, 348, "1 token per", { "font-size": 14, fill: C.sub });
    TX(g, 230, 368, "(track, time)", { "font-size": 14, fill: C.sub });
    TX(g, 230, 396, "rows = 5 tracks,", { "font-size": 13, fill: C.dim });
    TX(g, 230, 414, "cols = frames", { "font-size": 13, fill: C.dim });

    panel(g, 640, 100, 290, 350, "Init & windows", C.teal);
    bullets(g, 660, 168, [
      "Track features Q are the",
      "image features sampled",
      "at the start points P.",
      "",
      "Positions start at P too.",
      "",
      "At inference the cloud",
      "grows with support points:",
      "a local grid around the",
      "target + a global grid.",
      "",
      "Native resolution up to",
      "384 x 512."
    ], C.sub, 14, 21);
    TX(g, 40, 478, "Every frame gets dense CNN features; every (track, time) pair becomes one token.", { "font-size": 14, fill: C.dim });
  });

  /* ---------- Scene 3: correlation + M updates + proxy attention ---------- */
  step("One window, M updates", "", function (g) {
    panel(g, 30, 100, 430, 160, "Correlation features", C.blue);
    for (var r = 0; r < 7; r++) {
      for (var c = 0; c < 7; c++) {
        S("circle", { cx: 65 + c * 13, cy: 150 + r * 13, r: 2.5, fill: C.dim }, g);
      }
    }
    TX(g, 65, 248, "7 x 7 neighborhood", { "font-size": 13, fill: C.dim });
    TX(g, 180, 165, "inner product with", { "font-size": 14, fill: C.sub });
    TX(g, 180, 187, "image features,", { "font-size": 14, fill: C.sub });
    TX(g, 180, 209, "at 4 scales", { "font-size": 14, fill: C.sub });
    TX(g, 180, 237, "= 196 values", { "font-size": 15, "font-weight": 700, fill: C.teal });

    panel(g, 500, 100, 430, 160, "M refinement passes", C.teal);
    TX(g, 530, 175, "P ← P + ΔP ,   Q ← Q + ΔQ", { "font-size": 17, "font-weight": 700, fill: C.ink });
    TX(g, 530, 205, "repeat M times inside the window", { "font-size": 14, fill: C.sub });
    TX(g, 530, 233, "visibility read ONCE after pass M", { "font-size": 14, fill: C.teal });

    panel(g, 30, 282, 900, 150, "Factorized attention + proxy tokens", C.purple);
    bullets(g, 50, 345, [
      "full joint attention:  O(N²T²)",
      "factorized time + track:  O(N² + T²)",
      "proxy tokens (K = 64):  O(NK + K² + T²)",
      "regular tracks attend ONLY to the proxies"
    ], C.sub, 14, 25);
    for (var r2 = 0; r2 < 4; r2++) {
      for (var c2 = 0; c2 < 5; c2++) {
        var col = (c2 === 2) ? C.teal : ((r2 === 2) ? C.orange : C.panel);
        S("rect", { x: 640 + c2 * 22, y: 326 + r2 * 20, width: 16, height: 14, rx: 3, fill: col, stroke: C.line }, g);
      }
    }
    for (var p = 0; p < 3; p++) {
      S("rect", { x: 775, y: 326 + p * 20, width: 14, height: 14, rx: 3, fill: C.purple, stroke: C.line }, g);
    }
    arrow(g, 740, 340, 770, 336, C.purple);
    TX(g, 640, 415, "time attn ↓ col · track attn → row", { "font-size": 12, fill: C.dim });
    TX(g, 40, 478, "Time attention shares evidence across frames; track attention shares it across points - through 64 learnable proxies.", { "font-size": 14, fill: C.dim });
  });  /* ---------- Scene 4: sliding-window handoff ---------- */
  step("Rolling through the video", "", function (g) {
    TX(g, 40, 118, "window 1  (frames 1-8)", { "font-size": 15, "font-weight": 700, fill: C.ink });
    for (var i = 0; i < 8; i++) {
      S("rect", { x: 40 + i * 52, y: 132, width: 44, height: 38, rx: 5, fill: i >= 4 ? C.teal : C.panel, opacity: i >= 4 ? 0.85 : 1, stroke: C.line }, g);
      TX(g, 62 + i * 52, 156, String(i + 1), { "font-size": 14, fill: i >= 4 ? C.bg : C.sub, "text-anchor": "middle" });
    }
    arrow(g, 300, 176, 300, 236, C.teal);
    TX(g, 315, 212, "seeded with", { "font-size": 13, fill: C.teal });
    TX(g, 315, 230, "predictions", { "font-size": 13, fill: C.teal });

    TX(g, 40, 262, "window 2  (frames 5-12)", { "font-size": 15, "font-weight": 700, fill: C.ink });
    for (var j = 0; j < 8; j++) {
      S("rect", { x: 40 + j * 52, y: 276, width: 44, height: 38, rx: 5, fill: j < 4 ? C.teal : C.panel, opacity: j < 4 ? 0.85 : 1, stroke: C.line }, g);
      TX(g, 62 + j * 52, 300, String(j + 5), { "font-size": 14, fill: j < 4 ? C.bg : C.sub, "text-anchor": "middle" });
    }
    TX(g, 248, 339, "first half inherited", { "font-size": 13, fill: C.teal });

    panel(g, 620, 100, 310, 350, "Long videos", C.teal);
    bullets(g, 640, 168, [
      "J = ceil(2T'/T - 1) windows",
      "cover the whole video.",
      "",
      "Training unrolls the chain:",
      "discounted L1 loss, gamma 0.8.",
      "",
      "Occluded: v = 0, estimate keeps",
      "drifting with the object.",
      "",
      "Off-screen: v = 0, estimate",
      "coasts - re-enters correctly."
    ], C.sub, 14, 21);
    TX(g, 40, 478, "Windows overlap by T/2, so nothing is re-derived from scratch - the network acts recurrently.", { "font-size": 14, fill: C.dim });
  });

  /* ---------- Scene 5: ablations ---------- */
  step("Every piece of the recipe pays off", "", function (g) {
    panel(g, 30, 100, 430, 350, "TAP-Vid-DAVIS First: AJ", C.orange);
    TX(g, 50, 158, "joint tracking (Table 4)", { "font-size": 14, "font-weight": 700, fill: C.ink });
    hbar(g, 150, 170, 180, 55.6, 65, C.orange, "no joint");
    hbar(g, 150, 206, 180, 62.2, 65, C.teal, "joint");
    TX(g, 50, 252, "unrolled training (Table 5)", { "font-size": 14, "font-weight": 700, fill: C.ink });
    hbar(g, 150, 264, 180, 44.6, 65, C.orange, "no unroll");
    hbar(g, 150, 300, 180, 62.2, 65, C.teal, "unrolled");
    TX(g, 50, 348, "same model size in both ablations -", { "font-size": 13, fill: C.dim });
    TX(g, 50, 368, "joint tracking and unrolling are", { "font-size": 13, fill: C.dim });
    TX(g, 50, 388, "free accuracy, not capacity.", { "font-size": 13, fill: C.dim });

    panel(g, 500, 100, 430, 350, "Support points (Table 7): AJ", C.blue);
    hbar(g, 650, 170, 140, 55.6, 65, C.orange, "none");
    hbar(g, 650, 208, 140, 56.8, 65, C.blue, "global");
    hbar(g, 650, 246, 140, 60.4, 65, C.blue, "local");
    hbar(g, 650, 284, 140, 62.2, 65, C.teal, "local+global");
    TX(g, 520, 336, "Local support helps most: the joint", { "font-size": 13, fill: C.dim });
    TX(g, 520, 356, "mechanism learns from points near", { "font-size": 13, fill: C.dim });
    TX(g, 520, 376, "the target. Global grid adds a bit.", { "font-size": 13, fill: C.dim });
    TX(g, 40, 478, "Every design choice is ablated: joint tracking, unrolled training, and support points each add accuracy.", { "font-size": 14, fill: C.dim });
  });

  /* ---------- Scene 6: headline results ---------- */
  step("70k points, state of the art", "", function (g) {
    panel(g, 30, 100, 430, 350, "Accuracy vs prior trackers", C.teal);
    TX(g, 50, 158, "TAP-Vid DAVIS: AJ (Table 1)", { "font-size": 14, "font-weight": 700, fill: C.ink });
    hbar(g, 150, 170, 170, 56.2, 65, C.blue, "TAPIR");
    hbar(g, 150, 206, 170, 62.2, 65, C.teal, "CoTracker");
    TX(g, 50, 252, "Dynamic Replica: δocc (Table 3)", { "font-size": 14, "font-weight": 700, fill: C.ink });
    hbar(g, 150, 264, 170, 27.2, 65, C.blue, "TAPIR");
    hbar(g, 150, 300, 170, 37.6, 65, C.teal, "CoTracker");
    TX(g, 50, 348, "Occlusion accuracy +30.6% relative -", { "font-size": 13, fill: C.dim });
    TX(g, 50, 368, "the joint mechanism pays off exactly", { "font-size": 13, fill: C.dim });
    TX(g, 50, 388, "where occlusion hides the evidence.", { "font-size": 13, fill: C.dim });

    panel(g, 500, 100, 430, 350, "Proxy tokens scale it (Table 6)", C.purple);
    bullets(g, 520, 168, [
      "full attention:",
      "  9.4k tracks max, 207.3 s",
      "",
      "64 proxies:",
      "  69.2k tracks max, 27.9 s",
      "",
      "7.4x more points,",
      "7x faster - same accuracy.",
      "",
      "A 263 x 263 quasi-dense",
      "grid on one 80GB GPU.",
      "",
      "Trained on synthetic Kubric",
      "data - transfers to real video."
    ], C.sub, 14, 21);
    TX(g, 40, 478, "State of the art on TAP-Vid, PointOdyssey, and Dynamic Replica - with 70k points tracked jointly.", { "font-size": 14, fill: C.dim });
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
      headTx.textContent = ["Track points one by one - or together?", "One CNN, one token grid", "One window, M updates", "Rolling through the video", "Every piece of the recipe pays off", "70k points, state of the art"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  CoTracker (Karaev, Rocco, Graham, Neverova, Vedaldi, Rupprecht; ECCV 2024)";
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