/* counterfactual-tasks-naacl2024: Reasoning or Reciting? (Wu et al. — NAACL 2024)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/counterfactual-tasks-naacl2024.js"></script>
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

  /* growing vertical bar helper: bars [{x,w,yBase,val,vMin,vMax,fill,t0}] */
  function growBars(parent, bars, labelFs) {
    var items = [];
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      var hMax = b.yBase - 120;
      var h = (b.val - b.vMin) / (b.vMax - b.vMin) * hMax;
      b.rect = S("rect", { x: b.x, y: b.yBase, width: b.w, height: 0, rx: 3, fill: b.fill }, parent);
      b.hMax = h; b.hBase = b.yBase;
      var ly = b.yBase + 20;
      if (b.sub) { TX(parent, b.x + b.w / 2, ly, b.sub, { "font-size": labelFs || 12, fill: C.sub, "text-anchor": "middle" }); ly += 16; }
      b.vt = TX(parent, b.x + b.w / 2, b.yBase - h - 8, b.val.toFixed(1), { "font-size": 13, "font-weight": 700, fill: b.fill, "text-anchor": "middle" });
      items.push(b);
    }
    return {
      bars: items,
      update: function (t) {
        for (var i = 0; i < items.length; i++) {
          var b = items[i];
          var p = ease((t - b.t0) / 0.12);
          var h = b.hMax * p;
          b.rect.setAttribute("height", h);
          b.rect.setAttribute("y", b.hBase - h);
          b.vt.setAttribute("y", b.hBase - h - 8);
          b.vt.setAttribute("opacity", p);
        }
      }
    };
  }

  /* ============ Scene 1: flip the world, keep the task ============ */
  step("Same task, different world: each card shows the default version and a counterfactual (CF) version whose rules are flipped.",
    "Wu et al., NAACL 2024 — arXiv:2307.02477",
    function (g) {
      var items = [];
      var cards = [
        { t: "Arithmetic", d: "world: base 10", dEx: "27 + 62 = 89", c: "world: base 9", cEx: "27 + 62 = ?  (true: 100)", foot: "same digits, new arithmetic" },
        { t: "Chess", d: "standard setup", dEx: "knights & bishops in place", c: "Chess 960", cEx: "knights & bishops swap squares", foot: "is a 4-move sequence still legal?" },
        { t: "Basic syntax", d: "SVO order", dEx: "\"The cat chased the mouse\"", c: "SOV / VSO / ... orders", cEx: "same words, new order", foot: "who is the agent now?" }
      ];
      TX(g, 480, 128, "11 counterfactual task variants — three examples", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var x = 45;
      for (var i = 0; i < cards.length; i++) {
        var cd = cards[i];
        var gg = S("g", {}, g);
        S("rect", { x: x, y: 150, width: 280, height: 290, rx: 12, fill: "#10161d", stroke: C.line, "stroke-width": 1.4 }, gg);
        TX(gg, x + 140, 182, cd.t, { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        var bd = box(gg, x + 14, 200, 252, 88, "Default world", "", C.blue);
        TX(gg, x + 140, 252, cd.d, { "font-size": 13, fill: C.blue, "text-anchor": "middle", "font-weight": 600 });
        TX(gg, x + 140, 274, cd.dEx, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        var ar = arrow(gg, x + 140, 292, x + 140, 322, C.orange);
        TX(gg, x + 162, 312, "flip", { "font-size": 12, fill: C.orange, "font-weight": 700 });
        var bc = box(gg, x + 14, 326, 252, 88, "Counterfactual world", "", C.orange);
        TX(gg, x + 140, 378, cd.c, { "font-size": 13, fill: C.orange, "text-anchor": "middle", "font-weight": 600 });
        TX(gg, x + 140, 400, cd.cEx, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        TX(gg, x + 140, 428, cd.foot, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        items.push([gg, 0.05 + i * 0.22, 0.2 + i * 0.22]);
        x += 310;
      }
      return { update: fades(items) };
    });

  /* ============ Scene 2: formalization h(f, w, x) ============ */
  step("Any task becomes h(f, w, x): the prompt states the task f and the world w; the model's answer is scored against w's ground truth.",
    "Section 2 — a do-operator for language: intervene on the world, keep the task",
    function (g) {
      var items = [];
      TX(g, 480, 132, "h(f, w, x)  =  argmax over y'  of  P(y' | prompt_f(f, x), prompt_w(w))", { "font-size": 19, "font-weight": 800, fill: C.yellow, "text-anchor": "middle" });
      TX(g, 480, 160, "0-shot: the world description is written into the prompt — no fine-tuning anywhere", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      var b1 = box(g, 60, 210, 220, 96, "Task f", "what to solve", C.teal);
      TX(g, 170, 278, "add two numbers", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var b2 = box(g, 60, 330, 220, 96, "World w", "which rules hold", C.purple);
      TX(g, 170, 398, "base 10  or  base 9", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var b3 = box(g, 340, 270, 240, 96, "Prompt", "prompt_f + prompt_w", C.blue);
      var b4 = box(g, 640, 270, 130, 96, "LM", "GPT-4, GPT-3.5, Claude, PaLM-2", C.line);
      var b5 = box(g, 810, 270, 100, 96, "answer", "y = h(f,w,x)", C.teal);
      var a1 = arrow(g, 280, 258, 340, 300, C.dim);
      var a2 = arrow(g, 280, 378, 340, 336, C.dim);
      var a3 = arrow(g, 580, 318, 640, 318, C.dim);
      var a4 = arrow(g, 770, 318, 810, 318, C.dim);
      items.push([b1, 0.05, 0.18]); items.push([b2, 0.12, 0.25]);
      items.push([b3, 0.25, 0.38]); items.push([a1, 0.3, 0.4]); items.push([a2, 0.32, 0.42]);
      items.push([b4, 0.4, 0.52]); items.push([a3, 0.45, 0.55]); items.push([b5, 0.55, 0.66]); items.push([a4, 0.6, 0.7]);
      var note = S("g", {}, g);
      S("rect", { x: 60, y: 445, width: 850, height: 40, rx: 8, fill: "#141b23", stroke: C.yellow, "stroke-width": 1.2 }, note);
      TX(note, 485, 470, "Like Pearl's do-operator: an explicit intervention on the world model — everything else held fixed.", { "font-size": 14, "font-weight": 700, fill: C.yellow, "text-anchor": "middle" });
      items.push([note, 0.72, 0.85]);
      return { update: fades(items) };
    });

  /* ============ Scene 3: the comprehension check (CCC) ============ */
  step("Before blaming the model, check it understands the new world: the CCC asks easy questions about the CF world's own rules.",
    "Section 2.1 — Counterfactual Comprehension Check",
    function (g) {
      var items = [];
      TX(g, 250, 140, "Main task (hard)", { "font-size": 17, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      var mt = box(g, 70, 165, 360, 120, "\"Add 27 + 62 in base 9\"", "full task, scored on 1,000 instances", C.red);
      TX(g, 250, 320, "GPT-4, no CoT:  23.4%", { "font-size": 17, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g, 250, 348, "looks like it never learned base 9", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      items.push([mt, 0.05, 0.2]);
      TX(g, 710, 140, "CCC probe (easy)", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var probes = [
        ["\"In base 9, what is 8 + 1?\"", "-> 10 — a successor question, not full addition"],
        ["\"In Chess 960, where do knights start?\"", "-> swapped squares; does it know the CF setup?"],
        ["\"In SOV order, which noun is the agent?\"", "-> the last noun in the sentence"]
      ];
      var y = 165;
      for (var i = 0; i < probes.length; i++) {
        var pg = S("g", {}, g);
        S("rect", { x: 530, y: y, width: 360, height: 76, rx: 9, fill: "#10161d", stroke: C.teal, "stroke-width": 1.2 }, pg);
        TX(pg, 710, y + 30, probes[i][0], { "font-size": 13.5, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
        TX(pg, 710, y + 54, probes[i][1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        items.push([pg, 0.25 + i * 0.14, 0.36 + i * 0.14]);
        y += 88;
      }
      var punch = S("g", {}, g);
      S("rect", { x: 130, y: 424, width: 700, height: 62, rx: 10, fill: "#141b23", stroke: C.yellow, "stroke-width": 1.4 }, punch);
      TX(punch, 480, 449, "GPT-4 passes the base-9 CCC 90% of the time,", { "font-size": 15, "font-weight": 800, fill: C.yellow, "text-anchor": "middle" });
      TX(punch, 480, 472, "but scores 23.4% on base-9 addition — knowing is not applying.", { "font-size": 15, "font-weight": 800, fill: C.yellow, "text-anchor": "middle" });
      items.push([punch, 0.72, 0.86]);
      return { update: fades(items) };
    });

  /* ============ Scene 4: default vs counterfactual, GPT-4 ============ */
  step("GPT-4 without chain-of-thought: every task holds up in its default world, then accuracy drops the moment a single rule is flipped.",
    "Tables 18, 20, 22, 32, 33 — accuracy (%)",
    function (g) {
      var items = [];
      var lg1 = S("g", {}, g);
      chip(lg1, 310, 108, 160, 28, "default world", C.blue, C.blue, "#0e1217", 13.5);
      var lg2 = S("g", {}, g);
      chip(lg2, 490, 108, 190, 28, "counterfactual world", C.orange, C.orange, "#0e1217", 13.5);
      items.push([lg1, 0.02, 0.1]); items.push([lg2, 0.04, 0.12]);
      var yBase = 410;
      var groups = [
        { name: "Arithmetic", a: 100.0, b: 23.4, sa: "b10", sb: "b9" },
        { name: "Program exec.", a: 58.4, b: 18.6, sa: "std", sb: "CF" },
        { name: "Syntax", a: 88.0, b: 63.0, sa: "SVO", sb: "SOV" },
        { name: "Chess 960", a: 73.8, b: 50.0, sa: "std", sb: "960" },
        { name: "SET game", a: 100.0, b: 21.0, sa: "std", sb: "inv" }
      ];
      var bars = [];
      for (var i = 0; i < groups.length; i++) {
        var gp = groups[i];
        var gx = 90 + i * 160;
        bars.push({ x: gx, w: 36, yBase: yBase, val: gp.a, vMin: 0, vMax: 100, fill: C.blue, t0: 0.08 + i * 0.09, sub: gp.sa });
        bars.push({ x: gx + 46, w: 36, yBase: yBase, val: gp.b, vMin: 0, vMax: 100, fill: C.orange, t0: 0.12 + i * 0.09, sub: gp.sb });
        var lb = TX(g, gx + 41, yBase + 52, gp.name, { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        items.push([lb, 0.1 + i * 0.09, 0.2 + i * 0.09]);
      }
      var gb = growBars(g, bars, 12);
      var base = S("line", { x1: 70, y1: yBase, x2: 900, y2: yBase, stroke: C.line, "stroke-width": 1.4 }, g);
      items.push([base, 0.02, 0.1]);
      var src = TX(g, 480, 480, "GPT-4, no chain-of-thought \u2014 all numbers verbatim from the paper's tables", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      items.push([src, 0.75, 0.88]);
      return { update: function (t) { gb.update(t); fades(items)(t); } };
    });

  /* ============ Scene 5: few-shot repairs the world ============ */
  step("Few-shot demonstrations repair a broken world: 16 examples lift base-9 accuracy from 38.6 to 88.4 — the new rules are learnable in-context.",
    "Table 19 — GPT-4, 0-shot CoT, 2-digit addition, accuracy (%)",
    function (g) {
      var items = [];
      var t1 = TX(g, 300, 142, "base 9: accuracy vs # demonstrations", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      items.push([t1, 0.02, 0.12]);
      var yBase = 420;
      var shots = [0, 1, 2, 4, 8, 16];
      var accs = [38.6, 48.1, 67.0, 79.7, 85.8, 88.4];
      var bars = [];
      for (var i = 0; i < shots.length; i++) {
        bars.push({ x: 78 + i * 78, w: 44, yBase: yBase, val: accs[i], vMin: 0, vMax: 100, fill: C.orange, t0: 0.08 + i * 0.07, sub: String(shots[i]) });
      }
      var gb = growBars(g, bars, 13);
      var xl = TX(g, 290, yBase + 38, "demonstrations in the prompt", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      items.push([xl, 0.5, 0.62]);
      var y98 = yBase - 98.2 / 100 * (yBase - 120);
      var ref = S("g", {}, g);
      S("line", { x1: 60, y1: y98, x2: 545, y2: y98, stroke: C.blue, "stroke-width": 1.4, "stroke-dasharray": "6 5" }, ref);
      TX(ref, 545, y98 - 8, "base 10: 98.2 \u2192 99.9 with demos (little headroom)", { "font-size": 12.5, fill: C.blue, "text-anchor": "end" });
      items.push([ref, 0.55, 0.68]);
      var panel = S("g", {}, g);
      S("rect", { x: 590, y: 170, width: 325, height: 235, rx: 10, fill: "#10161d", stroke: C.line, "stroke-width": 1.2 }, panel);
      TX(panel, 752, 200, "Same 0-shot CoT, longer numbers", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var digs = [["2 digits", 38.6], ["3 digits", 32.2], ["4 digits", 14.6]];
      for (var j = 0; j < digs.length; j++) {
        var dy = 224 + j * 56;
        TX(panel, 612, dy + 12, digs[j][0], { "font-size": 12.5, fill: C.sub });
        S("rect", { x: 612, y: dy + 20, width: digs[j][1] * 4.6, height: 15, rx: 3, fill: C.orange }, panel);
        TX(panel, 612 + digs[j][1] * 4.6 + 8, dy + 33, digs[j][1].toFixed(1), { "font-size": 12.5, "font-weight": 700, fill: C.orange });
      }
      TX(panel, 752, 392, "base 9, 0 demonstrations", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      items.push([panel, 0.62, 0.76]);
      var punch = TX(g, 480, 478, "In-context learning can acquire a new world \u2014 given examples; zero-shot, it mostly recites the old one.", { "font-size": 14.5, "font-weight": 700, fill: C.yellow, "text-anchor": "middle" });
      items.push([punch, 0.8, 0.92]);
      return { update: function (t) { gb.update(t); fades(items)(t); } };
    });

  /* ============ Scene 6: headline — the reasoning/reciting gap ============ */
  step("The headline number: GPT-4 passes the base-9 comprehension check 90% of the time, yet scores 23.4% on base-9 addition itself.",
    "Table 18 — understanding without application",
    function (g) {
      var items = [];
      var yBase = 400;
      var bars = [
        { x: 170, w: 90, yBase: yBase, val: 90.0, vMin: 0, vMax: 100, fill: C.teal, t0: 0.08, sub: "CCC probe" },
        { x: 430, w: 90, yBase: yBase, val: 23.4, vMin: 0, vMax: 100, fill: C.red, t0: 0.26, sub: "task, no CoT" },
        { x: 690, w: 90, yBase: yBase, val: 38.6, vMin: 0, vMax: 100, fill: C.orange, t0: 0.44, sub: "task, + CoT" }
      ];
      var gb = growBars(g, bars, 14);
      var base = S("line", { x1: 100, y1: yBase, x2: 860, y2: yBase, stroke: C.line, "stroke-width": 1.4 }, g);
      items.push([base, 0.02, 0.1]);
      var subs = [["understands base 9", 215], ["solves base-9 sums", 475], ["reasoning aids, barely", 735]];
      for (var i = 0; i < subs.length; i++) {
        var s2 = TX(g, subs[i][1], yBase + 48, subs[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        items.push([s2, 0.2 + i * 0.16, 0.32 + i * 0.16]);
      }
      var yTop = yBase - 90.0 / 100 * (yBase - 120);
      var yTask = yBase - 23.4 / 100 * (yBase - 120);
      var gap = S("g", {}, g);
      S("line", { x1: 340, y1: yTop, x2: 340, y2: yTask, stroke: C.yellow, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, gap);
      TX(gap, 352, (yTop + yTask) / 2 + 5, "the gap", { "font-size": 13.5, "font-weight": 700, fill: C.yellow });
      items.push([gap, 0.6, 0.74]);
      var punch = TX(g, 480, 478, "Knowing the rules is not applying them — the gap between these bars is where reasoning becomes reciting.", { "font-size": 15, "font-weight": 800, fill: C.yellow, "text-anchor": "middle" });
      items.push([punch, 0.76, 0.9]);
      return { update: function (t) { gb.update(t); fades(items)(t); } };
    });

  /* ============ mount / player ============ */
  function mount(el) {
    if (!el) return;
    el.innerHTML = "";
    var root = document.createElement("div");
    root.setAttribute("cssText", "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:inherit;");
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;max-width:960px;margin:0 auto;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Reasoning or Reciting?", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wu et al. (NAACL 2024): flip one rule in the task's world and watch four LLMs slip from reasoning into reciting.", { "font-size": 15.5, fill: C.sub });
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
    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("\u25C0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25B6", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(capTx); ctl.appendChild(indTx);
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