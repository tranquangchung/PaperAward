/* assets/anim/qwen-audio-arxiv2023.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/zeroshot-cot-neurips2022.js (same scaffold).
 * Usage: <script src="assets/anim/qwen-audio-arxiv2023.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956", purple: "#a78bfa", pink: "#f472b6"
  };
  var MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }
  function chip(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: fill || "#12141a", stroke: col, "stroke-width": 1.4 }, g);
  }

  /* ================= scene 1 — the problem: every model a specialist ================= */
  step(
    "In 2023 most audio-language models were specialists: SpeechT5 and SpeechNet for speech, Whisper for recognition and translation, Pengi for captioning, CLAP for vocal sounds. Co-training everything runs into one-to-many interference - the same audio maps to very different label texts across datasets. Qwen-Audio asks for one model over 30+ tasks, 8 languages, across speech, sounds and music.",
    "narrow specialists · one-to-many interference · 30+ tasks · 8 languages",
    function (g) {
      TX(g, 60, 116, "THE STATUS QUO: ONE MODEL PER AUDIO TYPE", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var specs = [
        ["SpeechT5 / SpeechNet", "speech tasks only"],
        ["Whisper", "ASR + translation only"],
        ["Pengi", "audio captioning only"],
        ["CLAP", "vocal sound classification only"]
      ];
      var chips = [];
      for (var i = 0; i < specs.length; i++) {
        var cg = S("g", { opacity: 0 }, g);
        chip(cg, 60, 132 + i * 52, 400, 42, C.line);
        TX(cg, 78, 150 + i * 52, specs[i][0], { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
        TX(cg, 78, 168 + i * 52, specs[i][1], { "font-size": 12.5, fill: C.dim });
        TX(cg, 430, 160 + i * 52, "x", { "font-size": 18, fill: C.red, "font-weight": 800 });
        chips.push(cg);
      }
      TX(g, 60, 372, "Co-train them all and labels collide: one audio,", { "font-size": 13, fill: C.sub });
      TX(g, 60, 390, "many valid texts (task, language, granularity).", { "font-size": 13, fill: C.orange });
      var ask = S("g", { opacity: 0 }, g);
      chip(ask, 520, 132, 400, 258, C.teal);
      TX(ask, 540, 160, "THE ASK: ONE UNIVERSAL MODEL", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(ask, 540, 190, "audio types", { "font-size": 13, fill: C.dim });
      TX(ask, 660, 190, "speech · sounds · music · songs", { "font-size": 13, fill: C.ink });
      TX(ask, 540, 216, "tasks", { "font-size": 13, fill: C.dim });
      TX(ask, 660, 216, "30+  (Table 1)", { "font-size": 13, fill: C.ink });
      TX(ask, 540, 242, "languages", { "font-size": 13, fill: C.dim });
      TX(ask, 660, 242, "8  (+ unknown for music)", { "font-size": 13, fill: C.ink });
      TX(ask, 540, 268, "evaluation", { "font-size": 13, fill: C.dim });
      TX(ask, 660, 268, "12 datasets · 9 task families", { "font-size": 13, fill: C.ink });
      TX(ask, 540, 300, "and NO task-specific fine-tuning", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
      TX(ask, 540, 330, "at evaluation time - one checkpoint,", { "font-size": 12.5, fill: C.sub });
      TX(ask, 540, 348, "every task, every audio type.", { "font-size": 12.5, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 260, c: C.orange, label: "tasks in the co-training mix (Table 1)" },
        { x: 700, c: C.teal, label: "held-out eval datasets, 9 task families" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < chips.length; i++) {
            chips[i].setAttribute("opacity", clamp(e * 5 - i * 0.8, 0, 1));
          }
          ask.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
          ctr.set([e > 0.5 ? "30+" : "—", e > 0.8 ? "12" : "—"]);
        }
      };
    });

  /* ================= scene 2 — architecture: encoder + LLM ================= */
  step(
    "Architecture (Figure 3): any audio becomes a 16 kHz, 80-channel mel-spectrogram (25 ms window, 10 ms hop), pooled by stride 2 so each frame covers about 40 ms. The Whisper-large-v2 encoder (640M) reads it; Qwen-7B (7.7B) decodes text. Training maximizes P(x_t | x_<t, Encoder(a)) - every task becomes text generation.",
    "one encoder for speech, sound and music · Eq. 1 · Figure 3",
    function (g) {
      /* pipeline boxes */
      chip(g, 60, 170, 90, 70, C.line);
      TX(g, 74, 200, "wave", { "font-size": 13, fill: C.sub });
      TX(g, 74, 218, "16 kHz", { "font-size": 12, fill: C.dim });
      var mel = S("g", { opacity: 0 }, g);
      chip(mel, 190, 170, 130, 70, C.purple);
      TX(mel, 204, 198, "80-ch MEL", { "font-size": 13.5, fill: C.purple, "font-weight": 700 });
      TX(mel, 204, 216, "25 ms / 10 ms", { "font-size": 11.5, fill: C.dim });
      var enc = S("g", { opacity: 0 }, g);
      chip(enc, 360, 160, 190, 90, C.orange);
      TX(enc, 376, 190, "WHISPER-LARGE-V2", { "font-size": 14, fill: C.orange, "font-weight": 800 });
      TX(enc, 376, 210, "audio encoder · 640M", { "font-size": 12.5, fill: C.sub });
      TX(enc, 376, 230, "pool x2 -> 40 ms frames", { "font-size": 11.5, fill: C.dim });
      var llm = S("g", { opacity: 0 }, g);
      chip(llm, 590, 160, 180, 90, C.blue);
      TX(llm, 606, 190, "QWEN-7B", { "font-size": 14, fill: C.blue, "font-weight": 800 });
      TX(llm, 606, 210, "decoder LLM · 7.7B", { "font-size": 12.5, fill: C.sub });
      TX(llm, 606, 230, "hidden 4096 · 32 layers", { "font-size": 11.5, fill: C.dim });
      var out = S("g", { opacity: 0 }, g);
      chip(out, 810, 170, 100, 70, C.teal);
      TX(out, 828, 200, "TEXT", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      TX(out, 828, 218, "any task", { "font-size": 11.5, fill: C.dim });
      var a1 = arrow(g, 150, 205, 186, 205, C.sub);
      var a2 = arrow(g, 320, 205, 356, 205, C.sub);
      var a3 = arrow(g, 550, 205, 586, 205, C.sub);
      var a4 = arrow(g, 770, 205, 806, 205, C.sub);
      /* stage-1 freeze chips */
      var f1 = S("g", { opacity: 0 }, g);
      chip(f1, 380, 122, 150, 26, C.orange, "#241a08");
      TX(f1, 392, 140, "STAGE 1: TRAINS", { "font-size": 12, fill: C.orange, "font-weight": 700 });
      var f2 = S("g", { opacity: 0 }, g);
      chip(f2, 610, 122, 150, 26, C.blue, "#101c2c");
      TX(f2, 622, 140, "STAGE 1: FROZEN", { "font-size": 12, fill: C.blue, "font-weight": 700 });
      /* equation card */
      var eq = S("g", { opacity: 0 }, g);
      chip(eq, 60, 280, 560, 66, C.line);
      TX(eq, 78, 306, "P( x_t | x_<t , Encoder_phi(a) )", { "font-size": 17, fill: C.ink, "font-family": MONO, "font-weight": 700 });
      TX(eq, 78, 330, "Eq. 1 - theta = LLM params, phi = encoder params; audio is just more context.", { "font-size": 12.5, fill: C.sub });
      var why = S("g", { opacity: 0 }, g);
      chip(why, 640, 280, 270, 66, C.line);
      TX(why, 656, 306, "Why Whisper works for all audio:", { "font-size": 12.5, fill: C.sub });
      TX(why, 656, 326, "its features keep noise, prosody,", { "font-size": 12, fill: C.dim });
      TX(why, 656, 342, "even non-speech content (Sect. 3.1).", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.orange, label: "audio encoder parameters" },
        { x: 700, c: C.blue, label: "LLM parameters (Qwen-7B)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          mel.setAttribute("opacity", clamp(e * 4 - 0.4, 0, 1));
          enc.setAttribute("opacity", clamp(e * 4 - 0.9, 0, 1));
          llm.setAttribute("opacity", clamp(e * 4 - 1.4, 0, 1));
          out.setAttribute("opacity", clamp(e * 4 - 1.9, 0, 1));
          eq.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
          why.setAttribute("opacity", clamp(e * 2.4 - 1.6, 0, 1));
          f1.setAttribute("opacity", clamp(e * 2.6 - 1.7, 0, 1));
          f2.setAttribute("opacity", clamp(e * 2.6 - 1.9, 0, 1));
          ctr.set([e > 0.6 ? "640M" : "—", e > 0.85 ? "7.7B" : "—"]);
        }
      };
    });

  /* ================= scene 3 — the tag strip that routes 30+ tasks ================= */
  step(
    "Every target is prefixed by tag slots (Figure 3, right): a transcription tag, an audio-language tag (8 languages plus unknown for music), a task tag over 5 categories, a text-language tag, a timestamps flag, and the output instruction. Shared tags let similar tasks share knowledge; specified tags keep output formats distinct - the one-to-many problem is resolved by routing, not reformatting.",
    "six tag slots · same audio, tagged target · Figure 3",
    function (g) {
      TX(g, 60, 112, "ONE AUDIO -> ONE TAGGED TARGET (ChatML format, Sect. 3.2)", { "font-size": 13.5, fill: C.dim });
      var slots = [
        ["SOT", "transcription tag", C.teal, 62],
        ["ZH", "audio language", C.blue, 52],
        ["TRANS-CRIBE", "task tag", C.orange, 122],
        ["ZH", "text language", C.purple, 52],
        ["TIMESTAMPS", "timestamps flag", C.pink, 112],
        ["INSTR", "output instruction", C.red, 66]
      ];
      var boxes = [], x = 60;
      for (var i = 0; i < slots.length; i++) {
        var bg = S("g", { opacity: 0 }, g);
        chip(bg, x, 130, slots[i][3], 34, slots[i][2]);
        TX(bg, x + 8, 152, slots[i][0], { "font-size": 12.5, fill: slots[i][2], "font-family": MONO, "font-weight": 700 });
        TX(bg, x, i % 2 === 0 ? 186 : 204, String(i + 1) + ". " + slots[i][1], { "font-size": 11.5, fill: C.sub });
        boxes.push(bg);
        x += slots[i][3] + 10;
      }
      /* output tokens */
      var outs = [["0.00", 44], ["hello", 52], ["0.42", 44], ["world", 52], ["!", 16]];
      var ob = S("g", { opacity: 0 }, g);
      TX(ob, x + 4, 152, "->", { "font-size": 15, fill: C.dim });
      var ox = x + 34;
      for (var j = 0; j < outs.length; j++) {
        TX(ob, ox, 152, outs[j][0], { "font-size": 12.5, fill: C.ink, "font-family": MONO });
        ox += outs[j][1];
      }
      /* one-to-many card */
      var card = S("g", { opacity: 0 }, g);
      chip(card, 60, 216, 560, 170, C.line);
      TX(card, 78, 244, "WHY TAGS: ONE AUDIO, MANY VALID TEXTS", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      TX(card, 78, 272, "a caption dataset wants a full sentence for the same clip", { "font-size": 12.5, fill: C.sub });
      TX(card, 78, 294, "a keyword dataset wants a short list; QA wants an answer", { "font-size": 12.5, fill: C.sub });
      TX(card, 78, 316, "timestamps want word-level start/end tokens (SRWT)", { "font-size": 12.5, fill: C.sub });
      TX(card, 78, 344, "-> tags tell the decoder WHICH mapping this sample wants,", { "font-size": 12.5, fill: C.orange });
      TX(card, 78, 364, "so co-training never has to average conflicting targets.", { "font-size": 12.5, fill: C.orange });
      /* task categories card */
      var tcard = S("g", { opacity: 0 }, g);
      chip(tcard, 640, 216, 270, 170, C.line);
      TX(tcard, 656, 244, "5 TASK CATEGORIES", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
      TX(tcard, 656, 270, "speech: ASR, translation, AST", { "font-size": 12, fill: C.sub });
      TX(tcard, 656, 290, "audio-language: LID, AAC, SEC", { "font-size": 12, fill: C.sub });
      TX(tcard, 656, 310, "speech+audio: MGR, SRWT", { "font-size": 12, fill: C.sub });
      TX(tcard, 656, 330, "audio QA · classification (MC)", { "font-size": 12, fill: C.sub });
      TX(tcard, 656, 356, "8 audio languages; unknown", { "font-size": 11.5, fill: C.dim });
      TX(tcard, 656, 372, "covers music & songs.", { "font-size": 11.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "tag slots before every target" },
        { x: 700, c: C.orange, label: "tasks routed by tags alone" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < boxes.length; i++) {
            boxes[i].setAttribute("opacity", clamp(e * 6 - i * 0.7, 0, 1));
          }
          ob.setAttribute("opacity", clamp(e * 2.5 - 1.6, 0, 1));
          card.setAttribute("opacity", clamp(e * 2.2 - 1.1, 0, 1));
          tcard.setAttribute("opacity", clamp(e * 2.2 - 1.4, 0, 1));
          ctr.set([e > 0.7 ? "6" : "—", e > 0.9 ? "30+" : "—"]);
        }
      };
    });

  /* ================= scene 4 — two-stage training: freeze and swap ================= */
  step(
    "Two stages, one side frozen each time (Table 6). Stage 1 freezes Qwen-7B and trains the 640M encoder for 500k steps (batch 120, AdamW, peak LR 5e-5) over the whole multi-task mix - this yields Qwen-Audio. Stage 2 freezes the encoder and trains the LLM on 20k ChatML instruction samples for 8k steps - this yields Qwen-Audio-Chat.",
    "freeze-swap training · Table 6 · Qwen-Audio -> Qwen-Audio-Chat",
    function (g) {
      /* stage 1 panel */
      var p1 = S("g", { opacity: 0 }, g);
      chip(p1, 60, 120, 400, 210, C.line);
      TX(p1, 78, 148, "STAGE 1 · MULTI-TASK PRE-TRAINING", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
      chip(p1, 78, 164, 170, 52, C.orange, "#241a08");
      TX(p1, 92, 186, "ENCODER 640M", { "font-size": 12, fill: C.orange, "font-weight": 700 });
      TX(p1, 92, 204, "TRAINS", { "font-size": 12, fill: C.teal, "font-weight": 800 });
      chip(p1, 262, 164, 178, 52, C.gray);
      TX(p1, 276, 186, "QWEN-7B 7.7B", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      TX(p1, 276, 204, "FROZEN", { "font-size": 12, fill: C.dim, "font-weight": 800 });
      TX(p1, 78, 244, "500k steps · batch 120", { "font-size": 12.5, fill: C.sub });
      TX(p1, 78, 264, "AdamW · peak LR 5e-5 -> 1e-5", { "font-size": 12.5, fill: C.sub });
      TX(p1, 78, 284, "cosine · bf16 · clip 1.0", { "font-size": 12.5, fill: C.dim });
      TX(p1, 78, 312, "output: Qwen-Audio", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      /* stage 2 panel */
      var p2 = S("g", { opacity: 0 }, g);
      chip(p2, 500, 120, 400, 210, C.line);
      TX(p2, 518, 148, "STAGE 2 · SUPERVISED FINE-TUNING", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      chip(p2, 518, 164, 170, 52, C.gray);
      TX(p2, 532, 186, "ENCODER 640M", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      TX(p2, 532, 204, "FROZEN", { "font-size": 12, fill: C.dim, "font-weight": 800 });
      chip(p2, 702, 164, 178, 52, C.teal, "#0c2420");
      TX(p2, 716, 186, "QWEN-7B 7.7B", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      TX(p2, 716, 204, "TRAINS", { "font-size": 12, fill: C.teal, "font-weight": 800 });
      TX(p2, 518, 244, "8k steps · batch 128 · accum 8", { "font-size": 12.5, fill: C.sub });
      TX(p2, 518, 264, "LR 1e-5 · 20k instruction samples", { "font-size": 12.5, fill: C.sub });
      TX(p2, 518, 284, "model-parallel 2 · ChatML", { "font-size": 12.5, fill: C.dim });
      TX(p2, 518, 312, "output: Qwen-Audio-Chat", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      /* swap arrow */
      var sw = S("g", { opacity: 0 }, g);
      var asw = arrow(sw, 464, 225, 496, 225, C.orange);
      TX(sw, 448, 108, "swap", { "font-size": 12, fill: C.orange, "font-weight": 700 });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 60, 372, "Stage 1 teaches the encoder to represent all audio; stage 2 teaches the LLM to obey instructions.", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 260, c: C.orange, label: "stage-1 multi-task steps" },
        { x: 700, c: C.teal, label: "stage-2 instruction samples" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          p1.setAttribute("opacity", clamp(e * 3, 0, 1));
          sw.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          p2.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          note.setAttribute("opacity", clamp(e * 2.4 - 1.6, 0, 1));
          ctr.set([e > 0.6 ? "500k" : "—", e > 0.85 ? "20k" : "—"]);
        }
      };
    });

  /* ================= scene 5 — SRWT ablation: grounding lifts everything ================= */
  step(
    "Ablation (Tables 4-5): remove the word-level timestamp task (SRWT) and accuracy slips everywhere it is measured - Aishell1 test WER rises 1.29 -> 1.71, ClothoAQA falls 0.5795 -> 0.5648, MusicAVQA falls 0.7211 -> 0.7027. Forcing the model to say WHEN each word happens grounds audio in time, and that grounding helps even non-speech QA.",
    "Tables 4-5 · SRWT = word-level timestamps · small but consistent gains",
    function (g) {
      var lg = S("g", { opacity: 0 }, g);
      S("rect", { x: 320, y: 106, width: 14, height: 14, rx: 3, fill: C.gray }, lg);
      TX(lg, 340, 118, "w/o SRWT", { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 440, y: 106, width: 14, height: 14, rx: 3, fill: C.teal }, lg);
      TX(lg, 460, 118, "w/ SRWT", { "font-size": 12.5, fill: C.sub });
      TX(lg, 60, 118, "SAME MODEL, ONE TASK REMOVED", { "font-size": 13, fill: C.dim });
      var rows = [
        ["Aishell1 test WER (lower better)", 1.71 / 2, 1.29 / 2, "1.71", "1.29", 300, 290],
        ["ClothoAQA acc (higher better)", 0.5648, 0.5795, "0.5648", "0.5795", 430, 430],
        ["MusicAVQA acc (higher better)", 0.7027, 0.7211, "0.7027", "0.7211", 430, 430]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 145 + i * 78;
        TX(g, 60, y + 12, rows[i][0], { "font-size": 12.5, fill: C.sub, "font-weight": 700 });
        var b1 = S("rect", { x: 290, y: y, width: 0, height: 16, rx: 3, fill: C.gray }, g);
        var v1 = TX(g, 290 + 8, y + 13, rows[i][3], { "font-size": 11.5, fill: C.dim, "font-family": MONO });
        var b2 = S("rect", { x: 290, y: y + 22, width: 0, height: 16, rx: 3, fill: C.teal }, g);
        var v2 = TX(g, 290 + 8, y + 35, rows[i][4], { "font-size": 11.5, fill: C.teal, "font-family": MONO, "font-weight": 700 });
        bars.push({ b1: b1, b2: b2, v1: v1, v2: v2, w1: rows[i][1] * 300, w2: rows[i][2] * 300, row: rows[i] });
      }
      var note = S("g", { opacity: 0 }, g);
      chip(note, 660, 130, 250, 190, C.line);
      TX(note, 676, 158, "WHY GROUNDING HELPS", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(note, 676, 184, "SRWT = word-level start/end", { "font-size": 12, fill: C.sub });
      TX(note, 676, 202, "time tokens interleaved with text", { "font-size": 12, fill: C.sub });
      TX(note, 676, 220, "(10k h EN + 11k h Mandarin)", { "font-size": 12, fill: C.dim });
      TX(note, 676, 246, "-> the encoder must track WHEN", { "font-size": 12, fill: C.orange });
      TX(note, 676, 264, "events happen, not just WHAT", { "font-size": 12, fill: C.orange });
      TX(note, 676, 282, "sounds contain - so sound &", { "font-size": 12, fill: C.orange });
      TX(note, 676, 300, "music QA improve too.", { "font-size": 12, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 260, c: C.red, label: "WER points on Aishell1 test (1.71 -> 1.29)" },
        { x: 700, c: C.teal, label: "ClothoAQA accuracy gain" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          lg.setAttribute("opacity", clamp(e * 4, 0, 1));
          note.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
          for (var i = 0; i < bars.length; i++) {
            var bi = bars[i], f = clamp(e * 2.4 - i * 0.35, 0, 1);
            bi.b1.setAttribute("width", bi.w1 * f);
            bi.b2.setAttribute("width", bi.w2 * f);
            bi.v1.setAttribute("x", 290 + bi.w1 * f + 8);
            bi.v2.setAttribute("x", 290 + bi.w2 * f + 8);
          }
          ctr.set([e > 0.7 ? "-0.42" : "—", e > 0.9 ? "+0.015" : "—"]);
        }
      };
    });

  /* ================= scene 6 — headline results ================= */
  step(
    "Headline (Table 3): one checkpoint, no task-specific fine-tuning - VocalSound 0.929 vs 0.604, CochlScene 0.795 vs 0.669, NS.Instrument 0.788 vs 0.501, ClothoAQA 0.749 vs 0.645 against the best baseline. Plus SOTA Aishell1 WER 1.2 / 1.3 and best CoVoST2 BLEU in all seven translation directions.",
    "Table 3 · 12 datasets · 9 task families · zero task-specific fine-tuning",
    function (g) {
      TX(g, 60, 112, "ACC, HIGHER IS BETTER · GRAY = BEST BASELINE · TEAL = QWEN-AUDIO", { "font-size": 12.5, fill: C.dim });
      var rows = [
        ["VocalSound (VSC)", 0.6035, 0.9289, "0.604", "0.929"],
        ["CochlScene (ASC)", 0.669, 0.795, "0.669", "0.795"],
        ["NS.Instrument (MNA)", 0.5007, 0.7882, "0.501", "0.788"],
        ["ClothoAQA binary (AQA)", 0.645, 0.749, "0.645", "0.749"]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 135 + i * 58;
        TX(g, 60, y + 20, rows[i][0], { "font-size": 12.5, fill: C.sub, "font-weight": 700 });
        var b1 = S("rect", { x: 300, y: y, width: 0, height: 14, rx: 3, fill: C.gray }, g);
        var v1 = TX(g, 300 + 8, y + 12, rows[i][3], { "font-size": 11.5, fill: C.dim, "font-family": MONO });
        var b2 = S("rect", { x: 300, y: y + 18, width: 0, height: 14, rx: 3, fill: C.teal }, g);
        var v2 = TX(g, 300 + 8, y + 30, rows[i][4], { "font-size": 11.5, fill: C.teal, "font-family": MONO, "font-weight": 700 });
        bars.push({ b1: b1, b2: b2, v1: v1, v2: v2, w1: rows[i][1] * 430, w2: rows[i][2] * 430 });
      }
      var also = S("g", { opacity: 0 }, g);
      TX(also, 60, 382, "Also SOTA: Aishell1 WER 1.2 / 1.3 (dev / test) · CoVoST2 BLEU best in all 7 directions · LibriSpeech 2.0 / 4.2", { "font-size": 12.5, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "VocalSound ACC (best baseline: 0.604)" },
        { x: 700, c: C.orange, label: "datasets · one checkpoint · zero fine-tuning" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++) {
            var bi = bars[i], f = clamp(e * 2.4 - i * 0.3, 0, 1);
            bi.b1.setAttribute("width", bi.w1 * f);
            bi.b2.setAttribute("width", bi.w2 * f);
            bi.v1.setAttribute("x", 300 + bi.w1 * f + 8);
            bi.v2.setAttribute("x", 300 + bi.w2 * f + 8);
          }
          also.setAttribute("opacity", clamp(e * 2.4 - 1.6, 0, 1));
          ctr.set([e > 0.75 ? "0.929" : "—", e > 0.95 ? "12" : "—"]);
        }
      };
    });

  /* ================= engine (shared scaffold, see zeroshot-cot-neurips2022.js) ================= */
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    var qs = new URLSearchParams(window.location.search);
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    (el || document.body).appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "QWEN-AUDIO", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chu et al., arXiv 2023 — one Whisper encoder + tagged Qwen-7B for 30+ audio tasks · no task-specific fine-tuning", { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, st: st, api: st.build(g) };
    });
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:8px 18px;border-radius:10px;border:1px solid #232c37;background:#161c24;color:#eef3f8;font-size:15px;cursor:pointer}" +
      ".pwa-nav{background:#3b82f6!important;border-color:#3b82f6!important;color:#fff!important;font-weight:700}" +
      ".pwa-play{background:#2dd4bf!important;border-color:#2dd4bf!important;color:#04231c!important;font-weight:700}" +
      ".pwa-cap{flex:1 1 320px;font-size:14.5px;line-height:1.45;color:#c6d2dd;min-width:220px}" +
      ".pwa-ind{font-size:13px;color:#66737f;white-space:nowrap}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    root.appendChild(ctl);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      if (cls) b.setAttribute("class", cls);
      if (title) b.setAttribute("title", title);
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("‹ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ›", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.setAttribute("class", "pwa-cap");
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.setAttribute("class", "pwa-ind");
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(qs.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      root.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();