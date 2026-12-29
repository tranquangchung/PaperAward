/* Nitrogen: Langkilde & Knight, "Generation that Exploits Corpus-Based Statistical Knowledge" (ACL 1998) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/langkilde-knight-acl1998.js"></script>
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
  /* ============ scene 1 — the 1998 dilemma ============ */
  step("Step 1: templates are rigid, full NLG is knowledge-hungry - Nitrogen splits the difference.",
    "Templates rigid, full NLG knowledge-hungry: Nitrogen shifts the burden to corpus statistics.",
    function (g) {
      TX(g, 60, 126, "Two bad options in 1998 (Sec. 1)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var tp = S("g", {}, g);
      box(tp, 60, 146, 420, 180, C.blue, "");
      TX(tp, 270, 172, "TEMPLATE - cheap input, no linguistics", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(tp, 78, 198, "input:  (:obj-name Top_of_the_Mark)", { "font-size": 12, fill: C.sub });
      TX(tp, 78, 216, "        (:attribute food-type)(:attrib-value American)", { "font-size": 12, fill: C.sub });
      TX(tp, 78, 238, "template: <obj-name>'s <attribute> is <attrib-value>", { "font-size": 12, fill: C.sub });
      TX(tp, 78, 260, "output: \"Top of the Mark's food type is American.\"", { "font-size": 12, fill: C.ink });
      TX(tp, 78, 288, "controlled domains only - no expressiveness", { "font-size": 12, fill: C.dim });
      var gl = S("g", {}, g);
      gl.setAttribute("opacity", 0);
      box(gl, 510, 146, 390, 180, C.red, "");
      TX(gl, 705, 172, "PLUG-IN GENERATORS - expressive, hungry", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(gl, 528, 198, "FUF/SURGE  ·  MUMBLE  ·  KPML  ·  RealPro", { "font-size": 12, fill: C.sub });
      TX(gl, 528, 218, "input must carry: POS, number, gender,", { "font-size": 12, fill: C.sub });
      TX(gl, 528, 236, "definiteness, tense, subcategorization...", { "font-size": 12, fill: C.sub });
      TX(gl, 528, 258, "at 200,000 entities: huge lexicons, ontologies,", { "font-size": 12, fill: C.sub });
      TX(gl, 528, 276, "collocation lists, morphological tables", { "font-size": 12, fill: C.sub });
      var nt = S("g", {}, g);
      nt.setAttribute("opacity", 0);
      TX(g, 60, 356, "Nitrogen's bet: keep template-cheap input; a corpus pays for the", { "font-size": 13, fill: C.teal });
      TX(g, 60, 376, "missing linguistic decisions. Robust on underspecified, ambiguous input.", { "font-size": 13, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 240, c: C.dim, label: "plug-in generators surveyed" },
        { x: 480, c: C.red, label: "entities needing huge KBs" },
        { x: 720, c: C.teal, label: "Nitrogen lexicon tuples" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          tp.setAttribute("opacity", clamp(e * 4, 0, 1));
          gl.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          nt.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          ctr.set(["4", "200,000", "110,000"]);
        }
      };
    });

  /* ============ scene 2 — underspecified AMR in ============ */
  step("Step 2: the input is a meaning graph with holes on purpose; recasting normalizes it.",
    "AMR = labeled graph of SENSUS concepts; missing features are not defaults, they are branches.",
    function (g) {
      TX(g, 60, 126, "Abstract Meaning Representation in (Sec. 2, 7.1)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var m3 = box(g, 150, 150, 190, 44, C.blue, "m3 / [eat,take in]", 14);
      var m4 = box(g, 60, 262, 160, 44, C.teal, "m4 / [dog<canid]", 13);
      var m5 = box(g, 262, 262, 150, 44, C.teal, "m5 / [os,bone]", 13);
      TX(g, 140, 322, ":quant plural", { "font-size": 12, fill: C.dim });
      arrow(g, 205, 194, 150, 258, C.dim);
      TX(g, 128, 232, ":agent", { "font-size": 12, fill: C.sub });
      arrow(g, 285, 194, 330, 258, C.dim);
      TX(g, 300, 232, ":patient", { "font-size": 12, fill: C.sub });
      var df = S("g", {}, g);
      df.setAttribute("opacity", 0);
      box(df, 480, 146, 420, 196, C.violet, "");
      TX(df, 690, 172, "Missing features become lattice branches", { "font-size": 14, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
      TX(df, 498, 198, ":quant missing    -> {singular, plural}", { "font-size": 12, fill: C.sub });
      TX(df, 498, 216, ":tense missing   -> most common tenses", { "font-size": 12, fill: C.sub });
      TX(df, 498, 234, ":polarity default -> positive", { "font-size": 12, fill: C.sub });
      TX(df, 498, 252, ":modal default    -> none", { "font-size": 12, fill: C.sub });
      TX(df, 498, 278, "recast: :domain \"it is necessary that...\"", { "font-size": 12, fill: C.teal });
      TX(df, 498, 296, "-> :modal \"the dog must eat\"", { "font-size": 12, fill: C.teal });
      var nt = S("g", {}, g);
      nt.setAttribute("opacity", 0);
      TX(g, 60, 372, "Ambiguity is data: every option stays in the lattice for the extractor.", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "concepts in example AMR" },
        { x: 480, c: C.violet, label: "options when :quant missing" },
        { x: 720, c: C.teal, label: "details the client supplies" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          df.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          nt.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          ctr.set(["3", "2", "0"]);
        }
      };
    });

  /* ============ scene 3 — the lattice overgeneration ============ */
  step("Step 3: keyword rules overgenerate - one lattice holds active, passive and every article.",
    "Sub-lattices join end-state to start-state: active, passive, NP, gerund, infinitive.",
    function (g) {
      TX(g, 60, 126, "One AMR, one lattice, every phrasing (Sec. 5-7)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      function chain(y, label, color, toks) {
        var row = S("g", {}, g);
        TX(row, 60, y - 8, label, { "font-size": 11, fill: color, "font-weight": 700 });
        var x = 60;
        toks.forEach(function (tk, i) {
          box(row, x, y, tk[1], 34, color, tk[0], 11);
          if (i < toks.length - 1) arrow(row, x + tk[1] + 2, y + 17, x + tk[1] + 12, y + 17, C.dim);
          x += tk[1] + 14;
        });
        return row;
      }
      var ra = chain(154, "active S", C.blue, [
        ["the/a/an/null", 96], ["dog +plural", 92], ["may/null", 74], ["eat", 56], ["the/a/an/null", 96], ["bone", 64]]);
      var rb = chain(234, "passive S", C.orange, [
        ["the/a/an/null", 96], ["bone", 64], ["may be", 66], ["eaten +pastp", 100], ["by", 44], ["dog +plural", 92]]);
      var sh = S("g", {}, g);
      sh.setAttribute("opacity", 0);
      TX(sh, 660, 168, "shared sub-lattices cached", { "font-size": 12, fill: C.dim });
      TX(sh, 660, 186, "and reused: chart-like,", { "font-size": 12, fill: C.dim });
      TX(sh, 660, 204, "not top-down search", { "font-size": 12, fill: C.dim });
      var out = S("g", {}, g);
      out.setAttribute("opacity", 0);
      TX(g, 60, 322, "\"The dogs ate the bone\"  ·  \"Dogs will eat a bone\"  ·  \"The dogs eat bones\"", { "font-size": 13, fill: C.ink });
      TX(g, 60, 344, "\"Dogs eat bone\"  ·  \"The bones were eaten by dogs\" - awkward ones stay; statistics filter", { "font-size": 13, fill: C.sub });
      TX(g, 60, 374, "Determinization drops *empty*; +plural tokens become real morphology.", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "article options incl. null" },
        { x: 480, c: C.teal, label: "sentence variants, one AMR" },
        { x: 720, c: C.orange, label: "voices: active + passive" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ra.setAttribute("opacity", clamp(e * 4, 0, 1));
          rb.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          sh.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          out.setAttribute("opacity", clamp(e * 4 - 2.5, 0, 1));
          ctr.set(["4", "5", "2"]);
        }
      };
    });
  /* ============ scene 4 — statistics rank the lattice ============ */
  step("Step 4: word bigrams and sense ranks score every path; corpus fluency wins.",
    "Sense ranks, *OR* disjunctions and bigram preference replace hand-built selection lists.",
    function (g) {
      TX(g, 60, 126, "The statistical extractor picks the path (Sec. 3-4, 8)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var rows = [
        ["photoes / potatos", "photos / potatoes", "morphology from data - no word list"],
        ["sell (sense rank 6)", "betray (sense rank 2)", "[sell<cozen]: off-primary senses rejected"],
        ["Dogs eat bone", "The dogs eat bones", "awkward path loses on corpus fluency"]
      ];
      var gr = S("g", {}, g);
      gr.setAttribute("opacity", 0);
      rows.forEach(function (r, i) {
        var y = 164 + i * 46;
        TX(gr, 60, y, r[0], { "font-size": 13, fill: C.dim });
        arrow(gr, 282, y - 4, 318, y - 4, C.dim);
        TX(gr, 328, y, r[1], { "font-size": 13, fill: C.teal, "font-weight": 700 });
        TX(gr, 560, y, r[2], { "font-size": 12, fill: C.sub });
      });
      var fb = S("g", {}, g);
      fb.setAttribute("opacity", 0);
      box(fb, 60, 300, 420, 64, C.blue, "");
      TX(fb, 270, 326, "score(path) = sum of log P(w_i | w_i-1)", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(fb, 270, 350, "word bigrams only - the stated quality ceiling", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      var lb = S("g", {}, g);
      lb.setAttribute("opacity", 0);
      box(lb, 520, 300, 380, 64, C.teal, "");
      TX(lb, 710, 326, "hundreds of nodes, thousands of arcs", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(lb, 710, 348, "-> rank, prune, emit top-N", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var nt = S("g", {}, g);
      nt.setAttribute("opacity", 0);
      TX(g, 60, 392, "No long-distance agreement, no collocation model - the paper says so.", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "betray's sense rank, chosen" },
        { x: 480, c: C.red, label: "sell's sense rank, rejected" },
        { x: 720, c: C.dim, label: "hand-written word lists" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          gr.setAttribute("opacity", clamp(e * 4, 0, 1));
          fb.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          lb.setAttribute("opacity", clamp(e * 4 - 1.5, 0, 1));
          nt.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          ctr.set(["2", "6", "0"]);
        }
      };
    });

  /* ============ scene 5 — headline: scale and legacy ============ */
  step("Result: trillions of encoded variants in the lattice; one fluent sentence ships.",
    "JP-English MT: lattices of hundreds of nodes encode trillions of variants; top-N shipped.",
    function (g) {
      TX(g, 60, 126, "Robust and scalable - the Test-of-Time argument (Sec. 8)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var f = S("g", {}, g);
      f.setAttribute("opacity", 0);
      box(f, 60, 164, 190, 84, C.blue, "");
      TX(f, 155, 196, "AMR from Japanese", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(f, 155, 218, "analysis, underspecified", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      arrow(f, 254, 206, 286, 206, C.dim);
      box(f, 290, 164, 190, 84, C.violet, "");
      TX(f, 385, 196, "word lattice", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(f, 385, 218, "hundreds of nodes,", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      TX(f, 385, 234, "thousands of arcs", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      arrow(f, 484, 206, 516, 206, C.dim);
      box(f, 520, 164, 190, 84, C.orange, "");
      TX(f, 615, 196, "encoded variants", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(f, 615, 218, "\"the trillions", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      TX(f, 615, 234, "and beyond\"", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      arrow(f, 714, 206, 746, 206, C.dim);
      box(f, 750, 164, 150, 84, C.teal, "");
      TX(f, 825, 196, "top-N paths", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(f, 825, 218, "fluent English", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      var lg = S("g", {}, g);
      lg.setAttribute("opacity", 0);
      TX(g, 60, 306, "Legacy: lattice + rerank = generate-then-rescore NLG;", { "font-size": 13, fill: C.sub });
      TX(g, 60, 328, "AMR input lineage feeds AMR-to-text banks and shared tasks;", { "font-size": 13, fill: C.sub });
      TX(g, 60, 350, "robustness from embracing ambiguity, not erasing it.", { "font-size": 13, fill: C.teal });
      var nt = S("g", {}, g);
      nt.setAttribute("opacity", 0);
      TX(g, 60, 386, "Demo ran live: isi.edu/natural-language/mt/nitrogen/", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "encoded syntactic variants" },
        { x: 480, c: C.teal, label: "fluent sentence emitted" },
        { x: 720, c: C.blue, label: "thousands of arcs" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          f.setAttribute("opacity", clamp(e * 4, 0, 1));
          lg.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          nt.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          ctr.set(["trillions", "1", "1000s"]);
        }
      };
    });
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
    TX(svg, 40, 54, "Nitrogen, ACL 1998: corpus-based NLG", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Underspecified AMR -> word lattice -> bigram pick: NLG without hand-written grammar.",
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