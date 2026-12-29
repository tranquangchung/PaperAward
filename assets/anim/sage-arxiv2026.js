(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }
// ---- Scene 1: the dilemma ----
step("Scene generators look right - until gravity checks them", "Baselines: plausible renders, invalid physics", (g) => {
  const panels = [
    { x: 40, t: "(a) Fixed pipeline (Holodeck / SceneWeaver)", col: C.line },
    { x: 470, t: "(b) SAGE: simulator in the loop", col: C.teal }
  ];
  panels.forEach((p, i) => {
    S("rect", { x: p.x, y: 150, width: 400, height: 250, rx: 10, fill: C.bg, stroke: p.col, "stroke-width": i === 1 ? 2 : 1 }, g);
    TX(g, p.x + 14, 174, p.t, { fill: i === 1 ? C.teal : C.ink, "font-size": 13, "font-weight": "bold" });
  });
  // left panel: room sketch with floating + intersecting objects
  S("rect", { x: 70, y: 200, width: 340, height: 150, rx: 4, fill: "none", stroke: C.dim }, g);
  S("rect", { x: 95, y: 300, width: 60, height: 35, rx: 3, fill: C.blue, opacity: 0.7 }, g);
  S("rect", { x: 150, y: 312, width: 55, height: 23, rx: 3, fill: C.orange, opacity: 0.8 }, g);
  S("rect", { x: 250, y: 225, width: 70, height: 40, rx: 3, fill: C.blue, opacity: 0.7 }, g);
  TX(g, 254, 249, "floating!", { fill: C.red, "font-size": 11 });
  TX(g, 92, 258, "intersect", { fill: C.red, "font-size": 11 });
  TX(g, 70, 375, "collisions 22-33%  |  stability 64-68%", { fill: C.red, "font-size": 12 });
  // right panel: same room, settled objects
  S("rect", { x: 500, y: 200, width: 340, height: 150, rx: 4, fill: "none", stroke: C.dim }, g);
  S("rect", { x: 525, y: 300, width: 60, height: 35, rx: 3, fill: C.teal, opacity: 0.8 }, g);
  S("rect", { x: 595, y: 308, width: 55, height: 27, rx: 3, fill: C.teal, opacity: 0.8 }, g);
  S("rect", { x: 700, y: 292, width: 70, height: 43, rx: 3, fill: C.teal, opacity: 0.8 }, g);
  TX(g, 712, 250, "stable", { fill: C.teal, "font-size": 11 });
  TX(g, 500, 375, "collisions 1.9%  |  stability 99.9%", { fill: C.teal, "font-size": 12 });
  return { update: (tt) => { const pulse = 0.5 + 0.5 * Math.sin(tt * 3); g.querySelectorAll("rect").forEach((r) => { if (r.getAttribute("stroke") === "#2dd4bf") r.setAttribute("opacity", String(0.85 + 0.15 * pulse)); }); } };
});

// ---- Scene 2: MCP agent architecture ----
step("One agent, a toolbox, two critics", "Everything behind MCP - tool order is never hard-coded", (g) => {
  // agent center
  chip(g, 350, 250, 200, 44, "Agent LLM (MCP client)", C.purple);
  // generators left
  const gens = ["Scene Init", "Asset Placer", "Asset Mover", "Asset Remover"];
  gens.forEach((t, i) => {
    chip(g, 80, 160 + i * 56, 170, 40, t, C.teal);
    arrow(g, 250, 180 + i * 56, 350, 265, C.dim);
  });
  TX(g, 90, 145, "generators (MCP servers)", { fill: C.teal, "font-size": 12 });
  // critics right
  chip(g, 650, 200, 180, 40, "Visual critic", C.blue);
  chip(g, 650, 290, 180, 40, "Physics critic", C.orange);
  arrow(g, 550, 265, 650, 222, C.dim);
  arrow(g, 650, 308, 550, 280, C.dim);
  // isaac sim under physics critic
  chip(g, 650, 360, 180, 36, "Isaac Sim (120 steps)", C.line);
  arrow(g, 740, 330, 740, 360, C.dim);
  TX(g, 650, 182, "critics feed the loop", { fill: C.ink, "font-size": 12 });
  TX(g, 80, 420, "agent reads scene state + renders, picks the next tool, gets feedback, repeats", { fill: C.sub, "font-size": 12 });
  return { update: (tt) => {} };
});

// ---- Scene 3: placement with physics rejection ----
step("A lamp that blocks the shelf gets rejected", "30-50 grid candidates; first stable one wins", (g) => {
  // room
  S("rect", { x: 80, y: 170, width: 420, height: 220, rx: 6, fill: "none", stroke: C.dim }, g);
  TX(g, 92, 192, "room", { fill: C.sub, "font-size": 12 });
  // shelf
  S("rect", { x: 130, y: 210, width: 120, height: 14, fill: C.line }, g);
  TX(g, 130, 205, "bookshelf", { fill: C.sub, "font-size": 11 });
  // rejected lamp (tilted, red)
  const lamp1 = S("rect", { x: 235, y: 214, width: 26, height: 55, rx: 4, fill: C.red, opacity: 0.85, transform: "rotate(24 248 241)" }, g);
  TX(g, 225, 290, "tilts -> reject", { fill: C.red, "font-size": 11 });
  // accepted lamp (corner, teal)
  S("rect", { x: 420, y: 320, width: 26, height: 55, rx: 4, fill: C.teal }, g);
  TX(g, 348, 412, "corner -> stable, keep", { fill: C.teal, "font-size": 11 });
  // candidate grid
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 4; j++) {
      S("circle", { cx: 120 + i * 40, cy: 300 + j * 22, r: 2.4, fill: C.dim }, g);
    }
  }
  TX(g, 92, 412, "grid candidates + DFS, collision-checked", { fill: C.sub, "font-size": 11 });
  // right: TRELLIS + VLM pipeline
  chip(g, 560, 180, 240, 36, "text -> TRELLIS mesh (15s)", C.blue);
  arrow(g, 680, 216, 680, 244, C.dim);
  chip(g, 560, 244, 240, 36, "VLM: height, mass, PBR", C.blue);
  arrow(g, 680, 280, 680, 308, C.dim);
  chip(g, 560, 308, 240, 36, "mesh cleaned: watertight", C.blue);
  TX(g, 560, 370, "floor / wall / on-top classes;", { fill: C.sub, "font-size": 11 });
  TX(g, 560, 386, "multi-layer surfaces via normals", { fill: C.sub, "font-size": 11 });
  return { update: (tt) => { lamp1.setAttribute("transform", "rotate(" + (20 + 8 * Math.sin(tt * 2)) + " 248 241)"); } };
});

// ---- Scene 4: two critics, two failure modes ----
step("Visual critic reads renders; physics critic reads gravity", "Semantics on the left, stability on the right", (g) => {
  // visual panel
  S("rect", { x: 50, y: 160, width: 400, height: 240, rx: 10, fill: C.bg, stroke: C.blue, "stroke-width": 1 }, g);
  TX(g, 66, 184, "Visual critic (Qwen3-VL)", { fill: C.blue, "font-size": 14, "font-weight": "bold" });
  TX(g, 66, 212, "input: top-down + 4 corner renders", { fill: C.sub, "font-size": 12 });
  TX(g, 66, 236, "- room looks sparse -> add plant, rug", { fill: C.ink, "font-size": 12 });
  TX(g, 66, 258, "- task object missing? -> tell agent", { fill: C.ink, "font-size": 12 });
  TX(g, 66, 280, "- lamp blocks bookshelf -> move it", { fill: C.ink, "font-size": 12 });
  chip(g, 66, 320, 200, 34, "fix -> Mover / Placer", C.blue);
  // physics panel
  S("rect", { x: 480, y: 160, width: 400, height: 240, rx: 10, fill: C.bg, stroke: C.orange, "stroke-width": 1 }, g);
  TX(g, 496, 184, "Physics critic (Isaac Sim)", { fill: C.orange, "font-size": 14, "font-weight": "bold" });
  TX(g, 496, 212, "after every add / move / remove:", { fill: C.sub, "font-size": 12 });
  // floating pillow settles
  const pill = S("rect", { x: 520, y: 250, width: 64, height: 22, rx: 6, fill: C.orange, opacity: 0.85 }, g);
  S("rect", { x: 505, y: 300, width: 130, height: 12, fill: C.line }, g);
  TX(g, 650, 240, "pillow added mid-air...", { fill: C.ink, "font-size": 11 });
  TX(g, 650, 258, "...falls flat: settle pose", { fill: C.teal, "font-size": 11 });
  TX(g, 496, 340, "unstable: > 0.2 m drift or > 8 deg", { fill: C.red, "font-size": 12 });
  TX(g, 496, 362, "in 120 steps -> reject + suggest", { fill: C.red, "font-size": 12 });
  return { update: (tt) => { const fall = ease(Math.min(1, tt * 1.4)); pill.setAttribute("y", String(240 + fall * 48)); } };
});

// ---- Scene 5: Table 2 average numbers ----
step("Average over Bedroom / Kitchen / Living Room", "Density up, collisions down, stability near 100%", (g) => {
  const groups = [
    { label: "Coll. % (lower)", vals: [22.0, 32.8, 1.9], max: 40 },
    { label: "Stab. % (higher)", vals: [63.8, 67.7, 99.9], max: 110 },
  ];
  const methods = [
    { name: "Holodeck", col: C.dim }, { name: "SceneWeaver", col: C.blue }, { name: "SAGE", col: C.teal },
  ];
  methods.forEach((m, i) => {
    S("rect", { x: 60 + i * 150, y: 158, width: 14, height: 14, rx: 3, fill: m.col }, g);
    TX(g, 80 + i * 150, 170, m.name, { fill: C.ink, "font-size": 13 });
  });
  groups.forEach((grp, gi) => {
    const bx = 90 + gi * 420;
    TX(g, bx, 205, grp.label, { fill: C.sub, "font-size": 13, "font-weight": "bold" });
    grp.vals.forEach((v, i) => {
      const h = clamp(v / grp.max, 0, 1) * 170;
      const x = bx + i * 100;
      S("rect", { x: x, y: 395 - h, width: 64, height: h, rx: 3, fill: methods[i].col }, g);
      TX(g, x + 8, 388 - h, String(v), { fill: C.ink, "font-size": 12 });
    });
    S("line", { x1: bx - 10, y1: 396, x2: bx + 310, y2: 396, stroke: C.line }, g);
  });
  TX(g, 90, 430, "SAGE: 48.2 objects/scene vs 30.3 / 24.4 - and it survives simulation", { fill: C.teal, "font-size": 13 });
  return { update: (tt) => {} };
});

// ---- Scene 6: takeaways ----
step("Why it matters for robot learning", "Validated scenes are the training-data engine", (g) => {
  const bullets = [
    "Agentic loop: generator toolbox + visual & physics critics under MCP.",
    "Isaac Sim rejects unstable placements - simulation-ready by default.",
    "Same demos, 3x success: SAGE data beats retrieval-based baselines.",
  ];
  bullets.forEach((b, i) => {
    const y = 200 + i * 46;
    S("circle", { cx: 70, cy: y - 5, r: 4, fill: C.teal }, g);
    TX(g, 90, y, b, { fill: C.ink, "font-size": 15 });
  });
  TX(g, 70, 350, "SAGE-10k released: 10k scenes, 50 room types, 565K objects", { fill: C.sub, "font-size": 13 });
  const chipG = S("g", { opacity: 0 }, g);
  chip(chipG, 190, 380, 520, 36, "agent + physics-in-the-loop = scenes at scale", C.teal);
  return { update: (tt) => { chipG.setAttribute("opacity", String(clamp((tt - 0.85) / 0.15, 0, 1))); } };
});function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SAGE: Scalable Agentic 3D Scene Generation for Embodied AI", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "An LLM agent builds scenes from generators and keeps only what survives Isaac Sim.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();

