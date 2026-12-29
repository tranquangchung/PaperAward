/* SFT Memorizes, RL Generalizes (ICML 2025, arXiv 2501.17161) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sft-rl-icml2025.js"></script>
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
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a grouped bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, typeof val === "number" ? val.toFixed(1) : String(val), { "font-size": 11.5, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }

  /* ============ scene 1 — propose / check / revise ============ */
  step("The model proposes an answer; a verifier checks only the final outcome. A correct formula earns +10, a wrong calculation costs -1, an illegal number -5. The answer and verdict are appended to the prompt, and the model revises — this propose-check-revise loop is the entire RL training signal.",
    "Figures 2 & 11: the verifier scores the final answer; its verdict joins the next prompt.",
    function (g) {
      var a1 = TX(g, 70, 140, "RL training loop on one task: reach 24 with four cards", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
      /* policy box */
      var pol = box(g, 70, 190, 200, 92, "Policy \u03c0\nLlama-3.2-Vision-11B", C.blue, 14);
      /* verifier box */
      var ver = box(g, 390, 190, 190, 92, "Verifier VER\nchecks final answer", C.teal, 14);
      /* prompt box */
      var prg = box(g, 390, 360, 190, 86, "Next prompt\nanswer + verdict\nappended", C.orange, 13);
      var arPV = arrow(g, 270, 236, 384, 236, C.sub);
      var labPV = TX(g, 327, 222, "answer v_out", { "font-size": 12.5, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var labPV2 = TX(g, 327, 258, "\u201c(1+6)\u00d73+13=24\u201d", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var arVR = arrow(g, 485, 282, 485, 354, C.red);
      var labVR = TX(g, 596, 312, "r_t = \u22121", { "font-size": 13.5, "font-weight": 700, fill: C.red, opacity: 0 });
      var labVR2 = TX(g, 596, 332, "\u201cformula is incorrect\u201d", { "font-size": 12, fill: C.dim, opacity: 0 });
      var arL1 = arrow(g, 390, 403, 170, 403, C.orange);
      var arL2 = arrow(g, 170, 403, 170, 288, C.orange);
      var labLoop = TX(g, 170, 430, "revise (repeat until target 24)", { "font-size": 12.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      /* reward table */
      var rtT = TX(g, 660, 168, "Reward table (Figure 2)", { "font-size": 14.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      var rows = [
        ["+10", "correct final formula", C.teal],
        ["\u22121", "one wrong calculation", C.red],
        ["\u22125", "illegal number", C.orange]
      ];
      var rowEls = [];
      for (var i = 0; i < 3; i++) {
        var y = 204 + i * 44;
        var rc = S("rect", { x: 660, y: y - 20, width: 230, height: 34, rx: 6, fill: "#131a22", stroke: C.line, opacity: 0 }, g);
        var v1 = TX(g, 672, y + 3, rows[i][0], { "font-size": 15, "font-weight": 800, fill: rows[i][2], opacity: 0 });
        var v2 = TX(g, 716, y + 3, rows[i][1], { "font-size": 12.5, fill: C.sub, opacity: 0 });
        rowEls.push([rc, v1, v2]);
      }
      var rtNote = TX(g, 660, 350, "Outcome reward only \u2014 nothing on style.", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      var rtEx = TX(g, 660, 372, "Cards A, 3, K, 6  \u2192  numbers 1, 3, 13, 6", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          show(a1, ease(t * 8));
          show(pol, ease(t * 8 - 0.5));
          show(arPV.concat(labPV, labPV2), ease(t * 8 - 1.5));
          show(ver, ease(t * 8 - 2));
          show(arVR, ease(t * 8 - 3));
          show([labVR, labVR2], ease(t * 8 - 3.4));
          show(prg, ease(t * 8 - 3.8));
          show(rtT, ease(t * 8 - 4.4));
          for (var i = 0; i < 3; i++) show(rowEls[i], ease(t * 8 - 4.8 - i * 0.5));
          show([rtNote, rtEx], ease(t * 8 - 6.2));
          show([arL1, arL2, labLoop], ease(t * 8 - 6.6));
        }
      };
    });

  /* ============ scene 2 — two tasks, one rule each ============ */
  step("GeneralPoints: reach 24 with four cards, trained with J,Q,K all counted as 10. V-IRL: navigate 1000 NYC routes using 8 absolute compass directions. The vision variants swap black card suits for red and New York for nine other cities.",
    "Two tasks, each trained under a single rule — changing the rule or the visuals is the test.",
    function (g) {
      var h1 = TX(g, 70, 142, "GeneralPoints \u2014 text", { "font-size": 16.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      var p1 = S("rect", { x: 70, y: 156, width: 400, height: 210, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g);
      var cards = ["A", "3", "K", "6"];
      var cardEls = [];
      for (var i = 0; i < 4; i++) {
        var cx = 100 + i * 78;
        var cr = S("rect", { x: cx, y: 176, width: 58, height: 70, rx: 6, fill: "#0e1217", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
        var ct = TX(g, cx + 29, 218, cards[i], { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        cardEls.push([cr, ct]);
      }
      var goal = TX(g, 420, 218, "= 24 ?", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var r1 = TX(g, 100, 286, "Train rule:  J, Q, K = 10", { "font-size": 13.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      var r2 = TX(g, 100, 312, "Unseen rules:  J, Q, K = 11, 12 or 13", { "font-size": 13, fill: C.red, opacity: 0 });
      var r3 = TX(g, 100, 338, "GP-VL: same game on card images", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var h2 = TX(g, 510, 142, "V-IRL \u2014 navigation", { "font-size": 16.5, "font-weight": 700, fill: C.blue, opacity: 0 });
      var p2 = S("rect", { x: 510, y: 156, width: 400, height: 210, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g);
      /* mini street grid */
      var grid = [];
      for (var a = 0; a < 4; a++) grid.push(S("line", { x1: 540, y1: 180 + a * 26, x2: 700, y2: 180 + a * 26, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      for (var b = 0; b < 6; b++) grid.push(S("line", { x1: 540 + b * 32, y1: 180, x2: 540 + b * 32, y2: 258, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      var route = S("polyline", { points: "540,258 540,206 604,206 604,180 668,180 668,232", fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-linejoin": "round", opacity: 0 }, g);
      var dot = S("circle", { cx: 540, cy: 258, r: 5, fill: C.orange, opacity: 0 }, g);
      var r4 = TX(g, 726, 190, "Train: 1000 NYC routes", { "font-size": 13, fill: C.sub, opacity: 0 });
      var r5 = TX(g, 726, 214, "8 absolute directions", { "font-size": 13, "font-weight": 700, fill: C.blue, opacity: 0 });
      var r6 = TX(g, 726, 236, "(N, NE, E, \u2026)", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      var r7 = TX(g, 540, 290, "Unseen rule: relative left / right turns (\u00b145\u00b0, \u00b190\u00b0)", { "font-size": 13, fill: C.red, opacity: 0 });
      var r8 = TX(g, 540, 316, "V-IRL-VL: train NYC \u2192 18 routes, 9 cities", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var strip = TX(g, 70, 420, "Vision test:  GP-VL black suits \u2192 red suits  \u00b7  V-IRL-VL New York \u2192 nine cities (Milan, Lagos, San Francisco\u2026)", { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      var strip2 = TX(g, 70, 448, "One rule per task on purpose \u2014 so in-distribution vs out-of-distribution success is directly measurable.", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          show([h1, p1], ease(t * 7));
          for (var i = 0; i < 4; i++) show(cardEls[i], ease(t * 7 - 0.8 - i * 0.35));
          show(goal, ease(t * 7 - 2.2));
          show([r1, r2, r3], ease(t * 7 - 2.8));
          show([h2, p2], ease(t * 7 - 3.2));
          show(grid, ease(t * 7 - 3.6));
          show(route, ease(t * 7 - 4));
          show(dot, ease(t * 7 - 4.4));
          show([r4, r5, r6, r7, r8], ease(t * 7 - 4.8));
          show([strip, strip2], ease(t * 7 - 5.6));
        }
      };
    });

  /* ============ scene 3 — scaling SFT and RL compute ============ */
  step("SFT and RL are each scaled with compute (GFLOPs) on the same single rule. In-distribution both improve — but SFT never catches RL on GP-VL, even after ten extra hyperparameter experiments.",
    "Figures 5 & 10: SFT and RL compute scaled separately on one rule; curves here are schematic.",
    function (g) {
      var tt = TX(g, 70, 140, "Scale both methods with compute — compare fairly", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
      /* axes */
      var ax = S("line", { x1: 150, y1: 400, x2: 880, y2: 400, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var ay = S("line", { x1: 150, y1: 400, x2: 150, y2: 170, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var xl = TX(g, 515, 434, "training compute (GFLOPs)", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var yl = TX(g, 160, 162, "success rate \u2191", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      /* curves: SFT saturates lower, RL keeps climbing */
      function mkCurve(pts, col) {
        var p = S("polyline", { points: "", fill: "none", stroke: col, "stroke-width": 3, "stroke-linejoin": "round", opacity: 0 }, g);
        return [p, function (e) {
          var k = Math.max(1, Math.round(e * pts.length));
          p.setAttribute("points", pts.slice(0, k).join(" "));
        }];
      }
      var sftPts = [], rlPts = [];
      for (var i = 0; i <= 12; i++) {
        var x = 150 + i * 60;
        sftPts.push(x + "," + (392 - 128 * (1 - Math.exp(-0.42 * i))));
        rlPts.push(x + "," + (392 - 210 * (1 - Math.exp(-0.24 * i))));
      }
      var sft = mkCurve(sftPts, C.orange), rl = mkCurve(rlPts, C.teal);
      var lSft = TX(g, 810, 250, "SFT", { "font-size": 14.5, "font-weight": 800, fill: C.orange, opacity: 0 });
      var lRl = TX(g, 830, 182, "RL", { "font-size": 14.5, "font-weight": 800, fill: C.teal, opacity: 0 });
      var c1 = box(g, 190, 446, 300, 44, "Same rule, same model\ncompute is the only knob", C.sub, 12);
      var c2 = box(g, 520, 446, 370, 44, "SFT never catches RL in-distribution on GP-VL\nten extra hyperparameter runs still failed", C.red, 12);
      return {
        update: function (t) {
          show(tt, ease(t * 8));
          show([ax, ay, xl, yl], ease(t * 8 - 0.6));
          show(sft[0], 1); sft[1](ease(t * 8 - 1.4));
          show(rl[0], 1); rl[1](ease(t * 8 - 1.4));
          show(lSft, ease(t * 8 - 3.2));
          show(lRl, ease(t * 8 - 3.6));
          show(c1, ease(t * 8 - 4.2));
          show(c2, ease(t * 8 - 5.4));
        }
      };
    });

  /* ============ scene 4 — rule-OOD bars (Figure 6) ============ */
  step("Rule-OOD test: train on one rule, then change it. SFT loses 5.6 to 79.5 points; RL gains 3.0 to 11.0. V-IRL-L is the extreme: 80.8 drops to 1.3 with SFT but climbs to 91.8 with RL.",
    "Figure 6: success rate (%) on unseen rules — SFT collapses, RL improves.",
    function (g) {
      var tt = TX(g, 70, 138, "Train one rule \u2192 test a new rule  (success %)", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
      /* legend */
      var leg = [];
      var legItems = [["base", C.dim], ["+ SFT", C.red], ["+ RL", C.teal]];
      for (var i = 0; i < 3; i++) {
        var lx = 660 + i * 84;
        leg.push(S("rect", { x: lx, y: 126, width: 14, height: 14, rx: 3, fill: legItems[i][1], opacity: 0 }, g));
        leg.push(TX(g, lx + 20, 138, legItems[i][0], { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      }
      var groups = [
        ["GP-L", 11.5, 3.4, 15.0],
        ["V-IRL-L", 80.8, 1.3, 91.8],
        ["GP-VL", 11.2, 5.6, 14.2],
        ["V-IRL-VL", 35.7, 2.5, 45.0]
      ];
      var baseY = 420, maxH = 250, bw = 40, gap = 12;
      var bars = [], labs = [];
      for (var gi = 0; gi < 4; gi++) {
        var cx = 165 + gi * 220, x0 = cx - (3 * bw + 2 * gap) / 2;
        for (var b = 0; b < 3; b++) {
          bars.push(bar(g, x0 + b * (bw + gap), baseY, bw, [C.dim, C.red, C.teal][b], groups[gi][b + 1], 100, maxH));
        }
        labs.push(TX(g, cx, 444, groups[gi][0], { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      var sum = TX(g, 480, 476, "SFT: \u22125.6 to \u221279.5 pts        RL: +3.0 to +11.0 pts", { "font-size": 14.5, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(tt, ease(t * 8));
          show(leg, ease(t * 8 - 0.4));
          for (var i = 0; i < bars.length; i++) {
            var d = 1.0 + Math.floor(i / 3) * 1.1 + (i % 3) * 0.35;
            show(bars[i].rect, ease(t * 7 - d));
            show(bars[i].val, ease(t * 7 - d - 0.5));
            bars[i].set(clamp(t * 7 - d - 0.5, 0, 1));
          }
          for (var j = 0; j < 4; j++) show(labs[j], ease(t * 7 - 1.2 - j * 1.1));
          show(sum, ease(t * 7 - 5.8));
        }
      };
    });

  /* ============ scene 5 — visual-OOD bars (Figure 7) ============ */
  step("Visual-OOD test: perception changes, rules don't. RL lifts GP-VL to 41.2 and V-IRL-VL to 77.8 (+61.1 over base) — and end-to-end RL beats the two-stage SOTA on the VLN mini benchmark, 44.0 to 77.8.",
    "Figure 7: success rate (%) on unseen visuals — RL transfers to red suits and nine cities.",
    function (g) {
      var tt = TX(g, 70, 138, "Same rules \u2192 new visuals  (success %)", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
      var leg = [];
      var legItems = [["base", C.dim], ["+ SFT", C.red], ["+ RL", C.teal], ["SOTA", C.blue]];
      for (var i = 0; i < 4; i++) {
        var lx = 620 + i * 76;
        leg.push(S("rect", { x: lx, y: 126, width: 14, height: 14, rx: 3, fill: legItems[i][1], opacity: 0 }, g));
        leg.push(TX(g, lx + 20, 138, legItems[i][0], { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      }
      var baseY = 420, maxH = 250, bw = 46, gap = 14;
      var bars = [], labs = [];
      /* G1, G2: three bars each */
      var g12 = [["GP-VL  (red suits)", 23.6, 13.7, 41.2, [C.dim, C.red, C.teal]],
                 ["V-IRL-VL  (9 cities)", 16.7, 11.1, 77.8, [C.dim, C.red, C.teal]]];
      for (var gi = 0; gi < 2; gi++) {
        var cx = 200 + gi * 290, x0 = cx - (3 * bw + 2 * gap) / 2;
        for (var b = 0; b < 3; b++) bars.push(bar(g, x0 + b * (bw + gap), baseY, bw, g12[gi][4][b], g12[gi][b + 1], 100, maxH));
        labs.push(TX(g, cx, 444, g12[gi][0], { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      /* G3: two bars — two-stage SOTA vs end-to-end RL */
      var cx3 = 790, x3 = cx3 - (2 * bw + gap) / 2;
      bars.push(bar(g, x3, baseY, bw, C.blue, 44.0, 100, maxH));
      bars.push(bar(g, x3 + bw + gap, baseY, bw, C.teal, 77.8, 100, maxH));
      labs.push(TX(g, cx3, 444, "V-IRL mini (VLN)", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var note3 = TX(g, cx3, 168, "end-to-end RL beats", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var note3b = TX(g, cx3, 184, "two-stage pipeline", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var sum = TX(g, 480, 476, "Recognition improves too: RL scaling lifts visual accuracy as a byproduct (Figure 8)", { "font-size": 13.5, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(tt, ease(t * 8));
          show(leg, ease(t * 8 - 0.4));
          for (var i = 0; i < bars.length; i++) {
            var grp = Math.min(2, Math.floor(i / 3));
            var d = 1.0 + grp * 1.2 + (i % 3) * 0.35;
            show(bars[i].rect, ease(t * 7 - d));
            show(bars[i].val, ease(t * 7 - d - 0.5));
            bars[i].set(clamp(t * 7 - d - 0.5, 0, 1));
          }
          for (var j = 0; j < 3; j++) show(labs[j], ease(t * 7 - 1.3 - j * 1.2));
          show([note3, note3b], ease(t * 7 - 4.4));
          show(sum, ease(t * 7 - 5.8));
        }
      };
    });

  /* ============ scene 6 — punchline ============ */
  step("The headline: on rule shifts, SFT memorizes and RL generalizes; on visual shifts, RL transfers to red suits and nine cities. And SFT is not optional — RL without the format taught by SFT never improves at all.",
    "ICML 2025 \u00b7 arXiv 2501.17161 \u2014 SFT teaches format; RL teaches transferable skill.",
    function (g) {
      var big = TX(g, 480, 170, "SFT memorizes. RL generalizes.", { "font-size": 38, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var big2 = TX(g, 480, 204, "Outcome rewards + sequential revision \u2192 skills that survive rule and visual change", { "font-size": 15.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var c1 = box(g, 60, 240, 264, 150, "RULE-OOD \u00b7 FIG 6\nRL   +3.0 \u2026 +11.0 pts\nSFT  \u22125.6 \u2026 \u221279.5 pts", C.teal, 14);
      var c2 = box(g, 348, 240, 264, 150, "VISUAL-OOD \u00b7 FIG 7\nV-IRL-VL  11.1 \u2192 77.8\n+61.1 pts with RL", C.blue, 14);
      var c3 = box(g, 636, 240, 264, 150, "PIPELINE \u00b7 FIG 9\nSFT first is mandatory\nRL w/o SFT: no gains", C.orange, 14);
      var tail = TX(g, 480, 442, "Division of labor: SFT teaches the answer format, RL teaches the transferable skill.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(big, ease(t * 8));
          show(big2, ease(t * 8 - 0.8));
          show(c1, ease(t * 8 - 2.0));
          show(c2, ease(t * 8 - 2.8));
          show(c3, ease(t * 8 - 3.6));
          show(tail, ease(t * 8 - 5.2));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SFT Memorizes, RL Generalizes", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Same compute, same single rule: outcome-reward RL transfers; SFT memorizes the training rule.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();