/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* LD5 scenes 1-2: CoreNLP */
step("The glue-code problem (2006)",
     "every NLP component had its own API, so combining them meant writing throwaway adapters",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 60, y: 130, width: 400, height: 270, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.red }, gL);
  TX(gL, 76, 160, "before CoreNLP", { "font-size": 13, fill: C.red, "font-weight": 700 });
  TX(gL, 76, 190, "tagger, parser, NER: each with", { "font-size": 12, fill: C.ink });
  TX(gL, 76, 208, "ad hoc APIs and formats", { "font-size": 12, fill: C.ink });
  TX(gL, 76, 236, "combining them = custom glue", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 254, "code, rewritten every time", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 282, "big frameworks (UIMA, GATE,", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 300, "Curator) fix integration but", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 318, "cost CAS / Thrift learning first", { "font-size": 12, fill: C.red });
  TX(gL, 76, 346, "no parse until the framework is learned", { "font-size": 12, fill: C.dim });
  S("rect", { x: 500, y: 130, width: 400, height: 270, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gR);
  TX(gR, 516, 160, "the 2006 goals", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gR, 516, 190, "1. annotations quickly, painlessly", { "font-size": 12, fill: C.ink });
  TX(gR, 516, 212, "2. hide component variation", { "font-size": 12, fill: C.ink });
  TX(gR, 516, 230, "behind one common API", { "font-size": 12, fill: C.ink });
  TX(gR, 516, 252, "3. minimal conceptual footprint", { "font-size": 12, fill: C.ink });
  TX(gR, 516, 274, "4. lightweight: plain Java objects,", { "font-size": 12, fill: C.ink });
  TX(gR, 516, 292, "not XML or UIMA CAS objects", { "font-size": 12, fill: C.ink });
  TX(gR, 516, 320, "internal tool in 2006;", { "font-size": 12, fill: C.teal });
  TX(gR, 516, 338, "open source in 2010", { "font-size": 12, fill: C.teal });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Two types replace everything",
     "an Annotation carries the text plus every analysis; an Annotator is one method that adds to it",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g), gC = S("g", {}, g);
  S("rect", { x: 60, y: 130, width: 400, height: 180, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gA);
  TX(gA, 76, 160, "Annotation", { "font-size": 14, fill: C.blue, "font-weight": 700 });
  TX(gA, 76, 188, "a typesafe heterogeneous map", { "font-size": 12, fill: C.ink });
  TX(gA, 76, 206, "(Bloch 2008): raw text + tokens +", { "font-size": 12, fill: C.sub });
  TX(gA, 76, 224, "tags + lemmas + entities + trees", { "font-size": 12, fill: C.sub });
  TX(gA, 76, 242, "+ sentiment + coref, each under", { "font-size": 12, fill: C.sub });
  TX(gA, 76, 260, "its own type key", { "font-size": 12, fill: C.sub });
  TX(gA, 76, 288, "updated in place, non-destructively", { "font-size": 12, fill: C.blue });
  S("rect", { x: 500, y: 130, width: 400, height: 180, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gB);
  TX(gB, 516, 160, "Annotator", { "font-size": 14, fill: C.violet, "font-weight": 700 });
  TX(gB, 516, 188, "void annotate(Annotation)", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 210, "+ requirementsSatisfied()", { "font-size": 12, fill: C.sub });
  TX(gB, 516, 228, "+ requires(): what it consumes", { "font-size": 12, fill: C.sub });
  TX(gB, 516, 250, "declared deps let the pipeline", { "font-size": 12, fill: C.sub });
  TX(gB, 516, 268, "order steps by need, not by hand", { "font-size": 12, fill: C.sub });
  TX(gB, 516, 290, "the only extension point", { "font-size": 12, fill: C.violet });
  S("rect", { x: 60, y: 330, width: 840, height: 70, rx: 10, fill: C.slate, "fill-opacity": 0.2, stroke: C.line }, gC);
  TX(gC, 90, 360, "Raw text", { "font-size": 12, fill: C.ink });
  TX(gC, 200, 360, "->", { "font-size": 13, fill: C.dim });
  TX(gC, 240, 360, "[ Annotation object ]", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  TX(gC, 470, 360, "->  Annotators add, in order  ->", { "font-size": 12, fill: C.sub });
  TX(gC, 760, 360, "XML or plain text", { "font-size": 12, fill: C.teal });
  TX(gC, 90, 386, "Figure 1: the whole architecture is these two boxes and the arrows", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gA, gB, gC], clamp(t * 1.6, 0, 1)); } };
});/* LD5 scenes 3-4: CoreNLP */
step("The annotator lineup",
     "one properties string chooses and orders the components; every knob follows the x.y pattern",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  var rows = [
    ["tokenize", "PTB-style, noisy web text, char offsets"],
    ["ssplit / truecase", "sentences; CRF recovers lost case"],
    ["pos / lemma", "max-entropy tags; base forms"],
    ["ner / regexner", "CRF + rules; regex labels (titles, ...)" ],
    ["parse", "constituent + dependency (PCFG)"],
    ["sentiment / dcoref", "Socher 2013; Lee 2013 coref graph"]
  ];
  var y = 140;
  for (var i = 0; i < rows.length; i++) {
    S("rect", { x: 60, y: y, width: 430, height: 36, rx: 7, fill: C.slate, "fill-opacity": 0.35, stroke: C.line }, gA);
    TX(gA, 74, y + 23, rows[i][0], { "font-size": 12, fill: C.teal, "font-weight": 700 });
    TX(gA, 250, y + 23, rows[i][1], { "font-size": 11, fill: C.sub });
    y += 40;
  }
  S("rect", { x: 520, y: 140, width: 380, height: 250, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.orange }, gB);
  TX(gB, 536, 170, "configuration = properties", { "font-size": 13, fill: C.orange, "font-weight": 700 });
  TX(gB, 536, 198, "annotators: tokenize, ssplit,", { "font-size": 12, fill: C.ink });
  TX(gB, 536, 216, "pos, lemma, ner, parse", { "font-size": 12, fill: C.ink });
  TX(gB, 536, 244, "tokenize.whitespace: true", { "font-size": 12, fill: C.orange });
  TX(gB, 536, 262, "ssplit.eolonly: true", { "font-size": 12, fill: C.orange });
  TX(gB, 536, 290, "x = annotator name, y = knob;", { "font-size": 12, fill: C.sub });
  TX(gB, 536, 308, "unspecified knobs get defaults", { "font-size": 12, fill: C.sub });
  TX(gB, 536, 336, "models live in a separate jar", { "font-size": 12, fill: C.dim });
  TX(gB, 536, 354, "(GPL v2+, e.g. englishPCFG.ser.gz)", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});

step("Three lines, ten minutes",
     "the API in three statements; the command line in one; the paper's design creed in six words",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  S("rect", { x: 60, y: 130, width: 400, height: 180, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gA);
  TX(gA, 76, 160, "the whole API", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gA, 76, 190, "StanfordCoreNLP p =", { "font-size": 12, fill: C.ink });
  TX(gA, 76, 208, "  new StanfordCoreNLP(props);", { "font-size": 12, fill: C.ink });
  TX(gA, 76, 230, "Annotation a = new Annotation(text);", { "font-size": 12, fill: C.ink });
  TX(gA, 76, 252, "p.annotate(a);", { "font-size": 12, fill: C.ink });
  TX(gA, 76, 282, "then read the map or p.xmlPrint(a, out)", { "font-size": 11, fill: C.sub });
  S("rect", { x: 500, y: 130, width: 380, height: 180, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gB);
  TX(gB, 516, 160, "timeline", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  TX(gB, 516, 190, "2006  internal pipeline, 2 types", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 212, "2009  CLI + XML output", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 234, "2010  released open source", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 256, "2014  v3.3.1, this paper", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 284, "wrappers: Python, Ruby, Scala,", { "font-size": 11, fill: C.sub });
  TX(gB, 516, 302, "Clojure, JS, C#, F#", { "font-size": 11, fill: C.sub });
  S("rect", { x: 60, y: 330, width: 820, height: 70, rx: 10, fill: C.slate, "fill-opacity": 0.2, stroke: C.line }, gA);
  TX(gA, 90, 360, "Patricio (2009), echoed by the authors: do one thing well,", { "font-size": 12, fill: C.orange });
  TX(gA, 90, 382, "avoid over-design, up and running in ten minutes or less", { "font-size": 12, fill: C.orange });
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});/* LD5 scenes 5-6: CoreNLP */
step("Extend without forking",
     "custom annotators load by reflection; the gazetteer example is 20 lines",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  S("rect", { x: 60, y: 130, width: 400, height: 250, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gA);
  TX(gA, 76, 160, "a custom Annotator", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  TX(gA, 76, 188, "class GazetteerLocationAnnotator", { "font-size": 12, fill: C.ink });
  TX(gA, 76, 206, "  implements Annotator {", { "font-size": 12, fill: C.ink });
  TX(gA, 76, 228, "  void annotate(Annotation a)", { "font-size": 12, fill: C.ink });
  TX(gA, 76, 246, "    -> mark LOCATION tokens", { "font-size": 12, fill: C.sub });
  TX(gA, 76, 268, "  requirementsSatisfied() / requires()", { "font-size": 12, fill: C.ink });
  TX(gA, 76, 296, "register:", { "font-size": 12, fill: C.violet });
  TX(gA, 76, 314, "customAnnotatorClass.locgaz:", { "font-size": 12, fill: C.orange });
  TX(gA, 76, 332, "  org.foo.GazetteerLocationAnnotator", { "font-size": 12, fill: C.orange });
  TX(gA, 76, 354, "then add locgaz to the annotators list", { "font-size": 11, fill: C.sub });
  S("rect", { x: 500, y: 130, width: 380, height: 250, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gB);
  TX(gB, 516, 160, "why this keeps it small", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  TX(gB, 516, 190, "reflection loads the class at", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 208, "pipeline build - no fork, no rebuild", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 236, "wrapper Annotators call components", { "font-size": 12, fill: C.sub });
  TX(gB, 516, 254, "written in other languages", { "font-size": 12, fill: C.sub });
  TX(gB, 516, 282, "Appendix D: wrap CoreNLP inside", { "font-size": 12, fill: C.sub });
  TX(gB, 516, 300, "UIMA via JCasAnnotatorImplBase", { "font-size": 12, fill: C.sub });
  TX(gB, 516, 328, "the toolkit stays a component", { "font-size": 12, fill: C.blue });
  TX(gB, 516, 346, "of the user's bigger system", { "font-size": 12, fill: C.blue });
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: simplicity is the feature",
     "no benchmarks - the result is adoption: research, commercial and government users on one small pipeline",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  var rows = [
    ["pipeline setup", "3.0 s"],
    ["annotate 16 tokens", "0.583 s"],
    ["end-to-end run", "1.219 s"],
    ["total incl. setup", "4.2 s"],
    ["throughput", "27.4 tok/s"]
  ];
  var y = 140;
  for (var i = 0; i < rows.length; i++) {
    S("rect", { x: 60, y: y, width: 400, height: 38, rx: 7, fill: C.slate, "fill-opacity": 0.35, stroke: C.line }, gA);
    TX(gA, 76, y + 25, rows[i][0], { "font-size": 12, fill: C.ink });
    TX(gA, 440, y + 25, rows[i][1], { "font-size": 12, fill: C.teal, "font-weight": 700, "text-anchor": "end" });
    y += 42;
  }
  TX(gA, 76, y + 8, "Appendix C timings, one machine, 2014", { "font-size": 11, fill: C.dim });
  S("rect", { x: 500, y: 130, width: 380, height: 260, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gB);
  TX(gB, 516, 160, "the claim", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gB, 516, 190, "usage came from design:", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 212, "simple, approachable, no baggage", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 240, "vs UIMA / GATE / Curator:", { "font-size": 12, fill: C.sub });
  TX(gB, 516, 258, "they scale out, but cost install", { "font-size": 12, fill: C.sub });
  TX(gB, 516, 276, "and learning before first parse", { "font-size": 12, fill: C.sub });
  TX(gB, 516, 304, "GPL v2+; code jar + models jar;", { "font-size": 12, fill: C.blue });
  TX(gB, 516, 322, "a decade of NLP defaults", { "font-size": 12, fill: C.blue });
  TX(gB, 516, 350, "two types won", { "font-size": 14, fill: C.teal, "font-weight": 700 });
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "The Stanford CoreNLP Natural Language Processing Toolkit", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Manning et al. - ACL 2014: two types, one pipeline, and the toolkit that became the default", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
