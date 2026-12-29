/* Mask2Former (CVPR 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/mask2former-cvpr2022.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa"
  };

  function gridRects(parent, x0, y0, cols, rows, cell, gap, fill) {
    var out = [], i, j;
    for (i = 0; i < rows; i++) for (j = 0; j < cols; j++)
      out.push(S("rect", { x: x0 + j * (cell + gap), y: y0 + i * (cell + gap), width: cell, height: cell, rx: 2, fill: fill }, parent));
    return out;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — one model for three segmentation tasks ============ */
  step("Three tasks, three specialized architectures — until Mask2Former does all three at once.",
    "First universal model to beat specialists: 57.8 PQ COCO · 50.1 AP COCO · 57.7 mIoU ADE20K",
    function (g) {
      var tasks = [
        { n: "Panoptic seg.", old: "Max-DeepLab · UPerNet", c: C.blue },
        { n: "Instance seg.", old: "Mask R-CNN · HTC", c: C.teal },
        { n: "Semantic seg.", old: "SETR · SegFormer", c: C.orange }
      ];
      var rows = tasks.map(function (t, i) {
        var y = 150 + i * 92;
        S("rect", { x: 60, y: y, width: 300, height: 64, rx: 8, fill: "#141b23", stroke: C.line }, g);
        TX(g, 76, y + 27, t.n, { "font-size": 17, "font-weight": 700, fill: C.ink });
        TX(g, 76, y + 50, t.old, { "font-size": 13, fill: C.dim });
        var arrow = S("line", { x1: 372, y1: y + 32, x2: 560, y2: 300, stroke: t.c, "stroke-width": 2, opacity: 0 }, g);
        return { arrow: arrow, c: t.c, i: i };
      });
      var box = S("rect", { x: 575, y: 225, width: 310, height: 150, rx: 12, fill: "#14231f", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 730, 265, "Mask2Former", { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 730, 294, "backbone + pixel decoder +", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 730, 316, "masked-attention transformer decoder", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var res = TX(g, 730, 352, "", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 60, 452, "100 query masks beat per-pixel heads on every task", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rows.length; i++)
            rows[i].arrow.setAttribute("opacity", clamp(e * 3 - i * 0.7, 0, 1) * 0.8);
          var on = clamp(e * 3 - 1.6, 0, 1);
          box.setAttribute("opacity", 0.35 + 0.65 * on);
          res.textContent = on > 0.6 ? "57.8 PQ · 50.1 AP · 57.7 mIoU" : "";
        }
      };
    });

  /* ============ scene 2 — masked attention vs global cross-attention ============ */
  step("Masked attention: each query attends ONLY inside its own predicted mask.",
    "No masked attention: −5.9 AP / −4.8 PQ (Table 4)",
    function (g) {
      /* left: global cross-attention */
      var cellsA = gridRects(g, 70, 160, 10, 6, 26, 4, "#222b36");
      TX(g, 198, 140, "global cross-attention", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      TX(g, 198, 366, "one person query — attention leaks", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 198, 388, "to sky, road and billboards", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ax = 198, ay = 268;
      var linesA = cellsA.map(function (rc) {
        var cx = +rc.getAttribute("x") + 13, cy = +rc.getAttribute("y") + 13;
        return S("line", { x1: ax, y1: ay, x2: cx, y2: cy, stroke: C.red, "stroke-width": 1, opacity: 0 }, g);
      });
      S("circle", { cx: ax, cy: ay, r: 11, fill: C.blue }, g);
      /* right: masked attention */
      var cellsB = gridRects(g, 520, 160, 10, 6, 26, 4, "#1a222c");
      TX(g, 648, 140, "masked attention", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      /* mask region = columns 3-6, rows 1-4 */
      var maskRect = S("rect", { x: 520 + 3 * 30 - 3, y: 160 + 1 * 30 - 3, width: 4 * 30 + 2, height: 4 * 30 + 2, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var bx = 648, by = 268;
      var linesB = [];
      cellsB.forEach(function (rc, i) {
        var col = i % 10, row = Math.floor(i / 10);
        if (col >= 3 && col <= 6 && row >= 1 && row <= 4) {
          var cx = +rc.getAttribute("x") + 13, cy = +rc.getAttribute("y") + 13;
          linesB.push(S("line", { x1: bx, y1: by, x2: cx, y2: cy, stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
        }
      });
      S("circle", { cx: bx, cy: by, r: 11, fill: C.blue }, g);
      TX(g, 648, 366, "softmax restricted to the mask —", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 648, 388, "all attention mass lands on the object", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var bar = S("rect", { x: 360, y: 424, width: 0, height: 16, rx: 4, fill: C.teal }, g);
      var barTx = TX(g, 360, 416, "", { "font-size": 15, fill: C.ink });
      TX(g, 60, 440, "attention inside mask:", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < linesA.length; i++)
            linesA[i].setAttribute("opacity", clamp(e * 3 - i * 0.02, 0, 1) * 0.35);
          maskRect.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          for (i = 0; i < linesB.length; i++)
            linesB[i].setAttribute("opacity", clamp(e * 3 - 1.2 - i * 0.03, 0, 1) * 0.9);
          var on = clamp(e * 3 - 2.2, 0, 1);
          bar.setAttribute("width", 360 * on);
          barTx.setAttribute("opacity", on);
          barTx.textContent = "≈ 100% inside the mask";
        }
      };
    });

  /* ============ scene 3 — round-robin multi-scale features ============ */
  step("Small objects need fine detail — so the 9 decoder layers cycle through 3 feature scales.",
    "Round-robin: one scale per block (L = 3 × 3 layers); 226G FLOPs vs 247G naive multi-scale (Table 4d)",
    function (g) {
      var scales = [
        { n: "H/32 · coarse", w: 96, h: 64, x: 70, y: 190, c: C.dim },
        { n: "H/16 · medium", w: 150, h: 100, x: 210, y: 172, c: C.blue },
        { n: "H/8 · fine", w: 230, h: 150, x: 404, y: 148, c: C.teal }
      ];
      scales.forEach(function (L) {
        S("rect", { x: L.x, y: L.y, width: L.w, height: L.h, rx: 6, fill: "#1a222c", stroke: C.line }, g);
        TX(g, L.x, L.y - 12, L.n, { "font-size": 15, fill: L.c });
      });
      /* 9 layer chips */
      var chips = [];
      for (var i = 0; i < 9; i++) {
        var cx = 110 + i * 92, cy = 400;
        chips.push(S("rect", { x: cx, y: cy, width: 72, height: 44, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 2 }, g));
        TX(g, cx + 36, cy + 28, "L" + (i + 1), { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      }
      var groupOf = function (i) { return Math.floor(i / 3); };
      var arrow = S("line", { x1: 0, y1: 380, x2: 0, y2: 396, stroke: C.orange, "stroke-width": 3, opacity: 0 }, g);
      var note = TX(g, 70, 366, "", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var small = S("circle", { cx: 560, cy: 190, r: 5, fill: C.red, opacity: 0 }, g);
      var smallTx = TX(g, 404, 324, "small person — only visible at H/8", { "font-size": 14, fill: C.red, opacity: 0 });
      TX(g, 700, 200, "why not all scales", { "font-size": 16, fill: C.sub });
      TX(g, 700, 226, "at once? Concatenating the", { "font-size": 15, fill: C.dim });
      TX(g, 700, 248, "full pyramid into every layer", { "font-size": 15, fill: C.dim });
      TX(g, 700, 270, "costs 247G FLOPs for no", { "font-size": 15, fill: C.dim });
      TX(g, 700, 292, "extra gain — round-robin gets", { "font-size": 15, fill: C.dim });
      TX(g, 700, 314, "the same quality at 226G.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t) * 9, i;
          for (i = 0; i < 9; i++) {
            var on = clamp(e - i, 0, 1);
            var gi = groupOf(i);
            var col = [C.dim, C.blue, C.teal][gi];
            chips[i].setAttribute("stroke", on > 0.5 ? col : C.line);
            chips[i].setAttribute("fill", on > 0.5 ? "#16222c" : "#141b23");
          }
          var cur = clamp(Math.floor(e), 0, 8);
          var L = scales[groupOf(cur)];
          arrow.setAttribute("opacity", e > 0 && e < 9 ? 1 : 0);
          arrow.setAttribute("x1", 146 + cur * 92);
          arrow.setAttribute("x2", 146 + cur * 92);
          note.setAttribute("opacity", e > 0 ? 1 : 0);
          note.setAttribute("x", 110 + cur * 92);
          note.textContent = "reads " + L.n.split(" ")[0];
          smallTx.setAttribute("opacity", clamp(e - 7.5, 0, 1));
          small.setAttribute("opacity", clamp(e - 7.5, 0, 1));
        }
      };
    });

  /* ============ scene 4 — point-sampled loss ============ */
  step("Mask loss on 12,544 sampled points instead of every pixel: 3× less memory, better AP.",
    "Table 5: point loss cuts memory 18 GB → 6 GB; point matching lifts AP 41.0 → 43.7",
    function (g) {
      /* dense mask */
      var dense = gridRects(g, 70, 160, 14, 9, 18, 3, "#222b36");
      TX(g, 194, 356, "dense loss: all 800×600 pixels", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 194, 378, "18 GB per image", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      /* sampled mask: same grid, few teal points */
      var pts = [], i, j;
      var rnd = function (i) { return ((i * 2654435761) % 1000) / 1000; };
      for (i = 0; i < 14 * 9; i++) if (rnd(i * 7 + 3) < 0.12) pts.push(i);
      pts.forEach(function (i) {
        var col = i % 14, row = Math.floor(i / 14);
        dense[i].setAttribute("fill", C.teal);
      });
      TX(g, 500, 176, "sampled-point loss", { "font-size": 19, "font-weight": 700, fill: C.ink });
      TX(g, 500, 210, "K = 12,544 random points (112 × 112)", { "font-size": 16, fill: C.sub });
      TX(g, 500, 236, "uniform points for matching loss,", { "font-size": 16, fill: C.sub });
      TX(g, 500, 260, "importance-sampled points for training loss", { "font-size": 16, fill: C.sub });
      var rowsT = [
        { n: "mask loss", ap: 41.0, mem: 18 },
        { n: "point loss", ap: 41.0, mem: 6 },
        { n: "both points", ap: 43.7, mem: 6 }
      ];
      TX(g, 500, 312, "loss config", { "font-size": 14, fill: C.dim });
      var bars = [];
      rowsT.forEach(function (r, ri) {
        var y = 336 + ri * 44;
        TX(g, 500, y + 16, r.n, { "font-size": 15, fill: C.sub });
        var w1 = 150 * (r.ap / 50);
        var b1 = S("rect", { x: 620, y: y, width: 0, height: 20, rx: 4, fill: C.blue }, g);
        var t1 = TX(g, 620 + w1 + 8, y + 16, "", { "font-size": 14, fill: C.ink });
        var w2 = 75 * (r.mem / 20);
        var b2 = S("rect", { x: 810, y: y, width: 0, height: 20, rx: 4, fill: C.orange }, g);
        var t2 = TX(g, 810 + w2 + 8, y + 16, "", { "font-size": 14, fill: C.ink });
        bars.push({ b1: b1, t1: t1, w1: w1, b2: b2, t2: t2, w2: w2, r: r });
      });
      TX(g, 620, 312, "AP", { "font-size": 14, fill: C.blue });
      TX(g, 810, 312, "memory (GB)", { "font-size": 14, fill: C.orange });
      var star = TX(g, 70, 420, "same accuracy, 3× less memory, +2.7 AP", { "font-size": 17, "font-weight": 700, fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            var on = clamp(e * 3 - i * 0.4, 0, 1);
            b.b1.setAttribute("width", b.w1 * on);
            b.t1.setAttribute("opacity", on);
            b.t1.textContent = b.r.ap.toFixed(1);
            b.b2.setAttribute("width", b.w2 * on);
            b.t2.setAttribute("opacity", on);
            b.t2.textContent = b.r.mem + "G";
          });
          star.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 5 — headline ============ */
  step("Headline: Mask2Former wins panoptic, instance and semantic segmentation with one model.",
    "vs best specialists: 57.8 PQ COCO · 50.1 AP COCO · 57.7 mIoU ADE20K (Tables 1-3)",
    function (g) {
      var groups = [
        { task: "Panoptic (COCO PQ)", unit: "", best: "K-Net 54.6", ours: 57.8, prev: 54.6, c: C.teal },
        { task: "Instance (COCO AP)", unit: "", best: "Swin-HTC++ 49.5", ours: 50.1, prev: 49.5, c: C.blue },
        { task: "Semantic (ADE20K mIoU)", unit: "", best: "BEiT-UperNet 57.0", ours: 57.7, prev: 57.0, c: C.purple }
      ];
      var base = 400, maxH = 210;
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [];
      groups.forEach(function (grp, gi) {
        var cx = 210 + gi * 270;
        var hp = maxH * grp.prev / 60, ho = maxH * grp.ours / 60;
        var rp = S("rect", { x: cx - 76, y: base, width: 66, height: 0, rx: 4, fill: "#3a4653" }, g);
        var ro = S("rect", { x: cx + 10, y: base, width: 66, height: 0, rx: 4, fill: grp.c }, g);
        var np = TX(g, cx - 43, base - 10, "", { "font-size": 22, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
        var no = TX(g, cx + 43, base - 10, "", { "font-size": 26, "font-weight": 800, fill: grp.c, "text-anchor": "middle" });
        TX(g, cx - 43, base + 26, grp.best.split(" ")[0], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        TX(g, cx + 43, base + 50, "Mask2Former", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, cx, base + 74, grp.task, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        bars.push({ rp: rp, ro: ro, np: np, no: no, hp: hp, ho: ho, grp: grp });
      });
      var flag = TX(g, 480, 130, "One architecture. Three wins.", { "font-size": 24, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            var on = clamp(e * 3 - i * 0.4, 0, 1);
            b.rp.setAttribute("height", b.hp * on);
            b.rp.setAttribute("y", base - b.hp * on);
            b.np.setAttribute("y", base - b.hp * on - 10);
            b.np.textContent = (b.grp.prev * on).toFixed(1);
            b.ro.setAttribute("height", b.ho * on);
            b.ro.setAttribute("y", base - b.ho * on);
            b.no.setAttribute("y", base - b.ho * on - 12);
            b.no.textContent = (b.grp.ours * on).toFixed(1);
          });
          flag.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
        }
      };
    });

  /* ---------- mount / controls ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How Mask2Former sees with 100 query masks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Masked attention keeps every query inside its own mask — one model wins all three tasks.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });
    var stTag = document.createElement("style");
    stTag.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.12)}" +
      ".pwa-ctl button:active{filter:brightness(.92)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #5aa7f0;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stTag);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button"; b.className = cls; b.textContent = label; b.title = title || "";
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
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
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; if (playing && t >= 1) t = 0; last = null; render(); });
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();