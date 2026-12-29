/* TransD (ACL 2015) — animated explainer.
   Derived from the dynamic-mapping engine; test with:
   <script src="assets/anim/dynamic-mapping-matrix-acl2015.js"></script> */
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

  /* ---------- Scene 1: one entity, many roles ---------- */
  step(
    "TransE scores every triple as h + r ≈ t in one shared space. But 'Jolie' is a mother, a spouse, and an actress at once — a single translation cannot satisfy all three roles.",
    "TransE: one shared space, one translation — entities wear many roles",
    function (g) {
      var jb = box(g, 70, 235, 190, 64, "Angelina Jolie\n(entity h)", C.teal, 14);
      var maddox = box(g, 690, 130, 200, 54, "Maddox\n(son)", C.blue, 13);
      var brad = box(g, 690, 245, 200, 54, "Brad Pitt\n(husband)", C.blue, 13);
      var male = box(g, 690, 360, 200, 54, "Maleficent\n(film)", C.blue, 13);
      var a1 = arrow(g, 262, 250, 686, 158, C.dim);
      var a2 = arrow(g, 262, 267, 686, 272, C.dim);
      var a3 = arrow(g, 262, 285, 686, 386, C.dim);
      var l1 = TX(g, 430, 180, "has_child", { "font-size": 13, fill: C.sub });
      var l2 = TX(g, 430, 258, "married_to", { "font-size": 13, fill: C.sub });
      var l3 = TX(g, 430, 352, "film", { "font-size": 13, fill: C.sub });
      var warn = box(g, 330, 415, 300, 46, "one translation r must fit\nall three — it cannot", C.red, 13);
      var parts = [jb, maddox, brad, male, a1, a2, a3, [l1], [l2], [l3], warn];
      return {
        update: function (e) {
          var s1 = clamp(e / 0.25, 0, 1); show(jb, s1);
          var s2 = clamp((e - 0.2) / 0.2, 0, 1);
          show(a1, s2); show(maddox, s2); show([l1], s2);
          var s3 = clamp((e - 0.4) / 0.2, 0, 1);
          show(a2, s3); show(brad, s3); show([l2], s3);
          var s4 = clamp((e - 0.6) / 0.2, 0, 1);
          show(a3, s4); show(male, s4); show([l3], s4);
          show(warn, clamp((e - 0.82) / 0.18, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 2: static vs dynamic mapping ---------- */
  step(
    "TransH gives each relation a translation plane; TransR adds one projection matrix per relation — but it is static, so Jolie is transformed identically under every relation. TransD rebuilds the matrix for every triplet.",
    "Static matrices transform every entity identically — TransD makes it per-triplet",
    function (g) {
      var cols = [
        { x: 40, name: "TransH (2014)", col: C.blue, lines: ["one plane per relation", "h translated on the plane,", "r acts inside it"] },
        { x: 350, name: "TransR (2015)", col: C.blue, lines: ["one static matrix M_r", "per relation — fixed", "Jolie lands the same", "way under ANY relation"] },
        { x: 660, name: "TransD (this paper)", col: C.teal, lines: ["h, r, t each carry a", "projection vector", "matrix rebuilt per", "triplet: context wins"] }
      ];
      var out = [];
      for (var i = 0; i < cols.length; i++) {
        var c = cols[i];
        var fr = S("rect", { x: c.x, y: 130, width: 260, height: 300, rx: 10, fill: "#10161d", stroke: i === 2 ? C.teal : C.line, "stroke-width": i === 2 ? 2 : 1, opacity: 0 }, g);
        var hd = TX(g, c.x + 130, 168, c.name, { "font-size": 17, "font-weight": 800, fill: c.col, "text-anchor": "middle", opacity: 0 });
        var lns = [];
        for (var j = 0; j < c.lines.length; j++) {
          lns.push(TX(g, c.x + 130, 230 + j * 30, c.lines[j], { "font-size": 14, fill: i === 2 ? C.ink : C.sub, "text-anchor": "middle", opacity: 0 }));
        }
        out.push([fr, hd].concat(lns));
      }
      var badge = TX(g, 790, 470, "dynamic per triplet", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      out.push(badge);
      return {
        update: function (e) {
          for (var i = 0; i < 3; i++) {
            show(out[i], clamp((e - i * 0.22) / 0.25, 0, 1));
          }
          show(badge, clamp((e - 0.75) / 0.25, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 3: the math ---------- */
  step(
    "Each vector carries a meaning part and a projection part. The outer product of the two projection vectors plus the identity forms the mapping matrix; scoring stays a translation in the projected space.",
    "Two projection vectors · outer product + identity · translation score",
    function (g) {
      function vecPair(x, lab, sub) {
        var b1 = box(g, x, 120, 150, 40, lab, C.blue, 14);
        var b2 = box(g, x, 168, 150, 34, sub, C.orange, 12);
        return [b1, b2];
      }
      var ph = vecPair(90, "h  meaning", "h_p  projection");
      var pr = vecPair(405, "r  meaning", "r_p  projection");
      var pt = vecPair(720, "t  meaning", "t_p  projection");
      var m1 = box(g, 150, 250, 250, 44, "M_rh = r_p h_pᵀ + I", C.ink, 15);
      var m2 = box(g, 560, 250, 250, 44, "M_rt = r_p t_pᵀ + I", C.ink, 15);
      var p1 = box(g, 200, 330, 200, 40, "h⊥ = M_rh · h", C.sub, 14);
      var p2 = box(g, 610, 330, 200, 40, "t⊥ = M_rt · t", C.sub, 14);
      var sc = box(g, 280, 415, 400, 50, "score  f_r = −‖h⊥ + r − t⊥‖²", C.teal, 16);
      var w1 = arrow(g, 300, 210, 280, 246, C.dim);
      var w2 = arrow(g, 510, 210, 680, 246, C.dim);
      var w3 = arrow(g, 275, 296, 295, 326, C.dim);
      var w4 = arrow(g, 685, 296, 705, 326, C.dim);
      var w5 = arrow(g, 300, 372, 380, 411, C.dim);
      var w6 = arrow(g, 710, 372, 600, 411, C.dim);
      return {
        update: function (e) {
          show([ph, pr, pt], clamp(e / 0.18, 0, 1));
          show([w1, w2], clamp((e - 0.18) / 0.14, 0, 1));
          show([m1, m2], clamp((e - 0.3) / 0.16, 0, 1));
          show([w3, w4], clamp((e - 0.48) / 0.14, 0, 1));
          show([p1, p2], clamp((e - 0.58) / 0.16, 0, 1));
          show([w5, w6], clamp((e - 0.76) / 0.12, 0, 1));
          show(sc, clamp((e - 0.84) / 0.16, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 4: training + speed ---------- */
  step(
    "Initialize from TransE with identity projections, corrupt triples, and train the margin loss for 1000 rounds — 24 seconds per round on FB15k versus 70 for TransR.",
    "Warm start from TransE — no matrix-vector multiply: 24s vs 70s per round",
    function (g) {
      var st1 = box(g, 60, 130, 380, 50, "1 · init: TransE vectors, identity matrices", C.sub, 13);
      var st2 = box(g, 60, 200, 380, 50, "2 · corrupt: replace h or t  (unif / bern)", C.sub, 13);
      var st3 = box(g, 60, 270, 380, 50, "3 · loss:  Σ [γ + f(bad) − f(good)]₊", C.sub, 13);
      var st4 = box(g, 60, 340, 380, 50, "4 · AdaDelta SGD · 1000 rounds", C.sub, 13);
      var ar1 = arrow(g, 250, 182, 250, 196, C.dim);
      var ar2 = arrow(g, 250, 252, 250, 266, C.dim);
      var ar3 = arrow(g, 250, 322, 250, 336, C.dim);
      var tt = TX(g, 700, 140, "seconds per round on FB15k", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var bR = bar(g, 610, 420, 70, C.red, 70, 80, 240, "70s");
      var bD = bar(g, 720, 420, 70, C.teal, 24, 80, 240, "24s");
      var lbR = TX(g, 645, 442, "TransR", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var lbD = TX(g, 755, 442, "TransD", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var base = S("line", { x1: 570, y1: 420, x2: 830, y2: 420, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      return {
        update: function (e) {
          show(st1, clamp(e / 0.15, 0, 1)); show([ar1], clamp((e - 0.12) / 0.1, 0, 1));
          show(st2, clamp((e - 0.18) / 0.15, 0, 1)); show([ar2], clamp((e - 0.3) / 0.1, 0, 1));
          show(st3, clamp((e - 0.36) / 0.15, 0, 1)); show([ar3], clamp((e - 0.48) / 0.1, 0, 1));
          show(st4, clamp((e - 0.54) / 0.15, 0, 1));
          show([tt, base, lbR, lbD], clamp((e - 0.6) / 0.15, 0, 1));
          var be = clamp((e - 0.68) / 0.3, 0, 1);
          show([bR.rect, bR.val], be); bR.set(be);
          show([bD.rect, bD.val], be); bD.set(be);
        }
      };
    }
  );

  /* ---------- Scene 5: triplet classification ---------- */
  step(
    "Triplet classification accuracy: TransD reaches 86.4% on WN11, 89.1% on FB13 and 88.0% on FB15k — best on FB13 and FB15k, and on WN11 it edges NTN+E even from random init.",
    "Triplet classification accuracy (%) — Table 3",
    function (g) {
      var baseY = 440, maxH = 260, maxV = 100;
      var groups = [
        { cx: 190, lab: "WN11", v1: 86.4, v2: 86.2, b2: "NTN+E" },
        { cx: 480, lab: "FB13", v1: 89.1, v2: 82.5, b2: "TransR" },
        { cx: 770, lab: "FB15k", v1: 88.0, v2: 84.3, b2: "CTransR" }
      ];
      var nodes = [];
      var axis = S("line", { x1: 80, y1: baseY, x2: 890, y2: baseY, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      nodes.push(axis);
      var bars = [];
      for (var i = 0; i < groups.length; i++) {
        var gr = groups[i];
        var b1 = bar(g, gr.cx - 60, baseY, 52, C.teal, gr.v1, maxV, maxH, gr.v1.toFixed(1));
        var b2 = bar(g, gr.cx + 8, baseY, 52, C.blue, gr.v2, maxV, maxH, gr.v2.toFixed(1));
        var lb = TX(g, gr.cx, baseY + 24, gr.lab, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var lb2 = TX(g, gr.cx + 34, baseY + 44, gr.b2, { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        bars.push([b1, b2, lb, lb2]);
        nodes.push(lb, lb2);
      }
      var lgt = TX(g, 425, 130, "TransD", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var sw1 = S("rect", { x: 360, y: 118, width: 14, height: 14, rx: 3, fill: C.teal, opacity: 0 }, g);
      var lgt2 = TX(g, 580, 130, "best baseline", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var sw2 = S("rect", { x: 488, y: 118, width: 14, height: 14, rx: 3, fill: C.blue, opacity: 0 }, g);
      nodes.push(lgt, sw1, lgt2, sw2);
      return {
        update: function (e) {
          show(nodes, clamp(e / 0.2, 0, 1));
          for (var i = 0; i < bars.length; i++) {
            var be = clamp((e - 0.2 - i * 0.18) / 0.3, 0, 1);
            show([bars[i][0].rect, bars[i][0].val], be); bars[i][0].set(be);
            show([bars[i][1].rect, bars[i][1].val], be); bars[i][1].set(be);
          }
        }
      };
    }
  );

  /* ---------- Scene 6: FB15k link prediction ---------- */
  step(
    "FB15k link prediction under filtering: TransD hits 77.3 Hits@10 versus 70.2 for CTransR and 47.1 for TransE — with far fewer multiplications per epoch.",
    "FB15k link prediction, Hits@10 Filter (%) — Table 4",
    function (g) {
      var baseY = 430, maxH = 250, maxV = 85;
      var data = [
        { lab: "Unstr.", v: 6.3, col: C.dim },
        { lab: "TransE", v: 47.1, col: C.blue },
        { lab: "TransH", v: 64.4, col: C.blue },
        { lab: "TransR", v: 68.7, col: C.blue },
        { lab: "CTransR", v: 70.2, col: C.blue },
        { lab: "TransD", v: 77.3, col: C.teal }
      ];
      var tt = TX(g, 480, 130, "Hits@10 (Filter), % — higher is better", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var axis = S("line", { x1: 70, y1: baseY, x2: 900, y2: baseY, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var bars = [];
      for (var i = 0; i < data.length; i++) {
        var x = 95 + i * 135;
        var b = bar(g, x, baseY, 80, data[i].col, data[i].v, maxV, maxH, data[i].v.toFixed(1));
        var lb = TX(g, x + 40, baseY + 24, data[i].lab, { "font-size": 13, fill: data[i].col === C.dim ? C.dim : C.sub, "text-anchor": "middle", opacity: 0 });
        bars.push([b, lb]);
      }
      var head = TX(g, 480, 490, "", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      head.textContent = "+7.1 pts over CTransR — at 24s per round";
      return {
        update: function (e) {
          show([tt, axis], clamp(e / 0.15, 0, 1));
          for (var i = 0; i < bars.length; i++) {
            var be = clamp((e - 0.15 - i * 0.1) / 0.25, 0, 1);
            show([bars[i][0].rect, bars[i][0].val, bars[i][1]], be);
            bars[i][0].set(be);
          }
          show(head, clamp((e - 0.85) / 0.15, 0, 1));
        }
      };
    }
  );

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "TransD · Dynamic Mapping Matrix", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Every triple builds its own projection — and translation scoring still wins", { "font-size": 17, fill: C.sub });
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