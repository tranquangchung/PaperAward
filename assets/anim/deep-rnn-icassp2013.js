/* Speech Recognition with Deep Recurrent Neural Networks (Graves, Mohamed, Hinton - ICASSP 2013).
 * Deep bidirectional LSTMs + CTC (+ RNN transducer head, from prior work) trained end-to-end on TIMIT:
 * 17.7% phoneme error rate. Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/deep-rnn-icassp2013.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* arrow: line from (x1,y1) to (x2,y2) with a small head at the end */
  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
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

  /* ============ scene 1 — the alignment problem ============ */
  step("Old systems needed a forced alignment before training could start - and the aligner could be wrong.",
    "Chicken and egg: frame-level targets need an alignment, and the alignment needs a model. CTC replaces it.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 118, "T acoustic frames (each 123-dim: 40 mel + energy + derivatives)", { "font-size": 13, fill: C.sub, opacity: 0 }));
      for (k = 0; k < 14; k++) {
        var hot = (k === 5 || k === 8);
        els.push(S("rect", { x: 80 + k * 58, y: 130, width: 50, height: 40, rx: 4, fill: hot ? "#231b12" : "#141b23", stroke: hot ? C.orange : C.line, opacity: 0 }, g));
      }
      els.push(TX(g, 80, 300, "U target phonemes (the alignment between them is never given)", { "font-size": 13, fill: C.sub, opacity: 0 }));
      var phones = ["ah", "p", "aa"], j;
      for (j = 0; j < 3; j++) {
        els.push(S("rect", { x: 200 + j * 220, y: 320, width: 120, height: 40, rx: 4, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
        els.push(TX(g, 260 + j * 220, 346, phones[j], { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 }));
      }
      var links = [[395, 260], [395, 480], [569, 480], [569, 700]];
      for (j = 0; j < links.length; j++) {
        els.push(S("line", { x1: links[j][0], y1: 172, x2: links[j][1], y2: 318, stroke: C.orange, "stroke-width": 1.2, "stroke-dasharray": "5 5", opacity: 0 }, g));
      }
      els.push(S("rect", { x: 328, y: 234, width: 304, height: 26, rx: 4, fill: C.bg, opacity: 0 }, g));
      els.push(TX(g, 480, 252, "which phone owns frame t?", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 }));
      els.push(TX(g, 480, 398, "Old fix: a forced aligner (often wrong). This paper: CTC scores ALL alignments at once.", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "alignments the old pipeline could use" },
        { x: 660, c: C.teal, label: "alignments CTC scores instead" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["one", "all"]);
        }
      };
    });

  /* ============ scene 2 — bidirectional passes ============ */
  step("A bidirectional LSTM reads the utterance forwards and backwards, so every frame is classified with full context.",
    "Eq. 10: y(t) adds the forward and backward states through learned matrices plus a bias.",
    function (g) {
      var els = [], xs = [280, 480, 680], k;
      var rowLab = [["Outputs", 146], ["Forward layer", 246], ["Backward layer", 326], ["Inputs", 392]];
      for (k = 0; k < rowLab.length; k++) {
        els.push(TX(g, 150, rowLab[k][1], rowLab[k][0], { "font-size": 13, "text-anchor": "end", fill: C.dim, opacity: 0 }));
      }
      var outs = ["y(t-1)", "y(t)", "y(t+1)"], ins = ["x(t-1)", "x(t)", "x(t+1)"];
      for (k = 0; k < 3; k++) {
        els.push(TX(g, xs[k], 146, outs[k], { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 }));
        els.push(TX(g, xs[k], 394, ins[k], { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 }));
        els.push(S("circle", { cx: xs[k], cy: 240, r: 20, fill: "#12211d", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
        els.push(TX(g, xs[k], 245, "h→", { "font-size": 12, "text-anchor": "middle", fill: C.teal, opacity: 0 }));
        els.push(S("circle", { cx: xs[k], cy: 320, r: 20, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
        els.push(TX(g, xs[k], 325, "h←", { "font-size": 12, "text-anchor": "middle", fill: C.blue, opacity: 0 }));
        /* input feeds backward layer (solid) and forward layer (dashed, around the left) */
        els.push(S("line", { x1: xs[k], y1: 374, x2: xs[k], y2: 344, stroke: C.sub, "stroke-width": 1.4, opacity: 0 }, g));
        els.push(S("line", { x1: xs[k] - 28, y1: 372, x2: xs[k] - 25, y2: 264, stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "4 4", opacity: 0 }, g));
        /* forward -> output, backward -> output (curved around the right) */
        els.push(S("line", { x1: xs[k], y1: 218, x2: xs[k], y2: 158, stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
        els.push(S("path", { d: "M" + xs[k] + ",298 Q" + (xs[k] + 46) + ",230 " + xs[k] + ",158", fill: "none", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      }
      /* chains */
      els = els.concat(ARW(g, 302, 240, 452, 240, C.teal));
      els = els.concat(ARW(g, 502, 240, 652, 240, C.teal));
      els = els.concat(ARW(g, 658, 320, 508, 320, C.blue));
      els = els.concat(ARW(g, 458, 320, 308, 320, C.blue));
      var ann = [
        TX(g, 780, 200, "Eq. 10:", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }),
        TX(g, 780, 224, "y(t) fuses both", { "font-size": 14, fill: C.sub, opacity: 0 }),
        TX(g, 780, 244, "directions:", { "font-size": 14, fill: C.sub, opacity: 0 }),
        TX(g, 780, 288, "3L bidir: 18.6%", { "font-size": 14, fill: C.teal, opacity: 0 }),
        TX(g, 780, 310, "3L uni:   19.6%", { "font-size": 14, fill: C.dim, opacity: 0 })
      ];
      els = els.concat(ann);
      var ctr = makeCounters(g, [
        { x: 340, c: C.blue, label: "directions of context per frame" },
        { x: 680, c: C.teal, label: "of the utterance every output sees" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["2", "all"]);
        }
      };
    });
  /* ============ scene 3 — the LSTM cell ============ */
  step("Inside each unit: an LSTM cell guards its memory with input, forget and output gates.",
    "Eqs. 3-7: i_t, f_t, o_t are sigmoids in (0,1); cell-to-gate weight matrices are diagonal, so 3 gates fit one cell.",
    function (g) {
      var els = [], k;
      els.push(S("rect", { x: 160, y: 120, width: 660, height: 250, rx: 10, fill: "#10161d", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 490, 148, "one LSTM unit (paper Fig. 1)", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      /* conveyor */
      els = els.concat(ARW(g, 190, 260, 790, 260, C.teal));
      els.push(TX(g, 192, 244, "cell state  c", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 }));
      els.push(TX(g, 800, 265, "h(t)", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      /* gates */
      var gates = [["i(t)", 330, "input"], ["f(t)", 510, "forget"], ["o(t)", 720, "output"]];
      for (k = 0; k < 3; k++) {
        els.push(TX(g, gates[k][1], 176, gates[k][2], { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
        els.push(S("circle", { cx: gates[k][1], cy: 208, r: 18, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
        els.push(TX(g, gates[k][1], 213, gates[k][0], { "font-size": 12, "text-anchor": "middle", fill: C.blue, opacity: 0 }));
      }
      /* f gate multiplies the conveyor, o gate multiplies before h(t), i gate writes via tanh */
      els = els.concat(ARW(g, 510, 228, 510, 246, C.blue));
      els = els.concat(ARW(g, 720, 228, 720, 246, C.blue));
      els = els.concat(ARW(g, 330, 228, 600, 330, C.blue, true));
      els.push(S("circle", { cx: 620, cy: 348, r: 18, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(TX(g, 620, 353, "tanh", { "font-size": 11, "text-anchor": "middle", fill: C.orange, opacity: 0 }));
      els = els.concat(ARW(g, 620, 328, 620, 278, C.orange));
      /* input context */
      els.push(S("rect", { x: 190, y: 330, width: 130, height: 34, rx: 4, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 255, 352, "x(t), h(t-1)", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      els = els.concat(ARW(g, 324, 348, 598, 348, C.sub, true));
      els.push(TX(g, 480, 400, "gates are sigmoids in (0,1): 0 = erase, 1 = write - memory survives hundreds of steps", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "sigmoid gates guarding one memory" },
        { x: 660, c: C.teal, label: "PER: tanh cell -> LSTM cell (3 levels)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["3", "37.6% -> 18.6%"]);
        }
      };
    });

  /* ============ scene 4 — depth stacking ============ */
  step("Stacking is the big win: five 250-unit levels beat one 622-unit layer on TIMIT.",
    "Eqs. 11-12: level n reads level n-1 (h0 = x); only the top level emits logits over K+1 = 62 symbols.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 290, 116, "the deep stack", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      var bars = [
        ["level 5: 250 LSTM units  (18.4% PER)", C.teal],
        ["level 4: 250 LSTM units", C.blue],
        ["level 3: 250 LSTM units  (18.6% PER)", C.blue],
        ["level 2: 250 LSTM units  (21.0% PER)", "#3d6d99"],
        ["level 1: 250 LSTM units  (23.9% PER)", "#2c4a68"],
        ["input: 123-dim features  (h0 = x)", "#141b23"]
      ];
      for (k = 0; k < 6; k++) {
        els.push(S("rect", { x: 100, y: 130 + k * 46, width: 380, height: 34, rx: 5, fill: bars[k][1], stroke: k === 5 ? C.line : "none", opacity: 0 }, g));
        els.push(TX(g, 116, 152 + k * 46, bars[k][0], { "font-size": 13, fill: k === 5 ? C.sub : C.ink, opacity: 0 }));
      }
      els = els.concat(ARW(g, 62, 356, 62, 140, C.sub));
      /* PER vs depth mini chart */
      els.push(TX(g, 740, 116, "TIMIT PER vs depth (250 units)", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      var data = [["1L", 23.9], ["2L", 21.0], ["3L", 18.6], ["5L", 18.4]];
      for (k = 0; k < 4; k++) {
        var h = (25 - data[k][1]) * 9;
        els.push(S("rect", { x: 640 + k * 56, y: 380 - h, width: 36, height: h, rx: 3, fill: k === 3 ? C.teal : C.blue, opacity: 0 }, g));
        els.push(TX(g, 658 + k * 56, 372 - h, data[k][1].toFixed(1), { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 }));
        els.push(TX(g, 658 + k * 56, 400, data[k][0], { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      }
      els.push(S("line", { x1: 630, y1: 380, x2: 880, y2: 380, stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 754, 152, "width can't do it:", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      els.push(TX(g, 754, 174, "1 level, 622 units = 23.0%", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(TX(g, 290, 430, "depth first appears here in speech - 23.9% -> 18.4%", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
        }
      };
    });
  /* ============ scene 5 — CTC sums alignments ============ */
  step("CTC training: every frame votes; all voting patterns that collapse to the target are scored together.",
    "Loss = -log of the summed probability of every alignment path that collapses to the target.",
    function (g) {
      var els = [], k, j;
      els.push(TX(g, 480, 120, "Target:  a a      (each frame may also vote for blank)", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 }));
      var rows = [
        ["a", "", "", "a", "a a", true],
        ["a", "a", "", "a", "a a", true],
        ["a", "a", "a", "a", "a", false]
      ];
      for (j = 0; j < 3; j++) {
        var y = 160 + j * 72, ok = rows[j][5];
        els.push(TX(g, 120, y + 26, "path " + (j + 1), { "font-size": 13, fill: C.dim, opacity: 0 }));
        for (k = 0; k < 4; k++) {
          var sym = rows[j][k] === "" ? "∅" : rows[j][k];
          els.push(S("rect", { x: 200 + k * 62, y: y, width: 54, height: 36, rx: 4, fill: ok ? "#12211d" : "#231218", stroke: ok ? C.teal : C.red, opacity: 0 }, g));
          els.push(TX(g, 227 + k * 62, y + 24, sym, { "font-size": 14, "text-anchor": "middle", "font-weight": 700, fill: ok ? C.ink : C.red, opacity: 0 }));
        }
        els = els.concat(ARW(g, 462, y + 18, 520, y + 18, ok ? C.teal : C.red));
        els.push(S("rect", { x: 530, y: y, width: 90, height: 36, rx: 4, fill: "#141b23", stroke: ok ? C.teal : C.red, opacity: 0 }, g));
        els.push(TX(g, 575, y + 24, rows[j][4], { "font-size": 15, "text-anchor": "middle", "font-weight": 700, fill: ok ? C.ink : C.dim, opacity: 0 }));
        els.push(TX(g, 650, y + 25, ok ? "counts" : "wrong", { "font-size": 14, "font-weight": 700, fill: ok ? C.teal : C.red, opacity: 0 }));
      }
      els.push(TX(g, 480, 396, "blank drops out, repeats merge; paths 1 and 2 both collapse to 'a a' - both add to Pr(target|x).", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "pre-aligned training targets CTC needs" },
        { x: 680, c: C.blue, label: "phonemes scored per example (TIMIT)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["0", "39"]);
        }
      };
    });

  /* ============ scene 6 — Table 1 headline ============ */
  step("The headline: depth + LSTM + CTC + a pretrained transducer head - 17.7% phoneme error on TIMIT.",
    "Table 1: phoneme error rate, TIMIT core test set (24 speakers). Lower is better.",
    function (g) {
      var els = [], k;
      var rows = [
        ["3L 500H tanh, CTC", 37.6, C.dim],
        ["1L 250H, CTC", 23.9, C.dim],
        ["3L 250H, CTC", 18.6, C.blue],
        ["5L 250H, CTC", 18.4, C.blue],
        ["3L 250H, pretrained transducer", 17.7, C.teal]
      ];
      for (k = 0; k < rows.length; k++) {
        var y = 138 + k * 44;
        els.push(TX(g, 300, y + 19, rows[k][0], { "font-size": 14, "text-anchor": "end", fill: rows[k][2], opacity: 0 }));
        els.push(S("rect", { x: 312, y: y, width: rows[k][1] * 13.2, height: 26, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 312 + rows[k][1] * 13.2 + 10, y + 19, rows[k][1].toFixed(1) + "%", { "font-size": 15, "font-weight": 800, fill: rows[k][2], opacity: 0 }));
      }
      els.push(TX(g, 480, 398, "TIMIT core test set, 24 speakers - each experiment run once.", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      var ctr = makeCounters(g, [
        { x: 280, c: C.teal, label: "best PER: pretrained transducer (17.7%)" },
        { x: 700, c: C.orange, label: "1 -> 5 levels at 250 units cut PER" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["17.7%", "-0.9 pts vs 18.6%"]);
        }
      };
    });

  /* ============ engine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Deep RNNs hear speech without any alignment", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Graves, Mohamed & Hinton (ICASSP 2013): deep bidirectional LSTMs + CTC - TIMIT 17.7% PER", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      return { g: g, build: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].build.update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capTx.textContent = STEPS[state.idx].caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }

    prevB.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    nextB.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    playB.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };

    state.raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();