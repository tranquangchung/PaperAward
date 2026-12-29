/* identity-mappings-eccv2016 — animated explainer: Identity Mappings in Deep Residual Networks
 * (Kaiming He, Xiangyu Zhang, Shaoqing Ren, Jian Sun — ECCV 2016). PaperAward site.
 * Vanilla JS + inline SVG, no libraries. Same engine/style as assets/anim/ddim-iclr2021.js.
 * Usage: <script src="assets/anim/identity-mappings-eccv2016.js"></script>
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
  function sub(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* card helper: rounded rect outline */
  function card(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5, opacity: 0.9 }, g);
  }

  /* animate a path drawing itself via stroke-dash */
  function drawPath(p, t) {
    var len = p.getTotalLength ? p.getTotalLength() : 600;
    p.setAttribute("stroke-dasharray", len);
    p.setAttribute("stroke-dashoffset", len * (1 - clamp(t, 0, 1)));
  }

  /* ================= Scene 1 — 1001 layers that barely train ================= */
  step("Step 1: depth is the untapped dimension, but the original ResNet-1001 trains very slowly - its training error is reduced very slowly at the beginning. The fix is not a different network family, it is a cleaner unit.",
    "Fig. 1 (right): CIFAR-10 training curves of 1001-layer ResNets - original vs. pre-activation unit",
    function (g) {
      TX(g, 40, 124, "The 1001-layer ResNet exists - it just trains badly", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* axes */
      var ax = 100, ay = 150, aw = 460, ah = 280;
      S("line", { x1: ax, y1: ay, x2: ax, y2: ay + ah, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: ax, y1: ay + ah, x2: ax + aw, y2: ay + ah, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, ax - 14, ay + ah + 26, "training time", { "font-size": 14, fill: C.dim });
      TX(g, 44, ay + 10, "error", { "font-size": 14, fill: C.dim });
      /* original curve: slow decline (dashed red) */
      var p1 = S("path", { d: "M" + ax + "," + (ay + 30) + " C " + (ax + 140) + "," + (ay + 60) + " " + (ax + 260) + "," + (ay + 120) + " " + (ax + 420) + "," + (ay + 150), fill: "none", stroke: C.red, "stroke-width": 3, "stroke-dasharray": "7 6" }, g);
      /* pre-act curve: fast decline (solid teal) */
      var p2 = S("path", { d: "M" + ax + "," + (ay + 30) + " C " + (ax + 70) + "," + (ay + 120) + " " + (ax + 150) + "," + (ay + 190) + " " + (ax + 300) + "," + (ay + 225) + " S " + (ax + 400) + "," + (ay + 240) + " " + (ax + 440) + "," + (ay + 243), fill: "none", stroke: C.teal, "stroke-width": 3.5 }, g);
      var l1 = TX(g, ax + 250, ay + 108, "original unit", { "font-size": 16, "font-weight": 700, fill: C.red });
      var l2 = TX(g, ax + 180, ay + 205, "pre-activation unit", { "font-size": 16, "font-weight": 700, fill: C.teal });
      /* right column: the two conditions */
      var box = S("g", { opacity: 0 }, g);
      card(box, 610, 150, 300, 150, C.line);
      TX(box, 632, 184, "A residual unit, written out", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(box, 632, 216, "y = h(x) + F(x, W)", { "font-size": 17, fill: C.sub });
      TX(box, 632, 244, "clean path needs BOTH:", { "font-size": 15, fill: C.dim });
      TX(box, 632, 270, "h = identity   and   f = identity", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var punch = TX(g, 610, 350, "", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var punch2 = TX(g, 610, 382, "", { "font-size": 16, fill: C.sub });
      return { update: function (t) {
        drawPath(p1, sub(t, 0.05, 0.6));
        drawPath(p2, sub(t, 0.05, 0.6));
        l1.setAttribute("opacity", sub(t, 0.35, 0.55));
        l2.setAttribute("opacity", sub(t, 0.45, 0.65));
        box.setAttribute("opacity", sub(t, 0.55, 0.75));
        punch.textContent = sub(t, 0.8, 0.95) > 0 ? "Same family, 1001 layers deep" : "";
        punch2.textContent = sub(t, 0.85, 1) > 0 ? "only the unit design changes" : "";
      } };
    });

  /* ================= Scene 2 — the two unit designs ================= */
  step("Step 2: original unit (a) puts ReLU after the addition, so f is not identity. The proposed unit (b) moves BN and ReLU before the weights - pre-activation - so the addition is the last operation and f can be the identity mapping itself.",
    "Fig. 1: (a) original unit; (b) proposed unit - the grey path is the cleanest information route",
    function (g) {
      TX(g, 40, 124, "Two unit designs - only the order of operations changes", { "font-size": 20, "font-weight": 800, fill: C.ink });
      function unit(y, title, color, blocks, bw, gap) {
        TX(g, 60, y, title, { "font-size": 17, "font-weight": 700, fill: color });
        var x = 150, bh = 44, cy = y + 24;
        TX(g, x - 44, cy + 6, "x_l", { "font-size": 16, "font-weight": 700, fill: C.ink });
        for (var i = 0; i < blocks.length; i++) {
          S("rect", { x: x, y: cy - bh / 2, width: bw, height: bh, rx: 7, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
          TX(g, x + 8, cy + 6, blocks[i], { "font-size": 13, fill: C.sub });
          S("line", { x1: x + bw, y1: cy, x2: x + bw + gap, y2: cy, stroke: C.dim, "stroke-width": 1.5 }, g);
          x += bw + gap;
        }
        return { x: x, cy: cy };
      }
      /* original: conv-BN-conv = F, then (+), then ReLU */
      var a = unit(186, "(a) original [1]", C.red, ["conv 3x3", "BN", "conv 3x3"], 96, 26);
      S("circle", { cx: a.x + 22, cy: a.cy, r: 20, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, a.x + 15, a.cy + 6, "+", { "font-size": 20, "font-weight": 800, fill: C.ink });
      S("line", { x1: a.x + 44, y1: a.cy, x2: a.x + 70, y2: a.cy, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("rect", { x: a.x + 70, y: a.cy - 22, width: 70, height: 44, rx: 7, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, a.x + 84, a.cy + 6, "ReLU", { "font-size": 14, fill: C.sub });
      TX(g, a.x + 156, a.cy + 6, "x_l+1", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var sa = S("path", { d: "M 150 " + (a.cy + 24) + " C 150 " + (a.cy - 42) + ", " + (a.x + 22) + " " + (a.cy - 42) + ", " + (a.x + 22) + " " + (a.cy - 14), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, a.x + 40, a.cy + 46, "f = ReLU here: not identity", { "font-size": 14, fill: C.dim });
      /* proposed: BN-ReLU-conv-BN-ReLU-conv then (+) */
      var b = unit(326, "(b) proposed (ours)", C.teal, ["BN", "ReLU", "conv 3x3", "BN", "ReLU", "conv 3x3"], 78, 18);
      S("circle", { cx: b.x + 22, cy: b.cy, r: 20, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, b.x + 15, b.cy + 6, "+", { "font-size": 20, "font-weight": 800, fill: C.ink });
      S("line", { x1: b.x + 44, y1: b.cy, x2: b.x + 70, y2: b.cy, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, b.x + 86, b.cy + 6, "x_l+1", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var sb = S("path", { d: "M 150 " + (b.cy + 24) + " C 150 " + (b.cy - 46) + ", " + (b.x + 22) + " " + (b.cy - 46) + ", " + (b.x + 22) + " " + (b.cy - 14), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var note = TX(g, 60, 424, "Addition happens BEFORE any nonlinearity - so f can be the identity mapping.", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var note2 = TX(g, 60, 450, "This is the 'pre-activation' view: BN and ReLU activate the weights, not the output.", { "font-size": 15, fill: C.sub });
      var leg = S("g", { opacity: 0 }, g);
      S("line", { x1: 60, y1: 476, x2: 96, y2: 476, stroke: C.teal, "stroke-width": 2.5 }, leg);
      TX(leg, 106, 481, "teal arc = identity shortcut, the clean path for information", { "font-size": 14, fill: C.teal });
      return { update: function (t) {
        sa.setAttribute("opacity", sub(t, 0.1, 0.3));
        sb.setAttribute("opacity", sub(t, 0.35, 0.55));
        note.setAttribute("opacity", sub(t, 0.6, 0.8));
        note2.setAttribute("opacity", sub(t, 0.7, 0.85));
        leg.setAttribute("opacity", sub(t, 0.8, 0.95));
      } };
    });

  /* ================= Scene 3 — the gradient highway ================= */
  step("Step 3: unroll the unit. Forward: x_L = x_l + sum of F - a sum, not a product. Backward: dE/dx_l = dE/dx_L * (1 + sum of Jacobians). That additive 1 means the gradient always has a direct path back, however deep the net.",
    "Eqn. (4)-(5): the forward path is a sum, so the backward gradient always carries an additive 1",
    function (g) {
      TX(g, 40, 124, "Why depth stops hurting: the identity highway", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* node chain */
      var n = 6, x0 = 120, gap = 130, y = 210;
      var nodes = [];
      for (var i = 0; i < n; i++) {
        var cx = x0 + i * gap;
        S("circle", { cx: cx, cy: y, r: 17, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
        TX(g, cx - 12, y + 5, i === 0 ? "x_l" : i === n - 1 ? "x_L" : "x", { "font-size": 13, "font-weight": 700, fill: C.ink });
        nodes.push(cx);
        if (i < n - 1) S("line", { x1: cx + 19, y1: y, x2: cx + gap - 19, y2: y, stroke: C.teal, "stroke-width": 2.5 }, g);
        if (i < n - 1) S("rect", { x: cx + 42, y: y - 46, width: 48, height: 26, rx: 6, fill: "none", stroke: C.grey, "stroke-width": 1.2 }, g);
        if (i < n - 1) TX(g, cx + 50, y - 28, "F_i", { "font-size": 13, fill: C.sub });
      }
      TX(g, x0, y + 52, "forward: a sum of residuals  ->  Eqn. (4)", { "font-size": 15, fill: C.dim });
      /* equations */
      var e1 = TX(g, 60, 320, "x_L = x_l + F_l + F_l+1 + ... + F_L-1        (Eqn. 4)", { "font-size": 19, "font-weight": 700, fill: C.ink });
      var e2 = TX(g, 60, 356, "dE/dx_l = dE/dx_L * ( 1 + d/dx_l of the sum )   (Eqn. 5)", { "font-size": 19, "font-weight": 700, fill: C.teal });
      /* backward pulse */
      var pulse = S("circle", { cx: nodes[n - 1], cy: y, r: 6, fill: C.orange, opacity: 0 }, g);
      var badge = TX(g, 620, 140, "gradient passes: x 1", { "font-size": 16, "font-weight": 800, fill: C.orange, opacity: 0 });
      var bad = TX(g, 60, 410, "Break the identity (h = lambda x): the path becomes a PRODUCT of lambdas - it shrinks away (Eqn. 7-8).", { "font-size": 15, fill: C.red, opacity: 0 });
      return { update: function (t) {
        e1.setAttribute("opacity", sub(t, 0.05, 0.25));
        e2.setAttribute("opacity", sub(t, 0.2, 0.4));
        var ph = sub(t, 0.4, 0.85);
        pulse.setAttribute("opacity", ph > 0 ? 1 : 0);
        pulse.setAttribute("cx", lerp(nodes[n - 1], nodes[0] + 24, ph));
        badge.setAttribute("opacity", sub(t, 0.5, 0.7));
        bad.setAttribute("opacity", sub(t, 0.8, 0.95));
      } };
    });

  /* ================= Scene 4 — shortcut ablation (Table 1) ================= */
  step("Step 4: replace the identity shortcut and ResNet-110 suffers on CIFAR-10. Exclusive gating needs a carefully tuned bias (8.70% with b_g = -6), a 1x1-conv shortcut reaches 12.22%, frozen-gate scaling 12.35% - and scaling without it, dropout, or badly initialized gates simply fail to train.",
    "Table 1: CIFAR-10 test error (%), median of 5 runs - ResNet-110 with different shortcuts",
    function (g) {
      TX(g, 40, 124, "Every non-identity shortcut pays - or fails", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var base = 414, maxH = 210, scale = maxH / 14; /* 0..14% */
      var data = [
        { v: 6.61, c: C.teal, l1: "identity", l2: "(original)" },
        { v: 6.91, c: C.orange, l1: "gating", l2: "shortcut-only" },
        { v: 8.70, c: C.orange, l1: "exclusive", l2: "gating b=-6" },
        { v: 12.22, c: C.red, l1: "1x1 conv", l2: "shortcut" },
        { v: 12.35, c: C.red, l1: "scaling", l2: "0.5 / 0.5" }
      ];
      var bw = 96, gap = 44, x0 = 120;
      S("line", { x1: x0 - 30, y1: base, x2: x0 + 5 * (bw + gap), y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [];
      for (var i = 0; i < data.length; i++) {
        var bx = x0 + i * (bw + gap);
        var r = S("rect", { x: bx, y: base, width: bw, height: 0, rx: 5, fill: data[i].c, opacity: 0.9 }, g);
        var vt = TX(g, bx + bw / 2 - 16, base - 8, "", { "font-size": 15, "font-weight": 800, fill: C.ink });
        TX(g, bx + bw / 2 - 34, base + 24, data[i].l1, { "font-size": 14, fill: C.sub });
        TX(g, bx + bw / 2 - 40, base + 44, data[i].l2, { "font-size": 13, fill: C.dim });
        bars.push({ r: r, vt: vt, d: data[i], bx: bx });
      }
      var fails = S("g", { opacity: 0 }, g);
      var chips = ["scaling 0.5/1: fail", "dropout 0.5: fail", "gating b_g = 0..-5: fail"];
      for (var k = 0; k < 3; k++) {
        var cx = 120 + k * 250;
        S("rect", { x: cx, y: 150, width: 226, height: 34, rx: 17, fill: "none", stroke: C.red, "stroke-width": 1.3, opacity: 0.8 }, fails);
        TX(fails, cx + 16, 172, chips[k], { "font-size": 14, "font-weight": 700, fill: C.red });
      }
      var punch = TX(g, 120, 484, "", { "font-size": 17, "font-weight": 800, fill: C.ink });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var p = sub(t, 0.05 + i * 0.09, 0.3 + i * 0.09);
          var h = bars[i].d.v * scale * p;
          bars[i].r.setAttribute("height", h);
          bars[i].r.setAttribute("y", base - h);
          bars[i].vt.setAttribute("y", base - h + 20);
          bars[i].vt.setAttribute("x", bars[i].bx + bw / 2 - 16);
          bars[i].vt.textContent = p > 0.5 ? bars[i].d.v.toFixed(2) : "";
        }
        fails.setAttribute("opacity", sub(t, 0.65, 0.85));
        punch.textContent = sub(t, 0.85, 1) > 0 ? "Clean path wins: 6.61% baseline, everything else worse" : "";
      } };
    });

  /* ================= Scene 5 — activation order (Table 2) ================= */
  step("Step 5: with the shortcut fixed, reordering BN and ReLU still matters. Putting BN after the addition costs 8.17/6.50 on ResNet-110/164; moving ReLU before the addition gives non-negative residuals and 7.84/6.14. Full pre-activation wins: 6.37/5.46.",
    "Table 2: CIFAR-10 test error (%), median of 5 runs - ResNet-110 / ResNet-164",
    function (g) {
      TX(g, 40, 124, "Order of BN and ReLU decides the winner", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var rows = [
        { l: "original", a: 6.61, b: 5.93 },
        { l: "BN after addition", a: 8.17, b: 6.50 },
        { l: "ReLU before addition", a: 7.84, b: 6.14 },
        { l: "pre-act: ReLU only", a: 6.71, b: 5.91 },
        { l: "full pre-act (ours)", a: 6.37, b: 5.46 }
      ];
      var base = 440, maxH = 240, scale = maxH / 9;
      var x0 = 300, bw = 40, bgap = 8;
      S("line", { x1: x0 - 20, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      S("rect", { x: 600, y: 138, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      TX(g, 622, 150, "ResNet-110", { "font-size": 15, "font-weight": 700, fill: C.blue });
      S("rect", { x: 760, y: 138, width: 14, height: 14, rx: 3, fill: C.purple }, g);
      TX(g, 782, 150, "ResNet-164", { "font-size": 15, "font-weight": 700, fill: C.purple });
      /* 5 clusters, each a pair of bars (110 / 164) */
      var cw = 112, cx0 = 130;
      var grp = [];
      for (var i = 0; i < rows.length; i++) {
        var bx = cx0 + i * (cw + 14);
        TX(g, bx + cw / 2 - 60, base + 26, rows[i].l.split(" ")[0], { "font-size": 13, fill: C.sub });
        TX(g, bx + cw / 2 - 66, base + 44, rows[i].l.split(" ").slice(1).join(" ") || "", { "font-size": 12, fill: C.dim });
        var r1 = S("rect", { x: bx, y: base, width: 42, height: 0, rx: 4, fill: C.blue, opacity: 0.9 }, g);
        var r2 = S("rect", { x: bx + 50, y: base, width: 42, height: 0, rx: 4, fill: C.purple, opacity: 0.9 }, g);
        var v1 = TX(g, bx + 6, base - 8, "", { "font-size": 12, "font-weight": 800, fill: C.ink });
        var v2 = TX(g, bx + 56, base - 8, "", { "font-size": 12, "font-weight": 800, fill: C.ink });
        grp.push({ r1: r1, r2: r2, v1: v1, v2: v2, d: rows[i] });
      }
      if (grp[4]) { grp[4].r1.setAttribute("stroke", C.teal); grp[4].r1.setAttribute("stroke-width", 2); grp[4].r2.setAttribute("stroke", C.teal); grp[4].r2.setAttribute("stroke-width", 2); }
      var punch = TX(g, 130, 176, "", { "font-size": 16, "font-weight": 800, fill: C.ink });
      return { update: function (t) {
        for (var i = 0; i < grp.length; i++) {
          var p = sub(t, 0.05 + i * 0.1, 0.28 + i * 0.1);
          var h1 = grp[i].d.a * scale * p, h2 = grp[i].d.b * scale * p;
          grp[i].r1.setAttribute("height", h1); grp[i].r1.setAttribute("y", base - h1);
          grp[i].r2.setAttribute("height", h2); grp[i].r2.setAttribute("y", base - h2);
          grp[i].v1.setAttribute("y", base - h1 + 15);
          grp[i].v2.setAttribute("y", base - h2 + 15);
          grp[i].v1.textContent = p > 0.5 ? grp[i].d.a.toFixed(2) : "";
          grp[i].v2.textContent = p > 0.5 ? grp[i].d.b.toFixed(2) : "";
        }
        punch.textContent = sub(t, 0.75, 0.95) > 0 ? "Full pre-activation: best on both depths" : "";
      } };
    });

  /* ================= Scene 6 — headline: 1001 layers ================= */
  step("Step 6: with full pre-activation, depth finally pays. ResNet-1001 reaches 4.92% on CIFAR-10 where the original design stalls at 7.61% - and 4.62% with batch size 64 - while the 200-layer ResNet improves ImageNet top-5 error over its counterpart that overfits.",
    "Tables 3-4: CIFAR-10 error (%), median of 5 runs; 4.62% uses batch size 64",
    function (g) {
      TX(g, 40, 124, "Depth finally pays: 1001 layers train and generalize", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var data = [
        { l: "ResNet-110", a: 6.61, b: 6.37 },
        { l: "ResNet-164", a: 5.93, b: 5.46 },
        { l: "ResNet-1001", a: 7.61, b: 4.92 }
      ];
      var base = 420, maxH = 150, scale = maxH / 8;
      var x0 = 150, bw = 70, bgap = 12, cgap = 120;
      S("line", { x1: x0 - 40, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var grp = [];
      for (var i = 0; i < data.length; i++) {
        var bx = x0 + i * (2 * bw + bgap + cgap);
        var r1 = S("rect", { x: bx, y: base, width: bw, height: 0, rx: 5, fill: C.grey, opacity: 0.95 }, g);
        var r2 = S("rect", { x: bx + bw + bgap, y: base, width: bw, height: 0, rx: 5, fill: C.teal, opacity: 0.95 }, g);
        var v1 = TX(g, bx + 12, base - 8, "", { "font-size": 14, "font-weight": 800, fill: C.ink });
        var v2 = TX(g, bx + bw + bgap + 12, base - 8, "", { "font-size": 14, "font-weight": 800, fill: C.ink });
        TX(g, bx + 10, base + 26, data[i].l, { "font-size": 15, "font-weight": 700, fill: C.sub });
        grp.push({ r1: r1, r2: r2, v1: v1, v2: v2, d: data[i] });
      }
      S("rect", { x: 60, y: 164, width: 14, height: 14, rx: 3, fill: C.grey }, g);
      TX(g, 82, 176, "original [1]", { "font-size": 15, "font-weight": 700, fill: C.sub });
      S("rect", { x: 210, y: 164, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 232, 176, "pre-activation (ours)", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var big = TX(g, 430, 200, "", { "font-size": 30, "font-weight": 800, fill: C.teal });
      var big2 = TX(g, 430, 232, "", { "font-size": 17, fill: C.sub });
      var big3 = TX(g, 430, 258, "", { "font-size": 15, fill: C.dim });
      return { update: function (t) {
        for (var i = 0; i < grp.length; i++) {
          var p = sub(t, 0.05 + i * 0.12, 0.3 + i * 0.12);
          var h1 = grp[i].d.a * scale * p, h2 = grp[i].d.b * scale * p;
          grp[i].r1.setAttribute("height", h1); grp[i].r1.setAttribute("y", base - h1);
          grp[i].r2.setAttribute("height", h2); grp[i].r2.setAttribute("y", base - h2);
          grp[i].v1.setAttribute("y", base - h1 + 19);
          grp[i].v2.setAttribute("y", base - h2 + 19);
          grp[i].v1.textContent = p > 0.5 ? grp[i].d.a.toFixed(2) : "";
          grp[i].v2.textContent = p > 0.5 ? grp[i].d.b.toFixed(2) : "";
        }
        big.textContent = sub(t, 0.55, 0.75) > 0 ? "4.92%" : "";
        big2.textContent = sub(t, 0.65, 0.85) > 0 ? "ResNet-1001 on CIFAR-10" : "";
        big3.textContent = sub(t, 0.75, 0.95) > 0 ? "4.62% with batch size 64 - vs 7.61% original" : "";
      } };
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
    TX(svg, 40, 54, "Identity Mappings in Deep Residual Networks", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "He, Zhang, Ren, Sun - ECCV 2016 - a cleaner residual unit makes 1001-layer nets train", { "font-size": 17, fill: C.sub });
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