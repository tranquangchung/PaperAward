/* Adaptive-RAG: Learning to Adapt Retrieval-Augmented LLMs through Question Complexity (NAACL 2024)
 * — Jeong, Baek, Cho, Hwang, Park.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/adaptive-rag-naacl2024.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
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
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* ---------- scene 1: one size does not fit all ---------- */
  step("Not every question is hard - but every fixed pipeline treats them all the same",
    "Adaptive-RAG: one question, one strategy - routed by complexity",
    function (g) {
      var cards = [
        { x: 40, q: ["Paris is the capital", "of what?"], tag: "trivial", col: C.blue },
        { x: 340, q: ["When is the birthday of", "Michael F. Phelps?"], tag: "one document", col: C.blue },
        { x: 640, q: ["...the Italian navigator who explored", "the continent Cesar Gaytan was", "born in, for the English?"], tag: "multi-hop", col: C.red }
      ];
      var cardEls = [];
      cards.forEach(function (cd) {
        var p = panel(g, cd.x, 108, 280, 92, { stroke: cd.col, rx: 10 });
        cd.q.forEach(function (ln, i) {
          TX(p, cd.x + 14, 136 + i * 17, ln, { "font-size": 12.5, fill: C.ink });
        });
        TX(p, cd.x + 14, 108 + 92 - 12, cd.tag, { "font-size": 12, "font-weight": 700, fill: cd.col });
        cardEls.push(p);
      });
      var pA = panel(g, 40, 224, 430, 104, { title: "fixed: single-step for everything", tcolor: C.ink });
      var x1 = TX(pA, 60, 286, "complex query answered from one bundle", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      var x2 = TX(pA, 60, 308, "of documents -> inaccurate", { "font-size": 13.5, fill: C.red, "font-weight": 700, opacity: 0 });
      var pB = panel(g, 490, 224, 430, 104, { title: "fixed: multi-step for everything", tcolor: C.ink });
      var x3 = TX(pB, 510, 286, "trivial query sent through the loop:", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      var x4 = TX(pB, 510, 308, "27.18 s where 0.35 s would do", { "font-size": 13.5, fill: C.orange, "font-weight": 700, opacity: 0 });
      var pC = panel(g, 40, 348, 880, 96);
      var priceTx = TX(pC, 480, 386, "measured per query:   LLM alone 0.35 s   ·   one retrieval 3.08 s   ·   iterative loop 27.18 s", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var verdict = TX(pC, 480, 420, "one size cannot fit all - the strategy itself must adapt", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          cardEls.forEach(function (el, i) {
            el.setAttribute("opacity", String(clamp(e * 4 - i * 0.4, 0, 1)));
          });
          x1.setAttribute("opacity", String(clamp((e - 0.3) * 4, 0, 1)));
          x2.setAttribute("opacity", String(clamp((e - 0.4) * 4, 0, 1)));
          x3.setAttribute("opacity", String(clamp((e - 0.3) * 4, 0, 1)));
          x4.setAttribute("opacity", String(clamp((e - 0.4) * 4, 0, 1)));
          verdict.setAttribute("opacity", String(clamp((e - 0.65) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 2: three frozen strategies ---------- */
  step("Three off-the-shelf strategies - each with a very different price",
    "the LLM and the retriever never change; only the strategy does",
    function (g) {
      var pA = panel(g, 40, 108, 280, 268, { stroke: C.teal, title: "A · answer from memory", tcolor: C.teal });
      var boxA = S("rect", { x: 90, y: 180, width: 180, height: 56, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, pA);
      TX(pA, 180, 214, "LLM(q)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(pA, 180, 268, "no retrieval at all", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(pA, 180, 306, "0.35 s / query", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(pA, 180, 330, "8.60% of queries", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var pB = panel(g, 340, 108, 280, 268, { stroke: C.blue, title: "B · single-step", tcolor: C.blue });
      var stepsB = [["query q", 158], ["BM25 retriever", 198], ["documents d", 238], ["LLM(q, d)", 278]];
      var bBoxes = stepsB.map(function (sb) {
        var r = S("rect", { x: 395, y: sb[1], width: 170, height: 30, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, pB);
        TX(pB, 480, sb[1] + 20, sb[0], { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        return r;
      });
      [190, 230, 270].forEach(function (yy) { S("line", { x1: 480, y1: yy + 2, x2: 480, y2: yy + 8, stroke: C.blue, "stroke-width": 2 }, pB); });
      TX(pB, 480, 336, "3.08 s / query", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(pB, 480, 360, "53.33% of queries", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var pC = panel(g, 640, 108, 280, 268, { stroke: C.orange, title: "C · iterative loop", tcolor: C.orange });
      var rC1 = S("rect", { x: 690, y: 168, width: 180, height: 40, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, pC);
      TX(pC, 780, 193, "retrieve d_i", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      var rC2 = S("rect", { x: 690, y: 228, width: 180, height: 40, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, pC);
      TX(pC, 780, 253, "reason  LLM(q, d_i, c_i)", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      var loopA = sarr(pC, 870, 208, 878, 240, C.orange, 2);
      var loopB = sarr(pC, 878, 248, 872, 176, C.orange, 2);
      TX(pC, 780, 296, "context c_i grows each round", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      TX(pC, 780, 336, "27.18 s / query", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(pC, 780, 360, "38.07% of queries", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var note = TX(g, 480, 416, "same frozen LLM · same BM25 retriever in every branch - the strategy is the only variable", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          pA.setAttribute("opacity", String(clamp(e * 3, 0, 1)));
          pB.setAttribute("opacity", String(clamp(e * 3 - 0.5, 0, 1)));
          pC.setAttribute("opacity", String(clamp(e * 3 - 1, 0, 1)));
          loopA.grow(clamp((e - 0.55) * 3, 0, 1));
          loopB.grow(clamp((e - 0.65) * 3, 0, 1));
          note.setAttribute("opacity", String(clamp((e - 0.75) * 4, 0, 1)));
        }
      };
    });

  /* ---------- scene 3: the router ---------- */
  step("A small trained classifier reads the query and picks the strategy",
    "the router is the only learned component in the system",
    function (g) {
      var qBox = panel(g, 40, 170, 160, 72, { stroke: C.blue });
      TX(qBox, 120, 200, "incoming", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(qBox, 120, 222, "query q", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var aIn = arrow(g, 206, 206, 48, C.sub);
      var cl = panel(g, 262, 148, 250, 116, { stroke: C.teal, title: "T5-Large classifier", tcolor: C.teal });
      TX(cl, 387, 200, "770M params · trained once", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(cl, 387, 232, "o = Classifier(q)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var outs = [
        { y: 120, lab: "A", txt: "LLM(q) alone", col: C.teal },
        { y: 200, lab: "B", txt: "one retrieval pass", col: C.blue },
        { y: 280, lab: "C", txt: "iterative loop", col: C.orange }
      ];
      var chips = [], arrs = [];
      outs.forEach(function (o) {
        arrs.push(sarr(g, 518, 206, 588, o.y + 26, o.col));
        var p = panel(g, 594, o.y, 220, 52, { stroke: o.col });
        TX(p, 618, o.y + 33, o.lab, { "font-size": 20, "font-weight": 800, fill: o.col });
        TX(p, 646, o.y + 32, o.txt, { "font-size": 14, fill: C.ink });
        chips.push(p);
      });
      var distP = panel(g, 40, 360, 880, 92, { title: "what the router sends traffic to" });
      var wA = 840 * 0.086, wB = 840 * 0.5333, wC = 840 * 0.3807;
      var segs = [
        S("rect", { x: 60, y: 398, width: wA, height: 26, fill: C.teal, opacity: 0.85 }, distP),
        S("rect", { x: 60 + wA, y: 398, width: wB, height: 26, fill: C.blue, opacity: 0.85 }, distP),
        S("rect", { x: 60 + wA + wB, y: 398, width: wC, height: 26, fill: C.orange, opacity: 0.85 }, distP)
      ];
      var lA = TX(distP, 62, 444, "A 8.60%", { "font-size": 12.5, fill: C.teal, opacity: 0 });
      var lB = TX(distP, 60 + wA + wB / 2 - 30, 444, "B 53.33%", { "font-size": 12.5, fill: C.blue, opacity: 0 });
      var lC = TX(distP, 60 + wA + wB + wC / 2 - 34, 444, "C 38.07%", { "font-size": 12.5, fill: C.orange, opacity: 0 });
      return {
        update: function (e) {
          aIn.grow(clamp(e * 3, 0, 1));
          chips.forEach(function (c, i) {
            c.setAttribute("opacity", String(clamp(e * 3 - 0.6 - i * 0.25, 0, 1)));
            arrs[i].grow(clamp(e * 3 - 0.6 - i * 0.25, 0, 1));
          });
          var de = clamp((e - 0.6) * 3, 0, 1);
          segs[0].setAttribute("width", String(wA * de));
          segs[1].setAttribute("width", String(wB * de));
          segs[2].setAttribute("width", String(wC * de));
          lA.setAttribute("opacity", String(de));
          lB.setAttribute("opacity", String(de));
          lC.setAttribute("opacity", String(de));
        }
      };
    });  /* ---------- scene 4: labels for free ---------- */
  step("Training labels come for free - no humans annotate complexity",
    "two automatic sources cover every query",
    function (g) {
      var p1 = panel(g, 40, 108, 430, 250, { title: "1 · silver labels: model outcomes", tcolor: C.teal });
      TX(p1, 255, 148, "run all three strategies on sampled queries", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var ladder = [
        { y: 172, lab: "A", txt: "LLM(q) already correct", col: C.teal },
        { y: 222, lab: "B", txt: "only with one retrieval", col: C.blue },
        { y: 272, lab: "C", txt: "only the loop gets it", col: C.orange }
      ];
      var ladEls = ladder.map(function (L) {
        var p = panel(g, 70, L.y, 370, 40, { stroke: L.col });
        TX(p, 92, L.y + 27, L.lab, { "font-size": 18, "font-weight": 800, fill: L.col });
        TX(p, 120, L.y + 26, L.txt, { "font-size": 13.5, fill: C.ink });
        return p;
      });
      var tieTx = TX(p1, 255, 336, "ties go to the simplest model · 400 queries sampled per dataset", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var p2 = panel(g, 490, 108, 430, 250, { title: "2 · dataset bias: when all fail", tcolor: C.orange });
      TX(p2, 705, 148, "queries no strategy answers inherit a label", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var biasA = panel(g, 520, 172, 370, 56, { stroke: C.blue });
      TX(biasA, 540, 196, "single-hop dataset", { "font-size": 13.5, fill: C.ink });
      TX(biasA, 540, 216, "built around one document", { "font-size": 11.5, fill: C.dim });
      TX(biasA, 862, 208, "→ B", { "font-size": 20, "font-weight": 800, fill: C.blue, "text-anchor": "end" });
      var biasB = panel(g, 520, 244, 370, 56, { stroke: C.orange });
      TX(biasB, 540, 268, "multi-hop dataset", { "font-size": 13.5, fill: C.ink });
      TX(biasB, 540, 288, "built for sequential reasoning", { "font-size": 11.5, fill: C.dim });
      TX(biasB, 862, 280, "→ C", { "font-size": 20, "font-weight": 800, fill: C.orange, "text-anchor": "end" });
      var pB = panel(g, 40, 378, 880, 68);
      var trainTx = TX(pB, 480, 418, "train the T5-Large router with cross-entropy on these auto-labelled pairs", { "font-size": 15.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          ladEls.forEach(function (el, i) {
            el.setAttribute("opacity", String(clamp(e * 3 - i * 0.4, 0, 1)));
          });
          biasA.setAttribute("opacity", String(clamp((e - 0.35) * 3, 0, 1)));
          biasB.setAttribute("opacity", String(clamp((e - 0.55) * 3, 0, 1)));
          trainTx.setAttribute("opacity", String(clamp((e - 0.75) * 4, 0, 1)));
        }
      };
    });

  /* ---------- scene 5: the payoff ---------- */
  step("The payoff: multi-step accuracy at roughly half the cost (GPT-3.5)",
    "F1 on the left, efficiency on the right - averaged over six QA datasets",
    function (g) {
      var pL = panel(g, 40, 108, 520, 330, { title: "QA F1, GPT-3.5 (Table 1)" });
      var baseY = 396, topY = 152, vmin = 44, vmax = 63;
      function bh(v) { return (v - vmin) / (vmax - vmin) * (baseY - topY); }
      var bars = [
        { x: 80, v: 46.99, lab: "single-step", col: C.dim },
        { x: 195, v: 48.20, lab: "adaptive retr.", col: C.dim, txt: "48.20" },
        { x: 310, v: 50.91, lab: "Adaptive-RAG", col: C.teal },
        { x: 425, v: 50.87, lab: "multi-step", col: C.orange }
      ];
      var barEls = [];
      bars.forEach(function (b) {
        var h = bh(b.v);
        var r = S("rect", { x: b.x, y: baseY, width: 76, height: 0.1, rx: 4, fill: b.col }, pL);
        var vt = TX(pL, b.x + 38, baseY - 8, b.txt || String(b.v), { "font-size": 14, "font-weight": 700, fill: b.col, "text-anchor": "middle", opacity: 0 });
        TX(pL, b.x + 38, baseY + 22, b.lab, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        barEls.push({ r: r, vt: vt, h: h });
      });
      S("line", { x1: 60, y1: baseY, x2: 540, y2: baseY, stroke: C.line }, pL);
      var pR = panel(g, 590, 108, 330, 330, { title: "efficiency per query" });
      var rows = [
        { y: 170, lab: "retrieval-and-generate steps", ours: "1.03", other: "2.81", note: "ours vs multi-step" },
        { y: 262, lab: "time (single-step = 1.00)", ours: "1.46×", other: "3.33×", note: "ours vs multi-step" }
      ];
      var rowEls = [];
      rows.forEach(function (rw) {
        var p = panel(g, 610, rw.y, 290, 76, { stroke: C.line });
        TX(p, 628, rw.y + 24, rw.lab, { "font-size": 12.5, fill: C.sub });
        TX(p, 628, rw.y + 56, rw.ours, { "font-size": 22, "font-weight": 800, fill: C.teal });
        TX(p, 750, rw.y + 56, "vs", { "font-size": 12, fill: C.dim });
        TX(p, 776, rw.y + 56, rw.other, { "font-size": 22, "font-weight": 800, fill: C.orange });
        rowEls.push(p);
      });
      var punch = TX(g, 480, 470, "same accuracy as the expensive loop - at 1.46× instead of 3.33× the time", { "font-size": 15.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          barEls.forEach(function (b, i) {
            var de = clamp(e * 2.2 - i * 0.3, 0, 1);
            b.r.setAttribute("height", String(Math.max(0.1, b.h * de)));
            b.r.setAttribute("y", String(baseY - b.h * de));
            b.vt.setAttribute("opacity", String(de));
            b.vt.setAttribute("y", String(baseY - b.h * de - 8));
          });
          rowEls.forEach(function (p, i) {
            p.setAttribute("opacity", String(clamp((e - 0.45) * 3 - i * 0.3, 0, 1)));
          });
          punch.setAttribute("opacity", String(clamp((e - 0.8) * 5, 0, 1)));
        }
      };
    });

  /* ---------- scene 6: headline numbers ---------- */
  step("Adaptive-RAG in four numbers",
    "route by complexity - pay for retrieval only when the question earns it",
    function (g) {
      var tiles = [
        { big: "50.91", s1: "F1 with GPT-3.5", s2: "vs 50.87 multi-step", col: C.teal },
        { big: "1.03", s1: "avg retrieval steps", s2: "vs 2.81 multi-step", col: C.blue },
        { big: "1.46×", s1: "time per query", s2: "vs 3.33× multi-step", col: C.orange },
        { big: "62.80", s1: "oracle F1 (ceiling)", s2: "better router = free gain", col: C.red }
      ];
      var tileEls = [];
      tiles.forEach(function (t, i) {
        var x = 40 + i * 225;
        var p = panel(g, x, 130, 205, 240, { stroke: t.col, rx: 12 });
        TX(p, x + 102, 200, t.big, { "font-size": 44, "font-weight": 800, fill: t.col, "text-anchor": "middle" });
        TX(p, x + 102, 240, t.s1, { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        TX(p, x + 102, 264, t.s2, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        tileEls.push(p);
      });
      var pB = panel(g, 40, 400, 880, 64);
      var bTx = TX(pB, 480, 438, "the classifier is the whole game: a better router is straight-up accuracy", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          tileEls.forEach(function (p, i) {
            p.setAttribute("opacity", String(clamp(e * 3 - i * 0.35, 0, 1)));
          });
          bTx.setAttribute("opacity", String(clamp((e - 0.6) * 3, 0, 1)));
        }
      };
    });function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Adaptive-RAG: Route Each Question by Its Complexity", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Jeong et al. — NAACL 2024 — a small classifier labels each query A/B/C and routes it to no-retrieval, single-step, or iterative RAG", { "font-size": 14, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();
