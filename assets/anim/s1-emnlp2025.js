/* s1: Simple Test-Time Scaling (Muennighoff et al. — EMNLP 2025) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/s1-emnlp2025.js"></script>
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

  /* ---------- palette (same family as the site's other anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", yellow: "#facc15"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* fade-list helper: items [[el, t0, t1], ...] -> update(t) */
  function fades(items) {
    return function (t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        it[0].setAttribute("opacity", clamp((t - it[1]) / (it[2] - it[1]), 0, 1));
      }
    };
  }

  function chip(parent, x, y, w, h, label, fill, stroke, txFill, fs) {
    var b = S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: fill, stroke: stroke, "stroke-width": 1.2 }, parent);
    var t = TX(parent, x + w / 2, y + h / 2 + (fs || 13) * 0.35, label, {
      "font-size": fs || 13, fill: txFill || C.ink, "text-anchor": "middle", "font-weight": 600
    });
    return { box: b, tx: t };
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.6, "marker-end": "url(#mArr)" }, parent);
  }
  function box(parent, x, y, w, h, label, sub, stroke) {
    var g = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "#141b23", stroke: stroke || C.line, "stroke-width": 1.4 }, g);
    TX(g, x + w / 2, y + 24, label, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    if (sub) TX(g, x + w / 2, y + 44, sub, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    return g;
  }

  /* ============ scene 1 — s1K: 59K questions distilled down to 1,000 ============ */
  step("s1K starts from 59,029 math/science questions with Gemini Flash Thinking reasoning traces. Four filters cut it to 1,000: drop API errors, drop broken formatting, drop questions the base model already solves, then pick for diversity across 50 math domains. Quality beats quantity: the 1,000-example set trains a model that matches models trained on 59K.",
    "s1K pipeline: 59,029 → 54,116 → 51,581 → 24,496 → 1,000",
    function (g) {
      var items = [];
      var stages = [
        { n: "59,029", d: "questions + reasoning traces (16 sources)", w: 640, c: C.blue },
        { n: "54,116", d: "− API errors removed", w: 588, c: C.blue },
        { n: "51,581", d: "− formatting issues (ASCII art, fake images)", w: 560, c: C.purple },
        { n: "24,496", d: "− questions Qwen2.5-7B/32B-Instruct already solves", w: 300, c: C.orange },
        { n: "1,000", d: "diverse across 50 domains (s1K)", w: 120, c: C.teal }
      ];
      var y0 = 128, dh = 56, gap = 16;
      for (var i = 0; i < stages.length; i++) {
        (function (i) {
          var st = stages[i];
          var y = y0 + i * (dh + gap);
          var gg = S("g", {}, g);
          var w = Math.max(st.w, 60);
          S("rect", { x: 70, y: y, width: w, height: dh, rx: 8, fill: "#141b23", stroke: st.c, "stroke-width": 1.5 }, gg);
          TX(gg, 86, y + 34, st.n, { "font-size": 22, "font-weight": 800, fill: st.c });
          TX(gg, 86 + (st.w > 340 ? 120 : 90), y + 34, st.d, { "font-size": 13.5, fill: C.sub });
          items.push([gg, 0.05 + i * 0.16, 0.2 + i * 0.16]);
          if (i < stages.length - 1) {
            var ar = arrow(g, 130, y + dh + 1, 130, y + dh + gap - 1, C.dim);
            items.push([ar, 0.18 + i * 0.16, 0.3 + i * 0.16]);
          }
        })(i);
      }
      var note = S("g", {}, g);
      chip(note, 660, 150, 250, 40, "grader: Claude 3.5 Sonnet", "#1b2230", C.line, C.sub, 13);
      chip(note, 660, 202, 250, 40, "traces: Gemini Flash Thinking", "#1b2230", C.line, C.sub, 13);
      chip(note, 660, 254, 250, 40, "SFT: 26 min on 16×H100", "#1b2230", C.teal, C.teal, 13);
      TX(note, 785, 330, "7 GPU-hours vs 394", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(note, 785, 352, "for the full 59K set", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      items.push([note, 0.75, 0.95]);
      return { update: fades(items) };
    });

  /* ============ scene 2 — budget forcing: make the model think longer ============ */
  step("Budget forcing edits decoding, not weights. To think MORE: suppress the end-of-thinking token and append “Wait” whenever the model tries to stop — it recounts and self-corrects (raspberry has 3 r's, not 2). To think LESS: append the stop delimiter early. One knob, two directions — AIME24 jumps from 50% to 57%.",
    "budget forcing: min = suppress stop + “Wait” · max = append stop early",
    function (g) {
      var items = [];
      /* left: the raspberry example */
      var ex = S("g", {}, g);
      S("rect", { x: 50, y: 118, width: 430, height: 330, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.3 }, ex);
      TX(ex, 68, 146, "Q: How many r's are in “raspberry”?", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(ex, 68, 176, "thinking: “…let me count: r-a-s-p-", { "font-size": 13.5, fill: C.sub });
      TX(ex, 68, 196, "berry … so there are 2 r's.”", { "font-size": 13.5, fill: C.sub });
      var stopTok = chip(ex, 68, 212, 150, 30, "<|end_of_thinking|>", "#2a1a22", C.red, C.red, 12.5);
      var strike = S("line", { x1: 72, y1: 227, x2: 214, y2: 227, stroke: C.red, "stroke-width": 2 }, ex);
      TX(ex, 232, 232, "← suppressed!", { "font-size": 13, fill: C.red, "font-weight": 700 });
      var waitTok = chip(ex, 68, 252, 70, 30, "“Wait”", "#1d2430", C.yellow, C.yellow, 13);
      TX(ex, 152, 272, "← appended instead", { "font-size": 13, fill: C.yellow });
      TX(ex, 68, 310, "thinking: “…actually, r appears", { "font-size": 13.5, fill: C.sub });
      TX(ex, 68, 330, "3 times. The answer is 3.”", { "font-size": 13.5, fill: C.sub });
      var fix = chip(ex, 68, 350, 210, 34, "2  ✗  →  3  ✓  self-corrected", "#12241e", C.teal, C.teal, 14);
      items.push([ex, 0.02, 0.2]);
      items.push([stopTok.box, 0.25, 0.35]); items.push([stopTok.tx, 0.25, 0.35]);
      items.push([strike, 0.35, 0.45]);
      items.push([waitTok.box, 0.42, 0.52]); items.push([waitTok.tx, 0.42, 0.52]);
      items.push([fix.box, 0.72, 0.85]); items.push([fix.tx, 0.72, 0.85]);
      /* right: the two directions + result */
      var dir = S("g", {}, g);
      box(dir, 520, 128, 390, 88, "(I) MAXIMUM thinking", "append end-of-thinking + “Final Answer:” → exit early", C.blue);
      box(dir, 520, 232, 390, 88, "(II) MINIMUM thinking", "suppress stop token, append “Wait” → keep reflecting", C.teal);
      TX(dir, 715, 356, "AIME24 (pass@1):", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var r1 = S("g", {}, dir);
      TX(r1, 545, 386, "w/o budget forcing", { "font-size": 14, fill: C.sub });
      S("rect", { x: 720, y: 372, width: 120, height: 18, rx: 4, fill: C.blue, opacity: 0.85 }, r1);
      TX(r1, 848, 386, "50%", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var r2 = S("g", {}, dir);
      TX(r2, 545, 414, "s1-32B + budget forcing", { "font-size": 14, fill: C.sub });
      S("rect", { x: 720, y: 400, width: 137, height: 18, rx: 4, fill: C.teal }, r2);
      TX(r2, 865, 414, "57%", { "font-size": 14, "font-weight": 700, fill: C.teal });
      items.push([dir, 0.1, 0.28]);
      items.push([r1, 0.55, 0.68]); items.push([r2, 0.66, 0.8]);
      return { update: fades(items) };
    });

  /* ============ scene 3 — test-time scaling: more thinking tokens, more accuracy ============ */
  step("Plot accuracy against thinking tokens on AIME24 and a clean scaling law appears: the more s1-32B is forced to think, the better it does — f(7,320 tokens) = 57%. The paper measures three things: Control (can you hit a target compute?), Scaling (does accuracy rise with compute?), Performance (best accuracy). Budget forcing is the only baseline with 100% control AND a positive slope.",
    "Table 3: BF = 100% control, slope +15 · TCC 40% / −24 · SCC 60% / +3 · CCC 50% / +25 · RS 100% / −35",
    function (g) {
      var items = [];
      /* axes */
      var ax = S("g", {}, g);
      S("line", { x1: 90, y1: 420, x2: 560, y2: 420, stroke: C.line, "stroke-width": 1.5 }, ax);
      S("line", { x1: 90, y1: 420, x2: 90, y2: 130, stroke: C.line, "stroke-width": 1.5 }, ax);
      TX(ax, 325, 452, "thinking tokens  (test-time compute) →", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      var ylab = TX(ax, 62, 275, "AIME24 accuracy →", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      ylab.setAttribute("transform", "rotate(-90 62 275)");
      /* baseline 50% dashed */
      var base = S("g", {}, g);
      S("line", { x1: 90, y1: 330, x2: 560, y2: 330, stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "5 5" }, base);
      TX(base, 480, 322, "50% without budget forcing", { "font-size": 12.5, fill: C.dim });
      items.push([ax, 0.02, 0.15]);
      items.push([base, 0.15, 0.28]);
      /* the curve: piecewise, rising to (7320, 57%) */
      var pts = [[100, 396], [180, 384], [260, 362], [340, 348], [420, 340], [500, 334], [545, 331]];
      var dPath = "M" + pts.map(function (p) { return p[0] + "," + p[1]; }).join(" L");
      var curve = S("path", { d: dPath, fill: "none", stroke: C.teal, "stroke-width": 2.4, "stroke-linejoin": "round" }, g);
      var len = 600;
      curve.setAttribute("stroke-dasharray", len);
      var dots = [];
      for (var i = 1; i < pts.length; i++) {
        (function (i) {
          var c = S("circle", { cx: pts[i][0], cy: pts[i][1], r: 4.5, fill: C.teal }, g);
          dots.push([c, 0.3 + 0.5 * (i / (pts.length - 1)), 0.36 + 0.5 * (i / (pts.length - 1))]);
        })(i);
      }
      var last = S("g", {}, g);
      S("circle", { cx: 545, cy: 331, r: 6.5, fill: C.teal, stroke: C.ink, "stroke-width": 1.5 }, last);
      TX(last, 535, 308, "f(7,320) = 57%", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
      dots.push([last, 0.85, 0.95]);
      /* right: mini table of baselines */
      var tb = S("g", {}, g);
      TX(tb, 620, 140, "AIME24 baselines (Table 3):", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var rows = [
        ["BF", "100%", "+15", "56.7", C.teal],
        ["TCC", "40%", "−24", "40.0", C.red],
        ["SCC", "60%", "+3", "36.7", C.dim],
        ["CCC", "50%", "+25", "36.7", C.dim],
        ["RS", "100%", "−35", "40.0", C.red]
      ];
      TX(tb, 620, 168, "method", { "font-size": 12.5, fill: C.dim });
      TX(tb, 705, 168, "control", { "font-size": 12.5, fill: C.dim });
      TX(tb, 790, 168, "scaling", { "font-size": 12.5, fill: C.dim });
      TX(tb, 870, 168, "perf", { "font-size": 12.5, fill: C.dim });
      for (var r = 0; r < rows.length; r++) {
        var rw = S("g", {}, tb);
        TX(rw, 620, 196 + r * 30, rows[r][0], { "font-size": 14, "font-weight": 700, fill: rows[r][4] });
        TX(rw, 705, 196 + r * 30, rows[r][1], { "font-size": 14, fill: C.sub });
        TX(rw, 790, 196 + r * 30, rows[r][2], { "font-size": 14, fill: C.sub });
        TX(rw, 870, 196 + r * 30, rows[r][3] + "%", { "font-size": 14, fill: C.sub });
        items.push([rw, 0.4 + r * 0.1, 0.5 + r * 0.1]);
      }
      var note = TX(tb, 620, 380, "models can't count tokens → TCC fails;", { "font-size": 12.5, fill: C.dim });
      var note2 = TX(tb, 620, 398, "“Wait”-style forcing just works", { "font-size": 12.5, fill: C.dim });
      items.push([note, 0.9, 0.97]);
      items.push([note2, 0.9, 0.97]);
      var fx = fades(items);
      return {
        update: function (t) {
          fx(t);
          curve.setAttribute("stroke-dashoffset", String(len * (1 - ease(clamp((t - 0.3) / 0.55, 0, 1)))));
          for (var i = 0; i < dots.length; i++) dots[i][0].setAttribute("opacity", clamp((t - dots[i][1]) / (dots[i][2] - dots[i][1]), 0, 1));
        }
      };
    });

  /* ============ scene 4 — sequential beats parallel sampling ============ */
  step("Two ways to spend test-time compute: sample MANY answers in parallel and majority-vote, or think LONGER sequentially. On Qwen2.5-32B-Instruct, 64 parallel samples with majority voting never catch up with a single s1-32B chain stretched by budget forcing — sequential thinking wins.",
    "Fig 4: parallel voting (64 samples, temp 1) stays below s1-32B + budget forcing",
    function (g) {
      var items = [];
      /* left panel: sequential */
      var L = S("g", {}, g);
      S("rect", { x: 55, y: 120, width: 410, height: 320, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.3 }, L);
      TX(L, 260, 150, "SEQUENTIAL — s1-32B + BF", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(L, 260, 172, "one chain, more tokens each step", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 100, y1: 400, x2: 430, y2: 400, stroke: C.line, "stroke-width": 1.2 }, L);
      S("line", { x1: 100, y1: 400, x2: 100, y2: 200, stroke: C.line, "stroke-width": 1.2 }, L);
      var seq = S("path", { d: "M105,382 L180,362 L255,338 L330,318 L405,300 L430,296", fill: "none", stroke: C.teal, "stroke-width": 2.6 }, L);
      var seqD = S("circle", { cx: 430, cy: 296, r: 6, fill: C.teal, stroke: C.ink, "stroke-width": 1.4 }, L);
      TX(L, 420, 280, "57%", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
      TX(L, 265, 424, "thinking tokens →", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      items.push([L, 0.03, 0.18]);
      items.push([seq, 0.2, 0.5]);
      items.push([seqD, 0.5, 0.6]);
      /* right panel: parallel */
      var R = S("g", {}, g);
      S("rect", { x: 495, y: 120, width: 410, height: 320, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 1.3 }, R);
      TX(R, 700, 150, "PARALLEL — majority vote", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(R, 700, 172, "Qwen2.5-32B-Instruct, 64 samples @ temp 1", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 540, y1: 400, x2: 870, y2: 400, stroke: C.line, "stroke-width": 1.2 }, R);
      S("line", { x1: 540, y1: 400, x2: 540, y2: 200, stroke: C.line, "stroke-width": 1.2 }, R);
      var votes = [[545, 388, "2"], [600, 372, "4"], [655, 362, "8"], [710, 356, "16"], [765, 352, "32"], [820, 350, "64"]];
      var vpath = S("path", { d: "M" + votes.map(function (p) { return p[0] + "," + p[1]; }).join(" L"), fill: "none", stroke: C.orange, "stroke-width": 2.2 }, R);
      for (var i = 0; i < votes.length; i++) {
        var v = S("circle", { cx: votes[i][0], cy: votes[i][1], r: 4, fill: C.orange }, R);
        TX(R, votes[i][0], 420, votes[i][2], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        items.push([v, 0.25 + i * 0.07, 0.33 + i * 0.07]);
      }
      TX(R, 705, 448, "# samples voted →", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var gapTx = TX(R, 700, 250, "curve flattens — never catches up", { "font-size": 13, fill: C.orange, "text-anchor": "middle", "font-weight": 600 });
      items.push([R, 0.1, 0.25]);
      items.push([vpath, 0.25, 0.65]);
      items.push([gapTx, 0.7, 0.85]);
      var verdict = TX(g, 480, 476, "depth > width: stretching one chain beats voting over many", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      items.push([verdict, 0.85, 1.0]);
      return { update: fades(items) };
    });

  /* ============ scene 5 — headline result: 1K examples vs o1-preview ============ */
  step("The headline (Table 1, pass@1, greedy): trained on just 1,000 examples in 26 minutes, s1-32B beats o1-preview on AIME24 (56.7 vs 44.6) and MATH500 (93.0 vs 85.5), and lands within striking distance on GPQA Diamond (59.6 vs 73.3) — at a fraction of the training compute.",
    "s1: 1K examples · 7 GPU-hours · AIME24 50% → 57% with budget forcing alone",
    function (g) {
      var items = [];
      var bench = ["AIME24", "MATH500", "GPQA Diamond"];
      var series = [
        { name: "o1-preview (N.A.)", c: C.purple, vals: [44.6, 85.5, 73.3] },
        { name: "Qwen2.5-32B-Instruct", c: C.dim, vals: [26.7, 84.0, 49.0] },
        { name: "s1-32B (1K, +BF)", c: C.teal, vals: [56.7, 93.0, 59.6] }
      ];
      var x0 = 150, gw = 240, bw = 46, bgap = 14, yBase = 430, hMax = 250, pmax = 100;
      var head = S("g", {}, g);
      TX(head, x0 - 20, 130, "pass@1 accuracy (%)", { "font-size": 13, fill: C.dim });
      /* legend — stacked top-right, clear of the tallest bars (tops ≥ 188) */
      var lx = 716;
      for (var s = 0; s < series.length; s++) {
        var lg = S("g", {}, head);
        var ly = 106 + s * 22;
        S("rect", { x: lx, y: ly, width: 13, height: 13, rx: 3, fill: series[s].c }, lg);
        TX(lg, lx + 21, ly + 11, series[s].name, { "font-size": 13.5, fill: C.sub });
        items.push([lg, 0.05 + s * 0.06, 0.15 + s * 0.06]);
      }
      items.push([head, 0.02, 0.15]);
      S("line", { x1: x0 - 30, y1: yBase, x2: 900, y2: yBase, stroke: C.line, "stroke-width": 1.4 }, g);
      for (var b = 0; b < 3; b++) {
        var grp = S("g", {}, g);
        var cx = x0 + b * gw + 30;
        TX(grp, cx + (3 * bw + 2 * bgap) / 2 - 20, yBase + 26, bench[b], { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        for (var s2 = 0; s2 < 3; s2++) {
          var v = series[s2].vals[b];
          var h = Math.round(hMax * v / pmax);
          var bx = cx + s2 * (bw + bgap);
          var bar = S("rect", { x: bx, y: yBase - h, width: bw, height: h, rx: 4, fill: series[s2].c, opacity: 0.9 }, grp);
          var vt = TX(grp, bx + bw / 2, yBase - h - 8, v.toFixed(1), { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
          items.push([bar, 0.2 + b * 0.18 + s2 * 0.04, 0.32 + b * 0.18 + s2 * 0.04]);
          items.push([vt, 0.28 + b * 0.18 + s2 * 0.04, 0.4 + b * 0.18 + s2 * 0.04]);
        }
        items.push([grp, 0.15 + b * 0.18, 0.25 + b * 0.18]);
      }
      var punch = TX(g, 525, 484, "+12 pts over o1-preview on AIME24 with 1,000 training examples", { "font-size": 15.5, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      items.push([punch, 0.82, 0.95]);
      return { update: fades(items) };
    });

  /* ============ mount / player ============ */
  function mount(el) {
    if (!el) return;
    el.innerHTML = "";
    var root = document.createElement("div");
    root.setAttribute("cssText", "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:inherit;");
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;max-width:960px;margin:0 auto;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "s1: Simple Test-Time Scaling", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "1,000 curated examples + budget forcing: a 32B model that thinks longer, scaling test-time compute.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gg = S("g", { display: "none" }, svg);
      var api = st.build(gg);
      return { st: st, g: gg, api: api };
    });
    var defs = S("defs", {}, svg);
    var mk = S("marker", { id: "mArr", viewBox: "0 0 8 8", refX: 7, refY: 4, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0,0 L8,4 L0,8 z", fill: C.dim }, mk);
    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    ctl.setAttribute("cssText", "display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap;");
    var btnCss = "background:#1b2230;color:#c6d0da;border:1px solid #2a3542;border-radius:8px;padding:5px 12px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev"; bPrev.setAttribute("cssText", btnCss);
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause"; bPlay.setAttribute("cssText", btnCss);
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶"; bNext.setAttribute("cssText", btnCss);
    var capTx = document.createElement("span");
    capTx.setAttribute("cssText", "flex:1 1 240px;font-size:14px;color:#c6d0da;min-width:200px;");
    var indTx = document.createElement("span");
    indTx.setAttribute("cssText", "font-size:13px;color:#66737f;white-space:nowrap;");
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(svg); root.appendChild(ctl); el.appendChild(root);
    var DUR = 2600, HOLD = 500;
    var idx = 0, t = 1, playing = false, last = 0, holdLeft = 0;
    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      var i;
      for (i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(now) {
      if (!last) last = now;
      var dt = now - last; last = now;
      if (playing) {
        if (t < 1) { t += dt / DUR; if (t > 1) { t = 1; holdLeft = HOLD; } }
        else if (holdLeft > 0) { holdLeft -= dt; if (holdLeft <= 0 && idx < scenes.length - 1) { idx++; t = 0; } else if (holdLeft <= 0) { playing = false; } }
        else { idx = (idx + 1) % scenes.length; t = 0; }
        render();
      }
      requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; playing = false; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 1; playing = false; render(); };
    bPlay.onclick = function () { playing = !playing; if (playing && t >= 1) { t = 0; holdLeft = 0; } last = 0; render(); };
    if (el._pwaDestroy) el._pwaDestroy();
    el._pwaDestroy = function () { playing = false; };
    render();
    requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();