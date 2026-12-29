/* AlphaGeometry: Olympiad Geometry without Human Demonstrations
 * (Trinh, Wu, Le, He, Luong - Nature 2024): a language model proposes auxiliary
 * constructions, a symbolic deduction engine closes the premise set, and traceback
 * extracts the proof; the LM is trained from scratch on ~100M synthetic proof pairs
 * (91% pure deduction, 9% with auxiliary constructions). At test time it solves
 * 25/30 IMO-AG problems - beating the IMO 2024 silver medalist's 22.9 and matching
 * the gold-medalist threshold - where GPT-4 solves 0.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/alphageometry-nature2024.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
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
  /* ---------- scene 1: the neuro-symbolic loop ---------- */
  step("One loop: the LM proposes auxiliary points, the symbolic engine deduces everything",
    "engine retries after each construction until the conclusion appears",
    function (g) {
      var frac = function (x) { return x - Math.floor(x); };
      var ease = function (x) { return x * x * (3 - 2 * x); };
      TX(g, 150, 120, "the problem", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 40, y: 136, width: 220, height: 150, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, g);
      var pts = [[150, 165], [85, 265], [215, 265]];
      for (var i = 0; i < 3; i++) {
        var j = (i + 1) % 3;
        S("line", { x1: pts[i][0], y1: pts[i][1], x2: pts[j][0], y2: pts[j][1], stroke: C.sub, "stroke-width": 1.6 }, g);
        S("circle", { cx: pts[i][0], cy: pts[i][1], r: 4, fill: C.ink }, g);
      }
      TX(g, 150, 310, "AB = AC; prove ∠ABC = ∠BCA", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 330, y: 130, width: 250, height: 66, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 455, 158, "symbolic engine", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 455, 180, "deduces from premises (exact)", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 330, y: 250, width: 250, height: 66, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 455, 278, "language model", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 455, 300, "proposes one construction", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 420, y1: 198, x2: 420, y2: 246, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("line", { x1: 490, y1: 246, x2: 490, y2: 198, stroke: C.sub, "stroke-width": 1.6 }, g);
      TX(g, 396, 226, "not solved", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      TX(g, 514, 226, "construct", { "font-size": 11, fill: C.dim });
      var dot = S("circle", { cx: 420, cy: 222, r: 5, fill: C.orange }, g);
      S("rect", { x: 650, y: 136, width: 270, height: 180, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 785, 162, "the proof it returns", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var lines = ["Construct D: midpoint BC", "AB=AC, BD=DC ⇒ ∠ABD=∠DCA", "B, D, C collinear ⇒ ∠ABC=BCA", "solved in 1 construction"];
      var lts = [];
      for (var k = 0; k < 4; k++) {
        lts.push(TX(g, 668, 192 + k * 26, lines[k], { "font-size": 12, fill: k === 3 ? C.teal : C.ink }));
      }
      var st = S("rect", { x: 330, y: 350, width: 250, height: 40, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 1.4 }, g);
      var stt = TX(g, 455, 375, "engine: no proof yet", { "font-size": 13, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      return { update: function (t) {
        var p = frac(t * 0.35);
        dot.setAttribute("cx", p < 0.5 ? 420 : 490);
        dot.setAttribute("cy", p < 0.5 ? 198 + ease(p * 2) * 48 : 246 - ease((p - 0.5) * 2) * 48);
        var done = t > 2.2;
        stt.textContent = done ? "engine: ∠ABC = ∠BCA proved" : "engine: no proof yet";
        st.setAttribute("stroke", done ? C.teal : C.orange);
        stt.setAttribute("fill", done ? C.teal : C.orange);
        for (var m = 0; m < 4; m++) lts[m].setAttribute("opacity", done || t > 0.6 + m * 0.4 ? 1 : 0.15);
      } };
    });

  /* ---------- scene 2: synthetic theorems from random premises ---------- */
  step("Synthetic data: random premises grow a closure; traceback mines minimal pairs",
    "each node of the DAG yields one (premises, proof) example for training",
    function (g) {
      var ease = function (x) { return x * x * (3 - 2 * x); };
      TX(g, 130, 122, "1. sample random premises", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var rp = [[70, 160], [130, 150], [190, 170], [95, 220], [165, 225], [130, 275]];
      for (var i = 0; i < rp.length; i++) S("circle", { cx: rp[i][0], cy: rp[i][1], r: 4, fill: C.orange }, g);
      TX(g, 130, 320, "midpoint, centroid, excentre, ...", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(g, 430, 122, "2. deduction closure (DAG)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var nodes = [[330, 160, "cyclic(E,A,D,H)"], [330, 230, "∠EDH = ∠ECB"], [330, 300, "EC ⊥ EA"], [520, 230, "HA ⊥ BC"]];
      var edges = [[0, 3], [1, 3], [2, 3]];
      for (var e = 0; e < edges.length; e++) {
        S("line", { x1: nodes[edges[e][0]][0] + 150, y1: nodes[edges[e][0]][1] + 16, x2: nodes[edges[e][1]][0], y2: nodes[edges[e][1]][1] + 16, stroke: C.line, "stroke-width": 1.4 }, g);
      }
      var nrs = [];
      for (var n = 0; n < nodes.length; n++) {
        nrs.push(S("rect", { x: nodes[n][0], y: nodes[n][1], width: 150, height: 32, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g));
        nrs.push(TX(g, nodes[n][0] + 75, nodes[n][1] + 21, nodes[n][2], { "font-size": 11, fill: C.ink, "text-anchor": "middle" }));
      }
      TX(g, 810, 122, "3. traceback → pair", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var cardEls = [];
      cardEls.push(S("rect", { x: 700, y: 150, width: 220, height: 150, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.8 }, g));
      cardEls.push(TX(g, 810, 180, "minimal pair mined", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 }));
      cardEls.push(TX(g, 810, 208, "premises: the green subgraph", { "font-size": 11, fill: C.ink, "text-anchor": "middle" }));
      cardEls.push(TX(g, 810, 232, "proof: its deduction steps", { "font-size": 11, fill: C.ink, "text-anchor": "middle" }));
      cardEls.push(TX(g, 810, 262, "unused nodes = where", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      cardEls.push(TX(g, 810, 280, "aux constructions live", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      cardEls.push(S("line", { x1: 676, y1: 246, x2: 694, y2: 246, stroke: C.teal, "stroke-width": 1.6 }, g));
      TX(g, 480, 400, "≈1B premise sets × 100,000 CPU workers × 72 h → 100M unique pairs", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) {
        for (var n = 0; n < 4; n++) {
          var on = t > 0.8 + n * 0.5;
          var green = n === 3 && t > 2.6;
          nrs[n * 2].setAttribute("stroke", green ? C.teal : on ? C.blue : C.line);
          nrs[n * 2 + 1].setAttribute("opacity", on ? 1 : 0.2);
          nrs[n * 2].setAttribute("opacity", on ? 1 : 0.2);
        }
        var cp = ease(clamp((t - 2.6) * 1.5, 0, 1));
        cardEls[6].setAttribute("x2", 676 + 18 * cp);
      } };
    });

  /* ---------- scene 3: training from scratch ---------- */
  step("Training: pretrain on every synthetic proof, then focus on constructions",
    "91% of proofs are pure deduction; 9% (9M) contain auxiliary constructions",
    function (g) {
      var ease = function (x) { return x * x * (3 - 2 * x); };
      TX(g, 250, 122, "proof-length mix of the 100M", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 90, y: 150, width: 320, height: 46, rx: 6, fill: C.blue, opacity: 0.85 }, g);
      S("rect", { x: 90 + 320 * 0.91, y: 150, width: 320 * 0.09, height: 46, rx: 6, fill: C.orange }, g);
      TX(g, 240, 178, "pure deduction 91%", { "font-size": 13, fill: "#0b1016", "text-anchor": "middle", "font-weight": 700 });
      TX(g, 440, 178, "9%", { "font-size": 12, fill: C.orange, "font-weight": 700 });
      TX(g, 250, 230, "pretrain: all 100M, 10M steps", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      var b1 = S("rect", { x: 90, y: 250, width: 0, height: 34, rx: 6, fill: C.blue }, g);
      TX(g, 250, 320, "fine-tune: 9M with constructions, 1M steps", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      var b2 = S("rect", { x: 90, y: 340, width: 0, height: 34, rx: 6, fill: C.orange }, g);
      TX(g, 700, 122, "the model", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var specs = ["12 layers · emb 1,024 · 8 heads", "dense 4,096 · 151M params", "vocab 757 · context 1,024", "T5 relative pos · 5% dropout"];
      for (var s = 0; s < 4; s++) TX(g, 540, 160 + s * 30, specs[s], { "font-size": 13, fill: C.ink });
      TX(g, 540, 300, "trained on TPUv3 4×4 slice", { "font-size": 12, fill: C.dim });
      TX(g, 540, 330, "no hyperparameter tuning", { "font-size": 12, fill: C.dim });
      var ct = makeCounters(g, [
        { x: 250, c: C.blue, label: "proofs for pretraining" },
        { x: 640, c: C.orange, label: "proofs for fine-tuning" }
      ]);
      ct.set(["100M", "9M"]);
      return { update: function (t) {
        b1.setAttribute("width", 320 * ease(clamp(t * 0.7, 0, 1)));
        b2.setAttribute("width", 320 * 0.09 * ease(clamp((t - 0.8) * 0.9, 0, 1)) + 3);
      } };
    });

  /* ---------- scene 4: test-time loop on IMO 2015 P3 ---------- */
  step("Test time: alternate propose-and-deduce until the conclusion enters the closure",
    "IMO 2015 P3 is solved by three auxiliary constructions in three iterations",
    function (g) {
      var ease = function (x) { return x * x * (3 - 2 * x); };
      TX(g, 150, 120, "problem", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 40, y: 136, width: 220, height: 120, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 150, 166, "IMO 2015 P3", { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 150, 192, "acute triangle, circumcenter O,", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
      TX(g, 150, 208, "feet of altitudes... prove", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
      TX(g, 150, 224, "circles ω₁, ω₂ tangent", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
      var rows = [
        ["iter 1", "LM: D = midpoint of BH", "engine: closure grows"],
        ["iter 2", "LM: G = midpoint of HC", "engine: closure grows"],
        ["iter 3", "LM: E = midpoint of MK", "engine: conclusion found"]
      ];
      var rts = [], bars = [];
      for (var i = 0; i < 3; i++) {
        var y = 140 + i * 74;
        rts.push(TX(g, 300, y + 16, rows[i][0], { "font-size": 12, fill: C.dim, "font-weight": 700 }));
        rts.push(TX(g, 360, y + 16, rows[i][1], { "font-size": 13, fill: C.teal }));
        rts.push(TX(g, 360, y + 38, rows[i][2], { "font-size": 11, fill: C.sub }));
        bars.push(S("rect", { x: 300, y: y + 48, width: 0, height: 8, rx: 4, fill: i === 2 ? C.teal : C.blue }, g));
      }
      var box = S("rect", { x: 700, y: 150, width: 220, height: 110, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.8 }, g);
      var btx = TX(g, 810, 195, "proof extracted", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      var btx2 = TX(g, 810, 225, "by traceback", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var ct = makeCounters(g, [
        { x: 300, c: C.teal, label: "iterations used (max 16)" }
      ]);
      ct.set(["3 / 16"]);
      return { update: function (t) {
        for (var i = 0; i < 3; i++) {
          var on = t > 0.7 + i * 1.1;
          rts[i * 3].setAttribute("opacity", on ? 1 : 0.15);
          rts[i * 3 + 1].setAttribute("opacity", on ? 1 : 0.15);
          rts[i * 3 + 2].setAttribute("opacity", on ? 1 : 0.15);
          bars[i].setAttribute("width", on ? ease(clamp((t - 0.7 - i * 1.1) * 1.4, 0, 1)) * (i === 2 ? 560 : 300) : 0);
        }
        var done = t > 4.2;
        box.setAttribute("opacity", done ? 1 : 0.12);
        btx.setAttribute("opacity", done ? 1 : 0.12);
        btx2.setAttribute("opacity", done ? 1 : 0.12);
      } };
    });

  /* ---------- scene 5: beam search over constructions ---------- */
  step("Beam search: keep the 512 best construction candidates per turn",
    "branching factor 32 per node; the beam score acts as the value function",
    function (g) {
      var ease = function (x) { return x * x * (3 - 2 * x); };
      S("rect", { x: 60, y: 230, width: 120, height: 56, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 120, 250, "problem +", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, 120, 270, "proof state", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      var top = [0, 1, 2], keep = 8;
      var fades = [];
      for (var b = 0; b < keep; b++) {
        var y = 120 + b * 36;
        var isTop = top.indexOf(b) >= 0;
        var ln = S("line", { x1: 184, y1: 258, x2: 320, y2: y + 12, stroke: isTop ? C.teal : C.line, "stroke-width": isTop ? 1.8 : 1 }, g);
        var rc = S("rect", { x: 324, y: y, width: 250, height: 26, rx: 5, fill: "#141b23", stroke: isTop ? C.teal : C.line, "stroke-width": 1.2 }, g);
        var tx = TX(g, 336, y + 18, "construct " + String.fromCharCode(65 + b) + ":  " + ["midpoint BH", "midpoint HC", "midpoint MK", "circle (O₁)", "perp from F", "parallel line", "centroid of △", "excentre"][b], { "font-size": 11, fill: isTop ? C.teal : C.sub });
        fades.push([ln, rc, tx]);
        if (b < 3) fades[b].push(TX(g, 600, y + 18, "score " + (0.9 - b * 0.1).toFixed(2), { "font-size": 11, fill: C.teal }));
      }
      TX(g, 450, 420, "k = 512 beams kept per turn · branching 32 · max 16 iterations", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 450, 444, "4 GPU workers split the beams; 10,000 CPU workers host the engine", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        for (var b = 0; b < keep; b++) {
          var op = ease(clamp((t - 0.3 - b * 0.22) * 1.6, 0, 1));
          for (var k = 0; k < fades[b].length; k++) fades[b][k].setAttribute("opacity", op);
        }
      } };
    });

  /* ---------- scene 6: headline result on IMO-AG-30 ---------- */
  step("Headline: 25 of 30 IMO-AG-30 problems solved, near gold-medallist level",
    "human scores rescaled 0–7 to problems solved; machines score 0 or 1 per problem",
    function (g) {
      var ease = function (x) { return x * x * (3 - 2 * x); };
      var base = 380, sc = 9.5;
      var bars = [
        { x: 90, lab: "Wu's method", v: 10, c: C.dim },
        { x: 230, lab: "DD+AR+heur.", v: 18, c: C.sub },
        { x: 370, lab: "AlphaGeometry", v: 25, c: C.blue },
        { x: 510, lab: "gold medallist", v: 25.9, c: C.teal }
      ];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: bars[i].x, y: base - bars[i].v * sc, width: 90, height: bars[i].v * sc, rx: 4, fill: bars[i].c, opacity: 0.9 }, g);
        TX(g, bars[i].x + 45, base - bars[i].v * sc - 10, String(bars[i].v), { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, bars[i].x + 45, base + 24, bars[i].lab, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: base - 15.2 * sc, x2: 640, y2: base - 15.2 * sc, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "6 4" }, g);
      TX(g, 648, base - 15.2 * sc + 4, "avg contestant 15.2", { "font-size": 12, fill: C.orange });
      S("rect", { x: 690, y: 300, width: 230, height: 130, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 805, 330, "also true", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 805, 358, "all IMO 2000 + 2015", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(g, 805, 378, "geometry solved", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(g, 805, 406, "2004 theorem generalized", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      var ct = makeCounters(g, [
        { x: 250, c: C.blue, label: "solved on IMO-AG-30" },
        { x: 600, c: C.teal, label: "GPT-4 solved" }
      ]);
      ct.set(["25 / 30", "0 / 30"]);
      return { update: function (t) {
        var e = ease(clamp(t * 0.8, 0, 1));
        for (var i = 0; i < 4; i++) {
          var h = bars[i].v * sc * e;
          var r = g.querySelectorAll("rect")[i];
          r.setAttribute("height", h);
          r.setAttribute("y", base - h);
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
TX(svg, 40, 54, "AlphaGeometry: Olympiad Geometry without Human Demonstrations", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Trinh, Wu, Le, He, Luong - Nature 2024 - neural auxiliary constructions guide a symbolic deduction engine", { "font-size": 15, fill: C.sub });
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
