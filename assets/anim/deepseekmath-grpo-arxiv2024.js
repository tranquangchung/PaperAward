/* DeepSeekMath: Pushing the Limits of Mathematical Reasoning (arXiv 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/deepseekmath-grpo-arxiv2024.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same data */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

  /* ============ scene 1 — the corpus pipeline ============ */
  step("Step one is data: an iterative fastText loop mines math text out of the web.",
    "500K seed pages → 4 recall iterations → 35.5M pages / 120.2B tokens",
    function (g) {
      function box(x, y, w, h, l1, l2, color) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color, "stroke-width": 2 }, g);
        TX(g, x + w / 2, y + h / 2 - 6, l1, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + w / 2, y + h / 2 + 16, l2, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      box(40, 180, 170, 76, "500K seeds", "math Q&A pages", C.blue);
      box(270, 180, 180, 76, "fastText", "binary classifier", C.orange);
      box(510, 180, 190, 76, "Common Crawl", "~40B dedup pages", C.sub);
      box(760, 172, 160, 92, "120.2B tokens", "35.5M pages", C.teal);
      /* loop arrow from Crawl back to fastText */
      S("path", { d: "M605 262 C 605 320 500 330 360 330 C 250 330 210 300 212 262", fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 5" }, g);
      TX(g, 410, 352, "high-math domains feed the next round — ×4 iterations", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* flow arrows */
      S("path", { d: "M212 218 L 262 218", fill: "none", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#dsmArrow)" }, g);
      S("path", { d: "M452 218 L 502 218", fill: "none", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#dsmArrow)" }, g);
      var outA = S("path", { d: "M702 218 L 752 218", fill: "none", stroke: C.teal, "stroke-width": 2.5, "marker-end": "url(#dsmArrowT)", opacity: 0 }, g);
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "dsmArrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
      var mk2 = S("marker", { id: "dsmArrowT", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.teal }, mk2);
      /* travelling dot follows seeds → classifier → crawl → corpus */
      var dot = S("circle", { cx: 125, cy: 218, r: 6, fill: C.teal }, g);
      /* iteration counter chips */
      var chips = [], i;
      for (i = 0; i < 4; i++) {
        chips.push(TX(g, 420 + i * 78, 140, "iter " + (i + 1), { "font-size": 14, fill: C.dim, opacity: 0.25 }));
      }
      TX(g, 40, 140, "Each round recalls more math pages:", { "font-size": 15, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "seed pages" },
        { x: 480, c: C.teal, label: "tokens collected" },
        { x: 780, c: C.orange, label: "recall iterations" }
      ]);
      return {
        update: function (t) {
          var wp = [[125, 218], [360, 218], [605, 218], [840, 218]];
          var seg = clamp(t * 1.15, 0, 0.9999) * 3, si = Math.floor(seg), u = seg - si;
          dot.setAttribute("cx", lerp(wp[si][0], wp[si + 1][0], ease(u)));
          dot.setAttribute("cy", lerp(wp[si][1], wp[si + 1][1], ease(u)));
          for (var i = 0; i < 4; i++) chips[i].setAttribute("opacity", clamp(seg - i + 1, 0.25, 1));
          var e = ease(clamp(t * 1.4 - 0.5, 0, 1));
          outA.setAttribute("opacity", e);
          ctr.set([fmt(500000 * ease(clamp(t * 2, 0, 1))), (120.2 * ease(clamp(t * 2 - 1, 0, 1))).toFixed(1) + "B", String(1 + Math.round(3 * clamp(t * 1.15, 0, 1)))]);
        }
      };
    });

  /* ============ scene 2 — the mixture and the base model ============ */
  step("The corpus trains a 7B base model — and code inside the mix buys tool use later.",
    "500B tokens: 56% math · 20% code · 10% arXiv · 10% NL — beats Minerva 540B on MATH",
    function (g) {
      TX(g, 40, 150, "DeepSeekMath-Base 7B pre-training mixture (500B tokens):", { "font-size": 16, fill: C.ink });
      /* stacked bar x40..920 */
      var X0 = 40, W = 880, parts = [
        { f: 0.56, c: C.teal, l: "56% DeepSeekMath Corpus" },
        { f: 0.20, c: C.blue, l: "20% GitHub code" },
        { f: 0.10, c: C.orange, l: "10% arXiv" },
        { f: 0.10, c: C.sub, l: "10% natural language" },
        { f: 0.04, c: C.dim, l: "4% AlgebraicStack" }
      ];
      var x = X0, rects = [], i;
      for (i = 0; i < parts.length; i++) {
        rects.push(S("rect", { x: x, y: 180, width: 0, height: 44, fill: parts[i].c }, g));
        x += parts[i].f * W;
      }
      /* legend row under the bar (inline labels would collide on thin segments) */
      legend(g, parts.map(function (p) { return { c: p.c, label: p.l }; }), 252);
      /* comparison bars: base model on MATH, few-shot CoT */
      TX(g, 40, 284, "MATH accuracy, 4-shot CoT — the base model already leads open models:", { "font-size": 15, fill: C.ink });
      var BX = 330, BW100 = 480;
      function bar(y, label, val, color, max) {
        TX(g, 40, y + 20, label, { "font-size": 14, fill: C.sub });
        var r = S("rect", { x: BX, y: y, width: 0, height: 24, rx: 5, fill: color }, g);
        var v = TX(g, BX + 8, y + 17, "", { "font-size": 14, "font-weight": 700, fill: color, opacity: 0 });
        return { r: r, v: v, val: val, color: color, max: max };
      }
      var rows = [
        bar(300, "Minerva 540B", 33.6, C.dim, 60),
        bar(334, "Llemma 34B", 25.3, C.dim, 60),
        bar(368, "DeepSeekMath-Base 7B", 36.2, C.teal, 60)
      ];
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "params" },
        { x: 480, c: C.teal, label: "pre-training tokens" },
        { x: 780, c: C.orange, label: "base MATH (4-shot)" }
      ]);
      return {
        update: function (t) {
          x = X0;
          for (var i = 0; i < parts.length; i++) {
            var e = ease(clamp(t * 1.6 - i * 0.12, 0, 1));
            rects[i].setAttribute("width", parts[i].f * W * e);
          }
          for (i = 0; i < rows.length; i++) {
            var er = ease(clamp(t * 1.8 - 0.3 - i * 0.15, 0, 1));
            rows[i].r.setAttribute("width", rows[i].val / rows[i].max * BW100 * er);
            rows[i].v.setAttribute("opacity", er);
            rows[i].v.textContent = (rows[i].val * er).toFixed(1);
            rows[i].v.setAttribute("x", BX + rows[i].val / rows[i].max * BW100 * er + 8);
          }
          ctr.set([(7 * ease(clamp(t * 1.5, 0, 1))).toFixed(0) + "B", Math.round(500 * ease(clamp(t * 1.3, 0, 1))) + "B", (36.2 * ease(clamp(t * 1.8 - 0.5, 0, 1))).toFixed(1) + "%"]);
        }
      };
    });

  /* ============ scene 3 — SFT on 776K reasoning traces ============ */
  step("776K chain-of-thought traces turn the base model into DeepSeekMath-Instruct.",
    "500 SFT steps · batch 256 · CoT + program-of-thought + tool traces → GSM8K 82.9, MATH 46.8",
    function (g) {
      TX(g, 40, 148, "Supervised fine-tuning: the model imitates full worked solutions,", { "font-size": 16, fill: C.ink });
      TX(g, 40, 172, "in CoT, program-of-thought, or tool-integrated form (EN + ZH).", { "font-size": 16, fill: C.ink });
      /* trace card */
      S("rect", { x: 40, y: 196, width: 400, height: 150, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 58, 224, "Q: Janet has 40 ducks. 6 are gray,… how many white?", { "font-size": 13, fill: C.sub });
      var lines = ["A: The ducks that are not gray are white.", "   40 − 6 = 34 → 34 white ducks ✓", "", "(CoT trace · one of 776K examples)"];
      for (var i = 0; i < lines.length; i++) {
        TX(g, 58, 252 + i * 22, lines[i], { "font-size": 13, fill: i === 1 ? C.teal : C.dim });
      }
      /* right: before/after bars */
      var BX = 560, BW = 320;
      function pair(y, label, v1, v2, unit) {
        TX(g, 480, y + 12, label, { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(g, 480, y + 34, "base", { "font-size": 12, fill: C.dim });
        S("rect", { x: BX, y: y + 22, width: v1 / 100 * BW, height: 14, rx: 4, fill: C.dim }, g);
        TX(g, BX + v1 / 100 * BW + 6, y + 34, v1 + unit, { "font-size": 12, fill: C.sub });
        TX(g, 480, y + 62, "SFT", { "font-size": 12, fill: C.teal });
        var r = S("rect", { x: BX, y: y + 50, width: 0, height: 14, rx: 4, fill: C.teal }, g);
        var v = TX(g, BX + 8, y + 62, "", { "font-size": 12, "font-weight": 700, fill: C.teal, opacity: 0 });
        return { r: r, v: v, val: v2 };
      }
      var p1 = pair(200, "GSM8K", 64.2, 82.9, "%");
      var p2 = pair(288, "MATH", 36.2, 46.8, "%");
      TX(g, 480, 392, "Both already competitive with far larger open models.", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "SFT examples" },
        { x: 480, c: C.teal, label: "GSM8K after SFT" },
        { x: 780, c: C.orange, label: "MATH after SFT" }
      ]);
      return {
        update: function (t) {
          var e1 = ease(clamp(t * 1.6, 0, 1));
          p1.r.setAttribute("width", p1.val / 100 * BW * e1);
          p1.v.setAttribute("opacity", e1); p1.v.textContent = (p1.val * e1).toFixed(1) + "%";
          p1.v.setAttribute("x", BX + p1.val / 100 * BW * e1 + 6);
          var e2 = ease(clamp(t * 1.6 - 0.3, 0, 1));
          p2.r.setAttribute("width", p2.val / 100 * BW * e2);
          p2.v.setAttribute("opacity", e2); p2.v.textContent = (p2.val * e2).toFixed(1) + "%";
          p2.v.setAttribute("x", BX + p2.val / 100 * BW * e2 + 6);
          ctr.set([fmt(776000 * ease(clamp(t * 1.4, 0, 1))), (82.9 * e1).toFixed(1) + "%", (46.8 * e2).toFixed(1) + "%"]);
        }
      };
    });

  /* ============ scene 4 — PPO's critic cost ============ */
  step("PPO would work — but its critic is a second full-size model to train and store.",
    "PPO keeps 3 models in memory · GRPO deletes the value model, baseline = group mean",
    function (g) {
      TX(g, 250, 140, "PPO", { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 710, 140, "GRPO", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      function model(x, y, w, l1, l2, color) {
        S("rect", { x: x, y: y, width: w, height: 66, rx: 10, fill: "#131a22", stroke: color, "stroke-width": 2 }, g);
        TX(g, x + w / 2, y + 26, l1, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + w / 2, y + 48, l2, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      model(60, 158, 250, "policy  πθ", "trained online", C.blue);
      model(60, 246, 250, "value model  Vψ", "critic — +7B params!", C.red);
      model(60, 334, 250, "reward model", "frozen", C.orange);
      var xMark = S("path", { d: "M268 262 L 304 300 M 304 262 L 268 300", stroke: C.red, "stroke-width": 5, "stroke-linecap": "round", opacity: 0 }, g);
      model(560, 158, 250, "policy  πθ", "trained online", C.blue);
      model(560, 268, 250, "reward model", "frozen", C.orange);
      var ok = TX(g, 685, 392, "no critic — 2 models", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      TX(g, 480, 300, "→", { "font-size": 40, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "PPO models in memory" },
        { x: 720, c: C.teal, label: "GRPO models in memory" }
      ]);
      return {
        update: function (t) {
          xMark.setAttribute("opacity", ease(clamp(t * 1.8, 0, 1)));
          ok.setAttribute("opacity", ease(clamp(t * 2 - 0.8, 0, 1)));
          var gone = ease(clamp(t * 1.6 - 0.5, 0, 1));
          ctr.set(["3", String(3 - Math.round(gone))]);
        }
      };
    });

  /* ============ scene 5 — GRPO: the group IS the baseline ============ */
  step("Instead of a critic: sample G answers to one question, score against the group.",
    "G = 64 rollouts per question · Â = (r − mean) / std · above the group mean = reinforced",
    function (g) {
      S("rect", { x: 40, y: 128, width: 880, height: 40, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, 154, "Q: A train travels 90 km in 1.5 h. How fast is it in km/h?", { "font-size": 15, fill: C.ink });
      TX(g, 60, 200, "Sample G = 6 answers (toy), reward r ∈ {0, 1}:", { "font-size": 14, fill: C.dim });
      var scores = [1, 1, 0, 1, 0, 0];
      var rows = [], i;
      var BX = 320, BW = 380;
      for (i = 0; i < scores.length; i++) {
        var y = 220 + i * 26;
        TX(g, 60, y + 15, "o" + (i + 1), { "font-size": 14, fill: C.sub });
        TX(g, 110, y + 15, scores[i] ? "60 ✓" : "40 ✗", { "font-size": 13, fill: scores[i] ? C.teal : C.red });
        var good = scores[i] === 1;
        S("rect", { x: BX, y: y + 2, width: BW * 0.9, height: 16, rx: 4, fill: C.line, opacity: 0.35 }, g);
        var r = S("rect", { x: BX, y: y + 2, width: 0, height: 16, rx: 4, fill: good ? C.teal : C.red }, g);
        var adv = TX(g, 720, y + 15, "", { "font-size": 14, "font-weight": 700, fill: good ? C.teal : C.red, opacity: 0 });
        rows.push({ r: r, adv: adv, val: scores[i] });
      }
      /* group-mean dashed line at the mean of the bar scale */
      var mx = BX + 0.5 * BW * 0.9;
      var meanLine = S("line", { x1: mx, y1: 212, x2: mx, y2: 212, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var meanTx = TX(g, mx + 8, 206, "group mean = 0.50, std = 0.50", { "font-size": 13, fill: C.orange, opacity: 0 });
      TX(g, 60, 402, "Â = (r − mean) / std  →  correct answers get Â = +1, wrong ones −1 (here the mean and std are equal, so |Â| = 1).", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 220, c: C.blue, label: "rollouts sampled (real run: 64)" },
        { x: 520, c: C.orange, label: "group mean" },
        { x: 800, c: C.teal, label: "critic networks" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp(t * 1.7 - i * 0.12, 0, 1));
            rows[i].r.setAttribute("width", rows[i].val * BW * 0.9 * e);
            rows[i].adv.setAttribute("opacity", e);
            rows[i].adv.textContent = rows[i].val ? "Â = +1" : "Â = −1";
          }
          var m = ease(clamp(t * 1.6 - 0.8, 0, 1));
          meanLine.setAttribute("opacity", m);
          meanTx.setAttribute("opacity", m);
          meanLine.setAttribute("y2", 212 + 172 * m);
          ctr.set([String(2 + Math.round(4 * ease(clamp(t * 1.5, 0, 1)))), (0.5 * ease(clamp((t - 0.5) / 0.4, 0, 1))).toFixed(2), "0"]);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("The result: an open 7B model above 50% on MATH — no toolkits, no voting.",
    "DeepSeekMath-RL 7B: GSM8K 88.2 · MATH 51.7 (60.9 with voting) — GPT-4 (chain-of-thought) scores 52.9",
    function (g) {
      var BX = 360, BW = 480, MAX = 100;
      function grp(y0, label) {
        TX(g, 40, y0 - 8, label, { "font-size": 17, "font-weight": 800, fill: C.ink });
      }
      function bar(y, lab, val, color, bold) {
        TX(g, 60, y + 18, lab, { "font-size": 14, fill: bold ? color : C.dim, "font-weight": bold ? 700 : 400 });
        var r = S("rect", { x: BX, y: y, width: 0, height: 26, rx: 5, fill: color }, g);
        var v = TX(g, BX + 8, y + 19, "", { "font-size": 15, "font-weight": 800, fill: color, opacity: 0 });
        return { r: r, v: v, val: val };
      }
      grp(150, "GSM8K");
      var b1 = bar(150, "SFT (Instruct)", 82.9, C.dim, false);
      var b2 = bar(186, "GRPO (RL)", 88.2, C.teal, true);
      grp(250, "MATH");
      var b3 = bar(250, "SFT (Instruct)", 46.8, C.dim, false);
      var b4 = bar(286, "GRPO (RL)", 51.7, C.teal, true);
      /* GPT-4 reference line on MATH group */
      var gx = BX + 52.9 / MAX * BW;
      var gl = S("line", { x1: gx, y1: 240, x2: gx, y2: 322, stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var gt = TX(g, gx + 6, 338, "GPT-4: 52.9", { "font-size": 13, fill: C.blue, opacity: 0 });
      TX(g, 40, 376, "With 64-sample self-consistency voting: MATH 60.9 — above GPT-4 chain-of-thought (52.9).", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "GSM8K after GRPO" },
        { x: 500, c: C.teal, label: "MATH after GRPO" },
        { x: 800, c: C.orange, label: "MATH with voting" }
      ]);
      function anim(b, t, s, minX) {
        var e = ease(clamp(t * 1.7 - s, 0, 1));
        b.r.setAttribute("width", b.val / MAX * BW * e);
        b.v.setAttribute("opacity", e);
        b.v.textContent = (b.val * e).toFixed(1) + "%";
        b.v.setAttribute("x", Math.max(BX + b.val / MAX * BW * e + 8, minX || 0));
      }
      return {
        update: function (t) {
          anim(b1, t, 0); anim(b2, t, 0.15); anim(b3, t, 0.3, gx + 10); anim(b4, t, 0.45, gx + 10);
          var gl2 = ease(clamp(t * 2 - 0.8, 0, 1));
          gl.setAttribute("opacity", gl2); gt.setAttribute("opacity", gl2);
          ctr.set([(88.2 * ease(clamp(t * 1.7 - 0.15, 0, 1))).toFixed(1) + "%", (51.7 * ease(clamp(t * 1.7 - 0.45, 0, 1))).toFixed(1) + "%", (60.9 * ease(clamp((t - 0.6) / 0.4, 0, 1))).toFixed(1)]);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "GRPO: math reasoning without a critic", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Filter the web to 120B math tokens, SFT on 776K traces, then RL with no critic: 51.7% on MATH.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();