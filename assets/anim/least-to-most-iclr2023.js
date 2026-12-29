/* Least-to-Most Prompting Enables Complex Reasoning in Large Language Models
 * (Zhou et al., ICLR 2023). Two-stage few-shot prompting: Stage 1 decomposes
 * the hard question into easy subproblems; Stage 2 solves them one at a time,
 * appending every answered (q, a) pair to the prompt. With 8 decomposition +
 * 14 mapping exemplars and no training, SCAN's length split goes 16.7% ->
 * 99.7% (Table 8, code-davinci-002) vs 16.2% for chain-of-thought; on
 * last-letter concatenation it beats CoT at every length (Table 4).
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/least-to-most-iclr2023.js"></script>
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
    blue: "#5aa7f0"
  };

  /* arrow: line from (x1,y1) to (x2,y2) with a small head at the end */
  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
  }

  function DOT(parent, x, y, r, color, ring) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: color }, parent);
    if (ring) S("circle", { cx: x, cy: y, r: r + 4, fill: "none", stroke: color, "stroke-width": 1.5 }, parent);
    return c;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 - the chain-of-thought ceiling ============ */
  step("Chain-of-thought few-shot prompting helps when the test problem resembles the exemplars - but SCAN's length split demands compositions the exemplars never showed, and accuracy stalls near 16%.",
    "The ceiling: one generation must produce a composition the prompt never demonstrated.",
    function (g) {
      var els = [];
      els.push(TX(g, 80, 128, "CHAIN-OF-THOUGHT FEW-SHOT", { "font-size": 13, "font-weight": 800, fill: C.orange }));
      var pbox = S("rect", { x: 80, y: 142, width: 350, height: 84, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
      var p1 = TX(g, 96, 168, "ex:  'think, machine' -> ke", { "font-size": 12, fill: C.sub });
      var p2 = TX(g, 96, 190, "ex:  'think, machine, learning' -> keg", { "font-size": 12, fill: C.sub });
      var p3 = TX(g, 96, 214, "Q:  'look opposite right thrice after walk'", { "font-size": 12, "font-weight": 700, fill: C.ink });
      els.push(pbox, p1, p2, p3);
      var lmbox = S("rect", { x: 140, y: 256, width: 230, height: 56, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, g);
      var lmlab = TX(g, 255, 280, "language model", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var lmsub = TX(g, 255, 300, "single generation, no plan", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var arIn = ARW(g, 255, 230, 255, 252, C.blue);
      var arOut = ARW(g, 255, 312, 255, 336, C.red);
      els.push(lmbox, lmlab, lmsub);
      var o1 = TX(g, 255, 358, "new composition -> wrong answer", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var o2 = TX(g, 255, 378, "the exemplars never decomposed it", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* right panel: SCAN length-split bars */
      els.push(TX(g, 560, 128, "SCAN LENGTH SPLIT", { "font-size": 13, "font-weight": 800, fill: C.orange }));
      var base = S("line", { x1: 560, y1: 400, x2: 880, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      var b1 = S("rect", { x: 580, y: 400, width: 56, height: 0, fill: C.dim, rx: 2 }, g);
      var v1 = TX(g, 608, 394, "16.7%", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var l1 = TX(g, 608, 424, "standard", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var b2 = S("rect", { x: 676, y: 400, width: 56, height: 0, fill: C.red, rx: 2 }, g);
      var v2 = TX(g, 704, 394, "16.2%", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      var l2 = TX(g, 704, 424, "chain-of-thought", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var tb = S("rect", { x: 772, y: 340, width: 56, height: 60, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      var tq = TX(g, 800, 380, "?", { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var l3 = TX(g, 800, 424, "least-to-most?", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      var n1 = TX(g, 560, 452, "code-davinci-002 accuracies", { "font-size": 12, fill: C.dim });
      var n2 = TX(g, 560, 470, "length split = never-seen compositions", { "font-size": 12, fill: C.dim });
      els.push(base, b1, v1, l1, b2, v2, l2, tb, tq, l3, n1, n2);
      els.push(TX(g, 80, 440, "CoT works when test problems resemble the exemplars.", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 464, "SCAN's length split breaks that assumption.", { "font-size": 13, fill: C.sub }));
      return {
        update: function (t) {
          var e0 = ease(clamp(t * 3, 0, 1));
          pbox.setAttribute("opacity", e0.toFixed(2));
          p1.setAttribute("opacity", e0.toFixed(2));
          p2.setAttribute("opacity", e0.toFixed(2));
          p3.setAttribute("opacity", e0.toFixed(2));
          var e1 = ease(clamp(t * 3 - 0.5, 0, 1));
          lmbox.setAttribute("opacity", e1.toFixed(2));
          lmlab.setAttribute("opacity", e1.toFixed(2));
          lmsub.setAttribute("opacity", e1.toFixed(2));
          arIn[0].setAttribute("opacity", (0.95 * e1).toFixed(2));
          arIn[1].setAttribute("opacity", (0.95 * e1).toFixed(2));
          arOut[0].setAttribute("opacity", (0.95 * e1).toFixed(2));
          arOut[1].setAttribute("opacity", (0.95 * e1).toFixed(2));
          var e2 = ease(clamp(t * 3 - 0.9, 0, 1));
          o1.setAttribute("opacity", e2.toFixed(2));
          o2.setAttribute("opacity", e2.toFixed(2));
          var eb = ease(clamp(t * 2.2 - 0.8, 0, 1));
          var h1 = 43.4 * eb, h2 = 42.1 * eb;
          b1.setAttribute("height", h1.toFixed(1));
          b1.setAttribute("y", (400 - h1).toFixed(1));
          b2.setAttribute("height", h2.toFixed(1));
          b2.setAttribute("y", (400 - h2).toFixed(1));
          var ev = ease(clamp(t * 2.2 - 1.2, 0, 1));
          v1.setAttribute("opacity", ev.toFixed(2));
          v1.setAttribute("y", (400 - h1 - 6).toFixed(1));
          v2.setAttribute("opacity", ev.toFixed(2));
          v2.setAttribute("y", (400 - h2 - 6).toFixed(1));
          l1.setAttribute("opacity", ev.toFixed(2));
          l2.setAttribute("opacity", ev.toFixed(2));
          var et = ease(clamp(t * 2 - 1.3, 0, 1));
          tb.setAttribute("opacity", et.toFixed(2));
          tq.setAttribute("opacity", et.toFixed(2));
          l3.setAttribute("opacity", et.toFixed(2));
          var en = ease(clamp(t * 2 - 1.4, 0, 1));
          n1.setAttribute("opacity", en.toFixed(2));
          n2.setAttribute("opacity", en.toFixed(2));
        }
      };
    });

  /* ============ scene 2 - stage 1: decomposition ============ */
  step("Stage 1 (decomposition): a single LM call rewrites the hard question into a list of easy subproblems. For SCAN, 8 decomposition exemplars teach this rewriting; for last-letter, the original question is appended as the final subproblem qn = q.",
    "Stage 1 turns one hard problem into a plan of easy ones.",
    function (g) {
      var qchip = S("rect", { x: 230, y: 116, width: 500, height: 48, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g);
      var qtext = TX(g, 480, 146, "'look opposite right thrice after walk'", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var ar1 = ARW(g, 480, 168, 480, 198, C.teal);
      var a1lab = TX(g, 500, 188, "Stage 1: one LM call with 8 decomposition exemplars", { "font-size": 13, fill: C.sub });
      var chips = [];
      var clabels = ["1.  'look opposite right'", "2.  'look opposite right thrice'", "3.  'walk'"];
      var i;
      for (i = 0; i < 3; i++) {
        var cy = 208 + i * 54;
        var r = S("rect", { x: 150, y: cy, width: 420, height: 44, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
        var tx = TX(g, 170, cy + 28, clabels[i], { "font-size": 14, fill: C.ink });
        chips.push([r, tx]);
      }
      var n1 = TX(g, 600, 224, "subproblem 2 contains subproblem 1:", { "font-size": 12, fill: C.sub });
      var n2 = TX(g, 600, 244, "the plan builds on itself (recursive).", { "font-size": 12, fill: C.dim });
      var n3 = TX(g, 600, 300, "last-letter task:", { "font-size": 12, fill: C.sub });
      var n4 = TX(g, 600, 320, "the original question is appended", { "font-size": 12, fill: C.dim });
      var n5 = TX(g, 600, 338, "as the final subproblem qn = q.", { "font-size": 12, fill: C.dim });
      var b1 = TX(g, 80, 420, "Stage 1 never solves anything - it just writes the plan.", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var b2 = TX(g, 80, 448, "For SCAN the plan is the whole trick; solving happens in stage 2.", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          var e0 = ease(clamp(t * 4, 0, 1));
          qchip.setAttribute("opacity", e0.toFixed(2));
          qtext.setAttribute("opacity", e0.toFixed(2));
          var e1 = ease(clamp(t * 4 - 0.5, 0, 1));
          ar1[0].setAttribute("opacity", (0.95 * e1).toFixed(2));
          ar1[1].setAttribute("opacity", (0.95 * e1).toFixed(2));
          a1lab.setAttribute("opacity", e1.toFixed(2));
          for (var j = 0; j < 3; j++) {
            var ec = ease(clamp(t * 4 - 0.9 - j * 0.4, 0, 1));
            chips[j][0].setAttribute("opacity", ec.toFixed(2));
            chips[j][1].setAttribute("opacity", ec.toFixed(2));
          }
          var en = ease(clamp(t * 3.5 - 1.6, 0, 1));
          n1.setAttribute("opacity", en.toFixed(2));
          n2.setAttribute("opacity", en.toFixed(2));
          n3.setAttribute("opacity", en.toFixed(2));
          n4.setAttribute("opacity", en.toFixed(2));
          n5.setAttribute("opacity", en.toFixed(2));
          var eb = ease(clamp(t * 3.5 - 2.0, 0, 1));
          b1.setAttribute("opacity", eb.toFixed(2));
          b2.setAttribute("opacity", eb.toFixed(2));
        }
      };
    });

  /* ============ scene 3 - stage 2: solve one piece at a time ============ */
  step("Stage 2 (solving): the LM solves one subproblem at a time; every answered pair is appended to the prompt, so each generation only adds the new piece. Recursive exemplars (Table 2) make each demonstration extend the previous one.",
    "Stage 2 walks the plan, one small step per LM call.",
    function (g) {
      var lab = TX(g, 80, 124, "STAGE 2 - SOLVE ONE SUBPROBLEM AT A TIME", { "font-size": 13, "font-weight": 800, fill: C.orange });
      /* row A */
      var boxA = S("rect", { x: 80, y: 140, width: 580, height: 56, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
      var aL1 = TX(g, 96, 163, "prompt:  solving exemplars + subproblem 'think, machine'", { "font-size": 13, fill: C.sub });
      var aL2 = TX(g, 96, 185, "the LM generates only the new piece:", { "font-size": 12, fill: C.dim });
      var arA = ARW(g, 664, 168, 674, 168, C.teal);
      var aOut = TX(g, 682, 174, "->  ke", { "font-size": 18, "font-weight": 800, fill: C.teal });
      /* row B */
      var boxB = S("rect", { x: 80, y: 224, width: 580, height: 76, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
      var bL1 = TX(g, 96, 248, "prompt now also contains the answered pair:", { "font-size": 13, fill: C.sub });
      var bL2 = TX(g, 96, 272, "'think, machine' -> ke      next subproblem: 'learning'", { "font-size": 13, "font-weight": 700, fill: C.ink });
      var bL3 = TX(g, 96, 292, "the LM generates only what is missing:", { "font-size": 12, fill: C.dim });
      var arB = ARW(g, 664, 262, 674, 262, C.teal);
      var bOut = TX(g, 682, 268, "->  g", { "font-size": 18, "font-weight": 800, fill: C.teal });
      /* result */
      var arR = ARW(g, 370, 302, 370, 328, C.teal);
      var res = S("rect", { x: 80, y: 332, width: 580, height: 48, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, g);
      var resT = TX(g, 96, 362, "'think, machine, learning'  ->  'ke' + 'g' = 'keg'", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* notes */
      var r1 = TX(g, 680, 420, "each generation only adds", { "font-size": 12, fill: C.sub });
      var r2 = TX(g, 680, 438, "the new text.", { "font-size": 12, fill: C.sub });
      var r3 = TX(g, 680, 456, "the prompt grows with every", { "font-size": 12, fill: C.dim });
      var r4 = TX(g, 680, 474, "(question, answer) pair.", { "font-size": 12, fill: C.dim });
      var bot = TX(g, 80, 430, "Recursive exemplars (Table 2): each demonstration extends the previous one.", { "font-size": 13, fill: C.dim });
      var bot2 = TX(g, 80, 454, "For SCAN, 14 mapping exemplars do the same job for action composition.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e0 = ease(clamp(t * 4, 0, 1));
          lab.setAttribute("opacity", e0.toFixed(2));
          var eA = ease(clamp(t * 4 - 0.4, 0, 1));
          boxA.setAttribute("opacity", eA.toFixed(2));
          aL1.setAttribute("opacity", eA.toFixed(2));
          aL2.setAttribute("opacity", eA.toFixed(2));
          var eO = ease(clamp(t * 4 - 0.8, 0, 1));
          arA[0].setAttribute("opacity", (0.95 * eO).toFixed(2));
          arA[1].setAttribute("opacity", (0.95 * eO).toFixed(2));
          aOut.setAttribute("opacity", eO.toFixed(2));
          aOut.setAttribute("transform", "translate(0," + ((1 - eO) * 10).toFixed(1) + ")");
          var eB = ease(clamp(t * 4 - 1.2, 0, 1));
          boxB.setAttribute("opacity", eB.toFixed(2));
          bL1.setAttribute("opacity", eB.toFixed(2));
          bL2.setAttribute("opacity", eB.toFixed(2));
          bL3.setAttribute("opacity", eB.toFixed(2));
          var eG = ease(clamp(t * 4 - 1.6, 0, 1));
          arB[0].setAttribute("opacity", (0.95 * eG).toFixed(2));
          arB[1].setAttribute("opacity", (0.95 * eG).toFixed(2));
          bOut.setAttribute("opacity", eG.toFixed(2));
          bOut.setAttribute("transform", "translate(0," + ((1 - eG) * 10).toFixed(1) + ")");
          var eR = ease(clamp(t * 4 - 1.9, 0, 1));
          arR[0].setAttribute("opacity", (0.95 * eR).toFixed(2));
          arR[1].setAttribute("opacity", (0.95 * eR).toFixed(2));
          res.setAttribute("opacity", eR.toFixed(2));
          resT.setAttribute("opacity", eR.toFixed(2));
          var eN = ease(clamp(t * 3.5 - 2.1, 0, 1));
          r1.setAttribute("opacity", eN.toFixed(2));
          r2.setAttribute("opacity", eN.toFixed(2));
          r3.setAttribute("opacity", eN.toFixed(2));
          r4.setAttribute("opacity", eN.toFixed(2));
          var eT = ease(clamp(t * 3.5 - 2.3, 0, 1));
          bot.setAttribute("opacity", eT.toFixed(2));
          bot2.setAttribute("opacity", eT.toFixed(2));
        }
      };
    });

  /* ============ scene 4 - last-letter results (Table 4) ============ */
  step("Last-letter concatenation, code-davinci-002 (Table 4): least-to-most beats chain-of-thought at every length, and the gap widens - 74.0% vs 31.8% at length 12, where the answer depends on 12 chained decisions.",
    "Table 4: the harder the composition, the bigger the gain.",
    function (g) {
      TX(g, 80, 124, "LAST-LETTER CONCATENATION - code-davinci-002 (Table 4)", { "font-size": 13, "font-weight": 800, fill: C.orange });
      S("rect", { x: 640, y: 112, width: 12, height: 12, fill: C.red }, g);
      TX(g, 658, 123, "chain-of-thought", { "font-size": 12, fill: C.sub });
      S("rect", { x: 780, y: 112, width: 12, height: 12, fill: C.teal }, g);
      TX(g, 798, 123, "least-to-most", { "font-size": 12, fill: C.sub });
      S("line", { x1: 100, y1: 420, x2: 900, y2: 420, stroke: C.line, "stroke-width": 1 }, g);
      var Ls = ["L = 4", "L = 6", "L = 8", "L = 10", "L = 12"];
      var cot = [84.2, 69.2, 50.2, 39.8, 31.8];
      var l2m = [94.0, 88.4, 83.0, 76.4, 74.0];
      var bars = [], vals = [], xlabs = [];
      var i;
      for (i = 0; i < 5; i++) {
        var cx = 180 + i * 150;
        var b1 = S("rect", { x: cx - 48, y: 420, width: 46, height: 0, fill: C.red, rx: 2 }, g);
        var b2 = S("rect", { x: cx + 2, y: 420, width: 46, height: 0, fill: C.teal, rx: 2 }, g);
        var v1 = TX(g, cx - 25, 414, cot[i].toFixed(1), { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
        var v2 = TX(g, cx + 25, 414, l2m[i].toFixed(1), { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
        var xl = TX(g, cx, 444, Ls[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        bars.push([b1, b2]); vals.push([v1, v2]); xlabs.push(xl);
      }
      var note = TX(g, 100, 476, "standard few-shot prompting: 0.0% at every length.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var j;
          for (j = 0; j < 5; j++) {
            var eg = ease(clamp(t * 2.6 - j * 0.22, 0, 1));
            var h1 = 2.4 * cot[j] * eg, h2 = 2.4 * l2m[j] * eg;
            bars[j][0].setAttribute("height", h1.toFixed(1));
            bars[j][0].setAttribute("y", (420 - h1).toFixed(1));
            bars[j][1].setAttribute("height", h2.toFixed(1));
            bars[j][1].setAttribute("y", (420 - h2).toFixed(1));
            var ev = ease(clamp(t * 2.6 - j * 0.22 - 0.5, 0, 1));
            vals[j][0].setAttribute("opacity", ev.toFixed(2));
            vals[j][0].setAttribute("y", (414 - h1).toFixed(1));
            vals[j][1].setAttribute("opacity", ev.toFixed(2));
            vals[j][1].setAttribute("y", (414 - h2).toFixed(1));
            xlabs[j].setAttribute("opacity", ev.toFixed(2));
          }
          var en = ease(clamp(t * 2 - 1.5, 0, 1));
          note.setAttribute("opacity", en.toFixed(2));
        }
      };
    });

  /* ============ scene 5 - SCAN results (Table 8) ============ */
  step("SCAN with code-davinci-002 (Table 8): standard 16.7%, chain-of-thought 16.2% - least-to-most jumps to 99.7% with only 8 decomposition + 14 mapping exemplars in the prompt, and no training at all.",
    "Table 8: prompting structure alone recovers near-perfect systematic generalization.",
    function (g) {
      TX(g, 80, 124, "SCAN - code-davinci-002 (Table 8)", { "font-size": 13, "font-weight": 800, fill: C.orange });
      S("line", { x1: 100, y1: 430, x2: 880, y2: 430, stroke: C.line, "stroke-width": 1 }, g);
      var data = [
        [280, 16.7, C.dim, "standard"],
        [500, 16.2, C.red, "chain-of-thought"],
        [720, 99.7, C.teal, "least-to-most"]
      ];
      var bars = [], vals = [], xlabs = [];
      var i;
      for (i = 0; i < 3; i++) {
        var d = data[i];
        var b = S("rect", { x: d[0] - 45, y: 430, width: 90, height: 0, fill: d[2], rx: 3 }, g);
        var v = TX(g, d[0], 424, d[1].toFixed(1) + "%", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var xl = TX(g, d[0], 456, d[3], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        bars.push(b); vals.push(v); xlabs.push(xl);
      }
      var n1 = TX(g, 100, 196, "no training, no fine-tuning:", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var n2 = TX(g, 100, 220, "22 few-shot exemplars in the prompt", { "font-size": 13, fill: C.sub });
      var n3 = TX(g, 100, 244, "the same model, the same weights.", { "font-size": 13, fill: C.dim });
      var ar = ARW(g, 548, 388, 666, 200, C.teal, true);
      return {
        update: function (t) {
          for (var j = 0; j < 3; j++) {
            var eg = ease(clamp(t * 2.6 - j * 0.3, 0, 1));
            var h = 2.5 * data[j][1] * eg;
            bars[j].setAttribute("height", h.toFixed(1));
            bars[j].setAttribute("y", (430 - h).toFixed(1));
            var ev = ease(clamp(t * 2.6 - j * 0.3 - 0.5, 0, 1));
            vals[j].setAttribute("opacity", ev.toFixed(2));
            vals[j].setAttribute("y", (424 - h).toFixed(1));
            xlabs[j].setAttribute("opacity", ev.toFixed(2));
          }
          var en = ease(clamp(t * 3 - 1.0, 0, 1));
          n1.setAttribute("opacity", en.toFixed(2));
          n2.setAttribute("opacity", en.toFixed(2));
          n3.setAttribute("opacity", en.toFixed(2));
          var ea = ease(clamp(t * 3 - 1.4, 0, 1));
          ar[0].setAttribute("opacity", (0.6 * ea).toFixed(2));
          ar[1].setAttribute("opacity", (0.6 * ea).toFixed(2));
        }
      };
    });

  /* ============ scene 6 - the headline ============ */
  step("The headline: 14 hand-written exemplars unlock a composition skill that trained models need the whole SCAN training set (15,000+ examples) - decomposition first, solving second.",
    "Decompose first, solve second - and watch 16% become 99.7%.",
    function (g) {
      var lL = TX(g, 240, 170, "HAND-WRITTEN PROMPT EXEMPLARS", { "font-size": 13, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      var big = TX(g, 240, 272, "14", { "font-size": 92, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var l1 = TX(g, 240, 306, "no training involved", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var vs = TX(g, 480, 250, "vs", { "font-size": 22, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });
      var big2 = TX(g, 700, 272, "15,000+", { "font-size": 56, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var l2 = TX(g, 700, 306, "SCAN training examples", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var sep = S("line", { x1: 140, y1: 336, x2: 820, y2: 336, stroke: C.line, "stroke-width": 1 }, g);
      var band = TX(g, 480, 368, "SCAN length split, same model (code-davinci-002):", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var v1 = TX(g, 300, 428, "16.2%", { "font-size": 42, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      var ar = ARW(g, 382, 414, 468, 414, C.teal);
      var v2 = TX(g, 560, 428, "99.7%", { "font-size": 50, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var note = TX(g, 668, 420, "with 14 exemplars", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e0 = ease(clamp(t * 2.5, 0, 1));
          lL.setAttribute("opacity", e0.toFixed(2));
          var cnt = Math.round(14 * ease(clamp(t * 2.5 - 1.5, 0, 1)));
          big.textContent = String(cnt);
          big.setAttribute("opacity", e0.toFixed(2));
          big.setAttribute("transform", "translate(0," + ((1 - e0) * 18).toFixed(1) + ")");
          l1.setAttribute("opacity", e0.toFixed(2));
          var e1 = ease(clamp(t * 2.5 - 0.4, 0, 1));
          vs.setAttribute("opacity", e1.toFixed(2));
          big2.setAttribute("opacity", e1.toFixed(2));
          big2.setAttribute("transform", "translate(0," + ((1 - e1) * 14).toFixed(1) + ")");
          l2.setAttribute("opacity", e1.toFixed(2));
          var e2 = ease(clamp(t * 2.2 - 0.9, 0, 1));
          sep.setAttribute("opacity", e2.toFixed(2));
          band.setAttribute("opacity", e2.toFixed(2));
          var e3 = ease(clamp(t * 2.2 - 1.2, 0, 1));
          v1.setAttribute("opacity", e3.toFixed(2));
          v1.setAttribute("transform", "translate(0," + ((1 - e3) * 12).toFixed(1) + ")");
          ar[0].setAttribute("opacity", (0.95 * e3).toFixed(2));
          ar[1].setAttribute("opacity", (0.95 * e3).toFixed(2));
          var e4 = ease(clamp(t * 2.2 - 1.5, 0, 1));
          v2.setAttribute("opacity", e4.toFixed(2));
          v2.setAttribute("transform", "translate(0," + ((1 - e4) * 12).toFixed(1) + ")");
          note.setAttribute("opacity", e4.toFixed(2));
        }
      };
    });

  /* ==================== engine / mount ==================== */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.textContent = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Least-to-Most Prompting", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Split a hard problem into easy subproblems, then solve them one by one (Zhou et al., ICLR 2023)", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var up = st.build(g);
      if (up) g.__upd = up;
      return g;
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button"); bPrev.textContent = "Prev"; bPrev.style.cssText = btnCss;
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause"; bPlay.style.cssText = btnCss;
    var bNext = document.createElement("button"); bNext.textContent = "Next"; bNext.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;line-height:1.45;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);

    var state = { idx: 0, t: 0, playing: true, raf: 0, last: 0, up: null };
    function goto(i) {
      state.idx = clamp(i, 0, STEPS.length - 1);
      state.t = 0;
      for (var k = 0; k < scenes.length; k++) scenes[k].setAttribute("display", k === state.idx ? "inline" : "none");
      var st = STEPS[state.idx];
      footerTx.textContent = st.footer;
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + STEPS.length;
      if (scenes[state.idx].__upd) state.up = scenes[state.idx].__upd;
      if (state.up) state.up.update(0);
      bPlay.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      state.raf = requestAnimationFrame(tick);
      if (!state.playing) { state.last = ts; return; }
      var dt = state.last ? ts - state.last : 16; state.last = ts;
      state.t += dt / DUR;
      if (state.up) state.up.update(clamp(state.t, 0, 1));
      if (state.t >= 1 + HOLD / DUR) {
        if (state.idx < STEPS.length - 1) goto(state.idx + 1);
        else { state.t = 1 + HOLD / DUR; state.playing = false; bPlay.textContent = "Replay"; }
      }
    }
    function play() { if (!state.raf) state.raf = requestAnimationFrame(tick); }
    bPrev.addEventListener("click", function () { goto(state.idx - 1); });
    bNext.addEventListener("click", function () { goto(state.idx + 1); });
    bPlay.addEventListener("click", function () {
      if (bPlay.textContent === "Replay") { state.playing = true; state.t = 0; goto(0); state.playing = true; play(); return; }
      state.playing = !state.playing;
      bPlay.textContent = state.playing ? "Pause" : "Play";
    });
    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    var qStep = 0;
    try {
      var q = new URLSearchParams(location.search).get("step");
      if (q) qStep = parseInt(q, 10) || 0;
    } catch (e) {}
    var prm = false;
    try { prm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    goto(qStep >= 1 && qStep <= STEPS.length ? qStep - 1 : 0);
    if (qStep >= 1 && qStep <= STEPS.length) { state.t = 1; if (state.up) state.up.update(1); }
    if (!prm && !(qStep >= 1)) { state.playing = true; play(); }
    else { state.playing = false; bPlay.textContent = "Play"; }
  }

  window.PaperAnim = { mount: mount };
})();