/* dtam-iccv2011 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/fast-corner-eccv2006.js.
 * Usage: <script src="assets/anim/dtam-iccv2011.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowMarker(g, id, color) {
    var defs = S("defs", null, g);
    var mk = S("marker", { id: id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: color }, mk);
  }

  /* ============ scene 1 — sparse vs dense ============ */
  step("In 2011, real-time SLAM meant ~1000 sparse point features (PTAM, right frame dots). Under blur, fast rotation or occlusion they vanish and tracking dies. DTAM answers with nearly 300 x 10^3 depth points per keyframe — every pixel of the image is a map point (Figure 3).",
    "Same frame: ~1,000 features for PTAM vs nearly 300 x 10^3 depth points for DTAM (Figure 3)",
    function (g) {
      /* sparse frame — left */
      TX(g, 80, 128, "sparse: PTAM features", { "font-size": 15, "font-weight": 700, fill: C.red });
      S("rect", { x: 80, y: 150, width: 240, height: 170, rx: 8, fill: "#1a222c", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 92, 240, "scene", { "font-size": 13, fill: C.dim });
      var sp = [[120, 180], [170, 200], [230, 175], [280, 230], [140, 270], [210, 285], [300, 290], [110, 215], [255, 260], [185, 300], [320, 195], [150, 240]];
      var spD = [], i;
      for (i = 0; i < sp.length; i++) {
        spD.push(S("circle", { cx: sp[i][0], cy: sp[i][1], r: 4, fill: C.red, opacity: 0 }, g));
      }
      /* dense frame — right */
      TX(g, 560, 128, "dense: DTAM keyframe", { "font-size": 15, "font-weight": 700, fill: C.teal });
      S("rect", { x: 560, y: 150, width: 240, height: 170, rx: 8, fill: "#1a222c", stroke: C.grey, "stroke-width": 1.5 }, g);
      var dense = [], r, c2;
      for (r = 0; r < 10; r++) {
        for (c2 = 0; c2 < 14; c2++) {
          dense.push(S("rect", {
            x: 572 + c2 * 16.2, y: 162 + r * 15, width: 7, height: 7, rx: 1,
            fill: C.teal, opacity: 0
          }, g));
        }
      }
      TX(g, 400, 235, "same frame", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      arrowMarker(g, "arrS1", C.dim);
      S("line", { x1: 332, y1: 200, x2: 378, y2: 200, stroke: C.dim, "stroke-width": 1.5, "marker-end": "url(#arrS1)" }, g);
      S("line", { x1: 548, y1: 200, x2: 502, y2: 200, stroke: C.dim, "stroke-width": 1.5, "marker-end": "url(#arrS1)" }, g);
      var note = TX(g, 80, 356, "Blur and occlusion kill sparse features; a dense model predicts every pixel — including occluded back faces.", { "font-size": 14, fill: C.orange, opacity: 0 });
      var note2 = TX(g, 80, 378, "That is what makes tracking survive rapid motion (Figure 9).", { "font-size": 14, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "point features, PTAM (Figure 3)" },
        { x: 480, c: C.teal, label: "depth points, DTAM keyframe" },
        { x: 780, c: C.orange, label: "× more evidence per keyframe" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < spD.length; k++) spD[k].setAttribute("opacity", clamp(t * 3 - k * 0.08, 0, 1));
          for (var j = 0; j < dense.length; j++) dense[j].setAttribute("opacity", 0.85 * clamp(t * 3 - j * 0.012, 0, 1));
          var o = clamp(t * 3 - 1.6, 0, 1);
          note.setAttribute("opacity", o); note2.setAttribute("opacity", o);
          ctr.set([String(Math.round(1000 * ease(clamp(t * 3, 0, 1)))), "~" + Math.round(300 * ease(clamp(t * 3 - 0.8, 0, 1))) + " x 10^3", "≈" + Math.round(300 * ease(clamp(t * 3 - 1.6, 0, 1))) ]);
        }
      };
    });

  /* ============ scene 2 — keyframe + cost volume ============ */
  step("A keyframe is a reference image I_r with pose T_rw and an inverse-depth map ξ_r. Each pixel's depth ray is projected into tens to hundreds of overlapping frames m ∈ I(r) and scored at S sampled inverse depths — that is the cost volume C_r (Figure 1).",
    "Keyframe = image + pose + inverse depth map; volumes pool many frames (Figure 1)",
    function (g) {
      arrowMarker(g, "arrS2", C.dim);
      /* keyframe card — left */
      S("rect", { x: 70, y: 150, width: 190, height: 130, rx: 8, fill: "#1a222c", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 165, 178, "keyframe r", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 165, 206, "image  I_r", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 165, 228, "pose  T_rw", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 165, 250, "inverse depth  ξ_r", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      /* rays from pixel to frames — middle */
      var px = 268, py = 215;
      S("circle", { cx: px, cy: py, r: 4, fill: C.orange }, g);
      TX(g, px + 8, py - 8, "u", { "font-size": 13, fill: C.orange });
      var frames = [[420, 140], [440, 175], [460, 210], [480, 245]];
      var rays = [], i;
      for (i = 0; i < frames.length; i++) {
        S("rect", { x: frames[i][0], y: frames[i][1], width: 90, height: 62, rx: 5, fill: "#161e27", stroke: C.grey, "stroke-width": 1 }, g);
        rays.push(S("line", { x1: px, y1: py, x2: frames[i][0] + 45, y2: frames[i][1] + 31, stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      }
      TX(g, 420, 128, "m ∈ I(r): tens to hundreds of", { "font-size": 13, fill: C.dim });
      TX(g, 420, 344, "overlapping narrow-baseline frames", { "font-size": 13, fill: C.dim });
      /* cost volume grid — right */
      TX(g, 640, 128, "cost volume  C_r  (one pixel's row in red)", { "font-size": 14, fill: C.dim });
      var cells = [], gr, gc;
      for (gr = 0; gr < 5; gr++) {
        for (gc = 0; gc < 9; gc++) {
          var hot = (gr === 2);
          cells.push(S("rect", {
            x: 640 + gc * 28, y: 150 + gr * 26, width: 26, height: 24, rx: 3,
            fill: hot ? C.red : "#22303d", opacity: 0
          }, g));
        }
      }
      TX(g, 640, 306, "M × N pixels  ×  S = 32 depth samples", { "font-size": 14, fill: C.sub });
      TX(g, 640, 328, "C_r(u, d): cost at pixel u, inverse depth d", { "font-size": 13, fill: C.dim });
      TX(g, 640, 350, "back-projection: x = (1/d) K⁻¹ ū", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "pixels in the reference image" },
        { x: 480, c: C.orange, label: "inverse-depth samples S" },
        { x: 780, c: C.teal, label: "frames pooled per volume" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < rays.length; k++) rays[k].setAttribute("opacity", clamp(t * 3 - k * 0.4, 0, 0.9));
          for (var j = 0; j < cells.length; j++) cells[j].setAttribute("opacity", 0.9 * clamp(t * 3 - j * 0.02, 0, 1));
          ctr.set(["M × N", String(Math.round(32 * ease(clamp(t * 3 - 0.6, 0, 1)))), "10 – 100+"]);
        }
      };
    });

  /* ============ scene 3 — photometric voting ============ */
  step("Each frame votes per pixel: warp the reference patch to the sampled depth, take the L1 photometric error (Huber-robustified, Eq. 4), average over all frames (Eq. 2). One vote can lie; hundreds cannot — occlusions become outliers, and the row's minimum is the depth (Figure 1).",
    "Average L1 photometric error over many frames: the row minimum is the true depth",
    function (g) {
      arrowMarker(g, "arrS3", C.dim);
      /* cost curve plot: x = d samples, y = cost */
      var x0 = 110, x1 = 560, y0 = 360, yTop = 150;
      S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.grey, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: yTop, stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 335, 404, "inverse depth d  (sampled)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 62, 250, "cost C(u,d)", { "font-size": 14, fill: C.sub, transform: "rotate(-90 62 250)", "text-anchor": "middle" });
      TX(g, 150, y0 + 24, "0.25", { "font-size": 13, fill: C.dim });
      TX(g, 335, y0 + 24, "0.5", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(g, 500, y0 + 24, "0.75", { "font-size": 13, fill: C.dim });
      /* curve: high at 0.25, dip at 0.5, high at 0.75 */
      var pts = [[150, 200], [220, 215], [280, 300], [335, 345], [390, 290], [450, 210], [510, 195]];
      var curve = S("polyline", {
        points: pts.map(function (p) { return p.join(","); }).join(" "),
        fill: "none", stroke: C.red, "stroke-width": 2.5, opacity: 0.9
      }, g);
      var minDot = S("circle", { cx: 335, cy: 345, r: 7, fill: C.teal, opacity: 0 }, g);
      var minTx = TX(g, 340, 326, "d* — the keyframe's depth", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      /* frame votes on the right */
      TX(g, 640, 150, "votes averaged per pixel", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var votes = [
        { y: 180, txt: "frame 1:  ρ(0.5) = 0.2   ρ(0.25) = 12", c: C.teal },
        { y: 208, txt: "frame 2:  ρ(0.5) = 0.1   ρ(0.25) = 11", c: C.teal },
        { y: 236, txt: "frame 3:  ρ(0.5) = 0.3   ρ(0.25) = 13", c: C.teal }
      ];
      var vEls = [], i;
      for (i = 0; i < votes.length; i++) vEls.push(TX(g, 640, votes[i].y, votes[i].txt, { "font-size": 14, fill: votes[i].c, opacity: 0 }));
      var n1 = TX(g, 640, 274, "average over ALL m ∈ I(r) frames", { "font-size": 14, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 640, 302, "occluded pixels vote wrongly in some", { "font-size": 13, fill: C.dim, opacity: 0 });
      var n3 = TX(g, 640, 322, "frames → outliers L1 averaging ignores", { "font-size": 13, fill: C.dim, opacity: 0 });
      var n4 = TX(g, 640, 356, "Eq. 3: C_r(u) = mean_m [ ρ(I_r(u) − I_m(warp)) ]", { "font-size": 13, fill: C.purple, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "cost at the wrong depth" },
        { x: 480, c: C.teal, label: "cost at the true depth" },
        { x: 780, c: C.orange, label: "frames voting (tens–hundreds)" }
      ]);
      return {
        update: function (t) {
          var f = ease(clamp(t * 3, 0, 1));
          var n = Math.max(2, Math.round(pts.length * f));
          curve.setAttribute("points", pts.slice(0, n).map(function (p) { return p.join(","); }).join(" "));
          minDot.setAttribute("opacity", clamp(t * 3 - 1, 0, 1));
          minTx.setAttribute("opacity", clamp(t * 3 - 1.1, 0, 1));
          for (var k = 0; k < vEls.length; k++) vEls[k].setAttribute("opacity", clamp(t * 3 - k * 0.5, 0, 1));
          var o = clamp(t * 3 - 1.6, 0, 1);
          n1.setAttribute("opacity", o); n2.setAttribute("opacity", o); n3.setAttribute("opacity", o);
          n4.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
          ctr.set(["12+", "0.2", String(Math.round(100 * ease(clamp(t * 3 - 1.2, 0, 1)))) + "+"]);
        }
      };
    });

  /* ============ scene 4 — shrinking search window ============ */
  step("Why is 'exhaustive' search affordable? Maintain each row's min/max cost: Eq. (15) bounds the feasible region, and the coupling parabola Q(u) (blue) narrows as θ anneals, so the window of samples actually tested collapses onto the minimum (Figure 4, n = 4 → 60).",
    "Shrinking row bounds + coupling parabola keep exhaustive search globally optimal (Figure 4)",
    function (g) {
      /* plot: data energy valley (red), narrowing parabola (blue), shrinking window */
      var x0 = 100, x1 = 620, y0 = 360, yTop = 150;
      var cxm = 400, half = 240;
      S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.grey, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: yTop, stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 360, 392, "inverse depth samples along the row", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      /* data energy C(u): red curve with minimum at cxm, slightly asymmetric */
      var dpts = [], i;
      for (i = 0; i <= 60; i++) {
        var x = x0 + (x1 - x0) * i / 60;
        var u = (x - cxm) / half;
        var y = y0 - 24 - 110 * (1 - Math.exp(-u * u * 3)) * (1 + 0.15 * u);
        dpts.push([x, y]);
      }
      S("polyline", { points: dpts.map(function (p) { return p.join(","); }).join(" "), fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0.85 }, g);
      TX(g, x1 - 4, y0 - 120, "C(u): data energy", { "font-size": 13, fill: C.red, "text-anchor": "end" });
      /* coupling parabola Q(u): blue, narrowing with t */
      var qline = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0.9 }, g);
      /* shaded excluded region + window edges */
      var shadeL = S("rect", { x: x0, y: yTop - 10, width: 0, height: y0 - yTop + 10, fill: C.grey, opacity: 0.35 }, g);
      var shadeR = S("rect", { x: x1, y: yTop - 10, width: 0, height: y0 - yTop + 10, fill: C.grey, opacity: 0.35 }, g);
      var eL = S("line", { x1: x0, y1: yTop - 10, x2: x0, y2: y0, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      var eR = S("line", { x1: x1, y1: yTop - 10, x2: x1, y2: y0, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      var winTx = TX(g, cxm, yTop - 16, "search window", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g, 640, 160, "each iteration n:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var l1 = TX(g, 640, 190, "θ large → wide window,", { "font-size": 14, fill: C.sub, opacity: 0 });
      var l2 = TX(g, 640, 212, "many samples tested (n = 4)", { "font-size": 14, fill: C.sub, opacity: 0 });
      var l3 = TX(g, 640, 244, "θ small → parabola tight,", { "font-size": 14, fill: C.sub, opacity: 0 });
      var l4 = TX(g, 640, 266, "window collapses (n = 60)", { "font-size": 14, fill: C.sub, opacity: 0 });
      var l5 = TX(g, 640, 306, "Radius: Eq. (17),", { "font-size": 13, fill: C.purple, opacity: 0 });
      var l6 = TX(g, 640, 326, "r = √(2θnλ(Cmax−Cmin))", { "font-size": 14, fill: C.purple, opacity: 0 });
      var l7 = TX(g, 640, 356, "Newton step then adds", { "font-size": 13, fill: C.dim, opacity: 0 });
      var l8 = TX(g, 640, 376, "sub-sample depth accuracy", { "font-size": 13, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "window half-width (arbitrary units)" },
        { x: 480, c: C.blue, label: "optimisation iteration n" },
        { x: 780, c: C.orange, label: "samples tested per pixel" }
      ]);
      return {
        update: function (t) {
          var f = ease(t);
          var w = half * (1 - 0.85 * f);           /* window half-width shrinks */
          eL.setAttribute("x1", cxm - w); eL.setAttribute("x2", cxm - w);
          eR.setAttribute("x1", cxm + w); eR.setAttribute("x2", cxm + w);
          shadeL.setAttribute("width", Math.max(0, (cxm - w) - x0));
          shadeR.setAttribute("x", cxm + w);
          shadeR.setAttribute("width", Math.max(0, x1 - (cxm + w)));
          winTx.setAttribute("x", cxm);
          /* parabola through the window */
          var qpts = [], j;
          for (j = 0; j <= 40; j++) {
            var qx = cxm - w + 2 * w * j / 40;
            var qu = (qx - cxm) / Math.max(w, 1);
            var qy = y0 - 16 - 240 * (1 - qu * qu) * (0.35 + 0.65 * f);
            qpts.push([qx, clamp(qy, yTop + 8, y0 - 4)]);
          }
          qline.setAttribute("points", qpts.map(function (p) { return p.join(","); }).join(" "));
          var o1 = clamp(t * 3, 0, 1), o2 = clamp(t * 3 - 1, 0, 1), o3 = clamp(t * 3 - 2, 0, 1);
          l1.setAttribute("opacity", o1); l2.setAttribute("opacity", o1);
          l3.setAttribute("opacity", o2); l4.setAttribute("opacity", o2);
          l5.setAttribute("opacity", o2); l6.setAttribute("opacity", o3);
          l7.setAttribute("opacity", o3); l8.setAttribute("opacity", o3);
          ctr.set([String(Math.round(240 * (1 - 0.85 * f))), String(4 + Math.round(56 * f)), String(Math.round(32 * (1 - 0.85 * f)) + 1)]);
        }
      };
    });

  /* ============ scene 5 — dense tracking, robust ============ */
  step("Tracking aligns the whole image against a synthetic view of the dense model (Eqs. 19–21): first rotation-only odometry between similar-blurred frames (blur-robust, avoids local minima — Figure 6), then 6DOF. Unmodelled pixels — hand, monitor, shadow — are thresholded out with a ramp (Figure 7).",
    "Rotation-first, then 6DOF alignment; ramped threshold rejects intruders (Figures 6-7)",
    function (g) {
      arrowMarker(g, "arrS5", C.dim);
      /* stage chips across the top */
      var chips = [
        { x: 70, t1: "1. rotation-only", t2: "similar blur → stable", col: C.blue },
        { x: 300, t1: "2. 6DOF whole-image", t2: "Gauss-Newton, Eqs. 19-21", col: C.purple },
        { x: 545, t1: "3. robust ramp", t2: "drop pixels over threshold", col: C.orange }
      ];
      var chipEls = [], i;
      for (i = 0; i < chips.length; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: chips[i].x, y: 120, width: 205, height: 52, rx: 10, fill: "#1a222c", stroke: chips[i].col, "stroke-width": 1.5 }, cg);
        TX(cg, chips[i].x + 102, 142, chips[i].t1, { "font-size": 15, "font-weight": 700, fill: chips[i].col, "text-anchor": "middle" });
        TX(cg, chips[i].x + 102, 162, chips[i].t2, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        chipEls.push(cg);
        if (i < 2) S("line", { x1: chips[i].x + 207, y1: 146, x2: chips[i + 1].x - 12, y2: 146, stroke: C.dim, "stroke-width": 1.5, "marker-end": "url(#arrS5)" }, cg);
      }
      /* live frame with model surface (green), hand (yellow), outside (blue) — Figure 7 style */
      TX(g, 70, 208, "live frame vs model prediction", { "font-size": 15, "font-weight": 700, fill: C.ink });
      S("rect", { x: 70, y: 220, width: 380, height: 160, rx: 8, fill: "#141b22", stroke: C.grey, "stroke-width": 1.5 }, g);
      /* green: model surface in view */
      var used = [], r2, c3;
      for (r2 = 0; r2 < 7; r2++) {
        for (c3 = 0; c3 < 16; c3++) {
          var x = 82 + c3 * 22.6, y = 230 + r2 * 21;
          if (x > 430) continue;
          var inHand = (x > 240 && x < 330 && y > 250 && y < 340);
          var outPred = (x < 110 && y > 320);
          used.push(S("rect", {
            x: x, y: y, width: 15, height: 15, rx: 2, opacity: 0,
            fill: inHand ? C.orange : (outPred ? C.blue : C.teal)
          }, g));
        }
      }
      /* hand blob outline */
      var hand = S("ellipse", { cx: 285, cy: 295, rx: 48, ry: 40, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 4", opacity: 0 }, g);
      var handTx = TX(g, 285, 400, "unmodelled hand", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      /* legend */
      var legY = 240;
      S("rect", { x: 500, y: legY, width: 15, height: 15, rx: 2, fill: C.teal }, g);
      var g1 = TX(g, 524, legY + 13, "used for alignment (green)", { "font-size": 14, fill: C.sub });
      S("rect", { x: 500, y: legY + 34, width: 15, height: 15, rx: 2, fill: C.orange }, g);
      var g2 = TX(g, 524, legY + 47, "rejected: hand / monitor / shadow", { "font-size": 14, fill: C.sub, opacity: 0 });
      S("rect", { x: 500, y: legY + 68, width: 15, height: 15, rx: 2, fill: C.blue }, g);
      var g3 = TX(g, 524, legY + 81, "outside the prediction (back faces)", { "font-size": 14, fill: C.sub, opacity: 0 });
      var ramp = TX(g, 500, legY + 112, "Threshold ramps down as the pyramid", { "font-size": 13, fill: C.dim, opacity: 0 });
      var ramp2 = TX(g, 500, legY + 132, "refines — intruders cannot drag the pose.", { "font-size": 13, fill: C.dim, opacity: 0 });
      var res = TX(g, 500, 396, "Virtual car stays rigidly world-fixed (Figure 7).", { "font-size": 14, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "pixels driving alignment — dense" },
        { x: 480, c: C.orange, label: "intruders that dragged the pose" },
        { x: 780, c: C.purple, label: "tracking rate of the Figure 9 rig" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < chipEls.length; k++) chipEls[k].setAttribute("opacity", clamp(t * 3 - k * 0.5, 0, 1));
          for (var j = 0; j < used.length; j++) used[j].setAttribute("opacity", 0.9 * clamp(t * 3 - j * 0.015, 0, 1));
          hand.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1));
          handTx.setAttribute("opacity", clamp(t * 3 - 1.3, 0, 1));
          g2.setAttribute("opacity", clamp(t * 3 - 1.4, 0, 1));
          g3.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1));
          ramp.setAttribute("opacity", clamp(t * 3 - 1.8, 0, 1));
          ramp2.setAttribute("opacity", clamp(t * 3 - 1.9, 0, 1));
          res.setAttribute("opacity", clamp(t * 3 - 2.1, 0, 1));
          ctr.set(["all", "0", "30 Hz"]);
        }
      };
    });

  /* ============ scene 6 — headline: Figure 9 ============ */
  step("The headline (Figure 9): a high-acceleration back-and-forth trajectory close to a cup. PTAM (red) diverges — green bands mark the frames it lost tracking and relocalised. DTAM (blue), with its relocaliser disabled, tracks continuously and estimates visibly smoother motion. ICCV awarded the 2021 Helmholtz Prize.",
    "Figure 9: DTAM (blue) never loses tracking — ICCV 2021 Helmholtz Prize",
    function (g) {
      /* velocity plot */
      var x0 = 100, x1 = 620, yMid = 250, yTop = 150, yBot = 350;
      S("line", { x1: x0, y1: yMid, x2: x1, y2: yMid, stroke: C.grey, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: yTop, x2: x0, y2: yBot, stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 360, 384, "trajectory time →", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 52, 250, "linear velocity", { "font-size": 14, fill: C.sub, transform: "rotate(-90 52 250)", "text-anchor": "middle" });
      /* green lost-tracking bands (PTAM relocalisations) */
      var bands = [[240, 275], [430, 470], [540, 565]];
      var bandEls = [], i;
      for (i = 0; i < bands.length; i++) {
        bandEls.push(S("rect", { x: bands[i][0], y: yTop, width: bands[i][1] - bands[i][0], height: yBot - yTop, fill: C.teal, opacity: 0 }, g));
      }
      /* DTAM: smooth sinusoid-ish; PTAM: same shape + noise, diverging after first band */
      function ptX(k) { return x0 + 10 + (x1 - x0 - 20) * k / 100; }
      var dPts = [], pPts = [], k;
      for (k = 0; k <= 100; k++) {
        var s = Math.sin(k * 0.16) * 60 + Math.sin(k * 0.05) * 25;
        dPts.push([ptX(k), yMid - s]);
        var noise = Math.sin(k * 2.7) * 8 + Math.sin(k * 5.1) * 6;
        var grow = k > 70 ? (k - 70) * 1.4 : 0;
        var sp = s * (k > 70 ? 1 + grow / 60 : 1) + noise * (k > 70 ? 2.2 : 1);
        pPts.push([ptX(k), clamp(yMid - sp, yTop - 4, yBot + 4)]);
      }
      var dLine = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      var pLine = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      /* legend */
      S("line", { x1: 650, y1: 170, x2: 690, y2: 170, stroke: C.blue, "stroke-width": 2.5 }, g);
      TX(g, 700, 175, "DTAM — continuous, smooth", { "font-size": 14, fill: C.blue });
      S("line", { x1: 650, y1: 200, x2: 690, y2: 200, stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 700, 205, "PTAM — diverges on fast motion", { "font-size": 14, fill: C.red });
      S("rect", { x: 650, y: 225, width: 40, height: 16, fill: C.teal, opacity: 0.5 }, g);
      TX(g, 700, 238, "PTAM lost → relocalised", { "font-size": 14, fill: C.sub });
      var n1 = TX(g, 650, 276, "DTAM's own relocaliser was", { "font-size": 13, fill: C.dim, opacity: 0 });
      var n2 = TX(g, 650, 296, "deliberately disabled here.", { "font-size": 13, fill: C.dim, opacity: 0 });
      var prize = TX(g, 650, 340, "ICCV 2021 Helmholtz Prize", { "font-size": 17, "font-weight": 800, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "tracking losses: DTAM" },
        { x: 480, c: C.red, label: "relocalisations: PTAM" },
        { x: 780, c: C.orange, label: "rig: Flea2 30 Hz, GTX 480 + i7" }
      ]);
      return {
        update: function (t) {
          var f = ease(clamp(t * 2, 0, 1));
          var nD = Math.max(2, Math.round(101 * f));
          dLine.setAttribute("points", dPts.slice(0, nD).map(function (p) { return p.join(","); }).join(" "));
          pLine.setAttribute("points", pPts.slice(0, nD).map(function (p) { return p.join(","); }).join(" "));
          for (var i = 0; i < bandEls.length; i++) bandEls[i].setAttribute("opacity", 0.45 * clamp(t * 2 - 0.6 - i * 0.15, 0, 1));
          var o = clamp(t * 2 - 1, 0, 1);
          n1.setAttribute("opacity", o); n2.setAttribute("opacity", o);
          prize.setAttribute("opacity", clamp(t * 2 - 1.4, 0, 1));
          ctr.set(["0", String(Math.round(3 * ease(clamp(t * 2 - 0.8, 0, 1)))) , "30 Hz"]);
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
    TX(svg, 40, 54, "DTAM: Dense Tracking and Mapping in Real-Time", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Newcombe, Lovegrove & Davison, ICCV 2011 — Helmholtz Prize 2021: every pixel maps and tracks", { "font-size": 17, fill: C.sub });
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