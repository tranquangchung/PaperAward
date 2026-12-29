/* Mamba-3 (ICLR 2026, arXiv 2603.15569)
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/mamba-3-iclr2026.js"></script>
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
    blue: "#5aa7f0"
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

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 });
    return [r, t];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - y2 + (y2 - y1));
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* small n x n state-matrix grid; returns cell rects row-major */
  function grid(g, x, y, n, cell, gap, strokeCol) {
    var cells = [], r, c;
    for (r = 0; r < n; r++) {
      for (c = 0; c < n; c++) {
        cells.push(S("rect", {
          x: x + c * (cell + gap), y: y + r * (cell + gap), width: cell, height: cell,
          rx: 3, fill: "#131a22", stroke: strokeCol || C.line, "stroke-width": 1
        }, g));
      }
    }
    return cells;
  }

  /* ============ scene 1 — decode is memory-bound ============ */
  step("Scene 1: at decode every token streams the whole state from memory - the GPU sits mostly idle.",
    "Table 2: SISO decode moves ~2.5 ops/byte; an H100 wants ~295 - idle FLOPs are the opportunity.",
    function (g) {
      TX(g, 480, 126, "One decode step: read h, update, write h", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var mem = box(g, 90, 170, 240, 110, "HBM: state h (N numbers)", C.blue, 14.5);
      var mems = TX(g, 210, 246, "constant size, full read every token", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var comp = box(g, 630, 170, 240, 110, "SM compute units", C.orange, 14.5);
      var comps = TX(g, 750, 246, "a few FLOPs per number read", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var stream = [];
      for (var i = 0; i < 5; i++) {
        stream.push(S("rect", { x: 336, y: 196 + i * 14, width: 12, height: 10, rx: 2, fill: C.blue, opacity: 0 }, g));
      }
      var a1 = arrow(g, 334, 225, 626, 225, C.sub);
      var alab = TX(g, 480, 214, "stream h", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var a2 = arrow(g, 626, 268, 334, 268, C.dim);
      var alab2 = TX(g, 480, 290, "write back", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var upd = box(g, 360, 320, 240, 56, "h_t = alpha h + B x ...", C.teal, 15);
      var note = TX(g, 480, 400, "Unlike attention's growing KV cache, SSM decode cost is fixed - but it is bandwidth, not compute.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctrs = makeCounters(g, [
        { x: 280, c: C.orange, label: "SISO decode, ops per byte moved" },
        { x: 680, c: C.dim, label: "H100 bf16 matmul, ops per byte" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          show(g.children[0], ease(clamp(t / 0.08, 0, 1)));
          show([mem, mems], ease(clamp(t / 0.1, 0, 1)));
          show([comp, comps], ease(clamp((t - 0.08) / 0.1, 0, 1)));
          for (var i = 0; i < stream.length; i++) {
            var e = ease(clamp((t - 0.16 - i * 0.05) / 0.14, 0, 1));
            stream[i].setAttribute("x", 336 + 270 * e);
            stream[i].setAttribute("opacity", e > 0 ? 0.85 : 0);
          }
          show([a1, alab], ease(clamp((t - 0.44) / 0.08, 0, 1)));
          show([a2, alab2], ease(clamp((t - 0.52) / 0.08, 0, 1)));
          show(upd, ease(clamp((t - 0.6) / 0.1, 0, 1)));
          show(note, ease(clamp((t - 0.7) / 0.1, 0, 1)));
          var ce = ease(clamp((t - 0.76) / 0.2, 0, 1));
          ctrs.hide(ce > 0 ? 1 : 0);
          ctrs.set([(2.5 * ce).toFixed(1), String(Math.round(295 * ce))]);
        }
      };
    });

  /* ============ scene 2 — exponential-trapezoidal + implicit conv ============ */
  step("Scene 2: the trapezoidal rule blends both interval endpoints - the extra term is a width-2 conv, for free.",
    "Eq. 5: decay, then blend (1-lambda) B_(t-1) x_(t-1) with lambda B_t x_t; lambda = 1 recovers Mamba-2.",
    function (g) {
      var eq = TX(g, 480, 128, "h_t = alpha_t h_(t-1) + beta_t B_(t-1) x_(t-1) + gamma_t B_t x_t", { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var track = S("line", { x1: 220, y1: 186, x2: 740, y2: 186, stroke: C.line, "stroke-width": 3 }, g);
      var dot = S("circle", { cx: 740, cy: 186, r: 9, fill: C.teal, opacity: 0 }, g);
      var lEnd = TX(g, 740, 168, "lambda = 1 : Euler (Mamba-2)", { "font-size": 13.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var rEnd = TX(g, 220, 168, "lambda = 1/2 : trapezoid", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var lamLab = TX(g, 480, 216, "lambda_t is data-dependent - the model picks the blend per token", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      /* mask factorization: decay x 2-band = Mamba-3 mask */
      TX(g, 210, 262, "decay mask", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      TX(g, 322, 306, "x", { "font-size": 16, "font-weight": 700, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      TX(g, 435, 262, "2-band mask", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      TX(g, 548, 306, "=", { "font-size": 16, "font-weight": 700, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      TX(g, 700, 262, "Mamba-3 mask (Eq. 7)", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var mT = ["decay mask (lower triangle)", "2-band mask (diag + sub-diag)", "product: the trapezoidal SSD mask"];
      var titles = [];
      var gA = grid(g, 174, 274, 4, 16, 3), gB = grid(g, 396, 274, 4, 16, 3), gC = grid(g, 618, 274, 4, 16, 3);
      var heads = [TX(g, 206, 262, "", {}), TX(g, 428, 262, "", {}), TX(g, 660, 262, "", {})];
      heads[0].textContent = ""; heads[1].textContent = ""; heads[2].textContent = "";
      var i, j;
      for (j = 0; j < 16; j++) {
        var r = Math.floor(j / 4), c = j % 4;
        if (r >= c) { gA[j].setAttribute("fill", C.orange); gA[j].setAttribute("opacity", 0.35); }
        if (r === c) { gB[j].setAttribute("fill", C.blue); gB[j].setAttribute("opacity", 0.55); }
        if (r === c + 1) { gB[j].setAttribute("fill", C.teal); gB[j].setAttribute("opacity", 0.55); }
        if (r >= c) { gC[j].setAttribute("fill", r === c ? C.blue : r === c + 1 ? C.teal : C.orange); gC[j].setAttribute("opacity", 0.75); }
      }
      show([gA, gB, gC], 0);
      var conv = TX(g, 480, 388, "beta-term = width-2 convolution on B_t x_t - implicit in the recurrence", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 416, "Second-order accuracy makes Mamba-1/2's short causal convolution optional (Table 5a).", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show([eq], ease(clamp(t / 0.1, 0, 1)));
          show([track], ease(clamp((t - 0.08) / 0.08, 0, 1)));
          show([lEnd, rEnd], ease(clamp((t - 0.12) / 0.1, 0, 1)));
          var e = ease(clamp((t - 0.2) / 0.3, 0, 1));
          dot.setAttribute("cx", 740 - 500 * ease(clamp((t - 0.2) / 0.25, 0, 1)));
          dot.setAttribute("opacity", ease(clamp((t - 0.16) / 0.08, 0, 1)));
          show(lamLab, ease(clamp((t - 0.46) / 0.1, 0, 1)));
          show([g.children[6], g.children[7], g.children[8], g.children[9], g.children[10]], ease(clamp((t - 0.5) / 0.08, 0, 1)));
          show(gA, ease(clamp((t - 0.54) / 0.08, 0, 1)));
          show(gB, ease(clamp((t - 0.62) / 0.08, 0, 1)));
          show(gC, ease(clamp((t - 0.7) / 0.08, 0, 1)));
          show(conv, ease(clamp((t - 0.78) / 0.1, 0, 1)));
          show(note, ease(clamp((t - 0.88) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — complex states = data-dependent RoPE ============ */
  step("Scene 3: complex states rotate instead of scaling - parity of 1,0,1 becomes the final vector sign.",
    "Table 5(b): data-dependent RoPE lifts Parity from 0.90 (Mamba-2) to 100.00 - without it, 2.27.",
    function (g) {
      TX(g, 480, 126, "Each bit turns the state by its angle: theta_t = Delta_t * Theta", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var cx = 190, cy = 280, R = 74;
      S("circle", { cx: cx, cy: cy, r: R, fill: "none", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g).setAttribute("class", "ring");
      S("line", { x1: cx - R - 10, y1: cy, x2: cx + R + 10, y2: cy, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var v0 = arrow(g, cx, cy, cx + R, cy, C.teal);
      var blabs = [], stepsV = [];
      stepsV.push(S("path", { d: "M" + (cx + R) + " " + cy + " A" + R + " " + R + " 0 0 1 " + (cx - R) + " " + cy, stroke: C.red, "stroke-width": 2.5, fill: "none", opacity: 0 }, g));
      stepsV.push(S("path", { d: "M" + (cx - R - 6) + " " + (cy - 12) + " L" + (cx - R) + " " + cy + " L" + (cx - R + 6) + " " + (cy - 12), stroke: C.red, "stroke-width": 2.5, fill: "none", opacity: 0 }, g));
      stepsV.push(S("path", { d: "M" + (cx - R) + " " + cy + " A" + R + " " + R + " 0 0 1 " + (cx + R) + " " + cy, stroke: C.teal, "stroke-width": 2.5, fill: "none", opacity: 0 }, g));
      stepsV.push(S("path", { d: "M" + (cx + R - 6) + " " + (cy + 12) + " L" + (cx + R) + " " + cy + " L" + (cx + R + 6) + " " + (cy + 12), stroke: C.teal, "stroke-width": 2.5, fill: "none", opacity: 0 }, g));
      blabs.push(TX(g, cx, 396, "1 -> flip", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      blabs.push(TX(g, cx + 86, 396, "0 -> hold", { "font-size": 13, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      blabs.push(TX(g, cx + 172, 396, "1 -> flip back", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      var par = TX(g, 190, 424, "sign = +  ->  parity is EVEN", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var p2 = box(g, 470, 160, 420, 108, "", C.orange);
      var p2t = TX(g, 680, 192, "Mamba-2: real decay only", { "font-size": 15, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var p2d = TX(g, 680, 218, "state is a magnitude that shrinks -", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var p2e = TX(g, 680, 238, "it cannot remember a count mod 2", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var p2v = TX(g, 680, 260, "Parity accuracy: 0.90%", { "font-size": 14, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var p3 = box(g, 470, 286, 420, 88, "", C.teal);
      var p3t = TX(g, 680, 318, "Mamba-3: data-dependent RoPE", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var p3d = TX(g, 680, 344, "rotations on B and C (Eq. 11), same real kernels", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var p3v = TX(g, 680, 366, "Parity: 100.00%   |   arith: 98.51 / 87.75", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var ring = g.children[1], axis = g.children[2];
      return {
        update: function (t) {
          show([g.children[0]], ease(clamp(t / 0.08, 0, 1)));
          show([ring, axis, v0], ease(clamp((t - 0.06) / 0.08, 0, 1)));
          show([stepsV[0], stepsV[1], blabs[0]], ease(clamp((t - 0.18) / 0.1, 0, 1)));
          show(blabs[1], ease(clamp((t - 0.32) / 0.08, 0, 1)));
          show([stepsV[2], stepsV[3], blabs[2]], ease(clamp((t - 0.42) / 0.1, 0, 1)));
          show(par, ease(clamp((t - 0.56) / 0.1, 0, 1)));
          show([p2, p2t, p2d, p2e, p2v], ease(clamp((t - 0.6) / 0.12, 0, 1)));
          show([p3, p3t, p3d, p3v], ease(clamp((t - 0.76) / 0.12, 0, 1)));
        }
      };
    });
  /* ============ scene 4 — MIMO widening ============ */
  step("Scene 4: MIMO widens B, C and the input to rank R - outer products become one matmul.",
    "Eqs. 12-14: R sub-states sum; decode arithmetic intensity grows from ~2.5 to Theta(R) ops/byte.",
    function (g) {
      var ltl = TX(g, 240, 126, "SISO (R=1): one outer product per head", { "font-size": 14.5, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var lB = box(g, 150, 170, 26, 130, "", C.teal);
      var lBl = TX(g, 163, 322, "B_t", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var lXs = TX(g, 226, 240, "x", { "font-size": 16, "font-weight": 700, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var lX = box(g, 258, 218, 130, 26, "", C.blue);
      var lXt = TX(g, 323, 264, "x_t", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var lEq1 = TX(g, 430, 240, "=", { "font-size": 16, "font-weight": 700, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var outer = grid(g, 470, 180, 5, 16, 3);
      var lSum = TX(g, 510, 322, "h_t = h + B x^T", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var lnote = TX(g, 280, 356, "~2.5 ops/byte", { "font-size": 14, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var rtl = TX(g, 760, 126, "MIMO (R=4): stacked, one matmul", { "font-size": 14.5, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var mB = box(g, 610, 170, 26, 130, "", C.teal);
      var mBl = TX(g, 623, 322, "B_t^(j)", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var mXs = TX(g, 672, 240, "x", { "font-size": 16, "font-weight": 700, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var mX = box(g, 702, 182, 110, 106, "", C.blue);
      var rowsL = [];
      for (var i = 0; i < 4; i++) rowsL.push(S("line", { x1: 702, y1: 208 + i * 26, x2: 812, y2: 208 + i * 26, stroke: C.bg, "stroke-width": 2, opacity: 0 }, g));
      var mXt = TX(g, 757, 308, "x_t^(j), j = 0..3", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var mEq = TX(g, 850, 240, "=", { "font-size": 16, "font-weight": 700, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var prod = grid(g, 876, 190, 4, 14, 3);
      var prod2 = grid(g, 930, 190, 4, 14, 3);
      var mnote = TX(g, 830, 356, "Theta(R) ops/byte", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var eqs = TX(g, 480, 388, "h_t^(j) <- alpha_t h_(t-1)^(j) + Delta_t B_t^(j) x_t^(j) ;  h_t = sum_j h_t^(j) ;  y_t^(i) = C_t^(i)^T h_t", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 416, "Same state bytes moved - R-times the FLOPs ride along. MIMO kernels stay near SISO speed (Table 6).", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show([ltl, lB, lBl, lXs, lX, lXt, lEq1, outer, lSum], ease(clamp(t / 0.12, 0, 1)));
          var oe = ease(clamp((t - 0.14) / 0.12, 0, 1));
          for (var j = 0; j < outer.length; j++) {
            var r = Math.floor(j / 5), c = j % 5;
            if (r === 2 || c === 2) { outer[j].setAttribute("fill", C.teal); outer[j].setAttribute("opacity", 0.5 * oe); }
          }
          show(lnote, ease(clamp((t - 0.3) / 0.08, 0, 1)));
          show([rtl, mB, mBl, mXs, mX, mXt, mEq, rowsL, prod, prod2], ease(clamp((t - 0.4) / 0.12, 0, 1)));
          var me = ease(clamp((t - 0.46) / 0.12, 0, 1));
          for (var k = 0; k < prod.length; k++) { prod[k].setAttribute("fill", C.teal); prod[k].setAttribute("opacity", 0.5 * me); }
          for (var k2 = 0; k2 < prod2.length; k2++) { prod2[k2].setAttribute("fill", C.blue); prod2[k2].setAttribute("opacity", 0.45 * me); }
          show(mnote, ease(clamp((t - 0.62) / 0.08, 0, 1)));
          show(eqs, ease(clamp((t - 0.72) / 0.1, 0, 1)));
          show(note, ease(clamp((t - 0.84) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — Mamba-2 vs Mamba-3 block ============ */
  step("Scene 5: five swaps take Mamba-2 to Mamba-3 - conv out, rotations and MIMO in.",
    "Figure 2: exp-trapezoidal discretization, data-dependent RoPE, MIMO projections, BCNorm, learnable biases.",
    function (g) {
      TX(g, 300, 128, "Mamba-2", { "font-size": 17, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      TX(g, 700, 128, "Mamba-3", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var rows = [
        ["short conv", "none (implicit conv)", C.teal],
        ["Euler discretization", "exp-trapezoidal, data-dependent lambda", C.teal],
        ["real decay states", "complex = 2x2 rotations (RoPE on B, C)", C.teal],
        ["scalar projections", "MIMO rank-R projections", C.teal],
        ["post-gate RMSNorm", "BCNorm after B/C (QK-norm style)", C.teal],
        ["no biases", "learnable biases on B, C", C.teal]
      ];
      var l = [], r = [], mid = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 158 + i * 44;
        l.push(TX(g, 420, y + 20, rows[i][0], { "font-size": 13.5, fill: C.sub, "text-anchor": "end", opacity: 0 }));
        r.push(TX(g, 460, y + 20, rows[i][1], { "font-size": 13.5, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
        mid.push(arrow(g, 424, y + 14, 456, y + 14, C.dim));
      }
      var sep = S("line", { x1: 430, y1: 150, x2: 430, y2: 430, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 4", opacity: 0 }, g);
      var note = TX(g, 480, 452, "Mamba-3 keeps Mamba-2's decay kernel; every upgrade reuses matmul machinery.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show([g.children[0], g.children[1]], ease(clamp(t / 0.1, 0, 1)));
          show(sep, ease(clamp((t - 0.08) / 0.08, 0, 1)));
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp((t - 0.14 - i * 0.1) / 0.09, 0, 1));
            show([l[i], mid[i], r[i]], e);
          }
          show(note, ease(clamp((t - 0.84) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Scene 6: headline - better language modeling, real state tracking, half the state, same speed.",
    "Tables 3, 5(b), 6: +1.9 avg accuracy over Mamba-2 at 1.5B; parity 100.00; kernel 0.156 vs 0.203 ms.",
    function (g) {
      TX(g, 480, 128, "1.5B pretrained on 100B tokens: average zero-shot accuracy (Table 3)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var models = ["Transformer", "GDN", "Mamba-2", "M3 SISO", "M3 MIMO"];
      var cols = [C.dim, C.blue, C.orange, C.teal, C.teal];
      var vals = [55.4, 55.8, 55.7, 56.4, 57.6];
      var base = 390, scale = 42, i, bars = [];
      for (i = 0; i < 5; i++) {
        var cx = 140 + i * 170;
        var h = (vals[i] - 54) * scale;
        bars.push({ r: S("rect", { x: cx - 44, y: base, width: 88, height: 0, rx: 4, fill: cols[i], opacity: 0 }, g),
          h: h,
          lab: TX(g, cx, base - h - 8, vals[i].toFixed(1), { "font-size": 14.5, "font-weight": 800, fill: i >= 3 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }) });
        TX(g, cx, base + 20, models[i], { "font-size": 12.5, "font-weight": 700, fill: i >= 3 ? C.teal : C.sub, "text-anchor": "middle" });
      }
      var ax = S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var ctrs = makeCounters(g, [
        { x: 240, c: C.teal, label: "+ vs Mamba-2, avg accuracy" },
        { x: 720, c: C.teal, label: "Mamba-3 Parity accuracy" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          show(ax, ease(clamp(t / 0.08, 0, 1)));
          for (i = 0; i < bars.length; i++) {
            var b = bars[i];
            var e = ease(clamp((t - 0.12 - i * 0.06) / 0.2, 0, 1));
            var h = b.h * e;
            b.r.setAttribute("height", h);
            b.r.setAttribute("y", base - h);
            b.r.setAttribute("opacity", 0.9 * e);
            b.lab.setAttribute("opacity", ease(clamp((t - 0.28 - i * 0.06) / 0.1, 0, 1)));
          }
          var ce = ease(clamp((t - 0.66) / 0.28, 0, 1));
          ctrs.hide(ce > 0 ? 1 : 0);
          ctrs.set(["+" + (1.9 * ce).toFixed(1), (100 * ce).toFixed(1) + "%"]);
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var W = 960, H = 540;
    var svg = S("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", role: "img",
      "aria-label": "Mamba-3 animated explainer" });
    el.innerHTML = "";
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);

    TX(svg, 40, 54, "Mamba-3: SSM upgrades for the inference era", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Trapezoidal decay, complex states as RoPE, and MIMO - quality up without paying latency.", { "font-size": 17 });

    var groups = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: i === 0 ? "inline" : "none" }, svg);
      groups.push(g);
    }
    var insts = STEPS.map(function (s, i2) { return s.build(groups[i2]); });

    S("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    /* control bar (HTML) */
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font:14px/1.4 sans-serif;color:#9aa8b6;";
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#131a22;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:6px 14px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("Prev"), bPause = btn("Pause"), bNext = btn("Next");
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:#eef3f8;";
    var stepTx = document.createElement("span");
    stepTx.style.cssText = "color:#66737f;white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(stepTx);
    el.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = parseInt(new URLSearchParams(location.search).get("step"), 10);
      if (q >= 1 && q <= STEPS.length) { idx = q - 1; t = 1; playing = false; }
    } catch (e) { /* no location */ }
    var reduced = false;
    try {
      reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) { /* no matchMedia */ }
    if (reduced) { playing = false; t = 1; }

    function renderScene() {
      for (var i3 = 0; i3 < groups.length; i3++) groups[i3].setAttribute("display", i3 === idx ? "inline" : "none");
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      bPause.textContent = playing ? "Pause" : "Play";
      insts[idx].update(clamp(t, 0, 1));
    }
    function frame(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          if (idx === STEPS.length - 1) { t = 1; playing = false; renderScene(); bPause.textContent = "Replay"; return; }
          idx++; t = 0;
        }
        insts[idx].update(clamp(t, 0, 1));
        footerTx.textContent = STEPS[idx].footer;
        capTx.textContent = STEPS[idx].caption;
        stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    function goto(i2) {
      idx = clamp(i2, 0, STEPS.length - 1);
      t = 0; last = 0; playing = true;
      if (reduced) { playing = false; t = 1; }
      renderScene();
    }
    bPrev.addEventListener("click", function () { goto(idx - 1); });
    bNext.addEventListener("click", function () { goto(idx + 1); });
    bPause.addEventListener("click", function () {
      if (bPause.textContent === "Replay") { idx = 0; }
      playing = !playing; last = 0;
      if (!playing && t >= 1) t = 1;
      renderScene();
    });
    renderScene();
    return { destroy: function () { cancelAnimationFrame(raf); el.innerHTML = ""; } };
  }

  window.PaperAnim = { mount: mount };
})();
