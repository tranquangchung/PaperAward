/* IBM MODEL 2, REPARAMETERIZED - animation.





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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function mixCol(a, b, v) {
    var A = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
    var B = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
    var o = "#";
    for (var k = 0; k < 3; k++) o += ("0" + Math.round(A[k] + (B[k] - A[k]) * v).toString(16)).slice(-2);
    return o;
  }

  /* ---------- scene 1: two flawed classics, one fix ---------- */
  step("Two cheap classics, each with a fatal flaw - and the question this paper answers.",
    "Model 1 is too naive; Model 2 is too big. Both claim exact Theta(|f| x |e|) inference.", function (g) {
    var b1 = box(g, 40, 104, 280, 216, C.red);
    txt(g, 58, 132, "IBM MODEL 1", { "font-size": 15, fill: C.red, "font-weight": 700 });
    txt(g, 58, 160, "every alignment structure", { "font-size": 13.5, fill: C.ink });
    txt(g, 58, 180, "equally likely (uniform)", { "font-size": 13.5, fill: C.ink });
    txt(g, 58, 212, "- exact inference, fast", { "font-size": 13.5, fill: C.sub });
    txt(g, 58, 244, "BUT: wrong for frequent", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
    txt(g, 58, 264, "word types - no word-order", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
    txt(g, 58, 284, "knowledge at all", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
    var b2 = box(g, 340, 104, 280, 216, C.orange);
    txt(g, 358, 132, "IBM MODEL 2", { "font-size": 15, fill: C.orange, "font-weight": 700 });
    txt(g, 358, 160, "own multinomial table for", { "font-size": 13.5, fill: C.ink });
    txt(g, 358, 180, "every position x length pair", { "font-size": 13.5, fill: C.ink });
    txt(g, 358, 212, "- exact inference, fast", { "font-size": 13.5, fill: C.sub });
    txt(g, 358, 244, "BUT: millions of params", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
    txt(g, 358, 264, "starve on sparse data ->", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
    txt(g, 358, 284, "degenerate, overfitting", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
    var b3 = box(g, 640, 104, 280, 216, C.teal);
    txt(g, 658, 132, "THIS PAPER", { "font-size": 15, fill: C.teal, "font-weight": 700 });
    txt(g, 658, 160, "log-linear reparameterization:", { "font-size": 13.5, fill: C.ink });
    txt(g, 658, 180, "one score peaked on the", { "font-size": 13.5, fill: C.ink });
    txt(g, 658, 200, "diagonal of the grid", { "font-size": 13.5, fill: C.ink });
    txt(g, 658, 232, "TWO parameters: p0 + lambda", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
    txt(g, 658, 264, "exact inference kept:", { "font-size": 13.5, fill: C.sub });
    txt(g, 658, 284, "Theta(|f| x |e|), all closed form", { "font-size": 13.5, fill: C.sub });
    var q = txt(g, 40, 366, "Can a model with two parameters match or beat Model 4's alignment quality - while staying cheap and exact?",
      { "font-size": 14.5, fill: C.sub });
    var v = txt(g, 40, 408, "Yes: score every alignment by its distance from the monotone diagonal,",
      { "font-size": 15.5, fill: C.teal, "font-weight": 700 });
    var v2 = txt(g, 40, 434, "then compute everything EM needs with two geometric-series identities.",
      { "font-size": 15.5, fill: C.teal, "font-weight": 700 });
    return { update: function (t) {
      O(b1, F(t, 0, 0.15)); O(b2, F(t, 0.18, 0.33)); O(b3, F(t, 0.36, 0.51));
      O(q, F(t, 0.58, 0.70)); O(v, F(t, 0.74, 0.85)); O(v2, F(t, 0.82, 0.93));
    } };
  });

  /* ---------- scene 2: the model - one score, one dial, one grid ---------- */
  step("The whole alignment prior: h measures distance from the diagonal; lambda is the sharpness dial.",
    "n = 5 source words, m = 6 target words, lambda = 4, p0 = 0.08 - exactly Figure 1 of the paper.", function (g) {
    txt(g, 40, 128, "h(i, j, m, n)  =  -| i/m - j/n |", { "font-size": 17, fill: C.ink, "font-weight": 700 });
    txt(g, 40, 160, "delta(a_i = j | i, m, n):", { "font-size": 14, fill: C.sub });
    txt(g, 56, 186, "P(null)  =  p0 = 0.08", { "font-size": 14, fill: C.ink });
    txt(g, 56, 212, "P(j)  =  (1 - p0) e^{lambda h} / Z", { "font-size": 14, fill: C.ink });
    txt(g, 40, 250, "lambda -> 0:  Model 1 (uniform)", { "font-size": 13.5, fill: C.red });
    txt(g, 40, 274, "lambda large: frozen diagonal", { "font-size": 13.5, fill: C.blue });
    txt(g, 40, 306, "position-specific tables: GONE.", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    txt(g, 40, 330, "Word order = one smooth prior.", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    var n = 5, m = 6, lam = 4, cw = 46, x0 = 500, y0 = 132;
    txt(g, x0, y0 - 12, "target position i  (m = 6)", { "font-size": 12, fill: C.sub });
    var jl = ["null", "j=1", "j=2", "j=3", "j=4", "j=5"];
    for (var jc = 0; jc <= n; jc++)
      txt(g, x0 + jc * cw + 8, y0 + m * cw + 20, jl[jc], { "font-size": 11.5, fill: C.dim });
    var cells = [];
    for (var i = 1; i <= m; i++) {
      txt(g, x0 - 30, y0 + (i - 1) * cw + 30, "i=" + i, { "font-size": 11.5, fill: C.dim });
      for (var j = 0; j <= n; j++) {
        var h = (j === 0) ? -1e9 : -Math.abs(i / m - j / n);
        var w = Math.exp(lam * h);
        var col = j === 0 ? "#1a222c" : mixCol("#141b23", "#2dd4a7", Math.pow(w, 1.15));
        cells.push(S("rect", { x: x0 + j * cw + 2, y: y0 + (i - 1) * cw + 2, width: cw - 4,
          height: cw - 4, rx: 5, fill: col, stroke: C.line, "stroke-width": 0.7 }, g));
      }
    }
    var ban = txt(g, 40, 470, "Two parameters replace IBM Model 2's millions of tables - and lambda interpolates between Models 1 and 2.",
      { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    return { update: function (t) {
      for (var k = 0; k < cells.length; k++) O(cells[k], F(t, 0.05 + (k % 36) * 0.012, 0.2 + (k % 36) * 0.012));
      O(ban, F(t, 0.68, 0.82));
    } };
  });

  /* ---------- scene 3: the trick - two geometric series ---------- */
  step("Why the partition function costs Theta(1): scores decay geometrically on both sides of the diagonal.",
    "Example from the paper: i = 3, m = 6, n = 5, lambda = 4 - brackets at j-up = 2, j-down = 3.", function (g) {
    var x = 150, y0 = 130, ch = 52, n = 5, lam = 4, m = 6;
    var ju = Math.floor(3 * n / m), jd = ju + 1, r = Math.exp(-lam / n);
    txt(g, 60, 116, "alignment column for i = 3 (lambda = 4)", { "font-size": 13.5, fill: C.sub });
    for (var j = 1; j <= n; j++) {
      var h = -Math.abs(3 / m - j / n);
      var w = Math.exp(lam * h);
      var col = mixCol("#141b23", "#2dd4a7", Math.pow(w, 1.15));
      S("rect", { x: x, y: y0 + (j - 1) * ch, width: 120, height: ch - 6, rx: 6, fill: col,
        stroke: j === ju ? C.teal : (j === jd ? C.orange : C.line), "stroke-width": j === ju || j === jd ? 2.2 : 0.8 }, g);
      txt(g, x + 132, y0 + (j - 1) * ch + 28, "j = " + j, { "font-size": 12.5, fill: C.ink });
      if (j === ju) txt(g, x + 190, y0 + (j - 1) * ch + 28, "<- j-up = floor(i n / m) = 2", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      if (j === jd) txt(g, x + 190, y0 + (j - 1) * ch + 28, "<- j-down = 3", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
    }
    var dn = txt(g, 60, 420, "each step away from the diagonal multiplies the score by r = e^(-lambda/n) = 0.45",
      { "font-size": 13, fill: C.sub });
    var rb = box(g, 590, 120, 350, 200, C.blue);
    txt(g, 610, 150, "r  =  e^(-4 / 5)  =  e^-0.8  ~  0.45", { "font-size": 14, fill: C.ink });
    txt(g, 610, 180, "geometric series identity:", { "font-size": 13, fill: C.sub });
    txt(g, 626, 206, "s_l(g1, r)  =  g1 (1 - r^l) / (1 - r)", { "font-size": 13.5, fill: C.ink });
    txt(g, 610, 240, "Z = s_jup(e^{lambda h(jup)}, r)", { "font-size": 13.5, fill: C.teal });
    txt(g, 610, 264, "+ s_(n-jdown)(e^{lambda h(jdown)}, r)", { "font-size": 13.5, fill: C.orange });
    txt(g, 610, 296, "n terms -> 2 closed forms, exact", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
    var m1 = txt(g, 60, 454, "0.62 s  vs  6.49 s", { "font-size": 20, fill: C.teal, "font-weight": 700 });
    var m2 = txt(g, 268, 454, "for all partition values with 0 < i, m, n < 150",
      { "font-size": 14, fill: C.sub });
    var ban = txt(g, 60, 492, "The same decomposition powers the lambda gradient - an arithmetico-geometric series, also closed form.",
      { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
    return { update: function (t) {
      O(rb, F(t, 0.1, 0.25)); O(dn, F(t, 0.3, 0.42));
      O(m1, F(t, 0.55, 0.68)); O(m2, F(t, 0.62, 0.74)); O(ban, F(t, 0.78, 0.9));
    } };
  });

  /* ---------- scene 4: EM, no warm-up needed ---------- */
  step("Training is plain EM over the corpus - and unlike Model 2 it needs no staged warm-up.",
    "Uniform theta, lambda = 4 start, p0 fixed at 0.08, Dirichlet 0.01 on theta; 5 iterations.", function (g) {
    var boxes = [
      [80, 140, "E-STEP", "posteriors p(a_i = j) by Bayes", "over all j: null + n words", C.blue],
      [560, 140, "M-STEP: theta", "expected counts -> new tables", "Dirichlet prior 0.01, mean field", C.blue],
      [560, 320, "M-STEP: lambda", "gradient Eq. 2: closed form", "arithmetico-geometric series", C.teal],
      [80, 320, "REPEAT", "5 iterations on the full corpus", "no staged Model 1 -> 2 -> 3 init", C.orange]
    ];
    var bs = [];
    for (var k = 0; k < 4; k++) {
      var b = boxes[k];
      var rc = box(g, b[0], b[1], 320, 120, b[5]);
      txt(g, b[0] + 18, b[1] + 28, b[2], { "font-size": 14.5, fill: b[5], "font-weight": 700 });
      txt(g, b[0] + 18, b[1] + 56, b[3], { "font-size": 12.5, fill: C.ink });
      txt(g, b[0] + 18, b[1] + 78, b[4], { "font-size": 12.5, fill: C.sub });
      bs.push(rc);
    }
    var a1 = arrow(g, 404, 200, 556, 200, C.dim);
    var a2 = arrow(g, 720, 264, 720, 316, C.dim);
    var a3 = arrow(g, 556, 380, 404, 380, C.dim);
    var a4 = arrow(g, 240, 316, 240, 264, C.dim);
    txt(g, 452, 192, "x5", { "font-size": 13, fill: C.sub });
    var mid = txt(g, 418, 292, "converges in", { "font-size": 12.5, fill: C.sub });
    var mid2 = txt(g, 430, 314, "5 passes", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    var ban = txt(g, 80, 476, "EM on p0 alone drives it to degenerate sparsity - the paper fixes it at 0.08 instead.",
      { "font-size": 14.5, fill: C.orange, "font-weight": 700 });
    return { update: function (t) {
      O(bs[0], F(t, 0, 0.14)); O(a1, F(t, 0.16, 0.26));
      O(bs[1], F(t, 0.24, 0.38)); O(a2, F(t, 0.4, 0.5));
      O(bs[2], F(t, 0.48, 0.62)); O(a3, F(t, 0.64, 0.74));
      O(bs[3], F(t, 0.72, 0.86)); O(a4, F(t, 0.88, 0.96));
      O(mid, F(t, 0.5, 0.6)); O(mid2, F(t, 0.54, 0.64)); O(ban, F(t, 0.9, 0.98));
    } };
  });

  /* ---------- scene 5: AER - honest but mixed ---------- */
  step("Alignment error rate: the authors report the comparison as mixed, and say so.",
    "Table 2, HANSARDS: error rate, lower is better. Red = Model 1, orange = Model 2, teal = log-linear, blue = Model 4.", function (g) {
    var rows = [
      ["M1 (EM)", 29.0, C.red], ["M1 (~Dirichlet)", 26.6, C.red],
      ["M2 (EM)", 21.4, C.orange], ["log-linear (EM)", 18.5, C.teal],
      ["log-linear (~Dirichlet)", 16.6, C.teal], ["Model 4 (EM)", 10.4, C.blue]
    ];
    var x0 = 250, maxw = 560, sc = maxw / 30;
    var bars = [], labs = [];
    for (var k = 0; k < rows.length; k++) {
      var y = 130 + k * 44;
      labs.push(txt(g, 40, y + 18, rows[k][0], { "font-size": 13, fill: C.ink }));
      bars.push(S("rect", { x: x0, y: y, width: rows[k][1] * sc, height: 24, rx: 5, fill: rows[k][2] }, g));
    }
    var vals = [];
    for (var k2 = 0; k2 < rows.length; k2++)
      vals.push(txt(g, x0 + rows[k2][1] * sc + 10, 130 + k2 * 44 + 18, rows[k2][1].toFixed(1), { "font-size": 13, fill: C.sub }));
    var n1 = txt(g, 40, 414, "ZH-EN: log-linear ~Dirichlet 44.1 BEATS Model 4's 45.8 - first time Model 2 family wins on Chinese-English.",
      { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
    var n2 = txt(g, 40, 440, "FR-EN: Model 4 stays best (10.4 vs 16.6).  AR-EN not run - too big for Model 4's tables.",
      { "font-size": 13.5, fill: C.sub });
    var ban = txt(g, 40, 480, "So the pitch is speed + parity-to-better alignment quality, not a clean win - which makes the BLEU result next sharper.",
      { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
    return { update: function (t) {
      for (var k = 0; k < rows.length; k++) {
        O(labs[k], F(t, 0.02 + k * 0.05, 0.1 + k * 0.05));
        O(vals[k], F(t, 0.06 + k * 0.05, 0.16 + k * 0.05));
        bars[k].setAttribute("width", (rows[k][1] * sc) * F(t, 0.04 + k * 0.05, 0.14 + k * 0.05));
      }
      O(n1, F(t, 0.55, 0.66)); O(n2, F(t, 0.62, 0.73)); O(ban, F(t, 0.8, 0.92));
    } };
  });

  /* ---------- scene 6: headline - 10x faster, better BLEU ---------- */
  step("Headline: at least 10x faster than Model 4 training, with better phrasetable quality downstream.",
    "Tables 1 and 3: training CPU-hours on the full corpora, and BLEU of the phrase-based system using each aligner.", function (g) {
    txt(g, 60, 124, "TRAINING TIME (CPU hours, Table 1)", { "font-size": 13.5, fill: C.sub, "font-weight": 700 });
    var pairs = [["ZH-EN 17.6M", 2.7, 0.2], ["FR-EN 117M", 17.2, 1.7], ["AR-EN 368M", 63.2, 6.0]];
    var bx = 90, maxh = 210, sc = maxh / 63.2, by = 360;
    var gr = [];
    for (var k = 0; k < 3; k++) {
      var x = bx + k * 150;
      gr.push(S("rect", { x: x, y: by - pairs[k][1] * sc, width: 46, height: pairs[k][1] * sc, rx: 4, fill: C.red }, g));
      gr.push(S("rect", { x: x + 52, y: by - pairs[k][2] * sc, width: 46, height: Math.max(3, pairs[k][2] * sc), rx: 4, fill: C.teal }, g));
      txt(g, x + 20, by + 22, pairs[k][0], { "font-size": 12, fill: C.sub });
      txt(g, x + 8, by - pairs[k][1] * sc - 8, pairs[k][1].toFixed(1), { "font-size": 12.5, fill: C.red, "font-weight": 700 });
      txt(g, x + 56, by - Math.max(3, pairs[k][2] * sc) - 8, pairs[k][2].toFixed(1), { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
    }
    txt(g, bx, by + 48, "red = Model 4    teal = log-linear reparameterization", { "font-size": 12.5, fill: C.dim });
    var b2 = box(g, 560, 108, 360, 300, C.line);
    txt(g, 580, 136, "BLEU WITH THIS ALIGNER (Table 3)", { "font-size": 13.5, fill: C.sub, "font-weight": 700 });
    var bs = [["ZH-EN", 34.1, 34.7], ["FR-EN", 27.4, 27.7], ["AR-EN", 54.5, 55.7]];
    for (var k2 = 0; k2 < 3; k2++) {
      var y = 170 + k2 * 72;
      txt(g, 580, y + 6, bs[k2][0], { "font-size": 13, fill: C.ink });
      txt(g, 660, y + 6, bs[k2][1].toFixed(1) + "  ->  ", { "font-size": 14, fill: C.sub });
      txt(g, 740, y + 6, bs[k2][2].toFixed(1), { "font-size": 15, fill: C.teal, "font-weight": 700 });
      txt(g, 800, y + 6, "(+" + (bs[k2][2] - bs[k2][1]).toFixed(1) + ")", { "font-size": 13, fill: C.teal });
    }
    var ban = txt(g, 60, 468, "This trick ships as fast_align - the word aligner the field still defaults to.",
      { "font-size": 15.5, fill: C.ink, "font-weight": 700 });
    return { update: function (t) {
      for (var k = 0; k < gr.length; k++) O(gr[k], F(t, 0.05 + k * 0.04, 0.15 + k * 0.04));
      O(b2, F(t, 0.3, 0.42)); O(ban, F(t, 0.6, 0.75));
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
    TX(svg, 40, 54, "IBM MODEL 2, REPARAMETERIZED", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dyer et al. (NAACL 2013): a diagonal-peaked prior trains Model 2 10x faster than Model 4, better BLEU", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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