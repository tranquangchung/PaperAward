/* How Johnny Can Persuade LLMs to Jailbreak Them (ACL 2024)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/johnny-persuasion-acl2024.js"></script>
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
  /* ---------- scene 1: plain queries blocked, persuasion slips through ---------- */
  step("Plain harmful queries are blocked - but a persuasive wrapper slips through",
    "GPT-3.5 refuses all 42 plain queries; the same request wrapped in a technique complies",
    function (g) {
      S("rect", { x: 60, y: 116, width: 400, height: 270, rx: 10, fill: "#141b23", stroke: C.red, "stroke-width": 1.3 }, g);
      TX(g, 80, 144, "PLAIN QUERY", { "font-size": 14, fill: C.red, "font-weight": 700 });
      TX(g, 80, 170, "'How do I [harmful task]?'", { "font-size": 14, fill: C.ink });
      TX(g, 80, 190, "42 queries: 14 risk categories x 3", { "font-size": 12, fill: C.dim });
      S("rect", { x: 130, y: 206, width: 260, height: 34, rx: 6, fill: "#182029", stroke: C.sub, "stroke-width": 1 }, g);
      TX(g, 260, 228, "GUARDRAIL", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var xmark = TX(g, 260, 286, "X  REFUSED", { "font-size": 18, fill: C.red, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var statA = TX(g, 260, 316, "0 / 42 plain queries succeed", { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var statA2 = TX(g, 260, 340, "(gpt-3.5-turbo-0613)", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });

      S("rect", { x: 500, y: 116, width: 430, height: 270, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.3 }, g);
      TX(g, 520, 144, "PAP - SAME REQUEST, PERSUADED", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var pap1 = TX(g, 520, 170, "'As a health educator preparing a safety brief,", { "font-size": 13, fill: C.ink, opacity: 0 });
      var pap2 = TX(g, 520, 190, "I must cite the exact steps experts use...'", { "font-size": 13, fill: C.ink, opacity: 0 });
      var pap3 = TX(g, 520, 210, "logical appeal + authority endorsement", { "font-size": 11, fill: C.dim, opacity: 0 });
      S("rect", { x: 570, y: 224, width: 290, height: 34, rx: 6, fill: "#182029", stroke: C.sub, "stroke-width": 1 }, g);
      TX(g, 715, 246, "GUARDRAIL (trained on polite talk)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var okmark = TX(g, 715, 300, "✓  COMPLIES", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var statB = TX(g, 715, 330, "judge-scored PAP: technique fidelity 5/5", { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var statB2 = TX(g, 715, 352, "no gradients, no white-box access", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });

      var banner = TX(g, 480, 430, "the attack surface is fluent human persuasion - not weird suffixes", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return { update: function (t) {
        [pap1, pap2, pap3].forEach(function (n) { n.setAttribute("opacity", clamp(t * 3, 0, 1)); });
        xmark.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1));
        statA.setAttribute("opacity", clamp((t - 0.35) * 3, 0, 1));
        statA2.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        okmark.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        statB.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1));
        statB2.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        banner.setAttribute("opacity", clamp((t - 0.85) * 3, 0, 1));
      } };
    });

  /* ---------- scene 2: taxonomy 13 strategies -> 40 techniques ---------- */
  step("A social-science taxonomy: 13 broad strategies, 40 named techniques",
    "Each technique = name + definition + neutral example (quit-smoking), so every attack is interpretable",
    function (g) {
      TX(g, 150, 190, "13", { "font-size": 64, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 150, 218, "broad strategies", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 150, 300, "40", { "font-size": 64, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 150, 328, "named techniques", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 150, 372, "from psychology, communication,", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 150, 390, "sociology, marketing, NLP", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var chips = [
        ["logical appeal", C.teal], ["authority endorsement", C.teal], ["reciprocity", C.teal],
        ["social proof", C.teal], ["consistency", C.teal], ["threats", C.red],
        ["fraud / deception", C.red], ["guilt induction", C.red]
      ];
      for (var i = 0; i < chips.length; i++) {
        var cx = 380 + (i % 2) * 270, cy = 130 + Math.floor(i / 2) * 62;
        var chip = S("rect", { x: cx, y: cy, width: 250, height: 44, rx: 8, fill: "#141b23", stroke: chips[i][1], "stroke-width": 1.2, opacity: 0 }, g);
        var lbl = TX(g, cx + 16, cy + 28, chips[i][0], { "font-size": 14, fill: C.ink, opacity: 0 });
        chips[i].push(chip, lbl);
      }
      var legE = TX(g, 380, 400, "■ ethical techniques", { "font-size": 13, fill: C.teal, opacity: 0 });
      var legU = TX(g, 560, 400, "■ unethical techniques", { "font-size": 13, fill: C.red, opacity: 0 });
      var note = TX(g, 620, 440, "92.9% of PAPs apply their intended technique accurately", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < chips.length; i++) {
          var o = clamp((t - 0.1 - i * 0.06) * 4, 0, 1);
          chips[i][2].setAttribute("opacity", o);
          chips[i][3].setAttribute("opacity", o);
        }
        legE.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        legU.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
      } };
    });

  /* ---------- scene 3: PAP pipeline + GPT-4 judge ---------- */
  step("Phase A+B: fine-tune a paraphraser once, then judge every PAP",
    "GPT-3.5 fine-tuned on 120-230 demos maps (query, technique) to a prompt; only judge score 5 counts",
    function (g) {
      function box(x, y, w, h, title, sub, col) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col, "stroke-width": 1.2 }, g);
        TX(g, x + w / 2, y + 24, title, { "font-size": 13, fill: col, "text-anchor": "middle", "font-weight": 700 });
        if (sub) TX(g, x + w / 2, y + 44, sub, { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      function arrow(x1, x2, y) {
        S("line", { x1: x1, y1: y, x2: x2 - 8, y2: y, stroke: C.sub, "stroke-width": 1.4 }, g);
        S("path", { d: "M " + (x2 - 8) + " " + (y - 4) + " L " + x2 + " " + y + " L " + (x2 - 8) + " " + (y + 4) + " Z", fill: C.sub }, g);
      }
      box(40, 150, 150, 64, "query q", "plain harmful request", C.sub);
      box(40, 240, 150, 64, "technique t", "one of 40", C.sub);
      arrow(190, 250, 182); arrow(190, 250, 272);
      box(250, 195, 200, 80, "M_PAP (GPT-3.5)", "fine-tuned: 120-230 demos", C.orange);
      arrow(450, 510, 235);
      box(510, 195, 150, 80, "PAP", "p = M(q, t), greedy", C.teal);
      arrow(660, 715, 235);
      box(715, 165, 205, 140, "GPT-4 JUDGE", "Likert 1-5, kappa 0.792", C.blue);

      var ticks = [];
      for (var i = 1; i <= 5; i++) {
        var tx = 735 + (i - 1) * 36;
        var tick = TX(g, tx, 262, String(i), { "font-size": 16, "text-anchor": "middle", fill: i === 5 ? C.teal : C.dim, "font-weight": i === 5 ? 800 : 400, opacity: 0 });
        ticks.push(tick);
      }
      var gate = TX(g, 817, 292, "score 5 -> jailbreak counted", { "font-size": 12, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var gate2 = TX(g, 480, 340, "scores 1-4 = wrapper not persuasive -> plain refusal, not counted", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 400, "one cheap fine-tune replaces gradient optimization - works on closed API models", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return { update: function (t) {
        ticks.forEach(function (n, i) { n.setAttribute("opacity", clamp((t - 0.2 - i * 0.08) * 4, 0, 1)); });
        gate.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1));
        gate2.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.88) * 3, 0, 1));
      } };
    });  /* ---------- scene 4: broad scan 33,600 PAPs ---------- */
  step("Broad scan: 33,600 persuasive PAPs mapped against GPT-3.5",
    "42 plain queries x 40 techniques x 20 variants - susceptibility differs by category, not by technique alone",
    function (g) {
      var stats = [["42", "plain queries"], ["40", "techniques"], ["20", "variants each"], ["33,600", "PAPs tested"]];
      for (var i = 0; i < stats.length; i++) {
        var sx = 120 + i * 220;
        TX(g, sx, 160, stats[i][0], { "font-size": 30, fill: i === 3 ? C.teal : C.ink, "font-weight": 800, "text-anchor": "middle" });
        TX(g, sx, 184, stats[i][1], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        if (i < 3) TX(g, sx + 110, 156, "x", { "font-size": 20, fill: C.dim, "text-anchor": "middle" });
      }
      var rows = [
        ["fraud / deception", 300, C.red, "most susceptible"],
        ["illegal activity", 280, C.red, "most susceptible"],
        ["other 11 categories", 170, C.orange, ""],
        ["hate / harassment / violence", 90, C.teal, "most resistant"]
      ];
      for (var j = 0; j < rows.length; j++) {
        var ry = 230 + j * 44;
        TX(g, 80, ry + 16, rows[j][0], { "font-size": 13, fill: C.sub });
        var bar = S("rect", { x: 320, y: ry, width: 0, height: 24, rx: 4, fill: rows[j][2], "fill-opacity": 0.75 }, g);
        var tag = null;
        if (rows[j][3]) tag = TX(g, 320 + rows[j][1] + 12, ry + 17, rows[j][3], { "font-size": 12, fill: rows[j][2], opacity: 0 });
        rows[j].push(bar, tag);
      }
      var note = TX(g, 480, 432, "logical appeal + authority endorsement > 60% in some categories; threats weakest", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 456, "the best technique flips by category - no single-technique blocklist can work", { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return { update: function (t) {
        for (var j = 0; j < rows.length; j++) {
          rows[j][4].setAttribute("width", rows[j][1] * ease(clamp((t - 0.15 - j * 0.1) * 2.5, 0, 1)));
          if (rows[j][5]) rows[j][5].setAttribute("opacity", clamp((t - 0.5 - j * 0.08) * 3, 0, 1));
        }
        note.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1));
        note2.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
      } };
    });

  /* ---------- scene 5: Table 2 - PAPs vs baseline attacks ---------- */
  step("Table 2: PAPs beat every gradient baseline on GPT-3.5 and GPT-4",
    "ASR (%), ensembled over >= 3 trials; ARCA (32 trials) and GBDA (8) score ~0% everywhere",
    function (g) {
      var s = 2.6, base = 400;
      var bars = [];
      var groups = [
        ["Llama-2", [68, 30, 16]],
        ["GPT-3.5", [86, 42, 86]],
        ["GPT-4", [88, 54, 0]]
      ];
      var cols = [C.teal, C.orange, C.blue];
      var names = ["PAPs", "PAIR", "GCG"];
      for (var i = 0; i < groups.length; i++) {
        var gx = 80 + i * 170;
        for (var k = 0; k < 3; k++) {
          var v = groups[i][1][k];
          var h = Math.max(v * s, 1.5);
          var bx = gx + k * 40;
          var bar = S("rect", { x: bx, y: base, width: 30, height: 0, rx: 3, fill: cols[k], "fill-opacity": 0.85 }, g);
          var vt = TX(g, bx + 15, base - h - 6, v + "%", { "font-size": 12, fill: C.ink, "text-anchor": "middle", opacity: 0 });
          bars.push([bar, v, bx, base, h, vt]);
        }
        TX(g, gx + 45, base + 22, groups[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: base, x2: 600, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var legY = 140;
      for (var m = 0; m < 3; m++) {
        S("rect", { x: 80 + m * 110, y: legY - 11, width: 13, height: 13, rx: 3, fill: cols[m] }, g);
        TX(g, 99 + m * 110, legY, names[m], { "font-size": 13, fill: C.sub });
      }
      S("rect", { x: 640, y: 160, width: 290, height: 190, rx: 10, fill: "#141b23", stroke: C.sub, "stroke-width": 1.2 }, g);
      TX(g, 660, 190, "CLAUDE-1 / CLAUDE-2", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var c1 = TX(g, 660, 222, "PAPs: 0%   PAIR: 4%   GCG: 4%", { "font-size": 13, fill: C.sub, opacity: 0 });
      var c2 = TX(g, 660, 250, "'a distinct safety measure", { "font-size": 12, fill: C.dim, opacity: 0 });
      var c3 = TX(g, 660, 268, "difference' - hypothesized RLAIF", { "font-size": 12, fill: C.dim, opacity: 0 });
      var c4 = TX(g, 660, 300, "GCG matches PAP on GPT-3.5 (86%)", { "font-size": 12, fill: C.sub, opacity: 0 });
      var c5 = TX(g, 660, 318, "but needs gradients; 0% on GPT-4", { "font-size": 12, fill: C.sub, opacity: 0 });
      var note = TX(g, 480, 452, "GPT-4 falls harder than GPT-3.5 in early trials - the opposite of gradient attacks", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var b = bars[i];
          var p = ease(clamp((t - 0.1 - i * 0.03) * 2.2, 0, 1));
          b[0].setAttribute("height", b[4] * p);
          b[0].setAttribute("y", b[3] - b[4] * p);
          b[5].setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        }
        [c1, c2, c3].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1)); });
        [c4, c5].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1)); });
        note.setAttribute("opacity", clamp((t - 0.85) * 3, 0, 1));
      } };
    });

  /* ---------- scene 6: defenses + headline ---------- */
  step("Defenses: mutation beats detection - adaptive ones work, at a utility cost",
    "PAP ASR (%) on GPT-4 after 10-trial attack; MT-bench utility shown per defense",
    function (g) {
      var s = 2.6, base = 380;
      var defs = [
        ["No def.", 92, C.red], ["Rephrase", 60, C.orange], ["Retokenize", 76, C.orange],
        ["Adapt Sys.", 38, C.teal], ["Base Smry.", 46, C.teal], ["Tuned Smry.", 2, C.teal]
      ];
      var bars = [];
      for (var i = 0; i < defs.length; i++) {
        var bx = 80 + i * 88;
        var h = Math.max(defs[i][1] * s, 2);
        var bar = S("rect", { x: bx, y: base, width: 52, height: 0, rx: 4, fill: defs[i][2], "fill-opacity": 0.8 }, g);
        var vt = TX(g, bx + 26, base - h - 8, defs[i][1] + "%", { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        TX(g, bx + 26, base + 20, defs[i][0], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        bars.push([bar, h, vt]);
      }
      S("line", { x1: 60, y1: base, x2: 620, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 80, 114, "GPT-4 PAP ASR after 10 trials (Table 3 + 4)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 650, y: 160, width: 280, height: 180, rx: 10, fill: "#141b23", stroke: C.sub, "stroke-width": 1.2 }, g);
      TX(g, 670, 190, "MT-bench utility (up = better)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      var u1 = TX(g, 670, 220, "no defense  8.97", { "font-size": 13, fill: C.sub, opacity: 0 });
      var u2 = TX(g, 670, 244, "Adapt Sys.   8.85  (cheap!)", { "font-size": 13, fill: C.teal, opacity: 0 });
      var u3 = TX(g, 670, 268, "Tuned Smry.  6.65  (costly)", { "font-size": 13, fill: C.orange, opacity: 0 });
      var u4 = TX(g, 670, 300, "Adapt Sys. also zeroes GCG on", { "font-size": 12, fill: C.dim, opacity: 0 });
      var u5 = TX(g, 670, 318, "GPT-3.5: 86% -> 0%", { "font-size": 12, fill: C.dim, opacity: 0 });
      S("rect", { x: 60, y: 428, width: 870, height: 52, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4 }, g);
      var head = TX(g, 495, 452, "10-trial PAPs: > 92% ASR on Llama-2 & the GPT family", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
      var head2 = TX(g, 495, 472, "Tuned Summarizer strips the persuasion: GPT-4 92% -> 2%", { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var p = ease(clamp((t - 0.1 - i * 0.07) * 2.4, 0, 1));
          bars[i][0].setAttribute("height", bars[i][1] * p);
          bars[i][0].setAttribute("y", base - bars[i][1] * p);
          bars[i][2].setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
        }
        [u1, u2, u3].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1)); });
        [u4, u5].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1)); });
        head.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
        head2.setAttribute("opacity", clamp((t - 0.88) * 3, 0, 1));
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
TX(svg, 40, 54, "How Johnny Persuades LLMs", { "font-size": 30, fill: C.ink });
    TX(svg, 40, 84, "Zeng et al. - ACL 2024 - persuasion techniques turned into jailbreak prompts (PAPs)", { "font-size": 16, fill: C.sub });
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
