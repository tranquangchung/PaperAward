/* shufflenet-v2-eccv2018 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/shufflenet-v2-eccv2018.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- local scene helpers: card / line / arrow / barF ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 32, title, { "font-size": 16, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function line(parent, x, y, str, attrs) {
    return TX(parent, x, y, str, attrs || { "font-size": 15 });
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function barF(parent, x, y, w, label, value, max, color, unit) {
    var grp = S("g", {}, parent);
    if (label) TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 20, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 20, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 15, "", { "font-size": 15, "font-weight": 700, fill: color });
    function __set(t) {
      var v = value * clamp(t, 0, 1);
      fill.setAttribute("width", Math.max(0, w * v / max));
      if (unit === "%") vt.textContent = Math.round(v) + "%";
      else if (unit === "") vt.textContent = "";
      else if (unit) vt.textContent = v.toFixed(1) + unit;
      else vt.textContent = v.toFixed(2);
    }
    return { g: grp, __set: __set, tx: vt };
  }
  function mkbar(parent, x, y, w, value, color, max) {
    var m = max || 100;
    S("rect", { x: x, y: y, width: w, height: 11, rx: 4, fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 0.75 }, parent);
    var fill = S("rect", { x: x, y: y, width: 0, height: 11, rx: 4, fill: color }, parent);
    var vt = TX(parent, x + w + 10, y + 10, "", { "font-size": 13, "font-weight": 700, fill: color });
    return {
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / m));
        vt.textContent = v.toFixed(2);
      }
    };
  }  /* ============ scene 1 — FLOPs vs speed/accuracy scatter ============ */
  step("FLOPs is only an indirect metric: networks with similar FLOPs show different errors and very different speeds.",
    "Table 8 (ImageNet, batch = 1, single GPU) — top-1 error vs MACs",
    function (g) {
      var px = 140, py0 = 140, py1 = 420, pw = 700;
      function X(f) { return px + f / 650 * pw; }
      function E(e) { return py1 - (60 - e) * 7; }
      /* axes */
      var ax = S("g", {}, g);
      S("line", { x1: px, y1: py0, x2: px, y2: py1, stroke: C.dim, "stroke-width": 1.5 }, ax);
      S("line", { x1: px, y1: py1, x2: px + pw, y2: py1, stroke: C.dim, "stroke-width": 1.5 }, ax);
      var xt = [0, 200, 400, 600], yt = [20, 30, 40, 50, 60], i;
      for (i = 0; i < xt.length; i++) {
        S("line", { x1: X(xt[i]), y1: py1, x2: X(xt[i]), y2: py1 + 6, stroke: C.dim }, ax);
        TX(ax, X(xt[i]), py1 + 24, String(xt[i]), { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      for (i = 0; i < yt.length; i++) {
        S("line", { x1: px - 6, y1: E(yt[i]), x2: px, y2: E(yt[i]), stroke: C.dim }, ax);
        TX(ax, px - 12, E(yt[i]) + 4, String(yt[i]), { "font-size": 13, fill: C.sub, "text-anchor": "end" });
      }
      TX(ax, px + pw / 2, py1 + 52, "MACs (MFLOPs, 224×224 input)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(ax, 60, 300, "top-1 error (%)  —  lower is better", { "font-size": 15, fill: C.sub, transform: "rotate(-90 60 300)", "text-anchor": "middle" });
      legend(g, [{ c: C.red, label: "ShuffleNet V2" }, { c: C.blue, label: "MobileNet V2 (impl.)" }, { c: C.orange, label: "MobileNet V1" }], 118);
      /* points: [flops, err, color, r] */
      var pts = [
        [39, 55.1, C.blue, 5.5], [41, 49.4, C.orange, 5.5], [141, 33.3, C.blue, 5.5],
        [149, 36.3, C.orange, 5.5], [301, 28.3, C.blue, 5.5], [325, 31.6, C.orange, 5.5],
        [587, 26.7, C.blue, 5.5],
        [41, 39.7, C.red, 8], [146, 30.6, C.red, 8], [299, 27.4, C.red, 8], [591, 25.1, C.red, 8]
      ];
      var dots = [];
      for (i = 0; i < pts.length; i++) {
        dots.push(S("circle", { cx: X(pts[i][0]).toFixed(1), cy: E(pts[i][1]).toFixed(1), r: pts[i][3], fill: pts[i][2], stroke: "#0e1217", "stroke-width": 1.5 }, g));
      }
      var note = TX(g, 500, 390, "≈40 MFLOPs: V2 is 3.7% more accurate than MobileNet V2,", { "font-size": 15, fill: C.ink });
      var note2 = TX(g, 500, 412, "3.5% more than V1 — at the same budget (Fig. 1).", { "font-size": 15, fill: C.ink });
      return {
        update: function (t) {
          ax.setAttribute("opacity", clamp(t * 3, 0, 1));
          for (i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", clamp(t * 3 - 0.3 - i * 0.12, 0, 1));
          note.setAttribute("opacity", clamp(t * 3 - 1.4, 0, 1));
          note2.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 2 — MAC model + measured runtime shares ============ */
  step("Why FLOPs mislead: real cost = compute (hw·c1·c2) + memory access (hw·c1 + hw·c2); on wide feature maps memory dominates.",
    "Measured GPU runtime shares of ShuffleNet V1 and MobileNet V2 (Figure 2)",
    function (g) {
      var left = card(g, 60, 115, 400, 250, "THE MAC COST MODEL", C.blue);
      var e1 = line(left, 80, 170, "MAC = hw·c1·c2  +  hw·c1  +  hw·c2", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var e2 = line(left, 80, 202, "compute (FLOPs)      memory access", { "font-size": 14, fill: C.sub });
      var e3 = line(left, 80, 244, "When hw is large, the memory terms", { "font-size": 15, fill: C.sub });
      var e4 = line(left, 80, 266, "hw·c1 + hw·c2 can exceed the compute term", { "font-size": 15, fill: C.sub });
      var e5 = line(left, 80, 288, "→ two nets with equal FLOPs run differently", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      var right = card(g, 500, 115, 400, 250, "MEASURED RUNTIME SHARES (GPU)", C.teal);
      /* stacked bars, 320px = 100% */
      var bx = 520, bw = 320;
      function stack(y, parts) {
        var x = bx, i, rects = [];
        for (i = 0; i < parts.length; i++) {
          var w = bw * parts[i][1] / 100;
          rects.push(S("rect", { x: x, y: y, width: w, height: 26, fill: parts[i][2] }, right));
          if (parts[i][1] >= 10) TX(right, x + w / 2, y + 18, String(parts[i][1]), { "font-size": 12, fill: "#0e1217", "font-weight": 700, "text-anchor": "middle" });
          x += w;
        }
        return rects;
      }
      TX(right, bx, 168, "ShuffleNet V1 (1×, g=3)", { "font-size": 14, fill: C.sub });
      var r1 = stack(178, [[50, 50, C.blue], [20, 20, C.teal], [15, 15, C.orange], [5, 5, C.purple], [10, 10, C.grey]]);
      TX(right, bx, 240, "MobileNet V2 (1×)", { "font-size": 14, fill: C.sub });
      var r2 = stack(250, [[54, 54, C.blue], [23, 23, C.orange], [22, 22, C.teal], [1, 1, C.grey]]);
      legend(right, [{ c: C.blue, label: "Conv" }, { c: C.teal, label: "Data" }, { c: C.orange, label: "ElemWise" }], 312);
      var msg = card(g, 60, 390, 840, 66, "", C.purple);
      var m1 = TX(msg, 480, 418, "MobileNet V2 spends 46% of GPU time outside convolutions — FLOPs never sees that.", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var m2 = TX(msg, 480, 442, "On ARM it is worse for MNv2: depthwise ReLUs run on thick feature maps (high MAC).", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var i;
          e1.setAttribute("opacity", clamp(t * 3, 0, 1));
          e2.setAttribute("opacity", clamp(t * 3 - 0.2, 0, 1));
          e3.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
          e4.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          e5.setAttribute("opacity", clamp(t * 3 - 0.8, 0, 1));
          for (i = 0; i < 5; i++) r1[i].setAttribute("opacity", clamp(t * 3 - 0.5 - i * 0.25, 0, 1));
          for (i = 0; i < 4; i++) r2[i].setAttribute("opacity", clamp(t * 3 - 0.8 - i * 0.25, 0, 1));
          m1.setAttribute("opacity", clamp(t * 3 - 1.3, 0, 1));
          m2.setAttribute("opacity", clamp(t * 3 - 1.5, 0, 1));
        }
      };
    });

  /* ============ scene 3 — four guidelines with measured numbers ============ */
  step("Four controlled experiments give four practical design guidelines (G1–G4) for efficient networks.",
    "Tables 1–4: batch images/sec, fixed FLOPs per experiment, 56×56 input",
    function (g) {
      var cards = [];
      function guide(x, y, title, accent, rows, maxv) {
        var c = card(g, x, y, 410, 158, title, accent);
        var bars = [];
        for (var i = 0; i < rows.length; i++) {
          if (rows[i][1] === null) { bars.push({ txt: line(c, x + 20, y + 62 + i * 44, rows[i][0], { "font-size": 14, fill: C.dim }) }); }
          else { bars.push({ b: barF(c, x + 20, y + 50 + i * 44, 240, rows[i][0], rows[i][1], maxv, accent, rows[i][2]) }); }
        }
        return { c: c, bars: bars };
      }
      cards.push(guide(60, 112, "G1 · BALANCED CHANNEL WIDTH", C.teal,
        [["1:1 (128,128) → 1480 b/s", 1480, ""], ["1:12 (36,432) → 748 b/s", 748, ""], ["keep c1 = c2 — low MAC", null, null]], 1480));
      cards.push(guide(490, 112, "G2 · FEW GROUP CONVS", C.blue,
        [["g = 1 → 2451 b/s", 2451, ""], ["g = 8 → 634 b/s (≈4× slower)", 634, ""], ["groups multiply memory access", null, null]], 2451));
      cards.push(guide(60, 288, "G3 · LOW FRAGMENTATION", C.orange,
        [["1 fragment → 2446 b/s", 2446, ""], ["4 series → 752 b/s", 752, ""], ["parallel branches also cost: 4-par → 691", null, null]], 2446));
      cards.push(guide(490, 288, "G4 · MINIMAL ELEMENTWISE OPS", C.purple,
        [["with Add + ReLU → 1.0×", 1.0, "×"], ["without them → ≈1.2×", 1.2, "×"], ["ReLU on thin channels, drop Add", null, null]], 1.2));
      var note = TX(g, 480, 476, "Every guideline was measured on GPU AND ARM with FLOPs held fixed.", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var i, j;
          for (i = 0; i < 4; i++) {
            cards[i].c.setAttribute("opacity", clamp(t * 3 - i * 0.35, 0, 1));
            for (j = 0; j < 3; j++) {
              var d = 0.35 * i + 0.25 + j * 0.2;
              if (cards[i].bars[j].b) {
                cards[i].bars[j].b.g.setAttribute("opacity", clamp(t * 3 - d, 0, 1));
                cards[i].bars[j].b.__set(clamp(t * 3 - d - 0.4, 0, 1));
              } else {
                cards[i].bars[j].txt.setAttribute("opacity", clamp(t * 3 - d, 0, 1));
              }
            }
          }
          note.setAttribute("opacity", clamp(t * 3 - 1.8, 0, 1));
        }
      };
    });  /* ============ scene 4 — the channel-split unit ============ */
  step("The ShuffleNet V2 unit: split channels, identity + equal-width conv branches, concat, then shuffle.",
    "Figure 3(c) — channel split + channel shuffle; identity ratio r = (c − c′)/c = 0.5",
    function (g) {
      function rbox(x, y, w, h, l1, l2, accent, fs) {
        var c = card(g, x, y, w, h, "", accent);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141a22", stroke: accent, "stroke-width": 1.5 }, c);
        var cy = l2 ? y + h / 2 - 8 : y + h / 2 + 5;
        TX(c, x + w / 2, cy, l1, { "font-size": fs || 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        if (l2) TX(c, x + w / 2, cy + 20, l2, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        return c;
      }
      var boxes = [];
      boxes.push(rbox(50, 236, 110, 62, "Input", "c channels", C.sub));
      boxes.push(rbox(225, 150, 200, 56, "Identity path", "c − c′ = c/2 ch, no ops", C.grey));
      boxes.push(rbox(225, 328, 100, 56, "1×1 conv", "", C.blue));
      boxes.push(rbox(355, 328, 100, 56, "3×3 DW", "", C.teal));
      boxes.push(rbox(485, 328, 100, 56, "1×1 conv", "", C.blue));
      boxes.push(rbox(650, 236, 100, 62, "Concat", "→ c ch", C.orange));
      boxes.push(rbox(795, 236, 110, 62, "Shuffle", "mix channels", C.purple));
      var ar = [];
      ar.push(arrow(g, 160, 267, 225, 190, C.dim));   /* input → identity */
      ar.push(arrow(g, 160, 267, 225, 344, C.dim));   /* input → 1x1 */
      ar.push(arrow(g, 325, 356, 355, 356, C.dim));
      ar.push(arrow(g, 455, 356, 485, 356, C.dim));
      ar.push(arrow(g, 425, 178, 650, 250, C.dim));   /* identity → concat */
      ar.push(arrow(g, 585, 356, 650, 285, C.dim));   /* 1x1 → concat */
      ar.push(arrow(g, 750, 267, 795, 267, C.dim));
      ar.push(arrow(g, 905, 267, 935, 267, C.purple));
      TX(g, 936, 245, "out", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 190, 205, "split", { "font-size": 12.5, fill: C.dim });
      TX(g, 190, 315, "c′ = c/2", { "font-size": 12.5, fill: C.dim });
      var n1 = line(g, 60, 430, "· 1×1 convs are NOT grouped (G2) and stay dense; the 3×3 is depthwise (cheap, hw-scaled).", { "font-size": 15, fill: C.sub });
      var n2 = line(g, 60, 456, "· No Add: element-wise ops cost memory access on wide maps (G4) — concat replaces them.", { "font-size": 15, fill: C.sub });
      var n3 = line(g, 60, 482, "· Shuffle re-mixes concat channels so each 3×3 DW sees information from both branches.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var i;
          for (i = 0; i < boxes.length; i++) boxes[i].setAttribute("opacity", clamp(t * 3 - i * 0.2, 0, 1));
          for (i = 0; i < ar.length; i++) ar[i].setAttribute("opacity", clamp(t * 3 - 0.5 - i * 0.15, 0, 1));
          n1.setAttribute("opacity", clamp(t * 3 - 1.5, 0, 1));
          n2.setAttribute("opacity", clamp(t * 3 - 1.7, 0, 1));
          n3.setAttribute("opacity", clamp(t * 3 - 1.9, 0, 1));
        }
      };
    });

  /* ============ scene 5 — full network + multipliers ============ */
  step("The full network: 3×3 stem, three stage groups at 56/28/14, extra 1×1 before pooling — scaled by one width multiplier.",
    "Table 5 (architecture) and Table 8 (measured cost/accuracy at each multiplier)",
    function (g) {
      function stage(x, y, w, h, l1, l2, accent) {
        var c = card(g, x, y, w, h, "", accent);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141a22", stroke: accent, "stroke-width": 1.5 }, c);
        TX(c, x + w / 2, y + h / 2 - 5, l1, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(c, x + w / 2, y + h / 2 + 16, l2, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        return c;
      }
      var bs = [];
      bs.push(stage(50, 150, 120, 60, "Stem 3×3 s2", "224 → 112 · 24 ch", C.grey));
      bs.push(stage(215, 150, 150, 60, "Stage 2 units", "56×56 · 116 ch", C.teal));
      bs.push(stage(410, 150, 150, 60, "Stage 3 units", "28×28 · 232 ch", C.blue));
      bs.push(stage(605, 150, 150, 60, "Stage 4 units", "14×14 · 464 ch", C.purple));
      bs.push(stage(800, 150, 120, 60, "1×1 + GAP", "→ 1024 ch", C.orange));
      var ar = [];
      ar.push(arrow(g, 170, 180, 215, 180, C.dim));
      ar.push(arrow(g, 365, 180, 410, 180, C.dim));
      ar.push(arrow(g, 560, 180, 605, 180, C.dim));
      ar.push(arrow(g, 755, 180, 800, 180, C.dim));
      TX(g, 480, 128, "resolution after each stage:  112 → 56 → 28 → 14", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* multiplier table with bars */
      var tb = card(g, 60, 250, 840, 210, "ONE WIDTH MULTIPLIER × ALL STAGE WIDTHS", C.teal);
      var rows = [["0.5×", 41, "1.4M params · 39.7% err"], ["1×", 146, "2.3M params · 30.6% err"],
                  ["1.5×", 299, "3.5M params · 27.4% err"], ["2×", 591, "7.4M params · 25.1% err"]];
      var bars = [], labels = [];
      for (var i = 0; i < rows.length; i++) {
        labels.push(line(tb, 84, 335 + i * 38, rows[i][0], { "font-size": 14, fill: C.ink, "font-weight": 700 }));
        bars.push(barF(tb, 140, 320 + i * 38, 420, rows[i][1] + " MFLOPs", rows[i][1], 591, C.teal, ""));
        labels.push(line(tb, 590, 335 + i * 38, rows[i][2], { "font-size": 14, fill: C.sub }));
      }
      var note = TX(g, 480, 476, "Multipliers trade accuracy for speed along ONE axis — no per-stage tweaks needed.", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var i;
          for (i = 0; i < bs.length; i++) bs[i].setAttribute("opacity", clamp(t * 3 - i * 0.25, 0, 1));
          for (i = 0; i < ar.length; i++) ar[i].setAttribute("opacity", clamp(t * 3 - 0.4 - i * 0.2, 0, 1));
          tb.setAttribute("opacity", clamp(t * 3 - 0.9, 0, 1));
          for (i = 0; i < 4; i++) {
            var d = 1.1 + i * 0.2;
            bars[i].g.setAttribute("opacity", clamp(t * 3 - d, 0, 1));
            bars[i].__set(clamp(t * 3 - d - 0.3, 0, 1));
            labels[i * 2].setAttribute("opacity", clamp(t * 3 - d, 0, 1));
            labels[i * 2 + 1].setAttribute("opacity", clamp(t * 3 - d, 0, 1));
          }
          note.setAttribute("opacity", clamp(t * 3 - 2.1, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("Headline: ShuffleNet V2 wins on measured speed at every budget, not on FLOPs.",
    "ImageNet (Table 8), COCO detection (Table 7), ARM + GPU",
    function (g) {
      function stat(x, w, big, unit, l1, l2, accent) {
        var c = card(g, x, 120, w, 170, "", accent);
        S("rect", { x: x, y: 120, width: w, height: 170, rx: 10, fill: "#141a22", stroke: accent, "stroke-width": 1.5 }, c);
        TX(c, x + w / 2, 190, big, { "font-size": 44, fill: accent, "text-anchor": "middle", "font-weight": 800 });
        TX(c, x + w / 2, 222, unit, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(c, x + w / 2, 252, l1, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(c, x + w / 2, 274, l2, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        return c;
      }
      var s1 = stat(55, 270, "+3.7%", "top-1 accuracy vs MobileNet V2", "≈40 MFLOPs, ImageNet", "39.7% err vs 43.4% (impl.)", C.teal);
      var s2 = stat(345, 270, "58% / 63%", "faster on GPU vs MNv2 / V1", "≈500 MFLOPs budget", "341 b/s vs 235 b/s (Table 8)", C.blue);
      var s3 = stat(635, 270, "33.3 mAP", "COCO detection @ ≈500 MFLOPs", "87 img/s at batch 4", "16% faster than MobileNet V2", C.orange);
      var bn = card(g, 100, 340, 760, 84, "", C.purple);
      S("rect", { x: 100, y: 340, width: 760, height: 84, rx: 10, fill: "#141a22", stroke: C.purple, "stroke-width": 2 }, bn);
      var b1 = TX(bn, 480, 375, "Measured speed on the target platform —", { "font-size": 21, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      var b2 = TX(bn, 480, 404, "not FLOPs — is the metric that matters.", { "font-size": 21, fill: C.purple, "text-anchor": "middle", "font-weight": 800 });
      var ft = line(g, 480, 470, "Same lesson for ARM: 24.4 img/s (V2 1×) vs 21.8 (V1) and 14.9 (MNv2).", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          s1.setAttribute("opacity", clamp(t * 3 - 0.2, 0, 1));
          s2.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          s3.setAttribute("opacity", clamp(t * 3 - 1.0, 0, 1));
          bn.setAttribute("opacity", clamp(t * 3 - 1.5, 0, 1));
          b1.setAttribute("opacity", clamp(t * 3 - 1.7, 0, 1));
          b2.setAttribute("opacity", clamp(t * 3 - 1.9, 0, 1));
          ft.setAttribute("opacity", clamp(t * 3 - 2.2, 0, 1));
        }
      };
    });
  /* ============ mount ============ */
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
    TX(svg, 40, 54, "ShuffleNet V2: FLOPs mislead — measure speed", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Four practical guidelines + a channel-split unit: faster and more accurate than MobileNet on GPU and ARM", { "font-size": 17, fill: C.sub });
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