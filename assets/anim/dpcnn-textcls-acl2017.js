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

  // scene 1: the task, and the cost problem with very deep models
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Label text - but going very deep got expensive", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const toks = [["A", 27], ["good", 54], ["buy", 45], ["!", 27]];
    const chipEls = [];
    let cx = 70;
    toks.forEach(function (tk, i) {
      const cg = el("g", { opacity: 0 }, g);
      el("rect", { x: cx, y: 150, width: tk[1], height: 32, rx: 8, fill: C.panel, stroke: C.line }, cg);
      TX(cx + tk[1] / 2, 171, tk[0], { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, cg);
      chipEls.push(cg);
      cx += tk[1] + 8;
    });
    const arrow = el("g", { opacity: 0 }, g);
    TX(cx + 14, 172, "->", { fill: C.dim, "font-size": 18, "font-weight": 700 }, arrow);
    el("rect", { x: cx + 44, y: 150, width: 150, height: 32, rx: 8, fill: C.panel2, stroke: C.green }, arrow);
    TX(cx + 119, 171, "label: positive?", { fill: C.green, "font-size": 14, "text-anchor": "middle", "font-weight": 700 }, arrow);
    const lp = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 212, width: 400, height: 150, rx: 10, fill: C.panel2, stroke: C.line }, lp);
    TX(80, 240, "the very deep route", { fill: C.dim, "font-size": 13, "font-weight": 700 }, lp);
    TX(80, 266, "32-layer character-level CNNs (Zhang et al., 2016)", { fill: C.ink, "font-size": 14 }, lp);
    TX(80, 290, "strong accuracy on small datasets", { fill: C.ink, "font-size": 14 }, lp);
    TX(80, 314, "cost grows with every added layer", { fill: C.amber, "font-size": 14 }, lp);
    TX(80, 338, "slow and heavy on large corpora", { fill: C.amber, "font-size": 14 }, lp);
    const rp = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 212, width: 400, height: 150, rx: 10, fill: C.panel2, stroke: C.line }, rp);
    TX(520, 240, "this paper's goal", { fill: C.dim, "font-size": 13, "font-weight": 700 }, rp);
    TX(520, 266, "bounded compute per document", { fill: C.green, "font-size": 14, "font-weight": 700 }, rp);
    TX(520, 290, "plot error rate vs computation time", { fill: C.ink, "font-size": 14 }, rp);
    TX(520, 314, "x-axis: seconds per 10K documents", { fill: C.ink, "font-size": 14 }, rp);
    TX(520, 338, "measured on a Tesla M2070 (Figure 2)", { fill: C.dim, "font-size": 13 }, rp);
    const st = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 384, width: 840, height: 92, rx: 10, fill: C.panel, stroke: C.line }, st);
    TX(80, 412, "Five large benchmarks, error rate % (lower is better):", { fill: C.ink, "font-size": 14, "font-weight": 700 }, st);
    TX(80, 438, "Yelp polarity · Yelp full · Yahoo · Amazon fashion · Amazon polarity", { fill: C.dim, "font-size": 13 }, st);
    TX(80, 462, "plus three small datasets: AG News · Sogou · Dbpedia", { fill: C.dim, "font-size": 13 }, st);
    return {
      update: function (t) {
        chipEls.forEach(function (c, i) { c.setAttribute("opacity", seg(t, 0.02 + i * 0.05, 0.1 + i * 0.05)); });
        arrow.setAttribute("opacity", seg(t, 0.26, 0.4));
        lp.setAttribute("opacity", seg(t, 0.45, 0.6));
        rp.setAttribute("opacity", seg(t, 0.55, 0.7));
        st.setAttribute("opacity", seg(t, 0.78, 0.92));
      }
    };
  }

  // scene 2: the pyramid pipeline - shrinking sequence chips
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 126, "A deep pyramid: shrink, repeat, classify", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    function block(y, title, sub, col) {
      const bg = el("g", { opacity: 0 }, g);
      el("rect", { x: 60, y: y, width: 240, height: 56, rx: 10, fill: C.panel2, stroke: col }, bg);
      TX(180, y + 24, title, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, bg);
      TX(180, y + 44, sub, { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, bg);
      return bg;
    }
    function arrow(y) {
      const a = el("g", { opacity: 0 }, g);
      el("line", { x1: 180, y1: y, x2: 180, y2: y + 17, stroke: C.line, "stroke-width": 2 }, a);
      el("path", { d: "M174 " + (y + 11) + " L180 " + (y + 19) + " L186 " + (y + 11), fill: "none", stroke: C.line, "stroke-width": 2 }, a);
      return a;
    }
    const b1 = block(150, "region embedding", "bow words + 4 tv vectors", C.blue);
    const a1 = arrow(206);
    const b2 = block(225, "conv block", "2 x conv 3x3 · 250 maps · + shortcut", C.violet);
    const a2 = arrow(281);
    const b3 = block(300, "max pool / 2", "window 3 · stride 2 · repeat x B", C.teal);
    const a3 = arrow(356);
    const b4 = block(375, "final pooling + softmax", "one label per document", C.green);
    function chips(y, n, label, col) {
      const cg = el("g", { opacity: 0 }, g);
      const w = 16, gap = 5;
      for (let i = 0; i < n; i++) {
        el("rect", { x: 340 + i * (w + gap), y: y, width: w, height: 26, rx: 4, fill: col, opacity: 0.85 }, cg);
      }
      TX(340 + n * (w + gap) + 16, y + 18, label, { fill: C.dim, "font-size": 13 }, cg);
      return cg;
    }
    const r1 = chips(164, 12, "n positions", C.blue);
    const r2 = chips(239, 6, "n / 2", C.violet);
    const r3 = chips(314, 3, "n / 4", C.teal);
    const r4 = chips(389, 1, "one vector -> class", C.green);
    const band = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 447, width: 840, height: 38, rx: 8, fill: C.panel, stroke: C.line }, band);
    TX(480, 471, "each pool halves the length · coverage 2^L after L pools · depth D = 2B + 1 (depth 15 = 7 blocks)", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, band);
    return {
      update: function (t) {
        b1.setAttribute("opacity", seg(t, 0.03, 0.13));
        r1.setAttribute("opacity", seg(t, 0.09, 0.19));
        a1.setAttribute("opacity", seg(t, 0.2, 0.28));
        b2.setAttribute("opacity", seg(t, 0.26, 0.36));
        r2.setAttribute("opacity", seg(t, 0.32, 0.42));
        a2.setAttribute("opacity", seg(t, 0.43, 0.51));
        b3.setAttribute("opacity", seg(t, 0.49, 0.59));
        r3.setAttribute("opacity", seg(t, 0.55, 0.65));
        a3.setAttribute("opacity", seg(t, 0.66, 0.74));
        b4.setAttribute("opacity", seg(t, 0.72, 0.82));
        r4.setAttribute("opacity", seg(t, 0.78, 0.88));
        band.setAttribute("opacity", seg(t, 0.85, 0.96));
      }
    };
  }

  // scene 3: pre-activation shortcut with identity mapping
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Pre-activation shortcuts keep depth trainable", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const path = [];
    function node(x, y, w, h, txt, col, fs) {
      const ng = el("g", { opacity: 0 }, g);
      el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: col }, ng);
      TX(x + w / 2, y + h / 2 + 5, txt, { fill: C.ink, "font-size": fs || 13, "text-anchor": "middle", "font-weight": 700 }, ng);
      path.push(ng);
      return ng;
    }
    node(70, 200, 50, 40, "z", C.blue, 15);
    node(160, 200, 110, 40, "σ rectifier", C.violet);
    node(300, 200, 150, 40, "conv W · bias b", C.violet);
    node(525, 200, 95, 40, "z + f(z)", C.green);
    const plus = el("g", { opacity: 0 }, g);
    el("circle", { cx: 490, cy: 220, r: 16, fill: C.panel2, stroke: C.green, "stroke-width": 2 }, plus);
    TX(490, 226, "+", { fill: C.green, "font-size": 18, "text-anchor": "middle", "font-weight": 700 }, plus);
    path.push(plus);
    const arrows = [];
    [[120, 160], [270, 300], [450, 474], [506, 525]].forEach(function (a) {
      const ag = el("g", { opacity: 0 }, g);
      el("line", { x1: a[0], y1: 220, x2: a[1] - 6, y2: 220, stroke: C.line, "stroke-width": 2 }, ag);
      el("path", { d: "M" + (a[1] - 12) + " 214 L" + (a[1] - 4) + " 220 L" + (a[1] - 12) + " 226", fill: "none", stroke: C.line, "stroke-width": 2 }, ag);
      arrows.push(ag);
    });
    const skip = el("g", { opacity: 0 }, g);
    el("path", { d: "M95 200 V160 H490 V204", fill: "none", stroke: C.green, "stroke-width": 2, "stroke-dasharray": "6 4" }, skip);
    TX(292, 152, "identity shortcut - passes z unchanged", { fill: C.green, "font-size": 12.5, "text-anchor": "middle" }, skip);
    const band = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 288, width: 840, height: 42, rx: 8, fill: C.panel, stroke: C.line }, band);
    TX(480, 314, "layer: Wσ(x) + b   ·   block output: z + f(z)   ·   σ(x) = max(x, 0)   ·   250 feature maps", { fill: C.ink, "font-size": 13.5, "text-anchor": "middle" }, band);
    const p1 = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 350, width: 410, height: 126, rx: 10, fill: C.panel2, stroke: C.line }, p1);
    TX(80, 378, "why linearity helps", { fill: C.dim, "font-size": 13, "font-weight": 700 }, p1);
    TX(80, 404, "the shortcut carries Wσ(x) + b, a linear signal", { fill: C.ink, "font-size": 13 }, p1);
    TX(80, 428, "like the constant error carousel in LSTMs", { fill: C.ink, "font-size": 13 }, p1);
    TX(80, 452, "empirically beats post-activation", { fill: C.green, "font-size": 13 }, p1);
    const p2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 490, y: 350, width: 410, height: 126, rx: 10, fill: C.panel2, stroke: C.line }, p2);
    TX(510, 378, "simpler than ResNet", { fill: C.dim, "font-size": 13, "font-weight": 700 }, p2);
    TX(510, 404, "every shortcut is an exact identity mapping", { fill: C.ink, "font-size": 13 }, p2);
    TX(510, 428, "no projections for dimension matching", { fill: C.ink, "font-size": 13 }, p2);
    TX(510, 452, "ResNet needs them when shapes change", { fill: C.dim, "font-size": 13 }, p2);
    return {
      update: function (t) {
        path.forEach(function (n, i) { n.setAttribute("opacity", seg(t, 0.04 + i * 0.05, 0.12 + i * 0.05)); });
        arrows.forEach(function (a, i) { a.setAttribute("opacity", seg(t, 0.08 + i * 0.05, 0.16 + i * 0.05)); });
        skip.setAttribute("opacity", seg(t, 0.34, 0.46));
        band.setAttribute("opacity", seg(t, 0.5, 0.62));
        p1.setAttribute("opacity", seg(t, 0.66, 0.8));
        p2.setAttribute("opacity", seg(t, 0.74, 0.88));
      }
    };
  }

  // scene 4: region embedding - bag of words + frozen tv-embeddings
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Feeding long documents into the CNN", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const xb = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 158, width: 360, height: 42, rx: 8, fill: C.panel2, stroke: C.blue }, xb);
    TX(250, 184, "discrete input x - bag of words", { fill: C.ink, "font-size": 14, "text-anchor": "middle", "font-weight": 700 }, xb);
    const tvs = [];
    for (let i = 0; i < 4; i++) {
      const tg = el("g", { opacity: 0 }, g);
      el("rect", { x: 70, y: 214 + i * 34, width: 240, height: 28, rx: 6, fill: C.panel2, stroke: C.violet }, tg);
      TX(190, 233 + i * 34, "tv-embedding " + (i + 1) + " · 300-dim (frozen)", { fill: C.ink, "font-size": 12.5, "text-anchor": "middle" }, tg);
      tvs.push(tg);
    }
    const tnote = el("g", { opacity: 0 }, g);
    TX(70, 370, "unsupervised · two views · not fine-tuned", { fill: C.dim, "font-size": 12.5 }, tnote);
    const rp = el("g", { opacity: 0 }, g);
    el("rect", { x: 470, y: 158, width: 430, height: 210, rx: 10, fill: C.panel2, stroke: C.line }, rp);
    TX(490, 186, "how the tv-embeddings are trained", { fill: C.dim, "font-size": 13, "font-weight": 700 }, rp);
    TX(490, 212, "view-1: one region of text", { fill: C.ink, "font-size": 13 }, rp);
    TX(490, 236, "view-2: its adjacent regions", { fill: C.ink, "font-size": 13 }, rp);
    TX(490, 260, "train a 1-hidden-layer net to predict view-2", { fill: C.ink, "font-size": 13 }, rp);
    TX(490, 284, "from view-1 on unlabeled data", { fill: C.ink, "font-size": 13 }, rp);
    TX(490, 308, "the hidden layer becomes the embedding", { fill: C.green, "font-size": 13 }, rp);
    TX(490, 332, "four of them, 300-dim each, then frozen", { fill: C.green, "font-size": 13 }, rp);
    const band = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 396, width: 840, height: 42, rx: 8, fill: C.panel, stroke: C.line }, band);
    TX(480, 422, "region embedding = Wx + Σ W(u) z(u) + b   - one weight matrix per embedding", { fill: C.ink, "font-size": 13.5, "text-anchor": "middle" }, band);
    const note = el("g", { opacity: 0 }, g);
    TX(480, 466, "bow loses word order; the convolutions that follow restore it", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        xb.setAttribute("opacity", seg(t, 0.04, 0.16));
        tvs.forEach(function (v, i) { v.setAttribute("opacity", seg(t, 0.16 + i * 0.06, 0.26 + i * 0.06)); });
        tnote.setAttribute("opacity", seg(t, 0.42, 0.52));
        rp.setAttribute("opacity", seg(t, 0.46, 0.62));
        band.setAttribute("opacity", seg(t, 0.66, 0.8));
        note.setAttribute("opacity", seg(t, 0.82, 0.94));
      }
    };
  }

  // scene 5: Table 4 ablation - Yelp.f error rates (axis starts at 30%)
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 126, "What are the embeddings worth? (Yelp.f, Table 4)", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const base = 430, k = 104; // px per error-rate point, axis starts at 30.0
    const grid = el("g", { opacity: 0 }, g);
    [30.5, 31.0, 31.5, 32.0, 32.5].forEach(function (v) {
      const y = base - (v - 30) * k;
      el("line", { x1: 130, y1: y, x2: 720, y2: y, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 4" }, grid);
      TX(120, y + 4, v.toFixed(1), { fill: C.dim, "font-size": 11, "text-anchor": "end" }, grid);
    });
    TX(96, 160, "error %", { fill: C.dim, "font-size": 11 }, grid);
    TX(425, 452, "bars measured from 30.0 (not 0)", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, grid);
    const rows = [
      [30.58, C.green, ["tv embeds +", "bow input"], "row 1"],
      [30.66, C.teal, ["tv embeds", "sole input"], "row 2"],
      [32.08, C.red, ["word2vec", "pretraining"], "row 3"],
      [31.61, C.dim, ["no unsup.", "embeddings"], "row 4"]
    ];
    const bars = [], vals = [], labs = [];
    rows.forEach(function (r, i) {
      const cx = 200 + i * 150, bw = 84;
      const h = (r[0] - 30) * k;
      const rect = el("rect", { x: cx - bw / 2, y: base, width: bw, height: 0, rx: 4, fill: r[1], opacity: 0.9 }, g);
      bars.push({ e: rect, h: h, i: i });
      const vt = TX(cx, base - h - 8, r[0].toFixed(2), { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle", opacity: 0 }, g);
      vals.push(vt);
      const lg = el("g", { opacity: 0 }, g);
      TX(cx, 474, r[2][0], { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, lg);
      TX(cx, 490, r[2][1], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, lg);
      labs.push(lg);
    });
    el("line", { x1: 130, y1: base, x2: 720, y2: base, stroke: C.dim, "stroke-width": 1.5 }, g);
    const hl = el("g", { opacity: 0 }, g);
    TX(900, 184, "lower error is better", { fill: C.amber, "font-size": 13, "font-weight": 700, "text-anchor": "end" }, hl);
    TX(900, 206, "frozen tv beats word2vec", { fill: C.ink, "font-size": 12.5, "text-anchor": "end" }, hl);
    TX(900, 226, "pretraining", { fill: C.ink, "font-size": 12.5, "text-anchor": "end" }, hl);
    TX(900, 252, "bow input is nearly free", { fill: C.dim, "font-size": 12.5, "text-anchor": "end" }, hl);
    return {
      update: function (t) {
        grid.setAttribute("opacity", seg(t, 0.02, 0.14));
        bars.forEach(function (b) {
          const p = seg(t, 0.16 + b.i * 0.12, 0.34 + b.i * 0.12);
          b.e.setAttribute("height", b.h * p);
          b.e.setAttribute("y", base - b.h * p);
        });
        vals.forEach(function (v, i) { v.setAttribute("opacity", seg(t, 0.32 + i * 0.12, 0.44 + i * 0.12)); });
        labs.forEach(function (l, i) { l.setAttribute("opacity", seg(t, 0.2 + i * 0.12, 0.32 + i * 0.12)); });
        hl.setAttribute("opacity", seg(t, 0.74, 0.88));
      }
    };
  }

  // scene 6: headline - DPCNN vs best prior model on the five large datasets
  function scene6(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Best on all five large datasets (Table 2)", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const base = 430, maxh = 200, k = maxh / 37;
    function fmt(v) { return String(Math.round(v * 100) / 100); }
    const data = [
      ["Yelp.p", 2.64, 2.90, "ShallowCNN"],
      ["Yelp.f", 30.58, 32.39, "ShallowCNN"],
      ["Yahoo", 23.90, 24.2, "HAN"],
      ["Ama.f", 34.81, 36.4, "HAN"],
      ["Ama.p", 3.32, 3.79, "ShallowCNN"]
    ];
    const legend = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 140, width: 14, height: 14, rx: 3, fill: C.blue }, legend);
    TX(92, 152, "DPCNN (this paper)", { fill: C.ink, "font-size": 12.5 }, legend);
    el("rect", { x: 260, y: 140, width: 14, height: 14, rx: 3, fill: C.dim, opacity: 0.7 }, legend);
    TX(282, 152, "best prior model (varies)", { fill: C.ink, "font-size": 12.5 }, legend);
    TX(900, 152, "error % · lower is better", { fill: C.amber, "font-size": 12.5, "text-anchor": "end" }, legend);
    const bars = [], vals = [];
    data.forEach(function (d, i) {
      const gx = 60 + i * 170;
      const h1 = d[1] * k, h2 = d[2] * k;
      const r1 = el("rect", { x: gx + 35, y: base, width: 46, height: 0, rx: 3, fill: C.blue }, g);
      const r2 = el("rect", { x: gx + 93, y: base, width: 46, height: 0, rx: 3, fill: C.dim, opacity: 0.7 }, g);
      bars.push({ e: r1, h: h1, i: i }, { e: r2, h: h2, i: i });
      vals.push(TX(gx + 58, base - h1 - 7, fmt(d[1]), { fill: C.blue, "font-size": 12, "font-weight": 700, "text-anchor": "middle", opacity: 0 }, g));
      vals.push(TX(gx + 116, base - h2 - 7, fmt(d[2]), { fill: C.dim, "font-size": 12, "text-anchor": "middle", opacity: 0 }, g));
      const lg = el("g", { opacity: 0 }, g);
      TX(gx + 85, 454, d[0], { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, lg);
      TX(gx + 85, 472, "vs " + d[3], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, lg);
      bars.labs = bars.labs || [];
      bars.labs.push({ e: lg, i: i });
    });
    el("line", { x1: 50, y1: base, x2: 910, y2: base, stroke: C.dim, "stroke-width": 1.5 }, g);
    return {
      update: function (t) {
        legend.setAttribute("opacity", seg(t, 0.02, 0.12));
        bars.forEach(function (b) {
          const p = seg(t, 0.1 + b.i * 0.11, 0.26 + b.i * 0.11);
          b.e.setAttribute("height", b.h * p);
          b.e.setAttribute("y", base - b.h * p);
        });
        if (bars.labs) bars.labs.forEach(function (l) { l.e.setAttribute("opacity", seg(t, 0.14 + l.i * 0.11, 0.26 + l.i * 0.11)); });
        vals.forEach(function (v, j) { v.setAttribute("opacity", seg(t, 0.24 + Math.floor(j / 2) * 0.11, 0.36 + Math.floor(j / 2) * 0.11)); });
      }
    };
  }

  const STEPS = [
    { build: scene1, footer: "Very deep models cost more; DPCNN targets accuracy AND speed (Figure 2).", caption: "Task: label text documents; the prize is accuracy per second." },
    { build: scene2, footer: "Conv blocks keep 250 feature maps; pooling halves length (window 3, stride 2).", caption: "Pipeline: region embedding, then repeat conv-block + halving pool." },
    { build: scene3, footer: "Pre-activation shortcuts (He et al. 2016) with exact identity mappings.", caption: "Shortcut: linear signals flow unchanged; depth stays trainable." },
    { build: scene4, footer: "tv-embeddings: two-view unsupervised training; 300-dim; frozen in use.", caption: "Input: bag of words plus four frozen unsupervised embeddings." },
    { build: scene5, footer: "Table 4 (Yelp.f error %): frozen tv-embeddings + bow reach 30.58.", caption: "Ablation: what the unsupervised embeddings are worth." },
    { build: scene6, footer: "Table 2: DPCNN is best on all five large datasets (error %, lower is better).", caption: "Headline: the pyramid wins on all five large datasets at shallow-model speed." }
  ];

  /* ---------- mount ---------- */
  function mount(host) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    host.appendChild(root);
    var svg = el("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    el("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(40, 54, "Deep Pyramid CNN for Text Categorization", { "font-size": 24, "font-weight": 800, fill: C.ink }, svg);
    TX(40, 84, "Johnson & Zhang (ACL 2017): halve the sequence at every block and win on five large datasets", { "font-size": 15, fill: C.dim }, svg);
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