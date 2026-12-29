/* FinQA: Numerical Reasoning over Financial Data — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/finqa-emnlp2021.js"></script>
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

step("Why expert-written financial QA?", "11 CPAs & MBAs hired instead of crowd workers", function (g) {
  const els = [];
  els.push([box(g, 70, 126, 370, 118, "#141b23", C.teal), 0.04]);
  els.push([TX(g, 255, 158, "91.16%", {"text-anchor": "middle", fill: C.teal, "font-size": 42, "font-weight": 700}), 0.08]);
  els.push([TX(g, 255, 188, "human expert execution accuracy", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.1]);
  els.push([TX(g, 255, 214, "on the same questions", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.12]);
  els.push([box(g, 520, 126, 370, 118, "#141b23", C.red), 0.16]);
  els.push([TX(g, 705, 158, "50.68%", {"text-anchor": "middle", fill: C.red, "font-size": 42, "font-weight": 700}), 0.2]);
  els.push([TX(g, 705, 188, "crowd worker execution accuracy", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.22]);
  els.push([TX(g, 705, 214, "MTurk agreement only ~60%", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.24]);
  els.push([TX(g, 70, 286, "Financial questions need CPA-level reading: \"aggregate intrinsic value\",", {fill: C.ink, "font-size": 15}), 0.34]);
  els.push([TX(g, 70, 314, "\"non-vested shares\" - and answers that require multi-step arithmetic", {fill: C.ink, "font-size": 15}), 0.42]);
  els.push([TX(g, 70, 342, "over numbers hidden in both prose and tables.", {fill: C.red, "font-size": 15}), 0.5]);
  els.push([chip(g, 70, 396, 400, 40, "8,281 questions, gold program + facts each", C.teal, 13), 0.6]);
  els.push([chip(g, 490, 396, 400, 40, "real S&P 500 earnings pages, 1999-2019", C.blue, 13), 0.66]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("One question, two evidence sources", "The Garmin example from Figure 1", function (g) {
  const els = [];
  els.push([box(g, 70, 122, 360, 130, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 90, 148, "TABLE (rows linearized)", {fill: C.blue, "font-size": 13, "font-weight": 700}), 0.08]);
  els.push([TX(g, 90, 178, "fair value 2006:  $20.01", {fill: C.ink, "font-size": 14}), 0.1]);
  els.push([TX(g, 90, 204, "fair value 2005:  $9.48", {fill: C.ink, "font-size": 14}), 0.12]);
  els.push([TX(g, 90, 234, "risk-free rate 2006:  5%", {fill: C.sub, "font-size": 13}), 0.14]);
  els.push([box(g, 530, 122, 360, 130, "#141b23", C.orange), 0.18]);
  els.push([TX(g, 550, 148, "PROSE", {fill: C.orange, "font-size": 13, "font-weight": 700}), 0.22]);
  els.push([TX(g, 550, 178, "vested value 2006:  $9,413M", {fill: C.ink, "font-size": 14}), 0.24]);
  els.push([TX(g, 550, 204, "vested value 2005:  $8,249M", {fill: C.ink, "font-size": 14}), 0.26]);
  els.push([TX(g, 550, 234, "+ 10 more sentences", {fill: C.sub, "font-size": 13}), 0.28]);
  els.push([arrow(g, 250, 262, 380, 306, C.blue), 0.34]);
  els.push([arrow(g, 710, 262, 580, 306, C.orange), 0.36]);
  els.push([box(g, 230, 310, 500, 132, "#141b23", C.teal), 0.4]);
  els.push([TX(g, 250, 336, "gold program (3 steps, DSL)", {fill: C.teal, "font-size": 13, "font-weight": 700}), 0.44]);
  els.push([TX(g, 250, 364, "divide(9413, 20.01)      #0", {fill: C.ink, "font-size": 14}), 0.46]);
  els.push([TX(g, 250, 390, "divide(8249, 9.48)       #1", {fill: C.ink, "font-size": 14}), 0.48]);
  els.push([TX(g, 250, 416, "substract(#0, #1)   =  -400 shares", {fill: C.teal, "font-size": 14, "font-weight": 700}), 0.5]);
  els.push([TX(g, 70, 478, "The answer never sits in one span: divide prose money by table prices, then subtract.", {fill: C.sub, "font-size": 14}), 0.6]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Stage 1: retrieve the facts", "A page exceeds 2,000 tokens - retrieve first", function (g) {
  const els = [];
  els.push([box(g, 70, 140, 240, 64, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 190, 166, "earnings page", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.06]);
  els.push([TX(g, 190, 190, "prose + one table", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.08]);
  els.push([arrow(g, 320, 172, 388, 172), 0.14]);
  els.push([box(g, 395, 140, 240, 64, "#141b23", C.sub), 0.16]);
  els.push([TX(g, 515, 166, "linearize rows", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.18]);
  els.push([TX(g, 515, 190, "each row -> a sentence", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.2]);
  els.push([arrow(g, 645, 172, 713, 172), 0.26]);
  els.push([box(g, 720, 140, 180, 64, "#141b23", C.orange), 0.28]);
  els.push([TX(g, 810, 166, "BERT classifier", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.3]);
  els.push([TX(g, 810, 190, "vs question", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.32]);
  els.push([arrow(g, 490, 214, 490, 258, C.teal), 0.4]);
  els.push([box(g, 300, 262, 380, 56, "#141b23", C.teal), 0.42]);
  els.push([TX(g, 490, 296, "top-3 facts, in report order", {"text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700}), 0.46]);
  els.push([TX(g, 70, 366, "Recall: 89.66% at top-3, 93.63% at top-5 (TF-IDF: 82.91% at top-5).", {fill: C.ink, "font-size": 15}), 0.54]);
  els.push([TX(g, 70, 394, "Short inputs matter: sliding windows over the whole page did far worse.", {fill: C.sub, "font-size": 14}), 0.6]);
  els.push([chip(g, 70, 430, 300, 40, "facts: 62.43% table, 23.42% text", C.blue, 12), 0.66]);
  els.push([chip(g, 390, 430, 240, 40, "14.15% need both", C.orange, 12), 0.7]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Stage 2: generate the program", "An LSTM decoder points into three token pools", function (g) {
  const els = [];
  els.push([TX(g, 70, 146, "input embeds", {fill: C.blue, "font-size": 13, "font-weight": 700}), 0.04]);
  els.push([chip(g, 160, 128, 190, 34, "was   $   9413", C.blue, 12), 0.06]);
  els.push([TX(g, 70, 200, "DSL tokens", {fill: C.orange, "font-size": 13, "font-weight": 700}), 0.1]);
  els.push([chip(g, 160, 182, 190, 34, "add(   divide(  )", C.orange, 12), 0.12]);
  els.push([TX(g, 70, 254, "step memory", {fill: C.teal, "font-size": 13, "font-weight": 700}), 0.16]);
  els.push([chip(g, 160, 236, 190, 34, "#0     #1     ...", C.teal, 12), 0.18]);
  els.push([arrow(g, 370, 145, 470, 236), 0.24]);
  els.push([arrow(g, 370, 199, 470, 244), 0.26]);
  els.push([arrow(g, 370, 253, 470, 252), 0.28]);
  els.push([box(g, 475, 200, 170, 90, "#141b23", C.ink), 0.3]);
  els.push([TX(g, 560, 238, "LSTM", {"text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700}), 0.32]);
  els.push([TX(g, 560, 262, "decoder", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.34]);
  els.push([arrow(g, 655, 245, 730, 245), 0.4]);
  els.push([TX(g, 745, 250, "divide( 9413, 20.01 )", {fill: C.ink, "font-size": 15}), 0.42]);
  els.push([TX(g, 70, 330, "At every \")\" the step's memory embedding is overwritten:", {fill: C.ink, "font-size": 15}), 0.5]);
  els.push([TX(g, 70, 358, "a_T = W_a [a_p ; a_h ; h_T]   so #0 carries 470.2...", {fill: C.teal, "font-size": 15}), 0.54]);
  els.push([TX(g, 70, 400, "The reasoning path is materialized in the vocabulary.", {fill: C.sub, "font-size": 14}), 0.6]);
  els.push([chip(g, 70, 430, 260, 40, "10 ops: add ... exp + 4 aggregations", C.blue, 12), 0.66]);
  els.push([chip(g, 350, 430, 220, 40, "masks keep programs valid", C.orange, 12), 0.7]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Two metrics: answer AND reasoning", "Finance demands explainability", function (g) {
  const els = [];
  els.push([box(g, 70, 130, 380, 150, "#141b23", C.teal), 0.04]);
  els.push([TX(g, 260, 162, "execution accuracy", {"text-anchor": "middle", fill: C.teal, "font-size": 16, "font-weight": 700}), 0.08]);
  els.push([TX(g, 260, 196, "does the program execute", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.1]);
  els.push([TX(g, 260, 220, "to exactly the gold number?", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.12]);
  els.push([TX(g, 260, 254, "can overestimate via lucky guesses", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.14]);
  els.push([box(g, 510, 130, 380, 150, "#141b23", C.blue), 0.18]);
  els.push([TX(g, 700, 162, "program accuracy", {"text-anchor": "middle", fill: C.blue, "font-size": 16, "font-weight": 700}), 0.22]);
  els.push([TX(g, 700, 196, "is the program equivalent to gold", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.24]);
  els.push([TX(g, 700, 220, "after replacing args with symbols?", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.26]);
  els.push([TX(g, 700, 254, "can understate: many valid programs", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.28]);
  els.push([TX(g, 70, 330, "Gold programs let the dataset check the working, not the total:", {fill: C.ink, "font-size": 15}), 0.38]);
  els.push([TX(g, 70, 358, "subtract(a1,a2), add(a3,a4), subtract(#0,#1)  =  a valid alternative.", {fill: C.blue, "font-size": 15}), 0.44]);
  els.push([chip(g, 70, 400, 400, 40, "expert annotation: gold program on every example", C.teal, 12), 0.54]);
  els.push([chip(g, 490, 400, 400, 40, "89.66% of facts reachable: errors also from knowledge", C.orange, 12), 0.58]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Headline: experts still lead", "Execution accuracy on the test set (Table 2)", function (g) {
  const els = [];
  const rows = [["human experts", 91.16, C.teal], ["FinQANet (RoBERTa-large)", 61.24, C.blue],
                ["general crowd", 50.68, C.orange], ["Longformer end-to-end", 21.90, C.red]];
  rows.forEach((r, i) => {
    const y = 132 + i * 58;
    els.push([TX(g, 70, y + 24, r[0], {fill: C.ink, "font-size": 14}), 0.06 + i * 0.08]);
    els.push([box(g, 320, y, r[1] * 5.4, 34, "#141b23", r[2]), 0.1 + i * 0.08]);
    els.push([TX(g, 330 + r[1] * 5.4, y + 23, r[1].toFixed(2) + "%", {fill: r[2], "font-size": 14, "font-weight": 700}), 0.14 + i * 0.08]);
  });
  els.push([TX(g, 70, 380, "Where models break: 3+ step programs 22.78%, implicit constants 43.88%,", {fill: C.red, "font-size": 14}), 0.44]);
  els.push([TX(g, 70, 406, "table-text questions 43.80% - the map for the next decade of work.", {fill: C.red, "font-size": 14}), 0.5]);
  els.push([chip(g, 70, 430, 270, 40, "gold facts lift model to 70.00%", C.teal, 12), 0.58]);
  els.push([chip(g, 355, 430, 270, 40, "step memory beats flat programs", C.blue, 12), 0.62]);
  els.push([chip(g, 640, 430, 250, 40, "domain pretraining: no gain", C.orange, 12), 0.66]);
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
    TX(svg, 40, 54, "FinQA: Numerical Reasoning over Financial Data", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Expert questions over real earnings reports — EMNLP 2021", { "font-size": 17, fill: C.sub });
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