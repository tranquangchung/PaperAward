/* ALiBi (ICLR 2022, arXiv 2108.12409): Train Short, Test Long — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/socher-emnlp2013.js.
 * Usage: <script src="assets/anim/alibi-iclr2022.js"></script>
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
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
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
  /* vertical dashed arrow pointing down */
  function darr(g, x, y1, y2, color, w) {
    var ln = S("line", { x1: x, y1: y1, x2: x, y2: y2, stroke: color, "stroke-width": w || 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
    var hd = S("path", { d: "M" + x + " " + y2 + " l-5 -9 h10 z", fill: color, opacity: 0 }, g);
    return {
      g: ln, hd: hd,
      grow: function (e) {
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function nfmt(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- scene 1: the length-extrapolation failure ---------- */
  step("position encodings break past the training length — ALiBi keeps improving",
       "WikiText-103, trained L=512: sinusoidal 20.05→43.54 PPL at 1024 tok; ALiBi 19.73→18.73 (Table 2)",
       function (g) {
    var x0 = 110, x1 = 590, base = 380, top = 150;
    function xt(tok) { return x0 + (tok - 256) / (1792) * (x1 - x0); }
    function yp(p) { return base - (p - 15) / (55 - 15) * (base - top); }
    /* axes */
    S("line", { x1: x0, y1: base, x2: x1 + 20, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: x0, y1: base, x2: x0, y2: top - 14, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, x0 + 240, base + 44, "input length (tokens)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    TX(g, x0 - 12, top - 4, "PPL", { "font-size": 13, "text-anchor": "end", fill: C.dim });
    [512, 1024, 1536, 2048].forEach(function (tk) {
      TX(g, xt(tk), base + 20, String(tk), { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: xt(tk), y1: base, x2: xt(tk), y2: base + 5, stroke: C.dim }, g);
    });
    /* train-length marker */
    var trl = S("line", { x1: xt(512), y1: base, x2: xt(512), y2: top - 6, stroke: C.sub, "stroke-width": 1.5, "stroke-dasharray": "6 5", opacity: 0 }, g);
    var trt = TX(g, xt(512) + 8, top + 4, "train length L = 512", { "font-size": 13, fill: C.sub, opacity: 0 });
    /* curves (schematic through the paper's anchor points) */
    var sinPts = [[512, 20.05], [640, 22.5], [768, 26.5], [896, 33], [1024, 43.54], [1280, 49], [1536, 53.5]];
    var aliPts = [[512, 19.73], [640, 19.38], [768, 19.14], [1024, 18.73], [1280, 18.4], [1536, 18.1]];
    function pathFor(pts, t) {
      var n = Math.max(2, Math.ceil(pts.length * t)), d = "", i;
      for (i = 0; i < n; i++) d += (i ? " L" : "M") + xt(pts[i][0]).toFixed(1) + " " + yp(pts[i][1]).toFixed(1);
      return d;
    }
    var sinP = S("path", { d: pathFor(sinPts, 0.01), stroke: C.red, "stroke-width": 3, fill: "none", opacity: 0 }, g);
    var aliP = S("path", { d: pathFor(aliPts, 0.01), stroke: C.teal, "stroke-width": 3, fill: "none", opacity: 0 }, g);
    var sinLab = TX(g, xt(1536) - 4, yp(53.5) - 10, "sinusoidal", { "font-size": 13, "text-anchor": "end", fill: C.red, opacity: 0 });
    var aliLab = TX(g, xt(1536) - 4, yp(18.1) - 12, "ALiBi", { "font-size": 13, "text-anchor": "end", fill: C.teal, opacity: 0 });
    /* probe */
    var probe = S("line", { x1: xt(512), y1: base, x2: xt(512), y2: top, stroke: C.ink, "stroke-width": 1, opacity: 0 }, g);
    var dotS = S("circle", { cx: xt(512), cy: yp(20.05), r: 5, fill: C.red, opacity: 0 }, g);
    var dotA = S("circle", { cx: xt(512), cy: yp(19.73), r: 5, fill: C.teal, opacity: 0 }, g);
    /* right panel */
    var rTitle = TX(g, 660, 168, "at 1024 tokens", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
    var rows = [
      TX(g, 660, 202, "sinusoidal  43.54", { "font-size": 15, fill: C.red, opacity: 0 }),
      TX(g, 660, 230, "rotary  21.37", { "font-size": 15, fill: C.sub, opacity: 0 }),
      TX(g, 660, 258, "T5 bias  18.79  (trains 2× slower)", { "font-size": 15, fill: C.sub, opacity: 0 }),
      TX(g, 660, 286, "ALiBi  18.73", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 })
    ];
    var punch = TX(g, 660, 336, "only ALiBi improves with length", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
    var punch2 = TX(g, 660, 360, "no unseen position regime is ever entered", { "font-size": 13, fill: C.sub, opacity: 0 });
    return {
      update: function (t) {
        trl.setAttribute("opacity", ease(t / 0.1));
        trt.setAttribute("opacity", ease(t / 0.1));
        sinP.setAttribute("opacity", ease((t - 0.05) / 0.1));
        aliP.setAttribute("opacity", ease((t - 0.05) / 0.1));
        var ce = ease((t - 0.12) / 0.15);
        sinP.setAttribute("d", pathFor(sinPts, ce));
        aliP.setAttribute("d", pathFor(aliPts, ce));
        sinLab.setAttribute("opacity", ease((t - 0.25) / 0.1));
        aliLab.setAttribute("opacity", ease((t - 0.25) / 0.1));
        var pe = ease((t - 0.3) / 0.5);
        var tok = lerp(512, 1536, pe);
        probe.setAttribute("opacity", pe > 0 ? 0.5 : 0);
        probe.setAttribute("x1", xt(tok)); probe.setAttribute("x2", xt(tok));
        dotS.setAttribute("opacity", pe > 0 ? 1 : 0);
        dotA.setAttribute("opacity", pe > 0 ? 1 : 0);
        dotS.setAttribute("cx", xt(tok)); dotA.setAttribute("cx", xt(tok));
        dotS.setAttribute("cy", yp(lerp(20.05, 53.5, pe)));
        dotA.setAttribute("cy", yp(lerp(19.73, 18.1, pe)));
        rTitle.setAttribute("opacity", ease((t - 0.3) / 0.1));
        rows.forEach(function (r, i) { r.setAttribute("opacity", ease((t - 0.4 - i * 0.08) / 0.1)); });
        punch.setAttribute("opacity", ease((t - 0.78) / 0.1));
        punch2.setAttribute("opacity", ease((t - 0.86) / 0.1));
      }
    };
  });

  /* ---------- scene 2: the method — scores + linear ramp ---------- */
  step("the whole method: add a static linear ramp to attention scores",
       "softmax(qᵢKᵀ + m·[−(i−1),…,−1,0]) — no position embeddings, no √dₖ scaling, m fixed before training",
       function (g) {
    var eq = TX(g, 480, 132, "softmax( qᵢ Kᵀ  +  m · [−(i−1), …, −2, −1, 0] )", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var note = TX(g, 480, 160, "m is head-specific and never learned — everything else in the sublayer is unmodified", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var N = 7, CS = 24;
    function grid(gx, gy, header, color, bias) {
      var cells = [], r, c;
      TX(g, gx + N * CS / 2, gy - 12, header, { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      for (r = 0; r < N; r++) for (c = 0; c <= r; c++) {
        var dist = r - c;
        var a = bias ? 0.12 + 0.8 * (dist / (N - 1)) : 0.10 + 0.03 * ((r * 7 + c) % 3);
        var cell = S("rect", { x: gx + c * CS + 1, y: gy + r * CS + 1, width: CS - 2, height: CS - 2, rx: 3, fill: color, opacity: 0 }, g);
        cells.push({ el: cell, r: r, c: c, a: a, bias: bias });
      }
      S("rect", { x: gx, y: gy, width: N * CS, height: N * CS, rx: 6, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      return cells;
    }
    var cellsA = grid(130, 200, "scores  qᵢ·Kᵀ  (content only)", C.blue, false);
    var plus = TX(g, 366, 292, "+", { "font-size": 34, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var cellsB = grid(420, 200, "+ bias  −m·(i−j)   (·m)", C.red, true);
    var ar1 = arrow(g, 610, 292, 46, C.orange, 2.5);
    var smT = TX(g, 700, 286, "softmax", { "font-size": 16, "font-weight": 700, fill: C.orange, opacity: 0 });
    var smT2 = TX(g, 700, 310, "as usual → weights → ·V", { "font-size": 13, fill: C.sub, opacity: 0 });
    var smB2 = S("rect", { x: 690, y: 250, width: 170, height: 74, rx: 10, fill: "rgba(245,166,35,0.08)", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
    var foot = TX(g, 480, 430, "penalty per unit distance is constant → attention must earn distance", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        eq.setAttribute("opacity", ease(t / 0.08));
        note.setAttribute("opacity", ease((t - 0.06) / 0.08));
        cellsA.forEach(function (cl) { cl.el.setAttribute("opacity", ease((t - 0.12) / 0.15) * (cl.a + 0.15)); });
        plus.setAttribute("opacity", ease((t - 0.3) / 0.08));
        cellsB.forEach(function (cl) {
          var st = 0.34 + (cl.r + cl.c) / (2 * (N - 1)) * 0.24;
          cl.el.setAttribute("opacity", ease((t - st) / 0.1) * (0.25 + cl.a));
        });
        ar1.grow(ease((t - 0.62) / 0.1));
        smB2.setAttribute("opacity", ease((t - 0.66) / 0.1));
        smT.setAttribute("opacity", ease((t - 0.7) / 0.1));
        smT2.setAttribute("opacity", ease((t - 0.74) / 0.1));
        foot.setAttribute("opacity", ease((t - 0.82) / 0.12));
      }
    };
  });

  /* ---------- scene 3: head slopes → different receptive fields ---------- */
  step("one fixed recipe, many receptive fields: geometric head slopes",
       "8 heads: slopes 1/2¹ … 1/2⁸ · trainable slopes failed to extrapolate and slowed training by 3%",
       function (g) {
    TX(g, 220, 140, "slopes for n = 8 heads (fixed)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var slopes = ["1/2", "1/4", "1/8", "1/16", "1/32", "1/64", "1/128", "1/256"];
    var ticks = [], i;
    for (i = 0; i < 8; i++) {
      var y = 170 + i * 28;
      TX(g, 96, y + 12, "h=" + (i + 1), { "font-size": 13, fill: C.dim });
      TX(g, 150, y + 12, "m = " + slopes[i], { "font-size": 13, fill: C.sub });
      ticks.push(S("rect", { x: 232, y: y, width: 0, height: 14, rx: 3, fill: C.teal, opacity: 0.85 }, g));
    }
    var rule = TX(g, 96, 412, "rule for n heads: start 2^(−8/n), ratio 2^(−8/n)", { "font-size": 14, fill: C.sub, opacity: 0 });
    var rule2 = TX(g, 96, 434, "set once, reused across datasets and sizes", { "font-size": 14, fill: C.sub, opacity: 0 });
    /* right: decay curves attention weight vs distance */
    var ax0 = 500, ax1 = 900, aby = 380, atop = 180;
    S("line", { x1: ax0, y1: aby, x2: ax1 + 14, y2: aby, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: ax0, y1: aby, x2: ax0, y2: atop - 10, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, ax0 + 200, aby + 24, "distance from query (tokens)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    TX(g, ax0 - 10, atop - 2, "weight", { "font-size": 13, "text-anchor": "end", fill: C.dim });
    function cx(d) { return ax0 + d / 16 * (ax1 - ax0); }
    function cy(w) { return aby - w * (aby - atop); }
    function decPath(m, t) {
      var n = Math.max(2, Math.ceil(64 * t)), d = "", k, dd;
      for (k = 0; k < n; k++) {
        dd = k / 4; /* 0..16 */
        d += (k ? " L" : "M") + cx(dd).toFixed(1) + " " + cy(Math.exp(-m * dd)).toFixed(1);
      }
      return d;
    }
    var c1 = S("path", { d: decPath(0.5, 0.01), stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
    var c2 = S("path", { d: decPath(0.125, 0.01), stroke: C.orange, "stroke-width": 3, fill: "none" }, g);
    var c3 = S("path", { d: decPath(0.004, 0.01), stroke: C.blue, "stroke-width": 3, fill: "none" }, g);
    var l1 = TX(g, cx(4) + 6, cy(0.16) - 6, "steep: local heads", { "font-size": 13, fill: C.teal, opacity: 0 });
    var l2 = TX(g, cx(9) + 6, cy(0.4) - 8, "medium", { "font-size": 13, fill: C.orange, opacity: 0 });
    var l3 = TX(g, cx(10) + 6, cy(0.98) + 16, "shallow: long reach", { "font-size": 13, fill: C.blue, opacity: 0 });
    return {
      update: function (t) {
        ticks.forEach(function (tk, k) {
          tk.setAttribute("width", ease((t - 0.05 - k * 0.03) / 0.15) * (26 + k * 20));
        });
        rule.setAttribute("opacity", ease((t - 0.35) / 0.12));
        rule2.setAttribute("opacity", ease((t - 0.42) / 0.12));
        var ce = ease((t - 0.3) / 0.4);
        c1.setAttribute("d", decPath(0.5, ce));
        c2.setAttribute("d", decPath(0.125, ce));
        c3.setAttribute("d", decPath(0.004, ce));
        l1.setAttribute("opacity", ease((t - 0.6) / 0.1));
        l2.setAttribute("opacity", ease((t - 0.68) / 0.1));
        l3.setAttribute("opacity", ease((t - 0.76) / 0.1));
      }
    };
  });

  /* ---------- scene 4: fold into the mask → zero runtime cost ---------- */
  step("zero runtime cost: the bias rides inside the causal mask",
       "Table 1: ALiBi 28.3k WPS vs sinusoidal 28.5k (train) — within 1%; mask grows L×L → n×L×L (+~100MB)",
       function (g) {
    TX(g, 210, 150, "the mask trick", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var MS = 110;
    var masks = [], i;
    for (i = 7; i >= 0; i--) {
      masks.push(S("rect", { x: 150 + i * 3, y: 175 + i * 3, width: MS, height: MS, rx: 6, fill: "rgba(90,167,240," + (0.05 + i * 0.02) + ")", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g));
    }
    /* causal pattern inside the front mask */
    var tri = S("path", { d: "M150 175 L150 " + (175 + MS) + " L" + (150 + MS) + " 175 Z", fill: "rgba(90,167,240,0.25)", opacity: 0 }, g);
    var m1 = TX(g, 210, 330, "L×L causal mask", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var m2 = TX(g, 210, 352, "→ n×L×L: one slope per head (+~100MB)", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    /* right: train speed bars */
    TX(g, 660, 150, "training speed (Table 1, V100)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var bars = [], vals = [
      { lab: "sinusoidal", v: 28.5, c: C.sub },
      { lab: "ALiBi", v: 28.3, c: C.teal },
      { lab: "T5 bias", v: 14.4, c: C.red }
    ];
    var base = 360, maxH = 170;
    vals.forEach(function (d, k) {
      var x = 540 + k * 90, h = d.v / 30 * maxH;
      var r = S("rect", { x: x, y: base, width: 52, height: 0, rx: 4, fill: d.c, opacity: 0.9 }, g);
      var vt = TX(g, x + 26, base - h - 8, d.v + "k", { "font-size": 14, "font-weight": 700, fill: d.c, "text-anchor": "middle", opacity: 0 });
      TX(g, x + 26, base + 22, d.lab, { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      bars.push({ r: r, vt: vt, h: h });
    });
    S("line", { x1: 520, y1: base, x2: 830, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, 660, 408, "words per second (higher = better)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var ct = makeCounters(g, [
      { x: 210, label: "extra ops added", c: C.teal },
      { x: 480, label: "speed vs sinusoidal", c: C.ink },
      { x: 780, label: "mask memory cost", c: C.orange }
    ]);
    return {
      update: function (t) {
        masks.forEach(function (m, k) { m.setAttribute("opacity", ease((t - 0.08 - k * 0.04) / 0.12)); });
        tri.setAttribute("opacity", ease(t / 0.1) * 0.9);
        m1.setAttribute("opacity", ease((t - 0.4) / 0.1));
        m2.setAttribute("opacity", ease((t - 0.48) / 0.1));
        bars.forEach(function (b, k) {
          var e = ease((t - 0.2 - k * 0.12) / 0.25);
          b.r.setAttribute("height", b.h * e);
          b.r.setAttribute("y", base - b.h * e);
          b.vt.setAttribute("opacity", e);
          b.vt.setAttribute("y", base - b.h * e - 8);
        });
        var ce = ease((t - 0.6) / 0.2);
        ct.set(["0", "−0.7%", "+100 MB"]);
        ct.hide(ce);
      }
    };
  });

  /* ---------- scene 5: 1.3B scale, train short wins (Table 11) ---------- */
  step("at 1.3B scale, training short wins: half the length, same quality",
       "same 5.5k GPU-hours: ALiBi L=512 vs sinusoidal L=1024 — 24.6 vs 26.2 GB, 50.0k vs 46.7k updates (Table 11)",
       function (g) {
    S("rect", { x: 300, y: 136, width: 16, height: 16, rx: 3, fill: C.sub }, g);
    TX(g, 324, 149, "sinusoidal (2× length)", { "font-size": 14, fill: C.sub });
    S("rect", { x: 540, y: 136, width: 16, height: 16, rx: 3, fill: C.teal }, g);
    TX(g, 564, 149, "ALiBi (half length)", { "font-size": 14, fill: C.teal });
    var groups = [
      { title: "memory (GB)", a: 26.2, b: 24.6, max: 30, fa: 1, fb: 1 },
      { title: "updates (k)", a: 46.7, b: 50.0, max: 55, fa: 1, fb: 1 },
      { title: "PPL @1024", a: 9.24, b: 9.30, max: 10, fa: 2, fb: 2 }
    ];
    var base = 360, maxH = 160, pairs = [];
    groups.forEach(function (gr, k) {
      var c = 200 + k * 280;
      TX(g, c, 186, gr.title, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: c - 70, y1: base, x2: c + 70, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var ra = S("rect", { x: c - 52, y: base, width: 46, height: 0, rx: 4, fill: C.sub, opacity: 0.85 }, g);
      var rb = S("rect", { x: c + 6, y: base, width: 46, height: 0, rx: 4, fill: C.teal, opacity: 0.9 }, g);
      var va = TX(g, c - 29, base - 8, gr.a.toFixed(gr.fa), { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var vb = TX(g, c + 29, base - 8, gr.b.toFixed(gr.fb), { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      pairs.push({ ra: ra, rb: rb, va: va, vb: vb, ha: gr.a / gr.max * maxH, hb: gr.b / gr.max * maxH });
    });
    var ct = makeCounters(g, [
      { x: 240, label: "memory at equal quality", c: C.teal },
      { x: 480, label: "more updates in the hour", c: C.ink },
      { x: 740, label: "ALiBi PPL @1024", c: C.teal }
    ]);
    return {
      update: function (t) {
        pairs.forEach(function (p, k) {
          var e = ease((t - 0.12 - k * 0.14) / 0.3);
          p.ra.setAttribute("height", p.ha * e);
          p.ra.setAttribute("y", base - p.ha * e);
          p.rb.setAttribute("height", p.hb * e);
          p.rb.setAttribute("y", base - p.hb * e);
          p.va.setAttribute("opacity", e);
          p.va.setAttribute("y", base - p.ha * e - 8);
          p.vb.setAttribute("opacity", e);
          p.vb.setAttribute("y", base - p.hb * e - 8);
        });
        ct.set(["−6%", "+3.3k", "9.30"]);
        ct.hide(ease((t - 0.65) / 0.2));
      }
    };
  });

  /* ---------- scene 6: the headline, Table 12 ---------- */
  step("the headline: sinusoidal collapses past training length, ALiBi holds",
       "CC100+RoBERTa, 50k updates: PPL @2048 — sinusoidal L=512 hits 105.42; ALiBi L=512 holds 9.54",
       function (g) {
    var base = 380, maxH = 200, maxV = 110;
    var bars = [
      { lab: "Sin L=512", v: 105.42, c: C.red },
      { lab: "ALiBi L=512", v: 9.54, c: C.teal },
      { lab: "Sin L=1024", v: 48.85, c: "rgba(244,88,122,0.55)" },
      { lab: "ALiBi L=1024", v: 8.92, c: "rgba(45,212,167,0.55)" }
    ];
    var els = [];
    bars.forEach(function (d, k) {
      var c = 210 + k * 180, h = d.v / maxV * maxH;
      var r = S("rect", { x: c - 35, y: base, width: 70, height: 0, rx: 5, fill: d.c }, g);
      var vt = TX(g, c, base - h - 10, String(d.v), { "font-size": 16, "font-weight": 800, fill: d.c === C.red ? C.red : d.c, "text-anchor": "middle", opacity: 0 });
      TX(g, c, base + 22, d.lab, { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      els.push({ r: r, vt: vt, h: h });
    });
    S("line", { x1: 140, y1: base, x2: 830, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    var punch = TX(g, 480, 150, "collapse vs hold — train short, test long", { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [
      { x: 240, label: "sinusoidal PPL @2048", c: C.red },
      { x: 480, label: "ALiBi PPL @2048", c: C.teal },
      { x: 740, label: "gap", c: C.orange }
    ]);
    return {
      update: function (t) {
        els.forEach(function (b, k) {
          var e = ease((t - 0.1 - k * 0.13) / 0.3);
          b.r.setAttribute("height", b.h * e);
          b.r.setAttribute("y", base - b.h * e);
          b.vt.setAttribute("opacity", e);
          b.vt.setAttribute("y", base - b.h * e - 10);
        });
        punch.setAttribute("opacity", ease((t - 0.72) / 0.12));
        ct.set(["105.42", "9.54", "11×"]);
        ct.hide(ease((t - 0.6) / 0.2));
      }
    };
  });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ALiBi: Train Short, Test Long", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A fixed linear penalty on attention distance replaces position embeddings — and extrapolates (ICLR 2022)", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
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
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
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