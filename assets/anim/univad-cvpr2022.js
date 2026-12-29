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
  /* ---- scenes: UniAD ---- */
  function ph(e, a, b) { return clamp((e - a) / (b - a), 0, 1); }

  step("Camera images lift to a shared BEV feature; tracking, mapping, motion and occupancy queries feed one planner.",
    "UniAD - Planning-oriented Autonomous Driving - CVPR 2022",
    function (g) {
      var bImg = box(g, 30, 240, 110, 64, "Surround view\n6 cameras", C.sub);
      var bBev = box(g, 185, 240, 110, 64, "BEV\nencoder", C.blue);
      var bTf = box(g, 350, 160, 130, 52, "TrackFormer", C.teal);
      var bMf = box(g, 350, 330, 130, 52, "MapFormer", C.teal);
      var bOcc = box(g, 530, 160, 130, 52, "OccFormer", C.orange);
      var bMot = box(g, 530, 330, 130, 52, "MotionFormer", C.teal);
      var bPlan = box(g, 710, 240, 120, 64, "Planner", C.red);
      var bWp = box(g, 862, 240, 68, 64, "Waypoints", C.ink, 11);
      var a1 = arrow(g, 140, 272, 181, 272, C.dim);
      var a2 = arrow(g, 295, 256, 346, 192, C.dim);
      var a3 = arrow(g, 295, 288, 346, 352, C.dim);
      var a4 = arrow(g, 480, 186, 526, 186, C.dim);
      var a5 = arrow(g, 470, 214, 545, 326, C.dim);
      var a6 = arrow(g, 480, 356, 526, 356, C.dim);
      var a7 = arrow(g, 660, 195, 706, 252, C.dim);
      var a8 = arrow(g, 660, 345, 706, 292, C.dim);
      var a9 = arrow(g, 830, 272, 858, 272, C.teal);
      var l1 = TX(g, 360, 140, "online tracking", { "font-size": 12, fill: C.dim, opacity: 0 });
      var l2 = TX(g, 360, 404, "online mapping", { "font-size": 12, fill: C.dim, opacity: 0 });
      var l3 = TX(g, 545, 140, "occupancy", { "font-size": 12, fill: C.orange, opacity: 0 });
      var l4 = TX(g, 545, 404, "motion forecasting", { "font-size": 12, fill: C.dim, opacity: 0 });
      return {
        update: function (e) {
          show([bImg, bBev], ph(e, 0, 0.12) > 0 ? 1 : 0);
          show(a1, ph(e, 0.08, 0.14) > 0 ? 1 : 0);
          show([bTf, bMf, a2, a3, l1, l2], ph(e, 0.14, 0.3) > 0 ? 1 : 0);
          show([bOcc, bMot, a4, a5, a6, l3, l4], ph(e, 0.3, 0.5) > 0 ? 1 : 0);
          show([bPlan, a7, a8], ph(e, 0.5, 0.68) > 0 ? 1 : 0);
          show([bWp, a9], ph(e, 0.68, 0.85) > 0 ? 1 : 0);
        }
      };
    });

  step("Shared matching assignment keeps agent identities consistent across modules.",
    "Task queries as interfaces",
    function (g) {
      var h1 = TX(g, 60, 150, "Separate heads: each module re-detects, IDs drift", { "font-size": 15, "font-weight": 700, fill: C.red, opacity: 0 });
      var frA = [], idsA = ["1", "7", "12", "23"];
      for (var i = 0; i < 4; i++) {
        var ci = S("circle", { cx: 130 + i * 200, cy: 205, r: 20, fill: "none", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
        var ti = TX(g, 130 + i * 200, 211, idsA[i], { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
        frA.push([ci, ti]);
      }
      var ar1 = arrow(g, 170, 205, 300, 205, C.red);
      var h2 = TX(g, 60, 310, "UniAD: one bipartite matching feeds every module", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var frB = [];
      for (var j = 0; j < 4; j++) {
        var cj = S("circle", { cx: 130 + j * 200, cy: 365, r: 20, fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
        var tj = TX(g, 130 + j * 200, 371, "A", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        frB.push([cj, tj]);
      }
      var ar2 = arrow(g, 170, 365, 300, 365, C.teal);
      var note = TX(g, 420, 432, "same agent in tracking, forecasting, occupancy", { "font-size": 13, fill: C.sub, opacity: 0 });
      return {
        update: function (e) {
          show(h1, ph(e, 0, 0.08) > 0 ? 1 : 0);
          show(frA[0], ph(e, 0.05, 0.15) > 0 ? 1 : 0);
          show(frA[1], ph(e, 0.12, 0.22) > 0 ? 1 : 0);
          show(frA[2], ph(e, 0.19, 0.29) > 0 ? 1 : 0);
          show(frA[3], ph(e, 0.26, 0.36) > 0 ? 1 : 0);
          show(ar1, ph(e, 0.36, 0.44) > 0 ? 1 : 0);
          show(h2, ph(e, 0.44, 0.52) > 0 ? 1 : 0);
          show(frB, ph(e, 0.52, 0.72) > 0 ? 1 : 0);
          show(ar2, ph(e, 0.72, 0.8) > 0 ? 1 : 0);
          show(note, ph(e, 0.8, 0.9) > 0 ? 1 : 0);
        }
      };
    });

  function barGroup(g, x0, baseY, maxV, maxH, data) {
    var bars = [], labels = [];
    for (var i = 0; i < data.length; i++) {
      var d = data[i];
      bars.push(bar(g, x0 + i * 90, baseY, 56, d[2], d[1], maxV, maxH));
      labels.push(TX(g, x0 + i * 90 + 28, baseY + 22, d[0], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    return { bars: bars, labels: labels };
  }

  step("Open-loop planning: UniAD beats multi-task ST-P3 and LiDAR-based planners (Table 7).",
    "Avg. L2 1.03 m - Collision 0.31%",
    function (g) {
      var t1 = TX(g, 60, 140, "Average L2 error (m)", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var t2 = TX(g, 540, 140, "Collision rate (%)", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var div = S("line", { x1: 500, y1: 150, x2: 500, y2: 460, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var base1 = S("line", { x1: 70, y1: 430, x2: 470, y2: 430, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var base2 = S("line", { x1: 520, y1: 430, x2: 920, y2: 430, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var dL2 = [["ST-P3", 2.11, C.dim], ["EO", 1.60, C.dim], ["FF", 1.43, C.dim], ["UniAD", 1.03, C.teal]];
      var dCol = [["ST-P3", 0.71, C.dim], ["EO", 0.33, C.dim], ["FF", 0.43, C.dim], ["UniAD", 0.31, C.teal]];
      var G1 = barGroup(g, 82, 430, 2.3, 230, dL2);
      var G2 = barGroup(g, 542, 430, 0.8, 230, dCol);
      var nodes1 = [t1, base1].concat(G1.labels);
      var nodes2 = [t2, div, base2].concat(G2.labels);
      return {
        update: function (e) {
          show(nodes1, ph(e, 0, 0.1) > 0 ? 1 : 0);
          show(nodes2, ph(e, 0.4, 0.5) > 0 ? 1 : 0);
          for (var i = 0; i < 4; i++) {
            G1.bars[i].set(ph(e, 0.08 + i * 0.07, 0.3 + i * 0.07));
            G2.bars[i].set(ph(e, 0.48 + i * 0.07, 0.7 + i * 0.07));
            show([G1.bars[i].rect, G1.bars[i].val], ph(e, 0.08 + i * 0.07, 0.12 + i * 0.07) > 0 ? 1 : 0);
            show([G2.bars[i].rect, G2.bars[i].val], ph(e, 0.48 + i * 0.07, 0.52 + i * 0.07) > 0 ? 1 : 0);
          }
        }
      };
    });

  step("Forecasting: tracking and mapping queries cut minADE by 38.3% vs PnPNet (Table 5).",
    "minADE 0.71 m - 3 s horizon",
    function (g) {
      var t = TX(g, 60, 145, "Motion forecasting on nuScenes: minADE over 3 s (m, lower is better)", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var base = S("line", { x1: 90, y1: 430, x2: 880, y2: 430, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var data = [["UniAD", 0.71, C.teal], ["PnPNet", 1.15, C.dim], ["ViP3D", 2.05, C.dim], ["Const. vel.", 2.13, C.dim]];
      var bs = [];
      for (var i = 0; i < 4; i++) {
        var b = bar(g, 140 + i * 190, 430, 80, data[i][2], data[i][1], 2.4, 240);
        var lb = TX(g, 140 + i * 190 + 40, 454, data[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        bs.push([b, lb]);
      }
      var note = TX(g, 60, 486, "Forecast quality rises when tracking and mapping feed the motion head (Table 2).", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (e) {
          show(t, ph(e, 0, 0.08) > 0 ? 1 : 0);
          show(base, ph(e, 0, 0.08) > 0 ? 1 : 0);
          for (var i = 0; i < 4; i++) {
            bs[i][0].set(ph(e, 0.1 + i * 0.12, 0.35 + i * 0.12));
            show([bs[i][0].rect, bs[i][0].val], ph(e, 0.1 + i * 0.12, 0.14 + i * 0.12) > 0 ? 1 : 0);
            show(bs[i][1], ph(e, 0.1 + i * 0.12, 0.14 + i * 0.12) > 0 ? 1 : 0);
          }
          show(note, ph(e, 0.7, 0.85) > 0 ? 1 : 0);
        }
      };
    });

  step("Headline: -51.2% L2 and -56.3% collision vs ST-P3 - CVPR 2022 Best Paper.",
    "arXiv 2212.10156 - camera-only, nuScenes",
    function (g) {
      function stat(x, y, label, big, col, fs) {
        var bg = box(g, x, y, 400, 120, "", C.line);
        var l = TX(g, x + 200, y + 38, label, { "font-size": 14, fill: C.sub, "text-anchor": "middle", "letter-spacing": 1, opacity: 0 });
        var v = TX(g, x + 200, y + 92, big, { "font-size": fs || 42, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0 });
        return [bg, l, v];
      }
      var s1 = stat(50, 130, "AVG. PLANNING ERROR (L2)", "1.03 m", C.teal);
      var s2 = stat(510, 130, "COLLISION RATE", "0.31%", C.teal);
      var s3 = stat(50, 290, "VS ST-P3 (MULTI-TASK BASELINE)", "-51.2% L2", C.blue);
      var s4 = stat(510, 290, "AWARD", "CVPR 2022 Best Paper", C.orange, 24);
      return {
        update: function (e) {
          show(s1, ph(e, 0, 0.2) > 0 ? 1 : 0);
          show(s2, ph(e, 0.15, 0.35) > 0 ? 1 : 0);
          show(s3, ph(e, 0.3, 0.5) > 0 ? 1 : 0);
          show(s4, ph(e, 0.5, 0.7) > 0 ? 1 : 0);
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
    TX(svg, 40, 54, "Planning-oriented Autonomous Driving", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "UniAD: full-stack driving as one query-based transformer · CVPR 2022", { "font-size": 17, fill: C.sub });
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