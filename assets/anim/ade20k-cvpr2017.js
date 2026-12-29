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

  // scene 1: three levels of scene understanding
  function scene1(root) {
    const g = el("g", {}, root);
    const txt = el("g", { opacity: 0 }, g);
    TX(80, 130, "To act in a scene, a model must know three things at once:", { fill: C.dim, "font-size": 15 }, txt);
    const cards = [
      ["STUFF", "sky, wall, floor, road", "amorphous regions - no clear count", C.blue],
      ["OBJECTS", "sofa, cup, car, person", "discrete, countable things", C.green],
      ["PARTS", "chair seat, cup handle, wheel rim", "parts of parts, hierarchy depth 3", C.violet]
    ];
    const cgs = cards.map(function (c, i) {
      const cg = el("g", { opacity: 0 }, g);
      const x = 80 + i * 285;
      el("rect", { x: x, y: 160, width: 260, height: 150, rx: 10, fill: C.panel, stroke: c[3], "stroke-width": 1.5 }, cg);
      TX(x + 130, 196, c[0], { fill: c[3], "font-size": 17, "font-weight": 800, "text-anchor": "middle" }, cg);
      TX(x + 130, 230, c[1], { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, cg);
      TX(x + 130, 260, c[2], { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, cg);
      return cg;
    });
    const old = el("g", { opacity: 0 }, g);
    el("rect", { x: 80, y: 340, width: 800, height: 60, rx: 8, fill: C.panel2, stroke: C.line }, old);
    TX(480, 364, "Existing datasets covered slices only:", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, old);
    TX(480, 384, "Pascal-Context: 20 objects / 40 parts   \u00b7   SUN: noisy object labels   \u00b7   OpenSurfaces: materials only", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, old);
    const b = banner(g, "ADE20K: all three levels, densely labeled", "25,210 images with objects, parts, and parts of parts annotated per pixel", C.teal, 436);
    return {
      update: function (t) {
        fade(txt, t, 0.04, 0.16);
        cgs.forEach(function (cg, i) { fade(cg, t, 0.12 + i * 0.11, 0.26 + i * 0.11); });
        fade(old, t, 0.45, 0.6);
        fade(b, t, 0.7, 0.86);
      }
    };
  }

  // scene 2: dataset stats
  function scene2(root) {
    const g = el("g", {}, root);
    const splits = [["20,210", "train"], ["2,000", "validation"], ["3,000", "test"]];
    const sp = splits.map(function (s, i) {
      const sg = el("g", { opacity: 0 }, g);
      const x = 100 + i * 270;
      el("rect", { x: x, y: 130, width: 230, height: 100, rx: 10, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, sg);
      TX(x + 115, 176, s[0], { fill: C.ink, "font-size": 26, "font-weight": 800, "text-anchor": "middle" }, sg);
      TX(x + 115, 208, "images \u00b7 " + s[1], { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, sg);
      return sg;
    });
    const src = el("g", { opacity: 0 }, g);
    el("rect", { x: 100, y: 256, width: 770, height: 44, rx: 8, fill: C.panel2, stroke: C.line }, src);
    TX(485, 276, "Sources: LabelMe + SUN + Places, spanning the 900 SUN scene categories", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, src);
    TX(485, 293, "one expert annotator \u00b7 19.5 instances and 10.5 object classes per image on average", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, src);
    const hier = el("g", { opacity: 0 }, g);
    el("rect", { x: 100, y: 322, width: 370, height: 66, rx: 8, fill: C.panel, stroke: C.violet, "stroke-width": 1.5 }, hier);
    TX(285, 346, "Part hierarchy, depth 3", { fill: C.violet, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, hier);
    TX(285, 370, "rim  \u2208  wheel  \u2208  car", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, hier);
    const cons = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 322, width: 370, height: 66, rx: 8, fill: C.panel, stroke: C.amber, "stroke-width": 1.5 }, cons);
    TX(685, 346, "Re-annotated after 6 months", { fill: C.amber, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, cons);
    TX(685, 370, "82.4% of pixels keep the same label", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, cons);
    const b = banner(g, "3-6x the object-class diversity of COCO or ImageNet scenes", "one new object class appears every ~300 segmented instances", C.green, 436);
    return {
      update: function (t) {
        sp.forEach(function (sg, i) { fade(sg, t, 0.05 + i * 0.09, 0.18 + i * 0.09); });
        fade(src, t, 0.3, 0.45);
        fade(hier, t, 0.48, 0.62);
        fade(cons, t, 0.58, 0.72);
        fade(b, t, 0.76, 0.9);
      }
    };
  }

  // scene 3: the long-tail pixel problem
  function scene3(root) {
    const g = el("g", {}, root);
    const box = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 125, width: 820, height: 180, rx: 10, fill: C.panel, stroke: C.amber, "stroke-width": 1.5 }, box);
    TX(480, 157, "The pixel budget is wildly unbalanced", { fill: C.amber, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, box);
    el("rect", { x: 110, y: 185, width: 500, height: 34, rx: 4, fill: C.blue, opacity: 0.85 }, box);
    TX(622, 208, "stuff classes: > 40% of pixels", { fill: C.blue, "font-size": 13, "font-weight": 700 }, box);
    el("rect", { x: 110, y: 235, width: 4, height: 34, rx: 2, fill: C.red }, box);
    TX(130, 258, "tail objects (vase, microwave): 0.03% of pixels", { fill: C.red, "font-size": 13, "font-weight": 700 }, box);
    TX(480, 296, "a flat network is dominated by the few huge classes; spatial relations are ignored", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, box);
    const idea = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 330, width: 820, height: 60, rx: 8, fill: C.panel2, stroke: C.teal, "stroke-width": 1.5 }, idea);
    TX(480, 356, "Fix: decompose the prediction into streams - one per level", { fill: C.teal, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, idea);
    TX(480, 378, "stuff \u2192 objects \u2192 parts, each stream handling its own statistics", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, idea);
    const b = banner(g, "Long tail in frequency, and in pixels", "rare objects have less training data and more visual complexity than stuff", C.violet, 436);
    return {
      update: function (t) {
        fade(box, t, 0.05, 0.25);
        fade(idea, t, 0.45, 0.62);
        fade(b, t, 0.72, 0.88);
      }
    };
  }

  // scene 4: the Cascade Segmentation Module
  function scene4(root) {
    const g = el("g", {}, root);
    const img = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 225, width: 120, height: 60, rx: 8, fill: C.panel2, stroke: C.line }, img);
    TX(120, 250, "image", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, img);
    TX(120, 270, "384\u00d7384", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, img);
    const bb = el("g", { opacity: 0 }, g);
    el("rect", { x: 230, y: 225, width: 130, height: 60, rx: 8, fill: C.panel, stroke: C.dim, "stroke-width": 1.5 }, bb);
    TX(295, 250, "shared", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, bb);
    TX(295, 270, "backbone", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, bb);
    arrow(184, 255, 226, 255, C.dim, img);
    const stuff = el("g", { opacity: 0 }, g);
    el("rect", { x: 430, y: 150, width: 170, height: 64, rx: 8, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, stuff);
    TX(515, 176, "Stuff stream", { fill: C.blue, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, stuff);
    TX(515, 198, "stuff classes + foreground", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, stuff);
    const obj = el("g", { opacity: 0 }, g);
    el("rect", { x: 430, y: 300, width: 170, height: 64, rx: 8, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, obj);
    TX(515, 326, "Object stream", { fill: C.green, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, obj);
    TX(515, 348, "115 discrete classes", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, obj);
    arrow(364, 240, 426, 186, C.blue, stuff);
    arrow(364, 270, 426, 328, C.green, obj);
    const objm = el("g", { opacity: 0 }, g);
    arrow(515, 218, 515, 296, C.amber, objm);
    TX(530, 262, "objectness map", { fill: C.amber, "font-size": 12, "font-weight": 700 }, objm);
    TX(530, 278, "(foreground prob.)", { fill: C.dim, "font-size": 10 }, objm);
    const part = el("g", { opacity: 0 }, g);
    el("rect", { x: 430, y: 380, width: 170, height: 44, rx: 8, fill: C.panel, stroke: C.violet, "stroke-width": 1.5, "stroke-dasharray": "5,4" }, part);
    TX(515, 398, "Part stream (optional)", { fill: C.violet, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, part);
    TX(515, 414, "parts on object score maps", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, part);
    arrow(515, 368, 515, 376, C.violet, part);
    const merge = el("g", { opacity: 0 }, g);
    el("rect", { x: 690, y: 210, width: 210, height: 100, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 2 }, merge);
    TX(795, 248, "Full scene parse", { fill: C.teal, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, merge);
    TX(795, 274, "one forward pass,", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, merge);
    TX(795, 290, "all levels merged", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, merge);
    arrow(604, 182, 686, 236, C.teal, merge);
    arrow(604, 332, 686, 284, C.teal, merge);
    const b = banner(g, "Losses are summed and trained end to end", "L = L_stuff + L_object (+ L_part)   \u00b7   SGD lr 0.001, momentum 0.9", C.amber, 436);
    return {
      update: function (t) {
        fade(img, t, 0.04, 0.14);
        fade(bb, t, 0.12, 0.24);
        fade(stuff, t, 0.24, 0.38);
        fade(objm, t, 0.36, 0.48);
        fade(obj, t, 0.44, 0.58);
        fade(part, t, 0.56, 0.68);
        fade(merge, t, 0.62, 0.76);
        fade(b, t, 0.78, 0.92);
      }
    };
  }

  // scene 5: SceneParse150 benchmark
  function scene5(root) {
    const g = el("g", {}, root);
    const big = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 130, width: 340, height: 130, rx: 10, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, big);
    TX(240, 172, "150 classes", { fill: C.ink, "font-size": 24, "font-weight": 800, "text-anchor": "middle" }, big);
    TX(240, 202, "largest total pixel ratio in ADE20K", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, big);
    TX(240, 224, "images rescaled to short side 512", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, big);
    const split = el("g", { opacity: 0 }, g);
    el("rect", { x: 450, y: 130, width: 200, height: 60, rx: 8, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, split);
    TX(550, 156, "35 stuff classes", { fill: C.blue, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, split);
    TX(550, 178, "60.92% of pixels", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, split);
    const split2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 450, y: 200, width: 200, height: 60, rx: 8, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, split2);
    TX(550, 226, "115 object classes", { fill: C.green, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, split2);
    TX(550, 248, "31.83% of pixels", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, split2);
    const cov = el("g", { opacity: 0 }, g);
    el("rect", { x: 690, y: 130, width: 200, height: 130, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 2 }, cov);
    TX(790, 180, "92.75%", { fill: C.teal, "font-size": 26, "font-weight": 800, "text-anchor": "middle" }, cov);
    TX(790, 208, "of all annotated", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, cov);
    TX(790, 226, "pixels covered", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, cov);
    const why = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 300, width: 820, height: 80, rx: 8, fill: C.panel2, stroke: C.line }, why);
    TX(480, 330, "Why mean IoU and not just pixel accuracy?", { fill: C.amber, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, why);
    TX(480, 356, "pixel accuracy is biased toward 'wall' and 'floor'; mean IoU weighs every class equally", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, why);
    const b = banner(g, "MIT SceneParse150 becomes a standard benchmark", "trained and compared with SegNet, FCN-8s and DilatedNet baselines", C.blue, 436);
    return {
      update: function (t) {
        fade(big, t, 0.05, 0.2);
        fade(split, t, 0.2, 0.34);
        fade(split2, t, 0.3, 0.44);
        fade(cov, t, 0.44, 0.58);
        fade(why, t, 0.58, 0.72);
        fade(b, t, 0.76, 0.9);
      }
    };
  }

  // scene 6: headline Table 2
  function scene6(root) {
    const g = el("g", {}, root);
    const rows = [
      ["Cascade-DilatedNet", 0.3490, C.teal, "best everywhere"],
      ["DilatedNet", 0.3231, C.amber, ""],
      ["FCN-8s", 0.2939, C.blue, ""],
      ["Cascade-SegNet", 0.2751, C.violet, "+6 pts over SegNet"],
      ["SegNet", 0.2164, C.dim, ""]
    ];
    const zeroX = 280, scale = 1400;
    const rowGs = rows.map(function (r, i) {
      const rg = el("g", { opacity: 0 }, g);
      const y = 126 + i * 56;
      const w = r[1] * scale;
      TX(266, y + 22, r[0], { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "end" }, rg);
      el("rect", { x: zeroX, y: y, width: w, height: 30, rx: 4, fill: r[2], opacity: 0.85 }, rg);
      const lab = r[1].toFixed(4) + (r[3] ? "   " + r[3] : "");
      TX(zeroX + w + 10, y + 21, lab, { fill: C.ink, "font-size": 12, "font-weight": 700 }, rg);
      return rg;
    });
    el("line", { x1: zeroX, y1: 118, x2: zeroX, y2: 404, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(zeroX + 6, 420, "mean IoU on SceneParse150 validation (Table 2)", { fill: C.dim, "font-size": 12 }, g);
    const b = banner(g, "Cascade beats its own baselines", "objects IoU 0.3080 \u2192 0.3401; part stream adds 55.47% accuracy over 8 objects", C.teal, 436);
    return {
      update: function (t) {
        rowGs.forEach(function (rg, i) { fade(rg, t, 0.06 + i * 0.1, 0.2 + i * 0.1); });
        fade(b, t, 0.72, 0.88);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "Scene parsing needs three levels at once",
      subtitle: "Stuff, discrete objects, and their parts — most datasets only had one",
      footer: "ADE20K annotates all three levels for every image."
    },
    {
      build: scene2,
      title: "20,210 images, dense pixel labels, one expert",
      subtitle: "Sources: LabelMe + SUN + Places; single-annotator consistency checked",
      footer: "19.5 instances per image — 3-6x the diversity of COCO / ImageNet scenes."
    },
    {
      build: scene3,
      title: "The long-tail pixel problem",
      subtitle: "Stuff (walls, sky) dominates pixels; rare object tail is tiny",
      footer: "Pixel accuracy alone is biased — rare classes vanish from the metric."
    },
    {
      build: scene4,
      title: "Cascade Segmentation Module",
      subtitle: "Stuff stream + object stream + optional part stream, one loss",
      footer: "Object stream is conditioned on the stuff stream via an objectness map."
    },
    {
      build: scene5,
      title: "SceneParse150 benchmark",
      subtitle: "150 classes = 35 stuff + 115 objects, covering 92.75% of pixels",
      footer: "Mean IoU weighs every class equally — unlike raw pixel accuracy."
    },
    {
      build: scene6,
      title: "Headline result: cascade wins on every metric",
      subtitle: "Table 2 — mean IoU on SceneParse150 validation set",
      footer: "Cascade-DilatedNet tops all metrics; cascade adds +6 pts mIoU to SegNet."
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
