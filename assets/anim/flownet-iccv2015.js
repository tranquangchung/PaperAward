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

  // ---- Scene 1: the task ----
  function scene1(root) {
    const g1 = el("g", {}, root);
    panel(g1, 70, 130, 230, 160);
    el("rect", { x: 120, y: 200, width: 54, height: 62, rx: 4, fill: C.amber, opacity: 0.85 }, g1);
    el("rect", { x: 120, y: 186, width: 54, height: 12, rx: 3, fill: C.amber, opacity: 0.6 }, g1);
    el("circle", { cx: 262, cy: 168, r: 14, fill: C.amber, opacity: 0.35 }, g1);
    TX(185, 118, "frame t", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g1);
    const g2 = el("g", {}, root);
    panel(g2, 355, 130, 230, 160);
    el("rect", { x: 485, y: 200, width: 54, height: 62, rx: 4, fill: C.amber, opacity: 0.85 }, g2);
    el("rect", { x: 485, y: 186, width: 54, height: 12, rx: 3, fill: C.amber, opacity: 0.6 }, g2);
    el("circle", { cx: 552, cy: 168, r: 14, fill: C.amber, opacity: 0.35 }, g2);
    arrow(410, 232, 472, 232, C.red, g2);
    TX(470, 118, "frame t+1", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g2);
    const ga = el("g", { opacity: 0 }, root);
    arrow(305, 212, 350, 212, C.dim, ga);
    const gf = el("g", {}, root);
    panel(gf, 640, 130, 250, 160);
    TX(765, 118, "flow field", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, gf);
    const vecs = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
      const gg = el("g", { opacity: 0 }, gf);
      arrow(668 + c * 44, 165 + r * 32, 668 + c * 44 + 26, 165 + r * 32 - 6, C.violet, gg);
      vecs.push({ g: gg, d: (r * 5 + c) / 20 });
    }
    const ge = el("g", { opacity: 0 }, root);
    TX(765, 318, "EPE = mean distance to the true vector", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, ge);
    TX(185, 318, "content at one pixel", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, ge);
    TX(470, 318, "the chair moved right", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, ge);
    const bn = banner(root, "OPTICAL FLOW: ONE VECTOR PER PIXEL", "dense correspondence - CNNs need features AND matching", C.blue, 372);
    return {
      update: function (t) {
        fade(ga, t, 0.3, 0.45);
        fade(ge, t, 0.45, 0.6);
        vecs.forEach(function (v) { v.g.setAttribute("opacity", seg(t, 0.35 + v.d * 0.3, 0.5 + v.d * 0.3)); });
        fade(bn, t, 0.6, 0.75);
      }
    };
  }

  // ---- Scene 2: FlowNetS ----
  function scene2(root) {
    const gl = el("g", {}, root);
    picGlyph(gl, 60, 140, 110, 82);
    picGlyph(gl, 60, 246, 110, 82);
    TX(115, 236, "+ 3 ch on 3 ch", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gl);
    const gs = el("g", { opacity: 0 }, root);
    arrow(175, 234, 215, 234, C.dim, gs);
    box(gs, 220, 200, 96, 68, "stacked\n6-channel input".split("\n")[0], C.blue, 12);
    TX(268, 288, "6-channel input", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gs);
    const gc = el("g", {}, root);
    const sizes = [86, 68, 54, 44];
    const labels = ["7x7", "5x5", "3x3", "3x3"];
    sizes.forEach(function (s, i) {
      const x = 360 + i * 74, y = 234 - s / 2 + 34;
      el("rect", { x: x, y: y - s / 2, width: s, height: s, rx: 6, fill: C.panel2, stroke: C.blue, "stroke-width": 1.3 }, gc);
      TX(x + s / 2, y + 4, labels[i], { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, gc);
    });
    TX(470, 300, "9 stride-2 convs, ReLU, channels x2", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gc);
    const gr = el("g", { opacity: 0 }, root);
    arrow(590, 268, 640, 268, C.dim, gr);
    box(gr, 645, 226, 90, 76, "upconv x4", C.green, 12);
    TX(690, 322, "+ skip features", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gr);
    const go = el("g", { opacity: 0 }, root);
    panel(go, 770, 190, 130, 140);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      arrow(790 + c * 36, 225 + r * 28, 790 + c * 36 + 20, 225 + r * 28 - 5, C.violet, go);
    }
    TX(835, 178, "flow 136x320", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, go);
    const gt = el("g", { opacity: 0 }, root);
    TX(480, 350, "no fully connected layers - any input size works", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, gt);
    const bn = banner(root, "FLOWNETS: ONE GENERIC CONVOLUTIONAL STREAM", "let SGD discover motion encoding by itself", C.blue, 396);
    return {
      update: function (t) {
        fade(gs, t, 0.15, 0.3);
        fade(gr, t, 0.4, 0.55);
        fade(go, t, 0.55, 0.7);
        fade(gt, t, 0.7, 0.82);
        fade(bn, t, 0.72, 0.88);
      }
    };
  }

  // ---- Scene 3: correlation layer ----
  function scene3(root) {
    const g1 = el("g", {}, root);
    el("rect", { x: 100, y: 130, width: 320, height: 36, rx: 6, fill: C.panel2, stroke: C.blue, "stroke-width": 1.3 }, g1);
    TX(260, 118, "f1: features of image 1", { fill: C.blue, "font-size": 13, "text-anchor": "middle" }, g1);
    const patch = el("rect", { x: 140, y: 130, width: 36, height: 36, rx: 4, fill: "none", stroke: C.red, "stroke-width": 2 }, g1);
    TX(158, 184, "patch (k = 0)", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g1);
    const g2 = el("g", {}, root);
    el("rect", { x: 540, y: 130, width: 320, height: 36, rx: 6, fill: C.panel2, stroke: C.amber, "stroke-width": 1.3 }, g2);
    TX(700, 118, "f2: features of image 2", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, g2);
    const grid = el("g", {}, root);
    const cols = 12, rows = 5, cw = 24, gx = 540, gy = 186;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      el("rect", { x: gx + c * cw, y: gy + r * cw, width: cw - 2, height: cw - 2, rx: 3, fill: C.panel, stroke: C.line, "stroke-width": 0.8 }, grid);
    }
    const hi = el("rect", { x: gx, y: gy, width: cw - 2, height: cw - 2, rx: 3, fill: C.violet, opacity: 0.85 }, grid);
    TX(gx + cols * cw / 2, gy + rows * cw + 20, "search window D = 2d + 1 = 41 (d = 20, strides 1 / 2)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, grid);
    const gl = el("g", { opacity: 0 }, root);
    const ln = el("line", { x1: 158, y1: 168, x2: gx + 12, y2: gy + 12, stroke: C.red, "stroke-width": 1.2, "stroke-dasharray": "4 3" }, gl);
    const gf = el("g", { opacity: 0 }, root);
    panel(gf, 100, 330, 400, 66);
    TX(300, 358, "c(x1,x2) = sum of <f1(x1+o), f2(x2+o)>", { fill: C.ink, "font-size": 13, "text-anchor": "middle", "font-weight": 700 }, gf);
    TX(300, 382, "convolution of data with data - no weights", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gf);
    const go = el("g", { opacity: 0 }, root);
    panel(go, 540, 330, 320, 66);
    TX(700, 358, "output: w x h x 41^2 channels", { fill: C.ink, "font-size": 14, "text-anchor": "middle", "font-weight": 700 }, go);
    TX(700, 382, "displacements become channels; then sqrt + 3x3 conv", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, go);
    const bn = banner(root, "CORRELATION LAYER: MATCHING BUILT INTO THE NET", "the convolutions learn features - this layer finds the matches", C.violet, 420);
    return {
      update: function (t) {
        const s = seg(t, 0.25, 0.85);
        const idx = Math.floor(s * (cols * rows - 1));
        const c = idx % cols, r = Math.floor(idx / cols);
        hi.setAttribute("x", gx + c * cw);
        hi.setAttribute("y", gy + r * cw);
        ln.setAttribute("x2", gx + c * cw + 11);
        ln.setAttribute("y2", gy + r * cw + 11);
        fade(gl, t, 0.2, 0.32);
        fade(gf, t, 0.35, 0.5);
        fade(go, t, 0.6, 0.75);
        fade(bn, t, 0.75, 0.9);
      }
    };
  }  // ---- Scene 4: Flying Chairs ----
  function scene4(root) {
    const gs = el("g", {}, root);
    box(gs, 70, 150, 190, 56, "964 Flickr crops", C.blue, 13);
    box(gs, 70, 226, 190, 56, "809 chair types x 62 views", C.amber, 11);
    const ga = el("g", { opacity: 0 }, root);
    arrow(265, 178, 320, 210, C.dim, ga);
    arrow(265, 254, 320, 222, C.dim, ga);
    box(ga, 325, 186, 140, 56, "random affine motion", C.violet, 11);
    const gp = el("g", { opacity: 0 }, root);
    panel(gp, 510, 130, 170, 118);
    el("rect", { x: 540, y: 175, width: 40, height: 48, rx: 3, fill: C.amber, opacity: 0.85 }, gp);
    el("path", { d: "M516 240 L560 214 L600 236 L640 220 L674 240 Z", fill: C.teal, opacity: 0.5 }, gp);
    panel(gp, 720, 130, 170, 118);
    el("rect", { x: 762, y: 175, width: 40, height: 48, rx: 3, fill: C.amber, opacity: 0.85 }, gp);
    el("path", { d: "M726 240 L770 214 L810 236 L850 220 L884 240 Z", fill: C.teal, opacity: 0.5 }, gp);
    arrow(683, 189, 716, 189, C.red, gp);
    TX(595, 264, "frame 1", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gp);
    TX(805, 264, "frame 2", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gp);
    const gf = el("g", { opacity: 0 }, root);
    panel(gf, 510, 286, 380, 74);
    for (let c = 0; c < 8; c++) {
      arrow(534 + c * 44, 322, 534 + c * 44 + 24, 322 - 4, C.violet, gf);
    }
    TX(700, 350, "exact flow + occlusions, rendered from the transforms", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gf);
    const gt = el("g", { opacity: 0 }, root);
    TX(280, 322, "22,872 pairs", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, gt);
    TX(280, 344, "22x more than Sintel (1,041)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gt);
    const bn = banner(root, "FLYING CHAIRS: SYNTHETIC BUT SUFFICIENT", "affine chairs on Flickr backgrounds transfer to fog and blur", C.green, 396);
    return {
      update: function (t) {
        fade(ga, t, 0.15, 0.3);
        fade(gp, t, 0.3, 0.45);
        fade(gf, t, 0.45, 0.6);
        fade(gt, t, 0.6, 0.75);
        fade(bn, t, 0.72, 0.88);
      }
    };
  }

  // ---- Scene 5: training ----
  function scene5(root) {
    const ga = el("g", {}, root);
    panel(ga, 70, 130, 250, 240);
    TX(195, 158, "online augmentation", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, ga);
    ["translate up to 20%", "rotate up to 17 deg", "scale 0.9 - 2.0", "noise, color, gamma", "shared + relative shifts"].forEach(function (s, i) {
      TX(95, 190 + i * 26, s, { fill: C.dim, "font-size": 12.5 }, ga);
    });
    TX(195, 350, "dropping it: +2 px EPE", { fill: C.red, "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, ga);
    const gl = el("g", {}, root);
    panel(gl, 350, 130, 270, 240);
    TX(485, 158, "EPE loss falls", { fill: C.green, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gl);
    let pts = "";
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const v = 330 - 140 * (1 - Math.exp(-3.2 * u)) - 6 * Math.exp(-8 * u) * Math.sin(14 * u);
      pts += (375 + u * 220) + "," + v + " ";
    }
    el("polyline", { points: pts, fill: "none", stroke: C.green, "stroke-width": 2.5 }, gl);
    el("line", { x1: 375, y1: 340, x2: 605, y2: 340, stroke: C.line, "stroke-width": 1 }, gl);
    el("line", { x1: 375, y1: 175, x2: 375, y2: 340, stroke: C.line, "stroke-width": 1 }, gl);
    TX(490, 358, "iterations", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, gl);
    const gr = el("g", { opacity: 0 }, root);
    panel(gr, 650, 130, 240, 240);
    TX(770, 158, "recipe", { fill: C.blue, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gr);
    ["loss = endpoint error (EPE)", "Adam: 0.9 / 0.999", "batch = 8 image pairs", "lr 1e-4, halve each 100k", "after first 300k", "FlowNetC: warm-up 1e-6", "fine-tune Sintel at 1e-6 (+ft)"].forEach(function (s, i) {
      TX(672, 190 + i * 25, s, { fill: C.dim, "font-size": 12.5 }, gr);
    });
    const gt = el("g", { opacity: 0 }, root);
    TX(485, 396, "every pixel is a training sample - small batches suit the task", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, gt);
    const bn = banner(root, "TRAINING: EPE LOSS, ADAM, SMALL BATCHES", "the standard flow metric, used directly as the regression loss", C.teal, 420);
    return {
      update: function (t) {
        fade(gl, t, 0.15, 0.4);
        fade(gr, t, 0.4, 0.6);
        fade(gt, t, 0.65, 0.78);
        fade(bn, t, 0.75, 0.9);
      }
    };
  }

  // ---- Scene 6: headline results ----
  function scene6(root) {
    const legend = [["EpicFlow", C.red], ["DeepFlow", C.amber], ["FlowNetS+ft+v", C.green], ["FlowNetC+ft+v", C.teal]];
    legend.forEach(function (L, i) {
      el("rect", { x: 210 + i * 150, y: 100, width: 12, height: 12, rx: 3, fill: L[1] }, root);
      TX(228 + i * 150, 111, L[0], { fill: C.dim, "font-size": 12 }, root);
    });
    const baseY = 430, sc = 32;
    const groups = [
      { cx: 250, name: "Sintel Final (test EPE)", vals: [6.29, 7.21, 7.22, 7.88] },
      { cx: 710, name: "Flying Chairs test (EPE)", vals: [2.94, 3.53, 3.03, 2.67] },
    ];
    const cols = [C.red, C.amber, C.green, C.teal];
    const bars = [];
    groups.forEach(function (G, gi) {
      TX(G.cx, 140, G.name, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, root);
      G.vals.forEach(function (v, j) {
        const bar = vbar(root, G.cx + (j - 1.5) * 84, baseY, v * sc, cols[j], String(v.toFixed(2)));
        bars.push({ bar: bar, i: gi * 4 + j });
      });
      el("line", { x1: G.cx - 180, y1: baseY, x2: G.cx + 180, y2: baseY, stroke: C.line, "stroke-width": 1 }, root);
    });
    const gn = el("g", { opacity: 0 }, root);
    TX(480, 462, "on par with DeepFlow on Sintel Final - and best on the nets' own dataset", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gn);
    const note = el("g", { opacity: 0 }, root);
    TX(480, 484, "runtime on GTX Titan: FlowNetS 0.08 s vs DeepFlow 17 s and EpicFlow 16 s on CPU", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        bars.forEach(function (b) { grow(b.bar, t, 0.15 + b.i * 0.09, 0.4 + b.i * 0.09); });
        fade(gn, t, 0.85, 0.95);
        fade(note, t, 0.9, 1.0);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "Optical flow: one vector per pixel",
      subtitle: "Estimate how every pixel moved between two frames",
      footer: "Dosovitskiy et al., FlowNet - ICCV 2015",
      caption: "A chair moves right between two frames. Optical flow assigns each pixel the vector of its displacement - dense correspondence, which needs both good features and a way to match them across images."
    },
    {
      build: scene2,
      title: "FlowNetS: the generic stream",
      subtitle: "Stack both images and let one convolutional net do everything",
      footer: "9 stride-2 convs, no fully connected layers",
      caption: "FlowNetS stacks the pair into a 6-channel input, shrinks it through nine stride-2 convolutions, then rebuilds resolution with upconvolution and skip connections from the contractive path."
    },
    {
      build: scene3,
      title: "FlowNetC: matching built in",
      subtitle: "A correlation layer compares patches between the two feature maps",
      footer: "k = 0, d = 20, strides 1 / 2 - zero trainable weights",
      caption: "FlowNetC encodes each image in its own stream, then scores every patch of image 1 against a 41x41 neighborhood of image 2 with plain inner products. The displacement-limited window keeps this tractable; relative displacements become output channels."
    },
    {
      build: scene4,
      title: "Flying Chairs: synthetic training data",
      subtitle: "Random affine motion of rendered chairs on Flickr backgrounds",
      footer: "22,872 pairs with exact flow and occlusions",
      caption: "Real ground truth is scarce (Sintel: 1,041 pairs). Flying Chairs renders 22,872 pairs whose transforms give exact flow for free - unrealistic, yet networks trained on it transfer to real scenes."
    },
    {
      build: scene5,
      title: "Training on endpoint error",
      subtitle: "EPE loss, Adam, batches of 8 pairs, heavy online augmentation",
      footer: "lr 1e-4, halved every 100k iterations after 300k",
      caption: "The loss is the standard flow metric itself - mean Euclidean distance to ground truth. Augmentation is essential: removing it costs about 2 pixels of EPE on Sintel."
    },
    {
      build: scene6,
      title: "Competitive accuracy at 5-10 fps",
      subtitle: "Endpoint error versus classical methods on Sintel Final and Flying Chairs",
      footer: "Best accuracy among real-time methods",
      caption: "Fine-tuned FlowNets match DeepFlow's accuracy on Sintel Final (7.22 vs 7.21 EPE) and beat all classical methods on the Chairs test set - while running a full-resolution pair in about a tenth of a second on GPU."
    },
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
