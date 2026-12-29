/* rubrics-as-rewards-iclr2026.js — animation for "Rubrics as Rewards: Reinforcement
   Learning Beyond Verifiable Domains" — Gunjal et al. — ICLR 2026 (arXiv 2507.17746).
   6 scenes: the reward gap -> rubric synthesis -> explicit aggregation -> implicit
   aggregation -> GRPO training -> headline results. Engine from perceptual-losses. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }

  /* ================= Scene 1 — the reward gap ================= */
  step("Step 1: RLVR (RL with verifiable rewards) powers today's reasoning models — but it needs ONE checkable ground truth. Math: exact match. Code: tests pass. Medicine, science, law: there is no single answer string; what matters is a bundle of quality dimensions — right diagnosis, safe advice, no hallucinations. The fallback, a single LLM-as-judge score, drifts toward length and confident phrasing. Rubrics as Rewards fills the gap: keep a verifier, but check against an explicit per-prompt rubric.",
    "The problem: verifiable rewards need a ground truth most domains don't have",
    function (g) {
      TX(g, 40, 124, "Verifiable rewards work — where there is a verifiable answer", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* left card: works */
      S("rect", { x: 46, y: 148, width: 396, height: 200, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 62, 176, "RLVR: ONE CHECKABLE ANSWER ✓", { "font-size": 13, "font-weight": 800, fill: C.teal });
      TX(g, 62, 206, "math:  exact match with y", { "font-size": 13.5, fill: C.ink });
      TX(g, 62, 234, "code:  all tests pass?", { "font-size": 13.5, fill: C.ink });
      TX(g, 62, 262, "r(x, ŷ) = match(y, ŷ)  ∈ {0, 1}", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
      TX(g, 62, 296, "objective, un-gameable, cheap at scale", { "font-size": 12.5, fill: C.sub });
      TX(g, 62, 320, "→ the recipe behind modern reasoning models", { "font-size": 12.5, fill: C.sub });
      /* right card: fails */
      S("rect", { x: 466, y: 148, width: 448, height: 200, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 482, 176, "OPEN-ENDED DOMAINS ✗", { "font-size": 13, "font-weight": 800, fill: C.red });
      TX(g, 482, 206, "medicine · science · law · long-form answers", { "font-size": 13.5, fill: C.ink });
      TX(g, 482, 234, "no single string to match against", { "font-size": 13.5, fill: C.ink });
      TX(g, 482, 268, "fallback: one LLM-judge Likert score", { "font-size": 13.5, fill: C.ink });
      TX(g, 482, 296, "brittle — drifts to length & confident phrasing", { "font-size": 12.5, fill: C.red });
      TX(g, 482, 320, "small judges disagree with humans a lot", { "font-size": 12.5, fill: C.red });
      /* banner */
      S("rect", { x: 46, y: 372, width: 868, height: 70, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 66, 396, "This paper: rubrics are reusable reward functions.", { "font-size": 13.5, "font-weight": 800, fill: C.orange });
      TX(g, 66, 418, "Synthesize a per-prompt checklist of criteria; an LLM judge grades each one. RLVR becomes the special case", { "font-size": 13, fill: C.ink });
      TX(g, 66, 436, "of one Essential criterion. HealthBench: 25.5 → 31.2. GPQA-Diamond: 34.8 → 37.6.", { "font-size": 13, fill: C.ink });
      return { update: function () { } };
    });

  /* ================= Scene 2 — rubric synthesis ================= */
  step("Step 2: For every prompt, a frontier model (o3-mini + GPT-4o) reads the REFERENCE answer and writes 7–20 evaluation criteria. Four rules shape them: grounded in expert guidance (the reference anchors correctness), comprehensive coverage, criterion importance (each labeled Essential 1.0, Important 0.7, Optional 0.3, or Pitfall 0.9), and self-contained evaluation — pitfalls are phrased positively so satisfying any criterion always adds reward.",
    "Rubric synthesis: prompt + reference answer → 7–20 weighted criteria",
    function (g) {
      TX(g, 40, 124, "Synthesizing a rubric per prompt", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* inputs */
      S("rect", { x: 46, y: 150, width: 240, height: 78, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.4 }, g);
      TX(g, 60, 176, "prompt x", { "font-size": 13.5, "font-weight": 800, fill: C.blue });
      TX(g, 60, 198, "“54y diabetic, exertional chest", { "font-size": 11.5, fill: C.sub });
      TX(g, 60, 214, "pain — most urgent next step?”", { "font-size": 11.5, fill: C.sub });
      S("rect", { x: 46, y: 240, width: 240, height: 64, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 1.4 }, g);
      TX(g, 60, 264, "reference answer x*", { "font-size": 13.5, "font-weight": 800, fill: C.purple });
      TX(g, 60, 286, "obtain ECG; assess for ACS", { "font-size": 11.5, fill: C.sub });
      /* arrow to generator */
      S("line", { x1: 286, y1: 230, x2: 330, y2: 230, stroke: C.line, "stroke-width": 1.5 }, g);
      arrowHead(330, 230, "r", C.line, g);
      S("rect", { x: 334, y: 150, width: 200, height: 154, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.4 }, g);
      TX(g, 350, 176, "generator", { "font-size": 13.5, "font-weight": 800, fill: C.orange });
      TX(g, 350, 200, "o3-mini + GPT-4o", { "font-size": 12.5, fill: C.ink });
      TX(g, 350, 228, "4 desiderata:", { "font-size": 12.5, fill: C.sub });
      TX(g, 350, 248, "• grounded in guidance", { "font-size": 11.5, fill: C.ink });
      TX(g, 350, 266, "• comprehensive", { "font-size": 11.5, fill: C.ink });
      TX(g, 350, 284, "• importance labels", { "font-size": 11.5, fill: C.ink });
      TX(g, 350, 300, "• self-contained", { "font-size": 11.5, fill: C.ink });
      /* arrow to rubric */
      S("line", { x1: 534, y1: 230, x2: 578, y2: 230, stroke: C.line, "stroke-width": 1.5 }, g);
      arrowHead(578, 230, "r", C.line, g);
      /* rubric list */
      S("rect", { x: 582, y: 142, width: 332, height: 250, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 598, 168, "RUBRIC — 7–20 criteria", { "font-size": 13, "font-weight": 800, fill: C.teal });
      var rows = [
        { t: "identifies ACS as core concern", l: "Essential", w: "1.0", c: C.teal },
        { t: "recommends ECG", l: "Essential", w: "1.0", c: C.teal },
        { t: "notes diabetes risk amplifier", l: "Important", w: "0.7", c: C.blue },
        { t: "nitroglycerin caution", l: "Optional", w: "0.3", c: C.dim },
        { t: "treats pain as cardiac (Pitfall)", l: "Pitfall", w: "0.9", c: C.orange },
        { t: "… 2–15 more prompt-specific", l: "", w: "", c: C.sub }
      ];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], yy = 196 + i * 31;
        TX(g, 598, yy, "• " + r.t, { "font-size": 12, fill: C.ink });
        if (r.l) {
          S("rect", { x: 806, y: yy - 13, width: 58, height: 18, rx: 5, fill: "none", stroke: r.c, "stroke-width": 1.1 }, g);
          TX(g, 812, yy, r.l.slice(0, 6), { "font-size": 9.5, "font-weight": 700, fill: r.c });
          TX(g, 872, yy, r.w, { "font-size": 11, "font-weight": 700, fill: r.c });
        }
      }
      TX(g, 46, 430, "Weights map labels → numbers:  {Essential 1.0, Important 0.7, Optional 0.3, Pitfall 0.9}.  Pitfalls are phrased POSITIVELY", { "font-size": 12.5, fill: C.sub });
      TX(g, 46, 450, "so a satisfied criterion always raises the reward (never a double negative).", { "font-size": 12.5, fill: C.sub });
      return { update: function () { } };
    });

  /* ================= Scene 3 — explicit aggregation ================= */
  step("Step 3: Explicit aggregation turns the rubric into a number: the judge answers each criterion with a binary verdict c_j(x, ŷ) ∈ {0, 1}, and the reward is the weight-normalized sum of satisfied criteria, Eq. (1). The denominator Σw_j keeps rewards comparable across prompts that got different rubric sizes. Note what RLVR becomes here: k = 1, w_1 = 1, and c_1 = match(y, ŷ) — the paper's Remark 1.",
    "Explicit aggregation (Eq. 1): weighted sum of binary verdicts",
    function (g) {
      TX(g, 40, 124, "Two ways to make a rubric a reward", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* equation */
      S("rect", { x: 46, y: 150, width: 868, height: 74, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 70, 182, "r(x, ŷ)  =  Σⱼ wⱼ · cⱼ(x, ŷ)  ⁄  Σⱼ wⱼ          (Eq. 1 — explicit)", { "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(g, 70, 208, "ŷ ~ π_θ(·|x) sampled · cⱼ ∈ {0,1} binary verdict per criterion · wⱼ from its label", { "font-size": 12, fill: C.sub });
      /* worked example */
      TX(g, 46, 258, "Worked example — response satisfies criteria 1, 2, 3 and the Pitfall, misses the Optional:", { "font-size": 13, "font-weight": 700, fill: C.ink });
      var items = [
        { t: "c₁ identifies ACS", v: 1, w: 1.0 },
        { t: "c₂ recommends ECG", v: 1, w: 1.0 },
        { t: "c₃ diabetes risk", v: 1, w: 0.7 },
        { t: "c₄ nitro caution", v: 0, w: 0.3 },
        { t: "c₅ pitfall avoided", v: 1, w: 0.9 }
      ];
      var bx = 60, by = 278, bwid = 156, bh = 96;
      for (var i = 0; i < items.length; i++) {
        var it = items[i], x0 = bx + i * (bwid + 12), sat = it.v === 1;
        S("rect", { x: x0, y: by, width: bwid, height: bh, rx: 9, fill: sat ? "rgba(45,212,167,0.10)" : "rgba(244,88,122,0.08)", stroke: sat ? C.teal : C.red, "stroke-width": 1.3 }, g);
        TX(g, x0 + 12, by + 24, it.t, { "font-size": 11.5, "font-weight": 700, fill: C.ink });
        TX(g, x0 + 12, by + 48, "w = " + it.w.toFixed(1), { "font-size": 11.5, fill: C.sub });
        TX(g, x0 + 12, by + 74, sat ? "c = 1  ✓" : "c = 0  ✗", { "font-size": 13, "font-weight": 800, fill: sat ? C.teal : C.red });
      }
      /* result */
      S("rect", { x: 46, y: 394, width: 868, height: 52, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.4 }, g);
      TX(g, 70, 416, "r = (1.0 + 1.0 + 0.7 + 0.9) ⁄ (1.0 + 1.0 + 0.7 + 0.3 + 0.9) = 3.6 ⁄ 3.9 ≈ 0.923", { "font-size": 14, "font-weight": 800, fill: C.orange });
      TX(g, 70, 436, "RLVR = this formula with k = 1, w₁ = 1, c₁ = match(y, ŷ)   (Remark 1)", { "font-size": 12.5, fill: C.sub });
      return { update: function () { } };
    });
  /* ================= Scene 4 — implicit aggregation ================= */
  step("Step 4: Implicit aggregation skips the hand-set weights: the judge reads the prompt, the response, and ALL criteria at once, then emits a single 1–10 Likert rating, rescaled to [0,1] — Eq. (2). It won: stronger than every hand-weighted variant, and immune to brittle weight sums. Two more baselines sharpen the point — a Likert score with no rubric at all, and Reference-Likert which scores the response directly against the reference answer.",
    "Implicit aggregation (Eq. 2): one holistic judge score, no weight tuning",
    function (g) {
      TX(g, 40, 124, "Or let the judge weigh everything itself", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* equation */
      S("rect", { x: 46, y: 150, width: 868, height: 70, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 1.5 }, g);
      TX(g, 70, 180, "r_implicit(x, ŷ)  =  f_φ( x, ŷ, {dⱼ}ⱼ₌₁ᵏ )          (Eq. 2 — implicit)", { "font-size": 17, "font-weight": 800, fill: C.purple });
      TX(g, 70, 206, "f_φ = gpt-4o-mini judge · sees the whole rubric · one 1–10 Likert → rescaled to [0,1]", { "font-size": 12, fill: C.sub });
      /* three comparison boxes */
      var boxes = [
        { t: "Direct-Likert", d: "no rubric at all;\njudge scores ŷ on vibes", c: C.grey, s: "25.5" },
        { t: "Reference-Likert", d: "Likert of ŷ vs the\nreference answer x*", c: C.blue, s: "28.9" },
        { t: "RaR-Implicit  ★", d: "judge conditioned on\nall k criteria dⱼ", c: C.teal, s: "31.2" }
      ];
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i], x0 = 46 + i * 300;
        S("rect", { x: x0, y: 244, width: 268, height: 120, rx: 10, fill: "none", stroke: b.c, "stroke-width": i === 2 ? 1.8 : 1.3 }, g);
        TX(g, x0 + 16, 272, b.t, { "font-size": 14, "font-weight": 800, fill: i === 2 ? C.teal : C.ink });
        var lines = b.d.split("\n");
        TX(g, x0 + 16, 298, lines[0], { "font-size": 11.5, fill: C.sub });
        TX(g, x0 + 16, 316, lines[1], { "font-size": 11.5, fill: C.sub });
        TX(g, x0 + 16, 348, "HealthBench: " + b.s, { "font-size": 13, "font-weight": 800, fill: i === 2 ? C.teal : C.sub });
      }
      S("rect", { x: 46, y: 386, width: 868, height: 60, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.4 }, g);
      TX(g, 70, 410, "Why implicit can win: hand-set weights (1.0 / 0.7 / 0.3 / 0.9) are arbitrary;", { "font-size": 13, fill: C.ink });
      TX(g, 70, 432, "one strong judge reading all criteria avoids summing brittle binary verdicts.", { "font-size": 13, fill: C.ink });
      return { update: function () { } };
    });

  /* ================= Scene 5 — GRPO training loop ================= */
  step("Step 5: Training is unchanged GRPO: per prompt, sample k = 16 responses at temperature 1.0, score each with the rubric reward (judge = gpt-4o-mini), compute within-group advantages, update Qwen2.5-7B with lr 5e-6 on 8×H100. Because the reward is prompt-specific, every response is graded on ITS OWN criteria — the signal that a generic Likert scorer drowns. Instance-specificity is decisive: a fixed generic rubric (RaR-Predefined) collapses to 12.5 on HealthBench.",
    "Plug into GRPO: 16 samples per prompt, rubric-scored, group advantages",
    function (g) {
      TX(g, 40, 124, "The training loop — GRPO with a rubric reward", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* policy */
      S("rect", { x: 46, y: 160, width: 210, height: 120, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 64, 188, "policy  π_θ", { "font-size": 14, "font-weight": 800, fill: C.blue });
      TX(g, 64, 212, "Qwen2.5-7B", { "font-size": 12.5, fill: C.ink });
      TX(g, 64, 234, "batch 96 · lr 5×10⁻⁶", { "font-size": 11.5, fill: C.sub });
      TX(g, 64, 254, "8×H100 · ctx 3584", { "font-size": 11.5, fill: C.sub });
      /* sampling */
      S("line", { x1: 256, y1: 220, x2: 316, y2: 220, stroke: C.line, "stroke-width": 1.5 }, g);
      arrowHead(316, 220, "r", C.line, g);
      S("rect", { x: 320, y: 160, width: 210, height: 120, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 338, 188, "sample group", { "font-size": 14, "font-weight": 800, fill: C.teal });
      TX(g, 338, 212, "k = 16 responses ŷᵢ", { "font-size": 12.5, fill: C.ink });
      TX(g, 338, 234, "per prompt x, temp 1.0", { "font-size": 11.5, fill: C.sub });
      var dots = ["ŷ₁", "ŷ₂", "ŷ₃", "…", "ŷ₁₆"];
      for (var i = 0; i < dots.length; i++) TX(g, 338 + i * 38, 262, dots[i], { "font-size": 12, "font-weight": 700, fill: C.sub });
      /* judge */
      S("line", { x1: 530, y1: 220, x2: 590, y2: 220, stroke: C.line, "stroke-width": 1.5 }, g);
      arrowHead(590, 220, "r", C.line, g);
      S("rect", { x: 594, y: 160, width: 320, height: 120, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 1.5 }, g);
      TX(g, 612, 188, "rubric judge  (gpt-4o-mini)", { "font-size": 14, "font-weight": 800, fill: C.purple });
      TX(g, 612, 212, "reads each ŷᵢ against ITS rubric {dⱼ}", { "font-size": 12.5, fill: C.ink });
      TX(g, 612, 234, "explicit Σwⱼcⱼ⁄Σwⱼ  or  implicit Likert", { "font-size": 12.5, fill: C.ink });
      TX(g, 612, 256, "→ reward per response", { "font-size": 11.5, fill: C.sub });
      /* advantage */
      S("line", { x1: 754, y1: 280, x2: 754, y2: 330, stroke: C.line, "stroke-width": 1.5 }, g);
      arrowHead(754, 330, "d", C.line, g);
      S("rect", { x: 320, y: 334, width: 594, height: 66, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 338, 360, "GRPO: advantages within the group of 16 → policy update", { "font-size": 13.5, "font-weight": 800, fill: C.orange });
      TX(g, 338, 384, "loop back to π_θ — algorithm unchanged from DeepSeekMath; only the reward is new", { "font-size": 12, fill: C.sub });
      S("line", { x1: 320, y1: 366, x2: 283, y2: 366, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 283, y1: 366, x2: 283, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 283, y1: 300, x2: 151, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 151, y1: 300, x2: 151, y2: 284, stroke: C.line, "stroke-width": 1.5 }, g);
      arrowHead(151, 284, "u", C.line, g);
      /* generic rubric warning */
      S("rect", { x: 46, y: 334, width: 210, height: 110, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.4 }, g);
      TX(g, 62, 358, "GENERIC RUBRIC ✗", { "font-size": 12.5, "font-weight": 800, fill: C.red });
      TX(g, 62, 382, "RaR-Predefined: one fixed", { "font-size": 11.5, fill: C.ink });
      TX(g, 62, 400, "checklist for all prompts", { "font-size": 11.5, fill: C.ink });
      TX(g, 62, 426, "HealthBench 12.5 — misses", { "font-size": 11.5, fill: C.red });
      TX(g, 62, 442, "prompt-specific failure modes", { "font-size": 11.5, fill: C.red });
      TX(g, 40, 472, "Datasets: RaR-Medicine (20k prompts) · RaR-Science (~20k, GPQA-aligned) — rubrics generated with o3-mini + reference answers", { "font-size": 12, fill: C.dim });
      return { update: function () { } };
    });

  /* ================= Scene 6 — headline results ================= */
  step("Step 6: The headline: HealthBench overall scores (physician-graded) — RaR-Implicit 31.2 beats Direct-Likert 25.5 by up to 31% relative, RaR-Explicit 29.7, Reference-Likert 28.9, and the same ordering transfers to GPQA-Diamond multiple choice (37.6 vs 34.8). Two ablation stories: synthetic rubrics grounded in reference answers (35.9) match human-authored ones (34.8), and rubric-guided judging helps SMALL judges most — alignment rises at every scale from 3b-judge to gpt-4o.",
    "HealthBench: up to +31% relative — and small judges align better with rubrics",
    function (g) {
      TX(g, 40, 124, "HealthBench overall (%) — judged by gpt-4o-mini", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var rows = [
        { n: "RaR-Implicit (ours)", v: 31.2, c: C.teal },
        { n: "RaR-Explicit (ours)", v: 29.7, c: C.teal },
        { n: "Reference-Likert", v: 28.9, c: C.grey },
        { n: "Direct-Likert", v: 25.5, c: C.grey },
        { n: "Qwen2.5-7B-Instruct", v: 22.7, c: C.grey },
        { n: "RaR-Predefined (generic)", v: 12.5, c: C.red },
        { n: "Qwen2.5-7b (base)", v: 7.7, c: C.grey }
      ];
      var bx = 300, bw = 480, by = 150, rh = 37;
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        TX(g, 46, by + i * rh + 22, r.n, { "font-size": 12.5, "font-weight": 700, fill: r.c === C.grey ? C.sub : (r.c === C.red ? C.red : C.ink) });
        S("rect", { x: bx, y: by + i * rh, width: bw, height: 26, rx: 5, fill: "none", stroke: C.line, "stroke-width": 1 }, g);
        S("rect", { x: bx + 2, y: by + i * rh + 2, width: Math.max(bw * r.v / 35, 3), height: 22, rx: 4, fill: r.c, opacity: r.c === C.grey ? 0.65 : 0.95 }, g);
        TX(g, bx + bw * r.v / 35 + 12, by + i * rh + 19, r.v.toFixed(1), { "font-size": 12.5, "font-weight": 800, fill: r.c === C.grey ? C.sub : (r.c === C.red ? C.red : C.teal) });
      }
      /* side facts */
      S("rect", { x: 46, y: 418, width: 420, height: 56, rx: 9, fill: "none", stroke: C.purple, "stroke-width": 1.3 }, g);
      TX(g, 62, 440, "Transfer: GPQA-Diamond 37.6 vs 34.8 (+7% rel.)", { "font-size": 12, "font-weight": 700, fill: C.purple });
      TX(g, 62, 460, "Table 1: synthetic rubrics w/ reference 35.9 ≈ human 34.8", { "font-size": 11.5, fill: C.sub });
      S("rect", { x: 486, y: 418, width: 428, height: 56, rx: 9, fill: "none", stroke: C.orange, "stroke-width": 1.3 }, g);
      TX(g, 502, 440, "Judge alignment (Fig. 3): biggest gains for SMALL judges", { "font-size": 12, "font-weight": 700, fill: C.orange });
      TX(g, 502, 460, "rubric-guided > no-reference rubric > pure Likert, every scale", { "font-size": 11.5, fill: C.sub });
      return { update: function () { } };
    });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Rubrics as Rewards: RL Beyond Verifiable Domains", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gunjal et al. — ICLR 2026 — per-prompt rubrics make LLM judges into rewards for open-ended RL", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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