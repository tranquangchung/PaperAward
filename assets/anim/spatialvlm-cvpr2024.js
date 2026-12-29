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
    el("rect", { x: 60, y: 120, width: 840, height: 280, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 150, "Ask a VLM: how far is the can from the gripper?", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const boxA = el("g", { opacity: 0 }, panel);
    el("rect", { x: 90, y: 172, width: 380, height: 108, rx: 8, fill: C.panel2, stroke: C.red, "stroke-width": 1.2 }, boxA);
    TX(106, 198, "GPT-4V", { fill: C.red, "font-size": 14, "font-weight": 800 }, boxA);
    TX(106, 222, "\"I cannot provide an exact distance as the", { fill: C.dim, "font-size": 12 }, boxA);
    TX(106, 240, "image does not offer precise references...\"", { fill: C.dim, "font-size": 12 }, boxA);
    TX(106, 264, "outputs a number 1.0% of the time", { fill: C.ink, "font-size": 12, "font-weight": 700 }, boxA);
    const boxB = el("g", { opacity: 0 }, panel);
    el("rect", { x: 530, y: 172, width: 340, height: 108, rx: 8, fill: C.panel2, stroke: C.green, "stroke-width": 1.2 }, boxB);
    TX(546, 198, "SpatialVLM", { fill: C.green, "font-size": 14, "font-weight": 800 }, boxB);
    TX(546, 222, "How far is the silver can from the", { fill: C.dim, "font-size": 12 }, boxB);
    TX(546, 240, "yellow finger?  ->  0.21 m", { fill: C.ink, "font-size": 12 }, boxB);
    TX(546, 264, "outputs a number 99.0% of the time", { fill: C.ink, "font-size": 12, "font-weight": 700 }, boxB);
    const cause = el("g", { opacity: 0 }, panel);
    TX(90, 320, "Hypothesis: not an architecture gap - a data gap.", { fill: C.amber, "font-size": 14, "font-weight": 800 }, cause);
    TX(90, 344, "Internet image-caption pairs almost never mention metric distances,", { fill: C.dim, "font-size": 12 }, cause);
    TX(90, 362, "heights or elevations, so no pretraining corpus teaches them.", { fill: C.dim, "font-size": 12 }, cause);
    TX(90, 388, "So manufacture the missing supervision at internet scale.", { fill: C.ink, "font-size": 12, "font-weight": 700 }, cause);
    const b = banner(g, "Spatial reasoning is a data problem", "expert vision models can mint the missing 3D labels", C.amber, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        fade(boxA, t, 0.16, 0.3);
        fade(boxB, t, 0.3, 0.44);
        fade(cause, t, 0.5, 0.64);
        fade(b, t, 0.68, 0.82);
      }
    };
  }
  function scene2(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 120, width: 840, height: 280, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 150, "The pipeline: 2D photos in, metric 3D context out", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const steps = [
      ["CLIP filter", "drop product shots,", "keep scene photos", C.blue],
      ["Expert stack", "segmentation + FlexCap", "metric depth per pixel", C.violet],
      ["Lift to 3D", "pixels become point", "clouds in meter units", C.teal],
      ["Canonicalize", "rotate to gravity frame", "via floor / table planes", C.green]
    ];
    const stepGs = [];
    steps.forEach(function (s, i) {
      const sg = el("g", { opacity: 0 }, panel);
      const x = 90 + i * 210;
      el("rect", { x: x, y: 176, width: 190, height: 118, rx: 8, fill: C.panel2, stroke: s[3], "stroke-width": 1.2 }, sg);
      TX(x + 95, 202, s[0], { fill: s[3], "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, sg);
      TX(x + 95, 228, s[1], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, sg);
      TX(x + 95, 246, s[2], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, sg);
      TX(x + 95, 274, ["10M images", "off-the-shelf", "ZoeDepth", "geodetic frame"][i], { fill: C.ink, "font-size": 11, "font-weight": 700, "text-anchor": "middle" }, sg);
      if (i < 3) arrow(x + 194, 235, x + 208, 235, C.blue, sg);
      stepGs.push(sg);
    });
    const note = el("g", { opacity: 0 }, panel);
    TX(90, 330, "Open-vocab captions avoid coarse detector labels: \"cake shaped like a house\"", { fill: C.dim, "font-size": 12 }, note);
    TX(90, 352, "not just \"cake\", which would collide with every other cake in frame.", { fill: C.dim, "font-size": 12 }, note);
    TX(90, 380, "Result: each image becomes a set of objects with meter-scale 3D boxes.", { fill: C.ink, "font-size": 12, "font-weight": 700 }, note);
    const b = banner(g, "Experts read 3D off the web", "no depth sensors, no human annotators, no renders", C.green, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        stepGs.forEach(function (sg, i) { fade(sg, t, 0.16 + i * 0.11, 0.28 + i * 0.11); });
        fade(note, t, 0.62, 0.74);
        fade(b, t, 0.72, 0.86);
      }
    };
  }
  function scene3(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 120, width: 840, height: 280, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 150, "Ambiguity resolution: cluster captions, fix or drop", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const rows = [
      ["\"girl wearing a purple shirt\"", "unique", "keep as is", C.green],
      ["\"clear plastic container\" x2", "2 matches", "append \"to the left/right\"", C.blue],
      ["\"cake\" x3", "3+ matches", "delete - unanswerable", C.red]
    ];
    const rowGs = [];
    rows.forEach(function (r, i) {
      const rg = el("g", { opacity: 0 }, panel);
      const y = 180 + i * 62;
      el("rect", { x: 90, y: y, width: 780, height: 50, rx: 8, fill: C.panel2 }, rg);
      TX(106, y + 22, r[0], { fill: C.ink, "font-size": 13, "font-weight": 700 }, rg);
      TX(106, y + 42, "CLIP-similarity clustering on object captions", { fill: C.dim, "font-size": 11 }, rg);
      TX(480, y + 31, r[1], { fill: C.amber, "font-size": 12, "font-weight": 700 }, rg);
      TX(600, y + 31, r[2], { fill: r[3], "font-size": 12, "font-weight": 700 }, rg);
      rowGs.push(rg);
    });
    const note = el("g", { opacity: 0 }, panel);
    TX(90, 384, "Only unambiguous references become question slots [A] and [B].", { fill: C.ink, "font-size": 12, "font-weight": 700 }, note);
    const b = banner(g, "No ambiguous questions ship", "a reference must name exactly one object", C.blue, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        rowGs.forEach(function (rg, i) { fade(rg, t, 0.16 + i * 0.13, 0.3 + i * 0.13); });
        fade(note, t, 0.58, 0.7);
        fade(b, t, 0.68, 0.82);
      }
    };
  }
  function scene4(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 120, width: 840, height: 280, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 150, "Template synthesis: 38 question types, 2B pairs", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const qbox = el("g", { opacity: 0 }, panel);
    el("rect", { x: 90, y: 172, width: 380, height: 118, rx: 8, fill: C.panel2, stroke: C.violet, "stroke-width": 1.2 }, qbox);
    TX(106, 198, "Q: How far is [A] from [B]?", { fill: C.violet, "font-size": 13, "font-weight": 700 }, qbox);
    TX(106, 222, "A: It's [Distance].", { fill: C.ink, "font-size": 13, "font-weight": 700 }, qbox);
    TX(106, 248, "38 types, ~20 question templates,", { fill: C.dim, "font-size": 11 }, qbox);
    TX(106, 266, "10 answer templates, human-aligned rounding", { fill: C.dim, "font-size": 11 }, qbox);
    const stats = [
      ["10M", "real-world images", C.blue],
      ["2B", "spatial QA pairs", C.green],
      ["50/50", "qualitative / quantitative", C.amber]
    ];
    const statGs = [];
    stats.forEach(function (s, i) {
      const sg = el("g", { opacity: 0 }, panel);
      const x = 510 + i * 130;
      el("rect", { x: x, y: 172, width: 118, height: 118, rx: 8, fill: C.panel2, stroke: C.line }, sg);
      TX(x + 59, 218, s[0], { fill: s[2], "font-size": 22, "font-weight": 800, "text-anchor": "middle" }, sg);
      TX(x + 59, 246, s[1], { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, sg);
      statGs.push(sg);
    });
    const note = el("g", { opacity: 0 }, panel);
    TX(90, 330, "0.8 m gets rounded to \"about 1 meter\" - the way people actually speak.", { fill: C.dim, "font-size": 12 }, note);
    TX(90, 354, "Quantitative answers come from 3D box math: distances, widths, elevations.", { fill: C.dim, "font-size": 12 }, note);
    TX(90, 382, "First internet-scale 3D spatial reasoning dataset in metric space.", { fill: C.ink, "font-size": 12, "font-weight": 700 }, note);
    const b = banner(g, "Billions of pairs, zero annotators", "templates fill the slots the experts opened", C.violet, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        fade(qbox, t, 0.16, 0.3);
        statGs.forEach(function (sg, i) { fade(sg, t, 0.3 + i * 0.1, 0.42 + i * 0.1); });
        fade(note, t, 0.6, 0.72);
        fade(b, t, 0.7, 0.84);
      }
    };
  }
  function scene5(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 120, width: 840, height: 280, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 150, "Qualitative spatial VQA: human-annotated benchmark", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const rows = [
      ["PaLM 2-E (same model, no spatial data)", 50.4, C.dim],
      ["GPT-4V", 68.0, C.red],
      ["LLaVA-1.5", 71.3, C.blue],
      ["SpatialVLM", 75.2, C.green]
    ];
    const zeroX = 380, scale = 5.4;
    const rowGs = [];
    rows.forEach(function (r, i) {
      const rg = el("g", { opacity: 0 }, panel);
      const y = 182 + i * 52;
      TX(368, y + 16, r[0], { fill: C.ink, "font-size": 12, "text-anchor": "end" }, rg);
      const w = r[1] * scale;
      el("rect", { x: zeroX, y: y, width: w, height: 24, rx: 4, fill: r[2], opacity: 0.85 }, rg);
      TX(zeroX + w + 8, y + 17, r[1].toFixed(1) + "%", { fill: C.ink, "font-size": 12, "font-weight": 700 }, rg);
      rowGs.push(rg);
    });
    TX(90, 396, "331 qualitative + 215 quantitative pairs; SpatialVLM also hits 37.2% in-range vs 0.0% for GPT-4V (Table 2).", { fill: C.dim, "font-size": 11 }, panel);
    const b = banner(g, "+24.8 accuracy points over GPT-4V", "data alone - same architecture as PaLM 2-E", C.green, 430);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        rowGs.forEach(function (rg, i) { fade(rg, t, 0.16 + i * 0.12, 0.3 + i * 0.12); });
        fade(b, t, 0.74, 0.88);
      }
    };
  }
  function scene6(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 120, width: 840, height: 280, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 150, "Reward from a query: \"distance gripper to coke can?\"", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const ox = 140, oy = 360, pw = 620, ph = 170;
    el("line", { x1: ox, y1: oy, x2: ox + pw, y2: oy, stroke: C.line, "stroke-width": 1.5 }, panel);
    el("line", { x1: ox, y1: oy, x2: ox, y2: oy - ph, stroke: C.line, "stroke-width": 1.5 }, panel);
    TX(ox - 10, oy + 4, "0", { fill: C.dim, "font-size": 10, "text-anchor": "end" }, panel);
    TX(ox - 10, oy - ph + 4, "0.7 m", { fill: C.dim, "font-size": 10, "text-anchor": "end" }, panel);
    TX(ox + pw / 2, oy + 22, "frame 1 -> 8, gripper approaching", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, panel);
    const vals = [0.7, 0.53, 0.42, 0.33, 0.24, 0.14, 0.06, 0.0];
    const pts = vals.map(function (v, i) {
      return [ox + 20 + i * (pw - 40) / 7, oy - v / 0.7 * (ph - 16)];
    });
    const poly = el("polyline", {
      points: pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "),
      fill: "none", stroke: C.green, "stroke-width": 2.5, opacity: 0
    }, panel);
    const dotGs = pts.map(function (p, i) {
      const dg = el("g", { opacity: 0 }, panel);
      el("circle", { cx: p[0], cy: p[1], r: 5, fill: i === 0 ? C.amber : C.green }, dg);
      if (i % 2 === 0 || i === 7) TX(p[0], p[1] - 12, vals[i].toFixed(2), { fill: C.ink, "font-size": 10, "text-anchor": "middle" }, dg);
      TX(p[0], oy + 14, String(i + 1), { fill: C.dim, "font-size": 9, "text-anchor": "middle" }, dg);
      return dg;
    });
    const side = el("g", { opacity: 0 }, panel);
    TX(ox + pw - 210, oy - ph + 30, "Same trick for \"put the apple", { fill: C.dim, "font-size": 11 }, side);
    TX(ox + pw - 210, oy - ph + 46, "into the bowl\": distance from", { fill: C.dim, "font-size": 11 }, side);
    TX(ox + pw - 210, oy - ph + 62, "apple to bowl = cost function.", { fill: C.dim, "font-size": 11 }, side);
    const b = banner(g, "A natural-language reward function", "open-vocabulary, quantitative, per-frame", C.green, 430);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.14);
        fade(poly, t, 0.2, 0.55);
        dotGs.forEach(function (dg, i) { fade(dg, t, 0.22 + i * 0.05, 0.32 + i * 0.05); });
        fade(side, t, 0.62, 0.74);
        fade(b, t, 0.72, 0.86);
      }
    };
  }
  const STEPS = [
    { build: scene1, title: "VLMs cannot see distance", subtitle: "GPT-4V refuses metric answers; the gap is data, not architecture", footer: "Asking for distances exposes what pretraining never taught" , caption: "GPT-4V outputs numbers 1.0% of the time; SpatialVLM 99.0% - the gap is training data" },
    { build: scene2, title: "Experts mint 3D labels", subtitle: "CLIP filter, segmentation, captions, metric depth, gravity frame", footer: "10M web images become object-centric point clouds" , caption: "10M web images become object-centric metric point clouds via off-the-shelf experts" },
    { build: scene3, title: "Kill ambiguous references", subtitle: "Cluster captions; augment duplicates, delete collisions", footer: "Questions only target references naming exactly one object" , caption: "Caption clustering augments duplicates and deletes unresolvable references" },
    { build: scene4, title: "Templates fill the slots", subtitle: "38 question types x measured geometry = 2B QA pairs", footer: "50% qualitative, 50% quantitative, human-aligned rounding" , caption: "38 question types over measured geometry: 2B QA pairs, 50/50 qualitative-quantitative" },
    { build: scene5, title: "Headline: spatial QA", subtitle: "75.2% vs GPT-4V's 68.0% on human-annotated benchmarks", footer: "Co-training keeps general VQA intact (and +2.4 on VQA v2)" , caption: "75.2% vs GPT-4V 68.0%; 37.2% in-range vs 0.0%; general VQA unharmed" },
    { build: scene6, title: "Distance as reward", subtitle: "Per-frame metric queries become robot cost functions", footer: "Monotonic 0.7 m -> 0.0 m as the gripper closes in" , caption: "Per-frame distance queries give monotonic 0.7 m to 0.0 m robot cost functions" }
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
