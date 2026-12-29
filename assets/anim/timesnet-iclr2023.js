/* TimesNet: Temporal 2D-Variation Modeling (ICLR 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/timesnet-iclr2023.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }
  /* deterministic schematic wiggle, not measured data */
  function wiggleD(x0, x1, y, amp) {
    var d = "", x;
    for (x = x0; x <= x1; x += 6) {
      var yy = y - amp * (0.55 * Math.sin(x / 17) + 0.3 * Math.sin(x / 6.1 + 1.2) + 0.2 * Math.sin(x / 2.9 + 0.5));
      d += (d ? " L " : "M ") + x + " " + yy.toFixed(1);
    }
    return d;
  }

  /* ---------- scene 1: one series, two variations ---------- */
  step("A time series wiggles inside each period and drifts across periods; folding it into 2D puts both directions inside one kernel window.", "", function (g) {
    panel(g, 40, 120, 440, 330, "1D view");
    S("path", { d: wiggleD(70, 450, 300, 46), stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    S("line", { x1: 150, y1: 190, x2: 150, y2: 400, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
    S("line", { x1: 290, y1: 190, x2: 290, y2: 400, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
    S("line", { x1: 150, y1: 178, x2: 290, y2: 178, stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 220, 168, "one period", { "text-anchor": "middle", fill: C.orange, "font-size": 15 });
    TX(g, 70, 430, "1D kernels see only adjacent points", { "font-size": 14, fill: C.dim });

    panel(g, 520, 120, 400, 330, "2D view at period p");
    arrow(g, 600, 162, 780, 162, C.blue);
    TX(g, 790, 167, "inter-period", { "font-size": 14, fill: C.blue });
    S("rect", { x: 600, y: 180, width: 90, height: 228, fill: C.teal, opacity: 0.12 }, g);
    S("rect", { x: 690, y: 180, width: 90, height: 228, fill: C.orange, opacity: 0.12 }, g);
    S("rect", { x: 600, y: 180, width: 180, height: 228, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: 690, y1: 180, x2: 690, y2: 408, stroke: C.line, "stroke-width": 1.5 }, g);
    var r;
    for (r = 1; r < 6; r++) S("line", { x1: 600, y1: 180 + r * 38, x2: 780, y2: 180 + r * 38, stroke: C.line, "stroke-width": 1 }, g);
    arrow(g, 585, 395, 585, 195, C.red);
    TX(g, 585, 418, "intra-period", { "text-anchor": "middle", fill: C.red, "font-size": 14 });
    TX(g, 690, 440, "columns stack one period, rows align phases", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
  });

  /* ---------- scene 2: find the top-k periods ---------- */
  step("The amplitude spectrum, averaged over variates, names the dominant frequencies; each frequency becomes a period length p_i = T / f_i.", "", function (g) {
    panel(g, 40, 120, 560, 320, "FFT amplitude spectrum");
    var amps = [2, 14, 9, 12, 3, 1, 5, 2], top = [1, 2, 4], i;
    for (i = 0; i < 8; i++) {
      var x = 80 + i * 60, h = amps[i] * 14;
      S("rect", { x: x, y: 400 - h, width: 40, height: h, fill: top.indexOf(i) >= 0 ? C.teal : C.dim, rx: 3 }, g);
      TX(g, x + 20, 418, "f" + (i + 1), { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    }
    TX(g, 470, 150, "top-3 in teal", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
    panel(g, 640, 120, 280, 320, "Amps to periods");
    var lines = ["A = Avg(Amp(FFT(X)))", "f_i = top-k of A", "p_i = T / f_i", "no period: f = 1"];
    var li;
    for (li = 0; li < lines.length; li++) {
      TX(g, 662, 200 + li * 36, lines[li], { "font-size": 15, fill: C.ink, "font-family": "monospace" });
    }
    TX(g, 40, 480, "k = 3 works everywhere: sensitivity is flat from 1 to 5 (Figure 8).", { "font-size": 15, fill: C.sub });
  });

  /* ---------- scene 3: reshape 1D into 2D ---------- */
  step("Pad to whole periods and fold: each column stacks one period, and each row aligns the same phase across periods.", "", function (g) {
    var i;
    for (i = 0; i < 12; i++) {
      S("circle", { cx: 80 + i * 26, cy: 300, r: 5, fill: i < 6 ? C.teal : C.orange }, g);
      TX(g, 80 + i * 26, 326, String(i + 1), { "text-anchor": "middle", "font-size": 11, fill: C.dim });
    }
    TX(g, 220, 260, "1D series, T = 12", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
    arrow(g, 400, 300, 520, 300, C.ink);
    var r;
    for (r = 0; r < 6; r++) {
      S("rect", { x: 560, y: 160 + r * 40, width: 70, height: 40, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, g);
      S("rect", { x: 630, y: 160 + r * 40, width: 70, height: 40, fill: "none", stroke: C.orange, "stroke-width": 1.6 }, g);
      TX(g, 595, 186 + r * 40, String(r + 1), { "text-anchor": "middle", "font-size": 13, fill: C.teal });
      TX(g, 665, 186 + r * 40, String(r + 7), { "text-anchor": "middle", "font-size": 13, fill: C.orange });
    }
    arrow(g, 545, 380, 545, 180, C.red);
    TX(g, 545, 408, "intra", { "text-anchor": "middle", fill: C.red, "font-size": 14 });
    arrow(g, 560, 140, 700, 140, C.blue);
    TX(g, 712, 145, "inter", { fill: C.blue, "font-size": 14 });
    TX(g, 480, 462, "X_2D[i] = Reshape_{p_i, f_i}(Padding(X_1D))    (eq 3)", { "text-anchor": "middle", "font-size": 16, fill: C.ink, "font-family": "monospace" });
  });

  /* ---------- scene 4: filter in 2D, fuse by amplitude ---------- */
  step("One shared inception block filters every period tensor; amplitude-softmax weights fuse the branches and the residual adds the block back.", "", function (g) {
    var bx = [40, 222, 404, 586, 768];
    var labels = ["k 2D tensors", "inception 2D", "back to 1D", "softmax A", "sum + resid"];
    var cols = [C.blue, C.teal, C.sub, C.orange, C.purple], i;
    for (i = 0; i < 5; i++) box(g, bx[i], 140, 152, 56, labels[i], cols[i], 13);
    for (i = 0; i < 4; i++) arrow(g, bx[i] + 152, 168, bx[i + 1], 168, C.dim);
    panel(g, 40, 240, 880, 200, "TimesBlock, equations 3-6");
    var lines = [
      "X2D[i] = Reshape_{p_i,f_i}(Padding(X1D))      # eq 3",
      "X1D[i] = Trunc(Reshape(Inception(X2D[i])))   # eq 5",
      "out    = sum_i softmax(A)[i] * X1D[i]        # eq 6",
      "X_out  = TimesBlock(X) + X                   # eq 4"
    ];
    for (i = 0; i < 4; i++) TX(g, 70, 312 + i * 30, lines[i], { "font-size": 15, fill: C.ink, "font-family": "monospace" });
    TX(g, 40, 478, "Inception weights are shared across the k tensors: model size does not grow with k.", { "font-size": 15, fill: C.sub });
  });

  /* ---------- scene 5: five tasks, one backbone ---------- */
  step("Same backbone, five tasks: best M4 SMAPE, best UEA accuracy, and anomaly F1 far above a vanilla Transformer.", "", function (g) {
    function mini(x, title, sub, v1, v2, base, scale) {
      panel(g, x, 140, 280, 300, title);
      TX(g, x + 20, 196, sub, { "font-size": 13, fill: C.dim });
      var h1 = v1 * scale, h2 = v2 * scale;
      S("rect", { x: x + 57, y: 400 - h1, width: 56, height: h1, fill: C.teal, rx: 3 }, g);
      S("rect", { x: x + 167, y: 400 - h2, width: 56, height: h2, fill: C.red, rx: 3 }, g);
      TX(g, x + 85, 392 - h1, String(v1), { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, x + 195, 392 - h2, String(v2), { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.sub });
      TX(g, x + 85, 422, "TimesNet", { "text-anchor": "middle", "font-size": 13, fill: C.teal });
      TX(g, x + 195, 422, base, { "text-anchor": "middle", "font-size": 13, fill: C.red });
    }
    mini(40, "M4 SMAPE", "lower is better", 11.829, 14.718, "ETSformer", 170 / 14.718);
    mini(360, "UEA accuracy %", "higher is better", 73.6, 72.5, "Rocket", 170 / 73.6);
    mini(680, "Anomaly Avg F1", "higher is better", 86.34, 76.88, "Transformer", 170 / 86.34);
    TX(g, 40, 478, "TimesNet (teal) vs the strongest baseline named under each red bar.", { "font-size": 15, fill: C.dim });
  });

  /* ---------- scene 6: headline ---------- */
  step("Headline: one architecture, five state-of-the-art task families, and a reshape that makes vision kernels time-series-ready.", "", function (g) {
    panel(g, 40, 110, 880, 240, "What TimesNet changes");
    var bullets = [
      "· Fold the 1D series into 2D at the top-k FFT periods",
      "· One shared inception block: size stays invariant to k",
      "· Amplitude-softmax fuses the period branches",
      "· One backbone, five tasks: SOTA in >80% of long-term cases"
    ];
    var i;
    for (i = 0; i < 4; i++) TX(g, 70, 182 + i * 36, bullets[i], { "font-size": 16, fill: C.sub });
    var cnt = makeCounters(g, [
      { x: 150, c: C.teal, label: "UEA accuracy %" },
      { x: 390, c: C.teal, label: "anomaly Avg F1" },
      { x: 630, c: C.teal, label: "M4 SMAPE" },
      { x: 855, c: C.orange, label: "long-term SOTA" }
    ]);
    cnt.set(["73.6", "86.34", "11.829", ">80%"]);
    return function (t) { cnt.hide(ease((t - 0.3) / 0.4)); };
  });

  function mount(el) {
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
      headTx.textContent = ["One series, two variations", "Find the top-k periods", "Reshape 1D into 2D", "Filter in 2D, fuse by amplitude", "Five tasks, one backbone", "Temporal 2D-variation wins"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  TimesNet (Wu, Hu, Liu, Zhou, Wang, Long, ICLR 2023)";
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