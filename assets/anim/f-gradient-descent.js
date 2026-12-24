/* GradientDescent — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-gradientdescent.js.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

/* ============ scene 1 — the landscape ============ */
step("The loss is a bowl: f(x) = (x − 3)² + 2. Start at x = 7, high and steep.",
  "toy parabola, min at (3, 2) — the slope at x₀ tells us which way is downhill",
  function (g) {
    var X = function (mx) { return 100 + (mx + 1) / 9 * 760; };
    var Y = function (my) { return 420 - my * 15; };
    var f = function (x) { return (x - 3) * (x - 3) + 2; };
    var d = "", mx;
    var prevP = false;
    for (mx = -1; mx <= 8.001; mx += 0.1) {
      if (f(mx) > 20) { prevP = false; continue; }
      d += (prevP ? " L" : "M") + X(mx).toFixed(1) + " " + Y(f(mx)).toFixed(1);
      prevP = true;
    }
    S("path", { d: "M80 420 L880 420", stroke: C.line, "stroke-width": 2 }, g);
    S("path", { d: d, stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
    S("path", { d: "M" + X(7) + " " + Y(18) + " L" + X(7) + " 420", stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
    S("path", { d: "M" + X(6.5) + " " + Y(14) + " L" + X(7.25) + " " + Y(20), stroke: C.red, "stroke-width": 3 }, g);
    S("circle", { cx: X(3), cy: Y(2), r: 6, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
    S("circle", { cx: X(7), cy: Y(18), r: 8, fill: C.orange }, g);
    TX(g, X(7) + 14, Y(18) - 10, "start  (7, 18)", { "font-size": 15, fill: C.orange });
    TX(g, X(3) - 10, Y(2) + 5, "min (3, 2)", { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    TX(g, X(6.35) - 6, Y(11.6), "slope f′(7) = 8", { "font-size": 14, fill: C.red, "text-anchor": "end" });
    makeCounters(g, [
      { x: 180, c: C.orange, label: "x₀" },
      { x: 480, c: C.teal, label: "f(x₀) — high loss" },
      { x: 780, c: C.red, label: "slope — steep" }
    ]).set(["7", "18", "8"]);
    return { update: function () {} };
  });

/* ============ scene 2 — stepping downhill ============ */
step("One rule moves you: x ← x − lr · f′(x). With lr = 0.4 the loss falls fast.",
  "7 → 3.8 → 3.16 → 3.03 → 3.01 — each step is proportional to the slope under your feet",
  function (g) {
    var X = function (mx) { return 100 + (mx + 1) / 9 * 760; };
    var Y = function (my) { return 420 - my * 15; };
    var f = function (x) { return (x - 3) * (x - 3) + 2; };
    var d = "", mx;
    var prevP = false;
    for (mx = -1; mx <= 8.001; mx += 0.1) {
      if (f(mx) > 20) { prevP = false; continue; }
      d += (prevP ? " L" : "M") + X(mx).toFixed(1) + " " + Y(f(mx)).toFixed(1);
      prevP = true;
    }
    S("path", { d: "M80 420 L880 420", stroke: C.line, "stroke-width": 2 }, g);
    S("path", { d: d, stroke: C.grey, "stroke-width": 2.5, fill: "none" }, g);
    var xs = [7, 3.8, 3.16, 3.032, 3.0064], i;
    for (i = 0; i < xs.length - 1; i++) {
      S("path", { d: "M" + X(xs[i]) + " " + Y(f(xs[i])) + " L" + X(xs[i + 1]) + " " + Y(f(xs[i + 1])), stroke: C.orange, "stroke-width": 2 }, g);
    }
    var labs = ["18", "2.64", "2.03"];
    for (i = 0; i < xs.length; i++) {
      S("circle", { cx: X(xs[i]), cy: Y(f(xs[i])), r: 7, fill: C.orange }, g);
      if (i < 3) TX(g, i === 2 ? X(xs[i]) - 12 : X(xs[i]) + 12, Y(f(xs[i])) - 14, "f = " + labs[i], { "font-size": 14, fill: C.ink, "text-anchor": i === 2 ? "end" : "start" });
    }
    S("circle", { cx: X(3), cy: Y(2), r: 6, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, X(3) - 12, Y(2) + 26, "x* = 3", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
    makeCounters(g, [
      { x: 180, c: C.blue, label: "learning rate" },
      { x: 480, c: C.teal, label: "loss after 4 steps" },
      { x: 780, c: C.orange, label: "steps taken" }
    ]).set(["0.4", "2.00", "4"]);
    return { update: function () {} };
  });

/* ============ scene 3 — learning rate matters ============ */
step("The same rule, three rates: too small creeps, too big flies past and up.",
  "loss after 4 steps: lr 0.05 → 8.9 · lr 0.4 → 2.0 · lr 1.2 → 122 — one number decides",
  function (g) {
    var f = function (x) { return (x - 3) * (x - 3) + 2; };
    var panels = [
      { px: 60, xr: [5, 7.5], yr: [0, 24], col: C.blue, ttl: "lr = 0.05", sub: "creeps",
        xs: [7, 6.6, 6.24, 5.916, 5.6244] },
      { px: 345, xr: [2.5, 7.5], yr: [0, 24], col: C.teal, ttl: "lr = 0.4", sub: "lands",
        xs: [7, 3.8, 3.16, 3.032, 3.0064] },
      { px: 630, xr: [-9, 12], yr: [0, 130], col: C.red, ttl: "lr = 1.2", sub: "diverges",
        xs: [7, -2.6, 10.84, -7.976] }
    ];
    var i, j, p;
    for (i = 0; i < panels.length; i++) {
      p = panels[i];
      var X = function (mx) { return p.px + (mx - p.xr[0]) / (p.xr[1] - p.xr[0]) * 270; };
      var Y = function (my) { return 330 - my / p.yr[1] * 210; };
      var d = "", mx, prev = null;
      for (mx = p.xr[0]; mx <= p.xr[1] + 1e-9; mx += (p.xr[1] - p.xr[0]) / 120) {
        if (f(mx) > p.yr[1]) { prev = null; continue; }
        d += (prev ? " L" : "M") + X(mx).toFixed(1) + " " + Y(f(mx)).toFixed(1);
        prev = 1;
      }
      S("path", { d: "M" + p.px + " 330 L" + (p.px + 270) + " 330", stroke: C.line, "stroke-width": 2 }, g);
      S("path", { d: d, stroke: C.grey, "stroke-width": 2, fill: "none" }, g);
      for (j = 0; j < p.xs.length; j++) {
        if (j) S("path", { d: "M" + X(p.xs[j - 1]) + " " + Y(f(p.xs[j - 1])) + " L" + X(p.xs[j]) + " " + Y(f(p.xs[j])), stroke: p.col, "stroke-width": 2 }, g);
        S("circle", { cx: X(p.xs[j]), cy: Y(f(p.xs[j])), r: 6, fill: p.col }, g);
      }
      TX(g, p.px + 135, 108, p.ttl, { "font-size": 19, "font-weight": 800, fill: p.col, "text-anchor": "middle" });
      TX(g, p.px + 135, 358, p.sub, { "font-size": 15, fill: p.col, "text-anchor": "middle" });
    }
    makeCounters(g, [
      { x: 195, c: C.blue, label: "f after 4 steps" },
      { x: 480, c: C.teal, label: "f after 4 steps" },
      { x: 765, c: C.red, label: "f after 4 steps" }
    ]).set(["8.9", "2.0", "122"]);
    return { update: function () {} };
  });

/* ============ scene 4 — slopes shrink ============ */
step("Why it settles: near the minimum the slope shrinks, so the steps shrink too.",
  "|f′| = 8 → 3.2 → 0.64 → 0.128 — the bowl flattens, the updates get gentler by themselves",
  function (g) {
    var vals = [8, 3.2, 0.64, 0.128], labs = ["x = 7", "x = 3.8", "x = 3.16", "x = 3.03"];
    var cols = [C.teal, C.blue, C.orange, C.grey], i;
    S("path", { d: "M100 400 L880 400", stroke: C.line, "stroke-width": 2 }, g);
    for (i = 0; i < 4; i++) {
      var h = vals[i] * 26, bx = 170 + i * 210;
      S("rect", { x: bx, y: 400 - h, width: 70, height: Math.max(h, 3), rx: 4, fill: cols[i], opacity: 0.85 }, g);
      TX(g, bx + 35, 400 - h - 34, labs[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, bx + 35, 400 - h - 14, "|f′| = " + vals[i], { "font-size": 16, "font-weight": 700, fill: cols[i], "text-anchor": "middle" });
    }
    TX(g, 490, 130, "step size = lr × slope", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 490, 158, "flat slope ⇒ tiny step ⇒ fine landing (no overshoot)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "first slope" },
      { x: 480, c: C.orange, label: "slope after 4 steps" },
      { x: 780, c: C.blue, label: "shrink factor" }
    ]).set(["8", "0.13", "÷62"]);
    return { update: function () {} };
  });

/* ============ scene 5 — noisy mini-batches ============ */
step("Real training uses mini-batches: the slope is noisy, but it still points downhill.",
  "one sample per step ⇒ jittery path — yet it lands near the minimum; noise also helps escape saddles",
  function (g) {
    var X = function (mx) { return 100 + (mx + 1) / 9 * 760; };
    var Y = function (my) { return 420 - my * 15; };
    var f = function (x) { return (x - 3) * (x - 3) + 2; };
    var d = "", mx;
    var prevP = false;
    for (mx = -1; mx <= 8.001; mx += 0.1) {
      if (f(mx) > 20) { prevP = false; continue; }
      d += (prevP ? " L" : "M") + X(mx).toFixed(1) + " " + Y(f(mx)).toFixed(1);
      prevP = true;
    }
    S("path", { d: "M80 420 L880 420", stroke: C.line, "stroke-width": 2 }, g);
    S("path", { d: d, stroke: C.grey, "stroke-width": 2.5, fill: "none" }, g);
    var xs = [7, 4.6, 3.9, 3.2, 2.85, 3.1, 2.95, 3.02], p = "";
    for (mx = 0; mx < xs.length; mx++) p += (mx ? " L" : "M") + X(xs[mx]).toFixed(1) + " " + Y(f(xs[mx])).toFixed(1);
    S("path", { d: p, stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
    for (mx = 0; mx < xs.length; mx++) S("circle", { cx: X(xs[mx]), cy: Y(f(xs[mx])), r: 5, fill: C.teal, opacity: mx === xs.length - 1 ? 1 : 0.75 }, g);
    S("path", { d: "M" + X(7) + " " + Y(18) + " L" + X(3) + " " + Y(2), stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6 6" }, g);
    S("circle", { cx: X(3), cy: Y(2), r: 6, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
    TX(g, X(4.6) + 10, Y(f(4.6)) + 26, "noisy steps", { "font-size": 14, fill: C.teal });
    TX(g, X(3) - 12, Y(2) + 6, "min (3, 2)", { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    makeCounters(g, [
      { x: 180, c: C.blue, label: "samples per step" },
      { x: 480, c: C.teal, label: "gradient" },
      { x: 780, c: C.orange, label: "lands near" }
    ]).set(["1", "noisy", "x ≈ 3"]);
    return { update: function () {} };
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
    TX(svg, 40, 54, "Gradient descent: step downhill", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "x ← x − lr·f′(x): the slope says which way, the learning rate says how far.", { "font-size": 17, fill: C.sub });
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