/* Neural Tangent Kernel (NeurIPS 2018) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ntk-neurips2018.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("1. Soft targets: sprinkle mass on every class",
    "y_k^LS = y_k(1-α) + α/K; K=10, α=0.1: true class keeps 0.91, nine wrong classes share 0.09 (was 0.01)",
    function (g) {
      TX(g, 70, 120, "y_k^LS = y_k(1-α) + α/K", { "font-size": 20, fill: C.teal, "font-family": "monospace" });
      TX(g, 70, 150, "one-hot target mixed with uniform: no label ever asks for probability 1", { "font-size": 13, fill: C.sub });
      var W = 640, x0 = 100;
      TX(g, 70, 225, "hard", { "font-size": 13, fill: C.sub });
      TX(g, 70, 325, "LS", { "font-size": 13, fill: C.sub });
      var blueH = S("rect", { x: x0, y: 200, width: W * 0.99, height: 34, fill: C.blue }, g);
      var redH = S("rect", { x: x0 + W * 0.99, y: 200, width: W * 0.01, height: 34, fill: C.red }, g);
      var blueL = S("rect", { x: x0, y: 300, width: W * 0.99, height: 34, fill: C.blue }, g);
      var redL = S("rect", { x: x0 + W * 0.99, y: 300, width: W * 0.01, height: 34, fill: C.red }, g);
      TX(g, x0 + W + 14, 222, "true class 0.99", { "font-size": 12, fill: C.dim });
      TX(g, x0 + W + 14, 242, "wrong total 0.01", { "font-size": 12, fill: C.dim });
      var t1 = TX(g, x0 + W + 14, 322, "true class 0.91", { "font-size": 12, fill: C.dim });
      var t2 = TX(g, x0 + W + 14, 342, "wrong total 0.09", { "font-size": 12, fill: C.dim });
      TX(g, x0, 380, "each wrong class: 0.005  →  0.01", { "font-size": 13, fill: C.ink });
      TX(g, x0, 404, "the red sliver is 9× thicker under smoothing — that is the whole trick", { "font-size": 12, fill: C.dim });
      return { update: function (t) {
        var e = ease(t);
        var p = 0.99 - 0.08 * e;
        blueL.setAttribute("width", W * p);
        redL.setAttribute("x", x0 + W * p);
        redL.setAttribute("width", W * (1 - p));
        t1.setAttribute("y", 322);
        t2.setAttribute("opacity", e);
      } };
    });

  step("2. The logit gap freezes",
    "Hard targets inflate the logit gap forever; α=0.1 pins it at ≈ log(0.9/0.01) = 4.5, so confidence stops",
    function (g) {
      var px = 110, py0 = 400, pw = 420, ph = 230, gmax = 7;
      S("rect", { x: px, y: py0 - ph, width: pw, height: ph, fill: "none", stroke: C.line }, g);
      TX(g, px + pw / 2, py0 + 26, "training step →", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, py0 - ph / 2, "logit gap", { "font-size": 12, fill: C.dim, transform: "rotate(-90 60 " + (py0 - ph / 2) + ")" });
      function gy(v) { return py0 - (v / gmax) * ph; }
      var N = 60, i, hard = [], ls = [];
      for (i = 0; i <= N; i++) {
        var u = i / N;
        hard.push([px + u * pw, gy(Math.min(gmax, 0.4 + 7.5 * u))]);
        ls.push([px + u * pw, gy(4.5 * (1 - Math.exp(-4.5 * u)) + 0.15 * Math.exp(-4.5 * u))]);
      }
      S("line", { x1: px, y1: gy(4.5), x2: px + pw, y2: gy(4.5), stroke: C.teal, "stroke-dasharray": "5 5", "stroke-width": 1.5, opacity: 0.8 }, g);
      TX(g, px + pw + 10, gy(4.5) + 4, "log(0.9/0.01) ≈ 4.5", { "font-size": 12, fill: C.teal });
      var pHard = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      var pLs = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var aHard = S("line", { x1: 0, y1: 0, x2: 0, y2: 0, stroke: C.red, "stroke-width": 2.5, opacity: 0 }, g);
      TX(g, px + 12, py0 - ph + 24, "hard targets: gap grows without bound", { "font-size": 13, fill: C.red });
      TX(g, px + 12, py0 - ph + 46, "α = 0.1: gap settles at a constant", { "font-size": 13, fill: C.teal });
      function toStr(a, n) { var s = ""; for (var q = 0; q < n; q++) s += a[q][0].toFixed(1) + "," + a[q][1].toFixed(1) + " "; return s; }
      return { update: function (t) {
        var n = Math.max(2, Math.floor(t * N));
        pHard.setAttribute("points", toStr(hard, n));
        pLs.setAttribute("points", toStr(ls, n));
        var e = hard[n - 1];
        aHard.setAttribute("x1", e[0]); aHard.setAttribute("y1", e[1]);
        aHard.setAttribute("x2", e[0] + 14); aHard.setAttribute("y2", e[1] - 16);
        aHard.setAttribute("opacity", n >= N ? 1 : 0);
      } };
    });

  step("3. Activations collapse to tight clusters",
    "Template-plane projection: without LS clouds stay broad; with LS clusters tighten into equidistant triangles",
    function (g) {
      TX(g, 480, 120, "penultimate activations projected on the plane of 3 class templates", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var panels = [{ x: 80, t: "w/o LS", sub: C.sub }, { x: 510, t: "w/ LS", sub: C.teal }];
      var tpl = [[190, 220], [330, 220], [260, 360]];
      var rnd = mulberry32(7), uni = [], i, j, k;
      for (i = 0; i < 3; i++) { uni[i] = []; for (j = 0; j < 34; j++) uni[i].push([rnd() * 2 - 1 + (rnd() * 2 - 1), rnd() * 2 - 1 + (rnd() * 2 - 1)]); }
      var cols = [C.red, C.teal, C.blue];
      var dotsL = [], dotsR = [];
      for (k = 0; k < panels.length; k++) {
        var ox = panels[k].x;
        S("rect", { x: ox, y: 150, width: 370, height: 260, fill: "none", stroke: C.line }, g);
        TX(g, ox + 185, 180, panels[k].t, { "font-size": 14, fill: panels[k].sub, "text-anchor": "middle" });
        for (j = 0; j < 3; j++) S("circle", { cx: ox + tpl[j][0] - 80, cy: tpl[j][1], r: 9, fill: "none", stroke: cols[j], "stroke-width": 1.5, "stroke-dasharray": "3 3", opacity: 0.9 }, g);
        for (i = 0; i < 3; i++) {
          var arr = k === 0 ? dotsL : dotsR;
          for (j = 0; j < 34; j++) arr.push(S("circle", { cx: 0, cy: 0, r: 2.6, fill: cols[i], opacity: 0.85 }, g));
        }
      }
      function place(arr, spread, ox) {
        var q = 0;
        for (i = 0; i < 3; i++) for (j = 0; j < 34; j++) {
          var u = uni[i][j];
          arr[q].setAttribute("cx", clamp(ox + tpl[i][0] - 80 + u[0] * spread, ox + 8, ox + 362));
          arr[q].setAttribute("cy", clamp(tpl[i][1] + u[1] * spread, 158, 402));
          q++;
        }
      }
      place(dotsL, 42, 80);
      return { update: function (t) { place(dotsR, 42 - 34 * ease(t), 510); } };
    });
  step("4. Label smoothing calibrates for free",
    "Reliability, ResNet-56/CIFAR-100: ECE 0.150 hard, 0.024 at α=0.05; temperature scaling T=1.9 gives 0.021",
    function (g) {
      var px = 120, py0 = 410, pw = 380, ph = 250;
      S("rect", { x: px, y: py0 - ph, width: pw, height: ph, fill: "none", stroke: C.line }, g);
      S("line", { x1: px, y1: py0, x2: px + pw, y2: py0 - ph, stroke: C.dim, "stroke-dasharray": "4 4", "stroke-width": 1.5 }, g);
      TX(g, px + pw / 2, py0 + 26, "confidence", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 70, py0 - ph / 2, "accuracy", { "font-size": 12, fill: C.dim, transform: "rotate(-90 70 " + (py0 - ph / 2) + ")" });
      function fx(c) { return px + c * pw; }
      function fy(a) { return py0 - a * ph; }
      var hardC = [0.12, 0.2, 0.3, 0.42, 0.55, 0.68, 0.8, 0.9, 0.97];
      var hardA = [0.03, 0.08, 0.17, 0.28, 0.4, 0.52, 0.63, 0.75, 0.88];
      var lsC = hardC, lsA = [0.11, 0.19, 0.29, 0.4, 0.52, 0.64, 0.76, 0.87, 0.95];
      var N = hardC.length - 1;
      var pH = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      var pL = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      function toStr(cs, as, n) { var s = ""; for (var q = 0; q <= n; q++) s += fx(cs[q]).toFixed(1) + "," + fy(as[q]).toFixed(1) + " "; return s; }
      TX(g, 560, 170, "overconfident", { "font-size": 14, fill: C.blue });
      TX(g, 560, 192, "hard targets sag", { "font-size": 12, fill: C.dim });
      TX(g, 560, 214, "below the diagonal:", { "font-size": 12, fill: C.dim });
      TX(g, 560, 236, "confidence > accuracy", { "font-size": 12, fill: C.dim });
      TX(g, 560, 274, "α = 0.05 hugs it:", { "font-size": 13, fill: C.teal });
      TX(g, 560, 296, "ECE 0.150 → 0.024", { "font-size": 14, fill: C.ink });
      TX(g, 560, 318, "(temp scaling T=1.9:", { "font-size": 12, fill: C.dim });
      TX(g, 560, 336, "0.021 — same league)", { "font-size": 12, fill: C.dim });
      return { update: function (t) {
        var n = Math.max(1, Math.floor(t * N));
        pH.setAttribute("points", toStr(hardC, hardA, n));
        pL.setAttribute("points", toStr(lsC, lsA, n));
      } };
    });

  step("5. Better teacher, worse student",
    "MNIST error %: hard 0.67→0.74; LS 0.59→0.91 (teacher→student). Better teacher, worse student",
    function (g) {
      TX(g, 480, 120, "MNIST test error, % (lower is better)", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var base = 400, maxh = 220, vmax = 1.0;
      var bars = [
        { x: 150, v: 0.67, c: C.blue, l: "teacher", l2: "dropout" },
        { x: 300, v: 0.74, c: C.orange, l: "student", l2: "from hard" },
        { x: 560, v: 0.59, c: C.teal, l: "teacher", l2: "label-smoothed" },
        { x: 710, v: 0.91, c: C.red, l: "student", l2: "from LS" }
      ];
      S("line", { x1: 100, y1: base, x2: 860, y2: base, stroke: C.line }, g);
      var rects = [];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i], h = (b.v / vmax) * maxh;
        rects.push(S("rect", { x: b.x, y: base - h, width: 90, height: h, fill: b.c, opacity: 0.9 }, g));
        var vt = TX(g, b.x + 45, base - h - 8, b.v.toFixed(2), { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        TX(g, b.x + 45, base + 22, b.l, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        TX(g, b.x + 45, base + 40, b.l2, { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 430, 200, "the smoothed teacher is", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g, 430, 220, "more accurate (0.59 < 0.67)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g, 430, 250, "yet its student is the worst:", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      TX(g, 430, 270, "0.91 vs 0.74", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      return { update: function (t) {
        var e = ease(clamp(t * 1.4, 0, 1));
        for (var i = 0; i < bars.length; i++) {
          var h = (bars[i].v / vmax) * maxh * e;
          rects[i].setAttribute("height", h);
          rects[i].setAttribute("y", base - h);
        }
      } };
    });

  step("6. Headline: calibration up, dark knowledge down",
    "MI in bits (Fig. 6): hard teacher ≈1.5; LS teacher decays toward log(2)≈0.69 — a single class bit",
    function (g) {
      var px = 110, py0 = 380, pw = 460, ph = 200, vmax = 2.0;
      S("rect", { x: px, y: py0 - ph, width: pw, height: ph, fill: "none", stroke: C.line }, g);
      TX(g, px + pw / 2, py0 + 26, "teacher training steps (×1000) →", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 62, py0 - ph / 2, "MI (bits)", { "font-size": 12, fill: C.dim, transform: "rotate(-90 62 " + (py0 - ph / 2) + ")" });
      function fy(v) { return py0 - (v / vmax) * ph; }
      S("line", { x1: px, y1: fy(0.69), x2: px + pw, y2: fy(0.69), stroke: C.dim, "stroke-dasharray": "5 5", "stroke-width": 1.5 }, g);
      TX(g, px + pw + 8, fy(0.69) + 4, "log(2) = 0.69", { "font-size": 12, fill: C.dim });
      var N = 50, i, hd = [], lt = [];
      for (i = 0; i <= N; i++) {
        var u = i / N;
        hd.push([px + u * pw, fy(0.7 + 1.0 * (1 - Math.exp(-6 * u)) - 0.2 * u)]);
        lt.push([px + u * pw, fy(0.7 + 0.62 * (1 - Math.exp(-8 * u)) - 0.55 * u)]);
      }
      function toStr(a, n) { var s = ""; for (var q = 0; q < n; q++) s += a[q][0].toFixed(1) + "," + a[q][1].toFixed(1) + " "; return s; }
      var pH = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      var pL = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      TX(g, 620, 160, "hard teacher:", { "font-size": 13, fill: C.blue });
      TX(g, 620, 180, "≈1.5 bits of", { "font-size": 13, fill: C.blue });
      TX(g, 620, 198, "example info", { "font-size": 13, fill: C.blue });
      TX(g, 620, 232, "LS teacher:", { "font-size": 13, fill: C.red });
      TX(g, 620, 250, "eroded toward", { "font-size": 13, fill: C.red });
      TX(g, 620, 268, "one class bit", { "font-size": 13, fill: C.red });
      TX(g, 480, 470, "Smoothing calibrates the model — and erases the dark knowledge distillation needs", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      return { update: function (t) {
        var n = Math.max(2, Math.floor(t * N));
        pH.setAttribute("points", toStr(hd, n));
        pL.setAttribute("points", toStr(lt, n));
      } };
    });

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
TX(svg, 40, 54, "When Does Label Smoothing Help?", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Müller, Kornblith, Hinton · NeurIPS 2019 · soft targets calibrate a model but erase the structure distillation needs", { "font-size": 16, fill: C.sub });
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
