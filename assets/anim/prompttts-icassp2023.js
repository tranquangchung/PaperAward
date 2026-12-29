/* PromptTTS (Guo, Leng, Wu, Zhao, Tan, ICASSP 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/prompttts-icassp2023.js"></script>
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
    TX(g, x + w + 10, y + 17, val.toFixed(2), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

  /* ---------- Scene 1: the old control interface ---------- */
  step("Controlling TTS style meant speaking acoustic: pitch values, speed tags, reference recordings. This paper swaps the dials for a sentence.", "", function (g) {
    panel(g, 40, 110, 420, 290, "Before: acoustic knowledge required");
    bullets(g, 62, 165, [
      "Word-level prosody tags for accent",
      "Explicit speaking-rate values for speed",
      "Hand-drawn pitch contours",
      "Style tokens from a matching reference speech",
      "A user who wants 'deep and loud' has",
      "no way to say that"
    ], C.sub, 14, 38);
    xmark(g, 400, 360, 14);

    panel(g, 500, 110, 420, 290, "After: one prompt", C.teal);
    S("rect", { x: 522, y: 160, width: 376, height: 76, rx: 10, fill: C.bg, stroke: C.teal }, g);
    TX(g, 540, 192, "\"A lady whispers to her friend slowly:", { "font-size": 16, "font-weight": 700, fill: C.ink });
    TX(g, 540, 218, "everything will go fine, right?\"", { "font-size": 16, "font-weight": 700, fill: C.teal });
    TX(g, 540, 262, "style description  :  content to speak", { "font-size": 14, fill: C.sub });
    bullets(g, 522, 300, ["no acoustic knowledge", "no reference recording", "natural language = the control panel"], C.ink, 15, 30);

    S("rect", { x: 40, y: 420, width: 880, height: 56, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 455, "PromptTTS: the first free-text-prompt TTS - plus the benchmark dataset for it.",
      { "font-size": 16, "font-weight": 700, fill: C.teal });
  });
  /* ---------- Scene 2: PromptSpeech benchmark ---------- */
  step("No prompt-speech dataset existed, so the authors build PromptSpeech: expert-written style prompts, SimBERT paraphrases, two speech sources.", "", function (g) {
    panel(g, 40, 110, 430, 300, "PromptSpeech, synthesized version");
    bullets(g, 62, 162, [
      "Voice rendered by a commercial TTS API",
      "5 style factors: gender (2), emotion (5:",
      "general / shout / whisper / cheerful / sad),",
      "pitch, speed, volume (3 bins each)",
      "Experts write prompts; SimBERT augments",
      "155,092 train  /  5,032 test samples"
    ], C.sub, 14, 34);

    panel(g, 500, 110, 420, 140, "Real version (LibriTTS)", C.purple);
    bullets(g, 522, 158, ["26,588 train / 1,305 test", "4 factors - no emotion in LibriTTS"], C.sub, 14, 30);

    panel(g, 500, 270, 420, 140, "Can we measure style? Yes", C.teal);
    bullets(g, 522, 318, ["pitch/speed/volume: signal processing", "gender/emotion: trained classifiers,", "99.97% / 98.80% accurate themselves"], C.sub, 14, 30);

    S("rect", { x: 40, y: 428, width: 880, height: 48, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, 62, 458, "Metric: does the style measured in the output match the style asked for in the prompt?",
      { "font-size": 16, "font-weight": 700, fill: C.ink });
  });

  /* ---------- Scene 3: three modules ---------- */
  step("Style encoder: BERT reads the prompt and its [CLS] vector is the style. Content encoder: phonemes through 4 Transformers plus a variance adaptor.", "", function (g) {
    panel(g, 40, 110, 420, 300, "Style encoder", C.blue);
    bullets(g, 62, 158, [
      "BERT: 12 layers, 110M params",
      "[CLS] hidden vector = style s",
      "fine-tuned (P-tuning v2) to predict",
      "gender / pitch / speed / volume / emotion",
      "from the prompt text",
      "",
      "No fine-tuning -> mean accuracy",
      "collapses 89.57 -> 46.84"
    ], C.sub, 14, 28);
    TX(g, 62, 390, "s  =  BERT([CLS]; style prompt)", { "font-size": 16, "font-weight": 700, fill: C.ink });

    panel(g, 500, 110, 420, 300, "Content encoder + decoder", C.purple);
    bullets(g, 522, 158, [
      "Content prompt -> G2P -> phonemes",
      "4 Transformer blocks, 256-d reps",
      "Variance adaptor (FastSpeech 2):",
      "predicts duration, pitch, energy",
      "Decoder: style + content concatenated",
      "-> mel-spectrogram -> HiFiGAN",
      "",
      "s is prepended to EVERY block's input"
    ], C.sub, 14, 28);
    TX(g, 522, 390, "style reaches every layer, not just the input", { "font-size": 15, "font-weight": 700, fill: C.teal });

    arrow(g, 460, 260, 500, 260, C.blue);
  });
  /* ---------- Scene 4: the style vector fans out ---------- */
  step("Watch the style vector s travel: it enters the content encoder, the variance adaptor, and the decoder - at every block.", "", function (g) {
    S("rect", { x: 60, y: 130, width: 180, height: 70, rx: 10, fill: C.panel, stroke: C.blue }, g);
    TX(g, 80, 160, "style prompt", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 80, 184, "-> BERT, fine-tuned", { "font-size": 13, fill: C.sub });

    S("rect", { x: 300, y: 130, width: 120, height: 70, rx: 10, fill: C.panel, stroke: C.teal }, g);
    TX(g, 330, 172, "s  (256-d)", { "font-size": 17, "font-weight": 800, fill: C.teal });
    arrow(g, 240, 165, 300, 165, C.blue);

    S("rect", { x: 60, y: 260, width: 180, height: 70, rx: 10, fill: C.panel, stroke: C.purple }, g);
    TX(g, 80, 290, "content prompt", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 80, 314, "-> G2P phonemes", { "font-size": 13, fill: C.sub });

    var blocks = [[320, 250], [470, 250], [620, 250]];
    for (var i = 0; i < blocks.length; i++) {
      S("rect", { x: blocks[i][0], y: blocks[i][1], width: 120, height: 56, rx: 9, fill: C.panel, stroke: C.line }, g);
      TX(g, blocks[i][0] + 14, blocks[i][1] + 24, "Transformer", { "font-size": 13, fill: C.sub });
      TX(g, blocks[i][0] + 14, blocks[i][1] + 44, "block " + (i + 1), { "font-size": 13, fill: C.sub });
      if (i < 2) arrow(g, blocks[i][0] + 120, blocks[i][1] + 28, blocks[i + 1][0], blocks[i + 1][1] + 28, C.dim);
    }
    arrow(g, 240, 295, 320, 280, C.purple);
    arrow(g, 360, 200, 360, 250, C.teal);
    arrow(g, 430, 178, 500, 250, C.teal);
    arrow(g, 430, 190, 650, 250, C.teal);
    TX(g, 452, 226, "s prepended per block", { "font-size": 13, fill: C.teal });

    arrow(g, 740, 278, 790, 278, C.dim);
    S("rect", { x: 790, y: 240, width: 130, height: 76, rx: 10, fill: C.panel, stroke: C.teal }, g);
    TX(g, 806, 268, "variance +", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 806, 288, "decoder", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 806, 308, "-> mel -> HiFiGAN", { "font-size": 12, fill: C.sub });

    S("rect", { x: 60, y: 380, width: 860, height: 96, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, 82, 412, "Why per-block?", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 82, 438, "Pitch and duration depend on style, so the adaptor and decoder must see s at every depth.", { "font-size": 14, fill: C.sub });
    TX(g, 82, 462, "The paper: adding s only to the bottom embedding is \"not powerful enough\" to guide synthesis.", { "font-size": 14, fill: C.sub });
  });

  /* ---------- Scene 5: results ---------- */
  step("PromptTTS wins every style factor on both dataset versions - and the MOS shows quality is not the price of control.", "", function (g) {
    panel(g, 40, 110, 470, 300, "Mean style-control accuracy (%)", C.ink);
    hbar(g, 210, 165, 230, 0.90, 1.0, C.teal, "PromptTTS, synthesized");
    hbar(g, 210, 205, 230, 0.85, 1.0, C.dim, "Two-stage, synthesized");
    hbar(g, 210, 245, 230, 0.91, 1.0, C.teal, "PromptTTS, real");
    hbar(g, 210, 285, 230, 0.89, 1.0, C.dim, "Two-stage, real");
    hbar(g, 210, 325, 230, 0.47, 1.0, C.red, "No fine-tuning (synth)");
    TX(g, 60, 385, "Wins every style factor, both dataset versions.", { "font-size": 14, "font-weight": 700, fill: C.teal });

    panel(g, 540, 110, 380, 300, "Speech quality (MOS)", C.ink);
    bullets(g, 562, 162, [
      "GT recordings: 4.28 / 4.42",
      "GT mel + HiFiGAN: 4.22 / 4.40",
      "Two-stage: 3.95 / 3.78",
      "PromptTTS: 4.00 / 3.80",
      "",
      "CMOS vs two-stage: +0.057 synth,",
      "+0.025 real - parity or better,",
      "with prompt control on top"
    ], C.sub, 14, 30);

    S("rect", { x: 40, y: 428, width: 880, height: 48, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 458, "End-to-end wins: stages score 90.46 / 93.66, but the chain averages 84.86.",
      { "font-size": 15, "font-weight": 700, fill: C.ink });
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
      headTx.textContent = ["Style control used to mean dials", "The first prompt-speech benchmark", "Three modules read the prompt", "The style vector fans out", "Control improves, quality holds"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  PromptTTS (Guo, Leng, Wu, Zhao, Tan, ICASSP 2023)";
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