/* Neural Word Embedding as Implicit Matrix Factorization (NIPS 2014) — Omer Levy,
 * Yoav Goldberg (Bar-Ilan University). Original animation for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries. Engine shared with assets/anim/bfcl-icml2025.js.
 * Usage: <script src="assets/anim/levy-goldberg-nips2014.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* mini "image": rounded rect with a simple scene drawn inside by fn(g,x,y,w,h) */
  function miniImg(g, x, y, w, h, fill, stroke, fn) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke || C.line, "stroke-width": 2 }, grp);
    if (fn) fn(grp, x, y, w, h);
    return grp;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    /* explicit dy relative to running offset — Chrome ignores dy on empty tspans */
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  /* local phase helper: eased 0→1 as t sweeps a→b */
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- scene 1: the question ---------- */
  step("SGNS pushes observed pairs up and sampled negatives down — but what matrix are the dot products approximating?",
    "Step 1 · the question", function (g) {
    var p1 = panel(g, 60, 110, 400, 320, { title: "SGNS training loop" });
    var b1 = S("g", {}, p1);
    S("rect", { x: 90, y: 160, width: 340, height: 50, rx: 8, fill: "#1a2430", stroke: C.teal, "stroke-width": 1.5 }, b1);
    TX(b1, 260, 190, "observed pair (w, c)", { "text-anchor": "middle", fill: C.ink, "font-size": 15 });
    var e1 = eqLine(b1, 110, 240, [{ t: "log σ(w·c)      " }, { t: "← push up", m: "sub" }], { "font-size": 15 });
    var b2 = S("g", {}, p1);
    S("rect", { x: 90, y: 262, width: 340, height: 50, rx: 8, fill: "#1a2430", stroke: C.red, "stroke-width": 1.5 }, b2);
    eqLine(b2, 260, 292, [{ t: "k sampled contexts  c" }, { t: "N", m: "sub" }], { "text-anchor": "middle", fill: C.ink, "font-size": 15 });
    var e2 = eqLine(b2, 110, 342, [{ t: "k · log σ(−w·c" }, { t: "N", m: "sub" }, { t: ")   ← push down" }], { "font-size": 15 });
    var a1 = sarr(p1, 260, 212, 260, 258, C.teal);
    var a2 = sarr(p1, 260, 314, 260, 336, C.red);
    var p2 = panel(g, 500, 110, 400, 320, { title: "The unknown target" });
    var q = TX(p2, 700, 260, "?", { "text-anchor": "middle", fill: C.teal, "font-size": 72, "font-weight": 800 });
    var l1 = TX(p2, 530, 310, "At the optimum of this objective,", { "font-size": 15 });
    var l2 = TX(p2, 530, 336, "what does  w·c  equal?", { "font-size": 15, fill: C.ink });
    var l3 = TX(p2, 530, 380, "PMI? A shift? Nobody knew in 2014.", { "font-size": 14, fill: C.dim });
    return {
      update: function (t) {
        var e = ph(t, 0.02, 0.2);
        b1.setAttribute("opacity", e); a1.grow(ph(t, 0.15, 0.3));
        e2.setAttribute("opacity", ph(t, 0.18, 0.3));
        var e3 = ph(t, 0.3, 0.48);
        b2.setAttribute("opacity", e3); a2.grow(ph(t, 0.42, 0.56));
        e2.setAttribute("opacity", Math.max(e2.getAttribute("opacity") * 1, ph(t, 0.45, 0.6)));
        var eq = ph(t, 0.5, 0.65);
        q.setAttribute("opacity", eq); q.setAttribute("transform", "translate(0," + (1 - eq) * -14 + ")");
        l1.setAttribute("opacity", ph(t, 0.6, 0.72));
        l2.setAttribute("opacity", ph(t, 0.68, 0.8));
        l3.setAttribute("opacity", ph(t, 0.78, 0.92));
      }
    };
  });

  /* ---------- scene 2: the four-step derivation ---------- */
  step("Decompose per pair, differentiate, solve the quadratic in eˣ, take logs: the optimum is PMI − log k.",
    "Step 2 · the derivation", function (g) {
    var boxes = [
      ["1 · local objective", "ℓ(w,c) as a function", "of x = w·c   (eq 5)"],
      ["2 · stationarity", "dℓ/dx = 0 becomes", "a quadratic in eˣ"],
      ["3 · valid root", "y = #(w,c)·|D| /", "( #(w)·#(c)·k )"],
      ["4 · take logs", "x = PMI(w,c)", "− log k   (eq 6)"]
    ];
    var gs = [], arrows = [];
    for (var i = 0; i < 4; i++) {
      var x = 70 + i * 215;
      var grp = S("g", {}, g);
      S("rect", { x: x, y: 150, width: 190, height: 96, rx: 9, fill: "#141b23", stroke: i === 3 ? C.teal : C.line, "stroke-width": i === 3 ? 2 : 1.5 }, grp);
      TX(grp, x + 95, 180, boxes[i][0], { "text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(grp, x + 95, 206, boxes[i][1], { "text-anchor": "middle", "font-size": 13 });
      TX(grp, x + 95, 228, boxes[i][2], { "text-anchor": "middle", "font-size": 13 });
      gs.push(grp);
      if (i < 3) arrows.push(sarr(g, x + 194, 198, x + 211, 198, C.blue));
    }
    var res = eqLine(g, 330, 320, [{ t: "w·c  =  PMI(w,c) − log k" }], { "font-size": 22, fill: C.teal });
    var sub = TX(g, 480, 366, "stacked over all pairs: SGNS factorizes  M = PMI − log k   (eq 7)", { "text-anchor": "middle", "font-size": 15 });
    var note = TX(g, 480, 420, "NCE, by the same algebra, factorizes a shifted log-conditional-probability matrix.", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    return {
      update: function (t) {
        for (var i = 0; i < 4; i++) {
          gs[i].setAttribute("opacity", ph(t, 0.04 + i * 0.16, 0.16 + i * 0.16));
          if (arrows[i]) arrows[i].grow(ph(t, 0.14 + i * 0.16, 0.24 + i * 0.16));
        }
        res.setAttribute("opacity", ph(t, 0.66, 0.78));
        sub.setAttribute("opacity", ph(t, 0.76, 0.88));
        note.setAttribute("opacity", ph(t, 0.86, 0.96));
      }
    };
  });  /* ---------- scene 3: the implicit matrix and its weighting ---------- */
  step("Equation 6 stacked over all pairs is a matrix: SGNS's optimum factorizes PMI − log k, visited with frequency weighting.",
    "Step 3 · the implicit matrix", function (g) {
    var p1 = panel(g, 60, 110, 560, 340, { title: "The matrix SGNS factorizes at its optimum" });
    /* 6x4 grid of shifted-PMI cells */
    var vals = [
      [3.7, 0.4, -0.7, 1.2, 0.2, 2.1],
      [0.9, -1.6, 2.2, 0.1, 1.4, -0.3],
      [1.8, 0.6, -0.9, 2.6, 0.3, 0.8],
      [-0.5, 1.1, 0.7, -1.2, 2.9, 0.4]
    ];
    var cells = [], rings = [];
    var gx = 100, gy = 168, cw = 78, ch = 46;
    for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) {
      var v = vals[r][c];
      var x = gx + c * cw, y = gy + r * ch;
      var grp = S("g", {}, p1);
      S("rect", { x: x, y: y, width: cw - 6, height: ch - 6, rx: 5,
        fill: v > 0 ? C.teal : C.red, opacity: 0.10 + 0.42 * Math.min(1, Math.abs(v) / 3),
        stroke: v > 0 ? C.teal : C.red, "stroke-width": 1, "stroke-opacity": 0.55 }, grp);
      TX(grp, x + (cw - 6) / 2, y + 27, (v > 0 ? "+" : "") + v.toFixed(1), { "text-anchor": "middle", "font-size": 12.5, fill: C.ink });
      cells.push(grp);
      /* SGNS visit weight: frequent pairs glow orange; here highlight a few frequent cells */
      if (vals[r][c] > 1.5) rings.push({ n: S("circle", { cx: x + (cw - 6) / 2, cy: y + 22, r: 20, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, grp), v: vals[r][c] });
    }
    var eqm = eqLine(p1, 100, 408, [{ t: "M" }, { t: "ij", m: "sub" }, { t: " = w", i: 1 }, { t: "i", m: "sub" }, { t: "·c", i: 1 }, { t: "j", m: "sub" }, { t: " = PMI(w", i: 1 }, { t: "i", m: "sub" }, { t: ",c", i: 1 }, { t: "j", m: "sub" }, { t: ") − log k" }], { "font-size": 16 });
    var p2 = panel(g, 640, 110, 260, 340, { title: "Two weightings" });
    var w1 = TX(p2, 662, 170, "SGNS (stochastic):", { "font-size": 14, fill: C.ink, "font-weight": 700 });
    var w2 = TX(p2, 662, 194, "cell weight ∝ #(w,c)", { "font-size": 14, fill: C.orange });
    var w3 = TX(p2, 662, 218, "frequent pairs pulled", { "font-size": 13 });
    var w4 = TX(p2, 662, 238, "harder, rare cells ignored", { "font-size": 13 });
    var w5 = TX(p2, 662, 286, "SVD (exact):", { "font-size": 14, fill: C.ink, "font-weight": 700 });
    var w6 = TX(p2, 662, 310, "every cell weighted alike", { "font-size": 14, fill: C.blue });
    var w7 = TX(p2, 662, 334, "cheap, but ignores that", { "font-size": 13 });
    var w8 = TX(p2, 662, 354, "only frequent pairs matter", { "font-size": 13 });
    var w9 = TX(p2, 662, 402, "Exact weighted factorization", { "font-size": 13, fill: C.dim });
    var w10 = TX(p2, 662, 422, "is hard — SGNS is the proxy.", { "font-size": 13, fill: C.dim });
    return {
      update: function (t) {
        for (var i = 0; i < cells.length; i++) {
          cells[i].setAttribute("opacity", ph(t, 0.02 + (i % 24) * 0.012, 0.14 + (i % 24) * 0.012));
        }
        for (var j = 0; j < rings.length; j++) {
          rings[j].n.setAttribute("opacity", 0.85 * ph(t, 0.35 + j * 0.05, 0.5 + j * 0.05));
        }
        eqm.setAttribute("opacity", ph(t, 0.55, 0.68));
        var wt = ph(t, 0.62, 0.75);
        w1.setAttribute("opacity", wt); w2.setAttribute("opacity", wt); w3.setAttribute("opacity", wt); w4.setAttribute("opacity", wt);
        var wt2 = ph(t, 0.72, 0.85);
        w5.setAttribute("opacity", wt2); w6.setAttribute("opacity", wt2); w7.setAttribute("opacity", wt2); w8.setAttribute("opacity", wt2);
        var wt3 = ph(t, 0.84, 0.95);
        w9.setAttribute("opacity", wt3); w10.setAttribute("opacity", wt3);
      }
    };
  });

  /* ---------- scene 4: SPPMI = shift then clip ---------- */
  step("Borrowing the shift for a sparse metric: shift PMI by −log k, then clip negatives at zero — that is SPPMI.",
    "Step 4 · SPPMI", function (g) {
    var left = [[3.7, 0.4, -0.7, 1.2], [0.9, -1.6, 2.2, 0.1], [1.8, 0.6, -0.9, 2.6], [-0.5, 1.1, 0.7, -1.2]];
    var p1 = panel(g, 70, 110, 380, 300, { title: "1 · shift by −log k" });
    var p2 = panel(g, 510, 110, 380, 300, { title: "2 · clip at 0  →  SPPMI" });
    var lc = [], rc = [];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
      var v = left[r][c];
      var x1 = 105 + c * 80, y1 = 165 + r * 55;
      var g1 = S("g", {}, p1);
      S("rect", { x: x1, y: y1, width: 70, height: 44, rx: 5, fill: v > 0 ? C.teal : C.red, opacity: 0.12 + 0.4 * Math.min(1, Math.abs(v) / 3), stroke: C.line, "stroke-width": 1 }, g1);
      TX(g1, x1 + 35, y1 + 27, (v > 0 ? "+" : "") + v.toFixed(1), { "text-anchor": "middle", "font-size": 13, fill: v < 0 ? C.red : C.ink });
      lc.push(g1);
      var v2 = Math.max(v, 0);
      var x2 = 545 + c * 80, y2 = 165 + r * 55;
      var g2 = S("g", {}, p2);
      S("rect", { x: x2, y: y2, width: 70, height: 44, rx: 5, fill: v2 > 0 ? C.teal : C.dim, opacity: v2 > 0 ? 0.12 + 0.4 * Math.min(1, v2 / 3) : 0.10, stroke: C.line, "stroke-width": 1 }, g2);
      TX(g2, x2 + 35, y2 + 27, v2 > 0 ? ("+" + v2.toFixed(1)) : "0", { "text-anchor": "middle", "font-size": 13, fill: v2 > 0 ? C.ink : C.dim });
      rc.push(g2);
    }
    var ar = sarr(g, 456, 260, 504, 260, C.blue, 3);
    var eqs = eqLine(g, 265, 452, [{ t: "SPPMI", m: "sub" }, { t: "k", m: "sub" }, { t: "(w,c) = max( PMI(w,c) − log k, 0 )   (eq 12)" }], { "font-size": 17 });
    var note = TX(g, 480, 480, "sparse, exact, and aimed at SGNS's own target matrix", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    return {
      update: function (t) {
        for (var i = 0; i < lc.length; i++) {
          lc[i].setAttribute("opacity", ph(t, 0.02 + (i % 16) * 0.014, 0.14 + (i % 16) * 0.014));
          rc[i].setAttribute("opacity", ph(t, 0.42 + (i % 16) * 0.014, 0.56 + (i % 16) * 0.014));
        }
        ar.grow(ph(t, 0.36, 0.48));
        eqs.setAttribute("opacity", ph(t, 0.62, 0.76));
        note.setAttribute("opacity", ph(t, 0.78, 0.9));
      }
    };
  });  /* ---------- scene 5: Table 1 — who actually optimizes the objective ---------- */
  step("Measured against the analytic optimum, exact factorizations sit at 0% while SGD-trained SVD misses by 265%.",
    "Step 5 · Table 1 (deviation, lower is better)", function (g) {
    var p = panel(g, 80, 110, 800, 340, { title: "Table 1 · deviation from the optimal objective value" });
    var rows = [
      { lab: "PMI−log k (any k)", v: 0, col: C.teal, s: "0%" },
      { lab: "SPPMI  k=15", v: 0.00002, col: C.teal, s: "0.00002%" },
      { lab: "SGNS  k=15, d=1000", v: 5.97, col: C.blue, s: "5.97%" },
      { lab: "SVD  k=15, d=1000", v: 265, col: C.red, s: "265%" }
    ];
    var maxLog = Math.log10(266);
    var bars = [], labs = [], vals = [];
    S("line", { x1: 330, y1: 168, x2: 330, y2: 388, stroke: C.line, "stroke-width": 1.5 }, p);
    for (var i = 0; i < 4; i++) {
      var y = 190 + i * 58;
      labs.push(TX(p, 105, y + 5, rows[i].lab, { "font-size": 14, fill: C.ink }));
      var w = Math.max(2, Math.log10(rows[i].v + 1) / maxLog * 470);
      bars.push(S("rect", { x: 330, y: y - 12, width: 2, height: 24, rx: 4, fill: rows[i].col, opacity: 0.9 }, p));
      vals.push(TX(p, 330 + w + 8, y + 5, rows[i].s, { "font-size": 14, fill: rows[i].col }));
      rows[i].w = w;
    }
    var note = TX(p, 480, 424, "bar length ∝ log₁₀(deviation + 1); the two exact methods sit at the optimum", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    return {
      update: function (t) {
        for (var i = 0; i < 4; i++) {
          var e = ph(t, 0.06 + i * 0.16, 0.2 + i * 0.16);
          labs[i].setAttribute("opacity", e);
          bars[i].setAttribute("width", Math.max(2, rows[i].w * e));
          vals[i].setAttribute("opacity", ph(t, 0.16 + i * 0.16, 0.3 + i * 0.16));
        }
        note.setAttribute("opacity", ph(t, 0.74, 0.88));
      }
    };
  });

  /* ---------- scene 6: Table 2 — the headline split ---------- */
  step("On linguistic tasks the winners flip: SPPMI/SVD lead word similarity, but SGNS dominates syntactic analogy.",
    "Step 6 · Table 2 (d = 1000)", function (g) {
    var p1 = panel(g, 70, 110, 390, 330, { title: "Word similarity · WS353 (corr.)" });
    var L = [
      { lab: "SVD k=5", v: 0.691, col: C.blue },
      { lab: "SPPMI k=15", v: 0.687, col: C.teal },
      { lab: "SGNS k=15", v: 0.666, col: C.orange }
    ];
    var lb = [], lv = [];
    for (var i = 0; i < 3; i++) {
      var y = 190 + i * 62;
      lb.push(TX(p1, 95, y + 5, L[i].lab, { "font-size": 14, fill: C.ink }));
      var w = (L[i].v - 0.60) / 0.10 * 230;
      lb.push(S("rect", { x: 210, y: y - 11, width: 2, height: 22, rx: 4, fill: L[i].col, opacity: 0.9 }, p1));
      lv.push(TX(p1, 210 + w + 8, y + 5, L[i].v.toFixed(3), { "font-size": 13, fill: L[i].col }));
      L[i].w = w;
    }
    var p2 = panel(g, 500, 110, 390, 330, { title: "Syntactic analogy (accuracy)" });
    var R = [
      { lab: "SGNS k=15", v: 0.627, col: C.orange },
      { lab: "SGNS k=5", v: 0.619, col: C.orange },
      { lab: "SPPMI k=5", v: 0.466, col: C.teal },
      { lab: "SVD k=15", v: 0.208, col: C.blue }
    ];
    var rb = [], rv = [];
    for (var j = 0; j < 4; j++) {
      var y2 = 182 + j * 52;
      rb.push(TX(p2, 525, y2 + 5, R[j].lab, { "font-size": 14, fill: C.ink }));
      var w2 = Math.max(2, (R[j].v - 0.20) / 0.45 * 210);
      rb.push(S("rect", { x: 620, y: y2 - 11, width: 2, height: 22, rx: 4, fill: R[j].col, opacity: 0.9 }, p2));
      rv.push(TX(p2, 620 + w2 + 8, y2 + 5, R[j].v.toFixed(3), { "font-size": 13, fill: R[j].col }));
      R[j].w = w2;
    }
    var msg = TX(g, 480, 472, "Exact metrics win similarity; SGNS's frequency weighting wins syntactic analogy.", { "text-anchor": "middle", "font-size": 16, fill: C.ink });
    return {
      update: function (t) {
        for (var i = 0; i < 3; i++) {
          var e = ph(t, 0.05 + i * 0.12, 0.18 + i * 0.12);
          lb[i * 2].setAttribute("opacity", e);
          lb[i * 2 + 1].setAttribute("width", Math.max(2, L[i].w * e));
          lv[i].setAttribute("opacity", ph(t, 0.15 + i * 0.12, 0.28 + i * 0.12));
        }
        for (var j = 0; j < 4; j++) {
          var e2 = ph(t, 0.3 + j * 0.11, 0.42 + j * 0.11);
          rb[j * 2].setAttribute("opacity", e2);
          rb[j * 2 + 1].setAttribute("width", Math.max(2, R[j].w * e2));
          rv[j].setAttribute("opacity", ph(t, 0.4 + j * 0.11, 0.52 + j * 0.11));
        }
        msg.setAttribute("opacity", ph(t, 0.8, 0.92));
      }
    };
  });  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Neural Word Embedding as Implicit Matrix Factorization", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Levy & Goldberg (NIPS 2014): the derivation, SPPMI, and where the objective stops predicting tasks", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = null;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();