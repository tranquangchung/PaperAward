/* assets/anim/bitfit-arxiv2021.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/drqa-acl2017.js.
 * Usage: <script src="assets/anim/bitfit-arxiv2021.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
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
  function wordBox(g, x, y, w, text, style) {
    var h = 42, st = style || {};
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: st.fill || "#151c24",
      stroke: st.hl ? C.teal : C.line, "stroke-width": st.hl ? 2.5 : 1.5 }, g);
    TX(g, x + w / 2, y + 27, text, { "text-anchor": "middle",
      fill: st.dim ? C.dim : C.ink, "font-size": st.fs || 17, "font-weight": 700 });
  }
  function chip(g, x, y, w, text, col) {
    var c = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: 30, rx: 15, fill: "none",
      stroke: col, "stroke-width": 1.5 }, c);
    TX(c, x + w / 2, y + 20, text, { "text-anchor": "middle", fill: col, "font-size": 14, "font-weight": 700 });
    return c;
  }
  function fade(nodes, on) {
    for (var i = 0; i < nodes.length; i++) nodes[i].setAttribute("opacity", on ? 1 : 0);
  }
  function grp(g) { return S("g", {}, g); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* =====================================================================
   * Scene 1 — the problem: full fine-tuning copies the whole model
   * =================================================================== */
  step("The standard recipe adapts every parameter of the pretrained model to every task. It works well — " +
    "but each task now needs its own full checkpoint: BERT-large is ~340M parameters, about 1.3 GB in " +
    "float32, per task. Storage, sharing and serving all scale with the number of tasks.",
    "Full fine-tuning: every weight adapts — one full ~1.3 GB copy of the model per task.",
    function (g) {
      var gB = grp(g);
      wordBox(gB, 60, 210, 86, "x", { fs: 18 });
      arrow(gB, 150, 231, 196, 231, C.teal);
      S("rect", { x: 200, y: 168, width: 250, height: 128, rx: 10, fill: "#151c24", stroke: C.line, "stroke-width": 1.5 }, gB);
      TX(gB, 325, 194, "Transformer layer (×12)", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.ink });
      S("rect", { x: 218, y: 208, width: 102, height: 34, rx: 6, fill: "#3a2c14", stroke: C.orange, "stroke-width": 2 }, gB);
      TX(gB, 269, 230, "W  weights", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.orange });
      S("rect", { x: 330, y: 208, width: 102, height: 34, rx: 6, fill: "#3a2c14", stroke: C.orange, "stroke-width": 2 }, gB);
      TX(gB, 381, 230, "b  biases", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(gB, 325, 272, "attention + FFN — every param adapts", { "text-anchor": "middle", "font-size": 13, fill: C.sub });

      var gC = grp(g);
      arrow(gC, 454, 231, 512, 222, C.teal);
      S("rect", { x: 516, y: 190, width: 156, height: 64, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-width": 2 }, gC);
      TX(gC, 594, 216, "classifier", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(gC, 594, 240, "[CLS] → task labels", { "text-anchor": "middle", "font-size": 12, fill: C.sub });

      var gT = grp(g);
      TX(gT, 726, 156, "one full copy per task", { "font-size": 15, "font-weight": 700, fill: C.red });
      wordBox(gT, 726, 172, 180, "SQuAD · ≈1.3 GB", { dim: 1, fs: 14 });
      wordBox(gT, 726, 226, 180, "RTE · ≈1.3 GB", { dim: 1, fs: 14 });
      wordBox(gT, 726, 280, 180, "MNLI · ≈1.3 GB", { dim: 1, fs: 14 });
      arrow(gT, 676, 222, 720, 194, C.gray, "4 4");
      arrow(gT, 676, 226, 720, 248, C.gray, "4 4");
      arrow(gT, 676, 230, 720, 300, C.gray, "4 4");
      TX(gT, 726, 356, "storage · sharing · serving", { "font-size": 13, fill: C.dim });
      TX(gT, 726, 378, "all scale with N tasks", { "font-size": 13, fill: C.dim });

      var gN = grp(g);
      TX(gN, 60, 380, "Full fine-tuning reaches strong numbers (82.3 GLUE dev with BERT-base),", { "font-size": 15, fill: C.sub });
      TX(gN, 60, 406, "but the price is a complete new model for every task you add.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          fade([gB], t > 0.02); fade([gC], t > 0.25); fade([gT], t > 0.5); fade([gN], t > 0.75);
        }
      };
    });

  /* =====================================================================
   * Scene 2 — freeze the backbone
   * =================================================================== */
  step("BitFit's first move is subtractive: freeze every weight matrix and every normalization gain. " +
    "The pretrained features stop changing, so they cannot be overwritten by a small task dataset. " +
    "Gradients are allowed to flow into the bias vectors only — the additive shifts that sit after " +
    "each frozen computation.",
    "BitFit step 1: freeze all weights ❄ — gradients flow into the biases only.",
    function (g) {
      var gB = grp(g);
      wordBox(gB, 60, 210, 86, "x", { fs: 18 });
      arrow(gB, 150, 231, 196, 231, C.teal);
      S("rect", { x: 200, y: 168, width: 250, height: 128, rx: 10, fill: "#151c24", stroke: C.line, "stroke-width": 1.5 }, gB);
      TX(gB, 325, 194, "Transformer layer (×12)", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.ink });
      S("rect", { x: 218, y: 208, width: 102, height: 34, rx: 6, fill: "#1b222b", stroke: C.gray, "stroke-width": 2 }, gB);
      TX(gB, 269, 230, "W  frozen", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.dim });
      chip(gB, 226, 250, 88, "❄ no update", C.blue);
      S("rect", { x: 330, y: 208, width: 102, height: 34, rx: 6, fill: "#12352b", stroke: C.teal, "stroke-width": 2.5 }, gB);
      TX(gB, 381, 230, "b  trainable", { "text-anchor": "middle", "font-size": 14, "font-weight": 800, fill: C.teal });

      var gR = grp(g);
      TX(gR, 560, 180, "340M parameters frozen", { "font-size": 16, "font-weight": 700, fill: C.dim });
      TX(gR, 560, 212, "biases keep gradients", { "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(gR, 560, 252, "Features stop being overwritten by small", { "font-size": 14, fill: C.sub });
      TX(gR, 560, 274, "task datasets — less overfitting on RTE-style", { "font-size": 14, fill: C.sub });
      TX(gR, 560, 296, "tasks with only ~2.5k training examples.", { "font-size": 14, fill: C.sub });

      var gN = grp(g);
      TX(gN, 60, 380, "A frozen backbone + a handful of moving parts:", { "font-size": 15, fill: C.sub });
      TX(gN, 60, 406, "the model becomes a fixed feature extractor with tiny task-specific dials.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          fade([gB], t > 0.02); fade([gR], t > 0.4); fade([gN], t > 0.75);
        }
      };
    });
  /* =====================================================================
   * Scene 3 — the 8 trainable biases per layer
   * =================================================================== */
  step("Inside each frozen layer, BitFit unfreezes exactly eight bias vectors: the LayerNorm biases " +
    "(b_LN1, b_LN2), the attention biases (b_q, b_k, b_v), and the three feed-forward biases " +
    "(b_m1, b_m2, b_m3). Across 12 layers plus a fresh linear classifier on [CLS], that is 0.09% of " +
    "BERT-base's parameters — the entire trainable footprint of the method.",
    "8 biases × 12 layers + a small [CLS] head = 0.09% of parameters (0.08% for BERT-large).",
    function (g) {
      var names = ["b_q", "b_k", "b_v", "b_m1", "b_m2", "b_m3", "b_LN1", "b_LN2"];
      var gL = grp(g);
      TX(gL, 70, 140, "per BERT layer — 8 bias vectors", { "font-size": 15, "font-weight": 800, fill: C.ink });
      for (var i = 0; i < names.length; i++) {
        var y = 148 + i * 34;
        TX(gL, 70, y + 18, names[i], { "font-size": 16, "font-weight": 700, fill: C.teal });
        S("rect", { x: 170, y: y + 4, width: 150, height: 16, rx: 5, fill: "#12352b", stroke: C.teal, "stroke-width": 1.5 }, gL);
        TX(gL, 250, y + 16, "dim = hidden size", { "text-anchor": "middle", "font-size": 11, fill: C.dim });
      }

      var gM = grp(g);
      arrow(gM, 350, 260, 420, 260, C.teal);
      chip(gM, 430, 176, 220, "× 12 layers", C.blue);
      chip(gM, 430, 218, 220, "0.09% of all params", C.teal);
      chip(gM, 430, 260, 220, "no weights, no gains", C.dim);

      var gH = grp(g);
      S("rect", { x: 700, y: 168, width: 200, height: 92, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-width": 2.5 }, gH);
      TX(gH, 800, 198, "[CLS] classifier", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(gH, 800, 222, "fresh W_c, b_c", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      TX(gH, 800, 244, "the only new weights", { "text-anchor": "middle", "font-size": 12, fill: C.dim });

      var gN = grp(g);
      TX(gN, 70, 480 - 40, "Training: AdamW, LR 1e-4 – 1e-3, batch 16, ≤ 8 epochs, 5 random seeds.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          fade([gL], t > 0.02); fade([gM], t > 0.35); fade([gH], t > 0.55); fade([gN], t > 0.8);
        }
      };
    });

  /* =====================================================================
   * Scene 4 — train, then ship the delta
   * =================================================================== */
  step("Fine-tuning now only moves the biases from their pretrained values b₀ to task-specific values " +
    "b_F. Because nothing else changes, the 'model' for a task is just the delta Δ = b_F − b₀: a few " +
    "hundred thousand numbers, a few megabytes. Deltas can be stored, versioned, merged or averaged " +
    "far more easily than full checkpoints.",
    "Ship Δ = b_F − b₀: a few MB per task instead of a full checkpoint.",
    function (g) {
      var gD = grp(g);
      wordBox(gD, 90, 180, 220, "b₀  pretrained biases", { dim: 1, fs: 15 });
      wordBox(gD, 620, 180, 220, "b_F  fine-tuned biases", { hl: 1, fs: 15 });
      arrow(gD, 320, 201, 610, 201, C.teal);
      TX(gD, 465, 186, "train (biases only)", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.teal });
      S("rect", { x: 90, y: 258, width: 750, height: 66, rx: 10, fill: "#151c24", stroke: C.line, "stroke-width": 1.5 }, gD);
      TX(gD, 465, 286, "Δ = b_F − b₀   ≈ 0.3M numbers for BERT-large (0.08% of params)", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(gD, 465, 310, "a few MB — store, diff, merge, average", { "text-anchor": "middle", "font-size": 13, fill: C.sub });

      var gP = grp(g);
      S("rect", { x: 90, y: 366, width: 180, height: 52, rx: 8, fill: "#1b222b", stroke: C.gray, "stroke-width": 1.5 }, gP);
      TX(gP, 180, 397, "frozen BERT", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.dim });
      arrow(gP, 274, 392, 330, 392, C.teal);
      S("rect", { x: 334, y: 366, width: 150, height: 52, rx: 8, fill: "#12352b", stroke: C.teal, "stroke-width": 2 }, gP);
      TX(gP, 409, 397, "[CLS] + Δ", { "text-anchor": "middle", "font-size": 14, "font-weight": 800, fill: C.teal });
      arrow(gP, 488, 392, 544, 392, C.teal);
      wordBox(gP, 548, 371, 150, "SQuAD / RTE / …", { fs: 14 });

      var gN = grp(g);
      TX(gN, 720, 397, "one backbone, many deltas", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          fade([gD], t > 0.02); fade([gP], t > 0.45); fade([gN], t > 0.75);
        }
      };
    });
  /* =====================================================================
   * Scene 5 — Figure 1: how far did each bias move?
   * =================================================================== */
  step("The bias-change metric (1/dim)‖b₀ − b_F‖₁, averaged over RTE's 12 layers (Figure 1). The ranking " +
    "is not flat: b_q moves the most (~0.07 per coordinate), b_m2 second (~0.06), the remaining biases " +
    "sit around 0.03–0.04, and b_k never moves at all — task adaptation rides on attention queries and " +
    "the FFN output, not on keys.",
    "Figure 1 (RTE): b_q > b_m2 ≫ others > b_k ≈ 0 — the trainable set is tiny but not random.",
    function (g) {
      var gT = grp(g);
      TX(gT, 70, 140, "Mean |Δb| per coordinate (Figure 1, RTE — Average column)", { "font-size": 16, "font-weight": 800, fill: C.ink });
      var rows = [
        ["b_q", 0.070, C.teal], ["b_m2", 0.062, C.teal], ["b_m3", 0.037, C.blue],
        ["b_LN1", 0.036, C.blue], ["b_m1", 0.035, C.blue], ["b_v", 0.033, C.blue],
        ["b_LN2", 0.032, C.blue], ["b_k", 0.001, C.gray]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 162 + i * 34, r = rows[i];
        TX(gT, 70, y + 17, r[0], { "font-size": 15, "font-weight": 700, fill: r[2] });
        var bar = S("rect", { x: 160, y: y + 3, width: 0, height: 18, rx: 5, fill: r[2], opacity: 0.85 }, gT);
        var val = TX(gT, 0, y + 17, r[1].toFixed(3), { "font-size": 13, fill: C.sub });
        bars.push([bar, val, r[1]]);
      }
      TX(gT, 160, 162 + 8 * 34 + 22, "0", { "font-size": 12, fill: C.dim });
      TX(gT, 560, 162 + 8 * 34 + 22, "0.07", { "font-size": 12, fill: C.dim });

      var gN = grp(g);
      TX(gN, 660, 160, "Reading the heatmap:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(gN, 660, 190, "· b_q row is darkest in all 12 layers", { "font-size": 14, fill: C.sub });
      TX(gN, 660, 214, "· b_k row is white — keys never adapt", { "font-size": 14, fill: C.sub });
      TX(gN, 660, 238, "· matches Cordonnier et al. (2020):", { "font-size": 14, fill: C.sub });
      TX(gN, 660, 262, "  queries carry the task signal", { "font-size": 14, fill: C.sub });
      TX(gN, 660, 300, "Random subsets drop 3–4 dev points", { "font-size": 14, fill: C.red });
      TX(gN, 660, 324, "(Table 3) — the choice is not luck.", { "font-size": 14, fill: C.red });
      return {
        update: function (t) {
          fade([gT], t > 0.02); fade([gN], t > 0.55);
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var p = clamp((t - 0.05 - i * 0.06) * 4, 0, 1);
            var w = Math.round((b[2] / 0.07) * 400 * p);
            b[0].setAttribute("width", w);
            b[1].setAttribute("x", 168 + w);
            b[1].setAttribute("opacity", p);
          }
        }
      };
    });

  /* =====================================================================
   * Scene 6 — results
   * =================================================================== */
  step("On GLUE with BERT-base, BitFit matches full fine-tuning: 82.4 vs 82.3 dev average. On SQuAD the " +
    "picture splits by data size (Figure 2): below ~7k examples BitFit is ahead, with the full training " +
    "set full fine-tuning wins (81.5 vs 80.9 test EM, BERT-large). The ablation shows why biases are " +
    "special: {b_m2, b_q} alone reach 81.1 dev, random same-size subsets 78.5–79.5, freezing everything " +
    "collapses to 62.1.",
    "BitFit ≈ Full-FT on GLUE (82.4 vs 82.3); wins with little SQuAD data; full-FT wins with lots.",
    function (g) {
      var gG = grp(g);
      TX(gG, 70, 146, "GLUE dev average (BERT-base, Table 2)", { "font-size": 16, "font-weight": 800, fill: C.ink });
      var glue = [["Full fine-tuning", "82.3", 0], ["BitFit (0.09%)", "82.4", 1]];
      for (var i = 0; i < glue.length; i++) {
        var y = 182 + i * 38, hot = glue[i][2];
        TX(gG, 70, y, glue[i][0], { "font-size": 16, "font-weight": hot ? 800 : 400, fill: hot ? C.teal : C.sub });
        TX(gG, 330, y, glue[i][1], { "font-size": 16, "font-weight": hot ? 800 : 400, fill: hot ? C.teal : C.ink });
      }
      TX(gG, 70, 268, "Same accuracy — 0.09% of the parameters move.", { "font-size": 14, fill: C.sub });

      var gS = grp(g);
      TX(gS, 560, 146, "SQuAD: it depends on data size (Fig. 2)", { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(gS, 560, 182, "few examples (< 7k)", { "font-size": 14, fill: C.sub });
      TX(gS, 560, 206, "→ BitFit ahead (less overfitting)", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(gS, 560, 240, "full training set", { "font-size": 14, fill: C.sub });
      TX(gS, 560, 264, "→ Full-FT ahead: 81.5 vs 80.9 test EM", { "font-size": 15, "font-weight": 700, fill: C.orange });

      var gA = grp(g);
      TX(gA, 70, 330, "Ablation — GLUE dev (Table 3):", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var abl = [["all biases (BitFit)", "82.4", C.teal], ["{b_m2, b_q} only", "81.1", C.teal],
                 ["random same-size subsets", "78.5 – 79.5", C.sub], ["no biases (frozen)", "62.1", C.red]];
      for (var j = 0; j < abl.length; j++) {
        var ay = 362 + j * 30;
        TX(gA, 70, ay, abl[j][0], { "font-size": 14, fill: C.sub });
        TX(gA, 330, ay, abl[j][1], { "font-size": 14, "font-weight": 700, fill: abl[j][2] });
      }

      var gN = grp(g);
      TX(gN, 560, 330, "Takeaway:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(gN, 560, 360, "A frozen transformer + tiny bias deltas is a", { "font-size": 14, fill: C.sub });
      TX(gN, 560, 382, "serious baseline — and the ancestor of today's", { "font-size": 14, fill: C.sub });
      TX(gN, 560, 404, "PEFT toolboxes (Adapters, LoRA, IA³).", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          fade([gG], t > 0.02); fade([gS], t > 0.3); fade([gA], t > 0.55); fade([gN], t > 0.8);
        }
      };
    });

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
    TX(svg, 40, 54, "BITFIT: ONLY THE BIASES NEED TRAINING", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Freeze the transformer, fine-tune 0.09% of parameters — the biases — and match full fine-tuning", { "font-size": 17, fill: C.sub });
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