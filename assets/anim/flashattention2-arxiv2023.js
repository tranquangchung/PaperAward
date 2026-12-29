/* FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning (Tri Dao, 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/flashattention2-arxiv2023.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }

  /* ============ scene 1 — the problem: FA1 leaves 60% of the GPU idle ============ */
  step("FlashAttention-1 removed the memory bottleneck but still runs at 25-40% of the A100's peak FLOPs/s, while plain matmul reaches 80-90%.",
    "Section 1: the gap is non-matmul work — rescaling, exponentials, reductions",
    function (g) {
      /* bar chart: % of theoretical peak */
      var chart = S("g", {}, g);
      TX(chart, 70, 124, "Throughput on an A100 (% of theoretical peak)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 70, y1: 350, x2: 440, y2: 350, stroke: C.line, "stroke-width": 1.5 }, chart);
      S("line", { x1: 70, y1: 150, x2: 440, y2: 150, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, chart);
      TX(chart, 434, 144, "100%", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      var bars = [
        { x: 95, lab: "GEMM\nmatmul", frac: 0.85, col: C.teal, range: "80-90%" },
        { x: 205, lab: "FA1\nforward", frac: 0.40, col: C.orange, range: "30-50%" },
        { x: 315, lab: "FA1\nbackward", frac: 0.30, col: C.red, range: "25-35%" }
      ];
      var rects = [], labs = [];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        rects.push(S("rect", { x: b.x, y: 350, width: 76, height: 0, rx: 4, fill: b.col, opacity: 0.9 }, chart));
        labs.push(TX(chart, b.x + 38, 338, b.range, { "font-size": 14, fill: b.col, "text-anchor": "middle", "font-weight": 700 }));
        var parts = b.lab.split("\n");
        TX(chart, b.x + 38, 372, parts[0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(chart, b.x + 38, 388, parts[1], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }

      /* right panel: why non-matmul is deadly */
      var why = S("g", { opacity: 0 }, g);
      S("rect", { x: 490, y: 130, width: 430, height: 250, rx: 9, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, why);
      TX(why, 510, 158, "Why the gap? Look at the hardware:", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(why, 510, 188, "A100 matmul (FP16/BF16, Tensor Cores):", { "font-size": 13, fill: C.sub });
      TX(why, 510, 210, "312 TFLOPs/s", { "font-size": 19, fill: C.teal, "font-weight": 800 });
      TX(why, 510, 240, "A100 non-matmul (FP32):", { "font-size": 13, fill: C.sub });
      TX(why, 510, 262, "19.5 TFLOPs/s", { "font-size": 19, fill: C.red, "font-weight": 800 });
      TX(why, 510, 294, "Each non-matmul FLOP is 16x more", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      TX(why, 510, 314, "expensive - and attention's online-softmax", { "font-size": 13, fill: C.sub });
      TX(why, 510, 332, "loop is full of exactly those FLOPs.", { "font-size": 13, fill: C.sub });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.orange, label: "% of peak reached by FlashAttention-1" },
        { x: 520, c: C.red, label: "cost of one non-matmul FLOP" },
        { x: 800, c: C.teal, label: "% of peak for plain GEMM" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < rects.length; i++) {
            var a = ease(clamp((t - i * 0.12) / 0.4, 0, 1));
            var h = 200 * bars[i].frac * a;
            rects[i].setAttribute("height", h);
            rects[i].setAttribute("y", 350 - h);
            labs[i].setAttribute("y", 342 - h);
          }
          why.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
          ctrs.set(["25-40%", "16x", "80-90%"]);
        }
      };
    });

  /* ============ scene 2 — tweak: fewer non-matmul FLOPs ============ */
  step("Tweak 1 (algorithm): keep the output accumulator unscaled - divide by the softmax denominator only once, at the end - and store just the logsumexp L.",
    "Section 3.1: two exact tweaks that strip non-matmul FLOPs out of the hot loop",
    function (g) {
      TX(g, 60, 122, "FlashAttention-1: rescale and divide every block", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var row1 = S("g", {}, g);
      var seq1 = [
        { x: 60, w: 130, t: "score block S", c: C.slate },
        { x: 210, w: 150, t: "rescale by e^(m-m')", c: C.orange },
        { x: 380, w: 110, t: "divide by l", c: C.red },
        { x: 510, w: 150, t: "rescale + divide", c: C.orange },
        { x: 680, w: 110, t: "divide by l", c: C.red },
        { x: 810, w: 110, t: "... x N blocks", c: C.slate }
      ];
      for (var i = 0; i < seq1.length; i++) {
        var b = seq1[i];
        S("rect", { x: b.x, y: 134, width: b.w, height: 34, rx: 6, fill: "#141a21", stroke: b.c, "stroke-width": 1.6 }, row1);
        TX(row1, b.x + b.w / 2, 156, b.t, { "font-size": 11.5, fill: b.c === C.slate ? C.sub : b.c, "text-anchor": "middle" });
        if (i < seq1.length - 1) arrow(row1, b.x + b.w + 2, 151, b.x + b.w + 16, 151, C.slate);
      }

      TX(g, 60, 208, "FlashAttention-2: accumulate unscaled, divide once", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var row2 = S("g", { opacity: 0 }, g);
      var seq2 = [
        { x: 60, w: 130, t: "score block S", c: C.slate },
        { x: 210, w: 150, t: "rescale O~ only", c: C.violet },
        { x: 380, w: 130, t: "add e^(S-m') V", c: C.teal },
        { x: 530, w: 150, t: "... x N blocks", c: C.slate },
        { x: 700, w: 150, t: "O = diag(l)^-1 O~", c: C.teal }
      ];
      for (i = 0; i < seq2.length; i++) {
        var c = seq2[i];
        S("rect", { x: c.x, y: 220, width: c.w, height: 34, rx: 6, fill: "#141a21", stroke: c.c, "stroke-width": 1.6 }, row2);
        TX(row2, c.x + c.w / 2, 242, c.t, { "font-size": 11.5, fill: c.c === C.slate ? C.sub : c.c, "text-anchor": "middle" });
        if (i < seq2.length - 1) arrow(row2, c.x + c.w + 2, 237, c.x + c.w + 16, 237, C.slate);
      }

      var bot = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 282, width: 860, height: 96, rx: 9, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, bot);
      TX(bot, 80, 310, "Tweak 2: store one vector per row - the logsumexp  L = m + log(l)  - instead of both m and l.", { "font-size": 14, fill: C.ink });
      TX(bot, 80, 334, "The backward pass recovers every attention weight with a single exponential:  P = exp(S - L).", { "font-size": 13.5, fill: C.sub });
      TX(bot, 80, 360, "Every tweak is algebraically exact: same output as FlashAttention-1, fewer of the 16x-costly FLOPs.", { "font-size": 13, fill: C.teal, "font-weight": 700 });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.red, label: "per-block l-divisions in FlashAttention-1" },
        { x: 520, c: C.teal, label: "l-division in FlashAttention-2" },
        { x: 800, c: C.violet, label: "saved statistic per row (L)" }
      ]);
      return {
        update: function (t) {
          fade([row2, bot], t);
          ctrs.set(["N times", "once", "1 (was 2)"]);
        }
      };
    });

  /* ============ scene 3 — parallelism over the sequence length ============ */
  step("Tweak 2 (parallelism): one thread block per row block in the forward pass, per column block in the backward - dQ is combined with atomicAdd.",
    "Section 3.2: FlashAttention-1 used only batch x heads blocks; long sequences starved the 108 SMs",
    function (g) {
      function grid(gx, gy, hiRow, hiCol) {
        var i, j;
        for (i = 0; i < 10; i++) for (j = 0; j < 10; j++) {
          var hot = (hiRow >= 0 && i >= hiRow && i < hiRow + 3) || (hiCol >= 0 && j >= hiCol && j < hiCol + 3);
          S("rect", {
            x: gx + j * 13, y: gy + i * 13, width: 12, height: 12,
            fill: hot ? "#123a30" : "#1a222c", stroke: hot ? C.teal : C.line, "stroke-width": hot ? 1.2 : 0.8
          }, g);
        }
      }
      var fwd = S("g", {}, g);
      TX(fwd, 70, 124, "Forward: rows", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      grid(70, 138, 3, -1);
      TX(fwd, 216, 156, "one block owns", { "font-size": 12, fill: C.sub });
      TX(fwd, 216, 172, "3 rows of O", { "font-size": 12, fill: C.sub });
      arrow(fwd, 212, 160, 116, 172, C.teal);
      TX(fwd, 70, 292, "loops over ALL K/V column blocks;", { "font-size": 12.5, fill: C.sub });
      TX(fwd, 70, 310, "rows are independent: zero", { "font-size": 12.5, fill: C.sub });
      TX(fwd, 70, 328, "communication between blocks.", { "font-size": 12.5, fill: C.sub });

      var bwd = S("g", { opacity: 0 }, g);
      TX(bwd, 430, 124, "Backward: columns", { "font-size": 15, fill: C.blue, "font-weight": 700 });
      grid(430, 138, -1, 4);
      TX(bwd, 572, 156, "owns 3 columns:", { "font-size": 12, fill: C.sub });
      TX(bwd, 572, 172, "dK, dV local;", { "font-size": 12, fill: C.sub });
      TX(bwd, 572, 188, "dQ via atomics", { "font-size": 12, fill: C.sub });
      arrow(bwd, 568, 160, 528, 165, C.blue);
      TX(bwd, 430, 292, "dQ spans columns, so blocks", { "font-size": 12.5, fill: C.sub });
      TX(bwd, 430, 310, "combine partial dQ with", { "font-size": 12.5, fill: C.sub });
      TX(bwd, 430, 328, "atomicAdd on HBM.", { "font-size": 12.5, fill: C.sub });

      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 680, y: 138, width: 240, height: 212, rx: 9, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, note);
      TX(note, 698, 164, "Why it matters:", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      TX(note, 698, 186, "batch x heads blocks can", { "font-size": 12, fill: C.sub });
      TX(note, 698, 202, "be fewer than 108 SMs at", { "font-size": 12, fill: C.sub });
      TX(note, 698, 218, "long context: idle HW.", { "font-size": 12, fill: C.sub });
      TX(note, 698, 242, "Splitting the sequence", { "font-size": 12, fill: C.sub });
      TX(note, 698, 258, "too raises occupancy;", { "font-size": 12, fill: C.sub });
      TX(note, 698, 274, "loop swap came from", { "font-size": 12, fill: C.sub });
      TX(note, 698, 290, "Phil Tillet's Triton.", { "font-size": 12, fill: C.sub });
      TX(note, 698, 316, "Causal: skip fully-masked", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      TX(note, 698, 332, "blocks -> 1.7-1.8x extra.", { "font-size": 12, fill: C.teal, "font-weight": 700 });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "SMs on the A100" },
        { x: 520, c: C.blue, label: "partitioned by sequence" },
        { x: 800, c: C.orange, label: "causal skip speedup" }
      ]);
      return {
        update: function (t) {
          fade([bwd, note], t);
          ctrs.set(["108", "rows+cols", "1.7-1.8x"]);
        }
      };
    });

  /* ============ scene 4 — warp partitioning: split-K vs split-Q ============ */
  step("Tweak 3 (work partitioning): split Q across the block's warps instead of K/V - every warp finishes its own output rows and never talks to the others.",
    "Section 3.3: no shared-memory writes, no synchronization between warps",
    function (g) {
      function warps(gx, gy, col, labels) {
        var i;
        for (i = 0; i < 4; i++) {
          S("rect", { x: gx, y: gy + i * 30, width: 120, height: 26, rx: 5, fill: "#141a21", stroke: col, "stroke-width": 1.5 }, g);
          TX(g, gx + 60, gy + i * 30 + 17, labels[i], { "font-size": 11.5, fill: col, "text-anchor": "middle" });
        }
      }
      var left = S("g", {}, g);
      TX(left, 60, 124, "FlashAttention-1: split K/V", { "font-size": 15, fill: C.red, "font-weight": 700 });
      warps(left, 140, C.red, ["warp: K block 1", "warp: K block 2", "warp: K block 3", "warp: K block 4"]);
      TX(left, 200, 160, "each warp computes a", { "font-size": 12, fill: C.sub });
      TX(left, 200, 176, "PARTIAL output for all rows", { "font-size": 12, fill: C.sub });
      var smem = S("g", {}, left);
      S("rect", { x: 60, y: 278, width: 340, height: 40, rx: 6, fill: "#2a1620", stroke: C.red, "stroke-width": 1.6 }, smem);
      TX(smem, 230, 303, "shared memory: write + sync + sum", { "font-size": 12.5, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      for (var i = 0; i < 4; i++) arrow(left, 120, 240 + i * 6, 200 + i * 20, 274, C.red, "3 3");
      TX(left, 60, 344, "4 partial results must meet in SRAM -", { "font-size": 12.5, fill: C.sub });
      TX(left, 60, 362, "expensive writes and synchronization.", { "font-size": 12.5, fill: C.sub });

      var right = S("g", { opacity: 0 }, g);
      TX(right, 520, 124, "FlashAttention-2: split Q", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      warps(right, 140, C.teal, ["warp: Q rows 1", "warp: Q rows 2", "warp: Q rows 3", "warp: Q rows 4"]);
      TX(right, 660, 160, "each warp loops over the", { "font-size": 12, fill: C.sub });
      TX(right, 660, 176, "SHARED K/V and finishes its", { "font-size": 12, fill: C.sub });
      TX(right, 660, 192, "own complete rows of O", { "font-size": 12, fill: C.sub });
      S("rect", { x: 520, y: 216, width: 400, height: 34, rx: 6, fill: "#12241f", stroke: C.teal, "stroke-width": 1.6 }, right);
      TX(right, 720, 238, "K, V blocks streamed to all warps (read-only)", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      for (i = 0; i < 4; i++) arrow(right, 700, 254, 580 + i * 8, 272, C.teal, "3 3");
      var done = S("g", {}, right);
      S("rect", { x: 520, y: 278, width: 400, height: 40, rx: 6, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, done);
      TX(done, 720, 303, "rows complete in registers - no shared-mem meeting", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(right, 520, 344, "Same 4 warps, same SRAM budget:", { "font-size": 12.5, fill: C.sub });
      TX(right, 520, 362, "zero inter-warp communication.", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.red, label: "warps per thread block" },
        { x: 520, c: C.teal, label: "shared-mem meetings in FA2" },
        { x: 800, c: C.violet, label: "SRAM per SM (the scarce resource)" }
      ]);
      return {
        update: function (t) {
          fade([right], t);
          ctrs.set(["4", "0", "192KB"]);
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("The result: about 2x faster than FlashAttention-1, up to 73% of A100 peak in the kernel, and 16k-context training for the price of 8k.",
    "Section 4 + Table 1: kernels on A100 (Figures 4-7), end-to-end GPT-style training on 8xA100 (Table 1)",
    function (g) {
      TX(g, 60, 122, "Kernel speedups (A100, seqlen 512-16k)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var rows = [
        { lab: "vs FlashAttention", val: "1.7-3.0x", frac: 0.85, c: C.teal },
        { lab: "vs FlashAttention (Triton)", val: "1.3-2.5x", frac: 0.6, c: C.blue },
        { lab: "vs standard implementation", val: "3-10x", frac: 1.0, c: C.violet },
        { lab: "causal block skipping", val: "1.7-1.8x", frac: 0.5, c: C.orange }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 138 + i * 34;
        TX(g, 60, y + 15, rows[i].lab, { "font-size": 12.5, fill: C.sub });
        S("rect", { x: 250, y: y, width: 300, height: 22, rx: 4, fill: "#1a222c" }, g);
        bars.push(S("rect", { x: 250, y: y, width: 0, height: 22, rx: 4, fill: rows[i].c, opacity: 0.85 }, g));
        TX(g, 562, y + 16, rows[i].val, { "font-size": 13, fill: rows[i].c, "font-weight": 700 });
      }

      var hero = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 282, width: 420, height: 96, rx: 9, fill: "#12241f", stroke: C.teal, "stroke-width": 1.8 }, hero);
      TX(hero, 80, 312, "Kernel: up to 230 TFLOPs/s forward", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(hero, 80, 334, "= 73% of A100 peak (63% backward)", { "font-size": 13, fill: C.teal });
      TX(hero, 80, 360, "H100 (no special instructions): 335 TFLOPs/s", { "font-size": 12.5, fill: C.sub });

      var hero2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 282, width: 420, height: 96, rx: 9, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, hero2);
      TX(hero2, 520, 312, "End-to-end (Table 1, 8xA100):", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      TX(hero2, 520, 334, "up to 225 TFLOPs/s per GPU = 72% MFU", { "font-size": 13, fill: C.blue });
      TX(hero2, 520, 360, "2.8x vs no-FA, 1.3x vs FA; 16k at 8k's price", { "font-size": 12.5, fill: C.teal });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "kernel speedup vs FlashAttention" },
        { x: 520, c: C.blue, label: "of A100 theoretical peak (forward)" },
        { x: 800, c: C.orange, label: "TFLOPs/s end-to-end (72% MFU)" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            bars[i].setAttribute("width", 300 * rows[i].frac * ease(clamp((t - i * 0.1) / 0.35, 0, 1)));
          }
          hero.setAttribute("opacity", ease(clamp((t - 0.4) / 0.3, 0, 1)));
          hero2.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
          ctrs.set(["~2x", "73%", "225"]);
        }
      };
    });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tri Dao (2023): same attention math, twice the speed - three kernel tweaks reach 73% of the A100's peak", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
