/* TRELLIS.2 (Xiang et al., arXiv 2025):
 * Native and Compact Structured Latents for 3D Generation -
 * O-Voxel sparse voxels, 16x SC-VAE compression, three flow-matching DiTs,
 * image-to-3D with native PBR material - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/trellis2-arxiv2025.js"></script>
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
  step("O-Voxel: every active voxel stores shape on a flexible dual grid plus a PBR material quadruple.",
    "TRELLIS.2 - scene 1 of 6: the O-Voxel and its dual grid (Eqs. 1-3)", function (g) {
    var lat = S("g", { opacity: 0 }, g);
    var i, j;
    for (i = 0; i <= 4; i++) {
      S("line", { x1: 70 + i * 26, y1: 150, x2: 70 + i * 26, y2: 254, stroke: C.line, "stroke-width": 1 }, lat);
      S("line", { x1: 70, y1: 150 + i * 26, x2: 174, y2: 150 + i * 26, stroke: C.line, "stroke-width": 1 }, lat);
    }
    S("rect", { x: 96, y: 176, width: 26, height: 26, fill: "rgba(45,212,167,0.35)", stroke: C.teal, "stroke-width": 1.5 }, lat);
    TX(lat, 122, 280, "sparse 3D grid, N³ cells", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    TX(lat, 122, 298, "only active voxels stored", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    var big = S("g", { opacity: 0 }, g);
    S("rect", { x: 240, y: 150, width: 120, height: 120, fill: "#141b23", stroke: C.ink, "stroke-width": 1.5 }, big);
    S("path", { d: "M 240 210 C 280 190, 300 240, 360 205", fill: "none", stroke: C.orange, "stroke-width": 2 }, big);
    S("path", { d: "M 240 240 C 290 250, 320 210, 360 235", fill: "none", stroke: C.blue, "stroke-width": 2 }, big);
    S("circle", { cx: 285, cy: 200, r: 5, fill: C.teal }, big);
    S("circle", { cx: 320, cy: 228, r: 5, fill: C.teal }, big);
    S("rect", { x: 297, y: 147, width: 7, height: 7, fill: C.red }, big);
    S("rect", { x: 237, y: 222, width: 7, height: 7, fill: C.red }, big);
    TX(big, 250, 140, "one active voxel", { "font-size": 12, fill: C.sub });
    TX(big, 300, 290, "dual vertices · flags · split weights", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
    var bul = S("g", { opacity: 0 }, g);
    var lines = ["v ∈ [0,1]³  dual vertex positions",
      "δ ∈ {0,1}³  edge-intersection flags",
      "γ > 0  splitting weights for shared voxels",
      "Eq. (2) QEF places v: surface planes + boundaries",
      "f_mat = (c, m, r, α)  per-voxel PBR material"];
    for (i = 0; i < lines.length; i++) {
      TX(bul, 430, 160 + i * 30, lines[i], { "font-size": 14, fill: i === 4 ? C.ink : C.sub });
    }
    TX(bul, 70, 350, "One sparse list (Eq. 1): each active O-Voxel carries geometry + material - no meshes, no dense grid.", { "font-size": 13, fill: C.dim });
    var ch = S("g", { opacity: 0 }, g);
    var chips = [["Eq. (1)", "one sparse list of voxels"], ["arbitrary", "topology & enclosed parts"], ["seconds", "mesh → O-Voxel on CPU"]];
    for (i = 0; i < 3; i++) {
      var cx = 180 + i * 300;
      S("rect", { x: cx - 130, y: 408, width: 260, height: 62, rx: 10, fill: "#141b23", stroke: C.line }, ch);
      TX(ch, cx, 436, chips[i][0], { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(ch, cx, 458, chips[i][1], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    }
    return {
      update: function (tt) {
        lat.setAttribute("opacity", cl01(tt * 3 - 0.0));
        big.setAttribute("opacity", cl01(tt * 3 - 0.4));
        bul.setAttribute("opacity", cl01(tt * 3 - 0.8));
        ch.setAttribute("opacity", cl01(tt * 3 - 1.4));
      }
    };
  });

  step("Conversion is instant in both directions, and material rides along as four channels per voxel.",
    "TRELLIS.2 - scene 2 of 6: bidirectional conversion and PBR channels", function (g) {
    var mesh = S("g", { opacity: 0 }, g);
    S("path", { d: "M 90 250 L 130 180 L 210 170 L 250 230 L 230 310 L 140 320 Z", fill: "rgba(96,165,250,0.15)", stroke: C.blue, "stroke-width": 2 }, mesh);
    S("path", { d: "M 130 180 L 180 240 L 250 230 M 180 240 L 140 320 M 180 240 L 210 170", fill: "none", stroke: C.dim, "stroke-width": 1 }, mesh);
    TX(mesh, 170, 350, "3D asset (mesh + textures)", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var vox = S("g", { opacity: 0 }, g);
    var i;
    for (i = 0; i < 6; i++) {
      S("rect", { x: 380 + (i % 3) * 34, y: 190 + Math.floor(i / 3) * 34, width: 30, height: 30, fill: i % 2 ? "rgba(45,212,167,0.30)" : "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1 }, vox);
    }
    TX(vox, 431, 280, "O-Voxel", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
    var ar = S("g", { opacity: 0 }, g);
    S("path", { d: "M 260 210 L 360 210 M 360 210 L 348 203 M 360 210 L 348 217", fill: "none", stroke: C.ink, "stroke-width": 2 }, ar);
    TX(ar, 310, 196, "seconds", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    S("path", { d: "M 360 250 L 260 250 M 260 250 L 272 243 M 260 250 L 272 257", fill: "none", stroke: C.ink, "stroke-width": 2 }, ar);
    TX(ar, 310, 272, "tens of ms", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    var mat = S("g", { opacity: 0 }, g);
    var rows = [["base color c", "#e0a458"], ["metallic m", "#9aa4b2"], ["roughness r", "#6b7280"], ["opacity α", "#2dd4a7"]];
    for (i = 0; i < 4; i++) {
      S("rect", { x: 560, y: 160 + i * 40, width: 26, height: 26, rx: 5, fill: rows[i][1] }, mat);
      TX(mat, 600, 179 + i * 40, rows[i][0], { "font-size": 14, fill: C.sub });
    }
    TX(mat, 560, 350, "mipmap-projected in, trilinear out", { "font-size": 12, fill: C.dim });
    var ch = S("g", { opacity: 0 }, g);
    var chips = [["38.89 dB", "PBR attributes, err 0.033"], ["38.69 dB", "shaded render, err 0.026"], ["1 grid", "shape + material together"]];
    for (i = 0; i < 3; i++) {
      var cx = 180 + i * 300;
      S("rect", { x: cx - 130, y: 408, width: 260, height: 62, rx: 10, fill: "#141b23", stroke: C.line }, ch);
      TX(ch, cx, 436, chips[i][0], { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(ch, cx, 458, chips[i][1], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    }
    return {
      update: function (tt) {
        mesh.setAttribute("opacity", cl01(tt * 3 - 0.0));
        vox.setAttribute("opacity", cl01(tt * 3 - 0.4));
        ar.setAttribute("opacity", cl01(tt * 3 - 0.8));
        mat.setAttribute("opacity", cl01(tt * 3 - 1.2));
        ch.setAttribute("opacity", cl01(tt * 3 - 1.7));
      }
    };
  });

  step("SC-VAE compresses 16x by stacking children into channels instead of keeping them as tokens.",
    "TRELLIS.2 - scene 3 of 6: SC-VAE down/up blocks (Eqs. 4-5)", function (g) {
    var kids = S("g", { opacity: 0 }, g);
    var i;
    for (i = 0; i < 8; i++) {
      S("rect", { x: 80 + (i % 4) * 36, y: 170 + Math.floor(i / 4) * 36, width: 32, height: 32, fill: "rgba(96,165,250,0.20)", stroke: C.blue, "stroke-width": 1 }, kids);
    }
    TX(kids, 152, 260, "8 children × C channels", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    var st = S("g", { opacity: 0 }, g);
    for (i = 0; i < 8; i++) {
      S("rect", { x: 320, y: 160 + i * 12, width: 40, height: 10, fill: i < 4 ? C.blue : C.teal, opacity: 0.8 }, st);
    }
    TX(st, 340, 275, "stack → 8C", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    var gp = S("g", { opacity: 0 }, g);
    for (i = 0; i < 4; i++) {
      S("rect", { x: 440, y: 170 + i * 24, width: 40, height: 20, fill: C.teal, opacity: 0.8 }, gp);
    }
    TX(gp, 460, 275, "avg groups → 2C", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    S("path", { d: "M 240 205 L 305 205 M 305 205 L 295 199 M 305 205 L 295 211", fill: "none", stroke: C.ink, "stroke-width": 2 }, gp);
    S("path", { d: "M 375 205 L 425 205 M 425 205 L 415 199 M 425 205 L 415 211", fill: "none", stroke: C.ink, "stroke-width": 2 }, gp);
    var note = S("g", { opacity: 0 }, g);
    TX(note, 560, 170, "two levels = 16× spatial compression", { "font-size": 14, fill: C.ink });
    TX(note, 560, 200, "ρ̂ ∈ {0,1}⁸ prunes empty children first", { "font-size": 13, fill: C.sub });
    TX(note, 560, 228, "up path: unstack + duplicate channels", { "font-size": 13, fill: C.sub });
    TX(note, 560, 256, "optimized ResBlock: 1 conv + wide MLP", { "font-size": 13, fill: C.sub });
    var ch = S("g", { opacity: 0 }, g);
    var chips = [["9.6K", "tokens for 1024³ (306K dims)"], ["0.301 s", "decode at 1024³"], ["MD 526%", "worse at 32× without residual AE"]];
    for (i = 0; i < 3; i++) {
      var cx = 180 + i * 300;
      S("rect", { x: cx - 135, y: 408, width: 270, height: 62, rx: 10, fill: "#141b23", stroke: C.line }, ch);
      TX(ch, cx, 436, chips[i][0], { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(ch, cx, 458, chips[i][1], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    }
    return {
      update: function (tt) {
        kids.setAttribute("opacity", cl01(tt * 3 - 0.0));
        st.setAttribute("opacity", cl01(tt * 3 - 0.4));
        gp.setAttribute("opacity", cl01(tt * 3 - 0.8));
        note.setAttribute("opacity", cl01(tt * 3 - 1.2));
        ch.setAttribute("opacity", cl01(tt * 3 - 1.7));
      }
    };
  });

  step("Three ~1.3B flow-matching DiTs run coarse-to-fine, conditioned on one DINOv3-L image embedding.",
    "TRELLIS.2 - scene 4 of 6: the three-stage generator", function (g) {
    var img = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 160, width: 90, height: 90, rx: 8, fill: "rgba(224,164,88,0.20)", stroke: C.orange, "stroke-width": 2 }, img);
    S("circle", { cx: 100, cy: 190, r: 10, fill: C.orange }, img);
    S("path", { d: "M 80 240 L 115 205 L 140 230 L 152 218 L 152 240 Z", fill: C.orange, opacity: 0.7 }, img);
    TX(img, 115, 275, "image → DINOv3-L", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    var stages = [["DiT 1", "sparse structure", "512³ · ~2.2K tok"],
      ["DiT 2", "geometry", "1024³ · 9.6K tok"],
      ["DiT 3", "material", "PBR latents"]];
    var bx = S("g", { opacity: 0 }, g);
    var i;
    for (i = 0; i < 3; i++) {
      var x0 = 250 + i * 220;
      S("rect", { x: x0, y: 160, width: 170, height: 90, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, bx);
      TX(bx, x0 + 85, 190, stages[i][0], { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(bx, x0 + 85, 212, stages[i][1], { "font-size": 13, "text-anchor": "middle", fill: C.ink });
      TX(bx, x0 + 85, 232, stages[i][2], { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      if (i < 2) {
        S("path", { d: "M " + (x0 + 172) + " 205 L " + (x0 + 216) + " 205 M " + (x0 + 216) + " 205 L " + (x0 + 206) + " 199 M " + (x0 + 216) + " 205 L " + (x0 + 206) + " 211", fill: "none", stroke: C.ink, "stroke-width": 2 }, bx);
      }
    }
    S("path", { d: "M 165 205 L 240 205 M 240 205 L 230 199 M 240 205 L 230 211", fill: "none", stroke: C.ink, "stroke-width": 2 }, bx);
    var bul = S("g", { opacity: 0 }, g);
    var lines = ["flow matching · AdaLN-single · RoPE · CFG dropout 0.1",
      "width 1536 · 30 blocks · 12 heads · MLP 8192 · ~1.3B each (~4B total)",
      "32× H100, batch 256, AdamW lr 1e-4 wd 0.01; VAEs 16× H100 batch 128"];
    for (i = 0; i < lines.length; i++) {
      TX(bul, 70, 310 + i * 28, lines[i], { "font-size": 13, fill: C.sub });
    }
    var ch = S("g", { opacity: 0 }, g);
    var chips = [["~3 s", "at 512³ on H100"], ["~17 s", "at 1024³"], ["~60 s", "at 1536³ incl. texture"]];
    for (i = 0; i < 3; i++) {
      var cx = 200 + i * 280;
      S("rect", { x: cx - 120, y: 408, width: 240, height: 62, rx: 10, fill: "#141b23", stroke: C.line }, ch);
      TX(ch, cx, 436, chips[i][0], { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(ch, cx, 458, chips[i][1], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    }
    return {
      update: function (tt) {
        img.setAttribute("opacity", cl01(tt * 3 - 0.0));
        bx.setAttribute("opacity", cl01(tt * 3 - 0.5));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.0));
        ch.setAttribute("opacity", cl01(tt * 3 - 1.6));
      }
    };
  });

  step("Reconstruction: at the same 9.6K tokens, mesh distance drops from 85.07 (TRELLIS) to 0.0042.",
    "TRELLIS.2 - scene 5 of 6: Toys4K mesh distance, log scale (Table 1)", function (g) {
    var rows = [["TRELLIS", 85.07, "85.07", "30.29"],
      ["Direct3D-S2 1024", 73.17, "73.17", "27.38"],
      ["SparseFlex 1024", 0.3132, "0.3132", "37.34"],
      ["Ours 1024", 0.0042, "0.0042", "43.11"]];
    var cols = [C.dim, C.dim, C.blue, C.teal];
    var gr = [];
    var i;
    for (i = 0; i < 4; i++) {
      var gg = S("g", { opacity: 0 }, g);
      var y0 = 140 + i * 66;
      TX(gg, 60, y0 + 22, rows[i][0], { "font-size": 14, fill: i === 3 ? C.ink : C.sub });
      var lg = Math.log(rows[i][1]) / Math.LN10;
      var w = 30 + 330 * (lg + 2.5) / 4.5;
      S("rect", { x: 250, y: y0, width: w, height: 30, rx: 5, fill: cols[i], opacity: i === 3 ? 0.9 : 0.55 }, gg);
      TX(gg, 258 + w, y0 + 21, "MD " + rows[i][2], { "font-size": 13, fill: C.ink });
      TX(gg, 700, y0 + 21, "PSNR " + rows[i][3], { "font-size": 13, fill: C.sub });
      gr.push(gg);
    }
    var ax = S("g", { opacity: 0 }, g);
    TX(ax, 250, 400, "log₁₀ scale: 0.0042 … 85.07", { "font-size": 12, fill: C.dim });
    TX(ax, 700, 120, "PSNR (higher better)", { "font-size": 12, fill: C.dim });
    var ch = S("g", { opacity: 0 }, g);
    var chips = [["20,000×", "lower MD at equal tokens"], ["16×", "compression vs 4× baselines"], ["0.005", "LPIPS vs 0.067 (TRELLIS)"]];
    for (i = 0; i < 3; i++) {
      var cx = 180 + i * 300;
      S("rect", { x: cx - 130, y: 424, width: 260, height: 58, rx: 10, fill: "#141b23", stroke: C.line }, ch);
      TX(ch, cx, 450, chips[i][0], { "font-size": 19, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(ch, cx, 470, chips[i][1], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    }
    return {
      update: function (tt) {
        var i;
        for (i = 0; i < 4; i++) { gr[i].setAttribute("opacity", cl01(tt * 3 - i * 0.35)); }
        ax.setAttribute("opacity", cl01(tt * 3 - 1.2));
        ch.setAttribute("opacity", cl01(tt * 3 - 1.7));
      }
    };
  });

  step("Generation: human raters prefer TRELLIS.2 assets 66.5% of the time, five times any baseline.",
    "TRELLIS.2 - scene 6 of 6: preference and alignment (Table 2)", function (g) {
    var rows = [["Ours", 66.5], ["Hunyuan3D 2.1", 13.3], ["Direct3D-S2", 12.2], ["Step1X-3D", 11.8], ["TRELLIS", 6.4]];
    var gr = [];
    var i;
    for (i = 0; i < 5; i++) {
      var gg = S("g", { opacity: 0 }, g);
      var y0 = 130 + i * 46;
      TX(gg, 60, y0 + 20, rows[i][0], { "font-size": 14, fill: i === 0 ? C.ink : C.sub });
      S("rect", { x: 240, y: y0, width: rows[i][1] * 5, height: 26, rx: 5, fill: i === 0 ? C.teal : C.dim, opacity: i === 0 ? 0.9 : 0.5 }, gg);
      TX(gg, 248 + rows[i][1] * 5, y0 + 19, rows[i][1] + "%", { "font-size": 13, fill: C.ink });
      gr.push(gg);
    }
    var side = S("g", { opacity: 0 }, g);
    var chips = [["CLIP 0.894", "best of all baselines"], ["ULIP-2 0.477", "and Uni3D 0.436 best too"], ["69.0%", "normalized preference"]];
    for (i = 0; i < 3; i++) {
      S("rect", { x: 660, y: 130 + i * 76, width: 250, height: 62, rx: 10, fill: "#141b23", stroke: C.line }, side);
      TX(side, 785, 156 + i * 76, chips[i][0], { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(side, 785, 178 + i * 76, chips[i][1], { "font-size": 11, "text-anchor": "middle", fill: C.dim });
    }
    var note = S("g", { opacity: 0 }, g);
    TX(note, 60, 380, "100 AI prompts · ~40 participants · Test-time scaling adds detail: cascade stage 2, max-pool 1024³ → 96³.",
      { "font-size": 13, fill: C.sub });
    TX(note, 60, 404, "1536³ assets in about one minute (~35 s shape + ~25 s texture).", { "font-size": 13, fill: C.sub });
    return {
      update: function (tt) {
        var i;
        for (i = 0; i < 5; i++) { gr[i].setAttribute("opacity", cl01(tt * 3 - i * 0.3)); }
        side.setAttribute("opacity", cl01(tt * 3 - 1.2));
        note.setAttribute("opacity", cl01(tt * 3 - 1.7));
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
TX(svg, 40, 54, "TRELLIS.2: Native and Compact Structured Latents for 3D Generation", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Xiang et al. - arXiv 2025 - O-Voxel voxels, 16x SC-VAE, 4B flow-matching DiTs for PBR image-to-3D", { "font-size": 15, fill: C.sub });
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
