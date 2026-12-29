/* Engram: Conditional Memory via Scalable Lookup (ACL 2026)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/engram-acl2026.js"></script>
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
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* rounded chip with centered label */
  function chip(g, cx, cy, w, h, label, col, fs) {
    var grp = S("g", null, g);
    S("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2,
      fill: "none", stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, cx, cy + (fs || 14) * 0.36, label, { "font-size": fs || 14, fill: col,
      "text-anchor": "middle", "font-weight": "600" });
    return grp;
  }

  /* panel with title inside a rounded rect */
  function panel(g, x, y, w, h, title, col) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22",
      stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": "700",
      fill: col, "text-anchor": "middle" });
    return grp;
  }

  /* arrow with marker */
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim,
      "stroke-width": 2.2, "marker-end": "url(#pwaArr)" }, g);
    if (dash) a.setAttribute("stroke-dasharray", dash);
    return a;
  }

  /* horizontal bar; width animates via update(f) */
  function hbar(g, x, y, wFull, h, col) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
    return { el: r, set: function (frac) { r.setAttribute("width", Math.max(0, wFull * clamp(frac, 0, 1))); } };
  }
  /* ============ scene 1 — suffix N-gram hashed lookup ============ */
  step("Every token contributes its trailing N-grams (order 1-3). Each N-gram is hashed by K heads into prime-sized embedding tables - an O(1) indexed read, not an attention pass. The retrieved vectors are concatenated into one memory vector e_t of dimension d_mem = 1280.",
    "Hashing makes every possible N-gram addressable in constant time - collisions dilute across heads.",
    function (g) {
      heading(g, "Retrieval: suffix N-grams hashed into a giant table");
      var toks = ["Alexander", "the", "Great", "conquered", "Persia"];
      var tw = [96, 48, 64, 104, 66], tx = [100, 178, 250, 356, 452];
      var tokEls = [];
      for (var i = 0; i < toks.length; i++) {
        var hot = toks[i] === "Great";
        tokEls.push(chip(g, tx[i], 152, tw[i], 32, toks[i], hot ? C.teal : C.sub, 13));
        tokEls[tokEls.length - 1].setAttribute("opacity", 0);
      }
      arrow(g, 250, 170, 180, 198, C.dim, "4 4");
      var panN = panel(g, 40, 200, 270, 150, "suffix N-grams (≤ order 3)", C.blue);
      panN.setAttribute("opacity", 0);
      var ng = [["n=1", "Great"], ["n=2", "the Great"], ["n=3", "Alexander the Great"]];
      var ngEls = [];
      for (i = 0; i < ng.length; i++) {
        var grp = S("g", null, g);
        TX(grp, 66, 244 + i * 38, ng[i][0], { "font-size": 12, fill: C.dim });
        chip(grp, 195, 239 + i * 38, 190, 28, ng[i][1], C.blue, 12);
        grp.setAttribute("opacity", 0);
        ngEls.push(grp);
      }
      arrow(g, 312, 262, 348, 262, C.dim);
      var hsh = chip(g, 440, 262, 180, 40, "hash × K heads", C.orange, 13);
      hsh.setAttribute("opacity", 0);
      var hsub = TX(g, 440, 300, "multiplicative-XOR → row id", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      hsub.setAttribute("opacity", 0);
      var panT = panel(g, 560, 160, 360, 140, "prime-sized embedding tables", C.teal);
      panT.setAttribute("opacity", 0);
      var rows = [["table n=2 · rows ≈ 300", 196, 12], ["table n=3 · rows ≈ 8800", 244, 7]];
      var cells = [], hotCells = [];
      for (i = 0; i < rows.length; i++) {
        TX(g, 580, rows[i][1], rows[i][0], { "font-size": 11, fill: C.dim });
        var nCell = 15, hi = rows[i][2];
        for (var j = 0; j < nCell; j++) {
          var cell = S("rect", { x: 580 + j * 21, y: rows[i][1] + 6, width: 17, height: 18, rx: 3,
            fill: "none", stroke: C.line, "stroke-width": 1 }, g);
          cells.push(cell);
          if (j === hi) {
            var hl = S("rect", { x: 580 + j * 21, y: rows[i][1] + 6, width: 17, height: 18, rx: 3,
              fill: C.teal }, g);
            hl.setAttribute("opacity", 0);
            hotCells.push(hl);
          }
        }
      }
      TX(g, 908, 202, "row 307", { "font-size": 11, fill: C.teal, "text-anchor": "end" });
      TX(g, 908, 250, "row 8812", { "font-size": 11, fill: C.teal, "text-anchor": "end" });
      arrow(g, 532, 262, 558, 230, C.dim);
      arrow(g, 740, 302, 740, 336, C.dim);
      var eT = chip(g, 740, 362, 320, 44, "e_t = concat  →  ℝ^1280 (d_mem)", C.teal, 14);
      eT.setAttribute("opacity", 0);
      var eSub = TX(g, 740, 400, "one memory vector per token", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      eSub.setAttribute("opacity", 0);
      var take = TX(g, 300, 430, "identical surface forms share rows — case & formatting collapse first",
        { "font-size": 14, fill: C.sub });
      take.setAttribute("opacity", 0);
      return {
        update: function (t) {
          for (var k = 0; k < tokEls.length; k++) tokEls[k].setAttribute("opacity", seg(t, 0.02 + 0.03 * k, 0.10 + 0.03 * k));
          panN.setAttribute("opacity", seg(t, 0.14, 0.24));
          for (k = 0; k < ngEls.length; k++) ngEls[k].setAttribute("opacity", seg(t, 0.18 + 0.05 * k, 0.26 + 0.05 * k));
          hsh.setAttribute("opacity", seg(t, 0.34, 0.44));
          hsub.setAttribute("opacity", seg(t, 0.38, 0.48));
          panT.setAttribute("opacity", seg(t, 0.44, 0.54));
          for (k = 0; k < cells.length; k++) cells[k].setAttribute("opacity", seg(t, 0.48 + 0.01 * k, 0.54 + 0.01 * k));
          for (k = 0; k < hotCells.length; k++) hotCells[k].setAttribute("opacity", seg(t, 0.58 + 0.08 * k, 0.66 + 0.08 * k));
          eT.setAttribute("opacity", seg(t, 0.70, 0.80));
          eSub.setAttribute("opacity", seg(t, 0.74, 0.84));
          take.setAttribute("opacity", seg(t, 0.84, 0.94));
        }
      };
    });

  /* ============ scene 2 — context-aware gate ============ */
  step("A static lookup cannot know context: the same N-gram row serves many senses. So Engram gates memory against the hidden state - a scalar α_t from RMSNorm-normalized hidden state and key - then convolves the gated values and adds them to the residual stream. In the toy: an entity phrase keeps α = 0.85; a contradicted sense collapses to α = 0.05.",
    "Memory that contradicts context is switched off before it ever reaches the residual stream.",
    function (g) {
      heading(g, "The gate: memory must earn its place in context");
      var hT = chip(g, 110, 200, 160, 40, "hidden state h_t", C.blue, 13);
      var eM = chip(g, 110, 300, 160, 40, "memory e_t", C.teal, 13);
      arrow(g, 192, 210, 268, 244, C.dim);
      arrow(g, 192, 290, 268, 258, C.dim);
      var proj = chip(g, 340, 251, 140, 40, "W_K · W_V", C.orange, 13);
      arrow(g, 412, 244, 462, 216, C.dim);
      var gate = chip(g, 580, 200, 220, 42, "gate  α_t = σ(cos)", C.teal, 13);
      var gEq = TX(g, 580, 236, "α_t = σ( RMSNorm(h_t)ᵀ·RMSNorm(k_t) / √d )",
        { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var meterBg = S("rect", { x: 470, y: 296, width: 220, height: 16, rx: 8, fill: "#131a22", stroke: C.line }, g);
      var meterFill = S("rect", { x: 470, y: 296, width: 0, height: 16, rx: 8, fill: C.teal }, g);
      var meterTx = TX(g, 580, 336, "", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 470, 286, "gate value α_t", { "font-size": 11, fill: C.dim });
      arrow(g, 580, 352, 580, 380, C.dim);
      var conv = chip(g, 580, 406, 300, 40, "depthwise causal Conv1D (k=4) + SiLU", C.orange, 12);
      var stream = S("rect", { x: 820, y: 150, width: 26, height: 300, rx: 8, fill: "#131a22", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 833, 470, "residual stream · 30 blocks", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var inject1 = S("circle", { cx: 833, cy: 400, r: 6, fill: C.teal }, g);
      var inject2 = S("circle", { cx: 833, cy: 260, r: 6, fill: C.teal }, g);
      TX(g, 806, 428, "layer 2", { "font-size": 11, fill: C.teal, "text-anchor": "end" });
      TX(g, 806, 264, "layer 15", { "font-size": 11, fill: C.teal, "text-anchor": "end" });
      arrow(g, 732, 406, 818, 402, C.teal);
      var plus = TX(g, 786, 388, "+", { "font-size": 20, "font-weight": "700", fill: C.ink, "text-anchor": "middle" });
      var flow = [hT, eM, proj, gate, gEq, meterBg, meterFill, conv, stream, inject1, inject2, plus];
      for (var i = 0; i < flow.length; i++) flow[i].setAttribute("opacity", 0);
      return {
        update: function (t) {
          var ap = [0.04, 0.08, 0.16, 0.26, 0.30, 0.34, 0.34, 0.52, 0.12, 0.58, 0.62, 0.56];
          for (var k = 0; k < flow.length; k++) flow[k].setAttribute("opacity", seg(t, ap[k], ap[k] + 0.08));
          var a;
          if (t < 0.55) a = 0.85;
          else a = lerp(0.85, 0.05, seg(t, 0.55, 0.75));
          meterFill.setAttribute("width", 220 * a);
          meterFill.setAttribute("fill", a > 0.5 ? C.teal : C.red);
          meterTx.textContent = t < 0.55 ? "α = 0.85 — entity phrase, memory kept"
            : "α = " + a.toFixed(2) + " — contradicted by context, suppressed";
          meterTx.setAttribute("opacity", seg(t, 0.36, 0.46));
        }
      };
    });  /* ============ scene 3 — U-shaped allocation law ============ */
  step("Where should the sparse budget go? ρ is the share spent on MoE experts; 1 − ρ buys Engram memory. Sweeping ρ at equal FLOPs traces a U: pure MoE (ρ=1) loses 1.7248, pure memory ties it at ρ≈0.4, and the optimum sits at ρ≈75–80% with loss 1.7109 — memory is a complement to experts, not a substitute.",
    "Optimum: ~80% MoE compute, ~20% memory - a U-curve, not a straight trade.",
    function (g) {
      heading(g, "The U-shaped law: how much sparse budget for memory?");
      var ax = arrow(g, 140, 420, 890, 420, C.sub);
      var ay = arrow(g, 140, 420, 140, 148, C.sub);
      var pts = [[0.0, 1.7295], [0.2, 1.7270], [0.4, 1.7248], [0.6, 1.7160], [0.8, 1.7109], [1.0, 1.7248]];
      function px(r) { return 140 + r * 720; }
      function py(l) { return 420 - (l - 1.706) / 0.024 * 250; }
      var band = S("rect", { x: px(0.75), y: 150, width: px(0.85) - px(0.75), height: 270, fill: C.teal, opacity: 0 }, g);
      var bandTx = TX(g, px(0.80), 168, "optimum 75–80%", { "font-size": 12, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var d = "M " + pts.map(function (p) { return px(p[0]) + " " + py(p[1]); }).join(" L ");
      var curve = S("path", { d: d, fill: "none", stroke: C.orange, "stroke-width": 3, "stroke-linecap": "round" }, g);
      var len = curve.getTotalLength();
      curve.setAttribute("stroke-dasharray", len);
      curve.setAttribute("stroke-dashoffset", len);
      var ticks = [[1.710, "1.710"], [1.720, "1.720"], [1.730, "1.730"]];
      var tickEls = [];
      for (var i = 0; i < ticks.length; i++) {
        var ty = py(ticks[i][0]);
        tickEls.push(S("line", { x1: 134, y1: ty, x2: 140, y2: ty, stroke: C.dim }, g));
        tickEls.push(TX(g, 128, ty + 4, ticks[i][1], { "font-size": 11, fill: C.dim, "text-anchor": "end" }));
      }
      var xt = TX(g, 510, 448, "ρ = share of sparse budget spent on MoE compute →", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var ylab = TX(g, 60, 280, "val loss", { "font-size": 12, fill: C.dim, transform: "rotate(-90 60 280)", "text-anchor": "middle" });
      function dot(r, l, col, label, lx, ly, anchor) {
        var c = S("circle", { cx: px(r), cy: py(l), r: 6, fill: col, opacity: 0 }, g);
        var tx = TX(g, lx, ly, label, { "font-size": 12, fill: col, "text-anchor": anchor, opacity: 0 });
        return [c, tx];
      }
      var mPure = dot(1.0, 1.7248, C.red, "pure MoE ρ=1 · 1.7248", 856, 208, "end");
      var mEng = dot(0.8, 1.7109, C.teal, "Engram ρ≈0.8 · 1.7109", 700, 396, "end");
      var mTie = dot(0.4, 1.7248, C.orange, "ties pure MoE at ρ≈0.4", 430, 258, "middle");
      var note = TX(g, 300, 470, "−0.0139 loss vs pure MoE at equal FLOPs (3.8B active)", { "font-size": 13, fill: C.sub });
      note.setAttribute("opacity", 0);
      ax.setAttribute("opacity", 0); ay.setAttribute("opacity", 0); xt.setAttribute("opacity", 0); ylab.setAttribute("opacity", 0);
      for (i = 0; i < tickEls.length; i++) tickEls[i].setAttribute("opacity", 0);
      return {
        update: function (t) {
          var ap = seg(t, 0.02, 0.10);
          ax.setAttribute("opacity", ap); ay.setAttribute("opacity", ap);
          xt.setAttribute("opacity", ap); ylab.setAttribute("opacity", ap);
          for (var k = 0; k < tickEls.length; k++) tickEls[k].setAttribute("opacity", seg(t, 0.06, 0.14));
          curve.setAttribute("stroke-dashoffset", len * (1 - seg(t, 0.12, 0.62)));
          band.setAttribute("opacity", 0.12 * seg(t, 0.62, 0.72));
          bandTx.setAttribute("opacity", seg(t, 0.62, 0.72));
          mTie[0].setAttribute("opacity", seg(t, 0.30, 0.38));
          mTie[1].setAttribute("opacity", seg(t, 0.32, 0.40));
          mEng[0].setAttribute("opacity", seg(t, 0.52, 0.60));
          mEng[1].setAttribute("opacity", seg(t, 0.54, 0.62));
          mPure[0].setAttribute("opacity", seg(t, 0.60, 0.68));
          mPure[1].setAttribute("opacity", seg(t, 0.62, 0.70));
          note.setAttribute("opacity", seg(t, 0.78, 0.88));
        }
      };
    });

  /* ============ scene 4 — serving: prefetch from host DRAM ============ */
  step("The table is too big for GPU memory, so it lives in host DRAM — up to 100B parameters. Row IDs are deterministic, so the next layer's rows are known before they are needed: prefetch streams them over PCIe while block i computes. On H800 the throughput tax is only −1.9% (Dense-4B) to −2.8% (Dense-8B) despite adding 100B parameters.",
    "Traffic scales with activated slots, not table size - prefetch hides it all.",
    function (g) {
      heading(g, "Serving: the table lives in host memory, prefetched ahead");
      var blocks = [];
      for (var i = 0; i < 3; i++) {
        blocks.push(chip(g, 175 + i * 170, 165, 130, 40, "block " + ["i", "i+1", "i+2"][i], C.blue, 13));
        if (i < 2) arrow(g, 240 + i * 170, 165, 300 + i * 170, 165, C.dim);
      }
      TX(g, 92, 165, "GPU", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      var panH = panel(g, 60, 260, 440, 110, "Engram table — 100B params, host DRAM", C.teal);
      var cells = [];
      for (var j = 0; j < 18; j++) {
        var cx = 84 + j * 22;
        cells.push(S("rect", { x: cx, y: 316, width: 18, height: 34, rx: 3,
          fill: j > 3 && j < 9 ? C.teal : "#131a22", stroke: j > 3 && j < 9 ? C.teal : C.line,
          "stroke-width": 1, opacity: j > 3 && j < 9 ? 0.35 : 1 }, g));
      }
      var pf1 = arrow(g, 190, 300, 258, 196, C.orange, "5 4");
      var pf2 = arrow(g, 360, 300, 428, 196, C.orange, "5 4");
      var pfTx = TX(g, 300, 396, "prefetch rows for i+1, i+2 while block i computes",
        { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      var pfTx2 = TX(g, 300, 414, "row IDs are deterministic — no round trip needed",
        { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var panB = panel(g, 620, 140, 300, 300, "throughput, H800 (Table 4)", C.blue);
      var rowsB = [["Dense-4B", 9032, 8858, "−1.9%"], ["Dense-8B", 6316, 6140, "−2.8%"]];
      var barEls = [], valTx = [];
      for (i = 0; i < 2; i++) {
        var by = 210 + i * 110;
        TX(g, 640, by, rowsB[i][0] + " tokens/s", { "font-size": 12, fill: C.sub });
        var b1 = hbar(g, 640, by + 8, 260, 16, C.dim);
        var b2 = hbar(g, 640, by + 34, 260, 16, C.teal);
        barEls.push([b1, b2]);
        valTx.push(TX(g, 640, by + 68, "with Engram: " + rowsB[i][3] + " overhead", { "font-size": 11, fill: C.teal }));
      }
      var note2 = TX(g, 640, 424, "512 seqs · lengths (100, 1024)", { "font-size": 11, fill: C.dim });
      var flow = [panH, pfTx, pfTx2, panB, note2, pf1, pf2].concat(blocks, cells, barEls[0].concat(barEls[1]), valTx);
      for (var k = 0; k < flow.length; k++) flow[k].setAttribute ? flow[k].setAttribute("opacity", 0) : 0;
      return {
        update: function (t) {
          blocks[0].setAttribute("opacity", seg(t, 0.04, 0.10));
          blocks[1].setAttribute("opacity", seg(t, 0.07, 0.13));
          blocks[2].setAttribute("opacity", seg(t, 0.10, 0.16));
          for (var k = 0; k < cells.length; k++) cells[k].setAttribute("opacity", seg(t, 0.06 + 0.005 * k, 0.12 + 0.005 * k));
          panH.setAttribute("opacity", seg(t, 0.04, 0.10));
          pf1.setAttribute("opacity", seg(t, 0.30, 0.38));
          pf2.setAttribute("opacity", seg(t, 0.36, 0.44));
          pfTx.setAttribute("opacity", seg(t, 0.40, 0.48));
          pfTx2.setAttribute("opacity", seg(t, 0.44, 0.52));
          panB.setAttribute("opacity", seg(t, 0.55, 0.63));
          note2.setAttribute("opacity", seg(t, 0.60, 0.68));
          barEls[0][0].set(0.95 * seg(t, 0.62, 0.72));
          barEls[0][1].set(0.93 * seg(t, 0.66, 0.76));
          barEls[1][0].set(0.665 * seg(t, 0.70, 0.80));
          barEls[1][1].set(0.646 * seg(t, 0.74, 0.84));
          valTx[0].setAttribute("opacity", seg(t, 0.78, 0.86));
          valTx[1].setAttribute("opacity", seg(t, 0.82, 0.90));
        }
      };
    });

  /* ============ scene 5 — results at equal activation ============ */
  step("At equal activated parameters (3.8B) and equal 262B training tokens, Engram-27B beats the compute-matched MoE-27B on nearly all 29 benchmarks: MMLU 57.4→60.4, Chinese MCQ 79.6→87.1, BBH 50.9→55.9, GSM8K 58.4→60.6, and needle-in-a-haystack 84.2→97.0 — memory recovers exactly what sparse compute cannot store.",
    "Same active parameters, same 262B tokens - Engram-27B wins nearly all 29 benchmarks.",
    function (g) {
      heading(g, "Equal activation (3.8B active): memory pays for itself");
      chip(g, 700, 148, 130, 24, "MoE-27B", C.dim, 12);
      chip(g, 850, 148, 150, 24, "Engram-27B", C.teal, 12);
      var rows = [["MMLU", 57.4, 60.4], ["CCPM (Chinese MCQ)", 79.6, 87.1], ["BBH", 50.9, 55.9],
        ["GSM8K (math)", 58.4, 60.6], ["NIAH multi-query", 84.2, 97.0]];
      var pairs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 170 + i * 62;
        TX(g, 60, y + 12, rows[i][0], { "font-size": 14, fill: C.ink });
        var b1 = hbar(g, 280, y, 560, 14, C.dim);
        var b2 = hbar(g, 280, y + 18, 560, 14, C.teal);
        var v1 = TX(g, 0, y + 11, "", { "font-size": 12, fill: C.sub });
        var v2 = TX(g, 0, y + 29, "", { "font-size": 12, fill: C.teal });
        pairs.push([b1, b2, v1, v2]);
      }
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var a = seg(t, 0.05 + 0.12 * i, 0.15 + 0.12 * i);
            var p = pairs[i];
            p[0].set(rows[i][1] / 100 * a);
            p[1].set(rows[i][2] / 100 * a);
            p[2].textContent = rows[i][1].toFixed(1);
            p[3].textContent = rows[i][2].toFixed(1);
            p[2].setAttribute("x", 280 + rows[i][1] / 100 * 560 * a + 8);
            p[3].setAttribute("x", 280 + rows[i][2] / 100 * 560 * a + 8);
            p[2].setAttribute("opacity", a);
            p[3].setAttribute("opacity", a);
          }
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
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "Engram", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cheng et al., ACL 2026 - conditional memory via O(1) hashed N-gram lookup at scale.",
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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
