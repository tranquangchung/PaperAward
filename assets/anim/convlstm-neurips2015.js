(function () {
  "use strict";
  var C = {bg:"#0e1217", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0", purple:"#c084fc"};
  var DUR = 2600, HOLD = 500;
  var NS = "http://www.w3.org/2000/svg";
  function S(p, tag, a) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function TX(p, x, y, txt, sz, fill, wt, an) { var e = S(p, "text", {x:x, y:y, "font-size":sz, fill:fill, "font-weight":wt || 400, "text-anchor":an || "start", "font-family":"system-ui,sans-serif"}); e.textContent = txt; return e; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function fade(t) { return clamp(t, 0, 1); }
  function box(g, x, y, w, h, fill, stroke, rx) { return S(g, "rect", {x:x, y:y, width:w, height:h, fill:fill, stroke:stroke || "none", "stroke-width":stroke ? 1.5 : 0, rx:rx || 6}); }
  function arrow(g, x1, y1, x2, y2, col) { S(g, "line", {x1:x1, y1:y1, x2:x2, y2:y2, stroke:col || C.line, "stroke-width":2}); var a = Math.atan2(y2 - y1, x2 - x1); var s = 8; S(g, "polygon", {points: (x2) + "," + (y2) + " " + (x2 - s * Math.cos(a - 0.4)) + "," + (y2 - s * Math.sin(a - 0.4)) + " " + (x2 - s * Math.cos(a + 0.4)) + "," + (y2 - s * Math.sin(a + 0.4)), fill: col || C.line}); }

  var SCENES = [
    {title: "Why convolution? Frames are not words", sub: "Flattening a frame into a vector explodes parameters; a shared 5x5 filter does not.", draw: draw0},
    {title: "The cell, convolved", sub: "Every matrix product of the LSTM becomes a convolution; gates act on 3D tensors.", draw: draw1},
    {title: "Encoding-forecasting structure", sub: "The encoder compresses the past; the forecaster unfolds future frames from copied states.", draw: draw2},
    {title: "Unroll 15 future frames", sub: "Each prediction feeds back as input, autoregressively, one ConvLSTM step at a time.", draw: draw3},
    {title: "Radar nowcasting: ConvLSTM wins", sub: "15-minute forecasts over Hong Kong radar, five metrics, one clear winner.", draw: draw4}
  ];

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "font-family:system-ui,sans-serif;color:" + C.ink;
    var svg = S(null, "svg", {viewBox: "0 0 960 540", width: "100%", style: "background:" + C.bg + ";border-radius:12px;display:block"});
    root.appendChild(svg);
    var titleEl = TX(svg, 40, 54, "", 31, C.ink, 800);
    var subEl = TX(svg, 40, 84, "", 16, C.sub);
    var stage = S(svg, "g", {});
    S(svg, "line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1});
    TX(svg, 40, 522, "Convolutional LSTM — Shi et al., NIPS 2015 · arXiv 1506.04214", 13, C.dim);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;margin-top:8px";
    var bPrev = document.createElement("button"), bPlay = document.createElement("button"), bNext = document.createElement("button");
    bPrev.textContent = "Prev"; bPlay.textContent = "Pause"; bNext.textContent = "Next";
    [bPrev, bPlay, bNext].forEach(function (b) { b.style.cssText = "min-height:44px;padding:0 18px;border-radius:8px;border:1px solid " + C.line + ";background:#141a21;color:" + C.ink + ";font-size:15px;cursor:pointer"; });
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    root.appendChild(ctl);
    el.appendChild(root);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var qp = new URLSearchParams(location.search);
    var sp = parseInt(qp.get("step"), 10);
    if (!isNaN(sp) && sp >= 0 && sp < SCENES.length) { idx = sp; t = 1; playing = false; }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      while (stage.firstChild) stage.removeChild(stage.firstChild);
      var sc = SCENES[idx];
      titleEl.textContent = sc.title;
      subEl.textContent = sc.sub;
      sc.draw(stage, playing ? ease(clamp(t, 0, 1)) : clamp(t, 0, 1));
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function frame(ts) {
      raf = requestAnimationFrame(frame);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) { t += dt / DUR; if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % SCENES.length; } }
      render();
    }
    bPrev.onclick = function () { idx = (idx + SCENES.length - 1) % SCENES.length; t = 0; render(); };
    bNext.onclick = function () { idx = (idx + 1) % SCENES.length; t = 0; render(); };
    bPlay.onclick = function () { playing = !playing; last = 0; render(); };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); };
    render();
    raf = requestAnimationFrame(frame);
  }

  function draw0(g, t) {
    // Left: flatten + fully connected
    var gx = 90, gy = 150, cs = 15;
    TX(g, 240, 132, "FC-LSTM: flatten every frame", 17, C.ink, 700, "middle");
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) box(g, gx + c * cs, gy + r * cs, cs - 2, cs - 2, (r + c) % 3 === 0 ? C.blue : "#1c2530", "none", 2);
    var fx = fade((t - 0.2) * 3);
    if (fx > 0) { g.setAttribute("opacity", 1); arrow(g, gx + 8 * cs + 12, gy + 60, gx + 8 * cs + 60 * fx, gy + 60, C.dim); }
    if (t > 0.35) box(g, gx + 8 * cs + 62, gy + 44, 14, 32, C.red, "none", 2);
    if (t > 0.4) TX(g, gx + 8 * cs + 100, gy + 52, "1 x 16384 vector", 14, C.sub);
    if (t > 0.5) TX(g, gx + 8 * cs + 100, gy + 76, "142,667,776 params", 15, C.red, 700);
    if (t > 0.58) TX(g, gx + 8 * cs + 100, gy + 100, "Moving-MNIST CE 4832.49", 14, C.sub);
    // Right: convolution keeps patches
    var hx = 90, hy = 330;
    TX(g, 240, 312, "ConvLSTM: one 5x5 filter, shared everywhere", 17, C.ink, 700, "middle");
    for (var r2 = 0; r2 < 8; r2++) for (var c2 = 0; c2 < 8; c2++) box(g, hx + c2 * cs, hy + r2 * cs, cs - 2, cs - 2, (r2 + c2) % 3 === 0 ? C.teal : "#1c2530", "none", 2);
    var px = clamp(Math.floor(t * 4), 0, 3) * cs, py = clamp(Math.floor(t * 2), 0, 3) * cs;
    box(g, hx + px, hy + py, 5 * cs, 5 * cs, "none", C.orange, 3);
    if (t > 0.45) TX(g, hx + 8 * cs + 30, hy + 40, "7,585,296 params", 15, C.teal, 700);
    if (t > 0.55) TX(g, hx + 8 * cs + 30, hy + 64, "Moving-MNIST CE 3670.85 — 19x fewer", 14, C.sub);
    if (t > 0.65) TX(g, hx + 8 * cs + 30, hy + 88, "weights reused at all 10,000 locations", 14, C.dim);
    if (t > 0.7) TX(g, 620, 340, "Receptive field grows", 15, C.orange, 700);
    if (t > 0.75) TX(g, 620, 366, "per stacked layer: 5x5, 9x9, ...", 14, C.sub);
    if (t > 0.8) TX(g, 620, 392, "1x1 state kernels lose it (CE 4782.84)", 14, C.red);
  }

  function draw1(g, t) {
    // inputs
    box(g, 80, 180, 150, 54, "#16202b", C.blue, 8);
    TX(g, 155, 213, "X_t  (patch)", 17, C.blue, 700, "middle");
    box(g, 80, 300, 150, 54, "#16202b", C.teal, 8);
    TX(g, 155, 333, "H_t-1, C_t-1", 17, C.teal, 700, "middle");
    arrow(g, 230, 207, 330, 240, C.blue);
    arrow(g, 230, 327, 330, 300, C.teal);
    // cell body
    box(g, 330, 170, 300, 200, "#131a22", C.line, 10);
    TX(g, 480, 200, "ConvLSTM cell", 16, C.sub, 700, "middle");
    var l1 = fade(t * 4), l2 = fade((t - 0.25) * 4), l3 = fade((t - 0.5) * 4);
    if (l1 > 0) TX(g, 350, 236, "i_t = σ(W_xi ∗ X_t + W_hi ∗ H_t-1 + b_i)", 15, C.ink, 400).setAttribute("opacity", l1);
    if (l2 > 0) TX(g, 350, 268, "f_t, o_t = same form, ∗ = convolution", 15, C.sub).setAttribute("opacity", l2);
    if (l3 > 0) { TX(g, 350, 304, "C_t = f_t ∘ C_t-1 + i_t ∘ tanh(…)", 15, C.purple, 700).setAttribute("opacity", l3); TX(g, 350, 336, "H_t = o_t ∘ tanh(C_t)", 15, C.purple, 700).setAttribute("opacity", l3); }
    // outputs
    arrow(g, 630, 240, 740, 240, C.purple);
    arrow(g, 630, 300, 740, 300, C.purple);
    box(g, 740, 210, 140, 54, "#16202b", C.purple, 8);
    TX(g, 810, 243, "C_t", 17, C.purple, 700, "middle");
    box(g, 740, 270, 140, 54, "#16202b", C.purple, 8);
    TX(g, 810, 303, "H_t", 17, C.purple, 700, "middle");
    if (t > 0.7) {
      TX(g, 480, 420, "∗ convolution   ∘ element-wise (Hadamard) product", 15, C.orange, 700, "middle");
      TX(g, 480, 450, "X, H, C are 3D tensors: height x width x channels", 14, C.sub, 400, "middle");
      TX(g, 480, 474, "kernel sizes control how far information travels per step", 14, C.dim, 400, "middle");
    }
  }

  function draw2(g, t) {
    // observed frames
    for (var i = 0; i < 10; i++) box(g, 60 + i * 22, 180, 18, 18, C.blue, "none", 3);
    TX(g, 170, 158, "observed frames X_t-J+1 … t (patchified)", 14, C.sub, 400, "middle");
    box(g, 60, 220, 216, 60, "#131a22", C.blue, 8);
    TX(g, 168, 256, "Encoder ConvLSTM stack", 15, C.blue, 700, "middle");
    arrow(g, 168, 205, 168, 220, C.blue);
    // state copy
    var cp = fade((t - 0.3) * 3);
    if (cp > 0) { arrow(g, 280, 250, 280 + 120 * cp, 250, C.orange); }
    if (t > 0.4) TX(g, 340, 236, "copy states", 13, C.orange, 700, "middle");
    // forecaster
    box(g, 400, 220, 260, 60, "#131a22", C.teal, 8);
    TX(g, 530, 256, "Forecaster ConvLSTM stack", 15, C.teal, 700, "middle");
    for (var k = 0; k < 15; k++) box(g, 400 + k * 17, 180, 14, 14, k < 3 ? C.teal : "#1c2530", k < 3 ? "none" : C.dim, 3);
    TX(g, 527, 158, "future frames X_t+1 … t+15 (predicted)", 14, C.sub, 400, "middle");
    arrow(g, 660, 250, 720, 250, C.teal);
    box(g, 720, 220, 100, 60, "#131a22", C.purple, 8);
    TX(g, 770, 248, "1x1 conv", 14, C.purple, 700, "middle");
    TX(g, 770, 268, "+ nonlinearity", 11, C.dim, 400, "middle");
    arrow(g, 820, 250, 860, 250, C.purple);
    box(g, 860, 225, 60, 50, C.teal, "none", 6);
    TX(g, 890, 300, "frame", 13, C.sub, 400, "middle");
    if (t > 0.6) {
      TX(g, 480, 380, "All forecasting states are concatenated and mapped by a 1x1 convolution", 15, C.ink, 400, "middle");
      TX(g, 480, 410, "to one predicted patch; tiling patches reconstructs the full frame.", 14, C.sub, 400, "middle");
      TX(g, 480, 445, "Radar model: 2 layers x 64 hidden units, 3x3 kernels, patch size 2", 14, C.dim, 400, "middle");
    }
  }

  function draw3(g, t) {
    var y = 200, w = 70, gap = 52;
    var shown = 1 + Math.floor(clamp(t * 1.2, 0, 0.999) * 6);
    for (var i = 0; i < 6; i++) {
      var x = 70 + i * (w + gap);
      var on = i < shown;
      box(g, x, y, w, 54, on ? "#16202b" : "#131a22", on ? C.teal : C.line, 8);
      TX(g, x + w / 2, y + 33, "t+" + (i + 1), 15, on ? C.teal : C.dim, 700, "middle");
      if (i < 5) arrow(g, x + w, y + 27, x + w + gap - 4, y + 27, on ? C.teal : C.line);
    }
    // feedback loop
    var fb = fade((t - 0.2) * 3);
    if (fb > 0) {
      var x1 = 70 + w / 2, x2 = 70 + (shown - 1) * (w + gap) + w / 2;
      S(g, "path", {d: "M " + x2 + " " + (y + 54) + " C " + x2 + " " + (y + 130) + ", " + x1 + " " + (y + 130) + ", " + x1 + " " + (y + 60), fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: fb});
      TX(g, (x1 + x2) / 2, y + 128, "predicted patch becomes the next input", 14, C.orange, 700, "middle");
    }
    // head
    arrow(g, 70 + 5 * (w + gap) + w, y + 27, 850, y + 27, C.purple);
    box(g, 850, y, 70, 54, "#131a22", C.purple, 8);
    TX(g, 885, y + 33, "1x1", 14, C.purple, 700, "middle");
    if (t > 0.55) {
      TX(g, 480, 380, "5 observed frames in, 15 predicted frames out; cross-entropy trains", 15, C.ink, 400, "middle");
      TX(g, 480, 408, "the whole stack end-to-end through BPTT with RMSProp (lr 1e-3).", 14, C.sub, 400, "middle");
      TX(g, 480, 442, "Errors accumulate along the chain — forecasts blur at long horizons.", 14, C.red, 400, "middle");
    }
  }

  function draw4(g, t) {
    var groups = [
      {name: "MSE (lower better)", vals: [1.420, 1.684, 1.865], max: 2, fmt: function (v) { return v.toFixed(3); }},
      {name: "CSI (higher better)", vals: [0.577, 0.522, 0.286], max: 0.7, fmt: function (v) { return v.toFixed(3); }},
      {name: "Correlation (higher)", vals: [0.908, 0.850, 0.774], max: 1, fmt: function (v) { return v.toFixed(3); }}
    ];
    var models = [{n: "ConvLSTM", c: C.teal}, {n: "ROVER2", c: C.blue}, {n: "FC-LSTM", c: C.red}];
    var bw = 54, base = 420, gw = 280;
    for (var gi = 0; gi < 3; gi++) {
      var gx = 70 + gi * 300;
      TX(g, gx + (3 * bw + 2 * 14) / 2, 140, groups[gi].name, 15, C.ink, 700, "middle");
      for (var mi = 0; mi < 3; mi++) {
        var v = groups[gi].vals[mi];
        var hh = (v / groups[gi].max) * 220 * clamp(t * 2 - mi * 0.25, 0, 1);
        var x = gx + mi * (bw + 14);
        box(g, x, base - hh, bw, hh, models[mi].c, "none", 4);
        if (t > 0.5) TX(g, x + bw / 2, base - hh - 8, groups[gi].fmt(v), 14, models[mi].c, 700, "middle");
        if (t > 0.55) TX(g, x + bw / 2, base + 20, models[mi].n, 13, C.sub, 400, "middle");
      }
      S(g, "line", {x1: gx, y1: base, x2: gx + 3 * bw + 28, y2: base, stroke: C.line, "stroke-width": 1.5});
    }
    if (t > 0.7) {
      TX(g, 480, 110, "ConvLSTM beats both baselines on all five radar metrics (FAR 0.195, POD 0.660 too)", 16, C.teal, 700, "middle");
    }
  }

  window.PaperAnim = { mount: mount };
})();