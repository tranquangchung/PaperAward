/* AV-HuBERT: Learning Audio-Visual Speech Representation by Masked Multi-View Quantizer Prediction (Shi et al., ICLR 2022; arXiv 2201.02184) - animated explainer.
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
  }  /* ---------- Scene 1: the data problem ---------- */
  step("Lip reading used to need 31,000 transcribed hours. AV-HuBERT asks for 30.",
    "AV-HuBERT · Shi et al., ICLR 2022 · arXiv 2201.02184",
    function (g) {
      TX(g, 480, 140, "LRS3 lip-reading WER (%) — prior SOTA vs AV-HuBERT",
        { "text-anchor": "middle", fill: C.ink, "font-size": 20, "font-weight": "bold" });
      hb2(g, 300, 200, 260, 33.6, 0, 40, C.red,
        "Makino 2019 (supervised)", "33.6%  ·  31,000 labeled hrs");
      hb2(g, 300, 260, 260, 32.5, 0, 40, C.teal,
        "AV-HuBERT LARGE", "32.5%  ·  30 labeled + 1,759 unlabeled hrs");
      TX(g, 480, 340, "Same benchmark, about one-thousandth of the transcribed video.",
        { "text-anchor": "middle", fill: C.sub, "font-size": 16 });
      panel(g, 130, 380, 700, 90, "The catch");
      bullets(g, 160, 428, [
        "Bars show Table 1 WER; bar length is proportional to WER.",
        "AV-HuBERT pretrains on unlabeled audio + lips only — no transcripts needed."
      ], C.sub, 14, 24);
    });

  /* ---------- Scene 2: the architecture ---------- */
  step("Mask both streams, fuse them, predict cluster IDs on the masked frames.",
    "AV-HuBERT · Figure 1 of the paper",
    function (g) {
      var boxes = [
        [60, 380, 180, 60, "Lip ROI frames", "ResNet-18, 3D conv 5×7×7", C.orange],
        [60, 250, 180, 60, "Audio: log-filterbank", "linear proj, stack 4 frames", C.blue],
        [330, 315, 190, 60, "Fusion", "concat + modality dropout", C.purple],
        [600, 315, 170, 60, "Transformer", "BASE 12 / LARGE 24 blocks", C.teal],
        [830, 315, 100, 60, "Head", "softmax", C.dim]
      ];
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        S("rect", { x: b[0], y: b[1], width: b[2], height: b[3], rx: 8,
          fill: C.panel, stroke: b[6], "stroke-width": 2 }, g);
        TX(g, b[0] + b[2] / 2, b[1] + 25, b[4],
          { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": "bold" });
        TX(g, b[0] + b[2] / 2, b[1] + 45, b[5],
          { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
      }
      arrow(g, 240, 410, 330, 360, C.orange);
      arrow(g, 240, 280, 330, 330, C.blue);
      arrow(g, 520, 345, 600, 345, C.purple);
      arrow(g, 770, 345, 830, 345, C.teal);
      TX(g, 480, 160, "Loss = cross-entropy on cluster IDs of masked frames",
        { "text-anchor": "middle", fill: C.ink, "font-size": 18, "font-weight": "bold" });
      TX(g, 480, 195, "Only the three middle frames count — that is where a modality is masked.",
        { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(g, 480, 470, "α = 0: unmasked frames contribute nothing to the loss.",
        { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
    });

  /* ---------- Scene 3: modality dropout ---------- */
  step("Half the time it sees both streams; the rest of the time, exactly one.",
    "AV-HuBERT · fusion rule (pm = pa = 0.5)",
    function (g) {
      panel(g, 80, 140, 460, 220, "Fusion: stochastic by design");
      bullets(g, 110, 205, [
        "concat(fᵃ, fᵛ)  —  w.p. pm = 0.5",
        "concat(fᵃ, 0)  —  w.p. (1−pm)·pa = 0.25",
        "concat(0, fᵛ)  —  w.p. (1−pm)(1−pa) = 0.25",
        "",
        "0 = zero vector replacing the dropped stream"
      ], C.ink, 16, 30);
      panel(g, 580, 140, 300, 220, "Why bother?");
      bullets(g, 610, 205, [
        "Lip reading: zero the audio",
        "ASR: zero the video",
        "Two jobs, one pretraining",
        "",
        "audio-HuBERT: pm = 0, pa = 1"
      ], C.sub, 14, 28);
      TX(g, 480, 410, "Masked video spans are substituted with other spans of the same utterance,",
        { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(g, 480, 438, "so the model never sees blank faces — Eq. 3 in the paper.",
        { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
    });  /* ---------- Scene 4: the 5-iteration loop ---------- */
  step("Targets get re-estimated every iteration, from the previous model's own features.",
    "AV-HuBERT · pretraining schedule",
    function (g) {
      var rows = [
        ["Iteration 1", "k-means on 39-dim MFCCs (13 coef + Δ1 + Δ2)", "100 clusters"],
        ["Iteration 2", "k-means on layer 9 of model 1", "100 clusters"],
        ["Iteration 3", "k-means on layer 12 of model 2", "500 clusters"],
        ["Iteration 4", "k-means on layer 12 of model 3", "1,000 clusters"],
        ["Iteration 5", "k-means on layer 12 of model 4", "2,000 clusters"]
      ];
      TX(g, 60, 150, "Iteration", { fill: C.dim, "font-size": 14, "font-weight": "bold" });
      TX(g, 250, 150, "Targets come from", { fill: C.dim, "font-size": 14, "font-weight": "bold" });
      TX(g, 780, 150, "k", { fill: C.dim, "font-size": 14, "font-weight": "bold" });
      for (var i = 0; i < rows.length; i++) {
        var y = 190 + i * 46;
        TX(g, 60, y, rows[i][0], { fill: C.ink, "font-size": 16, "font-weight": "bold" });
        TX(g, 250, y, rows[i][1], { fill: C.sub, "font-size": 14 });
        TX(g, 780, y, rows[i][2], { fill: C.teal, "font-size": 15 });
        if (i < rows.length - 1) {
          S("line", { x1: 60, y1: y + 14, x2: 900, y2: y + 14,
            stroke: C.line, "stroke-width": 1 }, g);
        }
      }
      S("rect", { x: 60, y: 420, width: 840, height: 60, rx: 12, fill: C.panel, stroke: C.line }, g);
      TX(g, 480, 448, "Clusters for all 5 iterations are computed once from BASE; LARGE trains on the same targets.",
        { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(g, 480, 470, "400K steps (BASE) / 600K (LARGE) per iteration · 32 / 64 V100 GPUs · ~2-3.6 days each",
        { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
    });

  /* ---------- Scene 5: Table 1 ---------- */
  step("More unlabeled video keeps helping; self-training pushes WER to 26.9%.",
    "AV-HuBERT · Table 1 (WER %, lower is better)",
    function (g) {
      var rows = [
        ["30 labeled, no pretrain", 92.3, C.red],
        ["30 labeled + 433 unlabeled", 44.8, C.orange],
        ["30 labeled + 1,759 unlabeled", 32.5, C.blue],
        ["433 labeled + 1,759 unlabeled", 28.6, C.purple],
        ["+ Self-Training, 433 + 1,759", 26.9, C.teal]
      ];
      TX(g, 300, 145, "AV-HuBERT LARGE, S2S fine-tune", { fill: C.ink, "font-size": 16, "font-weight": "bold" });
      for (var i = 0; i < rows.length; i++) {
        hb2(g, 300, 175 + i * 52, 220, rows[i][1], 0, 100, rows[i][2],
          rows[i][0], rows[i][1].toFixed(1) + "%");
      }
      panel(g, 620, 160, 280, 250, "Reading the bars");
      bullets(g, 645, 225, [
        "Unlabeled data: LRS3 433h plus",
        "VoxCeleb2-En 1,326h = 1,759h.",
        "",
        "No-pretrain baseline: 92.3%.",
        "Self-training pseudo-labels the",
        "unlabeled audio → 26.9%."
      ], C.sub, 13, 24);
      TX(g, 480, 470, "Prior supervised SOTA (31,000 labeled hrs): 33.6% — beaten with 30 labeled hrs.",
        { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
    });

  /* ---------- Scene 6: headline — ASR too ---------- */
  step("The audio-visual clusters also make audio-only ASR better: 1.3% vs 2.3% WER.",
    "AV-HuBERT · Table 4 / abstract",
    function (g) {
      TX(g, 480, 145, "LRS3 audio-only ASR, WER (%) — no external LM",
        { "text-anchor": "middle", fill: C.ink, "font-size": 19, "font-weight": "bold" });
      hb2(g, 260, 200, 240, 2.3, 0, 3, C.red,
        "Prior SOTA (Ma 2021, with LM)", "2.3%");
      hb2(g, 260, 260, 240, 1.5, 0, 3, C.orange,
        "audio-HuBERT Large, 433+1,759", "1.5%");
      hb2(g, 260, 320, 240, 1.3, 0, 3, C.teal,
        "audio-HuBERT w/ AV clusters", "1.3%");
      panel(g, 600, 180, 300, 190, "What the paper says");
      bullets(g, 625, 242, [
        "Abstract: 40% relative WER",
        "reduction (1.3% vs 2.3%).",
        "",
        "Prose best model: 1.4% — the",
        "table cell says 1.3%; both given."
      ], C.sub, 14, 26);
      TX(g, 480, 440, "Same trick for lips: 30 labeled hours, 32.5% WER; with self-training, 26.9%.",
        { "text-anchor": "middle", fill: C.teal, "font-size": 16, "font-weight": "bold" });
      TX(g, 480, 470, "Code and models: github.com/facebookresearch/av_hubert",
        { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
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
      headTx.textContent = ["Lip reading needed 31K hours", "Mask both streams, predict clusters", "Modality dropout: one net, two jobs", "Five iterations, better targets", "Unlabeled video keeps helping", "1.3% audio ASR, 26.9% lip reading"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  AV-HuBERT (Shi et al.; ICLR 2022)";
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