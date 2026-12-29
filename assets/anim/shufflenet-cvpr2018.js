/* ShuffleNet (CVPR 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/shufflenet-cvpr2018.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (dark card, same family as the other pages) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8",
    panel: "#141b23"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("dashoffset", len * (1 - clamp(e, 0, 1)));
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the problem: 1×1 convolutions eat the budget ============ */
  step("Group convolutions on 3×3 layers (ResNeXt) leave the expensive 1×1 layers untouched: pointwise convolutions " +
       "occupy 93.4% of the multiplication-adds in each residual unit (cardinality 32). In tiny networks they force " +
       "channel counts down to meet the complexity budget — accuracy suffers.",
    "ResNeXt residual unit: 93.4% of MACs are pointwise (1×1) convolutions, only 6.6% in grouped 3×3 layers",
    function (g) {
      var i;
      TX(g, 80, 150, "One ResNeXt residual unit (cardinality 32)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* stacked bar: 93.4% pointwise vs 6.6% grouped 3x3 */
      var x0 = 80, y0 = 175, W = 640, H = 44;
      var wP = W * 0.934, wG = W - wP;
      var bp = box(g, x0, y0, wP, H, "#3a1622", C.red, 4);
      var bg = box(g, x0 + wP, y0, wG, H, "#122a33", C.blue, 4);
      TX(g, x0 + wP / 2, y0 + 29, "pointwise 1×1 convolutions", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(g, x0 + wP / 2, y0 + H + 26, "93.4% of multiplication-adds", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, x0 + wP + wG + 14, y0 + 18, "3×3", { "font-size": 13, fill: C.blue });
      TX(g, x0 + wP + wG + 14, y0 + 36, "6.6%", { "font-size": 13, fill: C.blue, "font-weight": 700 });
      /* grouped-conv note */
      TX(g, 80, 290, "Group convolutions cut the 3×3 cost by a factor g …", { "font-size": 16, fill: C.ink });
      TX(g, 80, 318, "… but ResNeXt groups only the 3×3 layers — the 1×1s stay dense and expensive.", { "font-size": 16, fill: C.ink });
      /* punchline */
      var pn1 = TX(g, 80, 390, "In tiny networks, expensive pointwise convolutions leave only a few channels",
        { "font-size": 18, "font-weight": 700, fill: C.orange });
      var pn2 = TX(g, 80, 420, "within the complexity budget — and thin feature maps significantly damage accuracy.",
        { "font-size": 18, "font-weight": 700, fill: C.orange });
      var pn3 = TX(g, 80, 452, "Fix: group the 1×1 layers too — and repair the damage that causes.",
        { "font-size": 17, "font-weight": 700, fill: C.teal });
      return {
        update: function (t) {
          var e = ease(t);
          bp.setAttribute("opacity", clamp(e * 2.4, 0, 1));
          bp.setAttribute("width", wP * clamp(e * 2.4, 0, 1));
          bg.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          pn1.setAttribute("opacity", clamp(e * 2.2 - 0.5, 0, 1));
          pn2.setAttribute("opacity", clamp(e * 2.2 - 0.85, 0, 1));
          pn3.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
        }
      };
    });

  /* ============ scene 2 — grouped convolutions strand information ============ */
  step("A group convolution splits the channels: each output channel is computed from only its own group's inputs. " +
       "Stack two grouped convolutions and the groups never talk — every feature stream stays sealed inside its group.",
    "Two stacked group convolutions (g = 2): connections exist only inside each colored group",
    function (g) {
      var i, j;
      var x0 = 90, cw = 26, gap = 10, pitch = cw + gap; /* 8 cells: 90 … 366 */
      var cols = [C.teal, C.teal, C.teal, C.teal, C.orange, C.orange, C.orange, C.orange];
      var rowY = { inp: 150, f1: 272, out: 400 };
      var boxY = { g1: 206, g2: 334 };
      var W = 8 * pitch - gap;

      TX(g, x0, 132, "8 channels → 2 groups of 4", { "font-size": 15, fill: C.sub });
      var els = [];
      for (i = 0; i < 8; i++) els.push(box(g, x0 + i * pitch, rowY.inp, cw, cw, cols[i], C.line, 3));
      var b1 = box(g, x0 - 8, boxY.g1, W + 16, 34, C.panel, C.teal);
      var t1 = TX(g, x0 + W / 2, boxY.g1 + 22, "GConv1 — group convolution", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var b2 = box(g, x0 - 8, boxY.g2, W + 16, 34, C.panel, C.orange);
      var t2 = TX(g, x0 + W / 2, boxY.g2 + 22, "GConv2 — group convolution", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var fq = [], oq = [];
      for (i = 0; i < 8; i++) {
        fq.push(box(g, x0 + i * pitch, rowY.f1, cw, cw, "#1a2530", cols[i], 3));
        oq.push(box(g, x0 + i * pitch, rowY.out, cw, cw, "#1a2530", cols[i], 3));
      }
      /* dashed group hulls on feature + output rows */
      var hulls = [];
      [[rowY.f1], [rowY.out]].forEach(function (rr) {
        var hullCols = [C.teal, C.orange];
        for (var grp = 0; grp < 2; grp++) {
          hulls.push(S("rect", {
            x: x0 + grp * 4 * pitch - 6, y: rr[0] - 6, width: 4 * pitch + gap + 2, height: cw + 12,
            rx: 6, fill: "none", stroke: hullCols[grp], "stroke-width": 1.5, "stroke-dasharray": "5 4"
          }, g));
        }
      });
      /* within-group fan lines: input→feature, feature→output */
      var lns = [];
      for (var grp2 = 0; grp2 < 2; grp2++) {
        var col = grp2 === 0 ? C.teal : C.orange;
        for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) {
          var a = grp2 * 4 + i, b = grp2 * 4 + j;
          var l1 = arrowLine(g, x0 + a * pitch + cw / 2, rowY.inp + cw, x0 + b * pitch + cw / 2, rowY.f1, col, 1);
          var l2 = arrowLine(g, x0 + a * pitch + cw / 2, rowY.f1 + cw, x0 + b * pitch + cw / 2, rowY.out, col, 1);
          l1.setAttribute("opacity", 0); l2.setAttribute("opacity", 0);
          lns.push(l1, l2);
        }
      }
      /* right-hand explanation */
      var rt = [];
      rt.push(TX(g, 470, 160, "Each grouped conv only mixes inside its group", { "font-size": 17, "font-weight": 700, fill: C.ink }));
      rt.push(TX(g, 470, 200, "Output channel 3 is computed from inputs 0–3 only.", { "font-size": 15, fill: C.sub }));
      rt.push(TX(g, 470, 228, "Outputs of different groups never share information.", { "font-size": 15, fill: C.sub }));
      rt.push(TX(g, 470, 256, "Stacking GConv2 changes nothing — the groups", { "font-size": 15, fill: C.sub }));
      rt.push(TX(g, 470, 284, "stay separate feature streams.", { "font-size": 15, fill: C.sub }));
      rt.push(TX(g, 470, 340, "No cross-talk: half the channels can never combine", { "font-size": 17, "font-weight": 700, fill: C.orange }));
      rt.push(TX(g, 470, 368, "with the other half's features — accuracy suffers", { "font-size": 17, "font-weight": 700, fill: C.orange }));
      rt.push(TX(g, 470, 396, "even when the budget is the same.", { "font-size": 17, "font-weight": 700, fill: C.orange }));
      rt.push(TX(g, 470, 448, "The fix must reconnect groups —", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      rt.push(TX(g, 470, 472, "without paying for dense convs.", { "font-size": 15, "font-weight": 700, fill: C.teal }));

      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 8; i++) els[i].setAttribute("opacity", clamp(e * 3 - i * 0.05, 0, 1));
          b1.setAttribute("opacity", clamp(e * 2.4 - 0.4, 0, 1));
          t1.setAttribute("opacity", clamp(e * 2.4 - 0.5, 0, 1));
          for (i = 0; i < 16; i++) lns[i].setAttribute("opacity", clamp(e * 2.4 - 0.7, 0, 1) * 0.4);
          for (i = 0; i < 8; i++) { fq[i].setAttribute("opacity", clamp(e * 2.4 - 0.6, 0, 1)); oq[i].setAttribute("opacity", clamp(e * 2.4 - 1.3, 0, 1)); }
          for (i = 0; i < 4; i++) hulls[i].setAttribute("opacity", clamp(e * 2.4 - 0.8, 0, 1));
          b2.setAttribute("opacity", clamp(e * 2.4 - 1.0, 0, 1));
          t2.setAttribute("opacity", clamp(e * 2.4 - 1.1, 0, 1));
          for (i = 16; i < 32; i++) lns[i].setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1) * 0.4);
          for (i = 4; i < 8; i++) hulls[i].setAttribute("opacity", clamp(e * 2.4 - 1.3, 0, 1));
          for (i = 0; i < rt.length; i++) rt[i].setAttribute("opacity", clamp(e * 2.2 - 0.2 - i * 0.1, 0, 1));
        }
      };
    });

  /* ============ scene 3 — channel shuffle: the free reordering ============ */
  step("Channel shuffle unsticks the groups for free: reshape the channels to (g, n), transpose, and flatten. " +
       "Each new group now holds one channel from every old group, so the next grouped conv mixes them all. " +
       "It is a pure reordering — zero parameters, zero extra FLOPs.",
    "Channel shuffle = reshape (g, n) → transpose → flatten   (g = 4, n = 2)",
    function (g) {
      var i;
      var cols = [C.teal, C.blue, C.orange, C.purple]; /* 4 groups of 2 channels */
      var cw = 26, pitch = 36, yRow = 236;
      var lx = 80, rx = 560;
      /* old channel i lands at new position (i % 2) * 4 + floor(i / 2) */
      function tgtPos(i) { return (i % 2) * 4 + Math.floor(i / 2); }

      TX(g, lx, yRow - 44, "after GConv1 — group-major order", { "font-size": 15, fill: C.sub });
      TX(g, rx, yRow - 44, "after shuffle — groups interleave", { "font-size": 15, fill: C.sub });
      /* stage labels */
      TX(g, 400, 160, "reshape (4, 2)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 470, 186, "transpose", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 540, 212, "flatten", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* ghost outlines at both ends */
      var ghosts = [];
      for (i = 0; i < 8; i++) {
        ghosts.push(S("rect", { x: lx + i * pitch, y: yRow, width: cw, height: cw, rx: 3, fill: "none", stroke: C.line, "stroke-dasharray": "4 3" }, g));
        ghosts.push(S("rect", { x: rx + i * pitch, y: yRow, width: cw, height: cw, rx: 3, fill: "none", stroke: C.line, "stroke-dasharray": "4 3" }, g));
      }
      /* new-group hulls on the right (appear after the move) */
      var hulls = [];
      for (var grp = 0; grp < 2; grp++) {
        hulls.push(S("rect", {
          x: rx + grp * 4 * pitch - 6, y: yRow - 6, width: 4 * pitch + gap_w(pitch), height: cw + 12,
          rx: 6, fill: "none", stroke: grp === 0 ? C.teal : C.purple, "stroke-width": 1.5, "stroke-dasharray": "5 4"
        }, g));
      }
      function gap_w(p) { return p - cw + 2; }
      /* moving cells: color = old group */
      var cells = [];
      for (i = 0; i < 8; i++) cells.push(box(g, lx + i * pitch, yRow, cw, cw, cols[i >> 1], C.line, 3));

      var notes = [];
      notes.push(TX(g, 80, 330, "a pure permutation of channel order — no parameters, no extra FLOPs", { "font-size": 17, "font-weight": 700, fill: C.teal }));
      notes.push(TX(g, 80, 362, "Every new group now contains one channel from every old group,", { "font-size": 15, fill: C.sub }));
      notes.push(TX(g, 80, 390, "so the next group convolution sees a mix of all feature streams.", { "font-size": 15, fill: C.sub }));
      notes.push(TX(g, 80, 434, "Equivalent to letting the next GConv draw from different groups", { "font-size": 15, fill: C.ink }));
      notes.push(TX(g, 80, 462, "— but implemented as a free data rearrangement.", { "font-size": 15, fill: C.ink }));

      return {
        update: function (t) {
          var e = ease(clamp(t * 1.25 - 0.1, 0, 1));
          for (i = 0; i < 8; i++) {
            /* move along the row: destination slot = tgtPos(i) */
            var dst = rx + tgtPos(i) * pitch;
            var xx = lx + i * pitch + (dst - (lx + i * pitch)) * e;
            /* arc upward mid-flight */
            var yy = yRow - Math.sin(e * Math.PI) * 46;
            cells[i].setAttribute("x", xx);
            cells[i].setAttribute("y", yy);
          }
          for (i = 0; i < 2; i++) hulls[i].setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
          for (i = 0; i < notes.length; i++) notes[i].setAttribute("opacity", clamp(e * 2.2 - 0.4 - i * 0.12, 0, 1));
        }
      };
    });

  /* ============ scene 4 — the ShuffleNet unit ============ */
  step("The ShuffleNet unit keeps the bottleneck shape — 1×1, depthwise 3×3, 1×1 — but groups the two expensive " +
       "pointwise convolutions and shuffles between them. Depthwise 3×3 was already cheap; grouping the 1×1s and " +
       "reconnecting with a free shuffle cuts the unit's cost from hw(2cm + 9m) to hw(2cm/g + 9m).",
    "Fig 2: bottleneck with depthwise 3×3 (left) vs the ShuffleNet unit (right) — m = out_ch / 4",
    function (g) {
      function unit(cx, title, layers, addY, costTxt, costFill) {
        var els = [];
        els.push(TX(g, cx, 132, title, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        var y = 150;
        for (var i = 0; i < layers.length; i++) {
          els.push(box(g, cx - 90, y, 180, 34, C.panel, layers[i][1]));
          els.push(TX(g, cx, y + 22, layers[i][0], { "font-size": 14, fill: C.ink, "text-anchor": "middle" }));
          if (i < layers.length - 1) els.push(arrowLine(g, cx, y + 34, cx, y + 50, C.dim, 1.5));
          y += 50;
        }
        var bot = y - 16;
        var skip = S("path", { d: "M " + (cx - 90) + " 167 C " + (cx - 160) + " 167, " + (cx - 160) + " " + addY + ", " + (cx - 26) + " " + addY, fill: "none", stroke: C.slate, "stroke-width": 1.5 }, g);
        els.push(skip);
        els.push(S("circle", { cx: cx, cy: addY, r: 20, fill: "#2a2113", stroke: C.orange, "stroke-width": 1.5 }, g));
        els.push(TX(g, cx, addY + 5, "Add", { "font-size": 13, fill: C.orange, "text-anchor": "middle" }));
        els.push(TX(g, cx, addY + 44, costTxt, { "font-size": 15, "font-weight": 700, fill: costFill, "text-anchor": "middle" }));
        return els;
      }
      var L = unit(190, "bottleneck, depthwise 3×3", [
        ["1×1 Conv", C.red], ["3×3 DWConv", C.teal], ["1×1 Conv", C.red]
      ], 336, "cost  hw(2cm + 9m)", C.slate);
      var R = unit(560, "ShuffleNet unit", [
        ["1×1 GConv", C.red], ["Channel Shuffle", C.blue], ["3×3 DWConv", C.teal], ["1×1 GConv", C.red]
      ], 386, "cost  hw(2cm/g + 9m)", C.teal);
      var rt = [];
      rt.push(TX(g, 680, 160, "why it works:", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      rt.push(TX(g, 680, 192, "the two 1×1 layers cost hw·2cm —", { "font-size": 14, fill: C.sub }));
      rt.push(TX(g, 680, 216, "grouping them divides that by g", { "font-size": 14, fill: C.sub }));
      rt.push(TX(g, 680, 240, "the shuffle puts cross-talk back", { "font-size": 14, fill: C.sub }));
      rt.push(TX(g, 680, 264, "DWConv was already cheap (9m)", { "font-size": 14, fill: C.sub }));
      rt.push(TX(g, 680, 316, "Same budget → bigger m and", { "font-size": 16, "font-weight": 700, fill: C.teal }));
      rt.push(TX(g, 680, 342, "more output channels than", { "font-size": 16, "font-weight": 700, fill: C.teal }));
      rt.push(TX(g, 680, 368, "a dense bottleneck net", { "font-size": 16, "font-weight": 700, fill: C.teal }));
      rt.push(TX(g, 680, 400, "stride-2 variant (Fig 2c):", { "font-size": 13, fill: C.dim }));
      rt.push(TX(g, 680, 422, "3×3 avg-pool (stride 2) shortcut,", { "font-size": 13, fill: C.dim }));
      rt.push(TX(g, 680, 444, "concat instead of add.", { "font-size": 13, fill: C.dim }));
      var punch = TX(g, 480, 472, "group the expensive layers — and shuffle to repair what grouping breaks", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });

      return {
        update: function (t) {
          var e = ease(t);
          var all = L.concat(R);
          for (var i = 0; i < all.length; i++) all[i].setAttribute("opacity", clamp(e * 2.4 - i * 0.06, 0, 1));
          punch.setAttribute("opacity", clamp(e * 2.8 - 1.5, 0, 1));
          for (i = 0; i < rt.length; i++) rt[i].setAttribute("opacity", clamp(e * 2.2 - 0.4 - i * 0.08, 0, 1));
        }
      };
    });

  /* ============ scene 5 — Table 3: the shuffle earns its keep ============ */
  step("The ablation (Table 3): removing the channel shuffle costs 1.9 to 5.8 points of ImageNet top-1 error across " +
       "four settings. The damage grows with the number of groups — exactly what the stranded-information story predicts — " +
       "and the free shuffle pays for itself in every configuration.",
    "Table 3: ImageNet top-1 error (%) — lower is better; Δ = error without shuffle minus error with shuffle",
    function (g) {
      var rows = [
        ["1× (g = 3)", 34.5, 32.6, 1.9],
        ["1× (g = 8)", 37.6, 32.4, 5.2],
        ["0.5× (g = 3)", 45.7, 43.2, 2.5],
        ["0.5× (g = 8)", 48.1, 42.3, 5.8]
      ];
      var x0 = 250, sc = 26, bh = 20;
      TX(g, 60, 140, "no shuffle", { "font-size": 14, fill: C.slate });
      S("rect", { x: 160, y: 128, width: 14, height: 14, rx: 3, fill: C.slate }, g);
      TX(g, 240, 140, "with channel shuffle", { "font-size": 14, fill: C.teal });
      S("rect", { x: 400, y: 128, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      var bars = [], labs = [], vals = [], deltas = [];
      for (var r = 0; r < rows.length; r++) {
        var yTop = 170 + r * 74;
        labs.push(TX(g, x0 - 14, yTop + 16, rows[r][0], { "font-size": 15, fill: C.ink, "text-anchor": "end" }));
        labs.push(TX(g, x0 - 14, yTop + 40, "(Table 3)", { "font-size": 11, fill: C.dim, "text-anchor": "end" }));
        bars.push(S("rect", { x: x0, y: yTop, width: 0, height: bh, rx: 4, fill: C.slate }, g));
        bars.push(S("rect", { x: x0, y: yTop + 24, width: 0, height: bh, rx: 4, fill: C.teal }, g));
        vals.push(TX(g, x0, yTop + 15, "", { "font-size": 13, fill: C.slate }));
        vals.push(TX(g, x0, yTop + 39, "", { "font-size": 13, fill: C.teal, "font-weight": 700 }));
        deltas.push(TX(g, x0, yTop + 39, "", { "font-size": 14, "font-weight": 700, fill: C.gold }));
      }
      var punch = TX(g, 60, 480, "", { "font-size": 16, "font-weight": 700, fill: C.orange });
      punch.textContent = "More groups → more stranded channels → a bigger penalty. The shuffle is free, so it always wins.";

      function w(err) { return (err - 30) * sc; }
      return {
        update: function (t) {
          var e = ease(t);
          for (var r = 0; r < rows.length; r++) {
            var o = clamp(e * 2.2 - r * 0.12, 0, 1);
            bars[2 * r].setAttribute("width", w(rows[r][1]) * o);
            bars[2 * r + 1].setAttribute("width", w(rows[r][2]) * o);
            labs[2 * r].setAttribute("opacity", o);
            labs[2 * r + 1].setAttribute("opacity", o * 0.9);
            var v1 = vals[2 * r], v2 = vals[2 * r + 1], d = deltas[r];
            v1.textContent = Math.round(rows[r][1] * o * 10) / 10 + "%";
            v1.setAttribute("x", x0 + w(rows[r][1]) * o + 8);
            v2.textContent = Math.round(rows[r][2] * o * 10) / 10 + "%";
            v2.setAttribute("x", x0 + w(rows[r][2]) * o + 8);
            d.textContent = o > 0.85 ? "  Δ " + rows[r][3] : "";
            d.setAttribute("x", x0 + w(rows[r][2]) * o + 62);
            v1.setAttribute("opacity", o); v2.setAttribute("opacity", o); d.setAttribute("opacity", o);
          }
          punch.setAttribute("opacity", clamp(e * 2.8 - 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline: wins at every budget ============ */
  step("The headline results: at roughly 40 MFLOPs, ShuffleNet beats MobileNet-224 by 7.8 points of ImageNet top-1 " +
       "error, and on a Snapdragon 820 it runs ~13× faster than AlexNet. Scaled up, 2×(g = 3) reaches 26.3% at " +
       "524 MFLOPs — the best accuracy at every budget the paper tests.",
    "Tables 5 & 8 — ImageNet error and real-device latency; ShuffleNet beats the comparison at every budget",
    function (g) {
      function hbar(x, y, wTgt, fill) {
        var r = S("rect", { x: x, y: y, width: 0, height: 22, rx: 4, fill: fill }, g);
        return r;
      }
      /* left panel — Table 5 */
      var lt = TX(g, 70, 150, "ImageNet error @ ~40 MFLOPs (Table 5)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var l1 = TX(g, 70, 186, "MobileNet-224 0.25×  —  41 MFLOPs", { "font-size": 13, fill: C.slate });
      var b1 = hbar(70, 194, (49.4 - 30) * 10, C.slate);
      var v1 = TX(g, 70, 210, "", { "font-size": 14, "font-weight": 700, fill: C.slate });
      var l2 = TX(g, 70, 252, "ShuffleNet 0.5× (g = 4)  —  38 MFLOPs", { "font-size": 13, fill: C.teal });
      var b2 = hbar(70, 260, (41.6 - 30) * 10, C.teal);
      var v2 = TX(g, 70, 276, "", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var ld = TX(g, 70, 330, "7.8 points better at a lower budget", { "font-size": 17, "font-weight": 700, fill: C.gold });
      /* right panel — Table 8 */
      var r1t = TX(g, 530, 150, "Latency, Snapdragon 820 (Table 8)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var r1 = TX(g, 530, 186, "AlexNet  —  720 MFLOPs", { "font-size": 13, fill: C.slate });
      var b3 = hbar(530, 194, 184.0 * 1.3, C.slate);
      var v3 = TX(g, 530, 210, "", { "font-size": 14, "font-weight": 700, fill: C.slate });
      var r2 = TX(g, 530, 252, "ShuffleNet 0.5× (g = 3)  —  38 MFLOPs", { "font-size": 13, fill: C.teal });
      var b4 = hbar(530, 260, 15.2 * 1.3, C.teal);
      var v4 = TX(g, 530, 276, "", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var rd = TX(g, 530, 330, "~13× actual speedup (18× theoretical)", { "font-size": 17, "font-weight": 700, fill: C.gold });
      /* bottom punchline */
      var p1 = TX(g, 70, 408, "26.3% top-1 error at 524 MFLOPs  ·  41.6% at 38 MFLOPs", { "font-size": 19, "font-weight": 800, fill: C.teal });
      var p2 = TX(g, 70, 440, "ShuffleNet wins at every budget tested, from 13 to 524 MFLOPs (Tables 2, 4, 5).", { "font-size": 15, fill: C.sub });

      function w1(v) { return (v - 30) * 10; }
      function w2(v) { return v * 1.3; }
      return {
        update: function (t) {
          var e = ease(t);
          var o = clamp(e * 2.2, 0, 1);
          b1.setAttribute("width", w1(49.4) * o);
          b2.setAttribute("width", w1(41.6) * clamp(e * 2.2 - 0.2, 0, 1));
          b3.setAttribute("width", w2(184.0) * o);
          b4.setAttribute("width", w2(15.2) * clamp(e * 2.2 - 0.2, 0, 1));
          v1.textContent = Math.round(49.4 * o * 10) / 10 + "%";
          v1.setAttribute("x", 70 + w1(49.4) * o + 8);
          v2.textContent = Math.round(41.6 * clamp(e * 2.2 - 0.2, 0, 1) * 10) / 10 + "%";
          v2.setAttribute("x", 70 + w1(41.6) * clamp(e * 2.2 - 0.2, 0, 1) + 8);
          v3.textContent = Math.round(184.0 * o * 10) / 10 + " ms";
          v3.setAttribute("x", 530 + w2(184.0) * o + 8);
          v4.textContent = Math.round(15.2 * clamp(e * 2.2 - 0.2, 0, 1) * 10) / 10 + " ms";
          v4.setAttribute("x", 530 + w2(15.2) * clamp(e * 2.2 - 0.2, 0, 1) + 8);
          [v1, v2, v3, v4].forEach(function (v) { v.setAttribute("opacity", o); });
          var items = [lt, l1, l2, r1t, r1, r2];
          for (var i = 0; i < items.length; i++) items[i].setAttribute("opacity", clamp(e * 2.4 - i * 0.08, 0, 1));
          ld.setAttribute("opacity", clamp(e * 2.2 - 0.8, 0, 1));
          rd.setAttribute("opacity", clamp(e * 2.2 - 0.9, 0, 1));
          p1.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
          p2.setAttribute("opacity", clamp(e * 2.6 - 1.6, 0, 1));
        }
      };
    });

  /* ================= mount / controls ================= */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.display = "block";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    TX(svg, 40, 54, "ShuffleNet: cheap convolutions that don't strand information", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Group convolutions shrink the bottleneck; a parameter-free channel shuffle restores the cross-talk.", { "font-size": 16, fill: C.sub });

    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(style);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav";
    bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play";
    bPlay.textContent = "Pause";
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav";
    bNext.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:#66737f;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;

    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) {
      idx = clamp(qStep - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(t);
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
        render();
      }
      raf = requestAnimationFrame(tick);
    }

    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; last = null; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; last = null; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };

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