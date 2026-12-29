/* TIIF-BENCH: HOW DOES YOUR T2I MODEL FOLLOW YOUR INSTRUCTIONS? - animation.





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
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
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


  C.green = "#39d98a";
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function note(g, l1, l2) {
    box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, l1, { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, l2, { "font-size": 12.5, fill: C.sub });
  }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }

  /* ---------- scene 1: why old benchmarks fail ---------- */
  step("Existing T2I benchmarks reuse near-duplicate prompts at a few fixed lengths, then judge with bag-of-words scores or vague VLM prompts that hallucinate agreement.",
    "Unique-prompt rate (Fig. 2): GenEval 0.32, CompBench++ 0.39, GenAI Bench 0.25 - TIIF-Bench: 0.97.", function (g) {
    var rows = [["GenEval", 0.32], ["GenAI", 0.25], ["CompBench++", 0.39], ["DSGBench", 0.83], ["TIIF-Bench", 0.97]];
    var base = 380, sc = function (v) { return v * 210; };
    S("line", { x1: 60, y1: base, x2: 480, y2: base, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
    txt(g, 60, 132, "semantically unique prompts after de-duplication:", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    for (var i = 0; i < rows.length; i++) {
      var x = 70 + i * 82;
      var col = i === 4 ? C.green : "#3a4754";
      bar(g, x, base, 56, sc(rows[i][1]), col);
      txt(g, x + 28, base - sc(rows[i][1]) - 8, rows[i][1].toFixed(2), { "font-size": 11, fill: i === 4 ? C.green : C.dim, "text-anchor": "middle", "font-weight": i === 4 ? 700 : 400 });
      txt(g, x + 28, base + 18, rows[i][0], { "font-size": 9.5, fill: i === 4 ? C.green : C.sub, "text-anchor": "middle" });
    }
    box(g, 520, 120, 400, 300, C.line);
    txt(g, 540, 148, "and the judges fail too:", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 540, 180, "1. bag-of-words: CLIP/VQAScore accept", { "font-size": 10.5, fill: C.sub });
    txt(g, 540, 198, "'a boy is on the bottom of a bee'", { "font-size": 10.5, fill: C.red });
    txt(g, 540, 226, "2. coarse VLM prompts: 'evaluate this image'", { "font-size": 10.5, fill: C.sub });
    txt(g, 540, 244, "against the prompt' -> the judge reads the", { "font-size": 10.5, fill: C.sub });
    txt(g, 540, 262, "full caption and hallucinates agreement", { "font-size": 10.5, fill: C.red });
    txt(g, 540, 290, "3. four fixed prompt lengths hide", { "font-size": 10.5, fill: C.sub });
    txt(g, 540, 308, "length brittleness (SD 3.5 flips outputs", { "font-size": 10.5, fill: C.sub });
    txt(g, 540, 326, "on reworded prompts, Fig. 1)", { "font-size": 10.5, fill: C.sub });
    txt(g, 540, 356, "4. closed-API scorers = no reproduction", { "font-size": 10.5, fill: C.orange });
    txt(g, 540, 386, "TIIF-Bench fixes all four:", { "font-size": 11, fill: C.green, "font-weight": 700 });
    txt(g, 540, 404, "unique prompts, closed questions, open judge", { "font-size": 10.5, fill: C.green });
    note(g, "Fewer than 60% of prompts in many benchmarks are semantically unique - models can score well on memorized phrasings.",
      "Next: how TIIF-Bench builds 5,000 prompts that are unique, layered by difficulty, and tested at two lengths each.");
    return { update: function () {} };
  });

  /* ---------- scene 2: prompt construction ---------- */
  step("Concepts mined from CompBench++ and GenAI Bench are regrouped into ten dimensions, composed by GPT-4o over 36 attribute-pool combinations, then paraphrased long.",
    "5,000 prompts + 12,074 binary questions. Plus 150 text-rendering, 150 style, 100 designer-level prompts.", function (g) {
    var cats = [["Attributes", "Shape / Color / Texture", C.teal], ["Relations", "2D spatial / 3D / Action", C.blue], ["Reasoning", "Numeracy / Negation / Diff / Comp", C.purple]];
    for (var i = 0; i < 3; i++) {
      var y = 120 + i * 76;
      box(g, 40, y, 230, 62, cats[i][2]);
      txt(g, 155, y + 24, cats[i][0], { "font-size": 12, fill: cats[i][2], "font-weight": 700, "text-anchor": "middle" });
      txt(g, 155, y + 44, cats[i][1], { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 274, y + 31, 310, y + 31, C.dim);
    }
    box(g, 314, 158, 210, 76, C.line);
    txt(g, 419, 184, "GPT-4o composes prompts", { "font-size": 11.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 419, 204, "36 attribute-pool combinations,", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
    txt(g, 419, 220, "one meta-prompt each (Table 1)", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 528, 196, 566, 196, C.sub);
    box(g, 570, 130, 350, 132, C.line);
    txt(g, 590, 156, "+ real-world dimensions", { "font-size": 11.5, fill: C.ink, "font-weight": 700 });
    txt(g, 590, 180, "Text rendering: 150 (Lex-Art corpus)", { "font-size": 10.5, fill: C.sub });
    txt(g, 590, 198, "Style control: 150 + reference images", { "font-size": 10.5, fill: C.sub });
    txt(g, 590, 216, "at 5 aspect ratios (16:9 ... 9:16)", { "font-size": 10.5, fill: C.dim });
    txt(g, 590, 234, "Designer level: 100 hand-curated prompts", { "font-size": 10.5, fill: C.sub });
    arrow(g, 745, 266, 745, 300, C.sub);
    box(g, 570, 304, 350, 56, C.line);
    txt(g, 745, 326, "length augmentation", { "font-size": 11.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 745, 344, "every prompt -> short + long variant", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 566, 332, 530, 332, C.sub);
    box(g, 314, 304, 212, 56, C.green, "#12241c");
    txt(g, 420, 326, "5,000 prompts", { "font-size": 12.5, fill: C.green, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 420, 344, "TestMini: 554 prompts, 1,446 questions", { "font-size": 8.5, fill: C.green, "text-anchor": "middle" });
    txt(g, 60, 420, "Basic = single-category pairs (e.g., Shape+Color x100)   |   Advanced = cross-category pairs (33-50 each)", { "font-size": 10.5, fill: C.dim });
    note(g, "Layering difficulty by construction: attribute binding first, then relations, then reasoning - so a low score localizes the failure.",
      "TestMini keeps higher semantic uniqueness than the full set, for fast iteration without closed APIs.");
    return { update: function () {} };
  });

  /* ---------- scene 3: checklist scoring ---------- */
  step("Each prompt is decomposed into core concepts; a closed SOTA LLM writes yes/no questions with ground-truth answers fixed before any image exists.",
    "Score s = fraction of checklist answered correctly. The judge never sees the prompt itself.", function (g) {
    box(g, 40, 120, 300, 96, C.line);
    txt(g, 56, 146, "prompt (long):", { "font-size": 11, fill: C.dim, "font-weight": 700 });
    txt(g, 56, 166, "'A black cat is perched on the", { "font-size": 10.5, fill: C.sub });
    txt(g, 56, 182, "window sill, while a white cat", { "font-size": 10.5, fill: C.sub });
    txt(g, 56, 198, "rests below it.'", { "font-size": 10.5, fill: C.sub });
    arrow(g, 344, 168, 380, 168, C.sub);
    box(g, 384, 120, 240, 96, C.purple);
    txt(g, 504, 144, "decompose + closed LLM", { "font-size": 11, fill: C.purple, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 504, 164, "core concepts: black cat up,", { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
    txt(g, 504, 180, "white cat down", { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
    txt(g, 504, 200, "-> checklist + gold answers", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 628, 168, 664, 168, C.sub);
    box(g, 668, 110, 252, 116, C.line);
    txt(g, 684, 134, "binary checklist (gold pre-set):", { "font-size": 10, fill: C.dim, "font-weight": 700 });
    txt(g, 684, 156, "cat on the sill?       yes", { "font-size": 10, fill: C.sub });
    txt(g, 684, 174, "upper cat black?        yes", { "font-size": 10, fill: C.sub });
    txt(g, 684, 192, "lower cat white?        yes", { "font-size": 10, fill: C.sub });
    txt(g, 684, 210, "a dog in the image?     no", { "font-size": 10, fill: C.dim });
    S("rect", { x: 40, y: 260, width: 130, height: 80, rx: 6, fill: "#16222e", stroke: C.dim, "stroke-width": 1 }, g);
    S("rect", { x: 62, y: 276, width: 40, height: 30, rx: 3, fill: "#0c0f14", stroke: C.line, "stroke-width": 1 }, g);
    txt(g, 82, 322, "image", { "font-size": 9, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 174, 300, 210, 300, C.sub);
    box(g, 214, 260, 250, 80, C.green, "#12241c");
    txt(g, 339, 284, "TIIF Evaluator (Qwen3VL-8B)", { "font-size": 11, fill: C.green, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 339, 304, "sees image + ONE question;", { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
    txt(g, 339, 320, "thinks, then answers yes/no", { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 468, 300, 504, 300, C.sub);
    box(g, 508, 260, 412, 80, C.line);
    txt(g, 528, 286, "s = (1/N) sum I[a_i = gold_i]  ->  4/4 = 1.0", { "font-size": 12, fill: C.green, "font-weight": 700 });
    txt(g, 528, 310, "brown cat on top -> 3/4 = 0.75; the failure is", { "font-size": 10, fill: C.sub });
    txt(g, 528, 326, "localized to one checklist item, not a vague score", { "font-size": 10, fill: C.sub });
    txt(g, 60, 400, "closed questions cannot be talked into agreement: the gold answer was fixed before generation, and the judge never reads the prompt.", { "font-size": 11, fill: C.dim });
    note(g, "12,074 questions across 5,000 prompts; every dimension reports short and long scores, so length brittleness shows up as a gap.",
      "Next: making the judge itself reproducible - fine-tuning an open 8B VLM on 218K GPT-4o-annotated judgments.");
    return { update: function () {} };
  });

  /* ---------- scene 4: training the TIIF Evaluator ---------- */
  step("Off-the-shelf VLMs grade checklists poorly and GPT-4o is not reproducible, so the authors fine-tune Qwen3VL-8B on judgments annotated from 30 T2I models.",
    "Test set (560 human-balanced questions): off-the-shelf 84.11, GPT-4o 90.18, CoT 91.07 adopted, MLP head 91.43.", function (g) {
    txt(g, 60, 132, "evaluator accuracy on the human-balanced test set:", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    var rows = [["off-the-shelf", 84.11, "#3a4754"], ["direct pred.", 89.46, "#5aa7f0"], ["CoT (adopted)", 91.07, C.green], ["MLP head", 91.43, "#3a4754"], ["GPT-4o ref.", 90.18, C.orange]];
    var base = 380, sc = function (v) { return (v - 80) / 13 * 200; };
    S("line", { x1: 70, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
    txt(g, 70, 156, "bars start at 80", { "font-size": 10, fill: C.dim });
    for (var i = 0; i < rows.length; i++) {
      var x = 90 + i * 92;
      bar(g, x, base, 60, sc(rows[i][1]), rows[i][2]);
      txt(g, x + 30, base - sc(rows[i][1]) - 8, rows[i][1].toFixed(2), { "font-size": 10.5, fill: rows[i][2] === C.green ? C.green : C.dim, "text-anchor": "middle", "font-weight": rows[i][2] === C.green ? 700 : 400 });
      txt(g, x + 30, base + 18, rows[i][0], { "font-size": 9, fill: rows[i][2] === C.green ? C.green : C.sub, "text-anchor": "middle" });
    }
    box(g, 600, 120, 320, 268, C.line);
    txt(g, 620, 148, "the training corpus", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 620, 176, "30 T2I models x 2 rollouts x 5,000 prompts", { "font-size": 10.5, fill: C.sub });
    txt(g, 620, 194, "~300K images, 724K binary questions", { "font-size": 10.5, fill: C.sub });
    txt(g, 620, 220, "GPT-4o annotates with chain-of-thought", { "font-size": 10.5, fill: C.sub });
    txt(g, 620, 238, "-> balanced 109K yes + 109K no", { "font-size": 10.5, fill: C.sub });
    S("line", { x1: 616, y1: 258, x2: 904, y2: 258, stroke: C.line, "stroke-width": 1 }, g);
    txt(g, 620, 284, "why CoT and not the 91.43 MLP head?", { "font-size": 10.5, fill: C.dim });
    txt(g, 620, 304, "reasoning-based answers come with an", { "font-size": 10.5, fill: C.green });
    txt(g, 620, 322, "auditable chain of thought - every", { "font-size": 10.5, fill: C.green });
    txt(g, 620, 340, "judgment can be inspected and debugged", { "font-size": 10.5, fill: C.green });
    txt(g, 620, 366, "and 91.07 > 90.18: the open 8B model", { "font-size": 10.5, fill: C.sub });
    txt(g, 620, 380, "beats the closed frontier reference", { "font-size": 10.5, fill: C.sub });
    note(g, "One epoch per paradigm; the human-balanced 560-question set is held out exclusively for validation, never trained on.",
      "Result: instruction-following judged by an open, inspectable model - no closed API between a paper's claim and its score.");
    return { update: function () {} };
  });

  /* ---------- scene 5: GNED for text rendering ---------- */
  step("Checklists cannot grade typography, so rendered text gets GNED: OCR words are matched to prompt words by the Hungarian algorithm under edit distance.",
    "GNED = (sum NED over matching M + |m-n|) / max(m,n), in [0,1], 0 = perfect. Human agreement: 83/94/99%.", function (g) {
    box(g, 40, 120, 470, 92, C.line);
    txt(g, 60, 148, "GNED(P, G) = ( sum NED(p_i, g_j) + |m - n| ) / max(m, n)", { "font-size": 12.5, fill: C.green, "font-weight": 700 });
    txt(g, 60, 174, "P: words the prompt demands   G: words OCR finds in the image", { "font-size": 10, fill: C.sub });
    txt(g, 60, 194, "M: Hungarian matching   |m-n|: charge for missing + hallucinated words", { "font-size": 10, fill: C.dim });
    txt(g, 60, 244, "prompt: 'drink  tea  eat  cake  relax  enjoy  delight'", { "font-size": 10.5, fill: C.dim });
    var rows = [["Janus-Pro", "0.00", "0.95", "no word rendered cleanly"], ["SD 3.5", "1.00", "0.16", "all words, 'enjoy' distorted"], ["GPT-Image-1", "0.86", "0.14", "drops 'cake', rest crisp"]];
    for (var i = 0; i < 3; i++) {
      var y = 270 + i * 52;
      txt(g, 60, y + 18, rows[i][0], { "font-size": 11, fill: C.sub });
      txt(g, 190, y + 18, "Recall " + rows[i][1], { "font-size": 10.5, fill: C.dim });
      txt(g, 290, y + 18, "GNED " + rows[i][2], { "font-size": 11, fill: i === 2 ? C.green : C.ink, "font-weight": i === 2 ? 700 : 400 });
      txt(g, 380, y + 18, rows[i][3], { "font-size": 9.5, fill: C.dim });
    }
    box(g, 560, 120, 360, 212, C.line);
    txt(g, 580, 148, "vs old text metrics (100 human cases):", { "font-size": 11.5, fill: C.ink, "font-weight": 700 });
    var ag = [["OCR Recall", 83, "#3a4754"], ["PNED", 94, "#5aa7f0"], ["GNED", 99, C.green]];
    for (var j = 0; j < 3; j++) {
      var yy = 178 + j * 46;
      txt(g, 580, yy - 4, ag[j][0], { "font-size": 10.5, fill: ag[j][2] === C.green ? C.green : C.sub });
      bar(g, 580, yy + 26, ag[j][1] / 100 * 240, 18, ag[j][2]);
      txt(g, 580 + ag[j][1] / 100 * 240 + 8, yy + 20, ag[j][1] + "%", { "font-size": 10.5, fill: ag[j][2] === C.green ? C.green : C.dim });
    }
    txt(g, 580, 320, "pairwise-preference agreement", { "font-size": 9.5, fill: C.dim });
    note(g, "Recall ignores misspellings and extra words; PNED over-penalizes long prompts. GNED's symmetric penalty works at both lengths.",
      "Style prompts skip checklists entirely: the image is scored by CSD + DINOv3 similarity to an aspect-matched reference.");
    return { update: function () {} };
  });

  /* ---------- scene 6: the leaderboard ---------- */
  step("On TIIF-Bench, closed-source unified models lead, open diffusion follows, and rankings match blinded human judgments at Spearman rho 0.81-1.00 everywhere.",
    "Table 2, overall short/long: NB-Pro 93.1/93.3, GPT-Image-1 86.1/87.6, SD 3.5 69.5/68.5, Janus-Pro 65.5/66.6.", function (g) {
    var rows = [["Nano-Banana-Pro", 93.1, C.green], ["Emu3.5-Image", 88.4, "#5aa7f0"], ["FLUX.2 dev", 87.2, "#5aa7f0"], ["GPT-Image-1", 86.1, "#5aa7f0"], ["Bagel (AR)", 71.0, C.teal], ["SD 3.5", 69.5, "#3a4754"], ["Janus-Pro", 65.5, C.teal], ["PixArt-Sigma", 61.0, "#3a4754"]];
    txt(g, 60, 132, "overall instruction following, short prompts:", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    for (var i = 0; i < rows.length; i++) {
      var y = 150 + i * 36;
      var w = rows[i][1] / 100 * 330;
      bar(g, 230, y + 28, w, 24, rows[i][2]);
      txt(g, 220, y + 20, rows[i][0], { "font-size": 10.5, fill: rows[i][2] === C.green ? C.green : C.sub, "text-anchor": "end" });
      txt(g, 238 + w, y + 20, rows[i][1].toFixed(1), { "font-size": 11, fill: rows[i][2] === C.green ? C.green : C.dim, "font-weight": rows[i][2] === C.green ? 700 : 400 });
    }
    txt(g, 60, 442, "green: closed-source leader   |   blue: strong open/closed   |   teal: unified AR   |   gray: diffusion baseline", { "font-size": 9.5, fill: C.dim });
    box(g, 600, 130, 320, 200, C.line);
    txt(g, 620, 158, "human agreement (Spearman rho)", { "font-size": 11.5, fill: C.ink, "font-weight": 700 });
    txt(g, 620, 186, "CompBench++ expert models", { "font-size": 10.5, fill: C.sub });
    txt(g, 860, 186, "0.00 - 0.78", { "font-size": 10.5, fill: C.red, "text-anchor": "end" });
    txt(g, 620, 210, "CompBench++ coarse GPT", { "font-size": 10.5, fill: C.sub });
    txt(g, 860, 210, "0.36 - 0.79", { "font-size": 10.5, fill: C.orange, "text-anchor": "end" });
    txt(g, 620, 234, "TIIF-Bench (all dimensions)", { "font-size": 10.5, fill: C.green });
    txt(g, 860, 234, "0.81 - 1.00", { "font-size": 11, fill: C.green, "font-weight": 700, "text-anchor": "end" });
    txt(g, 620, 266, "10 blinded participants rank images", { "font-size": 9.5, fill: C.dim });
    txt(g, 620, 282, "per dimension; rho vs benchmark rank", { "font-size": 9.5, fill: C.dim });
    txt(g, 620, 306, "old protocols even invert rankings:", { "font-size": 10, fill: C.red });
    txt(g, 620, 322, "VQAScore ties models 8+ points apart", { "font-size": 10, fill: C.red });
    note(g, "Takeaway: instruction following is a checklist accuracy you can reproduce - and length robustness is now a measured score, not an anecdote.",
      "Remember: unique prompts + closed questions + open judge + GNED = T2I evaluation that agrees with humans.");
    return { update: function () {} };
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
    TX(svg, 40, 54, "TIIF-BENCH: HOW DOES YOUR T2I MODEL FOLLOW YOUR INSTRUCTIONS?", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ECCV 2025: 5,000 unique prompts + 12,074 closed yes/no questions, graded by a fine-tuned open VLM", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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