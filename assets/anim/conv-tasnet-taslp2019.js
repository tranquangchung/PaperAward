/* Conv-TasNet: surpassing ideal time-frequency magnitude masking (Luo & Mesgarani - TASLP 2019).
 * Replaces the STFT with a learned 1-D encoder, masks the latent space with a dilated-conv TCN,
 * and decodes each speaker back to waveform - beating ideal ratio/binary/Wiener masks with 5.1M params.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/conv-tasnet-taslp2019.js"></script>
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 - the STFT tax ============ */
  step("Classic separation pays three taxes up front: a window of 32 ms or more, phase thrown away at the transform, and a generic spectrogram nobody tuned for speech. Conv-TasNet skips all three.",
    "The fix is not a better spectrogram - it is no spectrogram at all.",
    function (g) {
      var els = [], k, i;
      /* left: STFT path */
      els.push(S("rect", { x: 60, y: 130, width: 400, height: 250, rx: 8, fill: "none", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 80, 160, "the STFT route", { "font-size": 17, "font-weight": 700, fill: C.red }));
      wave(g, 80, 240, 200, 18, C.sub);
      els.push.apply(els, ARW(g, 250, 200, 290, 200, C.sub));
      /* spectrogram grid */
      for (i = 0; i < 8; i++) {
        for (k = 0; k < 5; k++) {
          var shade = ((i * 7 + k * 13) % 10) / 10;
          els.push(S("rect", { x: 300 + k * 18, y: 172 + i * 6.4, width: 16, height: 5.6, fill: shade > 0.6 ? C.orange : shade > 0.3 ? "#7a5a2e" : "#3a3126", opacity: 0 }, g));
        }
      }
      els.push(TX(g, 300, 240, "magnitudes only", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 80, 262, "window >= 32 ms -> minimum latency", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 284, "phase reconstructed from mixture", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 306, "-> error floor even with ideal masks", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 336, "IRM: 12.2 dB   IBM: 13.0 dB   WFM: 13.4 dB", { "font-size": 14, fill: C.red }));
      els.push(TX(g, 80, 358, "(SI-SNRi, WSJ0-2mix, Table IV)", { "font-size": 12, fill: C.dim }));
      /* right: time-domain path */
      els.push(S("rect", { x: 500, y: 130, width: 400, height: 250, rx: 8, fill: "none", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 520, 160, "the Conv-TasNet route", { "font-size": 17, "font-weight": 700, fill: C.teal }));
      wave(g, 520, 680, 200, 18, C.teal);
      els.push(TX(g, 700, 205, "->", { "font-size": 18, fill: C.sub }));
      els.push(S("rect", { x: 730, y: 180, width: 150, height: 40, rx: 6, fill: "none", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 745, 205, "learned filters", { "font-size": 14, fill: C.teal }));
      els.push(TX(g, 520, 262, "segments of 16 samples = 2 ms", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 284, "512 learned basis functions,", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 306, "phase kept inside the coefficients", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 336, "no STFT, no iSTFT, no phase guessing", { "font-size": 14, fill: C.teal }));
      var ctr = makeCounters(g, [
        { x: 260, c: C.red, label: "STFT window (latency floor)" },
        { x: 700, c: C.teal, label: "Conv-TasNet frame (8 kHz)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set([">= 32 ms", "2 ms"]);
        }
      };
    });

  /* ============ scene 2 - encoder, masks, decoder ============ */
  step("One pass, three stages: a 1-D conv maps 2 ms segments to 512 learned basis activations; a TCN turns context into two masks; multiplying and decoding rebuilds each speaker - masking, but the bins are learned.",
    "d_i = w x m_i  then  s_i = d_i V  (Eqs. 4-5) - the whole separation.",
    function (g) {
      var els = [], k, i;
      /* input waveform */
      wave(g, 50, 210, 250, 20, C.sub);
      els.push(TX(g, 50, 300, "mixture x", { "font-size": 14, fill: C.sub }));
      els.push.apply(els, ARW(g, 220, 250, 265, 250, C.sub));
      /* encoder */
      els.push(S("rect", { x: 270, y: 220, width: 150, height: 60, rx: 8, fill: "none", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 285, 245, "encoder", { "font-size": 15, "font-weight": 700, fill: C.blue }));
      els.push(TX(g, 285, 266, "1-D conv, 512 filters", { "font-size": 12, fill: C.sub }));
      els.push.apply(els, ARW(g, 425, 250, 470, 250, C.sub));
      /* latent grid: 4 cols x 8 rows */
      for (i = 0; i < 8; i++) {
        for (k = 0; k < 4; k++) {
          var on = ((i * 5 + k * 3) % 7) > 2;
          els.push(S("rect", { x: 475 + k * 12, y: 218 + i * 8, width: 10, height: 6, fill: on ? C.blue : "#233042", opacity: 0 }, g));
        }
      }
      els.push(TX(g, 468, 300, "w: 512-dim", { "font-size": 13, fill: C.blue }));
      els.push(TX(g, 468, 318, "per 2 ms", { "font-size": 12, fill: C.dim }));
      /* TCN */
      els.push.apply(els, ARW(g, 525, 250, 570, 250, C.sub));
      els.push(S("rect", { x: 575, y: 220, width: 130, height: 60, rx: 8, fill: "none", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 590, 245, "TCN", { "font-size": 15, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 590, 266, "dilated convs", { "font-size": 12, fill: C.sub }));
      /* masks */
      els.push.apply(els, ARW(g, 710, 235, 760, 215, C.red));
      els.push.apply(els, ARW(g, 710, 265, 760, 285, C.blue));
      els.push(TX(g, 800, 182, "mask A", { "font-size": 14, fill: C.red }));
      els.push(TX(g, 800, 318, "mask B", { "font-size": 14, fill: C.blue }));
      /* outputs */
      wave(g, 760, 910, 205, 12, C.red);
      wave(g, 760, 910, 285, 12, C.blue);
      els.push(TX(g, 760, 330, "decoded with shared V", { "font-size": 12, fill: C.dim }));
      /* multiply note */
      els.push(TX(g, 270, 380, "d_i = w x m_i :  knobs in [0,1] per basis channel - no constraint that they sum to 1,", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 270, 402, "and no ReLU: signed features let one speaker's mask actively cancel the other.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "learned filters in the encoder" },
        { x: 660, c: C.teal, label: "model parameters (5.1M total)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["512", "5.1M"]);
        }
      };
    });

  /* ============ scene 3 - dilated context ============ */
  step("How does the TCN hear enough speech to separate it? Dilation: each block spaces its taps further apart, doubling the receptive field per block - 8 blocks, repeated 3 times, reach 1.53 s of context, all processed in parallel.",
    "Same trick WaveNet used for audio generation, pointed at masking instead.",
    function (g) {
      var els = [], k, i;
      els.push(TX(g, 60, 128, "one output sample, five receptive windows (dilation 1, 2, 4, 8, 16):", { "font-size": 14, fill: C.sub }));
      var dils = [1, 2, 4, 8, 16];
      var cols = [C.teal, C.blue, C.orange, C.red, "#b48ef0"];
      var yc0 = 165;
      for (i = 0; i < dils.length; i++) {
        var yc = yc0 + i * 42;
        /* center dot */
        els.push(S("circle", { cx: 300, cy: yc, r: 4.5, fill: C.ink, opacity: 0 }, g));
        var span = dils[i] * 8;
        for (k = -3; k <= 3; k++) {
          if (k === 0) continue;
          if (Math.abs(k) * dils[i] > span + 8) continue;
          els.push(S("circle", { cx: 300 + k * dils[i] * 8, cy: yc, r: 3.5, fill: cols[i], opacity: 0 }, g));
          els.push(S("line", { x1: 300 + k * dils[i] * 8, y1: yc, x2: 300, y2: yc, stroke: cols[i], "stroke-width": 1, opacity: 0 }, g));
        }
        els.push(TX(g, 300 + 3 * span + 14, yc + 5, "d = " + dils[i], { "font-size": 13, fill: cols[i] }));
      }
      els.push(TX(g, 60, 378, "repeat the whole stack 3x  ->  receptive field 1.53 s", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 60, 400, "no hidden state, no sequential loop: every segment is masked simultaneously.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "receptive field (context the masker sees)" },
        { x: 700, c: C.orange, label: "LSTM-TasNet frames/sec processed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["1.53 s", "sequential"]);
        }
      };
    });

  /* ============ scene 4 - depthwise separable convolution ============ */
  step("One more trick keeps it small: depthwise separable convolution. Filter each channel on its own, then mix channels with 1x1. G*P + G*H parameters instead of G*H*P - roughly P times fewer, and P = 3 here.",
    "Table IV: 5.1M parameters beat systems with 9-93M.",
    function (g) {
      var els = [], k, i;
      /* left: standard conv */
      els.push(TX(g, 90, 135, "standard conv", { "font-size": 16, "font-weight": 700, fill: C.red }));
      for (i = 0; i < 4; i++) {
        for (k = 0; k < 10; k++) {
          els.push(S("rect", { x: 90 + k * 16, y: 160 + i * 16, width: 13, height: 13, fill: ((i + k) % 3) ? "#4a2530" : C.red, opacity: 0 }, g));
        }
      }
      els.push(TX(g, 90, 250, "every channel touches every", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 90, 268, "other channel at every tap:", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 90, 292, "G x H x P parameters", { "font-size": 15, "font-weight": 700, fill: C.red }));
      /* right: separable */
      els.push(TX(g, 540, 135, "depthwise separable", { "font-size": 16, "font-weight": 700, fill: C.teal }));
      for (i = 0; i < 4; i++) {
        els.push(S("rect", { x: 540 + i * 60, y: 160, width: 44, height: 13, fill: "#1d4a3d", opacity: 0 }, g));
        els.push(S("rect", { x: 540 + i * 60, y: 210, width: 14, height: 40, fill: C.teal, opacity: 0 }, g));
      }
      els.push.apply(els, ARW(g, 560, 180, 560, 202, C.sub));
      els.push(TX(g, 800, 235, "D-conv", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 540, 280, "filter alone, then mix:  G x P + G x H", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 540, 300, "parameters - about P times smaller", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 90, 345, "each block = 1x1-conv -> PReLU -> norm -> D-conv -> PReLU -> norm,", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 90, 367, "with a residual path and a skip path (Fig. 1C). PReLU's slope alpha is trainable -", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 90, 389, "masks and features are signed, so a fixed leaky zero would waste half the signal.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "standard block params (GHP)" },
        { x: 700, c: C.teal, label: "separable block params (GP+GH)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["GHP", "GP + GH"]);
        }
      };
    });

  /* ============ scene 5 - the scoreboard ============ */
  step("WSJ0-2mix, SI-SNRi: Conv-TasNet at 15.3 dB sits above every learned system - and above all three ideal masks, which cheat by reading the clean spectrograms. It gets there with 5.1M parameters.",
    "Table IV: IRM 12.2, IBM 13.0, WFM 13.4 are oracles computed from the true sources.",
    function (g) {
      var els = [], k;
      var rows = [
        ["DPCL++ (2017)", 10.8, "#3d5a80"],
        ["Chimera++", 11.5, "#3d5a80"],
        ["IRM  (ideal oracle)", 12.2, "#6b5a2e"],
        ["IBM  (ideal oracle)", 13.0, "#6b5a2e"],
        ["BLSTM-TasNet (LSTM)", 13.2, "#3d5a80"],
        ["WFM  (ideal oracle)", 13.4, "#6b5a20"],
        ["Conv-TasNet (5.1M)", 15.3, C.teal]
      ];
      els.push(TX(g, 60, 132, "SI-SNRi improvement (dB) - WSJ0-2mix test set", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      for (k = 0; k < rows.length; k++) {
        var y = 150 + k * 36;
        els.push(TX(g, 60, y + 15, rows[k][0], { "font-size": 13, fill: rows[k][2] === C.teal ? C.teal : C.sub }));
        els.push(S("rect", { x: 280, y: y + 3, width: rows[k][1] * 26, height: 16, rx: 3, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 280 + rows[k][1] * 26 + 8, y + 16, "" + rows[k][1], { "font-size": 13, "font-weight": 700, fill: C.ink }));
      }
      els.push(TX(g, 60, 402, "gold bars are oracles - they see the clean spectrograms; Conv-TasNet never does.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "Conv-TasNet SI-SNRi (dB)" },
        { x: 700, c: C.orange, label: "best WFM oracle (dB)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["15.3", "13.4"]);
        }
      };
    });

  /* ============ scene 6 - the twist: humans disagree with PESQ ============ */
  step("The paper's sharpest result is a metric warning: PESQ ranks the ideal ratio mask above Conv-TasNet (3.74 vs 3.22), but 40 listeners rank Conv-TasNet far higher (4.03 vs 3.51 MOS) - and it separates at 0.4 ms per frame on CPU.",
    "Table VII: when a magnitude-based metric and human ears disagree, trust the ears.",
    function (g) {
      var els = [], k;
      function pair(px, title, vA, vB, labelA, labelB, winTeal) {
        els.push(TX(g, px, 135, title, { "font-size": 15, "font-weight": 700, fill: C.ink }));
        var vals = [vA, vB], names = [labelA, labelB];
        for (k = 0; k < 2; k++) {
          var y = 160 + k * 52;
          els.push(TX(g, px, y + 14, names[k], { "font-size": 13, fill: C.sub }));
          els.push(S("rect", { x: px, y: y + 20, width: vals[k] * 78, height: 17, rx: 3, fill: (k === 0) === winTeal ? C.teal : "#3d5a80", opacity: 0 }, g));
          els.push(TX(g, px + vals[k] * 78 + 8, y + 34, "" + vals[k], { "font-size": 14, "font-weight": 700, fill: C.ink }));
        }
      }
      pair(60, "MOS (1-5, N=40) - humans", 4.03, 3.51, "Conv-TasNet", "IRM (ideal)", true);
      pair(420, "PESQ - the metric", 3.22, 3.74, "Conv-TasNet", "IRM (ideal)", false);
      els.push(TX(g, 60, 290, "clean reference: MOS 4.23, PESQ 4.50", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 60, 312, "per-utterance scatter (Fig. 3C): almost every Conv-TasNet dot", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 60, 330, "sits above the MOS=PESQ diagonal; IRM dots below it.", { "font-size": 13, fill: C.sub }));
      els.push(S("line", { x1: 420, y1: 344, x2: 900, y2: 344, stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 420, 360, "speed (Table VIII, CPU):", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 420, 382, "LSTM-TasNet 4.3 ms/frame   vs   Conv-TasNet 0.4 ms/frame", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 420, 404, "below the 2 ms frame length -> real-time on a laptop CPU", { "font-size": 13, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 250, c: C.teal, label: "MOS, 40 listeners (clean = 4.23)" },
        { x: 700, c: C.orange, label: "CPU time per frame (ms)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["4.03", "0.4"]);
        }
      };
    });

  var DUR = 2600, HOLD = 500;
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Conv-TasNet: no spectrogram, no phase", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Luo & Mesgarani (TASLP 2019): mask a learned waveform representation and beat ideal masks", { "font-size": 16, fill: C.sub });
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