/* GPTScore (NAACL 2023) - 6-scene explainer animation. */
(function () {
  'use strict';
  var STEPS = [];
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#8b98a5"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var el = S('text', a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function A(el, a, b) { el._fa = a; el._fb = b; return el; }
  function fadeAll(list, t) {
    for (var i = 0; i < list.length; i++) {
      var o = ease(seg(t, list[i]._fa, list[i]._fb));
      list[i].setAttribute('opacity', o);
    }
  }
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function chrome(g, title, subtitle) {
    TX(g, 40, 54, title, { fill: C.ink, 'font-size': 28, 'font-weight': 800 });
    TX(g, 40, 84, subtitle, { fill: C.sub, 'font-size': 17 });
    S('line', { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, 'stroke-width': 1 }, g);
  }
  function bar(g, x, y, h, color) {
    return S('rect', { x: x, y: y, width: 0, height: h, rx: 4, fill: color }, g);
  }
  function updRows(list, t) {
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      it.r.setAttribute('width', ease(seg(t, it.a, it.b)) * it.w);
    }
  }

  /* ---------- Scene 0: the problem - one fixed axis ---------- */
  step(
    "Trained metrics measure one fixed axis: ROUGE counts overlap, BERTScore counts embeddings. Their coherence scores on SummEval: 14.1 to 42.5 Spearman - and you cannot retarget them without retraining.",
    "SummEval COH Spearman: ROUGE-1 14.1, MoverScore 11.5, BERTScore 25.9, BARTScore+CNN 42.5.",
    function (g) {
      chrome(g, "Every Metric Is Trained for One Question", "The old way: fit a scorer, freeze its meaning forever");
      var fades = [];
      TX(g, 40, 122, "Trained metrics = one fixed aspect each", { fill: C.sub, 'font-size': 15 });
      var mets = [
        ["ROUGE-1", "n-gram overlap", 14.1, C.gray],
        ["MoverScore", "embedding transport", 11.5, C.gray],
        ["BERTScore", "contextual similarity", 25.9, C.blue],
        ["BARTScore+CNN", "generation log-probs", 42.5, C.teal]
      ];
      var rows = [];
      for (var i = 0; i < mets.length; i++) {
        var y = 140 + i * 52;
        TX(g, 40, y + 16, mets[i][0], { fill: C.ink, 'font-size': 15 });
        TX(g, 40, y + 36, mets[i][1], { fill: C.dim, 'font-size': 12 });
        rows.push({ r: bar(g, 240, y, 24, mets[i][3]), w: mets[i][2] * 6.0, el: null, a: 0.1 + i * 0.08, b: 0.4 + i * 0.08 });
        var v = TX(g, 240 + mets[i][2] * 6.0 + 10, y + 17, String(mets[i][2]), { fill: C.sub, 'font-size': 14 });
        A(v, 0.4 + i * 0.08, 0.5 + i * 0.08); fades.push(v);
      }
      var want = TX(g, 40, 380, "But evaluation is many questions:", { fill: C.sub, 'font-size': 15 });
      A(want, 0.45, 0.6); fades.push(want);
      var chips = ["coherent?", "faithful to source?", "fluent?", "interesting?"];
      for (var j = 0; j < chips.length; j++) {
        var cx = 40 + j * 130;
        var r = S('rect', { x: cx, y: 396, width: 118, height: 30, rx: 6, fill: '#1b2530', stroke: C.line }, g);
        A(r, 0.5 + j * 0.03, 0.6 + j * 0.03); fades.push(r);
        var t2 = TX(g, cx + 59, 416, chips[j], { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13 });
        A(t2, 0.5 + j * 0.03, 0.6 + j * 0.03); fades.push(t2);
      }
      var prob = TX(g, 40, 462, "Each new question means collecting data and retraining a metric.", { fill: C.orange, 'font-size': 15 });
      A(prob, 0.7, 0.85); fades.push(prob);

      TX(g, 620, 122, "This paper: ask the LM instead", { fill: C.sub, 'font-size': 15 });
      var q = S('rect', { x: 620, y: 140, width: 300, height: 120, rx: 10, fill: '#101a24', stroke: C.teal, 'stroke-width': 1.5 }, g);
      A(q, 0.55, 0.7); fades.push(q);
      var q1 = TX(g, 640, 170, "Question:", { fill: C.teal, 'font-size': 15, 'font-weight': 700 });
      var q2 = TX(g, 640, 196, "Are the responses coherent?", { fill: C.ink, 'font-size': 15 });
      var q3 = TX(g, 640, 226, "(a) Yes.   (b) No.", { fill: C.sub, 'font-size': 14 });
      A(q1, 0.6, 0.72); A(q2, 0.65, 0.77); A(q3, 0.7, 0.82); fades.push(q1, q2, q3);
      var idea = TX(g, 620, 300, "The aspect definition is just text.", { fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      var idea2 = TX(g, 620, 326, "Change the question, change the metric.", { fill: C.teal, 'font-size': 15 });
      A(idea, 0.75, 0.88); A(idea2, 0.8, 0.92); fades.push(idea, idea2);

      return {
        update: function (t) {
          fadeAll(fades, t);
          updRows(rows, t);
        }
      };
    });

  /* ---------- Scene 1: core idea - conditional probability ---------- */
  step(
    "GPTScore turns the aspect into a prompt, runs one frozen forward pass, and reads the probability the model gives the expected answer: 0.8 of the mass on 'Yes' means the model judges this summary coherent.",
    "Score = the LM's conditional log-prob of the text given task + aspect + context. No training.",
    function (g) {
      chrome(g, "Score = What the Model Believes", "One frozen LM, one forward pass, one probability");
      var fades = [], rows = [];
      /* left: prompt assembly */
      TX(g, 40, 122, "1. Compose prompt T(d, a, S)", { fill: C.sub, 'font-size': 15 });
      var parts = [
        ["Task d", "'Summarize the article'", C.blue],
        ["Aspect a", "'...should be logically related' (COH)", C.orange],
        ["Context S", "the source article (optional)", C.gray],
        ["Text h", "the summary to score", C.ink]
      ];
      for (var i = 0; i < parts.length; i++) {
        var y = 140 + i * 44;
        var r = S('rect', { x: 40, y: y, width: 400, height: 34, rx: 6, fill: '#1b2530', stroke: C.line }, g);
        A(r, 0.05 + i * 0.05, 0.15 + i * 0.05); fades.push(r);
        var l = TX(g, 52, y + 22, parts[i][0], { fill: parts[i][2], 'font-size': 13, 'font-weight': 700 });
        var dsc = TX(g, 134, y + 22, parts[i][1], { fill: C.sub, 'font-size': 13 });
        A(l, 0.05 + i * 0.05, 0.15 + i * 0.05); A(dsc, 0.1 + i * 0.05, 0.2 + i * 0.05);
        fades.push(l, dsc);
      }
      var tmpl = TX(g, 40, 336, "-> one prompt: \"Are the responses coherent?", { fill: C.teal, 'font-size': 14 });
      var tmpl2 = TX(g, 40, 358, "(a) Yes. (b) No. Summary: ... Answer:\"  [MQM style]", { fill: C.teal, 'font-size': 14 });
      A(tmpl, 0.3, 0.42); A(tmpl2, 0.33, 0.45); fades.push(tmpl, tmpl2);
      var eq = TX(g, 40, 404, "GPTScore = Sum_t  w_t * log p(h_t | h_<t, T, theta)", { fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      var eqn = TX(g, 40, 430, "w_t = 1 by default: a plain average of token log-probs.", { fill: C.dim, 'font-size': 13 });
      A(eq, 0.45, 0.6); A(eqn, 0.5, 0.65); fades.push(eq, eqn);

      /* right: forward pass + probability */
      TX(g, 520, 122, "2. Frozen LM answers", { fill: C.sub, 'font-size': 15 });
      var lm = S('rect', { x: 520, y: 140, width: 200, height: 60, rx: 10, fill: '#101a24', stroke: C.blue, 'stroke-width': 1.5 }, g);
      A(lm, 0.35, 0.47); fades.push(lm);
      var lmt = TX(g, 620, 168, "Frozen LM", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      var lmt2 = TX(g, 620, 188, "80M - 175B params", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12 });
      A(lmt, 0.4, 0.52); A(lmt2, 0.42, 0.54); fades.push(lmt, lmt2);
      S('line', { x1: 620, y1: 200, x2: 620, y2: 236, stroke: C.line, 'stroke-width': 2 }, g);
      var arw = S('polygon', { points: "614,232 626,232 620,244", fill: C.line }, g);
      A(arw, 0.45, 0.55); fades.push(arw);
      TX(g, 520, 268, "3. Probability of 'Yes'", { fill: C.sub, 'font-size': 15 });
      rows.push({ r: bar(g, 520, 286, 26, C.teal), w: 0.8 * 340, el: null, a: 0.5, b: 0.8 });
      var vYes = TX(g, 520 + 0.8 * 340 + 10, 304, "Yes  0.80", { fill: C.teal, 'font-size': 15, 'font-weight': 700 });
      rows.push({ r: bar(g, 520, 322, 26, C.gray), w: 0.2 * 340, el: null, a: 0.55, b: 0.85 });
      var vNo = TX(g, 520 + 0.2 * 340 + 10, 340, "No  0.20", { fill: C.sub, 'font-size': 14 });
      var score = TX(g, 520, 396, "GPTScore = log 0.80", { fill: C.ink, 'font-size': 18, 'font-weight': 800 });
      var note = TX(g, 520, 424, "Higher probability of the expected answer =", { fill: C.dim, 'font-size': 13 });
      var note2 = TX(g, 520, 444, "model judges the text as coherent.", { fill: C.dim, 'font-size': 13 });
      A(score, 0.8, 0.9); A(note, 0.85, 0.95); A(note2, 0.87, 0.97); fades.push(score, note, note2);
      A(vYes, 0.75, 0.88); A(vNo, 0.8, 0.9); fades.push(vYes, vNo);

      return {
        update: function (t) {
          fadeAll(fades, t);
          updRows(rows, t);
        }
      };
    });

  /* ---------- Scene 2: mechanism - token log-probs summed ---------- */
  step(
    "Under the hood the score is a weighted sum of token log-probabilities: the prompt conditions every prediction, each token of h contributes log p(h_t | earlier tokens), and the weighted sum is GPTScore.",
    "h = [The, cat, sat, on, the, mat] -> score = sum_t w_t * log p(h_t | h_<t, T(d, a, S), theta)",
    function (g) {
      chrome(g, "Where the Number Comes From", "Every token of the text gets a conditioned log-probability");
      var fades = [], rows = [];
      var prompt = S('rect', { x: 40, y: 130, width: 880, height: 44, rx: 8, fill: '#101a24', stroke: C.blue, 'stroke-width': 1.2 }, g);
      A(prompt, 0.05, 0.18); fades.push(prompt);
      var pt = TX(g, 60, 158, "T(d, a, S):  \"Are the responses coherent? (a) Yes. (b) No. Summary:\"", { fill: C.blue, 'font-size': 15 });
      A(pt, 0.08, 0.2); fades.push(pt);
      TX(g, 40, 214, "Text h - one forward pass, log-prob per token:", { fill: C.sub, 'font-size': 15 });
      var toks = [["The", -0.9], ["cat", -0.4], ["sat", -1.6], ["on", -0.3], ["the", -0.7], ["mat", -0.5]];
      for (var i = 0; i < toks.length; i++) {
        var x = 40 + i * 148;
        var r = S('rect', { x: x, y: 232, width: 130, height: 36, rx: 6, fill: '#1b2530', stroke: C.line }, g);
        A(r, 0.15 + i * 0.04, 0.25 + i * 0.04); fades.push(r);
        var tk = TX(g, x + 65, 256, toks[i][0], { 'text-anchor': 'middle', fill: C.ink, 'font-size': 16, 'font-weight': 700 });
        A(tk, 0.15 + i * 0.04, 0.25 + i * 0.04); fades.push(tk);
        rows.push({ r: bar(g, x, 274, 16, C.teal), w: Math.abs(toks[i][1]) * 55, el: null, a: 0.25 + i * 0.04, b: 0.4 + i * 0.04 });
        var lp = TX(g, x + 65, 312, toks[i][1].toFixed(1), { 'text-anchor': 'middle', fill: C.teal, 'font-size': 13 });
        A(lp, 0.3 + i * 0.04, 0.42 + i * 0.04); fades.push(lp);
      }
      var lpn = TX(g, 40, 338, "(illustrative log-probs; bars = -log p, longer = less likely)", { fill: C.dim, 'font-size': 12 });
      A(lpn, 0.5, 0.62); fades.push(lpn);
      var sum = S('rect', { x: 40, y: 362, width: 580, height: 54, rx: 8, fill: '#12241e', stroke: C.teal, 'stroke-width': 1.5 }, g);
      A(sum, 0.55, 0.68); fades.push(sum);
      var smt = TX(g, 60, 396, "GPTScore = sum_t w_t * log p(h_t | h_<t, T(d, a, S), theta)", { fill: C.teal, 'font-size': 16, 'font-weight': 700 });
      A(smt, 0.6, 0.72); fades.push(smt);
      var w1 = TX(g, 660, 382, "w_t: token weights -", { fill: C.sub, 'font-size': 14 });
      var w2 = TX(g, 660, 404, "equal by default", { fill: C.sub, 'font-size': 14 });
      A(w1, 0.65, 0.78); A(w2, 0.68, 0.8); fades.push(w1, w2);
      var fin = TX(g, 40, 462, "theta is frozen: the same weights score fluency, faithfulness, anything - only T changes.", { fill: C.orange, 'font-size': 15 });
      A(fin, 0.85, 1); fades.push(fin);

      return {
        update: function (t) {
          fadeAll(fades, t);
          updRows(rows, t);
        }
      };
    });

  /* ---------- Scene 3: recipes VAL / IST / IDM ---------- */
  step(
    "Same weights, three demonstration recipes: validation examples (VAL), instruction-tuning data (IST), or mined demonstrations (IDM). Each step up adds agreement - fluency jumps 10.2 to 11.1 to 16.0 Spearman.",
    "MQM-2020 Avg Spearman, averaged over GPT3 / GPT2-M / OPT / FLAN-T5 families.",
    function (g) {
      chrome(g, "Three Recipes for the Prompt", "Demonstrations fix the format - IDM >= IST > VAL, weights untouched");
      var fades = [];
      var bars = [];
      var groups = [
        ["ACC", [27.4, 27.8, 29.7]],
        ["FLU", [10.2, 11.1, 16.0]],
        ["MQM", [31.0, 32.1, 33.3]]
      ];
      var names = ["VAL", "IST", "IDM"];
      var cols = [C.gray, C.blue, C.teal];
      var scale = 8.0;
      for (var gi = 0; gi < groups.length; gi++) {
        var base = 70 + gi * 220;
        TX(g, base + 74, 132, groups[gi][0], { 'text-anchor': 'middle', fill: C.ink, 'font-size': 17, 'font-weight': 800 });
        for (var k = 0; k < 3; k++) {
          var v = groups[gi][1][k];
          var bx = base + k * 64;
          var rect = S('rect', { x: bx, y: 430, width: 44, height: 0, rx: 4, fill: cols[k] }, g);
          bars.push({ r: rect, h: v * scale, a: 0.12 + gi * 0.1 + k * 0.03, b: 0.3 + gi * 0.1 + k * 0.03, baseY: 430 });
          var vt = TX(g, bx + 22, 430 - v * scale - 8, v.toFixed(1), { 'text-anchor': 'middle', fill: cols[k], 'font-size': 13, 'font-weight': 700 });
          var lt = TX(g, bx + 22, 452, names[k], { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12 });
          A(vt, 0.25 + gi * 0.1 + k * 0.03, 0.4 + gi * 0.1 + k * 0.03);
          A(lt, 0.1 + gi * 0.1, 0.25 + gi * 0.1);
          fades.push(vt, lt);
        }
      }
      var tip = TX(g, 700, 176, "Why it helps:", { fill: C.sub, 'font-size': 14, 'font-weight': 700 });
      var tip1 = TX(g, 700, 202, "Examples fix the answer", { fill: C.ink, 'font-size': 13 });
      var tip2 = TX(g, 700, 222, "format, so the answer", { fill: C.ink, 'font-size': 13 });
      var tip3 = TX(g, 700, 242, "token is unambiguous.", { fill: C.ink, 'font-size': 13 });
      var tip5 = TX(g, 700, 290, "K ~ 4 saturates;", { fill: C.orange, 'font-size': 14, 'font-weight': 700 });
      var tip6 = TX(g, 700, 312, "K = 1 can hurt", { fill: C.orange, 'font-size': 13 });
      var tip7 = TX(g, 700, 332, "small models.", { fill: C.orange, 'font-size': 13 });
      A(tip, 0.05, 0.15); A(tip1, 0.1, 0.2); A(tip2, 0.13, 0.23); A(tip3, 0.16, 0.26);
      A(tip5, 0.6, 0.72); A(tip6, 0.63, 0.75); A(tip7, 0.66, 0.78); fades.push(tip, tip1, tip2, tip3, tip5, tip6, tip7);

      return {
        update: function (t) {
          fadeAll(fades, t);
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var e = ease(seg(t, b.a, b.b));
            b.r.setAttribute('height', e * b.h);
            b.r.setAttribute('y', b.baseY - e * b.h);
          }
        }
      };
    });

  /* ---------- Scene 4: customize the aspect ---------- */
  step(
    "The metric is the prompt: composing INT with ENG and SPE raises Spearman from 30.8 to 51.4 - above the specialist model GPT3-d01 trained on one question, with the same c01 weights.",
    "Fig 7b: Spearman of INT vs humans; scoring model GPT3-c01; combination adds aspects into the definition.",
    function (g) {
      chrome(g, "Evaluate as You Desire", "One aspect -> a composed definition beats the single-aspect specialist");
      var fades = [], bars = [];
      var items = [
        ["INT only", 30.8, C.gray],
        ["INT + ENG + SPE", 48.6, C.blue],
        ["INT + all", 51.4, C.teal]
      ];
      var scale = 6.0, baseY = 430;
      for (var i = 0; i < items.length; i++) {
        var bx = 120 + i * 260;
        var v = items[i][1];
        var rect = S('rect', { x: bx, y: baseY, width: 120, height: 0, rx: 6, fill: items[i][2] }, g);
        bars.push({ r: rect, h: v * scale, a: 0.15 + i * 0.15, b: 0.4 + i * 0.15, baseY: baseY });
        var vt = TX(g, bx + 60, baseY - v * scale - 10, v.toFixed(1), { 'text-anchor': 'middle', fill: items[i][2], 'font-size': 18, 'font-weight': 800 });
        var lt = TX(g, bx + 60, baseY + 24, items[i][0], { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
        A(vt, 0.3 + i * 0.15, 0.5 + i * 0.15); A(lt, 0.2 + i * 0.15, 0.35 + i * 0.15);
        fades.push(vt, lt);
      }
      var refY = baseY - 50.1 * scale;
      var ln = S('line', { x1: 80, y1: refY, x2: 900, y2: refY, stroke: C.red, 'stroke-width': 2, 'stroke-dasharray': "8 6" }, g);
      A(ln, 0.55, 0.7); fades.push(ln);
      var rft = TX(g, 90, refY - 8, "GPT3-d01, trained on INT alone: 50.1", { fill: C.red, 'font-size': 14, 'font-weight': 700 });
      A(rft, 0.6, 0.75); fades.push(rft);
      var msg = TX(g, 120, 484, "Same frozen c01 weights - only the prompt changed. No retraining, no task-specific head.", { fill: C.orange, 'font-size': 15 });
      A(msg, 0.78, 0.92); fades.push(msg);

      return {
        update: function (t) {
          fadeAll(fades, t);
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var e = ease(seg(t, b.a, b.b));
            b.r.setAttribute('height', e * b.h);
            b.r.setAttribute('y', b.baseY - e * b.h);
          }
        }
      };
    });

  /* ---------- Scene 5: headline ---------- */
  step(
    "The headline: one frozen-weights recipe, 19 models from 80M to 175B, 22 aspects, 4 tasks, 37 datasets - and on dialogue coherence a zero-shot prompt (d01) beats every trained metric, 56.9 vs 43.7 Spearman.",
    "Table 6 (FED, dialogue-level, COH) and meta-evaluation over 37 datasets.",
    function (g) {
      chrome(g, "One Metric to Ask Them All", "Meta-evaluation: agreement with humans across 37 datasets");
      var fades = [], bars = [];
      var chips = [
        ["19 models", "80M - 175B params"],
        ["22 aspects", "fluency, coherence, ..."],
        ["4 tasks", "summarization, dialogue, ..."],
        ["37 datasets", "meta-evaluation"]
      ];
      for (var i = 0; i < chips.length; i++) {
        var cx = 40 + (i % 2) * 230, cy = 130 + Math.floor(i / 2) * 86;
        var cr = S('rect', { x: cx, y: cy, width: 210, height: 70, rx: 10, fill: '#101a24', stroke: C.line }, g);
        A(cr, 0.05 + i * 0.05, 0.18 + i * 0.05); fades.push(cr);
        var c1 = TX(g, cx + 105, cy + 30, chips[i][0], { 'text-anchor': 'middle', fill: C.ink, 'font-size': 18, 'font-weight': 800 });
        var c2 = TX(g, cx + 105, cy + 54, chips[i][1], { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12 });
        A(c1, 0.08 + i * 0.05, 0.2 + i * 0.05); A(c2, 0.1 + i * 0.05, 0.22 + i * 0.05);
        fades.push(c1, c2);
      }
      TX(g, 530, 132, "FED dialogue COH - Spearman with humans", { fill: C.sub, 'font-size': 15 });
      var data = [
        ["DE (trained)", 43.7, C.gray],
        ["GPT3-d01 (prompt)", 56.9, C.teal]
      ];
      var scale = 5.2;
      for (var j = 0; j < data.length; j++) {
        var by = 190 + j * 110;
        var v = data[j][1];
        var rect = S('rect', { x: 530, y: by, width: 0, height: 40, rx: 6, fill: data[j][2] }, g);
        bars.push({ r: rect, w: v * scale, a: 0.3 + j * 0.15, b: 0.6 + j * 0.15 });
        var lt = TX(g, 530, by - 8, data[j][0], { fill: data[j][2], 'font-size': 14, 'font-weight': 700 });
        var vt = TX(g, 530 + v * scale + 10, by + 26, v.toFixed(1), { fill: data[j][2], 'font-size': 17, 'font-weight': 800 });
        A(lt, 0.25 + j * 0.15, 0.4 + j * 0.15); A(vt, 0.55 + j * 0.15, 0.7 + j * 0.15);
        fades.push(lt, vt);
      }
      var head = TX(g, 40, 448, "Evaluate as you desire: the metric is a prompt - describe what you want,", { fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      var head2 = TX(g, 40, 474, "read the model's probability of the expected answer as the score.", { fill: C.teal, 'font-size': 16, 'font-weight': 700 });
      A(head, 0.72, 0.85); A(head2, 0.76, 0.89); fades.push(head, head2);

      return {
        update: function (t) {
          fadeAll(fades, t);
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            b.r.setAttribute('width', ease(seg(t, b.a, b.b)) * b.w);
          }
        }
      };
    });

  function mount(el) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.background = C.bg;
    svg.style.display = "block";
    var cap = document.createElement("div");
    cap.style.cssText = "font-size:16px;color:" + C.ink + ";margin-top:10px;min-height:44px;";
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:10px;margin-top:10px;";
    var btnCss = "min-width:44px;min-height:44px;border:none;border-radius:8px;font-size:15px;font-weight:700;cursor:pointer;";
    var prev = document.createElement("button");
    prev.textContent = "Prev";
    prev.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    var play = document.createElement("button");
    play.textContent = "Play";
    play.style.cssText = btnCss + "background:#2dd4bf;color:#04231c;";
    var next = document.createElement("button");
    next.textContent = "Next";
    next.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    ctl.appendChild(prev); ctl.appendChild(play); ctl.appendChild(next);
    el.appendChild(svg); el.appendChild(cap); el.appendChild(ctl);

    var DUR = 2600, HOLD = 500;
    var idx = 0, t = 0, playing = false, raf = 0, last = 0, holdUntil = 0;
    var params = new URLSearchParams(window.location.search);
    var sp = parseInt(params.get("step"), 10);
    if (!isNaN(sp) && sp >= 0 && sp < STEPS.length) { idx = sp; t = 1; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) t = 1;

    var cur = null;
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      cur = STEPS[idx].build(svg);
      var ft = S('text', { x: 40, y: 522, fill: C.dim, 'font-size': 16 }, svg);
      ft.textContent = STEPS[idx].footer;
      cap.textContent = STEPS[idx].caption;
      if (cur && cur.update) cur.update(t);
      play.textContent = playing ? "Pause" : "Play";
    }
    function tick(now) {
      if (!last) last = now;
      var dt = now - last; last = now;
      if (playing) {
        if (holdUntil) {
          if (now >= holdUntil) {
            holdUntil = 0;
            if (idx < STEPS.length - 1) { idx++; t = 0; playing = true; draw(); }
            else { playing = false; draw(); }
          }
        } else {
          t += dt / DUR;
          if (t >= 1) { t = 1; holdUntil = now + HOLD; }
          if (cur && cur.update) cur.update(t);
          if (t >= 1 && !holdUntil) play.textContent = "Play";
        }
      }
      raf = requestAnimationFrame(tick);
    }
    function go(i) {
      idx = (i + STEPS.length) % STEPS.length;
      t = reduced ? 1 : 0;
      holdUntil = 0;
      draw();
    }
    function onPrev() { go(idx - 1); }
    function onNext() { go(idx + 1); }
    function onPlay() {
      if (playing) { playing = false; holdUntil = 0; play.textContent = "Play"; return; }
      if (t >= 1) t = 0;
      playing = true; last = 0;
      play.textContent = "Pause";
    }
    prev.addEventListener("click", onPrev);
    next.addEventListener("click", onNext);
    play.addEventListener("click", onPlay);
    draw();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      prev.removeEventListener("click", onPrev);
      next.removeEventListener("click", onNext);
      play.removeEventListener("click", onPlay);
    };
  }
  window.PaperAnim = { mount: mount };
})();