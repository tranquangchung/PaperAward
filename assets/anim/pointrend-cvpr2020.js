/* PointRend: Image Segmentation as Rendering (Kirillov et al., CVPR 2020, arXiv 1912.08193)
   6 scenes: FLOPs problem, module anatomy, subdivision step, sampling strategies, resolution ablation, headline. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* S1 — why high-resolution masks are expensive; Table 2 FLOPs */
  step("Mask R-CNN's mask head outputs 28x28 masks. Forcing 224x224 output through convolutions costs 34B FLOPs per mask. PointRend renders it for 0.9B.",
    "Source: Table 2. FLOPs and activation counts for one 224x224 output mask (conv baseline uses 112x112 RoIAlign).",
    function (g) {
      heading(g, "The price of a sharp mask: FLOPs per 224x224 output");
      var f1 = hbar(g, 70, 166, 290, 20, C.sub, "4x conv 28x28 (default)", "0.5B");
      var f2 = hbar(g, 70, 206, 290, 20, C.red, "4x conv 224x224 (RoIAlign 112x112)", "34B");
      var f3 = hbar(g, 70, 246, 290, 20, C.teal, "PointRend 224x224", "0.9B");
      TX(g, 70, 286, "activations for the same output", { "font-size": 13, fill: C.dim });
      TX(g, 70, 312, "4x conv 28x28: 0.5M   |   4x conv 224x224: 33M   |   PointRend: 0.7M", { "font-size": 14, fill: C.sub });
      card(g, 70, 340, 380, 110, C.orange, "Why the baseline explodes", [
        "every pixel pays for a full conv head",
        "RoIAlign input must grow to 112x112",
        "interior pixels get 68x the compute for no detail"
      ]);
      card(g, 470, 160, 440, 130, C.teal, "PointRend's trick", [
        "predict only at adaptively selected points",
        "fill smooth regions by interpolation",
        ">30x less compute than 4x conv at 224x224"
      ]);
      card(g, 470, 310, 440, 115, C.blue, "Speed", [
        "unoptimized implementation: ~13 fps",
        "same rate as a 56x56 conv head, which",
        "scores lower AP (34.5) than 28x28 (35.2)"
      ]);
      return {
        update: function (tt) {
          f1.set(0.5 / 34 * Math.min(1, tt / 0.15), tt > 0.05);
          f2.set(1 * Math.min(1, (tt - 0.15) / 0.2), tt > 0.2);
          f3.set(0.9 / 34 * Math.min(1, (tt - 0.4) / 0.15), tt > 0.45);
        }
      };
    });

  /* S2 — architecture flow: coarse head + fine features -> point MLP */
  step("PointRend keeps the standard detector, adds a point head: interpolate fine-grained res2 features and the coarse mask prediction at selected points, then score each with a small shared MLP.",
    "Source: Fig. 3 and Sec. 3.2. Coarse-prediction features make the prediction region-specific for overlapping boxes.",
    function (g) {
      heading(g, "Anatomy of the PointRend module");
      var n1 = node(g, 150, 200, 34, "image", C.blue);
      var n2 = node(g, 330, 200, 34, "CNN", C.blue);
      var n3 = node(g, 510, 150, 30, "coarse head", C.orange);
      var n4 = node(g, 510, 260, 30, "res2 map", C.orange);
      var n5 = node(g, 680, 205, 30, "interp", C.teal);
      var n6 = node(g, 830, 205, 30, "MLP", C.teal);
      arrow(g, 184, 200, 292, 200, C.dim);
      arrow(g, 360, 186, 476, 162, C.dim);
      arrow(g, 360, 214, 476, 248, C.dim);
      arrow(g, 544, 158, 648, 196, C.dim);
      arrow(g, 544, 252, 648, 214, C.dim);
      arrow(g, 714, 205, 796, 205, C.dim);
      TX(g, 680, 285, "fine + coarse features", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 830, 285, "label per point", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      card(g, 70, 320, 380, 130, C.orange, "Coarse prediction features", [
        "K-class probabilities of the coarse mask,",
        "interpolated at each point",
        "region-specific: one pixel in two boxes",
        "gets different predictions per instance"
      ]);
      card(g, 470, 320, 440, 130, C.teal, "Point head", [
        "small MLP, weights shared by all points",
        "and regions (like PointNet / graph conv)",
        "robust: depth or width changes show no",
        "significant difference in experiments"
      ]);
      return {
        update: function (tt) {
          var a = ease(Math.min(1, tt / 0.2));
          n1.style.opacity = Math.min(1, tt / 0.1);
          n2.style.opacity = Math.min(1, (tt - 0.1) / 0.1);
          n3.style.opacity = Math.min(1, (tt - 0.25) / 0.1);
          n4.style.opacity = Math.min(1, (tt - 0.35) / 0.1);
          n5.style.opacity = Math.min(1, (tt - 0.5) / 0.1);
          n6.style.opacity = Math.min(1, (tt - 0.6) / 0.1);
        }
      };
    });

  /* S3 — one adaptive subdivision step, 4x4 -> 8x8 -> ... */
  step("Subdivision rendering: upsample the coarse mask 2x, predict only the N most ambiguous points (dots) on the denser grid, repeat. 7x7 to 224x224 takes 5 steps with N=28².",
    "Source: Fig. 4 and Sec. 3.1. Total predictions: 28² x 4.25 points, 15x fewer than the 224² pixels of a full grid.",
    function (g) {
      heading(g, "One subdivision step: upsample, then render the uncertain");
      function grid(gx, gy, n, cell, col) {
        var cells = [];
        for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
          var v = ((i * 7 + j * 13) % 5) / 5;
          cells.push(S("rect", { x: gx + j * cell, y: gy + i * cell, width: cell - 1, height: cell - 1, fill: col, opacity: 0.25 + v * 0.55 }, g));
        }
        return cells;
      }
      TX(g, 70, 152, "4x4 coarse", { "font-size": 13, fill: C.dim });
      grid(70, 164, 4, 26, "#5b6f85");
      arrow(g, 186, 216, 236, 216, C.dim);
      TX(g, 211, 204, "2x", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 250, 152, "8x8 upsampled + N points", { "font-size": 13, fill: C.dim });
      grid(250, 164, 8, 13, "#5b6f85");
      var dots = [];
      var dp = [[2,3],[2,4],[2,5],[3,2],[3,3],[3,4],[4,1],[4,2],[4,3],[4,4],[5,0],[5,1],[5,2],[5,3],[5,5],[6,2],[6,3],[7,3]];
      for (var d = 0; d < dp.length; d++) {
        dots.push(S("circle", { cx: 250 + dp[d][1] * 13 + 6, cy: 164 + dp[d][0] * 13 + 6, r: 2.6, fill: C.ink }, g));
      }
      arrow(g, 372, 216, 422, 216, C.teal);
      TX(g, 397, 204, "point pred", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 436, 152, "8x8 refined", { "font-size": 13, fill: C.dim });
      grid(436, 164, 8, 13, "#2dd4a7");
      card(g, 70, 300, 380, 120, C.orange, "Uncertainty picks the points", [
        "binary mask: keep points with |p - 0.5| large",
        "semantic: gap between top-1 and top-2 scores",
        "smooth interiors are never recomputed"
      ]);
      card(g, 470, 300, 440, 120, C.teal, "Budget over 5 steps (7x7 -> 224x224)", [
        "step 1 offers only 14² = 196 points",
        "then N = 28² = 784 per step",
        "total 28² x 4.25: 15x fewer than 224²"
      ]);
      return {
        update: function (tt) {
          for (var d = 0; d < dots.length; d++) {
            dots[d].style.opacity = clamp((tt - 0.25 - d * 0.02) / 0.05, 0, 1);
          }
        }
      };
    });

  /* S4 — training-time point selection strategies; Table 4 */
  step("Training samples 14² points per box: over-generate kN candidates, keep the beta*N most uncertain, fill the rest uniformly. Mild bias (k=3, beta=0.75) beats grid and uniform.",
    "Source: Table 4, COCO mask AP with 14² = 196 points per box. Heavily biased sampling loses to uniform: coverage matters.",
    function (g) {
      heading(g, "Which training points? Mild bias wins, heavy bias fails");
      var lo = 33, hi = 37;
      function frac(v) { return (v - lo) / (hi - lo); }
      TX(g, 70, 148, "COCO mask AP (bars start at 33)", { "font-size": 13, fill: C.dim });
      var b1 = hbar(g, 70, 172, 290, 20, C.sub, "regular grid", "35.7");
      var b2 = hbar(g, 70, 212, 290, 20, C.sub, "uniform (k=1, beta=0.0)", "35.9");
      var b3 = hbar(g, 70, 252, 290, 20, C.teal, "mildly biased (k=3, beta=0.75)", "36.3");
      var b4 = hbar(g, 70, 292, 290, 20, C.red, "heavily biased (k=10, beta=1.0)", "34.4");
      card(g, 70, 330, 380, 125, C.orange, "Three sampling principles", [
        "(i) over-generate: kN candidates uniformly",
        "(ii) importance: keep beta*N most uncertain",
        "(iii) coverage: rest drawn uniformly",
        "plateau: 2<k<5 and 0.75<beta<1.0 all work"
      ]);
      card(g, 470, 160, 440, 130, C.teal, "Non-iterative by design", [
        "backprop through subdivision is awkward,",
        "so training samples points in one parallel",
        "shot (like RPN + Fast R-CNN training)",
        "losses only on sampled points + coarse mask"
      ]);
      card(g, 470, 310, 440, 90, C.blue, "Fewer points still work", [
        "49 points per box maintain AP, but with",
        "increased run-to-run variance"
      ]);
      return {
        update: function (tt) {
          b1.set(frac(35.7) * Math.min(1, tt / 0.15), tt > 0.05);
          b2.set(frac(35.9) * Math.min(1, (tt - 0.1) / 0.15), tt > 0.15);
          b3.set(frac(36.3) * Math.min(1, (tt - 0.2) / 0.15), tt > 0.25);
          b4.set(frac(34.4) * Math.min(1, (tt - 0.3) / 0.15), tt > 0.35);
        }
      };
    });

  /* S5 — resolution ablation; Table 3 + semantic results */
  step("AP saturates quickly with resolution: 36.1 at 28x28, 36.3 from 112x112 on. But visually detail keeps improving, and semantic mIoU gains just as clearly at full image resolution.",
    "Source: Tables 3, 6-7. Semantic PointRend reaches 1024x2048 output from only 32k predicted points (N=8096 per step).",
    function (g) {
      heading(g, "AP saturates; boundaries and mIoU keep improving");
      var lo = 35.8, hi = 36.4;
      function frac(v) { return (v - lo) / (hi - lo); }
      TX(g, 70, 148, "COCO mask AP by output resolution (bars start at 35.8)", { "font-size": 13, fill: C.dim });
      var r1 = hbar(g, 70, 176, 290, 18, C.sub, "28x28", "36.1");
      var r2 = hbar(g, 70, 210, 290, 18, C.sub, "56x56", "36.2");
      var r3 = hbar(g, 70, 244, 290, 18, C.teal, "112x112", "36.3");
      var r4 = hbar(g, 70, 278, 290, 18, C.teal, "224x224", "36.3");
      card(g, 70, 316, 380, 110, C.orange, "Why AP saturates", [
        "IoU is dominated by object interiors,",
        "which coarse masks already nail;",
        "boundaries barely move the metric"
      ]);
      card(g, 470, 160, 440, 140, C.teal, "Semantic segmentation mIoU", [
        "DeepLabV3-OS-16 64x128: 77.2",
        "DeepLabV3-OS-8 128x256: 77.8",
        "DeepLabV3 + PointRend 1024x2048: 78.4",
        "SemanticFPN P2-P5 + PointRend: 78.6"
      ]);
      card(g, 470, 320, 440, 90, C.blue, "Same machinery, whole image", [
        "one 'region' per scene; uncertainty = top-1",
        "minus top-2 gap; 32k points for 2M pixels"
      ]);
      return {
        update: function (tt) {
          r1.set(frac(36.1) * Math.min(1, tt / 0.15), tt > 0.05);
          r2.set(frac(36.2) * Math.min(1, (tt - 0.1) / 0.15), tt > 0.15);
          r3.set(frac(36.3) * Math.min(1, (tt - 0.2) / 0.15), tt > 0.25);
          r4.set(frac(36.3) * Math.min(1, (tt - 0.3) / 0.15), tt > 0.35);
        }
      };
    });

  /* S6 — headline results */
  step("Headline: swapping the mask head for PointRend lifts COCO AP 35.2 to 36.3, AP* 37.6 to 39.7 and Cityscapes 33.0 to 35.8, at 0.9B instead of 34B FLOPs.",
    "Source: Tables 1-2, Mask R-CNN R50-FPN 1x schedule. Gaps widen under LVIS-quality annotations (AP*) and larger models (Table 5: X101 40.9 vs 39.5).",
    function (g) {
      heading(g, "PointRend vs the default 4x conv mask head (Mask R-CNN, R50-FPN)");
      var lo = 32, hi = 40;
      function frac(v) { return (v - lo) / (hi - lo); }
      TX(g, 70, 150, "COCO AP", { "font-size": 13, fill: C.dim });
      var a1 = hbar(g, 70, 178, 290, 16, C.red, "4x conv 28x28", "35.2");
      var a2 = hbar(g, 70, 216, 290, 16, C.teal, "PointRend 224x224", "36.3");
      TX(g, 70, 250, "COCO AP* (LVIS annotations)", { "font-size": 13, fill: C.dim });
      var s1 = hbar(g, 70, 276, 290, 16, C.red, "4x conv", "37.6");
      var s2 = hbar(g, 70, 314, 290, 16, C.teal, "PointRend", "39.7");
      TX(g, 70, 350, "Cityscapes instance AP", { "font-size": 13, fill: C.dim });
      var c1 = hbar(g, 70, 376, 290, 16, C.red, "4x conv", "33.0");
      var c2 = hbar(g, 70, 414, 290, 16, C.teal, "PointRend", "35.8");
      card(g, 470, 160, 440, 120, C.teal, "The gain by the numbers", [
        "+1.1 COCO AP, +2.1 AP*, +2.8 Cityscapes",
        "30x less compute than 34B conv baseline",
        "~13 fps unoptimized for 224x224 masks"
      ]);
      card(g, 470, 300, 440, 110, C.orange, "It scales with the model", [
        "3x schedule: R50 38.2, R101 39.8,",
        "X101 40.9 AP (vs 37.2 / 38.6 / 39.5",
        "for the default head) — Table 5"
      ]);
      return {
        update: function (tt) {
          a1.set(frac(35.2) * Math.min(1, tt / 0.12), tt > 0.05);
          a2.set(frac(36.3) * Math.min(1, (tt - 0.08) / 0.12), tt > 0.13);
          s1.set(frac(37.6) * Math.min(1, (tt - 0.2) / 0.12), tt > 0.25);
          s2.set(frac(39.7) * Math.min(1, (tt - 0.28) / 0.12), tt > 0.33);
          c1.set(frac(33.0) * Math.min(1, (tt - 0.4) / 0.12), tt > 0.45);
          c2.set(frac(35.8) * Math.min(1, (tt - 0.48) / 0.12), tt > 0.53);
        }
      };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PointRend: Image Segmentation as Rendering", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kirillov et al., CVPR 2020 — render masks at adaptive points; sharp boundaries, 30x less compute.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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