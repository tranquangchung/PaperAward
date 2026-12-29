(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function ramp(t, a, sp) { return ease((t - a) * sp); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };
  function mkArrow(g, x0, y0, x1, y1, col) {
    var ln = S("line", {
      x1: x0, y1: y0, x2: x1, y2: y1,
      stroke: col || C.sub, "stroke-width": 2.5,
      "marker-end": col === C.orange ? "url(#tfArrowO)" : "url(#tfArrow)"
    }, g);
    return ln;
  }
  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // grid helper: vals[r][c] = 0..1 intensity or null
  function grid(g, x, y, cell, vals, col, label) {
    var rows = vals.length, cols = vals[0].length, gg = S("g", null, g);
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var v = vals[r][c];
        S("rect", {
          x: x + c * cell, y: y + r * cell, width: cell - 2, height: cell - 2,
          fill: v ? col : "none", "fill-opacity": v ? (0.25 + 0.75 * v) : 1,
          stroke: C.line, "stroke-width": 1.2, rx: 2
        }, gg);
      }
    }
    if (label) TX(gg, x + cols * cell / 2, y + rows * cell + 22, label, {
      "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "inherit"
    });
    return gg;
  }

  // ---------- Scene 1: FCN blur vs DeconvNet ----------
  step(
    "Two ways to grow a small map back to full size.",
    "Left: FCN stretches one 16×16 score map with bilinear interpolation. Right: DeconvNet decodes 7×7 features through learned layers.",
    function (g) {
      TX(g, 40, 56, "Blurry stretch vs deep decoder", { "font-size": 27, "font-weight": 800, fill: C.ink, "font-family": "inherit" });
      TX(g, 40, 84, "Same goal: a dense 224×224 class map. Different tools.", { "font-size": 17, fill: C.sub, "font-family": "inherit" });
      // FCN side
      var fcn = S("g", null, g);
      TX(fcn, 240, 130, "FCN", { "font-size": 20, "font-weight": 700, fill: C.red, "text-anchor": "middle", "font-family": "inherit" });
      var tiny = [];
      for (var r = 0; r < 4; r++) { tiny.push([0.9, 0.9, 0.7, 0.2]); }
      grid(fcn, 190, 148, 24, tiny, C.red, "16×16 scores");
      var ar = S("g", null, fcn);
      mkArrow(ar, 240, 280, 240, 330, C.red);
      TX(ar, 258, 312, "bilinear ×14", { "font-size": 15, fill: C.sub, "font-family": "inherit" });
      // blurry blob
      var blob = S("g", null, fcn);
      S("rect", { x: 160, y: 340, width: 160, height: 110, rx: 26, fill: C.red, "fill-opacity": 0.18, stroke: C.red, "stroke-opacity": 0.5, "stroke-dasharray": "6 5" }, blob);
      TX(blob, 240, 400, "soft edges", { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-family": "inherit" });
      // DeconvNet side
      var dn = S("g", null, g);
      TX(dn, 700, 130, "DeconvNet", { "font-size": 20, "font-weight": 700, fill: C.teal, "text-anchor": "middle", "font-family": "inherit" });
      var sp = [];
      sp.push([null, null, null, null]);
      sp.push([null, 0.9, null, null]);
      sp.push([null, null, 0.7, null]);
      sp.push([null, null, null, null]);
      grid(dn, 652, 148, 24, sp, C.teal, "7×7 sparse features");
      var ar2 = S("g", null, dn);
      mkArrow(ar2, 700, 280, 700, 330, C.teal);
      TX(ar2, 718, 305, "unpool + deconv", { "font-size": 15, fill: C.sub, "font-family": "inherit" });
      TX(ar2, 718, 325, "×4 scales", { "font-size": 15, fill: C.sub, "font-family": "inherit" });
      var dense = S("g", null, dn);
      var dv = [];
      for (var r2 = 0; r2 < 5; r2++) {
        var row = [];
        for (var c2 = 0; c2 < 7; c2++) {
          var d = Math.abs(r2 - 2) + Math.abs(c2 - 3);
          row.push(d <= 2 ? (1 - d * 0.25) : null);
        }
        dv.push(row);
      }
      grid(dense, 648, 340, 15, dv, C.teal, "224×224 sharp map");
      var vs = S("g", null, g);
      TX(vs, 470, 470, "interpolation can't recover structure", { "font-size": 16, fill: C.dim, "text-anchor": "middle", "font-family": "inherit" });
      return {
        update: function (t) {
          fcn.setAttribute("opacity", ramp(t, 0.02, 4));
          blob.setAttribute("opacity", ramp(t, 0.25, 4));
          dn.setAttribute("opacity", ramp(t, 0.45, 4));
          dense.setAttribute("opacity", ramp(t, 0.68, 4));
          vs.setAttribute("opacity", ramp(t, 0.85, 6));
        }
      };
    }
  );

  // ---------- Scene 2: unpooling switch variables ----------
  step(
    "Unpooling: put every activation exactly back where pooling found it.",
    "Pooling records switch variables (the winner's position in each window). Unpooling replays them, so object edges stay aligned.",
    function (g) {
      TX(g, 40, 56, "Unpooling remembers positions", { "font-size": 27, "font-weight": 800, fill: C.ink, "font-family": "inherit" });
      TX(g, 40, 84, "A 4×4 map pooled by 2 — then unpooled with switches.", { "font-size": 17, fill: C.sub, "font-family": "inherit" });
      // left 4x4
      var big = [
        [0.2, 0.9, 0.4, 0.1],
        [0.3, 0.5, 0.8, 0.2],
        [0.1, 0.6, 0.9, 0.3],
        [0.2, 0.4, 0.5, 0.7]
      ];
      grid(g, 90, 170, 30, big, C.blue, "input 4×4 · max-pool by 2");
      // winner marks
      var win = S("g", null, g);
      // winners per 2x2 window: (r0,c1)=0.9, (r1,c2)=0.8, (r2,c1)=0.6, (r2,c2)=0.9
      [[0, 1], [1, 2], [2, 1], [2, 2]].forEach(function (p) {
        S("rect", { x: 90 + p[1] * 30 - 2, y: 170 + p[0] * 30 - 2, width: 32, height: 32, fill: "none", stroke: C.orange, "stroke-width": 2.5, rx: 3 }, win);
      });
      mkArrow(g, 240, 230, 330, 230, C.sub);
      // middle 2x2 with switches
      var mid = S("g", null, g);
      var pooled = [[0.9, 0.8], [0.6, 0.9]];
      grid(mid, 350, 200, 30, pooled, C.teal, null);
      var pv = [[0.9, 0.8], [0.6, 0.9]];
      for (var pr = 0; pr < 2; pr++) {
        for (var pc = 0; pc < 2; pc++) {
          TX(mid, 365 + pc * 30, 220 + pr * 30, String(pv[pr][pc]), {
            "font-size": 13, fill: C.bg, "text-anchor": "middle", "font-weight": 700, "font-family": "inherit"
          });
        }
      }
      var sw = S("g", null, mid);
      TX(sw, 410, 300, "switches:", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-family": "inherit" });
      TX(sw, 410, 322, "(0,1) (1,2)", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-family": "inherit" });
      TX(sw, 410, 342, "(2,1) (2,2)", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-family": "inherit" });
      mkArrow(g, 490, 230, 580, 230, C.orange);
      TX(g, 535, 215, "unpool", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-family": "inherit" });
      // right sparse restored 4x4
      var restored = [
        [null, 0.9, null, null],
        [null, null, 0.8, null],
        [null, 0.6, null, 0.9],
        [null, null, null, null]
      ];
      var rg = grid(g, 610, 170, 30, restored, C.teal, "restored 4×4 — sparse, exact");
      var note = S("g", null, g);
      TX(note, 480, 420, "Every activation lands on its recorded spot —", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-family": "inherit" });
      TX(note, 480, 446, "boundaries never smear.", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-family": "inherit" });
      return {
        update: function (t) {
          win.setAttribute("opacity", ramp(t, 0.15, 4));
          mid.setAttribute("opacity", ramp(t, 0.35, 4));
          sw.setAttribute("opacity", ramp(t, 0.5, 5));
          rg.setAttribute("opacity", ramp(t, 0.68, 4));
          note.setAttribute("opacity", ramp(t, 0.82, 6));
        }
      };
    }
  );

  // ---------- Scene 3: deconvolution densifies ----------
  step(
    "Deconvolution turns sparse hits into dense structure.",
    "Each activation is scattered through a learned filter; five ×2 stages take 7×7 features to 224×224.",
    function (g) {
      TX(g, 40, 56, "Deconvolution densifies", { "font-size": 27, "font-weight": 800, fill: C.ink, "font-family": "inherit" });
      TX(g, 40, 84, "A learned filter scatters each activation into a smooth blob.", { "font-size": 17, fill: C.sub, "font-family": "inherit" });
      // left: sparse 3x3
      var lf = S("g", null, g);
      grid(lf, 100, 150, 28, [[null, 0.9, null], [null, 0.6, null], [null, null, null]], C.teal, "sparse activations");
      mkArrow(lf, 200, 195, 310, 195, C.sub);
      // middle: kernel
      var kf = S("g", null, g);
      grid(kf, 330, 172, 26, [[0.5, 0.3], [0.3, 0.2]], C.orange, "learned filter");
      mkArrow(kf, 450, 195, 545, 195, C.sub);
      // right: dense blob
      var df = S("g", null, g);
      var dv3 = [];
      for (var r = 0; r < 5; r++) {
        var row = [];
        for (var c = 0; c < 5; c++) {
          var d = Math.abs(r - 2) + Math.abs(c - 2);
          row.push(d <= 2 ? 1 - d * 0.3 : null);
        }
        dv3.push(row);
      }
      grid(df, 565, 145, 21, dv3, C.teal, "denser score blob");
      // scale chain
      var ch = S("g", null, g);
      var ws = [26, 40, 60, 90, 130, 180], labs = ["7", "14", "28", "56", "112", "224"];
      var bars = [], txs = [], cx = 120;
      for (var i = 0; i < 6; i++) {
        bars.push(S("rect", { x: cx, y: 380, width: ws[i], height: 26, rx: 4, fill: C.teal, "fill-opacity": 0.25 + i * 0.12, stroke: C.teal, "stroke-opacity": 0.6 }, ch));
        txs.push(TX(ch, cx + ws[i] / 2, 432, labs[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "inherit" }));
        cx += ws[i] + 26;
      }
      var note = TX(g, 480, 480, "Five stages, ×2 each — 7×7 becomes 224×224.", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-family": "inherit" });
      return {
        update: function (t) {
          lf.setAttribute("opacity", ramp(t, 0.05, 4));
          kf.setAttribute("opacity", ramp(t, 0.28, 4));
          df.setAttribute("opacity", ramp(t, 0.5, 4));
          for (var i = 0; i < 6; i++) {
            var a = ramp(t, 0.68 + i * 0.04, 5);
            bars[i].setAttribute("width", ws[i] * a);
            txs[i].setAttribute("opacity", a);
          }
          note.setAttribute("opacity", ramp(t, 0.92, 6));
        }
      };
    }
  );

  // ---------- Scene 4: one pass per proposal ----------
  step(
    "At inference, every proposal gets its own full pass.",
    "~2000 edge-box proposals → top 50 by objectness → pixel-wise max, largest first.",
    function (g) {
      TX(g, 40, 56, "One full pass per proposal", { "font-size": 27, "font-weight": 800, fill: C.ink, "font-family": "inherit" });
      TX(g, 40, 84, "DeconvNet predicts per object proposal, then merges the maps.", { "font-size": 17, fill: C.sub, "font-family": "inherit" });
      // left: image with proposals
      var im = S("g", null, g);
      S("rect", { x: 80, y: 140, width: 200, height: 200, rx: 6, fill: "#16202b", stroke: C.line, "stroke-width": 1.5 }, im);
      S("ellipse", { cx: 180, cy: 245, rx: 58, ry: 38, fill: C.violet, "fill-opacity": 0.35, stroke: C.violet, "stroke-opacity": 0.7 }, im);
      S("rect", { x: 92, y: 152, width: 80, height: 70, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4", rx: 3 }, im);
      S("rect", { x: 140, y: 225, width: 105, height: 85, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4", rx: 3 }, im);
      S("rect", { x: 100, y: 280, width: 60, height: 45, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4", rx: 3 }, im);
      TX(im, 180, 366, "edge-box proposals", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "inherit" });
      mkArrow(g, 300, 240, 395, 240, C.sub);
      TX(g, 348, 224, "top 50", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-family": "inherit" });
      // middle: per-proposal maps
      var pm = S("g", null, g);
      S("rect", { x: 415, y: 155, width: 76, height: 76, rx: 5, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5 }, pm);
      S("rect", { x: 430, y: 180, width: 76, height: 76, rx: 5, fill: C.teal, "fill-opacity": 0.22, stroke: C.teal, "stroke-opacity": 0.65 }, pm);
      S("rect", { x: 445, y: 205, width: 76, height: 76, rx: 5, fill: C.teal, "fill-opacity": 0.3, stroke: C.teal, "stroke-opacity": 0.85 }, pm);
      TX(pm, 483, 310, "one 224×224 map", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "inherit" });
      TX(pm, 483, 330, "per proposal", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "inherit" });
      mkArrow(g, 555, 240, 650, 240, C.orange);
      TX(g, 603, 224, "pixel-wise max", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-family": "inherit" });
      // right: merged map
      var mg = S("g", null, g);
      var mv = [];
      for (var r = 0; r < 5; r++) {
        var row = [];
        for (var c = 0; c < 5; c++) {
          var d = Math.abs(r - 2) + Math.abs(c - 2);
          row.push(d <= 2 ? 1 - d * 0.28 : null);
        }
        mv.push(row);
      }
      grid(mg, 675, 160, 21, mv, C.teal, "merged segmentation");
      var note = TX(g, 480, 452, "Largest first — finer structures appear as smaller ones fill in (Fig. 6).", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-family": "inherit" });
      return {
        update: function (t) {
          im.setAttribute("opacity", ramp(t, 0.05, 4));
          pm.setAttribute("opacity", ramp(t, 0.3, 4));
          mg.setAttribute("opacity", ramp(t, 0.55, 4));
          note.setAttribute("opacity", ramp(t, 0.82, 6));
        }
      };
    }
  );

  // ---------- Scene 5: headline result ----------
  step(
    "DeconvNet jumps to 69.6% mean IoU — beyond every 2015 competitor.",
    "VOC 2012 test: DeconvNet 69.6 → +CRF 70.5 → ensemble+CRF 72.5, no extra training data.",
    function (g) {
      TX(g, 40, 56, "Result: 69.6% mIoU on VOC 2012 test", { "font-size": 27, "font-weight": 800, fill: C.ink, "font-family": "inherit" });
      TX(g, 40, 84, "Mean IoU over 20 classes — every bar trained on the same data.", { "font-size": 17, fill: C.sub, "font-family": "inherit" });
      var data = [
        { n: "FCN-8s", l2: null, v: 62.2, col: "#3a4756", hot: false },
        { n: "DeconvNet", l2: null, v: 69.6, col: C.blue, hot: false },
        { n: "DeconvNet", l2: "+CRF", v: 70.5, col: C.blue, hot: false },
        { n: "EDeconvNet", l2: "+CRF", v: 72.5, col: C.teal, hot: true }
      ];
      var bars = [], vals = [], names = [], sub2 = [];
      for (var i = 0; i < 4; i++) {
        var x = 130 + i * 190, d = data[i];
        var h = (d.v - 55) * 7.5;
        bars.push(S("rect", { x: x, y: 420, width: 110, height: 0, rx: 4, fill: d.col }, g));
        vals.push(TX(g, x + 55, 420 - h - 12, d.v.toFixed(1), { "font-size": 18, "font-weight": 800, fill: d.hot ? C.teal : C.ink, "text-anchor": "middle", "font-family": "inherit", opacity: 0 }));
        names.push(TX(g, x + 55, 448, d.n, { "font-size": 14, fill: d.hot ? C.teal : C.sub, "text-anchor": "middle", "font-family": "inherit", opacity: 0 }));
        if (d.l2) sub2.push(TX(g, x + 55, 468, d.l2, { "font-size": 14, fill: d.hot ? C.teal : C.sub, "text-anchor": "middle", "font-family": "inherit", opacity: 0 }));
        else sub2.push(null);
      }
      var foot = TX(g, 480, 488, "DeconvNet alone: +7.4 over FCN-8s. Merging both nets + CRF: 72.5.", { "font-size": 15, fill: C.dim, "text-anchor": "middle", "font-family": "inherit" });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var a = ramp(t, 0.06 + i * 0.16, 4);
            var h = (data[i].v - 55) * 7.5 * a;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 420 - h);
            vals[i].setAttribute("opacity", a);
            names[i].setAttribute("opacity", a);
            if (sub2[i]) sub2[i].setAttribute("opacity", a);
          }
          foot.setAttribute("opacity", ramp(t, 0.85, 6));
        }
      };
    }
  );

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.display = "block";
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    var defs = S("defs", {}, svg);
    function mkMarker(id, col) {
      var mk = S("marker", { id: id, viewBox: "0 0 10 10", refX: 9, refY: 5,
        markerWidth: 6.5, markerHeight: 6.5, orient: "auto-start-reverse" }, defs);
      S("path", { d: "M0,0 L10,5 L0,10 z", fill: col }, mk);
    }
    mkMarker("tfArrow", C.teal);
    mkMarker("tfArrowO", C.orange);
    S("line", { x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var sc = S("g", { display: "none" }, svg);
      var api = st.build(sc);
      return { g: sc, st: st, api: api };
    });
    var idx = 0, t = 1, playing = false, raf = 0, holdUntil = 0, lastTs = 0;
    var mStep = /[?&]step=(\d+)/.exec(location.search);
    if (mStep) idx = clamp(parseInt(mStep[1], 10) || 0, 0, STEPS.length - 1);
    var reduce = false;
    try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    if (mStep || reduce) { t = 1; playing = false; } else { t = 0; playing = true; }
    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:8px;margin-top:8px;font:14px system-ui,sans-serif;color:#9aa8b6;";
    el.appendChild(ctrl);
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#1b2430;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 12px;cursor:pointer;font:13px system-ui,sans-serif;";
      b.onclick = fn;
      ctrl.appendChild(b);
      return b;
    }
    var playTx = btn("Play", function () {
      playing = !playing;
      playTx.textContent = playing ? "Pause" : "Play";
      if (playing && t >= 1) { t = 0; scenes[idx].api.update(0); }
      lastTs = 0;
    });
    btn("Prev", function () { show((idx + STEPS.length - 1) % STEPS.length); });
    btn("Next", function () { show((idx + 1) % STEPS.length); });
    var capTx = document.createElement("span");
    capTx.style.cssText = "margin-left:8px;flex:1;";
    ctrl.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "color:#66737f;";
    ctrl.appendChild(indTx);
    function show(i) {
      idx = i; t = 1;
      scenes.forEach(function (sc, k) { sc.g.setAttribute("display", k === i ? "" : "none"); });
      footerTx.textContent = scenes[i].st.footer;
      capTx.textContent = scenes[i].st.caption;
      indTx.textContent = "Scene " + (i + 1) + " / " + STEPS.length;
      scenes[i].api.update(1);
    }
    function frame(ts) {
      raf = requestAnimationFrame(frame);
      var dt = lastTs ? ts - lastTs : 0;
      lastTs = ts;
      if (!playing) return;
      if (t < 1) {
        t = clamp(t + dt / DUR, 0, 1);
        scenes[idx].api.update(t);
      } else if (ts >= holdUntil) {
        holdUntil = ts + HOLD;
        show((idx + 1) % STEPS.length);
        t = 0;
        scenes[idx].api.update(0);
      }
    }
    show(idx);
    if (playing) { t = 0; scenes[idx].api.update(0); }
    raf = requestAnimationFrame(frame);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); };
  }

  window.PaperAnim = { mount: mount };
})();