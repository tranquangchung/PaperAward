/* VoxCeleb: A Large-Scale Speaker Identification Dataset
 * (Nagrani, Chung & Zisserman - Interspeech 2017). A fully automated
 * web-mining pipeline (VGG Face list, YouTube search, face tracking,
 * SyncNet sync check, VGG-Face verification) builds 1,251 identities and
 * 153,516 utterances with zero human labels; a CNN on 512x300 log-mel
 * spectrograms then beats i-vector + PLDA on identification (80.5% top-1)
 * and verification (7.8% EER). All numbers from the paper: Tables 1, 3,
 * 7, 8 and Sections 2-5. Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/voxcceleb-interspeech2017.js"></script>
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

  /* ============ scene 1 — the data gap ============ */
  step("In 2017 the largest public speaker dataset held 299 speakers and 2,800 utterances, collected by hand. Commercial systems train on orders of magnitude more. VoxCeleb's bet: stop collecting, start mining - celebrities already sit in thousands of YouTube interviews, and their labels can be checked automatically.",
    "Manual data starves speaker models. The web is full of labelled speech.",
    function (g) {
      var els = [];
      els.push(S("rect", { x: 60, y: 118, width: 390, height: 210, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 80, 148, "the old way: record by hand", { "font-size": 15, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 80, 184, "SITW: 299 speakers, 2,800 utterances", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 210, "- recruit speakers, book rooms", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 234, "- label every utterance yourself", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 258, "- scales to hundreds, not thousands", { "font-size": 13.5, fill: C.red }));
      els.push(S("rect", { x: 510, y: 118, width: 390, height: 210, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 530, 148, "the new way: mine the web", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 530, 184, "celebrities: hundreds of interviews each", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 210, "- faces: VGG Face knows them", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 234, "- voices: clean studio-quality audio", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 258, "- labels: checkable without humans", { "font-size": 13.5, fill: C.teal }));
      els.push.apply(els, ARW(g, 456, 224, 506, 224, C.orange, false));
      els.push(TX(g, 60, 358, "Five automated checks replace the human labeler:", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 382, "search, detect, track, sync-check, verify.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.red, label: "speakers in SITW (manual)" },
        { x: 705, c: C.teal, label: "speakers in VoxCeleb (mined)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["299", "1,251"]);
        }
      };
    });

  /* ============ scene 2 — the five-stage pipeline ============ */
  step("Stage 1 lists 2,622 identities with VGG Face. Stage 2 searches YouTube for 'name + interview' and keeps the top 50 videos. Stage 3 detects and tracks faces (HOG + landmarks, shot boundaries). Stage 4 runs SyncNet over a 25-frame window to reject dubbing and voice-overs. Stage 5 verifies each face with VGG-Face at a high threshold - precision 1.000, so the database needs no audit.",
    "Every label is a machine check, not a person.",
    function (g) {
      var els = [], i;
      var names = ["1  VGG Face", "2  YouTube search", "3  detect + track", "4  SyncNet", "5  VGG-Face"];
      var subs = ["2,622 names", "top 50 videos", "HOG + landmarks", "25-frame window", "high threshold"];
      var notes = [
        ["face-recognition", "identity list"],
        ["+ \"interview\"", "by views/recency"],
        ["shot-boundary", "face tracks"],
        ["rejects dubbing", "precision 1.000"],
        ["matches list", "recall 0.726"]
      ];
      for (i = 0; i < 5; i++) {
        var x = 40 + i * 180;
        els.push(S("rect", { x: x, y: 140, width: 150, height: 62, rx: 8, fill: "#141b23", stroke: i === 3 ? C.orange : C.blue, opacity: 0 }, g));
        els.push(TX(g, x + 75, 166, names[i], { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
        els.push(TX(g, x + 75, 188, subs[i], { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
        els.push(TX(g, x + 75, 232, notes[i][0], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub }));
        els.push(TX(g, x + 75, 250, notes[i][1], { "font-size": 11.5, "text-anchor": "middle", fill: C.dim }));
        if (i < 4) els.push.apply(els, ARW(g, x + 152, 171, x + 176, 171, C.line, false));
      }
      els.push.apply(els, ARW(g, 825, 206, 825, 286, C.teal, false));
      els.push(S("rect", { x: 40, y: 290, width: 870, height: 52, rx: 8, fill: "#12241e", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 60, 312, "VoxCeleb database", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 60, 332, "1,251 identities, 153,516 utterances - every label automatic", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 60, 378, "Stages 4-5 run at precision 1.000 (Table 3): wrong labels are rarer than", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 60, 398, "discarded videos, so no human ever audits the database.", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.teal, label: "automated stages, zero human labels" },
        { x: 705, c: C.orange, label: "precision of the sync + face checks" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["5", "1.000"]);
        }
      };
    });

  /* ============ scene 3 — spectrograms into the CNN ============ */
  step("Audio becomes images: 16 kHz single-channel streams, 25 ms Hamming windows at 10 ms step, giving 512 x 300 spectrograms per 3-second clip, mean/variance normalised per bin - worth almost 10% accuracy on its own. A VGG-M-style CNN with pooled fc layers (67M params instead of 319M) reads them and outputs a 1,024-D fc7 vector, used for identification or verification.",
    "No hand-crafted features: the CNN chooses what a speaker sounds like.",
    function (g) {
      var els = [], i;
      els.push(TX(g, 60, 132, "512 x 300 log-mel spectrogram, 3 s of speech", { "font-size": 13, fill: C.sub }));
      els.push(S("rect", { x: 60, y: 140, width: 250, height: 150, rx: 4, fill: "#101820", stroke: C.blue, opacity: 0 }, g));
      for (i = 1; i < 6; i++) els.push(S("line", { x1: 60 + i * 41.6, y1: 140, x2: 60 + i * 41.6, y2: 290, stroke: C.line, opacity: 0.7 }, g));
      for (i = 1; i < 5; i++) els.push(S("line", { x1: 60, y1: 140 + i * 30, x2: 310, y2: 140 + i * 30, stroke: C.line, opacity: 0.7 }, g));
      els.push(TX(g, 60, 316, "512 frequency bins", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 60, 340, "300 frames = 3 s at 10 ms step", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 60, 362, "mean/variance normalised per bin", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 60, 384, "(+ almost 10% accuracy, Table 7)", { "font-size": 12.5, fill: C.teal }));
      els.push.apply(els, ARW(g, 318, 215, 394, 215, C.orange, false));
      els.push(S("rect", { x: 400, y: 150, width: 220, height: 130, rx: 8, fill: "#141b23", stroke: C.ink, opacity: 0 }, g));
      els.push(TX(g, 420, 178, "CNN (VGG-M style)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 420, 204, "5 convolutional blocks", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 420, 226, "fc6 pooling: 319M → 67M", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 420, 248, "fc7: 1,024-D vector", { "font-size": 12.5, fill: C.teal }));
      els.push.apply(els, ARW(g, 624, 190, 674, 172, C.line, false));
      els.push.apply(els, ARW(g, 624, 240, 674, 262, C.line, false));
      els.push(S("rect", { x: 680, y: 140, width: 240, height: 64, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 700, 166, "identification: softmax", { "font-size": 13, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 700, 188, "over 1,251 speaker classes", { "font-size": 12.5, fill: C.sub }));
      els.push(S("rect", { x: 680, y: 230, width: 240, height: 64, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 700, 256, "verification: cosine", { "font-size": 13, "font-weight": 700, fill: C.blue }));
      els.push(TX(g, 700, 278, "similarity of two fc7 vectors", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 680, 330, "same backbone, two heads;", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 680, 350, "hard-negative mining (hardest", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 680, 370, "10% of pairs) sharpens the second.", { "font-size": 12.5, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.blue, label: "spectrogram per 3 s clip" },
        { x: 705, c: C.teal, label: "params after fc6 pooling" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["512×300", "67M"]);
        }
      };
    });

  /* ============ scene 4 — identification results ============ */
  step("On the 1,251-way identification test set the CNN reaches 80.5% top-1 and 92.1% top-5, against 60.8% / 75.6% for i-vectors with PLDA and SVM. The ablations matter as much as the model: per-bin normalisation alone lifts top-1 from 63.5% to 72.4%, and fc6 pooling cuts parameters from 319M to 67M at no cost.",
    "Deep spectrogram features, plus one normalisation trick, beat the classical pipeline.",
    function (g) {
      var els = [], i;
      els.push(TX(g, 60, 130, "identification, top-1 accuracy (%) - Table 7", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var vals = [49.0, 60.8, 63.5, 72.4, 80.5];
      var cols = [C.red, C.red, C.blue, C.blue, C.teal];
      var l1 = ["I-vec", "I-vec", "CNN", "CNN-fc", "CNN"];
      var l2 = ["SVM", "PLDA+SVM", "no norm", "3 s", "full"];
      var base = 350, sc = 2.4;
      for (i = 0; i < 5; i++) {
        var x = 70 + i * 100, h = vals[i] * sc;
        els.push(S("rect", { x: x, y: base - h, width: 64, height: h, rx: 3, fill: cols[i], opacity: 0.85 }, g));
        els.push(TX(g, x + 32, base - h - 10, vals[i].toFixed(1), { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: cols[i] }));
        els.push(TX(g, x + 32, 372, l1[i], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub }));
        els.push(TX(g, x + 32, 388, l2[i], { "font-size": 11.5, "text-anchor": "middle", fill: C.dim }));
      }
      els.push(S("line", { x1: 60, y1: base, x2: 545, y2: base, stroke: C.line }, g));
      els.push(TX(g, 760, 160, "what moves the number:", { "font-size": 13, "font-weight": 700, fill: C.sub }));
      els.push(TX(g, 760, 190, "- per-bin normalisation:", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 776, 208, "63.5 → 72.4 top-1", { "font-size": 12.5, fill: C.teal }));
      els.push(TX(g, 760, 236, "- fc6 pooling:", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 776, 254, "319M → 67M params", { "font-size": 12.5, fill: C.teal }));
      els.push(TX(g, 760, 282, "- full CNN top-5: 92.1%", { "font-size": 12.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.teal, label: "top-1 on the 1,251-way test set" },
        { x: 705, c: C.blue, label: "top-5 accuracy" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["80.5", "92.1"]);
        }
      };
    });

  /* ============ scene 5 — verification results ============ */
  step("On the held-out verification trials (40 speakers whose names start with 'E') the CNN + Siamese embedding is best on both metrics: EER 7.8% and C_min_det 0.71, versus 8.8% / 0.73 for i-vectors + PLDA and 15.0% / 0.80 for GMM-UBM. Raw fc7 cosine alone is worse (10.2%); hard-negative mining on the hardest 10% of pairs is what closes the gap.",
    "The embedding, not just the features, wins the verification task.",
    function (g) {
      var els = [], i;
      els.push(TX(g, 60, 130, "verification on held-out test trials - Table 8", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 300, 158, "EER (%)", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 760, 158, "C_min_det", { "font-size": 12.5, fill: C.dim }));
      var names = ["GMM-UBM", "I-vectors + PLDA", "CNN-1024D", "CNN + embedding"];
      var eers = [15.0, 8.8, 10.2, 7.8];
      var cmins = ["0.80", "0.73", "0.75", "0.71"];
      var cols = [C.red, C.blue, C.orange, C.teal];
      for (i = 0; i < 4; i++) {
        var y = 195 + i * 48, w = eers[i] * 18;
        els.push(TX(g, 60, y + 5, names[i], { "font-size": 13, fill: C.sub }));
        els.push(S("rect", { x: 300, y: y - 13, width: w, height: 18, rx: 3, fill: cols[i], opacity: 0.85 }, g));
        els.push(TX(g, 300 + w + 10, y + 4, eers[i].toFixed(1), { "font-size": 13.5, "font-weight": 800, fill: cols[i] }));
        els.push(TX(g, 760, y + 4, cmins[i], { "font-size": 13.5, fill: i === 3 ? C.teal : C.sub }));
      }
      els.push(TX(g, 60, 378, "Hard-negative mining (hardest 10% of pairs) turns the fc7 feature", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 60, 398, "extractor into an embedder: EER 10.2 → 7.8, C_min_det 0.75 → 0.71.", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.teal, label: "EER, best system" },
        { x: 705, c: C.orange, label: "C_min_det at P_tar = 0.01" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["7.8", "0.71"]);
        }
      };
    });

  /* ============ scene 6 — the headline ============ */
  step("Side by side: the classical i-vector pipeline versus a CNN on raw spectrograms trained on the mined dataset. The deep model wins identification by nearly 20 points and verification on both metrics - on data no hand-collected corpus could match. VoxCeleb's splits became the default benchmark for speaker embeddings.",
    "Scale + deep features + automatic labels = a new state of the art.",
    function (g) {
      var els = [];
      els.push(S("rect", { x: 70, y: 140, width: 360, height: 190, rx: 10, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 90, 170, "the classical pipeline", { "font-size": 15, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 90, 202, "i-vectors + PLDA + SVM", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 90, 232, "top-1 ID:  60.8%", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 90, 260, "EER:  8.8%", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 90, 288, "C_min_det:  0.73", { "font-size": 14, fill: C.ink }));
      els.push(S("rect", { x: 530, y: 140, width: 360, height: 190, rx: 10, fill: "#12241e", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 550, 170, "VoxCeleb CNN", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 550, 202, "log-mel spectrograms, 67M params", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 550, 232, "top-1 ID:  80.5%", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 550, 260, "EER:  7.8%", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 550, 288, "C_min_det:  0.71", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push.apply(els, ARW(g, 436, 235, 522, 235, C.orange, false));
      els.push(TX(g, 479, 215, "deep features", { "font-size": 12.5, "text-anchor": "middle", fill: C.orange }));
      els.push(TX(g, 479, 262, "+ 153K utterances", { "font-size": 12.5, "text-anchor": "middle", fill: C.orange }));
      els.push(TX(g, 60, 360, "VoxCeleb became the benchmark: nearly every speaker-embedding paper", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 384, "since reports its numbers on these splits.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.teal, label: "top-1 speaker identification" },
        { x: 705, c: C.teal, label: "EER on verification trials" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["80.5", "7.8"]);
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
    TX(svg, 40, 54, "Mining 1,251 speakers from YouTube", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Nagrani, Chung & Zisserman (Interspeech 2017): VoxCeleb, a large-scale speaker identification dataset", { "font-size": 16, fill: C.sub });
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