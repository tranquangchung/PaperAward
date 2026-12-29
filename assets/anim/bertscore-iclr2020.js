/* BERTScore: Evaluating Text Generation with BERT (ICLR 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/bertscore-iclr2020.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }
  /* schematic gaussian bump, not a measured curve */
  function gaussD(cx, sd, base, amp, x0, x1) {
    var d = "", x;
    for (x = x0; x <= x1; x += 4) {
      var y = base - amp * Math.exp(-((x - cx) * (x - cx)) / (2 * sd * sd));
      d += (d ? " L " : "M ") + x + " " + y.toFixed(1);
    }
    return d;
  }

  /* ---------- scene 1: strings miss meaning ---------- */
  step("n-gram metrics like BLEU and METEOR compare exact strings. Swap 'cold' for the synonym 'freezing' and shared n-grams drop to zero; reorder a sentence and every n-gram breaks. Table 7 shows the reverse trap: in pair 6 both sentences contain 'human dignity of the man' yet convey very different meanings - BERTScore ranks the pair low, SENTBLEU over-rewards the overlap. The fix: match tokens by contextual embedding, not surface form.",
    "Strings miss meaning",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 104, 430, 360, "Two sentences, one overlap", C.ink);
      TX(g1, 80, 166, "Reference:", { "font-size": 13, fill: C.sub });
      var refT = ["the", "weather", "is", "cold", "today"];
      var refW = [40, 72, 32, 48, 56];
      var rx = [80, 126, 204, 242, 296];
      refT.forEach(function (t, i) {
        var matched = (t === "is" || t === "today");
        S("rect", { x: rx[i], y: 178, width: refW[i], height: 30, rx: 8, fill: "none", stroke: matched ? C.teal : C.line, "stroke-width": matched ? 2 : 1.5 }, g1);
        TX(g1, rx[i] + refW[i] / 2, 198, t, { "font-size": 14, fill: matched ? C.teal : C.sub, "text-anchor": "middle" });
      });
      TX(g1, 80, 242, "Candidate:", { "font-size": 13, fill: C.sub });
      var candT = ["it", "is", "freezing", "today"];
      var candW = [32, 32, 80, 56];
      var cx = [80, 118, 156, 242];
      candT.forEach(function (t, i) {
        var matched = (t === "is" || t === "today");
        S("rect", { x: cx[i], y: 254, width: candW[i], height: 30, rx: 8, fill: "none", stroke: matched ? C.teal : C.line, "stroke-width": matched ? 2 : 1.5 }, g1);
        TX(g1, cx[i] + candW[i] / 2, 274, t, { "font-size": 14, fill: matched ? C.teal : C.sub, "text-anchor": "middle" });
      });
      TX(g1, 80, 324, "exact overlap: 'is' and 'today' only", { "font-size": 13.5, fill: C.teal });
      TX(g1, 80, 350, "'cold' vs 'freezing': synonyms, zero shared n-grams", { "font-size": 12.5, fill: C.dim });
      TX(g1, 80, 372, "any reorder breaks every n-gram", { "font-size": 12.5, fill: C.dim });
      TX(g1, 80, 416, "BLEU / METEOR / ROUGE count these strings", { "font-size": 12.5, fill: C.dim });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 510, 104, 390, 360, "Why string metrics fail", C.ink);
      TX(g2, 534, 176, "BLEU / METEOR compare exact n-grams", { "font-size": 14, fill: C.sub });
      TX(g2, 534, 204, "synonym swap -> score drops to 0", { "font-size": 13.5, fill: C.ink });
      TX(g2, 534, 228, "word reorder -> n-grams break", { "font-size": 13.5, fill: C.ink });
      TX(g2, 534, 264, "Table 7, pair 6: 'human dignity of the", { "font-size": 12.5, fill: C.dim });
      TX(g2, 534, 284, "man' in both sentences, yet the two", { "font-size": 12.5, fill: C.dim });
      TX(g2, 534, 304, "sentences convey very different meaning", { "font-size": 12.5, fill: C.dim });
      TX(g2, 534, 346, "Fix: match tokens by CONTEXT,", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(g2, 534, 368, "not by surface form", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(g2, 534, 412, "frozen BERT embeddings, no task training", { "font-size": 12.5, fill: C.dim });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.45));
        g2.setAttribute("opacity", ease((t - 0.35) / 0.4));
      };
    });

  /* ---------- scene 2: embed, match greedily, average ---------- */
  step("BERTScore embeds both sentences with a frozen BERT and builds a token-by-token cosine matrix (Figure 1). Each reference token keeps its most similar candidate token - greedy matching - and recall is the average of those best matches: (0.713+0.515+0.858+0.796+0.913)/5 = 0.759. Optional idf weighting makes rare tokens count more (about 0.753 here); precision matches each candidate token back, and F1 combines both. A rescaling step subtracts the no-knowledge baseline b.",
    "Embed, match, average",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 104, 540, 360, "Token similarity matrix (Fig 1)", C.ink);
      TX(g1, 80, 158, "x (reference):", { "font-size": 12.5, fill: C.sub });
      TX(g1, 195, 158, "the weather is cold today", { "font-size": 13.5, fill: C.ink });
      TX(g1, 80, 180, "x-hat (candidate):", { "font-size": 12.5, fill: C.sub });
      TX(g1, 195, 180, "it is freezing today", { "font-size": 13.5, fill: C.ink });
      var cols = ["it", "is", "freezing", "today"];
      var c;
      for (c = 0; c < 4; c++) TX(g1, 182 + c * 64, 214, cols[c], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var rows = [
        ["the", [0.713, 0.597, 0.428, 0.408], 0],
        ["weather", [0.462, 0.393, 0.515, 0.326], 2],
        ["is", [0.435, 0.858, 0.441, 0.441], 1],
        ["cold", [0.479, 0.450, 0.796, 0.343], 2],
        ["today", [0.347, 0.361, 0.307, 0.913], 3]
      ];
      var idf = ["1.27", "7.94", "1.82", "7.90", "8.88"];
      var r, cc;
      for (r = 0; r < 5; r++) {
        var yTop = 222 + r * 34;
        TX(g1, 142, yTop + 21, rows[r][0], { "font-size": 12.5, fill: C.sub, "text-anchor": "end" });
        for (cc = 0; cc < 4; cc++) {
          S("rect", { x: 150 + cc * 64, y: yTop, width: 64, height: 34, fill: C.bg, stroke: C.line }, g1);
          TX(g1, 182 + cc * 64, yTop + 21, rows[r][1][cc].toFixed(3).slice(1), { "font-size": 12, fill: cc === rows[r][2] ? C.ink : C.dim, "text-anchor": "middle" });
        }
        TX(g1, 424, yTop + 21, idf[r], { "font-size": 12.5, "font-weight": 700, fill: C.orange });
      }
      TX(g1, 424, 214, "idf", { "font-size": 12, "font-weight": 700, fill: C.orange });
      var maxCells = [[0, 0], [1, 2], [2, 1], [3, 2], [4, 3]];
      maxCells.forEach(function (m) {
        S("rect", { x: 150 + m[1] * 64, y: 222 + m[0] * 34, width: 64, height: 34, fill: "none", stroke: C.red, "stroke-width": 2 }, g1);
      });
      TX(g1, 80, 418, "red = greedy best match per reference token; mean = 0.759", { "font-size": 12.5, fill: C.dim });
      TX(g1, 80, 440, "idf downweights 'the' (1.27), boosts 'today' (8.88): recall ~ 0.753", { "font-size": 12.5, fill: C.dim });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 620, 104, 280, 360, "The formulas", C.ink);
      TX(g2, 644, 172, "R_BERT: ref token -> best", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(g2, 644, 192, "candidate match; averaged", { "font-size": 12.5, fill: C.sub });
      TX(g2, 644, 228, "P_BERT: cand token -> best", { "font-size": 13, "font-weight": 700, fill: C.blue });
      TX(g2, 644, 248, "reference match; averaged", { "font-size": 12.5, fill: C.sub });
      TX(g2, 644, 284, "F_BERT = 2PR / (P + R)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g2, 644, 320, "idf: weight each match by", { "font-size": 12.5, fill: C.dim });
      TX(g2, 644, 340, "token rarity (Fig 1)", { "font-size": 12.5, fill: C.dim });
      TX(g2, 644, 376, "rescale: (R - b) / (1 - b)", { "font-size": 13, "font-weight": 700, fill: C.orange });
      TX(g2, 644, 396, "b = no-knowledge baseline", { "font-size": 12, fill: C.dim });
      TX(g2, 644, 432, "cosine of BERT token vectors", { "font-size": 12, fill: C.dim });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.45));
        g2.setAttribute("opacity", ease((t - 0.35) / 0.4));
      };
    });

  /* ---------- scene 3: mid layers know best ---------- */
  step("Which BERT layer should provide the embeddings? The paper finds intermediate layers give more effective representations for semantic tasks (Section 3, Figure 3, WMT16 to-English). Table 8 confirms the best layer is never the last: 9/12 for bert-base, 18/24 for bert-large, 10/12 for roberta-base, 17/24 for roberta-large, 9/12 for mBERT, 8/12 for the Chinese BERT.",
    "Mid layers know best",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 104, 430, 360, "Correlation vs layer (schematic)", C.ink);
      S("line", { x1: 100, y1: 420, x2: 462, y2: 420, stroke: C.line }, g1);
      S("line", { x1: 100, y1: 420, x2: 100, y2: 164, stroke: C.line }, g1);
      var curve = S("path", { d: "M 105 408 C 200 396, 280 224, 350 204 C 402 190, 432 286, 456 404", fill: "none", stroke: C.teal, "stroke-width": 3 }, g1);
      curve.setAttribute("stroke-dasharray", 700);
      var lab = S("g", { opacity: 0 }, g1);
      TX(lab, 350, 176, "peak: intermediate layers", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(lab, 424, 330, "final layers:", { "font-size": 12.5, fill: C.red, "text-anchor": "middle" });
      TX(lab, 424, 348, "sharp drop", { "font-size": 12.5, fill: C.red, "text-anchor": "middle" });
      TX(lab, 116, 156, "correlation with humans", { "font-size": 12.5, fill: C.dim });
      TX(lab, 281, 444, "BERT layer depth ->", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 510, 104, 390, 360, "Table 8: best layer", C.ink);
      var rows = [
        ["bert-base", "9 / 12"],
        ["bert-large", "18 / 24"],
        ["roberta-base", "10 / 12"],
        ["roberta-large", "17 / 24"],
        ["mBERT", "9 / 12"],
        ["chinese BERT", "8 / 12"]
      ];
      rows.forEach(function (r, i) {
        var y = 178 + i * 38;
        TX(g2, 534, y, r[0], { "font-size": 13.5, fill: C.sub });
        TX(g2, 876, y, r[1], { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "end" });
      });
      TX(g2, 534, 420, "in every model the best layer is not the last", { "font-size": 12.5, fill: C.dim });
      TX(g2, 534, 442, "layer 0 = BPE embeddings (Fig 3)", { "font-size": 12.5, fill: C.teal });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.4));
        var w = ease((t - 0.15) / 0.5);
        curve.setAttribute("stroke-dashoffset", (700 * (1 - w)).toFixed(0));
        lab.setAttribute("opacity", ease((t - 0.5) / 0.3));
        g2.setAttribute("opacity", ease((t - 0.35) / 0.4));
      };
    });

  /* ---------- scene 4: MT ranks follow humans ---------- */
  step("How well does each metric rank system outputs the way humans do? On WMT segment-level quality (Table 4, Kendall tau, en-De to-English): F_BERT 0.550 beats BLEU 0.415 and YiSi-1 0.488; idf weighting ties at 0.550. The gap widens on harder pairs - en-Turkish to-English: BLEU 0.145 vs F_BERT-idf 0.296. At the system level, en-De Pearson correlation reaches 0.999 vs 0.971 for BLEU.",
    "MT ranks follow humans",
    function (g) {
      panel(g, 60, 104, 840, 360, "Segment Kendall, en-De to-English (Table 4)", C.ink);
      var rows = [
        { n: "ITER", v: 0.396, c: C.red },
        { n: "BLEU", v: 0.415, c: C.red },
        { n: "YiSi-1", v: 0.488, c: C.sub },
        { n: "R_BERT", v: 0.546, c: C.blue },
        { n: "F_BERT", v: 0.550, c: C.teal },
        { n: "F_BERT(idf)", v: 0.550, c: C.teal }
      ];
      var x0 = 250, sc = 880, bars = [];
      rows.forEach(function (r, i) {
        var y = 168 + i * 42;
        TX(g, 80, y + 15, r.n, { "font-size": 13.5, fill: C.sub });
        bars.push({ el: S("rect", { x: x0, y: y, width: 0, height: 16, rx: 4, fill: r.c }, g), w: r.v * sc, v: r.v.toFixed(3) });
      });
      var vals = bars.map(function (b) {
        return { el: TX(g, x0, 0, "", { "font-size": 11.5, "font-weight": 700 }), b: b };
      });
      TX(g, 80, 436, "en-Tr to-English: BLEU 0.145 vs F_BERT(idf) 0.296 - bigger gap on harder pairs", { "font-size": 12.5, fill: C.dim });
      TX(g, 80, 456, "system-level en-De: F_BERT 0.999 vs BLEU 0.971 (Pearson)", { "font-size": 12.5, fill: C.dim });
      return function (t) {
        var w = ease(t / 0.6);
        for (var i = 0; i < bars.length; i++) {
          bars[i].el.setAttribute("width", Math.max(bars[i].w * w, 2).toFixed(1));
        }
        for (var j = 0; j < vals.length; j++) {
          var b = vals[j].b;
          if (w <= 0.85) { vals[j].el.textContent = ""; continue; }
          vals[j].el.setAttribute("x", (x0 + b.w - 8).toFixed(1));
          vals[j].el.setAttribute("y", (parseFloat(b.el.getAttribute("y")) + 12).toFixed(1));
          vals[j].el.setAttribute("text-anchor", "end");
          vals[j].el.setAttribute("fill", "#0e1217");
          vals[j].el.textContent = b.v;
        }
      };
    });

  /* ---------- scene 5: word swaps ---------- */
  step("Paraphrase identification exposes the difference (Table 6, AUC). On QQP - ordinary duplicate questions - BLEU reaches 0.707 and F_BERT(idf) 0.777. On PAWS-QQP, built from word swaps that flip meaning, string metrics slide toward chance: BLEU 0.527, METEOR 0.532. BERTScore holds up: 0.685 unweighted, 0.693 with idf. A BERT classifier trained on QQP reaches 0.963 on QQP but 0.351 on PAWS-QQP; BERTScore needs no training for this task.",
    "Word swaps: BERTScore holds",
    function (g) {
      panel(g, 60, 104, 840, 360, "Paraphrase detection AUC (Table 6)", C.ink);
      TX(g, 660, 134, "teal = QQP    red = PAWS-QQP", { "font-size": 13, fill: C.sub });
      var rows = [
        { n: "BLEU", q: 0.707, p: 0.527 },
        { n: "METEOR", q: 0.755, p: 0.532 },
        { n: "BEER", q: 0.741, p: 0.564 },
        { n: "EED", q: 0.743, p: 0.611 },
        { n: "F_BERT", q: 0.761, p: 0.685 },
        { n: "F_BERT(idf)", q: 0.777, p: 0.693 },
        { n: "BERT+QQP", q: 0.963, p: 0.351 }
      ];
      var base = 396, sc = 210, gw = 110, x0 = 105;
      S("line", { x1: 90, y1: base, x2: 880, y2: base, stroke: C.line }, g);
      var bars = [], vals = [];
      rows.forEach(function (r, i) {
        var gx = x0 + i * gw;
        TX(g, gx + 39, 418, r.n, { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
        bars.push({ el: S("rect", { x: gx, y: base, width: 36, height: 0, rx: 3, fill: C.teal }, g), h: r.q * sc });
        bars.push({ el: S("rect", { x: gx + 42, y: base, width: 36, height: 0, rx: 3, fill: C.red }, g), h: r.p * sc });
        vals.push({ el: TX(g, gx + 18, base, "", { "font-size": 10.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }), v: r.q.toFixed(3), h: r.q * sc });
        vals.push({ el: TX(g, gx + 60, base, "", { "font-size": 10.5, "font-weight": 700, fill: C.red, "text-anchor": "middle" }), v: r.p.toFixed(3), h: r.p * sc });
      });
      TX(g, 80, 448, "PAWS flips meaning with word order; string metrics slide to near chance (0.5 = random)", { "font-size": 12.5, fill: C.dim });
      return function (t) {
        var w = ease(t / 0.6);
        for (var i = 0; i < bars.length; i++) {
          var h = bars[i].h * w;
          bars[i].el.setAttribute("height", h.toFixed(1));
          bars[i].el.setAttribute("y", (base - h).toFixed(1));
        }
        for (var j = 0; j < vals.length; j++) {
          if (w <= 0.85) { vals[j].el.textContent = ""; continue; }
          vals[j].el.setAttribute("y", (base - vals[j].h - 5).toFixed(1));
          vals[j].el.textContent = vals[j].v;
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("The headline across three tasks where string metrics fail. Machine translation en-De: segment Kendall 0.550 vs BLEU 0.415. Image captioning COCO: recall with idf 0.917 where BLEU scores -0.019 - BLEU's correlation with human judgments is -0.019 on this set. PAWS-QQP: 0.693 vs 0.527. One frozen-model metric, no task training, and fast: 192.5 candidate-reference pairs per second on a GTX-1080Ti.",
    "One metric, three tasks",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 104, 270, 300, "Machine translation", C.ink);
      TX(g1, 195, 168, "segment Kendall, en-De", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g1, 195, 232, "0.550", { "font-size": 42, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g1, 195, 258, "F_BERT", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g1, 195, 298, "vs BLEU 0.415", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      TX(g1, 195, 342, "en-Tr: 0.296 vs 0.145", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(g1, 195, 362, "(F_BERT-idf vs BLEU)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 345, 104, 270, 300, "Image captioning", C.ink);
      TX(g2, 480, 168, "COCO M1, recall", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g2, 480, 232, "0.917", { "font-size": 42, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g2, 480, 258, "R_BERT(idf)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g2, 480, 298, "vs BLEU -0.019", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      TX(g2, 480, 342, "n-gram metrics can", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(g2, 480, 362, "go negative", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });

      var g3 = S("g", { opacity: 0 }, g);
      panel(g3, 630, 104, 270, 300, "Paraphrase swaps", C.ink);
      TX(g3, 765, 168, "PAWS-QQP AUC", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g3, 765, 232, "0.693", { "font-size": 42, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g3, 765, 258, "F_BERT(idf)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g3, 765, 298, "vs BLEU 0.527", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      TX(g3, 765, 342, "word swaps that flip", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(g3, 765, 362, "meaning: still ranks", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });

      var cnt = makeCounters(g, [
        { x: 150, label: "COCO M1 recall", c: C.teal },
        { x: 390, label: "MT Kendall F_BERT", c: C.blue },
        { x: 630, label: "PAWS AUC F(idf)", c: C.purple },
        { x: 855, label: "pairs / sec", c: C.orange }
      ]);
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        g2.setAttribute("opacity", ease((t - 0.25) / 0.35));
        g3.setAttribute("opacity", ease((t - 0.5) / 0.35));
        cnt.set(["0.917", "0.550", "0.693", "192.5"]);
        cnt.hide(ease((t - 0.7) / 0.3));
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Strings miss meaning", "Embed, match, average", "Mid layers know best", "MT ranks follow humans", "Word swaps: BERTScore holds", "One metric, three tasks"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  BERTScore: Evaluating Text Generation with BERT (Zhang, Kishore, Wu, Weinberger, Artzi, ICLR 2020)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();