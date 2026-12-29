/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
  step("Reasoning used to be spoken. CODI makes it silent — and just as good.",
    "Figure 1 · four strategies: plain SFT, CoT-SFT, Coconut's multi-stage pipeline, CODI in one stage", function (g) {
    var gs = [];
    function tokens(row, x0, y, list, col) {
      var x = x0;
      list.forEach(function (tk) {
        var w = 14 + tk.length * 8.2;
        S("rect", { x: x, y: y, width: w, height: 30, rx: 6, fill: "none", stroke: col, "stroke-width": 1.5 }, row);
        TX(row, x + 8, y + 20, tk, { fill: C.ink, "font-size": 12.5 });
        x += w + 8;
      });
      return x;
    }
    var rows = [
      { y: 118, name: "No-CoT-SFT", col: C.dim, toks: ["Q", "A"], note: "no reasoning at all — 19.1% on GSM8k" },
      { y: 208, name: "CoT-SFT", col: C.blue, toks: ["Q", "step 1", "step 2", "step 3", "A"], note: "explicit written CoT — accurate but verbose" },
      { y: 298, name: "Coconut", col: C.violet, toks: ["Q", "c", "c", "→", "Q", "z", "c", "A"], note: "multi-stage: progressively replace tokens" },
      { y: 388, name: "CODI", col: C.teal, toks: ["Q", "z1", "z2", "z3", "z4", "z5", "z6", "A"], note: "ONE stage: self-distill CoT into 6 vectors" }
    ];
    rows.forEach(function (r) {
      var b = S("g", null, g); gs.push(b);
      S("rect", { x: 40, y: r.y, width: 880, height: 74, rx: 10, fill: "none", stroke: r.name === "CODI" ? C.teal : C.line, "stroke-width": r.name === "CODI" ? 2 : 1.5 }, b);
      TX(b, 58, r.y + 30, r.name, { fill: r.col, "font-size": 15, "font-weight": 800 });
      TX(b, 58, r.y + 62, r.note, { fill: C.sub, "font-size": 12 });
      tokens(b, 250, r.y + 10, r.toks, r.col);
    });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("One LLM plays two roles at once: teacher writes the CoT, student thinks in vectors.",
    "Figure 2 · framework: teacher forcing on (Q, CoT, A) + latent thoughts, distilled at the colon token", function (g) {
    var gs = [];
    var tea = S("g", null, g); gs.push(tea);
    S("rect", { x: 40, y: 118, width: 430, height: 128, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, tea);
    TX(tea, 58, 144, "TEACHER role — explicit CoT", { fill: C.blue, "font-size": 13, "font-weight": 800 });
    var tx = 58;
    ["Q", "step 1", "step 2", "step 3"].forEach(function (tk) {
      var w = 14 + tk.length * 8.2;
      S("rect", { x: tx, y: 158, width: w, height: 28, rx: 6, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, tea);
      TX(tea, tx + 8, 177, tk, { fill: C.ink, "font-size": 12 });
      tx += w + 7;
    });
    var cw = 14 + 17 * 8.2;
    S("rect", { x: tx, y: 158, width: cw, height: 28, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, tea);
    TX(tea, tx + 8, 177, "The answer is:", { fill: C.orange, "font-size": 12, "font-weight": 700 });
    TX(tea, 58, 214, "teacher forcing; hidden states captured at the COLON", { fill: C.sub, "font-size": 12 });
    TX(tea, 58, 234, "L_teacher: cross-entropy (Eq. 2), weight γ", { fill: C.blue, "font-size": 12.5, "font-weight": 700 });
    var stu = S("g", null, g); gs.push(stu);
    S("rect", { x: 490, y: 118, width: 430, height: 128, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, stu);
    TX(stu, 508, 144, "STUDENT role — silent thinking", { fill: C.teal, "font-size": 13, "font-weight": 800 });
    var sx = 508;
    ["Q", "<bot>"].forEach(function (tk) {
      var w = 14 + tk.length * 8.2;
      S("rect", { x: sx, y: 158, width: w, height: 28, rx: 6, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, stu);
      TX(stu, sx + 8, 177, tk, { fill: C.ink, "font-size": 12 });
      sx += w + 7;
    });
    for (var i = 0; i < 6; i++) {
      S("circle", { cx: sx + 13, cy: 172, r: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, stu);
      TX(stu, sx + 5, 177, "z" + (i + 1), { fill: C.teal, "font-size": 11, "font-weight": 700 });
      sx += 33;
    }
    TX(stu, 508, 214, "MLP + LayerNorm maps each hidden state to the next thought", { fill: C.sub, "font-size": 12 });
    TX(stu, 508, 234, "L_student: CE on answer given Q, Z (Eq. 3)", { fill: C.teal, "font-size": 12.5, "font-weight": 700 });
    var kd = S("g", null, g); gs.push(kd);
    arrow(kd, 255, 250, 255, 300, C.orange);
    arrow(kd, 705, 300, 705, 250, C.teal);
    S("rect", { x: 200, y: 300, width: 560, height: 56, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, kd);
    TX(kd, 218, 324, "L_KD:  L1 between h_teacher and h_student, ALL layers", { fill: C.orange, "font-size": 13.5, "font-weight": 800 });
    TX(kd, 218, 344, "at the colon token · stop-gradient keeps the teacher fixed", { fill: C.sub, "font-size": 12 });
    var loss = S("g", null, g); gs.push(loss);
    S("rect", { x: 200, y: 388, width: 560, height: 56, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, loss);
    TX(loss, 218, 412, "L = α·L_student + β·L_KD + γ·L_teacher      (α = β = 1)", { fill: C.ink, "font-size": 14.5, "font-weight": 800 });
    TX(loss, 218, 432, "one optimizer pass, one shared model — no multi-stage schedule", { fill: C.sub, "font-size": 12 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("The six vectors are not opaque: they decode back into the written steps.",
    "Figure 6 · case study on the cookie problem: golden CoT vs attended and decoded tokens", function (g) {
    var gs = [];
    var gold = S("g", null, g); gs.push(gold);
    S("rect", { x: 40, y: 118, width: 880, height: 96, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, gold);
    TX(gold, 58, 144, "golden CoT (written)", { fill: C.blue, "font-size": 12.5, "font-weight": 800 });
    var gx = 58;
    ["<<4×5=20>>", "<<1×7=7>>", "<<7+20=27>>", "<<36−27=9>>", "answer: 9"].forEach(function (tk) {
      var w = 14 + tk.length * 8.6;
      S("rect", { x: gx, y: 158, width: w, height: 30, rx: 6, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, gold);
      TX(gold, gx + 8, 178, tk, { fill: C.ink, "font-size": 12.5 });
      gx += w + 9;
    });
    TX(gold, 58, 204, "'For each folder there are 4 boxes of cookies… 36 cookies total, how many are left?'", { fill: C.sub, "font-size": 11.5 });
    var lat = S("g", null, g); gs.push(lat);
    S("rect", { x: 40, y: 232, width: 880, height: 96, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, lat);
    TX(lat, 58, 258, "CODI (six latent thoughts, nothing written)", { fill: C.teal, "font-size": 12.5, "font-weight": 800 });
    var lx = 58;
    ["Q", "<bot>"].forEach(function (tk) {
      var w = 14 + tk.length * 8.2;
      S("rect", { x: lx, y: 272, width: w, height: 30, rx: 6, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, lat);
      TX(lat, lx + 8, 292, tk, { fill: C.ink, "font-size": 12 });
      lx += w + 8;
    });
    for (var i = 0; i < 6; i++) {
      S("circle", { cx: lx + 14, cy: 287, r: 13, fill: i === 1 ? "rgba(45,212,167,0.18)" : "none", stroke: C.teal, "stroke-width": i === 1 ? 3 : 2 }, lat);
      TX(lat, lx + 6, 292, "z" + (i + 1), { fill: C.teal, "font-size": 11, "font-weight": 700 });
      lx += 36;
    }
    var aw = 14 + 12 * 8.2;
    S("rect", { x: lx + 6, y: 272, width: aw, height: 30, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2 }, lat);
    TX(lat, lx + 14, 292, "answer: 9", { fill: C.ink, "font-size": 12 });
    TX(lat, 58, 320, "z2 (highlighted) attends to the tokens '1' and '7' — projected back it decodes to '7', the second intermediate result", { fill: C.sub, "font-size": 12 });
    var dec = S("g", null, g); gs.push(dec);
    S("rect", { x: 40, y: 348, width: 880, height: 84, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, dec);
    TX(dec, 58, 374, "decode the thoughts, compare with the golden intermediate results:", { fill: C.sub, "font-size": 12.5 });
    var stats = [["1 step", "97.1%"], ["2 steps", "83.9%"], ["3 steps", "75.0%"]];
    var stx = 58;
    stats.forEach(function (p) {
      TX(dec, stx, 408, p[1], { fill: C.teal, "font-size": 22, "font-weight": 800 });
      TX(dec, stx + 96, 408, p[0], { fill: C.sub, "font-size": 13 });
      stx += 250;
    });
    var note = S("g", null, g); gs.push(note);
    TX(note, 40, 468, "Interpretability comes free: the latents mirror the arithmetic the model would have written.", { fill: C.ink, "font-size": 14.5, "font-weight": 700 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Every piece is load-bearing: the ablations say so loudly.",
    "Table 2 · GSM8k with GPT-2 (accuracy %): remove any component and accuracy falls", function (g) {
    var gs = [];
    var eq = S("g", null, g); gs.push(eq);
    S("rect", { x: 40, y: 118, width: 880, height: 92, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, eq);
    TX(eq, 58, 146, "L = α·L_student + β·L_KD + γ·L_teacher", { fill: C.ink, "font-size": 14.5, "font-weight": 700 });
    TX(eq, 420, 146, "L_KD = (1/M) Σ_l | sg[h_teacher] − h_student |", { fill: C.sub, "font-size": 13.5, "font-weight": 700 });
    TX(eq, 58, 172, "γ = 1 for GPT-2, 20 for LLaMA-3.2-1b · L1 at the colon token · per-layer normalization by teacher batch std", { fill: C.sub, "font-size": 12 });
    TX(eq, 58, 196, "the last written CoT step is dropped on purpose — keeping it invites shortcut copying", { fill: C.orange, "font-size": 12.5, "font-weight": 700 });
    var bars = S("g", null, g); gs.push(bars);
    var rows = [
      { name: "No-CoT-SFT", v: 19.1, col: C.dim },
      { name: "w/o L1 distillation", v: 24.5, col: C.red },
      { name: "separate static teacher", v: 27.1, col: C.red },
      { name: "w/ CoT last step kept", v: 31.7, col: C.red },
      { name: "w/ multitask student", v: 42.2, col: C.blue },
      { name: "w/o projection MLP", v: 42.5, col: C.blue },
      { name: "CODI (full)", v: 43.7, col: C.teal }
    ];
    rows.forEach(function (r, i) {
      var y = 232 + i * 34;
      TX(bars, 58, y + 17, r.name, { fill: r.col, "font-size": 13 });
      S("rect", { x: 290, y: y + 4, width: Math.max(r.v * 12.6, 4), height: 18, rx: 4, fill: r.col, opacity: 0.85 }, bars);
      TX(bars, 300 + Math.max(r.v * 12.6, 4), y + 18, r.v.toFixed(1), { fill: C.ink, "font-size": 13, "font-weight": 700 });
    });
    var note = S("g", null, g); gs.push(note);
    TX(note, 58, 486, "−19.2 without the L1 loss, −16.6 with a separate teacher: the shared model IS the method.", { fill: C.ink, "font-size": 14.5, "font-weight": 800 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Silence pays: fewer tokens, faster answers, better out-of-domain behavior.",
    "Figure 4 + Table 1 · trained on GSM8k-Aug, evaluated elsewhere (batch = 1, A100)", function (g) {
    var gs = [];
    var eff = S("g", null, g); gs.push(eff);
    S("rect", { x: 40, y: 118, width: 880, height: 118, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, eff);
    TX(eff, 58, 144, "efficiency vs explicit CoT", { fill: C.sub, "font-size": 12.5, "font-weight": 800 });
    var erows = [
      { name: "GSM8k-Aug (compact CoT)", sp: "2.7×", cp: "3.1×", frac: 0.30 },
      { name: "GSM8k-Aug-NL (mean CoT length 65.5)", sp: "5.9×", cp: "8.2×", frac: 0.12 }
    ];
    erows.forEach(function (r, i) {
      var y = 158 + i * 36;
      TX(eff, 58, y + 16, r.name, { fill: C.ink, "font-size": 13 });
      S("rect", { x: 420, y: y + 4, width: 230, height: 16, rx: 4, fill: C.slate }, eff);
      S("rect", { x: 420, y: y + 4, width: 230 * r.frac, height: 16, rx: 4, fill: C.teal }, eff);
      TX(eff, 668, y + 18, r.sp + " faster · " + r.cp + " fewer tokens", { fill: C.teal, "font-size": 12.5, "font-weight": 800 });
    });
    TX(eff, 58, 228, "teal = CODI's 8 reasoning tokens; grey = the written CoT it replaces", { fill: C.dim, "font-size": 11.5 });
    var ood = S("g", null, g); gs.push(ood);
    S("rect", { x: 40, y: 254, width: 880, height: 176, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, ood);
    TX(ood, 58, 280, "SVAMP, GPT-2 (trained on GSM8k-Aug; Table 1)", { fill: C.sub, "font-size": 12.5, "font-weight": 800 });
    var rows = [
      { name: "No-CoT-SFT", v: 16.4, col: C.dim },
      { name: "iCoT", v: 29.4, col: C.violet },
      { name: "Coconut", v: 36.4, col: C.violet },
      { name: "CoT-SFT", v: 41.8, col: C.blue },
      { name: "CODI", v: 42.9, col: C.teal }
    ];
    rows.forEach(function (r, i) {
      var y = 292 + i * 26;
      TX(ood, 58, y + 14, r.name, { fill: r.col, "font-size": 12.5 });
      S("rect", { x: 220, y: y + 2, width: Math.max(r.v * 9, 4), height: 14, rx: 4, fill: r.col, opacity: 0.85 }, ood);
      TX(ood, 230 + Math.max(r.v * 9, 4), y + 14, r.v.toFixed(1), { fill: C.ink, "font-size": 12.5, "font-weight": 700 });
    });
    TX(ood, 680, 310, "CODI beats ALL baselines on", { fill: C.sub, "font-size": 12.5 });
    TX(ood, 680, 332, "SVAMP, GSM-Hard, MultiA", { fill: C.teal, "font-size": 13, "font-weight": 800 });
    TX(ood, 680, 360, "and >20% over Coconut", { fill: C.teal, "font-size": 13, "font-weight": 800 });
    TX(ood, 680, 382, "on both backbones", { fill: C.teal, "font-size": 13, "font-weight": 800 });
    var note = S("g", null, g); gs.push(note);
    TX(note, 40, 468, "No rigid imitation targets → less overfitting → the latents generalize where memorized CoTs do not.", { fill: C.ink, "font-size": 14.5, "font-weight": 700 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("The headline: silent reasoning finally matches spoken reasoning.",
    "Tables 1–3 · GSM8k with GPT-2 (GSM8k-Aug training data)", function (g) {
    var gs = [];
    var head = S("g", null, g); gs.push(head);
    TX(head, 480, 156, "First implicit CoT to match explicit CoT", { fill: C.ink, "font-size": 24, "font-weight": 800, "text-anchor": "middle" });
    TX(head, 480, 186, "one model, one training stage, six silent thoughts", { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
    var tiles = [
      { x: 170, v: "43.7%", lab: "GSM8k accuracy (GPT-2)", sub: "vs 19.1% No-CoT-SFT · 99% of CoT-SFT", col: C.teal },
      { x: 480, v: "3.1×", lab: "reasoning-token compression", sub: "2.7× faster inference", col: C.blue },
      { x: 790, v: "97.1%", lab: "decode match, 1 step", sub: "latents mirror written steps", col: C.violet }
    ];
    tiles.forEach(function (t) {
      var b = S("g", null, g); gs.push(b);
      S("rect", { x: t.x - 135, y: 218, width: 270, height: 130, rx: 12, fill: "none", stroke: t.col, "stroke-width": 2 }, b);
      TX(b, t.x, 282, t.v, { fill: t.col, "font-size": 40, "font-weight": 800, "text-anchor": "middle" });
      TX(b, t.x, 310, t.lab, { fill: C.ink, "font-size": 13, "text-anchor": "middle", "font-weight": 700 });
      TX(b, t.x, 332, t.sub, { fill: C.sub, "font-size": 11.5, "text-anchor": "middle" });
    });
    var bar = S("g", null, g); gs.push(bar);
    TX(bar, 480, 396, "in-domain GSM8k, GPT-2: how far from explicit CoT is silent?", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    S("rect", { x: 230, y: 410, width: 500, height: 22, rx: 6, fill: C.slate }, bar);
    S("rect", { x: 230, y: 410, width: 500 * 0.437, height: 22, rx: 6, fill: C.dim }, bar);
    S("rect", { x: 230, y: 410, width: 500 * 0.437, height: 22, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, bar);
    TX(bar, 236 + 500 * 0.437, 427, "CODI 43.7", { fill: C.teal, "font-size": 13, "font-weight": 800 });
    TX(bar, 230, 456, "0%", { fill: C.dim, "font-size": 11 });
    TX(bar, 730, 456, "100%", { fill: C.dim, "font-size": 11, "text-anchor": "end" });
    var foot = S("g", null, g); gs.push(foot);
    TX(foot, 480, 484, "Coconut surpassed by >20% · iCoT collapses on LLaMA · CODI reaches 90% of CoT-SFT there", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CODI: Compressing Chain-of-Thought into Continuous Space via Self-Distillation", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Shen et al. - EMNLP 2025: one model self-distills CoT into six silent thoughts - 43.7% GSM8k at 3.1x compression", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
