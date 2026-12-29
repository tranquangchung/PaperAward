/* PaperAward animation: food101-eccv2014 — RFDC mining pipeline */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg:"#0e1217", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d",
           teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0"};
  var DUR = 2600, HOLD = 500;

  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, o) {
    o = o || {};
    var t = S("text", {x: x, y: y, fill: o.fill || C.ink, "font-size": o.fs || 16,
      "font-weight": o.w || 400, "text-anchor": o.anchor || "start",
      "font-family": "system-ui, sans-serif"}, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  var svg, ctl, style, g, footerTx, indTx, capTx, playing = false, raf = 0, t0 = 0, stepIx = 0;

  function heading(parent, str) {
    TX(parent, 480, 118, str, {fs: 20, w: 700, fill: C.sub, anchor: "middle"});
  }
  function panel(parent, x, y, w, h, title, col) {
    var p = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22",
      stroke: C.line, "stroke-width": 1}, p);
    if (title) TX(p, x + 14, y + 24, title, {fs: 15, w: 700, fill: col || C.teal});
    return p;
  }
  function chip(parent, x, y, w, h, str, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: h / 2, fill: "#1a2330",
      stroke: col || C.line, "stroke-width": 1}, parent);
    TX(parent, x + w / 2, y + h / 2 + 4, str, {fs: 12, anchor: "middle", fill: col || C.sub});
  }
  function hbar(parent, x, y, w, h, frac, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: 3, fill: "#1a2330"}, parent);
    var f = S("rect", {x: x, y: y, width: 0, height: h, rx: 3, fill: col}, parent);
    f._w = w;
    return f;
  }
  function arrow(parent, x1, y1, x2, y2, col) {
    return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim,
      "stroke-width": 2, "marker-end": "url(#pwaArr)"}, parent);
  }

  /* deterministic pseudo-random per index */
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  var CLASS_COL = [C.teal, C.orange, C.blue, C.red];

  /* ---------- Step 1: superpixels + label stamping ---------- */
  function buildSuperpixels(g) {
    heading(g, "One photo → ~30 superpixels, each stamped with the image label");
    var pan = panel(g, 60, 140, 380, 320, "training photo: \u201csushi\u201d", C.teal);
    /* jittered 5x3 grid of blob cells inside panel */
    var cells = [];
    var x0 = 78, y0 = 168, cw = 68, ch = 92;
    for (var r = 0; r < 3; r++) for (var c = 0; c < 5; c++) {
      var i = r * 5 + c;
      var jx = (rnd(i) - 0.5) * 10, jy = (rnd(i + 50) - 0.5) * 10;
      var cell = S("g", {opacity: 0}, pan);
      S("rect", {x: x0 + c * cw + jx, y: y0 + r * ch + jy, width: cw - 6, height: ch - 6,
        rx: 10, fill: CLASS_COL[i % 4], opacity: 0.32,
        stroke: CLASS_COL[i % 4], "stroke-width": 1.5}, cell);
      cells.push(cell);
    }
    var pan2 = panel(g, 520, 140, 380, 320, "what the forest sees", C.orange);
    var rows = [];
    for (var k = 0; k < 6; k++) {
      var row = S("g", {opacity: 0}, pan2);
      var y = 176 + k * 44;
      S("rect", {x: 540, y: y - 16, width: 22, height: 22, rx: 6,
        fill: CLASS_COL[k % 4], opacity: 0.32, stroke: CLASS_COL[k % 4]}, row);
      TX(row, 574, y, "superpixel #" + (k + 1), {fs: 14, fill: C.ink});
      TX(row, 760, y, "label = sushi", {fs: 14, fill: C.teal, w: 700});
      rows.push(row);
    }
    TX(pan2, 540, 438, "no part annotations — the image label is the only supervision", {fs: 13, fill: C.dim});
    return {
      update: function (t) {
        for (var i = 0; i < cells.length; i++)
          cells[i].setAttribute("opacity", ease(seg(t, i / cells.length * 0.6, i / cells.length * 0.6 + 0.25)));
        for (var k = 0; k < rows.length; k++)
          rows[k].setAttribute("opacity", ease(seg(t, 0.5 + k * 0.07, 0.62 + k * 0.07)));
      }
    };
  }

  /* ---------- Step 2: info-gain split ---------- */
  function buildSplit(g) {
    heading(g, "Each node keeps the SVM split with the biggest information gain I(S,φ)");
    var pan = panel(g, 60, 140, 560, 330, "one tree node → one binary split", C.teal);
    /* parent cloud */
    var cloud = S("g", {}, pan);
    for (var i = 0; i < 14; i++)
      S("circle", {cx: 150 + rnd(i) * 220, cy: 210 + rnd(i + 20) * 130, r: 7,
        fill: CLASS_COL[i % 4], opacity: 0.85}, cloud);
    TX(pan, 260, 385, "mixed dishes: high entropy H(S)", {fs: 14, anchor: "middle", fill: C.sub});
    /* split line + children */
    var split = S("line", {x1: 300, y1: 190, x2: 300, y2: 360, stroke: C.orange,
      "stroke-width": 2.5, "stroke-dasharray": "6 5", opacity: 0}, pan);
    var childL = S("g", {opacity: 0}, pan), childR = S("g", {opacity: 0}, pan);
    for (var a = 0; a < 6; a++)
      S("circle", {cx: 120 + rnd(a + 3) * 90, cy: 220 + rnd(a + 40) * 90, r: 7, fill: C.teal}, childL);
    for (var b = 0; b < 6; b++)
      S("circle", {cx: 420 + rnd(b + 7) * 90, cy: 220 + rnd(b + 40) * 90, r: 7, fill: C.orange}, childR);
    TX(childL, 165, 350, "mostly dish A", {fs: 13, anchor: "middle", fill: C.teal});
    TX(childR, 465, 350, "mostly dish B", {fs: 13, anchor: "middle", fill: C.orange});
    /* entropy bars */
    var pan2 = panel(g, 660, 140, 240, 330, "entropy drops", C.blue);
    var hb1 = hbar(pan2, 680, 190, 200, 18, 1, C.red);
    hb1.setAttribute("width", hb1._w);
    TX(pan2, 680, 178, "H(S) before split", {fs: 13, fill: C.sub});
    var hb2 = hbar(pan2, 680, 260, 200, 18, 0, C.teal);
    TX(pan2, 680, 248, "H after split", {fs: 13, fill: C.sub});
    var gainTx = TX(pan2, 680, 320, "", {fs: 15, w: 700, fill: C.orange});
    TX(pan2, 680, 380, "100 random label partitions", {fs: 12, fill: C.dim});
    TX(pan2, 680, 400, "tried per node; best wins", {fs: 12, fill: C.dim});
    return {
      update: function (t) {
        var sp = ease(seg(t, 0.25, 0.5));
        split.setAttribute("opacity", sp);
        childL.setAttribute("opacity", ease(seg(t, 0.4, 0.6)));
        childR.setAttribute("opacity", ease(seg(t, 0.45, 0.65)));
        cloud.setAttribute("opacity", 1 - 0.5 * ease(seg(t, 0.4, 0.7)));
        hb2.setAttribute("width", hb2._w * lerp(1, 0.28, ease(seg(t, 0.5, 0.85))));
        gainTx.textContent = seg(t, 0.7, 0.85) > 0 ? "I = " + (0.72 * ease(seg(t, 0.7, 0.85))).toFixed(2) : "";
      }
    };
  }

  /* ---------- Step 3: leaf confidence voting ---------- */
  function buildConfidence(g) {
    heading(g, "Test blob votes through the forest; leaves answer p(y|s)");
    var src = S("circle", {cx: 120, cy: 300, r: 20, fill: C.blue, opacity: 0.9}, g);
    TX(g, 120, 360, "test superpixel", {fs: 13, anchor: "middle", fill: C.sub});
    var treeX = [220, 340, 460, 580];
    var votes = [3, 4, 3, 4]; /* blobs landing in class-y leaves per tree */
    for (var i = 0; i < treeX.length; i++) {
      var px = treeX[i], py = 180 + i * 40;
      arrow(g, 145, 300, px - 6, py + 45, C.dim);
      var pan = panel(g, px, py, 130, 90, "", C.line);
      TX(pan, px + 12, py + 24, "tree " + (i + 1), {fs: 13, fill: C.dim});
      S("rect", {x: px + 12, y: py + 40, width: 46, height: 30, rx: 8, fill: C.teal, opacity: 0.25,
        stroke: C.teal}, pan);
      TX(pan, px + 35, py + 60, "sushi", {fs: 12, anchor: "middle", fill: C.teal});
      var other = i % 2 === 0 ? C.orange : C.blue;
      S("rect", {x: px + 70, y: py + 40, width: 46, height: 30, rx: 8, fill: other, opacity: 0.25,
        stroke: other}, pan);
      TX(pan, px + 93, py + 60, i % 2 === 0 ? "cake" : "soup", {fs: 12, anchor: "middle", fill: other});
    }
    var pan2 = panel(g, 760, 150, 160, 320, "votes for sushi", C.teal);
    var bars = [];
    for (var k = 0; k < 4; k++) {
      var ty = 195 + k * 62;
      TX(pan2, 774, ty, "tree " + (k + 1), {fs: 12, fill: C.dim});
      var frac = votes[k] / 4;
      var bar = S("rect", {x: 774, y: ty + 8, width: 0, height: 14, rx: 4,
        fill: C.teal, opacity: 0.9}, pan2);
      bar._w = 130 * frac;
      bars.push(bar);
      TX(pan2, 774, ty + 40, Math.round(frac * 100) + "% pure", {fs: 12, fill: C.sub});
    }
    var tot = TX(pan2, 774, 452, "", {fs: 17, w: 700, fill: C.teal});
    return {
      update: function (t) {
        for (var k = 0; k < bars.length; k++) {
          var e = ease(seg(t, 0.15 + k * 0.15, 0.3 + k * 0.15));
          bars[k].setAttribute("width", bars[k]._w * e);
        }
        var s = ease(seg(t, 0.75, 0.95));
        tot.textContent = s > 0 ? "p(sushi|s) = " + (0.875 * s).toFixed(2) : "";
        src.setAttribute("r", 20 + 4 * Math.sin(t * Math.PI));
      }
    };
  }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }
  step("Step 1 — weak labels: the photo says \u201csushi\u201d, and ~30 superpixels inherit it.", "mining input: 30 labeled blobs per image", buildSuperpixels);
  step("Step 2 — the forest grows: each split maximizes information gain, purifying leaves.", "mining: 30 trees, depth 5", buildSplit);
  step("Step 3 — confidence: a blob routed to \u201csushi\u201d leaves by most trees is sushi evidence.", "leaf scoring: p(y|s)", buildConfidence);

  /* ---------- Step 4: distinctiveness + NMS ---------- */
  function buildDistinctive(g) {
    heading(g, "Rank leaves by distinctiveness; suppress overlapping twins; keep 20 per class");
    var pan = panel(g, 60, 140, 520, 330, "distinctiveness(l | sushi)", C.teal);
    var vals = [0.95, 0.8, 0.78, 0.62, 0.5, 0.44, 0.3, 0.22];
    var dup = [false, false, true, false, false, true, false, false]; /* idx 2, 5 overlap better leaves */
    var bars = [];
    for (var i = 0; i < vals.length; i++) {
      var x = 92 + i * 60, hMax = 240, hh = vals[i] * hMax;
      var bar = S("rect", {x: x, y: 440, width: 38, height: 0, rx: 5,
        fill: dup[i] ? C.dim : C.teal, opacity: dup[i] ? 0.5 : 0.9}, pan);
      bar._hh = hh;
      bars.push(bar);
      var x1 = TX(pan, x + 19, 458, "L" + (i + 1), {fs: 12, anchor: "middle", fill: C.dim});
      bars.push(x1);
    }
    var strikes = [];
    for (var d = 0; d < dup.length; d++) if (dup[d]) {
      var x = 92 + d * 60;
      var ln = S("line", {x1: x, y1: 440 - vals[d] * 240 / 2, x2: x + 38, y2: 440 - vals[d] * 240 / 2,
        stroke: C.red, "stroke-width": 3, opacity: 0}, pan);
      strikes.push(ln);
    }
    TX(pan, 92, 415, "", {fs: 0});
    var pan2 = panel(g, 620, 140, 300, 330, "keep the top N", C.orange);
    var chips = [];
    for (var c = 0; c < 6; c++) {
      var cc = S("g", {opacity: 0}, pan2);
      chip(pan2, 640 + (c % 3) * 92, 200 + Math.floor(c / 3) * 52, 80, 34,
        "C" + (c + 1), C.orange);
      chips.push(cc);
    }
    var keepTx = TX(pan2, 640, 330, "", {fs: 15, w: 700, fill: C.teal});
    TX(pan2, 640, 370, "N = 20 components per class", {fs: 13, fill: C.sub});
    TX(pan2, 640, 392, "101 classes → 2,020 component SVMs", {fs: 13, fill: C.sub});
    TX(pan2, 640, 430, "suppression: drop a leaf sharing >50%", {fs: 12, fill: C.dim});
    TX(pan2, 640, 448, "of its blobs with a better-scoring one", {fs: 12, fill: C.dim});
    return {
      update: function (t) {
        for (var i = 0; i < vals.length; i++) {
          var e = ease(seg(t, 0.05 + i * 0.05, 0.2 + i * 0.05));
          bars[i * 2].setAttribute("height", bars[i * 2]._hh * e);
          bars[i * 2].setAttribute("y", 440 - bars[i * 2]._hh * e);
        }
        for (var s = 0; s < strikes.length; s++)
          strikes[s].setAttribute("opacity", ease(seg(t, 0.55 + s * 0.08, 0.65 + s * 0.08)));
        for (var c = 0; c < chips.length; c++)
          chips[c].setAttribute("opacity", ease(seg(t, 0.7 + c * 0.04, 0.78 + c * 0.04)));
        keepTx.textContent = seg(t, 0.85, 0.95) > 0 ? "8 leaves → 6 kept → top 20" : "";
      }
    };
  }

  /* ---------- Step 5: component SVMs score a test image ---------- */
  function buildScore(g) {
    heading(g, "Recognition: 20 binary SVMs per class fire on the blobs they recognize");
    var pan = panel(g, 60, 140, 340, 330, "test photo: \u201csushi platter\u201d", C.blue);
    var fire = [];
    for (var i = 0; i < 9; i++) {
      var x = 80 + (i % 3) * 104, y = 176 + Math.floor(i / 3) * 92;
      var cell = S("g", {}, pan);
      S("rect", {x: x, y: y, width: 92, height: 80, rx: 12, fill: "#1a2330",
        stroke: C.line}, cell);
      var glow = S("rect", {x: x, y: y, width: 92, height: 80, rx: 12,
        fill: C.teal, opacity: 0}, cell);
      fire.push(glow);
    }
    var comps = [["rice", 0], ["fish", 1], ["nori", 3], ["ginger", 5], ["sauce", 7]];
    for (var c = 0; c < comps.length; c++) {
      var ry = 140 + c * 64;
      var pan2 = panel(g, 460, ry, 240, 52, "", C.line);
      TX(pan2, 474, ry + 32, comps[c][0], {fs: 14, w: 700, fill: C.ink});
      var bar = hbar(pan2, 550, ry + 18, 130, 16, 0, C.teal);
      var sc = TX(pan2, 550, ry + 48, "", {fs: 12, fill: C.sub});
      comps[c].push({bar: bar, sc: sc, val: 0.9 - c * 0.13});
    }
    var pan3 = panel(g, 740, 140, 180, 320, "hard-negative loop", C.orange);
    var stepsTx = ["1. train on leaf blobs", "2. find false positives", "3. add as negatives", "4. retrain (×2 rounds)"];
    for (var s = 0; s < stepsTx.length; s++)
      TX(pan3, 754, 190 + s * 34, stepsTx[s], {fs: 13, fill: s < 2 ? C.ink : C.sub});
    TX(pan3, 754, 360, "each component stays", {fs: 12, fill: C.dim});
    TX(pan3, 754, 378, "cheap: one linear SVM", {fs: 12, fill: C.dim});
    return {
      update: function (t) {
        for (var c = 0; c < comps.length; c++) {
          var e = ease(seg(t, 0.1 + c * 0.12, 0.3 + c * 0.12));
          var d = comps[c][2];
          d.bar.setAttribute("width", 130 * d.val * e);
          d.sc.textContent = e > 0.9 ? d.val.toFixed(2) : "";
          for (var f = 0; f < fire.length; f++)
            if (f % comps.length === c)
              fire[f].setAttribute("opacity", 0.28 * e);
        }
      }
    };
  }

  /* ---------- Step 6: spatial pyramid + structured SVM ---------- */
  function buildDecision(g) {
    heading(g, "Spatial-pyramid pooling, then one structured SVM picks the dish");
    var grids = [[1, "1×1"], [2, "2×2"], [4, "4×1"]];
    for (var p = 0; p < grids.length; p++) {
      var x = 70 + p * 190;
      var pan = panel(g, x, 140, 170, 200, "level " + (p + 1) + " (" + grids[p][1] + ")", C.blue);
      var n = grids[p][0] === 4 ? 4 : grids[p][0] * grids[p][0];
      var cols = grids[p][0] === 4 ? 4 : grids[p][0];
      for (var i = 0; i < n; i++) {
        var cx = x + 20 + (i % cols) * (130 / cols), cy = 180 + Math.floor(i / cols) * (130 / cols);
        var sz = 130 / cols - 8;
        S("rect", {x: cx, y: cy, width: sz, height: sz, rx: 6, fill: C.teal,
          opacity: 0.1 + rnd(p * 10 + i) * 0.4, stroke: C.teal, "stroke-width": 0.5}, pan);
      }
      TX(pan, x + 20, 330, "mean score per region", {fs: 11, fill: C.dim});
    }
    var pan2 = panel(g, 660, 140, 260, 330, "structured SVM (DLib)", C.teal);
    var classes = [["sushi", 0.83], ["sashimi", 0.61], ["temaki", 0.34], ["other", 0.12]];
    var bars = [];
    for (var c = 0; c < classes.length; c++) {
      var y = 180 + c * 66;
      TX(pan2, 676, y - 6, classes[c][0], {fs: 13, fill: c === 0 ? C.teal : C.sub, w: c === 0 ? 700 : 400});
      var bar = S("rect", {x: 676, y: y, width: 0, height: 16, rx: 4,
        fill: c === 0 ? C.teal : "#2b3644"}, pan2);
      bar._w = 220 * classes[c][1];
      var sc = TX(pan2, 770, y + 34, "", {fs: 12, fill: C.sub});
      bars.push({bar: bar, sc: sc, val: classes[c][1]});
    }
    var win = TX(pan2, 676, 452, "", {fs: 15, w: 700, fill: C.teal});
    return {
      update: function (t) {
        for (var c = 0; c < bars.length; c++) {
          var e = ease(seg(t, 0.15 + c * 0.12, 0.35 + c * 0.12));
          bars[c].bar.setAttribute("width", bars[c].bar._w * e);
          bars[c].sc.textContent = e > 0.9 ? bars[c].val.toFixed(2) : "";
        }
        win.textContent = seg(t, 0.8, 0.95) > 0 ? "prediction: sushi ✓ (Table 2)" : "";
      }
    };
  }
  step("Step 4 — distinctiveness ranking + overlap suppression pick 20 diverse leaves per class.", "component selection", buildDistinctive);
  step("Step 5 — 2,020 component SVMs score the blobs of a test photo.", "recognition forward pass", buildScore);
  step("Step 6 — pyramid pooling averages scores; the structured SVM names the dish.", "50.76% avg accuracy, CPU-only", buildDecision);

  /* ---------- player ---------- */
  function show(ix) {
    stepIx = clamp(ix, 0, STEPS.length - 1);
    while (g.firstChild) g.removeChild(g.firstChild);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, g);
    S("line", {x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line}, g);
    TX(g, 40, 54, "Food-101 (RFDC): a random forest mines dish parts", {fs: 30, w: 800});
    TX(g, 40, 84, "weak labels on superpixels → discriminative leaves → component SVMs", {fs: 17, fill: C.sub});
    current = STEPS[stepIx].build(g);
    footerTx = TX(g, 40, 522, STEPS[stepIx].footer, {fs: 14, fill: C.dim});
    indTx.textContent = (stepIx + 1) + " / " + STEPS.length;
    capTx.textContent = STEPS[stepIx].caption;
    t0 = 0;
    if (!playing) { current.update(1); }
  }
  var current = null;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!t0) t0 = now;
    var t = clamp((now - t0) / DUR, 0, 1);
    if (current) current.update(playing ? t : 1);
    if (playing && t >= 1) {
      if (now - t0 > DUR + HOLD) {
        if (stepIx < STEPS.length - 1) show(stepIx + 1);
        else { playing = false; playBtn.textContent = "Play"; }
      }
    }
  }
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    style = S("style", {}, null);
    style.textContent = ".pwa-wrap{font-family:system-ui,sans-serif;background:#0e1217;color:#eef3f8}" +
      ".pwa-cap{padding:8px 40px;font-size:14px;color:#9aa8b6;min-height:20px}" +
      ".pwa-ctl{display:flex;gap:8px;align-items:center;padding:4px 40px 16px}" +
      ".pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer}" +
      ".pwa-ind{margin-left:auto;font-size:13px;color:#66737f}";
    document.head.appendChild(style);
    var wrap = document.createElement("div");
    wrap.className = "pwa-wrap";
    svg = S("svg", {viewBox: "0 0 960 540", width: "100%", style: "display:block"});
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim}, mk);
    g = S("g", {}, svg);
    wrap.appendChild(svg);
    var cap = document.createElement("div");
    cap.className = "pwa-cap";
    var ctlEl = document.createElement("div");
    ctlEl.className = "pwa-ctl";
    var prevBtn = document.createElement("button"); prevBtn.textContent = "Prev";
    var playBtn = document.createElement("button"); playBtn.textContent = "Play";
    var nextBtn = document.createElement("button"); nextBtn.textContent = "Next";
    var ind = document.createElement("span"); ind.className = "pwa-ind";
    ctlEl.appendChild(prevBtn); ctlEl.appendChild(playBtn);
    ctlEl.appendChild(nextBtn); ctlEl.appendChild(ind);
    wrap.appendChild(cap); wrap.appendChild(ctlEl);
    el.appendChild(wrap);
    indTx = ind; capTx = cap;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var q = new URLSearchParams(location.search).get("step");
    playing = !reduced && !q;
    show(q ? parseInt(q, 10) - 1 : 0);
    if (!playing) { playBtn.textContent = "Play"; }
    prevBtn.onclick = function () { show(stepIx - 1); };
    nextBtn.onclick = function () { show(stepIx + 1); };
    playBtn.onclick = function () {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      t0 = 0;
    };
    playBtn.textContent = playing ? "Pause" : "Play";
    raf = requestAnimationFrame(frame);
    function destroy() {
      cancelAnimationFrame(raf);
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (cap.parentNode) cap.parentNode.removeChild(cap);
      if (ctlEl.parentNode) ctlEl.parentNode.removeChild(ctlEl);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (style.parentNode) style.parentNode.removeChild(style);
    }
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }
  window.PaperAnim = {mount: mount};
})();