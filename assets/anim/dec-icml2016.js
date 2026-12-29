/* PaperAward animation — Unsupervised Deep Embedding for Clustering Analysis (ICML 2016),
   id: dec-icml2016.  Engine: vanilla JS + inline SVG, 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function diamond(g, cx, cy, r, col) {
    return S("path", { d: "M " + cx + " " + (cy - r) + " L " + (cx + r) + " " + cy + " L " + cx + " " + (cy + r) + " L " + (cx - r) + " " + cy + " Z", fill: col }, g);
  }
  /* deterministic pseudo-random point cloud: 4 clusters, mixed vs separated positions */
  var KCOL = [C.teal, C.orange, C.blue, C.purple];
  function cloud(cx, cy, spread, n, seed) {
    var pts = [];
    var s = seed;
    for (var i = 0; i < n; i++) {
      s = (s * 9301 + 49297) % 233280;
      var r1 = s / 233280;
      s = (s * 9301 + 49297) % 233280;
      var r2 = s / 233280;
      var ang = r1 * 6.2832, rad = Math.sqrt(r2) * spread;
      pts.push([cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)]);
    }
    return pts;
  }
  var CL = [
    { a: cloud(300, 240, 55, 9, 11), b: cloud(150, 200, 22, 9, 31) },
    { a: cloud(330, 300, 55, 9, 57), b: cloud(330, 170, 22, 9, 71) },
    { a: cloud(270, 330, 55, 9, 89), b: cloud(190, 330, 22, 9, 97) },
    { a: cloud(350, 230, 55, 9, 131), b: cloud(430, 260, 22, 9, 149) }
  ];
  function drawCloud(g, ci, pts, r) {
    var arr = [];
    for (var i = 0; i < pts.length; i++) {
      arr.push(S("circle", { cx: pts[i][0], cy: pts[i][1], r: r || 3.5, fill: KCOL[ci] }, g));
    }
    return arr;
  }

  /* Scene 1 — why raw features fail; DEC learns the space */
  step("Same data, two feature spaces: k-means on raw pixels cannot separate the classes; DEC learns an embedding where they do.",
    "Table 2: k-means on MNIST pixels 53.49% ACC vs DEC 84.30% — the feature space is part of the algorithm.",
    function (g) {
      TX(g, 40, 128, "Clustering is only as good as the feature space", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* left panel: fixed mixed cloud */
      var panelL = S("g", {}, g);
      S("rect", { x: 40, y: 150, width: 440, height: 300, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, panelL);
      TX(g, 60, 178, "k-means in raw space", { "font-size": 16, "font-weight": 700, fill: C.sub });
      for (var i = 0; i < 4; i++) drawCloud(panelL, i, CL[i].a);
      var wrongTx = TX(g, 60, 470, "classes overlap — Euclidean distance in pixels is noise", { "font-size": 14, fill: C.dim });
      /* right panel: animating separation */
      S("rect", { x: 510, y: 150, width: 410, height: 300, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 530, 178, "DEC embedding Z", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var dots = [];
      for (var ci = 0; ci < 4; ci++) dots.push(drawCloud(g, ci, CL[ci].a));
      var cents = [];
      for (var cj = 0; cj < 4; cj++) cents.push(diamond(g, CL[cj].b[0][0], CL[cj].b[0][1], 8, "none"));
      cents.forEach(function (c) { c.setAttribute("stroke", C.ink); c.setAttribute("stroke-width", 2); c.setAttribute("opacity", 0); });
      var accTx = S("g", { opacity: 0 }, g);
      TX(accTx, 530, 470, "same points, re-embedded — clusters (◇) emerge", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var tt = ease(clamp((t - 0.25) / 0.55, 0, 1));
          for (var i = 0; i < 4; i++) {
            for (var j = 0; j < CL[i].a.length; j++) {
              var x = CL[i].a[j][0] + (CL[i].b[j][0] - CL[i].a[j][0]) * tt;
              /* right panel offset: shift both clouds by +470 */
              dots[i][j].setAttribute("cx", x + 450);
              dots[i][j].setAttribute("cy", CL[i].a[j][1] + (CL[i].b[j][1] - CL[i].a[j][1]) * tt);
            }
            var bx = CL[i].b[0][0] + 450, by = CL[i].b[0][1];
            cents[i].setAttribute("transform", "translate(" + ((bx - CL[i].b[0][0]) * tt) + " " + ((by - CL[i].b[0][1]) * tt) + ")");
          }
          wrongTx.setAttribute("opacity", 1);
          var cf = ease(clamp((t - 0.8) / 0.2, 0, 1));
          accTx.setAttribute("opacity", cf);
          for (var ck = 0; ck < 4; ck++) cents[ck].setAttribute("opacity", cf);
        }
      };
    });

  /* Scene 2 — architecture: phase 1 SAE, phase 2 encoder + k-means */
  step("Phase 1 pretrains a stacked denoising autoencoder and keeps only the encoder; phase 2 runs k-means in the latent space, then the KL loop.",
    "Figure 1: input → encoder → feature → (decoder discarded); DEC = encoder + centroids μ_j refined by KL(P‖Q).",
    function (g) {
      TX(g, 40, 128, "The network: build it, keep the encoder", { "font-size": 20, "font-weight": 700, fill: C.ink });
      function box(x, y, w, h, col, label) {
        var b = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col, "stroke-width": 2 }, g);
        if (label) TX(g, x + 8, y - 8, label, { "font-size": 13, fill: col });
        return b;
      }
      /* top row: SAE */
      var t1 = S("g", {}, g);
      box(60, 180, 70, 44, C.sub, null); TX(t1, 72, 207, "input", { "font-size": 14, fill: C.sub });
      arrow(t1, 132, 202, 168, 202);
      box(170, 170, 190, 64, C.blue, "encoder (layers)");
      arrow(t1, 362, 202, 398, 202);
      box(400, 180, 60, 44, C.purple, null); TX(t1, 408, 207, "feature", { "font-size": 13, fill: C.purple });
      arrow(t1, 462, 202, 498, 202);
      var decBox = box(500, 170, 190, 64, C.dim, "decoder");
      arrow(t1, 692, 202, 728, 202);
      box(730, 180, 70, 44, C.dim, null); TX(t1, 738, 207, "recon", { "font-size": 13, fill: C.dim });
      var strike = S("line", { x1: 505, y1: 245, x2: 685, y2: 160, stroke: C.red, "stroke-width": 3, opacity: 0 }, g);
      var keepTx = TX(t1, 170, 270, "500-500-2000-k dense layers, pretrained layer by layer", { "font-size": 14, fill: C.dim });
      /* bottom row: DEC */
      var t2 = S("g", { opacity: 0 }, g);
      box(60, 340, 70, 44, C.sub, null); TX(t2, 72, 367, "x", { "font-size": 14, fill: C.sub });
      arrow(t2, 132, 362, 168, 362);
      var enc2 = box(170, 330, 190, 64, C.teal, "encoder  f_θ  (kept)");
      arrow(t2, 362, 362, 398, 362);
      box(400, 340, 60, 44, C.purple, null); TX(t2, 408, 367, "z_i", { "font-size": 13, fill: C.purple });
      arrow(t2, 462, 362, 508, 362);
      var zc = diamond(t2, 560, 362, 14, C.teal);
      var zc2 = diamond(t2, 610, 330, 14, C.teal);
      var zc3 = diamond(t2, 610, 394, 14, C.teal);
      TX(t2, 545, 430, "centroids μ_j ← k-means in Z (20 restarts)", { "font-size": 14, fill: C.teal });
      var loopTx = TX(t2, 60, 460, "then iterate: soft assign (Eq. 1) → target (Eq. 3) → SGD on KL(P‖Q) (Eq. 2)", { "font-size": 15, fill: C.ink });
      return {
        update: function (t) {
          var a1 = ease(clamp(t / 0.3, 0, 1));
          t1.setAttribute("opacity", a1);
          strike.setAttribute("opacity", ease(clamp((t - 0.3) / 0.2, 0, 1)));
          var a2 = ease(clamp((t - 0.5) / 0.3, 0, 1));
          t2.setAttribute("opacity", a2);
          var pulse = 0.6 + 0.4 * Math.sin(t * 12);
          zc.setAttribute("opacity", a2 * pulse);
          zc2.setAttribute("opacity", a2 * pulse);
          zc3.setAttribute("opacity", a2 * pulse);
          keepTx.setAttribute("opacity", a1);
        }
      };
    });
  /* Scene 3 — soft assignment: Student's t kernel, Eq. 1 */
  step("Each point softly joins every centroid: q_ij is the Student's t kernel (one degree of freedom) on the distance, normalized over j.",
    "Alpha = 1: the Student's t heavy tail keeps distant centroids at low but nonzero probability.",
    function (g) {
      TX(g, 40, 128, "Soft assignment: q_ij from the Student's t kernel (Eq. 1)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var zx = 150, zy = 300;
      var mus = [[228, 232, "μ₁", C.teal], [262, 356, "μ₂", C.orange], [378, 208, "μ₃", C.blue]];
      var zDot = S("circle", { cx: zx, cy: zy, r: 7, fill: C.ink }, g);
      TX(g, zx - 14, zy + 30, "z_i", { "font-size": 15, fill: C.ink });
      var lines = [], ml = [], dots = [];
      for (var i = 0; i < 3; i++) {
        var m = mus[i];
        lines.push(S("line", { x1: zx, y1: zy, x2: zx, y2: zy, stroke: m[3], "stroke-width": 2, "stroke-dasharray": "5 4" }, g));
        dots.push(S("circle", { cx: m[0], cy: m[1], r: 9, fill: m[3], opacity: 0 }, g));
        TX(g, m[0] + 13, m[1] - 9, m[2], { "font-size": 15, fill: m[3], "font-weight": 700 });
        ml.push(TX(g, (zx + m[0]) / 2 + 6, (zy + m[1]) / 2 - 8, "", { "font-size": 13, fill: m[3] }));
      }
      ml[0].textContent = "d₁ = 0.8"; ml[1].textContent = "d₂ = 1.4"; ml[2].textContent = "d₃ = 2.6";
      ml[0].setAttribute("x", 158); ml[0].setAttribute("y", 250);
      ml[2].setAttribute("x", 282); ml[2].setAttribute("y", 226);
      var eqTx = TX(g, 40, 452, "q_ij  ∝  (1 + ‖z_i − μ_j‖²)⁻¹ ,  normalized over j", { "font-size": 17, fill: C.ink, "font-weight": 600 });
      /* right: bars */
      var qv = [0.57, 0.31, 0.12], names = ["q₁", "q₂", "q₃"];
      var bars = [], vals = [];
      for (var b = 0; b < 3; b++) {
        var bx = 560 + b * 110, bh = qv[b] * 300, by = 400 - bh;
        bars.push(S("rect", { x: bx, y: 400, width: 64, height: 0, fill: mus[b][3] }, g));
        S("line", { x1: 540, y1: 400, x2: 900, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, bx + 18, 424, names[b], { "font-size": 15, fill: C.sub });
        var vt = TX(g, bx + 4, by - 10, qv[b].toFixed(2), { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 });
        vals.push({ t: vt, y: by - 10, h: bh });
      }
      TX(g, 560, 168, "normalized membership of z_i", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var u = ease(clamp((t - 0.05 - i * 0.1) / 0.25, 0, 1));
            lines[i].setAttribute("x2", zx + (mus[i][0] - zx) * u);
            lines[i].setAttribute("y2", zy + (mus[i][1] - zy) * u);
            dots[i].setAttribute("opacity", u);
          }
          var pb = ease(clamp((t - 0.5) / 0.35, 0, 1));
          for (var b = 0; b < 3; b++) {
            var h = vals[b].h * pb;
            bars[b].setAttribute("y", 400 - h);
            bars[b].setAttribute("height", h);
            vals[b].t.setAttribute("opacity", ease(clamp((t - 0.6 - b * 0.08) / 0.15, 0, 1)));
          }
          zDot.setAttribute("r", 7 + Math.sin(t * 10) * 1.5);
        }
      };
    });

  /* Scene 4 — auxiliary target P: sharpen + frequency balance, Eq. 3 */
  step("The soft assignment becomes the training target: square it to sharpen, divide by each cluster's frequency f_j to balance sizes, renormalize.",
    "Eq. 3: p_ij = q_ij^2 / f_j  normalized, with f_j = sum_i q_ij — stops large clusters from swallowing the loss.",
    function (g) {
      TX(g, 40, 128, "Auxiliary target: sharpen, then balance cluster sizes (Eq. 3)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      function hbars(y0, label, v, col) {
        var rects = [], vts = [];
        TX(g, 60, y0 - 12, label, { "font-size": 15, fill: C.sub });
        for (var i = 0; i < 3; i++) {
          var w = v[i] * 620;
          rects.push(S("rect", { x: 60, y: y0 + i * 40, width: 0, height: 26, rx: 4, fill: col }, g));
          TX(g, 60 + w + 12, y0 + i * 40 + 19, v[i].toFixed(2), { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 });
          vts.push({ tx: g.lastChild, w: w, y: y0 + i * 40 });
          TX(g, 10, y0 + i * 40 + 19, "c" + (i + 1), { "font-size": 14, fill: C.dim });
        }
        return { rects: rects, vts: vts };
      }
      var q = hbars(190, "soft assignment  q  (Eq. 1)", [0.50, 0.30, 0.20], C.blue);
      var p = hbars(370, "target  p  =  q^2 / f_j ,  renormalized", [0.33, 0.47, 0.21], C.teal);
      var ar = S("g", { opacity: 0 }, g);
      arrow(ar, 240, 316, 240, 352, C.sub);
      TX(ar, 260, 336, "square, divide by f_j = (4000, 1000, 1000), renormalize", { "font-size": 14, fill: C.sub });
      var note = TX(g, 600, 210, "", { "font-size": 14, fill: C.orange, opacity: 0 });
      note.textContent = "cluster 2: small but confident — boosted";
      var note2 = TX(g, 600, 240, "", { "font-size": 14, fill: C.dim, opacity: 0 });
      note2.textContent = "cluster 1: huge but vague — steps back";
      return {
        update: function (t) {
          var uq = ease(clamp(t / 0.3, 0, 1));
          for (var i = 0; i < 3; i++) {
            var wq = q.vts[i].w * uq;
            q.rects[i].setAttribute("width", wq);
            q.vts[i].tx.setAttribute("opacity", ease(clamp((t - 0.15 - i * 0.05) / 0.1, 0, 1)));
          }
          ar.setAttribute("opacity", ease(clamp((t - 0.35) / 0.15, 0, 1)));
          var up = ease(clamp((t - 0.5) / 0.3, 0, 1));
          for (var j = 0; j < 3; j++) {
            p.rects[j].setAttribute("width", p.vts[j].w * up);
            p.vts[j].tx.setAttribute("opacity", ease(clamp((t - 0.65 - j * 0.05) / 0.1, 0, 1)));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.82) / 0.12, 0, 1)));
          note2.setAttribute("opacity", ease(clamp((t - 0.88) / 0.12, 0, 1)));
        }
      };
    });
  /* Scene 5 — the KL loop: clusters emerge over epochs */
  step("Backprop the KL loss into encoder and centroids; repeat soft-assign / target / SGD until the loss change falls below the tolerance.",
    "Stop when the loss change < 0.1% (Sec. 5.5); Figure 5: clusters separate, epoch 0 to 12.",
    function (g) {
      TX(g, 40, 128, "The training loop: KL(P‖Q) tightens the embedding", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 40, y: 150, width: 460, height: 310, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      var dots = [];
      for (var ci = 0; ci < 4; ci++) {
        var arr = [];
        for (var j = 0; j < CL[ci].a.length; j++) {
          arr.push(S("circle", { cx: 0, cy: 0, r: 3.5, fill: KCOL[ci] }, g));
        }
        dots.push(arr);
      }
      var epTx = TX(g, 60, 178, "epoch 0", { "font-size": 15, fill: C.dim });
      var EPOCHS = ["epoch 0", "epoch 3", "epoch 6", "epoch 9", "epoch 12"];
      /* right: cycle diagram */
      function node(x, y, w, col, l1, l2) {
        var n = S("g", {}, g);
        S("rect", { x: x, y: y, width: w, height: 56, rx: 9, fill: "none", stroke: col, "stroke-width": 2 }, n);
        TX(n, x + 12, y + 24, l1, { "font-size": 14, "font-weight": 700, fill: col });
        TX(n, x + 12, y + 44, l2, { "font-size": 13, fill: C.sub });
        return n;
      }
      node(560, 170, 190, C.blue, "Qᵢ  soft assign", "Eq. 1  (Student's t)");
      node(720, 280, 180, C.teal, "Pᵢ  target", "Eq. 3  (sharpen)");
      node(560, 390, 200, C.orange, "SGD on θ, μ", "Eqs. 4-5, loss Eq. 2");
      arrow(g, 700, 226, 760, 278, C.sub);
      arrow(g, 770, 336, 700, 388, C.sub);
      arrow(g, 590, 388, 620, 228, C.sub);
      var lossTx = TX(g, 560, 150, "L = Σᵢ KL(Pᵢ ‖ Qᵢ)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var hypTx = TX(g, 560, 476, "batch 256 - LR 0.01 - tol 0.1%", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var tt = ease(clamp(t / 0.85, 0, 1));
          for (var i = 0; i < 4; i++) {
            for (var j = 0; j < CL[i].a.length; j++) {
              var ax = CL[i].a[j][0] - 68, ay = CL[i].a[j][1] + 10;
              var bx2 = CL[i].b[j][0] - 68, by2 = CL[i].b[j][1] + 10;
              dots[i][j].setAttribute("cx", ax + (bx2 - ax) * tt);
              dots[i][j].setAttribute("cy", ay + (by2 - ay) * tt);
            }
          }
          var e = Math.min(4, Math.floor(t * 5.4));
          epTx.textContent = EPOCHS[e];
        }
      };
    });

  /* Scene 6 — headline: Table 2 numbers */
  step("Joint training is the difference: DEC beats feature+centroid pipelines and raw k-means by a wide margin on every dataset.",
    "Table 2 (MNIST %); Sec. 4.4: 685,071-doc REUTERS clustered in about half an hour on one GPU.",
    function (g) {
      TX(g, 40, 128, "One joint loop: 53.5% → 84.3% clustering accuracy on MNIST", { "font-size": 24, "font-weight": 800, fill: C.ink });
      var rows = [
        ["k-means (pixels)", 53.49, C.dim],
        ["DEC, no backprop", 79.82, C.purple],
        ["SEC", 80.37, C.blue],
        ["LDMGI", 84.09, C.orange],
        ["DEC", 84.30, C.teal]
      ];
      var bars = [], vts = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 172 + i * 50;
        TX(g, 60, y + 21, rows[i][0], { "font-size": 16, fill: C.sub });
        var target = rows[i][1] / 84.30 * 420;
        bars.push(S("rect", { x: 300, y: y, width: 0, height: 30, rx: 5, fill: rows[i][2] }, g));
        var vt = TX(g, 300 + target + 12, y + 22, rows[i][1].toFixed(2), { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
        vts.push({ t: vt, w: target, y0: i * 0.1 });
      }
      var f1 = TX(g, 60, 442, "REUTERS (685,071 docs): ~30 min on GPU; LDMGI and SEC: not reported", { "font-size": 15, fill: C.sub });
      var f2 = TX(g, 60, 468, "λ = 40 is near-optimal on all four datasets (Figure 2)", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var u = ease(clamp((t - vts[i].y0) / 0.45, 0, 1));
            bars[i].setAttribute("width", vts[i].w * u);
            vts[i].t.setAttribute("opacity", ease(clamp((t - vts[i].y0 - 0.4) / 0.12, 0, 1)));
          }
          f1.setAttribute("opacity", ease(clamp((t - 0.7) / 0.15, 0, 1)));
          f2.setAttribute("opacity", ease(clamp((t - 0.8) / 0.15, 0, 1)));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Unsupervised Deep Embedding for Clustering", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "An autoencoder that self-trains on its own soft targets: features and clusters learned jointly.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();