// MAML: model-agnostic meta-learning for fast adaptation (Finn et al., ICML 2017).
// Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
// Usage: PaperAnim.mount(document.getElementById("stage"))
// Optional: append ?step=N to the page URL to jump to scene N (1-indexed).
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) { var n = document.createElementNS(NS, tag); if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function TX(parent, x, y, str, attrs) { var a = { x: x, y: y, fill: C.sub, "font-size": 16 }; if (attrs) for (var k in attrs) a[k] = attrs[k]; var n = S("text", a, parent); n.textContent = str; return n; }
  // FT: rich text with sub/superscripts. toks = [[text, mode], ...] with mode "n"|"u"(sup)|"d"(sub).
  function FT(parent, x, y, toks, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 17 }; if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent); var base = parseFloat(a["font-size"]); var cur = 0;
    for (var i = 0; i < toks.length; i++) {
      var tk = toks[i]; var off = tk[1] === "u" ? -base * 0.32 : tk[1] === "d" ? base * 0.24 : 0;
      var tsp = S("tspan", { dy: off - cur }, t); if (tk[1] !== "n") tsp.setAttribute("font-size", base * 0.72);
      tsp.textContent = tk[0]; cur = off;
    }
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  var TITLE = "MAML: learn an init that adapts in a few steps";
  var SUBTITLE = "Train across a batch of tasks so one gradient step from the shared init already solves a new one.";
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // ── Scene 1 — Two loops: adapt per task, meta-update across tasks ──────────
  step("Every task gets ONE inner gradient step; the meta-gradient updates the shared init.",
    "Inner loop adapts each task; outer loop optimizes the initialization θ that makes those steps work.",
    function (g) {
      // task batch card
      S("rect", { x: 45, y: 150, width: 185, height: 260, rx: 12, fill: "#131a22", stroke: C.line }, g);
      TX(g, 63, 182, "Task batch  B", { "font-size": 18, "font-weight": 700, fill: C.ink });
      S("line", { x1: 63, y1: 196, x2: 212, y2: 196, stroke: C.line }, g);
      var tNames = ["T₁  new class", "T₂  new class", "T₃  …"];
      tNames.forEach(function (nm, i) {
        var y = 214 + i * 62;
        S("rect", { x: 63, y: y, width: 150, height: 46, rx: 8, fill: "#0f1520", stroke: C.line }, g);
        TX(g, 77, y + 29, nm, { "font-size": 15, fill: C.sub });
      });
      // shared theta
      var th = S("circle", { cx: 320, cy: 285, r: 10, fill: C.blue }, g);
      TX(g, 268, 330, "θ  shared init", { "font-size": 16, fill: C.blue, "font-weight": 700 });
      // inner-step arrows to adapted dots
      var ys = [185, 285, 385];
      var arrows = ys.map(function (y) {
        var ln = S("line", { x1: 332, y1: 285, x2: 332, y2: 285, stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, g);
        var dot = S("circle", { cx: 332, cy: 285, r: 7, fill: C.teal, opacity: 0 }, g);
        var lab = FT(g, 430, y - 8, [["θ", "n"], ["i′", "d"], [" = θ − α∇", "n"], ["θ", "d"], ["L", "n"], ["i", "d"], ["(f", "n"], ["θ", "d"], [")", "n"]], { "font-size": 15, fill: C.teal, opacity: 0 });
        return { ln: ln, dot: dot, lab: lab, y: y };
      });
      TX(g, 350, 145, "inner loop — one gradient step per task", { "font-size": 15, fill: C.dim });
      // meta card
      S("rect", { x: 625, y: 150, width: 290, height: 170, rx: 12, fill: "#131a22", stroke: C.line }, g);
      TX(g, 645, 182, "Meta-objective", { "font-size": 18, "font-weight": 700, fill: C.ink });
      S("line", { x1: 645, y1: 196, x2: 897, y2: 196, stroke: C.line }, g);
      FT(g, 645, 228, [["min", "n"], ["θ", "d"], ["  Σ", "n"], ["i", "d"], ["  L", "n"], ["i", "d"], ["( f", "n"], ["θi′", "d"], [" )", "n"]], { "font-size": 18, fill: C.ink });
      FT(g, 645, 266, [["θ ← θ − β ∇", "n"], ["θ", "d"], [" Σ", "n"], ["i", "d"], [" L", "n"], ["i", "d"], ["(f", "n"], ["θi′", "d"], [")", "n"]], { "font-size": 17, fill: C.orange });
      TX(g, 645, 296, "outer loop — the meta-update", { "font-size": 14, fill: C.dim });
      // return path: from adapted dots back to theta
      var back = S("path", { d: "M 560 430 C 500 490, 380 470, 322 300", fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var blen = 400; back.setAttribute("stroke-dasharray", blen + " " + blen); back.setAttribute("stroke-dashoffset", blen);
      var blab = TX(g, 400, 470, "meta-gradient flows THROUGH the adaptation step", { "font-size": 15, fill: C.orange, opacity: 0 });
      return { update: function (t) {
        arrows.forEach(function (a, i) {
          var p = ease(clamp((t - i * 0.14) / 0.16, 0, 1));
          a.ln.setAttribute("x2", lerp(332, 555, p)); a.ln.setAttribute("y2", lerp(285, a.y, p));
          a.dot.setAttribute("opacity", ease(clamp((t - i * 0.14 - 0.12) / 0.06, 0, 1)));
          a.lab.setAttribute("opacity", ease(clamp((t - i * 0.14 - 0.12) / 0.08, 0, 1)));
        });
        var pb = ease(clamp((t - 0.55) / 0.35, 0, 1));
        back.setAttribute("stroke-dashoffset", blen * (1 - pb));
        blab.setAttribute("opacity", ease(clamp((t - 0.75) / 0.12, 0, 1)));
      } };
    });

  // ── Scene 2 — One inner step on a toy regression ───────────────────────────
  step("What one inner step does: from θ = 0, one gradient jump lands on the new task.",
    "Toy: L(θ) = (θ − 2)². One step with α = 0.5 moves θ = 0 (loss 4) straight to θ′ = 2 (loss 0).",
    function (g) {
      var px = function (th) { return 90 + (th + 1) * 52; };   // theta in [-1, 7] -> x
      var py = function (L) { return 430 - L * 16; };          // loss 0..16 -> y
      // axes
      S("line", { x1: 70, y1: 430, x2: 530, y2: 430, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 90, y1: 450, x2: 90, y2: 140, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 536, 436, "θ", { "font-size": 15, fill: C.dim });
      TX(g, 60, 150, "L", { "font-size": 15, fill: C.dim });
      for (var v = 0; v <= 16; v += 4) TX(g, 62, py(v) + 5, String(v), { "font-size": 12, fill: C.dim });
      for (var u = 0; u <= 7; u += 1) if (u % 2 === 0) TX(g, px(u) - 5, 452, String(u), { "font-size": 12, fill: C.dim });
      // parabola L = (th-2)^2
      var pts = []; for (var x = -1; x <= 6.01; x += 0.1) pts.push(px(x).toFixed(1) + "," + py(Math.min(16, (x - 2) * (x - 2))).toFixed(1));
      var curve = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
      var clen = 1200; curve.setAttribute("stroke-dasharray", clen + " " + clen); curve.setAttribute("stroke-dashoffset", clen);
      TX(g, 290, 165, "L(θ) = (θ − y)²,   y = 2", { "font-size": 16, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      // start dot at theta=0
      var d0 = S("circle", { cx: px(0), cy: py(4), r: 8, fill: C.blue }, g);
      FT(g, px(0) - 30, py(4) - 16, [["θ = 0,  L = 4", "n"]], { "font-size": 15, fill: C.blue });
      // gradient arrow (pointing left = downhill)
      var grad = S("line", { x1: px(0), y1: py(4), x2: px(0), y2: py(4), stroke: C.red, "stroke-width": 3 }, g);
      var glab = FT(g, px(0) + 8, py(4) + 30, [["∇L = 2(θ−2) = −4", "n"]], { "font-size": 14, fill: C.red, opacity: 0 });
      // adapted dot
      var d1 = S("circle", { cx: px(0), cy: py(4), r: 8, fill: C.teal, opacity: 0 }, g);
      var l1 = FT(g, px(2) + 12, py(0) - 14, [["θ′ = 2,  L = 0", "n"]], { "font-size": 15, fill: C.teal, opacity: 0 });
      // right cards
      S("rect", { x: 560, y: 150, width: 355, height: 130, rx: 12, fill: "#12201c", stroke: "#1f4438" }, g);
      TX(g, 580, 180, "One inner step", { "font-size": 17, "font-weight": 700, fill: C.teal });
      FT(g, 580, 212, [["θ′ = θ − α∇L = 0 − 0.5·(−4) = 2", "n"]], { "font-size": 16, fill: C.ink });
      TX(g, 580, 240, "loss 4 → 0 in a single gradient step", { "font-size": 15, fill: C.sub });
      TX(g, 580, 264, "α = 1.5 overshoots: θ′ = 6, loss 16", { "font-size": 14, fill: C.dim });
      S("rect", { x: 560, y: 300, width: 355, height: 120, rx: 12, fill: "#131a22", stroke: C.line }, g);
      TX(g, 580, 330, "Why it generalizes", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 580, 358, "θ is trained on MANY tasks, so every task", { "font-size": 15, fill: C.sub });
      TX(g, 580, 380, "wants roughly the same downhill direction", { "font-size": 15, fill: C.sub });
      TX(g, 580, 404, "→ one step already adapts to a new one", { "font-size": 15, fill: C.teal });
      return { update: function (t) {
        curve.setAttribute("stroke-dashoffset", clen * (1 - ease(clamp(t / 0.3, 0, 1))));
        var tg = ease(clamp((t - 0.35) / 0.15, 0, 1));
        grad.setAttribute("x2", px(0) - 46 * tg);
        glab.setAttribute("opacity", tg);
        var ts = ease(clamp((t - 0.55) / 0.3, 0, 1));
        d1.setAttribute("opacity", ts > 0 ? 1 : 0);
        d1.setAttribute("cx", lerp(px(0), px(2), ts)); d1.setAttribute("cy", lerp(py(4), py(0), ts));
        l1.setAttribute("opacity", ease(clamp((t - 0.8) / 0.12, 0, 1)));
      } };
    });

  // ── Scene 3 — The meta-update flows through the inner step ─────────────────
  step("The meta-gradient is a gradient of a gradient: it differentiates the update itself.",
    "∇θ of the meta-loss contains ∂θᵢ′/∂θ — MAML back-propagates through each adaptation step.",
    function (g) {
      // equation band
      S("rect", { x: 40, y: 115, width: 880, height: 100, rx: 12, fill: "#131a22", stroke: C.line }, g);
      FT(g, 64, 152, [["inner:  θ", "n"], ["i′", "d"], [" = θ − α ∇", "n"], ["θ", "d"], [" L", "n"], ["i", "d"], ["(f", "n"], ["θ", "d"], [")", "n"]], { "font-size": 19, fill: C.teal, "font-weight": 700 });
      FT(g, 480, 152, [["meta:  min", "n"], ["θ", "d"], [" Σ", "n"], ["i", "d"], [" L", "n"], ["i", "d"], ["( f", "n"], ["θi′", "d"], [" )", "n"]], { "font-size": 19, fill: C.ink, "font-weight": 700 });
      FT(g, 64, 192, [["outer:  θ ← θ − β ∇", "n"], ["θ", "d"], [" Σ", "n"], ["i", "d"], [" L", "n"], ["i", "d"], ["( f", "n"], ["θi′", "d"], [" )   —  θᵢ′ depends on θ, so the chain rule applies", "n"]], { "font-size": 17, fill: C.orange, "font-weight": 700 });
      // diagram: theta on top, branches to adapted dots, losses, returns
      var thx = 480, thy = 270;
      var th = S("circle", { cx: thx, cy: thy, r: 11, fill: C.blue }, g);
      FT(g, thx - 10, thy - 22, [["θ", "n"]], { "font-size": 18, fill: C.blue, "font-weight": 700 });
      var xs = [180, 480, 780];
      var down = [], up = [], pulses = [];
      xs.forEach(function (x) {
        var d = S("line", { x1: thx, y1: thy + 12, x2: x, y2: 340, stroke: C.teal, "stroke-width": 2.5 }, g);
        var dot = S("circle", { cx: x, cy: 348, r: 7, fill: C.teal }, g);
        FT(g, x - 26, 376, [["θ", "n"], ["i′", "d"]], { "font-size": 16, fill: C.teal });
        var loss = S("rect", { x: x - 62, y: 392, width: 124, height: 36, rx: 8, fill: "#0f1520", stroke: C.line }, g);
        var lt = TX(g, x - 50, 416, "Lᵢ(f" + String.fromCharCode(0x3b8) + ")", { "font-size": 15, fill: C.sub });
        lt.textContent = "Lᵢ after adapting";
        var u = S("line", { x1: x, y1: 392, x2: thx, y2: thy + 14, stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, g);
        var pl = S("circle", { cx: x, cy: 392, r: 5, fill: C.orange, opacity: 0 }, g);
        down.push({ d: d, dot: dot }); up.push(u); pulses.push(pl);
      });
      var note = TX(g, 180, 460, "each branch keeps NO parameters of its own — only the shared θ is updated", { "font-size": 15, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        down.forEach(function (o, i) {
          var p = ease(clamp((t - i * 0.1) / 0.14, 0, 1));
          o.d.setAttribute("x2", lerp(thx, xs[i], p)); o.d.setAttribute("y2", lerp(thy + 12, 340, p));
          o.dot.setAttribute("opacity", ease(clamp((t - i * 0.1 - 0.1) / 0.06, 0, 1)));
        });
        up.forEach(function (u, i) { u.setAttribute("opacity", ease(clamp((t - 0.35 - i * 0.08) / 0.1, 0, 1))); });
        pulses.forEach(function (pl, i) {
          var pp = ease(clamp((t - 0.45 - i * 0.1) / 0.3, 0, 1));
          pl.setAttribute("opacity", pp > 0 && pp < 1 ? 1 : 0);
          pl.setAttribute("cx", lerp(xs[i], thx, pp)); pl.setAttribute("cy", lerp(392, thy + 14, pp));
        });
        note.setAttribute("opacity", ease(clamp((t - 0.8) / 0.12, 0, 1)));
      } };
    });

  // ── Scene 4 — First-order approximation: same accuracy, ~1/3 cheaper ───────
  step("First-order MAML drops the second-derivative term — same accuracy, ~33% cheaper.",
    "On miniImageNet, FOMAML scores 48.07±1.75 vs MAML 48.70±1.84 (1-shot) — a wash, at lower cost.",
    function (g) {
      // left card: full
      S("rect", { x: 40, y: 120, width: 430, height: 190, rx: 12, fill: "#131a22", stroke: C.line }, g);
      TX(g, 62, 152, "Full meta-gradient", { "font-size": 18, "font-weight": 700, fill: C.ink });
      S("line", { x1: 62, y1: 166, x2: 448, y2: 166, stroke: C.line }, g);
      FT(g, 62, 198, [["∇", "n"], ["θ", "d"], [" L", "n"], ["i", "d"], ["(f", "n"], ["θi′", "d"], [")  needs  ∂θ", "n"], ["i′", "d"], ["/∂θ", "n"]], { "font-size": 16, fill: C.sub });
      TX(g, 62, 228, "→ derivatives of the model w.r.t. its own parameters:", { "font-size": 15, fill: C.sub });
      TX(g, 62, 252, "second-order terms (Hessian-vector products)", { "font-size": 15, fill: C.red });
      TX(g, 62, 284, "more memory, more compute per meta-update", { "font-size": 14, fill: C.dim });
      // right card: FOMAML
      S("rect", { x: 490, y: 120, width: 430, height: 190, rx: 12, fill: "#12201c", stroke: "#1f4438" }, g);
      TX(g, 512, 152, "First-order MAML (FOMAML)", { "font-size": 18, "font-weight": 700, fill: C.teal });
      S("line", { x1: 512, y1: 166, x2: 898, y2: 166, stroke: "#1f4438" }, g);
      FT(g, 512, 198, [["approximate  ∂θ", "n"], ["i′", "d"], ["/∂θ ≈ I   (identity)", "n"]], { "font-size": 16, fill: C.ink });
      TX(g, 512, 228, "→ meta-update becomes plain gradients of the", { "font-size": 15, fill: C.sub });
      TX(g, 512, 252, "post-adaptation losses — ordinary backprop", { "font-size": 15, fill: C.sub });
      TX(g, 512, 284, "≈ 33% cheaper per meta-update (Section 4)", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      // comparison bars: miniImageNet 1-shot 5-way
      var base = 440, sc = 5.2; // % -> px, axis 30..52
      function bar(x, w, val, col, lab, valTxt) {
        var h = (val - 28) * sc;
        var r = S("rect", { x: x, y: base, width: w, height: 0, fill: col }, g);
        var vt = TX(g, x + w / 2 - 24, base - 8, valTxt, { "font-size": 14, fill: col, opacity: 0 });
        TX(g, x - 6, base + 22, lab, { "font-size": 13, fill: C.dim });
        return { r: r, vt: vt, h: h };
      }
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 60, 330, "miniImageNet, 5-way 1-shot accuracy (%)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var b1 = bar(120, 90, 43.56, C.blue, "matching nets", "43.56");
      var b2 = bar(280, 90, 43.44, C.blue, "meta-LSTM", "43.44");
      var b3 = bar(440, 90, 48.07, C.orange, "FOMAML", "48.07");
      var b4 = bar(600, 90, 48.70, C.teal, "MAML", "48.70");
      var eq = TX(g, 730, 400, "±1.75 vs ±1.84 — statistically a tie", { "font-size": 15, fill: C.sub, opacity: 0 });
      var eq2 = TX(g, 730, 424, "accuracy costs nothing at first order", { "font-size": 14, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        [b1, b2, b3, b4].forEach(function (b, i) {
          var p = ease(clamp((t - 0.15 - i * 0.12) / 0.18, 0, 1));
          b.r.setAttribute("height", b.h * p); b.r.setAttribute("y", base - b.h * p);
          b.vt.setAttribute("y", base - b.h * p - 8);
          b.vt.setAttribute("opacity", ease(clamp((t - 0.2 - i * 0.12) / 0.1, 0, 1)));
        });
        eq.setAttribute("opacity", ease(clamp((t - 0.75) / 0.12, 0, 1)));
        eq2.setAttribute("opacity", ease(clamp((t - 0.85) / 0.1, 0, 1)));
      } };
    });

  // ── Scene 5: Omniglot — the gap is biggest on the harder split ─────────────
  step("Omniglot: adapting from the shared init beats purpose-built architectures",
    "Table 1, 1-shot accuracy. MAML: 98.7 (5-way), 95.8 (20-way) — best prior in the table was 98.4 (5-way) and 95.0 (20-way, memory module).",
    function (g) {
      var base = 445, v0 = 85, sc = 15;
      function hh(v) { return (v - v0) * sc; }
      TX(g, 60, 128, "Omniglot — 1-shot accuracy (%)", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g, 60, 156, "Handwritten characters the model never saw in training; new classes enter only through adaptation.", { "font-size": 14, fill: C.sub });
      S("rect", { x: 690, y: 112, width: 16, height: 16, rx: 4, fill: C.teal }, g);
      TX(g, 712, 126, "5-way", { "font-size": 15, fill: C.sub });
      S("rect", { x: 792, y: 112, width: 16, height: 16, rx: 4, fill: C.blue }, g);
      TX(g, 814, 126, "20-way", { "font-size": 15, fill: C.sub });
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var groups = [
        { name: "Siamese net", a: 97.3, b: 88.2 },
        { name: "matching nets", a: 98.1, b: 93.8 },
        { name: "neural statistician", a: 98.1, b: 93.2 },
        { name: "MAML (ours)", a: 98.7, b: 95.8 }
      ];
      var items = [];
      groups.forEach(function (gp, i) {
        var cx = 165 + i * 210;
        [gp.a, gp.b].forEach(function (v, j) {
          var bx = cx - 56 + j * 60;
          var r = S("rect", { x: bx, y: base, width: 52, height: 0, rx: 4, fill: j === 0 ? C.teal : C.blue }, g);
          var mine = i === 3;
          var vt = TX(g, bx + 26, base - 8, v.toFixed(1), { "font-size": 13.5, "text-anchor": "middle", "font-weight": mine ? 700 : 400, fill: mine ? C.ink : C.sub, opacity: 0 });
          items.push({ r: r, vt: vt, h: hh(v), i: i, j: j });
        });
        TX(g, cx, base + 26, gp.name, { "font-size": 14.5, "text-anchor": "middle", fill: i === 3 ? C.teal : C.sub, "font-weight": i === 3 ? 700 : 400 });
      });
      return { update: function (t) {
        items.forEach(function (it) {
          var p = ease(clamp((t - 0.12 - it.i * 0.13 - it.j * 0.04) / 0.16, 0, 1));
          it.r.setAttribute("height", it.h * p);
          it.r.setAttribute("y", base - it.h * p);
          it.vt.setAttribute("y", base - it.h * p - 8);
          it.vt.setAttribute("opacity", ease(clamp((t - 0.18 - it.i * 0.13 - it.j * 0.04) / 0.1, 0, 1)));
        });
      } };
    });

  // ── Scene 6 (headline): miniImageNet — new state of the art ────────────────
  step("miniImageNet: a new state of the art from one shared init",
    "Table 1. 1-shot: 48.70 ± 1.84 vs 43.56 prior best; 5-shot: 63.11 ± 0.92 — state of the art.",
    function (g) {
      var base = 445, v0 = 25, sc = 6;
      function hh(v) { return (v - v0) * sc; }
      TX(g, 60, 128, "miniImageNet — 5-way 1-shot accuracy (%)", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g, 60, 156, "Natural images: 100 classes split 64 / 12 / 24 for train / val / test.", { "font-size": 14.5, fill: C.sub });
      var ann = TX(g, 900, 196, "5-shot: 63.11 ± 0.92 — new state of the art", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "end", opacity: 0 });
      var ann2 = TX(g, 900, 220, "+5.14 points over the best prior method", { "font-size": 14, fill: C.dim, "text-anchor": "end", opacity: 0 });
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var bars = [
        { name: "fine-tuning", v: 28.86, mine: false },
        { name: "nearest nbr", v: 41.08, mine: false },
        { name: "matching nets", v: 43.56, mine: false },
        { name: "meta-LSTM", v: 43.44, mine: false },
        { name: "MAML", v: 48.70, mine: true }
      ];
      var items = [];
      bars.forEach(function (b, i) {
        var cx = 150 + i * 165;
        var r = S("rect", { x: cx - 48, y: base, width: 96, height: 0, rx: 5, fill: b.mine ? C.teal : C.blue }, g);
        var vt = TX(g, cx, base - 10, b.mine ? "48.70 ±1.84" : b.v.toFixed(2), { "font-size": b.mine ? 14.5 : 13.5, "text-anchor": "middle", "font-weight": b.mine ? 800 : 400, fill: b.mine ? C.ink : C.sub, opacity: 0 });
        var e1 = null, e2 = null;
        if (b.mine) {
          e1 = S("line", { x1: cx - 14, y1: base - hh(b.v) - 6, x2: cx + 14, y2: base - hh(b.v) - 6, stroke: C.ink, "stroke-width": 1.5, opacity: 0 }, g);
          e2 = S("line", { x1: cx, y1: base - hh(b.v) - 2, x2: cx, y2: base - hh(b.v) - 10, stroke: C.ink, "stroke-width": 1.5, opacity: 0 }, g);
        }
        TX(g, cx, base + 26, b.name, { "font-size": 14, "text-anchor": "middle", fill: b.mine ? C.teal : C.sub, "font-weight": b.mine ? 800 : 400 });
        items.push({ r: r, vt: vt, h: hh(b.v), i: i, mine: b.mine, e1: e1, e2: e2 });
      });
      return { update: function (t) {
        items.forEach(function (it) {
          var p = ease(clamp((t - 0.12 - it.i * 0.11) / 0.16, 0, 1));
          it.r.setAttribute("height", it.h * p);
          it.r.setAttribute("y", base - it.h * p);
          it.vt.setAttribute("y", base - it.h * p - (it.mine ? 24 : 8));
          it.vt.setAttribute("opacity", ease(clamp((t - 0.18 - it.i * 0.11) / 0.1, 0, 1)));
          if (it.e1) {
            it.e1.setAttribute("y1", base - it.h - 6); it.e1.setAttribute("y2", base - it.h - 6);
            it.e2.setAttribute("y1", base - it.h - 2); it.e2.setAttribute("y2", base - it.h - 10);
            var eo = ease(clamp((t - 0.7) / 0.1, 0, 1));
            it.e1.setAttribute("opacity", eo); it.e2.setAttribute("opacity", eo);
          }
        });
        ann.setAttribute("opacity", ease(clamp((t - 0.78) / 0.12, 0, 1)));
        ann2.setAttribute("opacity", ease(clamp((t - 0.88) / 0.1, 0, 1)));
      } };
    });

  // ── Mount / controls (shared boilerplate) ──────────────────────────────────
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, SUBTITLE, { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) { var g = S("g", { display: "none" }, svg); var api = st.build(g); return { g: g, api: api, caption: st.caption, footer: st.footer }; });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(style);
    var bar = document.createElement("div"); bar.className = "pwa-ctl"; root.appendChild(bar);
    function btn(label, cls, title) { var b = document.createElement("button"); b.textContent = label; b.title = title; b.className = cls; bar.appendChild(b); return b; }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div"); capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;"; bar.appendChild(capTx);
    var indTx = document.createElement("div"); indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;"; bar.appendChild(indTx);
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
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();