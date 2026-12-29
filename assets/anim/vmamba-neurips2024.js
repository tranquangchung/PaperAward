/* VMamba (NeurIPS 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/vmamba-neurips2024.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
    return ln;
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }

  /* the four flattening orders of a 4x4 grid, computed once */
  var ORDERS = (function () {
    var o = [[], [], [], []];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
      o[0].push(r * 4 + c);          /* row-major    */
      o[1].push(c * 4 + r);          /* column-major */
      o[2].push(15 - (r * 4 + c));   /* reversed row */
      o[3].push(15 - (c * 4 + r));   /* reversed col */
    }
    return o;
  })();
  var OCOL = [C.teal, C.blue, C.orange, C.purple];

  /* ---------- scene 1: Cross-Scan — four orders over one patch grid ---------- */
  step("One image is 16 patches, and a 1D model needs one flat sequence. Cross-Scan flattens the 4x4 grid four ways - row-major, column-major, and both reversed - so no single direction dominates and every patch can eventually reach every other.",
    "Cross-Scan: the same 16 patches, four traversal orders",
    function (g) {
      panel(g, 40, 110, 400, 330, "One image = 16 patches", C.blue);
      var size = 64, gap = 74, x0 = 76, y0 = 152;
      var cells = [];
      for (var i = 0; i < 16; i++) {
        var r = Math.floor(i / 4), c = i % 4;
        cells.push(S("rect", { x: x0 + c * gap, y: y0 + r * gap, width: size, height: size, rx: 6, fill: C.panel, stroke: C.line }, g));
        TX(g, x0 + c * gap + size / 2, y0 + r * gap + size / 2 + 5, "p" + i, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      var names = ["row-major   ->", "column-major   v", "reversed row   <-", "reversed col   ^"];
      panel(g, 470, 110, 450, 330, "Four scan orders", C.teal);
      var rows = [];
      for (var o = 0; o < 4; o++) {
        TX(g, 490, 178 + o * 66, names[o], { "font-size": 14, fill: OCOL[o], "font-weight": 700 });
        var sq = [];
        for (var k = 0; k < 16; k++) sq.push(S("rect", { x: 655 + k * 16, y: 164 + o * 66, width: 12, height: 12, rx: 2, fill: C.line }, g));
        rows.push(sq);
      }
      TX(g, 695, 424, "four sequences, each fed to its own S6 branch", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var u = (t * 8) % 4, oi = Math.floor(u), f = Math.floor((u - oi) * 16);
        for (var cell = 0; cell < 16; cell++) cells[cell].setAttribute("fill", C.panel);
        for (var o2 = 0; o2 < 4; o2++) {
          var cnt = o2 < oi ? 16 : o2 === oi ? f : 0;
          for (var k2 = 0; k2 < 16; k2++) rows[o2][k2].setAttribute("fill", k2 < cnt ? OCOL[o2] : C.line);
          if (o2 === oi) for (var k3 = 0; k3 < f; k3++) cells[ORDERS[o2][k3]].setAttribute("fill", OCOL[o2]);
        }
      } };
    });

  /* ---------- scene 2: the S6 recurrence sweeping one order ---------- */
  step("Each scanned sequence runs through S6: h_t = exp(dt*A) h_(t-1) + dt*B x_t, read out as y_t = C h_t. A fixed decay A clears old memory while input-dependent dt, B, C decide what to write - one linear-time pass, no pairwise comparisons.",
    "S6: one linear-time sweep per scanned order",
    function (g) {
      panel(g, 40, 110, 880, 330, "One scan path through S6", C.teal);
      TX(g, 60, 152, "h_t = e^(dt_t * A) h_(t-1)  +  dt_t * B_t x_t          y_t = C_t h_t          (A fixed; dt_t, B_t, C_t projected from x_t)", { "font-size": 15, fill: C.ink });
      var vals = [0.9, 0.2, 0.2, 0.9, 0.2, 0.9, 0.2, 0.2];
      var hv = [], h = 0;
      for (var i = 0; i < 8; i++) { h = 0.75 * h + vals[i]; hv.push(h); }
      var xb = [], hb = [], lab = [];
      for (var j = 0; j < 8; j++) {
        xb.push(box(g, 70 + j * 105, 180, 84, 40, "x_" + (j + 1), C.blue, 14));
        arrow(g, 70 + j * 105 + 42, 222, 70 + j * 105 + 42, 246, C.dim);
        hb.push(S("rect", { x: 70 + j * 105 + 12, y: 400, width: 60, height: 0, fill: C.teal, opacity: 0.8 }, g));
        lab.push(TX(g, 70 + j * 105 + 42, 394, "", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      }
      S("line", { x1: 60, y1: 400, x2: 900, y2: 400, stroke: C.line }, g);
      TX(g, 480, 424, "bars: state magnitude |h_t| - a = e^(dt*A) < 1 decays the past, new inputs overwrite it", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var act = clamp(Math.floor(t * 8.99), 0, 7);
        for (var i = 0; i < 8; i++) {
          var on = i <= act;
          var hgt = on ? hv[i] * 60 : 0;
          hb[i].setAttribute("height", hgt);
          hb[i].setAttribute("y", 400 - hgt);
          hb[i].setAttribute("opacity", i === act ? 1 : 0.55);
          lab[i].textContent = on ? hv[i].toFixed(2) : "";
          xb[i].setAttribute("stroke-width", i === act ? 3.2 : 1.8);
          xb[i].setAttribute("stroke", i === act ? C.orange : C.blue);
        }
      } };
    });

  /* ---------- scene 3: Cross-Merge into a global readout ---------- */
  step("Cross-Merge sums the four path states: y = C (h1 + h2 + h3 + h4). A patch's four directional summaries fuse into one 2D feature map, so the query patch now reads every other patch - attention-like global context at linear cost.",
    "Cross-Merge: sum the four path states into one 2D output",
    function (g) {
      var names = ["row-major", "column-major", "rev row", "rev col"];
      var rowNodes = [];
      for (var o = 0; o < 4; o++) {
        var y = 128 + o * 80, nodes = [];
        nodes.push(box(g, 60, y, 130, 52, names[o], OCOL[o], 14));
        nodes.push(arrow(g, 192, y + 26, 222, y + 26, C.dim));
        nodes.push(box(g, 224, y, 90, 52, "S6", C.line, 14));
        nodes.push(arrow(g, 316, y + 26, 346, y + 26, OCOL[o]));
        nodes.push(box(g, 348, y, 120, 52, "y" + (o + 1) + " = C h", OCOL[o], 13));
        nodes.push(arrow(g, 470, y + 26, 560, 275, OCOL[o]));
        rowNodes.push(nodes);
      }
      var merge = box(g, 562, 245, 110, 60, "sum", C.ink, 18);
      arrow(g, 674, 275, 716, 275, C.teal);
      var out = box(g, 718, 235, 190, 80, "2D feature map", C.teal, 15);
      TX(g, 813, 340, "global readout for every patch", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var pulse = S("circle", { cx: 674, cy: 275, r: 5, fill: C.ink, opacity: 0 }, g);
      return { update: function (t) {
        var ph = t * 5.4, act = Math.floor(ph);
        for (var o = 0; o < 4; o++) {
          var lit = o <= act ? 1 : 0.25;
          for (var k = 0; k < rowNodes[o].length; k++) rowNodes[o][k].setAttribute("opacity", lit);
        }
        var merged = ph >= 4;
        merge.setAttribute("stroke-width", merged ? 3.2 : 1.8);
        out.setAttribute("opacity", merged ? 1 : 0.25);
        pulse.setAttribute("opacity", merged ? 1 : 0);
        if (merged) pulse.setAttribute("cx", 674 + ((ph - 4) % 1) * 42);
      } };
    });
  /* ---------- scene 4: the masked decay matrix is the same scan ---------- */
  step("Unrolling the recurrence gives one matrix: y_i = sum over j <= i of w_ij x_j, where w_ij is C_i B_j times the cumulative decay between j and i, and the upper triangle is masked off. Same causal shape as attention - but the weights come from decay, not dot products.",
    "Eq. 4-5: decay-weighted lower triangle = the scan itself",
    function (g) {
      panel(g, 40, 110, 420, 330, "Weight matrix W (8 tokens)", C.teal);
      var n = 8, cs = 33, x0 = 112, y0 = 158;
      var m = [];
      for (var i = 0; i < n; i++) {
        m.push([]);
        for (var j = 0; j < n; j++) {
          var lower = j <= i;
          var w = lower ? Math.exp(-(i - j) * 0.55) : 0;
          m[i][j] = S("rect", { x: x0 + j * cs, y: y0 + i * cs, width: cs - 3, height: cs - 3, rx: 3,
            fill: lower ? "rgba(45,212,167," + (0.12 + 0.75 * w).toFixed(2) + ")" : "#10151b",
            stroke: lower ? "none" : C.line, opacity: 0 }, g);
        }
        TX(g, x0 - 12, y0 + i * cs + 20, String(i + 1), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
        TX(g, x0 + i * cs + 14, y0 - 10, String(i + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 250, 140, "query i", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 410, 420, "key j ->", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, 250, 432, "upper triangle masked: the future cannot leak in", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      panel(g, 500, 110, 420, 330, "Toy check at token 8", C.blue);
      var b1 = S("rect", { x: 570, y: 380, width: 90, height: 0, fill: C.teal }, g);
      var b2 = S("rect", { x: 740, y: 380, width: 90, height: 0, fill: C.blue }, g);
      S("line", { x1: 540, y1: 380, x2: 880, y2: 380, stroke: C.line }, g);
      var l1 = TX(g, 615, 370, "0.83", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var l2 = TX(g, 785, 370, "0.83", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 615, 405, "recurrence", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 785, 405, "matrix form", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var diff = TX(g, 710, 175, "max |diff| = 7e-15", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var sub2 = TX(g, 710, 205, "identical outputs, linear cost", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < n; i++) {
          var rv = clamp(t * 1.35 * n - i, 0, 1);
          for (var j = 0; j < n; j++) m[i][j].setAttribute("opacity", rv);
        }
        var e = ease(clamp(t * 1.6 - 0.4, 0, 1));
        b1.setAttribute("height", 130 * e); b1.setAttribute("y", 380 - 130 * e);
        b2.setAttribute("height", 130 * e); b2.setAttribute("y", 380 - 130 * e);
        l1.setAttribute("y", 380 - 130 * e - 8); l2.setAttribute("y", 380 - 130 * e - 8);
        var f = ease(clamp(t * 2 - 1.2, 0, 1));
        diff.setAttribute("opacity", f); sub2.setAttribute("opacity", f);
      } };
    });

  /* ---------- scene 5: receptive-field reach, one scan vs cross-scan ---------- */
  step("A single 1D scan is causal: the query patch absorbs only the patches before it - here 6 of 16. Cross-Scan unions the four orders, so the query's reach becomes all 16 patches. Global context, bought with four cheap sweeps instead of a quadratic matrix.",
    "Reach: 6/16 patches with one scan, 16/16 with Cross-Scan",
    function (g) {
      var q = 5; /* query = patch p5 (row 1, col 1) */
      function grid(px, title, tc) {
        panel(g, px, 110, 420, 300, title, tc);
        var cells = [];
        for (var i = 0; i < 16; i++) {
          var r = Math.floor(i / 4), c = i % 4;
          cells.push(S("rect", { x: px + 36 + c * 88, y: 160 + r * 56, width: 76, height: 46, rx: 5, fill: C.panel, stroke: C.line }, g));
          TX(g, px + 36 + c * 88 + 38, 160 + r * 56 + 27, "p" + i, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        }
        cells[q].setAttribute("stroke", C.red);
        cells[q].setAttribute("stroke-width", 2.6);
        return cells;
      }
      var cellsA = grid(40, "One scan: query sees the past", C.red);
      var cellsB = grid(500, "Cross-Scan: query sees all", C.teal);
      var cntA = TX(g, 250, 432, "0 / 16 patches reach the query", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var cntB = TX(g, 710, 432, "0 / 16 patches reach the query", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      return { update: function (t) {
        var e = ease(t);
        var fa = Math.floor(e * 6.99) + (e > 0 ? 1 : 0);
        var fb = Math.floor(e * 16.99) + (e > 0 ? 1 : 0);
        fa = clamp(fa, 0, 6); fb = clamp(fb, 0, 16);
        for (var i = 0; i < 16; i++) {
          cellsA[i].setAttribute("fill", i < fa ? "rgba(245,166,35,0.55)" : C.panel);
          cellsB[i].setAttribute("fill", i < fb ? "rgba(45,212,167,0.5)" : C.panel);
        }
        cntA.textContent = fa + " / 16 patches reach the query";
        cntB.textContent = fb + " / 16 patches reach the query";
      } };
    });

  /* ---------- scene 6: selectivity gates out the distractor ---------- */
  step("Selectivity makes the scan content-aware: dt, B and C are projected from each input, so the model chooses per patch what enters the state. In the toy check the distractor patch contributes 2.5e-3 of what the signal contributes - the gate doing its job.",
    "Input-dependent gating: keep the signal, suppress the distractor",
    function (g) {
      panel(g, 40, 110, 880, 120, "The gate is computed per patch, per channel", C.purple);
      TX(g, 480, 160, "dt_t = softplus(W_dt x_t)      B_t = W_B x_t      C_t = W_C x_t      contribution to h ~ dt_t * B_t * x_t", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 195, "nothing is hardcoded: irrelevant content gets small dt / B and is forgotten", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      panel(g, 40, 250, 420, 190, "Signal patch", C.teal);
      var bs = S("rect", { x: 190, y: 400, width: 120, height: 0, fill: C.teal, opacity: 0.85 }, g);
      S("line", { x1: 80, y1: 400, x2: 420, y2: 400, stroke: C.line }, g);
      var ls = TX(g, 250, 390, "", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      panel(g, 500, 250, 420, 190, "Distractor patch", C.red);
      var bd = S("rect", { x: 650, y: 400, width: 120, height: 0, fill: C.red, opacity: 0.85 }, g);
      S("line", { x1: 540, y1: 400, x2: 880, y2: 400, stroke: C.line }, g);
      var ld = TX(g, 710, 390, "", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      var ratio = TX(g, 480, 468, "contribution ratio distractor / signal = 2.5e-3", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return { update: function (t) {
        var e = ease(clamp(t * 2, 0, 1));
        var hs = 110 * e, hd = 110 * (1 - ease(clamp((t - 0.3) * 2.2, 0, 1))) + 2;
        bs.setAttribute("height", hs); bs.setAttribute("y", 400 - hs);
        bd.setAttribute("height", e > 0 ? hd : 0); bd.setAttribute("y", 400 - (e > 0 ? hd : 0));
        ls.textContent = e > 0.5 ? "enters h" : "";
        ld.textContent = e > 0.5 ? (t > 0.6 ? "gated out" : "") : "";
        ratio.setAttribute("opacity", ease(clamp(t * 2 - 1.1, 0, 1)));
      } };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "VMamba: selective state spaces see the whole image", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Four linear scans plus one merge give 2D vision global context - no attention, no positional embeddings", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg) || { update: function () {} };
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();