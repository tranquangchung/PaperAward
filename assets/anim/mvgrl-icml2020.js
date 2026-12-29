/* Contrastive Multi-View Representation Learning on Graphs (ICML 2020) — Hassani,
 * Khasahmadi (Autodesk AI / UC San Diego).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/mpnn-icml2017.js.
 * Usage: <script src="assets/anim/mvgrl-icml2020.js"></script>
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

  /* ================= Scene 1: one graph, two views ================= */
  var PA = [[70, 90], [150, 60], [240, 95], [310, 165], [230, 235], [120, 215], [185, 145]];
  var E_A = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 6], [6, 4]];
  var E_B = [[0, 6], [6, 3], [0, 2], [3, 5], [1, 4], [2, 6]];
  step("One graph, two congruent views",
       "View α = adjacency + features, sub-sampled; view β = graph diffusion (PPR or heat), same node ids",
       function (g) {
    var pA = panel(g, 50, 120, 400, 330, { title: "View α — raw adjacency (A, X)" });
    var pB = panel(g, 510, 120, 400, 330, { title: "View β — diffusion (S, X)" });
    var cols = [C.blue, C.orange, C.teal, C.red, C.blue, C.orange, C.teal];
    function dots(p, ox, oy) {
      var out = [];
      for (var i = 0; i < PA.length; i++) {
        out.push(S("circle", { cx: ox + PA[i][0], cy: oy + PA[i][1], r: 10, fill: cols[i],
          stroke: "#0e1217", "stroke-width": 2, opacity: 0 }, p));
      }
      return out;
    }
    function lines(p, list, ox, oy, color, w) {
      var out = [];
      for (var i = 0; i < list.length; i++) {
        out.push(S("line", { x1: ox + PA[list[i][0]][0], y1: oy + PA[list[i][0]][1],
          x2: ox + PA[list[i][1]][0], y2: oy + PA[list[i][1]][1],
          stroke: color, "stroke-width": w, opacity: 0 }, p));
      }
      return out;
    }
    var dA = dots(pA, 50, 150);
    var lA = lines(pA, E_A, 50, 150, C.dim, 2);
    var dB = dots(pB, 510, 150);
    var lB1 = lines(pB, E_A, 510, 150, C.dim, 2);
    var lB2 = lines(pB, E_B, 510, 150, C.teal, 2);
    var glow = S("circle", { cx: 510 + 185, cy: 150 + 145, r: 60, fill: C.teal, opacity: 0 }, pB);
    var ar = sarr(g, 452, 285, 508, 285, C.sub, 3);
    var arTx = TX(g, 480, 262, "diffuse", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
    var take = TX(g, 480, 476, "Sparse edges hide multi-hop community structure; diffusion reveals it.",
      { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t);
        pA.setAttribute("opacity", clamp(e * 4, 0, 1));
        var i;
        for (i = 0; i < 7; i++) dA[i].setAttribute("opacity", clamp((e - 0.08 - i * 0.02) / 0.1, 0, 1));
        for (i = 0; i < lA.length; i++) lA[i].setAttribute("opacity", clamp((e - 0.15 - i * 0.03) / 0.1, 0, 1));
        ar.grow(clamp((e - 0.4) / 0.15, 0, 1));
        arTx.setAttribute("opacity", clamp((e - 0.45) / 0.15, 0, 1));
        pB.setAttribute("opacity", clamp((e - 0.5) / 0.15, 0, 1));
        glow.setAttribute("opacity", clamp((e - 0.55) / 0.15, 0, 0.14));
        for (i = 0; i < 7; i++) dB[i].setAttribute("opacity", clamp((e - 0.55 - i * 0.015) / 0.1, 0, 1));
        for (i = 0; i < lB1.length; i++) lB1[i].setAttribute("opacity", clamp((e - 0.6 - i * 0.02) / 0.1, 0, 1));
        for (i = 0; i < lB2.length; i++) lB2[i].setAttribute("opacity", clamp((e - 0.7 - i * 0.03) / 0.1, 0, 1));
        take.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
      }
    };
  });  /* ================= Scene 2: architecture ================= */
  step("Encode each view, then read out graph vectors",
       "Dedicated GCN per view, shared node head f_ψ, JK-style readout (Eq. 4); trained with no labels",
       function (g) {
    function box(x, y, w, h, title, sub, color) {
      var p = panel(g, x, y, w, h, { title: null, fill: "#141b23" });
      S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#1a2430",
        stroke: color || C.line, "stroke-width": 1.5 }, p);
      TX(p, x + w / 2, y + h / 2 - (sub ? 4 : -5), title, { "font-size": 15, "font-weight": 700,
        "text-anchor": "middle", fill: C.ink });
      if (sub) TX(p, x + w / 2, y + h / 2 + 16, sub, { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      return p;
    }
    var inA = box(60, 140, 150, 64, "View α", "A, X  sub-sampled", C.blue);
    var inB = box(60, 336, 150, 64, "View β", "S, X  sub-sampled", C.orange);
    var gcA = box(260, 140, 130, 64, "GCN g_θ", null, C.line);
    var gcB = box(260, 336, 130, 64, "GCN g_ω", null, C.line);
    var mlp = box(440, 238, 130, 64, "MLP f_ψ", "shared", C.teal);
    var ndA = box(620, 140, 150, 64, "node reps H^α", null, C.blue);
    var ndB = box(620, 336, 150, 64, "node reps H^β", null, C.orange);
    var grA = box(810, 140, 110, 64, "graph rep", "h_g^α", C.blue);
    var grB = box(810, 336, 110, 64, "graph rep", "h_g^β", C.orange);
    var noteG = TX(g, 325, 232, "dedicated", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
    var noteR = TX(g, 745, 262, "readout (Eq. 4):", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
    var noteR2 = TX(g, 745, 280, "sum + concat + MLP f_φ", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
    var ar1 = sarr(g, 210, 172, 260, 172, C.blue);
    var ar2 = sarr(g, 210, 368, 260, 368, C.orange);
    var ar3 = sarr(g, 390, 172, 440, 254, C.blue);
    var ar4 = sarr(g, 390, 368, 440, 286, C.orange);
    var ar5 = sarr(g, 570, 254, 620, 172, C.teal);
    var ar6 = sarr(g, 570, 286, 620, 368, C.teal);
    var ar7 = sarr(g, 770, 172, 810, 172, C.blue);
    var ar8 = sarr(g, 770, 368, 810, 368, C.orange);
    var take = TX(g, 480, 476, "One GCN per view, shared node head, per-view graph readout — no labels anywhere.",
      { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t), items = [inA, inB], i;
        for (i = 0; i < 2; i++) items[i].setAttribute("opacity", clamp(e * 5, 0, 1));
        ar1.grow(clamp((e - 0.1) / 0.12, 0, 1));
        ar2.grow(clamp((e - 0.1) / 0.12, 0, 1));
        gcA.setAttribute("opacity", clamp((e - 0.15) / 0.12, 0, 1));
        gcB.setAttribute("opacity", clamp((e - 0.15) / 0.12, 0, 1));
        noteG.setAttribute("opacity", clamp((e - 0.25) / 0.12, 0, 1));
        ar3.grow(clamp((e - 0.28) / 0.12, 0, 1));
        ar4.grow(clamp((e - 0.28) / 0.12, 0, 1));
        mlp.setAttribute("opacity", clamp((e - 0.35) / 0.12, 0, 1));
        ar5.grow(clamp((e - 0.45) / 0.12, 0, 1));
        ar6.grow(clamp((e - 0.45) / 0.12, 0, 1));
        ndA.setAttribute("opacity", clamp((e - 0.52) / 0.12, 0, 1));
        ndB.setAttribute("opacity", clamp((e - 0.52) / 0.12, 0, 1));
        noteR.setAttribute("opacity", clamp((e - 0.6) / 0.12, 0, 1));
        noteR2.setAttribute("opacity", clamp((e - 0.6) / 0.12, 0, 1));
        ar7.grow(clamp((e - 0.66) / 0.12, 0, 1));
        ar8.grow(clamp((e - 0.66) / 0.12, 0, 1));
        grA.setAttribute("opacity", clamp((e - 0.72) / 0.12, 0, 1));
        grB.setAttribute("opacity", clamp((e - 0.72) / 0.12, 0, 1));
        take.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
      }
    };
  });

  /* ================= Scene 3: cross-level contrast ================= */
  step("Contrast nodes of one view vs graphs of the other",
       "Positives share the same graph; negatives come from shuffled node features (ablated in Table 5)",
       function (g) {
    var pL = panel(g, 50, 120, 230, 330, { title: "Node reps — view α", tcolor: C.blue });
    var pM = panel(g, 330, 120, 230, 330, { title: "Graph reps — view β", tcolor: C.teal });
    var pR = panel(g, 610, 120, 300, 330, { title: "Discriminator" });
    function chip(p, x, y, w, h, label, stroke, dash) {
      var a = { x: x, y: y, width: w, height: h, rx: 8, fill: "#1a2430", stroke: stroke, "stroke-width": 1.5 };
      if (dash) a["stroke-dasharray"] = "5 4";
      S("rect", a, p);
      TX(p, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    }
    var n1 = chip(pL, 75, 175, 180, 44, "node 1 of α", C.blue);
    var n2 = chip(pL, 75, 245, 180, 44, "node 2 of α", C.blue);
    var n3 = chip(pL, 75, 315, 180, 44, "node 3 of α", C.blue);
    var g1 = chip(pM, 355, 175, 180, 44, "graph 1 of β", C.teal);
    var g2 = chip(pM, 355, 245, 180, 44, "graph 2 of β", C.teal);
    var neg = chip(pM, 355, 345, 180, 44, "shuffled features", C.red, true);
    var aps = [
      sarr(g, 255, 197, 355, 197, C.teal, 2.5),
      sarr(g, 255, 197, 355, 267, C.teal, 2),
      sarr(g, 255, 267, 355, 267, C.teal, 2.5),
      sarr(g, 255, 337, 355, 267, C.teal, 2)
    ];
    var ans = [
      sarr(g, 255, 197, 355, 367, C.red, 1.8),
      sarr(g, 255, 267, 355, 367, C.red, 1.8),
      sarr(g, 255, 337, 355, 367, C.red, 1.8)
    ];
    for (var k = 0; k < ans.length; k++) {
      ans[k].g.querySelector("line").setAttribute("stroke-dasharray", "5 4");
    }
    var eqT = eqLine(g, 630, 190, [
      { t: "score = h" }, { t: "n", m: "sub" }, { t: " · h" }, { t: "g", m: "sub" }, { t: "T", m: "sup" }
    ], { "font-size": 15 });
    eqT.setAttribute("opacity", 0);
    var posLab = TX(pR, 630, 245, "positive (same graph)", { "font-size": 13, fill: C.sub, opacity: 0 });
    var posBar = S("rect", { x: 630, y: 255, width: 0, height: 20, rx: 4, fill: C.teal }, pR);
    var posVal = TX(pR, 630, 305, "0.87", { "font-size": 13, fill: C.teal, opacity: 0 });
    var negLab = TX(pR, 630, 340, "negative (shuffled)", { "font-size": 13, fill: C.sub, opacity: 0 });
    var negBar = S("rect", { x: 630, y: 350, width: 0, height: 20, rx: 4, fill: C.red }, pR);
    var negVal = TX(pR, 630, 400, "0.12", { "font-size": 13, fill: C.red, opacity: 0 });
    var take = TX(g, 480, 476, "A node must match the other view's whole-graph summary — that is the cross-level signal.",
      { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t);
        pL.setAttribute("opacity", clamp(e * 5, 0, 1));
        pM.setAttribute("opacity", clamp((e - 0.08) / 0.15, 0, 1));
        pR.setAttribute("opacity", clamp((e - 0.12) / 0.15, 0, 1));
        for (var i = 0; i < aps.length; i++) aps[i].grow(clamp((e - 0.22 - i * 0.04) / 0.15, 0, 1));
        for (i = 0; i < ans.length; i++) ans[i].grow(clamp((e - 0.35 - i * 0.04) / 0.15, 0, 1));
        eqT.setAttribute("opacity", clamp((e - 0.45) / 0.12, 0, 1));
        posLab.setAttribute("opacity", clamp((e - 0.52) / 0.12, 0, 1));
        posBar.setAttribute("width", 190 * ease(clamp((e - 0.55) / 0.15, 0, 1)));
        posVal.setAttribute("opacity", clamp((e - 0.68) / 0.1, 0, 1));
        negLab.setAttribute("opacity", clamp((e - 0.72) / 0.1, 0, 1));
        negBar.setAttribute("width", 26 * ease(clamp((e - 0.75) / 0.12, 0, 1)));
        negVal.setAttribute("opacity", clamp((e - 0.84) / 0.1, 0, 1));
        take.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
      }
    };
  });  /* ================= Scene 4: ablation — what you contrast ================= */
  step("What you contrast matters more than the estimator",
       "Table 5 ablations; NCE, JSD, NT-Xent and DV swaps move results little — the pairing does",
       function (g) {
    var pL = panel(g, 50, 120, 410, 330, { title: "Node task — Cora linear eval (%)" });
    var pR = panel(g, 500, 120, 410, 330, { title: "Graph task — MUTAG 10-fold (%)" });
    var base = 410;
    function vbars(p, x0, vals, labels, colors) {
      var bars = [], labs = [], vals2 = [];
      for (var i = 0; i < vals.length; i++) {
        var cx = x0 + 100 + i * 180;
        bars.push(S("rect", { x: cx - 42, y: base, width: 84, height: 0, rx: 4, fill: colors[i] }, p));
        labs.push(TX(p, cx, base + 24, labels[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
        vals2.push(TX(p, cx, 0, vals[i].toFixed(1), { "font-size": 15, "font-weight": 700,
          "text-anchor": "middle", fill: colors[i], opacity: 0 }));
      }
      return { bars: bars, labs: labs, vals: vals2 };
    }
    var L = vbars(pL, 50, [86.8, 83.2], ["local-global", "multi-scale"], [C.teal, C.orange]);
    var R = vbars(pR, 500, [89.7, 85.4], ["local-global", "global"], [C.teal, C.orange]);
    var dL = TX(pL, 255, 316, "Δ +3.6", { "font-size": 15, fill: C.teal, opacity: 0 });
    var dR = TX(pR, 705, 298, "Δ +4.3", { "font-size": 15, fill: C.teal, opacity: 0 });
    var axisNote = TX(g, 480, 112, "bar heights scaled from 78% to show differences",
      { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
    var take = TX(g, 480, 476, "Local-global beats global-global and multi-scale — the pairing is what matters.",
      { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    function growTo(b, h, e) { b.setAttribute("y", base - h * e); b.setAttribute("height", h * e); }
    var hL = [86.8 - 78, 83.2 - 78], hR = [89.7 - 78, 85.4 - 78];
    return {
      update: function (t) {
        var e = ease(t);
        pL.setAttribute("opacity", clamp(e * 5, 0, 1));
        pR.setAttribute("opacity", clamp((e - 0.05) / 0.15, 0, 1));
        axisNote.setAttribute("opacity", clamp((e - 0.1) / 0.12, 0, 1));
        var i;
        for (i = 0; i < 2; i++) {
          growTo(L.bars[i], hL[i] * 13, ease(clamp((e - 0.15 - i * 0.08) / 0.25, 0, 1)));
          growTo(R.bars[i], hR[i] * 13, ease(clamp((e - 0.15 - i * 0.08) / 0.25, 0, 1)));
          L.labs[i].setAttribute("opacity", clamp((e - 0.2 - i * 0.08) / 0.12, 0, 1));
          R.labs[i].setAttribute("opacity", clamp((e - 0.2 - i * 0.08) / 0.12, 0, 1));
          L.vals[i].setAttribute("y", base - hL[i] * 13 * ease(clamp((e - 0.3 + i * 0.08) / 0.25, 0, 1)) - 8);
          R.vals[i].setAttribute("y", base - hR[i] * 13 * ease(clamp((e - 0.3 + i * 0.08) / 0.25, 0, 1)) - 8);
          L.vals[i].setAttribute("opacity", clamp((e - 0.4 + i * 0.08) / 0.12, 0, 1));
          R.vals[i].setAttribute("opacity", clamp((e - 0.4 + i * 0.08) / 0.12, 0, 1));
        }
        dL.setAttribute("opacity", clamp((e - 0.6) / 0.15, 0, 1));
        dR.setAttribute("opacity", clamp((e - 0.65) / 0.15, 0, 1));
        take.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
      }
    };
  });

  /* ================= Scene 5: headline results ================= */
  step("New self-supervised records on eight benchmarks",
       "Tables 2 and 4; * = supervised with labels; MVGRL uses none (GIN-0 still leads Reddit)",
       function (g) {
    var pL = panel(g, 50, 120, 410, 330, { title: "Cora — node linear eval (%)" });
    var pR = panel(g, 500, 120, 410, 330, { title: "REDDIT-BIN — graph 10-fold (%)" });
    var base = 410;
    function bars4(p, x0, vals, labels, colors, hl) {
      var bs = [], ls = [], vs = [];
      for (var i = 0; i < 4; i++) {
        var cx = x0 + 65 + i * 95;
        bs.push(S("rect", { x: cx - 32, y: base, width: 64, height: 0, rx: 4, fill: colors[i] }, p));
        ls.push(TX(p, cx, base + 24, labels[i], { "font-size": 12, "text-anchor": "middle",
          fill: i === hl ? C.ink : C.sub, "font-weight": i === hl ? 700 : 400, opacity: 0 }));
        vs.push(TX(p, cx, 0, vals[i].toFixed(1), { "font-size": 14, "font-weight": 700,
          "text-anchor": "middle", fill: colors[i], opacity: 0 }));
      }
      return { bs: bs, ls: ls, vs: vs };
    }
    var L = bars4(pL, 50, [81.5, 83.0, 83.8, 86.8], ["GCN*", "GAT*", "DGI", "MVGRL"],
      [C.dim, C.dim, C.blue, C.teal], 3);
    var R = bars4(pR, 500, [92.4, 85.2, 84.5, 82.5], ["GIN-0*", "GAT*", "MVGRL", "InfoGraph"],
      [C.dim, C.dim, C.teal, C.blue], 2);
    var take = TX(g, 480, 476, "All 8 self-supervised records; unsupervised MVGRL beats supervised GCN and JKNet on nodes.",
      { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    function growTo(b, h, e) { b.setAttribute("y", base - h * e); b.setAttribute("height", h * e); }
    var hL = [81.5 - 78, 83.0 - 78, 83.8 - 78, 86.8 - 78];
    var hR = [92.4 - 78, 85.2 - 78, 84.5 - 78, 82.5 - 78];
    return {
      update: function (t) {
        var e = ease(t);
        pL.setAttribute("opacity", clamp(e * 5, 0, 1));
        pR.setAttribute("opacity", clamp((e - 0.05) / 0.15, 0, 1));
        var i, el;
        for (i = 0; i < 4; i++) {
          growTo(L.bs[i], hL[i] * 14, ease(clamp((e - 0.12 - i * 0.07) / 0.3, 0, 1)));
          growTo(R.bs[i], hR[i] * 14, ease(clamp((e - 0.12 - i * 0.07) / 0.3, 0, 1)));
          L.ls[i].setAttribute("opacity", clamp((e - 0.18 - i * 0.07) / 0.12, 0, 1));
          R.ls[i].setAttribute("opacity", clamp((e - 0.18 - i * 0.07) / 0.12, 0, 1));
          el = ease(clamp((e - 0.28 - i * 0.07) / 0.3, 0, 1));
          L.vs[i].setAttribute("y", base - hL[i] * 14 * el - 8);
          R.vs[i].setAttribute("y", base - hR[i] * 14 * el - 8);
          L.vs[i].setAttribute("opacity", clamp((e - 0.34 - i * 0.07) / 0.12, 0, 1));
          R.vs[i].setAttribute("opacity", clamp((e - 0.34 - i * 0.07) / 0.12, 0, 1));
        }
        take.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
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
    TX(svg, 40, 54, "Contrastive Multi-View Representation Learning on Graphs", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hassani & Khasahmadi (ICML 2020): contrast nodes of one view against graphs of the other", { "font-size": 16, fill: C.sub });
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