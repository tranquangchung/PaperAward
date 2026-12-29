/* noisy-student-arxiv2020 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/bart-acl2020.js and assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/noisy-student-arxiv2020.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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

  /* row of token pills */
  function pillRow(g, x, y, words, opts) {
    opts = opts || {};
    var out = [], i, cx = x;
    for (i = 0; i < words.length; i++) {
      var w = words[i], mask = w === "[MASK]";
      var wpx = Math.max(30, w.length * 9 + 14);
      var r = S("rect", { x: cx, y: y, width: wpx, height: 30, rx: 7,
        fill: mask ? "#3d2233" : "#1a222c",
        stroke: mask ? C.red : C.grey, "stroke-width": 1.5, opacity: 0 }, g);
      var t = TX(g, cx + wpx / 2, y + 20, w, { "font-size": 14, "text-anchor": "middle",
        fill: mask ? C.red : (opts.ink ? C.ink : C.sub), "font-weight": mask ? 800 : 500, opacity: 0 });
      out.push({ r: r, t: t, w: wpx });
      cx += wpx + 6;
    }
    return out;
  }

  function arrowMarker(g, id, color) {
    var defs = S("defs", null, g);
    var mk = S("marker", { id: id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: color }, mk);
  }

  /* ============ scene 1 — two engines of unlabeled audio ============ */
  step("Semi-supervised ASR has two engines: pre-training learns FROM unlabeled audio; self-training COPIES a teacher's labels.",
    "Both run on the same pool: 60k hours of unlabeled LibriVox audio (unlab-60k)",
    function (g) {
      S("rect", { x: 60, y: 120, width: 380, height: 150, rx: 12, fill: "#12352c", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 80, 156, "ENGINE 1 — PRE-TRAINING", { "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(g, 80, 186, "wav2vec 2.0 contrastive loss on masked", { "font-size": 14, fill: C.sub });
      TX(g, 80, 208, "log-mel features — no transcripts needed.", { "font-size": 14, fill: C.sub });
      TX(g, 80, 238, "Gives the Conformer an audio prior.", { "font-size": 14, fill: C.dim });
      S("rect", { x: 520, y: 120, width: 380, height: 150, rx: 12, fill: "#16273d", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 540, 156, "ENGINE 2 — SELF-TRAINING", { "font-size": 17, "font-weight": 800, fill: C.blue });
      TX(g, 540, 186, "A fused teacher transcribes the 60k hours;", { "font-size": 14, fill: C.sub });
      TX(g, 540, 208, "a student fine-tunes on those labels", { "font-size": 14, fill: C.sub });
      TX(g, 540, 238, "(noisy student training, NST).", { "font-size": 14, fill: C.dim });
      arrowMarker(g, "arrN1", C.purple);
      var mul = S("circle", { cx: 480, cy: 195, r: 22, fill: "#241a33", stroke: C.purple, "stroke-width": 2, opacity: 0 }, g);
      var mulT = TX(g, 480, 202, "×", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      var warn = TX(g, 60, 330, "But supervised-only scaling FAILS: from scratch, 0.1B → 1.0B params makes", { "font-size": 15, fill: C.red, opacity: 0 });
      var warn2 = TX(g, 60, 356, "test-other WER worse: 4.8 → 5.6 (Table 3). Size must go through pre-training.", { "font-size": 15, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "unlabeled hours" },
        { x: 480, c: C.blue, label: "labeled hours" },
        { x: 780, c: C.orange, label: "NST generations" }
      ]);
      return {
        update: function (t) {
          var e0 = clamp(t * 3, 0, 1), e1 = clamp(t * 3 - 1, 0, 1), e2 = clamp(t * 3 - 2, 0, 1);
          mul.setAttribute("opacity", e1); mulT.setAttribute("opacity", e1);
          warn.setAttribute("opacity", e2); warn2.setAttribute("opacity", e2);
          ctr.set([Math.round(60 * ease(e0)) + "k", String(Math.round(960 * ease(e0))), String(Math.round(4 * ease(e1)))]);
        }
      };
    });

  /* ============ scene 2 — the model: Conformer scaled to 1B ============ */
  step("A Conformer encoder (conv + Transformer blocks) scaled 0.1B → 1.0B, plus an LSTM decoder and a projection block.",
    "Table 1: Conformer L / XL / XXL / XXL+; big models drop relative positional embeddings — faster, same quality",
    function (g) {
      arrowMarker(g, "arrN2", C.dim);
      TX(g, 60, 130, "Encoder split (wav2vec 2.0 style)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      S("rect", { x: 60, y: 150, width: 200, height: 90, rx: 10, fill: "#1a222c", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 160, 184, "feature encoder", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(g, 160, 206, "2 conv layers, 4× shorter", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      S("path", { d: "M 264 195 L 306 195", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arrN2)", fill: "none" }, g);
      S("rect", { x: 310, y: 150, width: 240, height: 90, rx: 10, fill: "#12352c", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 430, 184, "context network", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 430, 206, "linear layer + Conformer blocks", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      var proj = S("g", { opacity: 0 }, g);
      S("rect", { x: 310, y: 270, width: 240, height: 60, rx: 10, fill: "#3d2f1a", stroke: C.orange, "stroke-width": 1.5 }, proj);
      TX(g, 430, 294, "projection block (fine-tune)", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.orange }, proj);
      TX(g, 430, 314, "linear + Swish + batch-norm → transducer", { "font-size": 11, "text-anchor": "middle", fill: C.sub }, proj);
      S("path", { d: "M 430 244 L 430 266", stroke: C.orange, "stroke-width": 2, "marker-end": "url(#arrN2)", fill: "none" }, proj);
      TX(g, 60, 370, "Decoder: LSTM, dim 640 · 80-dim log-mel input · 1024 word-pieces", { "font-size": 14, fill: C.dim });
      /* size ladder */
      TX(g, 620, 130, "The size ladder", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var sizes = [
        { n: "L", p: "0.1B · 17 layers · dim 512 · kernel 32", w: 100, c: C.grey },
        { n: "XL", p: "0.6B · 24 layers · dim 1024 · kernel 5", w: 170, c: C.blue },
        { n: "XXL", p: "1.0B · 42 layers · dim 1024", w: 240, c: C.teal },
        { n: "XXL+", p: "+50M: extra block + stacking layer", w: 260, c: C.purple }
      ];
      var bars = [], i, y = 150;
      for (i = 0; i < sizes.length; i++) {
        TX(g, 620, y + 17, sizes[i].n, { "font-size": 14, "font-weight": 800, fill: sizes[i].c });
        bars.push({
          r: S("rect", { x: 680, y: y, width: 0, height: 22, rx: 5, fill: sizes[i].c, opacity: 0.85 }, g),
          p: TX(g, 690, y + 36, sizes[i].p, { "font-size": 11, fill: C.dim, opacity: 0 })
        });
        y += 52;
      }
      return {
        update: function (t) {
          var e1 = clamp(t * 3 - 1.4, 0, 1), i;
          proj.setAttribute("opacity", e1);
          for (i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 3 - i * 0.4, 0, 1));
            bars[i].r.setAttribute("width", sizes[i].w * f);
            bars[i].p.setAttribute("opacity", clamp(t * 3 - i * 0.4 - 0.4, 0, 1));
          }
        }
      };
    });

  /* ============ scene 3 — pre-training: predict what is masked ============ */
  step("Pre-training: mask log-mel frames, predict each masked target from context — 30,031 hours, no labels.",
    "Quantization replaced by a linear layer; diversity loss dropped — simpler targets, same contrastive idea",
    function (g) {
      arrowMarker(g, "arrN3", C.dim);
      TX(g, 60, 128, "log-mel features (80-dim, 32–64 s segments)", { "font-size": 14, fill: C.sub });
      var feats = pillRow(g, 60, 142, ["f1", "f2", "[MASK]", "[MASK]", "f5", "[MASK]", "f7", "f8"]);
      S("path", { d: "M 300 182 L 300 210", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arrN3)", fill: "none" }, g);
      S("rect", { x: 150, y: 214, width: 300, height: 64, rx: 10, fill: "#12352c", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 300, 240, "context network", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 300, 262, "→ context vectors mₜ", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      S("rect", { x: 520, y: 214, width: 220, height: 64, rx: 10, fill: "#3d2f1a", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 630, 240, "linear layer", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      TX(g, 630, 262, "→ target vectors qₜ", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      S("path", { d: "M 454 246 L 516 246", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arrN3)", fill: "none" }, g);
      /* loss card */
      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 300, width: 680, height: 96, rx: 10, fill: "#1a222c", stroke: C.line }, card);
      TX(g, 80, 330, "contrastive loss (per masked frame):", { "font-size": 13, fill: C.dim }, card);
      TX(g, 80, 360, "L = −log  exp(s(mₜ, qₜ)/κ) / Σ exp(s(mₜ, q̃)/κ)", { "font-size": 17, "font-weight": 700, fill: C.teal }, card);
      TX(g, 80, 384, "pull mₜ toward its own target qₜ, push away from wrong candidates q̃", { "font-size": 12, fill: C.sub }, card);
      /* facts column */
      TX(g, 780, 150, "30,031 h", { "font-size": 22, "font-weight": 800, fill: C.ink });
      TX(g, 780, 172, "unlabeled audio", { "font-size": 12, fill: C.dim });
      TX(g, 780, 210, "2.9M", { "font-size": 22, "font-weight": 800, fill: C.ink });
      TX(g, 780, 232, "utterances (32–64 s)", { "font-size": 12, fill: C.dim });
      TX(g, 780, 270, "mask start p = 0.065", { "font-size": 14, fill: C.red });
      TX(g, 780, 292, "span of 10 steps masked", { "font-size": 13, fill: C.sub });
      TX(g, 780, 330, "batch 2048 · 3–4 days", { "font-size": 14, fill: C.orange });
      TX(g, 780, 352, "on 256/512 TPU v3", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          var e0 = clamp(t * 3, 0, 1), e1 = clamp(t * 3 - 1, 0, 1), i;
          for (i = 0; i < feats.length; i++) {
            feats[i].r.setAttribute("opacity", e0); feats[i].t.setAttribute("opacity", e0);
          }
          card.setAttribute("opacity", e1);
        }
      };
    });

  /* ============ scene 4 — the noisy student loop ============ */
  step("Then the loop runs four times: fuse with the LM, label all 60k hours, mix 1:9, fine-tune a fresh copy.",
    "Section 2.3 + Table 5: plain 1:9 batch mixing wins — filtering and balancing teacher labels did not help",
    function (g) {
      arrowMarker(g, "arrN4", C.purple);
      function box(x, y, w, h, color, fill, title, l1, l2) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill, stroke: color, "stroke-width": 1.5 }, g);
        TX(g, x + w / 2, y + 26, title, { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: color });
        TX(g, x + w / 2, y + 48, l1, { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        TX(g, x + w / 2, y + 68, l2, { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      }
      box(80, 205, 220, 90, C.teal, "#12352c", "1 · FUSE WITH LM", "shallow-fuse 103M LM", "re-tune weight on dev");
      box(370, 105, 220, 84, C.blue, "#16273d", "2 · LABEL", "transcribe all 60k hours", "keep every transcript");
      box(660, 205, 220, 90, C.orange, "#3d2f1a", "3 · MIX", "real : pseudo = 1 : 9", "fixed per batch");
      box(370, 315, 220, 84, C.purple, "#241a33", "4 · FINE-TUNE", "fresh pre-trained copy", "SpecAugment F=27");
      S("path", { d: "M 262 205 Q 315 150 364 142", stroke: C.purple, "stroke-width": 2, fill: "none", "marker-end": "url(#arrN4)" }, g);
      S("path", { d: "M 594 142 Q 660 152 726 200", stroke: C.purple, "stroke-width": 2, fill: "none", "marker-end": "url(#arrN4)" }, g);
      S("path", { d: "M 726 300 Q 660 345 596 352", stroke: C.purple, "stroke-width": 2, fill: "none", "marker-end": "url(#arrN4)" }, g);
      S("path", { d: "M 366 352 Q 290 345 200 302", stroke: C.purple, "stroke-width": 2, fill: "none", "marker-end": "url(#arrN4)" }, g);
      var cyc = TX(g, 480, 248, "×4 generations", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.purple, opacity: 0 }, g);
      var cyc2 = TX(g, 480, 274, "XL → XXL → XXL+", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 }, g);
      var note = TX(g, 60, 448, "LM: 8-layer transformer, PPL/word 59.44 · SpecAugment: 2 freq masks (F=27) + 10 time masks (pS=0.05)", { "font-size": 14, fill: C.dim, opacity: 0 }, g);
      return {
        update: function (t) {
          var e = clamp(t * 2.4 - 1.2, 0, 1);
          cyc.setAttribute("opacity", e); cyc2.setAttribute("opacity", e);
          note.setAttribute("opacity", clamp(t * 2.4 - 1.8, 0, 1));
        }
      };
    });

  /* ============ scene 5 — size only pays after pre-training ============ */
  step("The crux (Table 3): from scratch, bigger is WORSE; with pre-training, the same growth keeps helping.",
    "No LM fusion; test-other WER (%). From scratch 4.8 → 5.6; with pre-training 4.5 → 3.3",
    function (g) {
      TX(g, 60, 126, "test-other WER (%) — lower is better", { "font-size": 15, "font-weight": 700, fill: C.ink });
      S("rect", { x: 660, y: 114, width: 14, height: 14, rx: 3, fill: C.red }, g);
      TX(g, 682, 126, "from scratch", { "font-size": 13, fill: C.sub });
      S("rect", { x: 800, y: 114, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 822, 126, "pre-trained", { "font-size": 13, fill: C.sub });
      var groups = [
        { name: "Conformer L · 0.1B", a: 4.8, b: 4.5 },
        { name: "Conformer XL · 0.6B", a: 4.9, b: 3.5 },
        { name: "Conformer XXL · 1.0B", a: 5.6, b: 3.3 }
      ];
      var y0 = 380, bars = [], i, gx;
      for (i = 0; i < groups.length; i++) {
        gx = 140 + i * 260;
        TX(g, gx, y0 + 24, groups[i].name, { "font-size": 13, fill: C.sub });
        bars.push({ r: S("rect", { x: gx, y: y0, width: 70, height: 0, rx: 4, fill: C.red, opacity: 0.9 }, g),
          v: TX(g, gx + 35, y0 - 8, "", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 }),
          val: groups[i].a });
        bars.push({ r: S("rect", { x: gx + 84, y: y0, width: 70, height: 0, rx: 4, fill: C.teal }, g),
          v: TX(g, gx + 119, y0 - 8, "", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }),
          val: groups[i].b });
      }
      var note = TX(g, 60, 448, "Pre-training turns scale from a liability into an asset — the whole recipe hinges on it.", { "font-size": 15, fill: C.dim, opacity: 0 }, g);
      return {
        update: function (t) {
          var i;
          for (i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 2.6 - i * 0.22, 0, 1));
            bars[i].r.setAttribute("height", bars[i].val * 38 * f);
            bars[i].r.setAttribute("y", y0 - bars[i].val * 38 * f);
            bars[i].v.setAttribute("opacity", f);
            bars[i].v.textContent = (bars[i].val * f).toFixed(1);
            bars[i].v.setAttribute("y", y0 - bars[i].val * 38 * f - 8);
          }
          note.setAttribute("opacity", clamp(t * 2.6 - 2.2, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Headline: gen-3 XXL+ reaches 1.4% / 2.6% test / test-other WER — a new state of the art, 7–16% better than pre-training alone.",
    "Table 2: combined SSL beats NST-only (1.7/3.4) and pre-training-only (1.5/3.1) — the two engines multiply",
    function (g) {
      TX(g, 60, 126, "test-other WER (%), with LM fusion — lower is better", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "prior SOTA", v: 3.3, c: C.grey },
        { name: "pre-trained XXL", v: 3.1, c: C.blue },
        { name: "gen-3 XXL+ (ours)", v: 2.6, c: C.teal }
      ];
      var bars = [], i, y = 145;
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y + 18, rows[i].name, { "font-size": 14, fill: C.sub });
        bars.push({
          r: S("rect", { x: 260, y: y, width: 0, height: 26, rx: 5, fill: rows[i].c }, g),
          v: TX(g, 270, y + 19, "", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 })
        });
        y += 44;
      }
      TX(g, 620, 160, "dev / dev-other / test / test-other:", { "font-size": 13, fill: C.dim });
      TX(g, 620, 190, "gen-3 XXL+:  1.3 / 2.6 / 1.4 / 2.6", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 620, 218, "pre-trained XXL:  1.5 / 3.0 / 1.5 / 3.1", { "font-size": 14, fill: C.sub });
      TX(g, 620, 246, "NST-only gen4 L:  1.6 / 3.1 / 1.7 / 3.3", { "font-size": 14, fill: C.sub });
      var note = TX(g, 60, 320, "7–16% relative WER improvement over the pre-trained baseline (Table 2).", { "font-size": 15, fill: C.orange, opacity: 0 }, g);
      var note2 = TX(g, 60, 348, "One recipe: pre-train once, then four fuse-label-mix-train generations.", { "font-size": 14, fill: C.dim, opacity: 0 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "test WER (%)" },
        { x: 480, c: C.blue, label: "test-other WER (%)" },
        { x: 780, c: C.orange, label: "rel. gain vs pre-trained" }
      ]);
      return {
        update: function (t) {
          var e0 = clamp(t * 2.4, 0, 1), e1 = clamp(t * 2.4 - 1.2, 0, 1), i;
          for (i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 2.8 - i * 0.3, 0, 1));
            bars[i].r.setAttribute("width", rows[i].v / 4 * 300 * f);
            bars[i].v.setAttribute("opacity", f);
            bars[i].v.textContent = (rows[i].v * f).toFixed(1);
            bars[i].v.setAttribute("x", 270 + rows[i].v / 4 * 300 * f);
          }
          note.setAttribute("opacity", e1); note2.setAttribute("opacity", e1);
          ctr.set([(1.4 * ease(e0)).toFixed(1), (2.6 * ease(e0)).toFixed(1), "7–16%"]);
        }
      };
    });

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "How unlabeled audio cracks LibriSpeech", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Pre-train once on 60k unlabeled hours, then four generations label their way to 1.4% / 2.6% WER.", { "font-size": 17, fill: C.sub });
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