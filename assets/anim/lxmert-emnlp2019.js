(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(x, y, txt, attrs, parent) {
    const t = el("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = txt;
    return t;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { t = clamp01(t); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease((t - a) / (b - a)); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44",
    ink: "#e8eefc", dim: "#93a3c0", line: "#33415e",
    blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };

  // scene 1: masked language modeling with the picture watching
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Pre-training task 1: masked language modeling — with the image watching", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    // left: image panel with detected objects
    const img = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 140, width: 320, height: 260, rx: 10, fill: C.panel2, stroke: C.line }, img);
    el("circle", { cx: 320, cy: 172, r: 16, fill: C.amber, opacity: 0.85 }, img);
    // child: head + body + arms
    el("circle", { cx: 130, cy: 220, r: 22, fill: C.blue }, img);
    el("line", { x1: 130, y1: 242, x2: 130, y2: 320, stroke: C.blue, "stroke-width": 8, "stroke-linecap": "round" }, img);
    el("line", { x1: 130, y1: 268, x2: 205, y2: 300, stroke: C.blue, "stroke-width": 7, "stroke-linecap": "round" }, img);
    el("line", { x1: 130, y1: 320, x2: 105, y2: 372, stroke: C.blue, "stroke-width": 7, "stroke-linecap": "round" }, img);
    el("line", { x1: 130, y1: 320, x2: 158, y2: 372, stroke: C.blue, "stroke-width": 7, "stroke-linecap": "round" }, img);
    // carrot
    el("polygon", { points: "230,300 262,300 246,362", fill: "#fb923c" }, img);
    el("line", { x1: 240, y1: 300, x2: 232, y2: 282, stroke: C.green, "stroke-width": 5, "stroke-linecap": "round" }, img);
    el("line", { x1: 250, y1: 300, x2: 252, y2: 280, stroke: C.green, "stroke-width": 5, "stroke-linecap": "round" }, img);
    el("rect", { x: 96, y: 190, width: 74, height: 196, rx: 6, fill: "none", stroke: C.green, "stroke-dasharray": "5 4" }, img);
    TX(96, 404, "person 0.99", { fill: C.green, "font-size": 12.5, "font-weight": 700 }, img);
    el("rect", { x: 214, y: 272, width: 62, height: 100, rx: 6, fill: "none", stroke: C.green, "stroke-dasharray": "5 4" }, img);
    TX(214, 390, "carrot 0.97", { fill: C.green, "font-size": 12.5, "font-weight": 700 }, img);
    // right: token row
    const toks = el("g", { opacity: 0 }, g);
    el("rect", { x: 400, y: 140, width: 520, height: 260, rx: 10, fill: C.panel, stroke: C.line }, toks);
    TX(420, 168, "Question with one word masked:", { fill: C.dim, "font-size": 13 }, toks);
    const words = ["Who", "is", "[MASK]", "the", "carrot", "?"];
    const maskChip = el("g", {}, toks);
    words.forEach(function (w, i) {
      const x = 424 + i * 82;
      const isMask = w === "[MASK]";
      el("rect", { x: x, y: 184, width: 72, height: 34, rx: 7, fill: isMask ? "#3a2c14" : C.panel2, stroke: isMask ? C.amber : C.line }, isMask ? maskChip : toks);
      if (!isMask) TX(x + 36, 206, w, { fill: C.ink, "font-size": 14, "text-anchor": "middle", "font-weight": 600 }, toks);
    });
    const maskTxt = TX(624, 206, "[MASK]", { fill: C.amber, "font-size": 14, "text-anchor": "middle", "font-weight": 800 }, maskChip);
    const solvedTxt = el("text", { x: 624, y: 206, "text-anchor": "middle", "font-size": 14, "font-weight": 800, fill: C.green, opacity: 0 }, maskChip);
    solvedTxt.textContent = "eating";
    TX(420, 248, "Predicted verb distribution:", { fill: C.dim, "font-size": 13 }, toks);
    const cands = [["eating", 0.34, C.green], ["holding", 0.21, C.blue], ["biting", 0.13, C.violet], ["seeing", 0.06, C.dim]];
    cands.forEach(function (cd, i) {
      const y = 262 + i * 26;
      TX(420, y + 13, cd[0], { fill: C.ink, "font-size": 13 }, toks);
      el("rect", { x: 500, y: y, width: 300 * cd[1] / 0.34, height: 16, rx: 4, fill: cd[2], opacity: 0.85 }, toks);
      TX(812, y + 13, cd[1].toFixed(2), { fill: C.dim, "font-size": 12.5 }, toks);
    });
    // cross-attention arcs from objects to the mask
    const arcs = el("g", { opacity: 0 }, g);
    el("path", { d: "M 245 320 Q 400 150 452 196", fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5" }, arcs);
    el("path", { d: "M 170 250 Q 330 110 448 192", fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0.6 }, arcs);
    TX(300, 436, "teal arrows: cross-attention — image objects attend to the masked token", { fill: C.teal, "font-size": 13, "text-anchor": "middle" }, arcs);
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 448, width: 880, height: 40, rx: 8, fill: C.panel2 }, strip);
    TX(480, 473, "Words alone could guess many verbs — the picture picks “eating”, and the same trick grounds every other task.", { fill: C.dim, "font-size": 13.5, "text-anchor": "middle" }, strip);
    return {
      update: function (t) {
        img.setAttribute("opacity", seg(t, 0, 0.15));
        toks.setAttribute("opacity", seg(t, 0.15, 0.3));
        arcs.setAttribute("opacity", seg(t, 0.35, 0.5));
        const s = seg(t, 0.6, 0.75);
        solvedTxt.setAttribute("opacity", s);
        maskTxt.setAttribute("opacity", 1 - s);
        strip.setAttribute("opacity", seg(t, 0.75, 0.9));
      }
    };
  }

  // scene 2: the three encoders
  function scene2(root) {
    const g = el("g", {}, root);
    TX(300, 124, "Architecture (Figure 1): three encoders", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const inRow = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 400, width: 230, height: 52, rx: 9, fill: C.panel2, stroke: C.line }, inRow);
    TX(175, 421, "Image → 36 RoI features", { fill: C.ink, "font-size": 13.5, "text-anchor": "middle", "font-weight": 700 }, inRow);
    TX(175, 440, "(Faster R-CNN, box + class)", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, inRow);
    el("rect", { x: 370, y: 400, width: 230, height: 52, rx: 9, fill: C.panel2, stroke: C.line }, inRow);
    TX(485, 421, "Text → token embeddings", { fill: C.ink, "font-size": 13.5, "text-anchor": "middle", "font-weight": 700 }, inRow);
    TX(485, 440, "word + position + [CLS]/[SEP]", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, inRow);
    // object encoder
    const enc1 = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 170, width: 230, height: 196, rx: 10, fill: C.panel, stroke: C.blue }, enc1);
    TX(175, 198, "Object encoder (×5)", { fill: C.blue, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, enc1);
    for (let i = 0; i < 5; i++) {
      el("rect", { x: 82, y: 214 + i * 28, width: 186, height: 22, rx: 5, fill: C.panel2, stroke: C.line }, enc1);
      TX(175, 229 + i * 28, "self-att over objects", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, enc1);
    }
    // language encoder
    const enc2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 370, y: 170, width: 230, height: 196, rx: 10, fill: C.panel, stroke: C.violet }, enc2);
    TX(485, 198, "Language encoder (×9)", { fill: C.violet, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, enc2);
    for (let i = 0; i < 5; i++) {
      el("rect", { x: 392, y: 214 + i * 28, width: 186, height: 22, rx: 5, fill: C.panel2, stroke: C.line }, enc2);
      TX(485, 229 + i * 28, "self-att over words", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, enc2);
    }
    // cross-modality encoder
    const enc3 = el("g", { opacity: 0 }, g);
    el("rect", { x: 680, y: 170, width: 230, height: 196, rx: 10, fill: C.panel, stroke: C.teal }, enc3);
    TX(795, 198, "Cross-modality (×5)", { fill: C.teal, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, enc3);
    for (let i = 0; i < 5; i++) {
      const y = 212 + i * 30;
      el("rect", { x: 696, y: y, width: 104, height: 24, rx: 5, fill: "#14283f", stroke: C.teal }, enc3);
      TX(748, y + 16, "Cross-Att", { fill: C.teal, "font-size": 11.5, "text-anchor": "middle", "font-weight": 700 }, enc3);
      el("rect", { x: 806, y: y, width: 90, height: 24, rx: 5, fill: "#251d3f", stroke: C.violet }, enc3);
      TX(851, y + 16, "Self-Att", { fill: C.violet, "font-size": 11.5, "text-anchor": "middle", "font-weight": 700 }, enc3);
    }
    // flow arrows
    const flow = el("g", { opacity: 0 }, g);
    el("line", { x1: 175, y1: 400, x2: 175, y2: 372, stroke: C.dim, "stroke-width": 2 }, flow);
    el("line", { x1: 485, y1: 400, x2: 485, y2: 372, stroke: C.dim, "stroke-width": 2 }, flow);
    el("path", { d: "M 290 330 C 430 400 560 398 676 340", fill: "none", stroke: C.blue, "stroke-width": 2 }, flow);
    el("path", { d: "M 600 300 L 676 300", fill: "none", stroke: C.violet, "stroke-width": 2 }, flow);
    el("path", { d: "M 795 170 L 795 142", fill: "none", stroke: C.teal, "stroke-width": 2 }, flow);
    TX(783, 152, "[CLS] → VQA · NLVR2 · GQA heads", { fill: C.ink, "font-size": 12.5, "text-anchor": "end", "font-weight": 700 }, flow);
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 462, width: 880, height: 26, rx: 6, fill: C.panel2 }, strip);
    TX(480, 480, "hidden size 768 · every sub-layer is multi-head self-attention with a residual + LayerNorm", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, strip);
    return {
      update: function (t) {
        inRow.setAttribute("opacity", seg(t, 0, 0.12));
        enc1.setAttribute("opacity", seg(t, 0.1, 0.25));
        enc2.setAttribute("opacity", seg(t, 0.25, 0.4));
        enc3.setAttribute("opacity", seg(t, 0.4, 0.55));
        flow.setAttribute("opacity", seg(t, 0.55, 0.75));
        strip.setAttribute("opacity", seg(t, 0.75, 0.9));
      }
    };
  }
  // scene 3: the five pre-training tasks
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Five pre-training tasks (Figure 2) — all read masked, partly-visible inputs", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const tasks = [
      ["Masked LM", "15% of words masked; predict each from visible words + the image", C.green],
      ["Masked RoI regression", "15% of objects zeroed; regress box coords and class weights (L2 loss)", C.blue],
      ["Detected object labels", "classify each RoI's label, using Faster R-CNN boxes + caption context", C.violet],
      ["Image–text matching", "is this caption paired with this image, or swapped? (50/50 choice)", C.amber],
      ["Image QA", "answer the question from a table of 9,500 candidate answers", C.teal]
    ];
    const rows = tasks.map(function (tk, i) {
      const r = el("g", { opacity: 0 }, g);
      const y = 142 + i * 62;
      el("rect", { x: 60, y: y, width: 840, height: 52, rx: 9, fill: C.panel, stroke: C.line }, r);
      el("rect", { x: 60, y: y, width: 6, height: 52, rx: 3, fill: tk[2] }, r);
      TX(84, y + 21, (i + 1) + ".  " + tk[0], { fill: tk[2], "font-size": 14.5, "font-weight": 800 }, r);
      TX(84, y + 41, tk[1], { fill: C.dim, "font-size": 12.5 }, r);
      return r;
    });
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 462, width: 840, height: 26, rx: 6, fill: C.panel2 }, strip);
    TX(480, 480, "each task can only be solved by reconciling vision and language — no single-modality shortcut", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, strip);
    return {
      update: function (t) {
        rows.forEach(function (r, i) {
          r.setAttribute("opacity", seg(t, 0.05 + i * 0.12, 0.18 + i * 0.12));
        });
        strip.setAttribute("opacity", seg(t, 0.75, 0.9));
      }
    };
  }

  // scene 4: data scale
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Pre-training data: mixed sources, one shared representation space", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const tiles = [
      ["9.18M", "image–text pairs", C.green],
      ["180K", "images (COCO + Visual Genome)", C.blue],
      ["100M", "words of text", C.violet],
      ["6.5M", "detected objects", C.amber]
    ];
    const tilesG = tiles.map(function (tl, i) {
      const r = el("g", { opacity: 0 }, g);
      const x = 50 + (i % 2) * 445, y = 144 + Math.floor(i / 2) * 128;
      el("rect", { x: x, y: y, width: 425, height: 112, rx: 10, fill: C.panel, stroke: C.line }, r);
      TX(x + 212, y + 56, tl[0], { fill: tl[2], "font-size": 38, "font-weight": 800, "text-anchor": "middle" }, r);
      TX(x + 212, y + 86, tl[1], { fill: C.dim, "font-size": 14.5, "text-anchor": "middle" }, r);
      return r;
    });
    const src = el("g", { opacity: 0 }, g);
    el("rect", { x: 50, y: 408, width: 870, height: 34, rx: 8, fill: C.panel2 }, src);
    TX(485, 430, "Sources: COCO Captions · Visual Genome Captions · VQA 2.0 · GQA · Visual Genome QA", { fill: C.ink, "font-size": 13.5, "text-anchor": "middle" }, src);
    const sch = el("g", { opacity: 0 }, g);
    el("rect", { x: 50, y: 448, width: 870, height: 34, rx: 8, fill: C.panel2 }, sch);
    TX(485, 470, "Schedule: Adam, peak lr 1e-4 · 20 epochs ≈ 670K steps · batch 256 · 10 days on 4 Titan Xp", { fill: C.dim, "font-size": 13.5, "text-anchor": "middle" }, sch);
    return {
      update: function (t) {
        tilesG.forEach(function (r, i) {
          r.setAttribute("opacity", seg(t, 0.05 + i * 0.13, 0.2 + i * 0.13));
        });
        src.setAttribute("opacity", seg(t, 0.6, 0.75));
        sch.setAttribute("opacity", seg(t, 0.72, 0.88));
      }
    };
  }
  // scene 5: ablation — pre-training is the lever (Table 3, NLVR2 dev)
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Ablation (Table 3): same architecture — pre-training adds +24 points on NLVR2", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const rows = [
      ["BERT + 5 cross-attention layers", "architecture only, no cross-modal pre-training", 50.9, C.red, "VQA 66.5 · GQA 56.3"],
      ["Train + scratch", "no pre-training at all", 50.9, C.red, "VQA 65.1 · GQA 50.0"],
      ["Pre-train + BERT init", "our five tasks, but starting from BERT weights", 70.1, C.amber, "VQA 68.8 · GQA 58.3"],
      ["Pre-train + scratch (LXMERT)", "all five tasks, from scratch", 74.9, C.green, "VQA 69.9 · GQA 60.0"]
    ];
    const x0 = 340, k = 6.6;
    const bars = rows.map(function (rw, i) {
      const r = el("g", { opacity: 0 }, g);
      const y = 152 + i * 76;
      TX(48, y + 14, rw[0], { fill: C.ink, "font-size": 13.5, "font-weight": 700 }, r);
      TX(48, y + 33, rw[1], { fill: C.dim, "font-size": 11.5 }, r);
      TX(48, y + 50, rw[4], { fill: C.dim, "font-size": 11 }, r);
      const bar = el("rect", { x: x0, y: y, width: 0, height: 30, rx: 5, fill: rw[3], opacity: 0.88 }, r);
      const val = TX(x0 + 10, y + 21, "", { fill: rw[3], "font-size": 15, "font-weight": 800 }, r);
      return { r: r, bar: bar, val: val, w: rw[2] * k };
    });
    el("line", { x1: x0, y1: 140, x2: x0, y2: 452, stroke: C.line }, g);
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 48, y: 462, width: 872, height: 26, rx: 6, fill: C.panel2 }, strip);
    TX(484, 480, "NLVR2 dev accuracy — swapping in BERT weights helps, but pre-training on the five tasks is the real lever", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, strip);
    return {
      update: function (t) {
        bars.forEach(function (b, i) {
          const s = seg(t, 0.1 + i * 0.14, 0.3 + i * 0.14);
          b.r.setAttribute("opacity", s);
          b.bar.setAttribute("width", b.w * s);
          b.val.textContent = (rows[i][2] * s).toFixed(1);
          b.val.setAttribute("x", x0 + b.w * s + 10);
        });
        strip.setAttribute("opacity", seg(t, 0.75, 0.9));
      }
    };
  }

  // scene 6: headline results — paired bars, prior SotA vs LXMERT
  function scene6(root) {
    const g = el("g", {}, root);
    TX(60, 126, "Headline (Table 2): new state of the art on all three", { fill: C.ink, "font-size": 17, "font-weight": 700 }, g);
    const legend = el("g", {}, g);
    el("rect", { x: 640, y: 106, width: 14, height: 14, rx: 3, fill: C.dim, opacity: 0.75 }, legend);
    TX(660, 118, "prior SotA", { fill: C.dim, "font-size": 12.5 }, legend);
    el("rect", { x: 770, y: 106, width: 14, height: 14, rx: 3, fill: C.green }, legend);
    TX(790, 118, "LXMERT", { fill: C.green, "font-size": 12.5, "font-weight": 700 }, legend);
    const groups = [
      ["VQA 2.0", 70.4, 72.5, "+2.1"],
      ["GQA", 57.1, 60.3, "+3.2"],
      ["NLVR2", 53.5, 76.2, "+22.7"]
    ];
    const y0 = 420, k = 3.35;
    const pairs = groups.map(function (gp, gi) {
      const r = el("g", { opacity: 0 }, g);
      const cx = 210 + gi * 270;
      const b1 = el("rect", { x: cx - 64, y: y0, width: 56, height: 0, rx: 4, fill: C.dim, opacity: 0.75 }, r);
      const b2 = el("rect", { x: cx + 8, y: y0, width: 56, height: 0, rx: 4, fill: C.green }, r);
      const v1 = TX(cx - 36, y0 - 8, gp[1].toFixed(1), { fill: C.dim, "font-size": 13.5, "text-anchor": "middle", "font-weight": 700 }, r);
      const v2 = TX(cx + 36, y0 - 8, gp[2].toFixed(1), { fill: C.green, "font-size": 15, "text-anchor": "middle", "font-weight": 800 }, r);
      TX(cx, 448, gp[0], { fill: C.ink, "font-size": 15, "text-anchor": "middle", "font-weight": 800 }, r);
      TX(cx, 470, gp[3] + " accuracy", { fill: C.green, "font-size": 12.5, "text-anchor": "middle" }, r);
      return { r: r, b1: b1, b2: b2, v1: v1, v2: v2, gp: gp };
    });
    el("line", { x1: 60, y1: y0, x2: 900, y2: y0, stroke: C.line }, g);
    return {
      update: function (t) {
        pairs.forEach(function (p, i) {
          const s = seg(t, 0.08 + i * 0.16, 0.3 + i * 0.16);
          p.r.setAttribute("opacity", s);
          const h1 = p.gp[1] * k * s, h2 = p.gp[2] * k * s;
          p.b1.setAttribute("height", h1);
          p.b1.setAttribute("y", y0 - h1);
          p.b2.setAttribute("height", h2);
          p.b2.setAttribute("y", y0 - h2);
          p.v1.setAttribute("y", y0 - h1 - 8);
          p.v2.setAttribute("y", y0 - h2 - 8);
        });
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      footer: "Task 1: masked language modeling — the picture picks “eating” among plausible verbs.",
      caption: "Cross-attention lets image objects attend to the masked token, grounding the prediction in vision."
    },
    {
      build: scene2,
      footer: "Figure 1: object, language and cross-modality encoders share one 768-dim space.",
      caption: "Self-attention refines each modality; cross-attention exchanges between them; [CLS] reads the fused output."
    },
    {
      build: scene3,
      footer: "Figure 2: five masked-prediction tasks force vision and language to reconcile.",
      caption: "No single-modality shortcut solves any of the five tasks — that is the point of the recipe."
    },
    {
      build: scene4,
      footer: "9.18M pairs · 180K images · 100M words · 6.5M objects, trained in 10 days on 4 Titan Xp.",
      caption: "Mixed sources — captions, scene-graph QA and VQA — give the pre-training its breadth."
    },
    {
      build: scene5,
      footer: "Table 3: NLVR2 dev 50.9 → 74.9 with the same architecture — pre-training is the lever.",
      caption: "BERT weights alone reach 70.1; pre-training the five tasks from scratch beats even that."
    },
    {
      build: scene6,
      footer: "Headline: new state of the art on VQA, GQA and NLVR2 at publication.",
      caption: "NLVR2 accuracy jumps 53.5 → 76.2 — reasoning about pairs of images finally works."
    }
  ];
  function mount(host) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    host.appendChild(root);
    var svg = el("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    el("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(40, 54, "LXMERT: Learning Cross-Modality Encoder Representations", { "font-size": 24, "font-weight": 800, fill: C.ink }, svg);
    TX(40, 84, "Hao & Tan (EMNLP 2019): five pre-training tasks over 9.18M image–text pairs — SOTA on VQA, GQA, NLVR2", { "font-size": 15, fill: C.dim }, svg);
    el("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(40, 522, "", { "font-size": 15, fill: C.dim }, svg);
    var scenes = STEPS.map(function (st) {
      var gr = el("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(txt, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = txt;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = null;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = Math.min(Math.max(parseInt(q, 10) - 1, 0), scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp01(t));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    host._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();