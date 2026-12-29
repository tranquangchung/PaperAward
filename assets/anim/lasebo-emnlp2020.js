/* Attention-based LSTM for Aspect-level Sentiment Classification (EMNLP 2016)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/lasebo-emnlp2020.js"></script>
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
  /* ---------- scene 1: unaligned spaces ---------- */
  step("The problem: English-only fine-tuning leaves languages apart",
    "Table 2: fine-tuning on English data does not align vector spaces",
    function (g) {
      TX(g, 60, 128, "Same transformer, English training data only", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 60, y: 150, width: 400, height: 190, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 78, 174, "XLM-R-nli-stsb (fine-tuned on EN)", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      var leftDots = [];
      var L = [[150, 250], [170, 235], [135, 265], [185, 255], [160, 280], [200, 240]];
      var R = [[330, 250], [350, 235], [315, 265], [365, 255], [340, 280], [380, 240]];
      for (var i = 0; i < 6; i++) {
        leftDots.push(S("circle", { cx: L[i][0], cy: L[i][1], r: 7, fill: C.red, opacity: 0 }, g));
        leftDots.push(S("circle", { cx: R[i][0], cy: R[i][1], r: 7, fill: C.blue, opacity: 0 }, g));
      }
      TX(g, 130, 320, "EN", { "font-size": 11, fill: C.red });
      TX(g, 310, 320, "DE", { "font-size": 11, fill: C.blue });
      var region = TX(g, 78, 344, "each language keeps its own region", { "font-size": 11, fill: C.dim, opacity: 0 });
      var apart = TX(g, 78, 366, "cross-lingual STS avg: 55.6", { "font-size": 13, fill: C.red, opacity: 0 });
      S("rect", { x: 520, y: 150, width: 380, height: 190, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.3 }, g);
      TX(g, 538, 174, "after multilingual distillation", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      var rightDots = [];
      var M2 = [[700, 245], [720, 260], [680, 255], [710, 235], [690, 275], [730, 250], [660, 240], [745, 265]];
      var cols = [C.red, C.blue, C.red, C.blue, C.blue, C.red, C.red, C.blue];
      for (var j = 0; j < 8; j++) {
        rightDots.push(S("circle", { cx: M2[j][0], cy: M2[j][1], r: 7, fill: cols[j], opacity: 0 }, g));
      }
      TX(g, 538, 320, "EN and DE sentences intermix - translations land on each other", { "font-size": 11, fill: C.dim });
      var togeth = TX(g, 538, 366, "cross-lingual STS avg: 83.7", { "font-size": 13, fill: C.teal, opacity: 0 });
      var note = TX(g, 60, 412, "cosine nearest neighbors only cross languages if the spaces are aligned", { "font-size": 12, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < leftDots.length; i++) {
          leftDots[i].setAttribute("opacity", clamp((t - 0.05 - i * 0.01) * 3, 0, 1));
        }
        for (var j = 0; j < rightDots.length; j++) {
          rightDots[j].setAttribute("opacity", clamp((t - 0.25 - j * 0.02) * 3, 0, 1));
        }
        region.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
        apart.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
        togeth.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
      } };
    });

  /* ---------- scene 2: the MSE mechanism ---------- */
  step("The whole method: one mean-squared loss",
    "Figure 1: student EN and DE vectors both chase the teacher's EN vector",
    function (g) {
      TX(g, 60, 128, "Distillation on a parallel pair (EN - DE)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var c1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 170, width: 170, height: 40, rx: 8, fill: "#182029", stroke: C.line }, c1);
      TX(c1, 76, 196, "'Hello World'", { "font-size": 13, fill: C.ink });
      var c2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 260, width: 170, height: 40, rx: 8, fill: "#182029", stroke: C.line }, c2);
      TX(c2, 76, 286, "'Hallo Welt'", { "font-size": 13, fill: C.ink });
      var tB = S("g", { opacity: 0 }, g);
      S("rect", { x: 290, y: 160, width: 180, height: 60, rx: 8, fill: "#18304a", stroke: C.blue, "stroke-width": 1.3 }, tB);
      TX(tB, 306, 186, "Teacher M", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(tB, 306, 206, "English SBERT, frozen", { "font-size": 10, fill: C.sub });
      var sB = S("g", { opacity: 0 }, g);
      S("rect", { x: 290, y: 250, width: 180, height: 60, rx: 8, fill: "#12332a", stroke: C.teal, "stroke-width": 1.3 }, sB);
      TX(sB, 306, 276, "Student XLM-R", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(sB, 306, 296, "gets trained", { "font-size": 10, fill: C.sub });
      S("line", { x1: 230, y1: 190, x2: 290, y2: 190, stroke: C.sub, "stroke-width": 1.4 }, c1);
      S("line", { x1: 230, y1: 280, x2: 290, y2: 280, stroke: C.sub, "stroke-width": 1.4 }, c2);
      S("line", { x1: 380, y1: 220, x2: 380, y2: 250, stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "4 3" }, g);
      var vT = S("g", { opacity: 0 }, g);
      S("rect", { x: 530, y: 160, width: 200, height: 44, rx: 8, fill: "#182029", stroke: C.blue }, vT);
      TX(vT, 546, 180, "Teacher EN vector", { "font-size": 10, fill: C.sub });
      TX(vT, 546, 198, "0.8   -0.2   0.3", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      var vS1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 530, y: 240, width: 200, height: 44, rx: 8, fill: "#182029", stroke: C.teal }, vS1);
      TX(vS1, 546, 260, "Student EN vector", { "font-size": 10, fill: C.sub });
      TX(vS1, 546, 278, "0.7   -0.1   0.3", { "font-size": 13, fill: C.ink });
      var vS2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 530, y: 300, width: 200, height: 44, rx: 8, fill: "#182029", stroke: C.teal }, vS2);
      TX(vS2, 546, 320, "Student DE vector", { "font-size": 10, fill: C.sub });
      TX(vS2, 546, 338, "0.9   -0.2   0.4", { "font-size": 13, fill: C.ink });
      S("line", { x1: 470, y1: 182, x2: 530, y2: 182, stroke: C.dim, "stroke-width": 1.3 }, tB);
      S("line", { x1: 470, y1: 262, x2: 530, y2: 262, stroke: C.dim, "stroke-width": 1.3 }, sB);
      S("line", { x1: 470, y1: 290, x2: 530, y2: 320, stroke: C.dim, "stroke-width": 1.3 }, sB);
      var mse = S("g", { opacity: 0 }, g);
      S("rect", { x: 780, y: 236, width: 120, height: 48, rx: 8, fill: "#33230e", stroke: C.orange, "stroke-width": 1.3 }, mse);
      TX(mse, 800, 258, "MSE", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      TX(mse, 800, 274, "the only loss", { "font-size": 9, fill: C.sub });
      S("line", { x1: 730, y1: 182, x2: 830, y2: 236, stroke: C.orange, "stroke-width": 1.4, "stroke-dasharray": "5 4" }, g);
      S("line", { x1: 730, y1: 262, x2: 780, y2: 254, stroke: C.orange, "stroke-width": 1.4, "stroke-dasharray": "5 4" }, g);
      S("line", { x1: 730, y1: 322, x2: 830, y2: 284, stroke: C.orange, "stroke-width": 1.4, "stroke-dasharray": "5 4" }, g);
      var loss = TX(g, 60, 412, "L = mean over batch of  (M(s) - M-hat(s))\u00B2 + (M(s) - M-hat(t))\u00B2", { "font-size": 14, fill: C.ink, opacity: 0 });
      var note = TX(g, 60, 440, "no labels, no ranking task, no hard negatives - just vectors to imitate", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        c1.setAttribute("opacity", clamp((t - 0.05) * 3, 0, 1));
        tB.setAttribute("opacity", clamp((t - 0.12) * 3, 0, 1));
        vT.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
        c2.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
        sB.setAttribute("opacity", clamp((t - 0.36) * 3, 0, 1));
        vS1.setAttribute("opacity", clamp((t - 0.44) * 3, 0, 1));
        vS2.setAttribute("opacity", clamp((t - 0.52) * 3, 0, 1));
        mse.setAttribute("opacity", clamp((t - 0.62) * 3, 0, 1));
        loss.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.82) * 3, 0, 1));
      } };
    });

  /* ---------- scene 3: why XLM-R + recipe ---------- */
  step("Why XLM-R? and the training recipe",
    "the student does NOT inherit the teacher's weights or vocabulary",
    function (g) {
      TX(g, 60, 128, "Pick a student that speaks every language", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var left = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 150, width: 400, height: 120, rx: 10, fill: "#141b23", stroke: C.red, "stroke-width": 1.1 }, left);
      TX(left, 78, 176, "SBERT vocab: 30k wordpiece (EN)", { "font-size": 12, fill: C.red, "font-weight": 700 });
      TX(left, 78, 202, "other languages -> broken char fragments", { "font-size": 11, fill: C.sub });
      TX(left, 78, 224, "non-Latin scripts -> UNK token", { "font-size": 11, fill: C.sub });
      TX(left, 78, 252, "so initializing the student from it is suboptimal", { "font-size": 11, fill: C.dim });
      var right = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 150, width: 400, height: 120, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.2 }, right);
      TX(right, 518, 176, "XLM-R: 250k SentencePiece vocab", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      TX(right, 518, 202, "covers 100 languages, works on raw text", { "font-size": 11, fill: C.sub });
      TX(right, 518, 224, "no language-specific pre-processing", { "font-size": 11, fill: C.sub });
      TX(right, 518, 252, "Tagalog & Tatar are not even in XLM-R pre-training", { "font-size": 11, fill: C.dim });
      var chips = [[60, "batch 64"], [270, "20 epochs max"], [480, "lr 2e-5"], [690, "10k warm-up steps"]];
      var chipEls = [];
      for (var i = 0; i < chips.length; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: chips[i][0], y: 300, width: 190, height: 52, rx: 8, fill: "#182029", stroke: C.line }, cg);
        TX(cg, chips[i][0] + 16, 332, chips[i][1], { "font-size": 13, fill: C.ink });
        chipEls.push(cg);
      }
      var dev = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 380, width: 820, height: 48, rx: 8, fill: "#33230e", stroke: C.orange, "stroke-width": 1.1 }, dev);
      TX(dev, 78, 402, "development set = MSE loss on hold-out parallel sentences", { "font-size": 12, fill: C.ink });
      TX(dev, 78, 420, "no downstream task needed to pick the checkpoint", { "font-size": 10, fill: C.sub });
      return { update: function (t) {
        left.setAttribute("opacity", clamp((t - 0.06) * 3, 0, 1));
        right.setAttribute("opacity", clamp((t - 0.16) * 3, 0, 1));
        for (var i = 0; i < chipEls.length; i++) {
          chipEls[i].setAttribute("opacity", clamp((t - 0.35 - i * 0.08) * 3, 0, 1));
        }
        dev.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
      } };
    });

  /* ---------- scene 4: training data ---------- */
  step("Fuel: parallel text and nothing else",
    "Table 5: EN-DE dataset sizes; smaller sources are repeated in each mini-batch",
    function (g) {
      TX(g, 60, 128, "What you need: translated sentence pairs", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var box = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 150, width: 560, height: 170, rx: 10, fill: "#141b23", stroke: C.line }, box);
      TX(box, 78, 176, "9 OPUS parallel corpora (EN-DE sizes)", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      var items = [["OpenSubtitles2018", "21M"], ["JW300", "1399k"], ["Europarl", "736k"], ["TED2020", "483k"],
                   ["Tatoeba", "303k"], ["WikiMatrix", "276k"], ["NewsCommentary", "118k"], ["GlobalVoices", "37k"]];
      for (var i = 0; i < items.length; i++) {
        var col = i % 2, row = Math.floor(i / 2);
        TX(box, 78 + col * 280, 204 + row * 28, items[i][0], { "font-size": 11, fill: C.ink });
        TX(box, 78 + col * 280 + 170, 204 + row * 28, items[i][1], { "font-size": 11, fill: C.teal });
      }
      var dict = S("g", { opacity: 0 }, g);
      S("rect", { x: 650, y: 150, width: 250, height: 170, rx: 10, fill: "#141b23", stroke: C.line }, dict);
      TX(dict, 668, 176, "+ 2 dictionary sources", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      TX(dict, 668, 204, "MUSE: 110 bilingual dicts", { "font-size": 11, fill: C.ink });
      TX(dict, 668, 228, "Wikititles: cross-language", { "font-size": 11, fill: C.ink });
      TX(dict, 668, 246, "Wikipedia links (545k DE)", { "font-size": 11, fill: C.ink });
      TX(dict, 668, 274, "for low-resource pairs", { "font-size": 10, fill: C.dim });
      var n1 = TX(g, 60, 360, "mini-batches sample evenly from every source; small datasets repeat", { "font-size": 12, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 388, "WikiMatrix: only pairs scoring above 1.05 kept", { "font-size": 12, fill: C.sub, opacity: 0 });
      var n3 = TX(g, 60, 424, "size is not everything: Tatoeba's 27k EN-AR pairs beat UNPC's 8M (76.7 vs 66.1)", { "font-size": 13, fill: C.orange, opacity: 0 });
      return { update: function (t) {
        box.setAttribute("opacity", clamp((t - 0.08) * 3, 0, 1));
        dict.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1));
        n1.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
        n2.setAttribute("opacity", clamp((t - 0.58) * 3, 0, 1));
        n3.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
      } };
    });

  /* ---------- scene 5: Tatoeba low-resource ---------- */
  step("Low-resource languages gain the most",
    "Table 4: Tatoeba similarity-search accuracy, en -> target language",
    function (g) {
      TX(g, 60, 128, "Tatoeba accuracy - LASER vs distilled XLM-R", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 680, 128, "LASER (grey)", { "font-size": 11, fill: C.dim });
      TX(g, 780, 128, "distilled (teal)", { "font-size": 11, fill: C.teal });
      var langs = [["Georgian KA", 39.7, 73.1], ["Swahili SW", 54.4, 85.4], ["Tagalog TL", 52.6, 86.2], ["Tatar TT", 28.0, 54.5]];
      var bars = [], nums = [];
      for (var i = 0; i < langs.length; i++) {
        var y = 160 + i * 62;
        TX(g, 60, y + 16, langs[i][0], { "font-size": 12, fill: C.sub });
        bars.push(S("rect", { x: 230, y: y, width: 0, height: 18, rx: 3, fill: "#4a5560" }, g));
        bars.push(S("rect", { x: 230, y: y + 22, width: 0, height: 18, rx: 3, fill: C.teal }, g));
        nums.push(TX(g, 236 + langs[i][1] * 5.2, y + 14, String(langs[i][1]), { "font-size": 11, fill: C.dim, opacity: 0 }));
        nums.push(TX(g, 236 + langs[i][2] * 5.2, y + 36, String(langs[i][2]), { "font-size": 11, fill: C.teal, opacity: 0 }));
      }
      var hl = TX(g, 60, 424, "Tagalog: 52.6 -> 86.2  (+33.6)  -  XLM-R never pre-trained on Tagalog or Tatar", { "font-size": 13, fill: C.orange, opacity: 0 });
      var sub = TX(g, 60, 452, "trained on JW300 data reduced to LASER's size (36k - 296k pairs per language)", { "font-size": 11, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < 4; i++) {
          var p = clamp((t - 0.08 - i * 0.1) * 3, 0, 1);
          bars[i * 2].setAttribute("width", langs[i][1] * 5.2 * p);
          bars[i * 2 + 1].setAttribute("width", langs[i][2] * 5.2 * p);
          nums[i * 2].setAttribute("opacity", clamp((t - 0.14 - i * 0.1) * 3, 0, 1));
          nums[i * 2 + 1].setAttribute("opacity", clamp((t - 0.18 - i * 0.1) * 3, 0, 1));
        }
        hl.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        sub.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
      } };
    });

  /* ---------- scene 6: headline result ---------- */
  step("One space for 50+ languages - with one trade-off",
    "Tables 2-3: cross-lingual STS average (left) and BUCC bitext F1 (footnote)",
    function (g) {
      TX(g, 60, 128, "Cross-lingual STS 2017 - average over 7 language pairs", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var rows = [["XLM-R mean (no fine-tuning)", 17.8, "#4a5560"], ["XLM-R-nli-stsb (EN data only)", 55.6, "#4a5560"],
                  ["LASER", 67.0, "#4a5560"], ["LaBSE", 73.5, "#4a5560"], ["mUSE", 81.1, C.blue],
                  ["XLM-R <- SBERT-paraphrases", 83.7, C.teal]];
      var bars = [], nums = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 156 + i * 42;
        TX(g, 60, y + 15, rows[i][0], { "font-size": 11, fill: i === 5 ? C.ink : C.sub });
        bars.push(S("rect", { x: 300, y: y, width: 0, height: 20, rx: 3, fill: rows[i][2] }, g));
        nums.push(TX(g, 306 + rows[i][1] * 5.4, y + 15, String(rows[i][1]), { "font-size": 11, fill: i === 5 ? C.teal : C.dim, opacity: 0 }));
      }
      var foot = TX(g, 60, 424, "the trade-off: BUCC strict bitext mining still favors translation-trained models - LASER 93.0, LaBSE 93.5, distilled 88.6", { "font-size": 12, fill: C.orange, opacity: 0 });
      var head = TX(g, 60, 452, "55.6 -> 83.7: distillation triples cross-lingual reach for 50+ languages", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < rows.length; i++) {
          var p = clamp((t - 0.06 - i * 0.09) * 3, 0, 1);
          bars[i].setAttribute("width", rows[i][1] * 5.4 * p);
          nums[i].setAttribute("opacity", clamp((t - 0.12 - i * 0.09) * 3, 0, 1));
        }
        foot.setAttribute("opacity", clamp((t - 0.68) * 3, 0, 1));
        head.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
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
TX(svg, 40, 54, "LaBSE: Multilingual by Distillation", { "font-size": 30, fill: C.ink });
    TX(svg, 40, 84, "Reimers & Gurevych - EMNLP 2020 - one MSE loss makes 50+ languages share one space", { "font-size": 16, fill: C.sub });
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
