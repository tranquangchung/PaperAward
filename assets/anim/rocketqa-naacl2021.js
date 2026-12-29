/* rocketqa-naacl2021 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/rocketqa-naacl2021.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - three challenges of dense-retrieval training ============ */
  step("Training a dual-encoder retriever fights three enemies: too few negatives, false negatives, and scarce labels.",
        "Sections 1 & 3.3 · Table 1", function (g) {
      var cards = [
        ["1 · TOO FEW NEGATIVES", "A batch of B questions offers only B−1 negatives each, yet inference ranks against 8.8M MSMARCO passages.", "Train–inference gap", C.orange],
        ["2 · FALSE NEGATIVES", "Manual audit: ~70% of top-retrieved 'unlabeled' passages are actually relevant. Raw hard negatives poison training.", "MRR@10 collapses to 26.0", C.red],
        ["3 · SCARCE LABELS", "Only 502,939 training questions on MSMARCO and 58,812 on NQ — tiny next to the passage collections.", "Weak supervision", C.blue]
      ];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 50 + i * 295, y: 126, width: 270, height: 190, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        S("rect", { x: 50 + i * 295, y: 126, width: 270, height: 6, rx: 3, fill: cards[i][3], opacity: 0 }, g);
        TX(g, 70 + i * 295, 162, cards[i][0], { "font-size": 13, "font-weight": 800, fill: cards[i][3], opacity: 0 });
        TX(g, 70 + i * 295, 194, "", { "font-size": 13.5, fill: C.ink, opacity: 0 });
        var words = cards[i][1].split(" "), ln = "", row = 0;
        for (var w = 0; w < words.length; w++) {
          if ((ln + words[w]).length > 34) { TX(g, 70 + i * 295, 194 + row * 22, ln, { "font-size": 13.5, fill: C.sub, opacity: 0 }); ln = ""; row++; }
          ln += words[w] + " ";
        }
        if (ln) TX(g, 70 + i * 295, 194 + row * 22, ln, { "font-size": 13.5, fill: C.sub, opacity: 0 });
        TX(g, 70 + i * 295, 296, cards[i][2], { "font-size": 13, "font-weight": 700, fill: cards[i][3], opacity: 0 });
      }
      S("rect", { x: 50, y: 348, width: 860, height: 64, rx: 10, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 376, "RocketQA answers all three — four stacked stages, one rocket.", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 400, "MSMARCO MRR@10:  32.39 in-batch  →  37.02 with the full recipe (Table 3).", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 444, "Each stage keeps the same architecture: two ERNIE 2.0-base encoders — only the training data changes.", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - dual-encoder scoring and loss ============ */
  step("Two independent encoders map question and passage to vectors; the dot product is the score, trained by softmax over negatives.",
        "Equations 1–2 · Figure 1", function (g) {
      S("rect", { x: 60, y: 130, width: 220, height: 60, rx: 9, fill: "#151c24", stroke: C.blue, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 170, 156, "question  q", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 170, 178, "“How many kHz in a MHz”", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 240, width: 220, height: 60, rx: 9, fill: "#151c24", stroke: C.purple, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 170, 266, "passage  p", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 170, 288, "“1 MHz equals 1,000 kHz”", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 350, y: 138, width: 110, height: 44, rx: 8, fill: C.blue, "fill-opacity": 0.18, stroke: C.blue, opacity: 0 }, g);
      TX(g, 405, 165, "E_q  (ERNIE)", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      S("rect", { x: 350, y: 248, width: 110, height: 44, rx: 8, fill: C.purple, "fill-opacity": 0.18, stroke: C.purple, opacity: 0 }, g);
      TX(g, 405, 275, "E_p  (ERNIE)", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      S("rect", { x: 520, y: 138, width: 120, height: 44, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 580, 165, "vector  Eq(q)", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 520, y: 248, width: 120, height: 44, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 580, 275, "vector  Ep(p)", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("line", { x1: 285, y1: 160, x2: 344, y2: 160, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("line", { x1: 285, y1: 270, x2: 344, y2: 270, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("line", { x1: 465, y1: 160, x2: 514, y2: 160, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("line", { x1: 465, y1: 270, x2: 514, y2: 270, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("rect", { x: 700, y: 180, width: 200, height: 80, rx: 10, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, opacity: 0 }, g);
      TX(g, 800, 212, "sim(q, p)", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 800, 238, "=  Eq(q) · Ep(p)", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("line", { x1: 645, y1: 160, x2: 745, y2: 186, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("line", { x1: 645, y1: 270, x2: 745, y2: 252, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("rect", { x: 60, y: 336, width: 840, height: 64, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 362, "L(q, p⁺, {p⁻})  =  −log  exp(s(q, p⁺)) / [ exp(s(q, p⁺)) + Σⱼ exp(s(q, pⱼ⁻)) ]", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 386, "softmax cross-entropy (Eq. 2): one labeled positive vs m negatives per question.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 432, "Encoders never see each other's input → passage vectors are precomputed once, then retrieval is just a dot product over millions of passages.", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 480, 456, "That speed is why training must squeeze every drop out of a handful of negatives.", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - cross-batch negatives across GPUs ============ */
  step("Cross-batch negatives: a differentiable all-gather shares passage embeddings across GPUs, multiplying negatives per question by the GPU count.",
        "Figure 2 · Section 3.3", function (g) {
      S("rect", { x: 60, y: 126, width: 380, height: 200, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 250, 154, "TRADITIONAL IN-BATCH  (1 GPU)", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 84 + i * 84, y: 172, width: 72, height: 40, rx: 6, fill: C.grey, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g);
        TX(g, 120 + i * 84, 197, "q" + (i + 1) + "/p⁺", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      TX(g, 250, 246, "question q1 sees negatives =  B − 1", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 250, 272, "B = 512 on MSMARCO  →  511 negatives", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 250, 300, "gradients flow only within one batch", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 520, y: 126, width: 380, height: 200, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 710, 154, "ROCKETQA CROSS-BATCH  (A GPUs)", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      for (var j = 0; j < 3; j++) {
        S("rect", { x: 556 + j * 84, y: 172, width: 72, height: 40, rx: 6, fill: C.teal, "fill-opacity": 0.2, stroke: C.teal, opacity: 0 }, g);
        TX(g, 592 + j * 84, 197, "GPU " + (j + 1), { "font-size": 12, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      }
      TX(g, 710, 230, "· · ·", { "font-size": 16, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 808, y: 172, width: 72, height: 40, rx: 6, fill: C.teal, "fill-opacity": 0.2, stroke: C.teal, opacity: 0 }, g);
      TX(g, 844, 197, "GPU A", { "font-size": 12, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 710, 250, "all-gather passage vectors across GPUs", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 710, 272, "negatives per question = A × B − 1", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 710, 294, "A = 8, B = 512  →  4,095 per question", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 710, 314, "≈ 8× more negatives for moving vectors", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 440, y: 206, width: 80, height: 30, rx: 15, fill: C.bg, stroke: C.teal, opacity: 0 }, g);
      TX(g, 480, 226, "gather", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("line", { x1: 446, y1: 221, x2: 514, y2: 221, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "4 4", opacity: 0 }, g);
      S("rect", { x: 60, y: 356, width: 840, height: 60, rx: 10, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 382, "Runs in EVERY dual-encoder stage — and on one GPU too, via gradient accumulation.", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 404, "Ablation: 32.39 → 33.32 MRR@10 from cross-batch alone (Table 3).", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 448, "FleetX implements the differentiable all-gather in PaddlePaddle; the paper also fits one GPU by trading time for memory.", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });  /* ============ scene 4 - cross-encoder denoising gate ============ */
  step("The fix for false negatives: a cross-encoder judges every top-ranked passage; only confident extremes are kept.",
        "Section 3.3 · Figures 4–5", function (g) {
      S("rect", { x: 60, y: 126, width: 250, height: 230, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 185, 154, "TOP-RANKED, UNLABELED", { "font-size": 12, "font-weight": 800, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var ranks = [["rank 2", "actually a positive", C.red], ["rank 5", "actually a positive", C.red], ["rank 7", "genuinely irrelevant", C.teal], ["rank 12", "genuinely irrelevant", C.teal], ["rank 30", "genuinely irrelevant", C.teal]];
      for (var i = 0; i < 5; i++) {
        S("rect", { x: 78, y: 170 + i * 34, width: 214, height: 26, rx: 6, fill: ranks[i][2], "fill-opacity": 0.14, stroke: ranks[i][2], "stroke-opacity": 0.5, opacity: 0 }, g);
        TX(g, 90, 188 + i * 34, ranks[i][0] + " · " + ranks[i][1], { "font-size": 12, fill: ranks[i][2], opacity: 0 });
      }
      TX(g, 185, 344, "≈ 70% are hidden positives", { "font-size": 11.5, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 });
      S("line", { x1: 315, y1: 240, x2: 384, y2: 240, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("path", { d: "M 384 240 L 374 235 L 374 245 Z", fill: C.dim, opacity: 0 }, g);
      S("rect", { x: 390, y: 190, width: 180, height: 100, rx: 10, fill: C.blue, "fill-opacity": 0.15, stroke: C.blue, opacity: 0 }, g);
      TX(g, 480, 226, "cross-encoder M_C", { "font-size": 14.5, "font-weight": 800, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 480, 250, "reads q + p jointly", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 270, "ERNIE 2.0-large, fits M_D's top-k", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("line", { x1: 575, y1: 240, x2: 644, y2: 240, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("path", { d: "M 644 240 L 634 235 L 634 245 Z", fill: C.dim, opacity: 0 }, g);
      S("rect", { x: 650, y: 126, width: 250, height: 76, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 775, 154, "s(q, p) < 0.1  →  hard negative", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 775, 180, "kept for STEP 3 training", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 650, y: 214, width: 250, height: 76, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 775, 242, "s(q, p) > 0.9  →  pseudo positive", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 775, 268, "fed to STEP 4 augmentation", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 650, y: 302, width: 250, height: 54, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 775, 324, "middle band  →  discarded", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 775, 344, "> 90% manual accuracy on both cuts", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 60, y: 386, width: 840, height: 60, rx: 10, fill: C.red, "fill-opacity": 0.1, stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 412, "Raw hard negatives: MRR@10 26.03 — worse than no hard negatives. Denoised: 36.38.", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 434, "Denoising ratio by rank (Fig. 5): 0.75 at rank 5 → 0.04 at rank 40 — lower ranks hide more false negatives.", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - the four-stage rocket ============ */
  step("The full pipeline: four stages, each feeding the next — cross-batch, teacher, denoise, pseudo-label.",
        "Figure 3 · Section 3.4", function (g) {
      var st = [
        ["STEP 1", "dual M_D⁽⁰⁾", "train on labeled data D_L with cross-batch negatives", C.teal],
        ["STEP 2", "cross-encoder M_C", "negatives random from M_D⁽⁰⁾ top-k → teacher fits the retriever's world", C.blue],
        ["STEP 3", "dual M_D⁽¹⁾", "hard negatives = M_D⁽⁰⁾ top-k vetoed by M_C (score < 0.1)", C.purple],
        ["STEP 4", "dual M_D⁽²⁾", "pseudo-label 1.7M unlabeled questions with M_C → train on D_L + D_U", C.orange]
      ];
      for (var i = 0; i < 4; i++) {
        var x = 52 + i * 224;
        S("rect", { x: x, y: 136, width: 196, height: 150, rx: 10, fill: "#151c24", stroke: st[i][3], "stroke-opacity": 0.6, opacity: 0 }, g);
        TX(g, x + 98, 164, st[i][0], { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: st[i][3], opacity: 0 });
        TX(g, x + 98, 192, st[i][1], { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        var words = st[i][2].split(" "), ln = "", row = 0;
        for (var w = 0; w < words.length; w++) {
          if ((ln + words[w]).length > 24) { TX(g, x + 98, 220 + row * 20, ln, { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 }); ln = ""; row++; }
          ln += words[w] + " ";
        }
        if (ln) TX(g, x + 98, 220 + row * 20, ln, { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        if (i < 3) {
          S("line", { x1: x + 200, y1: 211, x2: x + 220, y2: 211, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
          S("path", { d: "M " + (x + 220) + " 211 L " + (x + 211) + " 206 L " + (x + 211) + " 216 Z", fill: C.dim, opacity: 0 }, g);
        }
      }
      S("rect", { x: 52, y: 316, width: 884, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 494, 344, "STEP 3 & 4 are knowledge distillation: M_C is the teacher, the dual-encoder the student.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("rect", { x: 52, y: 378, width: 432, height: 56, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 268, 400, "up to 8 × V100 · PaddlePaddle · batch 512 × 8", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 268, 420, "40 + 10 + 10 epochs dual · 2 epochs cross · ADAM", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 504, y: 378, width: 432, height: 56, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 720, 400, "FAISS IndexFlatIP — exact max inner-product search", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 720, 420, "pos : neg = 1 : 4 MSMARCO · 1 : 1 NQ · max len 32 / 128", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 480, 466, "Unlabeled questions: Yahoo! Answers + ORCAS + MRQA (MSMARCO) · MRQA only (NQ) — 1.7M in total.", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline: the ablation ============ */
  step("Each stage pays off — but only in order: denoising is the biggest single lever, from 26.0 to 36.4 MRR@10.",
        "Table 3 · MSMARCO dev MRR@10", function (g) {
      var vals = [32.39, 33.32, 26.03, 36.38, 37.02];
      var names = ["in-batch", "+ cross-batch", "+ raw hard negs", "+ denoised", "+ augmented"];
      var cols = [C.grey, C.blue, C.red, C.purple, C.teal];
      var base = 430, x;
      for (var i = 0; i < 5; i++) {
        x = 96 + i * 160;
        var h = vals[i] * 6.8;
        S("rect", { x: x, y: base - h, width: 92, height: h, rx: 4, fill: cols[i], "fill-opacity": i === 2 ? 0.85 : 0.7, opacity: 0 }, g);
        TX(g, x + 46, base - h - 10, vals[i].toFixed(2), { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: cols[i], opacity: 0 });
        TX(g, x + 46, base + 24, names[i], { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("line", { x1: 70, y1: 430, x2: 890, y2: 430, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 462, 156, "raw hard negatives sink the model", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 462, 174, "below the plain in-batch baseline", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 700, 126, "32.39  →  37.02 MRR@10", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 700, 146, "over the four stages (Table 3)", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 478, "same pattern on NQ R@5: 68.5 → 74.0 (Table 7)", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "RocketQA: An Optimized Training Approach to Dense Passage Retrieval for Open-Domain Question Answering", { "font-size": 14.5, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yingqi Qu, Yuchen Ding, Jing Liu, et al. · Baidu / Renmin University of China · NAACL 2021", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();