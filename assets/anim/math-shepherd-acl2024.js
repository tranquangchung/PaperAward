/* Math-Shepherd: Verify and Reinforce LLMs Step-by-step without Human Annotations (Wang et al., ACL 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/math-shepherd-acl2024.js"></script>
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

  /* ---------- Scene 1: outcome supervision cannot say where reasoning broke ---------- */
  step("An ORM scores only the final answer, so it knows a solution failed but not which step failed. A PRM could - but needs step labels.", "", function (g) {
    panel(g, 40, 110, 430, 300, "A wrong solution");
    TX(g, 66, 168, "p(x) monic, deg 4; roots 1, 2, 3. Find p(0)+p(4)", { "font-size": 13, fill: C.ink });
    bullets(g, 66, 204, [
      "s1: p(x) = (x-1)(x-2)(x-3)(x-r)",
      "s2: plug in x = 0 and x = 4",
      "s3: arithmetic slip",
      "answer: 20   (golden: 24)"
    ], C.sub, 14, 28);
    xmark(g, 330, 283, 8);
    S("rect", { x: 66, y: 348, width: 250, height: 40, rx: 8, fill: C.bg, stroke: C.red }, g);
    TX(g, 82, 374, "ORM sees: score 0. End of story.", { "font-size": 13, "font-weight": 700, fill: C.red });

    panel(g, 500, 110, 420, 300, "PRM would fix this - at a cost", C.red);
    bullets(g, 522, 176, [
      "PRM scores every step: it can point",
      "at the exact step where it broke",
      "",
      "but PRMs are trained on step labels...",
      "PRM800K: humans labeled every step",
      "of thousands of GPT-4 solutions",
      "costly, small, wrong distribution"
    ], C.sub, 14, 27);
    TX(g, 522, 372, "annotation is the bottleneck", { "font-size": 14, "font-weight": 700, fill: C.red });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.red }, g);
    TX(g, 62, 459, "No humans? A good step is one that can still reach the right answer - so test it by rolling it out.",
      { "font-size": 15, "font-weight": 700, fill: C.red });
  });

  /* ---------- Scene 2: define quality by potential, measure with rollouts ---------- */
  step("A step is good if it can still reach the right answer. Let a completer finish the solution N ways from that step.", "", function (g) {
    panel(g, 40, 110, 400, 300, "Pick one step to test");
    S("rect", { x: 66, y: 166, width: 348, height: 56, rx: 8, fill: C.bg, stroke: C.orange }, g);
    TX(g, 82, 190, "s1", { "font-size": 12, "font-weight": 700, fill: C.orange });
    TX(g, 82, 210, "p(x) = (x-1)(x-2)(x-3)(x-r)", { "font-size": 13, fill: C.ink });
    bullets(g, 66, 256, [
      "the rest of this solution is wrong",
      "(it answers 20, golden is 24)"
    ], C.sub, 14, 28);

    S("rect", { x: 500, y: 122, width: 150, height: 60, rx: 10, fill: C.panel, stroke: C.blue }, g);
    TX(g, 575, 148, "completer", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 575, 168, "LLM, N = 3", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 418, 194, 496, 158, C.dim);
    var ans = [
      { t: "finish 1:  answer 24  ok", c: C.teal },
      { t: "finish 2:  answer 24  ok", c: C.teal },
      { t: "finish 3:  answer 20  bad", c: C.red }
    ];
    for (var i = 0; i < 3; i++) {
      S("rect", { x: 700, y: 122 + i * 62, width: 190, height: 46, rx: 8, fill: C.bg, stroke: ans[i].c }, g);
      TX(g, 714, 150 + i * 62, ans[i].t, { "font-size": 13, fill: C.ink });
      arrow(g, 654, 148 + i * 8, 696, 145 + i * 62, C.dim);
    }

    S("rect", { x: 40, y: 300, width: 400, height: 96, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, 62, 330, "MCTS-style definition", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 62, 356, "quality of a step = its potential to deduce", { "font-size": 14, fill: C.sub });
    TX(g, 62, 378, "the correct answer", { "font-size": 14, fill: C.sub });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.orange }, g);
    TX(g, 62, 459, "Two of three finishes reach 24 - so s1 has potential. The rollouts themselves become the labels.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 3: HE / SE labels train the PRM ---------- */
  step("Turn the rollouts into labels: hard estimation (any hit = 1) or soft estimation (fraction of hits). Train the PRM with cross-entropy.", "", function (g) {
    panel(g, 40, 110, 440, 300, "Two estimators", C.blue);
    S("rect", { x: 66, y: 156, width: 388, height: 64, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 82, 180, "hard estimation (HE)", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 82, 204, "y = 1 if any rollout hits a*, else 0  ->  y = 1", { "font-size": 13, fill: C.ink });
    S("rect", { x: 66, y: 236, width: 388, height: 64, rx: 8, fill: C.bg, stroke: C.blue }, g);
    TX(g, 82, 260, "soft estimation (SE)", { "font-size": 13, "font-weight": 700, fill: C.blue });
    TX(g, 82, 284, "y = (hits) / N  ->  y = 2 / 3", { "font-size": 13, fill: C.ink });
    bullets(g, 66, 336, [
      "SE matches the human notion of a shaky step",
      "both train PRMs about equally well - HE ships"
    ], C.sub, 13, 26);

    panel(g, 510, 110, 410, 300, "Train the PRM", C.blue);
    TX(g, 532, 172, "L = sum over steps of cross-entropy", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 532, 198, "(y_si,  r_si)", { "font-size": 14, fill: C.sub });
    bullets(g, 532, 234, [
      "binary: 'has potential' / 'no potential'",
      "trained as standard language modeling",
      "base: LLaMA2-70B (GSM8K), LLemma-34B (MATH)",
      "",
      "~170k GSM8K + 270k MATH solutions labeled",
      "4x the size of human PRM800K, 0 humans"
    ], C.sub, 14, 27);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.blue }, g);
    TX(g, 62, 459, "86% of automatic labels match humans at N=4 - no humans needed, 4x more data than PRM800K.",
      { "font-size": 15, "font-weight": 700, fill: C.blue });
  });

  /* ---------- Scene 4: verification by minimum step score ---------- */
  step("At inference, sample 256 solutions and score each by its weakest step. One bad step sinks the whole solution.", "", function (g) {
    panel(g, 40, 110, 560, 300, "score(S) = min PRM score over steps");
    var rows = [
      { l: "S1", steps: "0.99   0.85   0.93", m: "min 0.85", c: C.teal, sel: true },
      { l: "S2", steps: "0.99   0.53   0.38", m: "min 0.38", c: C.red, sel: false }
    ];
    for (var i = 0; i < 2; i++) {
      var y = 166 + i * 84;
      S("rect", { x: 66, y: y, width: 508, height: 66, rx: 8, fill: C.bg, stroke: rows[i].c }, g);
      TX(g, 82, y + 26, rows[i].l, { "font-size": 13, "font-weight": 700, fill: rows[i].c });
      TX(g, 122, y + 26, "step scores:  " + rows[i].steps, { "font-size": 13, fill: C.ink });
      TX(g, 122, y + 50, rows[i].m, { "font-size": 13, "font-weight": 700, fill: rows[i].c });
      if (rows[i].sel) TX(g, 470, y + 26, "selected", { "font-size": 13, "font-weight": 700, fill: C.teal });
      else { xmark(g, 548, y + 22, 7); TX(g, 452, y + 50, "wrong step 2!", { "font-size": 12, fill: C.red }); }
    }
    bullets(g, 66, 356, ["real case: Hungarian national exam, 256 candidates", "ORM scored the wrong solution 0.84 - PRM caught it"], C.sub, 13, 26);

    panel(g, 630, 110, 290, 300, "GSM8K best-of-256", C.teal);
    bullets(g, 652, 176, [
      "Self-Consistency   88.0",
      "ORM                    91.8",
      "MATH-SHEPHERD     93.2",
      "",
      "on MATH500:",
      "SC 39.4, ORM 40.4,",
      "SHEPHERD 44.5"
    ], C.sub, 14, 28);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Min-score reranking beats SC and ORM - the gap grows as candidates go to 256.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 5: results - verification and step-by-step PPO ---------- */
  step("The same PRM also rewards every step inside PPO. Both uses beat outcome supervision.", "", function (g) {
    panel(g, 40, 110, 430, 300, "Verify: GSM8K, 256 candidates", C.teal);
    hbar(g, 280, 170, 150, 88.0, 100, C.red, "Self-Consistency");
    hbar(g, 280, 220, 150, 91.8, 100, C.blue, "ORM");
    hbar(g, 280, 270, 150, 93.2, 100, C.teal, "MATH-SHEPHERD");
    bullets(g, 66, 346, ["GPT-4 (early) reference line: 92.0", "DeepSeek-67B + SC + PRM: 92.5"], C.sub, 13, 26);

    panel(g, 500, 110, 420, 300, "RL: Mistral-7B, greedy decode", C.teal);
    hbar(g, 720, 170, 130, 77.9, 100, C.red, "MetaMATH (SFT)");
    hbar(g, 720, 220, 130, 81.8, 100, C.blue, "ORM-PPO");
    hbar(g, 720, 270, 130, 84.1, 100, C.teal, "step-by-step PPO");
    bullets(g, 526, 346, ["reward at every step, not just the end", "PPO + rerank: 89.1% GSM8K, 43.5% MATH500"], C.sub, 13, 26);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "77.9 -> 84.1% GSM8K from step rewards alone - and zero human step labels anywhere.",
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
      headTx.textContent = ["Outcome rewards are blind", "Roll the step forward", "Labels from rollouts", "Min-score reranking", "Process beats outcome"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Math-Shepherd: Verify and Reinforce LLMs Step-by-step without Human Annotations (Wang et al., ACL 2024)";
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