/* PaperAward animation — Poisoning Attacks against Support Vector Machines (ICML 2012), id: poisoning-svm-icml2012
   Engine: vanilla JS + inline SVG, no libraries. 7 scenes. */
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
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2 - 10, y2: y2, stroke: col || C.sub, "stroke-width": 2 }, ag);
    S("path", { d: "M " + (x2 - 12) + " " + (y2 - 6) + " L " + x2 + " " + y2 + " L " + (x2 - 12) + " " + (y2 + 6) + " Z", fill: col || C.sub }, ag);
    return ag;
  }
  function rnd(i) { var x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); }

  /* scatter helper: two Gaussian classes at mu = [-1.5, 0] and [1.5, 0], sigma = 0.6 */
  function gaussScatter(g, px, py, rad, cols, n, seed) {
    var out = [];
    for (var side = -1; side <= 1; side += 2) {
      for (var i = 0; i < n; i++) {
        var r = seed + side * 37 + i * 13;
        var gx = (rnd(r) + rnd(r + 1) + rnd(r + 2) - 1.5) * 1.6;
        var gy = (rnd(r + 3) + rnd(r + 4) + rnd(r + 5) - 1.5) * 1.6;
        out.push(S("circle", {
          cx: px(side * 1.5 + gx * 0.6), cy: py(gy * 0.6), r: rad, fill: cols[side > 0 ? 1 : 0], opacity: 0
        }, g));
      }
    }
    return out;
  }

  /* Scene 1 — the setup: 2D Gaussians and a clean linear SVM */
  step("Setup: two Gaussian classes at μ± = [±1.5, 0], σ = 0.6I — a clean linear SVM separates them… until one crafted point is injected.",
    "§3.1: 25 training / 500 validation points per class, linear kernel, C = 1, bounding box [−5, 5]².",
    function (g) {
      TX(g, 40, 128, "A clean SVM on 2D Gaussians", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var PX = function (x) { return 90 + (x + 5) * 30; };
      var PY = function (y) { return 300 - y * 45; };
      S("rect", { x: PX(-5), y: PY(3), width: 300, height: 270, rx: 8, fill: "#10161d", stroke: C.line }, g);
      var pts = gaussScatter(g, PX, PY, 4, [C.teal, C.blue], 9, 3);
      var bnd = S("line", { x1: PX(0), y1: PY(2.8), x2: PX(0), y2: PY(2.8), stroke: C.ink, "stroke-width": 3 }, g);
      var m1 = S("line", { x1: PX(-0.65), y1: PY(2.4), x2: PX(-0.65), y2: PY(-2.4), stroke: C.dim, "stroke-dasharray": "4 5", opacity: 0 }, g);
      var m2 = S("line", { x1: PX(0.65), y1: PY(2.4), x2: PX(0.65), y2: PY(-2.4), stroke: C.dim, "stroke-dasharray": "4 5", opacity: 0 }, g);
      var sv = [];
      for (var i = 0; i < pts.length; i++) {
        var cx = +pts[i].getAttribute("cx");
        if (Math.abs(cx - PX(0)) < 45) sv.push(S("circle", { cx: cx, cy: +pts[i].getAttribute("cy"), r: 8, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g));
      }
      TX(g, 470, 180, "Class A  (teal)   μ = [−1.5, 0]", { "font-size": 16, fill: C.teal });
      TX(g, 470, 210, "Class B  (blue)    μ = [+1.5, 0]", { "font-size": 16, fill: C.blue });
      TX(g, 470, 250, "Covariance 0.6·I  →  classes barely overlap.", { "font-size": 15, fill: C.sub });
      TX(g, 470, 278, "Solid line: decision boundary.  Dashed: margin.", { "font-size": 14, fill: C.dim });
      TX(g, 470, 306, "Orange rings: support vectors.", { "font-size": 14, fill: C.orange });
      var note = TX(g, 40, 440, "The attacker cannot touch test data — but she CAN inject a few points into the training set. The SVM re-trains on them.", { "font-size": 15, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < pts.length; i++) pts[i].setAttribute("opacity", ease(clamp(t / 0.35, 0, 1)) * 0.9);
          var e = ease(clamp((t - 0.3) / 0.3, 0, 1));
          bnd.setAttribute("y2", PY(2.8) + (PY(-2.8) - PY(2.8)) * e);
          m1.setAttribute("opacity", e); m2.setAttribute("opacity", e);
          for (var j = 0; j < sv.length; j++) sv[j].setAttribute("opacity", t > 0.6 ? 0.9 : 0);
          note.setAttribute("opacity", t > 0.75 ? 1 : 0);
        }
      };
    });

  /* Scene 2 — Algorithm 1: the attack loop */
  step("The attack: clone an attacked-class point, flip its label, then walk it uphill on the validation hinge loss — re-solving the SVM every step.",
    "Algorithm 1: incremental SVM keeps the solution optimal; fixed small step t; stop when the gain falls below ε.",
    function (g) {
      TX(g, 40, 128, "Algorithm 1 — one loop, five moves", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var boxes = [
        { x: 60, t: "1. Clone", s: "copy an attacked-class point x_c" },
        { x: 230, t: "2. Flip label", s: "attach the wrong class label y_c" },
        { x: 400, t: "3. Re-solve", s: "incremental SVM re-solve, KKT-optimal" },
        { x: 570, t: "4. Ascent step", s: "move x_c along the hinge-loss gradient" },
        { x: 740, t: "5. Repeat", s: "until the gain drops below ε (or a bounding box)" }
      ];
      var bs = [];
      for (var i = 0; i < boxes.length; i++) {
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: boxes[i].x, y: 160, width: 155, height: 84, rx: 10, fill: "#131c26", stroke: i === 4 ? C.orange : C.blue }, bg);
        TX(bg, boxes[i].x + 12, 188, boxes[i].t, { "font-size": 15, "font-weight": 700, fill: C.ink });
        var words = boxes[i].s.split(" ");
        TX(bg, boxes[i].x + 12, 210, words.slice(0, 3).join(" "), { "font-size": 12, fill: C.sub });
        TX(bg, boxes[i].x + 12, 226, words.slice(3).join(" "), { "font-size": 12, fill: C.sub });
        bs.push(bg);
        if (i < 4) arrow(g, boxes[i].x + 158, 202, boxes[i + 1].x - 4, 202, C.dim);
      }
      /* mini plot: attack point walks toward the boundary while it tilts */
      var PX = function (x) { return 130 + (x + 5) * 26; };
      var PY = function (y) { return 420 - y * 26; };
      S("rect", { x: PX(-5), y: PY(2.6), width: 260, height: 135, rx: 8, fill: "#10161d", stroke: C.line }, g);
      var pts2 = gaussScatter(g, PX, PY, 3, [C.teal, C.blue], 5, 11);
      var bnd = S("line", { x1: PX(0), y1: PY(2.4), x2: PX(0), y2: PY(-2.4), stroke: C.ink, "stroke-width": 2.5 }, g);
      var ap = S("circle", { cx: PX(3.6), cy: PY(2.0), r: 6, fill: C.red, stroke: "#fff", "stroke-width": 1.5, opacity: 0 }, g);
      var tr = S("path", { d: "", stroke: C.red, "stroke-width": 2, fill: "none", "stroke-dasharray": "3 4", opacity: 0 }, g);
      TX(g, 430, 320, "Iteration 1 → k:  the point drifts from a clean-looking 7-", { "font-size": 14, fill: C.sub });
      TX(g, 430, 342, "toward the attacking class, the boundary tilts with it,", { "font-size": 14, fill: C.sub });
      TX(g, 430, 364, "and validation error climbs.  Gradient of the loss w.r.t. the", { "font-size": 14, fill: C.sub });
      TX(g, 430, 386, "point:  ∂L/∂u  — Eq. (10), kernelized via kernel derivatives.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < bs.length; i++) bs[i].setAttribute("opacity", ease(clamp((t - i * 0.13) / 0.12, 0, 1)));
          for (var p = 0; p < pts2.length; p++) pts2[p].setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)) * 0.9);
          var e = ease(clamp((t - 0.5) / 0.45, 0, 1));
          ap.setAttribute("opacity", t > 0.45 ? 1 : 0);
          ap.setAttribute("cx", PX(3.6 - 3.0 * e));
          ap.setAttribute("cy", PY(2.0 - 0.9 * e));
          tr.setAttribute("opacity", t > 0.45 ? 0.8 : 0);
          tr.setAttribute("d", "M " + PX(3.6) + " " + PY(2.0) + " Q " + PX(1.6) + " " + PY(1.7) + " " + ap.getAttribute("cx") + " " + ap.getAttribute("cy"));
          bnd.setAttribute("x1", PX(-0.5 * e)); bnd.setAttribute("x2", PX(-0.5 * e));
        }
      };
    });

  /* Scene 3 — why it works: KKT makes the response predictable */
  step("Why the attacker can aim: the KKT conditions fix the SVM's response — move one point and every validation margin g_k shifts in a predictable way.",
    "Eq. (2): g_k = Σ_j Q_kj α_j + y_k b − 1 — the hinge loss on 500 validation points is exactly what ascent maximizes.",
    function (g) {
      TX(g, 40, 128, "One point moves → every margin responds", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 60, y: 155, width: 420, height: 100, rx: 10, fill: "#131c26", stroke: C.purple }, g);
      TX(g, 80, 190, "margin of validation point k:", { "font-size": 14, fill: C.sub });
      TX(g, 80, 222, "g_k  =  Σ_j Q_kj α_j  +  y_k b  −  1", { "font-size": 21, "font-weight": 700, fill: C.purple });
      TX(g, 80, 246, "Q, α, y, b come from the current optimal SVM", { "font-size": 13, fill: C.dim });
      /* mini plot: boundary near validation points; moving attack point flips some */
      var PX = function (x) { return 560 + (x + 4) * 34; };
      var PY = function (y) { return 300 - y * 34; };
      S("rect", { x: PX(-4), y: PY(2.6), width: 272, height: 177, rx: 8, fill: "#10161d", stroke: C.line }, g);
      var vp = [];
      for (var i = 0; i < 26; i++) {
        var gx = (rnd(i * 7 + 2) + rnd(i * 7 + 5) - 1) * 2.4;
        var gy = (rnd(i * 13 + 3) + rnd(i * 13 + 9) - 1) * 2.2;
        vp.push({ x: gx, y: gy, e: S("circle", { cx: PX(gx), cy: PY(gy), r: 4, fill: gy > 0 ? C.teal : C.blue, opacity: 0 }, g) });
      }
      var bnd = S("line", { x1: PX(0), y1: PY(2.4), x2: PX(0), y2: PY(-2.4), stroke: C.ink, "stroke-width": 2.5, opacity: 0 }, g);
      var ap = S("circle", { cx: PX(-3.2), cy: PY(-1.8), r: 6, fill: C.red, stroke: "#fff", "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 60, 320, "Validation error = hinge loss (1 − y f)₊  summed over the 500 points.", { "font-size": 14, fill: C.sub });
      TX(g, 60, 344, "Ascent on it = pushing points across the boundary.", { "font-size": 14, fill: C.sub });
      var note = TX(g, 60, 420, "Red point = injected attack point; as it moves, nearby validation points flip sides — each flip adds hinge loss.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < vp.length; i++) vp[i].e.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)) * 0.9);
          var e = ease(clamp((t - 0.35) / 0.5, 0, 1));
          bnd.setAttribute("opacity", t > 0.3 ? 1 : 0);
          bnd.setAttribute("x1", PX(-0.8 * e)); bnd.setAttribute("x2", PX(-0.8 * e));
          ap.setAttribute("opacity", t > 0.3 ? 1 : 0);
          ap.setAttribute("cx", PX(-3.2 + 2.6 * e));
          note.setAttribute("opacity", t > 0.7 ? 1 : 0);
        }
      };
    });

  /* Scene 4 — error surface: ascent finds high-error peaks from many starts */
  step("The validation-error surface over attack-point positions is non-convex — yet gradient ascent reliably climbs to high-error local maxima.",
    "§3.1 / Figure 1: from many random starts the ascent converges to similar high-error points; hinge loss tracks classification error.",
    function (g) {
      TX(g, 40, 128, "Climbing the error surface (2D Gaussians, schematic)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var PX = function (x) { return 100 + x * 80; };
      var PYE = function (v) { return 420 - v * 500; };
      S("line", { x1: PX(-0.6), y1: 420, x2: PX(6.6), y2: 420, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: PX(-0.6), y1: 420, x2: PX(-0.6), y2: 130, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, PX(3) - 60, 450, "attack-point position", { "font-size": 14, fill: C.dim });
      TX(g, 60, 150, "val. error", { "font-size": 13, fill: C.dim });
      /* bumpy surface with one dominant peak */
      function surf(x) {
        var p = 0.52 * Math.exp(-Math.pow((x - 3.2) / 0.8, 2)) + 0.16 * Math.exp(-Math.pow((x - 1.4) / 0.5, 2)) + 0.05 * Math.sin(x * 4);
        return Math.max(0.03, p);
      }
      var d = "";
      for (var i = 0; i <= 72; i++) {
        var x = i / 10;
        d += (i ? " L " : "M ") + PX(x).toFixed(1) + " " + PYE(surf(x)).toFixed(1);
      }
      var curve = S("path", { d: d, stroke: C.purple, "stroke-width": 3, fill: "none" }, g);
      var len = 0;
      var starts = [0.4, 1.0, 2.2, 4.6, 5.6];
      var dots = [], arrows = [];
      for (var s = 0; s < starts.length; s++) {
        var x0 = starts[s];
        var dir = 3.2 - x0 > 0 ? 1 : -1;
        var xe = x0 + dir * (0.7 + rnd(s * 5 + 1) * 0.8);
        dots.push(S("circle", { cx: PX(x0), cy: PYE(surf(x0)), r: 6, fill: C.blue, opacity: 0 }, g));
        arrows.push({ x1: PX(x0), y1: PYE(surf(x0)), x2: PX(xe), y2: PYE(surf(xe)) });
        S("circle", { cx: PX(xe), cy: PYE(surf(xe)), r: 4, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      }
      var pk = S("g", { opacity: 0 }, g);
      arrow(pk, PX(3.2), 190, PX(3.2), PYE(surf(3.2)) - 14, C.orange);
      TX(pk, PX(3.2) + 12, 180, "high-error region", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(g, 470, 200, "Blue dot: random start", { "font-size": 14, fill: C.blue });
      TX(g, 470, 226, "Orange ring: where ascent stops", { "font-size": 14, fill: C.orange });
      TX(g, 470, 266, "Several starts land near the same", { "font-size": 13, fill: C.dim });
      TX(g, 470, 286, "peak — the attack is not brittle to", { "font-size": 13, fill: C.dim });
      TX(g, 470, 306, "its initialization.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var ce = ease(clamp(t / 0.3, 0, 1));
          curve.setAttribute("opacity", ce);
          for (var i = 0; i < dots.length; i++) {
            var e = ease(clamp((t - 0.3 - i * 0.08) / 0.15, 0, 1));
            dots[i].setAttribute("opacity", e);
            dots[i].setAttribute("cx", PX(starts[i] + (3.2 - starts[i]) * e * 0.6));
            dots[i].setAttribute("cy", PYE(surf(starts[i] + (3.2 - starts[i]) * e * 0.6)));
          }
          pk.setAttribute("opacity", t > 0.72 ? 1 : 0);
        }
      };
    });
  /* Scene 5 — MNIST: a "7" crafted toward a "1" */
  step("On MNIST the crafted point blurs toward the attacking class: the 7's bottom segment straightens to resemble a 1 — and it carries the flipped label.",
    "Figure 2: 7 vs 1, 9 vs 8, 4 vs 0 — same recipe; validation error (red) tracks test error (blue) upward over iterations.",
    function (g) {
      TX(g, 40, 128, "7 → 1 : what one crafted pixel vector looks like", { "font-size": 20, "font-weight": 700, fill: C.ink });
      function digit(parent, gx, gy, kind, col) {
        var st = { stroke: col, "stroke-width": 4, fill: "none", "stroke-linecap": "round" };
        if (kind === 7) {
          S("path", Object.assign({ d: "M " + (gx + 4) + " " + (gy + 6) + " L " + (gx + 46) + " " + (gy + 6) + " L " + (gx + 20) + " " + (gy + 64) }, st), parent);
        } else if (kind === "7to1") {
          S("path", Object.assign({ d: "M " + (gx + 16) + " " + (gy + 6) + " L " + (gx + 40) + " " + (gy + 10) + " L " + (gx + 24) + " " + (gy + 64) }, st), parent);
          S("path", Object.assign({ d: "M " + (gx + 6) + " " + (gy + 64) + " L " + (gx + 42) + " " + (gy + 64) }, st), parent);
        } else { /* 1 */
          S("path", Object.assign({ d: "M " + (gx + 12) + " " + (gy + 14) + " L " + (gx + 26) + " " + (gy + 6) + " L " + (gx + 26) + " " + (gy + 64) }, st), parent);
          S("path", Object.assign({ d: "M " + (gx + 8) + " " + (gy + 64) + " L " + (gx + 44) + " " + (gy + 64) }, st), parent);
        }
      }
      var b1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 160, width: 120, height: 120, rx: 10, fill: "#131c26", stroke: C.line }, b1);
      digit(b1, 110, 176, 7, C.blue);
      TX(b1, 140, 300, "real 7, label 1", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var ar = S("g", { opacity: 0 }, g);
      arrow(ar, 220, 220, 330, 220, C.red);
      TX(ar, 224, 204, "gradient ascent", { "font-size": 13, fill: C.red });
      var b2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 350, y: 160, width: 120, height: 120, rx: 10, fill: "#131c26", stroke: C.red }, b2);
      digit(b2, 380, 176, "7to1", C.red);
      TX(b2, 410, 300, "after attack", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var b3 = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 160, width: 120, height: 120, rx: 10, fill: "#131c26", stroke: C.line }, b3);
      digit(b3, 530, 176, 1, C.teal);
      TX(b3, 560, 300, "a real 1 (target look)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      /* error mini-plot */
      var PXY = function (it) { return 660 + it * 12; };
      var PEY = function (v) { return 400 - v * 700; };
      S("rect", { x: 655, y: 155, width: 260, height: 260, rx: 10, fill: "#10161d", stroke: C.line }, g);
      S("line", { x1: PXY(0), y1: 400, x2: PXY(22), y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: PXY(0), y1: 400, x2: PXY(0), y2: 170, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 690, 180, "error vs iteration (schematic)", { "font-size": 13, fill: C.dim });
      TX(g, 655, 435, "iterations", { "font-size": 12, fill: C.dim });
      TX(g, 664, 190, "0.2", { "font-size": 11, fill: C.dim });
      var dv = "", dt = "";
      for (var i = 0; i <= 18; i++) {
        var v = 0.03 + 0.14 * (1 - Math.exp(-i / 7));
        dv += (i ? " L " : "M ") + PXY(i).toFixed(1) + " " + PEY(Math.min(0.2, v + 0.02)).toFixed(1);
        dt += (i ? " L " : "M ") + PXY(i).toFixed(1) + " " + PEY(v).toFixed(1);
      }
      var cv = S("path", { d: dv, stroke: C.red, "stroke-width": 2.5, fill: "none" }, g);
      var ct = S("path", { d: dt, stroke: C.blue, "stroke-width": 2.5, fill: "none" }, g);
      TX(g, 690, 460, "red: validation (overestimates)   blue: test", { "font-size": 12, fill: C.dim });
      return {
        update: function (t) {
          b1.setAttribute("opacity", ease(clamp(t / 0.2, 0, 1)));
          ar.setAttribute("opacity", ease(clamp((t - 0.2) / 0.15, 0, 1)));
          b2.setAttribute("opacity", ease(clamp((t - 0.35) / 0.2, 0, 1)));
          b3.setAttribute("opacity", ease(clamp((t - 0.5) / 0.15, 0, 1)));
          var e = ease(clamp((t - 0.4) / 0.5, 0, 1));
          cv.setAttribute("opacity", t > 0.4 ? 1 : 0); ct.setAttribute("opacity", t > 0.4 ? 1 : 0);
          cv.setAttribute("stroke-dasharray", (e * 260) + " 300");
          ct.setAttribute("stroke-dasharray", (e * 260) + " 300");
        }
      };
    });

  /* Scene 6 — contamination sweep (Figure 3) */
  step("Inject more points and the damage keeps growing: test error rises steadily as attack points reach 0–8% of a 100-point training set.",
    "Figure 3: steady growth of attack effectiveness; variance is high because training/validation sets are small.",
    function (g) {
      TX(g, 40, 128, "More poison, more damage (7 vs 1, schematic)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var PX = function (n) { return 120 + n * 60; };
      var PEY = function (v) { return 430 - v * 750; };
      S("line", { x1: PX(0), y1: 430, x2: PX(8.6), y2: 430, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: PX(0), y1: 430, x2: PX(0), y2: 150, stroke: C.line, "stroke-width": 2 }, g);
      for (var n = 0; n <= 8; n += 2) {
        TX(g, PX(n), 452, String(n), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 400, 478, "attack points injected (0–8% of 100 training samples)", { "font-size": 14, fill: C.dim });
      TX(g, 78, PEY(0.25) + 4, "0.25", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(g, 78, PEY(0.15) + 4, "0.15", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(g, 78, PEY(0.05) + 4, "0.05", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      S("line", { x1: PX(0), y1: PEY(0.25), x2: PX(8.6), y2: PEY(0.25), stroke: C.line, "stroke-dasharray": "3 6", opacity: 0.5 }, g);
      var dv = "", dt = "", dotsV = [], dotsT = [];
      for (var i = 0; i <= 16; i++) {
        var x = i * 0.5, v = 0.03 + 0.021 * x;
        dv += (i ? " L " : "M ") + PX(x).toFixed(1) + " " + PEY(Math.min(0.25, v + 0.02)).toFixed(1);
        dt += (i ? " L " : "M ") + PX(x).toFixed(1) + " " + PEY(v).toFixed(1);
      }
      for (var k = 0; k < 9; k++) {
        var xn = k;
        var vv = 0.03 + 0.021 * xn;
        dotsV.push(S("circle", { cx: PX(xn), cy: PEY(Math.min(0.25, vv + 0.015 + (rnd(k * 3 + 1) - 0.5) * 0.04)), r: 4, fill: C.red, opacity: 0 }, g));
        dotsT.push(S("circle", { cx: PX(xn), cy: PEY(vv + (rnd(k * 7 + 2) - 0.5) * 0.03), r: 4, fill: C.blue, opacity: 0 }, g));
      }
      var cv = S("path", { d: dv, stroke: C.red, "stroke-width": 2, fill: "none", opacity: 0.8 }, g);
      var ct = S("path", { d: dt, stroke: C.blue, "stroke-width": 2, fill: "none", opacity: 0.8 }, g);
      TX(g, 640, 200, "red dots + line: validation error", { "font-size": 14, fill: C.red });
      TX(g, 640, 226, "blue dots + line: test error", { "font-size": 14, fill: C.blue });
      TX(g, 640, 266, "Validation overestimates test error", { "font-size": 13, fill: C.dim });
      TX(g, 640, 286, "(smaller sample size) — both climb.", { "font-size": 13, fill: C.dim });
      var note = TX(g, 640, 330, "Steady growth = the attack scales", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(g, 640, 350, "with the number of injected points.", { "font-size": 14, "font-weight": 700, fill: C.orange });
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.55, 0, 1));
          cv.setAttribute("stroke-dasharray", (e * 500) + " 600");
          ct.setAttribute("stroke-dasharray", (e * 500) + " 600");
          for (var i = 0; i < dotsV.length; i++) {
            dotsV[i].setAttribute("opacity", (i / 8 <= e) ? 0.9 : 0);
            dotsT[i].setAttribute("opacity", (i / 8 <= e) ? 0.9 : 0);
          }
          note.setAttribute("opacity", t > 0.7 ? 1 : 0);
        }
      };
    });

  /* Scene 7 — headline result */
  step("Headline: a single optimally crafted MNIST training point raises two-class test error from 2–5% to 15–20% — far beyond a random label flip.",
    "§3.2: the first step toward security analysis of SVMs against training-data attacks.",
    function (g) {
      TX(g, 40, 128, "The scorecard", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var stats = [
        { x: 60, big: "1", lab: "crafted training point" },
        { x: 285, big: "2–5% → 15–20%", lab: "two-class test error", col: C.red },
        { x: 510, big: "7v1 · 9v8 · 4v0", lab: "MNIST pairs attacked", col: C.orange },
        { x: 735, big: "KKT", lab: "predictable response", col: C.purple }
      ];
      for (var i = 0; i < stats.length; i++) {
        var s = stats[i];
        S("rect", { x: s.x, y: 160, width: 205, height: 120, rx: 12, fill: "#131c26", stroke: C.line }, g);
        TX(g, s.x + 102, 222, s.big, { "font-size": s.big.length > 6 ? 24 : 38, "font-weight": 800, fill: s.col || C.ink, "text-anchor": "middle" });
        TX(g, s.x + 102, 256, s.lab, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      var BX = 80, BW = 460;
      var rows = [
        { y: 330, v: 5, col: C.teal, name: "clean SVM (baseline)" },
        { y: 390, v: 20, col: C.red, name: "after ONE poisoned point" }
      ];
      var bars = [], vals = [];
      for (var b = 0; b < 2; b++) {
        TX(g, BX, rows[b].y - 10, rows[b].name, { "font-size": 14, fill: C.sub });
        bars.push(S("rect", { x: BX, y: rows[b].y, width: 0, height: 30, rx: 7, fill: rows[b].col }, g));
        vals.push(TX(g, BX, rows[b].y + 21, "", { "font-size": 16, "font-weight": 800, fill: C.ink, opacity: 0 }));
      }
      var adv = S("g", { opacity: 0 }, g);
      S("rect", { x: 600, y: 320, width: 320, height: 106, rx: 12, fill: "#131c26", stroke: C.teal }, adv);
      TX(adv, 620, 350, "Defense angle:", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(adv, 620, 374, "training-set integrity is a security", { "font-size": 13, fill: C.ink });
      TX(adv, 620, 392, "boundary — audit who can add data,", { "font-size": 13, fill: C.ink });
      TX(adv, 620, 410, "and watch margin-adjacent samples.", { "font-size": 13, fill: C.ink });
      var root = TX(g, 40, 470, "Random label flips give ~iteration-1 error; crafted points climb far above them.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 2; i++) {
            var e = ease(clamp((t - 0.15 - i * 0.15) / 0.35, 0, 1));
            bars[i].setAttribute("width", rows[i].v / 25 * BW * e);
            vals[i].textContent = (i ? "15–20%" : "2–5%");
            vals[i].setAttribute("x", BX + rows[i].v / 25 * BW * e + 10);
            vals[i].setAttribute("opacity", e > 0.85 ? 1 : 0);
          }
          adv.setAttribute("opacity", ease(clamp((t - 0.5) / 0.25, 0, 1)));
          root.setAttribute("opacity", t > 0.78 ? 1 : 0);
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Poisoning attacks against SVMs", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gradient ascent on the SVM's own KKT conditions — one crafted MNIST point lifts error from 2–5% to 15–20%.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();
