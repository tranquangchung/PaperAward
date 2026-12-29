/* Comparative Layer-Wise Analysis of SSL Speech Models (ICASSP 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/layerwise-ssl-icassp2023.js"></script>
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

  /* ---------- palette (dark card, shared with site style) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc"
  };

  /* ---------- schematic layer-wise CCA curves (shapes follow Figs. 1-4) ---------- */
  var NL = 13;                                   /* layer 0 (CNN) .. layer 12 */
  /* contrastive: autoencoder pattern, dips in the middle (Fig. 1) */
  var CURVE_CONTRAST = [0.88, 0.80, 0.58, 0.42, 0.36, 0.38, 0.44, 0.52, 0.62, 0.74, 0.84, 0.90, 0.92];
  /* discrete-unit models: weaker autoencoder pattern, info drifts up (Fig. 1/3) */
  var CURVE_DISCRETE = [0.60, 0.52, 0.44, 0.42, 0.44, 0.48, 0.53, 0.58, 0.64, 0.70, 0.76, 0.82, 0.86];
  /* random init: nearly flat, tiny architectural bump at layer 0 */
  var CURVE_RAND = [0.30, 0.20, 0.17, 0.16, 0.16, 0.17, 0.16, 0.16, 0.17, 0.16, 0.17, 0.16, 0.16];
  /* CCA-phone: contrastive peaks mid (Fig. 3), discrete peaks higher */
  var PHONE_CONTRAST = [0.20, 0.34, 0.48, 0.58, 0.62, 0.63, 0.60, 0.54, 0.46, 0.38, 0.32, 0.30, 0.31];
  var PHONE_DISCRETE = [0.22, 0.30, 0.36, 0.40, 0.44, 0.48, 0.53, 0.58, 0.62, 0.66, 0.68, 0.66, 0.62];

  var PX0 = 90, PX1 = 900, PY0 = 150, PY1 = 350; /* plot box */
  function px(i) { return PX0 + (PX1 - PX0) * i / (NL - 1); }
  function py(v) { return PY1 - (PY1 - PY0) * v; }
  function curveD(vals) {
    var d = "", i;
    for (i = 0; i < NL; i++) d += (i === 0 ? "M" : "L") + px(i).toFixed(1) + " " + py(vals[i]).toFixed(1);
    return d;
  }
  function plotAxes(g) {
    S("line", { x1: PX0, y1: PY1, x2: PX1, y2: PY1, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: PX0, y1: PY0 - 12, x2: PX0, y2: PY1, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, PX0 - 12, py(1) + 5, "1.0", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
    TX(g, PX0 - 12, py(0.5) + 5, "0.5", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
    TX(g, PX0 - 12, py(0) + 5, "0", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
    TX(g, PX0, PY1 + 26, "layer 0 (CNN)", { "font-size": 14, fill: C.dim });
    TX(g, PX1, PY1 + 26, "top layer", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
    TX(g, PX0 - 56, (PY0 + PY1) / 2, "CCA", { "font-size": 15, fill: C.sub, transform: "rotate(-90 " + (PX0 - 56) + " " + ((PY0 + PY1) / 2) + ")" });
  }
  function animPath(path, frac) {
    var L = path.getTotalLength();
    path.setAttribute("stroke-dasharray", L);
    path.setAttribute("stroke-dashoffset", L * (1 - clamp(frac, 0, 1)));
  }
  function legend(parent, items, y) {
    var x = 90, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("line", { x1: x, y1: y - 5, x2: x + 22, y2: y - 5, stroke: it.c, "stroke-width": 3 }, parent);
      var t = TX(parent, x + 30, y, it.label, { "font-size": 15 });
      x += 30 + it.label.length * 7.8 + 26;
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the question: which layer? ============ */
  step("11 pre-trained speech models, one question: which layer should downstream tasks use?",
    "wav2vec 2.0, XLSR-53, HuBERT, WavLM, AV-HuBERT, FaST-VGS+ and more — all frozen, layer by layer",
    function (g) {
      /* vertical stack of layers for one model */
      var x = 120, y0 = 140, lh = 22, i;
      TX(g, x, y0 - 14, "one model (e.g. wav2vec 2.0)", { "font-size": 16, fill: C.sub });
      var rects = [], labs = [];
      for (i = 0; i < 12; i++) {
        var isTop = i === 11;
        rects.push(S("rect", {
          x: x, y: y0 + (11 - i) * (lh + 4), width: 250, height: lh, rx: 5,
          fill: "#1a222c", stroke: C.line, "stroke-width": 1
        }, g));
        labs.push(TX(g, x + 12, y0 + (11 - i) * (lh + 4) + 16, "layer " + i, { "font-size": 14, fill: C.dim }));
      }
      /* highlight one mid layer with a question mark */
      var mid = rects[8];
      mid.setAttribute("fill", "#12314a");
      mid.setAttribute("stroke", C.blue);
      mid.setAttribute("stroke-width", 2);
      var qm = TX(g, x + 280, y0 + (11 - 8) * (lh + 4) + 24, "?  acoustic? phones? words?", { "font-size": 17, fill: C.blue });
      TX(g, x, y0 + 12 * (lh + 4) + 12, "layer 0 = CNN feature encoder; transformer layers above", { "font-size": 14, fill: C.dim });
      /* right: model zoo */
      TX(g, 520, 150, "the zoo (frozen)", { "font-size": 16, fill: C.sub });
      var models = [
        ["wav2vec 2.0 small / large", C.teal],
        ["XLSR-53 (53 languages)", C.teal],
        ["FaST-VGS / FaST-VGS+", C.teal],
        ["HuBERT small / large", C.orange],
        ["WavLM small / large", C.orange],
        ["AV-HuBERT (audio-video)", C.orange],
        ["random-init baseline", C.dim]
      ];
      var mEl = [];
      for (i = 0; i < models.length; i++) {
        S("rect", { x: 520, y: 166 + i * 30, width: 14, height: 14, rx: 3, fill: models[i][1], opacity: 0 }, g);
        mEl.push(TX(g, 544, 178 + i * 30, models[i][0], { "font-size": 15, opacity: 0 }));
      }
      TX(g, 520, 396, "contrastive family (teal) vs discrete-unit family (orange)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "models analyzed" },
        { x: 480, c: C.teal, label: "pre-training families" },
        { x: 780, c: C.orange, label: "CCA views per layer" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < models.length; i2++) {
            var on = clamp(e * (models.length + 1) - i2, 0, 1);
            mEl[i2].setAttribute("opacity", on);
            mEl[i2].previousSibling.setAttribute("opacity", on);
          }
          ctr.set(["11", "2", "3"]);
        }
      };
    });

  /* ============ scene 2 — the tool: PWCCA per layer ============ */
  step("Probe each layer with CCA against three views, summarized by projection-weighted CCA.",
    "v₁, w₁ = argmax corr(vᵀX, wᵀY); regularized with εx, εy; 9-fold split average per score",
    function (g) {
      /* left: layer reps */
      S("rect", { x: 70, y: 200, width: 190, height: 64, rx: 8, fill: "#12314a", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 165, 226, "one layer's reps", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      TX(g, 165, 248, "X  (frozen, n×d₁)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      /* middle: three views */
      var views = [
        ["80-dim mel spectrogram", "how acoustic?", C.teal],
        ["39 phone one-hots", "how phonetic?", C.orange],
        ["500 word one-hots", "how semantic?", C.purple]
      ];
      var vEls = [], i;
      for (i = 0; i < 3; i++) {
        var y = 150 + i * 74;
        vEls.push(S("rect", { x: 400, y: y, width: 230, height: 56, rx: 8, fill: "#1a222c", stroke: views[i][2], "stroke-width": 1.5 }, g));
        TX(g, 515, y + 24, views[i][0], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        TX(g, 515, y + 44, views[i][1], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      /* arrows in */
      var arrows = [];
      for (i = 0; i < 3; i++) {
        var ty = 178 + i * 74;
        arrows.push(S("path", {
          d: "M260 " + (232 - i * 10) + " C320 " + (232 - i * 10) + " 330 " + ty + " 398 " + ty,
          fill: "none", stroke: views[i][2], "stroke-width": 1.8
        }, g));
        arrows.push(S("path", {
          d: "M632 " + (178 + i * 74) + " C700 " + (178 + i * 74) + " 700 232 766 232",
          fill: "none", stroke: views[i][2], "stroke-width": 1.8
        }, g));
      }
      /* right: CCA box + score */
      S("rect", { x: 768, y: 200, width: 130, height: 64, rx: 8, fill: "#1a222c", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 833, 226, "PWCCA", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 833, 248, "score in [0, 1]", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var score = TX(g, 480, 372, "one score per (layer, view) — repeat for every layer", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "views compared" },
        { x: 480, c: C.orange, label: "folds averaged per score" },
        { x: 780, c: C.blue, label: "layer reps per model" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < arrows.length; i2++) {
            var L = arrows[i2].getTotalLength();
            arrows[i2].setAttribute("stroke-dasharray", L);
            arrows[i2].setAttribute("stroke-dashoffset", L * (1 - clamp(e * 1.6 - i2 * 0.08, 0, 1)));
          }
          score.setAttribute("opacity", clamp(e * 1.6 - 0.6, 0, 1));
          ctr.set(["3", "9", "every layer"]);
        }
      };
    });

  /* ============ scene 3 — CCA-mel: the autoencoder pattern ============ */
  step("CCA with mel: contrastive models look like autoencoders — signal at the ends, dip in the middle.",
    "first/last layers track the input signal (high CCA-mel); mid layers compress — random-init stays flat",
    function (g) {
      plotAxes(g);
      legend(g, [
        { c: C.teal, label: "contrastive family" },
        { c: C.orange, label: "discrete-unit family" },
        { c: C.dim, label: "random init" }
      ], 128);
      var p1 = S("path", { d: curveD(CURVE_CONTRAST), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var p2 = S("path", { d: curveD(CURVE_DISCRETE), fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var p3 = S("path", { d: curveD(CURVE_RAND), fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      var dip = TX(g, px(4), py(0.27), "mid-layer dip", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var bump = TX(g, px(0) + 8, py(0.30) - 12, "tiny CNN bump", { "font-size": 14, fill: C.dim });
      var note = TX(g, 480, 398, "shapes are schematic redraws of Figs. 1-4; relative positions are what matters",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "CCA range" },
        { x: 480, c: C.orange, label: "contrastive shape" },
        { x: 780, c: C.blue, label: "schematic source" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          animPath(p1, clamp(e * 1.3, 0, 1));
          animPath(p2, clamp(e * 1.3 - 0.15, 0, 1));
          animPath(p3, clamp(e * 1.3 - 0.3, 0, 1));
          dip.setAttribute("opacity", clamp(e * 1.5 - 0.8, 0, 1));
          bump.setAttribute("opacity", clamp(e * 1.5 - 0.9, 0, 1));
          note.setAttribute("opacity", clamp(e * 1.5 - 0.6, 0, 1));
          ctr.set(["[0,1]", "dip+ends", "Figs 1-4"]);
        }
      };
    });

  /* ============ scene 4 — CCA-phone: where do phones live? ============ */
  step("CCA with phone labels: the two families peak at different depths.",
    "contrastive models peak in the middle; discrete-unit models peak higher — objective, not architecture, sets the shape",
    function (g) {
      plotAxes(g);
      legend(g, [
        { c: C.teal, label: "contrastive family" },
        { c: C.orange, label: "discrete-unit family" }
      ], 128);
      var p1 = S("path", { d: curveD(PHONE_CONTRAST), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var p2 = S("path", { d: curveD(PHONE_DISCRETE), fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      /* peak markers */
      var pi1 = 5, pi2 = 10;
      var d1 = S("circle", { cx: px(pi1), cy: py(PHONE_CONTRAST[pi1]), r: 7, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var d2 = S("circle", { cx: px(pi2), cy: py(PHONE_DISCRETE[pi2]), r: 7, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      var l1 = TX(g, px(pi1) - 6, py(PHONE_CONTRAST[pi1]) - 18, "phonetic peak: mid layers", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var l2 = TX(g, px(pi2) + 10, py(PHONE_DISCRETE[pi2]) - 18, "peak: higher", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      var note = TX(g, 480, 398, "CCA-phone and CCA-word follow the same family pattern (Figs. 3-4); CCA-mel is the odd one out",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "labels per segment" },
        { x: 480, c: C.orange, label: "phone inventory" },
        { x: 780, c: C.blue, label: "word inventory" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          animPath(p1, clamp(e * 1.4, 0, 1));
          animPath(p2, clamp(e * 1.4 - 0.2, 0, 1));
          d1.setAttribute("opacity", clamp(e * 1.6 - 0.9, 0, 1));
          l1.setAttribute("opacity", clamp(e * 1.6 - 1.0, 0, 1));
          d2.setAttribute("opacity", clamp(e * 1.6 - 1.2, 0, 1));
          l2.setAttribute("opacity", clamp(e * 1.6 - 1.3, 0, 1));
          note.setAttribute("opacity", clamp(e * 1.5 - 0.6, 0, 1));
          ctr.set(["7 000", "39", "500"]);
        }
      };
    });

  /* ============ scene 5 — can a blind probe pick the layer? ============ */
  step("Yes: CCA-word ranks layers better than the models' own learned layer weights.",
    "Spearman ρ across ten (task, model) pairs: 0.90 for CCA-word vs 0.66 for learned layer-weights (Fig. 5)",
    function (g) {
      TX(g, 90, 160, "rank correlation with downstream task performance", { "font-size": 16, fill: C.sub });
      /* horizontal bars */
      var rows = [
        { label: "CCA-word score → task rank", v: 0.90, c: C.teal, note: "semantic tasks: best layer in CCA-word top-3" },
        { label: "learned layer-weights → task rank", v: 0.66, c: C.red, note: "attention weights miss acoustic-task layers" },
        { label: "CCA-phone / CCA-mel", v: 0.72, c: C.dim, note: "ASR & PR land in top-6 of ALL three views" }
      ];
      var bx = 420, bw = 420, by0 = 190, bh = 40, gap = 66, i;
      var bars = [], vals = [], notes = [];
      for (i = 0; i < rows.length; i++) {
        TX(g, 90, by0 + i * gap + 26, rows[i].label, { "font-size": 15, fill: C.ink });
        S("rect", { x: bx, y: by0 + i * gap, width: bw, height: bh, rx: 6, fill: "#161d26" }, g);
        bars.push(S("rect", { x: bx, y: by0 + i * gap, width: 0, height: bh, rx: 6, fill: rows[i].c, opacity: 0.85 }, g));
        vals.push(TX(g, bx + 8, by0 + i * gap + 27, "", { "font-size": 17, fill: C.ink, "font-weight": 700 }));
        notes.push(TX(g, 90, by0 + i * gap + 50, rows[i].note, { "font-size": 13, fill: C.dim }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "CCA-word ρ" },
        { x: 480, c: C.red, label: "layer-weights ρ" },
        { x: 780, c: C.blue, label: "(task, model) pairs" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < rows.length; i2++) {
            var f = clamp(e * 1.5 - i2 * 0.25, 0, 1);
            bars[i2].setAttribute("width", bw * rows[i2].v * f);
            vals[i2].textContent = rows[i2].v.toFixed(2);
            vals[i2].setAttribute("opacity", f);
            notes[i2].setAttribute("opacity", clamp(f * 1.3 - 0.3, 0, 1));
          }
          ctr.set(["0.90", "0.66", "10"]);
        }
      };
    });

  /* ============ scene 6 — headline: one layer beats the average ============ */
  step("Payoff: for W2V2-small, HuBERT-small and HuBERT-large, the single best layer beats using all layers by 4-9% relative.",
    "Fig. 7: ASR gains at wav2vec 2.0-small T9, HuBERT-small T10, wav2vec 2.0-large T15, HuBERT-large T21",
    function (g) {
      TX(g, 90, 160, "relative ASR error reduction of best single layer vs all-layer average", { "font-size": 16, fill: C.sub });
      /* vertical bars, 12 px per % */
      var rows = [
        { label: "wav2vec 2.0", sub: "small · layer 9", v: 4, c: C.teal },
        { label: "HuBERT", sub: "small · layer 10", v: 5, c: C.orange },
        { label: "wav2vec 2.0", sub: "large · layer 15", v: 7, c: C.teal },
        { label: "HuBERT", sub: "large · layer 21", v: 9, c: C.orange }
      ];
      var bw = 96, gap = 112, bx0 = 140, base = 360, pxpc = 12, i;
      var bars = [], labs = [];
      for (i = 0; i < rows.length; i++) {
        var x = bx0 + i * gap;
        S("rect", { x: x, y: base, width: bw, height: 0, rx: 5, fill: rows[i].c, opacity: 0.85 }, g);
        bars.push(g.lastChild);
        labs.push(TX(g, x + bw / 2, base - 10, "", { "font-size": 17, fill: C.ink, "font-weight": 700, "text-anchor": "middle" }));
        TX(g, x + bw / 2, base + 24, rows[i].label, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + bw / 2, base + 42, rows[i].sub, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 130, y1: base, x2: 585, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      /* side facts */
      TX(g, 620, 190, "semantic tasks (PR, IC, SLURP):", { "font-size": 15, fill: C.sub });
      TX(g, 620, 214, "best layers cluster in T7-T22,", { "font-size": 14, fill: C.dim });
      TX(g, 620, 234, "and CCA-word ranks them top-3.", { "font-size": 14, fill: C.dim });
      TX(g, 620, 274, "Caution: high CCA-phone at the", { "font-size": 14, fill: C.dim });
      TX(g, 620, 294, "top is not enough — wav2vec 2.0-large", { "font-size": 14, fill: C.dim });
      TX(g, 620, 314, "layers 22/24 fail ASR despite it.", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ASR gain: small models" },
        { x: 480, c: C.orange, label: "ASR gain: large models" },
        { x: 780, c: C.blue, label: "extra layers needed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < rows.length; i2++) {
            var f = clamp(e * 1.5 - i2 * 0.22, 0, 1);
            var h = rows[i2].v * pxpc * f;
            bars[i2].setAttribute("height", h);
            bars[i2].setAttribute("y", base - h);
            labs[i2].textContent = "+" + rows[i2].v + "%";
            labs[i2].setAttribute("y", base - h - 10);
            labs[i2].setAttribute("opacity", f);
          }
          ctr.set(["4-5%", "7-9%", "0"]);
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
    TX(svg, 40, 54, "Where do speech models keep the information?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Layer-wise CCA over 11 self-supervised speech models: pick the layer, gain 4-9% ASR.",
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