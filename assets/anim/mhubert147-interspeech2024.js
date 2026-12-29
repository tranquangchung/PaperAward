/* mHuBERT-147: A Compact Multilingual HuBERT Model (Interspeech 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/mhubert147-interspeech2024.js"></script>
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

  /* ---------- scene 1: the 147-language long tail ---------- */
  step("mHuBERT-147 is pretrained on 90,430 hours across 147 languages from 19 families, all from open-license corpora: MLS (8 langs, 50,687 h), VoxPopuli (23 langs, 15,494 h), Common Voice 11 (98 langs, 14,943 h) and YouTube audio (107 langs, 5,844 h). It covers 127 of XLS-R's 128 languages plus 20 more. Noisy and musical YouTube speech is filtered (332K utterances removed), and the big corpora are deliberately down-sampled: diversity over quantity.",
    "Data: 147 languages, 90,430 h",
    function (g) {
      panel(g, 60, 104, 840, 360, "Open-license mix: 90,430 h · 147 languages", C.ink);
      var rows = [
        { n: "MLS", h: 50687, l: 8 },
        { n: "VoxPopuli", h: 15494, l: 23 },
        { n: "Common Voice 11", h: 14943, l: 98 },
        { n: "YouTube audio", h: 5844, l: 107 }
      ];
      var x0 = 210, sc = 0.011, bars = [], labs = [];
      rows.forEach(function (r, i) {
        var y = 156 + i * 54;
        TX(g, 80, y + 20, r.n, { "font-size": 13.5, fill: C.sub });
        bars.push({ el: S("rect", { x: x0, y: y + 4, width: 0, height: 18, rx: 5, fill: i === 3 ? C.orange : C.blue }, g), w: r.h * sc });
        labs.push({ el: TX(g, x0 + 10, y + 18, "", { "font-size": 12.5, "font-weight": 700, fill: C.ink }), v: r.h.toLocaleString("en-US") + " h / " + r.l + " langs" });
      });
      var g2 = S("g", { opacity: 0 }, g);
      TX(g2, 80, 400, "Covers 127 of XLS-R's 128 languages, plus 20 languages XLS-R never saw.", { "font-size": 13.5, fill: C.teal });
      TX(g2, 80, 422, "YouTube filtered: 332K utts removed (249K music, 83K noise/silence) · VP + VL down-sampled.", { "font-size": 13, fill: C.dim });
      TX(g2, 80, 444, "The long tail matters: 107 languages come from just 5,844 h of YouTube audio.", { "font-size": 13, fill: C.dim });
      return function (t) {
        var w = ease(t / 0.55);
        for (var i = 0; i < bars.length; i++) {
          var full = bars[i].w * w;
          bars[i].el.setAttribute("width", full.toFixed(1));
          labs[i].el.setAttribute("x", (x0 + full + 10).toFixed(1));
          labs[i].el.textContent = w > 0.8 ? labs[i].v : "";
        }
        g2.setAttribute("opacity", ease((t - 0.55) / 0.35));
      };
    });

  /* ---------- scene 2: two-level up-sampling ---------- */
  step("Two probabilities shape every training batch. Level 1 draws a language with P_l proportional to (n_l/N) raised to alpha = 0.7 — an exponent below 1 flattens the frequency curve so even tiny languages appear in every batch. Level 2 picks the dataset within that language with P_x proportional to (n_l(x)/n_l) raised to beta = 0.9, balancing sources. Batches are length-sorted and reach 2.8M frames (vanilla HuBERT used 1.4M), trained for 2M updates — about 31 epochs, versus 400K in the original.",
    "Two-level up-sampling",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 104, 430, 310, "Level 1: which language?", C.teal);
      TX(g1, 84, 170, "P_l  ~  (n_l / N)^0.7", { "font-size": 21, "font-weight": 700, fill: C.teal });
      TX(g1, 84, 200, "alpha = 0.7 < 1 flattens the", { "font-size": 13.5, fill: C.sub });
      TX(g1, 84, 220, "language-frequency curve:", { "font-size": 13.5, fill: C.sub });
      TX(g1, 84, 246, "a 10-hour language still fills", { "font-size": 13.5, fill: C.ink });
      TX(g1, 84, 266, "slots in every batch.", { "font-size": 13.5, fill: C.ink });
      TX(g1, 84, 306, "P_x  ~  (n_l(x) / n_l)^0.9", { "font-size": 21, "font-weight": 700, fill: C.blue });
      TX(g1, 84, 336, "beta = 0.9 balances datasets", { "font-size": 13.5, fill: C.sub });
      TX(g1, 84, 356, "within the chosen language.", { "font-size": 13.5, fill: C.sub });
      TX(g1, 84, 390, "one language id per draw, per batch", { "font-size": 12.5, fill: C.dim });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 530, 104, 370, 310, "Batch size x updates", C.blue);
      TX(g2, 550, 160, "training updates (millions)", { "font-size": 13, fill: C.dim });
      var ub = [
        { n: "HuBERT (400K)", v: 0.4, c: C.dim, w: 46 },
        { n: "mHuBERT-147 (2M)", v: 2, c: C.teal, w: 230 }
      ];
      ub.forEach(function (r, i) {
        var y = 190 + i * 56;
        TX(g2, 550, y + 12, r.n, { "font-size": 13, fill: r.c === C.dim ? C.dim : C.ink, "font-weight": i ? 700 : 400 });
        r.el = S("rect", { x: 550, y: y + 20, width: 0, height: 16, rx: 5, fill: r.c }, g2);
        r.lb = TX(g2, 556, y + 33, "", { "font-size": 12, "font-weight": 700, fill: C.ink });
      });
      TX(g2, 550, 320, "batch: 2.8M frames (vs 1.4M)", { "font-size": 13.5, fill: C.sub });
      TX(g2, 550, 342, "32 x A100-80GB, 4 nodes", { "font-size": 13.5, fill: C.sub });
      TX(g2, 550, 364, "~20 days per iteration", { "font-size": 13.5, fill: C.sub });
      TX(g2, 550, 386, "2M updates ~ 31 epochs", { "font-size": 13.5, fill: C.teal });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.4));
        g2.setAttribute("opacity", ease((t - 0.35) / 0.4));
        var w = ease((t - 0.5) / 0.4);
        for (var i = 0; i < ub.length; i++) {
          var full = ub[i].w * w;
          ub[i].el.setAttribute("width", full.toFixed(1));
          ub[i].lb.setAttribute("x", (550 + full + 6).toFixed(1));
          ub[i].lb.textContent = w > 0.8 ? (ub[i].v + "M") : "";
        }
      };
    });

  /* ---------- scene 3: faiss removes the scaling wall ---------- */
  step("HuBERT's targets are k-means cluster labels over features of the WHOLE corpus — 48 TB of features per iteration here. Label assignment with sklearn k-means hit a wall: it could not finish an 850 GB set of 768-dim vectors in 4 days. The fix is a faiss index (OPQM_D, IVF-HNSW32, PQ 16 four-bit codes, D=64, 32 HNSW links): the index is built in about 40 hours and assigns labels 5.2x faster, with K=1000 centroids kept for every iteration. A LibriSpeech 100h check at 800K updates shows sklearn and faiss scores are similar, so nothing is lost. Iteration 1 clusters 39-dim MFCCs over 6M+ examples (~20.8% of the corpus); iterations 2-3 cluster 768-dim features from layer 6 / layer 9 over just 630K+ examples (~2%).",
    "faiss: 40h index, 5.2x faster",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 100, 400, 210, "sklearn k-means", C.red);
      TX(g1, 84, 162, "850 GB of 768-dim vectors", { "font-size": 15, fill: C.sub });
      TX(g1, 84, 188, "could not finish", { "font-size": 15, fill: C.red, "font-weight": 700 });
      TX(g1, 84, 208, "in 4 days of wall-clock", { "font-size": 15, fill: C.red, "font-weight": 700 });
      S("line", { x1: 300, y1: 240, x2: 340, y2: 280, stroke: C.red, "stroke-width": 5, "stroke-linecap": "round" }, g1);
      S("line", { x1: 340, y1: 240, x2: 300, y2: 280, stroke: C.red, "stroke-width": 5, "stroke-linecap": "round" }, g1);
      TX(g1, 84, 292, "the multi-iteration wall", { "font-size": 12.5, fill: C.dim });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 500, 100, 400, 210, "faiss OPQM_D,IVFK_HNSW32", C.teal);
      TX(g2, 524, 162, "PQ: M=16 four-bit codes, D=64", { "font-size": 14.5, fill: C.sub });
      TX(g2, 524, 186, "HNSW: 32 links per node", { "font-size": 14.5, fill: C.sub });
      TX(g2, 524, 218, "index built in ~40 h", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g2, 524, 242, "label assignment 5.2x faster", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g2, 524, 272, "K = 1000 centroids, every iteration", { "font-size": 13, fill: C.dim });

      var g3 = S("g", { opacity: 0 }, g);
      panel(g3, 60, 330, 840, 140, "What gets clustered (targets = K=1000 units)", C.ink);
      box(g3, 90, 372, 240, 60, "", C.blue);
      TX(g3, 210, 396, "iter 1: MFCC 39-d", { "font-size": 13, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g3, 210, 418, "6M+ examples (~20.8%)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      arrow(g3, 330, 402, 360, 402, C.dim);
      box(g3, 360, 372, 240, 60, "", C.purple);
      TX(g3, 480, 396, "iter 2: layer 6, 768-d", { "font-size": 13, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
      TX(g3, 480, 418, "630K+ examples (~2%)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      arrow(g3, 600, 402, 630, 402, C.dim);
      box(g3, 630, 372, 240, 60, "", C.teal);
      TX(g3, 750, 396, "iter 3: layer 9, 768-d", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g3, 750, 418, "630K+ examples (~2%)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g3, 90, 456, "Sanity check: LibriSpeech 100h — sklearn vs faiss scores similar (800K updates, K=500 vs 1000).", { "font-size": 12.5, fill: C.dim });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        g2.setAttribute("opacity", ease((t - 0.3) / 0.35));
        g3.setAttribute("opacity", ease((t - 0.6) / 0.3));
      };
    });

  /* ---------- scene 4: three iterations, long training ---------- */
  step("Training runs three iterations; each one re-extracts features from a deeper transformer layer, re-clusters, and continues pretraining. The 10-language 1h phoneme-recognition proxy (Figure 3) shows why the long schedule matters: the 2nd iteration with long training improves 21.6% over the 1st iteration's best, and the 3rd iteration only passes the 2nd's best score after 1.5M updates — reaching 8.1 PER at 1.975M updates, about 0.5 PER better than iteration 2. Figure 2's loss curves also record a crash: the 3rd-iteration model died in fp16 at 1.8M updates and was reinitialized in fp32 for the last 200K.",
    "3 iterations, long training",
    function (g) {
      panel(g, 60, 100, 580, 360, "Proxy PER per iteration (Fig 3)", C.ink);
      var X0 = 120, X1 = 590, Y0 = 400, Y1 = 180;
      S("line", { x1: X0, y1: Y0, x2: X1 + 20, y2: Y0, stroke: C.line }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1 - 20, stroke: C.line }, g);
      var ticks = [["400K", 0], ["1M", 1 / 4], ["1.5M", 2 / 4], ["2M", 1]];
      ticks.forEach(function (tk) {
        var x = X0 + tk[1] * (X1 - X0);
        TX(g, x, Y0 + 22, tk[0], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      });
      TX(g, 86, 190, "PER", { "font-size": 13, fill: C.dim });
      var curves = [
        { c: C.red, pts: [0.95, 0.78, 0.66, 0.58, 0.53, 0.51, 0.50, 0.50], n: "iter 1" },
        { c: C.blue, pts: [0.72, 0.56, 0.45, 0.38, 0.34, 0.32, 0.31, 0.31], n: "iter 2" },
        { c: C.teal, pts: [0.60, 0.47, 0.40, 0.33, 0.27, 0.235, 0.21, 0.20], n: "iter 3" }
      ];
      curves.forEach(function (cv) {
        var pts = cv.pts.map(function (v, i) {
          return (X0 + i / 7 * (X1 - X0)).toFixed(1) + "," + (Y0 - v * (Y0 - Y1)).toFixed(1);
        }).join(" ");
        S("polyline", { points: pts, fill: "none", stroke: cv.c, "stroke-width": 2.4 }, g);
      });
      var lg = S("g", {}, g);
      TX(lg, 596, 286, "iter 1", { "font-size": 12, fill: C.red });
      TX(lg, 596, 330, "iter 2", { "font-size": 12, fill: C.blue });
      TX(lg, 596, 354, "iter 3", { "font-size": 12, fill: C.teal });
      var ann = S("g", { opacity: 0 }, g);
      TX(ann, 300, 172, "8.1 PER best @ 1.975M updates", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(ann, 150, 250, "iter 2: -21.6% vs iter 1 best", { "font-size": 12.5, fill: C.blue });
      TX(ann, 330, 300, "iter 3 passes iter 2 only", { "font-size": 12.5, fill: C.purple });
      TX(ann, 330, 318, "after 1.5M updates", { "font-size": 12.5, fill: C.purple });
      TX(ann, 150, 448, "iter 3 ends ~0.5 PER better than iter 2 — and gains far more on ML-SUPERB.", { "font-size": 12.5, fill: C.dim });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 680, 100, 220, 360, "Loss (Fig 2)", C.purple);
      var stepsL = [
        { c: C.red, pts: [0.9, 0.6, 0.42, 0.34, 0.30] },
        { c: C.blue, pts: [0.55, 0.36, 0.27, 0.22, 0.20] },
        { c: C.teal, pts: [0.34, 0.24, 0.18, 0.16, 0.30] }
      ];
      stepsL.forEach(function (cv) {
        var pts = cv.pts.map(function (v, i) {
          return (700 + i * 48).toFixed(1) + "," + (150 + v * 150).toFixed(1);
        }).join(" ");
        S("polyline", { points: pts, fill: "none", stroke: cv.c, "stroke-width": 2.2 }, g2);
      });
      var stepMark = S("g", {}, g2);
      S("line", { x1: 868, y1: 165, x2: 868, y2: 205, stroke: C.orange, "stroke-dasharray": "4 4", "stroke-width": 1.5 }, stepMark);
      TX(g2, 700, 330, "iter 3 crashed in fp16", { "font-size": 12, fill: C.orange });
      TX(g2, 700, 348, "@1.8M updates; restarted", { "font-size": 12, fill: C.orange });
      TX(g2, 700, 366, "in fp32 for last 200K.", { "font-size": 12, fill: C.orange });
      TX(g2, 700, 400, "loss drops steeply", { "font-size": 12, fill: C.dim });
      TX(g2, 700, 418, "1 -> 2, gently into 3", { "font-size": 12, fill: C.dim });
      return function (t) {
        ann.setAttribute("opacity", ease((t - 0.45) / 0.35));
        g2.setAttribute("opacity", ease((t - 0.6) / 0.35));
      };
    });

  /* ---------- scene 5: ML-SUPERB leaderboard (Table 4) ---------- */
  step("Frozen-feature results on ML-SUPERB, 1h fine-tuning (SUPERB_s aggregate). The 95M mHuBERT-147 (3rd iteration) tops the 1h leaderboard at 950.2 — just above the 965M MMS-1B (948.1) and ahead of every 317M-parameter rival on all four tasks; at 10min MMS-1B leads instead (983.5 vs 949.8). Language ID is the standout: 85.3/91.0 accuracy versus 66.9/87.9 for XLS-R-300M. The 2nd iteration already beats XLS-R-300M everywhere (895.0 vs 730.8).",
    "ML-SUPERB: 95M beats 317M",
    function (g) {
      panel(g, 60, 96, 840, 384, "SUPERB_s, 1h fine-tuning (Table 4)", C.ink);
      var rows = [
        { n: "mHuBERT-147-3rd · 95M", v: 950.2, c: C.teal },
        { n: "MMS-1B · 965M", v: 948.1, c: C.purple },
        { n: "NWHC1 · 317M", v: 876.9, c: C.blue },
        { n: "NWHC2 · 317M", v: 873.3, c: C.blue },
        { n: "XLS-R-300M · 317M", v: 850.5, c: C.blue },
        { n: "MMS-300M · 317M", v: 844.3, c: C.blue },
        { n: "WavLabLM-large-MS · 317M", v: 740.9, c: C.blue }
      ];
      var x0 = 80, sc = 0.78, bars = [], vals = [];
      rows.forEach(function (r, i) {
        var y = 134 + i * 44;
        TX(g, x0, y + 12, r.n, { "font-size": 13, fill: r.c === C.teal ? C.teal : C.sub, "font-weight": i === 0 ? 700 : 400 });
        bars.push({ el: S("rect", { x: x0, y: y + 18, width: 0, height: 16, rx: 5, fill: r.c }, g), w: r.v * sc });
        vals.push({ el: TX(g, 0, 0, "", { "font-size": 12, "font-weight": 700, fill: "#0e1217", "text-anchor": "end" }), v: r.v.toFixed(1) });
      });
      TX(g, 80, 462, "95M beats every 317M model on all four tasks; only MMS-1B leads at 10min (983.5 vs 949.8).", { "font-size": 13, fill: C.dim });
      return function (t) {
        var w = ease(t / 0.6);
        for (var i = 0; i < bars.length; i++) {
          var full = bars[i].w * w;
          bars[i].el.setAttribute("width", full.toFixed(1));
          vals[i].el.setAttribute("x", (x0 + full - 8).toFixed(1));
          vals[i].el.setAttribute("y", (134 + i * 44 + 30).toFixed(1));
          vals[i].el.textContent = w > 0.85 ? vals[i].v : "";
        }
      };
    });

  /* ---------- scene 6: headline — compact, fast, strongest ---------- */
  step("On FLEURS-102 few-shot ASR (full fine-tuning, 29-language subset), the 95M model posts the best average CER: 21.1 versus 22.3 (MMS-1B), 24.5 (XLS-R-300M) and 24.9 (MMS-300M) — and it is also 1.8-3x faster to fine-tune and 1.4-2x faster at inference on an RTX 3090-24GB, with 70% fewer parameters than the 300M models. The proxy-PER trend says the recipe still has room: 2M updates kept improving every iteration.",
    "Compact, fast, and strongest",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 96, 430, 284, "FLEURS-102 avg CER (lower better)", C.ink);
      var rows = [
        { n: "mHuBERT-147 · 95M", v: 21.1, c: C.teal },
        { n: "MMS-1B · 965M", v: 22.3, c: C.purple },
        { n: "XLS-R-300M · 317M", v: 24.5, c: C.blue },
        { n: "MMS-300M · 317M", v: 24.9, c: C.blue }
      ];
      var x0 = 80, sc = 9.4, bars = [], vals = [];
      rows.forEach(function (r, i) {
        var y = 146 + i * 44;
        TX(g1, x0, y + 12, r.n, { "font-size": 12.5, fill: r.c === C.teal ? C.teal : C.sub, "font-weight": i === 0 ? 700 : 400 });
        bars.push({ el: S("rect", { x: x0, y: y + 18, width: 0, height: 15, rx: 5, fill: r.c }, g1), w: r.v * sc });
        vals.push({ el: TX(g1, x0 + 10, y + 30, "", { "font-size": 12, "font-weight": 700, fill: r.c }), v: r.v.toFixed(1) });
      });
      TX(g1, 80, 340, "MMS-1B fails (CER > 90) on 16 languages;", { "font-size": 12.5, fill: C.dim });
      TX(g1, 80, 358, "excluding them: 8.2 vs mHuBERT 13.3.", { "font-size": 12.5, fill: C.dim });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 530, 96, 370, 284, "Adaptation cost (RTX 3090)", C.teal);
      TX(g2, 554, 160, "fine-tuning:", { "font-size": 14, fill: C.sub });
      TX(g2, 554, 184, "1.8x faster than 300M models", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g2, 554, 206, "3x faster than 1B models", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g2, 554, 244, "inference:", { "font-size": 14, fill: C.sub });
      TX(g2, 554, 268, "1.4x / 2x faster", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(g2, 554, 306, "70% fewer parameters", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      TX(g2, 554, 328, "than the 300M baselines", { "font-size": 12.5, fill: C.dim });
      TX(g2, 554, 356, "best PER still improving at 2M updates", { "font-size": 12.5, fill: C.dim });

      var cnt = makeCounters(g, [
        { x: 170, label: "parameters", c: C.teal },
        { x: 400, label: "languages", c: C.blue },
        { x: 630, label: "training hours", c: C.orange },
        { x: 850, label: "SUPERB_s (1h)", c: C.purple }
      ]);
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.4));
        g2.setAttribute("opacity", ease((t - 0.3) / 0.4));
        var w = ease(t / 0.5);
        for (var i = 0; i < bars.length; i++) {
          var full = bars[i].w * w;
          bars[i].el.setAttribute("width", full.toFixed(1));
          vals[i].el.setAttribute("x", (x0 + full + 8).toFixed(1));
          vals[i].el.textContent = w > 0.85 ? vals[i].v : "";
        }
        cnt.set(["95M", "147", "90,430", "950.2"]);
        cnt.hide(ease((t - 0.55) / 0.3));
      };
    });

  /* ---------- mount ---------- */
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
      headTx.textContent = ["The 147-language long tail", "Two-level up-sampling", "faiss removes the scaling wall", "3 iterations, long training", "ML-SUPERB: 95M beats 317M", "Compact, fast, and strongest"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  mHuBERT-147: A Compact Multilingual HuBERT Model (Zanon Boito et al., Interspeech 2024)";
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