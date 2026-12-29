/* viewspatial-bench-eccv2026.js - step-by-step animation.
 * Paper: "ViewSpatial-Bench: Evaluating Multi-perspective Spatial
 * Localization in Vision-Language Models" (Li et al.) arXiv:2505.21500.
 * ECCV 2026. 5,712 QA over 1,338 scenes x 5 tasks x 18 direction
 * categories, built by mixing camera views (ScanNet, max-coverage frames)
 * with human viewpoints (COCO head/body pose). Fine-tuning Qwen2.5-VL-3B
 * (MVSM) lifts overall accuracy 35.85 -> 82.09 (+46.24).
 * Usage: PaperAnim.mount(document.getElementById('anim'))
 * Snapshots: ?step=N (1-based) on the anim-test harness.
 * Engine (S/TX/CARD/BAR/ARR/ph/step) shared with the paper animations.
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
  function op(el, v) { el.setAttribute("opacity", v.toFixed(3)); }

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
    p.push([x2 - L * Math.cos(ang + sp), y2 - L * Math.sin(ang + sp)]);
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
  var DUR = 2600, HOLD = 500;

  /* ---- Scene 1: the idea - same room, different view, different answer ---- */
  step(
    "Step 1: The idea. Spatial words like left, right, front and behind are viewpoint-relative. Stand on one side of a room and the sofa is front-right; stand on the other side and it is front-left. A VLM trained mostly on single-viewpoint images never learns this - ViewSpatial-Bench asks 5,712 questions where the correct answer depends on where the viewer stands.",
    "Step 1 of 6 - the idea: left/right depends on where you stand",
    function (g) {
      /* room, top-down */
      var room = CARD(g, 90, 130, 340, 280, C.line);
      TX(g, 90, 118, "Top-down view of one room", { "font-size": 14, fill: C.dim });
      /* furniture: bookshelf, window, sofa (toy coords x4, y x60 + offsets) */
      var shelf = S("rect", { x: 130, y: 160, width: 56, height: 26, rx: 4, fill: C.purple, opacity: 0.85 }, g);
      TX(g, 130, 152, "bookshelf", { "font-size": 13, fill: C.sub });
      var win = S("rect", { x: 250, y: 126, width: 80, height: 8, rx: 3, fill: C.blue }, g);
      TX(g, 336, 134, "window", { "font-size": 13, fill: C.sub });
      var sofa = S("rect", { x: 330, y: 300, width: 74, height: 34, rx: 8, fill: C.orange, opacity: 0.9 }, g);
      TX(g, 330, 292, "sofa", { "font-size": 13, fill: C.sub });
      /* viewer A: bottom-left, faces up */
      var vA = S("g", {}, g);
      S("circle", { cx: 150, cy: 380, r: 13, fill: C.teal }, vA);
      TX(vA, 138, 360, "you A", { "font-size": 13, "font-weight": 700, fill: C.teal });
      ARR(vA, 162, 370, 322, 322, C.teal, 2.5);
      /* viewer B: bottom-right, faces up */
      var vB = S("g", {}, g);
      S("circle", { cx: 390, cy: 380, r: 13, fill: C.red }, vB);
      TX(vB, 372, 360, "you B", { "font-size": 13, "font-weight": 700, fill: C.red });
      ARR(vB, 384, 368, 372, 340, C.red, 2.5);
      /* answers */
      var ansA = CARD(g, 480, 180, 400, 96, C.teal);
      var tA1 = TX(g, 500, 212, "From viewer A: \"the sofa is", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var tA2 = TX(g, 500, 238, "front-right of me\"", { "font-size": 17, "font-weight": 700, fill: C.teal });
      var tA3 = TX(g, 500, 262, "63.4 degrees off your facing direction", { "font-size": 13, fill: C.dim });
      var ansB = CARD(g, 480, 300, 400, 96, C.red);
      var tB1 = TX(g, 500, 332, "From viewer B: \"the sofa is", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var tB2 = TX(g, 500, 358, "front-left of me\"", { "font-size": 17, "font-weight": 700, fill: C.red });
      var tB3 = TX(g, 500, 382, "same room - opposite answer", { "font-size": 13, fill: C.dim });
      var note = TX(g, 480, 442, "Labels are defined relative to the viewer's head/body pose.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          op(room, ph(t, 0.02, 0.12)); op(shelf, ph(t, 0.06, 0.16)); op(win, ph(t, 0.06, 0.16)); op(sofa, ph(t, 0.06, 0.16));
          op(vA, ph(t, 0.14, 0.26)); op(vB, ph(t, 0.34, 0.46));
          op(ansA, ph(t, 0.24, 0.36)); op(tA1, ph(t, 0.26, 0.38)); op(tA2, ph(t, 0.26, 0.38)); op(tA3, ph(t, 0.30, 0.42));
          op(ansB, ph(t, 0.46, 0.58)); op(tB1, ph(t, 0.48, 0.60)); op(tB2, ph(t, 0.48, 0.60)); op(tB3, ph(t, 0.52, 0.64));
          op(note, ph(t, 0.66, 0.80));
        }
      };
    }
  );

  /* ---- Scene 2: pipeline - ScanNet max-coverage + COCO pose -> QA ---- */
  step(
    "Step 2: How the data is built. From ScanNet, frames are chosen to cover the whole room (max-coverage selection f* = argmax |V_k minus U|), giving camera viewpoints with full object metadata. From COCO, head and body pose give human gaze azimuth, wrapped into (-180, 180] degrees. Both are turned into question-answer pairs over 5 tasks and 18 direction categories.",
    "Step 2 of 6 - pipeline: camera views + human gaze become QA pairs",
    function (g) {
      /* branch 1: ScanNet */
      var b1 = CARD(g, 60, 130, 250, 90, C.blue);
      var b1t = TX(g, 80, 162, "ScanNet scenes", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 80, 188, "camera viewpoints,", { "font-size": 13, fill: C.sub });
      TX(g, 80, 206, "full 3D object metadata", { "font-size": 13, fill: C.sub });
      var b2 = CARD(g, 370, 130, 260, 90, C.blue);
      var b2t = TX(g, 390, 162, "Max-coverage pick", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 390, 188, "f* = argmax |V_k minus U|", { "font-size": 14, fill: C.teal });
      TX(g, 390, 206, "keep frames adding new views", { "font-size": 13, fill: C.sub });
      var a1 = ARR(g, 312, 175, 366, 175, C.blue, 3);
      /* branch 2: COCO */
      var b3 = CARD(g, 60, 250, 250, 90, C.purple);
      var b3t = TX(g, 80, 282, "COCO images", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 80, 308, "head + body pose,", { "font-size": 13, fill: C.sub });
      TX(g, 80, 326, "real human viewpoints", { "font-size": 13, fill: C.sub });
      var b4 = CARD(g, 370, 250, 260, 90, C.purple);
      var b4t = TX(g, 390, 282, "Gaze azimuth wrap", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 390, 308, "d = (az_head - az_body", { "font-size": 13, fill: C.teal });
      TX(g, 390, 326, "+ 540) mod 360 - 180", { "font-size": 13, fill: C.teal });
      var a2 = ARR(g, 312, 295, 366, 295, C.purple, 3);
      /* merge */
      var m = CARD(g, 690, 185, 210, 110, C.teal);
      var mt = TX(g, 710, 220, "QA pairs", { "font-size": 19, "font-weight": 800, fill: C.teal });
      TX(g, 710, 246, "5,712 questions", { "font-size": 14, fill: C.ink });
      TX(g, 710, 266, "5 tasks x 18 dirs", { "font-size": 14, fill: C.ink });
      TX(g, 710, 286, "1,338 scenes", { "font-size": 14, fill: C.dim });
      var a3 = ARR(g, 634, 195, 686, 222, C.blue, 3);
      var a4 = ARR(g, 634, 285, 686, 260, C.purple, 3);
      var foot = TX(g, 60, 400, "Hybrid: synthetic-but-real camera coverage (48.4%) balanced against human viewpoints (51.6%).", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          op(b1, ph(t, 0.02, 0.12)); op(b1t, ph(t, 0.02, 0.12)); op(a1, ph(t, 0.12, 0.22));
          op(b2, ph(t, 0.18, 0.30)); op(b2t, ph(t, 0.18, 0.30));
          op(b3, ph(t, 0.32, 0.42)); op(b3t, ph(t, 0.32, 0.42)); op(a2, ph(t, 0.42, 0.52));
          op(b4, ph(t, 0.48, 0.60)); op(b4t, ph(t, 0.48, 0.60));
          op(m, ph(t, 0.62, 0.74)); op(mt, ph(t, 0.62, 0.74)); op(a3, ph(t, 0.60, 0.70)); op(a4, ph(t, 0.60, 0.70));
          op(foot, ph(t, 0.76, 0.90));
        }
      };
    }
  );

  /* ---- Scene 3: the five tasks and the direction grid ---- */
  step(
    "Step 3: What is asked. Five tasks: object localization (which object at a direction), relative direction, distance estimation, route planning (order of turning toward objects) and object-relative direction. Directions span 18 categories - eight cardinal-ish angles plus diagonal, front/back and vertical variants - each with a ground-truth label computed from viewer pose, not guessed.",
    "Step 3 of 6 - 5 tasks over 18 direction categories",
    function (g) {
      TX(g, 60, 140, "Five spatial tasks", { "font-size": 18, "font-weight": 800, fill: C.ink });
      var tasks = [
        ["Object localization", "which object lies at direction d?", C.teal],
        ["Relative direction", "in which direction is object B from A?", C.blue],
        ["Distance estimation", "how far away is the target?", C.purple],
        ["Route planning", "in what order to turn and reach objects?", C.orange],
        ["Object rel. direction", "direction of B as seen from A", C.red]
      ];
      var chips = [], subs = [];
      for (var i = 0; i < tasks.length; i++) {
        var y = 160 + i * 52;
        chips.push(CARD(g, 60, y, 300, 42, tasks[i][2]));
        subs.push(TX(g, 78, y + 18, tasks[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink }));
        subs.push(TX(g, 78, y + 36, tasks[i][1], { "font-size": 12.5, fill: C.dim }));
      }
      /* direction wheel sketch: 8 spokes */
      var cx = 640, cy = 250, R = 95;
      var wheel = S("g", {}, g);
      S("circle", { cx: cx, cy: cy, r: R, fill: "none", stroke: C.line, "stroke-width": 1.5 }, wheel);
      var names = ["front", "front-right", "right", "back-right", "back", "back-left", "left", "front-left"];
      var dots = [];
      for (var k = 0; k < 8; k++) {
        var ang = -Math.PI / 2 + k * Math.PI / 4;
        var x2 = cx + R * Math.cos(ang), y2 = cy + R * Math.sin(ang);
        S("line", { x1: cx, y1: cy, x2: x2, y2: y2, stroke: C.grey, "stroke-width": 1 }, wheel);
        dots.push(S("circle", { cx: x2, cy: y2, r: 5, fill: C.teal }, wheel));
        dots.push(TX(wheel, x2 + 10 * Math.cos(ang) - 24, y2 + 10 * Math.sin(ang) + 5, names[k], { "font-size": 11.5, fill: C.sub }));
      }
      dots.push(S("circle", { cx: cx, cy: cy, r: 7, fill: C.ink }, wheel));
      var wt = TX(g, 560, 390, "8 horizontal categories (+ vertical variants = 18)", { "font-size": 14, fill: C.sub });
      var bal = TX(g, 560, 420, "camera views 48.4%  |  human views 51.6%", { "font-size": 14, "font-weight": 700, fill: C.orange });
      return {
        update: function (t) {
          for (var i = 0; i < chips.length; i++) {
            var p = ph(t, 0.05 + i * 0.06, 0.17 + i * 0.06);
            op(chips[Math.floor(i / 2)] , p); op(subs[i], p);
          }
          op(wheel, ph(t, 0.35, 0.55));
          dots.forEach(function (d, j) { op(d, ph(t, 0.45 + j * 0.02, 0.60 + j * 0.02)); });
          op(wt, ph(t, 0.68, 0.80)); op(bal, ph(t, 0.76, 0.88));
        }
      };
    }
  );
  /* ---- Scene 4: results - every model stumbles, MVSM soars ---- */
  step(
    "Step 4: The results. On ViewSpatial-Bench, models sit near chance. Random guessing scores 26.33; GPT-4o reaches 34.98 and Gemini 2.0 Flash 32.56; the strong open InternVL2.5-8B gets 43.24. Fine-tuned on the benchmark's training split, MVSM (Qwen2.5-VL-3B + perspective-aware training) jumps to 82.09 - evidence that the gap is viewpoint grounding, not vision.",
    "Step 4 of 6 - overall accuracy: state-of-the-art models hover near chance",
    function (g) {
      TX(g, 60, 150, "Overall accuracy on ViewSpatial-Bench (Table 2)", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var rows = [
        ["Random guess", 0.2633, "26.33", C.grey],
        ["Gemini 2.0 Flash", 0.3256, "32.56", C.grey],
        ["GPT-4o", 0.3498, "34.98", C.grey],
        ["InternVL2.5-8B", 0.4324, "43.24", C.grey],
        ["MVSM (fine-tuned 3B)", 0.8209, "82.09", C.teal]
      ];
      var bars = [], vals = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 175 + i * 46, r = rows[i], win = i === 4;
        labs.push(TX(g, 60, y + 16, r[0], { "font-size": 14.5, "font-weight": win ? 700 : 400, fill: win ? C.ink : C.sub }));
        bars.push(BAR(g, 320, y, 420, 21, r[3]));
        vals.push(TX(g, 320 + 420 * r[1] + 10, y + 16, r[2], { "font-size": 14.5, "font-weight": 700, fill: r[3] === C.grey ? C.sub : r[3] }));
      }
      var note = TX(g, 60, 430, "The backbone Qwen2.5-VL-3B alone scores 35.85 - fine-tuning alone adds +46.24.", { "font-size": 15, "font-weight": 700, fill: C.orange });
      return {
        update: function (t) {
          rows.forEach(function (r, i) {
            var p = ph(t, 0.08 + i * 0.10, 0.28 + i * 0.10);
            bars[i].set(r[1] * p);
            op(vals[i], ph(t, 0.24 + i * 0.10, 0.38 + i * 0.10));
            op(labs[i], ph(t, 0.06 + i * 0.10, 0.18 + i * 0.10));
          });
          op(note, ph(t, 0.72, 0.88));
        }
      };
    }
  );

  /* ---- Scene 5: transfer - biggest gains on the hardest tasks ---- */
  step(
    "Step 5: Where fine-tuning helps most. Route planning - ordering turns to reach objects - improves from 21.90 to 31.44 (+9.54), the largest jump, while object-relative direction barely moves (46.00 to 46.93, +0.93). Multi-perspective training transfers to related spatial benchmarks too: the skill is compositional reasoning about viewpoint, not memorizing answers.",
    "Step 5 of 6 - transfer: +9.54 on route planning, the hardest task",
    function (g) {
      TX(g, 60, 150, "Backbone vs MVSM on two tasks (Table 3 excerpt)", { "font-size": 17, "font-weight": 800, fill: C.ink });
      /* Route planning */
      TX(g, 60, 200, "Route Planning", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var r1 = BAR(g, 60, 212, 300, 20, C.grey);
      var r1v = TX(g, 170, 228, "21.90", { "font-size": 14, fill: C.sub });
      var r2 = BAR(g, 60, 244, 300, 20, C.teal);
      var r2v = TX(g, 170, 260, "31.44  (+9.54)", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var d1 = TX(g, 60, 300, "ordering turns toward objects", { "font-size": 13, fill: C.dim });
      /* Object rel direction */
      TX(g, 520, 200, "Object Rel. Direction", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var o1 = BAR(g, 520, 212, 300, 20, C.grey);
      var o1v = TX(g, 670, 228, "46.00", { "font-size": 14, fill: C.sub });
      var o2 = BAR(g, 520, 244, 300, 20, C.blue);
      var o2v = TX(g, 670, 260, "46.93  (+0.93)", { "font-size": 14, "font-weight": 700, fill: C.blue });
      var d2 = TX(g, 520, 300, "already easier - little headroom", { "font-size": 13, fill: C.dim });
      var take = TX(g, 60, 380, "Gains concentrate where viewpoint composition is hardest; ~43K samples, 8.5 GPU-hours.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          r1.set(0.2190 * ph(t, 0.05, 0.20)); o1.set(0.4600 * ph(t, 0.15, 0.30));
          op(r1v, ph(t, 0.18, 0.30)); op(o1v, ph(t, 0.28, 0.40)); op(d1, ph(t, 0.20, 0.32)); op(d2, ph(t, 0.30, 0.42));
          r2.set(0.3144 * ph(t, 0.35, 0.55)); o2.set(0.4693 * ph(t, 0.45, 0.65));
          op(r2v, ph(t, 0.52, 0.64)); op(o2v, ph(t, 0.62, 0.74));
          op(take, ph(t, 0.75, 0.90));
        }
      };
    }
  );

  /* ---- Scene 6: headline ---- */
  step(
    "Step 6: The headline. Perspective-aware fine-tuning lifts Qwen2.5-VL-3B from 35.85 to 82.09 overall - a +46.24 jump that no amount of prompting closed. ViewSpatial-Bench shows frontier VLMs still fail at viewpoint-relative space, and that the fix is training on multi-perspective data, not bigger models.",
    "Step 6 of 6 - headline: +46.24 from perspective-aware fine-tuning",
    function (g) {
      var big = TX(g, 480, 230, "+46.24", { "font-size": 92, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var sub1 = TX(g, 480, 280, "MVSM 82.09  vs  frozen backbone 35.85", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var sub2 = TX(g, 480, 316, "perspective-aware fine-tuning: ~43K samples, 8.5 GPU-hours on 4x A100", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var sub3 = TX(g, 480, 352, "GPT-4o: 34.98.  The gap is viewpoint grounding - and it is trainable.", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      var line = S("line", { x1: 300, y1: 386, x2: 660, y2: 386, stroke: C.line, "stroke-width": 1 }, g);
      var cite = TX(g, 480, 414, "ViewSpatial-Bench: 5,712 QA | 1,338 scenes | 5 tasks | 18 direction categories", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var p = ph(t, 0.05, 0.30);
          op(big, p); big.setAttribute("font-size", (60 + 32 * p).toFixed(1));
          op(sub1, ph(t, 0.25, 0.45)); op(sub2, ph(t, 0.40, 0.60)); op(sub3, ph(t, 0.55, 0.75));
          op(line, ph(t, 0.65, 0.80)); op(cite, ph(t, 0.72, 0.88));
        }
      };
    }
  );

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ViewSpatial-Bench: spatial QA from any view", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "1,338 scenes x 5 tasks x 18 direction categories - every viewpoint tells a different spatial story.", { "font-size": 17, fill: C.sub });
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