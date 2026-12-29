/* Lester, Al-Rfou & Constant 2021 (EMNLP) — The Power of Scale for
 * Parameter-Efficient Prompt Tuning. PaperAward animation. Vanilla JS + SVG.
 * Usage: <script src="assets/anim/prompt-tuning-emnlp2021.js"></script>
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
  function seg(t, a, b) { return ease((t - a) / (b - a)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }
  /* small arrowhead text glyph whose opacity follows e */
  function head(g, x, y, color) {
    return TX(g, x, y, "▶", { "font-size": 13, fill: color, "text-anchor": "middle", opacity: 0 });
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the cost of adapting ============ */
  step("Fine-tuning is the quality baseline, but it means a separate 11-billion-parameter copy per task, " +
       "stored and served on its own. Frozen-model prompting avoids that copy but is far weaker: GPT-3 175B " +
       "few-shot scores 71.8 on SuperGLUE versus 89.3 for fine-tuned T5-XXL, with 16x the parameters. " +
       "The question: keep the frozen model AND reach fine-tuning quality?",
    "fine-tune: 11B copies per task · prompt design: one model, but 17.5 points behind",
    function (g) {
      TX(g, 60, 140, "The cost of adapting: 11B copies per task, or weak prompts", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var lg = S("g", {}, g);
      box(lg, 60, 165, 395, 230, "#151b23", C.line);
      TX(lg, 84, 197, "Model tuning", { "font-size": 16, "font-weight": 800, fill: C.slate });
      var tasks = ["Task A model", "Task B model", "Task C model"], i;
      for (i = 0; i < 3; i++) {
        var dy = 215 + i * 46;
        box(lg, 84, dy, 190, 36, "#1c2530", C.slate);
        TX(lg, 96, dy + 23, tasks[i], { "font-size": 13, fill: C.ink });
        TX(lg, 290, dy + 23, "11B params", { "font-size": 13, fill: C.sub });
      }
      TX(lg, 84, 372, "a separate 11B copy + batch per task", { "font-size": 12.5, fill: C.sub });
      TX(lg, 84, 392, "storage, serving and ensembling scale with tasks", { "font-size": 12.5, fill: C.dim });

      var rg = S("g", {}, g);
      box(rg, 505, 165, 395, 230, "#151b23", C.line);
      TX(rg, 529, 197, "Prompt design (GPT-3)", { "font-size": 16, "font-weight": 800, fill: C.blue });
      box(rg, 529, 215, 190, 40, "#1c2530", C.blue);
      TX(rg, 541, 240, "one frozen 175B model", { "font-size": 13, fill: C.ink });
      TX(rg, 529, 292, "SuperGLUE 71.8  vs  89.3", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(rg, 529, 318, "fine-tuned T5-XXL, despite 16x the params", { "font-size": 12.5, fill: C.sub });
      TX(rg, 529, 344, "hand-written text prompts carry little signal", { "font-size": 12.5, fill: C.sub });
      TX(rg, 529, 370, "and cannot be fit to labeled examples", { "font-size": 12.5, fill: C.dim });

      var tk = S("g", {}, g);
      box(tk, 60, 415, 840, 58, "#122a24", C.teal);
      TX(tk, 480, 440, "adapting a task should not mean copying the model", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(tk, 480, 462, "or hand-writing prompts — learn a tiny differentiable one per task instead", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          lg.setAttribute("opacity", seg(t, 0.04, 0.16));
          rg.setAttribute("opacity", seg(t, 0.3, 0.42));
          tk.setAttribute("opacity", seg(t, 0.72, 0.84));
        }
      };
    });

  /* ============ scene 2 — soft prompts ============ */
  step("Prompt tuning prepends p learnable embedding vectors P_e to the embedded input X_e and backprops " +
       "only into them: the objective becomes Pr(Y | [P; X]) with the model weights theta frozen. A 5-token " +
       "prompt on T5-XXL is 5 x 4096 = 20,480 numbers per task, over five orders of magnitude fewer than a " +
       "fine-tuned copy. Class-label initialization primes the frozen decoder to emit legal output classes.",
    "frozen T5 + prepend P_e (p x e) · backprop updates ONLY the prompt",
    function (g) {
      TX(g, 60, 140, "Soft prompts: learned embeddings prepended to the input", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var ga = S("g", {}, g);
      box(ga, 60, 210, 150, 54, "#1c2530", C.line);
      TX(ga, 72, 232, "input tokens", { "font-size": 13, fill: C.ink });
      TX(ga, 72, 252, "X (n tokens)", { "font-size": 12.5, fill: C.sub });

      var gp = S("g", {}, g);
      box(gp, 255, 168, 200, 54, "#122a24", C.teal);
      TX(gp, 267, 190, "soft prompt  P_e", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(gp, 267, 210, "p x e · class-label init", { "font-size": 12.5, fill: C.sub });

      var gx = S("g", {}, g);
      box(gx, 255, 242, 200, 54, "#1c2530", C.line);
      TX(gx, 267, 264, "embedded input", { "font-size": 13, fill: C.ink });
      TX(gx, 267, 284, "X_e (n x e)", { "font-size": 12.5, fill: C.sub });

      var gd = S("g", {}, g);
      box(gd, 500, 205, 190, 64, "#1c2530", C.slate);
      TX(gd, 512, 230, "frozen T5-XXL", { "font-size": 14, "font-weight": 700, fill: C.slate });
      TX(gd, 512, 252, "11B params · theta frozen", { "font-size": 12.5, fill: C.sub });

      var ge = S("g", {}, g);
      box(ge, 735, 215, 165, 54, "#1c2530", C.line);
      TX(ge, 747, 237, "Pr(Y | [P; X])", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(ge, 747, 257, "target as text", { "font-size": 12.5, fill: C.sub });

      var a1 = arrowLine(g, 210, 237, 250, 262, C.dim);
      var a2 = arrowLine(g, 455, 195, 495, 228, C.teal);
      var a3 = arrowLine(g, 455, 269, 495, 246, C.dim);
      var a4 = arrowLine(g, 690, 237, 730, 240, C.dim);
      var h1 = head(g, 250, 268, C.dim);
      var h2 = head(g, 497, 232, C.teal);
      var h3 = head(g, 497, 250, C.dim);
      var h4 = head(g, 732, 244, C.dim);

      var gr = S("g", {}, g);
      var r1 = arrowLine(gr, 817, 275, 817, 330, C.teal, 1.5);
      var r2 = arrowLine(gr, 817, 330, 355, 330, C.teal, 1.5);
      var r3 = arrowLine(gr, 355, 330, 355, 228, C.teal, 1.5);
      var hr = head(gr, 355, 226, C.teal);
      TX(gr, 455, 352, "backprop: gradients flow only into theta_P", { "font-size": 13, fill: C.teal });

      var gs = S("g", {}, g);
      TX(gs, 60, 392, "task parameters = p x e = 5 x 4096 = 20,480", { "font-size": 15, "font-weight": 800, fill: C.teal });
      TX(gs, 60, 420, "fine-tuned copy = 11,000,000,000 per task", { "font-size": 14, fill: C.ink });
      TX(gs, 60, 446, "over five orders of magnitude fewer", { "font-size": 12.5, fill: C.sub });

      return {
        update: function (t) {
          ga.setAttribute("opacity", seg(t, 0.02, 0.1));
          gx.setAttribute("opacity", seg(t, 0.08, 0.16));
          reveal(a1, seg(t, 0.1, 0.18)); h1.setAttribute("opacity", seg(t, 0.16, 0.2));
          gp.setAttribute("opacity", seg(t, 0.2, 0.28));
          reveal(a2, seg(t, 0.28, 0.36)); h2.setAttribute("opacity", seg(t, 0.34, 0.38));
          reveal(a3, seg(t, 0.3, 0.38)); h3.setAttribute("opacity", seg(t, 0.36, 0.4));
          gd.setAttribute("opacity", seg(t, 0.38, 0.46));
          reveal(a4, seg(t, 0.46, 0.54)); h4.setAttribute("opacity", seg(t, 0.52, 0.56));
          ge.setAttribute("opacity", seg(t, 0.5, 0.58));
          reveal(r1, seg(t, 0.6, 0.66)); reveal(r2, seg(t, 0.64, 0.74)); reveal(r3, seg(t, 0.72, 0.8));
          hr.setAttribute("opacity", seg(t, 0.78, 0.82));
          gs.setAttribute("opacity", seg(t, 0.82, 0.92));
        }
      };
    });

  /* ============ scene 3 — the scale effect ============ */
  step("Plotting SuperGLUE dev against model size (schematic of Figure 1), prompt tuning starts far below " +
       "model tuning at Small but converges to the same ~90 at XXL, while GPT-3-style prompt design stays " +
       "under 74 even at 175B. The larger the frozen model, the less conditioning signal the prompt needs: " +
       "XXL is strong even with a single-token prompt.",
    "prompt tuning closes the gap with scale · XXL matches multi-task tuning with 20,480 params",
    function (g) {
      TX(g, 60, 140, "Scale is the whole trick: the gap closes as the model grows", { "font-size": 20, "font-weight": 800, fill: C.ink });

      function X(s) { return 100 + (Math.log(s) / Math.LN10 - 8) * 123.3; }
      function Y(v) { return 370 - (v - 50) * 4; }

      var lp = S("g", {}, g);
      box(lp, 60, 165, 430, 230, "#151b23", C.line);
      S("line", { x1: 100, y1: 370, x2: 470, y2: 370, stroke: C.line, "stroke-width": 1 }, lp);
      S("line", { x1: 100, y1: 370, x2: 100, y2: 190, stroke: C.line, "stroke-width": 1 }, lp);
      var ticks = [[1e8, "1e8"], [1e9, "1e9"], [1e10, "1e10"], [1e11, "1e11"]], i;
      for (i = 0; i < 4; i++) TX(lp, X(ticks[i][0]), 388, ticks[i][1], { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var yt = [[50, "50"], [70, "70"], [90, "90"]];
      for (i = 0; i < 3; i++) TX(lp, 92, Y(yt[i][0]) + 4, yt[i][1], { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      TX(lp, 110, 186, "model parameters →", { "font-size": 11, fill: C.dim });

      function curve(pts, color) {
        var s = "", j;
        for (j = 0; j < pts.length; j++) s += (j ? " " : "") + X(pts[j][0]).toFixed(1) + "," + Y(pts[j][1]).toFixed(1);
        var pl = S("polyline", { points: s, fill: "none", stroke: color, "stroke-width": 2.5 }, lp);
        var j2;
        for (j2 = 0; j2 < pts.length; j2++) S("circle", { cx: X(pts[j2][0]).toFixed(1), cy: Y(pts[j2][1]).toFixed(1), r: 3.5, fill: color }, lp);
        return pl;
      }
      var cPT = curve([[1e8, 59], [1e9, 76], [1e10, 90]], C.teal);
      var cMT = curve([[1e8, 63], [1e9, 85], [1e10, 90]], C.orange);
      var cPD = curve([[1e8, 50], [1e9, 57], [1e10, 67], [1e11, 73]], C.blue);
      var lgd = S("g", {}, lp);
      TX(lgd, 356, 198, "prompt tuning", { "font-size": 11.5, fill: C.teal });
      TX(lgd, 356, 214, "tuning (multi-task)", { "font-size": 11.5, fill: C.orange });
      TX(lgd, 356, 230, "design (GPT-3)", { "font-size": 11.5, fill: C.blue });

      var rp = S("g", {}, g);
      box(rp, 510, 165, 390, 230, "#151b23", C.line);
      TX(rp, 534, 197, "What the curves say", { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(rp, 534, 228, "at Small: trails fine-tuning by ~30 points", { "font-size": 13, fill: C.sub });
      TX(rp, 534, 258, "at XXL (11B): matches multi-task tuning", { "font-size": 13, fill: C.teal });
      TX(rp, 534, 288, "20,480 task params vs 11B (>20,000x)", { "font-size": 13, fill: C.ink });
      TX(rp, 534, 318, "GPT-3 175B: 71.8 vs 89.3 fine-tuned XXL", { "font-size": 13, fill: C.sub });
      TX(rp, 534, 348, "XXL works even with a 1-token prompt", { "font-size": 13, fill: C.sub });

      var tk = S("g", {}, g);
      box(tk, 60, 415, 840, 58, "#122a24", C.teal);
      TX(tk, 480, 440, "the larger the frozen model, the less conditioning signal the prompt needs", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(tk, 480, 462, "scale turns a few hundred embeddings into a full fine-tuning replacement", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          lp.setAttribute("opacity", seg(t, 0.04, 0.16));
          reveal(cPT, seg(t, 0.2, 0.4));
          reveal(cMT, seg(t, 0.3, 0.5));
          reveal(cPD, seg(t, 0.4, 0.55));
          lgd.setAttribute("opacity", seg(t, 0.5, 0.58));
          rp.setAttribute("opacity", seg(t, 0.56, 0.7));
          tk.setAttribute("opacity", seg(t, 0.78, 0.9));
        }
      };
    });

  /* ============ scene 4 — ablations ============ */
  step("Three ablations decide whether soft prompts work: length (20+ tokens helps most sizes, though XXL " +
       "is fine with one, and going past 100 is only mildly detrimental), initialization (class-label beats " +
       "random uniform at small sizes, the gap vanishes at XXL), and pre-training (span-corruption-only " +
       "tuning trains at just 2 of 5 sizes — the others collapse to 0% by copying sub-spans or emitting " +
       "empty strings — until 100K steps of LM adaptation fix them).",
    "ablations: length 20+ helps · class-label init · span-corruption-only breaks 3 of 5 sizes",
    function (g) {
      TX(g, 60, 140, "What breaks it — and what fixes it", { "font-size": 20, "font-weight": 800, fill: C.ink });

      function card(x, y, title, l1, l2, color) {
        var cg = S("g", {}, g);
        box(cg, x, y, 410, 110, "#151b23", C.line);
        TX(cg, x + 20, y + 30, title, { "font-size": 14.5, "font-weight": 800, fill: color });
        TX(cg, x + 20, y + 58, l1, { "font-size": 12.5, fill: C.sub });
        TX(cg, x + 20, y + 80, l2, { "font-size": 12.5, fill: C.dim });
        return cg;
      }
      var c1 = card(60, 160, "Prompt length", "20+ tokens helps most sizes; XXL is fine with 1", "going beyond 100 is only mildly detrimental", C.teal);
      var c2 = card(490, 160, "Initialization", "class-label beats random uniform at small sizes;", "the gap vanishes at XXL", C.blue);
      var c3 = card(60, 285, "Pre-training objective", "span corruption only: 2 of 5 sizes train, the rest", "collapse to 0% (copy sub-spans or empty output)", C.orange);
      var c4 = card(490, 285, "LM adaptation", "100K LM-adaptation steps fix span corruption;", "XXL is robust to even short adaptation", C.purple);

      var tk = S("g", {}, g);
      box(tk, 60, 415, 840, 58, "#122a24", C.teal);
      TX(tk, 480, 440, "XXL is the most robust curve in every panel — scale buys hyperparameter freedom", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(tk, 480, 462, "every ablation is flatter and higher at the biggest frozen model", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          c1.setAttribute("opacity", seg(t, 0.04, 0.16));
          c2.setAttribute("opacity", seg(t, 0.2, 0.32));
          c3.setAttribute("opacity", seg(t, 0.36, 0.48));
          c4.setAttribute("opacity", seg(t, 0.52, 0.64));
          tk.setAttribute("opacity", seg(t, 0.74, 0.86));
        }
      };
    });

  /* ============ scene 5 — bonuses ============ */
  step("Prompt tuning pays three bonuses beyond matching fine-tuning. Domain shift: trained on SQuAD, it " +
       "beats model tuning on 4 of the 6 out-of-domain MRQA sets, +12.5 F1 on TextbookQA. Ensembling: five " +
       "prompts on one frozen XXL raise the SuperGLUE dev average from 90.5 to 91.3, beating the best single " +
       "prompt on every task. Serving: instead of 42 GiB copies per task, each task is 20,480 parameters, so " +
       "one batch-N forward pass can serve mixed tasks by swapping prompts.",
    "robustness +12.5 F1 · ensembling 90.5 → 91.3 · serving 42 GiB copies → 20,480 params",
    function (g) {
      TX(g, 60, 140, "What else falls out: robustness, ensembling, cheap serving", { "font-size": 20, "font-weight": 800, fill: C.ink });

      function panel(x, title, color, lines) {
        var pg = S("g", {}, g);
        box(pg, x, 165, 270, 230, "#151b23", C.line);
        TX(pg, x + 18, 197, title, { "font-size": 15, "font-weight": 800, fill: color });
        var i;
        for (i = 0; i < lines.length; i++) TX(pg, x + 18, 232 + i * 28, lines[i], { "font-size": 12.5, fill: C.sub });
        return pg;
      }
      var p1 = panel(60, "Domain shift", C.teal, ["trained on SQuAD, zero-shot MRQA:", "TextbookQA +12.5 F1", "wins 4 of 6 OOD sets", "SQuAD -0.1 · DuoRC -1.2 · DROP -1.8"]);
      var p2 = panel(345, "Ensembling", C.blue, ["five prompts on one frozen XXL:", "avg 90.5 → ensemble 91.3", "beats best prompt on every task", "one batch-N pass serves all tasks"]);
      var p3 = panel(630, "Serving", C.purple, ["42 GiB per tuned copy →", "20,480 params per prompt", "mixed-task batches on one model", "swap the prompt, keep the model"]);

      var tk = S("g", {}, g);
      box(tk, 60, 415, 840, 58, "#122a24", C.teal);
      TX(tk, 480, 440, "one frozen model, many tiny prompts — storage, serving and ensembling all shrink", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(tk, 480, 462, "the 11B copy becomes a shared utility instead of a per-task cost", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          p1.setAttribute("opacity", seg(t, 0.04, 0.18));
          p2.setAttribute("opacity", seg(t, 0.24, 0.38));
          p3.setAttribute("opacity", seg(t, 0.44, 0.58));
          tk.setAttribute("opacity", seg(t, 0.7, 0.84));
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("The headline numbers: 20,480 task parameters instead of an 11B copy; one frozen XXL serving every " +
       "task; a 5-prompt ensemble at 91.3 on SuperGLUE dev; and +12.5 F1 on the hardest domain shift. " +
       "Prompt tuning did not beat fine-tuning by inventing a new architecture — it made the frozen " +
       "foundation model itself the reusable component.",
    "Lester, Al-Rfou & Constant — EMNLP 2021 · arXiv 2104.08691",
    function (g) {
      TX(g, 60, 140, "The headline: freeze the model, tune the prompt", { "font-size": 20, "font-weight": 800, fill: C.ink });

      function statCard(x, big, l1, l2, color) {
        var sg = S("g", {}, g);
        box(sg, x, 180, 195, 150, "#151b23", color);
        TX(sg, x + 97, 240, big, { "font-size": 30, "font-weight": 800, fill: color, "text-anchor": "middle" });
        TX(sg, x + 97, 276, l1, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        TX(sg, x + 97, 296, l2, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        return sg;
      }
      var s1 = statCard(60, "20,480", "task parameters", "(5 tokens x 4096)", C.teal);
      var s2 = statCard(280, "11B", "frozen model shared", "by every task", C.slate);
      var s3 = statCard(500, "91.3", "5-prompt ensemble,", "SuperGLUE dev (XXL)", C.blue);
      var s4 = statCard(720, "+12.5", "F1 on TextbookQA", "domain-shift win", C.orange);

      var tag = S("g", {}, g);
      TX(tag, 480, 452, "Lester, Al-Rfou & Constant — EMNLP 2021 · arXiv 2104.08691", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(tag, 480, 476, "soft prompts made one frozen model serve every task", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          var i;
          for (i = 0; i < 4; i++) {
            (i === 0 ? s1 : i === 1 ? s2 : i === 2 ? s3 : s4).setAttribute("opacity", seg(t, 0.06 + i * 0.1, 0.18 + i * 0.1));
          }
          tag.setAttribute("opacity", seg(t, 0.56, 0.7));
        }
      };
    });

  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Lester, Al-Rfou & Constant 2021 (EMNLP): Prompt Tuning", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Freeze T5-XXL and learn 5 tokens x 4096 numbers per task — at XXL, prompt tuning matches fine-tuning on SuperGLUE.",
      { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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