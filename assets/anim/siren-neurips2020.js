/* SIREN (NeurIPS 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/siren-neurips2020.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }
  function curvePts(x0, x1, y0, y1, fn, n) {
    var pts = [];
    for (var i = 0; i <= n; i++) {
      var u = i / n;
      pts.push((x0 + (x1 - x0) * u).toFixed(1) + "," + (y0 + (y1 - y0) * (0.5 + 0.5 * fn(u))).toFixed(1));
    }
    return pts.join(" ");
  }

  /* ---------- scene 1: the problem — ReLU fits pixels, not derivatives ---------- */
  step("Supervised only on pixel values, a ReLU network reproduces the image reasonably but its gradient is piecewise constant and its Laplacian is zero. A SIREN fits the same image and still has clean first- and second-order derivatives.",
    "Spectral bias: ReLU stalls on curvature; sine keeps it",
    function (g) {
      panel(g, 40, 110, 420, 330, "ReLU MLP: fit + derivatives", C.red);
      var zig = "";
      for (var i = 0; i <= 40; i++) {
        var u = i / 40, k = Math.floor(u * 8), fr = u * 8 - k;
        var y = Math.sin(Math.PI * (k + fr)) * 0.9 + (fr - 0.5) * 0.15;
        zig += (70 + u * 360).toFixed(1) + "," + (250 - y * 70).toFixed(1) + " ";
      }
      var fit = S("polyline", { points: zig, fill: "none", stroke: C.red, "stroke-width": 2.4 }, g);
      S("polyline", { points: curvePts(70, 430, 380, 300, function (u) { return Math.sign(Math.sin(8 * Math.PI * u)) * 0.8; }, 40),
        fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "3 4" }, g);
      TX(g, 250, 425, "gradient: flat steps - Laplacian: zero everywhere", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      panel(g, 500, 110, 420, 330, "SIREN: fit + derivatives", C.teal);
      var fit2 = S("polyline", { points: curvePts(530, 890, 250, 180, function (u) { return Math.sin(2 * Math.PI * u); }, 80),
        fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g);
      S("polyline", { points: curvePts(530, 890, 380, 300, function (u) { return 0.8 * Math.cos(2 * Math.PI * u); }, 80),
        fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "3 4" }, g);
      TX(g, 710, 425, "derivative of a sine is a cosine: still a sine network", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var e = ease(t);
        fit.setAttribute("opacity", e);
        fit2.setAttribute("opacity", e);
      } };
    });

  /* ---------- scene 2: closure under differentiation ---------- */
  step("Differentiating a SIREN swaps sin for cos and multiplies by W: the result is another affine-sine composition. So the loss can supervise any derivative order - gradient, Laplacian, or a whole PDE operator - at the same cost as a forward pass.",
    "d/dx of a SIREN is a SIREN: derivatives are free and exact",
    function (g) {
      var names = ["x", "sin(W1 x + b1)", "W2 . + b2", "sin(W2 . + b2)", "W3 . + b3"];
      var ders = ["d/dx", "cos . W1", "W2 .", "cos . W2", "W3 ."];
      var x = 60;
      TX(g, 60, 140, "the network", { "font-size": 14, fill: C.dim });
      for (var i = 0; i < 5; i++) {
        box(g, x, 160, 150, 52, names[i], i === 0 ? C.dim : (i % 2 ? C.teal : C.line), 13);
        if (i < 4) arrow(g, x + 152, 186, x + 178, 186, C.dim);
        x += 180;
      }
      TX(g, 60, 260, "its derivative", { "font-size": 14, fill: C.dim });
      x = 60;
      for (var j = 0; j < 5; j++) {
        box(g, x, 280, 150, 52, ders[j], j === 0 ? C.dim : (j % 2 ? C.blue : C.line), 13);
        if (j < 4) arrow(g, x + 152, 306, x + 178, 306, C.dim);
        x += 180;
      }
      for (var k = 1; k < 5; k++) arrow(g, 60 + k * 180 + 75, 214, 60 + k * 180 + 75, 278, C.purple);
      var pulse = S("circle", { cx: 75, cy: 186, r: 6, fill: C.orange }, g);
      panel(g, 60, 370, 840, 90, "Why it matters", C.purple);
      TX(g, 480, 405, "Poisson, Eikonal, Helmholtz: residuals of PDEs are analytic, so one mean-squared loss trains them all (Eq. 3)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 435, "ReLU nets cannot: their second derivative is zero almost everywhere", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      return { update: function (t) {
        pulse.setAttribute("cx", 60 + (t * 4 % 1) * 720 + 15);
      } };
    });

  /* ---------- scene 3: the initialization that makes depth safe ---------- */
  step("Weights drawn uniform on plus/minus sqrt(6/n) make every dot product normal with variance 1, and normal through a sine is arcsine again - so activations keep the same law at every layer. The first layer gets omega_0 = 30 so it spans many periods from the start.",
    "Init: U(+-sqrt(6/n)) layers, unit pre-activation variance, omega_0 = 30 first",
    function (g) {
      panel(g, 40, 110, 420, 330, "Layer 1: omega_0 = 30", C.orange);
      S("polyline", { points: curvePts(70, 430, 280, 200, function (u) { return Math.sin(14 * Math.PI * u); }, 120),
        fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 250, 340, "spans many periods over [-1, 1]: high frequencies exist from step 0", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 250, 370, "sin(w0 W1 x + b1),  w0 = 30", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      panel(g, 500, 110, 420, 330, "Deeper layers: unit variance", C.teal);
      var bars = [];
      for (var i = 0; i < 15; i++) {
        var v = Math.exp(-((i - 7) * (i - 7)) / 12);
        bars.push(S("rect", { x: 525 + i * 25, y: 380, width: 18, height: 0, fill: C.teal, opacity: 0.75 }, g));
        bars[i]._h = v * 160;
      }
      S("line", { x1: 520, y1: 380, x2: 900, y2: 380, stroke: C.line }, g);
      TX(g, 710, 415, "w . x ~ N(0, 1) at every layer; sin() returns arcsine", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 710, 170, "c = sqrt(6):  pre-activation std = 1", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      return { update: function (t) {
        var e = ease(t);
        for (var i = 0; i < bars.length; i++) {
          var h = bars[i]._h * e;
          bars[i].setAttribute("height", h);
          bars[i].setAttribute("y", 380 - h);
        }
      } };
    });

  /* ---------- scene 4: what periodicity buys — speed and accuracy ---------- */
  step("On a 300-frame video at 512x512, SIREN averages 29.90 dB PSNR versus 25.12 for ReLU - about 5 dB, visible as a cat's whiskers that survive. Raw audio is even starker: waveform MSE 1.1e-5 versus 2.5e-2, three orders of magnitude.",
    "Video 29.90 vs 25.12 dB; audio MSE 1.101e-5 vs 2.504e-2",
    function (g) {
      panel(g, 40, 110, 420, 330, "Video PSNR, mean over frames (dB)", C.teal);
      var b1 = S("rect", { x: 120, y: 380, width: 90, height: 0, fill: C.teal }, g);
      var b2 = S("rect", { x: 270, y: 380, width: 90, height: 0, fill: C.red }, g);
      S("line", { x1: 80, y1: 380, x2: 400, y2: 380, stroke: C.line }, g);
      var l1 = TX(g, 165, 370, "29.90", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var l2 = TX(g, 315, 370, "25.12", { "font-size": 16, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 165, 405, "SIREN", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 315, 405, "ReLU", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 250, 430, "Figure 2: a supplemental video widens it to 32.88 vs 26.01", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      panel(g, 500, 110, 420, 330, "Audio waveform MSE (log scale)", C.blue);
      var b3 = S("rect", { x: 580, y: 380, width: 90, height: 0, fill: C.teal }, g);
      var b4 = S("rect", { x: 730, y: 380, width: 90, height: 0, fill: C.red }, g);
      S("line", { x1: 540, y1: 380, x2: 860, y2: 380, stroke: C.line }, g);
      TX(g, 625, 370, "1.1e-5", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 775, 370, "2.5e-2", { "font-size": 16, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 625, 405, "SIREN", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 775, 405, "ReLU", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 710, 430, "Supplemental Table 3, mean over 10 runs", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var e = ease(t);
        b1.setAttribute("height", 200 * e); b1.setAttribute("y", 380 - 200 * e);
        b2.setAttribute("height", 168 * e); b2.setAttribute("y", 380 - 168 * e);
        b3.setAttribute("height", 210 * e); b3.setAttribute("y", 380 - 210 * e);
        b4.setAttribute("height", 60 * e); b4.setAttribute("y", 380 - 60 * e);
        l1.setAttribute("y", 380 - 200 * e - 10); l2.setAttribute("y", 380 - 168 * e - 10);
      } };
    });

  /* ---------- scene 5: derivative-only supervision ---------- */
  step("Poisson reconstruction shows the network never the pixels: only gradient arrows (or Laplacians). The fit recovers the image and its derivatives up to one additive constant - the ambiguity is in the supervision, not the optimizer.",
    "One feasibility loss, many PDEs: swap the operator M (Eq. 3)",
    function (g) {
      panel(g, 40, 110, 270, 330, "Observation: gradients only", C.orange);
      var arrows = [];
      for (var r = 0; r < 6; r++) for (var c = 0; c < 4; c++) {
        var cx = 80 + c * 60, cy = 160 + r * 42;
        var a = -Math.PI / 2 + Math.sin(c * 1.1 + r * 0.7) * 1.1;
        arrows.push(arrow(g, cx, cy, cx + 22 * Math.cos(a), cy + 22 * Math.sin(a), C.orange));
      }
      TX(g, 175, 425, "M = gradient; targets g_i from data", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 320, 270, 360, 270, C.teal);
      panel(g, 370, 110, 220, 330, "SIREN", C.teal);
      box(g, 395, 170, 170, 44, "sin(W1 x + b1)", C.teal, 13);
      box(g, 395, 240, 170, 44, "sin(W2 . + b2)", C.teal, 13);
      box(g, 395, 310, 170, 44, "linear out", C.line, 13);
      arrow(g, 480, 216, 480, 238, C.dim);
      arrow(g, 480, 286, 480, 308, C.dim);
      arrow(g, 600, 270, 640, 270, C.teal);
      panel(g, 650, 110, 270, 330, "Reconstruction", C.blue);
      var rec = S("g", {}, g);
      for (var r2 = 0; r2 < 5; r2++) for (var c2 = 0; c2 < 5; c2++) {
        var v = 0.5 + 0.5 * Math.sin(c2 * 0.9) * Math.cos(r2 * 0.8);
        S("rect", { x: 675 + c2 * 46, y: 150 + r2 * 52, width: 42, height: 48, rx: 4,
          fill: "rgba(90,167,240," + (0.15 + 0.6 * v).toFixed(2) + ")", stroke: C.line }, rec);
      }
      TX(g, 785, 425, "image + derivatives match; constant stays free", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) { rec.setAttribute("opacity", ease(clamp(t * 1.4 - 0.3, 0, 1))); } };
    });

  /* ---------- scene 6: wavefields and a prior over functions ---------- */
  step("Helmholtz direct inversion: SIREN's complex wavefield matches a grid solver while tanh and ReLU collapse to a point. And as a prior, an encoder maps sparse pixels to a latent code whose hypernetwork writes SIREN weights - inpainting 32x32 faces from 10 pixels.",
    "SIREN is the only architecture solving the wavefield at high fidelity",
    function (g) {
      panel(g, 40, 110, 420, 330, "Helmholtz: H(m) Phi = -f", C.blue);
      var rings = [];
      for (var i = 0; i < 4; i++) rings.push(S("circle", { cx: 250, cy: 265, r: 20 + i * 30, fill: "none", stroke: C.blue, "stroke-width": 2 }, g));
      S("circle", { cx: 250, cy: 265, r: 5, fill: C.teal }, g);
      TX(g, 250, 420, "green: point source; rings: wavefronts (real + imag)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      box(g, 500, 150, 120, 90, "tanh: blank", C.dim, 13);
      box(g, 640, 150, 120, 90, "ReLU: dot", C.dim, 13);
      box(g, 780, 150, 120, 90, "grid: rings", C.teal, 13);
      TX(g, 700, 270, "= SIREN's answer", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      panel(g, 500, 300, 400, 140, "Prior over functions (Fig. 6)", C.purple);
      box(g, 520, 350, 100, 46, "o: pixels", C.dim, 13);
      arrow(g, 622, 373, 650, 373, C.purple);
      box(g, 652, 350, 80, 46, "C -> c", C.purple, 13);
      arrow(g, 734, 373, 762, 373, C.purple);
      box(g, 764, 350, 116, 46, "Psi -> theta", C.teal, 13);
      TX(g, 700, 425, "weights of a per-image SIREN: 0.033 MSE at 10 px", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < rings.length; i++) {
          var r = ((t * 90 + i * 30) % 120) + 12;
          rings[i].setAttribute("r", r);
          rings[i].setAttribute("opacity", (1 - r / 132).toFixed(2));
        }
      } };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "SIREN: when the activation is a sine, derivatives are free", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Periodic activations let implicit networks be supervised by their own gradients, Laplacians, and PDEs", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg) || { update: function () {} };
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();