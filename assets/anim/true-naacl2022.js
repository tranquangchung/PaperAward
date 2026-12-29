/* TRUE: One Yardstick for Factuality — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/true-naacl2022.js"></script>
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
  S("polygon", {points: (x2 - 4) + "," + (y2 - 8) + " " + x2 + "," + (y2) + " " + (x2 + 4) + "," + (y2 - 8),
    fill: col}, grp);
  return grp;
}
function flatify(els) {
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return flat;
}

step("Eleven datasets, eleven labeling schemes", "pool sentence scores, demand unanimous experts, map entailment", function (g) {
  const els = [];
  const b1 = box(g, 60, 120, 300, 52, "#141b23", C.blue);
  const t1 = TX(g, 80, 142, "FRANK / QAGS: sentence-level", {fill: C.ink, "font-size": 14});
  const r1 = TX(g, 80, 162, "consistent only if ALL sentences are", {fill: C.sub, "font-size": 12});
  const b2 = box(g, 60, 190, 300, 52, "#141b23", C.blue);
  const t2 = TX(g, 80, 212, "SummEval: graded expert scores", {fill: C.ink, "font-size": 14});
  const r2 = TX(g, 80, 232, "consistent only if ALL give top score", {fill: C.sub, "font-size": 12});
  const b3 = box(g, 60, 260, 300, 52, "#141b23", C.blue);
  const t3 = TX(g, 80, 282, "BEGIN: entailment labels", {fill: C.ink, "font-size": 14});
  const r3 = TX(g, 80, 302, "entailment = consistent, rest = not", {fill: C.sub, "font-size": 12});
  const big = box(g, 60, 330, 300, 52, "#141b23", C.line);
  const bt = TX(g, 80, 361, "+ 8 more sets: 671 to 63,054 examples", {fill: C.sub, "font-size": 12});
  const a1 = arrow(g, 365, 250, 470, 250, C.teal);
  const out = box(g, 478, 190, 400, 120, "#10231d", C.teal);
  const o1 = TX(g, 678, 226, "one format: (target, grounding)", {"text-anchor": "middle", fill: C.ink, "font-size": 16});
  const o2 = TX(g, 678, 252, "one binary label: consistent / not", {"text-anchor": "middle", fill: C.teal, "font-size": 15});
  const o3 = TX(g, 678, 280, "practical use = a binary decision", {"text-anchor": "middle", fill: C.sub, "font-size": 12});
  els.push([b1, 0.04], [t1, 0.04], [r1, 0.04], [b2, 0.14], [t2, 0.14], [r2, 0.14],
           [b3, 0.24], [t3, 0.24], [r3, 0.24], [big, 0.34], [bt, 0.34],
           [a1, 0.48], [out, 0.58], [o1, 0.58], [o2, 0.66], [o3, 0.74]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Judge each metric per example, not per system", "every metric becomes an inconsistency detector", function (g) {
  const els = [];
  const b1 = box(g, 70, 140, 250, 64, "#141b23", C.blue);
  const t1 = TX(g, 195, 167, "target text", {"text-anchor": "middle", fill: C.ink, "font-size": 15});
  const r1 = TX(g, 195, 189, "e.g. a model summary", {"text-anchor": "middle", fill: C.sub, "font-size": 12});
  const b2 = box(g, 70, 230, 250, 64, "#141b23", C.blue);
  const t2 = TX(g, 195, 257, "grounding text", {"text-anchor": "middle", fill: C.ink, "font-size": 15});
  const r2 = TX(g, 195, 279, "the source it must match", {"text-anchor": "middle", fill: C.sub, "font-size": 12});
  const a1 = arrow(g, 325, 172, 400, 240, C.sub);
  const a2 = arrow(g, 325, 262, 400, 262, C.sub);
  const met = box(g, 405, 200, 230, 100, "#141b23", C.orange);
  const m1 = TX(g, 520, 232, "metric", {"text-anchor": "middle", fill: C.orange, "font-size": 16});
  const m2 = TX(g, 520, 258, "NLI, QG-QA, BARTScore,", {"text-anchor": "middle", fill: C.sub, "font-size": 12});
  const m3 = TX(g, 520, 278, "BERTScore, F1, ...", {"text-anchor": "middle", fill: C.sub, "font-size": 12});
  const a3 = arrow(g, 640, 250, 715, 250, C.sub);
  const sc = box(g, 720, 210, 170, 80, "#10231d", C.teal);
  const s1 = TX(g, 805, 242, "score", {"text-anchor": "middle", fill: C.teal, "font-size": 15});
  const s2 = TX(g, 805, 266, "per example", {"text-anchor": "middle", fill: C.sub, "font-size": 12});
  const a4 = arrow(g, 805, 295, 805, 345, C.sub);
  const auc = box(g, 640, 350, 320, 60, "#10231d", C.teal);
  const aucT = TX(g, 800, 376, "ROC AUC: inconsistent scored", {"text-anchor": "middle", fill: C.teal, "font-size": 14});
  const aucT2 = TX(g, 800, 396, "above consistent - no threshold", {"text-anchor": "middle", fill: C.teal, "font-size": 14});
  const note = TX(g, 70, 450, "12 metrics x 11 datasets, all on shared examples: fair, threshold-free ranking", {fill: C.sub, "font-size": 13});
  els.push([b1, 0.04], [t1, 0.04], [r1, 0.04], [b2, 0.12], [t2, 0.12], [r2, 0.12],
           [a1, 0.24], [a2, 0.24], [met, 0.32], [m1, 0.32], [m2, 0.32], [m3, 0.32],
           [a3, 0.46], [sc, 0.54], [s1, 0.54], [s2, 0.54], [a4, 0.64], [auc, 0.72], [aucT, 0.72], [aucT2, 0.72], [note, 0.86]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("The leaderboard: two families run away", "average ROC AUC across datasets (x100)", function (g) {
  const els = [];
  const rows = [
    ["ANLI (NLI, T5-11B)", 81.5, C.teal],
    ["SummaC SCZS (NLI)", 81.4, C.teal],
    ["Q2 (QG-QA)", 80.7, C.blue],
    ["BARTScore", 72.2, C.orange],
    ["token F1", 63.8, C.red]
  ];
  const y0 = 140;
  rows.forEach(function (r, i) {
    const y = y0 + i * 58;
    const lab = TX(g, 70, y + 24, r[0], {fill: C.ink, "font-size": 14});
    const bar = box(g, 300, y, Math.round(r[1] * 5.6), 34, "#141b23", r[2]);
    const val = TX(g, 300 + r[1] * 5.6 + 12, y + 24, r[1].toFixed(1), {fill: r[2], "font-size": 15});
    els.push([lab, 0.06 + i * 0.1], [bar, 0.1 + i * 0.1], [val, 0.16 + i * 0.1]);
  });
  const cap = TX(g, 300, 452, "large-scale NLI and question-answering beat everything else by ~9 points", {fill: C.sub, "font-size": 13});
  els.push([cap, 0.72]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Average the three best, per example", "they fail on different examples", function (g) {
  const els = [];
  const c1 = chip(g, 90, 150, 190, 54, "Q2  (80.7)", C.blue, 16);
  const c2 = chip(g, 90, 224, 190, 54, "ANLI  (81.5)", C.teal, 16);
  const c3 = chip(g, 90, 298, 190, 54, "SCZS  (81.4)", C.teal, 16);
  const a1 = arrow(g, 290, 177, 400, 240, C.sub);
  const a2 = arrow(g, 290, 251, 400, 251, C.sub);
  const a3 = arrow(g, 290, 325, 400, 262, C.sub);
  const avg = box(g, 405, 210, 200, 82, "#141b23", C.orange);
  const av1 = TX(g, 505, 244, "mean per", {"text-anchor": "middle", fill: C.orange, "font-size": 15});
  const av2 = TX(g, 505, 268, "example", {"text-anchor": "middle", fill: C.orange, "font-size": 15});
  const a4 = arrow(g, 612, 251, 680, 251, C.sub);
  const out = box(g, 685, 200, 200, 102, "#10231d", C.teal);
  const o1 = TX(g, 785, 244, "86.0 avg AUC", {"text-anchor": "middle", fill: C.teal, "font-size": 20});
  const o2 = TX(g, 785, 274, "+4.5 over best", {"text-anchor": "middle", fill: C.sub, "font-size": 13});
  const st = chip(g, 200, 400, 560, 46, "85.2% of ensemble-only wins: exactly two of three members were right", C.blue, 14);
  els.push([c1, 0.05], [c2, 0.13], [c3, 0.21], [a1, 0.32], [a2, 0.32], [a3, 0.32],
           [avg, 0.4], [av1, 0.4], [av2, 0.4], [a4, 0.54], [out, 0.62], [o1, 0.62], [o2, 0.7], [st, 0.82]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Stress tests on the winners", "length, model size, and noisy labels", function (g) {
  const els = [];
  const p1 = box(g, 60, 130, 270, 240, "#141b23", C.blue);
  const h1 = TX(g, 195, 160, "long groundings", {"text-anchor": "middle", fill: C.blue, "font-size": 15});
  const l1 = TX(g, 80, 196, "all 12 metrics degrade", {fill: C.sub, "font-size": 13});
  const l2 = TX(g, 80, 220, "past ~200 tokens", {fill: C.sub, "font-size": 13});
  const l3 = TX(g, 80, 252, "ANLI and Q2 still", {fill: C.teal, "font-size": 13});
  const l4 = TX(g, 80, 274, "hold > 0.825 at 500+", {fill: C.teal, "font-size": 13});
  const p2 = box(g, 350, 130, 260, 240, "#141b23", C.orange);
  const h2 = TX(g, 480, 160, "bigger backbones", {"text-anchor": "middle", fill: C.orange, "font-size": 15});
  const l5 = TX(g, 370, 196, "ANLI 11B vs Large:", {fill: C.sub, "font-size": 13});
  const l6 = TX(g, 370, 220, "+4.7 avg AUC", {fill: C.orange, "font-size": 14});
  const l7 = TX(g, 370, 252, "BLEURT full vs D6: +3.7", {fill: C.sub, "font-size": 13});
  const l8 = TX(g, 370, 276, "BERTScore xl: +1.3", {fill: C.sub, "font-size": 13});
  const p3 = box(g, 630, 130, 270, 240, "#141b23", C.red);
  const h3 = TX(g, 765, 160, "noisy gold labels", {"text-anchor": "middle", fill: C.red, "font-size": 15});
  const l9 = TX(g, 650, 196, "of 80 examples ALL metrics", {fill: C.sub, "font-size": 13});
  const l10 = TX(g, 650, 220, "failed: 35 were mislabeled", {fill: C.red, "font-size": 14});
  const l11 = TX(g, 650, 252, "(vs 10 of 100 random)", {fill: C.sub, "font-size": 13});
  const l12 = TX(g, 650, 284, "metrics can beat the annotators", {fill: C.sub, "font-size": 13});
  const cap = TX(g, 60, 430, "hard failures are as much a data problem as a metric problem", {fill: C.sub, "font-size": 13});
  els.push([p1, 0.04], [h1, 0.04], [l1, 0.08], [l2, 0.08], [l3, 0.14], [l4, 0.14],
           [p2, 0.26], [h2, 0.26], [l5, 0.3], [l6, 0.3], [l7, 0.36], [l8, 0.36],
           [p3, 0.5], [h3, 0.5], [l9, 0.54], [l10, 0.54], [l11, 0.6], [l12, 0.6], [cap, 0.8]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("The headline: ensemble wins", "average ROC AUC, 9 datasets outside VitaminC/FEVER", function (g) {
  const els = [];
  const rows = [
    ["Best single metric (ANLI)", 81.5, C.teal],
    ["Q2 + ANLI + SCZS ensemble", 86.0, C.orange]
  ];
  rows.forEach(function (r, i) {
    const y = 170 + i * 90;
    const lab = TX(g, 90, y - 12, r[0], {fill: C.ink, "font-size": 15});
    const bar = box(g, 90, y, Math.round(r[1] * 7.6), 48, "#141b23", r[2]);
    const val = TX(g, 90 + r[1] * 7.6 + 14, y + 32, r[1].toFixed(1), {fill: r[2], "font-size": 22});
    els.push([lab, 0.06 + i * 0.14], [bar, 0.1 + i * 0.14], [val, 0.2 + i * 0.14]);
  });
  const k1 = chip(g, 90, 380, 250, 46, "best on most datasets", C.teal, 14);
  const k2 = chip(g, 360, 380, 250, 46, "6 significant metric wins", C.blue, 14);
  const k3 = chip(g, 630, 380, 250, 46, "harness released openly", C.orange, 14);
  const take = TX(g, 90, 470, "recipe: large NLI + QG-QA, averaged per example; watch long inputs and label noise", {fill: C.sub, "font-size": 13});
  els.push([k1, 0.5], [k2, 0.58], [k3, 0.66], [take, 0.82]);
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
    TX(svg, 40, 54, "TRUE: One Yardstick for Factuality", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Eleven datasets, twelve metrics, one binary protocol - NAACL 2022", { "font-size": 17, fill: C.sub });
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