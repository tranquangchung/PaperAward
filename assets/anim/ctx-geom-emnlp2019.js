/* Contextual Geometry (arXiv 1909.00512, EMNLP-IJCNLP 2019) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ctx-geom-emnlp2019.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
  /* ============ scene 1 — the question ============ */
  step("One vector for every occurrence — or one per context? Ethayarajh measures how much they really vary.",
    "Static embeddings conflate all senses of a word; contextualized ones separate them — but by how much?",
    function (g) {
      S("line", { x1: 480, y1: 130, x2: 480, y2: 390, stroke: C.line, "stroke-dasharray": "4 6" }, g);
      // left: static
      TX(g, 250, 142, "static (word2vec-style)", { "font-size": 17, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 250, 182, "dog", { "font-size": 22, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 250, 212, "\u201CA panda dog is running on the road.\u201D", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 250, 234, "\u201CThe dog ate my homework.\u201D", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 250, y1: 244, x2: 250, y2: 278, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("rect", { x: 110, y: 280, width: 280, height: 56, rx: 8, fill: "#12181f", stroke: C.line }, g);
      TX(g, 250, 304, "v = [0.21, \u22120.08, 0.44, \u2026]", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, 250, 326, "the same vector for both sentences", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      // right: contextual
      TX(g, 710, 142, "contextual (ELMo / BERT / GPT-2)", { "font-size": 17, fill: C.violet, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 710, 182, "dog", { "font-size": 22, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 710, 212, "\u201CA panda dog is running on the road.\u201D", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 710, 234, "\u201CThe dog ate my homework.\u201D", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var rg = S("g", {}, g);
      S("line", { x1: 640, y1: 244, x2: 600, y2: 268, stroke: C.dim, "stroke-width": 1.5 }, rg);
      S("line", { x1: 780, y1: 244, x2: 820, y2: 268, stroke: C.dim, "stroke-width": 1.5 }, rg);
      S("rect", { x: 520, y: 270, width: 190, height: 40, rx: 8, fill: "#12181f", stroke: C.violet }, rg);
      TX(rg, 615, 295, "v\u2081 = [0.63, 0.11, \u2026]", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 730, y: 270, width: 190, height: 40, rx: 8, fill: "#12181f", stroke: C.violet }, rg);
      TX(rg, 825, 295, "v\u2082 = [0.02, 0.57, \u2026]", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      // bottom
      TX(g, 480, 424, "Is there a finite menu of word senses \u2014", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 448, "or does every occurrence get its own representation?", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 472, "SelfSim answers: 1 = never varies with context, \u2248 0 = fully context-specific.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) { rg.setAttribute("opacity", ease(t)); }
      };
    });

  /* ============ scene 2 — three measures ============ */
  step("Three geometry statistics, each computed in every layer of the model.",
    "Layer 0 (the input embeddings) is the non-contextualized baseline in all three models.",
    function (g) {
      function box(x, title, col, sub2, lines) {
        S("rect", { x: x, y: 140, width: 240, height: 230, rx: 10, fill: "#12181f", stroke: C.line }, g);
        TX(g, x + 120, 176, title, { "font-size": 17, fill: col, "font-weight": 800, "text-anchor": "middle" });
        TX(g, x + 120, 200, sub2, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        for (var i = 0; i < lines.length; i++) {
          TX(g, x + 120, 236 + i * 22, lines[i], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        }
      }
      box(90, "SelfSim", C.teal, "same word, different contexts",
        ["average cosine over all pairs", "of a word's n occurrences", "1 = identical everywhere", "(no contextualization)"]);
      box(360, "IntraSim", C.violet, "words inside one sentence",
        ["cosine of each word vector", "with the sentence mean", "high = same-sentence words", "pull toward one direction"]);
      box(630, "MEV", C.orange, "can one vector replace all?",
        ["variance share captured by the", "first principal direction", "the ceiling of any static", "embedding for that word"]);
      TX(g, 480, 418, "Words must appear in \u2265 5 unique contexts; 1,000 sampled per measure.", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 444, "Data: SemEval STS 2012\u20132016 sentences.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return { update: function () {} };
    });

  /* ============ scene 3 — anisotropy (Figure 1) ============ */
  step("Finding 1: representations are anisotropic in every non-input layer \u2014 raw cosines overstate similarity.",
    "Fix: subtract the average cosine of random word pairs (the baseline) from every statistic.",
    function (g) {
      function radial(cx, cy, angs, col) {
        var grp = S("g", {}, g);
        for (var i = 0; i < angs.length; i++) {
          var a = angs[i] * Math.PI / 180;
          S("line", { x1: cx, y1: cy, x2: cx + 75 * Math.cos(a), y2: cy - 75 * Math.sin(a), stroke: col, "stroke-width": 1.5 }, grp);
        }
        return grp;
      }
      TX(g, 185, 142, "isotropic", { "font-size": 16, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      var iso = radial(185, 250, [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330], C.dim);
      TX(g, 185, 366, "random-pair cosine \u2248 0", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 185, 388, "directions uniform", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 420, 142, "anisotropic", { "font-size": 16, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      var ani = radial(420, 250, [72, 80, 88, 96, 104, 112, 120, 128, 136, 144, 152, 160], C.orange);
      TX(g, 420, 366, "random-pair cosine \u2248 0.6", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 420, 388, "narrow cone", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      // right: GPT-2 per-layer curve
      S("line", { x1: 580, y1: 370, x2: 900, y2: 370, stroke: C.line }, g);
      S("line", { x1: 580, y1: 150, x2: 580, y2: 370, stroke: C.line }, g);
      TX(g, 570, 375, "0", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      TX(g, 570, 158, "1", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      TX(g, 740, 392, "layer 1 \u2192 12", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 740, 142, "GPT-2 random-pair cosine", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
      var vals = [0.02, 0.35, 0.55, 0.58, 0.60, 0.60, 0.61, 0.62, 0.63, 0.70, 0.80, 0.90, 0.99];
      var pts = [];
      for (var i = 0; i < vals.length; i++) {
        pts.push((580 + i * (320 / 12)).toFixed(1) + "," + (370 - vals[i] * 210).toFixed(1));
      }
      var curve = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      TX(g, 740, 416, "~0.6 through layers 2\u20138, exponential to ~1 by layer 12", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 452, "ELMo's input layer is the only exception (cosine \u2248 0) \u2014 it never sees context.", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          iso.setAttribute("opacity", e);
          ani.setAttribute("opacity", e);
          curve.setAttribute("stroke-dasharray", "1200");
          curve.setAttribute("stroke-dashoffset", String(1200 * (1 - e)));
        }
      };
    });
  /* ============ scene 4 — self-similarity vs depth (Figure 2) ============ */
  step("Finding 2: the higher the layer, the lower the self-similarity \u2014 more context-specific.",
    "Curves are schematic; the trends are the paper's. ELMo's input layer scores exactly 1 by construction.",
    function (g) {
      // axes
      S("line", { x1: 120, y1: 370, x2: 880, y2: 370, stroke: C.line }, g);
      S("line", { x1: 120, y1: 140, x2: 120, y2: 370, stroke: C.line }, g);
      S("line", { x1: 120, y1: 255, x2: 880, y2: 255, stroke: C.line, "stroke-dasharray": "3 7" }, g);
      TX(g, 110, 374, "0", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      TX(g, 110, 259, "0.5", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      TX(g, 110, 144, "1", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      TX(g, 500, 392, "layer \u2192", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 128, 128, "adjusted self-similarity", { "font-size": 12.5, fill: C.sub });
      // legend
      S("line", { x1: 560, y1: 152, x2: 590, y2: 152, stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 596, 157, "ELMo", { "font-size": 12.5, fill: C.sub });
      S("line", { x1: 660, y1: 152, x2: 690, y2: 152, stroke: C.blue, "stroke-width": 2.5 }, g);
      TX(g, 696, 157, "BERT", { "font-size": 12.5, fill: C.sub });
      S("line", { x1: 760, y1: 152, x2: 790, y2: 152, stroke: C.violet, "stroke-width": 2.5 }, g);
      TX(g, 796, 157, "GPT-2", { "font-size": 12.5, fill: C.sub });
      // curves
      function X(l) { return 120 + (l / 12) * 760; }
      function Y(v) { return 370 - v * 220; }
      function curve(pts, col) {
        var s = "";
        for (var i = 0; i < pts.length; i++) s += X(pts[i][0]).toFixed(1) + "," + Y(pts[i][1]).toFixed(1) + " ";
        return S("polyline", { points: s, fill: "none", stroke: col, "stroke-width": 2.5 }, g);
      }
      var cElmo = curve([[0, 1.0], [1, 0.5], [2, 0.35]], C.teal);
      var cBert = curve([[0, 0.6], [3, 0.4], [6, 0.3], [9, 0.22], [12, 0.15]], C.blue);
      var cGpt = curve([[0, 0.45], [3, 0.3], [6, 0.18], [9, 0.08], [12, 0.02]], C.violet);
      TX(g, 480, 424, "Stopwords ('and', 'of', 'the') rank lowest \u2014 varied contexts, not polysemy.", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 450, "GPT-2's last layer is almost maximally context-specific.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          var n = Math.max(1, Math.round(e * 12));
          [cElmo, cBert, cGpt].forEach(function (c) {
            c.setAttribute("stroke-dasharray", "2000");
            c.setAttribute("stroke-dashoffset", String(2000 * (1 - e)));
          });
        }
      };
    });

  /* ============ scene 5 — MEV < 5% + Table 1 ============ */
  step("Findings 3+4: no static embedding explains >5% of a word's variance \u2014 yet the best one still wins.",
    "Left: adjusted MEV per model (Figure 4). Right: SimLex999 correlations for static embeddings (Table 1).",
    function (g) {
      // left: MEV bars
      TX(g, 265, 148, "adjusted MEV", { "font-size": 16, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      S("line", { x1: 100, y1: 330, x2: 430, y2: 330, stroke: C.line }, g);
      S("line", { x1: 100, y1: 294, x2: 430, y2: 294, stroke: C.orange, "stroke-dasharray": "5 5" }, g);
      TX(g, 434, 298, "5%", { "font-size": 11.5, fill: C.orange });
      var bars = [];
      var mods = [["ELMo", 150], ["BERT", 255], ["GPT-2", 360]];
      for (var i = 0; i < mods.length; i++) {
        bars.push(S("rect", { x: mods[i][1], y: 330, width: 70, height: 0, fill: C.teal }, g));
        TX(g, mods[i][1] + 35, 350, mods[i][0], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 265, 382, "raw GPT-2 MEV \u2248 30% is pure anisotropy", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      // right: SimLex999 horizontal bars
      TX(g, 700, 148, "SimLex999 correlation", { "font-size": 16, fill: C.violet, "font-weight": 800, "text-anchor": "middle" });
      var rows = [
        ["GloVe", 0.194, C.dim, "0.194"],
        ["FastText", 0.239, C.blue, "0.239"],
        ["BERT layer 1", 0.315, C.teal, "0.315"],
        ["GPT-2 layer 1", 0.174, C.orange, "0.174"],
        ["GPT-2 layer 12", 0.140, C.red, "0.140"]
      ];
      var rbars = [], rvals = [];
      for (var j = 0; j < rows.length; j++) {
        var y = 190 + j * 42;
        TX(g, 600, y + 14, rows[j][0], { "font-size": 12.5, fill: C.sub, "text-anchor": "end" });
        rbars.push(S("rect", { x: 612, y: y, width: 0, height: 20, rx: 3, fill: rows[j][2] }, g));
        rvals.push(TX(g, 620, y + 15, "", { "font-size": 12, fill: C.sub }));
      }
      TX(g, 480, 432, "PC1 of a word's contextualized representations \u2014 the best possible static vector.", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 458, "BERT layer 1 beats GloVe and FastText on most of the nine benchmarks.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++) {
            bars[i].setAttribute("height", String(30 * e));
            bars[i].setAttribute("y", String(330 - 30 * e));
          }
          for (var j = 0; j < rows.length; j++) {
            var w = rows[j][1] * 760 * e;
            rbars[j].setAttribute("width", String(w));
            rvals[j].setAttribute("x", String(620 + w));
            rvals[j].textContent = e > 0.95 ? rows[j][3] : "";
          }
        }
      };
    });

  /* ============ scene 6 — headline counters ============ */
  step("Headline: contextual embeddings are genuinely contextual \u2014 and still beat static ones at their own game.",
    "Ethayarajh (EMNLP-IJCNLP 2019): ELMo, BERT, GPT-2 on SemEval STS sentences.",
    function (g) {
      TX(g, 480, 148, "What the geometry says", { "font-size": 19, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 120, 196, "1.  Anisotropic in every non-input layer \u2014 raw cosines overstate similarity.", { "font-size": 14, fill: C.sub });
      TX(g, 120, 228, "2.  Deeper layers are more context-specific in all three models.", { "font-size": 14, fill: C.sub });
      TX(g, 120, 260, "3.  No static embedding explains more than 5% of a word's variance.", { "font-size": 14, fill: C.sub });
      TX(g, 120, 292, "4.  Yet BERT layer-1 principal components still beat GloVe and FastText.", { "font-size": 14, fill: C.sub });
      S("line", { x1: 120, y1: 330, x2: 840, y2: 330, stroke: C.line }, g);
      TX(g, 480, 386, "the three numbers to remember", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var counters = makeCounters(g, [
        { x: 200, c: C.orange, label: "adjusted MEV ceiling" },
        { x: 480, c: C.teal, label: "SimLex999, BERT layer-1 PC" },
        { x: 760, c: C.violet, label: "GPT-2 layer-12 self-similarity" }
      ]);
      counters.set(["<5%", "0.315", "\u2248 0"]);
      return {
        update: function (t) { counters.hide(ease(t)); }
      };
    });  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How contextual are contextual embeddings?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Geometry probes of ELMo, BERT, and GPT-2: anisotropic everywhere, under 5% static-explainable.",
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