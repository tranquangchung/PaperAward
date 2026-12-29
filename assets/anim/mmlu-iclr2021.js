/* assets/anim/mmlu-iclr2021.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/dpr-emnlp2020.js (longformer/word2vec lineage).
 * Usage: <script src="assets/anim/mmlu-iclr2021.js"></script>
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

  /* ================= scene 1 — benchmarks saturated ================= */
  step(
    "GLUE went superhuman within a year; SuperGLUE and the commonsense suites followed. Models had read all of Wikipedia — but nothing measured what that knowledge was worth.",
    "every 2018–2020 benchmark saturated in ~1 year; pretraining knowledge went unmeasured",
    function (g) {
      var i;
      TX(g, 60, 122, "BENCHMARKS THEN", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var cards = [
        ["GLUE (2018)", "superhuman in < 1 year"],
        ["SuperGLUE (2019)", "human-level in ~ 1 year"],
        ["HellaSwag / PIQA", "near human-level in < 1 year"]
      ];
      for (i = 0; i < cards.length; i++) {
        S("rect", { x: 60, y: 136 + i * 56, width: 250, height: 46, rx: 8, fill: "#16202b", stroke: C.line }, g);
        TX(g, 74, 156 + i * 56, cards[i][0], { "font-size": 14, fill: C.ink, "font-weight": 700 });
        TX(g, 74, 174 + i * 56, cards[i][1], { "font-size": 12, fill: C.sub });
      }
      var stamps = [];
      for (i = 0; i < 3; i++)
        stamps.push(TX(g, 232, 166 + i * 56, "SOLVED ✓", { "font-size": 13, fill: C.red, "font-weight": 800 }));
      /* pretraining panel */
      TX(g, 420, 122, "MEANWHILE, PRETRAINING SEES", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      S("rect", { x: 420, y: 136, width: 480, height: 170, rx: 10, fill: "#121a24", stroke: C.line }, g);
      var chips = ["all of Wikipedia", "many books", "websites", "law", "medicine", "math", "history", "psychology"];
      for (i = 0; i < chips.length; i++) {
        var cx = 440 + (i % 4) * 115, cy = 158 + Math.floor(i / 4) * 44;
        S("rect", { x: cx, y: cy, width: 105, height: 30, rx: 15, fill: "#12233b", stroke: C.blue }, g);
        TX(g, cx + 10, cy + 20, chips[i], { "font-size": 12, fill: C.blue });
      }
      TX(g, 440, 278, "specialized knowledge the benchmarks never test", { "font-size": 13, fill: C.dim });
      var q = TX(g, 60, 350, "Open question: how much of that knowledge can models actually apply?", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "to saturate GLUE / SuperGLUE" },
        { x: 480, c: C.gray, label: "benchmarks measuring it" },
        { x: 780, c: C.teal, label: "MMLU subjects" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) stamps[i].setAttribute("opacity", clamp(e * 3 - 0.6 - i * 0.5, 0, 1));
          q.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          ctr.set([e > 0.2 ? "~1 yr" : "—", e > 0.5 ? "≈ 0" : "—", e > 0.75 ? "57" : "—"]);
        }
      };
    });

  /* ================= scene 2 — the test design ================= */
  step(
    "MMLU covers 57 subjects in four disciplines, from elementary school to professional exams like the USMLE. 15,908 questions: 5 demos per subject, 1,540 validation, 14,079 test — no training set exists.",
    "4 disciplines · difficulty ladder Elementary→Professional · ≥100 test questions per subject",
    function (g) {
      var i;
      TX(g, 60, 122, "4 DISCIPLINES, 57 SUBJECTS", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var cols = [
        ["Humanities", ["law", "philosophy", "history"], C.orange],
        ["Social Science", ["econ", "psychology", "geography"], C.blue],
        ["STEM", ["math", "physics", "comp sci"], C.teal],
        ["Other", ["medicine", "business", "facts"], C.gray]
      ];
      for (i = 0; i < 4; i++) {
        var x = 60 + (i % 2) * 214, y = 136 + Math.floor(i / 2) * 98;
        S("rect", { x: x, y: y, width: 200, height: 88, rx: 8, fill: "#16202b", stroke: C.line }, g);
        TX(g, x + 12, y + 20, cols[i][0], { "font-size": 12.5, fill: cols[i][2], "font-weight": 700 });
        for (var j = 0; j < cols[i][1].length; j++)
          TX(g, x + 12, y + 40 + j * 17, "· " + cols[i][1][j], { "font-size": 11.5, fill: C.sub });
      }
      /* difficulty ladder */
      TX(g, 60, 352, "DIFFICULTY LADDER", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var lad = ["Elementary", "High School", "College", "Professional"];
      for (i = 0; i < 4; i++) {
        var lx = 60 + i * 105;
        S("rect", { x: lx, y: 364, width: 95, height: 26, rx: 13, fill: "#12233b", stroke: C.blue }, g);
        TX(g, lx + 10, 382, lad[i], { "font-size": 11.5, fill: C.blue });
        if (i < 3) arrow(g, lx + 97, 377, lx + 104, 377, C.gray);
      }
      /* splits */
      TX(g, 510, 122, "15,908 QUESTIONS", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var splits = [["dev", 285, C.blue], ["val", 1540, C.orange], ["test", 14079, C.teal]];
      var maxw = 280, sx = 510;
      for (i = 0; i < splits.length; i++) {
        var w = Math.max(splits[i][1] / 15908 * maxw, 58);
        S("rect", { x: sx, y: 136, width: w, height: 32, rx: 6, fill: splits[i][2], opacity: 0.85 }, g);
        TX(g, sx + 8, 157, splits[i][0], { "font-size": 12, fill: "#0e1217", "font-weight": 700 });
        sx += w + 8;
      }
      TX(g, 510, 196, "dev = 5 / subject (285) · val = 1,540 · test = 14,079", { "font-size": 12.5, fill: C.sub });
      TX(g, 510, 218, "zero-shot or few-shot only — knowledge from pretraining", { "font-size": 12.5, fill: C.sub });
      /* human bars */
      TX(g, 510, 254, "HUMAN REFERENCES", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var hb = [[34.5, "Mech Turk 34.5%", C.gray], [89.8, "expert ~89.8%", C.orange]];
      for (i = 0; i < 2; i++) {
        var hy = 270 + i * 48, hw = hb[i][0] / 100 * 250;
        S("rect", { x: 510, y: hy, width: hw, height: 22, rx: 4, fill: hb[i][2] }, g);
        TX(g, 510 + hw + 8, hy + 16, hb[i][1], { "font-size": 12.5, fill: C.sub });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "subjects" },
        { x: 480, c: C.blue, label: "questions collected" },
        { x: 780, c: C.teal, label: "test questions" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.15 ? "57" : "—", e > 0.4 ? "15,908" : "—", e > 0.6 ? "14,079" : "—"]);
        }
      };
    });

  /* ================= scene 3 — grading protocol ================= */
  step(
    "Every prompt is instruction + up to 5 fixed dev examples + the question, ending in 'Answer: '. The model scores the four letter tokens; argmax is the prediction. 14,079 questions grade automatically.",
    "no generation, no parsing — just P(A), P(B), P(C), P(D) and a confidence",
    function (g) {
      /* prompt card */
      TX(g, 60, 122, "PROMPT (HIGH SCHOOL MATHEMATICS)", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      S("rect", { x: 60, y: 134, width: 430, height: 158, rx: 10, fill: "#121a24", stroke: C.line }, g);
      TX(g, 76, 160, "The following are multiple choice questions", { "font-size": 12.5, fill: C.dim });
      TX(g, 76, 178, "(with answers) about high school mathematics.", { "font-size": 12.5, fill: C.dim });
      TX(g, 76, 200, "… up to 5 solved examples from dev …", { "font-size": 12, fill: C.dim, "font-style": "italic" });
      TX(g, 76, 226, "How many numbers are in the list", { "font-size": 14, fill: C.ink });
      TX(g, 76, 246, "25, 26, ..., 100?", { "font-size": 14, fill: C.ink });
      TX(g, 76, 268, "(A) 75  (B) 76  (C) 22  (D) 23  Answer:", { "font-size": 14, fill: C.orange });
      arrow(g, 498, 212, 546, 212, C.gray);
      /* probability bars */
      TX(g, 560, 122, "LETTER-TOKEN PROBABILITIES", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var P = [["A", 0.02], ["B", 0.94], ["C", 0.01], ["D", 0.03]];
      var base = 300, maxh = 130, bars = [], labs = [];
      for (var i = 0; i < 4; i++) {
        var bx = 580 + i * 82;
        bars.push(S("rect", { x: bx, y: base, width: 54, height: 0, rx: 4, fill: i === 1 ? C.teal : C.gray }, g));
        labs.push(TX(g, bx + 27, base - 8, "", { "font-size": 13, fill: i === 1 ? C.teal : C.sub, "text-anchor": "middle" }));
        TX(g, bx + 27, base + 22, P[i][0], { "font-size": 15, fill: i === 1 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": 700 });
      }
      S("line", { x1: 560, y1: base, x2: 900, y2: base, stroke: C.line }, g);
      var verdict = TX(g, 560, 362, "argmax = B ✓  (100−25+1 = 76)  conf 0.94", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      var note = TX(g, 60, 340, "fully automatic · confidence comes free from the same vector", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "dev examples per subject" },
        { x: 480, c: C.teal, label: "letter tokens scored" },
        { x: 780, c: C.ink, label: "test questions" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) {
            var f = clamp((e - 0.15 - i * 0.08) * 3, 0, 1);
            var h = P[i][1] * maxh * f;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            labs[i].setAttribute("y", base - h - 8);
            labs[i].textContent = f > 0.95 ? P[i][1].toFixed(2) : "";
          }
          verdict.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          ctr.set([e > 0.2 ? "5" : "—", e > 0.45 ? "4" : "—", e > 0.7 ? "14,079" : "—"]);
        }
      };
    });

  /* ================= scene 4 — scale barely clears chance ================= */
  step(
    "Under 5-shot prompting, every GPT-3 size up to 13B sits at chance: 24.9–26.0%. Only 175B reaches 43.9%; UnifiedQA 11B does better at 48.9% — a 60M-param version of it scores ~29.3%.",
    "random guessing = 25.0% · accuracy grows slowly and unevenly with scale",
    function (g) {
      TX(g, 60, 122, "ACCURACY vs CHANCE", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var rows = [
        ["RoBERTa-base (125M)", 27.9, C.gray],
        ["GPT-2 (1.6B)", 32.4, C.gray],
        ["GPT-3 Small (2.7B)", 25.9, C.gray],
        ["GPT-3 Medium (6.7B)", 24.9, C.gray],
        ["GPT-3 Large (13B)", 26.0, C.gray],
        ["GPT-3 X-Large (175B)", 43.9, C.blue],
        ["UnifiedQA 11B", 48.9, C.teal]
      ];
      var base = 132, rh = 30, maxw = 480, scale = maxw / 55;
      for (var i = 0; i < rows.length; i++) {
        var y = base + i * rh;
        TX(g, 60, y + 15, rows[i][0], { "font-size": 12.5, fill: C.sub });
        var w = rows[i][1] * scale;
        S("rect", { x: 300, y: y + 3, width: w, height: 17, rx: 3, fill: rows[i][2], opacity: 0.9 }, g);
        TX(g, 300 + w + 8, y + 16, rows[i][1].toFixed(1) + "%", { "font-size": 12, fill: rows[i][2], "font-weight": 700 });
      }
      /* chance line */
      var cx2 = 300 + 25 * scale;
      S("line", { x1: cx2, y1: base - 6, x2: cx2, y2: base + rows.length * rh - 8, stroke: C.red, "stroke-dasharray": "5 4" }, g);
      TX(g, cx2 + 6, base + rows.length * rh + 6, "25.0% random", { "font-size": 12.5, fill: C.red, "font-weight": 700 });
      var note = TX(g, 60, 386, "UnifiedQA 60M → ~29.3% · GPT-3 175B zero-shot ≈ 37.7%: format and prompting matter too", { "font-size": 12.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "GPT-3 175B few-shot" },
        { x: 480, c: C.teal, label: "best model (UniQA 11B)" },
        { x: 780, c: C.red, label: "random guessing" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          note.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
          ctr.set([e > 0.3 ? "43.9%" : "—", e > 0.6 ? "48.9%" : "—", e > 0.85 ? "25.0%" : "—"]);
        }
      };
    });

  /* ================= scene 5 — lopsided and uncalibrated ================= */
  step(
    "Per-subject results are lopsided: 69% on US Foreign Policy but 26% on College Chemistry — the lowest-accuracy tasks are STEM subjects. Zero-shot confidence can miss accuracy by up to 24 points.",
    "declarative ≠ procedural: models recite PEMDAS rules yet fail to apply them",
    function (g) {
      /* confidence scatter */
      TX(g, 60, 122, "CONFIDENCE vs ACCURACY (zero-shot)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var ox = 100, oy = 340, sz = 150;
      S("rect", { x: ox, y: oy - sz, width: sz, height: sz, fill: "#121a24", stroke: C.line }, g);
      S("line", { x1: ox, y1: oy, x2: ox + sz, y2: oy - sz, stroke: C.gray, "stroke-dasharray": "4 4" }, g);
      var pts = [[0.21, 0.31], [0.25, 0.34], [0.57, 0.36], [0.53, 0.35], [0.45, 0.34], [0.40, 0.32], [0.30, 0.33]]; /* [accuracy, confidence], schematic */
      for (var i = 0; i < pts.length; i++) {
        dot(g, ox + pts[i][0] * sz, oy - pts[i][1] * sz, 4, i < 4 ? C.blue : C.orange);
      }
      arrow(g, ox + 0.57 * sz, oy - 0.65 * sz, ox + 0.57 * sz, oy - 0.36 * sz - 8, C.red);
      TX(g, ox + 6, oy - sz - 14, "gap up to 24%", { "font-size": 12.5, fill: C.red, "font-weight": 700 });
      TX(g, ox, oy + 18, "0", { "font-size": 11, fill: C.dim });
      TX(g, ox + sz - 16, oy + 18, "1 accuracy", { "font-size": 11, fill: C.dim });
      TX(g, ox - 30, oy - sz + 10, "1", { "font-size": 11, fill: C.dim });
      TX(g, ox + sz + 8, oy - 0.33 * sz, "y: confidence", { "font-size": 11, fill: C.dim });
      var corr = TX(g, 60, 380, "few-shot corr r = 0.81 vs 0.63 zero-shot", { "font-size": 12.5, fill: C.dim });
      /* lopsided bars */
      TX(g, 500, 122, "SUBJECT SPREAD", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var sub2 = [["US Foreign Policy", 69, C.teal], ["UnifiedQA best: Marketing", 82.5, C.teal], ["College Medicine", 47.4, C.orange], ["College Math", 35.0, C.orange], ["Elementary Math", 29.9, C.red], ["College Chemistry (worst GPT-3)", 26, C.red]];
      for (var i = 0; i < sub2.length; i++) {
        var y = 136 + i * 34;
        TX(g, 500, y + 13, sub2[i][0], { "font-size": 12, fill: C.sub });
        var w = sub2[i][1] / 100 * 250;
        S("rect", { x: 500, y: y + 18, width: w, height: 9, rx: 3, fill: sub2[i][2], opacity: 0.9 }, g);
        TX(g, 500 + w + 6, y + 27, sub2[i][1] + "%", { "font-size": 11.5, fill: sub2[i][2] });
      }
      var note = TX(g, 500, 380, "9 of 10 worst tasks are STEM · GPT-3 'knows' PEMDAS, can't apply it", { "font-size": 12.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best task: US Foreign Policy" },
        { x: 480, c: C.red, label: "worst task: College Chemistry" },
        { x: 780, c: C.orange, label: "max confidence gap" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          corr.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
          ctr.set([e > 0.25 ? "69%" : "—", e > 0.5 ? "26%" : "—", e > 0.75 ? "24%" : "—"]);
        }
      };
    });

  /* ================= scene 6 — headline result ================= */
  step(
    "175B GPT-3 clears random (43.9%) yet stays far below the 89.8% expert estimate — specialized law training lifts RoBERTa 32.8% → 36.1% with 1.6M case summaries. The benchmark held up for years.",
    "MMLU became the standard knowledge benchmark — and still discriminates today",
    function (g) {
      var cards = [
        ["43.9%", "GPT-3 175B few-shot", C.blue],
        ["48.9%", "UnifiedQA 11B beats it", C.teal],
        ["89.8%", "expert estimate", C.orange],
        ["24%", "max confidence gap", C.red]
      ];
      for (var i = 0; i < 4; i++) {
        var x = 60 + (i % 2) * 430, y = 130 + Math.floor(i / 2) * 100;
        S("rect", { x: x, y: y, width: 400, height: 84, rx: 10, fill: "#16202b", stroke: C.line }, g);
        TX(g, x + 22, y + 52, cards[i][0], { "font-size": 34, fill: cards[i][2], "font-weight": 800 });
        TX(g, x + 170, y + 47, cards[i][1], { "font-size": 15, fill: C.ink, "font-weight": 700 });
      }
      var law = TX(g, 60, 366, "Law fine-tune: ~2,000 examples → RoBERTa 32.8% · + 1.6M Harvard case summaries → 36.1%", { "font-size": 14, fill: C.sub, "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "subjects" },
        { x: 480, c: C.blue, label: "questions" },
        { x: 780, c: C.ink, label: "published" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          law.setAttribute("opacity", clamp(e * 2 - 1.0, 0, 1));
          ctr.set([e > 0.2 ? "57" : "—", e > 0.45 ? "15,908" : "—", e > 0.7 ? "2021" : "—"]);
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
    TX(svg, 40, 54, "MMLU: 57 EXAMS ASK A LANGUAGE MODEL WHAT IT KNOWS", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "15,908 MCQs, few-shot only: GPT-3 175B scores 43.9% vs 25% random — lopsided, miscalibrated", { "font-size": 16, fill: C.sub });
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