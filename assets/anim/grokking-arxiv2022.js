/* osworld-neurips2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/osworld-neurips2024.js"></script>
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

  /* ============ scene 1 - the grokking curve ============ */
  step("Division mod 97 with 50% of the data: train accuracy hits ~100% below 10³ steps, but validation stays at chance until ~10⁵ and only reaches ~100% near 10⁶ — that gap is grokking.",
       "Fig 1 left · Fig 4", function (g) {
      S("rect", { x: 40, y: 116, width: 620, height: 340, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      var ticks = ["10¹", "10²", "10³", "10⁴", "10⁵", "10⁶"];
      for (var i = 0; i < 6; i++) {
        var tx = 90 + i * 104;
        S("line", { x1: tx, y1: 140, x2: tx, y2: 410, stroke: C.line, "stroke-opacity": 0.6, opacity: 0 }, g);
        TX(g, tx, 428, ticks[i], { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      S("line", { x1: 90, y1: 410, x2: 610, y2: 410, stroke: C.dim, opacity: 0 }, g);
      S("line", { x1: 90, y1: 410, x2: 90, y2: 140, stroke: C.dim, opacity: 0 }, g);
      TX(g, 78, 414, "0%", { "font-size": 10, "text-anchor": "end", fill: C.dim, opacity: 0 });
      TX(g, 78, 164, "100%", { "font-size": 10, "text-anchor": "end", fill: C.dim, opacity: 0 });
      S("path", { d: "M 90 406 L 194 402 L 232 340 L 266 190 L 302 152 L 610 148", fill: "none", stroke: C.red, "stroke-width": 3, opacity: 0 }, g);
      S("path", { d: "M 90 406 L 380 400 L 450 392 L 506 320 L 548 210 L 585 162 L 610 152", fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      TX(g, 322, 142, "train — ~100% at < 10³ steps", { "font-size": 11.5, "font-weight": 700, fill: C.red, opacity: 0 });
      TX(g, 330, 390, "validation — chance for ~100× longer", { "font-size": 11.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 350, 200, "Optimization steps (log scale)", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 350, 222, "Adam, no weight decay · 10⁶-step budget · 2-layer transformer", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 680, y: 116, width: 240, height: 340, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 700, 148, "The task", { "font-size": 13.5, "font-weight": 800, fill: C.ink, opacity: 0 });
      var f1 = ["Division mod 97: ⟨x⟩⟨/⟩⟨y⟩⟨=⟩⟨x/y⟩", "50% of equations = train,", "the rest = validation", "", "Each of the 97 residues is", "its own symbol — no shared", "meaning between tokens", "", "Model: 2 layers · width 128 ·", "4 heads · ~4·10⁵ parameters"];
      for (var j = 0; j < 10; j++) TX(g, 700, 176 + j * 22, f1[j], { "font-size": 11, fill: f1[j] === "" ? C.bg : C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - the dataset ============ */
  step("The dataset: all 97×97 equations of one modular operation, each residue its own symbol — e.g. ⟨12⟩⟨/⟩⟨4⟩⟨=⟩⟨3⟩ — split randomly into train and validation, usually 50/50.",
       "Sec 2.1 · Fig 1 right", function (g) {
      S("rect", { x: 40, y: 116, width: 430, height: 340, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 146, "The 97×97 operation table (schematic)", { "font-size": 12.5, "font-weight": 800, fill: C.ink, opacity: 0 });
      var gx = 70, gy = 158, cs = 24;
      for (var r = 0; r < 11; r++) {
        for (var c = 0; c < 11; c++) {
          var isTr = (r * 13 + c * 7) % 10 < 5;
          S("rect", { x: gx + c * cs, y: gy + r * cs, width: cs - 3, height: cs - 3, rx: 3, fill: r === 4 && c === 3 ? C.orange : (isTr ? C.teal : C.grey), "fill-opacity": r === 4 && c === 3 ? 0.9 : 0.35, opacity: 0 }, g);
        }
      }
      TX(g, 70, 440, "train (teal)", { "font-size": 11, fill: C.teal, opacity: 0 });
      TX(g, 160, 440, "validation (grey)", { "font-size": 11, fill: C.sub, opacity: 0 });
      TX(g, 300, 440, "orange = one example", { "font-size": 11, fill: C.orange, opacity: 0 });
      S("rect", { x: 490, y: 116, width: 430, height: 150, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 510, 146, "One example, tokenized", { "font-size": 12.5, "font-weight": 800, fill: C.ink, opacity: 0 });
      var toks = ["⟨12⟩", "⟨/⟩", "⟨4⟩", "⟨=⟩", "⟨3⟩"];
      for (var t = 0; t < 5; t++) {
        S("rect", { x: 510 + t * 78, y: 166, width: 68, height: 40, rx: 8, fill: "#151c24", stroke: t === 4 ? C.orange : C.teal, "stroke-width": t === 4 ? 2 : 1.5, opacity: 0 }, g);
        TX(g, 544 + t * 78, 192, toks[t], { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      }
      TX(g, 510, 234, "12 · 4⁻¹ ≡ 3 (mod 97) — the model must learn the", { "font-size": 11, fill: C.sub, opacity: 0 });
      TX(g, 510, 252, "rule, not memorize it.", { "font-size": 11, fill: C.sub, opacity: 0 });
      S("rect", { x: 490, y: 286, width: 430, height: 170, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 510, 316, "Why symbols, not one-hot", { "font-size": 12.5, "font-weight": 800, fill: C.ink, opacity: 0 });
      var f2 = ["A single token per residue keeps the", "embedding space free to discover the", "structure itself — rings for mod p,", "cosets for S₅ (shown in t-SNE later).", "", "Residues share no meaning across tasks."];
      for (var j = 0; j < 6; j++) TX(g, 510, 344 + j * 19, f2[j], { "font-size": 11, fill: f2[j] === "" ? C.bg : C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - data efficiency law ============ */
  step("How late depends on how little data you give: for the product in S₅, near 25–30% of the data each 1% removed adds 40–50% to the median steps until 99% validation accuracy.",
       "Fig 1 center · Sec 3.1.1", function (g) {
      S("rect", { x: 40, y: 116, width: 560, height: 340, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 146, "Median steps to >99% validation accuracy (product in S₅)", { "font-size": 12.5, "font-weight": 800, fill: C.ink, opacity: 0 });
      S("line", { x1: 90, y1: 400, x2: 560, y2: 400, stroke: C.dim, opacity: 0 }, g);
      S("line", { x1: 90, y1: 400, x2: 90, y2: 170, stroke: C.dim, opacity: 0 }, g);
      TX(g, 325, 440, "Training data fraction →  (more data to the right)", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 70, 285, "steps to generalize ↑", { "font-size": 11, fill: C.sub, opacity: 0, transform: "rotate(-90 70 285)" });
      S("path", { d: "M 130 180 L 180 200 L 230 240 L 270 280 L 320 300 L 370 320 L 420 340 L 470 356 L 520 372", fill: "none", stroke: C.blue, "stroke-width": 3, opacity: 0 }, g);
      TX(g, 390, 250, "shape from Fig 1 (center)", { "font-size": 10.5, fill: C.dim, opacity: 0 });
      S("line", { x1: 230, y1: 170, x2: 230, y2: 400, stroke: C.orange, "stroke-dasharray": "5 4", opacity: 0 }, g);
      TX(g, 240, 190, "25–30%: 1% less data ⇒ +40–50% steps", { "font-size": 11.5, "font-weight": 700, fill: C.orange, opacity: 0 });
      S("rect", { x: 620, y: 116, width: 300, height: 160, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 640, 146, "But memorization stays fast", { "font-size": 12.5, "font-weight": 800, fill: C.ink, opacity: 0 });
      TX(g, 640, 174, "Steps to 99% TRAIN accuracy stay in", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 640, 194, "the 10³–10⁴ range — and trend DOWN", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 640, 214, "as the dataset shrinks.", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 640, 244, "Converged accuracy still hits 100%:", { "font-size": 11.5, fill: C.teal, opacity: 0 });
      TX(g, 640, 264, "less data = more compute, same ceiling.", { "font-size": 11.5, fill: C.teal, opacity: 0 });
      S("rect", { x: 620, y: 296, width: 300, height: 160, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 640, 326, "Protocol", { "font-size": 12.5, "font-weight": 800, fill: C.ink, opacity: 0 });
      var f3 = ["Budget 5·10⁵ steps · 7 seeds", "Runs that never grok within budget", "get red markers instead of a", "time-to-generalize value."];
      for (var j = 0; j < 4; j++) TX(g, 640, 354 + j * 20, f3[j], { "font-size": 10.5, fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - what makes grokking happen ============ */
  step("Which optimizer decides how late: on the S₅ product, weight decay improves generalization the most — more than halving the samples needed vs most interventions.",
       "Fig 2 left · Sec 3.3", function (g) {
      S("rect", { x: 40, y: 116, width: 430, height: 250, rx: 10, fill: C.teal, "fill-opacity": 0.08, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 60, 146, "Helps", { "font-size": 14, "font-weight": 800, fill: C.teal, opacity: 0 });
      var help = ["Weight decay 1 (AdamW) — the clear winner:", "more than halves samples needed", "Weight decay toward initialization —", "effective, but not as good as toward origin", "Minibatch noise, Gaussian update noise,", "weight noise (std 0.01) — all beneficial", "consistent with noise → flatter minima"];
      for (var i = 0; i < 7; i++) TX(g, 60, 178 + i * 24, "· " + help[i], { "font-size": 11.5, fill: i < 2 ? C.teal : C.sub, opacity: 0 });
      S("rect", { x: 490, y: 116, width: 430, height: 250, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 510, 146, "Hurts or barely works", { "font-size": 14, "font-weight": 800, fill: C.red, opacity: 0 });
      var hurt = ["Full-batch, no weight/activation noise —", "generalization only at high data %", "Learning rate — narrow window only", "(within ~1 order of magnitude)", "Suboptimal hyperparameters severely", "limit generalization", "", "Not shown: ALL methods reach 100% TRAIN", "accuracy after 10³–10⁴ updates."];
      for (var j = 0; j < 8; j++) TX(g, 510, 178 + j * 24, "· " + hurt[j], { "font-size": 11.5, fill: hurt[j] === "" ? C.bg : (j >= 6 ? C.red : C.sub), opacity: 0 });
      S("rect", { x: 40, y: 386, width: 880, height: 60, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 410, "Setting: S₅ product · budget 10⁵ steps · 3 seeds · axes = best validation accuracy vs training-data fraction", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 432, "Same 9 panels as Fig 2 left — every model memorized; only the timing of generalization differs.", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - the double descent in loss ============ */
  step("The same run in loss (Fig 4): train loss sits at ~0 from early on while validation loss climbs to ~20 around 10⁵ steps — then a second descent brings it back down as validation accuracy jumps.",
       "Fig 4", function (g) {
      S("rect", { x: 40, y: 116, width: 620, height: 340, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      var ticks = ["10¹", "10²", "10³", "10⁴", "10⁵", "10⁶"];
      for (var i = 0; i < 6; i++) {
        var tx = 90 + i * 104;
        S("line", { x1: tx, y1: 140, x2: tx, y2: 410, stroke: C.line, "stroke-opacity": 0.6, opacity: 0 }, g);
        TX(g, tx, 428, ticks[i], { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      S("line", { x1: 90, y1: 410, x2: 610, y2: 410, stroke: C.dim, opacity: 0 }, g);
      S("line", { x1: 90, y1: 410, x2: 90, y2: 140, stroke: C.dim, opacity: 0 }, g);
      S("line", { x1: 90, y1: 368, x2: 610, y2: 368, stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g);
      TX(g, 100, 360, "chance-level loss", { "font-size": 10.5, fill: C.blue, opacity: 0 });
      S("path", { d: "M 90 366 L 194 372 L 266 396 L 302 404 L 610 404", fill: "none", stroke: C.red, "stroke-width": 2.5, opacity: 0 }, g);
      S("path", { d: "M 90 368 L 194 372 L 266 352 L 340 330 L 416 300 L 470 262 L 506 180 L 528 160 L 550 250 L 585 350 L 610 400", fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      TX(g, 295, 150, "val loss peaks ≈ 20 near 10⁵", { "font-size": 11.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 105, 340, "train loss ≈ 0 — memorized", { "font-size": 11, fill: C.red, opacity: 0 });
      TX(g, 420, 382, "second descent", { "font-size": 11.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      S("rect", { x: 680, y: 116, width: 240, height: 340, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 700, 148, "Distinct from classical", { "font-size": 12.5, "font-weight": 800, fill: C.ink, opacity: 0 });
      TX(g, 700, 168, "double descent", { "font-size": 12.5, "font-weight": 800, fill: C.ink, opacity: 0 });
      var f2 = ["The second descent starts", "far after train loss hits ~0", "(tens of thousands of epochs", "in some experiments),", "", "and accuracy never does the", "non-monotonic dance — only", "loss does. The authors argue", "this is a different animal", "from Nakkiran et al.'s."];
      for (var j = 0; j < 10; j++) TX(g, 700, 198 + j * 22, f2[j], { "font-size": 11, fill: f2[j] === "" ? C.bg : C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline ============ */
  step("What the grokked nets look like: output weights trace the math (a ring for modular addition, coset clusters for S₅), and grokking appears to need flat regions — accuracy and sharpness φ correlate at Spearman −0.79548.",
       "Figs 3, 7 · App A.5", function (g) {
      S("rect", { x: 40, y: 116, width: 430, height: 252, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 146, "The weights mirror the math", { "font-size": 13, "font-weight": 800, fill: C.ink, opacity: 0 });
      var pts = [];
      for (var i = 0; i < 12; i++) {
        var a = i / 12 * Math.PI * 2 - Math.PI / 2;
        pts.push([255 + 72 * Math.cos(a), 232 + 60 * Math.sin(a)]);
      }
      var d = "M " + pts.map(function (p) { return p[0].toFixed(0) + " " + p[1].toFixed(0); }).join(" L ") + " Z";
      S("path", { d: d, fill: "none", stroke: C.purple, "stroke-width": 2, opacity: 0 }, g);
      for (var j = 0; j < 12; j++) S("circle", { cx: pts[j][0], cy: pts[j][1], r: 4, fill: C.purple, opacity: 0 }, g);
      TX(g, 255, 236, "number-line circle", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 60, 330, "t-SNE of modular-addition output weights:", { "font-size": 11, fill: C.dim, opacity: 0 });
      TX(g, 60, 348, "adding 8 wraps around the ring; S₅ nets show coset clusters.", { "font-size": 10.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 490, y: 116, width: 430, height: 252, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 510, 146, "Grokking appears to need flat minima", { "font-size": 13, "font-weight": 800, fill: C.ink, opacity: 0 });
      S("line", { x1: 530, y1: 300, x2: 890, y2: 300, stroke: C.dim, opacity: 0 }, g);
      S("line", { x1: 530, y1: 300, x2: 530, y2: 170, stroke: C.dim, opacity: 0 }, g);
      var sc = [[545, 185], [552, 195], [560, 190], [575, 240], [590, 285], [610, 290], [640, 292], [665, 296], [700, 297], [860, 298]];
      for (var k = 0; k < sc.length; k++) S("circle", { cx: sc[k][0], cy: sc[k][1], r: 4.5, fill: k < 3 ? C.teal : C.dim, opacity: 0 }, g);
      TX(g, 560, 222, "high val acc ↔ small φ", { "font-size": 11, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 770, 284, "sharpness φ →", { "font-size": 11, fill: C.sub, opacity: 0 });
      TX(g, 510, 330, "Spearman(φ, val accuracy) = −0.79548", { "font-size": 11, fill: C.dim, opacity: 0 });
      TX(g, 510, 348, "(p < 0.000014) — shape of Fig 7.", { "font-size": 10.5, fill: C.dim, opacity: 0 });
      TX(g, 480, 392, "Memorization is fast. Understanding is late — and the optimizer decides how late.", { "font-size": 14.5, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 424, "Grokking: a single-GPU testbed where generalization, weight decay, and flat minima can all be studied at once.", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Grokking: Generalization Beyond Overfitting on Small Algorithmic Datasets", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Alethea Power, Yuri Burda, Harri Edwards, et al. · OpenAI / Google · arXiv 2022", { "font-size": 17, fill: C.sub });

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