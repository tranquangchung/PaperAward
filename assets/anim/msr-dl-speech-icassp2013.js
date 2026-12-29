/* Recent advances in deep learning for speech research at Microsoft (Deng, Li, Huang, Yao, Yu, Seide,
 * Seltzer, Zweig, He, Williams, Gong, Acero - ICASSP 2013).
 * The survey that documented ASR's deep-learning handover: log filter-banks beat MFCC for DNNs,
 * multi-task trunks (mixed-bandwidth, multilingual) build universal features, DNNs are noise-robust
 * by default, and tiny-data adaptation needs a KL leash.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/msr-dl-speech-icassp2013.js"></script>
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

  /* ============ scene 1 — the end of MFCC ============ */
  step("Same DNN, same 72 h of voice-search audio - only the input changes. Log filter-banks beat MFCC (29.9 vs 31.6 WER); the best GMM-HMM sits at 34.7.",
    "The 30-year MFCC era ends: DNNs read rawer spectra and win.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 118, "voice-search WER, 72 h training, same DNN-HMM:", { "font-size": 14, fill: C.sub }));
      var rows = [
        ["Best GMM-HMM (MFCC, fMPE+BMMI)", 34.7, C.red],
        ["DNN (MFCC)", 31.6, C.orange],
        ["DNN (256 log FFT bins)", 32.3, C.orange],
        ["DNN (29 log filter-banks)", 30.1, C.blue],
        ["DNN (40 log filter-banks)", 29.9, C.teal]
      ];
      for (k = 0; k < 5; k++) {
        var y = 132 + k * 52;
        els.push(TX(g, 80, y + 18, rows[k][0], { "font-size": 14, fill: k === 4 ? C.ink : C.sub, "font-weight": k === 4 ? 800 : 400 }));
        els.push(S("rect", { x: 380, y: y, width: rows[k][1] * 13, height: 26, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 392 + rows[k][1] * 13, y + 19, rows[k][1].toFixed(1) + " %", { "font-size": 15, "font-weight": 800, fill: rows[k][2] }));
      }
      els.push(TX(g, 80, 402, "raw FFT (32.3) still loses to filter-banks: DNNs had not learned Mel-scale weights yet.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "best WER: 40 log filter-banks" },
        { x: 660, c: C.red, label: "best GMM-HMM on MFCC" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["29.9 %", "34.7 %"]);
        }
      };
    });

  /* ============ scene 2 — convolution over spectra ============ */
  step("Spectra make invariances explicit: a CNN with pooling tuned between frequency-shift invariance and formant discrimination cuts TIMIT phone error 20.4 to 19.7, and dropout takes it to 18.7.",
    "CNN + pooling + dropout: TIMIT phone error 20.4% -> 18.7%.",
    function (g) {
      var els = [], k, j;
      els.push(TX(g, 80, 122, "log filter-bank spectrogram:", { "font-size": 14, fill: C.sub }));
      for (j = 0; j < 4; j++) {
        for (k = 0; k < 8; k++) {
          var v = 0.25 + 0.6 * Math.abs(Math.sin(j * 1.7 + k * 0.9));
          els.push(S("rect", { x: 90 + k * 26, y: 138 + j * 26, width: 24, height: 24, rx: 3, fill: C.blue, opacity: 0.15 + v * 0.5 }, g));
        }
      }
      els.push(S("rect", { x: 86, y: 134, width: 216, height: 108, rx: 6, fill: "none", stroke: C.teal, opacity: 0 }, g));
      els.push.apply(els, ARW(g, 194, 248, 194, 272, C.teal, false));
      els.push(S("rect", { x: 104, y: 276, width: 180, height: 44, rx: 6, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 194, 296, "conv + maxpool", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 194, 313, "pooling = invariance", { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 290, 298, 330, 298, C.orange, false));
      els.push(S("rect", { x: 336, y: 276, width: 130, height: 44, rx: 6, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 401, 296, "dropout", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange }));
      els.push(TX(g, 401, 313, "regularizer", { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 600, 122, "TIMIT core-test phone error:", { "font-size": 14, fill: C.sub }));
      var rows = [["plain CNN", 20.4, C.red], ["+ tuned pooling", 19.7, C.orange], ["+ dropout", 18.7, C.teal]];
      for (k = 0; k < 3; k++) {
        var y = 150 + k * 66;
        els.push(TX(g, 600, y + 16, rows[k][0], { "font-size": 14, fill: C.sub }));
        els.push(S("rect", { x: 600, y: y + 24, width: (rows[k][1] - 17) * 80, height: 24, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 612 + (rows[k][1] - 17) * 80, y + 42, rows[k][1].toFixed(1) + " %", { "font-size": 15, "font-weight": 800, fill: rows[k][2] }));
      }
      els.push(TX(g, 80, 402, "none of this error analysis was possible while the front-end threw structure away.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "final TIMIT phone error" },
        { x: 660, c: C.red, label: "starting point" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["18.7 %", "20.4 %"]);
        }
      };
    });

  /* ============ scene 3 — the multi-task trunk ============ */
  step("One trunk, many tasks: shared hidden layers across 16/8-kHz audio and 4 languages. For a 9-hour target, freeze the trunk and retrain only the new top layer: 30.9 -> 27.3, or 25.3 with four sources.",
    "Shared trunks transfer: freeze them, retrain one head, beat monolingual training.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "mixed-bandwidth, multilingual DNN (Fig. 1b):", { "font-size": 14, fill: C.sub }));
      els.push(S("rect", { x: 80, y: 136, width: 360, height: 30, rx: 5, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 96, 156, "16 kHz + 8 kHz audio - FRA DEU ESP ITA", { "font-size": 13, fill: C.ink }));
      els.push.apply(els, ARW(g, 260, 168, 260, 184, C.blue, false));
      els.push(S("rect", { x: 110, y: 188, width: 300, height: 26, rx: 4, fill: "#14324a", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 126, 206, "hidden layers - shared, universal", { "font-size": 13, fill: C.blue }));
      els.push(S("rect", { x: 110, y: 220, width: 300, height: 26, rx: 4, fill: "#14324a", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 126, 238, "(7 layers x 2000 units)", { "font-size": 12, fill: C.dim }));
      var heads = ["FRA", "DEU", "ESP", "ITA", "ENU*"];
      for (k = 0; k < 5; k++) {
        els.push(S("rect", { x: 96 + k * 74, y: 268, width: 62, height: 30, rx: 5, fill: k === 4 ? "#12352c" : "#141b23", stroke: k === 4 ? C.teal : C.line, opacity: 0 }, g));
        els.push(TX(g, 127 + k * 74, 288, heads[k], { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: k === 4 ? C.teal : C.sub }));
        els.push.apply(els, ARW(g, 127 + k * 74, 250, 127 + k * 74, 264, k === 4 ? C.teal : C.blue, k === 4));
      }
      els.push(TX(g, 96, 322, "* 9 h target: new top layer only - the trunk stays frozen", { "font-size": 12, fill: C.teal }));
      els.push(TX(g, 560, 122, "WER on 9 h English target:", { "font-size": 14, fill: C.sub }));
      var rows = [
        ["ENU alone", 30.9, C.red],
        ["+ FRA, all layers", 30.6, C.orange],
        ["+ FRA, top layer", 27.3, C.blue],
        ["+ 4 langs, top layer", 25.3, C.teal]
      ];
      for (k = 0; k < 4; k++) {
        var y = 148 + k * 56;
        els.push(TX(g, 560, y + 16, rows[k][0], { "font-size": 13, fill: k === 3 ? C.ink : C.sub, "font-weight": k === 3 ? 800 : 400 }));
        els.push(S("rect", { x: 560, y: y + 22, width: rows[k][1] * 10, height: 22, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 570 + rows[k][1] * 10, y + 39, rows[k][1].toFixed(1) + " %", { "font-size": 14, "font-weight": 800, fill: rows[k][2] }));
      }
      els.push(TX(g, 80, 402, "full retraining overfits 9 h (30.6); freezing keeps the phonetics the trunk already knows.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "9 h target, top-layer transfer" },
        { x: 660, c: C.red, label: "9 h target, monolingual" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["25.3 %", "30.9 %"]);
        }
      };
    });

  /* ============ scene 4 — Aurora-4: robustness is learned ============ */
  step("On Aurora-4 (noisy, mismatched WSJ0), a plain 7x2000 DNN-HMM with zero compensation averages 13.4 WER - beating GMMs with MPE+VAT (15.3) and derivative kernels (14.8), in a single pass.",
    "Noise robustness lives in the hidden features: 13.4 vs 15.3 for adapted GMMs.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 118, "Aurora-4 average WER over test sets A-D:", { "font-size": 14, fill: C.sub }));
      var rows = [
        ["GMM-HMM (baseline)", 23.9, C.red, "no compensation"],
        ["GMM (MPE + VAT)", 15.3, C.orange, "noise-adaptive training"],
        ["GMM + derivative kernels", 14.8, C.orange, "features from HMM likelihoods"],
        ["DNN-HMM (7 x 2000)", 13.4, C.teal, "nothing extra, one pass"]
      ];
      for (k = 0; k < 4; k++) {
        var y = 136 + k * 56;
        els.push(TX(g, 80, y + 18, rows[k][0], { "font-size": 14, fill: k === 3 ? C.ink : C.sub, "font-weight": k === 3 ? 800 : 400 }));
        els.push(TX(g, 80, y + 38, rows[k][3], { "font-size": 12, fill: C.dim }));
        els.push(S("rect", { x: 380, y: y, width: rows[k][1] * 21, height: 28, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 392 + rows[k][1] * 21, y + 20, rows[k][1].toFixed(1) + " %", { "font-size": 15, "font-weight": 800, fill: rows[k][2] }));
      }
      els.push(TX(g, 80, 378, "GMM systems need multiple adaptation passes; the DNN needs none.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 400, "The one sore spot: hardest test set D, where the DNN (20.0) trails GMM+kernels (19.0).", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "plain DNN-HMM average" },
        { x: 660, c: C.red, label: "GMM baseline average" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["13.4 %", "23.9 %"]);
        }
      };
    });

  /* ============ scene 5 — adapting with a KL leash ============ */
  step("Plenty of data: fDLR-SGD cuts WER 34.1 to 28.5. Five utterances: fDLR degrades to 36.5 - worse than doing nothing - while a symmetric-KL leash to the base model holds 32.1.",
    "Tiny-data adaptation needs a leash: KL regularization 32.1 vs fDLR 36.5.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "large-vocab task, DNN baseline 34.1 %:", { "font-size": 14, fill: C.sub }));
      var cols = [170, 300, 380, 460];
      els.push(TX(g, 80, 156, "method", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, cols[1], 156, "SGD", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, cols[2], 156, "batch", { "font-size": 13, fill: C.dim }));
      var rows = [
        ["+ AdaptSoftMax", "29.4", "30.9", C.blue],
        ["+ fDLR", "28.5", "-", C.teal]
      ];
      for (k = 0; k < 2; k++) {
        els.push(TX(g, 80, 190 + k * 34, rows[k][0], { "font-size": 14, fill: C.ink }));
        els.push(TX(g, cols[1], 190 + k * 34, rows[k][1] + " %", { "font-size": 14, "font-weight": 700, fill: rows[k][3] }));
        els.push(TX(g, cols[2], 190 + k * 34, rows[k][2] === "-" ? "-" : rows[k][2] + " %", { "font-size": 14, fill: C.sub }));
      }
      els.push(TX(g, 80, 268, "only 5-200 adaptation utterances:", { "font-size": 14, fill: C.sub }));
      var hcols = [80, 210, 290, 370];
      var hdr = ["utterances", "200", "50", "5"];
      for (k = 0; k < 4; k++) els.push(TX(g, hcols[k], 300, hdr[k], { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 330, "fDLR", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 210, 330, "28.5", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 290, 330, "30.4", { "font-size": 14, fill: C.orange }));
      els.push(TX(g, 370, 330, "36.5", { "font-size": 14, "font-weight": 800, fill: C.red }));
      els.push(TX(g, 80, 360, "KL-regularized", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 210, 360, "27.5", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 290, 360, "28.4", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 370, 360, "32.1", { "font-size": 14, "font-weight": 800, fill: C.teal }));
      /* the leash illustration */
      els.push(S("circle", { cx: 660, cy: 190, r: 34, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 660, 195, "base", { "font-size": 13, "text-anchor": "middle", fill: C.blue }));
      els.push(S("circle", { cx: 830, cy: 300, r: 34, fill: "#12352c", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 830, 296, "adapted", { "font-size": 12, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 830, 312, "DNN", { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 686, 212, 806, 282, C.teal, true));
      els.push(TX(g, 700, 260, "symmetric KL", { "font-size": 13, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 700, 280, "penalty, both", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 700, 298, "directions", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 600, 380, "5 utterances cannot define the surface -", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 600, 400, "so adaptation is measured against the base.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "KL reg. with 5 utterances" },
        { x: 660, c: C.red, label: "fDLR with 5 utterances" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["32.1 %", "36.5 %"]);
        }
      };
    });

  /* ============ scene 6 — the headline ============ */
  step("The trajectory this survey pinned down: on Switchboard, WER fell from 23% (GMM prior art) to as low as 13%. The agenda ahead: better architectures, more scale, new applications.",
    "Switchboard 23% -> 13%: the deep-learning handover, documented.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 130, "Switchboard WER:", { "font-size": 15, fill: C.sub }));
      var rows = [
        ["GMM-HMM prior art", 23, C.red],
        ["deep systems, 2012-13", 13, C.teal]
      ];
      for (k = 0; k < 2; k++) {
        var y = 156 + k * 84;
        els.push(TX(g, 80, y + 20, rows[k][0], { "font-size": 16, "font-weight": k ? 800 : 600, fill: k ? C.ink : C.sub }));
        els.push(S("rect", { x: 80, y: y + 30, width: rows[k][1] * 26, height: 34, rx: 5, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 96 + rows[k][1] * 26, y + 55, rows[k][1] + " %", { "font-size": 18, "font-weight": 800, fill: rows[k][2] }));
      }
      els.push(TX(g, 80, 344, "Three directions the survey set for the next five years:", { "font-size": 14, fill: C.sub }));
      var dirs = ["better architectures", "bigger scale", "new applications"];
      for (k = 0; k < 3; k++) {
        els.push(S("rect", { x: 80 + k * 280, y: 360, width: 250, height: 34, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, 205 + k * 280, 382, (k + 1) + ") " + dirs[k], { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      }
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "Switchboard WER, deep era" },
        { x: 660, c: C.red, label: "Switchboard WER, GMM era" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["13 %", "23 %"]);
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
    TX(svg, 40, 54, "Microsoft 2013: when DNNs ate speech", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Deng, Li, Huang et al. (ICASSP 2013): the survey that recorded ASR's deep-learning handover", { "font-size": 16, fill: C.sub });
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