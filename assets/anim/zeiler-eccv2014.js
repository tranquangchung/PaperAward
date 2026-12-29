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
// ---- Scene 1: the black box ----
step("A brilliant classifier nobody can explain", "AlexNet-style convnets win ImageNet 2012 - reasoning stays hidden", (g) => {
  // convnet stack left
  TX(g, 60, 160, "trained convnet", { fill: C.ink, "font-size": 13, "font-weight": "bold" });
  const layers = ["layer 1", "layer 2", "layer 3", "layer 4", "layer 5", "softmax"];
  layers.forEach((t, i) => {
    chip(g, 90, 180 + i * 42, 150, 34, t, i === 5 ? C.purple : C.blue);
    if (i < 5) arrow(g, 165, 214 + i * 42, 165, 222 + i * 42, C.dim);
  });
  TX(g, 60, 460, "", { fill: C.sub, "font-size": 12 });
  TX(g, 265, 300, "?", { fill: C.sub, "font-size": 28, "font-weight": "bold" });
  // black box right
  S("rect", { x: 340, y: 180, width: 320, height: 190, rx: 10, fill: C.bg, stroke: C.line }, g);
  TX(g, 370, 215, "60M parameters", { fill: C.ink, "font-size": 14, "font-weight": "bold" });
  TX(g, 370, 245, "what does each layer detect?", { fill: C.sub, "font-size": 12 });
  TX(g, 370, 268, "is it the object - or the scene?", { fill: C.sub, "font-size": 12 });
  TX(g, 370, 291, "how do we improve the design?", { fill: C.sub, "font-size": 12 });
  TX(g, 370, 325, "architecture changes = guesswork", { fill: C.red, "font-size": 12 });
  chip(g, 700, 250, 150, 40, "16.4% top-5", C.teal);
  return { update: (tt) => {} };
});

// ---- Scene 2: the deconvnet probe ----
step("Deconvnet: the same layers, run backwards", "unpool -> rectify -> transpose-filter, repeated down to pixels", (g) => {
  // forward column (right)
  TX(g, 560, 165, "forward (recorded)", { fill: C.ink, "font-size": 13, "font-weight": "bold" });
  const fwd = ["convolve {F}", "ReLU", "max pool + switches"];
  fwd.forEach((t, i) => {
    chip(g, 520, 185 + (2 - i) * 60, 200, 40, t, C.blue);
    if (i < 2) arrow(g, 620, 185 + (2 - i) * 60 - 4, 620, 185 + (1 - i) * 60 + 44, C.dim);
  });
  // switches hand-off
  S("rect", { x: 300, y: 345, width: 150, height: 36, rx: 6, fill: "none", stroke: C.orange, "stroke-dasharray": "5,4" }, g);
  TX(g, 318, 368, "switches", { fill: C.orange, "font-size": 12, "font-weight": "bold" });
  arrow(g, 525, 228, 448, 342, C.orange);
  // backward column (left)
  TX(g, 120, 165, "backward (probe)", { fill: C.teal, "font-size": 13, "font-weight": "bold" });
  const bwd = ["unpool (switches)", "ReLU", "transpose filter {F^T}"];
  bwd.forEach((t, i) => {
    chip(g, 80, 185 + i * 60, 200, 40, t, C.teal);
    if (i < 2) arrow(g, 180, 225 + i * 60, 180, 229 + i * 60, C.dim);
  });
  arrow(g, 515, 205, 288, 205, C.dim);
  TX(g, 300, 192, "one activation, others zeroed", { fill: C.sub, "font-size": 12 });
  chip(g, 80, 380, 200, 40, "pixel projection", C.purple);
  arrow(g, 180, 345, 180, 376, C.dim);
  return { update: (tt) => { const p = 0.5 + 0.5 * Math.sin(tt * 3); g.querySelectorAll("rect").forEach((r) => { if (r.getAttribute("stroke") === C.orange) r.setAttribute("opacity", String(0.7 + 0.3 * p)); }); } };
});

// ---- Scene 3: projection of one activation ----
step("One activation, projected back to pixels", "the reconstructions show what the feature actually looks for", (g) => {
  // photo left: dog sketch
  S("rect", { x: 60, y: 190, width: 220, height: 180, rx: 6, fill: C.bg, stroke: C.line }, g);
  TX(g, 70, 212, "input photo", { fill: C.sub, "font-size": 12 });
  S("circle", { cx: 150, cy: 265, r: 38, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
  S("circle", { cx: 138, cy: 258, r: 4, fill: C.ink }, g);
  S("circle", { cx: 164, cy: 258, r: 4, fill: C.ink }, g);
  S("path", { d: "M 140 278 Q 151 288 162 278", fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
  S("rect", { x: 110, y: 310, width: 80, height: 45, rx: 8, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
  const hl = S("rect", { x: 118, y: 232, width: 66, height: 60, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 196, 238, "fire!", { fill: C.teal, "font-size": 11 });
  arrow(g, 300, 280, 430, 280, C.dim);
  TX(g, 312, 268, "unpool-rectify-filter", { fill: C.sub, "font-size": 11 });
  TX(g, 312, 300, "down to pixels", { fill: C.sub, "font-size": 11 });
  // reconstruction right
  S("rect", { x: 450, y: 190, width: 220, height: 180, rx: 6, fill: C.bg, stroke: C.teal }, g);
  TX(g, 460, 212, "layer-5 projection", { fill: C.teal, "font-size": 12 });
  S("circle", { cx: 560, cy: 270, r: 38, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0.5 }, g);
  S("circle", { cx: 548, cy: 262, r: 6, fill: C.teal, opacity: 0.8 }, g);
  S("circle", { cx: 574, cy: 262, r: 6, fill: C.teal, opacity: 0.8 }, g);
  TX(g, 470, 340, "ghostly dog face: eyes, nose, fur", { fill: C.sub, "font-size": 11 });
  TX(g, 60, 415, "top-9 activations per map reveal invariances", { fill: C.sub, "font-size": 12 });
  chip(g, 560, 395, 300, 40, "reconstructions = feature maps", C.teal);
  return { update: (tt) => { hl.setAttribute("opacity", String(0.55 + 0.45 * Math.abs(Math.sin(tt * 2.5)))); } };
});

// ---- Scene 4: the hierarchy ----
step("The hierarchy assembles itself", "layer 1: edges and colors -> layer 5: objects and parts", (g) => {
  const panels = [
    { x: 60, t: "layer 1", sub: "Gabor-like edges, colors" },
    { x: 330, t: "layer 3", sub: "textures: mesh, text" },
    { x: 600, t: "layer 5", sub: "faces, eyes, wheels" }
  ];
  panels.forEach((p, i) => {
    S("rect", { x: p.x, y: 180, width: 220, height: 170, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, p.x + 12, 205, p.t, { fill: C.ink, "font-size": 13, "font-weight": "bold" });
    TX(g, p.x + 12, 372, p.sub, { fill: C.sub, "font-size": 11 });
  });
  // layer 1: strokes
  for (let i = 0; i < 8; i++) {
    S("line", { x1: 80 + (i % 4) * 50, y1: 230 + Math.floor(i / 4) * 55, x2: 110 + (i % 4) * 50, y2: 250 + Math.floor(i / 4) * 55, stroke: C.blue, "stroke-width": 2 }, g);
  }
  // layer 3: texture dots + dashes
  for (let i = 0; i < 12; i++) {
    S("circle", { cx: 355 + (i % 4) * 50, cy: 235 + Math.floor(i / 4) * 45, r: 5, fill: "none", stroke: C.blue }, g);
  }
  for (let i = 0; i < 6; i++) {
    S("line", { x1: 480, y1: 230 + i * 18, x2: 525, y2: 230 + i * 18, stroke: C.dim, "stroke-width": 2 }, g);
  }
  // layer 5: two faces
  [660, 750].forEach((cx) => {
    S("circle", { cx: cx, cy: 265, r: 30, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    S("circle", { cx: cx - 10, cy: 258, r: 3.5, fill: C.teal }, g);
    S("circle", { cx: cx + 10, cy: 258, r: 3.5, fill: C.teal }, g);
    S("path", { d: `M ${cx - 9} 276 Q ${cx} 284 ${cx + 9} 276`, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
  });
  arrow(g, 290, 265, 322, 265, C.dim);
  arrow(g, 560, 265, 592, 265, C.dim);
  TX(g, 60, 418, "invariance grows as features compose", { fill: C.sub, "font-size": 12 });
  chip(g, 560, 398, 300, 40, "edges -> textures -> objects", C.purple);
  return { update: (tt) => {} };
});

// ---- Scene 5: occlusion sensitivity ----
step("Does it see the object - or the scenery?", "slide a gray square, watch the classifier react", (g) => {
  // dog photo
  S("rect", { x: 60, y: 190, width: 200, height: 170, rx: 6, fill: C.bg, stroke: C.line }, g);
  S("circle", { cx: 140, cy: 250, r: 32, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
  S("circle", { cx: 130, cy: 244, r: 3.5, fill: C.ink }, g);
  S("circle", { cx: 152, cy: 244, r: 3.5, fill: C.ink }, g);
  S("rect", { x: 108, y: 290, width: 66, height: 40, rx: 8, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
  const sq = S("rect", { x: 108, y: 218, width: 64, height: 64, rx: 2, fill: C.dim, opacity: 0.85 }, g);
  TX(g, 60, 385, "P(pomeranian) vs occluder position", { fill: C.sub, "font-size": 11 });
  // probability curve panel
  S("rect", { x: 320, y: 190, width: 440, height: 190, rx: 6, fill: "none", stroke: C.dim }, g);
  const pts = [[350, 230], [420, 232], [480, 234], [530, 330], [590, 332], [650, 233], [730, 231]];
  S("path", { d: "M " + pts.map((p) => p.join(" ")).join(" L "), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
  const dot = S("circle", { cx: 350, cy: 230, r: 5, fill: C.teal }, g);
  TX(g, 430, 415, "face covered -> probability collapses", { fill: C.red, "font-size": 11 });
  TX(g, 350, 215, "high", { fill: C.sub, "font-size": 10 });
  chip(g, 60, 395, 330, 40, "occlusion localizes the object", C.teal);
  TX(g, 60, 458, "cover the face: prediction flips 'pomeranian' -> 'tennis ball'", { fill: C.sub, "font-size": 12 });
  return {
    update: (tt) => {
      const ph = (tt * 0.35) % 1;
      const sx = 108 + ph * 90;
      sq.setAttribute("x", String(sx));
      const i = Math.min(pts.length - 1, Math.floor(ph * pts.length));
      dot.setAttribute("cx", String(pts[i][0]));
      dot.setAttribute("cy", String(pts[i][1]));
    }
  };
});

// ---- Scene 6: takeaways ----
step("Why it matters", "interpretability, transfer learning and a better ImageNet model in one paper", (g) => {
  const bullets = [
    "Deconvnet probe: activations become images - the model stops being a black box.",
    "Occlusion test: the classifier truly localizes objects, not scene context.",
    "Diagnose + redesign: stride-2 convs, wider layers -> 14.8% ImageNet top-5.",
    "Freeze layers, retrain softmax: 74.2% on Caltech-256, 60 images/class."
  ];
  bullets.forEach((b, i) => {
    S("circle", { cx: 75, cy: 195 + i * 42, r: 4, fill: C.teal }, g);
    TX(g, 95, 200 + i * 42, b, { fill: C.ink, "font-size": 13 });
  });
  TX(g, 60, 385, "Layers 1-7 of an ImageNet model transfer to Caltech (Tables 4-5)", { fill: C.sub, "font-size": 12 });
  chip(g, 300, 405, 320, 42, "visualize -> diagnose -> redesign", C.teal);
  return { update: (tt) => {} };
});function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Visualizing and Understanding Convolutional Networks", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A deconvnet rewinds a convnet, projecting activations back to pixels so the model can be diagnosed.", { "font-size": 16, fill: C.sub });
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

