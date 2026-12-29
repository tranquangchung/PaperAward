/* assets/anim/lets-verify-arxiv2023.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/qwen-audio-arxiv2023.js (same scaffold).
 * Usage: <script src="assets/anim/lets-verify-arxiv2023.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956", purple: "#a78bfa", pink: "#f472b6"
  };
  var MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }
  function chip(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: fill || "#12141a", stroke: col, "stroke-width": 1.4 }, g);
  }

  /* ================= scene 1 — the problem: right answer, wrong reasoning ================= */
  step(
    "A solution can contain a wrong step and still land on a convincing answer. Outcome supervision only sees the final answer; a PRM trained on step-level human labels sees exactly which step broke - and rejects the solution.",
    "the credit-assignment problem · outcome vs process supervision",
    function (g) {
      TX(g, 60, 116, "THE PROBLEM: RIGHT ANSWER, WRONG REASONING", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var left = S("g", { opacity: 0 }, g);
      chip(left, 60, 130, 400, 244, C.line);
      TX(left, 78, 156, "OUTCOME SUPERVISION", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
      TX(left, 78, 176, "sees only the final answer", { "font-size": 12, fill: C.dim });
      var lsteps = [["step 1", C.teal], ["step 2", C.teal], ["step 3", C.red], ["step 4", C.teal]];
      for (var i = 0; i < 4; i++) {
        chip(left, 78 + i * 88, 190, 80, 28, lsteps[i][1]);
        TX(left, 118 + i * 88, 209, lsteps[i][0], { "font-size": 12, "text-anchor": "middle", fill: lsteps[i][1] === C.red ? C.red : C.sub });
      }
      TX(left, 78, 248, "final answer:  42", { "font-size": 13, fill: C.ink });
      TX(left, 78, 272, "ORM label:  CORRECT", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      TX(left, 78, 300, "but step 3 was wrong -", { "font-size": 12.5, fill: C.red });
      TX(left, 78, 318, "the ORM cannot see it.", { "font-size": 12.5, fill: C.red });
      var right = S("g", { opacity: 0 }, g);
      chip(right, 520, 130, 400, 244, C.teal);
      TX(right, 538, 156, "PROCESS SUPERVISION (PRM)", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      TX(right, 538, 176, "sees every step", { "font-size": 12, fill: C.dim });
      var badBox = null;
      for (i = 0; i < 4; i++) {
        var rb = chip(right, 538 + i * 88, 190, 80, 28, lsteps[i][1]);
        if (i === 2) badBox = rb;
        TX(right, 578 + i * 88, 209, lsteps[i][0], { "font-size": 12, "text-anchor": "middle", fill: lsteps[i][1] === C.red ? C.red : C.sub });
      }
      TX(right, 538, 248, "PRM (toy numbers, not from the paper):  P(positive | step 3) = 0.02", { "font-size": 13, fill: C.ink });
      TX(right, 538, 272, "score = 0.95 x 0.90 x 0.02 x 0.99", { "font-size": 12.5, fill: C.sub });
      TX(right, 538, 296, "= 0.017  ->  solution rejected", { "font-size": 12.5, fill: C.red, "font-weight": 700 });
      TX(right, 538, 320, "search picks a better candidate", { "font-size": 12, fill: C.dim });
      TX(g, 60, 392, "Outcome supervision: one bit per solution. Process supervision: a label per step - credit assignment gets easy.", { "font-size": 12.5, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 260, c: C.orange, label: "solutions generated per problem" },
        { x: 700, c: C.teal, label: "held-out MATH test problems" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          left.setAttribute("opacity", clamp(e * 3, 0, 1));
          right.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          badBox.setAttribute("opacity", 0.55 + 0.45 * Math.abs(Math.sin(t * 7)));
          ctr.set([e > 0.5 ? "1860" : "-", e > 0.8 ? "500" : "-"]);
        }
      };
    });

  /* ================= scene 2 — collecting the labels: PRM800K ================= */
  step(
    "OpenAI fine-tuned GPT-4 as a generator (1860 solutions per problem), then paid humans to label every step positive, neutral, or negative - 800K labels in PRM800K, prioritized by active learning for 2.6x data efficiency.",
    "PRM800K · 800K labels · 75K solutions · 12K problems",
    function (g) {
      TX(g, 60, 116, "COLLECTING THE LABELS: PRM800K", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var a = S("g", { opacity: 0 }, g);
      chip(a, 60, 136, 230, 66, C.line);
      TX(a, 76, 162, "12K MATH problems", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      TX(a, 76, 184, "training set", { "font-size": 11.5, fill: C.dim });
      var ar1 = arrow(g, 294, 169, 344, 169, C.sub);
      var b = S("g", { opacity: 0 }, g);
      chip(b, 350, 136, 260, 66, C.line);
      TX(b, 366, 162, "GPT-4 generator", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      TX(b, 366, 184, "1860 solutions / problem, T = 1.0", { "font-size": 11.5, fill: C.dim });
      var ar2 = arrow(g, 614, 169, 654, 169, C.sub);
      var c = S("g", { opacity: 0 }, g);
      chip(c, 660, 136, 250, 66, C.line);
      TX(c, 676, 162, "human labelers", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      TX(c, 676, 184, "step-by-step UI (Figure 1)", { "font-size": 11.5, fill: C.dim });
      var leg = S("g", { opacity: 0 }, g);
      var labs = [["positive", C.teal], ["neutral", C.orange], ["negative", C.red]];
      for (var i = 0; i < 3; i++) {
        chip(leg, 60 + i * 156, 224, 140, 34, labs[i][1]);
        TX(leg, 130 + i * 156, 246, labs[i][0], { "font-size": 13, "text-anchor": "middle", fill: labs[i][1], "font-weight": 700 });
      }
      TX(leg, 546, 246, "is this step correct, given the prefix?", { "font-size": 12, fill: C.dim });
      var stats = S("g", { opacity: 0 }, g);
      TX(stats, 60, 300, "PRM800K released:  800K labels · 75K solutions · 12K problems", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      TX(stats, 60, 322, "unfiltered collection: 1,085,590 labels over 101,599 solutions", { "font-size": 12, fill: C.dim });
      var al = S("g", { opacity: 0 }, g);
      chip(al, 560, 282, 350, 100, C.orange);
      TX(al, 576, 306, "ACTIVE LEARNING", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      TX(al, 576, 326, "PRM_selector ranks 1000 samples / problem", { "font-size": 11.5, fill: C.ink });
      TX(al, 576, 344, "label 80% most-convincing wrong + 20% rest", { "font-size": 11.5, fill: C.ink });
      TX(al, 576, 362, "~2.6x more data-efficient than uniform", { "font-size": 11.5, fill: C.teal, "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "human step-level labels" },
        { x: 700, c: C.orange, label: "active-learning data efficiency" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          a.setAttribute("opacity", clamp(e * 4, 0, 1));
          b.setAttribute("opacity", clamp(e * 4 - 0.8, 0, 1));
          c.setAttribute("opacity", clamp(e * 4 - 1.6, 0, 1));
          leg.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          stats.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          al.setAttribute("opacity", clamp(e * 2.6 - 1.6, 0, 1));
          ctr.set([e > 0.6 ? "800K" : "-", e > 0.9 ? "2.6x" : "-"]);
        }
      };
    });

  /* ================= scene 3 — the PRM recipe: step scores -> one score ================= */
  step(
    "The PRM is a GPT-4 model fine-tuned on MathMix to predict P(positive label | step prefix). A solution's score is the product of its step scores, with neutral counting positive - one near-zero step sinks the whole candidate. Of four scoring strategies this one wins (Table 4: 78.2%).",
    "step scores -> product -> ranking · Table 4",
    function (g) {
      TX(g, 60, 116, "THE PRM RECIPE: STEP SCORES -> ONE SOLUTION SCORE", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var card = S("g", { opacity: 0 }, g);
      chip(card, 60, 132, 420, 118, C.line);
      TX(card, 78, 158, "PRM = MathMix fine-tuned (2 epochs, low lr)", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      TX(card, 78, 182, "step score = P(positive label | prefix)", { "font-size": 12.5, fill: C.sub });
      TX(card, 78, 204, "solution score = product of step scores", { "font-size": 12.5, fill: C.sub });
      TX(card, 78, 226, "neutral steps count as positive", { "font-size": 12.5, fill: C.orange });
      var t4 = S("g", { opacity: 0 }, g);
      chip(t4, 60, 262, 420, 116, C.line);
      TX(t4, 78, 284, "SCORING STRATEGIES, BEST-OF-1860 (TABLE 4)", { "font-size": 11.5, fill: C.dim, "font-weight": 700 });
      TX(t4, 78, 306, "product  + neutral=pos     78.2%   <- best", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      TX(t4, 78, 324, "minimum + neutral=pos    77.6%", { "font-size": 12, fill: C.sub });
      TX(t4, 78, 342, "product  + neutral=neg    77.4%", { "font-size": 12, fill: C.sub });
      TX(t4, 78, 360, "minimum + neutral=neg    77.8%", { "font-size": 12, fill: C.sub });
      var candA = S("g", { opacity: 0 }, g);
      chip(candA, 520, 132, 400, 104, C.line);
      TX(candA, 538, 154, "CANDIDATE A", { "font-size": 12, fill: C.ink, "font-weight": 700 });
      var va = ["0.95", "0.90", "0.02", "0.99"];
      for (var i = 0; i < 4; i++) {
        chip(candA, 538 + i * 84, 164, 76, 28, va[i] === "0.02" ? C.red : C.teal);
        TX(candA, 576 + i * 84, 183, va[i], { "font-size": 12, "text-anchor": "middle", fill: va[i] === "0.02" ? C.red : C.sub });
      }
      TX(candA, 538, 216, "product = 0.017   (rejected)", { "font-size": 12.5, fill: C.red, "font-weight": 700 });
      var candB = S("g", { opacity: 0 }, g);
      chip(candB, 520, 248, 400, 104, C.line);
      TX(candB, 538, 270, "CANDIDATE B", { "font-size": 12, fill: C.ink, "font-weight": 700 });
      var vb = ["0.90", "0.92", "0.88", "0.94"];
      for (i = 0; i < 4; i++) {
        chip(candB, 538 + i * 84, 280, 76, 28, C.teal);
        TX(candB, 576 + i * 84, 299, vb[i], { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      }
      TX(candB, 538, 332, "product = 0.68   (chosen by best-of-N)", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(g, 520, 380, "one near-zero step sinks a candidate - multiplication enforces that", { "font-size": 11.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.red, label: "candidate A: one bad step sinks it" },
        { x: 700, c: C.teal, label: "candidate B: chosen by best-of-N" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          card.setAttribute("opacity", clamp(e * 3.4, 0, 1));
          candA.setAttribute("opacity", clamp(e * 3.4 - 0.9, 0, 1));
          candB.setAttribute("opacity", clamp(e * 3.4 - 1.7, 0, 1));
          t4.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          ctr.set([e > 0.55 ? "0.017" : "-", e > 0.85 ? "0.68" : "-"]);
        }
      };
    });

  /* ================= scene 4 — Figure 3: best-of-N on held-out MATH ================= */
  step(
    "On 500 held-out MATH problems, best-of-1860 selection solves 78.2% with the PRM vs 72.4% for the ORM and 69.6% for majority voting - and the gap widens as more samples are searched (Figure 3).",
    "Figure 3 · best-of-N search · 500 held-out MATH problems",
    function (g) {
      TX(g, 60, 116, "BEST-OF-1860 ON 500 HELD-OUT MATH PROBLEMS (FIGURE 3)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var rows = [
        ["PRM", "process supervision", 78.2, C.teal],
        ["ORM", "outcome supervision", 72.4, C.blue],
        ["Majority voting", "strong baseline", 69.6, C.gray]
      ];
      var bars = [];
      for (var i = 0; i < 3; i++) {
        var y = 140 + i * 56;
        TX(g, 60, y + 16, rows[i][0], { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
        TX(g, 60, y + 34, rows[i][1], { "font-size": 11.5, fill: C.dim });
        var w = rows[i][2] / 100 * 560;
        var rect = S("rect", { x: 300, y: y, width: 0, height: 36, rx: 5, fill: rows[i][3] }, g);
        var val = TX(g, 308, y + 24, "", { "font-size": 15, "font-weight": 800, fill: rows[i][3] });
        bars.push({ w: w, rect: rect, val: val, v: rows[i][2] });
      }
      var note1 = S("g", { opacity: 0 }, g);
      TX(note1, 60, 330, "the gap widens as N grows", { "font-size": 12.5, fill: C.orange });
      TX(note1, 60, 352, "RM-weighted voting (PRM + majority vote combined) did not noticeably help", { "font-size": 12, fill: C.dim });
      TX(note1, 60, 380, "N = 1  ->  1860 samples searched per problem", { "font-size": 11.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "PRM best-of-1860 solve rate" },
        { x: 700, c: C.orange, label: "points over ORM (72.4%)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) {
            var b = bars[i], f = clamp(e * 2.6 - i * 0.35, 0, 1);
            b.rect.setAttribute("width", b.w * f);
            b.val.setAttribute("x", 300 + b.w * f + 10);
            b.val.textContent = f > 0.95 ? b.v.toFixed(1) + "%" : "";
          }
          note1.setAttribute("opacity", clamp(e * 2.6 - 1.5, 0, 1));
          ctr.set([e > 0.7 ? "78.2%" : "-", e > 0.95 ? "+5.8" : "-"]);
        }
      };
    });

  /* ================= scene 5 — Figure 4: synthetic supervision ablation ================= */
  step(
    "To compare supervision forms fairly, PRM_large supplies every label at small scale: PRM + active learning beats both PRM-supervised and answer-supervised baselines at every data size and compute budget (Figure 4).",
    "Figure 4 · synthetic supervision · PRM_large as labeler",
    function (g) {
      TX(g, 60, 116, "FIGURE 4: SAME LABELS, DIFFERENT SUPERVISION FORM", { "font-size": 14, fill: C.purple, "font-weight": 700 });
      var pa = S("g", { opacity: 0 }, g);
      chip(pa, 60, 132, 430, 248, C.line);
      TX(pa, 78, 156, "(a) TRAINING-DATA SCALING, BEST-OF-N", { "font-size": 11.5, fill: C.dim, "font-weight": 700 });
      var series = [
        ["PRM + active learning", "best at every size", C.teal],
        ["PRM, labeled by PRM_large", "", C.purple],
        ["ORM, labeled by PRM_large", "", C.blue],
        ["ORM, final-answer graded", "", C.gray]
      ];
      for (var i = 0; i < 4; i++) {
        var y = 176 + i * 28;
        S("rect", { x: 78, y: y, width: 14, height: 14, rx: 3, fill: series[i][2] }, pa);
        TX(pa, 102, y + 12, series[i][0], { "font-size": 12.5, fill: C.ink });
        if (series[i][1]) TX(pa, 300, y + 12, series[i][1], { "font-size": 11.5, fill: C.teal, "font-weight": 700 });
      }
      TX(pa, 78, 302, "PRM_large supplies every label here - this isolates", { "font-size": 11.5, fill: C.sub });
      TX(pa, 78, 320, "the supervision form from data-collection confounds.", { "font-size": 11.5, fill: C.sub });
      TX(pa, 78, 348, "200 samples/problem slightly under trend:", { "font-size": 11.5, fill: C.dim });
      TX(pa, 78, 366, "the selection pool of 1000 starts to get thin", { "font-size": 11.5, fill: C.dim });
      var pb = S("g", { opacity: 0 }, g);
      chip(pb, 520, 132, 400, 248, C.orange);
      TX(pb, 538, 158, "ACTIVE LEARNING PAYOFF", { "font-size": 12, fill: C.orange, "font-weight": 700 });
      TX(pb, 720, 244, "2.6x", { "font-size": 52, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(pb, 538, 276, "more data-efficient than uniform labeling", { "font-size": 12.5, fill: C.ink });
      TX(pb, 538, 304, "PRM_selector scores 1000 samples / problem", { "font-size": 11.5, fill: C.sub });
      TX(pb, 538, 324, "label 80% most-convincing wrong + 20% rest", { "font-size": 11.5, fill: C.sub });
      TX(pb, 538, 352, "slope estimate: best-of-500 vs training-set size", { "font-size": 11.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.purple, label: "best form at every budget" },
        { x: 700, c: C.orange, label: "data efficiency of active learning" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          pa.setAttribute("opacity", clamp(e * 2.8, 0, 1));
          pb.setAttribute("opacity", clamp(e * 2.8 - 0.9, 0, 1));
          ctr.set([e > 0.6 ? "PRM+AL" : "-", e > 0.9 ? "2.6x" : "-"]);
        }
      };
    });

  /* ================= scene 6 — headline: OOD generalization (Table 1) ================= */
  step(
    "The advantage survives distribution shift: on 234 recent AP/AMC problems the PRM scores 72.9% best-of-100 vs 63.8% ORM and 61.3% majority vote (Table 1) - and PRM800K is released for everyone.",
    "Table 1 · OOD generalization · PRM800K released",
    function (g) {
      TX(g, 60, 116, "IT GENERALIZES: OOD STEM EXAMS, BEST-OF-100 (TABLE 1)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      S("rect", { x: 700, y: 124, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 720, 136, "PRM", { "font-size": 12, fill: C.sub });
      S("rect", { x: 790, y: 124, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      TX(g, 810, 136, "ORM", { "font-size": 12, fill: C.sub });
      var rows = [
        ["AP Calculus (45)", 86.7, 68.9, false],
        ["AP Chemistry (60)", 80.0, 68.9, false],
        ["AP Physics (45)", 86.7, 77.8, false],
        ["AMC10/12 (84)", 53.2, 49.1, false],
        ["Aggregate (234)", 72.9, 63.8, true]
      ];
      var bars = [];
      for (var i = 0; i < 5; i++) {
        var y = 150 + i * 44;
        TX(g, 60, y + 14, rows[i][0], { "font-size": 12.5, fill: rows[i][3] ? C.teal : C.ink, "font-weight": 700 });
        var wp = rows[i][1] / 100 * 420, wo = rows[i][2] / 100 * 420;
        var rp = S("rect", { x: 210, y: y, width: 0, height: 13, rx: 3, fill: C.teal }, g);
        var vp = TX(g, 216, y + 12, "", { "font-size": 11, "font-weight": 700, fill: C.teal });
        var ro = S("rect", { x: 210, y: y + 16, width: 0, height: 13, rx: 3, fill: C.blue }, g);
        var vo = TX(g, 216, y + 28, "", { "font-size": 11, fill: C.blue });
        bars.push({ wp: wp, wo: wo, rp: rp, vp: vp, ro: ro, vo: vo, pv: rows[i][1], ov: rows[i][2] });
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 60, 380, "PRM leads on every subject; majority-vote aggregate: 61.3% - and PRM800K is public at github.com/openai/prm800k", { "font-size": 12, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "OOD aggregate, best-of-100" },
        { x: 700, c: C.blue, label: "held-out AP/AMC problems" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 5; i++) {
            var b = bars[i], f = clamp(e * 2.4 - i * 0.22, 0, 1);
            b.rp.setAttribute("width", b.wp * f);
            b.ro.setAttribute("width", b.wo * f);
            b.vp.setAttribute("x", 210 + b.wp * f + 6);
            b.vo.setAttribute("x", 210 + b.wo * f + 6);
            b.vp.textContent = f > 0.95 ? b.pv.toFixed(1) : "";
            b.vo.textContent = f > 0.95 ? b.ov.toFixed(1) : "";
          }
          note.setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          ctr.set([e > 0.75 ? "72.9%" : "-", e > 0.95 ? "234" : "-"]);
        }
      };
    });

  /* ================= engine (shared scaffold, see qwen-audio-arxiv2023.js) ================= */
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    var qs = new URLSearchParams(window.location.search);
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    (el || document.body).appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LET'S VERIFY STEP BY STEP", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Lightman et al., arXiv 2023 — label every reasoning step: the PRM solves 78.2% of MATH test at best-of-1860", { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, st: st, api: st.build(g) };
    });
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:8px 18px;border-radius:10px;border:1px solid #232c37;background:#161c24;color:#eef3f8;font-size:15px;cursor:pointer}" +
      ".pwa-nav{background:#3b82f6!important;border-color:#3b82f6!important;color:#fff!important;font-weight:700}" +
      ".pwa-play{background:#2dd4bf!important;border-color:#2dd4bf!important;color:#04231c!important;font-weight:700}" +
      ".pwa-cap{flex:1 1 320px;font-size:14.5px;line-height:1.45;color:#c6d2dd;min-width:220px}" +
      ".pwa-ind{font-size:13px;color:#66737f;white-space:nowrap}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    root.appendChild(ctl);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      if (cls) b.setAttribute("class", cls);
      if (title) b.setAttribute("title", title);
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("‹ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ›", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.setAttribute("class", "pwa-cap");
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.setAttribute("class", "pwa-ind");
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(qs.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      root.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();