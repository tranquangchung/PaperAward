/* GE2E: Generalized End to End loss for Text-Dependent/Independent Speaker Verification
 * (Wan, Wang, Papir, Lopez Moreno - Google, ICASSP 2018).
 * A batch of N speakers x M utterances becomes centroids + one similarity matrix,
 * so a single gradient step trains with NM x N comparisons. ~10% lower EER, ~3x faster.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ge2e-icassp2018.js"></script>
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < defs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  /* deterministic squiggle that reads as a waveform */
  function wave(parent, x0, x1, yc, amp, color) {
    var d = "M" + x0 + "," + yc, x;
    for (x = x0 + 8; x <= x1; x += 8) {
      var y = yc + amp * Math.sin((x - x0) * 0.09) * Math.sin((x - x0) * 0.021 + 1.7)
              + amp * 0.35 * Math.sin(x * 0.63 + 0.4);
      d += " L" + x + "," + y.toFixed(1);
    }
    return S("path", { d: d, fill: "none", stroke: color, "stroke-width": 1.4, opacity: 0.9 }, parent);
  }

  /* small filled dot used for embeddings / centroids */
  function DOT(parent, x, y, r, color, ring) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: color }, parent);
    if (ring) S("circle", { cx: x, cy: y, r: r + 4, fill: "none", stroke: color, "stroke-width": 1.5 }, parent);
    return c;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — TE2E wastes the batch; GE2E uses all of it ============ */
  step("TE2E scores one pair per update, so most of a batch is thrown away. GE2E turns the whole batch into centroids and scores every embedding against every centroid at once.",
    "One pair per update (TE2E) vs the whole batch as one comparison set (GE2E).",
    function (g) {
      var els = [], k, j;
      els.push(TX(g, 80, 122, "TE2E (old way):", { "font-size": 15, "font-weight": 700, fill: C.sub }));
      els.push(S("rect", { x: 80, y: 136, width: 330, height: 170, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      DOT(g, 150, 200, 9, C.teal, true);
      DOT(g, 330, 200, 9, C.red, true);
      els.push(TX(g, 150, 232, "spk A", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 330, 232, "spk B", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 172, 200, 308, 200, C.orange, false));
      els.push(TX(g, 240, 190, "1 pair", { "font-size": 13, "text-anchor": "middle", fill: C.orange }));
      els.push(TX(g, 96, 282, "rest of the batch waits for its turn", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 550, 122, "GE2E (this paper):", { "font-size": 15, "font-weight": 700, fill: C.sub }));
      els.push(S("rect", { x: 550, y: 136, width: 330, height: 170, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      var cols = [C.teal, C.blue, C.orange, C.red, "#b58cf0"];
      for (k = 0; k < 5; k++) for (j = 0; j < 3; j++) {
        els.push(DOT(g, 610 + k * 55, 170 + j * 32, 6, cols[k], false));
      }
      for (k = 0; k < 5; k++) els.push(TX(g, 610 + k * 55, 268, "c" + (k + 1), { "font-size": 12, "text-anchor": "middle", fill: cols[k] }));
      els.push(TX(g, 566, 282, "every dot vs every centroid = one matrix", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 348, "Each speaker's M embeddings average into a centroid c_k - a prototype computed on the fly, with no parameters to learn.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 382, "One calibrated score table replaces O(N^2) hand-picked pairs; the batch becomes an N-way classification problem.", { "font-size": 14, fill: C.ink }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "utterance pairs per update (TE2E)" },
        { x: 660, c: C.teal, label: "embeddings per update (N=64 x M=10)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["2", "640"]);
        }
      };
    });

  /* ============ scene 2 — batch to embeddings to centroids ============ */
  step("Each utterance becomes a 40-dim log-mel input, an LSTM + linear projection gives a raw vector, and L2 normalization puts every d-vector on the unit sphere.",
    "Utterance -> log-mel -> LSTM -> L2-normalized d-vector; centroids are free means of M embeddings.",
    function (g) {
      var els = [], k;
      els.push(wave(g, 80, 300, 150, 20, C.blue));
      els.push(TX(g, 80, 196, "utterance: 40-dim log-mel", { "font-size": 13, fill: C.dim }));
      els.push.apply(els, ARW(g, 310, 150, 370, 150, C.teal, false));
      els.push(S("rect", { x: 376, y: 126, width: 150, height: 48, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 451, 148, "3-layer LSTM", { "font-size": 13, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 451, 166, "+ linear f(x; w)", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 532, 150, 592, 150, C.teal, false));
      els.push(S("circle", { cx: 660, cy: 150, r: 44, fill: "none", stroke: C.line, "stroke-dasharray": "3 4" }, g));
      DOT(g, 640, 132, 6, C.teal, false);
      DOT(g, 676, 158, 6, C.teal, false);
      DOT(g, 650, 174, 6, C.teal, false);
      els.push(TX(g, 726, 140, "L2-normalized e_ji", { "font-size": 13, fill: C.ink }));
      els.push(TX(g, 726, 160, "all on the unit sphere", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 80, 240, "Centroids are just batch statistics:", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 272, "c_k = (1/M) sum_m e_km        (plain mean, no parameters, differentiable)", { "font-size": 15, "font-family": "ui-monospace,monospace", fill: C.teal }));
      els.push(TX(g, 80, 316, "TD-SV: fixed 800 ms segments, 128 hidden / 64-dim embeddings.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 348, "TI-SV: random-length segments, 768 hidden / 256-dim embeddings.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 392, "The same shared network produces embeddings; the centroids come for free from the batch.", { "font-size": 14, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "speakers per batch (N)" },
        { x: 660, c: C.blue, label: "utterances per speaker (M)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["64", "10"]);
        }
      };
    });

  /* ============ scene 3 — the leave-one-out centroid trick ============ */
  step("If an embedding were scored against a centroid containing itself, training could collapse trivially. GE2E leaves the query utterance out: c_j^(-i) averages only the other M-1 utterances.",
    "Leave-one-out centroids kill the trivial solution of an embedding matching a centroid that holds itself.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "WRONG - centroid contains the query:", { "font-size": 14, "font-weight": 700, fill: C.red }));
      els.push(S("rect", { x: 80, y: 138, width: 380, height: 140, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      DOT(g, 180, 200, 14, C.teal, true);
      els.push(TX(g, 180, 240, "c_1 (mean of e_11..e_1M)", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      DOT(g, 250, 185, 6, C.ink, false);
      els.push(TX(g, 262, 189, "e_11 (the query)", { "font-size": 12, fill: C.ink }));
      els.push.apply(els, ARW(g, 246, 192, 198, 198, C.red, true));
      els.push(TX(g, 96, 262, "self-match is free -> loss ~ 0 -> no learning", { "font-size": 12, fill: C.red }));
      els.push(TX(g, 520, 122, "RIGHT - leave-one-out:", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(S("rect", { x: 520, y: 138, width: 360, height: 140, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      DOT(g, 620, 200, 14, C.blue, true);
      els.push(TX(g, 620, 240, "c_1^(-1) = mean of e_12..e_1M", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      DOT(g, 700, 170, 6, C.ink, false);
      els.push(TX(g, 712, 174, "e_11 kept OUT", { "font-size": 12, fill: C.ink }));
      els.push.apply(els, ARW(g, 696, 182, 636, 194, C.teal, true));
      els.push(TX(g, 536, 262, "the query must earn its similarity honestly", { "font-size": 12, fill: C.teal }));
      els.push(TX(g, 80, 320, "c_j^(-i) = (1/(M-1)) sum_{m != i} e_jm   - used only when scoring e_ji against its own speaker j.", { "font-size": 15, "font-family": "ui-monospace,monospace", fill: C.ink }));
      els.push(TX(g, 80, 360, "Cost: O(NMD) bookkeeping. Payoff: the collapse solution is impossible, so the loss always has something to teach.", { "font-size": 14, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "utterances averaged in c_j^(-i) (M=10)" },
        { x: 660, c: C.teal, label: "speaker centroids vs 1 held out" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["9", "9 : 1"]);
        }
      };
    });
  /* ============ scene 4 — the loss geometry ============ */
  step("Each row of the similarity matrix S = w*cos(e, c_k) + b is an N-way classification: softmax pushes toward the true centroid and down the hardest wrong one; contrast does the same with sigmoids.",
    "One similarity matrix, two losses: softmax cross-entropy (TI) or hardest-negative contrast (TD).",
    function (g) {
      var els = [], k;
      els.push(S("circle", { cx: 250, cy: 210, r: 70, fill: "none", stroke: C.line, "stroke-dasharray": "3 4" }, g));
      DOT(g, 200, 170, 12, C.teal, true);
      els.push(TX(g, 200, 144, "c_1 (true)", { "font-size": 13, "text-anchor": "middle", fill: C.teal }));
      DOT(g, 330, 260, 12, C.red, true);
      els.push(TX(g, 348, 292, "c_2 (hardest wrong)", { "font-size": 13, "text-anchor": "middle", fill: C.red }));
      var e11 = DOT(g, 245, 205, 7, C.ink, false);
      els.push(TX(g, 235, 228, "e_11", { "font-size": 13, fill: C.ink }));
      els.push.apply(els, ARW(g, 240, 199, 216, 182, C.teal, false));
      els.push(TX(g, 176, 190, "pull in", { "font-size": 12, fill: C.teal }));
      els.push.apply(els, ARW(g, 253, 211, 314, 250, C.red, false));
      els.push(TX(g, 296, 226, "push out", { "font-size": 12, fill: C.red }));
      els.push(TX(g, 470, 140, "softmax loss (row j, query i):", { "font-size": 14, "font-weight": 700, fill: C.sub }));
      els.push(TX(g, 470, 172, "L = -S_ji,j + log sum_k exp(S_ji,k)", { "font-size": 15, "font-family": "ui-monospace,monospace", fill: C.ink }));
      els.push(TX(g, 470, 212, "contrast loss:", { "font-size": 14, "font-weight": 700, fill: C.sub }));
      els.push(TX(g, 470, 244, "L = 1 - sigmoid(S_ji,j)", { "font-size": 15, "font-family": "ui-monospace,monospace", fill: C.ink }));
      els.push(TX(g, 470, 268, "        + max_k!=j sigmoid(S_ji,k)", { "font-size": 15, "font-family": "ui-monospace,monospace", fill: C.ink }));
      els.push(TX(g, 80, 330, "S_ji,k = w * cos(e_ji, c_k) + b with (w, b) = (10, -5); gradient scale 0.01 keeps early training stable.", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 80, 366, "Both losses are computed for all NM embeddings at once, then summed into ONE gradient step.", { "font-size": 14, fill: C.ink }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.orange, label: "similarity scale w" },
        { x: 660, c: C.blue, label: "similarity bias b" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["10", "-5"]);
        }
      };
    });

  /* ============ scene 5 — MultiReader: weighted streams beat mixing ============ */
  step("On the 'OK Google' task, feeding the huge weak source and the small curated source as two weighted loss streams (MultiReader) cuts EER ~30% relative vs simply mixing them - e.g. 1.16 -> 0.82 on OK-Google verify.",
    "MultiReader: two weighted sources train in parallel streams; mixing them loses ~30% relative EER.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "Two data sources, one model:", { "font-size": 15, fill: C.sub }));
      els.push(S("rect", { x: 80, y: 140, width: 330, height: 58, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 96, 164, "weak source: ~150M utts, ~630K speakers", { "font-size": 13, fill: C.ink }));
      els.push(TX(g, 96, 186, "source D1, weight alpha applied to its loss", { "font-size": 12, fill: C.dim }));
      els.push(S("rect", { x: 80, y: 210, width: 330, height: 58, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 96, 234, "curated source: ~1.2M utts, ~18K speakers", { "font-size": 13, fill: C.ink }));
      els.push(TX(g, 96, 256, "source D2 - high quality, small", { "font-size": 12, fill: C.dim }));
      els.push.apply(els, ARW(g, 418, 169, 470, 200, C.blue, false));
      els.push.apply(els, ARW(g, 418, 239, 470, 216, C.teal, false));
      els.push(S("rect", { x: 476, y: 176, width: 130, height: 60, rx: 6, fill: "#12352c", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 541, 200, "L_D1", { "font-size": 14, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 541, 222, "+ alpha * L_D2", { "font-size": 14, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 640, 160, "Table 1 (EER %): mixed vs MultiReader", { "font-size": 14, fill: C.sub }));
      var rows = [["OK-G -> OK-G", "1.16", "0.82"], ["OK-G -> Hey", "4.47", "2.99"], ["Hey -> OK-G", "3.30", "2.30"], ["Hey -> Hey", "1.69", "1.15"]];
      for (k = 0; k < 4; k++) {
        els.push(TX(g, 640, 190 + k * 30, rows[k][0], { "font-size": 13, fill: C.ink }));
        els.push(TX(g, 790, 190 + k * 30, rows[k][1], { "font-size": 13, "text-anchor": "end", fill: C.dim }));
        els.push(TX(g, 880, 190 + k * 30, rows[k][2], { "font-size": 13, "text-anchor": "end", fill: C.teal }));
      }
      els.push(TX(g, 640, 316, "own stream per source; no blending", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 80, 350, "Why mixing fails: the big source's loss swamps the curated one; weighted streams keep both alive.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 386, "Eval: 665 speakers, ~4.5 enrollment + 10 test utterances each.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "relative EER cut vs mixing (~30%)" },
        { x: 660, c: C.blue, label: "OK-G -> OK-G EER with MultiReader" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["~30%", "0.82"]);
        }
      };
    });

  /* ============ scene 6 — headline: lower EER, ~3x faster training ============ */
  step("Headline (Table 3, text-independent): GE2E reaches 3.55 EER vs 4.06 softmax and 4.13 TE2E - about 10-14% relative better while training ~3x faster than TE2E.",
    "GE2E: 3.55 EER, ~3x faster training than TE2E - the loss that became the d-vector default.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "Text-independent SV EER (Table 3):", { "font-size": 15, fill: C.sub }));
      var rows = [
        ["TE2E [13]  (1024,) baseline", 4.13, C.red, "pairwise loss, slow"],
        ["softmax  (1024,) baseline", 4.06, C.orange, "N-way loss on one centroid"],
        ["GE2E  (128,64)x3  LSTM", 3.55, C.teal, "GE2E contrast, smallest model"]
      ];
      for (k = 0; k < 3; k++) {
        var y = 150 + k * 74, hot = (k === 2);
        els.push(TX(g, 80, y + 20, rows[k][0], { "font-size": 15, "font-weight": hot ? 800 : 600, fill: hot ? C.ink : C.sub }));
        els.push(S("rect", { x: 80, y: y + 30, width: rows[k][1] * 130, height: 28, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 92 + rows[k][1] * 130, y + 51, rows[k][1].toFixed(2) + " %", { "font-size": 16, "font-weight": 800, fill: rows[k][2] }));
        els.push(TX(g, 660, y + 18, rows[k][3], { "font-size": 13, fill: C.dim }));
      }
      els.push(TX(g, 80, 386, "Same story text-dependently (Table 2): 2.38 average EER vs 2.67 TE2E, ~60% less training time.", { "font-size": 14, fill: C.ink }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "GE2E EER (TI)" },
        { x: 660, c: C.blue, label: "training speed vs TE2E" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["3.55", "~3x"]);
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
    TX(svg, 40, 54, "GE2E: the whole batch is the comparison set", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wan, Wang, Papir & Lopez Moreno (ICASSP 2018): one similarity matrix replaces pairwise losses", { "font-size": 17, fill: C.sub });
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
