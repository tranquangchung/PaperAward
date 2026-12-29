/* Stanza (ACL 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/stanza-acl2020.js"></script>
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
  /* deterministic PRNG so every visitor sees the same frames */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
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

  /* ============ scene 1 — 66 languages, one pipeline ============ */
  var LANGS = ["English", "French", "German", "Spanish", "Italian", "Portuguese", "Dutch", "Russian",
    "Chinese", "Japanese", "Korean", "Arabic", "Finnish", "Swedish", "Danish", "Norwegian",
    "Czech", "Polish", "Turkish", "Greek", "Hungarian", "Slovenian", "Estonian", "Basque"];

  step("Stanza reads 66 languages with the same neural models.",
    "112 datasets: 100 Universal Dependencies treebanks (66 languages) + 12 named-entity datasets",
    function (g) {
      TX(g, 40, 128, "One sentence in, one sentence out — same models, any of these:", { "font-size": 16, fill: C.sub });
      var chips = [], i, x, y;
      for (i = 0; i < LANGS.length; i++) {
        x = 40 + (i % 8) * 111; y = 150 + Math.floor(i / 8) * 52;
        var r = S("rect", { x: x, y: y, width: 103, height: 38, rx: 8, fill: C.line }, g);
        var t = TX(g, x + 51.5, y + 25, LANGS[i], { "font-size": 14, fill: C.dim, "text-anchor": "middle", "font-weight": 700 });
        chips.push({ r: r, t: t });
      }
      TX(g, 40, 330, "… plus 42 more languages — 100 treebanks in total, all trained with one uniform recipe.",
        { "font-size": 15, fill: C.dim });
      TX(g, 40, 362, "Below: the six neural processors every sentence passes through (next step).",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "languages covered" },
        { x: 480, c: C.blue, label: "UD treebanks (v2.5)" },
        { x: 780, c: C.orange, label: "datasets trained on" }
      ]);
      ctr.set(["66", "100", "112"]);
      return {
        update: function (t) {
          var n = Math.floor(ease(clamp(t * 1.25, 0, 1)) * LANGS.length);
          for (var i = 0; i < chips.length; i++) {
            if (i < n) {
              chips[i].r.setAttribute("fill", UNITS[i % UNITS.length]);
              chips[i].t.setAttribute("fill", "#0e1217");
            } else {
              chips[i].r.setAttribute("fill", C.line);
              chips[i].t.setAttribute("fill", C.dim);
            }
          }
        }
      };
    });

  /* ============ scene 2 — the six processors ============ */
  var PIPE = [
    { name: "Tokenize + split", sub: "char tagging" },
    { name: "MWT expand", sub: "lexicon + seq2seq" },
    { name: "POS + UFeats", sub: "BiLSTM + biaffine" },
    { name: "Lemmatize", sub: "dict + seq2seq" },
    { name: "Parse", sub: "deep biaffine" },
    { name: "NER + objects", sub: "BiLSTM + CRF" }
  ];
  var SENT = "Il y a des hôtels en bas de la rue.";

  step("One sentence travels through six neural processors, left to right.",
    "Each processor uses the previous one's output; all six are neural and trained uniformly",
    function (g) {
      TX(g, 40, 128, "Input text:", { "font-size": 15, fill: C.dim });
      TX(g, 40, 158, SENT, { "font-size": 22, fill: C.ink, "font-weight": 700 });
      var boxes = [], i, x;
      for (i = 0; i < 6; i++) {
        x = 40 + i * 148;
        var r = S("rect", { x: x, y: 200, width: 134, height: 92, rx: 10, fill: C.line, stroke: "#33404e", "stroke-width": 1 }, g);
        TX(g, x + 67, 234, PIPE[i].name, { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + 67, 258, PIPE[i].sub, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        boxes.push(r);
        if (i < 5) S("line", { x1: x + 136, y1: 246, x2: x + 146, y2: 246, stroke: C.dim, "stroke-width": 2 }, g);
      }
      var dot = S("circle", { cx: 40, cy: 180, r: 7, fill: C.teal }, g);
      var trail = S("line", { x1: 40, y1: 180, x2: 40, y2: 180, stroke: C.teal, "stroke-width": 2, opacity: 0.5 }, g);
      TX(g, 40, 330, "Output: tokens, lemmas, UPOS tags, morphological features, dependency arcs, entities,",
        { "font-size": 15, fill: C.dim });
      TX(g, 40, 356, "and semantic objects — all as native Python objects you can query.",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "neural processors" },
        { x: 480, c: C.blue, label: "passes per sentence" },
        { x: 780, c: C.orange, label: "language-specific models" }
      ]);
      ctr.set(["6", "1", "0"]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.2, 0, 1));
          var dx = lerp(40, 856, p);
          dot.setAttribute("cx", dx);
          trail.setAttribute("x2", dx);
          for (var i = 0; i < 6; i++) {
            var on = dx >= 40 + i * 148 + 67;
            boxes[i].setAttribute("fill", on ? "#173a31" : C.line);
            boxes[i].setAttribute("stroke", on ? C.teal : "#33404e");
          }
        }
      };
    });

  /* ============ scene 3 — multi-word tokens ============ */
  step("One surface token can hide two syntactic words — Stanza expands it first.",
    "Figure 2 of the paper: 'des' = de + les in one sentence, a single word in another",
    function (g) {
      TX(g, 40, 126, "Multi-word tokens (MWT), from the paper's French example:", { "font-size": 16, fill: C.sub });
      /* card A: L'Association des Hôtels */
      S("rect", { x: 40, y: 140, width: 560, height: 92, rx: 10, fill: "#131a22", stroke: C.line }, g);
      TX(g, 56, 166, "L'Association des Hôtels", { "font-size": 14, fill: C.dim });
      var tokA = [["L'", 42], ["Association", 108], ["des", 46], ["Hôtels", 72]], xa = 56, i, tw;
      for (i = 0; i < tokA.length; i++) {
        tw = tokA[i][1];
        var r = S("rect", { x: xa, y: 178, width: tw, height: 40, rx: 7,
          fill: i === 2 ? "#3d2b10" : C.line, stroke: i === 2 ? C.orange : "#33404e" }, g);
        TX(g, xa + tw / 2, 203, tokA[i][0], { "font-size": 15, "font-weight": 700,
          fill: i === 2 ? C.orange : C.sub, "text-anchor": "middle" });
        xa += tw + 12;
      }
      /* split zone */
      var br = S("path", { d: "M 232 232 L 232 246 L 288 246 L 288 232", fill: "none",
        stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var dep = S("rect", { x: 216, y: 252, width: 52, height: 38, rx: 7, fill: "#173a31", stroke: C.teal, opacity: 0 }, g);
      var tDep = TX(g, 242, 276, "de", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var rLes = S("rect", { x: 290, y: 252, width: 52, height: 38, rx: 7, fill: "#173a31", stroke: C.teal, opacity: 0 }, g);
      var tLes = TX(g, 316, 276, "les", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var labMWT = TX(g, 370, 278, "MWT: one token → two syntactic words", { "font-size": 15, fill: C.sub, opacity: 0 });
      /* card B: il y a des hôtels... */
      S("rect", { x: 40, y: 306, width: 700, height: 74, rx: 10, fill: "#131a22", stroke: C.line }, g);
      var tokB = ["Il", "y", "a", "des", "hôtels", "en", "bas", "de", "la", "rue."], xb = 56;
      for (i = 0; i < tokB.length; i++) {
        tw = 14 + tokB[i].length * 9;
        var single = tokB[i] === "des";
        S("rect", { x: xb, y: 322, width: tw, height: 38, rx: 7,
          fill: single ? "#122c46" : C.line, stroke: single ? C.blue : "#33404e" }, g);
        TX(g, xb + tw / 2, 346, tokB[i], { "font-size": 14, "font-weight": 700,
          fill: single ? C.blue : C.sub, "text-anchor": "middle" });
        xb += tw + 10;
      }
      TX(g, 756, 348, "here: 1 word", { "font-size": 14, fill: C.blue });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "expansion of the first 'des'" },
        { x: 480, c: C.teal, label: "expander sources vote" },
        { x: 780, c: C.blue, label: "tokens in the second 'des'" }
      ]);
      ctr.set(["de+les", "2", "1"]);
      return {
        update: function (t) {
          var p = ease(clamp((t - 0.3) * 2.4, 0, 1));
          br.setAttribute("opacity", p);
          rLes.setAttribute("opacity", p);
          dep.setAttribute("opacity", p);
          tDep.setAttribute("opacity", p);
          tLes.setAttribute("opacity", p);
          labMWT.setAttribute("opacity", ease(clamp((t - 0.6) * 3, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — dependency parsing quality ============ */
  step("Parsing accuracy: macro-average over 100 treebanks (Table 2).",
    "UPOS/Lemma are tagging F1; UAS/LAS are attachment scores with and without lemmas",
    function (g) {
      TX(g, 40, 126, "Stanza vs. published results, averaged over all 100 Universal Dependencies treebanks:", { "font-size": 16, fill: C.sub });
      var bars = [
        { lab: "UPOS F1", v: 92.49, c: C.teal },
        { lab: "Lemma F1", v: 92.78, c: C.teal },
        { lab: "UAS", v: 80.45, c: C.blue },
        { lab: "LAS", v: 75.68, c: C.orange }
      ];
      var rects = [], vals = [], i, cx, h;
      for (i = 0; i < bars.length; i++) {
        cx = 150 + i * 220;
        rects.push(S("rect", { x: cx - 58, y: 360, width: 116, height: 0, rx: 6, fill: bars[i].c }, g));
        vals.push(TX(g, cx, 350, bars[i].v.toFixed(2), { "font-size": 24, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, cx, 390, bars[i].lab, { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      }
      S("line", { x1: 60, y1: 360, x2: 900, y2: 360, stroke: C.line, "stroke-width": 1 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "UAS, macro-average" },
        { x: 480, c: C.orange, label: "LAS, macro-average" },
        { x: 780, c: C.teal, label: "treebanks evaluated" }
      ]);
      ctr.set(["80.45", "75.68", "100"]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var p = ease(clamp(t * 3.4 - i * 0.5, 0, 1));
            h = bars[i].v * 2.1 * p;
            rects[i].setAttribute("y", 360 - h);
            rects[i].setAttribute("height", h);
            vals[i].setAttribute("y", 350 - h);
            vals[i].setAttribute("opacity", p > 0.05 ? 1 : 0);
          }
        }
      };
    });

  /* ============ scene 5 — NER quality ============ */
  step("Named-entity F1 across 8 languages and 12 datasets (Table 3).",
    "Comparable accuracy to Flair, with models intentionally compressed up to 75% smaller",
    function (g) {
      TX(g, 40, 126, "Entity-level F1 per treebank — best published systems as baselines:", { "font-size": 16, fill: C.sub });
      var bars = [
        { lab: "English\nCoNLL03", v: 92.1 },
        { lab: "Dutch\nCoNLL02", v: 89.2 },
        { lab: "Spanish\nAnCora", v: 88.6 },
        { lab: "German\nGermEval14", v: 85.2 },
        { lab: "Chinese\nOntoNotes", v: 79.2 }
      ];
      var rects = [], vals = [], i, cx, h;
      for (i = 0; i < bars.length; i++) {
        cx = 140 + i * 170;
        rects.push(S("rect", { x: cx - 52, y: 360, width: 104, height: 0, rx: 6, fill: C.blue }, g));
        vals.push(TX(g, cx, 350, bars[i].v.toFixed(1), { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        var parts = bars[i].lab.split("\n");
        TX(g, cx, 386, parts[0], { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
        TX(g, cx, 404, parts[1], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: 360, x2: 900, y2: 360, stroke: C.line, "stroke-width": 1 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "English CoNLL03 F1" },
        { x: 480, c: C.teal, label: "smaller than Flair (up to)" },
        { x: 780, c: C.orange, label: "languages covered" }
      ]);
      ctr.set(["92.1", "75%", "8"]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var p = ease(clamp(t * 3.4 - i * 0.45, 0, 1));
            h = bars[i].v * 2.1 * p;
            rects[i].setAttribute("y", 360 - h);
            rects[i].setAttribute("height", h);
            vals[i].setAttribute("y", 350 - h);
            vals[i].setAttribute("opacity", p > 0.05 ? 1 : 0);
          }
        }
      };
    });

  /* ============ scene 6 — speed with one GPU ============ */
  step("The headline: with a single GPU, the slowdown nearly vanishes (Table 4).",
    "Relative runtime vs. spaCy (CPU): Stanza is 10.3x / 17.7x slower on CPU; one GPU cuts it to 3.22x / 1.08x",
    function (g) {
      TX(g, 40, 126, "Relative slowdown vs. the annotated reference speed (1x = ground truth):", { "font-size": 16, fill: C.sub });
      var rows = [
        { lab: "UD tagging+parsing, CPU", cpu: 10.3, gpu: 3.22, y: 152 },
        { lab: "NER, CPU", cpu: 17.7, gpu: 1.08, y: 260 }
      ];
      var scale = 42; /* px per 1x */
      var i, j, bar, valTx;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, rows[i].y - 8, rows[i].lab, { "font-size": 15, fill: C.sub, "font-weight": 700 });
        bar = S("rect", { x: 40, y: rows[i].y, width: 0, height: 26, rx: 5, fill: C.red }, g);
        valTx = TX(g, 52, rows[i].y + 19, "", { "font-size": 15, "font-weight": 800, fill: C.red });
        TX(g, 40, rows[i].y + 52, "with one GPU:", { "font-size": 14, fill: C.dim });
        var bar2 = S("rect", { x: 40, y: rows[i].y + 60, width: 0, height: 26, rx: 5, fill: C.teal }, g);
        var valTx2 = TX(g, 52, rows[i].y + 79, "", { "font-size": 15, "font-weight": 800, fill: C.teal });
        rows[i].bar = bar; rows[i].valTx = valTx; rows[i].bar2 = bar2; rows[i].valTx2 = valTx2;
      }
      TX(g, 40, 374, "For scale, spaCy (v2.2) runs at 8,140 tokens/s (UD) and 5,912 tokens/s (NER) on CPU (Table 4).",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "UD slowdown, one GPU" },
        { x: 480, c: C.teal, label: "NER slowdown, one GPU" },
        { x: 780, c: C.orange, label: "GPUs needed" }
      ]);
      ctr.set(["3.22x", "1.08x", "1"]);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var p1 = ease(clamp(t * 3 - 0.2, 0, 1));
            var w1 = rows[i].cpu * scale * p1;
            rows[i].bar.setAttribute("width", w1);
            rows[i].valTx.textContent = rows[i].cpu.toFixed(1) + "x slower";
            rows[i].valTx.setAttribute("x", 40 + w1 + 10);
            var p2 = ease(clamp(t * 3 - 1.1, 0, 1));
            rows[i].bar2.setAttribute("width", rows[i].gpu * scale * p2);
            rows[i].valTx2.textContent = rows[i].gpu.toFixed(2) + "x slower";
            rows[i].valTx2.setAttribute("x", 40 + rows[i].gpu * scale * p2 + 10);
          }
        }
      };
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
    TX(svg, 40, 54, "Stanza: raw text in, rich annotations out", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Six neural processors, 66 languages — and the accuracy and speed numbers from the ACL 2020 paper.",
      { "font-size": 17, fill: C.sub });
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