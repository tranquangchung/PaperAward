/* Attention-based LSTM for Aspect-level Sentiment Classification (EMNLP 2016)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/codet5-emnlp2021.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: identifiers carry semantics ---------- */
  step("Why identifiers? Half of the tokens are developer-chosen names",
    "Table 1: identifier share of all code tokens varies 19%-32% by language",
    function (g) {
      TX(g, 60, 128, "Code is text written for humans", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 158, "# recursive binary search", { "font-size": 15, fill: C.dim, "font-family": "monospace" });
      var toks = [["def ", 0], ["binarySearch", 1], ["(", 0], ["arr", 1], [", ", 0], ["left", 1],
                  [", ", 0], ["right", 1], [", ", 0], ["x", 1], ["):", 0]];
      var tEls = [];
      var cx = 120;
      for (var i = 0; i < toks.length; i++) {
        var col = toks[i][1] ? C.teal : C.orange;
        tEls.push(TX(g, cx, 200, toks[i][0], { "font-size": 17, fill: col, "font-family": "monospace", opacity: 0 }));
        cx += toks[i][0].length * 10.2;
      }
      var tagA = TX(g, 120, 232, "keywords (fixed)", { "font-size": 12, fill: C.orange, opacity: 0 });
      var tagB = TX(g, 300, 232, "identifiers (developer-written - semantics!)", { "font-size": 12, fill: C.teal, opacity: 0 });
      var s1 = TX(g, 60, 280, "identifier share of tokens:   Go 19.32%   Java 25.76%   Python 30.02%   Ruby 32.08%", { "font-size": 13, fill: C.sub, opacity: 0 });
      var s2 = TX(g, 60, 310, "prior code LMs treated every token alike - and pre-trained encoders cannot generate code at all", { "font-size": 12, fill: C.dim, opacity: 0 });
      var box = S("rect", { x: 60, y: 340, width: 840, height: 64, rx: 10, fill: "#141b23", stroke: C.teal, opacity: 0 }, g);
      var boxT = TX(g, 80, 368, "CodeT5's bet: names are free supervision", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });
      var boxT2 = TX(g, 80, 390, "tag which tokens are names, mask them, and make the model recover them", { "font-size": 12, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < tEls.length; i++) {
          tEls[i].setAttribute("opacity", clamp((t - 0.05 - i * 0.04) * 3, 0, 1));
        }
        tagA.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        tagB.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        s1.setAttribute("opacity", clamp((t - 0.62) * 3, 0, 1));
        s2.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        box.setAttribute("opacity", clamp((t - 0.78) * 3, 0, 1));
        boxT.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
        boxT2.setAttribute("opacity", clamp((t - 0.85) * 3, 0, 1));
      } };
    });

  /* ---------- scene 2: MSP and IT ---------- */
  step("Two denoising tasks on the same snippet",
    "Figure 2 (a)(b): masked span prediction and identifier tagging",
    function (g) {
      TX(g, 60, 128, "(a) MSP - corrupt random spans, regenerate them", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var line1 = [["def ", 0], ["MASK0", 2], ["(", 0], ["arr", 0], [", ", 0], ["MASK1", 2],
                   [", right, ", 0], ["MASK2", 2], ["):", 0]];
      var x = 120;
      for (var i = 0; i < line1.length; i++) {
        var col = line1[i][1] === 2 ? C.red : C.sub;
        TX(g, x, 165, line1[i][0], { "font-size": 16, fill: col, "font-family": "monospace" });
        x += line1[i][0].length * 9.6;
      }
      TX(g, 120, 195, "sentinel tokens replace spans of 1-5 tokens (mean 3) at 15% rate - sampled before tokenization", { "font-size": 12, fill: C.dim });
      S("line", { x1: 60, y1: 222, x2: 900, y2: 222, stroke: C.line }, g);
      TX(g, 60, 252, "(b) IT - tell the encoder which tokens are identifiers", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var line2 = [["def", 0], ["binarySearch", 1], ["(", 0], ["arr", 1], [",", 0], ["left", 1], [",", 0], ["right", 1], [",", 0], ["x", 1], ["):", 0]];
      var y = 120;
      var chips = [];
      for (var j = 0; j < line2.length; j++) {
        TX(g, y, 290, line2[j][0], { "font-size": 15, fill: C.sub, "font-family": "monospace" });
        var isId = line2[j][1] === 1;
        var w = Math.max(line2[j][0].length * 9 - 4, 18);
        chips.push(S("rect", { x: y - 2, y: 300, width: w, height: 20, rx: 4,
                               fill: isId ? "#123529" : "#2a1a20", stroke: isId ? C.teal : C.line, opacity: 0 }, g));
        chips.push(TX(g, y - 2 + w / 2, 314, isId ? "1" : "0", { "font-size": 12, "text-anchor": "middle",
                                                                  fill: isId ? C.teal : C.dim, opacity: 0 }));
        y += line2[j][0].length * 9 + 6;
      }
      var n1 = TX(g, 60, 360, "labels y from AST node types (tree-sitter), keywords filtered out - binary cross-entropy on encoder states", { "font-size": 12, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 388, "the model learns 'syntax highlighting' on its own: tagging reaches over 99% F1 on all six languages", { "font-size": 12, fill: C.teal, opacity: 0 });
      var box = S("rect", { x: 60, y: 412, width: 840, height: 52, rx: 10, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
      var boxT = TX(g, 80, 444, "MSP carries the syntax; IT injects code structure without changing the input format", { "font-size": 13, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        for (var k = 0; k < chips.length; k += 2) {
          chips[k].setAttribute("opacity", clamp((t - 0.3 - (k / 2) * 0.04) * 3, 0, 1));
          chips[k + 1].setAttribute("opacity", clamp((t - 0.3 - (k / 2) * 0.04) * 3, 0, 1));
        }
        n1.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1));
        n2.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
        box.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
        boxT.setAttribute("opacity", clamp((t - 0.83) * 3, 0, 1));
      } };
    });

  /* ---------- scene 3: MIP obfuscation ---------- */
  step("MIP - obfuscate every name, then deobfuscate",
    "Table 7: one shared sentinel per identifier forces semantic recovery",
    function (g) {
      TX(g, 60, 128, "(c) Masked Identifier Prediction: obfuscation-style masking", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 158, "input:", { "font-size": 12, fill: C.dim });
      TX(g, 120, 158, "def MASK1(MASK0, MASK2, MASK3, MASK4):", { "font-size": 16, fill: C.sub, "font-family": "monospace" });
      var map = [["binarySearch", "MASK1"], ["arr", "MASK0"], ["left", "MASK2"], ["right", "MASK3"], ["x", "MASK4"]];
      var arrows = [];
      for (var i = 0; i < map.length; i++) {
        var ax = 130 + i * 165;
        arrows.push(S("line", { x1: ax, y1: 175, x2: ax, y2: 205, stroke: C.orange, "stroke-dasharray": "4 3", opacity: 0 }, g));
        var chip = S("rect", { x: ax - 62, y: 210, width: 124, height: 40, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
        var t1 = TX(g, ax, 227, map[i][0], { "font-size": 12, "text-anchor": "middle", fill: C.teal, "font-family": "monospace", opacity: 0 });
        var t2 = TX(g, ax, 243, "= " + map[i][1], { "font-size": 12, "text-anchor": "middle", fill: C.orange, "font-family": "monospace", opacity: 0 });
        arrows.push(chip, t1, t2);
      }
      var tgt = TX(g, 60, 290, "target I = [MASK1, MASK0, MASK2, MASK3, MASK4]   (unique names, order of first appearance)", { "font-size": 14, fill: C.ink, "font-family": "monospace", opacity: 0 });
      var n1 = TX(g, 60, 330, "all occurrences of one name share ONE sentinel (many-to-one) - the model must link mentions to understand what a name denotes", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 356, width: 840, height: 96, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 80, 384, "do the two tasks clash? (Table 7, Java subset)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      var r1 = TX(g, 80, 412, "trained MSP only  ->  MIP accuracy 1.60   (biased to one-to-one sentinels)", { "font-size": 13, fill: C.red, opacity: 0 });
      var r2 = TX(g, 80, 436, "trained both      ->  MSP 48.26  /  MIP 42.72   (good trade-off)", { "font-size": 13, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        for (var k = 0; k < arrows.length; k += 4) {
          arrows[k].setAttribute("opacity", clamp((t - 0.15 - (k / 4) * 0.08) * 3, 0, 1));
          arrows[k + 1].setAttribute("opacity", clamp((t - 0.2 - (k / 4) * 0.08) * 3, 0, 1));
          arrows[k + 2].setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
          arrows[k + 3].setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
        }
        tgt.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        n1.setAttribute("opacity", clamp((t - 0.62) * 3, 0, 1));
        r1.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
        r2.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
      } };
    });
  /* ---------- scene 4: dual generation + recipe ---------- */
  step("Dual generation closes the pre-train / fine-tune gap",
    "Figure 2 (d): every comment-code pair trains both directions at once",
    function (g) {
      TX(g, 60, 128, "Bimodal dual generation", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 60, y: 150, width: 300, height: 92, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 80, 178, "NL", { "font-size": 12, fill: C.blue, "font-weight": 700 });
      TX(g, 80, 202, "# recursive binary search", { "font-size": 13, fill: C.sub, "font-family": "monospace" });
      TX(g, 80, 226, "id: <en>", { "font-size": 11, fill: C.dim });
      S("rect", { x: 600, y: 150, width: 300, height: 92, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 620, 178, "PL", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      TX(g, 620, 202, "def binarySearch(arr, ...):", { "font-size": 13, fill: C.sub, "font-family": "monospace" });
      TX(g, 620, 226, "id: <java>", { "font-size": 11, fill: C.dim });
      var a1 = S("line", { x1: 370, y1: 180, x2: 590, y2: 180, stroke: C.teal, opacity: 0 }, g);
      var a1h = S("line", { x1: 590, y1: 180, x2: 578, y2: 174, stroke: C.teal, opacity: 0 }, g);
      var a1h2 = S("line", { x1: 590, y1: 180, x2: 578, y2: 186, stroke: C.teal, opacity: 0 }, g);
      var a2 = S("line", { x1: 590, y1: 216, x2: 370, y2: 216, stroke: C.blue, opacity: 0 }, g);
      var a2h = S("line", { x1: 370, y1: 216, x2: 382, y2: 210, stroke: C.blue, opacity: 0 }, g);
      var a2h2 = S("line", { x1: 370, y1: 216, x2: 382, y2: 222, stroke: C.blue, opacity: 0 }, g);
      var l1 = TX(g, 480, 166, "Generate Python:", { "font-size": 12, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var l2 = TX(g, 480, 240, "Summarize Python:", { "font-size": 12, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      var n0 = TX(g, 60, 274, "each pair spawns two instances - it is span masking of the WHOLE opposite segment", { "font-size": 12, fill: C.dim, opacity: 0 });
      S("rect", { x: 60, y: 300, width: 410, height: 160, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 80, 328, "pre-training data: 8.35M snippets", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g, 80, 354, "3.16M with comments  +  5.19M code-only", { "font-size": 12, fill: C.sub });
      TX(g, 80, 378, "CodeSearchNet 6 PLs + C, C# from BigQuery", { "font-size": 12, fill: C.sub });
      TX(g, 80, 402, "Java: 457k paired / 1.07M unpaired", { "font-size": 12, fill: C.sub });
      TX(g, 80, 426, "Python: 454k paired / 657k unpaired", { "font-size": 12, fill: C.sub });
      var tk = TX(g, 80, 450, "32k byte-BPE: code 30-45% shorter than T5's", { "font-size": 12, fill: C.teal, opacity: 0 });
      S("rect", { x: 490, y: 300, width: 410, height: 160, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 510, 328, "recipe", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      var rec = ["batch 1024, peak lr 2e-4, linear decay",
                 "100 epochs denoising + 50 dual-generation",
                 "16x A100 40G: 5 days (small) / 12 days (base)",
                 "CodeT5-small 60M  -  CodeT5-base 220M"];
      var recEls = [];
      for (var i = 0; i < rec.length; i++) {
        recEls.push(TX(g, 510, 356 + i * 26, rec[i], { "font-size": 12, fill: C.sub, opacity: 0 }));
      }
      return { update: function (t) {
        a1.setAttribute("opacity", clamp((t - 0.1) * 3, 0, 1));
        a1h.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
        a1h2.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
        a2.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
        a2h.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        a2h2.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        l1.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
        l2.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        n0.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        tk.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
        for (var i = 0; i < recEls.length; i++) {
          recEls[i].setAttribute("opacity", clamp((t - 0.55 - i * 0.06) * 3, 0, 1));
        }
      } };
    });

  /* ---------- scene 5: ablation ---------- */
  step("Ablation: every objective earns its place",
    "Table 6: remove one loss from CodeT5-small and watch each task react",
    function (g) {
      TX(g, 60, 128, "Code generation (CodeBLEU)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var gen = [["CodeT5", 41.39, C.teal], ["-MSP", 37.44, C.red], ["-IT", 39.21, C.orange], ["-MIP", 38.25, C.orange]];
      for (var i = 0; i < gen.length; i++) {
        var yy = 150 + i * 30;
        TX(g, 60, yy + 14, gen[i][0], { "font-size": 12, fill: C.sub });
        S("rect", { x: 160, y: yy, width: gen[i][1] * 7.6, height: 20, rx: 4, fill: gen[i][2] }, g);
        TX(g, 168 + gen[i][1] * 7.6, yy + 14, gen[i][1].toFixed(2), { "font-size": 12, fill: C.ink });
      }
      TX(g, 560, 128, "Defect detection (accuracy)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var def = [["CodeT5", 63.40, C.teal], ["-MSP", 64.02, C.blue], ["-IT", 63.29, C.orange], ["-MIP", 62.92, C.red]];
      for (var j = 0; j < def.length; j++) {
        var y2 = 150 + j * 30;
        TX(g, 560, y2 + 14, def[j][0], { "font-size": 12, fill: C.sub });
        S("rect", { x: 700, y: y2, width: (def[j][1] - 60) * 20, height: 20, rx: 4, fill: def[j][2] }, g);
        TX(g, 708 + (def[j][1] - 60) * 20, y2 + 14, def[j][1].toFixed(2), { "font-size": 12, fill: C.ink });
      }
      var n1 = TX(g, 60, 310, "removing MSP hurts every generation task (41.39 -> 37.44) - MSP carries the syntax", { "font-size": 13, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 338, "removing MSP RAISES defect accuracy (63.40 -> 64.02) - capacity shifts to semantics", { "font-size": 13, fill: C.blue, opacity: 0 });
      var n3 = TX(g, 60, 366, "removing MIP hurts defect detection most (63.40 -> 62.92) - MIP carries the meaning of names", { "font-size": 13, fill: C.teal, opacity: 0 });
      S("rect", { x: 60, y: 400, width: 840, height: 56, rx: 10, fill: "#141b23", stroke: C.line }, g);
      var n4 = TX(g, 80, 434, "MSP = syntax for generation, IT + MIP = structure and semantics for understanding - together they cover both", { "font-size": 13, fill: C.ink, opacity: 0 });
      return { update: function (t) {
        n1.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1));
        n2.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        n3.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        n4.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
      } };
    });

  /* ---------- scene 6: headline ---------- */
  step("One model, fourteen tasks, six languages",
    "Tables 2, 3, 5: CodeXGLUE headline results",
    function (g) {
      TX(g, 60, 128, "PLBART (140M, 100x more data)  vs  CodeT5", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var groups = [
        ["Summarization BLEU (overall)", [["PLBART", 18.32], ["T5-small", 19.14], ["T5-base", 19.55], ["T5-base +dual", 19.75]]],
        ["Code generation CodeBLEU", [["PLBART", 38.52], ["T5-small", 41.39], ["T5-base", 43.20], ["T5-base +dual", 44.10]]],
        ["Defect detection accuracy", [["PLBART", 63.18], ["T5-small", 63.40], ["T5-base", 65.78]]],
      ];
      var cols = [C.dim, C.blue, C.teal, "#8ee6cb"];
      var barEls = [];
      var gy = 146;
      for (var i = 0; i < groups.length; i++) {
        TX(g, 60, gy + 11, groups[i][0], { "font-size": 12, fill: C.sub, "font-weight": 700 });
        var rows = groups[i][1];
        var maxV = 0;
        for (var k = 0; k < rows.length; k++) maxV = Math.max(maxV, rows[k][1]);
        for (var j = 0; j < rows.length; j++) {
          var yy = gy + 18 + j * 18;
          TX(g, 70, yy + 10, rows[j][0], { "font-size": 10, fill: C.dim });
          var w = rows[j][1] / maxV * 420;
          barEls.push(S("rect", { x: 240, y: yy, width: w, height: 12, rx: 3, fill: cols[j] }, g));
          barEls.push(TX(g, 248 + w, yy + 10, rows[j][1].toFixed(2), { "font-size": 10, fill: C.ink }));
        }
        gy += 14 + rows.length * 18 + 10;
      }
      var head = TX(g, 60, 442, "60M CodeT5-small already beats 140M PLBART (19.14 vs 18.32) - the base model widens it", { "font-size": 15, fill: C.teal, "font-weight": 700, opacity: 0 });
      var foot = TX(g, 60, 470, "encoder-decoder + identifier-aware pre-training + comment-code alignment", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        head.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        foot.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
      } };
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
TX(svg, 40, 54, "CodeT5: Code Models That Read Names", { "font-size": 30, fill: C.ink });
    TX(svg, 40, 84, "Wang et al. - EMNLP 2021 - identifier-aware pre-training for one model, 14 code tasks", { "font-size": 16, fill: C.sub });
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
