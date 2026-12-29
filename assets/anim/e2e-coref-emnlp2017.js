/* Coreference Without a Parser — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/e2e-coref-emnlp2017.js"></script>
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

step("The task: who is 'the company'?", "Coreference resolution on the CoNLL-2012 / OntoNotes benchmark", function (g) {
  const els = [];
  els.push([box(g, 60, 116, 840, 92, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 80, 146, "General Electric said the Postal Service contacted the company", {fill: C.ink, "font-size": 17}), 0.06]);
  els.push([box(g, 80, 162, 134, 30, "none", C.teal), 0.12]);
  els.push([TX(g, 147, 182, "General Electric", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.12]);
  els.push([box(g, 616, 162, 114, 30, "none", C.orange), 0.16]);
  els.push([TX(g, 673, 182, "the company", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.16]);
  els.push([S("path", {d: "M 673 198 Q 480 246 147 198", fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "7 6"}, g), 0.24]);
  els.push([TX(g, 410, 246, "which earlier span does 'the company' refer back to?", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.24]);
  els.push([chip(g, 60, 276, 270, 40, "input: document + speaker/genre tags", C.sub, 13), 0.34]);
  els.push([chip(g, 345, 276, 270, 40, "output: clusters of co-referring spans", C.sub, 13), 0.38]);
  els.push([chip(g, 630, 276, 270, 40, "labels: gold entity clusters, nothing else", C.sub, 13), 0.42]);
  els.push([TX(g, 60, 356, "Every previous system: parse first, propose mentions by hand, then rank.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.54]);
  els.push([TX(g, 60, 386, "This model: score every possible span directly. Nothing else.", {fill: C.teal, "font-size": 15, "font-weight": 700}), 0.62]);
  els.push([TX(g, 60, 420, "A 2802-document training set gives clusters only, so mention detection must be learned too.", {fill: C.sub, "font-size": 13}), 0.72]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Delete the parser, delete the rules", "Why the 2013-2016 pipelines were structurally stuck", function (g) {
  const els = [];
  els.push([box(g, 60, 112, 400, 150, "#141b23", C.red), 0.04]);
  els.push([TX(g, 80, 140, "OLD PIPELINE", {fill: C.red, "font-size": 14, "font-weight": 700}), 0.06]);
  els.push([TX(g, 80, 168, "syntactic parser -> head-word features", {fill: C.ink, "font-size": 12}), 0.1]);
  els.push([TX(g, 80, 192, "hand-written mention detector (rules)", {fill: C.ink, "font-size": 12}), 0.14]);
  els.push([TX(g, 80, 216, "antecedent ranker", {fill: C.ink, "font-size": 12}), 0.18]);
  els.push([TX(g, 80, 244, "parse mistakes cascade; rules are English-only", {fill: C.red, "font-size": 11}), 0.24]);
  els.push([box(g, 500, 112, 400, 150, "#141b23", C.teal), 0.28]);
  els.push([TX(g, 520, 140, "THIS MODEL", {fill: C.teal, "font-size": 14, "font-weight": 700}), 0.3]);
  els.push([TX(g, 520, 168, "no parser, no POS/NER tags, no lexical rules", {fill: C.ink, "font-size": 12}), 0.34]);
  els.push([TX(g, 520, 192, "one neural net over all spans", {fill: C.ink, "font-size": 12}), 0.38]);
  els.push([TX(g, 520, 216, "trained from clusters alone", {fill: C.ink, "font-size": 12}), 0.42]);
  els.push([TX(g, 520, 244, "errors have one source; the model can't inherit", {fill: C.teal, "font-size": 11}), 0.48]);
  els.push([chip(g, 60, 286, 415, 64, ">9% of training mentions thrown away by the old mention detector", C.red, 12), 0.54]);
  els.push([chip(g, 485, 286, 415, 64, "<2% discarded here: only spans wider than 10 words", C.teal, 12), 0.58]);
  els.push([TX(g, 60, 386, "Example: 12 lexicalized regexes just to filter pleonastic 'it' in English parses.", {fill: C.sub, "font-size": 13}), 0.66]);
  els.push([TX(g, 60, 414, "Dropping them means nothing cascades and nothing generalizes badly.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.74]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 1: give every word a context vector", "GloVe + Turian + character CNN, encoded by a bidirectional LSTM", function (g) {
  const els = [];
  const words = ["General", "Electric", "said", "the", "Postal", "Service", "contacted", "the", "company"];
  const w = 92, x0 = 60;
  words.forEach((wd, i) => {
    els.push([box(g, x0 + i * (w + 2), 130, w, 40, "#1a222c", C.dim), 0.04 + i * 0.02]);
    els.push([TX(g, x0 + i * (w + 2) + w / 2, 155, wd, {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.04 + i * 0.02]);
  });
  els.push([arrow(g, 500, 180, 500, 212, C.sub), 0.26]);
  els.push([box(g, 60, 216, 840, 52, "#141b23", C.blue), 0.3]);
  els.push([TX(g, 480, 247, "bidirectional LSTM (200-dim states, per sentence)  ->  x* = [h_forward, h_backward]", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.3]);
  els.push([chip(g, 60, 292, 270, 62, "fixed 300-d GloVe + 50-d Turian vectors", C.sub, 10), 0.4]);
  els.push([chip(g, 345, 292, 270, 62, "char CNN: 8-d chars, windows 3/4/5", C.sub, 10), 0.44]);
  els.push([chip(g, 630, 292, 270, 62, "50 filters each; OOV falls back to CNN", C.sub, 10), 0.48]);
  els.push([TX(g, 60, 392, "Cross-sentence context hurt, so each sentence gets its own LSTM.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.6]);
  els.push([TX(g, 60, 420, "Everything downstream reads only x* — the raw sentence is done.", {fill: C.sub, "font-size": 13}), 0.7]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 2: find the head word with attention", "No parse tree: learned weights pick the words that carry the entity", function (g) {
  const els = [];
  els.push([TX(g, 60, 120, "A fire in a Bangladeshi garment factory has left at least 37 people dead.", {fill: C.ink, "font-size": 15}), 0.04]);
  const span = [[216, "Bangladeshi", 96], [316, "garment", 76], [396, "factory", 66]];
  els.push([S("rect", {x: 212, y: 128, width: 254, height: 30, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5"}, g), 0.1]);
  span.forEach((wd, i) => {
    els.push([box(g, wd[0], 130, wd[2], 26, "#241b2c", C.red), 0.14 + i * 0.06]);
    els.push([TX(g, wd[0] + wd[2] / 2, 148, wd[1], {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.14 + i * 0.06]);
  });
  els.push([arrow(g, 340, 168, 340, 200, C.sub), 0.34]);
  els.push([box(g, 130, 204, 420, 46, "#141b23", C.blue), 0.38]);
  els.push([TX(g, 340, 224, "attention:  alpha_t = w . FFNN(x*_t)  ->  softmax", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.38]);
  els.push([TX(g, 340, 242, "a_{i,t} = exp(alpha_t) / sum_k exp(alpha_k)", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.42]);
  els.push([arrow(g, 560, 227, 616, 227, C.sub), 0.48]);
  els.push([box(g, 620, 204, 280, 46, "#141b23", C.teal), 0.52]);
  els.push([TX(g, 760, 224, "soft head:  x-hat = sum_t a_{i,t} . x_t", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.52]);
  els.push([TX(g, 760, 242, "the model's learned notion of 'head'", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.56]);
  els.push([chip(g, 60, 276, 420, 62, "attends to 'factory' here, to 'fire' in the wider span that links to 'the blaze'", C.orange, 11), 0.62]);
  els.push([chip(g, 495, 276, 405, 62, "top-weighted words match real syntactic heads 68-93% of the time", C.teal, 11), 0.66]);
  els.push([TX(g, 60, 372, "No supervision on heads at all — usefulness for coreference is the only signal.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.74]);
  els.push([TX(g, 60, 400, "And it deliberately attends to non-heads, like the coordinator 'and' for plurality.", {fill: C.sub, "font-size": 13}), 0.82]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});
step("Step 3: one vector per span", "Boundary states + soft head + width = the span representation g", function (g) {
  const els = [];
  els.push([TX(g, 60, 118, "Every span up to 10 words is a candidate mention:", {fill: C.sub, "font-size": 13}), 0.04]);
  const rows = [["General Electric", 96, 138], ["Electric said", 96, 178], ["said the Postal Service", 150, 218], ["the company", 96, 258]];
  rows.forEach((r, i) => {
    els.push([box(g, 60, r[2], r[1] * 4, 32, "#1a222c", C.dim), 0.08 + i * 0.05]);
    els.push([TX(g, 70, r[2] + 21, r[0], {fill: C.ink, "font-size": 13}), 0.08 + i * 0.05]);
  });
  els.push([arrow(g, 500, 200, 556, 200, C.sub), 0.3]);
  els.push([box(g, 560, 138, 340, 152, "#141b23", C.teal), 0.34]);
  els.push([TX(g, 730, 166, "g = [ x*START , x*END ,", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.38]);
  els.push([TX(g, 730, 190, "x-hat-head , phi(width) ]", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.42]);
  els.push([TX(g, 730, 216, "boundaries see context;", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.46]);
  els.push([TX(g, 730, 234, "head sees the entity words;", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.5]);
  els.push([TX(g, 730, 252, "width is a feature", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.54]);
  els.push([chip(g, 60, 316, 420, 44, "generalizes recurrent QA span vectors (boundaries only)", C.sub, 11), 0.6]);
  els.push([chip(g, 495, 316, 405, 44, "one vector feeds pruning AND pairwise scoring", C.teal, 11), 0.64]);
  els.push([TX(g, 60, 396, "Mention detection is no longer a module — it is a score on g.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.72]);
  els.push([TX(g, 60, 424, "The soft head is the piece QA span vectors were missing.", {fill: C.sub, "font-size": 13}), 0.82]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 4: score pairs without scoring all pairs", "Factored score + a dummy anchor fixed at zero", function (g) {
  const els = [];
  els.push([chip(g, 60, 112, 415, 40, "naive: every span vs every span = O(T^4)", C.red, 13), 0.04]);
  els.push([box(g, 60, 172, 415, 96, "#141b23", C.blue), 0.1]);
  els.push([TX(g, 267, 200, "s(i, j) = sm(i) + sm(j) + sa(i, j)", {"text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700}), 0.14]);
  els.push([TX(g, 267, 226, "sm: unary mention score   sa: antecedent score", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.18]);
  els.push([TX(g, 267, 246, "sa reads [g_i, g_j, g_i o g_j, features]", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.22]);
  els.push([box(g, 495, 172, 405, 96, "#141b23", C.orange), 0.28]);
  els.push([TX(g, 697, 200, "s(the company, epsilon) = 0  always", {"text-anchor": "middle", fill: C.orange, "font-size": 15, "font-weight": 700}), 0.32]);
  els.push([TX(g, 697, 226, "softmax picks a real antecedent", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.36]);
  els.push([TX(g, 697, 244, "only when some score is positive;", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.4]);
  els.push([TX(g, 697, 262, "otherwise the model abstains", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.44]);
  els.push([chip(g, 60, 292, 840, 40, "the zero anchor also stops pruning noise: a pruned gold antecedent can only push others DOWN, never up", C.teal, 12), 0.5]);
  els.push([TX(g, 60, 368, "A missing link now has an attributable cause: low mention score, or low antecedent score.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.6]);
  els.push([TX(g, 60, 396, "Interpretability the feature-based pipelines could not offer.", {fill: C.sub, "font-size": 13}), 0.7]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 5: prune greedily, keep the recall", "0.4 spans per word, width <= 10, at most 250 antecedents per span", function (g) {
  const els = [];
  const chips = [
    [60, "L = 10 words max span width"],
    [290, "lambda = 0.4 spans per word"],
    [520, "K = 250 antecedents per span"],
  ];
  chips.forEach((c, i) => {
    els.push([chip(g, c[0], 112, 215, 42, c[1], C.blue, 11), 0.04 + i * 0.05]);
  });
  els.push([TX(g, 440, 188, "accept spans by descending sm, skipping ones that cross an accepted span", {fill: C.sub, "font-size": 11}), 0.2]);
  els.push([arrow(g, 480, 200, 480, 228, C.sub), 0.26]);
  const chart = [[150, 55], [240, 74], [330, 83], [420, 89], [510, 93], [600, 94], [690, 94]];
  els.push([S("line", {x1: 120, y1: 330, x2: 740, y2: 330, stroke: C.line, "stroke-width": 1.5}, g), 0.3]);
  els.push([S("line", {x1: 120, y1: 230, x2: 120, y2: 330, stroke: C.line, "stroke-width": 1.5}, g), 0.3]);
  chart.forEach((pt, i) => {
    const y = 330 - pt[1] * 1.0;
    els.push([S("circle", {cx: pt[0], cy: y, r: 5, fill: C.teal}, g), 0.34 + i * 0.05]);
  });
  els.push([S("polyline", {points: chart.map(p => p[0] + "," + (330 - p[1])).join(" "), fill: "none", stroke: C.teal, "stroke-width": 2}, g), 0.55]);
  els.push([S("circle", {cx: 420, cy: 330 - 89, r: 7, fill: "none", stroke: C.orange, "stroke-width": 2}, g), 0.62]);
  els.push([TX(g, 430, 216, "0.26/word: rule-based detector = 89.2%", {fill: C.orange, "font-size": 11}), 0.62]);
  els.push([TX(g, 130, 224, "recall (%)", {fill: C.dim, "font-size": 10}), 0.3]);
  els.push([TX(g, 700, 348, "spans per word", {fill: C.dim, "font-size": 10}), 0.3]);
  els.push([chip(g, 60, 162, 360, 36, "model at lambda=0.4: 92.7% gold-mention recall", C.teal, 11), 0.7]);
  els.push([TX(g, 60, 386, "Pruning is learned, not hand-set: only gold mentions get positive updates.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.76]);
  els.push([TX(g, 60, 414, "Training maximizes the marginal likelihood of gold antecedents — random pruning self-corrects.", {fill: C.sub, "font-size": 13}), 0.84]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("The headline: end-to-end beats the pipeline", "OntoNotes test set, average F1 of MUC, B3 and CEAF phi-4", function (g) {
  const els = [];
  const bars = [[150, 60.3, "Durrett & Klein 2013"], [270, 64.2, "Wiseman 2016"], [390, 65.7, "Clark & Manning 2016"], [510, 67.2, "e2e single"], [630, 68.8, "e2e ensemble"]];
  bars.forEach((b, i) => {
    const h = (b[1] - 55) * 9;
    const col = i >= 3 ? C.teal : C.dim;
    els.push([S("rect", {x: b[0], y: 330 - h, width: 70, height: h, rx: 4, fill: col}, g), 0.06 + i * 0.07]);
    els.push([TX(g, b[0] + 35, 320 - h, String(b[1]), {"text-anchor": "middle", fill: i >= 3 ? C.teal : C.sub, "font-size": 14, "font-weight": 700}), 0.08 + i * 0.07]);
    els.push([TX(g, b[0] + 35, 350, b[2], {"text-anchor": "middle", fill: C.sub, "font-size": 10}), 0.1 + i * 0.07]);
  });
  els.push([S("line", {x1: 100, y1: 330, x2: 760, y2: 330, stroke: C.line, "stroke-width": 1.5}, g), 0.04]);
  els.push([TX(g, 790, 160, "+1.5 F1", {fill: C.teal, "font-size": 18, "font-weight": 700}), 0.4]);
  els.push([TX(g, 790, 184, "single model", {fill: C.sub, "font-size": 11}), 0.4]);
  els.push([TX(g, 790, 214, "+3.1 F1", {fill: C.teal, "font-size": 18, "font-weight": 700}), 0.46]);
  els.push([TX(g, 790, 238, "5-model ensemble", {fill: C.sub, "font-size": 11}), 0.46]);
  els.push([chip(g, 100, 372, 370, 40, "recall drives the gain: 73.4 vs 70.4 MUC", C.teal, 11), 0.54]);
  els.push([chip(g, 490, 372, 370, 40, "oracle mentions would add +17.5 F1 (Table 3)", C.orange, 11), 0.58]);
  els.push([TX(g, 60, 446, "First coreference model trained with no external resources — and still state of the art.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.66]);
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
    TX(svg, 40, 54, "Coreference Without a Parser", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "End-to-end Neural Coreference Resolution — EMNLP 2017", { "font-size": 17, fill: C.sub });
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