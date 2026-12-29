/* Max-softmax OOD baseline (ICLR 2017) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
/* ---------- local helpers for this paper ---------- */
  function noiseBox(g, x, y, s, n, seed) {
    S("rect", { x: x, y: y, width: s, height: s, fill: "#141a21", stroke: C.line }, g);
    var rnd = mulberry32(seed), cell = s / n, i;
    for (i = 0; i < n * n; i++) {
      var v = Math.floor(rnd() * 120 + 30);
      S("rect", { x: x + (i % n) * cell, y: y + Math.floor(i / n) * cell,
        width: cell + 0.5, height: cell + 0.5,
        fill: "rgb(" + v + "," + v + "," + v + ")" }, g);
    }
  }
  function vbars(g, x0, base, vals, w, gap, maxh, color, hl) {
    for (var i = 0; i < vals.length; i++) {
      var h = Math.max(2, vals[i] * maxh);
      S("rect", { x: x0 + i * (w + gap), y: base - h, width: w, height: h, fill: color,
        opacity: (hl === undefined || i === hl) ? 1 : 0.4 }, g);
    }
  }

  /* ============ scene 1 — softmax confidence misleads ============ */
  step("Softmax confidence alone misleads: pure noise still gets 91%.",
    "Hendrycks & Gimpel, ICLR 2017 · intro: MNIST gives 91% confidence to Gaussian noise",
    function (g) {
      TX(g, 40, 128, "Two MNIST inputs, one trained classifier", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      /* row 1: pure noise */
      noiseBox(g, 60, 148, 96, 12, 11);
      TX(g, 60, 266, "Gaussian noise", { "font-size": 14 });
      var v1 = [0.02, 0.91, 0.02, 0.015, 0.01, 0.008, 0.007, 0.006, 0.005, 0.004];
      TX(g, 210, 140, "softmax over 10 classes", { "font-size": 13, fill: C.dim });
      vbars(g, 210, 244, v1, 20, 8, 100, C.orange, 1);
      TX(g, 480, 190, "max = 91%", { "font-size": 26, "font-weight": 800, fill: C.orange });
      TX(g, 480, 218, "and there is no digit in it", { "font-size": 14 });
      /* row 2: a real digit */
      S("rect", { x: 60, y: 284, width: 96, height: 96, fill: "#141a21", stroke: C.line }, g);
      TX(g, 108, 352, "7", { "font-size": 60, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var v2 = [0.01, 0.02, 0.015, 0.95, 0.005, 0.0, 0.0, 0.0, 0.0, 0.0];
      TX(g, 210, 276, "softmax over 10 classes", { "font-size": 13, fill: C.dim });
      vbars(g, 210, 380, v2, 20, 8, 90, C.teal, 3);
      TX(g, 480, 326, "max = 95%", { "font-size": 26, "font-weight": 800, fill: C.teal });
      TX(g, 480, 354, "correct, in-distribution", { "font-size": 14 });
      makeCounters(g, [
        { x: 240, c: C.orange, label: "confidence on pure noise" },
        { x: 660, c: C.teal, label: "confidence on a correct digit" }
      ]).set(["91%", "95%"]);
    });

  /* ============ scene 2 — the baseline: one number ============ */
  step("The baseline keeps one number: the largest softmax probability.",
    "s(x) = max_k p_k · no retraining, no new heads — the deployed model's own output",
    function (g) {
      TX(g, 40, 128, "Score every input with its biggest class probability", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      /* correct group */
      TX(g, 60, 162, "Correctly classified", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      var vc = [0.95, 0.02, 0.02, 0.01];
      vbars(g, 60, 300, vc, 44, 16, 120, C.teal, 0);
      var i;
      for (i = 0; i < 4; i++) {
        TX(g, 60 + i * 60 + 22, 300 - Math.max(2, vc[i] * 120) - 7, vc[i].toFixed(2),
          { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, 60 + i * 60 + 22, 320, "c" + (i + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 60, 352, "s(x) = max = 0.95", { "font-size": 17, fill: C.teal, "font-weight": 700 });
      /* wrong group */
      TX(g, 520, 162, "Misclassified", { "font-size": 15, fill: C.red, "font-weight": 700 });
      var vw = [0.44, 0.31, 0.19, 0.06];
      vbars(g, 520, 300, vw, 44, 16, 120, C.red, 0);
      for (i = 0; i < 4; i++) {
        TX(g, 520 + i * 60 + 22, 300 - Math.max(2, vw[i] * 120) - 7, vw[i].toFixed(2),
          { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, 520 + i * 60 + 22, 320, "c" + (i + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 520 + 2 * 60 + 22, 340, "true label", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      TX(g, 520, 368, "s(x) = max = 0.44", { "font-size": 17, fill: C.red, "font-weight": 700 });
      TX(g, 40, 398, "Same softmax in both rows — only the size of the maximum differs.", { "font-size": 15 });
      makeCounters(g, [
        { x: 300, c: C.teal, label: "score when correct" },
        { x: 640, c: C.red, label: "score when wrong" }
      ]).set(["0.95", "0.44"]);
    });

  /* ============ scene 3 — error detection = ranking ============ */
  step("Sort by score: correct examples rank above wrong ones.",
    "Table 1 · MNIST · AUROC = P(S > E) · wrong examples average 86% yet still rank lower",
    function (g) {
      TX(g, 40, 128, "Score distributions separate even when wrong ones stay high", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      legend(g, [{ c: C.teal, label: "correct (98.31% of test)" }, { c: C.red, label: "wrong (1.69%)" }], 158);
      var ax0 = 80, ax1 = 780, base = 330, i;
      S("line", { x1: ax0, y1: base, x2: ax1, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var ticks = [0, 0.25, 0.5, 0.75, 1.0];
      for (i = 0; i < ticks.length; i++) {
        var tx = ax0 + ticks[i] * (ax1 - ax0);
        S("line", { x1: tx, y1: base, x2: tx, y2: base + 6, stroke: C.line }, g);
        TX(g, tx, base + 24, ticks[i].toFixed(2), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      function bump(mu, sig, amp, color) {
        for (i = 0; i <= 70; i++) {
          var u = i / 70;
          var h = amp * Math.exp(-((u - mu) * (u - mu)) / (2 * sig * sig));
          if (h < 1.5) continue;
          S("rect", { x: ax0 + u * (ax1 - ax0) - 3, y: base - h, width: 6, height: h, fill: color, opacity: 0.85 }, g);
        }
      }
      bump(0.93, 0.05, 150, C.teal);
      bump(0.86, 0.08, 105, C.red);
      TX(g, 560, 170, "correct mass", { "font-size": 13, fill: C.teal });
      TX(g, 500, 240, "wrong mass", { "font-size": 13, fill: C.red });
      TX(g, 80, 384, "Wrong examples average 86% confidence — high, but below the correct mass.", { "font-size": 15 });
      makeCounters(g, [
        { x: 160, c: C.teal, label: "AUROC (base 50)" },
        { x: 450, c: C.red, label: "mean prob, wrong examples" },
        { x: 740, c: C.blue, label: "MNIST test error" }
      ]).set(["97", "86%", "1.69%"]);
    });

  /* ============ scene 4 — OOD across three fields ============ */
  step("Foreign data, noise and noised speech all score lower.",
    "Tables 2, 4, 9 · OOD supplies invented per field · every AUROC beats base (Wilcoxon)",
    function (g) {
      TX(g, 40, 128, "Out-of-distribution AUROC of max softmax", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var rows = [
        ["MNIST / uniform noise", 99, C.blue],
        ["CIFAR-10 / Gaussian", 97, C.blue],
        ["MNIST / Omniglot", 96, C.blue],
        ["IMDB / foreign reviews", 94, C.orange],
        ["TIMIT + airport noise", 99, C.teal],
        ["TIMIT / Chinese speech", 85, C.teal]
      ];
      var i;
      for (i = 0; i < rows.length; i++) {
        var y = 164 + i * 36;
        TX(g, 250, y + 14, rows[i][0], { "font-size": 14, "text-anchor": "end" });
        S("rect", { x: 265, y: y, width: rows[i][1] * 3.4, height: 18, rx: 3, fill: rows[i][2] }, g);
        TX(g, 265 + rows[i][1] * 3.4 + 10, y + 14, String(rows[i][1]), { "font-size": 14, fill: C.ink, "font-weight": 700 });
      }
      TX(g, 680, 164, "Speech needs one fix:", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var notes = ["CTC spends most frames", "on the blank symbol —", "drop the blank logit", "before max, else every", "frame looks normal."];
      for (i = 0; i < notes.length; i++) {
        TX(g, 680, 190 + i * 21, notes[i], { "font-size": 13 });
      }
      legend(g, [{ c: C.blue, label: "vision" }, { c: C.orange, label: "NLP" }, { c: C.teal, label: "speech" }], 398);
      makeCounters(g, [
        { x: 190, c: C.blue, label: "vision: MNIST vs noise" },
        { x: 470, c: C.orange, label: "text: IMDB vs reviews" },
        { x: 730, c: C.teal, label: "speech: TIMIT vs airport" }
      ]).set(["99", "94", "99"]);
    });

  /* ============ scene 5 — abnormality module ============ */
  step("Never sees test distortions, yet flags them: AUROC 97 vs 80.",
    "Tables 10-11 · blue trunk frozen · red layers trained on clean vs corrupted inputs",
    function (g) {
      TX(g, 40, 128, "Abnormality module: reconstruction mismatch as a score", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      /* diagram */
      TX(g, 56, 216, "x", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 74, y1: 210, x2: 96, y2: 210, stroke: C.dim, "stroke-width": 2 }, g);
      S("rect", { x: 100, y: 180, width: 220, height: 60, rx: 8, fill: "#16202b", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 210, 206, "trunk + aux decoder", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 210, 226, "trained on clean data, frozen", { "font-size": 11, fill: C.blue, "text-anchor": "middle" });
      S("line", { x1: 320, y1: 210, x2: 352, y2: 210, stroke: C.dim, "stroke-width": 2 }, g);
      S("rect", { x: 356, y: 180, width: 210, height: 60, rx: 8, fill: "#241a20", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 461, 206, "abnormality module", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 461, 226, "GELU layers, then sigmoid", { "font-size": 11, fill: C.red, "text-anchor": "middle" });
      S("line", { x1: 566, y1: 210, x2: 598, y2: 210, stroke: C.dim, "stroke-width": 2 }, g);
      S("rect", { x: 602, y: 180, width: 180, height: 60, rx: 8, fill: "#141a21", stroke: C.line }, g);
      TX(g, 692, 206, "normality score", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 692, 226, "low = abnormal", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      /* training supplies */
      TX(g, 100, 286, "clean examples", { "font-size": 13, fill: C.teal });
      var i;
      for (i = 0; i < 8; i++) S("circle", { cx: 110 + i * 26, cy: 300, r: 6, fill: C.teal, opacity: 0.8 }, g);
      TX(g, 320, 286, "corrupted (blur, rotation, noise)", { "font-size": 13, fill: C.red });
      for (i = 0; i < 8; i++) S("circle", { cx: 330 + i * 26, cy: 300, r: 6, fill: C.red, opacity: 0.8 }, g);
      TX(g, 560, 305, "red layers never see", { "font-size": 12, fill: C.dim });
      TX(g, 560, 322, "the test-time noise", { "font-size": 12, fill: C.dim });
      TX(g, 100, 366, "Distorted TIMIT: frozen-net error barely moves (29.69% vs 30.43%),", { "font-size": 14 });
      TX(g, 100, 388, "so softmax carries no signal — but reconstruction mismatch still flags it.", { "font-size": 14 });
      makeCounters(g, [
        { x: 180, c: C.red, label: "AbMod AUROC, TIMIT" },
        { x: 460, c: C.sub, label: "softmax AUROC, TIMIT" },
        { x: 730, c: C.teal, label: "AbMod AUROC, MNIST" }
      ]).set(["97", "80", "100"]);
    });

  /* ============ scene 6 — headline ============ */
  step("Max softmax separates wrong and novel inputs — in three fields.",
    "Hendrycks & Gimpel, ICLR 2017 · arXiv 1610.02136 · github.com/hendrycks/error-detection",
    function (g) {
      TX(g, 40, 128, "Headline results", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var stats = [
        { x: 170, v: "97%", c: C.teal, l1: "AUROC, MNIST error detection", l2: "(Table 1)" },
        { x: 450, v: "99%", c: C.blue, l1: "AUROC, MNIST vs uniform noise", l2: "(Table 2)" },
        { x: 730, v: "100%", c: C.orange, l1: "AbMod AUROC, all MNIST OOD sets", l2: "(Table 11 average)" }
      ];
      var i;
      for (i = 0; i < stats.length; i++) {
        TX(g, stats[i].x, 226, stats[i].v, { "font-size": 46, "font-weight": 800, fill: stats[i].c, "text-anchor": "middle" });
        TX(g, stats[i].x, 258, stats[i].l1, { "font-size": 13, "text-anchor": "middle" });
        TX(g, stats[i].x, 278, stats[i].l2, { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      }
      S("rect", { x: 90, y: 306, width: 720, height: 58, rx: 8, fill: "#141a21", stroke: C.line }, g);
      TX(g, 450, 330, "Wrong and novel inputs score lower — sort by the score, threshold, flag.", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 450, 352, "one number, no retraining, works across vision, NLP and speech", { "font-size": 13, "text-anchor": "middle" });
      makeCounters(g, [
        { x: 200, c: C.sub, label: "fields tested" },
        { x: 450, c: C.sub, label: "tasks in the suite" },
        { x: 700, c: C.sub, label: "numbers in the score" }
      ]).set(["3", "20+", "1"]);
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
    TX(svg, 40, 54, "Knowing What the Net Does Not Know", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dan Hendrycks & Kevin Gimpel · ICLR 2017 · the max-softmax baseline for error and OOD detection",
      { "font-size": 16, fill: C.sub });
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