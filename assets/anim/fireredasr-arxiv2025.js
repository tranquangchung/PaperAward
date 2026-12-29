/* FireRedASR: Open-Source Industrial-Grade Mandarin Speech Recognition (Xu et al., arXiv 2501.14350) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/fireredasr-arxiv2025.js"></script>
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
  }  /* ---------- Scene 1: one family, two open models ---------- */
  step("First open-source industrial-grade Mandarin ASR family: a compact AED and an LLM-integrated variant.", "", function (g) {
    panel(g, 40, 110, 430, 345, "FireRedASR-AED  (open, compact)", C.blue);
    S("rect", { x: 90, y: 165, width: 330, height: 56, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 255, 190, "Conformer encoder", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 255, 210, "140M - 1.1B total params", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 255, 221, 255, 251, C.dim);
    S("rect", { x: 90, y: 251, width: 330, height: 56, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 255, 276, "Transformer decoder", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 255, 296, "cross-attention, weight tying", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    bullets(g, 90, 350, [
      "Average-4 CER 3.18% (Table 2)",
      "Beats 12B+ Seed-ASR (3.33%)",
      "Best AISHELL-1: 0.55% CER"
    ], C.sub, 15, 30);

    panel(g, 500, 110, 420, 345, "FireRedASR-LLM  (8.3B)", C.teal);
    var bx = 550, bw = 320;
    var rows = [
      ["Conformer encoder", "init from FireRedASR-AED"],
      ["Adapter", "frame splice 40 -> 80 ms"],
      ["Qwen2-7B-Instruct", "frozen + LoRA trainable"]
    ];
    for (var i = 0; i < 3; i++) {
      var y = 160 + i * 74;
      S("rect", { x: bx, y: y, width: bw, height: 52, rx: 8, fill: C.bg, stroke: i === 2 ? C.teal : C.line }, g);
      TX(g, bx + bw / 2, y + 22, rows[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, bx + bw / 2, y + 41, rows[i][1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      if (i < 2) arrow(g, bx + bw / 2, y + 52, bx + bw / 2, y + 74, C.dim);
    }
    bullets(g, 550, 400, [
      "Average-4 CER 3.05%",
      "8.4% CERR vs Seed-ASR"
    ], C.sub, 15, 28);
  });

  /* ---------- Scene 2: AED pipeline ---------- */
  step("Both variants share one frontend; the AED decodes straight into a 7,832-token vocabulary.", "", function (g) {
    var boxes = [
      ["Fbank", ["80-dim log-Mel", "25 ms win", "10 ms shift"]],
      ["Subsampling", ["2 conv, stride 2", "10 ms -> 40 ms", "kernel 3, ReLU"]],
      ["Conformer x16", ["Macaron FFN x2", "MHSA rel-pos", "Conv GLU k=33"]],
      ["Transformer dec", ["cross-attention", "weight tying", "sinusoidal pos"]],
      ["Tokens", ["7,832 vocab", "Chinese chars", "+ English BPE"]]
    ];
    var bw = 164, gap = 12, y = 150, bh = 118;
    for (var i = 0; i < 5; i++) {
      var x = 40 + i * (bw + gap);
      S("rect", { x: x, y: y, width: bw, height: bh, rx: 10, fill: C.panel, stroke: i === 4 ? C.teal : C.line }, g);
      TX(g, x + bw / 2, y + 26, boxes[i][0], { "font-size": 15.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      for (var j = 0; j < boxes[i][1].length; j++) {
        TX(g, x + bw / 2, y + 52 + j * 20, boxes[i][1][j], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      }
      if (i < 4) arrow(g, x + bw + 1, y + bh / 2, x + bw + gap - 1, y + bh / 2, C.dim);
    }
    TX(g, 40, 128, "Shared frontend and AED stack (L sizes, Table 1)", { "font-size": 16, fill: C.sub });
    bullets(g, 60, 330, [
      "Sizes: XS 140M -> S 413M -> M 732M -> L 1.1B params (Table 1)",
      "L size: width 1280, 16 encoder + 16 decoder layers",
      "Training data: ~70,000 h Mandarin + ~11,000 h English,",
      "mostly professionally transcribed (not weak video/OCR labels)"
    ], C.sub, 15.5, 32);
  });

  /* ---------- Scene 3: LLM variant bridge ---------- */
  step("The LLM variant turns audio into embeddings a frozen Qwen2-7B can read; only the transcript pays the loss.", "", function (g) {
    var boxes = [
      ["Conformer encoder", ["init from AED encoder", "fully trainable"]],
      ["Adapter", ["splice 40 -> 80 ms", "Linear-ReLU-Linear", "17M - 22M params"]],
      ["Qwen2-7B-Instruct", ["frozen weights", "LoRA trainable", "text-LLM language prior"]]
    ];
    var bw = 250, y = 120, bh = 100;
    for (var i = 0; i < 3; i++) {
      var x = 55 + i * (bw + 55);
      S("rect", { x: x, y: y, width: bw, height: bh, rx: 10, fill: C.panel, stroke: i === 2 ? C.teal : C.line }, g);
      TX(g, x + bw / 2, y + 26, boxes[i][0], { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      for (var j = 0; j < boxes[i][1].length; j++) {
        TX(g, x + bw / 2, y + 50 + j * 19, boxes[i][1][j], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      }
      if (i < 2) arrow(g, x + bw + 2, y + bh / 2, x + bw + 53, y + bh / 2, C.dim);
    }
    /* training sequence */
    TX(g, 55, 275, "Training input to the LLM:", { "font-size": 15, fill: C.sub });
    var seq = [["E_P  prompt", C.purple], ["E_S  speech", C.teal], ["E_T  transcript", C.blue]];
    for (var k = 0; k < 3; k++) {
      var sx = 55 + k * 165;
      S("rect", { x: sx, y: 290, width: 150, height: 42, rx: 8, fill: C.bg, stroke: seq[k][1] }, g);
      TX(g, sx + 75, 316, seq[k][0], { "font-size": 14.5, "font-weight": 700, fill: seq[k][1], "text-anchor": "middle" });
    }
    TX(g, 560, 316, "(E_P, E_S, E_T) concatenated", { "font-size": 14.5, fill: C.sub });
    /* inference sequence */
    TX(g, 55, 375, "Inference:", { "font-size": 15, fill: C.sub });
    S("rect", { x: 55, y: 390, width: 150, height: 42, rx: 8, fill: C.bg, stroke: C.purple }, g);
    TX(g, 130, 416, "E_P  prompt", { "font-size": 14.5, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    S("rect", { x: 220, y: 390, width: 150, height: 42, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 295, 416, "E_S  speech", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    arrow(g, 375, 411, 425, 411, C.dim);
    TX(g, 440, 416, "LLM generates transcript tokens", { "font-size": 14.5, fill: C.ink });
    TX(g, 55, 470, "Cross-entropy loss is computed only over the transcript portion.", { "font-size": 15, "font-weight": 700, fill: C.orange });
  });  /* ---------- Scene 4: training recipe ---------- */
  step("Data quality and a progressive-regularization schedule matter as much as the architecture.", "", function (g) {
    panel(g, 40, 110, 430, 340, "Training data", C.blue);
    bullets(g, 65, 175, [
      "~70,000 h Mandarin audio, mostly",
      "professionally transcribed (real-world,",
      "not studio reading style)",
      "",
      "~11,000 h English",
      "",
      "Singing data included -> big gains",
      "",
      "Their finding: 1k h human labels beat",
      "10k h weak labels (video, OCR, ASR)"
    ], C.sub, 15, 30);

    panel(g, 500, 110, 420, 340, "Optimized training", C.orange);
    bullets(g, 525, 175, [
      "Encoder + adapter: fully trainable",
      "LLM: fixed, small LoRA trained",
      "Loss: transcript tokens only",
      "",
      "Progressive Regularization:",
      "start with NO dropout / SpecAugment",
      "for fast convergence, then raise",
      "regularization as overfitting appears",
      "Larger models: reduced learning rates",
      "helped the 1.1B AED train successfully"
    ], C.sub, 15, 29);
  });

  /* ---------- Scene 5: scaling ---------- */
  step("Scaling only the encoder (86M -> 710M) still cuts error: 7.3% CERR from XS to L in the LLM variant.", "", function (g) {
    TX(g, 40, 128, "Average CER % over the four public sets (Table 3); bar scale 2.9 - 3.9", { "font-size": 16, fill: C.sub });
    var sizes = ["XS", "S", "M", "L"];
    var aed = [3.79, 3.56, 3.37, 3.18];
    var llm = [3.29, 3.23, 3.19, 3.05];
    TX(g, 60, 180, "AED", { "font-size": 16, "font-weight": 700, fill: C.orange });
    for (var i = 0; i < 4; i++) {
      hb2(g, 300, 160 + i * 30, 520, aed[i], 2.9, 3.9, C.orange, sizes[i], aed[i].toFixed(2) + "%");
    }
    TX(g, 60, 320, "LLM", { "font-size": 16, "font-weight": 700, fill: C.teal });
    for (var k = 0; k < 4; k++) {
      hb2(g, 300, 300 + k * 30, 520, llm[k], 2.9, 3.9, C.teal, sizes[k], llm[k].toFixed(2) + "%");
    }
    bullets(g, 60, 445, [
      "AED step CERR: 6.1% (XS->S), 5.3% (S->M), 5.6% (M->L);  LLM overall 7.3% CERR XS->L",
      "LLM grows only encoder + adapter params; Qwen2-7B stays fixed with LoRA"
    ], C.sub, 14.5, 26);
  });

  /* ---------- Scene 6: headline results ---------- */
  step("On public Mandarin benchmarks FireRedASR-LLM posts 3.05% average CER - ahead of every model compared.", "", function (g) {
    TX(g, 40, 128, "Average-4 CER % on public Mandarin sets (Table 2); lower is better", { "font-size": 16, fill: C.sub });
    var rows = [
      ["FireRedASR-LLM 8.3B", 3.05, C.teal],
      ["FireRedASR-AED 1.1B", 3.18, C.blue],
      ["Seed-ASR 12B+", 3.33, C.dim],
      ["SenseVoice-L 1.6B", 4.47, C.dim],
      ["Paraformer-L 0.2B", 4.56, C.dim],
      ["Qwen-Audio 8.4B", 6.19, C.dim],
      ["Whisper-Large-v3", 9.86, C.dim]
    ];
    for (var i = 0; i < rows.length; i++) {
      hb2(g, 330, 150 + i * 40, 500, rows[i][1], 0, 10, rows[i][2], rows[i][0], rows[i][1].toFixed(2) + "%");
    }
    TX(g, 60, 460, "8.4% CERR vs Seed-ASR; on Seed-ASR's Average-6: 2.86% vs 2.98%  (Table 2 footnote)", { "font-size": 15, "font-weight": 700, fill: C.orange });
    TX(g, 60, 484, "Multi-source & singing (Table 4): 24%-40% CERR over industrial baselines on speech, 50%-67% on singing lyrics.", { "font-size": 13.5, fill: C.sub });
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
      headTx.textContent = ["One family, two open models", "AED: Conformer in, Transformer out", "LLM variant: a bridge into Qwen2", "Training: data, loss, regularization", "Scaling the encoder keeps paying", "Best public Mandarin CER so far"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  FireRedASR (Xu et al.; arXiv 2025)";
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