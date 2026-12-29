/* Jia et al. 2021 (ICML) — ALIGN: Scaling Up Visual and Vision-Language
 * Representation Learning With Noisy Text Supervision.
 * PaperAward animation. Vanilla JS + SVG.
 * Usage: <script src="assets/anim/align-icml2021.js"></script>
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
  function seg(t, a, b) { return ease((t - a) / (b - a)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }
  /* small arrowhead text glyph whose opacity follows e */
  function head(g, x, y, color) {
    return TX(g, x, y, "▶", { "font-size": 13, fill: color, "text-anchor": "middle", opacity: 0 });
  }
  function dot(parent, x, y, color, r) {
    return S("circle", { cx: x, cy: y, r: r || 7, fill: color }, parent);
  }
  function poly(parent, pts, color) {
    return S("polyline", {
      points: pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "),
      fill: "none", stroke: color, "stroke-width": 2.5,
      "stroke-linejoin": "round", "stroke-linecap": "round"
    }, parent);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — noisy web data, cheap filters only ============ */
  step("ALIGN's raw material is ~1.8B image-alt-text pairs scraped from the web. No human cleaning, no " +
       "re-captioning: only cheap heuristics - image size, aspect ratio, duplicate alt-texts, token " +
       "frequency, sentence length - filter out boilerplate. The remaining noise is averaged out by the " +
       "contrastive objective at scale.",
    "1.8B noisy pairs; filters kill garbage, volume washes out the rest",
    function (g) {
      TX(g, 60, 140, "The data: 1.8B noisy pairs, filtered cheaply", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var lg = S("g", {}, g);
      box(lg, 60, 165, 300, 250, "#151b23", C.line);
      TX(lg, 84, 195, "Raw web pairs (Figure 2)", { "font-size": 14.5, "font-weight": 800, fill: C.slate });
      var rows = [
        ["a corgi playing in the snow", C.ink, false],
        ["golden retriever on a beach", C.ink, false],
        ["click here for more!!", C.red, true],
        ["IMG_2043 copy final(2).jpg", C.red, true],
        ["photo of the author's cousin's", C.red, true]
      ];
      for (var i = 0; i < rows.length; i++) {
        var y = 222 + i * 34;
        S("rect", { x: 84, y: y - 13, width: 26, height: 18, rx: 3, fill: "#22303e", stroke: C.line }, lg);
        TX(lg, 122, y, rows[i][0], {
          "font-size": 12.5, fill: rows[i][1],
          "font-style": rows[i][2] ? "italic" : "normal"
        });
      }
      TX(lg, 84, 398, "noise exists - and ALIGN keeps it", { "font-size": 12, fill: C.dim });

      var fg = S("g", {}, g);
      box(fg, 400, 165, 260, 250, "#151b23", C.line);
      TX(fg, 424, 195, "Cheap filters only", { "font-size": 14.5, "font-weight": 800, fill: C.orange });
      var flt = [
        "shorter side > 200 px",
        "aspect ratio < 3",
        "at most 1000 alt-texts / image",
        "alt-text shared by <= 10 images",
        "only common unigrams / bigrams",
        "3 to 20 unigrams per sentence",
        "test images removed"
      ];
      for (var j = 0; j < flt.length; j++) TX(fg, 424, 226 + j * 26, "·  " + flt[j], { "font-size": 12.5, fill: C.sub });

      var rg = S("g", {}, g);
      box(rg, 700, 165, 200, 250, "#122a24", C.teal);
      TX(rg, 800, 230, "1.8B", { "font-size": 40, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(rg, 800, 258, "filtered pairs", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(rg, 800, 300, "no cleaning", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(rg, 800, 320, "no human captions", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(rg, 800, 356, "bad pairs are outweighed", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      TX(rg, 800, 374, "by the sheer volume", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });

      var a1 = arrowLine(g, 362, 290, 398, 290, C.dim);
      var h1 = head(g, 396, 294, C.dim); h1.setAttribute("transform", "rotate(0 396 294)");
      var a2 = arrowLine(g, 662, 290, 698, 290, C.teal);
      var h2 = head(g, 696, 294, C.teal);

      var tk = S("g", {}, g);
      box(tk, 60, 435, 840, 42, "#151b23", C.line);
      TX(tk, 480, 461, "the contrastive loss treats a wrong caption as just one negative among millions",
        { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          lg.setAttribute("opacity", seg(t, 0.04, 0.2));
          reveal(a1, seg(t, 0.22, 0.34));
          h1.setAttribute("opacity", seg(t, 0.32, 0.4));
          fg.setAttribute("opacity", seg(t, 0.36, 0.52));
          reveal(a2, seg(t, 0.54, 0.66));
          h2.setAttribute("opacity", seg(t, 0.64, 0.72));
          rg.setAttribute("opacity", seg(t, 0.68, 0.84));
          tk.setAttribute("opacity", seg(t, 0.86, 0.97));
        }
      };
    });

  /* ============ scene 2 — dual encoder trained from scratch ============ */
  step("Two towers, both trained from scratch: an EfficientNet image encoder (global pooling, no " +
       "classification head) and a BERT text encoder with a 100k wordpiece vocabulary built from the " +
       "training corpus, plus a linear-activation FC layer. Both outputs are L2-normalized, so " +
       "similarity is a plain dot product - cosine - cheap enough for giant batches.",
    "dual encoder from scratch; L2-normalized embeddings make similarity a dot product",
    function (g) {
      TX(g, 60, 140, "Architecture: two towers, one shared space", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var ig = S("g", {}, g);
      box(ig, 60, 175, 250, 95, "#151b23", C.blue);
      TX(ig, 84, 205, "Image tower", { "font-size": 15, "font-weight": 800, fill: C.blue });
      TX(ig, 84, 228, "EfficientNet CNN", { "font-size": 13, fill: C.ink });
      TX(ig, 84, 248, "289×289 input · global pool → x", { "font-size": 12, fill: C.sub });

      var tg = S("g", {}, g);
      box(tg, 60, 300, 250, 95, "#151b23", C.purple);
      TX(tg, 84, 330, "Text tower", { "font-size": 15, "font-weight": 800, fill: C.purple });
      TX(tg, 84, 353, "BERT (from scratch) + FC layer", { "font-size": 13, fill: C.ink });
      TX(tg, 84, 373, "≤64 tokens · [CLS] → y (100k voc.)", { "font-size": 12, fill: C.sub });

      var ng = S("g", {}, g);
      box(ng, 380, 235, 160, 70, "#151b23", C.line);
      TX(ng, 460, 262, "L2-normalize", { "font-size": 14, "font-weight": 800, fill: C.gold, "text-anchor": "middle" });
      TX(ng, 460, 285, "|x| = |y| = 1", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });

      var sg = S("g", {}, g);
      box(sg, 610, 205, 290, 130, "#122a24", C.teal);
      TX(sg, 755, 240, "shared embedding space", { "font-size": 15.5, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(sg, 755, 268, "similarity = xᵀy  (cosine)", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(sg, 755, 294, "one dot product — indexable,", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(sg, 755, 312, "searchable over 160M images", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });

      var a1 = arrowLine(g, 312, 222, 378, 258, C.blue);
      var h1 = head(g, 376, 262, C.blue);
      var a2 = arrowLine(g, 312, 348, 378, 282, C.purple);
      var h2 = head(g, 376, 278, C.purple);
      var a3 = arrowLine(g, 542, 270, 608, 270, C.teal);
      var h3 = head(g, 606, 274, C.teal);

      var bg = S("g", {}, g);
      box(bg, 60, 435, 840, 42, "#151b23", C.line);
      TX(bg, 480, 461, "no pretrained weights anywhere — the joint space is learned purely from the pairs",
        { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          ig.setAttribute("opacity", seg(t, 0.04, 0.18));
          tg.setAttribute("opacity", seg(t, 0.16, 0.3));
          reveal(a1, seg(t, 0.3, 0.42)); h1.setAttribute("opacity", seg(t, 0.4, 0.48));
          reveal(a2, seg(t, 0.3, 0.42)); h2.setAttribute("opacity", seg(t, 0.4, 0.48));
          ng.setAttribute("opacity", seg(t, 0.46, 0.6));
          reveal(a3, seg(t, 0.6, 0.72)); h3.setAttribute("opacity", seg(t, 0.7, 0.78));
          sg.setAttribute("opacity", seg(t, 0.7, 0.86));
          bg.setAttribute("opacity", seg(t, 0.88, 0.98));
        }
      };
    });

  /* ============ scene 3 — the loss: in-batch negatives, both ways ============ */
  step("Every pair is a classification problem: which of the N texts in the batch matches this image? " +
       "Negatives are pooled across all 1024 TPUv3 cores, so N = 16384 candidates per anchor. A shared " +
       "learnable temperature (init 1.0, converges near 1/64) sharpens the softmax, and the loss runs in " +
       "both directions so one space serves both retrieval tasks.",
    "loss = softmax over 16384 pooled in-batch negatives, image→text + text→image",
    function (g) {
      TX(g, 60, 140, "The loss: every pair is a classification problem", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var mg = S("g", {}, g);
      var cell = 30, x0 = 130, y0 = 190;
      TX(mg, x0 + cell * 3, y0 - 14, "y₁ … y₆", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
      for (var r = 0; r < 6; r++) {
        TX(mg, x0 - 16, y0 + cell * r + 20, "x" + "₁₂₃₄₅₆"[r], { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
        for (var c = 0; c < 6; c++) {
          S("rect", {
            x: x0 + c * cell + 1, y: y0 + r * cell + 1, width: cell - 2, height: cell - 2, rx: 4,
            fill: r === c ? "#12453a" : "#1a222c",
            stroke: r === c ? C.teal : C.line, "stroke-width": 1.2
          }, mg);
        }
      }
      var hl = S("g", {}, g);
      S("rect", { x: x0 + 2 * cell, y: y0 - 2, width: 6 * cell, height: cell + 4, rx: 4, fill: "none", stroke: C.gold, "stroke-width": 1.5 }, hl);
      TX(mg, x0 + cell * 6 + 14, y0 + 2 * cell + 20, "row = one image,", { "font-size": 12, fill: C.gold });
      TX(mg, x0 + cell * 6 + 14, y0 + 2 * cell + 38, "green = its match", { "font-size": 12, fill: C.gold });
      TX(mg, 60, 420, "teal diagonal: the N matched pairs · grey: N−1 negatives each", { "font-size": 12.5, fill: C.dim });

      var rg = S("g", {}, g);
      box(rg, 560, 165, 340, 250, "#151b23", C.line);
      TX(rg, 584, 195, "Score row i against all N", { "font-size": 14.5, "font-weight": 800, fill: C.ink });
      TX(rg, 584, 228, "L = −log [ e^(xᵢᵀyᵢ/σ) / Σⱼ e^(xᵢᵀyⱼ/σ) ]", { "font-size": 13.5, fill: C.teal });
      TX(rg, 584, 250, "+ the transposed text→image term", { "font-size": 12.5, fill: C.sub });
      var bul = [
        "N = 16384 = 1024 cores × 16 pairs",
        "σ learnable: 1.0 → ≈ 1/64",
        "label smoothing 0.1",
        "both directions, one space"
      ];
      for (var b = 0; b < bul.length; b++) TX(rg, 584, 290 + b * 28, "·  " + bul[b], { "font-size": 12.5, fill: C.sub });

      var tk = S("g", {}, g);
      box(tk, 60, 445, 440, 40, "#122a24", C.teal);
      TX(tk, 280, 470, "batch size is not a trick - it IS the negatives", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });

      return {
        update: function (t) {
          mg.setAttribute("opacity", seg(t, 0.04, 0.2));
          hl.setAttribute("opacity", seg(t, 0.24, 0.36));
          rg.setAttribute("opacity", seg(t, 0.4, 0.62));
          tk.setAttribute("opacity", seg(t, 0.74, 0.9));
        }
      };
    });

  /* ============ scene 4 — scaling: noisy volume beats curation ============ */
  step("The paper's core experiment is a scaling curve. MSCOCO image-to-text R@1 climbs monotonically " +
       "with noisy data: 8.1 at 3M pairs, 15.8 at 6M, 23.8 at 12M - beating the cleaned, 4x larger " +
       "CC-3M corpus (18.9). Dropping 90% of ALIGN's own data costs only ~3 points, so the curve was " +
       "nowhere near saturating.",
    "12M noisy pairs > 49M curated CC-3M pairs — more data kept paying off",
    function (g) {
      TX(g, 60, 140, "Scaling: noisy volume beats curation (Table 10)", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var base = 400, maxH = 230, xw = 150;
      var bars = [
        ["3M", 8.1, C.blue],
        ["6M", 15.8, C.blue],
        ["12M noisy", 23.8, C.teal],
        ["49M CC-3M", 18.9, C.slate]
      ];
      var ax = S("g", {}, g);
      S("line", { x1: 80, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, ax);
      TX(ax, 60, base + 5, "0", { "font-size": 12, fill: C.dim });
      var rects = [], vals = [], labs = [];
      for (var i = 0; i < bars.length; i++) {
        var x = 130 + i * xw;
        var h = bars[i][1] / 25 * maxH;
        var rc = S("rect", { x: x, y: base, width: 92, height: 0, rx: 4, fill: bars[i][2] }, g);
        rects.push(rc);
        vals.push(TX(g, x + 46, base - h - 10, bars[i][1].toFixed(1), {
          "font-size": 15, "font-weight": 800, fill: bars[i][2], "text-anchor": "middle", opacity: 0
        }));
        labs.push(TX(g, x + 46, base + 24, bars[i][0], {
          "font-size": 12.5, fill: C.sub, "text-anchor": "middle"
        }));
      }
      TX(g, 80, base + 48, "MSCOCO image-to-text R@1 (%) — Flickr30K/KNN behave the same", { "font-size": 12, fill: C.dim });

      var rg = S("g", {}, g);
      box(rg, 700, 165, 200, 190, "#151b23", C.line);
      TX(rg, 720, 195, "Also monotone:", { "font-size": 13.5, "font-weight": 800, fill: C.ink });
      TX(rg, 720, 222, "bigger encoders", { "font-size": 12, fill: C.sub });
      TX(rg, 720, 244, "more negatives", { "font-size": 12, fill: C.sub });
      TX(rg, 720, 266, "longer training", { "font-size": 12, fill: C.sub });
      TX(rg, 720, 288, "more data", { "font-size": 12, fill: C.sub });
      TX(rg, 720, 322, "10% of ALIGN data:", { "font-size": 11.5, fill: C.dim });
      TX(rg, 720, 340, "55.4 → 52.0 R@1", { "font-size": 12.5, fill: C.gold });

      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = seg(t, 0.08 + i * 0.12, 0.2 + i * 0.12);
            var h = bars[i][1] / 25 * maxH;
            rects[i].setAttribute("height", h * e);
            rects[i].setAttribute("y", base - h * e);
            vals[i].setAttribute("opacity", e);
          }
          rg.setAttribute("opacity", seg(t, 0.66, 0.84));
        }
      };
    });

  /* ============ scene 5 — one space, four transfers ============ */
  step("One training run powers four transfer modes. Zero-shot retrieval needs no task data. " +
       "Zero-shot classification embeds class names through prompt templates and averages them into " +
       "prototypes - prompt ensembling alone is worth +2.9%. The same vectors compose: add or subtract " +
       "a text embedding to steer image search. And a light fine-tune pushes ImageNet to 88.64% top-1.",
    "retrieval, zero-shot classes, vector arithmetic, fine-tuning — all from one space",
    function (g) {
      TX(g, 60, 140, "One embedding space, four free transfers", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var cards = [
        [60, 170, C.teal, "Zero-shot retrieval",
         "image ↔ text search, no task training",
         "Flickr30K t2i R@1: 75.7 (CLIP 68.7)"],
        [490, 170, C.purple, "Zero-shot classification",
         "template embeddings averaged into prototypes",
         "ImageNet 76.4 · ensembling +2.9%"],
        [60, 320, C.orange, "Compositional queries",
         "image + text − text vector arithmetic",
         "steer retrieval (Figure 5)"],
        [490, 320, C.blue, "Fine-tuning",
         "a light fine-tune lifts everything",
         "ImageNet 88.64 top-1 · VTAB 79.99"]
      ];
      var gs = [];
      for (var i = 0; i < cards.length; i++) {
        var cg = S("g", {}, g);
        box(cg, cards[i][0], cards[i][1], 410, 130, "#151b23", cards[i][2]);
        TX(cg, cards[i][0] + 22, cards[i][1] + 34, cards[i][3], { "font-size": 15.5, "font-weight": 800, fill: cards[i][2] });
        TX(cg, cards[i][0] + 22, cards[i][1] + 62, cards[i][4], { "font-size": 13, fill: C.ink });
        TX(cg, cards[i][0] + 22, cards[i][1] + 92, cards[i][5], { "font-size": 12.5, fill: C.sub });
        gs.push(cg);
      }

      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) gs[i].setAttribute("opacity", seg(t, 0.06 + i * 0.16, 0.2 + i * 0.16));
        }
      };
    });

  /* ============ scene 6 — headline: results vs CLIP ============ */
  step("The headline: trained only on noisy web pairs, ALIGN matches or beats CLIP zero-shot - " +
       "Flickr30K t2i R@1 75.7 vs 68.7, MSCOCO t2i 45.6 vs 37.8, ImageNet-R 92.2 vs 88.9 - at a " +
       "fraction of the pipeline complexity. And unlike curated pretraining, its curve kept scaling.",
    "zero-shot ALIGN ≥ CLIP on most columns — noisy pairs were enough",
    function (g) {
      TX(g, 60, 140, "Zero-shot retrieval, Flickr30K 1K (Table 1)", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var rows = [
        ["i2t", "ALIGN", 88.6, C.teal],
        ["i2t", "CLIP", 88.0, C.slate],
        ["t2i", "ALIGN", 75.7, C.teal],
        ["t2i", "CLIP", 68.7, C.slate]
      ];
      var x0 = 210, scale = 4.4;
      var gl = S("g", {}, g);
      TX(gl, 84, 186, "image→text", { "font-size": 13, "font-weight": 800, fill: C.blue });
      TX(gl, 84, 292, "text→image", { "font-size": 13, "font-weight": 800, fill: C.purple });
      S("line", { x1: 70, y1: 282, x2: 640, y2: 282, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 4" }, gl);
      var brs = [], vls = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 200 + i * 40 + (i >= 2 ? 26 : 0);
        var grp = rows[i][0] === "t2i" ? 120 : 0;
        TX(gl, 84, y + 17, rows[i][1], { "font-size": 12.5, fill: C.sub });
        var w = rows[i][2] * scale;
        brs.push(S("rect", { x: x0, y: y, width: 0, height: 24, rx: 4, fill: rows[i][3] }, g));
        vls.push(TX(g, x0 + w + 10, y + 17, rows[i][2].toFixed(1), {
          "font-size": 14, "font-weight": 800, fill: rows[i][3], opacity: 0
        }));
      }
      TX(gl, 84, 400, "R@1 (%) · longer bar = better · MSCOCO tells the same story", { "font-size": 12, fill: C.dim });

      var cg = S("g", {}, g);
      var cards = [
        ["1.8B", "noisy pairs, zero curated"],
        ["16384", "batch = 1024 cores × 16"],
        ["92.2", "ImageNet-R zero-shot (CLIP 88.9)"],
        ["88.64", "ImageNet top-1 after fine-tune"]
      ];
      for (var k = 0; k < 4; k++) {
        var cy = 160 + k * 74;
        box(cg, 720, cy, 190, 62, "#151b23", C.line);
        TX(cg, 736, cy + 26, cards[k][0], { "font-size": 19, "font-weight": 800, fill: C.gold });
        TX(cg, 736, cy + 48, cards[k][1], { "font-size": 10, fill: C.sub });
      }

      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var e = seg(t, 0.06 + i * 0.1, 0.18 + i * 0.1);
            brs[i].setAttribute("width", rows[i][2] * scale * e);
            vls[i].setAttribute("opacity", e);
          }
          cg.setAttribute("opacity", seg(t, 0.56, 0.74));
        }
      };
    });

  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Jia et al. 2021 (ICML): ALIGN — noisy alt-text at scale", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dual encoder + contrastive loss on 1.8B web pairs; zero-shot retrieval and classification that rival CLIP.",
      { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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