/* Self-Rewarding Language Models
 * (Yuan, Pang, Cho, Li, Sukhbaatar, Xu, Weston - ICML 2024):
 * the model itself generates its own instructions, writes responses, and judges
 * them; the resulting preference pairs feed DPO, and the improved model repeats
 * the loop - Llama 2 70B self-rewarding across three iterations reaches 20.44%
 * AlpacaEval 2.0 win rate over GPT-4 Turbo, above Claude 2 and Gemini Pro.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/self-rewarding-icml2024.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  function cl01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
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
  /* ---------- scene 1: the frozen judge problem ---------- */
  step("The bottleneck RLHF leaves behind: a reward model frozen in time",
    "Human comparisons train a fixed judge; the policy improves, the judge never does",
    function (g) {
      var frac = function (x) { return x - Math.floor(x); };
      S("rect", { x: 90, y: 170, width: 250, height: 150, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 215, 215, "Policy  " + "M" + "t", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 215, 245, "writes responses", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var grow = [];
      for (var i = 0; i < 5; i++) {
        grow.push(S("rect", { x: 140 + i * 40, y: 300, width: 24, height: 4, fill: C.teal }, g));
      }
      TX(g, 215, 340, "gets better every round", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 620, y: 170, width: 250, height: 150, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 1.6 }, g);
      TX(g, 745, 215, "Reward model", { "font-size": 20, fill: C.orange, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 745, 245, "fit to human comparisons", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 745, 285, "FROZEN", { "font-size": 16, fill: C.red, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 745, 340, "a snapshot of human judgment", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 344, y1: 225, x2: 616, y2: 225, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("polygon", { points: "620,225 606,218 606,232", fill: C.sub }, g);
      S("line", { x1: 616, y1: 285, x2: 348, y2: 285, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("polygon", { points: "344,285 358,278 358,292", fill: C.sub }, g);
      TX(g, 480, 215, "scores", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 305, "gradients", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var pulse = S("circle", { cx: 344, cy: 225, r: 5, fill: C.teal }, g);
      TX(g, 480, 130, "as the policy outgrows its judge, the reward becomes a ceiling",
        { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var ct = makeCounters(g, [
        { x: 300, c: C.orange, label: "updates the judge gets" },
        { x: 660, c: C.teal, label: "updates the policy gets" }
      ]);
      ct.set(["0", "many"]);
      return { update: function (t) {
        pulse.setAttribute("cx", lerp(344, 612, ease(frac(t * 0.5))));
        for (var k = 0; k < 5; k++) {
          grow[k].setAttribute("height", 4 + 26 * ease(clamp(t * 1.4 - k * 0.12, 0, 1)));
          grow[k].setAttribute("y", 300 - 26 * ease(clamp(t * 1.4 - k * 0.12, 0, 1)));
        }
      } };
    });

  /* ---------- scene 2: the model series ---------- */
  step("One SFT seed, then two DPO rounds on self-created data",
    "M0 Llama 2 70B base; M1 seed; M2 and M3 trained on AIFT pairs from their predecessor",
    function (g) {
      var frac = function (x) { return x - Math.floor(x); };
      var nodes = [
        { x: 60, t: "M0", s: "Llama 2 70B base", c: C.dim },
        { x: 290, t: "M1", s: "SFT on IFT + EFT", c: C.teal },
        { x: 520, t: "M2", s: "DPO on 3,964 pairs", c: C.blue },
        { x: 750, t: "M3", s: "DPO on 6,942 pairs", c: C.orange }
      ];
      var edges = ["SFT", "DPO", "DPO"];
      for (var i = 0; i < 4; i++) {
        var n = nodes[i];
        S("rect", { x: n.x, y: 180, width: 150, height: 110, rx: 10, fill: "#141b23", stroke: n.c, "stroke-width": 1.6 }, g);
        TX(g, n.x + 75, 225, n.t, { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
        TX(g, n.x + 75, 258, n.s, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        if (i < 3) {
          S("line", { x1: n.x + 154, y1: 235, x2: n.x + 226, y2: 235, stroke: C.sub, "stroke-width": 1.6 }, g);
          S("polygon", { points: (n.x + 230) + ",235 " + (n.x + 216) + ",228 " + (n.x + 216) + ",242", fill: C.sub }, g);
          TX(g, n.x + 192, 220, edges[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        }
      }
      TX(g, 480, 140, "each model writes the training data of the next one",
        { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 330, "AIFT(Mt) = prompts, responses and self-scores created by model Mt",
        { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var travel = S("circle", { cx: 210, cy: 235, r: 5, fill: C.teal }, g);
      var ct = makeCounters(g, [
        { x: 300, c: C.blue, label: "self-made pairs into M2" },
        { x: 660, c: C.orange, label: "self-made pairs into M3" }
      ]);
      ct.set(["3,964", "6,942"]);
      return { update: function (t) {
        travel.setAttribute("cx", lerp(210, 900, ease(frac(t * 0.35))));
      } };
    });

  /* ---------- scene 3: self-grading ---------- */
  step("The model grades its own four candidates and keeps the spread",
    "Judge prompt scores out of 5, sampled 3x and averaged; best vs worst form the pair",
    function (g) {
      S("rect", { x: 50, y: 200, width: 150, height: 80, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 125, 235, "prompt x", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 125, 258, "new self-instruction", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      var scores = [3.8, 4.6, 2.9, 4.1];
      var chips = [], bars = [];
      for (var i = 0; i < 4; i++) {
        var y = 130 + i * 62;
        S("rect", { x: 260, y: y, width: 190, height: 46, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 274, y + 28, "candidate response " + (i + 1), { "font-size": 12, fill: C.sub });
        S("line", { x1: 204, y1: 240, x2: 256, y2: y + 23, stroke: C.dim, "stroke-width": 1.2 }, g);
        chips.push(S("rect", { x: 520, y: y + 6, width: 74, height: 34, rx: 6,
          fill: i === 1 ? "#12352b" : (i === 2 ? "#3a1721" : "#182029"),
          stroke: i === 1 ? C.teal : (i === 2 ? C.red : C.line), "stroke-width": 1.3 }, g));
        TX(g, 557, y + 28, String(scores[i]), { "font-size": 15, fill: i === 1 ? C.teal : (i === 2 ? C.red : C.ink),
          "text-anchor": "middle", "font-weight": 700 });
        bars.push(S("rect", { x: 610, y: y + 23, width: 0, height: 6, fill: i === 1 ? C.teal : (i === 2 ? C.red : C.dim) }, g));
      }
      TX(g, 557, 118, "judge score / 5", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 690, 118, "mean of 3 samples", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 620, 402, "illustrative scores", { "font-size": 11, fill: C.dim, "font-style": "italic" });
      S("line", { x1: 740, y1: 200, x2: 740, y2: 236, stroke: C.teal, "stroke-width": 1.6 }, g);
      S("line", { x1: 740, y1: 262, x2: 740, y2: 298, stroke: C.red, "stroke-width": 1.6 }, g);
      TX(g, 755, 222, "winner y_w", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(g, 755, 284, "loser y_l", { "font-size": 13, fill: C.red, "font-weight": 700 });
      TX(g, 755, 340, "equal scores:", { "font-size": 12, fill: C.sub });
      TX(g, 755, 357, "pair dropped", { "font-size": 12, fill: C.sub });
      var ct = makeCounters(g, [
        { x: 240, c: C.teal, label: "candidates per prompt" },
        { x: 720, c: C.orange, label: "judge samples averaged" }
      ]);
      ct.set(["4", "3"]);
      return { update: function (t) {
        for (var k = 0; k < 4; k++) {
          bars[k].setAttribute("width", scores[k] / 5 * 120 * ease(clamp(t * 1.6 - k * 0.15, 0, 1)));
        }
      } };
    });

  /* ---------- scene 4: iterative DPO loop ---------- */
  step("DPO eats the pairs and spits out the next judge-and-policy",
    "beta = 0.1, lr 1e-6 decaying to 1e-7, batch 16; early stop on 253 Claude-2-validated prompts",
    function (g) {
      var frac = function (x) { return x - Math.floor(x); };
      var boxes = [
        { x: 120, y: 150, t: "M" + "t", s: "generator + judge", c: C.teal },
        { x: 400, y: 150, t: "AIFT(M" + "t" + ")", s: "preference pairs", c: C.blue },
        { x: 680, y: 150, t: "DPO", s: "beta = 0.1", c: C.orange }
      ];
      for (var i = 0; i < 3; i++) {
        var b = boxes[i];
        S("rect", { x: b.x, y: b.y, width: 170, height: 96, rx: 10, fill: "#141b23", stroke: b.c, "stroke-width": 1.6 }, g);
        TX(g, b.x + 85, b.y + 42, b.t, { "font-size": 19, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
        TX(g, b.x + 85, b.y + 70, b.s, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      S("rect", { x: 400, y: 330, width: 170, height: 96, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 485, 372, "M" + "t+1", { "font-size": 19, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 485, 400, "the next round's model", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 294, y1: 198, x2: 396, y2: 198, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("polygon", { points: "400,198 386,191 386,205", fill: C.sub }, g);
      S("line", { x1: 574, y1: 198, x2: 676, y2: 198, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("polygon", { points: "680,198 666,191 666,205", fill: C.sub }, g);
      S("line", { x1: 765, y1: 250, x2: 765, y2: 378, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("line", { x1: 765, y1: 378, x2: 574, y2: 378, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("polygon", { points: "570,378 584,371 584,385", fill: C.sub }, g);
      S("line", { x1: 400, y1: 378, x2: 205, y2: 378, stroke: C.orange, "stroke-width": 1.4 }, g);
      S("line", { x1: 205, y1: 378, x2: 205, y2: 252, stroke: C.orange, "stroke-width": 1.4 }, g);
      S("polygon", { points: "205,248 198,262 212,262", fill: C.orange }, g);
      TX(g, 212, 396, "loop: next model judges again", { "font-size": 12, fill: C.orange });
      var orbit = S("circle", { cx: 120, cy: 198, r: 5, fill: C.teal }, g);
      var ct = makeCounters(g, [
        { x: 240, c: C.blue, label: "DPO learning rate" },
        { x: 720, c: C.orange, label: "DPO beta" }
      ]);
      ct.set(["1e-6 → 1e-7", "0.1"]);
      return { update: function (t) {
        var ph = frac(t * 0.4);
        if (ph < 0.25) { orbit.setAttribute("cx", lerp(120, 480, ph * 4)); orbit.setAttribute("cy", 198); }
        else if (ph < 0.5) { orbit.setAttribute("cx", lerp(480, 765, (ph - 0.25) * 4)); orbit.setAttribute("cy", 198); }
        else if (ph < 0.75) { orbit.setAttribute("cx", 765); orbit.setAttribute("cy", lerp(198, 378, (ph - 0.5) * 4)); }
        else { orbit.setAttribute("cx", lerp(765, 485, (ph - 0.75) * 4)); orbit.setAttribute("cy", 378); }
      } };
    });

  /* ---------- scene 5: two axes improve together ---------- */
  step("Both axes climb: instruction following and reward modeling",
    "AlpacaEval 2.0 win rate left; pairwise agreement with human rankings right (Table 4)",
    function (g) {
      var left = [{ n: "M1", v: 9.94 }, { n: "M2", v: 15.38 }, { n: "M3", v: 20.44 }];
      var right = [{ n: "SFT", v: 65.1 }, { n: "M1", v: 78.7 }, { n: "M2", v: 80.4 }, { n: "M3", v: 81.7 }];
      var lr = [], rr = [], lv = [], rv = [];
      TX(g, 240, 130, "AlpacaEval 2.0 win rate vs GPT-4 Turbo (%)",
        { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      for (var i = 0; i < 3; i++) {
        var x = 100 + i * 100;
        lr.push(S("rect", { x: x, y: 380, width: 64, height: 0, fill: C.teal }, g));
        lv.push(TX(g, x + 32, 380, String(left[i].v), { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, x + 32, 402, left[i].n, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 700, 130, "Reward-model pairwise accuracy vs humans (%)",
        { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      for (var k = 0; k < 4; k++) {
        var x2 = 520 + k * 100;
        rr.push(S("rect", { x: x2, y: 380, width: 64, height: 0, fill: C.blue }, g));
        rv.push(TX(g, x2 + 32, 380, String(right[k].v), { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, x2 + 32, 402, right[k].n, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 80, y1: 380, x2: 400, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 500, y1: 380, x2: 920, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      var ct = makeCounters(g, [
        { x: 240, c: C.teal, label: "M3 AlpacaEval 2.0 win rate" },
        { x: 720, c: C.blue, label: "M3 pairwise accuracy" }
      ]);
      ct.set(["20.44%", "81.7%"]);
      return { update: function (t) {
        for (var i = 0; i < 3; i++) {
          var gr = ease(clamp(t * 1.8 - i * 0.18, 0, 1));
          var h = left[i].v / 25 * 190 * gr;
          lr[i].setAttribute("y", 380 - h); lr[i].setAttribute("height", h);
          lv[i].setAttribute("y", 368 - h); lv[i].setAttribute("opacity", gr);
        }
        for (var k = 0; k < 4; k++) {
          var gr2 = ease(clamp(t * 1.8 - k * 0.15, 0, 1));
          var h2 = (right[k].v - 50) / 40 * 190 * gr2;
          rr[k].setAttribute("y", 380 - h2); rr[k].setAttribute("height", h2);
          rv[k].setAttribute("y", 368 - h2); rv[k].setAttribute("opacity", gr2);
        }
      } };
    });

  /* ---------- scene 6: headline ---------- */
  step("Headline: 20.44% win rate over GPT-4 Turbo after three self-rewarding rounds",
    "Table 1: M3 passes Claude 2 (17.19%) and Gemini Pro (16.85%); MT-Bench overall 6.85 to 7.25",
    function (g) {
      var bars = [
        { n: "M1", v: 9.94, c: C.teal }, { n: "M2", v: 15.38, c: C.teal }, { n: "M3", v: 20.44, c: C.teal },
        { n: "Claude 2", v: 17.19, c: C.dim }, { n: "GPT-4 0314", v: 22.07, c: C.dim }
      ];
      var rects = [], vals = [];
      for (var i = 0; i < 5; i++) {
        var x = 90 + i * 120, h = bars[i].v / 25 * 200;
        rects.push(S("rect", { x: x, y: 380, width: 76, height: 0, fill: bars[i].c }, g));
        vals.push(TX(g, x + 38, 380, String(bars[i].v), { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, x + 38, 402, bars[i].n, { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 70, y1: 380, x2: 700, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 70, y1: 380 - 17.19 / 25 * 200, x2: 700, y2: 380 - 17.19 / 25 * 200,
        stroke: C.orange, "stroke-width": 1.2, "stroke-dasharray": "6 5" }, g);
      TX(g, 72, 380 - 17.19 / 25 * 200 - 6, "Claude 2: 17.19", { "font-size": 12, fill: C.orange });
      TX(g, 90, 128, "AlpacaEval 2.0 win rate against GPT-4 Turbo (Table 1)",
        { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 90, 152, "self-rewarding models (teal) vs listed proprietary models (grey)",
        { "font-size": 12, fill: C.sub });
      var panel = [
        "Human eval: 66.0% M3 vs SFT (Fig. 5)",
        "Head-to-head: 62.5% M3 vs SFT (Fig. 3)",
        "Judge pairwise acc.: 81.7% (Table 4)",
        "MT-Bench: 6.85 -> 7.25 (Table 2)",
        "NLP benchmarks mostly held (Table 3)"
      ];
      for (var k = 0; k < panel.length; k++) {
        TX(g, 705, 170 + k * 32, panel[k], { "font-size": 13, fill: k === 0 ? C.teal : C.sub });
      }
      var ct = makeCounters(g, [
        { x: 240, c: C.teal, label: "M3 win rate vs GPT-4 Turbo" },
        { x: 700, c: C.orange, label: "self-rewarding iterations" }
      ]);
      ct.set(["20.44%", "3"]);
      return { update: function (t) {
        for (var i = 0; i < 5; i++) {
          var gr = ease(clamp(t * 1.8 - i * 0.14, 0, 1));
          var h = bars[i].v / 25 * 200 * gr;
          rects[i].setAttribute("y", 380 - h);
          rects[i].setAttribute("height", h);
          vals[i].setAttribute("y", 361 - h);
          vals[i].setAttribute("opacity", gr);
        }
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
TX(svg, 40, 54, "Self-Rewarding Language Models", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Yuan et al. - ICML 2024 - the model grades its own responses and trains on them", { "font-size": 15, fill: C.sub });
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
