/* MAD: MULTI-AGENT DEBATE - animation.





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
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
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


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }

  /* ---------- scene 1: the Degeneration-of-Thought problem ---------- */
  step("DoT: self-reflection drifts away from the right answer instead of fixing it.",
    "The model rewords its biased first instinct instead of thinking differently.", function (g) {
    var b1 = box(g, 40, 112, 430, 190, C.red);
    txt(g, 60, 140, "THE SELF-REFLECTION LOOP", { "font-size": 15, fill: C.red, "font-weight": 700 });
    var steps = [["1", "generate an answer", C.ink], ["2", "ask the SAME LLM to critique it", C.ink],
                 ["3", "revise... and repeat", C.ink]];
    for (var i = 0; i < 3; i++) {
      txt(g, 64, 172 + i * 30, steps[i][0] + ".", { "font-size": 14, fill: C.dim });
      txt(g, 88, 172 + i * 30, steps[i][1], { "font-size": 14, fill: steps[i][2] });
    }
    var lp = S("path", { d: "M 380 168 C 430 168 430 238 380 238", fill: "none",
      stroke: C.red, "stroke-width": 2 }, g);
    txt(g, 60, 268, "disagreement between iterations collapses", { "font-size": 13, fill: C.orange, "font-weight": 700 });
    txt(g, 60, 290, "-> rewording, not rethinking", { "font-size": 13.5, fill: C.sub });
    var b2 = box(g, 500, 112, 420, 190, C.blue);
    txt(g, 520, 140, "MEASURED ON COMMON MT + CIAR", { "font-size": 15, fill: C.blue, "font-weight": 700 });
    txt(g, 520, 170, "Chinese->English translation where literal wording", { "font-size": 13.5, fill: C.ink });
    txt(g, 520, 190, "is usually wrong (lexical / contextless / contextual)", { "font-size": 13.5, fill: C.ink });
    txt(g, 520, 218, "CIAR: 200 arithmetic questions where intuition misleads", { "font-size": 13.5, fill: C.ink });
    txt(g, 520, 246, "plain GPT-3.5-Turbo: 26.0%  -  Self-Reflect: 27.5%", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    txt(g, 520, 274, "the model keeps defending its first instinct", { "font-size": 13.5, fill: C.sub });
    var chips = [["1  Bias & distorted perception", C.red],
                 ["2  Rigidity, resists change", C.orange],
                 ["3  Limited external feedback", C.blue]];
    txt(g, 40, 336, "three causes of Degeneration-of-Thought:", { "font-size": 14.5, fill: C.ink });
    var cs = [];
    for (var i = 0; i < 3; i++) {
      var x = 40 + i * 300;
      var b = box(g, x, 352, 284, 44, chips[i][1]);
      cs.push(b);
      txt(g, x + 16, 380, chips[i][0], { "font-size": 13.5, fill: chips[i][1], "font-weight": 700 });
    }
    var v = txt(g, 40, 440, "the fix: replace one introspecting model with agents that MUST disagree - plus a judge", { "font-size": 15.5, fill: C.teal, "font-weight": 700 });
    return { update: function (t) {
      O(b1, F(t, 0, 0.15)); O(lp, F(t, 0.15, 0.3)); O(b2, F(t, 0.3, 0.45));
      for (var i = 0; i < 3; i++) O(cs[i], F(t, 0.5 + i * 0.08, 0.63 + i * 0.08));
      O(v, F(t, 0.82, 0.95));
    } };
  });

  /* ---------- scene 2: the MAD framework ---------- */
  step("MAD: two debaters in a 'tit for tat' state, a judge with two modes.",
    "Meta prompt sets the topic, the debaters, and the 3-round limit; history H is the shared whiteboard.", function (g) {
    var mp = box(g, 40, 110, 300, 96, C.purple);
    txt(g, 56, 136, "META PROMPT", { "font-size": 14, fill: C.purple, "font-weight": 700 });
    txt(g, 56, 158, "topic + N debaters + limit 3", { "font-size": 13, fill: C.ink });
    txt(g, 56, 178, "'not necessary to fully agree...'", { "font-size": 12.5, fill: C.sub });
    txt(g, 56, 196, "objective: find the correct answer", { "font-size": 12.5, fill: C.sub });
    arrow(g, 350, 158, 392, 158, C.sub, true);
    var aff = box(g, 400, 110, 230, 130, C.red);
    txt(g, 416, 136, "AFFIRMATIVE DEBATER", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
    txt(g, 416, 160, "'You are affirmative side.", { "font-size": 12.5, fill: C.ink });
    txt(g, 416, 178, " Please express your", { "font-size": 12.5, fill: C.ink });
    txt(g, 416, 196, "viewpoints.'", { "font-size": 12.5, fill: C.ink });
    txt(g, 416, 222, "answers first: D1(H) = h", { "font-size": 12.5, fill: C.orange });
    var neg = box(g, 400, 290, 230, 130, C.blue);
    txt(g, 416, 316, "NEGATIVE DEBATER", { "font-size": 13.5, fill: C.blue, "font-weight": 700 });
    txt(g, 416, 340, "'You are negative side.", { "font-size": 12.5, fill: C.ink });
    txt(g, 416, 358, " You disagree... Provide", { "font-size": 12.5, fill: C.ink });
    txt(g, 416, 376, "your reasons and answer.'", { "font-size": 12.5, fill: C.ink });
    txt(g, 416, 402, "attacks the last claim in H", { "font-size": 12.5, fill: C.orange });
    arrow(g, 515, 248, 515, 283, C.red, false);
    arrow(g, 555, 282, 555, 247, C.blue, false);
    txt(g, 585, 270, "tit for tat", { "font-size": 12.5, fill: C.sub });
    arrow(g, 640, 350, 700, 300, C.sub, true);
    arrow(g, 640, 170, 700, 220, C.sub, true);
    var jd = box(g, 710, 190, 210, 140, C.teal);
    txt(g, 726, 216, "JUDGE", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    txt(g, 726, 240, "reads history H each round:", { "font-size": 12.5, fill: C.ink });
    txt(g, 726, 262, "Jd(H) = True  -> over", { "font-size": 12.5, fill: C.teal });
    txt(g, 726, 282, "Jd(H) = False -> next round", { "font-size": 12.5, fill: C.sub });
    txt(g, 726, 302, "limit hit -> a = Je(H)", { "font-size": 12.5, fill: C.orange });
    var fin = txt(g, 726, 362, "final solution", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    arrow(g, 815, 338, 815, 352, C.teal, false);
    var loop = S("path", { d: "M 705 250 C 660 250 660 150 690 140", fill: "none", stroke: C.orange,
      "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
    txt(g, 40, 460, "each turn is conditioned on the debate history H - arguments are replies, not solo answers", { "font-size": 14, fill: C.sub });
    return { update: function (t) {
      O(mp, F(t, 0, 0.12)); O(aff, F(t, 0.15, 0.3)); O(neg, F(t, 0.35, 0.5));
      O(jd, F(t, 0.55, 0.72)); O(loop, F(t, 0.72, 0.85)); O(fin, F(t, 0.85, 0.97));
    } };
  });

  /* ---------- scene 3: how hard should they argue? ---------- */
  step("Tit-for-tat is a knob: some conflict is required, maximal conflict backfires.",
    "The meta prompt's disagreement instruction is tuned per level; outcomes measured on Lexical.", function (g) {
    txt(g, 40, 122, "ambiguity resolution across debate levels 0-3 (Lexical subset) - red line", { "font-size": 13.5, fill: C.dim });
    S("line", { x1: 90, y1: 400, x2: 560, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
    var bars = [];
    var hs = [100, 112, 160, 138];
    for (var i = 0; i < 4; i++) {
      var x0 = 120 + i * 110;
      var b = S("rect", { x: x0, y: 400, width: 60, height: 0, fill: C.purple,
        "fill-opacity": 0.6, rx: 4 }, g);
      bars.push([b, hs[i]]);
      txt(g, x0 + 30, 424, "level " + i, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    }
    txt(g, 40, 192, "levels 0-1: agents barely clash - almost no debate", { "font-size": 12.5, fill: C.dim });
    var pts = [[150, 300], [260, 288], [370, 240], [480, 262]];
    var line = S("polyline", { points: pts.map(function (p) { return p.join(","); }).join(" "),
      fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
    var dots = [];
    for (var i = 0; i < 4; i++)
      dots.push(S("circle", { cx: pts[i][0], cy: pts[i][1], r: 5, fill: C.red }, g));
    var best = txt(g, 40, 164, "level 2 wins: clash, but common ground stays possible", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
    var b3 = box(g, 600, 130, 320, 200, C.orange);
    txt(g, 618, 158, "THE OVERDOSE CASE", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    txt(g, 618, 186, "'must disagree with each other", { "font-size": 13, fill: C.ink });
    txt(g, 618, 204, "on every point'", { "font-size": 13, fill: C.ink });
    txt(g, 618, 232, "disagreement 0.988 - NOT the best", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
    txt(g, 618, 260, "unbroken conflict = polarization:", { "font-size": 12.5, fill: C.sub });
    txt(g, 618, 278, "the debate becomes about winning", { "font-size": 12.5, fill: C.sub });
    txt(g, 618, 296, "the argument, not seeking truth", { "font-size": 12.5, fill: C.sub });
    var n2 = txt(g, 60, 462, "rule of thumb: force agents to challenge each other - but never force them to reject everything", { "font-size": 14, fill: C.ink, "font-weight": 700 });
    return { update: function (t) {
      var gr = ease(Math.min(1, t / 0.6));
      for (var i = 0; i < 4; i++) {
        bars[i][0].setAttribute("height", bars[i][1] * gr);
        bars[i][0].setAttribute("y", 400 - bars[i][1] * gr);
        O(dots[i], F(t, 0.45 + i * 0.06, 0.55 + i * 0.06));
      }
      O(line, F(t, 0.4, 0.65));
      O(b3, F(t, 0.65, 0.8)); O(best, F(t, 0.8, 0.9)); O(n2, F(t, 0.88, 0.98));
    } };
  });

  /* ---------- scene 4: adaptive break ---------- */
  step("Adaptive break: stop the debate the moment the answer is clear.",
    "Most examples are solved in a single round; forcing longer debates hurts.", function (g) {
    txt(g, 40, 122, "COMET vs forced iteration count (Lexical) - orange dashed line = adaptive break", { "font-size": 13.5, fill: C.dim });
    S("line", { x1: 80, y1: 420, x2: 900, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g);
    var ab = S("line", { x1: 80, y1: 250, x2: 900, y2: 250, stroke: C.orange,
      "stroke-width": 2.5, "stroke-dasharray": "8 6" }, g);
    var abl = txt(g, 600, 236, "adaptive break - the answer to beat", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    var mad = [[140, 258], [290, 262], [440, 272], [590, 282], [740, 292], [880, 302]];
    var srf = [[140, 258], [290, 290], [440, 302], [590, 312], [740, 322], [880, 316]];
    function poly(pts, col) {
      return S("polyline", { points: pts.map(function (p) { return p.join(","); }).join(" "),
        fill: "none", stroke: col, "stroke-width": 2.5 }, g);
    }
    var pm = poly(mad, C.red), ps = poly(srf, C.blue);
    var ds = [], ds2 = [];
    for (var i = 0; i < 6; i++) {
      ds.push(S("circle", { cx: mad[i][0], cy: mad[i][1], r: 4.5, fill: C.red }, g));
      ds2.push(S("circle", { cx: srf[i][0], cy: srf[i][1], r: 4, fill: C.blue }, g));
      txt(g, mad[i][0], 448, i === 0 ? "first answer" : "forced round " + i, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    txt(g, 120, 170, "MAD (red) beats Self-Reflection (blue) at every forced count,", { "font-size": 13.5, fill: C.ink });
    txt(g, 120, 190, "but no fixed round reaches the adaptive break - easy questions need ONE round.", { "font-size": 13.5, fill: C.ink });
    var l1 = txt(g, 750, 352, "Self-Reflect", { "font-size": 12.5, fill: C.blue });
    return { update: function (t) {
      O(ab, F(t, 0.1, 0.3)); O(abl, F(t, 0.2, 0.35));
      O(pm, F(t, 0.3, 0.5)); O(ps, F(t, 0.35, 0.55));
      for (var i = 0; i < 6; i++) {
        O(ds[i], F(t, 0.35 + i * 0.05, 0.45 + i * 0.05));
        O(ds2[i], F(t, 0.4 + i * 0.05, 0.5 + i * 0.05));
      }
      O(l1, F(t, 0.6, 0.72));
    } };
  });

  /* ---------- scene 5: who should judge? (Table 5) ---------- */
  step("Judge analysis: debater quality sets the ceiling; the judge's LLM matters second.",
    "Table 5 - same debate, four judge/debater LLM combinations.", function (g) {
    var rows = [["Vicuna debaters, Vicuna judge", 79.9, "3.20", C.gray],
                ["Vicuna debaters, Turbo judge", 80.4, "3.25", C.gray],
                ["Turbo debaters, Vicuna judge", 83.2, "3.47", C.teal],
                ["Turbo debaters, Turbo judge", 84.4, "3.69", C.teal]];
    txt(g, 40, 122, "COMET (bar) and HUMAN score (label) on Common MT", { "font-size": 13.5, fill: C.dim });
    var bars = [], hums = [], labs = [];
    for (var i = 0; i < 4; i++) {
      var y = 150 + i * 66;
      labs.push(txt(g, 40, y + 4, rows[i][0], { "font-size": 13.5, fill: C.sub }));
      var w = (rows[i][1] - 76) * 22;
      var b = S("rect", { x: 330, y: y - 14, width: 0, height: 26, rx: 5,
        fill: rows[i][3], "fill-opacity": 0.85 }, g);
      bars.push([b, w]);
      hums.push(txt(g, 330 + 0, y + 5, "", { "font-size": 13, fill: C.ink, "font-weight": 700 }));
    }
    var note1 = txt(g, 40, 430, "better debaters move COMET by ~4.5 points; swapping the judge costs <1.3", { "font-size": 14, fill: C.ink, "font-weight": 700 });
    var note2 = txt(g, 40, 458, "and the judge is not impartial: it tends to pick the side driven by its own LLM -", { "font-size": 13.5, fill: C.orange });
    var note3 = txt(g, 40, 480, "so use ONE LLM for all roles, or clearly distinct ones.", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
    return { update: function (t) {
      var gr = ease(Math.min(1, t / 0.65));
      for (var i = 0; i < 4; i++) {
        O(labs[i], F(t, 0.05 + i * 0.08, 0.18 + i * 0.08));
        bars[i][0].setAttribute("width", bars[i][1] * gr);
        hums[i].setAttribute("x", 340 + bars[i][1] * gr);
        hums[i].textContent = rows[i][1].toFixed(1) + "  (human " + rows[i][2] + ")";
        O(hums[i], F(t, 0.35 + i * 0.08, 0.5 + i * 0.08));
      }
      O(note1, F(t, 0.72, 0.84)); O(note2, F(t, 0.82, 0.92)); O(note3, F(t, 0.88, 0.97));
    } };
  });

  /* ---------- scene 6: headline results ---------- */
  step("Headline: GPT-3.5-Turbo + MAD surpasses GPT-4 on Common MT.",
    "Table 1 (Lexical ambiguity) and Table 3 (Counter-Intuitive AR accuracy).", function (g) {
    txt(g, 40, 120, "Common MT, lexical subset - COMET bars, human score under", { "font-size": 13.5, fill: C.dim });
    var bars = [], vals = [], hu = [];
    var cols = [["GPT-4", 82.0, "3.41", C.purple], ["Turbo", 80.3, "3.14", C.gray],
                ["+Self-Ref", 81.0, "3.43", C.gray], ["+MAD", 82.0, "3.78", C.teal]];
    S("line", { x1: 60, y1: 300, x2: 470, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g);
    for (var i = 0; i < 4; i++) {
      var x0 = 75 + i * 100;
      var h = (cols[i][1] - 78) * 22;
      var b = S("rect", { x: x0, y: 300, width: 58, height: 0, rx: 4,
        fill: cols[i][3], "fill-opacity": 0.85 }, g);
      bars.push([b, h]);
      vals.push(txt(g, x0 + 29, 0, "", { "font-size": 13, fill: cols[i][3],
        "font-weight": 700, "text-anchor": "middle" }));
      hu.push(txt(g, x0 + 29, 322, "human " + cols[i][2], { "font-size": 12,
        fill: i === 3 ? C.teal : C.sub, "text-anchor": "middle" }));
      txt(g, x0 + 29, 346, cols[i][0], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    }
    var win = txt(g, 60, 386, "MAD ties GPT-4 on COMET; humans rate it 3.78 vs 3.41", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    txt(g, 540, 120, "CIAR accuracy (%)", { "font-size": 13.5, fill: C.dim });
    var b2 = [], v2 = [];
    var cols2 = [["Turbo", 26.0, C.gray], ["+MAD", 37.0, C.teal], ["GPT-4", 51.0, C.purple]];
    S("line", { x1: 560, y1: 300, x2: 900, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g);
    for (var i = 0; i < 3; i++) {
      var x0 = 585 + i * 110;
      var h = cols2[i][1] * 3.4;
      var r = S("rect", { x: x0, y: 300, width: 58, height: 0, rx: 4,
        fill: cols2[i][2], "fill-opacity": 0.85 }, g);
      b2.push([r, h]);
      v2.push(txt(g, x0 + 29, 0, "", { "font-size": 13, fill: cols2[i][2],
        "font-weight": 700, "text-anchor": "middle" }));
      txt(g, x0 + 29, 322, cols2[i][0], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    }
    var win2 = txt(g, 540, 360, "debate lifts the small model 26.0 -> 37.0,", { "font-size": 13.5, fill: C.ink });
    var win3 = txt(g, 540, 382, "above every self-correction baseline", { "font-size": 13.5, fill: C.ink });
    var bot = txt(g, 60, 452, "prompt-time coordination of a small model can outrank a bigger one", { "font-size": 15.5, fill: C.orange, "font-weight": 700 });
    return { update: function (t) {
      var gr = ease(Math.min(1, t / 0.65));
      for (var i = 0; i < 4; i++) {
        bars[i][0].setAttribute("height", bars[i][1] * gr);
        bars[i][0].setAttribute("y", 300 - bars[i][1] * gr);
        vals[i].setAttribute("y", 292 - bars[i][1] * gr);
        vals[i].textContent = cols[i][1].toFixed(1);
        O(vals[i], gr);
        O(hu[i], F(t, 0.5 + i * 0.06, 0.62 + i * 0.06));
      }
      for (var i = 0; i < 3; i++) {
        b2[i][0].setAttribute("height", b2[i][1] * gr);
        b2[i][0].setAttribute("y", 300 - b2[i][1] * gr);
        v2[i].setAttribute("y", 292 - b2[i][1] * gr);
        v2[i].textContent = cols2[i][1].toFixed(1);
        O(v2[i], gr);
      }
      O(win, F(t, 0.72, 0.84)); O(win2, F(t, 0.75, 0.87)); O(win3, F(t, 0.8, 0.9));
      O(bot, F(t, 0.88, 0.98));
    } };
  });

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "MAD: MULTI-AGENT DEBATE", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Liang et al. (EMNLP 2024): debaters argue, a judge stops the debate - Turbo+MAD beats GPT-4 on Common MT", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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