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
function scene1(g) {
  const root = el("g", {}, g);
  const panel = el("g", { opacity: 0 }, root);
  el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
  TX(480, 146, "Raw videos are long, sloppy, and unmeasurable", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, panel);
  const cards = el("g", { opacity: 0 }, panel);
  const info = [
    ["Too long, too sloppy", ["holidays, events, sports on phones", "and action cams: minutes of raw", "footage nobody will watch whole"], C.red],
    ["Keyframes lose motion", ["indexing picks still frames only -", "the panning shot, the jump, the", "landing are gone by definition"], C.amber],
    ["No way to measure", ["prior evaluations asked humans to", "compare summaries - one method", "cost a full week of user time"], C.red]
  ];
  info.forEach(function (c, i) {
    const x = 90 + i * 270;
    el("rect", { x: x, y: 166, width: 250, height: 118, rx: 8, fill: C.panel2, stroke: C.line }, cards);
    TX(x + 125, 190, c[0], { fill: c[2], "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, cards);
    c[1].forEach(function (ln, j) {
      TX(x + 125, 214 + j * 19, ln, { fill: C.dim, "font-size": 10.5, "text-anchor": "middle" }, cards);
    });
  });
  const why = el("g", { opacity: 0 }, panel);
  el("rect", { x: 90, y: 302, width: 780, height: 76, rx: 8, fill: "none", stroke: C.red }, why);
  TX(480, 330, "Summarization needs two things nobody had: ground truth - what humans", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, why);
  TX(480, 350, "actually keep - and cut points that do not jolt the viewer mid-motion.", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, why);
  const ban = banner(root, "A summary must be interesting AND watchable", "neither the data nor the metric existed yet", C.amber, 420);
  return { update: function (t) {
    fade(panel, t, 0.02, 0.12); fade(cards, t, 0.1, 0.3); fade(why, t, 0.42, 0.6); fade(ban, t, 0.62, 0.8);
  } };
}
function scene2(g) {
  const root = el("g", {}, g);
  const panel = el("g", { opacity: 0 }, root);
  el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
  TX(480, 146, "SumMe: a benchmark built from real human summaries", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, panel);
  const stats = el("g", { opacity: 0 }, panel);
  const st = [["25", "raw user videos"], ["15-18", "summaries per video"], ["40+ h", "total user time"]];
  st.forEach(function (s, i) {
    const x = 90 + i * 190;
    el("rect", { x: x, y: 166, width: 170, height: 92, rx: 8, fill: C.panel2, stroke: C.teal }, stats);
    TX(x + 85, 202, s[0], { fill: C.teal, "font-size": 21, "font-weight": 700, "text-anchor": "middle" }, stats);
    TX(x + 85, 228, s[1], { fill: C.dim, "font-size": 10.5, "text-anchor": "middle" }, stats);
  });
  el("rect", { x: 660, y: 166, width: 210, height: 92, rx: 8, fill: C.panel2, stroke: C.line }, stats);
  TX(765, 192, "controlled study", { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, stats);
  TX(765, 214, "41 subjects, ages 19-39", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, stats);
  TX(765, 232, "5-15% target length, audio off", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, stats);
  const notes = el("g", { opacity: 0 }, panel);
  const nl = [
    ["Subjects cut summaries in a simple watch-and-edit interface", C.dim],
    ["Agreement: pairwise f-measure F = 0.31 mean (min 0.18, max 0.51)", C.dim],
    ["Cronbach's alpha 0.74 - above 0.7, a reliable 'test'", C.dim],
    ["Disagreement caps methods: upper bound = 0.454 f-measure", C.amber],
    ["Became a standard summarization benchmark, used for years", C.green]
  ];
  nl.forEach(function (n, i) {
    TX(96, 292 + i * 20, n[0], { fill: n[1], "font-size": 11.5 }, notes);
  });
  const ban = banner(root, "Many references instead of one golden summary", "evaluation becomes cheap, automatic, absolute", C.teal, 420);
  return { update: function (t) {
    fade(panel, t, 0.02, 0.12); fade(stats, t, 0.1, 0.3); fade(notes, t, 0.34, 0.6); fade(ban, t, 0.66, 0.84);
  } };
}
function scene3(g) {
  const root = el("g", {}, g);
  const panel = el("g", { opacity: 0 }, root);
  el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
  TX(480, 146, "Superframes: boundaries that snap to stillness", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, panel);
  const plot = el("g", { opacity: 0 }, panel);
  el("rect", { x: 90, y: 162, width: 780, height: 108, rx: 8, fill: C.panel2, stroke: C.line }, plot);
  TX(110, 182, "normalized motion magnitude per frame", { fill: C.dim, "font-size": 10 }, plot);
  let pts = [];
  for (let k = 0; k <= 60; k++) {
    const x = 110 + k * 12.3;
    let m = 0.12 + 0.06 * Math.sin(k * 0.7) + 0.04 * Math.sin(k * 1.9);
    if (k > 24 && k < 30) m = 0.62 + 0.1 * Math.sin(k);
    if (k < 4) m = 0.05; if (k > 56) m = 0.06;
    pts.push(x.toFixed(1) + "," + (258 - m * 80).toFixed(1));
  }
  el("polyline", { points: pts.join(" "), fill: "none", stroke: C.dim, "stroke-width": 1.6 }, plot);
  [150, 280, 410, 540, 670, 800].forEach(function (bx, i) {
    arrow(bx, 262, bx + (i % 2 ? -14 : 12), 262, C.red, plot);
    el("line", { x1: bx, y1: 190, x2: bx, y2: 262, stroke: C.red, "stroke-width": 2, opacity: 0.75 }, plot);
  });
  [164, 268, 398, 528, 656, 786].forEach(function (bx) {
    el("line", { x1: bx, y1: 190, x2: bx, y2: 262, stroke: C.green, "stroke-width": 2 }, plot);
  });
  TX(110, 262, "", { fill: C.dim, "font-size": 9 }, plot);
  const eqp = el("g", { opacity: 0 }, panel);
  el("rect", { x: 90, y: 286, width: 430, height: 96, rx: 8, fill: C.panel2, stroke: C.line }, eqp);
  TX(104, 308, "energy of a superframe (Eq. 1)", { fill: C.ink, "font-size": 11.5, "font-weight": 700 }, eqp);
  TX(104, 330, "E(Sj) = 1 / (1 + gamma * Ccut(Sj)) * Pl(|Sj|)", { fill: C.blue, "font-size": 12 }, eqp);
  TX(104, 352, "Ccut = motion in first + last frame, via KLT (Eq. 2)", { fill: C.dim, "font-size": 10.5 }, eqp);
  TX(104, 372, "Pl = log-normal fit of human segment lengths (mode 1.85)", { fill: C.dim, "font-size": 10.5 }, eqp);
  const hc = el("g", { opacity: 0 }, panel);
  el("rect", { x: 540, y: 286, width: 330, height: 96, rx: 8, fill: C.panel2, stroke: C.line }, hc);
  TX(554, 308, "hill-climbing (red -> green)", { fill: C.ink, "font-size": 11.5, "font-weight": 700 }, hc);
  TX(554, 330, "start: uniform spacing, 1.85s", { fill: C.dim, "font-size": 10.5 }, hc);
  TX(554, 350, "move each boundary, keep if energy rises;", { fill: C.dim, "font-size": 10.5 }, hc);
  TX(554, 368, "delta shrinks 0.25s -> 0; converges < 10 iters", { fill: C.dim, "font-size": 10.5 }, hc);
  const ban = banner(root, "Cut where the camera is still", "segments a viewer would edit that way anyway", C.violet, 420);
  return { update: function (t) {
    fade(panel, t, 0.02, 0.12); fade(plot, t, 0.1, 0.32); fade(eqp, t, 0.36, 0.56); fade(hc, t, 0.5, 0.68); fade(ban, t, 0.7, 0.86);
  } };
}
function scene4(g) {
  const root = el("g", {}, g);
  const panel = el("g", { opacity: 0 }, root);
  el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
  TX(480, 146, "Interestingness: seven cues, one tiny quadratic model", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, panel);
  const chips = el("g", { opacity: 0 }, panel);
  const feats = ["attention", "colorfulness", "contrast", "edges", "landmark", "faces / persons", "follow object"];
  feats.forEach(function (f, i) {
    const x = 90 + (i % 4) * 196, y = 164 + Math.floor(i / 4) * 40;
    el("rect", { x: x, y: y, width: 186, height: 32, rx: 16, fill: C.panel2, stroke: C.blue }, chips);
    TX(x + 93, y + 21, f, { fill: C.ink, "font-size": 11.5, "text-anchor": "middle" }, chips);
  });
  TX(866, 224, "7 cues", { fill: C.dim, "font-size": 10, "text-anchor": "end" }, chips);
  const eq = el("g", { opacity: 0 }, panel);
  el("rect", { x: 90, y: 250, width: 430, height: 132, rx: 8, fill: C.panel2, stroke: C.line }, eq);
  TX(104, 274, "frame score (Eq. 3)", { fill: C.ink, "font-size": 11.5, "font-weight": 700 }, eq);
  TX(104, 298, "ik = w0 + sum_i wi*ui + sum_ij wij*ui*uj", { fill: C.blue, "font-size": 12.5 }, eq);
  TX(104, 322, "trained by least squares on human selection", { fill: C.dim, "font-size": 10.5 }, eq);
  TX(104, 340, "fractions: 100 frames per video, 50 samplings,", { fill: C.dim, "font-size": 10.5 }, eq);
  TX(104, 358, "weights averaged; leave-one-training over 25 videos", { fill: C.dim, "font-size": 10.5 }, eq);
  TX(104, 376, "image feats every 5th frame; motion on all frames", { fill: C.dim, "font-size": 10.5 }, eq);
  const gains = el("g", { opacity: 0 }, panel);
  el("rect", { x: 540, y: 250, width: 330, height: 132, rx: 8, fill: C.panel2, stroke: C.line }, gains);
  TX(554, 274, "what each cue adds (Fig. 6a)", { fill: C.ink, "font-size": 11.5, "font-weight": 700 }, gains);
  TX(554, 298, "attention: biggest single gain", { fill: C.green, "font-size": 10.5 }, gains);
  TX(554, 318, "colorfulness: simple but surprisingly strong", { fill: C.green, "font-size": 10.5 }, gains);
  TX(554, 338, "landmark + follow object: rare but decisive", { fill: C.green, "font-size": 10.5 }, gains);
  TX(554, 358, "contrast alone: slightly negative", { fill: C.red, "font-size": 10.5 }, gains);
  TX(554, 376, "pairwise terms capture cue interactions", { fill: C.dim, "font-size": 10.5 }, gains);
  const ban = banner(root, "A regression reads the cues humans read", "yet stays too simple to overfit 25 videos", C.blue, 420);
  return { update: function (t) {
    fade(panel, t, 0.02, 0.12); fade(chips, t, 0.1, 0.3); fade(eq, t, 0.34, 0.54); fade(gains, t, 0.5, 0.68); fade(ban, t, 0.7, 0.86);
  } };
}
function scene5(g) {
  const root = el("g", {}, g);
  const panel = el("g", { opacity: 0 }, root);
  el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
  TX(480, 146, "The summary is a knapsack, solved optimally", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, panel);
  const tl = el("g", { opacity: 0 }, panel);
  TX(90, 180, "one video, superframes in order - height = interestingness I(Si), width = duration", { fill: C.dim, "font-size": 10.5 }, tl);
  const vals = [0.25, 0.9, 0.35, 0.15, 0.8, 0.3, 0.55, 0.2, 0.45, 0.7, 0.25, 0.5];
  const widths = [40, 60, 35, 70, 55, 45, 60, 40, 55, 65, 45, 50];
  const keep = [0, 1, 3, 4, 7, 9];
  let x = 100;
  vals.forEach(function (v, i) {
    const h = v * 96, w = widths[i];
    const isK = keep.indexOf(i) >= 0;
    el("rect", { x: x, y: 300 - h, width: w - 4, height: h, rx: 3, fill: isK ? C.green : C.panel2, stroke: isK ? C.green : C.line }, tl);
    if (isK) TX(x + (w - 4) / 2, 300 - h - 8, v.toFixed(2), { fill: C.green, "font-size": 9.5, "text-anchor": "middle" }, tl);
    x += w;
  });
  el("line", { x1: 100, y1: 302, x2: 856, y2: 302, stroke: C.line, "stroke-width": 1 }, tl);
  TX(100, 322, "kept segments sum to <= Ls = 15% of the video", { fill: C.dim, "font-size": 10.5 }, tl);
  const kn = el("g", { opacity: 0 }, panel);
  el("rect", { x: 90, y: 336, width: 766, height: 46, rx: 8, fill: C.panel2, stroke: C.line }, kn);
  TX(104, 356, "maximize sum xi * I(Si)  subject to  sum xi * |Si| <= Ls     (Eq. 5)", { fill: C.blue, "font-size": 12 }, kn);
  TX(104, 374, "0/1 knapsack: dynamic programming, O(n * Ls), globally optimal - no diversity term needed (tested, no gain)", { fill: C.dim, "font-size": 10 }, kn);
  const ban = banner(root, "Spend 15% of the seconds where they buy the most", "every run gets the provably best subset", C.green, 420);
  return { update: function (t) {
    fade(panel, t, 0.02, 0.12); fade(tl, t, 0.1, 0.36); fade(kn, t, 0.4, 0.6); fade(ban, t, 0.64, 0.82);
  } };
}
function scene6(g) {
  const root = el("g", {}, g);
  const panel = el("g", { opacity: 0 }, root);
  el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
  TX(480, 146, "SumMe leaderboard: beats every method, trails only humans", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, panel);
  const bars = el("g", { opacity: 0 }, root === null ? panel : panel);
  const data = [
    ["uniform", 0.143, C.dim],
    ["cluster", 0.163, C.dim],
    ["attention", 0.167, C.dim],
    ["worst human", 0.179, C.amber],
    ["Ours", 0.234, C.green],
    ["mean human", 0.311, C.ink],
    ["best human", 0.409, C.ink],
    ["upper bound", 0.454, C.dim]
  ];
  const zeroX = 250, scale = 780, rh = 27, y0 = 160;
  data.forEach(function (row, i) {
    const y = y0 + i * rh;
    TX(zeroX - 10, y + 15, row[0], { fill: row[2], "font-size": 11.5, "font-weight": 700, "text-anchor": "end" }, bars);
    el("rect", { x: zeroX, y: y + 3, width: row[1] * scale, height: 16, rx: 3, fill: row[2], opacity: 0.85 }, bars);
    TX(zeroX + row[1] * scale + 8, y + 16, row[1].toFixed(3), { fill: C.ink, "font-size": 10.5 }, bars);
  });
  const note = el("g", { opacity: 0 }, panel);
  TX(90, y0 + 8 * rh + 16, "f-measure at 15% summary length; Ours = 52% of upper bound, 75% of average human (Table 2)", { fill: C.dim, "font-size": 10.5 }, note);
  const ban = banner(root, "0.234 vs 0.167 best baseline - above the worst human", "the benchmark, not just the method, outlived the paper", C.green, 430);
  return { update: function (t) {
    fade(panel, t, 0.02, 0.12); fade(bars, t, 0.1, 0.4); fade(note, t, 0.46, 0.64); fade(ban, t, 0.66, 0.84);
  } };
}
const STEPS = [
  { build: scene1, title: "Raw user videos", subtitle: "Long, sloppy, and impossible to judge fairly", footer: "No ground truth, no cheap evaluation, jarring cuts everywhere", caption: "Summarizing phone and action-cam footage needs two things that did not exist in 2014: human ground truth and cut points that do not jolt." },
  { build: scene2, title: "SumMe", subtitle: "25 videos, 15-18 human summaries each, 40+ hours of user time", footer: "Pairwise f-measure made evaluation automatic and absolute", caption: "The benchmark collects what humans actually keep; agreement (F = 0.31, alpha = 0.74) defines the achievable range." },
  { build: scene3, title: "Superframes", subtitle: "Segmentation whose boundaries snap to still frames", footer: "Energy Eq. 1 = cut cost from KLT motion x log-normal length prior", caption: "Hill-climbing moves each boundary until segments end where the camera is still - edits a viewer would make anyway." },
  { build: scene4, title: "Interestingness", subtitle: "Seven cues fused by a quadratic linear model", footer: "Trained on what humans selected, leave-one-training over 25 videos", caption: "Attention, colorfulness and follow-object cues carry most of the signal; pairwise terms keep the model tiny." },
  { build: scene5, title: "Selection", subtitle: "0/1 knapsack over superframes under a 15% budget", footer: "Dynamic programming returns the globally optimal subset", caption: "Duration is weight, interestingness is value; the provably best summary is found in O(n * Ls)." },
  { build: scene6, title: "Results", subtitle: "Mean f-measure on SumMe at 15% length", footer: "0.234 vs 0.167 best baseline, 75% of average human, above the worst human", caption: "The method beat every baseline; the pairwise-f-measure benchmark became a long-term standard." }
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
