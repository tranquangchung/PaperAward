/* Veto: Stable On-Policy Distillation — animated explainer.
 * Ijun Jang, Jewon Yeom, Juan Yeo, Hyunggyu Lim, Taesup Kim — Findings of ACL 2026.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/distilling-step-by-step-acl2023.js.
 * Usage: <script src="assets/anim/veto-acl2026.js"></script>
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---- Scene 1: forward KL explodes when the student is ignorant ---- */
  step(
    "Step 1: on-policy training samples the student's own responses. Early on, the student gives near-zero probability to teacher-liked tokens - and the forward-KL gradient term P_T / P_S explodes on exactly those tokens.",
    "Step 1 of 6 — the forward-KL gradient cliff",
    function (g) {
      var card = S("g", { opacity: 0 }, g);
      CARD(card, 50, 120, 400, 260, C.line);
      TX(card, 70, 152, "Forward-KL gradient term", { "font-size": 18, "font-weight": 800, fill: C.ink });
      TX(card, 70, 186, "-(P_T / P_S) * grad P_S", { "font-size": 17, fill: C.red, "font-weight": 700 });
      TX(card, 70, 222, "token      P_T      P_S      ratio", { "font-size": 14, fill: C.dim });
      TX(card, 70, 252, "\"8\"        0.35     0.020    18x", { "font-size": 15, fill: C.ink });
      TX(card, 70, 282, "\"x\"        0.40     0.001    400x", { "font-size": 15, fill: C.ink });
      TX(card, 70, 312, "\"= 2\"      0.10     0.0002   500x", { "font-size": 15, fill: C.orange });
      TX(card, 70, 352, "P_S -> 0  =>  ratio -> infinity", { "font-size": 15, fill: C.red, "font-weight": 700 });

      var plot = S("g", { opacity: 0 }, g);
      CARD(plot, 490, 120, 420, 260, C.line);
      TX(plot, 510, 152, "gradient magnitude vs P_S", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var ax = S("g", {}, plot);
      S("line", { x1: 530, y1: 340, x2: 880, y2: 340, stroke: C.dim, "stroke-width": 1.5 }, ax);
      S("line", { x1: 530, y1: 340, x2: 530, y2: 175, stroke: C.dim, "stroke-width": 1.5 }, ax);
      TX(plot, 880, 362, "P_S", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      TX(plot, 540, 190, "loss", { "font-size": 14, fill: C.dim });
      var pts = [];
      for (var i = 0; i <= 60; i++) {
        var x = 530 + 350 * (i / 60);
        var ps = i / 60 + 0.045;
        var y = 340 - 150 * Math.min(1.05, 0.14 / ps);
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
      }
      var curve = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.red, "stroke-width": 3 }, plot);
      TX(plot, 615, 245, "explodes as P_S -> 0", { "font-size": 15, fill: C.red, "font-weight": 700 });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 404, 860, 52, C.line);
      TX(note, 480, 436, "Training wobbles: the biggest pushes land on tokens the student cannot yet imagine.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          card.setAttribute("opacity", ph(t, 0, 0.3));
          plot.setAttribute("opacity", ph(t, 0.35, 0.65));
          note.setAttribute("opacity", ph(t, 0.72, 0.94));
        }
      };
    }
  );

  /* ---- Scene 2: reverse KL is stable but collapses ---- */
  step(
    "Step 2: reverse KL never explodes - but it is mode-seeking. The student hedges by dropping every mode but the single teacher favorite, losing exactly the diversity sampling needs.",
    "Step 2 of 6 — reverse KL: stable, but it collapses",
    function (g) {
      var mk = function (x, title, color, fracs, note) {
        var card = S("g", { opacity: 0 }, g);
        CARD(card, x, 120, 410, 260, C.line);
        TX(card, x + 20, 152, title, { "font-size": 17, "font-weight": 800, fill: color });
        var bars = [];
        for (var i = 0; i < fracs.length; i++) {
          TX(card, x + 34 + i * 92, 348, "mode " + (i + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
          var b = BAR(card, x + 18 + i * 92, 320, 32, 1, color);
          b.el.setAttribute("width", "32");
          bars.push({ el: b.el, fr: fracs[i] });
        }
        TX(card, x + 20, 368, note, { "font-size": 14, fill: C.sub });
        return { el: card, bars: bars };
      };
      var grow = function (side, t0, t) {
        for (var i = 0; i < side.bars.length; i++) {
          var f = side.bars[i].fr * ph(t, t0 + 0.06 * i, t0 + 0.3 + 0.06 * i);
          side.bars[i].el.setAttribute("height", (f * 140).toFixed(1));
          side.bars[i].el.setAttribute("y", (320 - f * 140).toFixed(1));
        }
      };
      var teach = mk(50, "Teacher (3 good modes)", C.purple, [0.62, 0.78, 0.55], "hedges across all valid answers");
      var stud = mk(500, "Student after reverse KL", C.red, [0.04, 0.95, 0.03], "one mode only - diversity gone");
      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 404, 860, 52, C.line);
      TX(note, 480, 436, "Both KL directions fail in opposite ways: explode or collapse. One knob should fix both.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          teach.el.setAttribute("opacity", ph(t, 0, 0.28));
          grow(teach, 0.02, t);
          stud.el.setAttribute("opacity", ph(t, 0.34, 0.55));
          grow(stud, 0.38, t);
          note.setAttribute("opacity", ph(t, 0.8, 0.96));
        }
      };
    }
  );

  /* ---- Scene 3: build the Veto target Q ---- */
  step(
    "Step 3: the fix is a new target. Mix the logits: Q = softmax(z_T + beta * z_S). A token earns target mass only when teacher and student agree - the student's confidence vetoes what it cannot yet imagine.",
    "Step 3 of 6 — Q = softmax(z_T + beta z_S)",
    function (g) {
      var toks = ["\"7\"", "\"x\"", "\"= 4\"", "\"= 9\""];
      var pT = [0.42, 0.30, 0.18, 0.10];
      var pS = [0.35, 0.02, 0.30, 0.33];
      var beta = 0.8;
      var lgT = pT.map(function (p) { return Math.log(p); });
      var lgS = pS.map(function (p) { return Math.log(p); });
      var q = lgT.map(function (v, i) { return v + beta * lgS[i]; });
      var mx = Math.max.apply(null, q);
      var ex = q.map(function (v) { return Math.exp(v - mx); });
      var Z = ex.reduce(function (a, b) { return a + b; }, 0);
      var qn = ex.map(function (v) { return v / Z; });

      var head = S("g", { opacity: 0 }, g);
      CARD(head, 50, 112, 860, 46, C.line);
      TX(head, 330, 142, "Q(y|x)  =  (1 / Z) * P_T(y|x) * P_S(y|x)^beta", { "font-size": 17, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
      TX(head, 745, 142, "a Product-of-Experts consensus", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });

      var rows = S("g", { opacity: 0 }, g);
      CARD(rows, 50, 172, 400, 210, C.line);
      TX(rows, 70, 202, "token      P_T     P_S     -> Q", { "font-size": 14, fill: C.dim });
      for (var i = 0; i < toks.length; i++) {
        var y = 232 + i * 34;
        TX(rows, 70, y, toks[i], { "font-size": 15, fill: C.ink });
        TX(rows, 150, y, pT[i].toFixed(2), { "font-size": 15, fill: C.purple });
        TX(rows, 226, y, pS[i].toFixed(2), { "font-size": 15, fill: C.orange });
        TX(rows, 306, y, qn[i].toFixed(2), { "font-size": 15, fill: qn[i] < 0.08 ? C.red : C.teal, "font-weight": 700 });
      }
      TX(rows, 70, 366, "\"x\": teacher loves it, student cannot -> vetoed", { "font-size": 13, fill: C.dim });

      var barsG = S("g", { opacity: 0 }, g);
      CARD(barsG, 490, 172, 420, 210, C.line);
      TX(barsG, 510, 202, "target mass per token (beta = 0.8)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var bars = [];
      for (var j = 0; j < 4; j++) {
        bars.push({ bar: BAR(barsG, 520 + j * 96, 0, 40, 1, C.teal), top: 330, h: qn[j] });
      }
      bars.forEach(function (b, j) {
        b.bar.el.setAttribute("width", "40");
        TX(barsG, 540 + j * 96, 356, toks[j], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      });
      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 404, 860, 52, C.line);
      TX(note, 480, 436, "beta = 0 targets the teacher alone; beta -> 1 leans on the student. One scalar moves the target.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          head.setAttribute("opacity", ph(t, 0, 0.22));
          rows.setAttribute("opacity", ph(t, 0.26, 0.5));
          barsG.setAttribute("opacity", ph(t, 0.5, 0.72));
          for (var k = 0; k < bars.length; k++) {
            var b = bars[k];
            var f = ph(t, 0.55 + 0.05 * k, 0.85 + 0.04 * k);
            b.bar.el.setAttribute("height", (b.h * 90 * f).toFixed(1));
            b.bar.el.setAttribute("y", (330 - b.h * 90 * f).toFixed(1));
          }
          note.setAttribute("opacity", ph(t, 0.85, 0.97));
        }
      };
    }
  );

  /* ---- Scene 4: Theorem 1 - the veto kills divergence ---- */
  step(
    "Step 4: Theorem 1. With beta > 0 the exploding term is replaced by P_S^beta * log P_S, which vanishes as P_S -> 0: the polynomial beats the logarithm, so the gradient cliff is gone by construction.",
    "Step 4 of 6 — Theorem 1: P_S^beta log P_S -> 0",
    function (g) {
      var card = S("g", { opacity: 0 }, g);
      CARD(card, 50, 120, 560, 280, C.line);
      TX(card, 70, 152, "per-token loss near P_S = 0", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 100, y1: 360, x2: 580, y2: 360, stroke: C.dim, "stroke-width": 1.5 }, card);
      S("line", { x1: 100, y1: 360, x2: 100, y2: 180, stroke: C.dim, "stroke-width": 1.5 }, card);
      TX(card, 580, 382, "P_S", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      TX(card, 110, 196, "loss", { "font-size": 14, fill: C.dim });
      var redPts = [], tealPts = [];
      for (var i = 1; i <= 70; i++) {
        var ps = i / 70;
        var x = 100 + 470 * ps;
        var lr = Math.log(ps);
        var lv = Math.pow(ps, 0.8) * lr;
        redPts.push(x.toFixed(1) + "," + (360 + 36 * lr).toFixed(1));
        tealPts.push(x.toFixed(1) + "," + (360 + 60 * lv / 2.4).toFixed(1));
      }
      S("polyline", { points: redPts.join(" "), fill: "none", stroke: C.red, "stroke-width": 3 }, card);
      var tealC = S("polyline", { points: tealPts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3 }, card);
      TX(card, 160, 250, "-log P_S diverges", { "font-size": 14, fill: C.red, "font-weight": 700 });
      TX(card, 400, 330, "P_S^0.8 * log P_S -> 0", { "font-size": 14, fill: C.teal, "font-weight": 700 });

      var side = S("g", { opacity: 0 }, g);
      CARD(side, 640, 120, 270, 280, C.line);
      TX(side, 660, 156, "why it works", { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(side, 660, 192, "L'Hopital:", { "font-size": 15, fill: C.sub });
      TX(side, 660, 220, "P_S^b log P_S", { "font-size": 16, fill: C.teal });
      TX(side, 660, 246, "-> 0  as  P_S -> 0", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      TX(side, 660, 288, "any beta > 0 vetoes", { "font-size": 14, fill: C.sub });
      TX(side, 660, 312, "tokens the student", { "font-size": 14, fill: C.sub });
      TX(side, 660, 336, "deems impossible", { "font-size": 14, fill: C.sub });
      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 424, 860, 46, C.line);
      TX(note, 480, 454, "Same objective family, no cliff: the update shrinks on tokens outside the student's reach.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          card.setAttribute("opacity", ph(t, 0, 0.3));
          side.setAttribute("opacity", ph(t, 0.4, 0.68));
          note.setAttribute("opacity", ph(t, 0.75, 0.95));
        }
      };
    }
  );

  /* ---- Scene 5: beta decays; the student ends up sharper ---- */
  step(
    "Step 5: schedule beta. Start high (0.8) for a strong veto while the student is weak, decay linearly to 0. The fixed point is P_S* proportional to P_T^(1/(1-beta)) - a sharpened teacher at temperature 1 - beta.",
    "Step 5 of 6 — decay beta; land on a sharpened teacher",
    function (g) {
      var card = S("g", { opacity: 0 }, g);
      CARD(card, 50, 120, 480, 270, C.line);
      TX(card, 70, 152, "beta schedule: linear decay", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 100, y1: 340, x2: 490, y2: 340, stroke: C.dim, "stroke-width": 1.5 }, card);
      S("line", { x1: 100, y1: 340, x2: 100, y2: 180, stroke: C.dim, "stroke-width": 1.5 }, card);
      TX(card, 92, 200, "0.8", { "font-size": 14, fill: C.orange, "text-anchor": "end" });
      TX(card, 92, 344, "0", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      TX(card, 490, 362, "iterations", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      S("line", { x1: 100, y1: 206, x2: 490, y2: 340, stroke: C.orange, "stroke-width": 3, "stroke-linecap": "round" }, card);
      var dot = S("circle", { cx: 100, cy: 206, r: 7, fill: C.ink }, card);
      TX(card, 150, 250, "strong veto early", { "font-size": 14, fill: C.sub });
      TX(card, 360, 300, "teacher fidelity late", { "font-size": 14, fill: C.sub });

      var side = S("g", { opacity: 0 }, g);
      CARD(side, 560, 120, 350, 270, C.line);
      TX(side, 580, 156, "fixed point (Thm 2)", { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(side, 580, 196, "P_S*  prop. to  P_T^(1/(1-beta))", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      TX(side, 580, 236, "implicit temperature 1 - beta", { "font-size": 15, fill: C.sub });
      TX(side, 580, 276, "beta = 0.8  ->  student commits", { "font-size": 15, fill: C.ink });
      TX(side, 580, 302, "harder than the teacher", { "font-size": 14, fill: C.dim });
      TX(side, 580, 342, "and in RL terms (Thm 3):", { "font-size": 14, fill: C.sub });
      TX(side, 580, 368, "beta -> 1 reduces to REINFORCE", { "font-size": 14, fill: C.purple });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 414, 860, 46, C.line);
      TX(note, 480, 444, "Linear decay beat every constant beta tried; best start was 0.8 for reasoning and code.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          card.setAttribute("opacity", ph(t, 0, 0.3));
          var f = ph(t, 0.15, 0.85);
          dot.setAttribute("cx", (100 + 390 * f).toFixed(1));
          dot.setAttribute("cy", (206 + 134 * f).toFixed(1));
          side.setAttribute("opacity", ph(t, 0.4, 0.7));
          note.setAttribute("opacity", ph(t, 0.78, 0.96));
        }
      };
    }
  );

  /* ---- Scene 6: results ---- */
  step(
    "Step 6: results. A 0.5B student distilled with Veto beats every baseline on GSM8K, HumanEval and DialogSum - the gain comes from the target, not the data pipeline, and survives a swap to Gemma2.",
    "Step 6 of 6 — Veto wins on all three domains",
    function (g) {
      var card = S("g", { opacity: 0 }, g);
      CARD(card, 50, 112, 620, 290, C.line);
      TX(card, 70, 144, "GSM8K accuracy (Qwen2-0.5B student)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var names = ["Student SFT", "Sup KD", "On-p. KD", "Veto"];
      var vals = [30.7, 33.4, 35.1, 39.9];
      var cols = [C.grey, C.blue, C.purple, C.teal];
      var bars = [];
      for (var i = 0; i < 4; i++) {
        var y = 175 + i * 52;
        TX(card, 70, y + 22, names[i], { "font-size": 15, fill: i === 3 ? C.teal : C.sub, "font-weight": i === 3 ? 800 : 400 });
        bars.push({ bar: BAR(card, 200, y, 380, 30, cols[i]), v: vals[i] });
        TX(card, 656, y + 22, vals[i].toFixed(1), { "font-size": 15, fill: C.ink, "text-anchor": "end" });
      }
      TX(card, 70, 385, "Pass@10 (code): 10.6 -> 16.4   |   Gemma2 GSM8K: 49.8 -> 51.2", { "font-size": 14, fill: C.dim });

      var side = S("g", { opacity: 0 }, g);
      CARD(side, 700, 112, 210, 290, C.line);
      TX(side, 720, 148, "+4.8 pts", { "font-size": 26, "font-weight": 800, fill: C.teal });
      TX(side, 720, 176, "vs on-policy KD", { "font-size": 14, fill: C.sub });
      TX(side, 720, 216, "also lifts:", { "font-size": 14, fill: C.sub });
      TX(side, 720, 244, "sup KD  +0.9", { "font-size": 15, fill: C.ink });
      TX(side, 720, 270, "SKD  +1.3", { "font-size": 15, fill: C.ink });
      TX(side, 720, 296, "rev-KL  +2.3", { "font-size": 15, fill: C.ink });
      TX(side, 720, 344, "one target,", { "font-size": 14, fill: C.dim });
      TX(side, 720, 368, "every pipeline", { "font-size": 14, fill: C.dim });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 424, 860, 46, C.line);
      TX(note, 480, 454, "Stability plus sharpening: a small student ends up more decisive than a plain distillation.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          card.setAttribute("opacity", ph(t, 0, 0.25));
          for (var i = 0; i < bars.length; i++) bars[i].bar.set(ph(t, 0.1 + 0.14 * i, 0.45 + 0.12 * i) * (bars[i].v / 42));
          side.setAttribute("opacity", ph(t, 0.65, 0.85));
          note.setAttribute("opacity", ph(t, 0.82, 0.97));
        }
      };
    }
  );  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Veto: no gradient cliff, one knob", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Teacher + student logits with a decaying beta: impossible tokens stop exploding the gradient.", { "font-size": 17, fill: C.sub });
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