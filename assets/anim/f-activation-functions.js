/* Activation functions — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-activation-functions.js"></script>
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

  /* ============ scene 1 — linear layers collapse ============ */
  step("Stacked linear layers are just one linear layer — depth buys nothing.",
    "toy: f₁(z) = 2z,  f₂(z) = 0.5z   →   f₂(f₁(z)) = z — still a straight line",
    function (g) {
      var ox = 480, oy = 310, sc = 55, i;
      S("line", { x1: ox - 300, y1: oy, x2: ox + 300, y2: oy, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: ox, y1: oy - 190, x2: ox, y2: oy + 130, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, ox + 302, oy + 5, "z", { "font-size": 15, fill: C.dim });
      function line(slope, color, dash, label, lx, ly) {
        var p = S("line", {
          x1: ox - 240, y1: oy - (-240 / sc) * slope * sc * -1, x2: ox, y2: oy,
          stroke: color, "stroke-width": 3.5, "stroke-linecap": "round", fill: "none"
        }, g);
        // recompute properly: y = slope * z, screen y = oy - slope*z*sc
        var z1 = -240 / sc, z2 = 240 / sc;
        p.setAttribute("x1", ox + z1 * sc); p.setAttribute("y1", oy - slope * z1 * sc);
        p.setAttribute("x2", ox + z2 * sc); p.setAttribute("y2", oy - slope * z2 * sc);
        if (dash) p.setAttribute("stroke-dasharray", dash);
        var t = TX(g, lx, ly, label, { "font-size": 17, "font-weight": 700, fill: color, opacity: 0 });
        return { p: p, t: t };
      }
      var l1 = line(2.0, C.blue, null, "layer 1:  f₁(z) = 2z", ox + 90, oy - 170);
      var l2 = line(0.5, C.teal, "7 5", "layer 2:  f₂(z) = 0.5z", ox - 250, oy - 40);
      var comp = line(1.0, C.purple, "2 6", "composed:  f₂(f₁(z)) = z", ox + 100, oy - 60);
      TX(g, 40, 150, "two straight lines composed = another straight line", { "font-size": 16, fill: C.sub });
      TX(g, 40, 176, "a 100-layer linear net is a single 2-parameter map", { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "layer 1 slope" },
        { x: 480, c: C.teal, label: "layer 2 slope" },
        { x: 780, c: C.purple, label: "composed slope" }
      ]);
      var arrs = [l1, l2, comp];
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < arrs.length; i++) {
            var on = clamp(e * 3.4 - i, 0, 1);
            arrs[i].p.setAttribute("opacity", on);
            arrs[i].t.setAttribute("opacity", on);
          }
          ctr.set(["2.0", "0.5", e > 0.95 ? "1.0 (=2×0.5)" : "…"]);
        }
      };
    });

  /* ============ scene 2 — the classic curves ============ */
  step("Four activations, one axis: each bends the line differently.",
    "toy points at z = 2.0:  ReLU 2.00 · sigmoid 0.88 · tanh 0.96 · GELU 1.95",
    function (g) {
      var ox = 480, oy = 310, sc = 60, i;
      S("line", { x1: ox - 320, y1: oy, x2: ox + 320, y2: oy, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: ox, y1: oy - 200, x2: ox, y2: oy + 90, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, ox + 322, oy + 5, "z", { "font-size": 15, fill: C.dim });
      function sig(x) { return 1 / (1 + Math.exp(-x)); }
      function gelu(x) { return 0.5 * x * (1 + erf(x / Math.SQRT2)); }
      function erf(x) { /* Abramowitz-Stegun 7.1.26, |err| < 1.5e-7 */
        var s = x < 0 ? -1 : 1; x = Math.abs(x);
        var t = 1 / (1 + 0.3275911 * x);
        var y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t
          - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
        return s * y;
      }
      var defs = [
        { f: function (x) { return Math.max(0, x); }, c: C.orange, name: "ReLU" },
        { f: sig, c: C.blue, name: "sigmoid" },
        { f: Math.tanh, c: C.grey, name: "tanh" },
        { f: gelu, c: C.teal, name: "GELU" }
      ];
      var paths = [], zMark = 2.0, dots = [], dotLabs = [];
      for (i = 0; i < defs.length; i++) {
        var d = "M";
        for (var x = -3; x <= 3.001; x += 0.1) {
          var vx = ox + x * sc, vy = oy - defs[i].f(x) * sc;
          d += vx.toFixed(1) + " " + vy.toFixed(1) + " L";
        }
        d = d.slice(0, -1);
        var p = S("path", { d: d, fill: "none", stroke: defs[i].c, "stroke-width": 3, opacity: 0 }, g);
        paths.push(p);
        dots.push(S("circle", { cx: ox + zMark * sc, cy: oy - defs[i].f(zMark) * sc, r: 6, fill: defs[i].c, opacity: 0 }, g));
        var dy = [-12, 24, -12, 26][i]; /* stagger: pairs nearly coincide at z = 2 */
        dotLabs.push(TX(g, ox + zMark * sc + 12, oy - defs[i].f(zMark) * sc + dy,
          defs[i].f(zMark).toFixed(2), { "font-size": 15, "font-weight": 700, fill: defs[i].c, opacity: 0 }));
      }
      var lx = 70, ly = 160;
      for (i = 0; i < defs.length; i++) {
        S("rect", { x: lx, y: ly - 11 + i * 26, width: 13, height: 13, rx: 3, fill: defs[i].c }, g);
        TX(g, lx + 19, ly + i * 26, defs[i].name, { "font-size": 16, fill: C.sub });
      }
      TX(g, 40, 400, "dots mark f(2.0) — the curves agree on big positives, differ on small and negative z", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "ReLU(2.0)" },
        { x: 480, c: C.teal, label: "GELU(2.0)" },
        { x: 780, c: C.blue, label: "sigmoid(2.0)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < paths.length; i++) {
            var on = clamp(e * 4.2 - i, 0, 1);
            paths[i].setAttribute("opacity", on * 0.95);
            dots[i].setAttribute("opacity", clamp(e * 4.2 - i - 0.7, 0, 1));
            dotLabs[i].setAttribute("opacity", clamp(e * 4.2 - i - 0.7, 0, 1));
          }
          ctr.set(["2.00", "1.95", "0.88"]);
        }
      };
    });

  /* ============ scene 3 — ReLU clips the negatives ============ */
  step("ReLU is a clip: everything negative becomes zero, everything else passes.",
    "toy: z = [−2.0, −0.5, 0.5, 2.0]  →  ReLU(z) = [0, 0, 0.5, 2.0]",
    function (g) {
      var zs = [-2.0, -0.5, 0.5, 2.0], base = 300, sc = 52, x0 = 220, pitch = 150, i;
      S("line", { x1: 120, y1: base, x2: 880, y2: base, stroke: C.sub, "stroke-width": 2 }, g);
      TX(g, 40, base + 5, "zero", { "font-size": 16, fill: C.sub });
      var inBars = [], outBars = [], inLabs = [], outLabs = [];
      for (i = 0; i < 4; i++) {
        var x = x0 + i * pitch, h = Math.abs(zs[i]) * sc;
        inBars.push(S("rect", {
          x: x, y: zs[i] > 0 ? base - h : base, width: 54, height: h, rx: 4,
          fill: zs[i] > 0 ? C.blue : C.red
        }, g));
        inLabs.push(TX(g, x + 27, zs[i] > 0 ? base - h - 10 : base + h + 24,
          "z = " + zs[i].toFixed(1), { "font-size": 16, fill: C.ink, "text-anchor": "middle" }));
        var oh = Math.max(0, zs[i]) * sc;
        outBars.push(S("rect", { x: x, y: base, width: 54, height: 0, rx: 4, fill: C.teal }, g));
        outLabs.push(TX(g, x + 27, base - oh - 10, Math.max(0, zs[i]).toFixed(1),
          { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      }
      TX(g, 480, 130, "max(0, z)  — one comparison per unit", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 400, "negative inputs are zeroed: no signal passes, and the gradient is zero too", { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "inputs clipped to 0" },
        { x: 480, c: C.teal, label: "values passed through" },
        { x: 780, c: C.blue, label: "operations per unit" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, clipped = 0, passed = 0;
          for (i2 = 0; i2 < 4; i2++) {
            var on = clamp(e * 3.4 - i2 * 0.6, 0, 1);
            inBars[i2].setAttribute("opacity", on);
            inLabs[i2].setAttribute("opacity", on);
            var oh = Math.max(0, zs[i2]) * sc * on;
            outBars[i2].setAttribute("height", oh);
            outBars[i2].setAttribute("y", base - oh);
            outLabs[i2].setAttribute("opacity", on > 0.8 ? 1 : 0);
            if (on > 0.8) { if (zs[i2] > 0) passed++; else clipped++; }
          }
          ctr.set([String(clipped), String(passed), "1 max()"]);
        }
      };
    });

  /* ============ scene 4 — sigmoid saturates ============ */
  step("Sigmoid squashes everything into (0,1) — and its gradient dies at the edges.",
    "toy: σ′(0) = 0.250,  σ′(2) = 0.105,  σ′(3) = 0.045 — the slope shrinks 5× by z = 3",
    function (g) {
      var ox = 330, oy = 300, sc = 62, i;
      S("line", { x1: ox - 260, y1: oy, x2: ox + 260, y2: oy, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: ox, y1: oy - 150, x2: ox, y2: oy + 90, stroke: C.line, "stroke-width": 1 }, g);
      function sig(x) { return 1 / (1 + Math.exp(-x)); }
      var d = "M";
      for (var x = -3.4; x <= 3.4; x += 0.1) d += (ox + x * sc).toFixed(1) + " " + (oy - sig(x) * sc * 0.9).toFixed(1) + " L";
      d = d.slice(0, -1);
      var curve = S("path", { d: d, fill: "none", stroke: C.blue, "stroke-width": 3.5 }, g);
      var marks = [];
      var zs = [0, 2, 3];
      for (i = 0; i < 3; i++) {
        var mx = ox + zs[i] * sc, my = oy - sig(zs[i]) * sc * 0.9;
        marks.push(S("circle", { cx: mx, cy: my, r: 6, fill: C.orange, opacity: 0 }, g));
        TX(g, mx + 12, my - 8, "z = " + zs[i], { "font-size": 15, fill: C.sub, opacity: 0 });
      }
      // derivative bars on the right
      var bx = 660, bw = 40, gap = 70, base = 330;
      TX(g, bx - 20, 150, "slope σ′(z) at those points:", { "font-size": 16, fill: C.sub });
      var dv = [0.250, 0.105, 0.045], bars = [], labs = [];
      for (i = 0; i < 3; i++) {
        var h = dv[i] * 560;
        bars.push(S("rect", { x: bx + i * (bw + gap), y: base, width: bw, height: 0, rx: 4, fill: C.teal }, g));
        labs.push(TX(g, bx + i * (bw + gap) + bw / 2, base - h - 10, dv[i].toFixed(3),
          { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        TX(g, bx + i * (bw + gap) + bw / 2, base + 24, "z = " + zs[i],
          { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 40, 420, "flat curve → tiny gradient → weights barely move: this is why deep nets use ReLU-family instead", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "slope at z = 0" },
        { x: 480, c: C.orange, label: "slope at z = 3" },
        { x: 780, c: C.blue, label: "output range" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          curve.setAttribute("opacity", clamp(e * 3, 0, 1));
          for (i = 0; i < 3; i++) {
            var on = clamp(e * 3.4 - i, 0, 1);
            marks[i].setAttribute("opacity", on);
            var h = dv[i] * 560 * on;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            labs[i].setAttribute("opacity", on > 0.8 ? 1 : 0);
          }
          ctr.set([(0.250 * clamp(e * 3.4, 0, 1)).toFixed(3), "0.045", "(0, 1)"]);
        }
      };
    });

  /* ============ scene 5 — SwiGLU gates one branch ============ */
  step("SwiGLU: one branch multiplies a smooth-gated branch — a learned volume knob.",
    "toy: swish(1.0) = 1.0 × σ(1.0) = 0.731;  0.731 × 2.0 = 1.462",
    function (g) {
      function sig(x) { return 1 / (1 + Math.exp(-x)); }
      var a = 1.0, b = 2.0, gate = a * sig(a), outv = gate * b;
      function box(x, y, w, h, label, color) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "#1a222c", stroke: color, "stroke-width": 2 }, g);
        TX(g, x + w / 2, y + h / 2 + 6, label, { "font-size": 18, "font-weight": 700, fill: color, "text-anchor": "middle" });
      }
      function arrow(x1, y1, x2, y2, color, wdt) {
        S("path", {
          d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: color,
          "stroke-width": wdt || 3, fill: "none", "stroke-linecap": "round"
        }, g);
        var ang = Math.atan2(y2 - y1, x2 - x1);
        S("path", {
          d: "M" + x2 + " " + y2 +
            " l" + (12 * Math.cos(ang + 2.6)).toFixed(1) + " " + (12 * Math.sin(ang + 2.6)).toFixed(1) +
            " M" + x2 + " " + y2 +
            " l" + (12 * Math.cos(ang - 2.6)).toFixed(1) + " " + (12 * Math.sin(ang - 2.6)).toFixed(1),
          fill: "none", stroke: color, "stroke-width": 2.5, "stroke-linecap": "round"
        }, g);
      }
      box(140, 120, 220, 60, "input a = 1.0", C.blue);
      box(140, 250, 220, 60, "input b = 2.0", C.blue);
      box(460, 120, 240, 60, "swish(a) = a·σ(a)", C.orange);
      box(460, 250, 240, 60, "pass-through b", C.grey);
      box(790, 185, 130, 60, "×", C.purple);
      var outs = [], i;
      arrow(360, 150, 455, 150, C.orange);
      arrow(360, 280, 455, 280, C.grey);
      arrow(700, 150, 785, 205, C.orange);
      arrow(700, 280, 785, 225, C.grey);
      arrow(855, 245, 855, 330, C.teal, 4);
      outs.push(TX(g, 855, 360, "out = " + outv.toFixed(3), { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      TX(g, 580, 205, "0.731 × 2.0", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 40, 400, "the gate branch decides how much of the other branch flows through — LLaMA-style FFNs do this per channel", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "gate = swish(1.0)" },
        { x: 480, c: C.blue, label: "pass-through" },
        { x: 780, c: C.teal, label: "output" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), on = clamp(e * 2 - 0.6, 0, 1);
          outs[0].setAttribute("opacity", on);
          ctr.set([on > 0.5 ? "0.731" : "…", "2.0", on > 0.5 ? "1.462" : "…"]);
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
    TX(svg, 40, 54, "Why activations bend, and how", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Linear layers alone collapse; one nonlinearity after each layer buys real depth.", { "font-size": 17, fill: C.sub });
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