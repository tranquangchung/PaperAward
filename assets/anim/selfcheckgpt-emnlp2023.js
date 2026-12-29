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

  // scene 1: the problem — fluent text, hidden confidence
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Fluent text, hidden confidence", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const left = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 148, width: 440, height: 290, rx: 10, fill: C.panel2, stroke: C.line }, left);
    TX(60, 178, "GPT-3: \"Wikipedia passage about Giuseppe Mariani\"", { fill: C.dim, "font-size": 13, "font-weight": 700 }, left);
    el("rect", { x: 60, y: 192, width: 400, height: 120, rx: 8, fill: C.panel }, left);
    TX(75, 218, "Giuseppe Mariani was an Italian professional", { fill: C.ink, "font-size": 14 }, left);
    TX(75, 240, "footballer who played as a forward.", { fill: C.ink, "font-size": 14 }, left);
    const hl = el("rect", { x: 70, y: 252, width: 252, height: 24, rx: 4, fill: C.red, opacity: 0 }, left);
    TX(75, 270, "He was born in Milan, Italy.", { fill: C.ink, "font-size": 14, "font-weight": 700 }, left);
    TX(75, 298, "He died in Rome, Italy. ...", { fill: C.ink, "font-size": 14 }, left);
    TX(60, 344, "Plausible, confident, and false:", { fill: C.red, "font-size": 13, "font-weight": 700 }, left);
    TX(60, 366, "the samples below will say Naples and Pavia.", { fill: C.red, "font-size": 13 }, left);
    TX(60, 412, "How do we catch it without a fact database?", { fill: C.dim, "font-size": 13, "font-style": "italic" }, left);
    const right = el("g", { opacity: 0 }, g);
    el("rect", { x: 520, y: 148, width: 400, height: 290, rx: 10, fill: C.panel2, stroke: C.line }, right);
    TX(720, 178, "The black box", { fill: C.dim, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, right);
    el("rect", { x: 600, y: 196, width: 240, height: 74, rx: 10, fill: C.panel, stroke: C.line }, right);
    TX(720, 226, "LLM API", { fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle" }, right);
    TX(720, 250, "ChatGPT / GPT-3 endpoints", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, right);
    el("line", { x1: 720, y1: 270, x2: 720, y2: 306, stroke: C.dim, "stroke-width": 2 }, right);
    el("polygon", { points: "712,300 728,300 720,312", fill: C.dim }, right);
    el("rect", { x: 580, y: 318, width: 280, height: 44, rx: 8, fill: C.panel, stroke: C.line }, right);
    TX(720, 345, "returns: text only", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, right);
    TX(720, 392, "token probabilities: unavailable", { fill: C.red, "font-size": 13, "text-anchor": "middle" }, right);
    TX(720, 414, "grey-box and proxy detectors assume they exist", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, right);
    const foot = el("g", { opacity: 0 }, g);
    TX(480, 472, "Existing hallucination detectors rely on token probabilities — closed APIs never expose them.", { fill: C.amber, "font-size": 14, "text-anchor": "middle" }, foot);
    return {
      update: function (t) {
        left.setAttribute("opacity", seg(t, 0, 0.25));
        hl.setAttribute("opacity", 0.35 * seg(t, 0.3, 0.45));
        right.setAttribute("opacity", seg(t, 0.4, 0.65));
        foot.setAttribute("opacity", seg(t, 0.7, 0.9));
      }
    };
  }

  // scene 2: the core idea — one query, twenty re-samples
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 124, "One query, twenty re-samples", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const left = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 148, width: 260, height: 46, rx: 8, fill: C.panel2, stroke: C.line }, left);
    TX(170, 168, "Query", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, left);
    TX(170, 186, "\"Biography of Giuseppe Mariani\"", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, left);
    el("line", { x1: 170, y1: 194, x2: 170, y2: 216, stroke: C.dim, "stroke-width": 2 }, left);
    el("polygon", { points: "162,212 178,212 170,224", fill: C.dim }, left);
    el("rect", { x: 40, y: 224, width: 260, height: 54, rx: 10, fill: C.panel, stroke: C.blue }, left);
    TX(170, 248, "LLM", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, left);
    TX(170, 268, "same query, asked N + 1 times", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, left);
    el("line", { x1: 105, y1: 278, x2: 105, y2: 306, stroke: C.dim, "stroke-width": 2 }, left);
    el("polygon", { points: "97,302 113,302 105,314", fill: C.dim }, left);
    el("rect", { x: 40, y: 314, width: 260, height: 106, rx: 8, fill: C.panel, stroke: C.line }, left);
    TX(56, 338, "Main response R", { fill: C.blue, "font-size": 13, "font-weight": 700 }, left);
    TX(56, 356, "beam search, temperature 0.0", { fill: C.dim, "font-size": 11 }, left);
    TX(56, 382, "\"He was born in Milan,", { fill: C.ink, "font-size": 13 }, left);
    TX(56, 400, "Italy.\"  ...", { fill: C.ink, "font-size": 13 }, left);
    const right = el("g", { opacity: 0 }, g);
    el("rect", { x: 340, y: 148, width: 580, height: 272, rx: 10, fill: C.panel2, stroke: C.line }, right);
    TX(630, 174, "Samples S1 ... S20  (temperature 1.0)", { fill: C.dim, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, right);
    const chips = [
      "born in Naples", "born in Milan", "born in Pavia", "born in Naples", "born in Rome",
      "born in Pavia", "born in Naples", "born in Milan", "born in Rome", "born in Pavia",
      "born in Naples", "born in Turin", "born in Pavia", "born in Naples", "born in Milan",
      "born in Rome", "born in Naples", "born in Pavia", "born in Milan", "born in Naples"
    ];
    const chipGs = [];
    for (let i = 0; i < 20; i++) {
      const cx = 360 + (i % 5) * 110, cy = 190 + Math.floor(i / 5) * 58;
      const cg = el("g", { opacity: 0 }, right);
      const isMilan = chips[i] === "born in Milan";
      el("rect", { x: cx, y: cy, width: 100, height: 44, rx: 6, fill: isMilan ? C.panel : C.panel, stroke: isMilan ? C.amber : C.line }, cg);
      TX(cx + 50, cy + 18, "S" + (i + 1), { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, cg);
      TX(cx + 50, cy + 34, chips[i], { fill: isMilan ? C.amber : C.ink, "font-size": 10, "text-anchor": "middle" }, cg);
      chipGs.push(cg);
    }
    el("line", { x1: 300, y1: 250, x2: 336, y2: 250, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "4 4" }, right);
    const score = el("g", { opacity: 0 }, g);
    el("rect", { x: 340, y: 436, width: 580, height: 52, rx: 8, fill: C.panel, stroke: C.red }, score);
    TX(630, 458, "\"born in Milan\" is supported by 4 of 20 samples", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, score);
    TX(630, 478, "low sample support  ->  score near 1.0  ->  flagged as hallucination", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, score);
    return {
      update: function (t) {
        left.setAttribute("opacity", seg(t, 0, 0.2));
        right.setAttribute("opacity", seg(t, 0.15, 0.3));
        chipGs.forEach(function (cg, i) {
          cg.setAttribute("opacity", seg(t, 0.2 + 0.02 * i, 0.32 + 0.02 * i));
        });
        score.setAttribute("opacity", seg(t, 0.75, 0.92));
      }
    };
  }

  // scene 3: five comparators, one principle
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Five comparators, one principle: do the samples support the sentence?", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const rows = [
      { name: "BERTScore", desc: "best-matching sample sentence under RoBERTa embeddings", val: "58.18", col: C.teal },
      { name: "QA (MQAG)", desc: "answer multiple-choice questions from R vs each sample", val: "61.07", col: C.teal },
      { name: "n-gram", desc: "train a surrogate LM on samples, score log-probabilities", val: "64.71", col: C.teal },
      { name: "NLI", desc: "DeBERTa contradiction score: sample vs sentence", val: "74.14", col: C.violet },
      { name: "Prompt", desc: "LLM judges Yes/No support per sample (needs strong LLM)", val: "78.32", col: C.green }
    ];
    const rowGs = [];
    for (let i = 0; i < rows.length; i++) {
      const y = 146 + i * 62;
      const rg = el("g", { opacity: 0 }, g);
      const best = i === rows.length - 1;
      el("rect", { x: 60, y: y, width: 840, height: 52, rx: 8, fill: C.panel, stroke: best ? C.green : C.line }, rg);
      TX(80, y + 24, rows[i].name, { fill: rows[i].col, "font-size": 15, "font-weight": 700 }, rg);
      TX(80, y + 43, "Table 2, Pearson w/ human scores", { fill: C.dim, "font-size": 10 }, rg);
      TX(290, y + 31, rows[i].desc, { fill: C.ink, "font-size": 13 }, rg);
      TX(880, y + 31, rows[i].val, { fill: rows[i].col, "font-size": 17, "font-weight": 800, "text-anchor": "end" }, rg);
      rowGs.push(rg);
    }
    const foot = el("g", { opacity: 0 }, g);
    TX(480, 478, "Accuracy rises with the capability of the comparator — all use only the samples.", { fill: C.amber, "font-size": 14, "text-anchor": "middle" }, foot);
    return {
      update: function (t) {
        rowGs.forEach(function (rg, i) {
          rg.setAttribute("opacity", seg(t, 0.05 + 0.13 * i, 0.18 + 0.13 * i));
        });
        foot.setAttribute("opacity", seg(t, 0.78, 0.92));
      }
    };
  }

  // scene 4: the evaluation resource
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 124, "A new benchmark: hand-annotated GPT-3 WikiBio passages", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const tiles = [
      { big: "238", small: "passages: top 20% longest WikiBio articles" },
      { big: "1908", small: "sentences annotated for factuality" },
      { big: "184.7", small: "average tokens per passage (GPT-2 tokenizer)" },
      { big: "N = 20", small: "stochastic samples per query, temperature 1.0" }
    ];
    const tileGs = [];
    for (let i = 0; i < tiles.length; i++) {
      const x = 60 + (i % 2) * 430, y = 146 + Math.floor(i / 2) * 78;
      const tg = el("g", { opacity: 0 }, g);
      el("rect", { x: x, y: y, width: 410, height: 66, rx: 8, fill: C.panel, stroke: C.line }, tg);
      TX(x + 20, y + 42, tiles[i].big, { fill: C.blue, "font-size": 26, "font-weight": 800 }, tg);
      TX(x + 130, y + 30, tiles[i].small.split(",")[0], { fill: C.ink, "font-size": 12 }, tg);
      if (tiles[i].small.indexOf(",") >= 0) {
        TX(x + 130, y + 48, tiles[i].small.split(",")[1].trim(), { fill: C.ink, "font-size": 12 }, tg);
      }
      tileGs.push(tg);
    }
    // label histogram
    const hist = el("g", { opacity: 0 }, g);
    TX(480, 330, "Sentence labels (percent of 1908 sentences)", { fill: C.dim, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, hist);
    const bars = [
      { lab: "Major Inaccurate", pct: 39.9, col: C.red },
      { lab: "Minor Inaccurate", pct: 33.1, col: C.amber },
      { lab: "Accurate", pct: 27.0, col: C.green }
    ];
    const y0 = 428, k = 2.0;
    const barEls = [];
    for (let i = 0; i < bars.length; i++) {
      const x = 180 + i * 220;
      const h = bars[i].pct * k;
      const b = el("rect", { x: x, y: y0, width: 120, height: 0, rx: 4, fill: bars[i].col, opacity: 0.85 }, hist);
      barEls.push({ e: b, h: h, x: x });
      TX(x + 60, y0 + 22, bars[i].lab, { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, hist);
      TX(x + 60, y0 + 40, bars[i].pct.toFixed(1) + "%", { fill: bars[i].col, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, hist);
    }
    el("line", { x1: 140, y1: y0, x2: 820, y2: y0, stroke: C.line }, hist);
    TX(830, 356, "Cohen's kappa: 0.595 (3-class)", { fill: C.dim, "font-size": 12 }, hist);
    TX(830, 374, "0.748 (2-class)", { fill: C.dim, "font-size": 12 }, hist);
    const pcts = barEls.map(function (b) { return b.h; });
    return {
      update: function (t) {
        tileGs.forEach(function (tg, i) { tg.setAttribute("opacity", seg(t, 0.02 + 0.08 * i, 0.14 + 0.08 * i)); });
        hist.setAttribute("opacity", seg(t, 0.42, 0.58));
        barEls.forEach(function (b, i) {
          const s = seg(t, 0.5 + 0.1 * i, 0.68 + 0.1 * i);
          b.e.setAttribute("height", pcts[i] * s);
          b.e.setAttribute("y", y0 - pcts[i] * s);
        });
      }
    };
  }

  // scene 5: Table 2 horizontal bars — non-factual detection
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Sentence-level detection: non-factual AUC-PR (Table 2)", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const rows = [
      { lab: "Random baseline", v: 72.96, col: C.line },
      { lab: "GPT-3 Avg(-logp)  [grey-box]", v: 83.21, col: C.blue },
      { lab: "GPT-3 Max(-logp)  [grey-box]", v: 87.51, col: C.blue },
      { lab: "LLaMA-30B Avg(H)  [proxy]", v: 80.80, col: C.dim },
      { lab: "SelfCheckGPT  BERTScore", v: 81.96, col: C.teal },
      { lab: "SelfCheckGPT  QA", v: 84.26, col: C.teal },
      { lab: "SelfCheckGPT  Unigram (max)", v: 85.63, col: C.teal },
      { lab: "SelfCheckGPT  NLI", v: 92.50, col: C.violet },
      { lab: "SelfCheckGPT  Prompt", v: 93.42, col: C.green }
    ];
    const x0 = 360, k = 4.4, y0 = 152, dh = 32;
    const barEls = [];
    for (let i = 0; i < rows.length; i++) {
      const y = y0 + i * dh;
      TX(x0 - 12, y + 14, rows[i].lab, { fill: rows[i].col === C.line ? C.dim : C.ink, "font-size": 12, "text-anchor": "end" }, g);
      const b = el("rect", { x: x0, y: y, width: 0, height: 20, rx: 4, fill: rows[i].col, opacity: 0.9 }, g);
      const v = TX(x0 + 8, y + 15, "", { fill: C.ink, "font-size": 12, "font-weight": 700 }, g);
      barEls.push({ b: b, v: v, w: rows[i].v * k, val: rows[i].v });
    }
    el("line", { x1: x0, y1: y0 - 8, x2: x0, y2: y0 + rows.length * dh - 6, stroke: C.line }, g);
    const foot = el("g", { opacity: 0 }, g);
    TX(480, 478, "Prompt beats every probability-based baseline; all SelfCheckGPT rows are black-box and zero-resource.", { fill: C.amber, "font-size": 14, "text-anchor": "middle" }, foot);
    return {
      update: function (t) {
        barEls.forEach(function (o, i) {
          const s = seg(t, 0.05 + 0.07 * i, 0.22 + 0.07 * i);
          o.b.setAttribute("width", o.w * s);
          o.v.setAttribute("x", x0 + o.w * s + 8);
          o.v.textContent = s > 0.95 ? o.val.toFixed(2) : "";
        });
        foot.setAttribute("opacity", seg(t, 0.8, 0.93));
      }
    };
  }

  // scene 6: headline paired bars
  function scene6(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Black-box sampling beats grey-box probabilities", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const y0 = 455, k = 2.85;
    const groups = [
      {
        name: "Non-factual AUC-PR",
        a: { lab: "GPT-3 Max(-logp)", v: 87.51, col: C.blue },
        b: { lab: "SelfCheckGPT-Prompt", v: 93.42, col: C.green }
      },
      {
        name: "Pearson corr. w/ humans",
        a: { lab: "GPT-3 Avg(-logp)", v: 57.04, col: C.blue },
        b: { lab: "SelfCheckGPT-Prompt", v: 78.32, col: C.green }
      }
    ];
    const anims = [];
    groups.forEach(function (grp, gi) {
      const cx = 250 + gi * 460;
      TX(cx, 148, grp.name, { fill: C.dim, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, g);
      [grp.a, grp.b].forEach(function (bar, bi) {
        const x = cx - 110 + bi * 130;
        const h = bar.v * k;
        const r = el("rect", { x: x, y: y0, width: 90, height: 0, rx: 5, fill: bar.col, opacity: 0.9 }, g);
        const vt = TX(x + 45, y0 - h - 10, bar.v.toFixed(2), { fill: bar.col, "font-size": 15, "font-weight": 800, "text-anchor": "middle", opacity: 0 }, g);
        TX(x + 45, y0 + 22, bar.lab, { fill: C.ink, "font-size": 11, "text-anchor": "middle" }, g);
        anims.push({ r: r, vt: vt, h: h });
      });
    });
    el("line", { x1: 90, y1: y0, x2: 870, y2: y0, stroke: C.line }, g);
    return {
      update: function (t) {
        anims.forEach(function (o, i) {
          const s = seg(t, 0.08 + 0.1 * i, 0.3 + 0.1 * i);
          o.r.setAttribute("height", o.h * s);
          o.r.setAttribute("y", y0 - o.h * s);
          o.vt.setAttribute("opacity", s > 0.9 ? 1 : 0);
        });
      }
    };
  }

  const TITLE = "SelfCheckGPT: Detect Hallucinations";
  const SUB = "Sample the LLM 20 times; unsupported sentences are flagged as hallucinations - beats grey-box baselines";
  const STEPS = [
    {
      build: scene1, title: TITLE, subtitle: SUB,
      footer: "Detectors assumed access to token probabilities - closed APIs do not expose them.",
      caption: "GPT-3 confidently invents a birthplace for Giuseppe Mariani, and the text-only API exposes no token probabilities to catch it."
    },
    {
      build: scene2, title: TITLE, subtitle: SUB,
      footer: "N = 20 samples at temperature 1.0; the assessed response uses beam search at temperature 0.0.",
      caption: "The same query is asked twenty times: samples restate the model's knowledge consistently, while invented details appear rarely."
    },
    {
      build: scene3, title: TITLE, subtitle: SUB,
      footer: "Five comparators instantiate 'support'; values are Table 2 Pearson correlations with human scores.",
      caption: "Any comparator that measures sample support works: embedding similarity, question answering, a surrogate n-gram, NLI, or prompting an LLM."
    },
    {
      build: scene4, title: TITLE, subtitle: SUB,
      footer: "238 GPT-3-generated WikiBio passages, 1908 sentences labeled by human annotators.",
      caption: "No hallucination benchmark existed, so the authors generate Wikipedia-style passages with GPT-3 and hand-annotate every sentence."
    },
    {
      build: scene5, title: TITLE, subtitle: SUB,
      footer: "Sentence-level non-factual AUC-PR from Table 2; black-box rows use only sampled text.",
      caption: "The Prompt variant reaches 93.42 AUC-PR, ahead of every grey-box and proxy baseline, without a single token probability."
    },
    {
      build: scene6, title: TITLE, subtitle: SUB,
      footer: "Best grey-box GPT-3 probability baselines versus SelfCheckGPT-Prompt (Table 2).",
      caption: "Headline: sampling consistency from a black box ranks passages better (Pearson 78.32 vs 57.04) than the model's own hidden probabilities."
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