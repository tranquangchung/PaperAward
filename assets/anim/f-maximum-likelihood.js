/* Maximum likelihood — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-maximum-likelihood.js"></script>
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

  /* ============ scene 1 — the likelihood curve ============ */
  step("One dataset, every candidate p: the likelihood curve ranks them all.",
    "toy: 7 heads in 10 flips; L(p) = p^7 (1−p)^3",
    function (g) {
      var x0 = 120, x1 = 880, base = 370, hmax = 200, lmax = 0.002224;
      function L(p) { return Math.pow(p, 7) * Math.pow(1 - p, 3); }
      function px(p) { return x0 + p * (x1 - x0); }
      function py(v) { return base - (v / lmax) * hmax; }
      var d = "", p;
      for (p = 0.02; p <= 0.98; p += 0.02) d += (d ? " L" : "M") + px(p).toFixed(1) + " " + py(L(p)).toFixed(1);
      var curve = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      S("line", { x1: x0 - 20, y1: base, x2: x1 + 20, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      [0.2, 0.5, 0.7, 0.9].forEach(function (t) {
        TX(g, px(t), base + 26, t.toFixed(1), { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      });
      TX(g, 40, 112, "Same data, different guesses: p = 0.7 makes the observed flips least surprising", { "font-size": 16, fill: C.dim });
      var marks = [[0.5, C.red, "L = 0.000977"], [0.7, C.teal, "L = 0.002224 (peak)"], [0.8, C.orange, "L = 0.001678"]];
      var dots = [], labs = [];
      marks.forEach(function (m, i) {
        dots.push(S("circle", { cx: px(m[0]), cy: py(L(m[0])), r: 7, fill: m[1], opacity: 0 }, g));
        var anchor = i === 0 ? "start" : (i === 2 ? "end" : "middle");
        var dx = i === 0 ? 14 : (i === 2 ? -14 : 0);
        labs.push(TX(g, px(m[0]) + dx, py(L(m[0])) - 18, m[2], { "font-size": 16, "font-weight": 700, fill: m[1], "text-anchor": anchor, opacity: 0 }));
      });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "L(0.5)" },
        { x: 480, c: C.teal, label: "L(0.7) = peak" },
        { x: 780, c: C.orange, label: "MLE p-hat" }
      ]);
      var len = 0;
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var on = clamp(e * 3 - i * 0.6, 0, 1);
            dots[i].setAttribute("opacity", on);
            labs[i].setAttribute("opacity", on);
          }
          ctr.set([e > 0.4 ? "0.000977" : "…", e > 0.9 ? "0.002224" : "…", e > 0.9 ? "0.7" : "…"]);
        }
      };
    });

  /* ============ scene 2 — logs turn products into sums ============ */
  step("Log-likelihood: every flip adds its own term — sums beat products.",
    "toy: p = 0.5 vs p = 0.7; heads contribute ln p, tails ln(1−p)",
    function (g) {
      var zero = 160, sc = 26, i;
      var groups = [
        { x: 250, p: 0.5, hh: 7 * Math.log(0.5), tt: 3 * Math.log(0.5), tot: "−6.93" },
        { x: 600, p: 0.7, hh: 7 * Math.log(0.7), tt: 3 * Math.log(0.3), tot: "−6.11" }
      ];
      TX(g, 40, 112, "ℓ(p) = 7·ln p + 3·ln(1−p): heads and tails blocks add up to one score", { "font-size": 16, fill: C.dim });
      S("line", { x1: 120, y1: zero, x2: 880, y2: zero, stroke: C.line, "stroke-width": 1 }, g);
      var bars = [], sumTx = [], barLabs = [];
      groups.forEach(function (gr) {
        TX(g, gr.x, zero - 18, "p = " + gr.p.toFixed(1), { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var hb = S("rect", { x: gr.x - 70, y: zero, width: 60, height: 0, rx: 4, fill: C.red }, g);
        var tb = S("rect", { x: gr.x + 10, y: zero, width: 60, height: 0, rx: 4, fill: C.blue }, g);
        bars.push(hb, tb);
        barLabs.push(
          TX(g, gr.x - 40, zero + Math.abs(gr.hh) * sc / 2 + 5, "heads", { "font-size": 14, "font-weight": 700, fill: C.bg, "text-anchor": "middle", opacity: 0 }),
          TX(g, gr.x + 40, zero + Math.abs(gr.tt) * sc / 2 + 5, "tails", { "font-size": 14, "font-weight": 700, fill: C.bg, "text-anchor": "middle", opacity: 0 })
        );
        sumTx.push(TX(g, gr.x, zero + Math.max(Math.abs(gr.hh), Math.abs(gr.tt)) * sc + 34,
          "ℓ = " + gr.tot, { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "ℓ(0.5)" },
        { x: 480, c: C.teal, label: "ℓ(0.7)" },
        { x: 780, c: C.orange, label: "gain" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 4; i2++) {
            var on = clamp(e * 3 - Math.floor(i2 / 2) * 0.8, 0, 1);
            var gr = groups[Math.floor(i2 / 2)];
            var hgt = Math.abs(i2 % 2 ? gr.tt : gr.hh) * sc * on;
            bars[i2].setAttribute("height", hgt);
            barLabs[i2].setAttribute("opacity", on > 0.9 ? 1 : 0);
          }
          for (i2 = 0; i2 < 2; i2++) sumTx[i2].setAttribute("opacity", clamp(e * 3 - 1.6 - i2 * 0.4, 0, 1));
          ctr.set([e > 0.5 ? "−6.93" : "…", e > 0.9 ? "−6.11" : "…", e > 0.9 ? "+0.82" : "…"]);
        }
      };
    });

  /* ============ scene 3 — the Gaussian parabola ============ */
  step("For a Gaussian, the whole likelihood curve is a parabola in the mean.",
    "toy: data [1, 2, 3, 4], σ = 1; log-likelihood = −SSE/2",
    function (g) {
      var xs = [1, 2, 3, 4], m0 = 1, m1 = 4, x0 = 140, x1 = 860, base = 370;
      function ll(m) { var s = 0, i; for (i = 0; i < 4; i++) s += (xs[i] - m) * (xs[i] - m); return -s / 2; }
      function px(m) { return x0 + (m - m0) / (m1 - m0) * (x1 - x0); }
      function py(v) { return base - (v + 7) * 40; }
      var d = "", m;
      for (m = m0; m <= m1 + 1e-9; m += 0.05) d += (d ? " L" : "M") + px(m).toFixed(1) + " " + py(ll(m)).toFixed(1);
      S("path", { d: d, fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
      S("line", { x1: x0 - 20, y1: base, x2: x1 + 20, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      [1, 2, 2.5, 3, 4].forEach(function (t) {
        TX(g, px(t), base + 26, String(t), { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      });
      TX(g, 40, 112, "Mean 2.5 scores −2.5; means 2.0 or 3.0 score −3.0 — the peak IS the sample mean", { "font-size": 16, fill: C.dim });
      var marks = [[2, C.red, "−3.0"], [2.5, C.teal, "−2.5 (peak)"], [3, C.red, "−3.0"]];
      var dots = [], labs = [];
      marks.forEach(function (mk, i) {
        dots.push(S("circle", { cx: px(mk[0]), cy: py(ll(mk[0])), r: 7, fill: mk[1], opacity: 0 }, g));
        labs.push(TX(g, px(mk[0]), py(ll(mk[0])) - 16, mk[2], { "font-size": 16, "font-weight": 700, fill: mk[1], "text-anchor": "middle", opacity: 0 }));
      });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best mean" },
        { x: 480, c: C.blue, label: "its log-lik" },
        { x: 780, c: C.orange, label: "SSE there" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var on = clamp(e * 3 - i * 0.6, 0, 1);
            dots[i].setAttribute("opacity", on);
            labs[i].setAttribute("opacity", on);
          }
          ctr.set([e > 0.9 ? "2.5" : "…", e > 0.9 ? "−2.5" : "…", e > 0.9 ? "5" : "…"]);
        }
      };
    });

  /* ============ scene 4 — where you already met it ============ */
  step("You have been doing maximum likelihood all along — under other names.",
    "cross-entropy = −log-likelihood of softmax   ·   squared error = −log-likelihood of a Gaussian",
    function (g) {
      function card(x, y, w, h, head, body, color) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 14, fill: "#1a222c", stroke: color, "stroke-width": 2 }, g);
        TX(g, x + 24, y + 42, head, { "font-size": 20, "font-weight": 800, fill: color });
        var lines = body.split("\n"), i;
        for (i = 0; i < lines.length; i++)
          TX(g, x + 24, y + 78 + i * 30, lines[i], { "font-size": 17, fill: C.sub });
      }
      card(90, 150, 380, 180, "Classification", "loss = −log p(correct class)\n\n= negative log-likelihood\nof a softmax model", C.teal);
      card(500, 150, 380, 180, "Regression", "loss = (y − ŷ)²\n\n= negative log-likelihood\nof a Gaussian, up to a constant", C.blue);
      S("path", { d: "M470 240 L500 240", stroke: C.line, "stroke-width": 3, fill: "none" }, g);
      TX(g, 485, 400, "one principle behind both: make the observed data as probable as possible", { "font-size": 17, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "classification loss" },
        { x: 480, c: C.blue, label: "regression loss" },
        { x: 780, c: C.orange, label: "same job" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set(["−log p", "SSE", "MLE"]);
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
    TX(svg, 40, 54, "Maximum likelihood: fit what explains the data", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Rank every parameter by how plausible your data is — keep the top one.", { "font-size": 17, fill: C.sub });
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