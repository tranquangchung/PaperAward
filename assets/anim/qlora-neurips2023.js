/* assets/anim/qlora-neurips2023.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/qlora-neurips2023.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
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
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ---------- local helpers ---------- */
  var uid = 0;
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  var NF4 = [-1, -0.696, -0.525, -0.395, -0.284, -0.185, -0.091, 0, 0.0796, 0.161, 0.246, 0.338, 0.441, 0.563, 0.723, 1];

  /* ============ scene 1 — the 780 GB memory wall ============ */
  step("Step 1: the wall. Naive 16-bit finetuning of a 65B model needs > 780 GB: fp16 weights 130 + fp16 grads 130 + Adam fp32 states 520. One GPU holds 48 GB.",
    "LoRA already shrinks the trainable part — but the frozen base still sits in 16-bit and dominates memory",
    function (g) {
      TX(g, 200, 150, "naive 16-bit finetuning · 65B model", { "font-size": 15, fill: C.sub, "font-weight": 700 });
      var X0 = 200, SC = 0.62, Y1 = 168, H = 46;
      var segs = [[0, 130, "#3d4956", "fp16 weights", "130 GB"], [130, 260, C.blue, "fp16 gradients", "130 GB"], [260, 780, C.red, "Adam fp32 states (m, v, master)", "520 GB"]];
      var r1 = [], l1 = [];
      for (var i = 0; i < 3; i++) {
        r1.push(S("rect", { x: X0 + segs[i][0] * SC, y: Y1, width: 0, height: H, fill: segs[i][2], opacity: 0.9 }, g));
        l1.push(TX(g, X0 + (segs[i][0] + segs[i][1]) / 2 * SC, Y1 + H + 24, segs[i][4], { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      S("rect", { x: X0, y: Y1, width: 780 * SC, height: H, fill: "none", stroke: C.line }, g);
      var tot = TX(g, X0 + 780 * SC + 16, Y1 + 29, "780 GB", { "font-size": 21, fill: C.red, "font-weight": 700, opacity: 0 });
      var lab = legend(g, [{ c: "#3d4956", label: "weights" }, { c: C.blue, label: "gradients" }, { c: C.red, label: "optimizer states" }], 276);
      var gs2 = S("g", { opacity: 0 }, g);
      TX(gs2, 200, 296, "one 48 GB GPU (A6000)", { "font-size": 15, fill: C.sub, "font-weight": 700 });
      S("rect", { x: X0, y: 308, width: 48 * SC, height: H, fill: C.teal }, gs2);
      TX(gs2, X0 + 48 * SC + 16, 308 + 29, "48 GB", { "font-size": 21, fill: C.teal, "font-weight": 700 });
      TX(gs2, X0 + 48 * SC + 100, 308 + 29, "← 16× too small — the base has to shrink", { "font-size": 15, fill: C.sub });
      TX(g, 60, 386, "for 7B: LoRA adapters are only 26 MB — quantizing them further would buy nothing; the frozen base is the memory problem", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "GB needed, naive 16-bit" },
        { x: 480, c: C.teal, label: "GB on one GPU" },
        { x: 780, c: C.orange, label: "MB for 7B LoRA adapter" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var f = ease(clamp((t - 0.05 - i * 0.18) / 0.2, 0, 1));
            r1[i].setAttribute("width", (segs[i][1] - segs[i][0]) * SC * f);
            l1[i].setAttribute("opacity", f > 0.9 ? 1 : 0);
          }
          tot.setAttribute("opacity", t > 0.62 ? 1 : 0);
          gs2.setAttribute("opacity", clamp((t - 0.72) / 0.15, 0, 1));
          ctr.set([t > 0.55 ? "780" : "—", t > 0.78 ? "48" : "—", t > 0.9 ? "26" : "—"]);
        }
      };
    });

  /* ============ scene 2 — LoRA path + 4-bit base ============ */
  step("Step 2: LoRA freezes the base W and trains small adapters B·A (26 MB at 7B). QLoRA also stores that frozen base in 4-bit — gradients flow through dequantization.",
    "y = W·x + B·A·x — base frozen in 4-bit, adapters and math in bf16",
    function (g) {
      S("rect", { x: 70, y: 210, width: 80, height: 56, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 110, 244, "x", { "font-size": 19, fill: C.ink, "text-anchor": "middle", "font-family": "monospace", "font-weight": 700 });
      arrow(g, 156, 222, 226, 190, C.ink);
      arrow(g, 156, 252, 226, 300, C.teal);
      var wb = S("rect", { x: 230, y: 156, width: 250, height: 62, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      var wt = TX(g, 355, 182, "frozen base W", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var ws = TX(g, 355, 204, "16-bit → NF4 4-bit", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 230, y: 276, width: 250, height: 62, rx: 10, fill: "#173a30", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 355, 302, "adapter B·A", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 355, 324, "trainable · rank r · 26 MB", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 486, 190, 556, 222, C.ink);
      arrow(g, 486, 300, 556, 252, C.teal);
      S("circle", { cx: 580, cy: 238, r: 20, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 580, 245, "+", { "font-size": 22, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, 604, 238, 654, 238, C.ink);
      S("rect", { x: 658, y: 210, width: 80, height: 56, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 698, 244, "y", { "font-size": 19, fill: C.ink, "text-anchor": "middle", "font-family": "monospace", "font-weight": 700 });
      var gq = S("g", { opacity: 0 }, g);
      S("rect", { x: 206, y: 108, width: 298, height: 36, rx: 8, fill: "#16202b", stroke: C.orange }, gq);
      TX(gq, 355, 131, "QLoRA: base in 4-bit NormalFloat", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      arrow(gq, 355, 148, 355, 152, C.orange);
      TX(g, 60, 372, "the frozen base is never updated — it is stored, then unfolded to bf16 inside the kernel at compute time", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "bits per base weight" },
        { x: 480, c: C.teal, label: "MB adapter at 7B" },
        { x: 780, c: C.ink, label: "gradients written to base" }
      ]);
      return {
        update: function (t) {
          var f = clamp((t - 0.35) / 0.25, 0, 1);
          gq.setAttribute("opacity", f);
          wb.setAttribute("stroke", f > 0.5 ? C.orange : C.line);
          ws.textContent = f > 0.5 ? "NF4 4-bit · frozen" : "16-bit → NF4 4-bit";
          ctr.set([f > 0.5 ? "4" : "16", t > 0.75 ? "26" : "—", "0"]);
        }
      };
    });

  /* ============ scene 3 — the NF4 grid ============ */
  step("Step 3: weights are roughly normal, so NF4 puts its 16 values at the midpoints of equal-probability bins of the normal — optimal 4-bit storage.",
    "uniform Int4 / FP4 waste values where the bell curve is thin; NF4 matches the curve",
    function (g) {
      var PX = 70, PW = 560, PY = 170, PH = 120, XMIN = -1.15, XMAX = 1.15;
      function px(v) { return PX + (v - XMIN) / (XMAX - XMIN) * PW; }
      S("path", { d: "M" + PX + " " + (PY + PH) + " L" + (PX + PW) + " " + (PY + PH), stroke: C.line, "stroke-width": 1.5, fill: "none" }, g);
      var d = "", i;
      for (i = 0; i <= 80; i++) {
        var v = XMIN + (XMAX - XMIN) * i / 80;
        var y = PY + PH - Math.exp(-v * v / 2 * 1.35) * PH;
        d += (i ? " L" : "M") + px(v).toFixed(1) + " " + y.toFixed(1);
      }
      var curve = S("path", { d: d, stroke: C.blue, "stroke-width": 2.5, fill: "none" }, g);
      TX(g, PX + PW, PY + PH + 24, "weights → N(0,1)", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var q = [-1.30, -0.94, -0.67, -0.46, -0.28, -0.13, 0.0, 0.13, 0.27, 0.41, 0.55, 0.71, 0.91, 1.13, 1.4, 2.0];
      var gb = S("g", null, g);
      for (i = 1; i < 15; i++) {
        var b = S("path", { d: "M" + px(q[i]) + " " + PY + " L" + px(q[i]) + " " + (PY + PH), stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 5", fill: "none", opacity: 0 }, gb);
      }
      TX(gb, PX + PW / 2, PY - 16, "16 bins of equal probability · one grid value each", { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      var dots = [];
      for (i = 0; i < 16; i++) {
        var v2 = NF4[i], yy = PY + PH - Math.exp(-v2 * v2 / 2 * 1.35) * PH;
        dots.push(S("circle", { cx: px(v2), cy: yy, r: 5, fill: C.orange, opacity: 0 }, g));
      }
      var hi = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 128, width: 220, height: 210, rx: 10, fill: "#16202b", stroke: C.line }, hi);
      TX(hi, 810, 156, "toy snap (toy numbers)", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      TX(hi, 716, 190, "0.65 → 0.723", { "font-size": 17, fill: C.orange, "font-family": "monospace", "font-weight": 700 });
      TX(hi, 716, 220, "0.20 → 0.161", { "font-size": 17, fill: C.orange, "font-family": "monospace", "font-weight": 700 });
      TX(hi, 716, 252, "each weight jumps to the", { "font-size": 14, fill: C.dim });
      TX(hi, 716, 272, "nearest of 14 values", { "font-size": 14, fill: C.dim });
      TX(hi, 716, 302, "grid = the paper's NF4", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "grid values" },
        { x: 480, c: C.teal, label: "bits per weight" },
        { x: 780, c: C.blue, label: "equal-prob bins" }
      ]);
      return {
        update: function (t) {
          var bs = gb.childNodes;
          for (var i = 0; i < bs.length - 1; i++) bs[i].setAttribute("opacity", clamp((t - 0.1 - i * 0.02) / 0.1, 0, 1));
          for (var k = 0; k < 16; k++) dots[k].setAttribute("opacity", clamp((t - 0.15 - k * 0.035) / 0.08, 0, 1));
          curve.setAttribute("stroke-dasharray", (PW * 1.6) + " " + (PW * 1.6));
          curve.setAttribute("stroke-dashoffset", (PW * 1.6) * (1 - ease(clamp(t / 0.4, 0, 1))));
          hi.setAttribute("opacity", clamp((t - 0.78) / 0.15, 0, 1));
          ctr.set([t > 0.75 ? "16" : "—", "4", t > 0.5 ? "16" : "—"]);
        }
      };
    });

  /* ============ scene 4 — toy block quantization ============ */
  step("Step 4: toy block of 5 weights, absmax 2.0 (toy numbers; the grid is the paper's). Divide by absmax, snap to the nearest NF4 value, store 4-bit codes + one FP32 constant.",
    "double quantization shrinks that constant too: 6.4 → 1.6 bits per weight in the toy (0.5 → 0.127 at the paper's blocksize 64)",
    function (g) {
      S("rect", { x: 60, y: 118, width: 540, height: 240, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 84, 146, "w → ÷ absmax 2.0 → nearest NF4 → 4-bit code", { "font-size": 15, fill: C.sub, "font-weight": 700 });
      var ws = [1.3, 0.4, 2.0, -1.0, 0.2], codes = [14, 9, 15, 2, 8], nf = [0.723, 0.161, 1.0, -0.525, 0.0796];
      var rows = [];
      for (var i = 0; i < 5; i++) {
        var hot = i < 2;
        rows.push(TX(g, 84, 182 + i * 33,
          (i === 3 ? "−1.00" : ws[i].toFixed(2)) + "  →  " + (i === 3 ? "−0.50" : (ws[i] / 2).toFixed(2)) + "  →  " +
          (nf[i] < 0 ? "−" + Math.abs(nf[i]).toFixed(3) : nf[i].toFixed(3)) + "   code " + codes[i],
          { "font-size": 16, fill: hot ? C.orange : C.ink, "font-family": "monospace", "font-weight": hot ? 700 : 400, opacity: 0 }));
      }
      TX(g, 620, 146, "overhead of the block constant", { "font-size": 15, fill: C.sub, "font-weight": 700 });
      S("rect", { x: 620, y: 160, width: 280, height: 198, rx: 10, fill: "#16202b", stroke: C.line }, g);
      var rA = TX(g, 640, 194, "FP32 absmax, block of 5:", { "font-size": 15, fill: C.sub, opacity: 0 });
      var rB = TX(g, 640, 222, "32 / 5 = 6.4 bits/w", { "font-size": 17, fill: C.red, "font-family": "monospace", "font-weight": 700, opacity: 0 });
      var rC = TX(g, 640, 258, "same, quantized to 8-bit:", { "font-size": 15, fill: C.sub, opacity: 0 });
      var rD = TX(g, 640, 286, "8 / 5 = 1.6 bits/w", { "font-size": 17, fill: C.teal, "font-family": "monospace", "font-weight": 700, opacity: 0 });
      var rE = TX(g, 640, 326, "paper: blocksize 64 → 0.5 → 0.127", { "font-size": 14, fill: C.dim, opacity: 0 });
      TX(g, 60, 388, "forward pass: the kernel unfolds each code back to bf16 — 0.161 × 2.0 = 0.322 — then multiplies", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "bits/w overhead before DQ" },
        { x: 480, c: C.teal, label: "bits/w overhead after DQ" },
        { x: 780, c: C.orange, label: "bits/w saved (paper, bs 64)" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 5; i++) rows[i].setAttribute("opacity", clamp((t - 0.05 - i * 0.1) / 0.08, 0, 1));
          var seq = [rA, rB, rC, rD];
          for (var k = 0; k < 4; k++) seq[k].setAttribute("opacity", clamp((t - 0.4 - k * 0.1) / 0.08, 0, 1));
          rE.setAttribute("opacity", clamp((t - 0.82) / 0.1, 0, 1));
          ctr.set([t > 0.5 ? "6.4" : "—", t > 0.7 ? "1.6" : "—", t > 0.9 ? "0.373" : "—"]);
        }
      };
    });

  /* ============ scene 5 — forward, backward, paging ============ */
  step("Step 5: the kernel unfolds the 4-bit codes to bf16 and computes y = x·W + (x·L1)·L2; backward writes gradients to the adapters only. Optimizer states page between CPU and GPU.",
    "4-bit storage, 16-bit compute — that is why 4-bit finetuning matches BFloat16 quality",
    function (g) {
      S("rect", { x: 60, y: 150, width: 190, height: 64, rx: 10, fill: "#1b2530", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 155, 176, "NF4 codes + consts", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 155, 198, "4-bit, frozen", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 256, 182, 316, 182, C.ink);
      S("rect", { x: 320, y: 150, width: 190, height: 64, rx: 10, fill: "#1b2530", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 415, 176, "dequant kernel", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 415, 198, "unfold → bf16", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 516, 182, 576, 182, C.ink);
      S("rect", { x: 580, y: 150, width: 250, height: 64, rx: 10, fill: "#173a30", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 705, 176, "x·W + (x·L1)·L2", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-family": "monospace", "font-weight": 700 });
      TX(g, 705, 198, "bf16 matmul", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var gA = S("g", null, g);
      S("rect", { x: 580, y: 268, width: 250, height: 56, rx: 10, fill: "#173a30", stroke: C.teal }, gA);
      TX(gA, 705, 292, "adapters L1, L2", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(gA, 705, 312, "bf16 · trainable", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var grad = arrow(gA, 705, 262, 705, 220, C.red, "5 4");
      var gL = S("g", { opacity: 0 }, g);
      TX(gL, 730, 248, "gradients", { "font-size": 14, fill: C.red });
      TX(gL, 262, 168, "∇ = 0", { "font-size": 15, fill: C.red, "font-family": "monospace", "font-weight": 700 });
      TX(gL, 262, 352, "paged optimizer: long-sequence spikes evict states to CPU, restored on demand — no OOM crash", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "bits stored per base weight" },
        { x: 480, c: C.teal, label: "compute precision" },
        { x: 780, c: C.red, label: "gradients into the base" }
      ]);
      return {
        update: function (t) {
          gL.setAttribute("opacity", clamp((t - 0.45) / 0.2, 0, 1));
          ctr.set(["4", "bf16", t > 0.6 ? "0" : "—"]);
        }
      };
    });

  /* ============ scene 6 — Vicuna benchmark ============ */
  step("Step 6: Vicuna benchmark, GPT-4 rated % vs ChatGPT (Table 6). QLoRA Guanaco-65B scores 99.3% on 41 GB — a single GPU, 4-bit base.",
    "the 4-bit QLoRA 65B beats a 16-bit 33B RLHF model at a third of the memory",
    function (g) {
      var rows = [
        ["Guanaco 65B · QLoRA", "4-bit · 41 GB", 99.3, 1],
        ["Guanaco 33B · QLoRA", "4-bit · 21 GB", 97.8, 0],
        ["Open Assistant 33B", "16-bit · 66 GB", 94.9, 0],
        ["Vicuna 13B", "16-bit · 26 GB", 94.9, 0],
        ["Guanaco 13B · QLoRA", "4-bit · 10 GB", 90.4, 0],
        ["Alpaca 65B", "4-bit · 41 GB", 70.7, 0]
      ];
      var X0 = 330, W = 330, VMIN = 60, bars = [], labs = [], metas = [];
      for (var i = 0; i < rows.length; i++) {
        var y0 = 138 + i * 42;
        TX(g, 40, y0 + 16, rows[i][0], { "font-size": 15, fill: rows[i][3] ? C.ink : C.sub, "font-weight": rows[i][3] ? 700 : 400 });
        bars.push(S("rect", { x: X0, y: y0, width: 0, height: 22, rx: 4, fill: rows[i][3] ? C.teal : "#3d4956" }, g));
        labs.push(TX(g, 0, y0 + 16, rows[i][2].toFixed(1) + "%", { "font-size": 15, fill: rows[i][3] ? C.teal : C.ink, "font-weight": 700, opacity: 0 }));
        metas.push(TX(g, 730, y0 + 16, rows[i][1], { "font-size": 14, fill: C.dim, opacity: 0 }));
      }
      TX(g, 60, 398, "Vicuna benchmark · GPT-4 rated as % of ChatGPT · Table 6, Section 5", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "Guanaco-65B vs ChatGPT" },
        { x: 480, c: C.orange, label: "GB to finetune 65B" },
        { x: 780, c: C.blue, label: "base precision" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var f = ease(clamp((t - 0.05 - i * 0.11) / 0.18, 0, 1));
            var w = (rows[i][2] - VMIN) / 40 * W * f;
            bars[i].setAttribute("width", w);
            labs[i].setAttribute("x", X0 + w + 10);
            labs[i].setAttribute("opacity", f > 0.85 ? 1 : 0);
            metas[i].setAttribute("opacity", f > 0.85 ? 1 : 0);
          }
          ctr.set([t > 0.6 ? "99.3%" : "—", t > 0.72 ? "41" : "—", t > 0.84 ? "4-bit" : "—"]);
        }
      };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "QLoRA: Finetuning in 4 Bits", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "NF4 4-bit base + double quantization + paged optimizers — 65B finetuning on one 48 GB GPU", { "font-size": 17, fill: C.sub });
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