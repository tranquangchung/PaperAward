/* self-rag-iclr2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/debertav3-iclr2023.js.
 * Usage: <script src="assets/anim/self-rag-iclr2024.js"></script>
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

  /* ============ scene 1 — the problem: RAG retrieves blindly ============ */
  step("Step 1 - The problem: standard RAG retrieves passages for every query and pastes them in blindly. The model cannot tell whether the evidence is relevant or whether its own answer is actually supported by it - so it pays retrieval cost when no lookup is needed, and hallucinations pass unchecked. Self-RAG makes retrieval and self-checking part of next-token prediction itself.",
    "blind retrieval · no self-checks · cited evidence often does not back the claim",
    function (g) {
      var a = [];
      var arrow = arrowFn(a);
      function card(x, head, color, lines) {
        a.push(S("rect", { x: x, y: 124, width: 360, height: 200, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 20, 154, head, { "font-size": 13.5, "font-weight": 800, fill: color, opacity: 0 }));
        for (var i = 0; i < lines.length; i++) {
          a.push(TX(g, x + 20, 182 + i * 25, lines[i], { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        }
      }
      card(80, "STANDARD RAG", C.orange, [
        "retrieve top-k for EVERY query,",
        "paste the passages in,",
        "generate, done. No check",
        "whether d is relevant -",
        "no check whether the",
        "answer is supported by"
      ]);
      card(520, "THIS PAPER: SELF-RAG", C.teal, [
        "the LM itself emits special",
        "'reflection' tokens: retrieve",
        "or not? passage relevant?",
        "answer supported? answer",
        "useful? - then it searches",
        "only when that helps."
      ]);
      a.push(TX(g, 80, 360, "Can one model learn when to search and grade its own draft - with plain fine-tuning, no PPO?", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "standard RAG retrieves" },
        { x: 480, c: C.red, label: "support is never verified" },
        { x: 760, c: C.teal, label: "reflection tokens added" }
      ]);
      cnt.set(["always", "0 checks", "4 tokens"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 2 — the four reflection tokens ============ */
  step("Step 2 - Four reflection tokens (Table 1) join the model's vocabulary. Retrieve (input x, or x plus partial output y) outputs yes / no / continue and decides when to call the retriever. ISREL (input x, d) outputs relevant / irrelevant: does the passage help solve x? ISSUP (input x, d, y) outputs fully / partially supported or no support: is every verifiable statement in y backed by d? ISUSE (input x, y) rates the response from 5 down to 1. The bottom three are critique tokens; the paper bolds each type's most desirable value.",
    "retrieve: when to search · ISREL: is it useful · ISSUP: is it grounded · ISUSE: is it good",
    function (g) {
      var a = [];
      var rows = [
        { y: 120, c: C.blue, name: "Retrieve", input: "x  /  x, y", outs: "yes · no · continue", mean: "decides when to retrieve with R" },
        { y: 192, c: C.teal, name: "ISREL", input: "x, d", outs: "relevant · irrelevant", mean: "d provides useful information to solve x" },
        { y: 264, c: C.orange, name: "ISSUP", input: "x, d, y", outs: "fully · partially supported · no support", mean: "every verifiable statement in y is supported by d" },
        { y: 336, c: C.purple, name: "ISUSE", input: "x, y", outs: "5 · 4 · 3 · 2 · 1", mean: "y is a useful response to x" }
      ];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        a.push(S("rect", { x: 70, y: r.y, width: 820, height: 62, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: r.c, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 92, r.y + 27, r.name, { "font-size": 16, "font-weight": 800, fill: r.c, opacity: 0 }));
        a.push(TX(g, 92, r.y + 49, "input: " + r.input, { "font-size": 12, fill: C.dim, opacity: 0 }));
        a.push(TX(g, 230, r.y + 27, r.outs, { "font-size": 14.5, fill: C.ink, opacity: 0 }));
        a.push(TX(g, 230, r.y + 49, r.mean, { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      }
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, fs: 30, label: "reflection-token types" },
        { x: 480, c: C.teal, fs: 30, label: "critique types (ISREL / ISSUP / ISUSE)" },
        { x: 760, c: C.orange, fs: 30, label: "RL training steps needed" }
      ]);
      cnt.set(["4", "3", "0"]);
      var fade = makeFader(a);
      return { update: fade };
    });
  /* ============ scene 3 — inference: decide, retrieve, critique, rank ============ */
  step("Step 3 - Inference (Algorithm 1): for each segment, the model first predicts Retrieve. If the 'yes' probability clears the threshold (default 0.2), Contriever fetches the top-5 passages and the LM continues each in parallel, emitting ISREL, its segment, then ISSUP and ISUSE. In the paper's example, d2 is irrelevant and d3 only partially supports - so d1's branch wins. Branch scores: f = p(y_t | x, d, y<t) + weighted critique-token probabilities (weights 1.0 / 1.0 / 0.5, segment beam width 2). If Retrieve = no, the model just generates and appends ISUSE.",
    "retrieve on demand · critique every branch · rank by weighted critique tokens · beam 2",
    function (g) {
      var a = [];
      var arrow = arrowFn(a);
      a.push(S("rect", { x: 70, y: 108, width: 160, height: 44, rx: 8, fill: "rgba(90,167,240,0.04)", stroke: C.line, opacity: 0 }, g));
      a.push(TX(g, 150, 136, "x  +  y<t", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      arrow(230, 130, 282, 130, C.line, g);
      a.push(S("rect", { x: 290, y: 108, width: 150, height: 44, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 365, 136, "Retrieve ?", { "font-size": 15, "font-weight": 800, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      /* no-branch */
      arrow(440, 130, 552, 130, C.grey, g);
      a.push(TX(g, 470, 122, "no", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 560, y: 108, width: 210, height: 44, rx: 8, fill: "rgba(90,167,240,0.04)", stroke: C.grey, opacity: 0 }, g));
      a.push(TX(g, 665, 136, "generate y_t (plain LM)", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      arrow(770, 130, 802, 130, C.grey, g);
      a.push(S("rect", { x: 810, y: 108, width: 90, height: 44, rx: 8, fill: "rgba(192,132,252,0.10)", stroke: C.purple, opacity: 0 }, g));
      a.push(TX(g, 855, 136, "+ ISUSE", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      /* yes-branch */
      arrow(365, 152, 365, 182, C.teal, g);
      a.push(TX(g, 380, 172, "yes · P(yes) > 0.2", { "font-size": 12.5, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 240, y: 190, width: 250, height: 40, rx: 8, fill: "rgba(90,167,240,0.04)", stroke: C.blue, opacity: 0 }, g));
      a.push(TX(g, 365, 215, "Contriever · top-5 passages", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      /* three passage branches */
      var rows = [
        { y: 250, c: C.teal, tag: "d1", txt: "ISREL = relevant · segment · ISSUP = fully supported", verdict: "wins beam", vc: C.teal },
        { y: 296, c: C.orange, tag: "d2", txt: "ISREL = irrelevant · no direct evidence", verdict: "dropped", vc: C.dim },
        { y: 342, c: C.red, tag: "d3", txt: "segment · ISSUP = partially supported", verdict: "dropped", vc: C.dim }
      ];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        a.push(S("rect", { x: 70, y: r.y, width: 70, height: 38, rx: 8, fill: "rgba(90,167,240,0.04)", stroke: r.c, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 105, r.y + 25, r.tag, { "font-size": 15, "font-weight": 800, fill: r.c, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, 156, r.y + 25, r.txt, { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        a.push(TX(g, 640, r.y + 25, r.verdict, { "font-size": 13.5, "font-weight": 700, fill: r.vc, opacity: 0 }));
      }
      a.push(TX(g, 70, 402, "f(y_t, d) = p(y_t | x, d, y<t) + sum_G w_G · s_G      weights 1.0 / 1.0 / 0.5 · beam width 2 · greedy within segment", { "font-size": 13, fill: C.ink, opacity: 0 }));
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 4 — training: GPT-4 -> critic -> 145,619 pairs -> plain LM loss ============ */
  step("Step 4 - Training (Section 3.2): hand-annotating critique is expensive, so GPT-4 is the teacher. 4k-20k labeled examples per token type are collected by prompting it, then distilled into a critic C initialized from Llama2-7B with plain conditional LM loss (Eq. 1) - the critic matches GPT-4 above 90% on most categories. The critic then annotates 145,619 instruction-output pairs offline: inserting Retrieve decisions, passages, and ISREL / ISSUP / ISUSE tokens (Figure 2). The generator M (Llama2 7B/13B) is fine-tuned on that corpus with the standard next-token objective (Eq. 2), with retrieved passages masked from the loss. No PPO, no reward model.",
    "GPT-4 teaches a small critic · critique inserted offline into the corpus · plain LM loss",
    function (g) {
      var a = [];
      var arrow = arrowFn(a);
      function box(x, head, color, lines) {
        a.push(S("rect", { x: x, y: 120, width: 250, height: 126, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 18, 148, head, { "font-size": 13, "font-weight": 800, fill: color, opacity: 0 }));
        for (var i = 0; i < lines.length; i++) {
          a.push(TX(g, x + 18, 174 + i * 22, lines[i], { "font-size": 12.5, fill: C.sub, opacity: 0 }));
        }
      }
      box(60, "1 · GPT-4 LABELS", C.orange, [
        "prompted per token type",
        "4k-20k examples each",
        "agrees with human",
        "judgments on most types"
      ]);
      arrow(310, 183, 360, 183, C.line, g);
      box(368, "2 · CRITIC C", C.blue, [
        "Llama2-7B initialized",
        "LM loss on labels (Eq. 1)",
        ">90% agreement with",
        "GPT-4 on most types"
      ]);
      arrow(618, 183, 668, 183, C.line, g);
      box(676, "3 · GENERATOR M", C.teal, [
        "critic annotates pairs",
        "offline (Figure 2)",
        "next-token loss (Eq. 2)",
        "passages masked from loss"
      ]);
      a.push(TX(g, 60, 292, "Eq. 1   max_C  E log p_C(r | x, y)          Eq. 2   max_M  E log p_M(y, r | x)", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 60, 318, "r = the reflection tokens (Retrieve / critique values); the critique is computed offline and inserted into the data - the generator just learns to predict it.", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 360, "No PPO · no reward model · no RLHF loop - critique becomes ordinary training data.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, fs: 30, label: "critic vs GPT-4 agreement" },
        { x: 480, c: C.teal, fs: 30, label: "instruction pairs annotated" },
        { x: 760, c: C.orange, fs: 30, label: "PPO steps needed" }
      ]);
      cnt.set([">90%", "145,619", "0"]);
      var fade = makeFader(a);
      return { update: fade };
    });
  /* ============ scene 5 — ablation: which pieces carry the weight ============ */
  step("Step 5 - What carries the weight (Table 3a, 50k-instance 7B model): ASQA exact match drops from 32.1 to 18.1 when the critic-trained tokens are removed, to 30.6 with ISSUP taken out of the ranking, and to 28.6 when inference reverts to always taking the top-1 passage like standard RAG. PopQA falls 45.5 to 41.8 under top-1 retrieval and collapses to 24.7 with no retrieval at test time. The knobs also work as a dial: raising the ISSUP weight lifts citation precision while MAUVE fluency dips (Figure 3b).",
    "critic tokens are the biggest lever · adaptive retrieval beats fixed top-1 RAG",
    function (g) {
      var a = [];
      var bars = [
        { v: 32.1, c: C.teal, name: "SELF-RAG (50k)" },
        { v: 31.0, c: C.blue, name: "No Retriever" },
        { v: 30.6, c: C.grey, name: "Remove ISSUP" },
        { v: 28.6, c: C.orange, name: "Retrieve top 1" },
        { v: 18.1, c: C.red, name: "No Critic" }
      ];
      a.push(TX(g, 70, 132, "ASQA exact match (%)", { "font-size": 13, "font-weight": 700, fill: C.dim, opacity: 0 }));
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i], y = 150 + i * 40;
        a.push(TX(g, 70, y + 19, b.name, { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        a.push(S("rect", { x: 300, y: y, width: b.v * 7.5, height: 26, rx: 4, fill: b.c, opacity: 0 }, g));
        a.push(TX(g, 300 + b.v * 7.5 + 10, y + 19, b.v.toFixed(1), { "font-size": 13.5, "font-weight": 800, fill: b.c, opacity: 0 }));
      }
      a.push(TX(g, 640, 152, "Figure 3b - one knob:", { "font-size": 13, "font-weight": 800, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 640, 180, "raise ISSUP weight:", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 640, 202, "citation precision up,", { "font-size": 13, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 640, 224, "MAUVE fluency down.", { "font-size": 13, fill: C.red, opacity: 0 }));
      a.push(TX(g, 640, 260, "threshold 0.2 tunes", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 640, 282, "how often retrieval fires.", { "font-size": 13, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, fs: 32, label: "ASQA em - full model" },
        { x: 480, c: C.red, fs: 32, label: "ASQA em - No Critic" },
        { x: 760, c: C.blue, fs: 32, label: "ASQA MAUVE (Table 2)" }
      ]);
      cnt.set(["32.1", "18.1", "74.3"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 6 — headline: Table 2 ============ */
  step("Step 6 - Headline (Table 2): on PopQA long-tail questions, Self-RAG 7B scores 54.9 and 13B 55.8 - above Ret-ChatGPT (50.8), ChatGPT (29.3) and every open RAG baseline - from a 7B model fine-tuned on 145,619 pairs. The gains carry across tasks: PubHealth 72.4 (ChatGPT 70.1), biography FactScore 81.2 (ChatGPT 71.8), and ASQA citation precision 66.9 / 70.3 versus 2.9-5.0 for the RAG baselines. Same data without reflection tokens (Llama2-FT, 48.7) lands far below - the framework, not just the data, does the work.",
    "7B self-reflective model beats ChatGPT and RAG on most tasks · citation precision 66.9 vs <= 7.2",
    function (g) {
      var a = [];
      var bars = [
        { v: 14.7, c: C.grey, name: "Llama2-7B" },
        { v: 29.3, c: C.orange, name: "ChatGPT" },
        { v: 38.2, c: C.blue, name: "RAG Llama2-7B" },
        { v: 50.8, c: C.purple, name: "Ret-ChatGPT" },
        { v: 54.9, c: C.teal, name: "Self-RAG 7B" },
        { v: 55.8, c: C.teal, name: "Self-RAG 13B" }
      ];
      a.push(TX(g, 70, 122, "PopQA accuracy (%) - long-tail questions", { "font-size": 13, "font-weight": 700, fill: C.dim, opacity: 0 }));
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i], y = 140 + i * 40;
        a.push(TX(g, 70, y + 19, b.name, { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        a.push(S("rect", { x: 280, y: y, width: b.v * 5, height: 26, rx: 4, fill: b.c, opacity: 0 }, g));
        a.push(TX(g, 280 + b.v * 5 + 10, y + 19, b.v.toFixed(1), { "font-size": 13.5, "font-weight": 800, fill: b.c, opacity: 0 }));
      }
      a.push(TX(g, 640, 160, "Other tasks (Table 2):", { "font-size": 13, "font-weight": 800, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 640, 190, "PubHealth  72.4 vs ChatGPT 70.1", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 640, 214, "Bio FactScore  81.2 vs 71.8", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 640, 238, "ASQA prec  66.9/70.3 vs RAG 2.9-5.0", { "font-size": 13, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, fs: 32, label: "PopQA - Self-RAG 7B" },
        { x: 480, c: C.teal, fs: 32, label: "Bio FactScore - Self-RAG 7B" },
        { x: 760, c: C.teal, fs: 32, label: "ASQA cite prec - 7B" }
      ]);
      cnt.set(["54.9", "81.2", "66.9"]);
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
    TX(svg, 40, 54, "Self-RAG: learning to retrieve, generate, and critique", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Akari Asai, Zeqiu Wu, Yizhong Wang, Avirup Sil, Hannaneh Hajishirzi · ICLR 2024", { "font-size": 17, fill: C.sub });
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