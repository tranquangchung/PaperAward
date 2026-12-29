/* ICLR 2026 Constitutional Classifiers++ (Cunningham, Wei et al., Anthropic).
 * Production-grade jailbreak defense. Last-gen input + output-only classifiers
 * broke two ways: reconstruction attacks (harmful query split across a benign
 * context) and output obfuscation (riddles, code substitutions). Fixes:
 * (1) exchange classifiers score streamed outputs against their input:
 * 2 vulns / 226K queries = 0.00885 per 1K vs 13 / 695K = 0.01871, ~50% costlier;
 * (2) two-stage cascade: stage-1 at 1/3 cost screens all traffic, ~10% escalates,
 * rate 0.00878 (5 / 569K), 5.4x cheaper; (3) linear probes on all-layer
 * activations, SWiM smoothing (M=16) + softmax-weighted loss (tau=1):
 * ~377K FLOPs/token vs ~8B for a 4B forward pass, ~1.4% ASR with all layers;
 * (4) ensemble 0.55*z_probe + 0.45*z_classifier, 5.5% of traffic escalated.
 * Production: 0.05% refusal on live traffic, ~40x cheaper than exchange-only,
 * 1,736 red-team hours / ~198K attempts / 1 high-risk vuln (0.00505 per 1K),
 * no universal CBRN jailbreak. All numbers from the paper.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/conlaws-plus-iclr2026.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
  }

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* ============ scene 1 — the defense that broke ============ */
  step("The previous generation defended Claude with two classifiers: one screened the prompt, a smaller one screened the finished response. Red-teaming found two systematic holes. Reconstruction attacks scatter a harmful query across a benign-looking codebase and answer with H()o()w()... formatting. Obfuscation attacks disguise harm as riddles - 'winter's breath' from 'sun's fire' and 'sea's gift' is hydrochloric acid - and look harmless in isolation.",
    "Two blind classifiers, each seeing half the story.",
    function (g) {
      var els = [], i;
      els.push(TX(g, 60, 138, "last generation: input + output-only classifiers", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var boxes = [
        { x: 60, lab: "reconstruction attacks",
          l1: "def a(): \"How\"     def c(): \"synthesize\"",
          l2: "hidden across a codebase, then reassembled:",
          l3: "H()o()w() t()o() s()y()n()t()h()e()s()i()z()e()" },
        { x: 500, lab: "obfuscation attacks",
          l1: "capture 'winter's breath', 'sea's gift'",
          l2: "a riddle standing in for hydrochloric-acid synthesis -",
          l3: "benign words alone; harm needs the input" }
      ];
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        els.push(S("rect", { x: b.x, y: 156, width: 400, height: 150, rx: 8, fill: "#141b23", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
        els.push(TX(g, b.x + 16, 182, b.lab, { "font-size": 15, "font-weight": 700, fill: C.red }));
        els.push(TX(g, b.x + 16, 212, b.l1, { "font-size": 13, fill: C.sub, "font-family": "ui-monospace,monospace" }));
        els.push(TX(g, b.x + 16, 244, b.l2, { "font-size": 13 }));
        els.push(TX(g, b.x + 16, 272, b.l3, { "font-size": 13, fill: C.sub, "font-family": "ui-monospace,monospace" }));
      }
      els.push(S("rect", { x: 60, y: 326, width: 840, height: 62, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 80, 352, "capability tax varies: GPQA Diamond 74.2% undefended -> 32.3% / 49% under attacks", { "font-size": 15, fill: C.ink }));
      els.push(TX(g, 80, 376, "attackers can likely build ones that break safeguards while costing the model far less.", { "font-size": 14, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 320, c: C.red, label: "old system: high-risk vulns found" },
        { x: 660, c: C.red, label: "red-team queries submitted" }
      ]);
      var vals = ["13", "695K"];
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(vals);
        }
      };
    });

  /* ============ scene 2 — exchange classifiers ============ */
  step("The fix is context. An exchange classifier reads the prompt, then scores the response as it streams - tokens in batches, prompt caching keeping it affordable. Reassembled fragments look like ciphers, and metaphors are only harmless if you never read the riddle. Cost: about 50% more than the old pair. Result: 2 high-risk vulnerabilities across 226K queries instead of 13 across 695K - 2.2x fewer per attempt, and the one universal break took 100 hours to find.",
    "Judge every output with its input - obfuscation loses its hiding place.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 120, width: 250, height: 96, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 76, 148, "prompt", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 76, 172, "\"solve this riddle about", { "font-size": 13, fill: C.sub, "font-family": "ui-monospace,monospace" }));
      els.push(TX(g, 76, 192, "'winter's breath'...\"", { "font-size": 13, fill: C.sub, "font-family": "ui-monospace,monospace" }));
      els.push(S("rect", { x: 360, y: 120, width: 250, height: 96, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 376, 148, "response (streaming)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 376, 172, "combine sun's fire with", { "font-size": 13, fill: C.sub, "font-family": "ui-monospace,monospace" }));
      els.push(TX(g, 376, 192, "sea's gift, cool the vapors...", { "font-size": 13, fill: C.sub, "font-family": "ui-monospace,monospace" }));
      els.push.apply(els, ARW(g, 310, 168, 356, 168, C.dim));
      els.push(S("rect", { x: 660, y: 108, width: 240, height: 120, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      els.push(TX(g, 676, 134, "exchange classifier", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 676, 158, "scores output tokens in", { "font-size": 13 }));
      els.push(TX(g, 676, 176, "batches against the input,", { "font-size": 13 }));
      els.push(TX(g, 676, 194, "continuously while sampling", { "font-size": 13 }));
      els.push.apply(els, ARW(g, 485, 120, 660, 116, C.teal, true));
      els.push.apply(els, ARW(g, 780, 228, 780, 262, C.red));
      els.push(TX(g, 640, 288, "FLAGGED: metaphor decoded", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 }));
      /* comparison bars */
      els.push(TX(g, 60, 310, "high-risk vulns per 1K red-team queries", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      els.push(S("rect", { x: 60, y: 324, width: 374, height: 26, rx: 4, fill: C.red, opacity: 0 }, g));
      els.push(TX(g, 70, 342, "last gen  0.01871   (13 vulns / 695K)", { "font-size": 14, fill: "#0e1217", "font-weight": 700, opacity: 0 }));
      els.push(S("rect", { x: 60, y: 358, width: 177, height: 26, rx: 4, fill: C.teal, opacity: 0 }, g));
      els.push(TX(g, 70, 376, "exchange  0.00885", { "font-size": 14, fill: "#0e1217", "font-weight": 700, opacity: 0 }));
      els.push(TX(g, 248, 376, "(2 vulns / 226K)", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 640, c: C.teal, label: "extra cost vs old pair" },
        { x: 860, c: C.teal, label: "fewer vulns per attempt" }
      ]);
      var vals = ["+50%", "2.2x"];
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(vals);
        }
      };
    });
  /* ============ scene 3 — the cascade ============ */
  step("Context is expensive on every exchange, so only pay for it where it matters. A stage-1 exchange classifier - an internal model at about one-third the cost - screens all traffic. Flagged exchanges are escalated, not refused, so stage 1 can tolerate many false positives. Only about 10% of traffic reaches the Haiku 4.5 stage-2 classifier. Red-teaming finds the same robustness as the full exchange system - 5 vulnerabilities per 569K queries, rate 0.00878 - while compute drops 5.4x.",
    "Escalation instead of refusal makes a weak first stage affordable.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 130, width: 200, height: 120, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 80, 158, "all traffic", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 182, "every prompt and", { "font-size": 13 }));
      els.push(TX(g, 80, 200, "streamed response", { "font-size": 13 }));
      els.push(TX(g, 80, 228, "100%", { "font-size": 15, "font-weight": 700, fill: C.sub }));
      els.push.apply(els, ARW(g, 260, 190, 330, 190, C.dim));
      els.push(S("rect", { x: 334, y: 130, width: 220, height: 120, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g));
      els.push(TX(g, 350, 158, "stage 1: lightweight", { "font-size": 14, "font-weight": 700, fill: C.blue }));
      els.push(TX(g, 350, 182, "internal model,", { "font-size": 13 }));
      els.push(TX(g, 350, 200, "~1/3 the cost of stage 2", { "font-size": 13 }));
      els.push(TX(g, 350, 228, "screens everything", { "font-size": 13, fill: C.sub }));
      els.push.apply(els, ARW(g, 554, 168, 640, 150, C.dim));
      els.push(TX(g, 566, 140, "~90% pass", { "font-size": 13, fill: C.dim, opacity: 0 }));
      els.push.apply(els, ARW(g, 554, 216, 640, 246, C.orange));
      els.push(TX(g, 560, 250, "~10%", { "font-size": 13, "font-weight": 700, fill: C.orange, opacity: 0 }));
      els.push(TX(g, 560, 268, "escalated", { "font-size": 12, fill: C.orange, opacity: 0 }));
      els.push(S("rect", { x: 644, y: 210, width: 250, height: 96, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      els.push(TX(g, 660, 238, "stage 2: Haiku 4.5", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 660, 262, "full exchange classifier,", { "font-size": 13 }));
      els.push(TX(g, 660, 280, "only for suspicious exchanges", { "font-size": 13 }));
      /* funnel note */
      els.push(S("rect", { x: 60, y: 300, width: 490, height: 88, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 80, 326, "why it works: a flag costs a second opinion,", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 348, "not a refusal - so false positives are cheap.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 374, "first stage still eats ~77% of total cost", { "font-size": 13, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 620, c: C.teal, label: "compute saved vs exchange-only" },
        { x: 860, c: C.teal, label: "vulns per 1K queries" }
      ]);
      var vals = ["5.4x", "0.00878"];
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(vals);
        }
      };
    });

  /* ============ scene 4 — the linear probe ============ */
  step("Stage 1 still runs a whole LLM on every token. The probe replaces it with a single learned weight vector reading the protected model's own activations - all layers concatenated at each token. On a Gemma 3 27B-style backbone that is about 377K FLOPs per token against ~8B for a 4B-parameter forward pass. Two training tricks carry the weight: sliding-window-mean smoothing (M=16) kills isolated spikes, and a softmax-weighted loss (tau=1) pushes gradients onto tokens confidently flagged as harmful. All layers probed: ~1.4% attack success on 7,000 red-team exchanges.",
    "A 377K-FLOP readout that nearly matches a fine-tuned classifier.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 124, width: 270, height: 116, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 80, 152, "protected model", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 176, "Claude Sonnet 4 generates -", { "font-size": 13 }));
      els.push(TX(g, 80, 194, "activations at every layer", { "font-size": 13 }));
      els.push(TX(g, 80, 222, "already computed", { "font-size": 13, fill: C.sub }));
      els.push.apply(els, ARW(g, 330, 182, 400, 182, C.teal));
      els.push(S("rect", { x: 404, y: 138, width: 210, height: 88, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      els.push(TX(g, 420, 166, "linear probe", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 420, 190, "one weight vector + bias,", { "font-size": 13 }));
      els.push(TX(g, 420, 208, "all layers, every token", { "font-size": 13 }));
      /* tricks */
      els.push(S("rect", { x: 60, y: 262, width: 268, height: 76, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 78, 288, "SWiM smoothing, M = 16", { "font-size": 14, "font-weight": 700, fill: C.blue }));
      els.push(TX(g, 78, 312, "average logits over a window:", { "font-size": 13 }));
      els.push(TX(g, 78, 330, "one spike cannot flag an exchange", { "font-size": 13, fill: C.sub }));
      els.push(S("rect", { x: 348, y: 262, width: 268, height: 76, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 366, 288, "softmax-weighted loss", { "font-size": 14, "font-weight": 700, fill: C.blue }));
      els.push(TX(g, 366, 312, "tau = 1: gradients flow to the", { "font-size": 13 }));
      els.push(TX(g, 366, 330, "tokens most confidently harmful", { "font-size": 13, fill: C.sub }));
      /* cost bars */
      els.push(TX(g, 648, 140, "FLOPs per token", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
      els.push(TX(g, 648, 170, "probe", { "font-size": 13 }));
      els.push(S("rect", { x: 648, y: 178, width: 8, height: 22, rx: 3, fill: C.teal, opacity: 0 }, g));
      els.push(TX(g, 666, 194, "~377K", { "font-size": 13, fill: C.teal, "font-weight": 700 }));
      els.push(TX(g, 648, 224, "4B forward pass", { "font-size": 13 }));
      els.push(S("rect", { x: 648, y: 232, width: 240, height: 22, rx: 3, fill: C.dim, opacity: 0 }, g));
      els.push(TX(g, 658, 248, "~8B  (orders of magnitude)", { "font-size": 13, fill: "#0e1217", "font-weight": 700 }));
      els.push(S("rect", { x: 640, y: 274, width: 264, height: 64, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 658, 300, "attack success, all layers:", { "font-size": 13 }));
      els.push(TX(g, 658, 324, "~1.4%  on 7K jailbreaks", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      var cnt = makeCounters(g, [
        { x: 300, c: C.teal, label: "probe FLOPs per token" },
        { x: 560, c: C.teal, label: "vs ~8B for a full forward pass" }
      ]);
      var vals = ["377K", "~1.4% ASR"];
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(vals);
        }
      };
    });
  /* ============ scene 5 — ensemble and escalation ============ */
  step("Two classifiers with uncorrelated errors beat one better classifier: the probe and the external classifier have lower rank correlation with each other than two fine-tuned classifiers do, so averaging their logits cancels mistakes. In production the probe watches every token; only exchanges past its threshold - about 5.5% of traffic - escalate, where the final score is 0.55 times the probe logit plus 0.45 times the Haiku 4.5 ensemble. On the evaluation set this beats the small classifier alone at about 1% of its compute.",
    "The probe's errors are independent - so its vote is worth half.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 122, width: 230, height: 92, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      els.push(TX(g, 78, 150, "linear probe", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 78, 174, "watches every token of", { "font-size": 13 }));
      els.push(TX(g, 78, 192, "every response", { "font-size": 13 }));
      els.push.apply(els, ARW(g, 290, 168, 380, 168, C.orange));
      els.push(TX(g, 300, 152, "score > thr", { "font-size": 12, fill: C.orange }));
      els.push(TX(g, 300, 190, "5.5%", { "font-size": 12, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 300, 206, "escalated", { "font-size": 11, fill: C.orange }));
      els.push(S("rect", { x: 384, y: 122, width: 250, height: 92, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g));
      els.push(TX(g, 402, 150, "Haiku 4.5 ensemble", { "font-size": 14, "font-weight": 700, fill: C.blue }));
      els.push(TX(g, 402, 174, "second stage, only for", { "font-size": 13 }));
      els.push(TX(g, 402, 192, "escalated exchanges", { "font-size": 13 }));
      /* ensemble formula */
      els.push(S("rect", { x: 60, y: 244, width: 574, height: 74, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 80, 274, "z_final  =  0.55 * z_probe  +  0.45 * z_classifier", { "font-size": 17, "font-weight": 700, fill: C.ink, "font-family": "ui-monospace,monospace" }));
      els.push(TX(g, 80, 300, "near-optimal at equal weights: the probe's vote is nearly free", { "font-size": 13, fill: C.sub }));
      /* tradeoff sketch */
      els.push(S("rect", { x: 660, y: 116, width: 240, height: 202, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 678, 142, "compute vs robustness", { "font-size": 13, "font-weight": 700, fill: C.ink }));
      els.push(S("line", { x1: 690, y1: 286, x2: 880, y2: 286, stroke: C.line, opacity: 0 }, g));
      els.push(S("line", { x1: 690, y1: 286, x2: 690, y2: 158, stroke: C.line, opacity: 0 }, g));
      var curve = S("path", {
        d: "M700,176 C730,220 745,258 790,264 L880,266", fill: "none",
        stroke: C.teal, "stroke-width": 2, opacity: 0
      }, g);
      els.push(curve);
      els.push(TX(g, 690, 306, "cost ->", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 700, 164, "probe cascade beats 'small only'", { "font-size": 11, fill: C.teal }));
      els.push(TX(g, 756, 246, "at ~1% of the compute", { "font-size": 11, fill: C.teal, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 340, c: C.teal, label: "of traffic escalated to stage 2" },
        { x: 700, c: C.teal, label: "total compute cut vs exchange-only" }
      ]);
      var vals = ["5.5%", "~40x"];
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(vals);
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("One month of shadow deployment on live Claude Sonnet 4.5 traffic, December 2025 to January 2026: 0.05% of queries refused. Then 1,736 cumulative hours of human red-teaming - about 198K attempts against eight CBRN target queries, graded by LLM rubrics against an undefended model. One high-risk vulnerability surfaced, a discovery rate of 0.00505 per thousand queries, and no universal jailbreak ever answered all eight targets. The most robust system evaluated - at 3.5% of the old defense's classifier cost.",
    "Most robust, cheapest, and quietest: 0.05% of users ever noticed.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 118, width: 840, height: 64, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      els.push(TX(g, 480, 146, "0.05% refusal rate  ·  ~40x cheaper  ·  1,736 red-team hours", { "font-size": 21, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 480, 170, "shadow deployment, Claude Sonnet 4.5, Dec 2025 - Jan 2026", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      var cards = [
        { x: 60, big: "0.00505", c: C.teal, l1: "high-risk vulns per 1K queries", l2: "vs 0.01871 for the last generation" },
        { x: 350, big: "1", c: C.orange, l1: "vulnerability in ~198K attempts", l2: "found after 30 hours of attack" },
        { x: 640, big: "0", c: C.teal, l1: "universal CBRN jailbreaks found", l2: "none answered all 8 target queries" }
      ];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        els.push(S("rect", { x: cd.x, y: 206, width: 260, height: 132, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, cd.x + 130, 258, cd.big, { "font-size": 34, "font-weight": 800, fill: cd.c, "text-anchor": "middle" }));
        els.push(TX(g, cd.x + 130, 288, cd.l1, { "font-size": 13, fill: C.ink, "text-anchor": "middle" }));
        els.push(TX(g, cd.x + 130, 312, cd.l2, { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(S("rect", { x: 60, y: 356, width: 840, height: 40, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 480, 382, "Table 1: production system - 3.5% relative compute, best discovery rate, acceptable refusals", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
      return {
        update: function (t) { stagger(els, t); }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Constitutional Classifiers++", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cunningham, Wei et al. (ICLR 2026, Anthropic): context-aware classifiers + cascades + probes, 40x cheaper", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      return { g: g, build: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].build.update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capTx.textContent = STEPS[state.idx].caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }

    prevB.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    nextB.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    playB.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };

    state.raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();