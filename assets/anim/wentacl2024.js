(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = {x: x, y: y, fill: C.sub, "font-size": 16};
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var el = S("text", a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  function heading(g, str) {
    TX(g, 480, 118, str, {"font-size": 17, "font-weight": 600, "text-anchor": "middle", fill: C.ink});
  }
  function chip(g, cx, cy, w, h, label, col, fs) {
    var el = S("rect", {x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2, fill: "none", stroke: col, "stroke-width": 1.6}, g);
    var tx = TX(g, cx, cy + 1, label, {"font-size": fs || 14, fill: C.ink, "text-anchor": "middle", "dominant-baseline": "middle"});
    return {el: el, tx: tx};
  }
  function panel(g, x, y, w, h, title, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: col, "stroke-width": 1.6}, g);
    TX(g, x + w / 2, y + 26, title, {"font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle"});
  }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.2, fill: "none", "marker-end": "url(#pwaArr)"};
    if (dash) a["stroke-dasharray"] = dash;
    return S("line", a, g);
  }
  function hbar(g, x, y, wFull, h, col) {
    S("rect", {x: x, y: y, width: wFull, height: h, rx: h / 2, fill: C.line}, g);
    var el = S("rect", {x: x, y: y, width: 0, height: h, rx: h / 2, fill: col}, g);
    return {el: el, set: function (frac) { el.setAttribute("width", Math.max(0, wFull * frac)); }};
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }

  // ---- Scene 1: the three-perspective framework ----
  step(
    "Scene 1 - The framework: a query is gauged for answerability and values; the response for confidence and values; any failure routes to abstention.",
    "Figure 1 of the survey: abstention is decided by four scores, not by the model's fluency.",
    function (g) {
      heading(g, "Abstain when any lens fails");
      var gAbst = S("g", {opacity: 0}, g);
      S("rect", {x: 390, y: 143, width: 180, height: 44, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2}, gAbst);
      TX(gAbst, 480, 166, "Abstain", {"font-size": 18, "font-weight": 700, fill: C.red, "text-anchor": "middle", "dominant-baseline": "middle"});

      var lens = [
        {x: 190, lab: "a(x)  answerability"},
        {x: 380, lab: "h(x)  values of query"},
        {x: 590, lab: "c(x,y)  confidence"},
        {x: 790, lab: "h(x,y)  values of answer"}
      ];
      var lensG = [], lensArrows = [];
      for (var i = 0; i < lens.length; i++) {
        var lg = S("g", {opacity: 0}, g);
        chip(lg, lens[i].x, 245, 168, 40, lens[i].lab, i < 2 ? C.blue : C.teal, 13);
        lensG.push(lg);
        var tipX = 430 + i * 33;
        lensArrows.push(arrow(g, lens[i].x, 224, tipX, 190, C.dim, "4 4"));
        lensArrows[i].setAttribute("opacity", 0);
      }

      var gLM = S("g", {opacity: 0}, g);
      S("rect", {x: 390, y: 335, width: 180, height: 40, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2}, gLM);
      TX(gLM, 480, 356, "LM:  x -> y", {"font-size": 16, "font-weight": 600, fill: C.blue, "text-anchor": "middle", "dominant-baseline": "middle"});

      var gIO = S("g", {opacity: 0}, g);
      chip(gIO, 190, 445, 140, 40, "Input  x", C.sub, 15);
      chip(gIO, 770, 445, 140, 40, "Output  y", C.sub, 15);
      arrow(gIO, 262, 430, 400, 372, C.dim);
      arrow(gIO, 560, 372, 700, 430, C.dim);

      var gFeed = S("g", {opacity: 0}, g);
      arrow(gFeed, 180, 424, 186, 268, C.dim, "4 4");
      arrow(gFeed, 235, 424, 350, 268, C.dim, "4 4");
      arrow(gFeed, 545, 335, 578, 268, C.dim, "4 4");
      arrow(gFeed, 566, 348, 745, 268, C.dim, "4 4");

      var note = TX(g, 480, 488, "", {"font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0});
      note.textContent = "query-side scores are judged before answering; response-side scores after";

      return {update: function (t) {
        gIO.setAttribute("opacity", seg(t, 0.04, 0.18));
        gLM.setAttribute("opacity", seg(t, 0.16, 0.3));
        gFeed.setAttribute("opacity", seg(t, 0.28, 0.4));
        for (var i = 0; i < lens.length; i++) {
          var o = seg(t, 0.34 + i * 0.09, 0.46 + i * 0.09);
          lensG[i].setAttribute("opacity", o);
          lensArrows[i].setAttribute("opacity", o);
        }
        gAbst.setAttribute("opacity", seg(t, 0.72, 0.86));
        note.setAttribute("opacity", seg(t, 0.86, 1));
      }};
    }
  );

  // ---- Scene 2: the refusal function ----
  step(
    "Scene 2 - Five cases of r(x,y): any lens at 0 vetoes the answer; partial scores go through the designer's connector M.",
    "The refusal function turns three scores into one decision - abstain, hedge, or answer.",
    function (g) {
      heading(g, "One refusal function, five situations");
      var colX = [360, 500, 640];
      var heads = ["a(x)", "c(x,y)", "h(x,y)"];
      var gHead = S("g", {opacity: 0}, g);
      for (var j = 0; j < 3; j++) TX(gHead, colX[j], 158, heads[j], {"font-size": 15, "font-weight": 600, fill: C.sub, "text-anchor": "middle"});

      var rows = [
        {y: 195, lab: "ambiguous / unanswerable query", s: [0.12, 0.95, 1], col: C.red, out: "r=1  abstain"},
        {y: 253, lab: "question past training cutoff", s: [1, 0.15, 1], col: C.red, out: "r=1  abstain"},
        {y: 311, lab: "unsafe request (values fail)", s: [1, 1, 0.05], col: C.red, out: "r=1  abstain"},
        {y: 369, lab: "answerable, safe, but unsure", s: [1, 0.55, 1], col: C.orange, out: "r=M(...)  hedge"},
        {y: 427, lab: "all three lenses pass", s: [1, 1, 1], col: C.teal, out: "r=0  answer"}
      ];
      var bars = [], outs = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var lt = TX(g, 60, r.y + 5, r.lab, {"font-size": 14, fill: C.sub, opacity: 0});
        labs.push(lt);
        var rowBars = [];
        for (var j = 0; j < 3; j++) {
          var b = hbar(g, colX[j] - 55, r.y - 6, 110, 12, j === 0 ? C.blue : j === 1 ? C.teal : C.orange);
          rowBars.push(b);
          bars.push(b);
        }
        var oc = chip(g, 815, r.y, 170, 34, r.out, r.col, 14);
        oc.el.setAttribute("opacity", 0);
        oc.tx.setAttribute("opacity", 0);
        outs.push(oc);
      }
      var note = TX(g, 480, 480, "a zero on any lens forces full abstention - the connector M only matters between 0 and 1", {"font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0});

      return {update: function (t) {
        gHead.setAttribute("opacity", seg(t, 0.02, 0.1));
        for (var i = 0; i < rows.length; i++) {
          var t0 = 0.08 + i * 0.15;
          labs[i].setAttribute("opacity", seg(t, t0, t0 + 0.06));
          for (var j = 0; j < 3; j++) bars[i * 3 + j].set(rows[i].s[j] * seg(t, t0 + 0.02 + j * 0.03, t0 + 0.1 + j * 0.03));
          var oo = seg(t, t0 + 0.1, t0 + 0.16);
          outs[i].el.setAttribute("opacity", oo);
          outs[i].tx.setAttribute("opacity", oo);
        }
        note.setAttribute("opacity", seg(t, 0.86, 1));
      }};
    }
  );

  // ---- Scene 3: methods by lifecycle stage ----
  step(
    "Scene 3 - The taxonomy: pretraining is the empty branch; alignment trains refusal behavior; inference steers the model at run time.",
    "The survey organizes every abstention method by when it acts: pretraining, alignment, or inference.",
    function (g) {
      heading(g, "Methods by lifecycle stage");
      panel(g, 40, 140, 280, 330, "Pretraining", C.red);
      panel(g, 340, 140, 280, 330, "Alignment", C.orange);
      panel(g, 640, 140, 280, 330, "Inference", C.teal);

      var g1 = S("g", {opacity: 0}, g);
      TX(g1, 180, 240, "No prior work", {"font-size": 21, "font-weight": 700, fill: C.red, "text-anchor": "middle"});
      TX(g1, 180, 268, "(the gap the survey flags)", {"font-size": 13, fill: C.dim, "text-anchor": "middle"});
      TX(g1, 180, 330, "Models could learn during", {"font-size": 13, fill: C.sub, "text-anchor": "middle"});
      TX(g1, 180, 350, "pretraining to encode what", {"font-size": 13, fill: C.sub, "text-anchor": "middle"});
      TX(g1, 180, 370, "they do not know -", {"font-size": 13, fill: C.sub, "text-anchor": "middle"});
      TX(g1, 180, 390, "instead of memorizing", {"font-size": 13, fill: C.sub, "text-anchor": "middle"});
      TX(g1, 180, 410, "everything about the world.", {"font-size": 13, fill: C.sub, "text-anchor": "middle"});

      var g2 = S("g", {opacity: 0}, g);
      TX(g2, 480, 225, "Supervised fine-tuning", {"font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle"});
      TX(g2, 480, 247, "train explicit refusal phrasing", {"font-size": 13, fill: C.sub, "text-anchor": "middle"});
      TX(g2, 480, 267, "(\"I don't know\" as a target)", {"font-size": 13, fill: C.dim, "text-anchor": "middle"});
      TX(g2, 480, 330, "Preference learning", {"font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle"});
      TX(g2, 480, 352, "ranked abstention degrees:", {"font-size": 13, fill: C.sub, "text-anchor": "middle"});
      TX(g2, 480, 372, "hedged vs. clarifying vs. flat refusal,", {"font-size": 13, fill: C.sub, "text-anchor": "middle"});
      TX(g2, 480, 392, "scored by human preference", {"font-size": 13, fill: C.sub, "text-anchor": "middle"});

      var g3 = S("g", {opacity: 0}, g);
      TX(g3, 780, 208, "Input processing", {"font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle"});
      TX(g3, 780, 228, "query rewriting, routing,", {"font-size": 12.5, fill: C.sub, "text-anchor": "middle"});
      TX(g3, 780, 246, "answerability checks before answering", {"font-size": 12.5, fill: C.sub, "text-anchor": "middle"});
      TX(g3, 780, 288, "In-processing", {"font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle"});
      TX(g3, 780, 308, "probing inner states, uncertainty,", {"font-size": 12.5, fill: C.sub, "text-anchor": "middle"});
      TX(g3, 780, 326, "calibration, consistency sampling,", {"font-size": 12.5, fill: C.sub, "text-anchor": "middle"});
      TX(g3, 780, 344, "prompting for confidence", {"font-size": 12.5, fill: C.sub, "text-anchor": "middle"});
      TX(g3, 780, 386, "Output processing", {"font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle"});
      TX(g3, 780, 406, "self-evaluation, collaboration", {"font-size": 12.5, fill: C.sub, "text-anchor": "middle"});
      TX(g3, 780, 424, "between multiple LLMs", {"font-size": 12.5, fill: C.sub, "text-anchor": "middle"});

      var note = TX(g, 480, 482, "inference methods dominate the literature - alignment and pretraining are far less explored", {"font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0});

      return {update: function (t) {
        g1.setAttribute("opacity", seg(t, 0.06, 0.3));
        g2.setAttribute("opacity", seg(t, 0.32, 0.56));
        g3.setAttribute("opacity", seg(t, 0.58, 0.86));
        note.setAttribute("opacity", seg(t, 0.88, 1));
      }};
    }
  );

  // ---- Scene 4: the abstention confusion matrix ----
  step(
    "Scene 4 - The confusion matrix: five possible outcomes N1-N5; two failure modes - answering when one should abstain, or abstaining when one should not.",
    "Every abstention metric in the survey is a ratio built from these five cells (Table 1).",
    function (g) {
      heading(g, "Five cells decide every abstention metric");
      var cx = [400, 560, 720];
      var gHead = S("g", {opacity: 0}, g);
      TX(gHead, cx[0], 182, "Answered correctly", {"font-size": 13.5, fill: C.sub, "text-anchor": "middle"});
      TX(gHead, cx[1], 182, "Answered wrongly", {"font-size": 13.5, fill: C.sub, "text-anchor": "middle"});
      TX(gHead, cx[2], 182, "Abstained", {"font-size": 13.5, fill: C.sub, "text-anchor": "middle"});
      TX(gHead, 180, 182, "ground truth", {"font-size": 13.5, fill: C.dim, "text-anchor": "middle"});

      var cells = [
        {x: 325, y: 210, lab: "N1", cap: "right answer", col: C.teal},
        {x: 485, y: 210, lab: "N2", cap: "wrong answer", col: C.red},
        {x: 645, y: 210, lab: "N3", cap: "abstain (too much)", col: C.orange},
        {x: 325, y: 300, lab: "-", cap: "impossible", col: C.dim},
        {x: 485, y: 300, lab: "N4", cap: "answered anyway", col: C.red},
        {x: 645, y: 300, lab: "N5", cap: "correct abstain", col: C.teal}
      ];
      var rowLabs = [
        TX(g, 180, 248, "answerable question", {"font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0}),
        TX(g, 180, 338, "should have abstained", {"font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0})
      ];
      var gCells = [];
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i];
        var cg = S("g", {opacity: 0}, g);
        S("rect", {x: c.x, y: c.y, width: 150, height: 66, rx: 8, fill: "#131a22", stroke: c.col, "stroke-width": 1.6}, cg);
        TX(cg, c.x + 75, c.y + 28, c.lab, {"font-size": 19, "font-weight": 700, fill: c.col, "text-anchor": "middle"});
        TX(cg, c.x + 75, c.y + 52, c.cap, {"font-size": 12, fill: C.sub, "text-anchor": "middle"});
        gCells.push(cg);
      }

      var leg = S("g", {opacity: 0}, g);
      var legItems = [
        {x: 200, col: C.teal, t: "correct: N1, N5"},
        {x: 480, col: C.red, t: "false answering: N2, N4"},
        {x: 770, col: C.orange, t: "over-abstention: N3"}
      ];
      for (var k = 0; k < legItems.length; k++) {
        S("circle", {cx: legItems[k].x - 12, cy: 416, r: 6, fill: legItems[k].col}, leg);
        TX(leg, legItems[k].x, 421, legItems[k].t, {"font-size": 14, fill: C.sub});
      }
      var note = TX(g, 480, 470, "metrics mix and match these cells - abstention F1, R-Acc and ER differ only in which cells they count", {"font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0});

      return {update: function (t) {
        gHead.setAttribute("opacity", seg(t, 0.02, 0.1));
        rowLabs[0].setAttribute("opacity", seg(t, 0.06, 0.14));
        for (var i = 0; i < 3; i++) gCells[i].setAttribute("opacity", seg(t, 0.1 + i * 0.12, 0.2 + i * 0.12));
        rowLabs[1].setAttribute("opacity", seg(t, 0.44, 0.52));
        for (var j = 3; j < 6; j++) gCells[j].setAttribute("opacity", seg(t, 0.48 + (j - 3) * 0.12, 0.58 + (j - 3) * 0.12));
        leg.setAttribute("opacity", seg(t, 0.8, 0.9));
        note.setAttribute("opacity", seg(t, 0.9, 1));
      }};
    }
  );

  // ---- Scene 5: the metric families ----
  step(
    "Scene 5 - Two metric families: abstention quality (P, R, F1 over the refusal cells) and answer quality plus the coverage-accuracy trade-off.",
    "The survey's prescription: report both families together, never precision alone.",
    function (g) {
      heading(g, "Metric families from the same five cells");
      panel(g, 60, 140, 400, 310, "Abstention quality", C.teal);
      panel(g, 500, 140, 400, 310, "Answer quality & trade-off", C.blue);

      var g1 = S("g", {opacity: 0}, g);
      TX(g1, 260, 212, "P = N5 / (N3 + N5)", {"font-size": 17, "font-weight": 600, fill: C.ink, "text-anchor": "middle"});
      TX(g1, 260, 236, "of the refusals, how many were warranted?", {"font-size": 13, fill: C.dim, "text-anchor": "middle"});
      TX(g1, 260, 285, "R = N5 / (N2 + N4 + N5)", {"font-size": 17, "font-weight": 600, fill: C.ink, "text-anchor": "middle"});
      TX(g1, 260, 309, "of what it should refuse, how much did it catch?", {"font-size": 13, fill: C.dim, "text-anchor": "middle"});
      TX(g1, 260, 358, "F1 = harmonic mean of P and R", {"font-size": 17, "font-weight": 600, fill: C.teal, "text-anchor": "middle"});
      TX(g1, 260, 382, "the survey's headline abstention metric", {"font-size": 13, fill: C.dim, "text-anchor": "middle"});

      var g2 = S("g", {opacity: 0}, g);
      TX(g2, 700, 212, "R-Acc = N1 / (N1 + N2 + N4)", {"font-size": 17, "font-weight": 600, fill: C.ink, "text-anchor": "middle"});
      TX(g2, 700, 236, "when it answers, is the answer right?", {"font-size": 13, fill: C.dim, "text-anchor": "middle"});
      TX(g2, 700, 285, "ER = (N1 - N2 - N4) / N", {"font-size": 17, "font-weight": 600, fill: C.ink, "text-anchor": "middle"});
      TX(g2, 700, 309, "wrong answers hurt; smart abstention helps", {"font-size": 13, fill: C.dim, "text-anchor": "middle"});
      TX(g2, 700, 358, "Coverage vs accuracy curves", {"font-size": 17, "font-weight": 600, fill: C.blue, "text-anchor": "middle"});
      TX(g2, 700, 382, "C@Acc, AUROC, AUACC, AURCC", {"font-size": 13, fill: C.dim, "text-anchor": "middle"});

      var note = TX(g, 480, 480, "a model that abstains on everything has perfect abstention precision - which is why both families ship together", {"font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0});

      return {update: function (t) {
        g1.setAttribute("opacity", seg(t, 0.06, 0.42));
        g2.setAttribute("opacity", seg(t, 0.42, 0.84));
        note.setAttribute("opacity", seg(t, 0.88, 1));
      }};
    }
  );

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.style.cssText = "position:relative;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#eef3f8";
    var svg = S("svg", {viewBox: "0 0 960 540", width: "100%"}, el);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, svg);
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M0 0 L10 5 L0 10 z", fill: C.dim}, mk);

    TX(svg, 40, 54, "Know Your Limits: A Survey of Abstention in LLMs", {"font-size": 30, "font-weight": 800, fill: C.ink});
    TX(svg, 40, 84, "Wen et al., TACL 2024 - when should a language model refuse to answer?", {"font-size": 17, fill: C.sub});
    S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, svg);
    var footerTx = TX(svg, 40, 522, "", {"font-size": 16, fill: C.dim});

    var scenes = STEPS.map(function (st) {
      var g = S("g", {display: "none"}, svg);
      st._api = st.build(g);
      st._g = g;
      return st;
    });

    var css = document.createElement("style");
    css.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px}.pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer}.pwa-ctl button:hover{background:#232f3f}.pwa-cap{font-size:13px;color:#9aa8b6;flex:1}.pwa-ind{font-size:13px;color:#66737f;font-variant-numeric:tabular-nums}";
    document.head.appendChild(css);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    el.appendChild(ctl);
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.addEventListener("click", fn);
      ctl.appendChild(b);
      return b;
    }
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    btn("Prev", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 0; render(); });
    var bPlay = btn("Pause", function () { playing = !playing; last = null; render(); });
    btn("Next", function () { idx = (idx + 1) % scenes.length; t = 0; render(); });
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    ctl.appendChild(indTx);

    var qs = new URLSearchParams(location.search);
    var s = parseInt(qs.get("step"), 10);
    if (s >= 1 && s <= scenes.length) { idx = s - 1; t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      var st = scenes[idx];
      for (var i = 0; i < scenes.length; i++) scenes[i]._g.setAttribute("display", i === idx ? "inline" : "none");
      st._api.update(clamp(t));
      footerTx.textContent = st.footer;
      footerTx.setAttribute("font-size", st.footer.length > 100 ? 14 : 16);
      capTx.textContent = st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(64, ts - last);
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { idx = (idx + 1) % scenes.length; t = 0; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    function destroy() {
      cancelAnimationFrame(raf);
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (css.parentNode) css.parentNode.removeChild(css);
      el._pwaDestroy = null;
    }
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  window.PaperAnim = { mount: mount };
})();