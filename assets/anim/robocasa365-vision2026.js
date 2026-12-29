/* RoboCasa365: A Large-Scale Simulation Framework for Training and
 * Benchmarking Generalist Robots (Nasiriany et al., ICLR 2026). 2,500
 * kitchen scenes, 2,509 assets, 365 tasks, ~2,000 h of demonstrations.
 * Pretraining lifts target-only 10%-data success 21.0 -> 35.9 and full-data
 * 43.7 -> 51.1 (Table 2); lifelong phases forget 41.5 -> 10.6 on atomic
 * tasks (Table 3); and mid-training on the best sim tasks lifts real-robot
 * success 61.8 -> 79.8 (Table 5).
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/robocasa365-vision2026.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa"
  };

  /* arrow: line from (x1,y1) to (x2,y2) with a small head at the end */
  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
  }

  function DOT(parent, x, y, r, color, ring) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: color }, parent);
    if (ring) S("circle", { cx: x, cy: y, r: r + 4, fill: "none", stroke: color, "stroke-width": 1.5 }, parent);
    return c;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 - scale everything up ============ */
  step("RoboCasa365 scales a kitchen robot simulator on every axis at once: 50 digitized layouts x 50 styles = 2,500 pretraining scenes, 2,509 object assets, 365 tasks (65 atomic + 300 LLM-composed), and 220 tasks that add mobile manipulation.",
    "Three multipliers: scenes, assets, tasks.",
    function (g) {
      var els = [];
      els.push(TX(g, 80, 116, "SCENE SCALE", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 146, "50 real-Zillow kitchen layouts", { "font-size": 19, "font-weight": 800, fill: C.ink }));
      els.push(TX(g, 80, 172, "x 50 styles = 2,500 pretraining kitchens", { "font-size": 15, fill: C.sub }));
      /* scene grid: 10x8 of small kitchen squares */
      var cells = [], i, k;
      for (i = 0; i < 8; i++) for (k = 0; k < 10; k++) {
        cells.push(S("rect", {
          x: 90 + k * 30, y: 196 + i * 26, width: 24, height: 20, rx: 3,
          fill: i % 2 ? "#152233" : "#132030", stroke: C.blue, "stroke-width": 0.8, opacity: 0.85
        }, g));
      }
      els.push(TX(g, 396, 302, "2,500 scenes", { "font-size": 18, "font-weight": 800, fill: C.blue }));
      /* right column: assets + tasks */
      var boxes = [
        { x: 560, y: 116, t: "2,509 ASSETS", s: "153 categories, 57 new", c: C.teal },
        { x: 560, y: 200, t: "365 TASKS", s: "65 atomic + 300 composite", c: C.purple },
        { x: 560, y: 284, t: "220 MOBILE", s: "Panda arm + Omron base", c: C.orange }
      ];
      var bxs = [];
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        var r1 = S("rect", { x: b.x, y: b.y, width: 300, height: 66, rx: 9, fill: "#141b23", stroke: b.c, "stroke-width": 1.6 }, g);
        var t1 = TX(g, b.x + 18, b.y + 28, b.t, { "font-size": 19, "font-weight": 800, fill: b.c });
        var t2 = TX(g, b.x + 18, b.y + 52, b.s, { "font-size": 13, fill: C.sub });
        bxs.push([r1, t1, t2]);
      }
      /* composition arrow: atomic + LLM blueprints -> composite */
      var a1 = ARW(g, 545, 268, 545, 198, C.purple);
      els.push(TX(g, 80, 434, "Tasks compose: 8 foundational skills -> 65 atomic tasks -> LLM blueprints -> 300 long-horizon chores.", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 460, "Pretraining and target kitchens use disjoint styles, so evaluation never reuses a seen style.", { "font-size": 14, fill: C.sub }));
      var pulse = DOT(g, 92, 200, 6, C.teal, true);
      return {
        update: function (t) {
          for (var i2 = 0; i2 < cells.length; i2++) {
            var e = ease(clamp(t * 2.4 - (i2 % 80) * 0.008, 0, 1));
            cells[i2].setAttribute("opacity", (0.85 * e).toFixed(2));
          }
          for (var j = 0; j < bxs.length; j++) {
            var eb = ease(clamp(t * 2.6 - 0.35 - j * 0.25, 0, 1));
            for (var q = 0; q < bxs[j].length; q++) bxs[j][q].setAttribute("opacity", eb.toFixed(2));
          }
          a1[0].setAttribute("opacity", (0.95 * ease(clamp(t * 3 - 1.1, 0, 1))).toFixed(2));
          a1[1].setAttribute("opacity", (0.95 * ease(clamp(t * 3 - 1.1, 0, 1))).toFixed(2));
          var pp = ease(clamp(t * 1.2, 0, 1));
          pulse.setAttribute("cx", (92 + pp * 300).toFixed(1));
          pulse.setAttribute("cy", (200 + Math.sin(pp * 9) * 24).toFixed(1));
        }
      };
    });

  /* ============ scene 2 - the data engine ============ */
  step("Data comes from two taps: humans teleoperate 100 demos per task (30k demos, ~400 h across 300 tasks), then MimicGen amplifies each seed 100x into 10k demos per task across 60 atomic tasks (1,615 h synthetic). Target suites add 500 demos per task (25k demos, 208 h).",
    "One human seed becomes a hundred synthetic trajectories.",
    function (g) {
      var els = [];
      /* human stream */
      els.push(TX(g, 80, 122, "HUMAN DEMOS", { "font-size": 14, "font-weight": 700, fill: C.blue }));
      var hBox = S("rect", { x: 80, y: 140, width: 250, height: 118, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6 }, g);
      els.push(TX(g, 100, 170, "100 per task", { "font-size": 21, "font-weight": 800, fill: C.ink }));
      els.push(TX(g, 100, 196, "30,000 demos total", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 100, 218, "600+ h human data in total", { "font-size": 14, fill: C.sub }));
      /* amplification */
      var a0 = ARW(g, 332, 199, 428, 199, C.teal);
      var amp = S("rect", { x: 430, y: 152, width: 190, height: 94, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, g);
      els.push(TX(g, 525, 186, "MIMICGEN x100", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 525, 210, "60 atomic tasks", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      /* amplified output */
      var a1 = ARW(g, 622, 199, 718, 199, C.teal);
      var mg = S("rect", { x: 720, y: 140, width: 190, height: 118, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, g);
      els.push(TX(g, 740, 170, "10k per task", { "font-size": 21, "font-weight": 800, fill: C.ink }));
      els.push(TX(g, 740, 196, "1,615 h synthetic", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 740, 218, "500K+ trajectories", { "font-size": 14, fill: C.sub }));
      /* fan of demo dots out of MimicGen */
      var dots = [], i;
      for (i = 0; i < 12; i++) {
        dots.push(DOT(g, 640 + (i % 4) * 8, 172 + i * 4, 2.2, C.teal, false));
      }
      /* target suite */
      var tBox = S("rect", { x: 80, y: 306, width: 500, height: 92, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 1.6 }, g);
      els.push(TX(g, 100, 338, "TARGET SUITE", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 100, 366, "500 demos per task x 50 tasks = 25,000 demos (208 h)", { "font-size": 17, "font-weight": 800, fill: C.ink }));
      els.push(TX(g, 100, 388, "50 eval tasks: 18 Atomic, 16 Composite-Seen, 16 Composite-Unseen", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 80, 448, "Total recipe: 600+ h human and 1600+ h synthetic demonstrations behind one generalist policy.", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      return {
        update: function (t) {
          var e1 = ease(clamp(t * 3, 0, 1));
          hBox.setAttribute("opacity", e1.toFixed(2));
          a0[0].setAttribute("opacity", (0.95 * ease(clamp(t * 3 - 0.4, 0, 1))).toFixed(2));
          a0[1].setAttribute("opacity", (0.95 * ease(clamp(t * 3 - 0.4, 0, 1))).toFixed(2));
          amp.setAttribute("opacity", ease(clamp(t * 3 - 0.6, 0, 1)).toFixed(2));
          a1[0].setAttribute("opacity", (0.95 * ease(clamp(t * 3 - 1.0, 0, 1))).toFixed(2));
          a1[1].setAttribute("opacity", (0.95 * ease(clamp(t * 3 - 1.0, 0, 1))).toFixed(2));
          mg.setAttribute("opacity", ease(clamp(t * 3 - 1.2, 0, 1)).toFixed(2));
          for (var j = 0; j < dots.length; j++) {
            var d = ease(clamp(t * 3 - 1.0 - j * 0.03, 0, 1));
            dots[j].setAttribute("opacity", d.toFixed(2));
          }
          tBox.setAttribute("opacity", ease(clamp(t * 2.4 - 1.4, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 3 - pretraining pays off ============ */
  step("Pretraining is worth up to ~15 points. On 10% target data success is 21.0 without pretraining and 35.9 with it; on full target data 43.7 becomes 51.1 (Table 2). Pretraining alone, never seeing target tasks, still reaches 15.1.",
    "Same target data, pretraining adds 15 to 15 points.",
    function (g) {
      var els = [];
      els.push(TX(g, 80, 116, "AVERAGE SUCCESS ON THE 50-TASK TARGET SUITE (Table 2)", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var baseY = 420, maxH = 240, scale = maxH / 60;
      var groups = [
        { x: 190, lab: "10% target", a: 21.0, b: 35.9 },
        { x: 450, lab: "30% target", a: 34.3, b: 42.2 },
        { x: 710, lab: "100% target", a: 43.7, b: 51.1 }
      ];
      var bars = [], labs = [], vals = [];
      var axis = S("line", { x1: 110, y1: baseY, x2: 880, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
      els.push(axis);
      for (var i = 0; i < groups.length; i++) {
        var gr = groups[i];
        var hA = gr.a * scale, hB = gr.b * scale;
        var barA = S("rect", { x: gr.x, y: baseY, width: 66, height: 0, rx: 4, fill: C.dim }, g);
        var barB = S("rect", { x: gr.x + 78, y: baseY, width: 66, height: 0, rx: 4, fill: C.teal }, g);
        bars.push([barA, barB]);
        vals.push([
          TX(g, gr.x + 33, baseY - 10, String(gr.a.toFixed(1)), { "font-size": 17, "font-weight": 800, fill: C.sub, "text-anchor": "middle" }),
          TX(g, gr.x + 111, baseY - 10, String(gr.b.toFixed(1)), { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" })
        ]);
        labs.push(TX(g, gr.x + 72, baseY + 28, gr.lab, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      }
      els.push(TX(g, 190, 478, "gray = target data only", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 400, 478, "teal = pretraining + target data", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 700, 478, "pretraining alone: 15.1", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 146, "Pretraining lifts every data budget, and the 10% budget gains the most.", { "font-size": 15, fill: C.sub }));
      return {
        update: function (t) {
          for (var j = 0; j < bars.length; j++) {
            var eA = ease(clamp(t * 2.6 - j * 0.22, 0, 1));
            var eB = ease(clamp(t * 2.6 - 0.18 - j * 0.22, 0, 1));
            var gA = groups[j];
            bars[j][0].setAttribute("height", (gA.a * scale * eA).toFixed(1));
            bars[j][0].setAttribute("y", (baseY - gA.a * scale * eA).toFixed(1));
            bars[j][1].setAttribute("height", (gA.b * scale * eB).toFixed(1));
            bars[j][1].setAttribute("y", (baseY - gA.b * scale * eB).toFixed(1));
            vals[j][0].setAttribute("y", (baseY - gA.a * scale * eA - 10).toFixed(1));
            vals[j][1].setAttribute("y", (baseY - gA.b * scale * eB - 10).toFixed(1));
          }
        }
      };
    });

  /* ============ scene 4 - lifelong learning forgets ============ */
  step("Train the same policy on four phases of 20 tasks each - atomic, then 2-3 stage, 4-5 stage, and 6+ stage chores - and it forgets. Success on the 65 atomic tasks decays 41.5 -> 13.9 -> 13.9 -> 10.6 (Table 3).",
    "New chores crowd out old skills.",
    function (g) {
      var els = [];
      els.push(TX(g, 80, 116, "ATOMIC-TASK SUCCESS AFTER EACH TRAINING PHASE (Table 3)", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var pts = [
        { x: 160, v: 41.5, ph: "after Phase 1" },
        { x: 380, v: 13.9, ph: "after Phase 2" },
        { x: 600, v: 13.9, ph: "after Phase 3" },
        { x: 820, v: 10.6, ph: "after Phase 4" }
      ];
      var baseY = 400, scale = 5.0;
      els.push(S("line", { x1: 110, y1: baseY, x2: 880, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g));
      var nodes = [], vTxs = [], phTxs = [];
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        nodes.push(DOT(g, p.x, baseY - p.v * scale, 7, i === 0 ? C.teal : C.red, i === 0));
        vTxs.push(TX(g, p.x, baseY - p.v * scale - 16, p.v.toFixed(1), { "font-size": 18, "font-weight": 800, fill: i === 0 ? C.teal : C.red, "text-anchor": "middle" }));
        phTxs.push(TX(g, p.x, baseY + 28, p.ph, { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
      }
      var segs = [];
      for (i = 0; i < pts.length - 1; i++) {
        segs.push(ARW(g, pts[i].x + 10, baseY - pts[i].v * scale, pts[i + 1].x - 10, baseY - pts[i + 1].v * scale, C.red, true));
      }
      els.push(TX(g, 80, 452, "Phase 2 adds 20 two-to-three-stage chores; each later phase adds longer-horizon work. Nothing anchors the old skills.", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 478, "A generalist kitchen robot still has a forgetting problem.", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      return {
        update: function (t) {
          for (var j = 0; j < nodes.length; j++) {
            var e = ease(clamp(t * 2.4 - j * 0.3, 0, 1));
            nodes[j].setAttribute("opacity", e.toFixed(2));
            vTxs[j].setAttribute("opacity", e.toFixed(2));
            phTxs[j].setAttribute("opacity", e.toFixed(2));
          }
          for (var k = 0; k < segs.length; k++) {
            var es = ease(clamp(t * 2.4 - 0.2 - k * 0.3, 0, 1));
            segs[k][0].setAttribute("opacity", (0.6 * es).toFixed(2));
            segs[k][1].setAttribute("opacity", (0.6 * es).toFixed(2));
          }
        }
      };
    });

  /* ============ scene 5 - it transfers to the real robot ============ */
  step("The payoff: a real Franka on a real Omron base, mid-trained on the 150 best sim tasks then 140 real demos. Overall success rises from 61.8 to 79.8 - toasters-oven 70 -> 100, cabinets 52 -> 84, dish racks 55 -> 65, kettle stays 70 (Table 5).",
    "Simulation pretraining is real-world leverage.",
    function (g) {
      var els = [];
      els.push(TX(g, 80, 116, "REAL-ROBOT SUCCESS, 15 TASKS x 20 TRIALS (Table 5)", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      /* headline pair */
      var baseY = 250, scale = 1.15;
      var big = [
        { x: 150, v: 61.8, c: C.dim, lab: "Real demos only" },
        { x: 330, v: 79.8, c: C.teal, lab: "Sim mid-train + real" }
      ];
      var bars = [];
      els.push(S("line", { x1: 100, y1: baseY, x2: 480, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g));
      for (var i = 0; i < big.length; i++) {
        var b = big[i];
        var h = b.v * scale;
        var bar = S("rect", { x: b.x, y: baseY, width: 110, height: 0, rx: 5, fill: b.c }, g);
        var vt = TX(g, b.x + 55, baseY - h - 12, b.v.toFixed(1), { "font-size": 24, "font-weight": 800, fill: b.c, "text-anchor": "middle" });
        var lt = TX(g, b.x + 55, baseY + 26, b.lab, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        bars.push([bar, vt, lt, h]);
      }
      /* per-task table, right side */
      var rows = [
        { t: "Kettle", a: "70", b: "70", d: "0" },
        { t: "Toaster oven", a: "70", b: "100", d: "+30" },
        { t: "Cabinet", a: "52", b: "84", d: "+32" },
        { t: "Dish rack", a: "55", b: "65", d: "+10" }
      ];
      els.push(TX(g, 560, 140, "TASK", { "font-size": 12, "font-weight": 700, fill: C.dim }));
      els.push(TX(g, 740, 140, "REAL", { "font-size": 12, "font-weight": 700, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 850, 140, "SIM + REAL", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      var rowEls = [];
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], y = 170 + i * 34;
        rowEls.push([
          TX(g, 560, y, r.t, { "font-size": 15, fill: C.ink }),
          TX(g, 740, y, r.a, { "font-size": 15, fill: C.sub, "text-anchor": "middle" }),
          TX(g, 850, y, r.b, { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle" })
        ]);
        els.push(S("line", { x1: 560, y1: y + 10, x2: 890, y2: y + 10, stroke: C.line, "stroke-width": 0.7 }));
      }
      els.push(TX(g, 80, 320, "Sim re-rendered per task to match real kitchens; mid-training on 150 of the best sim tasks, then 140 real demos.", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 352, "61.8 -> 79.8 overall success on unseen real-world tasks: sim data is real-world leverage.", { "font-size": 17, "font-weight": 800, fill: C.ink }));
      return {
        update: function (t) {
          for (var j = 0; j < bars.length; j++) {
            var e = ease(clamp(t * 2.4 - j * 0.35, 0, 1));
            bars[j][0].setAttribute("height", (bars[j][3] * e).toFixed(1));
            bars[j][0].setAttribute("y", (baseY - bars[j][3] * e).toFixed(1));
            bars[j][1].setAttribute("opacity", e.toFixed(2));
            bars[j][1].setAttribute("y", (baseY - bars[j][3] * e - 12).toFixed(1));
            bars[j][2].setAttribute("opacity", e.toFixed(2));
          }
          for (var k = 0; k < rowEls.length; k++) {
            var er = ease(clamp(t * 2.6 - 0.7 - k * 0.15, 0, 1));
            for (var q = 0; q < rowEls[k].length; q++) rowEls[k][q].setAttribute("opacity", er.toFixed(2));
          }
        }
      };
    });

  /* ==================== engine / mount ==================== */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.textContent = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "RoboCasa365", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "2,500 kitchens, 365 tasks: can simulation pretraining make a real robot better? (Nasiriany et al., ICLR 2026)", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var up = st.build(g);
      if (up) g.__upd = up;
      return g;
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button"); bPrev.textContent = "Prev"; bPrev.style.cssText = btnCss;
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause"; bPlay.style.cssText = btnCss;
    var bNext = document.createElement("button"); bNext.textContent = "Next"; bNext.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;line-height:1.45;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);

    var state = { idx: 0, t: 0, playing: true, raf: 0, last: 0, up: null };
    function goto(i) {
      state.idx = clamp(i, 0, STEPS.length - 1);
      state.t = 0;
      for (var k = 0; k < scenes.length; k++) scenes[k].setAttribute("display", k === state.idx ? "inline" : "none");
      var st = STEPS[state.idx];
      footerTx.textContent = st.footer;
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + STEPS.length;
      if (scenes[state.idx].__upd) state.up = scenes[state.idx].__upd;
      if (state.up) state.up.update(0);
      bPlay.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      state.raf = requestAnimationFrame(tick);
      if (!state.playing) { state.last = ts; return; }
      var dt = state.last ? ts - state.last : 16; state.last = ts;
      state.t += dt / DUR;
      if (state.up) state.up.update(clamp(state.t, 0, 1));
      if (state.t >= 1 + HOLD / DUR) {
        if (state.idx < STEPS.length - 1) goto(state.idx + 1);
        else { state.t = 1 + HOLD / DUR; state.playing = false; bPlay.textContent = "Replay"; }
      }
    }
    function play() { if (!state.raf) state.raf = requestAnimationFrame(tick); }
    bPrev.addEventListener("click", function () { goto(state.idx - 1); });
    bNext.addEventListener("click", function () { goto(state.idx + 1); });
    bPlay.addEventListener("click", function () {
      if (bPlay.textContent === "Replay") { state.playing = true; state.t = 0; goto(0); state.playing = true; play(); return; }
      state.playing = !state.playing;
      bPlay.textContent = state.playing ? "Pause" : "Play";
    });
    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    var qStep = 0;
    try {
      var q = new URLSearchParams(location.search).get("step");
      if (q) qStep = parseInt(q, 10) || 0;
    } catch (e) {}
    var prm = false;
    try { prm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    goto(qStep >= 1 && qStep <= STEPS.length ? qStep - 1 : 0);
    if (qStep >= 1 && qStep <= STEPS.length) { state.t = 1; if (state.up) state.up.update(1); }
    if (!prm && !(qStep >= 1)) { state.playing = true; play(); }
    else { state.playing = false; bPlay.textContent = "Play"; }
  }

  window.PaperAnim = { mount: mount };
})();