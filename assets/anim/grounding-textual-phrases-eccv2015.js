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
  /* ---- scenes: GroundeR ---- */
  function ph(e, a, b) { return clamp((e - a) / (b - a), 0, 1); }

  /* Scene 1: task setup - phrase + unlabeled proposals */
  step("A phrase to ground: 'a man in a blue shirt' among ~100 box proposals, no box labels.", "Task setup", function (g) {
    var bP = box(g, 50, 150, 300, 60, "Phrase\n\"a man in a blue shirt\"", C.teal, 15);
    var fr = S("rect", { x: 420, y: 120, width: 480, height: 300, fill: "#131a22", stroke: C.line, rx: 8, "stroke-width": 1.5, opacity: 0 }, g);
    var props = [];
    var rects = [
      [450, 150, 60, 45], [540, 140, 55, 40], [630, 160, 70, 50], [730, 135, 60, 45],
      [810, 170, 55, 40], [470, 250, 65, 45], [680, 260, 75, 50], [790, 250, 60, 45],
      [500, 340, 70, 45], [640, 350, 60, 40], [760, 340, 65, 50]
    ];
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      props.push(S("rect", { x: r[0], y: r[1], width: r[2], height: r[3], fill: "#1a232e", stroke: C.dim, rx: 2, opacity: 0 }, g));
    }
    var hit = S("rect", { x: 575, y: 235, width: 70, height: 58, fill: "#0e3d33", stroke: C.teal, rx: 2, "stroke-width": 2, opacity: 0 }, g);
    var note = TX(g, 420, 452, "One box is the answer (teal) - but training sees no coordinates", { "font-size": 14, fill: C.sub, opacity: 0 });
    return {
      update: function (e) {
        show(fr, ph(e, 0, 0.12) > 0 ? 1 : 0);
        for (var i = 0; i < props.length; i++) {
          show(props[i], ph(e, 0.08 + i * 0.03, 0.14 + i * 0.03) > 0 ? 1 : 0);
        }
        show(bP, ph(e, 0.3, 0.4) > 0 ? 1 : 0);
        show(hit, ph(e, 0.5, 0.6) > 0 ? 1 : 0);
        show(note, ph(e, 0.65, 0.8) > 0 ? 1 : 0);
      }
    };
  });

  /* Scene 2: encode phrase and proposals */
  step("An LSTM encodes the phrase; a VGG CNN encodes every proposal; a scorer matches them.", "Architecture", function (g) {
    var bP = box(g, 60, 140, 200, 56, "Phrase: \"a man in\na blue shirt\"", C.teal, 13);
    var bL = box(g, 330, 132, 150, 48, "LSTM\nh", C.teal, 14);
    var bR = box(g, 60, 270, 200, 56, "~100 proposals\nr_i", C.blue, 13);
    var bV = box(g, 330, 262, 150, 48, "VGG CNN\nv_i", C.blue, 14);
    var bA = box(g, 580, 200, 200, 70, "ATT scorer\n2-layer MLP\nscores alpha_i", C.orange, 13);
    var a1 = arrow(g, 260, 168, 330, 158, C.teal);
    var a2 = arrow(g, 260, 298, 330, 288, C.blue);
    var a3 = arrow(g, 480, 156, 580, 218, C.teal);
    var a4 = arrow(g, 480, 286, 580, 240, C.blue);
    var note = TX(g, 580, 310, "score every (phrase, proposal) pair", { "font-size": 13.5, fill: C.sub, opacity: 0 });
    return {
      update: function (e) {
        show(bP, ph(e, 0, 0.1) > 0 ? 1 : 0);
        show(bL, ph(e, 0.1, 0.2) > 0 ? 1 : 0);
        show([a1], ph(e, 0.16, 0.26) > 0 ? 1 : 0);
        show(bR, ph(e, 0.28, 0.38) > 0 ? 1 : 0);
        show(bV, ph(e, 0.38, 0.48) > 0 ? 1 : 0);
        show([a2], ph(e, 0.44, 0.54) > 0 ? 1 : 0);
        show(bA, ph(e, 0.56, 0.68) > 0 ? 1 : 0);
        show([a3, a4], ph(e, 0.66, 0.78) > 0 ? 1 : 0);
        show(note, ph(e, 0.8, 0.9) > 0 ? 1 : 0);
      }
    };
  });

  /* Scene 3: reconstruction is the teacher */
  step("Training: attention blends the chosen boxes, a decoder must regenerate the phrase.", "Reconstruction loss", function (g) {
    var bA = box(g, 50, 140, 160, 56, "attention\nweights alpha_i", C.orange, 13);
    var bM = box(g, 260, 140, 180, 56, "blend attended\nfeatures v_att", C.teal, 13);
    var bD = box(g, 490, 140, 170, 56, "decoder LSTM\nregenerates phrase", C.teal, 13);
    var bC = box(g, 710, 140, 200, 56, "compare with input\n-> L_rec", C.red, 13);
    var bL = box(g, 260, 280, 220, 56, "labeled boxes (optional)\n-> L_att", C.blue, 13);
    var bT = box(g, 560, 280, 320, 56, "train together:  L = 200 * L_att + L_rec", C.sub, 14);
    var a1 = arrow(g, 210, 168, 260, 168, C.orange);
    var a2 = arrow(g, 440, 168, 490, 168, C.teal);
    var a3 = arrow(g, 660, 168, 710, 168, C.teal);
    var a4 = arrow(g, 480, 308, 560, 308, C.blue);
    var a5 = arrow(g, 810, 196, 760, 280, C.red);
    var note = TX(g, 50, 240, "wrong box -> wrong phrase -> loss pushes attention to the right one", { "font-size": 14, fill: C.sub, opacity: 0 });
    return {
      update: function (e) {
        show([bA, a1], ph(e, 0, 0.12) > 0 ? 1 : 0);
        show([bM, a2], ph(e, 0.14, 0.26) > 0 ? 1 : 0);
        show([bD, a3], ph(e, 0.28, 0.4) > 0 ? 1 : 0);
        show([bC, a5], ph(e, 0.42, 0.54) > 0 ? 1 : 0);
        show(note, ph(e, 0.56, 0.66) > 0 ? 1 : 0);
        show([bL, a4], ph(e, 0.68, 0.8) > 0 ? 1 : 0);
        show(bT, ph(e, 0.82, 0.92) > 0 ? 1 : 0);
      }
    };
  });

  /* Scene 4: supervision sweep (bars) */
  step("Sweeping label fractions on Flickr 30k Entities, VGG-DET accuracy climbs steadily.", "Table 1", function (g) {
    var title = TX(g, 60, 130, "Accuracy (%) vs fraction of phrases with box labels (Table 1)", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
    var data = [["3.12%", 42.32], ["6.25%", 44.02], ["12.5%", 44.96], ["25%", 45.32], ["50%", 46.65], ["100%", 48.38]];
    var bars = [], labels = [];
    for (var i = 0; i < data.length; i++) {
      bars.push(bar(g, 110 + i * 125, 420, 72, C.teal, data[i][1], 55, 250, String(data[i][1])));
      labels.push(TX(g, 146 + i * 125, 448, data[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var ub = TX(g, 60, 475, "proposal upperbound: 77.90", { "font-size": 13.5, fill: C.dim, opacity: 0 });
    return {
      update: function (e) {
        show(title, ph(e, 0, 0.08) > 0 ? 1 : 0);
        for (var i = 0; i < bars.length; i++) {
          bars[i].set(ph(e, 0.06 + i * 0.1, 0.2 + i * 0.1));
          show([bars[i].rect, bars[i].val], ph(e, 0.06 + i * 0.1, 0.2 + i * 0.1) > 0 ? 1 : 0);
          show(labels[i], ph(e, 0.1 + i * 0.1, 0.22 + i * 0.1) > 0 ? 1 : 0);
        }
        show(ub, ph(e, 0.8, 0.9) > 0 ? 1 : 0);
      }
    };
  });

  /* Scene 5: semi-supervised beats fully supervised */
  step("The surprise: semi-supervised training wins even when every box is labeled.", "Table 1", function (g) {
    var title = TX(g, 60, 128, "Flickr 30k accuracy: full supervision vs semi-supervised at 100% labels", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
    var bSup1 = bar(g, 200, 420, 76, C.blue, 41.56, 55, 250, "41.56");
    var bSem1 = bar(g, 300, 420, 76, C.teal, 42.43, 55, 250, "42.43");
    var bSup2 = bar(g, 590, 420, 76, C.blue, 47.81, 55, 250, "47.81");
    var bSem2 = bar(g, 690, 420, 76, C.teal, 48.38, 55, 250, "48.38");
    var lCls = TX(g, 288, 448, "VGG-CLS", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var lDet = TX(g, 678, 448, "VGG-DET", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var l1 = TX(g, 200, 470, "blue: fully supervised   teal: semi-supervised", { "font-size": 13.5, fill: C.dim, opacity: 0 });
    var all = [bSup1, bSem1, bSup2, bSem2];
    return {
      update: function (e) {
        show(title, ph(e, 0, 0.08) > 0 ? 1 : 0);
        for (var i = 0; i < all.length; i++) {
          all[i].set(ph(e, 0.08 + i * 0.09, 0.24 + i * 0.09));
          show([all[i].rect, all[i].val], ph(e, 0.08 + i * 0.09, 0.24 + i * 0.09) > 0 ? 1 : 0);
        }
        show([lCls, lDet], ph(e, 0.5, 0.6) > 0 ? 1 : 0);
        show(l1, ph(e, 0.62, 0.74) > 0 ? 1 : 0);
      }
    };
  });

  /* Scene 6: headline results */
  step("Headline: GroundeR beats prior state of the art on both benchmarks by wide margins.", "Tables 1 & 3", function (g) {
    var t1 = TX(g, 105, 130, "Flickr 30k (VGG-DET)", { "font-size": 15.5, "font-weight": 700, fill: C.ink, opacity: 0 });
    var t2 = TX(g, 610, 130, "ReferItGame (VGG+SPAT)", { "font-size": 15.5, "font-weight": 700, fill: C.ink, opacity: 0 });
    var d1 = [["SCRC", 27.80, C.dim], ["DSPE", 43.89, C.orange], ["GroundeR", 47.81, C.teal]];
    var d2 = [["SCRC", 17.93, C.dim], ["GroundeR", 28.51, C.teal]];
    var bars = [], labels = [];
    for (var i = 0; i < d1.length; i++) {
      bars.push(bar(g, 110 + i * 120, 400, 80, d1[i][2], d1[i][1], 55, 230, d1[i][1].toFixed(2)));
      labels.push(TX(g, 150 + i * 120, 426, d1[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    for (var j = 0; j < d2.length; j++) {
      bars.push(bar(g, 620 + j * 130, 400, 80, d2[j][2], d2[j][1], 55, 230, d2[j][1].toFixed(2)));
      labels.push(TX(g, 660 + j * 130, 426, d2[j][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var note = TX(g, 250, 470, "+4.5% on Flickr 30k, +10.6% on ReferItGame over previous best", { "font-size": 14.5, "font-weight": 700, fill: C.teal, opacity: 0 });
    return {
      update: function (e) {
        show([t1, t2], ph(e, 0, 0.08) > 0 ? 1 : 0);
        for (var i = 0; i < bars.length; i++) {
          bars[i].set(ph(e, 0.08 + i * 0.1, 0.24 + i * 0.1));
          show([bars[i].rect, bars[i].val], ph(e, 0.08 + i * 0.1, 0.24 + i * 0.1) > 0 ? 1 : 0);
          show(labels[i], ph(e, 0.12 + i * 0.1, 0.26 + i * 0.1) > 0 ? 1 : 0);
        }
        show(note, ph(e, 0.82, 0.92) > 0 ? 1 : 0);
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
    TX(svg, 40, 54, "GroundeR: Grounding by Reconstruction", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Attend to a box, then reconstruct the phrase · ECCV 2015", { "font-size": 17, fill: C.sub });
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