/* stn-nips2015 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/fastspeech-neurips2019.js.
 * Usage: <script src="assets/anim/stn-nips2015.js"></script>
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

  /* ============ scene 1 — the problem: distortion defeats pooling ============ */
  step("Step 1 — the problem: rotate, scale or shift a digit and pooling cannot undo it. The FCN hits 5.2% and the CNN 0.8% error on RTS distortions.",
    "Table 1 (RTS): FCN 5.2%, CNN 0.8% — rotation, scale and shift defeat pooling invariance.",
    function (g) {
      var i, a = [];
      /* card A: distorted digit */
      a.push(S("rect", { x: 55, y: 116, width: 260, height: 270, rx: 10, fill: "rgba(244,88,122,0.04)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 75, 144, "INPUT: RTS-DISTORTED MNIST", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 105, y: 160, width: 160, height: 160, rx: 6, fill: "rgba(238,243,248,0.03)", stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      var dg = S("g", { transform: "rotate(28 185 240) translate(14 -18)" }, g);
      var dt = TX(dg, 185, 268, "2", { "font-size": 96, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      a.push(dt);
      a.push(TX(g, 75, 350, "rotated ~28°, scaled,", { "font-size": 13.5, fill: C.red, opacity: 0 }));
      a.push(TX(g, 75, 370, "shifted off-centre", { "font-size": 13.5, fill: C.red, opacity: 0 }));
      /* card B: pooled CNN fails */
      a.push(S("rect", { x: 350, y: 116, width: 260, height: 270, rx: 10, fill: "rgba(244,88,122,0.04)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 370, 144, "CNN: POOLING IS NOT ENOUGH", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 6; i++) {
        a.push(S("rect", { x: 375 + i * 36, y: 170, width: 30, height: 30, rx: 4, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1, opacity: 0 }, g));
      }
      a.push(TX(g, 370, 240, "max-pool shrinks the map,", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 370, 260, "it cannot rotate the digit back.", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 380 292 L 590 292", stroke: C.red, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 370, 330, "error 0.8% (CNN) / 5.2% (FCN)", { "font-size": 15, fill: C.red, "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 370, 356, "on RTS distortions (Table 1)", { "font-size": 13, fill: C.dim, opacity: 0 }));
      /* card C: the ST idea */
      a.push(S("rect", { x: 645, y: 116, width: 260, height: 270, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 665, 144, "SPATIAL TRANSFORMER: WARP IT BACK", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 668, y: 160, width: 90, height: 90, rx: 6, fill: "rgba(238,243,248,0.03)", stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      TX(g, 713, 224, "2", { "font-size": 52, "font-weight": 700, fill: C.sub, "text-anchor": "middle", transform: "rotate(28 713 205)" });
      a.push(S("path", { d: "M 764 205 L 786 205 L 786 199 L 798 207 L 786 215 L 786 209 L 764 209 Z", fill: C.teal, opacity: 0 }, g));
      a.push(S("rect", { x: 804, y: 160, width: 90, height: 90, rx: 6, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 849, 226, "2", { "font-size": 52, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 665, 286, "the network regresses the warp", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 665, 306, "itself - differentiable, trained", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 665, 326, "by the class labels alone", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.red, label: "FCN error, RTS (Table 1)" },
        { x: 480, c: C.orange, label: "CNN error, RTS" },
        { x: 790, c: C.teal, label: "ST-CNN TPS error, RTS" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["5.2%", "0.8%", "0.5%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — the module anatomy ============ */
  step("Step 2 — the module: a localisation net regresses theta from the feature map U; a grid generator and bilinear sampler warp U into V; the classifier's loss trains theta.",
    "U to f_loc to theta to grid generator to bilinear sampler to V; gradients flow back through sampling (Eq. 6-7).",
    function (g) {
      var i, a = [];
      var boxes = [
        [40, "U", "input feature map", C.blue],
        [192, "f_loc", "localisation net", C.purple],
        [344, "theta", "transform params", C.orange],
        [496, "grid gen", "T_theta(G), Eq. 1", C.teal],
        [648, "sampler", "bilinear, Eq. 3+5", C.teal],
        [800, "V", "warped map", C.blue]
      ];
      for (i = 0; i < boxes.length; i++) {
        a.push(S("rect", { x: boxes[i][0], y: 140, width: 120, height: 62, rx: 8, fill: "rgba(238,243,248,0.04)", stroke: boxes[i][3], "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, boxes[i][0] + 60, 166, boxes[i][1], { "font-size": 16, "font-weight": 800, fill: boxes[i][3], "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, boxes[i][0] + 60, 188, boxes[i][2], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        if (i < 5) a.push(S("path", { d: "M " + (boxes[i][0] + 124) + " 171 L " + (boxes[i][0] + 140) + " 171 L " + (boxes[i][0] + 140) + " 165 L " + (boxes[i][0] + 152) + " 173 L " + (boxes[i][0] + 140) + " 181 L " + (boxes[i][0] + 140) + " 175 L " + (boxes[i][0] + 124) + " 175 Z", fill: C.grey, opacity: 0 }, g));
      }
      /* classifier + loss below */
      a.push(S("rect", { x: 496, y: 260, width: 170, height: 54, rx: 8, fill: "rgba(238,243,248,0.04)", stroke: C.sub, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 581, 282, "classifier", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 581, 302, "task loss (labels only)", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 860 202 L 860 240 L 680 240 L 680 260 L 674 260", fill: "none", stroke: C.grey, "stroke-width": 1.4, opacity: 0 }, g));
      /* gradient return path */
      a.push(S("path", { d: "M 496 287 L 252 287 L 252 202", fill: "none", stroke: C.red, "stroke-width": 1.6, "stroke-dasharray": "6 5", opacity: 0 }, g));
      a.push(S("path", { d: "M 252 206 L 246 216 L 258 216 Z", fill: C.red, opacity: 0 }, g));
      a.push(TX(g, 280, 278, "gradients back into f_loc (Eq. 6-7)", { "font-size": 13.5, fill: C.red, opacity: 0 }));
      /* placement notes */
      a.push(TX(g, 40, 350, "place anywhere: before the classifier (ST-CNN Single) or at four depths (Multi, 6% slower)", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 40, 372, "any differentiable warp fits: affine (6), projective (8), thin plate splines (16)", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.orange, label: "affine parameters" },
        { x: 480, c: C.purple, label: "projective parameters" },
        { x: 790, c: C.teal, label: "TPS control points" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["6", "8", "16"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — Eq. 1: the grid warp ============ */
  step("Step 3 — Eq. 1 maps every output pixel to a read point: (x^s, y^s) = A_theta (x^t, y^t, 1)^T. Coordinates are normalised to [-1, 1], so the warp is resolution-free.",
    "Eq. 1 maps every output pixel to where to read in U; attention (Eq. 2) is just s, t_x, t_y.",
    function (g) {
      var i, r, a = [];
      var CX = 175, CY = 245, R = 80;
      /* input frame: warped lattice + rotated digit */
      a.push(S("rect", { x: 55, y: 125, width: 240, height: 240, rx: 8, fill: "rgba(238,243,248,0.03)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 55, 385, "INPUT U: rotated digit,", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 55, 402, "warped sampling grid", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var lat = S("g", {}, g);
      for (i = -4; i <= 4; i++) {
        a.push(S("line", { x1: CX + i * 20, y1: CY - R, x2: CX + i * 20, y2: CY + R, stroke: C.teal, "stroke-width": 0.8, "stroke-opacity": 0.5, opacity: 0 }, lat));
        a.push(S("line", { x1: CX - R, y1: CY + i * 20, x2: CX + R, y2: CY + i * 20, stroke: C.teal, "stroke-width": 0.8, "stroke-opacity": 0.5, opacity: 0 }, lat));
      }
      a.push(TX(lat, CX, CY + 26, "2", { "font-size": 72, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      /* output frame: regular lattice, upright digit */
      a.push(S("rect", { x: 370, y: 125, width: 240, height: 240, rx: 8, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 370, 385, "OUTPUT V: upright digit,", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 370, 402, "regular grid", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var CX2 = 490;
      for (i = -4; i <= 4; i++) {
        a.push(S("line", { x1: CX2 + i * 20, y1: CY - R, x2: CX2 + i * 20, y2: CY + R, stroke: C.teal, "stroke-width": 0.8, "stroke-opacity": 0.35, opacity: 0 }, g));
        a.push(S("line", { x1: CX2 - R, y1: CY + i * 20, x2: CX2 + R, y2: CY + i * 20, stroke: C.teal, "stroke-width": 0.8, "stroke-opacity": 0.35, opacity: 0 }, g));
      }
      a.push(TX(g, CX2, CY + 26, "2", { "font-size": 72, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 305 245 L 356 245 L 356 238 L 370 247 L 356 256 L 356 249 L 305 249 Z", fill: C.grey, opacity: 0 }, g));
      /* right: the affine matrix */
      a.push(TX(g, 650, 140, "A_theta  (2 x 3, Eq. 1)", { "font-size": 15, fill: C.orange, "font-weight": 700, opacity: 0 }));
      var mvals = [["theta11", "theta12", "tx"], ["theta21", "theta22", "ty"]];
      var mTx = [];
      for (r = 0; r < 2; r++) for (i = 0; i < 3; i++) {
        mTx.push(TX(g, 660 + i * 88, 172 + r * 30, mvals[r][i], { "font-size": 14, fill: C.ink, opacity: 0 }));
      }
      a.push(S("path", { d: "M 648 150 L 640 150 L 640 212 L 648 212", fill: "none", stroke: C.grey, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(S("path", { d: "M 908 150 L 916 150 L 916 212 L 908 212", fill: "none", stroke: C.grey, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 650, 246, "attention = scale + shift only:", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 650, 266, "A_theta = [[s, 0, tx], [0, s, ty]]", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 650, 292, "(Eq. 2) - the classical attention", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 650, 312, "operator falls out as a special case", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.orange, label: "parameters in A_theta" },
        { x: 480, c: C.teal, label: "grid coordinates range" },
        { x: 790, c: C.blue, label: "sampler taps per pixel" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n, i2;
          for (i2 = 0; i2 < n; i2++) a[i2].setAttribute("opacity", clamp((t - i2 * stp) / 0.1, 0, 1));
          var ang = -70 + 44 * ease(clamp((t - 0.25) / 0.45, 0, 1));
          lat.setAttribute("transform", "rotate(" + ang + " " + CX + " " + CY + ")");
          for (i2 = 0; i2 < mTx.length; i2++) mTx[i2].setAttribute("opacity", clamp((t - 0.3 - i2 * 0.05) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["6", "[-1, 1]", "4"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — differentiable sampling ============ */
  step("Step 4 — the sampler makes the warp trainable: bilinear weights ramp linearly between pixels (Eq. 5), so the gradient into the coordinate is +/-1 (Eq. 7).",
    "NN sampling: zero gradient. Bilinear (Eq. 5, 7): +/-1 via two pixels — the warp becomes trainable.",
    function (g) {
      var i, a = [];
      var X0 = 90, PW = 56, Y = 200;
      a.push(TX(g, 60, 122, "one output pixel reads pixel m at fractional coordinate x^s:", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      for (i = 0; i < 7; i++) {
        a.push(S("rect", { x: X0 + i * PW, y: Y, width: PW - 6, height: 64, rx: 6, fill: i === 3 || i === 4 ? "rgba(90,167,240,0.10)" : "rgba(238,243,248,0.03)", stroke: i === 3 || i === 4 ? C.blue : C.grey, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, X0 + i * PW + (PW - 6) / 2, Y + 40, i === 3 ? "m" : i === 4 ? "m+1" : "…", { "font-size": 14, fill: i === 3 || i === 4 ? C.blue : C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var mk = S("g", {}, g);
      var mkL = S("line", { x1: 0, y1: Y - 26, x2: 0, y2: Y + 84, stroke: C.teal, "stroke-width": 2.4, opacity: 0 }, mk);
      var mkD = S("path", { d: "M 0 " + (Y - 34) + " L -8 " + (Y - 48) + " L 8 " + (Y - 48) + " Z", fill: C.teal, opacity: 0 }, mk);
      a.push(mkL); a.push(mkD);
      var lblMk = TX(g, 0, Y - 56, "x^s", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      /* weight bars */
      var barA = S("rect", { x: X0 + 3 * PW, y: 300, width: 30, height: 0, rx: 3, fill: C.teal, opacity: 0 }, g);
      var barB = S("rect", { x: X0 + 4 * PW - 6, y: 300, width: 30, height: 0, rx: 3, fill: C.orange, opacity: 0 }, g);
      a.push(barA); a.push(barB);
      a.push(S("line", { x1: X0 + 3 * PW, y1: 300, x2: X0 + 4 * PW + 24, y2: 300, stroke: C.grey, "stroke-width": 1 }, g));
      var lblA = TX(g, X0 + 3 * PW - 10, 316, "", { "font-size": 13, fill: C.teal, "text-anchor": "end" });
      var lblB = TX(g, X0 + 4 * PW + 36, 316, "", { "font-size": 13, fill: C.orange, "text-anchor": "start" });
      /* right text */
      a.push(TX(g, 560, 152, "bilinear kernel (Eq. 5)", { "font-size": 14.5, fill: C.teal, "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 560, 174, "k = max(0, 1-|x^s - m|)", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 560, 200, "gradient into the coordinate", { "font-size": 14.5, fill: C.orange, "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 560, 222, "= +/-1 from the two bracketing", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 560, 242, "pixels (Eq. 7) -> chain rule", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 560, 262, "-> theta in f_loc. Trains!", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 60, 350, "nearest-neighbour kernel: weights never change with x^s -> gradient 0 -> theta unlearnable", { "font-size": 13.5, fill: C.red, opacity: 0 }));
      a.push(TX(g, 60, 372, "bilinear: weights move -> gradient flows -> the whole warp trains end-to-end", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.teal, label: "pixels blended (2D)" },
        { x: 480, c: C.orange, label: "sub-gradient, bilinear (Eq. 7)" },
        { x: 790, c: C.red, label: "gradient, nearest-neighbour" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n, i2;
          for (i2 = 0; i2 < n; i2++) a[i2].setAttribute("opacity", clamp((t - i2 * stp) / 0.1, 0, 1));
          var xs = 3.05 + 0.6 * ease(clamp((t - 0.25) / 0.5, 0, 1)); /* pixel index units */
          var px = X0 + xs * (PW) - (PW - 6) / 2 + 0; /* sample point between pixel 3 and 4 */
          px = X0 + 3 * PW + (xs - 3) * PW;
          mk.setAttribute("transform", "translate(" + px + " 0)");
          mk.setAttribute("opacity", clamp((t - 0.15) / 0.1, 0, 1));
          lblMk.setAttribute("x", px);
          lblMk.setAttribute("opacity", clamp((t - 0.15) / 0.1, 0, 1));
          var wA = clamp(1 - (xs - 3), 0, 1), wB = clamp(1 - (4 - xs), 0, 1);
          barA.setAttribute("height", wA * 56); barA.setAttribute("y", 300 - wA * 56);
          barB.setAttribute("height", wB * 56); barB.setAttribute("y", 300 - wB * 56);
          lblA.textContent = "w=" + wA.toFixed(2);
          lblB.textContent = "w=" + wB.toFixed(2);
          lblA.setAttribute("opacity", clamp((t - 0.3) / 0.1, 0, 1));
          lblB.setAttribute("opacity", clamp((t - 0.3) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["4", "+/-1", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Step 5 — headline: one module improves three benchmarks: MNIST RTS 0.5%, SVHN state of the art at 3.6 / 3.9%, CUB birds 84.1% vs 82.3%.",
    "Tables 1-3: MNIST RTS 0.5%, SVHN 3.6% SOTA, CUB 84.1% vs 82.3%; co-localisation up to 100%.",
    function (g) {
      var i, a = [], bars = [], vals = [];
      var rows = [
        ["MNIST RTS error (Table 1)", 0.8, 0.5, "CNN 0.8", "ST-CNN TPS 0.5", 0.9],
        ["SVHN 64px error (Table 2)", 3.9, 3.6, "DRAM* 3.9", "ST-CNN Multi 3.6", 4.2],
        ["CUB accuracy (Table 3)", 82.3, 84.1, "CNN baseline 82.3", "4xST-CNN 448px 84.1", 86]
      ];
      var X = 330, SC = 460;
      for (i = 0; i < 3; i++) {
        var y = 136 + i * 84, mx = rows[i][5];
        a.push(TX(g, 60, y + 14, rows[i][0], { "font-size": 14.5, fill: C.ink, "font-weight": 700, opacity: 0 }));
        a.push(TX(g, 60, y + 36, "grey = best baseline", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
        bars.push(S("rect", { x: X, y: y - 2, width: 0, height: 20, rx: 3, fill: C.grey, opacity: 0 }, g));
        bars.push(S("rect", { x: X, y: y + 24, width: 0, height: 20, rx: 3, fill: C.teal, opacity: 0 }, g));
        vals.push(TX(g, X + rows[i][1] / mx * SC + 10, y + 13, rows[i][3], { "font-size": 13, fill: C.sub, opacity: 0 }));
        vals.push(TX(g, X + rows[i][2] / mx * SC + 10, y + 39, rows[i][4], { "font-size": 13, fill: C.teal, "font-weight": 700, opacity: 0 }));
      }
      a.push(TX(g, 60, 396, "co-localisation (Table 5): 100% clean / 75-94% cluttered, no boxes, no labels", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.teal, label: "MNIST RTS error" },
        { x: 480, c: C.orange, label: "SVHN sequence error" },
        { x: 790, c: C.blue, label: "CUB test accuracy" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n, i2;
          for (i2 = 0; i2 < n; i2++) a[i2].setAttribute("opacity", clamp((t - i2 * stp) / 0.1, 0, 1));
          for (i2 = 0; i2 < 3; i2++) {
            var p = ease(clamp((t - 0.15 - i2 * 0.08) / 0.35, 0, 1));
            var mx = rows[i2][5];
            bars[i2 * 2].setAttribute("width", rows[i2][1] / mx * SC * p);
            bars[i2 * 2 + 1].setAttribute("width", rows[i2][2] / mx * SC * p);
            bars[i2 * 2].setAttribute("opacity", clamp((t - 0.1 - i2 * 0.08) / 0.08, 0, 1));
            bars[i2 * 2 + 1].setAttribute("opacity", clamp((t - 0.1 - i2 * 0.08) / 0.08, 0, 1));
            vals[i2 * 2].setAttribute("opacity", clamp((p - 0.9) / 0.1, 0, 1));
            vals[i2 * 2 + 1].setAttribute("opacity", clamp((p - 0.9) / 0.1, 0, 1));
          }
          cnt.set(t > 0.9 ? ["0.5%", "3.6%", "84.1%"] : ["", "", ""]);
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
    TX(svg, 40, 54, "Spatial Transformers: the net learns to look", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Jaderberg et al. (Google DeepMind) · NIPS 2015 | a differentiable warp trained by backpropagation", { "font-size": 17, fill: C.sub });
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