/* DoReMi: Optimizing Data Mixtures Speeds Up Language Model Pretraining (Xie et al., NeurIPS 2023; arXiv 2305.10429) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sincnet-slt2018.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }
  /* bar with explicit value text and lo/hi scale */
  function hb2(g, x, y, wMax, val, lo, hi, color, label, txt) {
    var f = clamp((val - lo) / (hi - lo), 0.02, 1);
    var w = Math.max(4, wMax * f);
    S("rect", { x: x, y: y, width: w, height: 22, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 8, y + 16, txt, { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 16, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }  /* ---------- Scene 1: the problem ---------- */
  step("Pretraining mixtures matter, but their weights come from heuristics - or from downstream data.", "", function (g) {
    panel(g, 40, 110, 430, 270, "The Pile: 800 GB, 22 domains", C.orange);
    bullets(g, 60, 162, [
      "Default domain weights: chosen by hand",
      "(heuristic sampling probabilities)",
      "",
      "Big weights do not mean big gains:",
      "Pile-CC (web) 0.1121",
      "ArXiv 0.1052, PubMed Central 0.1071",
      "Wikipedia (en) 0.0919"
    ], C.sub, 15, 26);

    panel(g, 490, 110, 430, 270, "GLaM: tuned on downstream tasks", C.blue);
    bullets(g, 510, 162, [
      "Domain weights tuned on the",
      "performance of each domain downstream",
      "",
      "Expensive search / heuristics",
      "Leaks knowledge of the eval tasks",
      "Assumes you know the target"
    ], C.sub, 15, 26);

    TX(g, 40, 425, "Question: can mixture weights be found automatically - from small models,", { "font-size": 17, "font-weight": 700, fill: C.teal });
    TX(g, 40, 455, "with no downstream-task knowledge at all?", { "font-size": 17, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 2: excess loss ---------- */
  step("A reference model defines each domain's difficulty; the proxy's headroom over it is the signal.", "", function (g) {
    panel(g, 40, 110, 430, 290, "Excess loss: proxy minus reference", C.teal);
    var lx = 70, ly = 320, lh = 150;
    S("line", { x1: lx, y1: ly, x2: lx + 370, y2: ly, stroke: C.dim, "stroke-width": 2 }, g);
    var bars = [["easy domain", 0.15, C.dim], ["improvable", 1.0, C.teal], ["high-entropy", 0.18, C.dim]];
    for (var i = 0; i < 3; i++) {
      var bx = lx + 30 + i * 125, bh = bars[i][1] * lh;
      S("rect", { x: bx, y: ly - bh, width: 60, height: bh, rx: 4, fill: bars[i][2], opacity: 0.9 }, g);
      TX(g, bx + 30, ly + 20, bars[i][0], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    }
    TX(g, lx, ly - lh - 12, "headroom to improve (toy heights, not data)", { "font-size": 12.5, fill: C.dim });

    panel(g, 490, 110, 430, 290, "Why subtract the reference?", C.blue);
    bullets(g, 510, 162, [
      "Both models: 280M, same size",
      "",
      "ℓθ(x) − ℓref(x):",
      "proxy's remaining headroom",
      "",
      "High excess: reference already fits,",
      "proxy still fails -> upweight",
      "Low excess at BOTH extremes:",
      "easy data, or near-unpredictable data"
    ], C.sub, 14.5, 25);

    TX(g, 40, 440, "Excess loss cancels intrinsic difficulty - it measures what is still learnable.", { "font-size": 16.5, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 3: Group DRO update ---------- */
  step("Group DRO upweights high-headroom domains; the returned weights are the run average.", "", function (g) {
    panel(g, 40, 110, 430, 290, "The weight update (per step t)", C.purple);
    bullets(g, 60, 162, [
      "λ[i] = token-weighted excess,",
      "clipped at 0 per token",
      "",
      "α′ = α · exp(η · λ)",
      "(η = 1)",
      "",
      "α = (1−c) · norm(α′) + c · u",
      "(c = 1e-3, u = uniform)",
      "",
      "Return: ᾱ = mean over run"
    ], C.sub, 15, 25);

    panel(g, 490, 110, 430, 290, "What the 280M run chose (Table 1)", C.orange);
    bullets(g, 510, 162, [
      "Pile-CC (web):  0.1121 -> 0.6057",
      "",
      "ArXiv:            0.1052 -> 0.0036",
      "PubMed Central: 0.1071 -> 0.0046",
      "StackExchange:  0.0929 -> 0.0153",
      "",
      "Wikipedia: 0.0919 -> 0.0699",
      "(downweighted - yet TriviaQA improves)"
    ], C.sub, 15, 25);

    TX(g, 40, 440, "The weights are the whole output: same data, same recipe, better sampling probabilities.", { "font-size": 16.5, "font-weight": 700, fill: C.teal });
  });  /* ---------- Scene 4: the pipeline ---------- */
  step("Train a reference, run Group DRO against it, resample the corpus - all at 280M scale.", "", function (g) {
    var boxes = [
      [40, 160, 260, 90, "Corpus + ref. weights", "Pile domains", C.dim],
      [350, 160, 260, 90, "1. Reference model", "280M parameters", C.blue],
      [660, 160, 260, 90, "2. Group DRO proxy", "280M, moves weights", C.purple]
    ];
    for (var i = 0; i < 3; i++) {
      var b = boxes[i];
      S("rect", { x: b[0], y: b[1], width: b[2], height: b[3], rx: 12, fill: C.panel, stroke: b[6], "stroke-width": 2 }, g);
      TX(g, b[0] + b[2] / 2, b[1] + b[3] / 2 - 6, b[4], { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, b[0] + b[2] / 2, b[1] + b[3] / 2 + 18, b[5], { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
    }
    arrow(g, 300, 205, 348, 205, C.teal);
    arrow(g, 610, 205, 658, 205, C.teal);

    arrow(g, 790, 252, 790, 300, C.teal);
    TX(g, 778, 282, "returned weights", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "end" });

    S("rect", { x: 560, y: 302, width: 360, height: 90, rx: 12, fill: C.panel, stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 740, 336, "3. Main model, 8B parameters", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 740, 360, "resampled with the tuned weights", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });

    panel(g, 40, 302, 480, 90, "Cost of tuning", C.orange);
    bullets(g, 60, 356, ["Two 280M proxy runs:", "8% of the 8B model's FLOPs"], C.sub, 14, 24);

    TX(g, 40, 435, "Only the 280M models are tuned; the 8B run just samples differently.", { "font-size": 16, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 5: transfer across scale ---------- */
  step("Weights from a 280M run improve all 22 domains of the 8B model.", "", function (g) {
    panel(g, 40, 110, 470, 300, "Avg log-ppl, 5 eval tasks (Table 3a)", C.teal);
    var rows = [
      ["Baseline (8B)", 1.64, C.red, "1.64"],
      ["70M to 8B", 1.53, C.teal, "1.53"],
      ["150M to 8B", 1.52, C.teal, "1.52"],
      ["280M to 8B", 1.40, C.teal, "1.40"],
      ["1B to 8B", 1.54, C.purple, "1.54"]
    ];
    for (var i = 0; i < rows.length; i++) {
      hb2(g, 230, 160 + i * 42, 190, rows[i][1], 1.30, 1.70, rows[i][2], rows[i][0], rows[i][3]);
    }
    TX(g, 60, 400, "22/22 domains improve at every proxy size.", { "font-size": 14, fill: C.sub });

    panel(g, 530, 110, 390, 300, "Reading the table", C.blue);
    bullets(g, 550, 162, [
      "Every DoReMi row beats baseline;",
      "lower log-ppl is better",
      "",
      "Bigger proxy is not always better:",
      "1B to 8B (1.54) loses to",
      "280M to 8B (1.40)",
      "",
      "Same-scale runs (280M, Table 3b):",
      "2.19 / 2.13 vs 2.39 / 2.32 baseline,",
      "about 4x faster on average"
    ], C.sub, 14, 24);

    TX(g, 40, 445, "A 280M run's weights transfer 30x up in scale and beat the 8B baseline.", { "font-size": 16.5, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 6: headline ---------- */
  step("Same eval quality in 75k steps instead of 200k - and +6.5 points on five one-shot tasks.", "", function (g) {
    panel(g, 40, 110, 470, 290, "Steps to baseline eval quality (Pile, 8B)", C.teal);
    hb2(g, 240, 180, 170, 200, 0, 220, C.red, "Baseline", "200k steps");
    hb2(g, 240, 240, 170, 75, 0, 220, C.teal, "DoReMi (280M)", "75k steps");
    TX(g, 60, 310, "2.6x fewer steps to the same", { "font-size": 14.5, fill: C.sub });
    TX(g, 60, 334, "five-task eval accuracy", { "font-size": 14.5, fill: C.sub });

    panel(g, 530, 110, 390, 290, "Headline results", C.blue);
    bullets(g, 550, 162, [
      "+6.5 points avg on 5 one-shot tasks",
      "(TriviaQA, NQ, WebQ, SQuADv2,",
      " LAMBADA)",
      "",
      "22/22 Pile domains: better log-ppl",
      "",
      "GLaM (3 rounds): DoReMi weights",
      "match the downstream-tuned",
      "weights, with no downstream data"
    ], C.sub, 14.5, 24);

    TX(g, 40, 435, "Headline: tune with 8% of the compute, then pretrain 2.6x faster - and +6.5 points one-shot.", { "font-size": 16, "font-weight": 700, fill: C.teal });
  });  function mount(el) {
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
      headTx.textContent = ["Data mixtures are picked by hand", "Excess loss: difficulty over a reference", "Group DRO moves the weights", "Three steps, two small models", "Weights transfer 30x up in scale", "2.6x faster, +6.5 points"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  DoReMi (Xie et al.; NeurIPS 2023)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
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