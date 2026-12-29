/* KILT: The Evidence-Checking Benchmark — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/kilt-naacl2021.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

function box(g, x, y, w, h, fill, stroke) {
  return S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: fill || "none",
    stroke: stroke || C.line, "stroke-width": 1.5}, g);
}
function ramp(t, t0, d) { return clamp((t - t0) / d, 0, 1); }
function chip(g, x, y, w, h, label, color, fs) {
  box(g, x, y, w, h, "#1a222c", color);
  return TX(g, x + w / 2, y + h / 2 + 5, label, {"text-anchor": "middle", fill: color,
    "font-size": fs || 14});
}
function arrow(g, x1, y1, x2, y2, color) {
  const col = color || C.sub;
  const grp = S("g", {}, g);
  S("line", {x1: x1, y1: y1, x2: x2, y2: y2 - 6, stroke: col, "stroke-width": 2}, grp);
  S("polygon", {points: (x2 - 4) + "," + (y2 - 8) + " " + x2 + "," + y2 + " " + (x2 + 4) + "," + (y2 - 8),
    fill: col}, grp);
  return grp;
}
function flatify(els) {
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return flat;
}

step("One frozen library for everyone", "Wikipedia snapshot 2019/08/01, five task families", function (g) {
  const els = [];
  els.push([box(g, 280, 118, 400, 92, "#141b23", C.teal), 0.04]);
  els.push([TX(g, 480, 146, "KILT KNOWLEDGE SOURCE", {"text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": 700}), 0.08]);
  els.push([TX(g, 480, 172, "Wikipedia dump 2019/08/01", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.1]);
  els.push([TX(g, 480, 194, "5.9M articles - frozen forever", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.12]);
  els.push([arrow(g, 120, 258, 320, 214, C.dim), 0.2]);
  els.push([arrow(g, 480, 258, 480, 216, C.dim), 0.22]);
  els.push([arrow(g, 840, 258, 640, 214, C.dim), 0.24]);
  const names = ["NQ", "TQA", "HoPo", "ELI5", "WoW", "FEV", "T-REx", "zsRE", "AY2", "WnWi", "WnCw"];
  for (let i = 0; i < names.length; i++) {
    els.push([chip(g, 55 + i * 78, 262, 70, 34, names[i], C.blue, 12), 0.28 + i * 0.015]);
  }
  els.push([TX(g, 70, 340, "Eleven datasets, one knowledge source: every instance is", {fill: C.ink, "font-size": 15}), 0.52]);
  els.push([TX(g, 70, 364, "mapped onto the same pages; missing evidence -> dropped.", {fill: C.ink, "font-size": 15}), 0.55]);
  els.push([chip(g, 70, 396, 400, 40, "1,642,311 pages (~28%) hold needed knowledge", C.orange, 13), 0.62]);
  els.push([chip(g, 490, 396, 400, 40, "One snapshot = one index, one preprocessing", C.teal, 13), 0.66]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Every instance becomes one JSONL record", "input + output + provenance, all datasets", function (g) {
  const els = [];
  els.push([box(g, 70, 126, 250, 176, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 90, 154, "11 DATASETS", {fill: C.blue, "font-size": 13, "font-weight": 700}), 0.08]);
  els.push([TX(g, 90, 182, "Entity Linking", {fill: C.ink, "font-size": 13}), 0.1]);
  els.push([TX(g, 90, 206, "Slot Filling", {fill: C.ink, "font-size": 13}), 0.12]);
  els.push([TX(g, 90, 230, "Open-Domain QA", {fill: C.ink, "font-size": 13}), 0.14]);
  els.push([TX(g, 90, 254, "Dialogue", {fill: C.ink, "font-size": 13}), 0.16]);
  els.push([TX(g, 90, 278, "Fact Checking", {fill: C.ink, "font-size": 13}), 0.18]);
  els.push([arrow(g, 326, 214, 396, 214, C.teal), 0.24]);
  els.push([box(g, 400, 126, 490, 190, "#141b23", C.teal), 0.28]);
  els.push([TX(g, 420, 154, "{\"id\": ..., \"input\": \"text ...\",", {fill: C.ink, "font-size": 13}), 0.32]);
  els.push([TX(g, 420, 178, " \"outputs\": [{\"answer\": \"...\",", {fill: C.ink, "font-size": 13}), 0.35]);
  els.push([TX(g, 420, 202, "   \"provenance\": [{\"wikipedia_id\": \"17157886\",", {fill: C.teal, "font-size": 13}), 0.38]);
  els.push([TX(g, 420, 226, "                  \"start\": 123, \"end\": 456}]}]}", {fill: C.teal, "font-size": 13}), 0.41]);
  els.push([TX(g, 420, 262, "provenance = which pages + spans justify it", {fill: C.sub, "font-size": 13}), 0.46]);
  els.push([TX(g, 70, 350, "One loader, one training pipeline, one leaderboard for all tasks.", {fill: C.ink, "font-size": 15}), 0.54]);
  els.push([chip(g, 70, 396, 400, 40, "Any architecture can load every dataset", C.blue, 13), 0.62]);
  els.push([chip(g, 490, 396, 400, 40, "Ground truth includes the evidence", C.orange, 13), 0.66]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Provenance is human-verified", "3 annotations per passage, keep if >= 2 agree", function (g) {
  const els = [];
  els.push([box(g, 40, 130, 200, 84, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 140, 160, "Candidate passages", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.08]);
  els.push([TX(g, 140, 184, "from retrievers", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.1]);
  els.push([arrow(g, 244, 172, 276, 172, C.sub), 0.16]);
  els.push([box(g, 280, 130, 200, 84, "#141b23", C.blue), 0.2]);
  els.push([TX(g, 380, 160, "overlap >= 10%", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.24]);
  els.push([TX(g, 380, 184, "with the answer", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.26]);
  els.push([arrow(g, 484, 172, 516, 172, C.sub), 0.32]);
  els.push([box(g, 520, 130, 200, 84, "#141b23", C.blue), 0.36]);
  els.push([TX(g, 620, 160, "3 annotations", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.4]);
  els.push([TX(g, 620, 184, "per passage", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.42]);
  els.push([arrow(g, 724, 172, 756, 172, C.teal), 0.48]);
  els.push([box(g, 760, 130, 160, 84, "#141b23", C.teal), 0.52]);
  els.push([TX(g, 840, 160, "keep if >= 2", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.56]);
  els.push([TX(g, 840, 184, "agree -> provenance", {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.58]);
  els.push([TX(g, 70, 262, "Agreement is measured, not assumed (Fig. 5):", {fill: C.ink, "font-size": 15}), 0.66]);
  els.push([chip(g, 70, 290, 400, 40, "kappa 0.3 on NQ (short answers, easy)", C.blue, 13), 0.7]);
  els.push([chip(g, 490, 290, 400, 40, "kappa 0.1 on ELI5 - low ROUGE-L agreement", C.orange, 13), 0.73]);
  els.push([TX(g, 70, 370, "Unanswerable claims are filtered: ~8% of NQ examples", {fill: C.sub, "font-size": 14}), 0.8]);
  els.push([TX(g, 70, 392, "have no evidence in the snapshot at all.", {fill: C.sub, "font-size": 14}), 0.82]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("One index, four retrievers", "Tf-idf, DPR, Multi-task DPR, BLINK+flair", function (g) {
  const els = [];
  els.push([box(g, 360, 118, 240, 56, "#141b23", C.ink), 0.04]);
  els.push([TX(g, 480, 142, "snapshot: 5.9M pages", {"text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": 700}), 0.08]);
  els.push([TX(g, 480, 162, "same text for every task", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.1]);
  els.push([arrow(g, 480, 174, 480, 208, C.teal), 0.16]);
  els.push([box(g, 300, 212, 360, 60, "#141b23", C.teal), 0.2]);
  els.push([TX(g, 480, 238, "SHARED PAGE INDEX", {"text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": 700}), 0.24]);
  els.push([TX(g, 480, 260, "built once, queried by all", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.26]);
  const rets = [["Tf-idf", C.dim], ["DPR", C.blue], ["Multi-task DPR", C.teal], ["BLINK + flair", C.orange]];
  for (let i = 0; i < 4; i++) {
    els.push([arrow(g, 380 + i * 67, 272, 150 + i * 220, 310, C.dim), 0.3 + i * 0.03]);
    els.push([chip(g, 50 + i * 220, 314, 200, 44, rets[i][0], rets[i][1], 13), 0.32 + i * 0.03]);
  }
  els.push([TX(g, 70, 392, "Multi-task DPR - one memory for all eleven tasks - beats per-task", {fill: C.ink, "font-size": 14}), 0.56]);
  els.push([TX(g, 70, 414, "DPR on every dataset (e.g. NQ R-precision 59.42 vs 54.29).", {fill: C.ink, "font-size": 14}), 0.59]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Retrieve, then generate", "the recipe KILT was built to test", function (g) {
  const els = [];
  els.push([box(g, 70, 130, 280, 100, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 210, 160, "INPUT + TOP-R PAGES", {"text-anchor": "middle", fill: C.blue, "font-size": 13, "font-weight": 700}), 0.08]);
  els.push([TX(g, 210, 186, "question / claim / dialogue", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.1]);
  els.push([TX(g, 210, 208, "retrieved from the index", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.12]);
  els.push([arrow(g, 354, 180, 396, 180, C.teal), 0.18]);
  els.push([box(g, 400, 130, 220, 100, "#141b23", C.teal), 0.22]);
  els.push([TX(g, 510, 160, "SEQ2SEQ MODEL", {"text-anchor": "middle", fill: C.teal, "font-size": 13, "font-weight": 700}), 0.26]);
  els.push([TX(g, 510, 186, "BART+DPR  /  RAG", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.28]);
  els.push([TX(g, 510, 208, "406M / 626M params", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.3]);
  els.push([arrow(g, 624, 180, 666, 180, C.teal), 0.34]);
  els.push([box(g, 670, 130, 220, 100, "#141b23", C.orange), 0.38]);
  els.push([TX(g, 780, 160, "ANSWER", {"text-anchor": "middle", fill: C.orange, "font-size": 13, "font-weight": 700}), 0.42]);
  els.push([TX(g, 780, 186, "per task family", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.44]);
  els.push([TX(g, 780, 208, "extractive to abstractive", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.46]);
  els.push([TX(g, 70, 276, "Explicit retrieval beats the task-specific models on most families:", {fill: C.ink, "font-size": 15}), 0.54]);
  els.push([chip(g, 70, 300, 400, 40, "RAG: 86.31 FEV Acc - 44.39 NQ EM", C.teal, 13), 0.58]);
  els.push([chip(g, 490, 300, 400, 40, "RAG: 71.27 TQA EM, wins 7/11 downstream", C.orange, 13), 0.62]);
  els.push([TX(g, 70, 380, "One generic stack, one index - no per-task engineering.", {fill: C.sub, "font-size": 14}), 0.7]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Points only with provenance", "the KILT score: answer AND evidence", function (g) {
  const els = [];
  els.push([chip(g, 70, 118, 820, 44, "KILT-score = downstream metric  x  1[ R-precision = 1 ]", C.blue, 14), 0.04]);
  els.push([TX(g, 70, 196, "RAG on TriviaQA (EM):", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.1]);
  els.push([TX(g, 90, 236, "EM", {fill: C.dim, "font-size": 13}), 0.14]);
  els.push([S("rect", {x: 160, y: 222, width: 321, height: 22, rx: 4, fill: C.teal}, g), 0.16]);
  els.push([TX(g, 491, 238, "71.27", {fill: C.teal, "font-size": 13, "font-weight": 700}), 0.18]);
  els.push([TX(g, 90, 278, "KILT-EM", {fill: C.red, "font-size": 13}), 0.22]);
  els.push([S("rect", {x: 160, y: 264, width: 172, height: 22, rx: 4, fill: C.red}, g), 0.24]);
  els.push([TX(g, 342, 280, "38.13", {fill: C.red, "font-size": 13, "font-weight": 700}), 0.26]);
  els.push([TX(g, 90, 322, "Right answer, wrong pages -> zero points (Table 5).", {fill: C.ink, "font-size": 15}), 0.32]);
  els.push([chip(g, 70, 350, 400, 40, "KILT-F1 on WoW: 8.75 (RAG)", C.orange, 13), 0.4]);
  els.push([chip(g, 490, 350, 400, 40, "FEV KILT-AC: 53.45 vs 86.31 plain Acc", C.blue, 13), 0.44]);
  els.push([TX(g, 70, 424, "Every system deflates under the evidence rule:", {fill: C.sub, "font-size": 14}), 0.52]);
  els.push([TX(g, 70, 446, "large room to improve joint answer + justification.", {fill: C.sub, "font-size": 14}), 0.55]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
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
    TX(svg, 40, 54, "KILT: The Evidence-Checking Benchmark", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Eleven datasets, one knowledge source - NAACL 2021", { "font-size": 17, fill: C.sub });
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