/* prelu-iccv2015 — animated explainer: Delving Deep into Rectifiers (PReLU + MSRA init)
 * (He, Zhang, Ren, Sun — ICCV 2015, ICCV 2025 Helmholtz Prize).
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/brief-eccv2010.js.
 * Usage: <script src="assets/anim/prelu-iccv2015.js"></script>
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

  /* axis helper: x0,y0 = origin (y0 is the zero line, y grows upward on screen as -y) */
  function axes(g, x0, y0, w, h) {
    S("line", { x1: x0 - w, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: x0, y1: y0 - h, x2: x0, y2: y0 + h * 0.45, stroke: C.line, "stroke-width": 1.5 }, g);
  }

  /* ================= Scene 1 — ReLU discards the negative half ================= */
  step("ReLU keeps only the positive half of every signal. PReLU keeps the negative half too — scaled by a coefficient the network learns.",
    "He et al. — ICCV 2015 · Eq. 1: f(y) = max(0,y) + a·min(0,y)",
    function (g) {
      TX(g, 40, 124, "Half the signal, gone", { "font-size": 20, "font-weight": 800, fill: C.ink });

      /* left: ReLU */
      var gl = S("g", {}, g);
      axes(gl, 150, 300, 130, 105);
      S("line", { x1: 150, y1: 300, x2: 268, y2: 200, stroke: C.teal, "stroke-width": 3.5 }, gl);
      S("line", { x1: 150, y1: 300, x2: 40, y2: 300, stroke: C.grey, "stroke-width": 3.5 }, gl);
      var lost = S("polygon", { points: "40,300 150,300 150,384 40,384", fill: C.red, opacity: 0 }, gl);
      var lostTx = TX(gl, 46, 368, "negative part → 0", { "font-size": 14, fill: C.red, opacity: 0 });
      TX(gl, 150, 432, "ReLU", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(gl, 30, 176, "f(y) = max(0, y)", { "font-size": 15, fill: C.dim });

      /* right: PReLU */
      var gr = S("g", {}, g);
      axes(gr, 560, 300, 130, 105);
      S("line", { x1: 560, y1: 300, x2: 678, y2: 200, stroke: C.teal, "stroke-width": 3.5 }, gr);
      var ghost = S("line", { x1: 560, y1: 300, x2: 450, y2: 300, stroke: C.grey, "stroke-width": 2, "stroke-dasharray": "5 5" }, gr);
      var neg = S("line", { x1: 560, y1: 300, x2: 452, y2: 365, stroke: C.purple, "stroke-width": 3.5 }, gr);
      var aTx = TX(gr, 470, 396, "slope a — learned", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(gr, 560, 432, "PReLU", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(gr, 440, 176, "f(y) = max(0,y) + a·min(0,y)", { "font-size": 15, fill: C.dim });

      var eq = TX(g, 300, 470, "a = 0 → ReLU    ·    fixed a = 0.01 → Leaky ReLU    ·    learned a → PReLU", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        lost.setAttribute("opacity", 0.16 * sub(t, 0.25, 0.45));
        lostTx.setAttribute("opacity", sub(t, 0.3, 0.5));
        gr.setAttribute("opacity", sub(t, 0.45, 0.62));
        neg.setAttribute("opacity", sub(t, 0.55, 0.75));
        aTx.setAttribute("opacity", sub(t, 0.6, 0.8));
        eq.setAttribute("opacity", sub(t, 0.8, 0.95));
      } };
    });

  /* ================= Scene 2 — the slope is learned ================= */
  step("The slope gets its own gradient: backprop sums ∂E/∂f(y)·y over negative positions (Eq. 3), momentum-updated with NO weight decay.",
    "§2 PReLU — Eqs. 2–4 · init a = 0.25 · ≤ 1 param per channel",
    function (g) {
      TX(g, 40, 124, "One extra parameter, trained by backprop", { "font-size": 20, "font-weight": 800, fill: C.ink });

      /* left: slope animates from 0 up */
      var gl = S("g", {}, g);
      axes(gl, 170, 290, 140, 110);
      S("line", { x1: 170, y1: 290, x2: 296, y2: 186, stroke: C.teal, "stroke-width": 3.5 }, gl);
      var neg = S("line", { x1: 170, y1: 290, x2: 52, y2: 290, stroke: C.purple, "stroke-width": 3.5 }, gl);
      var aTx = TX(gl, 40, 356, "a = 0  (= ReLU)", { "font-size": 17, "font-weight": 700, fill: C.purple });
      TX(gl, 30, 160, "f(y) = max(0,y) + a·min(0,y)", { "font-size": 14, fill: C.dim });

      /* right: equations + chips */
      TX(g, 380, 170, "∂E/∂aᵢ  =  Σᵢ  ∂E/∂f(yᵢ) · ∂f(yᵢ)/∂aᵢ      (Eq. 2)", { "font-size": 16, fill: C.ink });
      TX(g, 380, 202, "∂f(yᵢ)/∂aᵢ  =  0 if yᵢ>0,  yᵢ if yᵢ≤0      (Eq. 3)", { "font-size": 16, fill: C.ink });
      TX(g, 380, 234, "Δaᵢ := μ·Δaᵢ + ε·∂E/∂aᵢ      (Eq. 4,  μ = 0.9)", { "font-size": 16, fill: C.ink });

      var chips = [
        { x: 380, y: 280, w: 260, t: "no weight decay on a — else a → 0", c: C.red },
        { x: 655, y: 280, w: 265, t: "≤ 1 param/channel (13 extra total)", c: C.teal },
        { x: 380, y: 332, w: 300, t: "conv1: 0.681 shared / 0.596 per-ch", c: C.orange },
        { x: 695, y: 332, w: 225, t: "deeper convs → smaller a", c: C.blue }
      ];
      var chipEls = chips.map(function (ch) {
        var r = S("rect", { x: ch.x, y: ch.y, width: ch.w, height: 38, rx: 8, fill: "none", stroke: ch.c, "stroke-width": 1.5 }, g);
        var tx = TX(g, ch.x + 12, ch.y + 25, ch.t, { "font-size": 14, fill: C.ink });
        return [r, tx];
      });
      TX(g, 40, 442, "Gabor-like conv1 filters respect both polarities (Table 1) — negative halves matter early on.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        var a = lerp(0, 0.68, sub(t, 0.15, 0.6));
        neg.setAttribute("x2", 170 - 118 * Math.cos(0)); /* keep horizontal anchor */
        var dy = 118 * 0.68 * (a / 0.68) * 0.55;
        neg.setAttribute("y2", 290 + dy);
        neg.setAttribute("x2", 52);
        aTx.textContent = a < 0.02 ? "a = 0  (= ReLU)" : "a = " + a.toFixed(2) + (a > 0.6 ? "  (conv1, Table 1)" : "");
        for (var i = 0; i < chipEls.length; i++) {
          var o = sub(t, 0.45 + 0.1 * i, 0.6 + 0.1 * i);
          chipEls[i][0].setAttribute("opacity", o);
          chipEls[i][1].setAttribute("opacity", o);
        }
      } };
    });

  /* ================= Scene 3 — rectifier-aware init ================= */
  step("ReLU halves the variance at every layer (½ factor). Initialise with std √(2/n) to cancel it; Xavier's √(1/n) leaves each factor at ½.",
    "§3 Eqs. 8–10: Var[yˡ] = ½·nˡ·Var[wˡ]·Var[yˡ⁻¹], condition ½·nˡ·Var[wˡ] = 1",
    function (g) {
      TX(g, 40, 124, "Initialise so the signal survives every layer", { "font-size": 20, "font-weight": 800, fill: C.ink });
      TX(g, 40, 160, "Var[yˡ]  =  ½ · nˡ · Var[wˡ] · Var[yˡ⁻¹]        set  ½·nˡ·Var[wˡ] = 1  →  std = √(2/nˡ)", { "font-size": 16, fill: C.ink });

      function row(y, label, color, vals) {
        TX(g, 40, y + 26, label, { "font-size": 15, "font-weight": 700, fill: color });
        var els = [];
        for (var i = 0; i < 5; i++) {
          var x = 250 + i * 135;
          var r = S("rect", { x: x, y: y, width: 110, height: 44, rx: 8, fill: "none", stroke: color, "stroke-width": 1.5 }, g);
          var tx = TX(g, x + 55, y + 28, vals[i], { "font-size": 16, "font-weight": 700, fill: color, "text-anchor": "middle" });
          els.push([r, tx]);
          if (i < 4) TX(g, x + 116, y + 28, "→", { "font-size": 16, fill: C.dim });
        }
        return els;
      }
      var rowA = row(200, "ours: std √(2/n)", C.teal, ["1.00", "1.00", "1.00", "1.00", "1.00"]);
      var rowB = row(290, "Xavier: std √(1/n)", C.red, ["1.00", "0.50", "0.25", "0.13", "0.06"]);
      TX(g, 250, 366, "variance after each ReLU layer — Xavier ignores the ½ factor: 2ᵏ-fold loss after k layers", { "font-size": 14, fill: C.dim });
      TX(g, 40, 412, "Xavier std = our std ÷ (√2)ᴸ.   For PReLU the condition becomes  1/(2(1+a²))·nˡ·Var[wˡ] = 1  (Eq. 15).", { "font-size": 16, fill: C.ink });
      TX(g, 40, 448, "Backward pass mirrors it: std = √(2/n̂ˡ) with n̂ˡ = kˡ²·dˡ from the NEXT layer (Eqs. 11–14) — either condition alone suffices.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        for (var i = 0; i < 5; i++) {
          var o = sub(t, 0.1 + 0.09 * i, 0.22 + 0.09 * i);
          rowA[i][0].setAttribute("opacity", o); rowA[i][1].setAttribute("opacity", o);
          var o2 = sub(t, 0.45 + 0.1 * i, 0.57 + 0.1 * i);
          rowB[i][0].setAttribute("opacity", o2); rowB[i][1].setAttribute("opacity", o2);
          rowB[i][1].setAttribute("fill", i >= 2 ? C.red : C.sub);
        }
      } };
    });
  /* ================= Scene 4 — 30 layers: Xavier stalls ================= */
  step("The decisive test: on a 30-layer ReLU net, the derived init converges while Xavier completely stalls — its gradients are all diminishing.",
    "§3, Figs. 2–3 · 22-layer: both converge, ours earlier · 30-layer: Xavier never converges",
    function (g) {
      TX(g, 40, 124, "Depth is where initialization decides everything", { "font-size": 20, "font-weight": 800, fill: C.ink });

      /* convergence plot */
      var x0 = 120, y0 = 420, w = 420, h = 260;
      S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0 - h, x2: x0, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x0 + w - 8, y0 + 26, "epochs →", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      TX(g, 60, y0 - h + 8, "top-1 err", { "font-size": 14, fill: C.dim });

      function curvePath(fn) {
        var d = "";
        for (var i = 0; i <= 60; i++) {
          var u = i / 60;
          d += (i ? " L " : "M ") + (x0 + u * w).toFixed(1) + " " + (y0 - fn(u) * h).toFixed(1);
        }
        return d;
      }
      var pOurs = S("path", { d: curvePath(function (u) { return 0.95 - 0.75 * (1 - Math.exp(-6 * u)); }), fill: "none", stroke: C.teal, "stroke-width": 3.5, "stroke-dasharray": 700, "stroke-dashoffset": 700 }, g);
      var pXav = S("path", { d: curvePath(function (u) { return 0.95 - 0.06 * u; }), fill: "none", stroke: C.red, "stroke-width": 3.5, "stroke-dasharray": 700, "stroke-dashoffset": 700 }, g);
      var legO = TX(g, x0 + 16, y0 - 44, "ours  √(2/n)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var legX = TX(g, x0 + 16, y0 - 20, "Xavier √(1/n)", { "font-size": 16, "font-weight": 700, fill: C.red });
      var stallTx = TX(g, x0 + 170, y0 - 160, "stalls — gradients diminishing", { "font-size": 14, fill: C.red });

      TX(g, 600, 170, "22-layer net (model B)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 600, 198, "Both inits converge; ours starts reducing", { "font-size": 15, fill: C.sub });
      TX(g, 600, 220, "error earlier (Fig. 2).", { "font-size": 15, fill: C.sub });
      TX(g, 600, 270, "30-layer net", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 600, 298, "Xavier never converges, even with more", { "font-size": 15, fill: C.sub });
      TX(g, 600, 320, "epochs (Fig. 3). Ours trains from scratch.", { "font-size": 15, fill: C.sub });
      TX(g, 600, 380, "Same activation (ReLU) in both curves —", { "font-size": 15, fill: C.dim });
      TX(g, 600, 402, "the only variable is initialization.", { "font-size": 15, fill: C.dim });

      return { update: function (t) {
        pOurs.setAttribute("stroke-dashoffset", 700 * (1 - sub(t, 0.1, 0.65)));
        pXav.setAttribute("stroke-dashoffset", 700 * (1 - sub(t, 0.1, 0.65)));
        legO.setAttribute("opacity", sub(t, 0.3, 0.45));
        legX.setAttribute("opacity", sub(t, 0.35, 0.5));
        stallTx.setAttribute("opacity", sub(t, 0.7, 0.9));
      } };
    });

  /* ================= Scene 5 — the from-scratch recipe ================= */
  step("No pre-training, no auxiliary classifiers: scale jitter from epoch 0, ~80 epochs, then dense multi-view testing with SPP and a 6-model ensemble.",
    "§4 Architectures & training — models A/B/C · SPP {7,3,2,1} = 63 bins",
    function (g) {
      TX(g, 40, 124, "The recipe that trained it", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var chips = [
        "weights: std √(2/nˡ) from scratch · a = 0.25",
        "scale jitter [256,512] from epoch 0 · flip · colour",
        "batch 128 · lr 1e-2 → 1e-3 → 1e-4 · ~80 epochs",
        "momentum 0.9 · wd 5e-4 · dropout 50% on first fc",
        "conv layers data-parallel: 3.8× on 4 GPUs, 6.0× on 8"
      ];
      for (var i = 0; i < chips.length; i++) {
        var y = 160 + i * 58;
        S("rect", { x: 40, y: y, width: 430, height: 44, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, 56, y + 28, chips[i], { "font-size": 15, fill: C.ink });
      }

      /* right: feature map + SPP windows */
      var fx = 560, fy = 170, fw = 300, fh = 200;
      S("rect", { x: fx, y: fy, width: fw, height: fh, rx: 6, fill: C.grey, opacity: 0.5 }, g);
      TX(g, fx + fw / 2, fy - 12, "last conv feature map (whole image)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var wins = [
        { x: fx + 10, y: fy + 10, w: 130, h: 130, c: C.teal },
        { x: fx + 150, y: fy + 55, w: 80, h: 80, c: C.orange },
        { x: fx + 60, y: fy + 120, w: 55, h: 55, c: C.blue }
      ];
      var winEls = wins.map(function (wn, i) {
        var r = S("rect", { x: wn.x, y: wn.y, width: wn.w, height: wn.h, fill: "none", stroke: wn.c, "stroke-width": 3, opacity: 0 }, g);
        var t;
        if (i === 0) t = TX(g, wn.x + 14, wn.y + 30, "SPP → 49 bins", { "font-size": 13, fill: wn.c, opacity: 0 });
        else if (i === 1) t = TX(g, wn.x + wn.w + 8, wn.y + wn.h / 2 + 5, "SPP → 9 bins", { "font-size": 13, fill: wn.c, opacity: 0 });
        else t = TX(g, wn.x + wn.w + 8, wn.y + wn.h / 2 + 5, "SPP → 1 bin", { "font-size": 13, fill: wn.c, opacity: 0 });
        return [r, t];
      });
      TX(g, 560, 414, "Test: SPP {7,3,2,1} = 63 bins over 14×14 windows,", { "font-size": 14, fill: C.sub });
      TX(g, 560, 438, "views · 5 scales · flips averaged: ~1% top-5 gain.", { "font-size": 14, fill: C.sub });

      return { update: function (t) {
        for (var i = 0; i < winEls.length; i++) {
          var o = sub(t, 0.35 + 0.15 * i, 0.5 + 0.15 * i);
          winEls[i][0].setAttribute("opacity", o);
          winEls[i][1].setAttribute("opacity", o);
        }
      } };
    });

  /* ================= Scene 6 — headline: 4.94% ================= */
  step("ILSVRC 2015 test set: the 6-model PReLU ensemble reaches 4.94% top-5 error — the first result to surpass the 5.1% human-level estimate.",
    "§6, Table 7 · human 5.1% (Russakovsky et al.) · ICCV 2025 Helmholtz Prize",
    function (g) {
      TX(g, 40, 124, "Past the human line", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var base = 440, maxH = 290, scale = maxH / 9;   /* 9% full height */
      var bars = [
        { l: "MSRA SPP '14", v: 8.06, c: C.grey },
        { l: "VGG '14", v: 7.32, c: C.grey },
        { l: "GoogLeNet '14", v: 6.66, c: C.grey },
        { l: "Baidu", v: 5.98, c: C.grey },
        { l: "MSRA PReLU", v: 4.94, c: C.teal }
      ];
      S("line", { x1: 80, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var barEls = [], valEls = [];
      for (var i = 0; i < bars.length; i++) {
        var x = 110 + i * 160, bw = 110;
        var h = bars[i].v * scale;
        var r = S("rect", { x: x, y: base - h, width: bw, height: h, rx: 4, fill: bars[i].c, opacity: 0.9 }, g);
        var inside = (i === bars.length - 1);
        var v = TX(g, x + bw / 2, inside ? base - h + 32 : base - h - 12, bars[i].v.toFixed(2) + "%",
          { "font-size": 17, "font-weight": 800, fill: inside ? "#04231c" : bars[i].c, "text-anchor": "middle" });
        TX(g, x + bw / 2, base + 26, bars[i].l, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        barEls.push([r, h]); valEls.push(v);
      }
      /* human line at 5.1% */
      var hy = base - 5.1 * scale;
      var hline = S("line", { x1: 80, y1: hy, x2: 920, y2: hy, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "8 6" }, g);
      var htx = TX(g, 916, hy - 10, "human-level 5.1%", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "end" });
      var note = TX(g, 80, 486, "113 classes at 0% top-5 · 824 of 1000 classes improved vs the team's 8.06% ILSVRC 2014 entry (Tables 6–7).", { "font-size": 14, fill: C.dim });

      return { update: function (t) {
        for (var i = 0; i < barEls.length; i++) {
          var o = sub(t, 0.08 + 0.09 * i, 0.2 + 0.09 * i);
          barEls[i][0].setAttribute("opacity", o);
          valEls[i].setAttribute("opacity", o);
        }
        var ho = sub(t, 0.62, 0.78);
        hline.setAttribute("opacity", ho);
        htx.setAttribute("opacity", ho);
        note.setAttribute("opacity", sub(t, 0.8, 0.95));
      } };
    });

  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PReLU & Kaiming init — deep nets from scratch", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "He et al. — ICCV 2015 · Helmholtz Prize 2025 · learn the negative slope, init for the rectifier", { "font-size": 17, fill: C.sub });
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
