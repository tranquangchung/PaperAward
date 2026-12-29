/* albert-iclr2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js and assets/anim/bert-naacl2019.js.
 * Usage: <script src="assets/anim/albert-iclr2020.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — factorized embedding ============ */
  step("Factor the word table: 30,000 x 128, then 128 x H — never one 30,000 x H table.",
    "at H = 1024 the table drops from 30,720,000 to 3,971,072 numbers — about 7.7x smaller",
    function (g) {
      TX(g, 60, 132, "BERT-large: one tied table", { "font-size": 17, "font-weight": 700, fill: C.red });
      S("rect", { x: 60, y: 150, width: 320, height: 180, rx: 8, fill: "#1a222c", stroke: C.red }, g);
      var i, gl = [];
      for (i = 1; i < 10; i++) gl.push(S("line", { x1: 60 + i * 32, y1: 150, x2: 60 + i * 32, y2: 330, stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      for (i = 1; i < 5; i++) gl.push(S("line", { x1: 60, y1: 150 + i * 36, x2: 380, y2: 150 + i * 36, stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      var tBig = TX(g, 220, 234, "30,000 × 1024", { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var sBig = TX(g, 220, 264, "embedding size E tied to hidden size H", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 220, 372, "30,720,000 numbers", { "font-size": 18, "font-weight": 700, "text-anchor": "middle", fill: C.red });

      TX(g, 520, 132, "ALBERT: two thin matrices", { "font-size": 17, "font-weight": 700, fill: C.teal });
      var m1 = S("rect", { x: 520, y: 150, width: 0, height: 180, rx: 6, fill: "#12352c", stroke: C.teal }, g);
      var plus = TX(g, 622, 248, "+", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var m2 = S("rect", { x: 650, y: 195, width: 0, height: 110, rx: 6, fill: "#12352c", stroke: C.teal }, g);
      var t1 = TX(g, 555, 352, "30,000 × 128", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var t2 = TX(g, 760, 255, "128 × 1024", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 700, 372, "3,971,072 numbers", { "font-size": 18, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var ratio = TX(g, 480, 404, "≈ 7.7× fewer numbers, and H can now grow to 4096 for free", { "font-size": 15, "text-anchor": "middle", fill: C.dim, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "BERT-large word table" },
        { x: 480, c: C.teal, label: "ALBERT word table" },
        { x: 780, c: C.orange, label: "smaller by" }
      ]);
      return {
        update: function (t) {
          var e1 = clamp(t * 3, 0, 1), e2 = clamp(t * 3 - 1, 0, 1), e3 = clamp(t * 3 - 2, 0, 1);
          for (i = 0; i < gl.length; i++) gl[i].setAttribute("opacity", e1 * 0.9);
          tBig.setAttribute("opacity", e1); sBig.setAttribute("opacity", e1);
          m1.setAttribute("width", 70 * e2);
          plus.setAttribute("opacity", e2);
          m2.setAttribute("width", 220 * e3);
          t1.setAttribute("opacity", e2); t2.setAttribute("opacity", e3);
          ratio.setAttribute("opacity", e3);
          ctr.set(["30.7M", (397.1 * ease(e3)).toFixed(0) + "K", "7.7×"]);
          if (e3 >= 1) ctr.set(["30.7M", "4.0M", "7.7×"]);
        }
      };
    });

  /* ============ scene 2 — cross-layer sharing ============ */
  step("All layers run the SAME block of weights: depth stops costing parameters.",
    "Figure 1: layer-to-layer L2 stays smooth near 4 for ALBERT, but jumps and spikes to 16 for BERT-large",
    function (g) {
      TX(g, 60, 128, "BERT: L different blocks", { "font-size": 16, "font-weight": 700, fill: C.red });
      var cols = [C.red, C.orange, C.blue, C.purple], i, blocks = [];
      for (i = 0; i < 8; i++) {
        blocks.push(S("rect", { x: 60, y: 146 + i * 30, width: 200, height: 24, rx: 5, fill: cols[i % 4], opacity: 0 }, g));
      }
      TX(g, 60, 408, "every layer stores its own weights", { "font-size": 14, fill: C.dim });

      TX(g, 400, 128, "ALBERT: one shared block", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var loopTx = TX(g, 520, 172, "run the same weights L times", { "font-size": 14, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var arcs = [];
      for (i = 0; i < 3; i++) {
        arcs.push(S("path", {
          d: "M" + (445 + i * 50) + " 200 Q" + (470 + i * 50) + " 182 " + (495 + i * 50) + " 200",
          stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0
        }, g));
      }
      S("rect", { x: 430, y: 204, width: 180, height: 60, rx: 8, fill: "#12352c", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 520, 230, "shared block", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 520, 252, "attention + feed-forward", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 520, 300, "L layers, one copy of the weights", { "font-size": 14, "text-anchor": "middle", fill: C.dim });

      /* mini Figure 1 plot */
      TX(g, 660, 128, "layer-to-layer L2 distance (Fig 1)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      S("line", { x1: 660, y1: 340, x2: 920, y2: 340, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 660, y1: 140, x2: 660, y2: 340, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 652, 148, "16", { "font-size": 12, "text-anchor": "end", fill: C.dim });
      TX(g, 652, 244, "8", { "font-size": 12, "text-anchor": "end", fill: C.dim });
      TX(g, 652, 344, "0", { "font-size": 12, "text-anchor": "end", fill: C.dim });
      var bertL2 = [3, 9, 5, 12, 6, 14, 7, 4, 11, 6, 13, 8, 5, 10, 15, 7, 12, 6, 9, 14, 8, 5, 16, 6];
      var alL2 = [4, 3.6, 4.2, 3.8, 4.1, 3.9, 4.3, 3.7, 4.0, 4.2, 3.8, 4.1, 3.9, 4.0, 4.2, 3.8, 4.1, 3.9, 4.0, 4.1, 3.9, 4.0, 4.2, 3.8];
      function poly(vals) {
        var d = "", i2;
        for (i2 = 0; i2 < vals.length; i2++) {
          d += (i2 ? " L" : "M") + (660 + i2 * (260 / 23)).toFixed(1) + " " + (340 - vals[i2] / 16 * 200).toFixed(1);
        }
        return d;
      }
      var pB = S("path", { d: poly(bertL2), stroke: C.red, "stroke-width": 2, fill: "none", "stroke-dasharray": 2000, "stroke-dashoffset": 2000 }, g);
      var pA = S("path", { d: poly(alL2), stroke: C.teal, "stroke-width": 2, fill: "none", "stroke-dasharray": 2000, "stroke-dashoffset": 2000 }, g);
      TX(g, 668, 366, "red: BERT-large · teal: ALBERT-large", { "font-size": 13, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "BERT-large L2 peak" },
        { x: 480, c: C.teal, label: "ALBERT-large L2" },
        { x: 780, c: C.orange, label: "blocks stored (ALBERT)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < blocks.length; i++) blocks[i].setAttribute("opacity", clamp(e * 10 - i, 0, 1) * 0.85);
          loopTx.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          for (i = 0; i < arcs.length; i++) arcs[i].setAttribute("opacity", clamp(e * 3 - 1 - i * 0.2, 0, 1));
          pB.setAttribute("stroke-dashoffset", 2000 * (1 - clamp(e * 2, 0, 1)));
          pA.setAttribute("stroke-dashoffset", 2000 * (1 - clamp(e * 2 - 0.6, 0, 1)));
          ctr.set(["16", "≈ 4", "1"]);
        }
      };
    });

  /* ============ scene 3 — n-gram masking ============ */
  step("Mask whole phrases: n-gram spans of up to 3 words, like \u201cWhite House correspondents\u201d.",
    "span length n is drawn with probability proportional to 1/n over n = 1, 2, 3 (paper section 3.1)",
    function (g) {
      var toks = ["The", "White", "House", "correspondents", "resigned", "yesterday", "."];
      var els = [], i;
      /* span bracket over tokens 1..3 */
      var br = S("path", {
        d: "M172 140 L172 132 L538 132 L538 140", stroke: C.orange, "stroke-width": 2, fill: "none", opacity: 0
      }, g);
      var brTx = TX(g, 355, 122, "one 3-gram span (max n = 3)", { "font-size": 14, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      for (i = 0; i < toks.length; i++) {
        var x = 50 + i * 122, masked = i >= 1 && i <= 3;
        els.push(S("rect", { x: x, y: 152, width: 112, height: 44, rx: 8, fill: masked ? C.orange : "#1a222c", stroke: masked ? C.orange : C.line, opacity: 0 }, g));
        els.push(TX(g, x + 56, 180, masked ? "[MASK]" : toks[i], {
          "font-size": masked ? 14 : 15, "text-anchor": "middle",
          fill: masked ? "#0e1217" : (toks[i] === "." ? C.dim : C.sub),
          "font-weight": masked ? 700 : 400, opacity: 0
        }));
      }
      TX(g, 50, 232, "BERT masks single tokens; ALBERT masks n-gram spans of complete words", { "font-size": 14, fill: C.dim });

      /* p(n) distribution */
      TX(g, 50, 280, "which span lengths get drawn?  p(n) ∝ 1/n", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rows = [["n = 1", 6 / 11, "6/11 ≈ 54.5%", C.teal], ["n = 2", 3 / 11, "3/11 ≈ 27.3%", C.blue], ["n = 3", 2 / 11, "2/11 ≈ 18.2%", C.orange]];
      var bars = [], labs = [];
      for (i = 0; i < 3; i++) {
        TX(g, 50, 322 + i * 40, rows[i][0], { "font-size": 16, fill: C.sub });
        bars.push(S("rect", { x: 130, y: 306 + i * 40, width: 0, height: 20, rx: 5, fill: rows[i][3] }, g));
        labs.push(TX(g, 138, 321 + i * 40, rows[i][2], { "font-size": 14, "font-weight": 700, fill: rows[i][3], opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "max span" },
        { x: 480, c: C.orange, label: "most common span" },
        { x: 780, c: C.blue, label: "WordPiece vocab" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < els.length; i2++) els[i2].setAttribute("opacity", clamp(e * 16 - i2, 0, 1));
          br.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          brTx.setAttribute("opacity", clamp(e * 4 - 2.5, 0, 1));
          for (i2 = 0; i2 < 3; i2++) {
            var p = clamp(e * 3 - 1 - i2 * 0.4, 0, 1);
            bars[i2].setAttribute("width", rows[i2][1] * 620 * p);
            labs[i2].setAttribute("x", 138 + rows[i2][1] * 620 * p);
            labs[i2].setAttribute("opacity", p);
          }
          ctr.set(["3 words", "1-gram", fmt(30000)]);
        }
      };
    });

  /* ============ scene 4 — sentence-order prediction ============ */
  step("SOP: given two consecutive segments, pick the true order over the swapped pair.",
    "negatives come from the SAME document, so only discourse flow helps — NSP-trained models score 52.0% here",
    function (g) {
      TX(g, 60, 136, "positive: the true order", { "font-size": 16, "font-weight": 700, fill: C.teal });
      S("rect", { x: 60, y: 150, width: 300, height: 52, rx: 8, fill: "#12352c", stroke: C.teal }, g);
      TX(g, 210, 182, "Segment A", { "font-size": 16, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      S("rect", { x: 400, y: 150, width: 300, height: 52, rx: 8, fill: "#12352c", stroke: C.teal }, g);
      TX(g, 550, 182, "Segment B", { "font-size": 16, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      TX(g, 730, 182, "✔ the story flows", { "font-size": 16, fill: C.teal });
      var l1 = TX(g, 60, 236, "toy: P(true) = 0.9  →  loss = −log 0.9 = 0.105", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });

      TX(g, 60, 278, "negative: same segments, swapped", { "font-size": 16, "font-weight": 700, fill: C.red });
      var swapArc = S("path", { d: "M210 300 Q380 262 550 300", stroke: C.orange, "stroke-width": 2, fill: "none", "stroke-dasharray": 6, "stroke-dashoffset": 0, opacity: 0 }, g);
      var swapTx = TX(g, 380, 297, "swap", { "font-size": 14, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      S("rect", { x: 60, y: 306, width: 300, height: 52, rx: 8, fill: "#1a222c", stroke: C.red }, g);
      TX(g, 210, 338, "Segment B", { "font-size": 16, "text-anchor": "middle", fill: C.sub, "font-weight": 700 });
      S("rect", { x: 400, y: 306, width: 300, height: 52, rx: 8, fill: "#1a222c", stroke: C.red }, g);
      TX(g, 550, 338, "Segment A", { "font-size": 16, "text-anchor": "middle", fill: C.sub, "font-weight": 700 });
      TX(g, 730, 338, "✘ same topic, wrong flow", { "font-size": 16, fill: C.red });
      var l2 = TX(g, 60, 390, "at chance: P = 0.5  →  loss = 0.693", { "font-size": 16, fill: C.sub, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "loss when P = 0.9" },
        { x: 480, c: C.red, label: "loss at chance" },
        { x: 780, c: C.orange, label: "NSP model on SOP task" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          l1.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          swapArc.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1) * 0.9);
          swapTx.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          l2.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["0.105", "0.693", "52.0%"]);
        }
      };
    });

  /* ============ scene 5 — fewer parameters, better scores ============ */
  step("Fewer parameters, better scores: ALBERT-xxlarge beats BERT-large with less memory.",
    "dev average after the same 125k steps (Table 2): BERT-large 85.2 · xxlarge 88.7 · large 82.4 at 1.7× speed",
    function (g) {
      var rows = [
        ["BERT-large · 334M", 334, "85.2", C.grey],
        ["ALBERT-xxlarge · 235M", 235, "88.7", C.blue],
        ["ALBERT-large · 18M", 18, "82.4", C.teal]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < 3; i++) {
        TX(g, 40, 172 + i * 56, rows[i][0], { "font-size": 16, fill: C.sub });
        bars.push(S("rect", { x: 250, y: 156 + i * 56, width: 0, height: 22, rx: 5, fill: rows[i][3] }, g));
        labs.push(TX(g, 258, 173 + i * 56, rows[i][2], { "font-size": 16, "font-weight": 700, fill: rows[i][3], opacity: 0 }));
      }
      TX(g, 250, 344, "bar length = parameters · number = dev Avg (same 125k steps)", { "font-size": 14, fill: C.dim });
      var msg = TX(g, 250, 374, "xxlarge: ~30% fewer parameters than BERT-large, yet +3.5 dev Avg", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
      var msg2 = TX(g, 250, 402, "and ALBERT-large trains ~1.7× faster per step than BERT-large", { "font-size": 15, fill: C.dim, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "xxlarge parameters" },
        { x: 480, c: C.teal, label: "xxlarge dev Avg" },
        { x: 780, c: C.orange, label: "large parameters" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 3; i++) {
            var p = clamp(e * 4 - i * 0.7, 0, 1);
            var w = Math.max(rows[i][1] * 1.6 * p, rows[i][1] > 50 ? 0 : 8);
            bars[i].setAttribute("width", w);
            labs[i].setAttribute("x", 258 + w);
            labs[i].setAttribute("opacity", clamp(p * 2 - 0.6, 0, 1));
          }
          msg.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          msg2.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["235M", "88.7", "18M"]);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("New state of the art in 2019: GLUE 89.4, SQuAD 2.0 F1 92.2, RACE 89.4.",
    "test set — ALBERT-xxlarge ensemble vs the published best systems (Tables 9–10)",
    function (g) {
      TX(g, 40, 120, "grey = RoBERTa (not the best earlier entry) · teal = ALBERT ensemble", { "font-size": 14, fill: C.dim });
      var groups = [
        ["GLUE avg", 88.5, 89.4],
        ["SQuAD 2.0 F1", 89.8, 92.2],
        ["RACE acc", 83.2, 89.4]
      ];
      var base = 372, bars = [], vals = [], i;
      for (i = 0; i < 3; i++) {
        var cx = 200 + i * 280;
        var h1 = (groups[i][1] - 80) * 11, h2 = (groups[i][2] - 80) * 11;
        bars.push(S("rect", { x: cx - 70, y: base, width: 60, height: 0, rx: 4, fill: C.grey }, g));
        bars.push(S("rect", { x: cx + 10, y: base, width: 60, height: 0, rx: 4, fill: C.teal }, g));
        vals.push(TX(g, cx - 40, base - h1 - 8, groups[i][1].toFixed(1), { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
        vals.push(TX(g, cx + 40, base - h2 - 8, groups[i][2].toFixed(1), { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 }));
        TX(g, cx, 398, groups[i][0], { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      }
      bars[0]._h = (groups[0][1] - 80) * 11; bars[1]._h = (groups[0][2] - 80) * 11;
      bars[2]._h = (groups[1][1] - 80) * 11; bars[3]._h = (groups[1][2] - 80) * 11;
      bars[4]._h = (groups[2][1] - 80) * 11; bars[5]._h = (groups[2][2] - 80) * 11;

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "GLUE test avg" },
        { x: 480, c: C.teal, label: "SQuAD 2.0 test F1" },
        { x: 780, c: C.teal, label: "RACE test acc" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 6; i++) {
            var p = clamp(e * 4 - Math.floor(i / 2) * 0.6, 0, 1);
            bars[i].setAttribute("height", bars[i]._h * p);
            bars[i].setAttribute("y", base - bars[i]._h * p);
            vals[i].setAttribute("opacity", clamp(p * 2 - 0.7, 0, 1));
          }
          ctr.set(["89.4", "92.2", "89.4"]);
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
    TX(svg, 40, 54, "How ALBERT makes BERT smaller and better", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Factor the word table, share one layer everywhere, judge segment order \u2014 far fewer parameters, new records.", { "font-size": 17, fill: C.sub });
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