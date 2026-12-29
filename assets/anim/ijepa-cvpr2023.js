/* PaperAward animation — I-JEPA (CVPR 2023), id: ijepa-cvpr2023
   Engine: vanilla JS + inline SVG, no libraries. 7 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* fixed target blocks (fractions of the image) + one context block */
  var TB = [
    { fx: 0.06, fy: 0.08, fw: 0.24, fh: 0.20 },
    { fx: 0.52, fy: 0.14, fw: 0.22, fh: 0.18 },
    { fx: 0.14, fy: 0.58, fw: 0.22, fh: 0.16 },
    { fx: 0.58, fy: 0.62, fw: 0.24, fh: 0.16 }
  ];
  var CTX = { fx: 0.04, fy: 0.06, fw: 0.92, fh: 0.88 };

  function paintPatch(g, x, y, w, h, rnd) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#182430" }, g);
    S("circle", { cx: x + w * 0.32, cy: y + h * 0.38, r: Math.min(w, h) * (0.10 + rnd() * 0.10), fill: C.orange, opacity: 0.75 }, g);
    S("path", { d: "M " + x + " " + (y + h) + " L " + (x + w * 0.35) + " " + (y + h * 0.45) + " L " + (x + w * 0.6) + " " + (y + h * 0.75) + " L " + (x + w * 0.8) + " " + (y + h * 0.5) + " L " + (x + w) + " " + (y + h) + " Z", fill: C.teal, opacity: 0.45 }, g);
  }

  /* Scene 1 — context / target masking strategy */
  step("I-JEPA samples 4 target blocks (scale 0.15-0.2) plus a large context block.",
    "Targets are semantic; context is informative yet sparse - only ~35% of the patches.",
    function (g) {
      TX(g, 40, 128, "Masking strategy (Fig. 4) — one image, one iteration", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var rnd = mulberry32(7);
      var X = 140, Y = 150, W = 280, H = 280;
      S("rect", { x: X, y: Y, width: W, height: H, rx: 8, fill: "#121a23", stroke: C.line }, g);
      var ctx = S("rect", { x: X + CTX.fx * W, y: Y + CTX.fy * H, width: CTX.fw * W, height: CTX.fh * H, rx: 6, fill: C.teal, opacity: 0, stroke: C.teal, "stroke-width": 2 }, g);
      var tg = TB.map(function (b) {
        paintPatch(g, X + b.fx * W, Y + b.fy * H, b.fw * W, b.fh * H, rnd);
        return S("rect", { x: X + b.fx * W, y: Y + b.fy * H, width: b.fw * W, height: b.fh * H, rx: 4, fill: "#2a1620", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
      });
      TX(g, X + W / 2, 458, "224 x 224 image · ViT-H/14 → 256 patches", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var RX = 480;
      TX(g, RX, 168, "target blocks", { "font-size": 18, "font-weight": 700, fill: C.red });
      TX(g, RX, 196, "scale (fraction of area) in (0.15, 0.2)", { "font-size": 15, fill: C.sub });
      TX(g, RX, 220, "aspect ratio (w/h) in (0.75, 1.5) — 4 samples", { "font-size": 15, fill: C.sub });
      TX(g, RX, 260, "context block", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, RX, 288, "scale in (0.85, 1.0) — one sample", { "font-size": 15, fill: C.sub });
      TX(g, RX, 312, "target blocks inside it are cut away", { "font-size": 15, fill: C.sub });
      TX(g, RX, 352, "no augmentations — the raw image is enough", { "font-size": 15, fill: C.ink });
      return {
        update: function (t) {
          var e = ease(t);
          ctx.setAttribute("opacity", t > 0.15 ? 0.10 : 0);
          for (var i = 0; i < 4; i++) {
            var on = t > 0.35 + i * 0.14 ? 1 : 0;
            tg[i].setAttribute("opacity", on);
          }
        }
      };
    });

  /* Scene 2 — context encoder sees only the visible patches */
  step("The context encoder f encodes only the visible patches into s_x.",
    "Fewer tokens in = fewer flops — the speedup starts here.",
    function (g) {
      TX(g, 40, 128, "Context encoder — ViT-H/14, parameters theta", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var rnd = mulberry32(11);
      var X = 70, Y = 160, W = 220, H = 220;
      S("rect", { x: X, y: Y, width: W, height: H, rx: 8, fill: "#121a23", stroke: C.line }, g);
      var tg = TB.map(function (b) {
        paintPatch(g, X + b.fx * W, Y + b.fy * H, b.fw * W, b.fh * H, rnd);
        return S("rect", { x: X + b.fx * W, y: Y + b.fy * H, width: b.fw * W, height: b.fh * H, rx: 4, fill: "#2a1620", stroke: C.red, "stroke-width": 1.5 }, g);
      });
      TX(g, X + W / 2, 408, "targets removed — never encoded", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      S("line", { x1: 300, y1: 270, x2: 372, y2: 270, stroke: C.sub, "stroke-width": 2 });
      S("path", { d: "M 372 264 L 384 270 L 372 276 Z", fill: C.sub }, g);
      S("rect", { x: 388, y: 200, width: 210, height: 140, rx: 10, fill: "#131c26", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 493, 250, "context encoder", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 493, 280, "f_theta (context)", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      TX(g, 493, 306, "32 blocks · D = 1280", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 606, y1: 270, x2: 668, y2: 270, stroke: C.sub, "stroke-width": 2 });
      S("path", { d: "M 668 264 L 680 270 L 668 276 Z", fill: C.sub }, g);
      var toks = [], i;
      for (i = 0; i < 12; i++) {
        toks.push(S("rect", { x: 684, y: 236 + (i % 4) * 24, width: 88, height: 16, rx: 4, fill: "#153c33", stroke: C.teal, opacity: 0 }, g));
      }
      TX(g, 728, 366, "s_x — context", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 728, 388, "embeddings", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var c1 = TX(g, 300, 452, "0", { "font-size": 38, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 300, 478, "patches encoded", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var c2 = TX(g, 620, 452, "0", { "font-size": 38, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g, 620, 478, "patches skipped", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var n = Math.floor(ease(t) * 13);
          for (var i = 0; i < 12; i++) toks[i].setAttribute("opacity", i < n ? 0.95 : 0);
          c1.textContent = String(Math.round(ease(t) * 89));
          c2.textContent = String(256 - Math.round(ease(t) * 89));
        }
      };
    });

  /* Scene 3 — predictor + mask tokens per target block */
  step("For each target block, a predictor sees s_x plus mask tokens and guesses its embedding.",
    "m_j = m_shared + p_j — the position is the only hint about what to guess.",
    function (g) {
      TX(g, 40, 128, "Predictor g_phi — one small ViT per target block", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 60, y: 160, width: 200, height: 64, rx: 8, fill: "#131c26", stroke: C.teal }, g);
      TX(g, 160, 188, "s_x", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 160, 212, "context embeddings", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var mt = S("rect", { x: 60, y: 244, width: 200, height: 64, rx: 8, fill: "#131c26", stroke: C.blue }, g);
      TX(g, 160, 272, "m_j  (mask tokens)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 160, 296, "m_shared + p_j  (block j)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 270, y1: 240, x2: 330, y2: 262, stroke: C.sub, "stroke-width": 2 });
      S("path", { d: "M 328 254 L 340 264 L 326 266 Z", fill: C.sub }, g);
      S("rect", { x: 344, y: 170, width: 220, height: 160, rx: 10, fill: "#131c26", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 454, 230, "predictor", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 454, 258, "g_phi", { "font-size": 17, fill: C.orange, "text-anchor": "middle" });
      TX(g, 454, 284, "4 blocks · D = 1280", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 572, y1: 250, x2: 632, y2: 250, stroke: C.sub, "stroke-width": 2 });
      S("path", { d: "M 632 244 L 644 250 L 632 256 Z", fill: C.sub }, g);
      S("rect", { x: 648, y: 218, width: 200, height: 64, rx: 8, fill: "#131c26", stroke: C.teal }, g);
      TX(g, 748, 246, "hat-s_y", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 748, 270, "predicted embedding", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var rows = [
        "blocks are processed independently —",
        "no cross-block attention,",
        "so all 4 run in parallel"
      ];
      for (var i = 0; i < 3; i++) TX(g, 60, 360 + i * 26, rows[i], { "font-size": 15, fill: i === 2 ? C.ink : C.sub });
      TX(g, 60, 452, "The predictor never sees pixels — only embeddings.", { "font-size": 16, fill: C.ink });
      return {
        update: function (t) {
          var on = t > 0.1 ? 1 : 0.25;
          mt.setAttribute("opacity", on);
        }
      };
    });

  /* Scene 4 — EMA target encoder on the full image */
  step("An EMA copy of the encoder sees the whole image and produces the targets s_y.",
    "Momentum 0.996 → 1.0 — slow targets prevent collapse, no hand-crafted tricks.",
    function (g) {
      TX(g, 40, 128, "Target encoder f_theta-bar — the same weights, slower", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var rnd = mulberry32(23);
      var X = 70, Y = 160, W = 200, H = 200;
      S("rect", { x: X, y: Y, width: W, height: H, rx: 8, fill: "#121a23", stroke: C.line }, g);
      TB.forEach(function (b) { paintPatch(g, X + b.fx * W, Y + b.fy * H, b.fw * W, b.fh * H, rnd); });
      S("rect", { x: X, y: Y, width: W, height: H, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      TX(g, X + W / 2, 390, "the FULL image — all 256 patches", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      S("line", { x1: 282, y1: 260, x2: 344, y2: 260, stroke: C.sub, "stroke-width": 2 });
      S("path", { d: "M 344 254 L 356 260 L 344 266 Z", fill: C.sub }, g);
      S("rect", { x: 360, y: 200, width: 210, height: 120, rx: 10, fill: "#131c26", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 465, 244, "target encoder", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 465, 272, "f_theta-bar (full)", { "font-size": 16, fill: C.blue, "text-anchor": "middle" });
      TX(g, 465, 296, "no gradients flow here", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 578, y1: 260, x2: 640, y2: 260, stroke: C.sub, "stroke-width": 2 });
      S("path", { d: "M 640 254 L 652 260 L 640 266 Z", fill: C.sub }, g);
      S("rect", { x: 656, y: 228, width: 190, height: 64, rx: 8, fill: "#131c26", stroke: C.teal }, g);
      TX(g, 751, 256, "s_y  (targets)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 751, 280, "4 block embeddings", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M 465 320 C 465 380 300 380 240 330", fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      S("path", { d: "M 244 336 L 236 326 L 250 326 Z", fill: C.orange }, g);
      TX(g, 352, 386, "theta-bar ← lam * theta-bar + (1 - lam) * theta", { "font-size": 15, fill: C.orange });
      var c1 = TX(g, 300, 452, "0.996", { "font-size": 38, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 300, 478, "momentum lam (start)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var c2 = TX(g, 640, 452, "0.996", { "font-size": 38, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 640, 478, "momentum lam (current)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var lam = 0.996 + 0.004 * ease(t);
          var s = lam.toFixed(lam < 0.9999 ? 4 : 3);
          c1.textContent = "0.996";
          c2.textContent = s;
        }
      };
    });

  /* Scene 5 — loss in embedding space, averaged over the 4 blocks */
  step("The loss is a plain mean L2 between each prediction and its EMA target.",
    "One scalar, four terms — gradients reach theta and phi only, never the target.",
    function (g) {
      TX(g, 40, 128, "Loss — mean squared error in representation space (Eq. 2)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var names = ["block 1", "block 2", "block 3", "block 4"];
      var rows = [], i;
      for (i = 0; i < 4; i++) {
        var y = 168 + i * 52;
        S("rect", { x: 60, y: y, width: 380, height: 40, rx: 8, fill: "#131c26", stroke: C.line }, g);
        TX(g, 80, y + 26, names[i] + ":   D(hat-s_y, s_y)", { "font-size": 16, fill: C.sub });
        rows.push(S("rect", { x: 300, y: y + 8, width: 120, height: 24, rx: 6, fill: "#153c33", stroke: C.teal, opacity: 0 }, g));
      }
      S("line", { x1: 480, y1: 290, x2: 540, y2: 290, stroke: C.sub, "stroke-width": 2 });
      S("path", { d: "M 540 284 L 552 290 L 540 296 Z", fill: C.sub }, g);
      S("rect", { x: 556, y: 226, width: 300, height: 128, rx: 10, fill: "#131c26", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 706, 266, "L = mean of the 4 blocks", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 706, 296, "each term: normalized L2", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      TX(g, 706, 324, "no pixel decoder · no vocab", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 420, "theta and phi get gradients;  theta-bar only drifts by EMA — that is the whole recipe.", { "font-size": 16, fill: C.ink });
      var c1 = TX(g, 240, 470, "0 / 4", { "font-size": 34, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 240, 492, "block terms done", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var n = Math.min(4, Math.floor(ease(t) * 5));
          for (var i = 0; i < 4; i++) rows[i].setAttribute("opacity", i < n ? 0.9 : 0);
          c1.textContent = n + " / 4";
        }
      };
    });

  /* Scene 6 — efficiency: fewer epochs, fewer GPU hours */
  step("The payoff: 300 epochs reach 79.3% — ViT-H/14 trains on 16 A100s for under 72 hours.",
    "MAE needs 1600 epochs for 77.2% — I-JEPA is >10x more compute-efficient at this level.",
    function (g) {
      TX(g, 40, 128, "Efficiency — pre-training cost vs. ImageNet linear-probe top-1 (Table 1)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var data = [
        { name: "MAE ViT-H/14", ep: 1600, acc: 77.2, h: 1568 },
        { name: "iBOT ViT-L/16", ep: 250, acc: 81.0, h: 1792 },
        { name: "I-JEPA ViT-H/14", ep: 300, acc: 79.3, h: 1152 }
      ];
      var X0 = 250, W = 440, Y0 = 180, RH = 88;
      var maxH = 1792;
      var bars = [], labs = [], i;
      for (i = 0; i < 3; i++) {
        var d = data[i], y = Y0 + i * RH;
        TX(g, 236, y + 16, d.name, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        TX(g, 236, y + 38, d.ep + " epochs", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
        var col = i === 2 ? C.teal : (i === 0 ? C.red : C.orange);
        bars.push(S("rect", { x: X0, y: y, width: 0, height: 30, rx: 6, fill: col, opacity: 0.85 }, g));
        labs.push(TX(g, X0 + W + 12, y + 21, d.h + " h · " + d.acc + "%", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      TX(g, 40, 424, "Bar width = pre-training GPU hours; label = linear-probe top-1 (Table 1).", { "font-size": 15, fill: C.dim });
      TX(g, 40, 450, "MAE pays 1568 h of pixel decoding; iBOT pays augmentations; I-JEPA needs neither.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) {
            var d = data[i];
            var w = W * (d.h / maxH) * e;
            bars[i].setAttribute("width", w);
            labs[i].textContent = d.h + " h · " + d.acc + "%";
            labs[i].setAttribute("x", X0 + Math.min(w + 12, X0 + W - 108));
            labs[i].setAttribute("opacity", e > 0.5 ? 1 : 0);
          }
        }
      };
    });

  /* Scene 7 — headline result */
  step("Headline: ViT-H/16 at 448px reaches 81.1% ImageNet linear-probe top-1 in 300 epochs.",
    "81.1% linear probe — 79.3% for ViT-H/14, 87.1% after fine-tuning, at a fraction of the compute.",
    function (g) {
      TX(g, 40, 128, "ImageNet-1K linear probe — top-1 accuracy (Table 1)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var data = [
        { name: "MAE ViT-L/16", v: 76.0, ep: "1600 ep", c: C.sub },
        { name: "data2vec ViT-L", v: 77.3, ep: "1600 ep", c: C.sub },
        { name: "MAE ViT-H/14", v: 77.2, ep: "1600 ep", c: C.sub },
        { name: "CAE ViT-L/16", v: 78.1, ep: "—", c: C.sub },
        { name: "I-JEPA ViT-H/14", v: 79.3, ep: "300 ep", c: C.teal },
        { name: "I-JEPA ViT-H/16 448", v: 81.1, ep: "300 ep", c: C.teal }
      ];
      S("line", { x1: 60, y1: 370, x2: 900, y2: 370, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [], vals = [], i;
      for (i = 0; i < 6; i++) {
        var d = data[i], cx = 143 + i * 140;
        bars.push(S("rect", { x: cx - 48, y: 370, width: 96, height: 0, rx: 4, fill: d.c }, g));
        vals.push(TX(g, cx, 360, d.v.toFixed(1), { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, cx, 394, d.name, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(g, cx, 414, d.ep, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 60, 446, "gray = prior methods   ·   teal = I-JEPA   ·   axis from 70%   ·   no labels, no augmentations", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 6; i++) {
            var h = (data[i].v - 70) * 9 * e;
            bars[i].setAttribute("y", 370 - h);
            bars[i].setAttribute("height", h);
            vals[i].setAttribute("y", 360 - (data[i].v - 70) * 9 * e);
            vals[i].setAttribute("opacity", e > 0.7 ? 1 : 0);
          }
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How I-JEPA pre-trains a vision Transformer", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Predict the embeddings of masked blocks, not pixels — 79.3% ImageNet in 300 epochs.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();
