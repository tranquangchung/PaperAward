/* osworld-neurips2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/osworld-neurips2024.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - what Voyager is ============ */
  step("Voyager is a lifelong Minecraft learner built from one black-box loop: GPT-4 proposes tasks, writes JavaScript skills, and stores every verified skill — no fine-tuning, no pixels.",
       "Sec 1–2 · Fig 2", function (g) {
      var stats = [["63", "unique items in 160 iters (3.3× baselines)", C.teal], ["15.3×", "faster to the wooden tech tier", C.blue], ["2.3×", "longer traversal distance", C.purple], ["0", "gradient steps — API queries only", C.orange]];
      for (var i = 0; i < 4; i++) {
        var bx = 40 + i * 222;
        S("rect", { x: bx, y: 118, width: 202, height: 84, rx: 10, fill: "#151c24", stroke: stats[i][2], "stroke-opacity": 0.55, opacity: 0 }, g);
        TX(g, bx + 101, 152, stats[i][0], { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: stats[i][2], opacity: 0 });
        TX(g, bx + 101, 180, stats[i][1], { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      var comp = [["Automatic curriculum", "GPT-4 proposes the next task from the live state", C.teal], ["Skill library", "verified programs stored as embedding-keyed code", C.blue], ["Iterative prompting", "code as action, refined by env feedback & errors", C.purple]];
      for (var j = 0; j < 3; j++) {
        var cx = 40 + j * 300;
        S("rect", { x: cx, y: 226, width: 280, height: 118, rx: 10, fill: "#151c24", stroke: comp[j][2], "stroke-opacity": 0.6, opacity: 0 }, g);
        TX(g, cx + 140, 258, comp[j][0], { "font-size": 14.5, "font-weight": 800, "text-anchor": "middle", fill: comp[j][2], opacity: 0 });
        TX(g, cx + 140, 288, comp[j][1].split(" ").slice(0, 4).join(" "), { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, cx + 140, 308, comp[j][1].split(" ").slice(4).join(" "), { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 40, y: 372, width: 880, height: 46, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 401, "Runs in MineDojo via the Mineflayer JavaScript API — skills are interpretable programs, not trajectories.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - automatic curriculum ============ */
  step("Instead of a hand-coded task ladder, GPT-4 reads the agent's live state and proposes the next objective — with wiki self-Q&A as extra context and temperature 0.1 for diversity.",
       "Sec 2.1 · Sec A.3", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 40, y: 118, width: 380, height: 250, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 146, "Agent state snapshot", { "font-size": 14, "font-weight": 800, fill: C.ink, opacity: 0 });
      var st = ["inventory counts · equipped gear", "nearby blocks & entities (32-block radius)", "chests: 'Unknown' until opened", "biome · time · health/hunger (max 20)", "position (x, y, z)"];
      for (var i = 0; i < 5; i++) TX(g, 60, 176 + i * 26, "· " + st[i], { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 60, 320, "+ completed/failed task history", { "font-size": 12, fill: C.dim, opacity: 0 });
      TX(g, 60, 342, "+ wiki docs via GPT-3.5 self-Q&A", { "font-size": 12, fill: C.dim, opacity: 0 });
      ar(424, 240, 486, 240, C.dim, g);
      S("rect", { x: 490, y: 200, width: 130, height: 80, rx: 12, fill: C.purple, "fill-opacity": 0.2, stroke: C.purple, opacity: 0 }, g);
      TX(g, 555, 232, "GPT-4", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      TX(g, 555, 256, "temp 0.1", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(624, 240, 686, 240, C.dim, g);
      S("rect", { x: 690, y: 170, width: 230, height: 140, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 805, 198, "Proposed next task", { "font-size": 13.5, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 805, 226, "diverse, but 'not too hard'", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 805, 246, "for current resources", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 805, 272, "bottom-up: retries old goals", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 805, 290, "in new configurations", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 40, y: 392, width: 880, height: 44, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 419, "GPT-4 first reasons about current progress (chain-of-thought), then suggests the task — so proposals track the capability frontier.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - skill library: add & retrieve ============ */
  step("Every mastered task becomes one JavaScript program. A GPT-3.5 description is embedded as the vector-database key; the program is the value. Retrieval queries the top-5 relevant skills.",
       "Sec 2.2 · Fig 4", function (g) {
      var ar = arrowFn([]);
      TX(g, 60, 132, "ADD a skill", { "font-size": 13.5, "font-weight": 800, fill: C.teal, opacity: 0 });
      S("rect", { x: 40, y: 146, width: 250, height: 96, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 172, "GPT-4 program", { "font-size": 12, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 60, 194, "async function combatZombie(bot)", { "font-size": 10.5, fill: C.dim, opacity: 0 });
      TX(g, 60, 214, "… equip sword, craft shield…", { "font-size": 10.5, fill: C.dim, opacity: 0 });
      ar(294, 194, 356, 194, C.dim, g);
      S("rect", { x: 360, y: 160, width: 150, height: 68, rx: 8, fill: C.purple, "fill-opacity": 0.18, stroke: C.purple, opacity: 0 }, g);
      TX(g, 435, 188, "GPT-3.5", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      TX(g, 435, 210, "description", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(514, 180, 576, 160, C.dim, g);
      ar(514, 208, 576, 228, C.dim, g);
      TX(g, 580, 164, "key = embedding", { "font-size": 11.5, fill: C.blue, opacity: 0 });
      TX(g, 580, 232, "value = program", { "font-size": 11.5, fill: C.teal, opacity: 0 });
      S("rect", { x: 576, y: 146, width: 344, height: 96, rx: 8, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 596, 170, "vector DB (ada-002)", { "font-size": 11.5, "font-weight": 700, fill: C.sub, opacity: 0 });
      TX(g, 596, 192, "Mine Wood Log · Craft Stone Sword ·", { "font-size": 10.5, fill: C.dim, opacity: 0 });
      TX(g, 596, 210, "Combat Cow · Cook Steak ·", { "font-size": 10.5, fill: C.dim, opacity: 0 });
      TX(g, 596, 228, "Combat Zombie", { "font-size": 10.5, fill: C.dim, opacity: 0 });
      TX(g, 60, 282, "RETRIEVE for a new task", { "font-size": 13.5, "font-weight": 800, fill: C.orange, opacity: 0 });
      S("rect", { x: 40, y: 296, width: 250, height: 72, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 322, "task + env feedback", { "font-size": 12, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 60, 344, "GPT-3.5 general suggestion", { "font-size": 10.5, fill: C.dim, opacity: 0 });
      ar(294, 332, 356, 332, C.dim, g);
      S("rect", { x: 360, y: 306, width: 150, height: 52, rx: 8, fill: C.orange, "fill-opacity": 0.16, stroke: C.orange, opacity: 0 }, g);
      TX(g, 435, 336, "query = embedding", { "font-size": 11.5, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      ar(514, 332, 576, 332, C.dim, g);
      S("rect", { x: 576, y: 296, width: 344, height: 72, rx: 8, fill: "#151c24", stroke: C.orange, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 596, 322, "top-5 skills injected as in-context", { "font-size": 11.5, "font-weight": 700, fill: C.sub, opacity: 0 });
      TX(g, 596, 344, "examples — retrieved code nests inside new programs", { "font-size": 10.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 40, y: 392, width: 880, height: 44, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 419, "Storing code (not trajectories) makes skills interpretable, temporally extended, and immune to forgetting — the library only grows.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - iterative prompting loop ============ */
  step("GPT-4 writes a program, it executes, and two feedback streams return: environment messages via bot.chat and interpreter errors. A separate GPT-4 critic declares success before storage.",
       "Sec 2.3 · Figs 5–6", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 40, y: 130, width: 240, height: 76, rx: 10, fill: C.purple, "fill-opacity": 0.18, stroke: C.purple, opacity: 0 }, g);
      TX(g, 160, 160, "GPT-4 writes JS", { "font-size": 13.5, "font-weight": 800, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      TX(g, 160, 184, "guidelines + API docs + skills", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(284, 168, 356, 168, C.dim, g);
      S("rect", { x: 360, y: 130, width: 220, height: 76, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 470, 160, "Execute (Mineflayer)", { "font-size": 13.5, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 470, 184, "live bot, real inventory", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(584, 150, 656, 138, C.dim, g);
      ar(584, 186, 656, 198, C.dim, g);
      S("rect", { x: 660, y: 112, width: 260, height: 52, rx: 8, fill: C.red, "fill-opacity": 0.14, stroke: C.red, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 676, 134, "env feedback: 'I need 2 more planks'", { "font-size": 11, fill: C.red, opacity: 0 });
      TX(g, 676, 152, "emitted by the agent via bot.chat", { "font-size": 10, fill: C.dim, opacity: 0 });
      S("rect", { x: 660, y: 176, width: 260, height: 52, rx: 8, fill: C.orange, "fill-opacity": 0.14, stroke: C.orange, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 676, 198, "exec error: 'No item named acacia_axe'", { "font-size": 11, fill: C.orange, opacity: 0 });
      TX(g, 676, 216, "pinpoints the buggy line", { "font-size": 10, fill: C.dim, opacity: 0 });
      S("path", { d: "M 790 232 Q 800 250 700 250 L 160 250 L 160 212", fill: "none", stroke: C.dim, "stroke-width": 1.8, "stroke-dasharray": "6 5", opacity: 0 }, g);
      ar(160, 216, 160, 208, C.dim, g);
      TX(g, 250, 272, "both streams re-enter the prompt → next refinement round", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      ar(470, 206, 470, 282, C.teal, g);
      S("rect", { x: 360, y: 286, width: 240, height: 88, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 480, 314, "Self-verification (GPT-4)", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 336, "sees state + task, not the code", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 354, "boolean success + critique on fail", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(356, 330, 284, 330, C.teal, g);
      S("rect", { x: 40, y: 286, width: 240, height: 88, rx: 10, fill: C.teal, "fill-opacity": 0.16, stroke: C.teal, opacity: 0 }, g);
      TX(g, 160, 316, "Store in skill library", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 160, 338, "curriculum asks for next task", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 392, width: 880, height: 44, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 419, "Ablation evidence: removing self-verification drops discovered items by 73% — it is the most important feedback type.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - tech tree mastery bars ============ */
  step("Table 1 measures prompting iterations to unlock each tech tier (fewer is better, 3 trials, max 160). Voyager needs single digits to stone and iron; AutoGPT needs two orders of magnitude more.",
       "Table 1 · Sec 3.3", function (g) {
      var groups = [["wooden tool", [["Voyager", 6, C.teal], ["w/o library", 7, C.blue], ["AutoGPT", 92, C.dim]]],
                    ["stone tool", [["Voyager", 11, C.teal], ["w/o library", 9, C.blue], ["AutoGPT", 94, C.dim]]],
                    ["iron tool", [["Voyager", 21, C.teal], ["w/o library", 29, C.blue], ["AutoGPT", 135, C.dim]]]];
      for (var k = 0; k < 3; k++) {
        var gx = 40 + k * 300;
        TX(g, gx + 140, 132, groups[k][0], { "font-size": 13.5, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        for (var i = 0; i < 3; i++) {
          var by = 150 + i * 44;
          var w = Math.max(10, groups[k][1][i][1] / 135 * 150);
          S("rect", { x: gx + 100, y: by, width: w, height: 28, rx: 6, fill: groups[k][1][i][2], "fill-opacity": groups[k][1][i][2] === C.teal ? 0.85 : 0.5, opacity: 0 }, g);
          TX(g, gx + 92, by + 19, groups[k][1][i][0], { "font-size": 11, fill: C.sub, "text-anchor": "end", opacity: 0 });
          TX(g, gx + 100 + w + 8, by + 19, String(groups[k][1][i][1]), { "font-size": 12.5, "font-weight": 800, fill: groups[k][1][i][2], opacity: 0 });
        }
      }
      TX(g, 480, 300, "prompting iterations, mean over 3 trials (fewer = better)", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 40, y: 322, width: 880, height: 52, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 344, "Diamond tier: Voyager 102 iterations (1/3) — the only method to unlock it.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 364, "ReAct, Reflexion: N/A (0/3) at every tier · AutoGPT never passes iron.", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 392, width: 880, height: 44, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 419, "Speedups vs prior SOTA: wooden 15.3× · stone 8.5× · iron 6.4× · traversal distance 2.3×.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline ============ */
  step("In a fresh world with cleared inventory, Voyager solves all four unseen tasks 3/3 — and its library even rescues three of four tasks that bare AutoGPT cannot do.",
       "Table 2 · Fig 9", function (g) {
      S("rect", { x: 40, y: 118, width: 430, height: 236, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 146, "Zero-shot, new world (Table 2)", { "font-size": 14, "font-weight": 800, fill: C.ink, opacity: 0 });
      var zs = [["Voyager", "3/3 on all four tasks", "19 ± 3 · 18 ± 7 · 21 ± 5 · 18 ± 2 iters", C.teal],
                ["AutoGPT", "N/A (0/3) everywhere", "no meaningful progress in 50 iters", C.dim],
                ["AutoGPT + Voyager library", "3 of 4 tasks solvable", "1/3, 1/3, 2/3 — plug-and-play", C.blue]];
      for (var i = 0; i < 3; i++) {
        var ry = 166 + i * 62;
        S("rect", { x: 60, y: ry, width: 390, height: 52, rx: 8, fill: "#1a232e", stroke: zs[i][3], "stroke-opacity": 0.5, opacity: 0 }, g);
        TX(g, 76, ry + 20, zs[i][0], { "font-size": 11.5, fill: C.dim, opacity: 0 });
        TX(g, 76, ry + 40, zs[i][1] + "  ·  " + zs[i][2], { "font-size": 11, "font-weight": 700, fill: zs[i][3], opacity: 0 });
      }
      S("rect", { x: 490, y: 118, width: 430, height: 236, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 510, 146, "What breaks it (Fig 9 ablations)", { "font-size": 14, "font-weight": 800, fill: C.ink, opacity: 0 });
      var ab = [["random curriculum", "−93% items", C.red], ["no self-verification", "−73% items", C.red], ["GPT-3.5 instead of GPT-4", "5.7× fewer items", C.orange], ["no skill library", "progress plateaus", C.orange]];
      for (var j = 0; j < 4; j++) {
        var ay = 166 + j * 46;
        TX(g, 510, ay + 16, ab[j][0], { "font-size": 12, fill: C.sub, opacity: 0 });
        TX(g, 900, ay + 16, ab[j][1], { "font-size": 12.5, "font-weight": 800, fill: ab[j][2], "text-anchor": "end", opacity: 0 });
        S("line", { x1: 510, y1: ay + 28, x2: 900, y2: ay + 28, stroke: C.line, opacity: 0 }, g);
      }
      TX(g, 480, 396, "The only Minecraft agent to unlock diamond — lifelong learning with zero gradient updates.", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 428, "63 unique items · 15.3× wooden tier · 2.3× traversal · the library is public JavaScript.", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Voyager: An Open-Ended Embodied Agent with Large Language Models", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Guanzhi Wang, Yuqi Xie, Yunfan Jiang, et al. · NVIDIA / Caltech / UT Austin / Stanford / UW Madison · arXiv 2023", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();