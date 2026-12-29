/* Attention Is All You Need in Speech Separation (SepFormer, ICASSP 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sepformer-icassp2021.js"></script>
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
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- waveform helper ---------- */
  function wavePath(x0, y0, w, amp, cycles, phase) {
    var d = "M " + x0 + " " + y0.toFixed(1), i, xx, v;
    for (i = 1; i <= w / 4; i++) {
      xx = x0 + i * 4;
      v = Math.sin(phase + i / w * cycles * 2 * Math.PI) * amp;
      d += " L " + xx.toFixed(1) + " " + (y0 - v).toFixed(1);
    }
    return d;
  }
  function sumPath(x0, y0, w, a1, c1, a2, c2) {
    var d = "M " + x0 + " " + y0.toFixed(1), i, xx, v;
    for (i = 1; i <= w / 4; i++) {
      xx = x0 + i * 4;
      v = (Math.sin(i / w * c1 * 2 * Math.PI) * a1 + Math.sin(0.7 + i / w * c2 * 2 * Math.PI) * a2);
      d += " L " + xx.toFixed(1) + " " + (y0 - v).toFixed(1);
    }
    return d;
  }

  /* ============ scene 1 — the problem: one mixture, two speakers ============ */
  step("Two speakers overlap into one 8 kHz mixture. RNN-based separators read it step by step; SepFormer's transformers see every frame at once.",
    "Section 1: recurrence blocks parallelization — attention does not",
    function (g) {
      TX(g, 60, 124, "One mixture, two speakers", { "font-size": 16, fill: C.ink, "font-weight": 700 });

      var src = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 140, width: 380, height: 160, rx: 9, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, src);
      TX(src, 76, 164, "the mixture x (8 kHz)", { "font-size": 13, fill: C.sub, "font-weight": 700 });
      S("path", { d: wavePath(76, 190, 348, 9, 6, 0), fill: "none", stroke: C.blue, "stroke-width": 2 }, src);
      TX(src, 430, 194, "s1", { "font-size": 12, fill: C.blue, "text-anchor": "end" });
      S("path", { d: wavePath(76, 222, 348, 9, 9.5, 1.2), fill: "none", stroke: C.violet, "stroke-width": 2 }, src);
      TX(src, 430, 226, "s2", { "font-size": 12, fill: C.violet, "text-anchor": "end" });
      S("path", { d: sumPath(76, 262, 348, 8, 6, 8, 9.5), fill: "none", stroke: C.red, "stroke-width": 2 }, src);
      TX(src, 430, 266, "x = s1 + s2", { "font-size": 12, fill: C.red, "text-anchor": "end", "font-weight": 700 });

      var rnn = S("g", { opacity: 0 }, g);
      TX(rnn, 500, 164, "RNN path (DPRNN, DPTNet): sequential", { "font-size": 13, fill: C.sub, "font-weight": 700 });
      var i;
      for (i = 0; i < 5; i++) {
        S("rect", { x: 500 + i * 84, y: 176, width: 62, height: 28, rx: 6, fill: "#1a222c", stroke: C.slate, "stroke-width": 1.5 }, rnn);
        TX(rnn, 531 + i * 84, 195, "t = " + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        if (i < 4) arrow(rnn, 564 + i * 84, 190, 582 + i * 84, 190, C.slate);
      }
      TX(rnn, 500, 226, "one step at a time — T steps in order", { "font-size": 12, fill: C.orange });

      var tf = S("g", { opacity: 0 }, g);
      TX(tf, 500, 258, "SepFormer path: parallel", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      S("rect", { x: 500, y: 268, width: 420, height: 32, rx: 6, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, tf);
      TX(tf, 710, 289, "all frames at once — multi-head attention", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });

      var goal = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 322, width: 860, height: 62, rx: 9, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, goal);
      TX(goal, 80, 348, "Goal: recover s1 and s2 from x alone — one mask per speaker in a learned domain.", { "font-size": 14, fill: C.ink });
      TX(goal, 80, 372, "SepFormer: masks from transformers only, no recurrent layer anywhere.", { "font-size": 13, fill: C.teal, "font-weight": 700 });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.blue, label: "speakers in the mixture" },
        { x: 520, c: C.orange, label: "sampling rate (kHz)" },
        { x: 800, c: C.teal, label: "hours of training speech" }
      ]);
      ctrs.set(["2", "8", "30"]);

      var groups = [src, rnn, tf, goal];
      return {
        update: function (t) {
          for (var i = 0; i < groups.length; i++) {
            groups[i].setAttribute("opacity", ease((t - i * 0.2) / 0.25));
          }
        }
      };
    });

  /* ============ scene 2 — the SepFormer block: dual path ============ */
  step("The SepFormer block: chunk the encoded mixture, run a transformer inside each chunk (IntraT), permute the axes, then run a second transformer across chunks (InterT) — DPRNN's dual path with zero RNNs.",
    "Section 2.3, Eq. 2: h'' = f_inter( P( f_intra(h') ) ), repeated N = 2 times",
    function (g) {
      TX(g, 60, 124, "Dual path with two transformers", { "font-size": 16, fill: C.ink, "font-weight": 700 });

      function matrix(ox, oy, cols, rows, cw, ch) {
        var cells = [], r, c;
        for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
          cells.push(S("rect", { x: ox + c * cw, y: oy + r * ch, width: cw - 3, height: ch - 3, rx: 3, fill: "#1a222c", stroke: C.line, "stroke-width": 1 }, g));
        }
        return cells;
      }

      /* left matrix: chunks x frames, IntraT on one column */
      var mL = matrix(70, 150, 7, 6, 34, 20);
      var colIdx = 2;
      TX(g, 70, 142, "chunks (time within each chunk)", { "font-size": 12, fill: C.dim });
      var hl = [];
      for (var r = 0; r < 6; r++) hl.push(mL[r * 7 + colIdx]);
      arrow(g, 70 + colIdx * 34 + 15, 146, 70 + colIdx * 34 + 15, 276, C.teal);
      TX(g, 70, 296, "IntraT: 8 layers attend within a chunk", { "font-size": 13, fill: C.teal, "font-weight": 700 });

      /* permute box */
      var pm = S("g", { opacity: 0 }, g);
      S("rect", { x: 390, y: 176, width: 130, height: 56, rx: 8, fill: "#1a222c", stroke: C.orange, "stroke-width": 2 }, pm);
      TX(pm, 455, 200, "Permute P", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 800 });
      TX(pm, 455, 220, "swap last two dims", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 316, 204, 384, 204, C.slate);
      arrow(g, 526, 204, 594, 204, C.slate);

      /* right matrix: InterT across chunks on one row */
      var mCells = matrix(600, 150, 7, 6, 34, 20);
      var mR = [];
      var rowIdx = 3;
      for (var c = 0; c < 7; c++) mR.push(mCells[rowIdx * 7 + c]);
      arrow(g, 596, 150 + rowIdx * 20 + 8, 842, 150 + rowIdx * 20 + 8, C.violet);
      TX(g, 600, 296, "InterT: 8 layers attend across chunks", { "font-size": 13, fill: C.violet, "font-weight": 700 });

      /* bottom strip: formula + transformer layer */
      var fs = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 318, width: 860, height: 70, rx: 9, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, fs);
      TX(fs, 80, 344, "h''  =  f_inter( P( f_intra( h' ) ) )        h': chunks of C = 250 frames, 50% overlap", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var chain = ["z", "+ e", "LN", "MHA", "FFW", "out"], j;
      for (j = 0; j < chain.length; j++) {
        S("rect", { x: 80 + j * 78, y: 356, width: 62, height: 22, rx: 5, fill: "#1a222c", stroke: C.slate, "stroke-width": 1 }, fs);
        TX(fs, 111 + j * 78, 371, chain[j], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        if (j < 5) arrow(fs, 143 + j * 78, 367, 156 + j * 78, 367, C.slate);
      }
      TX(fs, 560, 371, "x 8 layers each · residuals", { "font-size": 12, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "frames per chunk (C)" },
        { x: 520, c: C.violet, label: "layers: IntraT + InterT" },
        { x: 800, c: C.orange, label: "block repetitions (N)" }
      ]);
      ctrs.set(["250", "8 + 8", "2"]);

      var groups = [pm, fs];
      return {
        update: function (t) {
          var k = ease(t / 0.5);
          for (var i = 0; i < hl.length; i++) hl[i].setAttribute("fill", k > 0.3 ? "#123529" : "#1a222c");
          var k2 = ease((t - 0.3) / 0.4);
          for (var i2 = 0; i2 < mR.length; i2++) mR[i2].setAttribute("fill", k2 > 0.4 ? "#2a2135" : "#1a222c");
          for (var i3 = 0; i3 < groups.length; i3++) groups[i3].setAttribute("opacity", ease((t - 0.15 - i3 * 0.25) / 0.25));
        }
      };
    });

  /* ============ scene 3 — full pipeline ============ */
  step("End-to-end pipeline: one strided conv encodes, the dual-path masking net predicts one mask per speaker, overlap-add reassembles the chunks, and a transposed conv decodes the waveforms.",
    "Section 2 + Figure 2: encoder, dual-path masking net, transposed-conv decoder",
    function (g) {
      function box(x, y, w, h, label, col, fs) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 7, fill: "#1a222c", stroke: col || C.slate, "stroke-width": 1.6 }, g);
        TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      }
      TX(g, 60, 124, "Encode, mask, decode — nothing recurrent", { "font-size": 16, fill: C.ink, "font-weight": 700 });

      var rA = S("g", { opacity: 0 }, g);
      box(60, 146, 130, 40, "x: mixture, 8 kHz", C.blue, 12);
      arrow(rA, 194, 166, 224, 166, C.slate);
      box(228, 146, 250, 40, "conv1d: 256 filters, k=16, stride 8", C.blue, 12);
      arrow(rA, 482, 166, 512, 166, C.slate);
      box(516, 146, 150, 40, "h: 256 x T' frames", C.blue, 12);
      arrow(rA, 670, 166, 700, 166, C.slate);
      box(704, 146, 196, 40, "LayerNorm + Linear", C.blue, 12);
      arrow(rA, 802, 190, 802, 214, C.slate);
      arrow(rA, 802, 214, 155, 214, C.slate);
      arrow(rA, 155, 214, 155, 236, C.slate);

      var rB = S("g", { opacity: 0 }, g);
      box(60, 240, 190, 40, "chunks: C=250, 50% overlap", C.teal, 12);
      arrow(rB, 254, 260, 284, 260, C.slate);
      box(288, 240, 290, 40, "SepFormer block x2: IntraT + InterT", C.teal, 12);
      arrow(rB, 582, 260, 612, 260, C.slate);
      box(616, 240, 130, 40, "overlap-add", C.teal, 12);
      arrow(rB, 750, 260, 780, 260, C.slate);
      box(784, 240, 116, 40, "PReLU + Linear", C.teal, 12);
      arrow(rB, 842, 284, 842, 306, C.slate);
      arrow(rB, 842, 306, 115, 306, C.slate);
      arrow(rB, 115, 306, 115, 326, C.slate);

      var rC = S("g", { opacity: 0 }, g);
      TX(rC, 60, 322, "masks:", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      var hm1 = [], hm2 = [], rr, cc;
      for (rr = 0; rr < 3; rr++) for (cc = 0; cc < 6; cc++) {
        hm1.push(S("rect", { x: 110 + cc * 15, y: 330 + rr * 14, width: 12, height: 11, rx: 2, fill: C.teal, opacity: 0.25 }, rC));
        hm2.push(S("rect", { x: 205 + cc * 15, y: 330 + rr * 14, width: 12, height: 11, rx: 2, fill: C.orange, opacity: 0.25 }, rC));
      }
      TX(rC, 155, 386, "m1", { "font-size": 12, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(rC, 250, 386, "m2", { "font-size": 12, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      arrow(rC, 300, 350, 336, 350, C.slate);
      box(340, 330, 130, 40, "mask x h", C.violet, 12);
      arrow(rC, 474, 350, 496, 350, C.slate);
      box(500, 330, 196, 40, "conv1d-transpose (k=16, s=8)", C.violet, 11);
      arrow(rC, 700, 350, 722, 350, C.slate);
      S("path", { d: wavePath(726, 340, 190, 8, 5, 0), fill: "none", stroke: C.blue, "stroke-width": 2 }, rC);
      S("path", { d: wavePath(726, 366, 190, 8, 7, 1.4), fill: "none", stroke: C.violet, "stroke-width": 2 }, rC);
      TX(rC, 730, 322, "s1", { "font-size": 12, fill: C.blue, "font-weight": 700 });
      TX(rC, 730, 388, "s2", { "font-size": 12, fill: C.violet, "font-weight": 700 });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.blue, label: "encoder stride (samples)" },
        { x: 520, c: C.violet, label: "total parameters" },
        { x: 800, c: C.teal, label: "WSJ0-3mix SI-SNRi (dB)" }
      ]);
      ctrs.set(["8", "26M", "19.5"]);

      var groups = [rA, rB, rC];
      return {
        update: function (t) {
          for (var i = 0; i < groups.length; i++) {
            groups[i].setAttribute("opacity", ease((t - i * 0.25) / 0.25));
          }
          var pulse = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 12));
          for (var j = 0; j < hm1.length; j++) {
            hm1[j].setAttribute("opacity", (j % 3 === Math.floor(t * 6) % 3) ? pulse : 0.15);
            hm2[j].setAttribute("opacity", (j % 4 === Math.floor(t * 5) % 4) ? pulse * 0.8 : 0.15);
          }
        }
      };
    });

  /* ============ scene 4 — WSJ0-2mix leaderboard (Table 1) ============ */
  step("Table 1: on WSJ0-2mix test, SepFormer + dynamic mixing reaches 22.3 dB SI-SNRi and 22.4 dB SDRi — state of the art, at stride 8 with 26M parameters.",
    "Table 1: SepFormer + DM tops WSJ0-2mix (22.3 dB)",
    function (g) {
      TX(g, 60, 124, "WSJ0-2mix test set — SI-SNRi (dB)", { "font-size": 16, fill: C.ink, "font-weight": 700 });

      var rows = [
        ["TasNet", 10.8, C.slate],
        ["ConvTasNet", 15.3, C.slate],
        ["DualPathRNN", 18.8, C.violet],
        ["DPTNet *", 20.2, C.violet],
        ["Wavesplit **", 21.0, C.orange],
        ["Wavesplit ** + DM", 22.2, C.orange],
        ["SepFormer", 20.4, C.blue],
        ["SepFormer + DM", 22.3, C.teal]
      ];
      var bars = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 172, 156 + i * 28, rows[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "end" });
        bars.push(S("rect", { x: 180, y: 142 + i * 28, width: 0, height: 20, rx: 4, fill: rows[i][2] }, g));
        vals.push(TX(g, 188, 157 + i * 28, "", { "font-size": 13, fill: C.ink, "font-weight": 700 }));
      }
      var best = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 336, width: 62, height: 22, rx: 11, fill: C.teal }, best);
      TX(best, 651, 351, "BEST", { "font-size": 12, fill: "#04231c", "text-anchor": "middle", "font-weight": 800 });

      var info = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 142, width: 220, height: 170, rx: 9, fill: "#141a21", stroke: C.teal, "stroke-width": 1.6 }, info);
      TX(info, 716, 168, "SepFormer + DM", { "font-size": 14, fill: C.teal, "font-weight": 800 });
      TX(info, 716, 194, "SI-SNRi   22.3 dB", { "font-size": 13, fill: C.ink });
      TX(info, 716, 216, "SDRi        22.4 dB", { "font-size": 13, fill: C.ink });
      TX(info, 716, 238, "params      26M", { "font-size": 13, fill: C.ink });
      TX(info, 716, 260, "stride      8", { "font-size": 13, fill: C.ink });
      TX(info, 716, 288, "tops Table 1 (22.3 vs 22.2)", { "font-size": 12, fill: C.sub });
      TX(g, 60, 388, "* DPTNet reports SI-SNR / SDR (no improvement)      ** Wavesplit uses speaker IDs", { "font-size": 12, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "SI-SNRi (dB), WSJ0-2mix" },
        { x: 520, c: C.blue, label: "SDRi (dB)" },
        { x: 800, c: C.violet, label: "parameters" }
      ]);
      ctrs.set(["22.3", "22.4", "26M"]);

      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var k = ease((t - i * 0.07) / 0.45);
            var w = (rows[i][1] - 9) * 30 * k;
            bars[i].setAttribute("width", Math.max(0, w));
            vals[i].textContent = k > 0.9 ? String(rows[i][1]) : "";
            vals[i].setAttribute("x", 188 + (rows[i][1] - 9) * 30);
          }
          best.setAttribute("opacity", ease((t - 0.75) / 0.2));
          info.setAttribute("opacity", ease((t - 0.5) / 0.3));
        }
      };
    });

  /* ============ scene 5 — ablations, 3mix, speed (headline) ============ */
  step("Ablation: dynamic mixing adds about 1.8 dB on the same 8+8 setup (22.3 vs 20.5); WSJ0-3mix hits 19.5 dB; and SepFormer trains faster with less memory than DPRNN, DPTNet, and Wavesplit.",
    "Tables 2-3 + Figure 3: an RNN-free separator at state of the art",
    function (g) {
      TX(g, 60, 124, "What matters — and why it is fast", { "font-size": 16, fill: C.ink, "font-weight": 700 });

      var ab = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 140, width: 380, height: 216, rx: 9, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, ab);
      TX(ab, 76, 164, "Ablations — Table 2 (validation, SI-SNRi)", { "font-size": 13, fill: C.sub, "font-weight": 700 });
      var aRows = [
        ["8+8 layers, N=2, + DM", "22.3", C.teal],
        ["8+8 layers, no DM", "20.5", C.sub],
        ["InterT = 1 layer only", "19.2", C.orange],
        ["3+3 layers", "19.1", C.sub]
      ];
      for (var i = 0; i < aRows.length; i++) {
        TX(ab, 76, 196 + i * 30, aRows[i][0], { "font-size": 13, fill: C.ink });
        TX(ab, 424, 196 + i * 30, aRows[i][1], { "font-size": 14, fill: aRows[i][2], "text-anchor": "end", "font-weight": 800 });
      }
      TX(ab, 76, 330, "local (IntraT) processing matters most", { "font-size": 12, fill: C.orange, "font-weight": 700 });

      var t3 = S("g", { opacity: 0 }, g);
      TX(t3, 480, 164, "WSJ0-3mix — Table 3 (SI-SNRi, dB)", { "font-size": 13, fill: C.sub, "font-weight": 700 });
      var b3 = [
        ["ConvTasNet", 12.7, C.slate],
        ["DualPathRNN", 14.7, C.violet],
        ["Wavesplit + DM", 17.8, C.orange],
        ["SepFormer + DM", 19.5, C.teal]
      ];
      var bars3 = [], vals3 = [];
      for (var j = 0; j < b3.length; j++) {
        TX(t3, 600, 196 + j * 26, b3[j][0], { "font-size": 12, fill: C.sub, "text-anchor": "end" });
        bars3.push(S("rect", { x: 610, y: 184 + j * 26, width: 0, height: 16, rx: 3, fill: b3[j][2] }, t3));
        vals3.push(TX(t3, 618, 197 + j * 26, "", { "font-size": 12, fill: C.ink, "font-weight": 700 }));
      }

      var sp = S("g", { opacity: 0 }, g);
      S("rect", { x: 480, y: 296, width: 440, height: 108, rx: 9, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, sp);
      TX(sp, 496, 320, "Training to 17 dB — Figure 3", { "font-size": 13, fill: C.sub, "font-weight": 700 });
      S("rect", { x: 496, y: 332, width: 110, height: 16, rx: 3, fill: C.teal }, sp);
      TX(sp, 616, 345, "SepFormer: 1 day", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      S("rect", { x: 496, y: 356, width: 220, height: 16, rx: 3, fill: C.violet }, sp);
      TX(sp, 726, 369, "DPRNN: 2 days", { "font-size": 12, fill: C.violet, "font-weight": 700 });
      TX(sp, 496, 392, "faster + less memory than DPRNN, DPTNet, Wavesplit", { "font-size": 12, fill: C.sub });

      var chip = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 118, width: 300, height: 30, rx: 15, fill: C.teal }, chip);
      TX(chip, 770, 138, "RNN-FREE  ·  STATE OF THE ART", { "font-size": 14, fill: "#04231c", "text-anchor": "middle", "font-weight": 800 });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "WSJ0-3mix SI-SNRi (dB)" },
        { x: 520, c: C.blue, label: "day(s) to 17 dB: SepFormer" },
        { x: 800, c: C.violet, label: "day(s) to 17 dB: DPRNN" }
      ]);
      ctrs.set(["19.5", "1", "2"]);

      var groups = [ab, t3, sp];
      return {
        update: function (t) {
          for (var i = 0; i < groups.length; i++) {
            groups[i].setAttribute("opacity", ease((t - i * 0.2) / 0.25));
          }
          for (var j = 0; j < bars3.length; j++) {
            var k = ease((t - 0.25 - j * 0.08) / 0.4);
            bars3[j].setAttribute("width", Math.max(0, (b3[j][1] - 10) * 24 * k));
            vals3[j].textContent = k > 0.9 ? String(b3[j][1]) : "";
            vals3[j].setAttribute("x", 618 + (b3[j][1] - 10) * 24);
          }
          chip.setAttribute("opacity", ease((t - 0.8) / 0.2));
        }
      };
    });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Attention Is All You Need in Speech Separation", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Subakan et al. (ICASSP 2021): a dual-path transformer that separates speech with no recurrent layers at all", { "font-size": 17, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
