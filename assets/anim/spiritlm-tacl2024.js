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

  // ---- Scene 1: the dilemma ----
  step("Two kinds of language models, each half-blind", "step 1 / 6  -  SpiRit-LM: Interleaved Spoken and Written Language Model (Nguyen et al.; TACL 2024)", function (g) {
    var w = 430;
    var px = 60, py = 96, ph = 250;
    panel(g, px, py, w, ph, "Text LLMs", C.blue);
    bullets(g, px + 20, py + 60, [
      "deepest semantics and few-shot skills",
      "LLaMA 2: MMLU 40.1 (text only)",
      "cascade top-line: MMLU 46.2",
    ], C.sub, 14, 30);
    TX(g, px + 20, py + 185, "but cannot produce or hear audio", { fill: C.red, "font-size": 14, "font-weight": "bold" });
    xmark(g, px + w - 46, py + 210, 14);
    var px2 = 530;
    panel(g, px2, py, w, ph, "Speech-unit LMs", C.purple);
    bullets(g, px2 + 20, py + 60, [
      "GSLM, AudioLM, TWIST: model prosody",
      "speak in discrete HuBERT-style units",
      "spoken StoryCloze only 53.3 - 55.4",
    ], C.sub, 14, 30);
    TX(g, px2 + 20, py + 185, "but trail text models on semantics", { fill: C.orange, "font-size": 14, "font-weight": "bold" });
    xmark(g, px2 + w - 46, py + 210, 14);
    TX(g, 495, py + 130, "vs", { fill: C.dim, "font-size": 20, "font-weight": "bold", "text-anchor": "middle" });
    var by = 388;
    S("rect", { x: 60, y: by, width: 840, height: 64, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 480, by + 27, "SPIRIT-LM: one 7B LLaMA 2 that keeps training on text AND speech tokens", { fill: C.teal, "font-size": 16, "font-weight": "bold", "text-anchor": "middle" });
    TX(g, 480, by + 50, "semantics of text models + expressivity of speech models, in a single next-token model", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
  });

  // ---- Scene 2: tokenize everything ----
  step("Everything becomes tokens", "step 2 / 6  -  SpiRit-LM: Interleaved Spoken and Written Language Model (Nguyen et al.; TACL 2024)", function (g) {
    function tokRow(g, y, label, color, toks) {
      TX(g, 70, y + 16, label, { fill: C.sub, "font-size": 13, "font-weight": "bold" });
      var x = 220;
      for (var i = 0; i < toks.length; i++) {
        S("rect", { x: x, y: y, width: 46, height: 30, rx: 5, fill: "none", stroke: color, "stroke-width": 1.2 }, g);
        TX(g, x + 23, y + 20, toks[i], { fill: color, "font-size": 11, "text-anchor": "middle" });
        x += 50;
      }
    }
    tokRow(g, 110, "text", C.blue, ["The", "largest", "country", "is"]);
    tokRow(g, 200, "speech", C.purple, ["[Hu34]", "[Hu20]", "[Hu340]", "...", "[Hu489]"]);
    TX(g, 220, 165, "LLaMA BPE tokenizer (default)", { fill: C.dim, "font-size": 12 });
    TX(g, 220, 255, "HuBERT: 501 phonetic units, deduplicated (TWIST recipe)", { fill: C.dim, "font-size": 12 });
    panel(g, 60, 300, 840, 96, "SPIRIT-LM EXPRESSIVE adds two more streams", C.orange);
    TX(g, 80, 352, "pitch tokens: VQ-VAE on F0, 12.5 Hz (codebook 64)   +   style tokens: k-means speechprop, 1 Hz (100 units)", { fill: C.sub, "font-size": 13.5 });
    TX(g, 80, 378, "sorted by timestamp into one sequence: [SPEECH][St10][Pi0][Hu28][Hu22][Pi14][Hu15]...", { fill: C.dim, "font-size": 13 });
    var by = 420;
    S("rect", { x: 60, y: by, width: 840, height: 44, rx: 8, fill: C.panel }, g);
    TX(g, 480, by + 27, "special markers [TEXT] and [SPEECH] prefix every span - one shared vocabulary", { fill: C.teal, "font-size": 14, "text-anchor": "middle" });
  });

  // ---- Scene 3: word-level interleaving ----
  step("The recipe: interleave at word boundaries", "step 3 / 6  -  SpiRit-LM: Interleaved Spoken and Written Language Model (Nguyen et al.; TACL 2024)", function (g) {
    TX(g, 70, 106, "aligned pair 'the cat sat on the mat' becomes ONE stream:", { fill: C.sub, "font-size": 14 });
    var items = [
      ["[TEXT]", C.blue], ["the cat", C.blue], ["[SPEECH]", C.purple], ["[Hu3][Hu7]...[Hu200]", C.purple], ["[TEXT]", C.blue], ["the mat", C.blue]
    ];
    var x = 70, y = 126;
    for (var i = 0; i < items.length; i++) {
      var wd = Math.max(60, items[i][0].length * 9 + 18);
      S("rect", { x: x, y: y, width: wd, height: 38, rx: 7, fill: C.panel, stroke: items[i][1], "stroke-width": 1.4 }, g);
      TX(g, x + wd / 2, y + 24, items[i][0], { fill: items[i][1], "font-size": 13, "text-anchor": "middle" });
      x += wd + 12;
    }
    bullets(g, 80, 210, [
      "modality change triggered randomly at word boundaries in aligned corpora (110K hours)",
      "text spans 10-30 words, speech spans 5-15 words - spans resampled every training step",
      "natural left-to-right causality preserved WITHIN and ACROSS modalities",
    ], C.sub, 14.5, 30);
    var by = 330;
    panel(g, 60, by, 400, 110, "why not ASR+TTS pairs?", C.red);
    TX(g, 80, by + 52, "[TEXT] the cat jumped [TTS] ...", { fill: C.sub, "font-size": 12.5 });
    TX(g, 80, by + 74, "rigid jumps break each modality's causality", { fill: C.red, "font-size": 12.5 });
    TX(g, 80, by + 94, "costs 16.8 pts of cross-modal S to T", { fill: C.red, "font-size": 12.5, "font-weight": "bold" });
    panel(g, 500, by, 400, 110, "hypothesis", C.teal);
    TX(g, 520, by + 52, "interleaving lets the model learn an", { fill: C.sub, "font-size": 12.5 });
    TX(g, 520, by + 74, "alignment between speech and text units,", { fill: C.sub, "font-size": 12.5 });
    TX(g, 520, by + 94, "unlocking text-to-speech transfer", { fill: C.teal, "font-size": 12.5 });
  });  // ---- Scene 4: continue pretraining LLaMA 2 ----
  step("Continue pretraining a text LLM", "step 4 / 6  -  SpiRit-LM: Interleaved Spoken and Written Language Model (Nguyen et al.; TACL 2024)", function (g) {
    panel(g, 60, 96, 400, 170, "model", C.teal);
    bullets(g, 80, 146, [
      "LLaMA 2 7B text weights kept intact",
      "speech + modality embeddings added, random init",
      "one next-token loss over the whole stream",
    ], C.sub, 13.5, 26);
    panel(g, 500, 96, 400, 170, "training run", C.blue);
    bullets(g, 520, 146, [
      "64 A100 GPUs, ~2 weeks, 200K steps",
      "lr 3e-5 constant, seq length 4k tokens",
      "RoPE base 10,000 raised to 100,000",
    ], C.sub, 13.5, 26);
    TX(g, 70, 300, "data mixture - each subset fills ~1/3 of batches:", { fill: C.sub, "font-size": 14 });
    var rows = [
      ["text-only", "307B tokens", C.blue, 0.9],
      ["speech-only", "458K h = 28.2B tokens", C.purple, 0.7],
      ["aligned speech+text", "111K h = 7.0B speech + 1.4B text", C.teal, 1.0],
    ];
    for (var i = 0; i < rows.length; i++) {
      var y = 322 + i * 40;
      TX(g, 80, y + 18, rows[i][0], { fill: C.sub, "font-size": 13.5, "font-weight": "bold" });
      S("rect", { x: 300, y: y, width: 300 * rows[i][3], height: 24, rx: 5, fill: rows[i][2], opacity: 0.75 }, g);
      TX(g, 620, y + 18, rows[i][1], { fill: C.sub, "font-size": 13 });
    }
    var by = 452;
    S("rect", { x: 60, y: by, width: 840, height: 34, rx: 8, fill: C.panel }, g);
    TX(g, 480, by + 22, "interleaving is the only recipe that generalizes LLaMA 2 pretraining to speech AND text tokens", { fill: C.teal, "font-size": 13.5, "text-anchor": "middle" });
  });

  // ---- Scene 5: ablation bars ----
  step("Ablation: interleaving is what carries it", "step 5 / 6  -  SpiRit-LM: Interleaved Spoken and Written Language Model (Nguyen et al.; TACL 2024)", function (g) {
    TX(g, 70, 100, "Topic-StoryCloze S to T accuracy (cross-modal, zero-shot, 100K steps)", { fill: C.sub, "font-size": 14.5, "font-weight": "bold" });
    var bars = [
      ["full SPIRIT-LM", 88.6, C.teal],
      ["no interleaving", 71.9, C.orange],
      ["ASR+TTS pairs", 71.8, C.orange],
      ["speech-only", 49.3, C.red],
    ];
    var x0 = 300, wMax = 470, vmax = 100, dy = 44, y0 = 130;
    for (var i = 0; i < bars.length; i++) {
      var y = y0 + i * dy;
      hbar(g, x0, y, wMax, bars[i][1], vmax, bars[i][2], bars[i][0]);
    }
    TX(g, 300, 330, "random init also loses the transfer: MMLU drops 36.9 to 25.8", { fill: C.sub, "font-size": 13.5 });
    TX(g, 300, 356, "and pair training collapses few-shot ASR: WER 6.0 becomes 113.2", { fill: C.sub, "font-size": 13.5 });
    var by = 390;
    panel(g, 60, by, 840, 96, "reading", C.teal);
    TX(g, 80, by + 58, "the recipe, not the data volume, drives the result:", { fill: C.sub, "font-size": 14 });
    TX(g, 80, by + 80, "removing interleaving costs 16.7 points of cross-modal accuracy while keeping the same 100K steps", { fill: C.teal, "font-size": 13.5 });
  });

  // ---- Scene 6: headline results ----
  step("One model, three wins", "step 6 / 6  -  SpiRit-LM: Interleaved Spoken and Written Language Model (Nguyen et al.; TACL 2024)", function (g) {
    function card(x, title, before, after, bl, note) {
      panel(g, x, 100, 270, 240, title, C.sub);
      TX(g, x + 135, 176, before, { fill: C.red, "font-size": 26, "font-weight": "bold", "text-anchor": "middle" });
      arrow(g, x + 135, 196, x + 135, 226, C.teal);
      TX(g, x + 135, 262, after, { fill: C.teal, "font-size": 26, "font-weight": "bold", "text-anchor": "middle" });
      TX(g, x + 135, 296, bl, { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
      TX(g, x + 135, 320, note, { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
    }
    card(60, "spoken StoryCloze", "55.4", "61.0", "vs TWIST (Llama-13B)", "best prior speech LM");
    card(345, "few-shot ASR WER", "21.9", "6.0", "prompting, then +par. data", "LibriSpeech clean, 10 shots");
    card(630, "STSP sentiment avg", "0.33", "0.48", "random vs EXPRESSIVE", "cross-modal preservation");
    var by = 380;
    S("rect", { x: 60, y: by, width: 840, height: 84, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 480, by + 32, "text ability survives: MMLU 36.9 after training on billions of speech tokens", { fill: C.teal, "font-size": 15, "font-weight": "bold", "text-anchor": "middle" });
    TX(g, 480, by + 60, "speech-text feature alignment emerges from layer 2 to layer 20 - no alignment loss anywhere", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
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
      headTx.textContent = ["Two kinds of language models, each half-blind", "Everything becomes tokens", "The recipe: interleave at word boundaries", "Continue pretraining a text LLM", "Ablation: interleaving is what carries it", "One model, three wins"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  SpiRit-LM: Interleaved Spoken and Written Language Model (Nguyen et al.; TACL 2024)";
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