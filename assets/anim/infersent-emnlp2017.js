/* infersent-emnlp2017 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/infersent-emnlp2017.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* staggered window: 0 before a, 0..1 inside, 1 after b */
  function win(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- scene registry ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function head(g, str) { TX(g, 40, 148, str, { "font-size": 22, "font-weight": 700, fill: C.ink }); }
  function mono(str) { return { "font-family": "ui-monospace,SFMono-Regular,Menlo,monospace", fill: C.ink }; }

  /* ================================================================
   * Scene 1 — the problem: sentence vectors were learned unsupervised
   * ============================================================== */
  step(
    "Word vectors were great, but sentence encoders were trained unsupervised on huge corpora. InferSent asks: can one supervised task — natural language inference — produce better transfer with far less data?",
    "Goal: a sentence vector that transfers, learned from a single supervised task.",
    function (g) {
      head(g, "Words understood. Sentences? Still unsupervised.");

      /* left card: GloVe */
      var lw = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 176, width: 400, height: 150, rx: 12, fill: "#151b23", stroke: C.line }, lw);
      TX(lw, 70, 206, "Word level — solved", { "font-size": 13.5, fill: C.dim });
      TX(lw, 70, 240, "GloVe vectors from 840B tokens", Object.assign({}, mono(""), { "font-size": 17, fill: C.blue }));
      TX(lw, 70, 270, "frozen 300-d embeddings feed every model", { "font-size": 14.5 });
      TX(lw, 70, 300, "\u201cfrozen, not fine-tuned\u201d — the paper's default", { "font-size": 13.5, fill: C.dim });

      /* right card: sentence encoders */
      var rs = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 176, width: 410, height: 150, rx: 12, fill: "#151b23", stroke: C.orange }, rs);
      TX(rs, 520, 206, "Sentence level — the gap", { "font-size": 13.5, fill: C.dim });
      TX(rs, 520, 240, "SkipThought vectors:", Object.assign({}, mono(""), { "font-size": 17, fill: C.orange }));
      TX(rs, 520, 270, "unsupervised reconstruction on 64M sentences", { "font-size": 14.5 });
      TX(rs, 520, 300, "~1 month of training — and still not SOTA transfer", { "font-size": 13.5, fill: C.dim });

      /* question strip */
      var q = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 352, width: 860, height: 118, rx: 12, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, q);
      TX(q, 70, 388, "Can one supervised task do better?", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(q, 70, 420, "Train the encoder on natural language inference (SNLI, 570k pairs),", { "font-size": 15.5, fill: C.ink });
      TX(q, 70, 446, "then freeze it and probe it on a dozen unrelated tasks via SentEval.", { "font-size": 15.5, fill: C.ink });

      return { update: function (t) {
        lw.setAttribute("opacity", win(t, 0.04, 0.22));
        rs.setAttribute("opacity", win(t, 0.28, 0.48));
        q.setAttribute("opacity", win(t, 0.6, 0.82));
      } };
    }
  );

  /* ================================================================
   * Scene 2 — NLI training scheme
   * ============================================================== */
  step(
    "The whole recipe: a shared encoder maps premise and hypothesis to vectors u and v, one matching function compresses the pair, and a 3-class MLP predicts entailment. Gradients flow back into the shared encoder.",
    "One encoder, three matching functions, three labels — trained on SNLI.",
    function (g) {
      head(g, "NLI: the training signal");

      /* premise + hypothesis cards */
      var p = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 176, width: 300, height: 64, rx: 10, fill: "#151b23", stroke: C.blue }, p);
      TX(p, 70, 202, "premise", { "font-size": 12.5, fill: C.dim });
      TX(p, 70, 228, "\u201cA man is playing a guitar\u201d", { "font-size": 15, fill: C.ink });
      var h = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 258, width: 300, height: 64, rx: 10, fill: "#151b23", stroke: C.purple }, h);
      TX(h, 70, 284, "hypothesis", { "font-size": 12.5, fill: C.dim });
      TX(h, 70, 310, "\u201cA person is playing an instrument\u201d", { "font-size": 15, fill: C.ink });

      /* shared encoder box */
      var enc = S("g", { opacity: 0 }, g);
      S("rect", { x: 410, y: 196, width: 190, height: 100, rx: 10, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, enc);
      TX(enc, 505, 232, "shared encoder", { x: 505, "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(enc, 505, 258, "BiLSTM + max-pool", { x: 505, "text-anchor": "middle", "font-size": 13.5 });
      TX(enc, 505, 280, "words \u2192 u , v", { x: 505, "text-anchor": "middle", "font-size": 13.5, fill: C.dim });
      S("line", { x1: 350, y1: 208, x2: 410, y2: 226, stroke: C.line, "stroke-width": 2 }, enc);
      S("line", { x1: 350, y1: 290, x2: 410, y2: 272, stroke: C.line, "stroke-width": 2 }, enc);

      /* matcher + classifier */
      var m = S("g", { opacity: 0 }, g);
      S("rect", { x: 640, y: 210, width: 130, height: 72, rx: 10, fill: "#151b23", stroke: C.orange }, m);
      TX(m, 705, 240, "match m(u,v)", { x: 705, "text-anchor": "middle", "font-size": 13.5, fill: C.orange });
      TX(m, 705, 262, "concat / prod / |u\u2212v|", { x: 705, "text-anchor": "middle", "font-size": 12, fill: C.dim });
      var cls = S("g", { opacity: 0 }, g);
      S("rect", { x: 800, y: 196, width: 110, height: 100, rx: 10, fill: "#151b23", stroke: C.line }, cls);
      TX(cls, 855, 226, "MLP 512", { x: 855, "text-anchor": "middle", "font-size": 13.5 });
      TX(cls, 855, 250, "softmax", { x: 855, "text-anchor": "middle", "font-size": 13.5 });
      TX(cls, 855, 278, "E / N / C", { x: 855, "text-anchor": "middle", "font-size": 13, fill: C.teal });
      S("line", { x1: 600, y1: 246, x2: 640, y2: 246, stroke: C.line, "stroke-width": 2 }, m);
      S("line", { x1: 770, y1: 246, x2: 800, y2: 246, stroke: C.line, "stroke-width": 2 }, cls);

      /* SNLI strip */
      var d = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 352, width: 860, height: 118, rx: 12, fill: "#151b23", stroke: C.line }, d);
      TX(d, 70, 386, "SNLI: 570k crowdworker pairs over Flickr30k captions", { "font-size": 15.5, fill: C.ink });
      TX(d, 70, 414, "labels: entailment / neutral / contradiction — a proxy for \u201cdoes this pair mean the same?\u201d", { "font-size": 14 });
      TX(d, 70, 442, "training the label task reshapes u and v so same-meaning sentences land close", { "font-size": 14, fill: C.dim });

      return { update: function (t) {
        p.setAttribute("opacity", win(t, 0.04, 0.18));
        h.setAttribute("opacity", win(t, 0.12, 0.26));
        enc.setAttribute("opacity", win(t, 0.26, 0.42));
        m.setAttribute("opacity", win(t, 0.4, 0.54));
        cls.setAttribute("opacity", win(t, 0.5, 0.64));
        d.setAttribute("opacity", win(t, 0.7, 0.88));
      } };
    }
  );

  /* ================================================================
   * Scene 3 — max-pooling + architecture shootout (Table 3)
   * ============================================================== */
  step(
    "Seven architectures were tried; max-pooling the BiLSTM states wins. Each output dimension keeps the strongest activation over all timesteps, so the vector acts like a bag of feature detectors — and 4096 dimensions is the sweet spot.",
    "Table 3: BiLSTM-max 4096 tops dev accuracy (85.0) and transfer micro-avg (85.2).",
    function (g) {
      head(g, "Max-pooling beats mean, attention and convolutions");

      /* left: max-pool mini diagram */
      var mp = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 176, width: 330, height: 294, rx: 12, fill: "#12161d", stroke: C.line }, mp);
      TX(mp, 70, 206, "BiLSTM-max: per-dimension max", { "font-size": 14, fill: C.dim });
      var words = ["The", "movie", "was", "great"];
      for (var i = 0; i < 4; i++) {
        var wx = 78 + i * 74;
        S("rect", { x: wx, y: 396, width: 62, height: 30, rx: 6, fill: "#151b23", stroke: C.line }, mp);
        TX(mp, wx + 31, 416, words[i], { x: wx + 31, "text-anchor": "middle", "font-size": 13.5, fill: C.ink });
        /* two stacked state bars */
        S("rect", { x: wx + 10, y: 330, width: 18, height: 50, rx: 3, fill: C.grey }, mp);
        S("rect", { x: wx + 34, y: 330, width: 18, height: 50, rx: 3, fill: C.grey }, mp);
        S("line", { x1: wx + 31, y1: 396, x2: wx + 31, y2: 386, stroke: C.line }, mp);
      }
      /* the winning cell per dim highlighted */
      var hi = S("g", { opacity: 0 }, mp);
      S("rect", { x: 122, y: 330, width: 18, height: 22, rx: 3, fill: C.teal }, hi);
      S("rect", { x: 170, y: 358, width: 18, height: 22, rx: 3, fill: C.teal }, hi);
      S("rect", { x: 244, y: 330, width: 18, height: 26, rx: 3, fill: C.teal }, hi);
      S("rect", { x: 318, y: 344, width: 18, height: 36, rx: 3, fill: C.teal }, hi);
      var uvec = S("g", { opacity: 0 }, mp);
      S("rect", { x: 78, y: 236, width: 266, height: 40, rx: 8, fill: "#12241f", stroke: C.teal }, uvec);
      TX(uvec, 211, 262, "u = max over timesteps, per dim", { x: 211, "text-anchor": "middle", "font-size": 13.5, fill: C.teal });
      for (var j = 0; j < 4; j++) {
        S("line", { x1: 89 + j * 74, y1: 330, x2: 140 + j * 40, y2: 276, stroke: C.teal, "stroke-width": 1, opacity: 0.5 }, uvec);
      }
      TX(mp, 70, 300, "\u201cfixed-size feature detector\u201d view", { "font-size": 13, fill: C.dim });

      /* right: Table 3 bars (dev accuracy) */
      var tb = S("g", { opacity: 0 }, g);
      S("rect", { x: 420, y: 176, width: 490, height: 294, rx: 12, fill: "#12161d", stroke: C.line }, tb);
      TX(tb, 440, 206, "SNLI dev accuracy, 4096-d (Table 3)", { "font-size": 14, fill: C.dim });
      var rows = [
        ["BiLSTM-mean", 79.0], ["LSTM", 81.9], ["GRU", 82.4],
        ["inner-att", 82.3], ["HConvNet", 83.7], ["BiLSTM-max", 85.0]
      ];
      var bars = [];
      for (var k = 0; k < rows.length; k++) {
        var y = 226 + k * 40;
        TX(tb, 440, y + 16, rows[k][0], { "font-size": 13.5, fill: rows[k][0] === "BiLSTM-max" ? C.teal : C.sub });
        var bg = S("rect", { x: 560, y: y + 2, width: 290, height: 18, rx: 4, fill: "#151b23" }, tb);
        var fill = S("rect", { x: 560, y: y + 2, width: 0, height: 18, rx: 4, fill: rows[k][0] === "BiLSTM-max" ? C.teal : C.grey }, tb);
        var val = TX(tb, 856, y + 16, rows[k][1].toFixed(1), { "font-size": 13.5, fill: rows[k][0] === "BiLSTM-max" ? C.teal : C.ink });
        bars.push({ fill: fill, val: val, target: (rows[k][1] - 76) / (86 - 76) * 250, name: rows[k][0] });
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 440, 484, "test 84.5 · transfer micro 85.2 / macro 83.7 — best on both", { "font-size": 13.5, fill: C.dim });

      return { update: function (t) {
        mp.setAttribute("opacity", win(t, 0.04, 0.2));
        hi.setAttribute("opacity", win(t, 0.2, 0.34));
        uvec.setAttribute("opacity", win(t, 0.3, 0.44));
        tb.setAttribute("opacity", win(t, 0.12, 0.3));
        note.setAttribute("opacity", win(t, 0.82, 0.94));
        for (var i2 = 0; i2 < bars.length; i2++) {
          var w = win(t, 0.3 + i2 * 0.06, 0.44 + i2 * 0.06);
          bars[i2].fill.setAttribute("width", bars[i2].target * w);
          bars[i2].val.setAttribute("opacity", w > 0.9 ? 1 : 0);
        }
      } };
    }
  );

  /* ================================================================
   * Scene 4 — transfer showdown (Table 4)
   * ============================================================== */
  step(
    "SentEval freezes the encoder and trains only a logistic probe per task. InferSent beats SkipThought vectors — trained on 64M unsupervised sentences — on six of seven tasks, with the biggest gaps on relatedness.",
    "Table 4: frozen-encoder transfer, accuracy (%) except SICK-R / STS14 (Pearson).",
    function (g) {
      head(g, "Frozen vectors, linear probes, 12 tasks");

      /* protocol strip */
      var pr = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 172, width: 860, height: 56, rx: 10, fill: "#151b23", stroke: C.line }, pr);
      TX(pr, 70, 196, "SentEval: encoder frozen \u2192 logistic regression only, L2 grid-searched", { "font-size": 14.5, fill: C.ink });
      TX(pr, 70, 218, "same probe, same folds for every embedding — the comparison is the vectors", { "font-size": 13, fill: C.dim });

      /* comparison table */
      var tb = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 246, width: 860, height: 150, rx: 12, fill: "#12161d", stroke: C.line }, tb);
      var cols = ["", "MR", "CR", "MPQA", "SICK-R", "SICK-E", "STS14"];
      var cx = [70, 300, 390, 490, 610, 700, 800];
      for (var c = 0; c < cols.length; c++) {
        TX(tb, cx[c], 276, cols[c], { "font-size": 13, fill: C.dim, "font-weight": 700 });
      }
      var trs = [
        ["SkipThought (unsup.)", "76.5", "80.1", "87.1", "0.858", "82.3", "0.29", C.sub],
        ["SkipThought-LN (64M sent.)", "79.4", "83.1", "89.3", "0.858", "79.5", "0.44", C.sub],
        ["InferSent (SNLI, this paper)", "79.9", "84.6", "89.8", "0.885", "86.3", "0.68", C.teal]
      ];
      var rowG = [];
      for (var r = 0; r < trs.length; r++) {
        var rg = S("g", { opacity: 0 }, tb);
        var yy = 310 + r * 30;
        if (r === 2) S("rect", { x: 58, y: yy - 19, width: 844, height: 26, rx: 6, fill: "#12241f" }, rg);
        TX(rg, 70, yy, trs[r][0], { "font-size": 13.5, fill: trs[r][7] === C.teal ? C.teal : C.ink, "font-weight": r === 2 ? 700 : 400 });
        for (var cc = 1; cc < cols.length; cc++) {
          TX(rg, cx[cc], yy, trs[r][cc], { "font-size": 13.5, fill: r === 2 ? C.teal : C.sub });
        }
        rowG.push(rg);
      }

      /* takeaway chips */
      var k1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 414, width: 420, height: 66, rx: 10, fill: "#12241f", stroke: C.teal }, k1);
      TX(k1, 70, 442, "STS14: 0.68 vs 0.29 (SkipThought)", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(k1, 70, 466, "2\u00d7 the correlation on semantic relatedness", { "font-size": 13, fill: C.dim });
      var k2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 490, y: 414, width: 420, height: 66, rx: 10, fill: "#12241f", stroke: C.teal }, k2);
      TX(k2, 510, 442, "SICK-E: 86.3 vs 82.3", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(k2, 510, 466, "supervised NLI helps the inference task itself", { "font-size": 13, fill: C.dim });

      return { update: function (t) {
        pr.setAttribute("opacity", win(t, 0.04, 0.18));
        tb.setAttribute("opacity", win(t, 0.14, 0.3));
        rowG[0].setAttribute("opacity", win(t, 0.26, 0.4));
        rowG[1].setAttribute("opacity", win(t, 0.36, 0.5));
        rowG[2].setAttribute("opacity", win(t, 0.5, 0.66));
        k1.setAttribute("opacity", win(t, 0.68, 0.82));
        k2.setAttribute("opacity", win(t, 0.78, 0.92));
      } };
    }
  );

  /* ================================================================
   * Scene 5 — headline: less data, better vectors, bigger downstream
   * ============================================================== */
  step(
    "The headline: <1 day on a single GPU of supervised training beat an unsupervised encoder built from 64M sentences. Adding MultiNLI (AllNLI) pushes transfer further — CR 86.3 and COCO image-ranking Recall@1 42.6.",
    "Tables 4\u20135: supervised NLI \u2192 transferable sentence vectors, at a fraction of the data cost.",
    function (g) {
      head(g, "Supervision \u2192 better vectors, at 1% of the data");

      /* cost comparison */
      var cost = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 172, width: 420, height: 130, rx: 12, fill: "#151b23", stroke: C.orange }, cost);
      TX(cost, 70, 200, "SkipThought-LN", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      TX(cost, 70, 228, "64M sentences · ~1 month training", { "font-size": 14.5, fill: C.ink });
      TX(cost, 70, 254, "STS14 0.44 · CR 83.1", { "font-size": 13.5, fill: C.dim });
      TX(cost, 70, 282, "unsupervised reconstruction objective", { "font-size": 13, fill: C.dim });
      var cost2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 490, y: 172, width: 420, height: 130, rx: 12, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, cost2);
      TX(cost2, 510, 200, "InferSent (AllNLI)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(cost2, 510, 228, "SNLI + MultiNLI \u2248 1M pairs · <1 day, 1 GPU", { "font-size": 14.5, fill: C.ink });
      TX(cost2, 510, 254, "STS14 0.70 · CR 86.3", { "font-size": 13.5, fill: C.teal });
      TX(cost2, 510, 282, "one supervised task, SGD lr 0.1, batch 64", { "font-size": 13, fill: C.dim });

      /* STS14 bars */
      var bb = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 320, width: 420, height: 150, rx: 12, fill: "#12161d", stroke: C.line }, bb);
      TX(bb, 70, 348, "STS14 Pearson (Table 4)", { "font-size": 13.5, fill: C.dim });
      var st = [["SkipThought", 0.29, C.grey], ["SkipThought-LN", 0.44, C.grey], ["InferSent", 0.68, C.teal], ["InferSent AllNLI", 0.70, C.teal]];
      var bars = [];
      for (var i = 0; i < st.length; i++) {
        var y = 362 + i * 26;
        TX(bb, 70, y + 12, st[i][0], { "font-size": 12.5, fill: st[i][2] === C.teal ? C.teal : C.sub });
        var f = S("rect", { x: 210, y: y, width: 0, height: 15, rx: 3, fill: st[i][2] }, bb);
        var v = TX(bb, 430, y + 12, st[i][1].toFixed(2), { "font-size": 12.5, fill: C.ink });
        bars.push({ f: f, v: v, target: st[i][1] / 0.75 * 200 });
      }

      /* COCO chip */
      var coco = S("g", { opacity: 0 }, g);
      S("rect", { x: 490, y: 320, width: 420, height: 150, rx: 12, fill: "#12161d", stroke: C.line }, coco);
      TX(coco, 510, 348, "COCO image ranking, Recall@1 (Table 5)", { "font-size": 13.5, fill: C.dim });
      TX(coco, 510, 384, "37.9", { "font-size": 22, "font-weight": 800, fill: C.sub });
      TX(coco, 590, 384, "SkipThought + ResNet-101 (113k)", { "font-size": 13.5, fill: C.sub });
      TX(coco, 510, 424, "42.6", { "font-size": 22, "font-weight": 800, fill: C.teal });
      TX(coco, 590, 424, "InferSent (AllNLI) + ResNet-101", { "font-size": 13.5, fill: C.teal });
      TX(coco, 510, 454, "same image features — only the text vectors changed", { "font-size": 12.5, fill: C.dim });

      return { update: function (t) {
        cost.setAttribute("opacity", win(t, 0.04, 0.2));
        cost2.setAttribute("opacity", win(t, 0.16, 0.34));
        bb.setAttribute("opacity", win(t, 0.3, 0.44));
        coco.setAttribute("opacity", win(t, 0.42, 0.58));
        for (var i2 = 0; i2 < bars.length; i2++) {
          var w = win(t, 0.44 + i2 * 0.06, 0.6 + i2 * 0.06);
          bars[i2].f.setAttribute("width", bars[i2].target * w);
          bars[i2].v.setAttribute("opacity", w > 0.9 ? 1 : 0);
        }
      } };
    }
  );
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "InferSent: Universal Sentence Vectors from NLI", { fill: C.ink, "font-size": 27, "font-weight": 800 });
    TX(svg, 40, 84, "Conneau · Kiela · Schwenk · Barrault · Bordes — EMNLP 2017 · train on SNLI, transfer everywhere", { "font-size": 17 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, st: st, api: api };
    });

    /* controls */
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#11161d;border-top:1px solid " + C.line + ";font:14px/1.4 system-ui,sans-serif;color:" + C.sub + "}" +
      ".pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:8px;border:1px solid " + C.line + ";background:#1a222c;color:" + C.ink + ";font-size:14px;cursor:pointer}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#04211a}" +
      ".pwa-ctl .pwa-cap{flex:1 1 240px;min-width:0}" +
      ".pwa-ctl .pwa-ind{white-space:nowrap;color:" + C.dim + "}";
    document.head.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.innerHTML =
      '<button class="pwa-nav" type="button">◀ Prev</button>' +
      '<button class="pwa-play" type="button">Pause</button>' +
      '<button class="pwa-nav" type="button">Next ▶</button>' +
      '<div class="pwa-cap"></div><div class="pwa-ind"></div>';
    root.appendChild(bar);
    var bPrev = bar.children[0], bPlay = bar.children[1], bNext = bar.children[2];
    var capTx = bar.querySelector(".pwa-cap"), indTx = bar.querySelector(".pwa-ind");

    var qs = new URLSearchParams(location.search);
    var q = parseInt(qs.get("step"), 10);
    var idx = (!isNaN(q) && q >= 1 && q <= scenes.length) ? q - 1 : 0;
    var t = 1, playing = false, last = 0, raf = 0;
    if (!isNaN(q)) playing = false;
    else if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? null : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPlay.addEventListener("click", function () {
      playing = !playing; last = 0;
      bPlay.textContent = playing ? "Pause" : "Play";
    });
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 1; render(); });

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();