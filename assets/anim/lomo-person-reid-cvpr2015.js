/* lomo-person-reid-cvpr2015.js — animation for "Person Re-Identification by
   Local Maximal Occurrence Representation and Metric Learning" — Liao, Hu,
   Zhu, Li — CVPR 2015.
   6 scenes: cross-camera problem -> Retinex -> LOMO max-occurrence ->
   XQDA criterion -> closed-form metric -> 2015 scoreboard. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  /* deterministic pseudo-random cells */
  function noiseGrid(g, x, y, w, h, cell, seed, palette) {
    var s = seed;
    function rnd() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }
    for (var yy = 0; yy < h; yy += cell) {
      for (var xx = 0; xx < w; xx += cell) {
        var p = palette[Math.floor(rnd() * palette.length)];
        S("rect", { x: x + xx, y: y + yy, width: cell, height: cell, fill: p }, g);
      }
    }
  }
  /* crude pedestrian thumbnail: head + jacket + legs, front or back view */
  function figPerson(g, x, y, w, h, o) {
    noiseGrid(g, x, y, w, h, 6, o.seed || 3, o.bg);
    var cx = x + w / 2;
    S("circle", { cx: cx, cy: y + h * 0.17, r: h * 0.095, fill: o.skin || "#e0c8a8" }, g);
    if (!o.back) {
      S("circle", { cx: cx - h * 0.033, cy: y + h * 0.16, r: 1.7, fill: "#2a2018" }, g);
      S("circle", { cx: cx + h * 0.033, cy: y + h * 0.16, r: 1.7, fill: "#2a2018" }, g);
    }
    S("rect", { x: cx - w * 0.16, y: y + h * 0.29, width: w * 0.32, height: h * 0.35, rx: 4, fill: o.jacket }, g);
    if (o.back) S("rect", { x: cx - w * 0.11, y: y + h * 0.32, width: w * 0.22, height: h * 0.25, rx: 3, fill: "#39414f", opacity: 0.9 }, g);
    S("rect", { x: cx - w * 0.13, y: y + h * 0.64, width: w * 0.11, height: h * 0.31, fill: o.pants }, g);
    S("rect", { x: cx + w * 0.02, y: y + h * 0.64, width: w * 0.11, height: h * 0.31, fill: o.pants }, g);
    S("rect", { x: x, y: y, width: w, height: h, fill: "none", stroke: o.stroke || C.grey, "stroke-width": 1.3 }, g);
  }

  /* ================= Scene 1 — the cross-camera problem ================= */
  step("Scene 1: The problem (Fig. 1 style). Two non-overlapping cameras film the same street. The same person appears with different illumination, pose, view and resolution — while a decoy in similar colors must NOT match. Only identity survives.",
    "Re-ID: match one identity across cameras despite light, pose, view and resolution",
    function (g) {
      TX(g, 60, 130, "Same person, two cameras — light, pose and view all change", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* Camera A: frontal, bright + darker */
      TX(g, 217, 156, "Camera A", { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      figPerson(g, 90, 164, 110, 150, { bg: ["#c8b898", "#b8a888", "#d0c0a0"], jacket: "#d05050", pants: "#404860", seed: 5, stroke: C.teal });
      figPerson(g, 232, 164, 110, 150, { bg: ["#5a6478", "#4a5468", "#6a7488"], jacket: "#a04040", pants: "#333a4d", seed: 9, stroke: C.teal });
      /* decoy */
      figPerson(g, 425, 164, 110, 150, { bg: ["#7a8a6a", "#6a7a5a", "#8a9a7a"], jacket: "#e08830", pants: "#4a4a3a", seed: 13 });
      S("line", { x1: 437, y1: 176, x2: 523, y2: 302, stroke: C.red, "stroke-width": 5, "stroke-linecap": "round" }, g);
      S("line", { x1: 523, y1: 176, x2: 437, y2: 302, stroke: C.red, "stroke-width": 5, "stroke-linecap": "round" }, g);
      TX(g, 480, 332, "different person — must NOT match", { "font-size": 11.5, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      /* Camera B: back view, shade */
      TX(g, 742, 156, "Camera B", { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      figPerson(g, 620, 164, 110, 150, { bg: ["#4a5a52", "#3a4a42", "#5a6a62"], jacket: "#903838", pants: "#2a3040", back: true, seed: 17, stroke: C.teal });
      figPerson(g, 762, 164, 110, 150, { bg: ["#7a8a80", "#6a7a70", "#8a9a90"], jacket: "#b04848", pants: "#333a4d", back: true, seed: 23, stroke: C.teal });
      /* the matching arrow */
      var mg = S("g", { opacity: 0 }, g);
      S("path", { d: "M 150 356 L 800 356", fill: "none", stroke: C.teal, "stroke-width": 2 }, mg);
      arrowHead(806, 356, "r", C.teal, mg);
      TX(mg, 480, 380, "same ID — must survive light, pose, view", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 60, 412, "Illumination, pose, view and resolution all shift — identity is all that must stay.", { "font-size": 12.5, fill: C.dim });
      strip(g, 448, "Re-ID: match one identity across non-overlapping cameras — Fig. 1 style pairs", C.teal);
      return {
        update: function (t) {
          mg.setAttribute("opacity", String(clamp(t * 2 - 0.4, 0, 1)));
        }
      };
    });

  /* ================= Scene 2 — Retinex color normalization ================= */
  step("Scene 2: Retinex normalization (Sec. 3.1). A Gaussian blur Gσ models the illumination; subtracting it in the log domain removes shading, so the same jacket reads the same color in sun and shade. Scales σ = 5 and σ = 20 are averaged.",
    "Retinex: log I − log(I ∗ Gσ), σ = 5 and 20 — color survives, light is divided out",
    function (g) {
      TX(g, 60, 130, "Step one of LOMO: kill the light, keep the color", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* panel 1: shaded input */
      var cp1 = S("clipPath", { id: "lmP1" }, g);
      S("rect", { x: 70, y: 160, width: 210, height: 140 }, cp1);
      var p1 = S("g", { "clip-path": "url(#lmP1)" }, g);
      noiseGrid(p1, 70, 160, 210, 140, 7, 3, ["#b06058", "#a05048", "#c07068"]);
      S("rect", { x: 70, y: 160, width: 210, height: 60, fill: "#fff8e0", opacity: 0.45 }, p1);
      S("rect", { x: 70, y: 250, width: 210, height: 50, fill: "#000814", opacity: 0.45 }, p1);
      S("rect", { x: 70, y: 160, width: 210, height: 140, fill: "none", stroke: C.grey, "stroke-width": 1.2 }, g);
      TX(g, 175, 318, "input: shaded photo", { "font-size": 12, "font-weight": 600, fill: C.sub, "text-anchor": "middle" });
      arrowHead(310, 230, "r", C.teal, g);
      /* panel 2: reflectance estimate */
      var cp2 = S("clipPath", { id: "lmP2" }, g);
      S("rect", { x: 375, y: 160, width: 210, height: 140 }, cp2);
      var p2 = S("g", { "clip-path": "url(#lmP2)" }, g);
      noiseGrid(p2, 375, 160, 210, 140, 7, 8, ["#b05850", "#a85048", "#b86058"]);
      S("rect", { x: 375, y: 160, width: 210, height: 140, fill: "none", stroke: C.grey, "stroke-width": 1.2 }, g);
      TX(g, 480, 318, "R = log I − log(I ∗ Gσ)", { "font-size": 12, "font-weight": 600, fill: C.sub, "text-anchor": "middle" });
      arrowHead(615, 230, "r", C.teal, g);
      /* panel 3: normalized */
      var cp3 = S("clipPath", { id: "lmP3" }, g);
      S("rect", { x: 680, y: 160, width: 210, height: 140 }, cp3);
      var p3 = S("g", { "clip-path": "url(#lmP3)" }, g);
      noiseGrid(p3, 680, 160, 210, 140, 7, 13, ["#c85850", "#c05048", "#d06058"]);
      var vivid = S("rect", { x: 680, y: 160, width: 210, height: 140, fill: "#e06860", opacity: 0 }, p3);
      S("rect", { x: 680, y: 160, width: 210, height: 140, fill: "none", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 785, 318, "channel-normalized", { "font-size": 12, "font-weight": 600, fill: C.teal, "text-anchor": "middle" });
      /* notes */
      TX(g, 70, 356, "The blur is the light; the difference is the reflectance — color is what stays.", { "font-size": 12.5, fill: C.sub });
      TX(g, 70, 378, "Both halves of panel 1 were the SAME red jacket under sun and in shade.", { "font-size": 12.5, fill: C.sub });
      TX(g, 70, 400, "After Retinex they read the same — HSV/SILTP histograms now mean the same color.", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      strip(g, 448, "Retinex: divide out illumination so the same color reads the same in sun and shade", C.teal);
      return {
        update: function (t) {
          vivid.setAttribute("opacity", String(0.5 * ease(clamp(t * 1.5, 0, 1))));
        }
      };
    });
  /* ================= Scene 3 — LOMO max-occurrence pooling ================= */
  step("Scene 3: The descriptor. A 10×10 window slides over the 128×48 image with step 5; each window yields SILTP color (34 bins × 2 scales) + SILTP texture (34) + HSV (8×8×8). LOMO's trick: pool windows by element-wise MAX, so a rare discriminative pattern anywhere in the image survives.",
    "LOMO: max (not mean) per bin over all sliding windows — rare patterns survive",
    function (g) {
      TX(g, 60, 130, "Slide windows, keep the per-bin maximum", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* person image 128x48 -> 380x142 */
      var px = 60, py = 152, pw = 380, ph = 142;
      noiseGrid(g, px, py, pw, ph, 8, 29, ["#5a6a7a", "#4a5a6a", "#6a7a8a"]);
      S("circle", { cx: px + pw / 2, cy: py + 26, r: 15, fill: "#e0c8a8" }, g);
      S("rect", { x: px + pw * 0.34, y: py + 44, width: pw * 0.32, height: 58, rx: 5, fill: "#c05050" }, g);
      S("rect", { x: px + pw * 0.38, y: py + 102, width: pw * 0.1, height: 36, fill: "#333a4d" }, g);
      S("rect", { x: px + pw * 0.52, y: py + 102, width: pw * 0.1, height: 36, fill: "#333a4d" }, g);
      S("rect", { x: px, y: py, width: pw, height: ph, fill: "none", stroke: C.grey, "stroke-width": 1.3 }, g);
      /* sliding window */
      var win = S("rect", { x: px + 4, y: py + 40, width: 34, height: 34, fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g);
      TX(g, px + pw / 2, py + ph + 20, "128×48 image · 10×10 window · step 5", { "font-size": 12, "font-weight": 600, fill: C.sub, "text-anchor": "middle" });
      /* right: four window histograms -> MAX */
      TX(g, 640, 150, "window histograms", { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      var histX = [520, 640], histY = [162, 224], hbars = [];
      var seeds = [3, 11, 19, 27];
      seeds.forEach(function (sd, i) {
        var hx = histX[i % 2], hy = histY[Math.floor(i / 2)];
        var s = sd;
        function rnd() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }
        for (var b = 0; b < 8; b++) {
          var v = 6 + rnd() * 30;
          hbars.push({ x: hx + 6 + b * 13, y: hy + 44 - v, w: 9, h: v });
          S("rect", { x: hx + 6 + b * 13, y: hy + 44 - v, width: 9, height: v, fill: C.grey }, g);
        }
        S("rect", { x: hx, y: hy, width: 112, height: 50, fill: "none", stroke: C.line }, g);
      });
      arrowHead(770, 218, "r", C.teal, g);
      TX(g, 800, 150, "MAX", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var maxV = [34, 20, 38, 15, 30, 42, 18, 36];
      var mbars = [];
      for (var b2 = 0; b2 < 8; b2++) {
        mbars.push(S("rect", { x: 790 + b2 * 15, y: 294, width: 11, height: 0, fill: C.teal, opacity: 0.9 }, g));
      }
      S("line", { x1: 786, y1: 296, x2: 912, y2: 296, stroke: C.sub, "stroke-width": 1.4 }, g);
      TX(g, 848, 316, "element-wise max", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      /* notes */
      TX(g, 60, 356, "Per window: SILTP color 34 bins × 2 scales + SILTP texture 34 + HSV 8×8×8 → 24 + 11 + 5 feature groups.", { "font-size": 12.5, fill: C.sub });
      TX(g, 60, 378, "Mean pooling would average a distinctive cuff or bag away — the MAX keeps it.", { "font-size": 12.5, fill: C.sub });
      TX(g, 60, 400, "Concatenate over all windows → a 26,960-d descriptor, computed in 0.012 s per image.", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      strip(g, 448, "LOMO: max (not mean) per bin over all sliding windows — rare patterns survive", C.teal);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.3, 0, 1));
          win.setAttribute("x", String(px + 4 + (pw - 42) * p));
          mbars.forEach(function (m, i) {
            var q = ease(clamp(t * 2 - 0.6 - i * 0.04, 0, 1));
            m.setAttribute("height", String(maxV[i] * q));
            m.setAttribute("y", String(296 - maxV[i] * q));
          });
        }
      };
    });

  /* ================= Scene 4 — XQDA criterion ================= */
  step("Scene 4: The metric (Sec. 4). Build two zero-mean Gaussians from difference vectors: ΩI (same person, different view) and ΩE (different people). Project onto w and maximize the variance ratio J(w) — same-person spreads shrink, different-person spreads stay wide (Fig. 3).",
    "XQDA: maximize ΩE spread / ΩI spread over the projection w — a QDA metric",
    function (g) {
      TX(g, 60, 130, "Two Gaussians of difference vectors, one ratio to maximize", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* left: 2D scatter */
      S("rect", { x: 60, y: 150, width: 310, height: 190, rx: 8, fill: "#131a22", stroke: C.line }, g);
      var s = 7;
      function rnd() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }
      var i = 0;
      while (i < 26) { /* intra: tight cluster */
        var dx = (rnd() + rnd() + rnd() - 1.5) * 46, dy = (rnd() + rnd() + rnd() - 1.5) * 34;
        S("circle", { cx: 165 + dx, cy: 245 + dy, r: 3.2, fill: C.blue, opacity: 0.85 }, g);
        i++;
      }
      i = 0;
      while (i < 40) { /* extra: wide spread */
        var ex = (rnd() + rnd() - 1) * 135, ey = (rnd() + rnd() - 1) * 72;
        S("circle", { cx: 215 + ex, cy: 245 + ey, r: 3.2, fill: C.orange, opacity: 0.7 }, g);
        i++;
      }
      S("ellipse", { cx: 165, cy: 245, rx: 42, ry: 30, fill: "none", stroke: C.blue, "stroke-width": 1.6, "stroke-dasharray": "4 3" }, g);
      S("ellipse", { cx: 215, cy: 245, rx: 128, ry: 72, fill: "none", stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "4 3" }, g);
      TX(g, 165, 205, "ΩI same person", { "font-size": 11.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 300, 320, "ΩE different", { "font-size": 11.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      arrowHead(392, 245, "r", C.teal, g);
      /* criterion card */
      S("rect", { x: 430, y: 150, width: 470, height: 56, rx: 8, fill: "#171d26", stroke: C.teal, "stroke-opacity": 0.6 }, g);
      TX(g, 665, 175, "J(w) = wᵀΣE w ⁄ wᵀΣI w   — maximize", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 665, 196, "variance of extrapersonal differences over intrapersonal ones", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      /* right: projected 1D distributions */
      S("rect", { x: 430, y: 222, width: 470, height: 118, rx: 8, fill: "#131a22", stroke: C.line }, g);
      S("line", { x1: 450, y1: 310, x2: 880, y2: 310, stroke: C.sub, "stroke-width": 1.4 }, g);
      var gI = S("path", { d: "M 540 310 Q 600 230 660 310 Z", fill: C.blue, opacity: 0.75 }, g);
      var gE = S("path", { d: "M 690 310 Q 740 250 790 310 Z", fill: C.orange, opacity: 0.5 }, g);
      TX(g, 600, 252, "ΩI", { "font-size": 12, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 750, 234, "ΩE", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 665, 330, "projected differences: narrow ΩI, wide ΩE → big ratio", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      /* notes */
      TX(g, 60, 376, "Differences are zero-mean by construction: ΩI pools same-person pairs, ΩE pools different-person pairs.", { "font-size": 12.5, fill: C.sub });
      TX(g, 60, 398, "Fig. 3: after projection the two spreads separate — the ratio IS the training objective.", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      strip(g, 448, "XQDA: maximize ΩE spread / ΩI spread over the projection w — a QDA metric", C.teal);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.4, 0, 1));
          gI.setAttribute("d", "M " + (540 + 38 * p) + " 310 Q 600 " + (230 - 16 * p) + " " + (660 - 38 * p) + " 310 Z");
          gE.setAttribute("d", "M " + (690 - 50 * p) + " 310 Q 740 " + (250 - 72 * p) + " " + (790 + 70 * p) + " 310 Z");
        }
      };
    });
  /* ================= Scene 5 — closed-form eigen solution ================= */
  step("Scene 5: No SGD anywhere. ΣI and ΣE are assembled from means and covariances in O(Nd²) (Eqs. 8–9), ridge-regularized by 0.001, then one eigen-decomposition of ΣI⁻¹ΣE gives the subspace: keep eigenvectors with eigenvalue > 1. The metric is a closed-form QDA matrix.",
    "One eigendecomposition: keep λ > 1 — the whole metric trains in 1.9 s (Table 5)",
    function (g) {
      TX(g, 60, 130, "The whole metric is one linear-algebra step", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* pipeline boxes */
      var boxes = [
        ["ΣI, ΣE via Eq. 8–9", "O(Nd²), no pairs"],
        ["+ 0.001 ridge", "on ΣI diagonal"],
        ["eigen of ΣI⁻¹ΣE", "generalized problem"],
        ["keep λ > 1", "the paper's rule"],
        ["W + QDA metric", "closed form"]
      ];
      boxes.forEach(function (bx, i) {
        var x = 60 + i * 176;
        S("rect", { x: x, y: 150, width: 146, height: 56, rx: 7, fill: "#171d26", stroke: i === 4 ? C.teal : C.line, "stroke-width": i === 4 ? 1.6 : 1.2 }, g);
        TX(g, x + 73, 173, bx[0], { "font-size": 12, "font-weight": 700, fill: i === 4 ? C.teal : C.ink, "text-anchor": "middle" });
        TX(g, x + 73, 192, bx[1], { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
        if (i < 4) arrowHead(x + 160, 178, "r", C.dim, g);
      });
      /* eigenvalue bars */
      var base = 400, scale = 52;
      var lams = [2.5, 1.6, 0.9, 0.45];
      S("line", { x1: 80, y1: base, x2: 440, y2: base, stroke: C.sub, "stroke-width": 1.4 }, g);
      S("line", { x1: 80, y1: base - scale, x2: 440, y2: base - scale, stroke: C.red, "stroke-width": 1.3, "stroke-dasharray": "5 4" }, g);
      TX(g, 448, base - scale + 4, "λ = 1", { "font-size": 11.5, "font-weight": 700, fill: C.red });
      var ebs = [], labs2 = [];
      lams.forEach(function (v, i) {
        var x = 110 + i * 70;
        ebs.push(S("rect", { x: x, y: base, width: 40, height: 0, fill: C.grey }, g));
        labs2.push(TX(g, x + 20, base + 18, "λ" + "₁₂₃₄"[i], { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }));
      });
      TX(g, 260, 436, "eigenvalues of ΣI⁻¹ΣE (schematic)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      /* right notes */
      TX(g, 500, 260, "dW(x,z) = (x−z)ᵀ W (Σ′I⁻¹ − Σ′E⁻¹) Wᵀ (x−z)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 500, 286, "Σ′I = WᵀΣI W,  Σ′E = WᵀΣE W — a QDA metric in the kept subspace.", { "font-size": 12, fill: C.sub });
      TX(g, 500, 316, "VIPeR rank-1 (Fig. 4): XQDA 38.23  vs  Euclidean 14.46", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      TX(g, 500, 340, "Trains in 1.9 s; ITML 36.8 s, LMNN 265.3 s (Table 5).", { "font-size": 12.5, fill: C.sub });
      TX(g, 500, 364, "Matching stays linear algebra: one matrix product per pair.", { "font-size": 12.5, fill: C.dim });
      strip(g, 448, "One eigendecomposition: keep λ > 1 — the whole metric trains in 1.9 s (Table 5)", C.teal);
      return {
        update: function (t) {
          lams.forEach(function (v, i) {
            var p = ease(clamp(t * 1.8 - i * 0.15, 0, 1));
            var h = v * scale * p;
            ebs[i].setAttribute("height", String(h));
            ebs[i].setAttribute("y", String(base - h));
            ebs[i].setAttribute("fill", v > 1 ? C.teal : C.grey);
          });
        }
      };
    });

  /* ================= Scene 6 — headline: the 2015 scoreboard ================= */
  step("Scene 6: The 2015 scoreboard. On VIPeR, LOMO+XQDA reaches 40.00% rank-1 — ahead of SCNCD 37.80, kBiCov 31.11, LADF 30.22, and nearly double KISSME 19.60 and ELF 12.00. It also posts 63.21 on CUHK Campus and 52.20 on CUHK03 labeled, +31.55 over the then-current DeepReID.",
    "VIPeR rank-1 40.00 · CUHK Campus 63.21 · CUHK03 labeled 52.20 — the 2015 state of the art",
    function (g) {
      TX(g, 60, 130, "VIPeR rank-1 CMC (%) — Table 1", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "LOMO+XQDA (ours)", v: 40.00, col: C.teal },
        { name: "SCD+NC (SCNCD)", v: 37.80, col: C.blue },
        { name: "kBiCov", v: 31.11, col: C.grey },
        { name: "LADF", v: 30.22, col: C.grey },
        { name: "SalMatch", v: 30.16, col: C.grey },
        { name: "KISSME", v: 19.60, col: C.grey },
        { name: "ELF", v: 12.00, col: C.grey }
      ];
      var x0 = 250, maxW = 300, maxV = 45, bars = [], labs = [];
      rows.forEach(function (r, i) {
        var y = 152 + i * 33;
        TX(g, 240, y + 16, r.name, { "font-size": 12, "font-weight": 600, fill: i === 0 ? C.teal : C.ink, "text-anchor": "end" });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 22, rx: 4, fill: r.col, opacity: 0.92 }, g));
        labs.push(TX(g, x0 + 8, y + 16, "", { "font-size": 12.5, "font-weight": 700, fill: C.bg }));
      });
      [0, 10, 20, 30, 40].forEach(function (v) {
        var xx = x0 + maxW * v / maxV;
        S("line", { x1: xx, y1: 146, x2: xx, y2: 386, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, xx, 402, String(v), { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      });
      /* right stat cards */
      var sg = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 152, width: 280, height: 84, rx: 10, fill: "#171d26", stroke: C.teal, "stroke-opacity": 0.7 }, sg);
      TX(sg, 650, 196, "63.21", { "font-size": 34, "font-weight": 800, fill: C.teal });
      TX(sg, 650, 222, "CUHK Campus rank-1 (Fig. 8)", { "font-size": 12, fill: C.sub });
      S("rect", { x: 620, y: 252, width: 280, height: 84, rx: 10, fill: "#171d26", stroke: C.orange, "stroke-opacity": 0.7 }, sg);
      TX(sg, 650, 296, "52.20", { "font-size": 34, "font-weight": 800, fill: C.orange });
      TX(sg, 650, 322, "CUHK03 labeled, detected 46.25", { "font-size": 12, fill: C.sub });
      TX(sg, 620, 366, "+31.55 over DeepReID on CUHK03", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
      TX(sg, 620, 388, "Table 4 — hand-crafted still beat deep in 2015", { "font-size": 11.5, fill: C.dim });
      strip(g, 448, "VIPeR rank-1 40.00 · CUHK Campus 63.21 · CUHK03 labeled 52.20 — the 2015 state of the art", C.teal);
      return {
        update: function (t) {
          rows.forEach(function (r, i) {
            var p = ease(clamp((t - i * 0.09) * 2.4, 0, 1));
            var w = maxW * r.v / maxV * p;
            bars[i].setAttribute("width", String(w));
            if (w > 60) { labs[i].setAttribute("x", String(x0 + 10)); labs[i].setAttribute("opacity", "1"); }
            else { labs[i].setAttribute("opacity", "0"); }
            labs[i].textContent = r.v.toFixed(2);
          });
          sg.setAttribute("opacity", String(clamp(t * 2.2 - 1.0, 0, 1)));
        }
      };
    });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LOMO + XQDA: Person Re-Identification Across Cameras", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Liao, Hu, Zhu, Li — CVPR 2015 — LOMO features + XQDA metric, all closed-form", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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