/* Large Language Models Can Self-Improve (LMSI, Huang et al., EMNLP 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/llm-self-improve-emnlp2023.js"></script>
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
  step("A frozen 540B model leaves points on the table at every decode.", "", function (g) {
    panel(g, 40, 110, 430, 300, "GSM8K accuracy, PaLM-540B");
    hbar(g, 300, 150, 150, 17.9, 100, C.dim, "Standard");
    hbar(g, 300, 194, 150, 56.5, 100, C.blue, "CoT, 1 path");
    hbar(g, 300, 238, 150, 74.4, 100, C.teal, "CoT + 32 vote");
    hbar(g, 300, 282, 150, 82.3, 100, C.purple, "Prev SOTA");
    bullets(g, 62, 352, [
      "Voting helps, but weights never change:",
      "the consistent knowledge stays in samples."
    ], C.sub, 14, 22);

    panel(g, 500, 110, 420, 300, "The setup", C.teal);
    bullets(g, 522, 168, [
      "Unlabeled training questions only",
      "no gold answers, no reward model",
      "",
      "m = 32 sampled reasoning paths",
      "per question at temperature 0.7",
      "decode capped at 256 tokens",
      "",
      "Question: can a model fine-tune on",
      "its own consistent reasoning and",
      "improve without any labels?"
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 424, width: 880, height: 44, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 452, "PaLM-540B on GSM8K: 17.9 standard, 56.5 CoT, 74.4 with voting - the gap to 82.3 SOTA is 7.9 points", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
  });

  /* ---------- Scene 2: the loop ---------- */
  step("Sample, vote, keep, augment, fine-tune - repeat.", "", function (g) {
    function box(x, y, w, h, t1, t2, color) {
      S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: C.panel, stroke: color || C.line, "stroke-width": 1.5 }, g);
      TX(g, x + w / 2, y + 22, t1, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      if (t2) TX(g, x + w / 2, y + 41, t2, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    box(40, 130, 150, 54, "Question x_i", "no label", C.line);
    box(240, 130, 200, 54, "Sample 32 CoT paths", "temperature 0.7", C.blue);
    box(490, 130, 150, 54, "Majority vote", "parse \"answer is\"", C.teal);
    box(690, 130, 230, 54, "Keep agreeing paths", "confidence = agree / 32", C.teal);
    box(690, 268, 230, 54, "Augment to 4 formats", "up to 128 samples / question", C.purple);
    box(390, 268, 240, 54, "Fine-tune 10k steps", "lr 5e-5, batch 32", C.purple);
    box(120, 268, 210, 54, "Improved model M'", "next round re-samples", C.orange);
    arrow(g, 190, 157, 238, 157, C.line);
    arrow(g, 440, 157, 488, 157, C.line);
    arrow(g, 640, 157, 688, 157, C.line);
    arrow(g, 805, 184, 805, 266, C.line);
    arrow(g, 688, 295, 632, 295, C.line);
    arrow(g, 388, 295, 332, 295, C.line);
    arrow(g, 225, 266, 300, 186, C.orange);
    TX(g, 310, 240, "next round", { "font-size": 12, fill: C.orange });

    bullets(g, 62, 380, [
      "The discard pile (minority answers) never becomes training data.",
      "Everything is batch-style: decode all, filter, fine-tune, repeat.",
      "DROP and ANLI are subsampled to 5k questions to keep cost down."
    ], C.sub, 14, 24);
  });

  /* ---------- Scene 3: confidence is free ---------- */
  step("Agreement fraction predicts correctness - a label-free filter.", "", function (g) {
    panel(g, 40, 110, 430, 300, "Figure 2: accuracy vs confidence");
    var px = 100, py = 150, pw = 330, ph = 210;
    S("line", { x1: px, y1: py, x2: px, y2: py + ph, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: C.line, "stroke-width": 1.5 }, g);
    var pts = [[0, 0], [0.25, 0.27], [0.45, 0.44], [0.6, 0.63], [0.78, 0.8], [0.95, 0.93]];
    var d = "M " + px + " " + (py + ph) + " L " + (px + pw) + " " + py;
    S("path", { d: d, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4", fill: "none" }, g);
    pts.forEach(function (p) {
      var cx = px + p[0] * pw, cy = py + ph - p[1] * ph;
      S("circle", { cx: cx, cy: cy, r: 7, fill: C.teal, opacity: 0.85 }, g);
    });
    TX(g, px + pw / 2, py + ph + 26, "confidence (agreeing-path fraction)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 62, py + ph / 2, "accuracy", { "font-size": 12, fill: C.sub, transform: "rotate(-90 62 " + (py + ph / 2) + ")" });

    panel(g, 500, 110, 420, 300, "Why this makes filtering safe", C.teal);
    bullets(g, 522, 168, [
      "Points hug the diagonal: a majority",
      "answer agreed by 80% of paths is",
      "right ~80% of the time.",
      "",
      "So \"keep paths that reached the",
      "majority\" is quality control built",
      "from the model's own votes.",
      "",
      "No gold labels, no reward model,",
      "no human in the loop."
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 424, width: 880, height: 44, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 452, "Accuracy tracks agreement on GSM8K: self-consistency confidence is a free, calibrated filter", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
  });
  /* ---------- Scene 4: four formats ---------- */
  step("Every kept path is rewritten to match every test-time prompt.", "", function (g) {
    function fmt(x, y, title, line1, line2) {
      S("rect", { x: x, y: y, width: 430, height: 118, rx: 10, fill: C.panel, stroke: C.line }, g);
      TX(g, x + 18, y + 26, title, { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, x + 18, y + 54, line1, { "font-size": 13, fill: C.ink });
      TX(g, x + 18, y + 76, line2, { "font-size": 13, fill: C.sub });
    }
    fmt(40, 120, "Format 1 - CoT prompt, full chain", "input: CoT exemplars + question", "output: whole reasoning, ends in answer");
    fmt(490, 120, "Format 2 - standard prompt, answer only", "input: plain instruction + question", "output: \"The answer is ...\"");
    fmt(40, 252, "Format 3 - bare question + trigger", "input: question + \"Let's think step by step.\"", "output: full chain, then answer");
    fmt(490, 252, "Format 4 - bare question, answer only", "input: question alone", "output: \"The answer is ...\"");

    S("rect", { x: 40, y: 392, width: 880, height: 44, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 420, "32 paths x 4 formats = up to 128 self-generated samples per question", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
  });

  /* ---------- Scene 5: ablation ---------- */
  step("Answer-only helps a little; the reasoning chains do the work.", "", function (g) {
    panel(g, 40, 110, 430, 300, "Standard prompting (GSM8K)");
    hbar(g, 300, 160, 140, 17.9, 100, C.dim, "w/o LMSI");
    hbar(g, 300, 204, 140, 23.6, 100, C.blue, "answers only");
    hbar(g, 300, 248, 140, 32.2, 100, C.teal, "LMSI full");

    panel(g, 500, 110, 420, 300, "CoT prompting (GSM8K)", C.teal);
    hbar(g, 760, 160, 120, 56.5, 100, C.dim, "w/o LMSI");
    hbar(g, 760, 204, 120, 61.6, 100, C.blue, "answers only");
    hbar(g, 760, 248, 120, 73.5, 100, C.teal, "LMSI full");

    bullets(g, 62, 330, [
      "Answer-only fine-tuning: 17.9 to 23.6",
      "Adding the CoT formats: 23.6 to 32.2",
      "CoT prompting: 56.5 to 73.5"
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 424, width: 880, height: 44, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 452, "The chains are the active ingredient: dropping them loses almost all of the standard-prompting gain", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
  });

  /* ---------- Scene 6: headline ---------- */
  step("LMSI beats the base model's own vote on six benchmarks.", "", function (g) {
    panel(g, 40, 110, 430, 300, "With LMSI + voting (PaLM-540B)");
    hbar(g, 290, 150, 150, 82.1, 100, C.teal, "GSM8K");
    hbar(g, 290, 194, 150, 83.0, 100, C.blue, "DROP");
    hbar(g, 290, 238, 150, 94.4, 100, C.purple, "OpenBookQA");
    hbar(g, 290, 282, 150, 67.9, 100, C.orange, "ANLI-A3");

    panel(g, 500, 110, 420, 300, "Gain over base + voting", C.teal);
    bullets(g, 522, 168, [
      "GSM8K:       74.4 to 82.1  (+7.7)",
      "DROP:        78.2 to 83.0  (+4.8)",
      "OpenBookQA:  90.0 to 94.4  (+4.4)",
      "ANLI-A3:     63.4 to 67.9  (+4.5)",
      "",
      "Single-path CoT with LMSI scores 73.5",
      "- about the base model's 32-path vote.",
      "",
      "One multi-task checkpoint also lifts",
      "all six out-of-domain tests (Table 4)."
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 424, width: 880, height: 44, rx: 8, fill: C.panel, stroke: C.teal }, g);
    TX(g, 480, 452, "Self-training on its own consistent paths: no labels, no humans, and the model still improves", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
  });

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
      headTx.textContent = ["The model already knows", "The self-improvement loop", "Confidence is free", "One path, four formats", "CoT formats do the work", "Beating the base model's vote"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Large Language Models Can Self-Improve (Huang et al., EMNLP 2023)";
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