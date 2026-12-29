/* NaturalSpeech — End-to-End Text to Speech Synthesis with Human-Level Quality (arXiv 2022).
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/naturalspeech-arxiv2022.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }
  /* bell-curve polyline helper: rebuilds points for center/sigma/peak each frame */
  function bellPath(cx, sigma, peak, baseY, hw) {
    var W = hw || 132, pts = "", i, dx;
    for (i = 0; i <= 60; i++) {
      dx = -W + i * (2 * W / 60);
      pts += (cx + dx).toFixed(1) + "," + (baseY - peak * Math.exp(-(dx * dx) / (2 * sigma * sigma))).toFixed(1) + " ";
    }
    return pts;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

/* ---------- Scene 1: implicit vs explicit zero-shot ---------- */
step("Two routes to zero-shot: hope, or train for it", "GPT-3 = implicit multitask at 175B; T0 = explicit multitask training at 11B", function (g) {
  var i;
  /* left panel: GPT-3 implicit */
  var p1 = S("g", { opacity: 0 }, g);
  S("rect", { x: 80, y: 120, width: 380, height: 264, rx: 12, fill: "#131a22", stroke: C.line }, p1);
  TX(p1, 100, 152, "IMPLICIT  (GPT-3, up to 175B)", { "font-size": 15, "font-weight": 700, fill: C.red });
  TX(p1, 100, 178, "pretraining only + one hand-picked prompt", { "font-size": 13, fill: C.sub });
  /* RTE axis 40..70 */
  var ax = 130, ay0 = 340, sc = 6.4; /* 1 pt = 6.4 px, 40->340 */
  S("line", { x1: ax, y1: 200, x2: ax, y2: ay0, stroke: C.line, "stroke-width": 1.5 }, p1);
  TX(p1, ax - 6, 208, "70", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
  TX(p1, ax - 6, ay0 + 4, "40", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
  TX(p1, ax + 14, 224, "davinci on RTE: 10 prompts, median 52.96", { "font-size": 12, fill: C.dim });
  var rnd = mulberry32(7), dots = [];
  for (i = 0; i < 10; i++) {
    var v = 50.5 + rnd() * 5; /* near-random guessing band */
    dots.push(S("circle", { cx: ax + 60 + i * 26, cy: ay0 - (v - 40) * sc, r: 6, fill: C.red, opacity: 0 }, p1));
  }
  var med = ay0 - (52.96 - 40) * sc;
  var medL = S("line", { x1: ax + 44, y1: med, x2: ax + 330, y2: med, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, p1);
  var rep = TX(p1, 100, 372, "reported prompt: 58.8% - the rest are near random", { "font-size": 13, fill: C.dim, opacity: 0 });
  /* right panel: T0 explicit */
  var p2 = S("g", { opacity: 0 }, g);
  S("rect", { x: 500, y: 120, width: 380, height: 264, rx: 12, fill: "#131a22", stroke: C.line }, p2);
  TX(p2, 520, 152, "EXPLICIT  (T0, 11B)", { "font-size": 15, "font-weight": 700, fill: C.teal });
  TX(p2, 520, 178, "fine-tune on a prompted multitask mixture", { "font-size": 13, fill: C.sub });
  TX(p2, 520, 214, "every training dataset rewritten", { "font-size": 14, fill: C.ink });
  TX(p2, 520, 236, "through many prompt templates,", { "font-size": 14, fill: C.sub });
  TX(p2, 520, 258, "then held-out tasks are scored", { "font-size": 14, fill: C.ink });
  TX(p2, 520, 280, "across ALL prompt wordings.", { "font-size": 14, fill: C.sub });
  var win = TX(p2, 520, 330, "9 / 11 held-out datasets:", { "font-size": 15, fill: C.ink, opacity: 0 });
  var win2 = TX(p2, 520, 358, "matches or beats every GPT-3", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
  var win3 = TX(p2, 520, 378, "size - while being ~16x smaller", { "font-size": 13, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [
    { x: 180, c: C.red, label: "GPT-3 size (vs T0's 11B)" },
    { x: 480, c: C.orange, label: "davinci RTE median / 10" },
    { x: 780, c: C.teal, label: "T0 wins over GPT-3" }
  ]);
  return {
    update: function (t) {
      p1.setAttribute("opacity", ease(t / 0.15).toFixed(2));
      for (i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", ease((t - 0.1 - i * 0.03) / 0.06).toFixed(2));
      medL.setAttribute("opacity", ease((t - 0.42) / 0.1).toFixed(2));
      rep.setAttribute("opacity", ease((t - 0.5) / 0.1).toFixed(2));
      p2.setAttribute("opacity", ease((t - 0.55) / 0.15).toFixed(2));
      win.setAttribute("opacity", ease((t - 0.7) / 0.1).toFixed(2));
      win2.setAttribute("opacity", ease((t - 0.78) / 0.1).toFixed(2));
      win3.setAttribute("opacity", ease((t - 0.85) / 0.1).toFixed(2));
      ct.set(["175B", "52.96", "9/11"]);
    }
  };
});

/* ---------- Scene 2: the recipe ---------- */
step("The recipe: datasets -> prompts -> mixture -> fine-tune", "P3 pool: 2073 prompts / 177 datasets; T0 trains on d = 39 datasets", function (g) {
  var i;
  var boxes = [
    ["Datasets", "62 datasets,", "12 tasks"],
    ["P3 templates", "2073 prompts,", "~11.7 / dataset"],
    ["Materialize", "every example x", "every template"],
    ["Mixture", "cap 500k per", "dataset, shuffled"],
    ["Fine-tune T0", "T5+LM 11B, pooled,", "batch 1024 seq"]
  ];
  var gs = [], ar = [];
  for (i = 0; i < 5; i++) {
    var bx = 62 + i * 176, by = 170;
    var bg = S("g", { opacity: 0 }, g);
    gs.push(bg);
    S("rect", { x: bx, y: by, width: 158, height: 108, rx: 12, fill: "#131a22", stroke: i === 4 ? C.teal : C.line, "stroke-width": i === 4 ? 2 : 1 }, bg);
    TX(bg, bx + 14, by + 30, boxes[i][0], { "font-size": 16, "font-weight": 700, fill: i === 4 ? C.teal : C.ink });
    TX(bg, bx + 14, by + 58, boxes[i][1], { "font-size": 13, fill: C.sub });
    TX(bg, bx + 14, by + 78, boxes[i][2], { "font-size": 13, fill: C.sub });
    if (i < 4) ar.push(arrow(g, bx + 160, by + 54, 14, C.dim, 2.5));
  }
  /* held-out strip */
  var ho = S("g", { opacity: 0 }, g);
  S("rect", { x: 62, y: 320, width: 836, height: 56, rx: 10, fill: "#101a16", stroke: C.teal, "stroke-dasharray": "5 4" }, ho);
  TX(ho, 80, 346, "HELD OUT (never trained on):", { "font-size": 14, "font-weight": 700, fill: C.teal });
  TX(ho, 80, 366, "NLI - coreference - sentence completion - word sense disambiguation  (11 datasets, whole tasks)", { "font-size": 13, fill: C.sub });
  var note = TX(g, 62, 412, "Checkpoint picked by training-task validation only - held-out tasks never touch model selection.", { "font-size": 13, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [
    { x: 180, c: C.blue, label: "prompts in P3" },
    { x: 480, c: C.orange, label: "avg prompts per dataset (T0)" },
    { x: 780, c: C.teal, label: "training datasets (T0)" }
  ]);
  return {
    update: function (t) {
      for (i = 0; i < 5; i++) {
        var e = ease((t - 0.05 - i * 0.11) / 0.1);
        gs[i].setAttribute("opacity", e.toFixed(2));
        if (ar[i]) ar[i].grow(ease((t - 0.13 - i * 0.11) / 0.08));
      }
      var h = ease((t - 0.65) / 0.15);
      ho.setAttribute("opacity", h.toFixed(2));
      note.setAttribute("opacity", ease((t - 0.85) / 0.12).toFixed(2));
      ct.set(["2073", "8.03", "39"]);
    }
  };
});/* ---------- Scene 3: materialization (QQP example) ---------- */
step("One example becomes many (input, target) pairs", "QQP from QQP's P3 template: two templates shown, QQP has more", function (g) {
  var i;
  /* example card */
  var card = S("g", { opacity: 0 }, g);
  S("rect", { x: 62, y: 120, width: 250, height: 170, rx: 12, fill: "#131a22", stroke: C.line }, card);
  TX(card, 78, 150, "Example (QQP)", { "font-size": 15, "font-weight": 700, fill: C.ink });
  TX(card, 78, 180, "q1 = \"How is AI changing jobs?\"", { "font-size": 12.5, fill: C.sub });
  TX(card, 78, 204, "q2 = \"Will robots take my job?\"", { "font-size": 12.5, fill: C.sub });
  TX(card, 78, 232, "label = 0  (not duplicates)", { "font-size": 13, "font-weight": 700, fill: C.teal });
  TX(card, 78, 264, "raw data carries no wording", { "font-size": 12, fill: C.dim });
  var a1 = arrow(g, 316, 165, 46, C.blue, 2.5);
  var a2 = arrow(g, 316, 240, 46, C.orange, 2.5);
  /* rendering A: text-to-text */
  var rA = S("g", { opacity: 0 }, g);
  S("rect", { x: 372, y: 120, width: 526, height: 74, rx: 10, fill: "#10151d", stroke: C.line }, rA);
  TX(rA, 388, 146, "TEMPLATE A  (text-to-text)", { "font-size": 12, "font-weight": 700, fill: C.blue });
  TX(rA, 388, 170, "in: \"Are these two questions duplicates? q1: ... q2: ...\"", { "font-size": 13, fill: C.ink });
  TX(rA, 388, 188, "out: \"not duplicates\"", { "font-size": 13, fill: C.sub });
  /* rendering B: multiple choice */
  var rB = S("g", { opacity: 0 }, g);
  S("rect", { x: 372, y: 216, width: 526, height: 74, rx: 10, fill: "#10151d", stroke: C.line }, rB);
  TX(rB, 388, 242, "TEMPLATE B  (multiple choice)", { "font-size": 12, "font-weight": 700, fill: C.orange });
  TX(rB, 388, 266, "in:  \"...Do these mean the same?\" + Choices[label]:", { "font-size": 13, fill: C.ink });
  TX(rB, 388, 284, "\"duplicate\" / \"not duplicate\"  ->  model picks one", { "font-size": 13, fill: C.sub });
  /* bottom note */
  var note = S("g", { opacity: 0 }, g);
  S("rect", { x: 62, y: 320, width: 836, height: 56, rx: 10, fill: "#101a16", stroke: C.teal, "stroke-dasharray": "5 4" }, note);
  TX(note, 80, 346, "Why: wording diversity is a regularizer.", { "font-size": 14, "font-weight": 700, fill: C.teal });
  TX(note, 80, 366, "Same data, many surfaces -> the model learns the task, not one prompt.", { "font-size": 13, fill: C.sub });
  var ct = makeCounters(g, [
    { x: 180, c: C.blue, label: "example" },
    { x: 480, c: C.orange, label: "(input, target) pairs (up to)" },
    { x: 780, c: C.teal, label: "prompts in P3 total" }
  ]);
  return {
    update: function (t) {
      var e0 = ease(t / 0.18);
      card.setAttribute("opacity", e0.toFixed(2));
      a1.grow(ease((t - 0.2) / 0.12));
      a2.grow(ease((t - 0.3) / 0.12));
      rA.setAttribute("opacity", ease((t - 0.26) / 0.12).toFixed(2));
      rB.setAttribute("opacity", ease((t - 0.36) / 0.12).toFixed(2));
      note.setAttribute("opacity", ease((t - 0.6) / 0.15).toFixed(2));
      ct.set(["1", "12", "2073"]);
    }
  };
});

/* ---------- Scene 4: taxonomy — train vs held out, and the d ladder ---------- */
step("Who is trained on, who is held out", "Task taxonomy colors the split; the 'd' knob grows prompt templates only", function (g) {
  var i, chips = [];
  var train = ["ANLI (R1-R3)", "CB", "RTE", "WSC", "StoryCloze", "COPA", "WiC", "+ 51 more"];
  var held2 = ["NLI (ANLI, CB, RTE)", "coreference (WSC)", "sentence completion", "WSD", "+ others"];
  TX(g, 62, 130, "TRAINING TASKS (62 datasets, 12 tasks)", { "font-size": 14, "font-weight": 700, fill: C.orange });
  for (i = 0; i < train.length; i++) {
    var cx = 62 + (i % 4) * 216, cy = 146 + Math.floor(i / 4) * 52;
    var cg = S("g", { opacity: 0 }, g);
    chips.push(cg);
    S("rect", { x: cx, y: cy, width: 200, height: 40, rx: 8, fill: "#1a1710", stroke: C.orange, "stroke-width": 1.2 }, cg);
    TX(cg, cx + 14, cy + 26, train[i], { "font-size": 13.5, fill: C.ink });
  }
  TX(g, 62, 268, "HELD-OUT TASKS (11 datasets, scored zero-shot)", { "font-size": 14, "font-weight": 700, fill: C.teal });
  for (i = 0; i < held2.length; i++) {
    var hx = 62 + i * 170, hy = 284;
    var hg = S("g", { opacity: 0 }, g);
    chips.push(hg);
    S("rect", { x: hx, y: hy, width: 156, height: 40, rx: 8, fill: "#101a16", stroke: C.teal, "stroke-width": 1.2 }, hg);
    TX(hg, hx + 12, hy + 26, held2[i], { "font-size": 12.5, fill: C.ink });
  }
  /* d ladder */
  var lad = [["T0", "d = 39 prompts / dataset"], ["T0+", "d = 49"], ["T0++", "d = 55"]];
  var lg = [], la = [];
  for (i = 0; i < 3; i++) {
    var lx = 62 + i * 300, ly = 356;
    var l = S("g", { opacity: 0 }, g);
    lg.push(l);
    S("rect", { x: lx, y: ly, width: 260, height: 44, rx: 10, fill: "#131a22", stroke: i === 2 ? C.teal : C.line, "stroke-width": i === 2 ? 2 : 1 }, l);
    TX(l, lx + 16, ly + 29, lad[i][0] + ":  " + lad[i][1], { "font-size": 13.5, "font-weight": i === 2 ? 700 : 400, fill: i === 2 ? C.teal : C.sub });
    if (i < 2) la.push(arrow(g, lx + 264, ly + 22, 30, C.dim, 2.5));
  }
  return {
    update: function (t) {
      for (i = 0; i < chips.length; i++) chips[i].setAttribute("opacity", ease((t - 0.03 - i * 0.045) / 0.08).toFixed(2));
      for (i = 0; i < 3; i++) {
        var e = ease((t - 0.5 - i * 0.12) / 0.1);
        lg[i].setAttribute("opacity", e.toFixed(2));
        if (la[i]) la[i].grow(e);
      }
    }
  };
});

/* ---------- Scene 5: headline results ---------- */
step("Headline: a prompted 11B matches giants", "Numbers from the held-out zero-shot evaluation (exact-match accuracy)", function (g) {
  var i;
  var panels = [
    ["9 / 11", "held-out datasets where T0 matches or beats every GPT-3 size (6.7B, 13B, 175B) — at ~16x smaller", C.teal],
    ["13 / 14", "BIG-bench tasks where at least one T0 variant beats every baseline (LM 8.5B-68B, T5+LM)", C.blue],
    ["1", "exception: StrategyQA, where the 68B LM baseline comes out on top", C.orange]
  ];
  var gs = [];
  for (i = 0; i < 3; i++) {
    var px = 62 + i * 292, py = 130;
    var pg = S("g", { opacity: 0 }, g);
    gs.push(pg);
    S("rect", { x: px, y: py, width: 272, height: 190, rx: 14, fill: "#131a22", stroke: panels[i][2], "stroke-width": 2 }, pg);
    TX(pg, px + 136, py + 76, panels[i][0], { "font-size": 52, "font-weight": 800, fill: panels[i][2], "text-anchor": "middle" });
    var words = panels[i][1].split(" ");
    var line = "", lines = [];
    for (var w = 0; w < words.length; w++) {
      if ((line + words[w]).length > 30) { lines.push(line); line = words[w] + " "; }
      else line += words[w] + " ";
    }
    lines.push(line);
    for (var j = 0; j < lines.length && j < 5; j++) {
      TX(pg, px + 18, py + 116 + j * 18, lines[j].trim(), { "font-size": 12.5, fill: C.sub });
    }
  }
  var foot = TX(g, 62, 368, "Plus: T0++ beats FLAN 137B on CB, RTE and COPA - prompt training at 11B vs prompt tuning at 137B.", { "font-size": 14, fill: C.ink, opacity: 0 });
  return {
    update: function (t) {
      for (i = 0; i < 3; i++) gs[i].setAttribute("opacity", ease((t - 0.05 - i * 0.16) / 0.12).toFixed(2));
      foot.setAttribute("opacity", ease((t - 0.6) / 0.15).toFixed(2));
    }
  };
});

/* ---------- Scene 6: ablation punchline — wording vs dataset count ---------- */
step("Ablations: wording diversity beats more datasets", "Held-out tasks improved per ablation step (counts from Sec. 6.2)", function (g) {
  var i;
  TX(g, 62, 124, "MORE PROMPTS PER DATASET (p)", { "font-size": 14, "font-weight": 700, fill: C.teal });
  var rows = [
    ["p: 1 -> 5.7   median up", 8, 11, C.blue],
    ["p: 1 -> 5.7   IQR down", 7, 11, C.dim],
    ["p: 5.7 -> 8.03  median up", 9, 11, C.teal],
    ["p: 5.7 -> 8.03  IQR down", 8, 11, C.dim]
  ];
  var bars = [], labs = [];
  for (i = 0; i < 4; i++) {
    var by = 142 + i * 46;
    TX(g, 62, by + 22, rows[i][0], { "font-size": 13, fill: C.sub });
    var full = 290;
    S("rect", { x: 300, y: by, width: full, height: 28, rx: 6, fill: "#1a212b" }, g);
    var r = S("rect", { x: 300, y: by, width: 0, height: 28, rx: 6, fill: rows[i][3] }, g);
    bars.push(r);
    var lab = TX(g, 308, by + 20, rows[i][1] + " / " + rows[i][2] + " tasks", { "font-size": 13, "font-weight": 700, fill: C.bg, opacity: 0 });
    labs.push(lab);
  }
  var n1 = TX(g, 62, 340, "Same 39 datasets throughout - only the wording changes.", { "font-size": 13, fill: C.dim, opacity: 0 });
  /* right: d ablation */
  var dgrp = S("g", { opacity: 0 }, g);
  S("rect", { x: 620, y: 110, width: 278, height: 250, rx: 12, fill: "#131a22", stroke: C.line }, dgrp);
  TX(dgrp, 638, 142, "MORE DATASETS (d = 39 -> 55)", { "font-size": 13.5, "font-weight": 700, fill: C.orange });
  TX(dgrp, 638, 172, "median up:  5 / 5 tasks", { "font-size": 13.5, fill: C.ink });
  TX(dgrp, 638, 196, "IQR down:  only 1 / 5", { "font-size": 13.5, fill: C.ink });
  TX(dgrp, 638, 230, "New tasks teach new tasks;", { "font-size": 13, fill: C.sub });
  TX(dgrp, 638, 250, "new wording teaches robustness", { "font-size": 13, fill: C.sub });
  TX(dgrp, 638, 270, "to the tasks you already have.", { "font-size": 13, fill: C.sub });
  TX(dgrp, 638, 306, "p is the cheaper lever:", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
  TX(dgrp, 638, 326, "same data, steadier zero-shot.", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
  var punch = TX(g, 62, 392, "Same robustness lens on GPT-3: davinci, RTE, 10 prompts - median 52.96, IQR 1.28.", { "font-size": 13, fill: C.dim, opacity: 0 });
  return {
    update: function (t) {
      for (i = 0; i < 4; i++) {
        bars[i].setAttribute("width", (ease((t - 0.06 - i * 0.1) / 0.12) * 290 * rows[i][1] / 11).toFixed(1));
        labs[i].setAttribute("opacity", ease((t - 0.12 - i * 0.1) / 0.08).toFixed(2));
      }
      n1.setAttribute("opacity", ease((t - 0.5) / 0.12).toFixed(2));
      dgrp.setAttribute("opacity", ease((t - 0.55) / 0.15).toFixed(2));
      punch.setAttribute("opacity", ease((t - 0.8) / 0.12).toFixed(2));
    }
  };
});  /* ============ mount ============ */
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
    TX(svg, 40, 54, "T0: train on prompts, generalize to tasks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "62 datasets, 2073 prompt templates, one 11B model that zero-shots tasks it never saw.", { "font-size": 17, fill: C.sub });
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