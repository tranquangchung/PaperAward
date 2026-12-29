/* Deformable DETR (ICLR 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/deformable-detr-iclr2021.js"></script>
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
  /* deterministic PRNG so every visitor sees the same scene */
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

  function gridRects(parent, x0, y0, cols, rows, cell, gap, fill) {
    var out = [], i, j;
    for (i = 0; i < rows; i++) for (j = 0; j < cols; j++)
      out.push(S("rect", { x: x0 + j * (cell + gap), y: y0 + i * (cell + gap), width: cell, height: cell, rx: 2, fill: fill }, parent));
    return out;
  }
  function ctr(rc) {
    return [+rc.getAttribute("x") + +rc.getAttribute("width") / 2,
            +rc.getAttribute("y") + +rc.getAttribute("height") / 2];
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — DETR's dense attention problem ============ */
  step("DETR: every query attends to every feature position — and needs 500 epochs.",
    "Dense attention reads all H×W positions per query → 500 epochs, 2000 GPU-hours (Table 1)",
    function (g) {
      var cells = gridRects(g, 370, 150, 16, 8, 30, 4, "#222b36");
      TX(g, 642, 134, "feature map: all H × W positions", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var qx = 160, qy = 288;
      var lines = cells.map(function (rc) {
        var c = ctr(rc);
        return S("line", { x1: qx, y1: qy, x2: c[0], y2: c[1], stroke: C.red, "stroke-width": 1, opacity: 0 }, g);
      });
      S("circle", { cx: qx, cy: qy, r: 13, fill: C.blue }, g);
      TX(g, qx, qy + 40, "one query $z_q$", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, qx, qy + 62, "reads every cell", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var big = TX(g, 160, 436, "", { "font-size": 40, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g, 160, 462, "positions read per head (56×56)", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < lines.length; i++)
            lines[i].setAttribute("opacity", clamp(e * lines.length - i, 0, 1) * 0.30);
          big.textContent = fmt(lerp(0, 3136, e));
        }
      };
    });

  /* ============ scene 2 — the deformable attention primitive ============ */
  step("Deformable attention: one query reads K = 4 learned points near its reference point.",
    "M = 8 heads × K = 4 points → 32 points per level (128 over 4 levels), read with bilinear interpolation",
    function (g) {
      gridRects(g, 110, 160, 12, 8, 24, 4, "#222b36");
      var rx = 278, ry = 274;
      S("line", { x1: rx - 12, y1: ry, x2: rx + 12, y2: ry, stroke: C.ink, "stroke-width": 1.5 }, g);
      S("line", { x1: rx, y1: ry - 12, x2: rx, y2: ry + 12, stroke: C.ink, "stroke-width": 1.5 }, g);
      TX(g, rx - 128, ry + 34, "reference point p", { "font-size": 15, fill: C.sub });
      var offs = [[52, -38, 0.42], [-64, 22, 0.31], [20, 62, 0.17], [-28, -70, 0.10]];
      var dots = [], arrows = [], wls = [];
      offs.forEach(function (o) {
        arrows.push(S("line", { x1: rx, y1: ry, x2: rx + o[0], y2: ry + o[1], stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
        dots.push(S("circle", { cx: rx + o[0], cy: ry + o[1], r: 5 + 9 * o[2], fill: C.teal, opacity: 0 }, g));
        wls.push(TX(g, rx + o[0] + 13, ry + o[1] - 7, o[2].toFixed(2), { "font-size": 15, fill: C.ink, opacity: 0 }));
      });
      TX(g, 110, 420, "dot size = softmax weight w\u2096  (one head shown)", { "font-size": 14, fill: C.dim });
      TX(g, 500, 180, "v = Linear(z_q)  →  3MK values", { "font-size": 19, fill: C.ink, "font-family": "ui-monospace,monospace" });
      TX(g, 500, 216, "first 2MK → offsets Δp (per head)", { "font-size": 16, fill: C.sub });
      TX(g, 500, 244, "last MK → softmax weights, Σ w = 1", { "font-size": 16, fill: C.sub });
      TX(g, 500, 284, "out = Σ w · bilinear(x, p + Δp)", { "font-size": 19, fill: C.ink, "font-family": "ui-monospace,monospace" });
      var sum = TX(g, 500, 366, "", { "font-size": 46, "font-weight": 800, fill: C.teal });
      TX(g, 500, 394, "Σ weights over the K = 4 points", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < dots.length; i++) {
            var on = clamp(e * 4 - i, 0, 1);
            dots[i].setAttribute("opacity", on);
            arrows[i].setAttribute("opacity", on * 0.9);
            wls[i].setAttribute("opacity", on);
          }
          sum.textContent = lerp(0, 1, e).toFixed(2);
        }
      };
    });

  /* ============ scene 3 — multi-scale sampling, one softmax ============ */
  step("Multi-scale: the same K points are read from 4 feature levels with ONE shared softmax.",
    "Levels C3–C6 (strides 8–64), all 256 channels; softmax over L·K = 16 weights; no FPN needed",
    function (g) {
      var lv = [
        { n: "C3 · stride 8", w: 230, h: 150, x: 60, y: 190 },
        { n: "C4 · stride 16", w: 160, h: 104, x: 320, y: 214 },
        { n: "C5 · stride 32", w: 110, h: 72, x: 510, y: 230 },
        { n: "C6 · stride 64", w: 78, h: 50, x: 650, y: 240 }
      ];
      var dotsAll = [];
      lv.forEach(function (L, li) {
        S("rect", { x: L.x, y: L.y, width: L.w, height: L.h, rx: 4, fill: "#1a222c", stroke: C.line }, g);
        TX(g, L.x, L.y - 10, L.n, { "font-size": 14, fill: C.dim });
        var cx = L.x + L.w / 2, cy = L.y + L.h / 2;
        [[15, -11], [-17, 9], [7, 17], [-9, -18]].forEach(function (o) {
          dotsAll.push({ d: S("circle", { cx: cx + o[0], cy: cy + o[1], r: 4.5, fill: C.blue, opacity: 0 }, g), li: li });
        });
      });
      TX(g, 60, 380, "same normalized location (φ_l) sampled in every level", { "font-size": 14, fill: C.dim });
      TX(g, 768, 196, "one softmax", { "font-size": 20, fill: C.ink });
      TX(g, 768, 222, "over all levels:", { "font-size": 16, fill: C.sub });
      var big = TX(g, 768, 292, "", { "font-size": 56, "font-weight": 800, fill: C.blue });
      TX(g, 768, 320, "weights  (L·K)", { "font-size": 15, fill: C.dim });
      TX(g, 768, 366, "any of the 16 points", { "font-size": 15, fill: C.sub });
      TX(g, 768, 388, "can win — scales are", { "font-size": 15, fill: C.sub });
      TX(g, 768, 410, "chosen per point", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          dotsAll.forEach(function (o) {
            o.d.setAttribute("opacity", clamp(e * 4 - o.li, 0, 1));
          });
          big.textContent = Math.round(lerp(4, 16, e));
        }
      };
    });

  /* ============ scene 4 — decoder + iterative refinement ============ */
  step("Iterative refinement: each decoder layer re-samples around the previous box.",
    "Offsets scale with the box width & height; AP climbs 43.8 → 45.4 (iterative box refinement)",
    function (g) {
      S("rect", { x: 60, y: 130, width: 560, height: 300, rx: 8, fill: "#141b23", stroke: C.line }, g);
      TX(g, 80, 158, "input image", { "font-size": 14, fill: C.dim });
      S("circle", { cx: 170, cy: 225, r: 14, fill: "#3a4653" }, g);
      S("rect", { x: 158, y: 242, width: 24, height: 60, rx: 6, fill: "#3a4653" }, g);
      S("rect", { x: 370, y: 300, width: 140, height: 52, rx: 10, fill: "#3a4653" }, g);
      S("circle", { cx: 402, cy: 356, r: 11, fill: "#0e1217", stroke: "#3a4653", "stroke-width": 3 }, g);
      S("circle", { cx: 478, cy: 356, r: 11, fill: "#0e1217", stroke: "#3a4653", "stroke-width": 3 }, g);
      var ghosts = [
        { x: 330, y: 262, w: 220, h: 130, c: C.red, n: "layer 1: loose" },
        { x: 346, y: 278, w: 188, h: 100, c: C.orange, n: "layer 2" },
        { x: 364, y: 294, w: 152, h: 74, c: C.teal, n: "layer 3: tight" }
      ];
      var lbPos = [[80, 352], [80, 376], [80, 400]];
      var gs = ghosts.map(function (b, gi) {
        var r = S("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 4, fill: "none", stroke: b.c, "stroke-width": 2, opacity: 0 }, g);
        var lb = TX(g, lbPos[gi][0], lbPos[gi][1], b.n, { "font-size": 14, fill: b.c, opacity: 0 });
        return { r: r, lb: lb, b: b };
      });
      var qd = S("circle", { cx: 440, cy: 327, r: 7, fill: C.blue }, g);
      var samp = [];
      [[16, -12], [-18, 10], [8, 16], [-10, -17]].forEach(function (o) {
        samp.push({ c: S("circle", { cx: 440 + o[0], cy: 327 + o[1], r: 3.5, fill: C.blue, opacity: 0.8 }, g), o: o });
      });
      TX(g, 660, 170, "300 object queries;", { "font-size": 16, fill: C.sub });
      TX(g, 660, 194, "ref point = sigmoid(Linear(z))", { "font-size": 15, fill: C.dim, "font-family": "ui-monospace,monospace" });
      TX(g, 660, 238, "sampling offsets scale with", { "font-size": 16, fill: C.sub });
      TX(g, 660, 262, "the box size (b_w, b_h) —", { "font-size": 16, fill: C.sub });
      TX(g, 660, 286, "RAFT-style refinement", { "font-size": 16, fill: C.sub });
      var ap = TX(g, 660, 366, "", { "font-size": 46, "font-weight": 800, fill: C.teal });
      TX(g, 660, 394, "AP on COCO val (R-50, 50 ep)", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < gs.length; i++) {
            var on = clamp(e * 3 - i, 0, 1);
            gs[i].r.setAttribute("opacity", on);
            gs[i].lb.setAttribute("opacity", on);
          }
          var b0 = ghosts[0], b2 = ghosts[2];
          var p = clamp(e * 3 - 2, 0, 1);
          var cx = lerp(b0.x + b0.w / 2, b2.x + b2.w / 2, p);
          var cy = lerp(b0.y + b0.h / 2, b2.y + b2.h / 2, p);
          var sc = lerp(1, 0.55, p);
          qd.setAttribute("cx", cx); qd.setAttribute("cy", cy);
          samp.forEach(function (s) {
            s.c.setAttribute("cx", cx + s.o[0] * 2.4 * sc);
            s.c.setAttribute("cy", cy + s.o[1] * 2.4 * sc);
          });
          ap.textContent = lerp(43.8, 45.4, e).toFixed(1);
        }
      };
    });

  /* ============ scene 5 — convergence: 50 epochs vs 500 ============ */
  step("Same accuracy, 10× less training: Deformable DETR plateaus in 50 epochs.",
    "Figure 3: AP leaps where the learning rate drops — Deformable DETR trains 50 ep, DETR-DC5 needs 500",
    function (g) {
      var X0 = 110, X1 = 880, Y0 = 420, Y1 = 150;
      function px(ep) { return X0 + ep / 500 * (X1 - X0); }
      function py(ap) { return Y0 - (ap - 15) / 31 * (Y0 - Y1); }
      S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1.5 }, g);
      [20, 30, 40].forEach(function (a) {
        S("line", { x1: X0, y1: py(a), x2: X1, y2: py(a), stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 5" }, g);
        TX(g, X0 - 10, py(a) + 5, String(a), { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      });
      [0, 50, 100, 200, 300, 400, 500].forEach(function (ep) {
        TX(g, px(ep), Y0 + 24, String(ep), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      });
      TX(g, 495, Y0 + 50, "training epochs", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      function path(pts, color) {
        var d = pts.map(function (p, i) { return (i ? "L" : "M") + px(p[0]) + " " + py(p[1]); }).join(" ");
        return S("path", { d: d, fill: "none", stroke: color, "stroke-width": 3, "stroke-linejoin": "round" }, g);
      }
      var pDet = path([[0, 20], [25, 26], [50, 35.3], [100, 38], [200, 40.8], [300, 42.2], [400, 42.9], [500, 43.3]], C.orange);
      var pDef = path([[0, 20], [10, 27], [25, 33], [40, 40.5], [50, 43.8]], C.teal);
      var len1 = pDet.getTotalLength(), len2 = pDef.getTotalLength();
      pDet.setAttribute("stroke-dasharray", len1);
      pDef.setAttribute("stroke-dasharray", len2);
      var mDet = S("circle", { cx: px(500), cy: py(43.3), r: 5, fill: C.orange, opacity: 0 }, g);
      var tDet = TX(g, px(500) - 8, py(43.3) - 12, "43.3 @ 500 ep · 7000 GPU-h", { "font-size": 15, fill: C.orange, "text-anchor": "end", opacity: 0 });
      var mDef = S("circle", { cx: px(50), cy: py(43.8), r: 5, fill: C.teal, opacity: 0 }, g);
      var tDef = TX(g, px(50) + 12, py(43.8) - 12, "43.8 @ 50 ep · 325 GPU-h", { "font-size": 15, fill: C.teal, opacity: 0 });
      var m50 = TX(g, px(50) - 6, py(35.3) + 20, "DETR-DC5 @ 50 ep: 35.3", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          pDet.setAttribute("stroke-dashoffset", len1 * (1 - e));
          pDef.setAttribute("stroke-dashoffset", len2 * (1 - clamp(e * 1.8, 0, 1)));
          var on = clamp(e * 1.8 - 1.6, 0, 1);
          mDef.setAttribute("opacity", on); tDef.setAttribute("opacity", on);
          var on2 = clamp(e - 0.85, 0, 1) / 0.15;
          mDet.setAttribute("opacity", clamp(on2, 0, 1)); tDet.setAttribute("opacity", clamp(on2, 0, 1));
          m50.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline result ============ */
  step("Headline: 43.8 AP at 325 GPU-hours — small objects included (APS 26.4).",
    "Table 1, COCO val2017: beats DETR-DC5's 43.3 AP at 21× less training cost; APS 26.4 vs 22.5",
    function (g) {
      var models = [
        { n: "DETR (500 ep)", gpu: 2000, ap: "42.0", aps: "20.5", c: C.red },
        { n: "DETR-DC5 (500 ep)", gpu: 7000, ap: "43.3", aps: "22.5", c: C.orange },
        { n: "Deformable DETR (50 ep)", gpu: 325, ap: "43.8", aps: "26.4", c: C.teal }
      ];
      var maxH = 200, base = 390;
      TX(g, 60, 130, "training cost (GPU-hours, 8×V100)", { "font-size": 16, fill: C.sub });
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [];
      models.forEach(function (m, i) {
        var cx = 180 + i * 280, bw = 96;
        var h = Math.max(4, maxH * m.gpu / 7000);
        var r = S("rect", { x: cx - bw / 2, y: base, width: bw, height: 0, rx: 4, fill: m.c, opacity: i === 2 ? 1 : 0.75 }, g);
        var num = TX(g, cx, base - 14, "", { "font-size": 30, "font-weight": 800, fill: m.c, "text-anchor": "middle" });
        TX(g, cx, base - 46, "GPU-h", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        TX(g, cx, base + 26, m.n, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        var apline = TX(g, cx, base + 52, "AP " + m.ap + " · APS " + m.aps, { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
        bars.push({ r: r, h: h, num: num, gpu: m.gpu, apline: apline, cx: cx });
      });
      var star = TX(g, 740, 176, "21.5× cheaper", { "font-size": 22, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            var on = clamp(e * 3 - i * 0.5, 0, 1);
            b.r.setAttribute("height", b.h * on);
            b.r.setAttribute("y", base - b.h * on);
            b.num.setAttribute("y", base - b.h * on - 14);
            b.num.textContent = fmt(b.gpu * on);
          });
          star.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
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
    TX(svg, 40, 54, "How Deformable DETR sees sparse", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Queries read 4 points per scale instead of the whole map — DETR's 500 epochs become 50.", { "font-size": 17, fill: C.sub });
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