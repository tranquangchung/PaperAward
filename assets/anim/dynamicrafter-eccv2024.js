/* DynamiCrafter (ECCV 2024) - 6-scene explainer animation. */
(function () {
  'use strict';
  var STEPS = [];
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#8b98a5"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var el = S('text', a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function A(el, a, b) { el._fa = a; el._fb = b; return el; }
  function fadeAll(list, t) {
    for (var i = 0; i < list.length; i++) {
      var o = ease(seg(t, list[i]._fa, list[i]._fb));
      list[i].setAttribute('opacity', o);
    }
  }
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function chrome(g, title, subtitle) {
    TX(g, 40, 54, title, { fill: C.ink, 'font-size': 28, 'font-weight': 800 });
    TX(g, 40, 84, subtitle, { fill: C.sub, 'font-size': 17 });
    S('line', { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, 'stroke-width': 1 }, g);
  }
  function box(g, x, y, w, h, fill, stroke) {
    return S('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: fill || '#1b2530', stroke: stroke || C.line }, g);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.gray, 'stroke-width': 2, 'marker-end': 'url(#pwaArrow)' }, g);
  }
  function defs(g) {
    var mk = S('marker', { id: 'pwaArrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, g);
    S('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: C.gray }, mk);
  }

  /* ---------- Scene 1: one photo, frozen ---------- */
  step(
    "DynamiCrafter asks a frozen video diffusion model to animate one photo: hand it the image plus a short prompt, get back a 16-frame clip.",
    "Task: image-to-video - animate one still photo; motion must appear without losing the photo's details.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "One photo, frozen", "Image-to-video generation: turn a single still into a short clip that follows a text prompt");
      var list = [];

      /* input image */
      var imgBox = A(box(g, 70, 170, 180, 135, '#131b24', C.line), 0.02, 0.14); list.push(imgBox);
      var sun = A(S('circle', { cx: 215, cy: 200, r: 13, fill: C.orange, opacity: 0 }, g), 0.05, 0.16); list.push(sun);
      var mtn = A(S('polygon', { points: "80,295 150,215 195,262 225,235 240,295", fill: '#31445a', opacity: 0 }, g), 0.06, 0.18); list.push(mtn);
      var ground = A(S('rect', { x: 71, y: 290, width: 178, height: 14, fill: '#1c2a38', opacity: 0 }, g), 0.06, 0.18); list.push(ground);
      var imgLbl = A(TX(g, 160, 330, "input still image", { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.08, 0.2); list.push(imgLbl);

      /* middle: noise + prompt */
      var midBox = A(box(g, 350, 200, 160, 75, '#141b23', C.dim), 0.2, 0.32);
      midBox.setAttribute('stroke-dasharray', '6 4'); list.push(midBox);
      var midT1 = A(TX(g, 430, 232, "16 frames of noise", { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.24, 0.36); list.push(midT1);
      var midT2 = A(TX(g, 430, 254, "+ text prompt", { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.26, 0.38); list.push(midT2);
      var a1 = A(arrow(g, 250, 237, 344, 237), 0.18, 0.3); list.push(a1);
      var a2 = A(arrow(g, 510, 237, 606, 237), 0.34, 0.44); list.push(a2);

      /* output film frames with drifting cloud */
      var frames = [], clouds = [];
      for (var i = 0; i < 3; i++) {
        var fx = 620 + i * 98;
        var fr = A(box(g, fx, 209, 88, 58, '#10161d', C.line), 0.38 + i * 0.05, 0.5 + i * 0.05); list.push(fr); frames.push(fr);
        var m = A(S('polygon', { points: (fx + 6) + ",261 " + (fx + 34) + ",225 " + (fx + 52) + ",247 " + (fx + 66) + ",233 " + (fx + 82) + ",261", fill: '#31445a', opacity: 0 }, g), 0.4 + i * 0.05, 0.52 + i * 0.05); list.push(m);
        var cl = S('ellipse', { cx: fx + 26, cy: 222, rx: 13, ry: 5, fill: '#46586b', opacity: 0 }, g); list.push(A(cl, 0.42 + i * 0.05, 0.54 + i * 0.05)); clouds.push({ el: cl, x0: fx + 26 });
      }
      var outLbl = A(TX(g, 758, 300, "output: 16-frame clip", { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.52, 0.64); list.push(outLbl);

      /* problem lines */
      var p1 = A(TX(g, 480, 390, "Text-to-video diffusion has strong motion priors - but it ignores the photo you give it.", { fill: C.sub, 'font-size': 18, 'text-anchor': 'middle', opacity: 0 }), 0.62, 0.78); list.push(p1);
      var p2 = A(TX(g, 480, 424, "Naive conditioning blurs the details or freezes the scene.", { fill: C.red, 'font-size': 18, 'text-anchor': 'middle', opacity: 0 }), 0.76, 0.92); list.push(p2);

      return {
        update: function (t) {
          fadeAll(list, t);
          for (var i = 0; i < clouds.length; i++) {
            var dx = 14 * ease(seg(t, 0.5 + i * 0.1, 1));
            clouds[i].el.setAttribute('cx', clouds[i].x0 + dx);
          }
        }
      };
    }
  );

  /* ---------- Scene 2: the image enters twice ---------- */
  step(
    "Stream 1 turns the image into text-aligned context tokens for dual cross-attention; stream 2 concatenates the image latents with each frame's noise (VDG).",
    "One photo, two jobs: context queries feed cross-attention; pixel latents ride along inside the noise.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "The image enters twice", "Dual-stream conditioning on top of a frozen VideoCrafter diffusion prior");
      var list = [];

      var imgBox = A(box(g, 60, 225, 110, 85, '#131b24', C.line), 0.02, 0.12); list.push(imgBox);
      var imgM = A(S('polygon', { points: "68,300 105,255 128,280 145,262 162,300", fill: '#31445a', opacity: 0 }, g), 0.04, 0.14); list.push(imgM);
      var imgL = A(TX(g, 115, 335, "input image", { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.06, 0.16); list.push(imgL);

      var s1 = A(TX(g, 230, 125, "STREAM 1 · understanding", { fill: C.blue, 'font-size': 14, 'font-weight': 700, opacity: 0 }), 0.1, 0.2); list.push(s1);
      var s2 = A(TX(g, 230, 325, "STREAM 2 · pixel guidance", { fill: C.orange, 'font-size': 14, 'font-weight': 700, opacity: 0 }), 0.44, 0.54); list.push(s2);

      var A1 = A(box(g, 230, 140, 170, 50), 0.12, 0.22); list.push(A1);
      var A1t = A(TX(g, 315, 170, "CLIP image encoder", { fill: C.ink, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.14, 0.24); list.push(A1t);
      var B1 = A(box(g, 460, 140, 210, 50, '#16202c', C.blue), 0.22, 0.32); list.push(B1);
      var B1t = A(TX(g, 565, 163, "learnable query", { fill: C.ink, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.24, 0.34); list.push(B1t);
      var B1t2 = A(TX(g, 565, 182, "transformer  P", { fill: C.ink, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.26, 0.36); list.push(B1t2);
      var C1 = A(box(g, 730, 140, 180, 50, '#16202c', C.blue), 0.32, 0.42); list.push(C1);
      var C1t = A(TX(g, 820, 163, "context tokens", { fill: C.ink, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.34, 0.44); list.push(C1t);
      var C1t2 = A(TX(g, 820, 182, "→ dual cross-attn", { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle', opacity: 0 }), 0.36, 0.46); list.push(C1t2);

      var D1 = A(box(g, 230, 340, 170, 50), 0.46, 0.56); list.push(D1);
      var D1t = A(TX(g, 315, 370, "image VAE latents", { fill: C.ink, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.48, 0.58); list.push(D1t);
      var E1 = A(box(g, 460, 340, 210, 50, '#241d14', C.orange), 0.56, 0.66); list.push(E1);
      var E1t = A(TX(g, 565, 363, "+ per-frame noise", { fill: C.ink, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.58, 0.68); list.push(E1t);
      var E1t2 = A(TX(g, 565, 382, "(VDG)", { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle', opacity: 0 }), 0.6, 0.7); list.push(E1t2);
      var F1 = A(box(g, 730, 340, 180, 50, '#241d14', C.orange), 0.66, 0.76); list.push(F1);
      var F1t = A(TX(g, 820, 363, "concatenated", { fill: C.ink, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.68, 0.78); list.push(F1t);
      var F1t2 = A(TX(g, 820, 382, "denoiser input", { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle', opacity: 0 }), 0.7, 0.8); list.push(F1t2);

      var ar = [
        A(arrow(g, 170, 250, 224, 172, C.blue), 0.1, 0.18),
        A(arrow(g, 170, 285, 224, 358, C.orange), 0.44, 0.52),
        A(arrow(g, 400, 165, 454, 165, C.blue), 0.2, 0.28),
        A(arrow(g, 670, 165, 724, 165, C.blue), 0.3, 0.38),
        A(arrow(g, 400, 365, 454, 365, C.orange), 0.54, 0.62),
        A(arrow(g, 670, 365, 724, 365, C.orange), 0.64, 0.72)
      ];
      for (var i = 0; i < ar.length; i++) list.push(ar[i]);

      var note = A(TX(g, 480, 455, "Training touches only P and the U-Net spatial layers - the video prior stays frozen.", { fill: C.sub, 'font-size': 16, 'text-anchor': 'middle', opacity: 0 }), 0.78, 0.92); list.push(note);

      return { update: function (t) { fadeAll(list, t); } };
    }
  );
  /* ---------- Scene 3: lambda decides which stream speaks ---------- */
  step(
    "Inside every spatial block, text and image attention are fused by a learned, tanh-gated per-layer weight: strong near the network's ends, weak in the middle.",
    "A tanh-gated per-layer lambda blends text & image attention: strong at both ends, weak in the middle.",
    function (svg) {
      var g = S('g', {}, svg);
      chrome(g, "Lambda decides which stream speaks", "Learnable, tanh-gated per-layer blend of text and image cross-attention");
      var list = [];

      var eq = A(TX(g, 480, 135, "F_out = softmax(Q·K_txtᵀ / √d)·V_txt  +  λ · softmax(Q·K_ctxᵀ / √d)·V_ctx", { fill: C.ink, 'font-size': 19, 'text-anchor': 'middle', opacity: 0 }), 0.02, 0.16); list.push(eq);

      var lam = [0.85, 0.65, 0.30, 0.12, 0.12, 0.30, 0.65, 0.85];
      var H = [153, 117, 54, 22, 22, 54, 117, 153];
      var bars = [];
      var base = S('line', { x1: 120, y1: 400, x2: 840, y2: 400, stroke: C.line, 'stroke-width': 1 }, g);
      list.push(A(base, 0.1, 0.2));
      for (var i = 0; i < 8; i++) {
        var bx = 140 + i * 90;
        var col = lam[i] > 0.4 ? C.orange : C.blue;
        var bar = S('rect', { x: bx, y: 400, width: 50, height: 0, rx: 4, fill: col, opacity: 0.9 }, g);
        list.push(A(bar, 0.14 + i * 0.05, 0.3 + i * 0.05));
        bars.push({ el: bar, h: H[i] });
        var lb = A(TX(g, bx + 25, 424, "layer " + (i + 1), { fill: C.dim, 'font-size': 12, 'text-anchor': 'middle', opacity: 0 }), 0.3 + i * 0.05, 0.44 + i * 0.05); list.push(lb);
      }

      var an1 = A(TX(g, 200, 205, "λ large · appearance & texture", { fill: C.orange, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.5, 0.64); list.push(an1);
      var an2 = A(TX(g, 480, 330, "λ small · shape & pose", { fill: C.blue, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.58, 0.72); list.push(an2);
      var note = A(TX(g, 480, 462, "λ is tanh-gated and learned per layer - nothing to tune by hand.", { fill: C.sub, 'font-size': 16, 'text-anchor': 'middle', opacity: 0 }), 0.74, 0.9); list.push(note);

      return {
        update: function (t) {
          fadeAll(list, t);
          for (var i = 0; i < bars.length; i++) {
            var p = ease(seg(t, 0.14 + i * 0.05, 0.34 + i * 0.05));
            bars[i].el.setAttribute('height', bars[i].h * p);
            bars[i].el.setAttribute('y', 400 - bars[i].h * p);
          }
        }
      };
    }
  );

  /* ---------- Scene 4: two fixes that make it stick ---------- */
  step(
    "Two design choices: conditioning on a random frame avoids the first-frame shortcut, and dual CFG scales image and text guidance independently.",
    "Random-frame conditioning + dual CFG: separate image/text scales keep identity and prompt alike.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "Two fixes that make it stick", "Random-frame conditioning and dual classifier-free guidance");
      var list = [];

      /* left panel */
      var lp = A(box(g, 60, 120, 400, 300, '#131a22'), 0.02, 0.14); list.push(lp);
      var lt = A(TX(g, 80, 152, "1 · random-frame condition", { fill: C.ink, 'font-size': 17, 'font-weight': 700, opacity: 0 }), 0.06, 0.18); list.push(lt);
      for (var i = 0; i < 16; i++) {
        var r = Math.floor(i / 8), c = i % 8;
        var sq = S('rect', { x: 88 + c * 44, y: 180 + r * 44, width: 34, height: 34, rx: 5, fill: (i === 11 ? C.teal : '#232f3b'), stroke: (i === 11 ? C.teal : C.line), opacity: 0 }, g);
        list.push(A(sq, 0.1 + i * 0.02, 0.22 + i * 0.02));
      }
      var lt1 = A(TX(g, 260, 300, "Condition on a random frame,", { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.42, 0.54); list.push(lt1);
      var lt2 = A(TX(g, 260, 322, "not always the first one", { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.46, 0.58); list.push(lt2);
      var lt3 = A(TX(g, 260, 356, "first-frame-only learns a shortcut:", { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.56, 0.68); list.push(lt3);
      var lt4 = A(TX(g, 260, 384, "FVD 309  vs  235  (MSR-VTT)", { fill: C.red, 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.64, 0.76); list.push(lt4);

      /* right panel */
      var rp = A(box(g, 500, 120, 420, 300, '#131a22'), 0.1, 0.22); list.push(rp);
      var rt = A(TX(g, 520, 152, "2 · dual classifier-free guidance", { fill: C.ink, 'font-size': 17, 'font-weight': 700, opacity: 0 }), 0.14, 0.26); list.push(rt);
      var e0 = A(TX(g, 520, 205, "ε̂ = ε(z, ∅, ∅)", { fill: C.ink, 'font-size': 14, opacity: 0 }), 0.24, 0.36); list.push(e0);
      var e1 = A(TX(g, 520, 233, "     + s_img · (ε(z, c_img, ∅) − ε(z, ∅, ∅))", { fill: C.ink, 'font-size': 14, opacity: 0 }), 0.32, 0.44); list.push(e1);
      var e2 = A(TX(g, 520, 261, "     + s_txt · (ε(z, c_img, c_txt)", { fill: C.ink, 'font-size': 14, opacity: 0 }), 0.4, 0.52); list.push(e2);
      var e3 = A(TX(g, 520, 283, "                − ε(z, c_img, ∅))", { fill: C.ink, 'font-size': 14, opacity: 0 }), 0.44, 0.56); list.push(e3);
      var rn1 = A(TX(g, 520, 330, "two knobs: s_img keeps the identity,", { fill: C.sub, 'font-size': 15, opacity: 0 }), 0.58, 0.7); list.push(rn1);
      var rn2 = A(TX(g, 520, 354, "s_txt keeps prompt adherence.", { fill: C.sub, 'font-size': 15, opacity: 0 }), 0.64, 0.76); list.push(rn2);

      var take = A(TX(g, 480, 458, "Identity kept AND prompt obeyed - from one frozen prior.", { fill: C.teal, 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.78, 0.92); list.push(take);

      return { update: function (t) { fadeAll(list, t); } };
    }
  );
  /* ---------- Scene 5: fixing the training data ---------- */
  step(
    "The recipe matters as much as the architecture: GPT-4 filters WebVid-10M for motion and quality, then re-annotates the survivors into DynamiCrafterDCP.",
    "GPT-4 filters and re-annotates WebVid-10M down to ~2.6M motion-rich pairs (DynamiCrafterDCP).",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "Fixing the training data", "GPT-4 filters and re-annotates WebVid-10M into DynamiCrafterDCP");
      var list = [];

      var a1 = A(box(g, 80, 170, 230, 80), 0.02, 0.14); list.push(a1);
      var a1t = A(TX(g, 195, 203, "WebVid-10M", { fill: C.ink, 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.04, 0.16); list.push(a1t);
      var a1t2 = A(TX(g, 195, 228, "raw noisy pairs", { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.06, 0.18); list.push(a1t2);

      var b1 = A(box(g, 390, 170, 200, 80, '#16202c', C.blue), 0.2, 0.32); list.push(b1);
      var b1t = A(TX(g, 490, 203, "GPT-4 filter", { fill: C.ink, 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.22, 0.34); list.push(b1t);
      var b1t2 = A(TX(g, 490, 228, "quality & motion", { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.24, 0.36); list.push(b1t2);

      var c1 = A(box(g, 670, 170, 190, 80, '#16202c', C.blue), 0.38, 0.5); list.push(c1);
      var c1t = A(TX(g, 765, 203, "GPT-4 re-caption", { fill: C.ink, 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.4, 0.52); list.push(c1t);
      var c1t2 = A(TX(g, 765, 228, "clean prompts", { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.42, 0.54); list.push(c1t2);

      var ar1 = A(arrow(g, 310, 210, 384, 210), 0.16, 0.26); list.push(ar1);
      var ar2 = A(arrow(g, 590, 210, 664, 210), 0.34, 0.44); list.push(ar2);
      var ar3 = A(arrow(g, 765, 250, 620, 322), 0.52, 0.62); list.push(ar3);

      var d1 = A(box(g, 370, 322, 250, 80, '#12271f', C.teal), 0.56, 0.68); list.push(d1);
      var d1t = A(TX(g, 495, 355, "≈ 2.6M clean pairs", { fill: C.teal, 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', opacity: 0 }), 0.58, 0.7); list.push(d1t);
      var d1t2 = A(TX(g, 495, 380, "16 frames · 256×256", { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.62, 0.74); list.push(d1t2);

      var cats = A(TX(g, 480, 445, "categories: human · animal · nature · machine · others · none", { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.72, 0.84); list.push(cats);
      var stat = A(TX(g, 480, 473, "CLIP-SIM on hard human-motion cases:  0.17 → 0.19", { fill: C.teal, 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.82, 0.94); list.push(stat);

      return { update: function (t) { fadeAll(list, t); } };
    }
  );

  /* ---------- Scene 6: headline results ---------- */
  step(
    "Zero-shot on both benchmarks: FVD 234.66 on MSR-VTT beats every baseline, and 49 users pick DynamiCrafter's motion quality most often.",
    "Zero-shot MSR-VTT: FVD 234.66 vs 289.10 (I2VGen-XL); users prefer its motion quality 38.8% of the time.",
    function (svg) {
      var g = S('g', {}, svg);
      chrome(g, "Results: best zero-shot image-to-video", "MSR-VTT (Table 1) and a 49-participant user study (Table 2)");
      var list = [];
      var baseY = 430, bars = [];

      /* left: FVD */
      var t1 = A(TX(g, 228, 140, "FVD ↓  (lower is better)", { fill: C.ink, 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.02, 0.12); list.push(t1);
      var fvd = [
        { v: 377.29, n: "VideoComposer", col: C.gray },
        { v: 289.10, n: "I2VGen-XL", col: C.gray },
        { v: 234.66, n: "Ours", col: C.teal }
      ];
      list.push(A(S('line', { x1: 55, y1: baseY, x2: 420, y2: baseY, stroke: C.line, 'stroke-width': 1 }, g), 0.06, 0.16));
      for (var i = 0; i < 3; i++) {
        var bx = 80 + i * 110, h = fvd[i].v / 400 * 250;
        var bar = S('rect', { x: bx, y: baseY, width: 76, height: 0, rx: 4, fill: fvd[i].col, opacity: 0.9 }, g);
        list.push(A(bar, 0.08 + i * 0.06, 0.22 + i * 0.06));
        bars.push({ el: bar, h: h });
        var vl = A(TX(g, bx + 38, baseY - h - 8, String(fvd[i].v), { fill: fvd[i].col, 'font-size': 13, 'text-anchor': 'middle', opacity: 0 }), 0.2 + i * 0.06, 0.34 + i * 0.06); list.push(vl);
        var nl = A(TX(g, bx + 38, 452, fvd[i].n, { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle', opacity: 0 }), 0.22 + i * 0.06, 0.36 + i * 0.06); list.push(nl);
      }

      /* right: user study */
      var t2 = A(TX(g, 686, 140, "Motion quality · preferred %", { fill: C.ink, 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.1, 0.2); list.push(t2);
      var use = [
        { v: 28.60, n: "Pika", col: C.gray },
        { v: 22.91, n: "Gen-2", col: C.gray },
        { v: 2.09, n: "V.Comp", col: C.gray },
        { v: 7.56, n: "I2VGen", col: C.gray },
        { v: 38.84, n: "Ours", col: C.teal }
      ];
      list.push(A(S('line', { x1: 495, y1: baseY, x2: 905, y2: baseY, stroke: C.line, 'stroke-width': 1 }, g), 0.14, 0.24));
      for (var j = 0; j < 5; j++) {
        var cx = 510 + j * 76, ch = use[j].v / 40 * 250;
        var cbar = S('rect', { x: cx, y: baseY, width: 56, height: 0, rx: 4, fill: use[j].col, opacity: 0.9 }, g);
        list.push(A(cbar, 0.16 + j * 0.05, 0.3 + j * 0.05));
        bars.push({ el: cbar, h: ch });
        var cvl = A(TX(g, cx + 28, baseY - ch - 8, use[j].v.toFixed(2), { fill: use[j].col, 'font-size': 12, 'text-anchor': 'middle', opacity: 0 }), 0.28 + j * 0.05, 0.42 + j * 0.05); list.push(cvl);
        var cnl = A(TX(g, cx + 28, 452, use[j].n, { fill: C.sub, 'font-size': 12, 'text-anchor': 'middle', opacity: 0 }), 0.3 + j * 0.05, 0.44 + j * 0.05); list.push(cnl);
      }

      var note = A(TX(g, 480, 480, "Also best PIC (0.5803 on UCF & MSR-VTT) - zero-shot, no fine-tuning.", { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.72, 0.86); list.push(note);

      return {
        update: function (t) {
          fadeAll(list, t);
          for (var i = 0; i < bars.length; i++) {
            var idx = i < 3 ? i : (i - 3);
            var p = ease(seg(t, (i < 3 ? 0.08 + i * 0.06 : 0.16 + idx * 0.05), (i < 3 ? 0.28 + i * 0.06 : 0.36 + idx * 0.05)));
            bars[i].el.setAttribute('height', bars[i].h * p);
            bars[i].el.setAttribute('y', baseY - bars[i].h * p);
          }
        }
      };
    }
  );
  function mount(el) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.background = C.bg;
    svg.style.display = "block";
    var cap = document.createElement("div");
    cap.style.cssText = "font-size:16px;color:" + C.ink + ";margin-top:10px;min-height:44px;";
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:10px;margin-top:10px;";
    var btnCss = "min-width:44px;min-height:44px;border:none;border-radius:8px;font-size:15px;font-weight:700;cursor:pointer;";
    var prev = document.createElement("button");
    prev.textContent = "Prev";
    prev.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    var play = document.createElement("button");
    play.textContent = "Play";
    play.style.cssText = btnCss + "background:#2dd4bf;color:#04231c;";
    var next = document.createElement("button");
    next.textContent = "Next";
    next.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    ctl.appendChild(prev); ctl.appendChild(play); ctl.appendChild(next);
    el.appendChild(svg); el.appendChild(cap); el.appendChild(ctl);

    var DUR = 2600, HOLD = 500;
    var idx = 0, t = 0, playing = false, raf = 0, last = 0, holdUntil = 0;
    var params = new URLSearchParams(window.location.search);
    var sp = parseInt(params.get("step"), 10);
    if (!isNaN(sp) && sp >= 0 && sp < STEPS.length) { idx = sp; t = 1; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) t = 1;

    var cur = null;
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      cur = STEPS[idx].build(svg);
      var ft = S('text', { x: 40, y: 522, fill: C.dim, 'font-size': 16 }, svg);
      ft.textContent = STEPS[idx].footer;
      cap.textContent = STEPS[idx].caption;
      if (cur && cur.update) cur.update(t);
      play.textContent = playing ? "Pause" : "Play";
    }
    function tick(now) {
      if (!last) last = now;
      var dt = now - last; last = now;
      if (playing) {
        if (holdUntil) {
          if (now >= holdUntil) {
            holdUntil = 0;
            if (idx < STEPS.length - 1) { idx++; t = 0; playing = true; draw(); }
            else { playing = false; draw(); }
          }
        } else {
          t += dt / DUR;
          if (t >= 1) { t = 1; holdUntil = now + HOLD; }
          if (cur && cur.update) cur.update(t);
          if (t >= 1 && !holdUntil) play.textContent = "Play";
        }
      }
      raf = requestAnimationFrame(tick);
    }
    function go(i) {
      idx = (i + STEPS.length) % STEPS.length;
      t = reduced ? 1 : 0;
      holdUntil = 0;
      draw();
    }
    function onPrev() { go(idx - 1); }
    function onNext() { go(idx + 1); }
    function onPlay() {
      if (playing) { playing = false; holdUntil = 0; play.textContent = "Play"; return; }
      if (t >= 1) t = 0;
      playing = true; last = 0;
      play.textContent = "Pause";
    }
    prev.addEventListener("click", onPrev);
    next.addEventListener("click", onNext);
    play.addEventListener("click", onPlay);
    draw();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      prev.removeEventListener("click", onPrev);
      next.removeEventListener("click", onNext);
      play.removeEventListener("click", onPlay);
    };
  }
  window.PaperAnim = { mount: mount };
})();