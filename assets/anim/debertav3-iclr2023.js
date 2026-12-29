/* debertav3-iclr2023 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/fedavg-convergence-iclr2020.js.
 * Usage: <script src="assets/anim/debertav3-iclr2023.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 — the problem: two ways to share, both flawed ============ */
  step("Step 1 - The problem (Section 3): DeBERTaV3 wants ELECTRA-style replaced token detection (RTD): a small generator proposes replacements for masked tokens, a discriminator flags them. Both roles need one vocabulary, so how should they share the word-embedding table? ES shares it directly - one backward pass of L_MLM + lambda*L_RTD. NES splits it into two tables updated sequentially. Each fails in a different way, and this paper's GDES is the middle path.",
    "ES: gradients collide · NES: tables drift · GDES: stop-gradient + zero-init delta",
    function (g) {
      var a = [];
      function card(x, head, color, lines) {
        a.push(S("rect", { x: x, y: 124, width: 264, height: 176, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 18, 152, head, { "font-size": 12.5, "font-weight": 800, fill: color, opacity: 0 }));
        for (var i = 0; i < lines.length; i++) {
          a.push(TX(g, x + 18, 182 + i * 26, lines[i], { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        }
      }
      card(55, "OPTION 1: ES - SHARE IT", C.orange, [
        "one table E, one joint",
        "backward pass. MLM and",
        "RTD gradients collide:",
        "a tug-of-war that makes",
        "pre-training unstable"
      ]);
      card(348, "OPTION 2: NES - SPLIT", C.blue, [
        "separate E_G and E_D,",
        "updated one after the",
        "other. Stable and fast,",
        "but the tables drift",
        "apart: cosine 0.45 vs 0.02"
      ]);
      card(641, "THIS PAPER: GDES", C.teal, [
        "E_D = sg(E_G) + E_Delta.",
        "The discriminator borrows",
        "the generator's embeddings;",
        "RTD gradients train only",
        "a zero-init delta E_Delta"
      ]);
      a.push(TX(g, 55, 342, "RTD pre-training = two networks (generator + discriminator) that must speak one vocabulary.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 366, "Open question: can they share embeddings without the two objectives fighting?", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "colliding gradients" },
        { x: 480, c: C.blue, label: "drifting embedding tables" },
        { x: 760, c: C.teal, label: "stop-gradient + delta" }
      ]);
      cnt.set(["ES", "NES", "GDES"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 2 — RTD pre-training mechanism ============ */
  step("Step 2 - RTD pre-training (Section 2.3): 15% of tokens are masked; the generator (trained with MLM) samples replacements; the discriminator's input keeps every other token and must flag each position real (1) or replaced (0). Every token is a labeled example, so one batch carries far more signal than MLM-only training. Joint objective: L = L_MLM + lambda*L_RTD with lambda = 50.",
    "generator proposes · discriminator detects · every token is a training signal",
    function (g) {
      var a = [], arrow = arrowFn(a);
      var words = ["the", "cat", "sat", "on", "the", "mat"];
      var x0 = 60, dx = 105, i;
      function row(y, label, toks, colors) {
        a.push(TX(g, x0, y - 12, label, { "font-size": 13, fill: C.dim, opacity: 0 }));
        for (i = 0; i < 6; i++) {
          a.push(S("rect", { x: x0 + i * dx, y: y, width: 92, height: 36, rx: 8, fill: "rgba(61,73,86,0.25)", stroke: C.line, opacity: 0 }, g));
          a.push(TX(g, x0 + i * dx + 46, y + 24, toks[i], { "font-size": 15, "text-anchor": "middle", fill: colors[i], opacity: 0 }));
        }
      }
      row(132, "original sentence X", words, [C.sub, C.ink, C.sub, C.sub, C.sub, C.sub]);
      row(220, "generator input X~G  (15% masked)", ["the", "[MASK]", "sat", "on", "the", "mat"], [C.sub, C.orange, C.sub, C.sub, C.sub, C.sub]);
      row(308, "discriminator input X~D", ["the", "dog", "sat", "on", "the", "mat"], [C.sub, C.red, C.sub, C.sub, C.sub, C.sub]);
      var flags = ["1", "0", "1", "1", "1", "1"];
      for (i = 0; i < 6; i++) {
        a.push(TX(g, x0 + i * dx + 46, 384, flags[i], { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: flags[i] === "0" ? C.red : C.teal, opacity: 0 }));
      }
      a.push(TX(g, 660, 384, "1 = real · 0 = replaced", { "font-size": 12, fill: C.dim, opacity: 0 }));
      arrow(300, 172, 300, 214, C.orange, g);
      a.push(TX(g, 312, 197, "mask 15%", { "font-size": 12.5, fill: C.orange, opacity: 0 }));
      arrow(300, 260, 300, 302, C.teal, g);
      a.push(TX(g, 312, 285, "generator samples fill in", { "font-size": 12.5, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 700, y: 140, width: 220, height: 160, rx: 10, fill: "rgba(45,212,167,0.04)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 718, 168, "JOINT OBJECTIVE", { "font-size": 12.5, "font-weight": 800, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 718, 198, "L = L_MLM + lambda L_RTD", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 718, 226, "lambda = 50", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 718, 254, "generator: same width,", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 718, 274, "half the depth", { "font-size": 13, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, big: 0, label: "tokens masked for the generator" },
        { x: 480, c: C.teal, label: "of tokens give RTD signal" },
        { x: 760, c: C.blue, label: "RTD loss weight lambda" }
      ]);
      cnt.set(["15%", "all", "50"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 3 — the tug-of-war under ES ============ */
  step("Step 3 - Why ES fails: the tug-of-war (Section 3.2). The MLM gradient pulls the replaced token's embedding toward the original word: the generator should recover it. The RTD gradient (weight lambda=50) pushes the same pair apart: the discriminator should flag it. The shared table receives g_E = dL_MLM/dE + lambda dL_RTD/dE in one backward pass: two opposite pulls on one parameter. Result: pre-training is unstable and the embeddings end up neither fish nor fowl (cosine similarity 0.02, Table 1).",
    "one table · two losses · opposite pulls = tug-of-war",
    function (g) {
      var a = [], arrow = arrowFn(a);
      a.push(S("rect", { x: 240, y: 140, width: 130, height: 48, rx: 10, fill: "rgba(61,73,86,0.25)", stroke: C.line, opacity: 0 }, g));
      a.push(TX(g, 305, 170, "cat", { "font-size": 18, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 }));
      a.push(S("rect", { x: 590, y: 140, width: 130, height: 48, rx: 10, fill: "rgba(61,73,86,0.25)", stroke: C.line, opacity: 0 }, g));
      a.push(TX(g, 655, 170, "dog", { "font-size": 18, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 }));
      arrow(580, 155, 380, 155, C.teal, g);
      a.push(TX(g, 480, 138, "MLM: pull 'dog' toward 'cat'", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 }));
      arrow(380, 175, 580, 175, C.red, g);
      a.push(TX(g, 480, 204, "RTD × λ: push them apart", { "font-size": 13, "text-anchor": "middle", fill: C.red, opacity: 0 }));
      a.push(S("rect", { x: 380, y: 260, width: 200, height: 56, rx: 10, fill: "rgba(61,73,86,0.3)", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 480, 293, "shared table E", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 }));
      arrow(305, 190, 420, 258, C.sub, g);
      arrow(655, 190, 540, 258, C.sub, g);
      a.push(TX(g, 480, 360, "g_E = ∂L_MLM/∂E + λ ∂L_RTD/∂E", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 }));
      a.push(TX(g, 480, 390, "One backward pass, two opposite gradients.", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "shared embedding table" },
        { x: 480, c: C.red, label: "colliding loss gradients" },
        { x: 760, c: C.teal, label: "harmony — the tug-of-war" }
      ]);
      cnt.set(["1", "2", "0"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 4 — GDES: stop-gradient + zero-init delta ============ */
  step("Step 4 - The fix: GDES (Section 3.3). Re-parameterize the discriminator's embedding as E_D = sg(E_G) + E_Δ: the stop-gradient blocks RTD gradients from touching E_G, so MLM alone updates E_G, while RTD trains only the zero-initialized residual E_Δ. The discriminator always sees fresh generator semantics. After training, fold the delta in: E_D = E_G + E_Δ. Table 1: GDES keeps discriminator similarity at 0.29 vs NES's 0.02.",
    "sg blocks the fight · E_Δ absorbs RTD gradients · delta folds in after training",
    function (g) {
      var a = [], arrow = arrowFn(a);
      a.push(S("rect", { x: 60, y: 140, width: 200, height: 48, rx: 8, fill: "rgba(45,212,167,0.1)", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 160, 170, "L_MLM — generator", { "font-size": 14, "text-anchor": "middle", fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 240, width: 200, height: 48, rx: 8, fill: "rgba(244,88,122,0.1)", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 160, 270, "λL_RTD — discriminator", { "font-size": 14, "text-anchor": "middle", fill: C.red, opacity: 0 }));
      a.push(S("rect", { x: 360, y: 140, width: 240, height: 64, rx: 10, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 480, 165, "E_G", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.blue, opacity: 0 }));
      a.push(TX(g, 480, 190, "updated by MLM only", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 360, y: 260, width: 240, height: 64, rx: 10, fill: "rgba(245,166,35,0.08)", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 480, 285, "E_Δ", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.orange, opacity: 0 }));
      a.push(TX(g, 480, 310, "init 0, updated by RTD only", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      arrow(264, 164, 356, 168, C.teal, g);
      arrow(264, 264, 356, 288, C.red, g);
      a.push(S("line", { x1: 266, y1: 256, x2: 392, y2: 210, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5,4", opacity: 0 }, g));
      a.push(TX(g, 335, 226, "✗", { "font-size": 19, "font-weight": 800, "text-anchor": "middle", fill: C.red, opacity: 0 }));
      a.push(TX(g, 335, 248, "blocked by sg", { "font-size": 11.5, "text-anchor": "middle", fill: C.red, opacity: 0 }));
      a.push(S("rect", { x: 680, y: 180, width: 230, height: 84, rx: 10, fill: "rgba(45,212,167,0.1)", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 795, 208, "E_D", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 }));
      a.push(TX(g, 795, 233, "sg(E_G) + E_Δ", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 }));
      a.push(TX(g, 795, 255, "(what D sees)", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      arrow(604, 172, 676, 205, C.blue, g);
      arrow(604, 292, 676, 245, C.orange, g);
      a.push(TX(g, 60, 370, "Each iteration: MLM updates E_G and θ_G; RTD updates θ_D and E_Δ only.", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 396, "After training, fold in: E_D = E_G + E_Δ is saved for fine-tuning.", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "GDES E_G similarity (Table 1)" },
        { x: 480, c: C.orange, label: "GDES E_D — NES falls to 0.02" },
        { x: 760, c: C.teal, label: "delta E_Δ starts at zero" }
      ]);
      cnt.set(["0.45", "0.29", "0"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 5 — evidence: convergence + fine-tuning ============ */
  step("Step 5 - The evidence (Figure 2, Tables 1-2). The generator's MLM loss falls as fast as NES and clearly faster than ES: the embedding conflict was the bottleneck, not capacity. After fine-tuning, GDES wins both tasks: MNLI-m 89.3 vs 88.8 (ES) and 88.3 (NES); SQuAD v2.0 F1 87.2 vs 86.3 and 85.3. Per-step compute is identical to both baselines - only the gradient routing changed.",
    "faster than ES, as good as NES, better downstream",
    function (g) {
      var a = [];
      a.push(TX(g, 60, 118, "generator MLM loss — Figure 2", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 130, width: 420, height: 270, rx: 10, fill: "rgba(90,167,240,0.03)", stroke: C.line, opacity: 0 }, g));
      a.push(S("line", { x1: 100, y1: 375, x2: 455, y2: 375, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: 100, y1: 375, x2: 100, y2: 150, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 445, 396, "steps", { "font-size": 12, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 78, 158, "loss", { "font-size": 12, fill: C.dim, opacity: 0 }));
      var curves = [
        { c: C.orange, end: 310, lab: "ES" },
        { c: C.blue, end: 335, lab: "NES" },
        { c: C.teal, end: 352, lab: "GDES" }
      ];
      for (var ci = 0; ci < curves.length; ci++) {
        var cv = curves[ci], pts = "";
        for (var j = 0; j <= 20; j++) {
          var t = j / 20;
          var px = 100 + 350 * t, py = 162 + (cv.end - 162) * Math.pow(t, 0.6);
          pts += (j ? " " : "") + px + "," + py;
        }
        a.push(S("polyline", { points: pts, fill: "none", stroke: cv.c, "stroke-width": 2.5, opacity: 0 }, g));
        a.push(TX(g, 320, 165 + ci * 24, cv.lab, { "font-size": 13, "font-weight": 700, fill: cv.c, opacity: 0 }));
      }
      a.push(TX(g, 520, 140, "Fine-tuning, base models (Table 2)", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 520, 176, "ES     MNLI-m 88.8  ·  SQuAD F1 86.3", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 520, 206, "NES    MNLI-m 88.3  ·  SQuAD F1 85.3", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 520, 236, "GDES   MNLI-m 89.3  ·  SQuAD F1 87.2", { "font-size": 14.5, "font-weight": 700, fill: C.teal, opacity: 0 }));
      a.push(S("line", { x1: 520, y1: 262, x2: 900, y2: 262, stroke: C.line, opacity: 0 }, g));
      a.push(TX(g, 520, 294, "Embedding similarity (Table 1):", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 520, 322, "NES:  E_D drifts down to 0.02", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 520, 348, "GDES: E_D stays at 0.29", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 170, c: C.orange, label: "converges like NES, not ES" },
        { x: 480, c: C.teal, label: "best MNLI-m (Table 2)" },
        { x: 790, c: C.blue, label: "E_D similarity vs NES's 0.02" }
      ]);
      cnt.set(["fast", "89.3", "0.29"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 6 — headline results ============ */
  step("Step 6 - The headline (Tables 3-6). DeBERTaV3Large scores 91.37 on GLUE: +1.37 over DeBERTaLarge, +1.91 over ELECTRA-large, with +4.8 on CoLA and +4.4 on RTE. It wins all six task families (Table 4) - RACE-m +2.4, SWAG +2.6. The recipe scales down without distillation: xsmall with a 22M backbone beats RoBERTa-base (86M). Multilingually, mDeBERTaV3 gains +3.6 on zero-shot XNLI across 15 languages.",
    "91.37 GLUE · +3.6 XNLI zero-shot · small models win without distillation",
    function (g) {
      var a = [];
      a.push(TX(g, 60, 125, "GLUE dev average (Table 3)", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
      var bars = [
        { y: 145, w: 131, c: C.grey, lab: "ELECTRA-large", v: "89.46" },
        { y: 185, w: 180, c: C.blue, lab: "DeBERTa-large", v: "90.00" },
        { y: 225, w: 303, c: C.teal, lab: "DeBERTaV3-large", v: "91.37" }
      ];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        a.push(TX(g, 220, b.y + 18, b.lab, { "font-size": 13.5, "text-anchor": "end", fill: C.sub, opacity: 0 }));
        a.push(S("rect", { x: 232, y: b.y, width: b.w, height: 26, rx: 5, fill: b.c, opacity: 0 }, g));
        a.push(TX(g, 242 + b.w, b.y + 18, b.v, { "font-size": 14, "font-weight": 700, fill: b.c, opacity: 0 }));
      }
      a.push(TX(g, 640, 148, "+1.37 over DeBERTaLarge", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 640, 176, "+1.91 over ELECTRA-large", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 640, 204, "CoLA +4.8 · RTE +4.4", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 640, 232, "Wins all 6 task families (Table 4):", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 640, 256, "RACE-m +2.4 · SWAG +2.6", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 300, "The recipe scales down — no distillation needed:", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 60, 328, "DeBERTaV3-xsmall: 22M backbone beats RoBERTa-base's 86M", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 352, "(MNLI-m 88.1 vs 87.6, SQuAD EM 82.0 vs 80.5)", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 376, "mDeBERTaV3-base: +3.6 on zero-shot XNLI, 15 languages", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, fs: 36, label: "GLUE average, DeBERTaV3Large" },
        { x: 480, c: C.teal, label: "XNLI zero-shot average gain" },
        { x: 760, c: C.blue, label: "xsmall SQuAD EM (vs 80.5)" }
      ]);
      cnt.set(["91.37", "+3.6", "82.0"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DeBERTaV3: sharing embeddings without the tug-of-war", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Pengcheng He, Jianfeng Gao, Weizhu Chen (Microsoft) · ICLR 2023", { "font-size": 17, fill: C.sub });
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