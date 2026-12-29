/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
// ===== Scene 1: two walls =====
step(
  "Feedforward 3D reconstruction hits two walls: quadratic attention and short training data.",
  "VBR dataset: 7 Rome sequences, 8,815-18,846 frames, up to 11.5 km",
  function (g) {
    var i, x;
    var strip = TX(g, 480, 118, "One VBR sequence: up to 18,846 frames spanning 11.5 km of Rome streets", {
      "font-size": 16, fill: C.sub, "text-anchor": "middle"
    });
    strip.setAttribute("opacity", 0);
    for (i = 0; i < 26; i++) {
      var r = S("rect", { x: 60 + i * 32.5, y: 130, width: 26, height: 34, rx: 4,
        fill: i < 13 ? C.blue : C.violet, opacity: 0.35 + 0.5 * ease(i / 25) }, g);
      r.setAttribute("opacity", 0);
    }
    var framesTx = TX(g, 480, 186, "full bidirectional attention over all of them = O(N^2): infeasible", {
      "font-size": 15, fill: C.dim, "text-anchor": "middle"
    });
    framesTx.setAttribute("opacity", 0);

    var lw = S("rect", { x: 60, y: 214, width: 405, height: 170, rx: 10, fill: "#141b23", stroke: C.red, "stroke-width": 1.6 }, g);
    var lt = TX(g, 80, 244, "Wall 1: architecture", { "font-size": 17, "font-weight": 700, fill: C.red });
    var l1b = TX(g, 80, 274, "DUSt3R / VGGT / pi3 attend over every frame", { "font-size": 15, fill: C.sub });
    var l2 = TX(g, 80, 296, "pair: cost grows quadratically, windows stay tiny.", { "font-size": 15, fill: C.sub });
    var curve = S("path", { d: "M 90 366 Q 200 360 260 340 T 440 236", stroke: C.red, "stroke-width": 2.2, fill: "none" }, g);
    var axl = TX(g, 90, 380, "0", { "font-size": 12, fill: C.dim });
    var axr = TX(g, 415, 380, "19k frames", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
    var ayt = TX(g, 430, 250, "O(N^2)", { "font-size": 13, fill: C.red, "text-anchor": "end" });

    var rw = S("rect", { x: 495, y: 214, width: 405, height: 170, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 1.6 }, g);
    var rt = TX(g, 515, 244, "Wall 2: data", { "font-size": 17, "font-weight": 700, fill: C.orange });
    var r1 = TX(g, 515, 274, "Every long-horizon dataset is small or simulated.", { "font-size": 15, fill: C.sub });
    var r2b = TX(g, 515, 296, "Training sequences are ~100-frame bubbles;", { "font-size": 15, fill: C.sub });
    var r3 = TX(g, 515, 318, "no kilometer-scale supervision exists.", { "font-size": 15, fill: C.sub });
    var bub = S("rect", { x: 515, y: 336, width: 120, height: 26, rx: 5, fill: C.orange, opacity: 0.4 }, g);
    var bubT = TX(g, 575, 353, "~128 frames", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    var gapT = TX(g, 655, 353, "... but inference wants 19,000", { "font-size": 13, fill: C.dim });

    var bot = TX(g, 480, 424, "Heuristic stitching (FastVGGT) dodges the cost wall but still collapses on large scenes.", {
      "font-size": 15, fill: C.sub, "text-anchor": "middle"
    });
    var bot2 = TX(g, 480, 452, "LoGeR: a learned hybrid memory, trained only on 128-frame sequences.", {
      "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle"
    });
    return {
      update: function (t) {
        strip.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        for (var j = 0; j < 26; j++) {
          g.children[1 + j].setAttribute("opacity", (0.35 + 0.5 * ease(j / 25)) * ease(clamp(t * 3 - 0.2 - j * 0.02, 0, 1)));
        }
        framesTx.setAttribute("opacity", ease(clamp(t * 3 - 0.9, 0, 1)));
        var e1 = ease(clamp(t * 3 - 1.2, 0, 1));
        lw.setAttribute("opacity", e1); lt.setAttribute("opacity", e1);
        l1b.setAttribute("opacity", e1); l2.setAttribute("opacity", e1);
        ayt.setAttribute("opacity", e1);
        curve.setAttribute("opacity", ease(clamp(t * 3 - 1.4, 0, 1)));
        axl.setAttribute("opacity", e1); axr.setAttribute("opacity", e1);
        var e2 = ease(clamp(t * 3 - 1.6, 0, 1));
        rw.setAttribute("opacity", e2); rt.setAttribute("opacity", e2);
        r1.setAttribute("opacity", e2); r2b.setAttribute("opacity", e2); r3.setAttribute("opacity", e2);
        bub.setAttribute("opacity", 0.4 * ease(clamp(t * 3 - 1.8, 0, 1)));
        bubT.setAttribute("opacity", ease(clamp(t * 3 - 1.8, 0, 1)));
        gapT.setAttribute("opacity", ease(clamp(t * 3 - 1.9, 0, 1)));
        bot.setAttribute("opacity", ease(clamp(t * 3 - 2.0, 0, 1)));
        bot2.setAttribute("opacity", ease(clamp(t * 3 - 2.0, 0, 1)));
      }
    };
  }
);

// ===== Scene 2: chunked pipeline =====
step(
  "The video is split into overlapping chunks; one block stack processes each chunk.",
  "Inference: chunk 64 (short) / 32 (KITTI) / 48 (VBR), overlap 3 frames",
  function (g) {
    var i;
    var vt = TX(g, 105, 130, "video", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    var chunks = [], cl = [];
    for (i = 0; i < 3; i++) {
      var r = box(g, 40 + i * 95, 145, 80, 46, C.blue, "");
      chunks.push(r);
      var t1 = TX(g, 80 + i * 95, 165, "C" + (i + 1), { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var t2 = TX(g, 80 + i * 95, 183, i === 2 ? "..." : "frames", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      cl.push(t1); cl.push(t2);
      if (i < 2) {
        var ov = TX(g, 132 + i * 95, 208, "overlap", { "font-size": 11, fill: C.orange, "text-anchor": "middle" });
        cl.push(ov);
      }
    }
    arrow(g, 322, 168, 336, 168, C.dim);
    var blk = TX(g, 470, 130, "residual blocks (repeat)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    var layers = ["1  per-frame attention", "2  SWA at 4 depths", "3  TTT apply (read W)", "4  TTT update (write W)", "5  chunk bi-attention"];
    var lr = [];
    for (i = 0; i < 5; i++) {
      lr.push(box(g, 340, 145 + i * 56, 260, 46, i === 1 ? C.teal : (i === 2 || i === 3 ? C.violet : C.blue), ""));
      var lt = TX(g, 470, 168 + i * 56, layers[i], {
        "font-size": 15, fill: C.ink, "text-anchor": "middle",
        "font-weight": (i === 1 || i === 2 || i === 3) ? 700 : "normal"
      });
      lr.push(lt);
    }
    var wl = TX(g, 606, 238, "fast weights W", { "font-size": 14, fill: C.violet });
    var wr1 = arrow(g, 600, 262, 636, 284, C.violet);
    var wr2 = arrow(g, 636, 292, 600, 314, C.violet);
    arrow(g, 600, 400, 700, 400, C.dim);
    var d1 = box(g, 700, 330, 200, 46, C.teal, "pointmap decoder");
    var d2 = box(g, 700, 390, 200, 46, C.teal, "camera pose decoder");
    var out = TX(g, 480, 462, "dense 3D pointmaps + poses per frame, chunk after chunk, in one global frame", {
      "font-size": 15, fill: C.sub, "text-anchor": "middle"
    });
    var all = [vt].concat(cl).concat([blk, wl]).concat(lr).concat([out]);
    return {
      update: function (t) {
        for (var j = 0; j < all.length; j++) {
          all[j].setAttribute("opacity", ease(clamp(t * 3 - 0.1 * j, 0, 1)));
        }
        d1.setAttribute("opacity", ease(clamp(t * 3 - 1.4, 0, 1)));
        d2.setAttribute("opacity", ease(clamp(t * 3 - 1.5, 0, 1)));
      }
    };
  }
);// ===== Scene 3: hybrid memory in one block =====
step(
  "One block carries two memories: SWA glues chunk seams losslessly; TTT compresses history into weights.",
  "Equations (4)-(6): SWA over [LN(H^C-m-1); LN(H^C-m)], TTT apply and update",
  function (g) {
    var i;
    var cp1 = S("rect", { x: 70, y: 150, width: 300, height: 130, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6 }, g);
    var cp1t = TX(g, 220, 178, "chunk C(m-1)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var f1 = [];
    for (i = 0; i < 6; i++) f1.push(S("rect", { x: 92 + i * 45, y: 200, width: 36, height: 40, rx: 4, fill: C.blue, "fill-opacity": 0.55 }, g));
    var cp1s = TX(g, 220, 262, "tokens H^C(m-1)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

    var cp2 = S("rect", { x: 590, y: 150, width: 300, height: 130, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, g);
    var cp2t = TX(g, 740, 178, "chunk C(m)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var f2 = [];
    for (i = 0; i < 6; i++) f2.push(S("rect", { x: 612 + i * 45, y: 200, width: 36, height: 40, rx: 4, fill: C.teal, "fill-opacity": 0.55 }, g));
    var cp2s = TX(g, 740, 262, "tokens H^C(m)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

    var swaG = S("g", {}, g); arrow(swaG, 370, 196, 590, 196, C.teal);
    var swa2G = S("g", {}, g); arrow(swa2G, 590, 224, 370, 224, C.teal);
    var swaT = TX(g, 480, 130, "SWA at 4 depths: lossless local memory", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var swaT2 = TX(g, 480, 250, "each token sees chunk C(m-1)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

    var cyl = S("ellipse", { cx: 480, cy: 392, rx: 120, ry: 30, fill: "#141b23", stroke: C.violet, "stroke-width": 1.8 }, g);
    var cylT = TX(g, 480, 398, "fast weights W", { "font-size": 16, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
    var apG = S("g", {}, g); arrow(apG, 430, 366, 382, 312, C.violet);
    var apT = TX(g, 218, 300, "apply: read history", { "font-size": 14, fill: C.violet });
    var apS = TX(g, 218, 320, "H = H + f_W(LN(H))", { "font-size": 13, fill: C.dim });
    var upG = S("g", {}, g); arrow(upG, 578, 312, 530, 366, C.orange);
    var upT = TX(g, 606, 300, "update: write chunk", { "font-size": 14, fill: C.orange });
    var upS = TX(g, 606, 320, "W(m+1) = U(W(m); H)", { "font-size": 13, fill: C.dim });
    var bot = TX(g, 480, 462, "compressed global context: coarse geometry and scene scale, unbounded reach, fixed-size state", {
      "font-size": 14, fill: C.sub, "text-anchor": "middle"
    });
    var all = [cp1, cp1t, cp1s, cp2, cp2t, cp2s, swaT, swaT2, cyl, cylT, apT, apS, upT, upS, bot].concat(f1).concat(f2);
    return {
      update: function (t) {
        for (var j = 0; j < all.length; j++) {
          all[j].setAttribute("opacity", ease(clamp(t * 3 - 0.08 * j, 0, 1)));
        }
        var e3 = ease(clamp(t * 3 - 0.8, 0, 1));
        swaG.setAttribute("opacity", e3); swa2G.setAttribute("opacity", e3);
        var e4 = ease(clamp(t * 3 - 1.2, 0, 1));
        apG.setAttribute("opacity", e4); upG.setAttribute("opacity", e4);
      }
    };
  }
);// ===== Scene 4: train short, infer long =====
step(
  "A curriculum grows context from 48 to 128 frames; at inference the same memory reads 19,000.",
  "Training: 25k steps on 32 H100s + 15k on 32 H200s, ~4 GPU-days total",
  function (g) {
    var i;
    var ctr = makeCounters(g, [
      { x: 240, c: C.blue, label: "frames trained on" },
      { x: 480, c: C.teal, label: "frames inferred on" },
      { x: 720, c: C.orange, label: "VBR accuracy gain" }
    ]);
    ctr.hide(1);
    var ax = S("line", { x1: 90, y1: 316, x2: 880, y2: 316, stroke: C.line, "stroke-width": 2 }, g);
    var marks = [
      { x: 150, t: "48 frames", s: "stage 1 start", c: C.blue },
      { x: 340, t: "128 frames", s: "stage 2 end", c: C.blue },
      { x: 560, t: "1,000", s: "unseen", c: C.teal },
      { x: 790, t: "19,000", s: "unseen", c: C.teal }
    ];
    var mk = [];
    for (i = 0; i < marks.length; i++) {
      mk.push(S("circle", { cx: marks[i].x, cy: 316, r: 6, fill: marks[i].c }, g));
      mk.push(TX(g, marks[i].x, 296, marks[i].t, { "font-size": 15, "font-weight": 700, fill: marks[i].c, "text-anchor": "middle" }));
      mk.push(TX(g, marks[i].x, 340, marks[i].s, { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
    }
    var s1 = box(g, 100, 160, 280, 90, C.blue, "");
    var s1t = TX(g, 240, 188, "Stage 1: H100, 25k steps", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var s1b = TX(g, 240, 210, "fixed 48-frame sequences,", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var s1c = TX(g, 240, 228, "chunk size shrinks 12 -> 4", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var s2 = box(g, 400, 160, 280, 90, C.blue, "");
    var s2t = TX(g, 540, 188, "Stage 2: H200, 15k steps", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var s2b = TX(g, 540, 210, "sequences grow to 128 frames,", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var s2c = TX(g, 540, 228, "chunk 12 -> 8, overlap 3 -> 2", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 380, 205, 400, 205, C.dim);
    var bigG = S("g", {}, g); arrow(bigG, 690, 250, 720, 306, C.teal);
    var bigT = TX(g, 745, 232, "extrapolate", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var rst = TX(g, 480, 372, "At inference: chunk 32-64, fast weights reset every 5 windows so slow errors never compound.", {
      "font-size": 15, fill: C.sub, "text-anchor": "middle"
    });
    var gain = TX(g, 480, 398, "VBR: 55.2% more accurate than prior methods over 1k-19k frame sequences.", {
      "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle"
    });
    var all = [ax, s1, s1t, s1b, s1c, s2, s2t, s2b, s2c, bigT, rst, gain].concat(mk);
    return {
      update: function (t) {
        for (var j = 0; j < all.length; j++) {
          all[j].setAttribute("opacity", ease(clamp(t * 3 - 0.06 * j, 0, 1)));
        }
        var e3 = ease(clamp(t * 3 - 0.7, 0, 1));
        bigG.setAttribute("opacity", e3);
        ctr.hide(ease(clamp(t * 2.6 - 1.2, 0, 1)));
        var e = ease(clamp(t * 1.4, 0, 1));
        if (e > 0.95) ctr.set(["128", "19,000", "55.2%"]);
      }
    };
  }
);

// ===== Scene 5: headline result =====
step(
  "Kilometer-scale KITTI: 18.65 m average ATE in one forward pass, beating optimization-based SLAM.",
  "Table 2: KITTI ATE (m, lower is better), sequences up to 4,661 frames / 5.1 km",
  function (g) {
    var ctr = makeCounters(g, [
      { x: 240, c: C.teal, label: "LoGeR* ATE, KITTI (m)" },
      { x: 480, c: C.orange, label: "vs TTT3R reduction" },
      { x: 720, c: C.blue, label: "FPS on 1x A100" }
    ]);
    ctr.hide(1);
    var rows = [
      ["InfiniteVGGT", 206.78],
      ["CUT3R", 91.62],
      ["TTT3R", 72.86],
      ["Pi3-Chunk", 52.07],
      ["VGGT-Long (opt.)", 27.64],
      ["LoGeR (ours)", 25.44],
      ["LoGeR* (ours)", 18.65]
    ];
    var lo = 0, hi = 220, wMax = 360, x0 = 340, y0 = 120, rh = 32;
    var bars = [], lbls = [];
    for (var i = 0; i < rows.length; i++) {
      var ours = i >= rows.length - 2;
      var col = i === rows.length - 1 ? C.teal : (ours ? C.blue : C.red);
      TX(g, x0 - 12, y0 + i * rh + 17, rows[i][0], {
        fill: ours ? C.ink : C.sub, "font-size": 14, "text-anchor": "end",
        "font-weight": ours ? "bold" : "normal"
      });
      bars.push(S("rect", { x: x0, y: y0 + i * rh, width: 0.1, height: 21, rx: 3, fill: col, opacity: ours ? 0.95 : 0.5 }, g));
      var lbl = TX(g, x0 + 10, y0 + i * rh + 17, "", { fill: ours ? C.teal : C.sub, "font-size": 14, "font-weight": "bold" });
      lbl.setAttribute("opacity", 0);
      lbls.push(lbl);
    }
    var acid = TX(g, 480, 366, "optimization-based VGGT-Long: 27.64 m, beaten by 32.5%; DROID-SLAM: 100.28 m", {
      fill: C.ink, "font-size": 15, "text-anchor": "middle", opacity: 0
    });
    var note = TX(g, 480, 392, "VBR up to 19k frames: LoGeR* 31.75 m vs 70.81 m TTT3R; 7-Scenes: 69.2% better Chamfer", {
      fill: C.dim, "font-size": 14, "text-anchor": "middle", opacity: 0
    });
    return {
      update: function (t) {
        ctr.hide(ease(clamp(t * 2.6 - 1.2, 0, 1)));
        var e = ease(clamp(t * 1.4, 0, 1));
        for (var i = 0; i < rows.length; i++) {
          var w = rows[i][1] / hi * wMax * ease(clamp(t * 1.8 - i * 0.1, 0, 1));
          bars[i].setAttribute("width", Math.max(w, 0.1));
          lbls[i].setAttribute("x", x0 + Math.max(w, 0.1) + 8);
          lbls[i].setAttribute("opacity", ease(clamp(t * 1.8 - i * 0.1, 0, 1)));
          lbls[i].textContent = rows[i][1].toFixed(2);
        }
        acid.setAttribute("opacity", ease(clamp(t * 3 - 1.0, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 3 - 1.3, 0, 1)));
        if (e > 0.95) ctr.set(["18.65", "74%", "12.1"]);
      }
    };
  }
);
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LoGeR: hybrid memory for kilometer-scale 3D", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chunked reconstruction with lossless local + compressed global memory scales feedforward 3D to 19k frames.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();