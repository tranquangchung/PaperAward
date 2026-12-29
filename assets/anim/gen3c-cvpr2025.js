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
step("Camera prompts drift; revisits forget the world", "Embeddings steer loosely; an explicit cache anchors the scene", (g) => {
  const panels = [
    { x: 40, t: "(a) Pluecker conditioning", col: C.line },
    { x: 470, t: "(b) GEN3C: 3D cache", col: C.teal }
  ];
  panels.forEach((p, i) => {
    S("rect", { x: p.x, y: 150, width: 400, height: 255, rx: 10, fill: C.bg, stroke: p.col, "stroke-width": i === 1 ? 2 : 1 }, g);
    TX(g, p.x + 14, 174, p.t, { fill: i === 1 ? C.teal : C.ink, "font-size": 15, "font-weight": "bold" });
  });
  // left: wavy path, mismatched revisit thumbs
  S("path", { d: "M 70 370 C 130 330, 150 290, 210 305 S 300 350, 380 250", stroke: C.dim, fill: "none", "stroke-width": 2 }, g);
  S("rect", { x: 70, y: 195, width: 78, height: 52, rx: 4, fill: C.blue, opacity: 0.7 }, g);
  TX(g, 74, 225, "1st visit", { fill: C.ink, "font-size": 11 });
  S("rect", { x: 320, y: 205, width: 78, height: 52, rx: 4, fill: C.red, opacity: 0.7 }, g);
  TX(g, 324, 235, "revisit!", { fill: C.ink, "font-size": 11 });
  TX(g, 70, 400, "new walls every pass - no memory", { fill: C.red, "font-size": 12 });
  // right: straight path, identical thumbs
  arrow(g, 500, 370, 850, 250, C.dim);
  S("rect", { x: 500, y: 195, width: 78, height: 52, rx: 4, fill: C.teal, opacity: 0.7 }, g);
  TX(g, 504, 225, "1st visit", { fill: C.ink, "font-size": 11 });
  S("rect", { x: 772, y: 195, width: 78, height: 52, rx: 4, fill: C.teal, opacity: 0.7 }, g);
  TX(g, 776, 225, "revisit", { fill: C.ink, "font-size": 11 });
  TX(g, 500, 400, "same cache rendered - same scene", { fill: C.teal, "font-size": 12 });
  return { update: (tt) => { const pulse = 0.5 + 0.5 * Math.sin(tt * 3); g.querySelectorAll("rect").forEach((r) => { if (r.getAttribute("stroke") === "#2dd4bf") r.setAttribute("opacity", String(0.8 + 0.2 * pulse)); }); } };
});

// ---- Scene 2: pipeline ----
step("Pipeline: cache, render, fuse, generate", "No 3D training - only renderings as conditioning", (g) => {
  const flow = [
    { x: 40,  y: 185, w: 130, h: 62, t: ["inputs", "image / views / video"], col: C.line },
    { x: 210, y: 185, w: 130, h: 62, t: ["depth + poses", "DAV2, DROID-SLAM"], col: C.line },
    { x: 380, y: 185, w: 120, h: 62, t: ["3D cache", "L x V clouds"], col: C.teal },
    { x: 540, y: 185, w: 140, h: 62, t: ["render C(t)", "I + mask M"], col: C.teal },
    { x: 210, y: 300, w: 150, h: 62, t: ["VAE + In-Layer", "per view v"], col: C.line },
    { x: 400, y: 300, w: 130, h: 62, t: ["Max-Pool", "over V views"], col: C.orange },
    { x: 570, y: 300, w: 140, h: 62, t: ["SVD UNet", "+ CLIP frame"], col: C.line },
    { x: 745, y: 300, w: 115, h: 62, t: ["video", "world-consistent"], col: C.purple }
  ];
  const boxes = [];
  flow.forEach((b, i) => {
    const r = S("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 8, fill: C.bg, stroke: b.col, "stroke-width": 1.5, opacity: 0 }, g);
    TX(g, b.x + 10, b.y + 24, b.t[0], { fill: C.ink, "font-size": 13, "font-weight": "bold", opacity: 0 });
    TX(g, b.x + 10, b.y + 44, b.t[1], { fill: C.sub, "font-size": 11, opacity: 0 });
    boxes.push({ r, i });
  });
  arrow(g, 172, 216, 206, 216, C.dim);
  arrow(g, 342, 216, 376, 216, C.dim);
  arrow(g, 502, 216, 536, 216, C.dim);
  arrow(g, 610, 250, 285, 296, C.dim);
  arrow(g, 362, 331, 396, 331, C.dim);
  arrow(g, 532, 331, 566, 331, C.dim);
  arrow(g, 712, 331, 741, 331, C.dim);
  return { update: (tt) => {
    boxes.forEach((b) => {
      const o = clamp((tt - b.i * 0.12) * 1.8, 0, 1);
      b.r.setAttribute("opacity", String(ease(o)));
      b.r.parentNode.querySelectorAll("text").forEach(() => {});
    });
    g.querySelectorAll("text").forEach((t, i) => t.setAttribute("opacity", String(ease(clamp(tt * 1.4 - Math.floor(i / 2) * 0.12, 0, 1)))));
  } };
});

// ---- Scene 3: cache + render with holes ----
step("A 3D cache you can see and edit", "Depth-unprojected points, rendered along any camera", (g) => {
  TX(g, 40, 168, "1. unproject", { fill: C.sub, "font-size": 13 });
  S("rect", { x: 40, y: 180, width: 110, height: 74, rx: 4, fill: C.blue, opacity: 0.35, stroke: C.line }, g);
  for (let k = 0; k < 14; k++) S("circle", { cx: 52 + (k * 37) % 90, cy: 190 + (k * 23) % 56, r: 2.2, fill: C.ink, opacity: 0.7 }, g);
  arrow(g, 160, 218, 230, 218, C.dim);
  TX(g, 240, 168, "2. 3D cache (L x V)", { fill: C.sub, "font-size": 13 });
  for (let k = 0; k < 46; k++) {
    const px = 250 + (k * 53) % 170, py = 185 + (k * 31) % 95;
    const depth = 0.35 + ((k * 17) % 10) / 14;
    S("circle", { cx: px, cy: py, r: 1.6 + depth * 1.8, fill: k % 5 === 0 ? C.orange : C.teal, opacity: String(0.35 + depth * 0.5) }, g);
  }
  TX(g, 250, 305, "edit: delete a car, move points", { fill: C.sub, "font-size": 12 });
  TX(g, 470, 168, "3. render new camera C(t)", { fill: C.sub, "font-size": 13 });
  S("rect", { x: 470, y: 180, width: 150, height: 100, rx: 4, fill: C.bg, stroke: C.line }, g);
  S("rect", { x: 482, y: 200, width: 55, height: 40, fill: C.teal, opacity: 0.5 }, g);
  S("rect", { x: 549, y: 195, width: 60, height: 55, fill: C.teal, opacity: 0.5 }, g);
  S("rect", { x: 537, y: 190, width: 14, height: 14, fill: C.orange, opacity: 0.9 }, g);
  S("rect", { x: 545, y: 250, width: 20, height: 12, fill: C.orange, opacity: 0.9 }, g);
  TX(g, 478, 272, "orange = disocclusion holes", { fill: C.orange, "font-size": 11 });
  S("circle", { cx: 690, cy: 230, r: 13, fill: C.bg, stroke: C.ink, "stroke-width": 1.5 }, g);
  TX(g, 683, 235, "C", { fill: C.ink, "font-size": 12 });
  arrow(g, 660, 230, 628, 230, C.dim);
  TX(g, 470, 300, "mask M flags what to invent", { fill: C.sub, "font-size": 12 });
  TX(g, 40, 360, "Points carry color and depth - the model never trains on 3D, it just reads renderings.", { fill: C.dim, "font-size": 13 });
  const holes = g.querySelectorAll("rect[fill='#f97316'], rect[fill='#fb923c']");
  return { update: (tt) => { const p = 0.5 + 0.5 * Math.sin(tt * 4); holes.forEach((h) => h.setAttribute("opacity", String(0.55 + 0.4 * p))); } };
});

// ---- Scene 4: fusion ----
step("Fuse views with zero new parameters", "In-Layer per view, then max-pool: any number of views", (g) => {
  const views = [
    { y: 175, t: "view 1: z1 (x) M1" },
    { y: 255, t: "view 2: z2 (x) M2" }
  ];
  views.forEach((v, i) => {
    S("rect", { x: 40, y: v.y, width: 190, height: 56, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 54, v.y + 32, v.t, { fill: C.ink, "font-size": 13 });
    arrow(g, 234, v.y + 28, 310, v.y + 28, C.dim);
    S("rect", { x: 314, y: v.y, width: 130, height: 56, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 1.5 }, g);
    TX(g, 328, v.y + 24, "In-Layer", { fill: C.orange, "font-size": 13, "font-weight": "bold" });
    TX(g, 328, v.y + 42, "Concat(., z_tau)", { fill: C.sub, "font-size": 10 });
    arrow(g, 448, v.y + 28, 530, 245, C.dim);
  });
  S("rect", { x: 60, y: 330, width: 220, height: 52, rx: 8, fill: C.bg, stroke: C.line, "stroke-dasharray": "4 3" }, g);
  TX(g, 74, 352, "noisy latent z_tau", { fill: C.sub, "font-size": 12 });
  TX(g, 74, 370, "(shared by both views)", { fill: C.dim, "font-size": 10 });
  arrow(g, 284, 352, 314, 300, C.dim);
  const pool = S("rect", { x: 534, y: 212, width: 120, height: 62, rx: 8, fill: C.bg, stroke: C.purple, "stroke-width": 2 }, g);
  TX(g, 548, 240, "Max-Pool", { fill: C.purple, "font-size": 14, "font-weight": "bold" });
  TX(g, 548, 260, "over all V", { fill: C.sub, "font-size": 11 });
  arrow(g, 658, 243, 700, 243, C.dim);
  S("rect", { x: 704, y: 212, width: 150, height: 62, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 1.5 }, g);
  TX(g, 718, 240, "z' -> UNet", { fill: C.teal, "font-size": 14, "font-weight": "bold" });
  TX(g, 718, 260, "permutation-invariant", { fill: C.sub, "font-size": 10 });
  chip(g, 534, 320, 320, 28, "0 new trainable parameters", C.teal);
  return { update: (tt) => { const p = 0.6 + 0.4 * Math.sin(tt * 3); pool.setAttribute("stroke-width", String(1.5 + p)); } };
});

// ---- Scene 5: results bars ----
step("Generation fills the world beyond capture", "FID on driving NVS - lower is better", (g) => {
  const groups = [
    { x: 90,  lab: "y +/- 0 m", vals: [48.34, 34.81, 7.93] },
    { x: 270, lab: "y +/- 1 m", vals: [67.77, 53.85, 18.19] },
    { x: 450, lab: "y +/- 2 m", vals: [80.41, 61.78, 25.11] },
    { x: 630, lab: "y +/- 4 m", vals: [112.40, 81.26, 35.33] }
  ];
  const cols = [C.dim, C.blue, C.teal];
  const names = ["Nerfacto", "3D-GS", "GEN3C"];
  const maxH = 190, maxV = 115;
  const bars = [];
  groups.forEach((grp, gi) => {
    grp.vals.forEach((v, i) => {
      const h = (v / maxV) * maxH;
      const b = S("rect", { x: grp.x + i * 46, y: 360, width: 38, height: 0, rx: 3, fill: cols[i], opacity: 0.85 }, g);
      bars.push({ b, h, gi, i });
      const t = TX(g, grp.x + i * 46, 356, String(v), { fill: C.sub, "font-size": 10, opacity: 0 });
      bars[bars.length - 1].t = t;
    });
    TX(g, grp.x + 30, 382, grp.lab, { fill: C.ink, "font-size": 12 });
  });
  S("line", { x1: 60, y1: 360, x2: 850, y2: 360, stroke: C.line }, g);
  names.forEach((n, i) => {
    S("rect", { x: 60 + i * 130, y: 158, width: 14, height: 14, rx: 3, fill: cols[i], opacity: 0.85 }, g);
    TX(g, 82 + i * 130, 170, n, { fill: C.ink, "font-size": 13 });
  });
  TX(g, 430, 170, "TSED 0.91 vs 0.80 (CameraCtrl)", { fill: C.sub, "font-size": 12 });
  return { update: (tt) => {
    bars.forEach((o) => {
      const gr = clamp((tt - o.gi * 0.18 - o.i * 0.05) * 1.5, 0, 1);
      const h = ease(gr) * o.h;
      o.b.setAttribute("height", String(h));
      o.b.setAttribute("y", String(360 - h));
      o.t.setAttribute("y", String(354 - h));
      o.t.setAttribute("opacity", String(gr));
    });
  } };
});

// ---- Scene 6: takeaways ----
step("3D renderings as conditioning", "Precise camera control, consistent worlds, editable scenes", (g) => {
  const pts = [
    "Render the cache along the target cameras; the mask marks what to invent.",
    "Max-pool per-view features: parameter-free fusion, any number of views.",
    "Autoregressive cache updates keep long videos anchored to what was shown."
  ];
  const items = [];
  pts.forEach((p, i) => {
    const yy = 190 + i * 52;
    S("circle", { cx: 60, cy: yy - 5, r: 5, fill: C.teal }, g);
    const t = TX(g, 80, yy, p, { fill: C.ink, "font-size": 14, opacity: 0 });
    items.push({ t, i });
  });
  const chipG = S("g", { opacity: 0 }, g);
  chip(chipG, 190, 360, 520, 40, "explicit 3D + pretrained video prior = world-consistent camera control", C.teal);
  return { update: (tt) => {
    items.forEach((o) => o.t.setAttribute("opacity", String(ease(clamp((tt - o.i * 0.25) * 1.6, 0, 1)))));
    chipG.setAttribute("opacity", String(ease(clamp((tt - 0.9) * 1.6, 0, 1))));
  } };
});function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "GEN3C: 3D-Informed World-Consistent Video Generation with Precise Camera Control", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Render a 3D point-cloud cache along the user camera; fuse into video diffusion with max-pooling.", { "font-size": 16, fill: C.sub });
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

