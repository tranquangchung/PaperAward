/* RoboClaw: An Agentic Framework for Scalable Long-Horizon Robotic Tasks
 * (Li et al. - ECCV 2026):
 * one VLM agent runs the whole robot lifecycle: Entangled Action Pair
 * (EAP) self-resetting data collection, a pi-0.5 + LoRA VLA policy pool,
 * and long-horizon orchestration with monitoring; +25% success and
 * -53.7% human time on vanity-table style tasks (Figs. 1, 4).

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/roboclaw-eccv2026.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  function cl01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("One VLM agent runs the whole lifecycle: collect data with self-resetting rollouts, train a policy pool, then orchestrate long-horizon tasks.",
    "RoboClaw - scene 1 of 6: the lifecycle map", function (g) {
    var bands = S("g", { opacity: 0 }, g);
    var defs = [
      [110, "DATA COLLECTION", C.teal],
      [240, "VLA POLICY POOL", C.orange],
      [370, "LONG-HORIZON EXECUTION", C.blue]
    ];
    var i, d, bg;
    for (i = 0; i < 3; i++) {
      d = defs[i];
      bg = S("g", { opacity: 0 }, bands);
      S("rect", { x: 40, y: d[0], width: 880, height: 92, rx: 10, fill: "#10161d", stroke: C.line }, bg);
      TX(bg, 56, d[0] + 24, d[1], { "font-size": 13, fill: d[2] });
    }
    var boxes = S("g", { opacity: 0 }, g);
    var bx = [
      [70, 140, 230, "Human demos (basic)", "teleop, start from scratch", C.teal],
      [330, 140, 280, "Online rollout + EAP self-reset", "forward task, then inverse reset", C.teal],
      [640, 140, 250, "+50 samples / iteration", "agent monitors, resets, retries", C.teal],
      [70, 270, 300, "Forward policy checkpoints", "pi-0.5 backbone + LoRA, rank 16", C.orange],
      [400, 270, 260, "Reset policies", "learned from inverse actions", C.orange],
      [690, 270, 200, "10k LoRA steps", "bf16, batch 16", C.orange],
      [70, 400, 300, "VLM orchestrator", "plans, composes, re-plans", C.blue],
      [400, 400, 260, "Vanity-table tidying", "4 items, one long chain", C.blue],
      [690, 400, 200, "Recovery on failure", "invoke reset policy", C.blue]
    ];
    var j, b;
    for (j = 0; j < bx.length; j++) {
      b = bx[j];
      var bb = S("g", { opacity: 0 }, boxes);
      S("rect", { x: b[0], y: b[1], width: b[2], height: 44, rx: 8, fill: "#121a23", stroke: b[5] }, bb);
      TX(bb, b[0] + 12, b[1] + 19, b[3], { "font-size": 13, fill: C.ink });
      TX(bb, b[0] + 12, b[1] + 36, b[4], { "font-size": 11, fill: C.sub });
    }
    var flow = S("g", { opacity: 0 }, g);
    S("line", { x1: 180, y1: 202, x2: 180, y2: 266, stroke: C.dim, "stroke-width": 2 }, flow);
    S("line", { x1: 180, y1: 332, x2: 180, y2: 396, stroke: C.dim, "stroke-width": 2 }, flow);
    TX(flow, 192, 240, "stream dataset", { "font-size": 11, fill: C.sub });
    TX(flow, 192, 372, "activated policy", { "font-size": 11, fill: C.sub });
    S("line", { x1: 905, y1: 396, x2: 905, y2: 206, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 5" }, flow);
    TX(flow, 640, 372, "memory + monitoring feed back", { "font-size": 11, fill: C.sub });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 486, "The same agent core governs collection and deployment - consistent control semantics across the lifecycle (Fig. 1).", { "font-size": 12, fill: C.sub });
    return {
      update: function (tt) {
        bands.setAttribute("opacity", cl01(tt * 2));
        for (var k = 0; k < 3; k++) {
          bands.childNodes[k].setAttribute("opacity", cl01(tt * 2.4 - 0.1 - k * 0.2));
        }
        boxes.setAttribute("opacity", cl01(tt * 2 - 0.3));
        for (var m = 0; m < 9; m++) {
          boxes.childNodes[m].setAttribute("opacity", cl01(tt * 2.2 - 0.3 - m * 0.07));
        }
        flow.setAttribute("opacity", cl01(tt * 2.5 - 0.9));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.4));
      }
    };
  });
  step("Every decision flows through one agent: observations join structured memory, a CoT step reasons, and MCP tools carry the action out.",
    "RoboClaw - scene 2 of 6: the agent decision loop", function (g) {
    var chain = S("g", { opacity: 0 }, g);
    var defs = [
      [50, 180, "Observation", "RGB cameras + robot state", C.blue],
      [280, 190, "Memory m_t", "(role, goal, working)", C.teal],
      [520, 170, "VLM CoT", "in-context decisions", C.orange],
      [740, 170, "MCP tool", "unified call interface", C.red]
    ];
    var i, d, n;
    for (i = 0; i < 4; i++) {
      d = defs[i];
      n = S("g", { opacity: 0 }, chain);
      S("rect", { x: d[0], y: 130, width: d[1], height: 64, rx: 10, fill: "#12231d", stroke: d[4] }, n);
      TX(n, d[0] + 14, 156, d[2], { "font-size": 14, fill: d[4] });
      TX(n, d[0] + 14, 178, d[3], { "font-size": 11, fill: C.sub });
    }
    var arr = S("g", { opacity: 0 }, g);
    S("line", { x1: 230, y1: 162, x2: 276, y2: 162, stroke: C.dim, "stroke-width": 2 }, arr);
    S("line", { x1: 470, y1: 162, x2: 516, y2: 162, stroke: C.dim, "stroke-width": 2 }, arr);
    S("line", { x1: 690, y1: 162, x2: 736, y2: 162, stroke: C.dim, "stroke-width": 2 }, arr);
    S("polyline", { points: "825,194 825,232 135,232 135,198", fill: "none", stroke: C.dim, "stroke-width": 2 }, arr);
    TX(arr, 420, 224, "new observation after each action", { "font-size": 11, fill: C.sub });
    var mem = S("g", { opacity: 0 }, g);
    var chips = [
      [50, "r_t  role identity", "who the agent is on this robot"],
      [340, "g_t  task-level memory", "current plan and task progress"],
      [630, "w_t  working memory", "recent observations and results"]
    ];
    var k, c2;
    for (k = 0; k < 3; k++) {
      c2 = chips[k];
      var mc = S("g", { opacity: 0 }, mem);
      S("rect", { x: c2[0], y: 268, width: 280, height: 58, rx: 8, fill: "#101a24", stroke: C.teal }, mc);
      TX(mc, c2[0] + 14, 292, c2[1], { "font-size": 13, fill: C.teal });
      TX(mc, c2[0] + 14, 312, c2[2], { "font-size": 11, fill: C.sub });
    }
    TX(mem, 50, 254, "structured memory  m_t = (r_t, g_t, w_t)   (Eq. 1)", { "font-size": 13, fill: C.ink });
    var tools = S("g", { opacity: 0 }, g);
    TX(tools, 50, 372, "MCP tools the agent can call:", { "font-size": 13, fill: C.red });
    TX(tools, 50, 396, "Start / Terminate / Change Policy    Env Summary    Fetch Robot Stats    Call Human", { "font-size": 12, fill: C.sub });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 50, 440, "One agent core serves both data collection and deployment, so control semantics never drift (Fig. 2).", { "font-size": 12, fill: C.sub });
    TX(bul, 50, 462, "Chain-of-thought answers five fixed questions before any tool is invoked.", { "font-size": 12, fill: C.sub });
    return {
      update: function (tt) {
        chain.setAttribute("opacity", cl01(tt * 2));
        for (var q = 0; q < 4; q++) {
          chain.childNodes[q].setAttribute("opacity", cl01(tt * 2.4 - 0.2 - q * 0.2));
        }
        arr.setAttribute("opacity", cl01(tt * 2.5 - 0.6));
        mem.setAttribute("opacity", cl01(tt * 2.5 - 0.8));
        for (var w = 0; w < 3; w++) {
          mem.childNodes[w].setAttribute("opacity", cl01(tt * 2.5 - 0.8 - w * 0.15));
        }
        tools.setAttribute("opacity", cl01(tt * 3 - 1.2));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.5));
      }
    };
  });
  step("Entangled Action Pairs: the forward action accomplishes the task, an inverse reset action returns the scene, and both enter the dataset together.",
    "RoboClaw - scene 3 of 6: EAP self-resetting data collection", function (g) {
    var states = S("g", { opacity: 0 }, g);
    var st = [
      [50, "initial state", "primer on table, drawer shut", C.blue],
      [340, "task done", "primer in the drawer", C.teal]
    ];
    var i, s2;
    for (i = 0; i < 2; i++) {
      s2 = st[i];
      var sg = S("g", { opacity: 0 }, states);
      S("rect", { x: s2[0], y: 150, width: 240, height: 96, rx: 10, fill: "#10161d", stroke: s2[3] }, sg);
      S("rect", { x: s2[0] + 16, y: 166, width: 90, height: 64, rx: 6, fill: "#131a22", stroke: C.line }, sg);
      if (i === 0) {
        S("circle", { cx: s2[0] + 40, cy: 198, r: 10, fill: "#233242", stroke: C.blue }, sg);
        S("rect", { x: s2[0] + 62, y: 206, width: 34, height: 14, rx: 3, fill: "#2b3d50" }, sg);
      } else {
        S("rect", { x: s2[0] + 24, y: 190, width: 66, height: 30, rx: 4, fill: "#2b3d50" }, sg);
        S("circle", { cx: s2[0] + 40, cy: 200, r: 8, fill: C.teal }, sg);
      }
      TX(sg, s2[0] + 118, 190, s2[1], { "font-size": 14, fill: s2[3] });
      TX(sg, s2[0] + 118, 212, s2[2], { "font-size": 11, fill: C.sub });
    }
    var arcs = S("g", { opacity: 0 }, g);
    S("path", { d: "M 290 160 C 320 110, 330 110, 366 158", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, arcs);
    TX(arcs, 262, 116, "forward policy: place the primer", { "font-size": 12, fill: C.teal });
    S("path", { d: "M 366 240 C 330 292, 320 292, 284 244", fill: "none", stroke: C.orange, "stroke-width": 2.5 }, arcs);
    TX(arcs, 250, 306, "reset policy: inverse action", { "font-size": 12, fill: C.orange });
    var mid = S("g", { opacity: 0 }, g);
    S("rect", { x: 150, y: 330, width: 400, height: 44, rx: 8, fill: "#101a24", stroke: C.line }, mid);
    TX(mid, 166, 350, "agent watches progress + anomalies", { "font-size": 12, fill: C.ink });
    TX(mid, 166, 366, "non-degrading failures get recovery, not a dead episode", { "font-size": 11, fill: C.sub });
    var ds = S("g", { opacity: 0 }, g);
    S("rect", { x: 600, y: 130, width: 310, height: 244, rx: 10, fill: "#12231d", stroke: C.teal }, ds);
    TX(ds, 618, 158, "dataset D grows in pairs", { "font-size": 14, fill: C.teal });
    TX(ds, 618, 186, "tau_1 = (forward chunk, reset chunk)", { "font-size": 12, fill: C.sub });
    TX(ds, 618, 208, "tau_2 = (forward chunk, reset chunk)", { "font-size": 12, fill: C.sub });
    TX(ds, 618, 230, "...", { "font-size": 12, fill: C.dim });
    TX(ds, 618, 258, "each iteration adds 50 pairs", { "font-size": 12, fill: C.ink });
    TX(ds, 618, 286, "reset success 36-43 of 50", { "font-size": 12, fill: C.teal });
    TX(ds, 618, 306, "across the four tasks (Table 2)", { "font-size": 11, fill: C.sub });
    TX(ds, 618, 336, "no extra annotation - the pair", { "font-size": 11, fill: C.dim });
    TX(ds, 618, 354, "is the supervision signal", { "font-size": 11, fill: C.dim });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 420, "One rollout yields both task data and reset data: put the item away, then take it back out (Fig. 3).", { "font-size": 12, fill: C.sub });
    TX(bul, 70, 442, "The loop never stops while the iteration budget lasts - human only steps in via Call Human.", { "font-size": 12, fill: C.sub });
    return {
      update: function (tt) {
        states.setAttribute("opacity", cl01(tt * 2));
        for (var q = 0; q < 2; q++) {
          states.childNodes[q].setAttribute("opacity", cl01(tt * 2.4 - 0.2 - q * 0.2));
        }
        arcs.setAttribute("opacity", cl01(tt * 2.5 - 0.5));
        mid.setAttribute("opacity", cl01(tt * 2.5 - 0.8));
        ds.setAttribute("opacity", cl01(tt * 2.5 - 1.0));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.5));
      }
    };
  });
  step("The policy is a flow matcher: noise is blended toward the action chunk, and the network only learns the velocity along that straight path.",
    "RoboClaw - scene 4 of 6: the flow-matching policy", function (g) {
    var eq = S("g", { opacity: 0 }, g);
    TX(eq, 60, 128, "A^tau = (1 - tau) * noise + tau * A_t          (Eq. 5, with A_t^tau the blend at time tau)", { "font-size": 13, fill: C.ink });
    var path = S("g", { opacity: 0 }, g);
    S("line", { x1: 140, y1: 210, x2: 820, y2: 210, stroke: C.line, "stroke-width": 3 }, path);
    var marks = [
      [140, "tau = 0", "pure noise", C.red],
      [480, "tau = 0.5", "half blended", C.orange],
      [820, "tau = 1", "the action A_t", C.teal]
    ];
    var i, m2;
    for (i = 0; i < 3; i++) {
      m2 = marks[i];
      var mg = S("g", { opacity: 0 }, path);
      S("circle", { cx: m2[0], cy: 210, r: 8, fill: m2[3] }, mg);
      TX(mg, m2[0] - 34, 240, m2[1], { "font-size": 12, fill: m2[3] });
      TX(mg, m2[0] - 40, 258, m2[2], { "font-size": 11, fill: C.sub });
    }
    TX(path, 96, 190, "noise", { "font-size": 12, fill: C.sub });
    TX(path, 780, 190, "action", { "font-size": 12, fill: C.sub });
    var vel = S("g", { opacity: 0 }, g);
    S("rect", { x: 140, y: 290, width: 560, height: 44, rx: 8, fill: "#101a24", stroke: C.teal }, vel);
    TX(vel, 158, 310, "v_theta predicts the velocity field along the path", { "font-size": 13, fill: C.teal });
    TX(vel, 158, 326, "3 inference steps are enough to run the robot", { "font-size": 11, fill: C.sub });
    var chunk = S("g", { opacity: 0 }, g);
    S("rect", { x: 140, y: 356, width: 300, height: 52, rx: 8, fill: "#121a23", stroke: C.blue }, chunk);
    TX(chunk, 154, 378, "A_t = [a_t, a_t+1, ... , a_t+H-1]", { "font-size": 13, fill: C.blue });
    TX(chunk, 154, 398, "one action chunk per decision", { "font-size": 11, fill: C.sub });
    var bars = S("g", { opacity: 0 }, chunk);
    var hb = [18, 30, 24, 34, 20, 28];
    var q2;
    for (q2 = 0; q2 < 6; q2++) {
      S("rect", { x: 480 + q2 * 26, y: 408 - hb[q2], width: 16, height: hb[q2], rx: 3, fill: C.blue }, bars);
    }
    TX(bars, 480, 428, "action dims over the chunk", { "font-size": 11, fill: C.dim });
    var lora = S("g", { opacity: 0 }, g);
    TX(lora, 60, 448, "pi-0.5 backbone + LoRA: rank 16, alpha 16, dropout 0.1 - lr 2.5e-5, bf16, batch 16, 10k steps", { "font-size": 12, fill: C.sub });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 60, 470, "Forward and reset share one policy family - the inverse action is just another regression target (Eq. 7-8).", { "font-size": 12, fill: C.sub });
    return {
      update: function (tt) {
        eq.setAttribute("opacity", cl01(tt * 2));
        path.setAttribute("opacity", cl01(tt * 2.2 - 0.3));
        for (var k = 0; k < 3; k++) {
          path.childNodes[k + 1].setAttribute("opacity", cl01(tt * 2.4 - 0.4 - k * 0.2));
        }
        vel.setAttribute("opacity", cl01(tt * 2.5 - 0.8));
        chunk.setAttribute("opacity", cl01(tt * 2.5 - 1.0));
        bars.setAttribute("opacity", cl01(tt * 2.5 - 1.2));
        lora.setAttribute("opacity", cl01(tt * 3 - 1.3));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.6));
      }
    };
  });
  step("Each iteration adds 50 self-reset pairs, and success climbs fast: lipstick goes from 2 of 50 to 23 of 50 by iteration 5.",
    "RoboClaw - scene 5 of 6: iteration gains (Table 3)", function (g) {
    var head = S("g", { opacity: 0 }, g);
    TX(head, 60, 122, "Success rate per task, iteration 1 vs iteration 5 - out of 50 trials", { "font-size": 14, fill: C.ink });
    var grid = S("g", { opacity: 0 }, g);
    var v, gy;
    for (v = 0; v <= 50; v += 10) {
      gy = 420 - v * 4.8;
      S("line", { x1: 90, y1: gy, x2: 900, y2: gy, stroke: C.line, "stroke-width": 1 }, grid);
      TX(grid, 56, gy + 4, String(v), { "font-size": 11, fill: C.dim });
    }
    var data = [
      ["Lotion", 21, 43],
      ["Primer", 23, 40],
      ["Lipstick", 2, 23],
      ["Tissue", 11, 26]
    ];
    var bars = S("g", { opacity: 0 }, g);
    var i, d2, cx, h1, h5;
    for (i = 0; i < 4; i++) {
      d2 = data[i];
      cx = 170 + i * 200;
      var grp = S("g", { opacity: 0 }, bars);
      h1 = d2[1] * 4.8;
      h5 = d2[2] * 4.8;
      S("rect", { x: cx - 52, y: 420 - h1, width: 46, height: h1, rx: 4, fill: "#3a2530", stroke: C.red }, grp);
      S("rect", { x: cx + 6, y: 420 - h5, width: 46, height: h5, rx: 4, fill: "#123528", stroke: C.teal }, grp);
      TX(grp, cx - 40, 412 - h1, String(d2[1]), { "font-size": 12, fill: C.red });
      TX(grp, cx + 18, 412 - h5, String(d2[2]), { "font-size": 12, fill: C.teal });
      TX(grp, cx - 30, 442, d2[0], { "font-size": 12, fill: C.sub });
    }
    var leg = S("g", { opacity: 0 }, g);
    S("rect", { x: 640, y: 140, width: 14, height: 14, rx: 3, fill: "#3a2530", stroke: C.red }, leg);
    TX(leg, 662, 152, "iteration 1", { "font-size": 12, fill: C.sub });
    S("rect", { x: 760, y: 140, width: 14, height: 14, rx: 3, fill: "#123528", stroke: C.teal }, leg);
    TX(leg, 782, 152, "iteration 5", { "font-size": 12, fill: C.sub });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 60, 470, "End-to-end VLA baselines stay far below; the agent's recovery policies close the gap (Table 3, Fig. 4c).", { "font-size": 12, fill: C.sub });
    return {
      update: function (tt) {
        head.setAttribute("opacity", cl01(tt * 2));
        grid.setAttribute("opacity", cl01(tt * 2 - 0.2));
        bars.setAttribute("opacity", cl01(tt * 1.8 - 0.4));
        for (var k = 0; k < 4; k++) {
          bars.childNodes[k].setAttribute("opacity", cl01(tt * 2.2 - 0.5 - k * 0.25));
        }
        leg.setAttribute("opacity", cl01(tt * 2.5 - 1.2));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.6));
      }
    };
  });
  step("The payoff: 2.16x less human collection time, 8.04x less human intervention, and +25% success on long-horizon tasks.",
    "RoboClaw - scene 6 of 6: the headline result", function (g) {
    var head = S("g", { opacity: 0 }, g);
    TX(head, 60, 126, "Human effort, normalized to RoboClaw = 1 (Fig. 4a, b)", { "font-size": 14, fill: C.ink });
    var rows = S("g", { opacity: 0 }, g);
    var defs = [
      [170, "collection time", 2.16, "2.16x"],
      [230, "collection time", 1, "1 (ours)"],
      [300, "human intervention", 8.04, "8.04x"],
      [360, "human intervention", 1, "1 (ours)"]
    ];
    var i, d3;
    for (i = 0; i < 4; i++) {
      d3 = defs[i];
      var rg = S("g", { opacity: 0 }, rows);
      var w = d3[2] * 44;
      var col = d3[2] > 1 ? C.red : C.teal;
      TX(rg, 60, d3[0] - 8, d3[1], { "font-size": 12, fill: C.sub });
      S("rect", { x: 60, y: d3[0], width: w, height: 26, rx: 5, fill: d3[2] > 1 ? "#3a2530" : "#123528", stroke: col }, rg);
      TX(rg, 68 + w, d3[0] + 18, d3[3], { "font-size": 13, fill: col });
    }
    var cards = S("g", { opacity: 0 }, g);
    var st = [
      [560, 150, "+25%", "long-horizon success"],
      [750, 150, "-53.7%", "human collection time"],
      [560, 260, "50", "new pairs per iteration"],
      [750, 260, "36-43/50", "reset success (Table 2)"]
    ];
    var k, s3;
    for (k = 0; k < 4; k++) {
      s3 = st[k];
      var cg = S("g", { opacity: 0 }, cards);
      S("rect", { x: s3[0], y: s3[1], width: 170, height: 86, rx: 10, fill: "#10161d", stroke: C.line }, cg);
      TX(cg, s3[0] + 16, s3[1] + 40, s3[2], { "font-size": 24, fill: C.teal });
      TX(cg, s3[0] + 16, s3[1] + 64, s3[3], { "font-size": 11, fill: C.sub });
    }
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 60, 430, "One agent, one loop: data, training and execution reinforce each other instead of three separate pipelines.", { "font-size": 13, fill: C.ink });
    TX(bul, 60, 456, "Averaged over 20 trials on the Agibot G01 dual-arm platform (Fig. 4).", { "font-size": 12, fill: C.sub });
    return {
      update: function (tt) {
        head.setAttribute("opacity", cl01(tt * 2));
        rows.setAttribute("opacity", cl01(tt * 2 - 0.3));
        for (var q = 0; q < 4; q++) {
          rows.childNodes[q].setAttribute("opacity", cl01(tt * 2.2 - 0.3 - q * 0.2));
        }
        cards.setAttribute("opacity", cl01(tt * 2.5 - 0.9));
        for (var k = 0; k < 4; k++) {
          cards.childNodes[k].setAttribute("opacity", cl01(tt * 2.5 - 0.9 - k * 0.15));
        }
        bul.setAttribute("opacity", cl01(tt * 3 - 1.5));
      }
    };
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
TX(svg, 40, 54, "RoboClaw: An Agentic Framework for Scalable Long-Horizon Robotic Tasks", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Li et al. - ECCV 2026 - one VLM agent runs collection, training and long-horizon execution in one self-resetting loop", { "font-size": 15, fill: C.sub });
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
