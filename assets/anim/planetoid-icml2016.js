/* Planetoid (ICML 2016) — animated explainer.
 *
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/planetoid-icml2016.js"></script>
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
  step("Citation graph: papers are nodes, citations are edges — few labels", "Cora: 2,708 nodes · 5,429 edges · only 20 labeled per class · 1,000 test nodes held out", function (g) { var cols = [C.teal, C.blue, C.orange]; var nodes = [[150,190,0,1],[205,150,0,0],[175,245,0,0],[245,205,0,1],[455,165,1,0],[505,215,1,1],[435,255,1,0],[530,150,1,0],[715,195,2,0],[765,240,2,1],[700,270,2,0],[795,175,2,0]]; var edges = [[0,1],[0,2],[1,3],[2,3],[0,3],[4,5],[4,7],[5,6],[6,7],[4,6],[8,9],[8,10],[9,11],[10,11],[8,11],[3,6],[5,10],[7,11]]; var i, e, rings = []; for (i = 0; i < edges.length; i++) { e = edges[i]; S("line", { x1: nodes[e[0]][0], y1: nodes[e[0]][1], x2: nodes[e[1]][0], y2: nodes[e[1]][1], stroke: C.line, "stroke-width": 1.4 }, g); } for (i = 0; i < nodes.length; i++) { var n = nodes[i]; S("circle", { cx: n[0], cy: n[1], r: 9, fill: cols[n[2]], opacity: n[3] ? 1 : 0.35 }, g); if (n[3]) rings.push(S("circle", { cx: n[0], cy: n[1], r: 14, fill: "none", stroke: C.ink, "stroke-width": 1.6, opacity: 0.9 }, g)); } TX(g, 150, 340, "filled + ring = labeled (20 per class) · faded = unlabeled", { "font-size": 14, fill: C.sub }); TX(g, 150, 366, "each node also has features xᵢ: a bag-of-words of title + abstract", { "font-size": 14, fill: C.sub }); TX(g, 150, 392, "goal: label the faded nodes from few labels + citation edges", { "font-size": 15, fill: C.ink }); legend(g, [{ c: C.teal, label: "class 1" }, { c: C.blue, label: "class 2" }, { c: C.orange, label: "class 3" }], 450, 640); return { update: function (t) { var rr = (14 + 1.6 * Math.sin(6.283 * t * 2)).toFixed(1), j; for (j = 0; j < rings.length; j++) rings[j].setAttribute("r", rr); } } });
  step("Training pairs come from random walks — or from same-label nodes", "Graph context w.p. r₂ · walk length q = 10 · window d = 3 · keep w.p. r₁ = 5/6", function (g) { var wn = [[95,255],[150,170],[215,305],[235,190],[320,275],[330,160]]; var wc = [C.red, C.teal, C.dim, C.teal, C.dim, C.red]; var wl = ["2", "1", "3", "4", "5", "6"]; var we = [[1,0],[0,3],[3,5],[1,2],[2,4]]; var i, e; for (i = 0; i < we.length; i++) { e = we[i]; S("line", { x1: wn[e[0]][0], y1: wn[e[0]][1], x2: wn[e[1]][0], y2: wn[e[1]][1], stroke: C.line, "stroke-width": 1.4 }, g); } var segs = [], path = [wn[1], wn[0], wn[3], wn[5]]; for (i = 0; i < 3; i++) segs.push(S("line", { x1: path[i][0], y1: path[i][1], x2: path[i+1][0], y2: path[i+1][1], stroke: C.teal, "stroke-width": 2.5, opacity: 0.15 }, g)); for (i = 0; i < wn.length; i++) { S("circle", { cx: wn[i][0], cy: wn[i][1], r: 10, fill: wc[i], opacity: wc[i] === C.dim ? 0.5 : 1 }, g); TX(g, wn[i][0] + 14, wn[i][1] - 10, wl[i], { "font-size": 13, fill: C.sub }); } var rings = [S("circle", { cx: wn[0][0], cy: wn[0][1], r: 15, fill: "none", stroke: C.teal, "stroke-dasharray": "4 3", opacity: 0 }, g), S("circle", { cx: wn[3][0], cy: wn[3][1], r: 15, fill: "none", stroke: C.teal, "stroke-dasharray": "4 3", opacity: 0 }, g), S("circle", { cx: wn[5][0], cy: wn[5][1], r: 15, fill: "none", stroke: C.teal, "stroke-dasharray": "4 3", opacity: 0 }, g)]; var dot = S("circle", { r: 7, fill: C.ink }, g); TX(g, 95, 120, "graph context: walk 2 → 1 → 4 → 6", { "font-size": 15, fill: C.ink }); TX(g, 95, 355, "contexts within d = 3 of the start:", { "font-size": 14, fill: C.sub }); TX(g, 95, 378, "nodes 1, 4, 6 (dashed rings)", { "font-size": 14, fill: C.teal }); TX(g, 520, 130, "label context (prob 1 − r₂)", { "font-size": 15, fill: C.ink }); var p1 = S("circle", { cx: 560, cy: 200, r: 10, fill: C.teal }, g); var p2 = S("circle", { cx: 660, cy: 200, r: 10, fill: C.teal }, g); S("line", { x1: 572, y1: 200, x2: 648, y2: 200, stroke: C.teal, "stroke-width": 2.5 }, g); TX(g, 610, 240, "same label → positive pair (prob r₁ = 5/6)", { "font-size": 14, fill: C.teal, "text-anchor": "middle" }); var n1 = S("circle", { cx: 560, cy: 310, r: 10, fill: C.teal }, g); var n2 = S("circle", { cx: 660, cy: 310, r: 10, fill: C.blue }, g); S("line", { x1: 572, y1: 310, x2: 648, y2: 310, stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "5 4" }, g); TX(g, 610, 350, "different labels → negative pair: push apart", { "font-size": 14, fill: C.red, "text-anchor": "middle" }); TX(g, 610, 400, "positives pull eᵢ toward w_c —", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); TX(g, 610, 422, "negatives push them away", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); return { update: function (t) { var p = (t * 0.55 % 1) * 3, s = Math.min(2, Math.floor(p)), f = p - s, i2; for (i2 = 0; i2 < 3; i2++) segs[i2].setAttribute("opacity", i2 < s ? "1" : (i2 === s ? (0.3 + 0.7 * f).toFixed(2) : "0.15")); dot.setAttribute("cx", (path[s][0] + (path[s+1][0] - path[s][0]) * f).toFixed(1)); dot.setAttribute("cy", (path[s][1] + (path[s+1][1] - path[s][1]) * f).toFixed(1)); rings[0].setAttribute("opacity", p > 1 ? "0.9" : "0"); rings[1].setAttribute("opacity", p > 2 ? "0.9" : "0"); rings[2].setAttribute("opacity", p > 2.85 ? "0.9" : "0"); var o = 5 * Math.sin(6.283 * t); p1.setAttribute("cx", (560 + o).toFixed(1)); p2.setAttribute("cx", (660 - o).toFixed(1)); n1.setAttribute("cx", (560 - o).toFixed(1)); n2.setAttribute("cx", (660 + o).toFixed(1)); } } });
  step("Negative sampling: pull true pairs, push corrupted ones", "L_u = −E log σ(γ·w_cᵀe_i) — one sigmoid per pair; no softmax over all 2,708 nodes", function (g) { S("rect", { x: 60, y: 120, width: 500, height: 290, rx: 10, fill: "#141a21", stroke: C.line, "stroke-width": 1.2 }, g); TX(g, 310, 150, "embedding space (2-D sketch)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" }); var prng = mulberry32(31), i, x, y; for (i = 0; i < 16; i++) { x = 90 + prng() * 440; y = 180 + prng() * 200; if (Math.abs(x - 200) < 60 && Math.abs(y - 320) < 60) continue; S("circle", { cx: x.toFixed(0), cy: y.toFixed(0), r: 4, fill: C.dim, opacity: 0.45 }, g); } var pullLn = S("line", { x1: 200, y1: 320, x2: 360, y2: 220, stroke: C.teal, "stroke-width": 2.5, opacity: 0.9 }, g); var pushLn = S("line", { x1: 200, y1: 320, x2: 480, y2: 170, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0.15 }, g); S("circle", { cx: 360, cy: 220, r: 10, fill: C.blue }, g); TX(g, 360, 198, "w_c (true context)", { "font-size": 13, fill: C.blue, "text-anchor": "middle" }); S("circle", { cx: 480, cy: 170, r: 10, fill: C.red }, g); TX(g, 480, 148, "w_c′ (corrupted)", { "font-size": 13, fill: C.red, "text-anchor": "middle" }); var ei = S("circle", { cx: 200, cy: 320, r: 10, fill: C.teal }, g); TX(g, 200, 352, "eᵢ (center)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" }); TX(g, 310, 392, "real pair: eᵢ drifts toward w_c · fake pair: eᵢ is pushed away", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); S("line", { x1: 640, y1: 330, x2: 900, y2: 330, stroke: C.line, "stroke-width": 1.5 }, g); var pts = [], k, sig; for (k = 0; k <= 80; k++) { var sc = -4 + 8 * k / 80; sig = 1 / (1 + Math.exp(-sc)); pts.push((770 + sc * 30).toFixed(1) + "," + (330 - sig * 170).toFixed(1)); } S("polyline", { points: pts.join(" "), fill: "none", stroke: C.sub, "stroke-width": 2 }, g); var sdot = S("circle", { cx: 770, cy: 245, r: 6, fill: C.teal }, g); TX(g, 770, 362, "score  γ·w_cᵀe_i", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); TX(g, 770, 140, "σ(score)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); TX(g, 770, 392, "real pair → σ rises · fake pair → σ falls", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); return { update: function (t) { var tt = (t * 0.5) % 1, f, ex, ey, sc, real = tt < 0.5; if (real) { f = ease(tt * 2); ex = 200 + (335 - 200) * f; ey = 320 + (242 - 320) * f; sc = 3 * f; } else { f = ease((tt - 0.5) * 2); ex = 200 + (152 - 200) * f; ey = 320 + (374 - 320) * f; sc = -3 * f; } ei.setAttribute("cx", ex.toFixed(1)); ei.setAttribute("cy", ey.toFixed(1)); pullLn.setAttribute("x1", ex.toFixed(1)); pullLn.setAttribute("y1", ey.toFixed(1)); pushLn.setAttribute("x1", ex.toFixed(1)); pushLn.setAttribute("y1", ey.toFixed(1)); pullLn.setAttribute("opacity", real ? "0.9" : "0.15"); pushLn.setAttribute("opacity", real ? "0.15" : "0.9"); sdot.setAttribute("cx", (770 + sc * 30).toFixed(1)); sdot.setAttribute("cy", (330 - (1 / (1 + Math.exp(-sc))) * 170).toFixed(1)); sdot.setAttribute("fill", real ? C.teal : C.red); } } });
  step("Two ways to get eᵢ: look it up, or compute it from features", "Transductive wins in-graph (Cora .757) · inductive embeds unseen papers (Pubmed .772)", function (g) { S("rect", { x: 60, y: 120, width: 400, height: 320, rx: 10, fill: "#141a21", stroke: C.line, "stroke-width": 1.2 }, g); S("rect", { x: 520, y: 120, width: 400, height: 320, rx: 10, fill: "#141a21", stroke: C.line, "stroke-width": 1.2 }, g); TX(g, 260, 152, "TRANSDUCTIVE — Planetoid-T", { "font-size": 16, fill: C.ink, "text-anchor": "middle" }); TX(g, 720, 152, "INDUCTIVE — Planetoid-I", { "font-size": 16, fill: C.ink, "text-anchor": "middle" }); S("rect", { x: 100, y: 180, width: 90, height: 38, rx: 6, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, g); TX(g, 145, 204, "xᵢ features", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); S("rect", { x: 100, y: 250, width: 90, height: 38, rx: 6, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, g); TX(g, 145, 274, "hₖ(x)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); var smT = S("rect", { x: 100, y: 320, width: 90, height: 38, rx: 6, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, g); TX(g, 145, 344, "p(y|x,e)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); S("line", { x1: 145, y1: 218, x2: 145, y2: 246, stroke: C.line, "stroke-width": 1.6 }, g); S("line", { x1: 145, y1: 288, x2: 145, y2: 316, stroke: C.line, "stroke-width": 1.6 }, g); S("rect", { x: 280, y: 320, width: 130, height: 38, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 1.8 }, g); TX(g, 345, 344, "eᵢ free param", { "font-size": 14, fill: C.teal, "text-anchor": "middle" }); S("line", { x1: 276, y1: 339, x2: 200, y2: 339, stroke: C.teal, "stroke-width": 1.8 }, g); S("polygon", { points: "196,339 208,333 208,345", fill: C.teal }, g); var gd = S("circle", { cx: 145, cy: 199, r: 6, fill: C.dim, opacity: 0.9 }, g); TX(g, 260, 405, "new paper: ✗ no eᵢ exists — must retrain", { "font-size": 14, fill: C.red, "text-anchor": "middle" }); S("rect", { x: 560, y: 180, width: 90, height: 38, rx: 6, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, g); TX(g, 605, 204, "xᵢ features", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); S("rect", { x: 545, y: 250, width: 130, height: 38, rx: 6, fill: "none", stroke: C.sub, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g); TX(g, 610, 274, "hₗ₁(xᵢ) network", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); var smI = S("rect", { x: 560, y: 320, width: 90, height: 38, rx: 6, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, g); TX(g, 605, 344, "p(y|x)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); S("rect", { x: 740, y: 320, width: 110, height: 38, rx: 6, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, g); TX(g, 795, 344, "hₖ(x)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); S("line", { x1: 605, y1: 218, x2: 605, y2: 246, stroke: C.line, "stroke-width": 1.6 }, g); S("line", { x1: 605, y1: 288, x2: 605, y2: 316, stroke: C.line, "stroke-width": 1.6 }, g); S("line", { x1: 736, y1: 339, x2: 660, y2: 339, stroke: C.sub, "stroke-width": 1.6 }, g); S("polygon", { points: "656,339 668,333 668,345", fill: C.sub }, g); var idot = S("circle", { cx: 605, cy: 199, r: 6, fill: C.teal, opacity: 0 }, g); TX(g, 720, 405, "new paper: ✓ network embeds it — no retraining", { "font-size": 14, fill: C.teal, "text-anchor": "middle" }); TX(g, 705, 302, "trainable · 1 layer", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }); return { update: function (t) { var p = (t * 0.45) % 1, q = (t * 0.5) % 1, gy, go; if (p < 0.6) { var f = p / 0.6, yy; if (f < 0.5) yy = 199 + (269 - 199) * (f * 2); else yy = 269 + (339 - 269) * (f * 2 - 1); idot.setAttribute("cy", yy.toFixed(1)); idot.setAttribute("opacity", "0.9"); } else idot.setAttribute("opacity", "0"); smI.setAttribute("stroke", p > 0.62 && p < 0.8 ? C.teal : C.sub); smI.setAttribute("stroke-width", p > 0.62 && p < 0.8 ? "2.4" : "1.5"); gy = 199 + Math.min(1, q * 1.7) * 105; go = q < 0.6 ? 0.9 : Math.max(0, 0.9 - (q - 0.6) * 3.5); gd.setAttribute("cy", gy.toFixed(1)); gd.setAttribute("opacity", go.toFixed(2)); } } });
  step("Training alternates labeled batches and context batches", "Algorithm 2: T₁ = 200 labeled nodes (L_s steps) ↔ T₂ = 200 context pairs (L_u steps)", function (g) { var T1 = S("rect", { x: 90, y: 170, width: 330, height: 150, rx: 12, fill: "#141a21", stroke: C.line, "stroke-width": 2 }, g); var T2 = S("rect", { x: 540, y: 170, width: 330, height: 150, rx: 12, fill: "#141a21", stroke: C.line, "stroke-width": 2 }, g); TX(g, 255, 202, "T1 · labeled batch", { "font-size": 16, fill: C.ink, "text-anchor": "middle" }); TX(g, 255, 232, "N₁ = 200 labeled nodes", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); TX(g, 255, 256, "loss: −(1/L) Σ log p(yᵢ|xᵢ, eᵢ)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); TX(g, 255, 280, "L_s SGD steps → updates eᵢ and θ", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); TX(g, 255, 304, "θ = weights of hₖ, hₗ₁ nets", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }); TX(g, 705, 202, "T2 · context batch", { "font-size": 16, fill: C.ink, "text-anchor": "middle" }); TX(g, 705, 232, "N₂ = 200 (center, context) pairs", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); TX(g, 705, 256, "loss: L_u = −E log σ(γ·w_cᵀe_i)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); TX(g, 705, 280, "L_u SGD steps · warm-start first", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); TX(g, 705, 304, "graph + label contexts mixed", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }); S("line", { x1: 424, y1: 205, x2: 522, y2: 205, stroke: C.sub, "stroke-width": 1.8 }, g); S("polygon", { points: "534,205 520,198 520,212", fill: C.sub }, g); S("line", { x1: 536, y1: 285, x2: 438, y2: 285, stroke: C.sub, "stroke-width": 1.8 }, g); S("polygon", { points: "426,285 440,278 440,292", fill: C.sub }, g); var d1 = S("circle", { cx: 424, cy: 205, r: 7, fill: C.teal, opacity: 0 }, g); var d2 = S("circle", { cx: 536, cy: 285, r: 7, fill: C.blue, opacity: 0 }, g); TX(g, 480, 362, "warm-start: run L_u alone first so embeddings stabilize before labels enter", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); TX(g, 480, 390, "at DIEL scale (4.37M nodes) alternating keeps both gradients fresh", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }); return { update: function (t) { var p = (t * 0.5) % 1, a1 = p < 0.5, f; T1.setAttribute("stroke", a1 ? C.teal : C.line); T2.setAttribute("stroke", a1 ? C.line : C.blue); T1.setAttribute("stroke-width", a1 ? "2.6" : "2"); T2.setAttribute("stroke-width", a1 ? "2" : "2.6"); if (a1) { f = p * 2; d1.setAttribute("cx", (424 + 110 * f).toFixed(1)); d1.setAttribute("opacity", "0.95"); } else d1.setAttribute("opacity", "0"); if (!a1) { f = (p - 0.5) * 2; d2.setAttribute("cx", (536 - 110 * f).toFixed(1)); d2.setAttribute("opacity", "0.95"); } else d2.setAttribute("opacity", "0"); } } });
  step("Headline — NELL: the gap widens as labels get scarce", "Table 5 accuracy at β = 0.1 / 0.01 / 0.001 · Planetoid-I beats SemiEmb by up to +18.7 pts", function (g) { var y0 = 400, sc = 330, v, i, k; TX(g, 55, 122, "accuracy", { "font-size": 14, fill: C.sub }); for (k = 0; k <= 4; k++) { v = k * 0.2; S("line", { x1: 130, y1: (y0 - v * sc).toFixed(1), x2: 880, y2: (y0 - v * sc).toFixed(1), stroke: C.line, "stroke-width": 1 }, g); TX(g, 120, (y0 - v * sc + 5).toFixed(1), v.toFixed(1), { "font-size": 13, fill: C.dim, "text-anchor": "end" }); } var gx = [280, 510, 740], gl = ["β = 0.1", "β = 0.01", "β = 0.001"]; for (i = 0; i < 3; i++) TX(g, gx[i], 430, gl[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" }); var meth = [{ c: C.dim, n: "FEAT", vals: [0.621, 0.404, 0.217] }, { c: C.blue, n: "SEMIEMB", vals: [0.654, 0.438, 0.267] }, { c: C.teal, n: "PLANETOID-I", vals: [0.702, 0.598, 0.454] }]; var bw = 56, gap = 12, bars = [], vls = []; for (i = 0; i < 3; i++) { for (k = 0; k < 3; k++) { var x0 = gx[i] - 96 + k * (bw + gap); bars.push(S("rect", { x: x0, y: y0, width: bw, height: 0, fill: meth[k].c, opacity: 0.9 }, g)); vls.push(TX(g, x0 + bw / 2, y0 - 8, meth[k].vals[i].toFixed(3), { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 })); } } TX(g, 760, 150, "+18.7 pts at β = 0.001", { "font-size": 15, fill: C.teal, "text-anchor": "middle" }); legend(g, [{ c: C.dim, label: "FEAT" }, { c: C.blue, label: "SEMIEMB" }, { c: C.teal, label: "PLANETOID-I" }], 462, 130); return { update: function (t) { var i2, k2, grow, h; for (i2 = 0; i2 < 3; i2++) { for (k2 = 0; k2 < 3; k2++) { var bi = i2 * 3 + k2; grow = ease(clamp(t * 1.2 - i2 * 0.12 - k2 * 0.06, 0, 1)); h = meth[k2].vals[i2] * sc * grow; bars[bi].setAttribute("y", (y0 - h).toFixed(1)); bars[bi].setAttribute("height", h.toFixed(1)); vls[bi].setAttribute("y", (y0 - h - 8).toFixed(1)); vls[bi].setAttribute("opacity", grow > 0.95 ? "1" : "0"); } } } } });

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
TX(svg, 40, 54, "Planetoid: Embedding the Citation Graph", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Yang, Cohen & Salakhutdinov · CMU · ICML 2016 · word2vec-style negative sampling on graph + label contexts", { "font-size": 16, fill: C.sub });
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
