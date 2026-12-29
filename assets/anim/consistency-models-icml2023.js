/* Consistency Models — ICML 2023 (arXiv 2303.01469), Song, Dhariwal, Chen, Sutskever.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/llava-neurips2023.js.
 * Usage: <script src="assets/anim/consistency-models-icml2023.js"></script>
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
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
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
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z", fill: color, opacity: 0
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
  /* vertical dashed arrow pointing down */
  function darr(g, x, y1, y2, color, w) {
    var ln = S("line", { x1: x, y1: y1, x2: x, y2: y2, stroke: color, "stroke-width": w || 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
    var hd = S("path", { d: "M" + x + " " + y2 + " l-5 -9 h10 z", fill: color, opacity: 0 }, g);
    return {
      g: ln, hd: hd,
      grow: function (e) {
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function nfmt(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* small "image" pictogram: frame with sun + mountains */
  function picBox(g, x, y, w, h, label) {
    var box = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#16202b", stroke: C.line, "stroke-width": 1.5 }, box);
    S("circle", { cx: x + w * 0.28, cy: y + h * 0.3, r: h * 0.11, fill: C.orange, opacity: 0.8 }, box);
    S("path", { d: "M" + (x + 4) + " " + (y + h - 6) + " L" + (x + w * 0.42) + " " + (y + h * 0.55) + " L" + (x + w * 0.66) + " " + (y + h - 6) + " Z", fill: "#31465c" }, box);
    S("path", { d: "M" + (x + w * 0.5) + " " + (y + h - 6) + " L" + (x + w * 0.76) + " " + (y + h * 0.42) + " L" + (x + w - 4) + " " + (y + h - 6) + " Z", fill: "#3d5875" }, box);
    if (label) TX(box, x + w / 2, y + h + 20, label, { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    return box;
  }
  /* noise pictogram: speckled square */
  function noiseBox(g, x, y, w, h, seed) {
    var box = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, box);
    var rnd = mulberry32(seed || 7), i;
    for (i = 0; i < 60; i++) {
      S("circle", {
        cx: x + 4 + rnd() * (w - 8), cy: y + 4 + rnd() * (h - 8),
        r: 0.8 + rnd() * 1.4, fill: "#4a5866", opacity: 0.35 + rnd() * 0.5
      }, box);
    }
    return box;
  }  /* ---------- scene 1: the problem — diffusion needs many steps ---------- */
  step("the problem: many network calls for every image",
       "CIFAR-10: EDM needs 35 NFE for FID 2.04; score SDEs ~2000. Each NFE = one full network evaluation.",
       function (g) {
    noiseBox(g, 80, 150, 130, 130, 11);
    TX(g, 145, 300, "x_T  (pure noise)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    picBox(g, 750, 150, 130, 130);
    TX(g, 815, 300, "x_0  (generated image)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    /* the long sampling path with solver-step ticks */
    var rail = S("g", {}, g);
    S("line", { x1: 225, y1: 215, x2: 735, y2: 215, stroke: C.line, "stroke-width": 3 }, rail);
    var ticks = [], i;
    for (i = 0; i < 24; i++) {
      ticks.push(S("line", {
        x1: 235 + i * 21, y1: 205, x2: 235 + i * 21, y2: 225,
        stroke: i % 6 === 0 ? C.orange : C.dim, "stroke-width": 2, opacity: 0
      }, rail));
    }
    var ar = arrow(g, 225, 250, 500, C.teal, 3);
    TX(g, 480, 285, "every tick = one ODE/SDE solver step = one network call (NFE)", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    /* cost lines */
    var rows = S("g", { opacity: 0 }, g);
    TX(rows, 90, 340, "EDM (CIFAR-10): 35 NFE → FID 2.04", { "font-size": 16, fill: C.ink });
    TX(rows, 90, 366, "Score-based SDE: ~2000 NFE → FID 2.20", { "font-size": 16, fill: C.ink });
    TX(rows, 90, 392, "DDIM: 50 NFE → FID 4.67", { "font-size": 16, fill: C.ink });
    var q = S("g", { opacity: 0 }, g);
    TX(q, 560, 340, "What if a trained model could", { "font-size": 17, fill: C.teal });
    TX(q, 560, 366, "jump from x_T to x_0", { "font-size": 17, fill: C.teal });
    TX(q, 560, 392, "in ONE step?", { "font-size": 17, fill: C.teal });
    return {
      update: function (t) {
        var e = ease(t * 1.6);
        ar.grow(e);
        for (var i = 0; i < ticks.length; i++) {
          ticks[i].setAttribute("opacity", e > (i + 1) / (ticks.length + 1) ? 0.9 : 0);
        }
        rows.setAttribute("opacity", ease(t * 2 - 0.9) > 0 ? 1 : 0);
        q.setAttribute("opacity", ease(t * 2 - 1.3) > 0 ? 1 : 0);
      }
    };
  });

  /* ---------- scene 2: the idea — every point maps to its origin ---------- */
  step("the idea: one map sends any path point to x0",
       "The PF ODE turns data into noise; a consistency model learns the reverse: any point → its origin.",
       function (g) {
    /* PF ODE trajectory */
    S("path", {
      d: "M150 380 C 350 360, 550 260, 800 160",
      stroke: C.blue, "stroke-width": 3, fill: "none", "stroke-dasharray": "7 5"
    }, g);
    TX(g, 400, 412, "PF ODE trajectory (data → noise as t grows)", { "font-size": 14, fill: C.dim });
    /* origin point */
    picBox(g, 105, 350, 90, 62);
    TX(g, 150, 432, "x0 (origin)", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
    /* trajectory points */
    var pts = [
      { x: 331, y: 343, lab: "xt" },
      { x: 488, y: 288, lab: "xt′" },
      { x: 642, y: 225, lab: "xt′′" },
      { x: 800, y: 160, lab: "xT (noise)" }
    ], i;
    var dots = [], labs = [];
    for (i = 0; i < pts.length; i++) {
      var d = S("circle", { cx: pts[i].x, cy: pts[i].y, r: 7, fill: C.orange, opacity: 0 }, g);
      dots.push(d);
      labs.push(TX(g, pts[i].x + 12, pts[i].y - 10, pts[i].lab, { "font-size": 15, fill: C.orange, opacity: 0 }));
    }
    /* jump arrows to origin */
    var jumps = [];
    for (i = 0; i < pts.length; i++) {
      jumps.push(sarr(g, pts[i].x, pts[i].y, 200, 375, C.teal, 2.5));
    }
    /* explanation panel */
    var panel = S("g", { opacity: 0 }, g);
    TX(panel, 560, 250, "consistency function", { "font-size": 17, "font-weight": 700, fill: C.ink });
    TX(panel, 560, 278, "f : (xt , t) ↦ xε", { "font-size": 18, fill: C.teal });
    TX(panel, 560, 304, "points on the same trajectory", { "font-size": 15, fill: C.sub });
    TX(panel, 560, 326, "map to the SAME output — that is", { "font-size": 15, fill: C.sub });
    TX(panel, 560, 348, "the self-consistency property.", { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        for (var i = 0; i < dots.length; i++) {
          var e = ease(t * 3 - i * 0.35);
          dots[i].setAttribute("opacity", e > 0 ? 1 : 0);
          labs[i].setAttribute("opacity", e > 0 ? 1 : 0);
          jumps[i].grow(ease(t * 2.2 - 0.5 - i * 0.25));
        }
        panel.setAttribute("opacity", ease(t * 2 - 1.2) > 0 ? 1 : 0);
      }
    };
  });  /* ---------- scene 3: skip parameterization + boundary condition ---------- */
  step("a skip connection that enforces the boundary",
       "The skip form forces f(x,ε)=x — the map is tied to the data, no solver needed in training.",
       function (g) {
    /* left: piecewise definition */
    var def = S("g", { opacity: 0 }, g);
    S("rect", { x: 60, y: 140, width: 380, height: 130, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, def);
    TX(def, 80, 172, "the consistency function:", { "font-size": 16, "font-weight": 700, fill: C.ink });
    TX(def, 80, 202, "fθ(x, t) =  x            if t = ε", { "font-size": 17, fill: C.teal });
    TX(def, 80, 228, "fθ(x, t) =  Fθ(x, t)     if t ∈ (ε, T]", { "font-size": 17, fill: C.ink });
    TX(def, 80, 254, "boundary condition: outputs meet at t = ε", { "font-size": 14, fill: C.dim });
    /* right: skip-connection diagram */
    var net = S("g", { opacity: 0 }, g);
    var xin = TX(net, 505, 185, "x", { "font-size": 18, fill: C.ink, "text-anchor": "middle" });
    var tlab = TX(net, 505, 235, "t", { "font-size": 18, fill: C.ink, "text-anchor": "middle" });
    var a1 = sarr(net, 520, 180, 784, 198, C.teal, 2.5);
    var a2 = sarr(net, 520, 200, 600, 250, C.orange, 2.5);
    S("rect", { x: 604, y: 222, width: 150, height: 56, rx: 8, fill: "#16202b", stroke: C.line, "stroke-width": 1.5 }, net);
    TX(net, 679, 246, "F(x, t)", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
    TX(net, 679, 266, "any neural net", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    var mul1 = TX(net, 560, 168, "× c_skip(t)", { "font-size": 14, fill: C.teal });
    var mul2 = TX(net, 556, 292, "× c_out(t)", { "font-size": 14, fill: C.orange });
    var sum = S("circle", { cx: 800, cy: 205, r: 14, fill: "none", stroke: C.ink, "stroke-width": 2 }, net);
    TX(net, 800, 211, "+", { "font-size": 18, fill: C.ink, "text-anchor": "middle" });
    var a3 = sarr(net, 758, 248, 792, 216, C.orange, 2.5);
    var a4 = sarr(net, 814, 200, 880, 200, C.teal, 2.5);
    TX(net, 890, 205, "fθ(x,t)", { "font-size": 16, fill: C.teal });
    /* bottom: why it matters */
    var why = S("g", { opacity: 0 }, g);
    TX(why, 60, 340, "c_skip(ε) = 1 ,  c_out(ε) = 0  ⇒  fθ(x, ε) = x", { "font-size": 17, fill: C.ink });
    TX(why, 60, 368, "Near t = ε the two branches must agree, so the map is forced to be", { "font-size": 15, fill: C.sub });
    TX(why, 60, 390, "continuous down to the data — no solver needed to check consistency.", { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        def.setAttribute("opacity", ease(t * 2.4) > 0 ? 1 : 0);
        var e = ease(t * 2 - 0.5);
        net.setAttribute("opacity", e > 0 ? 1 : 0);
        a1.grow(ease(t * 2.4 - 0.7));
        a2.grow(ease(t * 2.4 - 0.8));
        a3.grow(ease(t * 2.4 - 1.0));
        a4.grow(ease(t * 2.4 - 1.1));
        why.setAttribute("opacity", ease(t * 2 - 1.5) > 0 ? 1 : 0);
      }
    };
  });

  /* ---------- scene 4: consistency distillation (needs a teacher) ---------- */
  step("CD: neighbor steps must map to the same point",
       "CD distills a diffusion model: adjacent ODE points must give the same output (LPIPS + EMA target).",
       function (g) {
    /* top chain */
    noiseBox(g, 70, 140, 84, 84, 21);
    TX(g, 112, 244, "x t_{n+1}", { "font-size": 14, "text-anchor": "middle", fill: C.orange });
    var a1 = sarr(g, 162, 182, 236, 182, C.blue, 2.5);
    S("rect", { x: 240, y: 152, width: 190, height: 60, rx: 8, fill: "#12233a", stroke: C.blue, "stroke-width": 1.5 }, g);
    TX(g, 335, 176, "ODE solver step Φ", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
    TX(g, 335, 196, "(pretrained diffusion model)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    var a2 = sarr(g, 438, 182, 512, 182, C.blue, 2.5);
    noiseBox(g, 516, 140, 84, 84, 33);
    TX(g, 558, 244, "x̂φ t_n", { "font-size": 14, "text-anchor": "middle", fill: C.blue });
    TX(g, 700, 165, "adjacent points on", { "font-size": 14, fill: C.dim });
    TX(g, 700, 185, "the same trajectory", { "font-size": 14, fill: C.dim });
    /* second row: two heads + EMA target */
    var heads = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 290, width: 210, height: 52, rx: 8, fill: "#0f2a22", stroke: C.teal, "stroke-width": 1.5 }, heads);
    TX(heads, 175, 322, "fθ(x t_{n+1}, t_{n+1})", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
    S("rect", { x: 330, y: 290, width: 210, height: 52, rx: 8, fill: "#0f2a22", stroke: C.teal, "stroke-width": 1.5 }, heads);
    TX(heads, 435, 322, "fθ(x̂φ t_n, t_n)", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
    S("rect", { x: 600, y: 290, width: 220, height: 52, rx: 8, fill: "#241722", stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "6 4" }, heads);
    TX(heads, 710, 312, "fθ⁻ (EMA target)", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
    TX(heads, 710, 332, "stop-grad, updated slowly", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    var d1 = sarr(g, 130, 228, 165, 286, C.teal, 2);
    var d2 = sarr(g, 545, 228, 445, 286, C.teal, 2);
    var d3 = sarr(g, 570, 228, 690, 286, C.red, 2);
    /* distance marker */
    var dist = S("g", { opacity: 0 }, g);
    S("line", { x1: 285, y1: 360, x2: 330 - 8, y2: 360, stroke: C.red, "stroke-width": 3 }, dist);
    TX(dist, 292, 384, "d = LPIPS", { "font-size": 14, fill: C.red });
    /* loss + ema */
    var loss = S("g", { opacity: 0 }, g);
    TX(loss, 70, 425, "minimize  E[ d( fθ(x t_{n+1}), fθ⁻(x̂φ t_n) ) ]      then  θ⁻ ← μθ⁻ + (1−μ)θ", { "font-size": 16, fill: C.ink });
    return {
      update: function (t) {
        a1.grow(ease(t * 3));
        a2.grow(ease(t * 3 - 0.25));
        heads.setAttribute("opacity", ease(t * 2.4 - 0.5) > 0 ? 1 : 0);
        d1.grow(ease(t * 2.4 - 0.6));
        d2.grow(ease(t * 2.4 - 0.7));
        d3.grow(ease(t * 2.4 - 0.8));
        dist.setAttribute("opacity", ease(t * 2.4 - 1.1) > 0 ? 1 : 0);
        loss.setAttribute("opacity", ease(t * 2.4 - 1.4) > 0 ? 1 : 0);
      }
    };
  });  /* ---------- scene 5: consistency training (no teacher) ---------- */
  step("CT: the same trick, trained straight from data",
       "CT needs no teacher: noise goes straight onto data; N, γ and the EMA rate μ grow during training.",
       function (g) {
    /* data point */
    picBox(g, 70, 170, 110, 76);
    TX(g, 125, 266, "x  (real data)", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
    /* two noise branches */
    var br = S("g", { opacity: 0 }, g);
    S("rect", { x: 240, y: 130, width: 230, height: 56, rx: 8, fill: "#16202b", stroke: C.line, "stroke-width": 1.5 }, br);
    TX(br, 355, 164, "x + t n+1 · z", { "font-size": 16, fill: C.orange, "text-anchor": "middle" });
    S("rect", { x: 240, y: 240, width: 230, height: 56, rx: 8, fill: "#16202b", stroke: C.line, "stroke-width": 1.5 }, br);
    TX(br, 355, 274, "x + t n · z", { "font-size": 16, fill: C.orange, "text-anchor": "middle" });
    TX(br, 355, 122, "add noise, step n+1", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(br, 355, 310, "add noise, step n", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    var b1 = sarr(g, 188, 195, 236, 160, C.orange, 2.5);
    var b2 = sarr(g, 188, 220, 236, 266, C.orange, 2.5);
    /* heads */
    var heads = S("g", { opacity: 0 }, g);
    S("rect", { x: 530, y: 128, width: 180, height: 48, rx: 8, fill: "#0f2a22", stroke: C.teal, "stroke-width": 1.5 }, heads);
    TX(heads, 620, 158, "fθ(·)", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
    S("rect", { x: 530, y: 250, width: 180, height: 48, rx: 8, fill: "#241722", stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "6 4" }, heads);
    TX(heads, 620, 280, "fθ⁻(·)  EMA target", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
    var c1 = sarr(g, 478, 158, 524, 152, C.teal, 2);
    var c2 = sarr(g, 478, 268, 524, 274, C.red, 2);
    /* distance */
    var dist = S("g", { opacity: 0 }, g);
    S("line", { x1: 730, y1: 152, x2: 730, y2: 274, stroke: C.red, "stroke-width": 3 }, dist);
    S("line", { x1: 724, y1: 152, x2: 736, y2: 152, stroke: C.red, "stroke-width": 3 }, dist);
    S("line", { x1: 724, y1: 274, x2: 736, y2: 274, stroke: C.red, "stroke-width": 3 }, dist);
    TX(dist, 750, 205, "d = LPIPS", { "font-size": 14, fill: C.red });
    TX(dist, 750, 227, "minimize", { "font-size": 14, fill: C.red });
    /* schedules panel */
    var sch = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 320, width: 840, height: 96, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, sch);
    TX(sch, 90, 350, "grow during training:", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(sch, 90, 376, "N (discretization steps) ↑      γn (noise scale) ↑      μ (EMA rate) ↑", { "font-size": 15, fill: C.sub });
    TX(sch, 90, 402, "→ the loss covers finer and finer trajectory differences, approaching continuous CT", { "font-size": 14, fill: C.dim });
    return {
      update: function (t) {
        b1.grow(ease(t * 2.4));
        b2.grow(ease(t * 2.4 - 0.15));
        br.setAttribute("opacity", ease(t * 2.4 - 0.2) > 0 ? 1 : 0);
        heads.setAttribute("opacity", ease(t * 2.4 - 0.6) > 0 ? 1 : 0);
        c1.grow(ease(t * 2.4 - 0.7));
        c2.grow(ease(t * 2.4 - 0.8));
        dist.setAttribute("opacity", ease(t * 2.4 - 1.0) > 0 ? 1 : 0);
        sch.setAttribute("opacity", ease(t * 2.4 - 1.3) > 0 ? 1 : 0);
      }
    };
  });

  /* ---------- scene 6: headline results ---------- */
  step("headline: 1-step quality rivals 35-step samplers",
       "FID from Tables 1–2: CD at 1–2 NFE versus EDM/ADM/score-SDE at their published step counts.",
       function (g) {
    var rows = S("g", { opacity: 0 }, g);
    TX(rows, 60, 150, "CIFAR-10 (32×32) — CD 1-NFE: FID 3.55, IS 9.48 · CD 2-NFE: 2.93", { "font-size": 16, fill: C.ink });
    TX(rows, 60, 176, "EDM needs 35 NFE for 2.04; score SDE ~2000 NFE for 2.20; StyleGAN2-ADA: 2.92", { "font-size": 15, fill: C.sub });
    TX(rows, 60, 216, "ImageNet 64×64 — CD 1-NFE: FID 6.20 · CD 2-NFE: 4.70", { "font-size": 16, fill: C.ink });
    TX(rows, 60, 242, "ADM 250 NFE → 2.07; EDM 79 NFE → 2.44; CD reaches 6.20 with ONE call", { "font-size": 15, fill: C.sub });
    var note = S("g", { opacity: 0 }, g);
    TX(note, 60, 296, "Same network, any budget: the sampler is just the model applied 1–2 times,", { "font-size": 15, fill: C.teal });
    TX(note, 60, 318, "and CT can pre-discretize a 1-NFE model into a 2-NFE one at training time.", { "font-size": 15, fill: C.teal });
    var cnt = makeCounters(g, [
      { x: 200, c: C.teal, label: "CIFAR-10 FID · 1 NFE" },
      { x: 480, c: C.blue, label: "ImageNet-64 FID · 1 NFE" },
      { x: 760, c: C.orange, label: "network calls (NFE)" }
    ]);
    return {
      update: function (t) {
        rows.setAttribute("opacity", ease(t * 2.2) > 0 ? 1 : 0);
        note.setAttribute("opacity", ease(t * 2.2 - 0.6) > 0 ? 1 : 0);
        var e = ease(t * 1.8 - 0.3);
        cnt.set([(3.55 * e).toFixed(2), (6.20 * e).toFixed(2), nfmt(Math.round(e))]);
      }
    };
  });  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Consistency Models (ICML 2023)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One network maps any point on a PF ODE trajectory straight to its origin — one-step generation", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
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
      b.textContent = label;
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