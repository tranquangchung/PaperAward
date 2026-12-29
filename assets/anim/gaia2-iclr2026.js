/* gaia2-iclr2026.js — animation for "Gaia2: Benchmarking LLM Agents on Dynamic and
   Asynchronous Environments" — Froger et al. — ICLR 2026 (arXiv 2602.11964).
   6 scenes: synchronous gap -> ARE async core -> 7 capabilities -> write-action
   verifier -> Time/inverse scaling -> headline table. Engine from perceptual-losses. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }

  /* ================= Scene 1 — synchronous vs asynchronous ================= */
  step("Step 1: Almost every agent benchmark is synchronous — the environment only changes when the agent acts, and scoring looks at the final answer. Real assistants live in a world that does not wait: emails arrive, calendars fill, deadlines pass while the model is still thinking. Gaia2 makes the world move: simulated time advances during every LLM generation, events fire mid-reasoning, and every state-changing action — not just the final message — is checked against oracle annotations.",
    "The gap: frozen, synchronous testbeds never test deadlines, noise, or mid-task change",
    function (g) {
      /* left card: synchronous */
      S("rect", { x: 46, y: 130, width: 396, height: 250, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 62, 158, "OLD BENCHMARKS: SYNCHRONOUS ✗", { "font-size": 13, "font-weight": 800, fill: C.red });
      TX(g, 62, 188, "world changes only when the agent acts", { "font-size": 13.5, fill: C.ink });
      TX(g, 62, 214, "scoring = final answer only", { "font-size": 13.5, fill: C.ink });
      /* timeline: agent acts, nothing happens */
      S("line", { x1: 62, y1: 260, x2: 420, y2: 260, stroke: C.line, "stroke-width": 2 }, g);
      S("circle", { cx: 110, cy: 260, r: 5, fill: C.grey }, g);
      S("circle", { cx: 200, cy: 260, r: 5, fill: C.grey }, g);
      S("circle", { cx: 290, cy: 260, r: 5, fill: C.grey }, g);
      TX(g, 96, 282, "act", { "font-size": 11, fill: C.sub });
      TX(g, 186, 282, "act", { "font-size": 11, fill: C.sub });
      TX(g, 276, 282, "act", { "font-size": 11, fill: C.sub });
      TX(g, 340, 252, "world: waiting…", { "font-size": 12.5, fill: C.dim });
      TX(g, 62, 316, "no deadlines, no noise, no interruption", { "font-size": 12.5, fill: C.sub });
      TX(g, 62, 340, "intermediate steps invisible to the scorer", { "font-size": 12.5, fill: C.sub });
      TX(g, 62, 364, "→ nothing trains via verifiable rewards", { "font-size": 12.5, fill: C.red });
      /* right card: asynchronous */
      S("rect", { x: 466, y: 130, width: 448, height: 250, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 482, 158, "GAIA2: ASYNCHRONOUS ✓", { "font-size": 13, "font-weight": 800, fill: C.teal });
      TX(g, 482, 188, "simulated clock runs during thinking", { "font-size": 13.5, fill: C.ink });
      TX(g, 482, 214, "events fire mid-reasoning; writes are scored", { "font-size": 13.5, fill: C.ink });
      /* timeline: agent busy + events arrive */
      S("line", { x1: 482, y1: 260, x2: 892, y2: 260, stroke: C.line, "stroke-width": 2 }, g);
      S("rect", { x: 500, y: 252, width: 150, height: 16, rx: 4, fill: C.blue }, g);
      TX(g, 512, 264, "agent thinking…", { "font-size": 10.5, fill: C.bg, "font-weight": 700 });
      S("circle", { cx: 690, cy: 260, r: 5, fill: C.orange }, g);
      TX(g, 648, 286, "spam email", { "font-size": 11, fill: C.orange });
      S("circle", { cx: 760, cy: 260, r: 5, fill: C.red }, g);
      TX(g, 714, 306, "deadline near", { "font-size": 11, fill: C.red });
      S("circle", { cx: 850, cy: 260, r: 5, fill: C.purple }, g);
      TX(g, 806, 286, "friend replies", { "font-size": 11, fill: C.purple });
      TX(g, 482, 340, "temporal awareness + robustness become testable", { "font-size": 12.5, fill: C.sub });
      TX(g, 482, 364, "action-level checks → rewards for RL (RLVR)", { "font-size": 12.5, fill: C.teal });
      /* banner */
      S("rect", { x: 46, y: 400, width: 868, height: 42, rx: 8, fill: C.grey, opacity: 0.25 }, g);
      TX(g, 480, 426, "1,120 human-annotated scenarios · 12 smartphone-like apps · 101 tools · clock never waits", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      return { update: function () {} };
    });

  /* ================= Scene 2 — ARE abstractions ================= */
  step("Step 2: Gaia2 runs on ARE, Meta's open-source platform for agent environments. Five abstractions do the work: apps are stateful APIs exposing read-only or write tools; apps + a time manager + rules form an environment; everything that happens is an event scheduled at absolute or relative times and organized into dependency DAGs; a notification policy decides which events reach the agent's context; and a scenario pins an initial state, an event DAG, and verification. ARE already reimplements GAIA, τ-bench, τ²-bench, BFCL-v3, and VendingBench — new environments only need new app definitions.",
    "ARE: apps with typed tools + an event loop + a notification policy = replayable worlds",
    function (g) {
      /* environment box */
      S("rect", { x: 240, y: 118, width: 470, height: 290, rx: 12, fill: C.blue, opacity: 0.08 }, g);
      S("rect", { x: 240, y: 118, width: 470, height: 290, rx: 12, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 258, 144, "ENVIRONMENT  (apps + time manager + rules)", { "font-size": 13, "font-weight": 800, fill: C.blue });
      /* apps */
      S("rect", { x: 262, y: 160, width: 200, height: 96, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 276, 182, "12 APPS — stateful APIs", { "font-size": 11.5, "font-weight": 700, fill: C.ink });
      TX(g, 276, 204, "Messages · Chats · Emails", { "font-size": 11.5, fill: C.sub });
      TX(g, 276, 222, "Calendar · Contacts · Cabs …", { "font-size": 11.5, fill: C.sub });
      TX(g, 276, 244, "101 tools: READ (free) / WRITE", { "font-size": 11.5, "font-weight": 700, fill: C.orange });
      /* event loop */
      S("rect", { x: 486, y: 160, width: 200, height: 96, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 500, 182, "EVENT LOOP + CLOCK", { "font-size": 11.5, "font-weight": 700, fill: C.ink });
      TX(g, 500, 204, "absolute / relative timing", { "font-size": 11.5, fill: C.sub });
      TX(g, 500, 222, "events → dependency DAG", { "font-size": 11.5, fill: C.sub });
      TX(g, 500, 244, "every event fully logged", { "font-size": 11.5, fill: C.sub });
      /* event DAG mini */
      S("circle", { cx: 520, cy: 288, r: 7, fill: C.teal }, g);
      S("circle", { cx: 572, cy: 268, r: 7, fill: C.orange }, g);
      S("circle", { cx: 624, cy: 292, r: 7, fill: C.purple }, g);
      S("line", { x1: 527, y1: 284, x2: 565, y2: 271, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: 579, y1: 272, x2: 617, y2: 288, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 648, 296, "event DAG", { "font-size": 11, fill: C.sub });
      /* scenario strip */
      S("rect", { x: 262, y: 330, width: 424, height: 56, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.2 }, g);
      TX(g, 276, 352, "SCENARIO = initial state + event DAG + verification", { "font-size": 11.5, "font-weight": 700, fill: C.teal });
      TX(g, 276, 372, "oracle writes annotated by humans · runs offline or online", { "font-size": 11, fill: C.sub });
      /* agent + user */
      S("rect", { x: 46, y: 170, width: 150, height: 64, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 1.2 }, g);
      TX(g, 121, 196, "AGENT", { "font-size": 12, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(g, 121, 216, "ReAct scaffold", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 46, y: 260, width: 150, height: 50, rx: 8, fill: "none", stroke: C.grey, "stroke-width": 1.2 }, g);
      TX(g, 121, 290, "USER", { "font-size": 12, "font-weight": 800, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 196, y1: 202, x2: 238, y2: 202, stroke: C.blue, "stroke-width": 1.5 }, g);
      arrowHead(238, 202, "r", C.blue, g);
      S("line", { x1: 238, y1: 216, x2: 198, y2: 216, stroke: C.blue, "stroke-width": 1.5 }, g);
      arrowHead(198, 216, "l", C.blue, g);
      /* notif policy */
      S("rect", { x: 750, y: 170, width: 164, height: 96, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 1.2 }, g);
      TX(g, 762, 194, "NOTIF. POLICY", { "font-size": 11.5, "font-weight": 800, fill: C.orange });
      TX(g, 762, 216, "observability layer:", { "font-size": 10.5, fill: C.sub });
      TX(g, 762, 232, "which events reach", { "font-size": 10.5, fill: C.sub });
      TX(g, 762, 248, "the agent's context?", { "font-size": 10.5, fill: C.sub });
      S("line", { x1: 748, y1: 218, x2: 712, y2: 218, stroke: C.orange, "stroke-width": 1.5 }, g);
      arrowHead(712, 218, "l", C.orange, g);
      S("line", { x1: 121, y1: 168, x2: 121, y2: 130, stroke: C.orange, "stroke-width": 1.5 }, g);
      S("line", { x1: 121, y1: 130, x2: 832, y2: 130, stroke: C.orange, "stroke-width": 1.5 }, g);
      arrowHead(832, 168, "d", C.orange, g);
      S("line", { x1: 832, y1: 130, x2: 832, y2: 168, stroke: C.orange, "stroke-width": 0 }, g);
      TX(g, 480, 434, "platform check: ARE faithfully reimplements GAIA · τ-bench · τ²-bench · BFCL-v3 · VendingBench", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      return { update: function () {} };
    });
  /* ================= Scene 3 — 7 capability splits ================= */
  step("Step 3: Gaia2 decomposes agentic work into seven capability splits. Five are core capabilities, each with 160 hand-authored scenarios: Execution (chain long sequences of write actions in the right order), Search (chain long sequences of read actions), Ambiguity (ask for clarification on impossible or contradictory tasks), Adaptability (react dynamically to environmental change), and Time (finish in due time, keeping temporal awareness). Two augmentations extend the core: Noise (random tool errors and distractor events) and Agent2Agent (apps replaced by sub-agents the model must collaborate with). No single model tops every split.",
    "7 splits × 1,120 scenarios — each one stresses a different agent muscle",
    function (g) {
      var splits = [
        ["Execution ★", "chain write actions in order", C.teal],
        ["Search ★", "chain read actions in order", C.blue],
        ["Ambiguity ★", "ask for clarification?", C.purple],
        ["Adaptability ★", "adapt to injected events", C.orange],
        ["Time ★", "deadlines, temporal awareness", C.red],
        ["Noise ▲", "robust to distractors", C.grey],
        ["Agent2Agent ▲", "collaborate via sub-agents", C.teal]
      ];
      var x0 = 60, y0 = 126, w = 270, h = 76, gx = 18, gy = 14;
      for (var i = 0; i < splits.length; i++) {
        var col = i % 3, row = Math.floor(i / 3);
        var x = x0 + col * (w + gx), y = y0 + row * (h + gy);
        S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: splits[i][2], "stroke-width": 1.4 }, g);
        S("rect", { x: x, y: y, width: 5, height: h, rx: 2.5, fill: splits[i][2] }, g);
        TX(g, x + 18, y + 28, splits[i][0], { "font-size": 15, "font-weight": 800, fill: C.ink });
        TX(g, x + 18, y + 52, splits[i][1], { "font-size": 12, fill: C.sub });
      }
      /* last cell: example task */
      var lx = x0 + 2 * (w + gx), ly = y0 + 2 * (h + gy);
      S("rect", { x: lx, y: ly, width: w, height: h, rx: 9, fill: C.grey, opacity: 0.18 }, g);
      TX(g, lx + 16, ly + 26, "★ core capability   ▲ augmentation", { "font-size": 12, "font-weight": 700, fill: C.sub });
      TX(g, lx + 16, ly + 46, "800 core scenarios + 320 augmented", { "font-size": 11.5, fill: C.sub });
      TX(g, lx + 16, ly + 62, "= 1,120 total, human-authored", { "font-size": 11.5, fill: C.sub });
      S("rect", { x: 60, y: 420, width: 898, height: 42, rx: 8, fill: C.grey, opacity: 0.25 }, g);
      TX(g, 509, 446, "every scenario: initial state + event DAG + oracle verification · tasks human-authored, answers checkable", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      return { update: function () {} };
    });

  /* ================= Scene 4 — write-action verifier ================= */
  step("Step 4: scoring an asynchronous world is the hard part — how do you grade 101 tool calls when the world kept changing? Gaia2's verifier replays the agent's trace against the oracle event log and checks every write action on four dimensions: consistency (final state matches), causality (actions follow dependencies), timing (writes land inside their windows), and completeness (nothing required is missing). On 450 hand-labeled trajectories it reaches 0.98 agreement / 0.99 precision / 0.95 recall, far above the LLM-only in-context judge at 0.72 / 0.53 / 0.83 — making automated, per-action rewards feasible.",
    "Verifier agrees with humans on 95-99% of write-action checks",
    function (g) {
      /* flow: trace -> replay -> 4 dims */
      S("rect", { x: 46, y: 136, width: 190, height: 62, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 1.3 }, g);
      TX(g, 141, 162, "AGENT TRACE", { "font-size": 12, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(g, 141, 184, "all 101 tool calls", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 236, y1: 167, x2: 274, y2: 167, stroke: C.teal, "stroke-width": 1.5 }, g);
      arrowHead(274, 167, "r", C.teal, g);
      S("rect", { x: 276, y: 136, width: 210, height: 62, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.3 }, g);
      TX(g, 381, 162, "REPLAY vs ORACLE LOG", { "font-size": 12, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 381, 184, "event DAG + annotated writes", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 486, y1: 167, x2: 524, y2: 167, stroke: C.teal, "stroke-width": 1.5 }, g);
      arrowHead(524, 167, "r", C.teal, g);
      S("rect", { x: 526, y: 136, width: 190, height: 62, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 1.3 }, g);
      TX(g, 621, 162, "WRITE-ACTION SCORE", { "font-size": 12, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 621, 184, "per action, not final answer", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      /* 4 dims */
      var dims = [["Consistency", "final state = oracle"], ["Causality", "dependencies respected"], ["Timing", "writes inside windows"], ["Completeness", "nothing required missing"]];
      for (var i = 0; i < 4; i++) {
        var x = 46 + i * 230;
        S("rect", { x: x, y: 232, width: 214, height: 66, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.2 }, g);
        TX(g, x + 14, 258, dims[i][0], { "font-size": 13, "font-weight": 800, fill: C.ink });
        TX(g, x + 14, 282, dims[i][1], { "font-size": 11.5, fill: C.sub });
      }
      /* agreement table (Table 1) */
      var cols = ["", "Agreement", "Precision", "Recall"];
      var rows = [["In-context Verifier (LLM judge)", "0.72", "0.53", "0.83"],
                  ["ARE Verifier (ours)", "0.98", "0.99", "0.95"]];
      var tx = 150, ty = 330, rh = 34, cw = 205;
      S("rect", { x: tx - 16, y: ty - 30, width: 700, height: 116, rx: 8, fill: C.grey, opacity: 0.15 }, g);
      TX(g, tx, ty - 10, "Table 1 — on 450 hand-labeled trajectories:", { "font-size": 12, "font-weight": 700, fill: C.sub });
      for (var c = 0; c < cols.length; c++) {
        TX(g, tx + cw * c, ty + 16, cols[c], { "font-size": 12, "font-weight": 700, fill: C.dim });
      }
      for (var r = 0; r < rows.length; r++) {
        var yy = ty + 46 + r * rh;
        for (var k = 0; k < 4; k++) {
          var isNum = k > 0, ours = r === 1;
          TX(g, tx + cw * k, yy, rows[r][k], {
            "font-size": 12.5,
            fill: k === 0 ? (ours ? C.teal : C.sub) : (ours ? C.teal : C.red),
            "font-weight": (k === 0 && ours) || isNum ? 700 : 400
          });
        }
      }
      TX(g, 480, 470, "→ per-action checks become trustworthy rewards: RLVR-ready evaluation", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      return { update: function () {} };
    });

  /* ================= Scene 5 — Time & inverse scaling ================= */
  step("Step 5: the async clock breaks models in a very specific way. On the Time split, giving agents more reasoning budget makes them WORSE: GPT-5 scores 34.4 with instant answers but drops to 0.0 with extended reasoning — it over-plans a world that already moved on. Sonnet shows the same pattern (26.7 instant → 8.1 default): the inverse scaling means latency, not knowledge, is the culprit. Noise hurts everyone (Claude-4 Sonnet: 31.2 with no noise → 23.8 at the default medium level → 8.1 at high), while swapping app-agents from Llama 4 Maverick to Claude 4 Sonnet lifts pass@1 under BOTH main-agent settings (Table 3: 8.5 → 18.3 with a Llama main, 16.2 → 29.3 with a Claude main) — team composition, not raw single-agent capability, gates multi-agent work.",
    "Reasoning harder can score 0.0: plans go stale while the world advances",
    function (g) {
      /* left: instant vs default bars for 3 models */
      TX(g, 60, 140, "Time split: instant answer vs default reasoning (% pass@1)", { "font-size": 13, "font-weight": 700, fill: C.ink });
      var bars = [
        ["GPT-5 (high)", 34.4, 0.0],
        ["Claude-4 Sonnet", 26.7, 8.1],
        ["GPT-5 (low)", 21.9, 2.3]
      ];
      var bx = 70, by = 160, bw = 380, bh = 14;
      var maxv = 40;
      for (var i = 0; i < bars.length; i++) {
        var y = by + i * 78;
        TX(g, bx, y + 10, bars[i][0], { "font-size": 12.5, "font-weight": 700, fill: C.ink });
        var w1 = bars[i][1] / maxv * bw, w2 = bars[i][2] / maxv * bw;
        S("rect", { x: bx, y: y + 22, width: Math.max(w1, 2), height: bh, rx: 3, fill: C.teal }, g);
        TX(g, bx + w1 + 8, y + 34, String(bars[i][1]), { "font-size": 12, "font-weight": 700, fill: C.teal });
        S("rect", { x: bx, y: y + 42, width: Math.max(w2, 2), height: bh, rx: 3, fill: C.red }, g);
        TX(g, bx + w2 + 8, y + 54, String(bars[i][2]), { "font-size": 12, "font-weight": 700, fill: C.red });
      }
      /* legend */
      S("rect", { x: 70, y: 400, width: 12, height: 12, rx: 2, fill: C.teal }, g);
      TX(g, 88, 410, "instant (no extra thinking)", { "font-size": 12, fill: C.sub });
      S("rect", { x: 70, y: 422, width: 12, height: 12, rx: 2, fill: C.red }, g);
      TX(g, 88, 432, "default reasoning budget", { "font-size": 12, fill: C.sub });
      /* right: inverse scaling story + noise + A2A */
      S("rect", { x: 520, y: 130, width: 400, height: 150, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.4 }, g);
      TX(g, 538, 158, "INVERSE SCALING ✗", { "font-size": 13, "font-weight": 800, fill: C.red });
      TX(g, 538, 184, "more reasoning → staler plan →", { "font-size": 12.5, fill: C.ink });
      TX(g, 538, 204, "world moved on → 0.0 pass@1", { "font-size": 12.5, fill: C.ink });
      TX(g, 538, 232, "temporal awareness is the muscle", { "font-size": 12.5, fill: C.sub });
      TX(g, 538, 252, "that synchronous benchmarks", { "font-size": 12.5, fill: C.sub });
      TX(g, 538, 272, "never ask for", { "font-size": 12.5, fill: C.sub });
      /* noise card */
      S("rect", { x: 520, y: 300, width: 400, height: 70, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.4 }, g);
      TX(g, 538, 328, "Noise (Table 7): Claude-4 Sonnet", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
      TX(g, 538, 352, "31.2 none → 23.8 medium → 8.1 high", { "font-size": 12.5, fill: C.orange });
      /* A2A card */
      S("rect", { x: 520, y: 386, width: 400, height: 70, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 1.4 }, g);
      TX(g, 538, 414, "Agent2Agent (Table 3): better app-agents", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
      TX(g, 538, 438, "Llama→Claude app-agents: 8.5→18.3 · 16.2→29.3", { "font-size": 12.5, fill: C.purple });
      return { update: function () {} };
    });

  /* ================= Scene 6 — headline results ================= */
  step("Step 6: the headline — no frontier model dominates. GPT-5 (high reasoning) leads overall at 42.1% pass@1, but even it fails the Time split (0.0) and struggles with Noise; Claude-4 Sonnet Thinking reaches 37.8, Gemini 25.8, and the best open model (Kimi-K2) only 20.1 — while Llama-3.3-70B collapses to 4.4, near-random. Synchronous-only baselines look stronger on frozen tasks, which is exactly the point: Gaia2's asynchronous design separates temporal awareness from raw capability. With oracle-verified per-action rewards and 1,120 scenarios, it is built to train the next generation of agents, not just rank them.",
    "Best overall: 42.1% — and the winner still scores 0.0 on Time",
    function (g) {
      /* overall bars */
      var rows = [
        ["GPT-5 (high reasoning)", 42.1, C.teal],
        ["Claude-4 Sonnet (thinking)", 37.8, C.blue],
        ["Gemini-2.5 Pro", 25.8, C.purple],
        ["Kimi-K2 (best open)", 20.1, C.orange],
        ["Llama-3.3-70B", 4.4, C.red]
      ];
      TX(g, 60, 138, "Overall pass@1 across 1,120 scenarios (Table 2)", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
      var bx = 60, by = 158, bh = 16, gap = 44, maxv = 50;
      for (var i = 0; i < rows.length; i++) {
        var y = by + i * gap;
        TX(g, bx, y + 12, rows[i][0], { "font-size": 13, "font-weight": 700, fill: C.ink });
        var w = rows[i][1] / maxv * 460;
        S("rect", { x: bx, y: y + 20, width: Math.max(w, 2), height: bh, rx: 3, fill: rows[i][2] }, g);
        TX(g, bx + w + 10, y + 33, rows[i][1].toFixed(1) + "%", { "font-size": 13, "font-weight": 800, fill: rows[i][2] });
      }
      /* right column: takeaways */
      var notes = [
        ["✗ Time: 0.0 even for the leader", C.red],
        ["✓ async design separates planning", C.teal],
        ["✓ from raw capability", C.teal],
        ["✓ per-action rewards → RL-ready", C.teal],
        ["12 apps · 101 tools · 7 splits", C.sub]
      ];
      var nx = 560;
      for (var j = 0; j < notes.length; j++) {
        TX(g, nx, 170 + j * 34, notes[j][0], { "font-size": 13, "font-weight": 700, fill: notes[j][1] });
      }
      S("rect", { x: 60, y: 408, width: 898, height: 46, rx: 8, fill: C.teal, opacity: 0.12 }, g);
      TX(g, 509, 437, "Gaia2: measure agents against a world that does not wait — then train them on verified actions", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      return { update: function () {} };
    });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Gaia2: Agents in a World That Does Not Wait", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Froger et al. — ICLR 2026 — async environments where the clock runs while the agent thinks", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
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