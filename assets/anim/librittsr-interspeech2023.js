/* LibriTTS-R: A Restored Multi-Speaker Text-to-Speech Corpus (Koizumi et al. -
 * Interspeech 2023). The 585-hour LibriTTS corpus is cleaned sample-by-sample
 * with Miipher: w2v-BERT features + DF-Conformer feature cleaner + WaveFit-5
 * vocoder, conditioned on PnG-BERT transcript features and a frozen speaker
 * embedding. TTS trained on the restored data matches ground-truth MOS.
 * All numbers from the paper: Sections 2-4, Tables 1-3.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/librittsr-interspeech2023.js"></script>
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

  /* ============ scene 1 — the data bottleneck ============ */
  step("TTS output quality is capped by training-data quality. Studio recordings used by landmark TTS papers are private. The big open corpus, LibriTTS, is re-derived from LibriVox MP3s, so it carries noise, reverberation, and codec artifacts. The cost is measurable: Glow-TTS scored 3.45 MOS on LibriTTS while its own ground-truth-mel vocoder scored 4.22 - on cleaner LJspeech the same gap was only 4.01 vs 4.19.",
    "The authors argue the training data is the bottleneck.",
    function (g) {
      var els = [], i;
      var cards = [
        { x: 60, t: "1. Studio data is private", d1: "100+ hours used by landmark", d2: "TTS papers, never released", d3: "results impossible to reproduce", c: C.red },
        { x: 365, t: "2. LibriTTS is degraded", d1: "585h, 2,456 speakers, 24 kHz", d2: "noise + reverb + MP3 artifacts", d3: "re-derived from LibriVox MP3s", c: C.orange },
        { x: 670, t: "3. The gap is measured", d1: "Glow-TTS: 3.45 MOS on", d2: "LibriTTS vs 4.22 ground truth", d3: "LJspeech: 4.01 vs 4.19", c: C.blue }
      ];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        els.push(S("rect", { x: cd.x, y: 130, width: 230, height: 190, rx: 8, fill: "#141b23", stroke: cd.c, opacity: 0 }, g));
        els.push(TX(g, cd.x + 16, 162, cd.t, { "font-size": 15, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, cd.x + 16, 196, cd.d1, { "font-size": 12.5, fill: C.sub }));
        els.push(TX(g, cd.x + 16, 220, cd.d2, { "font-size": 12.5, fill: C.sub }));
        els.push(TX(g, cd.x + 16, 244, cd.d3, { "font-size": 12, fill: C.dim }));
        els.push(TX(g, cd.x + 16, 282, "LibriTTS-R targets all three", { "font-size": 12, fill: cd.c }));
      }
      els.push(TX(g, 60, 356, "TTS models learned to imitate degraded recordings. Speech restoration had", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 380, "become good enough to fix that - so the authors restored the corpus itself.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.orange, label: "Glow-TTS MOS trained on LibriTTS" },
        { x: 705, c: C.teal, label: "vocoder on its ground-truth mel-spectrograms" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["3.45", "4.22"]);
        }
      };
    });

  /* ============ scene 2 — the Miipher pipeline ============ */
  step("The fix is speech restoration, run over the whole corpus. LibriTTS audio is downsampled to 16 kHz for w2v-BERT features; a DF-Conformer feature cleaner predicts the clean features, guided by PnG-BERT features from the transcript and a frozen speaker embedding. WaveFit-5 resynthesizes a 24 kHz waveform. Same samples, same transcripts - only sound quality changes.",
    "Restore every one of 585 hours; keep every word and every voice.",
    function (g) {
      var els = [], i;
      /* row 1: waveform -> resample -> w2v-BERT */
      els.push(S("rect", { x: 60, y: 130, width: 210, height: 60, rx: 8, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 165, 155, "LibriTTS waveform", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 165, 177, "24 kHz - degraded", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 272, 160, 348, 160, C.sub));
      els.push(TX(g, 310, 148, "resample", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("rect", { x: 350, y: 130, width: 220, height: 60, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 460, 155, "w2v-BERT features", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 460, 177, "robust to degraded audio", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      /* conditioning column (left) */
      els.push(S("rect", { x: 60, y: 250, width: 170, height: 54, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 145, 272, "PnG-BERT", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 145, 292, "from the transcript", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("rect", { x: 60, y: 322, width: 170, height: 54, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 145, 344, "Speaker encoder", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 145, 364, "frozen, 24 kHz input", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" }));
      /* row 2: cleaner -> WaveFit-5 -> restored */
      els.push.apply(els, ARW(g, 430, 190, 360, 286, C.sub));
      els.push(S("rect", { x: 250, y: 288, width: 230, height: 62, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 365, 313, "Feature cleaner", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 365, 335, "DF-Conformer: noisy to clean", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 232, 277, 258, 300, C.dim, true));
      els.push.apply(els, ARW(g, 232, 349, 258, 336, C.dim, true));
      els.push.apply(els, ARW(g, 482, 319, 548, 319, C.sub));
      els.push(S("rect", { x: 550, y: 288, width: 170, height: 62, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 635, 313, "WaveFit-5", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 635, 335, "neural vocoder", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 722, 319, 768, 319, C.sub));
      els.push(S("rect", { x: 770, y: 288, width: 150, height: 62, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 845, 313, "Restored", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 845, 335, "24 kHz, clean", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 620, 220, "same words, same voice -", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 620, 242, "only sound quality changes", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 60, 396, "Trained on 2,680h of simulated noisy/studio pairs (SNR 5-30 dB, reverb, MP3/Vorbis/AMR-WB/OPUS).", { "font-size": 12.5, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "hours of noisy-studio pairs behind the cleaner" },
        { x: 700, c: C.teal, label: "LibriTTS-R: same samples, restored audio" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["2,680h", "585h"]);
        }
      };
    });

  /* ============ scene 3 — why text + w2v-BERT ============ */
  step("Miipher was built for two hard degradations found in LibriTTS: phoneme masking (noise or reverb hides speech) and phoneme deletion (non-linear processing removes frequency parts). w2v-BERT features are trained on degraded audio, and the transcript tells the model which words must be recoverable - so missing speech gets filled in rather than left broken.",
    "Robustness first: one bad restored sample would poison the whole corpus.",
    function (g) {
      var els = [], i;
      /* card A: masking */
      els.push(S("rect", { x: 60, y: 130, width: 400, height: 200, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 80, 162, "1. Phoneme masking", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 190, "noise or reverberation hides parts of the speech", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 80, 232, "th_ rest w__ s__l_nce_d", { "font-size": 17, "font-weight": 700, fill: C.red, "font-family": "monospace" }));
      els.push(TX(g, 80, 264, "transcript: the rest was silenced", { "font-size": 13, fill: C.teal, "font-family": "monospace" }));
      els.push(TX(g, 80, 300, "the model knows which words must be there,", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 80, 318, "so it fills the gaps with plausible clean speech", { "font-size": 12, fill: C.dim }));
      /* card B: deletion */
      els.push(S("rect", { x: 500, y: 130, width: 400, height: 200, rx: 8, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 520, 162, "2. Phoneme deletion", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 520, 190, "non-linear processing + down-sampling erase frequency parts", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 520, 232, "high mel bands: MISSING", { "font-size": 17, "font-weight": 700, fill: C.orange, "font-family": "monospace" }));
      els.push(TX(g, 520, 264, "w2v-BERT: trained on degraded audio", { "font-size": 13, fill: C.blue }));
      els.push(TX(g, 520, 300, "features stay meaningful where log-mel", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 520, 318, "spectrograms would be unrecoverable", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 60, 366, "Restoration runs in w2v-BERT feature space, not log-mel space - the paper argues this helps with both degradations.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.orange, label: "hours of studio English behind the 670h target set" },
        { x: 700, c: C.teal, label: "reverb and codec on/off augmentation patterns" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["670h", "4"]);
        }
      };
    });

  /* ============ scene 4 — ground-truth evaluation (Table 1) ============ */
  step("Ground-truth check: 620 samples per split rated by 100+ listeners. MOS barely moved - real human speech already sounds natural (4.36 to 4.41 on test-clean, 3.94 to 4.09 on test-other, not significant). Side-by-side preference was significant on both splits: +0.80 and +1.42 favoring restored audio. WER stayed 3.2/5.1 and same-speaker similarity ~0.76 - content and voices intact.",
    "Listeners hear the difference even when naturalness ratings cannot move.",
    function (g) {
      var els = [], i;
      var base = 380, sc = 46;
      els.push(TX(g, 480, 136, "Ground-truth MOS (Table 1) - restored samples win side-by-side too", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      var groups = [
        { t: "test-clean", v: [4.36, 4.41], sxs: "+0.80 ± 0.15" },
        { t: "test-other", v: [3.94, 4.09], sxs: "+1.42 ± 0.14" }
      ];
      for (i = 0; i < groups.length; i++) {
        var gx = 300 + i * 300, gr = groups[i];
        var cs = ["#3a4653", C.teal];
        for (var j = 0; j < 2; j++) {
          var h = gr.v[j] * sc;
          els.push(S("rect", { x: gx + j * 90, y: base - h, width: 70, height: h, rx: 3, fill: cs[j], opacity: 0 }, g));
          els.push(TX(g, gx + j * 90 + 35, base - h - 7, gr.v[j].toFixed(2), { "font-size": 12.5, "font-weight": 700, fill: j ? C.teal : C.sub, "text-anchor": "middle" }));
        }
        els.push(TX(g, gx + 80, base + 22, gr.t, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" }));
      }
      els.push(S("line", { x1: 140, y1: base, x2: 900, y2: base, stroke: C.line, opacity: 0 }, g));
      els.push(S("rect", { x: 52, y: 296, width: 14, height: 14, rx: 3, fill: "#3a4653", opacity: 0 }, g));
      els.push(TX(g, 74, 308, "LibriTTS", { "font-size": 13, fill: C.sub }));
      els.push(S("rect", { x: 52, y: 326, width: 14, height: 14, rx: 3, fill: C.teal, opacity: 0 }, g));
      els.push(TX(g, 74, 338, "LibriTTS-R", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 52, 372, "SxS favors R:", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 52, 390, "+0.80 / +1.42", { "font-size": 12.5, fill: C.teal }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "SxS on test-other, favors restored (± 0.14)" },
        { x: 700, c: C.blue, label: "WER: 3.4→3.2 clean, 5.1→5.1 other" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["+1.42", "3.2"]);
        }
      };
    });

  /* ============ scene 5 — TTS trained on the two corpora (Table 2) ============ */
  step("The payoff experiment: identical NAT + WaveRNN TTS trained on LibriTTS vs LibriTTS-R. On degraded data, adding train-other-500 sometimes made things worse. On restored data it helped, and output MOS reached 4.06-4.31 across six speakers - on par with ground-truth human speech (4.36-4.41 on test-clean).",
    "Clean targets in, clean speech out.",
    function (g) {
      var els = [], i;
      var base = 356, sc = 42;
      els.push(TX(g, 480, 136, "Synthetic-speech MOS, speaker 103 (Table 2)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      var bars = [
        { t: "Train-460", c: "LibriTTS", v: 2.94, col: "#3a4653" },
        { t: "Train-960", c: "LibriTTS", v: 2.75, col: "#3a4653" },
        { t: "Train-460", c: "LibriTTS-R", v: 4.09, col: C.teal },
        { t: "Train-960", c: "LibriTTS-R", v: 4.31, col: C.teal }
      ];
      for (i = 0; i < bars.length; i++) {
        var bx = 240 + i * 140, h = bars[i].v * sc;
        els.push(S("rect", { x: bx, y: base - h, width: 84, height: h, rx: 3, fill: bars[i].col, opacity: 0 }, g));
        els.push(TX(g, bx + 42, base - h - 7, bars[i].v.toFixed(2), { "font-size": 13, "font-weight": 700, fill: bars[i].col === C.teal ? C.teal : C.sub, "text-anchor": "middle" }));
        els.push(TX(g, bx + 42, base + 22, bars[i].t, { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" }));
        els.push(TX(g, bx + 42, base + 40, bars[i].c, { "font-size": 11.5, fill: bars[i].col === C.teal ? C.teal : C.dim, "text-anchor": "middle" }));
      }
      els.push(S("line", { x1: 160, y1: base, x2: 900, y2: base, stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 52, 330, "Human GT speech:", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 52, 350, "4.36 - 4.41 MOS", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 52, 374, "(Table 1)", { "font-size": 11.5, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "LibriTTS-R Train-960 output MOS (speaker 103)" },
        { x: 700, c: C.red, label: "LibriTTS Train-960: more noisy data made it worse" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["4.31", "2.75"]);
        }
      };
    });

  /* ============ scene 6 — headline: spectrograms + SxS on generated speech ============ */
  step("Spectrograms show the mechanism: TTS trained on LibriTTS inherits broken harmonics and background noise; trained on LibriTTS-R it is clean. Side-by-side tests on generated speech favored restored training everywhere: +2.38/+2.51 (speaker 19), +1.84/+2.20 (speaker 204). LibriTTS-R is released openly under the same license as LibriTTS.",
    "Restored targets brought open TTS close to ground-truth naturalness.",
    function (g) {
      var els = [], i, j;
      /* left panel: two spectrogram rows */
      els.push(TX(g, 60, 140, "Output spectrograms (schematic)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      function rnd(seed) { return Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1; }
      /* noisy row */
      els.push(TX(g, 60, 172, "trained on LibriTTS", { "font-size": 12.5, fill: C.red }));
      els.push(S("rect", { x: 230, y: 158, width: 300, height: 44, rx: 4, fill: "#0a0d11", stroke: C.line, opacity: 0 }, g));
      var e1 = els.length;
      for (i = 0; i < 60; i++) {
        var nx = 236 + i * 5, nh = 4 + rnd(i + 1) * 34;
        els.push(S("rect", { x: nx, y: 180 - nh / 2, width: 2.4, height: nh, fill: i % 7 === 0 ? C.red : "#54606e", opacity: 0 }, g));
      }
      /* clean row */
      els.push(TX(g, 60, 232, "trained on LibriTTS-R", { "font-size": 12.5, fill: C.teal }));
      els.push(S("rect", { x: 230, y: 218, width: 300, height: 44, rx: 4, fill: "#0a0d11", stroke: C.line, opacity: 0 }, g));
      for (i = 0; i < 8; i++) {
        els.push(S("line", { x1: 234, y1: 226 + i * 4.5, x2: 526, y2: 226 + i * 4.5, stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g));
      }
      els.push(TX(g, 60, 292, "noisy training data leaks into every synthesis;", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 60, 312, "broken harmonics, smeared formants, noise floor.", { "font-size": 13, fill: C.sub }));
      /* right panel: Table 3 SxS */
      els.push(TX(g, 620, 140, "SxS on generated speech (Table 3)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 620, 186, "speaker 19", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 620, 212, "Train-460: +2.38 ± 0.11", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 620, 236, "Train-960: +2.51 ± 0.10", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 620, 276, "speaker 204", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 620, 302, "Train-460: +1.84 ± 0.14", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 620, 326, "Train-960: +2.20 ± 0.12", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 620, 362, "positive = prefers LibriTTS-R", { "font-size": 12, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "TTS MOS across six speakers (4.06-4.31)" },
        { x: 700, c: C.blue, label: "hours restored, released openly" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["4.06-4.31", "585h"]);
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
    TX(svg, 40, 54, "LibriTTS-R: Restoring a TTS Corpus", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Koizumi et al. (Interspeech 2023): restoring 585h of LibriTTS with text-informed speech restoration", { "font-size": 16, fill: C.sub });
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