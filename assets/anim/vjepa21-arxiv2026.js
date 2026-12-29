(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg:"#0e1217", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0", purple:"#c084fc", pink:"#f9a8d4", panel:"#141b23"};
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, opts) {
    opts = opts || {};
    var t = S("text", {x:x, y:y, "font-size":opts.fs || 14, "font-weight":opts.w || 400, fill:opts.fill || C.ink, "text-anchor":opts.anchor || "start"}, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(items, t) {
    for (var i = 0; i < items.length; i++) {
      var o = ease((t - items[i].at) * 4);
      var els = items[i].els;
      for (var j = 0; j < els.length; j++) els[j].setAttribute("opacity", o);
    }
  }
  function panel(g, x, y, w, h, label, color) {
    var gp = S("g", {}, g);
    S("rect", {x:x, y:y, width:w, height:h, rx:10, fill:C.panel, stroke:color || C.line, "stroke-width":1.4}, gp);
    if (label) TX(gp, x + 14, y + 24, label, {fs:14, w:700, fill:color || C.sub});
    return gp;
  }
  function chip(g, x, y, str, color, fs) {
    fs = fs || 13;
    var w = str.length * fs * 0.62 + 22;
    var gp = S("g", {}, g);
    S("rect", {x:x, y:y, width:w, height:fs + 14, rx:(fs + 14) / 2, fill:"none", stroke:color, "stroke-width":1.3}, gp);
    TX(gp, x + 11, y + fs + 3, str, {fs:fs, fill:color});
    return gp;
  }
  function arrow(g, x1, y1, x2, y2, color, markerId, dash) {
    return S("line", {x1:x1, y1:y1, x2:x2, y2:y2, stroke:color || C.sub, "stroke-width":1.6, "marker-end":"url(#" + markerId + ")", "stroke-dasharray":dash || "none"}, g);
  }
  function bar(g, x, yTop, w, yBase, color, valTx, label) {
    var h = yBase - yTop;
    var gp = S("g", {}, g);
    S("rect", {x:x, y:yTop, width:w, height:h, rx:3, fill:color}, gp);
    if (valTx) TX(gp, x + w / 2, yTop - 6, valTx, {fs:11, fill:C.ink, anchor:"middle"});
    if (label) TX(gp, x + w / 2, yBase + 16, label, {fs:10, fill:C.sub, anchor:"middle"});
    return gp;
  }

  var STEPS = [
    {
      cap: "V-JEPA base objective: predict only the masked tokens",
      foot: "Eq. 1: context tokens go through the encoder, the predictor fills in masked positions, and targets come from a stop-gradient EMA teacher.",
      build: function (g, t) {
        var gx = 70, gy = 150, ps = 26, gap = 3;
        var masked = [1, 4, 7, 10, 13, 16, 19, 22];
        var cells = [], mcell = [];
        for (var r = 0; r < 4; r++) {
          for (var cI = 0; cI < 6; cI++) {
            var i = r * 6 + cI, x = gx + cI * (ps + gap), y = gy + r * (ps + gap);
            var isM = masked.indexOf(i) >= 0;
            var el = S("rect", {x:x, y:y, width:ps, height:ps, rx:4, fill:isM ? "none" : C.teal, "fill-opacity":0.25, stroke:isM ? C.red : C.teal, "stroke-width":1.3}, g);
            if (isM) { TX(g, x + ps / 2, y + ps / 2 + 4, "?", {fs:12, fill:C.red, anchor:"middle"}); mcell.push(el); }
            else cells.push(el);
          }
        }
        var capTx = TX(g, gx, gy - 12, "video clip — red = masked, teal = context", {fs:12, fill:C.sub});
        var enc = panel(g, 320, 140, 190, 90, "context encoder fθ", C.teal);
        var encT = TX(g, 340, 200, "visible patches → embeddings x_ctx", {fs:12, fill:C.sub});
        arrow(g, 260, 195, 318, 185, C.teal, "arrT");
        var pred = panel(g, 320, 270, 190, 90, "predictor", C.blue);
        var predT = TX(g, 340, 330, "(x_ctx , masked idx M) → prediction yhat", {fs:11.5, fill:C.sub});
        arrow(g, 415, 232, 415, 268, C.teal, "arrT");
        var tgt = panel(g, 640, 200, 260, 100, "target (teacher)", C.purple);
        var tgtT = TX(g, 660, 250, "y = sg( EMA encoder( full video ) )", {fs:12, fill:C.sub});
        var tgtT2 = TX(g, 660, 270, "no gradient flows to the teacher", {fs:11, fill:C.dim});
        arrow(g, 512, 310, 638, 262, C.purple, "arrP");
        var loss = S("g", {}, g);
        S("rect", {x:320, y:400, width:580, height:52, rx:8, fill:"none", stroke:C.orange, "stroke-width":1.5}, loss);
        TX(loss, 340, 424, "L_predict = | y − predictor(x_ctx, M) |", {fs:15, w:700, fill:C.orange});
        TX(loss, 340, 442, "Eq. 1 — L1 loss on masked positions only", {fs:11, fill:C.sub});
        arrow(g, 700, 302, 640, 398, C.orange, "arrS");
        arrow(g, 430, 362, 430, 398, C.blue, "arrB");
        fade([
          {at:0.0, els:[capTx].concat(cells).concat(mcell)},
          {at:0.2, els:[enc, encT]},
          {at:0.4, els:[pred, predT]},
          {at:0.6, els:[tgt, tgtT, tgtT2]},
          {at:0.8, els:[loss]}
        ], t);
      }
    },
    {
      cap: "Diagnosis: the dense features are noisy",
      foot: "A frozen linear probe reaches only 22.2 mIoU on ADE20K; context tokens behave like register tokens and absorb global information.",
      build: function (g, t) {
        var p1 = panel(g, 40, 110, 420, 330, "frozen features → PCA map", C.red);
        var rnd = [0.2,0.8,0.3,0.9,0.1,0.7,0.4,0.6,0.95,0.25,0.55,0.15,0.85,0.35,0.65,0.45];
        var sq = [];
        for (var i = 0; i < 16; i++) {
          var x = 80 + (i % 4) * 52, y = 160 + Math.floor(i / 4) * 52;
          sq.push(S("rect", {x:x, y:y, width:46, height:46, rx:4, fill:C.blue, "fill-opacity":rnd[i], stroke:C.line, "stroke-width":1}, g));
        }
        var n1 = TX(g, 80, 388, "no object-shaped structure — each patch looks unrelated", {fs:12, fill:C.sub});
        var q1 = chip(g, 300, 145, "ADE20K probe: 22.2 mIoU", C.red, 12);
        var q2 = chip(g, 300, 185, "NYUv2: 0.682 RMSE", C.red, 12);
        var p2 = panel(g, 500, 110, 420, 330, "why? the register-token effect", C.orange);
        var n = 25, tg = [];
        for (var r = 0; r < 5; r++) {
          for (var cI = 0; cI < 5; cI++) {
            var cx = 560 + cI * 34, cy = 170 + r * 34;
            var isC = (r === 2 && cI === 2);
            tg.push(S("circle", {cx:cx + 12, cy:cy + 12, r:isC ? 12 : 8, fill:isC ? C.orange : C.teal, "fill-opacity":isC ? 0.9 : 0.35, stroke:isC ? C.orange : C.line, "stroke-width":isC ? 2 : 1}, g));
          }
        }
        var lab = TX(g, 560, 372, "center context token = global aggregator", {fs:12.5, w:700, fill:C.orange});
        var lab2 = TX(g, 560, 394, "it hoards global info instead of local scene content,", {fs:12, fill:C.sub});
        var lab3 = TX(g, 560, 412, "so neighboring patches never get their own summary", {fs:12, fill:C.sub});
        var arrs = [];
        for (var k = 0; k < 8; k++) {
          var a = k * Math.PI / 4;
          arrs.push(arrow(g, 632 + 60 * Math.cos(a), 238 + 60 * Math.sin(a), 632 + 24 * Math.cos(a), 238 + 24 * Math.sin(a), C.orange, "arrS"));
        }
        fade([
          {at:0.0, els:[p1, n1].concat(sq)},
          {at:0.2, els:[q1]},
          {at:0.32, els:[q2]},
          {at:0.45, els:[p2]},
          {at:0.6, els:tg},
          {at:0.75, els:arrs},
          {at:0.85, els:[lab, lab2, lab3]}
        ], t);
      }
    },
    {
      cap: "Fix: weight the context loss by distance to masked patches",
      foot: "Eq. 3 gives each context token a weight lambda_i = lambda / sqrt(d_min(i, M)); nearby tokens matter most, and a warmup keeps early training stable.",
      build: function (g, t) {
        var p1 = panel(g, 40, 110, 400, 250, "distance rings around masked patch M", C.blue);
        var gx = 100, gy = 150, ps = 32, gap = 4, rings = [];
        for (var r = 0; r < 5; r++) {
          for (var cI = 0; cI < 5; cI++) {
            var x = gx + cI * (ps + gap), y = gy + r * (ps + gap);
            var d = Math.max(Math.abs(r - 2), Math.abs(cI - 2));
            var col = d === 0 ? C.red : (d === 1 ? C.blue : (d === 2 ? C.teal : C.dim));
            var fo = d === 0 ? 0.5 : (d === 1 ? 0.55 : (d === 2 ? 0.3 : 0.12));
            var el = S("rect", {x:x, y:y, width:ps, height:ps, rx:4, fill:col, "fill-opacity":fo, stroke:col, "stroke-width":1.2}, g);
            if (d === 0) TX(g, x + ps / 2, y + ps / 2 + 5, "M", {fs:13, w:700, fill:C.red, anchor:"middle"});
            rings.push({el:el, d:d});
          }
        }
        var lg = [];
        var names = ["d = 1  (weight 1.00 lambda)", "d = 2  (0.71 lambda)", "d = 3  (0.58 lambda)"];
        var cols = [C.blue, C.teal, C.dim];
        for (var i = 0; i < 3; i++) {
          var lgi = S("g", {}, g);
          S("rect", {x:100 + i * 105, y:335, width:14, height:14, rx:3, fill:cols[i], "fill-opacity":0.5, stroke:cols[i], "stroke-width":1}, lgi);
          TX(lgi, 120 + i * 105, 347, names[i], {fs:10.5, fill:C.sub});
          lg.push(lgi);
        }
        var p2 = panel(g, 480, 110, 440, 250, "weights decay with 1 / sqrt(d)", C.orange);
        var eq = TX(g, 500, 150, "lambda_i = lambda / sqrt(d_min(i, M))", {fs:16, w:700, fill:C.orange});
        var eq2 = TX(g, 500, 172, "Eq. 3 — d_min = distance to the nearest masked patch", {fs:11, fill:C.sub});
        var yBase = 330, ws = [1.0, 0.71, 0.58, 0.5], ds = ["d=1", "d=2", "d=3", "d=4"];
        var bars = [];
        for (var b = 0; b < 4; b++) {
          bars.push(bar(g, 520 + b * 95, yBase - ws[b] * 110, 56, yBase, b === 0 ? C.orange : C.blue, (ws[b]).toFixed(2), ds[b]));
        }
        var q1 = chip(g, 40, 390, "lambda = 0.5 for video · 0.7 for images", C.blue, 13);
        var q2 = chip(g, 40, 430, "Eq. 2: the context loss uses the same weights", C.teal, 13);
        var q3 = chip(g, 40, 470 - 8, "warmup ramps weights over 50–100 epochs", C.purple, 13);
        fade([
          {at:0.0, els:[p1].concat(rings.map(function (r) { return r.el; }))},
          {at:0.2, els:lg},
          {at:0.35, els:[p2, eq, eq2]},
          {at:0.55, els:[bars[0]]},
          {at:0.65, els:[bars[1]]},
          {at:0.75, els:[bars[2]]},
          {at:0.85, els:[bars[3]]},
          {at:0.5, els:[q1]},
          {at:0.62, els:[q2]},
          {at:0.74, els:[q3]}
        ], t);
      }
    },
    {
      cap: "Deep self-supervision: losses at four encoder levels",
      foot: "Predict and context losses are applied at taps from blocks 12, 24, 36, 48 and the final level; fused with an MLP, they recover global accuracy.",
      build: function (g, t) {
        var p1 = panel(g, 40, 110, 300, 350, "video encoder (ViT)", C.teal);
        var taps = [12, 24, 36, 48];
        var blocks = [];
        for (var i = 0; i < 9; i++) {
          var y = 150 + i * 32;
          var isTap = (i === 1 || i === 3 || i === 5 || i === 7);
          var el = S("rect", {x:80, y:y, width:180, height:22, rx:5, fill:isTap ? C.teal : C.panel, "fill-opacity":isTap ? 0.35 : 1, stroke:isTap ? C.teal : C.line, "stroke-width":isTap ? 1.8 : 1}, g);
          blocks.push(el);
          if (i === 0) TX(g, 270, y + 15, "block 1", {fs:11, fill:C.dim});
          if (isTap) TX(g, 270, y + 15, "tap @ " + taps[(i - 1) / 2], {fs:12, w:700, fill:C.teal});
          if (i === 8) TX(g, 270, y + 15, "final level L", {fs:11, w:700, fill:C.blue});
        }
        var fus = panel(g, 400, 150, 250, 220, "multi-level fusion", C.orange);
        var f1 = TX(g, 420, 195, "e = MLP( concat(e12, e24,", {fs:12.5, fill:C.ink});
        var f2 = TX(g, 420, 215, "e36, e48, eL) )", {fs:12.5, fill:C.ink});
        var f3 = TX(g, 420, 250, "each level feeds the predictor", {fs:12, fill:C.sub});
        var f4 = TX(g, 420, 270, "and the weighted context loss", {fs:12, fill:C.sub});
        var los = panel(g, 710, 150, 210, 220, "both losses × 4", C.purple);
        var l1 = TX(g, 730, 195, "L_predict(e, level)", {fs:12.5, fill:C.purple});
        var l2 = TX(g, 730, 218, "L_context(e, level)", {fs:12.5, fill:C.purple});
        var l3 = TX(g, 730, 255, "deep supervision stops", {fs:11.5, fill:C.sub});
        var l4 = TX(g, 730, 273, "features from collapsing", {fs:11.5, fill:C.sub});
        var ar1 = arrow(g, 342, 250, 398, 250, C.teal, "arrT");
        var ar2 = arrow(g, 652, 250, 708, 250, C.orange, "arrS");
        var q1 = chip(g, 400, 400, "recovers global accuracy: SSv2 72.1 · IN1K 80.8", C.teal, 13);
        var q2 = chip(g, 400, 440, "dense quality keeps improving (Table 1)", C.blue, 13);
        fade([
          {at:0.0, els:[p1].concat(blocks)},
          {at:0.3, els:[ar1]},
          {at:0.4, els:[fus, f1, f2]},
          {at:0.55, els:[f3, f4]},
          {at:0.65, els:[ar2]},
          {at:0.72, els:[los, l1, l2]},
          {at:0.82, els:[l3, l4]},
          {at:0.88, els:[q1]},
          {at:0.94, els:[q2]}
        ], t);
      }
    },
    {
      cap: "The full recipe: data, tokenizer, and a 2B cool-down",
      foot: "VisionMix163M replaces ImageNet-1K with LVD-142M, one tokenizer handles images and video, and a cool-down stage lifts resolution and frame count.",
      build: function (g, t) {
        var p1 = panel(g, 40, 110, 280, 300, "data: VisionMix163M", C.blue);
        var d1 = TX(g, 60, 152, "LVD-142M replaces ImageNet-1K", {fs:12, fill:C.ink});
        var d2 = TX(g, 60, 172, "re-weighted mixture:", {fs:11.5, fill:C.sub});
        var rb = [];
        var wB = [0.056, 0.170, 0.188, 0.720];
        var names = ["SSv2 before", "SSv2 after", "YT-1B before", "YT-1B after"];
        for (var i = 0; i < 4; i++) {
          var y = 200 + i * 40;
          var el = S("g", {}, g);
          TX(el, 60, y + 12, names[i], {fs:10.5, fill:C.sub});
          S("rect", {x:150, y:y, width:100 * wB[i] / 0.72, height:16, rx:3, fill:(i % 2 ? C.teal : C.dim), "fill-opacity":0.7}, el);
          TX(el, 150 + 100 * wB[i] / 0.72 + 6, y + 12, wB[i].toFixed(3), {fs:10, fill:C.ink});
          rb.push(el);
        }
        var d3 = chip(g, 60, 372 - 20, "batch: 2304 images + 128 clips", C.blue, 11.5);
        var p2 = panel(g, 350, 110, 260, 300, "multi-modal tokenizer", C.teal);
        var t1 = TX(g, 370, 152, "video: 3D conv", {fs:12.5, w:700, fill:C.ink});
        var t1b = TX(g, 370, 172, "16 × 16 × 2 (spatial × time)", {fs:11.5, fill:C.sub});
        var t2 = TX(g, 370, 210, "image: 2D conv", {fs:12.5, w:700, fill:C.ink});
        var t2b = TX(g, 370, 230, "16 × 16 (spatial only)", {fs:11.5, fill:C.sub});
        var t3 = chip(g, 370, 260, "+ modality token", C.teal, 12);
        var t4 = TX(g, 370, 310, "one encoder, two modalities", {fs:11.5, fill:C.sub});
        var t5 = TX(g, 370, 328, "patch 16 · tubelet 2", {fs:11.5, fill:C.sub});
        var p3 = panel(g, 640, 110, 280, 300, "model & schedule", C.orange);
        var s1 = TX(g, 660, 152, "ViT-L 300M → ViT-G 2B", {fs:13, w:700, fill:C.orange});
        var s2 = TX(g, 660, 180, "135k iters, LR 1e-4 → 5.25e-4", {fs:11.5, fill:C.sub});
        var s3 = TX(g, 660, 214, "cool-down (12k iters):", {fs:12, w:700, fill:C.ink});
        var s4 = TX(g, 660, 236, "video: 64 frames @ 384 px", {fs:11.5, fill:C.sub});
        var s5 = TX(g, 660, 256, "images: 512 px", {fs:11.5, fill:C.sub});
        var s6 = TX(g, 660, 290, "predictor: 24 blocks, emb 384", {fs:11.5, fill:C.sub});
        var s7 = TX(g, 660, 310, "EMA momentum 0.99925", {fs:11.5, fill:C.sub});
        var q1 = chip(g, 40, 440, "distillation: frozen teacher, final layer only, 12-block predictor → ViT-L 76.5 SSv2 (Table 11)", C.purple, 11.5);
        fade([
          {at:0.0, els:[p1, d1, d2]},
          {at:0.15, els:[rb[0]]},
          {at:0.25, els:[rb[1]]},
          {at:0.35, els:[rb[2]]},
          {at:0.45, els:[rb[3]]},
          {at:0.55, els:[d3]},
          {at:0.5, els:[p2, t1, t1b, t2, t2b]},
          {at:0.62, els:[t3, t4, t5]},
          {at:0.65, els:[p3, s1, s2]},
          {at:0.78, els:[s3, s4, s5]},
          {at:0.88, els:[s6, s7]},
          {at:0.94, els:[q1]}
        ], t);
      }
    },
    {
      cap: "Results: dense features catch up with globals",
      foot: "Table 1: every ingredient lifts both global and dense metrics; Table 8: dense RMSE 0.307 matches DINOv3-7B; Table 6: robot pick succeeds 80% of the time.",
      build: function (g, t) {
        var p1 = panel(g, 40, 110, 540, 340, "Table 1 — V-JEPA 2 → 2.1", C.teal);
        var groups = [["IN-1K", 82.2, 85.5], ["SSv2", 72.8, 77.7], ["ADE20K probe", 22.2, 47.9]];
        var yBase = 380, sc = 2.6, bars = [];
        for (var i = 0; i < 3; i++) {
          var x0 = 90 + i * 165;
          bars.push(bar(g, x0, yBase - groups[i][1] * sc, 52, yBase, C.dim, String(groups[i][1]), groups[i][0]));
          bars.push(bar(g, x0 + 60, yBase - groups[i][2] * sc, 52, yBase, C.teal, String(groups[i][2]), ""));
          TX(g, x0 + 60, yBase + 16, "2.1", {fs:10, fill:C.teal, anchor:"middle"});
          TX(g, x0, yBase + 30, "", {fs:10});
        }
        var lg1 = S("g", {}, g);
        S("rect", {x:90, y:418, width:14, height:12, rx:3, fill:C.dim}, lg1);
        TX(lg1, 110, 428, "V-JEPA 2 (base objective)", {fs:11, fill:C.sub});
        S("rect", {x:300, y:418, width:14, height:12, rx:3, fill:C.teal}, lg1);
        TX(lg1, 320, 428, "V-JEPA 2.1 (full recipe)", {fs:11, fill:C.sub});
        var q1 = chip(g, 610, 130, "NYUv2 RMSE 0.307 ≈ DINOv3-7B 0.309 (Table 8)", C.orange, 12);
        var q2 = chip(g, 610, 172, "robot grasp: 60% → 80% success (Table 6)", C.blue, 12);
        var q3 = chip(g, 610, 214, "Ego4D STA: 7.71 mAP All (Table 4)", C.purple, 12);
        var q4 = chip(g, 610, 256, "navigation: 10.6 s vs 103.2 s (10× faster)", C.teal, 12);
        var q5 = chip(g, 610, 298, "PerceptionTest 83.1 · SSv2 77.7 · IN-1K 85.5", C.pink, 12);
        fade([
          {at:0.0, els:[p1]},
          {at:0.15, els:[bars[0], bars[1]]},
          {at:0.3, els:[bars[2], bars[3]]},
          {at:0.45, els:[bars[4], bars[5]]},
          {at:0.55, els:[lg1]},
          {at:0.6, els:[q1]},
          {at:0.7, els:[q2]},
          {at:0.8, els:[q3]},
          {at:0.88, els:[q4]},
          {at:0.95, els:[q5]}
        ], t);
      }
    }
  ];
  var rootEl = null, svg = null, stage = null, subTx = null, footerTx = null;
  var idx = 0, playing = true, t0 = 0, raf = 0;
  var DUR = 2600, HOLD = 500;

  function mount(root) {
    rootEl = root;
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:100%;height:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;";
    svg = S("svg", {viewBox:"0 0 960 540", width:"100%", height:"100%"}, wrap);
    var defs = S("defs", {}, svg);
    var mk = [["arrS", C.sub], ["arrT", C.teal], ["arrR", C.red], ["arrP", C.purple], ["arrB", C.blue]];
    for (var i = 0; i < mk.length; i++) {
      var mkr = S("marker", {id:mk[i][0], viewBox:"0 0 10 10", refX:9, refY:5, markerWidth:7, markerHeight:7, orient:"auto-start-reverse"}, defs);
      S("path", {d:"M0 0 L10 5 L0 10 z", fill:mk[i][1]}, mkr);
    }
    S("rect", {x:0, y:0, width:960, height:540, fill:C.bg}, svg);
    TX(svg, 40, 54, "V-JEPA 2.1", {fs:33, w:800, fill:C.ink});
    subTx = TX(svg, 40, 84, "", {fs:17, fill:C.sub});
    S("line", {x1:40, y1:496, x2:920, y2:496, stroke:C.line, "stroke-width":1}, svg);
    footerTx = TX(svg, 40, 522, "", {fs:15, fill:C.dim});
    stage = S("g", {}, svg);
    var loc = window.location || (typeof location !== "undefined" ? location : {search: ""});
    var qs = new URLSearchParams(loc.search || "");
    var q = parseInt(qs.get("step"), 10);
    if (!isNaN(q)) idx = clamp(q - 1, 0, STEPS.length - 1);
    root.appendChild(wrap);
    btn("◀ Prev", "#3b82f6", 600, function () { goto(idx - 1); });
    var pauseTx = btn(playing ? "Pause" : "Play", "#2dd4bf", 720, function () {
      playing = !playing;
      t0 = 0;
      pauseTx.textContent = playing ? "Pause" : "Play";
    });
    btn("Next ▶", "#3b82f6", 840, function () { goto(idx + 1); });
    root._pwaDestroy = function () { cancelAnimationFrame(raf); };
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) playing = false;
    t0 = 0;
    raf = requestAnimationFrame(frame);
  }
  function btn(label, color, x, fn) {
    var b = S("g", {cursor: "pointer"}, svg);
    S("rect", {x: x, y: 452, width: 110, height: 32, rx: 8, fill: "none", stroke: color, "stroke-width": 1.5}, b);
    var tx = TX(b, x + 55, 473, label, {fs: 14.5, w: 600, fill: color, anchor: "middle"});
    b.onclick = fn;
    return tx;
  }
  function goto(i) {
    idx = clamp(i, 0, STEPS.length - 1);
    t0 = 0;
    if (!playing) draw(idx, 1);
  }
  function draw(i, t) {
    while (stage.lastChild) stage.removeChild(stage.lastChild);
    var st = STEPS[i];
    st.build(stage, clamp(t, 0, 1));
    subTx.textContent = "Scene " + (i + 1) + " / " + STEPS.length + " — " + st.cap;
    footerTx.textContent = st.foot;
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    if (!t0) t0 = ts;
    var el = ts - t0;
    if (el > DUR + HOLD) { t0 = ts; if (playing) idx = (idx + 1) % STEPS.length; }
    var t = playing ? clamp(el / DUR, 0, 1) : 1;
    draw(idx, t);
  }

  window.PaperAnim = {mount: mount};
})();