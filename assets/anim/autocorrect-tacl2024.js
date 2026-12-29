/* Automatically Correcting LLMs (Pan et al., TACL 2024 survey):
 * patient/doctor/treatment self-correction - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/autocorrect-tacl2024.js"></script>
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
  /* ---------- scene 1: patient / doctor / treatment ---------- */
  function cl01(v) { return clamp(v, 0, 1); }
  step("The survey's core idea: every correction method plays three roles - patient, doctor, treatment",
    "Pan et al., TACL 2024 - one framework (M, C, R) covers ~100 correction methods",
    function (g) {
      var p = S("g", { opacity: 0 }, g);
      S("rect", { x: 55, y: 150, width: 250, height: 150, rx: 10, fill: "#141b22", stroke: C.blue, "stroke-width": 1.6 }, p);
      TX(p, 75, 178, "PATIENT", { "font-size": 12, fill: C.blue });
      TX(p, 75, 204, "Language model  M", { "font-size": 16, fill: C.ink });
      TX(p, 75, 230, "\u0177 ~ M(x)", { "font-size": 15, fill: C.sub });
      TX(p, 75, 258, "drafts an output that may", { "font-size": 12, fill: C.dim });
      TX(p, 75, 276, "hallucinate, mis-reason, or break", { "font-size": 12, fill: C.dim });
      var a1 = S("g", { opacity: 0 }, g);
      S("path", { d: "M 310 225 L 355 225", stroke: C.teal, "stroke-width": 2, fill: "none" }, a1);
      S("path", { d: "M 355 225 L 345 219 L 345 231 Z", fill: C.teal }, a1);
      TX(a1, 306, 208, "draft", { "font-size": 11.5, fill: C.dim });
      var d = S("g", { opacity: 0 }, g);
      S("rect", { x: 360, y: 150, width: 250, height: 150, rx: 10, fill: "#141b22", stroke: C.orange, "stroke-width": 1.6 }, d);
      TX(d, 380, 178, "DOCTOR", { "font-size": 12, fill: C.orange });
      TX(d, 380, 204, "Critic  C", { "font-size": 16, fill: C.ink });
      TX(d, 380, 230, "c = C(x, \u0177)", { "font-size": 15, fill: C.sub });
      TX(d, 380, 258, "another LLM, reward model,", { "font-size": 12, fill: C.dim });
      TX(d, 380, 276, "metric, tool - or M itself", { "font-size": 12, fill: C.dim });
      var a2 = S("g", { opacity: 0 }, g);
      S("path", { d: "M 615 225 L 660 225", stroke: C.teal, "stroke-width": 2, fill: "none" }, a2);
      S("path", { d: "M 660 225 L 650 219 L 650 231 Z", fill: C.teal }, a2);
      TX(a2, 616, 212, "feedback", { "font-size": 11.5, fill: C.dim });
      var t = S("g", { opacity: 0 }, g);
      S("rect", { x: 665, y: 150, width: 250, height: 150, rx: 10, fill: "#141b22", stroke: C.teal, "stroke-width": 1.6 }, t);
      TX(t, 685, 178, "TREATMENT", { "font-size": 12, fill: C.teal });
      TX(t, 685, 204, "Refiner  R", { "font-size": 16, fill: C.ink });
      TX(t, 685, 230, "y_new = R(x, \u0177, c)", { "font-size": 15, fill: C.sub });
      TX(t, 685, 258, "rewrites the output, ranks", { "font-size": 12, fill: C.dim });
      TX(t, 685, 276, "candidates, or retrains M", { "font-size": 12, fill: C.dim });
      var back = S("g", { opacity: 0 }, g);
      S("path", { d: "M 790 300 L 790 340 L 180 340 L 180 306", stroke: C.dim, "stroke-width": 1.6, fill: "none", "stroke-dasharray": "6 5" }, back);
      S("path", { d: "M 180 306 L 174 318 L 186 318 Z", fill: C.dim }, back);
      TX(back, 330, 330, "training-time treatment: feedback updates the weights, not just this output", { "font-size": 12.5, fill: C.sub });
      var ax = S("g", { opacity: 0 }, g);
      var labels = ["what is corrected", "when", "feedback source", "feedback format", "how R is learned"];
      for (var i = 0; i < 5; i++) {
        var x0 = 55 + i * 178;
        S("rect", { x: x0, y: 385, width: 164, height: 44, rx: 8, fill: "#101820", stroke: C.line, "stroke-width": 1.2 }, ax);
        TX(ax, x0 + 14, 412, labels[i], { "font-size": 12.5, fill: C.sub });
      }
      TX(ax, 55, 458, "five taxonomy axes - every method in the survey is placed along them", { "font-size": 12.5, fill: C.dim });
      return { update: function (tt) {
        p.setAttribute("opacity", cl01(tt * 3));
        a1.setAttribute("opacity", cl01(tt * 3 - 0.4));
        d.setAttribute("opacity", cl01(tt * 3 - 0.7));
        a2.setAttribute("opacity", cl01(tt * 3 - 1.1));
        t.setAttribute("opacity", cl01(tt * 3 - 1.4));
        back.setAttribute("opacity", cl01(tt * 3 - 1.9));
        ax.setAttribute("opacity", cl01(tt * 3 - 2.4));
      } };
    });
  /* ---------- scene 2: what gets corrected ---------- */
  step("Four error families the correction literature targets - each suggests its own critic",
    "section 2.2: what is corrected shapes who can diagnose it",
    function (g) {
      var cards = [
        { x: 55, y: 148, col: C.red, n: "1", t: "Hallucinated facts", d: "cites papers that do not exist, invents numbers", c: "critic: retrieval + knowledge sources" },
        { x: 505, y: 148, col: C.orange, n: "2", t: "Unfaithful reasoning", d: "plausible steps that do not support the answer", c: "critic: step-level verifier over the chain" },
        { x: 55, y: 318, col: C.blue, n: "3", t: "Toxic / biased / harmful", d: "unsafe content in an otherwise fluent reply", c: "critic: safety rules + classifiers (Sparrow)" },
        { x: 505, y: 318, col: C.teal, n: "4", t: "Flawed code", d: "compiles, then crashes or computes wrong", c: "critic: a code executor runs it (CodeT)" },
      ];
      var gs = cards.map(function (k, i) {
        var p = S("g", { opacity: 0 }, g);
        S("rect", { x: k.x, y: k.y, width: 400, height: 142, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, p);
        S("rect", { x: k.x, y: k.y, width: 6, height: 142, rx: 3, fill: k.col }, p);
        TX(p, k.x + 24, k.y + 34, k.n + ".  " + k.t, { "font-size": 16.5, fill: k.col });
        TX(p, k.x + 24, k.y + 64, k.d, { "font-size": 13, fill: C.ink });
        TX(p, k.x + 24, k.y + 92, k.c, { "font-size": 12.5, fill: C.sub });
        return p;
      });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 55, 478, "same M, C, R skeleton in every card - only the critic's job changes with the error type", { "font-size": 12.5, fill: C.dim });
      return { update: function (t) {
        gs.forEach(function (p, i) { p.setAttribute("opacity", cl01(t * 3 - i * 0.5)); });
        note.setAttribute("opacity", cl01(t * 3 - 2.2));
      } };
    });

  /* ---------- scene 3: the timing axis ---------- */
  step("The survey's primary axis: WHEN feedback acts - training-time, generation-time, or post-hoc",
    "sections 3-5: timing decides which methods are even usable for a given model",
    function (g) {
      var fams = [
        { x: 55, col: C.blue, t: "TRAINING-TIME", s: "feedback updates weights", l1: "STaR · RLAIF · ReST · RLHF", l2: "every future input benefits -", l3: "but only open-weight models" },
        { x: 365, col: C.orange, t: "GENERATION-TIME", s: "weights frozen, decoding steered", l1: "generate-then-rank · guided decoding", l2: "no weight access needed -", l3: "just sample + score" },
        { x: 675, col: C.teal, t: "POST-HOC", s: "the finished draft is revised", l1: "Self-Refine · Reflexion · debate", l2: "works with any black-box", l3: "API model" },
      ];
      var gs = fams.map(function (k, i) {
        var p = S("g", { opacity: 0 }, g);
        S("rect", { x: k.x, y: 148, width: 280, height: 210, rx: 10, fill: "#141b22", stroke: k.col, "stroke-width": 1.6 }, p);
        TX(p, k.x + 20, 180, k.t, { "font-size": 14, fill: k.col });
        TX(p, k.x + 20, 206, k.s, { "font-size": 13, fill: C.ink });
        S("line", { x1: k.x + 20, y1: 222, x2: k.x + 260, y2: 222, stroke: C.line, "stroke-width": 1 }, p);
        TX(p, k.x + 20, 250, k.l1, { "font-size": 12.5, fill: C.sub });
        TX(p, k.x + 20, 286, k.l2, { "font-size": 12.5, fill: C.dim });
        TX(p, k.x + 20, 306, k.l3, { "font-size": 12.5, fill: C.dim });
        return p;
      });
      var ax = S("g", { opacity: 0 }, g);
      S("rect", { x: 55, y: 388, width: 850, height: 74, rx: 10, fill: "#101820", stroke: C.line, "stroke-width": 1.2 }, ax);
      TX(ax, 75, 416, "the other four axes, for every family:", { "font-size": 13, fill: C.sub });
      TX(ax, 75, 442, "source: self vs. external   ·   format: scalar score vs. natural language   ·   how R is learned: prompted, fine-tuned, or RL", { "font-size": 13, fill: C.ink });
      return { update: function (t) {
        gs.forEach(function (p, i) { p.setAttribute("opacity", cl01(t * 3 - i * 0.6)); });
        ax.setAttribute("opacity", cl01(t * 3 - 2));
      } };
    });

  /* ---------- scene 4: training-time strategies ---------- */
  step("Training-time correction: feedback becomes a training signal, so weights improve for all future inputs",
    "section 3 - three routes: direct human feedback, reward-model RL, self-training",
    function (g) {
      function panel(x, col, tag, title, rows) {
        var p = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 145, width: 280, height: 245, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, p);
        TX(p, x + 18, 175, tag, { "font-size": 12, fill: col });
        TX(p, x + 18, 200, title, { "font-size": 14.5, fill: C.ink });
        rows.forEach(function (r, i) { TX(p, x + 18, 232 + i * 24, r, { "font-size": 12, fill: C.sub }); });
        return p;
      }
      var pa = panel(55, C.blue, "(a)", "Direct human feedback",
        ["human corrects the draft;", "feedback fine-tunes M directly.", "", "Sparrow (Glaese et al.)", "ILF (Scheurer et al.)", "Chain-of-Hindsight (Liu)"]);
      var pb = panel(365, C.orange, "(b)", "Reward model + RL",
        ["human preference pairs train", "a reward model; PPO then", "optimizes M against it.", "", "RLHF (Ouyang et al.)", "HH-RLHF, Moral RLHF", "(Bai, Ganguli et al.)"]);
      var pc = panel(675, C.teal, "(c)", "Self-training",
        ["M samples; automated", "feedback filters the good;", "fine-tune M; repeat.", "", "STaR · Self-Improve", "RLAIF: critique -> revise -> SL", "ReST: Grow / Improve loop"]);
      var w = S("g", { opacity: 0 }, g);
      S("rect", { x: 55, y: 400, width: 850, height: 50, rx: 10, fill: "#101820", stroke: C.blue, "stroke-width": 1.4 }, w);
      TX(w, 75, 430, "in all three, the treatment acts on M's weights - impossible for closed-source APIs", { "font-size": 13.5, fill: C.ink });
      return { update: function (t) {
        pa.setAttribute("opacity", cl01(t * 3));
        pb.setAttribute("opacity", cl01(t * 3 - 0.5));
        pc.setAttribute("opacity", cl01(t * 3 - 1));
        w.setAttribute("opacity", cl01(t * 3 - 1.9));
      } };
    });

  /* ---------- scene 5: generation-time strategies ---------- */
  step("Generation-time correction: weights stay frozen - the critic steers sampling instead",
    "section 4 - generate-then-rank picks among drafts; feedback-guided decoding prunes mid-generation",
    function (g) {
      var left = S("g", { opacity: 0 }, g);
      S("rect", { x: 55, y: 145, width: 420, height: 300, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, left);
      TX(left, 75, 175, "(a) GENERATE-THEN-RANK", { "font-size": 13, fill: C.orange });
      TX(left, 75, 202, "sample N candidates from M(x), pick one", { "font-size": 12.5, fill: C.sub });
      var cands = [
        { y: 226, s: "\u0177\u2081", v: "critic score", ok: true, col: C.teal },
        { y: 262, s: "\u0177\u2082", v: "failed check", ok: false, col: C.red },
        { y: 298, s: "\u0177\u2083", v: "critic score", ok: true, col: C.teal },
        { y: 334, s: "\u0177\u2084", v: "crashed executor", ok: false, col: C.red },
      ];
      cands.forEach(function (k) {
        S("rect", { x: 80, y: k.y - 18, width: 250, height: 30, rx: 6, fill: "#101820", stroke: k.ok ? C.teal : C.red, "stroke-width": 1.1 }, left);
        TX(left, 94, k.y + 3, k.s + "   " + k.v, { "font-size": 12.5, fill: C.sub });
        TX(left, 350, k.y + 4, k.ok ? "\u2713" : "\u2717", { "font-size": 17, fill: k.col });
      });
      S("path", { d: "M 340 250 L 380 250", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, left);
      S("path", { d: "M 380 250 L 371 244 L 371 256 Z", fill: C.dim }, left);
      TX(left, 388, 244, "y_best", { "font-size": 13.5, fill: C.ink });
      TX(left, 75, 372, "Self-Consistency votes by majority; LEVER scores", { "font-size": 12, fill: C.dim });
      TX(left, 75, 392, "with a rationale; CodeT + RR verify with executors;", { "font-size": 12, fill: C.dim });
      TX(left, 75, 412, "a trained critic can map (x, \u0177\u2081..\u0177\u2099) -> best", { "font-size": 12, fill: C.dim });
      var right = S("g", { opacity: 0 }, g);
      S("rect", { x: 505, y: 145, width: 400, height: 300, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, right);
      TX(right, 525, 175, "(b) FEEDBACK-GUIDED DECODING", { "font-size": 13, fill: C.orange });
      TX(right, 525, 202, "score every step, prune bad prefixes", { "font-size": 12.5, fill: C.sub });
      S("circle", { cx: 560, cy: 240, r: 7, fill: C.sub }, right);
      TX(right, 576, 245, "x", { "font-size": 13, fill: C.sub });
      var branches = [
        { y: 235, ok: true }, { y: 280, ok: false }, { y: 325, ok: true },
      ];
      branches.forEach(function (b) {
        S("path", { d: "M 566 244 C 590 244, 600 " + b.y + ", 620 " + b.y, stroke: b.ok ? C.teal : C.red, "stroke-width": 1.6, fill: "none" }, right);
        S("circle", { cx: 628, cy: b.y, r: 7, fill: b.ok ? C.teal : "none", stroke: b.ok ? C.teal : C.red, "stroke-width": 1.4 }, right);
        TX(right, 648, b.y + 5, b.ok ? "step o_t scored, keep" : "step o_t scored, prune \u2717", { "font-size": 12, fill: b.ok ? C.sub : C.red });
      });
      S("path", { d: "M 630 230 C 660 218, 690 218, 720 218", stroke: C.teal, "stroke-width": 1.6, fill: "none" }, right);
      S("path", { d: "M 720 218 L 710 213 L 711 224 Z", fill: C.teal }, right);
      TX(right, 730, 222, "y", { "font-size": 14, fill: C.ink });
      S("rect", { x: 525, y: 352, width: 360, height: 74, rx: 8, fill: "#101820", stroke: C.line, "stroke-width": 1 }, right);
      TX(right, 543, 378, "c_t = C(x, o_1:t-1, o_t) per step;", { "font-size": 12.5, fill: C.ink });
      TX(right, 543, 400, "beam / DFS search over steps", { "font-size": 12.5, fill: C.ink });
      TX(right, 543, 420, "Tree-of-Thoughts, GRACE, RAP", { "font-size": 12, fill: C.dim });
      return { update: function (t) {
        left.setAttribute("opacity", cl01(t * 3));
        right.setAttribute("opacity", cl01(t * 3 - 1.2));
      } };
    });

  /* ---------- scene 6: post-hoc correction + headline findings ---------- */
  step("Post-hoc correction: the only family that works with any black-box model - and the survey's headline findings",
    "section 5 + 7 - self-correction, external tools, multi-agent debate",
    function (g) {
      function mini(x, col, tag, title) {
        var p = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 140, width: 280, height: 185, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, p);
        TX(p, x + 18, 168, tag, { "font-size": 12, fill: col });
        TX(p, x + 18, 192, title, { "font-size": 14, fill: C.ink });
        return p;
      }
      var pa = mini(55, C.teal, "(a)", "Self-correction");
      S("circle", { cx: 120, cy: 250, r: 26, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, pa);
      TX(pa, 106, 255, "M", { "font-size": 15, fill: C.teal });
      S("path", { d: "M 146 238 A 34 34 0 0 1 146 262", stroke: C.teal, "stroke-width": 1.6, fill: "none" }, pa);
      S("path", { d: "M 146 262 L 138 256 L 140 268 Z", fill: C.teal }, pa);
      TX(pa, 162, 240, "critique self,", { "font-size": 12, fill: C.sub });
      TX(pa, 162, 258, "revise, repeat", { "font-size": 12, fill: C.sub });
      TX(pa, 73, 300, "Self-Refine · Reflexion (memory)", { "font-size": 11.5, fill: C.dim });
      TX(pa, 73, 316, "SelFee stops when confident", { "font-size": 11.5, fill: C.dim });
      var pb = mini(365, C.blue, "(b)", "External feedback");
      S("circle", { cx: 425, cy: 250, r: 22, fill: "none", stroke: C.blue, "stroke-width": 1.6 }, pb);
      TX(pb, 414, 255, "M", { "font-size": 14, fill: C.blue });
      S("path", { d: "M 450 242 L 495 242", stroke: C.blue, "stroke-width": 1.6, fill: "none" }, pb);
      S("rect", { x: 498, y: 228, width: 110, height: 44, rx: 8, fill: "#101820", stroke: C.blue, "stroke-width": 1.3 }, pb);
      TX(pb, 512, 246, "executor /", { "font-size": 11.5, fill: C.ink });
      TX(pb, 512, 262, "search / KB", { "font-size": 11.5, fill: C.ink });
      S("path", { d: "M 553 276 L 553 292 L 425 292 L 425 276", stroke: C.dim, "stroke-width": 1.3, fill: "none", "stroke-dasharray": "5 4" }, pb);
      TX(pb, 383, 312, "tool output grounds the fix", { "font-size": 11.5, fill: C.dim });
      var pc = mini(675, C.orange, "(c)", "Multi-agent debate");
      var ag = [[735, 235], [805, 235], [770, 285]];
      ag.forEach(function (a, i) {
        S("circle", { cx: a[0], cy: a[1], r: 20, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, pc);
        TX(pc, a[0] - 8, a[1] + 5, "LM" + (i + 1), { "font-size": 10.5, fill: C.orange });
      });
      S("path", { d: "M 755 235 L 785 235", stroke: C.orange, "stroke-width": 1.3 }, pc);
      S("path", { d: "M 742 253 L 762 268", stroke: C.orange, "stroke-width": 1.3 }, pc);
      S("path", { d: "M 798 253 L 778 268", stroke: C.orange, "stroke-width": 1.3 }, pc);
      TX(pc, 693, 316, "critique each other,", { "font-size": 11.5, fill: C.dim });
      TX(pc, 838, 316, "converge", { "font-size": 11.5, fill: C.dim });
      var tk = S("g", { opacity: 0 }, g);
      S("rect", { x: 55, y: 345, width: 850, height: 128, rx: 10, fill: "#101820", stroke: C.teal, "stroke-width": 1.4 }, tk);
      TX(tk, 75, 375, "WHAT THE LANDSCAPE SHOWS", { "font-size": 12.5, fill: C.teal });
      TX(tk, 75, 402, "1.  debate beats plain self-correction on arithmetic (Du et al. 2023)", { "font-size": 13, fill: C.ink });
      TX(tk, 75, 426, "2.  small models cannot exploit correct feedback (Madaan et al.)", { "font-size": 13, fill: C.ink });
      TX(tk, 75, 450, "3.  self-feedback is capped by the model's blind spots - tools, knowledge, debate lift it", { "font-size": 13, fill: C.ink });
      return { update: function (t) {
        pa.setAttribute("opacity", cl01(t * 3));
        pb.setAttribute("opacity", cl01(t * 3 - 0.5));
        pc.setAttribute("opacity", cl01(t * 3 - 1));
        tk.setAttribute("opacity", cl01(t * 3 - 1.7));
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
TX(svg, 40, 54, "Automatically Correcting LLMs", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Pan et al. - TACL 2024 - the patient, the doctor, and the treatment of self-correction", { "font-size": 15, fill: C.sub });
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
