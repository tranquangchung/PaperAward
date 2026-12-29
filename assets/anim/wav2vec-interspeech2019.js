/* wav2vec: Unsupervised Pre-Training for Speech Recognition (Schneider, Baevski, Collobert, Auli - Interspeech 2019).
 * Contrastive next-step pre-training on raw audio, then a frozen feature swap into wav2letter++:
 * 2.43% nov92 WER with a character ConvLM, beating Deep Speech 2 with 100x less labeled data.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/wav2vec-interspeech2019.js"></script>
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

  /* ============ scene 1 — the label problem ============ */
  step("Transcription is the bottleneck: Deep Speech 2 needed 12,000 labeled hours, wav2vec needs recordings nobody transcribed.",
    "Transcripts are the bottleneck: 960 unlabeled hours plus 81 labeled ones beat Deep Speech 2 trained on 12K labeled hours.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "How much data each system consumes:", { "font-size": 15, fill: C.sub }));
      els.push(S("rect", { x: 80, y: 138, width: 620, height: 28, rx: 4, fill: "#23303d", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 92, 157, "Deep Speech 2: 12,000 labeled hours (transcribed)", { "font-size": 13, fill: C.ink }));
      els.push(S("rect", { x: 80, y: 182, width: 50, height: 28, rx: 4, fill: C.teal, opacity: 0 }, g));
      els.push(TX(g, 142, 201, "wav2vec pre-training: 960 unlabeled hours (any recording)", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 80, 234, "(bar lengths to scale)", { "font-size": 12, fill: C.dim }));
      els.push(wave(g, 80, 880, 300, 26, C.teal));
      els.push(TX(g, 80, 262, "raw audio: no transcript needed", { "font-size": 14, fill: C.sub }));
      for (k = 0; k < 3; k++) {
        els.push(TX(g, 120 + k * 300, 350, ["no labels", "no phones", "no alignment"][k], { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange }));
      }
      els.push(TX(g, 480, 392, "Listen first, label later: structure is learned from audio alone, then handed to ASR.", { "font-size": 14, "text-anchor": "middle", fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "labeled hours Deep Speech 2 needed" },
        { x: 660, c: C.teal, label: "unlabeled hours wav2vec used" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["12K h", "960 h"]);
        }
      };
    });

  /* ============ scene 2 — two convolutional stacks ============ */
  step("Two stacked causal CNNs turn raw audio into context vectors: CNN1 makes local features z, CNN2 pools them into c.",
    "CNN1 makes local features z; CNN2 pools them into context vectors c.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "context vectors c - the recognizer's new input", { "font-size": 14, fill: C.sub }));
      for (k = 0; k < 5; k++) {
        var hotC = (k === 2);
        els.push(S("rect", { x: 80 + k * 160, y: 136, width: 152, height: 44, rx: 5, fill: hotC ? "#12352c" : "#141b23", stroke: hotC ? C.teal : C.line, opacity: 0 }, g));
        if (hotC) els.push(TX(g, 156, 163, "c_i (~210 ms)", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      }
      els.push(TX(g, 80, 222, "encoder features z: one every 10 ms, 512-dim, ~30 ms span", { "font-size": 14, fill: C.sub }));
      for (k = 0; k < 14; k++) {
        var hotZ = (k === 5);
        els.push(S("rect", { x: 80 + k * 58, y: 236, width: 50, height: 40, rx: 4, fill: hotZ ? "#1b2a3d" : "#141b23", stroke: hotZ ? C.blue : C.line, opacity: 0 }, g));
        if (hotZ) els.push(TX(g, 105, 261, "z_i", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      }
      els.push(TX(g, 80, 348, "raw waveform, 16 kHz", { "font-size": 14, fill: C.sub }));
      els.push(wave(g, 80, 880, 400, 26, C.teal));
      els = els.concat(ARW(g, 480, 368, 480, 288, C.orange));
      els.push(TX(g, 498, 334, "CNN1: 5 causal conv layers (encoder)", { "font-size": 13, fill: C.orange }));
      els = els.concat(ARW(g, 480, 228, 480, 190, C.orange));
      els.push(TX(g, 498, 214, "CNN2: 9 causal conv layers (context net)", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 80, 466, "Every box sees only the past (causal), so c_i is ready the moment the frame arrives.", { "font-size": 14, fill: C.sub }));
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
        }
      };
    });
  /* ============ scene 3 — the contrastive task ============ */
  step("At each position the model must recognize the true future feature among 10 distractors from the same utterance.",
    "Eq. 1: the true future z must outscore 10 same-utterance negatives.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "One position of the contrastive task (Eq. 1)", { "font-size": 15, fill: C.sub }));
      els.push(S("rect", { x: 80, y: 230, width: 120, height: 52, rx: 6, fill: "#12352c", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 140, 262, "c_i", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.ink }));
      els = els.concat(ARW(g, 204, 256, 326, 256, C.sub));
      els.push(S("rect", { x: 330, y: 230, width: 150, height: 52, rx: 6, fill: "#231b12", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 405, 262, "h_k(·) linear head", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 80, 330, "score = sigmoid(z^T h_k(c_i))", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 358, "push the positive UP,", { "font-size": 14, fill: C.teal }));
      els.push(TX(g, 80, 380, "negatives DOWN", { "font-size": 14, fill: C.red }));
      els.push(S("rect", { x: 620, y: 146, width: 170, height: 44, rx: 5, fill: "#12352c", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 705, 173, "z(i+k) TRUE future", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      els.push(S("rect", { x: 806, y: 158, width: 100, height: 20, rx: 3, fill: C.teal, opacity: 0 }, g));
      els.push(TX(g, 856, 206, "0.9", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      var negW = [30, 18, 36, 14, 24];
      for (k = 0; k < 5; k++) {
        var yy = 212 + k * 46;
        els.push(S("rect", { x: 620, y: yy, width: 170, height: 38, rx: 5, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
        els.push(TX(g, 705, yy + 24, "negative " + (k + 1), { "font-size": 13, "text-anchor": "middle", fill: C.sub }));
        els.push(S("rect", { x: 806, y: yy + 9, width: negW[k], height: 20, rx: 3, fill: C.red, opacity: 0 }, g));
        els = els.concat(ARW(g, 484, 256, 612, yy + 19, C.dim, true));
      }
      els.push(TX(g, 705, 452, "+ 5 more negatives", { "font-size": 13, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 80, 466, "λ = 10 negatives from the same utterance; K = 12 prediction steps per crop.", { "font-size": 14, fill: C.sub }));
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
        }
      };
    });

  /* ============ scene 4 — swap the features ============ */
  step("Downstream, the pre-trained encoder is frozen and its context vectors simply replace log-mel filterbanks inside the recognizer.",
    "Only the input changes: frozen c replaces 80-dim log-mels inside the AM.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "Before: hand-designed features", { "font-size": 15, fill: C.sub }));
      els.push(TX(g, 560, 122, "After: learned features", { "font-size": 15, fill: C.teal }));
      els.push(S("rect", { x: 110, y: 142, width: 300, height: 48, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 260, 171, "log-mel filterbanks (80-dim)", { "font-size": 14, "text-anchor": "middle", fill: C.ink }));
      els = els.concat(ARW(g, 260, 194, 260, 234, C.sub));
      els.push(S("rect", { x: 110, y: 238, width: 300, height: 48, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 260, 267, "wav2letter++ acoustic model", { "font-size": 14, "text-anchor": "middle", fill: C.ink }));
      els = els.concat(ARW(g, 260, 290, 260, 326, C.sub));
      els.push(TX(g, 260, 352, "nov92 WER 5.64%", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.red }));
      els.push(S("rect", { x: 570, y: 142, width: 300, height: 48, rx: 6, fill: "#12352c", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 720, 171, "context vectors c (512-dim)", { "font-size": 14, "text-anchor": "middle", fill: C.ink }));
      els = els.concat(ARW(g, 720, 194, 720, 234, C.teal));
      els.push(S("rect", { x: 570, y: 238, width: 300, height: 48, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 720, 267, "wav2letter++ acoustic model", { "font-size": 14, "text-anchor": "middle", fill: C.ink }));
      els = els.concat(ARW(g, 720, 290, 720, 326, C.teal));
      els.push(TX(g, 720, 352, "nov92 WER 4.32%", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.teal }));
      els = els.concat(ARW(g, 418, 166, 562, 166, C.orange));
      els.push(TX(g, 490, 152, "swap the input", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.orange }));
      for (k = 0; k < 2; k++) {
        els.push(TX(g, 480, 398 + k * 26, ["same model, same labeled data, same decoder", "the encoder stays frozen: no gradients flow back into it"][k], { "font-size": 14, "text-anchor": "middle", fill: C.sub }));
      }
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
        }
      };
    });
  /* ============ scene 5 — the low-resource drop ============ */
  step("When labeled data is scarce the gap explodes: with 8 labeled hours pre-training cuts WER by 36-40% relative.",
    "Same recognizer, 8 labeled hours: pre-training cuts WER 36-40% relative.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "Simulated low resource: only 8 labeled hours (si284)", { "font-size": 15, fill: C.sub }));
      els.push(S("rect", { x: 80, y: 150, width: 16, height: 16, rx: 3, fill: C.blue, opacity: 0 }, g));
      els.push(TX(g, 104, 163, "baseline (log-mel)", { "font-size": 13, fill: C.sub }));
      els.push(S("rect", { x: 300, y: 150, width: 16, height: 16, rx: 3, fill: C.teal, opacity: 0 }, g));
      els.push(TX(g, 324, 163, "wav2vec (Librispeech pre-training)", { "font-size": 13, fill: C.sub }));
      els.push(S("line", { x1: 120, y1: 420, x2: 880, y2: 420, stroke: C.line, opacity: 0 }, g));
      var bars = [
        { x: 200, h: 185, c: C.blue, v: "23.1", grp: 0 },
        { x: 310, h: 110, c: C.teal, v: "13.8", grp: 0 },
        { x: 600, h: 122, c: C.blue, v: "15.2", grp: 1 },
        { x: 710, h: 78, c: C.teal, v: "9.7", grp: 1 }
      ];
      for (k = 0; k < bars.length; k++) {
        var b = bars[k];
        els.push(S("rect", { x: b.x, y: 420 - b.h, width: 90, height: b.h, rx: 4, fill: b.c, opacity: 0 }, g));
        els.push(TX(g, b.x + 45, 420 - b.h - 10, b.v, { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.ink }));
      }
      els.push(TX(g, 300, 448, "nov93dev", { "font-size": 14, "text-anchor": "middle", fill: C.sub }));
      els.push(TX(g, 300, 474, "-40% relative", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 700, 448, "nov92", { "font-size": 14, "text-anchor": "middle", fill: C.sub }));
      els.push(TX(g, 700, 474, "-36% relative", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal }));
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
        }
      };
    });

  /* ============ scene 6 — the headline ============ */
  step("Full-resource WSJ: the same swap with a character ConvLM reaches 2.43% WER, below Deep Speech 2 trained on 12K labeled hours.",
    "Char ConvLM: 2.43% nov92 WER beats Deep Speech 2's 3.1% - 100x fewer labels.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "WSJ nov92 WER, 81 labeled hours (4-gram LM unless noted)", { "font-size": 15, fill: C.sub }));
      var rows = [
        { lab: "Baseline (log-mel)", v: 5.64, vt: "5.64%", c: C.blue, fill: "#1b2a3d", txt: C.ink },
        { lab: "wav2vec Libri 960 h", v: 4.57, vt: "4.57%", c: C.teal, fill: "#12352c", txt: C.ink },
        { lab: "wav2vec large", v: 4.32, vt: "4.32%", c: C.teal, fill: "#12352c", txt: C.ink },
        { lab: "Deep Speech 2 (12K h labeled)", v: 3.1, vt: "3.1%", c: C.red, fill: "#2a1620", txt: C.sub },
        { lab: "wav2vec large + char ConvLM", v: 2.43, vt: "2.43%", c: C.teal, fill: "#164a3c", txt: C.ink }
      ];
      for (k = 0; k < rows.length; k++) {
        var r = rows[k], y = 152 + k * 50, w = r.v * 80;
        els.push(TX(g, 410, y + 20, r.lab, { "font-size": 13, "text-anchor": "end", fill: r.txt }));
        els.push(S("rect", { x: 430, y: y, width: w, height: 28, rx: 4, fill: r.fill, stroke: r.c, opacity: 0 }, g));
        els.push(TX(g, 430 + w + 10, y + 20, r.vt, { "font-size": 15, "font-weight": 800, fill: r.c }));
      }
      els.push(TX(g, 80, 434, "Char ConvLM winner: 2.43% WER and 0.99% LER - better than systems with 100x more labels.", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 466, "Table 1. The frozen feature swap alone beats every tuned baseline at equal labeled data.", { "font-size": 14, fill: C.sub }));
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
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
    TX(svg, 40, 54, "wav2vec: hear speech before you label it", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Schneider, Baevski, Collobert & Auli (Interspeech 2019): contrastive pre-training on raw audio", { "font-size": 17, fill: C.sub });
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