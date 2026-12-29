/* Attention-based RNN for joint intent detection and slot filling
 * (Interspeech 2016, arXiv 1609.01454) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/attention-slu-interspeech2016.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 });
    return [r, t];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }

  /* ============ scene 1 — one utterance, two answers ============ */
  step("Spoken language understanding on ATIS: one utterance needs an intent (airfare) and a slot label per word (BIO tags). The word-to-label correspondence is explicit — that fact drives the whole design.",
    "Sections I-II: the two SLU tasks.",
    function (g) {
      TX(g, 60, 132, "One utterance, two answers", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 60, 156, "ATIS utterance (paper Figure 1):", { "font-size": 13, fill: C.dim });
      var words = ["first", "class", "fares", "from", "boston", "to", "denver"];
      var slots = ["B-class_type", "I-class_type", "O", "O", "B-fromloc", "O", "B-toloc"];
      var wrow = [], srow = [], ars = [], i;
      for (i = 0; i < 7; i++) {
        var x = 60 + i * 121;
        wrow.push(box(g, x, 170, 110, 40, words[i], C.ink, 14));
        srow.push(box(g, x, 250, 110, 34, slots[i], C.teal, 11.5));
        ars.push(arrow(g, x + 55, 212, x + 55, 246, C.dim));
      }
      var intent = box(g, 300, 330, 360, 44, "intent: airfare  (one label per utterance)", C.teal, 12.5);
      var note = TX(g, 60, 420, "Two tasks, one utterance. Classically: two models (a classifier + a labeler). This paper: one shared encoder.", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 7; i++) {
            var e = ease(clamp((t - 0.04 - i * 0.06) / 0.12, 0, 1));
            var j;
            for (j = 0; j < wrow[i].length; j++) wrow[i][j].setAttribute("opacity", e);
            var e2 = ease(clamp((t - 0.10 - i * 0.06) / 0.12, 0, 1));
            for (j = 0; j < srow[i].length; j++) srow[i][j].setAttribute("opacity", e2);
            for (j = 0; j < ars[i].length; j++) ars[i][j].setAttribute("opacity", e2);
          }
          var e3 = ease(clamp((t - 0.62) / 0.15, 0, 1));
          for (var k = 0; k < intent.length; k++) intent[k].setAttribute("opacity", e3);
          note.setAttribute("opacity", ease(clamp((t - 0.78) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — aligned inputs to the decoder ============ */
  step("Figure 2(b): the bidirectional encoder's state hᵢ is fed straight into the decoder at the aligned step — alignment given, not learned. Worth +14 F1 over variant (a), where the decoder only sees context vectors.",
    "Section 3.1, Figure 2: aligned-input encoder-decoder.",
    function (g) {
      TX(g, 60, 132, "Hand the decoder its alignment", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var words = ["from", "LA", "to", "Seattle"];
      var xs = [90, 210, 330, 450];
      var wrow = [], hrow = [], drow = [], lrow = [], ars = [], i;
      for (i = 0; i < 4; i++) {
        wrow.push(box(g, xs[i], 150, 100, 36, words[i], C.ink, 13));
        hrow.push(box(g, xs[i], 230, 100, 36, "h" + (i + 1), C.blue, 14));
        drow.push(box(g, xs[i], 330, 100, 44, "decoder step", C.orange, 11.5));
        ars.push(arrow(g, xs[i] + 50, 188, xs[i] + 50, 226, C.dim));
        ars.push(arrow(g, xs[i] + 50, 268, xs[i] + 50, 326, C.teal));
      }
      var labels = ["O", "FromLoc", "O", "ToLoc"];
      for (i = 0; i < 4; i++) {
        lrow.push(box(g, xs[i], 410, 100, 34, labels[i], C.sub, 12.5));
        ars.push(arrow(g, xs[i] + 50, 376, xs[i] + 50, 406, C.dim));
      }
      var alab = TX(g, 545, 300, "aligned h", { "font-size": 12.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      var chips = [
        box(g, 640, 150, 260, 52, "(a) only cᵢ   →  F1 81.64", C.red, 12.5),
        box(g, 640, 230, 260, 52, "(b) + aligned hᵢ  →  95.72", C.teal, 12.5),
        box(g, 640, 310, 260, 52, "(c) + attention  →  95.78", C.blue, 12.5)
      ];
      var note = TX(g, 60, 476, "The last backward encoder state also initializes the decoder (s₀), so the intent head gets a sentence summary.", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var e = ease(clamp((t - 0.04 - i * 0.08) / 0.14, 0, 1));
            var rows = [wrow[i], hrow[i], drow[i], lrow[i]], j, k;
            for (k = 0; k < rows.length; k++)
              for (j = 0; j < rows[k].length; j++) rows[k][j].setAttribute("opacity", e);
            var ea = ease(clamp((t - 0.10 - i * 0.08) / 0.12, 0, 1));
            for (j = 0; j < ars[i * 3].length; j++) ars[i * 3][j].setAttribute("opacity", ea);
            for (j = 0; j < ars[i * 3 + 1].length; j++) ars[i * 3 + 1][j].setAttribute("opacity", ea);
            for (j = 0; j < ars[i * 3 + 2].length; j++) ars[i * 3 + 2][j].setAttribute("opacity", ea);
          }
          alab.setAttribute("opacity", ease(clamp((t - 0.40) / 0.12, 0, 1)));
          for (var i = 0; i < 3; i++) {
            var e2 = ease(clamp((t - 0.45 - i * 0.10) / 0.14, 0, 1));
            for (var j = 0; j < chips[i].length; j++) chips[i][j].setAttribute("opacity", e2);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.80) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — Table 1 ablation ============ */
  step("Table 1: dropping the aligned inputs costs the encoder-decoder 14 F1 points; attention on top adds only +0.06. The single-pass BiRNN with attention nearly matches the encoder-decoder.",
    "Section 4.3, Table 1: slot-filling ablation.",
    function (g) {
      TX(g, 60, 132, "Slot F1 on ATIS (Table 1)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        { n: "enc-dec, no aligned inputs", v: 81.64, c: C.red },
        { n: "enc-dec, aligned", v: 95.72, c: C.blue },
        { n: "enc-dec, aligned + attn", v: 95.78, c: C.teal },
        { n: "BiRNN, no attention", v: 95.71, c: C.blue },
        { n: "BiRNN, + attention", v: 95.75, c: C.teal }
      ];
      function X(v) { return 280 + (v - 75) / 25 * 620; }
      var bars = [], i;
      var axis = S("path", { d: "M280 150 L280 380", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      for (i = 0; i < 5; i++) {
        var y = 160 + i * 46;
        var nl = TX(g, 60, y + 18, rows[i].n, { "font-size": 12.5, fill: C.sub, opacity: 0 });
        var r = S("rect", { x: 280, y: y, width: 0.001, height: 26, rx: 3, fill: rows[i].c, opacity: 0 }, g);
        var lb = TX(g, X(rows[i].v) + 8, y + 18, rows[i].v.toFixed(2), { "font-size": 11.5, "font-weight": 700, fill: rows[i].c, opacity: 0 });
        bars.push({ r: r, lb: lb, nl: nl, w: X(rows[i].v) - 280 });
      }
      var n1 = TX(g, 60, 404, "Alignment is worth +14 F1; attention adds +0.06 on top. Average runs: 79.66 vs 95.47 (Table 1).", { "font-size": 14, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 428, "Read: learning alignment yourself wastes a gift the task already gives; hard alignment + soft context wins.", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          axis.setAttribute("opacity", ease(clamp(t / 0.1, 0, 1)));
          for (var i = 0; i < 5; i++) {
            var b = bars[i];
            var e = ease(clamp((t - 0.06 - i * 0.09) / 0.30, 0, 1));
            b.nl.setAttribute("opacity", ease(clamp((t - 0.02 - i * 0.09) / 0.15, 0, 1)));
            b.r.setAttribute("opacity", 0.9);
            b.r.setAttribute("width", Math.max(b.w * e, 0.001));
            b.lb.setAttribute("opacity", ease(clamp((t - 0.30 - i * 0.09) / 0.12, 0, 1)));
          }
          n1.setAttribute("opacity", ease(clamp((t - 0.66) / 0.14, 0, 1)));
          n2.setAttribute("opacity", ease(clamp((t - 0.80) / 0.14, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — single-pass attention RNN ============ */
  step("Figure 3: one bidirectional pass; each label step sees the attention context cᵢ over all hidden states, and the intent head pools the same states. Reads the sentence once, not twice.",
    "Section 3.2, Figure 3: attention-based RNN.",
    function (g) {
      TX(g, 60, 132, "One pass, both tasks", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var words = ["from", "LA", "to", "Seattle"];
      var xs = [100, 230, 360, 490];
      var wrow = [], hrow = [], lrow = [], pool, chip, ars = [], i;
      for (i = 0; i < 4; i++) {
        wrow.push(box(g, xs[i], 150, 100, 32, words[i], C.ink, 12.5));
        hrow.push(box(g, xs[i], 210, 100, 36, "h" + (i + 1), C.blue, 14));
        ars.push(arrow(g, xs[i] + 50, 184, xs[i] + 50, 206, C.dim));
        if (i < 3) ars.push(arrow(g, xs[i] + 102, 228, xs[i] + 128, 228, C.dim));
      }
      pool = box(g, 100, 290, 490, 40, "attention context:  cᵢ = Σⱼ αᵢ,ⱼ hⱼ", C.teal, 12.5);
      for (i = 0; i < 4; i++) {
        ars.push(arrow(g, xs[i] + 50, 250, xs[i] + 50, 286, C.dim));
        ars.push(arrow(g, xs[i] + 50, 334, xs[i] + 50, 384, C.teal));
      }
      var labels = ["O", "FromLoc", "O", "ToLoc"];
      for (i = 0; i < 4; i++) lrow.push(box(g, xs[i], 390, 100, 40, labels[i], C.teal, 12.5));
      chip = box(g, 640, 290, 260, 44, "intent ← pooled h → airfare", C.blue, 12.5);
      ars.push(arrow(g, 594, 312, 636, 312, C.blue));
      var note = TX(g, 60, 476, "One pass over the words; intent reuses the same hidden states. Slot attention weights come out near-uniform (Figure 4).", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var e = ease(clamp((t - 0.02 - i * 0.05) / 0.12, 0, 1));
            var rows = [wrow[i], hrow[i]], j, k;
            for (k = 0; k < rows.length; k++)
              for (j = 0; j < rows[k].length; j++) rows[k][j].setAttribute("opacity", e);
          }
          var ep = ease(clamp((t - 0.30) / 0.12, 0, 1));
          for (var j = 0; j < pool.length; j++) pool[j].setAttribute("opacity", ep);
          for (var i = 0; i < ars.length; i++) {
            var ea = i === ars.length - 1
              ? ease(clamp((t - 0.72) / 0.12, 0, 1))
              : ease(clamp((t - 0.08 - i * 0.02) / 0.10, 0, 1));
            for (var j = 0; j < ars[i].length; j++) ars[i][j].setAttribute("opacity", ea);
          }
          for (var i = 0; i < 4; i++) {
            var el = ease(clamp((t - 0.55 - i * 0.04) / 0.12, 0, 1));
            for (var j = 0; j < lrow[i].length; j++) lrow[i][j].setAttribute("opacity", el);
          }
          var ec = ease(clamp((t - 0.72) / 0.12, 0, 1));
          for (var j = 0; j < chip.length; j++) chip[j].setAttribute("opacity", ec);
          note.setAttribute("opacity", ease(clamp((t - 0.84) / 0.14, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — joint training ============ */
  step("Table 4: sharing one encoder between the two decoders cuts intent error (2.02→1.57, 2.35→1.79) and raises slot F1 (95.78→95.87, 95.75→95.98). The two tasks help each other.",
    "Section 4.5, Table 4: joint training on ATIS.",
    function (g) {
      TX(g, 60, 132, "Joint training pays twice", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 160, 158, "intent error (%)  —  lower better", { "font-size": 12.5, fill: C.sub });
      TX(g, 560, 158, "slot F1  —  higher better", { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 712, y: 147, width: 12, height: 12, rx: 2, fill: C.blue }, g);
      TX(g, 730, 157, "indep", { "font-size": 11.5, fill: C.sub });
      S("rect", { x: 786, y: 147, width: 12, height: 12, rx: 2, fill: C.teal }, g);
      TX(g, 804, 157, "joint", { "font-size": 11.5, fill: C.sub });
      S("line", { x1: 490, y1: 146, x2: 490, y2: 300, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 30, 197, "enc-dec", { "font-size": 12, fill: C.sub });
      TX(g, 30, 267, "BiRNN", { "font-size": 12, fill: C.sub });
      TX(g, 500, 197, "enc-dec", { "font-size": 12, fill: C.sub });
      TX(g, 500, 267, "BiRNN", { "font-size": 12, fill: C.sub });
      function Xe(v) { return 160 + v / 5 * 280; }
      function Xf(v) { return 560 + (v - 95.5) / 0.75 * 320; }
      var rows = [
        { x: 160, y: 170, v: 2.02, X: Xe, c: C.blue, s: "2.02" },
        { x: 160, y: 194, v: 1.57, X: Xe, c: C.teal, s: "1.57" },
        { x: 160, y: 240, v: 2.35, X: Xe, c: C.blue, s: "2.35" },
        { x: 160, y: 264, v: 1.79, X: Xe, c: C.teal, s: "1.79" },
        { x: 560, y: 170, v: 95.78, X: Xf, c: C.blue, s: "95.78" },
        { x: 560, y: 194, v: 95.87, X: Xf, c: C.teal, s: "95.87" },
        { x: 560, y: 240, v: 95.75, X: Xf, c: C.blue, s: "95.75" },
        { x: 560, y: 264, v: 95.98, X: Xf, c: C.teal, s: "95.98" }
      ];
      var bars = [], i;
      for (i = 0; i < 8; i++) {
        var r = rows[i];
        var rect = S("rect", { x: r.x, y: r.y, width: 0.001, height: 20, rx: 3, fill: r.c, opacity: 0 }, g);
        var lb = TX(g, r.X(r.v) + 8, r.y + 15, r.s, { "font-size": 11, "font-weight": 700, fill: r.c, opacity: 0 });
        bars.push({ rect: rect, lb: lb, w: r.X(r.v) - r.x, r: r });
      }
      var n1 = TX(g, 60, 330, "Table 4: one shared encoder, two decoders, gradients from both tasks.", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 354, "Intent error: 2.02→1.57 (enc-dec), 2.35→1.79 (BiRNN); slot F1: +0.09 / +0.23.", { "font-size": 13, fill: C.dim, opacity: 0 });
      var n3 = TX(g, 60, 378, "Relative intent-error cut for BiRNN: 0.56 points (23.8%).", { "font-size": 13, fill: C.dim, opacity: 0 });
      var counters = makeCounters(g, [
        { x: 160, c: C.teal, label: "joint intent error, BiRNN (Table 4)" },
        { x: 480, c: C.teal, label: "joint slot F1, BiRNN (Table 4)" },
        { x: 800, c: C.blue, label: "error cut vs independent (pts)" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 8; i++) {
            var b = bars[i];
            var e = ease(clamp((t - 0.04 - i * 0.045) / 0.28, 0, 1));
            b.rect.setAttribute("opacity", 0.9);
            b.rect.setAttribute("width", Math.max(b.w * e, 0.001));
            b.lb.setAttribute("opacity", ease(clamp((t - 0.30 - i * 0.035) / 0.12, 0, 1)));
          }
          n1.setAttribute("opacity", ease(clamp((t - 0.62) / 0.12, 0, 1)));
          n2.setAttribute("opacity", ease(clamp((t - 0.72) / 0.12, 0, 1)));
          n3.setAttribute("opacity", ease(clamp((t - 0.80) / 0.12, 0, 1)));
          var ec = ease(clamp((t - 0.86) / 0.12, 0, 1));
          counters.set(["1.79%", "95.98", "0.56"]);
          counters.hide(ec);
        }
      };
    });

  /* ============ scene 6 — headline result ============ */
  step("Tables 2-3: previous best was 3.02% intent error and 95.66 F1; the attention models reach 2.02% and 95.78 — and joint training pushes to 1.79% / 95.98.",
    "Tables 2-4: ATIS state of the art, 2016.",
    function (g) {
      TX(g, 60, 132, "ATIS 2016: intent error, lower is better", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        { n: "Recursive NN", v: 4.60, c: C.dim },
        { n: "Boosting", v: 4.38, c: C.dim },
        { n: "Boosting + simplified", v: 3.02, c: C.blue },
        { n: "Attention BiRNN", v: 2.35, c: C.teal },
        { n: "Attention Enc-Dec", v: 2.02, c: C.teal }
      ];
      function X(v) { return 300 + v / 5 * 560; }
      var bars = [], i;
      S("path", { d: "M300 146 L300 320", stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i <= 5; i++) {
        S("line", { x1: 300 + i * 112, y1: 320, x2: 300 + i * 112, y2: 326, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 300 + i * 112, 342, String(i), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      for (i = 0; i < 5; i++) {
        var y = 150 + i * 34;
        var col = rows[i].c;
        TX(g, 292, y + 16, rows[i].n, { "font-size": 12.5, fill: col === C.dim ? C.sub : col, "text-anchor": "end" });
        var r = S("rect", { x: 300, y: y, width: 0.001, height: 22, rx: 3, fill: col, opacity: 0 }, g);
        var lb = TX(g, X(rows[i].v) + 8, y + 16, rows[i].v.toFixed(2), { "font-size": 11.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, opacity: 0 });
        bars.push({ r: r, lb: lb, w: X(rows[i].v) - 300 });
      }
      var strip = box(g, 120, 368, 760, 32, "Joint model: 1.79% intent error + 95.98 slot F1 — best of both tasks from one model.", C.teal, 12.5);
      var counters = makeCounters(g, [
        { x: 160, c: C.teal, label: "intent error, indep (Table 3)" },
        { x: 480, c: C.teal, label: "slot F1, indep (Table 2)" },
        { x: 780, c: C.teal, label: "slot F1, joint (Table 4)" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 5; i++) {
            var b = bars[i];
            var e = ease(clamp((t - 0.04 - i * 0.06) / 0.30, 0, 1));
            b.r.setAttribute("opacity", 0.9);
            b.r.setAttribute("width", Math.max(b.w * e, 0.001));
            b.lb.setAttribute("opacity", ease(clamp((t - 0.30 - i * 0.05) / 0.12, 0, 1)));
          }
          var es = ease(clamp((t - 0.62) / 0.14, 0, 1));
          for (var j = 0; j < strip.length; j++) strip[j].setAttribute("opacity", es);
          var ec = ease(clamp((t - 0.74) / 0.12, 0, 1));
          counters.set(["2.02%", "95.78", "95.98"]);
          counters.hide(ec);
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Attention RNNs for joint intent + slots", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Explicit word-to-label alignment + attention + joint training = the 2016 state of the art on ATIS.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();