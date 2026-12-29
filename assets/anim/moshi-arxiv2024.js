/* assets/anim/moshi-arxiv2024.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/dpr-emnlp2020.js (dpr/word2vec/glove lineage).
 * Usage: <script src="assets/anim/moshi-arxiv2024.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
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
  function chip(g, x, y, w, txt, col, dashed) {
    var r = S("rect", { x: x, y: y, width: w, height: 34, rx: 8, fill: "#121a24", stroke: col, "stroke-width": 2 }, g);
    if (dashed) r.setAttribute("stroke-dasharray", "5 4");
    var t = TX(g, x + w / 2, y + 22, txt, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return { r: r, t: t };
  }
  /* horizontal bar row: label left, bar scaled to max, value at end */
  function barRow(g, x, y, w, label, val, max, col, valStr) {
    var lab = TX(g, x, y + 16, label, { "font-size": 15, fill: C.ink });
    var tr = S("rect", { x: x, y: y + 24, width: w, height: 18, rx: 5, fill: "#121a24", stroke: C.line }, g);
    var bar = S("rect", { x: x, y: y + 24, width: 0, height: 18, rx: 5, fill: col }, g);
    var vt = TX(g, x + w + 12, y + 39, valStr, { "font-size": 16, "font-weight": 800, fill: col });
    return {
      lab: lab, tr: tr, bar: bar, vt: vt,
      set: function (e) { bar.setAttribute("width", Math.max(0, (val / max) * w * e)); },
      els: [lab, tr, bar, vt]
    };
  }

  /* ================= scene 1 — the latency budget ================= */
  step(
    "Speech assistants are cascade pipelines: VAD, then ASR, then a text LLM, then TTS — each stage adds latency and the conversation is half-duplex. Moshi is one full-duplex speech-text model: 160 ms theoretical latency, below the 230 ms average turn gap in natural human conversation.",
    "cascade VAD→ASR→LM→TTS: seconds; Moshi: 160 ms theoretical latency vs 230 ms human turn-taking",
    function (g) {
      TX(g, 60, 112, "OLD — CASCADE PIPELINE", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var stages = ["VAD", "ASR", "text LLM", "TTS"], i;
      var chips = [];
      for (i = 0; i < stages.length; i++)
        chips.push(chip(g, 60 + i * 190, 126, 130, stages[i], C.red));
      for (i = 0; i < 3; i++)
        arrow(g, 60 + i * 190 + 136, 143, 60 + (i + 1) * 190 - 6, 143, C.gray);
      var n1 = TX(g, 60, 190, "each stage: hundreds of ms → multi-second reply, half-duplex by construction", { "font-size": 15, fill: C.sub });

      TX(g, 60, 236, "MOSHI — ONE FULL-DUPLEX STREAM", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var m1 = chip(g, 60, 250, 700, "mic audio → Mimi → Moshi 7B → audio out — both sides speak at once", C.teal);
      var n2 = TX(g, 60, 316, "user and model streams modelled jointly; the model listens while it speaks", { "font-size": 15, fill: C.sub });
      var n3 = TX(g, 60, 344, "160 ms theoretical latency — below the 230 ms average human turn gap", { "font-size": 15, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "Moshi theoretical latency" },
        { x: 500, c: C.blue, label: "human turn-taking average" },
        { x: 780, c: C.red, label: "cascade pipeline reply" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i, op;
          for (i = 0; i < chips.length; i++) {
            op = clamp(e * 4 - i * 0.4, 0, 1);
            chips[i].r.setAttribute("opacity", op);
            chips[i].t.setAttribute("opacity", op);
          }
          n1.setAttribute("opacity", clamp(e * 2 - 0.5, 0, 1));
          m1.r.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          m1.t.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          n2.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          n3.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          ctr.set([
            e > 0.3 ? Math.round(160 * clamp(e * 1.5 - 0.4, 0, 1)) + " ms" : "—",
            e > 0.5 ? Math.round(230 * clamp(e * 2 - 1, 0, 1)) + " ms" : "—",
            e > 0.7 ? "seconds" : "—"
          ]);
        }
      };
    });

  /* ================= scene 2 — Mimi, the neural codec ================= */
  step(
    "Moshi consumes Mimi tokens: a fully causal neural codec turning 24 kHz audio into 12.5 frames per second (one 80 ms frame at a time). Each frame carries 8 codebooks: level 1 is semantic — distilled from WavLM features, so it stays linguistically robust — and levels 2–8 are acoustic. Total: 1.1 kbps.",
    "Mimi: causal codec — 24 kHz → 12.5 Hz frames, 8 codebooks, 1.1 kbps; level 1 semantic (WavLM distill)",
    function (g) {
      var w = S("rect", { x: 60, y: 116, width: 190, height: 64, rx: 8, fill: "#121a24", stroke: C.line }, g);
      var wave = S("path", {
        d: "M70 148 L80 132 L90 162 L100 128 L110 166 L120 134 L130 160 L140 130 L150 164 L160 136 L170 158 L180 132 L190 162 L200 134 L210 160 L220 138 L230 156 L240 140",
        fill: "none", stroke: C.blue, "stroke-width": 2
      }, g);
      var wl = TX(g, 155, 200, "24 kHz waveform", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var enc = chip(g, 300, 132, 170, "Mimi encoder", C.teal);
      var a1 = arrow(g, 256, 148, 294, 148, C.gray);
      var cells = [], i;
      for (i = 0; i < 8; i++)
        cells.push(S("rect", { x: 520 + i * 46, y: 128, width: 38, height: 38, rx: 6, fill: "#121a24", stroke: C.blue, "stroke-width": 2 }, g));
      var fl = TX(g, 700, 200, "one frame per 80 ms → 12.5 Hz", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var a2 = arrow(g, 476, 148, 512, 148, C.gray);
      var sem = chip(g, 60, 240, 400, "level 1 — SEMANTIC (distilled from WavLM)", C.teal);
      var acu = chip(g, 60, 286, 400, "levels 2–8 — ACOUSTIC (7 levels, split RVQ)", C.orange);
      var n1 = TX(g, 500, 262, "every level causal → streaming inference;", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, 500, 286, "semantic level keeps speech recognisable even at", { "font-size": 15, fill: C.sub });
      var n3 = TX(g, 500, 310, "low bitrate; acoustic levels carry timbre and prosody", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "frames per second (80 ms each)" },
        { x: 500, c: C.orange, label: "codebooks per frame" },
        { x: 780, c: C.teal, label: "bitrate" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i, op;
          op = clamp(e * 4, 0, 1);
          w.setAttribute("opacity", op); wave.setAttribute("opacity", op); wl.setAttribute("opacity", op);
          enc.r.setAttribute("opacity", clamp(e * 3 - 0.3, 0, 1));
          enc.t.setAttribute("opacity", clamp(e * 3 - 0.3, 0, 1));
          a1[0].setAttribute("opacity", op); a1[1].setAttribute("opacity", op);
          a2[0].setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          a2[1].setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          for (i = 0; i < cells.length; i++)
            cells[i].setAttribute("opacity", clamp(e * 5 - 0.8 - i * 0.12, 0, 1));
          fl.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          sem.r.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          sem.t.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          acu.r.setAttribute("opacity", clamp(e * 2 - 1.0, 0, 1));
          acu.t.setAttribute("opacity", clamp(e * 2 - 1.0, 0, 1));
          n1.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          n2.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          n3.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
          ctr.set([
            e > 0.3 ? (12.5 * clamp(e * 1.5 - 0.4, 0, 1)).toFixed(1) : "—",
            e > 0.5 ? String(Math.round(8 * clamp(e * 2 - 1, 0, 1))) : "—",
            e > 0.7 ? (1.1 * clamp(e * 3 - 2, 0, 1)).toFixed(1) + " kbps" : "—"
          ]);
        }
      };
    });
  /* ================= scene 3 — RQ-Transformer: time × depth ================= */
  step(
    "Standard RVQ flattening needs one forward pass per codebook: with 8 levels the last token of a frame arrives after 8 passes — 8 × 80 ms = 640 ms of latency. Moshi's RQ-Transformer splits time and depth: one Temporal Transformer pass per 80 ms frame, then a small Depth Transformer expands all 8 levels inside that frame — 160 ms.",
    "flattened RVQ: 8 passes per frame = 640 ms; RQ-Transformer: 1 temporal pass + depth expansion = 160 ms",
    function (g) {
      TX(g, 60, 112, "FLATTENED RVQ — 8 PASSES PER FRAME", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var i, j, cellsL = [], cellsR = [];
      for (i = 0; i < 8; i++) {
        cellsL.push(S("rect", { x: 60, y: 126 + i * 22, width: 200, height: 16, rx: 4, fill: "#121a24", stroke: C.red, "stroke-width": 1.5 }, g));
        TX(g, 272, 139 + i * 22, "pass " + (i + 1), { "font-size": 12, fill: C.dim });
      }
      var nL = TX(g, 60, 316, "codebook k only sees passes 1…k → last token at 8 × 80 ms", { "font-size": 14, fill: C.sub });
      var nL2 = TX(g, 60, 338, "= 640 ms before a frame is complete", { "font-size": 14, fill: C.red });

      TX(g, 520, 112, "RQ-TRANSFORMER — 1 TEMPORAL PASS", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      for (i = 0; i < 8; i++)
        cellsR.push(S("rect", { x: 520 + i * 26, y: 126, width: 20, height: 172, rx: 4, fill: "#121a24", stroke: C.teal, "stroke-width": 1.5 }, g));
      var dep = chip(g, 740, 190, 170, "Depth Transformer", C.blue);
      var dArr = arrow(g, 726, 207, 736, 207, C.gray);
      var nR = TX(g, 520, 316, "Temporal Transformer sees one frame at a time;", { "font-size": 14, fill: C.sub });
      var nR2 = TX(g, 520, 338, "Depth Transformer expands the 8 levels within it", { "font-size": 14, fill: C.sub });
      var nR3 = TX(g, 520, 360, "→ frame complete in 160 ms", { "font-size": 14, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "flattened: passes per frame" },
        { x: 500, c: C.teal, label: "RQ-Transformer latency" },
        { x: 780, c: C.blue, label: "depth levels per frame" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i, op;
          for (i = 0; i < 8; i++) {
            op = clamp(e * 5 - i * 0.25, 0, 1);
            cellsL[i].setAttribute("opacity", op);
            cellsR[i].setAttribute("opacity", clamp(e * 5 - i * 0.25, 0, 1));
          }
          nL.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          nL2.setAttribute("opacity", clamp(e * 2 - 1.0, 0, 1));
          dep.r.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          dep.t.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          dArr[0].setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          dArr[1].setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          nR.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          nR2.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          nR3.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
          ctr.set([
            e > 0.3 ? String(Math.round(8 * clamp(e * 1.5 - 0.4, 0, 1))) : "—",
            e > 0.5 ? Math.round(640 - 480 * clamp(e * 2 - 1, 0, 1)) + " ms" : "—",
            e > 0.7 ? String(Math.round(8 * clamp(e * 3 - 2, 0, 1))) : "—"
          ]);
        }
      };
    });

  /* ================= scene 4 — Inner Monologue: the joint column ================= */
  step(
    "Inner Monologue aligns Whisper-forced transcripts with the audio grid: PAD fills silence, EPAD marks end-of-prompt. Every 80 ms step, the model consumes and emits one column of 17 tokens — 1 text token plus 8 Moshi and 8 user audio codes. Moshi's audio runs one frame (τ = 1) behind the text, and EPAD cells let it stay silent while the user speaks.",
    "one column = 17 tokens: 1 text (Whisper-aligned, EPAD = silence) + 8 Moshi + 8 user audio codes",
    function (g) {
      var i, r;
      /* text column */
      TX(g, 90, 112, "TEXT (Inner Monologue)", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      var toks = ["Hello", "PAD", "EPAD", "_", "I", "'m", "Moshi"];
      var tcells = [];
      for (i = 0; i < toks.length; i++) {
        r = S("rect", { x: 70, y: 122 + i * 34, width: 110, height: 28, rx: 6, fill: "#121a24", stroke: toks[i] === "EPAD" ? C.red : C.orange, "stroke-width": 2 }, g);
        var tt = TX(g, 125, 141 + i * 34, toks[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        tcells.push([r, tt]);
      }
      /* audio columns */
      TX(g, 300, 112, "MOSHI AUDIO", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(g, 480, 112, "USER AUDIO", { "font-size": 13, fill: C.blue, "font-weight": 700 });
      var mcells = [], ucells = [];
      for (i = 0; i < 7; i++) {
        mcells.push(S("rect", { x: 280, y: 122 + i * 34, width: 150, height: 28, rx: 6, fill: "#121a24", stroke: C.teal, "stroke-width": 2 }, g));
        ucells.push(S("rect", { x: 460, y: 122 + i * 34, width: 150, height: 28, rx: 6, fill: "#121a24", stroke: C.blue, "stroke-width": 2 }, g));
        TX(g, 355, 141 + i * 34, "8 codes", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, 535, 141 + i * 34, "8 codes", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      /* dashed sample/feed line between row 2 (PAD) and row 3 (EPAD) */
      var dl = S("line", { x1: 60, y1: 187, x2: 640, y2: 187, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      var dl1 = TX(g, 660, 183, "above: fed to the model", { "font-size": 13, fill: C.orange });
      var dl2 = TX(g, 660, 203, "below: sampled → audio out", { "font-size": 13, fill: C.sub });
      var n1 = TX(g, 90, 380, "τ = 1: Moshi's audio at step s follows the text at step s − 1", { "font-size": 15, fill: C.ink });
      var n2 = TX(g, 90, 404, "EPAD cells = user is silent → Moshi's stream stays silent too (natural turns)", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "tokens per 80 ms column" },
        { x: 500, c: C.teal, label: "columns per second" },
        { x: 780, c: C.red, label: "Moshi audio delay (frames)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i, op;
          for (i = 0; i < tcells.length; i++) {
            op = clamp(e * 4 - i * 0.3, 0, 1);
            tcells[i][0].setAttribute("opacity", op);
            tcells[i][1].setAttribute("opacity", op);
          }
          for (i = 0; i < mcells.length; i++) {
            op = clamp(e * 3 - 0.6, 0, 1);
            mcells[i].setAttribute("opacity", op);
            ucells[i].setAttribute("opacity", clamp(e * 3 - 0.9, 0, 1));
          }
          dl.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          dl1.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          dl2.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          n1.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          n2.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
          ctr.set([
            e > 0.3 ? String(Math.round(17 * clamp(e * 1.5 - 0.4, 0, 1))) : "—",
            e > 0.5 ? (12.5 * clamp(e * 2 - 1, 0, 1)).toFixed(1) : "—",
            e > 0.7 ? "τ = 1" : "—"
          ]);
        }
      };
    });
  /* ================= scene 5 — the Inner Monologue ablation (Table 6) ================= */
  step(
    "How much does Inner Monologue matter? With everything else fixed (delay pattern [0,2,…], semantic weight 100, depth parametrization), transcript NLL barely moves from 4.12 to 3.65 across delay/weight choices — but adding Inner Monologue drops it to 2.77, and generated continuations grow from 602 to 1920 characters. Alignment with text is the single biggest lever on spoken dialogue quality.",
    "Table 6: Inner Monologue cuts transcript NLL 3.65 → 2.77 and lifts generated length 602 → 1920 characters",
    function (g) {
      var rows = [
        barRow(g, 60, 120, 320, "zero delay, no Inner Monologue", 4.36, 5.0, C.red, "4.36 · 486 chars"),
        barRow(g, 60, 190, 320, "τ = 2, semantic weight 100, no IM", 3.65, 5.0, C.orange, "3.65 · 602 chars"),
        barRow(g, 60, 260, 320, "+ Inner Monologue (full Moshi)", 2.77, 5.0, C.teal, "2.77 · 1920 chars")
      ];
      var n1 = TX(g, 580, 136, "transcript NLL ↓: Whisper transcription of", { "font-size": 14, fill: C.sub });
      var n2 = TX(g, 580, 156, "3 s continuations scored by LiteLlama-460M", { "font-size": 14, fill: C.sub });
      var n3 = TX(g, 580, 206, "bar value = NLL · generated length;", { "font-size": 14, fill: C.sub });
      var n4 = TX(g, 580, 226, "IM makes Moshi actually say something", { "font-size": 14, fill: C.sub });
      var n5 = TX(g, 60, 350, "delay patterns and weighting alone buy ≈ 0.7 NLL; the text alignment buys ≈ 0.9 more", { "font-size": 15, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "transcript NLL with Inner Monologue" },
        { x: 500, c: C.orange, label: "generated characters" },
        { x: 780, c: C.red, label: "NLL drop vs best no-IM row" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i, op;
          for (i = 0; i < rows.length; i++) {
            op = clamp(e * 3 - i * 0.3, 0, 1);
            rows[i].set(clamp(e * 2 - 0.4 - i * 0.25, 0, 1));
            for (var j = 0; j < rows[i].els.length; j++) rows[i].els[j].setAttribute("opacity", op);
          }
          n1.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          n2.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          n3.setAttribute("opacity", clamp(e * 2 - 1.0, 0, 1));
          n4.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          n5.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          ctr.set([
            e > 0.4 ? (5 - 2.23 * clamp(e * 1.5 - 0.4, 0, 1)).toFixed(2) : "—",
            e > 0.6 ? String(Math.round(1920 * clamp(e * 2 - 1, 0, 1))).replace(/\B(?=(\d{3})+(?!\d))/g, ",") : "—",
            e > 0.8 ? "−" + Math.round(24 * clamp((e - 0.8) * 5, 0, 1)) + "%" : "—"
          ]);
        }
      };
    });

  /* ================= scene 6 — headline: spoken QA (Table 8) ================= */
  step(
    "Headline result: asked questions out loud, Moshi scores 26.6 on Web Questions — versus 9.2 without Inner Monologue, and 6.5 / 6.1 for prior multimodal models SpeechGPT and Spectron. Its own text-only Helium ceiling is 32.3: listening to synthesized speech costs Moshi only ~6 points, while every baseline collapses.",
    "Table 8: spoken QA (Web Questions) — Moshi 26.6 vs 9.2 without Inner Monologue; text-only Helium ceiling 32.3",
    function (g) {
      var rows = [
        barRow(g, 60, 118, 400, "Helium text-only (ceiling)", 32.3, 35, C.gray, "32.3"),
        barRow(g, 60, 176, 400, "Moshi (spoken in!)", 26.6, 35, C.teal, "26.6"),
        barRow(g, 60, 234, 400, "Moshi w/o Inner Monologue", 9.2, 35, C.red, "9.2"),
        barRow(g, 60, 292, 400, "SpeechGPT (7B)", 6.5, 35, C.gray, "6.5"),
        barRow(g, 60, 350, 400, "Spectron (1B)", 6.1, 35, C.gray, "6.1")
      ];
      var n1 = TX(g, 540, 134, "0-shot spoken QA, Web Questions —", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, 540, 156, "questions delivered as synthesized audio", { "font-size": 15, fill: C.sub });
      var n3 = TX(g, 540, 210, "spoken input costs Moshi ~6 points vs text;", { "font-size": 15, fill: C.ink });
      var n4 = TX(g, 540, 232, "baselines lose 20+ points in the audio channel", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "Moshi, spoken QA (Web Q.)" },
        { x: 500, c: C.red, label: "Moshi without Inner Monologue" },
        { x: 780, c: C.gray, label: "text-only ceiling (Helium)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i, op;
          for (i = 0; i < rows.length; i++) {
            op = clamp(e * 3 - i * 0.25, 0, 1);
            rows[i].set(clamp(e * 2 - 0.3 - i * 0.2, 0, 1));
            for (var j = 0; j < rows[i].els.length; j++) rows[i].els[j].setAttribute("opacity", op);
          }
          n1.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          n2.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          n3.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
          n4.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
          ctr.set([
            e > 0.3 ? (26.6 * clamp(e * 1.5 - 0.4, 0, 1)).toFixed(1) : "—",
            e > 0.5 ? (9.2 * clamp(e * 2 - 1, 0, 1)).toFixed(1) : "—",
            e > 0.7 ? (32.3 * clamp(e * 3 - 2, 0, 1)).toFixed(1) : "—"
          ]);
        }
      };
    });

  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "MOSHI: A SPEECH-TEXT FOUNDATION MODEL FOR REAL-TIME DIALOGUE", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Full-duplex spoken dialogue at 160 ms latency: Mimi codec + RQ-Transformer + Inner Monologue", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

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