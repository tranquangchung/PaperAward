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

// ---------- Scene 1: the data platform ----------
step("Two RGBD cameras film a human hand manipulating objects; the sim mirrors the robot.", "Section 4", function (g) {
  var cam1 = box(g, 60, 150, 150, 56, "Cam 1\ntop-front RGBD", C.blue, 13);
  var cam2 = box(g, 60, 230, 150, 56, "Cam 2\ntop-left RGBD", C.blue, 13);
  var vid = box(g, 300, 185, 170, 64, "RGBD video\n~30 Hz", C.teal, 14);
  var ar1 = arrow(g, 214, 178, 296, 205, C.sub);
  var ar2 = arrow(g, 214, 258, 296, 230, C.sub);
  var demo = box(g, 100, 350, 220, 70, "Human hand + YCB object\none hand, tabletop tasks", C.orange, 13);
  var sim = box(g, 560, 340, 250, 90, "MuJoCo + Adroit Hand\n30 DoF = 24 revolute\n+ 1 free joint", C.blue, 13);
  var ar3 = arrow(g, 324, 385, 556, 385, C.sub);
  var tk = TX(g, 560, 160, "Tasks:  Relocate · Pour · Place Inside", { "opacity": 0, "font-size": 16, fill: C.ink });
  var tk2 = TX(g, 560, 190, "Policies evaluated in simulation", { "opacity": 0, "font-size": 14, fill: C.sub });
  var st = TX(g, 60, 462, "Two RealSense D435 cameras on a 35 in³ frame · ~100 demos per hour · no teleoperation", { "opacity": 0, "font-size": 14, fill: C.sub });
  return {
    update: function (e) {
      show([cam1, cam2], ph(e, 0.0, 0.14));
      show(ar1, ph(e, 0.12, 0.24));
      show(ar2, ph(e, 0.16, 0.28));
      show(vid, ph(e, 0.24, 0.38));
      show(demo, ph(e, 0.42, 0.56));
      show(ar3, ph(e, 0.54, 0.66));
      show(sim, ph(e, 0.6, 0.76));
      show([tk, tk2], ph(e, 0.74, 0.88));
      show(st, ph(e, 0.86, 1.0));
    }
  };
});

// ---------- Scene 2: hand pose fitting (Eq. 1) ----------
step("Per frame, a MANO hand model is fitted to both images; 2 cameras + post-processing win.", "Eq. 1 · Table 3", function (g) {
  var camA = box(g, 60, 140, 130, 50, "Cam 1\nimage + depth", C.blue, 12.5);
  var camB = box(g, 60, 215, 130, 50, "Cam 2\nimage + depth", C.blue, 12.5);
  var mano = box(g, 280, 155, 190, 74, "MANO model fit\nEq. 1, per frame", C.teal, 14);
  var ar1 = arrow(g, 194, 165, 276, 182, C.sub);
  var ar2 = arrow(g, 194, 240, 276, 205, C.sub);
  var out = box(g, 560, 165, 180, 60, "3D hand joints\nper frame", C.orange, 13);
  var ar3 = arrow(g, 474, 192, 556, 192, C.sub);
  var p1 = TX(g, 280, 268, "Reprojection error + depth residual,  λ = 0.001", { "opacity": 0, "font-size": 14, fill: C.sub });
  var p2 = TX(g, 280, 296, "Depth fills in what a single view cannot see", { "opacity": 0, "font-size": 14, fill: C.sub });
  var tt = TX(g, 590, 140, "Relocate success (Table 3)", { "opacity": 0, "font-size": 15, fill: C.ink });
  var b1 = bar(g, 600, 430, 80, C.dim, 66.7, 100, 210, "66.7");
  var b2 = bar(g, 730, 430, 80, C.teal, 93.3, 100, 210, "93.3");
  var l1 = TX(g, 596, 456, "1 camera", { "opacity": 0, "font-size": 13, fill: C.sub });
  var l2 = TX(g, 722, 456, "2 cam + post", { "opacity": 0, "font-size": 13, fill: C.sub });
  var mp = TX(g, 60, 380, "MPJPE on DexYCB:   41.7 mm → 32.5 mm", { "opacity": 0, "font-size": 15, fill: C.teal });
  return {
    update: function (e) {
      show([camA, camB], ph(e, 0.0, 0.12));
      show([ar1, ar2], ph(e, 0.1, 0.22));
      show(mano, ph(e, 0.18, 0.32));
      show([p1, p2], ph(e, 0.3, 0.44));
      show(ar3, ph(e, 0.4, 0.5));
      show(out, ph(e, 0.46, 0.58));
      show(mp, ph(e, 0.52, 0.64));
      show(tt, ph(e, 0.58, 0.7));
      show([b1.rect, b2.rect, b1.val, b2.val], ph(e, 0.64, 0.76));
      show([l1, l2], ph(e, 0.72, 0.84));
      b1.set(ph(e, 0.68, 0.92));
      b2.set(ph(e, 0.68, 0.92));
    }
  };
});
// ---------- Scene 3: task-space retargeting (Eq. 2) ----------
step("Matching 10 task-space vectors transfers a 45-DoF human pose onto a 30-DoF robot hand.", "Eq. 2", function (g) {
  var hu = box(g, 80, 140, 210, 84, "Human hand (MANO)\n45 DoF = 15 ball joints × 3", C.orange, 13);
  var ro = box(g, 670, 140, 210, 84, "Adroit robot hand\n30 DoF", C.blue, 13.5);
  var mid = TX(g, 380, 148, "Match 10 TSVs", { "opacity": 0, "font-size": 15, fill: C.teal, "font-weight": 700 });
  var ar1 = arrow(g, 294, 175, 666, 175, C.teal);
  var ar2 = arrow(g, 666, 205, 294, 205, C.teal);
  var bad = box(g, 80, 290, 370, 92, "Fingertip-only mapping:\nfingers over-extend and\npunch through the object", C.red, 13);
  var good = box(g, 510, 290, 370, 92, "Ours: add palm → middle-phalanx\nTSVs, keep finger bends,\nL2 term keeps motion smooth", C.teal, 13);
  var n1 = TX(g, 80, 420, "Solved per frame with SLSQP (NLopt),  α = 8e-3", { "opacity": 0, "font-size": 14, fill: C.sub });
  var n2 = TX(g, 80, 448, "Warm-started from the previous frame's solution; human TSVs low-pass filtered first", { "opacity": 0, "font-size": 14, fill: C.sub });
  return {
    update: function (e) {
      show([hu, ro], ph(e, 0.0, 0.14));
      show(mid, ph(e, 0.12, 0.24));
      show([ar1, ar2], ph(e, 0.18, 0.32));
      show(bad, ph(e, 0.36, 0.5));
      show(good, ph(e, 0.5, 0.64));
      show(n1, ph(e, 0.68, 0.8));
      show(n2, ph(e, 0.78, 0.92));
    }
  };
});

// ---------- Scene 4: poses to actions, then imitation learning ----------
step("Minimum-jerk + inverse dynamics turn retargeted poses into 120 Hz demo actions for TRPO-based IL.", "Sections 5–7", function (g) {
  var b1 = box(g, 55, 140, 175, 64, "Joint angles q(t)\nfrom retargeting", C.blue, 13);
  var b2 = box(g, 290, 140, 175, 64, "Minimum-jerk fit\nanchored at q(0)", C.teal, 13);
  var b3 = box(g, 525, 140, 185, 64, "Inverse dynamics\n→ torques", C.teal, 13);
  var b4 = box(g, 770, 140, 135, 64, "Resample\nat 120 Hz", C.orange, 13);
  var a1 = arrow(g, 234, 172, 286, 172, C.sub);
  var a2 = arrow(g, 469, 172, 521, 172, C.sub);
  var a3 = arrow(g, 714, 172, 766, 172, C.sub);
  var t0 = TX(g, 55, 236, "Video ≈ 30 Hz, simulation 120 Hz — q(t) is resampled at the sim rate", { "opacity": 0, "font-size": 14, fill: C.sub });
  var main = box(g, 55, 280, 850, 56, "Imitation learning on a TRPO backbone — demos augment the RL objective", C.dim, 14);
  var m1 = box(g, 55, 380, 270, 78, "SOIL\nonline inverse-dynamics\nestimator", C.blue, 13);
  var m2 = box(g, 345, 380, 270, 78, "GAIL+\nadversarial, state-only\ndiscriminator", C.blue, 13);
  var m3 = box(g, 635, 380, 270, 78, "DAPG\ndemo-augmented policy\ngroup + analytic inv. dyn.", C.teal, 13);
  var v1 = arrow(g, 190, 340, 190, 376, C.sub);
  var v2 = arrow(g, 480, 340, 480, 376, C.sub);
  var v3 = arrow(g, 770, 340, 770, 376, C.sub);
  return {
    update: function (e) {
      show([b1, b2, b3, b4], ph(e, 0.0, 0.2));
      show([a1, a2, a3], ph(e, 0.14, 0.3));
      show(t0, ph(e, 0.26, 0.4));
      show(main, ph(e, 0.42, 0.56));
      show([v1, v2, v3], ph(e, 0.54, 0.66));
      show([m1, m2, m3], ph(e, 0.62, 0.85));
    }
  };
});

// ---------- Scene 5: headline results (Table 1) ----------
step("DAPG solves Relocate on 4 of 5 objects and pours 27% of particles vs RL's 1%.", "Table 1 · Fig. 7b", function (g) {
  var tt = TX(g, 60, 128, "Relocate success rate — DAPG (Table 1)", { "opacity": 0, "font-size": 17, fill: C.ink, "font-weight": 700 });
  var vals = [0.93, 0.0, 1.0, 1.0, 1.0];
  var names = ["Mustard", "Sugar Box", "Tomato Can", "Clamp", "Mug"];
  var bars = [], lbls = [];
  for (var i = 0; i < 5; i++) {
    bars.push(bar(g, 160 + i * 150, 420, 78, i === 1 ? C.red : C.teal, vals[i], 1.0, 220, vals[i].toFixed(2)));
    lbls.push(TX(g, 152 + i * 150, 448, names[i], { "opacity": 0, "font-size": 13, fill: C.sub }));
  }
  var rl = TX(g, 60, 160, "RL from scratch:  0.06 · 0.00 · 0.67 · 0.51 · 0.49", { "opacity": 0, "font-size": 14, fill: C.sub });
  var pour = TX(g, 60, 186, "Pour:  DAPG 27.2% of particles  vs  RL 1.3%   (Fig. 7b)", { "opacity": 0, "font-size": 14, fill: C.sub });
  var note = TX(g, 60, 476, "100 trials per object · Sugar Box stays at 0.00 — tall, thin, hard to re-grasp", { "opacity": 0, "font-size": 13.5, fill: C.dim });
  return {
    update: function (e) {
      show(tt, ph(e, 0.0, 0.12));
      show(rl, ph(e, 0.08, 0.2));
      show(pour, ph(e, 0.16, 0.28));
      var ns = [];
      for (var i = 0; i < 5; i++) ns.push(bars[i].rect);
      show(ns, ph(e, 0.24, 0.36));
      for (var j = 0; j < 5; j++) {
        show(bars[j].val, ph(e, 0.3 + j * 0.04, 0.42 + j * 0.04));
        bars[j].set(ph(e, 0.3 + j * 0.04, 0.62 + j * 0.04));
      }
      show(lbls, ph(e, 0.34, 0.5));
      show(note, ph(e, 0.8, 0.94));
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
    TX(svg, 40, 54, "DexMV: Dexterous Hands from Human Videos", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Vision-only demos + retargeting + imitation learning · ECCV 2021 · Qin et al.", { "font-size": 17, fill: C.sub });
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