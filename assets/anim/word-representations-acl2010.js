/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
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
  /* ============ scene 1 — one corpus, three factories ============ */
  step("Step 1: one unlabeled corpus feeds three unsupervised feature factories.",
    "RCV1 (63M words) is cleaned down to 37M words / 1.3M sentences / 269K types — no labels used",
    function (g) {
      TX(g, 60, 126, "Semi-supervised pipeline: unsupervised features, supervised models", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var raw = S("g", {}, g);
      box(raw, 60, 170, 160, 110, C.blue, "");
      TX(raw, 140, 200, "RCV1 corpus", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(raw, 140, 228, "63M words", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(raw, 140, 250, "3.3M sentences", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(raw, 224, 225, 268, 225, C.blue);
      var mid = S("g", {}, g);
      box(mid, 272, 170, 190, 110, C.teal, "");
      TX(mid, 367, 198, "Cleaning", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(mid, 367, 222, "strip tags, split contractions,", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(mid, 367, 240, "filter short sentences", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(mid, 367, 264, "keeps 58% of words, 41% of sents", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var facs = [
        { y: 140, c: C.violet, t: "Brown clusters", s: "agglomerative K-means, K = 100…3200" },
        { y: 235, c: C.orange, t: "C&W embeddings", s: "neural ranking model, 25–200 dims" },
        { y: 330, c: C.red, t: "HLBL embeddings", s: "log-bilinear softmax, 50–100 dims" }
      ];
      for (var i = 0; i < 3; i++) {
        var f = facs[i];
        arrow(mid, 466, 225, 512, f.y + 32, f.c);
        var fg = S("g", {}, g);
        fg.setAttribute("opacity", 0);
        box(fg, 516, f.y, 300, 64, f.c, "");
        TX(fg, 532, f.y + 26, f.t, { "font-size": 15, fill: f.c, "font-weight": 700 });
        TX(fg, 532, f.y + 48, f.s, { "font-size": 12, fill: C.dim });
        facs[i].g = fg;
      }
      TX(g, 60, 330, "no task labels — features are", { "font-size": 13, fill: C.sub });
      TX(g, 60, 350, "fully unsupervised", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "cleaned words (of 63M)" },
        { x: 480, c: C.blue, label: "cleaned sentences (of 3.3M)" },
        { x: 720, c: C.violet, label: "word types in vocabulary" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          raw.setAttribute("opacity", clamp(e * 4, 0, 1));
          mid.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          facs.forEach(function (f, j) { f.g.setAttribute("opacity", clamp(e * 4 - 2 - j * 0.5, 0, 1)); });
          ctr.set(["37M", "1.3M", "269K"]);
        }
      };
    });

  /* ============ scene 2 — the scaling rule ============ */
  step("Step 2: embeddings need one hyperparameter — their scale. Every curve peaks near σ = 0.1.",
    "Eq. 1 rescales the embedding matrix; Fig. 1 shows C&W and HLBL of all sizes share the same optimum",
    function (g) {
      TX(g, 60, 126, "Scaling of word embeddings (Sec. 7.2, Fig. 1)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var eq = S("g", {}, g);
      box(eq, 60, 150, 300, 96, C.teal, "");
      TX(eq, 210, 184, "E ← σ · E / stddev(E)", { "font-size": 20, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(eq, 210, 210, "embeddings are zero-mean;", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(eq, 210, 228, "σ sets their new standard deviation", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(eq, 60, 276, "Too large σ → real-valued embeddings drown", { "font-size": 13, fill: C.dim });
      TX(eq, 60, 298, "out the baseline's binary features.", { "font-size": 13, fill: C.dim });
      TX(eq, 60, 330, "Turian et al. (2009) had no default.", { "font-size": 13, fill: C.sub });
      TX(eq, 60, 352, "Here: std. dev. 0.1 works everywhere.", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      var plot = S("g", {}, g);
      S("line", { x1: 560, y1: 360, x2: 840, y2: 360, stroke: C.line, "stroke-width": 1.4 }, plot);
      S("line", { x1: 560, y1: 360, x2: 560, y2: 140, stroke: C.line, "stroke-width": 1.4 }, plot);
      ["0.001", "0.01", "0.1", "1"].forEach(function (s, i) {
        TX(plot, 560 + i * 93, 380, s, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      });
      TX(plot, 840, 380, "σ (log)", { "font-size": 12, fill: C.dim, "text-anchor": "end", dy: 18 });
      TX(plot, 552, 152, "val F1", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      var curves = [
        { pts: [[0, 93.8], [1, 93.8], [2, 93.8], [3, 93.8]], c: C.dim, lab: "baseline" },
        { pts: [[0, 93.7], [1, 94.35], [2, 94.62], [3, 94.2]], c: C.orange, lab: "C&W 50-dim" },
        { pts: [[0, 93.68], [1, 94.3], [2, 94.55], [3, 94.05]], c: C.red, lab: "HLBL 100-dim" },
        { pts: [[0, 93.66], [1, 94.2], [2, 94.45], [3, 93.95]], c: C.blue, lab: "C&W 25-dim" }
      ];
      curves.forEach(function (cv) {
        cv.path = S("polyline", {
          points: cv.pts.map(function (p) { return (560 + p[0] * 93) + "," + (360 - (p[1] - 93.6) / 1.2 * 200); }).join(" "),
          fill: "none", stroke: cv.c, "stroke-width": 2
        }, plot);
      });
      var opt = S("circle", { cx: 746, cy: 360 - (94.62 - 93.6) / 1.2 * 200, r: 6, fill: "none", stroke: C.orange, "stroke-width": 2 }, plot);
      var optTx = TX(plot, 746, 150, "σ = 0.1", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 800 });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "default scaling σ" },
        { x: 480, c: C.orange, label: "embedding curves tested" },
        { x: 720, c: C.blue, label: "shared optimum" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          eq.setAttribute("opacity", clamp(e * 3, 0, 1));
          curves.forEach(function (cv, j) { cv.path.setAttribute("opacity", clamp(e * 3 - 1 - j * 0.4, 0, 1)); });
          opt.setAttribute("opacity", clamp(e * 3 - 2.6, 0, 1));
          optTx.setAttribute("opacity", clamp(e * 3 - 2.6, 0, 1));
          ctr.set(["0.1", "6", "one spot"]);
        }
      };
    });
  /* ============ scene 3 — capacity and rare words ============ */
  step("Step 3: more capacity helps until it saturates — and rare words decide which factory wins.",
    "Fig. 2: F1 rises with capacity then plateaus; Fig. 3: errors concentrate on rare words",
    function (g) {
      TX(g, 60, 126, "Capacity (Fig. 2) and the rare-word bottleneck (Fig. 3)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var cap = S("g", {}, g);
      box(cap, 60, 150, 380, 250, C.violet, "");
      TX(cap, 250, 176, "Capacity (Fig. 2)", { "font-size": 15, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
      S("line", { x1: 100, y1: 360, x2: 400, y2: 360, stroke: C.line, "stroke-width": 1.2 }, cap);
      S("line", { x1: 100, y1: 360, x2: 100, y2: 200, stroke: C.line, "stroke-width": 1.2 }, cap);
      S("polyline", { points: "100,352 175,300 250,262 325,244 400,238", fill: "none", stroke: C.violet, "stroke-width": 2.4 }, cap);
      ["100", "320", "1000", "3200"].forEach(function (s, i) { TX(cap, 100 + i * 100, 378, s, { "font-size": 12, fill: C.dim, "text-anchor": "middle" }); });
      TX(cap, 250, 394, "# Brown clusters   (and 25/50/100/200 dims for C&W, HLBL)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var rar = S("g", {}, g);
      box(rar, 480, 150, 420, 250, C.red, "");
      TX(rar, 690, 176, "Rare words (Fig. 3)", { "font-size": 15, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      var lines = [
        ["5 positives per epoch (window of 5)", C.sub],
        ["+ 37M / 269K = 138 corruption examples", C.sub],
        ["= only 143 updates per epoch, lr 1e-6…1e-7", C.ink],
        ["→ rare-word embeddings stay near 0", C.red],
        ["Brown: rare words share a cluster centroid", C.teal],
        ["→ fewer test errors on rare words (Fig. 3b)", C.teal]
      ];
      lines.forEach(function (l, i) { TX(rar, 500, 210 + i * 30, l[0], { "font-size": 13, fill: l[1] }); });
      var ctr = makeCounters(g, [
        { x: 240, c: C.violet, label: "clusters tested (100→3200)" },
        { x: 480, c: C.red, label: "rare-word updates / epoch" },
        { x: 720, c: C.teal, label: "corruptions per epoch (37M/269K)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          cap.setAttribute("opacity", clamp(e * 3, 0, 1));
          rar.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          ctr.set(["3200", "143", "138"]);
        }
      };
    });

  /* ============ scene 4 — chunking gains (Table 2) ============ */
  step("Step 4: on chunking, every unsupervised feature beats the baseline CRF — the mix wins.",
    "Table 2 (CoNLL-2000 test F1): gains over the 93.79 baseline; Brown + C&W together add +0.56",
    function (g) {
      TX(g, 60, 126, "Chunking: test-F1 gain over baseline CRF (Table 2)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var base = 380, vals = [0.21, 0.31, 0.32, 0.56], labs = ["HLBL\n50-dim", "C&W\n50-dim", "Brown\n3200", "Brown\n+C&W"], cols = [C.red, C.orange, C.violet, C.teal];
      var bars = [];
      for (var i = 0; i < 4; i++) {
        var x = 130 + i * 170, h = vals[i] / 0.6 * 200;
        var bg = S("g", {}, g);
        var r = S("rect", { x: x, y: base, width: 90, height: 0, rx: 4, fill: cols[i], opacity: 0.85 }, bg);
        TX(bg, x + 45, base + 22, labs[i].replace("\n", " "), { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        var vt = TX(bg, x + 45, base - h - 10, "+" + vals[i].toFixed(2), { "font-size": 15, fill: cols[i], "text-anchor": "middle", "font-weight": 800 });
        bars.push({ r: r, h: h, vt: vt });
      }
      S("line", { x1: 100, y1: base, x2: 820, y2: base, stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 100, 152, "Reference: Suzuki & Isozaki (2008) reach 95.15 — but with 1B unlabeled words,", { "font-size": 13, fill: C.dim });
      TX(g, 100, 172, "this recipe gets within 0.8 F1 using only 37M.", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "best gain here (Brown+C&W)" },
        { x: 480, c: C.blue, label: "best test F1 (Brown+C&W)" },
        { x: 720, c: C.orange, label: "unlabeled words used" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, j) {
            var p = clamp(e * 5 - j, 0, 1);
            b.r.setAttribute("height", b.h * p);
            b.r.setAttribute("y", base - b.h * p);
            b.vt.setAttribute("opacity", p);
          });
          ctr.set(["+0.56", "94.35", "37M"]);
        }
      };
    });

  /* ============ scene 5 — NER headline (Table 3) ============ */
  step("Step 5: on NER the gap widens — 37M unlabeled words lift test F1 by 6 points and MUC7 by 17.",
    "Table 3 (CoNLL-03 / MUC7 F1): baseline 84.39 → All+Nonlocal 90.36; MUC7 67.48 → 84.15",
    function (g) {
      TX(g, 60, 126, "NER: CoNLL-03 test F1 as features stack up (Table 3)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var base = 380, vals = [84.39, 86.52, 89.31, 90.36], labs = ["Baseline", "+Nonlocal", "Brown+C&W", "All+Nonlocal"], cols = [C.dim, C.blue, C.violet, C.teal];
      var bars = [];
      for (var i = 0; i < 4; i++) {
        var x = 130 + i * 170, h = (vals[i] - 83.5) / 7.5 * 200;
        var bg = S("g", {}, g);
        var r = S("rect", { x: x, y: base, width: 90, height: 0, rx: 4, fill: cols[i], opacity: 0.85 }, bg);
        TX(bg, x + 45, base + 24, labs[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        var vt = TX(bg, x + 45, base - h - 10, vals[i].toFixed(2), { "font-size": 15, fill: cols[i], "text-anchor": "middle", "font-weight": 800 });
        bars.push({ r: r, h: h, vt: vt });
      }
      S("line", { x1: 100, y1: base, x2: 820, y2: base, stroke: C.line, "stroke-width": 1.4 }, g);
      var muc = S("g", {}, g);
      TX(muc, 100, 168, "Out-of-domain MUC7: 67.48 → 84.15 F1 (+16.7) — same features, unseen genre.", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      TX(muc, 100, 192, "Lin & Wu (2009) needed 700B unlabeled words for 90.90; this uses 37M for 90.36.", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "CoNLL-03 test F1 (All+Nonlocal)" },
        { x: 480, c: C.orange, label: "MUC7 F1 (All+Nonlocal)" },
        { x: 720, c: C.blue, label: "gain over baseline (CoNLL-03)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, j) {
            var p = clamp(e * 5 - j, 0, 1);
            b.r.setAttribute("height", b.h * p);
            b.r.setAttribute("y", base - b.h * p);
            b.vt.setAttribute("opacity", p);
          });
          muc.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["90.36", "84.15", "+5.97"]);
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
    TX(svg, 40, 54, "Word Representations, ACL 2010", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Turian, Ratinov & Bengio, ACL 2010 — unsupervised features + one scaling rule (σ = 0.1).",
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