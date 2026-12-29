/* xnornet-eccv2016.js - step-by-step animation.
 * Paper: "XNOR-Net: ImageNet Classification Using Binary Convolutional
 * Neural Networks" (Rastegari, Ordonez, Redmon, Farhadi)
 * arXiv:1603.05279. ECCV 2016.
 * Binarize weights AND activations; learned scaling factors alpha/beta keep
 * accuracy; convolution becomes XNOR + popcount rescaled by alpha*beta.
 * Usage: PaperAnim.mount(document.getElementById('anim'))
 * Snapshots: ?step=N (1-based) on the anim-test harness.
 * Engine (S/TX/CARD/BAR/ARR/ph/step) shared with the paper animations.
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function op(el, v) { el.setAttribute("opacity", v.toFixed(3)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: the cost problem ---- */
  step(
    "Step 1: AlexNet as-is is expensive - 61M float parameters (249 MB) and 1.5 billion operations per image. Fine on a GPU, painful on a CPU or a phone. The paper asks: can the weights be just 1 bit?",
    "Step 1 of 6 - the cost problem: 249 MB of weights, 1.5B ops per image",
    function (g) {
      var cards = [
        { x: 60, big: "61M", lab: "parameters", col: C.blue },
        { x: 350, big: "249 MB", lab: "weights (float32)", col: C.orange },
        { x: 640, big: "1.5B", lab: "ops per image", col: C.red }
      ];
      var gs = [];
      cards.forEach(function (cd) {
        var cg = S("g", {}, g);
        CARD(cg, cd.x, 120, 260, 110, cd.col);
        TX(cg, cd.x + 130, 178, cd.big, { "font-size": 38, "font-weight": 800, fill: cd.col, "text-anchor": "middle" });
        TX(cg, cd.x + 130, 210, cd.lab, { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
        gs.push(cg);
      });
      TX(g, 60, 292, "Storage per weight:", { "font-size": 17, fill: C.ink });
      TX(g, 60, 330, "float32", { "font-size": 15, fill: C.sub });
      var b32 = BAR(g, 170, 316, 540, 20, C.orange);
      var t32 = TX(g, 725, 331, "32 bits", { "font-size": 15, fill: C.orange });
      TX(g, 60, 372, "binary", { "font-size": 15, fill: C.sub });
      var b1 = BAR(g, 170, 358, 540, 20, C.teal);
      var t1 = TX(g, 200, 373, "1 bit   (32x less memory)", { "font-size": 15, fill: C.teal });
      var note = TX(g, 60, 432, "First work to evaluate binarized networks on full ImageNet (1.2M images, 1000 classes).", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) op(gs[i], ph(t, i * 0.12, i * 0.12 + 0.2));
          b32.set(ph(t, 0.4, 0.58));
          op(t32, ph(t, 0.55, 0.62));
          b1.set(ph(t, 0.62, 0.74));
          op(t1, ph(t, 0.72, 0.8));
          op(note, ph(t, 0.8, 0.9));
        }
      };
    }
  );

  /* ---- Scene 2: BWN - binarize weights only ---- */
  step(
    "Step 2: Binary Weight Network (BWN) keeps float activations but replaces weights with their sign: B = sign(W). Every multiply becomes an add or subtract, and one learned scale alpha = mean(|W|) restores the lost magnitude.",
    "Step 2 of 6 - BWN: weights -> sign(W), one scale alpha per layer; ~32x smaller",
    function (g) {
      var wv = ["0.8", "-0.4", "0.2", "1.0"];
      var bv = ["+1", "-1", "+1", "+1"];
      CARD(g, 70, 116, 380, 116, C.blue);
      TX(g, 90, 146, "W  (float32)", { "font-size": 16, fill: C.blue });
      CARD(g, 510, 116, 380, 116, C.teal);
      TX(g, 530, 146, "B = sign(W)   (1 bit)", { "font-size": 16, fill: C.teal });
      var wGs = [], bGs = [];
      for (var i = 0; i < 4; i++) {
        var wg = S("g", {}, g);
        CARD(wg, 92 + i * 86, 160, 72, 44, C.grey);
        TX(wg, 128 + i * 86, 189, wv[i], { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        wGs.push(wg);
        var bg = S("g", {}, g);
        CARD(bg, 532 + i * 86, 160, 72, 44, C.grey);
        TX(bg, 568 + i * 86, 189, bv[i], { "font-size": 19, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        bGs.push(bg);
      }
      var ar1 = ARR(g, 455, 174, 500, 174, C.sub);
      var aTx = TX(g, 70, 286, "alpha = (1/n) ||W||_1  =  (0.8 + 0.4 + 0.2 + 1.0) / 4  =  0.6", { "font-size": 17, fill: C.ink });
      var aTx2 = TX(g, 70, 314, "one learned scale per layer - it turns out to be the key ingredient", { "font-size": 15, fill: C.dim });
      var conv = TX(g, 70, 368, "Conv becomes  I (x) B :  each term is just +x_i or -x_i  -  no multiplies.", { "font-size": 17, fill: C.ink });
      var lim = TX(g, 70, 400, "But activations stay float, and sign() throws away magnitude: coarse match.", { "font-size": 15, fill: C.orange });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            op(wGs[i], ph(t, i * 0.08, i * 0.08 + 0.14));
            op(bGs[i], ph(t, 0.3 + i * 0.08, 0.3 + i * 0.08 + 0.14));
          }
          op(ar1, ph(t, 0.34, 0.42));
          op(aTx, ph(t, 0.48, 0.6));
          op(aTx2, ph(t, 0.6, 0.68));
          op(conv, ph(t, 0.72, 0.82));
          op(lim, ph(t, 0.84, 0.92));
        }
      };
    }
  );

  /* ---- Scene 3: XNOR-Net - binarize activations too ---- */
  step(
    "Step 3: XNOR-Net binarizes the input as well: H = sign(I) with its own scale beta. Now I*W is one XNOR + popcount - matches minus mismatches - rescaled by alpha*beta. Toy check: 0.6*1.0*2 = 1.2, exactly the float dot product.",
    "Step 3 of 6 - XNOR + popcount: 1-bit weights AND 1-bit activations",
    function (g) {
      var bv = ["+1", "-1", "+1", "+1"];
      var xv = ["1.0", "-2.0", "0.5", "-0.5"];
      var hv = ["+1", "-1", "+1", "-1"];
      var xnor = ["1", "1", "1", "0"];
      function row(y, lab, col, vals, isXnor) {
        TX(g, 70, y + 30, lab, { "font-size": 16, fill: col });
        var cells = [];
        for (var i = 0; i < 4; i++) {
          var cg = S("g", {}, g);
          CARD(cg, 250 + i * 90, y, 74, 42, isXnor && vals[i] === "0" ? C.red : C.grey);
          TX(cg, 287 + i * 90, y + 28, vals[i], { "font-size": 18, "font-weight": 700, fill: isXnor && vals[i] === "0" ? C.red : C.ink, "text-anchor": "middle" });
          cells.push(cg);
        }
        return cells;
      }
      var rB = row(112, "B = sign(W)", C.teal, bv, false);
      var rH = row(196, "H = sign(I)", C.blue, hv, false);
      TX(g, 620, 224, "beta = mean(|I|) = 4.0/4 = 1.0", { "font-size": 14, fill: C.dim });
      var rX = row(280, "XNOR(B,H)", C.purple, xnor, true);
      var p1 = TX(g, 70, 356, "matches = 3,  mismatches = 1   ->   popcount = n - 2*1 = 4 - 2 = 2", { "font-size": 17, fill: C.ink });
      var p2 = TX(g, 70, 388, "I*W  ~=  alpha * beta * 2  =  0.6 * 1.0 * 2  =  1.2   =  float dot product (exact!)", { "font-size": 17, fill: C.teal });
      var p3 = TX(g, 70, 424, "XNOR + popcount replaces 3x3x3x3 = 81 multiplies with bitwise ops.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var i;
          for (i = 0; i < 4; i++) op(rB[i], ph(t, i * 0.07, i * 0.07 + 0.12));
          for (i = 0; i < 4; i++) op(rH[i], ph(t, 0.3 + i * 0.07, 0.3 + i * 0.07 + 0.12));
          for (i = 0; i < 4; i++) op(rX[i], ph(t, 0.58 + i * 0.06, 0.58 + i * 0.06 + 0.1));
          op(p1, ph(t, 0.76, 0.84));
          op(p2, ph(t, 0.84, 0.92));
          op(p3, ph(t, 0.9, 0.97));
        }
      };
    }
  );

  /* ---- Scene 4: the speedup formula ---- */
  step(
    "Step 4: Why it is fast. A c-channel 3x3 layer does c*N_W multiplies normally, but c*N_W/64 XNOR-word ops when binary - theoretical speedup S = 64*c*N_W / (c*N_W + 64). Deep layers (c=256) reach 62.27x; measured 58x on a CPU.",
    "Step 4 of 6 - S = 64*c*N_W / (c*N_W + 64),  N_W = 9 for a 3x3 kernel",
    function (g) {
      TX(g, 70, 128, "S(c) = 64 * c * N_W / (c * N_W + 64)      with N_W = 3x3 = 9", { "font-size": 18, fill: C.ink });
      var rows = [
        { y: 180, lab: "deep layer, c = 256", v: 62.27, txt: "62.27x", col: C.teal, w: 560 * 62.27 / 70 },
        { y: 240, lab: "measured on CPU", v: 58, txt: "58x", col: C.blue, w: 560 * 58 / 70 },
        { y: 300, lab: "first layer, c = 3", v: 18.99, txt: "~19x", col: C.orange, w: 560 * 18.99 / 70 }
      ];
      var bars = [];
      rows.forEach(function (r) {
        TX(g, 70, r.y + 21, r.lab, { "font-size": 15, fill: C.sub });
        var bar = BAR(g, 300, r.y, 560, 26, r.col);
        var vt = TX(g, 0, r.y + 19, r.txt, { "font-size": 16, "font-weight": 700, fill: r.col });
        bars.push({ bar: bar, vt: vt, r: r });
      });
      var n1 = TX(g, 70, 388, "Few channels -> the +64 word-op overhead dominates, so the first and last layers stay full precision.", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, 70, 418, "Binary layers also cut memory ~32x and cut energy - the win is not only speed.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var j = 0; j < bars.length; j++) {
            var b = bars[j];
            var f = ph(t, 0.15 + j * 0.16, 0.15 + j * 0.16 + 0.24);
            b.bar.set(f * b.r.w / 560);
            b.vt.setAttribute("x", (300 + f * b.r.w + 10).toFixed(1));
            op(b.vt, f);
          }
          op(n1, ph(t, 0.68, 0.78));
          op(n2, ph(t, 0.8, 0.9));
        }
      };
    }
  );

  /* ---- Scene 5: what keeps the accuracy ---- */
  step(
    "Step 5: What makes binary work? Learned scaling. alpha (weights) matters far more than beta (inputs); dropping beta costs only a small margin. AlexNet top-1: XNOR-Net 44.2 vs BinaryConnect 35.4 and BNN 27.9 - the paper reports ~17% over both in every epoch.",
    "Step 5 of 6 - ablation: learned alpha >> fixed beta; +8.8 pts over BinaryConnect, +16.3 over BNN",
    function (g) {
      var rows = [
        { lab: "XNOR-Net (alpha + beta)", v: 44.2, col: C.teal },
        { lab: "BinaryConnect (BC)", v: 35.4, col: C.orange },
        { lab: "BNN", v: 27.9, col: C.red }
      ];
      TX(g, 70, 128, "AlexNet top-1 accuracy, ImageNet val (%)", { "font-size": 17, fill: C.ink });
      var bars = [];
      rows.forEach(function (r, i) {
        var y = 160 + i * 54;
        TX(g, 70, y + 21, r.lab, { "font-size": 15, fill: C.sub });
        var bar = BAR(g, 340, y, 420, 26, r.col);
        var vt = TX(g, 0, y + 19, r.v.toFixed(1), { "font-size": 16, "font-weight": 700, fill: r.col });
        bars.push({ bar: bar, vt: vt, w: 420 * r.v / 50 });
      });
      var n1 = TX(g, 70, 350, "alpha (learned weight scale) is much more effective than beta (fixed input scale).", { "font-size": 16, fill: C.ink });
      var n2 = TX(g, 70, 380, "Removing beta: small drop. Binary gradients via max-|g| scaling: only -1.4% top-1.", { "font-size": 15, fill: C.sub });
      var n3 = TX(g, 70, 410, "Block order matters: BinActiv -> BinConv -> Pool -> AvgPool beats the naive order.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var j = 0; j < bars.length; j++) {
            var b = bars[j];
            var f = ph(t, 0.12 + j * 0.14, 0.12 + j * 0.14 + 0.22);
            b.bar.set(f * b.w / 420);
            b.vt.setAttribute("x", (340 + f * b.w + 10).toFixed(1));
            op(b.vt, f);
          }
          op(n1, ph(t, 0.6, 0.7));
          op(n2, ph(t, 0.72, 0.82));
          op(n3, ph(t, 0.84, 0.93));
        }
      };
    }
  );

  /* ---- Scene 6: headline result (Table 1) ---- */
  step(
    "Step 6: The headline (Table 1, AlexNet top-1 on ImageNet). BWN with one scalar alpha actually matches full precision (56.8 vs 56.6). Fully binary XNOR-Net lands at 44.2 - far above naive binarization - with 58x faster CPU convolution and ~32x less memory.",
    "Step 6 of 6 - AlexNet top-1: FP 56.6 | BWN 56.8 | XNOR-Net 44.2 | BC 35.4 | BNN 27.9",
    function (g) {
      var rows = [
        { lab: "BWN  (binary weights)", v: 56.8, col: C.teal },
        { lab: "FP   (full precision)", v: 56.6, col: C.grey },
        { lab: "XNOR-Net  (1b w + 1b I)", v: 44.2, col: C.blue },
        { lab: "BinaryConnect", v: 35.4, col: C.orange },
        { lab: "BNN", v: 27.9, col: C.red }
      ];
      var bars = [];
      rows.forEach(function (r, i) {
        var y = 118 + i * 52;
        TX(g, 70, y + 21, r.lab, { "font-size": 16, fill: C.sub });
        var bar = BAR(g, 360, y, 460, 26, r.col);
        var vt = TX(g, 0, y + 19, r.v.toFixed(1), { "font-size": 16, "font-weight": 700, fill: r.col });
        bars.push({ bar: bar, vt: vt, w: 460 * r.v / 60 });
      });
      var head = TX(g, 70, 420, "58x faster CPU convolution  ·  ~32x less memory", { "font-size": 20, "font-weight": 800, fill: C.teal });
      var sub = TX(g, 70, 452, "Same recipe on ResNet-18 (Table 2): FP 69.3 -> XNOR-Net 51.2 top-1 - binarization is not AlexNet-only.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var j = 0; j < bars.length; j++) {
            var b = bars[j];
            var f = ph(t, 0.08 + j * 0.11, 0.08 + j * 0.11 + 0.18);
            b.bar.set(f * b.w / 460);
            b.vt.setAttribute("x", (360 + f * b.w + 10).toFixed(1));
            op(b.vt, f);
          }
          op(head, ph(t, 0.66, 0.78));
          op(sub, ph(t, 0.8, 0.9));
        }
      };
    }
  );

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
    TX(svg, 40, 54, "XNOR-Net: binary convolutions on ImageNet", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Binarize weights and activations; scaling factors alpha and beta keep the accuracy.", { "font-size": 17, fill: C.sub });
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