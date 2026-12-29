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

  // ---------- Scene 1: ill-posedness ----------
  function s1(g) {
    const lrG = el("g", { opacity: 0 }, g);
    picGlyph(lrG, 80, 190, 130, 130);
    TX(145, 352, "LR 32x32", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, lrG);
    TX(145, 374, "downsampled 4x", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, lrG);
    const aG = el("g", { opacity: 0 }, g);
    arrow(230, 255, 330, 255, C.amber, aG);
    TX(280, 240, "could have been", { fill: C.amber, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, aG);
    const names = [["grass", C.green], ["bricks", C.red], ["fur", C.violet]];
    const cGs = [];
    for (let i = 0; i < 3; i++) {
      const x = 360 + i * 195;
      const cg = el("g", { opacity: 0 }, g);
      panel(cg, x, 170, 170, 130);
      const col = names[i][1];
      if (i === 0) {
        for (let k = 0; k < 26; k++) el("line", { x1: x + 12 + (k % 13) * 12, y1: 182 + Math.floor(k / 13) * 24, x2: x + 16 + (k % 13) * 12, y2: 196 + Math.floor(k / 13) * 24, stroke: col, "stroke-width": 2 }, cg);
      } else if (i === 1) {
        for (let r = 0; r < 5; r++) el("line", { x1: x + 10, y1: 185 + r * 22, x2: x + 160, y2: 185 + r * 22, stroke: col, "stroke-width": 1.5, opacity: 0.8 }, cg);
        for (let c = 0; c < 7; c++) el("line", { x1: x + 14 + c * 24, y1: 185, x2: x + 14 + c * 24, y2: 285, stroke: col, "stroke-width": 1.2, opacity: 0.6 }, cg);
      } else {
        for (let k = 0; k < 40; k++) el("circle", { cx: x + 14 + (k * 37) % 145, cy: 182 + (k * 53) % 105, r: 2.4, fill: col, opacity: 0.75 }, cg);
      }
      TX(x + 85, 322, names[i][0], { fill: col, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, cg);
      cGs.push(cg);
    }
    const bn = banner(g, "One LR image, infinitely many HR truths", "Downsampling destroys high-frequency detail - the inverse problem has no unique answer", C.amber, 412);
    return { update: function (t) {
      fade(lrG, t, 0, 0.18); fade(aG, t, 0.14, 0.3);
      for (let i = 0; i < 3; i++) fade(cGs[i], t, 0.28 + i * 0.12, 0.42 + i * 0.12);
      fade(bn, t, 0.68, 0.85);
    } };
  }

  // ---------- Scene 2: MSE averages ----------
  function s2(g) {
    const ax = el("g", { opacity: 0 }, g);
    panel(ax, 90, 110, 780, 250);
    el("line", { x1: 130, y1: 320, x2: 830, y2: 320, stroke: C.line, "stroke-width": 1.5 }, ax);
    el("line", { x1: 130, y1: 140, x2: 130, y2: 320, stroke: C.line, "stroke-width": 1.5 }, ax);
    TX(830, 338, "pixel position", { fill: C.dim, "font-size": 12, "text-anchor": "end" }, ax);
    const x0 = 130, x1 = 830, yLo = 300, yHi = 165;
    const gtPts = [[x0, yLo], [455, yLo], [465, yHi], [x1, yHi]];
    const bic =[[x0, yLo], [425, yLo], [450, 262], [480, 198], [505, yHi], [x1, yHi]];
    const mse = [[x0, yLo], [405, yLo], [440, 258], [480, 214], [520, 196], [560, yHi + 8], [x1, yHi + 8]];
    function mkPoly(pts, col) {
      const p = el("polyline", { points: "", fill: "none", stroke: col, "stroke-width": 3, "stroke-linejoin": "round" }, g);
      return {
        p: p, pts: pts,
        set: function (f) {
          const xr = x0 + (x1 - x0) * f;
          const out = [];
          for (let i = 0; i < pts.length; i++) {
            if (pts[i][0] <= xr) out.push(pts[i][0] + "," + pts[i][1]);
          }
          const last = pts[pts.length - 1];
          for (let i = 1; i < pts.length; i++) {
            if (pts[i - 1][0] <= xr && pts[i][0] > xr) {
              const u = (xr - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]);
              out.push(xr + "," + (pts[i - 1][1] + u * (pts[i][1] - pts[i - 1][1])));
              break;
            }
          }
          p.setAttribute("points", out.join(" "));
        }
      };
    }
    const pg = mkPoly(gtPts, C.green);
    const pb = mkPoly(bic, C.dim);
    const pm = mkPoly(mse, C.red);
    const lg = el("g", { opacity: 0 }, g);
    el("line", { x1: 150, y1: 148, x2: 190, y2: 148, stroke: C.green, "stroke-width": 3 }, lg);
    TX(198, 152, "ground truth: sharp edge", { fill: C.ink, "font-size": 13 }, lg);
    el("line", { x1: 450, y1: 148, x2: 490, y2: 148, stroke: C.dim, "stroke-width": 3 }, lg);
    TX(498, 152, "bicubic", { fill: C.ink, "font-size": 13 }, lg);
    el("line", { x1: 610, y1: 148, x2: 650, y2: 148, stroke: C.red, "stroke-width": 3 }, lg);
    TX(658, 152, "MSE-optimal output", { fill: C.ink, "font-size": 13 }, lg);
    const bn = banner(g, "The safest guess is the blurriest one", "MSE averages every plausible edge position - regression to the mean", C.red, 400);
    return { update: function (t) {
      fade(ax, t, 0, 0.12);
      pg.set(seg(t, 0.08, 0.3));
      pb.set(seg(t, 0.26, 0.46));
      pm.set(seg(t, 0.44, 0.64));
      fade(lg, t, 0.6, 0.72);
      fade(bn, t, 0.72, 0.88);
    } };
  }

  // ---------- Scene 3: architecture ----------
  function s3(g) {
    const rowY = 130, bh = 48;
    const items = [
      [40, 100, "LR 32x32", C.blue],
      [180, 110, "Conv 3x3", C.blue],
      [330, 130, "10 ResBlocks", C.violet],
      [500, 130, "NN up 2x + Conv", C.teal],
      [670, 120, "NN up 2x + Conv", C.teal],
      [830, 90, "Conv", C.amber]
    ];
    const bs = [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const bg = el("g", { opacity: 0 }, g);
      box(bg, it[0], rowY, it[1], bh, it[2], it[3], 12);
      bs.push(bg);
    }
    const ag = el("g", { opacity: 0 }, g);
    for (let i = 0; i < items.length - 1; i++) {
      arrow(items[i][0] + items[i][1] + 4, rowY + bh / 2, items[i + 1][0] - 6, rowY + bh / 2, C.line, ag);
    }
    const lo = el("g", { opacity: 0 }, g);
    arrow(90, rowY + bh + 4, 150, 268, C.blue, lo);
    box(lo, 60, 268, 190, 44, "Bicubic upsample 4x", C.blue, 12);
    const mid = el("g", { opacity: 0 }, g);
    el("circle", { cx: 340, cy: 290, r: 20, fill: "none", stroke: C.green, "stroke-width": 2 }, mid);
    TX(340, 296, "+", { fill: C.green, "font-size": 20, "font-weight": 800, "text-anchor": "middle" }, mid);
    arrow(254, 290, 316, 290, C.blue, mid);
    arrow(875, rowY + bh + 4, 875, 340, C.amber, mid);
    el("polyline", { points: "875,340 340,340 340,314", fill: "none", stroke: C.amber, "stroke-width": 2 }, mid);
    TX(600, 332, "I_res (learned residual)", { fill: C.amber, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, mid);
    const outg = el("g", { opacity: 0 }, g);
    arrow(364, 290, 430, 290, C.green, outg);
    box(outg, 434, 266, 210, 48, "OUT: I_bicubic + I_res", C.green, 13);
    TX(680, 296, "128x128", { fill: C.dim, "font-size": 13 }, outg);
    const bn = banner(g, "One feed-forward sweep, no test-time search", "3.1 MB network; 9-59 ms per image on a 6-core CPU; smooth regions pass through untouched", C.green, 412);
    return { update: function (t) {
      for (let i = 0; i < bs.length; i++) fade(bs[i], t, 0.02 + i * 0.07, 0.12 + i * 0.07);
      fade(ag, t, 0.42, 0.52);
      fade(lo, t, 0.5, 0.6);
      fade(mid, t, 0.6, 0.72);
      fade(outg, t, 0.7, 0.8);
      fade(bn, t, 0.8, 0.92);
    } };
  }  // ---------- Scene 4: three losses ----------
  function s4(g) {
    const cols = [[C.blue, "Perceptual", "VGG-19 (frozen)"], [C.red, "Adversarial", "DCGAN discriminator"], [C.teal, "Texture", "Gram on 16x16 patches"]];
    const subs = [
      ["MSE of VGG features", "pool2: w=2e-1   pool5: w=2e-2", "matches content + tone"],
      ["D(I) must say 'real'", "weight 2; D updates", "only below accuracy threshold"],
      ["Gram stats of conv1-3", "w = 3e-7 .. 1e-6", "local texture, scale-wise"]
    ];
    const pgs = [];
    for (let i = 0; i < 3; i++) {
      const x = 50 + i * 295;
      const pg = el("g", { opacity: 0 }, g);
      panel(pg, x, 120, 270, 250, cols[i][0]);
      TX(x + 135, 152, cols[i][1], { fill: cols[i][0], "font-size": 17, "font-weight": 800, "text-anchor": "middle" }, pg);
      TX(x + 135, 176, cols[i][2], { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, pg);
      if (i === 0) {
        box(pg, x + 40, 196, 190, 34, "phi(I) vs phi(GT)", C.blue, 12);
      } else if (i === 1) {
        box(pg, x + 40, 196, 190, 34, "real / fake?", C.red, 12);
        for (let k = 0; k < 5; k++) el("line", { x1: x + 55 + k * 40, y1: 240, x2: x + 55 + k * 40, y2: 252, stroke: C.dim, "stroke-width": 1.5 }, pg);
      } else {
        for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < 6; c2++) el("rect", { x: x + 45 + c2 * 30, y: 200 + r * 18, width: 24, height: 13, fill: C.teal, opacity: 0.25 + 0.2 * ((r + c2) % 3) }, pg);
      }
      TX(x + 135, 292, subs[i][0], { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, pg);
      TX(x + 135, 316, subs[i][1], { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, pg);
      TX(x + 135, 338, subs[i][2], { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, pg);
      pgs.push(pg);
    }
    const bn = banner(g, "Each loss fixes the others' failures", "Perceptual alone adds no detail; adversarial alone adds noise - texture loss supplies realistic structure", C.teal, 412);
    return { update: function (t) {
      for (let i = 0; i < 3; i++) fade(pgs[i], t, 0.03 + i * 0.14, 0.16 + i * 0.14);
      fade(bn, t, 0.55, 0.72);
    } };
  }

  // ---------- Scene 5: ablation PSNR ----------
  function s5(g) {
    const baseY = 380;
    const data = [["Bicubic", 28.42, C.dim], ["ENet-E", 31.74, C.green], ["ENet-PAT", 28.56, C.teal]];
    const bars = [];
    for (let i = 0; i < 3; i++) {
      const cx = 240 + i * 240;
      const v = data[i][1];
      bars.push({ cx: cx, bar: vbar(g, cx, baseY, (v - 27.4) * 42, data[i][2], v.toFixed(2)) });
      const tg = el("g", { opacity: 0 }, g);
      TX(cx, baseY + 26, data[i][0], { fill: data[i][2], "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, tg);
      bars[i].tg = tg;
    }
    const hg = el("g", { opacity: 0 }, g);
    TX(480, 140, "4x super-resolution, Set5 - PSNR in dB, higher is better", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, hg);
    TX(480, 164, "ENet-E = state of the art among published methods", { fill: C.green, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, hg);
    const bn = banner(g, "Realism costs about 3.2 dB", "Urban100 shows the same pattern: ENet-E 25.66 (best), ENet-PAT 23.54 - but PAT looks sharper", C.amber, 436);
    return { update: function (t) {
      fade(hg, t, 0, 0.12);
      grow(bars[0].bar, t, 0.1, 0.3);
      grow(bars[1].bar, t, 0.25, 0.45);
      grow(bars[2].bar, t, 0.4, 0.6);
      for (let i = 0; i < 3; i++) fade(bars[i].tg, t, 0.3 + i * 0.15, 0.42 + i * 0.15);
      fade(bn, t, 0.7, 0.85);
    } };
  }

  // ---------- Scene 6: headline results ----------
  function s6(g) {
    const lf = el("g", { opacity: 0 }, g);
    panel(lf, 70, 120, 380, 270);
    TX(260, 156, "User study, 4x outputs", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, lf);
    TX(260, 180, "49 people, 843 votes", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, lf);
    el("rect", { x: 110, y: 210, width: 300, height: 26, rx: 6, fill: C.panel2, stroke: C.line }, lf);
    const fillR = el("rect", { x: 110, y: 210, width: 0, height: 26, rx: 6, fill: C.green, opacity: 0.9 }, lf);
    const pc = TX(260, 290, "91.0% pick ENet-PAT", { fill: C.green, "font-size": 26, "font-weight": 800, "text-anchor": "middle" }, lf);
    TX(260, 330, "vs the PSNR champion ENet-E", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, lf);
    TX(260, 356, "and vs plain bicubic", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, lf);
    const rf = el("g", { opacity: 0 }, g);
    panel(rf, 510, 120, 380, 270);
    TX(700, 156, "ResNet-50 top-1 error", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, rf);
    TX(700, 180, "ImageNet val, 1000 images - lower is better", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, rf);
    const rd = [["Bicubic", 0.506, C.dim], ["ENet-E", 0.449, C.amber], ["ENet-PAT", 0.399, C.green]];
    const rbs = [];
    for (let i = 0; i < 3; i++) {
      const cx = 600 + i * 100;
      const v = rd[i][1];
      rbs.push(vbar(rf, cx, 340, (v - 0.36) * 260, rd[i][2], v.toFixed(3)));
      TX(cx, 362, rd[i][0], { fill: rd[i][2], "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, rf);
    }
    const bn = banner(g, "The metric that rewarded blur is not the metric humans use", "ENet-PAT wins the user study AND the recognition benchmark - PSNR ordering inverted", C.green, 424);
    return { update: function (t) {
      fade(lf, t, 0, 0.15);
      fillR.setAttribute("width", 300 * 0.91 * seg(t, 0.15, 0.4));
      fade(rf, t, 0.35, 0.5);
      grow(rbs[0], t, 0.45, 0.6);
      grow(rbs[1], t, 0.55, 0.7);
      grow(rbs[2], t, 0.65, 0.8);
      fade(bn, t, 0.78, 0.92);
    } };
  }

  const STEPS = [
    { build: s1, title: "One blurry image, many sharp truths", subtitle: "Super-resolution is ill-posed: the inverse problem has no unique answer", footer: "EnhanceNet (ICCV 2017) - single-image super-resolution via texture synthesis", caption: "A 32x32 patch is consistent with infinitely many 128x128 images: grass, bricks, fur. Any reconstruction must guess." },
    { build: s2, title: "MSE picks the average - and averages blur", subtitle: "The regression-to-the-mean problem of pixel-space losses", footer: "Sec. 3: the Euclidean loss is the baseline this paper moves away from", caption: "On a 1D step edge, the MSE-optimal output is the smoothest transition: safest in pixels, least sharp." },
    { build: s3, title: "The network: bicubic start + learned residual", subtitle: "A standard residual FCN - the novelty is in the losses, not the architecture", footer: "Sec. 4.1: 3x3 kernels, 64 channels, 10 residual blocks, about 3.1 MB", caption: "The net predicts only the correction on top of bicubic upsampling; smooth regions pass through untouched." },
    { build: s4, title: "Three losses turn blur into texture", subtitle: "Perceptual + adversarial + patch-wise Gram texture", footer: "Sec. 4.2 and supplement Table 2: weights 2e-1/2e-2 perceptual, 2 adversarial, 3e-7..1e-6 texture", caption: "VGG features check content, the discriminator checks realism, Gram statistics on 16x16 patches check local texture." },
    { build: s5, title: "Ablation: realism costs about 3 dB", subtitle: "4x super-resolution, PSNR on Set5 (dB, higher is better)", footer: "Tables 3-4: ENet-E is state of the art by PSNR; ENet-PAT trades pixels for detail", caption: "ENet-E (plain MSE) sets a new PSNR record; adding the perceptual trio costs PSNR but adds real texture." },
    { build: s6, title: "Headline: humans and classifiers disagree with PSNR", subtitle: "Perception-aligned evaluation - the paper's second contribution", footer: "Sec. 5.2: user study (49 people, 843 votes) and ResNet-50 on 1000 ImageNet images", caption: "ENet-PAT wins 91.0% of user votes and the lowest ResNet top-1 error (0.399), even though PSNR says otherwise." }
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
