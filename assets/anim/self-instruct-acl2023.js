/* assets/anim/self-instruct-acl2023.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/tree-of-thoughts-neurips2023.js lineage.
 * Usage: <script src="assets/anim/self-instruct-acl2023.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }
  /* rounded chip with centered text; returns the chip rect */
  function chip(g, x, y, w, h, fill, stroke, label, lsize, lcol) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: fill, stroke: stroke || C.line }, g);
    TX(g, x + w / 2, y + h / 2 + (lsize || 14) * 0.36, label, {
      "font-size": lsize || 14, fill: lcol || C.ink, "text-anchor": "middle", "font-weight": 700
    });
    return r;
  }

  /* ================= scene 1 — seed the pool with 175 handwritten tasks ================= */
  step(
    "Everything starts with 175 handwritten seed instructions — the ONLY human writing in the whole pipeline. Twelve seeds are classification tasks (pick a label), nineteen are open-generation tasks (free-form input–output). GPT-3 will grow this pool from there.",
    "Seed the pool: 175 handwritten tasks — 12 classification · 19 open generation",
    function (g) {
      TX(g, 60, 126, "STEP 0 — WRITE THE SEEDS BY HAND", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var seeds = [
        "Write a sentence that describes a person's feeling.",
        "Suggest a topic about art, then describe it in one line.",
        "Classify this review as positive or negative.",
        "Come up with a yes/no question about geography."
      ];
      var sch = [];
      for (var i = 0; i < seeds.length; i++)
        sch.push(chip(g, 60, 140 + i * 40, 470, 32, "#16202b", C.line, seeds[i], 12.5, C.ink));
      arrow(g, 540, 218, 588, 218, C.teal);
      /* pool panel with 175 dots */
      S("rect", { x: 596, y: 128, width: 300, height: 216, rx: 10, fill: "#121a24", stroke: C.teal }, g);
      TX(g, 746, 152, "TASK POOL", { "font-size": 14, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      var dots = [];
      for (i = 0; i < 175; i++) {
        var col = i % 25, row = Math.floor(i / 25);
        dots.push(dot(g, 620 + col * 10.5, 172 + row * 9.4, 2.4, i < 12 ? C.orange : C.teal));
      }
      TX(g, 746, 330, "175 dots = 175 seeds (orange = classification)", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      var n1 = TX(g, 60, 372, "Only the seed pool is human-written — every token after this", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, 60, 394, "point is proposed by the model itself. That is the bootstrap.", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "handwritten seed instructions" },
        { x: 480, c: C.orange, label: "classification seed tasks" },
        { x: 780, c: C.blue, label: "open-generation seed tasks" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < sch.length; i++) sch[i].setAttribute("opacity", clamp(e * 3 - i * 0.3, 0, 1) * 0.8 + 0.2);
          for (i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", clamp(e * 2 - (i / 175) * 0.9, 0, 1) * 0.85 + 0.15);
          n1.setAttribute("opacity", clamp(e * 2.2 - 1.5, 0, 1));
          n2.setAttribute("opacity", clamp(e * 2.2 - 1.8, 0, 1));
          ctr.set([e > 0.5 ? "175" : "—", e > 0.72 ? "12" : "—", e > 0.88 ? "19" : "—"]);
        }
      };
    });

  /* ================= scene 2 — the generation loop ================= */
  step(
    "The loop: sample 8 pool exemplars — 6 human-written plus the 2 that passed most recently — pack them into a prompt, and ask GPT-3 to propose a NEW instruction. Everything that survives the filters goes back into the pool, so later rounds build on the model's own output.",
    "Loop: sample 8 (6 human + 2 generated) → GPT-3 proposes → survivors join the pool",
    function (g) {
      TX(g, 60, 126, "ONE ROUND OF BOOTSTRAPPING", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      S("rect", { x: 60, y: 140, width: 240, height: 190, rx: 10, fill: "#121a24", stroke: C.line }, g);
      TX(g, 180, 164, "TASK POOL", { "font-size": 13.5, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      var pd = [];
      for (var i = 0; i < 60; i++) pd.push(dot(g, 84 + (i % 10) * 21, 186 + Math.floor(i / 10) * 20, 3, i < 6 ? C.orange : C.teal));
      var samp = TX(g, 180, 322, "orange dots = the sampled 8", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      arrow(g, 308, 230, 356, 230, C.teal);
      chip(g, 360, 156, 260, 40, "#12233b", C.blue, "sample 8 exemplars", 14, C.ink);
      chip(g, 360, 206, 260, 34, "#16202b", C.line, "6 human-written", 13, C.ink);
      chip(g, 360, 248, 260, 34, "#122a24", C.teal, "2 model-generated", 13, C.ink);
      arrow(g, 628, 230, 676, 230, C.teal);
      chip(g, 680, 156, 236, 52, "#241d12", C.orange, "GPT-3 175B", 16, C.ink);
      TX(g, 798, 228, "“Propose a new instruction”", { "font-size": 13, "text-anchor": "middle", fill: C.orange });
      arrow(g, 798, 244, 798, 274, C.teal);
      var newI = chip(g, 680, 278, 236, 52, "#122a24", C.teal, "NEW INSTRUCTION Iₜ", 14.5, C.ink);
      var loopA = arrow(g, 680, 304, 340, 366, C.teal, "6 5");
      var loopB = arrow(g, 340, 366, 180, 338, C.teal, "6 5");
      var loopTx = TX(g, 430, 388, "survivors of the filters re-enter the pool → next round samples them", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "exemplars per prompt" },
        { x: 480, c: C.orange, label: "human-written in each sample" },
        { x: 780, c: C.teal, label: "model-generated in each sample" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < pd.length; i++) pd[i].setAttribute("opacity", clamp(e * 3 - i * 0.02, 0, 1) * 0.8 + 0.2);
          samp.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
          loopA[0].setAttribute("opacity", clamp(e * 2.2 - 1.4, 0, 1));
          loopA[1].setAttribute("opacity", clamp(e * 2.2 - 1.7, 0, 1));
          loopB[0].setAttribute("opacity", clamp(e * 2.2 - 1.5, 0, 1));
          loopB[1].setAttribute("opacity", clamp(e * 2.2 - 1.8, 0, 1));
          loopTx.setAttribute("opacity", clamp(e * 2.2 - 1.9, 0, 1));
          ctr.set([e > 0.4 ? "8" : "—", e > 0.65 ? "6" : "—", e > 0.85 ? "2" : "—"]);
        }
      };
    });

  /* ================= scene 3 — classification branching ================= */
  step(
    "Each new instruction is auto-classified: is it a classification task or open-ended? Classification instructions get two of the 12 candidate classes as (positive, negative) label pairs. Open-ended ones are completed two ways — output-first writes input then output; input-first writes only the input and lets the model answer it.",
    "Branch: classification → 2 of 12 classes; open-ended → input-first or output-first",
    function (g) {
      TX(g, 480, 126, "GPT-3 SELF-CHECKS THE NEW INSTRUCTION", { "font-size": 14, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
      chip(g, 330, 138, 300, 36, "#241d12", C.orange, "“Does it need a class label?”", 13.5, C.ink);
      arrow(g, 400, 180, 260, 222, C.teal);
      arrow(g, 560, 180, 700, 222, C.teal);
      /* left: classification */
      var pl = S("rect", { x: 60, y: 228, width: 400, height: 178, rx: 10, fill: "#121a24", stroke: C.line }, g);
      TX(g, 80, 254, "CLASSIFICATION  (12 candidate classes)", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      var l1 = TX(g, 80, 282, "“Come up with a yes/no question.”", { "font-size": 13.5, fill: C.ink });
      var l2 = TX(g, 80, 310, "→ positive class: “Yes”", { "font-size": 13.5, fill: C.teal });
      var l3 = TX(g, 80, 334, "→ negative class: “No”", { "font-size": 13.5, fill: C.red });
      var l4 = TX(g, 80, 368, "instance = (instruction, + label, − label)", { "font-size": 12.5, fill: C.dim });
      /* right: open-ended */
      var pr = S("rect", { x: 500, y: 228, width: 400, height: 178, rx: 10, fill: "#121a24", stroke: C.line }, g);
      TX(g, 520, 254, "OPEN-ENDED  (19 non-classification)", { "font-size": 13, fill: C.blue, "font-weight": 700 });
      var r1 = TX(g, 520, 282, "output-first: instruction → input → output", { "font-size": 13, fill: C.ink });
      var r2 = TX(g, 520, 304, "“Write a tip.” → “Water plants.” → “Why.”", { "font-size": 12, fill: C.sub });
      var r3 = TX(g, 520, 332, "input-first: instruction → input → model answers", { "font-size": 13, fill: C.ink });
      var r4 = TX(g, 520, 354, "“Rewrite politely.” → raw text → polished text", { "font-size": 12, fill: C.sub });
      var r5 = TX(g, 520, 382, "35,878 final instances have an EMPTY input", { "font-size": 12.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "classification classes to pick from" },
        { x: 480, c: C.blue, label: "open-generation completions" },
        { x: 780, c: C.teal, label: "instances with empty input" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          pl.setAttribute("opacity", clamp(e * 2.6 - 0.3, 0, 1) * 0.4 + 0.6);
          l1.setAttribute("opacity", clamp(e * 2.6 - 0.7, 0, 1));
          l2.setAttribute("opacity", clamp(e * 2.6 - 1.0, 0, 1));
          l3.setAttribute("opacity", clamp(e * 2.6 - 1.2, 0, 1));
          l4.setAttribute("opacity", clamp(e * 2.6 - 1.5, 0, 1));
          pr.setAttribute("opacity", clamp(e * 2.6 - 0.6, 0, 1) * 0.4 + 0.6);
          r1.setAttribute("opacity", clamp(e * 2.6 - 1.0, 0, 1));
          r2.setAttribute("opacity", clamp(e * 2.6 - 1.2, 0, 1));
          r3.setAttribute("opacity", clamp(e * 2.6 - 1.4, 0, 1));
          r4.setAttribute("opacity", clamp(e * 2.6 - 1.6, 0, 1));
          r5.setAttribute("opacity", clamp(e * 2.6 - 1.9, 0, 1));
          ctr.set([e > 0.5 ? "12" : "—", e > 0.72 ? "2" : "—", e > 0.9 ? "35,878" : "—"]);
        }
      };
    });

  /* ================= scene 4 — the filtering gates ================= */
  step(
    "Raw generations are noisy, so every candidate passes four gates: ROUGE-L overlap with the ENTIRE existing pool must stay below 0.7 (diversity), a keyword list removes inappropriate content, exact duplicates are dropped, and heuristics reject instructions that are too short or do not start with a verb.",
    "Gates: ROUGE-L < 0.7 vs the whole pool · keywords · exact dedup · heuristics",
    function (g) {
      TX(g, 60, 126, "FILTER EVERY CANDIDATE BEFORE IT ENTERS THE POOL", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var gates = [
        { t: "DIVERSITY", d: "max ROUGE-L vs whole pool", c: "< 0.7", col: C.teal },
        { t: "SAFETY", d: "keyword list of bad content", c: "no hits", col: C.orange },
        { t: "DEDUP", d: "exact duplicate instructions", c: "drop", col: C.blue },
        { t: "HEURISTICS", d: "length ≥ 6 words · starts with verb", c: "keep", col: C.teal }
      ];
      var gch = [], i;
      for (i = 0; i < 4; i++) {
        var y = 148 + i * 56;
        gch.push(S("rect", { x: 60, y: y, width: 560, height: 44, rx: 9, fill: "#121a24", stroke: gates[i].col }, g));
        TX(g, 80, y + 28, gates[i].t, { "font-size": 14, "font-weight": 800, fill: gates[i].col });
        TX(g, 200, y + 28, gates[i].d, { "font-size": 13.5, fill: C.sub });
        TX(g, 520, y + 28, gates[i].c, { "font-size": 13.5, "font-weight": 700, fill: gates[i].col, "text-anchor": "end" });
      }
      /* right side: funnel outcome */
      TX(g, 680, 140, "100 raw candidates", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      S("polygon", { points: "620,152 740,152 706,240 654,240", fill: "#16202b", stroke: C.line }, g);
      var passed = chip(g, 680, 262, 160, 36, "#122a24", C.teal, "keep → pool", 14, C.ink);
      var rejected = chip(g, 680, 316, 160, 36, "#2a1220", C.red, "drop", 14, C.ink);
      arrow(g, 680, 244, 680, 258, C.teal);
      arrow(g, 720, 244, 720, 312, C.red, "5 4");
      var note = TX(g, 60, 396, "diversity is measured against ALL earlier instructions — the gate tightens as the pool grows", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ROUGE-L diversity threshold (<)" },
        { x: 480, c: C.blue, label: "filter stages" },
        { x: 780, c: C.red, label: "outcome for duplicates" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < gch.length; i++) gch[i].setAttribute("opacity", clamp(e * 2.8 - i * 0.3, 0, 1) * 0.8 + 0.2);
          passed.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
          rejected.setAttribute("opacity", clamp(e * 2.4 - 1.5, 0, 1));
          note.setAttribute("opacity", clamp(e * 2.4 - 2.0, 0, 1));
          ctr.set([e > 0.45 ? "0.7" : "—", e > 0.7 ? "4" : "—", e > 0.9 ? "drop" : "—"]);
        }
      };
    });

  /* ================= scene 5 — the dataset grows ================= */
  step(
    "Iterate the loop and the corpus snowballs: from 175 seeds to 52,445 instructions and 82,439 input–output instances, with 35,878 instances needing no input at all. Finetuning GPT-3 on this data is pure supervised learning — the prompt tokens get zero loss weight.",
    "From 175 seeds to 52,445 instructions · 82,439 instances · pure supervised finetuning",
    function (g) {
      TX(g, 60, 126, "THE CORPUS SNOWBALLS", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      /* growth bars: iterations 1..~7 */
      var base = 356;
      var iters = ["1", "2", "3", "4", "5", "6", "7"];
      var vals = [0.9, 3, 8, 17, 30, 43, 52.4]; /* thousands, illustrative shape → final exact */
      var bars = [], vl = [], i;
      for (i = 0; i < 7; i++) {
        var x0 = 80 + i * 80;
        var h = vals[i] / 52.4 * 190;
        bars.push(S("rect", { x: x0, y: base, width: 56, height: 0, rx: 3, fill: i === 6 ? C.teal : C.gray }, g));
        vl.push(TX(g, x0 + 28, base - h - 8, i === 6 ? "52,445" : "…", {
          "font-size": 12, "text-anchor": "middle", fill: i === 6 ? C.teal : C.dim, "font-weight": 700
        }));
        TX(g, x0 + 28, base + 22, iters[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      }
      TX(g, 340, base + 44, "iterations of the loop →  ·  pool grows each round (shape illustrative; final exact)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 60, y1: base, x2: 630, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 660, 150, "FINETUNING SETUP", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
      var f1 = TX(g, 660, 176, "prompt tokens: loss weight 0", { "font-size": 13.5, fill: C.ink });
      var f2 = TX(g, 660, 200, "answer tokens: plain LM loss", { "font-size": 13.5, fill: C.ink });
      var f3 = TX(g, 660, 224, "2 epochs · mixed templates", { "font-size": 13.5, fill: C.ink });
      var f4 = TX(g, 660, 260, "avg instruction: 15.9 words", { "font-size": 13.5, fill: C.sub });
      var f5 = TX(g, 660, 284, "avg answer: 40.4 words", { "font-size": 13.5, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "instructions after filtering" },
        { x: 480, c: C.blue, label: "input–output instances" },
        { x: 780, c: C.orange, label: "instances with empty input" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 7; i++) {
            var e2 = ease(clamp(t * 1.6 - i * 0.08, 0, 1));
            var h = vals[i] / 52.4 * 190 * e2;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vl[i].setAttribute("opacity", clamp(t * 1.6 - i * 0.08 - 0.7, 0, 1));
          }
          f1.setAttribute("opacity", clamp(e * 2.2 - 1.0, 0, 1));
          f2.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
          f3.setAttribute("opacity", clamp(e * 2.2 - 1.4, 0, 1));
          f4.setAttribute("opacity", clamp(e * 2.2 - 1.7, 0, 1));
          f5.setAttribute("opacity", clamp(e * 2.2 - 1.9, 0, 1));
          ctr.set([e > 0.5 ? "52,445" : "—", e > 0.72 ? "82,439" : "—", e > 0.9 ? "35,878" : "—"]);
        }
      };
    });

  /* ================= scene 6 — headline: SuperNI zero-shot ROUGE-L ================= */
  step(
    "Headline result (Table 3): zero-shot on SuperNI, GPT-3 scores 6.8 ROUGE-L; finetuning on just the self-generated data lifts it to 39.9 — nearly matching InstructGPT-001 at 40.8, which was trained on human demonstrations and private user data.",
    "Headline: SuperNI zero-shot ROUGE-L 6.8 → 39.9 vs InstructGPT-001 at 40.8",
    function (g) {
      TX(g, 60, 126, "SUPERNI ZERO-SHOT ROUGE-L  (Table 3)", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      TX(g, 560, 126, "gray = human-labeled or baseline · teal = Self-Instruct data", { "font-size": 13.5, fill: C.sub });
      var base = 340;
      var data = [
        { v: 6.8, c: C.gray, l1: "GPT-3", l2: "zero-shot" },
        { v: 33.1, c: C.gray, l1: "T0", l2: "zero-shot" },
        { v: 39.9, c: C.teal, l1: "GPT-3 +", l2: "Self-Instruct" },
        { v: 40.8, c: C.blue, l1: "InstructGPT", l2: "-001 (13k demos)" },
        { v: 46.0, c: C.gray, l1: "Tk-Instruct", l2: "zero-shot" },
        { v: 51.6, c: C.teal, l1: "SelfInst +", l2: "SuperNI" }
      ];
      var bars = [], vlabs = [], i;
      for (i = 0; i < 6; i++) {
        var x0 = 80 + i * 128;
        var h = data[i].v / 55 * 180;
        bars.push(S("rect", { x: x0, y: base, width: 66, height: 0, rx: 3, fill: data[i].c }, g));
        vlabs.push(TX(g, x0 + 33, base - h - 10, data[i].v.toFixed(1), {
          "font-size": 16, "text-anchor": "middle",
          fill: data[i].c === C.gray ? C.sub : data[i].c === C.blue ? C.blue : C.teal, "font-weight": 800
        }));
        TX(g, x0 + 33, base + 22, data[i].l1, { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
        TX(g, x0 + 33, base + 36, data[i].l2, { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      }
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var n1 = TX(g, 60, 400, "5× base GPT-3 with NO human task labels · human eval: within 5% of InstructGPT-001 on 25 tasks", { "font-size": 15, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "SuperNI ROUGE-L, Self-Instruct" },
        { x: 480, c: C.blue, label: "InstructGPT-001 (human demos)" },
        { x: 780, c: C.orange, label: "best combo with SuperNI data" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 6; i++) {
            var e2 = ease(clamp(t * 1.8 - i * 0.1, 0, 1));
            var h = data[i].v / 55 * 180 * e2;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vlabs[i].setAttribute("opacity", clamp(t * 1.8 - i * 0.1 - 0.7, 0, 1));
          }
          n1.setAttribute("opacity", clamp(e * 2.2 - 1.6, 0, 1));
          ctr.set([e > 0.5 ? "39.9" : "—", e > 0.72 ? "40.8" : "—", e > 0.9 ? "51.6" : "—"]);
        }
      };
    });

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
    TX(svg, 40, 54, "SELF-INSTRUCT: BOOTSTRAP YOUR OWN INSTRUCTION DATA", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "175 handwritten seeds → GPT-3 generates 52,445 instructions → zero-shot SuperNI 6.8 → 39.9", { "font-size": 16, fill: C.sub });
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