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

  function scene1(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 120, width: 840, height: 280, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 150, "3D data before Objaverse was tiny", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const rows = [
      ["ShapeNet (the standard 3D dataset)", 51, "51K models, 55 categories, one platform", C.blue],
      ["AI2-THOR simulator assets", 2, "~2K objects in ~100 types", C.amber],
      ["Embodied-AI training scenes", 1, "a few dozen to ~1,000 scenes", C.amber],
      ["Text-3D pairs (Text2Shape)", 75, "75K text-shape pairs, chairs & tables", C.violet]
    ];
    const rowGs = [];
    rows.forEach(function (r, i) {
      const rg = el("g", { opacity: 0 }, panel);
      const y = 176 + i * 46;
      TX(90, y + 14, r[0], { fill: C.ink, "font-size": 13, "font-weight": 700 }, rg);
      TX(90, y + 32, r[2], { fill: C.dim, "font-size": 11 }, rg);
      const w = Math.max(10, r[1] * 3);
      el("rect", { x: 620, y: y + 6, width: w, height: 20, rx: 4, fill: r[3], opacity: 0.8 }, rg);
      TX(632 + w, y + 21, r[1] >= 51 ? (r[1] + "K") : (r[1] <= 2 ? "~2K" : "~1K"), { fill: C.ink, "font-size": 11, "font-weight": 700 }, rg);
      rowGs.push(rg);
    });
    TX(90, 380, "Meanwhile: LAION-5B images, WebText pages, 164k LVIS images - 3D never got its ImageNet moment", { fill: C.dim, "font-size": 12 }, panel);
    const b = banner(g, "The missing corpus", "no large, diverse, legally usable 3D data existed anywhere", C.red, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        rowGs.forEach(function (rg, i) { fade(rg, t, 0.16 + i * 0.1, 0.28 + i * 0.1); });
        fade(b, t, 0.66, 0.8);
      }
    };
  }

  function scene2(root) {
    const g = el("g", {}, root);
    const flow = el("g", { opacity: 0 }, g);
    const steps = [
      ["Sketchfab API", "web 3D marketplace", 90],
      ["License filter", "Creative Commons only", 350],
      ["818K meshes", "2012-2022 uploads", 610]
    ];
    steps.forEach(function (s, i) {
      el("rect", { x: s[2], y: 150, width: 240, height: 76, rx: 8, fill: C.panel2, stroke: C.line }, flow);
      TX(s[2] + 120, 180, s[0], { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, flow);
      TX(s[2] + 120, 202, s[1], { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, flow);
      if (i < 2) arrow(s[2] + 244, 188, s[2] + 256, 188, C.blue, flow);
    });
    const meta = el("g", { opacity: 0 }, g);
    el("rect", { x: 90, y: 260, width: 760, height: 96, rx: 8, fill: C.panel, stroke: C.line }, meta);
    TX(470, 286, "Every asset keeps its creator metadata", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, meta);
    const chips = ["name", "18 categories", "2.35M+ tags", "descriptions", "rigs", "animations", "environments"];
    chips.forEach(function (c, i) {
      const cw = c.length * 8 + 24;
      const x = 116 + i * 104;
      el("rect", { x: x, y: 306, width: cw, height: 30, rx: 15, fill: C.panel2, stroke: C.line }, meta);
      TX(x + cw / 2, 326, c, { fill: C.teal, "font-size": 11, "text-anchor": "middle" }, meta);
    });
    const stat = el("g", { opacity: 0 }, g);
    TX(480, 386, "100K+ artists  |  ~21K WordNet entities  |  200K+ uploads in 2021 alone", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, stat);
    const b = banner(g, "Harvest the web, keep the license", "818K assets - about 16x ShapeNet, with text supervision for free", C.green, 420);
    return {
      update: function (t) {
        fade(flow, t, 0.05, 0.2);
        fade(meta, t, 0.3, 0.45);
        fade(stat, t, 0.5, 0.62);
        fade(b, t, 0.72, 0.86);
      }
    };
  }

  function scene3(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 120, width: 560, height: 280, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(340, 150, "From 818K noisy objects to clean LVIS labels", { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, panel);
    // left: 818K cloud of dots
    const cloud = el("g", { opacity: 0 }, panel);
    const dots = [[120, 220], [150, 260], [130, 310], [170, 230], [160, 340], [200, 280], [190, 200], [210, 350], [140, 370], [180, 310]];
    dots.forEach(function (d) {
      el("circle", { cx: d[0], cy: d[1], r: 5, fill: C.dim, opacity: 0.7 }, cloud);
    });
    TX(165, 385 - 10, "818K objects", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, cloud);
    // middle: CLIP funnel
    const funnel = el("g", { opacity: 0 }, panel);
    arrow(240, 290, 300, 290, C.blue, funnel);
    TX(270, 278, "CLIP ranks", { fill: C.blue, "font-size": 11, "text-anchor": "middle" }, funnel);
    TX(270, 306, "500 per cat", { fill: C.blue, "font-size": 11, "text-anchor": "middle" }, funnel);
    // right: verified objects
    const ver = el("g", { opacity: 0 }, panel);
    [[330, 230], [380, 260], [340, 300], [395, 330], [350, 360]].forEach(function (d) {
      el("rect", { x: d[0], y: d[1], width: 34, height: 26, rx: 4, fill: "none", stroke: C.green, "stroke-width": 2 }, ver);
    });
    TX(430, 250, "humans verify", { fill: C.green, "font-size": 12 }, ver);
    TX(430, 270, "unique labels only", { fill: C.green, "font-size": 12 }, ver);
    TX(340, 176, "1,156 LVIS categories", { fill: C.violet, "font-size": 12, "text-anchor": "middle" }, ver);
    // right column facts
    const facts = el("g", { opacity: 0 }, g);
    const fr = [["47K", "objects kept in Objaverse-LVIS"], ["1,156", "LVIS categories covered"], ["500", "candidates retrieved per category"], ["1,230", "LVIS categories in total"]];
    fr.forEach(function (f, i) {
      const y = 130 + i * 66;
      el("rect", { x: 650, y: y, width: 250, height: 56, rx: 8, fill: C.panel2, stroke: C.line }, facts);
      TX(668, y + 26, f[0], { fill: C.teal, "font-size": 18, "font-weight": 800 }, facts);
      TX(668, y + 44, f[1], { fill: C.dim, "font-size": 11 }, facts);
    });
    const b = banner(g, "One corpus, a benchmark vocabulary", "same LVIS labels the segmentation benchmark uses", C.blue, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        fade(cloud, t, 0.14, 0.26);
        fade(funnel, t, 0.28, 0.4);
        fade(ver, t, 0.42, 0.56);
        fade(facts, t, 0.5, 0.64);
        fade(b, t, 0.74, 0.88);
      }
    };
  }

  function scene4(root) {
    const g = el("g", {}, root);
    // left: render views
    const rend = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 120, width: 260, height: 280, rx: 10, fill: C.panel, stroke: C.line }, rend);
    TX(190, 148, "Render once, cache", { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, rend);
    for (let i = 0; i < 5; i++) {
      const x = 82 + (i % 3) * 76, y = 170 + Math.floor(i / 3) * 76;
      el("rect", { x: x, y: y, width: 60, height: 56, rx: 6, fill: C.panel2, stroke: C.line }, rend);
      el("circle", { cx: x + 30, cy: y + 28, r: 14, fill: C.violet, opacity: 0.75 }, rend);
    }
    TX(190, 356, "5 views per 3D object,", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, rend);
    TX(190, 372, "masks come for free", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, rend);
    // middle: paste
    const paste = el("g", { opacity: 0 }, g);
    el("rect", { x: 360, y: 120, width: 260, height: 280, rx: 10, fill: C.panel, stroke: C.line }, paste);
    TX(490, 148, "Paste onto LVIS images", { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, paste);
    el("rect", { x: 385, y: 170, width: 210, height: 130, rx: 6, fill: C.panel2, stroke: C.line }, paste);
    TX(490, 230, "LVIS photo", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, paste);
    el("rect", { x: 400, y: 185, width: 55, height: 45, rx: 4, fill: C.green, opacity: 0.5 }, paste);
    el("rect", { x: 520, y: 235, width: 55, height: 45, rx: 4, fill: C.green, opacity: 0.5 }, paste);
    TX(490, 330, "probability 0.5 per image;", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, paste);
    TX(490, 346, "1-3 objects, random scale,", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, paste);
    TX(490, 362, "random translation, masks merged", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, paste);
    // right: result
    const res = el("g", { opacity: 0 }, g);
    el("rect", { x: 660, y: 120, width: 240, height: 280, rx: 10, fill: C.panel, stroke: C.line }, res);
    TX(780, 148, "Fine-tune GOL Mask R-CNN", { fill: C.ink, "font-size": 13, "font-weight": 800, "text-anchor": "middle" }, res);
    TX(780, 180, "24 epochs, batch 64", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, res);
    TX(780, 216, "APr (rare cats)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, res);
    el("rect", { x: 690, y: 232, width: 130, height: 18, rx: 3, fill: C.blue, opacity: 0.6 }, res);
    TX(830, 246, "21.4", { fill: C.ink, "font-size": 11 }, res);
    el("rect", { x: 690, y: 258, width: 150, height: 18, rx: 3, fill: C.green }, res);
    TX(850, 272, "21.8", { fill: C.ink, "font-size": 11 }, res);
    TX(780, 316, "AP 27.7 -> 28.3", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, res);
    TX(780, 336, "APf 30.4 -> 31.1", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, res);
    TX(780, 366, "every split improves", { fill: C.green, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, res);
    arrow(320, 260, 360, 260, C.blue, g);
    arrow(620, 260, 660, 260, C.blue, g);
    const b = banner(g, "Free labels from free geometry", "the rare-category long tail drinks from a 3D corpus", C.green, 420);
    return {
      update: function (t) {
        fade(rend, t, 0.05, 0.18);
        fade(paste, t, 0.24, 0.38);
        fade(res, t, 0.44, 0.6);
        fade(b, t, 0.72, 0.86);
      }
    };
  }

  function scene5(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 120, width: 540, height: 280, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(330, 148, "Procedural houses, furnished at scale", { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, panel);
    // two rooms
    el("rect", { x: 90, y: 170, width: 220, height: 150, rx: 6, fill: C.panel2, stroke: C.line }, panel);
    TX(200, 196, "ProcTHOR before", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, panel);
    el("rect", { x: 110, y: 230, width: 40, height: 50, fill: C.line }, panel);
    el("rect", { x: 180, y: 250, width: 30, height: 30, fill: C.line }, panel);
    el("rect", { x: 350, y: 170, width: 220, height: 150, rx: 6, fill: C.panel2, stroke: C.line }, panel);
    TX(460, 196, "with Objaverse", { fill: C.teal, "font-size": 12, "text-anchor": "middle" }, panel);
    const items = [[370, 220, C.green], [400, 240, C.violet], [430, 225, C.amber], [465, 245, C.green], [500, 222, C.violet], [530, 248, C.amber], [385, 275, C.amber], [445, 285, C.green], [505, 278, C.violet]];
    items.forEach(function (it) {
      el("rect", { x: it[0], y: it[1], width: 20, height: 20, rx: 3, fill: it[2], opacity: 0.8 }, panel);
    });
    TX(200, 348, "~2K assets, ~100 types", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, panel);
    TX(460, 348, "36K assets, 1.1K types", { fill: C.teal, "font-size": 11, "text-anchor": "middle" }, panel);
    TX(330, 380, "10,080 houses generated; objects decimated to 5K vertices,", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, panel);
    TX(330, 394, "size-corrected (bookcases <= 2m, forks <= 0.18m), colliders baked", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, panel);
    // right: nav task + result
    const nav = el("g", { opacity: 0 }, g);
    el("rect", { x: 640, y: 120, width: 260, height: 280, rx: 10, fill: C.panel, stroke: C.line }, nav);
    TX(770, 148, "Open-vocab ObjectNav", { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, nav);
    TX(770, 186, '"a victorian-monobike', { fill: C.teal, "font-size": 12, "text-anchor": "middle" }, nav);
    TX(770, 204, 'motorcycle"', { fill: C.teal, "font-size": 12, "text-anchor": "middle" }, nav);
    TX(770, 230, "agent walks, looks, and stops", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, nav);
    TX(770, 248, "when the object is in sight", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, nav);
    TX(770, 290, "Success rate", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, nav);
    el("rect", { x: 670, y: 302, width: 26, height: 16, rx: 3, fill: C.dim, opacity: 0.6 }, nav);
    TX(706, 315, "random: 5.1%", { fill: C.ink, "font-size": 11 }, nav);
    el("rect", { x: 670, y: 326, width: 100, height: 16, rx: 3, fill: C.blue, opacity: 0.8 }, nav);
    TX(780, 339, "18M steps: 19.9%", { fill: C.ink, "font-size": 11 }, nav);
    el("rect", { x: 670, y: 350, width: 166, height: 16, rx: 3, fill: C.green }, nav);
    TX(770, 388, "460M steps: 33.0%", { fill: C.green, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, nav);
    const b = banner(g, "20 target categories become open vocabulary", "50x more categories, 18x more assets in the simulator", C.blue, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        fade(nav, t, 0.24, 0.4);
        fade(b, t, 0.68, 0.82);
      }
    };
  }

  function scene6(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 110, width: 840, height: 300, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 140, "CLIP 0-shot Top-1: canonical vs random views (LVIS categories)", { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, panel);
    const rows = [
      ["OpenAI RN50", 21.4, 43.9],
      ["OpenAI ViT-L/14", 29.1, 52.3],
      ["LAION-400M ViT-B/32", 24.1, 46.9],
      ["LAION-2B ViT-L/14", 32.9, 52.1],
      ["LAION-2B ViT-H/14", 32.3, 50.1]
    ];
    const zeroX = 290, scale = 7.5;
    const barGs = [];
    rows.forEach(function (r, i) {
      const bg = el("g", { opacity: 0 }, panel);
      const y = 168 + i * 42;
      TX(zeroX - 12, y + 12, r[0], { fill: C.dim, "font-size": 12, "text-anchor": "end" }, bg);
      el("rect", { x: zeroX, y: y, width: r[2] * scale, height: 10, rx: 3, fill: C.blue, opacity: 0.75 }, bg);
      el("rect", { x: zeroX, y: y + 13, width: r[1] * scale, height: 10, rx: 3, fill: C.red, opacity: 0.85 }, bg);
      TX(zeroX + r[2] * scale + 6, y + 9, r[2].toFixed(1), { fill: C.ink, "font-size": 10 }, bg);
      TX(zeroX + r[1] * scale + 6, y + 22, r[1].toFixed(1), { fill: C.ink, "font-size": 10 }, bg);
      barGs.push(bg);
    });
    el("rect", { x: 660, y: 152, width: 12, height: 12, rx: 3, fill: C.blue, opacity: 0.75 }, panel);
    TX(678, 162, "correct from any orientation", { fill: C.dim, "font-size": 11 }, panel);
    el("rect", { x: 660, y: 172, width: 12, height: 12, rx: 3, fill: C.red, opacity: 0.85 }, panel);
    TX(678, 182, "correct only from random view", { fill: C.dim, "font-size": 11 }, panel);
    const b = banner(g, "Every model loses ~20 points on odd views", "bigger pretraining and bigger ViTs do not fix canonical-view bias", C.red, 424);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        barGs.forEach(function (bg, i) { fade(bg, t, 0.18 + i * 0.1, 0.3 + i * 0.1); });
        fade(b, t, 0.76, 0.9);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "3D data was tiny",
      subtitle: "ShapeNet's 51K models could not feed a data-hungry field",
      footer: "Language, images and video had web-scale corpora; 3D never got its ImageNet moment"
    },
    {
      build: scene2,
      title: "Harvest from the web",
      subtitle: "Sketchfab's public API, filtered to Creative Commons licenses",
      footer: "818K meshes with names, tags and descriptions - ~16x ShapeNet, legally reusable"
    },
    {
      build: scene3,
      title: "Clean labels via LVIS",
      subtitle: "CLIP retrieves 500 candidates per category; humans verify",
      footer: "Objaverse-LVIS: 47K objects uniquely assigned to 1,156 LVIS categories"
    },
    {
      build: scene4,
      title: "Copy-paste augmentation",
      subtitle: "Rendered 3D views pasted onto LVIS photos carry perfect masks",
      footer: "24 finetuning epochs lift AP, APr and APf of GOL Mask R-CNN on LVIS"
    },
    {
      build: scene5,
      title: "Houses for embodied AI",
      subtitle: "10,080 procedural ProcTHOR homes furnished with 36K Objaverse assets",
      footer: "Open-vocabulary ObjectNav: 19.9% success, rising to 33.0% with more training"
    },
    {
      build: scene6,
      title: "Robustness exposed",
      subtitle: "Rendering free 3D geometry builds a rotation-robustness benchmark",
      footer: "CLIP loses 18-23 Top-1 points from canonical to random views, at every scale"
    }
  ];
  function mount(host) {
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
