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

  function fade(g, t, a, b) { g.setAttribute("opacity", seg(t, a, b)); }

  function arrow(x1, y1, x2, y2, col, parent) {
    el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.line, "stroke-width": 1.5 }, parent);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const a1 = ang + 2.6, a2 = ang - 2.6;
    el("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: col || C.line, "stroke-width": 1.5 }, parent);
    el("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: col || C.line, "stroke-width": 1.5 }, parent);
  }

  function banner(root, txt1, txt2, col, y) {
    y = y || 400;
    const g = el("g", { opacity: 0 }, root);
    el("rect", { x: 60, y: y, width: 840, height: 56, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
    TX(480, y + 24, txt1, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, g);
    if (txt2) TX(480, y + 44, txt2, { fill: col, "font-size": 13, "text-anchor": "middle" }, g);
    return g;
  }

  function dots(parent, x0, y0, cols, rows, dx, dy, r, col, opacity) {
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        el("circle", { cx: x0 + i * dx, cy: y0 + j * dy, r: r, fill: col, opacity: opacity }, parent);
      }
    }
  }

  // scene 1: evaluating RAG is the hidden bottleneck
  function scene1(root) {
    const g = el("g", {}, root);
    const flow = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 112, width: 400, height: 262, rx: 10, fill: C.panel2, stroke: C.line }, flow);
    TX(260, 138, "A typical RAG system", { fill: C.dim, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, flow);
    const chips = [
      { x: 84, t: "question", col: C.blue },
      { x: 220, t: "retriever + passage", col: C.teal },
      { x: 372, t: "answer", col: C.violet }
    ];
    chips.forEach(function (c, i) {
      el("rect", { x: c.x, y: 156, width: i === 1 ? 130 : 96, height: 34, rx: 6, fill: C.panel, stroke: c.col }, flow);
      TX(c.x + (i === 1 ? 65 : 48), 178, c.t, { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, flow);
    });
    arrow(182, 173, 216, 173, C.line, flow);
    arrow(352, 173, 368, 173, C.line, flow);
    TX(260, 218, "Three quality questions per run:", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, flow);
    const qs = [
      "Is the retrieved passage relevant?",
      "Is the answer faithful to the passage?",
      "Does the answer address the question?"
    ];
    qs.forEach(function (q, i) {
      TX(84, 246 + i * 28, "- " + q, { fill: C.red, "font-size": 13, "font-weight": 700 }, flow);
    });
    TX(260, 350, "score all three, for every system you compare", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, flow);

    const opts = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 112, width: 400, height: 122, rx: 10, fill: C.panel, stroke: C.red, "stroke-width": 1.5 }, opts);
    TX(520, 138, "Option A: hand annotation", { fill: C.red, "font-size": 14, "font-weight": 800 }, opts);
    TX(520, 160, "test questions, gold passages, and responses -", { fill: C.ink, "font-size": 12 }, opts);
    TX(520, 178, "labeled per domain. Expert time, high cost,", { fill: C.ink, "font-size": 12 }, opts);
    TX(520, 196, "and a new benchmark for every new corpus.", { fill: C.ink, "font-size": 12 }, opts);
    el("rect", { x: 500, y: 250, width: 400, height: 122, rx: 10, fill: C.panel, stroke: C.amber, "stroke-width": 1.5 }, opts);
    TX(520, 276, "Option B: hand-written prompts (RAGAS)", { fill: C.amber, "font-size": 14, "font-weight": 800 }, opts);
    TX(520, 298, "Fixed heuristic prompts to a frozen LLM:", { fill: C.ink, "font-size": 12 }, opts);
    TX(520, 316, "cheap, but little adaptability to new domains", { fill: C.ink, "font-size": 12 }, opts);
    TX(520, 334, "and no guarantees about evaluation quality.", { fill: C.ink, "font-size": 12 }, opts);

    const b = banner(g, "Evaluation is the bottleneck", "you need scoring that adapts to any domain - with statistical guarantees.", C.amber);
    return {
      update: function (t) {
        fade(flow, t, 0.03, 0.2);
        fade(opts, t, 0.25, 0.45);
        fade(b, t, 0.6, 0.78);
      }
    };
  }

  // scene 2: ARES pipeline overview - three stages
  function scene2(root) {
    const g = el("g", {}, root);
    const stages = [
      { x: 60, col: C.amber, t: "Stage 1", d1: "Generate synthetic data", d2: "LLM writes questions and", d3: "answers from your passages" },
      { x: 350, col: C.blue, t: "Stage 2", d1: "Prepare LLM judges", d2: "fine-tune 3 classifiers on", d3: "synthetic triples + negatives" },
      { x: 640, col: C.green, t: "Stage 3", d1: "Rank with confidence", d2: "score samples, apply PPI,", d3: "rank by CI midpoints" }
    ];
    const sgs = stages.map(function (s, i) {
      const sg = el("g", { opacity: 0 }, g);
      el("rect", { x: s.x, y: 120, width: 260, height: 130, rx: 10, fill: C.panel, stroke: s.col, "stroke-width": 1.5 }, sg);
      TX(s.x + 130, 146, s.t, { fill: s.col, "font-size": 13, "font-weight": 800, "text-anchor": "middle" }, sg);
      TX(s.x + 130, 172, s.d1, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, sg);
      TX(s.x + 130, 198, s.d2, { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, sg);
      TX(s.x + 130, 216, s.d3, { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, sg);
      if (i < 2) arrow(s.x + 264, 185, s.x + 286, 185, C.line, sg);
      return sg;
    });
    const ins = [
      { x: 60, t: "in-domain passage set" },
      { x: 350, t: "5+ few-shot query examples" },
      { x: 640, t: "150-300 human labels" }
    ];
    const igs = ins.map(function (c, i) {
      const ig = el("g", { opacity: 0 }, g);
      el("rect", { x: c.x, y: 296, width: 260, height: 44, rx: 8, fill: C.panel2, stroke: C.line }, ig);
      TX(c.x + 130, 323, c.t, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, ig);
      arrow(c.x + 130, 292, c.x + 130, 256, C.line, ig);
      return ig;
    });
    const b = banner(g, "Self-supervised from your own corpus", "no hand-built benchmark per domain - the corpus itself becomes the training set.", C.green);
    return {
      update: function (t) {
        sgs.forEach(function (sg, i) { fade(sg, t, 0.05 + i * 0.12, 0.2 + i * 0.12); });
        igs.forEach(function (ig, i) { fade(ig, t, 0.45 + i * 0.08, 0.6 + i * 0.08); });
        fade(b, t, 0.7, 0.88);
      }
    };
  }

  // scene 3: synthetic data + weak/strong negatives
  function scene3(root) {
    const g = el("g", {}, root);
    const left = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 112, width: 420, height: 268, rx: 10, fill: C.panel2, stroke: C.line }, left);
    TX(270, 138, "positives from the corpus", { fill: C.dim, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, left);
    el("rect", { x: 90, y: 152, width: 360, height: 40, rx: 6, fill: C.panel, stroke: C.amber }, left);
    TX(270, 177, "in-domain passage", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, left);
    arrow(270, 194, 270, 210, C.line, left);
    el("rect", { x: 90, y: 214, width: 360, height: 40, rx: 6, fill: C.panel, stroke: C.blue }, left);
    TX(270, 232, "FLAN-T5 XXL + 5 few-shot examples", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, left);
    TX(270, 248, "writes a synthetic question and answer", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, left);
    arrow(270, 256, 270, 272, C.line, left);
    el("rect", { x: 90, y: 276, width: 360, height: 36, rx: 6, fill: C.panel, stroke: C.green }, left);
    TX(270, 299, "query - passage - answer triple", { fill: C.green, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, left);
    TX(270, 340, "filter: keep only queries whose source", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, left);
    TX(270, 358, "passage is retrieved as the top-1 result", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, left);

    const right = el("g", { opacity: 0 }, g);
    el("rect", { x: 520, y: 112, width: 380, height: 124, rx: 10, fill: C.panel, stroke: C.violet, "stroke-width": 1.5 }, right);
    TX(540, 138, "Weak negatives", { fill: C.violet, "font-size": 14, "font-weight": 800 }, right);
    TX(540, 160, "random unrelated in-domain passages;", { fill: C.ink, "font-size": 12 }, right);
    TX(540, 178, "answers generated from other passages", { fill: C.ink, "font-size": 12 }, right);
    TX(540, 196, "(easy cases the judge must reject)", { fill: C.dim, "font-size": 12 }, right);
    el("rect", { x: 520, y: 252, width: 380, height: 128, rx: 10, fill: C.panel, stroke: C.red, "stroke-width": 1.5 }, right);
    TX(540, 278, "Strong negatives", { fill: C.red, "font-size": 14, "font-weight": 800 }, right);
    TX(540, 300, "passages from the SAME document (BM25", { fill: C.ink, "font-size": 12 }, right);
    TX(540, 318, "top-10 fallback); LLM-written contradictory", { fill: C.ink, "font-size": 12 }, right);
    TX(540, 336, "answers (hard cases near the boundary)", { fill: C.ink, "font-size": 12 }, right);
    TX(540, 360, "generated in equal numbers", { fill: C.dim, "font-size": 12 }, right);

    const b = banner(g, "Positives, easy negatives, and hard negatives", "contrast between weak and strong examples teaches the judges the exact decision boundary.", C.amber);
    return {
      update: function (t) {
        fade(left, t, 0.05, 0.25);
        fade(right, t, 0.3, 0.5);
        fade(b, t, 0.62, 0.8);
      }
    };
  }

  // scene 4: three fine-tuned judges
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 118, "input to every judge: query + retrieved passage + generated answer", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    const judges = [
      { x: 60, col: C.blue, t: "Context relevance", q: "Is the passage usable", q2: "for this question?" },
      { x: 350, col: C.teal, t: "Answer faithfulness", q: "Is the answer grounded", q2: "in the passage?" },
      { x: 640, col: C.violet, t: "Answer relevance", q: "Does the answer address", q2: "the question?" }
    ];
    const jgs = judges.map(function (j, i) {
      const jg = el("g", { opacity: 0 }, g);
      el("rect", { x: j.x, y: 134, width: 260, height: 160, rx: 10, fill: C.panel, stroke: j.col, "stroke-width": 1.5 }, jg);
      TX(j.x + 130, 160, j.t, { fill: j.col, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, jg);
      TX(j.x + 130, 186, j.q, { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, jg);
      TX(j.x + 130, 204, j.q2, { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, jg);
      el("rect", { x: j.x + 30, y: 218, width: 200, height: 30, rx: 6, fill: C.panel2 }, jg);
      TX(j.x + 130, 238, "DeBERTa-v3-Large + head", { fill: C.dim, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, jg);
      TX(j.x + 88, 274, "positive", { fill: C.green, "font-size": 13, "font-weight": 800, "text-anchor": "middle" }, jg);
      TX(j.x + 172, 274, "negative", { fill: C.red, "font-size": 13, "font-weight": 800, "text-anchor": "middle" }, jg);
      return jg;
    });
    const notes = [
      { x: 60, t: "contrastive fine-tuning" },
      { x: 350, t: "early stop: 3 epochs w/o gain" },
      { x: 640, t: "no API at eval time - your GPUs" }
    ];
    const ngs = notes.map(function (c, i) {
      const ng = el("g", { opacity: 0 }, g);
      el("rect", { x: c.x, y: 312, width: 260, height: 40, rx: 8, fill: C.panel2, stroke: C.line }, ng);
      TX(c.x + 130, 337, c.t, { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, ng);
      return ng;
    });
    const b = banner(g, "One lightweight classifier per property", "domain-tailored judges replace one generic prompt for all three metrics.", C.green);
    return {
      update: function (t) {
        jgs.forEach(function (jg, i) { fade(jg, t, 0.05 + i * 0.12, 0.2 + i * 0.12); });
        ngs.forEach(function (ng, i) { fade(ng, t, 0.45 + i * 0.08, 0.6 + i * 0.08); });
        fade(b, t, 0.7, 0.88);
      }
    };
  }

  // scene 5: PPI - the trust layer
  function scene5(root) {
    const g = el("g", {}, root);
    const labeled = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 112, width: 220, height: 150, rx: 10, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, labeled);
    TX(170, 136, "human preference set", { fill: C.blue, "font-size": 13, "font-weight": 800, "text-anchor": "middle" }, labeled);
    dots(labeled, 92, 158, 8, 4, 22, 18, 3.4, C.blue, 0.85);
    TX(170, 246, "~300 labeled datapoints", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, labeled);

    const rect = el("g", { opacity: 0 }, g);
    arrow(284, 187, 356, 187, C.amber, rect);
    el("rect", { x: 360, y: 158, width: 130, height: 58, rx: 8, fill: C.panel, stroke: C.amber, "stroke-width": 1.5 }, rect);
    TX(425, 182, "rectifier", { fill: C.amber, "font-size": 13, "font-weight": 800, "text-anchor": "middle" }, rect);
    TX(425, 200, "learns judge errors", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, rect);
    arrow(494, 187, 560, 187, C.amber, rect);

    const scored = el("g", { opacity: 0 }, g);
    el("rect", { x: 564, y: 112, width: 336, height: 150, rx: 10, fill: C.panel, stroke: C.line }, scored);
    TX(732, 136, "judge-scored machine samples", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, scored);
    for (let i = 0; i < 10; i++) {
      for (let j = 0; j < 4; j++) {
        el("circle", { cx: 600 + i * 29, cy: 160 + j * 18, r: 3.4, fill: (i + j) % 3 === 0 ? C.red : C.green, opacity: 0.8 }, scored);
      }
    }
    TX(732, 246, "thousands of unlabeled triples", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, scored);

    const bars = el("g", { opacity: 0 }, g);
    TX(480, 296, "95% confidence intervals from PPI (real NQ systems)", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, bars);
    function sx(v) { return 300 + v * 520; }
    el("line", { x1: sx(0), y1: 310, x2: sx(1), y2: 310, stroke: C.line, "stroke-width": 1 }, bars);
    [0, 0.5, 1].forEach(function (v) {
      TX(sx(v), 326, v.toFixed(1), { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, bars);
    });
    const rows = [
      { nm: "BM25 + MPT", lo: 0.21, hi: 0.35, mid: 0.28, col: C.red },
      { nm: "ColBERT + GPT-4", lo: 0.88, hi: 0.96, mid: 0.92, col: C.green }
    ];
    rows.forEach(function (r, i) {
      const y = 344 + i * 30;
      TX(290, y + 4, r.nm, { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "end" }, bars);
      el("line", { x1: sx(r.lo), y1: y, x2: sx(r.hi), y2: y, stroke: r.col, "stroke-width": 5, "stroke-linecap": "round" }, bars);
      el("circle", { cx: sx(r.mid), cy: y, r: 5, fill: r.col }, bars);
      TX(sx(r.hi) + 14, y + 4, r.mid.toFixed(2), { fill: r.col, "font-size": 12, "font-weight": 800 }, bars);
    });

    const b = banner(g, "A few hundred labels buy statistical guarantees", "PPI intervals captured the ground-truth scores over 95% of the time.", C.green);
    return {
      update: function (t) {
        fade(labeled, t, 0.03, 0.2);
        fade(rect, t, 0.2, 0.36);
        fade(scored, t, 0.32, 0.5);
        fade(bars, t, 0.5, 0.7);
        fade(b, t, 0.7, 0.88);
      }
    };
  }

  // scene 6: headline results
  function scene6(root) {
    const g = el("g", {}, root);
    const tiles = [
      { x: 60, col: C.blue, big: "+59.9", l1: "accuracy points over RAGAS", l2: "context relevance (+14.4 answer rel.)" },
      { x: 350, col: C.green, big: "0.91-1.0", l1: "Kendall tau on 10 real RAG systems", l2: "NQ / WoW / FEVER, C.R. and A.R." },
      { x: 640, col: C.violet, big: "-78%", l1: "labels vs annotation sampling", l2: "yet tau 0.08 higher on average" }
    ];
    const tgs = tiles.map(function (tl, i) {
      const tg = el("g", { opacity: 0 }, g);
      el("rect", { x: tl.x, y: 116, width: 260, height: 148, rx: 10, fill: C.panel, stroke: tl.col, "stroke-width": 1.5 }, tg);
      TX(tl.x + 130, 168, tl.big, { fill: tl.col, "font-size": 34, "font-weight": 800, "text-anchor": "middle" }, tg);
      TX(tl.x + 130, 200, tl.l1, { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, tg);
      TX(tl.x + 130, 222, tl.l2, { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, tg);
      return tg;
    });
    const cmp = el("g", { opacity: 0 }, g);
    TX(480, 296, "judge accuracy, HotpotQA context relevance", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, cmp);
    const rows = [
      { nm: "RAGAS", v: 17.2, col: C.red },
      { nm: "ARES", v: 92.3, col: C.green }
    ];
    rows.forEach(function (r, i) {
      const y = 318 + i * 34;
      TX(250, y + 15, r.nm, { fill: C.ink, "font-size": 13, "font-weight": 800, "text-anchor": "end" }, cmp);
      el("rect", { x: 270, y: y, width: 540, height: 22, rx: 5, fill: C.panel }, cmp);
      el("rect", { x: 270, y: y, width: Math.round(540 * r.v / 100), height: 22, rx: 5, fill: r.col }, cmp);
      TX(270 + Math.round(540 * r.v / 100) + 10, y + 16, r.v.toFixed(1) + "%", { fill: r.col, "font-size": 13, "font-weight": 800 }, cmp);
    });
    const b = banner(g, "Evaluation becomes cheap - and trustworthy", "synthetic training data + 3 small judges + ~300 labels = certified RAG rankings.", C.green);
    return {
      update: function (t) {
        tgs.forEach(function (tg, i) { fade(tg, t, 0.05 + i * 0.1, 0.2 + i * 0.1); });
        fade(cmp, t, 0.4, 0.6);
        fade(b, t, 0.65, 0.83);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "Evaluating RAG Is the Hidden Bottleneck",
      subtitle: "Retrieval-augmented generation answers are only as good as the pipeline behind them - and nobody agrees how to score that",
      footer: "Section 1: RAG quality depends on retriever, generator, and prompt - and human evaluation is slow and costly.",
      caption: "The problem: RAG evaluation needs human judgment at scale, and existing cheap metrics fall short."
    },
    {
      build: scene2,
      title: "ARES: Three Stages, One Pipeline",
      subtitle: "Generate training data from your corpus, fine-tune small judges, then calibrate their scores with prediction-powered inference",
      footer: "Section 3: Stage 1 synthetic data, Stage 2 fine-tuned judges, Stage 3 PPI calibration.",
      caption: "The framework: everything ARES trains on comes from the user's own retrieval corpus."
    },
    {
      build: scene3,
      title: "Teach Judges with Self-Generated Data",
      subtitle: "A large generator turns passages into positive and negative question-passage-answer triples - no human labels needed",
      footer: "Section 3.1: positives use real passages; weak negatives drop context, strong negatives swap passages.",
      caption: "Stage 1: synthetic triples with easy and hard negatives give judges a crisp decision boundary."
    },
    {
      build: scene4,
      title: "Three Cheap Judges, One per Metric",
      subtitle: "DeBERTa-v3-Large classifiers replace one giant prompt for context relevance, faithfulness, and answer relevance",
      footer: "Section 3.2: binary heads fine-tuned on the synthetic triples; evaluation runs locally, no API calls.",
      caption: "Stage 2: each metric gets its own fine-tuned classifier trained on the generated triples."
    },
    {
      build: scene5,
      title: "PPI: Trust the Judges with 300 Labels",
      subtitle: "A rectifier learns judge errors on a tiny human preference set, then produces calibrated scores and confidence intervals",
      footer: "Section 3.3: prediction-powered inference tightens intervals using thousands of machine-scored samples.",
      caption: "Stage 3: a few hundred human labels buy statistically valid rankings of any RAG system."
    },
    {
      build: scene6,
      title: "Headline: Accurate Rankings, Few Labels",
      subtitle: "ARES matches or beats GPT-3.5 and GPT-4 judges at a fraction of the labels - and costs almost nothing to run",
      footer: "Table 1: up to +59.9 accuracy points over RAGAS; Table 5: tau up to 0.97 on real systems; 78% fewer labels.",
      caption: "The result: certified RAG rankings from three small judges and ~300 labeled datapoints."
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