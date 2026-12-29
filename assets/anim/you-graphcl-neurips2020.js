/* Graph Contrastive Learning with Augmentations (NeurIPS 2020)
 * Yuning You, Tianlong Chen, Yongduo Sui, Ting Chen, Zhangyang Wang, Yang Shen.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/adebayo-sanity-neurips2018.js.
 * Usage: <script src="assets/anim/you-graphcl-neurips2020.js"></script>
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
  function sarr(g, x1, y1, x2, y2, color, w, dash) {
    var grp = S("g", {}, g);
    var at = { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 };
    if (dash) at["stroke-dasharray"] = dash;
    var ln = S("line", at, grp);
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
    blue: "#5aa7f0", purple: "#b39ddb"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }

  /* ---------- mini graph drawing (fixed 7-node layout) ---------- */
  var GP = [[0, -30], [30, -12], [24, 22], [-8, 34], [-34, 10], [-28, -18], [8, -4]];
  var GE = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 2], [6, 4]];
  function miniGraph(parent, cx, cy, s, opts) {
    var o = opts || {};
    var g = S("g", {}, parent);
    function pos(i) { return [cx + GP[i][0] * s, cy + GP[i][1] * s]; }
    var i, a, b, p1, p2;
    for (i = 0; i < GE.length; i++) {
      a = GE[i][0]; b = GE[i][1];
      if (o.dropped && (o.dropped.indexOf(a) >= 0 || o.dropped.indexOf(b) >= 0)) continue;
      var removed = o.removed && o.removed.some(function (e) { return (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a); });
      if (removed) continue;
      var added = o.added && o.added.some(function (e) { return (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a); });
      p1 = pos(a); p2 = pos(b);
      var at = { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1],
        stroke: added ? C.red : C.line, "stroke-width": added ? 2.4 : 1.5 };
      if (added) at["stroke-dasharray"] = "4 3";
      S("line", at, g);
    }
    for (i = 0; i < GP.length; i++) {
      var dropped = o.dropped && o.dropped.indexOf(i) >= 0;
      var onWalk = o.walk && o.walk.indexOf(i) >= 0;
      p1 = pos(i);
      var nat = { cx: p1[0], cy: p1[1], r: 7,
        fill: dropped ? "none" : (onWalk ? "#123c33" : "#1b2836"),
        stroke: dropped ? C.dim : (onWalk ? C.teal : C.blue), "stroke-width": 1.8 };
      if (dropped) nat["stroke-dasharray"] = "3 3";
      S("circle", nat, g);
      if (o.masked && o.masked.indexOf(i) >= 0)
        TX(g, p1[0], p1[1] - 11, "?", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
    }
    return g;
  }

  /* ================= Scene 1: labels scarce, graphs plentiful ================= */
  step("Graph labels come from slow wet-lab assays or manual annotation, while unlabeled graphs abound. GraphCL spends the surplus: pre-train the encoder by contrasting augmented views, no labels needed.",
    "Section 1: why GNN pre-training is worth exploring.",
    function (g) {
      var lg = S("g", { opacity: 0 }, g);
      var rg = S("g", { opacity: 0 }, g);
      var cg = S("g", { opacity: 0 }, g);
      panel(lg, 40, 110, 420, 320, { title: "Supervised, from scratch" });
      miniGraph(lg, 130, 210, 0.62);
      miniGraph(lg, 250, 195, 0.62);
      miniGraph(lg, 370, 215, 0.62);
      TX(lg, 130, 268, "label", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      TX(lg, 250, 253, "label", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      TX(lg, 370, 273, "label", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      TX(lg, 250, 315, "Wet-lab assays & manual annotation:", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      TX(lg, 250, 337, "slow, costly, scarce", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      TX(lg, 250, 375, "GCN trained end-to-end on the few labels", { "font-size": 14, "text-anchor": "middle" });
      TX(lg, 250, 402, "scratch: 73.72% NCI1 @ 10% labels", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      panel(rg, 500, 110, 420, 320, { title: "Self-supervised, GraphCL" });
      miniGraph(rg, 580, 190, 0.5);
      miniGraph(rg, 680, 180, 0.5);
      miniGraph(rg, 780, 195, 0.5);
      miniGraph(rg, 600, 285, 0.5);
      miniGraph(rg, 700, 295, 0.5);
      miniGraph(rg, 800, 285, 0.5);
      TX(rg, 700, 350, "Thousands of unlabeled graphs: free", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      TX(rg, 700, 385, "Contrast two augmented views of each graph", { "font-size": 14, "text-anchor": "middle" });
      TX(rg, 700, 408, "no labels touched", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      panel(cg, 200, 445, 560, 40, { fill: "#12202b", stroke: C.teal });
      TX(cg, 480, 470, "Pre-train first, finetune later — labels enter only at the end", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      return {
        update: function (t) {
          lg.setAttribute("opacity", ease(t / 0.3));
          rg.setAttribute("opacity", ease((t - 0.3) / 0.3));
          cg.setAttribute("opacity", ease((t - 0.62) / 0.3));
        }
      };
    });

  /* ================= Scene 2: four augmentations, four priors ================= */
  step("Four graph augmentations, each a prior: node dropping (missing vertices keep semantics), edge perturbation (robust to connectivity variance), attribute masking (recover features from context), subgraph (local structure hints at the whole).",
    "Table 1: the augmentation pool and its priors.",
    function (g) {
      var defs = [
        { x: 40, y: 108, title: "Node dropping", opts: { dropped: [3] },
          prior: ["Missing vertices do not alter", "semantics (e.g. hydrogens)."] },
        { x: 500, y: 108, title: "Edge perturbation", opts: { added: [[1, 4]], removed: [[0, 6]] },
          prior: ["Semantics tolerate", "connectivity-pattern variance."] },
        { x: 40, y: 292, title: "Attribute masking", opts: { masked: [2, 5] },
          prior: ["Recover masked node features", "from the remaining context."] },
        { x: 500, y: 292, title: "Subgraph", opts: { walk: [0, 1, 2] },
          prior: ["Local structure preserves", "much of the full semantics."] }
      ];
      var groups = defs.map(function (d, k) {
        var p = S("g", { opacity: 0 }, g);
        panel(p, d.x, d.y, 420, 168, { title: d.title });
        miniGraph(p, d.x + 90, d.y + 94, 0.85, d.opts);
        TX(p, d.x + 175, d.y + 82, d.prior[0], { "font-size": 13 });
        TX(p, d.x + 175, d.y + 102, d.prior[1], { "font-size": 13 });
        TX(p, d.x + 175, d.y + 126, "underlying prior", { "font-size": 12, fill: C.dim });
        return p;
      });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 482, "Default ratio 0.2 for all four; dropping/masking patterns re-weightable by a control factor on node degree.", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      return {
        update: function (t) {
          groups.forEach(function (p, k) { p.setAttribute("opacity", ease((t - k * 0.16) / 0.28)); });
          note.setAttribute("opacity", ease((t - 0.68) / 0.3));
        }
      };
    });  /* ================= Scene 3: the GraphCL pipeline ================= */
  step("One graph, two sampled augmentations from the pool, one shared GNN encoder, an MLP projection head, and NT-Xent: the positive pair is pulled together while the other N-1 graphs in the batch serve as negatives.",
    "Figure 1 + Eq. 3: the training loop.",
    function (g) {
      var gIn = S("g", { opacity: 0 }, g);
      var gViews = S("g", { opacity: 0 }, g);
      var gEnc = S("g", { opacity: 0 }, g);
      var gZ = S("g", { opacity: 0 }, g);
      miniGraph(gIn, 105, 265, 0.95);
      TX(gIn, 105, 350, "input graph G", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      var aIn = sarr(gIn, 142, 232, 232, 168, C.dim, 2);
      panel(gIn, 235, 120, 210, 56, { fill: "#12202b" });
      TX(gIn, 340, 143, "augmentation pool T", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      TX(gIn, 340, 163, "{drop, perturb, mask, subgraph}", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var aQ = sarr(gViews, 300, 180, 280, 238, C.orange, 2.5);
      var aQ2 = sarr(gViews, 272, 178, 262, 368, C.orange, 2.5);
      TX(gViews, 262, 203, "q_i", { "font-size": 14, fill: C.orange });
      TX(gViews, 230, 296, "q_j", { "font-size": 14, fill: C.orange });
      miniGraph(gViews, 300, 262, 0.7, { dropped: [3] });
      TX(gViews, 335, 315, "view i (node dropped)", { "font-size": 12, fill: C.dim });
      miniGraph(gViews, 300, 392, 0.7, { added: [[1, 4]] });
      TX(gViews, 335, 445, "view j (edge added)", { "font-size": 12, fill: C.dim });
      var aE1 = sarr(gEnc, 360, 268, 470, 268, C.blue, 2.5);
      var aE2 = sarr(gEnc, 360, 392, 470, 300, C.blue, 2.5);
      panel(gEnc, 470, 235, 130, 90, { fill: "#182430", stroke: C.blue });
      TX(gEnc, 535, 268, "GNN encoder", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      TX(gEnc, 535, 290, "f(·) shared", { "font-size": 13, "text-anchor": "middle", fill: C.blue });
      TX(gEnc, 535, 345, "h_i , h_j", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var aP1 = sarr(gEnc, 600, 262, 660, 210, C.blue, 2.5);
      var aP2 = sarr(gEnc, 600, 300, 660, 340, C.blue, 2.5);
      panel(gEnc, 660, 185, 100, 48, { fill: "#182430" });
      TX(gEnc, 710, 214, "head g(·)", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
      panel(gEnc, 660, 318, 100, 48, { fill: "#182430" });
      TX(gEnc, 710, 347, "head g(·)", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
      S("rect", { x: 800, y: 196, width: 46, height: 16, rx: 4, fill: C.purple }, gZ);
      TX(gZ, 823, 186, "z_i", { "font-size": 14, "text-anchor": "middle", fill: C.purple });
      S("rect", { x: 800, y: 330, width: 46, height: 16, rx: 4, fill: C.purple }, gZ);
      TX(gZ, 823, 366, "z_j", { "font-size": 14, "text-anchor": "middle", fill: C.purple });
      var aP3 = sarr(gZ, 760, 209, 796, 204, C.blue, 2.5);
      var aP4 = sarr(gZ, 760, 342, 796, 338, C.blue, 2.5);
      var aPull = sarr(gZ, 846, 214, 846, 328, C.teal, 3);
      TX(gZ, 880, 268, "pull", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(gZ, 880, 288, "together", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 640, y: 428, width: 34, height: 12, rx: 3, fill: C.dim, opacity: 0.55 }, gZ);
      S("rect", { x: 700, y: 428, width: 34, height: 12, rx: 3, fill: C.dim, opacity: 0.55 }, gZ);
      S("rect", { x: 760, y: 428, width: 34, height: 12, rx: 3, fill: C.dim, opacity: 0.55 }, gZ);
      TX(gZ, 717, 462, "N−1 other graphs in the batch = negatives", { "font-size": 13, "text-anchor": "middle", fill: C.red });
      var aNeg = sarr(gZ, 823, 350, 780, 424, C.red, 2, "5 4");
      return {
        update: function (t) {
          gIn.setAttribute("opacity", ease(t / 0.18));
          aIn.grow(ease((t - 0.08) / 0.12));
          gViews.setAttribute("opacity", ease((t - 0.16) / 0.2));
          aQ.grow(ease((t - 0.2) / 0.16));
          aQ2.grow(ease((t - 0.24) / 0.16));
          gEnc.setAttribute("opacity", ease((t - 0.36) / 0.2));
          aE1.grow(ease((t - 0.4) / 0.14));
          aE2.grow(ease((t - 0.44) / 0.14));
          aP1.grow(ease((t - 0.52) / 0.12));
          aP2.grow(ease((t - 0.56) / 0.12));
          gZ.setAttribute("opacity", ease((t - 0.66) / 0.18));
          aP3.grow(ease((t - 0.68) / 0.1));
          aP4.grow(ease((t - 0.7) / 0.1));
          aPull.grow(ease((t - 0.74) / 0.14));
          aNeg.grow(ease((t - 0.82) / 0.16));
        }
      };
    });

  /* ================= Scene 4: augmentation pairs earn their gains ================= */
  step("Accuracy gain over training from scratch. The no-augmentation 'Identical' pair is cold (mostly negative); a single good augmentation already helps; composing two different augmentations helps most on dense COLLAB.",
    "Figure 2 + Observations 1-2: augmentations are crucial, pairs help more.",
    function (g) {
      var p = panel(g, 40, 108, 880, 352);
      TX(p, 60, 136, "Semi-supervised accuracy gain vs training from scratch (%)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var groups = [
        { name: "NCI1", single: 1.62, pair: 2.10 },
        { name: "PROTEINS", single: 3.15, pair: 3.15 },
        { name: "COLLAB", single: 6.27, pair: 7.11 },
        { name: "RDT-B", single: 1.66, pair: 1.85 }
      ];
      var baseY = 410, scale = 32;
      S("line", { x1: 90, y1: baseY, x2: 880, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, p);
      var bars = [];
      groups.forEach(function (d, i) {
        var cx = 165 + i * 190;
        TX(p, cx, baseY + 26, d.name, { "font-size": 14, "text-anchor": "middle", fill: C.ink });
        var b1 = S("rect", { x: cx - 40, y: baseY, width: 36, height: 0, rx: 3, fill: C.teal }, p);
        var b2 = S("rect", { x: cx + 4, y: baseY, width: 36, height: 0, rx: 3, fill: C.blue }, p);
        var t1 = TX(p, cx - 22, baseY - 8, "", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
        var t2 = TX(p, cx + 22, baseY - 8, "", { "font-size": 13, "text-anchor": "middle", fill: C.blue });
        bars.push({ d: d, b1: b1, b2: b2, t1: t1, t2: t2, cx: cx });
      });
      var lgd = S("g", {}, p);
      S("rect", { x: 620, y: 140, width: 14, height: 14, rx: 3, fill: C.teal }, lgd);
      TX(lgd, 640, 151, "best single augmentation", { "font-size": 13 });
      S("rect", { x: 620, y: 162, width: 14, height: 14, rx: 3, fill: C.blue }, lgd);
      TX(lgd, 640, 173, "best different-type pair", { "font-size": 13 });
      var note = TX(p, 480, 448, "Without any augmentation, graph contrastive learning is not helpful — often worse than training from scratch (Obs. 1).", { "font-size": 14, "text-anchor": "middle", fill: C.red });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var e = ease((t - i * 0.12) / 0.3);
            var h1 = b.d.single * scale * e, h2 = b.d.pair * scale * e;
            b.b1.setAttribute("height", h1);
            b.b1.setAttribute("y", baseY - h1);
            b.b2.setAttribute("height", h2);
            b.b2.setAttribute("y", baseY - h2);
            b.t1.setAttribute("y", baseY - h1 - 6);
            b.t2.setAttribute("y", baseY - h2 - 6);
            b.t1.textContent = e > 0.5 ? b.d.single.toFixed(2) : "";
            b.t2.textContent = e > 0.5 ? b.d.pair.toFixed(2) : "";
          });
          note.setAttribute("opacity", ease((t - 0.6) / 0.3));
        }
      };
    });  /* ================= Scene 5: harder pairs descend slower ================= */
  step("Figure 3 plots contrastive loss curves on NCI1 and PROTEINS. Contrasting the same augmentation always descends fastest; mixing two different types makes the prediction task harder and the loss descends slower — and harder (not trivial) tasks help downstream accuracy.",
    "Figure 3 + Obs. 2 + Sec 4.1: task difficulty from augmentation types.",
    function (g) {
      function lossPanel(x, title, fastLbl, slowLbl) {
        var p = panel(g, x, 112, 420, 300, { title: title });
        var ox = x + 60, oy = 370, wdt = 320, hgt = 210;
        S("line", { x1: ox, y1: oy, x2: ox + wdt, y2: oy, stroke: C.line, "stroke-width": 1.5 }, p);
        S("line", { x1: ox, y1: oy, x2: ox, y2: oy - hgt, stroke: C.line, "stroke-width": 1.5 }, p);
        TX(p, ox + wdt / 2, oy + 26, "training epochs", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
        TX(p, ox - 14, oy - hgt / 2, "contrastive loss", { "font-size": 13, "text-anchor": "middle", fill: C.dim, transform: "rotate(-90 " + (ox - 14) + " " + (oy - hgt / 2) + ")" });
        var n = 40, i, u, fx = [], sx = [];
        for (i = 0; i <= n; i++) {
          u = i / n;
          fx.push((ox + u * wdt).toFixed(1) + "," + (oy - hgt * (0.12 + 0.85 * Math.exp(-4.2 * u))).toFixed(1));
          sx.push((ox + u * wdt).toFixed(1) + "," + (oy - hgt * (0.12 + 0.85 * Math.exp(-1.5 * u))).toFixed(1));
        }
        var lf = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 3 }, p);
        var ls = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 3, "stroke-dasharray": "7 5" }, p);
        TX(p, x + 235, 168, fastLbl, { "font-size": 13, fill: C.teal });
        TX(p, x + 235, 190, slowLbl, { "font-size": 13, fill: C.blue });
        S("line", { x1: x + 213, y1: 163, x2: x + 229, y2: 163, stroke: C.teal, "stroke-width": 3 }, p);
        S("line", { x1: x + 213, y1: 185, x2: x + 229, y2: 185, stroke: C.blue, "stroke-width": 3, "stroke-dasharray": "7 5" }, p);
        return { lf: lf, ls: ls, fx: fx, sx: sx, n: n };
      }
      var L = lossPanel(40, "NCI1: attribute masking vs others", "mask + mask (same)", "mask + drop (diff)");
      var R = lossPanel(500, "PROTEINS: edge perturbation vs others", "perturb + perturb (same)", "perturb + mask (diff)");
      var note = TX(g, 480, 452, "Same augmentation on both sides = fastest descent; different types = harder task. Overly simple tasks do not help either (Sec. 4.3).",
        { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      note.setAttribute("opacity", 0);
      function reveal(cur, e) {
        var k = Math.max(1, Math.round(e * cur.n));
        cur.lf.setAttribute("points", cur.fx.slice(0, k + 1).join(" "));
        cur.ls.setAttribute("points", cur.sx.slice(0, k + 1).join(" "));
      }
      return {
        update: function (t) {
          var e = ease(t / 0.8);
          reveal(L, e);
          reveal(R, ease((t - 0.1) / 0.8));
          note.setAttribute("opacity", ease((t - 0.72) / 0.25));
        }
      };
    });

  /* ================= Scene 6: headline scorecard ================= */
  step("The payoff, two tables. Semi-supervised on MNIST superpixel graphs at 10% labels: GraphCL 93.11% vs 79.71% from scratch. Under the RL-S2V structural attack on a four-layer GNN: 84.86% vs 70.20% without pre-training — one pre-trained encoder buys both accuracy and robustness.",
    "Tables 3 and 6: few-label accuracy + adversarial robustness.",
    function (g) {
      var pL = panel(g, 40, 108, 430, 340, { title: "10% labels — MNIST superpixel graphs (%)" });
      var bars = [
        { n: "scratch", v: 79.71, c: C.dim },
        { n: "GAE", v: 86.67, c: C.blue },
        { n: "Infomax", v: 83.34, c: C.blue },
        { n: "GraphCL", v: 93.11, c: C.teal }
      ];
      var baseY = 410, scale = 2.6, rects = [], labels = [];
      S("line", { x1: 60, y1: baseY, x2: 450, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, pL);
      bars.forEach(function (d, i) {
        var cx = 105 + i * 92;
        var r = S("rect", { x: cx - 22, y: baseY, width: 44, height: 0, rx: 4, fill: d.c }, pL);
        var v = TX(pL, cx, baseY - 8, "", { "font-size": 13, "text-anchor": "middle", fill: d.c === C.dim ? C.sub : d.c });
        TX(pL, cx, baseY + 22, d.n, { "font-size": 13, "text-anchor": "middle", fill: C.ink });
        rects.push({ r: r, v: v, d: d, cx: cx });
      });
      var pR = panel(g, 500, 108, 420, 340, { title: "RL-S2V attack, 4-layer GNN (%)" });
      var rB = [
        { n: "no pre-train", v: 70.20, c: C.dim },
        { n: "GraphCL", v: 84.86, c: C.teal }
      ];
      var rects2 = [];
      S("line", { x1: 520, y1: baseY, x2: 900, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, pR);
      rB.forEach(function (d, i) {
        var cx = 620 + i * 190;
        var r = S("rect", { x: cx - 34, y: baseY, width: 68, height: 0, rx: 4, fill: d.c }, pR);
        var v = TX(pR, cx, baseY - 8, "", { "font-size": 14, "text-anchor": "middle", fill: d.c === C.dim ? C.sub : d.c });
        TX(pR, cx, baseY + 22, d.n, { "font-size": 13, "text-anchor": "middle", fill: C.ink });
        rects2.push({ r: r, v: v, d: d });
      });
      var head = TX(g, 480, 478, "One pre-trained encoder: higher few-label accuracy AND tougher GNNs under edge attacks.",
        { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      head.setAttribute("opacity", 0);
      function grow(list, t, k) {
        list.forEach(function (b, i) {
          var e = ease((t - 0.12 - i * 0.13) / 0.3);
          var h = b.d.v * scale * e;
          b.r.setAttribute("height", h);
          b.r.setAttribute("y", baseY - h);
          b.v.setAttribute("y", baseY - h - 6);
          b.v.textContent = e > 0.6 ? b.d.v.toFixed(2) : "";
        });
      }
      return {
        update: function (t) {
          grow(rects, t, 0);
          grow(rects2, t - 0.1, 1);
          head.setAttribute("opacity", ease((t - 0.7) / 0.25));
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
    TX(svg, 40, 54, "Graph Contrastive Learning with Augmentations", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "You et al. (NeurIPS 2020): contrast two augmented views of each graph to pre-train GNNs with no labels", { "font-size": 15, fill: C.sub });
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
    function btn(txt, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = txt;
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