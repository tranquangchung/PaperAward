/* DSPy MIPRO (arXiv 2406.11695, EMNLP 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dspy-emnlp2024.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ============ scene 1 - the problem: joint prompts ============ */
  step("An LM program makes prompt engineering a joint problem: only the final score is visible.",
    "Every module exposes an instruction slot and demo slots - all latent variables of one task metric.",
    function (g) {
      TX(g, 480, 132, "an LM program = m modules \u00d7 (instruction + demos)", { "font-size": 15, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      S("rect", { x: 60, y: 200, width: 90, height: 44, rx: 8, fill: "#12181f", stroke: C.line }, g);
      TX(g, 105, 227, "input x", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 150, y1: 222, x2: 186, y2: 222, stroke: C.dim, "stroke-width": 1.5 }, g);
      var mods = S("g", {}, g);
      S("rect", { x: 190, y: 160, width: 190, height: 124, rx: 10, fill: "#12181f", stroke: C.line }, mods);
      TX(mods, 285, 184, "module 1: query LM", { "font-size": 13, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      S("rect", { x: 205, y: 196, width: 160, height: 28, rx: 6, fill: "none", stroke: C.orange }, mods);
      TX(mods, 285, 215, "instruction i\u2081", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      S("rect", { x: 205, y: 232, width: 160, height: 28, rx: 6, fill: "none", stroke: C.teal }, mods);
      TX(mods, 285, 251, "demos d\u2081 (\u00d7K)", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 420, y: 196, width: 110, height: 52, rx: 8, fill: "#12181f", stroke: C.line }, mods);
      TX(mods, 475, 227, "retrieve", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 570, y: 160, width: 190, height: 124, rx: 10, fill: "#12181f", stroke: C.line }, mods);
      TX(mods, 665, 184, "module 2: answer LM", { "font-size": 13, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      S("rect", { x: 585, y: 196, width: 160, height: 28, rx: 6, fill: "none", stroke: C.orange }, mods);
      TX(mods, 665, 215, "instruction i\u2082", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      S("rect", { x: 585, y: 232, width: 160, height: 28, rx: 6, fill: "none", stroke: C.teal }, mods);
      TX(mods, 665, 251, "demos d\u2082 (\u00d7K)", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      S("line", { x1: 380, y1: 222, x2: 416, y2: 222, stroke: C.dim, "stroke-width": 1.5 }, mods);
      S("line", { x1: 530, y1: 222, x2: 566, y2: 222, stroke: C.dim, "stroke-width": 1.5 }, mods);
      S("rect", { x: 800, y: 200, width: 100, height: 44, rx: 8, fill: "#12181f", stroke: C.line }, g);
      TX(g, 850, 227, "answer", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 760, y1: 222, x2: 796, y2: 222, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 480, 320, "\u03bc scores only the final answer \u2192 every module prompt is latent", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      var qual = S("g", {}, g);
      S("rect", { x: 190, y: 350, width: 200, height: 52, rx: 8, fill: "#12181f", stroke: C.orange }, qual);
      TX(qual, 290, 372, "seed program", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(qual, 290, 394, "Quality: 21%", { "font-size": 15, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      S("line", { x1: 390, y1: 376, x2: 470, y2: 376, stroke: C.teal, "stroke-width": 2 }, qual);
      TX(qual, 430, 366, "rewrite prompts", { "font-size": 11.5, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 474, y: 350, width: 200, height: 52, rx: 8, fill: "#12181f", stroke: C.teal }, qual);
      TX(qual, 574, 372, "optimized program", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(qual, 574, 394, "Quality: 40%", { "font-size": 15, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 480, 448, "\u03a6* = argmax over V\u21a6S   of   (1/|D|) \u03a3 \u03bc( \u03a6(x), x\u2032 )", { "font-size": 17, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      return { update: function (t) { mods.setAttribute("opacity", 0.4 + 0.6 * ease(Math.min(1, t * 2))); qual.setAttribute("opacity", ease(Math.max(0, t * 1.6 - 0.6))); } };
    });

  /* ============ scene 2 - bootstrap demonstrations ============ */
  step("Step 1 - bootstrap: mine few-shot demos from the program's own traces.",
    "A trace becomes a demonstration only if the final output clears the metric threshold.",
    function (g) {
      TX(g, 320, 136, "run training input x through \u03a6", { "font-size": 15, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      S("rect", { x: 70, y: 180, width: 120, height: 56, rx: 8, fill: "#12181f", stroke: C.line }, g);
      TX(g, 130, 204, "input x", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 130, 224, "+ metadata x\u2032", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 190, y1: 208, x2: 226, y2: 208, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("rect", { x: 230, y: 180, width: 100, height: 56, rx: 8, fill: "#12181f", stroke: C.blue }, g);
      TX(g, 280, 213, "program \u03a6", { "font-size": 13, fill: C.blue, "font-weight": 800, "text-anchor": "middle" });
      S("line", { x1: 330, y1: 208, x2: 366, y2: 208, stroke: C.dim, "stroke-width": 1.5 }, g);
      var tr = S("g", {}, g);
      var chips = ["query\u2081", "docs", "answer"];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 370 + i * 76, y: 186, width: 68, height: 44, rx: 7, fill: "#12181f", stroke: C.teal }, tr);
        TX(tr, 404 + i * 76, 213, chips[i], { "font-size": 12.5, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      }
      TX(g, 484, 170, "trace \u03c4 (per-module values)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var gate = S("g", {}, g);
      S("rect", { x: 230, y: 286, width: 240, height: 48, rx: 8, fill: "#12181f", stroke: C.orange }, gate);
      TX(gate, 350, 315, "\u03bc( \u03a6(x), x\u2032 )  \u2265  \u03bb ?", { "font-size": 15, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      S("line", { x1: 484, y1: 236, x2: 484, y2: 260, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: 484, y1: 260, x2: 350, y2: 260, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: 350, y1: 260, x2: 350, y2: 282, stroke: C.dim, "stroke-width": 1.5 }, gate);
      TX(g, 200, 390, "\u2713 keep: trace = labeled demo", { "font-size": 13.5, fill: C.teal, "font-weight": 800 });
      TX(g, 200, 414, "for whichever module made it", { "font-size": 12, fill: C.sub });
      TX(g, 200, 444, "\u2717 discard the trace", { "font-size": 13.5, fill: C.red, "font-weight": 800 });
      var right = S("g", {}, g);
      TX(right, 730, 136, "N sets per module", { "font-size": 15, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      for (var j = 0; j < 3; j++) {
        S("rect", { x: 630, y: 160 + j * 66, width: 200, height: 44, rx: 8, fill: "#12181f", stroke: C.teal }, right);
        TX(right, 730, 187 + j * 66, "demo set: K = 3 demos", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle" });
      }
      TX(right, 730, 372, "\u2026  N = 30 for HotPotQA (MIPRO)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(right, 730, 396, "Bootstrap RS = random search", { "font-size": 12.5, fill: C.blue, "text-anchor": "middle" });
      TX(right, 730, 416, "over these N sets: strong baseline", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 470, "High-scoring traces show the reasoning the metric actually rewards - not just the format.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) { tr.setAttribute("opacity", ease(Math.min(1, t * 2.2))); gate.setAttribute("opacity", ease(Math.max(0, t * 1.8 - 0.5))); right.setAttribute("opacity", ease(Math.max(0, t * 1.5 - 0.4))); } };
    });

  /* ============ scene 3 - grounded instruction proposal ============ */
  step("Step 2 - grounding: the proposer LM writes instructions from task context.",
    "GPT-3.5 at temperature 0.7 drafts N instruction candidates per module from grounded context.",
    function (g) {
      var ctx = S("g", {}, g);
      var items = ["dataset summary", "program control flow", "sample bootstrapped demos", "prompt-engineering tip"];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 70, y: 150 + i * 62, width: 220, height: 40, rx: 8, fill: "#12181f", stroke: C.line }, ctx);
        TX(ctx, 180, 175 + i * 62, items[i], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        S("line", { x1: 290, y1: 170 + i * 62, x2: 386, y2: 235, stroke: C.dim, "stroke-width": 1 }, ctx);
      }
      TX(g, 180, 432, "built by a zero-shot", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 180, 450, "LM program (\u00a73.1)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 390, y: 190, width: 190, height: 96, rx: 12, fill: "#12181f", stroke: C.violet }, g);
      TX(g, 485, 222, "proposer LM", { "font-size": 15, fill: C.violet, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 485, 246, "GPT-3.5 \u00b7 temp 0.7", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 485, 268, "text in, text out", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 580, y1: 238, x2: 646, y2: 238, stroke: C.dim, "stroke-width": 1.5 }, g);
      var out = S("g", {}, g);
      for (var j = 0; j < 3; j++) {
        S("rect", { x: 650, y: 160 + j * 58, width: 240, height: 40, rx: 8, fill: "#12181f", stroke: C.blue }, out);
        TX(out, 770, 185 + j * 58, "instruction candidate " + (j + 1), { "font-size": 12.5, fill: C.blue, "text-anchor": "middle" });
      }
      TX(out, 770, 350, "\u2026  N per module", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 408, "Grounding helps HotPotQA and HoVer, but HURTS ScoNe -", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 480, 432, "so MIPRO++ meta-optimizes which context pieces to use (Lesson 4).", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle" });
      TX(g, 480, 466, "MIPROv2's learned importances: bootstrapped demos + tip rank highest across tasks.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) { ctx.setAttribute("opacity", ease(Math.min(1, t * 2))); out.setAttribute("opacity", ease(Math.max(0, t * 1.7 - 0.55))); } };
    });
  /* ============ scene 4 - the MIPRO loop ============ */
  step("Step 3 - MIPRO: a Bayesian surrogate assigns credit across modules.",
    "TPE samples prompt combos, scores them on mini-batches, and learns which choices matter.",
    function (g) {
      var chips = [
        { x: 50, w: 224, t: "TPE samples one instruction + one demo set per module", col: C.violet },
        { x: 300, w: 160, t: "run \u03a6 on mini-batch B", col: C.blue },
        { x: 500, w: 150, t: "\u03c3 = mean \u03bc", col: C.orange },
        { x: 690, w: 210, t: "update TPE priors with \u03c3", col: C.teal }
      ];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: chips[i].x, y: 160, width: chips[i].w, height: 72, rx: 10, fill: "#12181f", stroke: chips[i].col }, g);
        var words = chips[i].t.split(" ");
        var l1 = words.slice(0, Math.ceil(words.length / 2)).join(" ");
        var l2 = words.slice(Math.ceil(words.length / 2)).join(" ");
        TX(g, chips[i].x + chips[i].w / 2, 192, l1, { "font-size": 12, fill: chips[i].col, "text-anchor": "middle", "font-weight": 800 });
        TX(g, chips[i].x + chips[i].w / 2, 212, l2, { "font-size": 12, fill: chips[i].col, "text-anchor": "middle", "font-weight": 800 });
        if (i < 3) S("line", { x1: chips[i].x + chips[i].w, y1: 196, x2: chips[i + 1].x - 6, y2: 196, stroke: C.dim, "stroke-width": 1.5 }, g);
      }
      var loop = S("path", { d: "M 795 236 Q 795 300 480 300 Q 160 300 160 240", fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      TX(g, 480, 322, "repeat for I iterations  \u00b7  TPE via Optuna", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 190, y: 352, width: 580, height: 44, rx: 8, fill: "#12181f", stroke: C.line }, g);
      TX(g, 480, 379, "every S steps: re-score top-mean candidates on FULL train set (500 examples)", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 428, "budget: 20-50 full-evaluation trials per run \u00b7 N candidates per module: 10 (HoVer) to 70 (ScoNe)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 456, "TPE is noise-robust \u2192 cheap mini-batch \u03c3 suffices; credit is LEARNED, not assumed equal.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) { loop.setAttribute("opacity", ease(Math.max(0, t * 1.6 - 0.4))); } };
    });

  /* ============ scene 5 - results bars (Table 2, test) ============ */
  step("MIPRO is best or tied-best on 5 of 7 programs (Table 2, test scores).",
    "Teal = MIPRO (joint); dim bar = best non-MIPRO baseline on the same task.",
    function (g) {
      var rows = [
        { name: "ScoNe", other: 77.4, mipro: 79.4 },
        { name: "HotPotQA", other: 46.2, mipro: 46.4 },
        { name: "HoVer", other: 37.6, mipro: 39.0 },
        { name: "HotPotQA Cond.", other: 14.6, mipro: 23.3 },
        { name: "Iris", other: 94.1, mipro: 88.6 },
        { name: "Iris-Typo", other: 58.7, mipro: 68.7 },
        { name: "Heart Disease", other: 79.2, mipro: 74.2 }
      ];
      var bars = S("g", {}, g);
      var oRects = [], mRects = [], labels = [];
      for (var i = 0; i < 7; i++) {
        var y = 128 + i * 47;
        TX(bars, 218, y + 12, rows[i].name, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
        oRects.push(S("rect", { x: 232, y: y, width: 0, height: 9, rx: 3, fill: C.dim }, bars));
        mRects.push(S("rect", { x: 232, y: y + 13, width: 0, height: 15, rx: 3, fill: rows[i].mipro >= rows[i].other ? C.teal : C.red }, bars));
        labels.push(TX(bars, 240, y + 25, rows[i].mipro.toFixed(1), { "font-size": 12, fill: rows[i].mipro >= rows[i].other ? C.teal : C.red, "font-weight": 800 }));
      }
      TX(g, 620, 112, "\u2588 MIPRO", { "font-size": 12.5, fill: C.teal, "font-weight": 800 });
      TX(g, 710, 112, "\u2588 best baseline", { "font-size": 12.5, fill: C.dim, "font-weight": 800 });
      TX(g, 480, 470, "Exceptions - plain Iris (94.1) and Heart Disease (79.2): Bootstrap Random Search wins.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < 7; i++) {
            var lt = ease(clamp(t * 9 - i * 0.9));
            oRects[i].setAttribute("width", Math.max(0, rows[i].other * 4.2 * lt));
            mRects[i].setAttribute("width", Math.max(0, rows[i].mipro * 4.2 * lt));
            labels[i].setAttribute("x", 240 + rows[i].mipro * 4.2 * lt);
          }
        }
      };
    });

  /* ============ scene 6 - headline counters ============ */
  step("Headline: joint instruction + demonstration optimization wins most often.",
    "Released as DSPy optimizers and a 7-program benchmark; no LM weights are ever touched.",
    function (g) {
      TX(g, 480, 170, "MIPRO: program-aware prompt optimization", { "font-size": 24, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 480, 210, "instructions + bootstrapped demos, chosen jointly per module", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 262, "task LM: Llama-3-8B (SGLang, A100s) \u00b7 proposer: GPT-3.5 \u00b7 5 runs per task", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 292, "Wilcoxon signed-rank tests (p < 0.05) confirm the bolded winners", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      var counters = makeCounters(g, [
        { x: 120, c: C.teal, label: "programs MIPRO wins (of 7)" },
        { x: 360, c: C.orange, label: "pts gain, HotPotQA Cond." },
        { x: 600, c: C.violet, label: "ScoNe test (best overall)" },
        { x: 840, c: C.blue, label: "LM weight updates" }
      ]);
      counters.set(["5/7", "+12.9", "79.4", "0"]);
      TX(g, 480, 380, "23.3 vs 10.4 for the best demo-only baseline \u2014 unoptimized: 6.0", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      return { update: function () {} };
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
    TX(svg, 40, 54, "MIPRO: optimize prompts of LM programs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Bootstrap demos + grounded instructions; a Bayesian surrogate assigns credit across modules.",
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