/* Text Meets Knowledge Base Vectors — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/jointemb-textkb-emnlp2015.js"></script>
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
  S("line", {x1: x1, y1: y1, x2: x2 - 6, y2: y2, stroke: col, "stroke-width": 2}, grp);
  S("polygon", {points: (x2 - 8) + "," + (y2 - 4) + " " + x2 + "," + y2 + " " + (x2 - 8) + "," + (y2 + 4),
    fill: col}, grp);
  return grp;
}
function flatify(els) {
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return flat;
}

step("The task: fill the hole in the KB", "FB15k-237 link prediction — rank entities for a partially known triple", function (g) {
  const els = [];
  const ents = [[70, "Barack Obama"], [390, "Honolulu"], [710, "United States"]];
  ents.forEach((e, i) => {
    els.push([box(g, e[0], 130, 180, 54, "#141b23", C.blue), 0.04 + i * 0.06]);
    els.push([TX(g, e[0] + 90, 162, e[1], {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.04 + i * 0.06]);
  });
  els.push([arrow(g, 250, 157, 386, 157, C.teal), 0.18]);
  els.push([TX(g, 318, 146, "place_of_birth", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.18]);
  els.push([arrow(g, 570, 157, 706, 157, C.teal), 0.22]);
  els.push([TX(g, 638, 146, "city_of", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.22]);
  els.push([S("line", {x1: 250, y1: 230, x2: 706, y2: 230, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "7 6"}, g), 0.3]);
  els.push([TX(g, 478, 220, "nationality — not in the KB:  rank 14,541 entities", {"text-anchor": "middle", fill: C.red, "font-size": 13}), 0.3]);
  els.push([chip(g, 70, 268, 820, 40, "metrics: MRR (mean reciprocal rank) and HITS@10 — filtered protocol, other true fillers removed", C.sub, 13), 0.42]);
  els.push([chip(g, 70, 322, 260, 38, "237 relations", C.ink, 14), 0.5]);
  els.push([chip(g, 350, 322, 260, 38, "14,541 entities", C.ink, 14), 0.54]);
  els.push([chip(g, 630, 322, 260, 38, "272k train triples", C.ink, 14), 0.58]);
  els.push([TX(g, 70, 408, "The KB is famous for being incomplete. The missing edge may live on the web.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.68]);
  els.push([TX(g, 70, 436, "Query: (e_s, r, ?) or (?, r, e_o). Score every entity; the truth should rank near the top.", {fill: C.sub, "font-size": 13}), 0.78]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Why text: mentions are gold, but rare", "A sentence can carry a relation the KB never recorded", function (g) {
  const els = [];
  els.push([box(g, 60, 112, 840, 86, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 80, 140, "ClueWeb12:", {fill: C.dim, "font-size": 12}), 0.08]);
  els.push([TX(g, 80, 168, "Barack Obama is the 44th and current President of the United States", {fill: C.ink, "font-size": 15}), 0.08]);
  els.push([TX(g, 80, 190, "Freebase mention annotations link the pair to a relation", {fill: C.dim, "font-size": 12}), 0.12]);
  els.push([box(g, 60, 220, 265, 116, "#141b23", C.red), 0.2]);
  els.push([TX(g, 192, 250, "0.1%  ->  5.0%", {"text-anchor": "middle", fill: C.red, "font-size": 22, "font-weight": 700}), 0.22]);
  els.push([TX(g, 192, 276, "chance a random pair shares a relation,", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.26]);
  els.push([TX(g, 192, 294, "once either entity is mentioned", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.26]);
  els.push([TX(g, 192, 320, "a fifty-fold increase", {"text-anchor": "middle", fill: C.red, "font-size": 13, "font-weight": 700}), 0.3]);
  els.push([box(g, 348, 220, 265, 116, "#141b23", C.orange), 0.34]);
  els.push([TX(g, 480, 250, "237 vs 2.7M", {"text-anchor": "middle", fill: C.orange, "font-size": 22, "font-weight": 700}), 0.36]);
  els.push([TX(g, 480, 276, "KB relations vs textual ones mined", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.4]);
  els.push([TX(g, 480, 294, "from 37M patterns, after pruning", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.4]);
  els.push([TX(g, 480, 320, "no vector per relation can be learned", {"text-anchor": "middle", fill: C.orange, "font-size": 11, "font-weight": 700}), 0.44]);
  els.push([box(g, 636, 220, 264, 116, "#141b23", C.teal), 0.48]);
  els.push([TX(g, 768, 250, "40.5% / 26.6% / 28.1%", {"text-anchor": "middle", fill: C.teal, "font-size": 16, "font-weight": 700}), 0.5]);
  els.push([TX(g, 768, 276, "of train / val / test KB triples", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.54]);
  els.push([TX(g, 768, 294, "have a textual relation for their pair", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.54]);
  els.push([TX(g, 768, 320, "only 18.4% of val mentions seen in train", {"text-anchor": "middle", fill: C.teal, "font-size": 11, "font-weight": 700}), 0.58]);
  els.push([TX(g, 60, 380, "Text is a spotlight on pairs that already matter — not a global index.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.7]);
  els.push([TX(g, 60, 410, "And the patterns are noisy: a mention is a hint, not evidence.", {fill: C.sub, "font-size": 13}), 0.8]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Three scorers, one shared vector space", "KB-only latent-feature models — entities and relations become vectors", function (g) {
  const els = [];
  const cols = [
    [60, "F", "f = v(r)T v(es, eo)", "one vector per relation AND per pair", "KN^2e + KNr  ~  2.2B if all pairs", C.red],
    [360, "E", "f = v(rs)T v(es) + v(ro)T v(eo)", "direction-split relation vectors", "KNe + 2KNr", C.orange],
    [660, "DISTMULT", "f = v(r)T ( v(es) o v(eo) )", "relation weights an element-wise product", "KNe + KNr", C.teal],
  ];
  cols.forEach((c, i) => {
    els.push([box(g, c[0], 112, 260, 190, "#141b23", c[5]), 0.04 + i * 0.08]);
    els.push([TX(g, c[0] + 18, 140, c[1], {fill: c[5], "font-size": 16, "font-weight": 700}), 0.04 + i * 0.08]);
    els.push([TX(g, c[0] + 18, 172, c[2], {fill: C.ink, "font-size": 12}), 0.1 + i * 0.08]);
    els.push([TX(g, c[0] + 18, 200, c[3], {fill: C.sub, "font-size": 11}), 0.16 + i * 0.08]);
    els.push([TX(g, c[0] + 18, 228, c[4], {fill: C.dim, "font-size": 11}), 0.22 + i * 0.08]);
  });
  els.push([chip(g, 60, 322, 860, 40, "KB-only leaders: DISTMULT 35.7 MRR / 52.3 HITS@10, and E+DISTMULT 37.3 / 55.2", C.teal, 14), 0.5]);
  els.push([TX(g, 60, 400, "Every scorer needs a vector per relation — including the 2.7M textual ones.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.62]);
  els.push([TX(g, 60, 428, "Stored per-relation vectors would be trained on a handful of triples each. Dead end.", {fill: C.sub, "font-size": 13}), 0.72]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("CONV: compose the vector on the fly", "A CNN over a lexicalized dependency path replaces 2.7M stored relation vectors", function (g) {
  const els = [];
  const toks = [[90, "SUBJECT"], [230, "president"], [380, "of"], [510, "OBJECT"]];
  toks.forEach((tk, i) => {
    els.push([box(g, tk[0], 120, 120, 44, i === 0 || i === 3 ? "#1a222c" : "#241b2c", i === 0 || i === 3 ? C.dim : C.red), 0.04 + i * 0.05]);
    els.push([TX(g, tk[0] + 60, 147, tk[1], {"text-anchor": "middle", fill: i === 0 || i === 3 ? C.sub : C.ink, "font-size": 13}), 0.04 + i * 0.05]);
  });
  els.push([arrow(g, 214, 130, 232, 130, C.teal), 0.2]);
  els.push([TX(g, 223, 116, "nsubj", {"text-anchor": "middle", fill: C.teal, "font-size": 10}), 0.2]);
  els.push([arrow(g, 354, 130, 376, 130, C.teal), 0.22]);
  els.push([TX(g, 365, 116, "of", {"text-anchor": "middle", fill: C.teal, "font-size": 10}), 0.22]);
  els.push([arrow(g, 484, 130, 506, 130, C.teal), 0.24]);
  els.push([TX(g, 495, 116, "obj", {"text-anchor": "middle", fill: C.teal, "font-size": 10}), 0.24]);
  els.push([S("rect", {x: 222, y: 110, width: 286, height: 64, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5"}, g), 0.32]);
  els.push([TX(g, 365, 192, "window of 3", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.32]);
  els.push([box(g, 170, 268, 320, 44, "#141b23", C.blue), 0.4]);
  els.push([TX(g, 330, 295, "v = V e   (words and arc labels)", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.4]);
  els.push([arrow(g, 365, 200, 365, 262, C.sub), 0.44]);
  els.push([box(g, 560, 268, 340, 44, "#141b23", C.blue), 0.48]);
  els.push([TX(g, 730, 288, "h = tanh(W-1 v(i-1) + W0 v(i)", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.48]);
  els.push([TX(g, 730, 304, "+ W1 v(i+1) + b)", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.5]);
  els.push([arrow(g, 490, 290, 556, 290, C.sub), 0.52]);
  els.push([chip(g, 560, 336, 340, 44, "r = max { h }  ->  one relation vector", C.teal, 14), 0.58]);
  els.push([arrow(g, 730, 312, 730, 332, C.teal), 0.6]);
  els.push([TX(g, 60, 412, "founded by and co-founded with share fragments: one CNN scores them both.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.7]);
  els.push([TX(g, 60, 440, "Plugs into any base model: CONV-F, CONV-E, CONV-DISTMULT, or pairings.", {fill: C.sub, "font-size": 13}), 0.8]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Train against 200 sampled negatives", "A softmax per triple, both directions, with a trust dial on the text", function (g) {
  const els = [];
  els.push([box(g, 60, 112, 400, 150, "#141b23", C.teal), 0.04]);
  els.push([TX(g, 80, 140, "true triple", {fill: C.teal, "font-size": 14, "font-weight": 700}), 0.08]);
  els.push([TX(g, 80, 168, "(Barack Obama, president, United States)", {fill: C.ink, "font-size": 12}), 0.1]);
  els.push([box(g, 500, 112, 400, 150, "#141b23", C.red), 0.16]);
  els.push([TX(g, 520, 140, "200 type-consistent negatives", {fill: C.red, "font-size": 14, "font-weight": 700}), 0.2]);
  els.push([TX(g, 520, 168, "sampled wrong entities per triple", {fill: C.sub, "font-size": 12}), 0.22]);
  els.push([TX(g, 520, 192, "scores compete through a softmax", {fill: C.sub, "font-size": 12}), 0.26]);
  els.push([TX(g, 520, 216, "full 14,541-way softmax is unaffordable", {fill: C.dim, "font-size": 11}), 0.3]);
  els.push([chip(g, 60, 286, 840, 40, "both directions:  -log p(eo | es, r)  and  -log p(es | eo, r)", C.ink, 13), 0.38]);
  els.push([chip(g, 60, 340, 840, 44, "L = L_KB + tau * L_text + lambda * ||Theta||^2      (tau = 0.25, lambda = 1, RProp)", C.orange, 14), 0.48]);
  els.push([TX(g, 60, 420, "tau is the trust dial: text is noisy, so it gets a smaller vote than KB triples.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.62]);
  els.push([TX(g, 60, 448, "tau = 1 hurts (val MRR 39.6 vs 40.4); E alone wants tau = 0.", {fill: C.sub, "font-size": 13}), 0.72]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Headline: text + composition wins", "Test MRR on FB15k-237 — overall and on triples that actually have mentions", function (g) {
  const els = [];
  const base = 340, scale = 4.4;
  const bars = [
    [150, 37.3, "E+DISTMULT", "KB only", C.dim],
    [350, 37.7, "E+DISTMULT", "+ text, atomic", C.orange],
    [550, 40.1, "CONV-E+CONV-DISTMULT", "+ text, composed", C.teal],
  ];
  bars.forEach((b, i) => {
    els.push([S("rect", {x: b[0], y: base - b[1] * scale, width: 130, height: b[1] * scale, rx: 6, fill: b[4]}, g), 0.04 + i * 0.08]);
    els.push([TX(g, b[0] + 65, base - b[1] * scale - 8, b[1].toFixed(1), {"text-anchor": "middle", fill: b[4], "font-size": 15, "font-weight": 700}), 0.08 + i * 0.08]);
    els.push([TX(g, b[0] + 65, base + 20, b[2], {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.1 + i * 0.08]);
    els.push([TX(g, b[0] + 65, base + 36, b[3], {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.12 + i * 0.08]);
  });
  S("line", {x1: 100, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2}, g);
  els.push([box(g, 60, 396, 400, 62, "#141b23", C.teal), 0.4]);
  els.push([TX(g, 80, 420, "best model:  40.1 MRR / 58.1 HITS@10", {fill: C.teal, "font-size": 14, "font-weight": 700}), 0.44]);
  els.push([TX(g, 80, 444, "vs 37.7 / 55.7 for atomic E+DISTMULT", {fill: C.sub, "font-size": 12}), 0.48]);
  els.push([box(g, 500, 396, 400, 62, "#141b23", C.red), 0.54]);
  els.push([TX(g, 520, 420, "with mentions:  28.9 -> 33.9 MRR", {fill: C.red, "font-size": 14, "font-weight": 700}), 0.58]);
  els.push([TX(g, 520, 444, "+5.0 where the textual evidence actually lives", {fill: C.sub, "font-size": 12}), 0.62]);
  els.push([TX(g, 100, 130, "Composition beats storage: +2.4 MRR overall, +5.0 with mentions.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.72]);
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
    TX(svg, 40, 54, "Text Meets Knowledge Base Vectors", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Representing Text for Joint Embedding of Text and Knowledge Bases — EMNLP 2015", { "font-size": 17, fill: C.sub });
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