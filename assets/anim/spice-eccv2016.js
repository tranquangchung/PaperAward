/* spice-eccv2016.js — animation for "SPICE: Semantic Propositional Image Caption
   Evaluation" — Anderson et al. — ECCV 2016. 6 scenes: n-gram failure -> parse
   pipeline -> scene graph -> tuple F-score -> diagnostics -> headline. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color || C.line, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    S("rect", { x: x, y: y, width: Math.round(wmax * frac), height: 16, fill: color, rx: 3 }, g);
    TX(g, x + Math.round(wmax * frac) + 8, y + 13, valTxt, { "font-size": 13, "font-weight": 700, fill: color });
  }
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }

  /* ============ Scene 1: n-gram overlap fails both ways ============ */
  step("n-gram metrics fail captions in both directions",
    "Two captions about different images share a 5-gram; two about the same image share no words.", function (g) {
    card(g, 45, 126, 420, 310, C.orange);
    TX(g, 60, 152, "SAME WORDS — DIFFERENT IMAGES", { "font-size": 13, "font-weight": 700, fill: C.orange });
    TX(g, 60, 182, "(a) A young girl standing on top of", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 200, "     a tennis court.", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 224, "(b) A giraffe standing on top of", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 242, "     a green field.", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 274, "shared 5-gram: 'standing on top of a'", { "font-size": 12.5, "font-weight": 600, fill: C.orange });
    TX(g, 60, 300, "Bleu / CIDEr / METEOR say:", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 320, "these describe nearly the same image.", { "font-size": 12.5, "font-weight": 600, fill: C.red });
    TX(g, 60, 356, "n-gram overlap is neither necessary", { "font-size": 12, fill: C.dim });
    TX(g, 60, 374, "nor sufficient for meaning.", { "font-size": 12, fill: C.dim });
    card(g, 535, 126, 380, 310, C.teal);
    TX(g, 550, 152, "DIFFERENT WORDS — SAME IMAGE", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 550, 182, "(c) A shiny metal pot filled", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 200, "     with some diced veggies.", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 228, "(d) The pan on the stove has", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 246, "     chopped vegetables in it.", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 278, "shared words: none.", { "font-size": 12.5, "font-weight": 600, fill: C.teal });
    TX(g, 550, 300, "n-gram metrics say: unrelated.", { "font-size": 12.5, "font-weight": 600, fill: C.red });
    TX(g, 550, 332, "Yet both captions describe", { "font-size": 12, fill: C.dim });
    TX(g, 550, 350, "almost the same scene.", { "font-size": 12, fill: C.dim });
    strip(g, 462, "Evaluation must judge meaning, not surface overlap", C.teal);
  });

  /* ============ Scene 2: the parse-to-tuple pipeline ============ */
  step("SPICE parses both caption sides into scene-graph tuples",
    "Figure 1 pipeline: dependency trees become scene graphs become logical tuples.", function (g) {
    var bx = [45, 260, 475, 690], bw = 195;
    var titles = ["1  CAPTION", "2  DEP TREE", "3  SCENE GRAPH", "4  TUPLES"];
    var subs = [
      ["candidate c + refs S", "(image is ignored)"],
      ["PCFG parse:", "det, amod, nsubj…"],
      ["objects, attributes,", "relations as a graph"],
      ["{(girl), (girl, young),", "(girl, on-top-of, court)}"]
    ];
    for (var i = 0; i < 4; i++) {
      card(g, bx[i], 150, bw, 96, i === 3 ? C.teal : C.line);
      TX(g, bx[i] + 12, 174, titles[i], { "font-size": 12.5, "font-weight": 700, fill: i === 3 ? C.teal : C.ink });
      TX(g, bx[i] + 12, 200, subs[i][0], { "font-size": 10.5, fill: C.sub });
      TX(g, bx[i] + 12, 218, subs[i][1], { "font-size": 10.5, fill: C.sub });
      if (i < 3) {
        S("line", { x1: bx[i] + bw, y1: 198, x2: bx[i + 1] - 4, y2: 198, stroke: C.dim, "stroke-width": 1.5 }, g);
        arrowHead(bx[i + 1] - 4, 198, "r", C.dim, g);
      }
    }
    card(g, 55, 280, 850, 150, C.line);
    TX(g, 70, 306, "WHAT CHANGES VERSUS N-GRAM METRICS", { "font-size": 13, "font-weight": 700, fill: C.blue });
    TX(g, 70, 336, "meaning, not surface form: 'pan' matches 'pot' via WordNet synonyms", { "font-size": 12.5, fill: C.ink });
    TX(g, 70, 362, "counts become attributes: a wrong number is one tuple error, not many", { "font-size": 12.5, fill: C.ink });
    TX(g, 70, 388, "bounded F1 in [0,1] and no corpus statistics, unlike CIDEr", { "font-size": 12.5, fill: C.ink });
    TX(g, 70, 414, "open-world vocabularies: stuff nouns like grass or sky are fine", { "font-size": 12, fill: C.dim });
    strip(g, 462, "Same pipeline for candidate and references; only matching differs", C.blue);
  });
  /* ============ Scene 3: a scene graph and its tuples ============ */
  step("One caption becomes a hub graph of propositions",
    "Figure 2 style: 'girl' links the attribute, the action and the on-top-of relation.", function (g) {
    var nodes = [
      ["young", 230, 175, C.teal],
      ["girl", 230, 255, C.red],
      ["standing", 372, 255, C.teal],
      ["on top of", 230, 330, C.blue],
      ["court", 230, 402, C.red],
      ["tennis", 372, 402, C.teal]
    ];
    var edges = [[1, 0], [1, 2], [1, 3], [3, 4], [4, 5]];
    for (var e = 0; e < edges.length; e++) {
      var a = nodes[edges[e][0]], b = nodes[edges[e][1]];
      S("line", { x1: a[1], y1: a[2], x2: b[1], y2: b[2], stroke: C.dim, "stroke-width": 1.5 }, g);
    }
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      S("circle", { cx: n[1], cy: n[2], r: 6, fill: n[3], stroke: C.bg, "stroke-width": 1.5 }, g);
      var left = (n[0] === "girl" || n[0] === "court");
      TX(g, left ? n[1] - 12 : n[1] + 12, n[2] + 4, n[0],
        { "font-size": 13.5, "font-weight": 700, fill: n[3], "text-anchor": left ? "end" : "start" });
    }
    TX(g, 60, 140, "OBJECTS red · ATTRIBUTES teal · RELATIONS blue", { "font-size": 11, fill: C.dim });
    card(g, 520, 150, 395, 280, C.line);
    TX(g, 535, 176, "TUPLES READ OFF THE GRAPH", { "font-size": 13, "font-weight": 700, fill: C.purple });
    var tups = ["{ (girl) }   { (court) }", "{ (girl, young) }", "{ (girl, standing) }",
      "{ (court, tennis) }", "{ (girl, on-top-of, court) }"];
    for (var t = 0; t < tups.length; t++) {
      TX(g, 535, 208 + 30 * t, tups[t], { "font-size": 12.5, fill: C.ink });
    }
    TX(g, 535, 366, "1-, 2- and 3-element tuples:", { "font-size": 11.5, fill: C.sub });
    TX(g, 535, 384, "objects, attributes, relations.", { "font-size": 11.5, fill: C.sub });
    TX(g, 535, 410, "T(G(S)) = union over references,", { "font-size": 11.5, fill: C.dim });
    TX(g, 535, 426, "synonymous object nodes combined.", { "font-size": 11.5, fill: C.dim });
    strip(g, 462, "The graph is just a bag of checkable propositions", C.purple);
  });

  /* ============ Scene 4: matching and the F-score ============ */
  step("Match tuples, then take the harmonic mean",
    "Synonyms match via WordNet; a single wrong element earns nothing.", function (g) {
    card(g, 45, 126, 420, 310, C.line);
    TX(g, 60, 152, "MATCH TUPLES — LEMMA OR WORDNET", { "font-size": 13, "font-weight": 700, fill: C.blue });
    var rows = [
      ["(girl, young)", C.teal, "match"],
      ["(girl, standing)", C.teal, "match"],
      ["(girl, on-top-of, court)", C.teal, "match"],
      ["(giraffe, standing)", C.red, "no match"],
      ["(pot, diced) vs (pan, chopped)", C.teal, "WordNet match"]
    ];
    for (var i = 0; i < rows.length; i++) {
      TX(g, 60, 186 + 34 * i, rows[i][0], { "font-size": 12.5, fill: C.ink });
      TX(g, 330, 186 + 34 * i, rows[i][2], { "font-size": 11.5, "font-weight": 700, fill: rows[i][1] });
    }
    TX(g, 60, 372, "no partial credit: one wrong element", { "font-size": 11.5, fill: C.dim });
    TX(g, 60, 390, "in a tuple means the tuple matches nothing.", { "font-size": 11.5, fill: C.dim });
    card(g, 535, 126, 380, 310, C.line);
    TX(g, 550, 152, "SCORE", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 550, 190, "P = |matched| / |T(c)|", { "font-size": 13, "font-weight": 600, fill: C.ink });
    TX(g, 550, 220, "R = |matched| / |T(S)|", { "font-size": 13, "font-weight": 600, fill: C.ink });
    TX(g, 550, 250, "SPICE = 2PR / (P + R)", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
    S("line", { x1: 550, y1: 268, x2: 895, y2: 268, stroke: C.line }, g);
    TX(g, 550, 296, "bounded in [0, 1], easy to read", { "font-size": 11.5, fill: C.sub });
    TX(g, 550, 320, "no corpus statistics, so small", { "font-size": 11.5, fill: C.sub });
    TX(g, 550, 338, "datasets behave like large ones", { "font-size": 11.5, fill: C.sub });
    TX(g, 550, 366, "precision punishes invented", { "font-size": 11.5, fill: C.dim });
    TX(g, 550, 384, "propositions; recall punishes", { "font-size": 11.5, fill: C.dim });
    TX(g, 550, 402, "missing ones.", { "font-size": 11.5, fill: C.dim });
    strip(g, 462, "SPICE is an F1 over propositions, bounded and interpretable", C.teal);
  });
  /* ============ Scene 5: tuple diagnostics — color and counting ============ */
  step("Tuple scores decompose into diagnoses",
    "Table 2: only MSR beats the human baseline on color; nobody counts well.", function (g) {
    card(g, 45, 126, 420, 310, C.line);
    TX(g, 60, 152, "COLOR TUPLES", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 60, 200, "Human", { "font-size": 12, fill: C.sub });
    hbar(g, 140, 188, 170, (0.055 - 0.04) / 0.03, C.grey, "0.055");
    TX(g, 60, 256, "MSR", { "font-size": 12, fill: C.sub });
    hbar(g, 140, 244, 170, (0.063 - 0.04) / 0.03, C.teal, "0.063");
    TX(g, 60, 300, "MSR trains explicit detectors for", { "font-size": 11.5, fill: C.dim });
    TX(g, 60, 318, "nouns, verbs and adjectives — and", { "font-size": 11.5, fill: C.dim });
    TX(g, 60, 336, "still leads on color tuples.", { "font-size": 11.5, fill: C.dim });
    card(g, 535, 126, 380, 310, C.line);
    TX(g, 550, 152, "COUNT TUPLES", { "font-size": 13, "font-weight": 700, fill: C.orange });
    TX(g, 550, 200, "Human", { "font-size": 12, fill: C.sub });
    hbar(g, 630, 188, 150, 0.095 / 0.10, C.grey, "0.095");
    TX(g, 550, 244, "MSR", { "font-size": 12, fill: C.sub });
    hbar(g, 630, 232, 150, 0.033 / 0.10, C.orange, "0.033");
    TX(g, 550, 288, "Google", { "font-size": 12, fill: C.sub });
    hbar(g, 630, 276, 150, 0.005 / 0.10, C.red, "0.005");
    TX(g, 550, 330, "no model shows a convincing", { "font-size": 11.5, fill: C.dim });
    TX(g, 550, 348, "ability to count objects.", { "font-size": 11.5, fill: C.dim });
    strip(g, 462, "One number becomes a lab: slice tuples by category", C.orange);
  });

  /* ============ Scene 6: headline — correlation with humans ============ */
  step("Headline: SPICE tracks human judgment best",
    "Table 1 system-level Pearson rho on the 2015 COCO Captioning Challenge.", function (g) {
    card(g, 45, 126, 870, 310, C.line);
    TX(g, 60, 152, "SYSTEM-LEVEL PEARSON ρ vs HUMAN JUDGMENT (M1)", { "font-size": 13, "font-weight": 700, fill: C.ink });
    var rows = [
      ["Bleu-1", 0.24, C.grey],
      ["CIDEr", 0.43, C.blue],
      ["METEOR", 0.53, C.orange],
      ["SPICE", 0.88, C.teal]
    ];
    for (var i = 0; i < rows.length; i++) {
      var y = 186 + 52 * i;
      TX(g, 60, y + 13, rows[i][0], { "font-size": 12.5, "font-weight": 600, fill: rows[i][2] });
      hbar(g, 170, y, 420, rows[i][1], rows[i][2], rows[i][1].toFixed(2));
    }
    S("line", { x1: 60, y1: 392, x2: 900, y2: 392, stroke: C.line }, g);
    TX(g, 60, 416, "SPICE-exact (lemma only) still reaches 0.84 — synonym matching helps, it is not the whole story.", { "font-size": 11.5, fill: C.dim });
    strip(g, 462, "0.88 vs 0.43 CIDEr: meaning-based scoring wins", C.teal);
  });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SPICE: Semantic Propositional Image Caption Evaluation", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Anderson, Fernando, Johnson, Gould — ECCV 2016 — score captions as scene-graph tuple F-scores", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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