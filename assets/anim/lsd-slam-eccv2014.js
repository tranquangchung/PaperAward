/* LSD-SLAM (ECCV 2014) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/lsd-slam-eccv2014.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — small-baseline stereo → semi-dense depth ============ */
  step("Two nearly identical frames, a tiny baseline: triangulate per pixel.",
    "Semi-dense inverse depth: only pixels with strong intensity gradients get depth + variance V_i",
    function (g) {
      /* left: two cameras + target point */
      var camA = { x: 110, y: 190 }, camB = { x: 175, y: 190 }, P = { x: 545, y: 330 };
      function camera(cx, cy, col, label) {
        S("rect", { x: cx - 16, y: cy - 11, width: 32, height: 22, rx: 4, fill: "none", stroke: col, "stroke-width": 2 }, g);
        S("circle", { cx: cx + 20, cy: cy, r: 4, fill: col }, g);
        TX(g, cx - 16, cy + 34, label, { "font-size": 14, fill: col });
      }
      camera(camA.x, camA.y, C.blue, "frame t");
      camera(camB.x, camB.y, C.teal, "frame t+1");
      var rayA = S("line", { x1: camA.x + 20, y1: camA.y, x2: camA.x + 20, y2: camA.y, stroke: C.blue, "stroke-width": 1.5, opacity: 0.8 }, g);
      var rayB = S("line", { x1: camB.x + 20, y1: camB.y, x2: camB.x + 20, y2: camB.y, stroke: C.teal, "stroke-width": 1.5, opacity: 0.8 }, g);
      var pt = S("circle", { cx: P.x, cy: P.y, r: 0, fill: C.orange }, g);
      var bl = S("line", { x1: camA.x + 20, y1: camA.y - 26, x2: camB.x + 20, y2: camB.y - 26, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, camA.x + 8, camA.y - 34, "baseline b", { "font-size": 13, fill: C.dim });
      var depthTx = TX(g, 452, 376, "D = b / disparity", { "font-size": 16, fill: C.orange, opacity: 0 });
      TX(g, 90, 420, "Tracked frames (SE(3)) give tiny, known baselines —", { "font-size": 15, fill: C.dim });
      TX(g, 90, 442, "no calibration rig needed.", { "font-size": 15, fill: C.dim });

      /* right: semi-dense grid */
      var gx = 660, gy = 150, cols = 12, rows = 8, pitch = 21;
      TX(g, gx, gy - 14, "semi-dense depth map", { "font-size": 15, fill: C.sub });
      var cells = [], i, j;
      for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
        var strong = Math.abs(Math.sin(i * 0.9 + 0.4) + Math.cos(j * 1.25)) > 0.85;
        var shade = 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + j * 0.8));
        var col2 = strong
          ? "rgb(" + Math.round(30 + 40 * shade) + "," + Math.round(120 + 90 * shade) + "," + Math.round(110 + 60 * shade) + ")"
          : "#1a2129";
        cells.push({
          el: S("rect", { x: gx + i * pitch, y: gy + j * pitch, width: pitch - 3, height: pitch - 3, rx: 2, fill: col2, opacity: 0 }, g),
          on: strong, ord: (i * 7 + j * 3) % 24
        });
      }
      S("rect", { x: gx - 2, y: gy - 2, width: cols * pitch + 2, height: rows * pitch + 2, fill: "none", stroke: C.line, "stroke-width": 1, rx: 4 }, g);
      TX(g, gx, gy + rows * pitch + 22, "dark = no gradient → no depth", { "font-size": 13, fill: C.dim });

      return {
        update: function (t) {
          var ra = ease(clamp(t / 0.35, 0, 1)), rb = ease(clamp((t - 0.1) / 0.35, 0, 1));
          rayA.setAttribute("x2", lerp(camA.x + 20, P.x, ra)); rayA.setAttribute("y2", lerp(camA.y, P.y, ra));
          rayB.setAttribute("x2", lerp(camB.x + 20, P.x, rb)); rayB.setAttribute("y2", lerp(camB.y, P.y, rb));
          pt.setAttribute("r", 6 * ease(clamp((t - 0.4) / 0.2, 0, 1)));
          depthTx.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          bl.setAttribute("opacity", 0.9);
          for (var k = 0; k < cells.length; k++) {
            var c = cells[k];
            c.el.setAttribute("opacity", c.on ? ease(clamp((t - 0.3 - c.ord * 0.02) / 0.15, 0, 1)) : 0);
          }
        }
      };
    });

  /* ============ scene 2 — variance-normalized weights ============ */
  step("Each residual is divided by its variance — with the toy numbers, an uncertain pixel loses ~98x of its weight.",
    "σ²rp = 2σI² + (∂rp/∂D)²·V_i  with σI² = 0.001 and ∂r/∂D = 30: pixel A (V=0.0001) → 0.092, pixel B (V=0.01) → 9.002",
    function (g) {
      TX(g, 80, 122, "σ²rp = 2σI² + (∂rp/∂D)² · V_i", { "font-size": 22, fill: C.ink, "font-weight": 700 });
      TX(g, 80, 148, "intensity noise 2σI² = 0.002   ·   gradient ∂r/∂D = 30   ·   weight w = 1/σ²rp", { "font-size": 15, fill: C.dim });

      function card(y, title, col, lines, wfrac) {
        S("rect", { x: 80, y: y, width: 400, height: 104, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 100, y + 28, title, { "font-size": 17, "font-weight": 700, fill: col });
        TX(g, 100, y + 52, lines[0], { "font-size": 15, fill: C.sub });
        TX(g, 100, y + 72, lines[1], { "font-size": 15, fill: C.sub });
        S("rect", { x: 100, y: y + 82, width: 360, height: 9, rx: 4, fill: "#1a2129" }, g);
        return S("rect", { x: 100, y: y + 82, width: 0, height: 9, rx: 4, fill: col }, g);
      }
      var barA = card(170, "Pixel A — confident depth (V = 0.0001)", C.teal,
        ["σ²rp = 0.002 + 900·0.0001 = 0.092", "weight w = 1/0.092 = 10.87"], 326 / 360);
      var barB = card(290, "Pixel B — depth noise dominates (V = 0.01)", C.red,
        ["σ²rp = 0.002 + 900·0.01 = 9.002", "weight w = 1/9.002 = 0.111"], 4 / 360);

      var ratio = TX(g, 690, 235, "≈98×", { "font-size": 64, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var sub1 = TX(g, 690, 275, "weight ratio (10.87 vs 0.111)", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var sub2 = TX(g, 690, 330, "With the toy numbers, one depth-noisy pixel is silenced 98×,", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var sub3 = TX(g, 690, 352, "so bad depth cannot corrupt the pose.", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var rotTx = TX(g, 690, 415, "Pure rotation? ∂r/∂D = 0 → all pixels weigh equally.", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 });

      return {
        update: function (t) {
          barA.setAttribute("width", 360 * barAfrac(t, 0.25));
          barB.setAttribute("width", Math.max(4, 360 * (4 / 360) * ease(clamp((t - 0.3) / 0.25, 0, 1))));
          var pop = ease(clamp((t - 0.55) / 0.2, 0, 1));
          ratio.setAttribute("opacity", pop);
          sub1.setAttribute("opacity", pop);
          sub2.setAttribute("opacity", ease(clamp((t - 0.65) / 0.15, 0, 1)));
          sub3.setAttribute("opacity", ease(clamp((t - 0.7) / 0.15, 0, 1)));
          rotTx.setAttribute("opacity", ease(clamp((t - 0.8) / 0.15, 0, 1)));
        }
      };
      function barAfrac(tt, start) { return ease(clamp((tt - start) / 0.25, 0, 1)) * (326 / 360); }
    });

  /* ============ scene 3 — keyframe Sim(3) alignment ============ */
  step("Scale is ambiguous monocularly — so LSD-SLAM stores it explicitly, in the edge.",
    "Rescale mean inverse depth to 1; the scale factor s lives in the Sim(3) edge — no absolute scale needed",
    function (g) {
      TX(g, 80, 122, "Two keyframes, same scene, different distance", { "font-size": 20, "font-weight": 700, fill: C.ink });

      function kf(x, label) {
        S("rect", { x: x, y: 150, width: 180, height: 120, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, x + 6, 292, label, { "font-size": 14, fill: C.sub });
        return x;
      }
      kf(80, "K1: mean inverse depth 0.5");
      kf(320, "K2: was mean inverse depth 2.0 (closer)");
      /* depth bars inside thumbnails: height ∝ mean inverse depth */
      S("rect", { x: 105, y: 232, width: 26, height: 25, rx: 3, fill: C.blue, opacity: 0.85 }, g);
      var barK2 = S("rect", { x: 345, y: 182, width: 26, height: 75, rx: 3, fill: C.orange, opacity: 0.85 }, g);
      TX(g, 145, 250, "far", { "font-size": 13, fill: C.dim });
      var invTx = TX(g, 385, 175, "inv depth 2.0", { "font-size": 13, fill: C.orange });
      var sBadge = TX(g, 385, 250, "s = 2 → edge", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var note1 = TX(g, 80, 330, "Rescale K2 so mean inverse depth = 1 (÷2):", { "font-size": 15, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 80, 352, "the factor s is not thrown away — it lives in the edge.", { "font-size": 15, fill: C.sub, opacity: 0 });

      /* right: pose graph */
      var n1 = { x: 620, y: 350 }, n2 = { x: 730, y: 210 }, n3 = { x: 855, y: 330 };
      function edge(a, b, dash) {
        return S("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: C.line, "stroke-width": 2, "stroke-dasharray": dash || "none" }, g);
      }
      var e1 = edge(n1, n2), e2 = edge(n2, n3);
      function node(p, lab) {
        var c = S("circle", { cx: p.x, cy: p.y, r: 14, fill: "#131a22", stroke: C.teal, "stroke-width": 2.5 }, g);
        TX(g, p.x - 9, p.y + 5, lab, { "font-size": 13, "font-weight": 700, fill: C.ink });
        return c;
      }
      node(n1, "K1"); node(n2, "K2"); node(n3, "K3");
      var eLab = TX(g, 640, 265, "Sim(3): ξ, s", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var eLab2 = TX(g, 785, 258, "SE(2)-ish edge", { "font-size": 13, fill: C.dim, opacity: 0 });

      return {
        update: function (t) {
          var res = ease(clamp((t - 0.25) / 0.3, 0, 1));
          barK2.setAttribute("height", lerp(75, 37.5, res));
          barK2.setAttribute("y", lerp(182, 220, res));
          invTx.textContent = res > 0.99 ? "inv depth 1.0" : "inv depth " + lerp(2.0, 1.0, res).toFixed(1);
          sBadge.setAttribute("opacity", ease(clamp((t - 0.55) / 0.15, 0, 1)));
          note1.setAttribute("opacity", ease(clamp((t - 0.5) / 0.15, 0, 1)));
          note2.setAttribute("opacity", ease(clamp((t - 0.58) / 0.15, 0, 1)));
          var pop = ease(clamp((t - 0.62) / 0.18, 0, 1));
          eLab.setAttribute("opacity", pop);
          eLab2.setAttribute("opacity", ease(clamp((t - 0.72) / 0.15, 0, 1)));
          e1.setAttribute("stroke", pop > 0.5 ? C.teal : C.line);
          e1.setAttribute("stroke-width", 2 + 1.5 * pop);
        }
      };
    });

  /* ============ scene 4 — reciprocal check + loop closure over 500 m ============ */
  step("A loop candidate must survive a reciprocal check before it touches the graph.",
    "Pose graph over 500 m, 640×480 @ 30 Hz — accepted loops fold drift out of every connected edge",
    function (g) {
      TX(g, 80, 122, "Back at the start after 500 m — does the map close?", { "font-size": 20, "font-weight": 700, fill: C.ink });

      /* trajectory nodes */
      var nodes = [], i;
      for (i = 0; i <= 6; i++) nodes.push({ x: 110 + i * 123, y: 400 - 46 * Math.sin(i * 0.52) });
      var main = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 2.5, points: "" }, g);
      var ghost = S("polyline", { fill: "none", stroke: C.dim, "stroke-width": 2, opacity: 0.7, points: "" }, g);
      var dots = nodes.map(function (p) { return S("circle", { cx: p.x, cy: p.y, r: 5, fill: C.teal }, g); });
      function pts(off, sc) {
        return nodes.map(function (p, k) {
          return (p.x * 1 + off) + "," + (p.y + off * 0.7 + (sc - 1) * (p.y - 350));
        }).join(" ");
      }

      /* loop candidate edge (node 0 ↔ node 6) */
      var path = S("path", {
        d: "M " + nodes[0].x + " " + (nodes[0].y - 8) + " C 250 180, 730 180, " + nodes[6].x + " " + (nodes[6].y - 8),
        fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0
      }, g);

      /* reciprocal check badge */
      var badge = S("rect", { x: 372, y: 236, width: 216, height: 62, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      var b1 = TX(g, 480, 262, "reciprocal check", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var b2 = TX(g, 480, 284, "track back → compare (χ²)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var okTx = TX(g, 606, 262, "✓", { "font-size": 26, "font-weight": 800, fill: C.teal, opacity: 0 });

      var note = TX(g, 80, 460, "Drifted copy snaps back: every Sim(3) edge on the loop is corrected.", { "font-size": 15, fill: C.dim, opacity: 0 });

      return {
        update: function (t) {
          var grow = ease(clamp(t / 0.35, 0, 1));
          var vis = Math.max(2, Math.round(grow * 7));
          var pm = "", pg = "";
          for (var k = 0; k < vis; k++) {
            pm += (nodes[k].x) + "," + (nodes[k].y) + " ";
            var drift = (k / 6) * 30;
            pg += (nodes[k].x + drift * 0.6) + "," + (nodes[k].y + drift) + " ";
          }
          main.setAttribute("points", pm);
          ghost.setAttribute("points", pg);
          for (k = 0; k < dots.length; k++) dots[k].setAttribute("opacity", k < vis ? 1 : 0);

          var cand = ease(clamp((t - 0.3) / 0.2, 0, 1));
          path.setAttribute("opacity", cand);
          badge.setAttribute("opacity", ease(clamp((t - 0.4) / 0.15, 0, 1)));
          b1.setAttribute("opacity", ease(clamp((t - 0.42) / 0.12, 0, 1)));
          b2.setAttribute("opacity", ease(clamp((t - 0.46) / 0.12, 0, 1)));
          var ok = ease(clamp((t - 0.58) / 0.12, 0, 1));
          okTx.setAttribute("opacity", ok);
          badge.setAttribute("stroke", ok > 0.5 ? C.teal : C.line);
          path.setAttribute("stroke", ok > 0.5 ? C.teal : C.orange);
          path.setAttribute("stroke-dasharray", ok > 0.5 ? "none" : "6 5");

          var snap = ease(clamp((t - 0.68) / 0.2, 0, 1));
          ghost.setAttribute("opacity", 0.7 * (1 - snap));
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — headline: TUM RGB-D benchmark RMSE ============ */
  step("Monocular LSD-SLAM beats keypoint monocular SLAM — with only 12–116 keyframes.",
    "TUM RGB-D benchmark, absolute trajectory RMSE in cm (lower is better) — Figure 9 of the paper",
    function (g) {
      TX(g, 80, 122, "TUM benchmark — trajectory RMSE (cm)", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var groups = [
        {
          x0: 95, name: "fr2/desk",
          bars: [
            { v: 4.52, lab: "LSD", sub: "116 KF", c: C.teal },
            { v: 13.50, lab: "VO", sub: "mono [9]", c: C.sub },
            { v: 0, lab: "PTAM", sub: "fail [15]", c: C.red },
            { v: 1.77, lab: "RGB-D", sub: "sens [14]", c: C.blue },
            { v: 9.5, lab: "KPT", sub: "sens [7]", c: C.blue }
          ]
        },
        {
          x0: 545, name: "fr2/xyz",
          bars: [
            { v: 1.47, lab: "LSD", sub: "38 KF", c: C.teal },
            { v: 3.79, lab: "VO", sub: "mono [9]", c: C.sub },
            { v: 24.28, lab: "PTAM", sub: "mono [15]", c: C.sub },
            { v: 1.18, lab: "RGB-D", sub: "sens [14]", c: C.blue },
            { v: 2.6, lab: "KPT", sub: "sens [7]", c: C.blue }
          ]
        }
      ];
      var base = 396, scale = 240 / 25, bw = 52, gap = 12;
      var bars = [];
      groups.forEach(function (grp) {
        TX(g, grp.x0, 165, grp.name, { "font-size": 17, "font-weight": 700, fill: C.ink });
        S("line", { x1: grp.x0 - 8, y1: base, x2: grp.x0 + 5 * (bw + gap) + 4, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
        grp.bars.forEach(function (b, i) {
          var x = grp.x0 + i * (bw + gap);
          var r = b.v > 0
            ? S("rect", { x: x, y: base, width: bw, height: 0, rx: 3, fill: b.c, opacity: 0.9 }, g)
            : null;
          if (!r) TX(g, x + bw / 2 - 8, base - 14, "✗", { "font-size": 22, "font-weight": 800, fill: C.red, opacity: 0 });
          var vt = b.v > 0 ? TX(g, x + bw / 2, base - b.v * scale - 8, b.v.toFixed(2), { "font-size": 14, "font-weight": 700, fill: b.c, "text-anchor": "middle", opacity: 0 }) : null;
          TX(g, x + bw / 2, base + 22, b.lab, { "font-size": 13, "font-weight": 700, fill: b.c, "text-anchor": "middle" });
          TX(g, x + bw / 2, base + 40, b.sub, { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
          bars.push({ r: r, vt: vt, fail: !r ? g.lastChild : null, v: b.v, d: i * 0.1 + (grp.x0 > 300 ? 0.15 : 0) });
        });
      });
      var take = TX(g, 480, 470, "Camera-only accuracy, real-time on CPU — 3–30× better than the competing monocular methods.",
        { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });

      return {
        update: function (t) {
          bars.forEach(function (b) {
            var f = ease(clamp((t - b.d) / 0.25, 0, 1));
            if (b.r) {
              var h = b.v * scale * f;
              b.r.setAttribute("height", h);
              b.r.setAttribute("y", base - h);
              b.vt.setAttribute("opacity", f);
              b.vt.setAttribute("y", base - h - 8);
            } else if (b.fail) {
              b.fail.setAttribute("opacity", f);
            }
          });
          take.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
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
    TX(svg, 40, 54, "How LSD-SLAM maps without keypoints", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Direct pixel alignment, semi-dense depth, Sim(3) keyframe graph — 500 m in real time.",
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