/* Pythia (ICML 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/pythia-icml2023.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc"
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

  /* ============ scene 1 — the suite: 8 sizes, one fixed data order ============ */
  step("The suite: 8 model sizes (70M → 12B), each trained on the exact same fixed token order — 16 models, released publicly.",
    "Two copies of the suite: trained on the Pile and on deduplicated Pile · EleutherAI · 544,280 A100-hours total.",
    function (g) {
      TX(g, 60, 148, "Same corpus, same order, 8 sizes — only scale changes", { "font-size": 18, fill: C.sub });
      var sizes = ["70M", "160M", "410M", "1B", "1.4B", "2.8B", "6.9B", "12B"];
      var chips = [], i;
      for (i = 0; i < 8; i++) {
        var cx = 70 + i * 105;
        var h = 40 + i * 26;
        chips.push(S("rect", { x: cx, y: 330 - h, width: 80, height: 0, rx: 6,
          fill: i === 7 ? C.teal : C.blue, opacity: i === 7 ? 0.85 : 0.3 }, g));
        TX(g, cx + 40, 352, sizes[i], { "font-size": 15, fill: i === 7 ? C.teal : C.sub,
          "text-anchor": "middle", "font-weight": i === 7 ? 700 : 400 });
      }
      /* the fixed data stream above */
      var stream = [];
      for (i = 0; i < 26; i++) {
        stream.push(S("rect", { x: 70 + i * 32, y: 168, width: 24, height: 14, rx: 3,
          fill: C.purple, opacity: 0 }, g));
      }
      TX(g, 70, 155, "one fixed token stream (The Pile, identical order for every size)", { "font-size": 14, fill: C.purple });
      var note = TX(g, 560, 235, "16 models: {8 sizes} × {Pile, deduped Pile}", { "font-size": 16, fill: C.ink, opacity: 0 });
      var note2 = TX(g, 560, 265, "every weight + optimizer state released", { "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "model sizes" },
        { x: 500, c: C.purple, label: "total weights released" },
        { x: 790, c: C.teal, label: "A100-hours trained" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 8; k++) {
            var h2 = (40 + k * 26) * clamp(e * 2 - k * 0.12, 0, 1);
            chips[k].setAttribute("y", 330 - h2);
            chips[k].setAttribute("height", h2);
          }
          for (var j = 0; j < 26; j++) {
            stream[j].setAttribute("opacity", clamp(e * 3 - j * 0.08, 0, 0.7));
          }
          note.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          note2.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          ctr.set(["8", e > 0.85 ? "16" : "…", "544,280"]);
        }
      };
    });

  /* ============ scene 2 — dense checkpoints: 154 snapshots per model ============ */
  step("Dense checkpoints: snapshot at init, then every 2,097,152,000 tokens — 10 log-spaced early + 143 even + init = 154 per model.",
    "299,892,736,000 tokens per model · spacing = 1,000 iterations at a uniform 2M-token batch.",
    function (g) {
      TX(g, 60, 150, "Checkpoint timeline — 299,892,736,000 tokens of training data", { "font-size": 17, fill: C.sub });
      var x0 = 70, x1 = 890, yT = 230;
      S("line", { x1: x0, y1: yT, x2: x1, y2: yT, stroke: C.line, "stroke-width": 3 }, g);
      /* 10 log-spaced ticks on the left third */
      var ticks = [], i;
      for (i = 0; i < 10; i++) {
        var fx = x0 + 30 + i * (240 / 9);
        ticks.push(S("rect", { x: fx - 2, y: yT - 12, width: 4, height: 24, rx: 2, fill: C.orange, opacity: 0 }, g));
      }
      /* dense even ticks across the rest */
      var even = [];
      for (i = 0; i < 36; i++) {
        var ex = x0 + 300 + i * ((x1 - 300) / 35);
        even.push(S("rect", { x: ex - 1, y: yT - 7, width: 2, height: 14, fill: C.teal, opacity: 0 }, g));
      }
      TX(g, x0, yT + 42, "init + 10 log-spaced early checkpoints (dense where change is fast)", { "font-size": 14, fill: C.orange });
      TX(g, 520, yT + 42, "then every 2,097,152,000 tokens → 143 evenly spaced", { "font-size": 14, fill: C.teal });
      var math = TX(g, 60, 330, "299,892,736,000 ÷ 2,097,152,000 = 143   →   143 + 10 + 1 = 154 checkpoints", { "font-size": 19, "font-weight": 700, fill: C.ink, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "checkpoints per model" },
        { x: 500, c: C.orange, label: "token spacing" },
        { x: 790, c: C.blue, label: "iterations between snaps" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 10; k++) ticks[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.1, 0, 1));
          for (var j = 0; j < 36; j++) even[j].setAttribute("opacity", clamp(e * 2.4 - 0.6 - j * 0.03, 0, 0.9));
          math.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          ctr.set([e > 0.9 ? "154" : "…", "2.097B", "1,000"]);
        }
      };
    });
  /* ============ scene 3 — the bias intervention ============ */
  step("Intervention: resume training 21B tokens (7%) before the end with masculine→feminine pronoun swaps — bias drops without a LAMBADA dip.",
    "Also a stronger 63B-token (21%) intervention on Pythia-1.4B-deduped · WinoBias + CrowS-Pairs measure the effect.",
    function (g) {
      TX(g, 60, 150, "The corpus is the control knob: retrain the tail with swapped pronouns", { "font-size": 18, fill: C.sub });
      /* timeline of one model's training */
      var x0 = 70, x1 = 890, yT = 225;
      S("line", { x1: x0, y1: yT, x2: x1, y2: yT, stroke: C.line, "stroke-width": 4 }, g);
      var orig = S("rect", { x: x0, y: yT - 8, width: 0, height: 16, rx: 4, fill: C.blue, opacity: 0.5 }, g);
      var inter = S("rect", { x: 0, y: yT - 8, width: 0, height: 16, rx: 4, fill: C.red, opacity: 0 }, g);
      var lab1 = TX(g, x0 + 60, yT - 20, "normal Pile text", { "font-size": 14, fill: C.blue, opacity: 0 });
      var lab2 = TX(g, 0, yT + 34, "21B tokens (7%): he/she swapped", { "font-size": 14, fill: C.red, opacity: 0 });
      /* bias metric bars before / after */
      TX(g, 60, 305, "CrowS-Pairs bias (larger models start more biased):", { "font-size": 15, fill: C.sub });
      var bB = [], bA = [], vB = [], vA = [], names = ["70M", "410M", "1.4B", "6.9B"], before = [55, 68, 78, 88];
      for (var i = 0; i < 4; i++) {
        var y = 320 + i * 22;
        TX(g, 60, y + 12, names[i], { "font-size": 13, fill: C.dim });
        bB.push(S("rect", { x: 130, y: y, width: before[i] * 5, height: 14, rx: 3, fill: C.red, opacity: 0.35 }, g));
        bA.push(S("rect", { x: 130, y: y, width: 0, height: 14, rx: 3, fill: C.teal, opacity: 0.8 }, g));
      }
      var ok = TX(g, 560, 330, "LAMBADA accuracy: no dip after the swap", { "font-size": 15, fill: C.teal, opacity: 0 });
      var ok2 = TX(g, 560, 358, "bias ↓ for all sizes — most for the largest", { "font-size": 15, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "tokens re-trained (7%)" },
        { x: 500, c: C.red, label: "stronger run on 1.4B" },
        { x: 790, c: C.teal, label: "LAMBADA change" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          orig.setAttribute("width", (x1 - x0) * 0.93 * clamp(e * 2, 0, 1));
          lab1.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          inter.setAttribute("x", x0 + (x1 - x0) * 0.93);
          inter.setAttribute("width", (x1 - x0) * 0.07 * clamp(e * 2.4 - 1.2, 0, 1));
          lab2.setAttribute("opacity", clamp(e * 2.4 - 1.6, 0, 1));
          lab2.setAttribute("x", x0 + (x1 - x0) * 0.72);
          for (var k = 0; k < 4; k++) {
            var p = clamp(e * 2.4 - 1.2 - k * 0.15, 0, 1);
            bA[k].setAttribute("width", before[k] * 5 * (1 - 0.62 * p));
          }
          ok.setAttribute("opacity", clamp(e * 2.4 - 1.8, 0, 1));
          ok2.setAttribute("opacity", clamp(e * 2.4 - 2.1, 0, 1));
          ctr.set(["21B", e > 0.85 ? "63B" : "…", "~0"]);
        }
      };
    });

  /* ============ scene 4 — Poisson memorization ============ */
  step("Memorization is rare-event statistics: a 32-token string is (k,ℓ)-memorized if a 32-token context ever pins it — counts follow a Poisson law.",
    "Pr(s | c) = 1 for some k = ℓ = 32-token context, evaluated in batches of 512 · Q-Q plots against Poisson fit closely.",
    function (g) {
      TX(g, 60, 150, "(k, ℓ)-memorization: does a 32-token context determine the next 32 tokens?", { "font-size": 17, fill: C.sub });
      /* context box -> target box */
      var ctx = S("rect", { x: 80, y: 190, width: 260, height: 54, rx: 8, fill: C.blue, opacity: 0.2, stroke: C.blue }, g);
      TX(g, 210, 222, "context  c₁…c₃₂", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      var arr = S("line", { x1: 360, y1: 217, x2: 440, y2: 217, stroke: C.teal, "stroke-width": 3 }, g);
      S("path", { d: "M 440 217 l -14 -8 v 16 z", fill: C.teal }, g);
      var tgt = S("rect", { x: 460, y: 190, width: 260, height: 54, rx: 8, fill: C.teal, opacity: 0, stroke: C.teal }, g);
      TX(g, 590, 222, "target  s₁…s₃₂", { "font-size": 17, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var memo = TX(g, 210, 285, "memorized when the map is 1 : 1 — some context has seen this exact string", { "font-size": 14, fill: C.dim, opacity: 0 });
      /* Poisson side: Q-Q straight line */
      TX(g, 560, 305, "repeat count M over 512 batches", { "font-size": 15, fill: C.sub });
      S("line", { x1: 570, y1: 395, x2: 870, y2: 395, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 570, y1: 395, x2: 570, y2: 315, stroke: C.line, "stroke-width": 2 }, g);
      var qq = S("line", { x1: 580, y1: 390, x2: 580, y2: 390, stroke: C.orange, "stroke-width": 3 }, g);
      var pts = [];
      for (var i = 0; i < 7; i++) {
        pts.push(S("circle", { cx: 595 + i * 42, cy: 385 - i * 11, r: 5, fill: C.purple, opacity: 0 }, g));
      }
      TX(g, 700, 412, "quantiles on the Poisson diagonal → memorized strings are rare events", { "font-size": 13, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "context length k" },
        { x: 500, c: C.teal, label: "target length ℓ" },
        { x: 790, c: C.orange, label: "batch size" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          tgt.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 0.25));
          memo.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          qq.setAttribute("x2", 580 + 270 * clamp(e * 2 - 0.8, 0, 1));
          qq.setAttribute("y2", 390 - 70 * clamp(e * 2 - 0.8, 0, 1));
          for (var k = 0; k < 7; k++) pts[k].setAttribute("opacity", clamp(e * 2.2 - 1.1 - k * 0.08, 0, 0.9));
          ctr.set(["32", "32", "512"]);
        }
      };
    });

  /* ============ scene 5 — term frequency drives few-shot accuracy ============ */
  step("Few-shot skills are corpus statistics: TriviaQA accuracy rises with how often the question's entities appear in that checkpoint's data.",
    "Multiplication x₁ # x₂ (x₁ ∈ [0,99], x₂ ∈ [1,50]) shows the same effect · models under 1B fail even with 16 shots.",
    function (g) {
      TX(g, 60, 150, "TriviaQA 4-shot accuracy vs entity count in training data", { "font-size": 17, fill: C.sub });
      var x0 = 90, yB = 380, w = 640;
      S("line", { x1: x0, y1: yB, x2: x0 + w, y2: yB, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: x0, y1: yB, x2: x0, y2: 190, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, x0 + w - 60, yB + 26, "entity count (binned) →", { "font-size": 14, fill: C.dim });
      TX(g, x0 + 8, 200, "accuracy", { "font-size": 14, fill: C.dim });
      /* rising curve of bins */
      var bins = [0.08, 0.15, 0.28, 0.42, 0.55, 0.66, 0.74, 0.80, 0.84], bars = [], i;
      for (i = 0; i < 9; i++) {
        bars.push(S("rect", { x: x0 + 24 + i * 66, y: yB, width: 44, height: 0, rx: 4,
          fill: i >= 6 ? C.teal : C.blue, opacity: i >= 6 ? 0.8 : 0.35 }, g));
      }
      var note = TX(g, 60, 404, "more frequent entities → better few-shot answers; the effect grows with training", { "font-size": 15, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "arithmetic operands" },
        { x: 500, c: C.teal, label: "shot ceiling below 1B" },
        { x: 790, c: C.purple, label: "corpus = causal factor" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 9; k++) {
            var h = bins[k] * 180 * clamp(e * 2 - k * 0.08, 0, 1);
            bars[k].setAttribute("y", yB - h);
            bars[k].setAttribute("height", h);
          }
          note.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          ctr.set(["99 × 50", e > 0.9 ? "16" : "…", "✓"]);
        }
      };
    });

  /* ============ scene 6 — headline: the 12B gap grows 5.4 → 42.2 ============ */
  step("Headline finding: in the 12B model, the accuracy gap between frequent and rare facts widens from 5.4 to 42.2 points over training.",
    "Table 4 — Δ₀ = top-k minus bottom-k accuracy, checkpoints 13k → 143k steps; gaps grow for k = 0, 4, 16 alike.",
    function (g) {
      TX(g, 90, 150, "12B model: Δ₀ gap between frequent and rare TriviaQA facts", { "font-size": 17, fill: C.sub });
      var x0 = 130, x1 = 880, yB = 380, yT = 185;
      S("line", { x1: x0, y1: yB, x2: x1, y2: yB, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: x0, y1: yB, x2: x0, y2: yT - 10, stroke: C.line, "stroke-width": 2 }, g);
      var vals = [5.4, 16.2, 20.2, 26.0, 36.2, 42.2], steps = ["13k", "39k", "65k", "91k", "117k", "143k"];
      var px = [], py = [], i;
      for (i = 0; i < 6; i++) {
        px.push(x0 + 40 + i * ((x1 - x0 - 60) / 5));
        py.push(yB - (vals[i] / 45) * (yB - yT));
      }
      var path = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 4, "stroke-linecap": "round" }, g);
      var dots = [], labs = [], xlab = [];
      for (i = 0; i < 6; i++) {
        dots.push(S("circle", { cx: px[i], cy: py[i], r: 6, fill: C.teal, opacity: 0 }, g));
        labs.push(TX(g, px[i], py[i] - 16, String(vals[i]), { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        xlab.push(TX(g, px[i], yB + 26, steps[i], { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      }
      TX(g, x0 + 6, yT - 16, "Δ₀ (points)", { "font-size": 13, fill: C.dim });
      var big = TX(g, 160, 245, "5.4 → 42.2", { "font-size": 40, "font-weight": 800, fill: C.teal, opacity: 0 });
      var sub = TX(g, 160, 275, "rare facts lag further behind", { "font-size": 14, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "Δ₀ at 13k steps" },
        { x: 500, c: C.teal, label: "Δ₀ at 143k steps" },
        { x: 790, c: C.blue, label: "checkpoints (steps)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var n = clamp(e * 1.4, 0, 1) * 5;
          var d = "M " + px[0] + " " + py[0];
          for (var k = 1; k < 6; k++) {
            if (n >= k) d += " L " + px[k] + " " + py[k];
            else if (n > k - 1) {
              var f = n - (k - 1);
              d += " L " + (px[k - 1] + (px[k] - px[k - 1]) * f) + " " + (py[k - 1] + (py[k] - py[k - 1]) * f);
              break;
            }
          }
          path.setAttribute("d", d);
          for (var j = 0; j < 6; j++) {
            var o = clamp(n - j + 1, 0, 1);
            dots[j].setAttribute("opacity", o);
            labs[j].setAttribute("opacity", clamp(o * 1.4 - 0.4, 0, 1));
          }
          big.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
          sub.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          ctr.set(["5.4", e > 0.92 ? "42.2" : "…", "143k"]);
        }
      };
    });

  /* ---------- engine (same as other PaperAward animations) ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();

    var root = document.createElement("div");
    root.style.cssText = "background:#0e1217;border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img",
      "aria-label": "Pythia animation" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg, rx: 10 }, svg);

    /* header */
    TX(svg, 40, 54, "Pythia — 154 checkpoints, one fixed data order", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A suite for analyzing LLMs across training and scaling · EleutherAI · ICML 2023 · arXiv 2304.01373",
      { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.sub });

    /* scenes */
    var scenes = [], upd = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: "none" }, svg);
      var fn = STEPS[i].build(g);
      scenes.push(g);
      upd.push(fn && fn.update);
    }
    /* caption bar */
    var capTx = TX(svg, 480, 490, "", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

    /* controls */
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    var btnPrev = document.createElement("button");
    var btnPlay = document.createElement("button");
    var btnNext = document.createElement("button");
    btnPrev.textContent = "Prev"; btnPrev.className = "pwa-nav";
    btnPlay.textContent = "Play"; btnPlay.className = "pwa-play";
    btnNext.textContent = "Next"; btnNext.className = "pwa-nav";
    [btnPrev, btnPlay, btnNext].forEach(function (b) {
      b.style.cssText = "min-height:44px;padding:8px 18px;border-radius:10px;border:1px solid #232c37;background:#161c24;color:#eef3f8;font-size:15px;cursor:pointer;";
      ctl.appendChild(b);
    });
    btnPrev.style.background = "#3b82f6"; btnNext.style.background = "#3b82f6"; btnPlay.style.background = "#2dd4bf";
    btnPrev.style.color = "#0e1217"; btnNext.style.color = "#0e1217"; btnPlay.style.color = "#0e1217";
    btnPrev.style.fontWeight = "700"; btnNext.style.fontWeight = "700"; btnPlay.style.fontWeight = "700";
    var indTx = document.createElement("span");
    indTx.className = "pwa-ind";
    indTx.style.cssText = "color:#9aa8b6;font-size:14px;margin-left:6px;";
    ctl.appendChild(indTx);
    root.appendChild(ctl);

    /* state */
    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var qs = new URLSearchParams(location.search);
    var wantStep = parseInt(qs.get("step"), 10);
    if (wantStep >= 1 && wantStep <= STEPS.length) { idx = wantStep - 1; t = 1; playing = false; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) playing = false;

    function show(i2) {
      for (var k = 0; k < scenes.length; k++) scenes[k].setAttribute("display", k === i2 ? "inline" : "none");
      footerTx.textContent = STEPS[i2].footer;
      capTx.textContent = STEPS[i2].caption;
      indTx.textContent = "step " + (i2 + 1) + " / " + STEPS.length;
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % STEPS.length;
          show(idx);
        }
      }
      if (upd[idx]) upd[idx](clamp(t, 0, 1));
      raf = requestAnimationFrame(tick);
    }
    show(idx);
    raf = requestAnimationFrame(tick);

    btnPrev.addEventListener("click", function () {
      playing = false; btnPlay.textContent = "Play";
      idx = (idx - 1 + STEPS.length) % STEPS.length; t = 1; show(idx);
    });
    btnNext.addEventListener("click", function () {
      playing = false; btnPlay.textContent = "Play";
      idx = (idx + 1) % STEPS.length; t = 0; show(idx);
    });
    btnPlay.addEventListener("click", function () {
      playing = !playing; last = 0;
      btnPlay.textContent = playing ? "Pause" : "Play";
    });

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = window.PaperAnim || {};
  window.PaperAnim.mount = mount;
})();
