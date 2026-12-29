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
step("Dynamic scenes: slow NeRFs or blurry points", "Static 3D-GS is fast but frozen in time", (g) => {
  TX(g, 40, 165, "Three camps, none both fast and sharp:", { fill: C.sub, "font-size": 15 });
  const rows = [
    { y: 200, name: "Dynamic NeRFs (D-NeRF, K-Planes)", note: "sharp, < 3 FPS", col: C.blue, w: 14, tag: "slow" },
    { y: 265, name: "Dynamic point clouds", note: "fast, blurry blobs", col: C.orange, w: 40, tag: "blurry" },
    { y: 330, name: "3D Gaussian Splatting", note: "170 FPS, static only", col: C.teal, w: 240, tag: "frozen" }
  ];
  const out = [];
  rows.forEach((r, i) => {
    TX(g, 40, r.y, r.name, { fill: C.ink, "font-size": 16 });
    const b = S("rect", { x: 320, y: r.y - 14, width: 0, height: 20, rx: 4, fill: r.col, opacity: 0.85 }, g);
    const t = TX(g, 0, r.y, r.note, { fill: C.sub, "font-size": 14 });
    out.push({ b, t, r, i });
  });
  chip(g, 700, 152, 190, 26, "need: fast + sharp", C.red);
  return { update: (tt) => {
    out.forEach((o) => {
      const gr = clamp((tt - o.i * 0.22) * 1.6, 0, 1);
      o.b.setAttribute("width", String(ease(gr) * o.r.w));
      o.t.setAttribute("x", String(320 + ease(gr) * o.r.w + 10));
    });
  } };
});

// ---- Scene 2: three paradigms ----
step("Paradigms: warp points, or deform Gaussians", "4D-GS picks (c): one Gaussian group, deformed per frame", (g) => {
  const panels = [
    { x: 40,  t: "(a) canonical warp", d: "sample ray pts -> map to canonical space -> volume render (slow)" },
    { x: 340, t: "(b) time-aware feats", d: "attach time features to ray samples, still volume render (slow)" },
    { x: 640, t: "(c) 4D-GS (ours)", d: "deform the Gaussian group G' = dG + G, then splat (fast)" }
  ];
  panels.forEach((p, i) => {
    const box = S("rect", { x: p.x, y: 150, width: 270, height: 250, rx: 10, fill: C.bg, stroke: i === 2 ? C.teal : C.line, "stroke-width": i === 2 ? 2 : 1 }, g);
    TX(g, p.x + 12, 172, p.t, { fill: i === 2 ? C.teal : C.ink, "font-size": 15, "font-weight": "bold" });
    // ray + points
    arrow(g, p.x + 25, 300, p.x + 120, 210, C.dim);
    for (let k = 0; k < 6; k++) {
      const px = p.x + 40 + k * 15, py = 282 - k * 13;
      if (i < 2) S("circle", { cx: px, cy: py, r: 3.5, fill: C.dim }, g);
      else S("ellipse", { cx: px + 6, cy: py - 6, rx: 7, ry: 4.5, fill: C.orange, opacity: 0.8 }, g);
    }
    const words = p.d.split(" ");
    let ln = "", ly = 330;
    words.forEach((w) => {
      if ((ln + " " + w).length > 34) { TX(g, p.x + 12, ly, ln, { fill: C.sub, "font-size": 12 }); ln = w; ly += 16; }
      else ln = (ln ? ln + " " : "") + w;
    });
    if (ln) TX(g, p.x + 12, ly, ln, { fill: C.sub, "font-size": 12 });
  });
  return { update: (tt) => { const pulse = 0.5 + 0.5 * Math.sin(tt * 3); g.querySelectorAll("rect").forEach((r) => { if (r.getAttribute("stroke") === "#2dd4bf") r.setAttribute("opacity", String(0.75 + 0.25 * pulse)); }); } };
});

// ---- Scene 3: pipeline ----
step("Pipeline: planes -> heads -> splat", "Everything is a lookup and a tiny MLP - no ray marching", (g) => {
  const flow = [
    { x: 40,  y: 200, w: 120, h: 64, t: ["Gaussians G", "(X, r, s)"] },
    { x: 200, y: 200, w: 120, h: 64, t: ["6 planes", "xy xz yz xt yt zt"] },
    { x: 360, y: 200, w: 110, h: 64, t: ["f_h", "2 resolutions"] },
    { x: 510, y: 200, w: 130, h: 64, t: ["MLP + 3 heads", "dx  dr  ds"] },
    { x: 680, y: 200, w: 130, h: 64, t: ["G' -> splat", "I-hat (82 FPS)"] }
  ];
  const chips = [];
  flow.forEach((f, i) => {
    const r = S("rect", { x: f.x, y: f.y, width: f.w, height: f.h, rx: 8, fill: i === 4 ? C.teal : "#132330", stroke: C.line }, g);
    TX(g, f.x + f.w / 2, f.y + 26, f.t[0], { fill: C.ink, "font-size": 14, "text-anchor": "middle", "font-weight": "bold" });
    TX(g, f.x + f.w / 2, f.y + 46, f.t[1], { fill: C.sub, "font-size": 11, "text-anchor": "middle" });
    chips.push(r);
    if (i > 0) arrow(g, f.x - 18, f.y + 32, f.x - 2, f.y + 32, C.teal);
  });
  chip(g, 40, 152, 120, 26, "timestamp t", C.purple);
  arrow(g, 100, 178, 100, 198, C.purple);
  TX(g, 40, 300, "Residual: G' = dG + G  -  static Gaussians keep dG = 0, so the net only", { fill: C.sub, "font-size": 14 });
  TX(g, 40, 322, "explains the moving part. Opacity and color are never deformed.", { fill: C.sub, "font-size": 14 });
  return { update: (tt) => {
    chips.forEach((r, i) => {
      const on = tt > i * 0.16;
      r.setAttribute("opacity", on ? "1" : "0.35");
    });
  } };
});

// ---- Scene 4: HexPlane lookup ----
step("Why planes, not a 4D grid", "A 4D voxel grid explodes; six 2D tables stay tiny", (g) => {
  TX(g, 40, 165, "4D voxel grid:", { fill: C.ink, "font-size": 15 });
  const gx = S("g", {}, g);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) for (let k = 0; k < 6; k++)
    S("rect", { x: 45 + i * 11 + k * 3, y: 180 + j * 11 - k * 3, width: 10, height: 10, fill: C.red, opacity: 0.25 }, gx);
  TX(g, 40, 285, "128^4 cells", { fill: C.red, "font-size": 13 });
  TX(g, 220, 165, "Six 2D planes:", { fill: C.ink, "font-size": 15 });
  const pairs = ["xy", "xz", "yz", "xt", "yt", "zt"];
  pairs.forEach((p, i) => {
    const px = 220 + (i % 3) * 118, py = 180 + Math.floor(i / 3) * 62;
    S("rect", { x: px, y: py, width: 96, height: 46, rx: 5, fill: "#132330", stroke: C.teal }, g);
    TX(g, px + 8, py + 18, p, { fill: C.teal, "font-size": 14, "font-weight": "bold" });
    for (let a = 0; a < 6; a++) for (let b = 0; b < 3; b++)
      S("rect", { x: px + 8 + a * 14, y: py + 25 + b * 6, width: 12, height: 4, fill: C.blue, opacity: 0.5 }, g);
  });
  TX(g, 220, 312, "2 resolutions per plane  ->  linear cost, shared context", { fill: C.sub, "font-size": 13 });
  // moving gaussian + interpolated row
  const dot = S("circle", { cx: 0, cy: 0, r: 6, fill: C.orange }, g);
  const row = S("rect", { x: 560, y: 180, width: 96, height: 12, rx: 3, fill: C.orange, opacity: 0.9 }, g);
  TX(g, 560, 172, "bilinear row for (x,t):", { fill: C.sub, "font-size": 13 });
  TX(g, 470, 360, "Planes with t know the temporal neighborhood,", { fill: C.sub, "font-size": 14 });
  TX(g, 470, 382, "not just the current frame.", { fill: C.sub, "font-size": 14 });
  return { update: (tt) => {
    const ph = (tt * 0.25) % 1;
    const x = 235 + ph * 300;
    dot.setAttribute("cx", String(x)); dot.setAttribute("cy", String(320 + 12 * Math.sin(tt * 2)));
    row.setAttribute("opacity", String(0.5 + 0.4 * Math.abs(Math.sin(tt * 2))));
  } };
});

// ---- Scene 5: deformation in action ----
step("Deformation: move, turn, stretch", "Three heads; static ground Gaussians stay put (dG = 0)", (g) => {
  const ground = [], dyn = [];
  for (let i = 0; i < 9; i++) ground.push({ x: 70 + i * 40, y: 390 });
  for (let i = 0; i < 8; i++) dyn.push({ x: 150 + i * 34, y: 300, ph: i * 0.5 });
  ground.forEach((p) => S("ellipse", { cx: p.x, cy: p.y, rx: 12, ry: 6, fill: C.dim, opacity: 0.8 }, g));
  const blobs = dyn.map((p) => S("ellipse", { cx: p.x, cy: p.y, rx: 14, ry: 9, fill: C.teal, opacity: 0.85 }, g));
  TX(g, 40, 170, "one Gaussian group, deformed every frame:", { fill: C.sub, "font-size": 15 });
  const heads = [
    { t: "phi_x: position", c: C.teal }, { t: "phi_r: rotation", c: C.blue }, { t: "phi_s: scale", c: C.purple }
  ];
  heads.forEach((h, i) => chip(g, 560, 165 + i * 40, 200, 30, h.t, h.c));
  const tt2 = TX(g, 560, 300, "t = 0.00", { fill: C.ink, "font-size": 20, "font-weight": "bold" });
  TX(g, 40, 210, "gray = static (ground), teal = dynamic part", { fill: C.sub, "font-size": 13 });
  return { update: (tt) => {
    const w = 2 * Math.PI * tt * 0.3;
    dyn.forEach((p, i) => {
      const b = blobs[i];
      b.setAttribute("cx", String(p.x + 18 * Math.sin(w + p.ph)));
      b.setAttribute("cy", String(p.y - 14 * Math.sin(w * 0.7 + p.ph)));
      b.setAttribute("rx", String(14 + 5 * Math.sin(w + p.ph)));
      b.setAttribute("ry", String(9 - 3 * Math.sin(w + p.ph)));
      b.setAttribute("transform", `rotate(${30 * Math.sin(w + p.ph)} ${p.x} ${p.y})`);
    });
    tt2.textContent = "t = " + ((tt * 0.3) % 1).toFixed(2);
  } };
});

// ---- Scene 6: results ----
step("Fastest and sharpest on three suites", "82 FPS synthetic - 40x faster than V4D at better PSNR", (g) => {
  TX(g, 40, 160, "D-NeRF 800x800: PSNR (dB) / FPS", { fill: C.sub, "font-size": 14 });
  const data = [
    { n: "3D-GS", psnr: 23.19, fps: 170 }, { n: "HexPlane", psnr: 31.04, fps: 2.5 },
    { n: "V4D", psnr: 33.72, fps: 2.08 }, { n: "4D-GS", psnr: 34.05, fps: 82 }
  ];
  const anim = [];
  data.forEach((d, i) => {
    const y = 175 + i * 48;
    TX(g, 40, y + 14, d.n, { fill: C.ink, "font-size": 14 });
    const b1 = S("rect", { x: 150, y: y, width: 0, height: 18, rx: 4, fill: d.n === "4D-GS" ? C.teal : C.blue }, g);
    const b2 = S("rect", { x: 150, y: y + 22, width: 0, height: 12, rx: 3, fill: d.n === "4D-GS" ? C.orange : C.dim }, g);
    const v1 = TX(g, 155, y + 14, "", { fill: C.ink, "font-size": 12 });
    const v2 = TX(g, 155, y + 32, "", { fill: C.sub, "font-size": 11 });
    anim.push({ b1, b2, v1, v2, d, i });
  });
  TX(g, 560, 160, "Training time (min)", { fill: C.sub, "font-size": 14 });
  const times = [{ n: "V4D", v: 414 }, { n: "HexPlane", v: 11.5 }, { n: "4D-GS", v: 8 }];
  const trows = times.map((d, i) => {
    const y = 175 + i * 48;
    TX(g, 560, y + 14, d.n, { fill: C.ink, "font-size": 14 });
    const w = clamp(d.v / 420 * 260, 6, 260);
    const b = S("rect", { x: 660, y: y, width: 0, height: 22, rx: 4, fill: d.n === "4D-GS" ? C.teal : C.purple }, g);
    const v = TX(g, 665, y + 15, "", { fill: C.ink, "font-size": 12 });
    return { b, v, d, w, i };
  });
  chip(g, 560, 320, 290, 26, "82 FPS  |  18 MB  |  8 min train", C.teal);
  return { update: (tt) => {
    anim.forEach((a) => {
      const gr = ease(clamp((tt - a.i * 0.2) * 1.4, 0, 1));
      a.b1.setAttribute("width", String(gr * a.d.psnr / 36 * 280));
      a.b2.setAttribute("width", String(gr * clamp(a.d.fps / 170 * 280, 4, 280)));
      a.v1.setAttribute("x", String(155 + gr * a.d.psnr / 36 * 280));
      a.v1.textContent = a.d.psnr.toFixed(2);
      a.v2.setAttribute("x", String(155 + gr * clamp(a.d.fps / 170 * 280, 4, 280)));
      a.v2.textContent = a.d.fps + " FPS";
    });
    trows.forEach((r) => {
      const gr = ease(clamp((tt - r.i * 0.2 - 0.1) * 1.4, 0, 1));
      r.b.setAttribute("width", String(gr * r.w));
      r.v.setAttribute("x", String(665 + gr * r.w));
      r.v.textContent = r.d.v >= 60 ? (r.d.v / 60).toFixed(1) + " h" : r.d.v + " m";
    });
  } };
});
function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "4D Gaussian Splatting for Real-Time Dynamic Scene Rendering", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Deform static 3D Gaussians per frame with six planes and a three-head MLP: 82 FPS.", { "font-size": 16, fill: C.sub });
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

