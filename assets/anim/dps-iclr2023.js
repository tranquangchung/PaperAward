/* Diffusion Posterior Sampling (ICLR 2023) — Chung et al. (KAIST; arXiv 2209.14687).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/tent-iclr2021.js.
 * Usage: <script src="assets/anim/dps-iclr2023.js"></script>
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
  /* mini "image": rounded rect with a simple scene drawn inside by fn(g,x,y,w,h) */
  function miniImg(g, x, y, w, h, fill, stroke, fn) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke || C.line, "stroke-width": 2 }, grp);
    if (fn) fn(grp, x, y, w, h);
    return grp;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    /* explicit dy relative to running offset — Chrome ignores dy on empty tspans */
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
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ---------- scene 1: the inverse problem ---------- */
  step("Noisy measurements in; the true image is gone",
    "Inverse problem: given y = A(x0) + n, recover the clean image x0 - and sample its whole posterior.",
    function (g) {
      /* clean image */
      panel(g, 60, 120, 220, 260, { title: "clean image" });
      miniImg(g, 90, 175, 160, 160, "#1b2735", C.teal, function (gg, x, y, w, h) {
        S("circle", { cx: x + w / 2, cy: y + h / 2 + 8, r: 44, fill: "#2a3a4d" }, gg);
        S("circle", { cx: x + w / 2 - 16, cy: y + h / 2, r: 5, fill: C.ink }, gg);
        S("circle", { cx: x + w / 2 + 16, cy: y + h / 2, r: 5, fill: C.ink }, gg);
        S("path", { d: "M" + (x + w / 2 - 18) + " " + (y + h / 2 + 26) + " q18 14 36 0", stroke: C.ink, "stroke-width": 3, fill: "none" }, gg);
      });
      eqLine(g, 130, 365, [{ t: "x" }, { t: "0", m: "sub" }], { "font-size": 20, "font-weight": 700 });

      /* operator */
      var po = panel(g, 350, 175, 260, 150, { title: "known forward operator" });
      eqLine(po, 385, 262, [
        { t: "y = " }, { t: "A", m: "" }, { t: "(" }, { t: "x" }, { t: "0", m: "sub" },
        { t: ") + n" }
      ], { "font-size": 22, "font-weight": 700 });
      TX(po, 480, 296, "blur / crop / downsample / Fourier", { "text-anchor": "middle", "font-size": 13 });
      var a1 = sarr(g, 290, 250, 344, 250, C.sub);

      /* noisy measurement */
      var pm = panel(g, 680, 120, 220, 260, { title: "measurement" });
      var mg = miniImg(g, 710, 175, 160, 160, "#1b2735", C.orange, function (gg, x, y, w, h) {
        S("circle", { cx: x + w / 2, cy: y + h / 2 + 8, r: 44, fill: "#2a3a4d", opacity: 0.55 }, gg);
      });
      var speck = [];
      for (var i = 0; i < 60; i++) {
        speck.push(S("circle", { cx: 710 + pr(i) * 160, cy: 175 + pr(i + 99) * 160,
          r: 1 + pr(i + 7) * 1.6, fill: C.orange, opacity: 0 }, mg));
      }
      var a2 = sarr(g, 616, 250, 674, 250, C.orange);
      eqLine(g, 760, 365, [{ t: "y", "font-weight": 700 }, { t: "  = A(x" }, { t: "0", m: "sub" }, { t: ") + n" }], { "font-size": 18 });

      /* goal */
      var pg = panel(g, 195, 405, 570, 56, { fill: "#182230", stroke: C.blue });
      TX(pg, 480, 440, "Goal: sample the posterior p(x" + "0" + " | y) - all plausible images",
        { "text-anchor": "middle", "font-size": 17, fill: C.blue, "font-weight": 700 });

      return {
        update: function (t) {
          var e = ease(t / 0.4);
          a1.grow(e);
          var e2 = ease((t - 0.3) / 0.4);
          a2.grow(e2);
          for (var j = 0; j < speck.length; j++) {
            speck[j].setAttribute("opacity", clamp((e2 - pr(j + 3) * 0.6) * 2.5, 0, 0.85));
          }
          pg.setAttribute("opacity", ease((t - 0.7) / 0.25));
        }
      };
    });

  /* ---------- scene 2: Bayes splits the score ---------- */
  step("Bayes splits the score: one term known, one stuck",
    "Posterior score = trained prior score + likelihood score. The likelihood has no closed form at noisy x_t.",
    function (g) {
      /* equation panel */
      var pe = panel(g, 60, 130, 480, 190, { title: "what the sampler needs" });
      eqLine(pe, 92, 205, [
        { t: "∇" }, { t: "t", m: "sub" }, { t: "log p" }, { t: "t", m: "sub" },
        { t: "(x" }, { t: "t", m: "sub" }, { t: " | y) = " }
      ], { "font-size": 20, "font-weight": 700 });
      var pr1 = eqLine(pe, 92, 245, [
        { t: "∇" }, { t: "t", m: "sub" }, { t: "log p" }, { t: "t", m: "sub" }, { t: "(x" },
        { t: "t", m: "sub" }, { t: ")" }
      ], { "font-size": 20, "font-weight": 700, fill: C.teal });
      var plus = TX(pe, 330, 245, "+", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var lk = eqLine(pe, 360, 245, [
        { t: "∇" }, { t: "t", m: "sub" }, { t: "log p" }, { t: "t", m: "sub" }, { t: "(y | x" },
        { t: "t", m: "sub" }, { t: ")" }
      ], { "font-size": 20, "font-weight": 700, fill: C.red });
      TX(pe, 92, 280, "prior: the network gives it", { "font-size": 14, fill: C.teal });
      TX(pe, 360, 280, "likelihood: intractable!", { "font-size": 14, fill: C.red });
      TX(pe, 92, 305, "p(y|x_t) needs an integral over all clean images", { "font-size": 13, fill: C.dim });

      /* graphical model, right */
      var pg = panel(g, 580, 130, 320, 300, { title: "probabilistic graph" });
      function node(cx, cy, label, col) {
        var grp = S("g", {}, pg);
        S("circle", { cx: cx, cy: cy, r: 30, fill: "#141b23", stroke: col, "stroke-width": 3 }, grp);
        TX(grp, cx, cy + 7, label, { "text-anchor": "middle", "font-size": 20, "font-style": "italic", fill: C.ink, "font-weight": 700 });
        return grp;
      }
      node(740, 205, "x0", C.red);
      node(645, 355, "y", C.blue);
      node(835, 355, "xt", C.red);
      var e1 = sarr(pg, 718, 230, 668, 330, C.ink);
      var e2 = sarr(pg, 762, 230, 816, 330, C.ink);
      TX(pg, 640, 275, "p(y|x0)", { "font-size": 14, fill: C.sub });
      TX(pg, 790, 275, "p(xt|x0)", { "font-size": 14, fill: C.sub });
      var dash = S("g", {}, pg);
      S("line", { x1: 812, y1: 332, x2: 762, y2: 228, stroke: C.blue, "stroke-width": 2.5, "stroke-dasharray": "5 6" }, dash);
      TX(pg, 782, 300, "p(x0|xt)", { "font-size": 14, fill: C.blue });
      TX(pg, 740, 410, "solid: tractable - dashed: not", { "text-anchor": "middle", "font-size": 13, fill: C.dim });

      return {
        update: function (t) {
          e1.grow(ease(t / 0.35));
          e2.grow(ease((t - 0.2) / 0.35));
          dash.setAttribute("opacity", ease((t - 0.45) / 0.3));
          lk.setAttribute("opacity", 0.35 + 0.65 * ease((t - 0.5) / 0.3));
          pr1.setAttribute("opacity", 0.35 + 0.65 * ease((t - 0.15) / 0.3));
        }
      };
    });  /* ---------- scene 3: the Tweedie swap ---------- */
  step("The swap: ask the likelihood about the denoised guess",
    "Tweedie's formula turns x_t into a clean-image estimate x0-hat - and p(y | x0-hat) has a closed form.",
    function (g) {
      /* noisy latent */
      panel(g, 60, 120, 190, 170, { title: "noisy latent" });
      var lat = miniImg(g, 85, 175, 140, 90, "#1b2735", C.orange, function (gg, x, y, w, h) {
        S("circle", { cx: x + w / 2, cy: y + h / 2, r: 26, fill: "#2a3a4d", opacity: 0.5 }, gg);
      });
      for (var i = 0; i < 40; i++) {
        S("circle", { cx: 85 + pr(i) * 140, cy: 175 + pr(i + 50) * 90, r: 1.3, fill: C.orange, opacity: 0.6 }, lat);
      }
      eqLine(g, 120, 275, [{ t: "x" }, { t: "t", m: "sub" }], { "font-size": 18 });

      var a1 = sarr(g, 256, 205, 306, 205, C.sub);
      /* frozen net */
      var pn = panel(g, 312, 150, 170, 110, { title: "frozen net", tcolor: C.blue });
      eqLine(pn, 352, 225, [{ t: "s" }, { t: "θ", m: "sub" }, { t: "(x" }, { t: "t", m: "sub" }, { t: ")" }],
        { "font-size": 20, "font-weight": 700, fill: C.blue });
      var a2 = sarr(g, 488, 205, 538, 205, C.sub);

      /* Tweedie panel */
      var pt = panel(g, 544, 120, 356, 170, { title: "Tweedie posterior mean", tcolor: C.teal });
      var eq = S("g", {}, pt);
      /* x0-hat with hand-drawn hat */
      eqLine(eq, 578, 205, [{ t: "x" }, { t: "0", m: "sub" }, { t: " = ( x" }, { t: "t", m: "sub" },
        { t: " + (1 - " }, { t: "α", m: "" }, { t: "t", m: "sub" }, { t: ") s ) / " },
        { t: "√α", m: "" }, { t: "t", m: "sub" }], { "font-size": 19, "font-weight": 700 });
      TX(eq, 574, 190, "^", { "font-size": 14, fill: C.ink });
      TX(pt, 722, 245, "s = ∇ log p_t(x_t): the same score", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(pt, 722, 270, "is already a denoiser", { "text-anchor": "middle", "font-size": 14, fill: C.sub });

      /* likelihood row */
      var pl = panel(g, 60, 320, 840, 60, { fill: "#12202b", stroke: C.teal });
      var l1 = TX(pl, 90, 358, "p(y | x0-hat)  =  closed form  (Gaussian or Poisson)   →   posterior score computable",
        { "font-size": 17, "font-weight": 700, fill: C.teal });

      /* theorem note */
      var pth = panel(g, 60, 398, 840, 72, { fill: "#141b23", stroke: C.line });
      TX(pth, 90, 428, "Theorem 1: the swap costs a Jensen gap, bounded in closed form -", { "font-size": 15, fill: C.sub });
      TX(pth, 90, 452, "the bound shrinks as measurement noise grows: noisier data, safer shortcut.", { "font-size": 15, fill: C.sub });

      return {
        update: function (t) {
          a1.grow(ease(t / 0.3));
          a2.grow(ease((t - 0.2) / 0.3));
          l1.setAttribute("opacity", ease((t - 0.5) / 0.25));
          pth.setAttribute("opacity", ease((t - 0.72) / 0.25));
        }
      };
    });

  /* ---------- scene 4: the DPS sampler loop ---------- */
  step("One extra line turns DDPM into a solver",
    "Ancestral sampling, then subtract zeta_i * gradient of ||y - A(x0-hat)||^2. Gradient flows through the net.",
    function (g) {
      function box(x, y, w, h, num, title, eqparts, col) {
        var p = panel(g, x, y, w, h, { stroke: col || C.line });
        TX(p, x + 16, y + 26, num + " · " + title, { "font-size": 15, "font-weight": 700, fill: col || C.ink });
        if (eqparts) eqLine(p, x + 16, y + 62, eqparts, { "font-size": 17 });
        return p;
      }
      var b1 = box(90, 115, 360, 84, "1", "score", [{ t: "ŝ = s" }, { t: "θ", m: "sub" }, { t: "(x_i, i)" }], C.blue);
      var b2 = box(510, 115, 360, 84, "2", "Tweedie denoise",
        [{ t: "x0-hat = (x_i + (1-ᾱ_i) ŝ) / √ᾱ_i" }], C.teal);
      var b3 = box(510, 245, 360, 84, "3", "ancestral noise step",
        [{ t: "x′(i-1) = c₁x_i + c₂x0-hat + σ̃z" }], C.sub);
      var b4 = box(90, 245, 360, 84, "4", "measurement correction",
        [{ t: "x(i-1) = x′(i-1) − ζ" }, { t: "i", m: "sub" }, { t: " ∇‖y − A(x0-hat)‖²" }], C.teal);
      var a12 = arrow(g, 454, 157, 52, C.sub);
      var a23 = sarr(g, 690, 201, 690, 241, C.sub);
      var a34 = arrow(g, 454, 287, -52, C.sub); /* leftward: len negative handled below */
      var a41 = sarr(g, 270, 241, 270, 201, C.sub);
      /* fix leftward arrow manually */
      a34.g.setAttribute("display", "none");
      var a34b = sarr(g, 506, 287, 454, 287, C.sub);
      TX(g, 300, 355, "repeat for i = N−1 … 0, return x0-hat", { "text-anchor": "middle", "font-size": 15, fill: C.dim });

      /* chips */
      var chips = [];
      function chip(x, y, w, txt, col) {
        var p = panel(g, x, y, w, 42, { rx: 21, fill: "#12181f", stroke: col || C.line });
        TX(p, x + w / 2, y + 27, txt, { "text-anchor": "middle", "font-size": 14, fill: col || C.sub });
        chips.push(p);
      }
      chip(90, 375, 380, "frozen model - zero retraining", C.blue);
      chip(490, 375, 380, "Gaussian: plain loss, Poisson: Λ-weighted", C.teal);
      chip(90, 427, 380, "ζ_i = ζ′ / ‖y − A(x0-hat)‖  (scale-free)", C.orange);
      chip(490, 427, 380, "backprop through the net - no new params", C.sub);

      return {
        update: function (t) {
          b1.setAttribute("opacity", 0.4 + 0.6 * ease(t / 0.25));
          b2.setAttribute("opacity", 0.4 + 0.6 * ease((t - 0.15) / 0.25));
          b3.setAttribute("opacity", 0.4 + 0.6 * ease((t - 0.3) / 0.25));
          b4.setAttribute("opacity", 0.4 + 0.6 * ease((t - 0.45) / 0.25));
          a12.grow(ease((t - 0.1) / 0.25));
          a23.grow(ease((t - 0.25) / 0.25));
          a34b.grow(ease((t - 0.4) / 0.25));
          a41.grow(ease((t - 0.55) / 0.25));
          for (var j = 0; j < chips.length; j++) {
            chips[j].setAttribute("opacity", ease((t - 0.6 - j * 0.08) / 0.2));
          }
        }
      };
    });  /* ---------- scene 5: why projections fail ---------- */
  step("DPS = MCG minus the projection: noise stops hurting",
    "Projections onto the measurement subspace amplify noise; DPS's bounded gradient nudges stay on-manifold.",
    function (g) {
      function manifold(gg, x, y) {
        for (var k = 0; k < 4; k++) {
          S("path", {
            d: "M" + (x + 20) + " " + (y + 60 + k * 48) + " Q " + (x + 180) + " " + (y + 20 + k * 48) +
               " " + (x + 350) + " " + (y + 66 + k * 48),
            stroke: "#3f7d5a", "stroke-width": 2, fill: "none", opacity: 0.8
          }, gg);
        }
        S("line", { x1: x + 20, y1: y + 30, x2: x + 350, y2: y + 210, stroke: C.blue, "stroke-width": 2.5 }, gg);
      }
      /* panel a: MCG */
      var pa = panel(g, 60, 110, 410, 280, { title: "(a) MCG: project every step" });
      manifold(pa, 85, 130);
      var r1 = sarr(pa, 250, 268, 305, 172, C.purple || "#b07df0");
      var r2 = sarr(pa, 305, 172, 232, 226, C.red, 3);
      var r3 = sarr(pa, 232, 226, 286, 158, C.red, 3);
      S("circle", { cx: 286, cy: 158, r: 5, fill: C.red }, pa);
      TX(pa, 130, 350, "sample leaves the manifold - noise grows", { "font-size": 14, fill: C.red });

      /* panel b: DPS */
      var pb = panel(g, 490, 110, 410, 280, { title: "(b) DPS: gradient of the loss", tcolor: C.teal });
      manifold(pb, 515, 130);
      var d1 = sarr(pb, 680, 268, 735, 172, "#b07df0");
      var d2 = sarr(pb, 735, 172, 700, 214, "#b07df0");
      var d3 = sarr(pb, 700, 214, 716, 196, C.teal, 3);
      S("circle", { cx: 716, cy: 196, r: 5, fill: C.teal }, pb);
      TX(pb, 736, 200, "x*", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(pb, 560, 350, "small tugs, still on the manifold", { "font-size": 14, fill: C.teal });

      var pt = panel(g, 240, 410, 480, 52, { fill: "#182230", stroke: C.blue });
      TX(pt, 480, 442, "Theorem 1: approximation error shrinks with noise", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.blue });

      return {
        update: function (t) {
          r1.grow(ease(t / 0.3));
          r2.grow(ease((t - 0.2) / 0.25));
          r3.grow(ease((t - 0.35) / 0.25));
          d1.grow(ease((t - 0.45) / 0.15));
          d2.grow(ease((t - 0.55) / 0.15));
          d3.grow(ease((t - 0.65) / 0.15));
          pt.setAttribute("opacity", ease((t - 0.78) / 0.2));
        }
      };
    });

  /* ---------- scene 6: headline result ---------- */
  step("One frozen model wins every benchmark column",
    "FFHQ random inpainting, Gaussian noise: DPS 21.19 FID beats MCG 29.26, DDRM 69.71 - Tables 1-2, all columns.",
    function (g) {
      var pt = panel(g, 60, 110, 840, 310, { title: "FFHQ · random-mask inpainting · σ = 0.05 · FID (lower better)" });
      var rows = [
        ["DPS (ours)", 21.19, C.teal],
        ["MCG", 29.26, C.red],
        ["DDRM", 69.71, C.orange],
        ["PnP-ADMM", 123.6, C.sub],
        ["ADMM-TV", 181.5, C.dim]
      ];
      var bars = [], vals = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 175 + i * 46;
        TX(pt, 235, y + 17, rows[i][0], { "text-anchor": "end", "font-size": 16, "font-weight": 700, fill: rows[i][2] });
        bars.push(S("rect", { x: 250, y: y, width: 0, height: 24, rx: 4, fill: rows[i][2], opacity: 0.9 }, pt));
        vals.push(TX(pt, 258, y + 17, "", { "font-size": 15, "font-weight": 700, fill: rows[i][2] }));
      }
      var tk = panel(g, 190, 438, 580, 44, { fill: "#182230", stroke: C.teal });
      TX(tk, 480, 466, "Also best in all five ImageNet columns and both nonlinear tasks",
        { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal });

      return {
        update: function (t) {
          for (var j = 0; j < rows.length; j++) {
            var e = ease((t - j * 0.12) / 0.3);
            var w = rows[j][1] * 2.1 * e;
            bars[j].setAttribute("width", Math.max(0.01, w));
            vals[j].setAttribute("x", 258 + w);
            vals[j].textContent = e > 0.95 ? String(rows[j][1]) : "";
          }
          tk.setAttribute("opacity", ease((t - 0.7) / 0.25));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Diffusion Posterior Sampling", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chung et al.: steer frozen diffusion sampling with a measurement gradient - no retraining", { "font-size": 16, fill: C.sub });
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