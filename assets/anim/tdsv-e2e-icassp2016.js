/* End-to-End Text-Dependent Speaker Verification
 * (Heigold, Lopez-Moreno, Bengio, Shazeer - ICASSP 2016, arXiv:1509.08062).
 * Folds the whole verification protocol - encoder, in-network enrollment
 * averaging, cosine score, logistic threshold - into ONE network trained
 * with the verification decision itself. Precursor of the GE2E loss.
 * All numbers from the paper: Tables 2-4 and Figure 4.
 * Animated explainer for the PaperAward site.
 * Usage: <script src="assets/anim/tdsv-e2e-icassp2016.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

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

  /* ============ scene 1 — the task ============ */
  step("Text-dependent verification asks one question: given a few reference utterances from a claimed speaker, is this test utterance really that person? At Google the phrase is fixed - the 0.6-second 'Ok Google' password - and the system must run on a small footprint. Quality is measured by equal error rate (EER): the threshold where false accepts equal false rejects.",
    "One short phrase, one yes/no question, one number: EER.",
    function (g) {
      var els = [], k;
      els.push(S("rect", { x: 60, y: 125, width: 390, height: 230, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 80, 158, "the task", { "font-size": 14, "font-weight": 700, fill: C.dim }));
      els.push(TX(g, 80, 192, "\"Ok Google\" - is this really you?", { "font-size": 18, "font-weight": 700, fill: C.ink }));
      els.push(S("path", { d: "M80,240 l8,-14 l8,26 l8,-34 l8,42 l8,-22 l8,10 l8,-30 l8,48 l8,-18 l8,8 l8,-26 l8,34 l8,-12 l8,16 l8,-38 l8,30 l8,-10 l8,20 l8,-28 l8,12 l8,-16 l8,22", stroke: C.teal, "stroke-width": 1.6, fill: "none", opacity: 0 }, g));
      els.push(TX(g, 80, 300, "0.6 s phrase, 80 frames x 40 filterbanks", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 80, 324, "small footprint, 22M training utterances", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 560, 148, "the classic protocol", { "font-size": 14, "font-weight": 700, fill: C.dim }));
      var rows = [
        ["1  train:  learn utterance representations", C.sub],
        ["2  enroll: average a few reference utts", C.sub],
        ["3  verify: score vs threshold -> accept/reject", C.sub]
      ];
      for (k = 0; k < 3; k++) {
        els.push(S("rect", { x: 560, y: 165 + k * 56, width: 330, height: 44, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, 578, 193 + k * 56, rows[k][0], { "font-size": 14, fill: rows[k][1] }));
      }
      els.push(TX(g, 560, 350, "three stages - historically built separately.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "the fixed 'Ok Google' password (seconds)" },
        { x: 660, c: C.orange, label: "headline metric: equal error rate" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["0.6 s", "EER"]);
        }
      };
    });

  /* ============ scene 2 — the baseline pipeline ============ */
  step("The d-vector baseline trains a DNN with a per-speaker softmax classifier, then freezes it: frame activations are averaged into a d-vector, enrollment d-vectors are averaged, and the cosine score is thresholded. Each piece optimizes its own proxy, not the verification decision - so dropout and t-normalization get patched on, and the softmax layer is linear in the number of speakers (80k!).",
    "Four loosely-coupled pieces, each optimizing the wrong thing.",
    function (g) {
      var els = [], k;
      var boxes = [
        [70, 130, 250, "train DNN with speaker softmax"],
        [395, 130, 250, "freeze net; avg → d-vector"],
        [720, 130, 180, "avg enrollment d-vecs"],
        [720, 235, 180, "cosine score"],
        [395, 235, 250, "threshold → accept / reject"],
        [70, 235, 250, "t-normalization: patch!"]
      ];
      for (k = 0; k < 6; k++) {
        var b = boxes[k];
        els.push(S("rect", { x: b[0], y: b[1], width: b[2], height: 56, rx: 8, fill: "#141b23", stroke: k === 5 ? C.red : C.line, opacity: 0 }, g));
        els.push(TX(g, b[0] + b[2] / 2, b[1] + 33, b[3], { "font-size": 12, "font-weight": 700, fill: k === 5 ? C.red : C.ink, "text-anchor": "middle" }));
      }
      els.push.apply(els, ARW(g, 322, 158, 391, 158, C.dim, false));
      els.push.apply(els, ARW(g, 647, 158, 716, 158, C.dim, false));
      els.push.apply(els, ARW(g, 810, 190, 810, 231, C.dim, false));
      els.push.apply(els, ARW(g, 716, 263, 649, 263, C.dim, false));
      els.push.apply(els, ARW(g, 391, 263, 324, 263, C.dim, false));
      els.push(TX(g, 80, 345, "what breaks:", { "font-size": 14, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 80, 370, "training loss ≠ evaluation metric  →  heuristics needed", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 394, "softmax cost linear in #speakers (80k) + min data per speaker", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "training loss ≠ test metric" },
        { x: 660, c: C.orange, label: "post-hoc fixes stacked on top" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["mismatch", "heuristics"]);
        }
      };
    });

  /* ============ scene 3 — the end-to-end architecture ============ */
  step("The fix: put every stage inside one network. A shared encoder - DNN or single-layer LSTM - embeds the test utterance AND the enrollment utterances. A weighted average builds the speaker model on the fly; cosine similarity gives the score; a logistic regression turns it into accept/reject with learned threshold -b/w. One loss, -log p(target), trains encoder, score and threshold jointly.",
    "One network, one loss: the verification decision IS the training objective.",
    function (g) {
      var els = [], k;
      /* inputs */
      els.push(TX(g, 235, 402, "test utterance", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 700, 402, "up to N enrollment utts", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 235, 388, 300, 356, C.dim, false));
      els.push.apply(els, ARW(g, 700, 388, 640, 356, C.dim, false));
      /* encoder */
      els.push(S("rect", { x: 260, y: 306, width: 420, height: 48, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 470, 336, "shared encoder:  DNN / LSTM", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }));
      /* two paths */
      els.push.apply(els, ARW(g, 350, 302, 230, 262, C.teal, false));
      els.push(S("rect", { x: 120, y: 222, width: 200, height: 40, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 220, 247, "test repr.  f(X)", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 590, 302, 710, 262, C.blue, false));
      els.push(S("rect", { x: 620, y: 222, width: 200, height: 40, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 720, 247, "weighted average", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" }));
      els.push(TX(g, 790, 284, "speaker model m_spk", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      /* cosine + logistic */
      els.push.apply(els, ARW(g, 220, 218, 380, 186, C.dim, false));
      els.push.apply(els, ARW(g, 720, 218, 560, 186, C.dim, false));
      els.push(S("rect", { x: 350, y: 148, width: 150, height: 38, rx: 8, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 425, 172, "cosine  S", { "font-size": 14, "font-weight": 800, fill: C.orange, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 504, 167, 566, 167, C.dim, false));
      els.push(S("rect", { x: 570, y: 148, width: 190, height: 38, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 665, 172, "logistic  wS − b", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 800, 172, "→ accept / reject", { "font-size": 14, "font-weight": 800, fill: C.ink }));
      els.push(TX(g, 570, 134, "threshold = −b/w (learned)", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 80, 172, "one loss:", { "font-size": 14, "font-weight": 700, fill: C.dim }));
      els.push(TX(g, 80, 196, "l = −log p(target)", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "stages of the protocol - all inside the net" },
        { x: 660, c: C.blue, label: "enrollment average computed on the fly" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["3 → 1", "N ≤ 9"]);
        }
      };
    });
  /* ============ scene 4 — no train/test mismatch ============ */
  step("Training speakers have 150 to 500+ utterances, but enrollment uses at most 9. Averaging all training utterances would train a different system than the one being tested. The fix: every training step samples just 1 test plus N enrollment utterances of the same speaker, with a weight marking which utterances build the speaker model. Figure 4 confirms the match pays off: model size 5 gives 2.04% EER vs 2.25% at size 1.",
    "Train exactly the protocol you will run at test time.",
    function (g) {
      var els = [], k;
      els.push(S("rect", { x: 60, y: 122, width: 400, height: 240, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 80, 152, "the mismatch", { "font-size": 14, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 80, 184, "train 2M set:   >500 utts / speaker", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 208, "train 22M set:  >150 utts / speaker", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 240, "enrollment:  only 1-9 utterances", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 272, "averaging everything in training", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 292, "builds a different speaker model", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 312, "than the one used at test time", { "font-size": 13, fill: C.dim }));
      els.push(S("rect", { x: 500, y: 122, width: 400, height: 240, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 520, 152, "the fix (Figure 4)", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 520, 184, "each step: sample 1 + N utterances", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 208, "of the SAME speaker", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 240, "weights mark which are enrollment", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 520, 272, "model size 1:    2.25% EER", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 296, "model size 5:    2.04% EER  (optimum)", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 520, 320, "true enrollment avg ≈ 6", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 396, "task-specific training tends to be better - the protocol is now part of the training loop.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "utterances per speaker in training" },
        { x: 660, c: C.teal, label: "utterances per speaker at enrollment" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set([">150", "≤ 9"]);
        }
      };
    });

  /* ============ scene 5 — EER results ============ */
  step("Equal error rates on the internal 'Ok Google' benchmark (Tables 2-4). Gray and blue are pipeline systems: i-vector+PLDA 4.66%, frame-level softmax DNN 3.86% (3.32% with t-norm), utterance-level softmax 2.90%. Teal is end-to-end: 2.04% on the small DNN, 1.87% for the best DNN, 1.36% with an LSTM - a 30% relative gain over the best DNN and 71% below the i-vector baseline.",
    "End-to-end + LSTM: 1.36% EER, with no score normalization.",
    function (g) {
      var els = [], k;
      var rows = [
        ["i-v + PLDA", 4.66, C.dim],
        ["DNN sm, frame", 3.86, C.dim],
        ["DNN sm, utt", 2.90, C.blue],
        ["e2e, small DNN", 2.04, C.teal],
        ["e2e, best DNN", 1.87, C.teal],
        ["e2e, LSTM", 1.36, C.teal]
      ];
      for (k = 0; k < 6; k++) {
        var y = 125 + k * 44;
        els.push(TX(g, 80, y + 18, rows[k][0], { "font-size": 14, fill: C.sub }));
        els.push(S("rect", { x: 260, y: y, width: rows[k][1] * 118, height: 26, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 272 + rows[k][1] * 118, y + 19, rows[k][1].toFixed(2) + " %", { "font-size": 15, "font-weight": 800, fill: rows[k][2] === C.dim ? C.sub : rows[k][2] }));
      }
      els.push(TX(g, 80, 398, "EER (%), lower is better. gray = old pipeline, blue = softmax DNN, teal = end-to-end (Tables 2-4).", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.dim, label: "i-vector + PLDA reference" },
        { x: 660, c: C.teal, label: "LSTM trained end-to-end" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["4.66 %", "1.36 %"]);
        }
      };
    });

  /* ============ scene 6 — headline: what end-to-end removes ============ */
  step("What end-to-end buys is not just accuracy - it removes machinery. Softmax needed dropout, t-normalization at test time and candidate sampling to scale, because it trained a different objective. The end-to-end system needs none of them: its loss is the decision it makes. The idea - few-shot speaker models estimated inside the network, trained with the verification loss - was generalized one year later as the GE2E loss.",
    "Fewer concepts, fewer heuristics, better EER - and a loss that outlived the paper.",
    function (g) {
      var els = [], k;
      els.push(S("rect", { x: 60, y: 122, width: 400, height: 170, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 80, 152, "softmax baseline needs:", { "font-size": 15, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 80, 184, "- dropout in training", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 208, "- t-normalization at test time", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 232, "- candidate sampling to scale", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 256, "- per-speaker weights (80k of them)", { "font-size": 14, fill: C.sub }));
      els.push(S("rect", { x: 500, y: 122, width: 400, height: 170, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 520, 152, "end-to-end needs:", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 520, 184, "nothing extra -", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 208, "loss = test metric,", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 232, "threshold learned, no score", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 256, "normalization, no min data/spk", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 300, 340, "→ generalized as the GE2E loss (Wan et al., ICASSP 2018, external)", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle" }));
      els.push(TX(g, 300, 368, "later embedding losses build on this idea (external context)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "LSTM, end-to-end, 'Ok Google' EER" },
        { x: 660, c: C.orange, label: "heuristics the end-to-end loss removed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["1.36 %", "0"]);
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
    TX(svg, 40, 54, "One network instead of a pipeline", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Heigold et al. (ICASSP 2016): end-to-end text-dependent speaker verification", { "font-size": 16, fill: C.sub });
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