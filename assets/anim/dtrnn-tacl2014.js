/* dtrnn-tacl2014.js - DT-RNN / SDT-RNN animation (TACL 2014) */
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
  /* ---------------- Scene 1: two spaces ---------------- */
  step(
    "A sentence and an image start in different spaces - the model must meet in the middle.",
    "Task: find images with a sentence · describe images with a sentence",
    function (g) {
      var sb = box(g, 80, 150, 220, 64, "Sentence", C.blue, 18);
      var sc = box(g, 100, 265, 180, 40, "one 50-d vector", C.blue, 13);
      var ib = box(g, 660, 150, 220, 64, "Image", C.orange, 18);
      var ic = box(g, 660, 265, 220, 40, "4096-d CNN features", C.orange, 13);
      var q = TX(g, 480, 145, "?", { "font-size": 44, "font-weight": 800, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var gap = TX(g, 480, 330, "different spaces", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var a1 = arrow(g, 310, 195, 645, 195, C.teal);
      var l1 = TX(g, 480, 183, "find a photo for a sentence", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var a2 = arrow(g, 645, 235, 315, 235, C.teal);
      var l2 = TX(g, 480, 258, "describe a photo with a sentence", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var d = S("line", { x1: 480, y1: 165, x2: 480, y2: 310, stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "5 6", opacity: 0 }, g);
      return {
        update: function (e) {
          show(sb, e > 0.05 ? 1 : 0); show(sc, e > 0.2 ? 1 : 0);
          show(ib, e > 0.3 ? 1 : 0); show(ic, e > 0.45 ? 1 : 0);
          show(d, e > 0.55 ? 1 : 0); show(q, e > 0.55 ? 1 : 0); show(gap, e > 0.6 ? 1 : 0);
          show(a1, e > 0.75 ? 1 : 0); show(l1, e > 0.75 ? 1 : 0);
          show(a2, e > 0.85 ? 1 : 0); show(l2, e > 0.85 ? 1 : 0);
        }
      };
    }
  );

  /* ---------------- Scene 2: dependency tree ---------------- */
  step(
    "The dependency tree puts the verb at the root, so content words dominate the vector.",
    "Figure 2 · relations: nsubj, dobj, prep, pobj",
    function (g) {
      function node(x, y, w, h, label, col, fs) { return box(g, x, y, w, h, label, col, fs || 14); }
      var root = node(420, 120, 150, 42, "jumps", C.teal, 16);
      var man = node(230, 250, 120, 38, "man", C.blue, 14);
      var bike = node(450, 250, 120, 38, "bike", C.blue, 14);
      var on = node(660, 250, 90, 38, "on", C.blue, 14);
      var beach = node(640, 380, 130, 38, "beach", C.blue, 14);
      var e1 = arrow(g, 290, 248, 460, 165, C.dim);
      var r1 = TX(g, 350, 215, "nsubj", { "font-size": 12, fill: C.sub, opacity: 0 });
      var e2 = arrow(g, 505, 248, 495, 165, C.dim);
      var r2 = TX(g, 515, 212, "dobj", { "font-size": 12, fill: C.sub, opacity: 0 });
      var e3 = arrow(g, 690, 248, 560, 165, C.dim);
      var r3 = TX(g, 650, 212, "prep", { "font-size": 12, fill: C.sub, opacity: 0 });
      var e4 = arrow(g, 705, 378, 705, 291, C.dim);
      var r4 = TX(g, 718, 340, "pobj", { "font-size": 12, fill: C.sub, opacity: 0 });
      var note = TX(g, 80, 452, "Root = the verb · important words rise toward it · word order matters less", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (e) {
          show(beach, e > 0.05 ? 1 : 0); show(on, e > 0.15 ? 1 : 0); show(e4, e > 0.22 ? 1 : 0); show(r4, e > 0.22 ? 1 : 0);
          show(man, e > 0.32 ? 1 : 0); show(bike, e > 0.42 ? 1 : 0);
          show(e1, e > 0.5 ? 1 : 0); show(r1, e > 0.5 ? 1 : 0);
          show(e2, e > 0.58 ? 1 : 0); show(r2, e > 0.58 ? 1 : 0);
          show(e3, e > 0.66 ? 1 : 0); show(r3, e > 0.66 ? 1 : 0);
          show(root, e > 0.76 ? 1 : 0); show(note, e > 0.86 ? 1 : 0);
        }
      };
    }
  );

  /* ---------------- Scene 3: bottom-up merge ---------------- */
  step(
    "Children merge into parents bottom-up, each weighted by its subtree size.",
    "Equation 4 · subtree weighting gained about 6 mean rank on dev",
    function (g) {
      var ride = box(g, 420, 120, 150, 44, "ride (root)", C.teal, 15);
      var studs = box(g, 90, 396, 140, 36, "Students", C.blue, 13);
      var bikes = box(g, 270, 396, 120, 36, "bikes", C.blue, 13);
      var at = box(g, 555, 300, 90, 36, "at", C.blue, 13);
      var night = box(g, 550, 410, 110, 36, "night", C.blue, 13);
      var a1 = arrow(g, 175, 394, 445, 168, C.dim);
      var r1 = TX(g, 270, 290, "nsubj", { "font-size": 12, fill: C.sub, opacity: 0 });
      var a2 = arrow(g, 345, 394, 470, 168, C.dim);
      var r2 = TX(g, 425, 320, "dobj", { "font-size": 12, fill: C.sub, opacity: 0 });
      var a3 = arrow(g, 590, 298, 550, 168, C.dim);
      var r3 = TX(g, 600, 235, "prep", { "font-size": 12, fill: C.sub, opacity: 0 });
      var a4 = arrow(g, 603, 408, 603, 340, C.dim);
      var r4 = TX(g, 615, 375, "pobj", { "font-size": 12, fill: C.sub, opacity: 0 });
      var f1 = TX(g, 80, 462, "h_i = f( ( W_v x_i  +  Σ l(j) W_pos(i,j) h_j ) / l(i) )", { "font-size": 14, fill: C.ink, opacity: 0 });
      var f2 = TX(g, 80, 482, "l(i) = 1 + Σ l(j)  = number of words in the subtree", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      return {
        update: function (e) {
          show(studs, e > 0.05 ? 1 : 0); show(bikes, e > 0.12 ? 1 : 0);
          show(at, e > 0.2 ? 1 : 0); show(night, e > 0.27 ? 1 : 0);
          show(a4, e > 0.34 ? 1 : 0); show(r4, e > 0.34 ? 1 : 0);
          show(a1, e > 0.42 ? 1 : 0); show(r1, e > 0.42 ? 1 : 0);
          show(a2, e > 0.5 ? 1 : 0); show(r2, e > 0.5 ? 1 : 0);
          show(a3, e > 0.58 ? 1 : 0); show(r3, e > 0.58 ? 1 : 0);
          show(ride, e > 0.68 ? 1 : 0);
          show(f1, e > 0.78 ? 1 : 0); show(f2, e > 0.86 ? 1 : 0);
        }
      };
    }
  );

  /* ---------------- Scene 4: positional vs relational ---------------- */
  step(
    "SDT-RNN keys the merge matrix by grammatical relation - 141 of them - not tree position.",
    "Swap position for relation · best mean rank on all three tasks (Table 1)",
    function (g) {
      var lp = box(g, 70, 130, 380, 230, "", C.line, 12);
      var lt = TX(g, 260, 160, "DT-RNN: matrix by position", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var lc = box(g, 100, 190, 130, 36, "left child", C.blue, 12.5);
      var rc = box(g, 290, 190, 130, 36, "right child", C.blue, 12.5);
      var lm = box(g, 145, 290, 230, 40, "W_pos(i,j)", C.dim, 14);
      var la = [arrow(g, 165, 229, 220, 288, C.dim), arrow(g, 355, 229, 315, 288, C.dim)];
      var rp = box(g, 510, 130, 380, 230, "", C.line, 12);
      var rt = TX(g, 700, 160, "SDT-RNN: matrix by relation", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var n1 = box(g, 540, 190, 95, 36, "nsubj", C.teal, 12.5);
      var n2 = box(g, 655, 190, 90, 36, "dobj", C.teal, 12.5);
      var n3 = box(g, 765, 190, 95, 36, "pobj", C.teal, 12.5);
      var rm = box(g, 575, 290, 250, 40, "W_rel(relation) · 141 total", C.teal, 13.5);
      var ra = [arrow(g, 587, 229, 650, 288, C.dim), arrow(g, 700, 229, 700, 288, C.dim), arrow(g, 812, 229, 750, 288, C.dim)];
      var stat = TX(g, 480, 420, "Relation-keyed matrices beat position-keyed ones everywhere", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var stat2 = TX(g, 480, 448, "141 unique relations appear in the corpus", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          show(lp, e > 0.05 ? 1 : 0); show(lt, e > 0.12 ? 1 : 0);
          show(lc, e > 0.2 ? 1 : 0); show(rc, e > 0.26 ? 1 : 0);
          show(lm, e > 0.34 ? 1 : 0); show(la, e > 0.34 ? 1 : 0);
          show(rp, e > 0.45 ? 1 : 0); show(rt, e > 0.52 ? 1 : 0);
          show(n1, e > 0.6 ? 1 : 0); show(n2, e > 0.65 ? 1 : 0); show(n3, e > 0.7 ? 1 : 0);
          show(rm, e > 0.76 ? 1 : 0); show(ra, e > 0.76 ? 1 : 0);
          show(stat, e > 0.85 ? 1 : 0); show(stat2, e > 0.9 ? 1 : 0);
        }
      };
    }
  );

  /* ---------------- Scene 5: two-sided hinge ---------------- */
  step(
    "A two-sided hinge pulls the true pair together within margin 3 and pushes wrong pairs apart.",
    "Equation 5 · max-margin loss, Delta = 3, ridge 0.08",
    function (g) {
      var ln = S("line", { x1: 100, y1: 300, x2: 860, y2: 300, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      var s1 = S("circle", { cx: 520, cy: 300, r: 9, fill: C.teal, opacity: 0 }, g);
      var i1 = S("circle", { cx: 620, cy: 300, r: 9, fill: C.orange, opacity: 0 }, g);
      var t1 = TX(g, 520, 268, "sentence y", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var t2 = TX(g, 620, 335, "image v", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var pa = arrow(g, 545, 292, 598, 292, C.teal);
      var pb = arrow(g, 596, 312, 548, 312, C.teal);
      var br = TX(g, 570, 232, "true pair: within Δ = 3", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var s2 = S("circle", { cx: 180, cy: 300, r: 9, fill: C.red, opacity: 0 }, g);
      var i2 = S("circle", { cx: 790, cy: 300, r: 9, fill: C.red, opacity: 0 }, g);
      var qa = arrow(g, 240, 300, 380, 300, C.red);
      var qb = arrow(g, 730, 300, 590, 300, C.red);
      var br2 = TX(g, 480, 372, "wrong pairs: score gap of at least Δ = 3", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var fr = TX(g, 480, 430, "Only the RNN and the projection W_I train · image model and word vectors stay frozen", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var sq = TX(g, 100, 462, "Squared-error regression instead? Worse for every model (Table 2).", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (e) {
          show(ln, e > 0.05 ? 1 : 0);
          show([s1, i1, t1, t2], e > 0.15 ? 1 : 0);
          show(pa, e > 0.3 ? 1 : 0); show(pb, e > 0.3 ? 1 : 0); show(br, e > 0.35 ? 1 : 0);
          show([s2, i2], e > 0.5 ? 1 : 0);
          show(qa, e > 0.6 ? 1 : 0); show(qb, e > 0.6 ? 1 : 0); show(br2, e > 0.65 ? 1 : 0);
          show(fr, e > 0.8 ? 1 : 0); show(sq, e > 0.9 ? 1 : 0);
        }
      };
    }
  );

  /* ---------------- Scene 6: Table 1 headline ---------------- */
  step(
    "Mean rank of the correct match (lower is better): SDT-RNN wins all three tasks.",
    "Table 1 · sentence similarity (500) · image search (1000) · describing images (500)",
    function (g) {
      var panels = [
        { cx: 170, title: "Sentence similarity", vals: [11.8, 15.8, 18.5, 10.7, 11.1, 10.5] },
        { cx: 480, title: "Image search", vals: [14.6, 16.1, 19.2, 15.9, 13.6, 12.5] },
        { cx: 790, title: "Describing images", vals: [21.1, 23.9, 27.1, 18.0, 19.2, 16.9] }
      ];
      var names = ["BoW", "CT", "RNN", "CCA", "DT", "SDT"];
      var cols = [C.dim, C.dim, C.dim, C.blue, C.blue, C.teal];
      var baseY = 410, maxV = 28, maxH = 200;
      var all = [], titles = [];
      for (var p = 0; p < panels.length; p++) {
        var pn = panels[p];
        var fr2 = box(g, pn.cx - 135, 115, 270, 330, "", C.line, 12);
        var pt = TX(g, pn.cx, 145, pn.title, { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var bl = S("line", { x1: pn.cx - 115, y1: baseY, x2: pn.cx + 115, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
        titles.push(fr2); titles.push(pt); titles.push(bl);
        for (var i = 0; i < 6; i++) {
          var bx = pn.cx - 108 + i * 37;
          var b = bar(g, bx, baseY, 28, cols[i], pn.vals[i], maxV, maxH, pn.vals[i].toFixed(1));
          var lbl = TX(g, bx + 14, baseY + 20, names[i], { "font-size": 10.5, fill: cols[i] === C.dim ? C.sub : cols[i], "text-anchor": "middle", opacity: 0 });
          if (i === 5) { b.val.setAttribute("font-size", 13); }
          all.push({ b: b, lbl: lbl, t0: 0.1 + i * 0.07 + p * 0.05 });
        }
      }
      var note = TX(g, 480, 470, "lower is better ↓ · best score per task highlighted", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          for (var k = 0; k < titles.length; k++) show(titles[k], e > 0.04 ? 1 : 0);
          show(note, e > 0.7 ? 1 : 0);
          for (var m = 0; m < all.length; m++) {
            var it = all[m];
            show(it.lbl, e > it.t0 ? 1 : 0);
            it.b.set(clamp((e - it.t0) / 0.45, 0, 1));
            show(it.b.rect, e > it.t0 ? 1 : 0);
            show(it.b.val, e > it.t0 + 0.3 ? 1 : 0);
          }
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
    TX(svg, 40, 54, "DT-RNN: Sentences Meet Images in One Space", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dependency-tree sentence vectors meet CNN image features · TACL 2014 · Socher et al.", { "font-size": 17, fill: C.sub });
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