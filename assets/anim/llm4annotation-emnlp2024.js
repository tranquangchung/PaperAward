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
  const TITLE = "LLMs for Data Annotation: A Survey";
  const SUB = "Generate annotations, assess and filter them, then spend them on fine-tuning, alignment, or inference";

  // scene 1: the problem — human annotation is the bottleneck
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Labels power training data — and humans are the bottleneck", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const left = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 148, width: 430, height: 280, rx: 10, fill: C.panel2, stroke: C.line }, left);
    TX(60, 178, "Human annotation", { fill: C.dim, "font-size": 13, "font-weight": 700 }, left);
    TX(60, 210, "Crowd workers label examples one by one:", { fill: C.ink, "font-size": 14 }, left);
    TX(60, 236, "slow, expensive, sometimes inconsistent", { fill: C.ink, "font-size": 14 }, left);
    el("rect", { x: 60, y: 254, width: 390, height: 40, rx: 8, fill: C.panel }, left);
    TX(75, 279, "rationales, preferences, feedback: rarely affordable", { fill: C.dim, "font-size": 13 }, left);
    TX(60, 330, "Human experts annotated early rationale data -", { fill: C.dim, "font-size": 13 }, left);
    TX(60, 352, "\"significantly limiting its availability and scalability\".", { fill: C.dim, "font-size": 13, "font-style": "italic" }, left);
    TX(60, 400, "Can a model do the labeling?", { fill: C.ink, "font-size": 14, "font-weight": 700 }, left);
    const right = el("g", { opacity: 0 }, g);
    el("rect", { x: 490, y: 148, width: 430, height: 280, rx: 10, fill: C.panel2, stroke: C.line }, right);
    TX(510, 178, "LLM as annotator", { fill: C.dim, "font-size": 13, "font-weight": 700 }, right);
    el("rect", { x: 510, y: 196, width: 250, height: 64, rx: 10, fill: C.panel, stroke: C.line }, right);
    TX(635, 222, "Annotator model A", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, right);
    TX(635, 244, "GPT-4 / LLaMA draft it", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, right);
    el("line", { x1: 635, y1: 260, x2: 635, y2: 292, stroke: C.dim, "stroke-width": 2 }, right);
    el("polygon", { points: "627,286 643,286 635,298", fill: C.dim }, right);
    el("rect", { x: 510, y: 304, width: 390, height: 40, rx: 8, fill: C.panel }, right);
    TX(525, 329, "labels, instructions, rationales, feedback", { fill: C.ink, "font-size": 13 }, right);
    TX(510, 378, "Cheap at scale - but synthetic?", { fill: C.amber, "font-size": 14, "font-weight": 700 }, right);
    TX(510, 400, "Nobody knows yet what to trust or use.", { fill: C.dim, "font-size": 13 }, right);
    const foot = el("g", { opacity: 0 }, g);
    TX(480, 470, "This survey maps the whole practice: what to generate, how to check it, and how to spend it.", { fill: C.amber, "font-size": 14, "text-anchor": "middle" }, foot);
    return {
      update: function (t) {
        left.setAttribute("opacity", seg(t, 0, 0.3));
        right.setAttribute("opacity", seg(t, 0.4, 0.7));
        foot.setAttribute("opacity", seg(t, 0.75, 0.95));
      }
    };
  }

  // scene 2: the three-stage framework
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 128, "One pipeline, three stages", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const cols = [
      { x: 40, c: C.blue, name: "Generation", sub: ["Instruction & Response", "Label / Rationale", "Pairwise / Textual", "Feedback + domain data"] },
      { x: 355, c: C.amber, name: "Assessment", sub: ["Evaluating quality", "(human checks, task", "metrics, LLM judge)", "Filtering & selection"] },
      { x: 670, c: C.green, name: "Utilization", sub: ["Supervised fine-tuning", "Alignment tuning", "Inference time:", "ICL + reasoning"] }
    ];
    const boxes = cols.map(function (o) {
      const b = el("g", { opacity: 0 }, g);
      el("rect", { x: o.x, y: 160, width: 250, height: 250, rx: 12, fill: C.panel2, stroke: o.c, "stroke-width": 2 }, b);
      el("rect", { x: o.x, y: 160, width: 250, height: 46, rx: 12, fill: o.c, opacity: 0.18 }, b);
      TX(o.x + 125, 190, o.name, { fill: o.c, "font-size": 17, "font-weight": 800, "text-anchor": "middle" }, b);
      o.sub.forEach(function (s, i) {
        TX(o.x + 22, 236 + i * 30, s, { fill: C.ink, "font-size": 13 }, b);
      });
      return b;
    });
    const arrows = [1, 2].map(function (i) {
      const a = el("g", { opacity: 0 }, g);
      const x1 = cols[i - 1].x + 252, x2 = cols[i].x - 4;
      el("line", { x1: x1, y1: 285, x2: x2 - 10, y2: 285, stroke: C.dim, "stroke-width": 3 }, a);
      el("polygon", { points: (x2 - 12) + ",278 " + (x2 - 12) + ",292 " + x2 + ",285", fill: C.dim }, a);
      return a;
    });
    const foot = el("g", { opacity: 0 }, g);
    TX(480, 462, "Figure 1 of the survey: every surveyed method lands in one of these three boxes.", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, foot);
    return {
      update: function (t) {
        boxes.forEach(function (b, i) { b.setAttribute("opacity", seg(t, i * 0.18, i * 0.18 + 0.22)); });
        arrows.forEach(function (a, i) { a.setAttribute("opacity", seg(t, 0.55 + i * 0.15, 0.7 + i * 0.15)); });
        foot.setAttribute("opacity", seg(t, 0.85, 1));
      }
    };
  }

  // scene 3: the five annotation families
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 124, "What can an LLM annotate?", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const rows = [
      { n: "Instruction & Response", e: "seed task -> LLM drafts a fresh instruction + answer", c: C.blue },
      { n: "Label", e: "text -> class label (event extraction, tweet topics)", c: C.teal },
      { n: "Rationale", e: "math question -> step-by-step reasoning path", c: C.violet },
      { n: "Pairwise Feedback", e: "output A vs B -> judge picks the better one", c: C.amber },
      { n: "Textual Feedback", e: "response -> critique -> improved response", c: C.red }
    ];
    const rowsG = rows.map(function (o, i) {
      const r = el("g", { opacity: 0 }, g);
      const y = 150 + i * 58;
      el("rect", { x: 40, y: y, width: 700, height: 48, rx: 8, fill: C.panel2, stroke: C.line }, r);
      el("rect", { x: 40, y: y, width: 6, height: 48, rx: 3, fill: o.c }, r);
      TX(60, y + 20, o.n, { fill: o.c, "font-size": 14, "font-weight": 700 }, r);
      TX(60, y + 40, o.e, { fill: C.dim, "font-size": 12 }, r);
      return r;
    });
    const side = el("g", { opacity: 0 }, g);
    el("rect", { x: 760, y: 150, width: 160, height: 278, rx: 10, fill: C.panel, stroke: C.line }, side);
    TX(840, 200, "Domain-", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, side);
    TX(840, 220, "specific", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, side);
    TX(840, 252, "dialogue", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, side);
    TX(840, 274, "info extraction", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, side);
    TX(840, 296, "code", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, side);
    TX(840, 318, "counterfactuals", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, side);
    const foot = el("g", { opacity: 0 }, g);
    TX(480, 470, "Five families, one generator: the annotator model A turns prompts into training signal.", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, foot);
    return {
      update: function (t) {
        rowsG.forEach(function (r, i) { r.setAttribute("opacity", seg(t, i * 0.12, i * 0.12 + 0.18)); });
        side.setAttribute("opacity", seg(t, 0.6, 0.8));
        foot.setAttribute("opacity", seg(t, 0.85, 1));
      }
    };
  }

  // scene 4: generation strategies, diversity vs quality
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Generation: two criteria to steer", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const left = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 148, width: 430, height: 280, rx: 10, fill: C.panel2, stroke: C.blue, "stroke-width": 2 }, left);
    TX(60, 180, "Instruction diversity", { fill: C.blue, "font-size": 16, "font-weight": 800 }, left);
    ["persona-driven prompting", "attribute-based synthesis", "seed-based task expansion", "tree-search instruction planners"].forEach(function (s, i) {
      el("rect", { x: 60, y: 200 + i * 52, width: 390, height: 40, rx: 8, fill: C.panel }, left);
      TX(75, 225 + i * 52, s, { fill: C.ink, "font-size": 13 }, left);
    });
    const right = el("g", { opacity: 0 }, g);
    el("rect", { x: 490, y: 148, width: 430, height: 280, rx: 10, fill: C.panel2, stroke: C.green, "stroke-width": 2 }, right);
    TX(510, 180, "Response quality", { fill: C.green, "font-size": 16, "font-weight": 800 }, right);
    ["self-consistency sampling", "reading-comprehension framing", "self-distillation of answers"].forEach(function (s, i) {
      el("rect", { x: 510, y: 200 + i * 52, width: 390, height: 40, rx: 8, fill: C.panel }, right);
      TX(525, 225 + i * 52, s, { fill: C.ink, "font-size": 13 }, right);
    });
    TX(510, 386, "Rationales add structure:", { fill: C.dim, "font-size": 13 }, right);
    TX(510, 408, "trees, graphs, programs, debate", { fill: C.dim, "font-size": 13 }, right);
    const foot = el("g", { opacity: 0 }, g);
    TX(480, 470, "Diversity keeps the data useful; quality keeps the data safe to train on.", { fill: C.amber, "font-size": 14, "text-anchor": "middle" }, foot);
    return {
      update: function (t) {
        left.setAttribute("opacity", seg(t, 0, 0.35));
        right.setAttribute("opacity", seg(t, 0.4, 0.75));
        foot.setAttribute("opacity", seg(t, 0.8, 1));
      }
    };
  }

  // scene 5: assessment — evaluate then filter
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Assessment: score everything, keep the best", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const cands = el("g", { opacity: 0 }, g);
    TX(115, 156, "candidates", { fill: C.dim, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, cands);
    const scores = [0.91, 0.42, 0.77, 0.35, 0.84, 0.66];
    const chips = scores.map(function (s, i) {
      const c = el("g", { opacity: 0 }, cands);
      const y = 170 + i * 46;
      el("rect", { x: 55, y: y, width: 120, height: 36, rx: 8, fill: C.panel2, stroke: C.line }, c);
      TX(70, y + 23, "cand " + (i + 1), { fill: C.ink, "font-size": 12 }, c);
      TX(150, y + 23, s.toFixed(2), { fill: s > 0.5 ? C.green : C.red, "font-size": 12, "font-weight": 700, "text-anchor": "end" }, c);
      return { g: c, s: s };
    });
    const judge = el("g", { opacity: 0 }, g);
    el("rect", { x: 230, y: 170, width: 250, height: 250, rx: 10, fill: C.panel2, stroke: C.amber, "stroke-width": 2 }, judge);
    TX(355, 200, "Evaluate", { fill: C.amber, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, judge);
    ["Turking Test vs guidelines", "gold-label subsets", "task metrics (Self-BLEU, Pass@k)", "LLM-as-a-judge (+debate)"].forEach(function (s, i) {
      TX(250, 236 + i * 30, s, { fill: C.ink, "font-size": 12 }, judge);
    });
    const filt = el("g", { opacity: 0 }, g);
    el("rect", { x: 530, y: 170, width: 200, height: 250, rx: 10, fill: C.panel2, stroke: C.violet, "stroke-width": 2 }, filt);
    TX(630, 200, "Filter & select", { fill: C.violet, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, filt);
    ["rule-based heuristics", "reward-model scores", "LLM-ranked confidence"].forEach(function (s, i) {
      el("rect", { x: 548, y: 220 + i * 56, width: 164, height: 42, rx: 8, fill: C.panel }, filt);
      TX(630, 246 + i * 56, s, { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, filt);
    });
    const out = el("g", { opacity: 0 }, g);
    el("rect", { x: 780, y: 210, width: 140, height: 170, rx: 10, fill: C.panel, stroke: C.green, "stroke-width": 2 }, out);
    TX(850, 244, "kept set", { fill: C.green, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, out);
    TX(850, 276, "-> task", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, out);
    TX(850, 300, "learner L", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, out);
    const foot = el("g", { opacity: 0 }, g);
    TX(480, 470, "Only high-quality candidates survive to become training signal.", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, foot);
    return {
      update: function (t) {
        cands.setAttribute("opacity", seg(t, 0, 0.2));
        chips.forEach(function (c, i) { c.g.setAttribute("opacity", seg(t, 0.05 + i * 0.04, 0.15 + i * 0.04)); });
        judge.setAttribute("opacity", seg(t, 0.3, 0.5));
        filt.setAttribute("opacity", seg(t, 0.5, 0.7));
        out.setAttribute("opacity", seg(t, 0.7, 0.9));
        foot.setAttribute("opacity", seg(t, 0.85, 1));
      }
    };
  }

  // scene 6: utilization — three consumers (headline)
  function scene6(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Utilization: one kept set, three consumers", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const cols = [
      { x: 40, c: C.blue, n: "Fine-tuning", s: ["self-evolution loops", "(self-improvement,", "self-play)", "distill smaller models"] },
      { x: 355, c: C.violet, n: "Alignment", s: ["reward modeling from", "pairwise feedback;", "DPO on synthetic", "preference pairs"] },
      { x: 670, c: C.green, n: "Inference", s: ["ICL demos, prompts,", "rephrased tests;", "self-generated", "rationales + voting"] }
    ];
    const boxes = cols.map(function (o) {
      const b = el("g", { opacity: 0 }, g);
      el("rect", { x: o.x, y: 150, width: 250, height: 200, rx: 12, fill: C.panel2, stroke: o.c, "stroke-width": 2 }, b);
      TX(o.x + 125, 182, o.n, { fill: o.c, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, b);
      o.s.forEach(function (s, i) { TX(o.x + 24, 216 + i * 28, s, { fill: C.ink, "font-size": 12 }, b); });
      return b;
    });
    const banner = el("g", { opacity: 0 }, g);
    el("rect", { x: 120, y: 380, width: 720, height: 56, rx: 12, fill: C.green, opacity: 0.16 }, banner);
    el("rect", { x: 120, y: 380, width: 720, height: 56, rx: 12, fill: "none", stroke: C.green, "stroke-width": 2 }, banner);
    TX(480, 406, "Filter first, then train:", { fill: C.green, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, banner);
    TX(480, 426, "assessed synthetic annotations power all three stages.", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, banner);
    const foot = el("g", { opacity: 0 }, g);
    TX(480, 470, "And guard the loop: mix real data in to avoid model collapse.", { fill: C.amber, "font-size": 14, "text-anchor": "middle" }, foot);
    return {
      update: function (t) {
        boxes.forEach(function (b, i) { b.setAttribute("opacity", seg(t, i * 0.16, i * 0.16 + 0.22)); });
        banner.setAttribute("opacity", seg(t, 0.55, 0.75));
        foot.setAttribute("opacity", seg(t, 0.8, 1));
      }
    };
  }

  const STEPS = [
    {
      build: scene1, title: TITLE, subtitle: SUB,
      footer: "Human annotation is slow and expensive; LLMs promise labels at scale.",
      caption: "The problem: training data needs labels, human labeling is the bottleneck, and LLM annotation raises trust questions."
    },
    {
      build: scene2, title: TITLE, subtitle: SUB,
      footer: "The survey's taxonomy (Figure 1): generation, assessment, utilization.",
      caption: "Every surveyed method fits one of three stages: generate annotations, assess them, then utilize them."
    },
    {
      build: scene3, title: TITLE, subtitle: SUB,
      footer: "Five annotation families plus domain-specific data (Section 3).",
      caption: "LLMs annotate instructions, labels, rationales, pairwise preferences, textual feedback, and domain-specific data."
    },
    {
      build: scene4, title: TITLE, subtitle: SUB,
      footer: "Instruction diversity and response quality steer generation (Section 3.1).",
      caption: "Generation is steered by diversity (personas, attributes, seeds, search) and quality (self-consistency, framing, distillation)."
    },
    {
      build: scene5, title: TITLE, subtitle: SUB,
      footer: "Evaluate with judges or gold subsets, then filter with rules, rewards, or LLMs (Section 4).",
      caption: "Assessment scores every candidate; rule-based, reward-model, or LLM-driven selection keeps only the good ones."
    },
    {
      build: scene6, title: TITLE, subtitle: SUB,
      footer: "Headline: the kept annotations fine-tune, align, and prompt the learner (Section 5).",
      caption: "Headline: one filtered synthetic dataset feeds supervised fine-tuning, alignment tuning, and inference-time learning."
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