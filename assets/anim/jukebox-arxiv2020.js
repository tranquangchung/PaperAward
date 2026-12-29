/* Jukebox: A Generative Model for Music (Dhariwal, Jun, Payne, Kim, Radford, Sutskever; OpenAI, arXiv 2020; arXiv 2005.00341) - animated explainer.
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
  }  /* ---------- Scene 1: raw audio is too long ---------- */
  step("Symbolic music models worked on note sequences and could not sing. Raw audio keeps timbre and voice - but a minute of 44.1 kHz audio is an enormous sequence.", "", function (g) {
    panel(g, 60, 130, 400, 250, "The old way: symbols", C.red);
    bullets(g, 80, 190, [
      "Pianorolls and MIDI: note sequences",
      "A fixed set of instruments",
      "",
      "Easy to model - lower-dimensional",
      "But timbre and the human voice"
    ], C.sub, 15, 26);
    xmark(g, 300, 320, 9);
    TX(g, 320, 326, "cannot sing", { "font-size": 15, fill: C.red });
    panel(g, 500, 130, 400, 250, "Raw audio", C.teal);
    bullets(g, 520, 190, [
      "32-bit, 44.1 kHz waveform",
      "Keeps every timbre and voice",
      "",
      "VQ-VAEs trained on 9-second clips",
      "Prior context: 8192 tokens"
    ], C.sub, 15, 26);
    TX(g, 520, 330, "\u2248 24 s  /  6 s  /  1.5 s of audio", { "font-size": 16, "font-weight": 700, fill: C.teal });
    TX(g, 520, 354, "at top / middle / bottom levels", { "font-size": 13, fill: C.dim });
    S("rect", { x: 60, y: 410, width: 840, height: 60, rx: 10, fill: "none", stroke: C.line }, g);
    TX(g, 80, 436, "The plan: compress the waveform into discrete tokens,", { "font-size": 16, fill: C.ink });
    TX(g, 80, 458, "then apply the recipe that works for text: predict the next token.", { "font-size": 16, fill: C.ink });
  });

  /* ---------- Scene 2: three VQ-VAEs ---------- */
  step("Three separate VQ-VAEs encode the same audio at three temporal resolutions. Each level quantizes its latents against its own 2048-entry codebook.", "", function (g) {
    var rows = [
      { y: 140, hop: "hop 128 - top", name: "coarsest, longest span per token", col: C.purple },
      { y: 230, hop: "hop 32 - middle", name: "", col: C.blue },
      { y: 320, hop: "hop 8 - bottom", name: "finest detail, best quality", col: C.teal }
    ];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], y = r.y;
      TX(g, 60, y + 22, r.hop, { "font-size": 15, "font-weight": 700, fill: r.col });
      var seed = i * 7 + 3;
      for (var k = 0; k < 12; k++) {
        var cols = ["#2dd4a7", "#5aa7f0", "#c084fc", "#f4587a", "#f5a623", "#7ee787"];
        S("rect", { x: 250 + k * 26, y: y, width: 24, height: 30, rx: 3, fill: cols[(seed + k * 3) % 6], opacity: 0.85 }, g);
      }
      arrow(g, 578, y + 15, 618, y + 15, C.dim);
      TX(g, 626, y + 21, "E(x) \u2192 argmin\u2096 \u2016h \u2212 e\u2096\u2016 \u2192 D(e)", { "font-size": 14, fill: C.sub });
      if (r.name) TX(g, 250, y + 48, r.name, { "font-size": 13, fill: C.dim });
    }
    panel(g, 60, 385, 840, 95, "Shared recipe, separate networks", C.ink);
    bullets(g, 80, 434, [
      "Codebook of 2048 entries per level, EMA; dead codes restarted near random encoder outputs",
      "Recon + codebook + commitment (\u03b2 = 0.02) + spectral-convergence losses",
      "2M params per VQ-VAE  |  256 V100s  |  3 days"
    ], C.sub, 13, 17);
  });

  /* ---------- Scene 3: cascaded priors ---------- */
  step("Generation runs top to bottom: a 5B prior samples coarse codes, two 1B upsamplers refine finer levels, and the VQ-VAE decoder renders audio.", "", function (g) {
    var boxes = [
      { x: 330, y: 125, w: 240, h: 52, t: "Top-Level Prior", s: "5B params - 8192-token context", c: C.purple },
      { x: 330, y: 210, w: 240, h: 52, t: "Middle Upsampler", s: "1B params", c: C.blue },
      { x: 330, y: 295, w: 240, h: 52, t: "Bottom Upsampler", s: "1B params", c: C.teal },
      { x: 330, y: 380, w: 240, h: 52, t: "VQ-VAE Decoder", s: "\u2192 44.1 kHz waveform", c: C.dim }
    ];
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      S("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 10, fill: C.panel, stroke: b.c, "stroke-width": 2 }, g);
      TX(g, b.x + 18, b.y + 22, b.t, { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, b.x + 18, b.y + 42, b.s, { "font-size": 13, fill: C.sub });
      if (i < 3) arrow(g, b.x + b.w / 2, b.y + b.h, b.x + b.w / 2, b.y + b.h + 20, C.dim);
    }
    panel(g, 60, 125, 230, 222, "Conditioning", C.orange);
    bullets(g, 80, 185, [
      "Artist + genre embeddings",
      "Timing signal:",
      "  elapsed fraction of song",
      "Lyrics: 18-layer encoder",
      "  \u2192 7 enc-dec attention layers"
    ], C.sub, 14, 26);
    arrow(g, 290, 151, 328, 151, C.orange);
    panel(g, 620, 210, 280, 165, "Why a cascade?", C.ink);
    bullets(g, 640, 266, [
      "Each level only refines -",
      "it never re-invents structure",
      "",
      "Scalable Transformer:",
      "factorized attention, fp16"
    ], C.sub, 14, 21);
    arrow(g, 618, 236, 572, 236, C.dim);
    TX(g, 60, 470, "Sampling: ancestral  |  windowed (75% overlap)  |  primed with existing audio", { "font-size": 14, fill: C.dim });
  });  /* ---------- Scene 4: ablations ---------- */
  step("Two knobs matter for the bottom VQ-VAE: a bigger codebook and restarting dead codes. The only quantitative metric in the paper is spectral convergence (dB, lower is better).", "", function (g) {
    panel(g, 60, 130, 520, 240, "Table 2: codebook size (bottom level)", C.teal);
    hb2(g, 210, 190, 300, -15.9, -45, -5, C.blue, "256 codes", "\u221215.9");
    hb2(g, 210, 232, 300, -23.0, -45, -5, C.teal, "2048 codes", "\u221223.0");
    hb2(g, 210, 274, 300, -40.5, -45, -5, C.red, "no quantization", "\u221240.5");
    TX(g, 80, 340, "Quantizing costs ~17 dB vs continuous - the price of discrete tokens.", { "font-size": 14, fill: C.sub });
    panel(g, 620, 130, 280, 240, "Table 1: code restarts", C.orange);
    bullets(g, 640, 188, [
      "Dead codes get stuck,",
      "wasting codebook capacity",
      "",
      "Restart at random encoder",
      "outputs: bottom level",
      "\u221221.1 \u2192 \u221223.0; middle / top",
      "unchanged (\u221212.4, \u22128.3)"
    ], C.sub, 14, 22);
    S("rect", { x: 60, y: 400, width: 840, height: 70, rx: 10, fill: "none", stroke: C.line }, g);
    TX(g, 80, 428, "Spectral loss helps too: STFT-based spectral-convergence term on top of MSE,", { "font-size": 15, fill: C.ink });
    TX(g, 80, 452, "computed at bin sizes 2048, 1024 and 512, makes the codes reconstruct cleaner audio.", { "font-size": 15, fill: C.ink });
  });

  /* ---------- Scene 5: scale ---------- */
  step("Every component was scaled up far beyond typical research budgets. The paper devotes its compute table to this - scale is the method.", "", function (g) {
    var rows = [
      { n: "VQ-VAEs", p: "2M params", v: "256 V100s", d: "3 days" },
      { n: "Upsamplers (\u00d72)", p: "1B params", v: "128 V100s", d: "2 weeks" },
      { n: "Top-Level Prior", p: "5B params", v: "512 V100s", d: "4 weeks" },
      { n: "Lyrics fine-tune", p: "5B + encoder", v: "512 V100s", d: "2 weeks" }
    ];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], y = 150 + i * 52;
      S("rect", { x: 60, y: y, width: 620, height: 42, rx: 8, fill: C.panel, stroke: C.line }, g);
      TX(g, 80, y + 27, r.n, { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 300, y + 27, r.p, { "font-size": 15, fill: C.teal });
      TX(g, 440, y + 27, r.v, { "font-size": 15, fill: C.sub });
      TX(g, 590, y + 27, r.d, { "font-size": 15, fill: C.orange });
    }
    panel(g, 710, 150, 190, 208, "Inference cost", C.red);
    bullets(g, 730, 210, [
      "~1 h to sample",
      "1 min of tokens",
      "",
      "~8 h more to",
      "upsample it to",
      "44.1 kHz audio"
    ], C.sub, 14, 24);
    TX(g, 60, 385, "Prior width 4800, 72 layers, 8 heads. Upsampler width 1920, 72 layers. Trained in fp16 with dynamic scaling.", { "font-size": 14, fill: C.dim });
    TX(g, 60, 410, "Batch 256 for VQ-VAEs; Adam, lr 0.00015, weight decay 0.002 for the big models.", { "font-size": 14, fill: C.dim });
  });

  /* ---------- Scene 6: what scale bought - and did not ---------- */
  step("Bigger models fixed grainy artifacts, then sings, then follows lyrics. But quality is judged by hand - the paper reports no FID or MOS, and its own limitations stand.", "", function (g) {
    var chain = [
      { t: "22 kHz", s: "classical piano, grainy", c: C.dim },
      { t: "44 kHz + 1B", s: "no grain, clean audio", c: C.blue },
      { t: "5B prior", s: "human-like singing voice", c: C.teal },
      { t: "+ lyrics", s: "sung words intelligible", c: C.purple }
    ];
    for (var i = 0; i < chain.length; i++) {
      var b = chain[i], x = 60 + i * 220;
      S("rect", { x: x, y: 140, width: 200, height: 76, rx: 10, fill: C.panel, stroke: b.c, "stroke-width": 2 }, g);
      TX(g, x + 16, 170, b.t, { "font-size": 16, "font-weight": 700, fill: b.c });
      TX(g, x + 16, 196, b.s, { "font-size": 13, fill: C.sub });
      if (i < 3) arrow(g, x + 202, 178, x + 216, 178, C.dim);
    }
    panel(g, 60, 250, 410, 210, "What still fails (paper's own words)", C.red);
    bullets(g, 80, 310, [
      "Choruses never repeat - no song structure",
      "Melodies less interesting than human ones",
      "Lyrics still partially unintelligible",
      "Music quality judged by hand, no FID/MOS"
    ], C.sub, 14, 26);
    panel(g, 500, 250, 400, 210, "Why it still mattered", C.teal);
    bullets(g, 520, 310, [
      "First raw-audio music model at scale",
      "Discrete-token recipe reused by later",
      "speech and audio models",
      "Sung-voice + lyrics task set the agenda",
      "for MusicGen, AudioLM, AudioLDM"
    ], C.sub, 14, 26);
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
      headTx.textContent = ["Raw audio is too long to model", "Three VQ-VAEs, three resolutions", "Cascade: one prior, two upsamplers", "Ablations: restarts and codebooks", "Scale is the whole story", "What scale bought - and did not"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Jukebox (Dhariwal et al.; OpenAI, arXiv 2020)";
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