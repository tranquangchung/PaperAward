/* assets/anim/tts-fid-neurips2017.js - animated explainer for
   GANs Trained by a Two Time-Scale Update Rule (NeurIPS 2017).
   Engine shared with the dpr / word2vec / glove / edm lineage.
 * Usage: <script src="assets/anim/tts-fid-neurips2017.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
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

  /* ================= scene 1 — one shared learning rate fails ================= */
  step(
    "With a single shared learning rate the discriminator and generator chase each other: both losses oscillate, and with too large steps they diverge (Figure 1 right, after Zhang 2007). At the same time there is no trustworthy measure of image quality.",
    "One shared learning rate: both losses oscillate and diverge - and nobody can measure image quality yet",
    function (g) {
      var rev = [];
      var X0 = 80, X1 = 460, MID = 250;
      S("line", { x1: X0, y1: 380, x2: X1, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: 120, x2: X0, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 270, 402, "training iterations", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var dLine = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      var gLine = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      function wave(sign, freq, phase, growth) {
        var pts = "";
        for (var i = 0; i <= 90; i++) {
          var t = i / 90;
          var amp = 8 + growth * t * t;
          var y = MID + sign * amp * Math.sin(freq * t * 19 + phase);
          pts += (X0 + t * (X1 - X0)) + "," + clamp(y, 122, 378) + " ";
        }
        return pts.trim();
      }
      TX(g, 60, 140, "D loss", { "font-size": 15, fill: C.blue });
      TX(g, 60, 162, "G loss", { "font-size": 15, fill: C.red });
      TX(g, 520, 140, "One shared learning rate", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var l1 = TX(g, 520, 178, "D and G chase each other", { "font-size": 15, fill: C.sub });
      var l2 = TX(g, 520, 206, "losses oscillate, then diverge", { "font-size": 15, fill: C.sub });
      var l3 = TX(g, 520, 234, "(Figure 1 right, Zhang 2007)", { "font-size": 14, fill: C.dim });
      var l4 = TX(g, 520, 282, "and no metric yet says whether", { "font-size": 15, fill: C.sub });
      var l5 = TX(g, 520, 306, "the generated images improve", { "font-size": 15, fill: C.sub });
      rev.push([l1, 0.25], [l2, 0.45], [l3, 0.6], [l4, 0.75], [l5, 0.85]);
      var ctr = makeCounters(g, [
        { x: 240, c: C.ink, label: "shared lr" },
        { x: 480, c: C.red, label: "oscillation amplitude" },
        { x: 720, c: C.orange, label: "converges?" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          dLine.setAttribute("points", wave(1, 3.0, 0, 20 + 150 * e));
          gLine.setAttribute("points", wave(-1, 3.4, 1.1, 15 + 120 * e));
          for (var i = 0; i < rev.length; i++) rev[i][0].setAttribute("opacity", clamp((e - rev[i][1]) * 8, 0, 1));
          ctr.set([e > 0.2 ? "0.01" : "—", e > 0.6 ? "growing" : "—", e > 0.85 ? "no" : "—"]);
        }
      };
    });

  /* ================= scene 2 — TTUR: two clocks ================= */
  step(
    "TTUR gives the two players different step-size sequences a(n) and b(n) with a(n)=o(b(n)). The faster player nearly tracks its best response, so Theorem 1 proves almost-sure convergence to a stationary local Nash equilibrium (theta*, lambda(theta*)); Appendix A5 explains why the nominal CelebA rates can look reversed.",
    "TTUR: generator a(n), discriminator b(n), a(n)=o(b(n)); Theorem 1: converge a.s. to a local Nash equilibrium",
    function (g) {
      var GX = 150, DX = 230, X0 = 80, X1 = 880;
      S("line", { x1: X0, y1: GX, x2: X1, y2: GX, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: DX, x2: X1, y2: DX, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, X0, GX - 26, "generator: step a(n) = 1e-5  (slow clock)", { "font-size": 16, fill: C.teal });
      TX(g, X0, DX - 26, "discriminator: step b(n) = 5e-4  (fast clock)", { "font-size": 16, fill: C.blue });
      var i;
      for (i = 0; i <= 9; i++) dot(g, X0 + i * 88, GX, 4, C.teal);
      for (i = 0; i <= 48; i++) dot(g, X0 + i * 16.6, DX, 2.5, C.blue);
      var gm = dot(g, X0, GX, 8, C.teal);
      var dm = dot(g, X0, DX, 8, C.blue);
      var eq = TX(g, X0, 300, "w(n+1) = w(n) + b(n) (g + M(w))        theta(n+1) = theta(n) + a(n) (h + M(theta))", { "font-size": 17, fill: C.ink });
      var n1 = TX(g, X0, 336, "a(n) = o(b(n)): the fast player nearly tracks its best response", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, X0, 366, "CelebA DCGAN runs the other way (5e-4 for G) - Appendix A5: effective steps still ordered", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "a: generator" },
        { x: 480, c: C.blue, label: "b: discriminator" },
        { x: 720, c: C.orange, label: "b / a" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          gm.setAttribute("cx", X0 + 320 * e);
          dm.setAttribute("cx", X0 + 780 * clamp(e * 3.2, 0, 1));
          eq.setAttribute("opacity", clamp(e * 3, 0, 1));
          n1.setAttribute("opacity", clamp((e - 0.3) * 4, 0, 1));
          n2.setAttribute("opacity", clamp((e - 0.6) * 4, 0, 1));
          ctr.set([e > 0.2 ? "1e-5" : "—", e > 0.5 ? "5e-4" : "—", e > 0.8 ? "50x" : "—"]);
        }
      };
    });

  /* ================= scene 3 — toy saddle test ================= */
  step(
    "On the saddle f(x,y)=(1+x^2)(100-y^2) the paper tests four rate pairs: equal 0.01 diverges, equal 0.001 crawls, and TTUR 0.0001 versus 0.01 moves directly to the saddle point (Figure 4).",
    "Toy saddle: equal rates fight, TTUR (row 3) walks the norm straight to the saddle (0,0)",
    function (g) {
      var X0 = 90, X1 = 430, Y0 = 390, Y1 = 110;
      function px(x) { return X0 + (x + 1) / 2 * (X1 - X0); }
      function py(y) { return Y0 - (y + 1) / 2 * (Y0 - Y1); }
      S("rect", { x: X0, y: Y1, width: X1 - X0, height: Y0 - Y1, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, X1 + 12, Y0 + 4, "x", { "font-size": 14, fill: C.dim, "text-anchor": "start" });
      TX(g, X0 - 18, (Y0 + Y1) / 2, "y", { "font-size": 14, fill: C.dim, transform: "rotate(-90 " + (X0 - 18) + " " + (Y0 + Y1) / 2 + ")" });
      var cs = [-0.5, -0.25, 0, 0.25, 0.5], ci, bi, sx, sy;
      for (ci = 0; ci < cs.length; ci++) {
        for (bi = 0; bi < 2; bi++) {
          var pts = "";
          for (sx = -1; sx <= 1.001; sx += 0.05) {
            var v = sx * sx - cs[ci];
            if (v < 0) continue;
            sy = Math.sqrt(v) * (bi ? -1 : 1);
            if (sy > 1 || sy < -1) continue;
            pts += px(sx) + "," + py(sy) + " ";
          }
          if (pts) S("polyline", { points: pts.trim(), fill: "none", stroke: C.purple, "stroke-width": 1, opacity: 0.35 }, g);
        }
      }
      var eqPts = "", ttPts = "";
      for (var s = 0; s <= 60; s++) {
        var u = s / 60;
        var ex = 0.6 * (1 + 0.9 * u) * Math.cos(9 * u), ey = 0.6 * (1 + 0.9 * u) * Math.sin(9 * u);
        if (Math.abs(ex) <= 1 && Math.abs(ey) <= 1) eqPts += px(ex) + "," + py(ey) + " ";
        var tx = 0.6 * Math.pow(1 - u, 1.2), ty = 0.6 * Math.pow(1 - u, 3);
        ttPts += px(tx) + "," + py(ty) + " ";
      }
      var eqPath = S("polyline", { points: eqPts.trim(), fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      var ttPath = S("polyline", { points: ttPts.trim(), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var ed = dot(g, px(0.6), py(0.6), 6, C.red);
      var td = dot(g, px(0.6), py(0.6), 6, C.teal);
      TX(g, 480, 140, "Toy saddle  f = (1+x^2)(100-y^2)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var r1 = TX(g, 480, 180, "equal 0.01: oscillate, diverge", { "font-size": 15, fill: C.red });
      var r2 = TX(g, 480, 208, "equal 0.001: converge slowly", { "font-size": 15, fill: C.orange });
      var r3 = TX(g, 480, 236, "TTUR 1e-4 / 1e-2: straight to (0,0)", { "font-size": 15, fill: C.teal });
      var r4 = TX(g, 480, 290, "norm column of Figure 4: only the TTUR", { "font-size": 14, fill: C.dim });
      var r5 = TX(g, 480, 312, "row decays directly to zero", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "equal rates" },
        { x: 480, c: C.teal, label: "TTUR rates" },
        { x: 720, c: C.ink, label: "saddle point" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          eqPath.setAttribute("opacity", clamp(e * 2, 0, 1));
          ttPath.setAttribute("opacity", clamp((e - 0.3) * 2, 0, 1));
          var eex = 0.6 * Math.cos(9 * e) * (1 + 0.9 * e), eey = 0.6 * Math.sin(9 * e) * (1 + 0.9 * e);
          ed.setAttribute("cx", px(clamp(eex, -1, 1)));
          ed.setAttribute("cy", py(clamp(eey, -1, 1)));
          ed.setAttribute("opacity", Math.abs(eex) <= 1 && Math.abs(eey) <= 1 ? 1 : 0);
          td.setAttribute("cx", px(0.6 * Math.pow(1 - clamp(e * 1.4, 0, 1), 1.2)));
          td.setAttribute("cy", py(0.6 * Math.pow(1 - clamp(e * 1.4, 0, 1), 3)));
          r1.setAttribute("opacity", clamp((e - 0.2) * 5, 0, 1));
          r2.setAttribute("opacity", clamp((e - 0.4) * 5, 0, 1));
          r3.setAttribute("opacity", clamp((e - 0.6) * 5, 0, 1));
          r4.setAttribute("opacity", clamp((e - 0.75) * 5, 0, 1));
          r5.setAttribute("opacity", clamp((e - 0.8) * 5, 0, 1));
          ctr.set([e > 0.3 ? "0.01" : "—", e > 0.6 ? "1e-4/1e-2" : "—", e > 0.85 ? "(0,0)" : "—"]);
        }
      };
    });

  /* ================= scene 4 — FID: a distance between Gaussians ================= */
  step(
    "FID fits Gaussians to Inception-v3 pooling features of 50,000 generated images and of all real training images, then takes the squared Frechet distance: the mean term catches wrong content, the covariance term catches lost diversity. Six controlled corruptions make it rise monotonically (Figure 3).",
    "FID = squared Frechet distance between feature Gaussians: mean gap plus covariance mismatch",
    function (g) {
      var X0 = 80, X1 = 440, Y0 = 380, Y1 = 120;
      S("rect", { x: X0, y: Y1, width: X1 - X0, height: Y0 - Y1, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, (X0 + X1) / 2, Y0 + 24, "Inception feature space", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var re = S("ellipse", { cx: 240, cy: 250, rx: 4, ry: 3, fill: C.teal, opacity: 0.14 }, g);
      var rs = S("ellipse", { cx: 240, cy: 250, rx: 92, ry: 55, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 240, 330, "real training images: (m_w, C_w)", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var ge = S("ellipse", { cx: 330, cy: 195, rx: 4, ry: 3, fill: C.red, opacity: 0.16, transform: "rotate(-20 330 195)" }, g);
      var gs = S("ellipse", { cx: 330, cy: 195, rx: 62, ry: 38, fill: "none", stroke: C.red, "stroke-width": 2.5, transform: "rotate(-20 330 195)" }, g);
      TX(g, 468, 150, "50k generated: (m, C)", { "font-size": 15, fill: C.red, "text-anchor": "end" });
      var ar = arrow(g, 240, 250, 330, 195, C.orange, "5 4");
      var al = TX(g, 346, 258, "mean gap", { "font-size": 14, fill: C.orange });
      var f1 = TX(g, 480, 150, "FID^2 = ||m - m_w||^2 + Tr(C + C_w - 2 (C C_w)^(1/2))", { "font-size": 17, fill: C.ink });
      var f2 = TX(g, 480, 192, "Gaussians fitted to Inception-v3 pooling features", { "font-size": 15, fill: C.sub });
      var f3 = TX(g, 480, 220, "50k generated images vs ALL real training images", { "font-size": 15, fill: C.sub });
      var f4 = TX(g, 480, 262, "mean term: wrong content or style", { "font-size": 15, fill: C.teal });
      var f5 = TX(g, 480, 290, "covariance term: lost diversity", { "font-size": 15, fill: C.red });
      var f6 = TX(g, 480, 330, "six controlled CelebA corruptions make FID", { "font-size": 14, fill: C.dim });
      var f7 = TX(g, 480, 352, "rise monotonically (Figure 3)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "generated samples" },
        { x: 480, c: C.ink, label: "feature extractor" },
        { x: 720, c: C.teal, label: "FID" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var k = clamp(e * 2.2, 0, 1);
          rs.setAttribute("rx", 92 * k); rs.setAttribute("ry", 55 * k);
          gs.setAttribute("rx", 62 * k); gs.setAttribute("ry", 38 * k);
          var a2 = clamp((e - 0.35) * 3, 0, 1);
          ar[0].setAttribute("opacity", a2); ar[1].setAttribute("opacity", a2);
          al.setAttribute("opacity", a2);
          f1.setAttribute("opacity", clamp(e * 3, 0, 1));
          f2.setAttribute("opacity", clamp((e - 0.2) * 4, 0, 1));
          f3.setAttribute("opacity", clamp((e - 0.35) * 4, 0, 1));
          f4.setAttribute("opacity", clamp((e - 0.55) * 4, 0, 1));
          f5.setAttribute("opacity", clamp((e - 0.65) * 4, 0, 1));
          f6.setAttribute("opacity", clamp((e - 0.8) * 4, 0, 1));
          f7.setAttribute("opacity", clamp((e - 0.85) * 4, 0, 1));
          ctr.set([e > 0.3 ? "50k" : "—", e > 0.6 ? "Inception-v3" : "—", e > 0.85 ? "lower" : "—"]);
        }
      };
    });

  /* ================= scene 5 — headline result ================= */
  step(
    "Headline: DCGAN with TTUR reaches FID 12.5 on CelebA versus 21.4 for the original rule, 57.5 versus 70.4 on LSUN Bedrooms, and WGAN-GP cuts LSUN FID from 20.5 to 9.5 - with far narrower 8-run bands.",
    "TTUR wins on every dataset: CelebA 12.5 vs 21.4, LSUN 57.5 vs 70.4, WGAN-GP LSUN 9.5 vs 20.5",
    function (g) {
      var ds = ["CelebA", "CIFAR-10", "SVHN", "LSUN"], i;
      var orig = [21.4, 37.7, 21.4, 70.4], ttur = [12.5, 36.9, 12.5, 57.5];
      TX(g, 90, 130, "DCGAN final FID (Table 1); WGAN-GP LSUN Bedrooms: 20.5 -> 9.5", { "font-size": 16, fill: C.ink });
      TX(g, 90, 156, "Figure 5 shading: TTUR variance far lower over 8 runs", { "font-size": 14, fill: C.dim });
      var YB = 380, SC = 2.9;
      S("line", { x1: 90, y1: YB, x2: 900, y2: YB, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [], labs = [];
      for (i = 0; i < 4; i++) {
        var gx = 130 + i * 195;
        bars.push(S("rect", { x: gx, y: YB, width: 36, height: 0, rx: 4, fill: C.gray }, g));
        bars.push(S("rect", { x: gx + 44, y: YB, width: 36, height: 0, rx: 4, fill: C.red }, g));
        labs.push(TX(g, gx + 18, YB - 6, "", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
        labs.push(TX(g, gx + 62, YB - 6, "", { "font-size": 14, fill: C.ink, "text-anchor": "middle" }));
        TX(g, gx + 40, YB + 20, ds[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 90, y1: 182, x2: 116, y2: 182, stroke: C.gray, "stroke-width": 3 }, g);
      TX(g, 124, 187, "original rule", { "font-size": 14, fill: C.sub });
      S("line", { x1: 90, y1: 206, x2: 116, y2: 206, stroke: C.red, "stroke-width": 3 }, g);
      TX(g, 124, 211, "TTUR", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "CelebA FID (TTUR)" },
        { x: 480, c: C.red, label: "LSUN FID (WGAN-GP)" },
        { x: 720, c: C.ink, label: "runs per config" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 4; i++) {
            var k = clamp(e * 1.6 - i * 0.1, 0, 1);
            bars[i * 2].setAttribute("height", orig[i] * SC * k);
            bars[i * 2].setAttribute("y", YB - orig[i] * SC * k);
            bars[i * 2 + 1].setAttribute("height", ttur[i] * SC * k);
            bars[i * 2 + 1].setAttribute("y", YB - ttur[i] * SC * k);
            labs[i * 2].setAttribute("y", YB - orig[i] * SC * k - 6);
            labs[i * 2 + 1].setAttribute("y", YB - ttur[i] * SC * k - 6);
            labs[i * 2].textContent = k > 0.95 ? String(orig[i]) : "";
            labs[i * 2 + 1].textContent = k > 0.95 ? String(ttur[i]) : "";
          }
          ctr.set([e > 0.4 ? "12.5" : "—", e > 0.6 ? "9.5" : "—", e > 0.8 ? "8" : "—"]);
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
    TX(svg, 40, 54, "TTUR + FID: CONVERGENCE AND A METRIC FOR GAN TRAINING", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two learning rates converge to a local Nash equilibrium; FID scores images against real data", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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