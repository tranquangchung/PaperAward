/* Generating Radiology Reports via Memory-driven Transformer (Chen et al., EMNLP 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/memory-transformer-radiology-emnlp2020.js"></script>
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

  /* ---------- Scene 1: the problem ---------- */
  step("A vanilla Transformer writes short reports and drops the key findings.", "", function (g) {
    panel(g, 40, 110, 430, 300, "BASE (vanilla Transformer)");
    bullets(g, 62, 170, [
      "\"In comparison with the study of",
      "there is little overall change.",
      "Again there is some indistinctness",
      "of pulmonary vessels...\"",
      "",
      "missing: enlarged cardiac",
      "silhouette, atelectasis,",
      "pleural effusion"
    ], C.sub, 14, 24);
    xmark(g, 400, 330, 14);

    panel(g, 500, 110, 420, 300, "What radiologists write", C.teal);
    bullets(g, 522, 170, [
      "\"The lung volumes are low. There",
      "is a small left pleural effusion",
      "with associated atelectasis.",
      "The right lung is clear. There",
      "is no pneumothorax...\"",
      "",
      "findings first, then impression;",
      "every key term present"
    ], C.teal, 14, 24);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.red }, g);
    TX(g, 62, 459, "MIMIC-CXR: 473,057 X-rays and 206,563 reports - long, highly patterned documents.",
      { "font-size": 15, "font-weight": 700, fill: C.red });
  });

  /* ---------- Scene 2: relational memory ---------- */
  step("A relational memory beside the decoder remembers what the report has covered.", "", function (g) {
    panel(g, 40, 110, 520, 300, "Memory update at step t");
    S("rect", { x: 62, y: 160, width: 150, height: 64, rx: 8, fill: C.bg, stroke: C.purple }, g);
    TX(g, 137, 186, "M(t-1)", { "font-size": 15, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    TX(g, 137, 206, "3 slots x 512-d", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 62, y: 260, width: 150, height: 44, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 137, 287, "y(t-1) last word", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    S("rect", { x: 270, y: 160, width: 130, height: 52, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 335, 182, "attention", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 335, 200, "Q=M, K,V=[M;y]", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 270, y: 250, width: 130, height: 52, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 335, 272, "residual MLP", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 335, 290, "+ Z + M(t-1)", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 440, y: 205, width: 100, height: 52, rx: 8, fill: C.bg, stroke: C.purple }, g);
    TX(g, 490, 227, "gates", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    TX(g, 490, 245, "forget / input", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 212, 186, 268, 186, C.dim);
    arrow(g, 212, 282, 268, 276, C.dim);
    arrow(g, 400, 186, 438, 216, C.dim);
    arrow(g, 400, 276, 438, 246, C.dim);
    S("path", { d: "M 490 257 L 490 340 L 240 340 L 240 192 L 216 192", fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 360, 356, "M(t) replaces the old memory", { "font-size": 12, fill: C.purple, "text-anchor": "middle" });

    panel(g, 590, 110, 330, 300, "Why gates + residual", C.orange);
    bullets(g, 612, 170, [
      "recurrent memory over",
      "long reports risks",
      "vanishing gradients",
      "",
      "residual paths keep",
      "gradients flowing;",
      "forget/input gates",
      "balance old notes vs",
      "the new word's evidence"
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.purple }, g);
    TX(g, 62, 459, "Each new word asks the memory: what have I been writing about? The memory answers.",
      { "font-size": 15, "font-weight": 700, fill: C.purple });
  });

  /* ---------- Scene 3: MCLN ---------- */
  step("Memory-driven conditional layer normalization: memory turns the knobs of every layer.", "", function (g) {
    panel(g, 40, 110, 520, 300, "MCLN at each decoder layer");
    var chain = ["m(t) = flatten(M)", "MLP_g / MLP_b", "d-gamma, d-beta", "gamma^ = gamma + d", "beta^ = beta + d"];
    for (var i = 0; i < chain.length; i++) {
      var y = 160 + i * 44;
      S("rect", { x: 62, y: y, width: 220, height: 34, rx: 7, fill: C.bg, stroke: i >= 3 ? C.teal : C.line }, g);
      TX(g, 172, y + 22, chain[i], { "font-size": 12, "font-weight": 700, fill: i >= 3 ? C.teal : C.ink, "text-anchor": "middle" });
      if (i < chain.length - 1) arrow(g, 172, y + 34, 172, y + 42, C.dim);
    }
    S("rect", { x: 320, y: 200, width: 220, height: 90, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 430, 228, "f(r) =", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 430, 250, "gamma^ (r - mu) / upsilon + beta^", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
    TX(g, 430, 272, "normalized input, then", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 430, 288, "memory-set scale and shift", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 282, 245, 318, 245, C.teal);

    panel(g, 590, 110, 330, 300, "3 MCLNs per layer", C.orange);
    bullets(g, 612, 170, [
      "1. before masked attention",
      "2. before feed-forward",
      "3. before layer output",
      "",
      "attention weights and",
      "FFN matrices stay fixed -",
      "only the normalization",
      "knobs move, so core",
      "generation is protected"
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Concatenating memory before the softmax (BASE+RM) misses the point - steer every layer instead.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 4: ablation ---------- */
  step("Ablation on IU X-Ray and MIMIC-CXR: memory helps, MCLN helps more.", "", function (g) {
    panel(g, 40, 110, 430, 300, "IU X-Ray - BLEU-1 (x100)");
    hbar(g, 250, 165, 170, 39.6, 50, C.teal, "BASE");
    hbar(g, 250, 209, 170, 44.4, 50, C.blue, "+RM");
    hbar(g, 250, 253, 170, 47.0, 50, C.purple, "+RM+MCLN");
    TX(g, 62, 330, "avg NLG gain: +8.9% -> +17.6%", { "font-size": 14, "font-weight": 700, fill: C.orange });
    TX(g, 62, 356, "all six NLG metrics improve", { "font-size": 13, fill: C.sub });

    panel(g, 500, 110, 420, 300, "MIMIC-CXR - BLEU-1 (x100)");
    hbar(g, 710, 165, 170, 31.4, 50, C.teal, "BASE");
    hbar(g, 710, 209, 170, 33.0, 50, C.blue, "+RM");
    hbar(g, 710, 253, 170, 35.3, 50, C.purple, "+RM+MCLN");
    TX(g, 522, 330, "avg NLG gain: +3.7% -> +12.1%", { "font-size": 14, "font-weight": 700, fill: C.orange });
    TX(g, 522, 356, "harder: reports are 2x longer", { "font-size": 13, fill: C.sub });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.orange }, g);
    TX(g, 62, 459, "MCLN is the bigger half of the gain - the same memory, steered into every layer, wins.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 5: number of slots ---------- */
  step("Three memory slots is the sweet spot: more slots add parameters, not quality.", "", function (g) {
    panel(g, 40, 110, 520, 300, "MIMIC-CXR BLEU-1 (x100) by slot count");
    hbar(g, 300, 160, 200, 35.0, 40, C.dim, "1 slot");
    hbar(g, 300, 200, 200, 35.5, 40, C.dim, "2 slots");
    hbar(g, 300, 240, 200, 36.0, 40, C.teal, "3 slots");
    hbar(g, 300, 280, 200, 35.4, 40, C.red, "4 slots");
    TX(g, 62, 344, "params: 76.6M / 81.4M / 86.1M / 90.8M", { "font-size": 14, fill: C.sub });
    TX(g, 62, 370, "4 slots: +4.2M params, score drops", { "font-size": 13, fill: C.red });

    panel(g, 590, 110, 330, 300, "Also checked", C.blue);
    bullets(g, 612, 170, [
      "generated report lengths",
      "(Figure 4): BASE writes",
      "short reports; +RM moves",
      "the length distribution",
      "closer to ground truth",
      "",
      "slots = rows of the memory",
      "matrix; 3 x 512 is the",
      "default for all results"
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Memory size is a hyperparameter that barely matters between 1 and 4 - pick 3.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 6: headline ---------- */
  step("On MIMIC-CXR the memory-driven Transformer leads every published baseline.", "", function (g) {
    panel(g, 40, 110, 470, 300, "MIMIC-CXR test - BLEU-1 (x100)");
    hbar(g, 270, 160, 200, 29.9, 40, C.dim, "ST");
    hbar(g, 270, 200, 200, 31.7, 40, C.blue, "TOPDOWN");
    hbar(g, 270, 240, 200, 32.5, 40, C.purple, "ATT2IN");
    hbar(g, 270, 280, 200, 35.3, 40, C.teal, "OURS");

    panel(g, 540, 110, 380, 300, "More wins", C.teal);
    bullets(g, 562, 170, [
      "IU X-Ray BLEU-1 0.470 beats",
      "CMAS-RL 0.464, COATT 0.455,",
      "HRGR 0.438",
      "",
      "vs our own +RM (no MCLN):",
      "0.353 vs 0.330 BLEU-1,",
      "0.218 vs 0.200 BLEU-2,",
      "0.145 vs 0.133 METEOR",
      "",
      "every comparison, same split"
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Relational memory + MCLN: best NLG scores on MIMIC-CXR and IU X-Ray at the time.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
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
      headTx.textContent = ["A report that forgets", "Relational memory", "Memory turns the knobs", "Ablation: where the gain lives", "3 slots is the sweet spot", "First results on MIMIC-CXR"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Generating Radiology Reports via Memory-driven Transformer (Chen et al., EMNLP 2020)";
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

