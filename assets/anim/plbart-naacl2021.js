/* OpenResearcher: A Fully Open Pipeline for Long-Horizon Deep Research Trajectory Synthesis (Li et al., EMNLP 2026) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/openresearcher-emnlp2026.js"></script>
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
  step("Code models learned to understand - but an encoder cannot write a summary or a translated function.", "CodeXGLUE asked for generation; the pre-trained code models could not do it.", function (g) {
    panel(g, 40, 110, 420, 190, "Encoder-only code models");
    TX(g, 60, 210, "CodeBERT / GraphCodeBERT: masked-code", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 232, "pretraining -> embeddings for classification.", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 264, "But no decoder means no writing:", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 286, "summaries, translations, code all out.", { fill: C.sub, "font-size": 14 });
    xmark(g, 430, 240, 10);
    panel(g, 500, 110, 420, 190, "Generation tasks need a decoder");
    TX(g, 520, 210, "CodeXGLUE: summarize code, translate", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 232, "Java-C#, repair bugs, text-to-code.", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 264, "Seq2seq models could write - but trained", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 286, "from scratch, missing the NL side.", { fill: C.sub, "font-size": 14 });
    TX(g, 40, 428, "The ask: one pre-trained model that reads both languages and writes both.", { fill: C.ink, "font-size": 16 });
    TX(g, 40, 456, "PLBART: BART's denoising objective, stretched over Java + Python + English.", { fill: C.teal, "font-size": 16, "font-weight": 700 });
  });

  /* ---------- Scene 2: data + mixing ---------- */
  step("One corpus of Java, Python, and StackOverflow English - mixed by a dial so prose is not buried.", "Table 1: ~71B tokens total; PL data outweighs NL about 14x.", function (g) {
    panel(g, 40, 110, 420, 250, "Table 1: the corpus");
    TX(g, 60, 200, "Java    352 GB   36.4B tokens   470M docs", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 230, "Python  224 GB   28B tokens    210M docs", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 260, "NL       79 GB    6.7B tokens    47M docs", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 292, "GitHub functions (BigQuery) + StackOverflow posts;", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 314, "one shared 50K SentencePiece vocab, max 512.", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 342, "Programming language outweighs NL ~14x.", { fill: C.orange, "font-size": 14, "font-weight": 700 });
    panel(g, 500, 110, 420, 250, "The mixing dial: alpha = 0.3");
    TX(g, 520, 200, "q_i = (1/p_i) * p_i^a / sum_j p_j^a", { fill: C.ink, "font-size": 16, "font-weight": 600 });
    TX(g, 520, 230, "p_i = raw share of source i's documents.", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 262, "a = 1: sample by raw size - NL buried.", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 292, "a = 0: uniform - NL overrepresented.", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 322, "a = 0.3: in between - the paper's pick.", { fill: C.teal, "font-size": 14, "font-weight": 700 });
    TX(g, 40, 410, "Naive sampling buries the StackOverflow prose; uniform mixing wastes the code.", { fill: C.sub, "font-size": 15 });
    TX(g, 40, 438, "The dial balances them, and the language id tag tells every batch what it reads.", { fill: C.sub, "font-size": 15 });
    TX(g, 40, 470, "One vocabulary, one model, three languages in every batch.", { fill: C.teal, "font-size": 15, "font-weight": 700 });
  });

  /* ---------- Scene 3: denoising ---------- */
  step("Each instance: corrupt the document, tag its language, and make the decoder rebuild the original.", "Mask + delete ~35% of tokens; spans collapse to one sentinel, length ~ Poisson(3.5).", function (g) {
    panel(g, 40, 110, 880, 150, "One training instance", C.teal);
    TX(g, 60, 200, "Original:  <java>  int half(int n){ return n/2; }  <java>", { fill: C.sub, "font-size": 15, "font-family": "monospace" });
    TX(g, 60, 228, "Corrupt:   <java>  int half(int n){ return M ; }   <- encoder input", { fill: C.sub, "font-size": 15, "font-family": "monospace" });
    TX(g, 60, 252, "M = sentinel replacing the span 'n/2'; target: emit '/ 2' back.", { fill: C.orange, "font-size": 14, "font-family": "monospace" });
    panel(g, 40, 290, 420, 160, "The noise");
    TX(g, 60, 355, "Mask + delete ~35% of tokens;", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 385, "spans -> single sentinels, lengths", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 407, "from Poisson(3.5); short spans mostly,", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 429, "so copying nearby tokens rarely cheats.", { fill: C.sub, "font-size": 14 });
    panel(g, 500, 290, 420, 160, "The model");
    TX(g, 520, 355, "BART-base: 6-layer encoder +", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 377, "6-layer decoder, 768-dim, 12 heads,", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 399, "~140M params; extra LayerNorm layers", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 421, "keep half-precision (FP16) training stable.", { fill: C.sub, "font-size": 14 });
    TX(g, 40, 478, "One loss for everything: max sum log P(original | corrupted) - understanding and generation share it.", { fill: C.teal, "font-size": 15, "font-weight": 700 });
  });

  /* ---------- Scene 4: training + fine-tuning ---------- */
  step("Train the reconstruction for 100K steps, then flip the direction per task: generate, or classify.", "8 GPUs, 276 GPU-hours; fine-tuning is a single GPU, at most 100K steps.", function (g) {
    panel(g, 40, 110, 420, 200, "Pre-training run");
    TX(g, 60, 170, "8x RTX 2080 Ti, 100K steps, batch 2048;", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 200, "Adam (eps 1e-6, beta2 0.98), linear LR decay;", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 230, "dropout 0.1 -> 0.05 @50K -> 0 @80K;", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 260, "276 GPU-hours (11.5 days), Fairseq.", { fill: C.ink, "font-size": 14, "font-weight": 700 });
    panel(g, 500, 110, 420, 200, "Fine-tune: generation");
    TX(g, 520, 170, "clean source -> encoder, target <- decoder;", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 200, "language id prepended. Summarization,", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 230, "translation, repair, text-to-code.", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 260, "lr 3e-5, batch 32, 2500 warmup, 1 GPU.", { fill: C.ink, "font-size": 14, "font-weight": 700 });
    panel(g, 40, 330, 880, 100, "Fine-tune: classification");
    TX(g, 60, 390, "input -> both encoder and decoder; pairs joined with </s>;", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 412, "final-decoder state of the last token -> linear classifier (vulnerability, clone detection).", { fill: C.sub, "font-size": 14 });
    TX(g, 40, 466, "The decoder already writes all three languages - fine-tuning only points it.", { fill: C.teal, "font-size": 15, "font-weight": 700 });
  });

  /* ---------- Scene 5: results ---------- */
  step("Table 5: one checkpoint leads code summarization overall - 18.32 BLEU-4 vs 17.83 for CodeBERT.", "Overall smoothed BLEU-4 across the six summarization languages.", function (g) {
    var rows = [
      ["Seq2Seq (LSTM)", 14.32, C.dim],
      ["Transformer", 15.56, C.dim],
      ["RoBERTa", 16.57, C.dim],
      ["CodeBERT", 17.83, C.orange],
      ["PLBART", 18.32, C.teal]
    ];
    var y = 150;
    for (var i = 0; i < rows.length; i++) {
      hbar(g, 280, y, 400, rows[i][1], 20, rows[i][2], rows[i][0]);
      y += 40;
    }
    TX(g, 40, 372, "PLBART wins 5 of 6 languages: Ruby 14.11 vs 12.16 (~16% gain, Ruby never pre-trained on);", { fill: C.sub, "font-size": 14 });
    TX(g, 40, 394, "PHP is the one loss (23.58 vs 25.16), which the authors blame on syntax mismatch.", { fill: C.sub, "font-size": 14 });
    TX(g, 40, 428, "The rest of the suite: CONCODE CodeBLEU 38.52 (best); Java->C# 83.02 BLEU / 64.60 EM;", { fill: C.sub, "font-size": 14 });
    TX(g, 40, 450, "repair EM 19.21 on small bugs (+17% correct fixes over CodeBERT).", { fill: C.sub, "font-size": 14 });
    TX(g, 40, 480, "One checkpoint, five task families - every generation task led or matched.", { fill: C.teal, "font-size": 15, "font-weight": 700 });
  });

  /* ---------- Scene 6: transfer, ablation, limits ---------- */
  step("Unseen languages transfer, and 10K examples still beat the field - the skill is in the pre-training.", "With honest limits: exact-match losses and graph models still winning detection.", function (g) {
    panel(g, 40, 110, 420, 200, "Transfer to unseen languages");
    TX(g, 60, 170, "C# was never pre-trained on:", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 200, "J->C# 83.02 BLEU, 64.60 EM (+9.5%", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 222, "relative over CodeBERT); C#->J 78.35 BLEU.", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 254, "Similar syntax transfers inside one space.", { fill: C.ink, "font-size": 14, "font-weight": 700 });
    panel(g, 500, 110, 420, 200, "Pre-training does the work");
    TX(g, 520, 170, "Only 10K CONCODE examples: CodeBLEU", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 200, "33.32 - still above every non-PLBART", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 222, "row (next best 32.71). Syntax and", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 244, "data-flow live in the weights.", { fill: C.ink, "font-size": 14, "font-weight": 700 });
    panel(g, 40, 330, 880, 90, "Where it loses");
    TX(g, 60, 385, "CONCODE EM 18.75 < CodeGPT-adapted 20.10 (valid variants, not reference copies);", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 407, "PHP summarization behind RoBERTa; GraphCodeBERT still leads vulnerability detection.", { fill: C.sub, "font-size": 14 });
    TX(g, 40, 452, "Takeaway: one denoised seq2seq over code + NL leads CodeXGLUE generation -", { fill: C.teal, "font-size": 15, "font-weight": 700 });
    TX(g, 40, 478, "the unified recipe CodeT5 and UniXcoder were built to extend.", { fill: C.teal, "font-size": 15, "font-weight": 700 });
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
      headTx.textContent = ["Code models understood - but could not write", "One corpus, two languages, one dial", "Denoise: patch holes in code and prose", "100K steps, then flip the direction", "Table 5: summarization, overall BLEU-4", "Transfer, ablations, and honest limits"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Unified Pre-training for Program Understanding and Generation (Ahmad et al.; NAACL 2021)";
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