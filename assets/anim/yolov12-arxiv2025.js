/* PaperAward animation — YOLOv12: Attention-Centric Real-Time Object Detectors (arXiv 2025), id: yolov12-arxiv2025
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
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
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: attention cost bars ---- */
  step("Vanilla attention scores every token against every other token: 2n²hd FLOPs. Area attention reshapes the map into 4 strips first, cutting the cost to n²hd/2.",
    "Full attention pays for 160,000 token pairs; area attention pays for only 40,000.",
    function (g) {
      TX(g, 40, 128, "Scene 1 · Why attention stayed out of YOLO", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("line", { x1: 120, y1: 440, x2: 840, y2: 440, stroke: C.line, "stroke-width": 1.5 }, g);
      var base = 440;
      function bar(x, col, lab1, lab2, hFull) {
        var r = S("rect", { x: x, y: base, width: 170, height: 0, rx: 6, fill: col, opacity: 0.9 }, g);
        var v = TX(g, x + 85, base - 12, lab1, { "font-size": 19, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
        var n1 = TX(g, x + 85, base + 26, lab2, { "font-size": 14.5, fill: C.sub, "text-anchor": "middle" });
        var n2 = TX(g, x + 85, base + 46, "", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        return { r: r, v: v, h: hFull, n2: n2 };
      }
      var bA = bar(190, C.red, "2n²hd FLOPs", "full self-attention", 250);
      bA.n2.textContent = "every token vs every token";
      var bB = bar(560, C.teal, "n²hd/2 FLOPs", "area attention (l = 4)", 62);
      bB.n2.textContent = "4 strips, attention inside each";
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 190, "n = 400 tokens", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(note, 480, 214, "(a 20×20 feature map)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var arrow = S("path", { d: "M 470 300 C 500 300, 505 360, 530 372", fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, note);
      TX(note, 448, 340, "4× cheaper", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "end" });
      return {
        update: function (t) {
          var bars = [bA, bB];
          for (var i = 0; i < bars.length; i++) {
            var pp = ease(clamp((t - i * 0.15) * 2.2, 0, 1));
            bars[i].r.setAttribute("height", bars[i].h * pp);
            bars[i].r.setAttribute("y", base - bars[i].h * pp);
            bars[i].v.setAttribute("y", base - bars[i].h * pp - 12);
            bars[i].v.setAttribute("opacity", pp);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)));
        }
      };
    });

  /* ---- Scene 2: strips vs full attention ---- */
  step("Area attention splits the feature map into 4 equal strips by a plain reshape - no sliding windows, no shifted indices - then runs attention inside each strip.",
    "Reshape only: attention stays global per strip but the token-pair count drops 4×.",
    function (g) {
      TX(g, 40, 128, "Scene 2 · Area attention in 4 strips", { "font-size": 20, "font-weight": 700, fill: C.ink });
      function dotGrid(x0, y0, sz, cells, parent) {
        var stepPx = sz / (cells - 1);
        for (var r = 0; r < cells; r++) {
          for (var c = 0; c < cells; c++) {
            S("circle", { cx: x0 + c * stepPx, cy: y0 + r * stepPx, r: 2.2, fill: C.dim }, parent);
          }
        }
      }
      /* left: vanilla, all pairs */
      var LX = 110, LY = 170, SZ = 190;
      var leftG = S("g", { opacity: 0 }, g);
      S("rect", { x: LX, y: LY, width: SZ, height: SZ, rx: 8, fill: "#141a22", stroke: C.red, "stroke-width": 1.5 }, leftG);
      dotGrid(LX, LY, SZ, 8, leftG);
      S("path", { d: "M " + (LX + 10) + " " + (LY + 15) + " Q " + (LX + SZ / 2) + " " + (LY + 30) + " " + (LX + SZ - 10) + " " + (LY + SZ - 15), fill: "none", stroke: C.red, "stroke-width": 1.3, opacity: 0.8 }, leftG);
      S("path", { d: "M " + (LX + 15) + " " + (LY + SZ - 10) + " Q " + (LX + SZ - 20) + " " + (LY + SZ / 2) + " " + (LX + SZ - 15) + " " + (LY + 10), fill: "none", stroke: C.red, "stroke-width": 1.3, opacity: 0.8 }, leftG);
      S("path", { d: "M " + (LX + 40) + " " + (LY + 10) + " Q " + (LX + SZ - 10) + " " + (LY + 60) + " " + (LX + 60) + " " + (LY + SZ - 10), fill: "none", stroke: C.red, "stroke-width": 1.3, opacity: 0.6 }, leftG);
      TX(g, LX + SZ / 2, LY - 14, "vanilla attention", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, LX + SZ / 2, LY + SZ + 28, "all 160,000 token pairs", { "font-size": 13.5, fill: C.red, "text-anchor": "middle" });
      /* middle: reshape hint */
      var mid = S("g", { opacity: 0 }, g);
      TX(mid, 432, 250, "reshape", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(mid, 432, 274, "into l = 4 strips", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M 330 296 L 520 296", stroke: C.orange, "stroke-width": 2, fill: "none" }, mid);
      S("path", { d: "M 520 296 L 508 289 M 520 296 L 508 303", stroke: C.orange, "stroke-width": 2, fill: "none" }, mid);
      /* right: area attention */
      var RX = 560, RY = 170;
      var rightG = S("g", { opacity: 0 }, g);
      var stripCols = ["#16323c", "#1b2530", "#16323c", "#1b2530"];
      for (var s = 0; s < 4; s++) {
        S("rect", { x: RX + s * (SZ / 4), y: RY, width: SZ / 4, height: SZ, fill: stripCols[s], stroke: C.teal, "stroke-width": 1, opacity: 0.9 }, rightG);
      }
      dotGrid(RX, RY, SZ, 8, rightG);
      /* highlight strip 2 with arcs inside */
      var s2x = RX + SZ / 4;
      S("rect", { x: s2x, y: RY, width: SZ / 4, height: SZ, fill: "none", stroke: C.teal, "stroke-width": 2 }, rightG);
      S("path", { d: "M " + (s2x + 8) + " " + (RY + 20) + " Q " + (s2x + SZ / 8) + " " + (RY + 55) + " " + (s2x + SZ / 4 - 8) + " " + (RY + 90), fill: "none", stroke: C.teal, "stroke-width": 1.6 }, rightG);
      S("path", { d: "M " + (s2x + 10) + " " + (RY + SZ - 25) + " Q " + (s2x + SZ / 8 + 6) + " " + (RY + SZ - 60) + " " + (s2x + SZ / 4 - 10) + " " + (RY + 30), fill: "none", stroke: C.teal, "stroke-width": 1.6 }, rightG);
      TX(g, RX + SZ / 2, RY - 14, "area attention", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, RX + SZ / 2, RY + SZ + 28, "40,000 pairs, 4× less", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" });
      TX(g, 480, 460, "larger receptive field per strip than a small conv kernel", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          leftG.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          mid.setAttribute("opacity", ease(clamp((t - 0.35) * 3, 0, 1)));
          rightG.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)));
        }
      };
    });

  /* ---- Scene 3: R-ELAN ---- */
  step("R-ELAN changes two things: a single 1x1 bottleneck feeds all parallel blocks (instead of one per block), and a residual shortcut scaled by 0.01 joins the output.",
    "Without the residual, the L and X scales never converge; X also needs the 0.01 factor. (Table 2)",
    function (g) {
      TX(g, 40, 128, "Scene 3 · R-ELAN aggregation + residual", { "font-size": 20, "font-weight": 700, fill: C.ink });
      function panel(x0, title, col) {
        var pg = S("g", { opacity: 0 }, g);
        S("rect", { x: x0, y: 148, width: 396, height: 330, rx: 12, fill: "#141a22", stroke: C.line }, pg);
        TX(pg, x0 + 198, 176, title, { "font-size": 15, "font-weight": 700, fill: col, "text-anchor": "middle" });
        return pg;
      }
      function blk(x, y, w, h, label, col, parent) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 7, fill: "#1b2530", stroke: col, "stroke-width": 1.4 }, parent);
        TX(parent, x + w / 2, y + h / 2 + 5, label, { "font-size": 12.5, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
      }
      /* left: ELAN - each block has its own 1x1 */
      var pL = panel(60, "ELAN (before): 1x1 per block", C.sub);
      blk(148, 428, 220, 28, "input features", C.dim, pL);
      var lx = [96, 190, 284, 378 - 20];
      for (var i = 0; i < 4; i++) {
        blk(lx[i] - 32, 330, 84, 46, "blk + 1×1", C.sub, pL);
        S("line", { x1: 258, y1: 428, x2: lx[i] + 10, y2: 376, stroke: C.dim, "stroke-width": 1.2 }, pL);
      }
      blk(148, 236, 220, 28, "concat → output", C.dim, pL);
      for (var j = 0; j < 4; j++) S("line", { x1: lx[j] + 10, y1: 330, x2: 258, y2: 264, stroke: C.dim, "stroke-width": 1.2 }, pL);
      TX(pL, 258, 208, "many 1x1 transitions", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      /* right: R-ELAN - one bottleneck + residual */
      var pR = panel(504, "R-ELAN (ours): bottleneck + residual", C.teal);
      blk(592, 428, 220, 28, "input features", C.dim, pR);
      blk(657, 358, 90, 28, "one 1×1", C.orange, pR);
      S("line", { x1: 702, y1: 428, x2: 702, y2: 386, stroke: C.orange, "stroke-width": 1.4 }, pR);
      var rx = [546, 636, 726, 816];
      for (var k = 0; k < 4; k++) {
        blk(rx[k] - 26, 282, 72, 34, "block", C.teal, pR);
        S("line", { x1: 702, y1: 358, x2: rx[k] + 10, y2: 316, stroke: C.teal, "stroke-width": 1.2 }, pR);
        S("line", { x1: rx[k] + 10, y1: 282, x2: 702, y2: 236, stroke: C.teal, "stroke-width": 1.2 }, pR);
      }
      blk(592, 208, 220, 28, "concat once", C.teal, pR);
      var res = S("path", { d: "M 812 442 C 880 442, 880 240, 816 224", fill: "none", stroke: C.orange, "stroke-width": 2.2 }, pR);
      var resLen = 320;
      res.setAttribute("stroke-dasharray", resLen);
      var resLbl = TX(pR, 856, 340, "× 0.01", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      TX(pR, 702, 190, "residual joins the aggregation", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          pL.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          pR.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)));
          var rp = ease(clamp((t - 0.65) * 3, 0, 1));
          res.setAttribute("stroke-dashoffset", resLen * (1 - rp));
          resLbl.setAttribute("opacity", rp);
        }
      };
    });

  /* ---- Scene 4: five fixes checklist ---- */
  step("Five controlled fixes make attention fit a real-time detector: keep the CNN stem, drop positional encoding, add a 7x7 separable position perceiver, shrink the MLP ratio to 1.2, and swap Linear+LN for Conv2d+BN.",
    "Each choice comes from a controlled ablation; together they make 40.6 AP at N scale. (Table 5)",
    function (g) {
      TX(g, 40, 128, "Scene 4 · Five fixes for the YOLO system", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var items = [
        ["CNN stem kept - attention only in the deepest stage", "early layers stay convolutional"],
        ["No positional encoding (40.6 vs 40.3 RPE / 40.5 APE)", "the conv stack already carries position"],
        ["7x7 separable convolution as position perceiver", "re-injects position where it helps"],
        ["MLP ratio 1.2 instead of the usual 4.0", "cheaper channels for real-time latency"],
        ["nn.Conv2d + BN instead of Linear + LayerNorm", "fewer memory-bound ops on GPU"]
      ];
      var rows = [];
      for (var i = 0; i < items.length; i++) {
        var y0 = 172 + i * 60;
        var rg = S("g", { opacity: 0 }, g);
        S("rect", { x: 100, y: y0 - 24, width: 760, height: 48, rx: 10, fill: "#141a22", stroke: C.line }, rg);
        S("circle", { cx: 136, cy: y0, r: 13, fill: "none", stroke: C.teal, "stroke-width": 2 }, rg);
        S("path", { d: "M 129 " + y0 + " L 134 " + (y0 + 6) + " L 144 " + (y0 - 7), fill: "none", stroke: C.teal, "stroke-width": 2.4 }, rg);
        TX(rg, 164, y0 - 2, items[i][0], { "font-size": 15.5, "font-weight": 600, fill: C.ink });
        TX(rg, 164, y0 + 17, items[i][1], { "font-size": 12.5, fill: C.dim });
        rows.push(rg);
      }
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            rows[i].setAttribute("opacity", ease(clamp((t - i * 0.13) * 3, 0, 1)));
          }
        }
      };
    });

  /* ---- Scene 5: nano-model frontier scatter ---- */
  step("On COCO at N scale, YOLOv12-N pushes the frontier: 40.6 AP at 1.64 ms, ahead of YOLOv8-N, YOLOv10-N and YOLO11-N on both axes but latency.",
    "Latency lower is better (left). Points from Table 1 / Table 3: T4 TensorRT FP16, 640 input.",
    function (g) {
      TX(g, 40, 128, "Scene 5 · The nano-model frontier (COCO)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* plot frame: latency 1.4->1.95 mapped to x 150->870, AP 36.5->41.5 to y 430->170 */
      function px(l) { return 150 + (l - 1.4) / 0.55 * 720; }
      function py(a) { return 430 - (a - 36.5) / 5.0 * 260; }
      S("line", { x1: 150, y1: 430, x2: 880, y2: 430, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 150, y1: 160, x2: 150, y2: 430, stroke: C.line, "stroke-width": 1.5 }, g);
      var xt = [1.4, 1.5, 1.6, 1.7, 1.8, 1.9];
      for (var i = 0; i < xt.length; i++) {
        S("line", { x1: px(xt[i]), y1: 430, x2: px(xt[i]), y2: 436, stroke: C.dim, "stroke-width": 1 }, g);
        TX(g, px(xt[i]), 456, xt[i].toFixed(1), { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      }
      var yt = [37, 38, 39, 40, 41];
      for (var j = 0; j < yt.length; j++) {
        S("line", { x1: 144, y1: py(yt[j]), x2: 150, y2: py(yt[j]), stroke: C.dim, "stroke-width": 1 }, g);
        TX(g, 136, py(yt[j]) + 4, String(yt[j]), { "font-size": 12.5, fill: C.dim, "text-anchor": "end" });
      }
      TX(g, 515, 482, "latency on T4, ms (lower = better)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 60, 300, "AP", { "font-size": 13, fill: C.sub });
      function pt(l, a, col, r, lbl, dy, anchor) {
        var pg = S("g", { opacity: 0 }, g);
        S("circle", { cx: px(l), cy: py(a), r: r, fill: col, stroke: "#0e1217", "stroke-width": 1.5 }, pg);
        TX(pg, px(l) + (anchor === "start" ? 14 : -14), py(a) + dy, lbl, { "font-size": 13.5, "font-weight": 600, fill: col, "text-anchor": anchor });
        return pg;
      }
      var p1 = pt(1.77, 37.4, C.dim, 7, "YOLOv8-N · 37.4", -12, "end");
      var p2 = pt(1.84, 38.5, C.dim, 7, "YOLOv10-N · 38.5", -12, "end");
      var p3 = pt(1.50, 39.4, C.sub, 7, "YOLO11-N · 39.4", 22, "start");
      var p4 = pt(1.64, 40.6, C.teal, 9, "YOLOv12-N · 40.6 AP", -16, "start");
      var ring = S("circle", { cx: px(1.64), cy: py(40.6), r: 16, fill: "none", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
      return {
        update: function (t) {
          var ps = [p1, p2, p3, p4];
          for (var i = 0; i < ps.length; i++) {
            ps[i].setAttribute("opacity", ease(clamp((t - 0.15 - i * 0.14) * 3, 0, 1)));
          }
          ring.setAttribute("opacity", ease(clamp((t - 0.75) * 4, 0, 1)) * 0.9);
        }
      };
    });

  /* ---- Scene 6: headline ---- */
  step("The headline: YOLOv12-N reaches 40.6 AP at 1.64 ms on a T4 with TensorRT FP16, and one attention-centric recipe scales cleanly from N to X on COCO.",
    "One attention-centric recipe, five scales: 40.6 / 48.0 / 52.5 / 53.7 / 55.2 AP. (Table 1)",
    function (g) {
      TX(g, 40, 128, "Scene 6 · One recipe, five scales", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* left headline panel */
      var lp = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 152, width: 400, height: 300, rx: 14, fill: "#141a22", stroke: C.teal, "stroke-width": 1.5 }, lp);
      TX(lp, 270, 250, "40.6 AP", { "font-size": 58, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(lp, 270, 300, "@ 1.64 ms on a T4 GPU", { "font-size": 22, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(lp, 270, 332, "TensorRT FP16 · 640×640 · COCO val2017", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(lp, 270, 372, "S beats RT-DETR-R18 by 1.5 AP with", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(lp, 270, 394, "42% faster and 36% fewer FLOPs", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      /* right family bars */
      var fam = [["N", 40.6], ["S", 48.0], ["M", 52.5], ["L", 53.7], ["X", 55.2]];
      var base = 440, maxH = 240, maxAP = 55.2;
      TX(g, 700, 168, "COCO AP by model scale", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 560, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [];
      for (var i = 0; i < fam.length; i++) {
        var x = 575 + i * 66, h = fam[i][1] / maxAP * maxH;
        var r = S("rect", { x: x, y: base, width: 42, height: 0, rx: 5, fill: i === 0 ? C.teal : "#2e6b5c" }, g);
        var v = TX(g, x + 21, base - 10, fam[i][1].toFixed(1), { "font-size": 14, "font-weight": 700, fill: i === 0 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 });
        TX(g, x + 21, base + 26, fam[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        bars.push({ r: r, v: v, h: h });
      }
      TX(g, 730, 482, "YOLOv12 family, COCO val2017 AP", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          lp.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)));
          for (var i = 0; i < bars.length; i++) {
            var pp = ease(clamp((t - 0.2 - i * 0.1) * 2.4, 0, 1));
            bars[i].r.setAttribute("height", bars[i].h * pp);
            bars[i].r.setAttribute("y", base - bars[i].h * pp);
            bars[i].v.setAttribute("y", base - bars[i].h * pp - 8);
            bars[i].v.setAttribute("opacity", pp);
          }
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "YOLOv12: real-time attention detector", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "YOLOv12 (arXiv 2025) · Tian, Ye, Doermann", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();