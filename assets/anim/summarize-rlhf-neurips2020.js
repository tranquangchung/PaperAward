/* Learning to summarize from human feedback (NeurIPS 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/summarize-rlhf-neurips2020.js"></script>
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

  /* ============ scene 1 — imitation has a ceiling ============ */
  step("Copycat summarization has a ceiling: bigger imitation is not better summaries.",
    "13B supervised still loses to human references; ROUGE tracks humans only 57%→50%",
    function (g) {
      var X0 = 300, W100 = 560; /* 0% at x=300, 100% at x=860 */
      function bar(y, color) {
        return S("rect", { x: X0, y: y, width: 0, height: 34, rx: 5, fill: color }, g);
      }
      TX(g, 40, 150, "How often humans prefer the model's summary over the human reference:",
        { "font-size": 17, fill: C.ink });
      TX(g, 40, 200, "13B supervised", { "font-size": 16 });
      var b1 = bar(216, C.red);
      var v1 = TX(g, X0 + 8, 240, "", { "font-size": 16, "font-weight": 700, fill: C.red, opacity: 0 });
      S("line", { x1: X0 + 0.5 * W100, y1: 178, x2: X0 + 0.5 * W100, y2: 262, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
      TX(g, X0 + 0.5 * W100, 170, "50% = tie with references", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 40, 300, "Grading summaries with ROUGE instead of asking humans:", { "font-size": 16 });
      TX(g, 40, 336, "on supervised samples", { "font-size": 15, fill: C.sub });
      var b2 = S("rect", { x: 250, y: 324, width: 0, height: 16, rx: 4, fill: C.blue }, g);
      var v2 = TX(g, 258, 337, "", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(g, 40, 372, "on RL-trained samples", { "font-size": 15, fill: C.sub });
      var b3 = S("rect", { x: 250, y: 360, width: 0, height: 16, rx: 4, fill: C.dim }, g);
      var v3 = TX(g, 258, 373, "", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(g, 520, 348, "agreement with human judgment —", { "font-size": 15, fill: C.dim });
      TX(g, 520, 372, "a coin flip on RL samples.", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "13B imitation model preferred" },
        { x: 480, c: C.blue, label: "ROUGE↔humans, supervised" },
        { x: 780, c: C.orange, label: "ROUGE↔humans, RL" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.4, 0, 1));
          b1.setAttribute("width", 0.43 * W100 * e);
          v1.setAttribute("opacity", e);
          v1.textContent = Math.round(43 * e) + "%";
          v1.setAttribute("x", X0 + 0.43 * W100 * e + 8);
          var e2 = ease(clamp(t * 1.8 - 0.35, 0, 1));
          b2.setAttribute("width", 2.6 * e2 * 57 / 2);
          v2.setAttribute("opacity", e2); v2.textContent = Math.round(57 * e2) + "%";
          v2.setAttribute("x", 250 + 2.6 * e2 * 57 / 2 + 8);
          var e3 = ease(clamp(t * 1.8 - 0.6, 0, 1));
          b3.setAttribute("width", 2.6 * e3 * 50 / 2);
          v3.setAttribute("opacity", e3); v3.textContent = Math.round(50 * e3) + "%";
          v3.setAttribute("x", 250 + 2.6 * e3 * 50 / 2 + 8);
          ctr.set([Math.round(43 * e) + "%", Math.round(57 * e2) + "%", Math.round(50 * e3) + "%"]);
        }
      };
    });

  /* ============ scene 2 — pairwise comparisons ============ */
  step("Labelers see a post and two summaries, and pick the better one.",
    "64,832 comparisons · 3-labeler majority · 77% ± 2% inter-labeler agreement",
    function (g) {
      /* left: three labelers */
      var L = [], i;
      for (i = 0; i < 3; i++) {
        var ly = 190 + i * 74;
        S("circle", { cx: 84, cy: ly, r: 22, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
        L.push(TX(g, 84, ly + 6, "L" + (i + 1), { "font-size": 16, "text-anchor": "middle", fill: C.sub }));
      }
      TX(g, 84, 150, "3 labelers per pair", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      /* middle: two summary cards */
      function card(y, title, sub) {
        var c = S("g", { opacity: 0 }, g);
        S("rect", { x: 250, y: y, width: 210, height: 88, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, c);
        TX(c, 266, y + 26, title, { "font-size": 16, "font-weight": 700, fill: C.ink });
        TX(c, 266, y + 48, sub, { "font-size": 13, fill: C.dim });
        S("rect", { x: 266, y: y + 58, width: 170, height: 7, rx: 3, fill: C.line }, c);
        S("rect", { x: 266, y: y + 70, width: 120, height: 7, rx: 3, fill: C.line }, c);
        return c;
      }
      var cA = card(160, "Summary A", "concise, slightly vague");
      var cB = card(300, "Summary B", "complete, slightly wordy");
      /* vote arrows */
      function arrow(y1, y2, color) {
        return S("path", {
          d: "M110 " + y1 + " C 170 " + y1 + " 190 " + y2 + " 244 " + y2,
          fill: "none", stroke: color, "stroke-width": 2.5, opacity: 0
        }, g);
      }
      var aB1 = arrow(190, 330, C.teal), aB2 = arrow(264, 344, C.teal), aA = arrow(338, 210, C.red);
      var chk = TX(g, 540, 350, "✓ winner (2 of 3)", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 520, 168, "From ~3M Reddit posts:", { "font-size": 15, fill: C.dim });
      TX(g, 520, 192, "123,169 kept after filtering", { "font-size": 16, fill: C.ink });
      TX(g, 520, 216, "(24–48 token summaries only)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "filtered posts (of ~3M)" },
        { x: 480, c: C.teal, label: "comparisons collected" },
        { x: 780, c: C.blue, label: "labeler agreement" }
      ]);
      return {
        update: function (t) {
          var e1 = ease(clamp(t * 2.2, 0, 1));
          cA.setAttribute("opacity", e1); cB.setAttribute("opacity", e1);
          var e2 = ease(clamp(t * 2.2 - 0.5, 0, 1));
          aB1.setAttribute("opacity", clamp(e2 * 3, 0, 1));
          aB2.setAttribute("opacity", clamp(e2 * 3 - 1, 0, 1));
          aA.setAttribute("opacity", clamp(e2 * 3 - 2, 0, 1) * 0.8);
          var e3 = ease(clamp(t * 2.2 - 1.2, 0, 1));
          chk.setAttribute("opacity", e3);
          cB.querySelector("rect").setAttribute("stroke", e3 > 0.5 ? C.teal : C.line);
          ctr.set([fmt(123169 * e1), fmt(64832 * e3), (e3 > 0 ? "77% ± 2" : "—")]);
        }
      };
    });

  /* ============ scene 3 — Bradley–Terry reward model ============ */
  step("The reward model turns comparisons into one number per summary.",
    "loss = −log σ(rθ(y_i) − rθ(y_j)) · 6.7B RM ≈ single-human accuracy (66.5%)",
    function (g) {
      TX(g, 480, 140, "loss = −log σ( rθ(x, y_i) − rθ(x, y_j) )", {
        "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle"
      });
      TX(g, 480, 166, "push the winner's score above the loser's — every comparison, every time",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* two score bars */
      TX(g, 80, 216, "Summary B (winner)", { "font-size": 15 });
      var bB = S("rect", { x: 250, y: 200, width: 0, height: 24, rx: 5, fill: C.teal }, g);
      TX(g, 80, 272, "Summary A (loser)", { "font-size": 15 });
      var bA = S("rect", { x: 250, y: 256, width: 0, height: 24, rx: 5, fill: C.red }, g);
      var gapTx = TX(g, 250, 310, "", { "font-size": 15, "font-weight": 700, fill: C.orange });
      /* right panel: facts */
      TX(g, 640, 208, "σ(+1) ≈ 0.73: a one-point gap already", { "font-size": 14, fill: C.sub });
      TX(g, 640, 230, "means 73% confidence the winner is better.", { "font-size": 14, fill: C.sub });
      TX(g, 640, 262, "Scores are rescaled so human references", { "font-size": 14, fill: C.sub });
      TX(g, 640, 284, "average 0 — a summary above 0 is “better", { "font-size": 14, fill: C.sub });
      TX(g, 640, 306, "than average”, below 0 is worse.", { "font-size": 14, fill: C.sub });
      TX(g, 640, 338, "6.7B RM: 66.5% agreement with held-out", { "font-size": 14, fill: C.sub });
      TX(g, 640, 360, "humans — vs 66.9% between two humans.", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "comparisons trained on" },
        { x: 480, c: C.orange, label: "accuracy gain per 2× params" },
        { x: 780, c: C.blue, label: "6.7B RM accuracy" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.5, 0, 1));
          var wB = 330 * e, wA = 110 * e;
          bB.setAttribute("width", wB); bA.setAttribute("width", wA);
          gapTx.setAttribute("opacity", e);
          gapTx.textContent = "gap = rθ(y_i) − rθ(y_j) → loss → 0";
          ctr.set([fmt(64832 * e), "+" + (1.8 * e).toFixed(1) + "%", (66.5 * e).toFixed(1) + "%"]);
        }
      };
    });

  /* ============ scene 4 — the KL leash ============ */
  step("But the reward model only trusts summaries like the ones it trained on.",
    "R = rθ − β·log[πRL/πSFT]; β = 0.05 makes the policy pay for every step of drift",
    function (g) {
      /* plot frame: x 90..560 (KL), y 170..390 */
      S("line", { x1: 90, y1: 390, x2: 560, y2: 390, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 90, y1: 170, x2: 90, y2: 390, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 90, 408, "policy drift  KL(πRL ‖ πSFT) →", { "font-size": 14, fill: C.dim });
      TX(g, 96, 162, "score", { "font-size": 14, fill: C.dim });
      /* curves: r (teal, concave up), penalty (red, convex), R (orange, r − penalty) */
      function curve(color, f, w) {
        var d = "", i, u;
        for (i = 0; i <= 100; i++) {
          u = i / 100;
          d += (i ? "L" : "M") + (90 + u * 470).toFixed(1) + " " + (390 - f(u) * 200).toFixed(1);
        }
        return S("path", { d: d, fill: "none", stroke: color, "stroke-width": w || 2.5, "stroke-linejoin": "round" }, g);
      }
      var fr = function (u) { return 0.85 * Math.sqrt(u) * (1 - 0.18 * u); };
      var fp = function (u) { return 0.18 + 1.05 * u * u; };
      var cR = curve(C.teal, fr), cP = curve(C.red, fp), cNet = curve(C.orange, function (u) { return fr(u) - fp(u) + 0.55; }, 3);
      var lenR = cR.getTotalLength(), lenP = cP.getTotalLength(), lenN = cNet.getTotalLength();
      [cR, cP, cNet].forEach(function (p) { p.setAttribute("stroke-dasharray", p.getTotalLength()); p.setAttribute("stroke-dashoffset", p.getTotalLength()); });
      /* trust-zone marker */
      var trustX = 90 + 0.22 * 470;
      S("line", { x1: trustX, y1: 178, x2: trustX, y2: 390, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 5" }, g);
      TX(g, trustX + 8, 194, "where the RM was trained:", { "font-size": 13, fill: C.dim });
      TX(g, trustX + 8, 212, "its scores are trustworthy here", { "font-size": 13, fill: C.dim });
      /* legend */
      TX(g, 640, 200, "teal: reward-model score rθ", { "font-size": 14, fill: C.teal });
      TX(g, 640, 224, "red: leash penalty β·log[πRL/πSFT]", { "font-size": 14, fill: C.red });
      TX(g, 640, 248, "orange: net reward R = rθ − penalty", { "font-size": 14, fill: C.orange });
      TX(g, 640, 288, "With a small β the leash is weak:", { "font-size": 14, fill: C.sub });
      TX(g, 640, 310, "the policy drifts far from the data", { "font-size": 14, fill: C.sub });
      TX(g, 640, 332, "the RM ever saw — and its verdict", { "font-size": 14, fill: C.sub });
      TX(g, 640, 354, "stops meaning anything.", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "KL coefficient β" },
        { x: 480, c: C.teal, label: "rθ keeps rising" },
        { x: 780, c: C.red, label: "penalty grows as u²" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          cR.setAttribute("stroke-dashoffset", lenR * (1 - e));
          cP.setAttribute("stroke-dashoffset", lenP * (1 - e));
          cNet.setAttribute("stroke-dashoffset", lenN * (1 - clamp(e * 1.25 - 0.1, 0, 1)));
          ctr.set([(0.05).toFixed(2), "+" + Math.round(60 * e) + "%", "+" + Math.round(80 * e) + "%"]);
        }
      };
    });

  /* ============ scene 5 — the PPO loop ============ */
  step("PPO closes the loop: the policy chases the reward it was judged by.",
    "1M episodes · γ = 1 · λ = 0.95 · 4 epochs per batch — but over-pushing collapses quality",
    function (g) {
      /* four nodes on a loop */
      function node(cx, cy, w, lines, color) {
        S("rect", { x: cx - w / 2, y: cy - 26, width: w, height: 52, rx: 10, fill: "#131a22", stroke: color, "stroke-width": 2 }, g);
        TX(g, cx, cy - 4, lines[0], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, cx, cy + 16, lines[1], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      node(300, 160, 190, ["Policy π RL", "the summarizer"], C.blue);
      node(560, 265, 190, ["Sample summaries", "on the RL dataset"], C.teal);
      node(300, 370, 190, ["Reward R", "rθ − β·log-ratio"], C.orange);
      /* left node */
      S("rect", { x: 45, y: 239, width: 170, height: 52, rx: 10, fill: "#131a22", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 130, 261, "PPO update", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 130, 281, "policy gradient step", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* arrows around the loop */
      function arr(d) { return S("path", { d: d, fill: "none", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#rlhfArrow)" }, g); }
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "rlhfArrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
      arr("M395 168 C 470 180 500 210 520 240");
      arr("M520 292 C 480 330 440 355 397 366");
      arr("M205 362 C 160 350 140 330 132 296");
      arr("M140 236 C 160 200 200 175 203 168");
      /* travelling dot */
      var dot = S("circle", { cx: 300, cy: 134, r: 6, fill: C.teal }, g);
      /* right: over-optimization inset */
      TX(g, 700, 150, "Push too hard and quality flips:", { "font-size": 15, fill: C.ink });
      var IX = 710, IY = 330, IW = 200, IH = 120;
      S("line", { x1: IX, y1: IY, x2: IX + IW, y2: IY, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: IX, y1: IY, x2: IX, y2: IY - IH, stroke: C.line, "stroke-width": 1.5 }, g);
      function insetCurve(color, f) {
        var d = "", i, u;
        for (i = 0; i <= 60; i++) {
          u = i / 60;
          d += (i ? "L" : "M") + (IX + u * IW).toFixed(1) + " " + (IY - f(u) * IH).toFixed(1);
        }
        return S("path", { d: d, fill: "none", stroke: color, "stroke-width": 2.5 }, g);
      }
      var iRM = insetCurve(C.teal, function (u) { return 0.12 + 0.8 * Math.sqrt(u); });
      var iTrue = insetCurve(C.red, function (u) { return 0.12 + 1.05 * u - 1.35 * u * u; });
      var pkX = IX + 0.39 * IW;
      S("line", { x1: pkX, y1: IY - 0.33 * IH, x2: pkX, y2: IY, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "3 4" }, g);
      TX(g, pkX + 5, IY - 0.30 * IH, "true preference peaks,", { "font-size": 12, fill: C.dim });
      TX(g, pkX + 5, IY - 0.30 * IH + 16, "then collapses", { "font-size": 12, fill: C.dim });
      TX(g, IX, IY + 22, "KL pressure →", { "font-size": 13, fill: C.dim });
      TX(g, 640, 384, "teal: RM score keeps rising", { "font-size": 12.5, fill: C.dim });
      TX(g, 640, 402, "red: what humans actually prefer", { "font-size": 12.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "RL episodes" },
        { x: 480, c: C.orange, label: "KL leash β" },
        { x: 780, c: C.red, label: "collapse seen near KL" }
      ]);
      return {
        update: function (t) {
          /* dot travels the loop: rough waypoints */
          var wp = [[300, 160], [560, 265], [300, 370], [130, 265], [300, 160]];
          var seg = clamp(t * 1.2, 0, 0.9999) * 4, si = Math.floor(seg), u = seg - si;
          var a = wp[si], b = wp[si + 1];
          dot.setAttribute("cx", lerp(a[0], b[0], ease(u)));
          dot.setAttribute("cy", lerp(a[1], b[1], ease(u)));
          var e = ease(clamp(t * 1.3 - 0.2, 0, 1));
          iRM.setAttribute("stroke-dasharray", 400); iRM.setAttribute("stroke-dashoffset", 400 * (1 - e));
          iTrue.setAttribute("stroke-dasharray", 400); iTrue.setAttribute("stroke-dashoffset", 400 * (1 - e));
          ctr.set([fmt(1000000 * ease(t)), "0.05", String(Math.round(250 * e))]);
        }
      };
    });

  /* ============ scene 6 — headline bars ============ */
  step("The payoff: a 1.3B RLHF model beats a 13B imitation model.",
    "1.3B RLHF: 61% · 13B supervised: 43% · length-controlled ~65% · Likert 7/7: 45%",
    function (g) {
      var X0 = 300, W100 = 560;
      TX(g, 40, 140, "Share of comparisons where humans preferred the model's summary", { "font-size": 16, fill: C.ink });
      TX(g, 40, 162, "over the human-written reference (TL;DR validation):", { "font-size": 14, fill: C.dim });
      S("line", { x1: X0 + 0.5 * W100, y1: 176, x2: X0 + 0.5 * W100, y2: 316, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
      TX(g, X0 + 0.5 * W100, 170, "50% tie", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      function row(y, label, color) {
        TX(g, 40, y + 22, label, { "font-size": 15 });
        var r = S("rect", { x: X0, y: y, width: 0, height: 30, rx: 5, fill: color }, g);
        var v = TX(g, X0 + 8, y + 21, "", { "font-size": 16, "font-weight": 800, fill: color, opacity: 0 });
        return { r: r, v: v };
      }
      var r1 = row(186, "13B supervised (imitation)", C.red);
      var r2 = row(232, "1.3B RLHF (PPO)", C.teal);
      var r3 = row(278, "6.7B RLHF, length-controlled", C.blue);
      /* Likert strip */
      TX(g, 40, 340, "Perfect 7/7 overall-quality rate:", { "font-size": 14, fill: C.dim });
      function mini(x, label, val, color) {
        TX(g, x, 362, label, { "font-size": 13, fill: C.sub });
        S("rect", { x: x, y: 370, width: 3.2 * val, height: 12, rx: 3, fill: color }, g);
        TX(g, x + 3.2 * val + 8, 381, val + "%", { "font-size": 13, "font-weight": 700, fill: color });
      }
      mini(40, "", 23, C.dim);
      mini(150, "", 20, C.blue);
      mini(300, "", 45, C.teal);
      TX(g, 40, 402, "refs", { "font-size": 12, fill: C.dim });
      TX(g, 150, 402, "supervised", { "font-size": 12, fill: C.dim });
      TX(g, 300, 402, "RLHF", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "1.3B RLHF preferred" },
        { x: 480, c: C.red, label: "13B supervised preferred" },
        { x: 780, c: C.blue, label: "RLHF perfect 7/7 rate" }
      ]);
      return {
        update: function (t) {
          function grow(row, frac, delay, target, tilde) {
            var e = ease(clamp(t * 1.5 - delay, 0, 1));
            row.r.setAttribute("width", frac * W100 * e);
            row.v.setAttribute("opacity", e);
            row.v.textContent = (tilde ? "~" : "") + Math.round(target * e) + "%";
            row.v.setAttribute("x", X0 + frac * W100 * e + 8);
            return e;
          }
          var e1 = grow(r1, 0.43, 0, 43, false), e2 = grow(r2, 0.61, 0.15, 61, false), e3 = grow(r3, 0.65, 0.3, 65, true);
          ctr.set([Math.round(61 * e2) + "%", Math.round(43 * e1) + "%", Math.round(45 * e3) + "%"]);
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
    TX(svg, 40, 54, "How RLHF learned to summarize", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Compare → reward model → KL leash → PPO: 64,832 comparisons turn imitation into preference learning.",
      { "font-size": 17, fill: C.sub });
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