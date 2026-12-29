(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(x, y, txt, attrs, parent) {
    const n = el("text", Object.assign({ x: x, y: y }, attrs), parent);
    n.textContent = txt;
    return n;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp01((t - a) / (b - a))); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44", ink: "#e8eefc", dim: "#93a3c0",
    line: "#33415e", blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };
  function fade(g, t, a, b) {
    const o = seg(t, a, b);
    g.setAttribute("opacity", o);
    return o;
  }
  function arrow(x1, y1, x2, y2, col, parent) {
    el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, parent);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang - 0.45), y2: y2 - 8 * Math.sin(ang - 0.45), stroke: col, "stroke-width": 2 }, parent);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang + 0.45), y2: y2 - 8 * Math.sin(ang + 0.45), stroke: col, "stroke-width": 2 }, parent);
  }
  function banner(root, txt1, txt2, col, y) {
    const yy = y === undefined ? 400 : y;
    const g = el("g", { opacity: 0 }, root);
    el("rect", { x: 60, y: yy, width: 840, height: 56, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
    TX(480, yy + 24, txt1, { fill: col, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, g);
    TX(480, yy + 44, txt2, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    return g;
  }
  function panel(g, x, y, w, h, stroke) {
    return el("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.panel, stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  function box(g, x, y, w, h, txt, col, fs) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: col, "stroke-width": 1.3 }, g);
    TX(x + w / 2, y + h / 2 + (fs || 13) * 0.35, txt, { fill: col, "font-size": fs || 13, "font-weight": 700, "text-anchor": "middle" }, g);
  }
  function picGlyph(g, x, y, w, h) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: C.line }, g);
    el("circle", { cx: x + w * 0.3, cy: y + h * 0.32, r: Math.min(w, h) * 0.13, fill: C.amber, opacity: 0.85 }, g);
    el("path", { d: "M" + (x + 6) + " " + (y + h - 6) + " L" + (x + w * 0.42) + " " + (y + h * 0.5) + " L" + (x + w * 0.66) + " " + (y + h * 0.78) + " L" + (x + w * 0.8) + " " + (y + h * 0.62) + " L" + (x + w - 6) + " " + (y + h - 6) + " Z", fill: C.teal, opacity: 0.7 }, g);
  }
  function vbar(g, cx, baseY, h, col, vtxt) {
    const bg = el("g", { opacity: 0 }, g);
    const r = el("rect", { x: cx - 34, y: baseY, width: 68, height: 0, rx: 4, fill: col, opacity: 0.92 }, bg);
    const vt = TX(cx, baseY - 8, vtxt, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, bg);
    return {
      g: bg, h: h, baseY: baseY,
      set: function (s) {
        r.setAttribute("y", baseY - h * s);
        r.setAttribute("height", Math.max(0.01, h * s));
        vt.setAttribute("y", baseY - h * s - 8);
        vt.setAttribute("opacity", s);
      }
    };
  }
  function grow(bar, t, a, b) {
    bar.g.setAttribute("opacity", 1);
    bar.set(seg(t, a, b));
  }

  // two-line box (SVG text does not wrap)
  function box2(g, x, y, w, h, l1, l2, col, fs) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: col, "stroke-width": 1.3 }, g);
    const f = fs || 12;
    TX(x + w / 2, y + h / 2 - 2, l1, { fill: col, "font-size": f, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(x + w / 2, y + h / 2 + 16, l2, { fill: C.dim, "font-size": f - 1, "text-anchor": "middle" }, g);
  }
  // ---- Scene 1: two-stage pipeline overview ----
  function build1(root) {
    const enc = el("g", { opacity: 0 }, root);
    box2(enc, 40, 150, 150, 64, "3D asset", "points + views", C.amber, 13);
    arrow(190, 182, 250, 182, C.blue, enc);
    box2(enc, 250, 150, 190, 64, "point transformer", "encoder", C.blue, 13);
    arrow(440, 182, 500, 182, C.blue, enc);
    box2(enc, 500, 150, 130, 64, "1024 latents", "(tanh)", C.violet, 13);
    arrow(630, 182, 690, 182, C.green, enc);
    box2(enc, 690, 150, 230, 64, "MLP weight generator", "-> NeRF / implicit SDF", C.green, 13);
    TX(480, 132, "Stage 1: learn an encoder that maps any asset to a compact latent", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, enc);
    // second row: stage 2
    const gen = el("g", { opacity: 0 }, root);
    box2(gen, 40, 300, 150, 64, "text or image", "conditioning", C.teal, 13);
    arrow(190, 332, 250, 332, C.teal, gen);
    box2(gen, 250, 300, 190, 64, "latent diffusion", "x0-prediction", C.violet, 13);
    arrow(440, 332, 500, 332, C.violet, gen);
    box2(gen, 500, 300, 130, 64, "sampled", "latents", C.violet, 13);
    arrow(630, 332, 690, 332, C.green, gen);
    box2(gen, 690, 300, 230, 64, "MLP weights -> 3D asset", "marching-cubes mesh", C.green, 13);
    TX(480, 282, "Stage 2: train a latent diffusion model over those latents", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, gen);
    const bn = banner(root, "One latent space serves both stages", "Encoder compresses assets; diffusion generates in the same space", C.amber, 408);
    return {
      update: function (tt) {
        fade(enc, tt, 0.05, 0.3);
        fade(gen, tt, 0.45, 0.72);
        fade(bn, tt, 0.72, 0.95);
      }
    };
  }

  // ---- Scene 2: encoder internals ----
  function build2(root) {
    // point cloud glyph
    const pts = el("g", { opacity: 0 }, root);
    panel(pts, 40, 130, 180, 130, C.line);
    let seed = 7;
    const rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 90; i++) {
      const a = rnd() * Math.PI * 2, r = 40 * Math.sqrt(rnd());
      el("circle", { cx: 130 + r * Math.cos(a), cy: 195 + r * Math.sin(a) * 0.8, r: 2.2, fill: C.amber, opacity: 0.85 }, pts);
    }
    TX(130, 118, "16,384 surface points", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, pts);
    TX(130, 282, "PointConv: 16k -> 1k tokens", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, pts);
    // multi-view images
    const vws = el("g", { opacity: 0 }, root);
    for (let i = 0; i < 3; i++) picGlyph(vws, 260 + i * 62, 140, 52, 52);
    TX(352, 118, "20 views, 256 x 256", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, vws);
    TX(352, 226, "8x8 patches -> 20,480 vectors", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, vws);
    // transformer core
    arrow(220, 195, 470, 195, C.blue, vws);
    const core = el("g", { opacity: 0 }, root);
    panel(core, 470, 130, 200, 150, C.blue);
    box(core, 490, 150, 160, 40, "cross-attention", C.blue, 13);
    box(core, 490, 205, 160, 40, "6-layer MLP (shared tail)", C.blue, 11);
    // latents out
    const out = el("g", { opacity: 0 }, root);
    arrow(670, 205, 730, 205, C.violet, out);
    for (let i = 0; i < 8; i++) el("rect", { x: 730 + (i % 4) * 42, y: 160 + Math.floor(i / 4) * 56, width: 34, height: 44, rx: 5, fill: C.panel2, stroke: C.violet, "stroke-width": 1.3 }, out);
    TX(814, 148, "1K latents", { fill: C.violet, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, out);
    TX(814, 296, "each 256-d, tanh-clamped", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, out);
    const bn = banner(root, "Both branches feed one transformer", "Geometry and appearance are fused into 1024 tokens of shape", C.blue, 388);
    return {
      update: function (tt) {
        fade(pts, tt, 0.05, 0.25);
        fade(vws, tt, 0.3, 0.5);
        fade(core, tt, 0.45, 0.65);
        fade(out, tt, 0.62, 0.82);
        fade(bn, tt, 0.8, 0.97);
      }
    };
  }

  // ---- Scene 3: three training stages, Table 1 PSNR ----
  function build3(root) {
    const baseY = 420, maxH = 200;
    const sc = function (v) { return maxH * (v - 20) / 20; }; // 20..40 PSNR -> height
    const hN1 = vbar(root, 140, baseY, sc(33.2), C.blue, "33.2");
    const hN2 = vbar(root, 240, baseY, sc(34.5), C.blue, "34.5");
    const hN3 = vbar(root, 340, baseY, sc(32.9), C.dim, "32.9");
    const hN4 = vbar(root, 440, baseY, sc(35.4), C.green, "35.4");
    const hS2 = vbar(root, 620, baseY, sc(23.9), C.amber, "23.9");
    const hS3 = vbar(root, 720, baseY, sc(31.3), C.green, "31.3");
    el("line", { x1: 80, y1: baseY, x2: 880, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, root);
    const lab = el("g", { opacity: 0 }, root);
    TX(140, 444, "pre-train 300K", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, lab);
    TX(240, 444, "pre-train 600K", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, lab);
    TX(340, 444, "distill", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, lab);
    TX(440, 444, "fine-tune", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, lab);
    TX(620, 444, "distill", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, lab);
    TX(720, 444, "fine-tune", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, lab);
    TX(290, 118, "NeRF PSNR (dB)", { fill: C.blue, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, lab);
    TX(670, 118, "STF PSNR (dB)", { fill: C.amber, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, lab);
    el("line", { x1: 520, y1: 120, x2: 520, y2: baseY, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 4" }, lab);
    TX(480, 480, "Table 1 of the paper: STF exists only from the distillation stage onward (dashes before it)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, lab);
    return {
      update: function (tt) {
        fade(lab, tt, 0.02, 0.18);
        grow(hN1, tt, 0.08, 0.2);
        grow(hN2, tt, 0.16, 0.28);
        grow(hN3, tt, 0.3, 0.42);
        grow(hN4, tt, 0.38, 0.5);
        grow(hS2, tt, 0.55, 0.67);
        grow(hS3, tt, 0.65, 0.77);
      }
    };
  }  // ---- Scene 4: one latent, two renderings ----
  function build4(root) {
    const lat = el("g", { opacity: 0 }, root);
    for (let i = 0; i < 6; i++) el("rect", { x: 60 + i * 24, y: 200, width: 18, height: 60, rx: 4, fill: C.panel2, stroke: C.violet, "stroke-width": 1.2 }, lat);
    TX(130, 182, "1024 latents", { fill: C.violet, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, lat);
    const mlp = el("g", { opacity: 0 }, root);
    arrow(210, 230, 290, 230, C.green, mlp);
    box2(mlp, 290, 195, 150, 70, "shared 6-layer MLP", "4 matrices, 256x256", C.green, 12);
    // NeRF branch
    const nb = el("g", { opacity: 0 }, root);
    arrow(440, 215, 520, 160, C.blue, nb);
    box2(nb, 520, 120, 170, 60, "NeRF head", "density + RGB", C.blue, 13);
    arrow(690, 150, 760, 150, C.blue, nb);
    box2(nb, 760, 120, 160, 60, "volume rendering", "-> image", C.blue, 13);
    // STF branch
    const sb = el("g", { opacity: 0 }, root);
    arrow(440, 245, 520, 310, C.amber, sb);
    box2(sb, 520, 280, 170, 60, "STF head", "SDF + texture", C.amber, 13);
    arrow(690, 310, 760, 310, C.amber, sb);
    box2(sb, 760, 280, 160, 60, "marching cubes", "-> textured mesh", C.amber, 13);
    const bn = banner(root, "NeRF for images, SDF for geometry", "Same latents; the SDF output is directly convertible to a mesh", C.green, 408);
    return {
      update: function (tt) {
        fade(lat, tt, 0.05, 0.22);
        fade(mlp, tt, 0.25, 0.42);
        fade(nb, tt, 0.45, 0.65);
        fade(sb, tt, 0.6, 0.8);
        fade(bn, tt, 0.8, 0.97);
      }
    };
  }

  // ---- Scene 5: latent diffusion from text ----
  function build5(root) {
    const cond = el("g", { opacity: 0 }, root);
    box2(cond, 40, 150, 170, 56, '"a green coffee mug"', "CLIP text token", C.teal, 11);
    box2(cond, 40, 250, 170, 56, "reference image", "256 CLIP tokens", C.teal, 11);
    arrow(210, 178, 300, 210, C.teal, cond);
    arrow(210, 278, 300, 250, C.teal, cond);
    // noise -> denoise loop
    const diff = el("g", { opacity: 0 }, root);
    panel(diff, 300, 140, 300, 180, C.violet);
    TX(450, 168, "latent diffusion transformer", { fill: C.violet, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, diff);
    TX(450, 192, "1024 tokens x 1024 channels, x0-prediction", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, diff);
    TX(450, 224, "alpha-bar(t) = e^(-12t)", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, diff);
    TX(450, 254, "classifier-free guidance, scale 20", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, diff);
    TX(450, 292, "10% of conditions dropped in training", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, diff);
    arrow(600, 230, 680, 230, C.violet, diff);
    const out = el("g", { opacity: 0 }, root);
    box2(out, 680, 180, 240, 100, "sampled latents", "-> MLP weights -> 3D asset", C.green, 13);
    // noise speckle animation
    const spk = el("g", { opacity: 0 }, root);
    let sd = 11;
    const rr = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 40; i++) el("circle", { cx: 316 + rr() * 268, cy: 300 + rr() * 12, r: 1.6, fill: C.dim }, spk);
    TX(450, 340, "start: pure noise in latent space", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, spk);
    const bn = banner(root, "Diffusion never touches pixels", "It only invents encoder latents; the encoder's decoder does the rest", C.violet, 408);
    return {
      update: function (tt) {
        fade(cond, tt, 0.05, 0.25);
        fade(diff, tt, 0.28, 0.5);
        fade(spk, tt, 0.5, 0.62);
        fade(out, tt, 0.62, 0.82);
        fade(bn, tt, 0.8, 0.97);
      }
    };
  }

  // ---- Scene 6 (headline): quality vs cost, Table 2 ----
  function build6(root) {
    const baseY = 356, maxH = 190;
    const sc = function (v) { return maxH * (v - 30) / 50; }; // 30..80 R-precision
    // Point-E text 33.6, Shap-E text 37.8
    const p1 = vbar(root, 150, baseY, sc(33.6), C.dim, "33.6");
    const s1 = vbar(root, 235, baseY, sc(37.8), C.blue, "37.8");
    // Point-E 300M img 40.3, Shap-E img 41.1
    const p2 = vbar(root, 380, baseY, sc(40.3), C.dim, "40.3");
    const s2 = vbar(root, 480, baseY, sc(41.1), C.blue, "41.1");
    // DreamFusion 75.1
    const d1 = vbar(root, 640, baseY, sc(75.1), C.amber, "75.1");
    el("line", { x1: 80, y1: baseY, x2: 880, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, root);
    const lab = el("g", { opacity: 0 }, root);
    TX(192, 380, "Point-E text", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, lab);
    TX(277, 380, "Shap-E text", { fill: C.blue, "font-size": 12, "text-anchor": "middle" }, lab);
    TX(380, 380, "Point-E image", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, lab);
    TX(480, 380, "Shap-E image", { fill: C.blue, "font-size": 12, "text-anchor": "middle" }, lab);
    TX(640, 380, "DreamFusion", { fill: C.amber, "font-size": 12, "text-anchor": "middle" }, lab);
    TX(480, 410, "CLIP R-Precision @30K (Table 2). Latency: 13 vs 25 V100-s (text); 1.0 vs 1.2 V100-min (image); DreamFusion ~12 V100-hr.", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, lab);
    const bn = banner(root, "13 seconds on one V100", "Shap-E matches Point-E quality faster; per-asset optimization stays the quality leader", C.green, 430);
    return {
      update: function (tt) {
        fade(lab, tt, 0.05, 0.2);
        grow(p1, tt, 0.1, 0.24);
        grow(s1, tt, 0.22, 0.36);
        grow(p2, tt, 0.38, 0.52);
        grow(s2, tt, 0.5, 0.64);
        grow(d1, tt, 0.66, 0.8);
        fade(bn, tt, 0.8, 0.95);
      }
    };
  }

  var STEPS = [
    {
      build: build1,
      title: "Shap-E: Two Networks, One Latent Space",
      subtitle: "An encoder turns assets into latents; a diffusion model generates new ones from text or images",
      footer: "Shap-E - Generating 3D Objects Conditioned on Text and Images (arXiv 2305.02463, OpenAI)",
      caption: "Stage 1 trains a point transformer encoder plus an MLP weight generator over 3D assets; stage 2 trains a latent diffusion model that samples new latents, so generation reuses the same decoder the encoder was trained with."
    },
    {
      build: build2,
      title: "Inside the Encoder",
      subtitle: "Geometry branch: 16,384 points. Appearance branch: 20 rendered views. Fused by cross-attention.",
      footer: "Source: Sec. 3.1 of the paper (encoder architecture)",
      caption: "Points are compressed by PointConv from 16k to 1k tokens; images become 20,480 patch vectors; a transformer with a shared final MLP fuses both into 1024 tanh-clamped latent vectors that feed the MLP weight generator."
    },
    {
      build: build3,
      title: "Three Training Stages Build the Decoder",
      subtitle: "NeRF pre-training, joint distillation of implicit + explicit fields, then fine-tuning at 32-bit",
      footer: "Source: Table 1 of the paper (reconstruction quality, PSNR)",
      caption: "NeRF quality rises from 33.2 to 34.5 dB with more pre-training, dips to 32.9 during joint distillation, then recovers to 35.4 after fine-tuning; the textured SDF field (STF), which only exists from distillation onward, climbs from 23.9 to 31.3."
    },
    {
      build: build4,
      title: "One Latent, Two Renderings",
      subtitle: "The same MLP weights are read by a NeRF head (images) or an SDF head (marching-cubes meshes)",
      footer: "Source: Sec. 3.2 of the paper (implicit representations)",
      caption: "Training both heads on the same MLP lets one INR be rendered as an image through NeRF or imported as a textured mesh via marching cubes - the paper's stated motivation for representing both simultaneously."
    },
    {
      build: build5,
      title: "Latent Diffusion: Text or Image to 3D",
      subtitle: "A transformer denoises 1024 latent tokens, conditioned on one CLIP text token or 256 image tokens",
      footer: "Source: Sec. 3.3 of the paper (generation model)",
      caption: "With x0-prediction, a Gaussian schedule alpha-bar(t) = e^(-12t), and classifier-free guidance at scale 20, the model invents only latents - rendering to pixels or meshes is left to the encoder's trained decoder."
    },
    {
      build: build6,
      title: "Headline: Text-to-3D in 13 Seconds",
      subtitle: "Table 2: Shap-E matches or beats Point-E on CLIP R-Precision while sampling ~2x faster",
      footer: "Source: Table 2 and Fig. 1 of the paper (generation quality vs. latency on one V100)",
      caption: "Shap-E reaches 37.8/40.9 R-Precision from text in ~13 V100-seconds vs Point-E's 33.6/35.5 in ~25 seconds; per-asset optimization like DreamFusion still wins on fidelity (75.1) but costs ~12 V100-hours per asset."
    }
  ];  function mount(host) {
    if (host._pwaDestroy) host._pwaDestroy();
    const W = 960, H = 540;
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    host.appendChild(svg);
    el("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);
    const titleTx = TX(40, 54, "", { fill: C.ink, "font-size": 24, "font-weight": 800 }, svg);
    const subTx = TX(40, 84, "", { fill: C.dim, "font-size": 15 }, svg);
    const sceneRoot = el("g", {}, svg);
    el("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    const footTx = TX(40, 522, "", { fill: C.dim, "font-size": 15 }, svg);
    const scenes = STEPS.map(function (s) {
      const g = el("g", { display: "none" }, sceneRoot);
      const api = s.build(g);
      return { g: g, api: api, step: s };
    });
    let cur = -1, playing = true, t0 = null, raf = null;
    const DUR = 2600, HOLD = 500;
    function show(i) {
      if (i === cur) return;
      if (cur >= 0) scenes[cur].g.setAttribute("display", "none");
      cur = i;
      scenes[cur].g.setAttribute("display", null);
      scenes[cur].api.update(0);
      titleTx.textContent = scenes[cur].step.title;
      subTx.textContent = scenes[cur].step.subtitle;
      footTx.textContent = scenes[cur].step.footer;
      t0 = null;
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      const el0 = ts - t0;
      const total = DUR + HOLD;
      const t = playing ? Math.min(el0 / DUR, 1) : 1;
      scenes[cur].api.update(t);
      if (el0 >= total && playing) { show((cur + 1) % STEPS.length); }
      raf = requestAnimationFrame(frame);
    }
    function startLoop() { if (raf === null) raf = requestAnimationFrame(frame); }
    function stopLoop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    const ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    const prevB = document.createElement("button");
    prevB.className = "pwa-nav"; prevB.textContent = "\u25C0 Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next \u25B6";
    const ind = document.createElement("span");
    ind.className = "pwa-ind";
    ind.style.cssText = "color:#93a3c0;font-size:13px;margin-left:4px;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(ind);
    host.appendChild(ctl);
    const cap = document.createElement("div");
    cap.className = "pwa-cap";
    cap.style.cssText = "color:#93a3c0;font-size:14px;margin-top:8px;line-height:1.5;";
    host.appendChild(cap);
    function setCaption() {
      cap.textContent = scenes[cur].step.caption;
      ind.textContent = "step " + (cur + 1) + " / " + STEPS.length;
    }
    prevB.addEventListener("click", function () { show((cur - 1 + STEPS.length) % STEPS.length); setCaption(); });
    nextB.addEventListener("click", function () { show((cur + 1) % STEPS.length); setCaption(); });
    playB.addEventListener("click", function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      t0 = null;
    });
    show(0);
    setCaption();
    const q = new URLSearchParams(location.search);
    const stepParam = parseInt(q.get("step"), 10);
    if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= STEPS.length) {
      playing = false;
      playB.textContent = "Play";
      show(stepParam - 1);
      scenes[cur].api.update(1);
      setCaption();
    } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playing = false;
      playB.textContent = "Play";
      scenes[cur].api.update(1);
    }
    startLoop();
    host._pwaDestroy = function () {
      stopLoop();
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (cap.parentNode) cap.parentNode.removeChild(cap);
      host._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();
