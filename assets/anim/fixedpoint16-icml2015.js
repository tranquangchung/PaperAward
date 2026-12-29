/* Deep Learning with Limited Numerical Precision (ICML 2015) — Gupta et al.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/e2e-ctc-icml2014.js.
 * Usage: <script src="assets/anim/fixedpoint16-icml2015.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* ---------- S1: why leave 32-bit float? ---------- */
  step("Why leave 32-bit float?",
    "32-bit float is memory- and power-hungry; 16-bit fixed point halves the bytes — if the numbers behave.",
    function (gr) {
      var pF = panel(gr, 40, 120, 420, 240, { title: "32-bit float", tcolor: C.blue });
      var fLines = ["every weight, update, activation", "4 bytes each — memory and bandwidth heavy", "expensive floating-point multipliers"];
      var fT = fLines.map(function (s, i) { return TX(pF, 62, 168 + i * 46, "•  " + s, { "font-size": 15 }); });
      var pS = panel(gr, 500, 120, 420, 240, { title: "16-bit fixed point  ⟨4, 12⟩", tcolor: C.teal });
      var sLines = ["weights and updates: 2 bytes each", "half the memory, cheaper integer units", "but the grid has step ε = 2^(−FL)"];
      var sT = sLines.map(function (s, i) { return TX(pS, 522, 168 + i * 46, "•  " + s, { "font-size": 15 }); });
      var pQ = panel(gr, 40, 395, 880, 62, { stroke: C.orange });
      var qT = TX(pQ, 480, 433, "The catch: a 16-bit grid cannot hold tiny numbers — so how you ROUND decides everything.",
        { "font-size": 17, "text-anchor": "middle", fill: C.ink });
      return {
        update: function (t) {
          pF.setAttribute("opacity", ease(t / 0.2));
          pS.setAttribute("opacity", ease((t - 0.2) / 0.2));
          pQ.setAttribute("opacity", ease((t - 0.55) / 0.2));
        }
      };
    });

  /* ---------- S2: the rounding fork ---------- */
  step("Same grid, two rounding rules",
    "The whole paper turns on one choice: how a number is rounded onto the ε grid.",
    function (gr) {
      /* left panel: round-to-nearest */
      var pA = panel(gr, 40, 110, 420, 260, { title: "Round-to-nearest", tcolor: C.red });
      S("line", { x1: 80, y1: 230, x2: 420, y2: 230, stroke: C.sub, "stroke-width": 2 }, pA);
      S("line", { x1: 120, y1: 224, x2: 120, y2: 236, stroke: C.sub, "stroke-width": 2 }, pA);
      S("line", { x1: 380, y1: 224, x2: 380, y2: 236, stroke: C.sub, "stroke-width": 2 }, pA);
      TX(pA, 120, 258, "0", { "text-anchor": "middle" });
      TX(pA, 380, 258, "ε", { "text-anchor": "middle" });
      var dotA = S("circle", { cx: 185, cy: 230, r: 6, fill: C.orange, opacity: 0 }, pA);
      var xlab = TX(pA, 185, 210, "x (tiny update)", { "text-anchor": "middle", "font-size": 14, fill: C.orange, opacity: 0 });
      var arrA = sarr(pA, 178, 240, 128, 292, C.red, 3);
      var rA = TX(pA, 80, 330, "→ 0 — every single time", { "font-size": 15, fill: C.red, opacity: 0 });
      var nA = TX(pA, 80, 352, "small updates die; training freezes", { "font-size": 13, fill: C.dim, opacity: 0 });
      /* right panel: stochastic rounding */
      var pB = panel(gr, 500, 110, 420, 260, { title: "Stochastic rounding", tcolor: C.teal });
      S("line", { x1: 540, y1: 230, x2: 880, y2: 230, stroke: C.sub, "stroke-width": 2 }, pB);
      S("line", { x1: 580, y1: 224, x2: 580, y2: 236, stroke: C.sub, "stroke-width": 2 }, pB);
      S("line", { x1: 840, y1: 224, x2: 840, y2: 236, stroke: C.sub, "stroke-width": 2 }, pB);
      TX(pB, 580, 258, "0", { "text-anchor": "middle" });
      TX(pB, 840, 258, "ε", { "text-anchor": "middle" });
      var dotB = S("circle", { cx: 645, cy: 230, r: 6, fill: C.orange, opacity: 0 }, pB);
      var coin = TX(pB, 645, 208, "coin flip", { "text-anchor": "middle", "font-size": 14, fill: C.orange, opacity: 0 });
      var arrL = sarr(pB, 636, 240, 588, 292, C.teal, 3);
      var arrR = sarr(pB, 654, 240, 834, 292, C.dim, 3);
      TX(pB, 566, 316, "0  (likely)", { "font-size": 14, fill: C.teal });
      TX(pB, 760, 316, "ε  (less likely)", { "font-size": 14, fill: C.sub });
      var eqB = eqLine(pB, 560, 352, [{ t: "E[Round(x)] = x" }], { fill: C.teal });
      eqB.setAttribute("opacity", 0);
      var pQ = panel(gr, 40, 395, 880, 62, { stroke: C.orange });
      TX(pQ, 480, 433, "Only the rounding rule differs — and that one bit of randomness saves training.",
        { "font-size": 17, "text-anchor": "middle", fill: C.ink });
      return {
        update: function (t) {
          dotA.setAttribute("opacity", ease((t - 0.05) / 0.1));
          xlab.setAttribute("opacity", ease((t - 0.05) / 0.1));
          arrA.grow(ease((t - 0.15) / 0.18));
          rA.setAttribute("opacity", ease((t - 0.28) / 0.12));
          nA.setAttribute("opacity", ease((t - 0.32) / 0.12));
          dotB.setAttribute("opacity", ease((t - 0.4) / 0.1));
          coin.setAttribute("opacity", ease((t - 0.42) / 0.1));
          arrL.grow(ease((t - 0.5) / 0.14));
          arrR.grow(ease((t - 0.54) / 0.14));
          eqB.setAttribute("opacity", ease((t - 0.62) / 0.12));
        }
      };
    });

  /* ---------- S3: benchmarks — RTN dies, SR lives ---------- */
  step("Two benchmarks, one verdict",
    "Same 16-bit budget: round-to-nearest fails; stochastic rounding nearly matches float.",
    function (gr) {
      function resultPanel(x, title, floatLbl, floatY, srLbl, srY, rtnLbl) {
        var p = panel(gr, x, 110, 420, 260, { title: title });
        S("line", { x1: x + 40, y1: 330, x2: x + 380, y2: 330, stroke: C.line, "stroke-width": 1.5 }, p);
        S("line", { x1: x + 40, y1: 150, x2: x + 40, y2: 330, stroke: C.line, "stroke-width": 1.5 }, p);
        var fl = S("line", { x1: x + 40, y1: floatY, x2: x + 40, y2: floatY, stroke: C.sub, "stroke-width": 2, "stroke-dasharray": "6 5" }, p);
        var sr = S("line", { x1: x + 40, y1: srY, x2: x + 40, y2: srY, stroke: C.teal, "stroke-width": 3 }, p);
        var rt = S("line", { x1: x + 250, y1: 292, x2: x + 250, y2: 292, stroke: C.red, "stroke-width": 3 }, p);
        TX(p, x + 50, 172, floatLbl, { "font-size": 14, fill: C.sub });
        TX(p, x + 50, 194, srLbl, { "font-size": 14, fill: C.teal });
        TX(p, x + 50, 216, rtnLbl, { "font-size": 14, fill: C.red });
        return { p: p, fl: fl, sr: sr, rt: rt, x: x };
      }
      var L = resultPanel(40, "MNIST CNN", "float 0.77%", 300, "stochastic 0.83%", 285, "round-to-nearest: fails");
      var R = resultPanel(500, "CIFAR10 CNN", "float 24.6%", 300, "stochastic 25.4%", 282, "round-to-nearest: collapses");
      var pQ = panel(gr, 40, 395, 880, 62, { stroke: C.orange });
      TX(pQ, 480, 433, "16-bit stochastic rounding lands within about a point of float — on both networks.",
        { "font-size": 17, "text-anchor": "middle", fill: C.ink });
      return {
        update: function (t) {
          var eF = ease((t - 0.1) / 0.25), eS = ease((t - 0.3) / 0.3), eR = ease((t - 0.45) / 0.3);
          L.fl.setAttribute("x2", lerp(L.x + 40, L.x + 380, eF));
          R.fl.setAttribute("x2", lerp(R.x + 40, R.x + 380, eF));
          L.sr.setAttribute("x2", lerp(L.x + 40, L.x + 380, eS));
          R.sr.setAttribute("x2", lerp(R.x + 40, R.x + 380, eS));
          L.rt.setAttribute("x2", lerp(L.x + 250, L.x + 380, eR));
          L.rt.setAttribute("y2", lerp(292, 172, eR));
          R.rt.setAttribute("x2", lerp(R.x + 250, R.x + 380, eR));
          R.rt.setAttribute("y2", lerp(292, 162, eR));
          pQ.setAttribute("opacity", ease((t - 0.7) / 0.15));
        }
      };
    });

  /* ---------- S4: mixed-precision rescue on CIFAR10 ---------- */
  step("When 16 bits still stall: add bits late",
    "Coarse epochs first; the last 15-20 epochs at 20 bits pull CIFAR10 error back toward float.",
    function (gr) {
      var p = panel(gr, 40, 110, 880, 280, { title: "CIFAR10 test error vs. epochs" });
      S("line", { x1: 90, y1: 350, x2: 880, y2: 350, stroke: C.line, "stroke-width": 1.5 }, p);
      S("line", { x1: 90, y1: 140, x2: 90, y2: 350, stroke: C.line, "stroke-width": 1.5 }, p);
      TX(p, 900, 355, "epochs →", { "font-size": 14, "text-anchor": "end" });
      var fl = S("line", { x1: 90, y1: 200, x2: 90, y2: 200, stroke: C.sub, "stroke-width": 2, "stroke-dasharray": "6 5" }, p);
      var flL = TX(p, 700, 192, "float 24.6%", { "font-size": 14, fill: C.sub, opacity: 0 });
      var s1 = S("line", { x1: 90, y1: 290, x2: 90, y2: 290, stroke: C.teal, "stroke-width": 3 }, p);
      var s1L = TX(p, 250, 318, "stalls at 28.8% (12 fractional bits)", { "font-size": 14, fill: C.teal, opacity: 0 });
      var sw = arrow(p, 560, 250, 70, C.orange, 3);
      var swL = TX(p, 460, 232, "switch to WL = 20", { "font-size": 14, fill: C.orange, opacity: 0 });
      var s2 = S("line", { x1: 630, y1: 290, x2: 630, y2: 290, stroke: C.teal, "stroke-width": 3 }, p);
      var nearL = TX(p, 640, 224, "→ approaches float", { "font-size": 14, fill: C.teal, opacity: 0 });
      var pQ = panel(gr, 40, 410, 880, 58, { stroke: C.orange });
      TX(pQ, 480, 446, "Cheap coarse training does the heavy lifting; a short fine-precision tail closes the gap.",
        { "font-size": 17, "text-anchor": "middle", fill: C.ink });
      return {
        update: function (t) {
          fl.setAttribute("x2", lerp(90, 880, ease((t - 0.05) / 0.2)));
          flL.setAttribute("opacity", ease((t - 0.2) / 0.1));
          s1.setAttribute("x2", lerp(90, 630, ease((t - 0.15) / 0.25)));
          s1L.setAttribute("opacity", ease((t - 0.35) / 0.1));
          sw.g.setAttribute("opacity", ease((t - 0.5) / 0.1));
          sw.grow(ease((t - 0.5) / 0.15));
          swL.setAttribute("opacity", ease((t - 0.55) / 0.1));
          s2.setAttribute("x2", lerp(630, 870, ease((t - 0.6) / 0.25)));
          s2.setAttribute("y2", lerp(290, 208, ease((t - 0.6) / 0.25)));
          nearL.setAttribute("opacity", ease((t - 0.8) / 0.1));
          pQ.setAttribute("opacity", ease((t - 0.85) / 0.12));
        }
      };
    });

  /* ---------- S5: the FPGA ---------- */
  step("Making it real on an FPGA",
    "A 28x28 wavefront systolic array: 260 G-ops/s at 7 W, stochastic rounding for under 4% extra DSPs.",
    function (gr) {
      var p = panel(gr, 40, 110, 420, 300, { title: "Wavefront systolic array" });
      var cells = [], n = 5, cx = 90, cy = 160, cw = 30, gap = 4;
      for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
        cells.push({ i: i, j: j, r: S("rect", { x: cx + j * (cw + gap), y: cy + i * (cw + gap), width: cw, height: cw, rx: 4, fill: C.line, stroke: "#1b232d" }, p) });
      }
      TX(p, 250, 400, "each cell = one DSP MACC (shown 5x5 of 28x28)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var pS = panel(gr, 500, 110, 420, 300, { title: "Xilinx Kintex FPGA", tcolor: C.teal });
      var statLines = ["166 MHz, 7 W  →  260 G-ops/s", "37 G-ops/s/W  vs  1-5 for CPU / GPU", "840 DSPs, 97% utilized", "stochastic rounding: +28 DSP units  (< 4%)"];
      var sT = statLines.map(function (s, k) { return TX(pS, 524, 170 + k * 52, s, { "font-size": 15, opacity: 0 }); });
      return {
        update: function (t) {
          for (var k = 0; k < cells.length; k++) {
            var c = cells[k];
            var d = (c.i + c.j) / (2 * (n - 1));
            c.r.setAttribute("fill", ease((t - 0.15 - d * 0.5) / 0.12) > 0.5 ? C.teal : C.line);
          }
          for (var m = 0; m < sT.length; m++) sT[m].setAttribute("opacity", ease((t - 0.2 - m * 0.12) / 0.1));
        }
      };
    });

  /* ---------- S6: headline ---------- */
  step("Headline",
    "Deep Learning with Limited Numerical Precision — Gupta, Agrawal, Gopalakrishnan, Narayanan. ICML 2015.",
    function (gr) {
      var h1 = TX(gr, 480, 200, "16 bits is enough — if you round right.", { "font-size": 34, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var eq = eqLine(gr, 480, 268, [{ t: "E[Round(x)] = x" }], { "text-anchor": "middle", fill: C.teal, "font-size": 26 });
      eq.setAttribute("opacity", 0);
      var h2 = TX(gr, 480, 330, "Round-to-nearest erases small updates. Stochastic rounding keeps them alive.", { "font-size": 17, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var h3 = TX(gr, 480, 380, "First end-to-end low-precision fixed-point training — and the FPGA to run it.", { "font-size": 15, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          h1.setAttribute("opacity", ease(t / 0.2));
          eq.setAttribute("opacity", ease((t - 0.25) / 0.2));
          h2.setAttribute("opacity", ease((t - 0.45) / 0.2));
          h3.setAttribute("opacity", ease((t - 0.65) / 0.2));
        }
      };
    });

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Deep Learning with Limited Numerical Precision", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gupta et al. — ICML 2015 — training in 16-bit fixed point: stochastic rounding vs round-to-nearest, on an FPGA", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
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
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();
