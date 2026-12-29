(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", { x: x, y: y }, parent);
    t.textContent = str;
    var a = { fill: C.sub, "font-size": 16 };
    for (var k in (attrs || {})) a[k] = attrs[k];
    for (var k2 in a) t.setAttribute(k2, a[k2]);
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }
  function ph(e, a, b) { return clamp((e - a) / (b - a), 0, 1); }

  /* Scene 1: frozen DINOv3 features */
  step("Images enter a frozen DINOv3 ViT-L; a linear probe on MegaDepth already prefers DINOv3.",
    "Table 1: frozen-backbone probe · EPE lower is better, robustness = matches under 32 px",
    function (g) {
      var bA = box(g, 90, 150, 170, 80, "Image A", C.blue, 14);
      var bB = box(g, 90, 270, 170, 80, "Image B", C.blue, 14);
      var bD = box(g, 400, 185, 230, 120, "DINOv3 ViT-L\nfrozen - no updates", C.teal, 14);
      var bF = box(g, 740, 205, 160, 90, "Patch features\nfor both images", C.ink, 12.5);
      var a1 = arrow(g, 262, 192, 396, 225);
      var a2 = arrow(g, 262, 308, 396, 275);
      var a3 = arrow(g, 632, 248, 736, 250);
      var lab = TX(g, 90, 396, "Linear probe on the same frozen backbones (Table 1)", { fill: C.dim, "font-size": 14, opacity: 0 });
      var s1 = box(g, 90, 412, 340, 58, "DINOv2:  EPE 27.1  ·  robust 77.0%", C.dim, 13);
      var s2 = box(g, 510, 412, 340, 58, "DINOv3:  EPE 19.0  ·  robust 86.4%", C.teal, 13);
      return {
        update: function (e) {
          show([bA, bB], ph(e, 0, 0.2));
          show(a1, ph(e, 0.1, 0.3)); show(a2, ph(e, 0.15, 0.35));
          show(bD, ph(e, 0.25, 0.5));
          show(a3, ph(e, 0.45, 0.6)); show(bF, ph(e, 0.55, 0.75));
          show([lab, s1], ph(e, 0.65, 0.85));
          show(s2, ph(e, 0.8, 1));
        }
      };
    });

  /* Scene 2: coarse matcher */
  step("A multi-view transformer over frozen features reads both images at once, then DPT heads emit a coarse stride-4 warp.",
    "Sections 3.1-3.2: coarse matcher · warp at stride 4, no keypoints",
    function (g) {
      var b1 = box(g, 80, 200, 190, 110, "Frozen DINOv3\npatch features", C.blue, 13.5);
      var b2 = box(g, 350, 180, 270, 150, "Multi-view transformer\nframe-wise + global attention\nRoPE inside frames only", C.teal, 13);
      var b3 = box(g, 710, 200, 190, 110, "DPT heads\nwarp + confidence\nstride 4", C.orange, 13);
      var a1 = arrow(g, 272, 255, 346, 255);
      var a2 = arrow(g, 622, 255, 706, 255);
      var l1 = TX(g, 80, 400, "Attention mixes information across views, so the coarse warp sees", { fill: C.sub, "font-size": 15, opacity: 0 });
      var l2 = TX(g, 80, 424, "context from the whole scene - a dense, detector-free starting point.", { fill: C.sub, "font-size": 15, opacity: 0 });
      return {
        update: function (e) {
          show(b1, ph(e, 0, 0.25));
          show(a1, ph(e, 0.2, 0.4));
          show(b2, ph(e, 0.3, 0.6));
          show(a2, ph(e, 0.55, 0.7));
          show(b3, ph(e, 0.6, 0.85));
          show([l1, l2], ph(e, 0.75, 1));
        }
      };
    });

  /* Scene 3: refiner cascade + throughput */
  step("Three light CNN refiners walk the warp from stride 4 to sub-pixel, accelerated by a custom CUDA correlation kernel.",
    "Table 8: throughput on H200, 640x640 input",
    function (g) {
      var r1 = box(g, 110, 140, 150, 70, "Refiner\nstride 4", C.teal, 13);
      var r2 = box(g, 340, 140, 150, 70, "Refiner\nstride 2", C.teal, 13);
      var r3 = box(g, 570, 140, 170, 70, "Refiner stride 1\nsub-pixel", C.teal, 13);
      var a1 = arrow(g, 262, 175, 336, 175);
      var a2 = arrow(g, 492, 175, 566, 175);
      var note = TX(g, 110, 248, "Custom CUDA wide-correlation kernel keeps all three refiners cheap.", { fill: C.sub, "font-size": 15, opacity: 0 });
      var ttl = TX(g, 110, 300, "Throughput: image pairs per second, higher is better (Table 8)", { fill: C.dim, "font-size": 14, opacity: 0 });
      var bR = bar(g, 260, 440, 90, C.red, 18.5, 45, 120, "18.5");
      var bV = bar(g, 450, 440, 90, C.teal, 30.9, 45, 120, "30.9");
      var bU = bar(g, 640, 440, 90, C.blue, 43.0, 45, 120, "43.0");
      var lR = TX(g, 305, 464, "RoMa", { fill: C.sub, "font-size": 13, "text-anchor": "middle", opacity: 0 });
      var lV = TX(g, 495, 464, "RoMa v2", { fill: C.sub, "font-size": 13, "text-anchor": "middle", opacity: 0 });
      var lU = TX(g, 685, 464, "UFM", { fill: C.sub, "font-size": 13, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          show([r1, a1], ph(e, 0, 0.2));
          show(r2, ph(e, 0.15, 0.35)); show(a2, ph(e, 0.3, 0.45));
          show(r3, ph(e, 0.4, 0.6));
          show(note, ph(e, 0.55, 0.7));
          show([ttl, lR, lV, lU], ph(e, 0.6, 0.75));
          show([bR.rect, bR.val], ph(e, 0.65, 0.8)); bR.set(ph(e, 0.65, 0.9));
          show([bV.rect, bV.val], ph(e, 0.7, 0.85)); bV.set(ph(e, 0.7, 0.95));
          show([bU.rect, bU.val], ph(e, 0.75, 0.9)); bU.set(ph(e, 0.75, 1));
        }
      };
    });

  /* Scene 4: per-pixel precision */
  step("A precision head outputs a full 2x2 error matrix per pixel, so solvers can weight each match by its true uncertainty.",
    "Section 4.8 and Table 12: covariance-aware weighting on Hypersim",
    function (g) {
      var b1 = box(g, 90, 170, 210, 90, "Refiner residual\nr at every pixel", C.blue, 13.5);
      var b2 = box(g, 390, 160, 240, 110, "Precision head\nfull 2x2 matrix per pixel\n(Cholesky-trained)", C.teal, 13);
      var a1 = arrow(g, 302, 215, 386, 215);
      var el = S("ellipse", { cx: 780, cy: 215, rx: 72, ry: 26, fill: "none", stroke: C.orange, "stroke-width": 2.5, transform: "rotate(-18 780 215)", opacity: 0 }, g);
      var el2 = S("ellipse", { cx: 780, cy: 215, rx: 34, ry: 11, fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4", transform: "rotate(-18 780 215)", opacity: 0 }, g);
      var a2 = arrow(g, 632, 215, 700, 215);
      var elab = TX(g, 780, 288, "Learned error shape:\nanisotropic, not one score", { fill: C.sub, "font-size": 13, "text-anchor": "middle", opacity: 0 });
      var lab = TX(g, 90, 356, "Pose AUC@1 on Hypersim with weighted RANSAC (Table 12)", { fill: C.dim, "font-size": 14, opacity: 0 });
      var s1 = box(g, 90, 372, 330, 52, "Without covariance:  54.9", C.dim, 13.5);
      var ar = arrow(g, 424, 398, 508, 398, C.teal);
      var s2 = box(g, 512, 372, 350, 52, "With covariance:  75.8", C.teal, 13.5);
      return {
        update: function (e) {
          show(b1, ph(e, 0, 0.2));
          show(a1, ph(e, 0.15, 0.3));
          show(b2, ph(e, 0.25, 0.5));
          show([a2, el, el2], ph(e, 0.45, 0.65));
          show(elab, ph(e, 0.6, 0.75));
          show([lab, s1], ph(e, 0.65, 0.8));
          show(ar, ph(e, 0.78, 0.9));
          show(s2, ph(e, 0.85, 1));
        }
      };
    });

  /* Scene 5: headline result */
  step("Headline: RoMa v2 sets a new state of the art on Map-free localization - and gets there 1.7x faster than RoMa.",
    "Table 5: Map-free visual localization · Precision and AUC, higher is better",
    function (g) {
      var ttl = TX(g, 90, 132, "Map-free visual localization: RoMa vs RoMa v2 (Table 5)", { fill: C.ink, "font-size": 19, "font-weight": 700, opacity: 0 });
      var leg = TX(g, 90, 162, "Red = RoMa    Teal = RoMa v2", { fill: C.sub, "font-size": 13, opacity: 0 });
      var pR = bar(g, 230, 430, 80, C.red, 59.7, 100, 210, "59.7");
      var pV = bar(g, 330, 430, 80, C.teal, 73.3, 100, 210, "73.3");
      var aR = bar(g, 580, 430, 80, C.red, 84.4, 100, 210, "84.4");
      var aV = bar(g, 680, 430, 80, C.teal, 89.6, 100, 210, "89.6");
      var g1 = TX(g, 320, 456, "Precision", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      var g2 = TX(g, 670, 456, "AUC", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      var fn = TX(g, 90, 484, "InLoc recall triplets also improve: DUC1 up to 67.7 / 84.3 / 94.4 (Table 5)", { fill: C.dim, "font-size": 12.5, opacity: 0 });
      return {
        update: function (e) {
          show([ttl, leg], ph(e, 0, 0.15));
          show([pR.rect, pR.val], ph(e, 0.15, 0.3)); pR.set(ph(e, 0.15, 0.5));
          show([pV.rect, pV.val], ph(e, 0.3, 0.45)); pV.set(ph(e, 0.3, 0.65));
          show(g1, ph(e, 0.4, 0.55));
          show([aR.rect, aR.val], ph(e, 0.5, 0.65)); aR.set(ph(e, 0.5, 0.8));
          show([aV.rect, aV.val], ph(e, 0.65, 0.8)); aV.set(ph(e, 0.65, 0.95));
          show(g2, ph(e, 0.75, 0.9));
          show(fn, ph(e, 0.85, 1));
        }
      };
    });
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "RoMa v2: Harder Better Faster Denser Feature Matching", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "DINOv3 features, fast refiners, pixel-wise error covariance · ECCV 2026 · Edstedt et al.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

    window.PaperAnim = { mount: mount };
})();
