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

  // scene 1: directed relations — order decides meaning
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Directed relations: order decides meaning", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const p1 = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 148, width: 430, height: 216, rx: 10, fill: C.panel, stroke: C.line }, p1);
    TX(60, 176, "SemEval-2010 Task 8 example", { fill: C.dim, "font-size": 13, "font-weight": 700 }, p1);
    const sent = el("text", { x: 60, y: 204, "font-size": 14, fill: C.ink }, p1);
    [["A trillion gallons of ", C.ink, 400], ["[water]", C.green, 800], ["e1", C.green, 400], [" have been poured", C.ink, 400]].forEach(function (p) {
      const ts = el("tspan", { fill: p[1], "font-weight": p[2] }, sent);
      ts.textContent = p[0];
    });
    const sent2 = el("text", { x: 60, y: 228, "font-size": 14, fill: C.ink }, p1);
    [[" into an empty ", C.ink, 400], ["[region]", C.violet, 800], ["e2", C.violet, 400], [" of outer space", C.ink, 400]].forEach(function (p) {
      const ts = el("tspan", { fill: p[1], "font-weight": p[2] }, sent2);
      ts.textContent = p[0];
    });
    el("rect", { x: 60, y: 252, width: 190, height: 34, rx: 8, fill: C.panel2, stroke: C.green }, p1);
    TX(155, 274, "Entity-Destination(e1, e2)", { fill: C.green, "font-size": 11, "font-weight": 700, "text-anchor": "middle" }, p1);
    el("rect", { x: 262, y: 252, width: 190, height: 34, rx: 8, fill: C.panel2, stroke: C.red }, p1);
    TX(357, 274, "Entity-Destination(e2, e1)", { fill: C.red, "font-size": 11, "font-weight": 700, "text-anchor": "middle" }, p1);
    TX(60, 316, "Same sentence, opposite truth depending on which entity", { fill: C.dim, "font-size": 12 }, p1);
    TX(60, 336, "is the source and which is the destination.", { fill: C.dim, "font-size": 12 }, p1);
    TX(155, 300, "TRUE", { fill: C.green, "font-size": 10, "font-weight": 700, "text-anchor": "middle" }, p1);
    TX(357, 300, "wrong", { fill: C.red, "font-size": 10, "text-anchor": "middle" }, p1);
    const p2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 490, y: 148, width: 424, height: 216, rx: 10, fill: C.panel, stroke: C.line }, p2);
    TX(510, 176, "Why whole-sentence nets struggle", { fill: C.dim, "font-size": 13, "font-weight": 700 }, p2);
    ["“stress causes divorce”", "is not", "“divorce causes stress”", "", "Bag-of-words sees the same tokens;", "the parse tree shows who governs whom."].forEach(function (ln, i) {
      TX(510, 206 + i * 22, ln, { fill: i === 2 ? C.amber : C.ink, "font-size": 13, "font-weight": i === 2 ? 700 : 400 }, p2);
    });
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 396, width: 874, height: 44, rx: 8, fill: C.panel2 }, strip);
    TX(477, 423, "Task: 8,000 train / 2,717 test sentences · 18 directed relation classes + Other (uncounted in official F1)", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, strip);
    el("rect", { x: 40, y: 452, width: 874, height: 34, rx: 8, fill: C.panel2 }, strip);
    TX(477, 474, "Prior best 82.2 F1 came from heavy feature engineering (SVM + 11 hand-built feature families)", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, strip);
    return {
      update: function (t) {
        p1.setAttribute("opacity", seg(t, 0.0, 0.3));
        p2.setAttribute("opacity", seg(t, 0.25, 0.55));
        strip.setAttribute("opacity", seg(t, 0.6, 0.85));
      }
    };
  }

  // scene 2: the SDP and its split at the common ancestor
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Shortest dependency path, split at the common ancestor", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const defs = el("defs", {}, g);
    [["sdpAG", C.green], ["sdpAV", C.violet], ["sdpAA", C.amber]].forEach(function (m) {
      const mk = el("marker", { id: m[0], viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
      el("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: m[1] }, mk);
    });
    const nodes = [
      { w: "[water]e1", x: 150, y: 392, side: "L" },
      { w: "of", x: 258, y: 336, side: "L" },
      { w: "gallons", x: 356, y: 278, side: "L" },
      { w: "poured", x: 486, y: 206, side: "A" },
      { w: "into", x: 616, y: 290, side: "R" },
      { w: "[region]e2", x: 730, y: 366, side: "R" }
    ];
    const edges = [
      [0, 1, "sdpAG"], [1, 2, "sdpAG"], [2, 3, "sdpAG"],
      [5, 4, "sdpAV"], [4, 3, "sdpAV"]
    ];
    const edgeEls = edges.map(function (e) {
      const a = nodes[e[0]], b = nodes[e[1]];
      const ln = el("line", {
        x1: a.x, y1: a.y - 12, x2: b.x, y2: b.y + 14,
        stroke: e[2] === "sdpAG" ? C.green : C.violet, "stroke-width": 2.5,
        "marker-end": "url(#" + e[2] + ")"
      }, g);
      const len = Math.hypot(b.x - a.x, b.y - a.y) + 26;
      ln.setAttribute("stroke-dasharray", len);
      ln.setAttribute("stroke-dashoffset", len);
      return { ln: ln, len: len };
    });
    const nodeEls = nodes.map(function (n) {
      const col = n.side === "A" ? C.amber : n.side === "L" ? C.green : C.violet;
      el("rect", { x: n.x - 52, y: n.y - 14, width: 104, height: 26, rx: 7, fill: C.panel2, stroke: col }, g);
      TX(n.x, n.y + 4, n.w, { fill: col, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, g);
      return col;
    });
    const anc = TX(486, 178, "common ancestor", { fill: C.amber, "font-size": 11, "text-anchor": "middle", opacity: 0 }, g);
    const note = TX(486, 420, "arrows point to the governing word (a → b: a is governed by b) · paper's Figure 1", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
    const chips = el("g", { opacity: 0 }, g);
    el("rect", { x: 100, y: 440, width: 360, height: 36, rx: 8, fill: C.panel, stroke: C.green }, chips);
    TX(280, 463, "walk from e1: water → of → gallons → poured", { fill: C.green, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, chips);
    el("rect", { x: 500, y: 440, width: 360, height: 36, rx: 8, fill: C.panel, stroke: C.violet }, chips);
    TX(680, 463, "walk from e2: region → into → poured", { fill: C.violet, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, chips);
    return {
      update: function (t) {
        edgeEls.forEach(function (e, i) {
          const s = seg(t, 0.05 + i * 0.09, 0.2 + i * 0.09);
          e.ln.setAttribute("stroke-dashoffset", e.len * (1 - s));
        });
        anc.setAttribute("opacity", seg(t, 0.55, 0.7));
        note.setAttribute("opacity", seg(t, 0.6, 0.75));
        chips.setAttribute("opacity", seg(t, 0.7, 0.9));
      }
    };
  }
  // scene 3: architecture — channels, LSTM, pool, classify
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Four channels, one LSTM per side, pooled", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const chans = [
      { n: "words", d: "200-d · pretrained (word2vec, Wikipedia)", col: C.blue },
      { n: "POS tags", d: "15 coarse tags · 50-d", col: C.green },
      { n: "gram. relations", d: "19 classes · 50-d", col: C.violet },
      { n: "WordNet hyp.", d: "41 concepts · 50-d", col: C.amber }
    ];
    const chanGs = chans.map(function (ch, i) {
      const y = 150 + i * 52;
      const cg = el("g", { opacity: 0 }, g);
      el("rect", { x: 50, y: y, width: 250, height: 46, rx: 9, fill: C.panel, stroke: ch.col }, cg);
      TX(66, y + 19, ch.n, { fill: ch.col, "font-size": 13, "font-weight": 700 }, cg);
      TX(66, y + 37, ch.d, { fill: C.dim, "font-size": 11 }, cg);
      el("line", { x1: 300, y1: y + 23, x2: 366, y2: 234, stroke: C.line, "stroke-width": 1.5 }, cg);
      return cg;
    });
    const flow = [
      { x: 370, w: 190, t1: "LSTM up each sub-path", t2: "per channel · per side", col: C.teal },
      { x: 596, w: 120, t1: "max-pool", t2: "× 4 channels", col: C.teal },
      { x: 752, w: 80, t1: "hidden", t2: "100 units", col: C.blue },
      { x: 866, w: 70, t1: "softmax", t2: "19 labels", col: C.green }
    ];
    const flowGs = flow.map(function (f, i) {
      const fg = el("g", { opacity: 0 }, g);
      el("rect", { x: f.x, y: 200, width: f.w, height: 68, rx: 9, fill: C.panel2, stroke: f.col }, fg);
      TX(f.x + f.w / 2, 228, f.t1, { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, fg);
      TX(f.x + f.w / 2, 248, f.t2, { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, fg);
      if (i > 0) {
        el("line", { x1: flow[i - 1].x + flow[i - 1].w, y1: 234, x2: f.x - 4, y2: 234, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#s3arr)" }, fg);
      }
      return fg;
    });
    const defs = el("defs", {}, g);
    const mk = el("marker", { id: "s3arr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto" }, defs);
    el("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim }, mk);
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 50, y: 372, width: 866, height: 38, rx: 8, fill: C.panel2 }, strip);
    TX(483, 396, "discrete-channel embeddings start random and are learned with the task; word embeddings are pretrained", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, strip);
    const strip2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 50, y: 422, width: 866, height: 38, rx: 8, fill: C.panel2 }, strip2);
    TX(483, 446, "LSTM variant of Zaremba & Sutskever (2014) · minibatch SGD 10 · L2 penalty from {1e-2 … 1e-7}", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, strip2);
    return {
      update: function (t) {
        chanGs.forEach(function (cg, i) { cg.setAttribute("opacity", seg(t, i * 0.08, i * 0.08 + 0.22)); });
        flowGs.forEach(function (fg, i) { fg.setAttribute("opacity", seg(t, 0.3 + i * 0.1, 0.45 + i * 0.1)); });
        strip.setAttribute("opacity", seg(t, 0.72, 0.88));
        strip2.setAttribute("opacity", seg(t, 0.82, 0.95));
      }
    };
  }

  // scene 4: controlled experiments — direction + LSTM units
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Controlled experiments: what actually earns the points", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const bars = [
      { c: 220, v: 82.2, col: C.red, l1: "LSTM over whole path", l2: "(no direction split)" },
      { c: 480, v: 82.8, col: C.amber, l1: "plain RNN units", l2: "(split path, no gates)" },
      { c: 740, v: 83.7, col: C.green, l1: "SDP-LSTM", l2: "(split path + LSTM)" }
    ];
    const y0 = 420, k = 22;
    const anim = [];
    bars.forEach(function (b) {
      const vt = TX(b.c, 168, b.v.toFixed(1), { fill: b.col, "font-size": 20, "font-weight": 800, "text-anchor": "middle", opacity: 0 }, g);
      const rect = el("rect", { x: b.c - 55, y: y0, width: 110, height: 0, rx: 5, fill: b.col }, g);
      TX(b.c, 444, b.l1, { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, g);
      TX(b.c, 462, b.l2, { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
      anim.push({ rect: rect, vt: vt, v: b.v });
    });
    TX(60, 200, "F1 · axis starts at 80", { fill: C.dim, "font-size": 12 }, g);
    const delta = el("g", { opacity: 0 }, g);
    el("rect", { x: 300, y: 236, width: 360, height: 44, rx: 8, fill: C.panel, stroke: C.green }, delta);
    TX(480, 258, "split + direction: 82.2 → 83.7 (+1.5)", { fill: C.green, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, delta);
    TX(480, 274, "LSTM units add the rest over plain RNN (82.8)", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, delta);
    return {
      update: function (t) {
        anim.forEach(function (a, i) {
          const s = seg(t, 0.1 + i * 0.12, 0.4 + i * 0.12);
          const h = (a.v - 80) * k * s;
          a.rect.setAttribute("height", h);
          a.rect.setAttribute("y", y0 - h);
          a.vt.setAttribute("opacity", seg(t, 0.35 + i * 0.12, 0.5 + i * 0.12));
        });
        delta.setAttribute("opacity", seg(t, 0.7, 0.9));
      }
    };
  }
  // scene 5: channel ablation + dropout
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Channels are complementary; dropout placement matters", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const bars = [
      { c: 148, v: 82.35, col: C.blue, l: "words" },
      { c: 306, v: 82.98, col: C.green, l: "+ POS" },
      { c: 464, v: 83.21, col: C.violet, l: "+ GR" },
      { c: 622, v: 83.03, col: C.amber, l: "+ WordNet" },
      { c: 790, v: 83.70, col: C.teal, l: "all four" }
    ];
    const y0 = 380, k = 20;
    const anim = [];
    bars.forEach(function (b) {
      const vt = TX(b.c, 182, b.v.toFixed(2), { fill: b.col, "font-size": 14, "font-weight": 800, "text-anchor": "middle", opacity: 0 }, g);
      const rect = el("rect", { x: b.c - 45, y: y0, width: 90, height: 0, rx: 5, fill: b.col }, g);
      TX(b.c, 402, b.l, { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, g);
      anim.push({ rect: rect, vt: vt, v: b.v });
    });
    TX(50, 216, "Table 2 · F1 · axis starts at 80", { fill: C.dim, "font-size": 12 }, g);
    const chips = el("g", { opacity: 0 }, g);
    el("rect", { x: 50, y: 428, width: 280, height: 38, rx: 8, fill: C.panel, stroke: C.green }, chips);
    TX(190, 452, "drop embeddings: +2.16", { fill: C.green, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, chips);
    el("rect", { x: 350, y: 428, width: 280, height: 38, rx: 8, fill: C.panel, stroke: C.green }, chips);
    TX(490, 452, "drop penultimate: +0.16", { fill: C.green, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, chips);
    el("rect", { x: 650, y: 428, width: 260, height: 38, rx: 8, fill: C.panel, stroke: C.red }, chips);
    TX(780, 452, "drop inner cells: hurts", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, chips);
    return {
      update: function (t) {
        anim.forEach(function (a, i) {
          const s = seg(t, 0.05 + i * 0.09, 0.35 + i * 0.09);
          const h = (a.v - 80) * k * s;
          a.rect.setAttribute("height", h);
          a.rect.setAttribute("y", y0 - h);
          a.vt.setAttribute("opacity", seg(t, 0.3 + i * 0.09, 0.45 + i * 0.09));
        });
        chips.setAttribute("opacity", seg(t, 0.65, 0.85));
      }
    };
  }

  // scene 6: headline
  function scene6(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Headline: best F1 under fair conditions", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const stat = el("g", { opacity: 0 }, g);
    el("rect", { x: 50, y: 152, width: 280, height: 130, rx: 10, fill: C.panel, stroke: C.green }, stat);
    TX(190, 216, "83.7", { fill: C.green, "font-size": 52, "font-weight": 800, "text-anchor": "middle" }, stat);
    TX(190, 246, "macro-F1 · SemEval-2010 Task 8", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, stat);
    TX(190, 266, "Table 1, four channels", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, stat);
    const bars = [
      { c: 430, v: 82.2, col: C.violet, l: "SVM", l2: "11 feature families" },
      { c: 570, v: 82.7, col: C.blue, l: "CR-CNN", l2: "plain" },
      { c: 710, v: 83.7, col: C.green, l: "SDP-LSTM", l2: "4 channels" },
      { c: 850, v: 84.1, col: C.red, l: "CR-CNN †", l2: "Other-class tuning" }
    ];
    const y0 = 380, k = 18;
    const anim = [];
    bars.forEach(function (b) {
      const vt = TX(b.c, 182, b.v.toFixed(1), { fill: b.col, "font-size": 14, "font-weight": 800, "text-anchor": "middle", opacity: 0 }, g);
      const attrs = { x: b.c - 40, y: y0, width: 80, height: 0, rx: 5, fill: b.col };
      if (b.l === "CR-CNN †") attrs["stroke-dasharray"] = "4 3";
      const rect = el("rect", attrs, g);
      TX(b.c, 402, b.l, { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, g);
      TX(b.c, 420, b.l2, { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, g);
      anim.push({ rect: rect, vt: vt, v: b.v });
    });
    TX(370, 216, "Table 1 · F1 · axis starts at 80", { fill: C.dim, "font-size": 12 }, g);
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 50, y: 440, width: 860, height: 40, rx: 8, fill: C.panel2 }, strip);
    TX(480, 465, "fair conditions = softmax + cross-entropy; † marks CR-CNN's special treatment of the uncounted Other class", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, strip);
    return {
      update: function (t) {
        stat.setAttribute("opacity", seg(t, 0.05, 0.3));
        anim.forEach(function (a, i) {
          const s = seg(t, 0.2 + i * 0.1, 0.5 + i * 0.1);
          const h = (a.v - 80) * k * s;
          a.rect.setAttribute("height", h);
          a.rect.setAttribute("y", y0 - h);
          a.vt.setAttribute("opacity", seg(t, 0.45 + i * 0.1, 0.6 + i * 0.1));
        });
        strip.setAttribute("opacity", seg(t, 0.75, 0.92));
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      footer: "SemEval-2010 Task 8: 8,000 train · 2,717 test · 18 directed classes + Other.",
      caption: "Relations are directed: swapping the two entities can flip the true label."
    },
    {
      build: scene2,
      footer: "Figure 1: the path splits at 'poured' — each entity walks inward on its own side.",
      caption: "The shortest dependency path is a few tokens; cutting it at the common ancestor yields two sub-paths."
    },
    {
      build: scene3,
      footer: "Figure 2: four channels · LSTM up each sub-path · max-pool · softmax.",
      caption: "Words are pretrained; POS, grammatical relations, and WordNet embeddings are learned with the task."
    },
    {
      build: scene4,
      footer: "Section 4.3: whole-path LSTM 82.2 · plain RNN 82.8 · split SDP-LSTM 83.7.",
      caption: "Both ingredients matter: direction-aware traversal and LSTM memory units."
    },
    {
      build: scene5,
      footer: "Table 2: all four channels 83.70; Figure 4: embeddings +2.16, inner cells hurt.",
      caption: "Each channel adds something; the gains do not simply add up."
    },
    {
      build: scene6,
      footer: "Headline: 83.7 F1 — best under fair conditions.",
      caption: "CR-CNN's 84.1 relies on special Other-class treatment; its plain score is 82.7."
    }
  ];
  function mount(host) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    host.appendChild(root);
    var svg = el("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    el("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(40, 54, "SDP-LSTM: Reading Relations along the Shortest Path", { "font-size": 24, "font-weight": 800, fill: C.ink }, svg);
    TX(40, 84, "Xu et al. (EMNLP 2015): split the dependency path at the common ancestor, LSTM up each side — 83.7% F1", { "font-size": 15, fill: C.dim }, svg);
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