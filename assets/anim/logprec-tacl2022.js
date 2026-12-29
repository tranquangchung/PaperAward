/* Log-precision transformers (TACL 2022) - 6-scene explainer animation. */
(function () {
  'use strict';
  var STEPS = [];
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#8b98a5"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var el = S('text', a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function A(el, a, b) { el._fa = a; el._fb = b; return el; }
  function fadeAll(list, t) {
    for (var i = 0; i < list.length; i++) {
      var o = ease(seg(t, list[i]._fa, list[i]._fb));
      list[i].setAttribute('opacity', o);
    }
  }
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function chrome(g, title, subtitle) {
    TX(g, 40, 54, title, { fill: C.ink, 'font-size': 28, 'font-weight': 800 });
    TX(g, 40, 84, subtitle, { fill: C.sub, 'font-size': 17 });
    S('line', { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, 'stroke-width': 1 }, g);
  }
  function box(g, x, y, w, h, fill, stroke) {
    return S('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: fill || '#1b2530', stroke: stroke || C.line }, g);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.gray, 'stroke-width': 2, 'marker-end': 'url(#pwaArrow)' }, g);
  }
  function defs(g) {
    var mk = S('marker', { id: 'pwaArrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, g);
    S('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: C.gray }, mk);
  }

  /* ---------- Scene 1: fix the precision ---------- */
  step(
    "Every hidden value is a p-bit object with p = c log n: GPT-3's fixed 16/32-bit states stay tiny next to a 2048-token context.",
    "p = c log n bits per state; input = n log|Sigma| bits with |Sigma| = 30,000.",
    function (g) {
      defs(g);
      chrome(g, "Fix the Precision", "The parallelism tradeoff - Merrill & Sabharwal, TACL 2022");
      var fades = [];
      TX(g, 60, 128, "depth-d transformer", { fill: C.sub, 'font-size': 15 });
      var names = ["embed", "layer 1", "layer 2", "layer d"];
      for (var i = 0; i < 4; i++) {
        var y = 144 + i * 62;
        var r = box(g, 60, y, 180, 40);
        A(r, 0.04 + i * 0.05, 0.12 + i * 0.05); fades.push(r);
        var t = TX(g, 150, y + 25, names[i], { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14 });
        A(t, 0.04 + i * 0.05, 0.12 + i * 0.05); fades.push(t);
        if (i < 3) { var ar = arrow(g, 150, y + 40, 150, y + 60); A(ar, 0.06 + i * 0.05, 0.14 + i * 0.05); fades.push(ar); }
      }
      var toks = ["The", "cat", "sat", "...", "down"];
      TX(g, 60, 412, "input tokens:", { fill: C.sub, 'font-size': 14 });
      for (var k = 0; k < toks.length; k++) {
        var cx = 60 + k * 40;
        var tb = box(g, cx, 424, 36, 26, '#16202b');
        A(tb, 0.1 + k * 0.03, 0.16 + k * 0.03); fades.push(tb);
        var tt = TX(g, cx + 18, 442, toks[k], { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
        A(tt, 0.1 + k * 0.03, 0.16 + k * 0.03); fades.push(tt);
      }
      var nlab = TX(g, 60, 476, "n tokens  ->  input = n log|Sigma| bits", { fill: C.dim, 'font-size': 14 });
      A(nlab, 0.25, 0.4); fades.push(nlab);

      TX(g, 340, 128, "The analyzed regime", { fill: C.sub, 'font-size': 15 });
      var rows = [
        ["hidden state", "16 bits (GPT-3), 32-bit alt", C.blue],
        ["context length", "n = 2048 tokens", C.blue],
        ["vocabulary", "|Sigma| = 30,000", C.blue]
      ];
      for (var j = 0; j < rows.length; j++) {
        var ry = 150 + j * 44;
        var rr = box(g, 340, ry, 380, 34, '#141c25');
        A(rr, 0.15 + j * 0.06, 0.22 + j * 0.06); fades.push(rr);
        var l1 = TX(g, 356, ry + 22, rows[j][0], { fill: C.ink, 'font-size': 15, 'font-weight': 700 });
        var l2 = TX(g, 510, ry + 22, rows[j][1], { fill: rows[j][2], 'font-size': 15 });
        A(l1, 0.15 + j * 0.06, 0.22 + j * 0.06); A(l2, 0.18 + j * 0.06, 0.25 + j * 0.06);
        fades.push(l1, l2);
      }
      var eq = TX(g, 340, 330, "p = c log n  bits per hidden value", { fill: C.teal, 'font-size': 20, 'font-weight': 800 });
      A(eq, 0.45, 0.6); fades.push(eq);
      var eq2 = TX(g, 340, 362, "16 or 32 bits is O(log n) once n is large", { fill: C.sub, 'font-size': 15 });
      A(eq2, 0.55, 0.7); fades.push(eq2);
      var note = TX(g, 340, 420, "A hidden vector cannot encode the whole input:", { fill: C.dim, 'font-size': 14 });
      var note2 = TX(g, 340, 444, "32 bits < n log|Sigma| ~ 14.9 n bits. Precision is the cap.", { fill: C.dim, 'font-size': 14 });
      A(note, 0.7, 0.82); A(note2, 0.75, 0.87); fades.push(note, note2);

      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 2: serialize one layer as gates ---------- */
  step(
    "One attention head becomes a depth-3 threshold circuit: score every pair (i,j), sum with float-add circuits, normalize, feed forward.",
    "pair-circuit size z = n^(2c) + 2c log n + 1; total depth 3 + (9 + 2 d_plus) d.",
    function (g) {
      defs(g);
      chrome(g, "Serialize One Layer as Gates", "Attention head -> depth-3 threshold circuits (Lemmas 1-2)");
      var fades = [];
      TX(g, 60, 128, "score matrix: all pairs (i,j) at once", { fill: C.sub, 'font-size': 15 });
      var cells = [];
      for (var r0 = 0; r0 < 6; r0++) {
        for (var c0 = 0; c0 < 6; c0++) {
          var cell = S('rect', { x: 60 + c0 * 22, y: 142 + r0 * 22, width: 18, height: 18, rx: 3, fill: '#16202b', stroke: C.line }, g);
          cells.push(cell);
        }
      }
      var sLab = TX(g, 200, 250, "s(i,j) for all i,j", { fill: C.blue, 'font-size': 14 });
      A(sLab, 0.35, 0.5); fades.push(sLab);
      TX(g, 60, 300, "n x n scores,", { fill: C.dim, 'font-size': 13 });
      TX(g, 60, 318, "all in parallel", { fill: C.dim, 'font-size': 13 });

      var chain = [
        ["scores {s(i,j)}", C.blue],
        ["Z_i = sum over j  (+) circuit", C.teal],
        ["normalize / pool  (+) circuit", C.teal],
        ["f: feedforward + residual", C.orange]
      ];
      for (var i2 = 0; i2 < chain.length; i2++) {
        var y2 = 140 + i2 * 70;
        var b = box(g, 340, y2, 300, 44, '#141c25');
        A(b, 0.1 + i2 * 0.08, 0.18 + i2 * 0.08); fades.push(b);
        var tx2 = TX(g, 490, y2 + 27, chain[i2][0], { 'text-anchor': 'middle', fill: chain[i2][1], 'font-size': 15, 'font-weight': 700 });
        A(tx2, 0.1 + i2 * 0.08, 0.18 + i2 * 0.08); fades.push(tx2);
        var d = TX(g, 655, y2 + 27, "depth " + (i2 + 1), { fill: C.dim, 'font-size': 13 });
        A(d, 0.15 + i2 * 0.08, 0.23 + i2 * 0.08); fades.push(d);
        if (i2 < 3) { var a2 = arrow(g, 490, y2 + 44, 490, y2 + 68); A(a2, 0.14 + i2 * 0.08, 0.22 + i2 * 0.08); fades.push(a2); }
      }
      var z = TX(g, 340, 440, "circuit size:  z = n^(2c) + 2c log n + 1", { fill: C.ink, 'font-size': 17, 'font-weight': 700 });
      A(z, 0.55, 0.7); fades.push(z);
      var tot = TX(g, 340, 470, "total depth:  3 + (9 + 2 d_plus) d  -  constant in n", { fill: C.teal, 'font-size': 17, 'font-weight': 800 });
      A(tot, 0.65, 0.8); fades.push(tot);
      var ar3 = arrow(g, 232, 190, 336, 165); A(ar3, 0.4, 0.52); fades.push(ar3);

      return {
        update: function (t) {
          fadeAll(fades, t);
          for (var i3 = 0; i3 < cells.length; i3++) {
            var rowI = Math.floor(i3 / 6), colI = i3 % 6;
            var lit = ease(seg(t, 0.2 + (rowI + colI) * 0.02, 0.3 + (rowI + colI) * 0.02));
            cells[i3].setAttribute('fill', lit > 0.5 ? '#1d3b4d' : '#16202b');
            cells[i3].setAttribute('stroke', lit > 0.5 ? C.blue : C.line);
          }
        }
      };
    });

  /* ---------- Scene 3: make the construction uniform ---------- */
  step(
    "Theorem 2: an O(log n)-space Turing machine, reading only 1^n, emits the whole simulating circuit - keeping just ell, i, n in memory.",
    "Theorem 2: the circuit family is logspace-uniform, generated from 1^n.",
    function (g) {
      defs(g);
      chrome(g, "Make the Construction Uniform", "A logspace machine builds the circuit from 1^n");
      var fades = [];
      TX(g, 60, 128, "tape input: only 1^n", { fill: C.sub, 'font-size': 15 });
      var tapeX = 60, tapeY = 142;
      for (var i = 0; i < 10; i++) {
        var tc = box(g, tapeX + i * 34, tapeY, 30, 30, i === 0 ? '#1d3b4d' : '#16202b', i === 0 ? C.teal : C.line);
        A(tc, 0.05 + i * 0.02, 0.12 + i * 0.02); fades.push(tc);
        var tv = TX(g, tapeX + i * 34 + 15, tapeY + 20, "1", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14 });
        A(tv, 0.05 + i * 0.02, 0.12 + i * 0.02); fades.push(tv);
      }
      var dots = TX(g, tapeX + 10 * 34 + 8, tapeY + 20, "... 1^n", { fill: C.dim, 'font-size': 14 });
      A(dots, 0.2, 0.3); fades.push(dots);

      var tmb = box(g, 60, 210, 380, 120, '#141c25');
      A(tmb, 0.25, 0.4); fades.push(tmb);
      var tmt = TX(g, 250, 240, "O(log n)-space Turing machine", { 'text-anchor': 'middle', fill: C.blue, 'font-size': 16, 'font-weight': 700 });
      A(tmt, 0.3, 0.45); fades.push(tmt);
      var reg = TX(g, 250, 272, "memory keeps only:  ell,  i,  n", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 16, 'font-weight': 700 });
      A(reg, 0.35, 0.5); fades.push(reg);
      var reg2 = TX(g, 250, 300, "counter i walks the n positions; each pair circuit is", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 13 });
      var reg3 = TX(g, 250, 318, "built one gate at a time, padded to size z", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 13 });
      A(reg2, 0.4, 0.52); A(reg3, 0.42, 0.54); fades.push(reg2, reg3);
      var a1 = arrow(g, 230, 176, 248, 206); A(a1, 0.3, 0.42); fades.push(a1);

      TX(g, 500, 128, "circuit grows, layer by layer", { fill: C.sub, 'font-size': 15 });
      var gates = [];
      for (var i2 = 0; i2 < 24; i2++) {
        var gx = 500 + (i2 % 6) * 52, gy = 142 + Math.floor(i2 / 6) * 34;
        var gc = S('rect', { x: gx, y: gy, width: 42, height: 26, rx: 5, fill: '#16202b', stroke: C.line }, g);
        gates.push(gc);
      }
      var cl = TX(g, 500, 296, "depth-3 score circuits for every pair", { fill: C.dim, 'font-size': 13 });
      A(cl, 0.5, 0.62); fades.push(cl);

      var res = box(g, 60, 370, 840, 74, '#101a16', C.teal);
      A(res, 0.55, 0.7); fades.push(res);
      var rt = TX(g, 480, 400, "uniform TC0:  no hard-coded undecidable advice", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 18, 'font-weight': 800 });
      var rt2 = TX(g, 480, 428, "and uniform TC0 is inside L  ->  the ceiling of the next scenes is unconditional", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 15 });
      A(rt, 0.6, 0.75); A(rt2, 0.65, 0.8); fades.push(rt, rt2);

      return {
        update: function (t) {
          fadeAll(fades, t);
          for (var i3 = 0; i3 < gates.length; i3++) {
            var on = ease(seg(t, 0.35 + i3 * 0.014, 0.42 + i3 * 0.014));
            gates[i3].setAttribute('fill', on > 0.5 ? '#1d3b4d' : '#16202b');
            gates[i3].setAttribute('stroke', on > 0.5 ? C.teal : C.line);
          }
        }
      };
    });

  /* ---------- Scene 4: absorb the float error ---------- */
  step(
    "A 2-bit mantissa holds 2^r and 1 - but 2^r + 1 needs r+1 bits, so the paper sums with a bounded-error TC0 circuit instead.",
    "Lemma 4: error factor 1 +- 2^(-p/2+2); Lemma 5: summing N floats is in uniform TC0.",
    function (g) {
      chrome(g, "Absorb the Float Error", "Float addition leaves the format - so addition is redefined");
      var fades = [];
      TX(g, 60, 128, "2-bit mantissa: both fit", { fill: C.sub, 'font-size': 15 });
      var fits = [
        ["2^r", "1.00 x 2^r", C.teal],
        ["1", "1.00 x 2^0", C.teal]
      ];
      for (var i = 0; i < 2; i++) {
        var y = 144 + i * 44;
        var b = box(g, 60, y, 320, 36, '#141c25');
        A(b, 0.05 + i * 0.05, 0.12 + i * 0.05); fades.push(b);
        var l = TX(g, 76, y + 24, fits[i][0] + "   ->   " + fits[i][1] + "   fits", { fill: fits[i][2], 'font-size': 15, 'font-weight': 700 });
        A(l, 0.08 + i * 0.05, 0.15 + i * 0.05); fades.push(l);
      }
      var plus = TX(g, 400, 186, "+", { fill: C.ink, 'font-size': 22, 'font-weight': 800 });
      A(plus, 0.15, 0.25); fades.push(plus);
      var sb = box(g, 60, 232, 320, 46, '#231219', C.red);
      A(sb, 0.2, 0.32); fades.push(sb);
      var sl = TX(g, 76, 252, "2^r + 1 needs r+1 mantissa bits", { fill: C.red, 'font-size': 14, 'font-weight': 700 });
      var sl2 = TX(g, 76, 270, "does not fit the format", { fill: C.red, 'font-size': 13 });
      A(sl, 0.22, 0.34); A(sl2, 0.24, 0.36); fades.push(sl, sl2);

      TX(g, 460, 128, "Fix: a bounded-error adder", { fill: C.sub, 'font-size': 15 });
      var f1 = TX(g, 460, 158, "p-bit float:  mantissa * 2^exponent", { fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      var f2 = TX(g, 460, 186, "g_p(phi) = m * 2^(e - I_min)", { fill: C.blue, 'font-size': 16 });
      var f3 = TX(g, 460, 214, "phi_1 (+) ... (+) phi_n = f_p( sum g_p )", { fill: C.blue, 'font-size': 16 });
      A(f1, 0.3, 0.42); A(f2, 0.35, 0.47); A(f3, 0.4, 0.52); fades.push(f1, f2, f3);

      var eb = box(g, 460, 240, 440, 66, '#101a16', C.teal);
      A(eb, 0.5, 0.62); fades.push(eb);
      var et = TX(g, 680, 268, "Lemma 4:  relative error  1 +- 2^(-p/2 + 2)", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 17, 'font-weight': 800 });
      var et2 = TX(g, 680, 292, "exponentially small in p", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
      A(et, 0.55, 0.68); A(et2, 0.6, 0.72); fades.push(et, et2);

      var l5 = TX(g, 60, 350, "Lemma 5:  adding N N-bit integers is itself in uniform TC0,", { fill: C.ink, 'font-size': 16 });
      var l5b = TX(g, 60, 376, "so the (+) circuits stay constant-depth - the simulation survives.", { fill: C.ink, 'font-size': 16 });
      A(l5, 0.65, 0.78); A(l5b, 0.7, 0.83); fades.push(l5, l5b);
      var note = TX(g, 60, 440, "The construction never needs bit-exact sums - only the", { fill: C.dim, 'font-size': 14 });
      var note2 = TX(g, 60, 462, "TC0-computable approximation, with the ordering of scores intact.", { fill: C.dim, 'font-size': 14 });
      A(note, 0.8, 0.9); A(note2, 0.83, 0.93); fades.push(note, note2);

      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 5: flip it - follow the recipe ---------- */
  step(
    "Theorem 3 reverses it: a depth-2d transformer executes ANY depth-d threshold circuit written in its input, layer pair by layer pair.",
    "Corollary 3.1: perfect TC0 instruction following - the first non-trivial lower bound.",
    function (g) {
      defs(g);
      chrome(g, "Flip It: Follow the Recipe", "Circuits become the input; the transformer obeys");
      var fades = [];
      TX(g, 60, 124, "input tokens (Polish notation):  x1 or (not x2) or x3", { fill: C.sub, 'font-size': 15 });
      var toks = ["X", "X", "X", "NOT", "&1", "OR", "&", "&111", "&11"];
      var tokEls = [];
      for (var i = 0; i < toks.length; i++) {
        var tx = 60 + i * 62;
        var tb = box(g, tx, 138, 54, 32, '#141c25');
        var tt = TX(g, tx + 27, 160, toks[i], { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14, 'font-weight': 700 });
        tokEls.push([tb, tt]);
      }
      var cap5 = TX(g, 60, 192, "&1^j = pointer to gate j (already computed, left of i)", { fill: C.dim, 'font-size': 13 });
      A(cap5, 0.1, 0.22); fades.push(cap5);
      for (var i2 = 0; i2 < toks.length; i2++) {
        A(tokEls[i2][0], 0.05 + i2 * 0.02, 0.12 + i2 * 0.02);
        A(tokEls[i2][1], 0.05 + i2 * 0.02, 0.12 + i2 * 0.02);
      }

      TX(g, 60, 232, "depth-2d transformer  =  2 layers per circuit depth", { fill: C.blue, 'font-size': 16, 'font-weight': 700 });
      var lay = [];
      for (var i3 = 0; i3 < 4; i3++) {
        var lx = 60 + i3 * 215;
        var lb = box(g, lx, 246, 195, 56, '#141c25', i3 % 2 === 0 ? C.blue : C.teal);
        A(lb, 0.2 + i3 * 0.05, 0.28 + i3 * 0.05); lay.push(lb);
        var lt = TX(g, lx + 98, 270, i3 % 2 === 0 ? "base layer: uniform attn" : "gate layer: closest gate", { 'text-anchor': 'middle', fill: i3 % 2 === 0 ? C.blue : C.teal, 'font-size': 12, 'font-weight': 700 });
        var lt2 = TX(g, lx + 98, 290, i3 % 2 === 0 ? "count #X / store i/n" : "theta((c_i-k_i)/m_i) at 0", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
        A(lt, 0.22 + i3 * 0.05, 0.3 + i3 * 0.05); A(lt2, 0.22 + i3 * 0.05, 0.3 + i3 * 0.05);
        if (i3 < 3) { var ar = arrow(g, lx + 197, 274, lx + 213, 274); A(ar, 0.3 + i3 * 0.05, 0.38 + i3 * 0.05); }
      }

      var mech = box(g, 60, 326, 840, 86, '#141c25');
      A(mech, 0.45, 0.58); fades.push(mech);
      var m1 = TX(g, 78, 354, "phi(w_i, i) = <v(w_i), i/n>   fractional positional embedding", { fill: C.ink, 'font-size': 15 });
      var m2 = TX(g, 78, 380, "saturated attention: 1 on the argmax key (closest gate left), 0 elsewhere", { fill: C.sub, 'font-size': 15 });
      var m3 = TX(g, 78, 404, "thresholded-linear pooling:  c_i counts, m_i counts, gate = theta((c_i - k_i)/m_i)", { fill: C.sub, 'font-size': 15 });
      A(m1, 0.5, 0.62); A(m2, 0.55, 0.67); A(m3, 0.6, 0.72); fades.push(m1, m2, m3);

      var out = TX(g, 480, 452, "final node = output;  any depth-d threshold circuit is executed perfectly", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 17, 'font-weight': 800 });
      A(out, 0.7, 0.85); fades.push(out);
      var out2 = TX(g, 480, 478, "Theorem 3 - so T / poly  contains  non-uniform TC0 (Corollary 3.2)", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 14 });
      A(out2, 0.75, 0.9); fades.push(out2);

      return {
        update: function (t) {
          fadeAll(fades, t);
          for (var i4 = 0; i4 < tokEls.length; i4++) {
            var hot = ease(seg(t, 0.08 + i4 * 0.02, 0.16 + i4 * 0.02)) * (1 - ease(seg(t, 0.55, 0.65)));
            tokEls[i4][0].setAttribute('stroke', hot > 0.5 ? C.blue : C.line);
          }
        }
      };
    });

  /* ---------- Scene 6: HEADLINE - the parallelism tradeoff ---------- */
  step(
    "The parallelism tradeoff: cap the depth and you fall inside L - obey a serialized recipe and you are provably perfect at it.",
    "TACL 2022 - Merrill & Sabharwal - arXiv 2207.00729",
    function (g) {
      defs(g);
      chrome(g, "The Parallelism Tradeoff", "One ceiling, one floor - both unconditional");
      var fades = [];
      var ceil = box(g, 60, 120, 840, 130, '#231219', C.red);
      A(ceil, 0.05, 0.2); fades.push(ceil);
      var ct = TX(g, 480, 150, "CEILING:  log-precision depth-d transformers  are in  uniform TC0  (Theorem 2)", { 'text-anchor': 'middle', fill: C.red, 'font-size': 17, 'font-weight': 800 });
      A(ct, 0.1, 0.25); fades.push(ct);
      var c1 = TX(g, 78, 180, "uniform TC0 is inside L, so these models cannot compute:", { fill: C.sub, 'font-size': 15 });
      var c2 = TX(g, 78, 204, "undirected graph connectivity, linear equalities Ax=b, HORN-SAT, planning", { fill: C.ink, 'font-size': 15 });
      var c3 = TX(g, 78, 228, "unless L = P - and SAT / the permanent unless TC0 = NP / TC0 = #P", { fill: C.ink, 'font-size': 15 });
      A(c1, 0.15, 0.3); A(c2, 0.2, 0.35); A(c3, 0.25, 0.4); fades.push(c1, c2, c3);

      var mid = TX(g, 480, 292, "depth is capped;  obedience is perfect", { 'text-anchor': 'middle', fill: C.orange, 'font-size': 19, 'font-weight': 800 });
      A(mid, 0.4, 0.55); fades.push(mid);

      var floor = box(g, 60, 316, 840, 130, '#101a16', C.teal);
      A(floor, 0.45, 0.6); fades.push(floor);
      var ft = TX(g, 480, 346, "FLOOR:  a depth-2d transformer executes ANY depth-d threshold circuit given as input", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 17, 'font-weight': 800 });
      A(ft, 0.5, 0.65); fades.push(ft);
      var f1 = TX(g, 78, 376, "Theorem 3: serialization  <C, x>  is evaluated perfectly, layer pair by layer pair", { fill: C.ink, 'font-size': 15 });
      var f2 = TX(g, 78, 400, "Corollary 3.1: perfect TC0 instruction following - the first non-trivial lower bound", { fill: C.ink, 'font-size': 15 });
      var f3 = TX(g, 78, 424, "and T/poly contains non-uniform TC0 (Corollary 3.2) - advice changes nothing decidable-side", { fill: C.sub, 'font-size': 15 });
      A(f1, 0.55, 0.7); A(f2, 0.6, 0.75); A(f3, 0.65, 0.8); fades.push(f1, f2, f3);

      var bot = TX(g, 480, 476, "Same architecture, same precision: bounded depth is weak, unbounded depth obeys circuits.", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 14 });
      A(bot, 0.75, 0.9); fades.push(bot);

      return { update: function (t) { fadeAll(fades, t); } };
    });

  function mount(el) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.background = C.bg;
    svg.style.display = "block";
    var cap = document.createElement("div");
    cap.style.cssText = "font-size:16px;color:" + C.ink + ";margin-top:10px;min-height:44px;";
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:10px;margin-top:10px;";
    var btnCss = "min-width:44px;min-height:44px;border:none;border-radius:8px;font-size:15px;font-weight:700;cursor:pointer;";
    var prev = document.createElement("button");
    prev.textContent = "Prev";
    prev.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    var play = document.createElement("button");
    play.textContent = "Play";
    play.style.cssText = btnCss + "background:#2dd4bf;color:#04231c;";
    var next = document.createElement("button");
    next.textContent = "Next";
    next.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    ctl.appendChild(prev); ctl.appendChild(play); ctl.appendChild(next);
    el.appendChild(svg); el.appendChild(cap); el.appendChild(ctl);

    var DUR = 2600, HOLD = 500;
    var idx = 0, t = 0, playing = false, raf = 0, last = 0, holdUntil = 0;
    var params = new URLSearchParams(window.location.search);
    var sp = parseInt(params.get("step"), 10);
    if (!isNaN(sp) && sp >= 0 && sp < STEPS.length) { idx = sp; t = 1; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) t = 1;

    var cur = null;
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      cur = STEPS[idx].build(svg);
      var ft = S('text', { x: 40, y: 522, fill: C.dim, 'font-size': 16 }, svg);
      ft.textContent = STEPS[idx].footer;
      cap.textContent = STEPS[idx].caption;
      if (cur && cur.update) cur.update(t);
      play.textContent = playing ? "Pause" : "Play";
    }
    function tick(now) {
      if (!last) last = now;
      var dt = now - last; last = now;
      if (playing) {
        if (holdUntil) {
          if (now >= holdUntil) {
            holdUntil = 0;
            if (idx < STEPS.length - 1) { idx++; t = 0; playing = true; draw(); }
            else { playing = false; draw(); }
          }
        } else {
          t += dt / DUR;
          if (t >= 1) { t = 1; holdUntil = now + HOLD; }
          if (cur && cur.update) cur.update(t);
          if (t >= 1 && !holdUntil) play.textContent = "Play";
        }
      }
      raf = requestAnimationFrame(tick);
    }
    function go(i) {
      idx = (i + STEPS.length) % STEPS.length;
      t = reduced ? 1 : 0;
      holdUntil = 0;
      draw();
    }
    function onPrev() { go(idx - 1); }
    function onNext() { go(idx + 1); }
    function onPlay() {
      if (playing) { playing = false; holdUntil = 0; play.textContent = "Play"; return; }
      if (t >= 1) t = 0;
      playing = true; last = 0;
      play.textContent = "Pause";
    }
    prev.addEventListener("click", onPrev);
    next.addEventListener("click", onNext);
    play.addEventListener("click", onPlay);
    draw();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      prev.removeEventListener("click", onPrev);
      next.removeEventListener("click", onNext);
      play.removeEventListener("click", onPlay);
    };
  }
  window.PaperAnim = { mount: mount };
})();