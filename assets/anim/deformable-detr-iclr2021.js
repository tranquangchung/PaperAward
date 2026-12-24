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
    "M = 8 heads × K = 4 points → 32 sparse locations per query, read with bilinear interpolation",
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
      TX(g, 110, 420, "dot size = softmax weight $w_k$  (one head shown)", { "font-size": 14, fill: C.dim });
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