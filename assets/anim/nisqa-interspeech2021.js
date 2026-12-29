/* NISQA (Interspeech 2021) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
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
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: the data problem ---------- */
  step("Quality without a reference needs many rated calls",
    "81 datasets: 59 train, 18 val, 4 test; 8 new sets rated via ITU-T P.808", function (g) {
    S("rect", { x: 70, y: 116, width: 250, height: 90, rx: 4, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    var i;
    for (i = 0; i < 24; i++) {
      var h = 6 + ((i * 7) % 5) * 9 + (i % 3 === 0 ? 22 : 0);
      S("rect", { x: 78 + i * 10, y: 161 - h / 2, width: 6, height: h, fill: i % 7 === 3 ? C.red : C.teal, opacity: 0.75 }, g);
    }
    TX(g, 195, 224, "degraded call, no clean reference", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var qs = ["how bad?", "too noisy?", "choppy?" ];
    for (i = 0; i < 3; i++) {
      S("rect", { x: 360, y: 116 + i * 34, width: 100, height: 26, rx: 6, fill: "#141b23", stroke: C.dim, "stroke-width": 1 }, g);
      TX(g, 410, 134 + i * 34, qs[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    S("rect", { x: 360, y: 218, width: 100, height: 26, rx: 6, fill: "#141b23", stroke: C.dim, "stroke-width": 1 }, g);
    TX(g, 410, 236, "loudness?", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var cards = [
      ["81 datasets", "59 train, 18 val, 4 test"],
      ["72,903 files", "8 new sets crowd-rated (P.808)"],
      ["0 references", "from degraded speech alone"]
    ];
    for (i = 0; i < 3; i++) {
      var x = 540 + (i % 2) * 210, y = 110 + Math.floor(i / 2) * 76;
      S("rect", { x: x, y: y, width: 196, height: 62, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, x + 98, y + 26, cards[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, x + 98, y + 46, cards[i][1], { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    }
    S("rect", { x: 540, y: 262, width: 406, height: 52, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 743, 284, "NISQA: CNN + self-attention + attention pooling", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 743, 304, "one model predicts MOS and four dimensions", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 70, y: 262, width: 250, height: 52, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 195, 284, "old baselines: P.563, ANIQUE+", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 195, 304, "hand-crafted or tiny, narrowband only", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.blue, label: "datasets collected" },
      { x: 480, c: C.teal, label: "training files" },
      { x: 720, c: C.dim, label: "reference signals" }
    ]);
    cnt.set(["81", "72903", "0"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 2: segmentation ---------- */
  step("Cut the spectrum into overlapping 150 ms segments",
    "48 mel bands, 20 ms window, 10 ms hop; hop 4 frames gives 73% overlap", function (g) {
    var i;
    for (i = 0; i < 40; i++) {
      S("rect", { x: 80 + i * 20, y: 118, width: 14, height: 46, fill: C.dim, opacity: 0.25 + (i % 4) * 0.1 }, g);
    }
    TX(g, 250, 182, "mel frames (10 ms hop)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 700, 182, "250 segments per 10 s of speech", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    var win = S("rect", { x: 76, y: 112, width: 294, height: 58, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
    var segs = [];
    for (i = 0; i < 7; i++) {
      var x = 80 + i * 80;
      var r = S("rect", { x: x, y: 214, width: 294, height: 40, rx: 4, fill: i % 2 ? C.blue : C.teal, opacity: 0.16 }, g);
      segs.push(r);
    }
    S("line", { x1: 80, y1: 206, x2: 374, y2: 206, stroke: C.ink, "stroke-width": 1.5 }, g);
    TX(g, 227, 200, "15 frames = 150 ms", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
    S("line", { x1: 80, y1: 272, x2: 160, y2: 272, stroke: C.orange, "stroke-width": 1.5 }, g);
    TX(g, 170, 276, "hop 4 frames = 40 ms (73% overlap)", { "font-size": 12, fill: C.orange });
    S("rect", { x: 80, y: 292, width: 800, height: 46, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 480, 312, "each segment is seen by the SAME framewise CNN", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 330, "overlap keeps events that sit on a segment border", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "ms per segment" },
      { x: 480, c: C.orange, label: "ms hop (73% overlap)" },
      { x: 720, c: C.blue, label: "segments per 10 s" }
    ]);
    cnt.set(["150", "40", "250"]);
    return { update: function (t) {
      var span = 480;
      win.setAttribute("x", 76 + t * span);
      win.setAttribute("opacity", 0.9);
      return {};
    } };
  });

  /* ---------- scene 3: framewise CNN ---------- */
  step("One small CNN embeds each segment alone",
    "6 conv + 3 max-pool: 48x15 to 6x3, flatten 384; Table 1 median PCC 0.870 vs FFN 0.812", function (g) {
    var i, j;
    for (i = 0; i < 15; i++) {
      for (j = 0; j < 10; j++) {
        S("rect", { x: 80 + i * 8, y: 120 + j * 8, width: 7, height: 7, fill: (i * 3 + j) % 5 === 0 ? C.teal : C.dim, opacity: 0.3 + ((i + j) % 3) * 0.2 }, g);
      }
    }
    TX(g, 140, 214, "48 x 15 mel segment", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 210, y1: 160, x2: 250, y2: 160, stroke: C.dim, "stroke-width": 1.5 }, g);
    for (i = 0; i < 6; i++) {
      for (j = 0; j < 3; j++) {
        S("rect", { x: 260 + i * 14, y: 140 + j * 14, width: 12, height: 12, fill: (i + j) % 2 ? C.blue : C.teal, opacity: 0.7 }, g);
      }
    }
    TX(g, 302, 200, "6 x 3 after pooling", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 356, y1: 160, x2: 396, y2: 160, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("rect", { x: 406, y: 132, width: 120, height: 56, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 466, 156, "384-d", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 466, 176, "embedding", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var bars = [["skip", 0.772, C.red], ["FFN", 0.812, C.orange], ["CNN", 0.870, C.teal]];
    TX(g, 640, 122, "framewise ablation (Table 1)", { "font-size": 12, fill: C.dim });
    for (i = 0; i < 3; i++) {
      var w = (bars[i][1] - 0.7) * 900;
      S("rect", { x: 700, y: 134 + i * 26, width: w, height: 16, rx: 3, fill: bars[i][2], opacity: 0.85 }, g);
      TX(g, 690, 147 + i * 26, bars[i][0], { "font-size": 12, fill: C.sub, "text-anchor": "end" });
      TX(g, 708 + w, 147 + i * 26, bars[i][1].toFixed(3), { "font-size": 12, fill: C.ink });
    }
    S("rect", { x: 80, y: 292, width: 800, height: 46, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 480, 312, "final conv has no width padding: 64 filters x 6 x 1 = 384", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 330, "one weight set scans the whole utterance", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.blue, label: "conv layers" },
      { x: 480, c: C.orange, label: "max-pool layers" },
      { x: 720, c: C.teal, label: "embedding dims" }
    ]);
    cnt.set(["6", "3", "384"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 4: self-attention ---------- */
  step("Single-head attention lets every segment read every other",
    "2 transformer-encoder blocks, d_tf = 64; Table 2: SA 0.870 vs LSTM 0.866 median PCC", function (g) {
    var i;
    var n = 8;
    for (i = 0; i < n; i++) {
      S("rect", { x: 90 + i * 100, y: 170, width: 76, height: 40, rx: 6, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 128 + i * 100, 195, "y" + (i + 1), { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    }
    for (i = 0; i < n - 1; i++) {
      var x1 = 128 + i * 100, x2 = 128 + (i + 1) * 100;
      S("path", { d: "M " + x1 + " 166 Q " + (x1 + x2) / 2 + " " + (140 - (i % 3) * 6) + " " + x2 + " 166", fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0.5 }, g);
    }
    for (i = 0; i < n - 3; i++) {
      var a = 128 + i * 100, b = 128 + (i + 3) * 100;
      S("path", { d: "M " + a + " 162 Q " + (a + b) / 2 + " 118 " + b + " 162", fill: "none", stroke: C.orange, "stroke-width": 1.5, opacity: 0.5 }, g);
    }
    TX(g, 480, 246, "one head, all pairs, any distance", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 90, y: 268, width: 380, height: 52, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 280, 290, "baseline: bidirectional LSTM", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 280, 308, "128 units per direction", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 500, y: 268, width: 380, height: 52, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 690, 290, "chosen: 2 SA blocks, 1 head", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 690, 308, "hybrids (LSTM-SA, SA-LSTM) add nothing", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.blue, label: "encoder blocks" },
      { x: 480, c: C.orange, label: "attention heads" },
      { x: 720, c: C.teal, label: "embedding dim d_tf" }
    ]);
    cnt.set(["2", "1", "64"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 5: attention pooling ---------- */
  step("Pooling is a learned vote over the segments",
    "FFN score, masked softmax, weighted sum; Table 3: attention 0.870 vs avg 0.867", function (g) {
    var i;
    var score = [0.2, 0.15, 0.3, 0.25, 0.5, 0.75, 0.9, 0.8];
    TX(g, 90, 122, "segment scores s_i (FFN, hidden 128)", { "font-size": 12, fill: C.dim });
    for (i = 0; i < 8; i++) {
      var h = score[i] * 120;
      S("rect", { x: 90 + i * 62, y: 250 - h, width: 40, height: h, rx: 3, fill: score[i] > 0.45 ? C.teal : C.red, opacity: 0.8 }, g);
      TX(g, 110 + i * 62, 268, "y" + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    S("line", { x1: 80, y1: 250, x2: 590, y2: 250, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 90, 292, "softmax weights a_i (padding masked)", { "font-size": 12, fill: C.dim });
    var ws = S("g", { opacity: 0 }, g);
    var wsum = 4.6;
    for (i = 0; i < 8; i++) {
      var w = score[i] / wsum * 150;
      S("rect", { x: 90 + i * 62, y: 300, width: 40, height: w, rx: 3, fill: C.blue, opacity: 0.85 }, ws);
    }
    S("line", { x1: 610, y1: 200, x2: 650, y2: 200, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("rect", { x: 660, y: 160, width: 130, height: 80, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 725, 190, "z =", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 725, 214, "sum a_i y_i", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
    S("line", { x1: 725, y1: 246, x2: 725, y2: 276, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("rect", { x: 660, y: 282, width: 130, height: 44, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g);
    TX(g, 725, 309, "FC -> MOS", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    S("rect", { x: 90, y: 340, width: 470, height: 44, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 325, 358, "average pooling = all weights equal", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 325, 376, "cannot express recency or worst-moment weighting", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "FFN hidden units" },
      { x: 480, c: C.blue, label: "rating heads on shared trunk" },
      { x: 720, c: C.orange, label: "segments voted (per 10 s)" }
    ]);
    cnt.set(["128", "5", "250"]);
    return { update: function (t) {
      ws.setAttribute("opacity", t);
      return {};
    } };
  });

  /* ---------- scene 6: headline result ---------- */
  step("On conversational and live calls NISQA leads",
    "r after first-order mapping; TEST LIVETALK has no reference, so double-ended models are N/A", function (g) {
    var i, j;
    var sets = ["VAL LIVE", "TEST P501", "TEST LIVETALK"];
    var nisqa = [0.82, 0.95, 0.90];
    var p563 = [0.42, 0.72, 0.70];
    var polqa = [0.67, 0.95, -1];
    var cols = [C.teal, C.red, C.blue];
    var names = ["NISQA", "P.563", "POLQA"];
    for (i = 0; i < 3; i++) {
      var gx = 110 + i * 250;
      TX(g, gx + 75, 122, sets[i], { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      for (j = 0; j < 3; j++) {
        var v = [nisqa, p563, polqa][j][i];
        if (v < 0) {
          TX(g, gx + 10 + j * 50, 250, "N/A", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
          continue;
        }
        var h = v * 200;
        S("rect", { x: gx + j * 50, y: 360 - h, width: 34, height: h, rx: 3, fill: cols[j], opacity: 0.85 }, g);
        TX(g, gx + 17 + j * 50, 354 - h, v.toFixed(2), { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
      }
    }
    S("line", { x1: 90, y1: 360, x2: 860, y2: 360, stroke: C.line, "stroke-width": 1 }, g);
    for (j = 0; j < 3; j++) {
      S("rect", { x: 620 + j * 90, y: 386, width: 14, height: 14, fill: cols[j], opacity: 0.85 }, g);
      TX(g, 640 + j * 90, 398, names[j], { "font-size": 12, fill: C.sub });
    }
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "r on TEST LIVETALK (real calls)" },
      { x: 480, c: C.blue, label: "r on TEST P501" },
      { x: 720, c: C.orange, label: "RMSE on LIVETALK" }
    ]);
    cnt.set(["0.90", "0.95", "0.35"]);
    return { update: function (t) { return {}; } };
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
    TX(svg, 40, 54, "NISQA: A Vote Over Speech Segments", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mittag, Naderi, Chehadi & Möller · Interspeech 2021 · 81 rated datasets, one learned pooling vote",
      { "font-size": 16, fill: C.sub });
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