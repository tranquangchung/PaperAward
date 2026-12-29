/* Attention-based LSTM for Aspect-level Sentiment Classification (EMNLP 2016)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/hotpotqa-emnlp2018.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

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
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: the two-paragraph example ---------- */
  step("The whole dataset in one example - two paragraphs, one answer",
    "Figure 1: bridge entity Andrew Wood links Malfunkshun to Mother Love Bone",
    function (g) {
      TX(g, 60, 128, "A question that needs BOTH paragraphs", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 60, y: 146, width: 420, height: 150, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 78, 170, "Paragraph A - Malfunkshun", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      var a1 = S("rect", { x: 72, y: 180, width: 396, height: 22, rx: 4, fill: "#1c4fd8", opacity: 0 }, g);
      TX(g, 78, 196, "[1] Return to Olympus: the only album by Malfunkshun", { "font-size": 11, fill: C.ink });
      var a2 = S("rect", { x: 72, y: 206, width: 396, height: 22, rx: 4, fill: "#1c4fd8", opacity: 0 }, g);
      TX(g, 78, 222, "[2] Released after the band had broken up", { "font-size": 11, fill: C.ink });
      TX(g, 78, 248, "[3] Stone Gossard released it on his label", { "font-size": 11, fill: C.dim });
      S("rect", { x: 510, y: 146, width: 390, height: 150, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 528, 170, "Paragraph B - Mother Love Bone", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      var b4 = S("rect", { x: 522, y: 180, width: 366, height: 22, rx: 4, fill: "#1c4fd8", opacity: 0 }, g);
      TX(g, 528, 196, "[4] Formed in Seattle in 1987", { "font-size": 11, fill: C.ink });
      TX(g, 528, 222, "[5] The band was active 1987 to 1990", { "font-size": 11, fill: C.dim });
      var b6 = S("rect", { x: 522, y: 232, width: 366, height: 22, rx: 4, fill: "#1c4fd8", opacity: 0 }, g);
      TX(g, 528, 248, "[6] Andrew Wood's compositions helped...", { "font-size": 11, fill: C.ink });
      var b7 = S("rect", { x: 522, y: 258, width: 366, height: 22, rx: 4, fill: "#1c4fd8", opacity: 0 }, g);
      TX(g, 528, 274, "[7] Wood died days before 'Apple'...", { "font-size": 11, fill: C.ink });
      S("rect", { x: 60, y: 316, width: 620, height: 52, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 76, 338, "Q: What was the former band of the member of", { "font-size": 12, fill: C.ink });
      TX(g, 76, 356, "Mother Love Bone who died just before 'Apple'?", { "font-size": 12, fill: C.ink });
      var aChip = S("rect", { x: 700, y: 316, width: 200, height: 52, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g);
      var aTxt = TX(g, 800, 348, "A: Malfunkshun", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var link = S("line", { x1: 270, y1: 217, x2: 700, y2: 243, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var linkT = TX(g, 480, 308, "bridge entity: Andrew Wood", { "font-size": 11, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var facts = TX(g, 60, 404, "Supporting facts: sentences 1, 2, 4, 6, 7 - the proof ships with every example", { "font-size": 13, fill: C.ink, opacity: 0 });
      var note = TX(g, 60, 432, "workers saw ONLY these two paragraphs, so one paragraph can never answer", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        a1.setAttribute("opacity", clamp((t - 0.08) * 3, 0, 1) * 0.55);
        a2.setAttribute("opacity", clamp((t - 0.14) * 3, 0, 1) * 0.55);
        b6.setAttribute("opacity", clamp((t - 0.22) * 3, 0, 1) * 0.55);
        b7.setAttribute("opacity", clamp((t - 0.28) * 3, 0, 1) * 0.55);
        b4.setAttribute("opacity", clamp((t - 0.34) * 3, 0, 1) * 0.55);
        link.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
        linkT.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        aChip.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        aTxt.setAttribute("opacity", clamp((t - 0.62) * 3, 0, 1));
        facts.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.82) * 3, 0, 1));
      } };
    });

  /* ---------- scene 2: single-passage QA is too easy ---------- */
  step("Why single-passage QA benchmarks were too easy",
    "SQuAD-style: pattern-match one paragraph. HotpotQA: chain facts across two",
    function (g) {
      TX(g, 60, 128, "One paragraph vs two", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 60, y: 150, width: 390, height: 180, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 78, 176, "single-passage QA (SQuAD-style)", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      S("rect", { x: 78, y: 190, width: 354, height: 70, rx: 6, fill: "#182029", stroke: C.line }, g);
      TX(g, 90, 212, "one paragraph holds ALL the facts", { "font-size": 11, fill: C.ink });
      TX(g, 90, 232, "-> extract the span, done", { "font-size": 11, fill: C.dim });
      var easy = TX(g, 78, 288, "pattern matching can ace it:", { "font-size": 12, fill: C.red, opacity: 0 });
      var easy2 = TX(g, 78, 308, "no real reasoning required", { "font-size": 12, fill: C.red, opacity: 0 });
      S("rect", { x: 510, y: 150, width: 390, height: 180, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 528, 176, "multi-hop QA (HotpotQA)", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      S("rect", { x: 528, y: 190, width: 160, height: 70, rx: 6, fill: "#182029", stroke: C.line }, g);
      TX(g, 540, 216, "para A:", { "font-size": 11, fill: C.ink });
      TX(g, 540, 234, "half the story", { "font-size": 11, fill: C.dim });
      S("rect", { x: 726, y: 190, width: 160, height: 70, rx: 6, fill: "#182029", stroke: C.line }, g);
      TX(g, 738, 216, "para B:", { "font-size": 11, fill: C.ink });
      TX(g, 738, 234, "other half", { "font-size": 11, fill: C.dim });
      var hop = S("line", { x1: 688, y1: 225, x2: 726, y2: 225, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var hard = TX(g, 528, 288, "no single paragraph suffices -", { "font-size": 12, fill: C.teal, opacity: 0 });
      var hard2 = TX(g, 528, 308, "chain through a bridge entity", { "font-size": 12, fill: C.teal, opacity: 0 });
      var cmp = S("rect", { x: 60, y: 356, width: 840, height: 56, rx: 10, fill: "#182029", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g);
      var cmpT = TX(g, 80, 380, "comparison questions add arithmetic: 'Who has played for more NBA teams, Michael Jordan or Kobe Bryant?'", { "font-size": 12, fill: C.ink, opacity: 0 });
      var cmpT2 = TX(g, 80, 400, "92% of dev/test questions are genuinely multi-hop (manual check of 100 samples)", { "font-size": 11, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        easy.setAttribute("opacity", clamp((t - 0.12) * 3, 0, 1));
        easy2.setAttribute("opacity", clamp((t - 0.18) * 3, 0, 1));
        hop.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
        hard.setAttribute("opacity", clamp((t - 0.36) * 3, 0, 1));
        hard2.setAttribute("opacity", clamp((t - 0.42) * 3, 0, 1));
        cmp.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        cmpT.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        cmpT2.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
      } };
    });

  /* ---------- scene 3: collection pipeline ---------- */
  step("How 112,779 multi-hop examples were collected",
    "Algorithm 1: bridge questions with probability 0.75, comparison questions from 42 curated lists",
    function (g) {
      TX(g, 60, 128, "Collection: workers see exactly two paragraphs", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 60, y: 150, width: 250, height: 66, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 185, 176, "Wikipedia entity pairs", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(g, 185, 196, "linked pages, or 42 curated lists", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 310, y1: 183, x2: 360, y2: 183, stroke: C.sub, "stroke-width": 1.4 }, g);
      S("rect", { x: 360, y: 150, width: 240, height: 66, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 480, 176, "worker sees ONLY", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 196, "the 2 gold paragraphs", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
      S("line", { x1: 600, y1: 183, x2: 650, y2: 183, stroke: C.sub, "stroke-width": 1.4 }, g);
      S("rect", { x: 650, y: 150, width: 250, height: 66, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 775, 176, "writes question + answer", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(g, 775, 196, "and marks supporting facts", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      var r = TX(g, 60, 252, "question mix (Algorithm 1):", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      S("rect", { x: 60, y: 266, width: 630, height: 26, rx: 5, fill: "#182029", stroke: C.line }, g);
      var bridge = S("rect", { x: 60, y: 266, width: 472, height: 26, rx: 5, fill: C.teal, opacity: 0.8 }, g);
      TX(g, 72, 284, "0.75 bridge: chain through an intermediate entity", { "font-size": 11, fill: "#0e1217", "font-weight": 700 });
      S("rect", { x: 696, y: 266, width: 204, height: 26, rx: 5, fill: "#182029", stroke: C.line }, g);
      var comp = S("rect", { x: 696, y: 266, width: 153, height: 26, rx: 5, fill: C.orange, opacity: 0.85 }, g);
      TX(g, 708, 284, "0.25 comparison", { "font-size": 11, fill: "#0e1217", "font-weight": 700 });
      var yn = TX(g, 696, 314, "inside comparison: 0.5 yes/no, 0.5 span answer", { "font-size": 11, fill: C.dim, opacity: 0 });
      var tot = S("rect", { x: 60, y: 340, width: 840, height: 52, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g);
      var totT = TX(g, 80, 362, "112,779 valid examples on Amazon Mechanical Turk", { "font-size": 13, fill: C.ink, opacity: 0 });
      var totT2 = TX(g, 80, 382, "every question is multi-hop by construction: one gold paragraph never contains the answer", { "font-size": 11, fill: C.dim, opacity: 0 });
      var why = TX(g, 60, 428, "supporting facts = the sentences that prove the answer -> explanations you can score", { "font-size": 13, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        bridge.setAttribute("opacity", clamp((t - 0.15) * 3, 0, 1) * 0.8);
        comp.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1) * 0.85);
        yn.setAttribute("opacity", clamp((t - 0.35) * 3, 0, 1));
        tot.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        totT.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        totT2.setAttribute("opacity", clamp((t - 0.62) * 3, 0, 1));
        why.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
      } };
    });

  /* ---------- scene 4: the multi-task model ---------- */
  step("The baseline model: QA and explanations trained together",
    "Figure 3: char+word encoders -> bi-attention -> RNN -> self-attention -> span, yes/no and fact heads",
    function (g) {
      TX(g, 60, 128, "Multi-task architecture (reimplemented Ruminating Reader)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 60, y: 150, width: 200, height: 44, rx: 8, fill: "#182029", stroke: C.line }, g);
      TX(g, 160, 176, "question", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(g, 160, 190, "char RNN + word emb", { "font-size": 9, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 60, y: 214, width: 200, height: 44, rx: 8, fill: "#182029", stroke: C.line }, g);
      TX(g, 160, 240, "2 gold + 8 distractors", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(g, 160, 254, "char RNN + word emb", { "font-size": 9, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 260, y1: 172, x2: 320, y2: 196, stroke: C.sub, "stroke-width": 1.3 }, g);
      S("line", { x1: 260, y1: 236, x2: 320, y2: 214, stroke: C.sub, "stroke-width": 1.3 }, g);
      var bi = S("rect", { x: 320, y: 186, width: 150, height: 50, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g);
      var biT = TX(g, 395, 208, "bi-attention", { "font-size": 12, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var biT2 = TX(g, 395, 224, "question <-> paragraphs", { "font-size": 9, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 470, y1: 211, x2: 520, y2: 211, stroke: C.sub, "stroke-width": 1.3 }, g);
      var rn = S("rect", { x: 520, y: 186, width: 130, height: 50, rx: 8, fill: "#182029", stroke: C.line, opacity: 0 }, g);
      var rnT = TX(g, 585, 208, "RNN + residual", { "font-size": 12, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var rnT2 = TX(g, 585, 224, "then self-attention", { "font-size": 9, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 650, y1: 211, x2: 700, y2: 211, stroke: C.sub, "stroke-width": 1.3 }, g);
      var heads = [
        { y: 150, t: "span head: start / end tokens", s: "extracts the answer" },
        { y: 211, t: "3-way head: yes / no / span", s: "handles comparisons" },
        { y: 272, t: "fact head: P(supporting) per sentence", s: "BCE loss, strong supervision" }
      ];
      var headEls = [];
      for (var i = 0; i < 3; i++) {
        var h = heads[i];
        var col = i === 2 ? C.orange : C.sub;
        S("line", { x1: 700, y1: 211, x2: 716, y2: h.y + 22, stroke: C.sub, "stroke-width": 1.1 }, g);
        var hb = S("rect", { x: 716, y: h.y, width: 210, height: 44, rx: 8, fill: "#141b23", stroke: col, "stroke-width": 1.2, opacity: 0 }, g);
        var ht = TX(g, 821, h.y + 18, h.t, { "font-size": 10.5, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var hs = TX(g, 821, h.y + 34, h.s, { "font-size": 9.5, fill: col, "text-anchor": "middle", opacity: 0 });
        headEls.push([hb, ht, hs]);
      }
      var loss = TX(g, 60, 356, "L = L_QA + L_SF  (one model, two losses, shared representations)", { "font-size": 13, fill: C.ink, opacity: 0 });
      var gain = TX(g, 60, 384, "dropping the fact loss costs 2.1 answer F1 on dev: 58.28 -> 56.19", { "font-size": 12, fill: C.orange, opacity: 0 });
      var end2end = TX(g, 60, 412, "end-to-end: explanations are a by-product, not a pipeline stage", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        bi.setAttribute("opacity", clamp((t - 0.1) * 3, 0, 1));
        biT.setAttribute("opacity", clamp((t - 0.12) * 3, 0, 1));
        biT2.setAttribute("opacity", clamp((t - 0.14) * 3, 0, 1));
        rn.setAttribute("opacity", clamp((t - 0.22) * 3, 0, 1));
        rnT.setAttribute("opacity", clamp((t - 0.24) * 3, 0, 1));
        rnT2.setAttribute("opacity", clamp((t - 0.26) * 3, 0, 1));
        for (var k = 0; k < 3; k++) {
          var op = clamp((t - 0.35 - k * 0.1) * 3, 0, 1);
          headEls[k][0].setAttribute("opacity", op);
          headEls[k][1].setAttribute("opacity", op);
          headEls[k][2].setAttribute("opacity", op);
        }
        loss.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        gain.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        end2end.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
      } };
    });

  /* ---------- scene 5: splits and the two settings ---------- */
  step("Splits: carve out the easy questions, keep the hard ones",
    "Table 1: 112,779 examples; dev and test contain only hard multi-hop questions",
    function (g) {
      TX(g, 60, 128, "Three training subsets, hard dev/test", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var rows = [
        { n: "train-easy", d: "single-hop in disguise", v: 18089, c: C.dim },
        { n: "train-medium", d: "60% answered with high confidence", v: 56814, c: C.blue },
        { n: "train-hard", d: "the hard 40% that models fail", v: 15661, c: C.teal },
        { n: "dev / each test", d: "hard multi-hop only", v: 7405, c: C.orange }
      ];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        TX(g, 60, 168 + i * 44, r.n, { "font-size": 12, fill: C.ink, "font-weight": 700 });
        var w = r.v / 56814 * 420;
        var bar = S("rect", { x: 230, y: 154 + i * 44, width: 0, height: 22, rx: 4, fill: r.c, opacity: 0.85 }, g);
        var vt = TX(g, 230 + w + 10, 170 + i * 44, r.v.toLocaleString("en-US"), { "font-size": 12, fill: C.sub, opacity: 0 });
        var dt = TX(g, 230, 190 + i * 44, r.d, { "font-size": 10, fill: C.dim, opacity: 0 });
        r.bar = bar; r.vt = vt; r.dt = dt; r.w = w;
      }
      var filt = TX(g, 60, 356, "filter: single-hop -> train-easy; model-confident multi-hop -> train-medium; remainder split four ways", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 376, width: 410, height: 76, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g);
      var s1 = TX(g, 78, 400, "distractor setting", { "font-size": 12, fill: C.teal, "font-weight": 700, opacity: 0 });
      var s1b = TX(g, 78, 420, "2 gold + 8 tf-idf distractors, shuffled", { "font-size": 11, fill: C.ink, opacity: 0 });
      var s1c = TX(g, 78, 438, "tests reasoning under noise", { "font-size": 10, fill: C.dim, opacity: 0 });
      S("rect", { x: 490, y: 376, width: 410, height: 76, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g);
      var s2 = TX(g, 508, 400, "full-wiki setting", { "font-size": 12, fill: C.orange, "font-weight": 700, opacity: 0 });
      var s2b = TX(g, 508, 420, "first paragraphs of ALL Wikipedia articles", { "font-size": 11, fill: C.ink, opacity: 0 });
      var s2c = TX(g, 508, 438, "gold paragraphs hidden - retrieval required", { "font-size": 10, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < rows.length; i++) {
          var r = rows[i], base = i * 0.12;
          r.bar.setAttribute("width", r.w * clamp((t - base) * 2.5, 0, 1));
          r.vt.setAttribute("opacity", clamp((t - base - 0.1) * 3, 0, 1));
          r.dt.setAttribute("opacity", clamp((t - base - 0.15) * 3, 0, 1));
        }
        filt.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        s1.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1));
        s1b.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        s1c.setAttribute("opacity", clamp((t - 0.73) * 3, 0, 1));
        s2.setAttribute("opacity", clamp((t - 0.78) * 3, 0, 1));
        s2b.setAttribute("opacity", clamp((t - 0.82) * 3, 0, 1));
        s2c.setAttribute("opacity", clamp((t - 0.85) * 3, 0, 1));
      } };
    });

  /* ---------- scene 6: results and the human gap ---------- */
  step("Results: reading is fine, retrieval and reasoning are not",
    "Tables 4, 7, 8: answer F1 by setting; humans reach 91.40 where the model reaches 58.99",
    function (g) {
      TX(g, 60, 128, "Answer F1 - distractor test set and beyond", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var bars = [
        { n: "full-wiki test (retrieval)", v: 34.40, c: C.red },
        { n: "- train-easy & medium (Table 7)", v: 43.61, c: C.dim },
        { n: "distractor test (Table 4)", v: 58.99, c: C.teal },
        { n: "gold paragraphs only (Table 7)", v: 63.58, c: C.blue },
        { n: "Human (Table 8)", v: 91.40, c: C.orange },
        { n: "Human upper bound", v: 98.77, c: C.dim }
      ];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        TX(g, 60, 168 + i * 42, b.n, { "font-size": 11.5, fill: C.ink });
        var w = (b.v - 30) / 70 * 560;
        b.bar = S("rect", { x: 330, y: 154 + i * 42, width: 0, height: 22, rx: 4, fill: b.c, opacity: 0.9 }, g);
        b.vt = TX(g, 330 + w + 8, 170 + i * 42, b.v.toFixed(2), { "font-size": 12, fill: C.sub, opacity: 0 });
        b.w = w;
      }
      var joint = TX(g, 60, 434, "joint F1 (answer AND all supporting facts right): 41.37 model vs 82.55 human", { "font-size": 12, fill: C.sub, opacity: 0 });
      var head = TX(g, 60, 462, "a ~32-point answer-F1 gap in 2018 - multi-hop QA was far from solved", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var b = bars[i], base = i * 0.1;
          b.bar.setAttribute("width", b.w * clamp((t - base) * 2.5, 0, 1));
          b.vt.setAttribute("opacity", clamp((t - base - 0.12) * 3, 0, 1));
        }
        joint.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
        head.setAttribute("opacity", clamp((t - 0.82) * 3, 0, 1));
      } };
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
TX(svg, 40, 54, "HotpotQA: Multi-hop QA", { "font-size": 30, fill: C.ink });
    TX(svg, 40, 84, "Yang et al. - EMNLP 2018 - 113k questions needing two Wikipedia paragraphs", { "font-size": 16, fill: C.sub });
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
