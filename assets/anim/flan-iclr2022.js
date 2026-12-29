/* assets/anim/flan-iclr2022.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/tree-of-thoughts-neurips2023.js lineage.
 * Usage: <script src="assets/anim/flan-iclr2022.js"></script>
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

  /* ================= scene 1 — setup: a pretrained LM needs unlocking ================= */
  step(
    "Setup: LaMDA-PT, a 137B-parameter pretrained language model. It already stores vast knowledge — but every new task still needs hand-written prompts or few-shot exemplars to unlock it. FLAN's question: can instruction finetuning remove that step?",
    "Setup: LaMDA-PT 137B pretrained — can instructions unlock unseen tasks with zero examples?",
    function (g) {
      TX(g, 60, 126, "THE SETUP", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      chip(g, 60, 140, 310, 40, "#12233b", C.blue, "LaMDA-PT — 137B parameters", 16, C.ink);
      TX(g, 392, 166, "a pretrained LM, used unmodified in architecture", { "font-size": 14, fill: C.sub });
      var p1 = TX(g, 60, 224, "THE PROBLEM", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var a1 = TX(g, 60, 252, "A 137B model already knows a lot about language —", { "font-size": 16, fill: C.ink });
      var a2 = TX(g, 60, 276, "but each new task needs bespoke prompts or few-shot", { "font-size": 16, fill: C.ink });
      var a3 = TX(g, 60, 300, "exemplars, hand-written per dataset, to unlock it.", { "font-size": 16, fill: C.ink });
      var f1 = TX(g, 60, 344, "THE FLAN IDEA", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var b1 = TX(g, 60, 372, "Finetune the same model on 60+ NLP datasets rephrased as", { "font-size": 16, fill: C.ink });
      var b2 = TX(g, 60, 396, "natural-language instructions → unseen task types, zero examples.", { "font-size": 16, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "LaMDA-PT parameters" },
        { x: 480, c: C.teal, label: "instruction datasets mixed" },
        { x: 780, c: C.orange, label: "datasets evaluated" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          p1.setAttribute("opacity", clamp(e * 3 - 0.2, 0, 1));
          a1.setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          a2.setAttribute("opacity", clamp(e * 3 - 0.9, 0, 1));
          a3.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          f1.setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          b1.setAttribute("opacity", clamp(e * 2.4 - 1.8, 0, 1));
          b2.setAttribute("opacity", clamp(e * 2.4 - 2.1, 0, 1));
          ctr.set([e > 0.3 ? "137B" : "—", e > 0.6 ? "60+" : "—", e > 0.85 ? "25" : "—"]);
        }
      };
    });

  /* ================= scene 2 — build the instruction mixture ================= */
  step(
    "Every dataset is verbalized: a raw input–output pair becomes an instruction. Each of the ~40 tasks gets about 10 templates — 'Please translate this sentence to French', 'How would you say … in French?' — so the model sees one task phrased many ways.",
    "Verbalize every dataset: 62 datasets × ~10 instruction templates = the instruction mixture",
    function (g) {
      TX(g, 60, 126, "STEP 1 — VERBALIZE EACH DATASET", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      chip(g, 60, 140, 240, 34, "#16202b", C.line, "RAW DATASET (WMT'14)", 14, C.sub);
      TX(g, 60, 200, "input:   The dog runs.", { "font-size": 15, fill: C.ink });
      TX(g, 60, 224, "output:  Le chien court.", { "font-size": 15, fill: C.ink });
      arrow(g, 310, 196, 358, 196, C.teal);
      chip(g, 362, 140, 300, 34, "#122a24", C.teal, "≈10 INSTRUCTION TEMPLATES", 14, C.teal);
      var t1 = chip(g, 362, 190, 300, 30, "#121a24", C.line, "“Translate this sentence to French: …”", 12.5, C.ink);
      var t2 = chip(g, 362, 226, 300, 30, "#121a24", C.line, "“How would you say 'The dog runs.' in French?”", 12, C.ink);
      var t3 = chip(g, 362, 262, 300, 30, "#121a24", C.line, "“What is 'The dog runs.' in French?”", 12.5, C.ink);
      arrow(g, 670, 230, 712, 230, C.teal);
      chip(g, 716, 140, 200, 34, "#12233b", C.blue, "INSTRUCTED EXAMPLE", 13, C.ink);
      var out = TX(g, 716, 200, "Please translate this", { "font-size": 13.5, fill: C.ink });
      var out2 = TX(g, 716, 220, "sentence to French:", { "font-size": 13.5, fill: C.ink });
      var out3 = TX(g, 716, 240, "“The dog runs.”", { "font-size": 13.5, fill: C.ink });
      var out4 = TX(g, 716, 260, "→ Le chien court.", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      TX(g, 60, 316, "STEP 2 — MIX THE TASKS", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var cl = ["NLI", "closed-book QA", "sentiment", "struct-to-text", "paraphrase", "coreference", "summarization", "…"];
      var chips = [], x = 60;
      for (var i = 0; i < cl.length; i++) {
        var w = 26 + cl[i].length * 7.4;
        chips.push(chip(g, x, 330, w, 30, "#16202b", C.line, cl[i], 12.5, C.sub));
        x += w + 10;
      }
      var note = TX(g, 60, 392, "one finetuning corpus: ≈40 tasks · 60+ datasets · every pair phrased as an instruction", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "datasets in the mixture" },
        { x: 480, c: C.blue, label: "distinct tasks" },
        { x: 780, c: C.orange, label: "templates per dataset (≈)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var f = clamp(e * 3.2 - i * 0.7, 0, 1);
            t1.setAttribute("opacity", 0.2 + 0.8 * f);
            t2.setAttribute("opacity", 0.2 + 0.8 * clamp(e * 3.2 - 0.3 - i * 0.7, 0, 1));
            t3.setAttribute("opacity", 0.2 + 0.8 * clamp(e * 3.2 - 0.6 - i * 0.7, 0, 1));
          }
          out.setAttribute("opacity", clamp(e * 2.2 - 1.0, 0, 1));
          out2.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
          out3.setAttribute("opacity", clamp(e * 2.2 - 1.4, 0, 1));
          out4.setAttribute("opacity", clamp(e * 2.2 - 1.7, 0, 1));
          for (i = 0; i < chips.length; i++) chips[i].setAttribute("opacity", clamp(e * 2.6 - 1.6 - i * 0.08, 0, 1) * 0.8 + 0.2);
          note.setAttribute("opacity", clamp(e * 2.6 - 2.3, 0, 1));
          ctr.set([e > 0.4 ? "60+" : "—", e > 0.65 ? "≈40" : "—", e > 0.85 ? "≈10" : "—"]);
        }
      };
    });

  /* ================= scene 3 — hold out whole clusters, then finetune ================= */
  step(
    "The honest test: whole task clusters are held out — NLI, closed-book QA, commonsense reasoning are never seen in finetuning; only the remaining ≈7 clusters train it. The loss is the plain LM loss on target outputs only. No architecture change, no reinforcement learning.",
    "Hold out NLI, closed-book QA, commonsense reasoning; tune the rest with plain LM loss",
    function (g) {
      TX(g, 60, 122, "THE CLUSTER SPLIT", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      /* tuned panel */
      var pn = S("rect", { x: 60, y: 138, width: 400, height: 190, rx: 10, fill: "#121a24", stroke: C.line }, g);
      TX(g, 80, 168, "FINETUNED ON  (≈7 clusters)", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      var tl = ["sentiment", "struct-to-text", "coreference resolution", "summarization", "paraphrase-like tasks", "…"];
      var tchips = [];
      for (var i = 0; i < tl.length; i++)
        tchips.push(chip(g, 80 + (i % 2) * 190, 184 + Math.floor(i / 2) * 44, 176, 32, "#122a24", C.teal, tl[i], 12, C.ink));
      /* divider */
      var dv = S("line", { x1: 490, y1: 130, x2: 490, y2: 336, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      /* held-out panel */
      var ph = S("rect", { x: 520, y: 138, width: 400, height: 190, rx: 10, fill: "#121a24", stroke: C.line }, g);
      TX(g, 540, 168, "HELD OUT  (evaluation only)", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
      var hl = ["NLI", "closed-book QA", "commonsense reasoning"];
      var hchips = [];
      for (i = 0; i < hl.length; i++)
        hchips.push(chip(g, 540, 186 + i * 44, 360, 32, "#2a1220", C.red, hl[i], 13, C.ink));
      var loss = chip(g, 160, 356, 640, 38, "#16202b", C.line, "loss = plain LM loss on the target output y — nothing else", 14.5, C.ink);
      TX(g, 60, 420, "zero-shot at eval: the held-out task types get only an instruction, no training examples", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "clusters finetuned on (≈)" },
        { x: 480, c: C.red, label: "held-out evaluation clusters" },
        { x: 780, c: C.blue, label: "task-specific examples at eval" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          pn.setAttribute("opacity", clamp(e * 2.6, 0, 1) * 0.4 + 0.6);
          for (i = 0; i < tchips.length; i++) tchips[i].setAttribute("opacity", clamp(e * 2.6 - 0.2 - i * 0.12, 0, 1) * 0.8 + 0.2);
          dv.setAttribute("opacity", clamp(e * 2.6 - 0.9, 0, 1));
          ph.setAttribute("opacity", clamp(e * 2.6 - 1.1, 0, 1) * 0.4 + 0.6);
          for (i = 0; i < hchips.length; i++) hchips[i].setAttribute("opacity", clamp(e * 2.6 - 1.3 - i * 0.15, 0, 1) * 0.8 + 0.2);
          loss.setAttribute("opacity", clamp(e * 2.4 - 1.9, 0, 1));
          ctr.set([e > 0.5 ? "≈7" : "—", e > 0.72 ? "3" : "—", e > 0.9 ? "0" : "—"]);
        }
      };
    });

  /* ================= scene 4 — the scale gate ================= */
  step(
    "Scale is the gate. For models up to ~8B, instruction tuning actually HURTS held-out performance — the ~40 tasks fill the whole model. Only the models around 100B parameters generalize; FLAN is tuned at 137B.",
    "Scale gate: instruction tuning hurts models ≤8B, lifts 68B and 137B",
    function (g) {
      TX(g, 60, 126, "HELD-OUT PERFORMANCE vs MODEL SIZE", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      TX(g, 545, 126, "gray = before · red = after (drops) · teal = after (lifts)", { "font-size": 13.5, fill: C.sub });
      var base = 356;
      var sizes = ["422M", "2B", "8B", "68B", "137B"];
      var before = [44, 50, 56, 62, 66];
      var after = [36, 42, 47, 92, 104];
      var bars = [], arrows = [], i;
      for (i = 0; i < 5; i++) {
        var x0 = 100 + i * 155;
        bars.push(S("rect", { x: x0, y: base, width: 34, height: 0, fill: C.gray, rx: 3 }, g));
        bars.push(S("rect", { x: x0 + 40, y: base, width: 34, height: 0, rx: 3, fill: i < 3 ? C.red : C.teal }, g));
        TX(g, x0 + 37, base + 24, sizes[i], { "font-size": 14, "text-anchor": "middle", fill: C.sub });
        arrows.push(TX(g, x0 + 57, base - Math.max(before[i], after[i]) * 1.45 - 12, i < 3 ? "↓" : "↑", {
          "font-size": 22, "text-anchor": "middle", fill: i < 3 ? C.red : C.teal, "font-weight": 800
        }));
      }
      S("line", { x1: 70, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var n1 = TX(g, 60, 162, "≤8B: the ~40 tasks fill the whole model — capacity spent, generalization drops", { "font-size": 14, fill: C.red });
      var n2 = TX(g, 60, 184, "≈100B: capacity remains → instruction-following transfers to unseen tasks", { "font-size": 14, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "model sizes tested" },
        { x: 480, c: C.red, label: "sizes where tuning hurts (≤)" },
        { x: 780, c: C.teal, label: "size FLAN is tuned at" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), gi;
          for (var i = 0; i < 10; i++) {
            gi = Math.floor(i / 2);
            var target = i % 2 === 0 ? before[gi] : after[gi];
            var e2 = ease(clamp(t * 1.7 - gi * 0.1, 0, 1));
            bars[i].setAttribute("height", target * 1.45 * e2);
            bars[i].setAttribute("y", base - target * 1.45 * e2);
          }
          for (gi = 0; gi < 5; gi++) arrows[gi].setAttribute("opacity", clamp(t * 2 - gi * 0.15 - 1.1, 0, 1));
          n1.setAttribute("opacity", clamp(e * 2.2 - 1.4, 0, 1));
          n2.setAttribute("opacity", clamp(e * 2.2 - 1.7, 0, 1));
          ctr.set([e > 0.45 ? "5" : "—", e > 0.7 ? "8B" : "—", e > 0.9 ? "137B" : "—"]);
        }
      };
    });

  /* ================= scene 5 — inference formats ================= */
  step(
    "At inference the held-out task gets the same instruction format. Zero-shot: just instruct(x) — the model writes the answer. Optional few-shot: prepend up to 16 training exemplars, prompt under 960 tokens, drawn from the task's training split — never the test set.",
    "Inference: one instruction, no examples — few-shot just prepends k ≤ 16 training exemplars",
    function (g) {
      TX(g, 60, 122, "ZERO-SHOT FORMAT  (the main setup)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var zc = S("rect", { x: 60, y: 136, width: 840, height: 76, rx: 10, fill: "#121a24", stroke: C.teal }, g);
      chip(g, 84, 156, 250, 36, "#122a24", C.teal, "instruct(x)", 15, C.ink);
      arrow(g, 344, 174, 404, 174, C.teal);
      var zt = TX(g, 420, 180, "the model writes the answer y — no examples anywhere", { "font-size": 15, fill: C.ink });
      TX(g, 60, 252, "FEW-SHOT FORMAT  (optional)", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      S("rect", { x: 60, y: 266, width: 840, height: 108, rx: 10, fill: "#121a24", stroke: C.line }, g);
      var chain = ["instruct(x1) ⊕ y1", "⋯", "instruct(xk) ⊕ yk", "instruct(x)"];
      var cw = [190, 40, 190, 150];
      var x = 84, chips5 = [];
      for (var i = 0; i < 4; i++) {
        chips5.push(chip(g, x, 286, cw[i], 36, i === 3 ? "#12233b" : "#16202b", i === 3 ? C.blue : C.line, chain[i], 14, C.ink));
        x += cw[i] + 12;
      }
      var cap = TX(g, 84, 352, "k ≤ 16 exemplars · prompt under 960 tokens · from the task's training split, never the test set", { "font-size": 14, fill: C.sub });
      var note = TX(g, 60, 404, "tuned and held-out task types get the same instruction format — that is what makes zero-shot transfer work", { "font-size": 14.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "exemplars in zero-shot mode" },
        { x: 480, c: C.blue, label: "few-shot exemplar cap (≤)" },
        { x: 780, c: C.orange, label: "prompt token cap (<)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          zc.setAttribute("opacity", clamp(e * 2.6, 0, 1) * 0.4 + 0.6);
          zt.setAttribute("opacity", clamp(e * 2.6 - 0.5, 0, 1));
          for (i = 0; i < chips5.length; i++) chips5[i].setAttribute("opacity", clamp(e * 2.4 - 0.8 - i * 0.15, 0, 1) * 0.8 + 0.2);
          cap.setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          note.setAttribute("opacity", clamp(e * 2.4 - 2.0, 0, 1));
          ctr.set([e > 0.35 ? "0" : "—", e > 0.6 ? "16" : "—", e > 0.85 ? "960" : "—"]);
        }
      };
    });

  /* ================= scene 6 — headline result ================= */
  step(
    "Headline: zero-shot FLAN beats zero-shot GPT-3 175B on 20 of 25 held-out datasets. On ANLI R1 it reaches 46.4 vs 39.6 for unmodified LaMDA-PT and 36.8 for few-shot GPT-3. Instructions matter: held-out average 55.2 with them vs 37.3 without.",
    "Headline: zero-shot FLAN > zero-shot GPT-3 175B on 20 of 25 datasets",
    function (g) {
      TX(g, 60, 126, "ANLI R1 ACCURACY  (Table 2)", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var base = 356;
      var data = [
        { v: 36.8, c: C.gray, l1: "GPT-3 175B", l2: "few-shot" },
        { v: 39.6, c: C.gray, l1: "LaMDA-PT", l2: "zero-shot" },
        { v: 46.4, c: C.teal, l1: "FLAN", l2: "zero-shot" }
      ];
      var bars = [], vlabs = [], i;
      for (i = 0; i < 3; i++) {
        var x0 = 70 + i * 105;
        var h = (data[i].v - 30) / 20 * 210;
        bars.push(S("rect", { x: x0, y: base, width: 62, height: 0, fill: data[i].c, rx: 3 }, g));
        vlabs.push(TX(g, x0 + 31, base - h - 10, String(data[i].v), {
          "font-size": 17, "text-anchor": "middle", fill: data[i].c === C.gray ? C.sub : C.teal, "font-weight": 800
        }));
        TX(g, x0 + 31, base + 22, data[i].l1, { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
        TX(g, x0 + 31, base + 38, data[i].l2, { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      }
      S("line", { x1: 56, y1: base, x2: 396, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var big = TX(g, 650, 200, "20 / 25", { "font-size": 56, "text-anchor": "middle", fill: C.teal, "font-weight": 800 });
      var blab = TX(g, 650, 232, "datasets: zero-shot FLAN beats zero-shot GPT-3 175B", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      var bl = TX(g, 420, 272, "beats few-shot GPT-3 by a large margin on:", { "font-size": 14, fill: C.sub });
      var names = ["ANLI", "RTE", "BoolQ", "AI2-ARC", "OpenbookQA", "StoryCloze"];
      var tch = [];
      for (i = 0; i < 6; i++) {
        tch.push(chip(g, 420 + (i % 3) * 164, 286 + Math.floor(i / 3) * 44, 150, 32, "#122a24", C.teal, names[i], 13.5, C.ink));
      }
      var abl = TX(g, 420, 396, "instruction ablation: held-out average 55.2 with instructions vs 37.3 without (Table 3)", { "font-size": 14, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ANLI R1, FLAN zero-shot" },
        { x: 480, c: C.orange, label: "held-out avg with instructions" },
        { x: 780, c: C.blue, label: "tasks: large-margin win vs few-shot GPT-3" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var e2 = ease(clamp(t * 1.8 - i * 0.12, 0, 1));
            var h = (data[i].v - 30) / 20 * 210 * e2;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vlabs[i].setAttribute("opacity", clamp(t * 1.8 - i * 0.12 - 0.7, 0, 1));
          }
          big.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          blab.setAttribute("opacity", clamp(e * 2 - 1.0, 0, 1));
          bl.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          for (i = 0; i < tch.length; i++) tch[i].setAttribute("opacity", clamp(e * 2.2 - 1.4 - i * 0.08, 0, 1) * 0.8 + 0.2);
          abl.setAttribute("opacity", clamp(e * 2.2 - 2.0, 0, 1));
          ctr.set([e > 0.5 ? "46.4" : "—", e > 0.7 ? "55.2" : "—", e > 0.88 ? "6" : "—"]);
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
    TX(svg, 40, 54, "FLAN: INSTRUCTION TUNING → ZERO-SHOT LEARNERS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Instruction-tune LaMDA-PT 137B on 60+ datasets → zero-shot beats GPT-3 175B on 20 of 25 tasks", { "font-size": 16, fill: C.sub });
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