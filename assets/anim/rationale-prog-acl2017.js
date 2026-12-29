/* Program Induction by Rationale Generation (ACL 2017)
 * — Ling, Yogatama, Dyer & Blunsom.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/rationale-prog-acl2017.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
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
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* ================= Scene 1: task + dataset ================= */
  step("The task: read an algebra word problem, its step-by-step rationale and five options — and learn to do both.",
       "AQuA-RAT: 104,519 problems (34,202 seeds + 70,318 crowdsourced); 100,949 for training, 500 held out.",
       function (gr) {
         var p1 = panel(gr, 40, 110, 430, 350, { title: "One example", tcolor: C.teal });
         var q = TX(p1, 60, 155, "Bottle R has 250 capsules for $6.25;", { "font-size": 15 });
         var q2 = TX(p1, 60, 180, "Bottle T has 130 capsules for $2.99.", { "font-size": 15 });
         var q3 = TX(p1, 60, 205, "What is the difference in cost per capsule?", { "font-size": 15 });
         var r1 = TX(p1, 60, 250, "Rationale:", { "font-size": 15, fill: C.sub, "font-weight": 700 });
         var r2 = TX(p1, 60, 275, "Cost per capsule in R is", { "font-size": 15 });
         var r3 = TX(p1, 60, 300, "6.25 / 250 = 0.025", { "font-size": 15, fill: C.teal });
         var r4 = TX(p1, 60, 325, "in T is 2.99 / 130 = 0.023", { "font-size": 15 });
         var r5 = TX(p1, 60, 350, "difference: 0.025 - 0.023 = 0.002", { "font-size": 15, fill: C.teal });
         var opts = TX(p1, 60, 400, "Options: A-D ... E. 0.002 matches option E.", { "font-size": 15 });
         var p2 = panel(gr, 510, 110, 410, 350, { title: "Dataset", tcolor: C.blue });
         var d1 = TX(p2, 530, 160, "104,519 problems collected", { "font-size": 15 });
         var d2 = TX(p2, 530, 185, "34,202 seed + 70,318 crowdsourced", { "font-size": 14, fill: C.sub });
         var d3 = TX(p2, 530, 225, "100,949 training examples", { "font-size": 15 });
         var d4 = TX(p2, 530, 250, "after Levenshtein dedup", { "font-size": 14, fill: C.sub });
         var d5 = TX(p2, 530, 290, "500 held out: 250 dev + 250 test", { "font-size": 15 });
         var d6 = TX(p2, 530, 340, "Rationales average 105.7 tokens;", { "font-size": 14, fill: C.sub });
         var d7 = TX(p2, 530, 362, "some problems exceed 1000 tokens.", { "font-size": 14, fill: C.sub });
         var rows = [q, q2, q3, r1, r2, r3, r4, r5, opts, d1, d2, d3, d4, d5, d6, d7];
         var t0 = 0;
         return {
           update: function (t) {
             for (var i = 0; i < rows.length; i++) {
               var lo = i * 0.05;
               rows[i].setAttribute("opacity", clamp((t - lo) / 0.2, 0, 1));
             }
           }
         };
       });

  /* ================= Scene 2: one instruction tuple per step ================= */
  step("Each timestamp emits one instruction tuple: an operation, its arguments, and a route — one flat program.",
       "Instruction tuple (o_i, a_i, r_i): operation, arguments, and whether the result goes to output or memory.",
       function (gr) {
         var dec = panel(gr, 60, 200, 220, 140, { title: "Decoder LSTM", tcolor: C.ink });
         var h = TX(dec, 170, 290, "state h at step i", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
         var tb = panel(gr, 380, 150, 300, 240, { title: "Instruction tuple", tcolor: C.teal });
         var o = TX(tb, 410, 205, "op   oᵢ : div", { "font-size": 17, fill: C.ink });
         var a = TX(tb, 410, 250, "args aᵢ : 250, 6.25", { "font-size": 17 });
         var r = TX(tb, 410, 295, "route rᵢ : OUTPUT | memory", { "font-size": 17, fill: C.orange });
         var ex = panel(gr, 760, 210, 160, 120, { title: "Execute", tcolor: C.teal });
         var v = TX(ex, 840, 290, "vᵢ", { "font-size": 22, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
         var a1 = sarr(gr, 290, 250, 372, 220, C.blue);
         var a2 = sarr(gr, 290, 270, 372, 270, C.blue);
         var a3 = sarr(gr, 688, 270, 752, 270, C.teal);
         var note = TX(gr, 380, 430, "One executable step per timestamp — the latent program is a flat sequence.", { "font-size": 15, fill: C.sub });
         return {
           update: function (t) {
             var e = ease(t);
             a1.grow(clamp(t / 0.4, 0, 1));
             a2.grow(clamp((t - 0.25) / 0.4, 0, 1));
             a3.grow(clamp((t - 0.5) / 0.4, 0, 1));
             o.setAttribute("opacity", clamp(t / 0.3, 0, 1));
             a.setAttribute("opacity", clamp((t - 0.3) / 0.3, 0, 1));
             r.setAttribute("opacity", clamp((t - 0.5) / 0.3, 0, 1));
             v.setAttribute("opacity", clamp((t - 0.6) / 0.3, 0, 1));
             note.setAttribute("opacity", clamp((t - 0.7) / 0.3, 0, 1));
           }
         };
       });

  /* ================= Scene 3: three argument sources ================= */
  step("Every argument comes from one of three sources — this is the paper's core move.",
       "q ∈ {SOFTMAX, COPY-INPUT, COPY-OUTPUT}: generate, copy from the problem, or copy an earlier value.",
       function (gr) {
         var p1 = panel(gr, 40, 120, 280, 330, { title: "SOFTMAX", tcolor: C.ink });
         var s1 = TX(p1, 60, 165, "Generate a word from", { "font-size": 15 });
         var s2 = TX(p1, 60, 187, "the vocabulary Y", { "font-size": 15 });
         var w = TX(p1, 60, 240, "cost per capsule in ...", { "font-size": 15, fill: C.blue });
         var s3 = TX(p1, 60, 300, "Words and constants.", { "font-size": 14, fill: C.sub });
         var p2 = panel(gr, 340, 120, 280, 330, { title: "COPY-INPUT", tcolor: C.teal });
         var c1 = TX(p2, 360, 165, "Point at an encoder", { "font-size": 15 });
         var c2 = TX(p2, 360, 187, "state uⱼ of the problem", { "font-size": 15 });
         var toks = TX(p2, 360, 240, "250   6.25   130   2.99", { "font-size": 15, fill: C.teal });
         var c3 = TX(p2, 360, 300, "Copies numbers verbatim", { "font-size": 14, fill: C.sub });
         var p3 = panel(gr, 640, 120, 280, 330, { title: "COPY-OUTPUT", tcolor: C.orange });
         var o1 = TX(p3, 660, 165, "Point at an earlier", { "font-size": 15 });
         var o2 = TX(p3, 660, 187, "instruction's value hₖ", { "font-size": 15 });
         var m1 = TX(p3, 660, 240, "m = [0.025, ...]", { "font-size": 15, fill: C.orange });
         var o3 = TX(p3, 660, 300, "Reuses computed values", { "font-size": 14, fill: C.sub });
         var bot = TX(gr, 40, 478, "Values like 0.002 exist nowhere in the input — only executing operations creates them.", { "font-size": 15, fill: C.sub });
         var cols = [p1, p2, p3];
         return {
           update: function (t) {
             cols[0].setAttribute("opacity", clamp(t / 0.3, 0, 1));
             cols[1].setAttribute("opacity", clamp((t - 0.25) / 0.3, 0, 1));
             cols[2].setAttribute("opacity", clamp((t - 0.5) / 0.3, 0, 1));
             toks.setAttribute("opacity", clamp((t - 0.35) / 0.3, 0, 1));
             m1.setAttribute("opacity", clamp((t - 0.6) / 0.3, 0, 1));
             bot.setAttribute("opacity", clamp((t - 0.75) / 0.25, 0, 1));
           }
         };
       });

  /* ================= Scene 4: training on the marginal ================= */
  step("Training maximizes the total probability of all programs that write this exact rationale.",
       "p(y|x) = sum over z in Z(y) of p(z|x); exact sums are exponential, so the model samples and filters.",
       function (gr) {
         var eq = panel(gr, 220, 120, 520, 90, { title: "" });
         eqLine(eq, 480, 175, [
           { t: "p(y|x)  =  Σ" }, { t: "z∈Z(y)", m: "sub" },
           { t: "  p(z|x)" }
         ], { "font-size": 22, "text-anchor": "middle" });
         var s1 = TX(gr, 60, 270, "1. Sample candidate programs z from the model", { "font-size": 16 });
         var s2 = TX(gr, 60, 305, "2. Keep programs whose execution matches, token by token", { "font-size": 16 });
         var s3 = TX(gr, 60, 340, "3. Filter allows at most one indirection + one memory value", { "font-size": 16, fill: C.sub });
         var s4 = TX(gr, 60, 375, "4. Train on log p(z|x) of the kept programs", { "font-size": 16 });
         var prog = panel(gr, 620, 240, 280, 150, { title: "sampled programs", tcolor: C.blue });
         var z1 = TX(prog, 640, 285, "z₁ : writes y  ✓ keep", { "font-size": 15, fill: C.teal });
         var z2 = TX(prog, 640, 315, "z₂ : wrong token  ✗ drop", { "font-size": 15, fill: C.red });
         var z3 = TX(prog, 640, 345, "z₃ : writes y  ✓ keep", { "font-size": 15, fill: C.teal });
         return {
           update: function (t) {
             eq.setAttribute("opacity", clamp(t / 0.3, 0, 1));
             s1.setAttribute("opacity", clamp((t - 0.2) / 0.25, 0, 1));
             s2.setAttribute("opacity", clamp((t - 0.4) / 0.25, 0, 1));
             s3.setAttribute("opacity", clamp((t - 0.55) / 0.25, 0, 1));
             s4.setAttribute("opacity", clamp((t - 0.7) / 0.3, 0, 1));
             prog.setAttribute("opacity", clamp((t - 0.3) / 0.3, 0, 1));
             z1.setAttribute("opacity", clamp((t - 0.45) / 0.2, 0, 1));
             z2.setAttribute("opacity", clamp((t - 0.6) / 0.2, 0, 1));
             z3.setAttribute("opacity", clamp((t - 0.75) / 0.2, 0, 1));
           }
         };
       });

  /* ================= Scene 5: results, Table 3 ================= */
  step("Only the program model clears the chance level: copying words is not solving problems.",
       "Test set: Seq2Seq 20.8, +Copy Input 20.4, +Copy Output 20.2, Our Model 36.4 — chance is 20 for five options.",
       function (gr) {
         var y0 = 430, x0 = 120, gap = 190, scale = 8;
         var names = ["Seq2Seq", "+Copy Input", "+Copy Output", "Our Model"];
         var accs = [20.8, 20.4, 20.2, 36.4];
         var ppls = ["524.7", "46.8", "45.9", "28.5"];
         var bleus = ["8.57", "21.3", "20.6", "27.2"];
         var base = S("line", { x1: x0 - 40, y1: y0, x2: x0 + gap * 3 + 60, y2: y0, stroke: C.line }, gr);
         var chance = sarr(gr, x0 - 40, y0 - 20 * scale, x0 + gap * 3 + 60, y0 - 20 * scale, C.red, 2);
         chance.g.setAttribute("stroke-dasharray", "6 5");
         var chanceTx = TX(gr, x0 + gap * 3 + 66, y0 - 20 * scale + 5, "chance 20", { "font-size": 14, fill: C.red });
         var bars = [], labs = [], valTx = [];
         for (var i = 0; i < 4; i++) {
           var bx = x0 + i * gap;
           var ln = S("line", { x1: bx, y1: y0, x2: bx, y2: y0,
             stroke: i === 3 ? C.teal : C.blue, "stroke-width": 44, opacity: 0.85 }, gr);
           bars.push(ln);
           labs.push(TX(gr, bx, y0 + 30, names[i], { "font-size": 15, "text-anchor": "middle", fill: C.sub }));
           valTx.push(TX(gr, bx, y0 - accs[i] * scale - 10, accs[i].toFixed(1), { "font-size": 16, "text-anchor": "middle", fill: i === 3 ? C.teal : C.ink, "font-weight": 700 }));
         }
         var ttl = TX(gr, 40, 130, "Accuracy (%) — Table 3", { "font-size": 17, "font-weight": 700 });
         var sub = TX(gr, 40, 160, "Perplexity / BLEU under each bar's model: Seq2Seq 524.7 / 8.57, copying 46.8 / 21.3, 45.9 / 20.6, ours 28.5 / 27.2", { "font-size": 14, fill: C.sub });
         return {
           update: function (t) {
             base.setAttribute("opacity", clamp(t / 0.2, 0, 1));
             chance.grow(clamp((t - 0.15) / 0.3, 0, 1));
             chanceTx.setAttribute("opacity", clamp((t - 0.4) / 0.2, 0, 1));
             ttl.setAttribute("opacity", clamp(t / 0.25, 0, 1));
             sub.setAttribute("opacity", clamp((t - 0.15) / 0.25, 0, 1));
             for (var i = 0; i < 4; i++) {
               var e = clamp((t - 0.3 - i * 0.12) / 0.25, 0, 1);
               bars[i].setAttribute("y2", y0 - accs[i] * scale * e);
               labs[i].setAttribute("opacity", e);
               valTx[i].setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
             }
           }
         };
       });

  /* ================= Scene 6: headline — rationale IS a program ================= */
  step("Headline: the inferred program reproduces the rationale — every colored number is an executed instruction.",
       "div → 0.025 and 0.023, sub → 0.002, check → option E: the explanation is the program, in two notations.",
       function (gr) {
         var b1 = panel(gr, 40, 140, 250, 110, { title: "div", tcolor: C.teal });
         TX(b1, 165, 200, "6.25 / 250", { "font-size": 18, "text-anchor": "middle" });
         TX(b1, 165, 228, "= 0.025", { "font-size": 18, "text-anchor": "middle", fill: C.teal });
         var b2 = panel(gr, 40, 290, 250, 110, { title: "div", tcolor: C.teal });
         TX(b2, 165, 350, "2.99 / 130", { "font-size": 18, "text-anchor": "middle" });
         TX(b2, 165, 378, "= 0.023", { "font-size": 18, "text-anchor": "middle", fill: C.teal });
         var b3 = panel(gr, 370, 215, 220, 110, { title: "sub", tcolor: C.orange });
         TX(b3, 480, 275, "0.025 - 0.023", { "font-size": 17, "text-anchor": "middle" });
         TX(b3, 480, 303, "= 0.002", { "font-size": 18, "text-anchor": "middle", fill: C.orange });
         var b4 = panel(gr, 660, 215, 240, 110, { title: "check", tcolor: C.blue });
         TX(b4, 780, 275, "0.002 vs options", { "font-size": 17, "text-anchor": "middle" });
         TX(b4, 780, 303, "→ E", { "font-size": 20, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
         var a1 = sarr(gr, 298, 220, 362, 250, C.teal);
         var a2 = sarr(gr, 298, 330, 362, 295, C.teal);
         var a3 = sarr(gr, 598, 270, 652, 270, C.orange);
         var line1 = TX(gr, 40, 110, "Most likely latent program for a held-out question (Figure 4):", { "font-size": 16, fill: C.sub });
         var line2 = TX(gr, 40, 450, "Rationale supervision makes the program identifiable — one object, text or code.", { "font-size": 16, fill: C.ink, "font-weight": 700 });
         var groups = [b1, b2, b3, b4];
         return {
           update: function (t) {
             line1.setAttribute("opacity", clamp(t / 0.25, 0, 1));
             b1.setAttribute("opacity", clamp((t - 0.1) / 0.25, 0, 1));
             a1.grow(clamp((t - 0.35) / 0.25, 0, 1));
             b2.setAttribute("opacity", clamp((t - 0.3) / 0.25, 0, 1));
             a2.grow(clamp((t - 0.5) / 0.25, 0, 1));
             b3.setAttribute("opacity", clamp((t - 0.55) / 0.25, 0, 1));
             a3.grow(clamp((t - 0.7) / 0.2, 0, 1));
             b4.setAttribute("opacity", clamp((t - 0.75) / 0.25, 0, 1));
             line2.setAttribute("opacity", clamp((t - 0.85) / 0.15, 0, 1));
           }
         };
       });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Program Induction by Rationale Generation", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Ling, Yogatama, Dyer & Blunsom — ACL 2017 — every rationale step is an executable instruction: generate, copy, execute, route", { "font-size": 14, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();
