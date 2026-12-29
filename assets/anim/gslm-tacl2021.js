/* Lakhotia et al. 2021 — On Generative Spoken Language Modeling from Raw Audio (TACL 2021).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/gslm-tacl2021.js"></script>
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
  function seg(t, a, b) { return ease((t - a) / (b - a)); }

  /* ---------- palette (dark card, same family as the rest of the site) ---------- */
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
  /* small arrowhead text glyph whose opacity follows e */
  function head(g, x, y, color) {
    return TX(g, x, y, "▶", { "font-size": 13, fill: color, "text-anchor": "middle", opacity: 0 });
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — speech systems run on transcripts ============ */
  step("Classic speech synthesis is a pipeline over transcripts: audio → ASR → text → TTS → audio. " +
       "The transcript is the bottleneck — ASR errors propagate into every downstream system, written " +
       "forms are missing for many languages and domains, and evaluation only had reference-based metrics.",
    "transcript bottleneck · ASR errors propagate · no references for many domains",
    function (g) {
      TX(g, 60, 140, "Before: every speech system runs on transcripts", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var chips = [], arrows = [], heads = [], i;
      var labels = [["raw speech", "16 kHz waveform"], ["ASR", "speech → text"], ["transcript", "text tokens"], ["TTS", "text → audio"]];
      var cols = [C.slate, C.blue, C.gold, C.teal];
      for (i = 0; i < 4; i++) {
        var x = 60 + i * 216;
        var cg = S("g", {}, g);
        chips.push(cg);
        box(cg, x, 180, 156, 76, "#151b23", cols[i]);
        TX(cg, x + 78, 212, labels[i][0], { "font-size": 16, "font-weight": 800, fill: cols[i], "text-anchor": "middle" });
        TX(cg, x + 78, 236, labels[i][1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        if (i < 3) {
          arrows.push(arrowLine(g, x + 162, 218, x + 210, 218, C.dim, 2));
          heads.push(head(g, x + 206, 223, C.dim));
        }
      }
      var bg1 = S("g", {}, g);
      box(bg1, 60, 300, 840, 68, "#2a1c22", C.red);
      var bt = TX(bg1, 480, 328, "the transcript is the bottleneck", { "font-size": 17, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      var bt2 = TX(bg1, 480, 352, "ASR errors propagate · written forms missing for many languages & domains", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      var l1 = TX(g, 60, 412, "Topline systems (ASR+TTS) still read real transcripts — the pipeline's errors are baked in.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var l2 = TX(g, 60, 438, "Evaluation needed references: PER, CER and MOS all compare against ground-truth text or humans.", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (i = 0; i < 4; i++) chips[i].setAttribute("opacity", seg(t, 0.04 + i * 0.08, 0.14 + i * 0.08));
          for (i = 0; i < 3; i++) {
            var e = seg(t, 0.2 + i * 0.08, 0.3 + i * 0.08);
            reveal(arrows[i], e);
            heads[i].setAttribute("opacity", e);
          }
          bg1.setAttribute("opacity", seg(t, 0.58, 0.7));
          l1.setAttribute("opacity", seg(t, 0.72, 0.82));
          l2.setAttribute("opacity", seg(t, 0.8, 0.9));
        }
      };
    });

  /* ============ scene 2 — invent an alphabet with k-means ============ */
  step("Step 1 — invent an alphabet. Frozen self-supervised encoders (CPC, wav2vec 2.0, HuBERT) turn audio " +
       "into continuous embeddings; k-means clusters them into 50, 100 or 200 discrete units. Nothing is " +
       "trained end-to-end: speech becomes pseudo-text, one unit ID per 20–50 ms frame.",
    "frozen SSL encoders · k-means 50/100/200 · pseudo-text, no training",
    function (g) {
      TX(g, 60, 140, "Step 1 · invent an alphabet: k-means over frozen SSL encoders", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var ag = S("g", {}, g);
      box(ag, 60, 190, 140, 64, "#151b23", C.slate);
      TX(ag, 130, 216, "audio", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(ag, 130, 238, "unlabeled", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });

      var enc = [], ecols = [C.teal, C.blue, C.purple];
      var elabels = [["CPC", "256-d · 10 ms · 6k h LibriLight"], ["wav2vec 2.0", "1024-d · 20 ms · 60k h LibriLight"], ["HuBERT", "768-d · 20 ms · 960 h LibriSpeech"]];
      var i;
      for (i = 0; i < 3; i++) {
        var y = 140 + i * 66;
        var eg = S("g", {}, g);
        enc.push(eg);
        box(eg, 260, y, 250, 56, "#151b23", ecols[i]);
        TX(eg, 274, y + 23, elabels[i][0], { "font-size": 14.5, "font-weight": 800, fill: ecols[i] });
        TX(eg, 274, y + 43, elabels[i][1], { "font-size": 11, fill: C.sub });
        TX(eg, 500, y + 33, "frozen", { "font-size": 10.5, fill: C.dim, "text-anchor": "end" });
      }
      var kg = S("g", {}, g);
      box(kg, 570, 170, 150, 104, "#1d1a12", C.gold);
      TX(kg, 645, 202, "k-means", { "font-size": 16, "font-weight": 800, fill: C.gold, "text-anchor": "middle" });
      TX(kg, 645, 226, "50 / 100 / 200 centers", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(kg, 645, 248, "repeat-collapse", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });

      var ea = [], eh = [];
      for (i = 0; i < 3; i++) {
        ea.push(arrowLine(g, 204, 222, 254, 168 + i * 66, C.dim, 1.8));
        eh.push(head(g, 250, 173 + i * 66, C.dim));
      }
      var ek = arrowLine(g, 514, 222, 564, 222, C.dim, 2);
      var ehk = head(g, 560, 227, C.dim);
      var ed = arrowLine(g, 645, 278, 645, 348, C.gold, 2);
      var ehd = head(g, 645, 352, C.gold);

      TX(g, 60, 344, "pseudo-text: one unit ID per frame", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var ids = ["17", "102", "7", "233", "41", "88", "5", "156", "201", "63", "12", "77", "199", "34", "9", "120"];
      var sq = [], pcols = [C.teal, C.blue, C.orange, C.purple, C.gold, C.red];
      for (i = 0; i < 16; i++) {
        var sx = 60 + i * 40;
        var sg = S("g", {}, g);
        sq.push(sg);
        box(sg, sx, 358, 34, 30, "#151b23", pcols[i % 6], 4);
        TX(sg, sx + 17, 378, ids[i], { "font-size": 11.5, "font-weight": 700, fill: pcols[i % 6], "text-anchor": "middle" });
      }
      TX(g, 710, 378, "…", { "font-size": 16, fill: C.dim });
      var note = TX(g, 60, 440, "No end-to-end training — encoders stay frozen; only the clustering is fit (LibriSpeech clean-100h).", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          ag.setAttribute("opacity", seg(t, 0.04, 0.14));
          for (i = 0; i < 3; i++) {
            enc[i].setAttribute("opacity", seg(t, 0.12 + i * 0.08, 0.22 + i * 0.08));
            var e = seg(t, 0.34 + i * 0.05, 0.44 + i * 0.05);
            reveal(ea[i], e); eh[i].setAttribute("opacity", e);
          }
          var k = seg(t, 0.46, 0.58);
          kg.setAttribute("opacity", k);
          reveal(ek, k); ehk.setAttribute("opacity", k);
          reveal(ed, seg(t, 0.56, 0.64)); ehd.setAttribute("opacity", seg(t, 0.56, 0.64));
          for (i = 0; i < 16; i++) sq[i].setAttribute("opacity", seg(t, 0.6 + i * 0.015, 0.66 + i * 0.015));
          note.setAttribute("opacity", seg(t, 0.88, 0.96));
        }
      };
    });

  /* ============ scene 3 — uLM: language model over units ============ */
  step("Step 2 — uLM. A 12-layer transformer LM (16 heads, FFN 4096, dropout 0.1, vocabulary ≤ 3,072 units) " +
       "is trained autoregressively on the pseudo-text from 6k hours of clean LibriLight, then samples new " +
       "unit sequences with temperature control.",
    "12-layer transformer LM · ≤3,072-unit vocabulary · temperature sampling",
    function (g) {
      TX(g, 60, 140, "Step 2 · uLM — a text-style language model over pseudo-units", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var g1 = S("g", {}, g), g2 = S("g", {}, g), g3 = S("g", {}, g);
      box(g1, 70, 170, 300, 48, "#141c26", C.blue);
      TX(g1, 220, 200, "softmax → next unit", { "font-size": 14.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      box(g2, 70, 240, 300, 110, "#151b23", C.purple);
      TX(g2, 220, 272, "12 × transformer", { "font-size": 15.5, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(g2, 220, 298, "16 heads · FFN 4096", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g2, 220, 320, "dropout 0.1", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      box(g3, 70, 372, 300, 48, "#151b23", C.teal);
      TX(g3, 220, 402, "unit embeddings · vocab ≤ 3,072", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var a1 = arrowLine(g, 220, 368, 220, 354, C.dim, 2);
      var a2 = arrowLine(g, 220, 236, 220, 222, C.dim, 2);
      var h1 = head(g, 220, 356, C.dim), h2 = head(g, 220, 224, C.dim);

      TX(g, 460, 160, "uLM samples unit by unit (autoregressive)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var toks = ["17", "102", "7", "233", "41", "88"], tch = [], tar = [], i;
      for (i = 0; i < 6; i++) {
        var tx0 = 460 + i * 76;
        var tg = S("g", {}, g);
        tch.push(tg);
        box(tg, tx0, 176, 60, 36, "#151b23", C.teal, 5);
        TX(tg, tx0 + 30, 200, toks[i], { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        if (i < 5) tar.push(TX(g, tx0 + 68, 200, "→", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      TX(g, 460, 284, "temperature", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 460, 306, "low T → peaked", { "font-size": 12, fill: C.teal });
      var barsA = [], hA = [70, 14, 8, 6, 4];
      for (i = 0; i < 5; i++) {
        barsA.push(box(g, 470 + i * 34, 400 - hA[i], 24, hA[i], C.teal, "none", 2));
      }
      S("line", { x1: 462, y1: 401, x2: 640, y2: 401, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 700, 306, "high T → flat", { "font-size": 12, fill: C.orange });
      var barsB = [], hB = [30, 26, 22, 18, 14];
      for (i = 0; i < 5; i++) {
        barsB.push(box(g, 710 + i * 34, 400 - hB[i], 24, hB[i], C.orange, "none", 2));
      }
      S("line", { x1: 702, y1: 401, x2: 880, y2: 401, stroke: C.line, "stroke-width": 1.5 }, g);
      var note = TX(g, 60, 456, "Trained on 6k h clean LibriLight · autoregressive sampling · temperature controls diversity.", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          g3.setAttribute("opacity", seg(t, 0.05, 0.16));
          reveal(a1, seg(t, 0.14, 0.24)); h1.setAttribute("opacity", seg(t, 0.14, 0.24));
          g2.setAttribute("opacity", seg(t, 0.18, 0.3));
          reveal(a2, seg(t, 0.28, 0.38)); h2.setAttribute("opacity", seg(t, 0.28, 0.38));
          g1.setAttribute("opacity", seg(t, 0.32, 0.44));
          for (i = 0; i < 6; i++) {
            tch[i].setAttribute("opacity", seg(t, 0.44 + i * 0.05, 0.5 + i * 0.05));
            if (i < 5) tar[i].setAttribute("opacity", seg(t, 0.47 + i * 0.05, 0.53 + i * 0.05));
          }
          for (i = 0; i < 5; i++) {
            barsA[i].setAttribute("opacity", seg(t, 0.68, 0.78));
            barsB[i].setAttribute("opacity", seg(t, 0.78, 0.88));
          }
          note.setAttribute("opacity", seg(t, 0.9, 0.97));
        }
      };
    });

  /* ============ scene 4 — u2S: units back to waveform ============ */
  step("Step 3 — u2S. A Tacotron-2-style decoder maps unit sequences to log-Mel spectrograms (trained on " +
       "LJ Speech with an EOI end token and a 50-frame chunk curriculum), then WaveGlow turns spectrograms " +
       "into waveforms. The same decoder powers both resynthesis and generation.",
    "units → log-Mel → WaveGlow · EOI token · chunk curriculum",
    function (g) {
      TX(g, 60, 140, "Step 3 · u2S — decode units back to audio", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var chain = [], ch = [], chLines = [], i;
      var labels = [["pseudo-units", "50–200 IDs", C.slate], ["u2S", "Tacotron-2 style", C.teal], ["log-Mel", "80 bands · 10 ms", C.orange], ["WaveGlow", "neural vocoder", C.purple], ["waveform", "audio out", C.blue]];
      for (i = 0; i < 5; i++) {
        var x = 48 + i * 182;
        var cg = S("g", {}, g);
        chain.push(cg);
        box(cg, x, 190, 140, 76, "#151b23", labels[i][2]);
        TX(cg, x + 70, 222, labels[i][0], { "font-size": 14.5, "font-weight": 800, fill: labels[i][2], "text-anchor": "middle" });
        TX(cg, x + 70, 244, labels[i][1], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
        if (i < 4) {
          chLines.push(arrowLine(g, x + 144, 228, x + 174, 228, C.dim, 2));
          ch.push(head(g, x + 176, 233, C.dim));
        }
      }
      var cards = [], cinfo = [
        ["EOI token", "marks end of utterance —", "samples can end and batch cleanly"],
        ["chunk curriculum", "start at 50 frames, +5 per epoch", "until full sentences decode"],
        ["trained on LJ Speech", "single clean speaker", "keeps the decoder faithful"]
      ];
      for (i = 0; i < 3; i++) {
        var cx = 50 + i * 298;
        var kg = S("g", {}, g);
        cards.push(kg);
        box(kg, cx, 330, 268, 96, "#12181f", C.line);
        TX(kg, cx + 16, 358, cinfo[i][0], { "font-size": 14.5, "font-weight": 800, fill: C.ink });
        TX(kg, cx + 16, 384, cinfo[i][1], { "font-size": 12.5, fill: C.sub });
        TX(kg, cx + 16, 404, cinfo[i][2], { "font-size": 12.5, fill: C.sub });
      }
      var note = TX(g, 50, 460, "The same u2S powers resynthesis (real audio → units → back) and generation (uLM units → speech).", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (i = 0; i < 5; i++) chain[i].setAttribute("opacity", seg(t, 0.05 + i * 0.07, 0.13 + i * 0.07));
          for (i = 0; i < 4; i++) {
            var ce = seg(t, 0.12 + i * 0.07, 0.2 + i * 0.07);
            reveal(chLines[i], ce);
            ch[i].setAttribute("opacity", ce);
          }
          for (i = 0; i < 3; i++) cards[i].setAttribute("opacity", seg(t, 0.45 + i * 0.09, 0.55 + i * 0.09));
          note.setAttribute("opacity", seg(t, 0.78, 0.88));
        }
      };
    });

  /* ============ scene 5 — three evaluation lenses ============ */
  step("Evaluation through three lenses: resynthesis (read audio back through units and u2S), generation " +
       "(uLM sampling judged by human MMOS against an oracle-text topline), and zero-shot probes (ABX, " +
       "spot-the-word, acceptability). Self-supervised units beat log-Mel everywhere; HuBERT-200 is the " +
       "strongest unsupervised system.",
    "HuBERT-200: PER 8.87 · MMOS 4.01 vs oracle 4.02 · LogMel far behind",
    function (g) {
      TX(g, 60, 140, "Evaluate through three lenses", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var panels = [], prows = [], i, j;
      var pinfo = [
        { x: 50, col: C.teal, title: "Resynthesis · Table 2", axis: "PER LJ % (bar) — shorter is better", scale: 20,
          rows: [["orig text+TTS · PER 7.78 · MOS 4.02", 7.78, C.gold],
                 ["HuBERT-200 · PER 8.87 · MOS 4.00", 8.87, C.teal],
                 ["CPC-200 · PER 8.74 · MOS 3.85", 8.74, C.slate],
                 ["wav2vec-200 · PER 10.65 · MOS 3.83", 10.65, C.slate],
                 ["LogMel-200 · PER 19.78 · MOS 2.96", 19.78, C.red]] },
        { x: 344, col: C.blue, title: "Generation · Table 3", axis: "MMOS uncond (bar) — longer is better", scale: 4.5,
          rows: [["oracle text · 4.02 / 4.26 prompt", 4.02, C.gold],
                 ["HuBERT-200 · 4.01 / 4.32 prompt", 4.01, C.teal],
                 ["HuBERT-100 · 3.95 / 3.53 prompt", 3.95, C.slate],
                 ["CPC-100 · 3.65 / 3.65 prompt", 3.65, C.slate],
                 ["wav2vec-200 · 2.64 / 3.04 prompt", 2.64, C.red]] },
        { x: 638, col: C.purple, title: "Zero-shot probes · Table 4", axis: "ABX within-domain error % — chance 50", scale: 50,
          rows: [["CPC-100 · ABX 5.09", 5.09, C.teal],
                 ["HuBERT-100 · ABX 6.00", 6.00, C.slate],
                 ["wav2vec-200 · ABX 16.59", 16.59, C.slate],
                 ["LogMel-100 · ABX 24.33", 24.33, C.red]] }
      ];
      for (i = 0; i < 3; i++) {
        var p = pinfo[i];
        var pg = S("g", {}, g);
        panels.push(pg);
        box(pg, p.x, 160, 272, 300, "#12181f", C.line);
        TX(pg, p.x + 14, 188, p.title, { "font-size": 14, "font-weight": 800, fill: p.col });
        TX(pg, p.x + 14, 444, p.axis, { "font-size": 10.5, fill: C.dim });
        var pr = [];
        for (j = 0; j < p.rows.length; j++) {
          var ry = 214 + j * 46;
          var rg = S("g", {}, pg);
          TX(rg, p.x + 14, ry, p.rows[j][0], { "font-size": 11.5, fill: C.sub });
          var bw = p.rows[j][1] / p.scale * 240;
          var bar = box(rg, p.x + 14, ry + 8, 0, 10, p.rows[j][2], "none", 2);
          bar.__w = bw;
          pr.push({ g: rg, bar: bar });
        }
        prows.push(pr);
      }
      var bot = TX(g, 50, 484, "Human ratings track automatic metrics — correlation up to .99 within a domain.", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (i = 0; i < 3; i++) {
            panels[i].setAttribute("opacity", seg(t, 0.05 + i * 0.1, 0.15 + i * 0.1));
            for (j = 0; j < prows[i].length; j++) {
              var e = seg(t, 0.22 + i * 0.1 + j * 0.045, 0.3 + i * 0.1 + j * 0.045);
              prows[i][j].g.setAttribute("opacity", e);
              prows[i][j].bar.setAttribute("width", prows[i][j].bar.__w * e);
            }
          }
          bot.setAttribute("opacity", seg(t, 0.72, 0.84));
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("Headline: quantize SSL embeddings into k-means units, train a text-style LM and a unit-to-speech " +
       "decoder — and speech is generated without a single transcript. HuBERT-200 lands within reach of " +
       "text-based toplines, and automatic metrics finally track human judgment.",
    "textless speech generation · one recipe: quantize → LM → decode",
    function (g) {
      var ti = TX(g, 480, 168, "Speech can be modeled like text", { "font-size": 30, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var su = TX(g, 480, 202, "quantize → language-model → decode: one recipe replaces ASR+TTS pipelines", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var cards = [], i;
      var cinfo = [["8.87%", C.teal, "PER resynthesis · HuBERT-200 (LJ)", "LogMel-200: 19.78% · text topline: 7.78%"],
                   ["4.01", C.blue, "MMOS generation · HuBERT-200", "oracle-text topline: 4.02"],
                   ["200", C.gold, "k-means units — more keeps helping", "HuBERT leads all encoders"]];
      for (i = 0; i < 3; i++) {
        var cx = 50 + i * 298;
        var cg = S("g", {}, g);
        cards.push(cg);
        box(cg, cx, 240, 268, 130, "#12181f", cinfo[i][1]);
        TX(cg, cx + 134, 296, cinfo[i][0], { "font-size": 30, "font-weight": 800, fill: cinfo[i][1], "text-anchor": "middle" });
        TX(cg, cx + 134, 326, cinfo[i][2], { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
        TX(cg, cx + 134, 348, cinfo[i][3], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      }
      var l1 = TX(g, 480, 420, "Textless speech generation becomes measurable — automatic metrics finally agree with humans.", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var l2 = TX(g, 480, 446, "Caveats: syntax acceptability stays near chance; generated speech still trails real speech (MOS 4.83).", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          ti.setAttribute("opacity", seg(t, 0.04, 0.16));
          su.setAttribute("opacity", seg(t, 0.14, 0.26));
          for (i = 0; i < 3; i++) cards[i].setAttribute("opacity", seg(t, 0.3 + i * 0.12, 0.42 + i * 0.12));
          l1.setAttribute("opacity", seg(t, 0.68, 0.8));
          l2.setAttribute("opacity", seg(t, 0.78, 0.9));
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
    TX(svg, 40, 54, "Lakhotia et al. 2021: generative spoken language modeling from raw audio", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "K-means units over frozen SSL embeddings + a text-style LM and decoder = textless speech, end to end.",
      { "font-size": 15, fill: C.sub });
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