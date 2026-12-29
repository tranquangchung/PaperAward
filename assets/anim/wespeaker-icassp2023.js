/* WeSpeaker: A Research and Production Oriented Speaker Embedding Learning
 * Toolkit (Wang et al. - ICASSP 2023, arXiv:2210.17016). A pure-PyTorch
 * toolkit: sharded data IO, online augmentation, SOTA speaker backbones,
 * margin-softmax losses, scoring back-ends, and JIT/ONNX deployment.
 * All numbers from the paper: Tables 1-3 and Sections 2-3.
 * Animated explainer for the PaperAward site.
 * Usage: <script src="assets/anim/wespeaker-icassp2023.js"></script>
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

  /* ============ scene 1 — why a toolkit ============ */
  step("Deep speaker embeddings power verification and diarization, but competition reports (VoxSRC, CNSRC) and research papers rarely agree: the winning systems used tricks - large-margin fine-tuning, score normalization, careful augmentation - that papers left out, and open toolkits had no path to production. WeSpeaker packs all of it into one pure-PyTorch repo.",
    "The gap between a paper's number and a challenge system is engineering.",
    function (g) {
      var els = [], k;
      els.push(S("rect", { x: 60, y: 125, width: 380, height: 168, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 80, 155, "the research side:", { "font-size": 15, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 80, 187, "- papers report EERs but hide the tricks", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 211, "- challenge system docs are scattered", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 235, "- Kaldi-era plumbing, hard to extend", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 267, "hard to reproduce, harder to ship", { "font-size": 13, fill: C.dim }));
      els.push(S("rect", { x: 520, y: 125, width: 380, height: 168, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 540, 155, "WeSpeaker ships:", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 540, 187, "- competitive recipes, tricks re-implemented", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 540, 211, "- sharded IO + online augmentation", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 540, 235, "- JIT / ONNX / Triton export", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 540, 267, "one repo: baseline -> production", { "font-size": 13, fill: C.dim }));
      els.push.apply(els, ARW(g, 444, 209, 516, 209, C.orange, false));
      els.push(TX(g, 60, 345, "winning systems re-created in open code:", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 60, 370, "VoxSRC 2019 winner (ResNet r-vector), VoxSRC 2020 winner (ECAPA-TDNN),", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 394, "CNSRC 2022 winner (ResNet), plus a VoxConverse diarization recipe.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "pure PyTorch - no Kaldi dependency" },
        { x: 660, c: C.orange, label: "challenge-winning recipes included" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["0 deps", "3 challenges"]);
        }
      };
    });

  /* ============ scene 2 — Unified IO sharding ============ */
  step("Production corpora are millions of tiny files - opening them one by one means out-of-memory and slow training. UIO (borrowed from Wenet) packs each set into tar shards with a wav list and label file, streamable from local disk or cloud storage, and shards are the unit of distributed partitioning across nodes and GPUs.",
    "Small files in, big shards out - training streams, never stutters.",
    function (g) {
      var els = [], k, r, c;
      for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) {
        els.push(S("rect", { x: 70 + c * 58, y: 130 + r * 46, width: 50, height: 36, rx: 5, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, 95 + c * 58, 152 + r * 46, (r * 3 + c + 1) + ".wav", { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
      }
      els.push(TX(g, 165, 300, "millions of small files", { "font-size": 13, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 255, 195, 328, 195, C.orange, false));
      els.push(TX(g, 291, 176, "tar", { "font-size": 12.5, "text-anchor": "middle", fill: C.orange }));
      var shards = ["1.tar", "2.tar", "3.tar", "N.tar"];
      for (k = 0; k < 4; k++) {
        els.push(S("rect", { x: 335 + k * 82, y: 150, width: 70, height: 90, rx: 6, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
        els.push(TX(g, 370 + k * 82, 200, shards[k], { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.blue }));
      }
      els.push(S("rect", { x: 700, y: 150, width: 200, height: 90, rx: 6, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 800, 185, "stream + shuffle", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 800, 209, "local disk / cloud", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 668, 195, 696, 195, C.dim, false));
      els.push(TX(g, 70, 345, "wav.scp + utt2spk ride along; small datasets load raw files directly", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 70, 370, "large datasets: sequential shard reads, partitioned over DDP workers", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 70, 394, "inspired by TFRecord and AIStore; scales to tens of thousands of hours", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "clips in VoxCeleb2 dev training set" },
        { x: 660, c: C.teal, label: "speakers in VoxCeleb2 dev" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["1M+", "5994"]);
        }
      };
    });

  /* ============ scene 3 — online feature pipeline ============ */
  step("No offline feature dumps: every epoch streams raw audio through the whole chain - local shuffle, spk2id, resample, speed perturbation, random chunking, noise/reverb, Fbank, CMVN, optional SpecAug, batching. Nothing augmented is ever stored, and the randomness means the model sees different examples every epoch.",
    "Augmentation happens per epoch, not once per dataset.",
    function (g) {
      var els = [], k;
      var row1 = ["shuffle", "spk2id", "resample", "speed 0.9/1.1", "chunk 200f"];
      var row2 = ["noise / reverb", "Fbank 80", "CMVN", "SpecAug", "batch"];
      var boxW = 158, gapX = 22, y1 = 135, y2 = 215;
      for (k = 0; k < 5; k++) {
        var x1 = 60 + k * (boxW + gapX);
        els.push(S("rect", { x: x1, y: y1, width: boxW, height: 46, rx: 7, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, x1 + boxW / 2, y1 + 28, row1[k], { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.sub }));
        if (k < 4) els.push.apply(els, ARW(g, x1 + boxW + 2, y1 + 23, x1 + boxW + gapX - 4, y1 + 23, C.dim, false));
        var x2 = 60 + k * (boxW + gapX);
        els.push(S("rect", { x: x2, y: y2, width: boxW, height: 46, rx: 7, fill: "#141b23", stroke: k === 0 ? C.orange : C.line, opacity: 0 }, g));
        els.push(TX(g, x2 + boxW / 2, y2 + 28, row2[k], { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: k === 0 ? C.orange : C.sub }));
        if (k < 4) els.push.apply(els, ARW(g, x2 + boxW + 2, y2 + 23, x2 + boxW + gapX - 4, y2 + 23, C.dim, false));
      }
      els.push.apply(els, ARW(g, 895, y1 + 50, 145, y2 - 6, C.dim, true));
      els.push(TX(g, 70, 310, "per utterance: noise (MUSAN) XOR reverb (simulated RIR), p = 0.6 - never both", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 70, 334, "speed 0.9 / 1.0 / 1.1 at ratio 1:1:1; pitch-shifted copies count as new speakers", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 70, 358, "80-dim Fbank, 10 ms shift / 25 ms window, 200-frame chunks, CMN, SpecAug off", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 70, 394, "saves disk (no stored features) and hardens the model (new examples each epoch)", { "font-size": 14, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.orange, label: "probability of noise-or-reverb augmentation" },
        { x: 660, c: C.teal, label: "frames per training chunk" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["0.6", "200"]);
        }
      };
    });
  /* ============ scene 4 — models + loss schedules ============ */
  step("Backbones span the field's milestones: TDNN x-vector, ResNet r-vector (VoxSRC 2019 winner), ECAPA-TDNN (VoxSRC 2020 winner), each with statistics- or attention-based pooling. Training uses margin-softmax losses (A/AM/AAM); the learning rate is warmup times exponential decay, and the loss margin ramps 0 to M. A final large-margin fine-tune - margin 0.5 on 6-second segments - is the competition trick.",
    "Classify 5994 speakers, keep the embedding, then sharpen the margin.",
    function (g) {
      var els = [], k;
      var bb = ["TDNN x-vector", "ECAPA-TDNN", "ResNet r-vector"];
      for (k = 0; k < 3; k++) {
        els.push(S("rect", { x: 60, y: 122 + k * 58, width: 180, height: 44, rx: 7, fill: "#141b23", stroke: k === 2 ? C.teal : C.line, opacity: 0 }, g));
        els.push(TX(g, 150, 149 + k * 58, bb[k], { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: k === 2 ? C.teal : C.sub }));
        els.push.apply(els, ARW(g, 244, 144 + k * 58, 296, 185, C.dim, false));
      }
      els.push(S("rect", { x: 300, y: 162, width: 130, height: 46, rx: 7, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 365, 190, "pooling", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.blue }));
      els.push.apply(els, ARW(g, 434, 185, 486, 185, C.dim, false));
      els.push(TX(g, 496, 190, "speaker embedding", { "font-size": 13.5, "font-weight": 800, fill: C.ink }));
      els.push.apply(els, ARW(g, 520, 205, 500, 250, C.orange, true));
      els.push(S("rect", { x: 380, y: 252, width: 200, height: 44, rx: 7, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 480, 279, "AAM-softmax loss", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.orange }));
      els.push(TX(g, 682, 140, "lr(t) = warmup(t) x exp-decay(t)", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 682, 166, "margin m(t): 0 -> grows -> M", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 682, 192, "fine-tune: margin 0.5, 6 s chunks", { "font-size": 13.5, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 682, 218, "back-ends: cosine + AS-Norm, or PLDA", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 60, 345, "deeper keeps paying on VoxCeleb1-O EER:", { "font-size": 14, "font-weight": 700, fill: C.sub }));
      els.push(TX(g, 60, 370, "ResNet34 0.723  ->  ResNet221 0.505  ->  ResNet293 0.447  (%)", { "font-size": 14, fill: C.teal }));
      els.push(TX(g, 60, 394, "pooling: statistics-based or attention-based; SpecAug available but off by default", { "font-size": 13.5, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.orange, label: "AAM margin in the fine-tune stage" },
        { x: 660, c: C.teal, label: "training segment length there (seconds)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["0.5", "6 s"]);
        }
      };
    });

  /* ============ scene 5 — VoxCeleb1-O EER bars (Table 1) ============ */
  step("The receipts, VoxCeleb2 dev training, all after large-margin fine-tuning with cosine scoring and AS-Norm (Table 1, VoxCeleb1-O EER %): TDNN x-vector 1.590, ECAPA-TDNN 0.728 (the original paper reported 0.870), ResNet34 0.723, ResNet221 0.505, ResNet293 0.447. The re-implementations match or beat the published numbers - the point of a toolkit.",
    "Same recipe, better than the papers it cites.",
    function (g) {
      var els = [], k;
      var rows = [
        ["TDNN", 1.590, C.dim],
        ["ECAPA-TDNN", 0.728, C.blue],
        ["ResNet34", 0.723, C.blue],
        ["ResNet221", 0.505, C.blue],
        ["ResNet293", 0.447, C.teal]
      ];
      for (k = 0; k < 5; k++) {
        var y = 128 + k * 50;
        els.push(TX(g, 80, y + 21, rows[k][0], { "font-size": 14.5, fill: C.sub }));
        els.push(S("rect", { x: 250, y: y, width: rows[k][1] * 240, height: 30, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 262 + rows[k][1] * 240, y + 21, rows[k][1].toFixed(3) + " %", { "font-size": 14.5, "font-weight": 800, fill: rows[k][2] === C.dim ? C.sub : rows[k][2] }));
      }
      els.push(TX(g, 520, 199, "paper: 0.870", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 520, 249, "paper: 1.31", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 80, 388, "EER (%) on VoxCeleb1-O; O/E/H and CNCeleb (Table 2) tell the same story.", { "font-size": 13.5, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "best VoxCeleb1-O EER (ResNet293)" },
        { x: 660, c: C.orange, label: "EER reduction vs TDNN x-vector" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["0.447 %", "3.6x"]);
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("What the toolkit proved in the open: recipes built on sharded IO, online augmentation and large-margin fine-tuning reproduce - and beat - challenge-winning numbers, from 0.447% VoxCeleb1-O EER down to 5.655% EER on CNCeleb and 4.2% DER on VoxConverse with oracle SAD. Trained models export to JIT/ONNX/Triton, so the same artifact serves production. WeSpeaker became the default open baseline for speaker embeddings.",
    "Reproducible by researchers, deployable by engineers - one repo.",
    function (g) {
      var els = [], k;
      els.push(S("rect", { x: 60, y: 122, width: 400, height: 172, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 80, 152, "before WeSpeaker:", { "font-size": 15, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 80, 184, "- trick lists scattered across system papers", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 208, "- results hard to reproduce", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 232, "- no migration path to production", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 264, "a number, not a system", { "font-size": 13, fill: C.dim }));
      els.push(S("rect", { x: 500, y: 122, width: 400, height: 172, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 520, 152, "WeSpeaker gives you:", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 520, 184, "- recipes at or above published results", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 208, "- VoxConverse DER 7.1% / 4.2% (oracle)", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 232, "- JIT / ONNX / TensorRT + Triton serving", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 264, "pip-installable for downstream tasks", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 480, 342, "→ the default open baseline for speaker embeddings", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle" }));
      els.push(TX(g, 480, 370, "part of the \"we\" series with Wenet: research code that ships", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "VoxCeleb1-O EER, ResNet293 recipe" },
        { x: 660, c: C.orange, label: "CNCeleb EER, ResNet221 recipe" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["0.447 %", "5.655 %"]);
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
    TX(svg, 40, 54, "The speaker-embedding toolkit that ships", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang et al. (ICASSP 2023): WeSpeaker - research and production oriented speaker embedding learning", { "font-size": 16, fill: C.sub });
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