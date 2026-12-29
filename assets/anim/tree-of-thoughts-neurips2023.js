/* assets/anim/tree-of-thoughts-neurips2023.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/dpr-emnlp2020.js (word2vec/glove/longformer lineage).
 * Usage: <script src="assets/anim/tree-of-thoughts-neurips2023.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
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
  /* rounded chip with centered text; returns the chip rect */
  function chip(g, x, y, w, h, fill, stroke, label, lsize, lcol) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: fill, stroke: stroke || C.line }, g);
    TX(g, x + w / 2, y + h / 2 + (lsize || 14) * 0.36, label, {
      "font-size": lsize || 14, fill: lcol || C.ink, "text-anchor": "middle", "font-weight": 700
    });
    return r;
  }

  /* ================= scene 1 — one chain of thought dies early ================= */
  step(
    "Game of 24: make 24 from 4, 9, 10, 13, each used once, + − × ÷. GPT-4's chain of thought writes one left-to-right chain: 4+9=13, 13+10=23, 23+13=36 — wrong, and nothing revisits it. ~60% of samples are already impossible after the first step; success: 4.0%.",
    "CoT commits to one chain: a wrong turn at step 1 dooms steps 2–3 (success 4.0%, GPT-4)",
    function (g) {
      TX(g, 60, 126, "GAME OF 24 — make 24 from", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var nums = ["4", "9", "10", "13"];
      for (var i = 0; i < 4; i++) chip(g, 60 + i * 74, 140, 58, 36, "#16202b", C.line, nums[i], 18, C.ink);
      TX(g, 60, 208, "ONE CHAIN OF THOUGHT (autoregressive, no lookahead)", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var steps1 = ["4 + 9 = 13", "13 + 10 = 23", "23 + 13 = 36"];
      var boxes = [];
      for (i = 0; i < 3; i++) boxes.push(chip(g, 60 + i * 290, 224, 240, 44, "#121a24", C.line, steps1[i], 19, C.ink));
      arrow(g, 306, 246, 344, 246, C.gray);
      arrow(g, 596, 246, 634, 246, C.gray);
      var x1 = TX(g, 690, 302, "✗ 36 ≠ 24 — dead end", { "font-size": 19, fill: C.red, "font-weight": 800 });
      var note = TX(g, 60, 316, "no way back: the decoder cannot undo “4 + 9” and try “13 − 9” instead", { "font-size": 15, fill: C.sub });
      var note2 = TX(g, 60, 344, "error analysis: ~60% of CoT samples are impossible after the first equation", { "font-size": 15, fill: C.red });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "CoT success, Game of 24 (GPT-4)" },
        { x: 480, c: C.orange, label: "CoT samples dead after step 1" },
        { x: 780, c: C.blue, label: "chance to revise a step" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var f = clamp(e * 3 - i, 0, 1);
            boxes[i].setAttribute("opacity", 0.25 + 0.75 * f);
            boxes[i].setAttribute("stroke", i === 2 && f > 0.9 ? C.red : C.line);
          }
          x1.setAttribute("opacity", clamp(e * 3 - 2.4, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 0.5, 0, 1));
          note2.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
          ctr.set([e > 0.5 ? "4.0%" : "—", e > 0.7 ? "~60%" : "—", e > 0.85 ? "0" : "—"]);
        }
      };
    });

  /* ================= scene 2 — generator proposes k thoughts ================= */
  step(
    "ToT rewrites the problem as a tree: a thought is one coherent step — here one equation line — and the solution is a path of T = 3 thoughts. One propose prompt writes k = 5 different next thoughts in a single generation: fresh starts for every branch.",
    "one thought = one equation line; a propose prompt writes 5 distinct next steps in one generation",
    function (g) {
      TX(g, 60, 126, "THOUGHT DECOMPOSITION — one thought = one equation line, T = 3 steps", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      chip(g, 140, 140, 200, 40, "#12233b", C.blue, "root  s = [x]", 16, C.ink);
      arrow(g, 232, 182, 222, 220, C.teal, "3 3");
      TX(g, 400, 166, "GENERATOR  G(p, s, k)  —  propose prompt, k = 5", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var cands = ["13 − 9 = 4", "4 + 9 = 13", "10 + 13 = 23", "9 − 4 = 5", "10 − 4 = 6"];
      var rows = [], i;
      for (i = 0; i < 5; i++) {
        var y = 224 + i * 36;
        rows.push(chip(g, 120, y, 200, 30, "#121a24", C.line, cands[i], 15, C.ink));
        arrow(g, 324, y + 15, 372, y + 15, C.gray);
        TX(g, 384, y + 21, "state: " + ["{4, 4, 10}", "{13, 10, 13}", "{4, 9, 23}", "{5, 10, 13}", "{6, 9, 13}"][i], { "font-size": 13, fill: C.sub });
      }
      TX(g, 620, 208, "WHY A TREE?", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      TX(g, 620, 236, "a chain is one path; a tree keeps", { "font-size": 14, fill: C.sub });
      TX(g, 620, 258, "many paths alive at once.", { "font-size": 14, fill: C.sub });
      TX(g, 620, 296, "If one first equation is dead,", { "font-size": 14, fill: C.sub });
      TX(g, 620, 318, "another branch can still win.", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "candidate thoughts (k)" },
        { x: 480, c: C.blue, label: "thought steps to the goal (T)" },
        { x: 780, c: C.orange, label: "propose prompts per level" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 5; i++) rows[i].setAttribute("opacity", clamp(e * 5 - i, 0, 1) * 0.75 + 0.25);
          ctr.set([e > 0.5 ? "5" : "—", e > 0.7 ? "3" : "—", e > 0.88 ? "1" : "—"]);
        }
      };
    });

  /* ================= scene 3 — evaluator: value prompt ================= */
  step(
    "The heuristic is also a prompt. A value prompt reasons about one state — can anything built from {4, 4, 10} reach 24? — and answers sure / maybe / impossible. Values are sampled 3 times per thought so one bad judgment cannot kill a live branch.",
    "evaluator = value prompt: sure / maybe / impossible, sampled 3× per thought — no training",
    function (g) {
      TX(g, 60, 126, "STATE EVALUATOR  V(p, s)  —  VALUE PROMPT", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 60, 158, "state {4, 4, 10}", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 186, "“with 4, 4 and 10 left, (10 − 4) × 4 = 24”", { "font-size": 14, fill: C.sub });
      var v1 = chip(g, 470, 140, 130, 36, "#122a24", C.teal, "sure", 17, C.teal);
      TX(g, 620, 164, "← a live branch: keep it", { "font-size": 14, fill: C.sub });
      TX(g, 60, 240, "state {4, 9, 23}", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 268, "“23 + 4 = 27, 23 − 4 = 19, 23 × 9 = 207 … no way to 24”", { "font-size": 14, fill: C.sub });
      var v2 = chip(g, 470, 222, 130, 36, "#2a1220", C.red, "impossible", 15, C.red);
      TX(g, 620, 246, "← prune: spend no more calls here", { "font-size": 14, fill: C.sub });
      TX(g, 60, 322, "value need not be perfect — only approximately useful;", { "font-size": 15, fill: C.sub });
      TX(g, 60, 346, "commonsense + a few lookahead simulations, all inside the prompt", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "value samples per thought" },
        { x: 480, c: C.orange, label: "verdict classes" },
        { x: 780, c: C.blue, label: "training needed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          v1.setAttribute("opacity", clamp(e * 2 - 0.2, 0, 1));
          v2.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          ctr.set([e > 0.4 ? "3" : "—", e > 0.65 ? "3" : "—", e > 0.85 ? "0" : "—"]);
        }
      };
    });

  /* ================= scene 4 — BFS over the tree ================= */
  step(
    "Breadth-first search expands the whole frontier, then keeps the b = 5 highest-value states for the next round — depth ≤ 3 for Game of 24. Dead ends gray out; the surviving branch reaches 24: 74% of hard games solved.",
    "BFS: expand frontier → keep best b = 5 → repeat; Game of 24 solved 74% of the time",
    function (g) {
      TX(g, 60, 122, "BREADTH-FIRST SEARCH — frontier → keep b = 5 → repeat (T ≤ 3)", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var lvl = [160, 240, 320];
      var xs = [[480], [200, 340, 480, 620, 760], [130, 270, 410, 550, 690, 830]];
      var alive = [[], [], []];
      var keep = [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [1, 3, 4]];
      var nodes = [], i, j;
      var root = chip(g, 420, 140, 120, 34, "#12233b", C.blue, "[4,9,10,13]", 15, C.ink);
      nodes.push(root);
      for (i = 0; i < 3; i++) {
        for (j = 0; j < xs[i].length; j++) {
          var isKeep = keep[i].indexOf(j) >= 0;
          var won = i === 2 && j === 1;
          alive[i].push(dot(g, xs[i][j], lvl[i] + 16, 9, isKeep ? (won ? C.teal : C.blue) : C.gray));
        }
      }
      for (i = 0; i < 5; i++) arrow(g, 480, 176, xs[1][i], lvl[1], C.gray);
      for (i = 0; i < 6; i++) arrow(g, xs[1][Math.min(4, Math.floor(i * 5 / 6))], lvl[1] + 24, xs[2][i], lvl[2], C.gray);
      var win = TX(g, 270, 368, "= 24 ✓", { "font-size": 17, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 60, 384, "gray = pruned by the evaluator · blue = kept · teal = solution path", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "states kept per level (b)" },
        { x: 480, c: C.teal, label: "Game of 24 solved (ToT)" },
        { x: 780, c: C.orange, label: "depth (equation steps)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i, j;
          for (i = 0; i < 3; i++)
            for (j = 0; j < alive[i].length; j++) {
              var f = clamp(e * 3.4 - i - j * 0.05, 0, 1);
              alive[i][j].setAttribute("opacity", 0.15 + 0.85 * f);
            }
          win.setAttribute("opacity", clamp(e * 3 - 2.4, 0, 1));
          ctr.set([e > 0.4 ? "5" : "—", e > 0.7 ? "74%" : "—", e > 0.88 ? "3" : "—"]);
        }
      };
    });

  /* ================= scene 5 — DFS over mini crosswords ================= */
  step(
    "Crosswords are deep, so ToT switches to depth-first search: dive into the most promising word, and when the evaluator says a remaining clue can't fit, prune the subtree and backtrack to the parent. Games solved jump from 1% (CoT) to 20%.",
    "DFS: dive, prune impossible states, backtrack — crossword games solved 1% → 20%",
    function (g) {
      TX(g, 60, 122, "MINI CROSSWORDS (5×5, GooBix)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var cell = 30, gx = 70, gy = 146, i;
      var on = [[0, 0], [1, 0], [2, 0], [3, 0], [0, 2], [1, 2]];
      var letters = { "0,0": "C", "1,0": "A", "2,0": "T", "3,0": "S", "0,2": "A", "1,2": "R" };
      for (var c = 0; c < 5; c++) {
        for (var r = 0; r < 5; r++) {
          var isOn = false;
          for (i = 0; i < on.length; i++) if (on[i][0] === c && on[i][1] === r) isOn = true;
          var rc = document.createElementNS(NS, "rect");
          rc.setAttribute("x", gx + c * cell); rc.setAttribute("y", gy + r * cell);
          rc.setAttribute("width", cell - 3); rc.setAttribute("height", cell - 3);
          rc.setAttribute("rx", 3);
          rc.setAttribute("fill", isOn ? "#122a24" : "#16202b");
          rc.setAttribute("stroke", isOn ? C.teal : C.line);
          g.appendChild(rc);
          if (isOn) TX(g, gx + c * cell + 13, gy + r * cell + 20, letters[c + "," + r], { "font-size": 15, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
        }
      }
      TX(g, gx, gy + 5 * cell + 22, "each thought = one word; never overwrite a filled letter", { "font-size": 13, fill: C.dim });
      var sx = 420;
      TX(g, sx, 122, "DEPTH-FIRST SEARCH STACK", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var st = ["word 1: CAST ✓", "word 2: ARK ✓", "word 3: ? — clue won't fit"];
      var srects = [];
      for (i = 0; i < 3; i++)
        srects.push(chip(g, sx, 140 + i * 46, 260, 36, i === 2 ? "#2a1220" : "#121a24", i === 2 ? C.red : C.line, st[i], 15, i === 2 ? C.red : C.ink));
      arrow(g, sx + 130, 178, sx + 130, 184, C.gray);
      arrow(g, sx + 130, 224, sx + 130, 230, C.gray);
      var prune = TX(g, sx + 130, 292, "prune ✂", { "font-size": 14, fill: C.red, "font-weight": 700, "text-anchor": "middle" });
      var bt = arrow(g, sx + 296, 226, sx + 296, 164, C.orange);
      var btl = TX(g, sx + 310, 200, "backtrack → parent's next word", { "font-size": 13, fill: C.orange });
      TX(g, 470, 322, "pruner isn't perfect: GooBix's rare", { "font-size": 14, fill: C.sub });
      TX(g, 470, 344, "“agend” got cut — no-prune run found 4/20", { "font-size": 14, fill: C.sub });
      TX(g, 60, 384, "DFS capped at 100 visited states · ≤ 10 word thoughts per game", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "games solved, ToT (20 test games)" },
        { x: 480, c: C.gray, label: "games solved, CoT" },
        { x: 780, c: C.orange, label: "word letters correct, ToT" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) srects[i].setAttribute("opacity", clamp(e * 3.2 - i * 0.9, 0, 1) * 0.75 + 0.25);
          prune.setAttribute("opacity", clamp(e * 2.4 - 1.6, 0, 1));
          bt[0].setAttribute("opacity", clamp(e * 2.4 - 1.9, 0, 1));
          bt[1].setAttribute("opacity", clamp(e * 2.4 - 1.9, 0, 1));
          btl.setAttribute("opacity", clamp(e * 2.4 - 2.1, 0, 1));
          ctr.set([e > 0.55 ? "20%" : "—", e > 0.75 ? "1%" : "—", e > 0.9 ? "78%" : "—"]);
        }
      };
    });

  /* ================= scene 6 — headline results ================= */
  step(
    "Headline: on Game of 24, ToT (b=5) solves 74% where CoT manages 4% and best-of-100 CoT 49% — for $0.74 per case. Creative writing coherence climbs 6.19 → 7.56, and blind authors prefer ToT passages 41 to 21.",
    "Game of 24: CoT 4% → ToT 74%; creative writing coherence 6.19 → 7.56 (GPT-4 judged)",
    function (g) {
      var base = 356, i;
      TX(g, 60, 128, "GAME OF 24 — SOLVED (%)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g, 560, 128, "CREATIVE WRITING — COHERENCY (GPT-4, /10)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var L = [[7.3, C.gray, "IO"], [4.0, C.gray, "CoT"], [9.0, C.gray, "CoT-SC"], [74, C.teal, "ToT"]];
      var R = [[6.19, C.gray, "IO"], [6.93, C.gray, "CoT"], [7.56, C.teal, "ToT"], [7.91, C.teal, "ToT+ref"]];
      var lbars = [], rbars = [], lvls = [], rvls = [];
      for (i = 0; i < 4; i++) {
        var bh = L[i][0] / 100 * 210;
        lbars.push(S("rect", { x: 84 + i * 104, y: base, width: 58, height: 0, fill: L[i][1], rx: 3 }, g));
        lvls.push(TX(g, 84 + i * 104 + 29, base - bh - 8, String(L[i][0]), { "font-size": 15, fill: C.ink, "font-weight": 700, "text-anchor": "middle", opacity: 0 }));
        TX(g, 84 + i * 104 + 29, base + 22, L[i][2], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        var rh = (R[i][0] - 5) / 5 * 210;
        rbars.push(S("rect", { x: 572 + i * 86, y: base, width: 52, height: 0, fill: R[i][1], rx: 3 }, g));
        rvls.push(TX(g, 572 + i * 86 + 26, base - rh - 8, R[i][0].toFixed(2), { "font-size": 15, fill: C.ink, "font-weight": 700, "text-anchor": "middle", opacity: 0 }));
        TX(g, 572 + i * 86 + 26, base + 22, R[i][2], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      }
      var divider = S("line", { x1: 520, y1: 140, x2: 520, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 60, 400, "cost: $0.74 per Game of 24 case · 5–100× CoT tokens", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "Game of 24 solved (ToT b=5)" },
        { x: 480, c: C.teal, label: "coherence, ToT (GPT-4)" },
        { x: 780, c: C.blue, label: "blind preference ToT : IO" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 4; i++) {
            var f = clamp((e - 0.08 - i * 0.12) * 2.4, 0, 1);
            var bh = L[i][0] / 100 * 210 * f;
            lbars[i].setAttribute("height", bh);
            lbars[i].setAttribute("y", base - bh);
            lvls[i].setAttribute("opacity", f > 0.95 ? 1 : 0);
            var f2 = clamp((e - 0.2 - i * 0.12) * 2.4, 0, 1);
            var rh = (R[i][0] - 5) / 5 * 210 * f2;
            rbars[i].setAttribute("height", rh);
            rbars[i].setAttribute("y", base - rh);
            rvls[i].setAttribute("opacity", f2 > 0.95 ? 1 : 0);
          }
          ctr.set([e > 0.5 ? "74%" : "—", e > 0.72 ? "7.56" : "—", e > 0.9 ? "41:21" : "—"]);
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
    TX(svg, 40, 54, "TREE OF THOUGHTS: DELIBERATE PROBLEM SOLVING WITH LLMS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Search over trees of language thoughts: GPT-4 chain-of-thought 4% → ToT 74% on Game of 24", { "font-size": 16, fill: C.sub });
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