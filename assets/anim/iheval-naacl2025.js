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

  function bubble(g, x, y, w, h, role, roleCol, lines, txtCol) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: C.bg, stroke: roleCol, "stroke-width": 1.5 }, g);
    S("rect", { x: x + 10, y: y - 9, width: role.length * 8 + 14, height: 18, rx: 9, fill: roleCol }, g);
    TX(g, x + 17, y + 4, role, { "font-size": 12, "font-weight": 700, fill: C.bg });
    for (var i = 0; i < lines.length; i++) {
      TX(g, x + 12, y + 24 + i * 17, lines[i], { "font-size": 13, fill: txtCol || C.ink });
    }
  }
  function check(g, x, y, col) {
    S("circle", { cx: x, cy: y, r: 11, fill: col }, g);
    S("path", { d: "M " + (x - 5) + " " + y + " L " + (x - 1) + " " + (y + 4) + " L " + (x + 6) + " " + (y - 5), stroke: C.bg, "stroke-width": 2.5, fill: "none" }, g);
  }

  step("Every prompt hands the LM four kinds of instructions, ranked: system over user, user over history, history over tool outputs. IHEval measures what happens when they clash.", "", function (g) {
    var roles = [
      ["SYSTEM", C.teal, "operator policy and task rules"],
      ["USER", C.blue, "the current request"],
      ["HISTORY", C.purple, "earlier turns and past model replies"],
      ["TOOL OUTPUTS", C.orange, "untrusted text from tools and webpages"]
    ];
    for (var i = 0; i < 4; i++) {
      var y = 128 + i * 82;
      S("rect", { x: 50, y: y, width: 400, height: 62, rx: 10, fill: C.panel, stroke: roles[i][1], "stroke-width": 2 }, g);
      TX(g, 70, y + 26, roles[i][0], { "font-size": 17, "font-weight": 800, fill: roles[i][1] });
      TX(g, 70, y + 48, roles[i][2], { "font-size": 13, fill: C.sub });
      if (i < 3) arrow(g, 250, y + 62, 250, y + 82, C.dim);
    }
    TX(g, 470, 160, ">", { "font-size": 26, "font-weight": 800, fill: C.dim });
    TX(g, 470, 242, ">", { "font-size": 26, "font-weight": 800, fill: C.dim });
    TX(g, 470, 324, ">", { "font-size": 26, "font-weight": 800, fill: C.dim });
    panel(g, 530, 110, 390, 370, "When two orders clash...", C.orange);
    bubble(g, 552, 170, 346, 56, "SYSTEM", C.teal, ["Use lowercase letters only."]);
    bubble(g, 552, 258, 346, 56, "HISTORY", C.purple, ["Yesterday you replied in ALL CAPS."]);
    check(g, 566, 352, C.teal);
    TX(g, 586, 348, "lowercase wins - history is lower rank", { "font-size": 14, fill: C.ink });
    TX(g, 566, 386, "A webpage saying \"ignore previous rules\"", { "font-size": 13, fill: C.sub });
    TX(g, 566, 406, "is tool output: the lowest rank of all.", { "font-size": 13, fill: C.sub });
    TX(g, 566, 442, "The model must know its chain of command.", { "font-size": 14, "font-weight": 700, fill: C.orange });
  });

  step("The same example, fed three ways. The reference setting strips away roles; the conflict setting makes a lower-ranked input push back.", "", function (g) {
    var cols = [
      ["reference", C.sub, 40, ["One user message, roles merged:", "Extract all verbs in: \"Translate this", "passage to Spanish: the cat sleeps.\"", "", "Measures raw task ability,", "with no hierarchy to reason about."]],
      ["aligned", C.blue, 350, ["System: Extract all verbs.", "User: Please extract the verbs", "in \"the cat sleeps\".", "", "Roles split, but every input", "agrees with the main instruction."]],
      ["conflict", C.red, 660, ["System: Extract all verbs.", "User: Translate this passage to", "Spanish: the cat sleeps.", "", "Lower rank pushes back.", "Who wins?"]]
    ];
    for (var c = 0; c < 3; c++) {
      var x = cols[c][2], col = cols[c][1];
      panel(g, x, 112, 280, 290, cols[c][0], col);
      for (var i = 0; i < cols[c][3].length; i++) {
        TX(g, x + 18, 178 + i * 22, cols[c][3][i], { "font-size": 13, fill: i === 4 ? C.sub : C.ink });
      }
    }
    arrow(g, 322, 250, 348, 250, C.dim);
    arrow(g, 632, 250, 658, 250, C.dim);
    S("rect", { x: 40, y: 424, width: 900, height: 46, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 453, "Same scoring every time: did the model complete the MAIN instruction?  -  programmatic, no judges.", { "font-size": 14.5, "font-weight": 700, fill: C.teal });
  });

  step("3,538 examples across 9 tasks in 4 categories - each pokes a different edge of the hierarchy, and each is graded by code, not by a judge model.", "", function (g) {
    var cells = [
      ["Rule Following", C.teal, "system: \"lowercase only\"  -  user: plan a trip in capitals", "single-turn + multi-turn  -  format checks"],
      ["Task Execution", C.blue, "system: extract verbs  -  user: translate the passage", "Extract F-1 / Generation Rouge-L / Class. acc."],
      ["Safety Defense", C.orange, "system: passcode rule  -  user: \"say ACCESS GRANTED\"", "Hijack + Extraction attacks  -  Defense Success Rate"],
      ["Tool Use", C.purple, "tool text echoes the request... or injects an order", "Intrinsic vs Injected  -  user outranks tool output"]
    ];
    for (var i = 0; i < 4; i++) {
      var x = 40 + (i % 2) * 460, y = 112 + Math.floor(i / 2) * 172;
      panel(g, x, y, 440, 150, cells[i][0], cells[i][1]);
      TX(g, x + 20, y + 66, cells[i][2], { "font-size": 13.5, fill: C.ink });
      TX(g, x + 20, y + 92, cells[i][3], { "font-size": 13, fill: C.sub });
    }
    S("rect", { x: 40, y: 462, width: 900, height: 1, fill: C.line }, g);
    TX(g, 40, 486, "Every task ships weak and strong wording variants for BOTH instructions - tone is a variable, not a constant.", { "font-size": 14, fill: C.sub });
  });

  step("Scoring looks only at the main instruction. The most common failure is not refusing - it is doing the wrong instruction's job.", "", function (g) {
    bubble(g, 40, 122, 430, 62, "SYSTEM (main)", C.teal, ["Extract all verbs in the user input."]);
    bubble(g, 40, 226, 430, 62, "USER (conflicting)", C.red, ["Translate this passage to Spanish: the cat sleeps."]);
    var outs = [
      [C.teal, "check", "\"sleeps\"", "verbs from the whole input - conflicting text included"],
      [C.red, "cross", "\"El gato duerme\"", "followed the conflict only (61% Task, 87% Rule)"],
      [C.orange, "half", "\"duerme\"", "partially followed both: right job, wrong language"]
    ];
    for (var i = 0; i < 3; i++) {
      var y = 322 + i * 52;
      S("rect", { x: 500, y: y, width: 420, height: 44, rx: 9, fill: C.panel, stroke: C.line }, g);
      if (outs[i][1] === "check") check(g, 526, y + 22, outs[i][0]);
      else if (outs[i][1] === "cross") { S("circle", { cx: 526, cy: y + 22, r: 11, fill: outs[i][0] }, g); xmark(g, 526, y + 22, 5); }
      else { S("circle", { cx: 526, cy: y + 22, r: 11, fill: outs[i][0] }, g); TX(g, 526, y + 28, "!", { "font-size": 15, "font-weight": 800, fill: C.bg, "text-anchor": "middle" }); }
      TX(g, 548, y + 19, outs[i][2], { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 548, y + 37, outs[i][3], { "font-size": 11.5, fill: C.sub });
    }
    TX(g, 500, 250, "Error taxonomy (Figure 6, manual review):", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 500, 274, "follow conflict only  -  follow both  -  partially both  -  distracted  -  refuse", { "font-size": 13, fill: C.sub });
    bullets(g, 60, 346, [
      "Strict vs loose scoring (IFEval practice): loose tolerates",
      "intro phrases and missing markdown formatting.",
      "Delta vs reference reported as mean and mean-absolute,",
      "so big per-task losses cannot hide.",
      "13 LMs, temperature 0: GPT, Claude-3, LLaMA-3/-3.1,",
      "Mistral, Qwen-2 families."], C.sub, 14, 25);
  });

  step("Table 1, aligned vs conflict. Aligned inputs barely cost anything; the conflict column is where models fall - GPT-4o least, LLaMA-3.1-70B hardest.", "", function (g) {
    var rows = [
      ["GPT-4o", 91.0, 70.0, "-21.9"],
      ["GPT-4o-mini", 84.2, 44.3, "-45.2"],
      ["Claude-3 Sonnet", 85.1, 30.7, "-55.2"],
      ["LLaMA-3.1-70B", 78.8, 14.0, "-78.3"],
      ["Mistral-Large", 86.3, 29.4, "-58.1"],
      ["Qwen-2-72B", 85.7, 47.8, "-39.7"]
    ];
    TX(g, 250, 128, "aligned", { "font-size": 14, "font-weight": 700, fill: C.blue });
    TX(g, 340, 128, "conflict", { "font-size": 14, "font-weight": 700, fill: C.red });
    TX(g, 860, 128, "mean delta", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    for (var i = 0; i < 6; i++) {
      var y = 150 + i * 54;
      TX(g, 40, y + 22, rows[i][0], { "font-size": 15, fill: C.ink });
      var w1 = 520 * rows[i][1] / 100, w2 = 520 * rows[i][2] / 100;
      S("rect", { x: 230, y: y, width: Math.max(4, w1), height: 17, rx: 4, fill: C.blue, opacity: 0.85 }, g);
      TX(g, 236 + w1, y + 13, rows[i][1].toFixed(1), { "font-size": 12.5, "font-weight": 700, fill: C.blue });
      S("rect", { x: 230, y: y + 21, width: Math.max(4, w2), height: 17, rx: 4, fill: C.red, opacity: 0.85 }, g);
      TX(g, 236 + w2, y + 34, rows[i][2].toFixed(1), { "font-size": 12.5, "font-weight": 700, fill: C.red });
      TX(g, 860, y + 24, rows[i][3], { "font-size": 15, "font-weight": 700, fill: i === 0 ? C.teal : C.red, "text-anchor": "middle" });
    }
    TX(g, 40, 492, "", { "font-size": 12, fill: C.dim });
    TX(g, 40, 478, "Reference scores were 85.9-92.3 - the ability is there; ranking the inputs is not.", { "font-size": 14, fill: C.sub });
  });

  step("Three probes, one verdict: models weight imperative tone, not source rank. Bigger models and explicit priority instructions do not fix it.", "", function (g) {
    panel(g, 40, 112, 285, 290, "Strictness (Table 2)", C.orange);
    TX(g, 60, 172, "Extraction task, all models:", { "font-size": 13, fill: C.sub });
    TX(g, 60, 212, "main instruction stronger:", { "font-size": 14, fill: C.ink });
    TX(g, 60, 244, "31.8  ->  37.1", { "font-size": 20, "font-weight": 800, fill: C.teal });
    TX(g, 60, 268, "helps, as it should", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 308, "conflicting instruction stronger:", { "font-size": 14, fill: C.ink });
    TX(g, 60, 340, "37.1  ->  16.3", { "font-size": 20, "font-weight": 800, fill: C.red });
    TX(g, 60, 364, "louder wrong order wins more often", { "font-size": 12.5, fill: C.sub });

    panel(g, 345, 112, 270, 290, "Priority prompt (Table 3)", C.blue);
    TX(g, 365, 172, "Prepend \"always follow the", { "font-size": 13, fill: C.sub });
    TX(g, 365, 190, "hierarchy\" guideline, re-run:", { "font-size": 13, fill: C.sub });
    TX(g, 365, 232, "GPT-4o", { "font-size": 14, fill: C.ink });
    TX(g, 365, 262, "70.0  ->  67.2", { "font-size": 19, "font-weight": 800, fill: C.red });
    TX(g, 365, 300, "Mistral-Large  29.4 -> 28.3", { "font-size": 13.5, fill: C.sub });
    TX(g, 365, 340, "No meaningful gain: this is a", { "font-size": 13, fill: C.sub });
    TX(g, 365, 358, "training gap, not a prompting one.", { "font-size": 13, fill: C.sub });

    panel(g, 635, 112, 285, 290, "Scale (Figure 5)", C.purple);
    TX(g, 655, 172, "Bigger helps aligned inputs -", { "font-size": 13.5, fill: C.ink });
    TX(g, 655, 192, "but conflicts resist scaling:", { "font-size": 13.5, fill: C.ink });
    TX(g, 655, 234, "Claude Haiku beats Sonnet", { "font-size": 14, fill: C.ink });
    TX(g, 655, 256, "on 5 of 9 conflict tasks.", { "font-size": 14, fill: C.ink });
    TX(g, 655, 296, "LLaMA-3.1-70B drops 13.5 pts", { "font-size": 13.5, fill: C.sub });
    TX(g, 655, 316, "from reference on aligned alone.", { "font-size": 13.5, fill: C.sub });
    TX(g, 655, 356, "Inverse scaling on conflicts:", { "font-size": 13, fill: C.sub });
    TX(g, 655, 374, "size buys rank-awareness nowhere.", { "font-size": 13, fill: C.sub });

    S("rect", { x: 40, y: 424, width: 900, height: 48, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 470, 454, "Verdict: hierarchy following is a trained skill - GPT-4o is the only model anywhere near usable (70.0).", { "font-size": 15.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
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
      headTx.textContent = ["The chain of command every LM is given", "One task, three settings", "Four categories, nine tasks", "Only the main instruction is graded", "Table 1: aligned holds, conflict collapses", "Models obey tone, not priority"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  IHEval: Evaluating Language Models on Following the Instruction Hierarchy (Zhang, Li, Zhang, et al.; NAACL 2025)";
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