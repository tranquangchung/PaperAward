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

  // scene 1: every embedding scheme wanted new model code
  function scene1(root) {
    const g = el("g", {}, root);
    const rows = [
      { name: "Classic word embeddings", ex: "GloVe / FastText - one word, one vector", mode: "dropin" },
      { name: "Character features", ex: "Lample et al. 2016 - subword structure", mode: "rewire" },
      { name: "Contextualized embeddings", ex: "ELMo / BERT - 'Washington': name or place?", mode: "rewire" }
    ];
    const rowGs = rows.map(function (r, i) {
      const y = 112 + i * 88;
      const gg = el("g", { opacity: 0 }, g);
      el("rect", { x: 60, y: y, width: 840, height: 76, rx: 8, fill: C.panel2 }, gg);
      TX(84, y + 30, r.name, { fill: C.ink, "font-size": 15, "font-weight": 700 }, gg);
      TX(84, y + 54, r.ex, { fill: C.dim, "font-size": 12 }, gg);
      if (r.mode === "dropin") {
        el("rect", { x: 560, y: y + 18, width: 200, height: 40, rx: 6, fill: C.blue }, gg);
        TX(660, y + 43, "embedding layer", { fill: "#0b1220", "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gg);
        TX(845, y + 43, "drop-in", { fill: C.green, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, gg);
      } else {
        el("rect", { x: 455, y: y + 18, width: 165, height: 40, rx: 6, fill: C.violet }, gg);
        TX(537, y + 43, i === 1 ? "char CNN / RNN" : "trained LM states", { fill: "#0b1220", "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, gg);
        TX(635, y + 44, "+", { fill: C.dim, "font-size": 18, "font-weight": 800, "text-anchor": "middle" }, gg);
        el("rect", { x: 650, y: y + 18, width: 130, height: 40, rx: 6, fill: C.blue }, gg);
        TX(715, y + 43, "embedding layer", { fill: "#0b1220", "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, gg);
        TX(855, y + 43, "rewire", { fill: C.red, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, gg);
      }
      return gg;
    });
    const b = banner(g, "Three schemes, three architectures - states must be concatenated", "yet each is 'fundamentally just another method for embedding words'.", C.amber);
    return {
      update: function (t) {
        rowGs.forEach(function (rg, i) { fade(rg, t, 0.05 + i * 0.13, 0.22 + i * 0.13); });
        fade(b, t, 0.55, 0.72);
      }
    };
  }

  // scene 2: the one .embed() interface
  function scene2(root) {
    const g = el("g", {}, root);
    const head = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 140, width: 240, height: 70, rx: 8, fill: C.panel2 }, head);
    TX(180, 168, "Sentence object", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, head);
    TX(180, 194, "I love Berlin .", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, head);
    arrow(304, 175, 344, 175, C.blue, head);
    const iface = el("g", { opacity: 0 }, g);
    el("rect", { x: 350, y: 120, width: 250, height: 170, rx: 10, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, iface);
    TX(475, 152, "TokenEmbedding", { fill: C.violet, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, iface);
    TX(475, 184, ".embed(sentence)", { fill: C.ink, "font-size": 18, "font-weight": 800, "text-anchor": "middle" }, iface);
    TX(475, 214, "downloads vectors if missing", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, iface);
    TX(475, 234, "attaches them to every Token", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, iface);
    TX(475, 262, "no vocab, no one-hot encoding", { fill: C.teal, "font-size": 12, "text-anchor": "middle" }, iface);
    const chips = ["GloVe", "Flair LM", "ELMo", "BERT"];
    const chipGs = chips.map(function (nm, i) {
      const y = 124 + i * 44;
      const cg = el("g", { opacity: 0 }, g);
      el("rect", { x: 690, y: y, width: 190, height: 34, rx: 6, fill: C.panel2, stroke: C.line }, cg);
      TX(785, y + 22, nm, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, cg);
      arrow(686, y + 17, 606, y + 17, C.line, cg);
      return cg;
    });
    const out = el("g", { opacity: 0 }, g);
    TX(350, 322, "tokens carry vectors:", { fill: C.dim, "font-size": 12 }, out);
    ["I", "love", "Berlin"].forEach(function (w, i) {
      el("rect", { x: 350 + i * 84, y: 334, width: 70, height: 34, rx: 6, fill: C.panel2, stroke: C.blue }, out);
      TX(385 + i * 84, 356, w, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, out);
    });
    arrow(565, 294, 565, 328, C.blue, out);
    const b = banner(g, "One .embed() call for every embedding class", "the model architecture never changes - just swap the embedding.", C.green);
    return {
      update: function (t) {
        fade(head, t, 0.02, 0.16);
        fade(iface, t, 0.12, 0.28);
        chipGs.forEach(function (cg, i) { fade(cg, t, 0.25 + i * 0.09, 0.4 + i * 0.09); });
        fade(out, t, 0.6, 0.74);
        fade(b, t, 0.72, 0.86);
      }
    };
  }

  // scene 3: StackedEmbeddings
  function scene3(root) {
    const g = el("g", {}, root);
    const c1 = el("g", { opacity: 0 }, g);
    el("rect", { x: 120, y: 150, width: 320, height: 56, rx: 8, fill: C.panel2, stroke: C.blue, "stroke-width": 1.5 }, c1);
    TX(280, 174, "WordEmbeddings('glove')", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, c1);
    TX(280, 194, "classic static vectors", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, c1);
    const c2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 120, y: 240, width: 320, height: 56, rx: 8, fill: C.panel2, stroke: C.violet, "stroke-width": 1.5 }, c2);
    TX(280, 264, "FlairEmbeddings('news-forward')", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, c2);
    TX(280, 284, "character-level language model", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, c2);
    const stack = el("g", { opacity: 0 }, g);
    arrow(444, 178, 514, 206, C.line, stack);
    arrow(444, 268, 514, 238, C.line, stack);
    el("rect", { x: 520, y: 180, width: 300, height: 84, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, stack);
    TX(670, 210, "StackedEmbeddings([ ... ])", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, stack);
    TX(670, 232, "behaves like any other embedding", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, stack);
    TX(670, 252, "one .embed() interface", { fill: C.teal, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, stack);
    const out = el("g", { opacity: 0 }, g);
    arrow(670, 268, 670, 298, C.teal, out);
    el("rect", { x: 520, y: 302, width: 300, height: 52, rx: 8, fill: C.panel2 }, out);
    TX(670, 324, "tokens carry BOTH vector sets", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, out);
    TX(670, 344, "one call, unchanged model code", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, out);
    const note = el("g", { opacity: 0 }, g);
    TX(120, 350, "Lample-style word + character models:", { fill: C.dim, "font-size": 12 }, note);
    TX(120, 370, "stack the two classes, done.", { fill: C.dim, "font-size": 12 }, note);
    const b = banner(g, "Recommended stack: GloVe + Flair embeddings", "state-of-the-art accuracies across many sequence labeling tasks.", C.green);
    return {
      update: function (t) {
        fade(c1, t, 0.03, 0.18);
        fade(c2, t, 0.14, 0.3);
        fade(stack, t, 0.3, 0.48);
        fade(out, t, 0.52, 0.68);
        fade(note, t, 0.55, 0.7);
        fade(b, t, 0.7, 0.85);
      }
    };
  }

  // scene 4: data fetching + training pipeline
  function scene4(root) {
    const g = el("g", {}, root);
    const stages = [
      { t: "Dataset fetcher", col: C.blue, lines: ["CoNLL-03 / WikiNER", "UD (30 languages)", "IMDB / TREC-6 / EIEC"] },
      { t: "TaggedCorpus", col: C.teal, lines: ["train split", "dev split", "test split"] },
      { t: "ModelTrainer", col: C.violet, lines: ["minibatching", "checkpointing", "LR annealing"] },
      { t: "HYPEROPT TPE", col: C.amber, lines: ["tunes on dev split", "test set stays", "held out"] }
    ];
    const stageGs = stages.map(function (s, i) {
      const x = 50 + i * 225;
      const sg = el("g", { opacity: 0 }, g);
      el("rect", { x: x, y: 140, width: 200, height: 130, rx: 8, fill: C.panel2, stroke: C.line }, sg);
      TX(x + 100, 168, s.t, { fill: s.col, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, sg);
      s.lines.forEach(function (ln, j) {
        TX(x + 100, 198 + j * 22, ln, { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, sg);
      });
      if (i < 3) arrow(x + 204, 205, x + 221, 205, C.line, sg);
      return sg;
    });
    const ex = el("g", { opacity: 0 }, g);
    TX(50, 316, "task = NLPTask.UD_English", { fill: C.ink, "font-size": 13 }, ex);
    TX(50, 338, "corpus = NLPTaskDataFetcher.load_corpus(task)", { fill: C.dim, "font-size": 13 }, ex);
    TX(50, 366, "9 benchmark datasets read into splits automatically.", { fill: C.dim, "font-size": 12 }, ex);
    const b = banner(g, "Benchmarks download themselves", "licence-restricted sets like CoNLL-03 English/German are the exception.", C.amber);
    return {
      update: function (t) {
        stageGs.forEach(function (sg, i) { fade(sg, t, 0.05 + i * 0.12, 0.2 + i * 0.12); });
        fade(ex, t, 0.55, 0.7);
        fade(b, t, 0.72, 0.86);
      }
    };
  }

  // scene 5: the model zoo
  function scene5(root) {
    const g = el("g", {}, root);
    const code = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 116, width: 420, height: 128, rx: 8, fill: C.panel2, stroke: C.line }, code);
    TX(80, 148, "sentence = Sentence('I love Berlin .')", { fill: C.ink, "font-size": 13 }, code);
    TX(80, 180, "tagger = SequenceTagger.load('ner')", { fill: C.ink, "font-size": 13 }, code);
    TX(80, 212, "tagger.predict(sentence)", { fill: C.teal, "font-size": 13, "font-weight": 700 }, code);
    const toks = el("g", { opacity: 0 }, g);
    TX(60, 288, "output tags:", { fill: C.dim, "font-size": 12 }, toks);
    const words = [{ w: "I", x: 60, wdt: 36 }, { w: "love", x: 104, wdt: 62 }, { w: "Berlin", x: 174, wdt: 78 }, { w: ".", x: 260, wdt: 36 }];
    words.forEach(function (o) {
      const loc = o.w === "Berlin";
      el("rect", { x: o.x, y: 300, width: o.wdt, height: 36, rx: 6, fill: C.panel2, stroke: loc ? C.green : C.line, "stroke-width": loc ? 2 : 1 }, toks);
      TX(o.x + o.wdt / 2, 323, o.w, { fill: loc ? C.green : C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, toks);
    });
    TX(213, 362, "location", { fill: C.green, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, toks);
    const vars = [
      { t: "default - GPU, LM 2048 hidden", col: C.blue },
      { t: "fast - CPU, LM 1024 hidden", col: C.teal },
      { t: "multilingual - one model, 12 languages", col: C.violet }
    ];
    const varGs = vars.map(function (v, i) {
      const y = 116 + i * 62;
      const vg = el("g", { opacity: 0 }, g);
      el("rect", { x: 520, y: y, width: 380, height: 50, rx: 8, fill: C.panel2, stroke: v.col, "stroke-width": 1.5 }, vg);
      TX(540, y + 31, v.t, { fill: C.ink, "font-size": 13, "font-weight": 700 }, vg);
      return vg;
    });
    const b = banner(g, "Nine pretrained families ship with the framework", "NER, chunking, PoS, sentiment, offensive language - and more.", C.green);
    return {
      update: function (t) {
        fade(code, t, 0.03, 0.2);
        fade(toks, t, 0.25, 0.45);
        varGs.forEach(function (vg, i) { fade(vg, t, 0.45 + i * 0.1, 0.6 + i * 0.1); });
        fade(b, t, 0.72, 0.86);
      }
    };
  }

  // scene 6: headline
  function scene6(root) {
    const g = el("g", {}, root);
    const tiles = [
      { n: "10", col: C.blue, l: "embedding classes", l2: "one .embed() interface" },
      { n: "9", col: C.teal, l: "auto-download datasets", l2: "fetcher + tagged splits" },
      { n: "9", col: C.violet, l: "pretrained model families", l2: "default / fast / multilingual" }
    ];
    const tileGs = tiles.map(function (o, i) {
      const x = 70 + i * 290;
      const tg = el("g", { opacity: 0 }, g);
      el("rect", { x: x, y: 128, width: 250, height: 116, rx: 10, fill: C.panel2, stroke: C.line }, tg);
      TX(x + 125, 180, o.n, { fill: o.col, "font-size": 38, "font-weight": 800, "text-anchor": "middle" }, tg);
      TX(x + 125, 208, o.l, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, tg);
      TX(x + 125, 228, o.l2, { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, tg);
      return tg;
    });
    const pip = el("g", { opacity: 0 }, g);
    el("rect", { x: 280, y: 288, width: 400, height: 48, rx: 8, fill: C.panel }, pip);
    TX(480, 318, "$ pip install flair", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, pip);
    const b = banner(g, "Embeddings became plug-ins", "one interface, one install, state-of-the-art defaults.", C.green, 380);
    return {
      update: function (t) {
        tileGs.forEach(function (tg, i) { fade(tg, t, 0.06 + i * 0.12, 0.22 + i * 0.12); });
        fade(pip, t, 0.5, 0.66);
        fade(b, t, 0.68, 0.84);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "Every Embedding Wanted New Code",
      subtitle: "Classic, character-level, and contextual embeddings each demanded their own architecture",
      footer: "Section 1: each embedding scheme forced its own concatenation architecture.",
      caption: "The problem: every powerful embedding scheme demanded a new model architecture."
    },
    {
      build: scene2,
      title: "One Interface: .embed()",
      subtitle: "All ten embedding classes share a single contract - the model architecture never changes",
      footer: "Section 2.3: every embedding class implements the same .embed() contract.",
      caption: "The fix: one .embed() method for every embedding type - GloVe, character LMs, ELMo, BERT."
    },
    {
      build: scene3,
      title: "Stack Any Mixture",
      subtitle: "StackedEmbeddings composes several embeddings until it behaves like a single one",
      footer: "Section 2.3.3: StackedEmbeddings reproduces Lample-style word+character models.",
      caption: "Composition: stack any embeddings and the model still sees one interface."
    },
    {
      build: scene4,
      title: "Data and Training Built In",
      subtitle: "Fetch benchmarks, get tagged splits, train with checkpoints, tune with TPE",
      footer: "Sections 2.4-2.6: auto datasets, unified training, TPE tuning on dev.",
      caption: "The ecosystem: dataset fetcher, tagged corpus, unified trainer, TPE hyperparameter search."
    },
    {
      build: scene5,
      title: "The Model Zoo",
      subtitle: "Load a pretrained tagger and tag your text in three lines",
      footer: "Section 3.1: default GPU (2048 hidden) vs fast CPU (1024) vs multilingual.",
      caption: "The payoff for users: pretrained models one call away, in GPU, CPU, or multilingual flavors."
    },
    {
      build: scene6,
      title: "Headline: Plug-and-Play NLP",
      subtitle: "10 embedding classes, 9 datasets, 9 pretrained families - one pip install",
      footer: "Tables 1-3: framework coverage; accuracy claims live in Akbik et al. 2018.",
      caption: "FLAIR made embeddings plug-and-play and became a default toolkit for labeling tasks."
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