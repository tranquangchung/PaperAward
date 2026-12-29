/* PaperAward animation: diffusiondet-iccv2022 — DiffusionDet: Detection as Denoising Diffusion */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"};
  var DUR = 2600, HOLD = 500;
  var TITLE = "DiffusionDet (ICCV 2022)";
  var SUBTITLE = "object detection as denoising diffusion over bounding boxes - one model, any box count, any step count";
  function S(tag, attrs, parent) { var el = document.createElementNS(NS, tag); for (var k in attrs) el.setAttribute(k, attrs[k]); if (parent) parent.appendChild(el); return el; }
  function TX(parent, x, y, str, o) { o = o || {}; var el = S("text", {x: x, y: y, "font-size": o.fs || 16, "font-weight": o.w || 400, "text-anchor": o.anchor || "start", fill: o.fill || C.ink, "font-family": "ui-sans-serif, system-ui, sans-serif"}, parent); el.textContent = str; return el; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function fade(el, t, a, b) { el.setAttribute("opacity", ease(seg(t, a, b))); }
  function chip(parent, x, y, w, h, str, col) { var gg = S("g", {}, parent); S("rect", {x: x, y: y, width: w, height: h, rx: h/2, fill: "#1a2330", stroke: col || C.line, "stroke-width": 1}, gg); TX(gg, x+w/2, y+h/2+4, str, {fs: 12, anchor: "middle", fill: col || C.sub}); return gg; }
  function arrow(parent, x1, y1, x2, y2, col) { return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2, "marker-end": "url(#pwaArr)"}, parent); }
  function heading(parent, str) { TX(parent, 480, 118, str, {fs: 20, w: 700, fill: C.sub, anchor: "middle"}); }
  function panel(parent, x, y, w, h, title, col) { var gg = S("g", {}, parent); S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1}, gg); if (title) TX(gg, x+14, y+24, title, {fs: 15, w: 700, fill: col || C.teal}); return gg; }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }

  // ---- step 1: reformulation — boxes, not pixels, are the data ----
  function buildReform(parent) {
    heading(parent, "the diffusion corrupts boxes, never pixels");
    var pL = panel(parent, 60, 150, 250, 210, "image (untouched)");
    S("rect", {x: 80, y: 180, width: 210, height: 150, rx: 6, fill: "#182029", stroke: C.line}, pL);
    S("path", {d: "M 80 300 L 150 240 L 200 285 L 250 230 L 290 270", fill: "none", stroke: C.dim, "stroke-width": 2}, pL);
    S("circle", {cx: 250, cy: 212, r: 14, fill: "none", stroke: C.dim, "stroke-width": 2}, pL);
    TX(pL, 185, 350, "the picture is fixed input", {fs: 12, fill: C.dim, anchor: "middle"});
    arrow(parent, 330, 255, 430, 255, C.dim);
    TX(parent, 380, 240, "features", {fs: 13, fill: C.dim, anchor: "middle"});
    var pR = panel(parent, 440, 150, 460, 210, "forward process q: boxes only");
    var fx = 470, fy = 185, fw = 180, fh = 140;
    S("rect", {x: fx, y: fy, width: fw, height: fh, rx: 6, fill: "#182029", stroke: C.line}, pR);
    var gt = [{x: fx+20, y: fy+25, w: 50, h: 70}, {x: fx+100, y: fy+60, w: 60, h: 55}];
    var jit = [], i;
    for (i = 0; i < gt.length; i++) {
      var r = S("rect", {x: 0, y: 0, width: gt[i].w, height: gt[i].h, fill: "none", stroke: C.teal, "stroke-width": 2, rx: 3}, pR);
      jit.push({el: r, b: gt[i]});
    }
    var dots = [];
    for (i = 0; i < 6; i++) {
      var d = S("rect", {x: 0, y: 0, width: 40, height: 30, fill: "none", stroke: C.sub, "stroke-width": 1, rx: 2}, pR);
      jit.push({el: d, b: {x: fx+15+rnd(i)*100, y: fy+15+rnd(i+9)*90, w: 40, h: 30}});
    }
    var gd = [];
    for (i = 0; i < 46; i++) gd.push(S("circle", {cx: fx+8+rnd(i*3)*164, cy: fy+8+rnd(i*5+2)*124, r: 2, fill: C.red, opacity: 0}, pR));
    TX(pR, 680, 205, "GT boxes drift as t grows:", {fs: 13, fill: C.sub});
    TX(pR, 680, 228, "padding slots are pure", {fs: 13, fill: C.sub});
    TX(pR, 680, 248, "Gaussian noise from step 1.", {fs: 13, fill: C.sub});
    TX(pR, 668, 280, "b_t = √a_t·b_0 + √(1-a_t)·ε", {fs: 14, w: 700, fill: C.teal});
    TX(pR, 680, 305, "a_t = cumulative signal,", {fs: 13, fill: C.sub});
    TX(pR, 680, 323, "ε ~ N(0, I),  T = 1000", {fs: 13, fill: C.sub});
    var tTx = TX(parent, 380, 400, "t = 0 / 1000", {fs: 14, fill: C.orange, anchor: "middle"});
    var chipG = S("g", {}, parent);
    chip(chipG, 290, 425, 168, 26, "data = N boxes (x,y,w,h)", C.teal);
    chip(chipG, 472, 425, 172, 26, "no anchors, no proposals", C.sub);
    chip(chipG, 658, 425, 152, 26, "image never diffused", C.sub);
    return { update: function (t) {
      var j = 55 * ease(t);
      for (var k = 0; k < jit.length; k++) {
        var b = jit[k].b, ox = (rnd(k*7+1)-0.5) * 2 * j, oy = (rnd(k*11+3)-0.5) * 2 * j;
        jit[k].el.setAttribute("x", b.x + ox);
        jit[k].el.setAttribute("y", b.y + oy);
        jit[k].el.setAttribute("opacity", 1 - 0.75 * t);
      }
      for (var m = 0; m < gd.length; m++) gd[m].setAttribute("opacity", ease(seg(t, 0.55, 1)));
      tTx.textContent = "t = " + Math.round(1000 * t) + " / 1000";
    } };
  }

  // ---- step 2: training — pad, scale, corrupt, set loss ----
  function buildTrain(parent) {
    heading(parent, "training: one corruption line + one set-matching loss");
    var boxes = [
      {x: 48, w: 130, t: "GT boxes", s: "n per image"},
      {x: 210, w: 150, t: "pad to 300", s: "Gaussian slots"},
      {x: 392, w: 128, t: "scale x s", s: "s = 2"},
      {x: 552, w: 168, t: "corrupt at t", s: "b_t = √a·b + √(1-a)·ε"},
      {x: 752, w: 160, t: "predict b_0", s: "6-stage decoder"}
    ];
    var gs = [], i;
    for (i = 0; i < boxes.length; i++) {
      var g1 = S("g", {}, parent);
      S("rect", {x: boxes[i].x, y: 148, width: boxes[i].w, height: 64, rx: 10, fill: "#1a2330", stroke: C.line}, g1);
      TX(g1, boxes[i].x + boxes[i].w/2, 172, boxes[i].t, {fs: 14, w: 700, anchor: "middle"});
      TX(g1, boxes[i].x + boxes[i].w/2, 194, boxes[i].s, {fs: 11, fill: C.dim, anchor: "middle"});
      gs.push(g1);
      if (i > 0) arrow(parent, boxes[i-1].x + boxes[i-1].w + 3, 180, boxes[i].x - 4, 180, C.dim);
    }
    var loss = S("g", {}, parent);
    S("rect", {x: 620, y: 246, width: 292, height: 58, rx: 10, fill: "#1a2330", stroke: C.teal}, loss);
    TX(loss, 766, 270, "optimal-transport match", {fs: 14, w: 700, anchor: "middle", fill: C.teal});
    TX(loss, 766, 290, "then class + L1 loss on paired boxes", {fs: 12, fill: C.sub, anchor: "middle"});
    arrow(parent, 832, 214, 790, 242, C.dim);
    TX(loss, 100, 260, "300 slots:", {fs: 13, fill: C.sub});
    for (i = 0; i < 12; i++) S("circle", {cx: 170 + i*18, cy: 256, r: 4, fill: i < 3 ? C.teal : "#3a4757"}, parent);
    TX(parent, 400, 261, "+ 297 Gaussian slots", {fs: 12, fill: C.dim});
    var pB = panel(parent, 60, 330, 380, 148, "ablation: signal scale s", C.orange);
    var rows = [{l: "s = 0.1", v: 38.9}, {l: "s = 1.0", v: 45.0}, {l: "s = 2.0", v: 45.8}];
    var bars = [];
    for (i = 0; i < rows.length; i++) {
      TX(pB, 78, 372 + i*36, rows[i].l, {fs: 13, fill: C.sub});
      S("rect", {x: 148, y: 360 + i*36, width: 230, height: 14, rx: 4, fill: "#1a2330"}, pB);
      var f = S("rect", {x: 148, y: 360 + i*36, width: 0, height: 14, rx: 4, fill: C.orange}, pB);
      var vt = TX(pB, 386, 372 + i*36, "", {fs: 12, fill: C.ink});
      bars.push({f: f, v: rows[i].v, vt: vt, vs: rows[i].v.toFixed(1)});
    }
    TX(parent, 470, 360, "AP: tiny s loses box geometry;", {fs: 13, fill: C.sub});
    TX(parent, 470, 380, "s = 2 keeps it stable.", {fs: 13, fill: C.sub});
    chip(parent, 470, 400, 190, 26, "Gaussian padding 45.8 AP", C.teal);
    chip(parent, 470, 434, 178, 26, "repeat padding 44.2 AP", C.sub);
    return { update: function (t) {
      for (var k = 0; k < gs.length; k++) fade(gs[k], t, 0.04 + k*0.13, 0.18 + k*0.13);
      fade(loss, t, 0.6, 0.75);
      for (var m = 0; m < bars.length; m++) {
        var e = ease(seg(t, 0.5 + m*0.1, 0.78 + m*0.1));
        bars[m].f.setAttribute("width", 230 * e * (bars[m].v / 50));
        bars[m].vt.textContent = e > 0.9 ? bars[m].vs : "";
      }
    } };
  }

  // ---- step 3: architecture — encoder once, head reuses ----
  function buildArch(parent) {
    heading(parent, "image encoder runs once; the 6-stage head loops over t");
    S("rect", {x: 60, y: 190, width: 130, height: 90, rx: 8, fill: "#182029", stroke: C.line}, parent);
    TX(parent, 125, 240, "image", {fs: 13, fill: C.dim, anchor: "middle"});
    arrow(parent, 200, 235, 250, 235, C.dim);
    var enc = S("g", {}, parent);
    S("rect", {x: 258, y: 190, width: 170, height: 90, rx: 10, fill: "#1a2330", stroke: C.blue}, enc);
    TX(enc, 343, 224, "image encoder", {fs: 15, w: 700, anchor: "middle"});
    TX(enc, 343, 246, "ResNet / Swin + FPN", {fs: 12, fill: C.sub, anchor: "middle"});
    chip(enc, 290, 288, 108, 24, "run ONCE", C.blue);
    arrow(parent, 438, 235, 488, 235, C.dim);
    var grid = S("g", {}, parent);
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++)
      S("rect", {x: 496 + c*26, y: 190 + r*26, width: 22, height: 22, rx: 3, fill: "#22405e", stroke: C.blue, "stroke-width": 0.5}, grid);
    TX(parent, 548, 316, "features (shared)", {fs: 12, fill: C.dim, anchor: "middle"});
    var st = [], i;
    for (i = 0; i < 6; i++) {
      var g1 = S("g", {}, parent);
      var rr = S("rect", {x: 630 + i*48, y: 200, width: 42, height: 70, rx: 8, fill: "#1a2330", stroke: C.line}, g1);
      TX(g1, 651 + i*48, 240, String(i+1), {fs: 15, w: 700, anchor: "middle", fill: C.sub});
      st.push(rr);
      if (i > 0) arrow(parent, 630 + i*48 - 4, 235, 630 + i*48 - 1, 235, C.dim);
    }
    S("path", {d: "M 886 286 C 886 330, 640 330, 640 286", fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4", "marker-end": "url(#pwaArr)"}, parent);
    TX(parent, 762, 348, "same 6 stages reused at every timestep t", {fs: 13, fill: C.teal, anchor: "middle"});
    var temb = S("g", {}, parent);
    chip(temb, 660, 148, 190, 26, "timestep embedding t", C.orange);
    arrow(parent, 755, 176, 755, 196, C.orange);
    chip(parent, 630, 380, 300, 26, "proposals: boxes from previous step", C.sub);
    arrow(parent, 780, 378, 780, 300, C.dim);
    return { update: function (t) {
      var k = Math.floor(ease(t) * 6.99);
      for (var m = 0; m < 6; m++) {
        var on = m === k || (t >= 1);
        st[m].setAttribute("fill", on ? "#134a3b" : "#1a2330");
        st[m].setAttribute("stroke", on ? C.teal : C.line);
      }
      fade(temb, t, 0.1, 0.3);
    } };
  }
  // ---- step 4: inference — DDIM hops + box renewal ----
  function buildInfer(parent) {
    heading(parent, "inference: denoise from noise, renew dead boxes");
    var pL = panel(parent, 60, 150, 260, 210, "image");
    S("rect", {x: 80, y: 180, width: 220, height: 150, rx: 6, fill: "#182029", stroke: C.line}, pL);
    S("path", {d: "M 80 300 L 150 240 L 200 285 L 250 230 L 300 270", fill: "none", stroke: C.dim, "stroke-width": 2}, pL);
    S("circle", {cx: 252, cy: 212, r: 13, fill: "none", stroke: C.dim, "stroke-width": 2}, pL);
    var gt = [{x: 130, y: 250, w: 44, h: 62}, {x: 236, y: 196, w: 44, h: 34}];
    var done = gt.map(function (b) {
      var r = S("rect", {x: b.x, y: b.y, width: b.w, height: b.h, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0}, pL);
      return r;
    });
    var pR = panel(parent, 400, 150, 500, 210, "box set (starts as noise)");
    var RT = [{x: 520, y: 250, w: 44, h: 62}, {x: 660, y: 210, w: 44, h: 34}];
    RT.forEach(function (b) {
      S("rect", {x: b.x, y: b.y, width: b.w, height: b.h, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0.4}, pR);
    });
    var start = [], tgt = [], i;
    for (i = 0; i < 8; i++) {
      start.push({x: 424 + rnd(i+2)*420, y: 175 + rnd(i+40)*150});
      tgt.push(RT[i < 4 ? 0 : 1]);
    }
    var bx = [], sy = [];
    for (i = 0; i < 8; i++) {
      bx.push(S("rect", {x: 0, y: 0, width: 42, height: 32, rx: 3, fill: "none", stroke: C.sub, "stroke-width": 1.5}, pR));
      sy.push(S("text", {x: 0, y: 0, "font-size": 10, fill: C.dim, "font-family": "ui-sans-serif"}, pR));
    }
    sy.forEach(function (el) { el.textContent = ""; });
    var renew = [2, 5];
    var ts = ["t=1000", "t=500", "t=200", "t=50", "t=10"];
    var chips = [];
    for (i = 0; i < 5; i++) chips.push(chip(parent, 300 + i*76, 396, 70, 26, ts[i], C.sub));
    TX(parent, 480, 448, "DDIM: predict clean boxes, re-noise to the next step", {fs: 13, fill: C.sub, anchor: "middle"});
    chip(parent, 60, 396, 210, 26, "renewal: low score -> fresh noise", C.red);
    return { update: function (t) {
      var ap = ease(seg(t, 0.55, 1));
      for (var k = 0; k < 8; k++) {
        var sx = start[k].x, sy2 = start[k].y;
        var rx = sx, ry = sy2;
        var isR = renew.indexOf(k) >= 0;
        if (isR) {
          var jump = seg(t, 0.4, 0.5);
          rx = lerp(sx, 430 + rnd(k+60)*420, jump);
          ry = lerp(sy2, 178 + rnd(k+80)*145, jump);
          if (t > 0.55) { rx = lerp(rx, tgt[k].x, ap); ry = lerp(ry, tgt[k].y, ap); }
          bx[k].setAttribute("stroke", t > 0.35 && t < 0.5 ? C.red : C.sub);
        } else if (t > 0.5) {
          rx = lerp(sx, tgt[k].x, ap); ry = lerp(sy2, tgt[k].y, ap);
          bx[k].setAttribute("stroke", C.teal);
        }
        bx[k].setAttribute("x", rx); bx[k].setAttribute("y", ry);
        bx[k].setAttribute("width", lerp(42, tgt[k].w, ap));
        bx[k].setAttribute("height", lerp(32, tgt[k].h, ap));
        bx[k].setAttribute("opacity", ap > 0.95 ? 0.25 : 1);
        sy[k].setAttribute("x", rx); sy[k].setAttribute("y", ry - 3);
        sy[k].textContent = ap > 0.95 ? "" : (isR && t > 0.35 && t < 0.5 ? "low" : "");
      }
      var on = Math.min(4, Math.floor(t * 5));
      for (var m = 0; m < 5; m++) chips[m].firstChild.setAttribute("stroke", m === on ? C.orange : C.line);
      done.forEach(function (r) { r.setAttribute("opacity", ap); });
    } };
  }

  // ---- step 5: the box-count knob (zero-shot CrowdHuman) ----
  function buildResults(parent) {
    heading(parent, "zero-shot CrowdHuman: more test boxes = better, for free");
    var pA = panel(parent, 60, 148, 580, 330, "AP50 vs number of test boxes");
    function yv(v) { return 440 - (v - 58) * 12.5; }
    [60, 65, 70, 75].forEach(function (v) {
      S("line", {x1: 110, y1: yv(v), x2: 610, y2: yv(v), stroke: C.line, "stroke-width": 1}, pA);
      TX(pA, 100, yv(v) + 4, String(v), {fs: 11, fill: C.dim, anchor: "end"});
    });
    var groups = [{l: "300", d: [61.3, 66.6, 66.6]}, {l: "500", d: [61.3, 66.6, 69.0]},
                  {l: "1000", d: [61.3, 66.6, 71.0]}, {l: "2000", d: [61.3, 66.6, 71.9]}];
    var cols = [C.blue, C.orange, C.teal], bars = [];
    groups.forEach(function (g, gi) {
      var cx = 170 + gi * 130;
      TX(pA, cx, 462, g.l + " boxes", {fs: 12, fill: C.sub, anchor: "middle"});
      g.d.forEach(function (v, di) {
        var b = S("rect", {x: cx - 42 + di * 30, y: 440, width: 24, height: 0, rx: 3, fill: cols[di]}, pA);
        bars.push({el: b, v: v, gi: gi});
      });
    });
    var lg = S("g", {}, pA);
    [["DETR", C.blue], ["Sparse R-CNN", C.orange], ["DiffusionDet", C.teal]].forEach(function (e, i) {
      S("rect", {x: 340 + i*88, y: 168, width: 12, height: 12, rx: 2, fill: e[1]}, lg);
      TX(lg, 357 + i*88, 179, e[0], {fs: 11, fill: C.sub});
    });
    var ann = TX(pA, 560, 200, "+5.3", {fs: 14, w: 700, fill: C.teal, opacity: 0});
    var pB = panel(parent, 670, 148, 230, 330, "diffusion steps (Table 2)");
    var st = [["1 step", "66.6"], ["2 steps", "69.7"], ["3 steps", "70.8"], ["4 steps", "71.4"]];
    var rows = [];
    st.forEach(function (r, i) {
      var g1 = S("g", {opacity: 0}, pB);
      TX(g1, 690, 210 + i*44, r[0], {fs: 13, fill: C.sub});
      TX(g1, 880, 210 + i*44, r[1], {fs: 15, w: 700, fill: C.teal, anchor: "end"});
      rows.push(g1);
    });
    TX(pB, 690, 400, "same weights,", {fs: 12, fill: C.dim});
    TX(pB, 690, 418, "more passes, more AP", {fs: 12, fill: C.dim});
    return { update: function (t) {
      for (var k = 0; k < bars.length; k++) {
        var b = bars[k], e = ease(seg(t, 0.08 + b.gi*0.12, 0.5 + b.gi*0.12));
        var h = (b.v - 58) * 12.5 * e;
        b.el.setAttribute("height", h);
        b.el.setAttribute("y", 440 - h);
      }
      ann.setAttribute("opacity", ease(seg(t, 0.75, 0.9)));
      rows.forEach(function (r, i) { fade(r, t, 0.55 + i*0.09, 0.68 + i*0.09); });
    } };
  }

  step("Ground truth and Gaussian-noise slots alike are just box vectors; the forward process blurs them into noise over 1000 steps while the image stays fixed.", "Fig 1(c); Sec 3.1 - the image never enters the diffusion", buildReform);
  step("Training pads the GT set with Gaussian slots to 300, scales boxes by s, corrupts them at a random timestep, and matches predictions to GT with optimal transport before class + L1 losses.", "Algorithm 1; Table 4(a-b) - s = 2 and Gaussian padding each add AP", buildTrain);
  step("One image encoder pass feeds a 6-stage decoder reused at every timestep; a timestep embedding tells the shared stages which noise level they see.", "Fig 2; Sec 3.2 - encoder once, head reused x t", buildArch);
  step("At test time boxes start as noise; DDIM hops predict and re-noise them, while low-scoring boxes are replaced by fresh noise, so survivors converge onto objects.", "Algorithm 2; Table 4(c) - renewal + DDIM beat either alone", buildInfer);
  step("Because the box count is just the data size, the same trained weights gain AP when given more test-time boxes, and more diffusion steps also help - DETR and Sparse R-CNN stay flat.", "Table 1 (CrowdHuman zero-shot); Table 2 (steps)", buildResults);

  var svg, style, g, footerTx, indTx, capTx, playBtn, playing = false, raf = 0, t0 = 0, stepIx = 0;
  var current = null;

  function show(ix) {
    stepIx = clamp(ix, 0, STEPS.length - 1);
    while (g.firstChild) g.removeChild(g.firstChild);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, g);
    S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, g);
    TX(g, 40, 54, TITLE, {fs: 27, w: 800});
    TX(g, 40, 84, SUBTITLE, {fs: 15, fill: C.sub});
    current = STEPS[stepIx].build(g);
    footerTx = TX(g, 40, 522, STEPS[stepIx].footer, {fs: 14, fill: C.dim});
    indTx.textContent = (stepIx + 1) + " / " + STEPS.length;
    capTx.textContent = STEPS[stepIx].caption;
    t0 = 0;
    if (!playing) current.update(1);
  }

  function frame(now) {
    var t = clamp((now - t0) / DUR, 0, 1);
    current.update(playing ? t : 1);
    if (playing && t >= 1 && now - t0 > DUR + HOLD) {
      if (stepIx < STEPS.length - 1) { show(stepIx + 1); return; }
      playing = false; playBtn.textContent = "Play";
    }
    raf = requestAnimationFrame(frame);
  }

  var CSS = ".pwa-wrap{background:#0e1217;border-radius:12px;overflow:hidden}" +
    ".pwa-cap{padding:8px 40px;font-size:14px;color:#9aa8b6;min-height:20px}" +
    ".pwa-ctl{display:flex;gap:8px;padding:4px 40px 16px;align-items:center}" +
    ".pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:4px 14px;font-size:13px;cursor:pointer}" +
    ".pwa-ind{font-size:12px;color:#66737f;margin-left:auto}";

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    var wrap = document.createElement("div");
    wrap.className = "pwa-wrap";
    el.appendChild(wrap);
    svg = S("svg", {viewBox: "0 0 960 540", width: "100%"}, wrap);
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse"}, defs);
    S("path", {d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim}, mk);
    g = S("g", {}, svg);
    var cap = document.createElement("div");
    cap.className = "pwa-cap";
    wrap.appendChild(cap);
    capTx = cap;
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    wrap.appendChild(ctl);
    var prevBtn = document.createElement("button"); prevBtn.textContent = "Prev";
    playBtn = document.createElement("button"); playBtn.textContent = "Play";
    var nextBtn = document.createElement("button"); nextBtn.textContent = "Next";
    var ind = document.createElement("span"); ind.className = "pwa-ind";
    ctl.appendChild(prevBtn); ctl.appendChild(playBtn); ctl.appendChild(nextBtn); ctl.appendChild(ind);
    indTx = ind;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var q = new URLSearchParams(location.search).get("step");
    playing = !reduced && !q;
    show(q ? parseInt(q, 10) - 1 : 0);
    prevBtn.onclick = function () { show(stepIx - 1); };
    nextBtn.onclick = function () { show(stepIx + 1); };
    playBtn.onclick = function () {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = 0;
    };
    raf = requestAnimationFrame(frame);
    function destroy() {
      cancelAnimationFrame(raf);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (style.parentNode) style.parentNode.removeChild(style);
      el._pwaDestroy = null;
    }
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  window.PaperAnim = {mount: mount};
})();
