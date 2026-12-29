/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
  step("Routing research was fragmented: every paper built its own pool, datasets and protocol.",
    "LLMRouterBench · Findings of ACL 2026 · the problem", function (g) {
    var gs = [];
    var a = S("g", null, g); gs.push(a);
    S("rect", { x: 40, y: 120, width: 400, height: 78, rx: 10, fill: C.slate, stroke: C.line }, a);
    TX(a, 58, 150, "Router paper 1", { fill: C.ink, "font-size": 16, "font-weight": 700 });
    TX(a, 58, 174, "own ensemble · 8 datasets · bespoke pipeline", { fill: C.sub, "font-size": 14 });
    S("rect", { x: 40, y: 214, width: 400, height: 78, rx: 10, fill: C.slate, stroke: C.line }, a);
    TX(a, 58, 244, "Router paper 2", { fill: C.ink, "font-size": 16, "font-weight": 700 });
    TX(a, 58, 268, "own models · 12 datasets · own splits", { fill: C.sub, "font-size": 14 });
    S("rect", { x: 40, y: 308, width: 400, height: 78, rx: 10, fill: C.slate, stroke: C.line }, a);
    TX(a, 58, 338, "Router paper 3", { fill: C.ink, "font-size": 16, "font-weight": 700 });
    TX(a, 58, 362, "costly re-runs of 30+ models per claim", { fill: C.sub, "font-size": 14 });
    var b = S("g", null, g); gs.push(b);
    S("rect", { x: 500, y: 120, width: 420, height: 266, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, b);
    TX(b, 522, 156, "LLMRouterBench", { fill: C.teal, "font-size": 22, "font-weight": 800 });
    TX(b, 522, 190, "1 schema · 33 models · 21 datasets", { fill: C.ink, "font-size": 16 });
    TX(b, 522, 216, "400K stored query-model traces (~1.8B tokens)", { fill: C.sub, "font-size": 15 });
    TX(b, 522, 242, "10 routers, official codebases, fixed seed", { fill: C.sub, "font-size": 15 });
    TX(b, 522, 276, "score any router offline: no new inference,", { fill: C.dim, "font-size": 14 });
    TX(b, 522, 296, "no API bill - evaluation becomes a lookup", { fill: C.dim, "font-size": 14 });
    var ar = S("g", null, g); gs.push(ar);
    arrow(ar, 448, 250, 496, 250, C.teal);
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 440, "Fragmentation hid the truth: no two papers shared ground, so nobody could compare.", { fill: C.orange, "font-size": 16, "font-weight": 700 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("The pipeline: collect traces, judge them, adapt per router, route, score from storage.",
    "Collector → Evaluator → Adaptor → router → stored-trace lookup", function (g) {
    var gs = [];
    var boxes = S("g", null, g); gs.push(boxes);
    var xs = [40, 270, 500, 730], names = ["Collector", "Evaluator", "Adaptor", "Router"], subs = ["33 models x 21 datasets", "exact, tests, LLM judge", "router-native formats", "one model per query"];
    var det = ["unified schema", "answers stored once", "fixed seed, no re-run", "10 baselines"];
    for (var i = 0; i < 4; i++) {
      S("rect", { x: xs[i], y: 130, width: 190, height: 110, rx: 10, fill: C.slate, stroke: C.line }, boxes);
      TX(boxes, xs[i] + 16, 164, names[i], { fill: C.teal, "font-size": 18, "font-weight": 800 });
      TX(boxes, xs[i] + 16, 190, subs[i], { fill: C.sub, "font-size": 12.5 });
      TX(boxes, xs[i] + 16, 212, det[i], { fill: C.dim, "font-size": 12.5 });
    }
    var arr = S("g", null, g); gs.push(arr);
    arrow(arr, 232, 185, 266, 185, C.teal);
    arrow(arr, 462, 185, 496, 185, C.teal);
    arrow(arr, 692, 185, 726, 185, C.teal);
    var sc = S("g", null, g); gs.push(sc);
    S("rect", { x: 40, y: 290, width: 880, height: 96, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, sc);
    TX(sc, 60, 322, "Score = look up the stored answer of the chosen model and judge it.", { fill: C.ink, "font-size": 16, "font-weight": 700 });
    TX(sc, 60, 348, "Baselines frame the score: Random (floor), Best Single (one hindsight-best model), Oracle (per-query best).", { fill: C.sub, "font-size": 14.5 });
    TX(sc, 60, 370, "Metrics: AvgAcc, Gain@R, Gain@B, Gap@O - plus PerfGain, CostSave, ParetoDist for cost.", { fill: C.dim, "font-size": 14 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Under one evaluation the leading routers collapse into a tight cluster below the Oracle.",
    "Figure 3 · AvgAcc (%) on the performance-oriented pool", function (g) {
    var gs = [];
    var bars = S("g", null, g); gs.push(bars);
    var vals = [61.33, 71.24, 70.29, 71.88, 71.94, 73.10];
    var cols = [C.red, C.violet, C.blue, C.teal, C.orange, C.dim];
    var names = ["RouterDC", "EmbedLLM", "GraphRouter", "MODEL-SAT", "Avengers", "Dataset Oracle"];
    var base = 400, maxh = 240;
    for (var i = 0; i < 6; i++) {
      var h = vals[i] / 80 * maxh, x = 70 + i * 145;
      S("rect", { x: x, y: base - h, width: 86, height: h, fill: cols[i], opacity: i === 5 ? 0.45 : 0.9 }, bars);
      TX(bars, x + 43, base - h - 10, vals[i].toFixed(2), { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
      TX(bars, x + 43, base + 24, names[i], { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
    }
    S("line", { x1: 50, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 2 }, bars);
    var n = S("g", null, g); gs.push(n);
    TX(n, 70, 115, "Four serious routers sit within 0.7 points (71.24 - 71.94); the Oracle reaches 73.10.", { fill: C.ink, "font-size": 15.5, "font-weight": 700 });
    TX(n, 70, 141, "Most routing gain is coarse domain detection, not nuanced selection.", { fill: C.orange, "font-size": 15, "font-weight": 700 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("But routing is far from its ceiling: the lone correct model is often never ranked.",
    "410 hard queries (11.9% of test) where at most 3 models answer correctly", function (g) {
    var gs = [];
    var left = S("g", null, g); gs.push(left);
    S("rect", { x: 40, y: 120, width: 300, height: 150, rx: 10, fill: C.slate, stroke: C.line }, left);
    TX(left, 60, 156, "410 queries", { fill: C.ink, "font-size": 26, "font-weight": 800 });
    TX(left, 60, 184, "11.9% of the test set", { fill: C.sub, "font-size": 15 });
    TX(left, 60, 212, "only 1-3 pool models", { fill: C.sub, "font-size": 15 });
    TX(left, 60, 234, "answer them correctly", { fill: C.sub, "font-size": 15 });
    var mid = S("g", null, g); gs.push(mid);
    TX(mid, 380, 140, "accuracy on these 410 queries", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    S("rect", { x: 380, y: 156, width: 123, height: 34, fill: C.red, opacity: 0.9 }, mid);
    TX(mid, 514, 180, "Avengers 24.6", { fill: C.ink, "font-size": 15 });
    S("rect", { x: 380, y: 206, width: 116, height: 34, fill: C.red, opacity: 0.65 }, mid);
    TX(mid, 507, 230, "EmbedLLM 23.2", { fill: C.ink, "font-size": 15 });
    var right = S("g", null, g); gs.push(right);
    TX(right, 660, 140, "Recall@3", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    S("rect", { x: 660, y: 156, width: 152, height: 34, fill: C.orange, opacity: 0.85 }, right);
    TX(right, 822, 180, "Avengers 50.6", { fill: C.ink, "font-size": 15 });
    S("rect", { x: 660, y: 206, width: 139, height: 34, fill: C.orange, opacity: 0.6 }, right);
    TX(right, 809, 230, "EmbedLLM 46.1", { fill: C.ink, "font-size": 15 });
    var n = S("g", null, g); gs.push(n);
    S("rect", { x: 40, y: 300, width: 880, height: 84, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, n);
    TX(n, 60, 332, "A correct model exists - it is simply not ranked top-3. That is a recall failure,", { fill: C.ink, "font-size": 16, "font-weight": 700 });
    TX(n, 60, 358, "not a missing expert: embedding swaps and bigger pools barely change it.", { fill: C.sub, "font-size": 15 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("On cost the field splits: one router saves 31.7% at +4.0 accuracy, the commercial one loses 24.7 points.",
    "Figure 6 · vs Best Single (GPT-5) · PerfGain / CostSave", function (g) {
    var gs = [];
    var win = S("g", null, g); gs.push(win);
    S("rect", { x: 40, y: 120, width: 420, height: 190, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, win);
    TX(win, 62, 158, "Avengers-Pro", { fill: C.teal, "font-size": 22, "font-weight": 800 });
    TX(win, 62, 194, "+4.0 pts accuracy over Best Single", { fill: C.ink, "font-size": 16 });
    TX(win, 62, 220, "-31.7% cost at matched accuracy", { fill: C.ink, "font-size": 16 });
    TX(win, 62, 250, "ParetoDist 0.001: it sits on the frontier", { fill: C.sub, "font-size": 14.5 });
    TX(win, 62, 274, "(OpenRouter 0.394, FrugalGPT 0.152).", { fill: C.dim, "font-size": 14 });
    var lose = S("g", null, g); gs.push(lose);
    S("rect", { x: 500, y: 120, width: 420, height: 190, rx: 12, fill: "none", stroke: C.red, "stroke-width": 2.5 }, lose);
    TX(lose, 522, 158, "OpenRouter (commercial)", { fill: C.red, "font-size": 22, "font-weight": 800 });
    TX(lose, 522, 194, "-24.7 pts accuracy vs Best Single", { fill: C.ink, "font-size": 16 });
    TX(lose, 522, 220, "cost savings: N/A", { fill: C.sub, "font-size": 16 });
    TX(lose, 522, 250, "FrugalGPT -9.5, HybridLLM -12.7 also", { fill: C.sub, "font-size": 14.5 });
    TX(lose, 522, 274, "lose; only 2 of 6 routers turn a profit.", { fill: C.dim, "font-size": 14 });
    var n = S("g", null, g); gs.push(n);
    S("rect", { x: 40, y: 340, width: 880, height: 76, rx: 10, fill: C.slate, stroke: C.line }, n);
    TX(n, 60, 370, "Headline: models are complementary, but most routers do not cash that in.", { fill: C.ink, "font-size": 16, "font-weight": 700 });
    TX(n, 60, 396, "Best Single remains the baseline to beat - and recall, not capacity, is the open problem.", { fill: C.sub, "font-size": 15 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LLMRouterBench: A Massive Benchmark and Unified Framework for LLM Routing", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Li et al. - Findings of ACL 2026: 400K traces, 10 routers, and the baseline that keeps winning", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
