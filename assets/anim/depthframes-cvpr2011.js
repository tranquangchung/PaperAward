/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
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
  step("One depth frame in, 3D joint proposals out — no tracking, no body-model fitting, under 5 ms.",
    "640×480 @ 30 fps depth camera → per-pixel part labels → mean-shift joint proposals (Figure 1)",
    function (g) {
      TX(g, 60, 122, "The DepthFrames pipeline", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var st = [
        { x: 60, w: 150, l: "depth image", s: "640×480, few-cm res", c: C.dim },
        { x: 250, w: 165, l: "depth features", s: "Eq. 1: normalized Δdepth", c: C.blue },
        { x: 455, w: 150, l: "random forest", s: "3 trees, depth 20", c: C.violet },
        { x: 645, w: 150, l: "31 body parts", s: "P(c | I, x) per pixel", c: C.orange },
        { x: 835, w: 105, l: "joints", s: "mean shift", c: C.teal }
      ];
      var bs = [], i;
      for (i = 0; i < st.length; i++) {
        var b = box(g, st[i].x, 180, st[i].w, 78, st[i].c, "", 14);
        TX(g, st[i].x + st[i].w / 2, 212, st[i].l, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, st[i].x + st[i].w / 2, 234, st[i].s, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        bs.push(b);
        if (i < st.length - 1) arrow(g, st[i].x + st[i].w + 4, 219, st[i + 1].x - 4, 219, st[i + 1].c);
      }
      /* depth image preview: stick person in gray */
      var pv = S("g", {}, g);
      S("rect", { x: 300, y: 300, width: 120, height: 130, rx: 6, fill: "#141b23", stroke: C.line }, pv);
      S("circle", { cx: 360, cy: 330, r: 11, fill: "#39424d" }, pv);
      S("line", { x1: 360, y1: 342, x2: 360, y2: 380, stroke: "#39424d", "stroke-width": 8 }, pv);
      S("line", { x1: 360, y1: 350, x2: 336, y2: 366, stroke: "#39424d", "stroke-width": 6 }, pv);
      S("line", { x1: 360, y1: 350, x2: 384, y2: 366, stroke: "#39424d", "stroke-width": 6 }, pv);
      S("line", { x1: 360, y1: 380, x2: 344, y2: 412, stroke: "#39424d", "stroke-width": 7 }, pv);
      S("line", { x1: 360, y1: 380, x2: 376, y2: 412, stroke: "#39424d", "stroke-width": 7 }, pv);
      TX(g, 360, 448, "depth (gray) = geometry only", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* part-colored version */
      var pv2 = S("g", {}, g);
      S("rect", { x: 540, y: 300, width: 120, height: 130, rx: 6, fill: "#141b23", stroke: C.line }, pv2);
      S("circle", { cx: 600, cy: 330, r: 11, fill: C.red }, pv2);
      S("line", { x1: 600, y1: 342, x2: 600, y2: 380, stroke: C.orange, "stroke-width": 8 }, pv2);
      S("line", { x1: 600, y1: 350, x2: 576, y2: 366, stroke: C.blue, "stroke-width": 6 }, pv2);
      S("line", { x1: 600, y1: 350, x2: 624, y2: 366, stroke: C.blue, "stroke-width": 6 }, pv2);
      S("line", { x1: 600, y1: 380, x2: 584, y2: 412, stroke: C.violet, "stroke-width": 7 }, pv2);
      S("line", { x1: 600, y1: 380, x2: 616, y2: 412, stroke: C.violet, "stroke-width": 7 }, pv2);
      arrow(g, 428, 365, 532, 365, C.teal);
      TX(g, 480, 352, "forest", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      /* joint cubes */
      var pv3 = S("g", {}, g);
      S("rect", { x: 760, y: 300, width: 120, height: 130, rx: 6, fill: "#141b23", stroke: C.line }, pv3);
      S("line", { x1: 820, y1: 336, x2: 820, y2: 380, stroke: C.line, "stroke-width": 2 }, pv3);
      S("line", { x1: 820, y1: 350, x2: 798, y2: 366, stroke: C.line, "stroke-width": 2 }, pv3);
      S("line", { x1: 820, y1: 350, x2: 842, y2: 366, stroke: C.line, "stroke-width": 2 }, pv3);
      var joints = [[820, 330], [820, 348], [798, 366], [842, 366], [820, 382], [800, 410], [838, 410]];
      var jcs = joints.map(function (j) { return S("rect", { x: j[0] - 4, y: j[1] - 4, width: 8, height: 8, fill: C.teal, opacity: 0 }, pv3); });
      arrow(g, 668, 365, 752, 365, C.teal);
      TX(g, 710, 352, "mean shift", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g, 820, 448, "3D joint proposals + confidence", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          bs.forEach(function (b, k) { b.setAttribute("opacity", clamp(e * 7 - k, 0.15, 1)); });
          pv2.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          pv3.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          jcs.forEach(function (c, k) { c.setAttribute("opacity", clamp(e * 5 - 2.5 - k * 0.2, 0, 1)); });
        }
      };
    });

  /* ============ scene 2 — depth features ============ */
  step("Depth comparison features compare depth at offsets scaled by local distance — the same feature at any distance.",
    "f_θ(I,x) = d_I(x + u/d_I(x)) − d_I(x + v/d_I(x))   (Eq. 1)",
    function (g) {
      TX(g, 60, 122, "The feature: a translation-invariant depth difference", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      TX(g, 60, 160, "f_θ(I,x)  =  d_I( x + u/d_I(x) )  −  d_I( x + v/d_I(x) )", { "font-size": 22, fill: C.blue, "font-weight": 800, "font-family": "ui-monospace, monospace" });
      /* two person sizes */
      function person(x, sc, grp) {
        var p = S("g", { transform: "translate(" + x + ",272) scale(" + sc + ")" }, grp);
        S("circle", { cx: 0, cy: -70, r: 13, fill: C.red }, p);
        S("line", { x1: 0, y1: -56, x2: 0, y2: 0, stroke: C.orange, "stroke-width": 9 }, p);
        S("line", { x1: 0, y1: -44, x2: -26, y2: -22, stroke: C.blue, "stroke-width": 6 }, p);
        S("line", { x1: 0, y1: -44, x2: 26, y2: -22, stroke: C.blue, "stroke-width": 6 }, p);
        S("line", { x1: 0, y1: 0, x2: -16, y2: 46, stroke: C.violet, "stroke-width": 7 }, p);
        S("line", { x1: 0, y1: 0, x2: 16, y2: 46, stroke: C.violet, "stroke-width": 7 }, p);
        return p;
      }
      var g1 = S("g", {}, g), g2 = S("g", {}, g);
      person(200, 1.0, g1);
      person(560, 0.55, g2);
      TX(g, 200, 360, "2 m away", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 560, 360, "4 m away", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* probes on head+shoulder */
      function probes(x, y, k) {
        var p = S("g", {}, g);
        S("circle", { cx: x, cy: y, r: 5 + k, fill: "none", stroke: C.teal, "stroke-width": 2 }, p);
        S("circle", { cx: x + 30, cy: y - 18, r: 5 + k, fill: "none", stroke: C.orange, "stroke-width": 2 }, p);
        S("line", { x1: x, y1: y, x2: x + 30, y2: y - 18, stroke: C.dim, "stroke-width": 1.5 }, p);
        return p;
      }
      var p1 = probes(200, 202, 0), p2 = probes(560, 234, -3);
      var eq = [];
      eq.push(TX(g, 200, 396, "d(x+u) − d(x+v) = 0.31", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-family": "ui-monospace, monospace" }));
      eq.push(TX(g, 560, 396, "d(x+u) − d(x+v) = 0.31", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-family": "ui-monospace, monospace" }));
      TX(g, 380, 272, "same value", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 380, 294, "offsets ÷ depth ⇒ constant world size", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 220, c: C.blue, label: "pixel reads per feature" },
        { x: 500, c: C.teal, label: "arithmetic ops" },
        { x: 780, c: C.orange, label: "features per pixel" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          g1.setAttribute("opacity", clamp(e * 3, 0, 1));
          p1.setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          eq[0].setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          g2.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          p2.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          eq[1].setAttribute("opacity", clamp(e * 3 - 2.4, 0, 1));
          ctr.set(["≤ 3", "≤ 5", "few hundred"]);
        }
      };
    });

  /* ============ scene 3 — forest training ============ */
  step("Random candidates, entropy-gain splits: each node keeps the split that sorts body parts best.",
    "G(φ) = H(Q) − Σ |Q_s|/|Q| · H(Q_s)   ·   3 trees × depth 20 × 300k synthetic images",
    function (g) {
      TX(g, 60, 122, "Growing a tree: split on the best of 2000 random candidates", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      /* histogram split animation: mixed -> pure */
      function hist(x, y, cols, h) {
        var bars = [];
        cols.forEach(function (c, k) {
          bars.push(S("rect", { x: x + k * 26, y: y, width: 20, height: h, fill: c, rx: 3 }, g));
        });
        return { bars: bars, set: function (hs) { bars.forEach(function (b, k) { b.setAttribute("height", hs[k]); b.setAttribute("y", y - hs[k] * 0 - (hs[k] - hs[k])); b.setAttribute("height", hs[k]); }); } };
      }
      TX(g, 90, 180, "node histogram (mixed)", { "font-size": 13, fill: C.dim });
      var h1 = hist(90, 250, [C.red, C.orange, C.blue, C.violet], 0);
      TX(g, 420, 180, "after split (sorted)", { "font-size": 13, fill: C.dim });
      var h2 = hist(420, 250, [C.red, C.orange, C.blue, C.violet], 0);
      var splitLine = S("line", { x1: 375, y1: 165, x2: 375, y2: 260, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
      TX(g, 250, 285, "f_θ(I,x) < τ ?", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, 300, 235, 360, 235, C.red);
      arrow(g, 390, 235, 410, 235, C.blue);
      /* tree mini diagram */
      var tg = S("g", {}, g);
      function node(x, y, r, col) { S("circle", { cx: x, cy: y, r: r, fill: "#141b23", stroke: col, "stroke-width": 1.6 }, tg); }
      function edge(x1, y1, x2, y2) { S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.line, "stroke-width": 1.6 }, tg); }
      node(700, 180, 9, C.blue); node(660, 240, 8, C.blue); node(745, 240, 8, C.blue);
      node(640, 296, 7, C.teal); node(682, 296, 7, C.teal); node(745, 296, 7, C.teal); node(770, 296, 7, C.teal);
      edge(700, 189, 660, 232); edge(700, 189, 745, 232); edge(660, 248, 640, 289); edge(660, 248, 682, 289); edge(745, 248, 745, 289); edge(745, 248, 770, 289);
      var path = S("polyline", { points: "700,180 660,240 640,296", fill: "none", stroke: C.red, "stroke-width": 2.4, opacity: 0 }, tg);
      TX(g, 705, 330, "leaf votes: part posteriors", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 705, 155, "… × 3 trees, depth 20", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "training images per tree" },
        { x: 480, c: C.violet, label: "candidate features per node" },
        { x: 760, c: C.teal, label: "cluster training time" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var mixed = [55, 50, 48, 52], pure = [68, 12, 66, 10];
          h1.bars.forEach(function (b, k) {
            var hh = mixed[k] * clamp(e * 3 - k * 0.15, 0, 1);
            b.setAttribute("height", hh); b.setAttribute("y", 250 - hh);
          });
          var pe = clamp(e * 3 - 1.2, 0, 1);
          h2.bars.forEach(function (b, k) {
            var hh = lerp(mixed[k], pure[k], pe);
            b.setAttribute("height", hh); b.setAttribute("y", 250 - hh);
          });
          splitLine.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          path.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
          ctr.set(["300k", "2000", "≈ 1 day"]);
        }
      };
    });

  /* ============ scene 4 — mean shift proposals ============ */
  step("Mean shift climbs the posterior-weighted pixel density; each mode becomes one 3D joint proposal.",
    "w_ic = P(c|I,x_i) · d_I(x_i)²  (Eq. 8)   ·   bandwidth 0.065 m   ·   z-offset ζ_c = 0.039 m",
    function (g) {
      TX(g, 60, 122, "From part pixels to a joint: mode-seeking in 3D", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      /* scatter of "L elbow" pixels */
      var cx = 330, cy = 280;
      var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      var pts = [];
      for (var i = 0; i < 46; i++) {
        var ang = rnd() * Math.PI * 2, rr = 8 + rnd() * 55;
        var x = cx + Math.cos(ang) * rr * 1.25, y = cy + Math.sin(ang) * rr * 0.8;
        pts.push({ x: x, y: y, w: 0.3 + rnd() * 0.7 });
      }
      var dots = pts.map(function (p) {
        return S("circle", { cx: p.x, cy: p.y, r: 2.5 + p.w * 2.5, fill: C.orange, opacity: 0 }, g);
      });
      TX(g, cx, 380, "pixels labeled “L elbow”, weighted by P · d²", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* density contours */
      var rings = [20, 42, 64].map(function (r) {
        return S("ellipse", { cx: cx, cy: cy, rx: r * 1.25, ry: r * 0.8, fill: "none", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g);
      });
      /* arrows sliding to mode */
      var arrows = [];
      [0.3, 1.1, 1.9].forEach(function (k) {
        var p = pts[Math.floor(k * 13) % pts.length];
        arrows.push({ p: p, ln: S("line", { x1: p.x, y1: p.y, x2: p.x, y2: p.y, stroke: C.teal, "stroke-width": 1.8, opacity: 0 }, g) });
      });
      /* joint cube at mode + offset arrow */
      var cube = S("rect", { x: cx - 7, y: cy + 12 - 7, width: 14, height: 14, fill: C.teal, opacity: 0 }, g);
      TX(g, cx + 18, cy + 34, "joint proposal (after ζ_c offset)", { "font-size": 13, fill: C.teal });
      /* right panel: confidence */
      var rg = S("g", {}, g);
      box(rg, 640, 152, 260, 58, C.violet, "", 14);
      TX(rg, 770, 176, "seeds: P(c|I,x) > λ_c", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(rg, 770, 197, "λ_c = 0.14 (grid search, 5000 images)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      arrow(rg, 770, 212, 770, 232, C.dim);
      box(rg, 640, 236, 260, 58, C.blue, "", 14);
      TX(rg, 770, 260, "climb Gaussian kernels (Eq. 7)", { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(rg, 770, 281, "b_c = 0.065 m — many modes (multi-person)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      arrow(rg, 770, 296, 770, 316, C.dim);
      box(rg, 640, 320, 260, 58, C.teal, "", 14);
      TX(rg, 770, 344, "confidence = Σ weights at mode", { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(rg, 770, 365, "gates unseen poses (Fig. 5 failures)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "mean bandwidth (m)" },
        { x: 500, c: C.violet, label: "seed threshold λ_c" },
        { x: 760, c: C.teal, label: "z-offset ζ_c (m)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          dots.forEach(function (d, k) { d.setAttribute("opacity", clamp(e * 4 - k * 0.03, 0, 1)); });
          rings.forEach(function (r, k) { r.setAttribute("opacity", clamp(e * 3 - 1.4 - k * 0.2, 0, 0.8)); });
          arrows.forEach(function (a, k) {
            var pe = clamp(e * 3 - 1.8 - k * 0.2, 0, 1);
            a.ln.setAttribute("opacity", pe > 0 ? 0.9 : 0);
            a.ln.setAttribute("x2", lerp(a.p.x, cx, pe));
            a.ln.setAttribute("y2", lerp(a.p.y, cy, pe));
          });
          cube.setAttribute("opacity", clamp(e * 3 - 2.5, 0, 1));
          ctr.set(["0.065", "0.14", "0.039"]);
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Per-frame pose without motion models: 0.914 joint mAP on real data, nearly the 0.984 ideal-part ceiling.",
    "Beats nearest-neighbour matching and Ganapathi et al.'s tracker — CVPR 2021 Longuet-Higgins Prize",
    function (g) {
      TX(g, 60, 122, "Joint mAP (proposals within 0.1 m of ground truth)", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var bars = [
        { l: "synthetic holdout", v: 0.731, c: C.blue },
        { l: "real, inferred parts", v: 0.914, c: C.teal },
        { l: "real, GT parts (ceiling)", v: 0.984, c: C.dim }
      ];
      var x0 = 110, bw = 110, gap = 70, base = 420, maxH = 240;
      var rs = [], vals = [];
      bars.forEach(function (b, k) {
        var x = x0 + k * (bw + gap);
        rs.push(S("rect", { x: x, y: base, width: bw, height: 0, rx: 4, fill: b.c, opacity: 0.92 }, g));
        vals.push(TX(g, x + bw / 2, base - 10, "", { "font-size": 19, fill: b.c, "text-anchor": "middle", "font-weight": 800 }));
        TX(g, x + bw / 2, base + 24, b.l, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      });
      S("line", { x1: 80, y1: base, x2: 640, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      /* right: context bullets */
      var notes = [
        "200 fps on Xbox 360 GPU",
        "10× faster than prior trackers",
        "no motion model — still wins",
        "31 parts · 100k poses · 15 meshes",
        "CVPR 2021 Longuet-Higgins Prize"
      ];
      var ns = notes.map(function (n, k) {
        return TX(g, 650, 160 + k * 40, n, { "font-size": 13.5, fill: k === 4 ? C.orange : C.sub });
      });
      var strip = TX(g, 480, 474, "0.731 synthetic · 0.914 real · 0.984 ceiling · 200 fps (<5 ms per frame)",
        { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      return {
        update: function (t) {
          var e = ease(t);
          rs.forEach(function (r, k) {
            var h = bars[k].v * maxH * clamp(e * 3.4 - k * 0.5, 0, 1);
            r.setAttribute("height", h);
            r.setAttribute("y", base - h);
            vals[k].textContent = bars[k].v.toFixed(3);
            vals[k].setAttribute("y", base - h - 10);
            vals[k].setAttribute("opacity", clamp(e * 3.4 - k * 0.5 - 0.6, 0, 1));
          });
          ns.forEach(function (n, k) { n.setAttribute("opacity", clamp(e * 3 - k * 0.5, 0, 1)); });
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
    TX(svg, 40, 54, "DepthFrames: real-time pose from depth", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Shotton et al., CVPR 2011 — depth comparison features + a random forest give 31 body parts and 3D joints per frame.",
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