/* GAMEWORLD: STANDARDIZED, VERIFIABLE GAME AGENT EVALUATION - animation.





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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  C.green = "#39d98a";
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function note(g, l1, l2) {
    box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, l1, { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, l2, { "font-size": 12.5, fill: C.sub });
  }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }

  /* ---------- scene 1: why game-agent evaluation disagrees ---------- */
  step("Game-agent benchmarks disagree: every suite picks its own action interface, lets inference latency leak into scores, and grades with OCR or VLM judges.",
    "GameWorld's answer: one runtime, a pausing sandbox, scores from game state - 34 games, 5 genres.", function (g) {
    var modes = [
      ["1. heterogeneous interfaces", C.red,
       "left_click(x,y) in one API, computer(action='click') in", "another; some models only emit game verbs - scores are not comparable."],
      ["2. latency leaks into play", C.orange,
       "in a real-time game, a slow model faces a harder state by", "the time it acts: thinking time is conflated with ability."],
      ["3. noisy, unverifiable scoring", C.orange,
       "OCR, pixel heuristics and VLM-as-judge pipelines add", "noise - results are hard to verify, reproduce, and diagnose."],
    ];
    var y = 118;
    for (var i = 0; i < modes.length; i++) {
      var m = modes[i];
      box(g, 40, y, 540, 92, m[1]);
      txt(g, 58, y + 22, m[0], { "font-size": 13, fill: m[1], "font-weight": 700 });
      txt(g, 58, y + 44, m[2], { "font-size": 11.5, fill: C.sub });
      txt(g, 58, y + 60, m[3], { "font-size": 11.5, fill: C.sub });
      y += 104;
    }
    box(g, 610, 118, 310, 296, C.green);
    txt(g, 630, 146, "GameWorld", { "font-size": 15, fill: C.green, "font-weight": 700 });
    var stats = [["34", "browser games"], ["5", "genres: Arcade, Platformer,"], ["", "Puzzle, Runner, Simulation"],
      ["170", "task instructions"], ["18", "model-interface pairs"], ["233", "verifiable state fields"]];
    var sy = 172;
    for (var j = 0; j < stats.length; j++) {
      txt(g, 630, sy, stats[j][0], { "font-size": 16, fill: C.text, "font-weight": 700 });
      txt(g, 668, sy - 1, stats[j][1], { "font-size": 11, fill: C.sub });
      sy += (j === 1) ? 34 : 22;
    }
    txt(g, 630, sy + 8, "deterministic seeds,", { "font-size": 11, fill: C.dim });
    txt(g, 630, sy + 24, "parallel instances, fixed", { "font-size": 11, fill: C.dim });
    txt(g, 630, sy + 40, "prompt template", { "font-size": 11, fill: C.dim });
    note(g, "Three fixes, one loop: standardized interfaces, a sandbox that pauses the game during inference, and outcome scores read from game state.",
      "Next: the four modules that close the observation-action-verification loop.");
    return { update: function () {} };
  });

  /* ---------- scene 2: four-module loop ---------- */
  step("GameWorld closes one loop: the agent observes and acts, the sandbox executes, and an evaluator reads game state - then the cycle repeats until the goal or budget.",
    "Four modules: game agents, browser sandbox, games and tasks, outcome-based state-verifiable evaluation.", function (g) {
    var mods = [
      [40, 118, 250, 92, C.green, "(i) MLLMs as game agents",
       "CUA: raw key/mouse control", "Generalist: semantic verbs", "shared agent harness"],
      [610, 118, 310, 92, C.blue, "(ii) Browser-based sandbox",
       "isolated instance per game", "pauses game during inference", "readiness gate, seeds, speed"],
      [40, 288, 250, 92, C.purple, "(iii) Games and tasks library",
       "34 roles and rules", "170 instructions and goals", "target field + target score"],
      [610, 288, 310, 92, C.orange, "(iv) State-verifiable evaluator",
       "serialized gameAPI state", "score, lives, coins, coords", "SR + progress, no judges"],
    ];
    for (var i = 0; i < mods.length; i++) {
      var m = mods[i];
      box(g, m[0], m[1], m[2], m[3], m[4]);
      txt(g, m[0] + 16, m[1] + 24, m[5], { "font-size": 13.5, fill: m[4], "font-weight": 700 });
      txt(g, m[0] + 16, m[1] + 46, m[6], { "font-size": 11, fill: C.sub });
      txt(g, m[0] + 16, m[1] + 62, m[7], { "font-size": 11, fill: C.sub });
      txt(g, m[0] + 16, m[1] + 78, m[8], { "font-size": 11, fill: C.dim });
    }
    arrow(g, 296, 150, 604, 150, C.line);
    txt(g, 380, 140, "screenshot out / action in", { "font-size": 10.5, fill: C.dim });
    arrow(g, 765, 216, 765, 282, C.line);
    txt(g, 782, 254, "continuous eval", { "font-size": 10.5, fill: C.dim });
    arrow(g, 604, 334, 296, 334, C.line);
    txt(g, 366, 324, "task config", { "font-size": 10.5, fill: C.dim });
    arrow(g, 165, 282, 165, 216, C.line);
    box(g, 340, 396, 280, 40, C.green);
    txt(g, 366, 421, "TASK OUTCOME: SR / PG", { "font-size": 12.5, fill: C.green, "font-weight": 700 });
    note(g, "Every module is deterministic by contract: fixed template, one action per step, state-based scores - every number is re-derivable.",
      "Next: how two very different action styles execute through one runtime.");
    return { update: function () {} };
  });

  /* ---------- scene 3: two interfaces, one event space ---------- */
  step("Two agent interfaces are normalized into one executable space: CUAs emit raw controls; generalists emit game verbs that a deterministic parser maps to fixed key presses.",
    "Action atomicity enforced: exactly one executable action per model step - multi-command macros are rejected.", function (g) {
    box(g, 40, 118, 270, 128, C.blue);
    txt(g, 58, 142, "Computer-Use Agent", { "font-size": 13, fill: C.blue, "font-weight": 700 });
    txt(g, 58, 164, "mouse_move(x, y)", { "font-size": 11, fill: C.sub });
    txt(g, 58, 180, "left_click(x, y)", { "font-size": 11, fill: C.sub });
    txt(g, 58, 196, "press_key('ArrowRight')", { "font-size": 11, fill: C.sub });
    txt(g, 58, 212, "wait(duration)", { "font-size": 11, fill: C.sub });
    txt(g, 58, 232, "pixel + timing responsibility", { "font-size": 10.5, fill: C.dim });
    box(g, 40, 262, 270, 128, C.purple);
    txt(g, 58, 286, "Generalist Agent", { "font-size": 13, fill: C.purple, "font-weight": 700 });
    txt(g, 58, 308, "move_forward()", { "font-size": 11, fill: C.sub });
    txt(g, 58, 324, "action_jump()", { "font-size": 11, fill: C.sub });
    txt(g, 58, 340, "weapon_fire()", { "font-size": 11, fill: C.sub });
    txt(g, 58, 356, "no_op()", { "font-size": 11, fill: C.sub });
    txt(g, 58, 376, "semantic planning, no pixels", { "font-size": 10.5, fill: C.dim });
    arrow(g, 316, 182, 396, 246, C.line);
    box(g, 402, 236, 200, 72, C.orange);
    txt(g, 418, 260, "Semantic Action Parsing", { "font-size": 12, fill: C.orange, "font-weight": 700 });
    txt(g, 418, 280, "verb -> fixed low-level", { "font-size": 10.5, fill: C.sub });
    txt(g, 418, 294, "command, zero stochasticity", { "font-size": 10.5, fill: C.sub });
    arrow(g, 608, 272, 668, 272, C.line);
    box(g, 674, 170, 246, 204, C.green);
    txt(g, 692, 194, "Unified atomic events", { "font-size": 13, fill: C.green, "font-weight": 700 });
    var ev = ["mouse_move(x, y)", "mouse_down(button)", "mouse_up(button)", "key_down(key)", "key_up(key)", "scroll(amount)", "wait(duration)"];
    var ey = 214;
    for (var i = 0; i < ev.length; i++) {
      txt(g, 692, ey, ev[i], { "font-size": 11, fill: C.sub });
      ey += 20;
    }
    txt(g, 692, ey + 4, "one action per step", { "font-size": 10.5, fill: C.dim });
    note(g, "Same backbone, two action spaces: Claude, Qwen3-VL-Plus and Seed-1.8 run under BOTH interfaces, so the only variable is the control style.",
      "Legality checks reject out-of-space calls - an invalid-action rate (IAR) is logged as a reliability signal.");
    return { update: function () {} };
  });

  /* ---------- scene 4: paused sandbox + state scoring ---------- */
  step("The sandbox freezes the game while the model thinks: observe, pause for inference, execute 200-500 ms, pause again - so every agent faces identical dynamics.",
    "Scoring reads serialized gameAPI state, not screenshots: progress = clip((q_max-b)/(tau-b), 0, 1).", function (g) {
    txt(g, 40, 138, "one task loop (budget: 100 actions):", { "font-size": 12.5, fill: C.dim });
    var segs = [
      [40, 156, 150, C.blue, "observe", "screenshot"],
      [200, 156, 190, C.purple, "model inference", "game PAUSED"],
      [400, 156, 130, C.green, "execute", "200-500 ms"],
      [540, 156, 150, C.orange, "score state", "gameAPI read"],
    ];
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      box(g, s[0], s[1], s[2], 52, s[3]);
      txt(g, s[0] + 12, s[1] + 22, s[4], { "font-size": 12, fill: s[3], "font-weight": 700 });
      txt(g, s[0] + 12, s[1] + 40, s[5], { "font-size": 10.5, fill: C.sub });
      if (i < 3) arrow(g, s[0] + s[2] + 4, s[1] + 26, s[0] + s[2] + 26, s[1] + 26, C.line);
    }
    arrow(g, 716, 182, 760, 182, C.line);
    txt(g, 726, 168, "repeat", { "font-size": 10.5, fill: C.dim });
    box(g, 40, 246, 400, 156, C.line);
    txt(g, 58, 270, "gameAPI state (serialized, verifiable):", { "font-size": 12, fill: C.text, "font-weight": 700 });
    txt(g, 58, 294, '{ "score": 0, "level": "1-1",', { "font-size": 11, fill: C.sub });
    txt(g, 58, 310, '  "player": { "x": 98, "alive": true },', { "font-size": 11, fill: C.sub });
    txt(g, 58, 326, '  "metrics": { "lives": 3, "coins_collected": 1 } }', { "font-size": 11, fill: C.sub });
    txt(g, 58, 352, "target: metrics.coins_collected >= 3", { "font-size": 11.5, fill: C.green });
    txt(g, 58, 372, "progress = clip((1 - 0) / (3 - 0)) = 0.33", { "font-size": 11.5, fill: C.green });
    txt(g, 58, 392, "death resets lives, best progress survives", { "font-size": 10.5, fill: C.dim });
    box(g, 470, 246, 450, 156, C.orange);
    txt(g, 488, 270, "GameWorld-RT: the unpaused variant", { "font-size": 12, fill: C.orange, "font-weight": 700 });
    txt(g, 488, 294, "dynamics keep evolving while the model reasons,", { "font-size": 11.5, fill: C.sub });
    txt(g, 488, 310, "so latency becomes part of the task itself.", { "font-size": 11.5, fill: C.sub });
    txt(g, 488, 336, "235B backbone: 6.2-6.4 s/step -> PG 33.2-34.0", { "font-size": 11.5, fill: C.sub });
    txt(g, 488, 352, "30B backbone: 2.4-3.4 s/step -> PG 32.9-33.0", { "font-size": 11.5, fill: C.sub });
    txt(g, 488, 378, "being faster alone does not solve real-time play;", { "font-size": 10.5, fill: C.dim });
    txt(g, 488, 392, "SR stays ~15-17% either way.", { "font-size": 10.5, fill: C.dim });
    note(g, "The paused score isolates decision quality; GameWorld-RT re-couples latency - the two protocols answer different questions.",
      "Next: what 18 state-of-the-art agents actually score on the paused benchmark.");
    return { update: function () {} };
  });

  /* ---------- scene 5: leaderboard vs humans ---------- */
  step("Overall results: agents make real partial progress but rarely finish - best overall PG is 41.9 with SR only 21.2%, while humans under the same budget reach 64.1-82.6.",
    "Table 6 overall (budget 100 actions/task): PG bars; humans for reference; rank set by overall PG.", function (g) {
    var rows = [
      ["Gemini-3-Flash (gen)", 41.9, C.green], ["GPT-5.2 (gen)", 40.6, C.blue],
      ["Seed-1.8 (CUA)", 39.8, C.blue], ["Claude-Sonnet-4.6 (CUA)", 38.3, C.blue],
      ["Kimi-K2.5 (gen)", 37.4, C.green], ["Gemini-2.5-CUA", 36.1, C.blue],
      ["Grok-4.1-FR (gen)", 36.0, C.green], ["UI-TARS-1.5-7B (CUA)", 31.1, C.blue],
    ];
    var y = 128, sc = function (v) { return v / 100 * 400; };
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      txt(g, 230, y + 12, r[0], { "font-size": 11, fill: C.sub, "text-anchor": "end" });
      bar(g, 238, y + 26, sc(r[1]), 16, r[2]);
      txt(g, 238 + sc(r[1]) + 8, y + 22, String(r[1]), { "font-size": 11, fill: C.text });
      y += 30;
    }
    txt(g, 230, y + 14, "Human novice", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
    bar(g, 238, y + 28, sc(64.1), 16, C.orange);
    txt(g, 238 + sc(64.1) + 8, y + 24, "64.1", { "font-size": 11, fill: C.text });
    txt(g, 230, y + 56, "Human expert", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
    bar(g, 238, y + 70, sc(82.6), 16, C.orange);
    txt(g, 238 + sc(82.6) + 8, y + 66, "82.6", { "font-size": 11, fill: C.text });
    box(g, 660, 118, 260, 176, C.line);
    txt(g, 678, 142, "read SR next to PG", { "font-size": 12.5, fill: C.text, "font-weight": 700 });
    txt(g, 678, 164, "agent SR: 12.4-21.2%", { "font-size": 11, fill: C.sub });
    txt(g, 678, 180, "agent PG: 30.6-41.9%", { "font-size": 11, fill: C.sub });
    txt(g, 678, 202, "agents advance ~40% of the way", { "font-size": 11, fill: C.sub });
    txt(g, 678, 218, "to goals, then stall short", { "font-size": 11, fill: C.sub });
    txt(g, 678, 234, "of the target.", { "font-size": 11, fill: C.sub });
    txt(g, 678, 258, "green = generalist agent", { "font-size": 10.5, fill: C.dim });
    txt(g, 678, 274, "blue = computer-use agent", { "font-size": 10.5, fill: C.dim });
    txt(g, 678, 290, "10 reruns move PG ~1 pt (Table 7)", { "font-size": 10.5, fill: C.dim });
    note(g, "10 full-benchmark reruns of four Qwen3-VL pairs give PG 30.1-30.9 with std 0.5-1.1: aggregate conclusions reproduce; tiny gaps do not count.",
      "Runner games are relatively tractable; Simulation tasks stay broadly red for every agent (Fig. 3 heatmap).");
    return { update: function () {} };
  });

  /* ---------- scene 6: curriculum + diagnostics ---------- */
  step("Diagnosis: grouped into five capability levels, both interfaces peak at reactive control and symbolic reasoning, and collapse at basic timing and long-horizon coordination.",
    "Curriculum radars (Fig. 5) + reliability checks: invalid-action rate and memory-round ablation.", function (g) {
    txt(g, 60, 138, "average progress by curriculum level:", { "font-size": 12, fill: C.dim });
    var lv = [
      ["L1 timing grounding", 0.24], ["L2 reactive control", 0.55],
      ["L3 spatial navigation", 0.36], ["L4 reasoning", 0.60],
      ["L5 long-horizon", 0.22],
    ];
    var x = 70, base = 300;
    for (var i = 0; i < lv.length; i++) {
      var h = lv[i][1] * 230;
      var col = (lv[i][1] > 0.45) ? C.green : C.red;
      bar(g, x, base, 90, h, col);
      txt(g, x, base - h - 8, String(Math.round(lv[i][1] * 100)) + "%", { "font-size": 11, fill: C.text });
      txt(g, x, base + 18, lv[i][0].split(" ")[0], { "font-size": 10.5, fill: C.sub });
      txt(g, x, base + 32, lv[i][0].split(" ").slice(1).join(" "), { "font-size": 10.5, fill: C.sub });
      x += 106;
    }
    txt(g, 60, 356, "peak: L2 + L4 (inherited MLLM strengths)", { "font-size": 11, fill: C.green });
    txt(g, 60, 374, "collapse: L1 + L5 (timing, sustained subgoals)", { "font-size": 11, fill: C.red });
    box(g, 620, 118, 300, 110, C.line);
    txt(g, 638, 142, "Invalid Action Rate", { "font-size": 12.5, fill: C.text, "font-weight": 700 });
    txt(g, 638, 164, "mean 0.8% across 18 agents;", { "font-size": 11, fill: C.sub });
    txt(g, 638, 180, "GLM-4.6V outlier 8.3%, mostly", { "font-size": 11, fill: C.sub });
    txt(g, 638, 196, "No-Tool-Call (truncated tool calls).", { "font-size": 11, fill: C.sub });
    txt(g, 638, 216, "IAR = instruction-following proxy.", { "font-size": 10.5, fill: C.dim });
    box(g, 620, 244, 300, 110, C.line);
    txt(g, 638, 268, "Memory: a selective benefit", { "font-size": 12.5, fill: C.text, "font-weight": 700 });
    txt(g, 638, 290, "0 -> 2 rounds: CUA 7.2 -> 12.8 s/step,", { "font-size": 11, fill: C.sub });
    txt(g, 638, 306, "PG 30.3 -> 28.7 (declines);", { "font-size": 11, fill: C.sub });
    txt(g, 638, 322, "generalist PG 30.0 -> 30.6 (rises).", { "font-size": 11, fill: C.sub });
    txt(g, 638, 342, "low-level traces add noise, verbs help.", { "font-size": 10.5, fill: C.dim });
    note(g, "Takeaway: agents inherit foundation-model strengths - strategy and reflexes work; timing and long-horizon coordination do not.",
      "Remember: paused sandbox + state-verifiable scores = the first reproducible, diagnosable game-agent leaderboard.");
    return { update: function () {} };
  });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "GAMEWORLD: STANDARDIZED, VERIFIABLE GAME AGENT EVALUATION", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ECCV 2026: 34 browser games, 170 tasks, scored from game state - every agent far below human play", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();