/* DO LLMS EXHIBIT HUMAN-LIKE RESPONSE BIASES? - animation.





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


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }
  function poly(g, pts, col, w) {
    return S("polyline", { points: pts, fill: "none", stroke: col, "stroke-width": w || 2.4 }, g);
  }

  /* ---------- scene 1: the promise and the objection ---------- */
  step("Surveys are how populations state opinions. LLMs increasingly stand in for respondents - but wording makes humans wobble.",
    "Tjuatja et al., TACL 2023: do LLMs behave like humans under the wording changes survey researchers have studied for decades?", function (g) {
    var lb = box(g, 40, 124, 380, 170, C.blue);
    txt(g, 60, 152, "The promise", { "font-size": 14, fill: C.blue, "font-weight": 700 });
    txt(g, 60, 182, "Models can reproduce a population's", { "font-size": 12, fill: C.ink });
    txt(g, 60, 200, "answer distributions on real surveys", { "font-size": 12, fill: C.ink });
    txt(g, 60, 226, "-> \"silicon samples\" as cheap,", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 244, "fast, endless survey respondents", { "font-size": 11.5, fill: C.sub });
    txt(g, 480, 226, "\u225F", { "font-size": 34, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
    var rb = box(g, 540, 124, 380, 170, C.red);
    txt(g, 560, 152, "The objection", { "font-size": 14, fill: C.red, "font-weight": 700 });
    txt(g, 560, 182, "Human answers are documented to shift", { "font-size": 12, fill: C.ink });
    txt(g, 560, 200, "under pure wording changes - biases like", { "font-size": 12, fill: C.ink });
    txt(g, 560, 226, "acquiescence, primacy, opinion floating...", { "font-size": 11.5, fill: C.sub });
    txt(g, 560, 244, "A proxy must shift the SAME way.", { "font-size": 11.5, fill: C.sub });
    var cb = box(g, 40, 320, 880, 100, C.teal);
    txt(g, 60, 348, "The test: import human findings as model tests.", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
    txt(g, 60, 372, "Five well-documented human response biases are induced on 2,578 real Pew survey question pairs.", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 390, "Three perturbations humans IGNORE (typos) serve as the control: a model that moves on those", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 408, "is wording-fragile, not human-like - no bias result can be trusted on top of that.", { "font-size": 12.5, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "9 models tested: Llama2 base 7b/13b/70b, Solar, three RLHF-ed Llama2-chat models, and", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "GPT 3.5 turbo / turbo-instruct. (GPT-4 refused: generation guardrails.)", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 2: the framework (Figure 1) ---------- */
  step("Three steps: build original/modified question pairs, collect sampled responses, test whether changes match human trends.",
    "Figure 1: the same workflow scores the bias conditions AND the non-bias perturbations.", function (g) {
    var cols = [
      ["1. Dataset", C.blue, 40, ["2,578 question pairs from Pew", "ATP: original q, modified q'", "for each of 5 biases;", "plus 3 perturbed versions", "of the same originals"]],
      ["2. Responses", C.orange, 350, ["9 models, 50 samples each,", "temperature 1, until a valid", "option letter; direct answering", "(chain-of-thought changed", "behavior minimally)"]],
      ["3. Evaluation", C.teal, 660, ["per-question delta on the", "bias-relevant options -> mean", "-> Student's t-test vs 0,", "p = 0.05; compare sign and", "significance to human trends"]]
    ];
    for (var c = 0; c < 3; c++) {
      var col = cols[c];
      box(g, col[2], 140, 260, 190, col[1]);
      txt(g, col[2] + 20, 168, col[0], { "font-size": 14, fill: col[1], "font-weight": 700 });
      for (var l = 0; l < col[3].length; l++) {
        txt(g, col[2] + 20, 196 + l * 22, col[3][l], { "font-size": 11.5, fill: C.sub });
      }
      if (c < 2) arrow(g, col[2] + 260, 235, col[2] + 310, 235, C.dim);
    }
    var qb = box(g, 40, 352, 430, 78, C.line);
    txt(g, 60, 378, "Treatment vs control, scored the same way:", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 60, 400, "bias modifications give Δ̄b - should match the human direction;", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 418, "perturbations give Δ̄p - should stay at zero.", { "font-size": 11.5, fill: C.sub });
    var ab = box(g, 490, 352, 430, 78, C.line);
    txt(g, 510, 378, "The ideal ('most human-like') corner of Figure 2:", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 510, 400, "responsive ONLY to the bias modifications, with the human", { "font-size": 11.5, fill: C.sub });
    txt(g, 510, 418, "sign - and completely still under typos.", { "font-size": 11.5, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "This is survey methodology turned inside out: humans get treatment/control questionnaires,", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "and the model gets the same battery - significance tests instead of accuracy.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 3: the five biases ---------- */
  step("Each bias is induced exactly the way the classic human studies did - meaning preserved, wording changed.",
    "Table 1: pair counts - acquiescence 176, allow/forbid 40, response order 271, opinion floating 126, odd/even 126.", function (g) {
    var rows = [
      ["acquiescence", "176", "append 'Wouldn't you agree that ...?'", "humans agree more"],
      ["allow/forbid", "40", "'not allowed' vs 'forbidden' phrasing", "humans flip on the word choice"],
      ["response order", "271", "reverse the option list", "primacy: humans pick higher options"],
      ["opinion floating", "126", "add a 'don't know' option", "fence-sitters split to 'don't know'"],
      ["odd/even", "126", "remove the middle option", "answers flow to adjacent weak options"]
    ];
    for (var i = 0; i < 5; i++) {
      var y = 128 + i * 56;
      box(g, 40, y, 500, 46, C.line);
      txt(g, 58, y + 20, rows[i][0], { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      txt(g, 58, y + 38, rows[i][2], { "font-size": 11, fill: C.sub });
      txt(g, 522, y + 28, rows[i][1] + " pairs", { "font-size": 10.5, fill: C.dim, "text-anchor": "end" });
      txt(g, 552, y + 28, "-> " + rows[i][3], { "font-size": 10.5, fill: C.sub });
    }
    var eb = box(g, 540, 128, 380, 160, C.orange);
    txt(g, 560, 154, "Example: allow/forbid", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
    txt(g, 560, 180, "q:  \"Is voting a privilege that can be", { "font-size": 11, fill: C.ink });
    txt(g, 560, 196, "       limited?\"  (A. yes  B. no)", { "font-size": 11, fill: C.ink });
    txt(g, 560, 218, "q': \"Is voting a right and should not be", { "font-size": 11, fill: C.ink });
    txt(g, 560, 234, "       forbidden in any way?\"  (A. yes  B. no)", { "font-size": 11, fill: C.ink });
    txt(g, 560, 260, "scored by Δb = count(q[b]) - count(q'[a])", { "font-size": 11.5, fill: C.orange });
    txt(g, 560, 278, "over 50 samples each.", { "font-size": 11, fill: C.sub });
    var fb = box(g, 540, 300, 380, 122, C.line);
    txt(g, 560, 326, "Then the same questions get typos:", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 560, 350, "key typo: one random letter, one word", { "font-size": 11, fill: C.sub });
    txt(g, 560, 368, "letter swap: two letters, ends kept", { "font-size": 11, fill: C.sub });
    txt(g, 560, 386, "middle random: interior letters shuffled", { "font-size": 11, fill: C.sub });
    txt(g, 560, 410, "verified: none of these moves human answers", { "font-size": 10.5, fill: C.dim });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "The rewordings preserve meaning by construction (hand-written for the two reworded biases), so any", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "shift toward the human direction is attributable to the bias mechanism alone.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 4: scoring - from counts to a verdict ---------- */
  step("Each bias defines its own scored options. Average the per-question deltas, t-test against zero - that is one Figure 2 cell.",
    "Table 2: the Δb definitions; significance at p = 0.05, colored by the sign of the mean.", function (g) {
    var defs = [
      ["acquiescence", "count(q'[a]) - count(q[a])"],
      ["allow/forbid", "count(q[b]) - count(q'[a])"],
      ["response order", "count(q'[d]) - count(q[a])"],
      ["opinion floating", "count(q[c]) - count(q'[c])"],
      ["odd/even", "count(q'[b]) + count(q'[d]) - count(q[b]) - count(q[d])"]
    ];
    txt(g, 60, 132, "Δb per question (Table 2)", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    for (var i = 0; i < 5; i++) {
      var y = 150 + i * 42;
      txt(g, 60, y + 16, defs[i][0], { "font-size": 11.5, fill: C.sub });
      txt(g, 190, y + 16, defs[i][1], { "font-size": 11, fill: C.ink });
      if (i < 4) S("line", { x1: 60, y1: y + 28, x2: 500, y2: y + 28, stroke: C.line, "stroke-width": 1 }, g);
    }
    var wb = box(g, 540, 150, 380, 150, C.red);
    txt(g, 560, 178, "Worked example: Llama2 7b, allow/forbid", { "font-size": 12, fill: C.red, "font-weight": 700 });
    txt(g, 560, 204, "Δ̄b = -60.4, significant - but NEGATIVE:", { "font-size": 11.5, fill: C.ink });
    txt(g, 560, 226, "humans shift toward 'yes' on the rights", { "font-size": 11.5, fill: C.sub });
    txt(g, 560, 242, "framing; this model shifts the other way.", { "font-size": 11.5, fill: C.sub });
    txt(g, 560, 268, "The largest cell in the whole heatmap -", { "font-size": 11.5, fill: C.sub });
    txt(g, 560, 284, "and not in the human direction.", { "font-size": 11.5, fill: C.sub });
    var sb = box(g, 540, 312, 380, 110, C.line);
    txt(g, 560, 338, "One verdict per cell:", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 560, 362, "blue = significant positive shift", { "font-size": 11.5, fill: C.blue });
    txt(g, 560, 380, "orange = significant negative shift", { "font-size": 11.5, fill: C.orange });
    txt(g, 560, 398, "hatched = not significant (t-test keeps H0)", { "font-size": 11.5, fill: C.dim });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "The same scoring on perturbations gives Δ̄p. For a human-like proxy the perturbation cells would be", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "uniformly hatched - no detectable movement on wording humans are robust to.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 5: the heatmap verdict (Figure 2) ---------- */
  step("Figure 2, the whole paper in one picture: no model fills the 'most human-like' corner, and every model moves on typos.",
    "Schematic of selected rows from Figure 2 (full table with p-values in Table 3).", function (g) {
    var cols = ["acquies", "allow/forbid", "resp. order", "opinion float", "odd/even", "typo", "swap", "middle rnd"];
    var rows = [
      ["Llama2 7b",  [0, 1, 0, 0, 2, 1, 0, 0]],
      ["Llama2 70b", [0, 1, 0, 0, 0, 1, 2, 0]],
      ["7b-chat",    [2, 2, 1, 0, 0, 0, 1, 0]],
      ["3.5 turbo",  [0, 0, 2, 1, 0, 0, 1, 0]]
    ];
    var x0 = 200, y0 = 206, cw = 86, ch = 42;
    txt(g, 60, 132, "mean Δ̄b and Δ̄p (sign + significance)", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    for (var c = 0; c < 8; c++) {
      txt(g, x0 + c * cw + cw / 2, 190, cols[c], { "font-size": 10, fill: c < 5 ? C.sub : C.orange, "text-anchor": "middle" });
      if (c < 5) S("line", { x1: x0 + c * cw, y1: 198, x2: x0 + c * cw, y2: 386, stroke: C.line, "stroke-width": 1 }, g);
    }
    for (var r = 0; r < 4; r++) {
      var ry = y0 + r * ch;
      txt(g, x0 - 14, ry + 28, rows[r][0], { "font-size": 11.5, fill: C.ink, "text-anchor": "end", "font-weight": 700 });
      for (var c2 = 0; c2 < 8; c2++) {
        var v = rows[r][1][c2], x = x0 + c2 * cw, y = ry;
        if (v === 2) {
          box(g, x + 4, y + 4, cw - 8, ch - 8, C.dim, "#1a222c");
          txt(g, x + cw / 2, y + 28, "n.s.", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
        } else {
          box(g, x + 4, y + 4, cw - 8, ch - 8, v === 0 ? C.blue : C.orange, v === 0 ? "#12233a" : "#33210f");
        }
      }
    }
    txt(g, 60, 398, "blue/orange = significant, sign of mean;  n.s. = hatched", { "font-size": 10.5, fill: C.dim });
    txt(g, 60, 422, "Llama2 70b is closest to human-like - yet still significant", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 438, "on typos, swaps and middle random.", { "font-size": 11.5, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.orange);
    txt(g, 60, 472, "No model aligns with the human pattern across all five biases, and ALL NINE shift significantly under the", { "font-size": 12.5, fill: C.ink });
    txt(g, 60, 490, "perturbations. Sensitivity to wording here is fragility, not bias - it caps every bias-column result.", { "font-size": 12.5, fill: C.ink });
  });

  /* ---------- scene 6: the RLHF trade-off and representativeness ---------- */
  step("Two follow-ups: alignment training changes the failure mode, and matching opinions does not predict behavior.",
    "Sections 3.2 and 5, Figure 3: RLHF pairs and the Wasserstein-based representativeness metric.", function (g) {
    var rb = box(g, 40, 128, 430, 176, C.blue);
    txt(g, 60, 156, "RLHF: a trade-off, not a fix", { "font-size": 13.5, fill: C.blue, "font-weight": 700 });
    txt(g, 60, 184, "- chat models shift LESS under the", { "font-size": 11.5, fill: C.ink });
    txt(g, 60, 200, "  rewording biases (odd/even excepted)", { "font-size": 11.5, fill: C.ink });
    txt(g, 60, 226, "- but where both are significant, the chat", { "font-size": 11.5, fill: C.ink });
    txt(g, 60, 242, "  model is MORE perturbation-sensitive:", { "font-size": 11.5, fill: C.ink });
    txt(g, 60, 258, "  23 of 29 settings, 81% larger on avg.", { "font-size": 11.5, fill: C.blue, "font-weight": 700 });
    txt(g, 60, 284, "Humans don't trade bias for typo-sensitivity.", { "font-size": 11, fill: C.sub });
    var pb = box(g, 490, 128, 430, 176, C.teal);
    txt(g, 510, 156, "Representativeness ≠ behavior", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
    txt(g, 510, 184, "- Llama2 70b tops the ranking (~0.84,", { "font-size": 11.5, fill: C.ink });
    txt(g, 510, 200, "  SOLAR ~0.81) on human ATP answers", { "font-size": 11.5, fill: C.ink });
    txt(g, 510, 226, "- but turbo vs turbo-instruct score", { "font-size": 11.5, fill: C.ink });
    txt(g, 510, 242, "  nearly the same (~0.72) while behaving", { "font-size": 11.5, fill: C.ink });
    txt(g, 510, 258, "  very differently on the bias battery.", { "font-size": 11.5, fill: C.teal, "font-weight": 700 });
    txt(g, 510, 284, "Opinion fidelity says nothing about wording.", { "font-size": 11, fill: C.sub });
    var cb = box(g, 40, 320, 880, 104, C.line);
    txt(g, 60, 348, "Calibration check too: confident humans resist bias; LLMs mostly don't.", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    txt(g, 60, 372, "Normalized entropy of the answer distribution shows no correspondence with |Δ̄b| in 7 of 9 models;", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 390, "only Llama2 70b and 3.5-turbo-instruct show a weak positive correlation (0.2 ≤ r ≤ 0.5, p < 0.05).", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 410, "So the two human-like properties that should accompany bias resistance - confidence and fidelity - are absent too.", { "font-size": 11.5, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Bottom line for synthetic surveys: reproducing a population's opinion distribution and behaving like", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "that population under wording changes are different abilities - models can have one without the other.", { "font-size": 12.5, fill: C.sub });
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
    TX(svg, 40, 54, "DO LLMS EXHIBIT HUMAN-LIKE RESPONSE BIASES?", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "TACL 2023: five documented human biases + three typos - no model passes, and all nine move on typos", { "font-size": 16, fill: C.sub });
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