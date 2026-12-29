(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    const t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
  const C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  const STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function rnd(i, phase) { const x = Math.sin(i * 127.1 + phase * 311.7) * 43758.5453; return x - Math.floor(x); }

  let TITLE = "";
  let SUB = "";

  TITLE = "D-NeRF: one canonical scene, a warp per frame";
  SUB = "Pumarola et al. — arXiv 2020 — claimed first end-to-end NeRF for dynamic scenes";

  // ---- Scene 1: the problem --------------------------------------------
  step("The problem: sparse monocular frames — one camera, everything moving",
    "A static NeRF averages all poses into blur; D-NeRF keeps every instant sharp.",
    function (g) {
      var armOff = [-13, -6, 0, 6, 13];
      var frames = [];
      function stick(parent, cx, top, col) {
        S("circle", { cx: cx, cy: top + 18, r: 7, fill: col }, parent);
        S("line", { x1: cx, y1: top + 25, x2: cx, y2: top + 50, stroke: col, "stroke-width": 2 }, parent);
      }
      for (var i = 0; i < 5; i++) {
        var fx = 60 + i * 120, fy = 130;
        var fg = S("g", { opacity: 0 }, g);
        S("rect", { x: fx, y: fy, width: 100, height: 70, rx: 6, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, fg);
        var cx = fx + 50, sy = fy + 30, off = armOff[i];
        stick(fg, cx, fy, C.orange);
        S("line", { x1: cx, y1: sy, x2: cx - 13, y2: sy + off, stroke: C.orange, "stroke-width": 2 }, fg);
        S("line", { x1: cx, y1: sy, x2: cx + 13, y2: sy + off, stroke: C.orange, "stroke-width": 2 }, fg);
        S("line", { x1: cx, y1: fy + 50, x2: cx - 8, y2: fy + 62, stroke: C.orange, "stroke-width": 2 }, fg);
        S("line", { x1: cx, y1: fy + 50, x2: cx + 8, y2: fy + 62, stroke: C.orange, "stroke-width": 2 }, fg);
        TX(fg, cx, fy + 92, "t" + (i + 1), { "text-anchor": "middle", "font-size": 14, fill: C.dim });
        frames.push(fg);
      }
      var ar1 = S("line", { x1: 300, y1: 240, x2: 245, y2: 278, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      var ar2 = S("line", { x1: 600, y1: 240, x2: 700, y2: 278, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      var blurG = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 282, width: 370, height: 180, rx: 10, fill: "#10161d", stroke: C.line }, blurG);
      TX(blurG, 245, 310, "Static NeRF (no time input)", { "text-anchor": "middle", fill: C.red, "font-size": 16 });
      for (var b = 0; b < 7; b++) {
        S("circle", { cx: 140 + rnd(b, 1) * 190, cy: 348 + rnd(b, 2) * 60, r: 24 + rnd(b, 3) * 15, fill: C.grey, opacity: 0.35 }, blurG);
      }
      TX(blurG, 245, 445, "one MLP sees every pose at once → smear", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      var sharpG = S("g", { opacity: 0 }, g);
      S("rect", { x: 530, y: 282, width: 370, height: 180, rx: 10, fill: "#10161d", stroke: C.line }, sharpG);
      TX(sharpG, 715, 310, "D-NeRF: warp, then render", { "text-anchor": "middle", fill: C.teal, "font-size": 16 });
      stick(sharpG, 625, 330, C.teal); stick(sharpG, 715, 330, C.teal); stick(sharpG, 805, 330, C.teal);
      S("line", { x1: 625, y1: 360, x2: 612, y2: 347, stroke: C.teal, "stroke-width": 2 }, sharpG);
      S("line", { x1: 715, y1: 360, x2: 702, y2: 360, stroke: C.teal, "stroke-width": 2 }, sharpG);
      S("line", { x1: 805, y1: 360, x2: 818, y2: 373, stroke: C.teal, "stroke-width": 2 }, sharpG);
      TX(sharpG, 715, 445, "canonical scene + a Δx warp per time", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      return function (t) {
        for (var i = 0; i < 5; i++) frames[i].setAttribute("opacity", ease(clamp(t * 5 - i * 0.55, 0, 1)));
        blurG.setAttribute("opacity", ease(clamp(t * 2.4 - 0.5, 0, 1)));
        sharpG.setAttribute("opacity", ease(clamp(t * 2.4 - 1.2, 0, 1)));
        ar1.setAttribute("opacity", ease(clamp(t * 3 - 0.4, 0, 1)));
        ar2.setAttribute("opacity", ease(clamp(t * 3 - 1.1, 0, 1)));
      };
    });

  // ---- Scene 2: architecture --------------------------------------------
  step("Two networks: Ψt warps to a canonical space, Ψx renders it",
    "Time enters only the deformation net — the canonical net never sees t.",
    function (g) {
      function box(x, y, name, sub1, sub2, col) {
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: 220, height: 96, rx: 12, fill: "#131a22", stroke: col, "stroke-width": 2 }, bg);
        TX(bg, x + 110, y + 34, name, { "text-anchor": "middle", fill: C.ink, "font-size": 21, "font-weight": 700 });
        TX(bg, x + 110, y + 58, sub1, { "text-anchor": "middle", "font-size": 14 });
        TX(bg, x + 110, y + 79, sub2, { "text-anchor": "middle", "font-size": 13, fill: C.dim });
        return bg;
      }
      var b1 = box(240, 160, "Ψt  deformation", "8-layer MLP · ReLU", "input includes t", C.red);
      var b2 = box(240, 330, "Ψx  canonical", "8-layer MLP · ReLU", "NEVER receives t", C.teal);
      var in1 = TX(g, 70, 214, "(x, y, z, t)", { fill: C.ink, "font-size": 18, opacity: 0 });
      var a1 = S("line", { x1: 185, y1: 208, x2: 234, y2: 208, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      var a2 = S("line", { x1: 466, y1: 208, x2: 515, y2: 208, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      var out1 = TX(g, 520, 214, "(Δx, Δy, Δz)", { fill: C.ink, "font-size": 18, opacity: 0 });
      var conn = S("path", { d: "M 570 232 L 570 296 L 125 296 L 125 350", fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var connTx = TX(g, 348, 288, "Δx flows in", { "text-anchor": "middle", "font-size": 13, fill: C.teal, opacity: 0 });
      var in2 = TX(g, 70, 384, "(x + Δx, d)", { fill: C.ink, "font-size": 18, opacity: 0 });
      var a3 = S("line", { x1: 185, y1: 378, x2: 234, y2: 378, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      var a4 = S("line", { x1: 466, y1: 378, x2: 515, y2: 378, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      var out2 = TX(g, 520, 384, "(c, σ)", { fill: C.ink, "font-size": 18, opacity: 0 });
      var out2b = TX(g, 520, 408, "= R, G, B + density", { fill: C.dim, "font-size": 13, opacity: 0 });
      var badge = TX(g, 700, 296, "t → Ψt only", { fill: C.red, "font-size": 15, opacity: 0 });
      return function (t) {
        var p1 = ease(clamp(t * 3, 0, 1));
        b1.setAttribute("opacity", p1); in1.setAttribute("opacity", p1);
        a1.setAttribute("opacity", p1); a2.setAttribute("opacity", p1); out1.setAttribute("opacity", p1);
        var p2 = ease(clamp(t * 3 - 0.9, 0, 1));
        conn.setAttribute("opacity", p2); connTx.setAttribute("opacity", p2);
        var p3 = ease(clamp(t * 3 - 1.7, 0, 1));
        b2.setAttribute("opacity", p3); in2.setAttribute("opacity", p3);
        a3.setAttribute("opacity", p3); a4.setAttribute("opacity", p3);
        out2.setAttribute("opacity", p3); out2b.setAttribute("opacity", p3);
        badge.setAttribute("opacity", ease(clamp(t * 3 - 2.5, 0, 1)));
      };
    });

  // ---- Scene 3: deformation / canonical warp -----------------------------
  step("Every frame is un-warped to one canonical configuration",
    "At t = 0 the deformation is the identity: Ψt(x, 0) = 0 — nothing moves.",
    function (g) {
      var N = 16, defs = [], cans = [], dots = [], ghosts = [], arrows = [], origins = [];
      for (var i = 0; i < N; i++) {
        var a = rnd(i, 7) * Math.PI * 2, r = 16 + rnd(i, 8) * 52;
        cans.push([660 + Math.cos(a) * r * 1.25, 295 + Math.sin(a) * r * 0.8]);
        defs.push([120 + rnd(i, 9) * 250, 200 + rnd(i, 10) * 185]);
      }
      TX(g, 245, 168, "deformed scene (time t)", { "text-anchor": "middle", "font-size": 17, fill: C.red });
      TX(g, 660, 168, "canonical scene (t = 0)", { "text-anchor": "middle", "font-size": 17, fill: C.teal });
      for (var j = 0; j < N; j++) {
        var dx = defs[j][0], dy = defs[j][1], cnx = cans[j][0], cny = cans[j][1];
        arrows.push(S("path", {
          d: "M " + dx + " " + dy + " Q " + ((dx + cnx) / 2) + " " + ((dy + cny) / 2 - 70) + " " + cnx + " " + cny,
          fill: "none", stroke: C.purple, "stroke-width": 1.5, opacity: 0
        }, g));
        ghosts.push(S("circle", { cx: cnx, cy: cny, r: 5, fill: C.teal, opacity: 0 }, g));
        dots.push(S("circle", { cx: dx, cy: dy, r: 5, fill: C.red, opacity: 0 }, g));
        origins.push(S("circle", { cx: dx, cy: dy, r: 5, fill: "none", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      }
      TX(g, 480, 438, "Ψt maps every point back in time:  p = x + Ψt(x, t)", { "text-anchor": "middle", "font-size": 16, fill: C.sub });
      TX(g, 480, 466, "At t = 0:  Δx = 0, so deformed points land exactly on canonical ones.", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      return function (t) {
        var pIn = ease(clamp(t * 4, 0, 1));
        for (var k = 0; k < N; k++) {
          dots[k].setAttribute("opacity", pIn);
          ghosts[k].setAttribute("opacity", ease(clamp(t * 4 - 0.4, 0, 1)) * 0.85);
          arrows[k].setAttribute("opacity", ease(clamp(t * 3 - 0.9 - k * 0.05, 0, 1)) * 0.7);
          origins[k].setAttribute("opacity", ease(clamp(t * 4 - 0.2, 0, 1)) * 0.35);
        }
        var p = ease(clamp((t - 0.45) / 0.45, 0, 1));
        for (var m = 0; m < N; m++) {
          dots[m].setAttribute("cx", defs[m][0] + (cans[m][0] - defs[m][0]) * p);
          dots[m].setAttribute("cy", defs[m][1] + (cans[m][1] - defs[m][1]) * p);
        }
      };
    });

  // ---- Scene 4: ray warping at render time -------------------------------
  step("At render time every ray sample is warped before Ψx answers",
    "p = x + Ψt(x, t): the static canonical net answers at the warped point.",
    function (g) {
      TX(g, 480, 140, "p = x + Ψt(x, t)", { "text-anchor": "middle", "font-size": 20, fill: C.ink });
      var cam = S("g", { opacity: 0 }, g);
      S("polygon", { points: "70,290 108,272 108,348 70,330", fill: C.grey, stroke: C.line }, cam);
      S("rect", { x: 40, y: 296, width: 34, height: 28, rx: 4, fill: C.grey, stroke: C.line }, cam);
      TX(cam, 74, 380, "camera", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      var ray = S("line", { x1: 112, y1: 310, x2: 760, y2: 310, stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var rayTx = TX(g, 770, 315, "ray", { fill: C.blue, "font-size": 14, opacity: 0 });
      var smp = [], wrp = [], war = [], q = [];
      for (var i = 0; i < 5; i++) {
        var sx = 190 + i * 125;
        smp.push(S("circle", { cx: sx, cy: 310, r: 5, fill: C.blue, opacity: 0 }, g));
        war.push(S("line", { x1: sx, y1: 302, x2: sx, y2: 240, stroke: C.purple, "stroke-width": 1.5, opacity: 0 }, g));
        wrp.push(S("circle", { cx: sx, cy: 232, r: 5, fill: C.purple, opacity: 0 }, g));
        q.push(TX(g, sx, 210, "Ψx → (c, σ)", { "text-anchor": "middle", "font-size": 12, fill: C.teal, opacity: 0 }));
        TX(g, sx, 340, "x" + (i + 1), { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      }
      TX(g, 480, 420, "each sample moves to the canonical space, gets color + density,", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      TX(g, 480, 446, "then the answer is handed back to the deformed position.", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      return function (t) {
        cam.setAttribute("opacity", ease(clamp(t * 4, 0, 1)));
        var pr = ease(clamp(t * 3 - 0.3, 0, 1));
        ray.setAttribute("opacity", pr); rayTx.setAttribute("opacity", pr);
        ray.setAttribute("x2", 112 + 648 * pr);
        for (var k = 0; k < 5; k++) {
          var p = ease(clamp(t * 3.2 - 1.0 - k * 0.35, 0, 1));
          smp[k].setAttribute("opacity", p);
          war[k].setAttribute("opacity", p * 0.8);
          wrp[k].setAttribute("opacity", p);
          q[k].setAttribute("opacity", ease(clamp(t * 3.2 - 1.2 - k * 0.35, 0, 1)));
        }
      };
    });

  // ---- Scene 5: alpha compositing ----------------------------------------
  step("Compositing along the ray is NeRF's, unchanged",
    "C(c) = Σᵢ Tᵢ αᵢ cᵢ  with  αᵢ = 1 − exp(−σᵢ δᵢ).",
    function (g) {
      TX(g, 480, 140, "C(c) = Σᵢ Tᵢ αᵢ cᵢ", { "text-anchor": "middle", "font-size": 21, fill: C.ink });
      S("line", { x1: 90, y1: 300, x2: 870, y2: 300, stroke: C.dim, "stroke-width": 2 }, g);
      var al = [0.6, 0.5, 0.8, 0.3, 0.2], T = [1.0, 0.4, 0.2, 0.04, 0.028];
      var cols = [C.teal, C.blue, C.purple, C.orange, C.red];
      var smp = [], lab = [], lab2 = [], seg = [];
      var widths = [272, 98, 78, 26, 26], xs = [110];
      for (var i = 1; i < 5; i++) xs.push(xs[i - 1] + widths[i - 1]);
      for (var k = 0; k < 5; k++) {
        var cx = 150 + k * 150;
        smp.push(S("circle", { cx: cx, cy: 300, r: 6, fill: cols[k], opacity: 0 }, g));
        lab.push(TX(g, cx, 258, "α = " + al[k].toFixed(2), { "text-anchor": "middle", "font-size": 14, fill: cols[k], opacity: 0 }));
        lab2.push(TX(g, cx, 336, "T = " + T[k].toFixed(2), { "text-anchor": "middle", "font-size": 13, fill: C.sub, opacity: 0 }));
        seg.push(S("rect", { x: xs[k], y: 390, width: widths[k], height: 30, rx: 3, fill: cols[k], opacity: 0 }, g));
      }
      TX(g, 90, 378, "contribution to the final pixel  (Σ Tᵢ αᵢ cᵢ ≈ 0.98 — nearly opaque)", { "font-size": 14, fill: C.dim });
      TX(g, 480, 448, "first samples carry almost all the light", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      return function (t) {
        for (var k = 0; k < 5; k++) {
          var p = ease(clamp(t * 3 - 0.3 - k * 0.4, 0, 1));
          smp[k].setAttribute("opacity", p);
          lab[k].setAttribute("opacity", p);
          lab2[k].setAttribute("opacity", ease(clamp(t * 3 - 0.5 - k * 0.4, 0, 1)));
          seg[k].setAttribute("opacity", ease(clamp(t * 3 - 0.4 - k * 0.4, 0, 1)));
        }
      };
    });

  // ---- Scene 6: Table 1 PSNR ----------------------------------------------
  step("Table 1 (PSNR ↑): D-NeRF wins 7 of 8 scenes",
    "Only on Lego does T-NeRF beat D-NeRF (23.82 vs 21.64).",
    function (g) {
      TX(g, 480, 138, "PSNR on held-out views — three of the eight scenes", { "text-anchor": "middle", "font-size": 19, fill: C.ink });
      var legend = [["NeRF", C.grey], ["T-NeRF", C.blue], ["D-NeRF", C.teal]];
      for (var l = 0; l < 3; l++) {
        var lx = 330 + l * 130;
        S("rect", { x: lx, y: 158, width: 16, height: 16, rx: 3, fill: legend[l][1] }, g);
        TX(g, lx + 24, 171, legend[l][0], { "font-size": 14, fill: C.sub });
      }
      S("line", { x1: 80, y1: 445, x2: 900, y2: 445, stroke: C.line, "stroke-width": 2 }, g);
      var data = [["Hell Warrior", [13.52, 23.19, 25.02]], ["Hook", [16.65, 27.21, 29.25]], ["Lego", [20.30, 23.82, 21.64]]];
      var bars = [], vlab = [];
      for (var i = 0; i < 3; i++) {
        var gc = 220 + i * 260, x0 = gc - 76;
        for (var j = 0; j < 3; j++) {
          var v = data[i][1][j];
          bars.push(S("rect", { x: x0 + j * 54, y: 445, width: 44, height: 0, fill: legend[j][1], rx: 2 }, g));
          vlab.push(TX(g, x0 + j * 54 + 22, 445 - v * 8 - 8, v.toFixed(2), { "text-anchor": "middle", "font-size": 13, fill: C.ink, opacity: 0 }));
        }
        TX(g, gc, 472, data[i][0], { "text-anchor": "middle", "font-size": 16, fill: C.sub });
      }
      var warn = TX(g, 740, 205, "T-NeRF wins here", { "text-anchor": "middle", "font-size": 14, fill: C.orange, opacity: 0 });
      return function (t) {
        for (var k = 0; k < 9; k++) {
          var p = ease(clamp(t * 2.6 - (k % 3) * 0.35 - Math.floor(k / 3) * 0.5, 0, 1));
          var v = data[Math.floor(k / 3)][1][k % 3];
          var h = v * 8 * p;
          bars[k].setAttribute("height", h);
          bars[k].setAttribute("y", 445 - h);
          vlab[k].setAttribute("opacity", ease(clamp(p * 1.4 - 0.4, 0, 1)));
        }
        warn.setAttribute("opacity", ease(clamp(t * 3 - 2, 0, 1)));
      };
    });

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { fill: C.ink, "font-size": 33, "font-weight": 800 });
    TX(svg, 40, 84, SUB, { fill: C.sub, "font-size": 17 });
    var g = S("g", {}, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 16 });
    root.appendChild(svg);
    var scenes = STEPS.map(function (st) {
      var sg = S("g", { display: "none" }, g);
      return { root: sg, api: st.build(sg) };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(style);
    var bPrev = document.createElement("button");
    bPrev.textContent = "\u25C0 Prev";
    bPrev.className = "pwa-nav";
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play";
    var bNext = document.createElement("button");
    bNext.textContent = "Next \u25B6";
    bNext.className = "pwa-nav";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:#66737f";
    ctl.appendChild(bPrev);
    ctl.appendChild(bPlay);
    ctl.appendChild(bNext);
    ctl.appendChild(capTx);
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    try {
      var qs = new URLSearchParams(window.location.search);
      var qStep = parseInt(qs.get("step"), 10);
      if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) {
        if (i === idx) scenes[i].root.removeAttribute("display");
        else scenes[i].root.setAttribute("display", "none");
      }
      var st = STEPS[idx];
      scenes[idx].api(clamp(t, 0, 1));
      footerTx.textContent = st.footer;
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); });
    bPlay.addEventListener("click", function () {
      playing = !playing;
      if (playing && t >= 1) t = 0;
      last = null;
      render();
    });
    el.appendChild(root);
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();