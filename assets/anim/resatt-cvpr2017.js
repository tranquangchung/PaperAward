/* Residual Attention Network (Wang et al., CVPR 2017):
 * a soft mask branch gating trunk features - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/resatt-cvpr2017.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: mask-gated features ---------- */
  function cl01(v) { return clamp(v, 0, 1); }
  step("Attention as a soft mask: the net decides, per channel and per pixel, what survives",
    "Fig. 1 - a low-level 'sky mask' mutes background color; a high-level mask boosts the balloon bottom",
    function (g) {
      var panels = [
        { x: 60, t: "features before mask", cap: "blue = sky / color features" },
        { x: 360, t: "soft attention mask", cap: "M in [0,1], learned per cell" },
        { x: 660, t: "features after mask", cap: "background suppressed, object kept" }
      ];
      var gs = panels.map(function (p, pi) {
        var q = S("g", { opacity: 0 }, g);
        TX(q, p.x, 138, p.t, { "font-size": 13, fill: C.sub });
        for (var r = 0; r < 4; r++) {
          for (var c = 0; c < 6; c++) {
            var bal = (r === 1 && c === 3);
            var fill;
            if (pi === 0) fill = bal ? "#ffd54a" : ((r + c) % 3 === 0 ? "#1d4e6b" : "#123047");
            else if (pi === 1) fill = bal ? "#e8c15a" : ((r === 0 || r === 3 || c === 0 || c === 5) ? "#101418" : "#3a3320");
            else fill = bal ? "#ffd54a" : "#0a0f14";
            S("rect", { x: p.x + c * 40, y: 150 + r * 40, width: 38, height: 38, fill: fill, stroke: "#000", "stroke-width": 0.5 }, q);
          }
        }
        TX(q, p.x, 330, p.cap, { "font-size": 11.5, fill: C.dim });
        return q;
      });
      var ar = S("g", { opacity: 0 }, g);
      S("path", { d: "M 306 230 L 344 230", stroke: C.teal, "stroke-width": 2, fill: "none" }, ar);
      S("path", { d: "M 344 230 L 334 224 L 334 236 Z", fill: C.teal }, ar);
      S("path", { d: "M 606 230 L 644 230", stroke: C.teal, "stroke-width": 2, fill: "none" }, ar);
      S("path", { d: "M 644 230 L 634 224 L 634 236 Z", fill: C.teal }, ar);
      var eq = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 360, width: 840, height: 62, rx: 10, fill: "#101820", stroke: C.line, "stroke-width": 1.2 }, eq);
      TX(eq, 80, 386, "H_i,c(x) = M_i,c(x) * T_i,c(x)      (Eq. 1)", { "font-size": 15, fill: C.ink });
      TX(eq, 80, 410, "the mask branch never looks at labels - it learns what to keep from the features themselves", { "font-size": 12, fill: C.dim });
      var st = S("g", { opacity: 0 }, g);
      TX(st, 60, 458, "stacked modules sharpen the mask: low-level stages mask color, high-level stages mask object parts", { "font-size": 12.5, fill: C.sub });
      return { update: function (tt) {
        gs[0].setAttribute("opacity", cl01(tt * 3));
        gs[1].setAttribute("opacity", cl01(tt * 3 - 0.5));
        ar.setAttribute("opacity", cl01(tt * 3 - 0.8));
        gs[2].setAttribute("opacity", cl01(tt * 3 - 1.0));
        eq.setAttribute("opacity", cl01(tt * 3 - 1.6));
        st.setAttribute("opacity", cl01(tt * 3 - 2.0));
      } };
    });
  /* ---------- scene 2: anatomy of one Attention Module ---------- */
  step("One Attention Module: trunk branch, soft mask branch, and an identity path added back",
    "hyper-parameters {p=1, t=2, r=1}; every module keeps input and output shape, so stages stack freely",
    function (g) {
      var inp = S("g", { opacity: 0 }, g);
      S("rect", { x: 30, y: 195, width: 64, height: 50, rx: 8, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, inp);
      TX(inp, 44, 225, "F", { "font-size": 16, fill: C.ink });
      var pre = S("g", { opacity: 0 }, g);
      S("rect", { x: 118, y: 195, width: 56, height: 50, rx: 8, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, pre);
      TX(pre, 128, 216, "p units", { "font-size": 11.5, fill: C.sub });
      TX(pre, 128, 234, "pre", { "font-size": 11.5, fill: C.dim });
      var tr = S("g", { opacity: 0 }, g);
      S("rect", { x: 210, y: 130, width: 150, height: 46, rx: 8, fill: "#141b22", stroke: C.orange, "stroke-width": 1.6 }, tr);
      TX(tr, 224, 150, "trunk branch", { "font-size": 12.5, fill: C.orange });
      TX(tr, 224, 168, "t residual units -> T", { "font-size": 11.5, fill: C.dim });
      S("path", { d: "M 174 208 L 190 208 L 190 153 L 210 153", stroke: C.orange, "stroke-width": 1.6, fill: "none" }, tr);
      var mb = S("g", { opacity: 0 }, g);
      S("rect", { x: 210, y: 262, width: 62, height: 46, rx: 8, fill: "#141b22", stroke: C.blue, "stroke-width": 1.4 }, mb);
      TX(mb, 218, 282, "pool", { "font-size": 11, fill: C.blue });
      TX(mb, 218, 298, "down", { "font-size": 11, fill: C.blue });
      S("rect", { x: 284, y: 262, width: 62, height: 46, rx: 8, fill: "#141b22", stroke: C.blue, "stroke-width": 1.4 }, mb);
      TX(mb, 292, 282, "r units", { "font-size": 11, fill: C.blue });
      TX(mb, 292, 298, "x scale", { "font-size": 11, fill: C.blue });
      S("rect", { x: 358, y: 262, width: 62, height: 46, rx: 8, fill: "#141b22", stroke: C.blue, "stroke-width": 1.4 }, mb);
      TX(mb, 366, 282, "up-sample", { "font-size": 10.5, fill: C.blue });
      TX(mb, 366, 298, "(bilinear)", { "font-size": 10.5, fill: C.blue });
      S("rect", { x: 432, y: 262, width: 74, height: 46, rx: 8, fill: "#141b22", stroke: C.blue, "stroke-width": 1.4 }, mb);
      TX(mb, 440, 282, "1x1 conv", { "font-size": 10.5, fill: C.blue });
      TX(mb, 440, 298, "+ sigmoid", { "font-size": 10.5, fill: C.blue });
      TX(mb, 210, 330, "mask branch: global receptive field (Fig. 3)", { "font-size": 11.5, fill: C.dim });
      S("path", { d: "M 174 232 L 190 232 L 190 285 L 210 285", stroke: C.blue, "stroke-width": 1.6, fill: "none" }, mb);
      var mul = S("g", { opacity: 0 }, g);
      S("circle", { cx: 560, cy: 220, r: 20, fill: "#101820", stroke: C.teal, "stroke-width": 1.8 }, mul);
      TX(mul, 552, 226, "x", { "font-size": 16, fill: C.teal });
      TX(mul, 588, 200, "M * T", { "font-size": 12, fill: C.sub });
      S("path", { d: "M 360 153 L 540 214", stroke: C.orange, "stroke-width": 1.6, fill: "none" }, mul);
      S("path", { d: "M 506 285 L 545 232", stroke: C.blue, "stroke-width": 1.6, fill: "none" }, mul);
      var add = S("g", { opacity: 0 }, g);
      S("circle", { cx: 640, cy: 220, r: 20, fill: "#101820", stroke: C.teal, "stroke-width": 1.8 }, add);
      TX(add, 632, 227, "+", { "font-size": 18, fill: C.teal });
      S("path", { d: "M 146 195 L 146 120 L 640 120 L 640 200", stroke: C.dim, "stroke-width": 1.6, fill: "none", "stroke-dasharray": "6 5" }, add);
      TX(add, 300, 112, "identity path: (1 + M) * F   (Eq. 3)", { "font-size": 12.5, fill: C.sub });
      S("path", { d: "M 580 220 L 620 220", stroke: C.teal, "stroke-width": 1.8, fill: "none" }, add);
      var out = S("g", { opacity: 0 }, g);
      S("path", { d: "M 660 220 L 700 220", stroke: C.teal, "stroke-width": 1.8, fill: "none" }, out);
      S("rect", { x: 700, y: 197, width: 56, height: 46, rx: 8, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, out);
      TX(out, 710, 217, "p units", { "font-size": 11.5, fill: C.sub });
      TX(out, 710, 235, "post", { "font-size": 11.5, fill: C.dim });
      S("path", { d: "M 756 220 L 796 220", stroke: C.teal, "stroke-width": 1.8, fill: "none" }, out);
      S("rect", { x: 796, y: 197, width: 120, height: 46, rx: 8, fill: "#141b22", stroke: C.teal, "stroke-width": 1.6 }, out);
      TX(out, 810, 217, "H -> next", { "font-size": 12, fill: C.teal });
      TX(out, 810, 235, "Attention Module", { "font-size": 11, fill: C.dim });
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 372, width: 840, height: 60, rx: 10, fill: "#101820", stroke: C.line, "stroke-width": 1.2 }, note);
      TX(note, 80, 396, "M -> 0 makes the module return the original features: attention is added on top of an identity, never instead of it", { "font-size": 12.5, fill: C.sub });
      TX(note, 80, 420, "that is attention residual learning - the reason 164-layer attention nets train (Table 3)", { "font-size": 12, fill: C.dim });
      return { update: function (tt) {
        inp.setAttribute("opacity", cl01(tt * 3));
        pre.setAttribute("opacity", cl01(tt * 3 - 0.3));
        tr.setAttribute("opacity", cl01(tt * 3 - 0.6));
        mb.setAttribute("opacity", cl01(tt * 3 - 0.9));
        mul.setAttribute("opacity", cl01(tt * 3 - 1.2));
        add.setAttribute("opacity", cl01(tt * 3 - 1.5));
        out.setAttribute("opacity", cl01(tt * 3 - 1.8));
        note.setAttribute("opacity", cl01(tt * 3 - 2.0));
      } };
    });
  /* ---------- scene 3: ARL vs naive at depth ---------- */
  step("Why naive masking dies with depth - and the fix: keep an identity path",
    "Fig. 4 left, Table 3 right: mean feature response and CIFAR-10 top-1 error by trunk depth",
    function (g) {
      var ax = S("g", { opacity: 0 }, g);
      S("path", { d: "M 80 140 L 80 380 L 460 380", stroke: C.line, "stroke-width": 1.4, fill: "none" }, ax);
      TX(ax, 60, 148, "1.0", { "font-size": 11, fill: C.dim });
      TX(ax, 66, 372, "0", { "font-size": 11, fill: C.dim });
      TX(ax, 92, 400, "stage 1", { "font-size": 11, fill: C.dim });
      TX(ax, 228, 400, "stage 2", { "font-size": 11, fill: C.dim });
      TX(ax, 368, 400, "stage 3", { "font-size": 11, fill: C.dim });
      TX(ax, 150, 128, "mean absolute feature response", { "font-size": 12, fill: C.sub });
      var curves = S("g", { opacity: 0 }, g);
      S("path", { d: "M 100 150 L 240 352 L 380 356", stroke: C.blue, "stroke-width": 2.2, fill: "none", "stroke-dasharray": "2 4" }, curves);
      S("path", { d: "M 100 150 L 240 208 L 380 272", stroke: C.red, "stroke-width": 2.4, fill: "none" }, curves);
      S("path", { d: "M 100 150 L 240 198 L 380 262", stroke: C.dim, "stroke-width": 1.6, fill: "none", "stroke-dasharray": "7 5" }, curves);
      TX(curves, 258, 366, "NAL  M*T", { "font-size": 11.5, fill: C.blue });
      TX(curves, 250, 274, "ARL  (1+M)*F", { "font-size": 11.5, fill: C.red });
      TX(curves, 258, 190, "ResNet-164", { "font-size": 11.5, fill: C.sub });
      var tab = S("g", { opacity: 0 }, g);
      TX(tab, 520, 140, "CIFAR-10 top-1 err. (%)", { "font-size": 12.5, fill: C.sub });
      TX(tab, 655, 168, "ARL", { "font-size": 12, fill: C.red });
      TX(tab, 775, 168, "NAL", { "font-size": 12, fill: C.blue });
      var rows = [["Attention-56", "5.52", "5.89"], ["Attention-92", "4.99", "5.35"],
                  ["Attention-128", "4.44", "5.57"], ["Attention-164", "4.31", "7.18"]];
      rows.forEach(function (r, i) {
        var y = 196 + i * 34;
        TX(tab, 520, y, r[0], { "font-size": 12.5, fill: C.ink });
        TX(tab, 655, y, r[1], { "font-size": 12.5, fill: C.red });
        TX(tab, 775, y, r[2], { "font-size": 12.5, fill: C.blue });
        if (i === 3) S("rect", { x: 512, y: y - 16, width: 300, height: 24, rx: 5, fill: "none", stroke: C.teal, "stroke-width": 1.2 }, tab);
      });
      TX(tab, 520, 348, "ARL improves with depth;", { "font-size": 12, fill: C.sub });
      TX(tab, 520, 366, "NAL degrades - repeated", { "font-size": 12, fill: C.sub });
      TX(tab, 520, 384, "products in [0,1] attenuate", { "font-size": 12, fill: C.sub });
      TX(tab, 520, 402, "both signal and identity", { "font-size": 12, fill: C.sub });
      var take = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 428, width: 840, height: 52, rx: 10, fill: "#101820", stroke: C.line, "stroke-width": 1.2 }, take);
      TX(take, 80, 452, "(1 + M) * F never zeroes the signal, so depth keeps helping: 4.31% at 164 layers vs 7.18% naive", { "font-size": 13, fill: C.ink });
      TX(take, 80, 472, "Table 3 and Figure 4 of the paper", { "font-size": 11, fill: C.dim });
      return { update: function (tt) {
        ax.setAttribute("opacity", cl01(tt * 3));
        curves.setAttribute("opacity", cl01(tt * 3 - 0.7));
        tab.setAttribute("opacity", cl01(tt * 3 - 1.4));
        take.setAttribute("opacity", cl01(tt * 3 - 2.0));
      } };
    });
  /* ---------- scene 4: three mask activations ---------- */
  step("Three ways to build the mask: free mixed attention beats channel-only and spatial-only",
    "Table 1 - Attention-56, CIFAR-10 top-1 error (%)",
    function (g) {
      var cards = [
        { x: 55, col: C.teal, f: "f1", name: "mixed attention", eq: "sigmoid(x_i,c)", err: "5.52", v: "per channel AND per position", vis: 0 },
        { x: 355, col: C.orange, f: "f2", name: "channel attention", eq: "x_i,c / ||x_i||", err: "6.24", v: "scores channels, ignores where", vis: 1 },
        { x: 655, col: C.blue, f: "f3", name: "spatial attention", eq: "sigmoid((x-mean)/std)", err: "6.33", v: "scores positions, per channel", vis: 2 }
      ];
      var gs = cards.map(function (k, ki) {
        var q = S("g", { opacity: 0 }, g);
        S("rect", { x: k.x, y: 140, width: 250, height: 260, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, q);
        S("rect", { x: k.x, y: 140, width: 6, height: 260, rx: 3, fill: k.col }, q);
        TX(q, k.x + 20, 168, k.f + "(x)   " + k.name, { "font-size": 13.5, fill: k.col });
        TX(q, k.x + 20, 192, k.eq, { "font-size": 12.5, fill: C.sub });
        for (var r = 0; r < 3; r++) {
          for (var c = 0; c < 4; c++) {
            var hot = k.vis === 0 ? ((r === 1 && c === 2) || (r === 0 && c === 3)) : (k.vis === 1 ? (c === 2) : (r === 1));
            S("rect", { x: k.x + 22 + c * 52, y: 210 + r * 34, width: 48, height: 30, fill: hot ? "#e8c15a" : "#101418", stroke: "#000", "stroke-width": 0.5 }, q);
          }
        }
        TX(q, k.x + 20, 330, k.v, { "font-size": 11.5, fill: C.dim });
        TX(q, k.x + 20, 366, k.err + "%", { "font-size": 22, fill: k.col });
        TX(q, k.x + 100, 366, "top-1 err.", { "font-size": 11.5, fill: C.dim });
        return q;
      });
      var take = S("g", { opacity: 0 }, g);
      S("rect", { x: 55, y: 424, width: 850, height: 56, rx: 10, fill: "#101820", stroke: C.line, "stroke-width": 1.2 }, take);
      TX(take, 75, 448, "Constrained masks discard information by construction - the free-form sigmoid (Eq. 4) wins", { "font-size": 13, fill: C.ink });
      TX(take, 75, 470, "the mask branch's encoder-decoder matters just as much: same-FLOPs local convolutions give 6.48% (Table 4)", { "font-size": 11.5, fill: C.dim });
      return { update: function (tt) {
        gs[0].setAttribute("opacity", cl01(tt * 3));
        gs[1].setAttribute("opacity", cl01(tt * 3 - 0.6));
        gs[2].setAttribute("opacity", cl01(tt * 3 - 1.2));
        take.setAttribute("opacity", cl01(tt * 3 - 1.9));
      } };
    });
  /* ---------- scene 5: the noise shield ---------- */
  step("Bonus property: the mask filters bad gradients, so noisy labels hurt less",
    "Table 5 - CIFAR-10 test error (%) under uniformly randomized labels",
    function (g) {
      var ax = S("g", { opacity: 0 }, g);
      S("path", { d: "M 80 140 L 80 420 L 600 420", stroke: C.line, "stroke-width": 1.4, fill: "none" }, ax);
      var levels = [["10%", 5.93, 5.15], ["30%", 6.61, 5.79], ["50%", 8.35, 7.27], ["70%", 17.21, 15.75]];
      levels.forEach(function (lv, i) {
        var gx = 110 + i * 125;
        TX(ax, gx + 8, 442, lv[0] + " noise", { "font-size": 12, fill: C.dim });
      });
      var bars = S("g", { opacity: 0 }, g);
      levels.forEach(function (lv, i) {
        var gx = 110 + i * 125;
        var h1 = lv[1] * 15, h2 = lv[2] * 15;
        S("rect", { x: gx, y: 420 - h1, width: 40, height: h1, fill: C.red, opacity: 0.85 }, bars);
        S("rect", { x: gx + 48, y: 420 - h2, width: 40, height: h2, fill: C.teal, opacity: 0.9 }, bars);
        TX(bars, gx + 2, 412 - h1, String(lv[1]), { "font-size": 11, fill: C.red });
        TX(bars, gx + 50, 412 - h2, String(lv[2]), { "font-size": 11, fill: C.teal });
      });
      TX(bars, 90, 150, "ResNet-164", { "font-size": 12, fill: C.red });
      TX(bars, 190, 150, "Attention-92", { "font-size": 12, fill: C.teal });
      var why = S("g", { opacity: 0 }, g);
      S("rect", { x: 640, y: 150, width: 265, height: 250, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, why);
      TX(why, 660, 178, "WHY IT WORKS", { "font-size": 12, fill: C.teal });
      TX(why, 660, 204, "Eq. (2):  d(M*T)/d(phi)", { "font-size": 12.5, fill: C.ink });
      TX(why, 660, 222, "        = M * dT/d(phi)", { "font-size": 12.5, fill: C.ink });
      TX(why, 660, 250, "gradients reaching the trunk", { "font-size": 11.5, fill: C.sub });
      TX(why, 660, 268, "are scaled by the mask: a flipped", { "font-size": 11.5, fill: C.sub });
      TX(why, 660, 286, "label behind a suppressed region", { "font-size": 11.5, fill: C.sub });
      TX(why, 660, 304, "barely moves the trunk", { "font-size": 11.5, fill: C.sub });
      TX(why, 660, 332, "gap is uniform, not one", { "font-size": 11.5, fill: C.dim });
      TX(why, 660, 350, "lucky level: 0.78 / 0.82 /", { "font-size": 11.5, fill: C.dim });
      TX(why, 660, 368, "1.08 / 1.46 pts across", { "font-size": 11.5, fill: C.dim });
      TX(why, 660, 386, "10/30/50/70% noise", { "font-size": 11.5, fill: C.dim });
      var take = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 452, width: 840, height: 34, rx: 8, fill: "#101820", stroke: C.line, "stroke-width": 1.2 }, take);
      TX(take, 80, 474, "attention as a gradient-update filter - robustness the plain trunk does not have", { "font-size": 12.5, fill: C.sub });
      return { update: function (tt) {
        ax.setAttribute("opacity", cl01(tt * 3));
        bars.setAttribute("opacity", cl01(tt * 3 - 0.8));
        why.setAttribute("opacity", cl01(tt * 3 - 1.6));
        take.setAttribute("opacity", cl01(tt * 3 - 2.0));
      } };
    });
  /* ---------- scene 6: headline results ---------- */
  step("Headline: state-of-the-art accuracy with a fraction of the depth and compute",
    "Tables 6-7 - CIFAR-10 test error (%) and ImageNet single-crop top-1 error (%)",
    function (g) {
      var c1 = S("g", { opacity: 0 }, g);
      TX(c1, 90, 140, "CIFAR-10 top-1 err.", { "font-size": 12.5, fill: C.sub });
      S("path", { d: "M 90 150 L 90 380 L 450 380", stroke: C.line, "stroke-width": 1.4, fill: "none" }, c1);
      var cif = [["WRN-28-10", 4.17, "36.5M"], ["ResNet-1001", 4.64, "10.3M"], ["Attention-452", 3.90, "8.6M"]];
      cif.forEach(function (r, i) {
        var y = 180 + i * 62;
        var w = r[1] * 45;
        var col = i === 2 ? C.teal : C.dim;
        S("rect", { x: 200, y: y - 18, width: w, height: 30, rx: 4, fill: col, opacity: i === 2 ? 0.95 : 0.55 }, c1);
        TX(c1, 96, y, r[0], { "font-size": 12, fill: C.ink });
        TX(c1, 208 + w, y, r[1] + "  (" + r[2] + ")", { "font-size": 12, fill: i === 2 ? C.teal : C.sub });
      });
      var c2 = S("g", { opacity: 0 }, g);
      TX(c2, 520, 140, "ImageNet top-1 (axis from 18%)", { "font-size": 12.5, fill: C.sub });
      S("path", { d: "M 520 150 L 520 380 L 900 380", stroke: C.line, "stroke-width": 1.4, fill: "none" }, c2);
      var im = [["Inception-ResNet-v2", 19.9, "299"], ["ResNet-200", 20.1, "320"], ["Attention-92", 19.5, "320"]];
      im.forEach(function (r, i) {
        var y = 200 + i * 58;
        var w = (r[1] - 18) * 42;
        var col = i === 2 ? C.teal : C.dim;
        S("rect", { x: 660, y: y - 18, width: w, height: 28, rx: 4, fill: col, opacity: i === 2 ? 0.95 : 0.55 }, c2);
        TX(c2, 524, y, r[0], { "font-size": 11.5, fill: C.ink });
        TX(c2, 668 + w, y, r[1] + "  (" + r[2] + ")", { "font-size": 12, fill: i === 2 ? C.teal : C.sub });
      });
      var chips = S("g", { opacity: 0 }, g);
      var lab = ["46% of ResNet-200 trunk depth", "69% of its forward FLOPs", "+0.6% top-1 vs ResNet-200"];
      lab.forEach(function (s, i) {
        var x0 = 60 + i * 290;
        S("rect", { x: x0, y: 402, width: 270, height: 34, rx: 8, fill: "#101820", stroke: C.teal, "stroke-width": 1.2 }, chips);
        TX(chips, x0 + 16, 424, s, { "font-size": 12, fill: C.teal });
      });
      var take = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 448, width: 840, height: 40, rx: 10, fill: "#101820", stroke: C.line, "stroke-width": 1.2 }, take);
      TX(take, 80, 474, "Attention-452: 3.90% CIFAR-10 / 20.45% CIFAR-100 with 8.6M params - attention earned its place in CNNs", { "font-size": 13, fill: C.ink });
      return { update: function (tt) {
        c1.setAttribute("opacity", cl01(tt * 3));
        c2.setAttribute("opacity", cl01(tt * 3 - 0.8));
        chips.setAttribute("opacity", cl01(tt * 3 - 1.6));
        take.setAttribute("opacity", cl01(tt * 3 - 2.0));
      } };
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
TX(svg, 40, 54, "Residual Attention Network", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Wang et al. - CVPR 2017 - a soft mask branch gates trunk features, made deep by attention residual learning", { "font-size": 15, fill: C.sub });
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
