/* Knowledge distillation — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-knowledge-distillation.js"></script>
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

  /* ============ scene 1 — temperature softens ============ */
  var ZT = [3.0, 1.0, 0.5];
  var PROBS = {
    1: [0.821, 0.111, 0.067],
    2: [0.604, 0.222, 0.173],
    5: [0.439, 0.294, 0.266]
  };
  var PCOL = [C.teal, C.orange, C.blue];

  step("Same teacher logits — only the softmax temperature changes.",
    "softmax(z/T): the larger T, the flatter the distribution — runner-up structure emerges",
    function (g) {
      TX(g, 40, 120, "Teacher logits [3.0, 1.0, 0.5] over 3 classes; one frozen model, three softmaxes.", { "font-size": 16 });
      /* left: raw logits as vertical bars */
      var base = 350, up = 55;
      for (var k = 0; k < 3; k++) {
        var bx = 90 + k * 62, h = ZT[k] * up;
        S("rect", { x: bx, y: base - h, width: 44, height: h, rx: 4, fill: PCOL[k], opacity: 0.85 }, g);
        TX(g, bx + 22, base - h - 8, ZT[k].toFixed(1), { "font-size": 15, "text-anchor": "middle", fill: C.ink });
        TX(g, bx + 22, base + 24, "z" + (k + 1), { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      }
      S("line", { x1: 70, y1: base, x2: 290, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      /* right: three temperature columns of horizontal prob bars */
      var Ts = [1, 2, 5];
      for (var c = 0; c < 3; c++) {
        var cx = 400 + c * 190, T = Ts[c];
        TX(g, cx, 152, "T = " + T, { "font-size": 17, "font-weight": 700, fill: C.ink });
        for (var i = 0; i < 3; i++) {
          var y = 170 + i * 34, w = PROBS[T][i] * 150;
          var bar = S("rect", { x: cx, y: y, width: 0.001, height: 22, rx: 4, fill: PCOL[i] }, g);
          var lw = Math.max(w, 3);
          var lab = TX(g, cx + lw + 8, y + 16, PROBS[T][i].toFixed(3), { "font-size": 14, fill: C.sub, opacity: 0 });
          bars1.push({ bar: bar, lab: lab, w: lw, cx: cx, phase: c / 3 + i * 0.04 });
        }
      }
      var cnt = makeCounters(g, [
        { label: "p₁ at T = 1", c: C.teal, x: 260 },
        { label: "p₁ at T = 2", c: C.teal, x: 500 },
        { label: "p₁ at T = 5", c: C.teal, x: 740 }
      ]);
      cnt.set(["0.821", "0.604", "0.439"]);
      return {
        update: function (t) {
          for (var i = 0; i < bars1.length; i++) {
            var b = bars1[i], lt = clamp((t - b.phase) * 4, 0, 1);
            b.bar.setAttribute("width", (b.w * ease(lt)).toFixed(1));
            b.lab.setAttribute("opacity", lt > 0.6 ? 1 : 0);
          }
        }
      };
    });
  var bars1 = [];

  /* ============ scene 2 — one-hot vs soft targets ============ */
  step("A one-hot label says only 'class 1'; soft targets add ranking and confidence.",
    "the runner-up gap 0.222 vs 0.173 is invisible in one-hot — that is dark knowledge",
    function (g) {
      TX(g, 40, 120, "What each training signal tells the student about one example.", { "font-size": 16 });
      function panel(x0, head, vals, col, note) {
        TX(g, x0, 152, head, { "font-size": 17, "font-weight": 700, fill: col });
        for (var i = 0; i < 3; i++) {
          var y = 172 + i * 40, w = Math.max(vals[i] * 330, vals[i] > 0 ? 6 : 2);
          S("rect", { x: x0, y: y, width: 330, height: 26, rx: 5, fill: "#141b22", stroke: C.line }, g);
          var bar = S("rect", { x: x0, y: y, width: 0.001, height: 26, rx: 5, fill: col }, g);
          TX(g, x0 + 340, y + 18, vals[i].toFixed(3), { "font-size": 14, fill: C.sub });
          TX(g, x0 - 8, y + 18, "c" + (i + 1), { "font-size": 14, "text-anchor": "end", fill: C.dim });
          bars2.push({ bar: bar, w: w, x0: x0, phase: i * 0.12 });
        }
        TX(g, x0, 320, note, { "font-size": 15, fill: C.dim });
      }
      panel(120, "true label (one-hot)", [1, 0, 0], C.red, "1 bit: 'class 1', nothing else");
      panel(560, "teacher soft targets (T = 2)", [0.604, 0.222, 0.173], C.teal, "ranking + confidence, every class");
      var cnt = makeCounters(g, [
        { label: "hard-label entropy", c: C.red, x: 260 },
        { label: "soft-target entropy", c: C.teal, x: 500 },
        { label: "runner-up gap (c2−c3)", c: C.ink, x: 740 }
      ]);
      cnt.set(["0.00", "0.94", "0.05"]);
      return {
        update: function (t) {
          for (var i = 0; i < bars2.length; i++) {
            var b = bars2[i], lt = ease(clamp((t - b.phase) * 2.2, 0, 1));
            b.bar.setAttribute("width", (b.w * lt).toFixed(1));
          }
        }
      };
    });
  var bars2 = [];

  /* ============ scene 3 — the student chases ============ */
  var Q2 = [0.604, 0.222, 0.173];
  var P0 = [0.292, 0.481, 0.227];

  step("One training step: the student slides toward the teacher, and the loss drops.",
    "L = 0.5·L_hard(1.464) + 0.5·4·L_soft — the T² factor keeps soft gradients in range",
    function (g) {
      TX(g, 40, 120, "Student probabilities move toward the teacher's soft targets at T = 2.", { "font-size": 16 });
      var x0 = 110, us = 300;
      /* legend swatches (below the bars, clear of the text lines) */
      S("rect", { x: 110, y: 344, width: 13, height: 13, rx: 3, fill: "none", stroke: C.grey, "stroke-width": 2 }, g);
      TX(g, 129, 355, "teacher q (T = 2)", { "font-size": 15 });
      S("rect", { x: 290, y: 344, width: 13, height: 13, rx: 3, fill: C.teal }, g);
      TX(g, 309, 355, "student p (now)", { "font-size": 15 });
      for (var i = 0; i < 3; i++) {
        var y = 170 + i * 52;
        TX(g, x0 - 12, y + 22, "c" + (i + 1), { "font-size": 15, "text-anchor": "end", fill: C.dim });
        S("rect", { x: x0, y: y, width: Q2[i] * us, height: 34, rx: 6, fill: "none", stroke: C.grey, "stroke-width": 2 }, g);
        bars3.push(S("rect", { x: x0, y: y + 5, width: 1, height: 24, rx: 5, fill: C.teal }, g));
        TX(g, x0 + 330, y + 23, Q2[i].toFixed(3), { "font-size": 14, fill: C.dim });
      }
      var lsoftTx = TX(g, 560, 230, "", { "font-size": 40, "font-weight": 800, fill: C.teal });
      TX(g, 560, 258, "L_soft = −Σ q·ln p", { "font-size": 16, fill: C.sub });
      var lTx = TX(g, 560, 330, "", { "font-size": 40, "font-weight": 800, fill: C.purple });
      TX(g, 560, 358, "total loss, α = 0.5", { "font-size": 16, fill: C.sub });
      var cnt = makeCounters(g, [
        { label: "L_soft falling", c: C.teal, x: 260 },
        { label: "total L falling", c: C.purple, x: 500 },
        { label: "gradient rescale", c: C.ink, x: 740 }
      ]);
      cnt.set(["1.16", "3.06", "T² = 4"]);
      return {
        update: function (t) {
          var e = ease(t), ce = 0;
          for (var i = 0; i < 3; i++) {
            var p = lerp(P0[i], Q2[i], e);
            ce -= Q2[i] * Math.log(Math.max(p, 1e-6));
            bars3[i].setAttribute("width", Math.max(p * us, 2).toFixed(1));
          }
          var total = 0.5 * 1.464 + 0.5 * 4 * ce;
          lsoftTx.textContent = ce.toFixed(3);
          lTx.textContent = total.toFixed(3);
          cnt.set([ce.toFixed(2), total.toFixed(2), "T² = 4"]);
        }
      };
    });
  var bars3 = [];

  /* ============ scene 4 — why multiply by T² ============ */
  step("Soft-loss gradients shrink roughly by 1/T² — the T² factor puts them back.",
    "without the rescale, high-temperature distillation barely moves the student's weights",
    function (g) {
      TX(g, 40, 120, "Soft-gradient magnitude vs temperature.", { "font-size": 16 });
      S("rect", { x: 590, y: 94, width: 13, height: 13, rx: 3, fill: C.grey }, g);
      TX(g, 609, 105, "raw ∝ 1/T²", { "font-size": 15 });
      S("rect", { x: 730, y: 94, width: 13, height: 13, rx: 3, fill: C.teal }, g);
      TX(g, 749, 105, "after × T²", { "font-size": 15 });
      var Ts = [1, 2, 5], base = 350, up = 140;
      for (var c = 0; c < 3; c++) {
        var cx = 200 + c * 280, T = Ts[c], raw = up / (T * T);
        TX(g, cx, 160, "T = " + T, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        S("rect", { x: cx - 52, y: base - raw, width: 44, height: raw, rx: 4, fill: C.grey }, g);
        TX(g, cx - 30, base - raw - 8, (1 / (T * T)).toFixed(2), { "font-size": 15, "text-anchor": "middle", fill: C.sub });
        var tb = S("rect", { x: cx + 8, y: base, width: 44, height: 0.001, rx: 4, fill: C.teal }, g);
        bars4.push({ tb: tb, phase: c / 3.6 });
      }
      S("line", { x1: 90, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var cnt = makeCounters(g, [
        { label: "raw grad at T = 2", c: C.sub, x: 260 },
        { label: "rescale needed", c: C.teal, x: 500 },
        { label: "toy total loss (α=0.5)", c: C.ink, x: 740 }
      ]);
      cnt.set(["0.25", "×4", "3.06"]);
      return {
        update: function (t) {
          for (var i = 0; i < bars4.length; i++) {
            var b = bars4[i], lt = ease(clamp((t - b.phase) * 2.2, 0, 1));
            b.tb.setAttribute("y", (350 - up * lt).toFixed(1));
            b.tb.setAttribute("height", Math.max(up * lt, 0.001).toFixed(1));
          }
        }
      };
    });
  var bars4 = [];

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
    TX(svg, 40, 54, "Distillation: learn from soft answers", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A frozen teacher softens its logits with temperature; the student chases them alongside the labels.", { "font-size": 17, fill: C.sub });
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