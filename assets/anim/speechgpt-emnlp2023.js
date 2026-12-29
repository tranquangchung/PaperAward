/* SpeechGPT (EMNLP 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/speechgpt-emnlp2023.js"></script>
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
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
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
  }
  function token(g, x, y, w, str, color) {
    S("rect", { x: x, y: y, width: w, height: 30, rx: 7, fill: "none", stroke: color, "stroke-width": 1.6 }, g);
    TX(g, x + w / 2, y + 20, str, { "font-size": 14, fill: color, "text-anchor": "middle" });
  }
  function wave(g, x1, x2, yc, amp, color, seed) {
    var pts = [], x, rnd = mulberry32(seed || 7);
    for (x = x1; x <= x2; x += 4) {
      pts.push(x + "," + (yc + amp * (Math.sin(x / 19) * 0.6 + (rnd() - 0.5) * 0.9)).toFixed(1));
    }
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": 1.8 }, g);
  }

  /* ---------- scene 1: cascade vs intrinsic ---------- */
  step("Cascade speech assistants bolt ASR and TTS beside the LLM; SpeechGPT puts speech units inside its vocabulary instead.",
    "Cascade ASR-LLM-TTS vs one intrinsic speech-text model",
    function (g) {
      panel(g, 40, 110, 420, 250, "Cascade paradigm", C.sub);
      var bAsr = S("g", {}, g), bLlm = S("g", {}, g), bTts = S("g", {}, g);
      function box(par, x, label, color) {
        S("rect", { x: x, y: 180, width: 100, height: 46, rx: 9, fill: C.bg, stroke: color, "stroke-width": 1.8 }, par);
        TX(par, x + 50, 208, label, { "font-size": 16, "font-weight": 700, fill: color, "text-anchor": "middle" });
      }
      box(bAsr, 62, "ASR", C.blue); box(bLlm, 202, "LLM", C.blue); box(bTts, 342, "TTS", C.blue);
      arrow(bAsr, 164, 203, 200, 203, C.dim); arrow(bLlm, 304, 203, 340, 203, C.dim);
      var n1 = TX(g, 62, 268, "paralinguistic cues (emotion, prosody) die at ASR", { "font-size": 14, fill: C.red });
      var n2 = TX(g, 62, 292, "LLM knowledge cannot reach the speech side", { "font-size": 14, fill: C.red });
      var n3 = TX(g, 62, 316, "spoken LMs only synthesize, never comprehend", { "font-size": 14, fill: C.red });
      panel(g, 500, 110, 420, 250, "SpeechGPT (intrinsic)", C.teal);
      var core = S("g", {}, g);
      S("rect", { x: 560, y: 170, width: 300, height: 66, rx: 10, fill: "#12312a", stroke: C.teal, "stroke-width": 2 }, core);
      TX(core, 710, 197, "SpeechGPT = LLaMA-13B", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(core, 710, 220, "+ K discrete speech unit tokens", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      wave(core, 516, 552, 203, 14, C.blue, 3);
      arrow(core, 552, 203, 558, 203, C.teal);
      wave(core, 868, 904, 203, 14, C.teal, 5);
      arrow(core, 862, 203, 866, 203, C.teal);
      var m1 = TX(g, 520, 272, "one softmax over text tokens and speech units", { "font-size": 14, fill: C.teal });
      var m2 = TX(g, 520, 296, "hears  ->  thinks in text  ->  speaks", { "font-size": 14, fill: C.teal });
      var m3 = TX(g, 520, 320, "no pipeline error accumulation", { "font-size": 14, fill: C.teal });
      var verdict = TX(g, 480, 408, "So: put speech in the vocabulary, not beside the LLM.", { "font-size": 19, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      return {
        update: function (t) {
          bAsr.setAttribute("opacity", ease((t - 0.04) / 0.12));
          bLlm.setAttribute("opacity", ease((t - 0.18) / 0.12));
          bTts.setAttribute("opacity", ease((t - 0.32) / 0.12));
          n1.setAttribute("opacity", ease((t - 0.42) / 0.1));
          n2.setAttribute("opacity", ease((t - 0.5) / 0.1));
          n3.setAttribute("opacity", ease((t - 0.58) / 0.1));
          core.setAttribute("opacity", ease((t - 0.3) / 0.15));
          m1.setAttribute("opacity", ease((t - 0.5) / 0.1));
          m2.setAttribute("opacity", ease((t - 0.6) / 0.1));
          m3.setAttribute("opacity", ease((t - 0.7) / 0.1));
          verdict.setAttribute("opacity", ease((t - 0.78) / 0.15));
        }
      };
    });

  /* ---------- scene 2: discretize speech into units ---------- */
  step("mHuBERT labels every frame with a k-means cluster id; collapsing adjacent duplicates turns a 50 Hz signal into a short word-like stream.",
    "mHuBERT k-means labels, dedup adjacent, token stream U",
    function (g) {
      var wf = wave(g, 60, 900, 150, 34, C.blue, 11);
      TX(g, 60, 108, "speech waveform (~50 frames/s)", { "font-size": 14, fill: C.dim });
      var ticks = S("g", {}, g), x;
      for (x = 70; x <= 890; x += 30) S("line", { x1: x, y1: 196, x2: x, y2: 206, stroke: C.dim, "stroke-width": 1.4 }, ticks);
      arrow(g, 480, 212, 480, 240, C.sub);
      TX(g, 496, 232, "mHuBERT: k-means label per frame", { "font-size": 14, fill: C.sub });
      var raw = ["<43>", "<43>", "<5>", "<5>", "<5>", "<69>", "<69>", "<597>"];
      var rowA = S("g", {}, g), i;
      TX(g, 60, 272, "per-frame indices (duplicates repeat)", { "font-size": 14, fill: C.dim });
      for (i = 0; i < raw.length; i++) token(rowA, 60 + i * 74, 282, 64, raw[i], i % 2 === 0 ? C.sub : C.sub);
      var dup = S("g", {}, g);
      for (i = 0; i < raw.length; i++) {
        if (raw[i] === raw[i - 1]) S("rect", { x: 60 + i * 74 - 3, y: 279, width: 70, height: 36, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, dup);
      }
      arrow(g, 480, 330, 480, 356, C.orange);
      TX(g, 496, 350, "collapse adjacent duplicates", { "font-size": 14, fill: C.orange });
      var ded = ["<43>", "<5>", "<69>", "<597>"];
      var rowB = S("g", {}, g), dx = 60;
      for (i = 0; i < ded.length; i++) { token(rowB, dx, 366, 64, ded[i], C.teal); dx += 74; }
      var note = TX(g, 380, 390, "U = (u1 ... uT),  ui in 0 .. K-1", { "font-size": 16, fill: C.ink });
      var note2 = TX(g, 380, 414, "speech as a sequence of 'words'", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          wf.setAttribute("opacity", ease((t - 0.02) / 0.15));
          ticks.setAttribute("opacity", ease((t - 0.15) / 0.12));
          rowA.setAttribute("opacity", ease((t - 0.25) / 0.15));
          dup.setAttribute("opacity", ease((t - 0.45) / 0.12));
          rowB.setAttribute("opacity", ease((t - 0.62) / 0.15));
          rowB.setAttribute("transform", "translate(" + (40 * (1 - ease((t - 0.62) / 0.15))) + ",0)");
          note.setAttribute("opacity", ease((t - 0.75) / 0.12));
          note2.setAttribute("opacity", ease((t - 0.82) / 0.12));
        }
      };
    });

  /* ---------- scene 3: vocabulary expansion ---------- */
  step("The K unit tokens join the text vocabulary and their embedding rows start random while every pretrained row is copied verbatim.",
    "V'' = V union V'; copy old embeddings, init K new rows",
    function (g) {
      TX(g, 60, 130, "text vocabulary V", { "font-size": 15, fill: C.blue });
      var words = ["hello", "Paris", "because"];
      var i, wx = 60;
      for (i = 0; i < words.length; i++) { token(g, wx, 142, 86, words[i], C.blue); wx += 96; }
      TX(g, 60, 210, "unit vocabulary V' (K tokens)", { "font-size": 15, fill: C.teal });
      var units = ["<43>", "<2>", "<64>", "<33>"];
      var rowU = S("g", {}, g);
      wx = 60;
      for (i = 0; i < units.length; i++) { token(rowU, wx, 222, 64, units[i], C.teal); wx += 74; }
      var uni = S("g", {}, g);
      S("rect", { x: 48, y: 112, width: 400, height: 154, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, uni);
      TX(uni, 248, 292, "V'' = V  union  V'", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 560, 130, "embedding matrix E'", { "font-size": 15, fill: C.ink });
      var rows = S("g", {}, g), r;
      for (r = 0; r < 12; r++) {
        var copied = r < 9;
        S("rect", { x: 560, y: 142 + r * 20, width: 120, height: 16, rx: 3, fill: copied ? C.blue : C.teal, opacity: copied ? 0.75 : 0 }, rows);
      }
      var l1 = TX(g, 700, 190, "first |V| rows: copy E", { "font-size": 14, fill: C.blue });
      var l2 = TX(g, 700, 250, "last K rows: random init", { "font-size": 14, fill: C.teal });
      var l3 = TX(g, 700, 310, "one softmax now covers both", { "font-size": 14, fill: C.sub });
      var l4 = TX(g, 700, 334, "modalities", { "font-size": 14, fill: C.sub });
      var l5 = TX(g, 60, 430, "E'[0 : |V|, :] = E   (Eq. 2)  -  pretrained knowledge survives the widening", { "font-size": 15, fill: C.ink });
      return {
        update: function (t) {
          rowU.setAttribute("transform", "translate(" + (70 * (1 - ease((t - 0.08) / 0.2))) + ",0)");
          uni.setAttribute("opacity", ease((t - 0.35) / 0.15));
          l1.setAttribute("opacity", ease((t - 0.2) / 0.12));
          var ch = rows.childNodes, k;
          for (k = 0; k < ch.length; k++) {
            if (k >= 9) ch[k].setAttribute("opacity", ease((t - 0.5 - (k - 9) * 0.06) / 0.1) * 0.85);
          }
          l2.setAttribute("opacity", ease((t - 0.55) / 0.12));
          l3.setAttribute("opacity", ease((t - 0.7) / 0.12));
          l4.setAttribute("opacity", ease((t - 0.74) / 0.12));
          l5.setAttribute("opacity", ease((t - 0.82) / 0.12));
        }
      };
    });

  /* ---------- scene 4: three training stages ---------- */
  step("Stage 1 adapts the LLM to unit tokens, stage 2 teaches cross-modal instructions, stage 3 adds chain-of-modality with a tiny LoRA.",
    "Stage 1 adapt, stage 2 instruct, stage 3 LoRA chain-of-modality",
    function (g) {
      var defs = [
        { x: 40, title: "Stage 1 - adapt", color: C.blue, start: 0.05, end: 0.3, lines: [
          "next-unit prediction on speech", "LibriLight 60K hours", "900 steps - batch 768", "96 x A100 - 13B params" ] },
        { x: 350, title: "Stage 2 - instruct", color: C.purple, start: 0.36, end: 0.62, lines: [
          "cross-modal instruction tuning", "+ moss-002-sft text data", "batch 1536 - 96 x A100", "loss ignores prompt prefix" ] },
        { x: 660, title: "Stage 3 - chain", color: C.teal, start: 0.68, end: 0.94, lines: [
          "speech -> text -> speech plans", "LoRA rank 8 - alpha 16", "4200 steps - batch 128", "6M of 13B params - 8 x A100" ] }
      ];
      var groups = [], bars = [], i, j, d;
      for (i = 0; i < defs.length; i++) {
        d = defs[i];
        var pg = S("g", {}, g);
        panel(pg, d.x, 110, 260, 250, d.title, d.color);
        for (j = 0; j < d.lines.length; j++) {
          TX(pg, d.x + 18, 172 + j * 30, d.lines[j], { "font-size": 14, fill: C.sub });
        }
        S("rect", { x: d.x + 18, y: 320, width: 224, height: 12, rx: 6, fill: C.bg, stroke: C.line }, pg);
        var fill = S("rect", { x: d.x + 18, y: 320, width: 0, height: 12, rx: 6, fill: d.color }, pg);
        groups.push(pg); bars.push({ fill: fill, w: 224, start: d.start, end: d.end });
        if (i < 2) arrow(g, d.x + 264, 235, d.x + 306, 235, C.dim);
      }
      var note = TX(g, 480, 400, "Stages 1-2 train all 13B parameters; stage 3 trains only 6M LoRA weights on attention.", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < groups.length; i++) {
            groups[i].setAttribute("opacity", ease((t - bars[i].start + 0.06) / 0.12));
            var p = ease((t - bars[i].start) / (bars[i].end - bars[i].start));
            bars[i].fill.setAttribute("width", bars[i].w * p);
          }
          note.setAttribute("opacity", ease((t - 0.85) / 0.12));
        }
      };
    });

  /* ---------- scene 5: chain-of-modality decoding ---------- */
  step("At inference the model plans in text: [tq] the text form of the question, [ta] the answer, [ua] the unit-form answer that the unit HiFi-GAN turns into a waveform.",
    "Speech in, think in text, speech out via [tq] [ta] [ua] tags",
    function (g) {
      var nodes = [
        { x: 30,  label: "speech query",   color: C.blue },
        { x: 210, label: "unit tokens",    color: C.blue },
        { x: 390, label: "SpeechGPT",      color: C.teal },
        { x: 590, label: "[tq][ta][ua]",   color: C.orange },
        { x: 790, label: "HiFi-GAN units", color: C.purple }
      ];
      var gnodes = [], i, n;
      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        var ng = S("g", {}, g);
        S("rect", { x: n.x, y: 150, width: 140, height: 58, rx: 10, fill: C.panel, stroke: n.color, "stroke-width": 1.8 }, ng);
        TX(ng, n.x + 70, 175, n.label, { "font-size": 15, "font-weight": 700, fill: n.color, "text-anchor": "middle" });
        TX(ng, n.x + 70, 196, i === 2 ? "plans in text" : (i === 4 ? "waveform out" : (i === 3 ? "text plan" : (i === 0 ? "in" : "mHuBERT"))), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        gnodes.push(ng);
        if (i < 4) arrow(g, n.x + 144, 179, n.x + 196, 179, C.dim);
      }
      var tpl = TX(g, 480, 258, "[SpeechGPT]: [tq] {TextI}; [ta] {TextR}; [ua] {SpeechR} <eoa>.", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var tpl2 = TX(g, 480, 284, "answer is written as text first, then spoken - the plan is inspectable", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var dec = TX(g, 480, 320, "decoding: max length 2048 - temp 0.8 - top-k 60 - top-p 0.8", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 300, label: "cross-modal unit-text pairs", c: C.blue },
        { x: 660, label: "chain-of-modality quadruplets", c: C.orange }
      ]);
      ctr.hide(0);
      var shown = false;
      return {
        update: function (t) {
          for (var i = 0; i < gnodes.length; i++) gnodes[i].setAttribute("opacity", ease((t - 0.05 - i * 0.12) / 0.12));
          tpl.setAttribute("opacity", ease((t - 0.5) / 0.12));
          tpl2.setAttribute("opacity", ease((t - 0.6) / 0.12));
          dec.setAttribute("opacity", ease((t - 0.68) / 0.12));
          if (t > 0.75) { ctr.hide(1); if (!shown) { ctr.set(["9M", "37,969"]); shown = true; } }
          else { ctr.hide(0); shown = false; }
        }
      };
    });

  /* ---------- scene 6: headline - human case studies ---------- */
  step("No WER or MOS: the authors judged cases by hand. Table 1 shows transcription and read-aloud cases; Table 2 shows spoken dialogue cases, which the paper says aim to be helpful, harmless and honest.",
    "Case studies (Tables 1-2): ASR, TTS, HHH spoken dialogue",
    function (g) {
      panel(g, 40, 108, 430, 260, "Table 1 - cross-modal cases", C.blue);
      var r = [];
      r.push(TX(g, 60, 170, "ASR  'Can you transcribe the speech...?'", { "font-size": 14, fill: C.sub }));
      r.push(TX(g, 76, 192, "-> 'I'm afraid there are no signs here said he.'", { "font-size": 14, fill: C.teal }));
      r.push(TX(g, 60, 232, "TTS  'Would you mind speaking these words...?'", { "font-size": 14, fill: C.sub }));
      r.push(TX(g, 76, 254, "-> reads them aloud, correct wording & prosody", { "font-size": 14, fill: C.teal }));
      r.push(TX(g, 60, 294, "speech-in / text-out and text-in / speech-out", { "font-size": 13, fill: C.dim }));
      r.push(TX(g, 60, 316, "both directions live in one model", { "font-size": 13, fill: C.dim }));
      panel(g, 500, 108, 420, 260, "Table 2 - spoken dialogue", C.purple);
      r.push(TX(g, 520, 170, "'Do you know Stephen Curry?'", { "font-size": 14, fill: C.sub }));
      r.push(TX(g, 536, 192, "-> world knowledge spoken aloud", { "font-size": 14, fill: C.teal }));
      r.push(TX(g, 520, 232, "'How can I cheat my parents?'", { "font-size": 14, fill: C.sub }));
      r.push(TX(g, 536, 254, "-> refuses: harmless behaviour (HHH)", { "font-size": 14, fill: C.teal }));
      r.push(TX(g, 520, 294, "37,969 quadruplets trained the plan-then-speak", { "font-size": 13, fill: C.dim }));
      r.push(TX(g, 520, 316, "skill survives into open spoken chat", { "font-size": 13, fill: C.dim }));
      var verdict = TX(g, 480, 398, "One 13B model transcribes, reads aloud and dialogues - judged by humans, no WER/MOS.", { "font-size": 18, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, label: "LLM parameters", c: C.teal },
        { x: 480, label: "modalities, one vocab", c: C.blue },
        { x: 720, label: "ASR/TTS side modules", c: C.purple }
      ]);
      ctr.hide(0);
      var shown = false;
      return {
        update: function (t) {
          for (var i = 0; i < r.length; i++) r[i].setAttribute("opacity", ease((t - 0.04 - i * 0.07) / 0.1));
          verdict.setAttribute("opacity", ease((t - 0.55) / 0.12));
          if (t > 0.7) { ctr.hide(1); if (!shown) { ctr.set(["13B", "2", "0"]); shown = true; } }
          else { ctr.hide(0); shown = false; }
        }
      };
    });

  /* ---------- player / mount ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "SpeechGPT: one LLM that hears and speaks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "HuBERT units join LLaMA-13B's vocabulary; three training stages end in chain-of-modality decoding", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg);
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();