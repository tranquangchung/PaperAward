/* SNLI (arXiv 1508.05326, EMNLP 2015) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/snli-emnlp2015.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("The problem: NLI had no data to learn from",
    "RTE sets under 1k pairs, SICK 4.5k, auto-labeled sets noisy, ungrounded pairs coreference-ambiguous",
    function (g) {
      TX(g, 60, 128, "Before SNLI, entailment resources were tiny or noisy", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      var cards = [];
      function card(x, title, l1, l2, sub) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 150, width: 265, height: 148, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, cg);
        TX(cg, x + 16, 178, title, { fill: C.sub, "font-size": 14, "font-weight": 700 });
        TX(cg, x + 16, 210, l1, { fill: C.ink, "font-size": 15 });
        TX(cg, x + 16, 236, l2, { fill: C.ink, "font-size": 15 });
        TX(cg, x + 16, 272, sub, { fill: C.dim, "font-size": 12 });
        cards.push(cg);
      }
      card(60, "RTE challenges", "fewer than", "1,000 examples each", "hand-labeled but far too small");
      card(348, "SICK (SemEval-2014)", "4,500 train pairs", "partly automatic", "spurious patterns leaked in");
      card(636, "Denotation Graph", "millions of pairs", "fully automatic labels", "noisy: training data only");
      var warn = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 330, width: 840, height: 66, rx: 8, fill: C.bg, stroke: C.red, "stroke-width": 1.5 }, warn);
      TX(warn, 80, 356, "Labels can be indeterminate: 'A boat sank in the Pacific' vs 'A boat sank in the Atlantic'", { fill: C.red, "font-size": 14, "font-weight": 700 });
      TX(warn, 80, 380, "contradiction only if you assume both sentences describe the SAME event - coreference bites", { fill: C.sub, "font-size": 13 });
      var fix = TX(g, 60, 444, "Fix: 570,152 human-written pairs, each grounded in one described scene", { fill: C.teal, "font-size": 15, "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          cards.forEach(function (cg, i) { cg.setAttribute("opacity", clamp(e * 4 - i, 0, 1)); });
          warn.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          fix.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  step("Collection: one caption, three hypotheses, one worker",
    "Flickr30k premises (photos never shown) + ~2,500 Mechanical Turk workers force class balance",
    function (g) {
      function pbox(x, y, w, h, title, sub, color) {
        var pg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.bg, stroke: color || C.line, "stroke-width": 1.5 }, pg);
        TX(pg, x + 14, y + 26, title, { fill: C.ink, "font-size": 14, "font-weight": 700 });
        if (sub) {
          var lines = Array.isArray(sub) ? sub : [sub];
          lines.forEach(function (ln, i) {
            TX(pg, x + 14, y + 48 + i * 17, ln, { fill: C.dim, "font-size": 11.5 });
          });
        }
        return pg;
      }
      var prem = pbox(60, 150, 250, 120, "Premise: Flickr30k caption", ["literal scene description;", "~160k captions, ~30k images;", "the photo itself is NEVER shown"], C.blue);
      var wkr = pbox(400, 150, 180, 120, "MTT worker", ["about 2,500", "contributors; writes all", "three labels per premise"], C.violet);
      var outs = [];
      outs.push(pbox(680, 118, 220, 80, "ENTAILMENT", ["definitely true:", "'There are animals outdoors'"], C.teal));
      outs.push(pbox(680, 208, 220, 80, "NEUTRAL", ["might be true:", "'Some puppies run to a stick'"], C.orange));
      outs.push(pbox(680, 298, 220, 80, "CONTRADICTION", ["definitely false:", "'The pets sit on a couch'"], C.red));
      function arrowLine(x1, y1, x2, y2, color) {
        var ag = S("g", { opacity: 0 }, g);
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.6 }, ag);
        var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
        var ux = dx / len, uy = dy / len;
        S("polygon", { points: x2 + "," + y2 + " " + (x2 - 9 * ux - 4 * uy) + "," + (y2 - 9 * uy + 4 * ux) + " " + (x2 - 9 * ux + 4 * uy) + "," + (y2 - 9 * uy - 4 * ux), fill: color }, ag);
        return ag;
      }
      var a1 = arrowLine(314, 210, 396, 210, C.sub);
      var a2 = arrowLine(584, 176, 676, 158, C.teal);
      var a3 = arrowLine(584, 210, 676, 248, C.orange);
      var a4 = arrowLine(584, 244, 676, 338, C.red);
      var bal = TX(g, 480, 400, "Forcing all three hypotheses per premise keeps the corpus balanced and every pair human-authored", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      var vg = TX(g, 480, 432, "+ ~4k pilot pairs from VisualGenome premises (training split only, 'vg' ids)", { fill: C.dim, "font-size": 13, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          prem.setAttribute("opacity", clamp(e * 5, 0, 1));
          wkr.setAttribute("opacity", clamp(e * 5 - 1, 0, 1));
          a1.setAttribute("opacity", clamp(e * 5 - 1.4, 0, 1));
          outs.forEach(function (o, i) { o.setAttribute("opacity", clamp(e * 5 - 1.8 - i * 0.4, 0, 1)); });
          a2.setAttribute("opacity", clamp(e * 5 - 2, 0, 1));
          a3.setAttribute("opacity", clamp(e * 5 - 2.2, 0, 1));
          a4.setAttribute("opacity", clamp(e * 5 - 2.4, 0, 1));
          bal.setAttribute("opacity", clamp(e * 4 - 2.4, 0, 1));
          vg.setAttribute("opacity", clamp(e * 4 - 3, 0, 1));
        }
      };
    });

  step("Validation: five votes, gold needs three",
    "Author + 4 trusted annotators per pair; 98% three-way consensus, 58.3% unanimous, kappa 0.70",
    function (g) {
      TX(g, 60, 124, "Label quality on 56,951 validated pairs (Table 3)", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var rows = [
        ["Pairs with unanimous gold label", "58.3%"],
        ["Individual annotator = gold label", "89.0%"],
        ["Gold label = author's own label", "91.2%"],
        ["No gold label (no 3 of 5 match)", "2.0%  -> dropped"],
        ["Fleiss kappa: C 0.77 / E 0.72 / N 0.60", "0.70 overall"]
      ];
      var left = [];
      rows.forEach(function (r, i) {
        var y = 148 + i * 44;
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: 60, y: y, width: 500, height: 34, rx: 6, fill: C.bg, stroke: C.line, "stroke-width": 1 }, cg);
        TX(cg, 76, y + 22, r[0], { fill: C.sub, "font-size": 13 });
        TX(cg, 546, y + 22, r[1], { fill: C.teal, "font-size": 13, "text-anchor": "end", "font-weight": 700 });
        left.push(cg);
      });
      TX(g, 620, 148, "How a gold label works:", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      var votes = ["C", "C", "C", "N", "E"];
      var vg2 = [];
      votes.forEach(function (v, i) {
        var cg = S("g", { opacity: 0 }, g);
        var x = 620 + i * 56;
        var col = v === "C" ? C.red : v === "E" ? C.teal : C.orange;
        S("rect", { x: x, y: 166, width: 44, height: 44, rx: 8, fill: C.bg, stroke: col, "stroke-width": 1.6 }, cg);
        TX(cg, x + 22, 194, v, { fill: col, "font-size": 17, "font-weight": 700, "text-anchor": "middle" });
        TX(cg, x + 22, 228, i === 0 ? "author" : "voter " + i, { fill: C.dim, "font-size": 10, "text-anchor": "middle" });
        vg2.push(cg);
      });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 620, 262, "3 of 5 say C  ->  gold = contradiction", { fill: C.ink, "font-size": 13, "font-weight": 700 });
      TX(note, 620, 286, "closed pool of ~30 trusted workers after", { fill: C.dim, "font-size": 12 });
      TX(note, 620, 304, "random guessing was caught early on", { fill: C.dim, "font-size": 12 });
      var splits = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 330, width: 280, height: 118, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, splits);
      TX(splits, 636, 356, "Splits (Table 2)", { fill: C.sub, "font-size": 13, "font-weight": 700 });
      TX(splits, 636, 382, "train 550,152  /  dev 10,000", { fill: C.ink, "font-size": 13 });
      TX(splits, 636, 404, "test 10,000 - both validated", { fill: C.ink, "font-size": 13 });
      TX(splits, 636, 428, "each source caption in one split", { fill: C.dim, "font-size": 12 });
      return {
        update: function (t) {
          var e = ease(t);
          left.forEach(function (cg, i) { cg.setAttribute("opacity", clamp(e * 6 - i, 0, 1)); });
          vg2.forEach(function (cg, i) { cg.setAttribute("opacity", clamp(e * 6 - i - 0.5, 0, 1)); });
          note.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          splits.setAttribute("opacity", clamp(e * 4 - 2.6, 0, 1));
        }
      };
    });
  step("Model: encode each sentence, then judge the pair",
    "100d premise + 100d hypothesis vectors -> 3 x 200d tanh -> 3-way softmax (Figure 3)",
    function (g) {
      function pbox(x, y, w, h, title, sub, color, fs) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.bg, stroke: color || C.line, "stroke-width": 1.5 }, g);
        TX(g, x + w / 2, y + (sub ? 24 : h / 2 + 5), title, { fill: C.ink, "font-size": fs || 13, "font-weight": 700, "text-anchor": "middle" });
        if (sub) TX(g, x + w / 2, y + 46, sub, { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
      }
      function arrowLine(x1, y1, x2, y2, color) {
        var ag = S("g", { opacity: 0 }, g);
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.6 }, ag);
        var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
        var ux = dx / len, uy = dy / len;
        S("polygon", { points: x2 + "," + y2 + " " + (x2 - 8 * ux - 3.5 * uy) + "," + (y2 - 8 * uy + 3.5 * ux) + " " + (x2 - 8 * ux + 3.5 * uy) + "," + (y2 - 8 * uy - 3.5 * ux), fill: color }, ag);
        return ag;
      }
      var prem = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 130, width: 200, height: 44, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 1.5 }, prem);
      TX(prem, 190, 157, "Premise sentence", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
      var hyp = S("g", { opacity: 0 }, g);
      S("rect", { x: 670, y: 130, width: 200, height: 44, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 1.5 }, hyp);
      TX(hyp, 770, 157, "Hypothesis sentence", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
      var m1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 210, width: 200, height: 52, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 1.5 }, m1);
      TX(m1, 190, 232, "sentence model (shared)", { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" });
      TX(m1, 190, 252, "sum / RNN / LSTM, GloVe init", { fill: C.dim, "font-size": 10, "text-anchor": "middle" });
      var m2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 670, y: 210, width: 200, height: 52, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 1.5 }, m2);
      TX(m2, 690 + 80, 232, "sentence model (shared)", { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" });
      TX(m2, 770, 252, "identical weights, other sentence", { fill: C.dim, "font-size": 10, "text-anchor": "middle" });
      var v1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 130, y: 300, width: 120, height: 36, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 1.5 }, v1);
      TX(v1, 190, 323, "100d premise", { fill: C.teal, "font-size": 12, "font-weight": 700, "text-anchor": "middle" });
      var v2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 710, y: 300, width: 120, height: 36, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 1.5 }, v2);
      TX(v2, 770, 323, "100d hypothesis", { fill: C.teal, "font-size": 12, "font-weight": 700, "text-anchor": "middle" });
      var cls = [];
      for (var i = 0; i < 3; i++) {
        var cg = S("g", { opacity: 0 }, g);
        var w = 300 - i * 40, x = 480 - w / 2, y = 350 - i * 46;
        S("rect", { x: x, y: y, width: w, height: 34, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 1.5 }, cg);
        TX(cg, 480, y + 22, "200d tanh layer", { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" });
        cls.push(cg);
      }
      var sm = S("g", { opacity: 0 }, g);
      S("rect", { x: 360, y: 158, width: 240, height: 40, rx: 8, fill: C.bg, stroke: C.red, "stroke-width": 1.8 }, sm);
      TX(sm, 480, 183, "3-way softmax classifier", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
      var arr = [];
      arr.push(arrowLine(190, 176, 190, 206, C.sub));
      arr.push(arrowLine(770, 176, 770, 206, C.sub));
      arr.push(arrowLine(190, 264, 190, 296, C.sub));
      arr.push(arrowLine(770, 264, 770, 296, C.sub));
      arr.push(arrowLine(210, 334, 350, 350, C.sub));
      arr.push(arrowLine(750, 334, 610, 350, C.sub));
      arr.push(arrowLine(480, 254, 480, 202, C.sub));
      var note = TX(g, 480, 440, "trained jointly with AdaDelta + L2 + dropout; encoder gradients come from the NLI loss itself", { fill: C.dim, "font-size": 13, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          prem.setAttribute("opacity", clamp(e * 5, 0, 1));
          hyp.setAttribute("opacity", clamp(e * 5, 0, 1));
          m1.setAttribute("opacity", clamp(e * 5 - 0.6, 0, 1));
          m2.setAttribute("opacity", clamp(e * 5 - 0.6, 0, 1));
          arr[0].setAttribute("opacity", clamp(e * 5 - 1, 0, 1));
          arr[1].setAttribute("opacity", clamp(e * 5 - 1, 0, 1));
          v1.setAttribute("opacity", clamp(e * 5 - 1.4, 0, 1));
          v2.setAttribute("opacity", clamp(e * 5 - 1.4, 0, 1));
          arr[2].setAttribute("opacity", clamp(e * 5 - 1.7, 0, 1));
          arr[3].setAttribute("opacity", clamp(e * 5 - 1.7, 0, 1));
          cls.forEach(function (cg, i) { cg.setAttribute("opacity", clamp(e * 5 - 2 - i * 0.4, 0, 1)); });
          arr[4].setAttribute("opacity", clamp(e * 5 - 2.2, 0, 1));
          arr[5].setAttribute("opacity", clamp(e * 5 - 2.2, 0, 1));
          arr[6].setAttribute("opacity", clamp(e * 5 - 3, 0, 1));
          sm.setAttribute("opacity", clamp(e * 5 - 3.2, 0, 1));
          note.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  step("Results: on 570K pairs, features and LSTM tie",
    "3-class test accuracy: unlexicalized 50.4, LSTM 77.6, lexicalized 78.2 (Tables 5-6)",
    function (g) {
      TX(g, 60, 124, "3-class test accuracy on SNLI", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var models = ["Unlexicalized (Table 5)", "RNN (Table 6)", "Sum of words (Table 6)", "LSTM (Table 6)", "Lexicalized (Table 5)"];
      var vals = [50.4, 72.2, 75.3, 77.6, 78.2];
      var rows = [];
      for (var i = 0; i < 5; i++) {
        var y = 152 + i * 54;
        var best = i >= 3;
        var lab = TX(g, 270, y + 15, models[i], { fill: i === 3 ? C.teal : C.sub, "font-size": 13, "text-anchor": "end", opacity: 0 });
        var b = S("rect", { x: 290, y: y, width: 0, height: 22, rx: 3, fill: i === 3 ? C.teal : best ? C.blue : C.dim }, g);
        var v = TX(g, 296, y + 16, "", { fill: C.ink, "font-size": 13, opacity: 0 });
        rows.push({ lab: lab, b: b, v: v, val: vals[i] });
      }
      S("line", { x1: 290, y1: 146, x2: 290, y2: 420, stroke: C.line, "stroke-width": 1 }, g);
      var note = TX(g, 60, 452, "chance = 33%; LSTM matches the feature classifier with a much smaller train-test gap (84.8 train vs 77.6 test)", { fill: C.dim, "font-size": 13, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          rows.forEach(function (r, i) {
            var p = clamp(e * 6 - i, 0, 1);
            r.lab.setAttribute("opacity", p > 0.05 ? 1 : 0);
            var w = 500 * (r.val / 78.2) * p;
            r.b.setAttribute("width", w);
            r.v.setAttribute("x", 296 + w);
            r.v.textContent = r.val.toFixed(1);
            r.v.setAttribute("opacity", p > 0.95 ? 1 : 0);
          });
          note.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  step("Headline: scale made neural NLI viable",
    "570,152 pairs; LSTM ties features at 77.6; SNLI-to-SICK transfer reaches 80.8 (Tables 6-7)",
    function (g) {
      var counters = makeCounters(g, [
        { x: 150, c: C.teal, label: "corpus pairs" },
        { x: 380, c: C.blue, label: "LSTM test acc" },
        { x: 600, c: C.violet, label: "SICK transfer" },
        { x: 810, c: C.orange, label: "3-vote consensus" }
      ]);
      counters.set(["570,152", "77.6", "80.8", "98%"]);
      TX(g, 480, 268, "Two orders of magnitude more data than any prior NLI resource;", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 480, 292, "grounded collection + five-annotator validation made the labels trustworthy;", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 480, 316, "and scale let a generic LSTM compete with hand-built inference systems.", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      var extra = TX(g, 480, 380, "Transfer to SICK: 80.8 test (vs 71.3 SICK-only), nearing the 84.6 state of the art and 84% human ceiling", { fill: C.dim, "font-size": 13, "text-anchor": "middle", opacity: 0 });
      counters.hide(0);
      return {
        update: function (t) {
          counters.hide(clamp((t - 0.45) * 4, 0, 1));
          extra.setAttribute("opacity", clamp((t - 0.6) * 4, 0, 1));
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
    TX(svg, 40, 54, "SNLI: 570K pairs to judge entailment", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Human-written premise-hypothesis pairs with entailment, neutral, and contradiction labels.",
      { "font-size": 17, fill: C.sub });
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