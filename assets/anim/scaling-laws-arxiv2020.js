/* scaling-laws-arxiv2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTscaling-laws-arxiv2020.js"></script>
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

    /* ============ scene 1 — three smooth lines ============ */
  step("Loss obeys smooth power laws: log-log, each factor is a straight line with its own slope.",
    "fitted exponents: α_N ≈ 0.076 · α_D ≈ 0.095 · α_C ≈ 0.050 — nearly architecture-independent",
    function (g) {
      S("line", { x1: 120, y1: 350, x2: 880, y2: 350, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 120, y1: 350, x2: 120, y2: 120, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 124, 375, "log scale (N, D, C)", { "font-size": 14, fill: C.dim });
      TX(g, 132, 130, "loss (nats)", { "font-size": 14, fill: C.dim });
      var lines = [
        [0.22, C.teal, "L(N)  α_N ≈ 0.076"],
        [0.17, C.blue, "L(D)  α_D ≈ 0.095"],
        [0.24, C.orange, "L(C)  α_C ≈ 0.050"]
      ];
      var els = [], i, j;
      for (i = 0; i < 3; i++) {
        var m = lines[i][0], y0 = 140 + i * 14;
        els.push(S("line", { x1: 140, y1: y0, x2: 860, y2: y0 + m * 720, stroke: lines[i][1], "stroke-width": 2.5 }, g));
        els.push(TX(g, i === 2 ? 450 : 600, i === 2 ? 330 : 136 + i * 24, lines[i][2], { "font-size": 15, "font-weight": 700, fill: lines[i][1] }));
        for (j = 0; j < 7; j++) {
          var x = 170 + j * 100 + i * 15;
          els.push(S("circle", { cx: x, cy: y0 + m * (x - 140) + (j % 2 ? 4 : -4), r: 3.5, fill: lines[i][1], opacity: 0.55 }, g));
        }
      }
      TX(g, 140, 400, "shape of the model barely changes the slope — deep vs wide, optimizer details: same lines", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "orders verified in N" },
        { x: 480, c: C.blue, label: "orders in D" },
        { x: 780, c: C.orange, label: "orders in C" }
      ]);
      return { update: function (t) { ctr.set([fmt(6), fmt(2), fmt(8)]); } };
    });

  /* ============ scene 2 — predict from pilots ============ */
  step("Train tiny pilots, fit the line, then predict the big run before spending a single GPU-day.",
    "least-squares fit on log-log pilot points; the dashed extension is the forecast for the full run",
    function (g) {
      S("line", { x1: 100, y1: 340, x2: 880, y2: 340, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 100, y1: 340, x2: 100, y2: 130, stroke: C.line, "stroke-width": 1.5 }, g);
      var i;
      for (i = 0; i < 6; i++)
        S("circle", { cx: 150 + i * 48, cy: 170 + i * 24, r: 4.5, fill: C.teal }, g);
      S("line", { x1: 140, y1: 165, x2: 410, y2: 305, stroke: C.teal, "stroke-width": 2.5 }, g);
      S("line", { x1: 410, y1: 305, x2: 850, y2: 331, stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "8 6" }, g);
      TX(g, 250, 145, "pilots: small models", { "font-size": 15, fill: C.teal });
      TX(g, 620, 285, "forecast: big run", { "font-size": 15, fill: C.teal });
      S("circle", { cx: 850, cy: 331, r: 7, fill: C.orange }, g);
      TX(g, 600, 375, "L(C_min) = (C_c / C_min)^α_C + L_∞ — one formula, least-squares constants", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "pilot runs" },
        { x: 480, c: C.blue, label: "fit on log-log" },
        { x: 780, c: C.orange, label: "predict first" }
      ]);
      return { update: function (t) { ctr.set([fmt(6), "L2", "before training"]); } };
    });

  /* ============ scene 3 — toy doubling ============ */
  step("Toy doubling: halving loss-ratio with 2× parameters each time compounds into a forecast.",
    "toy: α_N = 0.076, N=1B at 2.5 nats → 2B predicts 2.375 → 4B predicts 2.256 (toy numbers)",
    function (g) {
      var cols = [["1B", "2.500", C.sub], ["2B", "2.375", C.blue], ["4B", "2.256", C.teal]];
      var i;
      for (i = 0; i < 3; i++) {
        var x = 60 + i * 300;
        S("rect", { x: x, y: 150, width: 240, height: 140, rx: 10, fill: "#1a222c", stroke: cols[i][2] }, g);
        TX(g, x + 120, 185, "N = " + cols[i][0], { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: cols[i][2] });
        TX(g, x + 120, 235, cols[i][1], { "font-size": 30, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        TX(g, x + 120, 265, "nats (toy)", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
        if (i < 2) TX(g, x + 270, 222, "→ ×2", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, 60, 330, "each doubling cuts loss by ~5%: 2.5 × 0.95 = 2.375 · 2.5 × 0.95² ≈ 2.256", { "font-size": 16, fill: C.sub });
      TX(g, 60, 365, "data side: 2B overfits at 40B tokens — keep tokens ≫ N^0.74 (ratio rule)", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "α_N (toy)" },
        { x: 480, c: C.blue, label: "per-doubling cut" },
        { x: 780, c: C.orange, label: "4B prediction" }
      ]);
      return { update: function (t) { ctr.set(["0.076", "~5%", "2.256"]); } };
    });

  /* ============ scene 4 — optimal allocation ============ */
  step("At fixed compute, spend the budget on the model: N ∝ C^0.73 dwarfs batch and steps.",
    "B_crit from gradient noise; C_min = C / (1 + B/B_crit) — past B_crit, extra batch buys nothing",
    function (g) {
      var rows = [
        ["N ∝ C^0.73  model", 0.73, C.teal],
        ["B ∝ C^0.24  batch", 0.24, C.blue],
        ["S ∝ C^0.03  steps", 0.03, C.orange]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < 3; i++) {
        TX(g, 60, 178 + i * 74, rows[i][0], { "font-size": 17, "font-weight": 700, fill: rows[i][2] });
        bars.push(S("rect", { x: 340, y: 160 + i * 74, width: 0, height: 26, rx: 5, fill: rows[i][2] }, g));
        labs.push(TX(g, 346, 179 + i * 74, rows[i][1].toFixed(2), { "font-size": 16, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 340, 380, "optimal share of growth per unit of compute C", { "font-size": 15, fill: C.dim });
      S("rect", { x: 610, y: 280, width: 280, height: 56, rx: 8, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 750, 303, "S = C_min / (6·N·B_crit)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, 750, 325, "steps affordable", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "exponent on N" },
        { x: 480, c: C.blue, label: "exponent on B" },
        { x: 780, c: C.orange, label: "exponent on steps" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 3; i++) {
            var w = rows[i][1] * 600 * clamp(e * 4 - i, 0, 1);
            bars[i].setAttribute("width", Math.max(w, 0));
            labs[i].setAttribute("x", 346 + Math.max(w, 0) + 6);
            labs[i].setAttribute("opacity", clamp(e * 4 - i - 0.4, 0, 1));
          }
          ctr.set(["0.73", "0.24", "0.03"]);
        }
      };
    });

  /* ============ scene 5 — the fitted laws ============ */
  step("The fitted laws span 6–8 orders of magnitude; optimal N verified up to 1.5B parameters.",
    "constants: N_c ≈ 8.8e13 · D_c ≈ 5.4e13 tokens · C_c ≈ 3.1e8 PF-days · B* ≈ 2e8 tokens",
    function (g) {
      var rows = [
        ["α_N  parameters", 0.076, C.teal, "six orders in N"],
        ["α_D  data", 0.095, C.blue, "two orders in D"],
        ["α_C  compute", 0.050, C.orange, "eight orders in C"],
        ["N(C) exponent", 0.73, C.purple, "verified to 1.5B"],
        ["B_crit  exponent", 0.21, C.grey, "loss-dependent"]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < 5; i++) {
        TX(g, 40, 156 + i * 52, rows[i][0], { "font-size": 16, fill: C.sub });
        TX(g, 250, 156 + i * 52, rows[i][3], { "font-size": 14, fill: C.dim });
        bars.push(S("rect", { x: 470, y: 140 + i * 52, width: 0, height: 20, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 476, 155 + i * 52, rows[i][1].toFixed(3), { "font-size": 15, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 470, 408, "exponents — fit by least squares on log-log pilot data", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "laws fitted" },
        { x: 480, c: C.blue, label: "widest span" },
        { x: 780, c: C.orange, label: "N verified to" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 5; i++) {
            var w = rows[i][1] * 420 * clamp(e * 6 - i, 0, 1);
            bars[i].setAttribute("width", Math.max(w, 0));
            labs[i].setAttribute("x", 476 + Math.max(w, 0) + 6);
            labs[i].setAttribute("opacity", clamp(e * 6 - i - 0.4, 0, 1));
          }
          ctr.set([fmt(5), "8 orders", "1.5B"]);
        }
      };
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
    TX(svg, 40, 54, "The power laws of language model loss", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Loss falls as smooth power laws in parameters, data and compute \u2014 so the big run can be predicted from small pilots.", { "font-size": 17, fill: C.sub });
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