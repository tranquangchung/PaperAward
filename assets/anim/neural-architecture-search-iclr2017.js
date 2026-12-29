/* neural-architecture-search-iclr2017.js — animation for "Neural Architecture Search with
   Reinforcement Learning" — Zoph, Le — ICLR 2017
   6 scenes: the loop -> controller sampling -> compile & reward -> REINFORCE with baseline
   -> async fleet -> headline. Engine copied from perceptual-losses-eccv2016.js */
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

  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5 }, g);
    return {
      title: TX(g, x + 14, y + 26, "", { "font-size": 15, "font-weight": 700, fill: color }),
      line: function (i, str, attrs) {
        return TX(g, x + 14, y + 52 + i * 22, str, Object.assign({ "font-size": 14, fill: C.sub }, attrs || {}));
      }
    };
  }
  function arrowHead(x, y, dir, color, parent) {
    /* dir: 'r' | 'l' | 'u' | 'd' — small chevron at (x,y) */
    var d;
    if (dir === "r") d = "M " + (x - 8) + " " + (y - 6) + " L " + x + " " + y + " L " + (x - 8) + " " + (y + 6);
    else if (dir === "l") d = "M " + (x + 8) + " " + (y - 6) + " L " + x + " " + y + " L " + (x + 8) + " " + (y + 6);
    else if (dir === "u") d = "M " + (x - 6) + " " + (y + 8) + " L " + x + " " + y + " L " + (x + 6) + " " + (y + 8);
    else d = "M " + (x - 6) + " " + (y - 8) + " L " + x + " " + y + " L " + (x + 6) + " " + (y - 8);
    return S("path", { d: d, fill: "none", stroke: color, "stroke-width": 2 }, parent);
  }

  /* ================= Scene 1 — the search loop (Fig. 1) ================= */
  step("Step 1: The loop. A controller LSTM proposes an architecture as a token sequence; the child network is compiled, trained briefly on a data shard, and its validation accuracy becomes a reward that updates the controller by REINFORCE.",
    "Fig. 1: controller → architecture → child → reward → controller",
    function (g) {
      TX(g, 40, 124, "The idea: let a network design networks", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var ctl = card(g, 80, 190, 190, 96, C.teal);
      ctl.title.textContent = "Controller LSTM";
      ctl.line(0, "2 layers × 35 units");
      ctl.line(1, "proposes architectures");
      var spec = card(g, 370, 180, 220, 116, C.blue);
      spec.title.textContent = "architecture = tokens";
      spec.line(0, "filter h, w ∈ {1, 3, 5, 7}");
      spec.line(1, "stride ∈ {1, 2, 3}");
      spec.line(2, "#filters ∈ {24, 36, 48, 64}");
      var child = card(g, 660, 190, 200, 96, C.orange);
      child.title.textContent = "Child CNN";
      child.line(0, "train 50 epochs");
      child.line(1, "on a 45k-example shard");
      var rew = card(g, 370, 350, 220, 96, C.red);
      rew.title.textContent = "Reward R";
      rew.line(0, "max val acc, last 5 epochs");
      rew.line(1, "cubed:  R = acc³");
      var a1 = S("path", { d: "M 270 238 L 362 238", fill: "none", stroke: C.ink, "stroke-width": 2.5, opacity: 0 }, g);
      var h1 = arrowHead(370, 238, "r", C.ink, g); h1.setAttribute("opacity", 0);
      var a2 = S("path", { d: "M 590 238 L 652 238", fill: "none", stroke: C.ink, "stroke-width": 2.5, opacity: 0 }, g);
      var h2 = arrowHead(660, 238, "r", C.ink, g); h2.setAttribute("opacity", 0);
      var a3 = S("path", { d: "M 760 286 C 760 340 650 366 598 384", fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      var h3 = arrowHead(592, 386, "l", C.orange, g); h3.setAttribute("opacity", 0);
      var a4 = S("path", { d: "M 370 398 C 250 412 175 366 175 296", fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "7 5", opacity: 0 }, g);
      var h4 = arrowHead(175, 290, "u", C.red, g); h4.setAttribute("opacity", 0);
      var lab = S("g", { opacity: 0 }, g);
      TX(lab, 92, 436, "REINFORCE update", { "font-size": 14, "font-weight": 700, fill: C.red });
      TX(lab, 92, 458, "∇ log P(tokens) · (R − b)", { "font-size": 13, fill: C.sub });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 640, 372, "After 12,800 sampled architectures:", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(note, 640, 396, "pick the best by validation accuracy,", { "font-size": 13.5, fill: C.sub });
      TX(note, 640, 418, "grid-search, retrain, test once.", { "font-size": 13.5, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          a1.setAttribute("opacity", clamp(e / 0.15, 0, 1)); h1.setAttribute("opacity", clamp(e / 0.15, 0, 1));
          a2.setAttribute("opacity", clamp((e - 0.15) / 0.15, 0, 1)); h2.setAttribute("opacity", clamp((e - 0.15) / 0.15, 0, 1));
          a3.setAttribute("opacity", clamp((e - 0.3) / 0.15, 0, 1)); h3.setAttribute("opacity", clamp((e - 0.3) / 0.15, 0, 1));
          a4.setAttribute("opacity", clamp((e - 0.45) / 0.2, 0, 1) * 0.95); h4.setAttribute("opacity", clamp((e - 0.45) / 0.2, 0, 1));
          lab.setAttribute("opacity", clamp((e - 0.55) / 0.2, 0, 1));
          note.setAttribute("opacity", clamp((e - 0.7) / 0.25, 0, 1));
        }
      };
    });

  /* ================= Scene 2 — controller sampling (Fig. 2) ================= */
  step("Step 2: Sampling. At every time step a softmax predicts one hyperparameter token — filter height, filter width, stride, filter count — and feeds it forward as the next input; four tokens build one layer. Generation stops at a depth limit that grows during training.",
    "Fig. 2: the controller RNN samples a convolutional network token by token",
    function (g) {
      TX(g, 40, 124, "One architecture = one token sequence", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var toks = [
        { v: "5", role: "FH" }, { v: "5", role: "FW" }, { v: "1", role: "str" }, { v: "24", role: "N" },
        { v: "3", role: "FH" }, { v: "3", role: "FW" }, { v: "1", role: "str" }, { v: "36", role: "N" }
      ];
      var x0 = 90, cw = 84, gap = 12, cy = 210, chh = 64;
      var chips = [], arrows = [];
      toks.forEach(function (tk, i) {
        var x = x0 + i * (cw + gap);
        S("rect", { x: x, y: cy, width: cw, height: chh, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
        TX(g, x + cw / 2 - 12, cy + 38, "h" + (i + 1), { "font-size": 14, "font-weight": 700, fill: C.dim });
        TX(g, x, cy + chh + 24, tk.role, { "font-size": 12, fill: C.dim });
        var chip = S("g", { opacity: 0 }, g);
        S("rect", { x: x + 10, y: 150, width: 64, height: 30, rx: 6, fill: C.teal, opacity: 0.15, stroke: C.teal, "stroke-width": 1.5 }, chip);
        TX(chip, x + 10 + 32 - (tk.v.length * 4), 171, tk.v, { "font-size": 15, "font-weight": 800, fill: C.teal });
        S("path", { d: "M " + (x + 42) + " 180 L " + (x + 42) + " 202", fill: "none", stroke: C.teal, "stroke-width": 1.5 }, chip);
        chips.push(chip);
        if (i < toks.length - 1) {
          var ax = x + cw;
          var ar = S("path", { d: "M " + (ax + 1) + " " + (cy + chh / 2) + " L " + (ax + gap - 3) + " " + (cy + chh / 2), fill: "none", stroke: C.ink, "stroke-width": 2, opacity: 0 }, g);
          arrows.push(ar);
        }
      });
      TX(g, 250, 320, "layer 1", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(g, 636, 320, "layer 2", { "font-size": 14, "font-weight": 700, fill: C.sub });
      var sp = card(g, 90, 352, 360, 112, C.orange);
      sp.title.textContent = "Search space (CIFAR-10)";
      sp.line(0, "filter h, w ∈ {1, 3, 5, 7}");
      sp.line(1, "#filters ∈ {24, 36, 48, 64}");
      sp.line(2, "stride ∈ {1, 2, 3}   (v2, v3 only)");
      var sch = card(g, 500, 352, 360, 112, C.purple);
      sch.title.textContent = "Depth schedule";
      sch.line(0, "+2 layers every 1,600 samples");
      sch.line(1, "start at 6 layers");
      sch.line(2, "stop when the depth limit is hit");
      return {
        update: function (t) {
          var e = ease(t);
          chips.forEach(function (chip, i) { chip.setAttribute("opacity", clamp((e - i * 0.1) / 0.12, 0, 1)); });
          arrows.forEach(function (ar, i) { ar.setAttribute("opacity", clamp((e - i * 0.1 - 0.05) / 0.12, 0, 1)); });
        }
      };
    });
  /* ================= Scene 3 — compile, train, reward (Figs. 4 & 7) ================= */
  step("Step 3: Compile and score. The sampled tokens become a real CNN — set-selection attention adds skip connections at anchor points, and three rules patch compilation failures. The child trains for 50 epochs; its best recent validation accuracy, cubed, becomes the reward.",
    "R = (max validation accuracy of last 5 epochs)³ — cubed to sharpen ranking",
    function (g) {
      TX(g, 40, 124, "Compile, train briefly, score", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* child CNN: image -> conv1 -> conv2 -> conv3 -> classifier */
      var blocks = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 220, width: 66, height: 84, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, blocks);
      TX(blocks, 74, 266, "image", { "font-size": 13, fill: C.sub });
      S("rect", { x: 170, y: 200, width: 84, height: 124, rx: 8, fill: C.blue, "fill-opacity": 0.10, stroke: C.blue, "stroke-width": 1.5 }, blocks);
      TX(blocks, 186, 266, "conv 3×3", { "font-size": 13, fill: C.sub });
      S("rect", { x: 298, y: 220, width: 84, height: 104, rx: 8, fill: C.teal, "fill-opacity": 0.10, stroke: C.teal, "stroke-width": 1.5 }, blocks);
      TX(blocks, 314, 276, "conv 3×3", { "font-size": 13, fill: C.sub });
      S("rect", { x: 426, y: 240, width: 84, height: 84, rx: 8, fill: C.purple, "fill-opacity": 0.10, stroke: C.purple, "stroke-width": 1.5 }, blocks);
      TX(blocks, 442, 286, "conv 3×3", { "font-size": 13, fill: C.sub });
      S("rect", { x: 554, y: 256, width: 66, height: 60, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, blocks);
      TX(blocks, 566, 290, "dense", { "font-size": 13, fill: C.sub });
      var flow = S("g", { opacity: 0 }, g);
      S("path", { d: "M 126 262 L 162 262", stroke: C.ink, "stroke-width": 2, fill: "none" }, flow);
      S("path", { d: "M 254 262 L 290 262", stroke: C.ink, "stroke-width": 2, fill: "none" }, flow);
      S("path", { d: "M 382 262 L 418 262", stroke: C.ink, "stroke-width": 2, fill: "none" }, flow);
      S("path", { d: "M 510 268 L 546 272", stroke: C.ink, "stroke-width": 2, fill: "none" }, flow);
      var skip = S("g", { opacity: 0 }, g);
      var sk1 = S("path", { d: "M 212 200 C 212 150 420 150 462 236", fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, skip);
      var sk2 = S("path", { d: "M 212 200 C 212 160 340 168 340 216", fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, skip);
      TX(skip, 290, 146, "skip connections (concat)", { "font-size": 13, "font-weight": 700, fill: C.red });
      var rules = card(g, 668, 156, 250, 124, C.orange);
      rules.title.textContent = "3 compilation rules";
      rules.line(0, "1  no input → feed the image");
      rules.line(1, "2  unused output → concat");
      rules.line(2, "3  size clash → zero-pad");
      var rwd = card(g, 668, 300, 250, 124, C.teal);
      rwd.title.textContent = "Reward (CIFAR-10)";
      rwd.line(0, "train 50 epochs, 45k / 5k split");
      rwd.line(1, "R = (max val acc, last 5)³");
      rwd.line(2, "e.g. 0.92³ ≈ 0.78");
      var note = S("g", { opacity: 0 }, g);
      TX(note, 60, 400, "Skip connections are placed by set-selection attention at anchor points (Fig. 4).", { "font-size": 14, fill: C.sub });
      TX(note, 60, 426, "Dense skip connections: 5.56% error. No skips at all: 7.97% — connections matter.", { "font-size": 14, fill: C.sub });
      TX(note, 60, 452, "Same 50-epoch budget on every child keeps the search honest.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          blocks.setAttribute("opacity", clamp(e / 0.2, 0, 1));
          flow.setAttribute("opacity", clamp((e - 0.1) / 0.2, 0, 1));
          skip.setAttribute("opacity", clamp((e - 0.3) / 0.2, 0, 1));
          note.setAttribute("opacity", clamp((e - 0.6) / 0.3, 0, 1));
        }
      };
    });

  /* ================= Scene 4 — REINFORCE with baseline ================= */
  step("Step 4: Update. REINFORCE scales the log-probability gradient of every sampled token by (R − b), where b is an exponential moving average of past accuracies: children better than average get their tokens reinforced, worse ones suppressed. Bars here are illustrative.",
    "b = EMA of past rewards keeps the estimator unbiased with lower variance",
    function (g) {
      TX(g, 40, 124, "REINFORCE with a baseline: credit what worked", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var kids = [
        { acc: 0.84 }, { acc: 0.87 }, { acc: 0.93 }, { acc: 0.86 }, { acc: 0.90 }
      ];
      var bLine = 0.88;
      var bx = 160, scale = 1400, barW = 30, rowH = 52, y0 = 178;
      var baseX = bx + (bLine - 0.7) * scale;
      var groups = [];
      kids.forEach(function (k, i) {
        var y = y0 + i * rowH;
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 60, y + barW - 9, "child " + (i + 1), { "font-size": 14, fill: C.sub });
        var w = (k.acc - 0.7) * scale;
        var good = k.acc > bLine;
        S("rect", { x: bx, y: y, width: w, height: barW, rx: 6, fill: good ? C.teal : C.red, "fill-opacity": 0.22, stroke: good ? C.teal : C.red, "stroke-width": 1.5 }, grp);
        TX(grp, 498, y + barW - 9, k.acc.toFixed(2), { "font-size": 14, "font-weight": 700, fill: C.ink });
        TX(grp, 552, y + barW - 9, good ? "↑ reinforce" : "↓ suppress", { "font-size": 13.5, "font-weight": 700, fill: good ? C.teal : C.red });
        groups.push(grp);
      });
      var bl = S("g", { opacity: 0 }, g);
      S("path", { d: "M " + baseX + " 156 L " + baseX + " " + (y0 + 5 * rowH - 8), fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "7 5" }, bl);
      TX(bl, baseX - 44, 148, "b = 0.88 (EMA)", { "font-size": 13.5, "font-weight": 700, fill: C.orange });
      TX(g, 60, 440, "val accuracy", { "font-size": 12.5, fill: C.dim });
      TX(g, 150, 470, "∇θc J  ≈  (1/m) Σₖ Σₜ ∇ log P(aₜ | a₍ₜ₋₁₎ … a₁) · (Rₖ − b)", { "font-size": 15.5, "font-weight": 700, fill: C.teal });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 640, 456, "Bars: illustrative accuracy per child", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          groups.forEach(function (grp, i) { grp.setAttribute("opacity", clamp((e - i * 0.13) / 0.15, 0, 1)); });
          bl.setAttribute("opacity", clamp((e - 0.7) / 0.15, 0, 1));
          note.setAttribute("opacity", clamp((e - 0.8) / 0.2, 0, 1));
        }
      };
    });
  /* ================= Scene 5 — async fleet (Fig. 3) ================= */
  step("Step 5: Scale. S = 20 parameter servers serve K = 100 controller replicas; each replica samples m = 8 children — 800 networks trained on 800 GPUs concurrently, with validation accuracies flowing back as gradients.",
    "Fig. 3: distributed training — the search needs thousands of child runs",
    function (g) {
      TX(g, 40, 124, "The async fleet: 800 children at once", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var srv = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 180, width: 150, height: 210, rx: 12, fill: C.blue, "fill-opacity": 0.08, stroke: C.blue, "stroke-width": 1.5 }, srv);
      TX(srv, 106, 250, "S = 20", { "font-size": 26, "font-weight": 800, fill: C.blue });
      TX(srv, 88, 280, "parameter servers", { "font-size": 13.5, fill: C.sub });
      TX(srv, 96, 302, "store & serve θc", { "font-size": 13.5, fill: C.sub });
      var rep = S("g", { opacity: 0 }, g);
      TX(rep, 330, 168, "K = 100 controller replicas", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var rDots = [];
      for (var r = 0; r < 10; r++) {
        for (var c = 0; c < 10; c++) {
          rDots.push(S("circle", { cx: 306 + c * 24, cy: 190 + r * 20, r: 5.5, fill: C.teal, "fill-opacity": 0.75, opacity: 0 }, rep));
        }
      }
      var ch = S("g", { opacity: 0 }, g);
      TX(ch, 620, 168, "m = 8 children per replica", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(ch, 690, 356, "800 GPUs", { "font-size": 20, "font-weight": 800, fill: C.orange });
      var cDots = [];
      for (var r2 = 0; r2 < 5; r2++) {
        for (var c2 = 0; c2 < 8; c2++) {
          cDots.push(S("circle", { cx: 636 + c2 * 34, cy: 190 + r2 * 30, r: 6.5, fill: C.orange, "fill-opacity": 0.7, opacity: 0 }, ch));
        }
      }
      var arrows = S("g", { opacity: 0 }, g);
      S("path", { d: "M 220 240 L 292 240", fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "6 5" }, arrows);
      arrowHead(298, 240, "r", C.blue, arrows);
      TX(arrows, 224, 226, "θc", { "font-size": 13, "font-weight": 700, fill: C.blue });
      S("path", { d: "M 552 260 L 622 260", fill: "none", stroke: C.teal, "stroke-width": 2 }, arrows);
      arrowHead(628, 260, "r", C.teal, arrows);
      TX(arrows, 556, 246, "sample", { "font-size": 13, "font-weight": 700, fill: C.teal });
      var back = S("path", { d: "M 640 326 C 560 400 320 410 226 372", fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, arrows);
      arrowHead(222, 370, "l", C.red, arrows);
      TX(arrows, 350, 430, "accuracies → gradients", { "font-size": 13, "font-weight": 700, fill: C.red });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 70, 466, "PTB variant: S = 20, K = 400, m = 1 on 400 CPUs — servers update after 10 accumulated gradients.", { "font-size": 13.5, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          srv.setAttribute("opacity", clamp(e / 0.15, 0, 1));
          rep.setAttribute("opacity", clamp((e - 0.1) / 0.15, 0, 1));
          ch.setAttribute("opacity", clamp((e - 0.2) / 0.15, 0, 1));
          arrows.setAttribute("opacity", clamp((e - 0.35) / 0.2, 0, 1));
          rDots.forEach(function (d, i) { d.setAttribute("opacity", clamp((e - 0.15 - i * 0.004) / 0.08, 0, 1)); });
          cDots.forEach(function (d, i) { d.setAttribute("opacity", clamp((e - 0.25 - i * 0.008) / 0.08, 0, 1)); });
          note.setAttribute("opacity", clamp((e - 0.6) / 0.3, 0, 1));
        }
      };
    });

  /* ================= Scene 6 — headline results ================= */
  step("Step 6: Results. The searched nets reached 3.65% CIFAR-10 error (1.05× faster than DenseNet), 62.4 PTB perplexity (−3.6 vs the prior best), 1.214 bits/character, and +0.5 BLEU inside GNMT — state of the art in 2016.",
    "Zoph & Le — ICLR 2017 — the founding paper of Neural Architecture Search",
    function (g) {
      TX(g, 40, 124, "State of the art in 2016, designed by a controller", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var tiles = [
        { big: "3.65%", lab: "CIFAR-10 error", sub: "1.05× faster than DenseNet", color: C.teal },
        { big: "62.4", lab: "PTB perplexity", sub: "−3.6 vs prior best", color: C.blue },
        { big: "1.214", lab: "bits / character", sub: "(Table 3) new char-level SOTA", color: C.purple },
        { big: "+0.5", lab: "BLEU, GNMT En→De", sub: "same compute as the LSTM", color: C.orange }
      ];
      var groups = [];
      tiles.forEach(function (tl, i) {
        var x = 45 + i * 232;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 190, width: 210, height: 190, rx: 12, fill: tl.color, "fill-opacity": 0.07, stroke: tl.color, "stroke-width": 1.5 }, grp);
        TX(grp, x + 105 - tl.big.length * 9.5, 282, tl.big, { "font-size": 38, "font-weight": 800, fill: tl.color });
        TX(grp, x + 105 - tl.lab.length * 4.1, 322, tl.lab, { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(grp, x + 105 - tl.sub.length * 3.6, 352, tl.sub, { "font-size": 12.5, fill: C.sub });
        groups.push(grp);
      });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 45, 430, "All numbers: Tables 1–3 of the paper. Child nets got a fixed 50-epoch budget; final picks were retrained and tested once.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          groups.forEach(function (grp, i) { grp.setAttribute("opacity", clamp((e - i * 0.16) / 0.2, 0, 1)); });
          note.setAttribute("opacity", clamp((e - 0.7) / 0.3, 0, 1));
        }
      };
    });
  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Neural Architecture Search with Reinforcement Learning", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zoph & Le — Google Brain — ICLR 2017 — an RNN learns to design networks", { "font-size": 17, fill: C.sub });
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