/* PaperAward animation — Wasserstein GAN (ICML 2017), id: wgan-icml2017
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2 - 10, y2: y2, stroke: col || C.sub, "stroke-width": 2 }, ag);
    S("path", { d: "M " + (x2 - 12) + " " + (y2 - 6) + " L " + x2 + " " + y2 + " L " + (x2 - 12) + " " + (y2 + 6) + " Z", fill: col || C.sub }, ag);
    return ag;
  }
  /* bell-curve path for a Gaussian drawn in scene-local coords */
  function bell(cx, base, w, h) {
    var pts = [];
    for (var i = 0; i <= 40; i++) {
      var u = -3 + 6 * i / 40;
      var y = base - h * Math.exp(-u * u / 2);
      pts.push((cx + u * w).toFixed(1) + " " + y.toFixed(1));
    }
    return "M " + pts.join(" L ");
  }
  function dots(g, cx, base, col, n, seed) {
    var gr = S("g", {}, g);
    for (var i = 0; i < n; i++) {
      var u = Math.sin(seed + i * 12.9898) * 43758.5453; u = u - Math.floor(u);
      var v = Math.sin(seed + i * 78.233) * 12543.123; v = v - Math.floor(v);
      var x = cx + (u - 0.5) * 130;
      var y = base - 8 - v * 60 * Math.exp(-Math.pow(x - cx, 2) / 3400);
      S("circle", { cx: x, cy: y, r: 3, fill: col, opacity: 0.85 }, gr);
    }
    return gr;
  }

  /* Scene 1 — the problem: JS saturates at log 2 when supports barely overlap */
  step("When real and fake distributions barely overlap, the GAN's JS divergence sticks at log 2 ≈ 0.69 and gradients vanish — training stalls.",
    "Original GAN loss: once supports are disjoint, JS(P_r || P_g) ≈ log 2 and the discriminator gradient gives the generator no signal (Figure 1).",
    function (g) {
      var p1 = S("g", {}, g);
      TX(g, 70, 140, "Real  N(0, 1)", { "font-size": 17, "font-weight": 700, fill: C.teal });
      S("path", { d: bell(180, 330, 26, 90), fill: "none", stroke: C.teal, "stroke-width": 3 }, p1);
      dots(g, 180, 330, C.teal, 26, 3.1);
      var fake = S("g", {}, g);
      TX(g, 430, 140, "Fake  N(θ, 1) — slides right", { "font-size": 17, "font-weight": 700, fill: C.red });
      var fp = S("path", { d: bell(470, 330, 26, 90), fill: "none", stroke: C.red, "stroke-width": 3 }, g);
      dots(g, 470, 330, C.red, 26, 7.7);
      arrow(g, 350, 360, 430, 360, C.dim);
      TX(g, 250, 395, "θ grows: fake mass moves away from real mass", { "font-size": 15, fill: C.dim });
      /* JS panel: pinned at log 2 */
      var panel = S("g", {}, g);
      S("rect", { x: 640, y: 130, width: 280, height: 280, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1 }, panel);
      TX(panel, 660, 158, "JS divergence", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 670, y1: 380, x2: 900, y2: 380, stroke: C.line, "stroke-width": 1.5 }, panel);
      S("line", { x1: 670, y1: 380, x2: 670, y2: 180, stroke: C.line, "stroke-width": 1.5 }, panel);
      TX(panel, 902, 384, "θ→", { "font-size": 13, fill: C.dim });
      TX(panel, 676, 196, "log 2 ≈ 0.69", { "font-size": 14, fill: C.orange });
      S("line", { x1: 670, y1: 200, x2: 900, y2: 200, stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "5 5" }, panel);
      var jsPath = S("path", { d: "M 670 375 C 730 370 760 260 800 215 C 830 203 870 200 900 200", fill: "none", stroke: C.red, "stroke-width": 3 }, panel);
      var jsLen = 300;
      jsPath.setAttribute("stroke-dasharray", jsLen);
      var jsTx = TX(panel, 660, 430, "JS flattens at 0.69 — dead end", { "font-size": 15, fill: C.sub });
      var emTx = TX(panel, 660, 455, "EM keeps growing — useful gradient", { "font-size": 15, fill: C.teal });
      return {
        update: function (t) {
          var e = ease(t);
          fp.setAttribute("opacity", e);
          jsPath.setAttribute("stroke-dashoffset", (1 - ease(clamp((t - 0.15) / 0.6, 0, 1))) * jsLen);
          jsTx.setAttribute("opacity", ease(clamp((t - 0.4) / 0.3, 0, 1)));
          emTx.setAttribute("opacity", ease(clamp((t - 0.65) / 0.3, 0, 1)));
        }
      };
    });

  /* Scene 2 — fix idea: Wasserstein distance, whose optimal critic is linear (Figure 2) */
  step("Earth-Mover (Wasserstein-1) distance measures how much mass to move. For two Gaussians its optimal 1-Lipschitz critic is the linear function f(x) = x, so the loss equals the true distance |θ|.",
    "Kantorovich duality: W(P_r, P_g) = sup over 1-Lipschitz f of E[f(real)] − E[f(fake)] (Eq. 2).",
    function (g) {
      var base = 300;
      S("line", { x1: 90, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      S("path", { d: bell(190, base, 26, 80), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      dots(g, 190, base, C.teal, 22, 1.4);
      S("path", { d: bell(390, base, 26, 80), fill: "none", stroke: C.red, "stroke-width": 3 }, g);
      dots(g, 390, base, C.red, 22, 5.2);
      TX(g, 140, 160, "P_r", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 345, 160, "P_g", { "font-size": 17, "font-weight": 700, fill: C.red });
      var dist = S("g", {}, g);
      arrow(dist, 250, base + 40, 330, base + 40, C.orange);
      TX(dist, 246, base + 70, "W = |θ| — the distance to move mass", { "font-size": 15, fill: C.orange });
      /* critic panel: straight line f(x)=x */
      var panel = S("g", {}, g);
      S("rect", { x: 620, y: 130, width: 300, height: 260, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1 }, panel);
      TX(panel, 640, 158, "Optimal critic (Figure 2)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 660, y1: 360, x2: 890, y2: 360, stroke: C.dim, "stroke-width": 1 }, panel);
      S("line", { x1: 660, y1: 360, x2: 660, y2: 180, stroke: C.dim, "stroke-width": 1 }, panel);
      var crit = S("line", { x1: 660, y1: 360, x2: 890, y2: 190, stroke: C.purple, "stroke-width": 3 }, panel);
      var critTx = TX(panel, 668, 210, "f(x) = x  (slope 1 = 1-Lipschitz)", { "font-size": 14, fill: C.purple });
      var wTx = TX(panel, 640, 420, "E[f(real)] − E[f(fake)] = |θ|", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var note = TX(panel, 640, 450, "Loss tracks true distance — never saturates", { "font-size": 14, fill: C.sub });
      var cLen = 290;
      crit.setAttribute("stroke-dasharray", cLen);
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.1) / 0.5, 0, 1));
          crit.setAttribute("stroke-dashoffset", (1 - e) * cLen);
          critTx.setAttribute("opacity", ease(clamp((t - 0.35) / 0.25, 0, 1)));
          dist.setAttribute("opacity", ease(clamp((t - 0.5) / 0.25, 0, 1)));
          wTx.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });
  /* Scene 3 — clipped objective: max over |w| <= c of E[f(real)] - E[f(fake)] */
  step("Practical trick: enforce the Lipschitz constraint by clipping critic weights to [−c, c] with c = 0.01 (the paper calls the ideal box penalty 'clearly terrible' but it works).",
    "Eq. 3: max over w ∈ W = [−c, c]^l of  E[f_w(x)] on real − E[f_w(G(z))] on fake (Algorithm 1).",
    function (g) {
      TX(g, 70, 145, "Critic score", { "font-size": 16, "font-weight": 700, fill: C.ink });
      /* real batch -> positive scores */
      var r = S("g", {}, g);
      S("rect", { x: 70, y: 165, width: 300, height: 90, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, r);
      TX(r, 90, 195, "real batch x (m = 64)", { "font-size": 15, fill: C.teal });
      TX(r, 90, 225, "maximize  E[f_w(x)]", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var f = S("g", {}, g);
      S("rect", { x: 430, y: 165, width: 300, height: 90, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 1.5 }, f);
      TX(f, 450, 195, "fake batch G(z)", { "font-size": 15, fill: C.purple });
      TX(f, 450, 225, "minimize  E[f_w(G(z))]", { "font-size": 16, "font-weight": 700, fill: C.ink });
      arrow(g, 375, 210, 425, 210, C.sub);
      TX(g, 388, 195, "−", { "font-size": 24, "font-weight": 800, fill: C.sub });
      /* clip box number line */
      var box = S("g", {}, g);
      TX(g, 70, 300, "Weight clipping:  w ← clip(w, −0.01, +0.01)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 110, y1: 360, x2: 850, y2: 360, stroke: C.line, "stroke-width": 1.5 }, box);
      var boxL = 415, boxR = 545;
      S("rect", { x: boxL, y: 335, width: boxR - boxL, height: 50, rx: 6, fill: "#12352c", stroke: C.teal, "stroke-width": 1.5 }, box);
      TX(box, boxL + 4, 410, "−0.01", { "font-size": 14, fill: C.teal });
      TX(box, boxR - 42, 410, "+0.01", { "font-size": 14, fill: C.teal });
      TX(box, boxL + 20, 327, "allowed box", { "font-size": 14, fill: C.teal });
      var stray = [];
      var vals = [-0.043, -0.021, 0.038, 0.017, -0.008, 0.006];
      for (var i = 0; i < vals.length; i++) {
        var x0 = 110 + (vals[i] + 0.05) / 0.1 * 740;
        var xc = clamp(x0, boxL + 6, boxR - 6);
        stray.push(S("circle", { cx: x0, cy: 360, r: 7, fill: C.orange }, box));
      }
      var clipTx = TX(box, 580, 300, "outside values snap to the edge", { "font-size": 14, fill: C.orange });
      var warn = TX(g, 70, 455, "Lipschitz ⇒ gradients survive: no saturation. Too-tight clipping can cause underfitting / vanishing gradients.",
        { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.25) / 0.45, 0, 1));
          for (var i = 0; i < stray.length; i++) {
            var v = vals[i];
            var x0 = 110 + (v + 0.05) / 0.1 * 740;
            var xc = clamp(x0, boxL + 6, boxR - 6);
            stray[i].setAttribute("cx", x0 + (xc - x0) * e);
          }
          clipTx.setAttribute("opacity", ease(clamp((t - 0.45) / 0.3, 0, 1)));
          warn.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
        }
      };
    });

  /* Scene 4 — alternating updates: n_critic = 5 */
  step("Algorithm 1 alternates: 5 critic ascent steps (RMSProp, α = 0.00005) per 1 generator step, batches of 64.",
    "Keeping the critic near-optimal each step is what makes the Wasserstein estimate — and the generator gradient — meaningful.",
    function (g) {
      var cy = 250;
      /* critic lane: 5 cells */
      TX(g, 70, 150, "Critic (maximize)", { "font-size": 16, "font-weight": 700, fill: C.purple });
      var cells = [];
      for (var i = 0; i < 5; i++) {
        var cg = S("g", {}, g);
        S("rect", { x: 70 + i * 100, y: cy - 34, width: 84, height: 68, rx: 10, fill: "#1a1530", stroke: C.purple, "stroke-width": 1.5 }, cg);
        TX(cg, 86 + i * 100, cy + 6, "clip + ascend", { "font-size": 13, fill: C.purple });
        cells.push(cg);
      }
      /* generator cell */
      var gg = S("g", {}, g);
      S("rect", { x: 590, y: cy - 34, width: 130, height: 68, rx: 10, fill: "#0f2b23", stroke: C.teal, "stroke-width": 2 }, gg);
      TX(gg, 606, cy - 4, "Generator", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(gg, 606, cy + 20, "ascend  J(θ)", { "font-size": 13, fill: C.teal });
      var ratio = TX(g, 750, cy + 6, "5 : 1", { "font-size": 30, "font-weight": 800, fill: C.ink });
      TX(g, 748, cy + 34, "n_critic = 5", { "font-size": 14, fill: C.dim });
      /* loop arrow from last critic cell back */
      var loop = S("g", {}, g);
      S("path", { d: "M 554 284 Q 554 340 460 340 L 170 340 Q 112 340 112 290", fill: "none", stroke: C.dim, "stroke-width": 2 }, loop);
      S("path", { d: "M 106 296 L 112 282 L 118 296 Z", fill: C.dim }, loop);
      TX(loop, 250, 368, "repeat every iteration", { "font-size": 14, fill: C.dim });
      var foot = TX(g, 70, 430, "No weight tying, no history averaging, no label smoothing — the loss signal alone is enough.",
        { "font-size": 15, fill: C.sub });
      var foot2 = TX(g, 70, 458, "Adam with β₁ > 0 destabilized it; RMSProp worked (paper's negative result).",
        { "font-size": 15, fill: C.orange });
      return {
        update: function (t) {
          for (var i = 0; i < cells.length; i++) {
            cells[i].setAttribute("opacity", ease(clamp((t - 0.05 * i) / 0.18, 0, 1)));
          }
          gg.setAttribute("opacity", ease(clamp((t - 0.35) / 0.2, 0, 1)));
          ratio.setAttribute("opacity", ease(clamp((t - 0.5) / 0.2, 0, 1)));
          loop.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          foot.setAttribute("opacity", ease(clamp((t - 0.75) / 0.15, 0, 1)));
          foot2.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* Scene 5 — toy numbers: two Gaussians, JS vs W */
  step("Toy check (two unit Gaussians at 0 and θ): W grows linearly as |θ|, but JS saturates — 0.03 at θ = 0.5, 0.34 at θ = 2, 0.68 at θ = 5, versus log 2 ≈ 0.69.",
    "Same numbers as the page's toy example: the Wasserstein estimate keeps rewarding progress the JS estimate ignores.",
    function (g) {
      /* axes */
      var x0 = 90, y0 = 400, x1 = 560, y1 = 150;
      S("line", { x1: x0, y1: y0, x2: x1 + 30, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1 - 20, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x1 - 10, y0 + 26, "θ (distance between Gaussians)", { "font-size": 14, fill: C.dim });
      TX(g, x0 - 26, y1, "loss", { "font-size": 14, fill: C.dim });
      /* JS curve (red, saturating) and W line (teal, linear) */
      function sx(v) { return x0 + v / 5.5 * (x1 - x0); }
      function sy(v) { return y0 - v / 0.75 * (y0 - y1); }
      var jsD = "M " + sx(0) + " " + sy(0);
      var jsPts = [[0.5, 0.03], [2, 0.337], [5, 0.676]];
      jsD += " L " + sx(0.5) + " " + sy(0.03) + " L " + sx(2) + " " + sy(0.337) + " C " + sx(3) + " " + sy(0.55) + " " + sx(4) + " " + sy(0.66) + " " + sx(5) + " " + sy(0.676);
      var jsPath = S("path", { d: jsD, fill: "none", stroke: C.red, "stroke-width": 3 }, g);
      var wPath = S("line", { x1: sx(0), y1: sy(0), x2: sx(5), y2: sy(5), stroke: C.teal, "stroke-width": 3 }, g);
      S("line", { x1: sx(0), y1: sy(0.69), x2: sx(5.2), y2: sy(0.69), stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "5 5" }, g);
      TX(g, sx(3.4), sy(0.69) - 8, "log 2 ≈ 0.69 — JS ceiling", { "font-size": 14, fill: C.orange });
      var pts = [];
      for (var i = 0; i < jsPts.length; i++) {
        pts.push(S("circle", { cx: sx(jsPts[i][0]), cy: sy(jsPts[i][1]), r: 5, fill: C.red }, g));
      }
      var lbl = TX(g, x0 + 20, 200, "JS: 0.03 → 0.34 → 0.68 (flat after)", { "font-size": 15, fill: C.red });
      var lbl2 = TX(g, x0 + 20, 228, "W: 0.5 → 2.0 → 5.0 (keeps growing)", { "font-size": 15, fill: C.teal });
      /* right panel: sliding Gaussians */
      var p2 = S("g", {}, g);
      S("path", { d: bell(700, 400, 20, 60), fill: "none", stroke: C.teal, "stroke-width": 3 }, p2);
      var fp = S("path", { d: bell(870, 400, 20, 60), fill: "none", stroke: C.red, "stroke-width": 3 }, p2);
      TX(p2, 660, 440, "as θ grows, overlap vanishes:", { "font-size": 14, fill: C.dim });
      TX(p2, 660, 462, "JS stops caring; W still points the way", { "font-size": 14, fill: C.dim });
      var jsLen = 620, wLen = 520;
      jsPath.setAttribute("stroke-dasharray", jsLen);
      wPath.setAttribute("stroke-dasharray", wLen);
      return {
        update: function (t) {
          jsPath.setAttribute("stroke-dashoffset", (1 - ease(clamp((t - 0.1) / 0.45, 0, 1))) * jsLen);
          wPath.setAttribute("stroke-dashoffset", (1 - ease(clamp((t - 0.2) / 0.45, 0, 1))) * wLen);
          for (var i = 0; i < pts.length; i++) pts[i].setAttribute("opacity", ease(clamp((t - 0.3 + 0.12 * i) / 0.15, 0, 1)));
          lbl.setAttribute("opacity", ease(clamp((t - 0.45) / 0.2, 0, 1)));
          lbl2.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          var th = ease(clamp((t - 0.6) / 0.35, 0, 1));
          fp.setAttribute("transform", "translate(" + (th * 30) + " 0)");
          p2.setAttribute("opacity", 0.4 + 0.6 * th);
        }
      };
    });

  /* Scene 6 — headline result: EM loss tracks sample quality; no mode collapse */
  step("Headline result (LSUN bedrooms, 64×64): the EM estimate drops steadily while sample quality climbs (Figures 3–4) — the loss finally tells the truth about the generator.",
    "Same architecture family trained with WGAN showed no mode collapse in any experiment (Figures 5–7).",
    function (g) {
      /* left: loss curve falling */
      var x0 = 80, y0 = 400, x1 = 430, y1 = 170;
      TX(g, x0, 150, "EM loss estimate (minibatch discriminator)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      S("line", { x1: x0, y1: y0, x2: x1 + 20, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1 - 10, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x1 - 60, y0 + 24, "iterations", { "font-size": 13, fill: C.dim });
      var emD = "M " + x0 + " " + (y1 + 15) + " C " + (x0 + 120) + " " + (y1 + 25) + " " + (x0 + 180) + " " + (y0 - 150) + " " + (x0 + 350) + " " + (y0 - 25);
      var em = S("path", { d: emD, fill: "none", stroke: C.teal, "stroke-width": 3.5 }, g);
      var emLen = 430;
      em.setAttribute("stroke-dasharray", emLen);
      var emTx = TX(g, x0 + 150, 205, "EM falls — samples improve", { "font-size": 14, fill: C.teal });
      /* middle: JS flat comparison */
      var jsD = "M " + x0 + " " + (y0 - 25) + " C " + (x0 + 100) + " " + (y0 - 40) + " " + (x0 + 220) + " " + (y1 + 90) + " " + (x1) + " " + (y1 + 70);
      var js = S("path", { d: jsD, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 6", opacity: 0 }, g);
      var jsTx = TX(g, x0 + 10, y0 - 40, "standard GAN JS: rises or flat (Fig 4)", { "font-size": 12, fill: C.red, opacity: 0 });
      /* right: sample-quality strip (blurry -> sharp grid) */
      var strip = S("g", {}, g);
      TX(strip, 560, 150, "Sample quality over training", { "font-size": 15, "font-weight": 700, fill: C.ink });
      for (var i = 0; i < 4; i++) {
        var q = S("g", {}, strip);
        var qx = 560 + i * 92;
        S("rect", { x: qx, y: 170, width: 80, height: 80, rx: 6, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, q);
        var lines = 2 + i * 3;
        for (var j = 0; j < lines; j++) {
          S("line", { x1: qx + 8, y1: 182 + j * (60 / lines), x2: qx + 72, y2: 182 + j * (60 / lines), stroke: i === 3 ? C.teal : C.sub, "stroke-width": i === 3 ? 2.5 : 1.5, opacity: 0.4 + 0.15 * i }, q);
        }
        TX(q, qx + 20, 270, i === 0 ? "noisy" : i === 3 ? "bedrooms" : "step " + (i + 1), { "font-size": 12, fill: C.dim });
        strip.cells = strip.cells || [];
      }
      var stripG = strip;
      /* takeaway chips */
      var chip1 = S("g", {}, g);
      S("rect", { x: 80, y: 430, width: 380, height: 40, rx: 8, fill: "#12352c", stroke: C.teal, "stroke-width": 1 }, chip1);
      TX(chip1, 96, 456, "Loss ↔ sample quality finally agree", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var chip2 = S("g", {}, g);
      S("rect", { x: 490, y: 430, width: 430, height: 40, rx: 8, fill: "#1a1530", stroke: C.purple, "stroke-width": 1 }, chip2);
      TX(chip2, 506, 456, "No mode collapse in any WGAN experiment", { "font-size": 15, "font-weight": 700, fill: C.purple });
      return {
        update: function (t) {
          em.setAttribute("stroke-dashoffset", (1 - ease(clamp((t - 0.1) / 0.5, 0, 1))) * emLen);
          js.setAttribute("opacity", 0.9 * ease(clamp((t - 0.45) / 0.25, 0, 1)));
          jsTx.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          emTx.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          stripG.setAttribute("opacity", ease(clamp((t - 0.25) / 0.3, 0, 1)));
          chip1.setAttribute("opacity", ease(clamp((t - 0.7) / 0.15, 0, 1)));
          chip2.setAttribute("opacity", ease(clamp((t - 0.82) / 0.15, 0, 1)));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Wasserstein GAN: a loss that never saturates", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Train the GAN with the Earth-Mover distance and a clipped critic — gradients survive, samples improve.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();
