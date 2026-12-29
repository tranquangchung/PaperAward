/* depth-multiscale-nips2014.js — animation for "Depth Map Prediction from a Single Image
   using a Multi-Scale Deep Network" — Eigen, Puhrsch, Fergus — NIPS 2014.
   5 scenes: scale ambiguity -> coarse stack -> fine stack -> scale-invariant loss -> headline. */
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

  var seed = 11;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  /* ================= Scene 1 — scale ambiguity ================= */
  step("Step 1: A single RGB image carries no depth signal. No stereo baseline, no motion - and a scale ambiguity: a small object 1 m away and a large object 8 m away can produce pixel-identical photographs. Worse, the 2014 baselines (Make3D and friends) were hand-designed cue pipelines whose biggest residual error turned out to be one wrong global scale. So the network needs global scene understanding, and the loss must refuse to punish scale.",
    "Same photo, two equally valid depth maps - scale is unobservable",
    function (g) {
      TX(g, 60, 132, "THE AMBIGUITY", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* left: room photo card */
      var pg = S("g", {}, g);
      S("rect", { x: 60, y: 158, width: 214, height: 160, fill: "#242c36", rx: 4, stroke: C.line }, pg);
      S("line", { x1: 68, y1: 250, x2: 266, y2: 250, stroke: C.dim, "stroke-width": 1.4 }, pg);
      S("path", { d: "M 68 250 L 60 318 M 266 250 L 274 318", stroke: C.dim, "stroke-width": 1, fill: "none", opacity: 0.6 }, pg);
      S("rect", { x: 140, y: 218, width: 42, height: 32, fill: "#4a5665", stroke: C.dim }, pg);
      S("rect", { x: 96, y: 178, width: 60, height: 40, fill: "none", stroke: C.dim, opacity: 0.7 }, pg);
      TX(pg, 60, 340, "one RGB photo (304×228)", { "font-size": 11, fill: C.sub });
      TX(pg, 60, 356, "what is that box?", { "font-size": 10.5, fill: C.dim });
      /* arrows */
      var ag = S("g", {}, g);
      S("line", { x1: 284, y1: 210, x2: 344, y2: 190, stroke: C.sub, "stroke-width": 1.5 }, ag);
      arrowHead(344, 190, "r", C.sub, ag);
      S("line", { x1: 284, y1: 260, x2: 344, y2: 300, stroke: C.sub, "stroke-width": 1.5 }, ag);
      arrowHead(344, 300, "r", C.sub, ag);
      /* candidate A: small + near */
      var a1 = S("g", {}, g);
      S("rect", { x: 352, y: 152, width: 240, height: 128, fill: "#1a222c", rx: 4, stroke: C.line }, a1);
      var ga = S("radialGradient", { id: "gA" }, S("defs", {}, a1));
      S("stop", { offset: "0%", "stop-color": C.teal }, ga);
      S("stop", { offset: "100%", "stop-color": "#12303a" }, ga);
      S("circle", { cx: 472, cy: 210, r: 44, fill: "url(#gA)", opacity: 0.9 }, a1);
      TX(a1, 352, 300, "truth A: small box, 1 m near", { "font-size": 11, fill: C.teal });
      /* candidate B: large + far */
      var a2 = S("g", {}, g);
      S("rect", { x: 352, y: 316, width: 240, height: 128, fill: "#1a222c", rx: 4, stroke: C.line }, a2);
      var gb = S("radialGradient", { id: "gB" }, S("defs", {}, a2));
      S("stop", { offset: "0%", "stop-color": C.blue }, gb);
      S("stop", { offset: "100%", "stop-color": "#16283c" }, gb);
      S("circle", { cx: 472, cy: 384, r: 18, fill: "url(#gB)", opacity: 0.9 }, a2);
      TX(a2, 352, 462, "truth B: large box, 8 m far", { "font-size": 11, fill: C.blue });
      /* right: notes */
      var ng = S("g", {}, g);
      S("rect", { x: 626, y: 152, width: 274, height: 148, fill: "#151c24", rx: 4, stroke: C.line }, ng);
      TX(ng, 642, 178, "why it is hard", { "font-size": 12, "font-weight": 700, fill: C.ink });
      TX(ng, 642, 202, "· no triangulation: one view", { "font-size": 11, fill: C.sub });
      TX(ng, 642, 222, "· scale multiplies the whole map", { "font-size": 11, fill: C.sub });
      TX(ng, 642, 242, "· ...but is invisible in the image", { "font-size": 11, fill: C.sub });
      TX(ng, 642, 262, "· oracle test: fixing the mean log", { "font-size": 11, fill: C.sub });
      TX(ng, 642, 278, "  depth cuts Make3D 0.41→0.33 RMSE", { "font-size": 11, fill: C.sub });
      S("rect", { x: 626, y: 316, width: 274, height: 128, fill: "#152029", rx: 4, stroke: C.teal, "stroke-opacity": 0.5 }, ng);
      TX(ng, 642, 342, "the paper's answer", { "font-size": 12, "font-weight": 700, fill: C.teal });
      TX(ng, 642, 366, "· predict log depth", { "font-size": 11, fill: C.sub });
      TX(ng, 642, 386, "· grade shape, not scale (Eqn 4)", { "font-size": 11, fill: C.sub });
      TX(ng, 642, 406, "· coarse global net + fine net", { "font-size": 11, fill: C.sub });
      TX(ng, 642, 426, "  trained end-to-end on 120K images", { "font-size": 11, fill: C.sub });
      /* opacity ramp */
      var g1 = a1.getAttribute("opacity");
      function up(t) {
        var e = ease(t);
        a1.setAttribute("opacity", clamp(e * 1.6 - 0.1, 0, 1));
        a2.setAttribute("opacity", clamp(e * 1.6 - 0.6, 0, 1));
        ng.setAttribute("opacity", clamp(e * 1.4 - 0.5, 0, 1));
      }
      up(0);
      return { update: up };
    });

  /* ================= Scene 2 — coarse stack ================= */
  step("Step 2: The coarse stack trades resolution for context. An 11×11 stride-4 convolution starts the 96-map stack; every 2×2 max-pool doubles the receptive field, shrinking 304×228 down to 256 maps at 8×6 (Coarse 5). The fully connected layer Coarse 6 (4096 units, dropout) then sees the entire image - room scale, walls, vanishing points. Linear Coarse 7 paints the coarse depth map at quarter resolution (74×55 for NYU): learned upsampling templates, blurry but globally correct. Layers 1-5 are ImageNet-pretrained.",
    "Pooling builds the whole scene in one vector; Coarse 7 paints it back out",
    function (g) {
      TX(g, 60, 132, "COARSE STACK — WHOLE-IMAGE RECEPTIVE FIELD", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* pipeline of shrinking feature maps */
      var stages = [
        { x: 60, w: 96, h: 72, lab: "input\n304×228", sub: "RGB" },
        { x: 196, w: 60, h: 46, lab: "Coarse 1", sub: "96 @ 37×27" },
        { x: 296, w: 40, h: 31, lab: "Coarse 5", sub: "256 @ 8×6" },
      ];
      for (var i = 0; i < stages.length; i++) {
        var s = stages[i];
        var sg = S("g", {}, g);
        var y = 210 - s.h / 2;
        S("rect", { x: s.x, y: y, width: s.w, height: s.h, fill: "#20303f", stroke: C.blue, "stroke-width": 1.3, rx: 3 }, sg);
        var lines = s.lab.split("\n");
        for (var j = 0; j < lines.length; j++) TX(sg, s.x + s.w / 2, y + s.h / 2 + (j === 0 ? -2 : 12), lines[j], { "font-size": 9.5, fill: C.ink, "text-anchor": "middle" });
        TX(sg, s.x + s.w / 2, 262, s.sub, { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
        if (i < 2) { S("line", { x1: s.x + s.w + 6, y1: 210, x2: stages[i + 1].x - 10, y2: 210, stroke: C.dim, "stroke-width": 1.4 }, sg); arrowHead(stages[i + 1].x - 10, 210, "r", C.dim, sg); }
      }
      TX(g, 60, 160, "conv 11×11 s4", { "font-size": 10.5, fill: C.dim });
      TX(g, 196, 160, "5×5, 3×3, 3×3 + pools", { "font-size": 10.5, fill: C.dim });
      TX(g, 60, 306, "layers 1-5: ImageNet-pretrained", { "font-size": 10, fill: C.dim });
      /* arrow to FC */
      S("line", { x1: 348, y1: 210, x2: 402, y2: 210, stroke: C.dim, "stroke-width": 1.4 }, g);
      arrowHead(402, 210, "r", C.dim, g);
      /* FC 4096 cloud */
      var fg = S("g", {}, g);
      for (var r = 0; r < 3; r++) for (var c = 0; c < 9; c++) {
        S("circle", { cx: 418 + c * 12, cy: 176 + r * 26, r: 4.4, fill: (r + c) % 3 === 0 ? C.orange : "#54432a", opacity: 0.95 }, fg);
      }
      TX(fg, 470, 268, "Coarse 6: FC 4096 + dropout", { "font-size": 10.5, fill: C.orange, "text-anchor": "middle" });
      TX(fg, 470, 284, "field of view = entire image", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 534, y1: 204, x2: 586, y2: 204, stroke: C.dim, "stroke-width": 1.4 }, fg);
      arrowHead(586, 204, "r", C.dim, fg);
      /* coarse output: blurry map */
      var og = S("g", {}, g);
      S("rect", { x: 594, y: 158, width: 148, height: 104, fill: "#101820", stroke: C.line, rx: 3 }, og);
      var gg = S("radialGradient", { id: "gC" }, S("defs", {}, og));
      S("stop", { offset: "0%", "stop-color": C.teal }, gg);
      S("stop", { offset: "100%", "stop-color": "#0f2430" }, gg);
      S("ellipse", { cx: 668, cy: 212, rx: 52, ry: 36, fill: "url(#gC)", opacity: 0.85 }, og);
      S("rect", { x: 620, y: 180, width: 40, height: 26, fill: C.teal, opacity: 0.25 }, og);
      TX(og, 594, 282, "Coarse 7: learned upsample", { "font-size": 10.5, fill: C.teal });
      TX(og, 594, 298, "→ coarse map 1×74×55, ¼ res", { "font-size": 10.5, fill: C.teal });
      TX(og, 594, 314, "blurry but globally right", { "font-size": 10, fill: C.dim });
      /* bottom cards */
      var ng = S("g", {}, g);
      var cards = [
        ["2×2 pool = 2× receptive field", "37×27 → 8×6: every upper unit sees all 304×228 px"],
        ["Coarse 7 = learned templates", "Fig. 2: weights paint wall positions, doorways, road edges"],
        ["Why blurry is OK", "scale + layout are right; boundaries are the fine net's job"],
      ];
      for (var k = 0; k < 3; k++) {
        var cx = 60 + k * 292;
        S("rect", { x: cx, y: 356, width: 276, height: 92, fill: "#151c24", rx: 4, stroke: C.line }, ng);
        TX(ng, cx + 14, 384, cards[k][0], { "font-size": 11.5, "font-weight": 700, fill: C.ink });
        TX(ng, cx + 14, 408, cards[k][1], { "font-size": 10.5, fill: C.sub });
      }
      function up(t) {
        var e = ease(t);
        fg.setAttribute("opacity", clamp(e * 1.7 - 0.3, 0, 1));
        og.setAttribute("opacity", clamp(e * 1.7 - 0.8, 0, 1));
        ng.setAttribute("opacity", clamp(e * 1.5 - 0.7, 0, 1));
      }
      up(0);
      return { update: up };
    });
  /* ================= Scene 3 — fine stack ================= */
  step("Step 3: The fine stack edits the coarse map with local evidence. A separate 9×9 stride-2 convolution over the raw image (Fine 1, 63 maps) has a 45×45 pixel field of view - edges, corners, wall boundaries that pooling destroyed. The coarse map is concatenated with these features at Fine 2, and two zero-padded 5×5 convolutions refine at quarter resolution before the linear output Fine 4. Crucially, the coarse network is frozen while this happens: no gradient flows through it, so the global predictor stays stable and only learns to edit it.",
    "The fine net never re-derives the scene - it only bends the coarse map to match edges",
    function (g) {
      TX(g, 60, 132, "FINE STACK — LOCAL EDITING", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* left: raw image with 45x45 window */
      var ig = S("g", {}, g);
      S("rect", { x: 60, y: 158, width: 180, height: 136, fill: "#242c36", rx: 3, stroke: C.line }, ig);
      S("line", { x1: 66, y1: 240, x2: 234, y2: 240, stroke: C.dim, "stroke-width": 1.2 }, ig);
      S("rect", { x: 110, y: 214, width: 36, height: 26, fill: "#4a5665", stroke: C.dim }, ig);
      var win = S("rect", { x: 96, y: 190, width: 62, height: 62, fill: "none", stroke: C.orange, "stroke-width": 2 }, ig);
      TX(ig, 60, 314, "raw image, 45×45 window", { "font-size": 10.5, fill: C.sub });
      S("rect", { x: 258, y: 176, width: 84, height: 100, fill: "#20303f", stroke: C.blue, rx: 3 }, ig);
      TX(ig, 300, 222, "Fine 1", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
      TX(ig, 300, 240, "63 maps", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 244, y1: 226, x2: 252, y2: 226, stroke: C.dim, "stroke-width": 1.3 }, ig);
      arrowHead(254, 226, "r", C.dim, ig);
      TX(ig, 258, 166, "conv 9×9 s2 + pool", { "font-size": 10, fill: C.dim });
      /* coarse map enters from top-right of scene 2 story */
      var cg = S("g", {}, g);
      S("rect", { x: 60, y: 336, width: 282, height: 88, fill: "#151c24", rx: 4, stroke: C.line }, cg);
      var gk = S("radialGradient", { id: "gK" }, S("defs", {}, cg));
      S("stop", { offset: "0%", "stop-color": C.teal }, gk);
      S("stop", { offset: "100%", "stop-color": "#0f2430" }, gk);
      S("ellipse", { cx: 116, cy: 380, rx: 34, ry: 26, fill: "url(#gK)", opacity: 0.8 }, cg);
      TX(cg, 168, 366, "coarse map (frozen)", { "font-size": 11, "font-weight": 700, fill: C.teal });
      TX(cg, 168, 386, "input feature at Fine 2 -", { "font-size": 10.5, fill: C.sub });
      TX(cg, 168, 402, "no backprop through it", { "font-size": 10.5, fill: C.sub });
      /* center: concat + convs */
      var mg = S("g", {}, g);
      S("rect", { x: 384, y: 176, width: 70, height: 100, fill: "#2a2436", stroke: C.purple, rx: 3 }, mg);
      TX(mg, 419, 218, "Fine 2", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
      TX(mg, 419, 236, "cat, 64", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
      TX(mg, 384, 166, "concatenate", { "font-size": 10, fill: C.dim });
      S("line", { x1: 346, y1: 226, x2: 378, y2: 226, stroke: C.dim, "stroke-width": 1.3 }, mg);
      arrowHead(380, 226, "r", C.dim, mg);
      S("line", { x1: 342, y1: 380, x2: 419, y2: 380, stroke: C.dim, "stroke-width": 1.3 }, mg);
      S("line", { x1: 419, y1: 380, x2: 419, y2: 282, stroke: C.dim, "stroke-width": 1.3 }, mg);
      arrowHead(419, 280, "u", C.dim, mg);
      S("line", { x1: 460, y1: 226, x2: 492, y2: 226, stroke: C.dim, "stroke-width": 1.3 }, mg);
      arrowHead(494, 226, "r", C.dim, mg);
      S("rect", { x: 500, y: 176, width: 70, height: 100, fill: "#20303f", stroke: C.blue, rx: 3 }, mg);
      TX(mg, 535, 218, "Fine 3", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
      TX(mg, 535, 236, "5×5, 64", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
      TX(mg, 500, 166, "zero-padded 5×5", { "font-size": 10, fill: C.dim });
      S("line", { x1: 576, y1: 226, x2: 608, y2: 226, stroke: C.dim, "stroke-width": 1.3 }, mg);
      arrowHead(610, 226, "r", C.dim, mg);
      /* right: coarse vs refined */
      var rg = S("g", {}, g);
      S("rect", { x: 618, y: 158, width: 130, height: 92, fill: "#101820", stroke: C.line, rx: 3 }, rg);
      var gr = S("radialGradient", { id: "gR" }, S("defs", {}, rg));
      S("stop", { offset: "0%", "stop-color": C.teal }, gr);
      S("stop", { offset: "100%", "stop-color": "#0f2430" }, gr);
      S("ellipse", { cx: 683, cy: 204, rx: 44, ry: 30, fill: "url(#gR)", opacity: 0.8 }, rg);
      TX(rg, 618, 268, "coarse: smooth", { "font-size": 10.5, fill: C.sub });
      S("rect", { x: 768, y: 158, width: 130, height: 92, fill: "#101820", stroke: C.teal, rx: 3 }, rg);
      S("path", { d: "M 780 232 L 780 190 L 838 190 L 838 176 L 886 176 L 886 232 Z", fill: C.teal, opacity: 0.4 }, rg);
      S("path", { d: "M 780 190 L 838 190 L 838 176 L 886 176", stroke: C.teal, "stroke-width": 2.4, fill: "none" }, rg);
      S("rect", { x: 800, y: 200, width: 26, height: 20, fill: C.blue, opacity: 0.6 }, rg);
      TX(rg, 768, 268, "Fine 4: edges snapped", { "font-size": 10.5, fill: C.teal });
      S("line", { x1: 752, y1: 204, x2: 762, y2: 204, stroke: C.dim, "stroke-width": 1.3 }, rg);
      arrowHead(764, 204, "r", C.dim, rg);
      /* right notes */
      var ng = S("g", {}, g);
      S("rect", { x: 618, y: 292, width: 280, height: 132, fill: "#151c24", rx: 4, stroke: C.line }, ng);
      TX(ng, 634, 318, "what the fine net buys", { "font-size": 11.5, "font-weight": 700, fill: C.ink });
      TX(ng, 634, 342, "· Fig. 4: walls & furniture edges", { "font-size": 10.5, fill: C.sub });
      TX(ng, 634, 360, "  align with the photo", { "font-size": 10.5, fill: C.sub });
      TX(ng, 634, 380, "· error metrics barely move", { "font-size": 10.5, fill: C.sub });
      TX(ng, 634, 398, "  (NYU lin. RMSE 0.871→0.907)", { "font-size": 10.5, fill: C.sub });
      TX(ng, 634, 418, "· staged training keeps coarse stable", { "font-size": 10.5, fill: C.sub });
      function up(t) {
        var e = ease(t);
        mg.setAttribute("opacity", clamp(e * 1.8 - 0.4, 0, 1));
        rg.setAttribute("opacity", clamp(e * 1.8 - 1.0, 0, 1));
        ng.setAttribute("opacity", clamp(e * 1.6 - 0.9, 0, 1));
      }
      up(0);
      return { update: up };
    });

  /* ================= Scene 4 — scale-invariant loss ================= */
  step("Step 4: The loss is where the ambiguity is resolved. Errors are taken in log space, d = log y − log y*, and the loss is mean-squared error minus half the squared mean error (Eqn 4, λ = 0.5): a uniform scale mistake - which in log space is a constant shift - is discounted, while a wrong depth shape is charged in full. Eqn (3) rewrites the loss as the variance of the errors, computable in linear time. Training data is augmented with random depth rescaling to reinforce the invariance; at test time one centered crop runs the stacks in 0.01 s.",
    "Uniform scale mistakes are discounted; shape mistakes are charged in full",
    function (g) {
      TX(g, 60, 132, "SCALE-INVARIANT LOSS (EQN 4)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* equation card */
      var eg = S("g", {}, g);
      S("rect", { x: 60, y: 152, width: 420, height: 96, fill: "#151c24", rx: 4, stroke: C.line }, eg);
      TX(eg, 78, 184, "L  =  (1/n) Σ d²  −  λ (1/n²) (Σ d)²", { "font-size": 15, "font-weight": 700, fill: C.ink, "font-family": "monospace" });
      TX(eg, 78, 210, "d = log y − log y*,   λ = 0.5", { "font-size": 12, fill: C.teal, "font-family": "monospace" });
      TX(eg, 78, 232, "= variance of the log errors  (Eqn 3, O(n))", { "font-size": 10.5, fill: C.dim });
      /* toy example bars */
      var tg = S("g", {}, g);
      TX(tg, 60, 280, "TOY: truth 1 m & 2 m, prediction = exactly half", { "font-size": 11, "font-weight": 700, fill: C.ink });
      TX(tg, 60, 298, "d = [0.693, 0.693]  — a pure scale mistake", { "font-size": 10.5, fill: C.sub });
      var bars = [
        { lab: "λ = 0 (log-MSE)", v: 0.480, col: C.red },
        { lab: "λ = 0.5 (paper)", v: 0.240, col: C.orange },
        { lab: "λ = 1 (full inv.)", v: 0.0, col: C.teal },
      ];
      for (var i = 0; i < 3; i++) {
        var b = bars[i];
        var y0 = 320 + i * 34;
        TX(tg, 60, y0 + 15, b.lab, { "font-size": 10.5, fill: C.sub });
        S("rect", { x: 200, y: y0, width: 240, height: 20, fill: "#1a222c", rx: 3 }, tg);
        var w = 240 * (b.v / 0.48);
        if (w > 0) S("rect", { x: 200, y: y0, width: Math.max(w, 3), height: 20, fill: b.col, rx: 3, opacity: 0.9 }, tg);
        TX(tg, 452, y0 + 15, b.v.toFixed(3), { "font-size": 11, fill: b.col, "font-family": "monospace" });
      }
      var sg = S("g", {}, g);
      TX(sg, 60, 434, "shape error d = [+0.693, −0.693]: mean = 0 → charged 0.480 at every λ", { "font-size": 10.5, fill: C.red });
      /* right: notes */
      var ng = S("g", {}, g);
      S("rect", { x: 560, y: 152, width: 340, height: 130, fill: "#151c24", rx: 4, stroke: C.line }, ng);
      TX(ng, 576, 178, "why it works", { "font-size": 11.5, "font-weight": 700, fill: C.ink });
      TX(ng, 576, 202, "· global scale = constant shift in log space", { "font-size": 10.5, fill: C.sub });
      TX(ng, 576, 220, "· mean-removal cancels exactly that direction", { "font-size": 10.5, fill: C.sub });
      TX(ng, 576, 238, "· α (Eqn 1): eᵅ = best scale to align prediction", { "font-size": 10.5, fill: C.sub });
      TX(ng, 576, 256, "· pairwise form (Eqn 2): only Δlog depth matters", { "font-size": 10.5, fill: C.sub });
      var og = S("g", {}, g);
      S("rect", { x: 560, y: 298, width: 340, height: 126, fill: "#152029", rx: 4, stroke: C.teal, "stroke-opacity": 0.5 }, og);
      TX(og, 576, 324, "evidence it matters", { "font-size": 11.5, "font-weight": 700, fill: C.teal });
      TX(og, 576, 348, "· oracle mean fix: Make3D 0.41→0.33,", { "font-size": 10.5, fill: C.sub });
      TX(og, 576, 366, "  ours 0.28→0.22 log RMSE", { "font-size": 10.5, fill: C.sub });
      TX(og, 576, 386, "· λ = 0.5 beats λ = 0 qualitatively (Fig. 3)", { "font-size": 10.5, fill: C.sub });
      TX(og, 576, 406, "· augmentation: scale s∈[1,1.5], depths ÷ s", { "font-size": 10.5, fill: C.sub });
      function up(t) {
        var e = ease(t);
        tg.setAttribute("opacity", clamp(e * 1.7 - 0.2, 0, 1));
        sg.setAttribute("opacity", clamp(e * 1.7 - 0.8, 0, 1));
        og.setAttribute("opacity", clamp(e * 1.6 - 0.7, 0, 1));
      }
      up(0);
      return { update: up };
    });

  /* ================= Scene 5 — headline results ================= */
  step("Step 5: The result: a single deep network beat every hand-designed depth-cue system on both benchmarks - scale-invariant log RMSE 0.219 vs 0.325 for Make3D on NYU Depth v2 and 0.246 vs 0.327 on KITTI, a 35% and 31% average relative gain - at 0.01 s per image. The coarse net alone already beat all baselines; the fine net added the boundary sharpness visible in Fig. 4. The scale-invariant log objective introduced here is still the standard training loss for monocular depth estimation today.",
    "35% / 31% average relative gain over the best prior system, on both datasets",
    function (g) {
      TX(g, 60, 132, "HEADLINE — SCALE-INVARIANT LOG RMSE (LOWER IS BETTER)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      function chart(x0, title, rows) {
        var cg = S("g", {}, g);
        S("rect", { x: x0, y: 150, width: 400, height: 220, fill: "#12181f", rx: 4, stroke: C.line }, cg);
        TX(cg, x0 + 16, 176, title, { "font-size": 12, "font-weight": 700, fill: C.ink });
        var base = 340, maxV = 0.40;
        for (var i = 0; i < rows.length; i++) {
          var r = rows[i];
          var y = base - (i + 1) * 36 + 4;
          TX(cg, x0 + 16, y + 14, r[0], { "font-size": 10.5, fill: r[2] });
          var w = 240 * (r[1] / maxV);
          S("rect", { x: x0 + 150, y: y, width: w, height: 18, fill: r[2], opacity: 0.85, rx: 2 }, cg);
          TX(cg, x0 + 156 + w, y + 14, r[1].toFixed(3), { "font-size": 10.5, fill: C.ink, "font-family": "monospace" });
        }
        return cg;
      }
      var c1 = chart(60, "NYU Depth v2 (Table 1)", [
        ["Mean predictor", 0.304, C.dim],
        ["Make3D", 0.325, C.dim],
        ["Ours coarse", 0.221, C.blue],
        ["Ours coarse+fine", 0.219, C.teal],
      ]);
      var c2 = chart(500, "KITTI 2012 (Table 2)", [
        ["Mean predictor", 0.359, C.dim],
        ["Make3D", 0.327, C.dim],
        ["Ours coarse", 0.248, C.blue],
        ["Ours coarse+fine", 0.246, C.teal],
      ]);
      /* stat cards */
      var sg = S("g", {}, g);
      var cards = [
        ["35% / 31%", "average relative gain vs runner-up (NYU / KITTI)"],
        ["0.01 s", "per image on NYU, one GTX Titan Black"],
        ["2.6 days", "total training (38 h coarse + 26 h fine)"],
      ];
      for (var k = 0; k < 3; k++) {
        var cx = 60 + k * 292;
        S("rect", { x: cx, y: 386, width: 276, height: 58, fill: "#151c24", rx: 4, stroke: C.line }, sg);
        TX(sg, cx + 16, 412, cards[k][0], { "font-size": 17, "font-weight": 800, fill: C.teal });
        TX(sg, cx + 16, 432, cards[k][1], { "font-size": 9.5, fill: C.sub });
      }
      var bg = S("g", {}, g);
      S("rect", { x: 60, y: 456, width: 840, height: 40, fill: "#12241f", rx: 4, stroke: C.teal, "stroke-opacity": 0.4 }, bg);
      TX(bg, 480, 481, "first end-to-end deep monocular depth — the scale-invariant log loss outlived the paper", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      function up(t) {
        var e = ease(t);
        c1.setAttribute("opacity", clamp(e * 1.8 - 0.2, 0, 1));
        c2.setAttribute("opacity", clamp(e * 1.8 - 0.5, 0, 1));
        sg.setAttribute("opacity", clamp(e * 1.7 - 0.9, 0, 1));
        bg.setAttribute("opacity", clamp(e * 1.6 - 1.0, 0, 1));
      }
      up(0);
      return { update: up };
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
    TX(svg, 40, 54, "Monocular Depth via a Two-Stack CNN", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Eigen, Puhrsch, Fergus — NIPS 2014 — coarse global map, fine local refinement", { "font-size": 17, fill: C.sub });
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