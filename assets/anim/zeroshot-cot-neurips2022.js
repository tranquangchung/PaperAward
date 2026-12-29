/* assets/anim/zeroshot-cot-neurips2022.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/codex-humaneval-arxiv2021.js (same scaffold).
 * Usage: <script src="assets/anim/zeroshot-cot-neurips2022.js"></script>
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

  /* the paper's own worked example (Figure 1d) */
  var QX = "A spaceship traveled 0.5 of a light-year from Earth to Planet X and 0.1 of a light-year from Planet X to Planet Y.";
  var QX2 = "Then it traveled 0.1 of a light-year from Planet Y back to Earth. How many light-years did the spaceship travel in all?";

  /* ================= scene 1 — the problem: CoT needs handwritten examples ================= */
  step(
    "Chain-of-thought prompting fixes LLM arithmetic: show a worked example, and models like text-davinci-002 learn to reason step by step. But every dataset needs its own handwritten exemplars - 8 per task for Few-shot-CoT. Plain zero-shot prompts answer instantly and often wrong: MultiArith accuracy is only 17.7%.",
    "Few-shot-CoT needs 8 handwritten exemplars per dataset · zero-shot MultiArith: 17.7% (Table 2)",
    function (g) {
      var i;
      /* left: few-shot CoT card */
      TX(g, 60, 116, "FEW-SHOT CoT (Wei et al.)", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      S("rect", { x: 60, y: 128, width: 420, height: 250, rx: 10, fill: "#12141a", stroke: C.line }, g);
      var fs = [
        "Q: [example problem 1]",
        "A: <handwritten reasoning steps>",
        "   … intermediate lines … Therefore",
        "   the answer is <handwritten answer>.",
        "",
        "Q: [example problem 2]",
        "A: <handwritten reasoning> …",
        "… 8 such exemplars, engineered by",
        "humans, written per dataset …",
        "",
        "Q: [the real question]  A:"
      ];
      for (i = 0; i < fs.length; i++) {
        TX(g, 78, 154 + i * 21, fs[i], { "font-size": 12.5, fill: i === 1 || i === 6 ? C.blue : C.sub, "font-family": MONO });
      }
      var cost = S("rect", { x: 72, y: 340, width: 396, height: 26, rx: 6, fill: "#132335", stroke: C.blue }, g);
      TX(g, 84, 358, "cost: ~8 handwritten exemplars × every dataset (Table 2)", { "font-size": 12, fill: C.blue });
      /* right: plain zero-shot */
      TX(g, 540, 116, "PLAIN ZERO-SHOT", { "font-size": 14, fill: C.red, "font-weight": 700 });
      S("rect", { x: 540, y: 128, width: 380, height: 120, rx: 10, fill: "#12141a", stroke: C.line }, g);
      var q = ("Q: " + QX + " " + QX2).split(" ");
      var lines = [], cur = "", j;
      for (j = 0; j < q.length; j++) {
        if ((cur + " " + q[j]).length < 46) cur += (cur ? " " : "") + q[j];
        else { lines.push(cur + " "); cur = q[j]; }
      }
      lines.push(cur);
      for (j = 0; j < lines.length && j < 4; j++) {
        TX(g, 556, 152 + j * 18, lines[j] + (j < lines.length - 1 ? "" : " …"), { "font-size": 11.5, fill: C.ink, "font-family": MONO });
      }
      TX(g, 556, 228, "A:", { "font-size": 12.5, fill: C.ink, "font-family": MONO });
      arrow(g, 730, 248, 730, 278, C.gray);
      S("rect", { x: 540, y: 282, width: 380, height: 96, rx: 10, fill: "#241220", stroke: C.red }, g);
      TX(g, 556, 308, "the model jumps straight to an answer -", { "font-size": 12.5, fill: C.sub });
      TX(g, 556, 326, "no intermediate steps exist to get right.", { "font-size": 12.5, fill: C.sub });
      TX(g, 556, 354, "MultiArith: 17.7%   ·   Coin Flip: 12.8%", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 260, c: C.blue, label: "handwritten exemplars needed (Few-shot-CoT)" },
        { x: 700, c: C.red, label: "zero-shot MultiArith accuracy" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          cost.setAttribute("opacity", clamp(e * 2 - 0.3, 0, 1));
          ctr.set([e > 0.4 ? "8" : "—", e > 0.75 ? "17.7%" : "—"]);
        }
      };
    });

  /* ================= scene 2 — stage 1: one trigger sentence ================= */
  step(
    "Zero-shot-CoT stage 1: wrap the question x in one template - \"Q: [X]. A: [T]\" - where [T] is a single hand-crafted trigger sentence. The authors test ten; \"Let's think step by step.\" works best (78.7% on MultiArith). No exemplars, no task-specific engineering: one sentence for every dataset.",
    "x' = Q: [X]. A: [T]  with T = \"Let's think step by step.\" (Section 3, Table 4)",
    function (g) {
      var i;
      TX(g, 60, 116, "THE WHOLE PROMPT: QUESTION + ONE SENTENCE", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      /* template strip */
      S("rect", { x: 60, y: 130, width: 860, height: 64, rx: 10, fill: "#121a24", stroke: C.line }, g);
      TX(g, 78, 156, "x' =  Q:  [ X ] .  A:  [ T ]", { "font-size": 18, fill: C.ink, "font-weight": 700, "font-family": MONO });
      var noteT = S("g", { opacity: 0 }, g);
      TX(noteT, 78, 180, "[ X ] = the question x", { "font-size": 11.5, fill: C.dim, "font-family": MONO });
      TX(noteT, 300, 180, "[ T ] = the trigger sentence T", { "font-size": 11.5, fill: C.teal, "font-family": MONO });
      /* question card (wrapped) */
      S("rect", { x: 60, y: 202, width: 860, height: 100, rx: 10, fill: "#12141a", stroke: C.line }, g);
      var q2 = ("Q: " + QX + " " + QX2).split(" ");
      var qlines = [], cur = "", j;
      for (j = 0; j < q2.length; j++) {
        if ((cur + " " + q2[j]).length < 108) cur = cur ? cur + " " + q2[j] : q2[j];
        else { qlines.push(cur); cur = q2[j]; }
      }
      qlines.push(cur);
      for (j = 0; j < qlines.length && j < 3; j++) {
        TX(g, 78, 221 + j * 16, qlines[j] + (j < qlines.length - 1 ? "" : " …"), { "font-size": 12, fill: C.ink, "font-family": MONO });
      }
      var trig = S("g", { opacity: 0 }, g);
      S("rect", { x: 72, y: 260, width: 320, height: 28, rx: 6, fill: "#0f2a22", stroke: C.teal }, g);
      TX(g, 84, 279, "A: Let's think step by step.", { "font-size": 14, fill: C.teal, "font-weight": 700, "font-family": MONO });
      /* trigger table */
      S("rect", { x: 60, y: 318, width: 430, height: 68, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 78, 342, "T = \"Let's think step by step.\"        78.7%", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(g, 78, 364, "T = \"Let's think about this logically.\" 74.5%", { "font-size": 13, fill: C.sub });
      TX(g, 78, 382, "T = \"Don't think. Just feel.\" (misleading)   16.7%", { "font-size": 13, fill: C.red });
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "hand-crafted sentences (one)" },
        { x: 700, c: C.sub, label: "MultiArith, canonical trigger" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          noteT.setAttribute("opacity", clamp(e * 3 - 0.4, 0, 1));
          trig.setAttribute("opacity", clamp(e * 2.4 - 0.8, 0, 1));
          ctr.set([e > 0.3 ? "1" : "—", e > 0.75 ? "78.7%" : "—"]);
        }
      };
    });

  /* ================= scene 3 — stage 1 output: greedy decoding writes z ================= */
  step(
    "Stage 1 runs: the model continues the prompt with greedy decoding (take the most likely next token each step), writing its own reasoning z. The spaceship example produces three legs restated, then the sum 0.5 + 0.1 + 0.1 = 0.7 light-years - steps that appear nowhere in any training prompt, only in pretraining text.",
    "greedy decoding generates reasoning z · MultiArith jumps 17.7% → 78.7% (Section 3, Figure 1d)",
    function (g) {
      var i;
      TX(g, 60, 116, "THE MODEL CONTINUES ITS OWN PROMPT", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      S("rect", { x: 60, y: 128, width: 210, height: 56, rx: 10, fill: "#12233b", stroke: C.blue }, g);
      TX(g, 76, 152, "text-davinci-002", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      TX(g, 76, 172, "greedy decoding", { "font-size": 12, fill: C.sub });
      arrow(g, 272, 156, 330, 156, C.gray);
      /* prompt + reasoning card */
      S("rect", { x: 334, y: 120, width: 586, height: 262, rx: 10, fill: "#12141a", stroke: C.line }, g);
      TX(g, 352, 146, "Q: A spaceship traveled 0.5 of a light-year … (as above)", { "font-size": 12, fill: C.ink, "font-family": MONO });
      TX(g, 352, 166, "A: Let's think step by step.", { "font-size": 12.5, fill: C.teal, "font-family": MONO, "font-weight": 700 });
      var lines = [
        "The spaceship traveled 0.5 light-years from Earth to Planet X.",
        "Then it traveled 0.1 light-years from Planet X to Planet Y.",
        "Finally, it traveled 0.1 light-years from Planet Y back to Earth.",
        "So the total distance the spaceship traveled is",
        "0.5 + 0.1 + 0.1 = 0.7 light-years."
      ];
      var rowEls = [];
      for (i = 0; i < lines.length; i++) {
        var lg = S("g", { opacity: 0 }, g);
        TX(lg, 352, 196 + i * 24, lines[i], { "font-size": 12.5, fill: i === 4 ? C.teal : C.sub, "font-family": MONO, "font-weight": i === 4 ? 700 : 400 });
        rowEls.push(lg);
      }
      var ztag = S("g", { opacity: 0 }, g);
      S("rect", { x: 346, y: 182, width: 562, height: 130, rx: 8, fill: "none", stroke: C.blue, "stroke-dasharray": "5 4" }, ztag);
      TX(ztag, 918, 178, "z", { "font-size": 15, fill: C.blue, "font-weight": 800, "text-anchor": "end" });
      /* right-bottom: decode explainer */
      S("rect", { x: 60, y: 318, width: 500, height: 64, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 78, 342, "Greedy decoding: pick the most likely next token, repeat.", { "font-size": 12.5, fill: C.sub });
      TX(g, 78, 362, "z is self-generated - the model reasons over its own text.", { "font-size": 12.5, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 320, c: C.blue, label: "reasoning steps written (z)" },
        { x: 720, c: C.teal, label: "MultiArith with z" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rowEls.length; i++) {
            rowEls[i].setAttribute("opacity", clamp(e * 2.6 - i * 0.45, 0, 1));
          }
          ztag.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          ctr.set([e > 0.55 ? "5" : "—", e > 0.85 ? "78.7%" : "—"]);
        }
      };
    });

  /* ================= scene 4 — stage 2: ask for the answer, regex-clean it ================= */
  step(
    "Stage 2: append the reasoning z to the prompt, then a second trigger - \"Therefore, the answer (arabic numerals) is:\". The model's completion is parsed by simple regular expressions (Appendix A.6): for numeric answers it keeps the first match of -?\\d+\\.?\\d*, so \"0.7 light-years\" becomes the prediction 0.7. Same trick picks A-E letters or yes/no answers.",
    "answer trigger + regex cleansing → prediction 0.7 ✓ (Appendix A.5, A.6)",
    function (g) {
      var i;
      TX(g, 60, 116, "STAGE 2: SAME PROMPT + REASONING + ANSWER TRIGGER", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      /* three prompt blocks */
      S("rect", { x: 60, y: 130, width: 260, height: 80, rx: 10, fill: "#12141a", stroke: C.line }, g);
      TX(g, 76, 154, "x'  question", { "font-size": 13, fill: C.blue, "font-weight": 700 });
      TX(g, 76, 172, "+ trigger 1", { "font-size": 12, fill: C.dim });
      TX(g, 76, 190, "\"Let's think step by step.\"", { "font-size": 11.5, fill: C.sub, "font-family": MONO });
      TX(g, 330, 172, "+", { "font-size": 24, fill: C.dim });
      S("rect", { x: 352, y: 130, width: 260, height: 80, rx: 10, fill: "#12141a", stroke: C.blue }, g);
      TX(g, 368, 154, "z  reasoning", { "font-size": 13, fill: C.blue, "font-weight": 700 });
      TX(g, 368, 172, "self-generated in stage 1", { "font-size": 12, fill: C.dim });
      TX(g, 368, 190, "\"…0.5 + 0.1 + 0.1 = 0.7…\"", { "font-size": 11.5, fill: C.sub, "font-family": MONO });
      TX(g, 622, 172, "+", { "font-size": 24, fill: C.dim });
      S("rect", { x: 644, y: 130, width: 276, height: 80, rx: 10, fill: "#1f1710", stroke: C.orange }, g);
      TX(g, 660, 154, "a  answer trigger", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      TX(g, 660, 172, "hand-written, same for all tasks", { "font-size": 12, fill: C.dim });
      TX(g, 660, 190, "\"Therefore, the answer (arabic", { "font-size": 11.5, fill: C.sub, "font-family": MONO });
      TX(g, 660, 205, " numerals) is:\"", { "font-size": 11.5, fill: C.sub, "font-family": MONO });
      /* generated completion */
      arrow(g, 782, 214, 782, 232, C.gray);
      S("rect", { x: 240, y: 236, width: 480, height: 46, rx: 10, fill: "#12233b", stroke: C.blue }, g);
      TX(g, 258, 264, "completion:  0.7 light-years", { "font-size": 15, fill: C.ink, "font-family": MONO });
      var kept = S("g", { opacity: 0 }, g);
      S("rect", { x: 356, y: 246, width: 62, height: 28, rx: 6, fill: "none", stroke: C.teal }, kept);
      /* regex box */
      S("rect", { x: 60, y: 306, width: 860, height: 78, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 78, 330, "regex cleansing (Appendix A.6):  pred = first match of  -?\\d+\\.?\\d*   in the completion", { "font-size": 13, fill: C.orange, "font-family": MONO });
      TX(g, 78, 354, "same idea for other formats: keep the first letter A-E (multiple-choice) or the first yes/no word.", { "font-size": 12.5, fill: C.sub });
      TX(g, 78, 374, "predictions are compared to gold answers by exact match after cleansing.", { "font-size": 12.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "prediction after cleansing" },
        { x: 700, c: C.sub, label: "human-written answer triggers" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          kept.setAttribute("opacity", clamp(e * 2.2 - 1.0, 0, 1));
          ctr.set([e > 0.55 ? "0.7 ✓" : "—", e > 0.85 ? "1" : "—"]);
        }
      };
    });

  /* ================= scene 5 — headline results (text-davinci-002) ================= */
  step(
    "Headline: on text-davinci-002, adding the trigger sentence and answer extraction moves MultiArith from 17.7% to 78.7%, GSM8K from 10.4% to 40.7%, and Coin Flip from 12.8% to 91.4% (Table 1). The effect grows with model scale - small models barely benefit, large ones do (Figure 3). One sentence, no training, no examples.",
    "text-davinci-002 accuracies, % · zero-shot → zero-shot-CoT (Table 2, Figure 3)",
    function (g) {
      var i;
      var rows = [
        { name: "MultiArith", z: 17.7, c: 78.7 },
        { name: "GSM8K", z: 10.4, c: 40.7 },
        { name: "Coin Flip", z: 12.8, c: 91.4 }
      ];
      var X0 = 300, W = 420, MAX = 100;
      TX(g, 60, 116, "ZERO-SHOT (gray)  vs  ZERO-SHOT CoT (teal)", { "font-size": 14, fill: C.sub, "font-weight": 700 });
      var bars = [];
      for (i = 0; i < rows.length; i++) {
        var y = 150 + i * 84;
        TX(g, 60, y + 20, rows[i].name, { "font-size": 15, fill: C.ink, "font-weight": 700 });
        var b1 = S("rect", { x: X0, y: y, width: 0, height: 16, rx: 3, fill: C.gray }, g);
        var b2 = S("rect", { x: X0, y: y + 22, width: 0, height: 16, rx: 3, fill: C.teal }, g);
        var t1 = TX(g, X0 + 8, y + 13, "", { "font-size": 12.5, fill: C.sub, "font-family": MONO });
        var t2 = TX(g, X0 + 8, y + 35, "", { "font-size": 12.5, fill: C.teal, "font-family": MONO, "font-weight": 700 });
        bars.push({ b1: b1, b2: b2, t1: t1, t2: t2, r: rows[i] });
      }
      /* scale note */
      S("rect", { x: 60, y: 402 - 6, width: 860, height: 0, fill: "none" }, g);
      var note = S("g", { opacity: 0 }, g);
      TX(note, 300, 404, "gains scale with model size (Figure 3): ~no effect on small models, large gains on 175B+", { "font-size": 13, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "MultiArith jump" },
        { x: 480, c: C.teal, label: "GSM8K jump" },
        { x: 720, c: C.teal, label: "Coin Flip jump" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < bars.length; i++) {
            var b = bars[i], p = clamp(e * 1.8 - i * 0.25, 0, 1);
            var w1 = W * b.r.z / MAX * p, w2 = W * b.r.c / MAX * p;
            b.b1.setAttribute("width", w1);
            b.b2.setAttribute("width", w2);
            b.t1.setAttribute("x", X0 + w1 + 8);
            b.t1.textContent = p > 0.15 ? b.r.z.toFixed(1) : "";
            b.t2.setAttribute("x", X0 + w2 + 8);
            b.t2.textContent = p > 0.15 ? b.r.c.toFixed(1) : "";
          }
          note.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
          ctr.set([
            e > 0.75 ? "+61.0" : "—",
            e > 0.85 ? "+30.3" : "—",
            e > 0.95 ? "+78.6" : "—"
          ]);
        }
      };
    });

  /* ================= engine (shared scaffold, see codex-humaneval-arxiv2021.js) ================= */
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    var qs = new URLSearchParams(window.location.search);
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    (el || document.body).appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ZERO-SHOT CoT: \"LET'S THINK STEP BY STEP\"", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kojima et al., NeurIPS 2022 — add two trigger sentences and a frozen LLM reasons through MultiArith, GSM8K and more", { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, st: st, api: st.build(g) };
    });
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:8px 18px;border-radius:10px;border:1px solid #232c37;background:#161c24;color:#eef3f8;font-size:15px;cursor:pointer}" +
      ".pwa-nav{background:#3b82f6!important;border-color:#3b82f6!important;color:#fff!important;font-weight:700}" +
      ".pwa-play{background:#2dd4bf!important;border-color:#2dd4bf!important;color:#04231c!important;font-weight:700}" +
      ".pwa-cap{flex:1 1 320px;font-size:14.5px;line-height:1.45;color:#c6d2dd;min-width:220px}" +
      ".pwa-ind{font-size:13px;color:#66737f;white-space:nowrap}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    root.appendChild(ctl);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      if (cls) b.setAttribute("class", cls);
      if (title) b.setAttribute("title", title);
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("‹ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ›", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.setAttribute("class", "pwa-cap");
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.setAttribute("class", "pwa-ind");
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(qs.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      root.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();