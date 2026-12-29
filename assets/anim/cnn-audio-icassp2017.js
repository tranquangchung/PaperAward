/* cnn-audio-icassp2017 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/fastspeech-neurips2019.js.
 * Usage: <script src="assets/anim/cnn-audio-icassp2017.js"></script>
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

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the data problem ============ */
  step("Step 1 — the problem: audio systems were hand-crafted and data-starved. YouTube-100M hands you 70M weakly-labelled videos — audio's ImageNet moment.",
    "Hershey et al. scale weakly-supervised audio CNNs to 70M YouTube videos.",
    function (g) {
      var i, a = [];
      /* card A: the old world */
      a.push(S("rect", { x: 55, y: 116, width: 260, height: 270, rx: 10, fill: "rgba(244,88,122,0.04)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 75, 144, "THE OLD WORLD", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 75, 190, "hand-crafted features", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 214, "(MFCC-style)", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 75, 248, "GMM / SVM classifiers,", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 272, "one tuned system per task", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 75, 306, "small, hand-labelled", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 330, "datasets (thousands)", { "font-size": 13, fill: C.dim, opacity: 0 }));
      /* card B: YouTube-100M */
      a.push(S("rect", { x: 350, y: 116, width: 260, height: 270, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 370, 144, "YOUTUBE-100M", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 370, 190, "70M train videos,", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 370, 214, "5.24M hours of audio", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 370, 248, "30,871 weak labels,", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 370, 272, "~5 labels per video", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 370, 306, "labels mined from", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 370, 330, "video metadata", { "font-size": 13, fill: C.dim, opacity: 0 }));
      /* card C: the trick */
      a.push(S("rect", { x: 645, y: 116, width: 260, height: 270, rx: 10, fill: "rgba(90,167,240,0.05)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 665, 144, "THE TRICK: AUDIO AS IMAGES", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 665, 190, "960 ms frames become", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 665, 214, "96 x 64 log-mel patches", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 665, 248, "off-the-shelf image CNNs", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 665, 272, "AlexNet to ResNet-50", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 665, 306, "labels come free -", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 665, 330, "weak supervision", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.teal, label: "training videos" },
        { x: 480, c: C.orange, label: "weak labels (30K set)" },
        { x: 790, c: C.blue, label: "960 ms frames (~20B)" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["70M", "30,871", "~20B"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — the pipeline ============ */
  step("Step 2 — the pipeline: every 960 ms of audio becomes a 96x64 log-mel patch; a CNN scores it against 30,871 labels with a sigmoid each; frame scores average into one video label.",
    "960 ms log-mel patches (STFT 25/10 ms, 64 bins) feed image CNNs; sigmoid + per-label cross-entropy.",
    function (g) {
      var i, a = [];
      var boxes = [
        [40, "waveform", "raw audio", C.blue],
        [192, "960 ms", "one frame", C.blue],
        [344, "STFT", "25 ms / 10 ms hop", C.blue],
        [496, "64 bins", "log-mel energy", C.teal],
        [648, "CNN", "ResNet-50, 96x64", C.teal],
        [800, "sigmoid", "3087 outputs", C.purple]
      ];
      for (i = 0; i < boxes.length; i++) {
        var bx = boxes[i];
        a.push(S("rect", { x: bx[0], y: 150, width: 132, height: 86, rx: 10, fill: "rgba(238,243,248,0.03)", stroke: bx[3], "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, bx[0] + 66, 188, bx[1], { "font-size": 19, "font-weight": 700, fill: bx[3], "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, bx[0] + 66, 214, bx[2], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
        if (i < boxes.length - 1) {
          a.push(S("path", { d: "M " + (bx[0] + 138) + " 193 L " + (bx[0] + 146) + " 193 L " + (bx[0] + 146) + " 187 L " + (bx[0] + 156) + " 193 L " + (bx[0] + 146) + " 199 L " + (bx[0] + 146) + " 195 L " + (bx[0] + 138) + " 195 Z", fill: C.dim, opacity: 0 }, g));
        }
      }
      /* bottom card: multi-label + averaging */
      a.push(S("rect", { x: 120, y: 272, width: 720, height: 118, rx: 10, fill: "rgba(192,132,252,0.05)", stroke: C.purple, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 145, 302, "MULTI-LABEL, NOT MULTI-CLASS", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 145, 332, "one sigmoid + cross-entropy per label - a video can be 'Speech' and 'Music' at once", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 145, 362, "average frame posteriors over the video -> one label vector; no dropout, no weight decay", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.blue, label: "frame length" },
        { x: 480, c: C.teal, label: "patch size (mel x time)" },
        { x: 790, c: C.purple, label: "sigmoid outputs (30K set)" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["960 ms", "96x64", "3087"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — architecture comparison (Table 2) ============ */
  step("Step 3 — architecture comparison: on 70M videos, depth pays. A fully-connected net maps 0.058 mAP; the long-trained ResNet-50 reaches 0.212 mAP at AUC 0.926.",
    "Table 2: ResNet-50 trained 17M steps: AUC 0.926, mAP 0.212 — vs FC 0.851 / 0.058.",
    function (g) {
      var i, a = [];
      a.push(TX(g, 55, 118, "mAP on held-out evaluation videos (Table 2)", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 }));
      var rows = [
        ["Fully connected (5M)", 0.058, "0.851", C.grey],
        ["AlexNet (5M)", 0.115, "0.894", C.blue],
        ["VGG (5M)", 0.161, "0.911", C.blue],
        ["Inception V3 (5M)", 0.181, "0.918", C.blue],
        ["ResNet-50 (5M)", 0.182, "0.916", C.teal],
        ["ResNet-50 (17M)", 0.212, "0.926", C.teal]
      ];
      var bars = [], vals = [];
      for (i = 0; i < rows.length; i++) {
        var y = 136 + i * 42;
        a.push(TX(g, 230, y + 19, rows[i][0], { "font-size": 14.5, fill: C.sub, "text-anchor": "end", opacity: 0 }));
        var w = rows[i][1] * 2000;
        bars.push(S("rect", { x: 240, y: y, width: 0, height: 26, rx: 4, fill: rows[i][3], opacity: 0.9 }, g));
        a.push(bars[i]);
        vals.push(TX(g, 240 + w + 12, y + 19, rows[i][1].toFixed(3), { "font-size": 16, "font-weight": 700, fill: rows[i][3], opacity: 0 }));
        a.push(vals[i]);
        a.push(TX(g, 905, y + 19, "AUC " + rows[i][2], { "font-size": 13, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      }
      a.push(TX(g, 240, 400, "steps in brackets; the last row trains 3.4x longer, LR dropped after 13M steps", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.teal, label: "AUC, best model" },
        { x: 480, c: C.teal, label: "mAP, best model" },
        { x: 790, c: C.orange, label: "training time, best model" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n, i;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          for (i = 0; i < bars.length; i++) {
            bars[i].setAttribute("width", rows[i][1] * 2000 * ease((t - 0.12 - i * 0.05) / 0.4));
          }
          cnt.set(t > 0.9 ? ["0.926", "0.212", "356 h"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — scaling data & labels ============ */
  step("Step 4 — what actually drives the gain: data. AUC climbs 0.868 -> 0.923 as training videos go 23K -> 70M, while cutting labels 3K -> 400 costs almost nothing.",
    "Table 4: 23K videos -> 0.868 AUC; 70M -> 0.923. Table 3: 400 labels nearly match 3K.",
    function (g) {
      var i, a = [];
      a.push(TX(g, 90, 118, "AUC vs training-set size (Table 4)", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 }));
      /* grid */
      var gl = [[380, "0.85"], [320, "0.87"], [260, "0.89"], [200, "0.91"], [140, "0.93"]];
      for (i = 0; i < gl.length; i++) {
        a.push(S("line", { x1: 90, y1: gl[i][0], x2: 570, y2: gl[i][0], stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
        a.push(TX(g, 82, gl[i][0] + 4, gl[i][1], { "font-size": 12, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      }
      var cols = [["23K", 0.868, C.blue], ["70K", 0.909, C.blue], ["700K", 0.921, C.teal], ["7M", 0.922, C.teal], ["70M", 0.923, C.teal]];
      var rects = [], tops = [];
      for (i = 0; i < cols.length; i++) {
        var cx = 130 + i * 90, h = (cols[i][1] - 0.85) / 0.08 * 240;
        rects.push(S("rect", { x: cx - 28, y: 380, width: 56, height: 0, rx: 3, fill: cols[i][2], opacity: 0.9 }, g));
        a.push(rects[i]);
        tops.push(TX(g, cx, 380 - h - 8, cols[i][1].toFixed(3), { "font-size": 14, "font-weight": 700, fill: cols[i][2], "text-anchor": "middle", opacity: 0 }));
        a.push(tops[i]);
        a.push(TX(g, cx, 402, cols[i][0], { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      /* right card: labels saturate (Table 3) */
      a.push(S("rect", { x: 600, y: 132, width: 310, height: 252, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 622, 162, "LABELS SATURATE TOO (TABLE 3)", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 622, 196, "400-label eval, ResNet-50:", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 622, 228, "3K labels:  AUC 0.930, mAP 0.381", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 622, 254, "400 labels: AUC 0.928, mAP 0.376", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 622, 292, "7.5x fewer labels:", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 622, 316, "costs just 0.005 AUC", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 622, 352, "128-d bottleneck: AUC 0.930 -> 0.919", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.teal, label: "AUC at 70M videos" },
        { x: 480, c: C.blue, label: "AUC at 7M videos" },
        { x: 790, c: C.orange, label: "gain from 10x more data" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n, i;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          for (i = 0; i < rects.length; i++) {
            var h = (cols[i][1] - 0.85) / 0.08 * 240 * ease((t - 0.15 - i * 0.07) / 0.4);
            rects[i].setAttribute("height", h);
            rects[i].setAttribute("y", 380 - h);
          }
          cnt.set(t > 0.9 ? ["0.923", "0.922", "+0.001"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — headline: Audio Set transfer ============ */
  step("Step 5 — the payoff: reuse the pretrained CNN as a feature extractor. On Audio Set auto-tagging, embeddings more than double mAP over raw log-mel inputs (0.137 to 0.314).",
    "Sec. 4.4: CNN embeddings lift Audio Set AED mAP 0.137 -> 0.314 (AUC 0.904 -> 0.959).",
    function (g) {
      var i, a = [];
      a.push(TX(g, 55, 128, "Transfer: Audio Set auto-tagging (Sec. 4.4)", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 156, "same tiny classifier head, two inputs - 3,000 h of Audio Set, ~0.05% of YouTube-100M", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var bars = [
        { y: 224, w: 0.137 / 0.35 * 560, c: C.grey, lab: "FC on log-mel patches (64x20)", val: "0.137 mAP", auc: "AUC 0.904 · d' 1.846", vc: C.sub },
        { y: 314, w: 0.314 / 0.35 * 560, c: C.teal, lab: "FC on CNN embeddings (ResNet-50)", val: "0.314 mAP", auc: "AUC 0.959 · d' 2.452", vc: C.teal }
      ];
      for (i = 0; i < bars.length; i++) {
        var b = bars[i];
        a.push(TX(g, 120, b.y - 10, b.lab, { "font-size": 14.5, fill: C.sub, opacity: 0 }));
        a.push(S("rect", { x: 120, y: b.y, width: 0, height: 34, rx: 5, fill: b.c, opacity: 0.9 }, g));
        bars[i].rect = g.lastChild;
        a.push(TX(g, 905, b.y + 24, b.auc, { "font-size": 13, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      }
      var valTx = [];
      for (i = 0; i < bars.length; i++) {
        valTx.push(TX(g, 120 + bars[i].w + 12, bars[i].y + 25, bars[i].val, { "font-size": 17, "font-weight": 700, fill: bars[i].vc, opacity: 0 }));
        a.push(valTx[i]);
      }
      a.push(TX(g, 120, 396, "pretrained embeddings more than double mAP - the 70M-video training set lives in the features", { "font-size": 15, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.teal, label: "mAP, embeddings" },
        { x: 480, c: C.teal, label: "AUC, embeddings" },
        { x: 790, c: C.orange, label: "d-prime, embeddings" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n, i;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          for (i = 0; i < bars.length; i++) {
            bars[i].rect.setAttribute("width", bars[i].w * ease((t - 0.2 - i * 0.18) / 0.4));
          }
          cnt.set(t > 0.9 ? ["0.314", "0.959", "2.452"] : ["", "", ""]);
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
    TX(svg, 40, 54, "Audio's ImageNet moment: 70M videos", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hershey et al. (Google) · ICASSP 2017 | weak labels train image CNNs on log-mel patches", { "font-size": 17, fill: C.sub });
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