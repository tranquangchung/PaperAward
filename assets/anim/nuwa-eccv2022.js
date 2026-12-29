/* NUWA: Visual Synthesis Pre-training for Neural visUal World creAtion
 * (Wu, Liang, Ji et al. - ECCV 2022):
 * one 3D transformer over VQ-GAN token grids; 3D Nearby Attention
 * (linear cost); eight generation/manipulation tasks from one
 * multi-task pre-trained checkpoint; Tables 1-7 headline numbers.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/nuwa-eccv2022.js"></script>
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
  step("Eight tasks, one checkpoint: text, images and video all become the same 3D tokens.",
    "NUWA - scene 1 of 6: the task map", function (g) {
    var tasksL = ["T2I  text to image", "S2I  sketch to image", "I2I  completion", "TI2I text+sketch to image"];
    var tasksR = ["T2V  text to video", "S2V  sketch to video", "V2V  video prediction", "TV2V text-manipulated video"];
    var box = S("g", { opacity: 0 }, g);
    S("rect", { x: 385, y: 228, width: 190, height: 84, rx: 10, fill: "#12231d", stroke: C.teal }, box);
    TX(box, 405, 258, "NUWA", { "font-size": 20, fill: C.teal });
    TX(box, 405, 280, "one 870M transformer", { "font-size": 12, fill: C.sub });
    TX(box, 405, 298, "64 A100 GPUs, 2 weeks", { "font-size": 11, fill: C.dim });
    var lines = S("g", { opacity: 0 }, g);
    var chips = [];
    var i, y, side;
    for (i = 0; i < 4; i++) {
      y = 128 + i * 62;
      side = S("g", { opacity: 0 }, g);
      chips.push(side);
      S("rect", { x: 60, y: y, width: 250, height: 44, rx: 8, fill: "#0f151c", stroke: C.line }, side);
      TX(side, 76, y + 27, tasksL[i], { "font-size": 13, fill: C.ink });
      S("line", { x1: 310, y1: y + 22, x2: 380, y2: 258, stroke: C.dim, "stroke-width": 1 }, lines);
    }
    for (i = 0; i < 4; i++) {
      y = 128 + i * 62;
      side = S("g", { opacity: 0 }, g);
      chips.push(side);
      S("rect", { x: 650, y: y, width: 250, height: 44, rx: 8, fill: "#0f151c", stroke: C.line }, side);
      TX(side, 666, y + 27, tasksR[i], { "font-size": 13, fill: C.ink });
      S("line", { x1: 650, y1: y + 22, x2: 580, y2: 258, stroke: C.dim, "stroke-width": 1 }, lines);
    }
    var lab = S("g", { opacity: 0 }, g);
    TX(lab, 60, 112, "image tasks", { "font-size": 13, fill: C.blue });
    TX(lab, 650, 112, "video tasks", { "font-size": 13, fill: C.orange });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 400, "Text = 1D tokens; every image or video frame = a 2D grid; video stacks frames in time.", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 424, "Six of the eight tasks need NO fine-tuning - the condition is just another token grid.", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 448, "Zero-shot TV2V rewrites a clip's future from one text prompt (diver: up, down, or fly).", { "font-size": 13, fill: C.teal });
    return {
      update: function (tt) {
        box.setAttribute("opacity", cl01(tt * 3));
        lines.setAttribute("opacity", cl01(tt * 2 - 0.2));
        for (var k = 0; k < chips.length; k++) {
          chips[k].setAttribute("opacity", cl01(tt * 2.4 - 0.3 - (k % 4) * 0.15));
        }
        lab.setAttribute("opacity", cl01(tt * 3 - 0.5));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.4));
      }
    };
  });
  step("A 2D VQ-GAN turns every frame into 21x21 codes from one shared 12,288-entry codebook.",
    "NUWA - scene 2 of 6: frames become discrete tokens", function (g) {
    var frames = S("g", { opacity: 0 }, g);
    var f;
    for (f = 0; f < 3; f++) {
      var fy = 130 + f * 84;
      S("rect", { x: 50, y: fy + 6, width: 130, height: 70, rx: 4, fill: "#131a22", stroke: C.dim }, frames);
      S("rect", { x: 50, y: fy, width: 130, height: 70, rx: 4, fill: "#182533", stroke: C.line }, frames);
      S("circle", { cx: 90, cy: fy + 26, r: 9, fill: "none", stroke: C.blue }, frames);
      S("path", { d: "M 80 " + (fy + 58) + " L 100 " + (fy + 38) + " L 122 " + (fy + 52) + " L 148 " + (fy + 30), fill: "none", stroke: C.orange, "stroke-width": 2 }, frames);
      TX(frames, 104, fy + 24, "frame " + (f + 1), { "font-size": 10, fill: C.dim });
    }
    TX(frames, 50, 412, "video: 10 frames at 2.5 fps", { "font-size": 11, fill: C.dim });
    var enc = S("g", { opacity: 0 }, g);
    S("rect", { x: 230, y: 216, width: 130, height: 64, rx: 8, fill: "#0f151c", stroke: C.teal }, enc);
    TX(enc, 246, 242, "VQ-GAN", { "font-size": 15, fill: C.teal });
    TX(enc, 246, 262, "shared, 2D", { "font-size": 11, fill: C.dim });
    S("line", { x1: 186, y1: 248, x2: 224, y2: 248, stroke: C.line, "stroke-width": 2 }, enc);
    S("line", { x1: 216, y1: 242, x2: 226, y2: 248, stroke: C.line, "stroke-width": 2 }, enc);
    var grid = S("g", { opacity: 0 }, g);
    var gx = 420, gy = 170, cs = 4;
    S("rect", { x: gx - 6, y: gy - 6, width: 21 * cs + 12, height: 21 * cs + 12, rx: 4, fill: "#0f151c", stroke: C.line }, grid);
    var r, c, shade;
    for (r = 0; r < 21; r++) {
      for (c = 0; c < 21; c++) {
        shade = (r * 7 + c * 13) % 11;
        S("rect", { x: gx + c * cs, y: gy + r * cs, width: cs - 1, height: cs - 1, fill: shade < 5 ? "#16405a" : (shade < 8 ? "#1d5a49" : "#2a3a4d") }, grid);
      }
    }
    TX(grid, 420, 310, "21 x 21 = 441 code indices", { "font-size": 13, fill: C.ink });
    TX(grid, 420, 330, "each: argmin distance to 12,288 codes", { "font-size": 11, fill: C.dim });
    var shapes = S("g", { opacity: 0 }, g);
    S("rect", { x: 690, y: 150, width: 220, height: 170, rx: 8, fill: "#0f151c", stroke: C.line }, shapes);
    TX(shapes, 706, 180, "token shapes (h x w x s)", { "font-size": 12, fill: C.sub });
    TX(shapes, 706, 208, "text:   1 x 1 x 77", { "font-size": 13, fill: C.blue });
    TX(shapes, 706, 232, "image:  21 x 21 x 1", { "font-size": 13, fill: C.teal });
    TX(shapes, 706, 256, "video:  21 x 21 x 10", { "font-size": 13, fill: C.orange });
    TX(shapes, 706, 288, "codebook dim 256", { "font-size": 11, fill: C.dim });
    S("line", { x1: 360, y1: 248, x2: 404, y2: 248, stroke: C.teal, "stroke-width": 2 }, shapes);
    S("line", { x1: 396, y1: 242, x2: 406, y2: 248, stroke: C.teal, "stroke-width": 2 }, shapes);
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 440, "Frames never talk to each other in the tokenizer - temporal consistency is learned by the 3D transformer.", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 464, "Discrete codes + one codebook = images and videos become 'sentences' the transformer can decode.", { "font-size": 13, fill: C.teal });
    return {
      update: function (tt) {
        frames.setAttribute("opacity", cl01(tt * 3));
        enc.setAttribute("opacity", cl01(tt * 3 - 0.5));
        grid.setAttribute("opacity", cl01(tt * 2.2 - 0.9));
        shapes.setAttribute("opacity", cl01(tt * 3 - 1.3));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.8));
      }
    };
  });
  step("3DNA: each token attends to a 3x3x3 window - attention drops from quadratic to linear.",
    "NUWA - scene 3 of 6: nearby attention vs the alternatives", function (g) {
    function mask(x0, mode, parent, label, lcolor) {
      TX(parent, x0, 128, label, { "font-size": 13, fill: lcolor });
      S("rect", { x: x0, y: 140, width: 240, height: 240, rx: 6, fill: "#0f151c", stroke: C.line }, parent);
      var n = 16, cs = 14, i, j, on;
      for (i = 0; i < n; i++) {
        for (j = 0; j < n; j++) {
          if (mode === "full") {
            on = true;
          } else if (mode === "axial") {
            on = (i === 8) || (j === 8);
          } else {
            on = (i >= 6 && i <= 10) && (j >= 6 && j <= 10);
          }
          S("rect", { x: x0 + 8 + i * cs, y: 148 + j * cs, width: cs - 2, height: cs - 2, fill: on ? (mode === "near" ? C.teal : C.blue) : "#1a222c" }, parent);
        }
      }
      S("rect", { x: x0 + 8 + 8 * cs - 3, y: 148 + 8 * cs - 3, width: cs + 4, height: cs + 4, fill: C.orange }, parent);
    }
    var a = S("g", { opacity: 0 }, g);
    mask(40, "full", a, "full: sees all 32x32", C.blue);
    var b = S("g", { opacity: 0 }, g);
    mask(360, "axial", b, "axial: row + column only", C.blue);
    var c = S("g", { opacity: 0 }, g);
    mask(680, "near", c, "nearby (NÜWA): a window", C.teal);
    var cost = S("g", { opacity: 0 }, g);
    TX(cost, 40, 412, "O((hws)²)", { "font-size": 15, fill: C.sub });
    TX(cost, 360, 412, "O((hws)(h+w+s))", { "font-size": 15, fill: C.sub });
    TX(cost, 680, 412, "O(hws · 27)", { "font-size": 15, fill: C.teal });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 444, "Orange = target token; teal/blue = condition tokens it may attend to. Extents (e_h, e_w, e_s) = (3,3,3).", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 468, "Table 6: nearby/nearby wins sketch-to-video - FID-vid 27.79 vs 35.21 full, 29.18 axial (VSPW).", { "font-size": 13, fill: C.teal });
    return {
      update: function (tt) {
        a.setAttribute("opacity", cl01(tt * 3));
        b.setAttribute("opacity", cl01(tt * 3 - 0.5));
        c.setAttribute("opacity", cl01(tt * 3 - 1.0));
        cost.setAttribute("opacity", cl01(tt * 3 - 1.4));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.8));
      }
    };
  });
  step("The encoder digests the condition once; the decoder raster-scans tokens, one by one, until the frame is whole.",
    "NUWA - scene 4 of 6: conditioning and autoregressive decoding", function (g) {
    var cond = S("g", { opacity: 0 }, g);
    S("rect", { x: 50, y: 130, width: 200, height: 60, rx: 8, fill: "#0f151c", stroke: C.line }, cond);
    TX(cond, 66, 154, "condition", { "font-size": 13, fill: C.ink });
    TX(cond, 66, 174, "text / sketch / frames", { "font-size": 11, fill: C.dim });
    S("rect", { x: 300, y: 130, width: 160, height: 60, rx: 8, fill: "#12231d", stroke: C.teal }, cond);
    TX(cond, 316, 154, "adaptive", { "font-size": 13, fill: C.teal });
    TX(cond, 316, 174, "encoder 1D/2D/3D", { "font-size": 11, fill: C.dim });
    S("line", { x1: 250, y1: 160, x2: 294, y2: 160, stroke: C.line, "stroke-width": 2 }, cond);
    S("line", { x1: 286, y1: 154, x2: 296, y2: 160, stroke: C.line, "stroke-width": 2 }, cond);
    TX(cond, 50, 214, "V2V skips the encoder: c = embedding of \"None\"", { "font-size": 11, fill: C.dim });
    var dec = S("g", { opacity: 0 }, g);
    S("rect", { x: 540, y: 110, width: 370, height: 100, rx: 8, fill: "#0f151c", stroke: C.teal }, dec);
    TX(dec, 556, 136, "decoder: 24 layers", { "font-size": 13, fill: C.teal });
    TX(dec, 556, 158, "self-attn over prefix  <i <j <k", { "font-size": 12, fill: C.sub });
    TX(dec, 556, 178, "cross-attn to encoder grid C", { "font-size": 12, fill: C.sub });
    S("line", { x1: 460, y1: 160, x2: 534, y2: 160, stroke: C.teal, "stroke-width": 2 }, dec);
    S("line", { x1: 526, y1: 154, x2: 536, y2: 160, stroke: C.teal, "stroke-width": 2 }, dec);
    var raster = S("g", { opacity: 0 }, g);
    var gx = 60, gy = 250, cs = 7;
    S("rect", { x: gx - 6, y: gy - 6, width: 21 * cs + 12, height: 21 * cs + 12, rx: 4, fill: "#0f151c", stroke: C.line }, raster);
    var r, c, cell;
    var cells = [];
    for (r = 0; r < 21; r++) {
      for (c = 0; c < 21; c++) {
        cell = S("rect", { x: gx + c * cs, y: gy + r * cs, width: cs - 2, height: cs - 2, fill: "#1a222c" }, raster);
        cells.push(cell);
      }
    }
    TX(raster, 60, 420, "raster order: row by row, left to right", { "font-size": 11, fill: C.dim });
    var tok = S("g", { opacity: 0 }, g);
    var seq = ["<bos>", "z₁", "z₂", "z₃", "…", "z₄₄₁"];
    var px = 320;
    for (r = 0; r < seq.length; r++) {
      S("rect", { x: px, y: 270, width: 74, height: 36, rx: 6, fill: "#0f151c", stroke: C.line }, tok);
      TX(tok, px + 12, 294, seq[r], { "font-size": 13, fill: C.ink });
      px += 74;
      if (r < seq.length - 1) {
        S("line", { x1: px - 4, y1: 288, x2: px + 8, y2: 288, stroke: C.dim, "stroke-width": 1 }, tok);
      }
      px += 8;
    }
    TX(tok, 320, 340, "each step: predict the next code,", { "font-size": 12, fill: C.sub });
    TX(tok, 320, 360, "feed it back, decode the next", { "font-size": 12, fill: C.sub });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 320, 402, "Separable positions: add P(h) + P(w) + P(s) per axis; self-attn causal, cross-attn not.", { "font-size": 12, fill: C.sub });
    TX(bul, 320, 426, "Training = one 3-term cross-entropy: T2I, V2V (cond \"None\"), T2V. Loss: Eq. 16.", { "font-size": 12, fill: C.teal });
    return {
      update: function (tt) {
        cond.setAttribute("opacity", cl01(tt * 3));
        dec.setAttribute("opacity", cl01(tt * 3 - 0.6));
        raster.setAttribute("opacity", cl01(tt * 3 - 1.0));
        tok.setAttribute("opacity", cl01(tt * 2.4 - 1.3));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.8));
        var lit = Math.floor(tt * 26);
        var i, frac = tt * 441;
        for (i = 0; i < cells.length; i++) {
          if (i < frac) {
            cells[i].setAttribute("fill", i >= lit - 21 ? C.teal : "#1d5a49");
          }
        }
      }
    };
  });
  step("Both ablations point the same way: more pre-training tasks, and a local window, win.",
    "NUWA - scene 5 of 6: the two ablations (Tables 5 and 6)", function (g) {
    function bars(x0, y0, title, rows, scale, hi) {
      var grp = S("g", { opacity: 0 }, g);
      TX(grp, x0, y0 - 12, title, { "font-size": 13, fill: C.sub });
      var i, w, row;
      for (i = 0; i < rows.length; i++) {
        row = rows[i];
        w = row[1] / scale * 300;
        TX(grp, x0, y0 + 20 + i * 40, row[0], { "font-size": 12, fill: i === hi ? C.teal : C.sub });
        S("rect", { x: x0, y: y0 + 28 + i * 40, width: w, height: 12, rx: 3, fill: i === hi ? C.teal : "#2a3a4d" }, grp);
        TX(grp, x0 + w + 8, y0 + 38 + i * 40, String(row[1]), { "font-size": 12, fill: i === hi ? C.teal : C.ink });
      }
      return grp;
    }
    var t5 = bars(60, 140, "T2V on MSR-VTT: FID-vid, lower is better (Table 5)",
      [["T2V only", 52.98], ["T2V + T2I", 53.92], ["T2V + V2V", 51.81], ["T2V + T2I + V2V", 47.68]], 60, 3);
    var t6 = bars(560, 140, "S2V on VSPW: FID-vid (Table 6)",
      [["full / full", 35.21], ["axis / axis", 29.18], ["nearby / nearby", 27.79]], 40, 2);
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 356, "Left: adding image and video pre-training to T2V cuts FID-vid 52.98 to 47.68 (CLIPSIM up 0.2314 to 0.2439).", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 380, "Right: nearby attention beats full and axial on the same video data - locality is the right prior here.", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 404, "Multi-task transfer + cheap linear attention = one model that does everything reasonably.", { "font-size": 13, fill: C.teal });
    return {
      update: function (tt) {
        t5.setAttribute("opacity", cl01(tt * 3));
        t6.setAttribute("opacity", cl01(tt * 3 - 0.6));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.5));
      }
    };
  });
  step("Headline: FID-0 12.9 on MSCOCO, FID-vid 7.05 on Kinetics, FVD 86.9 on BAIR - one checkpoint.",
    "NUWA - scene 6 of 6: the numbers", function (g) {
    function card(x0, y0, big, unit, cmp, col) {
      var grp = S("g", { opacity: 0 }, g);
      S("rect", { x: x0, y: y0, width: 410, height: 110, rx: 10, fill: "#0f151c", stroke: C.line }, grp);
      TX(grp, x0 + 20, y0 + 48, big, { "font-size": 34, fill: col });
      TX(grp, x0 + 20, y0 + 76, cmp, { "font-size": 12, fill: C.dim });
      TX(grp, x0 + 20, y0 + 96, unit, { "font-size": 12, fill: C.sub });
      return grp;
    }
    var c1 = card(50, 130, "12.9", "FID-0, MSCOCO T2I (unblurred)", "CogView 27.1 - and 62% of 2,000 human votes vs CogView", C.teal);
    var c2 = card(500, 130, "7.05", "FID-vid, Kinetics T2V at 128", "TFGAN 7.19, SC 7.34 - SOTA", C.teal);
    var c3 = card(50, 260, "86.9", "FVD, BAIR V2V from 1 frame", "best prior 94 (Video Transformer L)", C.blue);
    var c4 = card(500, 260, "0.3429", "CLIPSIM, MSCOCO T2I", "highest of all compared T2I models (Table 1)", C.blue);
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 410, "Plus 89% of human votes on zero-shot image completion over VQ-GAN (Fig. 12).", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 434, "XMC-GAN lists FID-0 9.3, but the authors answer with sample quality and the human study.", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 458, "The lesson that outlived the model: joint visual pre-training transfers, and local attention scales.", { "font-size": 13, fill: C.teal });
    return {
      update: function (tt) {
        c1.setAttribute("opacity", cl01(tt * 3));
        c2.setAttribute("opacity", cl01(tt * 3 - 0.4));
        c3.setAttribute("opacity", cl01(tt * 3 - 0.8));
        c4.setAttribute("opacity", cl01(tt * 3 - 1.2));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.7));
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
TX(svg, 40, 54, "NÜWA: Visual Synthesis Pre-training for Neural visUal World creAtion", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Wu et al. - ECCV 2022 - one 3D transformer with nearby attention generates or edits images and videos", { "font-size": 15, fill: C.sub });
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
