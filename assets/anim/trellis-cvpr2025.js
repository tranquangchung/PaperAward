// assets/anim/trellis-cvpr2025.js — TRELLIS (CVPR 2025) animation
// Structured 3D Latents for Scalable and Versatile 3D Generation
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
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: dense vs sparse ---- */
  step("Scene 1 · The problem: a dense grid stores mostly empty space. A 64-cubed grid has 262,144 cells, but a shape only fills a thin shell.",
    "262,144 cells, but the surface is a thin shell — TRELLIS keeps latents only on active voxels.",
    function (g) {
      var els = [];
      function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
      function panel(x, title, sub, d) {
        var p = F(S("g", {}, g), d);
        F(S("rect", { x: x, y: 150, width: 370, height: 290, rx: 8, fill: "#121a23", stroke: C.line }, p), d);
        F(TX(p, x + 185, 132, title, { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), d + 0.05);
        F(TX(p, x + 185, 466, sub, { "font-size": 14.5, fill: C.sub, "text-anchor": "middle" }), d + 0.45);
        return p;
      }
      var pl = panel(70, "Dense grid: every cell stored", "64³ = 262,144 cells · mostly empty", 0);
      var pr = panel(520, "Sparse grid: surface cells only", "a thin shell of active voxels", 0.3);
      var i, j, x, y;
      for (i = 0; i < 12; i++) for (j = 0; j < 9; j++) {
        x = 87 + i * 28; y = 169 + j * 28;
        F(S("rect", { x: x, y: y, width: 24, height: 24, rx: 3, fill: C.line }, pl), 0.08 + 0.012 * (i + j));
      }
      var cx = 705, cy = 295, r = 105;
      for (i = -5; i <= 5; i++) for (j = -5; j <= 5; j++) {
        var dx = i * 28, dy = j * 28;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (Math.abs(dist - r) < 20) {
          F(S("rect", { x: cx + dx - 12, y: cy + dy - 12, width: 24, height: 24, rx: 3, fill: C.teal, "fill-opacity": 0.85 }, pr), 0.4 + 0.02 * (Math.abs(i) + Math.abs(j)));
        }
      }
      F(TX(g, 480, 300, "vs", { "font-size": 26, "font-weight": 800, fill: C.dim, "text-anchor": "middle" }), 0.55);
      return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
    });

  /* ---- Scene 2: what a SLAT is ---- */
  step("Scene 2 · The structured latent (SLAT): every occupied voxel carries a local latent plus its integer 3D position.",
    "Occupied voxel → 8-dim latent + 3D position: a token sequence that lives in 3D space.",
    function (g) {
      var els = [];
      function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
      F(S("rect", { x: 110, y: 195, width: 110, height: 110, rx: 6, fill: C.teal, "fill-opacity": 0.16, stroke: C.teal, "stroke-width": 2 }, g), 0);
      F(TX(g, 165, 335, "one active voxel", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.08);
      F(S("line", { x1: 240, y1: 250, x2: 310, y2: 250, stroke: C.sub, "stroke-width": 2 }, g), 0.12);
      F(S("polygon", { points: "310,243 326,250 310,257", fill: C.sub }, g), 0.12);
      F(S("rect", { x: 350, y: 160, width: 530, height: 200, rx: 8, fill: "#121a23", stroke: C.line }, g), 0.2);
      F(TX(g, 378, 198, "z — local latent (8 numbers)", { "font-size": 17, "font-weight": 700, fill: C.ink }), 0.25);
      for (var i = 0; i < 8; i++) {
        F(S("rect", { x: 378 + i * 44, y: 214, width: 36, height: 36, rx: 4, fill: C.blue, "fill-opacity": 0.22, stroke: C.blue }, g), 0.3 + i * 0.03);
      }
      F(TX(g, 378, 288, "p — integer 3D position (x, y, z)", { "font-size": 17, "font-weight": 700, fill: C.ink }), 0.5);
      F(TX(g, 378, 318, "a token that knows where it sits in space", { "font-size": 14.5, fill: C.sub }), 0.55);
      F(TX(g, 480, 420, "SLAT = {(z, p)} pairs on occupied voxels — a sparse 3D token sequence", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }), 0.65);
      return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
    });

  /* ---- Scene 3: encoding pipeline ---- */
  step("Scene 3 · Encoding: rendered views pass a pre-trained DINOv2, features fuse onto the sparse grid, and a sparse VAE compresses them into SLAT tokens.",
    "Rendered views pass a frozen DINOv2, fuse onto the sparse grid, and compress into SLAT tokens.",
    function (g) {
      var els = [];
      function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
      F(TX(g, 480, 150, "Encoding a 3D asset into SLAT", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0);
      var xs = [40, 223, 406, 589, 772];
      var labs = [["Multiview", "renders"], ["Frozen", "DINOv2"], ["Fuse onto", "sparse grid"], ["Sparse VAE", "(3D conv)"], ["SLAT", "tokens"]];
      for (var i = 0; i < 5; i++) {
        var x = xs[i];
        F(S("rect", { x: x, y: 210, width: 148, height: 110, rx: 8, fill: "#121a23", stroke: i === 4 ? C.teal : C.line }, g), 0.05 + i * 0.1);
        F(TX(g, x + 74, 258, labs[i][0], { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.1 + i * 0.1);
        F(TX(g, x + 74, 284, labs[i][1], { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), 0.1 + i * 0.1);
        if (i < 4) {
          F(S("line", { x1: x + 148, y1: 265, x2: x + 171, y2: 265, stroke: C.sub, "stroke-width": 2 }, g), 0.08 + i * 0.1);
          F(S("polygon", { points: (x + 171) + ",259 " + (x + 183) + ",265 " + (x + 171) + ",271", fill: C.sub }, g), 0.08 + i * 0.1);
        }
      }
      F(TX(g, 480, 400, "DINOv2 is pre-trained and frozen; the fusion and the sparse VAE are trained.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.6);
      return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
    });

  /* ---- Scene 4: two-stage generation ---- */
  step("Scene 4 · Generation: two rectified-flow transformers work in sequence — structure first, then the local latents on top of it.",
    "Transformer 1 generates the sparse structure; transformer 2 fills in the local latents.",
    function (g) {
      var els = [];
      function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
      function card(x, w, l1, l2, l3, d, col) {
        var c = F(S("g", {}, g), d);
        F(S("rect", { x: x, y: 200, width: w, height: 120, rx: 8, fill: "#121a23", stroke: col || C.line }, c), d);
        if (l1) F(TX(c, x + w / 2, 240, l1, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), d + 0.05);
        if (l2) F(TX(c, x + w / 2, 266, l2, { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), d + 0.05);
        if (l3) F(TX(c, x + w / 2, 290, l3, { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), d + 0.05);
        return c;
      }
      function arrow(x1, x2, y, d) {
        F(S("line", { x1: x1, y1: y, x2: x2 - 12, y2: y, stroke: C.sub, "stroke-width": 2 }, g), d);
        F(S("polygon", { points: (x2 - 14) + "," + (y - 6) + " " + x2 + "," + y + " " + (x2 - 14) + "," + (y + 6), fill: C.sub }, g), d);
      }
      F(TX(g, 480, 150, "Prompt → structure → latents, all with rectified flow", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0);
      card(50, 140, "prompt", "or image", "", 0.05);
      arrow(190, 220, 260, 0.1);
      card(220, 180, "RF transformer 1", "conditional flow", "sparse structure", 0.15, C.blue);
      arrow(400, 430, 260, 0.25);
      var scard = card(430, 120, "", "", "", 0.3);
      var cx = 490, cy = 260, rr = 30;
      for (var i = -2; i <= 2; i++) for (var j = -2; j <= 2; j++) {
        var dx = i * 16, dy = j * 16, dist = Math.sqrt(dx * dx + dy * dy);
        if (Math.abs(dist - rr) < 10) F(S("rect", { x: cx + dx - 6, y: cy + dy - 6, width: 12, height: 12, rx: 2, fill: C.teal }, scard), 0.35);
      }
      arrow(550, 580, 260, 0.4);
      card(580, 180, "RF transformer 2", "sparse transformer", "local latents", 0.45, C.blue);
      arrow(760, 790, 260, 0.55);
      var lcard = card(790, 130, "", "", "", 0.6);
      for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) {
        F(S("rect", { x: 822 + a * 22, y: 226 + b * 22, width: 16, height: 16, rx: 3, fill: C.teal, "fill-opacity": 0.8 }, lcard), 0.65 + 0.02 * (a + b));
      }
      F(TX(lcard, 855, 305, "SLAT", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.7);
      return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
    });

  /* ---- Scene 5: three decoders ---- */
  step("Scene 5 · One latent, three formats: the same SLAT decodes into 3D Gaussians, a radiance field, or a mesh — just swap the decoder.",
    "One SLAT decodes into Gaussians, a radiance field, or a mesh — same tokens, three formats.",
    function (g) {
      var els = [];
      function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
      F(TX(g, 480, 115, "Decoding: swap the decoder, keep the latents", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0);
      var src = F(S("g", {}, g), 0.05);
      F(S("rect", { x: 70, y: 215, width: 140, height: 110, rx: 8, fill: "#121a23", stroke: C.teal }, src), 0.05);
      for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) {
        F(S("rect", { x: 110 + a * 22, y: 235 + b * 22, width: 16, height: 16, rx: 3, fill: C.teal, "fill-opacity": 0.8 }, src), 0.1 + 0.02 * (a + b));
      }
      F(TX(src, 140, 310, "SLAT", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.15);
      function arrowTo(y2, d) {
        F(S("path", { d: "M 215 270 C 300 270, 330 " + y2 + ", 404 " + y2, fill: "none", stroke: C.sub, "stroke-width": 2 }, g), d);
        F(S("polygon", { points: "402," + (y2 - 6) + " 416," + y2 + " 402," + (y2 + 6), fill: C.sub }, g), d);
      }
      function dec(y, title, sub, d, draw) {
        var c = F(S("g", {}, g), d);
        F(S("rect", { x: 420, y: y, width: 470, height: 95, rx: 8, fill: "#121a23", stroke: C.line }, c), d);
        F(TX(c, 445, y + 38, title, { "font-size": 16.5, "font-weight": 700, fill: C.ink }), d + 0.05);
        F(TX(c, 445, y + 64, sub, { "font-size": 13.5, fill: C.sub }), d + 0.05);
        draw(c, y, d);
        return c;
      }
      arrowTo(172, 0.2);
      arrowTo(287, 0.3);
      arrowTo(402, 0.4);
      dec(125, "Gaussian decoder (DGS)", "3D Gaussians — fast interactive preview", 0.2, function (c, y) {
        var cols = [C.teal, C.orange, C.blue, C.red];
        for (var i = 0; i < 12; i++) {
          var px = 768 + (i % 4) * 30 + (i % 3) * 5, py = y + 22 + Math.floor(i / 4) * 24 + (i % 2) * 6;
          F(S("circle", { cx: px, cy: py, r: 5, fill: cols[i % 4], "fill-opacity": 0.9 }, c), 0.25 + 0.02 * i);
        }
      });
      dec(240, "Radiance-field decoder (DRF)", "neural radiance field — highest fidelity", 0.3, function (c, y) {
        var shades = ["#123c31", "#1a5747", "#237a60", "#2dd4a7"];
        for (var i = 0; i < 4; i++) {
          F(S("rect", { x: 768 + i * 31, y: y + 20, width: 27, height: 55, rx: 4, fill: shades[i] }, c), 0.35 + 0.03 * i);
        }
      });
      dec(355, "Mesh decoder (DM)", "FlexiCubes mesh — production geometry", 0.4, function (c, y) {
        F(S("polygon", { points: "762," + (y + 72) + " 792," + (y + 28) + " 822," + (y + 72), fill: "none", stroke: C.blue, "stroke-width": 2 }, c), 0.45);
        F(S("polygon", { points: "800," + (y + 72) + " 830," + (y + 28) + " 860," + (y + 72), fill: "none", stroke: C.blue, "stroke-width": 2 }, c), 0.5);
        F(S("line", { x1: 777, y1: y + 50, x2: 845, y2: y + 50, stroke: C.blue, "stroke-width": 1.5 }, c), 0.55);
      });
      return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
    });

  /* ---- Scene 6: variations and region editing ---- */
  step("Scene 6 · Beyond generation: keep the coarse structure and swap the prompt for new variations, or mask one region and re-prompt to edit it — no fine-tuning.",
    "Keep the structure and re-prompt for variations; mask a region and re-prompt to edit it.",
    function (g) {
      var els = [];
      function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
      function box(x, y, w, h, d) {
        var b = F(S("g", {}, g), d);
        F(S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#121a23", stroke: C.line }, b), d);
        return b;
      }
      function plus(x, y, d) { F(TX(g, x, y, "+", { "font-size": 26, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }), d); }
      function arrowR(x1, x2, y, d) {
        F(S("line", { x1: x1, y1: y, x2: x2 - 12, y2: y, stroke: C.sub, "stroke-width": 2 }, g), d);
        F(S("polygon", { points: (x2 - 14) + "," + (y - 6) + " " + x2 + "," + y + " " + (x2 - 14) + "," + (y + 6), fill: C.sub }, g), d);
      }
      F(TX(g, 40, 135, "Variations — same coarse structure, new prompt", { "font-size": 16, "font-weight": 700, fill: C.ink }), 0);
      var ba = box(60, 155, 130, 95, 0.05);
      var cx = 125, cy = 198, rr = 28;
      for (var i = -2; i <= 2; i++) for (var j = -2; j <= 2; j++) {
        var dx = i * 15, dy = j * 15, dist = Math.sqrt(dx * dx + dy * dy);
        if (Math.abs(dist - rr) < 10) F(S("rect", { x: cx + dx - 5.5, y: cy + dy - 5.5, width: 11, height: 11, rx: 2, fill: C.teal }, ba), 0.1 + 0.015 * (Math.abs(i) + Math.abs(j)));
      }
      F(TX(ba, 125, 240, "structure", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.2);
      plus(215, 212, 0.15);
      var pb = box(240, 155, 210, 95, 0.15);
      F(TX(pb, 345, 195, "prompt", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }), 0.2);
      F(TX(pb, 345, 222, "a teapot", { "font-size": 15.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.25);
      arrowR(450, 520, 202, 0.3);
      var ra = box(520, 155, 380, 95, 0.35);
      F(S("ellipse", { cx: 640, cy: 205, rx: 45, ry: 30, fill: C.orange, "fill-opacity": 0.75 }, ra), 0.4);
      F(S("path", { d: "M 685 195 Q 715 190 710 215", fill: "none", stroke: C.orange, "stroke-width": 4 }, ra), 0.45);
      F(S("polygon", { points: "598,195 578,205 598,215", fill: C.orange }, ra), 0.45);
      F(TX(ra, 810, 210, "variation", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.5);
      F(TX(g, 40, 295, "Region editing — mask a part, re-prompt, no fine-tuning", { "font-size": 16, "font-weight": 700, fill: C.ink }), 0.55);
      var bb2 = box(60, 315, 130, 95, 0.6);
      for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) {
        F(S("rect", { x: 90 + a * 24, y: 333 + b * 24, width: 18, height: 18, rx: 3, fill: (a === 1 && b === 1) ? C.red : C.line }, bb2), 0.65 + 0.02 * (a + b));
      }
      F(TX(bb2, 125, 425, "masked region", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.7);
      plus(215, 372, 0.7);
      var pb2 = box(240, 315, 210, 95, 0.7);
      F(TX(pb2, 345, 355, "edit prompt", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }), 0.75);
      F(TX(pb2, 345, 382, "make it blue", { "font-size": 15.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.8);
      arrowR(450, 520, 362, 0.8);
      var rb = box(520, 315, 380, 95, 0.85);
      for (var a2 = 0; a2 < 3; a2++) for (var b2 = 0; b2 < 3; b2++) {
        F(S("rect", { x: 660 + a2 * 24, y: 333 + b2 * 24, width: 18, height: 18, rx: 3, fill: (a2 === 1 && b2 === 1) ? C.blue : C.line }, rb), 0.9 + 0.02 * (a2 + b2));
      }
      F(TX(rb, 810, 370, "edited", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.95);
      return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
    });

  /* ---- Scene 7: headline Toys4k bars ---- */
  step("Scene 7 · The headline result on Toys4k: FD-dinoV2 drops from 460.07 to 237.48 for text-to-3D and from 264.36 to 67.21 for image-to-3D — roughly a 50% and a 75% cut versus the best prior method.",
    "On Toys4k, TRELLIS cuts FD-dinoV2 by ~50% (text) and ~75% (image) vs the best prior method.",
    function (g) {
      var els = [];
      function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
      var sc = 540 / 500;
      var bars = [];
      function bar(x0, y, w, col, name, val, d) {
        F(TX(g, x0 - 12, y + 15, name, { "font-size": 14.5, fill: C.sub, "text-anchor": "end" }), d);
        var rect = F(S("rect", { x: x0, y: y, width: 0, height: 20, rx: 4, fill: col }, g), d);
        bars.push([rect, w, d]);
        F(TX(g, x0 + w + 10, y + 15, val, { "font-size": 15, "font-weight": 700, fill: col === C.teal ? C.teal : C.sub }), d + 0.25);
      }
      F(TX(g, 40, 140, "Text-to-3D · FD-dinoV2 (lower is better)", { "font-size": 16.5, "font-weight": 700, fill: C.ink }), 0);
      bar(230, 160, 237.48 * sc, C.teal, "Ours XL", "237.48", 0.05);
      bar(230, 192, 460.07 * sc, C.blue, "GaussianCube", "460.07", 0.15);
      bar(230, 224, 478.92 * sc, C.blue, "InstantMesh", "478.92", 0.25);
      bar(230, 256, 497.17 * sc, C.dim, "Shap-E", "497.17", 0.35);
      F(TX(g, 40, 310, "Image-to-3D · FD-dinoV2 (lower is better)", { "font-size": 16.5, "font-weight": 700, fill: C.ink }), 0.45);
      bar(230, 330, 67.21 * sc, C.teal, "Ours L", "67.21", 0.5);
      bar(230, 362, 264.36 * sc, C.blue, "InstantMesh", "264.36", 0.6);
      bar(230, 394, 322.71 * sc, C.blue, "LGM", "322.71", 0.7);
      bar(230, 426, 465.74 * sc, C.dim, "Shap-E", "465.74", 0.8);
      F(TX(g, 40, 470, "KD-dinoV2 (×100): 4.10 text · 0.72 image — CLIP: 26.70 text · 85.77 image", { "font-size": 14, fill: C.sub }), 0.9);
      return {
        update: function (t) {
          for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1)));
          for (var b = 0; b < bars.length; b++) bars[b][0].setAttribute("width", bars[b][1] * ease(clamp(2 * t - bars[b][2] - 0.25, 0, 1)));
        }
      };
    });


  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "TRELLIS", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Structured 3D Latents · CVPR 2025", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();
