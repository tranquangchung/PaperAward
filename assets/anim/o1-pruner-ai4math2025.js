/* O1-Pruner: Length-Harmonizing Fine-Tuning for O1-Like Reasoning Pruning (Luo et al., AI4Math@ICML 2025) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/o1-pruner-acl2025.js"></script>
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

  /* ---------- Scene 1: long-thought reasoning is expensive ---------- */
  step("Reasoning models think for minutes per problem - even when the problem is easy.", "", function (g) {
    panel(g, 40, 110, 430, 300, "The long-thought paradigm");
    S("rect", { x: 66, y: 156, width: 378, height: 52, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 82, 178, "Q: smallest positive multiple of 30 written", { "font-size": 13, fill: C.ink });
    TX(g, 82, 198, "   with only the digits 0 and 2 ...", { "font-size": 13, fill: C.ink });
    bullets(g, 66, 240, [
      "A: In order to find the smallest positive",
      "   integer multiple of 30 that can be written",
      "   using only the digits 0 and 2, we first...",
      "   wait, let me double-check... hmm... actually",
      "(1000s of tokens of reflection + backtracking)"
    ], C.sub, 14, 27);
    S("rect", { x: 66, y: 372, width: 378, height: 26, rx: 6, fill: C.bg, stroke: C.red }, g);
    TX(g, 82, 390, "QwQ-32B: 1717 tokens avg on MATH test", { "font-size": 13, "font-weight": 700, fill: C.red });

    panel(g, 500, 110, 420, 300, "Why it hurts", C.red);
    bullets(g, 522, 176, [
      "attention is quadratic in sequence length",
      "long chains = minutes per problem",
      "Marco-o1-7B: ~2 min   QwQ-32B: ~6 min",
      "",
      "uniform fixes fail:",
      "\"solve fast\" prompt: accuracy drops",
      "SFT on short answers: barely shorter"
    ], C.sub, 14, 28);
    TX(g, 522, 388, "is the extra length even buying accuracy?", { "font-size": 14, "font-weight": 700, fill: C.orange });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.red }, g);
    TX(g, 62, 459, "The authors test exactly this: 512 sampled solutions per MATH problem, bucketed by length.",
      { "font-size": 15, "font-weight": 700, fill: C.red });
  });

  /* ---------- Scene 2: the diagnostic - shorter is (on average) more accurate ---------- */
  step("Bucket solutions by length: the shortest bucket is the MOST accurate. Length is disharmonized with difficulty.", "", function (g) {
    panel(g, 40, 110, 470, 300, "Average accuracy by length bucket", C.orange);
    hbar(g, 330, 160, 150, 81.1, 100, C.teal, "bucket 1 (short)");
    hbar(g, 330, 210, 150, 80.2, 100, C.blue, "bucket 2");
    hbar(g, 330, 260, 150, 78.8, 100, C.blue, "bucket 3");
    hbar(g, 330, 310, 150, 75.3, 100, C.red, "bucket 4 (long)");
    TX(g, 66, 376, "Marco-o1, 64 MATH test problems x 512 samples", { "font-size": 13, fill: C.dim });

    panel(g, 540, 110, 380, 300, "Per-problem view (Fig. 1)", C.orange);
    bullets(g, 562, 176, [
      "each problem peaks at a DIFFERENT length:",
      "short, medium, or long",
      "",
      "but high accuracy often survives even",
      "in the shortest bucket",
      "",
      "=> the model spends tokens on easy",
      "problems that accuracy does not need"
    ], C.sub, 14, 27);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.orange }, g);
    TX(g, 62, 459, "81.1 vs 75.3: shorter solutions are more accurate on average - the redundant thinking can go.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 3: the length-harmonizing reward ---------- */
  step("Reward each solution: shorter than the reference mean earns a bonus; correctness pays MORE on hard problems.", "", function (g) {
    panel(g, 40, 110, 560, 120, "R_LH(x, y)");
    TX(g, 66, 172, "R = Lbar_ref / L(y) - 1  +  lambda * ( A(x,y) - Abar_ref )", { "font-size": 18, "font-weight": 700, fill: C.ink });
    TX(g, 66, 204, "Lbar_ref, Abar_ref: means over K pre-sampled reference solutions (K = 16 / 12)", { "font-size": 13, fill: C.sub });

    panel(g, 40, 250, 430, 160, "Length term: shorter = bonus", C.blue);
    bullets(g, 62, 296, [
      "reference mean 400 tokens",
      "answer in 200:  400/200 - 1 = +1.0",
      "answer in 400:  400/400 - 1 =  0",
      "answer in 800:  400/800 - 1 = -0.5"
    ], C.sub, 14, 26);

    panel(g, 500, 250, 420, 160, "Accuracy term: hard = pay more", C.teal);
    bullets(g, 522, 296, [
      "easy problem (Abar_ref = 0.75), solved:",
      "  2 * (1 - 0.75) = +0.5",
      "hard problem (Abar_ref = 0.125), solved:",
      "  2 * (1 - 0.125) = +1.75"
    ], C.sub, 14, 26);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.blue }, g);
    TX(g, 62, 459, "Easy problems get compressed; hard problems keep the full thinking - automatically, per problem.",
      { "font-size": 15, "font-weight": 700, fill: C.blue });
  });

  /* ---------- Scene 4: off-policy PPO-style training ---------- */
  step("Pre-sample once from the reference model, then optimize with a clipped PPO-style loss. No sampling from the moving policy.", "", function (g) {
    var boxes = [
      { x: 40,  t: "5k MATH problems (answers only)" },
      { x: 250, t: "sample K solutions from pi_ref" },
      { x: 470, t: "baselines Lbar_ref, Abar_ref" },
      { x: 700, t: "reward R_LH per solution" }
    ];
    for (var i = 0; i < boxes.length; i++) {
      S("rect", { x: boxes[i].x, y: 130, width: 190, height: 64, rx: 10, fill: C.panel, stroke: i === 3 ? C.teal : C.line }, g);
      var words = boxes[i].t.split(" ");
      TX(g, boxes[i].x + 95, 158, words.slice(0, 2).join(" "), { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, boxes[i].x + 95, 178, words.slice(2).join(" "), { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      if (i < 3) arrow(g, boxes[i].x + 192, 162, boxes[i + 1].x - 4, 162, C.dim);
    }
    panel(g, 40, 230, 430, 180, "Why off-policy?", C.blue);
    bullets(g, 62, 276, [
      "sampling from the moving policy is slow",
      "all data collected upfront from pi_ref",
      "reward doubles as an approximate advantage",
      "PPO clip keeps updates near pi_ref:"
    ], C.sub, 14, 27);
    S("rect", { x: 62, y: 372, width: 386, height: 26, rx: 6, fill: C.bg, stroke: C.line }, g);
    TX(g, 78, 390, "loss = -min( r*R,  clip(r, 1-e, 1+e)*R ),  r = pi/p_ref", { "font-size": 13, "font-weight": 700, fill: C.ink });

    panel(g, 500, 230, 420, 180, "What ships", C.teal);
    bullets(g, 522, 276, [
      "just the fine-tuned weights",
      "no prompts, no extra decoding,",
      "no per-problem budget at inference",
      "Marco-o1-7B: full fine-tune;",
      "QwQ-32B: freeze last 48 layers"
    ], C.sub, 14, 27);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Pre-sampled baselines + clipped loss = a training pass you run once, then deploy.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 5: headline result ---------- */
  step("Shorter AND more accurate: both models improve accuracy while cutting length by a third to two fifths.", "", function (g) {
    panel(g, 40, 110, 430, 300, "Marco-o1-7B (avg, 3 benchmarks)", C.teal);
    TX(g, 66, 166, "accuracy", { "font-size": 13, fill: C.dim });
    hbar(g, 280, 150, 130, 73.4, 100, C.red, "baseline");
    hbar(g, 280, 184, 130, 76.8, 100, C.teal, "O1-Pruner");
    TX(g, 66, 234, "length (tokens)", { "font-size": 13, fill: C.dim });
    S("rect", { x: 280, y: 220, width: 110, height: 24, rx: 5, fill: C.red, opacity: 0.9 }, g);
    TX(g, 400, 237, "932", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 270, 237, "baseline", { "font-size": 13, fill: C.sub, "text-anchor": "end" });
    S("rect", { x: 280, y: 254, width: 65, height: 24, rx: 5, fill: C.teal, opacity: 0.9 }, g);
    TX(g, 355, 271, "554", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 270, 271, "O1-Pruner", { "font-size": 13, fill: C.sub, "text-anchor": "end" });
    bullets(g, 66, 320, ["AES 0.55  (DPO: 0.33, SFT: 0.08)", "inference ~2 min -> just over 1 min"], C.sub, 14, 28);

    panel(g, 500, 110, 420, 300, "QwQ-32B-Preview", C.teal);
    TX(g, 526, 166, "accuracy", { "font-size": 13, fill: C.dim });
    hbar(g, 740, 150, 130, 88.2, 100, C.red, "baseline");
    hbar(g, 740, 184, 130, 89.3, 100, C.teal, "O1-Pruner");
    TX(g, 526, 234, "length (tokens)", { "font-size": 13, fill: C.dim });
    S("rect", { x: 740, y: 220, width: 110, height: 24, rx: 5, fill: C.red, opacity: 0.9 }, g);
    TX(g, 860, 237, "1717", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 730, 237, "baseline", { "font-size": 13, fill: C.sub, "text-anchor": "end" });
    S("rect", { x: 740, y: 254, width: 72, height: 24, rx: 5, fill: C.teal, opacity: 0.9 }, g);
    TX(g, 822, 271, "1121", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 730, 271, "O1-Pruner", { "font-size": 13, fill: C.sub, "text-anchor": "end" });
    bullets(g, 526, 320, ["34.7% shorter, accuracy 88.2 -> 89.3", "inference ~6 min -> ~4 min"], C.sub, 14, 28);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "76.8% at 554 tokens (was 73.4% at 932): prune the thinking, keep - and gain - the accuracy.",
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
      headTx.textContent = ["Reasoning that overthinks", "Shorter is more accurate", "Reward reference-relative brevity", "Off-policy training loop", "Pruned: faster and smarter"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  O1-Pruner: Length-Harmonizing Fine-Tuning for O1-Like Reasoning Pruning (Luo et al., AI4Math@ICML 2025)";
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