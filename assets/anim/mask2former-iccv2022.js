/* PaperAward animation: Mask2Former (ICCV 2022)
   Scene plan (6): 1 meta-architecture, 2 standard vs masked attention,
   3 how the mask bias kills outside weights, 4 round-robin multi-scale,
   5 point-sampled losses, 6 headline results. Headline scene last. */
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
    var a = { x: x, y: y, "font-size": 16, fill: "#9aa8b6", "font-family": "inherit" };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var e = S("text", a, parent);
    e.textContent = str;
    return e;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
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
  function arrow(g, x1, y1, x2, y2, color, w) {
    var a = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": w || 2 }, a);
    var ang = Math.atan2(y2 - y1, x2 - x1), hl = 8;
    S("path", { d: "M" + x2 + " " + y2 +
      " L" + (x2 - hl * Math.cos(ang - 0.45)) + " " + (y2 - hl * Math.sin(ang - 0.45)) +
      " L" + (x2 - hl * Math.cos(ang + 0.45)) + " " + (y2 - hl * Math.sin(ang + 0.45)) + " Z",
      fill: color || C.dim }, a);
    return a;
  }

  /* ---- Scene 1: meta-architecture ---- */
  step("One architecture for all three tasks: backbone features feed a pixel decoder, learnable queries decode into class + mask pairs, and the same outputs serve panoptic, instance, or semantic segmentation.",
    "Mask2Former (ICCV 2022): meta-architecture shared with MaskFormer, decoder replaced",
    function (g) {
      var defs = [
        { x: 40, w: 175, t: "Backbone", s: "1/32 · 1/16 · 1/8\n(R50 / Swin-L)", c: C.blue },
        { x: 265, w: 185, t: "Pixel decoder", s: "MSDeformAttn\nupsample → 1/4", c: C.orange },
        { x: 500, w: 200, t: "Transformer decoder", s: "100 queries × 9 layers\nmasked attention", c: C.teal },
        { x: 750, w: 170, t: "Head per query", s: "class score\n+ binary mask", c: C.red }
      ];
      var boxes = defs.map(function (d) {
        var p = panel(g, d.x, 140, d.w, 130, { stroke: d.c, title: d.t, tcolor: d.c });
        d.s.split("\n").forEach(function (ln, j) {
          TX(p, d.x + d.w / 2, 215 + j * 26, ln, { "text-anchor": "middle", "font-size": 14, fill: C.sub });
        });
        return p;
      });
      var arrs = [
        arrow(g, 215, 205, 265, 205, C.dim, 3),
        arrow(g, 450, 205, 500, 205, C.dim, 3),
        arrow(g, 700, 205, 750, 205, C.dim, 3)
      ];
      var tasks = [
        { t: "Panoptic", x: 560 }, { t: "Instance", x: 660 }, { t: "Semantic", x: 760 }
      ];
      var chips = tasks.map(function (k) {
        var p = S("g", {}, g);
        S("rect", { x: k.x, y: 330, width: 90, height: 40, rx: 8, fill: "#141b23",
          stroke: C.teal, "stroke-width": 1.5 }, p);
        TX(p, k.x + 45, 355, k.t, { "text-anchor": "middle", "font-size": 14, fill: C.teal, "font-weight": 700 });
        return p;
      });
      var down = arrow(g, 835, 270, 835, 330, C.dim, 3);
      var note = TX(g, 480, 420, "Same mask-classification interface — only the dataset's class lists change per task.",
        { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var tt = ease(clamp(t * 1.4, 0, 1));
          boxes.forEach(function (b, i) {
            var bt = clamp(tt * 4 - i, 0, 1);
            b.setAttribute("opacity", 0.15 + 0.85 * bt);
          });
          arrs.forEach(function (a, i) { a.setAttribute("opacity", clamp(tt * 4 - 1 - i, 0, 1)); });
          var ct = ease(clamp(t * 1.6 - 0.7, 0, 1));
          chips.forEach(function (c2, i) { c2.setAttribute("opacity", clamp(ct * 3 - i, 0, 1)); });
          down.setAttribute("opacity", ct);
          note.setAttribute("opacity", clamp(t * 1.6 - 1.1, 0, 1));
        }
      };
    });

  /* ---- Scene 2: standard vs masked cross-attention ---- */
  function featureMap(g, x, y, w, h, cols, rows, fill, stroke) {
    var cells = [];
    var cw = w / cols, ch = h / rows;
    for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) {
      var r = S("rect", { x: x + i * cw, y: y + j * ch, width: cw - 1.5, height: ch - 1.5,
        fill: fill, stroke: stroke, "stroke-width": 0.5 }, g);
      cells.push({ r: r, i: i, j: j, cx: x + (i + 0.5) * cw, cy: y + (j + 0.5) * ch });
    }
    return cells;
  }
  step("Standard cross-attention lets every query read the whole feature map. Masked attention adds the predicted mask as a 0 / −∞ bias, so each query only hears pixels inside its own region.",
    "Masked attention (Eq. 2-3): the biggest single component — +5.9 AP on COCO instance",
    function (g) {
      var lp = panel(g, 40, 120, 420, 290, { title: "Standard cross-attention", stroke: C.red });
      var rp = panel(g, 500, 120, 420, 290, { title: "Masked attention", stroke: C.teal });
      var cols = 10, rows = 6;
      var lcells = featureMap(lp, 75, 180, 350, 150, cols, rows, "#1d2733", C.line);
      var qL = S("circle", { cx: 250, cy: 385, r: 11, fill: C.blue }, lp);
      TX(lp, 250, 368, "query", { "text-anchor": "middle", "font-size": 13, fill: C.blue });
      var linesL = lcells.filter(function (c2) { return (c2.i * 7 + c2.j * 3) % 4 === 0; }).map(function (c2) {
        return S("line", { x1: 250, y1: 385, x2: c2.cx, y2: c2.cy, stroke: C.red, "stroke-width": 1.2, opacity: 0 }, lp);
      });
      var rcells = featureMap(rp, 535, 180, 350, 150, cols, rows, "#1d2733", C.line);
      function inMask(c2) { return c2.i >= 3 && c2.i <= 7 && c2.j >= 1 && c2.j <= 4; }
      rcells.forEach(function (c2) { if (!inMask(c2)) c2.r.setAttribute("opacity", 0.25); });
      var qR = S("circle", { cx: 710, cy: 385, r: 11, fill: C.blue }, rp);
      TX(rp, 710, 368, "query #7", { "text-anchor": "middle", "font-size": 13, fill: C.blue });
      var linesR = rcells.filter(inMask).map(function (c2) {
        return S("line", { x1: 710, y1: 385, x2: c2.cx, y2: c2.cy, stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, rp);
      });
      var kill = rcells.filter(function (c2) { return !inMask(c2) && (c2.i * 5 + c2.j) % 7 === 0; }).map(function (c2) {
        var t = TX(rp, c2.cx, c2.cy + 4, "−∞", { "text-anchor": "middle", "font-size": 10, fill: C.red, opacity: 0 });
        return t;
      });
      var lab = TX(g, 480, 445, "Inside mask: bias 0 → full weight   ·   Outside: bias −∞ → weight exactly 0",
        { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var a = clamp(t * 1.5, 0, 1);
          linesL.forEach(function (ln, i) { ln.setAttribute("opacity", clamp(a * linesL.length - i, 0, 1) * 0.55); });
          var b = ease(clamp(t * 1.5 - 0.4, 0, 1));
          linesR.forEach(function (ln, i) { ln.setAttribute("opacity", clamp(b * linesR.length - i, 0, 1) * 0.9); });
          kill.forEach(function (k2, i) { k2.setAttribute("opacity", clamp(b * 3 - i, 0, 1)); });
          lab.setAttribute("opacity", clamp(t * 1.5 - 0.9, 0, 1));
        }
      };
    });

  /* ---- Scene 3: mask bias inside softmax ---- */
  step("The mask becomes an additive bias on the attention logits. Pixels outside the predicted mask get −∞, and softmax erases them completely — attention is confined, not merely discouraged.",
    "Eq. 3: M(x,y) = 0 inside the mask, −∞ outside; mask binarized at 0.5, resized to K's resolution",
    function (g) {
      var p = panel(g, 40, 115, 880, 90, { stroke: C.line });
      TX(p, 480, 155, "X\u0027 = softmax( M + QK\u1D40 ) V  +  X", { "text-anchor": "middle", "font-size": 22, fill: C.ink, "font-family": "Georgia, serif" });
      TX(p, 480, 185, "attention logits (QK\u1D40) get the predicted mask added before the softmax",
        { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      var rows = [
        { y: 245, lab: "pixel inside mask", logit: "2.1 + 0 = 2.1", w: "0.42", wc: C.teal, bar: 0.42 },
        { y: 325, lab: "pixel outside mask", logit: "5.0 + (−∞) = −∞", w: "0.00", wc: C.red, bar: 0 }
      ];
      var bars = [];
      rows.forEach(function (r) {
        var rp = panel(g, 40, r.y, 880, 66, { stroke: C.line });
        TX(rp, 60, r.y + 40, r.lab, { "font-size": 15, fill: C.sub });
        TX(rp, 330, r.y + 40, r.logit, { "font-size": 16, fill: C.ink, "font-family": "Georgia, serif" });
        S("rect", { x: 560, y: r.y + 22, width: 240, height: 22, rx: 5, fill: "#1d2733" }, rp);
        var bar = S("rect", { x: 560, y: r.y + 22, width: 0, height: 22, rx: 5, fill: r.wc }, rp);
        var wt = TX(rp, 820, r.y + 40, "w = " + r.w, { "font-size": 15, fill: r.wc, "font-weight": 700 });
        bars.push({ bar: bar, target: r.bar * 240, wt: wt });
      });
      var note = TX(g, 480, 440, "Softmax weight: the high-scoring outside pixel still contributes nothing.",
        { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var bt = ease(clamp(t * 1.8 - i * 0.35, 0, 1));
            b.bar.setAttribute("width", b.target * bt);
            b.wt.setAttribute("opacity", clamp(bt * 1.2, 0, 1));
          });
          note.setAttribute("opacity", clamp(t * 1.8 - 1.0, 0, 1));
        }
      };
    });
  /* ---- Scene 4: round-robin multi-scale ---- */
  step("Small objects need high-resolution features, but using the finest scale everywhere is expensive. Each decoder layer reads one pyramid level in round-robin: 3 layers become 9 covering all scales.",
    "Efficient multi-scale (Sec. 3.2.2): 43.7 AP / 51.9 PQ at 226G FLOPs vs 239-247G",
    function (g) {
      var scales = [
        { lab: "1/8  (fine)", c: C.teal },
        { lab: "1/16", c: C.orange },
        { lab: "1/32 (coarse)", c: C.blue }
      ];
      var tri = panel(g, 60, 130, 220, 270, { title: "Pixel-decoder pyramid" });
      scales.forEach(function (s, i) {
        var w = 170 - i * 45;
        S("rect", { x: 170 - w / 2, y: 175 + i * 70, width: w, height: 46, rx: 6,
          fill: s.c, opacity: 0.25, stroke: s.c, "stroke-width": 1.5 }, tri);
        TX(tri, 170, 205 + i * 70, s.lab, { "text-anchor": "middle", "font-size": 14, fill: s.c });
      });
      var layers = [];
      for (var l = 0; l < 9; l++) {
        var sc = scales[l % 3];
        var lp = panel(g, 360, 130 + l * 32, 430, 26, { rx: 6 });
        S("rect", { x: 362, y: 132 + l * 32, width: 8, height: 22, rx: 3, fill: sc.c }, lp);
        TX(lp, 382, 148 + l * 32, "decoder layer " + (l + 1), { "font-size": 13, fill: C.sub });
        TX(lp, 700, 148 + l * 32, "reads " + sc.lab, { "font-size": 12, fill: sc.c });
        layers.push({ g: lp, c: sc.c });
      }
      var ar = [];
      scales.forEach(function (s, i) {
        ar.push(arrow(g, 290, 198 + i * 70, 350, 143 + i * 96, s.c, 1.5));
      });
      var note = TX(g, 60, 440, "Layer 1 → 1/32, layer 2 → 1/16, layer 3 → 1/8, then repeat. A learned scale embedding tells each layer its resolution.",
        { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          layers.forEach(function (ly, i) {
            var lt = clamp(t * 1.6 * 9 - i, 0, 1);
            ly.g.setAttribute("opacity", 0.12 + 0.88 * lt);
          });
          ar.forEach(function (a, i) { a.setAttribute("opacity", clamp(t * 2 - 0.6 - i * 0.2, 0, 1)); });
          note.setAttribute("opacity", clamp(t * 1.6 - 1.1, 0, 1));
        }
      };
    });

  /* ---- Scene 5: point-sampled losses ---- */
  step("Dense per-pixel matching and losses are what make this model heavy: MaskFormer could fit only one image per 32GB GPU. Sampling 12,544 points per loss cuts training memory 3x — and accuracy goes up.",
    "Point sampling (Sec. 3.3, Table 5): 18 GB → 6 GB per image, 41.0 → 43.7 AP",
    function (g) {
      var lp = panel(g, 60, 130, 380, 270, { title: "Dense pixel losses", stroke: C.red });
      var rp = panel(g, 520, 130, 380, 270, { title: "Point-sampled losses", stroke: C.teal });
      var lcells = featureMap(lp, 105, 175, 290, 150, 20, 10, "#3d1d28", C.line);
      var rcells = featureMap(rp, 565, 175, 290, 150, 20, 10, "#1d2733", C.line);
      rcells.forEach(function (c2) { c2.r.setAttribute("opacity", 0.2); });
      TX(lp, 250, 355, "every pixel compared — 18 GB", { "text-anchor": "middle", "font-size": 14, fill: C.red });
      TX(rp, 710, 355, "K = 12,544 points (112×112 grid) — 6 GB", { "text-anchor": "middle", "font-size": 14, fill: C.teal });
      var pts = rcells.filter(function (c2) { return (c2.i * 13 + c2.j * 7) % 5 === 0; }).map(function (c2) {
        return S("circle", { cx: c2.cx, cy: c2.cy, r: 3.2, fill: C.teal, opacity: 0 }, rp);
      });
      var vs = TX(g, 480, 275, "vs", { "text-anchor": "middle", "font-size": 24, fill: C.dim, "font-weight": 800 });
      var note = TX(g, 480, 440, "Matching loss: same K points for all pairs · final loss: importance-sampled K points per (prediction, GT) pair.",
        { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var a = clamp(t * 1.6, 0, 1);
          pts.forEach(function (p, i) { p.setAttribute("opacity", clamp(a * pts.length - i, 0, 1)); });
          vs.setAttribute("opacity", a);
          note.setAttribute("opacity", clamp(t * 1.6 - 0.9, 0, 1));
        }
      };
    });

  /* ---- Scene 6: headline results ---- */
  step("One architecture, three wins: COCO panoptic, COCO instance (8x fewer epochs than Mask R-CNN), and ADE20K semantic. Removing masked attention costs 5.9 AP — it is the load-bearing wall.",
    "Mask2Former: 51.9 PQ · 43.7 AP (50 epochs) · 57.7 mIoU — 'at least 3x' less research effort",
    function (g) {
      var bars = [
        { lab: "COCO PQ (R50)", v: 51.9, max: 60, c: C.teal, sub: "MaskFormer: 46.5" },
        { lab: "COCO AP (R50)", v: 43.7, max: 60, c: C.blue, sub: "Mask R-CNN 400 ep: 42.5" },
        { lab: "ADE20K mIoU", v: 57.7, max: 60, c: C.orange, sub: "UperNet Swin-T: 46.1" }
      ];
      var x0 = 120, bw = 180, gap = 60, base = 400, hmax = 210;
      var items = bars.map(function (b, i) {
        var x = x0 + i * (bw + gap);
        var gr = S("g", {}, g);
        S("rect", { x: x, y: base - hmax, width: bw, height: hmax, rx: 6, fill: "#141b23", stroke: C.line }, gr);
        var fill = S("rect", { x: x, y: base, width: bw, height: 0, rx: 6, fill: b.c, opacity: 0.8 }, gr);
        var vt = TX(gr, x + bw / 2, base - hmax - 12, "", { "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: b.c });
        TX(gr, x + bw / 2, base + 28, b.lab, { "text-anchor": "middle", "font-size": 15, fill: C.ink });
        TX(gr, x + bw / 2, base + 50, b.sub, { "text-anchor": "middle", "font-size": 12, fill: C.dim });
        return { fill: fill, vt: vt, b: b, x: x };
      });
      var ab = TX(g, 480, 135, "Ablation: − masked attention  →  43.7 − 5.9 = 37.8 AP",
        { "text-anchor": "middle", "font-size": 17, fill: C.red, "font-weight": 700 });
      S("line", { x1: 90, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      return {
        update: function (t) {
          items.forEach(function (it, i) {
            var bt = ease(clamp(t * 1.7 - i * 0.25, 0, 1));
            var h = (it.b.v / it.b.max) * hmax * bt;
            it.fill.setAttribute("y", base - h);
            it.fill.setAttribute("height", h);
            it.vt.textContent = (it.b.v * bt).toFixed(1);
          });
          ab.setAttribute("opacity", clamp(t * 1.7 - 1.1, 0, 1));
        }
      };
    });

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Mask2Former (ICCV 2022)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cheng et al.: one masked-attention transformer for panoptic, instance, and semantic segmentation", { "font-size": 17, fill: C.sub });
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
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label;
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
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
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
