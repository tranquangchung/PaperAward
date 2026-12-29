/* CKA — Similarity of Neural Network Representations Revisited (ICML 2019)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/svcca-icml2019.js"></script>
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
  function fa(el, a, b, t) { el.setAttribute("opacity", ease(clamp((t - a) / (b - a), 0, 1)).toFixed(3)); }

  /* ---------- palette (same dark card as the other animations) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* arrow with a small head, returned as an opacity-0 group */
  function mkArrow(g, x0, y0, x1, y1, col) {
    var ag = S("g", { opacity: 0 }, g);
    S("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: col, "stroke-width": 1.6 }, ag);
    var ang = Math.atan2(y1 - y0, x1 - x0);
    var bx = x1 - 9 * Math.cos(ang), by = y1 - 9 * Math.sin(ang);
    var px = -Math.sin(ang), py = Math.cos(ang);
    S("polygon", {
      points: x1 + "," + y1 + " " + (bx + 5.5 * px) + "," + (by + 5.5 * py) + " " + (bx - 5.5 * px) + "," + (by - 5.5 * py),
      fill: col
    }, ag);
    return ag;
  }

  /* ============ scene 1 — two networks, the same examples ============ */
  step("Two networks see the same n examples. Layers X and Y each produce activations — the question is whether the two layers compute the same function.",
    "activations X (n × p₁) and Y (n × p₂), collected on the same n examples",
    function (g) {
      var q = TX(g, 480, 128, "Do layers X and Y compute the same function?", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      function net(x, col, name, chipFill) {
        var ng = S("g", { opacity: 0 }, g);
        for (var i = 0; i < 5; i++) {
          var y = 160 + i * 42;
          var hot = i === 2;
          S("rect", { x: x, y: y, width: 110, height: 30, rx: 7, fill: hot ? chipFill : "#131a22", stroke: hot ? col : C.line, "stroke-width": hot ? 2 : 1.2 }, ng);
          if (hot) TX(ng, x + 55, y + 20, name, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: col });
        }
        TX(ng, x + 55, 392, "network " + name.slice(-1), { "font-size": 13, "text-anchor": "middle", fill: C.dim });
        return ng;
      }
      var nl = net(90, C.teal, "layer X", "#12231d");
      var nr = net(760, C.orange, "layer Y", "#241722");
      function grid(x, y, col) {
        var gg = S("g", { opacity: 0 }, g);
        for (var r = 0; r < 5; r++) for (var c = 0; c < 4; c++) {
          var v = ((r * 5 + c * 3 + r * c * 2) % 7) / 7;
          S("rect", { x: x + c * 15, y: y + r * 15, width: 13, height: 13, rx: 2, fill: col, opacity: (0.25 + 0.65 * v).toFixed(2) }, gg);
        }
        return gg;
      }
      var mx = grid(370, 210, C.teal);
      var my = grid(510, 210, C.orange);
      TX(g, 400, 330, "X: n × p₁", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, 540, 330, "Y: n × p₂", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var aL = mkArrow(g, 206, 259, 362, 244, C.sub);
      var aR = mkArrow(g, 754, 259, 578, 244, C.sub);
      return {
        update: function (t) {
          fa(q, 0, 0.15, t);
          fa(nl, 0.1, 0.28, t); fa(nr, 0.2, 0.38, t);
          fa(mx, 0.45, 0.62, t); fa(my, 0.55, 0.72, t);
          fa(aL, 0.72, 0.88, t); fa(aR, 0.8, 0.96, t);
        }
      };
    });

  /* ============ scene 2 — compare similarity structures ============ */
  step("Instead of neurons, compare each layer's similarity matrix: entry (i, j) says how much examples i and j look alike in that layer.",
    "K = XXᵀ, L = YYᵀ — entry (i, j): how similar examples i and j look in that layer",
    function (g) {
      function rsm(x, label) {
        var gg = S("g", { opacity: 0 }, g);
        TX(gg, x + 85, 138, label, { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        var cells = [];
        for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) {
          var v = i === j ? 1 : 0.75 / (1 + Math.abs(i - j)) + ((i * 7 + j * 13 + i * j * 3) % 5) / 40;
          cells.push({ el: S("rect", { x: x + j * 34, y: 150 + i * 34, width: 34, height: 34, fill: C.teal, opacity: 0 }, gg), a: 0.04 + (i + j) * 0.028, o: Math.min(0.95, 0.15 + v * 0.8) });
        }
        return { g: gg, cells: cells };
      }
      var K = rsm(170, "layer X — K = XXᵀ");
      var L = rsm(590, "layer Y — L = YYᵀ");
      var ringK = S("rect", { x: 272, y: 184, width: 34, height: 34, fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      var ringL = S("rect", { x: 692, y: 184, width: 34, height: 34, fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      var t1 = TX(g, 480, 356, "highlighted cells: the SAME pair of examples in both layers", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var t2 = TX(g, 480, 392, "compare the structures — not the neurons", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          var all = K.cells.concat(L.cells);
          for (var i = 0; i < all.length; i++) all[i].el.setAttribute("opacity", (all[i].o * ease(clamp((t - all[i].a) * 4, 0, 1))).toFixed(3));
          fa(K.g, 0, 0.05, t); fa(L.g, 0, 0.05, t);
          fa(ringK, 0.55, 0.7, t); fa(ringL, 0.62, 0.77, t);
          fa(t1, 0.72, 0.85, t); fa(t2, 0.85, 1, t);
        }
      };
    });

  /* ============ scene 3 — center, align, normalize ============ */
  step("Center, align with a trace, and normalize by the self-alignments. CKA lands in [0, 1]: 1 means the layers compute the same function up to rotation and rescaling.",
    "CKA = tr(KHLH) / √(tr(KHKH) · tr(LHLH)) — invariant to rotation, scale, width",
    function (g) {
      var boxes = [
        { x: 60, w: 180, t1: "K, L", t2: "similarity matrices" },
        { x: 290, w: 180, t1: "center", t2: "subtract means" },
        { x: 520, w: 180, t1: "align", t2: "tr(KHLH)" },
        { x: 750, w: 150, t1: "normalize", t2: "÷ self-align" }
      ];
      var bgs = [], i;
      for (i = 0; i < 4; i++) {
        var b = boxes[i];
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: b.x, y: 150, width: b.w, height: 70, rx: 10, fill: "#131a22", stroke: i === 3 ? C.teal : C.line, "stroke-width": i === 3 ? 2 : 1.2 }, bg);
        TX(bg, b.x + b.w / 2, 180, b.t1, { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: i === 3 ? C.teal : C.ink });
        TX(bg, b.x + b.w / 2, 202, b.t2, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        bgs.push(bg);
      }
      var a1 = mkArrow(g, 242, 185, 286, 185, C.sub);
      var a2 = mkArrow(g, 472, 185, 516, 185, C.sub);
      var a3 = mkArrow(g, 702, 185, 746, 185, C.sub);
      var eq = TX(g, 480, 274, "CKA  =  tr(KHLH) / √( tr(KHKH) · tr(LHLH) )", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var track = S("rect", { x: 200, y: 330, width: 560, height: 14, rx: 7, fill: C.line, opacity: 0 }, g);
      var fillW = S("rect", { x: 200, y: 330, width: 0, height: 14, rx: 7, fill: C.teal, opacity: 0 }, g);
      var mk = S("g", { opacity: 0 }, g);
      S("circle", { cx: 200, cy: 322, r: 7, fill: C.ink }, mk);
      var z0 = TX(g, 200, 368, "0", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var z1 = TX(g, 760, 368, "1", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var dl = TX(g, 200, 392, "different layers", { "font-size": 13, fill: C.dim, opacity: 0 });
      var dr = TX(g, 760, 392, "identical up to rotation & scale", { "font-size": 13, "text-anchor": "end", fill: C.dim, opacity: 0 });
      var pills = [];
      var ptxt = ["rotations ✓", "rescalings ✓", "any width ✓"];
      for (i = 0; i < 3; i++) {
        var pg = S("g", { opacity: 0 }, g);
        S("rect", { x: 240 + i * 170, y: 412, width: 140, height: 34, rx: 17, fill: "#12231d", stroke: C.teal, "stroke-width": 1.4 }, pg);
        TX(pg, 310 + i * 170, 434, ptxt[i], { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
        pills.push(pg);
      }
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) fa(bgs[i], 0.05 + i * 0.11, 0.17 + i * 0.11, t);
          fa(a1, 0.16, 0.26, t); fa(a2, 0.27, 0.37, t); fa(a3, 0.38, 0.48, t);
          fa(eq, 0.5, 0.63, t);
          fa(track, 0.5, 0.6, t); fa(fillW, 0.62, 0.72, t); fa(mk, 0.62, 0.72, t);
          fa(dl, 0.62, 0.75, t); fa(dr, 0.62, 0.75, t); fa(z0, 0.62, 0.75, t); fa(z1, 0.62, 0.75, t);
          for (var i = 0; i < 3; i++) fa(pills[i], 0.85, 0.98, t);
          var m = ease(clamp((t - 0.55) * 2.5, 0, 1));
          fillW.setAttribute("width", (560 * m).toFixed(1));
          mk.firstChild.setAttribute("cx", (200 + 560 * m).toFixed(1));
        }
      };
    });

  /* ============ scene 4 — Theorem 1: wide layers break CCA ============ */
  step("Theorem 1: when features outnumber examples, CCA's canonical correlations max out by rank alone — every layer pair scores the same. CKA keeps differentiating.",
    "Theorem 1: once features outnumber examples, CCA-style scores all collapse together",
    function (g) {
      TX(g, 250, 140, "CCA — rank-limited", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.red });
      TX(g, 710, 140, "CKA — structure-aware", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      S("line", { x1: 480, y1: 120, x2: 480, y2: 420, stroke: C.line, "stroke-width": 1 }, g);
      function thinGrid(cx, col) {
        var gg = S("g", { opacity: 0 }, g);
        for (var r = 0; r < 4; r++) for (var c = 0; c < 26; c++) {
          S("rect", { x: cx - 78 + c * 6, y: 170 + r * 10, width: 4, height: 8, fill: col, opacity: (0.3 + 0.5 * ((c * 7 + r * 3) % 5) / 5).toFixed(2) }, gg);
        }
        return gg;
      }
      var gl = thinGrid(250, C.blue);
      var gr = thinGrid(710, C.teal);
      var l1 = TX(g, 250, 244, "n = 4 examples, p ≫ n features", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var l2 = TX(g, 250, 288, "every layer pair scores", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var big = TX(g, 250, 344, "1.00", { "font-size": 40, "font-weight": 800, "text-anchor": "middle", fill: C.red, opacity: 0 });
      var l3 = TX(g, 250, 372, "for ALL pairs — rank alone", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var l4 = TX(g, 250, 396, "canonical correlations max out", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var r1 = TX(g, 710, 250, "unrelated layers still differ", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var bh = [40, 78, 108];
      var bars = [], i;
      for (i = 0; i < 3; i++) {
        bars.push(S("rect", { x: 628 + i * 60, y: 380, width: 44, height: 0, rx: 3, fill: [C.blue, C.violet, C.teal][i], opacity: 0.9 }, g));
      }
      var r2 = TX(g, 710, 404, "different layer pairs → different CKA", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var ban = TX(g, 480, 452, "Theorem 1: the invariances degenerate when features outnumber examples", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          fa(gl, 0.08, 0.25, t); fa(gr, 0.08, 0.25, t);
          fa(l1, 0.2, 0.32, t); fa(l2, 0.3, 0.4, t);
          fa(big, 0.38, 0.52, t); fa(l3, 0.46, 0.58, t); fa(l4, 0.52, 0.64, t);
          fa(r1, 0.35, 0.47, t);
          for (i = 0; i < 3; i++) {
            var h = bh[i] * ease(clamp((t - (0.45 + i * 0.12)) * 4, 0, 1));
            bars[i].setAttribute("height", h.toFixed(1));
            bars[i].setAttribute("y", (380 - h).toFixed(1));
          }
          fa(r2, 0.7, 0.82, t); fa(ban, 0.82, 0.96, t);
        }
      };
    });

  /* ============ scene 5 — sanity check (Table 2) ============ */
  step("Sanity check: can each index identify the matching layer of an architecturally identical twin? CKA scores 99.3%; plain CCA, 1.4%.",
    "layer-identification accuracy, 10 identically-structured CIFAR-10 CNNs (Table 2)",
    function (g) {
      var rows = [
        ["CCA", 1.4, C.red],
        ["PWCCA", 11.1, C.sub],
        ["SVCCA", 15.1, C.sub],
        ["Linear HSIC", 22.2, C.sub],
        ["Linear reg.", 45.4, C.sub],
        ["CKA (linear)", 99.3, C.teal]
      ];
      var bars = [], vls = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 200, 148 + i * 44, rows[i][0], { "font-size": 14, "text-anchor": "end", fill: rows[i][2], "font-weight": i === 5 ? 700 : 400 });
        bars.push(S("rect", { x: 212, y: 130 + i * 44, width: 0, height: 26, rx: 4, fill: rows[i][2], opacity: 0.88 }, g));
        vls.push(TX(g, 224, 149 + i * 44, "", { "font-size": 14, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      var note = TX(g, 212, 400, "maximum similarity picks the matching layer; logits excluded", { "font-size": 13, fill: C.dim, opacity: 0 });
      var cg = S("g", { opacity: 0 }, g);
      var cnt = makeCounters(cg, [
        { x: 200, c: C.sub, label: "identically-structured CNNs" },
        { x: 480, c: C.teal, label: "CKA finds the right layers" },
        { x: 760, c: C.red, label: "CCA finds the right layers" }
      ]);
      cnt.set(["10", "99.3%", "1.4%"]);
      return {
        update: function (t) {
          for (i = 0; i < rows.length; i++) {
            var w = 6.2 * rows[i][1] * ease(clamp((t - (0.06 + i * 0.12)) * 4, 0, 1));
            bars[i].setAttribute("width", w.toFixed(1));
            vls[i].setAttribute("x", (220 + w).toFixed(1));
            vls[i].textContent = w > rows[i][1] * 6.2 * 0.25 ? rows[i][1] + "%" : "";
            fa(vls[i], 0.06 + i * 0.12 + 0.03, 0.06 + i * 0.12 + 0.13, t);
          }
          fa(cg, 0.75, 0.88, t); fa(note, 0.8, 0.92, t);
        }
      };
    });

  /* ============ scene 6 — what heatmaps revealed ============ */
  step("With a trustworthy score, heatmaps reveal structure: redundant depth at 8×, converging width, and shared early-layer representations across datasets.",
    "redundant depth at 8× · width convergence · CIFAR-10 and CIFAR-100 early layers agree",
    function (g) {
      function card(x, title, col) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 120, width: 270, height: 240, rx: 12, fill: "#121820", stroke: C.line, "stroke-width": 1.2 }, cg);
        TX(cg, x + 135, 152, title, { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: col });
        return cg;
      }
      var c1 = card(40, "DEPTH: redundant", C.orange);
      var c2 = card(345, "WIDTH: converging", C.blue);
      var c3 = card(650, "TRANSFER: shared", C.violet);
      var cells = [], r, c;
      for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) {
        cells.push({ el: S("rect", { x: 127 + c * 12, y: 172 + r * 12, width: 10, height: 10, rx: 2, fill: C.orange, opacity: 0 }, c1), a: 0.12 + (r + c) * 0.02, o: 0.15 + 0.75 * ((r + c) / 14) });
      }
      var d1 = TX(c1, 175, 302, "late layers ≈ the last layer", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var d2 = TX(c1, 175, 328, "accuracy 94.1% → 91.9%", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      S("line", { x1: 385, y1: 262, x2: 575, y2: 262, stroke: C.line, "stroke-width": 1.4 }, c2);
      S("line", { x1: 385, y1: 262, x2: 385, y2: 178, stroke: C.line, "stroke-width": 1.4 }, c2);
      TX(c2, 392, 174, "CKA", { "font-size": 12, fill: C.dim });
      TX(c2, 556, 282, "width →", { "font-size": 12, "text-anchor": "end", fill: C.dim });
      function curve(pts, col, parent) {
        var pl = S("polyline", { points: pts.join(" "), fill: "none", stroke: col, "stroke-width": 2.2, "stroke-dasharray": 300, "stroke-dashoffset": 300 }, parent);
        return pl;
      }
      var w1 = curve(["385,258 415,220 445,197 475,188 505,185 535,184 575,184"], C.teal, c2);
      var w2 = curve(["385,258 415,238 445,218 475,206 505,199 535,195 575,193"], C.blue, c2);
      var w3 = curve(["385,260 415,250 445,234 475,220 505,211 535,204 575,199"], C.violet, c2);
      var w4 = TX(c2, 480, 306, "similarity grows with width", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var w5 = TX(c2, 480, 330, "early layers saturate first", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      S("line", { x1: 690, y1: 262, x2: 880, y2: 262, stroke: C.line, "stroke-width": 1.4 }, c3);
      S("line", { x1: 690, y1: 262, x2: 690, y2: 178, stroke: C.line, "stroke-width": 1.4 }, c3);
      var t1 = curve(["690,190 728,198 766,220 804,244 842,258 880,264"], C.teal, c3);
      var t2 = curve(["690,258 728,256 766,252 804,248 842,242 880,236"], C.red, c3);
      var g1 = TX(c3, 698, 294, "— trained: CIFAR-10 vs CIFAR-100", { "font-size": 12, fill: C.teal, opacity: 0 });
      var g2 = TX(c3, 698, 314, "— untrained nets", { "font-size": 12, fill: C.red, opacity: 0 });
      var g3 = TX(c3, 785, 340, "early layers agree across datasets", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.violet, opacity: 0 });
      var ban = TX(g, 480, 434, "CKA: the standard yardstick for representations", { "font-size": 21, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          fa(c1, 0.05, 0.18, t); fa(c2, 0.15, 0.28, t); fa(c3, 0.25, 0.38, t);
          for (var i = 0; i < cells.length; i++) cells[i].el.setAttribute("opacity", (cells[i].o * ease(clamp((t - cells[i].a) * 4, 0, 1))).toFixed(3));
          fa(d1, 0.45, 0.55, t); fa(d2, 0.52, 0.62, t);
          var mA = ease(clamp((t - 0.3) * 2.2, 0, 1));
          w1.setAttribute("stroke-dashoffset", (300 * (1 - mA)).toFixed(1));
          var mB = ease(clamp((t - 0.42) * 2.2, 0, 1));
          w2.setAttribute("stroke-dashoffset", (300 * (1 - mB)).toFixed(1));
          w3.setAttribute("stroke-dashoffset", (300 * (1 - mB)).toFixed(1));
          fa(w4, 0.6, 0.7, t); fa(w5, 0.66, 0.76, t);
          var mC = ease(clamp((t - 0.42) * 2.2, 0, 1));
          t1.setAttribute("stroke-dashoffset", (300 * (1 - mC)).toFixed(1));
          t2.setAttribute("stroke-dashoffset", (300 * (1 - mC)).toFixed(1));
          fa(g1, 0.62, 0.72, t); fa(g2, 0.68, 0.78, t); fa(g3, 0.74, 0.84, t);
          fa(ban, 0.85, 0.97, t);
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    root.style.color = C.ink;
    root.style.fontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "CKA: comparing neural network layers", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Similarity of similarity matrices — the score that never degenerates with width.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML = "<style>" +
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}" +
      "</style>" +
      "<button class='pwa-nav' data-a='prev' aria-label='Previous step'>◀ Prev</button>" +
      "<button class='pwa-play' data-a='play' aria-label='Pause'>Pause</button>" +
      "<button class='pwa-nav' data-a='next' aria-label='Next step'>Next ▶</button>" +
      "<span data-r='cap' style='flex:1 1 240px;font-size:15px;color:#c6d0da'></span>" +
      "<span data-r='ind' style='font-size:14px;color:#66737f;font-variant-numeric:tabular-nums;white-space:nowrap'></span>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r='cap']");
    var indTx = ctl.querySelector("[data-r='ind']");
    var bPlay = ctl.querySelector("[data-a='play']");

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) {
        scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      }
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; }
      else if (a === "next") { idx = (idx + 1) % scenes.length; t = 0; }
      else { playing = !playing; }
      render();
    });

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
    raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();