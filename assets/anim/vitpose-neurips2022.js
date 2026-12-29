/* ViTPose (NeurIPS 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/vitpose-neurips2022.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette (shared with the other explainer cards) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function box(parent, x, y, w, h, label, sub, color) {
    S("rect", {
      x: x, y: y, width: w, height: h, rx: 10,
      fill: "#141b23", stroke: color || C.line, "stroke-width": 1.5
    }, parent);
    TX(parent, x + w / 2, y + (sub ? h / 2 - 4 : h / 2 + 5), label, {
      "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle"
    });
    if (sub) TX(parent, x + w / 2, y + h / 2 + 16, sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  }
  function arrow(parent, x1, y1, x2, y2, color, dash) {
    var a = { stroke: color || C.dim, "stroke-width": 2, fill: "none" };
    if (dash) a["stroke-dasharray"] = dash;
    S("line", a, parent);
    var last = parent.lastChild;
    last.setAttribute("x1", x1); last.setAttribute("y1", y1);
    last.setAttribute("x2", x2); last.setAttribute("y2", y2);
    var ang = Math.atan2(y2 - y1, x2 - y1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(ang - 0.4)) + " " + (y2 - 9 * Math.sin(ang - 0.4)) +
        " L " + (x2 - 9 * Math.cos(ang + 0.4)) + " " + (y2 - 9 * Math.sin(ang + 0.4)) + " Z",
      fill: color || C.dim
    }, parent);
    return last;
  }

  /* grouped vertical bars: groups = [{label, bars:[{v, colr, tag}]}] */
  function vbars(parent, x, w, y0, h, maxV, groups) {
    var set = function (t) {
      var gw = w / groups.length;
      for (var i = 0; i < groups.length; i++) {
        var gd = groups[i], n = gd.bars.length;
        var bw = Math.min(46, (gw - 30) / n);
        for (var j = 0; j < n; j++) {
          var b = gd.bars[j];
          var bh = ease(clamp(t * 1.6 - j * 0.12, 0, 1)) * (h * b.v / maxV);
          var bx = x + i * gw + (gw - n * bw - (n - 1) * 8) / 2 + j * (bw + 8);
          b.rect.setAttribute("x", bx);
          b.rect.setAttribute("y", y0 + h - bh);
          b.rect.setAttribute("width", bw);
          b.rect.setAttribute("height", Math.max(1, bh));
          if (b.vlab) { b.vlab.setAttribute("x", bx + bw / 2); b.vlab.setAttribute("y", y0 + h - bh - 8); }
        }
      }
    };
    for (var i = 0; i < groups.length; i++) {
      var gd = groups[i], n = gd.bars.length;
      var bw = Math.min(46, (w / groups.length - 30) / n);
      for (var j = 0; j < n; j++) {
        var b = gd.bars[j];
        b.rect = S("rect", {
          x: x + i * (w / groups.length) + 15 + j * (bw + 8), y: y0 + h,
          width: bw, height: 1, rx: 3, fill: b.colr
        }, parent);
        b.vlab = TX(parent, 0, 0, b.tag || fmt(b.v), {
          "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle"
        });
      }
    }
    return { set: set };
  }

  /* stick figure with keypoints, used across scenes */
  function person(parent, x, y, s, colr) {
    var g = S("g", null, parent);
    var P = function (a, b) {
      S("line", { x1: x + a[0] * s, y1: y + a[1] * s, x2: x + b[0] * s, y2: y + b[1] * s, stroke: colr, "stroke-width": 2.4 }, g);
    };
    P([0, -30], [0, 0]);            /* torso */
    P([0, -24], [-18, -10]); P([0, -24], [18, -10]);   /* arms */
    P([0, 0], [-12, 22]); P([0, 0], [12, 22]);         /* legs */
    S("circle", { cx: x, cy: y - 38 * s / 1, r: 8 * (s > 0.9 ? 1 : s), fill: colr }, g);
    return g;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var FOOT = "Xu et al., ViTPose (NeurIPS 2022)";

  /* ============ scene 1 — tangled CNN era vs one plain token column ============ */
  step("2022-era pose stacks were tangled multi-branch CNNs; ViTPose is one plain token column.",
    FOOT + " · Table 9: plain ViT beats HRNet on accuracy and throughput.",
    function (g) {
      TX(g, 60, 130, "HRNet-style CNN (old default)", { "font-size": 16, fill: C.red, "font-weight": 800 });
      /* three parallel streams with crossing arrows — the "tangle" */
      var cols = [90, 170, 250], i;
      for (i = 0; i < 3; i++)
        box(g, cols[i], 146, 62, 44, ["res2", "res3", "res4"][i], null, "#33414f");
      box(g, 135, 222, 150, 44, "multi-scale fuse", "high→low fusion", C.orange);
      for (i = 0; i < 3; i++) {
        arrow(g, cols[i] + 31, 190, 170 + i * 45, 222, C.dim);
        arrow(g, cols[i] + 31, 190, cols[i] + 31, 222, C.dim);
      }
      box(g, 135, 300, 150, 44, "classic decoder", "deconv ×2 + 1×1", C.blue);
      arrow(g, 210, 266, 210, 300, C.blue);
      /* criss-cross tangle lines between streams */
      S("path", { d: "M 121 168 C 160 150, 190 200, 281 168", stroke: C.red, "stroke-width": 1.4, fill: "none", "stroke-dasharray": "4 4", opacity: 0.8 }, g);
      S("path", { d: "M 201 190 C 230 210, 130 214, 121 168", stroke: C.red, "stroke-width": 1.4, fill: "none", "stroke-dasharray": "4 4", opacity: 0.6 }, g);
      TX(g, 60, 380, "every stage has its own width —", { "font-size": 14, fill: C.dim });
      TX(g, 60, 400, "custom code per variant (HRNet-W32/W48…)", { "font-size": 14, fill: C.dim });

      /* divider */
      S("line", { x1: 420, y1: 120, x2: 420, y2: 430, stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "6 6" }, g);
      TX(g, 470, 130, "ViTPose (new default)", { "font-size": 16, fill: C.teal, "font-weight": 800 });
      /* crop */
      S("rect", { x: 480, y: 150, width: 64, height: 84, rx: 5, fill: "#1c2733", stroke: C.line }, g);
      person(g, 512, 196, 1, C.orange);
      TX(g, 556, 196, "detector crop", { "font-size": 14, fill: C.sub });
      /* token column: single-width blocks */
      var blocks = ["patch embed", "ViT block ×L", "simple decoder"], yy;
      for (i = 0; i < 3; i++) {
        yy = 262 + i * 56;
        box(g, 470, yy, 220, 44, blocks[i], null, i === 2 ? C.teal : "#33414f");
        if (i < 2) arrow(g, 580, yy + 44, 580, yy + 56, C.teal);
      }
      arrow(g, 512, 234, 512, 262, C.teal);
      /* heatmaps out */
      var hm = S("g", null, g);
      for (i = 0; i < 3; i++) {
        S("rect", { x: 730 + i * 52, y: 300, width: 44, height: 60, rx: 4, fill: "#101820", stroke: C.line }, hm);
        S("circle", { cx: 752 + i * 52, cy: 322 + i * 6, r: 7, fill: C.red, opacity: 0.85 }, hm);
      }
      TX(g, 730, 382, "17 heatmaps (1/4 res)", { "font-size": 14, fill: C.sub });
      arrow(g, 690, 402, 726, 366, C.teal);
      TX(g, 455, 462, "Same recipe at every scale: B → L → H → G, up to 1B params.",
        { "font-size": 14, fill: C.ink, "font-weight": 700 });

      return {
        update: function (t) {
          var f = ease(clamp(t * 2, 0, 1));
          hm.setAttribute("opacity", f);
        }
      };
    });

  /* ============ scene 2 — patch embed, then blocks that never change size ============ */
  step("A person crop becomes tokens at 1/16 resolution; every block keeps that exact size.",
    FOOT + " · §3.1: one patch embedding with ratio d=16, then plain pre-LN transformer blocks.",
    function (g) {
      TX(g, 60, 132, "input crop 256×192", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 60, y: 146, width: 108, height: 144, rx: 5, fill: "#1c2733", stroke: C.line }, g);
      person(g, 114, 224, 1.6, C.orange);
      /* 16x16 patch grid overlaid (14x14 real tokens, zero-padded to 16x16) */
      var grid = S("g", null, g), i, j;
      for (i = 0; i < 14; i++) for (j = 0; j < 14; j++)
        S("rect", { x: 60 + j * 7.7, y: 146 + i * 7.7, width: 6.7, height: 6.7, fill: "none", stroke: "#3d4c5c", "stroke-width": 0.5 }, grid);

      arrow(g, 176, 218, 226, 218, C.teal);
      box(g, 226, 196, 130, 46, "patch embed", "16×16 conv", C.blue);

      /* token row */
      var toks = S("g", null, g);
      for (i = 0; i < 16; i++)
        S("rect", { x: 380 + i * 17, y: 208, width: 13, height: 22, rx: 3, fill: i % 4 ? C.teal : C.blue, opacity: 0.9 }, toks);
      TX(g, 380, 196, "256 tokens (16×16)", { "font-size": 14, fill: C.sub });

      /* L identical blocks */
      var bx, k, blocksG = S("g", null, g);
      for (k = 0; k < 3; k++) {
        bx = 380 + k * 118;
        box(blocksG, bx, 268, 100, 60, k === 2 ? "ViT block …" : "ViT block " + k, "MHSA + FFN", "#33414f");
        if (k < 2) arrow(blocksG, bx + 100, 298, bx + 118, 298, C.dim);
      }
      arrow(g, 445, 230, 435, 268, C.teal);
      /* same-size arrows in/out emphasize constant shape */
      TX(g, 60, 348, "spatial size stays 16×16 · channels constant —", { "font-size": 14, fill: C.dim });
      TX(g, 60, 368, "no pyramid, no branches, no pooling", { "font-size": 14, fill: C.dim });

      /* decoder strip */
      arrow(g, 716, 298, 740, 298, C.teal);
      var dec = S("g", null, g);
      var sizes = [[742, 60, 60], [770, 30, 30], [798, 15, 15]];
      TX(g, 742, 250, "F (1/16)", { "font-size": 14, fill: C.sub });
      /* bilinear upsample visual: small grid grows */
      S("rect", { x: 742, y: 268, width: 30, height: 30, rx: 3, fill: "#101820", stroke: C.blue }, dec);
      arrow(dec, 776, 283, 800, 283, C.blue);
      TX(dec, 776, 262, "×4", { "font-size": 14, fill: C.blue, "font-weight": 800 });
      S("rect", { x: 804, y: 253, width: 60, height: 60, rx: 3, fill: "#101820", stroke: C.teal }, dec);
      var pts = [[16, -22], [0, -14], [0, 0], [-8, 18], [8, 18]];
      for (i = 0; i < pts.length; i++)
        S("circle", { cx: 834 + pts[i][0], cy: 283 + pts[i][1] * 0.8, r: 3.4, fill: C.red }, dec);
      TX(g, 742, 344, "simple decoder:", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g, 742, 364, "bilinear ×4 + ReLU", { "font-size": 13, fill: C.sub });
      TX(g, 742, 382, "+ one 3×3 conv → 1/4", { "font-size": 13, fill: C.sub });

      /* knobs sidebar */
      TX(g, 60, 434, "Flexibility knobs — all switchable:", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var knobs = ["MAE init", "input res", "1/8 features + windows", "multi-dataset heads", "knowledge token"];
      for (i = 0; i < knobs.length; i++) {
        S("rect", { x: 60 + i * 176, y: 446, width: 168, height: 30, rx: 15, fill: "#141b23", stroke: C.teal, "stroke-width": 1.2 }, g);
        TX(g, 60 + i * 176 + 84, 466, knobs[i], { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      }

      var flow = [arrow(g, 176, 218, 226, 218, C.teal), arrow(g, 445, 230, 435, 268, C.teal), arrow(g, 716, 298, 740, 298, C.teal)];
      return {
        update: function (t) {
          var f = ease(clamp(t * 2, 0, 1));
          grid.setAttribute("opacity", f);
          for (var q = 0; q < 3; q++) flow[q].setAttribute("opacity", f);
          var lit = Math.floor(f * 16);
          for (var m = 0; m < 16; m++) toks.childNodes[m].setAttribute("opacity", m < lit ? 0.95 : 0.2);
        }
      };
    });

  /* ============ scene 3 — decoder face-off: classic collapses on ViT ============ */
  step("Swap the classic decoder for a 3-line one: CNNs lose ~18 AP, ViT loses ~0.3.",
    FOOT + " · Table 2: AP on COCO val2017, classic vs simple decoder.",
    function (g) {
      TX(g, 60, 136, "AP (COCO val) — blue = classic decoder, orange = simple decoder", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var X = 130, W = 760, Y0 = 170, H = 250, MAXV = 80, i;
      /* gridlines + axis labels */
      for (i = 0; i <= 4; i++) {
        var yy = Y0 + H - H * (i * 20) / MAXV;
        S("line", { x1: X - 10, y1: yy, x2: X + W, y2: yy, stroke: i ? C.line : "#3d4c5c", "stroke-width": 1 }, g);
        TX(g, X - 18, yy + 5, String(i * 20), { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      }
      var groups = [
        { n: "ResNet-50", bars: [{ v: 71.8, colr: C.blue, tag: "71.8" }, { v: 53.1, colr: C.orange, tag: "53.1" }] },
        { n: "ResNet-152", bars: [{ v: 73.5, colr: C.blue, tag: "73.5" }, { v: 55.3, colr: C.orange, tag: "55.3" }] },
        { n: "ViTPose-B", bars: [{ v: 75.8, colr: C.blue, tag: "75.8" }, { v: 75.5, colr: C.teal, tag: "75.5" }] },
        { n: "ViTPose-H", bars: [{ v: 79.1, colr: C.blue, tag: "79.1" }, { v: 78.9, colr: C.teal, tag: "78.9" }] }
      ];
      var api = vbars(g, X, W, Y0, H, MAXV, groups);
      var drops = ["-18.7", "-18.2", "-0.3", "-0.2"];
      var gw = W / groups.length;
      for (i = 0; i < groups.length; i++) {
        TX(g, X + i * gw + gw / 2, Y0 + H + 26, groups[i].n, { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
        TX(g, X + i * gw + gw / 2, Y0 + H + 48, drops[i] + " AP", {
          "font-size": 14, fill: i < 2 ? C.red : C.teal, "text-anchor": "middle", "font-weight": 800
        });
      }
      TX(g, X + W / 2, Y0 + H + 76, "the simple decoder only works when the backbone is a transformer",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) { api.set(t); } };
    });

  /* ============ scene 4 — scaling buys a new Pareto front ============ */
  step("Scale the plain ViT and accuracy rises while speed stays ahead of CNNs.",
    FOOT + " · Table 9 + Fig 1: params (log axis) vs AP, bubble = throughput on one A100.",
    function (g) {
      TX(g, 60, 136, "Params (log scale) → right · height/colour = accuracy · inner text = fps", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var X0 = 120, X1 = 900, Y0 = 420, YTOP = 180;
      /* axes */
      S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: "#3d4c5c", "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: YTOP - 10, stroke: "#3d4c5c", "stroke-width": 1.5 }, g);
      TX(g, X0 - 14, YTOP - 20, "AP", { "font-size": 14, fill: C.sub });
      /* x ticks: 40M, 100M, 300M, 700M log-ish */
      var lo = Math.log(40), hi = Math.log(700);
      function xp(m) { return X0 + (X1 - X0) * (Math.log(m) - lo) / (hi - lo); }
      function yp(ap) { return Y0 - (Y0 - YTOP) * (ap - 74) / 7; }
      var ticks = [[40, "40M"], [100, "100M"], [300, "300M"], [700, "700M"]];
      for (var i = 0; i < ticks.length; i++) {
        var tx = xp(ticks[i][0]);
        S("line", { x1: tx, y1: Y0, x2: tx, y2: Y0 + 7, stroke: C.dim, "stroke-width": 1.5 }, g);
        TX(g, tx, Y0 + 26, ticks[i][1], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var apT = [75, 76, 77, 78, 79, 80];
      for (i = 0; i < apT.length; i++) {
        S("line", { x1: X0 - 6, y1: yp(apT[i]), x2: X1, y2: yp(apT[i]), stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 5" }, g);
        TX(g, X0 - 12, yp(apT[i]) + 5, String(apT[i]), { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      }
      /* points: [M, AP, fps, label, color, r] */
      var pts = [
        [43, 75.6, 158, "HRFormer-B", "#8b5cf6", 15, "start"],
        [64, 77.2, 309, "HRNet-W48+UDP", C.orange, 19],
        [86, 75.8, 944, "ViTPose-B", C.teal, 21],
        [307, 78.3, 411, "ViTPose-L", C.teal, 34],
        [632, 79.1, 241, "ViTPose-H", C.teal, 44]
      ];
      var bubbles = S("g", null, g), k;
      for (k = 0; k < pts.length; k++) {
        var p = pts[k], cx = xp(p[0]), cy = yp(p[1]);
        S("circle", { cx: cx, cy: cy, r: p[5], fill: p[4], opacity: 0.22, stroke: p[4], "stroke-width": 2 }, bubbles);
        TX(bubbles, cx, cy - 2, String(p[1]), { "font-size": 13, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        TX(bubbles, cx, cy + 14, p[2] + " fps", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
        TX(bubbles, p[6] === "start" ? cx - p[5] + 4 : cx, cy - p[5] - 8, p[3], { "font-size": 13, "font-weight": 700, fill: p[4] === C.teal ? C.teal : C.sub, "text-anchor": p[6] === "start" ? "start" : "middle" });
      }
      TX(g, 490, 470, "ViTPose-H: beats HRFormer-B on AP and speed.", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      return {
        update: function (t) {
          var f = ease(clamp(t * 1.8, 0, 1));
          bubbles.setAttribute("opacity", f);
          bubbles.setAttribute("transform", "translate(0," + (1 - f) * 14 + ")");
        }
      };
    });

  /* ============ scene 5 — flexibility: knobs and what to finetune ============ */
  step("Every knob is switchable — and if you must freeze part of the ViT, freeze the attention, not the FFN.",
    FOOT + " · Tables 3, 5, 6, 8: pre-training data, window attention, partial finetuning, distillation.",
    function (g) {
      TX(g, 60, 136, "Which modules do you finetune? (ViTPose-B, COCO val)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var X = 80, W = 380, Y0 = 170, H = 240, MAXV = 80, i;
      for (i = 0; i <= 4; i++) {
        var yy = Y0 + H - H * (i * 20) / MAXV;
        S("line", { x1: X - 8, y1: yy, x2: X + W, y2: yy, stroke: i ? C.line : "#3d4c5c", "stroke-width": 1 }, g);
        TX(g, X - 16, yy + 5, String(i * 20), { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      }
      var groups = [
        { n: "MHSA + FFN", bars: [{ v: 75.8, colr: C.teal, tag: "75.8" }] },
        { n: "FFN only\n(MHSA frozen)", bars: [{ v: 75.1, colr: C.orange, tag: "75.1" }] },
        { n: "MHSA only\n(FFN frozen)", bars: [{ v: 72.8, colr: C.red, tag: "72.8" }] }
      ];
      var api = vbars(g, X, W, Y0, H, MAXV, groups);
      var gw = W / 3, lines = [["MHSA + FFN"], ["FFN only", "(MHSA frozen)"], ["MHSA only", "(FFN frozen)"]];
      for (i = 0; i < 3; i++) {
        TX(g, X + i * gw + gw / 2, Y0 + H + 26, lines[i][0], { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
        if (lines[i][1]) TX(g, X + i * gw + gw / 2, Y0 + H + 46, lines[i][1], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, X + W / 2, Y0 + H + 72, "the FFN does the task-specific work —", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, X + W / 2, Y0 + H + 88, "freezing it: -3.0 AP; freezing attention: -0.7", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      /* right column: the knob chips with their effect */
      var RX = 530;
      TX(g, RX, 150, "Switchable knobs", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var knobs = [
        ["MAE pre-training", "75.8 AP with 300K cropped COCO+AIC images", C.teal],
        ["Window attention", "shifted windows: 76.4 AP, less memory", C.blue],
        ["Multi-dataset heads", "+AIC +MPII: 77.1 AP, one shared backbone", C.orange],
        ["Knowledge distillation", "teacher tokens + outputs: 76.6 AP", "#8b5cf6"]
      ];
      for (i = 0; i < knobs.length; i++) {
        var ky = 170 + i * 68;
        S("rect", { x: RX, y: ky, width: 370, height: 56, rx: 10, fill: "#141b23", stroke: knobs[i][2], "stroke-width": 1.5 }, g);
        TX(g, RX + 16, ky + 23, knobs[i][0], { "font-size": 15, "font-weight": 700, fill: knobs[i][2] });
        TX(g, RX + 16, ky + 44, knobs[i][1], { "font-size": 13, fill: C.sub });
      }
      return { update: function (t) { api.set(t); } };
    });

  /* ============ scene 6 — headline: one model beats a 17-model ensemble ============ */
  step("Headline: a single 1B ViTPose beats the 17-model UDP+++ ensemble; + 3-model ViTPose+ goes further.",
    FOOT + " · Table 10: COCO test-dev AP. ViTPose uses UDP post-processing everywhere.",
    function (g) {
      TX(g, 60, 140, "COCO test-dev AP — single model vs stacked ensembles", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var X = 300, W = 560, y0 = 190, rowH = 74, maxV = 82, i;
      S("line", { x1: X, y1: y0 - 14, x2: X, y2: y0 + 3 * rowH - 16, stroke: "#3d4c5c", "stroke-width": 1.5 }, g);
      var defs = [
        { label: "UDP+++ · 17-model ensemble", v: 80.8, colr: "#8b5cf6", delay: 0 },
        { label: "ViTPose-H · 1 model", v: 80.9, colr: C.teal, delay: 0.15 },
        { label: "ViTPose+ · 3 models", v: 81.1, colr: C.teal, delay: 0.3 }
      ];
      var bars = [];
      for (i = 0; i < defs.length; i++) {
        var d = defs[i], by = y0 + i * rowH;
        TX(g, X - 16, by + 22, d.label, { "font-size": 15, fill: C.sub, "text-anchor": "end", "font-weight": 700 });
        S("rect", { x: X, y: by, width: W, height: 34, rx: 6, fill: "#101820" }, g);
        var r = S("rect", { x: X, y: by, width: 1, height: 34, rx: 6, fill: d.colr }, g);
        var v = TX(g, X + 10, by + 24, "", { "font-size": 17, "font-weight": 800, fill: C.ink });
        bars.push({ r: r, v: v, d: d });
      }
      /* axis labels 78..82 so bars start near the left edge for contrast */
      var AX = 78;
      for (i = 0; i <= 4; i++) {
        var tx = X + W * (AX + i) / (maxV - AX);
        TX(g, tx, y0 + 3 * rowH + 30, String(AX + i), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        S("line", { x1: tx, y1: y0 + 3 * rowH + 6, x2: tx, y2: y0 + 3 * rowH + 12, stroke: C.dim, "stroke-width": 1.5 }, g);
      }
      var win = TX(g, 60, 452, "One plain transformer, trained once, outperforms the best stacked CNN ensemble of its era.",
        { "font-size": 17, "font-weight": 800, fill: C.teal });
      return {
        update: function (t) {
          for (var q = 0; q < bars.length; q++) {
            var b = bars[q], f = ease(clamp(t * 1.7 - b.d.delay, 0, 1));
            var wpx = W * (b.d.v - AX) / (maxV - AX) * f;
            b.r.setAttribute("width", Math.max(1, wpx));
            b.v.setAttribute("x", X + wpx + 10);
            b.v.textContent = f > 0.05 ? b.d.v.toFixed(1) : "";
          }
          win.setAttribute("opacity", ease(clamp(t * 2 - 0.8, 0, 1)));
        }
      };
    });

  /* ---------- runtime ---------- */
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
    TX(svg, 40, 54, "ViTPose: one plain transformer for pose", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Scale a vanilla ViT to 1B parameters with MAE pre-training — and it tops human pose estimation.",
      { "font-size": 17, fill: C.sub });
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