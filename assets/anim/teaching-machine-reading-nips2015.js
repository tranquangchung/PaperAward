/* Teaching Machines to Read and Comprehend (arXiv 1506.03340, NIPS 2015) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/teaching-machine-reading-nips2015.js"></script>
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

  /* ============ scene 1 - the task: cloze questions over news articles ============ */
  step("The task: for each news article, answer cloze questions - summary sentences with entities replaced by @entityN placeholders.",
    "Roughly 26 entities per document: the model must read and pick the right one.",
    function (g) {
      TX(g, 60, 122, "The task: answer cloze questions about an article", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      /* document card */
      S("rect", { x: 60, y: 142, width: 400, height: 190, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 80, 170, "ARTICLE (CNN)", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var docLines = [
        "@entity5 (CNN) -- A woman has been",
        "arrested after @entity2 arrived in",
        "@entity7. Police say @entity2 went to",
        "@entity7 to visit @entity4, where a",
        "dispute with @entity6 turned violent."
      ];
      for (var i = 0; i < docLines.length; i++) TX(g, 80, 200 + i * 26, docLines[i], { "font-size": 15, fill: C.ink });

      /* query card */
      S("rect", { x: 500, y: 142, width: 400, height: 190, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.6 }, g);
      TX(g, 520, 170, "CLOZE QUERY", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      TX(g, 520, 202, "@entity3  @entity2  went", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var blankBox = S("rect", { x: 744, y: 184, width: 100, height: 26, rx: 4, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      var ansTx = TX(g, 794, 203, "", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
      TX(g, 520, 238, "to  visit  @entity4", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 520, 280, "answer: pick the right entity", { "font-size": 14, fill: C.sub });
      var pick = TX(g, 520, 306, "@entity7  (a city in the article)", { "font-size": 15, fill: C.teal, "font-weight": 700, opacity: 0 });

      arrow(g, 462, 237, 498, 237, C.dim);

      TX(g, 60, 384, "Entities are anonymized to @entityN, so no world knowledge helps - the answer is always in the article.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 410, "Queries are summary sentences: the model learns from millions of (document, question, answer) triples.", { "font-size": 15, fill: C.sub });

      var ctr = makeCounters(g, [{ x: 835, c: C.orange, label: "entities per document (~)" }]);
      return { update: function (t) {
        var e = ease(t);
        var o1 = clamp((e - 0.35) / 0.3, 0, 1);
        ansTx.setAttribute("opacity", o1);
        ansTx.textContent = "@entity7";
        var o2 = clamp((e - 0.6) / 0.3, 0, 1);
        pick.setAttribute("opacity", o2);
        blankBox.setAttribute("stroke", C.teal);
        ctr.set(["~26"]);
        ctr.hide(clamp((e - 0.55) / 0.35, 0, 1));
      } };
    });

  /* ============ scene 2 - the dataset: CNN / Daily Mail at scale ============ */
  step("The dataset: ~90k CNN articles (380k queries) and ~197k Daily Mail articles (879k queries), mined automatically from article-summary pairs.",
    "Table 1: anonymized, clozed, and filtered to documents of at most 2000 tokens.",
    function (g) {
      TX(g, 60, 122, "Mining a dataset from news pipelines (Table 1)", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      /* CNN card */
      S("rect", { x: 60, y: 150, width: 390, height: 170, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 80, 180, "CNN / Daily Mail", { "font-size": 16, fill: C.blue, "font-weight": 800 });
      TX(g, 80, 212, "train documents", { "font-size": 14, fill: C.sub });
      TX(g, 430, 212, "90,266 / 196,961", { "font-size": 15, fill: C.ink, "text-anchor": "end", "font-weight": 700 });
      TX(g, 80, 240, "train queries", { "font-size": 14, fill: C.sub });
      TX(g, 430, 240, "380,298 / 879,450", { "font-size": 15, fill: C.ink, "text-anchor": "end", "font-weight": 700 });
      TX(g, 80, 268, "query vocab", { "font-size": 14, fill: C.sub });
      TX(g, 430, 268, "118k / 208k", { "font-size": 15, fill: C.ink, "text-anchor": "end", "font-weight": 700 });
      TX(g, 80, 296, "test queries", { "font-size": 14, fill: C.sub });
      TX(g, 430, 296, "3,198 / 53,182", { "font-size": 15, fill: C.ink, "text-anchor": "end", "font-weight": 700 });

      /* pipeline card */
      S("rect", { x: 490, y: 150, width: 410, height: 170, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 510, 180, "how queries are built", { "font-size": 16, fill: C.teal, "font-weight": 800 });
      var steps = [
        "1. take article highlight sentences",
        "2. map named entities to @entityN",
        "3. keep queries with >= 2 distinct entities",
        "4. drop documents longer than 2000 tokens"
      ];
      for (var i = 0; i < steps.length; i++) TX(g, 510, 212 + i * 27, steps[i], { "font-size": 14.5, fill: C.ink });

      TX(g, 60, 372, "CNN: April 2007 - April 2015 articles; Daily Mail: June 2010 - 2015. Human highlights = ready-made summaries.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 398, "The same pipeline scales to any news corpus - no manual annotation needed.", { "font-size": 15, fill: C.sub });

      var ctr = makeCounters(g, [{ x: 835, c: C.teal, label: "cloze queries (train, both)" }]);
      return { update: function (t) {
        var e = ease(t);
        ctr.set(["1.26M"]);
        ctr.hide(clamp((e - 0.55) / 0.35, 0, 1));
      } };
    });

  /* ============ scene 3 - encoders and the joint representation m(t) ============ */
  step("Both article and query are encoded by LSTMs into vectors y_t (position t) and u (query); a joint network scores every position against the query.",
    "m(t) = W3 tanh(W4 [u, y_t, y_d]) - the score is a function of the pair, not each side alone.",
    function (g) {
      TX(g, 60, 122, "Score every document position jointly with the query", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      /* query row */
      var qTokens = ["@", "entity3", "went", "to"];
      var qx = [];
      for (var i = 0; i < qTokens.length; i++) {
        box(g, 70 + i * 92, 140, 78, 40, C.orange, qTokens[i], 13);
        qx.push(70 + i * 92 + 39);
      }
      TX(g, 448, 166, "query -> LSTM -> u", { "font-size": 14, fill: C.orange, "font-weight": 700 });

      /* document row */
      var dTokens = ["@", "entity2", "went", "to", "@entity7", "to", "visit"];
      var dx = [];
      for (i = 0; i < dTokens.length; i++) {
        box(g, 60 + i * 118, 240, 102, 40, C.blue, dTokens[i], 13);
        dx.push(60 + i * 118 + 51);
      }
      TX(g, 60, 306, "article -> LSTM -> y_1 ... y_7  (y_d = final state)", { "font-size": 14, fill: C.blue, "font-weight": 700 });

      /* joint scorer */
      box(g, 330, 336, 300, 46, C.violet, "m(t) = W3 tanh(W4 [u, y_t, y_d])", 14);
      arrow(g, 480, 284, 480, 334, C.violet);

      /* score bars */
      var scores = [0.10, 0.86, 0.08, 0.05, 0.92, 0.07, 0.12];
      var bars = [];
      for (i = 0; i < scores.length; i++) {
        bars.push(S("rect", { x: 640 + i * 36, y: 380, width: 24, height: 2, fill: i === 4 ? C.teal : C.dim }, g));
      }
      TX(g, 640, 400, "m(t) per position", { "font-size": 13, fill: C.dim });
      var best = TX(g, 60, 430, "", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });

      var ctr = makeCounters(g, [{ x: 835, c: C.violet, label: "scores per document position" }]);
      return { update: function (t) {
        var e = ease(t);
        for (var i = 0; i < scores.length; i++) {
          var tgt = scores[i] * 90;
          var local = clamp((e - 0.15 - i * 0.06) / 0.3, 0, 1);
          bars[i].setAttribute("height", Math.max(1, tgt * local));
          bars[i].setAttribute("y", 380 - tgt * local);
        }
        var o = clamp((e - 0.7) / 0.3, 0, 1);
        best.setAttribute("opacity", o);
        best.textContent = "peak at @entity7 - the answer";
        ctr.set(["7"]);
        ctr.hide(clamp((e - 0.55) / 0.35, 0, 1));
      } };
    });

  /* ============ scene 4 - Attentive Reader: softmax over positions, weighted read ============ */
  step("Attentive Reader: softmax turns the scores into weights s(t); the read vector r is the weighted sum of document positions plus the query vector.",
    "Soft attention - differentiable, so the whole model trains by backprop.",
    function (g) {
      TX(g, 60, 122, "Attentive Reader: read by weights, not by one hidden state", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      /* weight bars over positions */
      var labels = ["@", "@ent2", "went", "to", "@ent7", "to", "visit"];
      var w = [0.06, 0.10, 0.05, 0.04, 0.62, 0.05, 0.08];
      for (var i = 0; i < labels.length; i++) {
        box(g, 70 + i * 112, 150, 96, 36, i === 4 ? C.teal : C.dim, labels[i], 12);
        var hh = 20 + w[i] * 160;
        S("rect", { x: 92 + i * 112, y: 330 - hh, width: 52, height: hh, rx: 3, fill: i === 4 ? C.teal : C.line,
          opacity: i === 4 ? 0.95 : 0.8 }, g);
        TX(g, 118 + i * 112, 348, (w[i] * 100).toFixed(0) + "%", { "font-size": 13, fill: i === 4 ? C.teal : C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: 330, x2: 880, y2: 330, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, 372, "s(t) = softmax(m(t)):  weights sum to 1 over all positions", { "font-size": 15, fill: C.sub });

      /* read + classify */
      box(g, 60, 390, 250, 44, C.violet, "r = sum_t s(t) y_t + g_AR", 14);
      arrow(g, 312, 412, 360, 412, C.dim);
      box(g, 362, 390, 210, 44, C.blue, "softmax -> answer", 14);

      var vs = TX(g, 60, 468, "vs. Deep LSTM Reader: 57.0% -> 63.0% (CNN)", { "font-size": 15, fill: C.teal, "font-weight": 700, opacity: 0 });

      var ctr = makeCounters(g, [{ x: 835, c: C.teal, label: "weight on @entity7 after warmup" }]);
      return { update: function (t) {
        var e = ease(t);
        var o = clamp((e - 0.6) / 0.3, 0, 1);
        vs.setAttribute("opacity", o);
        ctr.set(["62%"]);
        ctr.hide(clamp((e - 0.55) / 0.35, 0, 1));
      } };
    });

  /* ============ scene 5 - Impatient Reader: several attention hops ============ */
  step("Impatient Reader: instead of one soft read, take N hops - each hop scores positions using the previous read vector, so attention can move through the document.",
    "Each r^(i) conditions the next m(i,t): the model reads in sequence, like stepping through the article.",
    function (g) {
      TX(g, 60, 122, "Impatient Reader: N attention hops (Fig. 1b, Fig. 10)", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      /* three hop stations */
      var hops = [
        { x: 90, name: "hop 1", focus: 1, cap: "spots @entity2 first" },
        { x: 390, name: "hop 2", focus: 4, cap: "moves to @entity7" },
        { x: 690, name: "hop 3", focus: 0, cap: "checks the query entity" }
      ];
      for (var h = 0; h < hops.length; h++) {
        var hp = hops[h];
        box(g, hp.x, 140, 170, 52, C.violet, hp.name + ": m(i,t)", 14);
        /* mini document strip */
        for (var i = 0; i < 7; i++) {
          var on = i === hp.focus;
          S("rect", { x: hp.x + i * 23, y: 230, width: 18, height: 34, rx: 3,
            fill: on ? C.teal : C.line, opacity: on ? 0.95 : 0.7 }, g);
        }
        TX(g, hp.x + 85, 288, hp.cap, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        var rTx = TX(g, hp.x + 85, 214, "r^(1)", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
        rTx.textContent = h === 0 ? "u (query)" : "r^(" + h + ")";
      }
      arrow(g, 262, 166, 388, 166, C.orange);
      arrow(g, 562, 166, 688, 166, C.orange);

      TX(g, 60, 340, "m(i,t) = W3 tanh(W4 [y_t, r^(i-1), g_AR]);   r^(i) = sum_t a(i,t) y_t + r^(i-1)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 384, "The paper's heat maps (Fig. 10) show attention sliding across entities over timesteps 1, 2, 3.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 410, "Hard attention trained by REINFORCE also works; soft + hops is simpler here.", { "font-size": 15, fill: C.sub });

      var ctr = makeCounters(g, [{ x: 835, c: C.violet, label: "hops used (best setting)" }]);
      return { update: function (t) {
        var e = ease(t);
        ctr.set(["N hops"]);
        ctr.hide(clamp((e - 0.55) / 0.35, 0, 1));
      } };
    });

  /* ============ scene 6 - headline: Table 5, CNN test accuracy ============ */
  step("Result: attention readers beat every heuristic baseline on CNN test accuracy - Impatient Reader tops at 63.8%, with 63.0% from the single-attention Attentive Reader.",
    "Table 5 (CNN column): Max-freq 33.2, Uniform 39.4, Deep LSTM 57.0, Attentive 63.0, Impatient 63.8.",
    function (g) {
      TX(g, 60, 122, "CNN test accuracy - heuristic vs. attention readers (Table 5)", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var rows = [
        { name: "Max-freq baseline", v: 33.2, c: C.dim },
        { name: "Uniform Reader", v: 39.4, c: C.dim },
        { name: "Deep LSTM Reader", v: 57.0, c: C.blue },
        { name: "Attentive Reader", v: 63.0, c: C.violet },
        { name: "Impatient Reader", v: 63.8, c: C.teal }
      ];
      var barW = [], valTx = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 146 + i * 52;
        TX(g, 60, y + 24, rows[i].name, { "font-size": 16, fill: C.sub });
        barW.push(S("rect", { x: 290, y: y, width: 0, height: 32, rx: 4, fill: rows[i].c, opacity: rows[i].c === C.dim ? 0.75 : 0.95 }, g));
        valTx.push(TX(g, 300, y + 23, "", { "font-size": 16, fill: C.ink, "font-weight": 700 }));
      }
      var note = TX(g, 60, 470, "On Daily Mail: Impatient 68.0 vs. Attentive 69.0 - one attention is nearly enough.", { "font-size": 15, fill: C.sub, opacity: 0 });

      var ctr = makeCounters(g, [{ x: 835, c: C.teal, label: "Impatient Reader · CNN" }]);
      return { update: function (t) {
        var e = ease(t);
        for (var i = 0; i < rows.length; i++) {
          var local = clamp((e - 0.1 - i * 0.1) / 0.35, 0, 1);
          var wpx = rows[i].v * 7.2 * local;
          barW[i].setAttribute("width", wpx);
          valTx[i].setAttribute("x", 300 + wpx + 8);
          valTx[i].textContent = local > 0.5 ? rows[i].v.toFixed(1) : "";
        }
        note.setAttribute("opacity", clamp((e - 0.75) / 0.25, 0, 1));
        ctr.set(["63.8%"]);
        ctr.hide(clamp((e - 0.55) / 0.35, 0, 1));
      } };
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
    TX(svg, 40, 54, "Teaching Machines to Read and Comprehend", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cloze questions on CNN/Daily Mail; attention over the article lifts CNN accuracy to 63.8%.",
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