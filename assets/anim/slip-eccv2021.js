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

  function scene1(g) {
    const gL = el("g", { opacity: 0 }, g);
    const gR = el("g", { opacity: 0 }, g);
    const gQ = el("g", { opacity: 0 }, g);
    panel(gL, 60, 120, 380, 250, C.blue);
    TX(250, 150, "CLIP: language-image", { fill: C.blue, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, gL);
    picGlyph(gL, 96, 172, 130, 96);
    el("rect", { x: 252, y: 182, width: 150, height: 10, rx: 4, fill: C.dim, opacity: 0.55 }, gL);
    el("rect", { x: 252, y: 200, width: 128, height: 10, rx: 4, fill: C.dim, opacity: 0.55 }, gL);
    el("rect", { x: 252, y: 218, width: 142, height: 10, rx: 4, fill: C.dim, opacity: 0.55 }, gL);
    arrow(230, 205, 248, 196, C.blue, gL);
    arrow(248, 222, 230, 232, C.blue, gL);
    TX(250, 300, "image <-> caption contrast", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, gL);
    TX(250, 326, "zero-shot transfer comes for free", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, gL);
    panel(gR, 520, 120, 380, 250, C.violet);
    TX(710, 150, "SimCLR: vision only", { fill: C.violet, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, gR);
    picGlyph(gR, 556, 172, 118, 92);
    picGlyph(gR, 706, 172, 118, 92);
    arrow(678, 218, 702, 218, C.violet, gR);
    TX(615, 284, "view 1", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gR);
    TX(765, 284, "view 2", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gR);
    TX(710, 300, "two augmented views of one image", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, gR);
    TX(710, 326, "strong features, no text interface", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, gR);
    TX(480, 252, "vs", { fill: C.dim, "font-size": 20, "font-weight": 800, "text-anchor": "middle" }, gQ);
    const gB = banner(g, "One question", "Can both losses train the same encoder at the same time?", C.amber, 420);
    const gQ2 = el("g", { opacity: 0 }, g);
    const ar1 = el("line", { x1: 340, y1: 395, x2: 430, y2: 416, stroke: C.blue, "stroke-width": 2 }, gQ2);
    const ar2 = el("line", { x1: 620, y1: 395, x2: 530, y2: 416, stroke: C.violet, "stroke-width": 2 }, gQ2);
    return {
      update: function (t) {
        fade(gL, t, 0.05, 0.3);
        fade(gR, t, 0.2, 0.45);
        fade(gQ, t, 0.45, 0.6);
        fade(gQ2, t, 0.5, 0.65);
        fade(gB, t, 0.55, 0.85);
      }
    };
  }

  function scene2(g) {
    const gSrc = el("g", { opacity: 0 }, g);
    const gCrops = el("g", { opacity: 0 }, g);
    picGlyph(gSrc, 90, 140, 200, 150);
    TX(190, 312, "one image + one caption (YFCC15M)", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, gSrc);
    el("rect", { x: 90, y: 336, width: 200, height: 66, rx: 8, fill: C.panel2, stroke: C.amber, "stroke-width": 1.3 }, gSrc);
    el("rect", { x: 104, y: 350, width: 150, height: 8, rx: 4, fill: C.dim, opacity: 0.55 }, gSrc);
    el("rect", { x: 104, y: 366, width: 128, height: 8, rx: 4, fill: C.dim, opacity: 0.55 }, gSrc);
    TX(190, 392, "caption, <=77 BPE tokens", { fill: C.amber, "font-size": 12, "text-anchor": "middle" }, gSrc);
    box(gCrops, 590, 125, 280, 74, "", C.blue, 13);
    TX(730, 150, "global crop 50-100%", { fill: C.blue, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gCrops);
    TX(730, 172, "goes to the CLIP branch", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gCrops);
    box(gCrops, 590, 222, 280, 74, "", C.violet, 13);
    TX(730, 247, "augmented view 1", { fill: C.violet, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gCrops);
    TX(730, 269, "SimCLR branch", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gCrops);
    box(gCrops, 590, 319, 280, 74, "", C.violet, 13);
    TX(730, 344, "augmented view 2", { fill: C.violet, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gCrops);
    TX(730, 366, "jitter / blur / crop / flip", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gCrops);
    const gAr = el("g", { opacity: 0 }, g);
    arrow(296, 190, 584, 158, C.blue, gAr);
    arrow(296, 225, 584, 254, C.violet, gAr);
    arrow(296, 260, 584, 350, C.violet, gAr);
    arrow(296, 360, 430, 360, C.amber, gAr);
    box(gAr, 436, 342, 120, 40, "text encoder", C.amber, 12);
    const gB = banner(g, "Three views, one image", "the global crop feeds language supervision; the two augmentations feed self-supervision", C.teal, 428);
    return {
      update: function (t) {
        fade(gSrc, t, 0.05, 0.3);
        fade(gCrops, t, 0.25, 0.5);
        fade(gAr, t, 0.45, 0.7);
        fade(gB, t, 0.6, 0.9);
      }
    };
  }

  function scene3(g) {
    const gIn = el("g", { opacity: 0 }, g);
    box(gIn, 70, 150, 150, 44, "global crop", C.blue, 13);
    box(gIn, 70, 212, 150, 44, "view 1", C.violet, 13);
    box(gIn, 70, 274, 150, 44, "view 2", C.violet, 13);
    box(gIn, 70, 348, 150, 44, "caption", C.amber, 13);
    const gEnc = el("g", { opacity: 0 }, g);
    el("rect", { x: 290, y: 168, width: 190, height: 150, rx: 10, fill: C.panel, stroke: C.green, "stroke-width": 1.6 }, gEnc);
    TX(385, 232, "Shared ViT", { fill: C.green, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, gEnc);
    TX(385, 254, "image encoder", { fill: C.green, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gEnc);
    TX(385, 282, "S / B / L, patch 16", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gEnc);
    box(gEnc, 290, 350, 190, 52, "Text transformer", C.amber, 13);
    TX(385, 390, "38M params", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, gEnc);
    const gOut = el("g", { opacity: 0 }, g);
    box(gOut, 550, 160, 170, 52, "proj -> 512-dim", C.blue, 13);
    box(gOut, 550, 246, 170, 52, "MLP -> 256-dim", C.violet, 13);
    TX(635, 286, "3-layer, 4096 hidden", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, gOut);
    const gLoss = el("g", { opacity: 0 }, g);
    box(gLoss, 780, 160, 140, 52, "InfoNCE", C.blue, 14);
    TX(850, 200, "image <-> caption", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, gLoss);
    box(gLoss, 780, 246, 140, 52, "SimCLR loss", C.violet, 14);
    TX(850, 286, "view 1 vs view 2", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, gLoss);
    TX(480, 126, "one scalar:   L = 1.0 * L_simclr + L_clip", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, gLoss);
    const gAr = el("g", { opacity: 0 }, g);
    arrow(224, 172, 286, 210, C.blue, gAr);
    arrow(224, 234, 286, 240, C.violet, gAr);
    arrow(224, 296, 286, 270, C.violet, gAr);
    arrow(224, 370, 286, 374, C.amber, gAr);
    arrow(484, 210, 546, 190, C.green, gAr);
    arrow(484, 260, 546, 268, C.green, gAr);
    arrow(484, 366, 546, 330, C.amber, gAr);
    arrow(724, 186, 776, 186, C.blue, gAr);
    arrow(724, 272, 776, 272, C.violet, gAr);
    const gB = banner(g, "Joint training, one scale knob", "c = 1.0 works as well as tuning; batch 4096, AdamW, mixed precision", C.teal, 436);
    return {
      update: function (t) {
        fade(gIn, t, 0.05, 0.25);
        fade(gEnc, t, 0.2, 0.45);
        fade(gOut, t, 0.4, 0.6);
        fade(gLoss, t, 0.55, 0.75);
        fade(gAr, t, 0.35, 0.65);
        fade(gB, t, 0.7, 0.95);
      }
    };
  }  function scene4(g) {
    const baseY = 384, sc = 2.55;
    const groups = [
      { cx: 220, lab: "zero-shot", clip: 37.6, slip: 42.8, d: "+5.2" },
      { cx: 480, lab: "linear probe", clip: 66.5, slip: 72.1, d: "+5.6" },
      { cx: 740, lab: "finetuned", clip: 80.5, slip: 82.6, d: "+0.1" }
    ];
    const gAx = el("g", { opacity: 0 }, g);
    el("line", { x1: 90, y1: baseY, x2: 890, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, gAx);
    TX(140, 128, "ViT-B/16, 25 epochs on YFCC15M - ImageNet top-1", { fill: C.ink, "font-size": 15, "font-weight": 700 }, gAx);
    el("rect", { x: 620, y: 116, width: 14, height: 14, rx: 3, fill: C.blue }, gAx);
    TX(640, 128, "CLIP only", { fill: C.dim, "font-size": 12 }, gAx);
    el("rect", { x: 730, y: 116, width: 14, height: 14, rx: 3, fill: C.green }, gAx);
    TX(750, 128, "SLIP", { fill: C.dim, "font-size": 12 }, gAx);
    const bars = [];
    groups.forEach(function (gr) {
      const b1 = vbar(g, gr.cx - 44, baseY, gr.clip * sc, C.blue, gr.clip.toFixed(1));
      const b2 = vbar(g, gr.cx + 44, baseY, gr.slip * sc, C.green, gr.slip.toFixed(1));
      const dg = el("g", { opacity: 0 }, g);
      TX(gr.cx + 44, baseY - gr.slip * sc - 26, gr.d, { fill: C.amber, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, dg);
      TX(gr.cx, 410, gr.lab, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, dg);
      bars.push([b1, b2, dg]);
    });
    const gB = banner(g, "Table 2: the gap on ImageNet", "SLIP beats the stronger of CLIP and SimCLR on every metric, at every scale", C.amber, 430);
    return {
      update: function (t) {
        fade(gAx, t, 0.05, 0.25);
        bars.forEach(function (b, i) {
          grow(b[0], t, 0.15 + i * 0.12, 0.35 + i * 0.12);
          grow(b[1], t, 0.25 + i * 0.12, 0.45 + i * 0.12);
          fade(b[2], t, 0.5 + i * 0.1, 0.65 + i * 0.1);
        });
        fade(gB, t, 0.75, 0.95);
      }
    };
  }

  function scene5(g) {
    const baseY = 384, sc = 4.0;
    const groups = [
      { cx: 220, lab: "ViT-S/16 (22M)", clip: 32.7, slip: 38.3, d: "+5.6" },
      { cx: 480, lab: "ViT-B/16 (86M)", clip: 37.6, slip: 42.8, d: "+5.2" },
      { cx: 740, lab: "ViT-L/16 (307M)", clip: 40.4, slip: 46.2, d: "+4.8" }
    ];
    const gAx = el("g", { opacity: 0 }, g);
    el("line", { x1: 90, y1: baseY, x2: 890, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, gAx);
    TX(60, 126, "Zero-shot ImageNet top-1, 25 epochs on YFCC15M", { fill: C.ink, "font-size": 15, "font-weight": 700 }, gAx);
    el("rect", { x: 620, y: 114, width: 14, height: 14, rx: 3, fill: C.blue }, gAx);
    TX(640, 126, "CLIP only", { fill: C.dim, "font-size": 12 }, gAx);
    el("rect", { x: 730, y: 114, width: 14, height: 14, rx: 3, fill: C.green }, gAx);
    TX(750, 126, "SLIP", { fill: C.dim, "font-size": 12 }, gAx);
    const bars = [];
    groups.forEach(function (gr) {
      const b1 = vbar(g, gr.cx - 44, baseY, gr.clip * sc, C.blue, gr.clip.toFixed(1));
      const b2 = vbar(g, gr.cx + 44, baseY, gr.slip * sc, C.green, gr.slip.toFixed(1));
      const dg = el("g", { opacity: 0 }, g);
      TX(gr.cx + 44, baseY - gr.slip * sc - 26, gr.d, { fill: C.amber, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, dg);
      TX(gr.cx, 410, gr.lab, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, dg);
      bars.push([b1, b2, dg]);
    });
    const gNote = el("g", { opacity: 0 }, g);
    TX(480, 152, "finetuned gains are small (+0.1 to +0.4): the synergy lives in zero-shot and linear probing", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, gNote);
    const gB = banner(g, "Bigger encoder, bigger language gain", "100 epochs on YFCC15M is roughly 1200 epochs on ImageNet-1K (Table 3)", C.teal, 434);
    return {
      update: function (t) {
        fade(gAx, t, 0.05, 0.25);
        bars.forEach(function (b, i) {
          grow(b[0], t, 0.15 + i * 0.12, 0.35 + i * 0.12);
          grow(b[1], t, 0.25 + i * 0.12, 0.45 + i * 0.12);
          fade(b[2], t, 0.5 + i * 0.1, 0.65 + i * 0.1);
        });
        fade(gNote, t, 0.6, 0.78);
        fade(gB, t, 0.75, 0.95);
      }
    };
  }

  function scene6(g) {
    const baseY = 384, sc = 4.5;
    const groups = [
      { cx: 300, lab: "ViT-B/16", clip: 34.2, slip: 40.0 },
      { cx: 660, lab: "ViT-L/16", clip: 37.4, slip: 43.0 }
    ];
    const gAx = el("g", { opacity: 0 }, g);
    el("line", { x1: 90, y1: baseY, x2: 890, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, gAx);
    TX(60, 126, "Average top-1 on 26 zero-shot benchmarks, 100 epochs (Table 4)", { fill: C.ink, "font-size": 15, "font-weight": 700 }, gAx);
    el("rect", { x: 620, y: 114, width: 14, height: 14, rx: 3, fill: C.blue }, gAx);
    TX(640, 126, "CLIP only", { fill: C.dim, "font-size": 12 }, gAx);
    el("rect", { x: 730, y: 114, width: 14, height: 14, rx: 3, fill: C.green }, gAx);
    TX(750, 126, "SLIP", { fill: C.dim, "font-size": 12 }, gAx);
    TX(480, 156, "ImageNet, ViT-L 100 epochs: zero-shot 46.2  /  linear 76.0  /  finetuned 84.2 (Table 3)", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, gAx);
    const bars = [];
    groups.forEach(function (gr) {
      const b1 = vbar(g, gr.cx - 44, baseY, gr.clip * sc, C.blue, gr.clip.toFixed(1));
      const b2 = vbar(g, gr.cx + 44, baseY, gr.slip * sc, C.green, gr.slip.toFixed(1));
      const dg = el("g", { opacity: 0 }, g);
      TX(gr.cx, 410, gr.lab, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, dg);
      bars.push([b1, b2, dg]);
    });
    const gB = banner(g, "Headline: the average over 26 datasets", "SLIP-100ep: 34.2 -> 40.0 (ViT-B) and 37.4 -> 43.0 (ViT-L), with finetuning parity", C.amber, 434);
    return {
      update: function (t) {
        fade(gAx, t, 0.05, 0.25);
        bars.forEach(function (b, i) {
          grow(b[0], t, 0.15 + i * 0.14, 0.38 + i * 0.14);
          grow(b[1], t, 0.28 + i * 0.14, 0.5 + i * 0.14);
          fade(b[2], t, 0.55 + i * 0.12, 0.7 + i * 0.12);
        });
        fade(gB, t, 0.78, 0.96);
      }
    };
  }

  const STEPS = [
    { build: scene1, title: "Two ways to learn without labels", subtitle: "CLIP uses text; SimCLR uses augmentations - both train the same kind of backbone", footer: "2021: two strong recipes, no one had combined them.", caption: "CLIP aligns images with captions; SimCLR aligns two augmented views. SLIP asks whether both can train one encoder at once." },
    { build: scene2, title: "One pair, three views", subtitle: "Each image-caption pair on YFCC15M becomes a global crop plus two augmented views", footer: "A light touch: the crop covers 50-100% of the image.", caption: "The crop feeds the CLIP branch; the two SimCLR/MoCo v3-style augmentations feed the self-supervised branch." },
    { build: scene3, title: "One encoder, two heads", subtitle: "Shared ViT image encoder, separate projections, two contrastive losses, one scalar", footer: "Cost: three forwards per image, about 3x the activations.", caption: "Crop and caption meet in a 512-dim space; the two views meet in a 256-dim space; losses are summed with c = 1.0." },
    { build: scene4, title: "Table 2: the gap on ImageNet", subtitle: "ViT-B/16 trained 25 epochs on YFCC15M, evaluated three ways", footer: "Deltas over CLIP-only: +5.2 zero-shot, +5.6 linear, +0.1 finetuned.", caption: "On uncurated web data SLIP beats the stronger of CLIP and SimCLR on every ImageNet column." },
    { build: scene5, title: "Scaling the encoder", subtitle: "Zero-shot top-1 across ViT-S, ViT-B, ViT-L at 25 epochs", footer: "The gain holds at every scale: +5.6, +5.2, +4.8 points.", caption: "Language guidance keeps helping as the model grows; finetuning gains stay small, so the win shows up in frozen features." },
    { build: scene6, title: "Headline: 26 zero-shot benchmarks", subtitle: "Average top-1 over the CLIP paper's benchmark suite at 100 epochs", footer: "SLIP improves the average by ~6 points on both ViT-B and ViT-L.", caption: "Broad zero-shot gains (Table 4) on top of strong ImageNet numbers (Table 3): the paper's headline result." }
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
