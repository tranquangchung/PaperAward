/* SimSiam (CVPR 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/simsiam-cvpr2021.js"></script>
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

  /* ---------- palette (shared with the other PaperAward animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the teaser: machinery deleted ============ */
  step("The teaser: everything 2020 methods bolt on to dodge collapse, SimSiam deletes — and still reaches 67.7%.",
    "SimCLR, MoCo and BYOL all add machinery to dodge collapse — SimSiam adds none of it",
    function (g) {
      var i;
      TX(g, 480, 132, "Every anti-collapse method of 2020 adds machinery. SimSiam adds none.", { "font-size": 18, fill: C.ink, "text-anchor": "middle" });
      /* left panel: the usual machinery, crossed out */
      var lp = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 160, width: 380, height: 190, rx: 10, fill: "#151c24", stroke: C.line }, lp);
      TX(lp, 260, 192, "the usual machinery", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var rows = [
        { y: 228, txt: "negative pairs (SimCLR)", w: 185 },
        { y: 273, txt: "momentum encoder (MoCo, BYOL)", w: 245 },
        { y: 318, txt: "batch 4096 (SimCLR, BYOL)", w: 205 }
      ];
      var strikes = [];
      for (i = 0; i < 3; i++) {
        TX(lp, 100, rows[i].y, "✗  " + rows[i].txt, { "font-size": 15, fill: C.sub });
        strikes.push(S("line", { x1: 100, y1: rows[i].y - 5, x2: 100, y2: rows[i].y - 5, stroke: C.red, "stroke-width": 2 }, lp));
      }
      /* right panel: SimSiam */
      var rp = S("g", { opacity: 0 }, g);
      S("rect", { x: 510, y: 160, width: 380, height: 190, rx: 10, fill: "#151c24", stroke: C.teal }, rp);
      TX(rp, 700, 192, "SimSiam", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var keep = ["stop-gradient", "one predictor MLP h", "batch 256 — small!"];
      for (i = 0; i < 3; i++) TX(rp, 545, rows[i].y, "✓  " + keep[i], { "font-size": 15, fill: C.ink });
      TX(g, 480, 388, "67.7% linear evaluation, 100-epoch schedule, batch 256 (Fig 2)", { "font-size": 17, fill: C.teal, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "negative pairs used" },
        { x: 480, c: C.red, label: "momentum encoder copies" },
        { x: 760, c: C.teal, label: "linear eval, 100 epochs" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          lp.setAttribute("opacity", clamp(e * 3, 0, 1));
          rp.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          for (i2 = 0; i2 < 3; i2++)
            strikes[i2].setAttribute("x2", String(100 + rows[i2].w * clamp(e * 3 - 0.8 - i2 * 0.4, 0, 1)));
          ctr.set(["0", "0", "67.7%"]);
        }
      };
    });

  /* ============ scene 2 — the architecture (Fig 1) ============ */
  step("Architecture (Fig 1): two augmented views share encoder f; predictor h sits on one branch; stop-gradient freezes the other.",
    "One shared encoder, one predictor: the target side is frozen, so collapse has no path",
    function (g) {
      function arrow(x1, y1, x2, y2, col) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
        S("path", { d: "M" + x2 + " " + y2 + " l-7 -4 m7 4 l-7 4", stroke: col, fill: "none", "stroke-width": 2 }, g);
      }
      function box(x, y, w, h, title, sub, col) {
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#151c24", stroke: col, "stroke-width": 1.5 }, bg);
        TX(bg, x + w / 2, y + 22, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
        TX(bg, x + w / 2, y + 41, sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        return bg;
      }
      var v1 = box(60, 140, 150, 48, "view 1", "crop + jitter", C.sub);
      var f1 = box(270, 140, 110, 48, "f", "encoder", C.blue);
      var hh = box(440, 140, 130, 48, "h", "predictor MLP", C.orange);
      var v2 = box(60, 240, 150, 48, "view 2", "crop + jitter", C.sub);
      var f2 = box(270, 240, 110, 48, "f", "shared weights", C.blue);
      var loss = box(720, 190, 190, 100, "similarity loss", "D = −cos(u, v)", C.teal);
      arrow(210, 164, 264, 164, C.dim);
      arrow(380, 164, 434, 164, C.dim);
      arrow(570, 164, 624, 164, C.dim);
      arrow(210, 264, 264, 264, C.dim);
      arrow(380, 264, 434, 264, C.dim);
      TX(g, 410, 170, "z1", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 410, 270, "z2", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 660, 170, "p1", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      /* top path: gradients flow v1 → f → h → p1 → loss (animated dashes) */
      var flow = S("path", {
        d: "M212 164 H262 M382 164 H432 M572 164 H622 M668 164 C700 164 712 180 722 200",
        stroke: C.teal, "stroke-width": 2.5, fill: "none", "stroke-dasharray": "8 6"
      }, g);
      /* bottom path: z2 → loss, blocked by stop-gradient */
      var blocked = S("path", {
        d: "M436 264 C560 264 640 250 714 246",
        stroke: C.red, "stroke-width": 2.5, fill: "none", "stroke-dasharray": "4 6"
      }, g);
      var sg = S("g", { opacity: 0 }, g);
      S("circle", { cx: 560, cy: 262, r: 11, fill: C.bg, stroke: C.red, "stroke-width": 2 }, sg);
      S("line", { x1: 552, y1: 270, x2: 568, y2: 254, stroke: C.red, "stroke-width": 2 }, sg);
      TX(sg, 560, 292, "stop-gradient: no gradient", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      TX(g, 480, 345, "The gradient updates only the left path — z2 is a constant, so the encoder cannot cheat toward collapse.",
        { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 375, "ResNet-50 backbone + projection head f; h is a 2-layer MLP bottleneck; D uses L2-normalized embeddings",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "augmented views" },
        { x: 480, c: C.blue, label: "shared encoder f" },
        { x: 760, c: C.orange, label: "predictor MLP h" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          v1.setAttribute("opacity", clamp(e * 4, 0, 1));
          v2.setAttribute("opacity", clamp(e * 4 - 0.3, 0, 1));
          f1.setAttribute("opacity", clamp(e * 4 - 0.6, 0, 1));
          f2.setAttribute("opacity", clamp(e * 4 - 0.9, 0, 1));
          hh.setAttribute("opacity", clamp(e * 4 - 1.2, 0, 1));
          loss.setAttribute("opacity", clamp(e * 4 - 1.5, 0, 1));
          sg.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          flow.setAttribute("stroke-dashoffset", String(-t * 140));
          blocked.setAttribute("opacity", String(0.5 + 0.5 * clamp(e * 2 - 1, 0, 1)));
          ctr.set(["2", "1", "1"]);
        }
      };
    });

  /* ============ scene 3 — the stop-gradient ablation (Fig 2) ============ */
  step("The key ablation (Fig 2): with stop-gradient 67.7 ± 0.1%, without it 0.1% — the loss minimum IS collapse.",
    "Toggle stop-gradient off and the loss hits its −1 minimum: total representation collapse",
    function (g) {
      var i;
      TX(g, 480, 130, "One toggle decides everything (Fig 2)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 160, "Without stop-gradient the loss reaches −1 and every embedding becomes the same constant.",
        { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 140, y1: 360, x2: 820, y2: 360, stroke: C.line, "stroke-width": 2 }, g);
      /* teal bar: 67.7 */
      var b1 = S("rect", { x: 200, y: 360, width: 130, height: 0, rx: 4, fill: C.teal }, g);
      var l1 = TX(g, 265, 185, "67.7%", { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      TX(g, 265, 390, "with stop-gradient", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      /* red stub: 0.1 */
      var b2 = S("rect", { x: 630, y: 360, width: 130, height: 0, rx: 2, fill: C.red }, g);
      var l2 = TX(g, 695, 344, "0.1%", { "font-size": 26, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var l2b = TX(g, 695, 316, "std → 0, all embeddings identical", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      TX(g, 695, 390, "without stop-gradient", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "linear eval, with sg" },
        { x: 480, c: C.red, label: "linear eval, no sg" },
        { x: 760, c: C.red, label: "loss minimum = collapse" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var h1 = 164 * clamp(e * 2.2, 0, 1);
          b1.setAttribute("height", String(h1));
          b1.setAttribute("y", String(360 - h1));
          l1.setAttribute("y", String(Math.max(185, 360 - h1 - 12)));
          l1.setAttribute("opacity", String(clamp(e * 3 - 0.8, 0, 1)));
          var h2 = 4 * clamp(e * 2.2 - 0.8, 0, 1);
          b2.setAttribute("height", String(h2));
          b2.setAttribute("y", String(360 - h2));
          l2.setAttribute("opacity", String(clamp(e * 3 - 1.4, 0, 1)));
          l2b.setAttribute("opacity", String(clamp(e * 3 - 1.8, 0, 1)));
          ctr.set(["67.7%", "0.1%", "−1"]);
        }
      };
    });

  /* ============ scene 4 — predictor and batch size (Tables 1–2) ============ */
  step("Tables 1–2: the predictor must be learnable, and batch 256 is the sweet spot with plain SGD.",
    "A learnable predictor plus batch 256 is all the anti-collapse machinery needed",
    function (g) {
      var i;
      TX(g, 480, 124, "Two design choices carry the whole method (Tables 1–2)", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      /* left: predictor variants */
      TX(g, 80, 168, "predictor h (Table 1)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rows = [
        { y: 205, col: C.red, txt: "identity → collapses to 0.1%" },
        { y: 252, col: C.orange, txt: "frozen random MLP → fails to converge" },
        { y: 299, col: C.teal, txt: "learnable 2-layer MLP → works (default)" }
      ];
      var rowEls = [];
      for (i = 0; i < 3; i++) {
        var rg = S("g", { opacity: 0 }, g);
        S("circle", { cx: 92, cy: rows[i].y - 5, r: 6, fill: rows[i].col }, rg);
        TX(rg, 112, rows[i].y, rows[i].txt, { "font-size": 15, fill: C.sub });
        rowEls.push(rg);
      }
      TX(g, 80, 344, "Table 1: identity and frozen-random predictors both fail.", { "font-size": 14, fill: C.dim });
      /* right: batch-size bars */
      TX(g, 520, 168, "batch size (Table 2, plain SGD)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 510, y1: 340, x2: 900, y2: 340, stroke: C.line, "stroke-width": 2 }, g);
      var data = [
        { x: 520, v: 66.1, b: "64", col: C.blue },
        { x: 598, v: 67.3, b: "128", col: C.blue },
        { x: 676, v: 68.1, b: "256", col: C.teal },
        { x: 754, v: 68.0, b: "1024", col: C.blue },
        { x: 832, v: 64.0, b: "4096", col: C.orange }
      ];
      var bars = [], vals = [];
      for (i = 0; i < 5; i++) {
        bars.push(S("rect", { x: data[i].x, y: 340, width: 52, height: 0, rx: 3, fill: data[i].col }, g));
        vals.push(TX(g, data[i].x + 26, 330, data[i].v.toFixed(1), { "font-size": 14, "font-weight": 700, fill: data[i].col, "text-anchor": "middle", opacity: 0 }));
        TX(g, data[i].x + 26, 362, data[i].b, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "best: batch 256" },
        { x: 480, c: C.blue, label: "batch 64" },
        { x: 760, c: C.orange, label: "batch 4096 drops" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++) rowEls[i2].setAttribute("opacity", String(clamp(e * 4 - i2 * 0.7, 0, 1)));
          for (i2 = 0; i2 < 5; i2++) {
            var h = (data[i2].v - 60) * 17 * clamp(e * 2.2 - 0.4, 0, 1);
            bars[i2].setAttribute("height", String(h));
            bars[i2].setAttribute("y", String(340 - h));
            vals[i2].setAttribute("y", String(340 - h - 8));
            vals[i2].setAttribute("opacity", String(clamp(e * 3 - 1.4, 0, 1)));
          }
          ctr.set(["68.1%", "66.1%", "64.0%"]);
        }
      };
    });

  /* ============ scene 5 — frozen-backbone transfer (Table 5) ============ */
  step("Table 5 transfer: linear probes on frozen features reach supervised-level COCO detection AP — 39.2.",
    "Frozen-backbone transfer: SimSiam matches MoCo v2 on COCO detection AP, 39.2",
    function (g) {
      var i;
      TX(g, 480, 126, "Transfer with a frozen backbone (Table 5): COCO detection AP", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var data = [
        { name: "supervised", v: 38.2, col: "#4a5866" },
        { name: "SimCLR", v: 37.9, col: C.blue },
        { name: "MoCo v2", v: 39.2, col: C.blue },
        { name: "BYOL", v: 37.9, col: C.blue },
        { name: "SimSiam", v: 39.2, col: C.teal }
      ];
      var bars = [], vals = [];
      for (i = 0; i < 5; i++) {
        var y = 152 + i * 44;
        TX(g, 210, y + 17, data[i].name, { "font-size": 15, fill: data[i].col === "#4a5866" ? C.dim : C.sub, "text-anchor": "end" });
        bars.push(S("rect", { x: 225, y: y, width: 0, height: 24, rx: 4, fill: data[i].col }, g));
        vals.push(TX(g, 235, y + 17, String(data[i].v), { "font-size": 15, "font-weight": 700, fill: data[i].col, opacity: 0 }));
      }
      TX(g, 480, 392, "SimSiam (optimal lr 0.5): VOC07+12 det AP 57.0  ·  COCO instance seg AP 34.4",
        { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "COCO det AP" },
        { x: 480, c: C.teal, label: "VOC07+12 det AP" },
        { x: 760, c: C.blue, label: "COCO instance seg AP" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 5; i2++) {
            var w = (data[i2].v / 40) * 520 * clamp(e * 2.4 - i2 * 0.25, 0, 1);
            bars[i2].setAttribute("width", String(w));
            vals[i2].setAttribute("x", String(235 + w));
            vals[i2].setAttribute("opacity", String(clamp(e * 3 - 1 - i2 * 0.2, 0, 1)));
          }
          ctr.set(["39.2", "57.0", "34.4"]);
        }
      };
    });

  /* ============ scene 6 — headline: 800-epoch ImageNet (Table 4) ============ */
  step("Table 4 headline: BYOL leads at 74.3 with batch 4096, but SimSiam's 71.3 costs a fraction of the setup.",
    "Table 4 @800 epochs: BYOL 74.3 leads, but SimSiam's 71.3 costs a fraction of the setup",
    function (g) {
      var i;
      TX(g, 480, 124, "800-epoch linear eval on ImageNet (Table 4) — batch size below each bar", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 152, "SimSiam reaches 71.3 with 16× smaller batches than SimCLR, SwAV and BYOL", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      S("line", { x1: 100, y1: 360, x2: 860, y2: 360, stroke: C.line, "stroke-width": 2 }, g);
      var data = [
        { name: "SimCLR", v: 70.4, b: "(4096)", col: C.blue },
        { name: "MoCo v2", v: 72.2, b: "(256)", col: C.blue },
        { name: "SwAV", v: 71.8, b: "(4096)", col: C.blue },
        { name: "BYOL", v: 74.3, b: "(4096)", col: C.orange },
        { name: "SimSiam", v: 71.3, b: "(256)", col: C.teal }
      ];
      var bars = [], vals = [];
      for (i = 0; i < 5; i++) {
        var x = 150 + i * 140;
        bars.push(S("rect", { x: x, y: 360, width: 100, height: 0, rx: 4, fill: data[i].col }, g));
        vals.push(TX(g, x + 50, 350, String(data[i].v), { "font-size": 20, "font-weight": 800, fill: data[i].col, "text-anchor": "middle", opacity: 0 }));
        TX(g, x + 50, 384, data[i].name, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + 50, 404, data[i].b, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "SimSiam top-1" },
        { x: 480, c: C.orange, label: "BYOL best" },
        { x: 760, c: C.teal, label: "smaller batch needed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 5; i2++) {
            var h = (data[i2].v - 65) * 18 * clamp(e * 2.2 - i2 * 0.15, 0, 1);
            bars[i2].setAttribute("height", String(h));
            bars[i2].setAttribute("y", String(360 - h));
            vals[i2].setAttribute("y", String(360 - h - 10));
            vals[i2].setAttribute("opacity", String(clamp(e * 3 - 1 - i2 * 0.15, 0, 1)));
          }
          ctr.set(["71.3%", "74.3%", "16×"]);
        }
      };
    });

  /* ============ counters ============ */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 38, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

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
    TX(svg, 40, 54, "How SimSiam learns with no negatives", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One trick — stop-gradient — replaces negative pairs, momentum encoders, and 4096-batch machines.",
      { "font-size": 17, fill: C.sub });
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