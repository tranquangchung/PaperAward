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

  function sq(g, x, y, w, h, txt, col, fs) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.panel2, stroke: col, "stroke-width": 1.4 }, g);
    TX(x + w / 2, y + h / 2 + (fs || 11) * 0.35, txt, { fill: col, "font-size": fs || 11, "font-weight": 700, "text-anchor": "middle" }, g);
  }

  function boxLines(g, x, y, w, h, lines, col) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: col, "stroke-width": 1.5 }, g);
    var start = y + h / 2 - (lines.length - 1) * 9;
    for (var i = 0; i < lines.length; i++) {
      TX(x + w / 2, start + i * 18, lines[i], { fill: i === 0 ? col : C.dim, "font-size": i === 0 ? 13 : 11, "font-weight": i === 0 ? 800 : 400, "text-anchor": "middle" }, g);
    }
  }

  function buildS1(g) {
    const g1 = el("g", { opacity: 0 }, g), g2 = el("g", { opacity: 0 }, g), g3 = el("g", { opacity: 0 }, g), g4 = el("g", { opacity: 0 }, g);
    boxLines(g1, 90, 130, 240, 66, ["Known crystals", "Materials Project + OQMD"], C.blue);
    boxLines(g2, 630, 130, 240, 66, ["Candidate generation", "SAPS substitutions + AIRSS"], C.violet);
    boxLines(g3, 630, 300, 240, 66, ["GNN ensemble filter", "10 models, 20 lattice scalings"], C.green);
    boxLines(g4, 90, 300, 240, 66, ["DFT verification", "VASP, then back to training"], C.amber);
    arrow(334, 163, 624, 163, C.line, g);
    arrow(750, 200, 750, 294, C.line, g);
    arrow(624, 333, 336, 333, C.line, g);
    arrow(210, 296, 210, 202, C.line, g);
    TX(480, 150, "more than", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
    TX(480, 166, "10\u2079 candidates", { fill: C.violet, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(480, 352, "keep: stability within 50 meV per atom", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
    TX(150, 240, "each verified round retrains the", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, g);
    TX(150, 254, "networks: six rounds total", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, g);
    var bn = banner(g, "The GNoME discovery loop", "A graph network screens generated crystal structures; DFT verifies the survivors and the results retrain the network", C.green, 424);
    return {
      update: function (t) {
        fade(g1, t, 0.00, 0.18); fade(g2, t, 0.20, 0.40); fade(g3, t, 0.42, 0.62); fade(g4, t, 0.64, 0.84); fade(bn, t, 0.85, 1.0);
      }
    };
  }

  function buildS2(g) {
    const gA = el("g", { opacity: 0 }, g), gB = el("g", { opacity: 0 }, g), gC = el("g", { opacity: 0 }, g);
    // left: funnel of candidates
    TX(160, 124, "screening funnel", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gA);
    el("polygon", { points: "55,140 265,140 190,240 130,240", fill: C.panel2, stroke: C.line, "stroke-width": 1.2 }, gA);
    TX(160, 170, "more than 10\u2079 candidates", { fill: C.violet, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, gA);
    el("polygon", { points: "130,252 190,252 175,320 145,320", fill: C.panel2, stroke: C.line, "stroke-width": 1.2 }, gA);
    TX(160, 290, "likely stable", { fill: C.green, "font-size": 11, "font-weight": 700, "text-anchor": "middle" }, gA);
    arrow(160, 330, 160, 370, C.line, gA);
    TX(160, 392, "to DFT verification", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, gA);
    // middle: one candidate under 20 scalings
    TX(420, 124, "one candidate, 20 ways", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gB);
    var scales = [0.8, 0.9, 1.0, 1.1, 1.2];
    for (var i = 0; i < 5; i++) {
      var s = scales[i], w = 40 * s, ccx = 322 + i * 50;
      el("rect", { x: ccx - w / 2, y: 200 - w / 2, width: w, height: w, rx: 3, fill: "none", stroke: i === 2 ? C.green : C.blue, "stroke-width": i === 2 ? 2 : 1.2 }, gB);
      TX(ccx, 250, Math.round(s * 100) + "%", { fill: i === 2 ? C.green : C.dim, "font-size": 10, "text-anchor": "middle" }, gB);
    }
    TX(420, 320, "isotropic lattice scalings 80\u2013120%", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, gB);
    TX(420, 338, "keep the minimum energy (TTA)", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, gB);
    // right: median across 10 models
    TX(700, 124, "median of 10 models", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gC);
    for (var j = 0; j < 10; j++) {
      var cx = 610 + (j % 5) * 46, cy = 160 + Math.floor(j / 5) * 44;
      el("circle", { cx: cx, cy: cy, r: 15, fill: C.panel2, stroke: C.green, "stroke-width": 1.2 }, gC);
      TX(cx, cy + 4, "G" + (j + 1), { fill: C.green, "font-size": 10, "font-weight": 700, "text-anchor": "middle" }, gC);
    }
    TX(700, 268, "recall-friendly rule: a structure passes if the ensemble", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, gC);
    TX(700, 286, "sees decomposition energy below 50 meV per atom", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, gC);
    sq(gC, 640, 310, 120, 34, "pass \u2192 DFT", C.green, 11);
    var bn = banner(g, "Cheap filter, generous threshold", "Ten networks score each candidate on 20 lattices; the median must sit within 50 meV per atom of the hull", C.green, 424);
    return {
      update: function (t) {
        fade(gA, t, 0.00, 0.30); fade(gB, t, 0.28, 0.58); fade(gC, t, 0.56, 0.86); fade(bn, t, 0.86, 1.0);
      }
    };
  }  function buildS3(g) {
    const gA = el("g", { opacity: 0 }, g), gB = el("g", { opacity: 0 }, g);
    // top: six active-learning rounds
    TX(150, 126, "six active-learning rounds", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gA);
    for (var i = 0; i < 6; i++) {
      var cx = 78 + i * 62;
      el("circle", { cx: cx, cy: 170, r: 17, fill: C.panel2, stroke: C.blue, "stroke-width": 1.4 }, gA);
      TX(cx, 175, "R" + (i + 1), { fill: C.blue, "font-size": 11, "font-weight": 700, "text-anchor": "middle" }, gA);
      if (i < 5) arrow(cx + 20, 170, cx + 40, 170, C.line, gA);
    }
    el("path", { d: "M 388 188 Q 235 226 82 190", fill: "none", stroke: C.amber, "stroke-width": 1.4 }, gA);
    TX(235, 236, "DFT results retrain the ensemble", { fill: C.amber, "font-size": 11, "text-anchor": "middle" }, gA);
    // bottom-left: MAE ladder
    TX(235, 286, "energy MAE on relaxed structures", { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, gB);
    // ladder with widths proportional to values
    var wmap = [[28, 300, C.dim], [21, 225, C.blue], [11, 118, C.green]];
    for (var k = 0; k < 3; k++) {
      var yy = 298 + k * 42;
      el("rect", { x: 90, y: yy, width: wmap[k][1], height: 28, rx: 4, fill: wmap[k][2], opacity: 0.85 }, gB);
      TX(90 + wmap[k][1] + 10, yy + 19, wmap[k][0] + " meV/atom", { fill: wmap[k][2], "font-size": 13, "font-weight": 800 }, gB);
    }
    // bottom-right: hit rates
    TX(700, 286, "hit rate per 100 DFT trials", { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, gB);
    var hits = [["structure: <6% \u2192 >80%", C.green], ["composition: <3% \u2192 33%", C.blue], ["previous work: 1%", C.dim]];
    for (var m = 0; m < 3; m++) {
      var hy = 306 + m * 38;
      sq(gB, 540, hy, 320, 28, hits[m][0], hits[m][1], 12);
    }
    var bn = banner(g, "Scale turns the flywheel", "Six rounds of active learning cut the energy error and pushed structural hit rates from under 6% above 80%", C.green, 424);
    // remove first stray MAE block (replaced by ladder)
    return {
      update: function (t) {
        fade(gA, t, 0.00, 0.34); fade(gB, t, 0.32, 0.80); fade(bn, t, 0.82, 1.0);
      }
    };
  }

  function buildS4(g) {
    var b1 = vbar(g, 240, 400, 60, C.dim, "35,000");
    var b2 = vbar(g, 420, 400, 82, C.blue, "48,000");
    var b3 = vbar(g, 680, 400, 200, C.green, "421,000");
    TX(240, 428, "external, 2021", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
    TX(420, 428, "external, 2023", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
    TX(680, 428, "GNoME convex hull", { fill: C.green, "font-size": 11, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(680, 448, "total stable crystals", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, g);
    el("line", { x1: 120, y1: 400, x2: 840, y2: 400, stroke: C.line, "stroke-width": 1.4 }, g);
    arrow(500, 252, 640, 202, C.violet, g);
    TX(120, 246, "381,000 new stable materials", { fill: C.violet, "font-size": 14, "font-weight": 800 }, g);
    TX(120, 268, "from more than 10\u2079 screened candidates", { fill: C.dim, "font-size": 11 }, g);
    var bn = banner(g, "An order of magnitude in two years", "External databases grew 35,000 \u2192 48,000 from 2021 to 2023; GNoME's hull holds 421,000 stable crystals", C.green, 98);
    return {
      update: function (t) {
        grow(b1, t, 0.02, 0.28); grow(b2, t, 0.22, 0.48); grow(b3, t, 0.44, 0.80); fade(bn, t, 0.82, 1.0);
      }
    };
  }

  function buildS5(g) {
    const s1 = el("g", { opacity: 0 }, g), s2 = el("g", { opacity: 0 }, g), s3 = el("g", { opacity: 0 }, g);
    TX(480, 150, "381,000", { fill: C.green, "font-size": 58, "font-weight": 800, "text-anchor": "middle" }, s1);
    TX(480, 184, "new stable materials on the updated convex hull", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, s1);
    TX(480, 208, "from 2.2 million stable candidates out of more than 10\u2079 screened", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, s1);
    sq(s2, 110, 258, 230, 78, "", C.blue);
    TX(225, 290, "736", { fill: C.blue, "font-size": 26, "font-weight": 800, "text-anchor": "middle" }, s2);
    TX(225, 316, "already experimentally", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, s2);
    TX(225, 331, "realized (ICSD matches)", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, s2);
    sq(s2, 365, 258, 230, 78, "", C.violet);
    TX(480, 290, "528", { fill: C.violet, "font-size": 26, "font-weight": 800, "text-anchor": "middle" }, s2);
    TX(480, 316, "promising Li-ion conductors,", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, s2);
    TX(480, 331, "25\u00D7 the prior study", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, s2);
    sq(s2, 620, 258, 230, 78, "", C.amber);
    TX(735, 290, "\u2265 5,000", { fill: C.amber, "font-size": 26, "font-weight": 800, "text-anchor": "middle" }, s2);
    TX(735, 316, "'stable' MP/OQMD entries", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, s2);
    TX(735, 331, "displaced by GNoME finds", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, s2);
    var bn = banner(g, "The discovery, at a glance", "2.2 million screened structures are stable; 381,000 sit on the hull, and 736 are already in lab-synthesized databases", C.green, 424);
    return {
      update: function (t) {
        fade(s1, t, 0.00, 0.34); fade(s2, t, 0.32, 0.66); fade(bn, t, 0.68, 1.0);
      }
    };
  }

  const STEPS = [
    {
      title: "The GNoME discovery loop",
      subtitle: "Generated candidates are screened by graph networks, verified by DFT, and fed back as training data",
      footer: "More than 10\u2079 candidates screened across six active-learning rounds",
      caption: "The discovery loop from Figure 1a: known crystals seed candidate generation (SAPS substitutions and random AIRSS searches), a graph-network ensemble filters the flood, DFT verifies the survivors, and every round retrains the models.",
      build: buildS1
    },
    {
      title: "A cheap filter with a generous threshold",
      subtitle: "Test-time augmentation over lattice scalings plus a ten-model ensemble median",
      footer: "Pass rule: decomposition energy below 50 meV/atom, tuned for recall",
      caption: "Each candidate is scored on 20 isotropically scaled lattices (80\u2013120%); the minimum energy per model is medianed across 10 independently trained networks, and structures within 50 meV/atom of the hull go to DFT.",
      build: buildS2
    },
    {
      title: "Six rounds make the flywheel spin faster",
      subtitle: "Energy MAE falls to 11 meV/atom and structural hit rates rise above 80%",
      footer: "MAE: 28 (previous benchmark) \u2192 21 \u2192 11 meV per atom; hit rate <6% \u2192 >80% (structure)",
      caption: "Active learning: each round's DFT results retrain the ensemble. Prediction error on relaxed structures drops from a 28 meV/atom benchmark to 11, and the share of DFT-verified stable finds rises from under 6% to above 80%.",
      build: buildS3
    },
    {
      title: "The stable-crystal catalogue grows tenfold",
      subtitle: "External databases added 13,000 entries in two years; GNoME added 381,000",
      footer: "421,000 stable crystals on the updated hull vs 48,000 external (2023)",
      caption: "From Figure 1b: the number of known stable crystals outside GNoME grew from 35,000 (2021) to 48,000 (2023), while GNoME's own hull holds 421,000 \u2014 381,000 of them newly discovered.",
      build: buildS4
    },
    {
      title: "Headline result: 381,000 new stable materials",
      subtitle: "736 already experimentally realized; 528 promising Li-ion conductors",
      footer: "2.2 million stable candidates from more than 10\u2079 screened structures",
      caption: "The headline numbers: 381,000 new stable materials, 736 matching experimentally reported ICSD structures, 528 promising lithium-ion conductors (25\u00D7 the prior study), and at least 5,000 previously 'stable' MP/OQMD entries displaced.",
      build: buildS5
    }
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
