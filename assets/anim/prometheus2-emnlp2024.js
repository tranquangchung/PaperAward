/* Prometheus 2: The Merged Judge — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/prometheus2-emnlp2024.js"></script>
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

step("Who grades the graders?", "weak judges diverge; strong ones agree (Fig. 1)", function (g) {
  const els = [];
  els.push([box(g, 70, 126, 380, 130, "#141b23", C.red), 0.04]);
  els.push([TX(g, 90, 154, "WEAK EVALUATORS", {fill: C.red, "font-size": 14, "font-weight": 700}), 0.08]);
  els.push([TX(g, 90, 182, "Llama-2-Chat-70B, GPT-3.5-Turbo", {fill: C.ink, "font-size": 13}), 0.1]);
  els.push([TX(g, 90, 204, "low correlation with humans,", {fill: C.sub, "font-size": 13}), 0.12]);
  els.push([TX(g, 90, 226, "GPT-4, Claude-3-Opus", {fill: C.sub, "font-size": 13}), 0.14]);
  els.push([box(g, 510, 126, 380, 130, "#141b23", C.teal), 0.18]);
  els.push([TX(g, 530, 154, "STRONG EVALUATORS", {fill: C.teal, "font-size": 14, "font-weight": 700}), 0.22]);
  els.push([TX(g, 530, 182, "Humans, GPT-4, Claude-3-Opus", {fill: C.ink, "font-size": 13}), 0.24]);
  els.push([TX(g, 530, 204, "highly correlate with each other", {fill: C.sub, "font-size": 13}), 0.26]);
  els.push([TX(g, 530, 226, "the reference cluster", {fill: C.sub, "font-size": 13}), 0.28]);
  els.push([arrow(g, 450, 191, 505, 191, C.dim), 0.34]);
  els.push([TX(g, 70, 300, "LLM research grades models with GPT-4 - opaque, fixed, costly.", {fill: C.ink, "font-size": 15}), 0.42]);
  els.push([TX(g, 70, 328, "Open judges (Prometheus-1, Auto-J, PairRM) scored far below it.", {fill: C.ink, "font-size": 15}), 0.48]);
  els.push([chip(g, 70, 396, 400, 40, "Prometheus-13B vs humans on FLASK: r = 0.449", C.orange, 13), 0.6]);
  els.push([chip(g, 490, 396, 400, 40, "Humans vs GPT-4 ceiling: r = 0.679", C.teal, 13), 0.66]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Two dialects of judging", "score 1-5, or rank A vs B - under your rubric", function (g) {
  const els = [];
  els.push([box(g, 70, 126, 390, 120, "#141b23", C.teal), 0.04]);
  els.push([TX(g, 90, 154, "DIRECT ASSESSMENT", {fill: C.teal, "font-size": 14, "font-weight": 700}), 0.08]);
  els.push([TX(g, 90, 182, "(i, r, a, e)  ->  feedback + score s", {fill: C.ink, "font-size": 14}), 0.1]);
  els.push([chip(g, 90, 200, 70, 32, "1", C.blue, 14), 0.12]);
  els.push([chip(g, 168, 200, 70, 32, "2", C.blue, 14), 0.13]);
  els.push([chip(g, 246, 200, 70, 32, "3", C.blue, 14), 0.14]);
  els.push([chip(g, 324, 200, 70, 32, "4", C.blue, 14), 0.15]);
  els.push([chip(g, 402, 200, 40, 32, "5", C.teal, 14), 0.16]);
  els.push([box(g, 500, 126, 390, 120, "#141b23", C.orange), 0.2]);
  els.push([TX(g, 520, 154, "PAIRWISE RANKING", {fill: C.orange, "font-size": 14, "font-weight": 700}), 0.24]);
  els.push([TX(g, 520, 182, "(i, r_m, r_n, a, e)  ->  winner + feedback", {fill: C.ink, "font-size": 14}), 0.26]);
  els.push([chip(g, 520, 200, 150, 32, "Response A", C.dim, 13), 0.28]);
  els.push([chip(g, 690, 200, 150, 32, "Response B", C.orange, 13), 0.3]);
  els.push([TX(g, 70, 292, "Same two responses, different rubric (Fig. 2):", {fill: C.sub, "font-size": 14}), 0.4]);
  els.push([TX(g, 70, 320, "\"accurate industry jargon?\"  ->  B wins", {fill: C.orange, "font-size": 15}), 0.46]);
  els.push([TX(g, 70, 348, "\"clear for a beginner?\"       ->  A wins (the box metaphor)", {fill: C.teal, "font-size": 15}), 0.52]);
  els.push([chip(g, 70, 396, 820, 40, "1,000 custom criteria - not just \"helpfulness\" - in BOTH formats", C.blue, 13), 0.62]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("One data spine, two collections", "same rubrics + instructions + references", function (g) {
  const els = [];
  els.push([box(g, 300, 120, 360, 64, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 480, 146, "1K criteria  +  20K instructions", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.08]);
  els.push([TX(g, 480, 170, "+  20K reference answers", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  els.push([arrow(g, 400, 184, 250, 226, C.blue), 0.16]);
  els.push([arrow(g, 560, 184, 710, 226, C.blue), 0.18]);
  els.push([box(g, 70, 230, 360, 150, "#141b23", C.teal), 0.22]);
  els.push([TX(g, 90, 258, "FEEDBACK COLLECTION", {fill: C.teal, "font-size": 13, "font-weight": 700}), 0.26]);
  els.push([TX(g, 90, 286, "100,000 instances", {fill: C.ink, "font-size": 14}), 0.28]);
  els.push([TX(g, 90, 312, "scores 1-5: 20K per level", {fill: C.sub, "font-size": 13}), 0.3]);
  els.push([TX(g, 90, 334, "100,000 verbal feedback", {fill: C.sub, "font-size": 13}), 0.32]);
  els.push([box(g, 530, 230, 360, 150, "#141b23", C.orange), 0.36]);
  els.push([TX(g, 550, 258, "PREFERENCE COLLECTION", {fill: C.orange, "font-size": 13, "font-weight": 700}), 0.4]);
  els.push([TX(g, 550, 286, "200,000 instances", {fill: C.ink, "font-size": 14}), 0.42]);
  els.push([TX(g, 550, 312, "pair 2 of 5 scored responses:", {fill: C.sub, "font-size": 13}), 0.44]);
  els.push([TX(g, 550, 334, "100K \"A better\" / 100K \"B better\"", {fill: C.sub, "font-size": 13}), 0.46]);
  els.push([TX(g, 70, 410, "Winners come from the existing 1-5 scores; GPT-4-1106 writes comparative feedback.", {fill: C.ink, "font-size": 14}), 0.56]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Specialists, not a generalist", "joint training = negative transfer", function (g) {
  const els = [];
  els.push([box(g, 360, 118, 240, 56, "#141b23", C.ink), 0.04]);
  els.push([TX(g, 480, 142, "base LM", {"text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": 700}), 0.08]);
  els.push([TX(g, 480, 164, "Mistral-7B  /  Mixtral-8x7B", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.1]);
  els.push([arrow(g, 420, 174, 240, 232, C.teal), 0.16]);
  els.push([arrow(g, 540, 174, 720, 232, C.orange), 0.18]);
  els.push([box(g, 100, 236, 280, 92, "#141b23", C.teal), 0.22]);
  els.push([TX(g, 240, 264, "theta_d  scorer", {"text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700}), 0.26]);
  els.push([TX(g, 240, 290, "trained on Feedback Collection", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.28]);
  els.push([TX(g, 240, 312, "clean 1-5 judging", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.3]);
  els.push([box(g, 580, 236, 280, 92, "#141b23", C.orange), 0.34]);
  els.push([TX(g, 720, 264, "theta_p  ranker", {"text-anchor": "middle", fill: C.orange, "font-size": 15, "font-weight": 700}), 0.38]);
  els.push([TX(g, 720, 290, "trained on Preference Collection", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.4]);
  els.push([TX(g, 720, 312, "clean A/B judging", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.42]);
  els.push([box(g, 300, 366, 360, 56, "#141b23", C.red), 0.5]);
  els.push([TX(g, 480, 390, "one model on both formats", {"text-anchor": "middle", fill: C.red, "font-size": 13}), 0.54]);
  els.push([TX(g, 480, 410, "worse than either specialist", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.56]);
  els.push([TX(g, 100, 396, "mixing the formats", {fill: C.sub, "font-size": 13}), 0.58]);
  els.push([TX(g, 100, 418, "in training fights:", {fill: C.sub, "font-size": 13}), 0.6]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Merge the weights instead", "DARE-Linear on task vectors", function (g) {
  const els = [];
  els.push([chip(g, 90, 130, 220, 44, "theta_d - theta_init", C.teal, 14), 0.06]);
  els.push([chip(g, 650, 130, 220, 44, "theta_p - theta_init", C.orange, 14), 0.1]);
  els.push([TX(g, 480, 148, "task vectors", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.12]);
  els.push([arrow(g, 200, 174, 430, 236, C.teal), 0.18]);
  els.push([arrow(g, 760, 174, 530, 236, C.orange), 0.2]);
  els.push([box(g, 250, 240, 460, 64, "#141b23", C.blue), 0.24]);
  els.push([TX(g, 480, 266, "theta_final = theta_init + alpha * (theta_d - theta_init)", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.28]);
  els.push([TX(g, 480, 290, "+  (1 - alpha) * (theta_p - theta_init)", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.3]);
  els.push([arrow(g, 480, 304, 480, 344, C.blue), 0.36]);
  els.push([chip(g, 330, 348, 300, 44, "Prometheus 2  (7B / 8x7B)", C.teal, 14), 0.4]);
  els.push([TX(g, 90, 424, "6 merge methods tested; DARE-Linear best on average", {fill: C.sub, "font-size": 13}), 0.52]);
  els.push([TX(g, 520, 424, "same-format merges do NOT help:", {fill: C.sub, "font-size": 13}), 0.56]);
  els.push([TX(g, 520, 444, "genuine cross-format transfer", {fill: C.teal, "font-size": 13}), 0.58]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("The merged judge wins", "best open evaluator on 8 benchmarks", function (g) {
  const els = [];
  els.push([TX(g, 70, 140, "FLASK: correlation with humans", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.04]);
  els.push([TX(g, 90, 190, "Prometheus-13B", {fill: C.dim, "font-size": 13}), 0.08]);
  els.push([S("rect", {x: 240, y: 176, width: 174, height: 22, rx: 4, fill: C.dim}, g), 0.1]);
  els.push([TX(g, 424, 192, "0.449", {fill: C.dim, "font-size": 13}), 0.12]);
  els.push([TX(g, 90, 232, "Prometheus2-8x7B", {fill: C.teal, "font-size": 13}), 0.16]);
  els.push([S("rect", {x: 240, y: 218, width: 215, height: 22, rx: 4, fill: C.teal}, g), 0.18]);
  els.push([TX(g, 465, 234, "0.555", {fill: C.teal, "font-size": 13, "font-weight": 700}), 0.2]);
  els.push([TX(g, 90, 274, "Humans vs GPT-4", {fill: C.sub, "font-size": 13}), 0.24]);
  els.push([S("rect", {x: 240, y: 260, width: 263, height: 22, rx: 4, fill: C.blue, opacity: 0.7}, g), 0.26]);
  els.push([TX(g, 513, 276, "0.679 ceiling", {fill: C.sub, "font-size": 13}), 0.28]);
  els.push([S("line", {x1: 70, y1: 300, x2: 890, y2: 300, stroke: C.line, "stroke-width": 1.5}, g), 0.32]);
  els.push([TX(g, 70, 332, "Pairwise ranking: #1 open evaluator on ALL 4 benchmarks", {fill: C.ink, "font-size": 15}), 0.38]);
  els.push([TX(g, 70, 360, "beats PairRM (HHH) and Auto-J (Auto-J Eval) in-domain", {fill: C.sub, "font-size": 14}), 0.44]);
  els.push([chip(g, 70, 396, 400, 40, ">= 0.2 correlation over Prometheus & Auto-J", C.orange, 13), 0.52]);
  els.push([chip(g, 490, 396, 400, 40, "Pearson > 0.5 vs every reference", C.teal, 13), 0.58]);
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
    TX(svg, 40, 54, "Prometheus 2: The Merged Judge", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two evaluator specialists, one model — EMNLP 2024", { "font-size": 17, fill: C.sub });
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