/* rectified-flow-iclr2023 — animated explainer for Liu, Gong & Liu 2023,
 * "Flow Straight and Fast: Learning to Generate and Transfer Data with
 * Rectified Flow" (ICLR 2023). PaperAward site. Vanilla JS + inline SVG,
 * no libraries. Same engine/style as assets/anim/yarn-iclr2024.js.
 * Usage: <script src="assets/anim/rectified-flow-iclr2023.js"></script>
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

  /* ---------- palette (same as the other paper animations) ---------- */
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
        "font-size": 38, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  /* dotted clusters of small circles (noise / data samples) */
  function cluster(parent, cx, cy, n, r, col) {
    var i, a;
    for (i = 0; i < n; i++) {
      a = i * 2.399963; /* golden angle spread */
      S("circle", {
        cx: cx + Math.cos(a) * r * Math.sqrt((i + 0.5) / n),
        cy: cy + Math.sin(a) * r * Math.sqrt((i + 0.5) / n),
        r: 4, fill: col, opacity: 0.9
      }, parent);
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the problem: curved, back-loaded paths ============ */
  step("Scene 1: diffusion samplers travel curved paths that crawl at first and dash at the end - so the solver needs hundreds of tiny steps. A straight path at constant speed needs almost none.",
    "VP/sub-VP ODE: slow early, most update happens when t is large; rectified flow: straight lines, uniform speed",
    function (g) {
      /* left panel: VP-style curved paths */
      TX(g, 70, 128, "VP ODE (diffusion): curved, slow then dash", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      var LX0 = 90, LY0 = 390, LX1 = 390, LY1 = 170;
      cluster(g, LX0, LY0, 10, 34, C.purple);
      cluster(g, LX1, LY1, 10, 34, C.red);
      TX(g, LX0, LY0 + 52, "noise", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, LX1, LY1 + 52, "data", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      function vpPath(u) { /* curves: x sags, y rises slowly then fast */
        var x = LX0 + (LX1 - LX0) * u * u * (3 - 2 * u) * 0.55 + (LX1 - LX0) * u * 0.45;
        var y = LY0 + (LY1 - LY0) * Math.pow(u, 2.2);
        return [x, y];
      }
      var i, d = "", p;
      for (i = 0; i <= 40; i++) { p = vpPath(i / 40); d += (i ? " L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }
      S("path", { d: d, fill: "none", stroke: C.grey, "stroke-width": 2, opacity: 0.8 }, g);
      var vpDots = [];
      for (i = 0; i < 3; i++) vpDots.push(S("circle", { cx: LX0, cy: LY0, r: 6, fill: C.orange }, g));
      /* right panel: straight paths */
      TX(g, 540, 128, "Rectified flow: straight, constant speed", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      var RX0 = 560, RY0 = 390, RX1 = 860, RY1 = 170;
      cluster(g, RX0, RY0, 10, 34, C.purple);
      cluster(g, RX1, RY1, 10, 34, C.red);
      for (i = 0; i < 3; i++) {
        S("line", {
          x1: RX0 + (i - 1) * 12, y1: RY0, x2: RX1 + (i - 1) * 6, y2: RY1,
          stroke: C.grey, "stroke-width": 2, opacity: 0.8
        }, g);
      }
      var rfDots = [];
      for (i = 0; i < 3; i++) rfDots.push(S("circle", { cx: RX0, cy: RY0, r: 6, fill: C.teal }, g));
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "solver steps (VP ODE)" },
        { x: 720, c: C.teal, label: "solver steps (straight flow)" }
      ]);
      return {
        update: function (t) {
          var u = ease(t);
          for (i = 0; i < 3; i++) {
            /* VP dot: position uses u^2.6 -> slow early, dash late */
            var uu = Math.pow(clamp(u * 1.25 - i * 0.08, 0, 1), 2.6);
            p = vpPath(uu);
            vpDots[i].setAttribute("cx", p[0].toFixed(1));
            vpDots[i].setAttribute("cy", p[1].toFixed(1));
            /* rectified dot: uniform in u */
            var ur = clamp(u * 1.25 - i * 0.08, 0, 1);
            rfDots[i].setAttribute("cx", (RX0 + (i - 1) * 12 + (RX1 - RX0 - (i - 1) * 6) * ur).toFixed(1));
            rfDots[i].setAttribute("cy", (RY0 + (RY1 - RY0) * ur).toFixed(1));
          }
          ctr.set([u >= 0.99 ? "1000+" : String(Math.max(1, Math.round(u * 1000))),
                   u >= 0.99 ? "1–2" : String(Math.max(1, Math.round(u * 2) + (u > 0.5 ? 1 : 0)))]);
        }
      };
    });

  /* ============ scene 2 — training: regress X1 - X0 on straight chords ============ */
  step("Scene 2: training is pure regression. Pair noise X0 with data X1, pick random t, and ask the network for the displacement X1 - X0 at the point Xt on the chord. ODE paths cannot cross, so they get causally rewired.",
    "one least-squares loss: min E‖(X1 − X0) − v(Xt, t)‖²  —  crossing interpolations are rewired, never merged",
    function (g) {
      var i, n = 8;
      /* two rows of samples */
      var xs0 = [], xs1 = [];
      for (i = 0; i < n; i++) { xs0.push(110 + i * 100); xs1.push(150 + i * 95); }
      TX(g, 60, 150, "X1  (data)", { "font-size": 15, fill: C.red });
      TX(g, 48, 402, "X0  (noise)", { "font-size": 15, fill: C.teal });
      for (i = 0; i < n; i++) S("circle", { cx: xs1[i], cy: 165, r: 9, fill: C.red, opacity: 0.9 }, g);
      for (i = 0; i < n; i++) S("circle", { cx: xs0[i], cy: 370, r: 9, fill: C.teal, opacity: 0.9 }, g);
      /* interpolation chords */
      var chords = [];
      for (i = 0; i < n; i++) {
        chords.push(S("line", {
          x1: xs0[i], y1: 370, x2: xs1[i], y2: 165,
          stroke: C.grey, "stroke-width": 2, opacity: 0
        }, g));
      }
      /* highlighted pair + moving point + target arrow */
      var hi = 4;
      var hl = S("line", { x1: xs0[hi], y1: 370, x2: xs1[hi], y2: 165, stroke: C.orange, "stroke-width": 3, opacity: 0 }, g);
      var dot = S("circle", { cx: xs0[hi], cy: 370, r: 7, fill: C.orange, opacity: 0 }, g);
      var arrow = S("line", { x1: 0, y1: 0, x2: 0, y2: 0, stroke: C.blue, "stroke-width": 4, "marker-end": "url(#rf-arrow)", opacity: 0 }, g);
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "rf-arrow", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.blue }, mk);
      var tx = TX(g, 500, 250, "t", { "font-size": 17, fill: C.orange, "font-weight": 700, opacity: 0 });
      var tgt = TX(g, 500, 278, "target: X1 − X0", { "font-size": 16, fill: C.blue, opacity: 0 });
      var rewire = TX(g, 60, 112, "trajectories never cross → they are rewired at intersections (the flow 'causalizes' the pairs)",
        { "font-size": 15, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "random time t" },
        { x: 700, c: C.blue, label: "loss: least squares (Eq. 1)" }
      ]);
      return {
        update: function (t) {
          var fade = ease(clamp(t * 3, 0, 1)), i2;
          for (i2 = 0; i2 < n; i2++) chords[i2].setAttribute("opacity", (0.55 * fade).toFixed(2));
          var tt = 0.15 + 0.7 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2 - Math.PI / 2)); /* sweeps 0.15..0.85 */
          var px = xs0[hi] + (xs1[hi] - xs0[hi]) * tt;
          var py = 370 + (165 - 370) * tt;
          var on = fade > 0.4;
          hl.setAttribute("opacity", on ? 1 : 0);
          dot.setAttribute("opacity", on ? 1 : 0);
          dot.setAttribute("cx", px.toFixed(1)); dot.setAttribute("cy", py.toFixed(1));
          /* arrow = direction of X1 - X0 (up-right), length fixed */
          var ax = px, ay = py, dx = 46, dy = -66;
          arrow.setAttribute("x1", ax); arrow.setAttribute("y1", ay);
          arrow.setAttribute("x2", ax + dx * fade); arrow.setAttribute("y2", ay + dy * fade);
          arrow.setAttribute("opacity", on ? 1 : 0);
          tx.setAttribute("opacity", on ? 1 : 0); tx.setAttribute("x", (px + 14).toFixed(1)); tx.setAttribute("y", (py + 4).toFixed(1));
          tx.textContent = "t = " + tt.toFixed(2);
          tgt.setAttribute("opacity", on ? 1 : 0);
          rewire.setAttribute("opacity", t > 0.55 ? 1 : 0);
          ctr.set([on ? tt.toFixed(2) : "–", fade > 0.4 ? "‖(X1−X0) − v‖²" : "…"]);
        }
      };
    });
  /* ============ scene 3 — reflow: straighten by retraining on own outputs ============ */
  step("Scene 3: the Rectify operator. Simulate the flow, keep the (start, end) pairs it actually produced, and retrain on them. Straightness drops fast - two rounds and the paths are straight lines.",
    "Thm 3.3: marginals preserved · Thm 3.5: convex transport cost never increases · Thm 3.7: min straightness ≤ E‖X1−X0‖² / K",
    function (g) {
      var panels = [
        { cx: 190, bend: 62, label: "data pairs (1st flow)", s: "1.00", col: C.orange },
        { cx: 480, bend: 26, label: "after 1 reflow", s: "0.31", col: C.blue },
        { cx: 770, bend: 0, label: "after 2 reflows", s: "0.02", col: C.teal }
      ];
      var i, j, paths = [], labels = [];
      for (i = 0; i < 3; i++) {
        var P = panels[i], x0 = P.cx - 78, y0 = 360, x1 = P.cx + 78, y1 = 165;
        TX(g, P.cx, 128, P.label, { "font-size": 16, fill: P.col, "font-weight": 700, "text-anchor": "middle" });
        cluster(g, x0, y0, 7, 22, C.purple);
        cluster(g, x1, y1, 7, 22, C.red);
        /* curved sample paths with given bend */
        for (j = 0; j < 3; j++) {
          var off = (j - 1) * 16, d = "", u, px, py, nx = -(y1 - y0), ny = (x1 - x0);
          var len = Math.sqrt(nx * nx + ny * ny); nx /= len; ny /= len;
          for (u = 0; u <= 1.0001; u += 0.05) {
            px = x0 + off + (x1 - x0 + off * 0) * u + nx * P.bend * Math.sin(Math.PI * u) * (1 + j * 0.15);
            py = y0 + (y1 - y0) * u + ny * P.bend * Math.sin(Math.PI * u) * 0.25;
            d += (u ? " L" : "M") + px.toFixed(1) + " " + py.toFixed(1);
          }
          paths.push(S("path", { d: d, fill: "none", stroke: P.col, "stroke-width": 2.5, opacity: 0 }, g));
        }
        labels.push(TX(g, P.cx, 410, "", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
        if (i < 2) TX(g, P.cx + 145, 262, "reflow →", { "font-size": 15, fill: C.sub, "font-weight": 700, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 190, c: C.orange, label: "straightness S (data)" },
        { x: 480, c: C.blue, label: "S after 1 reflow" },
        { x: 770, c: C.teal, label: "S after 2 reflows" }
      ]);
      return {
        update: function (t) {
          var stage = t < 0.3 ? 0 : t < 0.62 ? 1 : 2, k, pi = 0;
          for (k = 0; k < paths.length; k++) {
            var panel = Math.floor(k / 3);
            var show = panel <= stage;
            var local = panel < stage ? 1 : panel === stage ? ease(clamp((t - [0, 0.3, 0.62][panel]) / 0.22, 0, 1)) : 0;
            paths[k].setAttribute("opacity", (show ? 0.9 * local : 0).toFixed(2));
          }
          labels[0].textContent = stage >= 0 ? "S = 1.00 (curved)" : "";
          labels[1].textContent = stage >= 1 ? "S ≈ 0.31" : "";
          labels[2].textContent = stage >= 2 ? "S ≈ 0.02 (straight!)" : "";
          ctr.set([stage >= 0 ? "1.00" : "–", stage >= 1 ? "0.31" : "–", stage >= 2 ? "0.02" : "–"]);
        }
      };
    });

  /* ============ scene 4 — few steps, then distill to one jump ============ */
  step("Scene 4: a straight flow needs almost no solver. Euler with 10 steps is already fine; 2 steps is enough; distillation trains the network to make the whole jump in a single call.",
    "NFE = network calls at inference: 10 → 2 → 1; the k=1 model is distilled with an added LPIPS perceptual loss",
    function (g) {
      var X0 = 110, Y0 = 385, X1 = 830, Y1 = 160;
      function pathPt(u) { /* same gentle curve as scene 1 for realism */
        var x = X0 + (X1 - X0) * (0.45 * u + 0.55 * u * u * (3 - 2 * u));
        var y = Y0 + (Y1 - Y0) * Math.pow(u, 1.8);
        return [x, y];
      }
      var i, d = "", p;
      for (i = 0; i <= 60; i++) { p = pathPt(i / 60); d += (i ? " L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }
      S("path", { d: d, fill: "none", stroke: C.grey, "stroke-width": 2, opacity: 0.7 }, g);
      cluster(g, X0, Y0, 8, 26, C.purple);
      cluster(g, X1, Y1, 8, 26, C.red);
      TX(g, X0, Y0 + 46, "z0 (noise)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, X1, Y1 + 46, "z1 (image)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var modeTx = TX(g, 470, 128, "", { "font-size": 18, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      var stepsG = S("g", null, g);
      var dot = S("circle", { cx: X0, cy: Y0, r: 7, fill: C.orange }, g);
      var badge = TX(g, 470, 185, "DISTILLED: one call  ẑ1 = z0 + v(z0, 0)", {
        "font-size": 19, fill: C.teal, "font-weight": 800, "text-anchor": "middle", opacity: 0
      });
      var ctr = makeCounters(g, [
        { x: 250, c: C.orange, label: "Euler steps N" },
        { x: 690, c: C.teal, label: "network calls (NFE)" }
      ]);
      function drawSteps(N, col) {
        while (stepsG.firstChild) stepsG.removeChild(stepsG.firstChild);
        var i2, pts = [], pp;
        for (i2 = 0; i2 <= N; i2++) pts.push(pathPt(i2 / N));
        var dd = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
        for (i2 = 1; i2 <= N; i2++) dd += " L" + pts[i2][0].toFixed(1) + " " + pts[i2][1].toFixed(1);
        S("path", { d: dd, fill: "none", stroke: col, "stroke-width": 3, "stroke-dasharray": N > 2 ? "1 0" : "none" }, stepsG);
        for (i2 = 0; i2 <= N; i2++) {
          pp = pts[i2];
          S("circle", { cx: pp[0].toFixed(1), cy: pp[1].toFixed(1), r: N > 2 ? 3.5 : 6, fill: col }, stepsG);
        }
        return pts;
      }
      var curN = -1, pts = null;
      return {
        update: function (t) {
          var N = t < 0.34 ? 10 : t < 0.66 ? 2 : 1;
          if (N !== curN) {
            curN = N;
            pts = drawSteps(N, N === 10 ? C.orange : N === 2 ? C.blue : C.teal);
            modeTx.textContent = N === 10 ? "Euler, N = 10 steps" : N === 2 ? "Euler, N = 2 steps" : "distilled → single jump";
            modeTx.setAttribute("fill", N === 10 ? C.orange : N === 2 ? C.blue : C.teal);
          }
          var u = ease(clamp(t * 1.3, 0, 1));
          var fi = u * (pts.length - 1), i0 = Math.floor(fi), fr = fi - i0;
          var a = pts[i0], b = pts[Math.min(i0 + 1, pts.length - 1)];
          dot.setAttribute("cx", (a[0] + (b[0] - a[0]) * fr).toFixed(1));
          dot.setAttribute("cy", (a[1] + (b[1] - a[1]) * fr).toFixed(1));
          dot.setAttribute("fill", N === 10 ? C.orange : N === 2 ? C.blue : C.teal);
          badge.setAttribute("opacity", N === 1 && u > 0.85 ? 1 : 0);
          ctr.set([String(N), String(N)]);
        }
      };
    });
  /* ============ scene 5 — transfer: the same straight maps move domains ============ */
  step("Scene 5: the same recipe transfers images between domains with no paired training data - noise-to-image flows become human-face-to-cat-face flows. A straight flow's one-step map is the L2 optimal-transport map.",
    "512×512 faces (AFHQ, CelebA-HQ, MetFace); time-weighted objective (Eq. 6); 100 Euler steps",
    function (g) {
      var i, LX = 190, RX = 770, CY = 265, n = 6;
      TX(g, LX, 140, "π0: human faces", { "font-size": 17, fill: C.purple, "font-weight": 700, "text-anchor": "middle" });
      TX(g, RX, 140, "π1: cat faces", { "font-size": 17, fill: C.red, "font-weight": 700, "text-anchor": "middle" });
      cluster(g, LX, CY, n, 52, C.purple);
      cluster(g, RX, CY, n, 52, C.red);
      var arrows = [];
      for (i = 0; i < n; i++) {
        var a = i * 2.399963, r = 52 * Math.sqrt((i + 0.5) / n);
        var sx = LX + Math.cos(a) * r, sy = CY + Math.sin(a) * r;
        var ex = RX + Math.cos(a) * r, ey = CY + Math.sin(a) * r; /* land exactly on the i-th red dot */
        arrows.push({
          line: S("line", { x1: sx, y1: sy, x2: sx, y2: sy, stroke: C.teal, "stroke-width": 2.5, opacity: 0.85 }, g),
          sx: sx, sy: sy, ex: ex, ey: ey
        });
      }
      var mid = TX(g, 480, 200, "unpaired data → straight transport", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 380, "ẑ1 = zt + (1−t)·v(zt, t) is nearly t-independent for 2-rectified flow - a direct readout of straightness",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 250, c: C.teal, label: "Euler steps at inference" },
        { x: 700, c: C.orange, label: "paired training data needed" }
      ]);
      return {
        update: function (t) {
          var u = ease(clamp(t * 1.2, 0, 1));
          for (i = 0; i < arrows.length; i++) {
            var f = clamp(u * n - i, 0, 1), A = arrows[i];
            A.line.setAttribute("x2", (A.sx + (A.ex - A.sx) * f).toFixed(1));
            A.line.setAttribute("y2", (A.sy + (A.ey - A.sy) * f).toFixed(1));
          }
          mid.setAttribute("opacity", u > 0.25 ? 1 : 0);
          note.setAttribute("opacity", u > 0.7 ? 1 : 0);
          ctr.set([u > 0.1 ? "100" : "…", u > 0.5 ? "none" : "…"]);
        }
      };
    });

  /* ============ scene 6 — headline: one-step SOTA on CIFAR10 ============ */
  step("Scene 6: the payoff. Distilled 2-rectified flow generates CIFAR10 in a single network call: FID 4.85 with recall 0.50 - above the best one-step GAN on diversity, hundreds of times cheaper than a 2000-step diffusion sampler.",
    "Table 1(a)-(b): CIFAR10 32×32 one-step comparison; recall 0.51 at 3-RF is claimed SOTA",
    function (g) {
      var bars = [
        { name: "StyleGAN2+ADA", v: 2.92, col: C.grey },
        { name: "2-RF + Distill", v: 4.85, col: C.teal },
        { name: "TDPM (T=1)", v: 8.91, col: C.grey },
        { name: "DDIM Distill", v: 9.36, col: C.grey },
        { name: "2-RF distill", v: 12.21, col: C.blue },
        { name: "VP distill", v: 451, col: C.red, cap: true }
      ];
      var BASE = 385, MAXH = 190, i, rects = [], vts = [];
      TX(g, 80, 130, "FID on CIFAR10, one step (lower is better)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 80, y1: BASE, x2: 900, y2: BASE, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i < bars.length; i++) {
        var x = 110 + i * 135, B = bars[i];
        rects.push(S("rect", { x: x, y: BASE, width: 76, height: 0, rx: 5, fill: B.col, opacity: B.cap ? 0.9 : 0.95 }, g));
        vts.push(TX(g, x + 38, BASE - 8, "", { "font-size": 16, fill: B.col, "font-weight": 800, "text-anchor": "middle", opacity: 0 }));
        TX(g, x + 38, BASE + 24, B.name, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      var capTx = TX(g, 110 + 5 * 135 + 38, BASE - MAXH - 14, "451 ↑ off scale", { "font-size": 14, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 230, c: C.teal, label: "FID (2-RF distilled)" },
        { x: 480, c: C.blue, label: "recall (beats best GAN: 0.49)" },
        { x: 730, c: C.orange, label: "network calls (vs 2000 for VP SDE)" }
      ]);
      return {
        update: function (t) {
          var u = ease(clamp(t * 1.25, 0, 1));
          for (i = 0; i < bars.length; i++) {
            var B = bars[i], f = ease(clamp(u * bars.length - i * 0.8, 0, 1));
            var h = B.cap ? MAXH : Math.min(MAXH, B.v * 14.6);
            rects[i].setAttribute("height", (h * f).toFixed(1));
            rects[i].setAttribute("y", (BASE - h * f).toFixed(1));
            vts[i].setAttribute("opacity", f > 0.85 ? 1 : 0);
            vts[i].setAttribute("y", (BASE - h * f - 8).toFixed(1));
            vts[i].textContent = B.cap ? "" : String(B.v);
          }
          capTx.setAttribute("opacity", u > 0.92 ? 1 : 0);
          ctr.set([u > 0.3 ? "4.85" : "…", u > 0.55 ? "0.50" : "…", u > 0.8 ? "1" : "…"]);
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Rectified Flow: Straight Paths from Noise to Data", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Liu, Gong & Liu, ICLR 2023 — train on straight chords, reflow twice, then generate in a single step.",
      { "font-size": 16, fill: C.sub });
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