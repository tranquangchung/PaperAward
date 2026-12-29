/* perceptual-losses-eccv2016.js — animation for "Perceptual Losses for Real-Time Style
   Transfer and Super-Resolution" — Johnson, Alahi, Fei-Fei — ECCV 2016
   6 scenes: system overview -> pixel vs perceptual loss -> feature reconstruction
   -> Gram-matrix style loss -> Table 1 speed -> headline. Engine copied from mixup-iclr2018.js */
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

  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5 }, g);
    return {
      title: TX(g, x + 14, y + 26, "", { "font-size": 15, "font-weight": 700, fill: color }),
      line: function (i, str, attrs) {
        return TX(g, x + 14, y + 52 + i * 22, str, Object.assign({ "font-size": 14, fill: C.sub }, attrs || {}));
      }
    };
  }

  /* ================= Scene 1 — the system (Fig. 2) ================= */
  step("Step 1: The system. A transform network f_W maps a content image x to a stylized output y̅. A frozen VGG-16 extractor φ (and ψ) looks at both the output and the targets, and the training loss lives entirely in feature space: distances between activations (content) and between Gram matrices (style).",
    "Fig. 2: train f_W once against a frozen feature extractor — no optimization per image",
    function (g) {
      TX(g, 40, 124, "Train one network: content image in, stylized image out", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* content image */
      S("rect", { x: 60, y: 150, width: 170, height: 120, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      S("circle", { cx: 190, cy: 185, r: 14, fill: C.orange, opacity: 0.9 }, g);
      S("path", { d: "M 70 258 L 125 195 L 165 240 L 195 205 L 222 258 Z", fill: C.grey }, g);
      S("path", { d: "M 70 258 L 125 195 L 165 240 L 195 205 L 222 258", fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 60, 292, "content image  x", { "font-size": 14, "font-weight": 700, fill: C.blue });
      /* style image */
      S("rect", { x: 60, y: 330, width: 170, height: 120, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      var strokes = [[C.red, 0], [C.orange, 1], [C.purple, 2], [C.teal, 3]];
      for (var i = 0; i < 14; i++) {
        var col = strokes[i % 4][0];
        var sx = 72 + (i % 5) * 30, sy = 348 + Math.floor(i / 5) * 34;
        S("path", { d: "M " + sx + " " + (sy + 16) + " q 8 -18 18 -6", fill: "none", stroke: col, "stroke-width": 3, "stroke-linecap": "round" }, g);
      }
      TX(g, 60, 472, "style image  y_s", { "font-size": 14, "font-weight": 700, fill: C.orange });
      /* transform net */
      S("rect", { x: 330, y: 195, width: 180, height: 90, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 350, 232, "transform net", { "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(g, 350, 258, "f_W : 5 residual blocks", { "font-size": 13, fill: C.sub });
      /* output */
      S("rect", { x: 640, y: 180, width: 170, height: 120, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
      S("circle", { cx: 770, cy: 213, r: 14, fill: C.red, opacity: 0.9 }, g);
      S("path", { d: "M 650 288 L 705 225 L 745 270 L 775 235 L 802 288 Z", fill: "none", stroke: C.purple, "stroke-width": 3 }, g);
      for (var k = 0; k < 6; k++) {
        S("path", { d: "M " + (656 + k * 26) + " 280 q 7 -14 15 -5", fill: "none", stroke: [C.teal, C.orange, C.purple][k % 3], "stroke-width": 2.5, "stroke-linecap": "round" }, g);
      }
      TX(g, 640, 322, "stylized output  y̅", { "font-size": 14, "font-weight": 700, fill: C.purple });
      /* arrows */
      var a1 = S("path", { d: "M 230 215 C 280 215 290 235 330 238", fill: "none", stroke: C.ink, "stroke-width": 2.5, opacity: 0 }, g);
      var a2 = S("path", { d: "M 510 240 L 640 240", fill: "none", stroke: C.ink, "stroke-width": 2.5, opacity: 0 }, g);
      S("path", { d: "M 622 232 L 640 240 L 622 248", fill: "none", stroke: C.ink, "stroke-width": 2.5 }, g);
      var a3 = S("path", { d: "M 230 390 C 280 390 300 415 330 420", fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var a4 = S("path", { d: "M 725 300 C 725 350 680 380 645 400", fill: "none", stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var a5 = S("path", { d: "M 145 270 C 145 330 240 400 330 415", fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      /* frozen extractor */
      var vgg = S("g", { opacity: 0 }, g);
      S("rect", { x: 330, y: 395, width: 300, height: 76, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2.5 }, vgg);
      TX(vgg, 350, 428, "frozen VGG-16  φ  ( + ψ )", { "font-size": 16, "font-weight": 800, fill: C.red });
      TX(vgg, 350, 454, "never trained — only measures distance", { "font-size": 13, fill: C.sub });
      var l1 = TX(g, 660, 415, "ℓ_feat( φ(y̅), φ(x) )", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var l2 = TX(g, 660, 443, "ℓ_style( ψ(y̅), ψ(y_s) )", { "font-size": 15, "font-weight": 700, fill: C.orange, opacity: 0 });
      var note1 = TX(g, 330, 375, "loss lives in feature space, not pixels", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          a1.setAttribute("opacity", clamp(e / 0.25, 0, 1));
          a2.setAttribute("opacity", clamp((e - 0.2) / 0.25, 0, 1));
          vgg.setAttribute("opacity", clamp((e - 0.35) / 0.25, 0, 1));
          a5.setAttribute("opacity", clamp((e - 0.45) / 0.2, 0, 1) * 0.9);
          a3.setAttribute("opacity", clamp((e - 0.55) / 0.2, 0, 1) * 0.9);
          a4.setAttribute("opacity", clamp((e - 0.65) / 0.2, 0, 1) * 0.9);
          note1.setAttribute("opacity", clamp((e - 0.5) / 0.2, 0, 1));
          l1.setAttribute("opacity", clamp((e - 0.7) / 0.15, 0, 1));
          l2.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
        }
      };
    });

  /* ================= Scene 2 — pixel loss vs perceptual loss ================= */
  step("Step 2: Why not the pixel loss? Take an image and shift it by a single pixel: in pixel space the error is enormous, yet the two images are semantically identical. A distance measured in a frozen classifier's feature space does not care about the shift — that is the whole trick.",
    "A 1-pixel shift: huge pixel-space error, negligible feature-space error",
    function (g) {
      TX(g, 40, 124, "Shift an image 1 pixel: pixels scream, semantics do not", { "font-size": 20, "font-weight": 800, fill: C.ink });
      function drawMotif(px, py, dx) {
        S("rect", { x: px, y: py, width: 180, height: 180, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
        var o = dx;
        S("circle", { cx: px + 128 + o, cy: py + 44, r: 16, fill: C.orange }, g);
        S("path", { d: "M " + (px + 10 + o) + " " + (py + 168) + " L " + (px + 66 + o) + " " + (py + 96) + " L " + (px + 106 + o) + " " + (py + 142) + " L " + (px + 136 + o) + " " + (py + 106) + " L " + (px + 170 + o) + " " + (py + 168) + " Z", fill: C.grey }, g);
        S("path", { d: "M " + (px + 10 + o) + " " + (py + 168) + " L " + (px + 66 + o) + " " + (py + 96) + " L " + (px + 106 + o) + " " + (py + 142) + " L " + (px + 136 + o) + " " + (py + 106) + " L " + (px + 170 + o) + " " + (py + 168), fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      }
      drawMotif(80, 160, 0);
      drawMotif(320, 160, 5);
      TX(g, 80, 362, "image  y", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 320, 362, "same image, shifted", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var sh = S("path", { d: "M 268 250 L 312 250 M 300 242 L 312 250 L 300 258", fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      var shTx = TX(g, 250, 226, "1-px shift", { "font-size": 13, "font-weight": 700, fill: C.orange, opacity: 0 });
      /* bars */
      var base = 430;
      var b1 = S("rect", { x: 600, y: base, width: 76, height: 0, fill: C.red }, g);
      var b2 = S("rect", { x: 760, y: base, width: 76, height: 0, fill: C.teal }, g);
      S("line", { x1: 570, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 578, 150, "loss size (illustrative)", { "font-size": 13, fill: C.dim });
      var v1 = TX(g, 638, 0, "HUGE", { "font-size": 15, "font-weight": 800, fill: C.red, opacity: 0 });
      var v2 = TX(g, 798, 0, "≈ 0", { "font-size": 15, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 596, 456, "pixel MSE", { "font-size": 14, "font-weight": 700, fill: C.red });
      TX(g, 738, 456, "ℓ_feat (relu2_2)", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(g, 596, 478, "‖ y̅ − y ‖²", { "font-size": 13, fill: C.sub });
      TX(g, 738, 478, "φ-space distance", { "font-size": 13, fill: C.sub });
      var cd = card(g, 80, 378, 440, 104, C.blue);
      cd.title.textContent = "What the network is asked to do";
      cd.line(0, "Pixel loss: reproduce exact intensities — a shift is an error.");
      cd.line(1, "Feature loss: a frozen classifier must see the same content,");
      cd.line(2, "so tiny shifts are free and fine textures can be invented.");
      return {
        update: function (t) {
          var e = ease(t);
          sh.setAttribute("opacity", clamp(e / 0.3, 0, 1));
          shTx.setAttribute("opacity", clamp(e / 0.3, 0, 1));
          var h1 = 230 * clamp((e - 0.3) / 0.3, 0, 1);
          var h2 = 26 * clamp((e - 0.45) / 0.3, 0, 1);
          b1.setAttribute("height", h1); b1.setAttribute("y", base - h1);
          b2.setAttribute("height", h2); b2.setAttribute("y", base - h2);
          v1.setAttribute("y", base - h1 - 10); v1.setAttribute("opacity", clamp((e - 0.55) / 0.2, 0, 1));
          v2.setAttribute("y", base - h2 - 10); v2.setAttribute("opacity", clamp((e - 0.7) / 0.2, 0, 1));
        }
      };
    });

  /* ================= Scene 3 — feature reconstruction (Fig. 3) ================= */
  step("Step 3: Reconstruct an image by matching its VGG activations at one layer only. Shallow layers (relu1_x) keep color and fine structure; deep layers (relu3_x) keep only the coarse layout — texture and color dissolve. The paper's content loss uses relu2_2: enough structure, none of the texture.",
    "Fig. 3: feature matching at relu1_1 … relu3_3 — structure kept early, texture lost late",
    function (g) {
      TX(g, 40, 124, "Match activations at one layer: what survives?", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var xs = [65, 233, 401, 569, 737], W = 150, H = 150, Y = 165;
      var cfg = [
        { lab: "relu1_1", sun: C.orange, mtn: C.grey, edge: C.blue, noise: 26 },
        { lab: "relu1_2", sun: C.orange, mtn: "#4a5568", edge: C.blue, noise: 8 },
        { lab: "relu2_2", sun: "#8a7a55", mtn: "#4a5568", edge: C.dim, noise: 0 },
        { lab: "relu3_1", sun: null, mtn: C.grey, edge: C.dim, noise: 0, blobs: 2 },
        { lab: "relu3_3", sun: null, mtn: "#4a5568", edge: C.dim, noise: 0, blobs: 1 }
      ];
      var groups = [];
      cfg.forEach(function (cf, ti) {
        var grp = S("g", { opacity: 0 }, g);
        var x = xs[ti];
        S("rect", { x: x, y: Y, width: W, height: H, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, grp);
        if (cf.blobs) {
          if (cf.blobs === 2) {
            S("ellipse", { cx: x + 55, cy: Y + 95, rx: 40, ry: 28, fill: cf.mtn }, grp);
            S("ellipse", { cx: x + 105, cy: Y + 105, rx: 34, ry: 22, fill: cf.mtn, opacity: 0.8 }, grp);
          } else {
            S("ellipse", { cx: x + 75, cy: Y + 80, rx: 55, ry: 45, fill: cf.mtn }, grp);
          }
        } else {
          if (cf.sun) S("circle", { cx: x + 112, cy: Y + 38, r: 13, fill: cf.sun }, grp);
          S("path", { d: "M " + (x + 10) + " " + (Y + 138) + " L " + (x + 55) + " " + (Y + 72) + " L " + (x + 88) + " " + (Y + 110) + " L " + (x + 112) + " " + (Y + 82) + " L " + (x + 140) + " " + (Y + 138) + " Z", fill: cf.mtn }, grp);
          S("path", { d: "M " + (x + 10) + " " + (Y + 138) + " L " + (x + 55) + " " + (Y + 72) + " L " + (x + 88) + " " + (Y + 110) + " L " + (x + 112) + " " + (Y + 82) + " L " + (x + 140) + " " + (Y + 138), fill: "none", stroke: cf.edge, "stroke-width": 1.5 }, grp);
          for (var n = 0; n < cf.noise; n++) {
            var nx = x + 8 + (n * 53) % (W - 16), ny = Y + 8 + (n * 97) % (H - 16);
            S("circle", { cx: nx, cy: ny, r: 1.8, fill: [C.teal, C.purple, C.red, C.blue][n % 4], opacity: 0.7 }, grp);
          }
        }
        TX(grp, x, Y + H + 26, "match " + cf.lab, { "font-size": 14, "font-weight": 700, fill: ti === 2 ? C.teal : C.sub });
        groups.push(grp);
      });
      var n1 = TX(g, 65, 400, "Shallow layers: structure AND color survive. Deep layers: coarse layout only — texture and color dissolve.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 65, 428, "Content loss uses relu2_2 — the middle of the road. Super-resolution trains with this exact loss (§4.2).", { "font-size": 15, fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          groups.forEach(function (grp, i) { grp.setAttribute("opacity", clamp((e - i * 0.13) / 0.25, 0, 1)); });
          n1.setAttribute("opacity", clamp((e - 0.7) / 0.15, 0, 1));
          n2.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
        }
      };
    });

  /* ================= Scene 4 — Gram-matrix style loss (Fig. 4) ================= */
  step("Step 4: Style is the mirror image. The Gram matrix of a layer — inner products between filter channels at every location — records WHICH textures occur together and forgets WHERE they are. Reconstruct an image by matching Grams and the texture and palette return while the shape dissolves.",
    "Fig. 4: matching Gram matrices keeps style, loses structure — the opposite of feature matching",
    function (g) {
      TX(g, 40, 124, "Match Gram matrices: style survives, shape dissolves", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var xs = [65, 265, 465, 665], W = 170, H = 170, Y = 158;
      var cfg = [
        { lab: "G at relu1_1", n: 34, len: 12 },
        { lab: "G at relu2_2", n: 20, len: 22 },
        { lab: "G at relu3_3", n: 10, len: 0, rx: 24 },
        { lab: "G at relu4_3", n: 6, len: 0, rx: 36 }
      ];
      var pal = [C.red, C.orange, C.purple, C.teal, C.blue];
      var groups = [];
      cfg.forEach(function (cf, ti) {
        var grp = S("g", { opacity: 0 }, g);
        var x = xs[ti];
        S("rect", { x: x, y: Y, width: W, height: H, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, grp);
        for (var j = 0; j < cf.n; j++) {
          var px = x + 14 + (j * 61) % (W - 28), py = Y + 18 + (j * 89) % (H - 36), col = pal[(j + ti) % 5];
          if (cf.len) {
            S("path", { d: "M " + px + " " + (py + cf.len) + " q " + cf.len * 0.7 + " " + -cf.len + " " + cf.len + " " + -cf.len * 0.4, fill: "none", stroke: col, "stroke-width": 3, "stroke-linecap": "round", opacity: 0.9 }, grp);
          } else {
            var rx = cf.rx, ry = rx * 0.72;
            var ex = x + 10 + rx + (j * 61) % (W - 20 - 2 * rx);
            var ey = Y + 10 + ry + (j * 89) % (H - 20 - 2 * ry);
            S("ellipse", { cx: ex, cy: ey, rx: rx, ry: ry, fill: col, opacity: 0.75 }, grp);
          }
        }
        TX(grp, x, Y + H + 26, cf.lab, { "font-size": 14, "font-weight": 700, fill: C.sub });
        groups.push(grp);
      });
      var cd = card(g, 65, 380, 590, 104, C.orange);
      cd.title.textContent = "Gram matrix G(x) of layer j";
      cd.line(0, "G(c,c′) = correlation of channels c, c′ over all spatial locations.");
      cd.line(1, "It answers WHICH textures occur together — and forgets WHERE.");
      cd.line(2, "Match G at several layers → the palette and brushwork return.", { fill: C.orange, "font-weight": 700 });
      var n2 = TX(g, 690, 420, "Mirror image of", { "font-size": 14, fill: C.dim });
      var n3 = TX(g, 690, 442, "Fig. 3: style kept,", { "font-size": 14, "font-weight": 700, fill: C.sub });
      var n4 = TX(g, 690, 464, "structure lost.", { "font-size": 14, "font-weight": 700, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          groups.forEach(function (grp, i) { grp.setAttribute("opacity", clamp((e - i * 0.15) / 0.25, 0, 1)); });
          [n2, n3, n4].forEach(function (n, i) { n.setAttribute("opacity", clamp((e - 0.7 - i * 0.08) / 0.2, 0, 1)); });
        }
      };
    });

  /* ================= Scene 5 — Table 1: speed ================= */
  step("Step 5: The payoff (Table 1). The baseline optimizes one image for 3–215 seconds; the trained network produces a stylized image in 15–210 milliseconds — one feed-forward pass. That is up to 1060× faster, and 512×512 images stream at 20 FPS on a GTX Titan X.",
    "Table 1: Gatys-style optimization (500 iters) vs one pass of f_W — log scale, GTX Titan X",
    function (g) {
      TX(g, 40, 124, "One feed-forward pass vs 500 optimization steps", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var x0 = 250, maxw = 520, D = Math.log10(214.44) + 2;
      function w(v) { return 40 + maxw * (Math.log10(v) + 2) / D; }
      var rows = [
        { res: "256×256", base: 15.86, ours: 0.015, sp: "1060× faster" },
        { res: "512×512", base: 54.85, ours: 0.05, sp: "1026× faster" },
        { res: "1024×1024", base: 214.44, ours: 0.21, sp: "1042× faster" }
      ];
      var bars = [];
      rows.forEach(function (r, ri) {
        var gy = 156 + ri * 106;
        TX(g, 60, gy + 24, r.res, { "font-size": 17, "font-weight": 800, fill: C.ink });
        TX(g, 60, gy + 62, "our net", { "font-size": 13, fill: C.dim });
        var bb = S("rect", { x: x0, y: gy, width: 0, height: 30, rx: 4, fill: C.red }, g);
        var bo = S("rect", { x: x0, y: gy + 38, width: 0, height: 30, rx: 4, fill: C.teal }, g);
        var tb = TX(g, x0 + 8, gy + 21, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        var to = TX(g, x0 + 8, gy + 59, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        var ts = TX(g, 812, gy + 40, r.sp, { "font-size": 16, "font-weight": 800, fill: C.orange, opacity: 0 });
        bars.push({ bb: bb, bo: bo, tb: tb, to: to, ts: ts, r: r });
      });
      TX(g, x0, 470, "seconds per image — log scale (GTX Titan X). Our net ≈ 2× one baseline iteration.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            var ph = clamp((e - i * 0.16) / 0.22, 0, 1);
            var wb = w(b.r.base) * ph, wo = w(b.r.ours) * ph;
            b.bb.setAttribute("width", wb);
            b.bo.setAttribute("width", wo);
            b.tb.setAttribute("x", x0 + wb + 8);
            b.tb.textContent = ph > 0.9 ? b.r.base + " s" : "";
            b.to.setAttribute("x", x0 + wo + 8);
            b.to.textContent = ph > 0.9 ? b.r.ours + " s" : "";
            b.ts.setAttribute("opacity", clamp((e - 0.6 - i * 0.1) / 0.2, 0, 1));
          });
        }
      };
    });

  /* ================= Scene 6 — headline ================= */
  step("Step 6: Headline results. Amortizing the optimization into a feed-forward network buys three orders of magnitude in speed with qualitative quality preserved — and the same feature-space loss sharpens super-resolution at ×4 and ×8, where per-pixel training blurs.",
    "Johnson, Alahi, Fei-Fei — ECCV 2016 — real-time style transfer & sharper super-resolution",
    function (g) {
      TX(g, 40, 124, "What the paper bought with one loss idea", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var tiles = [
        { x: 45, big: "1060×", lab: "faster than optimizing", sub: "vs 500-iter baseline (Table 1)", col: C.teal },
        { x: 277, big: "20 FPS", lab: "512², real time", sub: "video style transfer, Titan X", col: C.blue },
        { x: 509, big: "relu2_2", lab: "the content-loss layer", sub: "structure kept, texture gone", col: C.purple },
        { x: 741, big: "×4, ×8", lab: "sharper super-res", sub: "higher SSIM than per-pixel at ×8 (Fig. 9)", col: C.orange }
      ];
      var gs = [];
      tiles.forEach(function (tl) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: tl.x, y: 170, width: 210, height: 170, rx: 14, fill: "none", stroke: tl.col, "stroke-width": 2 }, grp);
        TX(grp, tl.x + 20, 240, tl.big, { "font-size": 38, "font-weight": 800, fill: tl.col });
        TX(grp, tl.x + 20, 274, tl.lab, { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(grp, tl.x + 20, 300, tl.sub, { "font-size": 12.5, fill: C.sub });
        gs.push(grp);
      });
      var note = TX(g, 45, 404, "One idea — measure distance in a frozen feature space — powers style transfer, super-resolution, and beyond.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 45, 432, "Train once, run forever: no per-image optimization at test time.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          gs.forEach(function (grp, i) { grp.setAttribute("opacity", clamp((e - i * 0.18) / 0.28, 0, 1)); });
          note.setAttribute("opacity", clamp((e - 0.7) / 0.2, 0, 1));
          note2.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
        }
      };
    });

  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Perceptual Losses for Style Transfer & Super-Resolution", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Johnson, Alahi, Fei-Fei — ECCV 2016 — train once in feature space, run at 20 FPS", { "font-size": 17, fill: C.sub });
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