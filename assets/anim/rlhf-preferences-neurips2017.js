/* rlhf-preferences-neurips2017 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/hifigan-neurips2020.js.
 * Usage: <script src="assets/anim/rlhf-preferences-neurips2017.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14) >>> 0) / 4294967296) >>> 0 ? ((t ^ (t >>> 14 >>> 0)) >>> 0) / 4294967296 : 0;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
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
  /* line + manual arrowhead (no marker defs) */
  function arrow(g, x1, y1, x2, y2, col, w) {
    col = col || C.sub;
    var gp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w || 2 }, gp);
    var a = Math.atan2(y2 - y1, x2 - x1), L = 9, W2 = 4.5;
    var bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
    var p1x = bx - W2 * Math.sin(a), p1y = by + W2 * Math.cos(a);
    var p2x = bx + W2 * Math.sin(a), p2y = by - W2 * Math.cos(a);
    S("polygon", { points: x2 + "," + y2 + " " + p1x + "," + p1y + " " + p2x + "," + p2y, fill: col }, gp);
    return gp;
  }
  function box(g, x, y, w, h, title, sub, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: col || C.line, "stroke-width": 1.5 }, g);
    TX(g, x + w / 2, y + (sub ? 27 : 38), title, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    if (sub) TX(g, x + w / 2, y + 48, sub, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — three asynchronous loops ============ */
  step("Three processes run asynchronously: the policy acts, candidate clip pairs go to a human, and an ensemble of reward predictors is refit on every new comparison.",
    "act \u2192 buffer clips \u2192 human labels the uncertain pair \u2192 ensemble refits the reward \u2014 all async",
    function (g) {
      TX(g, 40, 126, "The whole method: three loops, none waiting", { "font-size": 22, "font-weight": 800, fill: C.ink });
      box(g, 70, 170, 210, 64, "Agent", "TRPO (MuJoCo) \u00b7 A2C (Atari)");
      box(g, 385, 170, 190, 64, "Clip buffer", "1\u20132 s segments of (o, a)");
      box(g, 680, 170, 210, 64, "Human labeler", "picks the better clip");
      box(g, 385, 330, 190, 64, "Reward ensemble", "fit by cross-entropy", C.teal);
      arrow(g, 280, 195, 383, 195, C.sub, 2);
      TX(g, 300, 184, "segments", { "font-size": 13, fill: C.dim });
      arrow(g, 575, 195, 678, 195, C.sub, 2);
      TX(g, 578, 158, "most-disagreement pair", { "font-size": 13, fill: C.dim });
      arrow(g, 785, 236, 580, 348, C.purple, 2);
      TX(g, 700, 296, "triple (\u03c3\u00b9, \u03c3\u00b2, \u03bc)", { "font-size": 14, fill: C.purple });
      arrow(g, 383, 362, 178, 236, C.teal, 2);
      TX(g, 200, 300, "reward r\u0302", { "font-size": 14, fill: C.teal });
      TX(g, 40, 434, "The policy keeps acting while labels trickle in \u2014 the reward model chases a moving policy,", { "font-size": 15 });
      TX(g, 40, 456, "so the paper uses policy gradients and refreshes the ensemble continuously.", { "font-size": 15 });
      var d1 = S("circle", { r: 4, fill: C.sub }, g);
      var d2 = S("circle", { r: 4, fill: C.sub }, g);
      var d3 = S("circle", { r: 4, fill: C.purple }, g);
      var d4 = S("circle", { r: 4, fill: C.teal }, g);
      return {
        update: function (t) {
          var u = t % 1;
          d1.setAttribute("cx", lerp(285, 378, u)); d1.setAttribute("cy", 195);
          d2.setAttribute("cx", lerp(580, 673, u)); d2.setAttribute("cy", 195);
          d3.setAttribute("cx", lerp(782, 584, u)); d3.setAttribute("cy", lerp(240, 345, u));
          d4.setAttribute("cx", lerp(380, 182, u)); d4.setAttribute("cy", lerp(360, 240, u));
        }
      };
    });

  /* ============ scene 2 — one comparison ============ */
  step("One query: show two 1\u20132 s clips, the human picks the better one, and the dataset gains a triple (\u03c3\u00b9, \u03c3\u00b2, \u03bc).",
    "clips are 1\u20132 s; ties are allowed (\u03bc uniform); 10% of labelers respond at random (quality control)",
    function (g) {
      TX(g, 40, 126, "One comparison, one triple", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var j;
      /* clip sigma-1: steady hop */
      S("rect", { x: 110, y: 170, width: 380, height: 46, rx: 8, fill: "#10261f", stroke: C.teal, "stroke-width": 1.5 }, g);
      for (j = 0; j < 9; j++) S("line", { x1: 128 + j * 42, y1: 182, x2: 128 + j * 42, y2: 204, stroke: C.teal, "stroke-width": 2, opacity: 0.7 }, g);
      TX(g, 110, 240, "\u03c3\u00b9 \u2014 hops forward steadily", { "font-size": 15, fill: C.teal });
      /* clip sigma-2: collapses */
      S("rect", { x: 110, y: 262, width: 380, height: 46, rx: 8, fill: "#2a1520", stroke: C.red, "stroke-width": 1.5 }, g);
      for (j = 0; j < 5; j++) S("line", { x1: 128 + j * 26, y1: 274, x2: 128 + j * 26, y2: 296, stroke: C.red, "stroke-width": 2, opacity: 0.7 }, g);
      for (j = 0; j < 3; j++) S("line", { x1: 320 + j * 60, y1: 274, x2: 320 + j * 60, y2: 296, stroke: C.red, "stroke-width": 2, opacity: 0.25 }, g);
      TX(g, 110, 332, "\u03c3\u00b2 \u2014 collapses after 1 s", { "font-size": 15, fill: C.red });
      /* human */
      S("circle", { cx: 720, cy: 200, r: 20, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
      S("path", { d: "M 690 262 Q 720 226 750 262", fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
      TX(g, 720, 292, "human", { "font-size": 15, "text-anchor": "middle" });
      /* selection: from human to sigma-1 */
      var sel = arrow(g, 694, 208, 500, 196, C.teal, 2.5);
      var glow = S("rect", { x: 106, y: 166, width: 388, height: 54, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      var trip = TX(g, 110, 388, "dataset += (\u03c3\u00b9, \u03c3\u00b2, \u03bc = 1)", { "font-size": 18, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 110, 416, "\u03bc: point mass = strict pick \u00b7 uniform = tie \u00b7 incomparable = dropped", { "font-size": 14, fill: C.dim });
      var rows = TX(g, 110, 456, "MuJoCo runs end with ~700 such rows; Atari runs with 5,500.", { "font-size": 15, fill: C.sub, opacity: 0 });
      sel.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var a1 = clamp((t - 0.30) / 0.15, 0, 1);
          var a2 = clamp((t - 0.55) / 0.20, 0, 1);
          sel.setAttribute("opacity", a1);
          glow.setAttribute("opacity", a1 * (0.55 + 0.45 * Math.sin(t * 12)));
          trip.setAttribute("opacity", a2);
          rows.setAttribute("opacity", clamp((t - 0.75) / 0.2, 0, 1));
        }
      };
    });
  /* ============ scene 3 — fitting the ensemble ============ */
  step("Bradley-Terry turns comparisons into probabilities: each member predicts P[\u03c3\u00b9 \u227b \u03c3\u00b2], members are normalized and averaged into the reward r\u0302 the agent maximizes.",
    "cross-entropy loss on \u03bc; each member normalized before averaging; 1/e of labels held out for validation",
    function (g) {
      TX(g, 40, 126, "Fit r\u0302: Bradley-Terry on comparisons", { "font-size": 22, "font-weight": 800, fill: C.ink });
      /* formula */
      TX(g, 60, 172, "P[\u03c3\u00b9 \u227b \u03c3\u00b2]  =  exp(\u03a3 r\u0302(\u03c3\u00b9)) / [ exp(\u03a3 r\u0302(\u03c3\u00b9)) + exp(\u03a3 r\u0302(\u03c3\u00b2)) ]",
        { "font-size": 16, fill: C.ink });
      /* probability gauge */
      TX(g, 60, 212, "probability that \u03c3\u00b9 is better", { "font-size": 14, fill: C.dim });
      S("rect", { x: 60, y: 224, width: 300, height: 14, rx: 7, fill: "#131a22", stroke: C.line }, g);
      var gauge = S("rect", { x: 60, y: 224, width: 150, height: 14, rx: 7, fill: C.teal }, g);
      var pTx = TX(g, 372, 238, "0.50", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 58, 258, "0", { "font-size": 12, fill: C.dim });
      TX(g, 352, 258, "1", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      /* ensemble of 5 members */
      var i, mx = 620, my = 168;
      TX(g, 600, 146, "ensemble of predictors", { "font-size": 14, fill: C.dim });
      for (i = 0; i < 5; i++) {
        S("rect", { x: mx + (i % 3) * 62, y: my + Math.floor(i / 3) * 46, width: 54, height: 38, rx: 7, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, g);
        TX(g, mx + (i % 3) * 62 + 27, my + Math.floor(i / 3) * 46 + 24, "net " + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      arrow(g, 700, 258, 700, 292, C.blue, 2);
      box(g, 600, 294, 200, 52, "normalize \u2192 average", "one reward r\u0302 per timestep", C.blue);
      /* loss curve vs labels */
      S("line", { x1: 60, y1: 414, x2: 500, y2: 414, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 60, y1: 284, x2: 60, y2: 414, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 500, 432, "labels seen", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var loss = S("polyline", { fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      TX(g, 74, 320, "cross-entropy on \u03bc", { "font-size": 13, fill: C.red });
      /* counters */
      var ctr = makeCounters(g, [
        { x: 680, c: C.purple, label: "human labels (MuJoCo)" },
        { x: 850, c: C.teal, label: "labels (Atari)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var p = lerp(0.5, 0.94, e);
          gauge.setAttribute("width", 300 * p);
          pTx.textContent = p.toFixed(2);
          ctr.set([fmt(lerp(0, 700, e)), fmt(lerp(0, 5500, e))]);
          var pts = [], N = 40, k, x, y;
          for (k = 0; k <= Math.max(1, Math.round(N * e)); k++) {
            x = k / N;
            pts.push((62 + x * 436) + "," + (408 - (0.30 + 0.75 * Math.exp(-4.2 * x)) * 118));
          }
          loss.setAttribute("points", pts.join(" "));
        }
      };
    });

  /* ============ scene 4 — which pair to ask about ============ */
  step("Not all pairs are equal: the human is shown the pair whose ensemble members disagree the most (variance selection), so every label teaches the most.",
    "pick the pair members disagree on most \u2014 a crude stand-in for value of information; random also works",
    function (g) {
      TX(g, 40, 126, "Ask about the pair the ensemble can\u2019t decide", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var i, cx, spread, k;
      var cands = [
        { x: 130, label: "pair 1", sp: 10 },
        { x: 450, label: "pair 2", sp: 52 },
        { x: 770, label: "pair 3", sp: 24 }
      ];
      for (k = 0; k < cands.length; k++) {
        cx = cands[k].x; spread = cands[k].sp;
        S("rect", { x: cx - 110, y: 160, width: 220, height: 170, rx: 10, fill: "#10161d", stroke: k === 1 ? C.teal : C.line, "stroke-width": k === 1 ? 2 : 1.5 }, g);
        TX(g, cx, 190, cands[k].label, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        for (i = 0; i < 5; i++) {
          S("circle", {
            cx: cx - 70 + i * 35, cy: 260 + (i - 2) * spread * 0.35,
            r: 6, fill: k === 1 ? C.teal : C.blue, opacity: k === 1 ? 0.95 : 0.55
          }, g);
        }
        S("line", { x1: cx - 88, y1: 260, x2: cx + 88, y2: 260, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
        TX(g, cx, 352, "members\u2019 predictions", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      /* variance bars */
      TX(g, 130, 402, "variance", { "font-size": 14, fill: C.dim });
      var bars = [];
      for (k = 0; k < 3; k++) {
        bars.push(S("rect", { x: cands[k].x - 34, y: 470, width: 68, height: 2, rx: 3, fill: k === 1 ? C.teal : C.grey }, g));
      }
      var ring = S("circle", { cx: 450, cy: 260, r: 96, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var askTx = TX(g, 450, 146, "\u2192 show this pair to the human", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var hs = [10, 52, 24];
          for (var i = 0; i < 3; i++) {
            bars[i].setAttribute("height", Math.max(2, hs[i] * 1.6 * e));
            bars[i].setAttribute("y", 470 - Math.max(2, hs[i] * 1.6 * e));
          }
          ring.setAttribute("opacity", e * (0.5 + 0.5 * Math.sin(t * 10)) * 0.8);
          askTx.setAttribute("opacity", e);
        }
      };
    });

  /* ============ scene 5 — results ============ */
  step("Results: with 700 human labels the agent nearly matches RL given the true reward on all 8 MuJoCo tasks; 1,400 labels slightly beat it.",
    "5-run average; each point = mean over five batches; the human curve is a single run (Figure 2)",
    function (g) {
      TX(g, 40, 126, "700 labels nearly match the true reward", { "font-size": 22, "font-weight": 800, fill: C.ink });
      /* axes */
      S("line", { x1: 90, y1: 160, x2: 90, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 90, y1: 400, x2: 560, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, 176, "score", { "font-size": 13, fill: C.dim });
      TX(g, 560, 424, "training \u2192", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, 96, 424, "sketch \u2014 exact curves: Figure 2", { "font-size": 12, fill: C.dim });
      /* qualitative curves */
      function curvePts(f) {
        var pts = [], k, x;
        for (k = 0; k <= 40; k++) { x = k / 40; pts.push([90 + x * 470, 400 - f(x) * 220]); }
        return pts;
      }
      var cTrue = curvePts(function (x) { return 1 - Math.exp(-3.4 * x); });
      var cOrac = curvePts(function (x) { return 0.93 * (1 - Math.exp(-3.0 * x)); });
      var cHum = curvePts(function (x) { return 0.96 * (1 - Math.exp(-2.9 * x)) + 0.03 * x; });
      var pT = S("polyline", { fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      var pO = S("polyline", { fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      var pH = S("polyline", { fill: "none", stroke: C.purple, "stroke-width": 2.5 }, g);
      function draw(pl, all, e) {
        var n = Math.max(2, Math.round(all.length * e)), s = [];
        for (var i = 0; i < n; i++) s.push(all[i][0].toFixed(1) + "," + all[i][1].toFixed(1));
        pl.setAttribute("points", s.join(" "));
      }
      legend(g, [
        { c: C.orange, label: "RL on true reward" },
        { c: C.blue, label: "oracle, 700 labels" },
        { c: C.purple, label: "human, 700 labels" }
      ], 462);
      /* right stats */
      var facts = [
        "8 MuJoCo tasks \u00b7 7 Atari games",
        "700 labels \u2192 nearly matches true reward",
        "1,400 labels \u2192 slightly beats it",
        "Atari: 5,500 human \u2248 5,500 oracle",
        "Ant: humans beat the oracle (upright)"
      ];
      var fTx = [];
      for (var i = 0; i < facts.length; i++) {
        fTx.push(TX(g, 610, 184 + i * 34, facts[i], { "font-size": 15, fill: C.sub, opacity: 0 }));
      }
      return {
        update: function (t) {
          var e = ease(t);
          draw(pT, cTrue, e); draw(pO, cOrac, e); draw(pH, cHum, e);
          for (var i = 0; i < fTx.length; i++) {
            fTx[i].setAttribute("opacity", clamp((t - 0.12 - i * 0.14) / 0.12, 0, 1));
          }
        }
      };
    });

  /* ============ scene 6 — headline: backflip ============ */
  step("Headline: behaviors no reward function wrote \u2014 a backflip sequence learned from 900 queries in under an hour of human time.",
    "backflip: 900 queries < 1 h \u00b7 one-leg hop: 800 \u00b7 Enduro pace: \u22481,300 + 4M frames",
    function (g) {
      TX(g, 40, 126, "Headline: backflips from 900 queries", { "font-size": 22, "font-weight": 800, fill: C.ink });
      S("line", { x1: 80, y1: 340, x2: 880, y2: 340, stroke: C.line, "stroke-width": 2 }, g);
      function robot(parent, x, y, a, col, op) {
        var rp = S("g", { transform: "translate(" + x + "," + y + ") rotate(" + a + ")", opacity: op }, parent);
        S("rect", { x: -13, y: -15, width: 26, height: 30, rx: 6, fill: "#131a22", stroke: col, "stroke-width": 2 }, rp);
        S("circle", { cx: 0, cy: -27, r: 9, fill: "none", stroke: col, "stroke-width": 2 }, rp);
        S("line", { x1: -8, y1: 15, x2: -12, y2: 28, stroke: col, "stroke-width": 2 }, rp);
        S("line", { x1: 8, y1: 15, x2: 12, y2: 28, stroke: col, "stroke-width": 2 }, rp);
        return rp;
      }
      function posAt(u) { return [lerp(160, 800, u), 300 - 95 * Math.sin(Math.PI * u)]; }
      var shadow = S("ellipse", { cx: 160, cy: 344, rx: 26, ry: 5, fill: "#000000", opacity: 0.35 }, g);
      var ghosts = [];
      [0.25, 0.5, 0.75].forEach(function (u) {
        var p = posAt(u);
        ghosts.push(robot(g, p[0], p[1], 360 * u, C.dim, 0));
      });
      var main = robot(g, 160, 300, 0, C.orange, 1);
      TX(g, 480, 372, "one arc, one full 360\u00b0 flip \u2014 lands upright each time", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var big = TX(g, 480, 428, "900 queries \u00b7 under one hour", { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var sub1 = TX(g, 480, 456, "Half-Cheetah one-leg hop: 800 queries \u00b7 Enduro pace-keeping: \u22481,300 + 4M frames", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var sub2 = TX(g, 480, 480, "5,000 Atari labels \u2248 $36 at US minimum wage \u00b7 one run \u2248 $25 compute", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var p = posAt(t);
          main.setAttribute("transform", "translate(" + p[0].toFixed(1) + "," + p[1].toFixed(1) + ") rotate(" + (360 * t).toFixed(1) + ")");
          shadow.setAttribute("cx", p[0].toFixed(1));
          shadow.setAttribute("rx", (26 - 12 * Math.sin(Math.PI * t)).toFixed(1));
          for (var i = 0; i < ghosts.length; i++) {
            ghosts[i].setAttribute("opacity", t > (i + 1) * 0.25 ? 0.3 : 0);
          }
          big.setAttribute("opacity", clamp((t - 0.75) / 0.1, 0, 1));
          sub1.setAttribute("opacity", clamp((t - 0.85) / 0.1, 0, 1));
          sub2.setAttribute("opacity", clamp((t - 0.92) / 0.08, 0, 1));
        }
      };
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
    TX(svg, 40, 54, "Learning rewards from \u201cwhich clip is better?\u201d", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Humans compare 1\u20132 s clips; an ensemble learns a reward; the agent maximizes it with TRPO or A2C.", { "font-size": 17, fill: C.sub });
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
    var bPrev = btn("\u25c0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25b6", "pwa-nav", "Next step");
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
