/* When Not to Trust Language Models: Parametric and Non-Parametric Memories (ACL 2023)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/adaptive-retrieval-acl2023.js"></script>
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
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* rounded chip with centered label; returns group for opacity control */
  function chip(g, cx, cy, w, h, label, col, fs) {
    var grp = S("g", null, g);
    S("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2,
      fill: "none", stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, cx, cy + (fs || 14) * 0.36, label, { "font-size": fs || 14, fill: col,
      "text-anchor": "middle", "font-weight": "600" });
    return grp;
  }

  /* small line-chart helper: axes + animated polyline through normalized points */
  function axes(g, x, y, w, h, xlab, ylab) {
    S("line", { x1: x, y1: y + h, x2: x + w, y2: y + h, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: x, y1: y + h, x2: x, y2: y, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, x + w, y + h + 22, xlab, { "font-size": 13, fill: C.dim, "text-anchor": "end" });
    TX(g, x - 10, y + 4, ylab, { "font-size": 13, fill: C.dim, "text-anchor": "end" });
  }
  function curve(g, x, y, w, h, pts, col, dash) {
    var d = "";
    for (var i = 0; i < pts.length; i++) {
      var px = x + pts[i][0] * w, py = y + h - pts[i][1] * h;
      d += (i === 0 ? "M" : "L") + px.toFixed(1) + " " + py.toFixed(1);
    }
    var p = S("path", { d: d, stroke: col, "stroke-width": 3, fill: "none",
      "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
    if (dash) p.setAttribute("stroke-dasharray", dash);
    var len = 900;
    try { len = p.getTotalLength(); } catch (e) { len = 900; }
    p.setAttribute("stroke-dasharray", len);
    p.setAttribute("stroke-dashoffset", len);
    return {
      el: p, len: len,
      draw: function (f) { p.setAttribute("stroke-dashoffset", len * (1 - clamp(f, 0, 1))); }
    };
  }

  /* ============ scene 1 — building PopQA ============ */
  step("PopQA: sample a knowledge triple from Wikidata, template it into a question, then score its popularity from Wikipedia monthly pageviews - 14,174 questions, 16 relation types.",
    "Every question carries a popularity label measured before any model existed.",
    function (g) {
      heading(g, "Step 1 - build the benchmark from Wikidata");
      /* triple */
      TX(g, 200, 165, "Wikidata triple", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      chip(g, 110, 205, 150, 36, "Louisiana", C.blue, 15);
      TX(g, 200, 211, "capital of", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      chip(g, 292, 205, 150, 36, "Baton Rouge", C.teal, 15);
      /* arrow */
      var arr = S("path", { d: "M380 205 L430 205 M420 197 L434 205 L420 213", stroke: C.dim,
        "stroke-width": 2, fill: "none", "stroke-linecap": "round" }, g);
      /* question */
      var qbox = S("g", null, g);
      S("rect", { x: 450, y: 175, width: 260, height: 62, rx: 12, fill: "none",
        stroke: C.line, "stroke-width": 1.5 }, qbox);
      TX(qbox, 580, 200, "templated question", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(qbox, 580, 224, "What is the capital of Louisiana?",
        { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": "600" });
      /* arrow */
      var arr2 = S("path", { d: "M720 205 L765 205 M755 197 L769 205 L755 213", stroke: C.dim,
        "stroke-width": 2, fill: "none", "stroke-linecap": "round" }, g);
      /* popularity mini-chart */
      var ax = axes(g, 780, 150, 140, 90, "", "views");
      TX(g, 850, 270, "popularity", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var popCurve = curve(g, 780, 150, 140, 90,
        [[0, 0.15], [0.2, 0.3], [0.4, 0.75], [0.6, 1], [0.8, 0.7], [1, 0.55]], C.orange);
      /* bottom facts */
      var f1 = TX(g, 480, 360, "Louisiana pageviews over months -> one popularity score per question",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var f2 = TX(g, 480, 400, "14,174 questions  -  16 relation types  -  head entities span popular to obscure",
        { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      f1.setAttribute("opacity", 0); f2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var a = seg(t, 0.1, 0.35), b = seg(t, 0.4, 0.65), c = seg(t, 0.7, 0.9);
          qbox.setAttribute("opacity", a);
          arr.setAttribute("opacity", a);
          arr2.setAttribute("opacity", b);
          popCurve.draw(b);
          f1.setAttribute("opacity", c);
          f2.setAttribute("opacity", seg(t, 0.8, 0.95));
        }
      };
    });

  /* ============ scene 2 — popularity predicts memorization ============ */
  step("Ask 10 language models: the more popular a fact, the more likely they answer from memory - Pearson r ~ 0.4 for GPT-3 davinci-003, but only ~ 0.1 for a 1.3B model.",
    "Vanilla accuracy: GPT-3 davinci-003 35%, GPT-Neo 20B 25%, smallest OPT 1.3B ~ 15%.",
    function (g) {
      heading(g, "Step 2 - popularity predicts parametric knowledge");
      /* left: accuracy vs popularity curves */
      axes(g, 80, 160, 340, 240, "question popularity (percentile)", "accuracy");
      var hi = curve(g, 80, 160, 340, 240,
        [[0, 0.12], [0.2, 0.2], [0.4, 0.32], [0.6, 0.45], [0.8, 0.6], [1, 0.72]], C.teal);
      var lo = curve(g, 80, 160, 340, 240,
        [[0, 0.1], [0.2, 0.14], [0.4, 0.18], [0.6, 0.24], [0.8, 0.3], [1, 0.38]], C.dim, "7 7");
      TX(g, 440, 175, "GPT-3 davinci-003", { "font-size": 13, fill: C.teal, "text-anchor": "end" });
      TX(g, 440, 195, "GPT-Neo 1.3B", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      /* right: correlation stats */
      var r1 = TX(g, 540, 200, "r = 0.4", { "font-size": 34, "font-weight": 800, fill: C.teal });
      var r1b = TX(g, 540, 228, "popularity vs accuracy, GPT-3 davinci-003", { "font-size": 14, fill: C.sub });
      var r2 = TX(g, 540, 285, "r = 0.1", { "font-size": 34, "font-weight": 800, fill: C.dim });
      var r2b = TX(g, 540, 313, "same measure, GPT-Neo 1.3B - barely a signal", { "font-size": 14, fill: C.sub });
      r1.setAttribute("opacity", 0); r1b.setAttribute("opacity", 0);
      r2.setAttribute("opacity", 0); r2b.setAttribute("opacity", 0);
      var note = TX(g, 730, 400, "10 models probed, 1.3B - 20B",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          hi.draw(seg(t, 0.05, 0.45));
          lo.draw(seg(t, 0.2, 0.6));
          var a = seg(t, 0.45, 0.65);
          r1.setAttribute("opacity", a); r1b.setAttribute("opacity", a);
          var b = seg(t, 0.65, 0.85);
          r2.setAttribute("opacity", b); r2b.setAttribute("opacity", b);
          note.setAttribute("opacity", seg(t, 0.85, 0.95));
        }
      };
    });

  /* ============ scene 3 — scaling lifts only the popular end ============ */
  step("Scale each family 10x and the popular end climbs (50% -> 70%) while the long tail stays stuck near 15-19% - bigger models memorize head facts, not tail facts.",
    "Tail accuracy across GPT-Neo 6B / 20B and GPT-3 davinci-003: 15% / 16% / 19%.",
    function (g) {
      heading(g, "Step 3 - scaling only rescues popular facts");
      axes(g, 80, 160, 340, 240, "question popularity (percentile)", "accuracy");
      /* small model: flat-ish; large model: rising; tail band shaded */
      var band = S("rect", { x: 80, y: 160, width: 85, height: 240, fill: C.red, opacity: 0 }, g);
      var small = curve(g, 80, 160, 340, 240,
        [[0, 0.16], [0.25, 0.22], [0.5, 0.3], [0.75, 0.4], [1, 0.5]], C.dim);
      var large = curve(g, 80, 160, 340, 240,
        [[0, 0.17], [0.25, 0.3], [0.5, 0.5], [0.75, 0.62], [1, 0.7]], C.teal);
      TX(g, 428, 284, "small model", { "font-size": 13, fill: C.dim });
      TX(g, 428, 236, "large model", { "font-size": 13, fill: C.teal });
      /* tail callout */
      var tail = TX(g, 122, 340, "tail ~15%", { "font-size": 15, "font-weight": 700, fill: C.red,
        "text-anchor": "middle" });
      tail.setAttribute("opacity", 0);
      /* right: three tail numbers */
      TX(g, 540, 180, "Least-popular 4,000 questions:", { "font-size": 15, fill: C.sub });
      var rows = [
        { lab: "GPT-Neo 6B", val: "15%", f: 15 / 25, col: C.dim },
        { lab: "GPT-Neo 20B", val: "16%", f: 16 / 25, col: C.dim },
        { lab: "GPT-3 davinci-003", val: "19%", f: 19 / 25, col: C.red }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++)
        bars.push(hbarSimple(g, 540, 230 + i * 64, 320, 18, rows[i].col, rows[i].lab, rows[i].val, rows[i].f));
      var punch = TX(g, 700, 445, "scaling is not enough for the tail",
        { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      punch.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var a = seg(t, 0.05, 0.5), b = seg(t, 0.25, 0.7);
          small.draw(a); large.draw(b);
          band.setAttribute("opacity", seg(t, 0.55, 0.7) * 0.12);
          tail.setAttribute("opacity", seg(t, 0.6, 0.75));
          for (var i = 0; i < bars.length; i++) {
            var f = seg(t, 0.5 + i * 0.1, 0.65 + i * 0.1);
            bars[i].set(bars[i].frac * f, f > 0.5);
          }
          punch.setAttribute("opacity", seg(t, 0.85, 0.95));
        }
      };
    });

  /* hbar variant with preset fraction */
  function hbarSimple(g, x, y, w, h, col, label, valueText, frac) {
    var grp = S("g", null, g);
    TX(grp, x, y - 6, label, { "font-size": 14, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 4, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      frac: frac,
      set: function (f, showVal) {
        fill.setAttribute("width", Math.max(2, w * f));
        val.setAttribute("opacity", showVal ? 1 : 0);
      }
    };
  }

  /* ============ scene 4 — the 2x2 of Table 1 ============ */
  step("Slice every question by what the LM and a retriever each get right: when the model already knows the answer, retrieval makes it WORSE (14% vs 50%) - it second-guesses its own memory.",
    "Quadrants = Table 1, GPT-3 davinci-003 on PopQA; share of questions in brackets.",
    function (g) {
      heading(g, "Step 4 - when does retrieval help? (Table 1)");
      /* 2x2 grid */
      var x0 = 300, y0 = 170, cw = 170, ch = 120;
      TX(g, x0 + cw, y0 - 34, "retrieval RIGHT", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g, x0 + cw * 3, y0 - 34, "retrieval wrong", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var rA = TX(g, x0 - 60, y0 + ch * 0.5, "LM", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var rB = TX(g, x0 - 60, y0 + ch * 0.5 + 18, "right", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var rC = TX(g, x0 - 60, y0 + ch * 1.5, "LM", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var rD = TX(g, x0 - 60, y0 + ch * 1.5 + 18, "wrong", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var cells = [
        { x: x0, y: y0, big: "83%", sub: "both right  (24%)", col: C.teal },
        { x: x0 + cw, y: y0, big: "14%", sub: "retrieval HURTS  (10%)", col: C.red },
        { x: x0, y: y0 + ch, big: "88%", sub: "retrieval saves it  (17%)", col: C.blue },
        { x: x0 + cw, y: y0 + ch, big: "11%", sub: "neither knows  (49%)", col: C.dim }
      ];
      var cellEls = [];
      for (var i = 0; i < cells.length; i++) {
        var cc = cells[i];
        var grp = S("g", null, g);
        S("rect", { x: cc.x + 6, y: cc.y + 6, width: cw - 12, height: ch - 12, rx: 12,
          fill: "none", stroke: cc.col, "stroke-width": 1.8 }, grp);
        TX(grp, cc.x + cw / 2, cc.y + ch / 2 + 2, cc.big,
          { "font-size": 30, "font-weight": 800, fill: cc.col, "text-anchor": "middle" });
        TX(grp, cc.x + cw / 2, cc.y + ch / 2 + 30, cc.sub,
          { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        grp.setAttribute("opacity", 0);
        cellEls.push(grp);
      }
      /* baseline: LM alone 50% */
      var base = TX(g, 730, 210, "LM alone:", { "font-size": 15, fill: C.sub });
      var base2 = TX(g, 730, 245, "50%", { "font-size": 34, "font-weight": 800, fill: C.ink });
      var warn = TX(g, 730, 300, "always-retrieve drops it to 41%",
        { "font-size": 14, fill: C.red });
      base.setAttribute("opacity", 0); base2.setAttribute("opacity", 0); warn.setAttribute("opacity", 0);
      var punch = TX(g, 480, 460, "Retrieval is only safe where memory is weak.",
        { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      punch.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var order = [0, 3, 2, 1]; /* nice right, neither, saves, hurts */
          for (var k = 0; k < order.length; k++)
            cellEls[order[k]].setAttribute("opacity", seg(t, 0.05 + k * 0.13, 0.2 + k * 0.13));
          var b = seg(t, 0.6, 0.75);
          base.setAttribute("opacity", b); base2.setAttribute("opacity", b);
          warn.setAttribute("opacity", seg(t, 0.7, 0.85));
          punch.setAttribute("opacity", seg(t, 0.85, 0.95));
        }
      };
    });

  /* ============ scene 5 — the adaptive gate ============ */
  step("So gate on popularity: if a fact is popular enough, trust the LM's memory; if it is obscure, retrieve a paragraph first. One threshold per relation beats every fixed strategy.",
    "Adaptive Retrieval: 46.5% best overall (+5.3); ~40% of questions retrieved; -9% latency, -15% API cost vs always-retrieve.",
    function (g) {
      heading(g, "Step 5 - one popularity threshold does the routing");
      /* question node */
      var q = S("g", null, g);
      S("rect", { x: 100, y: 210, width: 190, height: 64, rx: 12, fill: "none",
        stroke: C.line, "stroke-width": 1.6 }, q);
      TX(q, 195, 236, "new question", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(q, 195, 258, "pop(s) = ?", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      /* gate diamond */
      var gate = S("path", { d: "M480 190 L560 242 L480 294 L400 242 Z", fill: "none",
        stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 480, 238, "pop < tau[R] ?", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 258, "(per relation)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      /* edges */
      var e1 = S("path", { d: "M290 242 L400 242", stroke: C.dim, "stroke-width": 2, fill: "none" }, g);
      var eYes = S("path", { d: "M480 190 L480 150 L700 150 M690 142 L704 150 L690 158",
        stroke: C.teal, "stroke-width": 2, fill: "none" }, g);
      var eNo = S("path", { d: "M480 294 L480 340 L700 340 M690 332 L704 340 L690 348",
        stroke: C.blue, "stroke-width": 2, fill: "none" }, g);
      TX(g, 585, 138, "obscure -> retrieve", { "font-size": 13, fill: C.teal });
      TX(g, 585, 368, "popular -> trust memory", { "font-size": 13, fill: C.blue });
      /* outcomes */
      var o1 = chip(g, 800, 150, 180, 46, "retriever.top1 + LM", C.teal, 14);
      var o2 = chip(g, 800, 340, 180, 46, "LM answers alone", C.blue, 14);
      o1.setAttribute("opacity", 0); o2.setAttribute("opacity", 0);
      /* bottom numbers */
      var n1 = TX(g, 170, 445, "46.5%", { "font-size": 30, "font-weight": 800, fill: C.teal });
      var n1b = TX(g, 170, 468, "best overall (+5.3)", { "font-size": 13, fill: C.sub });
      var n2 = TX(g, 430, 445, "~40%", { "font-size": 30, "font-weight": 800, fill: C.blue });
      var n2b = TX(g, 430, 468, "of questions retrieved", { "font-size": 13, fill: C.sub });
      var n3 = TX(g, 690, 445, "-9% / -15%", { "font-size": 30, "font-weight": 800, fill: C.orange });
      var n3b = TX(g, 690, 468, "latency / API cost vs always", { "font-size": 13, fill: C.sub });
      n1.setAttribute("opacity", 0); n1b.setAttribute("opacity", 0);
      n2.setAttribute("opacity", 0); n2b.setAttribute("opacity", 0);
      n3.setAttribute("opacity", 0); n3b.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var a = seg(t, 0.05, 0.3);
          q.setAttribute("opacity", a);
          e1.setAttribute("opacity", a);
          gate.setAttribute("opacity", seg(t, 0.2, 0.4));
          var y = seg(t, 0.4, 0.6);
          eYes.setAttribute("opacity", y);
          o1.setAttribute("opacity", y);
          var n = seg(t, 0.55, 0.75);
          eNo.setAttribute("opacity", n);
          o2.setAttribute("opacity", n);
          var s = seg(t, 0.75, 0.95);
          n1.setAttribute("opacity", s); n1b.setAttribute("opacity", s);
          n2.setAttribute("opacity", seg(t, 0.8, 1)); n2b.setAttribute("opacity", seg(t, 0.8, 1));
          n3.setAttribute("opacity", seg(t, 0.85, 1)); n3b.setAttribute("opacity", seg(t, 0.85, 1));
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
    TX(svg, 40, 54, "When Not to Trust Language Models", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mallen et al., ACL 2023 - popularity of a fact decides whether to retrieve or trust the model's memory.",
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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