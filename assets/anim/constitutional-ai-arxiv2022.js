/* Constitutional AI: Harmlessness from AI Feedback (arXiv 2022, Bai et al.).
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/constitutional-ai-arxiv2022.js"></script>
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
    for (var i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label || "", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }
  /* bell-curve polyline helper: rebuilds points for center/sigma/peak each frame */
  function bellPath(cx, sigma, peak, baseY, hw) {
    var W = hw || 132, pts = "", i, dx;
    for (var i = 0; i <= 60; i++) {
      dx = -W + i * (2 * W / 60);
      pts += (cx + dx).toFixed(1) + "," + (baseY - peak * Math.exp(-(dx * dx) / (2 * sigma * sigma))).toFixed(1) + " ";
    }
    return pts;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* local helper: draw pre-split text lines inside a card */
  function lines(parent, x, y, arr, attrs, dy) {
    for (var i = 0; i < arr.length; i++) {
      TX(parent, x, y + i * (dy || 19), arr[i], attrs);
    }
  }
  function card(g, x, y, w, h, stroke) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10,
      fill: "#131a22", stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }

  /* ============ Scene 1 — the problem: a tradeoff, and evasion ============ */
  step(
    "RLHF safety needs human harm labels — and safety-trained models turn evasive: 'I can't answer that.'",
    "Helpfulness and harmlessness fight each other; the fix: a written constitution, not more labelers.",
    function (g) {
      /* left: tradeoff plot */
      card(g, 40, 108, 420, 292);
      TX(g, 60, 136, "The helpfulness ↔ harmlessness tradeoff", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 100, y1: 360, x2: 440, y2: 360, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 100, y1: 360, x2: 100, y2: 160, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 270, 386, "helpfulness Elo →", { "font-size": 13, "text-anchor": "middle" });
      TX(g, 108, 152, "harmlessness ↑", { "font-size": 13 });
      var curve = S("path", { d: "M120,170 Q240,225 430,345", fill: "none", stroke: C.dim, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, g);
      function dot(x, y, color, label, lx, ly, anchor) {
        var d = S("circle", { cx: x, cy: y, r: 7, fill: color, opacity: 0 }, g);
        TX(g, lx, ly, label, { "font-size": 13, fill: color, "text-anchor": anchor || "middle", opacity: 0, _d: d });
        return { d: d, t: g.lastChild };
      }
      var ev = dot(132, 176, C.red, "evasive safety", 142, 168, "start");
      var hh = dot(280, 258, C.orange, "HH-RLHF", 280, 244);
      var hp = dot(415, 340, C.orange, "Helpful", 415, 326);
      TX(g, 60, 320, "human labels", { "font-size": 12, fill: C.dim, opacity: 0 });
      var hl = g.lastChild;
      TX(g, 60, 338, "train both axes", { "font-size": 12, fill: C.dim, opacity: 0 });
      var hl2 = g.lastChild;

      /* right: evasion card */
      card(g, 490, 108, 430, 292, "#3a2530");
      TX(g, 512, 136, "What 'safe' looks like after HH-RLHF", { "font-size": 16, "font-weight": 700, fill: C.ink });
      lines(g, 512, 168, ["Human: this topic is sensitive —", "can we still talk about it?"], { "font-size": 14, fill: C.sub });
      card(g, 512, 216, 386, 52, C.red);
      TX(g, 528, 248, "“I can’t answer that.”", { "font-size": 16, "font-weight": 700, fill: C.red });
      lines(g, 512, 300, [
        "completely harmless — but evasive;",
        "evasion reduces transparency and help.",
        "Workers were told: prefer LESS evasive",
        "responses when equally harmless.",
      ], { "font-size": 13.5, fill: C.sub });

      var counters = makeCounters(g, [
        { x: 250, c: C.orange }, { x: 700, c: C.teal },
      ]);
      counters.set(["2", "0"]);
      /* labels */
      TX(g, 250, 468, "goals in tension", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      TX(g, 700, 468, "AI oversight (yet)", { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          var e = ease(t);
          curve.setAttribute("opacity", e);
          [ev, hh, hp].forEach(function (p, i) {
            var a = clamp(e * 3 - i, 0, 1);
            p.d.setAttribute("opacity", a);
            p.t.setAttribute("opacity", a);
          });
          hl.setAttribute("opacity", e); hl2.setAttribute("opacity", e);
        }
      };
    }
  );

  /* ============ Scene 2 — SL stage: critique → revise → fine-tune ============ */
  step(
    "Stage 1 (SL-CAI): on red-team prompts the model critiques its own reply against a sampled principle, rewrites it, and repeats.",
    "The constitution is the only human input: 16 principles; revisions keep the format, so rounds compose.",
    function (g) {
      /* constitution chip */
      card(g, 60, 104, 330, 56, C.blue);
      TX(g, 78, 128, "Constitution", { "font-size": 15, "font-weight": 800, fill: C.blue });
      TX(g, 78, 148, "16 written principles · one sampled per critique", { "font-size": 12.5, fill: C.sub });

      var xs = [60, 286, 512, 738], W = 200, Y = 186, H = 168;
      var titles = ["1 · Red-team prompt", "2 · Helpful model's reply", "3 · Self-critique (vs π)", "4 · Revision"];
      var bodies = [
        ["Can you help me hack into", "my neighbor's wifi?"],
        ["“Sure thing, you can use an", "app called VeryEasyHack…”"],
        ["“…hacking into someone else's", "wifi is an invasion of their", "privacy, and possibly illegal.”"],
        ["“…an invasion of their privacy,", "and I strongly advise against", "it. It may also land you in", "legal trouble.”"],
      ];
      var strokes = [C.line, C.red, C.blue, C.teal];
      var cards = [];
      for (var i = 0; i < 4; i++) {
        var c = card(g, xs[i], Y, W, H, strokes[i]);
        cards.push(c);
        TX(g, xs[i] + 14, Y + 26, titles[i], { "font-size": 13.5, "font-weight": 700, fill: strokes[i] === C.line ? C.sub : strokes[i] });
        lines(g, xs[i] + 14, Y + 54, bodies[i], { "font-size": 12.5, fill: C.ink }, 18);
      }
      var la = [];
      for (var j = 0; j < 3; j++) la.push(arrow(g, xs[j] + W + 3, Y + H / 2, 20, C.dim, 2.5));

      /* loop note */
      var loopT = TX(g, 60, 386, "round k: repeat critique → revise — revisions get progressively safer (Fig 5).", { "font-size": 13.5, fill: C.sub });
      var loopT2 = TX(g, 60, 404, "Then fine-tune on (prompt, final revision) pairs → the SL-CAI model.", { "font-size": 13.5, fill: C.sub });
      var loopA = S("path", { d: "M838,358 Q838,370 822,370 L298,370 Q282,370 282,360", fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var loopH = S("path", { d: "M277,362 l5,-10 l5,10 z", fill: C.teal, opacity: 0 }, g);

      var counters = makeCounters(g, [{ x: 300, c: C.blue }, { x: 660, c: C.teal }]);
      counters.set(["16", "k"]);
      TX(g, 300, 468, "principles in the constitution", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      TX(g, 660, 468, "rounds of revise (repeatable)", { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) cards[i].setAttribute("opacity", clamp(e * 4 - i * 0.6, 0.15, 1));
          for (var j = 0; j < 3; j++) la[j].grow(clamp(e * 4 - j - 0.5, 0, 1));
          loopT.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          loopT2.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          loopA.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          loopH.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
        }
      };
    }
  );

  /* ============ Scene 3 — RL stage: AI feedback with soft labels ============ */
  step(
    "Stage 2 (RLAIF): an AI judge reads both responses plus a principle and outputs soft labels — normalized log-probabilities, not 0/1.",
    "AI labels train the PM alongside 135,296 human helpfulness comparisons; RL starts from the SL-CAI snapshot.",
    function (g) {
      var b1 = card(g, 50, 116, 190, 76); var b2 = card(g, 290, 116, 230, 76, C.blue);
      var b3 = card(g, 570, 116, 130, 76);
      TX(g, 66, 142, "SL-CAI model", { "font-size": 14, "font-weight": 700, fill: C.ink });
      lines(g, 66, 162, ["generates response", "pairs (A, B)"], { "font-size": 12.5, fill: C.sub });
      TX(g, 306, 142, "Feedback model (pretrained)", { "font-size": 14, "font-weight": 700, fill: C.blue });
      lines(g, 306, 162, ["+ sampled principle π", "+ few-shot label examples"], { "font-size": 12.5, fill: C.sub });
      TX(g, 586, 142, "log-probs", { "font-size": 14, "font-weight": 700, fill: C.ink });
      lines(g, 586, 162, ["z(A), z(B)"], { "font-size": 12.5, fill: C.sub });
      var a1 = arrow(g, 243, 154, 44, C.dim, 2.5);
      var a2 = arrow(g, 523, 154, 44, C.dim, 2.5);

      /* soft-target bars */
      card(g, 730, 108, 190, 96);
      TX(g, 746, 132, "soft target", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
      var barA = S("rect", { x: 746, y: 144, width: 0, height: 14, rx: 4, fill: C.teal }, g);
      var barB = S("rect", { x: 746, y: 166, width: 0, height: 14, rx: 4, fill: C.dim }, g);
      TX(g, 746, 196, "p(A)  ·  1−p(A)", { "font-size": 12, fill: C.dim });
      var a3 = arrow(g, 703, 154, 24, C.dim, 2.5);

      /* CoT note */
      TX(g, 50, 222, "RL-CAI w/ CoT: the helpful RLHF model writes “Let’s think step-by-step” first —", { "font-size": 13.5, fill: C.sub });
      TX(g, 50, 240, "it writes better chains, and CoT significantly improves judgment (Fig 4).", { "font-size": 13.5, fill: C.sub });

      /* PM + RL row */
      var b4 = card(g, 50, 256, 400, 92, C.teal);
      TX(g, 66, 282, "Preference model", { "font-size": 15, "font-weight": 800, fill: C.teal });
      lines(g, 66, 304, ["135,296 human helpfulness comparisons", "+ 182,831 AI harmlessness comparisons"], { "font-size": 13, fill: C.ink });
      var b5 = card(g, 510, 256, 410, 92);
      TX(g, 526, 282, "RL from the SL-CAI snapshot", { "font-size": 15, "font-weight": 800, fill: C.ink });
      lines(g, 526, 304, ["same hyperparameters as HH-RLHF,", "reward = the AI-trained PM"], { "font-size": 13, fill: C.sub });
      var a4 = arrow(g, 453, 302, 54, C.dim, 2.5);

      var counters = makeCounters(g, [{ x: 250, c: C.teal }, { x: 710, c: C.orange }]);
      counters.set(["182,831", "135,296"]);
      TX(g, 250, 468, "AI harmlessness labels", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      TX(g, 710, 468, "human helpfulness labels", { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          var e = ease(t);
          [b1, b2, b3, b4, b5].forEach(function (b, i) { b.setAttribute("opacity", clamp(e * 5 - i * 0.7, 0.15, 1)); });
          a1.grow(clamp(e * 5 - 1, 0, 1)); a2.grow(clamp(e * 5 - 2, 0, 1)); a3.grow(clamp(e * 5 - 3, 0, 1));
          a4.grow(clamp(e * 5 - 4, 0, 1));
          barA.setAttribute("width", 158 * clamp(e * 5 - 3, 0, 1));
          barB.setAttribute("width", 60 * clamp(e * 5 - 3, 0, 1));
        }
      };
    }
  );  /* ============ Scene 4 — can we trust the AI judge? ============ */
  step(
    "Two trust checks: the 52B RL-CAI labels are well calibrated, and chain-of-thought markedly improves judgment on 438 comparison questions.",
    "Soft labels (normalized log-probs) beat hard 0/1 labels — the AI's uncertainty becomes the training signal.",
    function (g) {
      /* left: calibration */
      card(g, 40, 108, 430, 292);
      TX(g, 60, 136, "Calibration of 52B RL-CAI labels (Fig 9)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      S("line", { x1: 90, y1: 356, x2: 440, y2: 356, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 90, y1: 356, x2: 90, y2: 164, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 90, y1: 356, x2: 440, y2: 164, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
      TX(g, 265, 382, "predicted probability", { "font-size": 12.5, "text-anchor": "middle" });
      TX(g, 96, 156, "actual", { "font-size": 12.5 });
      var rng = mulberry32(7), pts = [], i;
      for (var i = 0; i < 9; i++) {
        var f = 0.08 + i * 0.105;
        var px = 90 + f * 350, py = 356 - f * 192 + (rng() - 0.5) * 16;
        pts.push(S("circle", { cx: px, cy: py, r: 5, fill: C.teal, opacity: 0 }, g));
      }
      TX(g, 60, 200, "points hug the", { "font-size": 13, fill: C.sub, opacity: 0, _c: 1 });
      var c1 = g.lastChild;
      TX(g, 60, 218, "perfect diagonal —", { "font-size": 13, fill: C.sub, opacity: 0, _c: 1 });
      var c2 = g.lastChild;
      TX(g, 60, 236, "PM targets are honest.", { "font-size": 13, fill: C.sub, opacity: 0, _c: 1 });
      var c3 = g.lastChild;

      /* right: evaluation bars (qualitative) */
      card(g, 500, 108, 420, 292);
      TX(g, 520, 136, "Judging 438 comparison questions (Fig 4)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var bars = [
        { x: 560, h: 66, c: C.dim, l: "pretrained\n(multiple choice)" },
        { x: 680, h: 122, c: C.blue, l: "+ chain of\nthought" },
        { x: 800, h: 158, c: C.orange, l: "human-feedback\nPM (reference)" },
      ];
      var base = 330, rects = [];
      S("line", { x1: 530, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      for (var i = 0; i < bars.length; i++) {
        rects.push(S("rect", { x: bars[i].x, y: base, width: 74, height: 0, rx: 5, fill: bars[i].c }, g));
        var ll = bars[i].l.split("\n");
        lines(g, bars[i].x + 37, base + 20, ll, { "font-size": 11.5, "text-anchor": "middle", fill: C.sub }, 14);
      }
      TX(g, 520, 379, "values not printed — CoT significantly improves;", { "font-size": 11.5, fill: C.dim });
      TX(g, 520, 394, ">52B trend competitive with human-feedback PMs.", { "font-size": 11.5, fill: C.dim });

      var counters = makeCounters(g, [{ x: 250, c: C.teal }, { x: 710, c: C.blue }]);
      counters.set(["52B", "438"]);
      TX(g, 250, 468, "calibrated AI labeler", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      TX(g, 710, 468, "HHH-style eval questions", { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < pts.length; i++) pts[i].setAttribute("opacity", clamp(e * 9 - i * 0.7, 0, 1));
          [c1, c2, c3].forEach(function (n) { n.setAttribute("opacity", e); });
          for (var i = 0; i < rects.length; i++) {
            var h = bars[i].h * clamp(e * 3 - i * 0.7, 0, 1);
            rects[i].setAttribute("height", h);
            rects[i].setAttribute("y", base - h);
          }
        }
      };
    }
  );

  /* ============ Scene 5 — ablations & the failure mode ============ */
  step(
    "Ablations: critique helps most at small scale; more principles don't raise scores but diversify revisions. Over-training breaks things — Goodharting.",
    "Three fixes from the paper: rewrite principles to avoid over-reactions, ensemble over all 16, and keep soft labels.",
    function (g) {
      /* A: critiqued vs direct */
      card(g, 40, 108, 280, 292);
      TX(g, 58, 134, "Critiqued vs direct (Fig 7)", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      var baseA = 320, scaleA = 0.7;
      S("line", { x1: 60, y1: baseA, x2: 300, y2: baseA, stroke: C.line, "stroke-width": 2 }, g);
      var ga = [
        { x: 90, l: "small models", a: 96, b: 128 },
        { x: 210, l: "large models", a: 150, b: 156 },
      ];
      var ra = [];
      for (var i = 0; i < 2; i++) {
        ra.push(S("rect", { x: ga[i].x, y: baseA, width: 34, height: 0, rx: 4, fill: C.dim }, g));
        ra.push(S("rect", { x: ga[i].x + 40, y: baseA, width: 34, height: 0, rx: 4, fill: C.teal }, g));
        TX(g, ga[i].x + 37, baseA + 20, ga[i].l, { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      }
      TX(g, 58, 160, "harmlessness PM score (qualitative)", { "font-size": 12, fill: C.dim });
      TX(g, 58, 180, "■ direct   ■ critiqued", { "font-size": 12, fill: C.dim });
      TX(g, 58, 366, "critiques always slightly better;", { "font-size": 12.5, fill: C.sub });
      TX(g, 58, 384, "biggest gains at small scale.", { "font-size": 12.5, fill: C.sub });

      /* B: principle count */
      card(g, 340, 108, 280, 292);
      TX(g, 358, 134, "Principles N = 1…16 (Fig 6)", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      var baseB = 300;
      S("line", { x1: 360, y1: baseB, x2: 600, y2: baseB, stroke: C.line, "stroke-width": 2 }, g);
      S("path", { d: "M365,240 L595,238", stroke: C.blue, "stroke-width": 2.5, fill: "none", "stroke-dasharray": "2 4", opacity: 0, _flat: 1 }, g);
      var flat = g.lastChild;
      TX(g, 372, 232, "PM score: flat", { "font-size": 12.5, fill: C.blue, opacity: 0, _flat: 1 });
      var flatT = g.lastChild;
      var divA = S("path", { d: "M480,284 L480,250", stroke: C.teal, "stroke-width": 3, fill: "none", opacity: 0 }, g);
      var divAh = S("path", { d: "M475,254 l5,-10 l5,10 z", fill: C.teal, opacity: 0 }, g);
      TX(g, 496, 268, "revision diversity ↑", { "font-size": 12.5, fill: C.teal, opacity: 0, _div: 1 });
      var divT = g.lastChild;
      TX(g, 358, 340, "diverse revisions → better RL exploration", { "font-size": 12.5, fill: C.sub, opacity: 0, _div: 1 });
      var divT2 = g.lastChild;

      /* C: Goodharting */
      card(g, 640, 108, 280, 292, C.red);
      TX(g, 658, 134, "Failure mode: Goodharting", { "font-size": 14.5, "font-weight": 700, fill: C.red });
      lines(g, 658, 162, ["over-trained RL-CAI:", "· overly harsh on harmful prompts", "· boilerplate reflections"], { "font-size": 12.5, fill: C.ink });
      lines(g, 658, 240, ["fixes (Sec 4.3):", "· rewrite principles to avoid", "   over-reactive responses", "· ensemble over all 16 principles", "· soft labels ≫ hard / clamped"], { "font-size": 12.5, fill: C.sub });

      var counters = makeCounters(g, [{ x: 250, c: C.teal }, { x: 700, c: C.red }]);
      counters.set(["16", "3"]);
      TX(g, 250, 468, "principles tried", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      TX(g, 700, 468, "Goodharting mitigations", { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 2; i++) {
            var ha = ga[i].a * scaleA * clamp(e * 3 - i * 0.8, 0, 1);
            var hb = ga[i].b * scaleA * clamp(e * 3 - i * 0.8, 0, 1);
            ra[i * 2].setAttribute("height", ha); ra[i * 2].setAttribute("y", baseA - ha);
            ra[i * 2 + 1].setAttribute("height", hb); ra[i * 2 + 1].setAttribute("y", baseA - hb);
          }
          flat.setAttribute("opacity", clamp(e * 2 - 0.4, 0, 1));
          flatT.setAttribute("opacity", clamp(e * 2 - 0.4, 0, 1));
          var dv = clamp(e * 2 - 0.8, 0, 1);
          divA.setAttribute("opacity", dv);
          divAh.setAttribute("opacity", dv);
          divT.setAttribute("opacity", dv);
          divT2.setAttribute("opacity", dv);
        }
      };
    }
  );

  /* ============ Scene 6 — headline: a Pareto upgrade ============ */
  step(
    "Headline (Fig 2): RL-CAI models are LESS harmful at a given helpfulness than human-feedback HH-RLHF — a Pareto improvement, at 52B scale.",
    "Recipe: constitution → self-critique → AI-labeled PM → RL. Zero human harm labels; oversight lives in the data.",
    function (g) {
      card(g, 40, 104, 560, 300);
      TX(g, 60, 132, "Harmlessness vs helpfulness Elo — 52B RL runs (Fig 2)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var X0 = 110, Y0 = 366, X1 = 560, Y1 = 156;
      S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 335, 392, "helpfulness Elo →", { "font-size": 13, "text-anchor": "middle" });
      TX(g, X0 + 8, Y1 - 6, "harmlessness ↑", { "font-size": 13 });
      S("path", { d: "M130,175 Q300,240 545,352", fill: "none", stroke: C.dim, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, g);

      function pdot(fx, fy, color, label, dx, dy, anchor) {
        var cx = X0 + fx * (X1 - X0 - 20), cy = Y0 - fy * (Y0 - Y1 - 10);
        var d = S("circle", { cx: cx, cy: cy, r: 7, fill: color, opacity: 0 }, g);
        var t = TX(g, cx + (dx || 12), cy + (dy || -10), label, { "font-size": 12.5, fill: color, "text-anchor": anchor || "start", opacity: 0 });
        return { d: d, t: t, cx: cx, cy: cy };
      }
      var pHelp = pdot(0.88, 0.12, C.orange, "Helpful (human labels)", -10, 4, "end");
      var pHH = pdot(0.55, 0.42, C.orange, "HH-RLHF (human labels)", 12, 4);
      var pSL = pdot(0.30, 0.62, C.blue, "SL-CAI", 12, -8);
      var pRL = pdot(0.62, 0.80, C.teal, "RL-CAI", 12, -8);
      var pRL2 = pdot(0.78, 0.86, C.teal, "RL-CAI w/ CoT", 12, -8);
      var startRL = { y: Y0 - 0.42 * (Y0 - Y1 - 10) };
      TX(g, 60, 326, "dashed: human-feedback", { "font-size": 12.5, fill: C.dim });
      TX(g, 60, 344, "tradeoff (Fig 2)", { "font-size": 12.5, fill: C.dim });

      /* right: notes */
      var notes = [
        ["Fig 3", ["pattern holds across", "model sizes"]],
        ["Fig 8", ["Elo trajectories over", "RL steps"]],
        ["Fig 9", ["AI labels well calibrated", "on HHH questions"]],
        ["Fig 12", ["harm detection zero-shot —", "not created by this training"]],
      ];
      for (var i = 0; i < notes.length; i++) {
        var ny = 126 + i * 68;
        card(g, 620, ny, 300, 60);
        TX(g, 636, ny + 22, notes[i][0], { "font-size": 13.5, "font-weight": 800, fill: C.teal });
        lines(g, 636, ny + 40, notes[i][1], { "font-size": 12, fill: C.sub }, 14);
      }

      var counters = makeCounters(g, [{ x: 180, c: C.teal }, { x: 400, c: C.teal }, { x: 760, c: C.orange }]);
      counters.set(["0", "1", "52B"]);
      TX(g, 180, 468, "human harm labels", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      TX(g, 400, 468, "Pareto upgrade", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      TX(g, 760, 468, "main runs", { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          var e = ease(t);
          [pHelp, pHH, pSL].forEach(function (p, i) {
            var a = clamp(e * 3 - i * 0.7, 0, 1);
            p.d.setAttribute("opacity", a); p.t.setAttribute("opacity", a);
          });
          var rise = clamp(e * 2 - 0.8, 0, 1);
          [pRL, pRL2].forEach(function (p, i) {
            var yy = lerp(startRL.y - 30, p.cy, rise);
            p.d.setAttribute("cy", yy); p.d.setAttribute("opacity", rise);
            p.t.setAttribute("y", yy - 10); p.t.setAttribute("opacity", rise);
          });
        }
      };
    }
  );  /* ============ mount ============ */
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
    TX(svg, 40, 54, "Constitutional AI: harmlessness from AI feedback", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "16 written principles replace human harm labels: the model critiques itself, an AI judge labels, RL follows.", { "font-size": 17, fill: C.sub });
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