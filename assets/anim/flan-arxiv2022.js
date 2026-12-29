/* assets/anim/flan-arxiv2022.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/codex-humaneval-arxiv2021.js (same scaffold).
 * Usage: <script src="assets/anim/flan-arxiv2022.js"></script>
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
  var MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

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

  /* ================= scene 1 — the Flan recipe ================= */
  step(
    "Flan is one idea executed at scale: take a pretrained LM and finetune it on 1,836 instruction tasks. Nine of those datasets carry human-written chain-of-thought rationales. The whole finetune costs about 0.2% of pretraining compute — and it lifts PaLM 540B by +9.4% normalized on the eval suites.",
    "One recipe, many models: Flan-PaLM, Flan-T5 (80M-11B), Flan-U-PaLM (Section 3, Table 2)",
    function (g) {
      var i;
      /* row of pipeline boxes */
      var boxes = [
        { x: 52, w: 190, t: "PRETRAINED LM", s: ["PaLM 8B / 62B / 540B", "T5 80M → 11B, U-PaLM"], col: C.blue },
        { x: 292, w: 190, t: "FLAN MIXTURE", s: ["1,836 instruction tasks", "473 datasets · 146 categories"], col: C.orange },
        { x: 532, w: 190, t: "CHEAP FINETUNE", s: ["~0.2% of pretraining", "compute (Table 2)"], col: C.teal },
        { x: 772, w: 148, t: "FLAN MODELS", s: ["Flan-PaLM", "Flan-T5 · Flan-U-PaLM"], col: C.red }
      ];
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        var r = S("rect", { x: b.x, y: 130, width: b.w, height: 118, rx: 10, fill: "#121a24", stroke: b.col, "stroke-width": 1.5 }, g);
        TX(g, b.x + b.w / 2, 162, b.t, { "font-size": 15, "font-weight": 800, fill: b.col, "text-anchor": "middle" });
        TX(g, b.x + b.w / 2, 192, b.s[0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, b.x + b.w / 2, 214, b.s[1], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        if (i < boxes.length - 1) arrow(g, b.x + b.w + 6, 189, boxes[i + 1].x - 6, 189, C.gray);
      }
      /* CoT highlight under the mixture box */
      var cot = S("rect", { x: 292, y: 268, width: 190, height: 52, rx: 8, fill: "#2a2113", stroke: C.orange }, g);
      TX(g, 387, 290, "+ 9 CoT datasets", { "font-size": 13.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 387, 309, "human-written rationales", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 387, 248, 387, 266, C.orange);
      /* math in language line */
      var mathTx = TX(g, 480, 352, "", { "font-size": 17, fill: C.ink, "font-family": MONO, "font-weight": 700 });
      var note = TX(g, 480, 380, "same autoregressive loss as pretraining — new data, same objective", { "font-size": 13.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "instruction tasks" },
        { x: 480, c: C.teal, label: "finetune vs pretrain compute" },
        { x: 720, c: C.teal, label: "normalized avg gain, 540B" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 4; i++) boxes[i].rect = boxes[i].rect; /* noop, keep i used */
          mathTx.textContent = e < 0.4 ? "" : "9 + 80 + 193 + 1,554 = 1,836";
          note.setAttribute("opacity", e < 0.55 ? 0 : 1);
          ctr.set([
            e > 0.55 ? String(Math.round(1836 * clamp((e - 0.55) / 0.25, 0, 1))) : "",
            e > 0.7 ? "0.2%" : "",
            e > 0.7 ? "+9.4%" : ""
          ]);
        }
      };
    }
  );

  /* ================= scene 2 — where the tasks come from ================= */
  step(
    "The mixture is assembled in four layers: 9 chain-of-thought datasets, 80 Muffin tasks, 193 T0-SF tasks, and 1,554 NIV2 tasks. Tasks related to the MMLU test set are removed so evaluation stays clean. Together they cover 473 datasets and 146 task categories.",
    "Figure 2: 473 datasets, 146 task categories, 1,836 total tasks · 44 MMLU-related tasks removed from NIV2",
    function (g) {
      var i;
      var parts = [
        { n: 9, lab: "CoT", col: C.red, sub: "arithmetic · multi-hop QA · NLI" },
        { n: 80, lab: "Muffin", col: C.orange, sub: "62 from InstructGPT + 26 new" },
        { n: 193, lab: "T0-SF", col: C.blue, sub: "T0 minus Muffin overlap" },
        { n: 1554, lab: "NIV2", col: C.teal, sub: "Super-NaturalInstructions v2" }
      ];
      /* stacked horizontal bar: total width 840 for 1836 tasks */
      var BX = 60, BW = 840, BY = 140, BH = 64;
      var total = 1836, acc = 0;
      var segs = [];
      TX(g, BX, 122, "TASK MIXTURE, STACKED TO SCALE (COUNTS FROM SECTION 3.1)", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      for (i = 0; i < parts.length; i++) {
        var w = BW * parts[i].n / total;
        var rect = S("rect", { x: BX + acc, y: BY, width: 0, height: BH, fill: parts[i].col, opacity: 0.85 }, g);
        var lab = TX(g, BX + acc + w / 2, BY + BH / 2 + 5, parts[i].lab, {
          "font-size": 14, "font-weight": 800, fill: "#0e1217", "text-anchor": "middle"
        });
        var cntY = parts[i].n < 100 ? BY + BH + 44 : BY + BH + 24;
        var cxa = "middle", cxx = BX + acc + w / 2;
        if (parts[i].n < 100) {
          if (parts[i].n === 9) { cxa = "end"; cxx = BX + 34; }
          else { cxa = "start"; cxx = BX + 46; }
          S("line", { x1: BX + acc + w / 2, y1: BY + BH + 2, x2: cxx, y2: cntY - 13, stroke: parts[i].col, "stroke-width": 1 }, g);
        }
        var cnt = TX(g, cxx, cntY, String(parts[i].n), {
          "font-size": 14, fill: parts[i].col, "text-anchor": cxa, "font-weight": 700
        });
        segs.push({ rect: rect, w: w, lab: lab, cnt: cnt });
        acc += parts[i].n;
      }
      /* sub-labels row */
      var subTx = TX(g, BX, 262, "", { "font-size": 13, fill: C.sub });
      /* removal callout */
      var rm = S("rect", { x: 60, y: 268, width: 420, height: 60, rx: 8, fill: "#1c1420", stroke: C.red }, g);
      TX(g, 76, 292, "— 44 MMLU-related tasks removed from NIV2", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
      TX(g, 76, 314, "MMLU is evaluation-only: no training contamination", { "font-size": 12.5, fill: C.sub });
      var cover = TX(g, 520, 292, "473 datasets · 146 task categories", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 520, 316, "(Figure 2 caption)", { "font-size": 12.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 300, c: C.orange, label: "total tasks stacked" },
        { x: 660, c: C.teal, label: "total datasets covered" }
      ]);
      var subs = ["arithmetic, multi-hop QA, NLI with human rationales",
                  "62 tasks from Wei et al. (2021) plus 26 new dialog/program tasks",
                  "T0 tasks with no overlap with Muffin ('SF' = sans Flan)",
                  "1,554 Super-NaturalInstructions v2 tasks, minus MMLU"];
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < parts.length; i++) {
            var lt = clamp((e - i * 0.16) / 0.16, 0, 1);
            segs[i].rect.setAttribute("width", segs[i].w * lt);
            segs[i].lab.setAttribute("opacity", (parts[i].n >= 100 && lt > 0.9) ? 1 : 0);
            segs[i].cnt.setAttribute("opacity", lt > 0.9 ? 1 : 0);
          }
          var si = Math.min(3, Math.floor(e * 4.4));
          subTx.textContent = subs[si];
          cover.setAttribute("opacity", e > 0.6 ? 1 : 0.15);
          ctr.set([
            e > 0.75 ? "1,836" : "",
            e > 0.75 ? "473" : ""
          ]);
        }
      };
    }
  );

  /* ================= scene 3 — every example, four formats ================= */
  step(
    "Each training example is randomly rendered in one of four formats: zero-shot or few-shot, direct answer or chain-of-thought, with delimiters like 'Q:' / 'A:' picked at random. The model therefore learns to answer in all modes instead of memorizing one prompt style - and few-shot CoT can be switched on at test time even for tasks never trained with exemplars.",
    "Figure 3: ± exemplars × ± CoT, randomized per example at training time (Section 3.2)",
    function (g) {
      var i;
      var cards = [
        { x: 60, y: 120, t: "ZERO-SHOT · DIRECT", col: C.blue, lines: ["Q: <task instruction>", "A: <answer>"] },
        { x: 500, y: 120, t: "ZERO-SHOT · CoT", col: C.orange, lines: ["Q: <task instruction>", "A: <rationale> <answer>"] },
        { x: 60, y: 250, t: "FEW-SHOT · DIRECT", col: C.teal, lines: ["Q: <ex1> A: <a1>", "Q: <ex2> A: <a2>", "Q: <task> A: <answer>"] },
        { x: 500, y: 250, t: "FEW-SHOT · CoT", col: C.red, lines: ["Q: <ex1> A: <why> <a1>", "Q: <ex2> A: <why> <a2>", "Q: <task> A: <why> <a>"] }
      ];
      var rects = [];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        var h = cd.lines.length > 2 ? 118 : 96;
        var r = S("rect", { x: cd.x, y: cd.y, width: 400, height: h, rx: 10, fill: "#121a24", stroke: C.line }, g);
        var tg = TX(g, cd.x + 18, cd.y + 26, cd.t, { "font-size": 13, "font-weight": 800, fill: cd.col });
        var lns = [];
        for (var j = 0; j < cd.lines.length; j++) {
          lns.push(TX(g, cd.x + 18, cd.y + 52 + j * 21, cd.lines[j], {
            "font-size": 12.5, fill: C.ink, "font-family": MONO
          }));
        }
        rects.push({ r: r, tg: tg, lns: lns, cd: cd });
      }
      /* center shuffle arrow */
      var shuf = TX(g, 480, 240, "⇄", { "font-size": 34, fill: C.dim, "text-anchor": "middle", "font-weight": 800 });
      var ctr = makeCounters(g, [
        { x: 300, c: C.orange, label: "formats per task at training" },
        { x: 660, c: C.teal, label: "formats usable at test time" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          /* pulse through the four cards in order */
          var act = Math.min(3, Math.floor(e * 4.999));
          for (i = 0; i < rects.length; i++) {
            var on = i === act;
            rects[i].r.setAttribute("stroke", on ? rects[i].cd.col : C.line);
            rects[i].r.setAttribute("stroke-width", on ? 2 : 1);
            rects[i].r.setAttribute("opacity", on ? 1 : 0.65);
          }
          shuf.setAttribute("opacity", 0.4 + 0.6 * Math.abs(Math.sin(t * Math.PI * 2)));
          ctr.set([
            e > 0.5 ? "4" : "",
            e > 0.5 ? "4" : ""
          ]);
        }
      };
    }
  );

  /* ================= scene 4 — scaling the task mixture ================= */
  step(
    "Tasks are added in stages - CoT alone (9), then +Muffin (89), +T0-SF (282), then the full mixture (1,836) - and repeated at 8B, 62B and 540B. The 8B model gains +15.5 normalized points; even at 540B, where the curve is flattening, more tasks still help. Most of the gain arrives by 282 tasks.",
    "Table 3: normalized average (%) per task-mixture stage — 6.4 → 21.9 (8B), 49.1 → 58.5 (540B)",
    function (g) {
      var i, j;
      var stages = ["0", "9 CoT", "89", "282", "1,836"];
      var models = [
        { lab: "8B", col: C.blue, vals: [6.4, 8.3, 14.8, 20.5, 21.9] },
        { lab: "62B", col: C.orange, vals: [28.4, 29.0, 33.4, 37.9, 38.8] },
        { lab: "540B", col: C.teal, vals: [49.1, 52.6, 57.0, 57.5, 58.5] }
      ];
      var X0 = 90, BASE = 372, HMAX = 200, GW = 156;
      S("line", { x1: 70, y1: BASE, x2: 900, y2: BASE, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, 118, "NORMALIZED AVERAGE (%) vs # TASKS (TABLE 3)", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      var bars = [], i2 = 0;
      for (i = 0; i < 5; i++) {
        TX(g, X0 + i * GW + GW / 2 - 30, BASE + 22, stages[i], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
        for (j = 0; j < 3; j++) {
          var v = models[j].vals[i];
          var h = v / 60 * HMAX;
          var bx = X0 + i * GW + 16 + j * 40;
          var r = S("rect", { x: bx, y: BASE, width: 34, height: 0, fill: models[j].col, opacity: 0.9 }, g);
          var vt = TX(g, bx + 17, BASE - 6, v.toFixed(1), { "font-size": 11.5, fill: models[j].col, "text-anchor": "middle", "font-family": MONO });
          bars.push({ r: r, vt: vt, h: h, i: i });
        }
      }
      /* legend */
      for (j = 0; j < 3; j++) {
        S("rect", { x: 640 + j * 96, y: 106, width: 14, height: 14, rx: 3, fill: models[j].col }, g);
        TX(g, 660 + j * 96, 118, models[j].lab, { "font-size": 13, fill: C.sub });
      }
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "8B absolute gain, 0 → 1,836 tasks" },
        { x: 660, c: C.teal, label: "540B: 0 → 1,836 tasks" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i2 = 0; i2 < bars.length; i2++) {
            var b = bars[i2];
            var lt = clamp((e - b.i * 0.13) / 0.22, 0, 1);
            b.r.setAttribute("height", b.h * lt);
            b.r.setAttribute("y", BASE - b.h * lt);
            b.vt.setAttribute("y", BASE - b.h * lt - 6);
            b.vt.setAttribute("opacity", lt > 0.95 ? 1 : 0);
          }
          ctr.set([
            e > 0.75 ? "+15.5" : "",
            e > 0.85 ? "49.1 → 58.5" : ""
          ]);
        }
      };
    }
  );

  /* ================= scene 5 — CoT: ablation + zero-shot unlock ================= */
  step(
    "Ablation (Figure 5): finetuning on non-CoT tasks alone costs performance; the full mixture with CoT included wins on both - reasoning and non-reasoning tasks need each other. And zero-shot CoT (Figure 6): just appending 'Let's think step by step' lifts Flan-PaLM on BigBench hard tasks (21.2 → 72.0 with CoT+SC), while plain PaLM - never trained on the mixture - barely moves.",
    "Figures 5-6 + Table 4: CoT in the mixture is what unlocks test-time reasoning",
    function (g) {
      var i;
      /* left: ablation mini-bars (Figure 5 idea: CoT-only vs non-CoT-only vs full) */
      TX(g, 70, 128, "ABLATION · NORMALIZED AVG (FIG. 5, SCHEMATIC)", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      var ab = [
        { lab: "no CoT", v: 1, col: C.red },
        { lab: "CoT only", v: 0.75, col: C.orange },
        { lab: "full mix", v: 1, col: C.teal }
      ];
      var abBars = [];
      for (i = 0; i < 3; i++) {
        var bx = 80 + i * 130;
        var h = 130 * ab[i].v;
        var r = S("rect", { x: bx, y: 300, width: 64, height: 0, fill: ab[i].col }, g);
        TX(g, bx + 32, 322, ab[i].lab, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        abBars.push({ r: r, h: h, i: i });
      }
      S("line", { x1: 70, y1: 300, x2: 460, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g);
      var note = TX(g, 70, 360, "drop: -CoT hurts · gain: mixture helps both", { "font-size": 13, fill: C.dim });
      /* right: zero-shot CoT unlock, BBH hard */
      TX(g, 520, 128, "BIG-BENCH HARD · % (TABLE 4)", { "font-size": 12.5, fill: C.blue, "font-weight": 700 });
      var zb = [
        { lab: "PaLM  direct", v: 57.9, col: C.gray },
        { lab: "Flan  direct", v: 21.2, col: C.red },
        { lab: "Flan  CoT+SC", v: 72.0, col: C.teal }
      ];
      var zBars = [];
      for (i = 0; i < 3; i++) {
        var zx = 530;
        var zy = 160 + i * 62;
        TX(g, zx, zy - 6, zb[i].lab, { "font-size": 12.5, fill: C.sub });
        var zr = S("rect", { x: zx, y: zy, width: 0, height: 22, rx: 4, fill: zb[i].col }, g);
        var zt = TX(g, zx + 10, zy + 16, zb[i].v.toFixed(1), { "font-size": 13, fill: C.ink, "font-family": MONO, "font-weight": 700 });
        zBars.push({ r: zr, t: zt, w: zb[i].v / 80 * 300, i: i });
      }
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "BBH-hard gap, Flan direct" },
        { x: 660, c: C.teal, label: "BBH-hard, Flan CoT+SC" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < abBars.length; i++) {
            var b = abBars[i];
            var lt = clamp((e - i * 0.15) / 0.3, 0, 1);
            b.r.setAttribute("height", b.h * lt);
            b.r.setAttribute("y", 300 - b.h * lt);
          }
          note.setAttribute("opacity", e > 0.55 ? 1 : 0);
          for (i = 0; i < zBars.length; i++) {
            var z = zBars[i];
            var zt = clamp((e - 0.25 - i * 0.15) / 0.3, 0, 1);
            z.r.setAttribute("width", z.w * zt);
            z.t.setAttribute("opacity", zt > 0.9 ? 1 : 0);
          }
          ctr.set([
            e > 0.7 ? "21.2" : "",
            e > 0.8 ? "72.0" : ""
          ]);
        }
      };
    }
  );

  /* ================= scene 6 — headline: MMLU 5-shot ================= */
  step(
    "The headline result (Table 1, 5-shot MMLU): Flan-PaLM beats PaLM's 69.3 with 72.2, and Flan-PaLM with chain-of-thought plus self-consistency reaches 75.2 - a +9.4% normalized average improvement across the board, from a finetune costing about 0.2% of pretraining compute.",
    "Table 1: 5-shot MMLU accuracy (%) — Random 25.0 · human experts 89.8",
    function (g) {
      var i;
      var rows = [
        { lab: "Random", v: 25.0, col: C.gray },
        { lab: "Average human rater", v: 34.5, col: C.dim },
        { lab: "GPT-3 (175B)", v: 43.9, col: C.blue },
        { lab: "Chinchilla (70B)", v: 67.6, col: C.blue },
        { lab: "PaLM (540B)", v: 69.3, col: C.orange },
        { lab: "Flan-PaLM (540B)", v: 72.2, col: C.teal },
        { lab: "Flan-PaLM CoT+SC", v: 75.2, col: C.red },
        { lab: "Average human expert", v: 89.8, col: C.gray }
      ];
      var X0 = 300, BW = 560, RH = 30, Y0 = 118;
      var bars = [];
      for (i = 0; i < rows.length; i++) {
        var y = Y0 + i * RH;
        TX(g, X0 - 12, y + 15, rows[i].lab, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
        var w = rows[i].v / 100 * BW;
        var r = S("rect", { x: X0, y: y + 2, width: 0, height: 18, rx: 4, fill: rows[i].col }, g);
        var vt = TX(g, X0 + 8, y + 16, rows[i].v.toFixed(1), { "font-size": 12.5, fill: C.ink, "font-family": MONO, "font-weight": 700 });
        bars.push({ r: r, vt: vt, w: w, i: i });
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "5-shot MMLU, Flan-PaLM CoT+SC" },
        { x: 480, c: C.teal, label: "normalized avg gain vs PaLM" },
        { x: 720, c: C.orange, label: "finetune cost, % of pretrain" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < bars.length; i++) {
            var b = bars[i];
            var lt = clamp((e - b.i * 0.09) / 0.3, 0, 1);
            b.r.setAttribute("width", b.w * lt);
            b.vt.setAttribute("opacity", lt > 0.9 ? 1 : 0);
          }
          ctr.set([
            e > 0.75 ? "75.2%" : "",
            e > 0.82 ? "+9.4%" : "",
            e > 0.88 ? "0.2%" : ""
          ]);
        }
      };
    }
  );

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    var root = document.createElement("div");
    root.style.cssText = "background:#0e1217;border:1px solid #27313d;border-radius:12px;padding:12px;max-width:960px;margin:0 auto;";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    root.appendChild(svg);
    TX(svg, 40, 54, "FLAN: SCALING INSTRUCTION-FINETUNED LANGUAGE MODELS", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "1,836 tasks × 4 formats → 75.2% MMLU from a 0.2%-compute finetune of PaLM 540B", { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      var built = st.build(grp);
      return { st: st, grp: grp, built: built };
    });

    var ctl = document.createElement("div");
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 6px 2px;font-family:system-ui,sans-serif;";
    var btnCss = "background:#1a222d;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button");
    bPrev.textContent = "← Prev"; bPrev.style.cssText = btnCss;
    var bPlay = document.createElement("button");
    bPlay.textContent = "Pause"; bPlay.style.cssText = btnCss + "min-width:80px;"; bPlay.className = "pwa-play";
    var bNext = document.createElement("button");
    bNext.textContent = "Next →"; bNext.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:#9aa8b6;font-size:13px;line-height:1.4;max-height:88px;overflow-y:auto;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:#66737f;font-size:13px;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    el.appendChild(root);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;

    function show(i) {
      idx = ((i % scenes.length) + scenes.length) % scenes.length;
      scenes.forEach(function (s, k) { s.grp.setAttribute("display", k === idx ? "" : "none"); });
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      t = 0;
      scenes[idx].built.update(0);
    }

    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) t = 0;
      }
      scenes[idx].built.update(Math.min(1, t));
      raf = requestAnimationFrame(tick);
    }

    bPlay.addEventListener("click", function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
    });
    bPrev.addEventListener("click", function () { show(idx - 1); });
    bNext.addEventListener("click", function () { show(idx + 1); });

    var q = new URLSearchParams(location.search);
    var qn = parseInt(q.get("step"), 10);
    if (!isNaN(qn)) idx = clamp(qn - 1, 0, scenes.length - 1);
    var paused = !isNaN(qn) ||
      !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    show(idx);
    if (paused) {
      t = 1; playing = false; bPlay.textContent = "Play";
      scenes[idx].built.update(1);
    }
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () { cancelAnimationFrame(raf); };
  }

  window.PaperAnim = { mount: mount };
})();