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
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, root);
    TX(480, 146, "Catastrophic forgetting: tasks arrive one after another", { fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle" }, root);
    const cards = [
      ["Sequence of tasks", "Flower, Scenes, Birds, Cars,", "Aircraft, Actions, Letters, SVHN", C.blue],
      ["Training erases old tasks", "plain fine-tuning: 32.67% avg accuracy", "26.29-point average forgetting", C.red],
      ["Capacity is limited", "you cannot preserve everything;", "forgetting has to be selective", C.amber]
    ];
    const gs = cards.map(function (c, i) {
      const gg = el("g", { opacity: 0 }, root);
      const x = 90 + i * 270;
      el("rect", { x: x, y: 166, width: 250, height: 118, rx: 8, fill: C.panel2, stroke: c[3], "stroke-width": 1.2 }, gg);
      TX(x + 125, 192, c[0], { fill: c[3], "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gg);
      TX(x + 125, 220, c[1], { fill: C.ink, "font-size": 11.5, "text-anchor": "middle" }, gg);
      TX(x + 125, 240, c[2], { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, gg);
      return gg;
    });
    const why = el("g", { opacity: 0 }, root);
    el("rect", { x: 90, y: 302, width: 780, height: 76, rx: 8, fill: C.panel2, stroke: C.red, "stroke-width": 1 }, why);
    TX(480, 328, "EWC and SI fix this with a penalty - but their importances come from the loss,", { fill: C.ink, "font-size": 12.5, "text-anchor": "middle" }, why);
    TX(480, 348, "so they need labels, a training loop, and freeze the moment training ends.", { fill: C.ink, "font-size": 12.5, "text-anchor": "middle" }, why);
    TX(480, 368, "A deployed system sees unlabeled data all day - and none of it helps.", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, why);
    const ban = banner(root, "Training on new tasks erases the old ones", "and label-based importance cannot use the data a real system sees", C.amber, 420);
    return { update: function (t) {
      fade(gs[0], t, 0.02, 0.14); fade(gs[1], t, 0.1, 0.24); fade(gs[2], t, 0.34, 0.46);
      fade(why, t, 0.5, 0.66); fade(ban, t, 0.66, 0.84);
    } };
  }
  function scene2(g) {
    const root = el("g", {}, g);
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, root);
    TX(480, 146, "The switch: importance from the function, not from the loss", { fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle" }, root);
    const mk = function (x, col, title, rows) {
      const gg = el("g", { opacity: 0 }, root);
      el("rect", { x: x, y: 164, width: 390, height: 216, rx: 8, fill: C.panel2, stroke: col, "stroke-width": 1.2 }, gg);
      TX(x + 195, 190, title, { fill: col, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gg);
      rows.forEach(function (r, i) {
        TX(x + 18, 218 + i * 26, r[0], { fill: C.dim, "font-size": 11.5 }, gg);
        TX(x + 200, 218 + i * 26, r[1], { fill: C.ink, "font-size": 11.5 }, gg);
      });
      return gg;
    };
    const left = mk(80, C.red, "EWC / SI: based on the loss", [
      ["signal", "loss vs ground-truth labels"],
      ["needs", "labels + the training loop"],
      ["timing", "frozen when training ends"],
      ["data", "training set only"],
      ["aim", "protect the whole task"]
    ]);
    const right = mk(490, C.green, "MAS: based on the function", [
      ["signal", "sensitivity of F(x) to a weight"],
      ["needs", "nothing - unlabeled data works"],
      ["timing", "any time, incl. deployment"],
      ["data", "whatever is at hand"],
      ["aim", "protect even one class"]
    ]);
    const ban = banner(root, "If the output does not move, the weight can move", "score how much F depends on each parameter - no labels, no loss, no training loop", C.green, 420);
    return { update: function (t) {
      fade(left, t, 0.02, 0.16); fade(right, t, 0.24, 0.42); fade(ban, t, 0.66, 0.84);
    } };
  }
  function scene3(g) {
    const root = el("g", {}, g);
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, root);
    TX(480, 146, "One backward pass scores every weight", { fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle" }, root);
    const flow = el("g", { opacity: 0 }, root);
    const nodes = [["x", 130], ["network", 280], ["F(x)", 430], ["|F(x)|^2", 590], ["gradients g", 760]];
    nodes.forEach(function (n, i) {
      el("rect", { x: n[1] - 52, y: 176, width: 104, height: 34, rx: 6, fill: C.panel2, stroke: i === 4 ? C.violet : C.line }, flow);
      TX(n[1], 198, n[0], { fill: i === 4 ? C.violet : C.ink, "font-size": 12.5, "text-anchor": "middle" }, flow);
      if (i < 4) arrow(n[1] + 52, 193, nodes[i + 1][1] - 56, 193, C.dim, flow);
    });
    el("rect", { x: 90, y: 230, width: 780, height: 64, rx: 8, fill: C.panel2, stroke: C.line }, flow);
    TX(480, 254, "F(x; theta + delta) - F(x; theta) ~ sum_ij g_ij delta_ij      (Eq. 1)", { fill: C.ink, "font-size": 12.5, "text-anchor": "middle" }, flow);
    TX(480, 278, "Omega_ij = (1/N) sum_k |g_ij(x_k)|   - accumulate over all data points   (Eq. 2)", { fill: C.violet, "font-size": 12.5, "text-anchor": "middle" }, flow);
    const trick = el("g", { opacity: 0 }, root);
    el("rect", { x: 90, y: 306, width: 780, height: 72, rx: 8, fill: C.panel2, stroke: C.teal, "stroke-width": 1 }, trick);
    TX(480, 330, "Vector output would need one backward pass per output dimension.", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, trick);
    TX(480, 350, "The squared l2 norm gives one scalar: same scores, n times faster", { fill: C.teal, "font-size": 12, "text-anchor": "middle" }, trick);
    TX(480, 368, "(0.51% vs 0.50% first-task drop over 6 numbers - no loss)", { fill: C.dim, "font-size": 10.5, "text-anchor": "middle" }, trick);
    const ban = banner(root, "Sensitivity, measured once per sample", "importance = how much the prediction moves when the weight moves", C.violet, 420);
    return { update: function (t) {
      fade(flow, t, 0.02, 0.2); fade(trick, t, 0.34, 0.52); fade(ban, t, 0.66, 0.84);
    } };
  }
  function scene4(g) {
    const root = el("g", {}, g);
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, root);
    TX(480, 146, "Variable-stiffness glue for the next task", { fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle" }, root);
    const ax = el("g", { opacity: 0 }, root);
    el("line", { x1: 110, y1: 340, x2: 470, y2: 340, stroke: C.line, "stroke-width": 1.5 }, ax);
    el("line", { x1: 290, y1: 340, x2: 290, y2: 176, stroke: C.line, "stroke-width": 1.5 }, ax);
    TX(300, 190, "penalty", { fill: C.dim, "font-size": 10.5 }, ax);
    TX(470, 356, "theta - theta*", { fill: C.dim, "font-size": 10.5, "text-anchor": "end" }, ax);
    const pts = function (fn, col, w) {
      let p = "";
      for (let u = -1; u <= 1.001; u += 0.05) {
        const px = 290 + u * 150, py = 340 - fn(u) * 140;
        p += (p ? " L" : "M") + px.toFixed(1) + " " + py.toFixed(1);
      }
      el("path", { d: p, fill: "none", stroke: col, "stroke-width": w || 2 }, ax);
    };
    pts(function (u) { return 0.95 * u * u; }, C.red);
    pts(function (u) { return 0.06 * u * u; }, C.green);
    TX(480, 190, "high Omega: stiff", { fill: C.red, "font-size": 11.5, "font-weight": 700, "text-anchor": "end" }, ax);
    TX(150, 322, "low Omega: free", { fill: C.green, "font-size": 11.5, "font-weight": 700 }, ax);
    const eq = el("g", { opacity: 0 }, root);
    el("rect", { x: 500, y: 176, width: 370, height: 110, rx: 8, fill: C.panel2, stroke: C.line }, eq);
    TX(685, 202, "L(theta) = L_n(theta) + lambda *", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, eq);
    TX(685, 222, "sum_ij Omega_ij (theta_ij - theta*_ij)^2", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, eq);
    TX(685, 248, "(Eq. 3)   lambda = 1, no tuning needed -", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, eq);
    TX(685, 268, "flat accuracy/forgetting curves around lambda = 1", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, eq);
    const heb = el("g", { opacity: 0 }, root);
    el("rect", { x: 500, y: 300, width: 370, height: 78, rx: 8, fill: C.panel2, stroke: C.amber, "stroke-width": 1 }, heb);
    TX(685, 324, "Local variant: per layer, g = 2 y_i y_j (Eq. 5)", { fill: C.ink, "font-size": 11.5, "text-anchor": "middle" }, heb);
    TX(685, 344, "importance = accumulated activation products", { fill: C.ink, "font-size": 11.5, "text-anchor": "middle" }, heb);
    TX(685, 364, "= Hebb's rule: cells that fire together, wire together", { fill: C.amber, "font-size": 11.5, "text-anchor": "middle" }, heb);
    const ban = banner(root, "Change what is unimportant, protect what is not", "penalized SGD reuses old features and spends its budget on free capacity", C.green, 420);
    return { update: function (t) {
      fade(ax, t, 0.02, 0.2); fade(eq, t, 0.16, 0.34); fade(heb, t, 0.4, 0.58); fade(ban, t, 0.66, 0.84);
    } };
  }
  function scene5(g) {
    const root = el("g", {}, g);
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, root);
    TX(480, 146, "Importances follow the data you feed them", { fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle" }, root);
    const loop = el("g", { opacity: 0 }, root);
    el("rect", { x: 90, y: 164, width: 380, height: 214, rx: 8, fill: C.panel2, stroke: C.line }, loop);
    TX(280, 190, "Online accumulation", { fill: C.teal, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, loop);
    const rows = [
      "score on train data:", "  Birds to Scenes: 53.24% (-0.4%)",
      "score on test data:", "  Birds to Scenes: 53.43% (-0.2%)",
      "no labels needed, no retraining,", "and any representative set works"
    ];
    rows.forEach(function (r, i) {
      TX(108, 218 + i * 24, r, { fill: i % 2 ? C.ink : C.dim, "font-size": 11.5 }, loop);
    });
    const adapt = el("g", { opacity: 0 }, root);
    el("rect", { x: 490, y: 164, width: 380, height: 214, rx: 8, fill: C.panel2, stroke: C.amber, "stroke-width": 1 }, adapt);
    TX(680, 190, "Aim the protection: adaptation tests", { fill: C.amber, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, adapt);
    TX(508, 220, "Krishna Kamal flowers, scored on that class:", { fill: C.dim, "font-size": 11.5 }, adapt);
    TX(508, 242, "forgetting 2% (vs 8% on all flowers),", { fill: C.ink, "font-size": 11.5 }, adapt);
    TX(508, 262, "last task 84% (vs 69% unadapted)", { fill: C.ink, "font-size": 11.5 }, adapt);
    TX(508, 292, "6DS sports subset, scored on those facts:", { fill: C.dim, "font-size": 11.5 }, adapt);
    TX(508, 314, "MAP ends at 0.50, while SI and fine-tune", { fill: C.ink, "font-size": 11.5 }, adapt);
    TX(508, 334, "fall to about 0.20 (Figure 7)", { fill: C.ink, "font-size": 11.5 }, adapt);
    TX(508, 354, "frequent data contributes more: what is used", { fill: C.dim, "font-size": 11 }, adapt);
    TX(508, 370, "is what gets protected - selectively", { fill: C.dim, "font-size": 11 }, adapt);
    const ban = banner(root, "Learn what (not) to forget", "forgetting should track how often a piece of knowledge is used, like biological synapses", C.teal, 420);
    return { update: function (t) {
      fade(loop, t, 0.02, 0.18); fade(adapt, t, 0.24, 0.44); fade(ban, t, 0.66, 0.84);
    } };
  }
  function scene6(g) {
    const root = el("g", {}, g);
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, root);
    TX(480, 146, "Average forgetting over the 8-task sequence (%, lower is better)", { fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle" }, root);
    const data = [
      ["MAS (ours)", 0.49, C.green], ["SI", 1.27, C.dim], ["EWC", 3.18, C.dim],
      ["EBLL", 7.83, C.dim], ["LwF", 8.47, C.dim], ["IMM", 12.13, C.dim], ["Finetune", 26.29, C.red]
    ];
    const zeroX = 240, scale = 20, y0 = 166, rh = 27;
    const bars = data.map(function (r, i) {
      const gg = el("g", { opacity: 0 }, root);
      const y = y0 + i * rh;
      TX(zeroX - 10, y + 15, r[0], { fill: r[2], "font-size": 12, "font-weight": 700, "text-anchor": "end" }, gg);
      el("rect", { x: zeroX, y: y + 3, width: Math.max(2, r[1] * scale), height: 16, rx: 3, fill: r[2] }, gg);
      TX(zeroX + r[1] * scale + 8, y + 15, r[1].toFixed(2) + "%", { fill: r[2], "font-size": 11.5 }, gg);
      return gg;
    });
    const note = el("g", { opacity: 0 }, root);
    TX(480, y0 + 7 * rh + 22, "MAS also keeps the highest average accuracy: 52.69% vs 50.49% SI and 32.67% fine-tune (Figure 5a)", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, note);
    const ban = banner(root, "0.49% forgetting - near-zero, across 8 tasks", "with 2% higher average accuracy than the strongest baseline", C.green, 430);
    return { update: function (t) {
      bars.forEach(function (b, i) { fade(b, t, 0.02 + i * 0.07, 0.12 + i * 0.07); });
      fade(note, t, 0.56, 0.7); fade(ban, t, 0.66, 0.84);
    } };
  }
  const STEPS = [
    { build: scene1, title: "Forgetting", subtitle: "Training a shared network on a sequence of tasks erases the old ones",
      footer: "Fine-tuning on 8 tasks: 26.29-point average forgetting, 32.67% average accuracy",
      caption: "Catastrophic forgetting is why lifelong networks stall: each new task overwrites the last." },
    { build: scene2, title: "The idea", subtitle: "Score importance from the learned function instead of the loss",
      footer: "Function-based importance needs no labels - and can be computed at any time",
      caption: "EWC/SI protect the loss; MAS protects the mapping the network actually performs." },
    { build: scene3, title: "Scoring", subtitle: "Omega accumulates gradient magnitudes of the squared output norm",
      footer: "Eq. 1-2: one backward pass per sample scores every weight; n times faster than per-output",
      caption: "The squared l2 norm trick makes scoring a single cheap pass, valid to 0.51% vs 0.50%." },
    { build: scene4, title: "Protecting", subtitle: "New tasks train under an importance-weighted quadratic penalty",
      footer: "Eq. 3 with lambda = 1; the local variant reduces exactly to Hebb's rule",
      caption: "Stiff where old tasks need the weights, free where they do not - one hyperparameter, flat curves." },
    { build: scene5, title: "Adapting", subtitle: "Importances track whatever data the system sees",
      footer: "Score one class: forgetting drops 8% to 2%; score the sports subset: MAP 0.50 vs about 0.20",
      caption: "Unsupervised online scoring lets the agent learn what (not) to forget, selectively." },
    { build: scene6, title: "Results", subtitle: "Average forgetting across the 8-task Flower-to-SVHN sequence",
      footer: "MAS: 0.49% forgetting, 52.69% average accuracy - best on both, vs SI 1.27% / 50.49%",
      caption: "Near-zero forgetting over 8 tasks, with 2% higher average accuracy than the best baseline." }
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
