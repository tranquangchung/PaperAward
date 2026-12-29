/* Deep Graph Infomax (ICLR 2019, arXiv 1809.10341) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dgi-iclr2019.js"></script>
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
  function node(g, x, y, r, label, col) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x, y + 5, label, { "font-size": 13, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    return [c, t];
  }
  function edge(g, x1, y1, x2, y2, col, w, dash) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w || 1.5, "stroke-dasharray": dash || "none", opacity: 0 }, g);
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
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

  /* ============ scene 1 — no labels needed ============ */
  step("Supervised GCNs learn from 140 labels and see only two hops. DGI trains on all 2,708 Cora nodes — no labels at all.",
    "Section 1: labels are scarce on graphs; DGI manufactures its own training signal.",
    function (g) {
      TX(g, 60, 116, "No labels — every node is a teacher", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var pos = [[180, 225], [250, 190], [322, 228], [215, 292], [292, 288], [158, 302], [330, 300]];
      var links = [[0, 1], [1, 2], [0, 3], [1, 3], [2, 4], [3, 4], [0, 5], [4, 6], [2, 6]];
      var ta = TX(g, 250, 150, "supervised GCN", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var na = [], i, j;
      for (i = 0; i < pos.length; i++) {
        var colA = (i === 1 || i === 3 || i === 5) ? C.orange : C.dim;
        na.push(node(g, pos[i][0], pos[i][1], 11, "", colA));
      }
      var ea = [];
      for (i = 0; i < links.length; i++) {
        ea.push(edge(g, pos[links[i][0]][0], pos[links[i][0]][1], pos[links[i][1]][0], pos[links[i][1]][1], C.line, 1.2));
      }
      var la = TX(g, 250, 362, "140 labels · 2-hop reach", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ll = TX(g, 250, 384, "(orange = labelled)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var vs = TX(g, 480, 265, "vs", { "font-size": 18, "font-weight": 800, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var tb = TX(g, 710, 150, "DGI (unsupervised)", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var nb = [];
      for (i = 0; i < pos.length; i++) nb.push(node(g, pos[i][0] + 460, pos[i][1], 11, "", C.teal));
      var eb = [];
      for (i = 0; i < links.length; i++) {
        eb.push(edge(g, pos[links[i][0]][0] + 460, pos[links[i][0]][1], pos[links[i][1]][0] + 460, pos[links[i][1]][1], C.teal, 1.2));
      }
      var lb = TX(g, 710, 362, "all 2,708 nodes · zero labels", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 434, "DGI manufactures its own supervision: real graphs vs corrupted copies.", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.3, 0, 1));
          var e2 = ease(clamp((t - 0.34) / 0.3, 0, 1));
          show([ta, na, ea, la, ll], e1);
          show([vs], ease(clamp((t - 0.3) / 0.15, 0, 1)));
          show([tb, nb, eb, lb], e2);
          show(note, ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — the pipeline ============ */
  step("Encode the graph, pool a summary, corrupt a copy — the discriminator must tell which patches truly belong.",
    "Figure 1: patch h vs summary s, scored real (+) or fake (−).",
    function (g) {
      TX(g, 60, 116, "The spot-the-fake pipeline", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* real graph */
      var tr = TX(g, 130, 148, "REAL graph", { "font-size": 13.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var r1 = node(g, 90, 190, 12, "", C.blue), r2 = node(g, 168, 172, 12, "", C.blue), r3 = node(g, 132, 248, 12, "", C.blue);
      var re1 = edge(g, 90, 190, 168, 172, C.line, 1.2), re2 = edge(g, 168, 172, 132, 248, C.line, 1.2), re3 = edge(g, 90, 190, 132, 248, C.line, 1.2);
      /* corrupted graph */
      var tc = TX(g, 130, 318, "CORRUPTED graph", { "font-size": 13.5, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var c1 = node(g, 90, 352, 12, "", C.red), c2 = node(g, 168, 368, 12, "", C.red), c3 = node(g, 132, 424, 12, "", C.red);
      var ce1 = edge(g, 90, 352, 168, 368, C.line, 1.2), ce2 = edge(g, 168, 368, 132, 424, C.line, 1.2), ce3 = edge(g, 90, 352, 132, 424, C.line, 1.2);
      var cor = edge(g, 200, 210, 210, 340, C.red, 1.5, "4 4");
      var tcor = TX(g, 218, 282, "corrupt 𝒞", { "font-size": 13, fill: C.red, opacity: 0 });
      /* encoders */
      var enc1 = box(g, 268, 168, 108, 62, "encoder ε", C.teal, 13.5);
      var enc2 = box(g, 268, 342, 108, 62, "encoder ε", C.dim, 13.5);
      var ae1 = arrow(g, 182, 200, 262, 199, C.dim);
      var ae2 = arrow(g, 182, 372, 262, 373, C.dim);
      /* patches */
      var p1 = node(g, 448, 199, 15, "h1", C.teal);
      var p2 = node(g, 448, 373, 19, "fake", C.red);
      var ap1 = arrow(g, 380, 199, 428, 199, C.dim);
      var ap2 = arrow(g, 380, 373, 428, 373, C.dim);
      /* summary */
      var sb = box(g, 566, 258, 118, 52, "summary s", C.orange, 13.5);
      var ars = arrow(g, 396, 232, 560, 274, C.orange);
      var trs = TX(g, 430, 262, "readout R", { "font-size": 12.5, fill: C.orange, opacity: 0 });
      /* discriminator */
      var dc = node(g, 782, 284, 26, "D", C.ink);
      var ad1 = arrow(g, 466, 210, 754, 272, C.dim);
      var ad2 = arrow(g, 466, 362, 754, 296, C.dim);
      var ads = arrow(g, 688, 284, 752, 284, C.dim);
      var plus = TX(g, 842, 236, "+ real pairs", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
      var minus = TX(g, 842, 340, "− fake pairs", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
      var note = TX(g, 480, 468, "Only real patches belong to the summary — fooling D raises patch↔summary mutual information.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.28, 0, 1));
          var e2 = ease(clamp((t - 0.3) / 0.28, 0, 1));
          var e3 = ease(clamp((t - 0.6) / 0.25, 0, 1));
          show([tr, r1, r2, r3, re1, re2, re3, enc1, ae1, p1, ap1], e1);
          show([tc, c1, c2, c3, ce1, ce2, ce3, cor, tcor, enc2, ae2, p2, ap2], e2);
          show([sb, ars, trs, dc, ad1, ad2, ads], e3);
          show([plus, minus, note], ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — the corruption ============ */
  step("Corruption shuffles feature rows but keeps every edge: fake patches are plausible alone, wrong in place.",
    "Section 4.2: X-tilde = shuffled rows of X, A-tilde = A.",
    function (g) {
      TX(g, 60, 116, "The corruption: shuffle features, keep edges", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var n1 = node(g, 190, 268, 16, "1", C.sub), n2 = node(g, 430, 232, 16, "2", C.sub), n3 = node(g, 670, 276, 16, "3", C.sub);
      var e1 = edge(g, 190, 268, 430, 232, C.line, 1.4), e2 = edge(g, 430, 232, 670, 276, C.line, 1.4), e3 = edge(g, 190, 268, 670, 276, C.line, 1.4);
      /* feature chips: rect + text pairs, animated by attribute */
      function chip(col, label) {
        var r = S("rect", { x: 0, y: 0, width: 44, height: 30, rx: 6, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
        var t = TX(g, 22, 20, label, { "font-size": 14, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
        return { r: r, t: t, move: function (x, y) { r.setAttribute("x", x); r.setAttribute("y", y); t.setAttribute("x", x + 22); t.setAttribute("y", y + 20); } };
      }
      var fA = chip(C.orange, "fA"), fB = chip(C.blue, "fB"), fC = chip(C.teal, "fC");
      var tA = TX(g, 190, 190, "same edges —", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var tA2 = TX(g, 190, 212, "same features,", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var tA3 = TX(g, 190, 234, "wrong places", { "font-size": 14.5, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 380, "A fake patch is plausible in isolation but sits on the wrong node —", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 402, "so D must detect misplaced structure, not just odd feature values.", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var tag = TX(g, 670, 190, "edges stay put", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e0 = ease(clamp(t / 0.22, 0, 1));
          show([n1, n2, n3, e1, e2, e3, tA, tA2, tA3, tag], e0);
          var sw = ease(clamp((t - 0.3) / 0.4, 0, 1));
          var vis = ease(clamp((t - 0.25) / 0.1, 0, 1));
          show([[fA.r, fA.t], [fB.r, fB.t], [fC.r, fC.t]], vis);
          /* fA: node1 -> node3 ; fC: node3 -> node1 ; fB stays */
          var ax = 190 - 22 + sw * (670 - 190), ay = 310 + Math.sin(sw * Math.PI) * -46;
          var cx = 670 - 22 - sw * (670 - 190), cy = 322 + Math.sin(sw * Math.PI) * 40;
          fA.move(ax, ay); fC.move(cx, cy); fB.move(430 - 22, 278);
          show([note, note2], ease(clamp((t - 0.75) / 0.25, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — the loss ============ */
  step("BCE pushes real patch scores up and corrupted ones down — training the discriminator maximises patch–summary mutual information.",
    "Equation (1): noise-contrastive loss against the shared summary.",
    function (g) {
      TX(g, 60, 116, "Real scores up, fake scores down", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        { lab: "real h1", col: C.teal, from: 0.9, to: 0.99, y: 180 },
        { lab: "real h2", col: C.teal, from: 0.7, to: 0.95, y: 252 },
        { lab: "fake", col: C.red, from: 0.1, to: 0.02, y: 324 }
      ];
      var x0 = 330, wMax = 340;
      var labs = [], bars = [], vals = [], scT = [];
      for (var i = 0; i < rows.length; i++) {
        labs.push(TX(g, x0 - 16, rows[i].y + 16, rows[i].lab, { "font-size": 15, "font-weight": 700, fill: rows[i].col, "text-anchor": "end", opacity: 0 }));
        bars.push(S("rect", { x: x0, y: rows[i].y, width: 4, height: 22, rx: 4, fill: rows[i].col, opacity: 0 }, g));
        vals.push(rows[i].from);
        scT.push(TX(g, x0 + 12, rows[i].y + 16, "", { "font-size": 14, "font-weight": 700, fill: rows[i].col, opacity: 0 }));
      }
      var eq = TX(g, 480, 400, "loss  =  mean( log D(real) + log(1 − D(fake)) )", { "font-size": 15.5, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 430, "Maximising the discriminator = maximising patch↔summary mutual information.", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var tl = TX(g, x0, 148, "discriminator score D(patch, s)", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e0 = ease(clamp(t / 0.25, 0, 1));
          show(labs.concat(bars), e0);
          show(tl, e0);
          var e1 = ease(clamp((t - 0.3) / 0.45, 0, 1));
          for (var i = 0; i < rows.length; i++) {
            var v = rows[i].from + (rows[i].to - rows[i].from) * e1;
            bars[i].setAttribute("width", Math.max(4, wMax * v));
            scT[i].setAttribute("x", x0 + Math.max(4, wMax * v) + 10);
            scT[i].textContent = v.toFixed(2);
          }
          show(scT, e0);
          show(eq, ease(clamp((t - 0.6) / 0.2, 0, 1)));
          show(note, ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — freeze and probe ============ */
  step("After training, the encoder is frozen and a plain logistic regression on the embeddings does the classifying.",
    "Section 4.3: 20 labels per class, logistic head, 50 runs.",
    function (g) {
      TX(g, 60, 116, "Freeze the encoder, fit a linear probe", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var b1 = box(g, 90, 220, 170, 74, "GCN encoder", C.teal, 15);
      var fz = TX(g, 175, 320, "❄ frozen — D thrown away", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var b2 = box(g, 340, 220, 170, 74, "512-d embeddings", C.sub, 15);
      var b3 = box(g, 590, 220, 200, 74, "logistic regression", C.orange, 15);
      var lb3 = TX(g, 690, 320, "20 labels per class", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var a1 = arrow(g, 264, 257, 334, 257, C.dim);
      var a2 = arrow(g, 514, 257, 584, 257, C.dim);
      var out = TX(g, 855, 252, "82.3%", { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var out2 = TX(g, 855, 280, "Cora", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var a3 = arrow(g, 794, 257, 822, 257, C.dim);
      var note = TX(g, 480, 400, "No fine-tuning, no graph-specific head — the embedding quality is the claim.", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.3, 0, 1));
          show([b1, a1, b2, a2, b3, a3], e1);
          show([fz, lb3], ease(clamp((t - 0.35) / 0.2, 0, 1)));
          show([out, out2], ease(clamp((t - 0.6) / 0.2, 0, 1)));
          show(note, ease(clamp((t - 0.82) / 0.18, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("On Cora and Citeseer, zero-label DGI embeddings beat the supervised GCN; on Reddit it tops all unsupervised rivals.",
    "Table 2: accuracy %, 20 labels per class.",
    function (g) {
      TX(g, 60, 116, "Unsupervised beats supervised (Table 2)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* legend */
      S("rect", { x: 300, y: 152, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      TX(g, 322, 164, "GCN (supervised)", { "font-size": 14, fill: C.sub });
      S("rect", { x: 470, y: 152, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 492, 164, "DGI (unsup)", { "font-size": 14, fill: C.sub });
      /* bars: baseline y=380, scale (v-60)*5 */
      var base = 380;
      var defs = [
        { x: 268, v: 81.5, col: C.blue, lab: "81.5", lc: C.sub },
        { x: 314, v: 82.3, col: C.teal, lab: "82.3", lc: C.teal },
        { x: 400, v: 70.3, col: C.blue, lab: "70.3", lc: C.sub },
        { x: 446, v: 71.8, col: C.teal, lab: "71.8", lc: C.teal }
      ];
      var bars = [], vls = [], i;
      for (i = 0; i < defs.length; i++) {
        var h = (defs[i].v - 60) * 5;
        bars.push(S("rect", { x: defs[i].x, y: base, width: 38, height: 0, rx: 3, fill: defs[i].col, opacity: 0 }, g));
        vls.push(TX(g, defs[i].x + 19, base - h - 8, defs[i].lab, { "font-size": 14, "font-weight": 700, fill: defs[i].lc, "text-anchor": "middle", opacity: 0 }));
      }
      S("line", { x1: 240, y1: base, x2: 520, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var gc = TX(g, 310, 410, "Cora", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var gt = TX(g, 442, 410, "Citeseer", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var gw = S("g", { opacity: 0 }, g);
      var counters = makeCounters(gw, [
        { x: 572, c: C.teal, label: "Cora DGI" },
        { x: 730, c: C.teal, label: "Citeseer DGI" },
        { x: 888, c: C.orange, label: "Reddit F1" }
      ]);
      return {
        update: function (t) {
          var e0 = ease(clamp(t / 0.25, 0, 1));
          show(bars, e0);
          show([gc, gt], e0);
          var e1 = ease(clamp((t - 0.3) / 0.45, 0, 1));
          for (i = 0; i < defs.length; i++) {
            var h = (defs[i].v - 60) * 5 * e1;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vls[i].setAttribute("y", base - h - 8);
          }
          show(vls, e1);
          var e4 = ease(clamp((t - 0.78) / 0.22, 0, 1));
          gw.setAttribute("opacity", e4);
          counters.set(["82.3", "71.8", "0.940"]);
        }
      };
    });

  /* ---------- engine boilerplate ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Deep Graph Infomax: labels from a fake graph", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Unsupervised graph pretraining — spot the corrupted patch, and every node teaches.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();