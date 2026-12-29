/* ICLR 2025 CogVideoX (Yang et al., Tsinghua & Zhipu). Latent text-to-video
 * diffusion: a causal 3D VAE compresses video 8x8x4 into 16-channel latents
 * (flicker 85.5 / PSNR 29.1 on WebVid vs Open-Sora 92.4 / 28.5, Table 2);
 * an expert transformer (per-modality AdaLN) with FULL 3D attention denoises
 * them; frame packs + explicit uniform sampling stabilize training; progressive
 * 256->512->768 training yields 10 s, 16 fps, 768x1360 videos. Human eval:
 * beats Kling on all four aspects (2.74 vs 2.17 total, Table 4); best on 5 of
 * 7 benchmark metrics (Table 3). All numbers from the paper.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/cogvideox-iclr2025.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
  }

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the 2-second wall ============ */
  step("Open text-to-video in 2023 shipped 2-3 second, low-resolution clips, and consistency came from cascaded super-resolution and frame-interpolation models bolted on afterwards. CogVideoX generates 10-second, 16 fps, 768x1360 video in a single denoise pass - the first commercial-grade open-source model of its kind.",
    "Length and motion come from the generator, not a post-processing cascade.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 110, width: 380, height: 250, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 80, 142, "Open video models, 2023", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      var left = ["2-3 s clips only", "low resolution", "cascade: super-resolution", "+ frame interpolation", "motion = flicker & warping"];
      for (i = 0; i < left.length; i++) {
        els.push(TX(g, 84, 176 + i * 30, "-  " + left[i], { "font-size": 15, fill: C.sub }));
      }
      els.push(TX(g, 84, 336, "semantics thin, motion small", { "font-size": 13, fill: C.dim }));
      els.push.apply(els, ARW(g, 452, 235, 508, 235, C.teal));
      els.push(S("rect", { x: 520, y: 110, width: 380, height: 250, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 540, 142, "CogVideoX-5B (ICLR 2025)", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      var right = ["10 s long, 16 fps", "768 x 1360 resolution", "one diffusion pass,", "one VAE decode, no cascade", "open weights (2B and 5B)"];
      for (i = 0; i < right.length; i++) {
        els.push(TX(g, 544, 176 + i * 30, "-  " + right[i], { "font-size": 15, fill: C.sub }));
      }
      els.push(TX(g, 544, 336, "coherent large motion, rich semantics", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 480, 404, "Fixing this needs compression, architecture and data - all three at once.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 2 — 3D VAE compression ============ */
  step("A causal 3D VAE compresses pixels 8x8x4 (space-height, space-width, time) into 16-channel latents: (4f+1) frames at 8h x 8w become (f+1) frames at h x w. On WebVid validation it reaches flicker 85.5 and PSNR 29.1, beating Open-Sora's VAE (92.4 / 28.5). Causal temporal convolutions let long videos encode across GPUs (context parallel).",
    "Compress 64x in space and 4x in time before the transformer sees anything.",
    function (g) {
      var els = [], i, j;
      els.push(TX(g, 80, 128, "video pixels", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      for (i = 0; i < 4; i++) {
        els.push(S("rect", { x: 80 + i * 14, y: 146 + i * 8, width: 72, height: 46, rx: 4, fill: "#1a2430", stroke: C.line, opacity: 0 }, g));
      }
      els.push(TX(g, 80, 216, "(4f+1) x 8h x 8w", { "font-size": 13, fill: C.dim }));
      els.push.apply(els, ARW(g, 178, 180, 236, 180, C.teal));
      els.push(S("rect", { x: 244, y: 146, width: 96, height: 68, rx: 8, fill: "#10161d", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 292, 174, "3D VAE", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 292, 196, "8 x 8 x 4", { "font-size": 13, fill: C.blue, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 350, 180, 408, 180, C.teal));
      for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
        els.push(S("rect", { x: 420 + i * 34 + j * 5, y: 152 + j * 5, width: 28, height: 20, rx: 3, fill: "#123529", stroke: C.teal, opacity: 0 }, g));
      }
      els.push(TX(g, 462, 216, "(f+1) x h x w x 16", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 640, 128, "WebVid VAE comparison", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var bars = [
        { x: 620, v: 92.4, c: C.dim, lab: "92.4", t: "Open-Sora", t2: "flicker" },
        { x: 700, v: 85.5, c: C.teal, lab: "85.5", t: "CogVideoX", t2: "flicker" },
        { x: 800, v: 28.5, c: C.dim, lab: "28.5", t: "Open-Sora", t2: "PSNR" },
        { x: 880, v: 29.1, c: C.teal, lab: "29.1", t: "CogVideoX", t2: "PSNR" }
      ];
      for (i = 0; i < bars.length; i++) {
        var b = bars[i], hh = b.v > 50 ? (b.v - 70) * 6 : (b.v - 25) * 26;
        els.push(S("rect", { x: b.x, y: 330 - hh, width: 44, height: hh, rx: 3, fill: b.c, opacity: 0 }, g));
        els.push(TX(g, b.x + 22, 322 - hh, b.lab, { "font-size": 14, "font-weight": 700, fill: b.c, "text-anchor": "middle" }));
        els.push(TX(g, b.x + 22, 350, b.t, { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
        els.push(TX(g, b.x + 22, 366, b.t2, { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(TX(g, 480, 404, "Aggressive 16x16x8 compression backfires: PSNR drops to 27.9 and diffusion stops converging (Table 1).", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
      var ctr = makeCounters(g, [
        { x: 380, c: C.teal, label: "flicker (Open-Sora: 92.4)" },
        { x: 620, c: C.teal, label: "PSNR (Open-Sora: 28.5)" }
      ]);
      ctr.set(["85.5", "29.1"]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / (els.length + 2);
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.hide(clamp(e * 2.2 - 0.55, 0, 1));
        }
      };
    });

  /* ============ scene 3 — separated vs full 3D attention ============ */
  step("Image-style video models split attention: patches attend within a frame (2D) and across time (1D), but never both at once. The hand in frame i+1 cannot see the hand in frame i - information only trickles through background patches, so large motion turns into flicker. CogVideoX uses one full 3D attention: every patch of every frame attends to every other. Ablation: 2D+1D attention's loss spikes while full 3D stays flat (Figure 8b).",
    "Direct space-time links are what keep fast motion coherent.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 110, width: 400, height: 244, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 80, 138, "Separated 2D + 1D attention", { "font-size": 15, "font-weight": 700, fill: C.red }));
      els.push(S("rect", { x: 92, y: 158, width: 110, height: 76, rx: 5, fill: "#10161d", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 147, 252, "frame i", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("rect", { x: 318, y: 158, width: 110, height: 76, rx: 5, fill: "#10161d", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 373, 252, "frame i+1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("circle", { cx: 130, cy: 190, r: 9, fill: C.red, opacity: 0 }, g));
      els.push(S("circle", { cx: 360, cy: 190, r: 9, fill: C.red, opacity: 0 }, g));
      els.push(S("circle", { cx: 205, cy: 205, r: 4, fill: C.dim, opacity: 0 }, g));
      els.push(S("circle", { cx: 250, cy: 215, r: 4, fill: C.dim, opacity: 0 }, g));
      els.push(S("circle", { cx: 295, cy: 205, r: 4, fill: C.dim, opacity: 0 }, g));
      els.push.apply(els, ARW(g, 141, 193, 198, 205, C.red, true));
      els.push.apply(els, ARW(g, 210, 207, 243, 214, C.red, true));
      els.push.apply(els, ARW(g, 255, 214, 288, 207, C.red, true));
      els.push.apply(els, ARW(g, 300, 203, 349, 193, C.red, true));
      els.push(TX(g, 260, 290, "only indirect links via background", { "font-size": 13, fill: C.red, "text-anchor": "middle" }));
      els.push(TX(g, 260, 330, "large motion -> flicker", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      els.push(S("rect", { x: 500, y: 110, width: 400, height: 244, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 520, 138, "Full 3D attention (CogVideoX)", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(S("rect", { x: 532, y: 158, width: 110, height: 76, rx: 5, fill: "#10161d", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 587, 252, "frame i", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("rect", { x: 758, y: 158, width: 110, height: 76, rx: 5, fill: "#10161d", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 813, 252, "frame i+1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("circle", { cx: 570, cy: 190, r: 9, fill: C.teal, opacity: 0 }, g));
      els.push(S("circle", { cx: 800, cy: 190, r: 9, fill: C.teal, opacity: 0 }, g));
      els.push.apply(els, ARW(g, 582, 188, 786, 188, C.teal));
      els.push(TX(g, 690, 176, "direct", { "font-size": 12, fill: C.teal, "text-anchor": "middle" }));
      for (i = 0; i < 4; i++) {
        els.push.apply(els, ARW(g, 545 + i * 6, 216, 750 + i * 6, 226 - i * 2, C.dim, true));
      }
      els.push(TX(g, 700, 290, "every patch sees every frame", { "font-size": 13, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 700, 330, "loss stays flat, motion stays coherent", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      els.push(TX(g, 480, 404, "One attention window spans space AND time - text tokens join the same window.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 4 — expert AdaLN + 3D RoPE ============ */
  step("Inside each block, text and video tokens get their own AdaLN experts: separate scale, shift and gate parameters, so the short text stream cannot drown in video tokens. They then meet in the shared full-3D attention and feed-forward layers. Positions come from 3D RoPE: hidden channels split 3/8 frame, 3/8 height, 2/8 width. Expert AdaLN beats a parameter-matched MMDiT on FVD and CLIP4Clip.",
    "Separate normalization experts, shared attention.",
    function (g) {
      var els = [], i;
      for (i = 0; i < 7; i++) {
        els.push(S("rect", { x: 84 + i * 26, y: 130, width: 20, height: 14, rx: 3, fill: "#123529", stroke: C.teal, opacity: 0 }, g));
      }
      els.push(TX(g, 84, 124, "video tokens", { "font-size": 12, fill: C.teal }));
      for (i = 0; i < 4; i++) {
        els.push(S("rect", { x: 84 + i * 26, y: 178, width: 20, height: 14, rx: 3, fill: "#12233a", stroke: C.blue, opacity: 0 }, g));
      }
      els.push(TX(g, 84, 172, "text tokens", { "font-size": 12, fill: C.blue }));
      els.push.apply(els, ARW(g, 278, 137, 330, 190, C.teal, true));
      els.push.apply(els, ARW(g, 198, 185, 330, 205, C.blue, true));
      els.push(S("rect", { x: 340, y: 110, width: 300, height: 200, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 490, 138, "transformer block  x N", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(S("rect", { x: 360, y: 152, width: 124, height: 52, rx: 6, fill: "#10161d", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 422, 174, "AdaLN text", { "font-size": 13, fill: C.blue, "text-anchor": "middle" }));
      els.push(TX(g, 422, 192, "scale/shift/gate", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("rect", { x: 496, y: 152, width: 124, height: 52, rx: 6, fill: "#10161d", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 558, 174, "AdaLN video", { "font-size": 13, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 558, 192, "scale/shift/gate", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("rect", { x: 360, y: 222, width: 260, height: 44, rx: 6, fill: "#10161d", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 490, 249, "full 3D attention + FFN", { "font-size": 13, fill: C.orange, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 422, 206, 460, 220, C.dim, true));
      els.push.apply(els, ARW(g, 558, 206, 520, 220, C.dim, true));
      els.push(S("rect", { x: 690, y: 110, width: 210, height: 200, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 795, 138, "3D RoPE", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      var segs = [
        { w: 0.375, c: C.teal, lab: "3/8 frame" },
        { w: 0.375, c: C.blue, lab: "3/8 height" },
        { w: 0.25, c: C.orange, lab: "2/8 width" }
      ];
      var xx = 705;
      for (i = 0; i < segs.length; i++) {
        var sw = 180 * segs[i].w;
        els.push(S("rect", { x: xx, y: 170, width: sw - 3, height: 26, rx: 4, fill: segs[i].c, opacity: 0.85 }, g));
        els.push(TX(g, xx + sw / 2, 216, segs[i].lab, { "font-size": 11, fill: C.sub, "text-anchor": "middle" }));
        xx += sw;
      }
      els.push(TX(g, 795, 252, "hidden channels", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 795, 286, "rotate per axis", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 480, 404, "Experts keep the modalities apart; the shared attention lets them meet.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 5 — training stability ============ */
  step("Two recipes keep long-video training calm. Frame Pack mixes images and videos of many durations and resolutions in one batch - 144-frame 768x768, 72-frame 1080x768, 48-frame 768x960 - so memory stays flat and every clip is used. Explicit Uniform Sampling splits timesteps 1..T into n per-rank intervals; each data-parallel rank samples inside its own slice, removing the loss-curve spikes of random draws.",
    "Pack the batch, deal the timesteps.",
    function (g) {
      var els = [], i, j;
      els.push(TX(g, 80, 128, "Frame Pack: one batch, many durations", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var rows = [
        { lab: "images", w: 60, c: C.dim },
        { lab: "144 f @ 768x768", w: 300, c: C.teal },
        { lab: "72 f @ 1080x768", w: 220, c: C.blue },
        { lab: "48 f @ 768x960", w: 150, c: C.orange }
      ];
      for (i = 0; i < rows.length; i++) {
        els.push(S("rect", { x: 84, y: 146 + i * 34, width: rows[i].w, height: 22, rx: 4, fill: rows[i].c, opacity: 0.8 }, g));
        els.push(TX(g, 92 + rows[i].w, 162 + i * 34, rows[i].lab, { "font-size": 12, fill: C.sub }));
      }
      els.push(S("rect", { x: 76, y: 140, width: 320, height: 148, rx: 6, fill: "none", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 80, 312, "no padding waste, flat memory", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 500, 128, "Explicit Uniform Sampling", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var ax0 = 500, ax1 = 900;
      els.push(S("line", { x1: ax0, y1: 190, x2: ax1, y2: 190, stroke: C.line, opacity: 0 }, g));
      for (i = 0; i < 4; i++) {
        var x0 = ax0 + i * (ax1 - ax0) / 4;
        els.push(S("rect", { x: x0 + 2, y: 178, width: (ax1 - ax0) / 4 - 4, height: 24, rx: 4, fill: i % 2 ? "#12233a" : "#123529", stroke: i % 2 ? C.blue : C.teal, opacity: 0 }, g));
        els.push(TX(g, x0 + (ax1 - ax0) / 8, 222, "rank " + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle" }));
      }
      els.push(TX(g, ax0, 250, "t = 1", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, ax1, 250, "t = T", { "font-size": 12, fill: C.dim, "text-anchor": "end" }));
      els.push(TX(g, 500, 286, "each rank owns one T/n slice", { "font-size": 13, fill: C.dim }));
      var pts1 = "", pts2 = "";
      for (j = 0; j <= 40; j++) {
        var x = 500 + j * 10;
        var y1 = 340 + 24 * Math.exp(-j / 9) + (j % 3 === 0 ? -14 : 8) * Math.exp(-j / 20);
        var y2 = 340 + 24 * Math.exp(-j / 9);
        pts1 += (j ? " " : "") + x + "," + y1.toFixed(1);
        pts2 += (j ? " " : "") + x + "," + y2.toFixed(1);
      }
      els.push(S("polyline", { points: pts1, fill: "none", stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("polyline", { points: pts2, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      els.push(TX(g, 912, 362, "loss", { "font-size": 12, fill: C.dim, "text-anchor": "end" }));
      els.push(TX(g, 500, 384, "gray: random (spiky)   teal: uniform (smooth)", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 480, 416, "Resolution still climbs 256 -> 512 -> 768 px afterwards.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("The payoff: CogVideoX-5B wins human preference over Kling on all four evaluated aspects - total 2.74 vs 2.17 (Table 4) - and takes the best score on five of seven automatic benchmark metrics (Table 3), with GPT4o-MT 3.36 and Dynamic Quality 69.5. All of it from one open model generating 10-second, 16 fps, 768x1360 video without any cascade.",
    "Open, commercial-grade text-to-video.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 140, y: 108, width: 680, height: 64, rx: 8, fill: "#123529", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 480, 146, "One pass: 10 s  ·  16 fps  ·  768 x 1360  ·  no cascade", { "font-size": 19, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      var cards = [
        { x: 90, big: "2.74", small: "vs Kling 2.17", t: "human-eval total (Table 4)" },
        { x: 380, big: "5 / 7", small: "metrics best", t: "benchmark wins (Table 3)" },
        { x: 670, big: "3.36", small: "GPT4o-MT score", t: "top text alignment" }
      ];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        els.push(S("rect", { x: cd.x, y: 200, width: 200, height: 150, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, cd.x + 100, 268, cd.big, { "font-size": 40, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }));
        els.push(TX(g, cd.x + 100, 296, cd.small, { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
        els.push(TX(g, cd.x + 100, 328, cd.t, { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(TX(g, 250, 386, "wins sensory quality,", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 250, 404, "instruction following,", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 540, 386, "Dynamic Degree 62.22,", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 540, 404, "Multiple Objects 70.95", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 830, 386, "physics 0.667,", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 830, 404, "weakest aspect", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CogVideoX: 10-Second Videos, One Model", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yang et al. (ICLR 2025): compress video 8x8x4, then one expert transformer attends across every frame", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      return { g: g, build: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].build.update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capTx.textContent = STEPS[state.idx].caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }

    prevB.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    nextB.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    playB.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };

    state.raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();