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
  function panel(g, x, y, w, h, stroke) {
    return el("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.panel, stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  function box(g, x, y, w, h, txt, col, fs) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: col, "stroke-width": 1.3 }, g);
    TX(x + w / 2, y + h / 2 + (fs || 13) * 0.35, txt, { fill: col, "font-size": fs || 13, "font-weight": 700, "text-anchor": "middle" }, g);
  }
  function picGlyph(g, x, y, w, h) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: C.line }, g);
    el("circle", { cx: x + w * 0.3, cy: y + h * 0.32, r: Math.min(w, h) * 0.13, fill: C.amber, opacity: 0.85 }, g);
    el("path", { d: "M" + (x + 6) + " " + (y + h - 6) + " L" + (x + w * 0.42) + " " + (y + h * 0.5) + " L" + (x + w * 0.66) + " " + (y + h * 0.78) + " L" + (x + w * 0.8) + " " + (y + h * 0.62) + " L" + (x + w - 6) + " " + (y + h - 6) + " Z", fill: C.teal, opacity: 0.7 }, g);
  }
  function vbar(g, cx, baseY, h, col, vtxt) {
    const bg = el("g", { opacity: 0 }, g);
    const r = el("rect", { x: cx - 34, y: baseY, width: 68, height: 0, rx: 4, fill: col, opacity: 0.92 }, bg);
    const vt = TX(cx, baseY - 8, vtxt, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, bg);
    return {
      g: bg, h: h, baseY: baseY,
      set: function (s) {
        r.setAttribute("y", baseY - h * s);
        r.setAttribute("height", Math.max(0.01, h * s));
        vt.setAttribute("y", baseY - h * s - 8);
        vt.setAttribute("opacity", s);
      }
    };
  }
  function grow(bar, t, a, b) {
    bar.g.setAttribute("opacity", 1);
    bar.set(seg(t, a, b));
  }

  function scene1(g) {
    const gs = el("g", {}, g);
    // left: the task graph
    panel(gs, 70, 100, 400, 300, C.line);
    TX(270, 124, "The GVQA graph", { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, gs);
    const stages = [["P1 · Perception", C.blue], ["P2 · Prediction", C.teal], ["P3 · Planning", C.green], ["B · Behavior", C.amber], ["M · Motion", C.violet]];
    const stageGs = [];
    for (let i = 0; i < 5; i++) {
      const y = 138 + i * 50;
      const sg = el("g", { opacity: 0 }, gs);
      box(sg, 110, y, 200, 36, stages[i][0], stages[i][1], 13);
      stageGs.push(sg);
      if (i < 4) arrow(210, y + 36, 210, y + 50, C.dim, sg);
    }
    TX(270, 392, "solid: task-level edges · dashed: object-level edges", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, gs);
    // object-level dots
    const og = el("g", { opacity: 0 }, gs);
    el("circle", { cx: 370, cy: 170, r: 9, fill: "none", stroke: C.violet, "stroke-width": 1.5 }, og);
    el("circle", { cx: 415, cy: 210, r: 9, fill: "none", stroke: C.violet, "stroke-width": 1.5 }, og);
    el("circle", { cx: 385, cy: 262, r: 9, fill: "none", stroke: C.violet, "stroke-width": 1.5 }, og);
    el("line", { x1: 377, y1: 177, x2: 408, y2: 203, stroke: C.violet, "stroke-width": 1.3, "stroke-dasharray": "4 3" }, og);
    el("line", { x1: 412, y1: 219, x2: 390, y2: 254, stroke: C.violet, "stroke-width": 1.3, "stroke-dasharray": "4 3" }, og);
    // right: worked example
    const cards = [
      [100, "P1 · Perception", "Q: What objects are worth noting?", "A: a van, a sedan and a pedestrian in front.", C.blue],
      [212, "P2 · Prediction", "Q: Where might those objects move?", "A: cross the ped-crossing, move to the right lane.", C.teal],
      [324, "P3 · B · M", "Planning, behavior, motion:", "safe action → (moderate, straight) → waypoints.", C.green],
    ];
    const cardGs = [];
    for (let i = 0; i < 3; i++) {
      const cg = el("g", { opacity: 0 }, g);
      panel(cg, 500, cards[i][0], 400, 84, C.line);
      TX(516, cards[i][0] + 22, cards[i][1], { fill: cards[i][4], "font-size": 13, "font-weight": 800 }, cg);
      TX(516, cards[i][0] + 46, cards[i][2], { fill: C.ink, "font-size": 12.5 }, cg);
      TX(516, cards[i][0] + 66, cards[i][3], { fill: C.dim, "font-size": 12.5 }, cg);
      cardGs.push(cg);
    }
    const ctxAr = el("g", { opacity: 0 }, g);
    arrow(700, 186, 700, 210, C.amber, ctxAr);
    TX(716, 203, "Context:", { fill: C.amber, "font-size": 12, "font-weight": 700 }, ctxAr);
    const bn = banner(g, "Graph Visual Question Answering (GVQA)", "five question types wired by object-level and task-level edges", C.blue, 430);
    return {
      update: function (t) {
        for (let i = 0; i < 5; i++) fade(stageGs[i], t, 0.02 + i * 0.06, 0.14 + i * 0.06);
        fade(og, t, 0.3, 0.45);
        for (let i = 0; i < 3; i++) fade(cardGs[i], t, 0.35 + i * 0.12, 0.5 + i * 0.12);
        fade(ctxAr, t, 0.5, 0.62);
        fade(bn, t, 0.72, 0.85);
      }
    };
  }

  function scene2(g) {
    const panels = [];
    const specs = [
      [70, "DriveLM-nuScenes", C.blue, ["4,871 keyframes from 1,000 scenes", "91.4 QA pairs per frame", "144k P1 · 153k P2 · 146k P3 questions", "semi-rule-based: GT rules + human annotators", "multi-round quality checks with feedback"]],
      [500, "DriveLM-CARLA", C.green, ["64,285 frames from CARLA towns", "24.4 QA pairs per frame", "PDM-Lite expert drives the scenarios", "fully rule-based QA generation", "no human annotation needed"]],
    ];
    for (let i = 0; i < 2; i++) {
      const pg = el("g", { opacity: 0 }, g);
      panel(pg, specs[i][0], 108, 390, 290, C.line);
      TX(specs[i][0] + 195, 138, specs[i][1], { fill: specs[i][2], "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, pg);
      for (let j = 0; j < 5; j++) {
        TX(specs[i][0] + 24, 176 + j * 42, "•  " + specs[i][3][j], { fill: j < 3 ? C.ink : C.dim, "font-size": 13 }, pg);
      }
      panels.push(pg);
    }
    const vs = el("g", { opacity: 0 }, g);
    TX(480, 250, "vs", { fill: C.dim, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, vs);
    const bn = banner(g, "Two datasets, two labeling pipelines", "nuScenes: real world, semi-rule-based + humans · CARLA: simulator, fully rule-based", C.teal, 430);
    return {
      update: function (t) {
        fade(panels[0], t, 0.05, 0.3);
        fade(panels[1], t, 0.3, 0.55);
        fade(vs, t, 0.5, 0.6);
        fade(bn, t, 0.7, 0.85);
      }
    };
  }

  function scene3(g) {
    const top = el("g", { opacity: 0 }, g);
    picGlyph(top, 80, 112, 150, 96);
    TX(155, 224, "front camera", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, top);
    arrow(234, 160, 282, 160, C.blue, top);
    box(top, 286, 128, 210, 64, "", C.violet, 13);
    TX(391, 152, "BLIP-2 + LoRA", { fill: C.violet, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, top);
    TX(391, 174, "12.9M of 3.955B trainable", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, top);
    const tok = el("g", { opacity: 0 }, g);
    box(tok, 540, 122, 360, 76, "", C.amber, 12);
    TX(720, 146, "Motion as tokens", { fill: C.amber, "font-size": 13, "font-weight": 800, "text-anchor": "middle" }, tok);
    TX(720, 168, "waypoint distances → 256 bins added to the", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, tok);
    TX(720, 186, "tokenizer, decoded by their own LoRA weights", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, tok);
    arrow(500, 160, 536, 160, C.amber, tok);
    // context chain
    const chain = el("g", { opacity: 0 }, g);
    const names = ["P1", "P2", "P3", "B", "M"];
    const cols = [C.blue, C.teal, C.green, C.amber, C.violet];
    for (let i = 0; i < 5; i++) {
      const x = 80 + i * 168;
      box(chain, x, 268, 120, 40, names[i], cols[i], 15);
      if (i > 0) {
        arrow(x - 44, 288, x - 4, 288, C.amber, chain);
        TX(x - 24, 258, "Ctx", { fill: C.amber, "font-size": 10.5, "text-anchor": "middle" }, chain);
      }
    }
    TX(480, 336, "each stage is prompted with its parents' answers behind a 'Context: ' prefix", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, chain);
    const vars = el("g", { opacity: 0 }, g);
    box(vars, 80, 356, 240, 40, "None: no context", C.dim, 12.5);
    box(vars, 350, 356, 240, 40, "Chain: previous answer", C.amber, 12.5);
    box(vars, 620, 356, 240, 40, "Graph: every parent", C.green, 12.5);
    const bn = banner(g, "One VLM answers the whole graph", "context prompting chains the five stages · trajectory output as discrete tokens", C.violet, 434);
    return {
      update: function (t) {
        fade(top, t, 0.03, 0.18);
        fade(tok, t, 0.18, 0.33);
        fade(chain, t, 0.35, 0.55);
        fade(vars, t, 0.58, 0.72);
        fade(bn, t, 0.76, 0.9);
      }
    };
  }  function scene4(g) {
    const baseY = 380, sc = 4.2;
    const groups = [
      { cx: 280, title: "Behavior Acc (%)", vals: [35.70, 34.62, 39.73], cols: [C.dim, C.amber, C.green] },
      { cx: 680, title: "Speed Acc (%)", vals: [43.90, 41.28, 54.29], cols: [C.dim, C.amber, C.green] },
    ];
    const labels = ["None", "Chain", "Graph"];
    const bars = [], txts = [];
    for (let gi = 0; gi < 2; gi++) {
      const G = groups[gi];
      const tg = el("g", { opacity: 0 }, g);
      TX(G.cx, 128, G.title, { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, tg);
      txts.push(tg);
      for (let i = 0; i < 3; i++) {
        bars.push(vbar(g, G.cx + (i - 1) * 110, baseY, G.vals[i] * sc, G.cols[i], String(G.vals[i])));
        const lg = el("g", { opacity: 0 }, g);
        TX(G.cx + (i - 1) * 110, baseY + 20, labels[i], { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, lg);
        txts.push(lg);
      }
    }
    el("line", { x1: 100, y1: baseY, x2: 860, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
    const note = el("g", { opacity: 0 }, g);
    TX(480, 158, "UniAD-Single ADE 4.16 m  vs  DriveLM Graph 2.63 m", { fill: C.red, "font-size": 12, "text-anchor": "middle" }, note);
    const bn = banner(g, "Zero-shot on Waymo (trained on nuScenes)", "graph context lifts speed Acc 43.90 → 54.29 · dedicated planner degrades on new cameras", C.green, 434);
    return {
      update: function (t) {
        fade(txts[0], t, 0.02, 0.12);
        for (let i = 0; i < 6; i++) grow(bars[i], t, 0.08 + i * 0.05, 0.28 + i * 0.05);
        for (let i = 1; i < txts.length; i++) fade(txts[i], t, 0.2 + i * 0.03, 0.32 + i * 0.03);
        fade(txts[0], t, 0.02, 0.12);
        fade(note, t, 0.55, 0.68);
        fade(bn, t, 0.75, 0.9);
      }
    };
  }

  function scene5(g) {
    const baseY = 380, sc = 3.2;
    const vals = [54.69, 58.82, 57.49];
    const cols = [C.dim, C.blue, C.green];
    const names = ["ID 1", "ID 4", "ID 9"];
    const subs = ["P1 only", "+ prediction QA", "all 9 questions"];
    const bars = [], txts = [];
    for (let i = 0; i < 3; i++) {
      bars.push(vbar(g, 240 + i * 240, baseY, vals[i] * sc, cols[i], String(vals[i])));
      const lg = el("g", { opacity: 0 }, g);
      TX(240 + i * 240, baseY + 20, names[i], { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, lg);
      TX(240 + i * 240, baseY + 38, subs[i], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, lg);
      txts.push(lg);
    }
    el("line", { x1: 100, y1: baseY, x2: 860, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
    const tg = el("g", { opacity: 0 }, g);
    TX(480, 126, "Behavior Acc (%) by which QA answers feed the prompt (nuScenes val)", { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, tg);
    const note = el("g", { opacity: 0 }, g);
    TX(480, 152, "steering accuracy tells the same story: 75.22 → 80.98 → 80.63", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, note);
    const bn = banner(g, "Table 3: context is what helps", "perception-only context scores 54.69; adding prediction and planning answers reaches 57-59", C.blue, 434);
    return {
      update: function (t) {
        fade(tg, t, 0.02, 0.14);
        for (let i = 0; i < 3; i++) grow(bars[i], t, 0.1 + i * 0.1, 0.34 + i * 0.1);
        for (let i = 0; i < 3; i++) fade(txts[i], t, 0.2 + i * 0.1, 0.34 + i * 0.1);
        fade(note, t, 0.55, 0.68);
        fade(bn, t, 0.75, 0.9);
      }
    };
  }

  function scene6(g) {
    const baseY = 380, sc = 2.0;
    const vals = [4.59, 27.04, 92.35];
    const cols = [C.red, C.amber, C.green];
    const names = ["DriveLM-Agent", "+ Pedestrian QA", "+ Ped QA, GT context"];
    const bars = [], txts = [];
    for (let i = 0; i < 3; i++) {
      bars.push(vbar(g, 220 + i * 260, baseY, vals[i] * sc, cols[i], String(vals[i])));
      const lg = el("g", { opacity: 0 }, g);
      TX(220 + i * 260, baseY + 20, names[i], { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, lg);
      txts.push(lg);
    }
    el("line", { x1: 100, y1: baseY, x2: 860, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
    const tg = el("g", { opacity: 0 }, g);
    TX(480, 126, "Unseen pedestrians: behavior Acc (%) on DriveLM-CARLA-ped (Table 11)", { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, tg);
    const note = el("g", { opacity: 0 }, g);
    TX(480, 152, "training data had no pedestrians at all - the fix is one extra QA node", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, note);
    const bn = banner(g, "Headline: the graph is extensible", "a pedestrian QA node lifts accuracy 4.59 → 27.04, and 92.35 with ground-truth context", C.green, 434);
    return {
      update: function (t) {
        fade(tg, t, 0.02, 0.14);
        for (let i = 0; i < 3; i++) grow(bars[i], t, 0.1 + i * 0.12, 0.36 + i * 0.12);
        for (let i = 0; i < 3; i++) fade(txts[i], t, 0.22 + i * 0.12, 0.36 + i * 0.12);
        fade(note, t, 0.6, 0.72);
        fade(bn, t, 0.78, 0.92);
      }
    };
  }

  const STEPS = [
    { build: scene1, title: "Driving as a graph of questions", subtitle: "GVQA: perception, prediction, planning, behavior, motion - wired into one graph", footer: "Every answer has a place in the chain; every edge conditions the next question.", caption: "The paper's task: five question types connected by object-level edges (interacting pairs) and task-level edges (the driving pipeline's order). On the right, one real scene: each answer becomes the next question's context." },
    { build: scene2, title: "Two datasets, two pipelines", subtitle: "DriveLM-nuScenes from the real world, DriveLM-CARLA from a simulator expert", footer: "Quality checks - human-in-the-loop or rule-based - keep labels trustworthy.", caption: "nuScenes mixes ground-truth rules with human annotators under multi-round checks; CARLA runs a simplified expert (PDM-Lite) and generates QA fully by rules." },
    { build: scene3, title: "One VLM, context at every stage", subtitle: "BLIP-2 with LoRA answers the graph, reusing earlier answers as prompts", footer: "Motion waypoints become 256-bin tokens with their own LoRA branch.", caption: "Each stage is prompted with a 'Context: ' prefix of its parents' answers. None, Chain, and Graph variants isolate how much context matters." },
    { build: scene4, title: "Zero-shot transfer to Waymo", subtitle: "Trained on nuScenes, tested on Waymo's different camera setup - no adaptation", footer: "Graph context beats isolated answering on both datasets (Table 2).", caption: "Speed accuracy rises from 43.90 (no context) to 54.29 (graph context), while perception-based UniAD-Single degrades to 4.16 m ADE." },
    { build: scene5, title: "Which context actually helps", subtitle: "Table 3: behavior accuracy as upstream QA answers are added to the prompt", footer: "Prediction and planning answers matter most for the behavior stage.", caption: "Perception-only context gives 54.69 accuracy; adding prediction and planning answers reaches 57-59, with steering improving from 75.22 to ~81." },
    { build: scene6, title: "Headline: the graph fixes unseen objects", subtitle: "DriveLM-CARLA-ped: only pedestrian scenes, absent from all training data", footer: "Add one pedestrian QA node and accuracy jumps 4.59 → 27.04 (92.35 with GT context).", caption: "Table 11: the graph formulation is not fixed - new QA nodes extend the agent to novel scenarios, which flat VQA cannot do." }
  ];  function mount(host) {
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
