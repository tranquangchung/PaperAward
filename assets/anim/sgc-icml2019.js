/* SGC (arXiv 1902.07153, ICML 2019) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sgc-icml2019.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
  /* ============ scene 1 - GCN vs SGC schematic (Figure 1) ============ */
  step("A GCN repeats propagate-weight-activate K times; SGC collapses the whole stack into propagation plus one linear classifier.",
    "Figure 1: top row = GCN, bottom row = SGC (Eq. 8: softmax(S^K X Theta)).",
    function (g) {
      TX(g, 60, 122, "A GCN repeats three operations; SGC collapses them into two", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      /* GCN row */
      box(g, 50, 150, 54, 54, C.blue, "X", 17);
      arrow(g, 108, 177, 126, 177, C.dim);
      box(g, 130, 150, 196, 54, C.violet, "S -> Theta -> ReLU", 14);
      arrow(g, 330, 177, 348, 177, C.dim);
      box(g, 352, 150, 196, 54, C.violet, "S -> Theta -> ReLU", 14);
      TX(g, 585, 183, "x K", { "font-size": 17, fill: C.dim, "font-weight": 700 });
      box(g, 625, 150, 196, 54, C.violet, "S -> Theta", 14);
      arrow(g, 825, 177, 843, 177, C.dim);
      box(g, 847, 150, 73, 54, C.orange, "softmax", 13);
      TX(g, 60, 232, "each layer: propagate (Eq. 4), weight, ReLU (Eq. 5); depth = K-hop receptive field", { "font-size": 14, fill: C.dim });

      /* highlight behind the SGC row, created before its boxes */
      var hl = S("rect", { x: 44, y: 264, width: 876, height: 84, rx: 10, fill: "#12312a", opacity: 0 }, g);

      /* SGC row */
      box(g, 50, 280, 54, 54, C.blue, "X", 17);
      arrow(g, 108, 307, 126, 307, C.dim);
      box(g, 130, 280, 330, 54, C.teal, "X_bar = S^K X  (fixed, parameter-free)", 14);
      arrow(g, 464, 307, 482, 307, C.dim);
      box(g, 486, 280, 330, 54, C.teal, "softmax(X_bar Theta)  (convex)", 15);
      TX(g, 60, 368, "SGC (Eq. 8): propagate K steps once, then one linear classifier trained by convex cross-entropy", { "font-size": 14, fill: C.sub });
      TX(g, 60, 394, "Same K-hop receptive field - only the nonlinearity and the extra weight matrices disappear.", { "font-size": 14, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "propagations (GCN = SGC)" },
        { x: 520, c: C.blue, label: "weight matrices in SGC" },
        { x: 800, c: C.orange, label: "ReLU layers in SGC" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          hl.setAttribute("opacity", clamp((e - 0.4) / 0.4, 0, 1) * 0.9);
          ctr.set(["K", "1", "0"]);
        }
      };
    });

  /* ============ scene 2 - toy smoothing on a 5-node path ============ */
  step("Toy: on a 5-node path, K = 2 propagations let logistic regression predict the middle node from only 2 labels.",
    "Each multiply by S moves information one hop; after K steps a node sees its K-hop neighborhood.",
    function (g) {
      TX(g, 60, 122, "Toy: a 5-node path - K = 2 propagations carry labels two hops outward", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var i, nodes = [], rings = [], edges = [], cx, cy = 230;
      for (i = 0; i < 5; i++) {
        cx = 110 + i * 62;
        nodes.push({ x: cx, y: cy });
        if (i > 0) {
          edges.push(S("line", {
            x1: nodes[i - 1].x + 19, y1: cy, x2: cx - 19, y2: cy,
            stroke: C.line, "stroke-width": 1.6
          }, g));
        }
      }
      for (i = 0; i < 4; i++) arrow(g, nodes[i].x + 24, cy, nodes[i + 1].x - 24, cy, C.line);
      for (i = 0; i < 5; i++) {
        cx = nodes[i].x;
        S("circle", {
          cx: cx, cy: cy, r: 19,
          fill: i === 0 ? "#1c5a49" : i === 4 ? "#5a1c2c" : "#141b23",
          stroke: i === 0 ? C.teal : i === 4 ? C.red : C.line, "stroke-width": 2
        }, g);
        TX(g, cx, cy + 5, String(i + 1), { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        rings.push(S("circle", { cx: cx, cy: cy, r: 26, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g));
      }
      TX(g, 234, 292, "5-node path graph; labelled: node 1 (A, teal), node 5 (B, red)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      box(g, 470, 150, 430, 190, C.blue);
      TX(g, 490, 182, "Node 3's receptive field:", { "font-size": 15, fill: C.sub });
      var l0 = TX(g, 490, 214, "k = 0:  sees only itself", { "font-size": 15, fill: C.ink });
      var l1 = TX(g, 490, 244, "k = 1:  blends nodes 2, 3, 4", { "font-size": 15, fill: C.ink });
      var l2 = TX(g, 490, 274, "k = 2:  blends nodes 1, 2, 3, 4, 5", { "font-size": 15, fill: C.ink });
      TX(g, 490, 312, "labels live at nodes 1 and 5 only", { "font-size": 13, fill: C.dim });

      TX(g, 60, 372, "With only 2 labels, logistic regression on S^2 X still predicts node 3's class.", { "font-size": 14, fill: C.sub });
      TX(g, 60, 394, "Smoothness = labels spreading along edges; that is what K-step propagation buys.", { "font-size": 14, fill: C.dim });

      var sets = [[2], [1, 2, 3], [0, 1, 2, 3, 4]];
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "propagation steps K" },
        { x: 520, c: C.blue, label: "hops reached from node 3" },
        { x: 800, c: C.orange, label: "labelled nodes" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var k = e < 0.34 ? 0 : e < 0.67 ? 1 : 2;
          var set = sets[k], j;
          for (j = 0; j < 5; j++) rings[j].setAttribute("opacity", set.indexOf(j) >= 0 ? 1 : 0);
          for (j = 0; j < 4; j++) {
            var on = set.indexOf(j) >= 0 && set.indexOf(j + 1) >= 0;
            edges[j].setAttribute("stroke", on ? C.orange : C.line);
            edges[j].setAttribute("stroke-width", on ? 2.4 : 1.6);
          }
          l1.setAttribute("opacity", k >= 1 ? 1 : 0.15);
          l2.setAttribute("opacity", k >= 2 ? 1 : 0.15);
          ctr.set(["2", String(k), "2"]);
        }
      };
    });

  /* ============ scene 3 - delete ReLUs, collapse the stack ============ */
  step("Deleting every ReLU leaves a composition of linear maps: the K weights collapse into one Theta, the K propagations into S^K.",
    "Eq. 7 -> Eq. 8: softmax(S ... S X Theta^(1) ... Theta^(K)) collapses to softmax(S^K X Theta).",
    function (g) {
      TX(g, 60, 122, "Delete the ReLUs: the stack collapses into one linear map", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      box(g, 60, 150, 380, 230, C.violet);
      TX(g, 80, 182, "A GCN layer, repeated K times (Eqs. 4-5):", { "font-size": 15, fill: C.sub });
      box(g, 100, 200, 150, 38, C.blue, "propagate: S H", 13);
      arrow(g, 175, 242, 175, 260, C.dim);
      box(g, 100, 264, 150, 38, C.blue, "weight: H Theta", 13);
      arrow(g, 175, 306, 175, 324, C.dim);
      box(g, 100, 328, 150, 36, C.red, "ReLU", 14);
      var strike = S("line", { x1: 92, y1: 346, x2: 92, y2: 346, stroke: C.red, "stroke-width": 3 }, g);
      TX(g, 285, 216, "x K", { "font-size": 22, fill: C.violet, "font-weight": 800 });
      TX(g, 285, 244, "propagate,", { "font-size": 13, fill: C.dim });
      TX(g, 285, 262, "weight,", { "font-size": 13, fill: C.dim });
      TX(g, 285, 280, "activate", { "font-size": 13, fill: C.dim });

      var rp = S("g", { opacity: 0 }, g);
      box(rp, 480, 150, 420, 230, C.teal);
      TX(rp, 500, 182, "SGC (Eq. 8):", { "font-size": 15, fill: C.sub });
      TX(rp, 500, 222, "Yhat = softmax( S^K X Theta )", { "font-size": 20, fill: C.teal, "font-weight": 700 });
      TX(rp, 500, 258, "Theta = Theta^(1) ... Theta^(K)", { "font-size": 15, fill: C.ink });
      TX(rp, 500, 284, "S^K X : K sparse products, no gradients", { "font-size": 14, fill: C.sub });
      TX(rp, 500, 320, "loss = cross-entropy(softmax(X_bar Theta))", { "font-size": 14, fill: C.sub });
      TX(rp, 500, 346, "convex in Theta - any optimizer converges", { "font-size": 14, fill: C.dim });

      TX(g, 60, 398, "Same K-hop receptive field; only the function class shrinks - to linear.", { "font-size": 14, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "propagations (unchanged)" },
        { x: 520, c: C.blue, label: "ReLU layers deleted" },
        { x: 800, c: C.orange, label: "weight matrices left" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          strike.setAttribute("x2", lerp(92, 262, clamp(e / 0.5, 0, 1)));
          rp.setAttribute("opacity", clamp((e - 0.5) / 0.4, 0, 1));
          ctr.set(["K", "K", "1"]);
        }
      };
    });
  /* ============ scene 4 - spectral view: low-pass filter ============ */
  step("Spectral view: K propagation steps multiply spectral coefficients by (1 - lambda)^K - a low-pass filter; self-loops shrink the spectrum.",
    "Theorem 1: 0 = lambda_1 = lambda_tilde_1 < lambda_tilde_n < lambda_n; self-loops shrink the spectrum.",
    function (g) {
      TX(g, 60, 122, "Spectral view: K propagations = a low-pass filter (Figure 2)", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      /* left: spectrum shrinkage bars */
      box(g, 60, 150, 390, 240, C.violet);
      TX(g, 80, 182, "Theorem 1: self-loops shrink the spectrum", { "font-size": 15, fill: C.sub });
      TX(g, 80, 220, "no self-loops:   lambda_n ~ 2.0", { "font-size": 14, fill: C.ink });
      var b1 = S("rect", { x: 80, y: 230, width: 0, height: 16, rx: 3, fill: C.violet }, g);
      TX(g, 80, 282, "with self-loops:   lambda_tilde_n ~ 1.5", { "font-size": 14, fill: C.ink });
      var b2 = S("rect", { x: 80, y: 292, width: 0, height: 16, rx: 3, fill: C.teal }, g);
      TX(g, 80, 340, "shrunken spectrum -> (1 - lambda)^K stays", { "font-size": 13, fill: C.dim });
      TX(g, 80, 360, "positive and decaying: a clean low-pass", { "font-size": 13, fill: C.dim });

      /* right: filter curves (1 - lambda)^K */
      box(g, 490, 150, 410, 240, C.blue);
      TX(g, 510, 180, "Filter (1 - lambda)^K for lambda in [0, 1]", { "font-size": 14, fill: C.sub });
      S("line", { x1: 530, y1: 340, x2: 870, y2: 340, stroke: C.line, "stroke-width": 1.4 }, g);
      S("line", { x1: 530, y1: 195, x2: 530, y2: 340, stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 862, 358, "lambda", { "font-size": 12, fill: C.dim });
      TX(g, 508, 200, "g", { "font-size": 12, fill: C.dim });

      var curves = [], Ks = [1, 3, 6], cols = [C.teal, C.blue, C.violet], ki, li, pts, l, v;
      for (ki = 0; ki < 3; ki++) {
        pts = [];
        for (li = 0; li <= 60; li++) {
          l = li / 60 * 1.0;
          v = Math.pow(1 - l, Ks[ki]);
          pts.push((530 + l * 340).toFixed(1) + "," + (340 - v * 130).toFixed(1));
        }
        curves.push({
          el: S("polyline", { points: "", fill: "none", stroke: cols[ki], "stroke-width": 2 }, g),
          pts: pts
        });
      }
      TX(g, 795, 209, "K = 1", { "font-size": 12, fill: C.teal });
      TX(g, 795, 225, "K = 3", { "font-size": 12, fill: C.blue });
      TX(g, 795, 241, "K = 6", { "font-size": 12, fill: C.violet });
      TX(g, 510, 378, "Figure 2: K propagations low-pass Cora's 3rd feature", { "font-size": 13, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "lambda_n, no self-loops" },
        { x: 520, c: C.blue, label: "lambda_tilde_n, self-loops" },
        { x: 800, c: C.orange, label: "filter after K steps" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i, frac = clamp((e - 0.45) / 0.5, 0, 1), n;
          b1.setAttribute("width", 340 * clamp(e / 0.4, 0, 1));
          b2.setAttribute("width", 255 * clamp((e - 0.25) / 0.4, 0, 1));
          n = Math.max(2, Math.ceil(frac * 61));
          for (i = 0; i < 3; i++) curves[i].el.setAttribute("points", curves[i].pts.slice(0, n).join(" "));
          ctr.set(["2.0", "1.5", "low-pass"]);
        }
      };
    });

  /* ============ scene 5 - the SGC pipeline ============ */
  step("SGC in practice: precompute the smoothed features once, then train one convex logistic regression - no gradients flow through the graph.",
    "Eq. 8 as a pipeline; on Reddit, L-BFGS without regularization converged in 2 steps.",
    function (g) {
      TX(g, 60, 122, "SGC in practice: precompute features once, then convex regression", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      box(g, 60, 150, 210, 74, C.blue);
      TX(g, 165, 180, "X: node features", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 165, 204, "Cora: 2708 x 140", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 274, 187, 296, 187, C.dim);
      box(g, 300, 150, 260, 74, C.teal);
      TX(g, 430, 180, "S^K X: smooth K steps", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 430, 204, "parameter-free, one pass", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 564, 187, 586, 187, C.dim);
      box(g, 590, 150, 270, 74, C.orange);
      TX(g, 725, 180, "softmax(X_bar Theta)", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 725, 204, "cross-entropy: convex", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      /* convex loss parabola */
      S("line", { x1: 90, y1: 384, x2: 490, y2: 384, stroke: C.line, "stroke-width": 1.4 }, g);
      S("line", { x1: 90, y1: 258, x2: 90, y2: 384, stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 96, 252, "loss", { "font-size": 12, fill: C.dim });
      TX(g, 452, 400, "Theta", { "font-size": 12, fill: C.dim });
      var ppts = [], px;
      for (px = 100; px <= 480; px += 8) ppts.push(px + "," + (272 + Math.pow((px - 290) / 190, 2) * 96).toFixed(1));
      S("polyline", { points: ppts.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      var dot = S("circle", { cx: 120, cy: 366, r: 5, fill: C.orange }, g);
      TX(g, 150, 268, "convex: any optimizer", { "font-size": 13, fill: C.dim });
      TX(g, 150, 286, "reaches the global optimum", { "font-size": 13, fill: C.dim });

      TX(g, 520, 280, "no gradients flow through S^K X", { "font-size": 15, fill: C.sub });
      TX(g, 520, 306, "Reddit: L-BFGS converged in 2 steps", { "font-size": 15, fill: C.sub });
      TX(g, 520, 332, "SGC trains in seconds; GCN needs minutes", { "font-size": 15, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "learned parameters" },
        { x: 520, c: C.blue, label: "gradient steps through S" },
        { x: 800, c: C.orange, label: "Reddit: L-BFGS steps" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), dx = lerp(120, 290, e);
          dot.setAttribute("cx", dx);
          dot.setAttribute("cy", 272 + Math.pow((dx - 290) / 190, 2) * 96);
          ctr.set(["Theta", "0", "2"]);
        }
      };
    });

  /* ============ scene 6 - accuracy (Tables 2-3) ============ */
  step("Accuracy: SGC matches GCN on all three citation datasets with zero variance, and beats supervised SAGE on Reddit with no feature learning.",
    "Table 2: Cora 81.0 vs 81.4, Citeseer 71.9 vs 70.9, Pubmed 78.9 vs 79.0; Table 3: Reddit micro F1 94.9.",
    function (g) {
      TX(g, 60, 122, "Accuracy: SGC matches GCN on citation graphs (Table 2)", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      TX(g, 60, 148, "GCN (violet)  vs  SGC (teal), test accuracy %", { "font-size": 13, fill: C.sub });

      var data = [
        { name: "Cora", gcn: 81.4, sgc: 81.0, cx: 170 },
        { name: "Citeseer", gcn: 70.9, sgc: 71.9, cx: 300 },
        { name: "Pubmed", gcn: 79.0, sgc: 78.9, cx: 430 }
      ];
      var bars = [], labels = [], i, d, h;
      S("line", { x1: 70, y1: 370, x2: 500, y2: 370, stroke: C.line, "stroke-width": 1.4 }, g);
      for (i = 0; i < 3; i++) {
        d = data[i];
        bars.push(S("rect", { x: d.cx - 50, y: 370, width: 44, height: 0, rx: 3, fill: C.violet }, g));
        bars.push(S("rect", { x: d.cx + 6, y: 370, width: 44, height: 0, rx: 3, fill: C.teal }, g));
        labels.push(TX(g, d.cx - 28, 364, d.gcn.toFixed(1), { "font-size": 12, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        labels.push(TX(g, d.cx + 28, 364, d.sgc.toFixed(1), { "font-size": 12, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, d.cx, 392, d.name, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }

      box(g, 520, 150, 380, 230, C.orange);
      TX(g, 540, 180, "Reddit micro F1 % (Table 3)", { "font-size": 15, fill: C.sub });
      var red = [
        { n: "GaAN (sup.)", v: 96.4, c: C.violet },
        { n: "SAGE-LSTM", v: 95.4, c: C.violet },
        { n: "SGC (no learning)", v: 94.9, c: C.teal },
        { n: "FastGCN (sup.)", v: 93.7, c: C.blue },
        { n: "SAGE-GCN (sup.)", v: 93.0, c: C.blue }
      ];
      var rbars = [], rvals = [], j, w;
      for (j = 0; j < 5; j++) {
        TX(g, 536, 208 + j * 26, red[j].n, { "font-size": 12, fill: red[j].c === C.teal ? C.ink : C.dim, "font-weight": red[j].c === C.teal ? 700 : 400 });
        rbars.push(S("rect", { x: 660, y: 197 + j * 26, width: 0, height: 13, rx: 3, fill: red[j].c }, g));
        rvals.push(TX(g, 668, 208 + j * 26, red[j].v.toFixed(1), { "font-size": 11, fill: C.ink, opacity: 0 }));
      }
      TX(g, 536, 356, "GCN: out of memory (OOM)", { "font-size": 12, fill: C.red });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "SGC Cora (GCN: 81.4)" },
        { x: 520, c: C.blue, label: "SGC Citeseer (GCN: 70.9)" },
        { x: 800, c: C.orange, label: "Reddit F1, SGC (no learning)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), gi, hh, fr;
          for (i = 0; i < 3; i++) {
            fr = clamp((e - i * 0.1) / 0.5, 0, 1);
            for (gi = 0; gi < 2; gi++) {
              h = (data[i][gi === 0 ? "gcn" : "sgc"] - 55) * 6.2 * fr;
              bars[i * 2 + gi].setAttribute("height", h);
              bars[i * 2 + gi].setAttribute("y", 370 - h);
              labels[i * 2 + gi].setAttribute("opacity", fr);
              labels[i * 2 + gi].setAttribute("y", 364 - h);
            }
          }
          for (j = 0; j < 5; j++) {
            fr = clamp((e - 0.15 - j * 0.08) / 0.45, 0, 1);
            w = (red[j].v - 90) / 7 * 210 * fr;
            rbars[j].setAttribute("width", w);
            rvals[j].setAttribute("x", 668 + w);
            rvals[j].setAttribute("opacity", fr);
          }
          ctr.set(["81.0", "71.9", "94.9"]);
        }
      };
    });

  /* ============ scene 7 - headline: training speed (Figure 3) ============ */
  step("Headline: identical accuracy at a fraction of the training time - SGC is the 1x baseline against models 6x to 909x slower.",
    "Figure 3: relative training time on Pubmed (GTX 1080 Ti); on Reddit, FastGCN needs 100x.",
    function (g) {
      TX(g, 60, 122, "Speed: SGC 1x vs baselines up to 909x slower (Figure 3)", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var rows = [
        { n: "SGC", v: 1, c: C.teal },
        { n: "FastGCN", v: 6, c: C.blue },
        { n: "GCN", v: 28, c: C.violet },
        { n: "GIN", v: 89, c: C.violet },
        { n: "DGI", v: 260, c: C.blue },
        { n: "GAT", v: 415, c: C.orange },
        { n: "LNet", v: 909, c: C.red }
      ];
      var bars = [], vals = [], i, y, wmax;
      for (i = 0; i < 7; i++) {
        y = 152 + i * 32;
        TX(g, 240, y + 13, rows[i].n, { "font-size": 14, fill: rows[i].c === C.teal ? C.ink : C.sub, "text-anchor": "end", "font-weight": rows[i].c === C.teal ? 700 : 400 });
        wmax = 560 * Math.sqrt(rows[i].v / 909);
        bars.push(S("rect", { x: 252, y: y, width: 0, height: 19, rx: 3, fill: rows[i].c }, g));
        vals.push(TX(g, 260, y + 14, rows[i].v + "x", { "font-size": 13, fill: C.ink, opacity: 0 }));
      }
      TX(g, 60, 384, "relative training time, sqrt scale; SGC = 1x baseline (Pubmed, GTX 1080 Ti)", { "font-size": 13, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "SGC training time" },
        { x: 520, c: C.blue, label: "GCN (GAT: 415x)" },
        { x: 800, c: C.orange, label: "LNet" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i, fr, w;
          for (i = 0; i < 7; i++) {
            fr = clamp((e - i * 0.07) / 0.45, 0, 1);
            w = 560 * Math.sqrt(rows[i].v / 909) * fr;
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", 252 + w + 8);
            vals[i].setAttribute("opacity", fr);
          }
          ctr.set(["1x", "28x", "909x"]);
        }
      };
    });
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
    TX(svg, 40, 54, "SGC: a GCN with its ReLUs deleted", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Fixed K-step propagation plus one convex logistic regression: same accuracy, up to 100x faster.",
      { "font-size": 17, fill: C.sub });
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
