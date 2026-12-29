/* structured-forests-iccv2013.js — animation for "Structured Forests for Fast
   Edge Detection" — Dollár & Zitnick — ICCV 2013. 6 scenes: teaser tradeoff ->
   lookup features -> masks as pair vectors + medoid -> training -> dense
   inference -> BSDS500 headline. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color || C.line, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    S("rect", { x: x, y: y, width: Math.round(wmax * frac), height: 16, fill: color, rx: 3 }, g);
    TX(g, x + Math.round(wmax * frac) + 8, y + 13, valTxt, { "font-size": 13, "font-weight": 700, fill: color });
  }
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }
  function blob(g, x, y, rx, ry, rot, color) {
    S("ellipse", { cx: x, cy: y, rx: rx, ry: ry, fill: color, opacity: 0.85, transform: "rotate(" + rot + " " + x + " " + y + ")" }, g);
  }
  function vgrid(g, x, y, w, h, cols, rows, on) {
    var cw = w / cols, ch = h / rows, i, j;
    for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
      var lit = on && on.indexOf(i + "-" + j) >= 0;
      S("rect", { x: x + i * cw, y: y + j * ch, width: cw - 1.5, height: ch - 1.5,
        fill: lit ? C.teal : "#1b2430", stroke: C.line, "stroke-opacity": 0.8 }, g);
    }
  }

  /* edge-mask patterns on a 16x16 grid */
  var PAT_A = [], PAT_B = [], PAT_C = [], _i, _j;
  for (_i = 0; _i < 16; _i++) PAT_A.push(_i + "-" + _i);
  for (_i = 0; _i < 16; _i++) { PAT_B.push(_i + "-" + _i); PAT_B.push(_i + "-11"); }
  for (_j = 0; _j < 16; _j++) PAT_C.push("3-" + _j);
  PAT_B = PAT_B.concat(PAT_C);
  /* ============ Scene 1: fragmented stack -> Habitat ============ */
  step("Embodied AI in 2018 was fragmented", "Fig. 1: three stacks that never met", function (g) {
    var i, y, labs = [
      ["DATASETS", "AI2-THOR, CHALET, MINOS, Gibson", "meshes, semantics, formats scattered"],
      ["SIMULATORS", "tens to ~300 FPS", "GPU idles while scenes render"],
      ["TASKS", "PointGoal variants everywhere", "definitions hard to compare"]
    ];
    for (i = 0; i < 3; i++) {
      y = 126 + i * 104;
      card(g, 45, y, 420, 88, C.blue);
      TX(g, 60, y + 24, labs[i][0], { "font-size": 12, "font-weight": 700, fill: C.blue });
      TX(g, 60, y + 48, labs[i][1], { "font-size": 13, "font-weight": 700, fill: C.ink });
      TX(g, 60, y + 70, labs[i][2], { "font-size": 11.5, fill: C.dim });
      S("line", { x1: 465, y1: y + 44, x2: 528, y2: 268, stroke: C.grey, "stroke-width": 1.5 }, g);
    }
    arrowHead(534, 270, "r", C.grey, g);
    card(g, 545, 126, 370, 300, C.teal);
    TX(g, 560, 152, "HABITAT: ONE STACK", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 560, 190, "Habitat-Sim", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
    TX(g, 560, 210, "renderer + dynamics, up to", { "font-size": 12, fill: C.sub });
    TX(g, 560, 228, "10,592 FPS (Table 1)", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 560, 262, "Habitat-API", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
    TX(g, 560, 282, "tasks, episodes, datasets and", { "font-size": 12, fill: C.sub });
    TX(g, 560, 300, "metrics as swappable extensions", { "font-size": 12, fill: C.sub });
    TX(g, 560, 336, "one repo trains any agent on", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 560, 354, "scanned 3D scenes, comparably", { "font-size": 12, "font-weight": 700, fill: C.teal });
    strip(g, 462, "Datasets, simulators and tasks were separate stacks; Habitat unifies all three", C.teal);
  });

  /* ============ Scene 2: PointGoal episode loop ============ */
  step("An agent walks a scanned scene", "Sec. 4: PointGoal dynamics + reward", function (g) {
    card(g, 45, 126, 440, 300, C.blue);
    TX(g, 60, 152, "POINTGOAL EPISODE (Fig. 2 scenes)", { "font-size": 12, "font-weight": 700, fill: C.blue });
    S("rect", { x: 70, y: 170, width: 390, height: 224, fill: "#131a22", stroke: C.line }, g);
    var i, j;
    for (i = 0; i < 9; i++) for (j = 0; j < 5; j++) S("circle", { cx: 95 + i * 42, cy: 192 + j * 45, r: 1.5, fill: C.grey }, g);
    blob(g, 250, 300, 60, 34, -12, C.grey);
    TX(g, 250, 304, "walls", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    S("polyline", { points: "100,368 210,336 330,330 300,230 420,204", fill: "none", stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "4,4" }, g);
    TX(g, 190, 280, "geodesic path l", { "font-size": 10.5, fill: C.dim });
    S("polyline", { points: "100,368 180,352 300,350 380,296 420,204", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    arrowHead(424, 202, "r", C.teal, g);
    S("rect", { x: 88, y: 356, width: 14, height: 14, fill: C.blue }, g);
    dot(g, 420, 204, 6, C.red, "", 0, 0);
    TX(g, 108, 380, "start", { "font-size": 11, "font-weight": 700, fill: C.blue });
    TX(g, 396, 190, "goal", { "font-size": 11, "font-weight": 700, fill: C.red });
    TX(g, 70, 414, "agent: 0.2 m cylinder, 1.5 m tall", { "font-size": 11.5, fill: C.sub });
    card(g, 505, 126, 410, 300, C.purple);
    TX(g, 520, 152, "REWARD (SEC. 4)", { "font-size": 12, "font-weight": 700, fill: C.purple });
    TX(g, 520, 188, "r = s x 1[success]", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 520, 212, "    + (d_prev - d_now)", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 520, 236, "    + lambda", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 520, 270, "s = 10 at the goal;  lambda = -0.01", { "font-size": 12.5, fill: C.sub });
    TX(g, 520, 290, "d = distance to goal, in metres", { "font-size": 12.5, fill: C.sub });
    TX(g, 520, 324, "actions: turn 10 deg or move", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 520, 342, "0.25 m;  stop within 0.2 m = win", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 520, 362, "500 actions max per episode", { "font-size": 12, fill: C.dim });
    strip(g, 462, "Sparse reward plus a tiny distance penalty shapes navigation without hand-coded rules", C.purple);
  });
  /* ============ Scene 3: sensor ablation ============ */
  step("What does the agent actually see?", "Table 2: test SPL after 75M steps", function (g) {
    card(g, 45, 126, 560, 300, C.blue);
    TX(g, 60, 152, "SENSORS -> GIBSON TEST SPL", { "font-size": 12, "font-weight": 700, fill: C.blue });
    var rows = [
      ["Blind (no camera)", 0.42, C.grey],
      ["RGB camera", 0.46, C.blue],
      ["Depth only", 0.79, C.teal],
      ["RGBD", 0.70, C.purple]
    ], i, y;
    for (i = 0; i < 4; i++) {
      y = 186 + i * 46;
      TX(g, 60, y + 4, rows[i][0], { "font-size": 12.5, fill: C.sub });
      hbar(g, 220, y, 300, rows[i][1] / 0.9, rows[i][2], rows[i][1].toFixed(2));
    }
    TX(g, 60, 400, "every agent also gets an idealized GPS + compass", { "font-size": 12, "font-weight": 700, fill: C.teal });
    card(g, 625, 126, 290, 300, C.teal);
    TX(g, 640, 152, "SPL (SEC. 4)", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 640, 190, "SPL = S x l / max(p, l)", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 640, 222, "S   success flag (0.2 m stop)", { "font-size": 12, fill: C.sub });
    TX(g, 640, 242, "l   geodesic shortest path", { "font-size": 12, fill: C.sub });
    TX(g, 640, 262, "p   path the agent walked", { "font-size": 12, fill: C.sub });
    TX(g, 640, 296, "depth finds free space directly:", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 640, 314, "RGB pixels waste capacity on", { "font-size": 12.5, fill: C.dim });
    TX(g, 640, 332, "textures; RGBD overloads the", { "font-size": 12.5, fill: C.dim });
    TX(g, 640, 350, "network vs depth alone", { "font-size": 12.5, fill: C.dim });
    strip(g, 462, "Depth-only wins the sensor ablation: 0.79 vs 0.51-0.70 for RGBD/SLAM-class agents", C.teal);
  });

  /* ============ Scene 4: FPS table ============ */
  step("Simulation stops being the bottleneck", "Table 1: rendered FPS, Matterport3D scene", function (g) {
    card(g, 45, 126, 870, 300, C.blue);
    TX(g, 60, 152, "FRAMES PER SECOND (LOG OF THE OLD WORLD)", { "font-size": 12, "font-weight": 700, fill: C.blue });
    var rows = [
      ["Habitat-Sim, RGB, 5 proc", 10592, C.teal],
      ["Habitat-Sim, RGB, 1 proc", 4093, C.teal],
      ["Habitat-Sim, RGB+depth, 1 proc", 2050, C.blue],
      ["House3D (prior)", 300, C.grey],
      ["MINOS, Gibson (prior)", 100, C.grey],
      ["AI2-THOR, CHALET (tens)", 30, C.grey]
    ], i, y;
    for (i = 0; i < 6; i++) {
      y = 186 + i * 38;
      TX(g, 60, y + 4, rows[i][0], { "font-size": 12.5, fill: i < 3 ? C.ink : C.sub });
      hbar(g, 340, y, 470, Math.pow(rows[i][1] / 10592, 0.45), rows[i][2], String(rows[i][1]));
    }
    TX(g, 60, 416, "bar widths on a power scale so the small priors stay visible", { "font-size": 11, fill: C.dim });
    strip(g, 462, "10,592 FPS vs ~300: Habitat removes rendering as the wall between agent and GPU", C.teal);
  });

  /* ============ Scene 5: learning vs SLAM headline ============ */
  step("At 15x the experience, learning beats SLAM", "Fig. 3 + Table 2: test SPL", function (g) {
    card(g, 45, 126, 560, 300, C.blue);
    TX(g, 60, 152, "DEPTH RL vs CLASSIC SLAM (TEST SPL)", { "font-size": 12, "font-weight": 700, fill: C.blue });
    var base = 400, sc = 260, grp = [
      [110, 0.79, C.teal, "Depth", "Gibson"],
      [200, 0.51, C.grey, "SLAM", "Gibson"],
      [350, 0.54, C.teal, "Depth", "MP3D"],
      [440, 0.39, C.grey, "SLAM", "MP3D"]
    ], i, x, h;
    S("line", { x1: 80, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    for (i = 0; i < 4; i++) {
      x = grp[i][0]; h = grp[i][1] * sc;
      S("rect", { x: x, y: base - h, width: 56, height: h, fill: grp[i][2] }, g);
      TX(g, x + 28, base - h - 8, grp[i][1].toFixed(2), { "font-size": 13, "font-weight": 700, fill: grp[i][2], "text-anchor": "middle" });
      TX(g, x + 28, base + 18, grp[i][3], { "font-size": 11, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    }
    TX(g, 183, 174, "GIBSON", { "font-size": 11, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });
    TX(g, 395, 174, "MP3D", { "font-size": 11, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });
    card(g, 625, 126, 290, 300, C.teal);
    TX(g, 640, 152, "WHAT 75M STEPS SHOW", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 640, 186, "Depth passes constant SLAM", { "font-size": 12.5, fill: C.sub });
    TX(g, 640, 204, "val SPL (~0.59 / ~0.42) at", { "font-size": 12.5, fill: C.sub });
    TX(g, 640, 222, "~10M frames Gibson, ~30M MP3D", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 640, 256, "Cross-dataset (Fig. 5): a Depth", { "font-size": 12.5, fill: C.sub });
    TX(g, 640, 274, "model trained on MP3D still hits", { "font-size": 12.5, fill: C.sub });
    TX(g, 640, 292, "0.56 SPL on Gibson test -", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 640, 310, "blind gets 0.28, RGB 0.25", { "font-size": 12.5, fill: C.sub });
    TX(g, 640, 344, "prior work stopped at 5-10M", { "font-size": 12, fill: C.dim });
    TX(g, 640, 362, "steps: SLAM looked competitive", { "font-size": 12, fill: C.dim });
    strip(g, 462, "Scale the experience and depth RL wins by 0.15-0.28 SPL over classic SLAM", C.teal);
  });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Habitat: A Platform for Embodied AI Research", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Savva et al. — FAIR — ICCV 2019 — 10,592 FPS simulation flips learning-vs-SLAM", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();