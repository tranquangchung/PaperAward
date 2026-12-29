/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/surf-eccv2006.js"></script>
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
  /* ============ scene 1 — pipeline overview ============ */
  step("One image in, matched descriptors out — every stage costs a constant number of additions per pixel.",
    "integral image → box filters → balanced Hessian score → orientation → 64-d descriptor",
    function (g) {
      TX(g, 60, 122, "The SURF pipeline", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var st = [
        { l: "image", s: "any photo", c: C.dim },
        { l: "integral image", s: "IΣ, one scan", c: C.blue },
        { l: "box filters", s: "Dxx Dxy Dyy", c: C.teal },
        { l: "score + NMS", s: "Eq. 2, 3×3×3 max", c: C.violet },
        { l: "orientation", s: "Haar circle 6s", c: C.orange },
        { l: "descriptor", s: "v → 64-d", c: C.red }
      ];
      var bs = [], i;
      for (i = 0; i < st.length; i++) {
        var x = 35 + i * 152;
        var b = box(g, x, 160, 130, 74, st[i].c, "", 14);
        TX(g, x + 65, 192, st[i].l, { "font-size": 14.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, x + 65, 214, st[i].s, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        bs.push(b);
        if (i < st.length - 1) arrow(g, x + 134, 197, x + 148, 197, st[i + 1].c);
      }
      /* blob detections like Fig. 2 */
      var bl = S("g", {}, g);
      var blobs = [[150, 330, 26], [235, 300, 16], [300, 345, 34], [400, 315, 20], [470, 350, 28], [560, 320, 14]];
      blobs.forEach(function (b) {
        S("circle", { cx: b[0], cy: b[1], r: b[2], fill: "none", stroke: C.teal, "stroke-width": 1.6 }, bl);
        S("circle", { cx: b[0], cy: b[1], r: b[2] * 0.45, fill: "none", stroke: C.dim, "stroke-width": 1.2 }, bl);
      });
      TX(g, 350, 402, "Hessian blobs at stable scales — same points repeat across views (Fig. 2, Fig. 6)",
        { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 700, 300, "detection: 120 ms (Table 1)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 700, 328, "joint det+descr: 255–391 ms", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      TX(g, 700, 356, "SIFT: 1036 ms (Table 2)", { "font-size": 14, fill: C.red, "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(t);
          bs.forEach(function (b, k) { b.setAttribute("opacity", clamp(e * 8 - k, 0.15, 1)); });
          bl.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
        }
      };
    });

  /* ============ scene 2 — integral image + box filters ============ */
  step("The integral image turns any rectangle sum — hence any box filter at any size — into four lookups.",
    "rectangle sum = IΣ(D) − IΣ(B) − IΣ(C) + IΣ(A), independent of the rectangle's area",
    function (g) {
      TX(g, 60, 122, "Four additions, any filter size", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var vals = [[2, 1, 3, 0], [1, 4, 2, 1], [0, 2, 1, 3], [3, 1, 0, 2]];
      var grid = S("g", {}, g), i, j;
      for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) {
        var hl = (i >= 1 && i <= 2 && j >= 1 && j <= 2);
        S("rect", { x: 60 + j * 40, y: 160 + i * 40, width: 40, height: 40, fill: hl ? "#123c33" : "#141b23", stroke: hl ? C.teal : C.line }, grid);
        TX(grid, 80 + j * 40, 186 + i * 40, String(vals[i][j]), { "font-size": 15, fill: hl ? C.teal : C.sub, "text-anchor": "middle" });
      }
      TX(g, 140, 356, "rectangle sum = 4+2+2+1 = 9", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var f1 = TX(g, 60, 392, "IΣ(2,2) − IΣ(0,2) − IΣ(2,0) + IΣ(0,0)", { "font-size": 16, fill: C.blue, "font-family": "ui-monospace, monospace", "font-weight": 700 });
      var f2 = TX(g, 60, 418, "= 16 − 6 − 3 + 2 = 9   — four lookups", { "font-size": 15, fill: C.ink, "font-family": "ui-monospace, monospace" });
      /* right: filter sizes */
      var rb = box(g, 520, 150, 380, 250, C.teal, "", 14);
      TX(g, 710, 182, "scale space in FILTER space", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var rows = ["9×9  ↔ σ = 1.2 (base)", "15×15 → 21×21 → 27×27", "27×27 ↔ σ = 3.6 = 3 × 1.2", "per octave: step 6 → 12 → 24", "image is never downsampled"];
      rows.forEach(function (r, k) {
        TX(g, 545, 216 + k * 34, "•  " + r, { "font-size": 14, fill: k === 4 ? C.teal : C.sub });
      });
      TX(g, 710, 430, "box filters approximate the Gaussian 2nd derivatives (Fig. 1)",
        { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          grid.setAttribute("opacity", clamp(e * 4, 0, 1));
          f1.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          f2.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          rb.setAttribute("opacity", clamp(e * 2 - 0.6, 0.15, 1));
        }
      };
    });

  /* ============ scene 3 — balanced determinant + NMS ============ */
  step("The Fast-Hessian score: a Gaussian Hessian determinant whose mixed term is balanced by 0.9.",
    "det(Happrox) = Dxx·Dyy − (0.9·Dxy)², Frobenius-normalized so one threshold spans all scales",
    function (g) {
      TX(g, 60, 122, "Score blobs without Gaussian convolutions", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      TX(g, 60, 172, "det(Happrox)  =  Dxx·Dyy − (0.9·Dxy)²", { "font-size": 21, fill: C.violet, "font-weight": 800, "font-family": "ui-monospace, monospace" });
      TX(g, 60, 214, "|Lxy(1.2)|F·|Dxx(9)|F / (|Lxx(1.2)|F·|Dxy(9)|F) = 0.912 ≃ 0.9",
        { "font-size": 14.5, fill: C.blue, "font-family": "ui-monospace, monospace" });
      var bullets = [
        "box responses Dxx, Dxy, Dyy replace Gaussian derivatives (Fig. 1)",
        "0.9 balances the mixed term: measured norm ratio 0.912",
        "Frobenius normalization → one threshold across scales & octaves",
        "local maxima in a 3×3×3 space-scale neighborhood + subpixel fit"
      ];
      bullets.forEach(function (b, k) {
        TX(g, 60, 262 + k * 32, "•  " + b, { "font-size": 14, fill: k === 3 ? C.teal : C.sub });
      });
      /* isometric 3x3x3 cube for NMS */
      var cu = S("g", { transform: "translate(660,180)" }, g);
      for (var k = 0; k < 3; k++) {
        for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
          var x = 60 + i * 34 + k * 22, y = 90 - i * 20 + j * 34 - k * 22;
          S("rect", { x: x, y: y, width: 34, height: 34, fill: (i === 1 && j === 1 && k === 1) ? "#3b2a52" : "#141b23", stroke: (i === 1 && j === 1 && k === 1) ? C.violet : C.line }, cu);
        }
      }
      TX(g, 700, 330, "3×3×3 non-max suppression", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 700, 356, "+ subpixel / subscale interpolation", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 700, 402, "1418 points in 120 ms at threshold 600 (Table 1)",
        { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) { cu.setAttribute("opacity", clamp(ease(t) * 2 - 0.5, 0.1, 1)); }
      };
    });

  /* ============ scene 4 — orientation + descriptor ============ */
  step("Orientation from a Haar-response circle; the descriptor is sums of Haar responses over 16 sub-regions.",
    "v = (Σdx, Σdy, Σ|dx|, Σ|dy|) per 5×5-sampled sub-region → 64-d, unit norm",
    function (g) {
      TX(g, 60, 122, "Rotate, then describe", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      /* orientation circle */
      var cx = 210, cy = 270, R = 92, i;
      S("circle", { cx: cx, cy: cy, r: R, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      var wedge = S("path", { d: "", fill: "rgba(245,166,35,0.18)", stroke: C.orange, "stroke-width": 1.2 }, g);
      for (i = 0; i < 12; i++) {
        var a = i * Math.PI / 6;
        var px = cx + R * Math.cos(a), py = cy + R * Math.sin(a);
        S("circle", { cx: px, cy: py, r: 3.4, fill: C.sub }, g);
        if (i % 3 === 0) {
          S("line", { x1: px, y1: py, x2: px + 14, y2: py, stroke: C.orange, "stroke-width": 2 }, g);
          S("line", { x1: px, y1: py, x2: px, y2: py - 14, stroke: C.blue, "stroke-width": 2 }, g);
        }
      }
      var win = S("path", { d: "", fill: "none", stroke: C.orange, "stroke-width": 2.4 }, g);
      var longest = S("line", { x1: cx, y1: cy, x2: cx + R * 0.95, y2: cy - R * 0.3, stroke: C.red, "stroke-width": 3 }, g);
      TX(g, cx, 396, "radius 6s · step s · wavelets 4s · Gaussian 2.5s", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, cx, 420, "π/3 sliding window → longest Σ(dx,dy) = orientation", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle" });
      /* descriptor window */
      var wx = 560, wy = 160, ws = 168, cell = ws / 4;
      S("rect", { x: wx, y: wy, width: ws, height: ws, fill: "#141b23", stroke: C.teal, "stroke-width": 1.8 }, g);
      for (i = 1; i < 4; i++) {
        S("line", { x1: wx + i * cell, y1: wy, x2: wx + i * cell, y2: wy + ws, stroke: C.line }, g);
        S("line", { x1: wx, y1: wy + i * cell, x2: wx + ws, y2: wy + i * cell, stroke: C.line }, g);
      }
      S("rect", { x: wx + cell, y: wy + cell, width: cell, height: cell, fill: "rgba(45,212,167,0.22)", stroke: C.teal, "stroke-width": 1.4 }, g);
      for (var u = 0; u < 5; u++) for (var v = 0; v < 5; v++)
        S("circle", { cx: wx + cell + 6 + u * 7, cy: wy + cell + 6 + v * 7, r: 1.8, fill: C.teal }, g);
      TX(g, wx + ws / 2, wy + ws + 24, "20s window · 4×4 sub-regions · 5×5 samples",
        { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      /* bars for v */
      var bars = [
        { l: "Σdx", h: 0.25, c: C.orange }, { l: "Σdy", h: 0.85, c: C.blue },
        { l: "Σ|dx|", h: 0.95, c: C.red }, { l: "Σ|dy|", h: 0.3, c: C.violet }
      ];
      var rs = [];
      bars.forEach(function (b, k) {
        var bx = 780 + k * 42, bh = 120 * b.h;
        rs.push(S("rect", { x: bx, y: 300 - bh, width: 26, height: bh, fill: b.c, opacity: 0.85 }, g));
        TX(g, bx + 13, 322, b.l, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      });
      S("line", { x1: 772, y1: 300, x2: 948, y2: 300, stroke: C.dim, "stroke-width": 1.4 }, g);
      TX(g, 866, 350, "x-stripe → big Σ|dx|", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 760, 402, "64-d, unit norm · SURF-128 splits sums by sign", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 760, 426, "Laplacian sign (free) gates bright-vs-dark matches", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      function arcPath(a0, a1, r) {
        var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
        var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
        return "M " + cx + " " + cy + " L " + x0 + " " + y0 + " A " + r + " " + r + " 0 0 1 " + x1 + " " + y1 + " Z";
      }
      return {
        update: function (t) {
          var e = ease(t), a = -0.6 + e * 2.2;
          wedge.setAttribute("d", arcPath(a, a + Math.PI / 3, R));
          win.setAttribute("d", arcPath(a, a + Math.PI / 3, R + 6));
          rs.forEach(function (r, k) { r.setAttribute("opacity", clamp(e * 3 - k * 0.4, 0, 0.85)); });
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Headline: SIFT-level robustness at 3–4× the speed, and the best museum recognition of all descriptors.",
    "Table 1 · Table 2 · Sec. 5 — Pentium IV 3GHz, 2006",
    function (g) {
      TX(g, 60, 122, "Speed and accuracy, 2006", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      TX(g, 60, 152, "joint detector+descriptor, ms (Table 2)", { "font-size": 13.5, fill: C.sub, "font-weight": 700 });
      var times = [
        { l: "U-SURF", v: 255, c: C.teal }, { l: "SURF", v: 354, c: C.blue },
        { l: "SURF-128", v: 391, c: C.violet }, { l: "SIFT", v: 1036, c: C.red }
      ];
      var bars = [];
      times.forEach(function (b, k) {
        var y = 170 + k * 44, w = b.v / 1036 * 330;
        TX(g, 60, y + 17, b.l, { "font-size": 13.5, fill: C.sub });
        bars.push(S("rect", { x: 160, y: y, width: w, height: 22, rx: 4, fill: b.c, opacity: 0.9 }, g));
        TX(g, 160 + w + 8, y + 16, b.v + " ms", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      });
      TX(g, 560, 152, "museum recognition, % (Sec. 5)", { "font-size": 13.5, fill: C.sub, "font-weight": 700 });
      var recs = [
        { l: "SURF-128", v: 85.7, c: C.teal }, { l: "U-SURF", v: 83.8, c: C.blue },
        { l: "SURF", v: 82.6, c: C.violet }, { l: "GLOH", v: 78.3, c: C.dim },
        { l: "SIFT", v: 78.1, c: C.red }, { l: "PCA-SIFT", v: 72.3, c: C.dim }
      ];
      recs.forEach(function (b, k) {
        var y = 170 + k * 36, w = (b.v - 60) / 30 * 250;
        TX(g, 560, y + 15, b.l, { "font-size": 13, fill: C.sub });
        S("rect", { x: 660, y: y, width: w, height: 18, rx: 4, fill: b.c, opacity: 0.9 }, g);
        TX(g, 660 + w + 8, y + 14, b.v.toFixed(1), { "font-size": 13, fill: C.ink, "font-weight": 700 });
      });
      TX(g, 60, 402, "216 images · 22 objects · 116 test @ 320×240 · NN-ratio 0.7",
        { "font-size": 13, fill: C.dim });
      var strip = TX(g, 480, 474, "120 ms detection · >3× faster than DoG · 85.7% museum recognition · ECCV 2016 Koenderink Prize",
        { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, k) { b.setAttribute("opacity", clamp(e * 4 - k, 0, 0.9)); });
          strip.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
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
    TX(svg, 40, 54, "SURF: fast features from box filters", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Bay, Tuytelaars, Van Gool, ECCV 2006 — integral-image box filters give SIFT-grade features 3-4x faster.",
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