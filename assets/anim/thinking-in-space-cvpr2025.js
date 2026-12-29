/*
 * thinking-in-space-cvpr2025.js - animated explainer for
 * "Thinking in Space: How Multimodal Large Language Models See,
 *  Remember, and Recall Spaces"
 * Jihan Yang et al. - CVPR 2025 (arXiv:2412.14171)
 *
 * Usage: window.PaperAnim.mount(el) renders 6 steps inside el.
 * Append ?step=N to the page URL to render the final frame of step N.
 * Engine shared with the other PaperAward animations (S/TX/CARD/BAR helpers).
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---- Scene 1: the multi-turn gap ---- */
  function op(el, v) { el.setAttribute("opacity", v.toFixed(3)); }
  /* ---- Scene 1: what VSI-Bench is ---- */
  step(
    "Step 1: VSI-Bench unifies ScanNet, ScanNet++, and ARKitScenes scans into 288 real indoor videos, then human-verified templates turn them into 5,000+ QA pairs across 8 spatial tasks.",
    "Step 1 of 6 — the benchmark: 288 videos, 5,000+ questions, 8 tasks",
    function (g) {
      var src = S("g", {}, g);
      var names = ["ScanNet", "ScanNet++", "ARKitScenes"];
      for (var i = 0; i < 3; i++) {
        CARD(src, 60 + i * 150, 118, 132, 44, C.teal);
        TX(src, 76 + i * 150, 146, names[i], { "font-size": 14, fill: C.ink });
      }
      var arrow = ARR(src, 528, 140, 588, 140, C.dim, 3);
      var out = S("g", {}, g);
      CARD(out, 600, 106, 300, 70, C.blue);
      TX(out, 616, 130, "288 videos -> 5,000+ verified QA", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(out, 616, 154, "human-annotated route plans + templates", { "font-size": 12.5, fill: C.sub });

      var tasks = S("g", {}, g);
      CARD(tasks, 60, 200, 540, 260, C.line);
      TX(tasks, 78, 226, "3 TASK CATEGORIES, 8 TASKS", { "font-size": 12, fill: C.dim });
      var cats = [
        ["Configurational", ["object count", "relative distance", "relative direction", "route plan"], C.blue],
        ["Measurement estimation", ["object size", "room size", "absolute distance"], C.teal],
        ["Spatiotemporal", ["appearance order"], C.orange]
      ];
      var yy = 258;
      for (var c2 = 0; c2 < 3; c2++) {
        var row = S("g", {}, tasks);
        TX(row, 78, yy, cats[c2][0], { "font-size": 15, "font-weight": 700, fill: cats[c2][2] });
        TX(row, 78, yy + 22, cats[c2][1].join(", "), { "font-size": 13, fill: C.ink });
        yy += 66;
      }

      var plan = S("g", {}, g);
      CARD(plan, 630, 200, 270, 260, C.line);
      TX(plan, 646, 226, "ONE SCENE (FLOOR VIEW)", { "font-size": 12, fill: C.dim });
      S("rect", { x: 650, y: 244, width: 230, height: 190, fill: "none", stroke: C.dim, "stroke-width": 2 }, plan);
      var objs = [[690, 280, "sofa"], [760, 350, "table"], [840, 300, "door"], [700, 400, "plant"]];
      for (var o = 0; o < objs.length; o++) {
        S("circle", { cx: objs[o][0], cy: objs[o][1], r: 7, fill: C.teal }, plan);
        TX(plan, objs[o][0] + 12, objs[o][1] + 5, objs[o][2], { "font-size": 12, fill: C.sub });
      }
      ARR(plan, 690, 280, 760, 350, C.blue, 2.5);
      return {
        update: function (t) {
          op(src, ph(t, 0.02, 0.2)); op(arrow, ph(t, 0.1, 0.22)); op(out, ph(t, 0.16, 0.34));
          op(tasks, ph(t, 0.36, 0.54)); op(plan, ph(t, 0.56, 0.74));
        }
      };
    }
  );

  /* ---- Scene 2: leaderboard vs humans and chance ---- */
  step(
    "Step 2: Humans hit 79.2% average. The best model, Gemini-1.5 Pro, gets 45.4% - a 33-point gap. The frequency baseline (always guess the most common answer) already scores 34.0%, which 7 of 12 open models miss.",
    "Step 2 of 6 — the gap: humans 79.2 vs best model 45.4 vs chance 34.0",
    function (g) {
      var rows = [
        { name: "Human evaluators", v: 79.2, col: C.teal },
        { name: "Gemini-1.5 Pro", v: 45.4, col: C.blue },
        { name: "Gemini-1.5 Flash", v: 42.1, col: C.blue },
        { name: "LLaVA-NeXT-Video-72B", v: 40.9, col: C.purple },
        { name: "GPT-4o", v: 34.0, col: C.blue },
        { name: "Chance (frequency)", v: 34.0, col: C.red }
      ];
      var x0 = 320, wMax = 540, y0 = 126, dy = 48;
      var bars = [];
      var grp = S("g", {}, g);
      S("line", { x1: x0, y1: 114, x2: x0, y2: 114 + dy * 5 + 34, stroke: C.line, "stroke-width": 1 }, grp);
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], yy = y0 + i * dy;
        var rg = S("g", {}, grp);
        TX(rg, 60, yy + 20, r.name, { "font-size": 14.5, fill: C.ink });
        var bar = BAR(rg, x0, yy, wMax, 26, r.col);
        var lab = TX(rg, x0 + 8, yy + 19, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        bars.push({ bar: bar, lab: lab, v: r.v });
      }
      var note = S("g", {}, g);
      CARD(note, 60, 428, 840, 56, C.red);
      TX(note, 78, 452, "Models below the 34.0% frequency baseline are not measuring space - they are", { "font-size": 14.5, fill: C.ink });
      TX(note, 78, 472, "exploiting long-tailed answer distributions. 7 of 12 open-source models fail this bar.", { "font-size": 14.5, fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var p = ph(t, 0.05 + i * 0.09, 0.25 + i * 0.09);
            bars[i].bar.set(p * bars[i].v / 100);
            bars[i].lab.textContent = p > 0.5 ? bars[i].v.toFixed(1) : "";
            bars[i].lab.setAttribute("x", (x0 + wMax * bars[i].v / 100 + 8).toFixed(1));
          }
          op(note, ph(t, 0.7, 0.88));
        }
      };
    }
  );

  /* ---- Scene 3: where errors come from (71% spatial) ---- */
  step(
    "Step 3: Gemini-1.5 Pro self-explains 163 sampled wrong answers; humans classify each. About 71% of errors are spatial reasoning - relational reasoning plus egocentric/allocentric confusion - not perception or language.",
    "Step 3 of 6 — error anatomy: ~71% of failures are spatial reasoning",
    function (g) {
      var q = S("g", {}, g);
      CARD(q, 60, 112, 420, 120, C.blue);
      TX(q, 78, 138, "THE PROBE", { "font-size": 12, fill: C.blue });
      TX(q, 78, 164, "Sample 163 wrong answers from the tiny split.", { "font-size": 14.5, fill: C.ink });
      TX(q, 78, 188, "Ask the model to explain each; hand-classify:", { "font-size": 14.5, fill: C.ink });
      TX(q, 78, 212, "perception / language / relational / ego-allocentric.", { "font-size": 14.5, fill: C.ink });

      var eg = S("g", {}, g);
      CARD(eg, 500, 112, 400, 120, C.red);
      TX(eg, 518, 138, "WHAT SUCCESS LOOKED LIKE", { "font-size": 12, fill: C.teal });
      TX(eg, 518, 164, "Right answers cite timestamps and even a global", { "font-size": 13.5, fill: C.ink });
      TX(eg, 518, 186, "coordinate system. Wrong answers obey the camera's", { "font-size": 13.5, fill: C.ink });
      TX(eg, 518, 208, "egocentric view when an allocentric one was asked.", { "font-size": 13.5, fill: C.ink });

      var err = [
        { name: "Spatial reasoning (relational + ego/allo)", v: 71, col: C.red },
        { name: "Everything else (perception, language, time)", v: 29, col: C.dim }
      ];
      var x0 = 300, wMax = 480, y0 = 290;
      var bars = [];
      for (var i = 0; i < err.length; i++) {
        var yy = y0 + i * 64;
        TX(g, 60, yy + 20, err[i].name, { "font-size": 14.5, fill: C.ink });
        var bar = BAR(g, x0, yy, wMax, 28, err[i].col);
        var lab = TX(g, x0 + 8, yy + 20, "", { "font-size": 15, "font-weight": 800, fill: C.ink });
        bars.push({ bar: bar, lab: lab, v: err[i].v, x: x0 });
      }
      var note = S("g", {}, g);
      CARD(note, 60, 428, 840, 56, C.teal);
      TX(note, 78, 452, "Implication: more video pretraining will not fix this. The model needs an explicit", { "font-size": 14.5, fill: C.ink });
      TX(note, 78, 472, "spatial representation to think in - which is exactly what the next scenes test.", { "font-size": 14.5, fill: C.ink });
      return {
        update: function (t) {
          op(q, ph(t, 0.02, 0.18)); op(eg, ph(t, 0.2, 0.36));
          for (var i = 0; i < bars.length; i++) {
            var p = ph(t, 0.4 + i * 0.1, 0.6 + i * 0.1);
            bars[i].bar.set(p * bars[i].v / 100);
            bars[i].lab.textContent = p > 0.5 ? "~" + bars[i].v + "%" : "";
            bars[i].lab.setAttribute("x", (bars[i].x + wMax * bars[i].v / 100 + 10).toFixed(1));
          }
          op(note, ph(t, 0.72, 0.9));
        }
      };
    }
  );

  /* ---- Scene 4: CoT hurts, ToT hurts, SC barely helps nothing ---- */
  step(
    "Step 4: Linguistic tricks backfire on spatial QA: zero-shot CoT and tree-of-thoughts cut average accuracy ~4%, self-consistency (5 runs, majority vote) -1.1%. Room and object size crash 8-21%. Yet the same CoT gains +1.6% on the general video benchmark VideoMME.",
    "Step 4 of 6 — 'think step by step' lowers spatial scores, raises video scores",
    function (g) {
      var zero = 500; /* x position of 0 change */
      var rows = [
        { name: "Zero-shot CoT (VSI-Bench)", v: -4.0, col: C.red },
        { name: "Self-consistency x5", v: -1.1, col: C.red },
        { name: "Tree-of-thoughts", v: -4.0, col: C.red },
        { name: "Zero-shot CoT (VideoMME, contrast)", v: 1.6, col: C.teal }
      ];
      S("line", { x1: zero, y1: 116, x2: zero, y2: 330, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, zero - 14, 108, "0%", { "font-size": 12, fill: C.dim });
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var yy = 140 + i * 48;
        TX(g, 60, yy + 18, rows[i].name, { "font-size": 14.5, fill: C.ink });
        var rg = S("g", {}, g);
        var bar = BAR(rg, zero, yy, 340, 24, rows[i].col);
        var lab = TX(rg, zero + 6, yy + 17, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        bars.push({ bar: bar, lab: lab, v: rows[i].v, zero: zero });
      }
      var note = S("g", {}, g);
      CARD(note, 60, 356, 840, 64, C.orange);
      TX(note, 78, 382, "WHY? Spatial estimation has no linguistic scaffolding for CoT to exploit:", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(note, 78, 406, "extra verbal deliberation only amplifies confidently wrong geometry (size tasks: -8% to -21%).", { "font-size": 14.5, fill: C.ink });
      var fix = S("g", {}, g);
      CARD(fix, 60, 432, 840, 52, C.teal);
      TX(fix, 78, 464, "The fix is not more words - it is a better internal representation (next scene).", { "font-size": 15, "font-weight": 700, fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var p = ph(t, 0.05 + i * 0.1, 0.25 + i * 0.1);
            var frac = Math.abs(bars[i].v) / 6;
            var w = 340 * frac * p;
            if (bars[i].v < 0) bars[i].bar.el.setAttribute("x", (bars[i].zero - w).toFixed(1));
            bars[i].bar.set(frac * p);
            bars[i].lab.textContent = p > 0.5 ? (bars[i].v > 0 ? "+" : "") + bars[i].v.toFixed(1) + "%" : "";
            bars[i].lab.setAttribute("x", (bars[i].v < 0 ? bars[i].zero - w - 52 : bars[i].zero + w + 8).toFixed(1));
          }
          op(note, ph(t, 0.6, 0.78)); op(fix, ph(t, 0.8, 0.95));
        }
      };
    }
  );

  /* ---- Scene 5: cognitive map probe ---- */
  step(
    "Step 5: Visual probe - ask Gemini-1.5 Pro to place object categories on a 10x10 grid. Adjacent objects land within one grid unit 64% of the time, but accuracy collapses as objects get farther apart: a locally strong, globally weak world model.",
    "Step 5 of 6 — cognitive map: 64% locally correct, weak globally",
    function (g) {
      var gx = 90, gy = 130, cell = 26, N = 10;
      var grid = S("g", {}, g);
      for (var i = 0; i <= N; i++) {
        S("line", { x1: gx + i * cell, y1: gy, x2: gx + i * cell, y2: gy + N * cell, stroke: C.line, "stroke-width": 1 }, grid);
        S("line", { x1: gx, y1: gy + i * cell, x2: gx + N * cell, y2: gy + i * cell, stroke: C.line, "stroke-width": 1 }, grid);
      }
      TX(grid, gx, gy - 12, "PREDICTED 10x10 MAP (1 unit = tolerance)", { "font-size": 12, fill: C.dim });
      var gt = { sofa: [2, 7], table: [5, 6], door: [8, 5], plant: [3, 2] };
      var pred = { sofa: [2, 6], table: [5, 6], door: [8, 5], plant: [5, 3] };
      var dots = S("g", {}, g);
      var keys = Object.keys(gt);
      for (var k = 0; k < keys.length; k++) {
        var key = keys[k];
        var gxx = gx + gt[key][0] * cell + cell / 2, gyy = gy + gt[key][1] * cell + cell / 2;
        var px = gx + pred[key][0] * cell + cell / 2, py = gy + pred[key][1] * cell + cell / 2;
        S("line", { x1: gxx, y1: gyy, x2: px, y2: py, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, dots);
        S("circle", { cx: gxx, cy: gyy, r: 8, fill: C.teal }, dots);
        S("circle", { cx: px, cy: py, r: 5, fill: C.red }, dots);
        TX(dots, gxx + 11, gyy + 4, key, { "font-size": 12, fill: C.sub });
      }
      var legend = S("g", {}, g);
      S("circle", { cx: 420, cy: 150, r: 8, fill: C.teal }, legend);
      TX(legend, 436, 155, "ground truth (3D annotations)", { "font-size": 13.5, fill: C.ink });
      S("circle", { cx: 420, cy: 178, r: 5, fill: C.red }, legend);
      TX(legend, 436, 183, "model's predicted position", { "font-size": 13.5, fill: C.ink });

      var facts = S("g", {}, g);
      CARD(facts, 410, 210, 490, 150, C.blue);
      TX(facts, 428, 236, "WHAT THE PROBE SHOWED", { "font-size": 12, fill: C.blue });
      TX(facts, 428, 262, "Adjacent object pairs: 64% correct (within 1 grid unit).", { "font-size": 14.5, fill: C.ink });
      TX(facts, 428, 286, "Accuracy decays with object distance.", { "font-size": 14.5, fill: C.ink });
      TX(facts, 428, 314, "Local geometry is remembered; the global", { "font-size": 14.5, fill: C.sub });
      TX(facts, 428, 336, "layout is not. Strong local, weak global.", { "font-size": 14.5, fill: C.sub });
      var use = S("g", {}, g);
      CARD(use, 90, 420, 810, 58, C.teal);
      TX(use, 108, 444, "So give the model the map back: answer relative-distance questions AFTER drawing", { "font-size": 14.5, fill: C.ink });
      TX(use, 108, 466, "its own map first - or after being handed the ground truth. Result in the next scene.", { "font-size": 14.5, fill: C.ink });
      return {
        update: function (t) {
          op(grid, ph(t, 0.02, 0.2)); op(dots, ph(t, 0.2, 0.42)); op(legend, ph(t, 0.3, 0.46));
          op(facts, ph(t, 0.5, 0.7)); op(use, ph(t, 0.74, 0.92));
        }
      };
    }
  );

  /* ---- Scene 6: map-conditioned answering works ---- */
  step(
    "Step 6: Relative-distance accuracy with no map: 46.0. With the model's own 10x10 map: 56.0. With the ground-truth map: 66.0 (10x10) and 78.0 (20x20). Explicit spatial structure - not more words - is the one intervention that works.",
    "Step 6 of 6 — takeaway: draw the map, then answer",
    function (g) {
      var rows = [
        { name: "No map", v: 46.0, col: C.dim },
        { name: "Self-drawn map 10x10", v: 56.0, col: C.teal },
        { name: "Self-drawn map 20x20", v: 54.0, col: C.teal },
        { name: "Ground-truth map 10x10", v: 66.0, col: C.blue },
        { name: "Ground-truth map 20x20", v: 78.0, col: C.blue }
      ];
      var x0 = 330, wMax = 520, y0 = 128, dy = 54;
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var yy = y0 + i * dy;
        TX(g, 60, yy + 20, rows[i].name, { "font-size": 14.5, fill: C.ink });
        var bar = BAR(g, x0, yy, wMax, 26, rows[i].col);
        var lab = TX(g, x0 + 8, yy + 19, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        bars.push({ bar: bar, lab: lab, v: rows[i].v });
      }
      var note = S("g", {}, g);
      CARD(note, 60, 416, 840, 68, C.orange);
      TX(note, 78, 442, "A finer 20x20 grid only pays off when the map is accurate: self-drawn 20x20 (54.0)", { "font-size": 14.5, fill: C.ink });
      TX(note, 78, 462, "is worse than self-drawn 10x10 (56.0), while ground-truth 20x20 wins (78.0).", { "font-size": 14.5, fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var p = ph(t, 0.05 + i * 0.1, 0.25 + i * 0.1);
            bars[i].bar.set(p * bars[i].v / 100);
            bars[i].lab.textContent = p > 0.5 ? bars[i].v.toFixed(1) : "";
            bars[i].lab.setAttribute("x", (x0 + wMax * bars[i].v / 100 + 8).toFixed(1));
          }
          op(note, ph(t, 0.72, 0.9));
        }
      };
    }
  );  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
  TX(svg, 40, 54, "Thinking in space: VSI-Bench and the cognitive map", {"font-size": 31, "font-weight": 800, fill: C.ink});
  TX(svg, 40, 84, "5,000+ spatial questions over 288 indoor videos: humans 79.2%, best model 45.4% - only explicit maps help", {"font-size": 15, fill: C.sub});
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