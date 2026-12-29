/* SeamlessM4T (arXiv 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/seamlessm4t-arxiv2023.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease((t - a) / (b - a)); }

  /* ---------- palette (dark card, same family as wav2vec2 / DenseNet) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 34, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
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

  /* ============ scene 1 — cascades vs one-way direct models ============ */
  step("Before SeamlessM4T: cascades (ASR → T2TT → TTS) compound errors and drop paralinguistic cues, " +
       "while direct models like Whisper and AudioPaLM-2 only translate into English.",
    "Cascades: error propagation + domain mismatch · Direct SOTA: into English only",
    function (g) {
      TX(g, 60, 128, "Cascaded S2ST", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var labels = ["speech", "ASR", "T2TT", "TTS"], xs = [48, 176, 304, 432], i;
      var bxs = [];
      for (i = 0; i < 4; i++) bxs.push(box(g, xs[i], 150, 100, 52, "#1a2430", C.slate));
      for (i = 0; i < 4; i++) TX(g, xs[i] + 50, 182, labels[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var arrows = [], cols = [C.teal, C.orange, C.red];
      for (i = 0; i < 3; i++) arrows.push(arrowLine(g, xs[i] + 104, 176, xs[i + 1] - 4, 176, cols[i]));
      var n1 = TX(g, 60, 246, "each hop adds errors · subsystems trained apart", { "font-size": 14, fill: C.red });
      var n2 = TX(g, 60, 268, "the text bottleneck drops prosody, emotion, speaker cues", { "font-size": 14, fill: C.red });
      TX(g, 590, 128, "Direct models exist — but one-way", { "font-size": 17, "font-weight": 700, fill: C.ink });
      box(g, 590, 148, 210, 44, "#1a2430", C.blue);
      TX(g, 695, 176, "Whisper-Large-v2", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 816, 176, "into English ✗", { "font-size": 14, fill: C.red });
      box(g, 590, 204, 210, 44, "#1a2430", C.blue);
      TX(g, 695, 232, "AudioPaLM-2-8B", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 816, 232, "into English ✗", { "font-size": 14, fill: C.red });
      var ban = box(g, 48, 310, 864, 76, "#221f14", C.gold);
      var b1 = TX(g, 480, 342, "SeamlessM4T: one multitask model", { "font-size": 21, "font-weight": 800, fill: C.gold, "text-anchor": "middle" });
      var b2 = TX(g, 480, 368, "speech & text · every direction · ~100 spoken + 200 written languages", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (i = 0; i < 3; i++) reveal(arrows[i], seg(t, 0.05 + i * 0.12, 0.17 + i * 0.12));
          n1.setAttribute("opacity", seg(t, 0.4, 0.5));
          n2.setAttribute("opacity", seg(t, 0.45, 0.55));
          var e = seg(t, 0.62, 0.8);
          ban.setAttribute("opacity", e); b1.setAttribute("opacity", e); b2.setAttribute("opacity", e);
        }
      };
    });

  /* ============ scene 2 — mining SeamlessAlign with Sonar ============ */
  step("Step 1 is data. 4M hours of raw web audio are segmented and language-IDed, embedded in the Sonar " +
       "space, and matched across languages; pairs above margin 1.15 become SeamlessAlign: 470K+ hours, 37 languages.",
    "Sonar nearest-neighbor mining · margin threshold 1.15 · metadata open-sourced",
    function (g) {
      var i;
      box(g, 44, 140, 190, 52, "#1a2430", C.slate);
      TX(g, 139, 162, "4M hrs raw audio", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 139, 182, "(crawled web data)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrowLine(g, 139, 196, 139, 224, C.slate);
      box(g, 44, 228, 190, 48, "#1a2430", C.teal);
      TX(g, 139, 250, "VAD + over-segment.", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(g, 139, 268, "speech LID", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var a2 = arrowLine(g, 238, 252, 306, 252, C.teal);
      /* Sonar space */
      box(g, 310, 130, 350, 260, "#121a22", C.purple);
      TX(g, 485, 158, "Sonar embedding space", { "font-size": 16, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      var spk = [[360, 200], [395, 240], [350, 285], [400, 320], [370, 355], [425, 275], [415, 205], [380, 300]];
      var txt = [[540, 215], [580, 250], [555, 300], [600, 330], [530, 350], [590, 200], [565, 360], [610, 280]];
      var dots = [];
      for (i = 0; i < spk.length; i++) {
        dots.push(S("circle", { cx: spk[i][0], cy: spk[i][1], r: 6, fill: C.teal }, g));
        dots.push(S("circle", { cx: txt[i][0], cy: txt[i][1], r: 6, fill: C.gold }, g));
      }
      TX(g, 388, 190, "speech", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      TX(g, 568, 182, "text", { "font-size": 12, fill: C.gold, "text-anchor": "middle" });
      var pairs = [[0, 0], [2, 2], [4, 5], [6, 1], [3, 7]], lines = [];
      for (i = 0; i < pairs.length; i++) {
        lines.push(arrowLine(g, spk[pairs[i][0]][0] + 6, spk[pairs[i][0]][1], txt[pairs[i][1]][0] - 6, txt[pairs[i][1]][1], C.teal, 1.5));
      }
      TX(g, 485, 378, "keep pairs with margin ≥ 1.15", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      /* results */
      var r1 = box(g, 700, 140, 216, 92, "#221f14", C.gold);
      var r1t = TX(g, 808, 180, "470K+ hrs", { "font-size": 26, "font-weight": 800, fill: C.gold, "text-anchor": "middle" });
      var r1l = TX(g, 808, 208, "aligned pairs · 37 languages", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var r2 = box(g, 700, 252, 216, 118, "#1a2430", C.slate);
      TX(g, 808, 278, "~200K hrs  En-speech → text", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 808, 300, "~240K hrs  speech → En text", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 808, 322, "~29K hrs  speech → speech", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 808, 352, "toxicity-imbalance filtered", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          reveal(a1, seg(t, 0.02, 0.12)); reveal(a2, seg(t, 0.12, 0.24));
          var de = seg(t, 0.2, 0.55);
          for (i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", clamp(de * 2 - (i % 8) / 9, 0, 1));
          for (i = 0; i < lines.length; i++) reveal(lines[i], seg(t, 0.5 + i * 0.05, 0.6 + i * 0.05));
          var re = seg(t, 0.75, 0.9);
          r1.setAttribute("opacity", re); r1t.setAttribute("opacity", re); r1l.setAttribute("opacity", re);
          r2.setAttribute("opacity", re);
        }
      };
    });

  /* ============ scene 3 — X2T: one decoder for every task ============ */
  step("X2T wires a w2v-BERT 2.0 speech encoder (24 Conformers, ~600M, 1M hrs of open audio), a shared-pooling " +
       "length adapter, and the NLLB text encoder into ONE NLLB-1.3B decoder — so S2TT, ASR and T2TT train together.",
    "w2v-BERT 2.0 encoder + length adapter + NLLB decoder · 256K SentencePiece vocab",
    function (g) {
      /* speech path */
      box(g, 50, 308, 120, 48, "#1a2430", C.teal);
      TX(g, 110, 330, "speech", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 110, 348, "audio", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrowLine(g, 174, 332, 208, 332, C.teal);
      box(g, 212, 300, 190, 64, "#12241f", C.teal);
      TX(g, 307, 326, "w2v-BERT 2.0", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 307, 348, "24 Conf · ~600M · 1M hrs", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var a2 = arrowLine(g, 406, 332, 440, 332, C.teal);
      box(g, 444, 310, 130, 44, "#1a2430", C.orange);
      TX(g, 509, 330, "length adapter", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
      TX(g, 509, 346, "shared pool Q/K/V", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      /* text path */
      box(g, 50, 148, 120, 44, "#1a2430", C.gold);
      TX(g, 110, 176, "text", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var a3 = arrowLine(g, 174, 170, 208, 170, C.gold);
      box(g, 212, 140, 190, 56, "#221f14", C.gold);
      TX(g, 307, 164, "NLLB text encoder", { "font-size": 15, "font-weight": 700, fill: C.gold, "text-anchor": "middle" });
      TX(g, 307, 184, "same tokenizer family", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var a4 = arrowLine(g, 406, 176, 440, 198, C.gold);
      /* shared decoder */
      var a5 = arrowLine(g, 509, 306, 509, 236, C.slate);
      box(g, 444, 176, 200, 56, "#232c37", C.blue);
      TX(g, 544, 200, "NLLB-1.3B decoder", { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 544, 220, "ONE shared decoder", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var a6 = arrowLine(g, 648, 204, 692, 204, C.blue);
      /* task chips */
      var chips = [], labels = ["S2TT", "ASR", "T2TT"], i;
      for (i = 0; i < 3; i++) {
        var cy = 148 + i * 52;
        chips.push(box(g, 696, cy, 110, 40, "#1a2430", [C.teal, C.slate, C.gold][i]));
        TX(g, 751, cy + 26, labels[i], { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      }
      TX(g, 822, 176, "speech→text", { "font-size": 12.5, fill: C.dim });
      TX(g, 822, 228, "speech→text", { "font-size": 12.5, fill: C.dim });
      TX(g, 822, 280, "text→text", { "font-size": 12.5, fill: C.dim });
      /* notes */
      var n1 = TX(g, 480, 420, "256K SentencePiece vocab — Chinese top-5K coverage 54% → 84%", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle" });
      var n2 = TX(g, 480, 448, "all tasks train in one model — the decoder is the shared trunk", { "font-size": 14.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          reveal(a1, seg(t, 0.02, 0.12)); reveal(a2, seg(t, 0.12, 0.22));
          reveal(a3, seg(t, 0.28, 0.38)); reveal(a4, seg(t, 0.38, 0.48));
          reveal(a5, seg(t, 0.48, 0.58)); reveal(a6, seg(t, 0.58, 0.68));
          for (i = 0; i < 3; i++) chips[i].setAttribute("opacity", seg(t, 0.68 + i * 0.07, 0.78 + i * 0.07));
          n1.setAttribute("opacity", seg(t, 0.8, 0.9));
          n2.setAttribute("opacity", seg(t, 0.86, 0.96));
        }
      };
    });

  /* ============ scene 4 — the shared loss + training stages ============ */
  step("Three losses share one model: speech-to-text, text-to-text, and token-level distillation where the " +
       "text-input view teaches the speech-input view. Stage 1 focuses on English first; Stage 2 opens eng–X.",
    "L = α·L_S2TT + β·L_T2TT + γ·L_KD · English-first, then open up eng→X",
    function (g) {
      var i;
      /* three loss boxes */
      var lossBoxes = [];
      lossBoxes.push(box(g, 60, 140, 250, 96, "#12241f", C.teal));
      TX(g, 185, 168, "L(S2TT)", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 185, 194, "speech input → text target", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 185, 216, "ASR + S2TT + Sxx2Ten data", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      lossBoxes.push(box(g, 355, 140, 250, 96, "#221f14", C.gold));
      TX(g, 480, 168, "L(T2TT)", { "font-size": 17, "font-weight": 700, fill: C.gold, "text-anchor": "middle" });
      TX(g, 480, 194, "text input → text target", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 216, "NLLB-style text data", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      lossBoxes.push(box(g, 650, 140, 250, 96, "#1c1526", C.purple));
      TX(g, 775, 168, "L(KD)", { "font-size": 17, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(g, 775, 194, "text view (teacher) → speech view", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 775, 216, "token-level distillation over ASR text", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      /* weighted sum */
      var sumTx = TX(g, 480, 300, "L = α · L(S2TT) + β · L(T2TT) + γ · L(KD)", { "font-size": 26, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var sumNote = TX(g, 480, 328, "α = 1 on Eng S2TT & ASR;  β = γ = 1 on T2TT & KD when eng–X opens", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* stages */
      var s1 = box(g, 120, 372, 300, 60, "#1a2430", C.blue);
      TX(g, 270, 396, "Stage 1 — English first", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 270, 418, "ASR + X–eng S2TT + T2TT", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var sarr = arrowLine(g, 432, 402, 512, 402, C.slate);
      var s2 = box(g, 524, 372, 316, 60, "#1a2430", C.teal);
      TX(g, 682, 396, "Stage 2 — every direction", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 682, 418, "+ eng–X S2TT + non-English ASR", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (i = 0; i < 3; i++) {
            lossBoxes[i].setAttribute("opacity", seg(t, 0.03 + i * 0.1, 0.13 + i * 0.1));
          }
          var se = seg(t, 0.4, 0.55);
          sumTx.setAttribute("opacity", se); sumNote.setAttribute("opacity", se);
          s1.setAttribute("opacity", seg(t, 0.58, 0.7));
          reveal(sarr, seg(t, 0.66, 0.78));
          s2.setAttribute("opacity", seg(t, 0.74, 0.88));
        }
      };
    });
  /* ============ scene 5 — UnitY: speech-to-speech in two passes ============ */
  step("Speech-to-speech is two-pass UnitY. Pass 1 (frozen X2T) writes the translation in text; pass 2's " +
       "T2U turns text into discrete units, and a multilingual HiFi-GAN sings them — 36 target languages.",
    "Pass 1: text (X2T frozen) → Pass 2: T2U units → HiFi-GAN · K = 10,000 unit codebook",
    function (g) {
      var i;
      /* pass 1 row */
      var p1 = TX(g, 60, 128, "Pass 1 — write the translation", { "font-size": 16, "font-weight": 700, fill: C.teal });
      box(g, 60, 148, 130, 48, "#1a2430", C.teal);
      TX(g, 125, 178, "speech in", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var a1 = arrowLine(g, 194, 172, 232, 172, C.teal);
      box(g, 236, 144, 190, 56, "#12241f", C.teal);
      TX(g, 331, 168, "X2T pass 1 (frozen)", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 331, 188, "text target only", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      var a2 = arrowLine(g, 430, 172, 468, 172, C.gold);
      box(g, 472, 148, 250, 48, "#221f14", C.gold);
      TX(g, 597, 178, "“Le ciel est bleu.”", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      /* down to pass 2 */
      var a3 = arrowLine(g, 500, 200, 210, 250, C.slate);
      /* pass 2 row */
      var p2 = TX(g, 60, 236, "Pass 2 — sing it out", { "font-size": 16, "font-weight": 700, fill: C.purple });
      box(g, 60, 256, 190, 56, "#1c1526", C.purple);
      TX(g, 155, 280, "T2U (6+6 layers)", { "font-size": 14.5, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(g, 155, 300, "distilled from 12+12", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      var a4 = arrowLine(g, 254, 284, 292, 284, C.purple);
      /* unit strip */
      var units = [], ucols = [C.teal, C.gold, C.blue, C.purple, C.orange, C.slate];
      for (i = 0; i < 8; i++) {
        units.push(box(g, 296 + i * 30, 270, 24, 28, "#1a2430", ucols[i % ucols.length], 4));
        TX(g, 308 + i * 30, 288, String((i * 37 + 12) % 100), { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
      }
      var a5 = arrowLine(g, 546, 284, 584, 284, C.slate);
      box(g, 588, 256, 150, 56, "#1a2430", C.slate);
      TX(g, 663, 280, "HiFi-GAN", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 663, 300, "36 langs + LID aux", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      var a6 = arrowLine(g, 742, 284, 776, 284, C.teal);
      /* waveform */
      var wave = S("path", {
        d: "M780 284 " + (function () {
          var d = "", x;
          for (x = 0; x <= 120; x += 4) d += "L" + (780 + x) + " " + (284 + 16 * Math.sin(x / 9));
          return d;
        })(),
        fill: "none", stroke: C.teal, "stroke-width": 2
      }, g);
      wave.__len = 400;
      /* notes */
      var n1 = TX(g, 480, 360, "units: k-means K = 10,000 over XLS-R-1B layer-35 features @ 50 Hz (35 target langs)", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      var n2 = TX(g, 480, 386, "T2U is pseudo-labeled from ASR data — no TTS recordings needed", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      var n3 = TX(g, 480, 412, "Stage 3: 121K hrs S2ST · X2T frozen, only T2U + vocoder fine-tuned", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          reveal(a1, seg(t, 0.02, 0.1)); reveal(a2, seg(t, 0.1, 0.18));
          reveal(a3, seg(t, 0.24, 0.32));
          p2.setAttribute("opacity", seg(t, 0.26, 0.36));
          reveal(a4, seg(t, 0.34, 0.42));
          for (i = 0; i < units.length; i++) units[i].setAttribute("opacity", seg(t, 0.42 + i * 0.02, 0.5 + i * 0.02));
          reveal(a5, seg(t, 0.6, 0.68)); reveal(a6, seg(t, 0.7, 0.78));
          reveal(wave, seg(t, 0.74, 0.92));
          n1.setAttribute("opacity", seg(t, 0.5, 0.6));
          n2.setAttribute("opacity", seg(t, 0.62, 0.72));
          n3.setAttribute("opacity", seg(t, 0.78, 0.9));
        }
      };
    });

  /* ============ scene 6 — headline numbers ============ */
  step("Headline numbers for SeamlessM4T-Large (2.3B): +4.2 BLEU over AudioPaLM-2 on Fleurs X–eng, Whisper's WER cut " +
       "by 45%, T2TT matching NLLB-3.3B, and about +14 ASR-BLEU over the 2-stage cascade on CVSS (36.5 vs 22.6).",
    "SeamlessM4T-Large — one 2.3B model, ~100 spoken languages, every direction",
    function (g) {
      var h1 = TX(g, 480, 150, "SeamlessM4T-Large · 2.3B params", { "font-size": 30, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var h2 = TX(g, 480, 186, "speech + text · translate / transcribe / synthesize · every direction", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var cnt = makeCounters(g, [
        { x: 110, c: C.gold, label: "BLEU Fleurs X–eng" },
        { x: 300, c: C.teal, label: "WER Fleurs ASR" },
        { x: 490, c: C.blue, label: "chrF++ Flores X–eng" },
        { x: 680, c: C.purple, label: "ASR-BLEU CVSS S2ST" },
        { x: 860, c: C.orange, label: "hrs SeamlessAlign" }
      ]);
      var ctx = TX(g, 480, 396, "vs AudioPaLM-2 (+4.2) · vs Whisper (−45%) · ≈ NLLB-3.3B · vs 2-stage cascade (+14) · mined from 4M hrs",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = seg(t, 0.02, 0.14);
          h1.setAttribute("opacity", e); h2.setAttribute("opacity", seg(t, 0.08, 0.2));
          ctx.setAttribute("opacity", seg(t, 0.8, 0.92));
          cnt.set([
            (24.0 * clamp((t - 0.2) / 0.7, 0, 1)).toFixed(1),
            (23.1 + (1 - clamp((t - 0.2) / 0.7, 0, 1)) * 18).toFixed(1),
            (60.8 * clamp((t - 0.2) / 0.7, 0, 1)).toFixed(1),
            (36.5 * clamp((t - 0.2) / 0.7, 0, 1)).toFixed(1),
            Math.round(470 * clamp((t - 0.2) / 0.7, 0, 1)) + "K"
          ]);
          cnt.hide(seg(t, 0.16, 0.28));
        }
      };
    });

  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SeamlessM4T: one model, every translation direction", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mining 470K hrs of data, reusing w2v-BERT 2.0 + NLLB, and routing speech-to-speech through text.",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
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