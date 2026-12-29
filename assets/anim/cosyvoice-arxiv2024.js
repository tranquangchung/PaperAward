/* CosyVoice — A Scalable Multilingual Zero-shot TTS based on Supervised Semantic Tokens (arXiv 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/cosyvoice-arxiv2024.js"></script>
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

  /* ---------- palette (shared with the other PaperAward animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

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

  /* ============ scene 1 — two networks, one pipeline ============ */
  step("CosyVoice splits the job: an autoregressive LLM predicts discrete semantic tokens, then a flow-matching model renders them into audio.",
    "An LLM predicts semantic tokens; an OT-CFM flow renders them into a waveform",
    function (g) {
      TX(g, 40, 130, "Two neural networks — each does one job", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var boxes = [
        { x: 40, w: 180, t: "Text input", s1: "BPE characters", s2: "(+ language id)", c: C.blue },
        { x: 280, w: 220, t: "Semantic-token LLM", s1: "Transformer decoder", s2: "predicts S3 tokens →", c: C.orange },
        { x: 560, w: 220, t: "OT-CFM flow", s1: "DiT + U-Net skips", s2: "noise → mel", c: C.teal },
        { x: 820, w: 100, t: "HiFiGAN", s1: "mel → wave", s2: "24 kHz", c: C.ink }
      ];
      var bg = [], i;
      for (i = 0; i < boxes.length; i++) {
        var o = boxes[i], gg = S("g", { opacity: 0 }, g);
        S("rect", { x: o.x, y: 158, width: o.w, height: 96, rx: 10, fill: "#121820", stroke: o.c, "stroke-width": 1.5 }, gg);
        TX(gg, o.x + o.w / 2, 192, o.t, { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: o.c });
        TX(gg, o.x + o.w / 2, 218, o.s1, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        TX(gg, o.x + o.w / 2, 238, o.s2, { "font-size": 13, "text-anchor": "middle", fill: C.dim });
        bg.push(gg);
      }
      var ar = S("g", { opacity: 0 }, g);
      var pairs = [[222, 278], [502, 558], [782, 818]];
      for (i = 0; i < pairs.length; i++) {
        S("line", { x1: pairs[i][0], y1: 206, x2: pairs[i][1] - 8, y2: 206, stroke: C.line, "stroke-width": 2 }, ar);
        S("polygon", { points: (pairs[i][1] - 8) + ",200 " + pairs[i][1] + ",206 " + (pairs[i][1] - 8) + ",212", fill: C.sub }, ar);
      }
      TX(g, 40, 300, "Conditions shared by both models", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var chips = [
        { x: 40, t: "prompt audio ≈ 3 s", s: "→ prompt tokens + prompt mel" },
        { x: 340, t: "speaker x-vector v", s: "→ timbre of the prompt voice" },
        { x: 640, t: "masked prompt mel", s: "→ flow model, prevents copying" }
      ];
      var cg = [], j;
      for (j = 0; j < chips.length; j++) {
        var ch = chips[j], gg2 = S("g", { opacity: 0 }, g);
        S("rect", { x: ch.x, y: 316, width: 280, height: 56, rx: 10, fill: "#121820", stroke: C.line, "stroke-width": 1.5 }, gg2);
        TX(gg2, ch.x + 16, 340, ch.t, { "font-size": 14, "font-weight": 700, fill: C.teal });
        TX(gg2, ch.x + 16, 360, ch.s, { "font-size": 12, fill: C.sub });
        cg.push(gg2);
      }
      var note = TX(g, 40, 412, "No fine-tuning to clone: the prompt's tokens, x-vector and mel are prepended as in-context examples.", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 4; i++) bg[i].setAttribute("opacity", clamp(e * 3 - i * 0.35, 0, 1));
          ar.setAttribute("opacity", clamp(e * 2.4 - 0.7, 0, 1));
          for (i = 0; i < 3; i++) cg[i].setAttribute("opacity", clamp(e * 2.4 - 0.9 - i * 0.3, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
        }
      };
    });

  /* ============ scene 2 — S3: tokenize speech with a fine-tuned ASR encoder ============ */
  step("S3 fine-tunes an ASR encoder and cuts a vector quantizer into its middle. The codes must still decode the spoken words — so they carry meaning, not timbre.",
    "Train on ASR, keep only encoder + VQ — tokens carry meaning, not timbre",
    function (g) {
      TX(g, 40, 130, "S3 = ASR encoder, split in half, with one VQ layer in between", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var row = [
        { x: 40, w: 140, t: "mel frames", s: "from audio", c: C.line, tc: C.sub },
        { x: 232, w: 158, t: "Encoder 1", s: "Conformer /", s2: "SenseVoice-Large", c: C.blue, tc: C.blue },
        { x: 442, w: 150, t: "VQ  4096", s: "single codebook", s2: "updated by EMA", c: C.teal, tc: C.teal },
        { x: 644, w: 138, t: "Encoder 2", s: "re-embeds codes", c: C.line, tc: C.sub },
        { x: 834, w: 86, t: "ASR dec", s: "text", c: C.line, tc: C.sub }
      ];
      var rg = [], i;
      for (i = 0; i < row.length; i++) {
        var o = row[i], gg = S("g", { opacity: 0 }, g);
        S("rect", { x: o.x, y: 158, width: o.w, height: 86, rx: 10, fill: "#121820", stroke: o.c, "stroke-width": 1.5 }, gg);
        TX(gg, o.x + o.w / 2, 190, o.t, { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: o.tc });
        TX(gg, o.x + o.w / 2, 212, o.s, { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        if (o.s2) TX(gg, o.x + o.w / 2, 230, o.s2, { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        rg.push(gg);
      }
      var ar = S("g", { opacity: 0 }, g);
      var pairs = [[182, 230], [392, 440], [594, 642], [784, 832]];
      for (i = 0; i < pairs.length; i++) {
        S("line", { x1: pairs[i][0], y1: 200, x2: pairs[i][1] - 8, y2: 200, stroke: C.line, "stroke-width": 2 }, ar);
        S("polygon", { points: (pairs[i][1] - 8) + ",194 " + pairs[i][1] + ",200 " + (pairs[i][1] - 8) + ",206", fill: C.sub }, ar);
      }
      var keep = S("g", { opacity: 0 }, g);
      S("line", { x1: 232, y1: 262, x2: 592, y2: 262, stroke: C.teal, "stroke-width": 2 }, keep);
      TX(g, 412, 288, "kept: Enc1 + VQ tokenize speech", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var drop = S("g", { opacity: 0 }, g);
      TX(drop, 782, 275, "✗", { "font-size": 20, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(drop, 782, 288, "discarded after training", { "font-size": 13, "text-anchor": "middle", fill: C.red });
      var notes = [
        "Trained end-to-end with the ASR loss (Eq 5): the decoder must still predict the spoken text.",
        "Speech gets richer tokens: WER on LibriTTS drops 7.41 → 5.05 switching from phone tokens.",
        "Result: discrete codes that carry linguistic content, stripped of timbre and channel detail."
      ];
      var ng = [];
      for (i = 0; i < notes.length; i++) {
        var n = TX(g, 40, 330 + i * 30, notes[i], { "font-size": 15, fill: i === 2 ? C.ink : C.sub, "font-weight": i === 2 ? 700 : 400 });
        n.setAttribute("opacity", 0);
        ng.push(n);
      }
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 5; i++) rg[i].setAttribute("opacity", clamp(e * 3 - i * 0.3, 0, 1));
          ar.setAttribute("opacity", clamp(e * 2.6 - 0.8, 0, 1));
          keep.setAttribute("opacity", clamp(e * 2.2 - 1.1, 0, 1));
          drop.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
          for (i = 0; i < 3; i++) ng[i].setAttribute("opacity", clamp(e * 2.2 - 1.2 - i * 0.25, 0, 1));
        }
      };
    });

  /* ============ scene 3 — the LLM sequence and autoregressive token prediction ============ */
  step("The LLM sees speaker, text and the prompt's speech tokens, then predicts the target tokens one by one — voice cloning as in-context learning.",
    "Eq 6–7: one sequence carries text, speaker embedding and speech tokens",
    function (g) {
      TX(g, 40, 132, "One flat sequence — every part is a token", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var toks = [
        { t: "SOS", k: "sp" }, { t: "v", k: "v" },
        { t: "th", k: "tx" }, { t: "ank", k: "tx" }, { t: "you", k: "tx" },
        { t: "EOS-t", k: "sp" }, { t: "↵", k: "tos" },
        { t: "1024", k: "s" }, { t: "77", k: "s" }, { t: "3110", k: "s" },
        { t: "926", k: "s" }, { t: "48", k: "s" }, { t: "2048", k: "s" },
        { t: "EOS", k: "sp" }
      ];
      var fills = { sp: "#1c242e", v: C.orange, tx: C.blue, tos: "#2a2417", s: C.teal };
      var strips = S("g", { opacity: 0 }, g);
      var i, sG = [];
      for (i = 0; i < toks.length; i++) {
        var x = 40 + i * 60, k = toks[i].k;
        var r = S("rect", { x: x, y: 196, width: 54, height: 44, rx: 8, fill: fills[k],
          stroke: k === "sp" ? C.line : "none", "stroke-width": 1 }, strips);
        var lb = TX(strips, x + 27, 223, toks[i].t, { "font-size": 14, "font-weight": 700, "text-anchor": "middle",
          fill: (k === "sp") ? C.dim : "#0e1217" });
        sG.push({ r: r, lb: lb, k: k });
      }
      /* group labels */
      var lab = S("g", { opacity: 0 }, g);
      TX(lab, 127, 172, "speaker x-vector", { "font-size": 13, "text-anchor": "middle", fill: C.orange });
      TX(lab, 277, 172, "BPE text", { "font-size": 13, "text-anchor": "middle", fill: C.blue });
      TX(lab, 397, 172, "EOS + turn-of-speech", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(lab, 700, 172, "S3 semantic tokens — predicted one by one (Eq 8)", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
      for (i = 0; i < 4; i++) {
        S("line", { x1: 127 + i * 190, y1: 178, x2: 127 + i * 190, y2: 190, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 3" }, lab);
      }
      var note = TX(g, 40, 286, "Same format as VALL-E's in-context learning, but the tokens come from a supervised ASR model — far more informative.", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      var note2 = TX(g, 40, 314, "The first sampled token (the prompt's own) is dropped at inference for stability.", { "font-size": 15, fill: C.sub });
      note2.setAttribute("opacity", 0);
      var note3 = TX(g, 40, 342, "Cross-lingual cloning: delete the text + speech tokens of the prompt, keep v and add a language id.", { "font-size": 15, fill: C.sub });
      note3.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t), i;
          strips.setAttribute("opacity", clamp(e * 3, 0, 1));
          lab.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          for (i = 0; i < sG.length; i++) {
            var o = sG[i];
            if (o.k === "s") {
              var p = clamp(t * 2.2 - 0.35 - i * 0.09, 0, 1);
              o.r.setAttribute("opacity", 0.25 + 0.75 * p);
              o.lb.setAttribute("opacity", p);
            }
          }
          note.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          note2.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          note3.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
        }
      };
    });

  /* ============ scene 4 — OT-CFM: noise to mel along a straight path ============ */
  step("The flow model walks from Gaussian noise to the mel spectrogram on a nearly straight optimal-transport path, guided by the tokens, the speaker vector and the masked prompt mel.",
    "φₜ = (1−(1−σ)t)·x₀ + t·x₁ — straight paths, so few solver steps suffice",
    function (g) {
      TX(g, 40, 130, "Conditional flow matching with optimal transport (σ = 1)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var chips = [
        { x: 40, t: "S3 semantic tokens" },
        { x: 340, t: "speaker x-vector v" },
        { x: 640, t: "masked prompt mel" }
      ];
      var cg = S("g", { opacity: 0 }, g), i;
      for (i = 0; i < chips.length; i++) {
        S("rect", { x: chips[i].x, y: 148, width: 280, height: 40, rx: 9, fill: "#121820", stroke: C.teal, "stroke-width": 1.2 }, cg);
        TX(cg, chips[i].x + 140, 173, chips[i].t, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      }
      var ax = 160, bx = 826, cy = 300;
      var track = S("g", { opacity: 0 }, g);
      S("line", { x1: ax, y1: cy, x2: bx, y2: cy, stroke: C.line, "stroke-width": 3 }, track);
      S("polygon", { points: bx + ",294 " + (bx + 12) + ",300 " + bx + ",306", fill: C.sub }, track);
      TX(track, ax, 350, "t = 0:  Gaussian noise x₀", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(track, 920, 350, "t = 1:  mel spectrogram x₁", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
      var dot = S("circle", { cx: ax, cy: cy, r: 11, fill: C.orange, opacity: 0 }, g);
      var prog = S("line", { x1: ax, y1: cy, x2: ax, y2: cy, stroke: C.orange, "stroke-width": 3 }, g);
      var tgt = S("g", { opacity: 0 }, g);
      TX(tgt, 510, 262, "learned velocity field ω = x₁ − (1−σ)·x₀  (Eq 11)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var n1 = TX(g, 40, 404, "Training: regress the network's velocity onto the straight target, with a cosine time schedule (Eq 13).", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, 40, 432, "Classifier-free guidance β = 0.7 with 20% condition dropout (Eq 14) sharpens the prompt match.", { "font-size": 15, fill: C.sub });
      n1.setAttribute("opacity", 0); n2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t);
          cg.setAttribute("opacity", clamp(e * 3, 0, 1));
          track.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          tgt.setAttribute("opacity", clamp(e * 2.4 - 1, 0, 1));
          n1.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
          n2.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
          var p = clamp((t - 0.15) / 0.7, 0, 1);
          var x = lerp(ax, bx, ease(p));
          dot.setAttribute("cx", x);
          prog.setAttribute("x2", x);
          dot.setAttribute("opacity", p > 0 && p < 1 ? 1 : (p >= 1 ? 1 : 0.3));
        }
      };
    });

  /* ============ scene 5 — three modes from one sequence format ============ */
  step("Zero-shot cloning, cross-lingual synthesis and instruction control all fall out of the same sequence: delete or add fields, and the mode changes.",
    "One model, three modes — swapping sequence fields swaps the mode",
    function (g) {
      TX(g, 40, 130, "Three modes, one model — the sequence layout is the interface", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var cards = [
        { x: 40, c: C.teal, t: "Zero-shot clone", lines: [
          "Keep the prompt's own", "text + speech tokens in the", "sequence. The LLM simply", "continues in the same", "voice and language.",
          "", "WER 2.89% · SS 74.30 (Table 8)" ] },
        { x: 340, c: C.blue, t: "Cross-lingual", lines: [
          "Delete the prompt's text +", "speech tokens — they are in", "the wrong language. Keep the", "x-vector and prompt mel for", "the flow model,", "", "Insert <lang id> before text." ] },
        { x: 640, c: C.orange, t: "Instruct", lines: [
          "Fine-tune WITHOUT the x-vector.", "Put a free-form command in", "the text slot — “read this", "sadly”, “speak in a hurry” —", "and the style follows.", "", "Sad emotion acc: 0.45 → 0.98" ] }
      ];
      var cg = [], i, j;
      for (i = 0; i < cards.length; i++) {
        var o = cards[i], gg = S("g", { opacity: 0 }, g);
        S("rect", { x: o.x, y: 156, width: 280, height: 224, rx: 12, fill: "#121820", stroke: o.c, "stroke-width": 1.5 }, gg);
        TX(gg, o.x + 140, 188, o.t, { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: o.c });
        for (j = 0; j < o.lines.length; j++) {
          var last = (j === o.lines.length - 1);
          TX(gg, o.x + 20, 222 + j * 22, o.lines[j], {
            "font-size": last ? 13 : 13.5, fill: last ? o.c : C.sub, "font-weight": last ? 700 : 400
          });
        }
        cg.push(gg);
      }
      var note = TX(g, 40, 424, "Instruct data (556 h, four emotion + speed tags) is mixed into the small-data recipe; the prompt becomes optional.", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) cg[i].setAttribute("opacity", clamp(e * 2.6 - i * 0.4, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("On LibriTTS test-clean zero-shot English, CosyVoice reaches human-parity intelligibility — and re-ranking five candidates pushes WER below the original recordings'.",
    "Table 8: 2.89% WER, SS 74.30 — similarity above the original recordings",
    function (g) {
      TX(g, 40, 130, "LibriTTS test-clean · zero-shot English · scored with Whisper-Large-V3", { "font-size": 15, fill: C.sub });
      var rows = [
        { n: "ChatTTS", w: 8.32, c: C.red, s: "8.32 %" },
        { n: "CosyVoice", w: 2.89, c: C.blue, s: "2.89 %" },
        { n: "+ 5× re-ranking", w: 1.51, c: C.teal, s: "1.51 %" }
      ];
      var rg = [], i;
      for (i = 0; i < rows.length; i++) {
        var o = rows[i], gg = S("g", { opacity: 0 }, g);
        TX(gg, 40, 178 + i * 46, o.n, { "font-size": 15, "font-weight": 700, fill: C.ink });
        var bar = S("rect", { x: 280, y: 162 + i * 46, width: 0, height: 26, rx: 6, fill: o.c }, gg);
        TX(gg, 920, 182 + i * 46, o.s, { "font-size": 16, "font-weight": 800, fill: o.c, "text-anchor": "end" });
        rg.push({ g: gg, bar: bar, w: o.w });
      }
      var note = TX(g, 40, 330, "Original recordings: WER 2.66%, similarity 69.67% — CosyVoice is at parity on words and beats them on voice.", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "WER % (Whisper-Large-V3) — 1.51 % with re-ranking" },
        { x: 660, c: C.blue, label: "similarity SS % vs 69.67 for real speech" }
      ]);
      var scale = 500 / 8.32;
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var o = rg[i];
            o.g.setAttribute("opacity", clamp(e * 3 - i * 0.4, 0, 1));
            o.bar.setAttribute("width", clamp(e * 1.6 - 0.2 - i * 0.15, 0, 1) * o.w * scale);
          }
          note.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          var c = ease((t - 0.5) / 0.4);
          cnt.set([c > 0.5 ? "2.89 %" : "", c > 0.5 ? "74.30" : ""]);
        }
      };
    });

  /* ---------- mount + player ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CosyVoice: an LLM that speaks speech tokens", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Supervised semantic tokens + flow matching — zero-shot cloning in five languages", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (s) {
      var sg = S("g", null, svg);
      var api = s.build(sg);
      sg.style.display = "none";
      return { sg: sg, api: api, s: s };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;border-top:1px solid #232c37;flex-wrap:wrap";
    root.appendChild(ctl);
    function btn(txt, cls) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.className = cls;
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav"), bPlay = btn("Pause", "pwa-play"), bNext = btn("Next ▶", "pwa-nav");
    bPrev.style.cssText = "min-height:44px";
    bNext.style.cssText = "min-height:44px";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:200px";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:#66737f;white-space:nowrap";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var st = parseInt(qs.get("step"), 10);
    if (st >= 1 && st <= scenes.length) { idx = st - 1; t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].sg.style.display = i === idx ? "" : "none";
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.s.footer;
      capTx.textContent = sc.s.caption;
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
    bPrev.addEventListener("click", function () { playing = false; idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { playing = false; idx = (idx + 1) % scenes.length; t = 1; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();