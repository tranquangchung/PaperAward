/* structured-forests-iccv2013.js — animation for "Structured Forests for Fast
   Edge Detection" — Dollár & Zitnick — ICCV 2013. 6 scenes: teaser tradeoff ->
   lookup features -> masks as pair vectors + medoid -> training -> dense
   inference -> BSDS500 headline. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color || C.line, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    S("rect", { x: x, y: y, width: Math.round(wmax * frac), height: 16, fill: color, rx: 3 }, g);
    TX(g, x + Math.round(wmax * frac) + 8, y + 13, valTxt, { "font-size": 13, "font-weight": 700, fill: color });
  }
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }
  function blob(g, x, y, rx, ry, rot, color) {
    S("ellipse", { cx: x, cy: y, rx: rx, ry: ry, fill: color, opacity: 0.85, transform: "rotate(" + rot + " " + x + " " + y + ")" }, g);
  }
  function vgrid(g, x, y, w, h, cols, rows, on) {
    var cw = w / cols, ch = h / rows, i, j;
    for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
      var lit = on && on.indexOf(i + "-" + j) >= 0;
      S("rect", { x: x + i * cw, y: y + j * ch, width: cw - 1.5, height: ch - 1.5,
        fill: lit ? C.teal : "#1b2430", stroke: C.line, "stroke-opacity": 0.8 }, g);
    }
  }

  /* edge-mask patterns on a 16x16 grid */
  var PAT_A = [], PAT_B = [], PAT_C = [], _i, _j;
  for (_i = 0; _i < 16; _i++) PAT_A.push(_i + "-" + _i);
  for (_i = 0; _i < 16; _i++) { PAT_B.push(_i + "-" + _i); PAT_B.push(_i + "-11"); }
  for (_j = 0; _j < 16; _j++) PAT_C.push("3-" + _j);
  PAT_B = PAT_B.concat(PAT_C);

  /* ============ Scene 1: the problem ============ */
  step("Hierarchical ViTs got complex, and slower", "Sec. 1: vision-specific modules bought accuracy but cost speed", function (g) {
    card(g, 60, 108, 400, 148, C.blue);
    TX(g, 80, 134, "What Swin / MViTv2 added", { "font-size": 13, fill: C.blue });
    TX(g, 80, 160, "shifted or cross-shaped windows,", { "font-size": 12, fill: C.sub });
    TX(g, 80, 178, "convolutions, decomposed relative", { "font-size": 12, fill: C.sub });
    TX(g, 80, 196, "position embeddings, Q/K residuals...", { "font-size": 12, fill: C.sub });
    TX(g, 80, 222, "all to inject spatial bias by hand,", { "font-size": 12, fill: C.ink });
    TX(g, 80, 240, "chasing supervised ImageNet SotA.", { "font-size": 12, fill: C.ink });

    card(g, 500, 108, 400, 160, C.orange);
    TX(g, 520, 134, "The catch", { "font-size": 13, fill: C.orange });
    TX(g, 520, 160, "Fewer FLOPs, but in practice SLOWER", { "font-size": 12, fill: C.ink });
    TX(g, 520, 178, "than vanilla ViT: every module is", { "font-size": 12, fill: C.sub });
    TX(g, 520, 196, "wall-clock overhead.", { "font-size": 12, fill: C.sub });
    TX(g, 520, 222, "And convs break sparse MAE -", { "font-size": 12, fill: C.sub });
    TX(g, 520, 240, "MaskFeat fills masks with tokens:", { "font-size": 12, fill: C.sub });
    TX(g, 520, 258, "no sparsity, VERY slow training.", { "font-size": 12, fill: C.red });

    card(g, 60, 276, 840, 118, C.teal);
    TX(g, 82, 304, "Hiera's hypothesis: the bulk is unnecessary", { "font-size": 13, fill: C.teal });
    TX(g, 82, 330, "MAE pretraining already teaches spatial structure (detection-ready ViTs). So take a hierarchical", { "font-size": 12, fill: C.sub });
    TX(g, 82, 348, "ViT and delete every non-transformer module while training with MAE - keep accuracy, get speed.", { "font-size": 12, fill: C.sub });
    TX(g, 82, 374, "Result: no convs, no windows, no relative positions - just stacked standard ViT blocks.", { "font-size": 12.5, fill: C.teal });

    strip(g, 462, "Simpler architecture + strong pretext task beats hand-built spatial bias.", C.teal);
  });

  /* ============ Scene 2: the removal ladder ============ */
  step("Delete everything, one step at a time", "Table 1: ablations while MAE-pretraining MViTv2-L; image acc / im/s, video clip/s", function (g) {
    var rows = [
      ["MViTv2-L start (supervised-tuned)", "85.3", "219.8", "20.5", 0.41, C.grey],
      ["a) rel. pos -> absolute pos", "85.6", "253.3", "20.7", 0.48, C.blue],
      ["b) convs -> maxpools", "84.4", "99.9", "10.4", 0.19, C.red],
      ["c) delete stride=1 maxpools", "85.4", "309.2", "26.2", 0.58, C.blue],
      ["d) maxpool kernel = stride", "85.7", "369.8", "29.4", 0.70, C.blue],
      ["e) delete Q attention residuals", "85.6", "374.3", "29.8", 0.71, C.blue],
      ["f) pooling attn -> Mask Unit attn", "85.6", "531.4", "40.8", 1.00, C.teal]
    ];
    TX(g, 80, 132, "step", { "font-size": 12, "font-weight": 700, fill: C.dim });
    TX(g, 470, 132, "IN1K acc", { "font-size": 12, "font-weight": 700, fill: C.dim });
    TX(g, 585, 132, "images im/s (A100)", { "font-size": 12, "font-weight": 700, fill: C.dim });
    TX(g, 800, 132, "video clip/s", { "font-size": 12, "font-weight": 700, fill: C.dim });
    var i, y;
    for (i = 0; i < rows.length; i++) {
      y = 148 + i * 38;
      card(g, 60, y, 840, 32, i === 0 ? C.line : (i === 6 ? C.teal : C.line));
      TX(g, 76, y + 21, rows[i][0], { "font-size": 12, fill: i === 6 ? C.teal : C.ink });
      TX(g, 470, y + 21, rows[i][1], { "font-size": 12.5, "font-weight": 700, fill: C.ink });
      S("rect", { x: 560, y: y + 9, width: Math.round(180 * rows[i][4]), height: 14, fill: rows[i][5], rx: 3 }, g);
      TX(g, 560 + Math.round(180 * rows[i][4]) + 6, y + 21, rows[i][2], { "font-size": 12, "font-weight": 700, fill: rows[i][5] });
      TX(g, 800, y + 21, rows[i][3], { "font-size": 12, fill: C.sub });
    }
    TX(g, 60, 448, "Accuracy stays within 84.4-85.7 the whole way, while image throughput climbs 2.4x (531/220).", { "font-size": 12, fill: C.sub });

    strip(g, 462, "MAE absorbs what the removed modules used to inject: same accuracy, far more speed.", C.teal);
  });

  /* ============ Scene 3: mask units for sparse MAE ============ */
  step("Mask units make MAE fit a hierarchy", "Sec. 3 + Fig. 4: mask 32x32-pixel units, delete them, no overlap", function (g) {
    TX(g, 60, 126, "MAE vs. multi-stage models (Fig. 4)", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 60, 148, "tokens in stages 1-2 are tiny (4x4 px). Masking single tokens would", { "font-size": 12, fill: C.sub });
    TX(g, 60, 164, "fragment the grid every stage, so convs and pooling break.", { "font-size": 12, fill: C.sub });

    vgrid(g, 60, 184, 168, 168, 8, 8, ["0-0", "1-0", "2-0", "3-1", "5-0", "6-2", "0-3", "7-3", "2-4", "4-4", "6-5", "1-6", "3-7", "5-7"]);
    var mu = [[0, 0], [4, 2], [2, 6]];
    for (var m = 0; m < mu.length; m++) {
      S("rect", { x: 60 + mu[m][0] * 21, y: 184 + mu[m][1] * 21, width: 42, height: 42, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
    }
    S("rect", { x: 60 + 4 * 21, y: 184 + 4 * 21, width: 42, height: 42, fill: C.bg, opacity: 0.92 }, g);
    S("rect", { x: 60 + 4 * 21, y: 184 + 4 * 21, width: 42, height: 42, fill: "none", stroke: C.red, "stroke-dasharray": "4 3" }, g);
    TX(g, 246, 258, "one mask unit = 32x32 px", { "font-size": 11.5, fill: C.red });
    TX(g, 246, 276, "= 8x8 stage-1 tokens", { "font-size": 11.5, fill: C.sub });
    TX(g, 246, 294, "(2x32x32 px for video)", { "font-size": 11.5, fill: C.sub });

    card(g, 400, 184, 250, 168, C.red);
    TX(g, 416, 208, "Why not the obvious fixes?", { "font-size": 12.5, fill: C.red });
    TX(g, 416, 232, "(c) keep masked tokens:", { "font-size": 11.5, fill: C.sub });
    TX(g, 416, 248, "fixes convs but loses MAE's", { "font-size": 11.5, fill: C.sub });
    TX(g, 416, 264, "4-10x sparse-training speed-up.", { "font-size": 11.5, fill: C.sub });
    TX(g, 416, 288, "(d) separate units + pad:", { "font-size": 11.5, fill: C.sub });
    TX(g, 416, 304, "sparse, but padding wastes", { "font-size": 11.5, fill: C.sub });
    TX(g, 416, 320, "compute on every conv.", { "font-size": 11.5, fill: C.sub });

    card(g, 670, 184, 230, 168, C.teal);
    TX(g, 686, 208, "(e) Hiera's trick", { "font-size": 12.5, fill: C.teal });
    TX(g, 686, 232, "set maxpool kernel = stride.", { "font-size": 11.5, fill: C.ink });
    TX(g, 686, 248, "Windows can no longer overlap", { "font-size": 11.5, fill: C.sub });
    TX(g, 686, 264, "two mask units, so deleting", { "font-size": 11.5, fill: C.sub });
    TX(g, 686, 280, "whole units never corrupts", { "font-size": 11.5, fill: C.sub });
    TX(g, 686, 296, "a partial view. Fully sparse,", { "font-size": 11.5, fill: C.sub });
    TX(g, 686, 312, "zero overhead, trivially simple.", { "font-size": 11.5, fill: C.sub });

    TX(g, 60, 384, "Masked units are DELETED after encoding (sparse MAE); the decoder rebuilds only them.", { "font-size": 12, fill: C.ink });
    TX(g, 60, 404, "Video uses the same code: units of 2 frames x 32 x 32 px.", { "font-size": 12, fill: C.sub });

    strip(g, 462, "Coarse mask units + kernel=stride: sparse MAE finally works on a hierarchical net.", C.teal);
  });  /* ============ Scene 4: Mask Unit Attention ============ */
  step("Mask Unit Attention replaces pooling", "Fig. 5-6: local attention inside mask units; no shifting needed", function (g) {
    card(g, 60, 108, 400, 170, C.red);
    TX(g, 80, 132, "(a) MViTv2 pooling attention", { "font-size": 12.5, fill: C.red });
    vgrid(g, 80, 148, 96, 96, 4, 4, ["0-0", "1-1", "2-2"]);
    TX(g, 190, 166, "Q: local 4x4 window", { "font-size": 11.5, fill: C.sub });
    TX(g, 190, 190, "attention is global over", { "font-size": 11.5, fill: C.sub });
    TX(g, 190, 206, "pooled K, V - gets expensive", { "font-size": 11.5, fill: C.sub });
    TX(g, 190, 222, "for large inputs like video", { "font-size": 11.5, fill: C.sub });
    TX(g, 80, 254, "K, V: pooled over whole frame", { "font-size": 11.5, fill: C.sub });
    S("rect", { x: 80, y: 262, width: 200, height: 10, fill: C.grey, opacity: 0.6 }, g);

    card(g, 500, 108, 400, 170, C.teal);
    TX(g, 520, 132, "(b) Hiera Mask Unit Attention", { "font-size": 12.5, fill: C.teal });
    vgrid(g, 520, 148, 96, 96, 4, 4, ["0-0", "1-1", "2-2"]);
    S("rect", { x: 520, y: 148, width: 48, height: 48, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    S("rect", { x: 568, y: 196, width: 48, height: 48, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 632, 166, "each Q attends only inside", { "font-size": 11.5, fill: C.sub });
    TX(g, 632, 182, "its own mask unit - attention", { "font-size": 11.5, fill: C.sub });
    TX(g, 632, 198, "becomes block-diagonal.", { "font-size": 11.5, fill: C.sub });
    TX(g, 632, 222, "Tokens are already grouped", { "font-size": 11.5, fill: C.ink });
    TX(g, 632, 238, "into units for masking, so the", { "font-size": 11.5, fill: C.ink });
    TX(g, 632, 254, "grouping is FREE. Up to +32%", { "font-size": 11.5, fill: C.teal });
    TX(g, 632, 270, "video throughput over global.", { "font-size": 11.5, fill: C.teal });

    card(g, 60, 296, 840, 100, C.orange);
    TX(g, 82, 320, "Distinct from Swin-style window attention (Fig. 6)", { "font-size": 12.5, fill: C.orange });
    TX(g, 82, 344, "Window attention uses a fixed grid of windows; after a 2x2 downsample, a window can straddle a deleted", { "font-size": 12, fill: C.sub });
    TX(g, 82, 360, "mask unit and attend to positions whose content no longer exists. Mask units never shift: units are the", { "font-size": 12, fill: C.sub });
    TX(g, 82, 376, "masking primitives, so attention always stays inside visible content - and stages 3-4 go global anyway.", { "font-size": 12, fill: C.sub });

    strip(g, 462, "Stages 1-2: local (mask units). Stages 3-4: global. Same code for image and video.", C.blue);
  });

  /* ============ Scene 5: training time ============ */
  step("MAE makes training 2.1-9.5x cheaper", "Fig. 7: video pretraining cost, half-precision A100 days", function (g) {
    TX(g, 60, 126, "Video training time: pretrain + finetune (half-precision A100 days)", { "font-size": 13, "font-weight": 700, fill: C.ink });
    var bars = [
      ["MViTv2-L supervised (300ep IN1K / 200ep K400)", 134, C.grey],
      ["MViTv2-L MaskFeat (800ep + 50ep finetune)", 596, C.red],
      ["Hiera-L MAE (800ep + 50ep finetune)", 63, C.teal]
    ];
    var i, y, w;
    for (i = 0; i < bars.length; i++) {
      y = 150 + i * 52;
      TX(g, 60, y + 4, bars[i][0], { "font-size": 12, fill: C.sub });
      w = Math.round(700 * bars[i][1] / 596);
      S("rect", { x: 60, y: y + 12, width: w, height: 22, fill: bars[i][2], rx: 3 }, g);
      TX(g, 60 + w + 8, y + 29, String(bars[i][1]), { "font-size": 13, "font-weight": 700, fill: i === 0 ? C.sub : bars[i][2] });
    }
    TX(g, 560, 330, "9.5x", { "font-size": 20, "font-weight": 800, fill: C.teal });
    TX(g, 560, 350, "faster than MaskFeat", { "font-size": 11.5, fill: C.sub });
    TX(g, 800, 330, "2.1x", { "font-size": 20, "font-weight": 800, fill: C.teal });
    TX(g, 800, 350, "vs supervised", { "font-size": 11.5, fill: C.sub });

    card(g, 60, 372, 840, 62, C.blue);
    TX(g, 82, 396, "Faster AND ahead: Hiera-L at 200 pretraining epochs already hits 81.8 on K400,", { "font-size": 12, fill: C.ink });
    TX(g, 82, 414, "above MViTv2-L supervised's 80.5 - 5.6x less training time to higher accuracy.", { "font-size": 12, fill: C.ink });

    strip(g, 462, "Sparsity is the win: deleted tokens cost nothing, conv-heavy alternatives waste compute.", C.teal);
  });

  /* ============ Scene 6: headline results ============ */
  step("Hiera: faster and more accurate, everywhere", "Tabs. 4-8, 10: one simple backbone across image and video tasks", function (g) {
    var cells = [
      ["ImageNet-1K", "86.1", "Hiera-L vs ViT-L MAE 85.9: ViT-L needs 1.6x the FLOPs", C.teal],
      ["Kinetics-400", "87.3", "+2.1 over prior SotA, 2.3x faster than ViT-L MAE", C.teal],
      ["Kinetics-600", "88.3", "vs 86.4 MaskFeat; K700: 80.3 (+2.8 over SotA)", C.teal],
      ["SSv2", "76.5", "SotA SSv2-only, 1029G FLOPs vs ViT-L 32's 1436G", C.blue],
      ["AVA v2.2", "42.5", "Hiera-H +3.0 mAP vs ViT-H MAE, new SotA", C.blue],
      ["COCO det+seg", "55.0", "APbox Hiera-L vs 53.6 MViTv2-L, 24% faster", C.purple]
    ];
    var i, x, y;
    function wrapAt(str, n) {
      if (str.length <= n) return [str, ""];
      var cut = str.lastIndexOf(" ", n);
      if (cut < 1) cut = n;
      return [str.slice(0, cut), str.slice(cut + 1)];
    }
    var lines;
    for (i = 0; i < cells.length; i++) {
      x = 60 + (i % 3) * 288;
      y = 112 + Math.floor(i / 3) * 118;
      card(g, x, y, 268, 104, cells[i][3]);
      lines = wrapAt(cells[i][2], 36);
      TX(g, x + 16, y + 26, cells[i][0], { "font-size": 12.5, "font-weight": 700, fill: cells[i][3] });
      TX(g, x + 16, y + 60, cells[i][1], { "font-size": 24, "font-weight": 800, fill: C.ink });
      TX(g, x + 16, y + 82, lines[0], { "font-size": 10.5, fill: C.sub });
      TX(g, x + 16, y + 95, lines[1], { "font-size": 10.5, fill: C.sub });
    }
    TX(g, 60, 372, "And the same backbone trains faster: 3x less than supervised MViTv2-L, 2.1x less than MaskFeat on video.", { "font-size": 12, fill: C.sub });
    TX(g, 60, 392, "Caveat (App. B): the removed modules ARE needed for from-scratch supervised training.", { "font-size": 12, fill: C.orange });

    strip(g, 462, "Simple + MAE-pretrained = state of the art on 6 benchmarks at every scale.", C.teal);
  });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Hiera: A Hierarchical Vision Transformer without the Bells-and-Whistles", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ryali et al. — Meta FAIR — ICML 2023 — strip MViTv2's extras with MAE, keep accuracy", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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