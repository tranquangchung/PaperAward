/* End-to-End Attention ASR (ICASSP 2016) — animated explainer.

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
  /* ---------- scene 1: the whole pipeline ---------- */
  step("Frames -> pooled BiRNN -> attention decoder -> characters, one net", "Bahdanau et al., ICASSP 2016 · arXiv 1508.04395", function (g) {
    var i, n = 10;
    for (i = 0; i < n; i++) S("rect", { x: 50 + i * 26, y: 140, width: 18, height: 44, fill: C.line }, g);
    TX(g, 50, 122, "10 ms audio frames", { "font-size": 14, fill: C.dim });
    S("rect", { x: 330, y: 118, width: 210, height: 72, rx: 8, fill: "#12202b", stroke: C.teal }, g);
    TX(g, 346, 148, "BiRNN GRU x4", { "font-size": 17, fill: C.ink });
    TX(g, 346, 172, "pooled, length /4", { "font-size": 14, fill: C.sub });
    var st = [];
    for (i = 0; i < 6; i++) st.push(S("circle", { cx: 356 + i * 34, cy: 250, r: 10, fill: C.teal }, g));
    S("rect", { x: 570, y: 218, width: 190, height: 72, rx: 8, fill: "#12202b", stroke: C.blue }, g);
    TX(g, 586, 248, "attention", { "font-size": 17, fill: C.ink });
    TX(g, 586, 272, "decoder (ARSG)", { "font-size": 14, fill: C.sub });
    var ch = TX(g, 790, 258, "c a t <eos>", { "font-size": 18, fill: C.ink });
    S("rect", { x: 570, y: 322, width: 190, height: 52, rx: 8, fill: "#12202b", stroke: C.orange }, g);
    TX(g, 586, 353, "beam + char LM", { "font-size": 15, fill: C.sub });
    S("line", { x1: 312, y1: 154, x2: 326, y2: 154, stroke: C.dim, "stroke-width": 2 }, g);
    S("line", { x1: 544, y1: 250, x2: 566, y2: 250, stroke: C.dim, "stroke-width": 2 }, g);
    S("line", { x1: 764, y1: 250, x2: 782, y2: 250, stroke: C.dim, "stroke-width": 2 }, g);
    S("line", { x1: 665, y1: 294, x2: 665, y2: 318, stroke: C.dim, "stroke-width": 2 }, g);
    var cnt = makeCounters(g, [
      { x: 150, c: C.blue, label: "dims per frame" },
      { x: 450, c: C.teal, label: "encoder length" },
      { x: 750, c: C.orange, label: "char labels" }
    ]);
    cnt.set(["123", "/4", "32"]);
    return { update: function (t) {
      for (i = 0; i < st.length; i++) st[i].setAttribute("opacity", clamp(t * 3 - i * 0.35, 0, 1));
      ch.setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1));
    } };
  });

  /* ---------- scene 2: pooling over time ---------- */
  step("Top two layers read every 2nd state: 12 frames become 3 states", "pooling over time · Fig. 2 of the paper", function (g) {
    var i, rows = [[], [], [], []], ys = [138, 202, 262, 322];
    TX(g, 36, 146, "x", { "font-size": 16, fill: C.dim });
    TX(g, 30, 210, "L1", { "font-size": 16, fill: C.dim });
    TX(g, 30, 270, "L2", { "font-size": 16, fill: C.dim });
    TX(g, 30, 330, "L3", { "font-size": 16, fill: C.dim });
    for (i = 0; i < 12; i++) {
      rows[0].push(S("rect", { x: 80 + i * 30, y: ys[0], width: 16, height: 16, fill: C.line }, g));
      rows[1].push(S("circle", { cx: 88 + i * 30, cy: ys[1], r: 9, fill: C.line }, g));
    }
    for (i = 0; i < 6; i++) {
      rows[2].push(S("circle", { cx: 88 + i * 60, cy: ys[2], r: 9, fill: C.blue }, g));
      S("line", { x1: 88 + i * 60, y1: ys[1] + 10, x2: 88 + i * 60, y2: ys[2] - 10, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: 88 + i * 60 + 30, y1: ys[1] + 10, x2: 88 + i * 60, y2: ys[2] - 10, stroke: "#3a4653", "stroke-width": 1, "stroke-dasharray": "3 3" }, g);
    }
    for (i = 0; i < 3; i++) {
      rows[3].push(S("circle", { cx: 88 + i * 120, cy: ys[3], r: 9, fill: C.teal }, g));
      S("line", { x1: 88 + i * 120, y1: ys[2] + 10, x2: 88 + i * 120, y2: ys[3] - 10, stroke: C.dim, "stroke-width": 1.5 }, g);
    }
    TX(g, 560, 200, "solid: state used,", { "font-size": 15, fill: C.sub });
    TX(g, 560, 222, "dashed: skipped", { "font-size": 15, fill: C.dim });
    TX(g, 560, 262, "length /4 before", { "font-size": 18, fill: C.teal });
    TX(g, 560, 288, "attention sees it", { "font-size": 18, fill: C.teal });
    var cnt = makeCounters(g, [
      { x: 200, c: C.blue, label: "BiGRU layers" },
      { x: 450, c: C.teal, label: "length reduction" },
      { x: 700, c: C.orange, label: "GRU units per dir" }
    ]);
    cnt.set(["4", "/4", "250"]);
    return { update: function (t) {
      for (var r = 0; r < 4; r++)
        for (var k = 0; k < rows[r].length; k++)
          rows[r][k].setAttribute("opacity", clamp(t * 4 - r - k * 0.05, 0, 1));
    } };
  });

  /* ---------- scene 3: one attention step with a window ---------- */
  step("Characters score frames inside a ±100-window band around the median", "location-aware attention · F = Q * alpha(t-1)", function (g) {
    TX(g, 60, 122, "e(t,l) = w^T tanh( W s(t-1) + V h(l) + U f(l) + b )", { "font-size": 15, fill: C.sub });
    TX(g, 60, 148, "alpha(t,l) = softmax over window   ->   c(t) = sum_l alpha(t,l) h(l)", { "font-size": 15, fill: C.sub });
    TX(g, 700, 130, "y(t) = 'a'", { "font-size": 20, fill: C.ink });
    var w = [0.04, 0.06, 0.10, 0.18, 0.32, 0.50, 0.28, 0.14, 0.08, 0.05, 0.04, 0.03, 0.03, 0.02, 0.02, 0.02, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0, 0];
    var base = 330, i, bars = [];
    var win = S("rect", { x: 60 + 1 * 33 - 16, y: base - 140, width: 8 * 33 + 32, height: 140, fill: C.teal, opacity: 0 }, g);
    for (i = 0; i < w.length; i++) {
      var inw = i >= 1 && i <= 9;
      bars.push(S("rect", { x: 60 + i * 33, y: base - 2, width: 22, height: 2, fill: inw ? C.teal : "#3a4653" }, g));
    }
    S("line", { x1: 60 + 5 * 33 + 11, y1: base - 150, x2: 60 + 5 * 33 + 11, y2: base + 6, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "4 4" }, g);
    TX(g, 60 + 5 * 33 - 6, base - 158, "m(t-1)", { "font-size": 14, fill: C.orange });
    S("line", { x1: 60, y1: base, x2: 60 + 23 * 33 + 22, y2: base, stroke: C.line, "stroke-width": 2 }, g);
    for (i = 0; i < 24; i += 6) TX(g, 60 + i * 33, base + 24, String(i + 1), { "font-size": 13, fill: C.dim });
    TX(g, 710, base + 24, "frames", { "font-size": 13, fill: C.dim });
    var cnt = makeCounters(g, [
      { x: 200, c: C.orange, label: "conv width" },
      { x: 450, c: C.teal, label: "window half-width" },
      { x: 700, c: C.blue, label: "window span" }
    ]);
    cnt.set(["200", "±100", "8 s"]);
    return { update: function (t) {
      for (i = 0; i < bars.length; i++) {
        var h = Math.max(2, w[i] * 260 * ease(clamp(t * 2 - i * 0.02, 0, 1)));
        bars[i].setAttribute("y", base - h);
        bars[i].setAttribute("height", h);
      }
      win.setAttribute("opacity", 0.10 * clamp(t * 2 - 0.6, 0, 1));
    } };
  });

  /* ---------- scene 4: quadratic to linear ---------- */
  step("Training windowing: quadratic cost becomes linear, warm-started", "epoch 1 coarse windows, then median windows", function (g) {
    var i, pts = [], pts2 = [];
    for (i = 0; i <= 20; i++) {
      var u = i / 20;
      pts.push((80 + u * 220) + "," + (320 - u * u * 170));
      pts2.push((480 + u * 220) + "," + (320 - u * 140));
    }
    S("line", { x1: 80, y1: 320, x2: 310, y2: 320, stroke: C.line, "stroke-width": 2 }, g);
    S("line", { x1: 80, y1: 320, x2: 80, y2: 140, stroke: C.line, "stroke-width": 2 }, g);
    S("line", { x1: 480, y1: 320, x2: 710, y2: 320, stroke: C.line, "stroke-width": 2 }, g);
    S("line", { x1: 480, y1: 320, x2: 480, y2: 140, stroke: C.line, "stroke-width": 2 }, g);
    var cr = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.red, "stroke-width": 3 }, g);
    var ct = S("polyline", { points: pts2.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    TX(g, 92, 132, "full attention O(L·T)", { "font-size": 14, fill: C.red });
    TX(g, 492, 132, "windowed O(L+T)", { "font-size": 14, fill: C.teal });
    TX(g, 80, 344, "utterance length ->", { "font-size": 13, fill: C.dim });
    TX(g, 480, 344, "utterance length ->", { "font-size": 13, fill: C.dim });
    S("polygon", { points: "120,398 760,364 760,398", fill: C.orange, opacity: 0.22 }, g);
    TX(g, 120, 356, "epoch 1: coarse rate windows R(t) expand with t", { "font-size": 14, fill: C.orange });
    var dot = S("circle", { cx: 80, cy: 320, r: 5, fill: C.red }, g);
    var cnt = makeCounters(g, [
      { x: 200, c: C.red, label: "full-attention cost" },
      { x: 450, c: C.teal, label: "windowed cost" },
      { x: 700, c: C.orange, label: "window half-width" }
    ]);
    cnt.set(["L·T", "L+T", "100"]);
    return { update: function (t) {
      cr.setAttribute("opacity", clamp(t * 3, 0, 1));
      ct.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
      var u = ease(clamp(t * 1.4 - 0.3, 0, 1));
      dot.setAttribute("cx", 80 + u * 220);
      dot.setAttribute("cy", 320 - u * u * 170);
    } };
  });

  /* ---------- scene 5: WFST language model + decoding ---------- */
  step("Word n-grams become char LM by FST composition; beam search decodes", "T = min det(L o G) · cost L = -log pED - 0.5 log pLM - g T", function (g) {
    S("rect", { x: 60, y: 130, width: 200, height: 64, rx: 8, fill: "#12202b", stroke: C.blue }, g);
    TX(g, 76, 158, "word trigram FST G", { "font-size": 15, fill: C.ink });
    TX(g, 76, 180, "shipped with WSJ", { "font-size": 13, fill: C.dim });
    TX(g, 282, 172, "o", { "font-size": 28, fill: C.ink });
    S("rect", { x: 320, y: 130, width: 200, height: 64, rx: 8, fill: "#12202b", stroke: C.blue }, g);
    TX(g, 336, 158, "lexicon FST L", { "font-size": 15, fill: C.ink });
    TX(g, 336, 180, "spells out letters", { "font-size": 13, fill: C.dim });
    S("line", { x1: 524, y1: 162, x2: 556, y2: 162, stroke: C.dim, "stroke-width": 2 }, g);
    S("rect", { x: 560, y: 130, width: 280, height: 64, rx: 8, fill: "#12202b", stroke: C.teal }, g);
    TX(g, 576, 158, "T = min det(L o G)", { "font-size": 15, fill: C.ink });
    TX(g, 576, 180, "character-level LM", { "font-size": 13, fill: C.dim });
    TX(g, 60, 246, "L = -log pED(y|x) - 0.5·log pLM(y) - γ·T", { "font-size": 17, fill: C.ink });
    TX(g, 60, 272, "minimize over y with left-to-right beam search:", { "font-size": 14, fill: C.sub });
    var hy = [TX(g, 60, 302, "y = 'cap ...'      L = high", { "font-size": 15, fill: C.dim }),
              TX(g, 60, 326, "y = 'cat ...'      L = min  <- kept", { "font-size": 15, fill: C.teal }),
              TX(g, 60, 350, "y = 'caf ...'      L = high", { "font-size": 15, fill: C.dim })];
    var cnt = makeCounters(g, [
      { x: 200, c: C.blue, label: "beta (LM weight)" },
      { x: 450, c: C.orange, label: "gamma (length pen.)" },
      { x: 700, c: C.teal, label: "beam size" }
    ]);
    cnt.set(["0.5", "1", "200"]);
    return { update: function (t) {
      for (var i = 0; i < hy.length; i++) hy[i].setAttribute("opacity", clamp(t * 3 - i * 0.4, 0, 1));
    } };
  });

  /* ---------- scene 6: headline WER on WSJ ---------- */
  step("WSJ: attention wins with no LM; CTC+3g still edges it 9.0 vs 9.3", "Table 1 · eval92, 20K closed vocabulary", function (g) {
    var vals = [18.6, 11.7, 10.8, 9.3, 35.8, 14.1, 9.0];
    var names = ["no LM", "+bigram", "+trigram", "+ext3g", "no LM", "+bigram", "+trigram"];
    var cols = [C.teal, C.teal, C.teal, C.teal, C.red, C.red, C.red];
    var base = 384, sc = 7.0, i, bars = [], labs = [];
    TX(g, 240, 112, "attention (this paper)", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
    TX(g, 660, 112, "CTC", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
    for (i = 0; i < 7; i++) {
      bars.push(S("rect", { x: 70 + i * 112, y: base - 2, width: 76, height: 2, fill: cols[i] }, g));
      labs.push(TX(g, 70 + i * 112 + 38, base - 10, vals[i].toFixed(1), { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
      TX(g, 70 + i * 112 + 38, base + 22, names[i], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    }
    S("line", { x1: 552, y1: 120, x2: 552, y2: base, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
    var cnt = makeCounters(g, [
      { x: 200, c: C.teal, label: "att +ext3g WER" },
      { x: 450, c: C.teal, label: "att +ext3g CER" },
      { x: 700, c: C.red, label: "CTC+3g WER" }
    ]);
    cnt.set(["9.3", "3.9", "9.0"]);
    return { update: function (t) {
      for (i = 0; i < 7; i++) {
        var h = Math.max(2, vals[i] * sc * ease(clamp(t * 2 - i * 0.08, 0, 1)));
        bars[i].setAttribute("y", base - h);
        bars[i].setAttribute("height", h);
        labs[i].setAttribute("y", base - h - 8);
        labs[i].setAttribute("opacity", clamp(t * 2 - i * 0.08 - 0.5, 0, 1));
      }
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
    TX(svg, 40, 54, "Attention replaces the HMM in ASR", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Bahdanau, Chorowski, Serdyuk, Brakel & Bengio · ICASSP 2016 · end-to-end attention LVCSR on WSJ",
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