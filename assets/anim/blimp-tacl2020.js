/* BLiMP (TACL 2020): The Benchmark of Linguistic Minimal Pairs for English
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/blimp-tacl2020.js"></script>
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
  function cl01(v) { return clamp(v, 0, 1); }
  /* ---------- scene 1: minimal pairs ---------- */
  step("BLiMP grades grammar with minimal pairs: two sentences, one grammatical difference",
    "67 paradigm templates x 1,000 pairs each = 67,000 minimal pairs",
    function (g) {
      TX(g, 60, 138, "One paradigm: subject-verb agreement, plural subject", { "font-size": 15, fill: C.ink });
      var ok = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 158, width: 400, height: 62, rx: 9, fill: "#182029", stroke: C.teal, "stroke-width": 1.6 }, ok);
      TX(ok, 80, 186, "The sisters", { "font-size": 16, fill: C.ink });
      TX(ok, 172, 186, "bake", { "font-size": 16, fill: C.teal });
      TX(ok, 216, 186, ".", { "font-size": 16, fill: C.ink });
      TX(ok, 80, 208, "acceptable", { "font-size": 12, fill: C.teal });
      S("path", { d: "M 400 176 l 8 10 l 16 -20", fill: "none", stroke: C.teal, "stroke-width": 2.4 }, ok);
      var bad = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 240, width: 400, height: 62, rx: 9, fill: "#182029", stroke: C.red, "stroke-width": 1.6 }, bad);
      TX(bad, 80, 268, "The sisters", { "font-size": 16, fill: C.ink });
      TX(bad, 172, 268, "bakes", { "font-size": 16, fill: C.red });
      TX(bad, 226, 268, ".", { "font-size": 16, fill: C.ink });
      TX(bad, 80, 290, "unacceptable", { "font-size": 12, fill: C.red });
      S("path", { d: "M 402 262 l 18 18 M 420 262 l -18 18", fill: "none", stroke: C.red, "stroke-width": 2.4 }, bad);
      var ring = S("rect", { x: 166, y: 250, width: 52, height: 24, rx: 5, fill: "none", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g);
      var ring2 = S("rect", { x: 166, y: 168, width: 40, height: 24, rx: 5, fill: "none", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g);
      TX(g, 60, 336, "same words, same length, one rule: the verb must agree with the plural subject", { "font-size": 12.5, fill: C.dim });
      var st = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 160, width: 340, height: 150, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, st);
      TX(st, 584, 196, "67", { "font-size": 28, fill: C.teal });
      TX(st, 630, 196, "paradigms in 12 categories", { "font-size": 13.5, fill: C.sub });
      TX(st, 584, 236, "1,000", { "font-size": 28, fill: C.ink });
      TX(st, 676, 236, "pairs per paradigm", { "font-size": 13.5, fill: C.sub });
      TX(st, 584, 276, "67,000", { "font-size": 28, fill: C.orange });
      TX(st, 700, 276, "minimal pairs in total", { "font-size": 13.5, fill: C.sub });
      TX(st, 584, 300, "linguist-written templates, not corpus mining", { "font-size": 12, fill: C.dim });
      return { update: function (t) {
        ok.setAttribute("opacity", cl01(t * 3));
        bad.setAttribute("opacity", cl01(t * 3 - 0.6));
        ring.setAttribute("opacity", cl01(t * 3 - 1.1) * (0.55 + 0.45 * Math.sin(t * 9)));
        ring2.setAttribute("opacity", cl01(t * 3 - 1.1) * (0.55 + 0.45 * Math.sin(t * 9)));
        st.setAttribute("opacity", cl01(t * 2.2 - 0.9));
      } };
    });
  /* ---------- scene 2: score both sentences ---------- */
  step("No fine-tuning, no generation: the model just scores each sentence with its own probabilities",
    "score(S) = sum of log P(token | all tokens before it)",
    function (g) {
      TX(g, 60, 140, "Sentence 1 (acceptable)", { "font-size": 14, fill: C.teal });
      TX(g, 60, 278, "Sentence 2 (unacceptable)", { "font-size": 14, fill: C.red });
      var chips = [];
      var toks1 = ["The", "sisters", "bake", "."];
      var toks2 = ["The", "sisters", "bakes", "."];
      var bars = [];
      function row(toks, y, col) {
        var x = 60;
        for (var i = 0; i < toks.length; i++) {
          var w = 26 + toks[i].length * 9.5;
          var cell = S("g", { opacity: 0 }, g);
          S("rect", { x: x, y: y, width: w, height: 30, rx: 6, fill: "#182029", stroke: C.sub, "stroke-width": 1.1 }, cell);
          TX(cell, x + 10, y + 20, toks[i], { "font-size": 13, fill: C.ink });
          chips.push(cell);
          var bh = 8 + i * 7 + (toks[i] === "bakes" ? -14 : 0);
          var base = y + 78;
          var bar = S("rect", { x: x, y: base, width: w, height: 0, rx: 3, fill: col }, g);
          bars.push([bar, bh, base]);
          x += w + 12;
        }
      }
      row(toks1, 152, C.teal);
      row(toks2, 290, C.red);
      TX(g, 60, 252, "per-token log P shown as bar height", { "font-size": 11.5, fill: C.dim });
      TX(g, 60, 390, "the -s ending costs probability here: plural subject needs the bare verb", { "font-size": 11.5, fill: C.dim });
      var sum = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 170, width: 340, height: 130, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, sum);
      TX(sum, 584, 206, "log P(S1)  >  log P(S2)", { "font-size": 20, fill: C.teal });
      TX(sum, 584, 238, "total score = sum over tokens", { "font-size": 13, fill: C.sub });
      TX(sum, 584, 266, "one forward pass per sentence", { "font-size": 13, fill: C.dim });
      TX(sum, 584, 290, "works for 5-grams, LSTMs, transformers alike", { "font-size": 12, fill: C.dim });
      return { update: function (t) {
        for (var i = 0; i < chips.length; i++) {
          chips[i].setAttribute("opacity", cl01(t * 3 - i * 0.1));
        }
        for (var i = 0; i < bars.length; i++) {
          var f = cl01(t * 2.4 - i * 0.12);
          bars[i][0].setAttribute("height", bars[i][1] * f);
          bars[i][0].setAttribute("y", bars[i][2] - bars[i][1] * f);
        }
        sum.setAttribute("opacity", cl01(t * 2 - 1.2));
      } };
    });  /* ---------- scene 3: forced choice and confidence ---------- */
  step("The exam is a two-option choice: the higher log-probability sentence wins",
    "confidence margin c = |log P(S1) - log P(S2)| drives accuracy for GPT-2",
    function (g) {
      TX(g, 60, 150, "S1: The sisters bake.", { "font-size": 14, fill: C.ink });
      TX(g, 60, 250, "S2: The sisters bakes.", { "font-size": 14, fill: C.ink });
      var b1 = S("rect", { x: 60, y: 162, width: 0, height: 26, rx: 5, fill: C.teal }, g);
      var b2 = S("rect", { x: 60, y: 262, width: 0, height: 26, rx: 5, fill: C.red }, g);
      TX(g, 60, 130, "log P(S)", { "font-size": 12, fill: C.dim });
      var br = S("g", { opacity: 0 }, g);
      S("line", { x1: 470, y1: 175, x2: 560, y2: 175, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "4 3" }, br);
      S("line", { x1: 310, y1: 275, x2: 560, y2: 275, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "4 3" }, br);
      S("path", { d: "M 560 175 L 590 175 L 590 275 L 560 275", fill: "none", stroke: C.orange, "stroke-width": 2 }, br);
      TX(br, 604, 220, "c", { "font-size": 20, fill: C.orange });
      TX(br, 622, 226, "= gap between scores", { "font-size": 12.5, fill: C.dim });
      var win = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 320, width: 500, height: 52, rx: 9, fill: "#182029", stroke: C.teal, "stroke-width": 1.5 }, win);
      TX(win, 80, 352, "prediction: S1 is acceptable  -  pair passed", { "font-size": 14.5, fill: C.teal });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 60, 408, "chance level = 50%: one of the two sentences is always right", { "font-size": 12.5, fill: C.dim });
      TX(note, 60, 432, "humans: 88.6% agreement, collected at ~100 annotations per paradigm", { "font-size": 12.5, fill: C.dim });
      return { update: function (t) {
        var f = cl01(t * 2);
        b1.setAttribute("width", 410 * f);
        b2.setAttribute("width", 250 * f);
        br.setAttribute("opacity", cl01(t * 2 - 0.8));
        win.setAttribute("opacity", cl01(t * 2 - 1.2));
        note.setAttribute("opacity", cl01(t * 2 - 1.6));
      } };
    });
  /* ---------- scene 4: attractors and locality ---------- */
  step("Controls reveal where the grammar breaks: intervening material and attractors",
    "accuracy lost when an attractor intervenes (points): GPT-2 -22, LSTM -20, TXL -5, n-gram -35 with an adjective",
    function (g) {
      TX(g, 60, 140, "Subject-verb agreement with an attractor noun in between", { "font-size": 14.5, fill: C.ink });
      TX(g, 60, 164, "The sisters who met Cheryl bake/*bakes.   -   loss vs no attractor", { "font-size": 12.5, fill: C.dim });
      var base = 210;
      var models = [["GPT-2", 22, C.teal], ["LSTM", 20, C.blue], ["TXL", 5, C.orange], ["n-gram", 35, C.red]];
      var bars = [];
      for (var i = 0; i < models.length; i++) {
        var x = 90 + i * 150;
        TX(g, x + 8, base + models[i][1] * 4 + 22, models[i][0], { "font-size": 13, fill: C.sub });
        var bar = S("rect", { x: x, y: base, width: 56, height: 0, rx: 4, fill: models[i][2] }, g);
        var lab = TX(g, x + 66, base + models[i][1] * 4 + 4, "-" + models[i][1], { "font-size": 15, fill: models[i][2], opacity: 0 });
        bars.push([bar, models[i][1] * 4, lab]);
      }
      S("line", { x1: 60, y1: base, x2: 700, y2: base, stroke: C.line, "stroke-width": 1.4 }, g);
      var adj = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 150, width: 200, height: 150, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, adj);
      TX(adj, 720, 182, "Locality control", { "font-size": 14, fill: C.ink });
      TX(adj, 720, 210, "Ron saw that man/*men.", { "font-size": 12, fill: C.sub });
      TX(adj, 720, 232, "Ron saw that nice man/*men.", { "font-size": 12, fill: C.sub });
      TX(adj, 720, 262, "n-gram: -35 points", { "font-size": 13.5, fill: C.red });
      TX(adj, 720, 286, "neural LMs: -3 to -5", { "font-size": 13.5, fill: C.sub });
      var tail = S("g", { opacity: 0 }, g);
      TX(tail, 60, 420, "Transformer-XL's longer memory keeps the verb's agreement source: only -5 points", { "font-size": 13, fill: C.teal });
      TX(tail, 60, 446, "the n-gram is consistently misled: bigram frequency beats grammar", { "font-size": 13, fill: C.dim });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var f = cl01(t * 2.2 - i * 0.25);
          bars[i][0].setAttribute("height", bars[i][1] * f);
          bars[i][2].setAttribute("opacity", cl01(t * 2.2 - i * 0.25 - 0.5));
        }
        adj.setAttribute("opacity", cl01(t * 2 - 1));
        tail.setAttribute("opacity", cl01(t * 2 - 1.4));
      } };
    });
  /* ---------- scene 5: learning curves ---------- */
  step("Retraining on 125K to 64M tokens: phenomena learn at very different rates",
    "learning curves dissociate grammatical knowledge from perplexity",
    function (g) {
      var x0 = 90, x1 = 560, y0 = 400, y1 = 150;
      S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 1.4 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.line, "stroke-width": 1.4 }, g);
      var ticks = [["125K", 0], ["1M", 0.3], ["8M", 0.6], ["64M", 1]];
      for (var i = 0; i < ticks.length; i++) {
        var tx = x0 + (x1 - x0) * ticks[i][1];
        TX(g, tx - 12, y0 + 22, ticks[i][0], { "font-size": 12, fill: C.dim });
      }
      TX(g, 250, y0 + 44, "training size (tokens)", { "font-size": 12.5, fill: C.sub });
      TX(g, 40, 280, "accuracy", { "font-size": 12.5, fill: C.sub, transform: "rotate(-90 40 280)" });
      function mk(pts, col, lab, off) {
        var d = "";
        for (var i = 0; i < pts.length; i++) {
          d += (i ? " L " : "M ") + (x0 + (x1 - x0) * pts[i][0]) + " " + (y0 - (y0 - y1) * pts[i][1] * 0.9 - 20);
        }
        var path = S("path", { d: d, fill: "none", stroke: col, "stroke-width": 2.2, opacity: 0 }, g);
        TX(g, x1 + 14, y0 - (y0 - y1) * pts[pts.length - 1][1] * 0.9 - 24 + (off || 0), lab, { "font-size": 12, fill: col });
        return path;
      }
      var pAna = mk([[0, 0.42], [0.2, 0.5], [0.4, 0.68], [0.6, 0.82], [0.8, 0.9], [1, 0.95]], "#e2606c", "Ana. Agr", -4);
      var pIr = mk([[0, 0.55], [0.2, 0.62], [0.4, 0.72], [0.6, 0.8], [0.8, 0.86], [1, 0.9]], "#4cc38a", "Irregular", 14);
      var pAvg = mk([[0, 0.5], [0.2, 0.56], [0.4, 0.63], [0.6, 0.69], [0.8, 0.73], [1, 0.76]], "#8a93a0", "average");
      var pIsl = mk([[0, 0.4], [0.2, 0.42], [0.4, 0.44], [0.6, 0.45], [0.8, 0.46], [1, 0.47]], "#6fa8dc", "Island");
      var lens = [pAna, pIr, pAvg, pIsl];
      TX(g, 680, 170, "same overall accuracy,", { "font-size": 13.5, fill: C.ink });
      TX(g, 680, 192, "very different curves", { "font-size": 13.5, fill: C.ink });
      TX(g, 680, 224, "Island stays near chance", { "font-size": 12.5, fill: C.dim });
      TX(g, 680, 246, "no matter how much data", { "font-size": 12.5, fill: C.dim });
      TX(g, 680, 278, "Anaphor agreement and", { "font-size": 12.5, fill: C.dim });
      TX(g, 680, 300, "irregular plurals climb", { "font-size": 12.5, fill: C.dim });
      TX(g, 680, 322, "to near-ceiling", { "font-size": 12.5, fill: C.dim });
      var tails = [pAna, pIr, pAvg, pIsl].map(function (pp) {
        return pp.getTotalLength ? pp.getTotalLength() : 600;
      });
      return { update: function (t) {
        for (var i = 0; i < lens.length; i++) {
          var f = cl01(t * 1.8 - i * 0.15);
          lens[i].setAttribute("opacity", f > 0 ? 1 : 0);
          lens[i].setAttribute("stroke-dasharray", tails[i]);
          lens[i].setAttribute("stroke-dashoffset", tails[i] * (1 - f));
        }
      } };
    });
  /* ---------- scene 6: headline ---------- */
  step("Headline: every model scores above chance, but humans still lead",
    "forced-choice accuracy on all 67,000 pairs (Table 3)",
    function (g) {
      var base = 430, scale = 3.4;
      var rows = [["5-gram", 61.2, C.dim], ["TXL", 69.6, C.orange], ["LSTM", 69.8, C.blue], ["GPT-2", 83.0, C.teal], ["Human", 88.6, "#e2c15a"]];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var x = 90 + i * 165;
        var h = rows[i][1] * scale * 0.62;
        var bar = S("rect", { x: x, y: base, width: 74, height: 0, rx: 5, fill: rows[i][2] }, g);
        var lab = TX(g, x + 37, base - h - 10, rows[i][1].toFixed(1), { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        TX(g, x + 37, base + 24, rows[i][0], { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
        bars.push([bar, h, lab]);
      }
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.4 }, g);
      var chanceY = base - 50 * scale * 0.62;
      var cl = S("line", { x1: 60, y1: chanceY, x2: 920, y2: chanceY, stroke: C.red, "stroke-width": 1.6, "stroke-dasharray": "7 5", opacity: 0 }, g);
      var ct = TX(g, 920, chanceY - 8, "chance 50%", { "font-size": 12.5, fill: C.red, "text-anchor": "end", opacity: 0 });
      var ban = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 128, width: 840, height: 52, rx: 10, fill: "#141b22", stroke: C.teal, "stroke-width": 1.4 }, ban);
      TX(ban, 480, 160, "Best model GPT-2 (83.0) still trails human agreement (88.6)", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var f = cl01(t * 1.8 - i * 0.18);
          bars[i][0].setAttribute("height", bars[i][1] * f);
          bars[i][0].setAttribute("y", base - bars[i][1] * f);
          bars[i][2].setAttribute("opacity", cl01(t * 1.8 - i * 0.18 - 0.4));
        }
        cl.setAttribute("opacity", cl01(t * 2 - 1.1));
        ct.setAttribute("opacity", cl01(t * 2 - 1.1));
        ban.setAttribute("opacity", cl01(t * 2 - 1.4));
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
TX(svg, 40, 54, "BLiMP: the benchmark of linguistic minimal pairs", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Warstadt et al. - TACL 2020 - grammar as a forced-choice exam over 67,000 minimal pairs", { "font-size": 15, fill: C.sub });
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
