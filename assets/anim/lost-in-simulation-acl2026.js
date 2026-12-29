/* Contrastive Decoding: Open-ended Text Generation as Optimization (ACL 2023)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/lost-in-simulation-acl2026.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: the simulated user ---------- */
  step("Agentic benchmarks scale by simulating the user with an LLM - unvalidated",
    "tau-bench style evals pit an agent against an LLM 'user'; nobody checked whether that stands in for real people",
    function (g) {
      S("rect", { x: 80, y: 170, width: 300, height: 150, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.4 }, g);
      TX(g, 100, 200, "AGENT (GPT-4o)", { "font-size": 15, fill: C.blue, "font-weight": 700 });
      TX(g, 100, 226, "tool calls, policy rules,", { "font-size": 13, fill: C.sub });
      TX(g, 100, 244, "database updates over many turns", { "font-size": 13, fill: C.sub });
      TX(g, 100, 272, "success = DB state matches ground truth", { "font-size": 12, fill: C.dim });
      S("rect", { x: 580, y: 170, width: 300, height: 150, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 1.4 }, g);
      TX(g, 600, 200, "'USER' = ANOTHER LLM", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      TX(g, 600, 226, "cheap, scalable, automated -", { "font-size": 13, fill: C.sub });
      TX(g, 600, 244, "the standard trick in agent evals", { "font-size": 13, fill: C.sub });
      TX(g, 600, 272, "one user LLM per benchmark, usually", { "font-size": 12, fill: C.dim });
      S("line", { x1: 390, y1: 225, x2: 570, y2: 225, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 390, y1: 260, x2: 570, y2: 260, stroke: C.line, "stroke-width": 1.5 }, g);
      var q = TX(g, 480, 160, "?", { "font-size": 34, fill: C.red, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
      var qs = TX(g, 480, 366, "Do simulated users predict what REAL users do?", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var qs2 = TX(g, 480, 392, "robustness across user LLMs - validity vs humans - fairness across populations", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ban = TX(g, 480, 448, "this paper: 4 countries, real users, tau-bench retail - the proxy fails all 3 tests", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return { update: function (t) {
        q.setAttribute("opacity", clamp(t * 3, 0, 1));
        qs.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
        qs2.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        ban.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
      } };
    });

  /* ---------- scene 2: method ---------- */
  step("Method: 115 retail tasks -> 18 difficulty-balanced tasks -> real-user study",
    "GPT-4o agent everywhere; humans from the US, India, Kenya and Nigeria chat with it through a Streamlit interface",
    function (g) {
      var steps = [
        ["115", "retail tasks", "tau-bench"],
        ["x5", "GPT-4o runs", "difficulty bins 0-100%"],
        ["18", "tasks kept", "3 per difficulty bin"],
        ["~40", "humans per group", "4 countries x dialect/age"]
      ];
      for (var i = 0; i < steps.length; i++) {
        var bx = 70 + i * 230;
        S("rect", { x: bx, y: 140, width: 190, height: 110, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g);
        TX(g, bx + 95, 180, steps[i][0], { "font-size": 26, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
        TX(g, bx + 95, 204, steps[i][1], { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        TX(g, bx + 95, 226, steps[i][2], { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
        if (i < 3) S("line", { x1: bx + 195, y1: 195, x2: bx + 225, y2: 195, stroke: C.line, "stroke-width": 1.5 }, g);
      }
      var rows = [];
      var rowsData = [
        ["US: SAE vs AAVE", "ages 18-34 / 35-54 / 55+ (AAVE 55+ n=22)"],
        ["India, Kenya, Nigeria", "18-34 only; Prolific + snowball sampling"],
        ["each human: 4 tasks", "2 hard (0-40%) + 2 moderate (60-100%)"]
      ];
      for (var j = 0; j < rowsData.length; j++) {
        var ry = 300 + j * 46;
        var chip = S("rect", { x: 80, y: ry, width: 800, height: 36, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
        var l1 = TX(g, 100, ry + 23, rowsData[j][0], { "font-size": 14, fill: C.ink, opacity: 0 });
        var l2 = TX(g, 420, ry + 23, rowsData[j][1], { "font-size": 13, fill: C.sub, opacity: 0 });
        rows.push([chip, l1, l2]);
      }
      var note = TX(g, 480, 452, "metrics: success rate + ECE - how far simulated results drift from human ones", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        for (var k = 0; k < rows.length; k++) {
          var op = clamp((t - 0.2 - k * 0.15) * 3, 0, 1);
          for (var m = 0; m < rows[k].length; m++) rows[k][m].setAttribute("opacity", op);
        }
        note.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
      } };
    });

  /* ---------- scene 3: robustness, Table 1 ---------- */
  step("Robustness fails first: the same agent scores 9 points apart",
    "Table 1 - tau-bench retail success rate (%), agent fixed to GPT-4o, only the user LLM changes (3 runs, n=115)",
    function (g) {
      var s = 2.6, base = 400;
      var users = [["GPT-4o", 67.8, "±1.2", C.blue], ["Sonnet 3.7", 67.0, "±3.3", C.blue], ["Kimi-K2-T", 71.3, "±1.9", C.orange], ["Sonnet 4.5", 75.9, "±3.5", C.red]];
      var bars = [];
      for (var i = 0; i < users.length; i++) {
        var bx = 120 + i * 140;
        var h = users[i][1] * s;
        var bar = S("rect", { x: bx, y: base, width: 64, height: 0, rx: 4, fill: users[i][3], "fill-opacity": 0.8 }, g);
        var vt = TX(g, bx + 32, base - h - 8, users[i][1].toFixed(1), { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        var sd = TX(g, bx + 32, base - h - 26, users[i][2], { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        TX(g, bx + 32, base + 22, users[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        bars.push([bar, h, vt, sd]);
      }
      S("line", { x1: 80, y1: base, x2: 640, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 80, 130, "agent success (%) - user model varies", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 660, y: 160, width: 260, height: 190, rx: 10, fill: "#141b23", stroke: C.sub, "stroke-width": 1.2 }, g);
      var t1 = TX(g, 680, 192, "Sonnet 3.7 vs Sonnet 4.5:", { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 });
      var t2 = TX(g, 680, 216, "same agent, ~9 pp apart", { "font-size": 13, fill: C.red, opacity: 0 });
      var t3 = TX(g, 680, 250, "agent==user model (GPT-4o)", { "font-size": 12, fill: C.sub, opacity: 0 });
      var t4 = TX(g, 680, 268, "pairs: steadier (sd 1.2 vs 3.3)", { "font-size": 12, fill: C.sub, opacity: 0 });
      var t5 = TX(g, 680, 302, "capability vs contamination -", { "font-size": 11, fill: C.dim, opacity: 0 });
      var t6 = TX(g, 680, 318, "hard to disentangle", { "font-size": 11, fill: C.dim, opacity: 0 });
      var note = TX(g, 480, 452, "one user LLM per benchmark is not enough - report across several user models", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var p = ease(clamp((t - 0.1 - i * 0.08) * 2.4, 0, 1));
          bars[i][0].setAttribute("height", bars[i][1] * p);
          bars[i][0].setAttribute("y", base - bars[i][1] * p);
          bars[i][2].setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
          bars[i][3].setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        }
        [t1, t2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1)); });
        [t3, t4].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1)); });
        [t5, t6].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1)); });
        note.setAttribute("opacity", clamp((t - 0.88) * 3, 0, 1));
      } };
    });  /* ---------- scene 4: validity + ECE ---------- */
  step("Validity: simulation miscalibrates - wrong in both directions",
    "US participants: agent success 45.2%, ECE 15.1 even where alignment should be best",
    function (g) {
      TX(g, 70, 130, "ECE_Human-LLM = sum_i  w_i * | s_i(Human) - s_i(LLM) |   (x100)", { "font-size": 15, fill: C.teal, "font-family": "monospace" });
      TX(g, 70, 156, "s_i = agent success with humans vs the LLM user at difficulty bin i; w_i = share of human runs there", { "font-size": 12, fill: C.sub });
      var pairs = [
        ["hardest bin (0%)", "humans 30.8%", "simulated: LOWER", C.red],
        ["moderate bin (60%)", "humans 39.0%", "simulated: HIGHER", C.orange]
      ];
      for (var i = 0; i < pairs.length; i++) {
        var py = 200 + i * 74;
        S("rect", { x: 70, y: py, width: 400, height: 58, rx: 8, fill: "#141b23", stroke: pairs[i][3], "stroke-width": 1.2 }, g);
        TX(g, 90, py + 24, pairs[i][0], { "font-size": 14, fill: C.ink, "font-weight": 700 });
        TX(g, 90, py + 46, pairs[i][1] + "  ->  " + pairs[i][2], { "font-size": 13, fill: pairs[i][3] });
      }
      var big = TX(g, 350, 400, "ECE = 15.1 (US)", { "font-size": 22, fill: C.ink, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
      var big2 = TX(g, 350, 428, "bins 1 and 4 alone: ECE 25.9", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      S("rect", { x: 560, y: 200, width: 340, height: 190, rx: 10, fill: "#141b23", stroke: C.sub, "stroke-width": 1.2 }, g);
      TX(g, 580, 230, "why it matters", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var w1 = TX(g, 580, 260, "leaderboards read too rosy on", { "font-size": 12, fill: C.sub, opacity: 0 });
      var w2 = TX(g, 580, 278, "moderate tasks, too dark on hard ones", { "font-size": 12, fill: C.sub, opacity: 0 });
      var w3 = TX(g, 580, 310, "-> deployment surprises hide", { "font-size": 12, fill: C.teal, opacity: 0 });
      var w4 = TX(g, 580, 328, "behind a comfortable benchmark", { "font-size": 12, fill: C.teal, opacity: 0 });
      var note = TX(g, 480, 468, "simulated results do not reliably predict real-user outcomes", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return { update: function (t) {
        big.setAttribute("opacity", clamp((t - 0.35) * 3, 0, 1));
        big2.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        [w1, w2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1)); });
        [w3, w4].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1)); });
        note.setAttribute("opacity", clamp((t - 0.85) * 3, 0, 1));
      } };
    });

  /* ---------- scene 5: fairness ---------- */
  step("Fairness: the proxy is worst exactly where users differ most",
    "Tables 2-3 - success rate (%) / ECE by dialect, age and country; GEE confirms the dialect gap is significant",
    function (g) {
      var s = 2.6, base = 340;
      var groups = [["SAE", 50.6, 11.7, C.teal], ["AAVE", 39.4, 20.3, C.red], ["India", 46.2, 18.9, C.orange], ["Kenya", 43.5, 15.6, C.blue], ["Nigeria", 43.7, 17.6, C.blue]];
      var bars = [];
      for (var i = 0; i < groups.length; i++) {
        var bx = 90 + i * 118;
        var h = groups[i][1] * s;
        var bar = S("rect", { x: bx, y: base, width: 56, height: 0, rx: 4, fill: groups[i][2] === 20.3 ? C.red : (i === 0 ? C.teal : C.orange), "fill-opacity": 0.8 }, g);
        var vt = TX(g, bx + 28, base - h - 8, groups[i][1].toFixed(1), { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        var ec = TX(g, bx + 28, base - h - 26, "ECE " + groups[i][2], { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        TX(g, bx + 28, base + 20, groups[i][0], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        bars.push([bar, h, vt, ec]);
      }
      S("line", { x1: 70, y1: base, x2: 680, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 70, 110, "agent success with humans (%) - ECE above each bar", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 700, y: 130, width: 220, height: 210, rx: 10, fill: "#141b23", stroke: C.sub, "stroke-width": 1.2 }, g);
      var a1 = TX(g, 716, 158, "age compounds it:", { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 });
      var a2 = TX(g, 716, 182, "SAE-55+ vs AAVE-55+:", { "font-size": 12, fill: C.sub, opacity: 0 });
      var a3 = TX(g, 716, 200, "~19 pp gap (vs 12 pp", { "font-size": 12, fill: C.sub, opacity: 0 });
      var a4 = TX(g, 716, 218, "at 35-54, 3 at 18-34)", { "font-size": 12, fill: C.sub, opacity: 0 });
      var a5 = TX(g, 716, 248, "AAVE 55+: 33.4% success,", { "font-size": 12, fill: C.red, opacity: 0 });
      var a6 = TX(g, 716, 266, "worst of all groups", { "font-size": 12, fill: C.red, opacity: 0 });
      var a7 = TX(g, 716, 296, "cross-country diffs n.s.", { "font-size": 11, fill: C.dim, opacity: 0 });
      var a8 = TX(g, 716, 314, "(all p > 0.49)", { "font-size": 11, fill: C.dim, opacity: 0 });
      var note = TX(g, 480, 420, "simulated users are best proxies for SAE (ECE 13.0) and worst for AAVE + Indian English (18.9)", { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var note2 = TX(g, 480, 448, "dialect gap: beta = 0.61, p < 0.001 (GEE, controlling age/education/AI experience/difficulty)", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var p = ease(clamp((t - 0.1 - i * 0.07) * 2.4, 0, 1));
          bars[i][0].setAttribute("height", bars[i][1] * p);
          bars[i][0].setAttribute("y", base - bars[i][1] * p);
          bars[i][2].setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
          bars[i][3].setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        }
        [a1, a2, a3, a4].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1)); });
        [a5, a6].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.68) * 3, 0, 1)); });
        [a7, a8].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.78) * 3, 0, 1)); });
        note.setAttribute("opacity", clamp((t - 0.82) * 3, 0, 1));
        note2.setAttribute("opacity", clamp((t - 0.9) * 3, 0, 1));
      } };
    });

  /* ---------- scene 6: artifacts + attribution + headline ---------- */
  step("Different conversations, different failures - same agent",
    "Tables 5-6 - simulated chats look polite and precise, so blame lands on the agent instead of the user",
    function (g) {
      var arts = [["questions (user turns)", 18.8, 9.8], ["politeness (user turns)", 39.2, 19.9]];
      for (var i = 0; i < arts.length; i++) {
        var ay = 150 + i * 76;
        TX(g, 80, ay, arts[i][0], { "font-size": 13, fill: C.sub });
        var b1 = S("rect", { x: 300, y: ay - 14, width: 0, height: 18, rx: 3, fill: C.orange, "fill-opacity": 0.85 }, g);
        var b2 = S("rect", { x: 300, y: ay + 8, width: 0, height: 18, rx: 3, fill: C.blue, "fill-opacity": 0.85 }, g);
        var v1 = TX(g, 306 + arts[i][1] * 3, ay, arts[i][1] + "% simulated", { "font-size": 12, fill: C.orange, opacity: 0 });
        var v2 = TX(g, 306 + arts[i][2] * 3, ay + 22, arts[i][2] + "% human", { "font-size": 12, fill: C.blue, opacity: 0 });
        arts[i].push(b1, b2, v1, v2);
      }
      TX(g, 80, 306, "who gets the blame when a task fails? (Table 5)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      var att = [["agent at fault", 48.9, 24.5], ["user at fault", 40.0, 62.2]];
      for (var j = 0; j < att.length; j++) {
        var ry = 326 + j * 52;
        TX(g, 80, ry + 14, att[j][0], { "font-size": 13, fill: C.sub });
        var c1 = S("rect", { x: 300, y: ry, width: 0, height: 20, rx: 3, fill: C.red, "fill-opacity": 0.8 }, g);
        var c2 = S("rect", { x: 300, y: ry + 24, width: 0, height: 20, rx: 3, fill: C.teal, "fill-opacity": 0.8 }, g);
        var w1 = TX(g, 306 + att[j][1] * 3.4, ry + 15, att[j][1] + "% simulated", { "font-size": 12, fill: C.red, opacity: 0 });
        var w2 = TX(g, 306 + att[j][2] * 3.4, ry + 39, att[j][2] + "% human", { "font-size": 12, fill: C.teal, opacity: 0 });
        att[j].push(c1, c2, w1, w2);
      }
      var lg = TX(g, 700, 330, "n = 45 failed tasks per", { "font-size": 11, fill: C.dim, opacity: 0 });
      var lg2 = TX(g, 700, 348, "condition, manually coded", { "font-size": 11, fill: C.dim, opacity: 0 });
      S("rect", { x: 60, y: 434, width: 840, height: 52, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4 }, g);
      var h1 = TX(g, 480, 456, "Simulated users flatter the agent and hide the people it fails", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
      var h2 = TX(g, 480, 476, "validate agentic benchmarks against demographically diverse real users", { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        for (var k = 0; k < arts.length; k++) {
          var pa = ease(clamp((t - 0.1 - k * 0.1) * 2.4, 0, 1));
          arts[k][3].setAttribute("width", arts[k][1] * 3 * pa);
          arts[k][4].setAttribute("width", arts[k][2] * 3 * pa);
          arts[k][5].setAttribute("opacity", clamp((t - 0.35) * 3, 0, 1));
          arts[k][6].setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
        }
        for (var n = 0; n < att.length; n++) {
          var pb = ease(clamp((t - 0.4 - n * 0.12) * 2.4, 0, 1));
          att[n][3].setAttribute("width", att[n][1] * 3.4 * pb);
          att[n][4].setAttribute("width", att[n][2] * 3.4 * pb);
          att[n][5].setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
          att[n][6].setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        }
        [lg, lg2].forEach(function (x) { x.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1)); });
        h1.setAttribute("opacity", clamp((t - 0.82) * 3, 0, 1));
        h2.setAttribute("opacity", clamp((t - 0.9) * 3, 0, 1));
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
TX(svg, 40, 54, "Lost in Simulation", { "font-size": 30, fill: C.ink });
    TX(svg, 40, 84, "Seshadri et al. - ACL 2026 - LLM-simulated users vs real humans on tau-bench", { "font-size": 16, fill: C.sub });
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
