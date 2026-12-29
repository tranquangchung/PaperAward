/* DenseNet (CVPR 2017 Best Paper) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/densenet-cvpr2017.js"></script>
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

  /* ---------- palette (dark card, same family as wav2vec2) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };
  /* one color per feature-map source: x0 input, then layers 1..4 */
  var PAL = [C.slate, C.orange, C.teal, C.blue, C.purple];

  /* a "feature-map stack": depth offset sheets, front sheet on top */
  function sheets(parent, x, y, w, h, depth, fill, rx) {
    var i;
    for (i = depth - 1; i >= 0; i--) {
      S("rect", {
        x: x + i * 3, y: y - i * 3, width: w, height: h, rx: rx == null ? 5 : rx,
        fill: fill, opacity: i === 0 ? 1 : 0.35 + 0.12 * (depth - 1 - i)
      }, parent);
    }
  }
  function arrowHead(parent, x, y, dir, color) {
    /* dir: "r" | "l" | "d" */
    var d = dir === "r" ? "M" + x + " " + y + " l-8 -5 v10 z"
      : dir === "l" ? "M" + x + " " + y + " l8 -5 v10 z"
        : "M" + x + " " + y + " l-5 -8 h10 z";
    return S("path", { d: d, fill: color || C.sub }, parent);
  }
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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
  /* staggered draw-in for a list of paths */
  function drawIn(paths, e) {
    var n = paths.length, i, p, len;
    for (i = 0; i < n; i++) {
      p = paths[i];
      len = p.__len || (p.__len = p.getTotalLength());
      p.setAttribute("stroke-dasharray", len);
      p.setAttribute("stroke-dashoffset", len * (1 - clamp(e * (n + 2) - i, 0, 1)));
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — plain stack vs dense block ============ */
  step("Same 4 layers. A plain net has 4 direct connections; a dense block has 10.",
    "L = 4 layers: plain nets connect L = 4 pairs; dense blocks connect L(L+1)/2 = 10",
    function (g) {
      var LY = [150, 216, 282, 348], LW = 140, LH = 38, i, j, paths = [], a;
      TX(g, 220, 128, "plain CNN", { "font-size": 18, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(g, 700, 106, "input x₀", { "font-size": 15, fill: C.slate, "text-anchor": "middle" });
      TX(g, 700, 128, "dense block", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* plain column: 4 rects + 4 straight connections */
      for (i = 0; i < 4; i++) {
        sheets(g, 150, LY[i], LW, LH, 2, "#3a2530");
        S("rect", { x: 150, y: LY[i], width: LW, height: LH, rx: 5, fill: "#52222e", stroke: C.red, "stroke-width": 1.5 }, g);
        TX(g, 220, LY[i] + 24, "layer " + (i + 1), { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        var y2 = i === 0 ? 106 : LY[i - 1] + LH;
        var y1 = i === 0 ? 116 : LY[i];
        paths.push(S("line", { x1: 220, y1: y1, x2: 220, y2: y2, stroke: C.red, "stroke-width": 2 }, g));
      }
      arrowHead(g, 220, 112, "d", C.red);
      TX(g, 220, 96, "reads 1 previous layer", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* dense column: input box + 4 rects + 10 fan connections */
      sheets(g, 640, LY[0], LW, LH, 2, "#123a30");
      for (i = 0; i < 4; i++) {
        sheets(g, 640, LY[i], LW, LH, 2, "#123a30");
        S("rect", { x: 640, y: LY[i], width: LW, height: LH, rx: 5, fill: "#173f35", stroke: C.teal, "stroke-width": 1.5 }, g);
        TX(g, 710, LY[i] + 24, "layer " + (i + 1), { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        if (i === 0) continue;
        paths.push(S("line", { x1: 710, y1: LY[i - 1] + LH, x2: 710, y2: LY[i], stroke: C.teal, "stroke-width": 2 }, g));
      }
      /* x0 feeds every layer (4 curves) + each layer feeds every later layer (6 curves) */
      for (i = 1; i < 4; i++) {
        paths.push(S("path", {
          d: "M640 112 C 585 130, 585 " + (LY[i] + 19) + ", 640 " + (LY[i] + 19),
          fill: "none", stroke: C.slate, "stroke-width": 1.6
        }, g));
        for (j = 0; j < i; j++) {
          paths.push(S("path", {
            d: "M640 " + (LY[j] + 19) + " C " + (600 - 26 * (i - j)) + " " + (LY[j] + 19) +
              ", " + (600 - 26 * (i - j)) + " " + (LY[i] + 19) + ", 640 " + (LY[i] + 19),
            fill: "none", stroke: C.teal, "stroke-width": 1.6
          }, g));
        }
      }
      TX(g, 560, 400, "every arrow = one direct connection the loss can use", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "connections · plain net" },
        { x: 480, c: C.teal, label: "connections · dense block" },
        { x: 790, c: C.blue, label: "formula" }
      ]);
      return {
        update: function (t) {
          drawIn(paths, ease(t));
          var e = ease(t);
          ctr.set([String(Math.round(lerp(0, 4, e))), String(Math.round(lerp(0, 10, e))), "L(L+1)/2"]);
        }
      };
    });

  /* ============ scene 2 — growth rate k = 4: bars stay narrow ============ */
  step("Each layer reads everything but adds only k = 4 new maps: 4 → 8 → 12 → 16 → 20 channels.",
    "input to layer ℓ has k₀ + k(ℓ−1) channels — here k₀ = 4, k = 4",
    function (g) {
      var K0 = 4, K = 4, CH = 9, BASE = 366, BW = 96, XS = [95, 265, 435, 605, 775], i, j;
      var bars = [], counts = [], names = ["x₀ input", "x₁", "x₂", "x₃", "x₄"];
      for (i = 0; i < 5; i++) {
        bars.push([]); counts.push([]);
        var nch = K0 + K * i;
        for (j = 0; j <= i; j++) {
          var n = (j === 0 ? K0 : K);
          var y = BASE - (j + 1) * n * CH;
          var r = S("rect", {
            x: XS[i], y: y, width: BW, height: n * CH - 2, rx: 3,
            fill: PAL[j], opacity: j === i ? 1 : 0.85,
            stroke: j === i ? C.ink : "none", "stroke-width": j === i ? 1.2 : 0
          }, g);
          bars[i].push(r); counts[i].push(n);
        }
        TX(g, XS[i] + BW / 2, BASE + 24, names[i], { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
        var ct = TX(g, XS[i] + BW / 2, BASE - nch * CH - 12, "", {
          "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle"
        });
        counts[i].push(null); bars[i].push(ct);
      }
      legend(g, [
        { c: PAL[0], label: "input maps" },
        { c: PAL[1], label: "layer 1 adds 4" },
        { c: PAL[2], label: "layer 2 adds 4" },
        { c: PAL[3], label: "layer 3 adds 4" },
        { c: PAL[4], label: "layer 4 adds 4" }
      ], 130);
      TX(g, 400, 168, "each layer adds only its 4 new maps to the stack",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "growth rate k (new maps / layer)" },
        { x: 480, c: C.teal, label: "channels after 4 layers" },
        { x: 790, c: C.blue, label: "maps read by layer 4" }
      ]);
      return {
        update: function (t) {
          var e = ease(t) * 5, i2, j2, segs;
          for (i2 = 0; i2 < 5; i2++) {
            segs = bars[i2];
            for (j2 = 0; j2 < segs.length - 1; j2++) {
              var on = clamp(e - i2 - j2 * 0.18, 0, 1);
              segs[j2].setAttribute("opacity", on * (j2 === i2 ? 1 : 0.85));
            }
            var shown = Math.round((K0 + K * i2) * clamp(e - i2, 0, 1));
            segs[segs.length - 1].textContent = shown ? shown + " ch" : "";
          }
          ctr.set([String(K), String(Math.round(20 * clamp(e - 3, 0, 1)) || (e > 3.05 ? 20 : 0)), "16"]);
        }
      };
    });

  /* ============ scene 3 — one layer: read all, add k ============ */
  step("One layer: read all earlier maps, run BN–ReLU–Conv, concatenate k fresh maps onto them.",
    "xℓ = Hℓ([x₀, …, xℓ₋₁]) with Hℓ = BN–ReLU–Conv(3×3); DenseNet-B adds a 1×1 bottleneck to cut compute",
    function (g) {
      /* top: add vs concat */
      TX(g, 250, 128, "ResNet: add", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      S("rect", { x: 90, y: 146, width: 90, height: 26, rx: 4, fill: "#173f35", stroke: C.teal }, g);
      TX(g, 135, 164, "x", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 182, y1: 159, x2: 218, y2: 159, stroke: C.sub, "stroke-width": 1.6 }, g);
      arrowHead(g, 222, 159, "r");
      S("circle", { cx: 244, cy: 159, r: 13, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 244, 165, "+", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      S("line", { x1: 258, y1: 159, x2: 294, y2: 159, stroke: C.sub, "stroke-width": 1.6 }, g);
      arrowHead(g, 298, 159, "r");
      S("rect", { x: 302, y: 146, width: 90, height: 26, rx: 4, fill: "#3d3350", stroke: C.purple }, g);
      TX(g, 347, 164, "x + H(x)", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, 250, 196, "features mix into one stream", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 700, 128, "DenseNet: concatenate", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 590, y: 146, width: 55, height: 26, rx: 4, fill: "#173f35", stroke: C.teal }, g);
      TX(g, 617, 164, "x", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 649, y: 146, width: 38, height: 26, rx: 4, fill: "#4a3413", stroke: C.orange }, g);
      TX(g, 668, 164, "H(x)", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 693, y1: 159, x2: 730, y2: 159, stroke: C.sub, "stroke-width": 1.6 }, g);
      arrowHead(g, 734, 159, "r");
      S("rect", { x: 738, y: 146, width: 55, height: 26, rx: 4, fill: "#173f35", stroke: C.teal }, g);
      S("rect", { x: 797, y: 146, width: 38, height: 26, rx: 4, fill: "#4a3413", stroke: C.orange }, g);
      TX(g, 712, 196, "stays side by side — nothing is overwritten", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 40, y1: 222, x2: 920, y2: 222, stroke: C.line }, g);
      /* bottom: the layer pipeline */
      var flow = [], i;
      TX(g, 60, 252, "input of layer ℓ:  [x₀ … xℓ₋₁]  = 12 maps", { "font-size": 15, fill: C.sub });
      for (i = 0; i < 3; i++) {
        S("rect", { x: 60 + i * 6, y: 266 + i * 6, width: 190, height: 54, rx: 5, fill: PAL[i], opacity: 0.9 }, g);
      }
      S("rect", { x: 72 + 12, y: 266 + 12, width: 190, height: 54, rx: 5, fill: PAL[0], opacity: 0.9, stroke: C.ink, "stroke-width": 1.2 }, g);
      TX(g, 178, 300, "12 maps read", { "font-size": 15, "font-weight": 700, fill: C.bg, "text-anchor": "middle" });
      flow.push(S("line", { x1: 286, y1: 296, x2: 330, y2: 296, stroke: C.sub, "stroke-width": 2 }, g));
      arrowHead(g, 334, 296, "r");
      S("rect", { x: 338, y: 270, width: 150, height: 52, rx: 6, fill: "#1b2531", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 413, 292, "BN–ReLU", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 413, 312, "Conv 3×3 (k = 4 out)", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      flow.push(S("line", { x1: 492, y1: 296, x2: 536, y2: 296, stroke: C.sub, "stroke-width": 2 }, g));
      arrowHead(g, 540, 296, "r");
      TX(g, 620, 252, "output of layer ℓ:  12 + 4 = 16 maps", { "font-size": 15, fill: C.sub });
      S("rect", { x: 544, y: 268, width: 152, height: 50, rx: 5, fill: PAL[0], opacity: 0.9 }, g);
      S("rect", { x: 544 + 152 * 0.75, y: 268, width: 152 * 0.25, height: 50, rx: 5, fill: C.orange }, g);
      TX(g, 620, 298, "[ xℓ₋₁ │ 4 new ]", { "font-size": 14.5, "font-weight": 700, fill: C.bg, "text-anchor": "middle" });
      flow.push(S("line", { x1: 700, y1: 296, x2: 744, y2: 296, stroke: C.sub, "stroke-width": 2 }, g));
      arrowHead(g, 748, 296, "r");
      S("rect", { x: 752, y: 272, width: 130, height: 48, rx: 6, fill: "#1b2531", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      TX(g, 817, 292, "layer ℓ+1", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 817, 310, "reads all 16", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 366, "DenseNet-B: a 1×1 conv (4k maps) before the 3×3 shrinks compute; DenseNet-C halves channels at transitions (θ = 0.5).",
        { "font-size": 14.5, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.slate, label: "maps read by this layer" },
        { x: 480, c: C.orange, label: "maps it adds (k)" },
        { x: 790, c: C.teal, label: "maps the next layer reads" }
      ]);
      return {
        update: function (t) {
          drawIn(flow, ease(t));
          ctr.set([String(Math.round(12 * ease(t))), "4", String(Math.round(16 * ease(t)))]);
        }
      };
    });

  /* ============ scene 4 — dense blocks + transitions ============ */
  step("Concatenation needs equal sizes, so layers form dense blocks; transitions shrink maps between them.",
    "transition = BN + 1×1 conv + 2×2 average pooling; CIFAR: 3 blocks at 32×32 → 16×16 → 8×8",
    function (g) {
      var BASE = 388, flow = [], i, j;
      var blocks = [
        { x: 118, w: 190, h: 190, n: 6, lab: "32×32" },
        { x: 372, w: 160, h: 132, n: 5, lab: "16×16" },
        { x: 596, w: 130, h: 88, n: 4, lab: "8×8" }
      ];
      TX(g, 56, 252, "3×3 stem,", { "font-size": 13.5, fill: C.slate, "text-anchor": "middle" });
      TX(g, 56, 270, "16 maps", { "font-size": 13.5, fill: C.slate, "text-anchor": "middle" });
      TX(g, 56, 288, "(CIFAR)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      for (i = 0; i < 3; i++) {
        var b = blocks[i], y = BASE - b.h;
        sheets(g, b.x, y, b.w, b.h, 2, "#12303a");
        S("rect", { x: b.x, y: y, width: b.w, height: b.h, rx: 7, fill: "#14232e", stroke: C.blue, "stroke-width": 1.8 }, g);
        TX(g, b.x + b.w / 2, y + 24, "dense block", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        /* mini dense arrows inside */
        for (j = 1; j < b.n; j++) {
          flow.push(S("path", {
            d: "M" + (b.x + 18) + " " + (y + 40 + j * 13) +
              " C " + (b.x + 2 + j) + " " + (y + 40 + j * 13) + ", " + (b.x + 2 + j) + " " + (y + 40) + ", " + (b.x + 18) + " " + (y + 40),
            fill: "none", stroke: C.teal, "stroke-width": 1.2, opacity: 0.75
          }, g));
        }
        TX(g, b.x + b.w / 2, BASE + 22, b.lab, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        var nx = i === 2 ? 776 : blocks[i + 1].x - 46;
        flow.push(S("line", { x1: b.x + b.w, y1: BASE - b.h / 2, x2: nx - 6, y2: BASE - (blocks[Math.min(i + 1, 2)].h) / 2 - (i < 2 ? 0 : 0), stroke: C.sub, "stroke-width": 2 }, g));
        if (i < 2) {
          var t = blocks[i + 1], ty = BASE - t.h;
          S("rect", { x: b.x + b.w + 6, y: ty + t.h * 0.18, width: 34, height: t.h * 0.64, rx: 4, fill: "#2a2417", stroke: C.orange, "stroke-width": 1.4 }, g);
          TX(g, b.x + b.w + 23, ty - 10, "transition", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle" });
        }
        arrowHead(g, nx - 4, BASE - (blocks[Math.min(i + 1, 2)].h) / 2, "r");
      }
      /* stem arrow + classifier */
      flow.push(S("line", { x1: 92, y1: 300, x2: 112, y2: 340, stroke: C.sub, "stroke-width": 2 }, g));
      arrowHead(g, 114, 344, "r");
      S("rect", { x: 776, y: 320, width: 108, height: 52, rx: 6, fill: "#1b2531", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 830, 342, "avg pool +", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
      TX(g, 830, 360, "softmax", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
      TX(g, 830, 306, "one classifier", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "dense blocks (CIFAR)" },
        { x: 480, c: C.orange, label: "transition layers" },
        { x: 790, c: C.teal, label: "losses needed" }
      ]);
      return {
        update: function (t) {
          drawIn(flow, ease(t));
          var e = ease(t);
          ctr.set([String(Math.round(3 * clamp(e * 3, 0, 1))), String(Math.round(2 * clamp(e * 3 - 1, 0, 1))), "1"]);
        }
      };
    });

  /* ============ scene 5 — parameter efficiency on CIFAR-10+ ============ */
  step("Same benchmark, different budgets: 0.8M-parameter DenseNet-BC beats a 10.2M-parameter 1001-layer ResNet.",
    "Table 2 (CIFAR-10+, augmented): error vs parameters — bar length ∝ parameters",
    function (g) {
      var rows = [
        { name: "DenseNet-BC (100, k=12)", m: 0.8, err: 4.51, c: C.teal },
        { name: "ResNet-1001 (pre-act)", m: 10.2, err: 4.62, c: C.red },
        { name: "DenseNet (190, k=40)", m: 25.6, err: 3.46, c: C.blue },
        { name: "Wide ResNet-28-10", m: 36.5, err: 4.17, c: "#a05568" }
      ];
      var Y0 = 150, PITCH = 66, BH = 30, bars = [], errs = [], i;
      TX(g, 40, 118, "CIFAR-10+ test error (lower is better) · bar length = parameters", { "font-size": 15, fill: C.sub });
      for (i = 0; i < 4; i++) {
        var y = Y0 + i * PITCH, w = Math.round(rows[i].m * 14);
        TX(g, 40, y - 7, rows[i].name, { "font-size": 15, fill: C.ink });
        bars.push(S("rect", { x: 40, y: y, width: w, height: BH, rx: 4, fill: rows[i].c, opacity: 0.9 }, g));
        TX(g, 40 + w + 12, y + 20, rows[i].err.toFixed(2) + "%", { "font-size": 17, "font-weight": 800, fill: rows[i].c });
        errs.push(TX(g, 40 + w + 78, y + 20, rows[i].m + "M params", { "font-size": 14, fill: C.dim }));
      }
      /* highlight: rows 0 vs 1 */
      var hl = S("rect", { x: 32, y: Y0 - 26, width: 420, height: PITCH + BH + 34, rx: 8, fill: "none", stroke: C.gold, "stroke-width": 1.6, "stroke-dasharray": "6 5", opacity: 0 }, g);
      TX(g, 470, Y0 + 12, "≈13× fewer", { "font-size": 16, "font-weight": 700, fill: C.gold });
      TX(g, 470, Y0 + 32, "parameters,", { "font-size": 14, fill: C.gold });
      TX(g, 470, Y0 + 50, "lower error", { "font-size": 14, fill: C.gold });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "DenseNet-BC error (CIFAR-10+)" },
        { x: 480, c: C.teal, label: "its parameters" },
        { x: 790, c: C.red, label: "ResNet-1001 parameters" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 4; i2++) {
            var w = Math.round(rows[i2].m * 14) * clamp(e * 4 - i2 * 0.6, 0, 1);
            bars[i2].setAttribute("width", w);
            errs[i2].setAttribute("opacity", clamp(e * 4 - i2 * 0.6 - 0.5, 0, 1));
            errs[i2].setAttribute("x", 40 + Math.max(w, 60) + 78);
          }
          hl.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          ctr.set([(4.51 * clamp(e * 2, 0, 1)).toFixed(2) + "%", (0.8).toFixed(1) + "M", "10.2M"]);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Headline: 3.46% on CIFAR-10+; DenseNet-264 hits 22.15% ImageNet top-1; DenseNet-201 matches ResNet-101 at half the parameters.",
    "Tables 2–3 and Figure 3 · CVPR 2017 Best Paper Award",
    function (g) {
      S("rect", { x: 640, y: 110, width: 280, height: 34, rx: 17, fill: "#332a10", stroke: C.gold, "stroke-width": 1.4 }, g);
      TX(g, 780, 132, "CVPR 2017 Best Paper Award", { "font-size": 15, "font-weight": 700, fill: C.gold, "text-anchor": "middle" });
      var ladder = [
        { n: "DenseNet-121", e: 25.02 }, { n: "DenseNet-169", e: 23.80 },
        { n: "DenseNet-201", e: 22.58 }, { n: "DenseNet-264", e: 22.15 }
      ];
      var tiles = [], i;
      TX(g, 60, 196, "ImageNet top-1 error, single-crop (Table 3) — deeper = better:", { "font-size": 16, fill: C.sub });
      for (i = 0; i < 4; i++) {
        var x = 60 + i * 216;
        S("rect", { x: x, y: 212, width: 196, height: 64, rx: 8, fill: "#141d28", stroke: C.line }, g);
        TX(g, x + 98, 238, ladder[i].n, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        tiles.push(TX(g, x + 98, 264, ladder[i].e.toFixed(2) + "%", {
          "font-size": 22, "font-weight": 800, fill: i === 3 ? C.teal : C.ink, "text-anchor": "middle"
        }));
        if (i < 3) TX(g, x + 205, 250, "→", { "font-size": 18, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 480, 316, "DenseNet-201 (20M params) yields similar validation error to a 101-layer ResNet (40M+ params), with less computation (Figure 3).",
        { "font-size": 15.5, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "best CIFAR-10+ error (k=40, L=190)" },
        { x: 480, c: C.teal, label: "best ImageNet top-1 in Table 3 (DenseNet-264)" },
        { x: 790, c: C.gold, label: "smallest BC model (0.8M)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 4; i2++)
            tiles[i2].textContent = lerp(ladder[i2].e + 4, ladder[i2].e, clamp(e * 4 - i2 * 0.5, 0, 1)).toFixed(2) + "%";
          ctr.set([
            lerp(5, 3.46, e).toFixed(2) + "%",
            lerp(27, 22.15, e).toFixed(2) + "%",
            (0.8 * clamp(e * 2, 0, 1)).toFixed(1) + "M"
          ]);
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DenseNet: connect everything, stay small", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Every layer reads all earlier feature maps and adds just k new ones.",
      { "font-size": 16, fill: C.sub });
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