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
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function rnd(i, phase) { return ((i * 37 + phase * 91 + 13) * 2654435761 % 997) / 997; }

  /* Scene 1 — per-scene optimization vs one feed-forward model */
  step(
    "NeRF fits a separate radiance field per scene \u2013 dozens of posed photos and hours of optimization (60 fits \u00D7 ~14 h on DTU). pixelNeRF trains ONE shared network across scenes: at test time, a render is a single forward pass.",
    "The problem: per-scene NeRF collapses below ~20 input views.",
    function (g) {
      var left = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 130, width: 380, height: 330, rx: 12, fill: "#060a10", stroke: C.line }, left);
      TX(left, 240, 166, "NeRF \u2014 per scene", { "text-anchor": "middle", fill: C.red, "font-size": 19, "font-weight": 700 });
      var thumbs = S("g", {}, left);
      for (var r = 0; r < 3; r++) for (var c2 = 0; c2 < 6; c2++) {
        var tx = 74 + c2 * 58, ty = 186 + r * 44;
        S("rect", { x: tx, y: ty, width: 50, height: 36, rx: 4, fill: C.grey, "fill-opacity": 0.5, stroke: C.line }, thumbs);
        S("circle", { cx: tx + 25, cy: ty + 18, r: 6, fill: C.dim }, thumbs);
      }
      TX(left, 240, 330, "\u00D7 N posed photos per scene", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(left, 240, 368, "gradient descent per scene:", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(left, 240, 396, "400k iters \u00B7 ~6 days (chairs)", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(left, 240, 424, "DTU: 60 fits \u00D7 ~14 h each", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      var mid = S("g", { opacity: 0 }, g);
      S("line", { x1: 444, y1: 280, x2: 500, y2: 280, stroke: C.orange, "stroke-width": 4 }, mid);
      S("path", { d: "M504,280 l-15,-8 v16 z", fill: C.orange }, mid);
      TX(mid, 473, 482, "train once, across scenes", { "text-anchor": "middle", fill: C.orange, "font-size": 14, "font-weight": 700 });
      var right = S("g", { opacity: 0 }, g);
      S("rect", { x: 516, y: 130, width: 394, height: 330, rx: 12, fill: "#060a10", stroke: C.teal, "stroke-width": 2 }, right);
      TX(right, 713, 166, "pixelNeRF \u2014 one model", { "text-anchor": "middle", fill: C.teal, "font-size": 19, "font-weight": 700 });
      S("rect", { x: 546, y: 200, width: 100, height: 74, rx: 6, fill: C.grey, "fill-opacity": 0.5, stroke: C.teal }, right);
      S("circle", { cx: 596, cy: 237, r: 12, fill: C.teal, "fill-opacity": 0.6 }, right);
      TX(right, 596, 296, "1\u20133 images", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      S("line", { x1: 662, y1: 237, x2: 716, y2: 237, stroke: C.teal, "stroke-width": 4 }, right);
      S("path", { d: "M720,237 l-15,-8 v16 z", fill: C.teal }, right);
      TX(right, 690, 216, "one pass", { "text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": 700 });
      S("rect", { x: 736, y: 196, width: 110, height: 82, rx: 6, fill: C.blue, "fill-opacity": 0.16, stroke: C.blue }, right);
      TX(right, 791, 232, "rendered", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(right, 791, 254, "novel view", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      TX(right, 713, 340, "no test-time optimization", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(right, 713, 378, "DTU, 1 input view:", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var n1 = TX(right, 713, 420, "PSNR 15.55  vs  NeRF 8.00", { "text-anchor": "middle", fill: C.teal, "font-size": 21, "font-weight": 800 });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 112, "few-shot reconstruction: the photo pins down what differs", { "text-anchor": "middle", fill: C.orange, "font-size": 16, "font-weight": 700 });
      return function (t) {
        left.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        var e1 = ease(clamp(t * 2.6 - 0.35, 0, 1));
        mid.setAttribute("opacity", e1);
        var e2 = ease(clamp(t * 2.2 - 0.7, 0, 1));
        right.setAttribute("opacity", e2);
        n1.setAttribute("opacity", ease(clamp(t * 2.4 - 1.2, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.4, 0, 1)));
      };
    }
  );

  /* Scene 2 — encoder and feature pyramid */
  step(
    "An ImageNet-pretrained ResNet-34 encoder E maps each input image to a feature pyramid W: the maps before the first four pooling layers (64, 64, 128, 256 channels at strides 2, 4, 8, 16) are upsampled and concatenated into one 512 \u00D7 H/2 \u00D7 W/2 volume.",
    "W = E(I): every image location becomes an addressable 3D-conditioning coordinate.",
    function (g) {
      var img = S("g", { opacity: 0 }, g);
      S("rect", { x: 56, y: 210, width: 150, height: 104, rx: 6, fill: "#060a10", stroke: C.line }, img);
      S("path", { d: "M96,290 v-46 h58 v46 M104,244 l-8,-14 h74 l-8,14", stroke: C.sub, "stroke-width": 3, fill: "none" }, img);
      TX(img, 131, 340, "input image I (posed)", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var ar1 = S("g", { opacity: 0 }, g);
      S("line", { x1: 214, y1: 262, x2: 262, y2: 262, stroke: C.orange, "stroke-width": 4 }, ar1);
      S("path", { d: "M266,262 l-15,-8 v16 z", fill: C.orange }, ar1);
      TX(ar1, 240, 238, "E", { "text-anchor": "middle", fill: C.orange, "font-size": 17, "font-weight": 800 });
      var enc = S("g", { opacity: 0 }, g);
      S("rect", { x: 274, y: 214, width: 148, height: 96, rx: 10, fill: C.orange, "fill-opacity": 0.12, stroke: C.orange, "stroke-width": 2 }, enc);
      TX(enc, 348, 252, "ResNet-34", { "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 700 });
      TX(enc, 348, 276, "ImageNet,", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      TX(enc, 348, 294, "fully-conv", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var pyr = S("g", { opacity: 0 }, g);
      var levels = [
        { w: 64, s: "H/2", lab: "64 \u00B7 H/2" },
        { w: 50, s: "H/4", lab: "64 \u00B7 H/4" },
        { w: 38, s: "H/8", lab: "128 \u00B7 H/8" },
        { w: 28, s: "H/16", lab: "256 \u00B7 H/16" }
      ];
      var px = 452;
      for (var i = 0; i < 4; i++) {
        var hgt = 150 - i * 34;
        S("rect", { x: px, y: 386 - hgt, width: 44, height: hgt, rx: 4, fill: C.blue, "fill-opacity": 0.28 + i * 0.12, stroke: C.blue }, pyr);
        TX(pyr, px + 22, 406, levels[i].lab, { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
        px += 58;
      }
      TX(pyr, 540, 176, "feature pyramid (strides 2\u201316)", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var ar2 = S("g", { opacity: 0 }, g);
      S("line", { x1: 654, y1: 280, x2: 700, y2: 280, stroke: C.teal, "stroke-width": 4 }, ar2);
      S("path", { d: "M704,280 l-15,-8 v16 z", fill: C.teal }, ar2);
      TX(ar2, 679, 250, "\u2191 upsample", { "text-anchor": "middle", fill: C.teal, "font-size": 13, "font-weight": 700 });
      TX(ar2, 679, 232, "+ concat", { "text-anchor": "middle", fill: C.teal, "font-size": 13, "font-weight": 700 });
      var vol = S("g", { opacity: 0 }, g);
      for (var yy = 0; yy < 8; yy++) for (var xx = 0; xx < 11; xx++) {
        var v = rnd(xx * 31 + yy, 9);
        S("rect", { x: 716 + xx * 17, y: 196 + yy * 17, width: 15, height: 15, rx: 2,
          fill: C.teal, "fill-opacity": 0.12 + v * 0.6 }, vol);
      }
      TX(vol, 810, 356, "W : 512 \u00D7 H/2 \u00D7 W/2", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(vol, 810, 380, "one tensor, indexed by pixel", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 122, "multi-scale: fine strides keep detail, coarse strides add context", { "text-anchor": "middle", fill: C.orange, "font-size": 16, "font-weight": 700 });
      return function (t) {
        img.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        var e1 = ease(clamp(t * 2.6 - 0.3, 0, 1));
        ar1.setAttribute("opacity", e1); enc.setAttribute("opacity", e1);
        var e2 = ease(clamp(t * 2.2 - 0.6, 0, 1));
        pyr.setAttribute("opacity", e2);
        var e3 = ease(clamp(t * 2.2 - 0.95, 0, 1));
        ar2.setAttribute("opacity", e3); vol.setAttribute("opacity", e3);
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.3, 0, 1)));
      };
    }
  );

  /* Scene 3 — pixel-aligned query: project, interpolate, feed */
  step(
    "To predict at a 3D point x, project it with the input camera into pixel \u03C0(x), bilinearly interpolate W there, and feed [feature, \u03B3(x) positional encoding, raw depth d] to the MLP. The prediction stays anchored to a real image location \u2014 pixel alignment is what keeps the network from drifting.",
    "One query = one pixel lookup. Alignment is the whole trick.",
    function (g) {
      var cam = S("g", { opacity: 0 }, g);
      S("path", { d: "M80,300 l70,-38 v76 z", fill: C.blue, "fill-opacity": 0.15, stroke: C.blue, "stroke-width": 2 }, cam);
      TX(cam, 96, 372, "query camera", { fill: C.sub, "font-size": 14 });
      var ray = S("g", { opacity: 0 }, g);
      S("line", { x1: 156, y1: 300, x2: 850, y2: 226, stroke: C.line, "stroke-width": 2 }, ray);
      var qp = S("g", { opacity: 0 }, g);
      var q = S("circle", { cx: 420, cy: 281, r: 8, fill: C.teal }, qp);
      TX(qp, 420, 256, "x = (x, y, z) on a view ray", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700 });
      var proj = S("g", { opacity: 0 }, g);
      S("rect", { x: 640, y: 128, width: 150, height: 104, rx: 6, fill: "#060a10", stroke: C.line }, proj);
      for (var i2 = 0; i2 < 5; i2++) for (var j = 0; j < 4; j++) {
        S("rect", { x: 652 + i2 * 26, y: 140 + j * 22, width: 22, height: 18, fill: C.grey, "fill-opacity": 0.25 }, proj);
      }
      var hot = S("rect", { x: 652 + 2 * 26, y: 140 + 2 * 22, width: 22, height: 18, fill: C.orange }, proj);
      TX(proj, 715, 256, "input image plane", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      S("line", { x1: 420, y1: 281, x2: 705, y2: 181, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, proj);
      TX(proj, 566, 208, "\u03C0(x) = project", { fill: C.orange, "font-size": 15, "font-weight": 700 });
      var feat = S("g", { opacity: 0 }, g);
      S("line", { x1: 705, y1: 181, x2: 705, y2: 300, stroke: C.teal, "stroke-width": 3 }, feat);
      S("path", { d: "M705,306 l-8,-15 h16 z", fill: C.teal }, feat);
      var bars = S("g", {}, feat);
      for (var b = 0; b < 10; b++) {
        var v = rnd(b, 4);
        S("rect", { x: 660 + b * 9, y: 336 - (10 + v * 40), width: 6, height: 10 + v * 40, fill: C.teal, "fill-opacity": 0.75 }, bars);
      }
      TX(feat, 705, 368, "bilinear sample of W", { "text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": 700 });
      TX(feat, 705, 392, "512-d feature", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      var chips = S("g", { opacity: 0 }, g);
      S("rect", { x: 130, y: 150, width: 220, height: 36, rx: 8, fill: C.purple, "fill-opacity": 0.14, stroke: C.purple }, chips);
      TX(chips, 240, 174, "\u03B3(x): 6 sin/cos pairs", { "text-anchor": "middle", fill: C.purple, "font-size": 15, "font-weight": 700 });
      S("rect", { x: 130, y: 196, width: 220, height: 36, rx: 8, fill: C.blue, "fill-opacity": 0.14, stroke: C.blue }, chips);
      TX(chips, 240, 220, "d: raw viewing direction", { "text-anchor": "middle", fill: C.blue, "font-size": 15, "font-weight": 700 });
      TX(chips, 240, 262, "\u2192 MLP input per query point", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      return function (t) {
        cam.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        ray.setAttribute("opacity", ease(clamp(t * 2.6 - 0.3, 0, 1)));
        var e1 = ease(clamp(t * 2.4 - 0.5, 0, 1));
        qp.setAttribute("opacity", e1);
        q.setAttribute("r", 8 + 3 * Math.sin(t * 6));
        var e2 = ease(clamp(t * 2.2 - 0.85, 0, 1));
        proj.setAttribute("opacity", e2);
        hot.setAttribute("fill-opacity", 0.4 + 0.6 * Math.abs(Math.sin(t * 5)));
        var e3 = ease(clamp(t * 2.2 - 1.2, 0, 1));
        feat.setAttribute("opacity", e3);
        chips.setAttribute("opacity", ease(clamp(t * 2 - 1.5, 0, 1)));
      };
    }
  );

  /* Scene 4 — conditioned MLP + multi-view pooling */
  step(
    "The conditioned NeRF is 5 ResNet blocks of width 512; at every block the interpolated image feature enters through a learned linear projection as a residual. With several views, each pose gets its own encoder pass f\u2081, the features are averaged by \u03C8, then f\u2082 maps the pooled feature to (\u03C3, c).",
    "f = f\u2082 \u2218 \u03C8(f\u2081(V\u00B9), \u2026, f\u2081(V\u207F)) \u2014 order-free, any n \u2265 1.",
    function (g) {
      var mlp = S("g", { opacity: 0 }, g);
      TX(mlp, 200, 126, "conditioned NeRF MLP", { "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 700 });
      TX(mlp, 200, 146, "5 ResNet blocks \u00B7 width 512", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      for (var i = 0; i < 5; i++) {
        var by = 180 + i * 54;
        S("rect", { x: 120, y: by, width: 160, height: 42, rx: 8, fill: C.blue, "fill-opacity": 0.16, stroke: C.blue, "stroke-width": 1.5 }, mlp);
        TX(mlp, 200, by + 27, "ResNet block " + (i + 1), { "text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": 700 });
      }
      S("rect", { x: 120, y: 462, width: 160, height: 30, rx: 8, fill: C.teal, "fill-opacity": 0.16, stroke: C.teal }, mlp);
      TX(mlp, 200, 483, "(\u03C3, c) at x", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700 });
      var inj = S("g", { opacity: 0 }, g);
      for (var k = 0; k < 5; k++) {
        var iy = 201 + k * 54;
        S("line", { x1: 20, y1: iy, x2: 108, y2: iy, stroke: C.orange, "stroke-width": 2.5 }, inj);
        S("path", { d: "M112," + iy + " l-13,-7 v14 z", fill: C.orange }, inj);
      }
      TX(inj, 200, 168, "feature W[\u03C0(x)] enters as a residual", { "text-anchor": "middle", fill: C.orange, "font-size": 13, "font-weight": 700 });
      var mv = S("g", { opacity: 0 }, g);
      S("rect", { x: 430, y: 130, width: 500, height: 356, rx: 12, fill: "#060a10", stroke: C.line }, mv);
      TX(mv, 680, 164, "multi-view conditioning", { "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 700 });
      S("path", { d: "M666,290 v-34 h44 v34 M672,256 l-6,-11 h56 l-6,11", stroke: C.teal, "stroke-width": 3, fill: "none" }, mv);
      var poses = [
        { px: 480, py: 210, lab: "V\u00B9" },
        { px: 840, py: 210, lab: "V\u00B2" },
        { px: 500, py: 356, lab: "V\u207F" }
      ];
      var f1s = S("g", {}, mv);
      for (var p = 0; p < 3; p++) {
        var P = poses[p];
        S("path", { d: "M" + P.px + "," + P.py + " l34,-18 v36 z", fill: C.blue, "fill-opacity": 0.2, stroke: C.blue, "stroke-width": 1.5 }, f1s);
        TX(f1s, P.px + 16, P.py + 34, P.lab, { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
        S("rect", { x: P.px - 20, y: P.py + 42, width: 72, height: 26, rx: 6, fill: C.purple, "fill-opacity": 0.14, stroke: C.purple }, f1s);
        TX(f1s, P.px + 16, P.py + 60, "f\u2081(V\u1D52)", { "text-anchor": "middle", fill: C.purple, "font-size": 14, "font-weight": 700 });
        S("line", { x1: P.px + 16, y1: P.py + 70, x2: 680, y2: 316, stroke: C.purple, "stroke-width": 1.5, "stroke-opacity": 0.6 }, f1s);
      }
      S("rect", { x: 610, y: 316, width: 140, height: 34, rx: 8, fill: C.orange, "fill-opacity": 0.14, stroke: C.orange, "stroke-width": 2 }, mv);
      TX(mv, 680, 339, "\u03C8: mean pool", { "text-anchor": "middle", fill: C.orange, "font-size": 15, "font-weight": 700 });
      S("line", { x1: 680, y1: 352, x2: 680, y2: 376, stroke: C.teal, "stroke-width": 3 }, mv);
      S("path", { d: "M680,382 l-8,-14 h16 z", fill: C.teal }, mv);
      S("rect", { x: 610, y: 384, width: 140, height: 34, rx: 8, fill: C.teal, "fill-opacity": 0.16, stroke: C.teal }, mv);
      TX(mv, 680, 407, "f\u2082 \u2192 (\u03C3, c)", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700 });
      TX(mv, 680, 456, "order-free \u00B7 works with 1 or 60 views", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      return function (t) {
        mlp.setAttribute("opacity", ease(clamp(t * 2.8, 0, 1)));
        inj.setAttribute("opacity", ease(clamp(t * 2.4 - 0.5, 0, 1)));
        var e = ease(clamp(t * 2.2 - 0.9, 0, 1));
        mv.setAttribute("opacity", e);
        f1s.setAttribute("opacity", ease(clamp(t * 2.2 - 1.1, 0, 1)));
      };
    }
  );

  /* Scene 5 — hierarchical sampling + volume rendering */
  step(
    "Sampling is hierarchical: 64 stratified samples span the ray; 16 importance samples re-center on the coarse network's expected depth; 16 fine samples crowd around that mean (SD 0.01). Volume rendering then composites samples front-to-back, so near geometry occludes far geometry.",
    "96 samples per ray \u2014 coarse for where, fine for what.",
    function (g) {
      var sc = S("g", {}, g);
      S("line", { x1: 60, y1: 330, x2: 900, y2: 246, stroke: C.line, "stroke-width": 2 }, sc);
      TX(sc, 64, 356, "ray", { fill: C.dim, "font-size": 14 });
      S("path", { d: "M452,318 v-52 h64 v52 M458,266 l-8,-22 h80 l-8,22 M462,244 v-16 h56 v16", stroke: C.teal, "stroke-width": 3, fill: "none" }, sc);
      TX(sc, 484, 350, "surface", { "text-anchor": "middle", fill: C.teal, "font-size": 14 });
      var coarse = S("g", {}, sc);
      for (var i = 0; i < 64; i++) {
        var f = i / 63;
        S("circle", { cx: 60 + f * 840, cy: 330 - f * 84, r: 2.2, fill: C.grey }, coarse);
      }
      var imp = S("g", { opacity: 0 }, sc);
      for (var k = 0; k < 16; k++) {
        var fx = 0.42 + rnd(k, 1) * 0.24;
        S("circle", { cx: 60 + fx * 840, cy: 330 - fx * 84, r: 3.2, fill: C.orange }, imp);
      }
      var fine = S("g", { opacity: 0 }, sc);
      for (var m = 0; m < 16; m++) {
        var gx = 0.50 + (rnd(m, 2) - 0.5) * 0.10;
        S("circle", { cx: 60 + gx * 840, cy: 324 - gx * 84, r: 3, fill: C.red }, fine);
      }
      var lg = S("g", { opacity: 0 }, sc);
      S("circle", { cx: 668, cy: 381, r: 3.4, fill: C.grey }, lg);
      TX(lg, 682, 386, "64 stratified (coarse)", { fill: C.sub, "font-size": 14 });
      S("circle", { cx: 668, cy: 405, r: 3.4, fill: C.orange }, lg);
      TX(lg, 682, 410, "16 importance, re-centered", { fill: C.sub, "font-size": 14 });
      S("circle", { cx: 668, cy: 429, r: 3.4, fill: C.red }, lg);
      TX(lg, 682, 434, "16 fine, SD 0.01", { fill: C.sub, "font-size": 14 });
      TX(sc, 80, 420, "\u0108(r) = \u03A3 T\u1D62 \u03B1\u1D62 c\u1D62 ,   \u03B1\u1D62 = 1 \u2212 exp(\u2212\u03C3\u1D62\u00B7\u03B4\u1D62)", { fill: C.ink, "font-size": 18, "font-weight": 700 });
      TX(sc, 80, 448, "front-to-back composite \u2014 occlusion falls out of the math", { fill: C.dim, "font-size": 14 });
      return function (t) {
        imp.setAttribute("opacity", ease(clamp(t * 2.4 - 0.5, 0, 1)));
        fine.setAttribute("opacity", ease(clamp(t * 2.4 - 0.9, 0, 1)));
        lg.setAttribute("opacity", ease(clamp(t * 2 - 1.3, 0, 1)));
      };
    }
  );

  /* Scene 6 — headline results: DTU */
  step(
    "Headline: on DTU, pixelNeRF beats per-scene NeRF from a single view, 15.55 vs 8.00 dB PSNR, and by 3 views, 19.33 vs 9.85 \u2014 with one forward pass instead of 60 optimizations of ~14 h. NeRF only edges ahead at 9 views (22.14 vs 21.10). Chairs, 1 view: 23.72 vs SRN 22.89.",
    "Table 8 \u00B7 few-shot view synthesis on DTU \u00B7 Table 2 \u00B7 chairs.",
    function (g) {
      var sc = S("g", {}, g);
      TX(sc, 480, 126, "DTU PSNR (dB) \u2014 Table 8", { "text-anchor": "middle", fill: C.ink, "font-size": 20, "font-weight": 800 });
      var base = 442, unit = 12.2;
      S("line", { x1: 90, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 2 }, sc);
      var groups = [
        { lab: "1 view", a: 8.00, b: 15.55 },
        { lab: "3 views", a: 9.85, b: 19.33 },
        { lab: "6 views", a: 18.59, b: 20.43 },
        { lab: "9 views", a: 22.14, b: 21.10 }
      ];
      var bars = [], va = [], vb = [];
      for (var i = 0; i < 4; i++) {
        var cx = 180 + i * 190;
        var ga = S("rect", { x: cx - 60, y: base, width: 56, height: 0, fill: C.grey }, sc);
        var gb = S("rect", { x: cx + 4, y: base, width: 56, height: 0, fill: C.teal }, sc);
        bars.push({ ga: ga, gb: gb, a: groups[i].a, b: groups[i].b });
        va.push(TX(sc, cx - 32, base - 10, groups[i].a.toFixed(2), { "text-anchor": "middle", fill: C.sub, "font-size": 15, "font-weight": 700 }));
        vb.push(TX(sc, cx + 32, base - 10, groups[i].b.toFixed(2), { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700 }));
        TX(sc, cx, base + 30, groups[i].lab, { "text-anchor": "middle", fill: C.sub, "font-size": 16 });
      }
      var lgd = S("g", { opacity: 0 }, sc);
      S("rect", { x: 90, y: 144, width: 18, height: 18, fill: C.grey }, lgd);
      TX(lgd, 116, 159, "NeRF \u2014 per scene, ~14 h \u00D7 60 fits", { fill: C.sub, "font-size": 15 });
      S("rect", { x: 400, y: 144, width: 18, height: 18, fill: C.teal }, lgd);
      TX(lgd, 426, 159, "pixelNeRF \u2014 one forward pass", { fill: C.sub, "font-size": 15 });
      return function (t) {
        lgd.setAttribute("opacity", ease(clamp(t * 2.4 - 0.2, 0, 1)));
        var e = ease(clamp(t * 2.2 - 0.35, 0, 1));
        for (var i = 0; i < 4; i++) {
          var bar = bars[i];
          var ha = bar.a * unit * e, hb = bar.b * unit * e;
          bar.ga.setAttribute("height", ha);
          bar.ga.setAttribute("y", base - ha);
          bar.gb.setAttribute("height", hb);
          bar.gb.setAttribute("y", base - hb);
          va[i].setAttribute("y", base - ha - 8);
          vb[i].setAttribute("y", base - hb - 8);
          va[i].setAttribute("opacity", e);
          vb[i].setAttribute("opacity", e);
        }
      };
    }
  );

  var TITLE = "pixelNeRF: one photo to a radiance field";
  var SUB = "Yu, Ye, Tancik, Kanazawa \u2014 CVPR 2020 \u2014 few-shot view synthesis with pixel-aligned features";

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { fill: C.ink, "font-size": 33, "font-weight": 800 });
    TX(svg, 40, 84, SUB, { fill: C.sub, "font-size": 17 });
    var g = S("g", {}, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 16 });
    root.appendChild(svg);
    var scenes = STEPS.map(function (st) {
      var sg = S("g", { display: "none" }, g);
      return { root: sg, api: st.build(sg) };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(style);
    var bPrev = document.createElement("button");
    bPrev.textContent = "\u25C0 Prev";
    bPrev.className = "pwa-nav";
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play";
    var bNext = document.createElement("button");
    bNext.textContent = "Next \u25B6";
    bNext.className = "pwa-nav";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:#66737f";
    ctl.appendChild(bPrev);
    ctl.appendChild(bPlay);
    ctl.appendChild(bNext);
    ctl.appendChild(capTx);
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    try {
      var qs = new URLSearchParams(window.location.search);
      var qStep = parseInt(qs.get("step"), 10);
      if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) {
        if (i === idx) scenes[i].root.removeAttribute("display");
        else scenes[i].root.setAttribute("display", "none");
      }
      var st = STEPS[idx];
      scenes[idx].api(clamp(t, 0, 1));
      footerTx.textContent = st.footer;
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); });
    bPlay.addEventListener("click", function () {
      playing = !playing;
      if (playing && t >= 1) t = 0;
      last = null;
      render();
    });
    el.appendChild(root);
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();