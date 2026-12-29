/* LGM: Large Multi-View Gaussian Model for High-Resolution 3D Content Creation
 * (Tang, Chen, Chen, Wang, Zeng, Liu - ECCV 2024):
 * four multi-view diffusion views plus Pluecker ray embeddings feed
 * an asymmetric U-Net with cross-view self-attention; 65,536 fused
 * Gaussians supervised by rendering alone; ~5 s per object, Table 1.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/lgm-eccv2024.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  function cl01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("A prompt becomes four views, four views become 65,536 Gaussians, and the whole object costs about 5 seconds.",
    "LGM - scene 1 of 6: the five-second pipeline", function (g) {
    var boxes = S("g", { opacity: 0 }, g);
    var defs = [
      [50, 200, 170, 96, "prompt", "text or a single image", C.blue],
      [280, 200, 190, 96, "multi-view diffusion", "MVDream / ImageDream", C.orange],
      [530, 200, 190, 96, "LGM U-Net", "asymmetric, cross-view attn", C.teal],
      [780, 200, 140, 96, "Gaussians", "65,536 primitives", C.teal]
    ];
    var i, d, b;
    for (i = 0; i < defs.length; i++) {
      d = defs[i];
      b = S("g", { opacity: 0 }, boxes);
      S("rect", { x: d[0], y: d[1], width: d[2], height: d[3], rx: 10, fill: "#12231d", stroke: d[6] }, b);
      TX(b, d[0] + 14, d[1] + 34, d[4], { "font-size": 15, fill: d[6] });
      TX(b, d[0] + 14, d[1] + 56, d[5], { "font-size": 11, fill: C.sub });
    }
    var arrows = S("g", { opacity: 0 }, g);
    S("line", { x1: 220, y1: 248, x2: 276, y2: 248, stroke: C.dim, "stroke-width": 2 }, arrows);
    S("line", { x1: 470, y1: 248, x2: 526, y2: 248, stroke: C.dim, "stroke-width": 2 }, arrows);
    S("line", { x1: 720, y1: 248, x2: 776, y2: 248, stroke: C.dim, "stroke-width": 2 }, arrows);
    var times = S("g", { opacity: 0 }, g);
    TX(times, 280, 186, "~4 s", { "font-size": 13, fill: C.orange });
    TX(times, 530, 186, "~1 s", { "font-size": 13, fill: C.teal });
    TX(times, 780, 186, "free", { "font-size": 13, fill: C.teal });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 380, "The diffusion prior dominates the wall clock; the 3D network is nearly free (Fig. 2).", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 404, "One GPU, about 10 GB of memory; optional mesh extraction adds about 1 minute.", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 428, "Supervision during training is only rendered color and alpha - no 3D labels anywhere.", { "font-size": 13, fill: C.teal });
    return {
      update: function (tt) {
        boxes.setAttribute("opacity", cl01(tt * 2));
        for (var k = 0; k < 4; k++) {
          boxes.childNodes[k].setAttribute("opacity", cl01(tt * 2.4 - 0.2 - k * 0.2));
        }
        arrows.setAttribute("opacity", cl01(tt * 2.5 - 0.5));
        times.setAttribute("opacity", cl01(tt * 2.5 - 0.8));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.3));
      }
    };
  });
  step("Off-the-shelf multi-view diffusion samples four canonical views: front, side, back, other side.",
    "LGM - scene 2 of 6: four views from one prompt", function (g) {
    var head = S("g", { opacity: 0 }, g);
    TX(head, 60, 130, "MVDream (text)  /  ImageDream (image)", { "font-size": 15, fill: C.orange });
    TX(head, 60, 154, "30 DDIM steps - guidance 7.5 for text, 5 for image - elevation 0", { "font-size": 12, fill: C.sub });
    var views = S("g", { opacity: 0 }, g);
    var az = ["0 deg  front", "90 deg  side", "180 deg  back", "270 deg  other side"];
    var glyph = [
      function (p, x, y) { S("circle", { cx: x + 45, cy: y + 34, r: 22, fill: "#233242", stroke: C.blue }, p); S("rect", { x: x + 33, y: y + 52, width: 24, height: 16, rx: 4, fill: "#2b3d50" }, p); },
      function (p, x, y) { S("rect", { x: x + 28, y: y + 14, width: 34, height: 54, rx: 8, fill: "#233242", stroke: C.blue }, p); },
      function (p, x, y) { S("circle", { cx: x + 45, cy: y + 34, r: 22, fill: "#233242", stroke: C.blue }, p); S("line", { x1: x + 33, y1: y + 34, x2: x + 57, y2: y + 34, stroke: C.dim }, p); },
      function (p, x, y) { S("rect", { x: x + 20, y: y + 20, width: 50, height: 44, rx: 8, fill: "#233242", stroke: C.blue }, p); S("circle", { cx: x + 45, cy: y + 42, r: 8, fill: C.line }, p); }
    ];
    var i, x, vg;
    for (i = 0; i < 4; i++) {
      x = 60 + i * 220;
      vg = S("g", { opacity: 0 }, views);
      S("rect", { x: x, y: 190, width: 90, height: 90, rx: 6, fill: "#131a22", stroke: C.line }, vg);
      glyph[i](vg, x, 190);
      TX(vg, x, 302, az[i], { "font-size": 12, fill: C.sub });
    }
    var fuse = S("g", { opacity: 0 }, g);
    S("line", { x1: 150, y1: 330, x2: 400, y2: 372, stroke: C.dim, "stroke-width": 1 }, fuse);
    S("line", { x1: 370, y1: 330, x2: 420, y2: 372, stroke: C.dim, "stroke-width": 1 }, fuse);
    S("line", { x1: 590, y1: 330, x2: 460, y2: 372, stroke: C.dim, "stroke-width": 1 }, fuse);
    S("line", { x1: 810, y1: 330, x2: 490, y2: 372, stroke: C.dim, "stroke-width": 1 }, fuse);
    TX(fuse, 330, 396, "four 256x256 views + camera rays = the network input", { "font-size": 13, fill: C.teal });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 430, "Views are generated, never reconstructed: LGM trusts the diffusion prior for content.", { "font-size": 13, fill: C.sub });
    return {
      update: function (tt) {
        head.setAttribute("opacity", cl01(tt * 3));
        views.setAttribute("opacity", 1);
        for (var k = 0; k < 4; k++) {
          views.childNodes[k].setAttribute("opacity", cl01(tt * 2.2 - 0.2 - k * 0.18));
        }
        fuse.setAttribute("opacity", cl01(tt * 2.4 - 0.8));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.4));
      }
    };
  });
  step("An asymmetric U-Net: 256x256 in, 128x128 out, with cross-view self-attention in the bottleneck.",
    "LGM - scene 3 of 6: the asymmetric U-Net", function (g) {
    var enc = S("g", { opacity: 0 }, g);
    var i, w, h, x;
    var widths = [24, 40, 60, 86, 112, 112];
    for (i = 0; i < 6; i++) {
      w = 26;
      h = 40 + widths[i] * 1.6;
      x = 80 + i * 46;
      S("rect", { x: x, y: 360 - h, width: w, height: h, rx: 4, fill: "#1d3a52", stroke: C.line }, enc);
    }
    TX(enc, 80, 386, "encoder: 6 down blocks", { "font-size": 12, fill: C.sub });
    TX(enc, 80, 406, "64 / 128 / 256 / 512 / 1024 / 1024", { "font-size": 11, fill: C.dim });
    var attn = S("g", { opacity: 0 }, g);
    S("rect", { x: 368, y: 150, width: 120, height: 120, rx: 8, fill: "#12231d", stroke: C.teal }, attn);
    TX(attn, 380, 190, "bottleneck", { "font-size": 13, fill: C.teal });
    TX(attn, 380, 210, "cross-view", { "font-size": 12, fill: C.ink });
    TX(attn, 380, 228, "self-attention", { "font-size": 12, fill: C.ink });
    var dec = S("g", { opacity: 0 }, g);
    var dwidths = [112, 112, 86, 60, 40];
    for (i = 0; i < 5; i++) {
      h = 40 + dwidths[i] * 1.6;
      x = 520 + i * 46;
      S("rect", { x: x, y: 360 - h, width: 26, height: h, rx: 4, fill: "#1d3a52", stroke: C.line }, dec);
    }
    TX(dec, 520, 386, "decoder: 5 up blocks", { "font-size": 12, fill: C.sub });
    TX(dec, 520, 406, "stops at 128x128 - half the input", { "font-size": 11, fill: C.dim });
    var skip = S("g", { opacity: 0 }, g);
    S("line", { x1: 106, y1: 124, x2: 534, y2: 124, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, skip);
    TX(skip, 240, 114, "skip connection", { "font-size": 10, fill: C.dim });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 440, "Attention runs over the four views flattened into one sequence: last 3 down + middle + first 3 up blocks.", { "font-size": 13, fill: C.teal });
    return {
      update: function (tt) {
        enc.setAttribute("opacity", cl01(tt * 3));
        attn.setAttribute("opacity", cl01(tt * 2.5 - 0.4));
        dec.setAttribute("opacity", cl01(tt * 2.5 - 0.7));
        skip.setAttribute("opacity", cl01(tt * 2.5 - 1.0));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.3));
      }
    };
  });
  step("Each view's features become 14 Gaussian channels; the four sets fuse into 65,536 Gaussians trained by rendering.",
    "LGM - scene 4 of 6: heads, fusion and render supervision", function (g) {
    var head = S("g", { opacity: 0 }, g);
    var i, x;
    for (i = 0; i < 4; i++) {
      x = 60 + i * 105;
      S("rect", { x: x, y: 140, width: 90, height: 90, rx: 4, fill: "#182533", stroke: C.line }, head);
      TX(head, x + 8, 188, "128x128", { "font-size": 11, fill: C.sub });
      TX(head, x + 8, 206, "feats", { "font-size": 11, fill: C.dim });
    }
    TX(head, 60, 128, "four feature maps", { "font-size": 13, fill: C.sub });
    var conv = S("g", { opacity: 0 }, g);
    S("rect", { x: 60, y: 262, width: 440, height: 52, rx: 8, fill: "#12231d", stroke: C.teal }, conv);
    TX(conv, 76, 284, "1x1 conv -> 14 channels per pixel", { "font-size": 13, fill: C.teal });
    TX(conv, 76, 302, "color, opacity, scale, rotation; pos clamp [-1,1]^3; softplus scale x 0.1", { "font-size": 11, fill: C.sub });
    var fuse = S("g", { opacity: 0 }, g);
    S("rect", { x: 60, y: 344, width: 400, height: 44, rx: 8, fill: "#1d3a52", stroke: C.blue }, fuse);
    TX(fuse, 76, 372, "concatenate 4 views = 65,536 Gaussians", { "font-size": 13, fill: C.ink });
    var sup = S("g", { opacity: 0 }, g);
    S("rect", { x: 520, y: 140, width: 380, height: 248, rx: 10, fill: "#0f151c", stroke: C.line }, sup);
    TX(sup, 540, 170, "differentiable rendering (train)", { "font-size": 14, fill: C.ink });
    TX(sup, 540, 200, "8 views per batch: first 4 are inputs,", { "font-size": 12, fill: C.sub });
    TX(sup, 540, 218, "all 8 supervise the fused scene", { "font-size": 12, fill: C.sub });
    TX(sup, 540, 248, "L_MSE at 512x512  +  L_LPIPS at 256x256", { "font-size": 12, fill: C.teal });
    TX(sup, 540, 268, "L_alpha MSE on exact silhouettes", { "font-size": 12, fill: C.teal });
    TX(sup, 540, 298, "augmentation 50%: grid distortion,", { "font-size": 12, fill: C.sub });
    TX(sup, 540, 316, "50%: orbital camera jitter", { "font-size": 12, fill: C.sub });
    TX(sup, 540, 348, "no depth, normals or 3D labels", { "font-size": 12, fill: C.orange });
    var link = S("g", { opacity: 0 }, g);
    S("line", { x1: 460, y1: 366, x2: 516, y2: 300, stroke: C.dim, "stroke-width": 2 }, link);
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 430, "Small initial Gaussians plus silhouette loss are what keep floaters out of the fused scene.", { "font-size": 13, fill: C.teal });
    return {
      update: function (tt) {
        head.setAttribute("opacity", cl01(tt * 3));
        conv.setAttribute("opacity", cl01(tt * 2.5 - 0.4));
        fuse.setAttribute("opacity", cl01(tt * 2.5 - 0.7));
        sup.setAttribute("opacity", cl01(tt * 2.5 - 0.9));
        link.setAttribute("opacity", cl01(tt * 2.5 - 1.1));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.4));
      }
    };
  });
  step("Three ablations each remove one ingredient: views, augmentation, resolution - and each failure mode shows up.",
    "LGM - scene 5 of 6: what each design choice buys", function (g) {
    var cards = [
      [60, "1-view input", "32,768 Gaussians", "unseen sides turn blurry and wrong", C.orange],
      [360, "no augmentation", "65,536 Gaussians", "train loss fine, floaters at inference", C.red],
      [660, "low-res training", "16,384 @ 256", "fine detail is lost in the output", C.orange]
    ];
    var i, c, gcard, blur;
    for (i = 0; i < 3; i++) {
      c = cards[i];
      gcard = S("g", { opacity: 0 }, g);
      S("rect", { x: c[0], y: 140, width: 260, height: 210, rx: 10, fill: "#0f151c", stroke: C.line }, gcard);
      TX(gcard, c[0] + 18, 172, c[1], { "font-size": 15, fill: c[4] });
      TX(gcard, c[0] + 18, 196, c[2], { "font-size": 12, fill: C.sub });
      if (i === 0) {
        S("rect", { x: c[0] + 18, y: 214, width: 224, height: 70, rx: 6, fill: "#233242", stroke: C.dim }, gcard);
        TX(gcard, c[0] + 60, 254, "back = guess", { "font-size": 12, fill: C.dim });
      } else if (i === 1) {
        S("rect", { x: c[0] + 18, y: 214, width: 224, height: 70, rx: 6, fill: "#233242", stroke: C.dim }, gcard);
        S("circle", { cx: c[0] + 60, cy: 236, r: 4, fill: C.red }, gcard);
        S("circle", { cx: c[0] + 150, cy: 262, r: 3, fill: C.red }, gcard);
        S("circle", { cx: c[0] + 200, cy: 232, r: 3, fill: C.red }, gcard);
        TX(gcard, c[0] + 40, 276, "floaters", { "font-size": 12, fill: C.red });
      } else {
        S("rect", { x: c[0] + 18, y: 214, width: 106, height: 70, rx: 6, fill: "#233242", stroke: C.dim }, gcard);
        S("rect", { x: c[0] + 136, y: 214, width: 106, height: 70, rx: 6, fill: "#182533", stroke: C.dim }, gcard);
        TX(gcard, c[0] + 30, 254, "16,384", { "font-size": 11, fill: C.dim });
        TX(gcard, c[0] + 150, 254, "65,536", { "font-size": 11, fill: C.teal });
      }
      TX(gcard, c[0] + 18, 316, c[3], { "font-size": 12, fill: C.sub });
      TX(gcard, c[0] + 18, 336, "Fig. 9 / Sec. 4.1", { "font-size": 10, fill: C.dim });
    }
    var full = S("g", { opacity: 0 }, g);
    S("rect", { x: 60, y: 376, width: 860, height: 44, rx: 8, fill: "#12231d", stroke: C.teal }, full);
    TX(full, 76, 404, "full LGM: 4 views + augmentation + 65,536 Gaussians rendered at 512 = sharp, view-consistent objects", { "font-size": 13, fill: C.teal });
    return {
      update: function (tt) {
        for (var k = 0; k < 3; k++) {
          g.childNodes[k].setAttribute("opacity", cl01(tt * 2.4 - 0.2 - k * 0.25));
        }
        full.setAttribute("opacity", cl01(tt * 2.5 - 1.1));
      }
    };
  });
  step("Users preferred LGM by a wide margin: 4.18 of 5 overall quality, with the cheapest wall clock of all three.",
    "LGM - scene 6 of 6: the headline result", function (g) {
    var ax = S("g", { opacity: 0 }, g);
    var base = 420, maxh = 240, i, v, h, y;
    S("line", { x1: 90, y1: base, x2: 640, y2: base, stroke: C.line }, ax);
    for (i = 1; i <= 5; i++) {
      y = base - (i / 5) * maxh;
      S("line", { x1: 90, y1: y, x2: 640, y2: y, stroke: C.line, "stroke-width": 0.5 }, ax);
      TX(ax, 62, y + 4, String(i), { "font-size": 10, fill: C.dim });
    }
    var groups = [
      ["DreamGaussian", [2.30, 1.98]],
      ["TriplaneGaussian", [3.02, 2.67]],
      ["LGM", [4.18, 3.95]]
    ];
    var bars = S("g", { opacity: 0 }, g);
    for (i = 0; i < 3; i++) {
      var gx = 120 + i * 180;
      for (var j = 0; j < 2; j++) {
        v = groups[i][1][j];
        h = (v / 5) * maxh;
        S("rect", { x: gx + j * 62, y: base - h, width: 50, height: h, rx: 3,
                    fill: i === 2 ? C.teal : "#2b3d50" }, bars);
        TX(bars, gx + j * 62 + 6, base - h - 8, v.toFixed(2), { "font-size": 12, fill: i === 2 ? C.teal : C.sub });
      }
      TX(bars, gx, base + 22, groups[i][0], { "font-size": 12, fill: i === 2 ? C.ink : C.sub });
    }
    var leg = S("g", { opacity: 0 }, g);
    S("rect", { x: 90, y: 452, width: 14, height: 10, fill: "#2b3d50" }, leg);
    TX(leg, 110, 461, "image consistency", { "font-size": 11, fill: C.sub });
    S("rect", { x: 260, y: 452, width: 14, height: 10, fill: C.teal }, leg);
    TX(leg, 280, 461, "overall quality (LGM) / consistency (others)", { "font-size": 11, fill: C.sub });
    var stats = S("g", { opacity: 0 }, g);
    var sc = [["~5 s", "prompt to Gaussians"], ["65,536", "Gaussians per object"], ["4.18 / 5", "user-study quality"], ["10 GB", "GPU memory"]];
    for (i = 0; i < 4; i++) {
      var sy = 130 + i * 82;
      S("rect", { x: 700, y: sy, width: 210, height: 66, rx: 8, fill: "#12231d", stroke: C.line }, stats);
      TX(stats, 716, sy + 30, sc[i][0], { "font-size": 18, fill: C.teal });
      TX(stats, 716, sy + 50, sc[i][1], { "font-size": 11, fill: C.sub });
    }
    TX(stats, 700, 470, "Table 1: 20 volunteers, 600 scores", { "font-size": 10, fill: C.dim });
    return {
      update: function (tt) {
        ax.setAttribute("opacity", cl01(tt * 3));
        bars.setAttribute("opacity", cl01(tt * 2 - 0.3));
        leg.setAttribute("opacity", cl01(tt * 3 - 0.8));
        stats.setAttribute("opacity", cl01(tt * 2.5 - 0.9));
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
TX(svg, 40, 54, "LGM: Large Multi-View Gaussian Model for High-Resolution 3D Content Creation", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Tang et al. - ECCV 2024 - four diffusion views through an asymmetric U-Net become 65,536 Gaussians in ~5 s", { "font-size": 15, fill: C.sub });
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
