/* AWQ: Activation-aware Weight Quantization (MLSys 2024 Best Paper) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/awq-mlsys2024.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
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

  /* ============ scene 1 — the memory wall ============ */
  step("Serving is the problem: FP16 weights dwarf GPU memory, and token generation is memory-bound.",
    "175B params = 350GB FP16 · 200-token prompt takes 10ms, 20 generated tokens take 310ms",
    function (g) {
      TX(g, 40, 146, "The memory wall — model weights in FP16:", { "font-size": 16, fill: C.ink });
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "awqA1", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
      var BX = 230, BW = 560, MAX = 350;
      var rows = [
        { y: 162, lab: "LLaMA-7B", gb: 14, c: C.dim },
        { y: 196, lab: "LLaMA-13B", gb: 26, c: C.sub },
        { y: 230, lab: "LLaMA-70B", gb: 140, c: C.orange },
        { y: 264, lab: "GPT-3 175B", gb: 350, c: C.red }
      ], rects = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, rows[i].y + 15, rows[i].lab, { "font-size": 14, fill: C.sub });
        rects.push(S("rect", { x: BX, y: rows[i].y, width: 0, height: 20, rx: 4, fill: rows[i].c }, g));
        vals.push(TX(g, BX + 8, rows[i].y + 15, "", { "font-size": 13, "font-weight": 700, fill: rows[i].c, opacity: 0 }));
      }
      /* 24GB GPU VRAM reference line */
      var gx = BX + 24 / MAX * BW;
      var gpuLine = S("line", { x1: gx, y1: 150, x2: gx, y2: 296, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var gpuTx = TX(g, gx + 8, 314, "", { "font-size": 13, fill: C.teal, opacity: 0 });
      gpuTx.textContent = "one RTX 4090 holds only 24GB";
      TX(g, 40, 330, "Slowdown: reading weights dominates. Arithmetic intensity ≈ 1 FLOP/byte —", { "font-size": 15, fill: C.ink });
      var r1 = S("rect", { x: BX, y: 344, width: 0, height: 20, rx: 4, fill: C.blue }, g);
      TX(g, 40, 359, "200-token prompt", { "font-size": 13, fill: C.sub });
      var v1 = TX(g, BX + 24, 359, "10 ms", { "font-size": 13, "font-weight": 700, fill: C.blue, opacity: 0 });
      var r2 = S("rect", { x: BX, y: 378, width: 0, height: 20, rx: 4, fill: C.red }, g);
      TX(g, 40, 393, "20 generated tokens", { "font-size": 13, fill: C.sub });
      var v2 = TX(g, BX + 8, 393, "", { "font-size": 13, "font-weight": 700, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 160, c: C.blue, label: "params (GPT-3)" },
        { x: 480, c: C.orange, label: "FP16 memory" },
        { x: 800, c: C.red, label: "20 tokens generated" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp(t * 1.7 - i * 0.1, 0, 1));
            rects[i].setAttribute("width", rows[i].gb / MAX * BW * e);
            vals[i].setAttribute("opacity", e);
            vals[i].textContent = rows[i].gb + " GB";
            vals[i].setAttribute("x", BX + Math.max(rows[i].gb / MAX * BW, 46) * e + 8);
          }
          gpuLine.setAttribute("opacity", ease(clamp(t * 2 - 0.6, 0, 1)));
          gpuTx.setAttribute("opacity", ease(clamp(t * 2 - 0.6, 0, 1)));
          var e1 = ease(clamp(t * 2 - 1, 0, 1));
          r1.setAttribute("width", 10 / 310 * BW * e1);
          v1.setAttribute("opacity", e1);
          var e2 = ease(clamp(t * 2.2 - 1.2, 0, 1));
          r2.setAttribute("width", BW * e2);
          v2.setAttribute("opacity", e2);
          v2.textContent = Math.round(310 * e2) + " ms";
          v2.setAttribute("x", BX + BW * e2 + 8 > 860 ? BX + BW - 52 : BX + BW * e2 + 8);
          ctr.set([String(Math.round(175 * ease(clamp(t * 1.5, 0, 1)))), fmt(350 * ease(clamp(t * 1.7, 0, 1))) + " GB", Math.round(310 * e2) + " ms"]);
        }
      };
    });

  /* ============ scene 2 — 1% salient weights, found by activations ============ */
  step("A tiny slice of weights matters: keep 1% in FP16 and PPL drops — but only activations find them.",
    "Table 1: OPT-6.7B INT3 PPL — RTN 23.54 · weight-magnitude 1% 22.37 · activation 1% 11.39 · FP16 10.86",
    function (g) {
      TX(g, 40, 146, "OPT-6.7B, INT3 (group 128), WikiText2 perplexity ↓:", { "font-size": 16, fill: C.ink });
      var BX = 330, BW = 460, MAX = 25;
      var rows = [
        { y: 176, lab: "RTN (all 4-bit… 3-bit)", val: 23.54, c: C.red },
        { y: 216, lab: "1% by weight size → FP16", val: 22.37, c: C.dim },
        { y: 256, lab: "1% by activation → FP16", val: 11.39, c: C.teal },
        { y: 296, lab: "all FP16 (reference)", val: 10.86, c: C.blue }
      ], rects = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, rows[i].y + 17, rows[i].lab, { "font-size": 14, fill: C.sub });
        rects.push(S("rect", { x: BX, y: rows[i].y, width: 0, height: 24, rx: 5, fill: rows[i].c }, g));
        vals.push(TX(g, BX + 8, rows[i].y + 17, "", { "font-size": 14, "font-weight": 800, fill: rows[i].c, opacity: 0 }));
      }
      TX(g, 40, 352, "Weight magnitude helps little (22.37 vs 23.54 for random) — activation magnitude picks the right 1%.", { "font-size": 15, fill: C.ink });
      TX(g, 40, 382, "But scattered FP16 channels break the fast integer kernels — so AWQ protects them by scaling.", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "PPL, activation-based 1%" },
        { x: 520, c: C.orange, label: "channels kept FP16" },
        { x: 820, c: C.blue, label: "PPL, all FP16" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp(t * 1.7 - i * 0.14, 0, 1));
            rects[i].setAttribute("width", rows[i].val / MAX * BW * e);
            vals[i].setAttribute("opacity", e);
            vals[i].textContent = (rows[i].val * e).toFixed(2);
            vals[i].setAttribute("x", BX + rows[i].val / MAX * BW * e + 8);
          }
          ctr.set([(11.39 * ease(clamp(t * 1.7 - 0.28, 0, 1))).toFixed(2), Math.round(1 * ease(clamp(t * 1.6, 0, 1))) + "%", (10.86 * ease(clamp(t * 1.7 - 0.42, 0, 1))).toFixed(2)]);
        }
      };
    });

  /* ============ scene 3 — the rescaling trick ============ */
  step("The trick: multiply the 1% salient channels by s before quantizing; divide the output by s.",
    "Table 2: s = 1 → PPL 23.54 · s = 1.5 → 12.48 · s = 2 → 11.92 (best) · relative error ratio falls to 0.52",
    function (g) {
      TX(g, 40, 146, "Quantize  w·s  instead of w,  then divide the linear-layer output by s:", { "font-size": 16, fill: C.ink });
      TX(g, 40, 184, "Q(w · s) · x ⁄ s", { "font-size": 22, "font-weight": 700, fill: C.teal });
      TX(g, 280, 184, "→  big activations get big s, so their rounding error shrinks relative to x", { "font-size": 15, fill: C.sub });
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "awqA3", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
      TX(g, 40, 226, "OPT-6.7B INT3 WikiText2 PPL when 1% salient channels are scaled by s (Table 2):", { "font-size": 15, fill: C.ink });
      var BX = 250, BW = 420, MAX = 25;
      var rows = [
        { y: 244, s: "s = 1 (RTN)", v: 23.54, r: "1.00", c: C.red },
        { y: 276, s: "s = 1.25", v: 12.87, r: "0.80", c: C.orange },
        { y: 308, s: "s = 1.5", v: 12.48, r: "0.68", c: C.orange },
        { y: 340, s: "s = 2", v: 11.92, r: "0.52", c: C.teal },
        { y: 372, s: "s = 4", v: 12.36, r: "0.30", c: C.orange }
      ], rects = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, rows[i].y + 15, rows[i].s, { "font-size": 14, "font-weight": rows[i].c === C.teal ? 800 : 400, fill: rows[i].c === C.teal ? C.ink : C.sub });
        rects.push(S("rect", { x: BX, y: rows[i].y, width: 0, height: 20, rx: 4, fill: rows[i].c }, g));
        vals.push(TX(g, BX + 8, rows[i].y + 15, "", { "font-size": 13, "font-weight": 700, fill: rows[i].c, opacity: 0 }));
        var rl = TX(g, 760, rows[i].y + 15, "err ×" + rows[i].r, { "font-size": 12, fill: C.dim, opacity: 0 });
        rows[i].rl = rl;
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best PPL (s = 2)" },
        { x: 500, c: C.orange, label: "relative error at s = 2" },
        { x: 820, c: C.blue, label: "channels scaled" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp(t * 1.8 - i * 0.12, 0, 1));
            rects[i].setAttribute("width", rows[i].v / MAX * BW * e);
            vals[i].setAttribute("opacity", e);
            vals[i].textContent = (rows[i].v * e).toFixed(2);
            vals[i].setAttribute("x", BX + rows[i].v / MAX * BW * e + 8);
            rows[i].rl.setAttribute("opacity", e * 0.9);
          }
          ctr.set([(11.92 * ease(clamp(t * 1.8 - 0.36, 0, 1))).toFixed(2), (0.52 * ease(clamp(t * 1.8 - 0.36, 0, 1))).toFixed(2), Math.round(1 * ease(clamp(t * 1.6, 0, 1))) + "%"]);
        }
      };
    });

  /* ============ scene 4 — how AWQ searches ============ */
  step("AWQ searches for the scales — no gradients, no reconstruction, minutes on one GPU.",
    "α over 20 values in [0,1] · 128 calibration samples · inverse scale fuses into FP16",
    function (g) {
      TX(g, 40, 146, "Per linear layer, AWQ picks s to minimize the output error:", { "font-size": 16, fill: C.ink });
      TX(g, 40, 184, "s* = argmin ‖ Q(W·diag(s)) · diag(s)⁻¹ · X − W·X ‖", { "font-size": 20, "font-weight": 700, fill: C.teal });
      TX(g, 590, 184, "X = calibration activations", { "font-size": 14, fill: C.sub });
      var boxes = [
        { x: 40, t: "1. Calibrate", d1: "run 128 text samples,", d2: "collect X per layer" },
        { x: 272, t: "2. Guess α", d1: "s = s_X^α, 20 values", d2: "of α in [0, 1]" },
        { x: 504, t: "3. Measure", d1: "apply Q(W·diag(s)),", d2: "score output error" },
        { x: 736, t: "4. Keep best", d1: "pick lowest-error s;", d2: "s = s_X^α*" }
      ], i;
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "awqA4", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.teal }, mk);
      var gs = [];
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: b.x, y: 220, width: 190, height: 96, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, gp);
        TX(gp, b.x + 14, 250, b.t, { "font-size": 15, "font-weight": 800, fill: C.teal });
        TX(gp, b.x + 14, 278, b.d1, { "font-size": 13, fill: C.sub });
        TX(gp, b.x + 14, 300, b.d2, { "font-size": 13, fill: C.sub });
        gs.push(gp);
        if (i < boxes.length - 1) {
          S("line", { x1: b.x + 194, y1: 268, x2: b.x + 226, y2: 268, stroke: C.teal, "stroke-width": 2, "marker-end": "url(#awqA4)" }, gp);
        }
      }
      TX(g, 40, 352, "No backpropagation, no weight reconstruction, no mixed-precision layout —", { "font-size": 15, fill: C.ink });
      TX(g, 40, 382, "the 1/s division fuses into the next FP16 op, so the search costs nothing at runtime.", { "font-size": 15, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "α values tried per layer" },
        { x: 520, c: C.blue, label: "gradient passes" },
        { x: 820, c: C.orange, label: "calibration samples" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", ease(clamp(t * 1.9 - i * 0.18, 0, 1)));
          ctr.set([String(Math.round(20 * ease(clamp(t * 1.6, 0, 1)))), "0", String(Math.round(128 * ease(clamp(t * 1.6, 0, 1))))]);
        }
      };
    });

  /* ============ scene 5 — quality results ============ */
  step("Quality holds up: on Llama-2, INT3 AWQ beats RTN and GPTQ, and INT4 is near-lossless.",
    "Table 4: Llama-2-7B INT3 WikiText2 PPL — AWQ 6.24 < GPTQ 6.43 < RTN 6.66 (FP16 5.47)",
    function (g) {
      TX(g, 40, 146, "WikiText2 perplexity ↓ — Llama-2-7B, INT3 (group 128), Table 4:", { "font-size": 16, fill: C.ink });
      var BX = 250, BW = 440, MAX = 7;
      var rows = [
        { y: 176, lab: "RTN", v: 6.66, c: C.red },
        { y: 216, lab: "GPTQ", v: 6.43, c: C.orange },
        { y: 256, lab: "AWQ (ours)", v: 6.24, c: C.teal },
        { y: 296, lab: "FP16 (reference)", v: 5.47, c: C.blue }
      ], rects = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, rows[i].y + 17, rows[i].lab, { "font-size": 14, "font-weight": rows[i].c === C.teal ? 800 : 400, fill: rows[i].c === C.teal ? C.ink : C.sub });
        rects.push(S("rect", { x: BX, y: rows[i].y, width: 0, height: 24, rx: 5, fill: rows[i].c }, g));
        vals.push(TX(g, BX + 8, rows[i].y + 17, "", { "font-size": 14, "font-weight": 800, fill: rows[i].c, opacity: 0 }));
      }
      TX(g, 40, 352, "Llama-2-70B INT3 tells the same story: AWQ 3.74 vs GPTQ-R 3.86 (FP16 3.32).", { "font-size": 15, fill: C.ink });
      TX(g, 40, 382, "INT4 AWQ is near-lossless: PPL 5.60 vs FP16 5.47 — and wins at every model size.", { "font-size": 15, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "AWQ INT3 PPL" },
        { x: 520, c: C.orange, label: "GPTQ INT3 PPL" },
        { x: 820, c: C.blue, label: "FP16 PPL" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp(t * 1.7 - i * 0.14, 0, 1));
            rects[i].setAttribute("width", rows[i].v / MAX * BW * e);
            vals[i].setAttribute("opacity", e);
            vals[i].textContent = (rows[i].v * e).toFixed(2);
            vals[i].setAttribute("x", BX + rows[i].v / MAX * BW * e + 8);
          }
          ctr.set([(6.24 * ease(clamp(t * 1.7 - 0.28, 0, 1))).toFixed(2), (6.43 * ease(clamp(t * 1.7 - 0.14, 0, 1))).toFixed(2), (5.47 * ease(clamp(t * 1.7 - 0.42, 0, 1))).toFixed(2)]);
        }
      };
    });

  /* ============ scene 6 — headline: TinyChat speedups ============ */
  step("Headline: TinyChat delivers 2.7–3.9× faster generation — on desktop, laptop and edge GPUs.",
    "Llama-2-7B on RTX 4090: 52 → 62 tok/s from fused FP16 kernels, then 3.1× more from quantized kernels",
    function (g) {
      TX(g, 40, 146, "Speedup vs HuggingFace FP16 (Llama-2 family, Table 6 / Fig 9):", { "font-size": 16, fill: C.ink });
      var BX = 300, BW = 520, MAX = 4;
      var rows = [
        { y: 176, lab: "RTX 4090 (desktop)", v: 3.9, c: C.teal, note: "up to 3.9×" },
        { y: 216, lab: "Jetson Orin (edge)", v: 3.5, c: C.blue, note: "3.5×, 70B fits" },
        { y: 256, lab: "RTX 4070 8GB (laptop)", v: 0, c: C.orange, note: "" }
      ], rects = [], vals = [], i;
      for (i = 0; i < 2; i++) {
        TX(g, 40, rows[i].y + 17, rows[i].lab, { "font-size": 14, fill: C.sub });
        rects.push(S("rect", { x: BX, y: rows[i].y, width: 0, height: 24, rx: 5, fill: rows[i].c }, g));
        vals.push(TX(g, BX + rows[i].v / MAX * BW + 8, rows[i].y + 17, rows[i].note, { "font-size": 14, "font-weight": 700, fill: rows[i].c, opacity: 0 }));
      }
      TX(g, 40, 264, rows[2].lab, { "font-size": 14, fill: C.sub });
      var orinNote = TX(g, 300, 296, "", { "font-size": 14, "font-weight": 700, fill: C.orange, opacity: 0 });
      orinNote.textContent = "FP16 cannot even fit 7B — AWQ runs 13B at 30 tok/s";
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "awqA6", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
      /* bottom pipeline: 52 → 62 → x3.1 */
      var p1 = S("g", { opacity: 0 }, g), p2 = S("g", { opacity: 0 }, g), p3 = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 322, width: 250, height: 64, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, p1);
      TX(p1, 54, 348, "HuggingFace FP16", { "font-size": 14, fill: C.sub });
      TX(p1, 54, 372, "52 tokens/s", { "font-size": 18, "font-weight": 800, fill: C.dim });
      S("rect", { x: 355, y: 322, width: 250, height: 64, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, p2);
      TX(p2, 369, 348, "+ fused FP16 kernels", { "font-size": 14, fill: C.sub });
      TX(p2, 369, 372, "62 tokens/s", { "font-size": 18, "font-weight": 800, fill: C.blue });
      S("rect", { x: 670, y: 322, width: 250, height: 64, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 1.5 }, p3);
      TX(p3, 684, 348, "+ AWQ W4A16 kernels", { "font-size": 14, fill: C.sub });
      TX(p3, 684, 372, "3.1× more tokens/s", { "font-size": 18, "font-weight": 800, fill: C.teal });
      S("line", { x1: 294, y1: 354, x2: 350, y2: 354, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#awqA6)" }, p1);
      S("line", { x1: 609, y1: 354, x2: 665, y2: 354, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#awqA6)" }, p2);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "speedup on RTX 4090" },
        { x: 500, c: C.blue, label: "speedup on Jetson Orin" },
        { x: 820, c: C.orange, label: "Llama-2-13B tok/s on 8GB" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 2; i++) {
            var e = ease(clamp(t * 1.8 - i * 0.2, 0, 1));
            rects[i].setAttribute("width", rows[i].v / MAX * BW * e);
            vals[i].setAttribute("opacity", e);
            vals[i].setAttribute("x", BX + rows[i].v / MAX * BW * e + 8);
          }
          orinNote.setAttribute("opacity", ease(clamp(t * 1.8 - 0.4, 0, 1)));
          p1.setAttribute("opacity", ease(clamp(t * 2 - 0.9, 0, 1)));
          p2.setAttribute("opacity", ease(clamp(t * 2 - 1.2, 0, 1)));
          p3.setAttribute("opacity", ease(clamp(t * 2 - 1.5, 0, 1)));
          ctr.set([(3.9 * ease(clamp(t * 1.8, 0, 1))).toFixed(1) + "×", (3.5 * ease(clamp(t * 1.8 - 0.2, 0, 1))).toFixed(1) + "×", String(Math.round(30 * ease(clamp(t * 1.8 - 0.4, 0, 1))))]);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "AWQ: activation-aware 4-bit LLMs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Protect the 1% salient weight channels by scaling them: near-lossless INT4, up to 3.9× faster.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();