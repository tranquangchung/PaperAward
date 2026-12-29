/* Libri-Light: A Benchmark for ASR with Limited or No Supervision
 * (Kahn, Rivière, Zheng et al. - ICASSP 2020, arXiv:1912.07875).
 * 60,000 hours of unlabeled Librivox audiobooks, tiny 1h/10h labeled
 * subsets, unsupervised CPC features scored by ABX, and CTC recognition
 * that reaches 46.1% WER with only 10 labeled hours.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/librilight-icassp2020.js"></script>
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
    var ang = Math.atan2(y2 - y1, x2 - y1), s = 7;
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

  function DOT(parent, x, y, r, color, ring) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: color }, parent);
    if (ring) S("circle", { cx: x, cy: y, r: r + 4, fill: "none", stroke: color, "stroke-width": 1.5 }, parent);
    return c;
  }

  /* deterministic PRNG so every render shows the same values */
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* simple waveform strip: vertical bars around a center line */
  function wave(g, x0, x1, yc, amp, color, seed, step) {
    var r = rng(seed), els = [], x;
    els.push(S("line", { x1: x0, y1: yc, x2: x1, y2: yc, stroke: C.line, "stroke-width": 1 }, g));
    for (x = x0; x <= x1; x += step) {
      var h = (0.25 + r()) * amp;
      els.push(S("line", { x1: x, y1: yc - h, x2: x, y2: yc + h, stroke: color, "stroke-width": 2, opacity: 0.85 }, g));
    }
    return els;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the unlabeled ocean ============ */
  step("Libri-Light scrapes volunteer Librivox audiobooks: 60,000 hours of speech with zero transcripts, minus speakers appearing in LibriSpeech dev/test; books with duplicate titles are set aside as a 4500-hour subset. Tiny labeled subsets (1h, 10h) come from LibriSpeech itself.",
    "60,000 unlabeled hours vs 10 labeled hours: the whole benchmark in two numbers.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "UNLABELED POOL - Librivox audiobooks (no transcripts)", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(S("rect", { x: 80, y: 136, width: 800, height: 96, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      var ws = wave(g, 100, 860, 184, 30, C.orange, 11, 6);
      for (k = 0; k < ws.length; k++) els.push(ws[k]);
      els.push(TX(g, 80, 262, "9,860 books  |  219,041 files  |  7,439 speakers  |  SNR spread from very noisy to clean (Fig. S1)", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 302, "LABELED LABELS - only from LibriSpeech, carved small:", { "font-size": 14, "font-weight": 700, fill: C.blue }));
      var boxes = [
        { x: 80, w: 150, t: "train-1h", s: "1 h" },
        { x: 250, w: 150, t: "train-10h", s: "10 h" },
        { x: 420, w: 330, t: "dev/test = LibriSpeech 5.4h splits", s: "eval only" }
      ];
      for (k = 0; k < boxes.length; k++) {
        els.push(S("rect", { x: boxes[k].x, y: 318, width: boxes[k].w, height: 76, rx: 8, fill: "#101826", stroke: C.blue, opacity: 0.7 }, g));
        els.push(TX(g, boxes[k].x + 14, 350, boxes[k].t, { "font-size": 15, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, boxes[k].x + 14, 376, boxes[k].s, { "font-size": 13, fill: C.blue }));
      }
      var ctr = makeCounters(g, [
        { x: 300, c: C.orange, label: "unlabeled hours (unlab-60k)" },
        { x: 660, c: C.blue, label: "labeled hours for training" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([String(Math.round(57706 * e)), String(Math.round(10 * e))]);
        }
      };
    });

  /* ============ scene 2 — curate and tag ============ */
  step("Raw downloads are noisy and mismatched. A VAD marks speech frames, SNR quantifies audio quality, genre tags are folded from the LibriVox metadata, and a 4-gram word-LM perplexity scores each file. Tags let you cut matched subsets: unlab-600 (577 h), unlab-6k (5,771 h), unlab-60k (57,706 h).",
    "Filter, tag, then sample subsets matched by quality and genre - no human listening required.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "TAG EVERY FILE", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(S("rect", { x: 80, y: 136, width: 360, height: 110, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push.apply(els, wave(g, 96, 424, 190, 26, C.orange, 5, 5));
      els.push(TX(g, 96, 160, "VAD: speech frames vs noise frames", { "font-size": 13, fill: C.ink }));
      els.push(TX(g, 96, 230, "SNR = 10 log10 (speech power / noise power)", { "font-size": 13, fill: C.teal }));
      /* SNR histogram */
      els.push(TX(g, 480, 122, "SNR HISTOGRAM (Fig. S1)", { "font-size": 14, "font-weight": 700, fill: C.blue }));
      els.push(S("rect", { x: 480, y: 136, width: 400, height: 110, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      var hh = [12, 30, 55, 78, 62, 40, 24, 12, 6, 3];
      var hb = [];
      for (k = 0; k < hh.length; k++) {
        hb.push(S("rect", { x: 505 + k * 36, y: 232 - hh[k], width: 26, height: hh[k], rx: 2, fill: C.blue, opacity: 0.85 }, g));
        els.push(hb[k]);
      }
      els.push(S("line", { x1: 495, y1: 232, x2: 865, y2: 232, stroke: C.line }, g));
      els.push(TX(g, 495, 252, "noisy", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 830, 252, "clean", { "font-size": 12, fill: C.dim }));
      /* subsets */
      els.push(TX(g, 80, 300, "MATCHED SUBSETS", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      var subs = [
        { x: 80, w: 250, n: "unlab-600", h: "577.2 h", d: "202 books, 489 speakers" },
        { x: 350, w: 250, n: "unlab-6k", h: "5,770.7 h", d: "1,106 books, 1,742 speakers" },
        { x: 620, w: 260, n: "unlab-60k", h: "57,706.4 h", d: "9,860 books, 7,439 speakers" }
      ];
      for (k = 0; k < subs.length; k++) {
        els.push(S("rect", { x: subs[k].x, y: 316, width: subs[k].w, height: 82, rx: 8, fill: "#101a17", stroke: C.teal, opacity: 0.7 }, g));
        els.push(TX(g, subs[k].x + 14, 344, subs[k].n, { "font-size": 15, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, subs[k].x + 14, 368, subs[k].h, { "font-size": 14, fill: C.teal }));
        els.push(TX(g, subs[k].x + 14, 388, subs[k].d, { "font-size": 12, fill: C.sub }));
      }
      var ctr = makeCounters(g, []);
      ctr.hide(0);
      return {
        update: function (t) {
          var e = ease(t);
          for (k = 0; k < hh.length; k++) {
            hb[k].setAttribute("height", (hh[k] * e).toFixed(1));
            hb[k].setAttribute("y", (232 - hh[k] * e).toFixed(1));
          }
        }
      };
    });

  /* ============ scene 3 — CPC pretraining ============ */
  step("CPC learns from audio alone: a 5-layer conv encoder maps the waveform to 10 ms embeddings, a 256-unit LSTM summarizes context, and a 1-layer transformer predictor must identify the true future representation among sampled negatives - for up to 12 steps ahead.",
    "No transcripts anywhere: the task IS to predict the future of the speech signal.",
    function (g) {
      var els = [], k;
      /* waveform input */
      els.push(TX(g, 80, 122, "RAW WAVEFORM", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(S("rect", { x: 80, y: 136, width: 240, height: 120, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      var ws = wave(g, 94, 306, 196, 34, C.orange, 3, 5);
      for (k = 0; k < ws.length; k++) els.push(ws[k]);
      els.push.apply(els, ARW(g, 326, 196, 380, 196, C.sub));
      /* encoder */
      els.push(TX(g, 386, 122, "CONV ENCODER", { "font-size": 14, "font-weight": 700, fill: C.blue }));
      els.push(S("rect", { x: 386, y: 136, width: 150, height: 120, rx: 8, fill: "#101826", stroke: C.blue, opacity: 0.7 }, g));
      for (k = 0; k < 5; k++) {
        els.push(S("rect", { x: 402, y: 150 + k * 20, width: 118 - k * 18, height: 12, rx: 3, fill: C.blue, opacity: 0.8 }, g));
      }
      els.push(TX(g, 392, 272, "strides [5,4,2,2,2]", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 392, 290, "160x downsample", { "font-size": 12, fill: C.dim }));
      els.push.apply(els, ARW(g, 542, 196, 596, 196, C.sub));
      /* sequence model */
      els.push(TX(g, 602, 122, "LSTM (256)", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(S("rect", { x: 602, y: 136, width: 130, height: 120, rx: 8, fill: "#101a17", stroke: C.teal, opacity: 0.7 }, g));
      for (k = 0; k < 4; k++) els.push(S("circle", { cx: 630 + k * 28, cy: 196, r: 11, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g));
      els.push.apply(els, ARW(g, 614, 196, 716, 196, C.teal, true));
      els.push.apply(els, ARW(g, 738, 196, 792, 196, C.sub));
      /* predictor */
      els.push(TX(g, 798, 122, "PREDICTOR", { "font-size": 14, "font-weight": 700, fill: C.red }));
      var predBox = S("rect", { x: 798, y: 136, width: 82, height: 120, rx: 8, fill: "#1d1218", stroke: C.red, opacity: 0.7 }, g);
      els.push(TX(g, 812, 190, "future", { "font-size": 13, fill: C.ink }));
      els.push(TX(g, 812, 210, "k = 1..12", { "font-size": 13, fill: C.red }));
      /* explanation rows */
      els.push(TX(g, 80, 330, "Training signal = contrastive: push up the dot product with the TRUE future frame, push down sampled negatives.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 360, "Same-speaker batches, batch 32 per GPU x 128 GPUs, about 2 days on V100s - all on unlabeled Librivox audio.", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 390, "The modified CPC scores 68.9% phoneme classification vs 65.5% original, with 4x fewer parameters.", { "font-size": 14, fill: C.teal }));
      var ctr = makeCounters(g, []);
      ctr.hide(0);
      return {
        update: function (t) { /* static diagram, pulse the predictor */
          var p = 0.55 + 0.4 * Math.abs(Math.sin(t * Math.PI));
          predBox.setAttribute("opacity", p.toFixed(2));
        }
      };
    });
  /* ============ scene 4 — ABX: features judged without labels ============ */
  step("ABX measures how well an audio embedding separates three phonemes (a, X, b) with no transcripts used to train the features - average error over all categories. dev-clean: MFCC 10.95, CPC-600 7.36, CPC-6k 6.51, CPC-60k 6.11. More unlabeled audio always helps (Table 2).",
    "ABX = 1 - theta averaged over categories: the cheaper the phoneme confusion, the better the features.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "ABX ERROR (%) - dev-clean, lower is better (Table 2)", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var vals = [
        { n: "MFCC", v: 10.95, c: C.dim },
        { n: "CPC-600", v: 7.36, c: C.blue },
        { n: "CPC-6k", v: 6.51, c: C.teal },
        { n: "CPC-60k", v: 6.11, c: C.red }
      ];
      var baseY = 400, maxH = 200, scale = maxH / 12;
      els.push(S("line", { x1: 100, y1: baseY, x2: 880, y2: baseY, stroke: C.line }, g));
      var bars = [], vls = [];
      for (k = 0; k < vals.length; k++) {
        var bx = 150 + k * 185;
        bars.push(S("rect", { x: bx, y: baseY, width: 110, height: 0, rx: 4, fill: vals[k].c, opacity: 0.9 }, g));
        els.push(bars[k]);
        els.push(TX(g, bx + 55, baseY + 24, vals[k].n, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        vls.push(TX(g, bx + 55, baseY - 10, "", { "font-size": 16, "font-weight": 800, fill: vals[k].c, "text-anchor": "middle" }));
        els.push(vls[k]);
      }
      els.push(TX(g, 80, 152, "The gap MFCC -> CPC-60k (10.95 -> 6.11) is what 57,706 unlabeled hours buys.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 176, "Same ordering on the harder 'across' speakers condition (20.94 -> 8.05).", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, []);
      ctr.hide(0);
      return {
        update: function (t) {
          var e = ease(t);
          for (k = 0; k < vals.length; k++) {
            var h = vals[k].v * scale * e;
            bars[k].setAttribute("height", h.toFixed(1));
            bars[k].setAttribute("y", (baseY - h).toFixed(1));
            vls[k].textContent = (vals[k].v * e).toFixed(2);
            vls[k].setAttribute("y", (baseY - h - 10).toFixed(1));
          }
        }
      };
    });

  /* ============ scene 5 — CTC with 10 labels + pseudo-labels ============ */
  step("Recognition fine-tunes an LSTM CTC layer on pretrained CPC with only 1h or 10h of LibriSpeech labels; separate MFSC TDS models (20M/37M params) are trained from scratch as baselines. Pseudo-labeling then has the model transcribe unlab-60k (beam 1000 + 4-gram LM) and retrain: dev-clean WER 34.0 -> 30.5 with pseudo-labels at 10h (Table 4).",
    "Labels for 10 hours, transcripts for 57,706 hours - the corpus labels itself.",
    function (g) {
      var els = [], k;
      var boxes = [
        { x: 80, w: 190, t: "frozen CPC", s: "features from 60k h" },
        { x: 310, w: 190, t: "TDS + CTC", s: "trained on 1h / 10h" },
        { x: 540, w: 190, t: "transcribe", s: "beam 1000, 4-gram LM" },
        { x: 770, w: 110, t: "unlab-60k", s: "pseudo labels" }
      ];
      for (k = 0; k < boxes.length; k++) {
        els.push(S("rect", { x: boxes[k].x, y: 140, width: boxes[k].w, height: 96, rx: 8, fill: "#101826", stroke: C.blue, opacity: 0.7 }, g));
        els.push(TX(g, boxes[k].x + 14, 176, boxes[k].t, { "font-size": 15, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, boxes[k].x + 14, 204, boxes[k].s, { "font-size": 12, fill: C.sub }));
        if (k < 3) els.push.apply(els, ARW(g, boxes[k].x + boxes[k].w + 6, 188, boxes[k + 1].x - 8, 188, C.sub));
      }
      els.push(TX(g, 80, 280, "Pseudo-labels feed back into the loop - the same model, retrained on its own transcripts.", { "font-size": 14, fill: C.teal }));
      els.push.apply(els, ARW(g, 825, 242, 825, 300, C.teal, true));
      els.push.apply(els, ARW(g, 825, 300, 175, 300, C.teal, true));
      els.push.apply(els, ARW(g, 175, 300, 175, 244, C.teal, true));
      els.push(TX(g, 80, 340, "dev-clean WER, grapheme MFSC input: 10h = 34.0% raw -> 30.5% with pseudo-labels (+language model).", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 370, "Phoneme output at 1h actually gets worse with pseudo-labels (81.1 -> 84.3) - more data is not always better.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "labeled hours for CTC" },
        { x: 660, c: C.orange, label: "pseudo-labeled hours" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([String(Math.round(10 * e)), String(Math.round(57706 * e))]);
        }
      };
    });

  /* ============ scene 6 — headline result ============ */
  step("Headline (Table 4, dev-clean WER): fully supervised systems trained on 1000h of labels reach 3.4-4.6%. Libri-Light's CPC-60k + 10 labeled hours reaches 46.1% - and pseudo-labeling closes more of the gap. Ten labeled hours still leave 46% WER: far from supervised, but a measurable baseline.",
    "46.1% vs 4.6% WER on test-clean: 96x less labeling, a system anyone can build.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "TEST-CLEAN WER (%) - Table 4", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var vals = [
        { n: "supervised\n960h labels", v: 4.6, c: C.dim },
        { n: "CPC-60k\n+ 10h labels", v: 46.1, c: C.teal }
      ];
      var baseY = 400, maxH = 210, scale = maxH / 50;
      els.push(S("line", { x1: 100, y1: baseY, x2: 880, y2: baseY, stroke: C.line }, g));
      var bars = [], vls = [];
      for (k = 0; k < vals.length; k++) {
        var bx = 220 + k * 380;
        bars.push(S("rect", { x: bx, y: baseY, width: 130, height: 0, rx: 4, fill: vals[k].c, opacity: 0.9 }, g));
        els.push(bars[k]);
        var nl = vals[k].n.split("\n");
        els.push(TX(g, bx + 65, baseY + 24, nl[0], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        els.push(TX(g, bx + 65, baseY + 42, nl[1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" }));
        vls.push(TX(g, bx + 65, baseY - 10, "", { "font-size": 24, "font-weight": 800, fill: vals[k].c, "text-anchor": "middle" }));
        els.push(vls[k]);
      }
      els.push(TX(g, 80, 152, "Semi-supervised hybrid (seq. discrimination) with all labels: 3.4%. Libri-Light stays fully open.", { "font-size": 14, fill: C.sub }));
      return {
        update: function (t) {
          var e = ease(t);
          for (k = 0; k < vals.length; k++) {
            var h = vals[k].v * scale * e;
            bars[k].setAttribute("height", h.toFixed(1));
            bars[k].setAttribute("y", (baseY - h).toFixed(1));
            vls[k].textContent = (vals[k].v * e).toFixed(1);
            vls[k].setAttribute("y", (baseY - h - 12).toFixed(1));
          }
        }
      };
    });

  /* ============ engine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" });
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Libri-Light: 60k hours of unlabeled speech", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kahn et al. (ICASSP 2020): CPC pretraining + CTC recognition with only 1-10 labeled hours", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var api = st.build(g);
      return { st: st, g: g, api: api };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button"); bPrev.textContent = "Prev"; bPrev.style.cssText = btnCss;
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause"; bPlay.style.cssText = btnCss;
    var bNext = document.createElement("button"); bNext.textContent = "Next"; bNext.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;line-height:1.4;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = { idx: 0, t: 1, playing: false, last: 0, raf: 0 };

    function show(i) {
      for (var k = 0; k < scenes.length; k++) scenes[k].g.style.display = k === i ? "" : "none";
      scenes[i].api.update(1);
      footerTx.textContent = scenes[i].st.footer;
      capTx.textContent = scenes[i].st.caption;
      indTx.textContent = "step " + (i + 1) + " / " + scenes.length;
    }
    function goto(i) {
      state.idx = clamp(i, 0, scenes.length - 1);
      state.t = 1; state.playing = false; bPlay.textContent = "Play";
      if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
      show(state.idx);
    }
    function tick(ts) {
      state.raf = requestAnimationFrame(tick);
      if (!state.last) state.last = ts;
      var dt = Math.min(64, ts - state.last); state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) {
          if (state.idx < scenes.length - 1) { state.idx++; state.t = 0; show(state.idx); }
          else { state.playing = false; bPlay.textContent = "Replay"; state.t = 1; }
        }
        scenes[state.idx].api.update(clamp(state.t, 0, 1));
      }
    }
    function play() {
      state.playing = true; bPlay.textContent = "Pause";
      if (!state.raf) { state.last = 0; state.raf = requestAnimationFrame(tick); }
    }
    bPrev.addEventListener("click", function () { goto(state.idx - 1); });
    bNext.addEventListener("click", function () { goto(state.idx + 1); });
    bPlay.addEventListener("click", function () {
      if (state.playing) { state.playing = false; bPlay.textContent = "Play"; }
      else { if (state.t >= 1) state.t = 0; if (state.idx === scenes.length - 1 && state.t >= 1) state.idx = 0; play(); show(state.idx); }
    });

    if (qStep >= 1 && qStep <= scenes.length) { state.idx = qStep - 1; state.t = 1; }
    show(state.idx);
    var prm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prm && !(qStep >= 1)) { state.t = 0; play(); scenes[state.idx].api.update(0); }

    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();
