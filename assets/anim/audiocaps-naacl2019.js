/* audiocaps-naacl2019 — animated explainer for
 * "AudioCaps: Generating Captions for Audios in The Wild"
 * (Kim, Kim, Lee & Kim). PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/audiocaps-naacl2019.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function fade(node, t0, t1, t) { node.setAttribute("opacity", ease(clamp((t - t0) / (t1 - t0), 0, 1))); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- scene 1 — curating AudioSet into AudioCaps ---------- */
  step("AudioSet's weak labels are curated into 75 describable sound-event words, then balanced and captioned: 46K clips in v1.",
    "AudioCaps · Kim, Kim, Lee & Kim · NAACL-HLT 2019 · dataset curation",
    function (g) {
      TX(g, 60, 126, "FROM AUDIOSET TO AUDIOCAPS", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var a = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 140, width: 400, height: 62, rx: 8, fill: "#171c23", stroke: C.blue }, a);
      TX(a, 80, 165, "AudioSet", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(a, 80, 189, "millions of 10-s YouTube clips with weak labels", { "font-size": 13, fill: C.sub });
      S("line", { x1: 260, y1: 204, x2: 260, y2: 222, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, a);
      var b = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 226, width: 400, height: 76, rx: 8, fill: "#171c23", stroke: C.orange }, b);
      TX(b, 80, 251, "curation", { "font-size": 17, "font-weight": 800, fill: C.orange });
      TX(b, 80, 273, "drop music (151 labels) and super-category labels", { "font-size": 13, fill: C.sub });
      TX(b, 80, 291, "→ 75 sound-event words from 7 augmented super-categories", { "font-size": 13, fill: C.sub });
      S("line", { x1: 260, y1: 304, x2: 260, y2: 322, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, b);
      var c = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 326, width: 400, height: 62, rx: 8, fill: "#171c23", stroke: C.blue }, c);
      TX(c, 80, 351, "balance", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(c, 80, 375, "≤ 2,000 clips per category → ~115K-clip pool", { "font-size": 13, fill: C.sub });
      S("line", { x1: 260, y1: 390, x2: 260, y2: 408, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, c);
      var d = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 412, width: 400, height: 62, rx: 8, fill: "#12241f", stroke: C.teal }, d);
      TX(d, 80, 437, "AudioCaps v1", { "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(d, 80, 461, "46K clips sent to human captioners", { "font-size": 13, fill: C.sub });
      var stats = S("g", { opacity: 0 }, g);
      var boxes = [
        ["39,597", "clips · 45,513 captions total (Table 1)"],
        ["38,118 / 500 / 979", "train / val / test clips"],
        ["5 × 979", "human captions per test clip (4,895)"],
        ["8.8 → 10.4", "words per caption, train → test"]
      ];
      for (var i = 0; i < 4; i++) {
        var by = 140 + i * 86;
        var bx = S("g", { opacity: 0 }, stats);
        S("rect", { x: 520, y: by, width: 380, height: 72, rx: 10, fill: "#1a222c", stroke: C.grey }, bx);
        TX(bx, 544, by + 32, boxes[i][0], { "font-size": 22, "font-weight": 800, fill: C.teal });
        TX(bx, 544, by + 56, boxes[i][1], { "font-size": 13, fill: C.sub });
      }
      return { update: function (t) { fade(a, 0.02, 0.2, t); fade(b, 0.2, 0.42, t); fade(c, 0.42, 0.6, t); fade(d, 0.6, 0.78, t); fade(stats, 0.72, 0.95, t); } };
    });

  /* ---------- scene 2 — audio-only AMT protocol ---------- */
  step("Workers hear audio only, describe it in present tense, three per clip; the result is 18.9 points more audio-tagged vocabulary than MSR-VTT.",
    "Step 2 · AMT protocol — captions written from audio alone",
    function (g) {
      TX(g, 60, 126, "AUDIO-ONLY CAPTIONING PROTOCOL", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var rules = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 140, width: 430, height: 220, rx: 10, fill: "#171c23", stroke: C.blue }, rules);
      TX(rules, 84, 172, "instructions to crowd workers", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(rules, 84, 202, "• listen to the audio only — no video, no text", { "font-size": 14, fill: C.ink });
      TX(rules, 84, 228, "• present tense; ignore speech and music meaning", { "font-size": 14, fill: C.ink });
      TX(rules, 84, 254, "• conjunctions allowed; never “this is a …”", { "font-size": 14, fill: C.ink });
      TX(rules, 84, 280, "• qualification test first, ≥ 95% approval rate", { "font-size": 14, fill: C.ink });
      TX(rules, 84, 306, "• 10 cents per clip — 108 writers, 3 reviewers", { "font-size": 14, fill: C.ink });
      TX(rules, 84, 340, "3 workers per clip → majority-vote vocabulary tags", { "font-size": 13, fill: C.sub });
      var vote = S("g", { opacity: 0 }, g);
      S("rect", { x: 530, y: 140, width: 370, height: 220, rx: 10, fill: "#1a222c", stroke: C.grey }, vote);
      TX(vote, 554, 172, "label-skew check (Fig. 8)", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(vote, 554, 206, "AudioSet: top-3 vs bottom-3 labels", { "font-size": 14, fill: C.sub });
      TX(vote, 554, 230, "average clip-count gap  660,282", { "font-size": 17, "font-weight": 800, fill: C.red });
      TX(vote, 554, 262, "AudioCaps: same gap  971", { "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(vote, 554, 296, "vocab tagged audio-only:", { "font-size": 14, fill: C.sub });
      TX(vote, 554, 322, "AudioCaps 23.1%  vs  MSR-VTT 4.2%  (+18.9%p)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(vote, 554, 346, "56.3% of AudioCaps vocab is audio-related", { "font-size": 13, fill: C.sub });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 60, 402, "Why it matters: a captioner who can see the video describes the picture —", { "font-size": 15, fill: C.sub });
      TX(note, 60, 426, "audio-only writing forces the text to stay grounded in what is heard (Fig. 5).", { "font-size": 15, fill: C.sub });
      return { update: function (t) { fade(rules, 0.05, 0.35, t); fade(vote, 0.35, 0.7, t); fade(note, 0.7, 0.95, t); } };
    });

  /* ---------- scene 3 — two levels of VGGish features ---------- */
  step("One pretrained CNN feeds the model twice: fc2 says what the clip sounds like, conv4 says when each sound happens.",
    "Step 3 · features — VGGish conv4 (mid-level) + fc2 (global semantic)",
    function (g) {
      TX(g, 60, 126, "TWO-LEVEL AUDIO EMBEDDING", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var wav = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 200, width: 130, height: 110, rx: 8, fill: "#171c23", stroke: C.blue }, wav);
      S("path", { d: "M 72 255 l 10 -28 l 8 44 l 10 -38 l 8 30 l 10 -46 l 8 52 l 10 -34 l 8 24 l 10 -40 l 8 36", stroke: C.teal, "stroke-width": 2, fill: "none" }, wav);
      TX(wav, 78, 336, "16 kHz mono", { "font-size": 13, fill: C.sub });
      var vgg = S("g", { opacity: 0 }, g);
      S("rect", { x: 250, y: 190, width: 210, height: 130, rx: 10, fill: "#1a222c", stroke: C.purple }, vgg);
      TX(vgg, 274, 226, "VGGish", { "font-size": 20, "font-weight": 800, fill: C.ink });
      TX(vgg, 274, 252, "pretrained on AudioSet", { "font-size": 13, fill: C.sub });
      TX(vgg, 274, 274, "(Hershey et al., 2017)", { "font-size": 13, fill: C.sub });
      S("line", { x1: 194, y1: 255, x2: 244, y2: 255, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, vgg);
      var c4 = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 140, width: 360, height: 92, rx: 10, fill: "#171c23", stroke: C.teal }, c4);
      TX(c4, 564, 170, "conv4 — mid-level · 10 × 512", { "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(c4, 564, 194, "{cₜ}: detail — when each sound happens", { "font-size": 14, fill: C.ink });
      TX(c4, 564, 216, "kept as a time series of 10 frames", { "font-size": 13, fill: C.sub });
      var f2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 278, width: 360, height: 92, rx: 10, fill: "#171c23", stroke: C.orange }, f2);
      TX(f2, 564, 308, "fc2 — global semantic · 10 × 128", { "font-size": 17, "font-weight": 800, fill: C.orange });
      TX(f2, 564, 332, "{fₜ}: what the clip sounds like overall", { "font-size": 14, fill: C.ink });
      TX(f2, 564, 354, "high-level feature for scene context", { "font-size": 13, fill: C.sub });
      S("line", { x1: 464, y1: 225, x2: 534, y2: 186, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, f2);
      S("line", { x1: 464, y1: 285, x2: 534, y2: 324, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, f2);
      var alt = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 400, width: 840, height: 66, rx: 10, fill: "#1a222c", stroke: C.grey }, alt);
      TX(alt, 84, 428, "also benchmarked (Table 2):", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(alt, 84, 452, "SoundNet 24th layer (10 × 1024) · MFCC 240 frames (win 1024, overlap 360) + biLSTM / gated-conv encoder", { "font-size": 14, fill: C.sub });
      return { update: function (t) { fade(wav, 0.02, 0.2, t); fade(vgg, 0.18, 0.4, t); fade(c4, 0.38, 0.6, t); fade(f2, 0.55, 0.78, t); fade(alt, 0.78, 0.96, t); } };
    });

  /* ---------- scene 4 — top-down multi-scale encoder (Eq. 2-3) ---------- */
  step("A biLSTM summarizes fc2 into one global vector h_ctx, which is added element-wise to every conv4 frame before the second biLSTM reads it.",
    "Step 4 · top-down encoder — scene context injected into mid-level detail (Eq. 3)",
    function (g) {
      TX(g, 60, 126, "TOP-DOWN MULTI-SCALE ENCODER", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var top = S("g", { opacity: 0 }, g);
      var i;
      for (i = 0; i < 10; i++) S("rect", { x: 80 + i * 30, y: 150, width: 22, height: 22, rx: 4, fill: "#1a222c", stroke: C.orange }, top);
      TX(top, 80, 196, "fc2 frames {fₜ} — 10 × 128", { "font-size": 13, fill: C.sub });
      S("line", { x1: 378, y1: 161, x2: 408, y2: 161, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, top);
      S("rect", { x: 412, y: 132, width: 130, height: 58, rx: 8, fill: "#1a222c", stroke: C.purple }, top);
      TX(top, 436, 158, "biLSTM", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(top, 436, 178, "(Eq. 2 path)", { "font-size": 12, fill: C.sub });
      S("line", { x1: 548, y1: 161, x2: 578, y2: 161, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, top);
      S("rect", { x: 582, y: 132, width: 318, height: 58, rx: 8, fill: "#12241f", stroke: C.teal }, top);
      TX(top, 604, 158, "h_ctx — global audio embedding", { "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(top, 604, 178, "= W_c [h→T ; h←1] + b_c   (Eq. 2)", { "font-size": 13, fill: C.sub });
      var bot = S("g", { opacity: 0 }, g);
      for (i = 0; i < 10; i++) S("rect", { x: 80 + i * 30, y: 320, width: 22, height: 22, rx: 4, fill: "#1a222c", stroke: C.teal }, bot);
      TX(bot, 80, 366, "conv4 frames {cₜ} — 10 × 512", { "font-size": 13, fill: C.sub });
      S("line", { x1: 378, y1: 331, x2: 410, y2: 331, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, bot);
      S("circle", { cx: 430, cy: 331, r: 16, fill: "#1a222c", stroke: C.teal, "stroke-width": 2 }, bot);
      TX(bot, 424, 338, "+", { "font-size": 20, "font-weight": 800, fill: C.teal });
      S("line", { x1: 450, y1: 331, x2: 482, y2: 331, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, bot);
      S("rect", { x: 486, y: 302, width: 130, height: 58, rx: 8, fill: "#1a222c", stroke: C.purple }, bot);
      TX(bot, 510, 328, "biLSTM", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(bot, 510, 348, "(Eq. 3)", { "font-size": 12, fill: C.sub });
      S("line", { x1: 622, y1: 331, x2: 652, y2: 331, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, bot);
      S("rect", { x: 656, y: 302, width: 244, height: 58, rx: 8, fill: "#12241f", stroke: C.teal }, bot);
      TX(bot, 678, 328, "fused encoding h", { "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(bot, 678, 348, "detail steered by scene semantics", { "font-size": 13, fill: C.sub });
      S("path", { d: "M 740 192 L 740 250 L 430 250 L 430 311", stroke: C.orange, "stroke-width": 2, fill: "none", "marker-end": "url(#arr)" }, bot);
      TX(bot, 500, 242, "h_ctx broadcast to every step", { "font-size": 12, fill: C.orange });
      var eq = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 400, width: 840, height: 66, rx: 10, fill: "#1a222c", stroke: C.grey }, eq);
      TX(eq, 84, 428, "Eq. 3:   h↔a2,t = biLSTM( cₜ + h_ctx , h↔a2,t−1 )", { "font-size": 15, "font-weight": 800, fill: C.ink });
      TX(eq, 84, 452, "the global context is added element-wise to every mid-level frame before the second biLSTM reads it", { "font-size": 13, fill: C.sub });
      return { update: function (t) { fade(top, 0.05, 0.35, t); fade(bot, 0.35, 0.7, t); fade(eq, 0.7, 0.95, t); } };
    });

  /* ---------- scene 5 — aligned semantic attention ---------- */
  step("Retrieved sound words are aligned to audio moments by a score matrix S; each generated word is grounded in the moment that justifies it.",
    "Step 5 · aligned semantic attention — word ↔ moment alignment (Eqs. 5–8)",
    function (g) {
      TX(g, 60, 126, "ALIGNED SEMANTIC ATTENTION", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var ret = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 140, width: 430, height: 84, rx: 10, fill: "#171c23", stroke: C.blue }, ret);
      TX(ret, 84, 168, "1-NN retrieval of sound words", { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(ret, 84, 192, "pool: 1,800 most frequent verbs / adjectives / adverbs", { "font-size": 13, fill: C.sub });
      TX(ret, 84, 212, "nearest AudioSet training labels → attribute words for this clip", { "font-size": 12, fill: C.sub });
      var grid = S("g", { opacity: 0 }, g);
      var i, j, x, y, v;
      var names = ["w₁", "w₂", "w₃"];
      for (j = 0; j < 10; j++) TX(grid, 210 + j * 46 + 14, 242, "t" + (j + 1), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      for (i = 0; i < 3; i++) {
        TX(grid, 196, 250 + i * 36 + 20, names[i], { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "end" });
        for (j = 0; j < 10; j++) {
          x = 210 + j * 46; y = 250 + i * 36;
          v = ((i * 37 + j * 53) % 97) / 97;
          if (i === 0 && j === 1) {
            S("rect", { x: x, y: y, width: 40, height: 30, rx: 4, fill: C.teal, stroke: C.ink, "stroke-width": 2 }, grid);
          } else {
            S("rect", { x: x, y: y, width: 40, height: 30, rx: 4, fill: C.teal, opacity: 0.12 + 0.6 * v }, grid);
          }
        }
      }
      TX(grid, 210, 378, "score matrix S (illustrative) — highlighted: one word aligned to one moment", { "font-size": 12, fill: C.dim });
      var reads = S("g", { opacity: 0 }, g);
      S("rect", { x: 690, y: 240, width: 210, height: 122, rx: 10, fill: "#1a222c", stroke: C.grey }, reads);
      TX(reads, 710, 268, "S is read twice:", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(reads, 710, 294, "col-softmax → word→audio", { "font-size": 12.5, fill: C.sub });
      TX(reads, 710, 314, "(Eq. 7)", { "font-size": 12.5, fill: C.sub });
      TX(reads, 710, 340, "row-max → audio→word (Eq. 8)", { "font-size": 12.5, fill: C.sub });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 60, 420, "each generated word is grounded in the audio moment that justifies it;", { "font-size": 15, fill: C.sub });
      TX(note, 60, 444, "1-NN retrieval reaches CIDEr 59.3; ground-truth words reach 77.7 (Table 3).", { "font-size": 15, "font-weight": 700, fill: C.ink });
      return { update: function (t) { fade(ret, 0.05, 0.3, t); fade(grid, 0.3, 0.65, t); fade(reads, 0.6, 0.8, t); fade(note, 0.78, 0.96, t); } };
    });

  /* ---------- scene 6 — headline results ---------- */
  step("On the test set the full model reaches CIDEr 59.3 / B-4 21.9 — most of the way from the 25.2 baseline toward the 91.3 human score.",
    "Step 6 · headline — Tables 2–3: CIDEr 25.2 → 59.3; human 91.3",
    function (g) {
      TX(g, 60, 126, "HEADLINE — TEST-SET RESULTS (TABLES 2–3)", { "font-size": 14, "font-weight": 700, fill: C.dim });
      TX(g, 60, 168, "bar height = CIDEr · small label = BLEU-4", { "font-size": 13, fill: C.dim });
      TX(g, 900, 150, "ours 59.3 · GT-words 77.7 · human 91.3", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
      var base = S("g", { opacity: 0 }, g);
      S("line", { x1: 60, y1: 440, x2: 900, y2: 440, stroke: C.grey, "stroke-width": 2 }, base);
      var bars = [
        ["1NN-", "VGGish", 25.2, 9.0, C.grey],
        ["VGGish-", "LSTM", 50.4, 20.4, C.blue],
        ["TopDown-", "VGGish", 57.7, 21.4, C.blue],
        ["TopDown-", "AlignedAtt", 59.3, 21.9, C.teal],
        ["AlignedAtt", "(GT bound)", 77.7, 26.1, C.purple],
        ["Human", "", 91.3, 29.1, C.orange]
      ];
      var rects = [], vals = [], b4s = [], lab = S("g", { opacity: 0 }, g);
      for (var i = 0; i < bars.length; i++) {
        var bx = 70 + i * 140, cx = bx + 48;
        rects.push(S("rect", { x: bx, y: 440, width: 96, height: 0, rx: 4, fill: bars[i][4] }, g));
        vals.push(TX(g, cx, 0, String(bars[i][2]), { "font-size": 18, "font-weight": 800, fill: bars[i][4], "text-anchor": "middle", opacity: 0 }));
        b4s.push(TX(g, cx, 0, "B-4 " + bars[i][3].toFixed(1), { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        TX(lab, cx, 464, bars[i][0], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        if (bars[i][1]) TX(lab, cx, 482, bars[i][1], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      }
      return {
        update: function (t) {
          fade(base, 0.02, 0.15, t); fade(lab, 0.1, 0.3, t);
          for (var i = 0; i < bars.length; i++) {
            var p = ease(clamp((t - 0.05 - i * 0.06) / 0.5, 0, 1));
            var h = bars[i][2] * 2.6 * p;
            rects[i].setAttribute("y", 440 - h);
            rects[i].setAttribute("height", h);
            vals[i].setAttribute("y", 440 - h - 24);
            b4s[i].setAttribute("y", 440 - h - 7);
            fade(vals[i], 0.25 + i * 0.06, 0.45 + i * 0.06, t);
            fade(b4s[i], 0.25 + i * 0.06, 0.45 + i * 0.06, t);
          }
        }
      };
    });

  /* ---------- engine + mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "arr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim }, mk);

    TX(svg, 40, 54, "AudioCaps: captioning the sounds of the world", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "46K audio–text pairs from curated AudioSet — the top-down encoder reaches CIDEr 59.3 (human: 91.3)", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, svg);
      return { caption: s.caption, footer: s.footer, g: g, api: s.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap;";
    var st = document.createElement("style");
    st.textContent = ".pwa-ctl button{min-height:44px;padding:8px 14px;border-radius:9px;border:1px solid #2b3644;background:#1a222c;color:#dfe7ee;font-size:14px;cursor:pointer}.pwa-ctl .pwa-nav{background:#3b82f6;color:#fff;border-color:#3b82f6;font-weight:700}.pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c;border-color:#2dd4bf;font-weight:700}";
    root.appendChild(st);
    var bPrev = document.createElement("button"); bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.className = "pwa-play"; bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.className = "pwa-nav"; bNext.textContent = "Next ▶";
    var capTx = document.createElement("div"); capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;";
    var indTx = document.createElement("div"); indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var q = new URLSearchParams(location.search);
    var qStep = parseInt(q.get("step") || "0", 10);
    if (qStep >= 1) { idx = qStep - 1; if (idx >= scenes.length) idx = scenes.length - 1; t = 1; playing = false; }
    if (q.get("t") === "1") { t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = 0; render(); });

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
    return { destroy: function () { if (el._pwaDestroy) el._pwaDestroy(); } };
  }

  window.PaperAnim = { mount: mount };
})();