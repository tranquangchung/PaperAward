/* w2v-BERT (arXiv 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/w2vbert-arxiv2021.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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

  /* ============ scene 1 — three recipes, one joint ============ */
  step("wav2vec 2.0 contrasts only; HuBERT clusters then masks; w2v-BERT does both in ONE run.",
    "The quantizer is trained by the contrastive loss, so its codes improve while the MLM module consumes them",
    function (g) {
      var cols = [
        { x: 60, t: "wav2vec 2.0", c: C.blue, a: "feature encoder", b: "contrastive: pick true code", note: "no discrete targets → MLM impossible" },
        { x: 380, t: "HuBERT", c: C.violet, a: "k-means clusters (offline)", b: "MLM training", note: "two stages, re-iterated by hand" },
        { x: 700, t: "w2v-BERT", c: C.teal, a: "contrastive stack (N layers)", b: "MLM stack (M layers)", note: "one loss  L = Lc + Lm, end-to-end" }
      ];
      var groups = [], joint = null;
      cols.forEach(function (col, ci) {
        var gg = S("g", {}, g);
        groups.push(gg);
        TX(gg, col.x + 110, 122, col.t, { "font-size": 18, fill: col.c, "text-anchor": "middle", "font-weight": 800 });
        var y2 = ci === 2 ? 212 : 232;
        box(gg, col.x, 140, 220, 42, col.c, col.a, 13);
        box(gg, col.x, y2, 220, 42, ci === 1 ? C.violet : col.c, col.b, 13);
        arrow(gg, col.x + 110, 182, col.x + 110, y2, col.c);
        if (ci === 1) {
          S("path", { d: "M" + (col.x + 220) + " 161 Q" + (col.x + 262) + " 161 " + (col.x + 262) + " 182 Q" + (col.x + 262) + " 233 " + (col.x + 224) + " 233", fill: "none", stroke: C.violet, "stroke-width": 1.6 }, gg);
          arrow(gg, col.x + 224, 233, col.x + 220, 233, C.violet);
          TX(gg, col.x + 262, 200, "iterate", { "font-size": 13, fill: C.violet, "text-anchor": "middle" });
        }
        TX(gg, col.x + 110, ci === 2 ? 352 : 330, col.note, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        if (ci === 2) joint = box(gg, col.x + 30, 286, 160, 34, C.teal, "joint loss", 14);
      });
      S("line", { x1: 340, y1: 110, x2: 340, y2: 350, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: 660, y1: 110, x2: 660, y2: 350, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 480, 392, "w2v-BERT: the discretizer and the predictor are the same network", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "training runs" },
        { x: 480, c: C.violet, label: "HuBERT-style re-clusters" },
        { x: 720, c: C.orange, label: "codebook size" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          groups.forEach(function (n, i) {
            n.setAttribute("opacity", clamp(e * 3 - i, 0, 1));
          });
          joint.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          ctr.set(["1", "0", "1024"]);
        }
      };
    });

  /* ============ scene 2 — masking + quantizer ============ */
  step("Mask 10-frame spans in the spectrogram; the quantizer codes the CLEAN input in parallel.",
    "Contrastive stack reads the masked input; quantizer reads the unmasked input and mints token IDs",
    function (g) {
      TX(g, 60, 122, "log-mel frames (after 4× conv subsampling)", { "font-size": 14, fill: C.sub });
      var cells = [], i;
      for (i = 0; i < 16; i++) {
        var masked = i >= 6 && i <= 10;
        cells.push(S("rect", {
          x: 60 + i * 52, y: 136, width: 44, height: 30, rx: 5,
          fill: masked ? "#2a1620" : "#141b23", stroke: masked ? C.red : C.line, "stroke-width": 1.5
        }, g));
        if (masked) TX(g, 82 + i * 52, 156, "?", { "font-size": 15, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      }
      TX(g, 60 + 8 * 52, 190, "masked span: 10 frames, start prob 0.065", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      var pL = box(g, 90, 226, 240, 42, C.blue, "linear + N Conformer blocks", 13);
      var pR = box(g, 560, 226, 240, 42, C.orange, "quantizer (1024-entry book)", 13);
      arrow(g, 210, 166, 210, 226, C.blue);
      arrow(g, 680, 166, 680, 226, C.orange);
      var oL = box(g, 90, 306, 240, 38, C.blue, "context vectors (all frames)", 13);
      var oR = S("g", {}, g);
      var chips = [], labels = ["c7", "c1", "c42", "c17", "c0"];
      for (i = 0; i < 5; i++) {
        chips.push(S("rect", { x: 560 + i * 50, y: 306, width: 42, height: 38, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, oR));
        TX(oR, 581 + i * 50, 330, labels[i], { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      }
      TX(oR, 830, 330, "token IDs", { "font-size": 14, fill: C.teal });
      arrow(g, 210, 268, 210, 306, C.blue);
      arrow(g, 680, 268, 680, 306, C.orange);
      TX(g, 480, 386, "targets for MLM come from the quantizer — not from clusters, not from labels",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "length reduction (stride 2×2 twice)" },
        { x: 480, c: C.red, label: "masked span (frames)" },
        { x: 760, c: C.orange, label: "span-start probability" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < 16; k++) cells[k].setAttribute("opacity", clamp(e * 2 - k / 24, 0, 1));
          var pe = clamp(e * 2 - 0.5, 0, 1);
          [pL, pR, oL].forEach(function (n) { n.setAttribute("opacity", pe); });
          oR.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          ctr.set(["4×", "10", "0.065"]);
        }
      };
    });
  /* ============ scene 3 — the contrastive multiple choice ============ */
  step("Contrastive task: at a masked frame, find the true quantized vector among K distractors.",
    "Softmax over similarity scores c·q; the diversity term (α = 0.1) keeps all 1024 codes alive",
    function (g) {
      var ct = S("circle", { cx: 110, cy: 210, r: 26, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 110, 217, "cₜ", { "font-size": 20, fill: C.blue, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 100, 150, "context vector", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 100, 168, "at masked step t", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var rows = [
        { lab: "qₜ  (true)", score: 2.0, c: C.teal },
        { lab: "q̃₁", score: 1.0, c: C.dim },
        { lab: "q̃₂", score: 0.0, c: C.dim },
        { lab: "q̃₃", score: -1.0, c: C.dim }
      ];
      var bars = [], texts = [];
      rows.forEach(function (r, i) {
        var y = 150 + i * 52;
        TX(g, 200, y + 22, r.lab, { "font-size": 15, fill: r.c, "font-weight": 700 });
        bars.push(S("rect", { x: 280, y: y, width: 0, height: 30, rx: 6, fill: "#141b23", stroke: r.c, "stroke-width": 1.6 }, g));
        texts.push(TX(g, 280 + 8 + r.score * 60, y + 21, "score " + r.score.toFixed(1), { "font-size": 14, fill: r.c, opacity: 0 }));
        arrow(g, 136, 200, 190, y + 15, C.blue);
      });
      var res = TX(g, 640, 190, "p(true) = e^2.0 / Σ e^s", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      var res2 = TX(g, 640, 222, "= 7.39 / 11.48 = 0.64", { "font-size": 18, fill: C.teal, "font-weight": 800 });
      var res3 = TX(g, 640, 254, "loss = −log 0.64 = 0.45", { "font-size": 16, fill: C.sub });
      var note = TX(g, 640, 300, "distractors: quantized vectors of other", { "font-size": 13, fill: C.dim });
      var note2 = TX(g, 640, 318, "masked steps of the SAME utterance", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "P(true code) at start" },
        { x: 480, c: C.orange, label: "contrastive loss −log p" },
        { x: 720, c: C.violet, label: "diversity weight α" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < 4; k++) {
            var w = clamp(e * 2 - k * 0.12, 0, 1) * (40 + rows[k].score * 60 + 60);
            bars[k].setAttribute("width", Math.max(0, w));
            texts[k].setAttribute("x", 280 + w + 10);
            texts[k].setAttribute("opacity", clamp(e * 2 - k * 0.12 - 0.5, 0, 1));
          }
          var re = clamp(e * 2 - 0.8, 0, 1);
          [res, res2, res3, note, note2].forEach(function (n) { n.setAttribute("opacity", re); });
          ctr.set(["0.64", "0.44", "0.1"]);
        }
      };
    });

  /* ============ scene 4 — the MLM guess ============ */
  step("MLM module: predict the quantizer's token ID at masked frames from context — like BERT.",
    "Softmax over the 1024-code book on top of the M-block stack; cross-entropy only at masked positions",
    function (g) {
      var mk = box(g, 60, 180, 120, 44, C.red, "masked frame", 13);
      TX(g, 120, 250, "?", { "font-size": 22, fill: C.red, "text-anchor": "middle", "font-weight": 800 });
      var st = box(g, 240, 180, 200, 44, C.blue, "M Conformer blocks", 14);
      arrow(g, 180, 202, 240, 202, C.blue);
      var sm = box(g, 500, 180, 130, 44, C.violet, "softmax", 14);
      arrow(g, 440, 202, 500, 202, C.violet);
      TX(g, 560, 122, "over the 1024-code book", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var chips = [], target = 7, i;
      for (i = 0; i < 12; i++) {
        var cx = 500 + (i % 6) * 72, cy = 260 + Math.floor(i / 6) * 52;
        chips.push(S("rect", { x: cx, y: cy, width: 60, height: 38, rx: 6, fill: "#141b23", stroke: i === target ? C.teal : C.line, "stroke-width": i === target ? 2.4 : 1.4 }, g));
        TX(g, cx + 30, cy + 24, "c" + (i * 83 % 100), { "font-size": 13, fill: i === target ? C.teal : C.dim, "text-anchor": "middle" });
      }
      arrow(g, 630, 202, 660, 258, C.teal);
      TX(g, 790, 242, "targets: quantizer token IDs", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      var ce = TX(g, 60, 310, "L_m = cross-entropy at masked positions only", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "codebook entries" },
        { x: 480, c: C.blue, label: "MLM layers (XXL)" },
        { x: 720, c: C.violet, label: "loss weights β, γ" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          [mk, st, sm].forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 2.4 - i * 0.4, 0, 1)); });
          chips.forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 2 - 0.4 - i * 0.02, 0, 1)); });
          ce.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          ctr.set(["1024", "30", "1 + 1"]);
        }
      };
    });

  /* ============ scene 5 — the collapse ablation ============ */
  step("Drop the contrastive module and MLM cheats: one universal code, 100% accuracy, nothing learned.",
    "Blue = no contrastive module; orange = w2v-BERT XL. Curves from Figure 2 (first 300k steps)",
    function (g) {
      function panel(x0, title, ylab) {
        TX(g, x0 + 170, 122, title, { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
        S("line", { x1: x0, y1: 360, x2: x0 + 340, y2: 360, stroke: C.line, "stroke-width": 1.4 }, g);
        S("line", { x1: x0, y1: 140, x2: x0, y2: 360, stroke: C.line, "stroke-width": 1.4 }, g);
        TX(g, x0 - 8, 150, "1.0", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
        TX(g, x0 - 8, 364, "0", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
        TX(g, x0 + 170, 380, ylab, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      panel(70, "MLM training accuracy", "steps → 300k");
      panel(530, "training diversity loss", "steps → 300k");
      var clipA = S("clipPath", { id: "wa-clipA" }, g);
      var rA = S("rect", { x: 70, y: 130, width: 0, height: 240 }, clipA);
      var clipB = S("clipPath", { id: "wa-clipB" }, g);
      var rB = S("rect", { x: 530, y: 130, width: 0, height: 240 }, clipB);
      function curve(x0, pts, color, clip) {
        var d = "M" + pts.map(function (p) { return (x0 + p[0]) + " " + p[1]; }).join(" L");
        var p = S("path", { d: d, fill: "none", stroke: color, "stroke-width": 2.4, "clip-path": "url(#" + clip + ")" }, g);
        return p;
      }
      /* accuracy: y = 360 - v*220 */
      curve(70, [[0, 360], [30, 360], [40, 140], [340, 140]], C.blue, "wa-clipA");
      curve(70, [[0, 360], [60, 315], [160, 292], [340, 283]], C.orange, "wa-clipA");
      /* diversity: y = 360 - v*220 */
      curve(530, [[0, 360], [30, 360], [40, 140], [340, 140]], C.blue, "wa-clipB");
      curve(530, [[0, 300], [40, 262], [340, 252]], C.orange, "wa-clipB");
      TX(g, 250, 165, "100% in ~20k steps", { "font-size": 13, fill: C.blue });
      TX(g, 250, 340, "learns to ≈35%", { "font-size": 13, fill: C.orange });
      TX(g, 710, 165, "collapse: one code", { "font-size": 13, fill: C.blue });
      TX(g, 710, 330, "healthy: many codes", { "font-size": 13, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "cheat accuracy (blue)" },
        { x: 480, c: C.orange, label: "real accuracy (orange)" },
        { x: 720, c: C.red, label: "codes used when collapsed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          rA.setAttribute("width", 340 * clamp(e * 1.4, 0, 1));
          rB.setAttribute("width", 340 * clamp(e * 1.4 - 0.15, 0, 1));
          ctr.set(["100%", "≈35%", "1 code"]);
        }
      };
    });
  /* ============ scene 6 — the headline results ============ */
  step("Headline: best LibriSpeech WER of any self-trained model — and 30% relative WER gain on voice search.",
    "Left: Table 2 (960h LibriSpeech, no LM, test / test-other). Right: Table 4 (Google voice search WER)",
    function (g) {
      var baseY = 380, maxH = 200;
      TX(g, 250, 122, "LibriSpeech test-other WER (%) — no LM", { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      S("line", { x1: 60, y1: baseY, x2: 450, y2: baseY, stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 250, 144, "28–38% relative WER cut vs wav2vec 2.0 (no LM)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var rows = [
        { lab: "wav2vec 2.0", v: 4.5, c: C.dim },
        { lab: "HuBERT-XL", v: 2.9, c: C.dim },
        { lab: "Conf-XXL", v: 3.3, c: C.dim },
        { lab: "BERT XL", v: 2.9, c: C.orange },
        { lab: "BERT XXL", v: 2.8, c: C.teal }
      ];
      var barsL = [], labsL = [];
      rows.forEach(function (r, i) {
        var x = 80 + i * 74;
        barsL.push(S("rect", { x: x, y: baseY, width: 54, height: 0, rx: 5, fill: r.c, opacity: 0.9 }, g));
        var lab = TX(g, x + 27, baseY - 8, String(r.v.toFixed(1)), { "font-size": 15, fill: r.c, "text-anchor": "middle", "font-weight": 800 });
        labsL.push(lab);
        TX(g, x + 27, baseY + 20, r.lab, { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      });
      /* right panel: voice search */
      TX(g, 700, 122, "Voice search WER — Google", { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      S("line", { x1: 510, y1: baseY, x2: 900, y2: baseY, stroke: C.line, "stroke-width": 1.4 }, g);
      var rows2 = [
        { lab: "Conformer", v: 10.7, c: C.dim },
        { lab: "w2v-Conf-XL", v: 10.8, c: C.dim },
        { lab: "tuned baseline", v: 8.9, c: C.dim },
        { lab: "w2v-BERT XL", v: 6.2, c: C.teal, star: true }
      ];
      var barsR = [], labsR = [], star = null;
      rows2.forEach(function (r, i) {
        var x = 530 + i * 92;
        barsR.push(S("rect", { x: x, y: baseY, width: 60, height: 0, rx: 5, fill: r.c, opacity: 0.9 }, g));
        labsR.push({ el: TX(g, x + 30, baseY - 8, String(r.v.toFixed(1)), { "font-size": 15, fill: r.c, "text-anchor": "middle", "font-weight": 800 }), v: r.v });
        TX(g, x + 30, baseY + 20, r.lab, { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
        if (r.star) star = TX(g, x + 30, 246, "★ −30% rel.", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "test-other WER (XXL +ST)" },
        { x: 480, c: C.blue, label: "rel. gain, voice search" },
        { x: 720, c: C.orange, label: "XL voice-search WER" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 5; i++) {
            var hL = clamp(e * 1.6 - i * 0.08, 0, 1) * (rows[i].v / 5) * maxH;
            barsL[i].setAttribute("height", hL);
            barsL[i].setAttribute("y", baseY - hL);
            labsL[i].setAttribute("y", baseY - hL - 8);
          }
          for (i = 0; i < 4; i++) {
            var hR = clamp(e * 1.6 - i * 0.08, 0, 1) * (rows2[i].v / 12) * maxH;
            barsR[i].setAttribute("height", hR);
            barsR[i].setAttribute("y", baseY - hR);
            labsR[i].el.setAttribute("y", baseY - hR - 8);
          }
          if (star) star.setAttribute("opacity", clamp(e * 1.6 - 0.3, 0, 1));
          ctr.set(["1.4 / 2.5", "30%", "6.2"]);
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
    TX(svg, 40, 54, "w2v-BERT: contrast + MLM in one loss", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A learned quantizer mints 1024 speech codes; a second stack guesses them at masked frames.",
      { "font-size": 17, fill: C.sub });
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