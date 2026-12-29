/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* JK-Nets scenes 1-2 */
step("A k-layer GCN averages exactly its k-hop neighborhood",
     "One radius for every node: too small to reach far labels, too big for smooth regions",
     function (g) {
  var cx = 300, cy = 265, i, a;
  var gDisk = S("g", {}, g), gMid = S("g", {}, g), gFar = S("g", {}, g), gTxt = S("g", {}, g);
  S("circle", { cx: cx, cy: cy, r: 142, fill: C.teal, "fill-opacity": 0.06, stroke: C.teal, "stroke-dasharray": "6 6", "stroke-opacity": 0.55 }, gDisk);
  TX(gDisk, cx, cy - 152, "GCN(2) view: 2 hops", { "text-anchor": "middle", fill: C.teal, "font-size": 15 });
  var ring1 = [], ring2 = [], far = [[cx + 215, cy - 60], [cx + 235, cy + 40], [cx + 60, cy + 215]];
  for (i = 0; i < 6; i++) { a = Math.PI * 2 * i / 6 + 0.3; ring1.push([cx + 70 * Math.cos(a), cy + 70 * Math.sin(a)]); }
  for (i = 0; i < 10; i++) { a = Math.PI * 2 * i / 10 + 0.15; ring2.push([cx + 132 * Math.cos(a), cy + 132 * Math.sin(a)]); }
  function edge(p, q, parent) { S("line", { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: C.line, "stroke-width": 1.4 }, parent); }
  for (i = 0; i < ring1.length; i++) edge([cx, cy], ring1[i], gDisk);
  for (i = 0; i < ring2.length; i++) {
    var best = 0, bd = 1e9, j, dx, dy, d;
    for (j = 0; j < ring1.length; j++) { dx = ring2[i][0] - ring1[j][0]; dy = ring2[i][1] - ring1[j][1]; d = dx * dx + dy * dy; if (d < bd) { bd = d; best = j; } }
    edge(ring1[best], ring2[i], gMid);
  }
  for (i = 0; i < ring1.length; i++) S("circle", { cx: ring1[i][0], cy: ring1[i][1], r: 7, fill: C.blue }, gDisk);
  for (i = 0; i < ring2.length; i++) S("circle", { cx: ring2[i][0], cy: ring2[i][1], r: 6, fill: C.slate, stroke: C.dim, "stroke-width": 1 }, gMid);
  S("circle", { cx: cx, cy: cy, r: 11, fill: C.teal }, gDisk);
  for (i = 0; i < far.length; i++) {
    edge(ring2[(i * 3) % ring2.length], far[i], gFar);
    S("circle", { cx: far[i][0], cy: far[i][1], r: 7, fill: C.orange }, gFar);
  }
  TX(gFar, cx + 150, cy + 120, "3+ hops: out of reach in 2 layers", { fill: C.orange, "font-size": 15 });
  var lines = ["Layer 1: average neighbors", "Layer 2: average their neighbors", "=> every node gets ONE fixed radius", "Hubs and far labels need more;", "smooth regions need less."];
  for (i = 0; i < lines.length; i++) TX(gTxt, 600, 190 + i * 30, lines[i], { "font-size": 16, fill: i < 2 ? C.sub : C.ink });
  TX(gTxt, 600, 360, "Deeper GCNs often do worse", { fill: C.dim, "font-size": 14 });
  return {
    update: function (t) { fade([gDisk, gMid, gFar, gTxt], clamp(t * 1.7, 0, 1)); }
  };
});

step("Theorem 1: after k layers, influence is a k-step random walk",
     "Equal activation probability rho: influence spreads exactly like a walker hopping to random neighbors",
     function (g) {
  var panels = [
    { cx: 170, title: "(a) 4 steps at core", litAll: true },
    { cx: 480, title: "(b) 4 steps at tree", litMax: 2 },
    { cx: 790, title: "(c) 5 steps at tree", litMax: 3 }
  ];
  var groups = [], i, p;
  for (i = 0; i < panels.length; i++) {
    p = panels[i];
    var gg = S("g", {}, g); groups.push(gg);
    if (p.litAll) {
      var pts = [[0, 0], [-45, -30], [45, -30], [-60, 20], [60, 20], [-25, -65], [25, -65], [-25, 60], [25, 60], [-80, -55], [80, -50], [0, -95], [-95, 55], [95, 60]];
      for (var j = 0; j < pts.length; j++) {
        for (var k = j + 1; k < pts.length; k++) {
          if ((pts[k][0] - pts[j][0]) * (pts[k][0] - pts[j][0]) + (pts[k][1] - pts[j][1]) * (pts[k][1] - pts[j][1]) < 55 * 55)
            S("line", { x1: p.cx + pts[j][0], y1: 250 + pts[j][1], x2: p.cx + pts[k][0], y2: 250 + pts[k][1], stroke: C.line, "stroke-width": 1 }, gg);
        }
      }
      for (j = 0; j < pts.length; j++) S("circle", { cx: p.cx + pts[j][0], cy: 250 + pts[j][1], r: 6, fill: C.teal }, gg);
      S("rect", { x: p.cx - 7, y: 243, width: 14, height: 14, fill: C.orange }, gg);
    } else {
      var tnodes = [[0, -70, 0], [-60, -10, 1], [60, -10, 1], [-90, 50, 2], [-30, 50, 2], [30, 50, 2], [90, 50, 2], [-100, 110, 3], [-45, 110, 3], [10, 110, 3], [65, 110, 3], [105, 110, 3]];
      var tedges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [3, 8], [4, 9], [5, 10], [6, 11]];
      for (j = 0; j < tedges.length; j++)
        S("line", { x1: p.cx + tnodes[tedges[j][0]][0], y1: 175 + tnodes[tedges[j][0]][1], x2: p.cx + tnodes[tedges[j][1]][0], y2: 175 + tnodes[tedges[j][1]][1], stroke: C.line, "stroke-width": 1 }, gg);
      for (j = 0; j < tnodes.length; j++)
        S("circle", { cx: p.cx + tnodes[j][0], cy: 175 + tnodes[j][1], r: 6, fill: tnodes[j][2] <= p.litMax ? C.teal : C.slate }, gg);
      S("rect", { x: p.cx - 7, y: 98, width: 14, height: 14, fill: C.orange }, gg);
    }
    TX(gg, p.cx, 400, p.title, { "text-anchor": "middle", "font-size": 15, fill: C.sub });
  }
  TX(groups[0], 60, 440, "Dense cores mix in O(log |V|) steps; tree-like parts keep the walk local.", { "font-size": 15, fill: C.dim });
  return {
    update: function (t) { fade(groups, clamp(t * 1.7, 0, 1)); }
  };
});/* JK-Nets scenes 3-4 */
step("Jumping Knowledge: every layer hands its representation to the top",
     "Figure 4: k neighborhood-aggregation layers, but the final vector is aggregated from all of them",
     function (g) {
  var gStack = S("g", {}, g), gJump = S("g", {}, g), gTop = S("g", {}, g), gTxt = S("g", {}, g);
  var bx = 210, bw = 180, bh = 34, ys = [420, 350, 280, 210], i;
  for (i = 0; i < 4; i++) {
    S("rect", { x: bx, y: ys[i], width: bw, height: bh, rx: 6, fill: C.slate, stroke: C.dim, "stroke-width": 1 }, gStack);
    TX(gStack, bx + bw / 2, ys[i] + 22, "N. A.", { "text-anchor": "middle", fill: C.ink, "font-size": 15 });
    if (i < 3) arrow(gStack, bx + bw / 2, ys[i], bx + bw / 2, ys[i + 1] + bh + 4, C.dim);
    TX(gStack, bx + bw + 14, ys[i] - 8, "h(" + (i + 1) + ") in R^dh", { fill: C.sub, "font-size": 15 });
  }
  TX(gStack, bx + bw / 2, 488, "input feature X of node v", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
  arrow(gStack, bx + bw / 2, 470, bx + bw / 2, 458, C.dim);
  for (i = 0; i < 4; i++) {
    var y1 = ys[i] - 6;
    S("path", { d: "M" + (bx - 4) + "," + y1 + " C150," + y1 + " 150,150 " + (bx - 6) + ",150", fill: "none", stroke: C.dim, "stroke-width": 2 }, gJump);
    S("polygon", { points: (bx - 6) + ",150 " + (bx - 16) + ",145 " + (bx - 16) + ",155", fill: C.dim }, gJump);
  }
  TX(gJump, 96, 300, "jump", { fill: C.dim, "font-size": 14, transform: "rotate(-90 96 300)" });
  S("rect", { x: bx - 10, y: 118, width: bw + 20, height: 46, rx: 8, fill: "#17323b", stroke: C.teal, "stroke-width": 1.5 }, gTop);
  TX(gTop, bx + bw / 2, 138, "Layer aggregation", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-style": "italic" });
  TX(gTop, bx + bw / 2, 156, "Concat / Max / LSTM-attn", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
  arrow(gTop, bx + bw / 2, 118, bx + bw / 2, 102, C.teal);
  TX(gTop, bx + bw / 2 + 14, 116, "h(final)", { fill: C.ink, "font-size": 16 });
  var lines = ["One depth K for the stack,", "but each node chooses how much", "each layer's view counts.", "Tree-like node: early layers win.", "Hub: late, far layers win."];
  for (i = 0; i < lines.length; i++) TX(gTxt, 600, 180 + i * 30, lines[i], { "font-size": 16, fill: i < 3 ? C.ink : C.sub });
  return {
    update: function (t) { fade([gStack, gJump, gTop, gTxt], clamp(t * 1.7, 0, 1)); }
  };
});

step("Three ways to aggregate the jumping representations",
     "All three are node-adaptive: the mixer reads h(1) through h(k) and weights them per node",
     function (g) {
  var cols = [
    { x: 70, head: "Concatenation", col: C.blue },
    { x: 375, head: "Max-pooling", col: C.teal },
    { x: 680, head: "LSTM-attention", col: C.violet }
  ];
  var groups = [], i, j;
  for (i = 0; i < 3; i++) {
    var c = cols[i], gg = S("g", {}, g); groups.push(gg);
    TX(gg, c.x + 110, 130, c.head, { "text-anchor": "middle", fill: c.col, "font-size": 17, "font-weight": 700 });
    if (i === 0) {
      for (j = 0; j < 4; j++) {
        S("rect", { x: c.x + 50, y: 160 + j * 44, width: 120, height: 28, rx: 4, fill: C.slate, stroke: C.dim, "stroke-width": 1 }, gg);
        TX(gg, c.x + 110, 179 + j * 44, "h(" + (j + 1) + ")", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      }
      arrow(gg, c.x + 110, 326, c.x + 110, 372, C.blue);
      S("rect", { x: c.x + 20, y: 378, width: 180, height: 30, rx: 4, fill: "#17323b", stroke: C.blue, "stroke-width": 1.5 }, gg);
      TX(gg, c.x + 110, 398, "[h1; h2; h3; h4]", { "text-anchor": "middle", fill: C.blue, "font-size": 15 });
      TX(gg, c.x + 110, 440, "linear layer picks weights", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
    } else if (i === 1) {
      var best = [[1, 0], [0, 2], [2, 1], [1, 3]];
      for (j = 0; j < 4; j++) {
        for (var m = 0; m < 6; m++) {
          var isMax = false;
          for (var q = 0; q < best.length; q++) if (best[q][0] === j && best[q][1] === m) isMax = true;
          S("rect", { x: c.x + 30 + m * 28, y: 160 + j * 36, width: 24, height: 26, rx: 3, fill: isMax ? C.teal : C.slate, stroke: C.line, "stroke-width": 1 }, gg);
        }
        TX(gg, c.x + 8, 178 + j * 36, "h" + (j + 1), { fill: C.dim, "font-size": 12 });
      }
      arrow(gg, c.x + 110, 312, c.x + 110, 344, C.teal);
      for (m = 0; m < 6; m++) S("rect", { x: c.x + 30 + m * 28, y: 350, width: 24, height: 26, rx: 3, fill: C.teal, "fill-opacity": 0.85 }, gg);
      TX(gg, c.x + 110, 400, "max over layers, per feature", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      TX(gg, c.x + 110, 440, "no extra parameters", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
    } else {
      for (j = 0; j < 4; j++) {
        S("rect", { x: c.x + 30, y: 160 + j * 44, width: 100, height: 28, rx: 4, fill: C.slate, stroke: C.dim, "stroke-width": 1 }, gg);
        TX(gg, c.x + 80, 179 + j * 44, "h(" + (j + 1) + ")", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
        if (j < 3) arrow(gg, c.x + 80, 188 + j * 44, c.x + 80, 200 + j * 44, C.dim);
        TX(gg, c.x + 150, 179 + j * 44, "a = " + ["0.1", "0.2", "0.3", "0.4"][j], { fill: C.violet, "font-size": 14 });
      }
      TX(gg, c.x + 140, 148, "LSTM + scores", { fill: C.dim, "font-size": 12 });
      arrow(gg, c.x + 80, 340, c.x + 80, 372, C.violet);
      S("rect", { x: c.x + 20, y: 378, width: 180, height: 30, rx: 4, fill: "#2a173b", stroke: C.violet, "stroke-width": 1.5 }, gg);
      TX(gg, c.x + 110, 398, "sum a(h)", { "text-anchor": "middle", fill: C.violet, "font-size": 15 });
      TX(gg, c.x + 110, 440, "scores differ per node", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
    }
  }
  return {
    update: function (t) { fade(groups, clamp(t * 1.7, 0, 1)); }
  };
});/* JK-Nets scenes 5-6 */
step("One JK-Net, many effective depths: Figure 5's adaptivity",
     "Proposition 1: max-pooling over k layers mixes 0-step to k-step random walks, so each node picks its own radius",
     function (g) {
  var panels = [
    { cx: 170, bars: [0.9, 0.4, 0.15, 0.08, 0.05, 0.05], col: C.teal, cap: "(a) tree-like: stays in its community" },
    { cx: 480, bars: [0.7, 0.3, 0.15, 0.1, 0.1, 0.1], col: C.blue, cap: "(b) affiliate: weight its own features" },
    { cx: 790, bars: [0.3, 0.3, 0.25, 0.2, 0.15, 0.1], col: C.violet, cap: "(c) hub: spread over the neighborhood" }
  ];
  var groups = [], bars = [], i, j;
  for (i = 0; i < 3; i++) {
    var p = panels[i], gg = S("g", {}, g); groups.push(gg);
    if (i === 0) {
      var tn = [[0, -60], [-45, -10], [45, -10], [-70, 40], [-15, 40], [15, 40], [70, 40]];
      var te = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
      for (j = 0; j < te.length; j++) S("line", { x1: p.cx + tn[te[j][0]][0], y1: 200 + tn[te[j][0]][1], x2: p.cx + tn[te[j][1]][0], y2: 200 + tn[te[j][1]][1], stroke: C.line, "stroke-width": 1.2 }, gg);
      for (j = 0; j < tn.length; j++) S("circle", { cx: p.cx + tn[j][0], cy: 200 + tn[j][1], r: 7, fill: j === 0 ? C.teal : C.slate, stroke: C.dim, "stroke-width": 1 }, gg);
    } else if (i === 1) {
      var an = [[0, -40], [-50, 10], [50, 10], [-25, 60], [25, 60]];
      var ae = [[0, 1], [0, 2], [1, 3], [2, 4], [0, 4]];
      for (j = 0; j < ae.length; j++) S("line", { x1: p.cx + an[ae[j][0]][0], y1: 200 + an[ae[j][0]][1], x2: p.cx + an[ae[j][1]][0], y2: 200 + an[ae[j][1]][1], stroke: C.line, "stroke-width": 1.2 }, gg);
      for (j = 0; j < an.length; j++) S("circle", { cx: p.cx + an[j][0], cy: 200 + an[j][1], r: 7, fill: j === 0 ? C.blue : (j === 2 ? C.orange : C.slate), stroke: C.dim, "stroke-width": 1 }, gg);
      TX(gg, p.cx + 62, 214, "hub", { fill: C.orange, "font-size": 13 });
    } else {
      for (j = 0; j < 8; j++) {
        var aa = Math.PI * 2 * j / 8;
        S("line", { x1: p.cx, y1: 200, x2: p.cx + 55 * Math.cos(aa), y2: 200 + 55 * Math.sin(aa), stroke: C.line, "stroke-width": 1.2 }, gg);
        S("circle", { cx: p.cx + 55 * Math.cos(aa), cy: 200 + 55 * Math.sin(aa), r: 6, fill: C.slate, stroke: C.dim, "stroke-width": 1 }, gg);
      }
      S("circle", { cx: p.cx, cy: 200, r: 10, fill: C.violet }, gg);
    }
    TX(gg, p.cx, 130, ["tree-like subgraph", "node attached to a hub", "the hub itself"][i], { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
    for (j = 0; j < 6; j++) {
      var bx = p.cx - 90 + j * 30;
      bars.push({ el: S("rect", { x: bx, y: 430, width: 22, height: 0, fill: p.col }, gg), p: p, j: j });
      TX(gg, bx + 11, 448, String(j + 1), { "text-anchor": "middle", fill: C.dim, "font-size": 11 });
    }
    TX(gg, p.cx, 472, p.cap, { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
  }
  TX(groups[0], 60, 320, "layer weights", { fill: C.dim, "font-size": 12 });
  return {
    update: function (t) {
      fade(groups, clamp(t * 1.7, 0, 1));
      for (var q = 0; q < bars.length; q++) {
        var b = bars[q];
        var a = ease(clamp((t - 0.25 - (b.j % 6) * 0.05 - Math.floor(q / 6) * 0.1) / 0.45, 0, 1));
        var h = b.p.bars[b.j] * 90 * a;
        b.el.setAttribute("height", h);
        b.el.setAttribute("y", 430 - h);
      }
    }
  };
});

step("Headline: JK wins on every dataset, with the depth it needs",
     "Tables 2-5: one JK-Net per dataset beats the best fixed-depth baseline",
     function (g) {
  var groups = [
    { x: 60, title: "Cora accuracy (%)", lo: 87.5, hi: 90, rows: [["GCN (2 layers)", 88.2, C.slate, 1], ["JK-MaxPool (6)", 89.6, C.teal, 1]] },
    { x: 370, title: "Reddit Micro-F1", lo: 0.95, hi: 0.97, rows: [["GraphSAGE", 0.955, C.slate, 3], ["JK-Concat", 0.965, C.blue, 3]] },
    { x: 680, title: "PPI F1 (30 epochs)", lo: 0.65, hi: 0.85, rows: [["GraphSAGE (Mean, 30 ep)", 0.69, C.slate, 3], ["JK-LSTM (30 ep)", 0.818, C.violet, 3]] }
  ];
  var bars = [], labs = [], i, j;
  for (i = 0; i < 3; i++) {
    var gr = groups[i];
    var gg = S("g", {}, g);
    TX(gg, gr.x, 140, gr.title, { fill: C.ink, "font-size": 16, "font-weight": 700 });
    for (j = 0; j < 2; j++) {
      var y = 170 + j * 50, row = gr.rows[j];
      TX(gg, gr.x, y - 8, row[0], { fill: C.sub, "font-size": 13 });
      bars.push({ el: S("rect", { x: gr.x, y: y, width: 0, height: 26, rx: 3, fill: row[2] }, gg), gr: gr, j: j, w: (row[1] - gr.lo) / (gr.hi - gr.lo) * 170, v: row[1], dec: row[3] });
      labs.push(TX(gg, gr.x, y + 19, "", { fill: C.ink, "font-size": 15, "font-weight": 700 }));
    }
    groups[i].g = gg;
  }
  var cnt = makeCounters(g, [
    { x: 170, label: "Cora acc - JK-MaxPool, 6 layers", c: C.teal },
    { x: 480, label: "Reddit Micro-F1 - JK-Concat", c: C.blue },
    { x: 790, label: "PPI F1 - JK-LSTM, 30 epochs", c: C.violet }
  ]);
  cnt.set(["89.6", "0.965", "0.818"]);
  TX(g, 60, 320, "Same trick, three datasets: jump the layers, aggregate per node.", { fill: C.dim, "font-size": 15 });
  TX(g, 60, 350, "Cora: +1.4 over 2-layer GCN. Reddit: +0.010 F1 over GraphSAGE.", { fill: C.dim, "font-size": 15 });
  TX(g, 60, 380, "PPI: +0.128 F1 over GraphSAGE with LSTM-attention.", { fill: C.dim, "font-size": 15 });
  return {
    update: function (t) {
      fade([groups[0].g, groups[1].g, groups[2].g], clamp(t * 1.7, 0, 1));
      for (var q = 0; q < bars.length; q++) {
        var b = bars[q];
        var a = ease(clamp((t - 0.1 - q * 0.07) / 0.5, 0, 1));
        b.el.setAttribute("width", Math.max(0, b.w * a));
        labs[q].setAttribute("x", b.gr.x + b.w * a + 10);
        labs[q].textContent = (b.v * a).toFixed(b.dec);
      }
      cnt.hide(ease(clamp((t - 0.45) / 0.4, 0, 1)));
    }
  };
});  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Representation Learning on Graphs with Jumping Knowledge Networks", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Xu, Li, Tian, Sonobe, Kawarabayashi & Jegelka - ICML 2018: let node representations jump layers, per node", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
