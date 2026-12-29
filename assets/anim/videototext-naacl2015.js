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
  const TITLE = "Video to Text with CNN + LSTM";
  const SUB = "One mean-pooled vector per clip, decoded word by word - pretrained on images, fine-tuned on videos";

  function fade(g, t, a, b) { g.setAttribute("opacity", seg(t, a, b)); }

  // scene 1: the problem - scarce data, rigid templates
  function scene1(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 124, "Describing video is hard: little data, open vocabularies", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, head);
    const left = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 150, width: 400, height: 250, rx: 10, fill: C.panel, stroke: C.line }, left);
    TX(80, 182, "Before: roles + templates", { fill: C.red, "font-size": 16, "font-weight": 700 }, left);
    TX(80, 214, "Detect a fixed subject, verb, object tuple,", { fill: C.dim, "font-size": 14 }, left);
    TX(80, 236, "then fill a sentence template.", { fill: C.dim, "font-size": 14 }, left);
    el("rect", { x: 80, y: 254, width: 360, height: 58, rx: 8, fill: C.panel2 }, left);
    TX(95, 278, "FGM on a pole vault clip:", { fill: C.dim, "font-size": 13 }, left);
    TX(95, 300, "\"A person is playing a guitar in the house.\"", { fill: C.red, "font-size": 13, "font-style": "italic" }, left);
    TX(80, 340, "Rigid wording, small closed vocabularies,", { fill: C.dim, "font-size": 14 }, left);
    TX(80, 362, "no real language structure.", { fill: C.dim, "font-size": 14 }, left);
    const right = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 150, width: 400, height: 250, rx: 10, fill: C.panel, stroke: C.line }, right);
    TX(520, 182, "This paper: one deep network", { fill: C.green, "font-size": 16, "font-weight": 700 }, right);
    TX(520, 214, "Video pixels go in;", { fill: C.dim, "font-size": 14 }, right);
    TX(520, 236, "a full English sentence comes out.", { fill: C.dim, "font-size": 14 }, right);
    el("rect", { x: 520, y: 254, width: 360, height: 58, rx: 8, fill: C.panel2 }, right);
    TX(535, 278, "Output for a golf clip:", { fill: C.dim, "font-size": 13 }, right);
    TX(535, 300, "\"A boy is playing golf.\"", { fill: C.green, "font-size": 13, "font-weight": 700 }, right);
    TX(520, 340, "First end-to-end model for open-domain", { fill: C.dim, "font-size": 14 }, right);
    TX(520, 362, "video-to-text (NAACL 2015).", { fill: C.dim, "font-size": 14 }, right);
    const stats = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 420, width: 840, height: 54, rx: 10, fill: C.panel }, stats);
    TX(480, 443, "The data gap: 1,970 YouTube clips with sentences", { fill: C.amber, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, stats);
    TX(480, 463, "vs 1.2M+ ImageNet images and 100K+ captioned Flickr30k / COCO images", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, stats);
    return {
      update: function (t) {
        fade(head, t, 0, 0.15); fade(left, t, 0.1, 0.35);
        fade(right, t, 0.4, 0.65); fade(stats, t, 0.7, 0.9);
      }
    };
  }

  // scene 2: the pipeline (mirrors Figure 2)
  function scene2(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 124, "CNN encodes the clip, LSTM decodes words", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, head);
    const frames = el("g", { opacity: 0 }, g);
    for (let i = 0; i < 3; i++) {
      el("rect", { x: 60, y: 165 + i * 78, width: 74, height: 56, rx: 6, fill: C.panel2, stroke: C.teal }, frames);
      TX(97, 197 + i * 78, "frame", { fill: C.teal, "font-size": 12, "text-anchor": "middle" }, frames);
    }
    TX(97, 420, "1 in 10", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, frames);
    const cnn = el("g", { opacity: 0 }, g);
    for (let i = 0; i < 3; i++) {
      el("rect", { x: 190, y: 173 + i * 78, width: 96, height: 40, rx: 6, fill: C.panel2, stroke: C.blue }, cnn);
      TX(238, 198 + i * 78, "ConvNet fc7", { fill: C.blue, "font-size": 12, "text-anchor": "middle" }, cnn);
    }
    TX(238, 420, "pretrained: ImageNet", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, cnn);
    const pool = el("g", { opacity: 0 }, g);
    el("rect", { x: 340, y: 173, width: 66, height: 216, rx: 8, fill: C.panel2, stroke: C.amber }, pool);
    TX(373, 285, "mean", { fill: C.amber, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, pool);
    TX(373, 303, "pool", { fill: C.amber, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, pool);
    TX(373, 420, "one 4,096-d vector", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, pool);
    const lstm = el("g", { opacity: 0 }, g);
    for (let i = 0; i < 4; i++) {
      el("rect", { x: 470, y: 173 + i * 54, width: 88, height: 38, rx: 6, fill: C.panel2, stroke: C.violet }, lstm);
      TX(514, 197 + i * 54, "LSTM", { fill: C.violet, "font-size": 12, "text-anchor": "middle" }, lstm);
      el("rect", { x: 580, y: 173 + i * 54, width: 88, height: 38, rx: 6, fill: C.panel2, stroke: C.violet }, lstm);
      TX(624, 197 + i * 54, "LSTM", { fill: C.violet, "font-size": 12, "text-anchor": "middle" }, lstm);
    }
    TX(603, 420, "two stacked layers", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, lstm);
    const words = el("g", { opacity: 0 }, g);
    const out = ["A", "boy", "is", "playing", "golf", "<EOS>"];
    for (let i = 0; i < out.length; i++) {
      el("rect", { x: 730, y: 178 + i * 36, width: 170, height: 28, rx: 6, fill: C.panel2, stroke: C.green }, words);
      TX(745, 197 + i * 36, out[i], { fill: i === out.length - 1 ? C.dim : C.green, "font-size": 13, "font-weight": 700 }, words);
    }
    const note = el("g", { opacity: 0 }, g);
    TX(480, 458, "At every step the LSTM also reads the previous word; it stops at the end-of-sentence token.", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        fade(head, t, 0, 0.12); fade(frames, t, 0.08, 0.24);
        fade(cnn, t, 0.22, 0.38); fade(pool, t, 0.38, 0.54);
        fade(lstm, t, 0.52, 0.68); fade(words, t, 0.66, 0.84);
        fade(note, t, 0.82, 0.95);
      }
    };
  }

  // scene 3: inside the LSTM cell
  function scene3(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 124, "Inside each LSTM: gated memory", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, head);
    const cell = el("g", { opacity: 0 }, g);
    el("circle", { cx: 480, cy: 300, r: 52, fill: C.panel2, stroke: C.amber, "stroke-width": 2 }, cell);
    TX(480, 292, "cell", { fill: C.amber, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, cell);
    TX(480, 312, "c(t)", { fill: C.amber, "font-size": 15, "text-anchor": "middle" }, cell);
    const gates = [
      { x: 250, y: 210, col: C.blue, name: "input gate i(t)", note: "read the new input x(t)?" },
      { x: 250, y: 390, col: C.red, name: "forget gate f(t)", note: "keep old memory c(t-1)?" },
      { x: 710, y: 300, col: C.green, name: "output gate o(t)", note: "show memory to h(t)?" }
    ];
    const gateGs = gates.map(function (gt) {
      const gg = el("g", { opacity: 0 }, g);
      el("circle", { cx: gt.x, cy: gt.y, r: 44, fill: C.panel2, stroke: gt.col, "stroke-width": 2 }, gg);
      const parts = gt.name.split(" ");
      TX(gt.x, gt.y - 4, parts[0], { fill: gt.col, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gg);
      TX(gt.x, gt.y + 14, parts[1], { fill: gt.col, "font-size": 13, "text-anchor": "middle" }, gg);
      const nx = gt.x < 480 ? 196 : gt.x - 96;
      const anchor = gt.x < 480 ? "end" : "end";
      TX(gt.x, gt.y + 72, gt.note, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, gg);
      el("line", { x1: gt.x + (gt.x < 480 ? 44 : -44), y1: gt.y, x2: 480 + (gt.x < 480 ? -54 : 54), y2: 300, stroke: gt.col, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, gg);
      return gg;
    });
    const vals = el("g", { opacity: 0 }, g);
    el("rect", { x: 470, y: 420, width: 300, height: 50, rx: 8, fill: C.panel }, vals);
    TX(620, 441, "Each gate is a sigmoid in [0, 1]:", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, vals);
    TX(620, 460, "1 keeps everything, 0 discards it.", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, vals);
    return {
      update: function (t) {
        fade(head, t, 0, 0.15); fade(cell, t, 0.1, 0.3);
        gateGs.forEach(function (gg, i) { fade(gg, t, 0.25 + i * 0.15, 0.4 + i * 0.15); });
        fade(vals, t, 0.75, 0.92);
      }
    };
  }

  // scene 4: transfer from image captions
  function scene4(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 124, "Too few videos? Learn language from images first", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, head);
    const src = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 170, width: 250, height: 170, rx: 10, fill: C.panel, stroke: C.teal }, src);
    TX(185, 200, "Image captions", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, src);
    TX(185, 228, "Flickr30k: 30K images", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, src);
    TX(185, 250, "COCO: 82K images", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, src);
    TX(185, 272, "5+ descriptions each", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, src);
    TX(185, 300, "100K+ captioned images", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, src);
    const mid = el("g", { opacity: 0 }, g);
    el("rect", { x: 385, y: 190, width: 210, height: 130, rx: 10, fill: C.panel, stroke: C.violet }, mid);
    TX(490, 222, "Image LSTM", { fill: C.violet, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, mid);
    TX(490, 250, "same CNN-to-LSTM model,", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, mid);
    TX(490, 270, "trained on the captions", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, mid);
    TX(490, 296, "over the combined vocabulary", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, mid);
    const dst = el("g", { opacity: 0 }, g);
    el("rect", { x: 670, y: 190, width: 230, height: 130, rx: 10, fill: C.panel, stroke: C.green }, dst);
    TX(785, 222, "Video LSTM", { fill: C.green, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, dst);
    TX(785, 250, "fine-tuned on YouTube:", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, dst);
    TX(785, 270, "1,200 train videos,", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, dst);
    TX(785, 290, "100 validation, 670 test", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, dst);
    const arrows = el("g", { opacity: 0 }, g);
    el("line", { x1: 310, y1: 255, x2: 380, y2: 255, stroke: C.dim, "stroke-width": 2 }, arrows);
    el("polygon", { points: "380,255 368,249 368,261", fill: C.dim }, arrows);
    TX(345, 240, "train", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, arrows);
    el("line", { x1: 595, y1: 255, x2: 665, y2: 255, stroke: C.amber, "stroke-width": 2 }, arrows);
    el("polygon", { points: "665,255 653,249 653,261", fill: C.amber }, arrows);
    TX(630, 240, "fine-tune", { fill: C.amber, "font-size": 12, "text-anchor": "middle" }, arrows);
    TX(630, 278, "(low LR)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, arrows);
    const note = el("g", { opacity: 0 }, g);
    el("rect", { x: 180, y: 400, width: 600, height: 56, rx: 10, fill: C.panel }, note);
    TX(480, 423, "COCO pretraining helps the most; combining both sources adds", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, note);
    TX(480, 443, "only a little - the authors suspect overfitting (no dropout).", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        fade(head, t, 0, 0.15); fade(src, t, 0.1, 0.3);
        fade(mid, t, 0.3, 0.5); fade(arrows, t, 0.45, 0.6);
        fade(dst, t, 0.55, 0.72); fade(note, t, 0.75, 0.92);
      }
    };
  }

  // scene 5: mean pooling beats single frames
  function scene5(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 124, "Why average all frames? Pooled beats per-frame", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, head);
    const chart = el("g", { opacity: 0 }, g);
    const y0 = 420, maxH = 220;
    el("line", { x1: 140, y1: y0, x2: 840, y2: y0, stroke: C.line, "stroke-width": 1 }, chart);
    const bars = [
      { x: 230, v: 30.77, lbl: "one frame", sub: "BLEU 30.77", col: C.blue },
      { x: 360, v: 33.29, lbl: "pooled", sub: "BLEU 33.29", col: C.teal },
      { x: 560, v: 27.66, lbl: "one frame", sub: "METEOR 27.66", col: C.blue },
      { x: 690, v: 29.07, lbl: "pooled", sub: "METEOR 29.07", col: C.teal }
    ];
    bars.forEach(function (b) {
      const h = (b.v / 35) * maxH;
      b.bar = el("rect", { x: b.x, y: y0 - h, width: 90, height: h, rx: 4, fill: b.col }, chart);
      b.vt = TX(b.x + 45, y0 - h - 10, b.sub, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, chart);
      TX(b.x + 45, y0 + 22, b.lbl, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, chart);
    });
    TX(295, 170, "BLEU", { fill: C.dim, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, chart);
    TX(625, 170, "METEOR", { fill: C.dim, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, chart);
    const note = el("g", { opacity: 0 }, g);
    el("rect", { x: 140, y: 448, width: 700, height: 40, rx: 8, fill: C.panel }, note);
    TX(490, 473, "Best frame-level model vs the pooled model (Tables 3 and 5); order still does not matter here.", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        fade(head, t, 0, 0.15); fade(chart, t, 0.1, 0.35);
        bars.forEach(function (b, i) {
          const s = seg(t, 0.3 + i * 0.1, 0.5 + i * 0.1);
          const h = (b.v / 35) * 220 * s;
          b.bar.setAttribute("height", Math.max(0.01, h));
          b.bar.setAttribute("y", 420 - h);
          b.vt.setAttribute("opacity", s);
        });
        fade(note, t, 0.78, 0.94);
      }
    };
  }

  // scene 6: headline results
  function scene6(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    TX(480, 124, "Sentences beat templates - pretraining adds more", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, head);
    const chart = el("g", { opacity: 0 }, g);
    const y0 = 380, maxH = 190;
    el("line", { x1: 140, y1: y0, x2: 820, y2: y0, stroke: C.line, "stroke-width": 1 }, chart);
    const bars = [
      { x: 220, v: 13.68, lbl: "FGM templates", sub: "13.68", col: C.red },
      { x: 420, v: 31.19, lbl: "LSTM-YT", sub: "31.19", col: C.blue },
      { x: 620, v: 33.29, lbl: "LSTM-YTcoco", sub: "33.29", col: C.green }
    ];
    bars.forEach(function (b) {
      const h = (b.v / 35) * maxH;
      b.bar = el("rect", { x: b.x, y: y0 - h, width: 100, height: h, rx: 4, fill: b.col }, chart);
      b.vt = TX(b.x + 50, y0 - h - 10, b.sub, { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, chart);
      TX(b.x + 50, y0 + 22, b.lbl, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, chart);
    });
    TX(150, 210, "BLEU", { fill: C.dim, "font-size": 14, "font-weight": 700 }, chart);
    const banner = el("g", { opacity: 0 }, g);
    el("rect", { x: 140, y: 412, width: 680, height: 50, rx: 10, fill: C.panel, stroke: C.green }, banner);
    TX(480, 433, "BLEU-4 more than doubles vs templates: 13.68 to 33.29 (Table 3).", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, banner);
    TX(480, 452, "Human relevance: FGM 2.26, LSTM-YTcoco 2.93, human GT 4.65 (Table 4).", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, banner);
    return {
      update: function (t) {
        fade(head, t, 0, 0.15); fade(chart, t, 0.1, 0.3);
        bars.forEach(function (b, i) {
          const s = seg(t, 0.25 + i * 0.12, 0.5 + i * 0.12);
          const h = (b.v / 35) * 190 * s;
          b.bar.setAttribute("height", Math.max(0.01, h));
          b.bar.setAttribute("y", 380 - h);
          b.vt.setAttribute("opacity", s);
        });
        fade(banner, t, 0.72, 0.9);
      }
    };
  }

  const STEPS = [
    {
      build: scene1, title: TITLE, subtitle: SUB,
      footer: "Templates broke on open-domain video; one network should not (Section 1).",
      caption: "Before: detect subject-verb-object, fill a template. This paper: pixels in, full sentences out - with very little video data."
    },
    {
      build: scene2, title: TITLE, subtitle: SUB,
      footer: "The architecture of Figure 2: CNN, mean pooling, two LSTM layers (Section 3.2).",
      caption: "Frames go through a pretrained CNN; mean pooling gives one vector; two stacked LSTMs emit one word per step."
    },
    {
      build: scene3, title: TITLE, subtitle: SUB,
      footer: "Gates in [0,1] control the memory cell (Section 3.1, Figure 3).",
      caption: "Input, forget, and output gates multiplicatively decide what enters memory, what is kept, and what is exposed."
    },
    {
      build: scene4, title: TITLE, subtitle: SUB,
      footer: "Domain adaptation from Flickr30k and COCO (Section 3.3).",
      caption: "The same model trains on 100K+ captioned images first, then fine-tunes at a low learning rate on 1,200 videos."
    },
    {
      build: scene5, title: TITLE, subtitle: SUB,
      footer: "Frame-level ablation: Table 5 vs Table 3.",
      caption: "Averaging all frame features beats describing a single random frame on both BLEU and METEOR."
    },
    {
      build: scene6, title: TITLE, subtitle: SUB,
      footer: "Headline: Tables 3 and 4 - sentence quality and human relevance.",
      caption: "Full-sentence training more than doubles BLEU over templates, and image pretraining adds the final lift."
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
    prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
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