/* GPTQ (ICLR 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/gptq-iclr2023.js"></script>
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
  /* ============ scene 1 — the problem: round each weight ============ */
  step("Naive quantization rounds each weight alone. RTN looks fine per weight - until billions of errors pile up.",
    "Objective (Eq. 1): find integer weights Q whose layer outputs match W's on calibration inputs X",
    function (g) {
      var i, j, W = [], R = [], Q = [];
      for (j = 0; j < 6; j++)
        W.push(S("rect", { x: 130, y: 130 + j * 36, width: 150, height: 26, rx: 4, fill: C.blue, opacity: 0 }, g));
      var t1 = TX(g, 205, 116, "FP16 weight matrix W", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }, g);
      var arw = S("path", { d: "M 310 240 L 370 240 L 370 232 L 396 244 L 370 256 L 370 248 L 310 248 Z", fill: C.dim, opacity: 0 }, g);
      var t2 = TX(g, 480, 116, "quant(w) = round to grid", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }, g);
      for (j = 0; j < 6; j++) {
        R.push(S("rect", { x: 420, y: 130 + j * 36, width: 150, height: 26, rx: 4, fill: "none", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g));
      }
      for (j = 0; j < 6; j++) for (i = 0; i < 5; i++) {
        Q.push(S("rect", { x: 424 + i * 29, y: 134 + j * 36, width: 25, height: 18, rx: 3, fill: C.teal, opacity: 0 }, g));
      }
      var t3 = TX(g, 495, 386, "small grid: 16 levels (4 bit)", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }, g);
      var err = TX(g, 700, 180, "errors e = w - quant(w)", { "font-size": 15, fill: C.red, opacity: 0 }, g);
      var e1 = S("line", { x1: 600, y1: 165, x2: 660, y2: 165, stroke: C.red, "stroke-width": 2, "marker-end": "", opacity: 0 }, g);
      var e2 = S("line", { x1: 600, y1: 205, x2: 690, y2: 205, stroke: C.red, "stroke-width": 2, opacity: 0 }, g);
      var e3 = S("line", { x1: 600, y1: 245, x2: 645, y2: 245, stroke: C.red, "stroke-width": 2, opacity: 0 }, g);
      var t4 = TX(g, 700, 290, "RTN at 3 bit on OPT-175B:", { "font-size": 15, fill: C.ink, opacity: 0 }, g);
      var t5 = TX(g, 700, 316, "perplexity 8.34 -> 7.3e3", { "font-size": 16, fill: C.red, "font-weight": 800, opacity: 0 }, g);
      var ctr = makeCounters(g, [
        { x: 170, c: C.blue, label: "original precision (bits)" },
        { x: 480, c: C.teal, label: "quantized bits" },
        { x: 790, c: C.red, label: "RTN 3-bit failure (x)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 6; i++) {
            W[i].setAttribute("opacity", clamp(e * 3 - i * 0.25, 0, 1) * 0.9);
            R[i].setAttribute("opacity", clamp(e * 3 - 1 - i * 0.2, 0, 1));
            for (var k = 0; k < 5; k++)
              Q[i * 5 + k].setAttribute("opacity", clamp(e * 3 - 1.2 - i * 0.2, 0, 1) * 0.85);
          }
          t1.setAttribute("opacity", clamp(e * 4, 0, 1));
          t2.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          arw.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1) * 0.8);
          t3.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          err.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          e1.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1) * 0.9);
          e2.setAttribute("opacity", clamp(e * 3 - 2, 0, 1) * 0.9);
          e3.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1) * 0.9);
          t4.setAttribute("opacity", clamp(e * 2.6 - 1.8, 0, 1));
          t5.setAttribute("opacity", clamp(e * 2.6 - 2.1, 0, 1));
          ctr.set([e > 0.15 ? "16" : "-", e > 0.55 ? "4" : "-", e > 0.85 ? "875x" : "-"]);
        }
      };
    });

  /* ============ scene 2 — the GPTQ sweep ============ */
  step("GPTQ quantizes in blocks of 128 columns, one shared order for all rows, correcting the rest as it goes.",
    "Figure 2: bold blocks quantized step by step using Cholesky rows; remaining weights (blue) updated at block end",
    function (g) {
      var i, j, cols = [], blk = [], NC = 16, B = 4;
      for (i = 0; i < NC; i++) cols.push(S("rect", { x: 250 + i * 28, y: 140, width: 24, height: 130, rx: 3, fill: C.blue, opacity: 0.85 }, g));
      for (j = 0; j < NC / B; j++)
        blk.push(S("rect", { x: 246 + j * B * 28, y: 136, width: B * 28 + 4, height: 138, rx: 6, fill: "none", stroke: C.ink, "stroke-width": 2, opacity: 0 }, g));
      var cur = S("rect", { x: 250, y: 136, width: 24, height: 138, rx: 3, fill: "none", stroke: C.ink, "stroke-width": 3, opacity: 0 }, g);
      var tl = TX(g, 175, 210, "weights W", { "font-size": 15, fill: C.sub, "text-anchor": "end", opacity: 0 }, g);
      /* Cholesky triangle under the matrix */
      var tri = S("path", { d: "M 250 306 L 698 306 L 698 366 Z", fill: "#1d3448", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      var trow = S("line", { x1: 250, y1: 306, x2: 250, y2: 366, stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      var tt = TX(g, 250, 386, "Cholesky factor of the inverse damped Hessian - one upfront pass supplies every row", { "font-size": 14, fill: C.sub, opacity: 0 }, g);
      var upd = S("path", { d: "M 700 205 L 745 205 M 738 198 L 745 205 L 738 212", fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var ut = TX(g, 755, 195, "unquantized columns", { "font-size": 14, fill: C.sub, opacity: 0 }, g);
      var ut2 = TX(g, 755, 215, "get compensation delta", { "font-size": 14, fill: C.teal, opacity: 0 }, g);
      var bt = TX(g, 720, 336, "blocks of", { "font-size": 14, fill: C.ink, opacity: 0 }, g);
      var bt2 = TX(g, 720, 356, "B = 128 cols", { "font-size": 14, fill: C.ink, opacity: 0 }, g);
      var ctr = makeCounters(g, [
        { x: 170, c: C.teal, label: "block size B (columns)" },
        { x: 480, c: C.orange, label: "faster than OBQ (x)" },
        { x: 790, c: C.blue, label: "Cholesky passes per layer" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i, done = Math.floor(clamp((e - 0.25) / 0.55, 0, 0.875) * NC);
          for (i = 0; i < NC; i++) {
            cols[i].setAttribute("opacity", clamp(e * 4, 0, 1) * (i < done ? 0.9 : 0.85));
            cols[i].setAttribute("fill", i < done ? C.teal : C.blue);
          }
          for (i = 0; i < blk.length; i++) blk[i].setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1) * 0.9);
          tl.setAttribute("opacity", clamp(e * 3, 0, 1));
          tri.setAttribute("opacity", clamp(e * 3 - 1, 0, 1) * 0.9);
          tt.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          cur.setAttribute("opacity", done < NC && e > 0.25 && e < 0.95 ? 1 : 0);
          cur.setAttribute("x", 250 + done * 28);
          trow.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1) * (0.4 + 0.6 * Math.abs(Math.sin(t * 6))));
          var rx = 250 + done * 28;
          var ry = 306 + (rx - 250) * 60 / 448;
          trow.setAttribute("x1", rx); trow.setAttribute("x2", rx);
          trow.setAttribute("y1", ry); trow.setAttribute("y2", 366);
          upd.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1) * 0.9);
          ut.setAttribute("opacity", clamp(e * 3 - 1.7, 0, 1));
          ut2.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          bt.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          bt2.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          ctr.set([e > 0.2 ? "128" : "-", e > 0.55 ? "1000" : "-", e > 0.85 ? "1" : "-"]);
        }
      };
    });

  /* ============ scene 3 — error compensation ============ */
  step("Every rounding error is pushed onto weights not yet quantized, along the inverse-Hessian direction.",
    "Toy example: w = (0.52, 1.48), grid step 1, inverse Hessian corner 0.5 - the error moves into w1",
    function (g) {
      var i;
      var ax = S("line", { x1: 200, y1: 380, x2: 460, y2: 380, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 140, 116, "before", { "font-size": 14, fill: C.sub, opacity: 0 }).setAttribute("class", "s3a");
      var b1 = TX(g, 140, 116, "before:  w = (0.52, 1.48)", { "font-size": 15, fill: C.sub, opacity: 0 }, g);
      var b2 = TX(g, 140, 140, "quantize w2:  1.48 -> 1     error e = +0.48", { "font-size": 15, fill: C.ink, opacity: 0 }, g);
      var b3 = TX(g, 140, 164, "compensate w1:  delta = -e * H_inv(1,2) = -0.48 * 0.5 = -0.24", { "font-size": 15, fill: C.teal, opacity: 0 }, g);
      var b4 = TX(g, 140, 188, "after:  w1 = 0.52 - 0.24 = 0.28   (rounds to 0: smaller output error)", { "font-size": 15, fill: C.ink, opacity: 0 }, g);
      /* bars, baseline y=380, scale 90px per unit */
      var bars = [];
      var bv = [0.52, 1.48];
      for (i = 0; i < 2; i++)
        bars.push(S("rect", { x: 240 + i * 90, y: 380, width: 46, height: 0, rx: 3, fill: C.blue, opacity: 0 }, g));
      var q2 = S("rect", { x: 330, y: 380, width: 46, height: 0, rx: 3, fill: C.teal, opacity: 0 }, g);
      var a1 = S("rect", { x: 246, y: 380, width: 34, height: 0, rx: 3, fill: C.teal, opacity: 0 }, g);
      var d1 = S("line", { x1: 302, y1: 333, x2: 302, y2: 352, stroke: C.red, "stroke-width": 2, opacity: 0 }, g);
      var d1t = TX(g, 302, 324, "-0.24", { "font-size": 14, fill: C.red, "text-anchor": "middle", opacity: 0 }, g);
      var e2t = TX(g, 385, 280, "+0.48", { "font-size": 14, fill: C.red, opacity: 0 }, g);
      var lab1 = TX(g, 263, 400, "w1", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }, g);
      var lab2 = TX(g, 353, 400, "w2", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }, g);
      var damp = TX(g, 520, 300, "stability:", { "font-size": 15, fill: C.sub, opacity: 0 }, g);
      var damp2 = TX(g, 520, 324, "H = 2XX^T + lambda*I,  lam = 1% of diag", { "font-size": 14, fill: C.ink, opacity: 0 }, g);
      var damp3 = TX(g, 520, 346, "Cholesky: numerically stable, no extra memory", { "font-size": 14, fill: C.ink, opacity: 0 }, g);
      var damp4 = TX(g, 520, 368, "rides an optimized kernel - extra speed", { "font-size": 14, fill: C.ink, opacity: 0 }, g);
      var ctr = makeCounters(g, [
        { x: 170, c: C.red, label: "rounding error absorbed (e)" },
        { x: 480, c: C.teal, label: "update pushed to w1" },
        { x: 790, c: C.orange, label: "dampening lambda (% of diag)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          ax.setAttribute("opacity", clamp(e * 3, 0, 1));
          b1.setAttribute("opacity", clamp(e * 3, 0, 1));
          b2.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          b3.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          b4.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1));
          for (i = 0; i < 2; i++) {
            bars[i].setAttribute("opacity", clamp(e * 3 - 0.4, 0, 1) * 0.9);
            bars[i].setAttribute("height", clamp(e * 3 - 0.4, 0, 1) * bv[i] * 90);
            bars[i].setAttribute("y", 380 - clamp(e * 3 - 0.4, 0, 1) * bv[i] * 90);
          }
          lab1.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          lab2.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          q2.setAttribute("opacity", clamp(e * 3 - 1, 0, 1) * 0.9);
          q2.setAttribute("height", clamp(e * 3 - 1, 0, 1) * 90);
          q2.setAttribute("y", 380 - clamp(e * 3 - 1, 0, 1) * 90);
          a1.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1) * 0.9);
          a1.setAttribute("height", clamp(e * 3 - 1.5, 0, 1) * 25);
          a1.setAttribute("y", 380 - clamp(e * 3 - 1.5, 0, 1) * 25);
          d1.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1));
          d1t.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          e2t.setAttribute("opacity", clamp(e * 3 - 1.1, 0, 1));
          damp.setAttribute("opacity", clamp(e * 2.6 - 1.2, 0, 1));
          damp2.setAttribute("opacity", clamp(e * 2.6 - 1.5, 0, 1));
          damp3.setAttribute("opacity", clamp(e * 2.6 - 1.8, 0, 1));
          damp4.setAttribute("opacity", clamp(e * 2.6 - 2.1, 0, 1));
          ctr.set([e > 0.45 ? "+0.48" : "-", e > 0.7 ? "-0.24" : "-", e > 0.9 ? "1" : "-"]);
        }
      };
    });

  /* ============ scene 4 — RTN vs GPTQ at 175B ============ */
  step("WikiText2 perplexity on OPT-175B: GPTQ hugs FP16 at 4 and 3 bits; RTN drifts, then collapses.",
    "Tables 3 and 5: OPT-175B, single A100 - 4 bit is nearly free with error compensation",
    function (g) {
      var Y = function (v) { return 380 - (v - 8) * 45; };
      S("line", { x1: 120, y1: 380, x2: 840, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 120, y1: 380, x2: 120, y2: 130, stroke: C.line, "stroke-width": 1.5 }, g);
      var ticks = [8, 9, 10, 11, 12], i;
      for (i = 0; i < ticks.length; i++) {
        S("line", { x1: 114, y1: Y(ticks[i]), x2: 120, y2: Y(ticks[i]), stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 106, Y(ticks[i]) + 5, String(ticks[i]), { "font-size": 13, fill: C.sub, "text-anchor": "end" });
      }
      TX(g, 120, 118, "WikiText2 perplexity", { "font-size": 14, fill: C.sub });
      var defs = [
        { x: 180, v: 8.34, c: C.sub, t: "FP16" },
        { x: 320, v: 8.37, c: C.teal, t: "GPTQ 4" },
        { x: 460, v: 10.54, c: C.orange, t: "RTN 4" },
        { x: 600, v: 8.68, c: C.blue, t: "GPTQ 3" }
      ];
      var bars = [], labs = [], vals = [];
      for (i = 0; i < defs.length; i++) {
        var D = defs[i];
        bars.push(S("rect", { x: D.x - 33, y: 380, width: 66, height: 0, rx: 4, fill: D.c, opacity: 0.9 }, g));
        labs.push(TX(g, D.x, 402, D.t, { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }, g));
        vals.push(TX(g, D.x, Y(D.v) - 10, String(D.v), { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 }, g));
      }
      var arw = S("path", { d: "M 727 372 L 727 170 M 715 186 L 727 166 L 739 186", fill: "none", stroke: C.red, "stroke-width": 3, opacity: 0 }, g);
      var rt = TX(g, 755, 210, "RTN 3", { "font-size": 14, fill: C.sub, opacity: 0 }, g);
      var rv = TX(g, 755, 234, "7.3e3", { "font-size": 17, fill: C.red, "font-weight": 800, opacity: 0 }, g);
      var ctr = makeCounters(g, [
        { x: 170, c: C.teal, label: "GPTQ-4 gap vs FP16 (ppl)" },
        { x: 480, c: C.orange, label: "RTN-4 gap vs FP16 (ppl)" },
        { x: 790, c: C.blue, label: "compression at 3 bit (x)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < defs.length; i++) {
            var gr = clamp(e * 2.4 - i * 0.35, 0, 1);
            bars[i].setAttribute("height", gr * (380 - Y(defs[i].v)));
            bars[i].setAttribute("y", 380 - gr * (380 - Y(defs[i].v)));
            labs[i].setAttribute("opacity", clamp(e * 3 - i * 0.3, 0, 1));
            vals[i].setAttribute("opacity", clamp(e * 2.4 - i * 0.35 - 0.5, 0, 1));
          }
          arw.setAttribute("opacity", clamp(e * 2.2 - 1.5, 0, 1));
          rt.setAttribute("opacity", clamp(e * 2.2 - 1.7, 0, 1));
          rv.setAttribute("opacity", clamp(e * 2.2 - 1.9, 0, 1));
          ctr.set([e > 0.4 ? "0.03" : "-", e > 0.65 ? "2.2" : "-", e > 0.9 ? "5x" : "-"]);
        }
      };
    });

  /* ============ scene 5 — headline: scaling + speed ============ */
  step("The bigger the model, the better it quantizes: GPTQ tracks FP16 from 125M to 175B, in hours.",
    "Table 3 (OPT, WikiText2) - the RTN 4-bit 66B spike (110) is off scale, arrow marks it",
    function (g) {
      var X = function (i) { return 130 + i * 82; }, Y = function (v) { return 380 - (v - 8) * 6; };
      S("line", { x1: 120, y1: 380, x2: 800, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 120, y1: 380, x2: 120, y2: 120, stroke: C.line, "stroke-width": 1.5 }, g);
      var sizes = ["125M", "350M", "1.3B", "2.7B", "6.7B", "13B", "30B", "66B", "175B"], i;
      for (i = 0; i < sizes.length; i++)
        TX(g, X(i), 400, sizes[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var yt = [10, 20, 30, 40], k;
      for (k = 0; k < yt.length; k++)
        TX(g, 108, Y(yt[k]) + 4, String(yt[k]), { "font-size": 12, fill: C.sub, "text-anchor": "end" });
      TX(g, 120, 108, "WikiText2 perplexity", { "font-size": 14, fill: C.sub });
      var fp = [27.65, 22.0, 14.63, 12.47, 10.86, 10.13, 9.56, 9.34, 8.34];
      var gq = [31.12, 24.24, 15.47, 12.87, 11.39, 10.31, 9.63, 9.55, 8.37];
      var rt = [37.28, 25.94, 48.17, 16.92, 12.1, 11.32, 10.98, 110, 10.54];
      var fpP = S("path", { d: "", fill: "none", stroke: C.sub, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, g);
      var gqP = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var rtP = S("path", { d: "", fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var spike = S("path", { d: "M " + X(7) + " 130 L " + X(7) + " 116 M " + (X(7) - 6) + " 124 L " + X(7) + " 114 L " + (X(7) + 6) + " 124", fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      var spT = TX(g, X(7) + 12, 124, "110", { "font-size": 14, fill: C.orange, "font-weight": 700, opacity: 0 }, g);
      TX(g, 560, 150, "FP16", { "font-size": 14, fill: C.sub });
      TX(g, 560, 174, "GPTQ 4-bit", { "font-size": 14, fill: C.teal });
      TX(g, 560, 198, "RTN 4-bit", { "font-size": 14, fill: C.orange });
      var glow = S("circle", { cx: X(8), cy: Y(8.37), r: 14, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var ctr = makeCounters(g, [
        { x: 170, c: C.blue, label: "quantize OPT-175B (h, 1 A100)" },
        { x: 480, c: C.teal, label: "GPTQ-4 gap at 175B (ppl)" },
        { x: 790, c: C.orange, label: "BLOOM-176B quantized (h)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(clamp((e - 0.1) / 0.55, 0, 1) * 9), d1 = "", d2 = "", d3 = "", i2;
          for (i2 = 0; i2 < n; i2++) {
            d1 += (i2 ? "L" : "M") + X(i2).toFixed(1) + " " + Y(fp[i2]).toFixed(1) + " ";
            d2 += (i2 ? "L" : "M") + X(i2).toFixed(1) + " " + Y(gq[i2]).toFixed(1) + " ";
            if (rt[i2] < 60) d3 += (i2 ? "L" : "M") + X(i2).toFixed(1) + " " + Y(rt[i2]).toFixed(1) + " ";
          }
          fpP.setAttribute("d", d1);
          gqP.setAttribute("d", d2);
          rtP.setAttribute("d", d3);
          spike.setAttribute("opacity", n > 7 ? 1 : 0);
          spT.setAttribute("opacity", n > 7 ? 1 : 0);
          glow.setAttribute("opacity", n > 8 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 5)) : 0);
          ctr.set([e > 0.5 ? "4.2" : "-", e > 0.75 ? "0.03" : "-", e > 0.92 ? "3.8" : "-"]);
        }
      };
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
    TX(svg, 40, 54, "GPTQ: round weights, compensate errors", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Elias Frantar et al., ICLR 2023 · one-shot 3/4-bit quantization of billion-parameter LLMs in hours on one GPU",
      { "font-size": 16, fill: C.sub });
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