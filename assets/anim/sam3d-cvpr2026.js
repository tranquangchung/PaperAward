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
  function scene1(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 146, "The 3D data barrier", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const ph = el("g", { opacity: 0 }, panel);
    el("rect", { x: 90, y: 166, width: 240, height: 130, rx: 8, fill: C.panel2, stroke: C.line }, ph);
    el("rect", { x: 106, y: 214, width: 70, height: 66, rx: 4, fill: C.blue, opacity: 0.75 }, ph);
    el("rect", { x: 168, y: 190, width: 56, height: 90, rx: 4, fill: C.amber, opacity: 0.7 }, ph);
    el("rect", { x: 216, y: 226, width: 96, height: 54, rx: 4, fill: C.violet, opacity: 0.7 }, ph);
    TX(210, 186, "one photo, occluded objects", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, ph);
    arrow(345, 230, 400, 230, C.dim, panel);
    TX(480, 200, "want: full 3D shape +", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, ph);
    TX(480, 220, "texture + camera-relative pose", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, ph);
    TX(480, 248, "hidden sides included - not 2.5D pixels", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, ph);
    const why = el("g", { opacity: 0 }, panel);
    el("rect", { x: 90, y: 306, width: 780, height: 78, rx: 8, fill: C.panel2, stroke: C.red, "stroke-width": 1.2 }, why);
    TX(106, 326, "No training data can be made: general annotators cannot draw 3D ground truth,", { fill: C.ink, "font-size": 13 }, why);
    TX(106, 348, "and synthetic renders leave a domain gap. Prior generators assume isolated", { fill: C.dim, "font-size": 12 }, why);
    TX(106, 368, "objects - no pose, no scenes. SAM 3D's bet: fix the data recipe, not the net.", { fill: C.ink, "font-size": 12, "font-weight": 700 }, why);
    const b = banner(g, "Photos have no 3D labels", "so SAM 3D manufactures them with humans selecting, never drawing", C.amber, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        fade(ph, t, 0.16, 0.34);
        fade(why, t, 0.36, 0.52);
        fade(b, t, 0.56, 0.7);
      }
    };
  }
  function scene2(root) {
    const g = el("g", {}, root);
    const cards = [];
    const info = [
      ["Encode", "DINOv2: crop+mask,", "full image+mask,", "optional point map"],
      ["Geometry 1.2B", "MoT flow transformer:", "coarse 64^3 shape", "+ rotation, t, s"],
      ["Sparsify", "keep only active", "voxels of the", "coarse occupancy"],
      ["Texture 600M", "sparse latent flow:", "fine geometry", "+ texture painting"],
      ["Decode", "shared VAE latents ->", "mesh or Gaussian", "splat decoder"]
    ];
    for (let i = 0; i < 5; i++) {
      const c = el("g", { opacity: 0 }, g);
      const x = 66 + i * 176;
      el("rect", { x: x, y: 150, width: 158, height: 118, rx: 8, fill: C.panel, stroke: i === 1 || i === 3 ? C.blue : C.line, "stroke-width": 1.2 }, c);
      TX(x + 79, 174, info[i][0], { fill: i === 1 || i === 3 ? C.blue : C.ink, "font-size": 13, "font-weight": 800, "text-anchor": "middle" }, c);
      TX(x + 79, 200, info[i][1], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, c);
      TX(x + 79, 218, info[i][2], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, c);
      TX(x + 79, 236, info[i][3], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, c);
      if (i < 4) arrow(x + 158, 209, x + 176, 209, C.dim, g);
      cards.push(c);
    }
    const notes = el("g", { opacity: 0 }, g);
    TX(90, 312, "Two transformer streams (shape tokens, layout tokens) share one", { fill: C.dim, "font-size": 12 }, notes);
    TX(90, 330, "multi-modal self-attention: 'what the object is' informs 'where it sits'.", { fill: C.dim, "font-size": 12 }, notes);
    TX(90, 356, "Rectified flow matching denoises all four modalities with one velocity field", { fill: C.dim, "font-size": 12 }, notes);
    TX(90, 374, "- no explicit geometric loss needed once data and compute are large.", { fill: C.dim, "font-size": 12 }, notes);
    const b = banner(g, "1.2B geometry + 600M refinement", "coarse shape and pose first, then sparse detail and texture", C.blue, 420);
    return {
      update: function (t) {
        for (let i = 0; i < cards.length; i++) fade(cards[i], t, 0.04 + i * 0.1, 0.12 + i * 0.1);
        fade(notes, t, 0.56, 0.7);
        fade(b, t, 0.74, 0.88);
      }
    };
  }
  function scene3(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 146, "A curriculum from synthetic to aligned", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const stages = [
      ["Pretrain: Iso-3DO", "2.7M meshes x 24 views, 2.5T tokens", 0.45, C.dim],
      ["Mid: RP-3DO", "61M render-paste samples, 2.7T tokens", 0.6, C.blue],
      ["SFT: MITL-3DO + Art-3DO", "real photos, humans pick and pose", 0.8, C.violet],
      ["Align: DPO", "preferred vs rejected 3D outputs", 1.0, C.green]
    ];
    const bars = [];
    for (let i = 0; i < stages.length; i++) {
      const b = el("g", { opacity: 0 }, panel);
      const y = 172 + i * 52;
      TX(90, y + 18, stages[i][0], { fill: C.ink, "font-size": 13, "font-weight": 700 }, b);
      TX(90, y + 36, stages[i][1], { fill: C.dim, "font-size": 11 }, b);
      el("rect", { x: 430, y: y + 6, width: 420 * stages[i][2], height: 22, rx: 4, fill: stages[i][3], opacity: 0.8 }, b);
      bars.push(b);
    }
    const note = el("g", { opacity: 0 }, panel);
    TX(90, 390, "Each stage adds skills: shape prior -> mask-following, occlusion, layout -> real-world domain -> taste.", { fill: C.dim, "font-size": 12 }, note);
    const b = banner(g, "The LLM playbook, applied to 3D", "synthetic pretraining, mid-training skills, then preference flywheel", C.violet, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        for (let i = 0; i < bars.length; i++) fade(bars[i], t, 0.16 + i * 0.12, 0.26 + i * 0.12);
        fade(note, t, 0.66, 0.78);
        fade(b, t, 0.8, 0.92);
      }
    };
  }
  function scene4(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 116, width: 560, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(340, 146, "The MITL data engine (one iteration)", { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, panel);
    const steps = [
      ["1. Sampler proposes 8 candidates", "retrieval + generation ensemble", 180],
      ["2. Human picks the best", "rank-select, best-of-N with people", 236],
      ["3. Human poses the winner", "rotate / translate / scale in 2.5D", 292],
      ["4. Retrain SFT + DPO", "better model proposes next round", 348]
    ];
    const rows = [];
    for (let i = 0; i < steps.length; i++) {
      const r = el("g", { opacity: 0 }, panel);
      el("rect", { x: 90, y: steps[i][2], width: 500, height: 44, rx: 8, fill: C.panel2, stroke: i === 1 || i === 2 ? C.green : C.line, "stroke-width": 1.2 }, r);
      TX(106, steps[i][2] + 19, steps[i][0], { fill: i === 1 || i === 2 ? C.green : C.ink, "font-size": 13, "font-weight": 700 }, r);
      TX(106, steps[i][2] + 36, steps[i][1], { fill: C.dim, "font-size": 11 }, r);
      if (i < 3) arrow(340, steps[i][2] + 44, 340, steps[i][2] + 56, C.dim, panel);
      rows.push(r);
    }
    const elo = el("g", { opacity: 0 }, g);
    el("rect", { x: 640, y: 116, width: 260, height: 284, rx: 10, fill: C.panel, stroke: C.line }, elo);
    TX(770, 146, "Shape Elo per iteration", { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, elo);
    const vals = [1320, 1430, 1485, 1580, 1625, 1700, 1770];
    const ox = 672, oy = 360, pw = 200, phh = 180;
    for (let i = 0; i < vals.length; i++) {
      const h = (vals[i] - 1250) / 550 * phh;
      el("rect", { x: ox + i * 27, y: oy - h, width: 20, height: h, rx: 2, fill: C.green, opacity: 0.85 }, elo);
    }
    TX(770, 382, "1320 -> 1770, near-linear", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, elo);
    const b = banner(g, "Humans select, never draw", "the flywheel: model proposes, humans filter, model improves", C.green, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.14);
        for (let i = 0; i < rows.length; i++) fade(rows[i], t, 0.14 + i * 0.12, 0.24 + i * 0.12);
        fade(elo, t, 0.62, 0.76);
        fade(b, t, 0.8, 0.92);
      }
    };
  }
  function scene5(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 146, "Chamfer distance falls at every training stage", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const vals = [0.1036, 0.076, 0.0578, 0.0498, 0.0445, 0.040];
    const labels = ["Pretrain", "+Mid", "+SFT", "+DPO", "+Art SFT", "+Art DPO"];
    const ox = 130, oy = 356, bw = 96, gap = 26;
    for (let i = 0; i < vals.length; i++) {
      const h = (vals[i] / 0.11) * 160;
      const x = ox + i * (bw + gap);
      el("rect", { x: x, y: oy - h, width: bw, height: h, rx: 4, fill: i === vals.length - 1 ? C.green : C.blue, opacity: 0.85 }, panel);
      TX(x + bw / 2, oy - h - 8, vals[i].toFixed(4), { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, panel);
      TX(x + bw / 2, oy + 20, labels[i], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, panel);
    }
    el("line", { x1: 110, y1: oy, x2: 870, y2: oy, stroke: C.line, "stroke-width": 1 }, panel);
    const note = el("g", { opacity: 0 }, panel);
    TX(90, 392, "Table 4 on SA-3DAO: vIoU climbs 0.1202 -> 0.2311 over the same six stages; texture win rates 60.7% then 66.9%.", { fill: C.dim, "font-size": 12 }, note);
    const b = banner(g, "Every stage pays for itself", "near-monotonic gains from synthetic pretraining to artist-aligned DPO", C.blue, 430);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        fade(note, t, 0.5, 0.64);
        fade(b, t, 0.68, 0.82);
      }
    };
  }
  function scene6(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 116, width: 560, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(340, 146, "ADD-S@0.1 (higher better)", { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, panel);
    const zeroX = 210, scale = 380;
    const rows = [
      ["Trellis + Megapose", 0.2831, C.dim],
      ["HY3D-2.0 + FoundPose", 0.5396, C.blue],
      ["SAM 3D + FoundPose", 0.5079, C.amber],
      ["Joint SAM 3D (SA-3DAO)", 0.7232, C.green],
      ["Joint SAM 3D (ADT)", 0.7673, C.green]
    ];
    for (let i = 0; i < rows.length; i++) {
      const y = 176 + i * 44;
      TX(zeroX - 12, y + 16, rows[i][0], { fill: C.ink, "font-size": 12, "text-anchor": "end" }, panel);
      el("rect", { x: zeroX, y: y, width: Math.max(6, rows[i][1] * scale), height: 22, rx: 4, fill: rows[i][2], opacity: 0.9 }, panel);
      TX(zeroX + rows[i][1] * scale + 8, y + 16, (rows[i][1] * 100).toFixed(1) + "%", { fill: C.ink, "font-size": 12, "font-weight": 700 }, panel);
    }
    const card = el("g", { opacity: 0 }, g);
    el("rect", { x: 640, y: 116, width: 260, height: 284, rx: 10, fill: C.panel, stroke: C.line }, card);
    TX(770, 150, "Human preference", { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, card);
    TX(770, 200, "5 : 1", { fill: C.green, "font-size": 34, "font-weight": 800, "text-anchor": "middle" }, card);
    TX(770, 224, "objects, head-to-head", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, card);
    TX(770, 284, "6 : 1", { fill: C.green, "font-size": 34, "font-weight": 800, "text-anchor": "middle" }, card);
    TX(770, 308, "full scenes vs prior SOTA", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, card);
    TX(770, 352, "pose pipelines: 2% -> 77%", { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, card);
    TX(770, 372, "ADD-S@0.1, joint vs generate+pose", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, card);
    const b = banner(g, "SAM 3D: joint shape + layout wins", "5:1 objects, 6:1 scenes, 2% -> 77% ADD-S@0.1 over pose pipelines", C.green, 430);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        fade(card, t, 0.3, 0.46);
        fade(b, t, 0.6, 0.76);
      }
    };
  }
  const STEPS = [
    { build: scene1, title: "The 3D data barrier", subtitle: "Photos have no 3D ground truth to train on", footer: "Annotators cannot draw 3D; synthetic data leaves a domain gap" , caption: "No photo dataset carries 3D ground truth - the barrier is data, not architecture" },
    { build: scene2, title: "Two models, one pipeline", subtitle: "1.2B MoT geometry, then 600M sparse refinement", footer: "Coarse shape and pose first, detail and texture second" , caption: "Geometry model predicts 64^3 voxels plus pose; sparse flow model refines shape and paints texture" },
    { build: scene3, title: "The LLM playbook, applied to 3D", subtitle: "Synthetic pretraining, mid-training skills, real alignment", footer: "5.2T+ tokens before any real photo is touched", caption: "Iso-3DO pretraining, RP-3DO mid-training, real SFT, then DPO alignment" },
    { build: scene4, title: "Humans select, never draw", subtitle: "Best-of-8 proposals, human posing, retrained flywheel", footer: "Shape Elo climbs 1320 to 1770 across engine iterations", caption: "Annotators pick and pose model proposals; Elo scales near-linearly with iterations" },
    { build: scene5, title: "Every stage pays for itself", subtitle: "Chamfer 0.1036 -> 0.0400 across the six training stages", footer: "Near-monotonic gains validated stage by stage", caption: "Table 4: Chamfer falls at every stage; vIoU climbs 0.1202 to 0.2311" },
    { build: scene6, title: "Headline: joint shape + layout wins", subtitle: "5:1 objects, 6:1 scenes; ADD-S@0.1 jumps 2% to 77%", footer: "Pose pipelines cannot match joint prediction", caption: "Joint prediction beats generate-then-pose pipelines and prior SOTA by human preference" }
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
