/* VITS (Kim, Kong, Son, ICML 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/vits-icml2021.js"></script>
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

  /* ---------- Scene 1: the two-stage past ---------- */
  step("Before VITS, good TTS meant two big models stapled together: a mel generator plus a vocoder, each needing its own training data and fine-tuning.", "", function (g) {
    panel(g, 40, 110, 880, 210, "The 2020 recipe: two models, two training pipelines");
    S("rect", { x: 70, y: 165, width: 170, height: 64, rx: 10, fill: C.bg, stroke: C.line }, g);
    TX(g, 155, 192, "text", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 155, 214, "graphemes", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 244, 197, 300, 197, C.blue);
    S("rect", { x: 304, y: 165, width: 220, height: 64, rx: 10, fill: C.bg, stroke: C.blue }, g);
    TX(g, 414, 192, "T2 / GTTS", { "font-size": 17, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    TX(g, 414, 214, "text → mel spectrogram", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 528, 197, 584, 197, C.purple);
    S("rect", { x: 588, y: 165, width: 220, height: 64, rx: 10, fill: C.bg, stroke: C.purple }, g);
    TX(g, 698, 192, "HiFi-GAN", { "font-size": 17, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    TX(g, 698, 214, "mel → waveform", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 812, 197, 846, 197, C.teal);
    TX(g, 852, 202, "speech", { "font-size": 14, fill: C.teal });
    bullets(g, 70, 256, [
      "New speaker? Fine-tune BOTH models on hours of studio recordings of that voice.",
      "Each stage is trained on its own objective - errors compound, quality plateaus.",
      "FastSpeech 2s style systems still need an external aligner and a separate duration model."
    ], C.sub, 14, 26);

    panel(g, 40, 340, 880, 62, "", C.red);
    TX(g, 62, 378, "Cost of the split: T2 + HiFi-GAN scores MOS 3.77 on LJ Speech - far below the 4.46 of real speech.",
      { "font-size": 16, "font-weight": 700, fill: C.red });

    S("rect", { x: 40, y: 420, width: 880, height: 56, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 455, "VITS deletes the seam: one conditional VAE turns text straight into waveform, end to end.",
      { "font-size": 16, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 2: one conditional VAE ---------- */
  step("VITS is a conditional VAE: a posterior encodes speech to latents during training; a flow-based prior replaces it at inference; the HiFi-GAN decoder and discriminator make it sound human.", "", function (g) {
    panel(g, 40, 110, 880, 300, "One model, three parts (training mode)");

    S("rect", { x: 70, y: 160, width: 150, height: 60, rx: 10, fill: C.bg, stroke: C.line }, g);
    TX(g, 145, 186, "speech z", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 145, 208, "(waveform)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 224, 190, 280, 190, C.teal);
    S("rect", { x: 284, y: 160, width: 180, height: 60, rx: 10, fill: C.bg, stroke: C.teal }, g);
    TX(g, 374, 184, "posterior encoder", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 374, 204, "WaveNet on linear spec", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 374, 224, 374, 268, C.teal);
    TX(g, 388, 252, "z, mean, var", { "font-size": 12, fill: C.sub });
    S("rect", { x: 284, y: 272, width: 180, height: 60, rx: 10, fill: C.bg, stroke: C.purple }, g);
    TX(g, 374, 296, "normalizing flow", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    TX(g, 374, 316, "volume-preserving prior", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });

    S("rect", { x: 560, y: 160, width: 170, height: 60, rx: 10, fill: C.bg, stroke: C.line }, g);
    TX(g, 645, 186, "text", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 645, 208, "phonemes", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 645, 224, 645, 268, C.blue);
    TX(g, 659, 252, "h_text", { "font-size": 12, fill: C.sub });
    S("rect", { x: 560, y: 272, width: 170, height: 60, rx: 10, fill: C.bg, stroke: C.blue }, g);
    TX(g, 645, 296, "stochastic", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    TX(g, 645, 316, "duration predictor", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });

    arrow(g, 468, 300, 556, 300, C.orange);
    arrow(g, 734, 300, 790, 300, C.orange);
    S("rect", { x: 794, y: 160, width: 110, height: 172, rx: 10, fill: C.bg, stroke: C.red }, g);
    TX(g, 849, 226, "de-", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
    TX(g, 849, 248, "coder", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
    TX(g, 849, 280, "(HiFi-GAN", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 849, 296, "V1 + MRF)", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 70, 370, "posterior + discriminator vanish at inference: sampling = prior → duration → decoder, a single pass.", { "font-size": 14, fill: C.sub });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Adversarial + KL + duration + reconstruction losses train it all jointly - one ELBO, one pipeline.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 3: MAS, alignment without labels ---------- */
  step("No alignment labels needed: Monotonic Alignment Search finds the one path through the phoneme-by-frame grid that maximizes log-likelihood - the diagonal path's widths are the durations.", "", function (g) {
    panel(g, 40, 110, 470, 300, "MAS: pick the best monotonic path");
    var gx = 130, gy = 170, cw = 68, ch = 26, ncol = 4, nrow = 5;
    var ph = ["AA", "B", "AH", "T"];
    for (var c = 0; c < ncol; c++) {
      TX(g, gx + c * cw + cw / 2, gy - 8, ph[c], { "font-size": 13, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    }
    for (var r = 0; r < nrow; r++) {
      TX(g, gx - 12, gy + r * ch + 17, String(r + 1), { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      for (var cc = 0; cc < ncol; cc++) {
        S("rect", { x: gx + cc * cw, y: gy + r * ch, width: cw - 4, height: ch - 4, rx: 4, fill: C.bg, stroke: C.line }, g);
      }
    }
    /* monotonic path: AA spans rows 1-2, B row 3, AH row 4, T row 5 */
    var path = [[0, 0], [0, 1], [1, 2], [2, 3], [3, 4]];
    for (var i = 0; i < path.length; i++) {
      S("rect", { x: gx + path[i][0] * cw, y: gy + path[i][1] * ch, width: cw - 4, height: ch - 4, rx: 4, fill: C.teal, opacity: 0.85 }, g);
    }
    TX(g, 70, 330, "One teal cell per frame; the path never skips or", { "font-size": 13, fill: C.sub });
    TX(g, 70, 350, "repeats a phoneme. AA spans 2 cells = its duration.", { "font-size": 13, fill: C.sub });
    TX(g, 70, 380, "MAS finds the max log-likelihood path.", { "font-size": 13, "font-weight": 700, fill: C.ink });

    panel(g, 540, 110, 380, 300, "Then durations become random", C.teal);
    bullets(g, 562, 165, [
      "deterministic widths sound robotic",
      "so: predict a distribution over",
      "log-durations (neural spline flow)",
      "sample durations with noise (σ=0.8)",
      "- different speech every run,",
      "still perfectly aligned",
      "stop-gradient keeps text encoder",
      "stable during training"
    ], C.sub, 14, 28);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "MAS + stochastic duration = alignment AND natural rhythm, with zero alignment labels.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 4: why the flow prior matters ---------- */
  step("The prior is not decoration: removing the normalizing flow from the prior encoder drops ablation MOS from 4.50 to 2.98 (Table 2).", "", function (g) {
    panel(g, 40, 110, 430, 300, "Ablation: swap VITS parts (LJ Speech)");
    hbar(g, 300, 165, 150, 4.50, 5.0, C.dim, "full model");
    hbar(g, 300, 205, 150, 4.31, 5.0, C.blue, "mel posterior");
    hbar(g, 300, 245, 150, 2.98, 5.0, C.red, "no flow prior");
    bullets(g, 62, 310, [
      "mel-posterior swap: -0.19 (mild)",
      "drop the flow: -1.52 (catastrophic)",
      "a Gaussian prior cannot shape speech",
      "the flow turns noise into speech-like z"
    ], C.sub, 14, 28);

    panel(g, 500, 110, 420, 300, "Duration: rhythm, not one answer", C.purple);
    TX(g, 522, 165, "Glow-TTS (one fixed length):", { "font-size": 14, "font-weight": 700, fill: C.sub });
    var w1 = [60, 40, 40, 60];
    for (var j = 0; j < 4; j++) {
      S("rect", { x: 522 + j * 95, y: 180, width: w1[j], height: 22, rx: 5, fill: C.dim, opacity: 0.9 }, g);
    }
    TX(g, 522, 240, "VITS (sampled, spread over runs):", { "font-size": 14, "font-weight": 700, fill: C.purple });
    var w2 = [55, 45, 48, 66], w3 = [64, 36, 34, 55];
    for (var k = 0; k < 4; k++) {
      S("rect", { x: 522 + k * 95, y: 255, width: w2[k], height: 18, rx: 5, fill: C.purple, opacity: 0.55 }, g);
      S("rect", { x: 522 + k * 95, y: 277, width: w3[k], height: 18, rx: 5, fill: C.purple, opacity: 0.9 }, g);
    }
    bullets(g, 522, 330, ["each sample = a different phrasing", "same phonemes, natural variation"], C.sub, 14, 28);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "The flow prior has the largest ablation effect: -1.52 MOS without it.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 5: headline result ---------- */
  step("Result: VITS matches ground-truth human quality (4.43 vs 4.46 MOS on LJ Speech) and synthesizes ~1480 kHz of audio - 67x faster than the best two-stage pipeline.", "", function (g) {
    panel(g, 40, 110, 880, 250, "LJ Speech MOS (Table 1) - higher is better");
    hbar(g, 330, 160, 300, 4.46, 5.0, C.dim, "ground truth");
    hbar(g, 330, 200, 300, 4.43, 5.0, C.teal, "VITS");
    hbar(g, 330, 240, 300, 4.32, 5.0, C.blue, "GTTS + ft");
    hbar(g, 330, 280, 300, 3.77, 5.0, C.red, "T2 + HiFiGAN");
    TX(g, 62, 330, "cmos vs ground truth: -0.106 LJ, -0.270 VCTK - close to indistinguishable.", { "font-size": 13, fill: C.sub });

    panel(g, 40, 378, 880, 40, "", C.orange);
    TX(g, 62, 404, "Speed (Table 4, one V100): VITS 1480.15 kHz = x67.12 vs T2+HiFiGAN 606.05 kHz = x27.48.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "One end-to-end model: human-level quality AND the fastest synthesis in the comparison.",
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
      headTx.textContent = ["TTS was two models stapled together", "VITS: one conditional VAE", "Alignment without labels (MAS)", "The flow prior is the point", "Human quality, 67x faster"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  VITS (Kim, Kong, Son, ICML 2021)";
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