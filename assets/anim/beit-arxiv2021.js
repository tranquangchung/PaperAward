/* BEiT (arXiv 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/beit-arxiv2021.js"></script>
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

  /* small "photo" tile: sky, hill, sun */
  function photo(parent, x, y, w, h, tint) {
    var g = S("g", null, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: tint.sky || "#22405e" }, g);
    S("circle", { cx: x + w * 0.72, cy: y + h * 0.3, r: w * 0.11, fill: tint.sun || "#f5a623" }, g);
    var hy = y + h * 0.68;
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

  /* patch grid: 14×14 cells of size cell; returns {cells, at(i,j)} */
  function patchGrid(g, x0, y0, cell, fillFn, gap) {
    gap = gap || 1;
    var rnd = mulberry32(7), cells = [], i, j;
    for (i = 0; i < 14; i++) {
      cells.push([]);
      for (j = 0; j < 14; j++) {
        var v = rnd();
        var rect = S("rect", {
          x: x0 + j * (cell + gap), y: y0 + i * (cell + gap),
          width: cell - gap, height: cell - gap, rx: 2,
          fill: fillFn ? fillFn(i, j, v) : (v < 0.5 ? C.blue : C.teal)
        }, g);
        cells[i].push({ rect: rect, v: v, i: i, j: j });
      }
    }
    return cells;
  }

  /* horizontal bar row: label, value, max scale → returns rect + value text */
  function hbar(g, x, y, w, val, vmax, color, label, valStr) {
    TX(g, x - 10, y + 5, label, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var bw = Math.max(2, w * val / vmax);
    var r = S("rect", { x: x, y: y - 8, width: bw, height: 16, rx: 4, fill: color }, g);
    var t = TX(g, x + bw + 8, y + 5, valStr, { "font-size": 14, "font-weight": 700, fill: C.ink });
    return { rect: r, text: t, full: bw };
  }

  /* ============ scene 1 — two views of one image ============ */
  step("Every image gets two views: patches feed the network, tokens from a frozen dVAE are the answer key.",
    "BERT has a vocabulary of words — images never had one. BEiT borrows DALL-E's tokenizer to build it.",
    function (g) {
      photo(g, 60, 200, 150, 130, {});
      TX(g, 135, 360, "image x", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      TX(g, 320, 140, "INPUT view", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      var gi = patchGrid(g, 268, 155, 9, function (i, j) { return (i + j) % 3 === 0 ? "#1c3f66" : (i > 8 ? "#177a55" : "#22405e"); });
      TX(g, 400, 300, "196 patches", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 320, 445, "TARGET view", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      arrow(g, 215, 240, 260, 210, C.blue);
      var tokBox = box(g, 540, 175, 190, 90, "dVAE tokenizer", "frozen, from DALL-E", C.orange);
      arrow(g, 402, 220, 532, 215, C.orange);
      TX(g, 635, 155, "8192-word vocabulary", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var toks = [];
      for (var k = 0; k < 12; k++) {
        toks.push(TX(g, 770 + (k % 4) * 42, 200 + Math.floor(k / 4) * 26, String(1000 + ((k * 731) % 8000)),
          { "font-size": 13, fill: C.orange, "font-variant-numeric": "tabular-nums" }));
      }
      arrow(g, 737, 220, 762, 205, C.orange);
      TX(g, 833, 280, "…196 codes", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var note = TX(g, 60, 478, "Same photo, two languages: pixels for the model to read, tokens for the model to predict.",
        { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          gi.forEach(function (row, i2) { row.forEach(function (c, j2) { c.rect.setAttribute("opacity", clamp(e * 3 - (i2 + j2) * 0.03, 0, 1)); }); });
          tokBox.setAttribute("opacity", clamp(e * 2 - 0.3, 0, 1));
          toks.forEach(function (tt, k2) { tt.setAttribute("opacity", clamp(e * 2.5 - 0.8 - k2 * 0.06, 0, 1)); });
          note.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
        }
      };
    });

  /* ============ scene 2 — the frozen dVAE ============ */
  step("The dVAE compresses each 16×16 patch to one discrete code and can decode codes back — it is never updated during BEiT training.",
    "Stage 1 of the VAE view: tokenizer fixed. BEiT only trains the prior that predicts tokens from patches.",
    function (g) {
      photo(g, 60, 190, 140, 120, { sky: "#1c3f66", hill: "#177a55" });
      var patch = S("g", null, g);
      S("rect", { x: 250, y: 205, width: 90, height: 90, rx: 6, fill: "#22405e" }, patch);
      S("circle", { cx: 310, cy: 235, r: 12, fill: "#facc15" }, patch);
      S("path", { d: "M250 295 L250 265 Q295 240 340 265 L340 295 Z", fill: "#177a55" }, patch);
      S("rect", { x: 250, y: 205, width: 90, height: 90, rx: 6, fill: "none", stroke: C.line, "stroke-width": 1.5 }, patch);
      TX(g, 295, 325, "one 16×16 patch", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      arrow(g, 205, 250, 242, 250, C.dim);
      var enc = box(g, 380, 165, 130, 60, "encoder", "q(z | patch)", C.purple);
      arrow(g, 348, 240, 372, 210, C.purple);
      var code = TX(g, 590, 200, "z = 4713", { "font-size": 30, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      arrow(g, 517, 195, 545, 195, C.orange);
      TX(g, 590, 230, "one of 8192 codes", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var dec = box(g, 380, 300, 130, 60, "decoder", "p(patch | z)", C.blue);
      arrow(g, 555, 215, 500, 292, C.blue);
      var recon = S("g", null, g);
      S("rect", { x: 250, y: 300, width: 60, height: 60, rx: 6, fill: "#22405e", opacity: 0.85 }, recon);
      S("circle", { cx: 295, cy: 320, r: 8, fill: "#facc15", opacity: 0.85 }, recon);
      S("path", { d: "M250 360 L250 342 Q280 328 310 342 L310 360 Z", fill: "#177a55", opacity: 0.85 }, recon);
      S("rect", { x: 250, y: 300, width: 60, height: 60, rx: 6, fill: "none", stroke: C.line, "stroke-width": 1 }, recon);
      arrow(g, 372, 320, 318, 328, C.blue);
      TX(g, 130, 350, "≈ patch", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var lock = TX(g, 640, 330, "FROZEN", { "font-size": 20, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g, 640, 355, "gradients never touch it", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var note = TX(g, 60, 478, "Discrete bottleneck: 8192 choices per patch instead of 768 pixels — semantics, not texture.",
        { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          patch.setAttribute("opacity", clamp(e * 3, 0, 1));
          enc.setAttribute("opacity", clamp(e * 2.4 - 0.3, 0, 1));
          code.setAttribute("opacity", clamp(e * 2.4 - 0.7, 0, 1));
          dec.setAttribute("opacity", clamp(e * 2.4 - 0.9, 0, 1));
          recon.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
          lock.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 3 — blockwise masking ~40% ============ */
  step("40% of patches are hidden, but as blocks of at least 16 patches — scattered holes are too easy to fill from neighbours.",
    "Hole cap: 75 of 196 patches. Blocks keep each hole big enough to force real understanding.",
    function (g) {
      TX(g, 240, 140, "random (BERT-style)", { "font-size": 15, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });
      var rnd = mulberry32(42);
      var left = patchGrid(g, 172, 155, 9, function (i, j) {
        return rnd() < 0.4 ? C.red : "#22405e";
      });
      TX(g, 240, 310, "40% scattered → easy to guess", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 700, 140, "blockwise (BEiT)", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var rnd2 = mulberry32(42);
      var blocks = [[2, 6, 3, 8], [8, 10, 2, 5], [12, 13, 7, 13], [5, 6, 10, 13]];
      var right = patchGrid(g, 632, 155, 9, function (i, j) {
        rnd2(); /* keep noise identical so only the mask differs */
        return "#22405e";
      });
      var holeRects = blocks.map(function (b) {
        return S("rect", {
          x: 632 + b[2] * 10 - 2, y: 155 + b[0] * 10 - 2,
          width: (b[3] - b[2] + 1) * 10 + 2, height: (b[1] - b[0] + 1) * 10 + 2,
          rx: 4, fill: C.red, opacity: 0.9
        }, g);
      });
      var cnt = TX(g, 700, 310, "0 / 75 holes", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      var note = TX(g, 60, 478, "0.4 × 196 = 78.4, capped at 75 holes per image; each block ≥16 patches, aspect ratio ≤ 3.3.",
        { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          var n = Math.round(e * 4);
          holeRects.forEach(function (r, k2) { r.setAttribute("opacity", k2 < n ? 0.9 : 0); });
          cnt.textContent = Math.round(e * 75) + " / 75 holes";
          cnt.setAttribute("opacity", clamp(e * 2 - 0.5, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          left.forEach(function (row) { row.forEach(function (c) { c.rect.setAttribute("opacity", clamp(e * 3, 0, 1)); }); });
          right.forEach(function (row) { row.forEach(function (c) { c.rect.setAttribute("opacity", clamp(e * 3, 0, 1)); }); });
        }
      };
    });

  /* ============ scene 4 — predict the token at every hole ============ */
  step("A ViT-B reads the visible patches; at each hole its hidden state scores all 8192 tokens, trained by cross-entropy.",
    "Eq 1: maximize Σ log p_MIM(z_i | x^M) — masked-prediction loss over the 75 hole positions only.",
    function (g) {
      var inp = patchGrid(g, 60, 170, 7, function (i, j) {
        var blocked = (i >= 3 && i <= 7 && j >= 4 && j <= 9);
        return blocked ? "#0e1217" : "#22405e";
      }, 1);
      [[3, 4, 5, 9]].forEach(function (b) {
        S("rect", { x: 60 + b[1] * 8 - 2, y: 170 + b[0] * 8 - 2, width: (b[3] - b[1] + 1) * 8 + 3, height: (b[2] - b[0] + 1) * 8 + 3, rx: 3, fill: C.red, opacity: 0.85 }, g);
      });
      TX(g, 116, 320, "visible patches → ViT-B", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var enc = box(g, 300, 180, 130, 60, "ViT-B", "12 layers, 768-d", C.blue);
      arrow(g, 230, 210, 292, 210, C.blue);
      var hole = TX(g, 116, 350, "hole at (5, 6)", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      arrow(g, 230, 340, 292, 250, C.red);
      var hvec = TX(g, 500, 205, "h_i  (768-d)", { "font-size": 16, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      arrow(g, 437, 210, 460, 205, C.purple);
      var lin = box(g, 520, 290, 170, 55, "softmax(W_c h_i + b_c)", "1 line, 8192 scores", C.orange);
      arrow(g, 500, 220, 560, 282, C.orange);
      var probs = [
        { lbl: "4713", v: 0.71, c: C.teal, hit: true },
        { lbl: "1090", v: 0.09, c: C.dim },
        { lbl: "2255", v: 0.07, c: C.dim },
        { lbl: "6401", v: 0.05, c: C.dim },
        { lbl: "…", v: 0.0, c: C.dim }
      ];
      var bars = probs.map(function (p, k2) {
        var y = 150 + k2 * 44;
        var row = S("g", null, g);
        TX(row, 730, y + 5, p.lbl, { "font-size": 14, fill: p.c, "font-variant-numeric": "tabular-nums" });
        var r = S("rect", { x: 780, y: y - 8, width: 2, height: 16, rx: 3, fill: p.c }, row);
        var vt = TX(row, 780, y + 5, "", { "font-size": 13, fill: p.hit ? C.teal : C.dim, "font-weight": p.hit ? 700 : 400 });
        return { r: r, vt: vt, p: p };
      });
      var check = TX(g, 742, 124, "✓ true token z_i", { "font-size": 14, "font-weight": 700, fill: C.teal });
      arrow(g, 690, 290, 722, 165, C.teal, true);
      var note = TX(g, 60, 478, "Only the 75 hole positions contribute to the loss — visible patches are never scored.",
        { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          enc.setAttribute("opacity", clamp(e * 3, 0, 1));
          hvec.setAttribute("opacity", clamp(e * 2.4 - 0.3, 0, 1));
          lin.setAttribute("opacity", clamp(e * 2.4 - 0.6, 0, 1));
          bars.forEach(function (b2, k2) {
            var be = ease(clamp(e * 2 - 0.8 - k2 * 0.15, 0, 1));
            b2.r.setAttribute("width", Math.max(2, 140 * b2.p.v * be * 1.3));
            b2.vt.setAttribute("x", 780 + Math.max(2, 140 * b2.p.v * be * 1.3) + 8);
            b2.vt.textContent = Math.round(b2.p.v * 100 * be) + "%";
          });
          check.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
          hole.setAttribute("opacity", clamp(e * 2.4 - 0.4, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
        }
      };
    });

  /* ============ scene 5 — ablation: tokens & blocks win ============ */
  step("Same ViT-B, same budget: token targets beat pixel targets, and blockwise holes beat random ones — on both tasks.",
    "Table 4: pixel targets are easy to fake with low-level texture; tokens force semantic features.",
    function (g) {
      TX(g, 60, 150, "ImageNet val top-1 (%)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rowsL = [
        { lbl: "tokens + blockwise", v: 82.86, c: C.teal },
        { lbl: "tokens + random", v: 82.77, c: C.blue },
        { lbl: "pixels + blockwise", v: 81.04, c: C.purple },
        { lbl: "pixels + random", v: 80.5, c: C.dim }
      ];
      var barsL = rowsL.map(function (r2, k2) {
        return hbar(g, 300, 185 + k2 * 34, 160, r2.v - 78, 5, r2.c, r2.lbl, r2.v.toFixed(2));
      });
      TX(g, 520, 150, "ADE20K val mIoU (%)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rowsR = [
        { lbl: "tokens + blockwise", v: 44.65, c: C.teal },
        { lbl: "tokens + random", v: 42.93, c: C.blue },
        { lbl: "pixels + blockwise", v: 41.38, c: C.purple },
        { lbl: "pixels + random", v: 37.09, c: C.dim }
      ];
      var barsR = rowsR.map(function (r2, k2) {
        return hbar(g, 730, 185 + k2 * 34, 130, r2.v - 35, 10, r2.c, r2.lbl, r2.v.toFixed(2));
      });
      var note = TX(g, 60, 478, "Bar lengths start above a floor (78 / 35) to make the 2-point gaps readable.",
        { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          barsL.forEach(function (b2, k2) {
            var be = ease(clamp(e * 2 - k2 * 0.15, 0, 1));
            b2.rect.setAttribute("width", Math.max(2, b2.full * be));
            b2.text.setAttribute("opacity", be);
          });
          barsR.forEach(function (b2, k2) {
            var be = ease(clamp(e * 2 - 0.6 - k2 * 0.15, 0, 1));
            b2.rect.setAttribute("width", Math.max(2, b2.full * be));
            b2.text.setAttribute("opacity", be);
          });
          note.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("BEiT pre-training + fine-tuning improves ImageNet classification and ADE20K segmentation.",
    "Table 1 & 3: 83.2% top-1 with ViT-B; 86.3% at 384px with ViT-L; ADE20K mIoU 47.7.",
    function (g) {
      TX(g, 60, 150, "ImageNet-1K val top-1 (%) — fine-tuned", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rows = [
        { lbl: "ViT-B, from scratch", v: 77.9, c: C.dim },
        { lbl: "DeiT-B, from scratch", v: 81.8, c: C.blue },
        { lbl: "BEiT-B", v: 83.2, c: C.teal },
        { lbl: "BEiT-L (384 px)", v: 86.3, c: C.orange }
      ];
      var bars = rows.map(function (r2, k2) {
        return hbar(g, 340, 185 + k2 * 40, 260, r2.v - 74, 13, r2.c, r2.lbl, r2.v.toFixed(1));
      });
      var gap = TX(g, 60, 360, "+5.3 over from-scratch ViT-B · +1.4 over DeiT-B", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 60, 400, "ADE20K segmentation (SETR-PUP):", { "font-size": 15, fill: C.sub });
      TX(g, 60, 428, "ADE20K mIoU: supervised 45.3 → BEiT 45.6 → +intermediate fine-tuning 47.7", { "font-size": 15, fill: C.ink });
      var note = TX(g, 60, 478, "Same recipe, no labels used in pre-training — only public ImageNet-1K at fine-tuning.",
        { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b2, k2) {
            var be = ease(clamp(e * 2 - k2 * 0.2, 0, 1));
            b2.rect.setAttribute("width", Math.max(2, b2.full * be));
            b2.text.setAttribute("opacity", be);
          });
          gap.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
        }
      };
    });

  /* ============ player / mount ============ */
  function mount(el) {
    var svg = S("svg", { viewBox: "0 0 960 540", class: "pwa-svg", role: "img",
      "aria-label": "BEiT masked image modeling animation" });
    el.appendChild(svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5,
      markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.sub }, mk);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    var title = TX(svg, 40, 54, "BEiT: BERT pre-training for image understanding",
      { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subtitle = TX(svg, 40, 84, "Masked image modeling with discrete dVAE targets",
      { "font-size": 17, fill: C.sub });

    var sceneG = S("g", null, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var ctrl = document.createElement("div");
    ctrl.className = "pwa-ctrl";
    var btnPrev = document.createElement("button");
    btnPrev.textContent = "‹ Prev"; btnPrev.className = "pwa-nav";
    var btnPlay = document.createElement("button");
    btnPlay.textContent = "❚❚ Pause"; btnPlay.className = "pwa-play";
    var btnNext = document.createElement("button");
    btnNext.textContent = "Next ›"; btnNext.className = "pwa-nav";
    ctrl.appendChild(btnPrev); ctrl.appendChild(btnPlay); ctrl.appendChild(btnNext);
    var capDiv = document.createElement("div");
    capDiv.className = "pwa-cap";
    var stepDiv = document.createElement("div");
    stepDiv.className = "pwa-step";
    el.appendChild(ctrl); el.appendChild(capDiv); el.appendChild(stepDiv);

    var idx = 0, playing = true, raf = 0, t0 = 0, cur = null;
    var DUR = 2600, HOLD = 500;

    function load(i) {
      idx = (i + STEPS.length) % STEPS.length;
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cur = STEPS[idx].build(sceneG);
      footerTx.textContent = STEPS[idx].footer;
      capDiv.textContent = STEPS[idx].caption;
      stepDiv.textContent = "Step " + (idx + 1) + " / " + STEPS.length;
      t0 = performance.now();
      if (raf) cancelAnimationFrame(raf);
      tick();
    }
    function tick() {
      raf = requestAnimationFrame(function (now) {
        if (!playing) return;
        var t = clamp((now - t0) / DUR, 0, 1);
        if (cur && cur.update) cur.update(t);
        if (now - t0 < DUR + HOLD) tick();
        else if (playing) load(idx + 1);
      });
    }
    function setPlaying(p) {
      playing = p;
      btnPlay.textContent = p ? "❚❚ Pause" : "▶ Play";
      if (p) { t0 = performance.now(); tick(); }
      else if (raf) cancelAnimationFrame(raf);
    }
    btnPrev.addEventListener("click", function () { load(idx - 1); });
    btnNext.addEventListener("click", function () { load(idx + 1); });
    btnPlay.addEventListener("click", function () { setPlaying(!playing); });

    var params = new URLSearchParams(location.search);
    var want = parseInt(params.get("step"), 10);
    load(want > 0 ? want - 1 : 0);
    if (want > 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      if (cur && cur.update) cur.update(1);
    }
  }

  window.PaperAnim = { mount: mount };
})();