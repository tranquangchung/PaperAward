/* Depression audio-text fusion (Shen, Yang, Lin, ICASSP 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/depression-fusion-icassp2022.js"></script>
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

  /* ---------- Scene 1: the screening problem ---------- */
  step("Clinical depression screening usually means paper questionnaires. This paper asks: can a five-minute recorded interview say more?", "", function (g) {
    panel(g, 40, 110, 420, 290, "Today: questionnaires");
    bullets(g, 62, 165, [
      "PHQ-8 / SDS forms, filled in by the patient",
      "Self-report only - mood biases the answers",
      "Silent cases stay hidden in the queue",
      "No signal from voice, pauses, word choice"
    ], C.sub, 15, 44);
    xmark(g, 400, 355, 14);

    panel(g, 500, 110, 420, 290, "Added: the interview itself", C.teal);
    bullets(g, 522, 165, [
      "3 emotion-related questions, recorded",
      "Audio: prosody, pace, voice quality",
      "Text: what is actually said",
      "Both channels, one binary label"
    ], C.ink, 15, 44);

    S("rect", { x: 40, y: 420, width: 880, height: 56, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 455, "Goal: a screening model that reads voice AND words - fusion, not one channel.",
      { "font-size": 17, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 2: EATD-Corpus and frozen encoders ---------- */
  step("The authors build EATD-Corpus: 162 Chinese volunteers, 3 questions, audio plus corrected transcripts - then freeze standard encoders.", "", function (g) {
    panel(g, 40, 110, 330, 300, "EATD-Corpus");
    bullets(g, 62, 165, [
      "162 Tongji University volunteers",
      "30 depressed / 132 not  (SDS scale)",
      "3 emotion-related questions",
      "Audio + manually corrected text",
      "First public Chinese audio-text",
      "depression corpus"
    ], C.sub, 14, 38);
    TX(g, 66, 378, "Imbalance fix: 10-response blocks,", { "font-size": 13, fill: C.orange });
    TX(g, 66, 396, "depressed blocks resampled to match", { "font-size": 13, fill: C.orange });

    panel(g, 410, 110, 250, 140, "Text: ELMo, frozen", C.blue);
    bullets(g, 430, 158, ["3 layers averaged per word", "-> 1024-d per response", "N responses -> N x 1024 matrix"], C.sub, 13, 28);

    panel(g, 410, 270, 250, 140, "Audio: NetVLAD, frozen", C.purple);
    bullets(g, 430, 318, ["waveform -> Mel spectrogram", "-> feature extractor", "-> NetVLAD pool, 256-d"], C.sub, 13, 28);

    panel(g, 700, 110, 220, 300, "Why freeze?");
    bullets(g, 720, 160, [
      "Only 30 depressed",
      "speakers exist",
      "",
      "Fine-tuning would",
      "memorize them",
      "",
      "Frozen encoders =",
      "generic features;",
      "tiny branches learn",
      "the labels"
    ], C.sub, 13, 30);
  });
  /* ---------- Scene 3: two branches read the interview ---------- */
  step("Text runs through a 2-layer BiLSTM with attention; audio runs through a 2-layer GRU. Each branch highlights its most telling responses.", "", function (g) {
    panel(g, 40, 110, 420, 300, "Text branch", C.blue);
    var seq = [[80, 200], [150, 200], [220, 200], [290, 200], [360, 200]];
    for (var i = 0; i < seq.length; i++) {
      S("circle", { cx: seq[i][0], cy: seq[i][1], r: 12, fill: C.blue, opacity: i === 2 ? 1 : 0.45 }, g);
    }
    TX(g, 80, 240, "resp 1", { "font-size": 12, fill: C.dim });
    TX(g, 205, 240, "resp 2 (attended)", { "font-size": 12, fill: C.teal });
    arrow(g, 80, 220, 348, 220, C.dim);
    TX(g, 70, 285, "O = BiLSTM(X) = O(fwd) + O(bwd)", { "font-size": 15, fill: C.ink });
    TX(g, 70, 312, "2 layers, hidden 128, dropout 0.5", { "font-size": 13, fill: C.sub });
    TX(g, 70, 345, "attention:  c = tanh(O) x w ,  y = O x c", { "font-size": 15, fill: C.ink });
    TX(g, 70, 372, "-> FC(128, ReLU) -> FC(2)", { "font-size": 14, fill: C.sub });

    panel(g, 500, 110, 420, 300, "Audio branch", C.purple);
    var aseg = [[540, 200], [610, 200], [680, 200], [750, 200], [820, 200]];
    for (var j = 0; j < aseg.length; j++) {
      S("circle", { cx: aseg[j][0], cy: aseg[j][1], r: 12, fill: C.purple, opacity: j === 3 ? 1 : 0.45 }, g);
    }
    TX(g, 735, 240, "resp 4 (attended)", { "font-size": 12, fill: C.teal });
    arrow(g, 540, 220, 808, 220, C.dim);
    TX(g, 530, 285, "2-layer GRU over 256-d NetVLAD vectors", { "font-size": 15, fill: C.ink });
    TX(g, 530, 312, "reads how voice drifts across responses", { "font-size": 13, fill: C.sub });
    TX(g, 530, 345, "-> fully connected layer", { "font-size": 14, fill: C.sub });

    S("rect", { x: 40, y: 428, width: 880, height: 48, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, 62, 458, "Both branches see the same object: one vector per recorded response - text 1024-d, audio 256-d.",
      { "font-size": 16, "font-weight": 700, fill: C.ink });
  });

  /* ---------- Scene 4: modal-attention fusion ---------- */
  step("The two branch outputs are concatenated, scaled by a learned modal-attention vector, and scored into a binary label with cross-entropy.", "", function (g) {
    panel(g, 60, 130, 250, 120, "Text branch out", C.blue);
    TX(g, 82, 190, "attention-weighted y", { "font-size": 14, fill: C.sub });
    panel(g, 60, 290, 250, 120, "Audio branch out", C.purple);
    TX(g, 82, 350, "GRU + FC vector", { "font-size": 14, fill: C.sub });

    arrow(g, 310, 190, 430, 265, C.blue);
    arrow(g, 310, 350, 430, 285, C.purple);

    S("rect", { x: 430, y: 210, width: 190, height: 130, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 452, 244, "concatenate", { "font-size": 17, "font-weight": 700, fill: C.teal });
    TX(g, 452, 276, "x modal attention", { "font-size": 14, fill: C.ink });
    TX(g, 452, 300, "learned weight vector", { "font-size": 13, fill: C.sub });
    TX(g, 452, 324, "trusts voice or words", { "font-size": 13, fill: C.sub });

    arrow(g, 620, 275, 700, 275, C.dim);
    panel(g, 700, 210, 200, 130, "FC -> label", C.ink);
    TX(g, 722, 268, "binary label:", { "font-size": 14, fill: C.sub });
    TX(g, 722, 296, "depressed / not", { "font-size": 16, "font-weight": 700, fill: C.ink });

    S("rect", { x: 60, y: 430, width: 840, height: 48, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, 82, 460, "Loss  L = sum over examples of  l_ce(x, w, y)   with   l_ce = -y log(x) - (1 - y) log(1 - x)",
      { "font-size": 16, "font-weight": 700, fill: C.ink });
  });
  /* ---------- Scene 5: headline numbers ---------- */
  step("Fusion beats every single channel on both corpora - and its recall leads, exactly what a screening tool needs.", "", function (g) {
    panel(g, 40, 110, 450, 290, "DAIC-WoZ  (F1)", C.ink);
    hbar(g, 190, 165, 230, 0.85, 1.0, C.teal, "Proposed fusion");
    hbar(g, 190, 205, 230, 0.84, 1.0, C.dim, "Gauss. Staircase (text)");
    hbar(g, 190, 245, 230, 0.83, 1.0, C.blue, "Proposed BiLSTM");
    hbar(g, 190, 285, 230, 0.77, 1.0, C.purple, "Proposed GRU (audio)");
    hbar(g, 190, 325, 230, 0.63, 1.0, C.dim, "Multi-modal LSTM");
    TX(g, 60, 382, "Fusion recall 0.92 - the highest of any model here.", { "font-size": 14, "font-weight": 700, fill: C.teal });

    panel(g, 530, 110, 390, 290, "EATD-Corpus, 3-fold CV  (F1)", C.ink);
    hbar(g, 660, 175, 190, 0.71, 1.0, C.teal, "Proposed fusion");
    hbar(g, 660, 215, 190, 0.66, 1.0, C.purple, "Proposed GRU");
    hbar(g, 660, 255, 190, 0.65, 1.0, C.blue, "Proposed BiLSTM");
    hbar(g, 660, 295, 190, 0.50, 1.0, C.dim, "Best baseline");
    TX(g, 550, 382, "Fusion recall 0.84 vs 0.50 for the best baseline.", { "font-size": 14, "font-weight": 700, fill: C.teal });

    S("rect", { x: 40, y: 424, width: 880, height: 54, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 457, "Screening trade: recall 0.92 vs precision 0.79 - a miss costs more than a false alarm.",
      { "font-size": 16, "font-weight": 700, fill: C.ink });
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
      headTx.textContent = ["Screening by questionnaire only", "162 interviews, two channels", "Two branches read the interview", "Modal attention fuses voice and words", "Recall first: the numbers"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Depression audio-text fusion (Shen, Yang, Lin, ICASSP 2022)";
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