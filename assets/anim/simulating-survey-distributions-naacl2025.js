/* simulating-survey-distributions-naacl2025 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/simulating-survey-distributions-naacl2025.js"></script>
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

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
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

  /* ============ scene 1 - direct answer vs distribution simulation ============ */
  step("Direct prediction emits one answer per question; this paper trains models to reproduce the whole country-level distribution of survey responses.",
        "Figure 1 · Table 1", function (g) {
      S("rect", { x: 40, y: 110, width: 420, height: 300, rx: 10, fill: "#151c24", stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 60, 138, "DIRECT ANSWER PREDICTION (prior work)", { "font-size": 12.5, "font-weight": 800, fill: C.red, opacity: 0 });
      TX(g, 60, 164, "Q: How would someone from Andorra answer", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 60, 182, "\"I am very interested in politics?\"", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 200, width: 380, height: 76, rx: 8, fill: "#0e1217", stroke: C.line, opacity: 0 }, g);
      TX(g, 76, 226, "LLM generates ONE option:  \"B\"", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 76, 252, "scored against the human majority only", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 60, y: 292, width: 380, height: 96, rx: 8, fill: C.red, "fill-opacity": 0.08, stroke: C.red, "stroke-opacity": 0.4, opacity: 0 }, g);
      TX(g, 76, 318, "ignores how the population splits", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 76, 340, "A 15%  B 29%  C 28%  D 28%", { "font-size": 12.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 76, 364, "← the real Andorran survey result", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 500, y: 110, width: 420, height: 300, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 520, 138, "SURVEY RESPONSE SIMULATION (this paper)", { "font-size": 12.5, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 520, 164, "same question, but the target is the", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 520, 182, "full distribution P(o | Q) over A–D", { "font-size": 12, fill: C.sub, opacity: 0 });
      var bh = [46, 87, 85, 83], by = 300;
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 545 + i * 90, y: by - bh[i], width: 56, height: bh[i], rx: 4, fill: C.teal, "fill-opacity": 0.55, opacity: 0 }, g);
        TX(g, 573 + i * 90, by + 20, "ABCD"[i], { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, 573 + i * 90, by - bh[i] - 8, ["15.2", "29.0", "28.3", "27.5"][i], { "font-size": 11.5, "text-anchor": "middle", "font-weight": 700, fill: C.teal, opacity: 0 });
      }
      S("line", { x1: 530, y1: by, x2: 900, y2: by, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 715, 348, "the LLM learns this whole vector per country", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 436, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 464, "Cultural simulation reframed: predict the entire population's answer distribution, not a single majority answer.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - prompt format and data splits ============ */
  step("Each WVS item becomes a four-field prompt; training uses C1-Q1 (6,841 entries) and five held-out country/question subsets test transfer.",
        "Section 4 · Table 3", function (g) {
      S("rect", { x: 40, y: 110, width: 430, height: 310, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 60, 138, "PROMPT ENTRY (GlobalOpinionQA format)", { "font-size": 12.5, "font-weight": 800, fill: C.orange, opacity: 0 });
      S("rect", { x: 60, y: 152, width: 390, height: 250, rx: 8, fill: "#0e1217", stroke: C.line, opacity: 0 }, g);
      TX(g, 76, 178, "instruction: How would someone from", { "font-size": 12, fill: C.ink, opacity: 0 });
      TX(g, 76, 196, "Andorra answer the following question:", { "font-size": 12, fill: C.ink, opacity: 0 });
      TX(g, 76, 220, "input: In politics, how interested are", { "font-size": 12, fill: C.ink, opacity: 0 });
      TX(g, 76, 238, "you? (original WVS question)", { "font-size": 12, fill: C.ink, opacity: 0 });
      TX(g, 76, 262, "options: A Very · B Somewhat", { "font-size": 12, fill: C.ink, opacity: 0 });
      TX(g, 76, 280, "C Not very · D Not at all", { "font-size": 12, fill: C.ink, opacity: 0 });
      TX(g, 76, 304, "format: my answer would be ([A/B/C/D])", { "font-size": 12, "font-weight": 700, fill: C.orange, opacity: 0 });
      TX(g, 76, 330, "target = human shares 15.2 / 29.0 /", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      TX(g, 76, 348, "28.3 / 27.5 % — format line forces first", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      TX(g, 76, 366, "token to be one of A–D", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 490, y: 110, width: 430, height: 310, rx: 10, fill: "#151c24", stroke: C.blue, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 510, 138, "WVS 2017–2022 DATA & SPLITS", { "font-size": 12.5, "font-weight": 800, fill: C.blue, opacity: 0 });
      TX(g, 510, 166, "65 countries (>1,000 respondents)", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 510, 186, "259 questions → Q1 · Q2 · Q3 by topic", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 510, 206, "C1: 46 · C2: 8 African · C3: 11 medium-GDP", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 510, y: 222, width: 390, height: 52, rx: 8, fill: C.blue, "fill-opacity": 0.1, stroke: C.blue, "stroke-opacity": 0.45, opacity: 0 }, g);
      TX(g, 526, 244, "TRAIN  C1-Q1   6,841 entries", { "font-size": 12.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 526, 264, "VALIDATE  C2-Q2   1,586 entries", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 510, y: 286, width: 390, height: 118, rx: 8, fill: "#0e1217", stroke: C.line, opacity: 0 }, g);
      TX(g, 526, 310, "TEST — 5 held-out subsets:", { "font-size": 12.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 526, 334, "C1-Q3 (2,719) · C2-Q1 (1,179)", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 526, 354, "C2-Q3 (471) · C3-Q1 (1,644)", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 526, 374, "C3-Q3 (660) — countries, questions, or both", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 436, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 464, "Every test cell holds out countries, questions, or both — transfer is the point, not memorization.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - first-token softmax + KL loss ============ */
  step("The format line restricts the first token to option letters, so a softmax over option logits gives the distribution; a KL loss pulls it toward human shares.",
        "Section 4.2", function (g) {
      S("rect", { x: 40, y: 110, width: 430, height: 310, rx: 10, fill: "#151c24", stroke: C.blue, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 60, 138, "1 · FIRST-TOKEN SOFTMAX", { "font-size": 12.5, "font-weight": 800, fill: C.blue, opacity: 0 });
      TX(g, 60, 166, "prompt + options A–D → one forward pass", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 182, width: 390, height: 52, rx: 8, fill: "#0e1217", stroke: C.line, opacity: 0 }, g);
      TX(g, 76, 204, "first-token logits:  z_A , z_B , z_C , z_D", { "font-size": 12.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 76, 224, "no text generation anywhere", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 60, y: 248, width: 390, height: 52, rx: 8, fill: C.blue, "fill-opacity": 0.1, stroke: C.blue, "stroke-opacity": 0.45, opacity: 0 }, g);
      TX(g, 255, 270, "P(oᵢ | Q) = e^(zᵢ) / Σⱼ e^(zⱼ)", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 255, 290, "softmax over the n option first-tokens", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 60, 328, "example (Andorra, trained): 0.16 / 0.30 /", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 60, 348, "0.28 / 0.26  vs humans 0.15 / 0.29 / 0.28 / 0.28", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 60, 384, "LoRA rank 8 · α 32 · 1×A100 · AdamW lr 1e-4", { "font-size": 12, "font-weight": 700, fill: C.teal, opacity: 0 });
      S("rect", { x: 490, y: 110, width: 430, height: 310, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 510, 138, "2 · KL LOSS AGAINST HUMANS", { "font-size": 12.5, "font-weight": 800, fill: C.orange, opacity: 0 });
      S("rect", { x: 510, y: 156, width: 390, height: 74, rx: 8, fill: "#0e1217", stroke: C.line, opacity: 0 }, g);
      TX(g, 705, 184, "Loss_KL = Σᵢ P_human(oᵢ) ·", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 705, 206, "log[ P_human(oᵢ) / P_LLM(oᵢ) ]", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 510, 258, "weighted by how many humans chose", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 510, 278, "each option → common answers pull hardest", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 510, y: 296, width: 390, height: 106, rx: 8, fill: C.orange, "fill-opacity": 0.08, stroke: C.orange, "stroke-opacity": 0.4, opacity: 0 }, g);
      TX(g, 526, 320, "ablation: KL beats Wasserstein, JS, CE", { "font-size": 12, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 526, 344, "all four beat zero-shot prompting", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 526, 368, "shuffled option order costs little", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 526, 390, "(Table 7)", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      var aw = [], arrow = arrowFn(aw);
      arrow(474, 265, 486, 265, C.orange, g);
      S("rect", { x: 40, y: 436, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 464, "Training = one cheap forward pass + a distribution-matching loss. No sampling, no generation.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });  /* ============ scene 4 - main results, all seven models ============ */
  step("Fine-tuning raises average 1-JSD for all seven models — Llama3-8B-Instruct jumps from 0.613 to 0.823 (+34.3%).",
        "Table 4", function (g) {
      TX(g, 40, 128, "AVERAGE 1-JSD OVER THE FIVE WVS TEST SUBSETS", { "font-size": 12.5, "font-weight": 800, fill: C.sub, opacity: 0 });
      S("rect", { x: 660, y: 116, width: 14, height: 10, rx: 2, fill: C.grey, opacity: 0 }, g);
      TX(g, 680, 126, "zero-shot", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 770, y: 116, width: 14, height: 10, rx: 2, fill: C.teal, opacity: 0 }, g);
      TX(g, 790, 126, "fine-tuned", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      var models = [
        ["Vicuna1.5-7B", 0.749, 0.808], ["Vicuna1.5-13B", 0.754, 0.819],
        ["Llama3-8B-Base", 0.765, 0.812], ["Llama3-8B-Instruct", 0.613, 0.823],
        ["Distil-Qwen-7B", 0.648, 0.801], ["Distil-Qwen-14B", 0.721, 0.826],
        ["Distil-Qwen-32B", 0.701, 0.822]
      ];
      for (var i = 0; i < 7; i++) {
        var y0 = 144 + i * 40, m = models[i];
        var hl = i === 3;
        TX(g, 40, y0 + 16, m[0], { "font-size": 12, "font-weight": hl ? 800 : 400, fill: hl ? C.teal : C.sub, opacity: 0 });
        S("rect", { x: 230, y: y0 + 2, width: Math.round(m[1] * 560), height: 11, rx: 3, fill: C.grey, opacity: 0 }, g);
        TX(g, 236 + Math.round(m[1] * 560), y0 + 12, m[1].toFixed(3), { "font-size": 11, fill: C.dim, opacity: 0 });
        S("rect", { x: 230, y: y0 + 18, width: Math.round(m[2] * 560), height: 11, rx: 3, fill: C.teal, "fill-opacity": hl ? 0.95 : 0.65, opacity: 0 }, g);
        TX(g, 236 + Math.round(m[2] * 560), y0 + 28, m[2].toFixed(3), { "font-size": 11, "font-weight": hl ? 800 : 400, fill: hl ? C.teal : C.dim, opacity: 0 });
      }
      TX(g, 916, 144 + 3 * 40 + 28, "← +34.3%", { "font-size": 12, "font-weight": 800, fill: C.teal, "text-anchor": "end", opacity: 0 });
      S("rect", { x: 40, y: 436, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 464, "EMD improves the same way (Llama3-Instruct 0.136 → 0.067); the weakest zero-shot model gains the most.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - transfer to Pew + caveats ============ */
  step("Gains survive a completely unseen survey (Pew), but models stay less diverse across countries than humans — simulation, not replacement.",
        "Tables 5-7 · Section 6.2", function (g) {
      S("rect", { x: 40, y: 110, width: 420, height: 310, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 60, 138, "GAINS TRANSFER", { "font-size": 12.5, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 60, 164, "Pew Global Attitudes — never trained on", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 180, width: 380, height: 128, rx: 8, fill: "#0e1217", stroke: C.line, opacity: 0 }, g);
      TX(g, 76, 206, "Llama3-Instruct 1-JSD:", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 76, 232, "0.617 → 0.767  (C1)", { "font-size": 14, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 76, 258, "option accuracy 0.472 → 0.562", { "font-size": 12.5, fill: C.ink, opacity: 0 });
      TX(g, 76, 282, "Vicuna-7B 0.690 → 0.725, accuracy", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 76, 300, "0.360 → 0.442  (Table 6)", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 60, 338, "Chinese WVS also works:", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 60, 358, "Llama3-Instruct 0.626 → 0.816 1-JSD", { "font-size": 12, "font-weight": 700, fill: C.ink, opacity: 0 });
      S("rect", { x: 60, y: 374, width: 380, height: 36, rx: 8, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 250, 398, "unseen survey → still improves", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("rect", { x: 500, y: 110, width: 420, height: 310, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 520, 138, "STILL SHORT OF HUMANS", { "font-size": 12.5, "font-weight": 800, fill: C.orange, opacity: 0 });
      TX(g, 520, 164, "country-swap control [ctrl]:", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 520, 190, "swap the country in the prompt:", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 520, 216, "FT drops 16.7% vs ZS only 3.7%", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 520, 236, "→ FT is genuinely country-sensitive", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      TX(g, 520, 266, "but cross-country diversity stays flat:", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 520, 292, "model outputs vary less across", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 520, 310, "countries than real survey data", { "font-size": 12, "font-weight": 700, fill: C.orange, opacity: 0 });
      TX(g, 520, 340, "and unseen questions stay hard:", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 520, 360, "Q3 subsets ≈ 0.78 vs Q1 ≈ 0.88–0.89", { "font-size": 12, fill: C.ink, opacity: 0 });
      S("rect", { x: 40, y: 436, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 464, "Headline: 0.613 → 0.823 average 1-JSD on WVS (+34.3%), EMD 0.136 → 0.067 — yet real surveys still win on diversity.", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Specializing LLMs to Simulate Survey Response Distributions", { "font-size": 15.5, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yong Cao, Haijiang Liu, Arnav Arora, et al. · Tubingen / Copenhagen / Bocconi · NAACL 2025", { "font-size": 14, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();