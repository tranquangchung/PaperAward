/* assets/anim/drqa-acl2017.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/glove-emnlp2014.js.
 * Usage: <script src="assets/anim/drqa-acl2017.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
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
  function wordBox(g, x, y, w, text, style) {
    var h = 42, st = style || {};
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: st.fill || "#151c24",
      stroke: st.hl ? C.teal : C.line, "stroke-width": st.hl ? 2.5 : 1.5 }, g);
    TX(g, x + w / 2, y + 27, text, { "text-anchor": "middle",
      fill: st.dim ? C.dim : C.ink, "font-size": st.fs || 17, "font-weight": 700 });
  }
  function chip(g, x, y, w, text, col) {
    var c = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: 30, rx: 15, fill: "none",
      stroke: col, "stroke-width": 1.5 }, c);
    TX(c, x + w / 2, y + 20, text, { "text-anchor": "middle", fill: col, "font-size": 14, "font-weight": 700 });
    return c;
  }
  function fade(nodes, on) {
    for (var i = 0; i < nodes.length; i++) nodes[i].setAttribute("opacity", on ? 1 : 0);
  }
  function grp(g) { return S("g", {}, g); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* =====================================================================
   * Scene 1 — pipeline overview
   * =================================================================== */
  step("DrQA answers open-domain questions in two stages: a TF–IDF retriever picks the top 5 Wikipedia " +
    "articles for the question, then a neural reader filters paragraphs and extracts the answer as a " +
    "span of text. No supervised passages are used at training time.",
    "Pipeline: question → TF–IDF retrieval (5 articles) → paragraph filter → span reader → answer.",
    function (g) {
      var gQ = grp(g);
      wordBox(gQ, 44, 180, 240, "Where was Abe Lincoln born?", { hl: 1, fs: 14 });
      TX(gQ, 164, 250, "the question", { "text-anchor": "middle", "font-size": 13, fill: C.dim });

      var gR = grp(g);
      S("rect", { x: 348, y: 160, width: 190, height: 84, rx: 10, fill: "#151c24", stroke: C.blue, "stroke-width": 2 }, gR);
      TX(gR, 443, 194, "TF–IDF retriever", { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(gR, 443, 222, "5.08M Wikipedia articles", { "text-anchor": "middle", "font-size": 13, fill: C.sub });

      var gD = grp(g);
      TX(gD, 600, 112, "top 5 articles", { "font-size": 14, "font-weight": 700, fill: C.teal });
      for (var i = 0; i < 5; i++) {
        wordBox(gD, 600, 126 + i * 40, 150, "article " + (i + 1), { hl: i === 0, fs: 14, dim: i > 2 });
      }

      var gA = grp(g);
      arrow(gA, 288, 201, 342, 201, C.teal);
      arrow(gA, 542, 201, 594, 168, C.teal);
      arrow(gA, 754, 201, 806, 201, C.teal);

      var gN = grp(g);
      S("rect", { x: 806, y: 160, width: 114, height: 84, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-width": 2 }, gN);
      TX(gN, 863, 194, "Reader", { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(gN, 863, 222, "BiLSTM + span", { "text-anchor": "middle", "font-size": 12, fill: C.sub });

      var gAns = grp(g);
      arrow(gAns, 863, 248, 863, 306, C.orange);
      S("rect", { x: 748, y: 306, width: 230, height: 46, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-width": 2.5 }, gAns);
      TX(gAns, 863, 335, "answer: text span", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.teal });
      TX(gAns, 863, 378, "extracted, not generated", { "text-anchor": "middle", "font-size": 13, fill: C.dim });

      var gNote = grp(g);
      TX(gNote, 60, 340, "Open-domain QA: the knowledge lives in Wikipedia,", { "font-size": 15, fill: C.sub });
      TX(gNote, 60, 366, "not in model parameters. Training uses only", { "font-size": 15, fill: C.sub });
      TX(gNote, 60, 392, "(question, answer-span) pairs — no passages.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          fade([gQ], t > 0.02); fade([gR, gA], t > 0.22);
          fade([gD], t > 0.42); fade([gN], t > 0.6); fade([gAns], t > 0.78);
        }
      };
    });

  /* =====================================================================
   * Scene 2 — the retriever
   * =================================================================== */
  step("Retrieval is classic information retrieval, not a neural net: the question's tokens and bigrams " +
    "are hashed with murmur3 into 2^24 buckets, and each article scores the sum of IDF weights of the " +
    "matched buckets. Document retrieval accuracy on SQuAD gold pages rises steeply with k.",
    "Retriever = TF–IDF + hashed bigrams; SQuAD doc accuracy: top-1 62.7 → top-2 76.1 → top-5 77.8.",
    function (g) {
      var gQ = grp(g);
      var terms = ["Abe", "Lincoln", "born"];
      for (var i = 0; i < 3; i++) chip(gQ, 60 + i * 110, 140, 96, terms[i], C.blue);
      TX(gQ, 60, 208, "+ bigrams:  Abe_Lincoln, Lincoln_born", { "font-size": 14, fill: C.dim });

      var gH = grp(g);
      arrow(gH, 330, 155, 390, 155, C.teal);
      S("rect", { x: 392, y: 116, width: 210, height: 96, rx: 10, fill: "#151c24", stroke: C.line, "stroke-width": 1.5 }, gH);
      TX(gH, 497, 150, "hash (murmur3)", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(gH, 497, 178, "2^24 buckets, IDF-weighted", { "text-anchor": "middle", "font-size": 13, fill: C.sub });

      var gS = grp(g);
      arrow(gS, 606, 155, 660, 155, C.teal);
      TX(gS, 660, 128, "article scores", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var bars = [0.95, 0.82, 0.6, 0.45, 0.3, 0.12];
      for (var j = 0; j < 6; j++) {
        var y = 142 + j * 26, hot = j < 5;
        TX(gS, 660, y + 14, j < 5 ? "doc " + (j + 1) : "…", { "font-size": 13, fill: hot ? C.sub : C.dim });
        S("rect", { x: 720, y: y, width: Math.round(bars[j] * 170), height: 16, rx: 4,
          fill: hot ? C.teal : C.gray, opacity: hot ? 0.9 : 0.5 }, gS);
      }
      TX(gS, 660, 312, "keep the top 5", { "font-size": 14, "font-weight": 800, fill: C.teal });

      var gN = grp(g);
      TX(gN, 60, 370, "Document retrieval accuracy on SQuAD (Table 3):", { "font-size": 15, fill: C.sub });
      TX(gN, 60, 398, "top-1  62.7      top-2  76.1      top-5  77.8", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(gN, 60, 432, "Fast, indexable, and surprisingly strong — a neural ranker adds little here.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          fade([gQ], t > 0.02); fade([gH], t > 0.3); fade([gS], t > 0.55); fade([gN], t > 0.78);
        }
      };
    });

  /* =====================================================================
   * Scene 3 — paragraph filter
   * =================================================================== */
  step("Each article has many paragraphs; the reader cannot afford all of them. Keep paragraphs of " +
    "25–1500 characters that mention a question word or a named entity, score each by question-word " +
    "overlap within a 20-token window, and pass only the top 5 to the network.",
    "Filter: length 25–1500 chars + question/NER match + 20-token overlap score → top 5 paragraphs.",
    function (g) {
      var gArt = grp(g);
      S("rect", { x: 56, y: 150, width: 150, height: 220, rx: 10, fill: "#151c24", stroke: C.line, "stroke-width": 1.5 }, gArt);
      TX(gArt, 131, 186, "1 article", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.ink });
      for (var i = 0; i < 8; i++) {
        S("rect", { x: 72, y: 202 + i * 20, width: 118, height: 8, rx: 3, fill: C.gray, opacity: 0.6 }, gArt);
      }
      TX(gArt, 131, 396, "many paragraphs…", { "text-anchor": "middle", "font-size": 12, fill: C.dim });

      var gF = grp(g);
      arrow(gF, 212, 250, 262, 250, C.teal);

      var gP = grp(g);
      var kept = [1, 2, 4, 5, 7], drop = [0, 3, 6];
      for (var k = 0; k < 8; k++) {
        var y = 128 + k * 40, ok = kept.indexOf(k) >= 0;
        S("rect", { x: 264, y: y, width: 330, height: 32, rx: 7,
          fill: "#151c24", stroke: ok ? C.teal : C.line, "stroke-width": ok ? 2 : 1.5,
          opacity: ok ? 1 : 0.45 }, gP);
        for (var l = 0; l < 5; l++) {
          S("rect", { x: 276 + l * 62, y: y + 12, width: 50, height: 8, rx: 3,
            fill: ok ? C.sub : C.gray, opacity: 0.55 }, gP);
        }
        if (!ok) {
          S("line", { x1: 270, y1: y + 4, x2: 588, y2: y + 28, stroke: C.red, "stroke-width": 2.5 }, gP);
        }
      }

      var gRules = grp(g);
      var rules = ["length 25–1500 chars", "mentions a question word", "or a named entity (NER)"];
      for (var r = 0; r < 3; r++) {
        S("rect", { x: 640, y: 130 + r * 56, width: 268, height: 44, rx: 9, fill: "#151c24", stroke: C.blue, "stroke-width": 1.5 }, gRules);
        TX(gRules, 774, 158 + r * 56, rules[r], { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.sub });
      }
      var gOv = grp(g);
      TX(gOv, 640, 330, "overlap score: question words within a", { "font-size": 13, fill: C.sub });
      TX(gOv, 640, 350, "20-token window → keep top 5 paragraphs", { "font-size": 13, fill: C.sub });

      var gN = grp(g);
      TX(gN, 60, 450, "Cheap filtering matters: the reader only ever sees ≤ 5 paragraphs per question.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          fade([gArt], t > 0.02); fade([gF], t > 0.18); fade([gP], t > 0.3);
          fade([gRules], t > 0.52); fade([gOv], t > 0.7); fade([gN], t > 0.85);
        }
      };
    });
  /* =====================================================================
   * Scene 4 — reader features
   * =================================================================== */
  step("Every candidate token gets four feature groups: a 300-d GloVe embedding fine-tuned on the " +
    "question words, an exact-match flag for question tokens, POS/NER tags from CoreNLP, and an " +
    "alignment attention over the question — letting a passage word see which question word it answers.",
    "Four feature groups per token: embedding, exact-match, POS/NER tags, aligned question attention.",
    function (g) {
      var gQ = grp(g);
      TX(gQ, 60, 140, "question:", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var qwords = [["Where", C.gray], ["was", C.gray], ["Lincoln", C.teal], ["born", C.blue]];
      var qx = 140;
      for (var i = 0; i < qwords.length; i++) {
        var w = qwords[i][0].length * 9 + 20;
        chip(gQ, qx, 122, w, qwords[i][0], qwords[i][1]);
        qx += w + 12;
      }

      var toks = ["Abe", "Lincoln", "was", "born", "in", "Hodgenville"];
      var gT = grp(g);
      TX(gT, 60, 208, "passage:", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var tx = 140;
      var tpos = [];
      for (var k = 0; k < toks.length; k++) {
        var tw = toks[k].length * 9.5 + 22;
        wordBox(gT, tx, 190, tw, toks[k], { hl: toks[k] === "Hodgenville", fs: 14 });
        tpos.push([tx, tw]);
        tx += tw + 10;
      }

      var gA = grp(g);
      var lx = tpos[1][0] + tpos[1][1] / 2, lqx = 140 + (5 * 9 + 20) + 12 + (3 * 9 + 20) + 12 + (3 * 9 + 20) / 2;
      arrow(gA, lx, 188, lqx, 156, C.teal, "4 3");
      TX(gA, (lx + lqx) / 2 - 40, 178, "aligned", { "font-size": 13, "font-weight": 800, fill: C.teal });

      var gF = grp(g);
      var feats = [
        ["token embedding", "GloVe 300-d (question words fine-tuned)", C.blue],
        ["exact match", "is this token also in the question?", C.teal],
        ["POS + NER", "CoreNLP tags per token", C.orange],
        ["aligned attention", "max over question words per feature", C.red]
      ];
      for (var f = 0; f < 4; f++) {
        var y = 286 + f * 42;
        S("rect", { x: 60, y: y - 20, width: 14, height: 14, rx: 4, fill: feats[f][2] }, gF);
        TX(gF, 86, y - 7, feats[f][0], { "font-size": 15, "font-weight": 800, fill: C.ink });
        TX(gF, 330, y - 7, feats[f][1], { "font-size": 14, fill: C.sub });
      }
      var gN = grp(g);
      TX(gN, 640, 200, "each feature group gets its own", { "font-size": 13, fill: C.dim });
      TX(gN, 640, 220, "embedding + BiLSTM layer,", { "font-size": 13, fill: C.dim });
      TX(gN, 640, 240, "then all are concatenated", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          fade([gQ], t > 0.02); fade([gT], t > 0.2); fade([gA], t > 0.42);
          fade([gF], t > 0.58); fade([gN], t > 0.8);
        }
      };
    });

  /* =====================================================================
   * Scene 5 — span scoring
   * =================================================================== */
  step("A 3-layer bidirectional LSTM encodes each paragraph. Bilinear span scores s(i,j) compare the " +
    "start and end hidden states, and a softmax runs jointly over all positions of all 5 paragraphs — " +
    "the highest-scoring (i, j) pair is the answer span.",
    "Span reader: BiLSTM states → bilinear score → joint softmax over all paragraphs picks the answer.",
    function (g) {
      var gL = grp(g);
      S("rect", { x: 60, y: 130, width: 420, height: 40, rx: 9, fill: "#151c24", stroke: C.orange, "stroke-width": 2 }, gL);
      TX(gL, 270, 156, "3-layer BiLSTM, hidden 128", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.ink });

      var gH = grp(g);
      var n = 8;
      for (var i = 0; i < n; i++) {
        dot(gH, 84 + i * 52, 206, 7, C.blue);
        dot(gH, 84 + i * 52, 226, 7, C.teal);
      }
      TX(gH, 470, 220, "h(i), v(j)", { "font-size": 13, fill: C.dim });

      var gM = grp(g);
      arrow(gM, 270, 240, 270, 268, C.teal);
      S("rect", { x: 120, y: 270, width: 300, height: 34, rx: 9, fill: "#151c24", stroke: C.line, "stroke-width": 1.5 }, gM);
      TX(gM, 270, 293, "s(i,j) = u(i)ᵀ · F · v(j)", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });

      var gS = grp(g);
      var gx = 560, gy = 130, cell = 30;
      for (var r = 0; r < 6; r++) for (var c = 0; c < 6; c++) {
        var hot = (r === 4 && c === 5);
        S("rect", { x: gx + c * (cell + 3), y: gy + r * (cell + 3), width: cell, height: cell, rx: 5,
          fill: hot ? C.teal : "#151c24", stroke: hot ? C.teal : C.line, "stroke-width": 1.5,
          opacity: hot ? 0.95 : 0.8 }, gS);
      }
      TX(gS, gx, gy - 12, "span score matrix (all 5 paragraphs)", { "font-size": 13, fill: C.dim });
      TX(gS, gx, gy + 6 * (cell + 3) + 16, "best (i, j) → answer", { "font-size": 13, "font-weight": 800, fill: C.teal });

      var gAns = grp(g);
      wordBox(gAns, 60, 340, 300, "Hodgenville", { hl: 1, fs: 17 });
      TX(gAns, 380, 367, "← joint-softmax argmax", { "font-size": 14, fill: C.sub });

      var gN = grp(g);
      TX(gN, 60, 430, "Joint softmax across paragraphs means the model can also learn to say", { "font-size": 14, fill: C.dim });
      TX(gN, 60, 454, "“no answer here” when nothing scores well.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          fade([gL], t > 0.02); fade([gH], t > 0.22); fade([gM], t > 0.42);
          fade([gS], t > 0.58); fade([gAns], t > 0.76); fade([gN], t > 0.9);
        }
      };
    });

  /* =====================================================================
   * Scene 6 — headline results
   * =================================================================== */
  step("Headline results on SQuAD (test): DrQA reaches 70.0 EM / 79.0 F1, ahead of the strong BiDAF " +
    "baseline (68.0 / 77.3) — while R-net (71.3 / 79.7) still reads gold Wikipedia pages. Ablations: " +
    "dropping the aligned and exact-match features collapses dev F1 from 78.8 to 59.4.",
    "SQuAD test: DrQA 70.0 EM / 79.0 F1 — beats BiDAF (68.0 / 77.3) in open-domain QA.",
    function (g) {
      var gT = grp(g);
      var data = [
        ["BiDAF", "68.0", "77.3", 0, 0],
        ["R-net (gold pages)", "71.3", "79.7", 0, 1],
        ["DrQA (this paper)", "70.0", "79.0", 1, 0]
      ];
      TX(gT, 70, 146, "SQuAD test set", { "font-size": 18, "font-weight": 800, fill: C.ink });
      TX(gT, 70, 180, "System", { "font-size": 14, "font-weight": 700, fill: C.dim });
      TX(gT, 350, 180, "EM", { "font-size": 14, "font-weight": 700, fill: C.dim });
      TX(gT, 430, 180, "F1", { "font-size": 14, "font-weight": 700, fill: C.dim });
      S("line", { x1: 70, y1: 189, x2: 490, y2: 189, stroke: C.line, "stroke-width": 1 }, gT);
      for (var i = 0; i < data.length; i++) {
        var y = 218 + i * 36, d = data[i];
        TX(gT, 70, y, d[0], { "font-size": 16, "font-weight": d[3] ? 800 : 400, fill: d[3] ? C.teal : (d[4] ? C.sub : C.sub) });
        TX(gT, 350, y, d[1], { "font-size": 16, "font-weight": d[3] ? 800 : 400, fill: d[3] ? C.teal : (d[4] ? C.sub : C.ink) });
        TX(gT, 430, y, d[2], { "font-size": 16, "font-weight": d[3] ? 800 : 400, fill: d[3] ? C.teal : (d[4] ? C.sub : C.ink) });
      }
      TX(gT, 70, 340, "R-net sees gold pages; DrQA retrieves its own.", { "font-size": 13, fill: C.dim });

      var gA = grp(g);
      TX(gA, 560, 146, "Ablation — dev F1 (Table 5)", { "font-size": 18, "font-weight": 800, fill: C.ink });
      var abl = [["full model", "78.8", 0], ["− aligned", "77.3", 0], ["− exact match", "77.3", 0], ["− both", "59.4", 1]];
      for (var j = 0; j < abl.length; j++) {
        var ay = 182 + j * 34;
        TX(gA, 560, ay, abl[j][0], { "font-size": 15, "font-weight": abl[j][2] ? 800 : 400, fill: abl[j][2] ? C.red : C.sub });
        TX(gA, 790, ay, abl[j][1], { "font-size": 15, "font-weight": abl[j][2] ? 800 : 400, fill: abl[j][2] ? C.red : C.ink });
      }

      var gN = grp(g);
      TX(gN, 70, 400, "Question-answering also transfers: multitask training lifts SQuAD-all EM from 27.1 to 29.8.", { "font-size": 15, fill: C.sub });
      TX(gN, 70, 428, "Retrieval + reading = the template behind modern RAG systems.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          fade([gT], t > 0.05); fade([gA], t > 0.35); fade([gN], t > 0.65);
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
    TX(svg, 40, 54, "DRQA: READ WIKIPEDIA TO ANSWER QUESTIONS", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "TF–IDF retrieval picks 5 articles; a BiLSTM reader scores answer spans — open-domain QA", { "font-size": 17, fill: C.sub });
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
