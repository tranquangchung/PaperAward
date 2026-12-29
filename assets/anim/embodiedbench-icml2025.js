/* EmbodiedBench: Comprehensive Benchmarking MLLMs for Vision-Driven Embodied Agents (ICML 2025)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/embodiedbench-icml2025.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(2, w * frac));
        val.setAttribute("opacity", showVal ? 1 : 0);
      }
    };
  }

  /* ============ scene 1 — the benchmark at a glance ============ */
  step("EmbodiedBench: 1,128 test tasks in 4 simulated environments, every task tagged with one of 6 capabilities, and 24 MLLMs run through one shared agent pipeline.",
    "Yang et al., ICML 2025 - the first fine-grained benchmark for vision-driven embodied agents.",
    function (g) {
      heading(g, "One benchmark, four axes of difficulty");
      var tiles = [
        { n: "1,128", l: "test tasks", col: C.teal },
        { n: "4", l: "environments", col: C.blue },
        { n: "6", l: "capability subsets", col: C.orange },
        { n: "24", l: "MLLMs tested", col: C.ink }
      ];
      var tileGs = tiles.map(function (tl, i) {
        var grp = S("g", { opacity: 0 }, g);
        var x = 60 + i * 218;
        S("rect", { x: x, y: 150, width: 195, height: 96, rx: 12, fill: C.line, stroke: "#232c37", "stroke-width": 1 }, grp);
        TX(grp, x + 97, 205, tl.n, { "font-size": 38, "font-weight": 800, fill: tl.col, "text-anchor": "middle" });
        TX(grp, x + 97, 232, tl.l, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        return grp;
      });
      TX(g, 60, 288, "Six capability subsets - failures get a name, not just a score:", { "font-size": 15, fill: C.dim });
      var subs = ["base", "commonsense", "complex instr.", "spatial", "visual appearance", "long-horizon"];
      var subGs = subs.map(function (sName, i) {
        var grp = S("g", { opacity: 0 }, g);
        var x = 60 + (i % 3) * 288, y = 305 + Math.floor(i / 3) * 52;
        var wChip = 30 + sName.length * 8.2;
        S("rect", { x: x, y: y, width: wChip, height: 38, rx: 19, fill: "none", stroke: C.teal, "stroke-width": 1.3 }, grp);
        TX(grp, x + wChip / 2, y + 25, sName, { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
        return grp;
      });
      S("rect", { x: 60, y: 425, width: 840, height: 52, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1 }, g);
      var note = TX(g, 80, 457, "Scored per subset: a model can ace household planning and still fail at atomic control.", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          tileGs.forEach(function (grp, i) { grp.setAttribute("opacity", ease(t * 4 - i * 0.5)); });
          subGs.forEach(function (grp, i) { grp.setAttribute("opacity", ease(t * 4 - 1.5 - i * 0.3)); });
          note.setAttribute("opacity", ease(t * 3 - 2.2));
        }
      };
    });

  /* ============ scene 2 — two action levels ============ */
  step("Actions come in two flavors. High-level actions decompose into sequences of primitives; low-level actions are directly executable displacements like the 7-D arm vector.",
    "Section 3: low-level = atomic commands a robot can execute; high-level = plans over those primitives.",
    function (g) {
      heading(g, "Planning vs control: the action-level taxonomy");
      /* left: high-level */
      var lGrp = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 145, width: 400, height: 250, rx: 12, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, lGrp);
      TX(lGrp, 260, 178, "HIGH-LEVEL  (EB-ALFRED, EB-Habitat)", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      S("rect", { x: 90, y: 196, width: 340, height: 44, rx: 9, fill: C.line }, lGrp);
      TX(lGrp, 260, 224, "\u201Cput a book on the desk\u201D", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      S("path", { d: "M 260 244 L 260 268 M 254 260 L 260 270 L 266 260", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, lGrp);
      var prims = ["a1", "a2", "a3", "\u2026", "an"];
      prims.forEach(function (p, i) {
        S("rect", { x: 92 + i * 70, y: 278, width: 56, height: 38, rx: 8, fill: C.line, stroke: C.blue, "stroke-width": 1 }, lGrp);
        TX(lGrp, 120 + i * 70, 303, p, { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      });
      TX(lGrp, 260, 352, "a^h = [a1, a2, \u2026, an]  -  a sequence of primitives", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(lGrp, 260, 376, "e.g. rotate \u2192 scan \u2192 move toward the target", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* right: low-level */
      var rGrp = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 145, width: 400, height: 250, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, rGrp);
      TX(rGrp, 700, 178, "LOW-LEVEL  (EB-Navigation, EB-Manipulation)", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 530, y: 196, width: 340, height: 44, rx: 9, fill: C.line }, rGrp);
      TX(rGrp, 700, 224, "\u201Cmove forward 0.1 m\u201D - executable now", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      var dims = ["X", "Y", "Z", "Roll", "Pitch", "Yaw", "Grip"];
      dims.forEach(function (d, i) {
        S("rect", { x: 519 + i * 53, y: 278, width: 46, height: 38, rx: 8, fill: C.line, stroke: C.teal, "stroke-width": 1 }, rGrp);
        TX(rGrp, 542 + i * 53, 303, d, { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      });
      TX(rGrp, 700, 352, "a = [X, Y, Z, Roll, Pitch, Yaw, Gripper]", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(rGrp, 700, 376, "translations + Euler rotations + binary gripper", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 60, y: 420, width: 840, height: 56, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1 }, g);
      var note = TX(g, 80, 448, "One pooled accuracy hides the gap - so EmbodiedBench scores both levels", { "font-size": 15, fill: C.sub });
      TX(g, 80, 468, "separately, plus a vision-off (\u201CLang\u201D) run of every environment.", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          lGrp.setAttribute("opacity", ease(t * 2.5));
          rGrp.setAttribute("opacity", ease(t * 2.5 - 0.9));
          note.setAttribute("opacity", ease(t * 2.5 - 1.8));
        }
      };
    });

  /* ============ scene 3 — the four environments ============ */
  step("Four simulated environments: two high-level household suites (EB-ALFRED, EB-Habitat) and two low-level control suites (EB-Navigation, EB-Manipulation), 1,128 tasks in total.",
    "Sections 4.1-4.2: EB-Manipulation discretizes the arm action space into 100 position / 120 orientation bins.",
    function (g) {
      heading(g, "Four environments, two action levels");
      var envs = [
        { name: "EB-ALFRED", lvl: "high-level", col: C.blue, n: "300 tasks", d1: "AI2-THOR household, 8 skill types,", d2: "dynamic action space 171-298" },
        { name: "EB-Habitat", lvl: "high-level", col: C.blue, n: "300 tasks", d1: "Habitat 2.0 rearrangement, 282 templates,", d2: "70 skills, receptacle-only navigation" },
        { name: "EB-Navigation", lvl: "low-level", col: C.teal, n: "300 tasks", d1: "Point-goal navigation: 8 atomic actions;", d2: "success = reach within target distance" },
        { name: "EB-Manipulation", lvl: "low-level", col: C.teal, n: "228 tasks", d1: "7-D arm control + YOLO detection boxes;", d2: "action bins: 100 position / 120 orientation" }
      ];
      var envGs = envs.map(function (e, i) {
        var grp = S("g", { opacity: 0 }, g);
        var x = 60 + (i % 2) * 440, y = 145 + Math.floor(i / 2) * 168;
        S("rect", { x: x, y: y, width: 400, height: 148, rx: 12, fill: C.line, stroke: "#232c37", "stroke-width": 1 }, grp);
        TX(grp, x + 20, y + 34, e.name, { "font-size": 19, "font-weight": 700, fill: C.ink });
        S("rect", { x: x + 258, y: y + 16, width: 122, height: 26, rx: 13, fill: "none", stroke: e.col, "stroke-width": 1.2 }, grp);
        TX(grp, x + 319, y + 34, e.lvl, { "font-size": 13, fill: e.col, "text-anchor": "middle" });
        TX(grp, x + 20, y + 62, e.n, { "font-size": 15, "font-weight": 700, fill: e.col });
        TX(grp, x + 20, y + 90, e.d1, { "font-size": 13, fill: C.sub });
        TX(grp, x + 20, y + 110, e.d2, { "font-size": 13, fill: C.sub });
        return grp;
      });
      var note = TX(g, 60, 480, "Every task in every environment is tagged with one capability subset - 50-60 instances each.", { "font-size": 15, fill: C.dim });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          envGs.forEach(function (grp, i) { grp.setAttribute("opacity", ease(t * 3 - i * 0.45)); });
          note.setAttribute("opacity", ease(t * 3 - 2));
        }
      };
    });

  /* ============ scene 4 — one agent pipeline for all 24 models ============ */
  step("One shared pipeline decides every score: inputs go in, the MLLM describes-reflects-reasons, emits a multi-step JSON plan, and the environment executes primitives until success or horizon.",
    "Section 4.3: multi-step planning cuts API calls; an invalid action restarts planning from the latest state.",
    function (g) {
      heading(g, "The unified agent: same pipeline for all 24 MLLMs");
      var inputs = ["Instruction L", "Egocentric image I_t", "Skill set / action format", "10 in-context examples", "Feedback + detection boxes"];
      var inGs = inputs.map(function (sIn, i) {
        var grp = S("g", { opacity: 0 }, g);
        var y = 148 + i * 58;
        S("rect", { x: 50, y: y, width: 200, height: 46, rx: 9, fill: C.line, stroke: C.blue, "stroke-width": 1 }, grp);
        TX(grp, 150, y + 29, sIn, { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        S("path", { d: "M 250 " + (y + 23) + " C 300 " + (y + 23) + " 300 280 340 280", stroke: C.dim, "stroke-width": 1.2, fill: "none" }, grp);
        return grp;
      });
      /* planner box */
      var plGrp = S("g", { opacity: 0 }, g);
      S("rect", { x: 345, y: 175, width: 250, height: 210, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, plGrp);
      TX(plGrp, 470, 203, "TASK PLANNER (MLLM)", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var stages = ["1  describe the image", "2  reflect on feedback", "3  reason about the goal", "4  formulate the plan"];
      stages.forEach(function (sSt, i) {
        S("rect", { x: 365, y: 218 + i * 38, width: 210, height: 30, rx: 7, fill: C.line }, plGrp);
        TX(plGrp, 470, 238 + i * 38, sSt, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      });
      /* output plan */
      var outGrp = S("g", { opacity: 0 }, g);
      S("path", { d: "M 595 280 L 645 280 M 637 274 L 647 280 L 637 286", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, outGrp);
      S("rect", { x: 650, y: 195, width: 250, height: 66, rx: 9, fill: C.line, stroke: C.teal, "stroke-width": 1.2 }, outGrp);
      TX(outGrp, 775, 220, "multi-step JSON plan", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(outGrp, 775, 244, "[57, 61, 20, 10, 60, 25, 1]", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      /* environment */
      S("path", { d: "M 775 261 L 775 300 M 769 292 L 775 302 L 781 292", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, outGrp);
      S("rect", { x: 650, y: 305, width: 250, height: 58, rx: 9, fill: C.line, stroke: C.blue, "stroke-width": 1.2 }, outGrp);
      TX(outGrp, 775, 330, "ENVIRONMENT executes", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(outGrp, 775, 350, "primitives one by one", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      /* loop back */
      var loop = S("path", { d: "M 650 334 C 560 334 560 400 470 400 C 420 400 470 392 470 388", stroke: C.dim, "stroke-width": 1.2, fill: "none", "stroke-dasharray": "5 4" }, outGrp);
      TX(outGrp, 555, 425, "new observation \u2192 next planning step", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var note = TX(g, 50, 465, "Invalid action? Restart planning from the latest state - never from the start.", { "font-size": 15, fill: C.orange });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          inGs.forEach(function (grp, i) { grp.setAttribute("opacity", ease(t * 3 - i * 0.35)); });
          plGrp.setAttribute("opacity", ease(t * 3 - 1.2));
          outGrp.setAttribute("opacity", ease(t * 3 - 1.9));
          note.setAttribute("opacity", ease(t * 3 - 2.5));
        }
      };
    });

  /* ============ scene 5 — results: planning is fine, control is not ============ */
  step("Average success rates (Tables 2-3): the best models clear 64-68% on the household suites but GPT-4o manages only 28.9% on low-level manipulation.",
    "Proprietary leaders shown; open-source best is InternVL3-78B (53.7% navigation, 26.3% manipulation).",
    function (g) {
      heading(g, "The headline: MLLMs plan well, they cannot control");
      var rows = [
        { l: "Claude-3.5-Sonnet - EB-Habitat avg", v: 68.0, col: C.blue },
        { l: "Claude-3.5-Sonnet - EB-ALFRED avg", v: 64.0, col: C.blue },
        { l: "GPT-4o - EB-Navigation avg", v: 57.7, col: C.teal },
        { l: "GPT-4o - EB-Manipulation avg", v: 28.9, col: C.red }
      ];
      var bars = rows.map(function (r, i) {
        return hbar(g, 300, 165 + i * 62, 340, 20, r.col, r.l, r.v.toFixed(1) + "%");
      });
      var note = TX(g, 300, 448, "Best manipulation score of 24 models: 28.9% - precision control is unsolved.", { "font-size": 15, "font-weight": 700, fill: C.red });
      note.setAttribute("opacity", 0);
      TX(g, 300, 472, "Open-source scales with size but still trails proprietary models on high-level tasks.", { "font-size": 14, fill: C.dim }).setAttribute("opacity", 0);
      var note2 = g.lastChild;
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var lt = ease(t * 2.2 - i * 0.35);
            b.set(rows[i].v / 80 * lt, lt > 0.85);
          });
          note.setAttribute("opacity", ease(t * 2.2 - 1.8));
          note2.setAttribute("opacity", ease(t * 2.2 - 2.1));
        }
      };
    });

  /* ============ scene 6 — headline: switch the vision off ============ */
  step("The Lang ablation removes all visual input. GPT-4o's navigation collapses 57.7% to 17.4% and long-horizon planning to 0.0% - while the high-level suites barely notice.",
    "Tables 2-3, 'Lang' rows: vision is exactly as important as the task's action level demands.",
    function (g) {
      heading(g, "Vision off: low-level collapses, high-level does not care");
      var groups = [
        { name: "EB-Navigation", bars: [[57.7, C.teal, "vision"], [17.4, C.orange, "Lang"]] },
        { name: "EB-Navigation long-horizon", bars: [[55.0, C.teal, "vision"], [0.0, C.orange, "Lang"]] },
        { name: "EB-ALFRED", bars: [[56.3, C.teal, "vision"], [58.0, C.orange, "Lang"]] },
        { name: "EB-Habitat", bars: [[59.0, C.teal, "vision"], [56.0, C.orange, "Lang"]] }
      ];
      var allBars = [], meta = [];
      var y = 142;
      groups.forEach(function (grp) {
        TX(g, 60, y + 16, grp.name, { "font-size": 15, "font-weight": 600, fill: C.ink });
        grp.bars.forEach(function (b) {
          allBars.push(hbar(g, 330, y, 240, 18, b[1], "", b[2] + "  " + b[0].toFixed(1) + "%"));
          meta.push(b[0]);
          y += 34;
        });
        y += 14;
      });
      S("rect", { x: 700, y: 150, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 722, 162, "vision on", { "font-size": 14, fill: C.sub });
      S("rect", { x: 700, y: 174, width: 14, height: 14, rx: 3, fill: C.orange }, g);
      TX(g, 722, 186, "Lang (text only)", { "font-size": 14, fill: C.sub });
      var note = TX(g, 60, 474, "Low-level tasks are vision-driven; household planning mostly runs on language.", { "font-size": 16, "font-weight": 700, fill: C.ink });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          allBars.forEach(function (b, i) {
            var lt = ease(t * 2 - i * 0.18);
            b.set(meta[i] / 100 * lt, lt > 0.9);
          });
          note.setAttribute("opacity", ease(t * 2 - 2));
        }
      };
    });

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
    TX(svg, 40, 54, "EmbodiedBench: MLLMs as embodied agents", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yang et al., ICML 2025 - 1,128 tasks, 4 environments, 6 capability subsets, 24 MLLMs, one agent pipeline.",
      { "font-size": 17, fill: C.sub });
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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