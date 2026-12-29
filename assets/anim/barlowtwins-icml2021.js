/* Barlow Twins (ICML 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/barlowtwins-icml2021.js"></script>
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function lerp2(a, b, t) { return a + (b - a) * t; }

  /* ---------- palette (same dark card as the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* small "photo" tile: sky, hill, sun — used for image + augmented views */
  function photo(parent, x, y, w, h, tint, crop) {
    var g = S("g", null, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: tint.sky || "#22405e" }, g);
    S("circle", { cx: x + w * 0.72, cy: y + h * 0.3, r: w * 0.11, fill: tint.sun || "#f5a623" }, g);
    var hy = y + h * (crop ? 0.62 : 0.68);
    S("path", { d: "M" + x + " " + (y + h) + " L" + x + " " + hy + " Q" + (x + w * 0.5) + " " + (hy - h * 0.25) + " " + (x + w) + " " + hy + " L" + (x + w) + " " + (y + h) + " Z", fill: tint.hill || "#1f6b4f" }, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
    return g;
  }

  function box(parent, x, y, w, h, label, sub, color) {
    var g = S("g", null, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: color, "stroke-width": 2 }, g);
    TX(g, x + w / 2, y + h / 2 - (sub ? 4 : -5), label, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    if (sub) TX(g, x + w / 2, y + h / 2 + 17, sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    return g;
  }
  function arrow(parent, x1, y1, x2, y2, color, dash) {
    var a = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2.5, "marker-end": "url(#pwaArr)" };
    if (dash) a["stroke-dasharray"] = "6 5";
    return S("line", a, parent);
  }

  /* 5×5 heatmap grid of correlation cells; returns {cells, at(i,j)} with fill rect per entry */
  function corrGrid(g, x0, y0, cell, seed, diagLo, offLo, offHi) {
    var rnd = mulberry32(seed), cells = [], i, j;
    for (i = 0; i < 5; i++) {
      cells.push([]);
      for (j = 0; j < 5; j++) {
        var v = (i === j) ? diagLo + rnd() * (1 - diagLo) : offLo + rnd() * (offHi - offLo);
        var rect = S("rect", {
          x: x0 + j * cell + 1.5, y: y0 + i * cell + 1.5, width: cell - 3, height: cell - 3,
          rx: 5, fill: (i === j) ? C.teal : C.blue, opacity: 0.12 + Math.abs(v) * 0.55
        }, g);
        cells[i].push({ rect: rect, v: v });
      }
    }
    return cells;
  }

  /* ============ scene 1 — two views, one shared network ============ */
  step("One unlabeled image becomes two distorted views that pass through the same network.",
    "No labels, no negatives, no predictor, no EMA — just image x and two augmented views",
    function (g) {
      photo(g, 60, 190, 150, 130, {});
      TX(g, 135, 350, "image x", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var v1 = photo(g, 300, 150, 130, 105, { sky: "#1c3f66", hill: "#177a55", sun: "#facc15" });
      var v2 = photo(g, 300, 295, 130, 105, { sky: "#2b3a6e", hill: "#0f5f68", sun: "#fb923c" }, true);
      TX(g, 365, 140, "view t", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
      TX(g, 365, 428, "view t′", { "font-size": 15, "text-anchor": "middle", fill: C.orange });
      arrow(g, 215, 225, 292, 205, C.dim);
      arrow(g, 215, 285, 292, 340, C.dim);
      var b1 = box(g, 520, 200, 200, 100, "shared network f", "ResNet-50 + projector", C.purple);
      arrow(g, 437, 200, 512, 230, C.teal);
      arrow(g, 437, 345, 512, 272, C.orange);
      TX(g, 850, 218, "Zᴬ", { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 850, 244, "8192-d embeddings", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 850, 330, "Zᴮ", { "font-size": 26, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 850, 356, "same weights, other view", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 727, 235, 795, 220, C.teal);
      arrow(g, 727, 270, 795, 325, C.orange);
      var note = TX(g, 60, 468, "One batch: 2048 images → 4096 views. Everything below compares Zᴬ and Zᴮ entry-by-entry.",
        { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          v1.setAttribute("opacity", clamp(e * 2, 0, 1));
          v2.setAttribute("opacity", clamp(e * 2 - 0.4, 0, 1));
          b1.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          za.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          zb.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.8, 0, 1));
        }
      };
    });

  /* ============ scene 2 — building the matrix C ============ */
  step("Compare the two views' embeddings entry-by-entry — that builds the matrix C.",
    "C is 2048 × 2048 — one batch dot product per entry, after per-unit batch normalization",
    function (g) {
      /* left: two embedding stacks */
      var rndS = mulberry32(5), i;
      for (i = 0; i < 10; i++) {
        S("rect", { x: 70, y: 150 + i * 23, width: 42, height: 17, rx: 4, fill: C.teal, opacity: 0.25 + rndS() * 0.6 }, g);
        S("rect", { x: 140, y: 150 + i * 23, width: 42, height: 17, rx: 4, fill: C.orange, opacity: 0.25 + rndS() * 0.6 }, g);
      }
      TX(g, 91, 412, "Zᴬ", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 161, 412, "Zᴮ", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 126, 442, "batch of 8192-d embeddings", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 200, 250, 356, 250, C.dim);
      /* middle: the grid */
      var cells = corrGrid(g, 380, 140, 56, 11, 0.75, -0.35, 0.35);
      TX(g, 520, 124, "C = cross-correlation of Zᴬ and Zᴮ", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 520, 452, "cell (i, j): dot product over the batch, ÷ per-unit norms", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* right: key facts */
      var facts = [
        TX(g, 700, 170, "per-unit batch norm first", { "font-size": 15, fill: C.sub }),
        TX(g, 700, 198, "(mandatory — without it the", { "font-size": 14, fill: C.dim }),
        TX(g, 700, 218, "unnormalized loss degrades)", { "font-size": 14, fill: C.dim }),
        TX(g, 700, 258, "each column of C has mean 0,", { "font-size": 15, fill: C.sub }),
        TX(g, 700, 282, "std 1 → diagonal ≈ 1 at init", { "font-size": 15, fill: C.sub }),
        TX(g, 700, 322, "bright = strong positive", { "font-size": 14, fill: C.dim }),
        TX(g, 700, 344, "correlation, dark = ~none", { "font-size": 14, fill: C.dim })
      ];
      return {
        update: function (t) {
          var e = ease(t);
          var k = 0;
          for (var a = 0; a < 5; a++) for (var b = 0; b < 5; b++) {
            var c = cells[a][b];
            var local = clamp(e * 1.8 - (k++) * 0.02, 0, 1);
            c.rect.setAttribute("opacity", (0.12 + Math.abs(c.v) * 0.55) * local);
          }
          facts.forEach(function (f, ix) { f.setAttribute("opacity", clamp(e * 2 - ix * 0.12, 0, 1)); });
        }
      };
    });

  /* ============ scene 3 — invariance: diagonal → 1 ============ */
  step("Loss part 1 — invariance: every diagonal entry C_ii is pushed to 1.",
    "L_inv = Σ (1 − C_ii)² — the two views of the same image must give identical embeddings",
    function (g) {
      var cells = corrGrid(g, 90, 140, 56, 23, 0.35, -0.3, 0.3);
      /* value labels on the 5 diagonal cells */
      var labels = [], i;
      for (i = 0; i < 5; i++) {
        labels.push(TX(g, 90 + i * 56 + 28, 140 + i * 56 + 34, "", {
          "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle"
        }));
      }
      TX(g, 230, 124, "diagonal entries", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* right panel: the invariance term */
      TX(g, 560, 180, "L_inv  =  Σᵢ (1 − C_ii)²", { "font-size": 26, "font-weight": 800, fill: C.teal });
      var live = TX(g, 560, 226, "", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g, 560, 274, "Same image, two distortions → the", { "font-size": 15, fill: C.sub });
      TX(g, 560, 298, "network must return the same", { "font-size": 15, fill: C.sub });
      TX(g, 560, 322, "embedding. Each mismatch of", { "font-size": 15, fill: C.sub });
      TX(g, 560, 346, "C_ii away from 1 is paid for,", { "font-size": 15, fill: C.sub });
      TX(g, 560, 370, "squared. This term alone is not", { "font-size": 15, fill: C.sub });
      TX(g, 560, 394, "enough — invariance alone gives 57.3%.", { "font-size": 15, fill: C.dim });
      TX(g, 90, 468, "C_ii: agreement between views of the SAME image — drive it to 1 and invariance is learned.",
        { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), sum = 0;
          for (var k = 0; k < 5; k++) {
            var v = lerp2(cells[k][k].v, 1.0, e);
            sum += (1 - v) * (1 - v);
            var d = cells[k][k].rect;
            d.setAttribute("fill", C.teal);
            d.setAttribute("opacity", 0.25 + v * 0.7);
            labels[k].textContent = v.toFixed(2);
          }
          live.textContent = "Σ (1 − C_ii)² = " + sum.toFixed(2);
        }
      };
    });

  /* ============ scene 4 — redundancy reduction: off-diagonals → 0 ============ */
  step("Loss part 2 — redundancy reduction: every off-diagonal C_ij is pushed to 0.",
    "L_red = λ Σᵢ Σⱼ≠ᵢ C_ij²  with λ = 5·10⁻³ — C → identity = soft whitening, no negatives",
    function (g) {
      var cells = corrGrid(g, 90, 140, 56, 31, 0.95, -0.45, 0.45);
      for (var i = 0; i < 5; i++) cells[i][i].rect.setAttribute("opacity", 0.9);
      TX(g, 230, 124, "off-diagonals shrink", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 560, 180, "L_red  =  λ Σᵢ Σⱼ≠ᵢ C_ij²", { "font-size": 26, "font-weight": 800, fill: C.orange });
      var live = TX(g, 560, 226, "", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g, 560, 274, "C_ij tells how much feature i leaks", { "font-size": 15, fill: C.sub });
      TX(g, 560, 298, "into feature j. Zeroing every leak", { "font-size": 15, fill: C.sub });
      TX(g, 560, 322, "decorrelates the embedding —", { "font-size": 15, fill: C.sub });
      TX(g, 560, 346, "a soft version of whitening, done", { "font-size": 15, fill: C.sub });
      TX(g, 560, 370, "by the loss itself.", { "font-size": 15, fill: C.sub });
      TX(g, 560, 406, "λ = 5·10⁻³ balances the two terms.", { "font-size": 15, fill: C.dim });
      TX(g, 90, 468, "Together: C → I. Collapse (identical rows) would also sit far from I — the identity target prevents it.",
        { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), sum = 0, n = 0;
          for (var a = 0; a < 5; a++) for (var b = 0; b < 5; b++) {
            if (a === b) continue;
            var c = cells[a][b];
            var v = c.v * (1 - e);
            sum += v * v; n++;
            c.rect.setAttribute("fill", C.orange);
            c.rect.setAttribute("opacity", (0.12 + Math.abs(c.v) * 0.55) * (1 - e) + 0.04);
          }
          live.textContent = "λ · Σ C_ij² = " + (5e-3 * sum).toFixed(4) + "  (shrinking)";
        }
      };
    });

  /* ============ scene 5 — ablations (Table 5) ============ */
  step("Ablations: both loss terms and the normalization are load-bearing (Table 5).",
    "Linear eval top-1, ResNet-50 — remove either term or the batch norm and accuracy drops",
    function (g) {
      var rows = [
        { name: "Baseline (full loss)", v: 71.4, c: C.teal, hi: true },
        { name: "Only invariance term", v: 57.3, c: C.blue },
        { name: "Only redundancy reduction", v: 0.1, c: C.red },
        { name: "Normalize along feature dim", v: 69.8, c: C.blue },
        { name: "No batch norm in MLP", v: 71.2, c: C.blue },
        { name: "Cross-entropy + temperature", v: 63.3, c: C.blue }
      ];
      var x0 = 310, y0 = 150, bh = 32, gap = 18, scale = 6.6;
      TX(g, x0 + 200, 122, "Linear eval top-1 (%)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: x0, y1: y0 - 8, x2: x0, y2: y0 + rows.length * (bh + gap) - gap + 4, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = rows.map(function (r, i) {
        var y = y0 + i * (bh + gap);
        var lab = TX(g, x0 - 14, y + bh - 9, r.name, {
          "font-size": 15, fill: r.hi ? C.teal : C.sub, "font-weight": r.hi ? 700 : 400, "text-anchor": "end"
        });
        var rect = S("rect", { x: x0, y: y, width: 0, height: bh, rx: 6, fill: r.c, opacity: r.hi ? 1 : 0.55 }, g);
        var val = TX(g, x0 + 12, y + bh - 9, "", { "font-size": 17, "font-weight": 800, fill: C.ink, opacity: 0 });
        return { r: r, lab: lab, rect: rect, val: val, i: i };
      });
      var n1 = TX(g, 70, 456, "Both terms are needed: invariance alone reaches 57.3%, redundancy reduction alone 0.1% — essentially random.",
        { "font-size": 14, fill: C.dim });
      var n2 = TX(g, 70, 480, "Normalization matters too: unit-norm along the feature dim drops to 69.8%, dropping MLP batch norm to 71.2%.",
        { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b) {
            var local = clamp(e * 1.6 - b.i * 0.12, 0, 1);
            var w = b.r.v * scale * local;
            b.rect.setAttribute("width", Math.max(w, 0.5));
            b.val.setAttribute("x", x0 + w + 12);
            b.val.textContent = b.r.v.toFixed(1) + "%";
            b.val.setAttribute("opacity", local > 0.15 ? 1 : 0);
            b.lab.setAttribute("opacity", clamp(local * 3, 0, 1));
          });
          n1.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          n2.setAttribute("opacity", clamp(e * 2 - 1.0, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline result (Table 1) ============ */
  step("Result: 73.2% ImageNet top-1 with zero negative pairs (Table 1).",
    "ImageNet linear evaluation, ResNet-50, 1000 epochs — higher is better",
    function (g) {
      var rows = [
        { name: "Supervised (from scratch)", v: 76.5, c: C.dim },
        { name: "SwAV", v: 75.3, c: C.purple },
        { name: "BYOL", v: 74.3, c: C.blue },
        { name: "Barlow Twins", v: 73.2, c: C.teal, hi: true },
        { name: "MoCo v2", v: 71.1, c: C.blue },
        { name: "SimCLR", v: 69.3, c: C.blue }
      ];
      var x0 = 280, y0 = 140, bh = 32, gap = 20, scale = 6.8;
      TX(g, x0 + 210, 112, "ImageNet linear eval top-1 (%)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: x0, y1: y0 - 8, x2: x0, y2: y0 + rows.length * (bh + gap) - gap + 4, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = rows.map(function (r, i) {
        var y = y0 + i * (bh + gap);
        var lab = TX(g, x0 - 14, y + bh - 9, r.name, {
          "font-size": 15, fill: r.hi ? C.teal : C.sub, "font-weight": r.hi ? 700 : 400, "text-anchor": "end"
        });
        var rect = S("rect", { x: x0, y: y, width: 0, height: bh, rx: 6, fill: r.c, opacity: r.hi ? 1 : 0.55 }, g);
        var val = TX(g, x0 + 12, y + bh - 9, "", { "font-size": 17, "font-weight": 800, fill: C.ink, opacity: 0 });
        return { r: r, lab: lab, rect: rect, val: val, i: i };
      });
      var n1 = TX(g, 70, 456, "73.2% — within 1.1 pts of BYOL and 3.3 pts of fully supervised, with no negative pairs and no predictor.",
        { "font-size": 14, fill: C.dim });
      var n2 = TX(g, 70, 480, "1000 epochs · batch 2048 · ResNet-50 · one loss, no queue, no memory bank.",
        { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b) {
            var local = clamp(e * 1.6 - b.i * 0.12, 0, 1);
            var w = b.r.v * scale * local;
            b.rect.setAttribute("width", Math.max(w, 0.5));
            b.val.setAttribute("x", x0 + w + 12);
            b.val.textContent = b.r.v.toFixed(1) + "%";
            b.val.setAttribute("opacity", local > 0.15 ? 1 : 0);
            b.lab.setAttribute("opacity", clamp(local * 3, 0, 1));
          });
          n1.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          n2.setAttribute("opacity", clamp(e * 2 - 1.0, 0, 1));
        }
      };
    });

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
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.sub }, mk);
    TX(svg, 40, 54, "How Barlow Twins learns without negatives", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One loss pulls the cross-correlation matrix of two views' embeddings toward the identity.",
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