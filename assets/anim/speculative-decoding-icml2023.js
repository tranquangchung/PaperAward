/* assets/anim/speculative-decoding-icml2023.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/qwen-audio-arxiv2023.js (same scaffold).
 * Usage: <script src="assets/anim/speculative-decoding-icml2023.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956", purple: "#a78bfa", pink: "#f472b6"
  };
  var MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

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
  function chip(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: fill || "#12141a", stroke: col, "stroke-width": 1.4 }, g);
  }
  function tok(g, x, y, label, col, w) {
    w = w || 64;
    chip(g, x, y, w, 26, col);
    TX(g, x + w / 2, y + 18, label, { "font-size": 12.5, "text-anchor": "middle", fill: col, "font-weight": 700, "font-family": MONO });
    return w;
  }

  /* ================= scene 1 — the problem: serial, bandwidth-bound decoding ================= */
  step(
    "Decoding K tokens from an 11B T5-XXL costs K serial passes, each dominated by reading weights and KV cache from memory. The arithmetic units sit mostly idle - spare compute is free, but plain decoding never uses it.",
    "the problem · one serial pass per token · memory-bandwidth-bound",
    function (g) {
      TX(g, 60, 116, "THE PROBLEM: K TOKENS = K SERIAL PASSES", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var toks = S("g", { opacity: 0 }, g);
      var names = ["t1", "t2", "t3", "t4", "t5"];
      for (var i = 0; i < 5; i++) tok(toks, 60 + i * 78, 136, names[i], C.sub);
      TX(toks, 466, 124, "... K tokens, one at a time", { "font-size": 12, fill: C.dim });
      var passes = [];
      for (i = 0; i < 5; i++) {
        var pg = S("g", { opacity: 0 }, g);
        arrow(pg, 92 + i * 78, 166, 92 + i * 78, 196, C.dim);
        chip(pg, 60 + i * 78, 200, 78, 40, C.line);
        TX(pg, 99 + i * 78, 218, "Mp pass", { "font-size": 11.5, "text-anchor": "middle", fill: C.ink });
        TX(pg, 99 + i * 78, 233, "11B fwd", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim });
        passes.push(pg);
      }
      var meters = S("g", { opacity: 0 }, g);
      TX(meters, 560, 150, "memory bandwidth", { "font-size": 12.5, fill: C.ink });
      S("rect", { x: 560, y: 158, width: 320, height: 16, rx: 4, fill: "#12141a", stroke: C.line }, meters);
      S("rect", { x: 560, y: 158, width: 300, height: 16, rx: 4, fill: C.orange, opacity: 0.85 }, meters);
      TX(meters, 560, 198, "arithmetic units", { "font-size": 12.5, fill: C.ink });
      S("rect", { x: 560, y: 206, width: 320, height: 16, rx: 4, fill: "#12141a", stroke: C.line }, meters);
      S("rect", { x: 560, y: 206, width: 48, height: 16, rx: 4, fill: C.teal, opacity: 0.85 }, meters);
      TX(meters, 560, 246, "the bottleneck is reading weights, not computing", { "font-size": 12, fill: C.dim });
      var idea = S("g", { opacity: 0 }, g);
      chip(idea, 60, 272, 820, 104, C.teal);
      TX(idea, 78, 298, "THE OPENING", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(idea, 78, 322, "On hard tasks most tokens are obvious - a much smaller model already knows them.", { "font-size": 13, fill: C.ink });
      TX(idea, 78, 344, "Let the small model DRAFT; let the big model VERIFY many drafts in one parallel pass.", { "font-size": 13, fill: C.teal });
      TX(idea, 78, 364, "Verification is a batched forward pass: nearly the same walltime as one token.", { "font-size": 12, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 260, c: C.orange, label: "target params, one pass per token" },
        { x: 700, c: C.teal, label: "token per serial pass, plain decoding" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          toks.setAttribute("opacity", clamp(e * 4, 0, 1));
          for (var i = 0; i < 5; i++) passes[i].setAttribute("opacity", clamp(e * 4 - i * 0.5, 0, 1));
          meters.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          idea.setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          ctr.set([e > 0.5 ? "11B" : "-", e > 0.9 ? "1" : "-"]);
        }
      };
    });

  /* ================= scene 2 — the accept rule on Figure 1's real tokens ================= */
  step(
    "On real tokens from Figure 1: the 6M drafter proposes; the 97M target keeps each with probability min(1, p/q). Line 1: one target run emits 5 tokens. Line 2: two runs, 7 tokens - rejections are replaced by the target's own correction.",
    "speculative sampling · Figure 1 · GPT-like 97M target + 6M drafter",
    function (g) {
      TX(g, 60, 116, "THE RULE ON REAL TOKENS (FIGURE 1)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var leg = S("g", { opacity: 0 }, g);
      var labs = [["accepted draft", C.teal], ["rejected", C.red], ["correction", C.blue]];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 596 + i * 112, y: 128, width: 12, height: 12, rx: 3, fill: labs[i][1] }, leg);
        TX(leg, 614 + i * 112, 139, labs[i][0], { "font-size": 11.5, fill: C.sub });
      }
      var r1 = S("g", { opacity: 0 }, g);
      TX(r1, 60, 160, "RUN 1   target ran ONCE -> 5 tokens", { "font-size": 12, fill: C.dim, "font-weight": 700 });
      var x = 60;
      x += tok(r1, x, 170, "[START]", C.gray, 78) + 6;
      x += tok(r1, x, 170, "japan", C.teal) + 6;
      x += tok(r1, x, 170, "'", C.teal, 30) + 6;
      x += tok(r1, x, 170, "s", C.teal, 30) + 6;
      x += tok(r1, x, 170, "benchmark", C.teal, 92) + 6;
      x += tok(r1, x, 170, "bond", C.red, 60);
      var rBad = S("g", { opacity: 0 }, r1);
      S("line", { x1: x - 60, y1: 183, x2: x, y2: 183, stroke: C.red, "stroke-width": 2 }, rBad);
      x += 6 + tok(r1, x, 170, "n", C.blue, 30);
      var r2 = S("g", { opacity: 0 }, g);
      TX(r2, 60, 226, "RUN 2   target ran TWICE -> 7 tokens total", { "font-size": 12, fill: C.dim, "font-weight": 700 });
      x = 60;
      x += tok(r2, x, 236, "[START]", C.gray, 78) + 6;
      x += tok(r2, x, 236, "japan ' s benchmark", C.teal, 176) + 6;
      x += tok(r2, x, 236, "nikkei", C.teal, 66) + 6;
      x += tok(r2, x, 236, "22", C.teal, 40) + 6;
      x += tok(r2, x, 236, "X", C.red, 30) + 6;
      x += tok(r2, x, 236, "5", C.blue, 30);
      var rule = S("g", { opacity: 0 }, g);
      chip(rule, 60, 286, 820, 92, C.line);
      TX(rule, 78, 312, "SPECULATIVE SAMPLING (Section 2.1)", { "font-size": 12.5, fill: C.blue, "font-weight": 700 });
      TX(rule, 78, 336, "draw x ~ q(x);  keep it with probability min(1, p(x)/q(x));  else redraw from p'(x) = norm(max(0, p(x) - q(x))).", { "font-size": 11.5, fill: C.ink, "font-family": MONO });
      TX(rule, 78, 360, "the correction p' exactly cancels the rejection - the output distribution stays p, whatever q is.", { "font-size": 12.5, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "tokens from ONE target run (line 1)" },
        { x: 700, c: C.blue, label: "tokens from TWO runs (line 2)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          leg.setAttribute("opacity", clamp(e * 4, 0, 1));
          r1.setAttribute("opacity", clamp(e * 3, 0, 1));
          rBad.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1) * (0.6 + 0.4 * Math.abs(Math.sin(t * 6))));
          r2.setAttribute("opacity", clamp(e * 3 - 0.9, 0, 1));
          rule.setAttribute("opacity", clamp(e * 2.6 - 1.5, 0, 1));
          ctr.set([e > 0.6 ? "5" : "-", e > 0.9 ? "7" : "-"]);
        }
      };
    });

  /* ================= scene 3 — one iteration: draft 7, verify 8 in one pass ================= */
  step(
    "One iteration of Algorithm 1: the drafter Mq (T5-small, 77M) samples gamma=7 tokens serially - cheap. Then the target Mp (T5-XXL, 11B) scores all 8 prefixes in ONE batched pass and the accept rule emits up to gamma+1 tokens per serial run.",
    "one iteration · gamma = 7 · up to 8 tokens per serial target run",
    function (g) {
      TX(g, 60, 116, "ONE ITERATION: DRAFT 7, VERIFY 8 IN ONE PASS", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var mq = S("g", { opacity: 0 }, g);
      chip(mq, 60, 132, 250, 44, C.blue);
      TX(mq, 76, 150, "Mq  T5-small, 77M", { "font-size": 12.5, fill: C.blue, "font-weight": 700 });
      TX(mq, 76, 168, "drafts serially, c < 0.05", { "font-size": 11, fill: C.sub });
      var drafts = [];
      for (var i = 0; i < 7; i++) {
        var dg = S("g", { opacity: 0 }, g);
        var xx = 330 + i * 76;
        chip(dg, xx, 132, 66, 44, C.blue);
        TX(dg, xx + 33, 152, "x" + (i + 1), { "font-size": 13, "text-anchor": "middle", fill: C.ink, "font-weight": 700, "font-family": MONO });
        TX(dg, xx + 33, 169, "~q", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub });
        if (i < 6) arrow(dg, xx + 66, 154, xx + 76, 154, C.dim);
        drafts.push(dg);
      }
      var mp = S("g", { opacity: 0 }, g);
      arrow(g, 480, 182, 480, 212, C.sub);
      chip(mp, 60, 216, 820, 56, C.purple);
      TX(mp, 78, 240, "Mp  T5-XXL, 11B — ONE pass scores all 8 prefixes:  p1..p8 = Mp(prefix), Mp(+x1), ..., Mp(+x1..x7)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(mp, 78, 260, "batched forward pass = nearly the walltime of scoring ONE prefix (memory-bound hardware)", { "font-size": 11.5, fill: C.sub });
      var out = S("g", { opacity: 0 }, g);
      arrow(g, 480, 276, 480, 304, C.sub);
      TX(out, 60, 322, "output:  x1..xn accepted, then one corrected token t from p'   ->   up to gamma+1 = 8 tokens", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(out, 60, 344, "worst case: first draft rejected -> 1 token from one run, exactly the baseline.", { "font-size": 12, fill: C.dim });
      var note = S("g", { opacity: 0 }, g);
      chip(note, 60, 356, 820, 34, C.line);
      TX(note, 78, 378, "r_i ~ U(0,1);  n = first i with r_i > p_i(x_i)/q_i(x_i), else gamma.", { "font-size": 12.5, fill: C.ink, "font-family": MONO });
      var ctr = makeCounters(g, [
        { x: 260, c: C.blue, label: "drafted tokens (cheap, serial)" },
        { x: 700, c: C.purple, label: "target runs per iteration" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          mq.setAttribute("opacity", clamp(e * 4, 0, 1));
          for (var i = 0; i < 7; i++) drafts[i].setAttribute("opacity", clamp(e * 4 - 0.4 - i * 0.3, 0, 1));
          mp.setAttribute("opacity", clamp(e * 2.8 - 1.2, 0, 1));
          out.setAttribute("opacity", clamp(e * 2.6 - 1.8, 0, 1));
          note.setAttribute("opacity", clamp(e * 2.6 - 2.1, 0, 1));
          ctr.set([e > 0.6 ? "7" : "-", e > 0.9 ? "1" : "-"]);
        }
      };
    });

  /* ================= scene 4 — the theory: alpha and gamma buy speed (Table 1) ================= */
  step(
    "Theory (Theorem 3.8, c = 0): expected speedup grows with alpha and gamma. At alpha 0.9 and gamma 10 the scheme would emit 6.86 tokens per run while adding only 1.60x arithmetic - the trade is compute for latency.",
    "Table 1 · Theorem 3.8 · E[#tokens] = (1 - alpha^(gamma+1)) / (1 - alpha)",
    function (g) {
      TX(g, 60, 116, "THE TRADE-OFF: MORE ALPHA, MORE GAMMA, MORE SPEED (TABLE 1)", { "font-size": 14, fill: C.purple, "font-weight": 700 });
      var eq = S("g", { opacity: 0 }, g);
      chip(eq, 60, 130, 420, 84, C.line);
      TX(eq, 78, 154, "E[#tokens per run] =", { "font-size": 12.5, fill: C.ink, "font-family": MONO });
      TX(eq, 78, 176, "(1 - alpha^(gamma+1)) / (1 - alpha)", { "font-size": 14, fill: C.teal, "font-weight": 700, "font-family": MONO });
      TX(eq, 78, 200, "speedup = that / (gamma*c + 1)", { "font-size": 12.5, fill: C.sub, "font-family": MONO });
      var t1 = S("g", { opacity: 0 }, g);
      chip(t1, 520, 130, 400, 168, C.line);
      TX(t1, 538, 154, "ALPHA   GAMMA   OPS   SPEED", { "font-size": 12, fill: C.dim, "font-weight": 700, "font-family": MONO });
      var rows = [
        ["0.6", "2", "1.53X", "1.96X", C.sub],
        ["0.8", "5", "1.63X", "3.69X", C.sub],
        ["0.9", "10", "1.60X", "6.86X", C.teal]
      ];
      for (var i = 0; i < 3; i++) {
        TX(t1, 538, 180 + i * 26, rows[i][0], { "font-size": 13, fill: rows[i][4], "font-family": MONO });
        TX(t1, 610, 180 + i * 26, rows[i][1], { "font-size": 13, fill: rows[i][4], "font-family": MONO });
        TX(t1, 700, 180 + i * 26, rows[i][2], { "font-size": 13, fill: rows[i][4], "font-family": MONO });
        TX(t1, 800, 180 + i * 26, rows[i][3], { "font-size": 13, fill: rows[i][4], "font-weight": 700, "font-family": MONO });
      }
      TX(t1, 538, 268, "c = c_hat = 0: the idealized bound", { "font-size": 11.5, fill: C.dim });
      var bars = S("g", { opacity: 0 }, g);
      var data = [[0.6, 1.96, C.gray], [0.8, 3.69, C.blue], [0.9, 6.86, C.teal]];
      for (i = 0; i < 3; i++) {
        var y = 250 + i * 44;
        TX(bars, 60, y + 16, "alpha " + data[i][0].toFixed(1), { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
        var w = data[i][1] / 7 * 380;
        S("rect", { x: 200, y: y, width: w, height: 22, rx: 4, fill: data[i][2] }, bars);
        TX(bars, 208 + w, y + 16, data[i][1].toFixed(2) + "X", { "font-size": 12.5, fill: data[i][2], "font-weight": 700 });
      }
      TX(bars, 60, 396, "alpha is the single number that decides everything - it is just how often the drafter guesses right.", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "theoretical speedup, alpha 0.9 gamma 10" },
        { x: 700, c: C.orange, label: "extra arithmetic at that point" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          eq.setAttribute("opacity", clamp(e * 3.2, 0, 1));
          t1.setAttribute("opacity", clamp(e * 3.2 - 0.9, 0, 1));
          bars.setAttribute("opacity", clamp(e * 2.8 - 1.4, 0, 1));
          ctr.set([e > 0.7 ? "6.86X" : "-", e > 0.95 ? "1.60X" : "-"]);
        }
      };
    });

  /* ================= scene 5 — empirical: Table 2 walltimes ================= */
  step(
    "Measured on one TPU-v4, batch 1, T5-XXL 11B target: a T5-small (77M) drafter gives 3.4X on En-De at temp 0 (alpha 0.75) and 3.1X on CNN/DM; sampling (temp 1) lowers alpha and the speedup, but still clears 2.3X.",
    "Table 2 · walltime speedup vs optimized T5X · T5-small drafter",
    function (g) {
      TX(g, 60, 116, "MEASURED SPEEDUPS (TABLE 2, T5-SMALL DRAFTER)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var rows = [
        ["EnDe  temp 0", 0.75, 3.4, C.teal],
        ["CNNDM temp 0", 0.65, 3.1, C.teal],
        ["EnDe  temp 1", 0.62, 2.6, C.blue],
        ["CNNDM temp 1", 0.53, 2.3, C.blue]
      ];
      var bars = [];
      for (var i = 0; i < 4; i++) {
        var y = 140 + i * 58;
        TX(g, 60, y + 16, rows[i][0], { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
        TX(g, 60, y + 36, "alpha " + rows[i][1].toFixed(2), { "font-size": 11.5, fill: C.dim });
        var w = rows[i][2] / 3.6 * 520;
        var rect = S("rect", { x: 300, y: y, width: 0, height: 34, rx: 5, fill: rows[i][3] }, g);
        var val = TX(g, 308, y + 24, "", { "font-size": 15, "font-weight": 800, fill: rows[i][3] });
        bars.push({ w: w, rect: rect, val: val, v: rows[i][2] });
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 60, 384, "argmax (temp 0) is easier to guess than sampling (temp 1): higher alpha, higher speedup.", { "font-size": 12.5, fill: C.orange });
      TX(note, 60, 404, "a mid-size drafter wins: T5-large reaches alpha 0.82 but only 1.7X - its bigger c taxes every draft.", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "best measured speedup (EnDe, temp 0)" },
        { x: 700, c: C.blue, label: "worst of the four, still above 2X" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) {
            var b = bars[i], f = clamp(e * 2.6 - i * 0.35, 0, 1);
            b.rect.setAttribute("width", b.w * f);
            b.val.setAttribute("x", 300 + b.w * f + 10);
            b.val.textContent = f > 0.95 ? b.v.toFixed(1) + "X" : "";
          }
          note.setAttribute("opacity", clamp(e * 2.6 - 1.6, 0, 1));
          ctr.set([e > 0.7 ? "3.4X" : "-", e > 0.95 ? "2.3X" : "-"]);
        }
      };
    });

  /* ================= scene 6 — headline: identical outputs, 2X-3X faster ================= */
  step(
    "The punchline: speculative decoding changes no outputs - the samples come from exactly the target distribution - yet inference is 2X-3X faster, from a 6M drafter on 97M targets up to an 8B drafter on a 137B LaMDA (alpha 0.75).",
    "identical outputs · 2X-3X faster · any off-the-shelf drafter",
    function (g) {
      TX(g, 60, 116, "THE HEADLINE: SAME OUTPUTS, 2X-3X FASTER", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var a = S("g", { opacity: 0 }, g);
      chip(a, 60, 134, 400, 120, C.line);
      TX(a, 78, 160, "EXACT, NOT APPROXIMATE", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(a, 78, 184, "samples ~ p for ANY drafter quality:", { "font-size": 12.5, fill: C.ink });
      TX(a, 78, 206, "alpha = 0 -> baseline speed, alpha = 1 -> gamma+1 tokens", { "font-size": 12, fill: C.sub });
      TX(a, 78, 228, "per serial run. No retraining, no architecture change.", { "font-size": 12, fill: C.sub });
      var b = S("g", { opacity: 0 }, g);
      chip(b, 520, 134, 400, 120, C.line);
      TX(b, 538, 160, "SCALE-INVARIANT IDEA", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      TX(b, 538, 184, "GPT-like 97M + 6M drafter: 38 tokens, 9 runs", { "font-size": 12.5, fill: C.ink });
      TX(b, 538, 206, "T5-XXL 11B + 77M: 2X-3X walltime (Table 2)", { "font-size": 12.5, fill: C.ink });
      TX(b, 538, 228, "LaMDA 137B + 8B: alpha 0.75 (Table 3)", { "font-size": 12.5, fill: C.ink });
      var big = S("g", { opacity: 0 }, g);
      TX(big, 480, 320, "2X - 3.4X", { "font-size": 56, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(big, 480, 350, "faster decoding, bit-for-bit identical outputs, batch 1 on one TPU-v4", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "best measured speedup (Table 2)" },
        { x: 700, c: C.orange, label: "LaMDA target params (alpha 0.75 with 8B)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          a.setAttribute("opacity", clamp(e * 3, 0, 1));
          b.setAttribute("opacity", clamp(e * 3 - 0.9, 0, 1));
          big.setAttribute("opacity", clamp(e * 2.4 - 1.5, 0, 1));
          ctr.set([e > 0.6 ? "3.4X" : "-", e > 0.9 ? "137B" : "-"]);
        }
      };
    });

  /* ================= engine (shared scaffold, see qwen-audio-arxiv2023.js) ================= */
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    var qs = new URLSearchParams(window.location.search);
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    (el || document.body).appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SPECULATIVE DECODING", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Leviathan et al., ICML 2023 | small model drafts, big model verifies in one pass | 2X-3X, identical outputs", { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, st: st, api: st.build(g) };
    });
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:8px 18px;border-radius:10px;border:1px solid #232c37;background:#161c24;color:#eef3f8;font-size:15px;cursor:pointer}" +
      ".pwa-nav{background:#3b82f6!important;border-color:#3b82f6!important;color:#fff!important;font-weight:700}" +
      ".pwa-play{background:#2dd4bf!important;border-color:#2dd4bf!important;color:#04231c!important;font-weight:700}" +
      ".pwa-cap{flex:1 1 320px;font-size:14.5px;line-height:1.45;color:#c6d2dd;min-width:220px}" +
      ".pwa-ind{font-size:13px;color:#66737f;white-space:nowrap}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    root.appendChild(ctl);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      if (cls) b.setAttribute("class", cls);
      if (title) b.setAttribute("title", title);
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("‹ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ›", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.setAttribute("class", "pwa-cap");
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.setAttribute("class", "pwa-ind");
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(qs.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      root.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();