/* Emotion Recognition from Speech Using Wav2vec 2.0 Embeddings (Interspeech 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/w2v2-emotion-interspeech2021.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }

  /* ---------- scene 1: emotion datasets are tiny ---------- */
  step("SER datasets are small: IEMOCAP has 10 speakers (~12 h of dyadic dialogues), RAVDESS 24 actors reading two sentences. DNNs transformed ASR and speaker recognition, but emotion gains stayed limited — the bottleneck is data. The fix: freeze an encoder pretrained on hours of unlabeled speech, and train only a tiny head on the emotion labels.",
    "The data problem in SER",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 110, 420, 300, "The datasets", C.orange);
      wave(g1, 90, 150, 360, 46, C.orange, 3.1, 2);
      TX(g1, 90, 232, "IEMOCAP: 10 speakers, ~12 h", { "font-size": 15, fill: C.sub });
      TX(g1, 90, 258, "RAVDESS: 24 actors, 2 sentences", { "font-size": 15, fill: C.sub });
      TX(g1, 90, 284, "4 classes (IEMOCAP), 7 (RAVDESS)", { "font-size": 15, fill: C.sub });
      TX(g1, 90, 330, "a few dozen speakers total —", { "font-size": 13.5, fill: C.dim });
      TX(g1, 90, 352, "far too little to train a DNN", { "font-size": 13.5, fill: C.dim });
      TX(g1, 90, 374, "without overfitting", { "font-size": 13.5, fill: C.dim });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 520, 110, 380, 300, "The modeling gap", C.teal);
      TX(g2, 540, 172, "DNNs crushed ASR + speaker ID", { "font-size": 14.5, fill: C.sub });
      TX(g2, 540, 198, "Emotion: gains stayed limited", { "font-size": 14.5, fill: C.sub });
      TX(g2, 540, 236, "Bottleneck = data, not models", { "font-size": 14.5, fill: C.ink });
      arrow(g2, 560, 260, 560, 292, C.teal);
      TX(g2, 580, 312, "Freeze a self-supervised encoder", { "font-size": 14.5, fill: C.teal });
      TX(g2, 580, 336, "trained on 960 h+ unlabeled speech;", { "font-size": 13, fill: C.dim });
      TX(g2, 580, 356, "train only the tiny downstream head", { "font-size": 13, fill: C.dim });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.4));
        g2.setAttribute("opacity", ease((t - 0.4) / 0.45));
      };
    });

  /* ---------- scene 2: the frozen wav2vec 2.0 ---------- */
  step("Two released wav2vec 2.0 base checkpoints are compared: Wav2vec2-PT (pretrained only with the self-supervised masked-contrastive task) and Wav2vec2-FT (further finetuned for ASR on 960 h of LibriSpeech with CTC). Pretraining masks local-encoder frames and trains the transformer to reproduce the quantized target — sampled from 2 codebooks of 320 entries — using distractors from the same utterance. Both models stay frozen: they are pure feature extractors.",
    "Freeze wav2vec 2.0, keep both checkpoints",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      box(g1, 60, 130, 120, 56, "raw speech", C.ink, 13.5);
      box(g1, 220, 130, 180, 56, "local encoder (conv)", C.blue, 13.5);
      TX(g1, 292, 210, "20 ms stride, 25 ms field", { "font-size": 12, fill: C.dim });
      box(g1, 450, 130, 200, 56, "transformer x 12", C.purple, 13.5);
      TX(g1, 550, 204, "8 heads, sees whole utterance", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      box(g1, 700, 130, 190, 56, "contextualized out", C.teal, 13.5);
      arrow(g1, 180, 158, 220, 158, C.dim);
      arrow(g1, 400, 158, 450, 158, C.dim);
      arrow(g1, 650, 158, 700, 158, C.dim);

      var g2 = S("g", { opacity: 0 }, g);
      box(g2, 220, 240, 180, 52, "quantization module", C.orange, 13);
      TX(g2, 310, 310, "2 codebooks x 320 entries", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g2, 310, 328, "(Gumbel-Softmax)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      arrow(g2, 260, 186, 260, 240, C.orange);
      TX(g2, 440, 258, "masked SSL: predict the quantized target", { "font-size": 13.5, fill: C.sub });
      TX(g2, 440, 278, "at masked frames — softmax vs distractors", { "font-size": 13.5, fill: C.sub });
      TX(g2, 440, 298, "sampled from the same utterance", { "font-size": 13.5, fill: C.dim });

      var g3 = S("g", { opacity: 0 }, g);
      box(g3, 60, 360, 250, 56, "Wav2vec2-PT: SSL only", C.teal, 14);
      box(g3, 350, 360, 300, 56, "Wav2vec2-FT: + 960 h ASR (CTC)", C.orange, 14);
      TX(g3, 690, 380, "base model, 768-d —", { "font-size": 13.5, fill: C.purple });
      TX(g3, 690, 400, "both FROZEN", { "font-size": 14, "font-weight": 700, fill: C.purple });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        g2.setAttribute("opacity", ease((t - 0.3) / 0.35));
        g3.setAttribute("opacity", ease((t - 0.6) / 0.3));
      };
    });

  /* ---------- scene 3: one feature from 13 layers ---------- */
  step("The core trick: collect activations from all 13 output points — local encoder (f0) plus 12 transformer blocks (f1..f12) — and mix them with a trainable weighted average, alpha initialized at 1.0 and learned jointly with the head (ELMo-style). The head is deliberately tiny: two 128-unit pointwise conv layers with ReLU and dropout 0.2, global average pooling, softmax. A Fusion variant concatenates an eGeMAPS branch before the second dense layer.",
    "Mix all 13 layers, train a tiny head",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 110, 400, 330, "Weighted layer mix", C.teal);
      var prof = [0.30, 0.38, 0.48, 0.68, 0.82, 0.86, 0.84, 0.78, 0.70, 0.58, 0.46, 0.38, 0.50];
      var bars = [], i;
      for (i = 0; i < 13; i++) {
        var x = 92 + i * 27, h = prof[i] * 150;
        bars.push({ el: S("rect", { x: x, y: 300, width: 17, height: 0, rx: 3, fill: i === 0 ? C.dim : (prof[i] > 0.7 ? C.teal : C.blue) }, g1), h: h });
        TX(g1, 100 + i * 27, 318, i === 12 ? "f12" : "f" + i, { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g1, 92, 358, "f = (sum a_i * f_i) / (sum a_i)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g1, 92, 384, "a_i init 1.0 — learned with the head", { "font-size": 13, fill: C.sub });
      TX(g1, 92, 404, "teal = layers the model ends up weighting most", { "font-size": 12, fill: C.dim });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 500, 110, 400, 330, "Tiny trainable head", C.blue);
      box(g2, 540, 160, 320, 44, "Conv1D 128 + ReLU + drop 0.2", C.blue, 13.5);
      arrow(g2, 700, 204, 700, 226, C.dim);
      box(g2, 540, 226, 320, 44, "Conv1D 128 + ReLU + drop 0.2", C.blue, 13.5);
      arrow(g2, 700, 270, 700, 292, C.dim);
      box(g2, 540, 292, 320, 44, "global average pooling -> 128-d", C.purple, 13.5);
      arrow(g2, 700, 336, 700, 358, C.dim);
      box(g2, 540, 358, 320, 44, "softmax: anger/happy/sad/neutral", C.teal, 13.5);
      TX(g2, 540, 424, "Fusion variant: + eGeMAPS branch", { "font-size": 12.5, fill: C.dim });
      arrow(g, 460, 275, 500, 275, C.teal);
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        var w = ease((t - 0.15) / 0.5);
        for (var i = 0; i < 13; i++) {
          var hh = bars[i].h * w;
          bars[i].el.setAttribute("height", hh.toFixed(1));
          bars[i].el.setAttribute("y", (300 - hh).toFixed(1));
        }
        g2.setAttribute("opacity", ease((t - 0.45) / 0.35));
      };
    });
  /* ---------- scene 4: feature bake-off (Table 1) ---------- */
  step("Average recall, Dense model, speaker normalization, 5 seeds. All-layer fusion of the PT model wins: 67.2% IEMOCAP and 84.3% RAVDESS, far above the eGeMAPS (52.4 / 57.0) and spectrogram (49.8 / 44.5) baselines and above any single layer. The ASR-finetuned model loses everywhere — its contextualized features are the worst cell in the table (44.6 / 37.5).",
    "Feature comparison (Table 1)",
    function (g) {
      panel(g, 60, 100, 840, 350, "Average recall %, Dense model, speaker norm", C.ink);
      S("rect", { x: 640, y: 112, width: 12, height: 12, rx: 3, fill: C.blue }, g);
      TX(g, 658, 123, "IEMOCAP", { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 750, y: 112, width: 12, height: 12, rx: 3, fill: C.teal }, g);
      TX(g, 768, 123, "RAVDESS", { "font-size": 12.5, fill: C.sub });
      var rows = [
        { n: "eGeMAPS", a: 52.4, b: 57.0 },
        { n: "Spectrogram", a: 49.8, b: 44.5 },
        { n: "PT, local enc.", a: 60.3, b: 65.4 },
        { n: "PT, cont. enc.", a: 58.5, b: 69.0 },
        { n: "PT, all layers", a: 67.2, b: 84.3, best: true },
        { n: "FT, local enc.", a: 57.3, b: 58.8 },
        { n: "FT, cont. enc.", a: 44.6, b: 37.5, bad: true },
        { n: "FT, all layers", a: 63.8, b: 68.7 }
      ];
      var x0 = 320, sc = 4.6, bars = [], labs = [];
      rows.forEach(function (r, i) {
        var y = 152 + i * 34;
        TX(g, 80, y + 15, r.n, { "font-size": 12.5, fill: r.best ? C.teal : (r.bad ? C.red : C.sub), "font-weight": r.best || r.bad ? 700 : 400 });
        var ca = r.bad ? C.red : (r.best ? C.teal : C.blue), cb = r.bad ? C.red : C.teal;
        bars.push({ el: S("rect", { x: x0, y: y, width: 0, height: 12, rx: 4, fill: ca }, g), w: r.a * sc });
        bars.push({ el: S("rect", { x: x0, y: y + 14, width: 0, height: 12, rx: 4, fill: cb }, g), w: r.b * sc });
        labs.push({ el: TX(g, x0 + 8, y + 10, "", { "font-size": 11.5, "font-weight": 700, fill: ca }), v: r.a.toFixed(1) });
        labs.push({ el: TX(g, x0 + 8, y + 24, "", { "font-size": 11.5, fill: cb }), v: r.b.toFixed(1) });
      });
      TX(g, 80, 474, "all layers > every single layer; ASR-finetuned (FT) contextual features collapse to 37.5%.", { "font-size": 13, fill: C.dim });
      return function (t) {
        var w = ease(t / 0.6);
        for (var i = 0; i < bars.length; i++) {
          var full = bars[i].w * w;
          bars[i].el.setAttribute("width", full.toFixed(1));
          labs[i].el.setAttribute("x", (x0 + full + 8).toFixed(1));
          labs[i].el.textContent = w > 0.85 ? labs[i].v : "";
        }
      };
    });

  /* ---------- scene 5: which layers matter (Figure 2) ---------- */
  step("After training, the learned layer weights (Figure 2, drawn here approximately) all peak at middle transformer depths around 4-6: enough context, but not yet specialized to the pretraining task. PT weights stay higher near the output than FT weights — ASR finetuning makes the deep layers less useful for emotion. Seeds give nearly identical curves, so the weights are stable.",
    "What the model learned about layers",
    function (g) {
      panel(g, 60, 110, 840, 330, "Learned weights a_i by layer depth (Fig 2, approximate)", C.ink);
      var X0 = 130, X1 = 700, Y0 = 400, Y1 = 170;
      function px(d) { return X0 + d / 12 * (X1 - X0); }
      function py(v) { return Y0 - (v - 0.05) / 0.06 * (Y0 - Y1); }
      S("line", { x1: X0, y1: Y0, x2: X1 + 30, y2: Y0, stroke: C.line }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1 - 10, stroke: C.line }, g);
      TX(g, X0, Y0 + 24, "0 (local enc.)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, X1, Y0 + 24, "12 (output)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 78, 165, "a_i", { "font-size": 13, fill: C.dim });
      var curves = [
        { c: C.blue, dash: null, pts: [0.066, 0.070, 0.076, 0.084, 0.084, 0.085, 0.085, 0.084, 0.083, 0.078, 0.074, 0.071, 0.078], n: "IEMOCAP-PT" },
        { c: C.blue, dash: "6 4", pts: [0.074, 0.073, 0.084, 0.084, 0.085, 0.084, 0.083, 0.081, 0.080, 0.072, 0.067, 0.065, 0.064], n: "IEMOCAP-FT" },
        { c: C.red, dash: null, pts: [0.057, 0.066, 0.062, 0.092, 0.095, 0.094, 0.093, 0.092, 0.090, 0.083, 0.070, 0.057, 0.078], n: "RAVDESS-PT" },
        { c: C.red, dash: "6 4", pts: [0.057, 0.059, 0.078, 0.102, 0.105, 0.100, 0.095, 0.090, 0.088, 0.070, 0.056, 0.052, 0.053], n: "RAVDESS-FT" }
      ];
      var groups = curves.map(function (cv) {
        var pts = cv.pts.map(function (v, d) { return px(d).toFixed(1) + "," + py(v).toFixed(1); }).join(" ");
        return S("polyline", { points: pts, fill: "none", stroke: cv.c, "stroke-width": 2.2, "stroke-dasharray": cv.dash || null, opacity: 0 }, g);
      });
      var ann = S("g", { opacity: 0 }, g);
      TX(ann, 380, 165, "middle layers win (~4-6)", { "font-size": 13.5, "font-weight": 700, fill: C.orange });
      S("line", { x1: 430, y1: 172, x2: 430, y2: py(0.085), stroke: C.orange, "stroke-dasharray": "4 4", "stroke-width": 1.5 }, ann);
      TX(ann, 730, 285, "PT (solid) stays higher", { "font-size": 12.5, fill: C.purple });
      TX(ann, 730, 303, "near the output than FT", { "font-size": 12.5, fill: C.purple });
      TX(ann, 730, 327, "ASR finetuning flattens", { "font-size": 12, fill: C.dim });
      TX(ann, 730, 345, "the deep-layer weights", { "font-size": 12, fill: C.dim });
      var lg = S("g", {}, g);
      TX(lg, 740, 180, "solid = PT", { "font-size": 12.5, fill: C.sub });
      TX(lg, 740, 200, "dashed = FT", { "font-size": 12.5, fill: C.sub });
      TX(lg, 740, 220, "blue = IEMOCAP", { "font-size": 12.5, fill: C.blue });
      TX(lg, 740, 240, "red = RAVDESS", { "font-size": 12.5, fill: C.red });
      return function (t) {
        for (var i = 0; i < groups.length; i++) {
          groups[i].setAttribute("opacity", ease((t - 0.08 * i) / 0.3));
        }
        ann.setAttribute("opacity", ease((t - 0.5) / 0.35));
      };
    });

  /* ---------- scene 6: headline result ---------- */
  step("Headline: frozen wav2vec 2.0 + weighted all-layer fusion + a 2-layer dense head reaches 67.2% average recall on IEMOCAP and 84.3% on RAVDESS — best acoustic-only results in the literature under the same protocol. And the trap is documented: finetune the encoder for ASR and emotion recall collapses (37.5% for its contextual features).",
    "Headline result",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 110, 840, 220, "Why it matters", C.teal);
      TX(g1, 80, 172, "Frozen SSL features + tiny head = acoustic-only state of the art", { "font-size": 15.5, fill: C.ink });
      TX(g1, 80, 202, "Mix all 13 layers with learned weights, not just the last one", { "font-size": 15.5, fill: C.ink });
      TX(g1, 80, 232, "Never ASR-finetune the encoder you use for emotion features", { "font-size": 15.5, fill: C.ink });
      TX(g1, 80, 272, "Code: github.com/habla-liaa/ser-with-w2v2", { "font-size": 14, fill: C.dim });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "IEMOCAP recall %, all layers" },
        { x: 480, c: C.teal, label: "RAVDESS recall %, all layers" },
        { x: 760, c: C.red, label: "FT cont. enc. — the trap (RAVDESS)" }
      ]);
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        var w = ease((t - 0.3) / 0.55);
        cnt.hide(t > 0.12 ? 1 : 0);
        cnt.set([
          (67.2 * w).toFixed(1),
          (84.3 * w).toFixed(1),
          (37.5 * w).toFixed(1)
        ]);
      };
    });

  /* ---------- mount ---------- */
  function wave(g, x, y, w, h, color, seed, sw) {
    var pts = [], i;
    for (i = 0; i <= 90; i++) {
      var u = i / 90;
      var v = Math.sin(u * 22 + seed) * Math.sin(u * 7.3 + seed * 2) * 0.8 + Math.sin(u * 51 + seed * 3) * 0.2;
      pts.push((x + u * w).toFixed(1) + "," + (y + h / 2 + v * h / 2).toFixed(1));
    }
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": sw || 2, opacity: 0.9 }, g);
  }

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Emotion data is tiny", "Freeze wav2vec 2.0", "One feature from 13 layers", "Feature bake-off (Table 1)", "Which layers matter (Fig 2)", "Headline result"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Emotion Recognition from Speech Using Wav2vec 2.0 Embeddings (Pepino, Riera & Ferrer, Interspeech 2021)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();