/* assets/anim/mipnerf360-cvpr2022.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/controlnet-iccv2023.js (same scaffold).
 * Usage: <script src="assets/anim/mipnerf360-cvpr2022.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956", purple: "#a78bfa", pink: "#f472b6"
  };
  var MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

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
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }
  function chip(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: fill || "#12141a", stroke: col, "stroke-width": 1.4 }, g);
  }
  function tok(g, x, y, label, col, w) {
    w = w || 64;
    chip(g, x, y, w, 26, col);
    TX(g, x + w / 2, y + 18, label, { "font-size": 12.5, "text-anchor": "middle", fill: col, "font-weight": 700, "font-family": MONO });
    return w;
  }
  function bar(g, x, y, w, h, frac, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 4, fill: "#12141a", stroke: C.line }, g);
    return S("rect", { x: x, y: y, width: Math.max(2, w * frac), height: h, rx: 4, fill: col, opacity: 0.85 }, g);
  }

  /* ================= scene 1 — unbounded scenes break NeRF ================= */
  step(
    "NeRF shines on bounded objects on a turntable, but real scenes are unbounded: the camera rotates a full 360 degrees and content exists at every distance. One coordinate space must hold near furniture and far mountains, uniform ray samples waste most intervals on empty air, and few-view ambiguity invites floaters and collapsed backgrounds.",
    "the problem · NeRF only worked inside a bounded box",
    function (g) {
      var cam = S("g", { opacity: 0 }, g);
      var cx = 190, cy = 250, i, ang;
      for (i = 0; i < 14; i++) {
        ang = (i / 14) * Math.PI * 2;
        S("line", { x1: cx, y1: cy, x2: cx + 165 * Math.cos(ang), y2: cy + 165 * Math.sin(ang), stroke: C.line, "stroke-width": 1 }, cam);
      }
      dot(cam, cx, cy, 7, C.blue);
      TX(cam, cx, cy + 26, "camera", { "font-size": 12, "text-anchor": "middle", fill: C.blue });
      chip(cam, cx + 40, cy - 14, 26, 28, C.orange);
      TX(cam, cx + 53, cy + 30, "near fence", { "font-size": 11, "text-anchor": "middle", fill: C.orange });
      S("polygon", { points: (cx - 150) + "," + (cy + 20) + " " + (cx - 110) + "," + (cy - 40) + " " + (cx - 70) + "," + (cy + 20), fill: C.gray, opacity: 0.9 }, cam);
      TX(cam, cx - 110, cy + 42, "far mountains", { "font-size": 11, "text-anchor": "middle", fill: C.sub });
      var probs = S("g", { opacity: 0 }, g);
      var rows = [
        ["1 COORDINATE SPACE", C.red, "near + far scenery share one encoding; one renders blurry"],
        ["WASTED SAMPLES", C.orange, "uniform t-spacing wastes most intervals on empty air"],
        ["AMBIGUITY", C.purple, "little parallax at distance: floaters, collapsed backgrounds"]
      ];
      for (i = 0; i < 3; i++) {
        chip(probs, 420, 118 + i * 88, 480, 76, rows[i][1]);
        TX(probs, 438, 144 + i * 88, (i + 1) + ". " + rows[i][0], { "font-size": 13, fill: rows[i][1], "font-weight": 700 });
        TX(probs, 438, 166 + i * 88, rows[i][2], { "font-size": 12.5, fill: C.sub });
      }
      var band = S("g", { opacity: 0 }, g);
      chip(band, 420, 388 - 4, 480, 0.0001, C.line);
      var ctr = makeCounters(g, [
        { x: 190, c: C.blue, label: "camera direction" },
        { x: 660, c: C.teal, label: "unbounded scenes captured" }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp(t / 0.35, 0, 1)), b = ease(clamp((t - 0.3) / 0.35, 0, 1)),
              c = ease(clamp((t - 0.7) / 0.3, 0, 1));
          cam.setAttribute("opacity", a);
          probs.setAttribute("opacity", b);
          ctr.set([c > 0.5 ? "360 deg" : "-", c > 0.8 ? "9 scenes" : "-"]);
        }
      };
    }
  );

  /* ================= scene 2 — contract the scene ================= */
  step(
    "The fix starts with a nonlinear warp (Eq 10): points within radius 1 keep their coordinates; beyond that, radius r maps to 2 - 1/r along the same direction, so ALL space fits in a ball of radius 2. mip-NeRF's Gaussians ride along Kalman-style: means through the warp, covariances through its Jacobian (Eq 9).",
    "idea 1 · contract the scene into a ball of radius 2",
    function (g) {
      var plot = S("g", { opacity: 0 }, g);
      var ox = 210, oy = 265, unit = 46;
      S("circle", { cx: ox, cy: oy, r: 2 * unit, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.6 }, plot);
      S("circle", { cx: ox, cy: oy, r: unit, fill: "rgba(90,167,240,0.12)", stroke: C.blue, "stroke-width": 1.6 }, plot);
      dot(plot, ox, oy, 5, C.blue);
      TX(plot, ox, oy + 2 * unit + 24, "ball of radius 2 (orange) · untouched core r <= 1 (blue)", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      var pts = [3, 6, 12, 25], arrowsG = S("g", { opacity: 0 }, plot), i;
      for (i = 0; i < 4; i++) {
        var ang = -0.5 - i * 0.55;
        var px = ox + (2 * unit + 20 + i * 16) * Math.cos(ang), py = oy + (2 * unit + 20 + i * 16) * Math.sin(ang);
        var qx = ox + (2 * unit - 3) * Math.cos(ang), qy = oy + (2 * unit - 3) * Math.sin(ang);
        dot(plot, px, py, 5, C.gray);
        arrow(arrowsG, px, py, qx, qy, C.red);
        dot(plot, qx, qy, 4, C.teal);
      }
      TX(plot, 40, 118, "far points squeeze against the boundary", { "font-size": 12, fill: C.red, "font-weight": 700 });
      var eq = S("g", { opacity: 0 }, g);
      chip(eq, 470, 118, 430, 92, C.teal);
      TX(eq, 488, 144, "contract(x)   (Eq 10)", { "font-size": 13.5, fill: C.teal, "font-weight": 700, "font-family": MONO });
      TX(eq, 488, 170, "x                    if ||x|| <= 1", { "font-size": 13.5, fill: C.ink, "font-family": MONO });
      TX(eq, 488, 192, "(2 - 1/||x||) * x/||x||   if ||x|| > 1", { "font-size": 13.5, fill: C.ink, "font-family": MONO });
      var kal = S("g", { opacity: 0 }, g);
      chip(kal, 470, 226, 430, 74, C.blue);
      TX(kal, 488, 252, "Gaussians ride along  (Eq 9)", { "font-size": 13.5, fill: C.blue, "font-weight": 700, "font-family": MONO });
      TX(kal, 488, 278, "f(mu, Sigma) = ( f(mu), J Sigma J^T )", { "font-size": 13.5, fill: C.ink, "font-family": MONO });
      var notes = S("g", { opacity: 0 }, g);
      TX(notes, 488, 322, "near room: pixels unchanged; distant street:", { "font-size": 12.5, fill: C.sub });
      TX(notes, 488, 342, "compressed but still inside the encoding range", { "font-size": 12.5, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 210, c: C.orange, label: "all space now fits a ball of radius" },
        { x: 685, c: C.teal, label: "radius map beyond r = 1" }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp(t / 0.3, 0, 1)), b = ease(clamp((t - 0.25) / 0.3, 0, 1)),
              c = ease(clamp((t - 0.5) / 0.25, 0, 1)), d = ease(clamp((t - 0.75) / 0.25, 0, 1));
          plot.setAttribute("opacity", a);
          arrowsG.setAttribute("opacity", b);
          eq.setAttribute("opacity", c);
          kal.setAttribute("opacity", c);
          notes.setAttribute("opacity", d);
          ctr.set([d > 0.5 ? "2" : "-", d > 0.8 ? "2 - 1/r" : "-"]);
        }
      };
    }
  );

  /* ================= scene 3 — sample in inverse depth ================= */
  step(
    "Contraction alone is not enough: where ray intervals land matters as much. mip-NeRF 360 maps ray distance t through g(x) = 1/x and samples uniformly in s (Eq 11), so intervals are linear in disparity - dense near the camera, sparse far away - and every resampling inherits that spacing. Together with contract(), far regions finally get proportionate samples.",
    "idea 1 (cont.) · sample uniformly in inverse depth",
    function (g) {
      var x0 = 120, x1 = 840, surf = x0 + 0.42 * (x1 - x0), i;
      var ray = S("g", { opacity: 0 }, g);
      S("line", { x1: x0, y1: 200, x2: x1, y2: 200, stroke: C.sub, "stroke-width": 2 }, ray);
      dot(ray, x0, 200, 6, C.blue);
      TX(ray, x0, 178, "camera", { "font-size": 11.5, "text-anchor": "middle", fill: C.blue });
      S("line", { x1: surf, y1: 120, x2: surf, y2: 260, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4" }, ray);
      TX(ray, surf + 8, 132, "surface", { "font-size": 11.5, fill: C.teal });
      TX(ray, x1, 178, "far", { "font-size": 11.5, "text-anchor": "end", fill: C.dim });
      var rowA = S("g", { opacity: 0 }, g), rowB = S("g", { opacity: 0 }, g);
      TX(rowA, x0 - 14, 246, "uniform t", { "font-size": 12, "text-anchor": "end", fill: C.orange, "font-weight": 700 });
      TX(rowB, x0 - 14, 320, "uniform s = 1/t", { "font-size": 12, "text-anchor": "end", fill: C.teal, "font-weight": 700 });
      for (i = 0; i <= 12; i++) {
        var xa = x0 + (i / 12) * (x1 - x0);
        S("line", { x1: xa, y1: 232, x2: xa, y2: 252, stroke: C.orange, "stroke-width": 2 }, rowA);
      }
      var sPos = [0, 0.16, 0.29, 0.40, 0.48, 0.55, 0.61, 0.66, 0.70, 0.74, 0.77, 0.80, 1];
      for (i = 0; i < sPos.length; i++) {
        var xb = x0 + sPos[i] * (x1 - x0);
        S("line", { x1: xb, y1: 306, x2: xb, y2: 326, stroke: C.teal, "stroke-width": 2 }, rowB);
      }
      var notes = S("g", { opacity: 0 }, g);
      chip(notes, 120, 350, 340, 46, C.orange);
      TX(notes, 134, 370, "t: even ticks, but most intervals", { "font-size": 12, fill: C.sub });
      TX(notes, 134, 388, "sit past the surface, in empty air", { "font-size": 12, fill: C.sub });
      chip(notes, 480, 350, 360, 46, C.teal);
      TX(notes, 494, 370, "s: samples follow disparity, resampling", { "font-size": 12, fill: C.sub });
      TX(notes, 494, 388, "inherits it - co-designed with contract()", { "font-size": 12, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 290, c: C.teal, label: "the warp g(x) that defines s" },
        { x: 670, c: C.orange, label: "even detail near and far" }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp(t / 0.25, 0, 1)), b = ease(clamp((t - 0.2) / 0.3, 0, 1)),
              c = ease(clamp((t - 0.45) / 0.3, 0, 1)), d = ease(clamp((t - 0.75) / 0.25, 0, 1));
          ray.setAttribute("opacity", a);
          rowA.setAttribute("opacity", b);
          rowB.setAttribute("opacity", c);
          notes.setAttribute("opacity", d);
          ctr.set([d > 0.5 ? "1/x" : "-", d > 0.8 ? "balanced" : "-"]);
        }
      };
    }
  );

  /* ================= scene 4 — two MLPs, online distillation ================= */
  step(
    "Instead of mip-NeRF's single MLP queried at every scale, two nets train jointly (Fig 3): a small proposal MLP (4 layers, 256 units, density only) at 64 samples, resampled twice, then one large NeRF MLP (8 layers, 1024 units) at 32 samples renders the image. L_prop forces the proposal histogram to ENVELOPE the NeRF histogram, stop-gradient on the NeRF side - online distillation of occupancy.",
    "idea 2 · small proposal net + large NeRF net, distilled online",
    function (g) {
      var flow = S("g", { opacity: 0 }, g), i;
      var boxes = [
        ["ray", 70, 118, C.blue],
        ["IPE", 208, 118, C.purple],
        ["proposal MLP", 322, 108, C.orange],
        ["NeRF MLP", 590, 108, C.teal],
        ["image", 830, 118, C.ink]
      ];
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i], w = b[0] === "proposal MLP" || b[0] === "NeRF MLP" ? 130 : 86;
        chip(flow, b[1], b[2], w, 44, b[3]);
        TX(flow, b[1] + w / 2, b[2] + 27, b[0], { "font-size": 13, "text-anchor": "middle", fill: b[3], "font-weight": 700, "font-family": MONO });
      }
      TX(flow, 387, 100, "4 x 256", { "font-size": 11, "text-anchor": "middle", fill: C.orange });
      TX(flow, 655, 100, "8 x 1024", { "font-size": 11, "text-anchor": "middle", fill: C.teal });
      arrow(flow, 160, 140, 204, 140, C.sub);
      arrow(flow, 298, 140, 318, 140, C.sub);
      arrow(flow, 456, 140, 586, 140, C.sub);
      arrow(flow, 724, 140, 826, 140, C.sub);
      var resamp = S("g", { opacity: 0 }, flow);
      chip(resamp, 470, 108, 100, 44, C.gray);
      TX(resamp, 520, 126, "resample", { "font-size": 11.5, "text-anchor": "middle", fill: C.ink });
      TX(resamp, 520, 143, "64 samps x2", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim });
      TX(resamp, 512, 176, "32 samples", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      var hist = S("g", { opacity: 0 }, g);
      S("line", { x1: 70, y1: 340, x2: 520, y2: 340, stroke: C.line, "stroke-width": 1.5 }, hist);
      var steps = [[120, 180, 40], [250, 250, 55], [420, 330, 35]];
      for (i = 0; i < steps.length; i++) {
        var s = steps[i];
        S("rect", { x: s[0] - s[2] / 2, y: s[1], width: s[2], height: 340 - s[1], fill: "rgba(238,243,248,0.75)" }, hist);
      }
      S("rect", { x: 96, y: 164, width: 190, height: 176, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 4" }, hist);
      S("rect", { x: 396, y: 314, width: 70, height: 26, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 4" }, hist);
      TX(hist, 215, 200, "ink = NeRF weights", { "font-size": 11.5, fill: C.ink });
      TX(hist, 280, 372, "envelope (orange) must cover them", { "font-size": 11.5, fill: C.orange });
      var lp = S("g", { opacity: 0 }, g);
      chip(lp, 560, 216, 340, 100, C.orange);
      TX(lp, 576, 242, "L_prop  (Eq 13)", { "font-size": 13, fill: C.orange, "font-weight": 700, "font-family": MONO });
      TX(lp, 576, 266, "penalize w_i beyond the proposal", { "font-size": 12, fill: C.sub });
      TX(lp, 576, 284, "bound; stop-grad on the NeRF side", { "font-size": 12, fill: C.sub });
      TX(lp, 576, 306, "big net leads, small net follows", { "font-size": 12, fill: C.ink });
      var ab = S("g", { opacity: 0 }, g);
      chip(ab, 560, 330, 340, 58, C.teal);
      TX(ab, 576, 352, "no proposal MLP: same quality,", { "font-size": 12, fill: C.sub });
      TX(ab, 576, 370, "but 18.89h vs 7.09h training (Table 2)", { "font-size": 12, fill: C.teal, "font-family": MONO });
      var ctr = makeCounters(g, [
        { x: 290, c: C.orange, label: "samples per proposal / NeRF eval" },
        { x: 685, c: C.teal, label: "training time with / without proposal" }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp(t / 0.3, 0, 1)), b = ease(clamp((t - 0.25) / 0.3, 0, 1)),
              c = ease(clamp((t - 0.5) / 0.25, 0, 1)), d = ease(clamp((t - 0.75) / 0.25, 0, 1));
          flow.setAttribute("opacity", a);
          resamp.setAttribute("opacity", a);
          hist.setAttribute("opacity", b);
          lp.setAttribute("opacity", c);
          ab.setAttribute("opacity", d);
          ctr.set([d > 0.5 ? "64 -> 32" : "-", d > 0.8 ? "7.1h / 18.9h" : "-"]);
        }
      };
    }
  );

  /* ================= scene 5 — distortion loss kills floaters ================= */
  step(
    "Few-view 360-degree captures are ambiguous, and the model fills gaps with semi-transparent floaters or collapses distant surfaces. The distortion loss (Eq 14) integrates w(u)w(v)|u-v| along each ray: mass is squeezed into few, narrow intervals. It barely moves PSNR (24.41 vs 24.37) - but it is what makes the scene clean (Fig 5).",
    "idea 3 · a distortion prior that removes floaters",
    function (g) {
      var panels = [
        { x: 70, title: "no L_dist", col: C.red, ssim: "SSIM 0.687", note: "floaters + collapsed bg" },
        { x: 370, title: "+ noise injection", col: C.orange, ssim: "SSIM 0.655", note: "partly fixed, blurrier" },
        { x: 670, title: "+ L_dist (ours)", col: C.teal, ssim: "SSIM 0.687", note: "clean, solid depths" }
      ];
      var gs = [], i, j;
      for (i = 0; i < 3; i++) {
        var p = panels[i], pg = S("g", { opacity: 0 }, g);
        gs.push(pg);
        chip(pg, p.x, 112, 240, 200, p.col);
        TX(pg, p.x + 14, 136, p.title, { "font-size": 12.5, fill: p.col, "font-weight": 700 });
        S("line", { x1: p.x + 20, y1: 250, x2: p.x + 220, y2: 250, stroke: C.line, "stroke-width": 1.5 }, pg);
        dot(pg, p.x + 24, 250, 5, C.blue);
        S("rect", { x: p.x + 150, y: 232, width: 60, height: 18, fill: C.teal, opacity: 0.85 }, pg);
        if (i === 0) {
          dot(pg, p.x + 60, 180, 5, C.red);
          dot(pg, p.x + 95, 210, 4, C.red);
          dot(pg, p.x + 120, 165, 4, C.red);
          S("rect", { x: p.x + 60, y: 246, width: 30, height: 6, fill: C.red, opacity: 0.7 }, pg);
          arrow(pg, p.x + 205, 240, p.x + 165, 246, C.red, "4 3");
        } else if (i === 1) {
          dot(pg, p.x + 75, 190, 4, C.orange);
          dot(pg, p.x + 110, 205, 4, C.orange);
          dot(pg, p.x + 135, 185, 3.5, C.orange);
        }
        TX(pg, p.x + 14, 286, p.ssim, { "font-size": 13, fill: p.col, "font-weight": 700, "font-family": MONO });
        TX(pg, p.x + 14, 306, p.note, { "font-size": 11.5, fill: C.sub });
      }
      TX(gs[0], 182, 160, "floaters", { "font-size": 11, "text-anchor": "middle", fill: C.red });
      TX(gs[0], 190, 274, "collapse", { "font-size": 11, "text-anchor": "middle", fill: C.red });
      var eq = S("g", { opacity: 0 }, g);
      chip(eq, 70, 336, 840, 52, C.teal);
      TX(eq, 88, 358, "L_dist(s, w) = integral of w(u) w(v) |u - v| over the ray", { "font-size": 13.5, fill: C.ink, "font-family": MONO });
      TX(eq, 88, 380, "= pair-midpoint distances + interval widths   (lambda = 0.01, Table 2)", { "font-size": 12, fill: C.dim, "font-family": MONO });
      var ctr = makeCounters(g, [
        { x: 290, c: C.teal, label: "weight of the regularizer" },
        { x: 685, c: C.red, label: "metric cost of removing it" }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp(t / 0.22, 0, 1)), b = ease(clamp((t - 0.18) / 0.22, 0, 1)),
              c = ease(clamp((t - 0.4) / 0.25, 0, 1)), d = ease(clamp((t - 0.72) / 0.28, 0, 1));
          gs[0].setAttribute("opacity", a);
          gs[1].setAttribute("opacity", b);
          gs[2].setAttribute("opacity", c);
          eq.setAttribute("opacity", d);
          ctr.set([d > 0.5 ? "0.01" : "-", d > 0.8 ? "~0 PSNR" : "-"]);
        }
      };
    }
  );

  /* ================= scene 6 — punchline ================= */
  step(
    "On 9 unbounded 360-degree scenes mip-NeRF 360 reaches 27.69 PSNR / 0.792 SSIM / 0.237 LPIPS with 9.9M params in 6.89 hours - beating every prior NeRF variant and the capacity-matched big-MLP baselines that take ~20 hours. Versus mip-NeRF: 57% lower mean squared error for 2.17x its training time.",
    "result · 27.69 PSNR on unbounded scenes, a third of the time",
    function (g) {
      var rows = [
        ["NeRF", 23.85, C.gray],
        ["mip-NeRF", 24.04, C.gray],
        ["NeRF++", 25.11, C.gray],
        ["Stable View Synthesis", 25.33, C.purple],
        ["NeRF++ big MLP (19.88h)", 26.39, C.gray],
        ["mip-NeRF 360 (6.89h)", 27.69, C.teal]
      ];
      var bars = [], labels = [], i;
      var bx = 300, bw = 480, lo = 23.4, hi = 28.0;
      for (i = 0; i < rows.length; i++) {
        TX(g, 288, 132 + i * 42, rows[i][0], { "font-size": 13, fill: i === 5 ? C.ink : C.sub, "text-anchor": "end", "font-weight": i === 5 ? 700 : 400 });
        bars.push(bar(g, bx, 118 + i * 42, bw, 20, 0.001, rows[i][2]));
        labels.push(TX(g, bx + 8, 133 + i * 42, "", { "font-size": 12.5, fill: C.ink, "font-weight": 700, "font-family": MONO }));
      }
      TX(g, 40, 100, "TEST PSNR (Table 1)", { "font-size": 13, fill: C.dim, "font-weight": 700 });
      var chips = S("g", { opacity: 0 }, g);
      tok(chips, 300, 358, "57% lower MSE vs mip-NeRF", C.teal, 218);
      tok(chips, 530, 358, "2.17x mip-NeRF train time", C.orange, 200);
      tok(chips, 742, 358, "vs ~20h for 9M baselines", C.blue, 178);
      var ctr = makeCounters(g, [
        { x: 290, c: C.teal, label: "PSNR, unbounded 9-scene average" },
        { x: 685, c: C.blue, label: "SSIM" }
      ]);
      return {
        update: function (t) {
          var i, f;
          for (i = 0; i < rows.length; i++) {
            f = ease(clamp((t - i * 0.09) / 0.4, 0, 1));
            var frac = (rows[i][1] - lo) / (hi - lo);
            bars[i].setAttribute("width", Math.max(2, bw * frac * f));
            labels[i].textContent = f > 0.6 ? rows[i][1].toFixed(2) : "";
          }
          var d = ease(clamp((t - 0.7) / 0.3, 0, 1));
          chips.setAttribute("opacity", d);
          ctr.set([d > 0.5 ? "27.69" : "-", d > 0.8 ? "0.792" : "-"]);
        }
      };
    }
  );

  var DUR = 2600, HOLD = 500;
  function mount(el) {
    var qs = new URLSearchParams(window.location.search);
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    (el || document.body).appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "MIP-NERF 360", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Barron, Mildenhall, Verbin, Srinivasan, Hedman (Google) · CVPR 2022 | unbounded anti-aliased radiance fields", { "font-size": 14, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, st: st, api: st.build(g) };
    });
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:8px 18px;border-radius:10px;border:1px solid #232c37;background:#161c24;color:#eef3f8;font-size:15px;cursor:pointer}" +
      ".pwa-nav{background:#3b82f6!important;border-color:#3b82f6!important;color:#fff!important;font-weight:700}" +
      ".pwa-play{background:#2dd4bf!important;border-color:#2dd4bf!important;color:#04231c!important;font-weight:700}" +
      ".pwa-cap{flex:1 1 320px;font-size:14.5px;line-height:1.45;color:#c6d2dd;min-width:220px}" +
      ".pwa-ind{font-size:13px;color:#66737f;white-space:nowrap}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    root.appendChild(ctl);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      if (cls) b.setAttribute("class", cls);
      if (title) b.setAttribute("title", title);
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("‹ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ›", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.setAttribute("class", "pwa-cap");
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.setAttribute("class", "pwa-ind");
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(qs.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      root.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();