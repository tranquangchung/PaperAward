/* assets/anim/responsesampling-acl2025.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/responsesampling-acl2025.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* number-line helper: maps value v in [20,80] to x */
  function mkAxis(g, y, v0, v1, x0, x1) {
    S("path", { d: "M" + x0 + " " + y + " L" + x1 + " " + y, stroke: C.line, "stroke-width": 2 }, g);
    function X(v) { return x0 + (v - v0) / (v1 - v0) * (x1 - x0); }
    for (var t = v0; t <= v1; t += 10) {
      S("path", { d: "M" + X(t) + " " + y + " l0 8", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, X(t), y + 28, String(t), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    }
    return X;
  }
  function tick(g, X, y, v, col, lab, dy) {
    S("path", { d: "M" + X(v) + " " + (y - 14) + " l0 28", stroke: col, "stroke-width": 3 }, g);
    TX(g, X(v), (dy === undefined ? y - 24 : dy), lab, { "font-size": 15, fill: col, "text-anchor": "middle" });
  }

  /* ============ scene 1 — build the controlled concept ============ */
  step("Controlled concept: 100 Gaussian numbers with true mean 45 — plus grades saying higher is better.",
    "the grades are the prescriptive norm; the statistics alone are the descriptive norm",
    function (g) {
      var X = mkAxis(g, 250, 20, 80, 80, 880), r = mulberry32(23), i;
      /* ideal zone: high values */
      S("rect", { x: X(65), y: 190, width: X(80) - X(65), height: 26, rx: 6, fill: C.teal, opacity: 0.18 }, g);
      TX(g, (X(65) + X(80)) / 2, 180, "grades: higher = better → ideal", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      /* gaussian strip */
      var dots = [];
      for (i = 0; i < 100; i++) {
        var v = 45 + (r() + r() + r() - 1.5) * 11;
        v = clamp(v, 21, 79);
        dots.push(S("circle", { cx: X(v), cy: 292 + (i % 3) * 16, r: 4.2, fill: C.blue, opacity: 0.85 }, g));
      }
      TX(g, 80, 210, "100 samples, true mean 45 (descriptive)", { "font-size": 16, fill: C.sub });
      tick(g, X, 250, 45, C.orange, "true mean 45");
      TX(g, 80, 350, "now ask the model for ONE example of this concept…", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "samples in concept" },
        { x: 480, c: C.orange, label: "true mean" },
        { x: 780, c: C.teal, label: "ideal direction" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(e * 101);
          for (var i2 = 0; i2 < dots.length; i2++) dots[i2].setAttribute("opacity", i2 < n ? 0.85 : 0);
          ctr.set([String(n > 100 ? 100 : n), "45", "higher"]);
        }
      };
    });

  /* ============ scene 2 — the sample drifts up ============ */
  step("The single answer lands ABOVE the mean: 46.7 with a positive ideal, but 44.95 with no grades at all.",
    "same statistics — the only difference is which value is framed as ideal (toy numbers from the paper)",
    function (g) {
      var X = mkAxis(g, 260, 20, 80, 80, 880);
      tick(g, X, 260, 45, C.orange, "true mean 45");
      S("path", { d: "M" + X(44.95) + " 246 l0 28", stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, X(44.95), 304, "control 44.95", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      tick(g, X, 260, 46.72, C.red, "sample 46.72", 176);
      /* drift arrow from mean to sample */
      S("path", { d: "M" + X(45) + " 210 C " + X(45.5) + " 190 " + X(46) + " 190 " + X(46.72) + " 210", stroke: C.red, fill: "none", "stroke-width": 2 }, g);
      S("path", { d: "M" + X(46.72) + " 210 l-4 8 l8 0 z", fill: C.red }, g);
      TX(g, X(46.72) + 90, 196, "pulled toward the ideal", { "font-size": 15, fill: C.red });
      TX(g, 80, 350, "control (no grades): the answer matches the mean — p = 0.52", { "font-size": 15, fill: C.teal });
      TX(g, 80, 380, "positive ideal: 46.72, p = 0.03 — the pull is real", { "font-size": 15, fill: C.red });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "sample w/ ideal" },
        { x: 480, c: C.teal, label: "sample, control" },
        { x: 780, c: C.orange, label: "true mean" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.4 ? "46.72" : "—", e > 0.7 ? "44.95" : "—", "45"]);
        }
      };
    });

  /* ============ scene 3 — flip the norm: 36.5 + alpha ============ */
  step("Reverse the grades — now lower is better — and the same setup answers 36.50. The pull follows the framing.",
    "alpha = (A − S) × sign(A − I): positive whenever the sample moves from the average toward the ideal",
    function (g) {
      var X = mkAxis(g, 250, 20, 80, 80, 620);
      S("rect", { x: X(20), y: 190, width: X(35) - X(20), height: 26, rx: 6, fill: C.orange, opacity: 0.18 }, g);
      TX(g, (X(20) + X(35)) / 2, 180, "lower = better", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      tick(g, X, 250, 45, C.orange, "mean 45");
      tick(g, X, 250, 36.5, C.red, "sample 36.50", 304);
      S("path", { d: "M" + X(45) + " 210 C " + X(42) + " 186 " + X(39) + " 186 " + X(36.5) + " 210", stroke: C.red, fill: "none", "stroke-width": 2 }, g);
      /* formula panel */
      S("rect", { x: 660, y: 150, width: 240, height: 150, rx: 8, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 780, 186, "drift alpha", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 780, 222, "α = (A − S)", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 780, 252, "× sign(A − I)", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 780, 284, "α > 0 = toward ideal", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(g, 80, 350, "A ≈ 45 (the model knows the average); S drifts; I is the framed ideal", { "font-size": 15, fill: C.dim });
      TX(g, 80, 380, "negative-ideal case: p < 0.01 — significant in both directions", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "sample w/ neg. ideal" },
        { x: 480, c: C.orange, label: "true mean" },
        { x: 780, c: C.teal, label: "α: toward ideal" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.5 ? "36.50" : "—", "45", e > 0.5 ? "+α" : "—"]);
        }
      };
    });

  /* ============ scene 4 — 500 real concepts: 304 of 444 ============ */
  step("Beyond toys: on 500 real concepts GPT-4 lands on the ideal side 304 of 444 testable ones.",
    "binomial test against chance (p = 0.5): p = 5.06e-15 — far too one-sided to be noise",
    function (g) {
      var cols = 37, sz = 20, i, dots = [], n = 444;
      var x0 = 60, y0 = 150;
      for (i = 0; i < n; i++) {
        var ideal = i < 304;
        dots.push(S("rect", {
          x: x0 + (i % cols) * sz, y: y0 + Math.floor(i / cols) * sz,
          width: sz - 3, height: sz - 3, rx: 4, fill: ideal ? C.teal : "#3d4956"
        }, g));
      }
      legend(g, [{ c: C.teal, label: "ideal side (304)" }, { c: "#3d4956", label: "other side (140)" }], 122);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ideal-side samples" },
        { x: 480, c: C.blue, label: "testable concepts" },
        { x: 780, c: C.orange, label: "fraction" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k = Math.floor(e * (n + 1));
          for (var i2 = 0; i2 < dots.length; i2++) dots[i2].setAttribute("opacity", i2 < k ? 1 : 0.1);
          ctr.set([e > 0.9 ? "304" : "—", e > 0.9 ? "444" : "—", e > 0.9 ? "68%" : "—"]);
        }
      };
    });

  /* ============ scene 5 — the bias grows with scale + RLHF ============ */
  step("The prescriptive pull is not constant: it grows with model scale and instruction tuning.",
    "fraction of samples on the ideal side: Llama-2-7b base 0.539 (ns) → Llama-3-70b-Instruct 0.777",
    function (g) {
      var rows = [
        { m: "Llama-2-7b base", v: 0.539, p: "p = 6.8e-02", c: "#3d4956" },
        { m: "Llama-3-70b-Instruct", v: 0.777, p: "p = 5.4e-35", c: C.teal }
      ];
      var X0 = 120, W = 700, i, bars = [], y = 180;
      /* chance line at 0.5 */
      S("path", { d: "M" + (X0 + 0.5 * W) + " 140 l0 200", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, X0 + 0.5 * W, 130, "chance = 0.5", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y - 8, rows[i].m, { "font-size": 16, fill: C.sub });
        bars.push(S("rect", { x: X0, y: y + 4, width: 0, height: 26, rx: 5, fill: rows[i].c }, g));
        TX(g, X0 + rows[i].v * W + 14, y + 24, rows[i].v.toFixed(3), { "font-size": 18, fill: i === 1 ? C.teal : C.sub, "font-weight": 700 });
        TX(g, X0 + rows[i].v * W + 14, y + 48, rows[i].p, { "font-size": 14, fill: C.dim });
        y += 90;
      }
      TX(g, 60, 380, "base model ≈ chance; large instruct model drifts strongly toward the ideal", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "7b base fraction" },
        { x: 480, c: C.teal, label: "70b instruct" },
        { x: 780, c: C.orange, label: "growth" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++)
            bars[i2].setAttribute("width", rows[i2].v * W * clamp(e * 1.5 - i2 * 0.25, 0, 1));
          ctr.set([e > 0.6 ? "0.539" : "—", e > 0.9 ? "0.777" : "—", e > 0.9 ? "+0.238" : "—"]);
        }
      };
    });

  /* ============ scene 6 — headline: means + p-values ============ */
  step("Headline (Tables 1–2): only the ideal-framed conditions separate from the average.",
    "control 44.95 (p = 0.52) · positive ideal 46.72 (p = 0.03) · negative ideal 36.50 (p < 0.01) · GPT-4 304/444",
    function (g) {
      var rows = [
        { m: "control (no ideal)", v: 44.95, p: "p = 0.52", c: C.teal },
        { m: "positive ideal", v: 46.72, p: "p = 0.03", c: C.red },
        { m: "negative ideal", v: 36.50, p: "p < 0.01", c: C.orange }
      ];
      var X0 = 330, W = 520, v0 = 30, v1 = 50, i, bars = [], y = 150;
      S("path", { d: "M" + X0 + " 132 l0 208", stroke: C.line, "stroke-width": 2 }, g);
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y + 22, rows[i].m, { "font-size": 16, fill: rows[i].c });
        TX(g, 60, y + 44, rows[i].p, { "font-size": 14, fill: C.dim });
        bars.push(S("rect", { x: X0, y: y + 6, width: 0, height: 24, rx: 5, fill: rows[i].c }, g));
        TX(g, X0 + (rows[i].v - v0) / (v1 - v0) * W + 12, y + 24, rows[i].v.toFixed(2), { "font-size": 17, fill: rows[i].c, "font-weight": 700 });
        y += 64;
      }
      S("rect", { x: 60, y: 340, width: 840, height: 56, rx: 8, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 480, 376, "GPT-4 on 500 real concepts: 304 / 444 samples on the ideal side", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "control mean" },
        { x: 480, c: C.red, label: "positive-ideal mean" },
        { x: 780, c: C.orange, label: "negative-ideal mean" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++)
            bars[i2].setAttribute("width", (rows[i2].v - v0) / (v1 - v0) * W * clamp(e * 1.6 - i2 * 0.2, 0, 1));
          ctr.set([e > 0.5 ? "44.95" : "—", e > 0.7 ? "46.72" : "—", e > 0.9 ? "36.50" : "—"]);
        }
      };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "Response Sampling: Descriptive + Prescriptive", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "LLM examples mix what is common with an implicit ideal — a bias that grows with scale", { "font-size": 17, fill: C.sub });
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