/* assets/anim/codex-humaneval-arxiv2021.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/colbert-sigir2020.js (same scaffold).
 * Usage: <script src="assets/anim/codex-humaneval-arxiv2021.js"></script>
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

  /* ================= scene 1 — code from a docstring ================= */
  step(
    "HumanEval asks for working code from a docstring: 164 problems, each with hidden unit tests. The white prompt shows the signature, docstring and examples; Codex writes the body. Text metrics like BLEU miss functional correctness - a broken function can still look plausible.",
    "164 docstring problems · hidden unit tests are the ground truth (Section 2, Figure 8)",
    function (g) {
      var i;
      /* left: the HumanEval example card */
      TX(g, 60, 112, "HUMANEVAL/0 — PROMPT (WHITE) + COMPLETION (YELLOW), AS IN FIGURE 2", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      S("rect", { x: 60, y: 124, width: 410, height: 260, rx: 10, fill: "#12141a", stroke: C.line }, g);
      var code = [
        "def has_close_elements(numbers: List[float],",
        "        threshold: float) -> bool:",
        '    """ Check if in given list of numbers, are any',
        "    two numbers closer to each other than given",
        "    threshold.",
        "    >>> has_close_elements([1.0, 2.0, 3.0], 0.5)",
        "    False",
        '    """'
      ];
      for (i = 0; i < code.length; i++) {
        TX(g, 76, 152 + i * 21, code[i], { "font-size": 12.5, fill: C.ink, "font-family": MONO });
      }
      var comp = S("rect", { x: 72, y: 320, width: 386, height: 52, rx: 8, fill: "#3a3110", stroke: C.orange }, g);
      TX(g, 84, 342, "    return any(abs(a - b) < threshold …", { "font-size": 12.5, fill: C.orange, "font-family": MONO });
      TX(g, 84, 362, "    ← completion written by the model (sampled)", { "font-size": 11.5, fill: C.sub });
      arrow(g, 476, 170, 548, 152, C.gray);
      /* right column: Codex, sandbox, BLEU failure */
      S("rect", { x: 552, y: 124, width: 348, height: 58, rx: 8, fill: "#12233b", stroke: C.blue }, g);
      TX(g, 568, 148, "CODEX", { "font-size": 15, fill: C.blue, "font-weight": 800 });
      TX(g, 568, 170, "GPT fine-tuned on hundreds of millions of lines of public code", { "font-size": 12.5, fill: C.sub });
      arrow(g, 726, 182, 726, 212, C.gray);
      S("rect", { x: 552, y: 216, width: 348, height: 62, rx: 8, fill: "#16202b", stroke: C.line }, g);
      TX(g, 568, 240, "SANDBOX — hidden unit tests run each sample", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g, 568, 262, "pass / fail is decided by tests, never by text similarity", { "font-size": 12.5, fill: C.sub });
      dot(g, 872, 246, 5, C.teal); TX(g, 848, 266, "✓", { "font-size": 15, fill: C.teal });
      dot(g, 872, 246, 5, C.red); TX(g, 828, 266, "✗", { "font-size": 15, fill: C.red });
      var bleu = S("rect", { x: 552, y: 296, width: 348, height: 88, rx: 8, fill: "#241220", stroke: C.red }, g);
      TX(g, 568, 322, "WHY NOT BLEU?", { "font-size": 13, fill: C.red, "font-weight": 700 });
      TX(g, 568, 344, "BLEU compares surface words, not behavior:", { "font-size": 12.5, fill: C.sub });
      TX(g, 568, 362, "a fluent, broken function scores high (Figure 8).", { "font-size": 12.5, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 260, c: C.orange, label: "HumanEval docstring problems" },
        { x: 700, c: C.red, label: "GPT-3 pass@1 (fine-tuned Codex: 28.8%)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          comp.setAttribute("opacity", clamp(e * 2.2 - 0.4, 0, 1));
          bleu.setAttribute("opacity", clamp(e * 2 - 0.7, 0, 1));
          ctr.set([e > 0.2 ? "164" : "—", e > 0.6 ? "0%" : "—"]);
        }
      };
    });

  /* ================= scene 2 — sample 200, count the passes ================= */
  step(
    "Codex samples n = 200 candidate solutions per problem at temperature 0.8 and runs every one against the hidden tests in a sandbox. In this toy problem c = 37 samples pass - the raw material for pass@k.",
    "n = 200 samples per problem · c = 37 pass the unit tests (Appendix A)",
    function (g) {
      var i, r, c, cells = [], COLS = 20, ROWS = 10;
      /* left: model + temperature */
      TX(g, 60, 122, "ONE PROBLEM → 200 ATTEMPTS", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      S("rect", { x: 60, y: 138, width: 200, height: 40, rx: 8, fill: "#12233b", stroke: C.blue }, g);
      TX(g, 76, 163, "Codex-12B", { "font-size": 15, fill: C.blue, "font-weight": 700 });
      S("rect", { x: 60, y: 194, width: 200, height: 34, rx: 17, fill: "#241f12", stroke: C.orange }, g);
      TX(g, 76, 216, "temperature T = 0.8", { "font-size": 13.5, fill: C.orange });
      arrow(g, 268, 158, 330, 158, C.gray);
      arrow(g, 268, 211, 330, 190, C.gray);
      S("rect", { x: 334, y: 132, width: 96, height: 96, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 352, 172, "sample", { "font-size": 13, fill: C.sub });
      TX(g, 352, 192, "n = 200", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      arrow(g, 438, 180, 496, 180, C.gray);
      /* right: 200-cell grid, deterministic 37 passes */
      var x0 = 500, y0 = 128, step = 15, sz = 13;
      for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) {
        i = r * COLS + c;
        var passes = (i * 53) % 200 < 37; /* gcd(53,200)=1 → exactly 37 pass */
        cells.push({ el: dot(g, x0 + c * step + sz / 2, y0 + r * step + sz / 2, 4.6, passes ? C.teal : C.gray), i: i, p: passes });
      }
      S("rect", { x: x0 - 12, y: y0 - 12, width: COLS * step + 20, height: ROWS * step + 20, rx: 8, fill: "none", stroke: C.line }, g);
      TX(g, x0, 306, "each dot = one sampled program, colored by its sandbox verdict", { "font-size": 12.5, fill: C.dim });
      var lg = S("g", { opacity: 0 }, g);
      dot(lg, x0 + 8, 330, 5, C.teal); TX(lg, x0 + 20, 335, "37 pass the hidden tests", { "font-size": 13, fill: C.teal });
      dot(lg, x0 + 8, 356, 5, C.gray); TX(lg, x0 + 20, 361, "163 fail (wrong output, crash, timeout…)", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 260, c: C.blue, label: "samples drawn per problem (n)" },
        { x: 700, c: C.teal, label: "samples passing unit tests (c)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < cells.length; i++) {
            cells[i].el.setAttribute("opacity", clamp(e * 2.4 - cells[i].i * 0.006, 0, 1));
          }
          lg.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          ctr.set([e > 0.3 ? "200" : "—", e > 0.85 ? "37" : "—"]);
        }
      };
    });

  /* ================= scene 3 — the unbiased pass@k estimator ================= */
  step(
    "The unbiased estimator pass@k = E[1 − C(n−c, k)/C(n, k)] answers: draw k of the n samples at random - what is the chance at least one passes? With c = 37 of 200 that is 18.5% at k = 1, about 88% by k = 10. The naive c/n ratio would be biased low at large k.",
    "unbiased pass@k estimator with n = 200, k ≤ 100 (Appendix A, Figure 13)",
    function (g) {
      var i;
      /* left: formula card */
      TX(g, 60, 122, "THE UNBIASED ESTIMATOR", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      S("rect", { x: 60, y: 136, width: 430, height: 132, rx: 10, fill: "#121a24", stroke: C.teal }, g);
      TX(g, 78, 178, "pass@k = E [ 1 − C(n−c, k) / C(n, k) ]", { "font-size": 17, fill: C.ink, "font-weight": 700, "font-family": MONO });
      TX(g, 80, 212, "C(a, b) = binomial coefficient;  expectation over the", { "font-size": 13, fill: C.sub });
      TX(g, 80, 232, "n samples;  requires n ≥ k (paper uses n = 200, k ≤ 100)", { "font-size": 13, fill: C.sub });
      TX(g, 80, 256, "intuition: 1 − P(all k drawn samples fail)", { "font-size": 13, fill: C.teal });
      var why = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 288, width: 430, height: 92, rx: 10, fill: "#241220", stroke: C.red }, g);
      TX(g, 80, 314, "WHY NOT JUST c/n?", { "font-size": 13, fill: C.red, "font-weight": 700 });
      TX(g, 80, 336, "“any of the first k pass” depends on sample order and", { "font-size": 12.5, fill: C.sub });
      TX(g, 80, 354, "underestimates; Figure 13 shows the bias is considerable.", { "font-size": 12.5, fill: C.sub });
      /* right: pass@k curve for c=37, n=200 */
      var px = function (k) { return 590 + (k / 100) * 300; };
      var py = function (p) { return 372 - p * 232; };
      TX(g, 590, 116, "PASS@k FOR c = 37, n = 200", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      S("line", { x1: 578, y1: 372, x2: 906, y2: 372, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 578, y1: 372, x2: 578, y2: 128, stroke: C.line, "stroke-width": 1.5 }, g);
      [0.25, 0.5, 0.75, 1].forEach(function (p) {
        S("line", { x1: 578, y1: py(p), x2: 906, y2: py(p), stroke: C.line, "stroke-width": 0.6, "stroke-dasharray": "3 5" }, g);
        TX(g, 560, py(p) + 4, (p * 100) + "%", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      });
      TX(g, 578, 392, "k = 1", { "font-size": 11.5, fill: C.dim });
      TX(g, 878, 392, "k = 100", { "font-size": 11.5, fill: C.dim, "text-anchor": "end" });
      TX(g, 742, 410, "k samples drawn", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var pts = [], logp = 0, kk;
      for (kk = 1; kk <= 100; kk++) {
        logp += Math.log((200 - 37 - (kk - 1)) / (200 - (kk - 1)));
        pts.push(px(kk).toFixed(1) + "," + py(1 - Math.exp(logp)).toFixed(1));
      }
      var curve = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var clen = curve.getTotalLength();
      curve.setAttribute("stroke-dasharray", clen);
      curve.setAttribute("stroke-dashoffset", clen);
      var m1 = S("g", { opacity: 0 }, g), m10 = S("g", { opacity: 0 }, g);
      dot(m1, px(1), py(0.185), 5, C.blue);
      TX(m1, px(1) + 12, py(0.185) - 8, "pass@1 = 18.5%", { "font-size": 13, fill: C.blue, "font-weight": 700 });
      dot(m10, px(10), py(0.869), 5, C.orange);
      TX(m10, px(10) + 12, py(0.869) - 8, "pass@10 ≈ 87%", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.ink, label: "passing samples c of n" },
        { x: 480, c: C.blue, label: "pass@1  (k = 1)" },
        { x: 760, c: C.orange, label: "pass@10  (k = 10)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          why.setAttribute("opacity", clamp(e * 2 - 0.5, 0, 1));
          curve.setAttribute("stroke-dashoffset", clen * (1 - clamp(e * 1.6 - 0.1, 0, 1)));
          m1.setAttribute("opacity", clamp(e * 4 - 1.2, 0, 1));
          m10.setAttribute("opacity", clamp(e * 4 - 2.2, 0, 1));
          ctr.set([e > 0.15 ? "37/200" : "—", e > 0.5 ? "18.5%" : "—", e > 0.85 ? "≈87%" : "—"]);
        }
      };
    });

  /* ================= scene 4 — temperature and selection tricks ================= */
  step(
    "Two decoding tricks move Codex-12B on HumanEval. Temperature 0.2 gives the best single-sample pass@1; temperature 0.8 gives the most diverse samples for pass@k. Generating 100 samples and ranking them: mean log-probability picks a passing program 44.5% of the time, and keeping any sample that passes the tests reaches 77.5%.",
    "100 samples at T = 0.8: 28.8% single sample → 44.5% by log-prob → 77.5% by unit tests (Figure 6)",
    function (g) {
      var i;
      /* left: temperature card */
      TX(g, 60, 122, "PICKING THE TEMPERATURE (FIGURE 6)", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      S("rect", { x: 60, y: 136, width: 380, height: 148, rx: 10, fill: "#121a24", stroke: C.line }, g);
      dot(g, 84, 172, 6, C.blue);
      TX(g, 102, 170, "T = 0.2  →  best pass@1", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 102, 192, "near-greedy decoding; little diversity", { "font-size": 12.5, fill: C.sub });
      dot(g, 84, 226, 6, C.orange);
      TX(g, 102, 224, "T = 0.8  →  best pass@k", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 102, 246, "more diverse samples → more chances to hit a pass", { "font-size": 12.5, fill: C.sub });
      TX(g, 80, 272, "reported pass rates take the best of T ∈ {0.2, 0.4, 0.8}", { "font-size": 12.5, fill: C.dim });
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 300, width: 380, height: 80, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 80, 326, "SELECTION, NOT DECODING, DOES THE HEAVY LIFTING:", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      TX(g, 80, 348, "sample 100 programs, then choose among them —", { "font-size": 12.5, fill: C.sub });
      TX(g, 80, 366, "ranking heuristics or the unit tests themselves.", { "font-size": 12.5, fill: C.sub });
      /* right: rising bars 28.8 → 44.5 → 77.5 */
      TX(g, 520, 122, "CODEX-12B — PASS@1, 100 SAMPLES AT T = 0.8", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      var base = 356, maxH = 196, vals = [28.8, 44.5, 77.5], labs = ["1 sample", "+ rank by mean", "+ keep first"], labs2 = ["", " log-prob", " sample that passes"];
      var bars = [], tops = [];
      for (i = 0; i < 3; i++) {
        var bx = 540 + i * 130;
        S("line", { x1: bx - 12, y1: base, x2: bx + 112, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
        bars.push(S("rect", { x: bx, y: base, width: 96, height: 0, rx: 5, fill: i === 0 ? C.gray : i === 1 ? C.blue : C.teal }, g));
        tops.push(TX(g, bx + 48, base, "", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }));
        TX(g, bx + 48, base + 20, labs[i], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
        TX(g, bx + 48, base + 34, labs2[i], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.sub, label: "single sample" },
        { x: 480, c: C.blue, label: "+ mean-log-prob ranking" },
        { x: 720, c: C.teal, label: "+ unit-test selection" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          note.setAttribute("opacity", clamp(e * 2 - 0.5, 0, 1));
          for (i = 0; i < 3; i++) {
            var h = maxH * (vals[i] / 77.5) * clamp(e * 2.6 - i * 0.55, 0, 1);
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            tops[i].setAttribute("y", base - h - 8);
            tops[i].textContent = h > 4 ? vals[i] + "%" : "";
          }
          ctr.set([e > 0.4 ? "28.8%" : "—", e > 0.7 ? "44.5%" : "—", e > 0.95 ? "77.5%" : "—"]);
        }
      };
    });

  /* ================= scene 5 — fine-tuning on code is the scaling win ================= */
  step(
    "General-purpose GPT models barely solve HumanEval: GPT-3 gets 0%, GPT-Neo-2.7B 6.4%, GPT-J-6B 11.4%. Fine-tuning the same base models on public code changes everything: Codex-12B reaches 28.8%, and Codex-S 37.7%. GPT-J-6B matches Codex-300M, which has 20x fewer parameters - the code-fine-tuning data buys back the scale.",
    "HumanEval pass@1, one sample (Table 1 · GPT-J-6B ≈ Codex-300M, 20× fewer params)",
    function (g) {
      var i;
      TX(g, 60, 122, "PASS@1, SINGLE SAMPLE — BASE GPT vs CODE-FINE-TUNED CODEX", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var base = 364, maxH = 210, vals = [0, 6.4, 11.4, 28.8, 37.7];
      var names = ["GPT-3", "GPT-Neo\n2.7B", "GPT-J\n6B", "Codex\n300M", "Codex\n12B"];
      var cols = [C.gray, C.gray, C.gray, C.teal, C.teal];
      var bars = [], tops = [];
      for (i = 0; i < 5; i++) {
        var bx = 80 + i * 168;
        S("line", { x1: bx - 10, y1: base, x2: bx + 118, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
        var nm = names[i].split("\n");
        TX(g, bx + 54, base + 20, nm[0], { "font-size": 13, fill: i < 3 ? C.sub : C.ink, "text-anchor": "middle", "font-weight": i < 3 ? 400 : 700 });
        if (nm[1]) TX(g, bx + 54, base + 36, nm[1], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        bars.push(S("rect", { x: bx, y: base, width: 108, height: 0, rx: 5, fill: cols[i] }, g));
        tops.push(TX(g, bx + 54, base - 8, "", { "font-size": 15, "font-weight": 800, fill: i < 3 ? C.sub : C.ink, "text-anchor": "middle" }));
      }
      var tag = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 144, width: 320, height: 64, rx: 10, fill: "#241f12", stroke: C.orange }, g);
      TX(g, 78, 170, "GPT-J-6B (11.4%) ≈ Codex-300M", { "font-size": 14.5, fill: C.orange, "font-weight": 700 });
      TX(g, 78, 192, "same accuracy, 20× fewer parameters", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.gray, label: "GPT-3 (general pretraining)" },
        { x: 480, c: C.teal, label: "Codex-12B (code fine-tune)" },
        { x: 720, c: C.teal, label: "Codex-S-12B (+ supervised)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          tag.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          for (i = 0; i < 5; i++) {
            var h = i === 0 ? 3 : maxH * (vals[i] / 37.7) * clamp(e * 2.4 - i * 0.35, 0, 1);
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            tops[i].setAttribute("y", base - h - 8);
            tops[i].textContent = h > 12 ? vals[i] + "%" : (i === 0 && e > 0.2 ? "0%" : "");
          }
          ctr.set([e > 0.3 ? "0%" : "—", e > 0.7 ? "28.8%" : "—", e > 0.9 ? "37.7%" : "—"]);
        }
      };
    });

  /* ================= scene 6 — headline: the engine behind GitHub Copilot ================= */
  step(
    "The headline: Codex solves 28.8% of HumanEval problems from a single sample and 70.2% with repeated sampling, while GPT-3 solves 0%. The paper notes a production version of Codex powers GitHub Copilot, and introduces the unbiased pass@k estimator.",
    "28.8% single sample · 70.2% repeated sampling · 0% for GPT-3 (Abstract)",
    function (g) {
      var i;
      var ban = S("g", { opacity: 0 }, g);
      S("rect", { x: 180, y: 112, width: 600, height: 54, rx: 12, fill: "#0f2a22", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 480, 146, "POWERING GITHUB COPILOT", { "font-size": 21, "font-weight": 800, fill: C.teal, "text-anchor": "middle", "letter-spacing": "2" });
      var cards = [
        { x: 100, c: C.teal, big: "28.8%", sub: "solved from a single sample", sub2: "Codex-12B, pass@1" },
        { x: 380, c: C.blue, big: "70.2%", sub: "solved with repeated sampling", sub2: "100 samples, best pass" },
        { x: 660, c: C.red, big: "0%", sub: "solved by GPT-3", sub2: "no code fine-tuning" }
      ];
      var gs = [];
      for (i = 0; i < 3; i++) {
        var cd = cards[i];
        var gg = S("g", { opacity: 0 }, g);
        S("rect", { x: cd.x, y: 200, width: 220, height: 170, rx: 12, fill: "#12141a", stroke: cd.c, "stroke-width": 1.5 }, gg);
        TX(gg, cd.x + 110, 268, cd.big, { "font-size": 44, "font-weight": 800, fill: cd.c, "text-anchor": "middle" });
        TX(gg, cd.x + 110, 302, cd.sub, { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        TX(gg, cd.x + 110, 326, cd.sub2, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        gs.push(gg);
      }
      var last = S("g", { opacity: 0 }, g);
      S("rect", { x: 150, y: 400, width: 660, height: 62, rx: 10, fill: "#121a24", stroke: C.line }, g);
      TX(g, 480, 426, "pass@k is the metric this paper introduces (Section 2),", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 448, "and HumanEval is the benchmark it releases.", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t), i;
          ban.setAttribute("opacity", clamp(e * 3, 0, 1));
          for (i = 0; i < 3; i++) gs[i].setAttribute("opacity", clamp(e * 3 - 0.6 - i * 0.5, 0, 1));
          last.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
        }
      };
    });

  /* ================= mount ================= */
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    var qs = new URLSearchParams(window.location.search);
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    (el || document.body).appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CODEX: EVALUATING LARGE LANGUAGE MODELS TRAINED ON CODE", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "HumanEval: sample 200 solutions per docstring, run hidden unit tests, estimate pass@k — the engine behind Copilot", { "font-size": 15, fill: C.sub });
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