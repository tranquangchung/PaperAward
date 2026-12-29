(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }
  step("ReAct runs one reflexive chain; LATS explores branches it can abandon without losing the task.", "HotPotQA trajectories, paper Figure 4.", function (g) {
      head(g, "Acting Once vs Searching a Tree");
      TX(g, 60, 160, "ReAct: one chain", { "font-size": 14, "font-weight": 700, fill: C.sub });
      var rc = [[60, 175], [60, 225], [60, 275], [60, 325]];
      for (var i = 0; i < rc.length; i++) {
        S("rect", { x: rc[i][0], y: rc[i][1], width: 150, height: 34, fill: i === 3 ? C.red : C.line, rx: 6 }, g);
        TX(g, rc[i][0] + 12, rc[i][1] + 22, "z,a,o step " + (i + 1), { "font-size": 13, "font-weight": 700, fill: C.ink });
        if (i < 3) arrow(g, 135, rc[i][1] + 34, 135, rc[i + 1][1] - 4, C.dim);
      }
      TX(g, 225, 348, "dead end = task failed", { "font-size": 13, fill: C.red });
      TX(g, 480, 160, "LATS: a tree of states", { "font-size": 14, "font-weight": 700, fill: C.sub });
      S("circle", { cx: 560, cy: 190, r: 16, fill: C.blue }, g);
      S("circle", { cx: 500, cy: 265, r: 16, fill: C.red }, g);
      S("circle", { cx: 620, cy: 265, r: 16, fill: C.line, stroke: C.dim }, g);
      S("circle", { cx: 585, cy: 340, r: 16, fill: C.teal }, g);
      S("circle", { cx: 660, cy: 340, r: 16, fill: C.line, stroke: C.dim }, g);
      arrow(g, 552, 203, 508, 252, C.dim);
      arrow(g, 568, 203, 612, 252, C.dim);
      arrow(g, 508, 280, 578, 328, C.teal);
      arrow(g, 512, 280, 652, 328, C.dim);
      TX(g, 452, 210, "root", { "font-size": 12, fill: C.sub });
      TX(g, 452, 302, "v = 0.1", { "font-size": 13, fill: C.red });
      TX(g, 545, 375, "v = 0.9", { "font-size": 13, fill: C.teal });
      chip(g, 60, 380, 330, 40, "no undo: the wrong action sticks", C.red);
      chip(g, 480, 380, 440, 40, "revert = drop the branch, keep the history", C.teal);
      chip(g, 40, 430, 880, 44, "REACT COMMITS; LATS SEARCHES - A DEAD END COSTS ONE BRANCH, NOT THE TASK.", C.orange);
    });
  step("Every node stores the interaction history; the LM proposes both external actions and internal thoughts.", "Action space A-hat = A union Z, paper Section 4.1.", function (g) {
      head(g, "A Node Is a Searchable State");
      S("rect", { x: 60, y: 160, width: 400, height: 120, fill: C.line, rx: 8 }, g);
      TX(g, 80, 190, "state  s = [x, a_1..t, o_1..t-1]", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 80, 218, "question + actions so far +", { "font-size": 13, fill: C.sub });
      TX(g, 80, 240, "observations so far, in context", { "font-size": 13, fill: C.sub });
      TX(g, 80, 265, "history is the state: nothing is hidden", { "font-size": 12, fill: C.dim });
      S("rect", { x: 520, y: 160, width: 380, height: 52, fill: C.line, rx: 8 }, g);
      TX(g, 540, 182, "A: external actions", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(g, 540, 202, "Search[q], Execute[code], ...", { "font-size": 12, fill: C.sub });
      S("rect", { x: 520, y: 228, width: 380, height: 52, fill: C.line, rx: 8 }, g);
      TX(g, 540, 250, "Z: internal actions", { "font-size": 14, "font-weight": 700, fill: C.purple });
      TX(g, 540, 270, "Thought, Reflection, plan revision", { "font-size": 12, fill: C.sub });
      chip(g, 60, 310, 300, 40, "sample n actions from the LM", C.blue);
      chip(g, 390, 310, 250, 40, "each becomes a child node", C.teal);
      chip(g, 60, 366, 840, 40, "one LM call proposes the whole branching factor - no world model needed", C.sub);
      chip(g, 40, 430, 880, 44, "STATES STORE HISTORY; ACTIONS MIX EXTERNAL TOOLS AND INTERNAL THOUGHT.", C.orange);
    });
  step("One iteration chains the six MCTS operations; a failure triggers reflection before the next trial.", "Paper Section 4.2 and Figure 2.", function (g) {
      head(g, "One Iteration = Six Operations");
      var ops = [[60, "1 Selection", C.blue], [210, "2 Expansion", C.blue], [360, "3 Evaluation", C.blue], [510, "4 Simulation", C.blue], [660, "5 Backpropagation", C.blue], [810, "6 Reflection", C.orange]];
      for (var i = 0; i < ops.length; i++) {
        S("rect", { x: ops[i][0], y: 170, width: 130, height: 44, fill: C.line, stroke: ops[i][2], "stroke-width": 1.5, rx: 8 }, g);
        TX(g, ops[i][0] + 10, 197, ops[i][1], { "font-size": i === 4 ? 11 : 13, "font-weight": 700, fill: C.ink });
        if (i < 5) arrow(g, ops[i][0] + 132, 192, ops[i + 1][0] - 4, 192, C.dim);
      }
      arrow(g, 875, 216, 875, 250, C.orange);
      arrow(g, 875, 250, 125, 250, C.orange);
      arrow(g, 125, 250, 125, 218, C.orange);
      TX(g, 300, 244, "loop until budget spent or task solved", { "font-size": 13, fill: C.orange });
      S("rect", { x: 60, y: 290, width: 400, height: 90, fill: C.line, rx: 8 }, g);
      TX(g, 78, 318, "UCT picks the child:", { "font-size": 13, "font-weight": 700, fill: C.ink });
      TX(g, 78, 342, "V(s) + w sqrt( ln N(parent) / N(s) )", { "font-size": 14, fill: C.teal });
      TX(g, 78, 366, "value now, visit count later", { "font-size": 12, fill: C.sub });
      S("rect", { x: 500, y: 290, width: 400, height: 90, fill: C.line, rx: 8 }, g);
      TX(g, 518, 318, "reflection on failure:", { "font-size": 13, "font-weight": 700, fill: C.ink });
      TX(g, 518, 342, "what went wrong, in words", { "font-size": 13, fill: C.purple });
      TX(g, 518, 366, "stored in memory, reused next trial", { "font-size": 12, fill: C.sub });
      chip(g, 40, 430, 880, 44, "SELECT, EXPAND, EVALUATE, SIMULATE, BACKPROPAGATE, REFLECT - REPEAT.", C.orange);
    });
  step("The value of a state blends the LM score with self-consistency; UCT adds an exploration bonus.", "Paper Equation 2 for V(s); Equation 1 for selection.", function (g) {
      head(g, "Value Blends the LM and Self-Consistency");
      S("rect", { x: 60, y: 160, width: 420, height: 60, fill: C.line, rx: 8 }, g);
      TX(g, 80, 197, "V(s) = lambda LM(s) + (1-lambda) SC(s)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("rect", { x: 60, y: 240, width: 420, height: 60, fill: C.line, rx: 8 }, g);
      TX(g, 80, 277, "UCT(s) = V(s) + w sqrt(ln N(p) / N(s))", { "font-size": 16, "font-weight": 700, fill: C.teal });
      S("rect", { x: 540, y: 160, width: 160, height: 30, fill: C.blue }, g);
      TX(g, 548, 180, "LM(s): judged value", { "font-size": 12, "font-weight": 700, fill: C.ink });
      S("rect", { x: 710, y: 160, width: 190, height: 30, fill: C.purple }, g);
      TX(g, 718, 180, "SC(s): vote agreement", { "font-size": 12, "font-weight": 700, fill: C.ink });
      TX(g, 540, 222, "lambda = 0.8 mixes both", { "font-size": 13, fill: C.sub });
      arrow(g, 715, 192, 715, 238, C.dim);
      S("rect", { x: 540, y: 240, width: 360, height: 60, fill: C.line, rx: 8 }, g);
      TX(g, 558, 266, "w = 1.0 balances value and", { "font-size": 13, fill: C.sub });
      TX(g, 558, 288, "visits: rarely seen children win", { "font-size": 13, fill: C.sub });
      TX(g, 60, 340, "no hand-coded heuristic: the LM itself scores the leaves", { "font-size": 13, fill: C.sub });
      TX(g, 60, 370, "ablation: dropping the LM heuristic falls 0.63 -> 0.37 EM", { "font-size": 14, "font-weight": 700, fill: C.orange });
      chip(g, 40, 430, 880, 44, "V(s) = λ·LM(s) + (1-λ)·SC(s); UCT ADDS AN EXPLORATION BONUS.", C.orange);
    });
  step("Reflection writes the failure into memory, so the next trial starts smarter; accuracy climbs across tasks.", "Tables 1, 3 and 9: HumanEval, WebShop, HotPotQA.", function (g) {
      head(g, "Failure Becomes Context, Scores Climb");
      S("rect", { x: 60, y: 155, width: 200, height: 40, fill: C.line, stroke: C.red, "stroke-width": 1.5, rx: 6 }, g);
      TX(g, 72, 180, "failed trajectory", { "font-size": 13, "font-weight": 700, fill: C.ink });
      arrow(g, 262, 175, 292, 175, C.dim);
      S("rect", { x: 294, y: 155, width: 200, height: 40, fill: C.line, stroke: C.purple, "stroke-width": 1.5, rx: 6 }, g);
      TX(g, 306, 180, "reflection (words)", { "font-size": 13, "font-weight": 700, fill: C.ink });
      arrow(g, 496, 175, 526, 175, C.dim);
      S("rect", { x: 528, y: 155, width: 200, height: 40, fill: C.line, stroke: C.teal, "stroke-width": 1.5, rx: 6 }, g);
      TX(g, 540, 180, "memory + next trial", { "font-size": 13, "font-weight": 700, fill: C.ink });
      TX(g, 745, 180, "semantic gradient", { "font-size": 13, fill: C.purple });
      var bars = [[100, "HumanEval 3.5", 56.9, 83.8], [260, "HumanEval 4", 80.1, 92.7], [420, "WebShop score", 53.8, 75.9], [580, "HotPotQA EM x100", 32.0, 71.0]];
      for (var i = 0; i < bars.length; i++) {
        var bx = bars[i][0], before = bars[i][2], after = bars[i][3];
        var hb = before * 1.8, ha = after * 1.8;
        S("rect", { x: bx, y: 380 - hb, width: 40, height: hb, fill: C.dim }, g);
        S("rect", { x: bx + 48, y: 380 - ha, width: 40, height: ha, fill: C.teal }, g);
        TX(g, bx - 2, 372 - hb, String(before), { "font-size": 11, fill: C.sub });
        TX(g, bx + 46, 372 - ha, String(after), { "font-size": 11, fill: C.teal });
        TX(g, bx - 6, 400, bars[i][1], { "font-size": 11, fill: C.sub });
      }
      chip(g, 740, 230, 180, 36, "gray = baseline", C.dim);
      chip(g, 740, 276, 180, 36, "teal = LATS", C.teal);
      chip(g, 40, 430, 880, 44, "REFLECTION IS A SEMANTIC GRADIENT: FAILURES BECOME LESSONS FOR THE NEXT TRIAL.", C.orange);
    });
function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Language Agent Tree Search Unifies Reasoning, Acting, and Planning", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "LATS wraps an LM agent in Monte Carlo Tree Search: plan, act, reflect, revert.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();

