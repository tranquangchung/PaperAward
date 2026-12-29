/* Sutskever 2014: sequence to sequence — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/seq2seq-nips2014.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

  step("Compress the source into one vector v — the decoder's only window into the input.",
    "the encoder reads word by word; its final hidden state is the whole sentence",
    function (g) {
      var words = ["The", "cat", "sat."];
      var xs = [180, 400, 620];
      TX(g, 480, 148, "one LSTM consumes the source sentence, one word per timestep", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var i, boxes = [];
      for (i = 0; i < 3; i++) {
        var b = S("g", { opacity: 0 }, g);
        S("rect", { x: xs[i] - 62, y: 180, width: 124, height: 48, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, b);
        TX(b, xs[i], 210, words[i], { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink });
        boxes.push(b);
      }
      var ars = [];
      for (i = 0; i < 2; i++) {
        var a = arrow(g, xs[i] + 70, 204, xs[i + 1] - xs[i] - 140, C.teal, 2.5);
        ars.push(a);
      }
      var ar3 = arrow(g, 620, 250, 56, C.orange, 2.5);
      ar3.g.setAttribute("transform", "rotate(90 620 250)");
      var vb = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 316, width: 200, height: 64, rx: 10, fill: "rgba(245,166,35,0.12)", stroke: C.orange, "stroke-width": 1.5 }, vb);
      TX(vb, 620, 344, "v — the final state", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.orange });
      TX(vb, 620, 366, "= 8,000 numbers", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var n1 = TX(g, 130, 328, "One fixed-size vector is what lets a", { "font-size": 14, fill: C.dim, opacity: 0 });
      var n2 = TX(g, 130, 350, "language-model decoder consume inputs", { "font-size": 14, fill: C.dim, opacity: 0 });
      var n3 = TX(g, 130, 372, "of ANY length.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "source words (toy)" },
        { x: 480, c: C.orange, label: "numbers in v" },
        { x: 780, c: C.teal, label: "LSTM layers x 1000 cells" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 3; i2++) boxes[i2].setAttribute("opacity", ease(clamp((t * 1.4 - i2 * 0.15) / 0.2, 0, 1)));
          for (i2 = 0; i2 < 2; i2++) ars[i2].grow(ease(clamp((t - 0.25 - i2 * 0.1) / 0.15, 0, 1)));
          ar3.grow(ease(clamp((t - 0.5) / 0.15, 0, 1)));
          vb.setAttribute("opacity", ease(clamp((t - 0.62) / 0.18, 0, 1)));
          var ne = ease(clamp((t - 0.7) / 0.2, 0, 1));
          n1.setAttribute("opacity", ne);
          n2.setAttribute("opacity", ne);
          n3.setAttribute("opacity", ne);
          ctr.set([
            "3",
            String(Math.round(8000 * ease(clamp((t - 0.62) / 0.25, 0, 1)))).replace(/\B(?=(\d{3})+(?!\d))/g, ","),
            "4 x 1000"
          ]);
        }
      };
    });

  step("The decoder generates from v alone — translation becomes conditional language modeling.",
    "no phrase tables, no alignment model: each next word is a softmax over the target vocabulary",
    function (g) {
      var bars = [
        { lab: "le", p: 0.15 },
        { lab: "chat", p: 0.7, hot: true },
        { lab: "a", p: 0.1 },
        { lab: "EOS", p: 0.05 }
      ];
      TX(g, 480, 148, "decoder, initialized with v, picks the next word — softmax over the target vocabulary", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var out = TX(g, 480, 180, "toy: 4-word French vocabulary — P(chat) = 0.70, so emit \"chat\"  (toy numbers)", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var i;
      for (i = 0; i < 4; i++) {
        var cx = 240 + i * 160;
        var h = bars[i].p * 200;
        var bar = S("rect", { x: cx - 35, y: 360, width: 70, height: 0, rx: 4, fill: bars[i].hot ? C.teal : C.blue, opacity: bars[i].hot ? 0.9 : 0.55 }, g);
        var vl = TX(g, cx, 360 - h - 12, bars[i].p.toFixed(2), { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: bars[i].hot ? C.teal : C.sub, opacity: 0 });
        TX(g, cx, 384, bars[i].lab, { "text-anchor": "middle", "font-size": 15, "font-weight": bars[i].hot ? 800 : 400, fill: bars[i].hot ? C.teal : C.ink });
        bars[i].bar = bar; bars[i].vl = vl; bars[i].h = h;
      }
      S("line", { x1: 180, y1: 360, x2: 780, y2: 360, stroke: C.line, "stroke-width": 1 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "P(chat) — toy" },
        { x: 480, c: C.ink, label: "real target vocabulary" },
        { x: 780, c: C.teal, label: "word emitted next" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 4; i2++) {
            var e = ease(clamp((t * 1.3 - i2 * 0.12) / 0.3, 0, 1));
            var b = bars[i2];
            b.bar.setAttribute("height", b.h * e);
            b.bar.setAttribute("y", 360 - b.h * e);
            b.vl.setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
          out.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          ctr.set([
            (0.7 * ease(clamp(t / 0.5, 0, 1))).toFixed(2),
            "80K",
            t > 0.65 ? "chat" : "..."
          ]);
        }
      };
    });
  step("Stop at EOS — and keep a small beam so greedy decoding stops committing early.",
    "keep the B most likely partial translations per step; EOS hypotheses leave the beam",
    function (g) {
      TX(g, 280, 148, "after \"chat\": condition on v + \"chat\"", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
      var bars = [
        { lab: "le", p: 0.03 },
        { lab: "chat", p: 0.02 },
        { lab: "a", p: 0.05 },
        { lab: "EOS", p: 0.9, hot: true }
      ];
      var i;
      for (i = 0; i < 4; i++) {
        var y = 178 + i * 48;
        TX(g, 195, y + 19, bars[i].lab, { "text-anchor": "end", "font-size": 14, "font-weight": bars[i].hot ? 800 : 400, fill: bars[i].hot ? C.teal : C.sub });
        var w = bars[i].p * 320;
        var bar = S("rect", { x: 210, y: y, width: 0, height: 26, rx: 4, fill: bars[i].hot ? C.teal : C.blue, opacity: bars[i].hot ? 0.9 : 0.5 }, g);
        var vl = TX(g, 210 + w + 10, y + 19, bars[i].p.toFixed(2), { "font-size": 14, "font-weight": 700, fill: bars[i].hot ? C.teal : C.dim, opacity: 0 });
        bars[i].bar = bar; bars[i].w = w; bars[i].vl = vl;
      }
      var stop = TX(g, 280, 396, "P(EOS) = 0.90 (toy) → stop: output is \"chat\"", { "text-anchor": "middle", "font-size": 14, fill: C.dim, opacity: 0 });
      S("line", { x1: 590, y1: 170, x2: 590, y2: 390, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 760, 148, "beam of 2 partial translations", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
      var src = S("g", { opacity: 0 }, g);
      S("rect", { x: 680, y: 170, width: 160, height: 42, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, src);
      TX(src, 760, 197, "v + \"chat\"", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
      var laneA = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 250, width: 280, height: 42, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, laneA);
      TX(laneA, 640, 277, "chat + le", { "font-size": 15, fill: C.sub });
      TX(laneA, 884, 277, "0.04", { "text-anchor": "end", "font-size": 15, "font-weight": 700, fill: C.sub });
      var laneB = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 306, width: 280, height: 42, rx: 8, fill: "rgba(45,212,167,0.1)", stroke: C.teal, "stroke-width": 1.5 }, laneB);
      TX(laneB, 640, 333, "chat + EOS", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(laneB, 884, 333, "0.63", { "text-anchor": "end", "font-size": 15, "font-weight": 700, fill: C.teal });
      var done = S("g", { opacity: 0 }, g);
      S("rect", { x: 680, y: 362, width: 160, height: 40, rx: 8, fill: "#131a22", stroke: C.orange, "stroke-width": 1.5 }, done);
      TX(done, 760, 388, "«chat» done", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "P(EOS) — toy" },
        { x: 480, c: C.ink, label: "beam width" },
        { x: 780, c: C.orange, label: "final output" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 4; i2++) {
            var e = ease(clamp((t * 1.4 - i2 * 0.1) / 0.25, 0, 1));
            bars[i2].bar.setAttribute("width", bars[i2].w * e);
            bars[i2].vl.setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
          stop.setAttribute("opacity", ease(clamp((t - 0.45) / 0.2, 0, 1)));
          src.setAttribute("opacity", ease(clamp((t - 0.35) / 0.15, 0, 1)));
          laneA.setAttribute("opacity", ease(clamp((t - 0.5) / 0.15, 0, 1)));
          laneB.setAttribute("opacity", ease(clamp((t - 0.6) / 0.15, 0, 1)));
          done.setAttribute("opacity", ease(clamp((t - 0.72) / 0.18, 0, 1)));
          ctr.set([
            (0.9 * ease(clamp(t / 0.5, 0, 1))).toFixed(2),
            "2",
            t > 0.78 ? "«chat»" : "..."
          ]);
        }
      };
    });

  step("The cheap trick: read the source BACKWARDS. Perplexity drops 5.8 → 4.7.",
    "reversal puts the first source words next to the first target words — many short-term dependencies (the paper's account; not fully explained)",
    function (g) {
      var xs = [180, 400, 620];
      TX(g, 125, 146, "FORWARD", { "font-size": 15, "font-weight": 800, fill: C.dim });
      TX(g, 125, 284, "REVERSED", { "font-size": 15, "font-weight": 800, fill: C.teal });
      var i, topBoxes = [], botBoxes = [];
      var fw = ["The", "cat", "sat."];
      var rv = ["sat.", "cat", "The"];
      for (i = 0; i < 3; i++) {
        var tb = S("g", {}, g);
        S("rect", { x: xs[i] - 55, y: 158, width: 110, height: 42, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, tb);
        TX(tb, xs[i], 185, fw[i], { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: fw[i] === "The" ? C.orange : C.ink });
        topBoxes.push(tb);
        var bb = S("g", {}, g);
        S("rect", { x: xs[i] - 55, y: 296, width: 110, height: 42, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, bb);
        TX(bb, xs[i], 323, rv[i], { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: rv[i] === "The" ? C.teal : C.ink });
        botBoxes.push(bb);
      }
      var decT = S("g", {}, g);
      S("rect", { x: 760, y: 158, width: 140, height: 42, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, decT);
      TX(decT, 830, 185, "decoder", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var decB = S("g", {}, g);
      S("rect", { x: 760, y: 296, width: 140, height: 42, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, decB);
      TX(decB, 830, 323, "decoder", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var longAr = arrow(g, 686, 179, 66, C.orange, 2.5);
      var shortAr = arrow(g, 686, 317, 66, C.teal, 2.5);
      var lagT = TX(g, 420, 236, "\"The\" (→ French \"Le\") is read LAST, right before decoding — it sits next to the first target word", { "text-anchor": "middle", "font-size": 14, fill: C.orange, opacity: 0 });
      var lagB = TX(g, 420, 372, "\"The\" arrives RIGHT before the decoder — the gradient lag is tiny", { "text-anchor": "middle", "font-size": 14, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.dim, label: "test perplexity, forward" },
        { x: 480, c: C.teal, label: "test perplexity, reversed" },
        { x: 780, c: C.teal, label: "perplexity reduction" }
      ]);
      return {
        update: function (t) {
          longAr.grow(ease(clamp((t - 0.2) / 0.2, 0, 1)));
          shortAr.grow(ease(clamp((t - 0.2) / 0.2, 0, 1)));
          lagT.setAttribute("opacity", ease(clamp((t - 0.3) / 0.2, 0, 1)));
          lagB.setAttribute("opacity", ease(clamp((t - 0.45) / 0.2, 0, 1)));
          var e1 = ease(clamp((t - 0.55) / 0.25, 0, 1));
          var e2 = ease(clamp((t - 0.7) / 0.25, 0, 1));
          ctr.set([
            "5.8",
            (5.8 - 1.1 * e1).toFixed(1),
            (19 * e2).toFixed(0) + "%"
          ]);
        }
      };
    });
  step("Two cheap boosts: average five models — or rerank the SMT system's 1000-best lists.",
    "model diversity and good ranking extract more than wider search on one model",
    function (g) {
      TX(g, 240, 148, "route 1: ensemble of 5 LSTMs", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal });
      var i, chips = [];
      for (i = 0; i < 5; i++) {
        var ch = S("g", { opacity: 0 }, g);
        var y = 168 + i * 40;
        S("rect", { x: 100, y: y, width: 240, height: 32, rx: 6, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, ch);
        TX(ch, 116, y + 21, "reversed LSTM #" + (i + 1), { "font-size": 14, fill: C.sub });
        TX(ch, 324, y + 21, ["30.4", "30.6", "30.7", "30.5", "30.6"][i], { "text-anchor": "end", "font-size": 14, fill: C.dim });
        chips.push(ch);
      }
      var merge = S("g", { opacity: 0 }, g);
      S("rect", { x: 400, y: 216, width: 150, height: 56, rx: 10, fill: "rgba(45,212,167,0.1)", stroke: C.teal, "stroke-width": 1.5 }, merge);
      TX(merge, 475, 240, "average", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.teal });
      TX(merge, 475, 260, "log-probs", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var res1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 400, y: 316, width: 150, height: 44, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 1 }, res1);
      TX(res1, 475, 344, "34.81 BLEU", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.teal });
      var ar1 = arrow(g, 350, 244, 40, C.teal, 2);
      var ar2 = arrow(g, 475, 280, 28, C.teal, 2);
      ar2.g.setAttribute("transform", "rotate(90 475 280)");
      S("line", { x1: 600, y1: 160, x2: 600, y2: 390, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 770, 148, "route 2: rescore SMT output", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.orange });
      var smt = S("g", { opacity: 0 }, g);
      S("rect", { x: 640, y: 180, width: 260, height: 56, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, smt);
      TX(smt, 770, 204, "phrase-based SMT", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(smt, 770, 224, "n-best list of 1000 hypotheses", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      var rer = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 268, width: 220, height: 42, rx: 8, fill: "rgba(245,166,35,0.1)", stroke: C.orange, "stroke-width": 1.5 }, rer);
      TX(rer, 770, 295, "LSTM reranks it", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.orange });
      var res2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 340, width: 220, height: 44, rx: 8, fill: "#131a22", stroke: C.orange, "stroke-width": 1 }, res2);
      TX(res2, 770, 368, "36.5 BLEU", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.orange });
      var ar3 = arrow(g, 770, 244, 18, C.orange, 2);
      ar3.g.setAttribute("transform", "rotate(90 770 244)");
      var ar4 = arrow(g, 770, 316, 18, C.orange, 2);
      ar4.g.setAttribute("transform", "rotate(90 770 316)");
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "models averaged" },
        { x: 480, c: C.teal, label: "ensemble BLEU (beam 12)" },
        { x: 780, c: C.orange, label: "rescored SMT BLEU" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 5; i2++) chips[i2].setAttribute("opacity", ease(clamp((t * 1.5 - i2 * 0.1) / 0.2, 0, 1)));
          ar1.grow(ease(clamp((t - 0.45) / 0.15, 0, 1)));
          merge.setAttribute("opacity", ease(clamp((t - 0.55) / 0.15, 0, 1)));
          ar2.grow(ease(clamp((t - 0.68) / 0.12, 0, 1)));
          res1.setAttribute("opacity", ease(clamp((t - 0.75) / 0.15, 0, 1)));
          smt.setAttribute("opacity", ease(clamp((t - 0.3) / 0.15, 0, 1)));
          ar3.grow(ease(clamp((t - 0.45) / 0.1, 0, 1)));
          rer.setAttribute("opacity", ease(clamp((t - 0.52) / 0.12, 0, 1)));
          ar4.grow(ease(clamp((t - 0.65) / 0.1, 0, 1)));
          res2.setAttribute("opacity", ease(clamp((t - 0.72) / 0.15, 0, 1)));
          ctr.set([
            String(Math.min(5, 1 + Math.floor(t * 5))),
            t > 0.8 ? "34.81" : "...",
            t > 0.82 ? "36.5" : "..."
          ]);
        }
      };
    });

  step("Result: reversal +4.42 BLEU, ensemble of 5 passes the SMT baseline.",
    "real numbers (Tables 1-2): WMT'14 En→Fr test BLEU, ntst14",
    function (g) {
      var rows = [
        { lab: "forward LSTM, beam 12", v: 26.17, c: C.dim },
        { lab: "reversed LSTM, beam 12", v: 30.59, c: C.blue },
        { lab: "SMT baseline", v: 33.30, c: C.dim },
        { lab: "ensemble of 5 reversed", v: 34.81, c: C.teal },
        { lab: "rescore SMT 1000-best", v: 36.5, c: C.orange },
        { lab: "best WMT'14 system", v: 37.0, c: C.dim }
      ];
      var i;
      for (i = 0; i < 6; i++) {
        var y = 142 + i * 42;
        var hot = rows[i].c === C.teal;
        TX(g, 235, y + 19, rows[i].lab, { "text-anchor": "end", "font-size": 14, "font-weight": hot ? 800 : 400, fill: hot ? C.ink : C.sub });
        var w = (rows[i].v - 24) / 13 * 380;
        var bar = S("rect", { x: 250, y: y, width: 0, height: 26, rx: 4, fill: rows[i].c, opacity: hot ? 0.9 : 0.55 }, g);
        var vl = TX(g, 250 + w + 10, y + 19, rows[i].v.toFixed(2), { "font-size": 15, "font-weight": 700, fill: rows[i].c === C.dim ? C.sub : rows[i].c, opacity: 0 });
        rows[i].bar = bar; rows[i].w = w; rows[i].vl = vl;
      }
      var bd = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 148, width: 180, height: 92, rx: 8, fill: "rgba(90,167,240,0.1)", stroke: C.blue, "stroke-width": 1.5 }, bd);
      TX(bd, 790, 186, "+4.42", { "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: C.blue });
      TX(bd, 790, 212, "BLEU from reversal", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(bd, 790, 232, "30.59 vs 26.17", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      var enote = TX(g, 480, 398, "ensemble of 5 (34.81) beats the SMT baseline (33.30) — +1.51", { "text-anchor": "middle", "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ensemble of 5, beam 12" },
        { x: 480, c: C.blue, label: "gain from reversal" },
        { x: 780, c: C.orange, label: "rescored SMT (best: 37.0)" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 6; i2++) {
            var e = ease(clamp((t * 1.3 - i2 * 0.1) / 0.25, 0, 1));
            rows[i2].bar.setAttribute("width", rows[i2].w * e);
            rows[i2].vl.setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
          bd.setAttribute("opacity", ease(clamp((t - 0.72) / 0.2, 0, 1)));
          enote.setAttribute("opacity", ease(clamp((t - 0.82) / 0.18, 0, 1)));
          ctr.set([
            (34.81 * ease(clamp(t / 0.6, 0, 1))).toFixed(2),
            (4.42 * ease(clamp((t - 0.3) / 0.4, 0, 1))).toFixed(2),
            (36.5 * ease(clamp((t - 0.55) / 0.3, 0, 1))).toFixed(1)
          ]);
        }
      };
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
    TX(svg, 40, 54, "Sutskever 2014: sequence to sequence", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two LSTMs — one reads, one writes — and reversing the input is worth 4 BLEU points.", { "font-size": 17, fill: C.sub });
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