/* OpenHands: An Open Platform for AI Software Developers as Generalist Agents
 * (ICLR 2025) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/openhands-iclr2025.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }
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
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }

  /* ---------- scene 1: the platform loop ---------- */
  step("Users, agents, and environments talk through one event stream; the sandbox executes every action and returns observations.", "", function (g) {
    box(g, 60, 150, 170, 60, "User task", C.ink, 15);
    box(g, 300, 150, 190, 60, "Event stream = state", C.teal, 15);
    box(g, 560, 150, 190, 60, "Agent step()", C.blue, 15);
    box(g, 800, 150, 120, 60, "Action", C.orange, 15);
    arrow(g, 230, 180, 300, 180, C.dim);
    arrow(g, 490, 180, 560, 180, C.dim);
    arrow(g, 750, 180, 800, 180, C.dim);
    box(g, 800, 300, 120, 60, "Runtime", C.red, 15);
    arrow(g, 860, 210, 860, 300, C.dim);
    box(g, 300, 300, 190, 60, "Observations", C.purple, 15);
    arrow(g, 800, 330, 490, 330, C.dim);
    arrow(g, 395, 300, 395, 210, C.dim);
    TX(g, 645, 318, "bash / IPython / browser inside Docker", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    TX(g, 60, 430, "One loop, everything else is plumbing: sandbox, skills, delegation, benchmarks.", { "font-size": 15, fill: C.sub });
  });

  /* ---------- scene 2: one agent = one step() function ---------- */
  step("A minimal agent is one step function: read the state, call the LLM, parse the reply into a code-based action.", "", function (g) {
    panel(g, 40, 120, 470, 320, "MinimalAgent.step(state)");
    var lines = [
      "messages = [system] + history(state)",
      "response = llm.do_completion(messages)",
      "action = parse_response(response)",
      "if finish:  return AgentFinishAction()",
      "if bash:    return CmdRunAction(cmd)",
      "if python:  return IPythonRunCellAction(code)",
      "if browser: return BrowserInteractiveAction()",
      "else:       return MessageAction(text)"
    ];
    var i;
    for (i = 0; i < lines.length; i++) {
      TX(g, 66, 178 + i * 32, lines[i], { "font-size": 15, fill: i < 3 ? C.ink : C.sub, "font-family": "monospace" });
    }
    panel(g, 550, 120, 370, 320, "Why code-based actions?");
    var bl = [
      "· Languages compose: agents write",
      "  missing tools themselves",
      "· Any capability = a function,",
      "  not a new API contract",
      "· JSON tool-callers still fit on top"
    ];
    for (i = 0; i < bl.length; i++) TX(g, 574, 178 + i * 30, bl[i], { "font-size": 15, fill: C.sub });
    TX(g, 40, 478, "Same step() interface for every community agent in AgentHub.", { "font-size": 15, fill: C.dim });
  });

  /* ---------- scene 3: the sandbox ---------- */
  step("Each session spins up a Docker sandbox whose API server exposes bash, a Jupyter kernel, and a Playwright Chromium browser.", "", function (g) {
    S("rect", { x: 120, y: 130, width: 720, height: 300, rx: 14, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 140, 162, "Docker sandbox (one per session)", { "font-size": 17, "font-weight": 700, fill: C.orange });
    box(g, 160, 190, 200, 70, "bash shell", C.teal, 15);
    box(g, 380, 190, 200, 70, "Jupyter IPython", C.blue, 15);
    box(g, 600, 190, 200, 70, "Chromium + Playwright", C.purple, 15);
    TX(g, 700, 285, "BrowserGym DSL:", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    TX(g, 700, 305, "navigate / click / type", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 60, 225, 120, 225, C.ink);
    TX(g, 40, 200, "REST action API", { "font-size": 14, fill: C.ink });
    arrow(g, 840, 225, 900, 225, C.purple);
    TX(g, 955, 205, "observations", { "font-size": 14, fill: C.purple, "text-anchor": "end" });
    arrow(g, 480, 430, 480, 460, C.dim);
    TX(g, 480, 480, "workspace directory mounted in; arbitrary docker images supported", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  });

  /* ---------- scene 4: delegation ---------- */
  step("AgentDelegateAction lets the generalist CodeActAgent hand a browsing subtask to the specialized BrowsingAgent.", "", function (g) {
    box(g, 80, 180, 240, 80, "CodeActAgent (generalist)", C.teal, 16);
    box(g, 640, 180, 240, 80, "BrowsingAgent (specialist)", C.blue, 16);
    arrow(g, 320, 200, 640, 200, C.orange);
    TX(g, 480, 185, "AgentDelegateAction", { "text-anchor": "middle", "font-size": 15, fill: C.orange });
    arrow(g, 640, 240, 320, 240, C.dim);
    TX(g, 480, 268, "subtask result flows back", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    panel(g, 80, 300, 800, 130, "Why it matters (WebArena, 812 tasks)");
    TX(g, 104, 356, "BrowsingAgent zero-shot: 15.5% with claude-3-5-sonnet at $0.10/task,", { "font-size": 15, fill: C.sub });
    TX(g, 104, 382, "ahead of the WebArena agent's own gpt-4-turbo (14.4%) and near trained models.", { "font-size": 15, fill: C.sub });
    TX(g, 104, 408, "Micro-agents reuse a generalist's code with a specialized prompt.", { "font-size": 15, fill: C.dim });
  });

  /* ---------- scene 5: fifteen benchmarks ---------- */
  step("The evaluation framework wires 15 benchmarks into the same loop, with default prompts and no per-benchmark tuning.", "", function (g) {
    panel(g, 40, 130, 280, 300, "Software (7)");
    var sw = ["SWE-Bench Lite", "HumanEvalFix", "BIRD", "BioCoder", "ML-Bench", "Gorilla APIBench", "ToolQA"], i;
    for (i = 0; i < sw.length; i++) TX(g, 64, 186 + i * 32, "· " + sw[i], { "font-size": 15, fill: C.sub });
    panel(g, 340, 130, 280, 300, "Web (2)");
    TX(g, 364, 186, "· WebArena", { "font-size": 15, fill: C.sub });
    TX(g, 364, 218, "· MiniWoB++", { "font-size": 15, fill: C.sub });
    TX(g, 364, 262, "812 curated web tasks vs", { "font-size": 14, fill: C.dim });
    TX(g, 364, 284, "125 synthetic mini-sites", { "font-size": 14, fill: C.dim });
    panel(g, 640, 130, 280, 300, "Misc. assistance (6)");
    var mi = ["GAIA", "GPQA", "AgentBench", "MINT", "Entity Deduction", "ProofWriter"];
    for (i = 0; i < mi.length; i++) TX(g, 664, 186 + i * 32, "· " + mi[i], { "font-size": 15, fill: C.sub });
    TX(g, 40, 470, "Success rate % and avg. cost per task reported for every run.", { "font-size": 15, fill: C.dim });
  });

  /* ---------- scene 6: headline ---------- */
  step("Headline: one generalist agent with default prompts is competitive with specialists across software, web, and assistance.", "", function (g) {
    panel(g, 40, 110, 880, 240, "What OpenHands changed");
    var bullets = [
      "· Agent = one step() function over a shared event stream",
      "· Docker sandbox makes arbitrary code execution safe",
      "· Code-based actions + AgentSkills + delegation",
      "· 15 benchmarks, one runtime: generality is measured"
    ];
    var i;
    for (i = 0; i < 4; i++) TX(g, 70, 182 + i * 36, bullets[i], { "font-size": 16, fill: C.sub });
    var cnt = makeCounters(g, [
      { x: 150, c: C.teal, label: "SWE-Bench Lite %" },
      { x: 390, c: C.teal, label: "GPQA %" },
      { x: 630, c: C.teal, label: "HumanEvalFix %" },
      { x: 855, c: C.orange, label: "benchmarks" }
    ]);
    cnt.set(["26.0", "52.0", "79.3", "15"]);
    return function (t) { cnt.hide(ease((t - 0.3) / 0.4)); };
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
      headTx.textContent = ["The platform in one picture", "One agent = one step()", "Sandbox: bash, IPython, browser", "Delegation: generalist + specialist", "Fifteen benchmarks, one runtime", "Generality wins the middle"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  OpenHands (Wang, Li, Song, Xu, Tang, Zhuge, et al., ICLR 2025)";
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