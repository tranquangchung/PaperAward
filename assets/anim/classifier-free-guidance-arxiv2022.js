/* Ho & Salimans 2022 (arXiv) — Classifier-Free Diffusion Guidance.
 * PaperAward animation. Vanilla JS + SVG.
 * Usage: <script src="assets/anim/classifier-free-guidance-arxiv2022.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease((t - a) / (b - a)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }
  /* small arrowhead text glyph whose opacity follows e */
  function head(g, x, y, color) {
    return TX(g, x, y, "▶", { "font-size": 13, fill: color, "text-anchor": "middle", opacity: 0 });
  }
  function dot(parent, x, y, color, r) {
    return S("circle", { cx: x, cy: y, r: r || 7, fill: color }, parent);
  }
  function poly(parent, pts, color) {
    return S("polyline", {
      points: pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "),
      fill: "none", stroke: color, "stroke-width": 2.5,
      "stroke-linejoin": "round", "stroke-linecap": "round"
    }, parent);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the old way needs a second network ============ */
  step("Class-conditional diffusion was steered by classifier guidance: a separately trained noisy-classifier " +
       "gradient added to the denoiser at every step. That second network must survive heavy noise, is trained " +
       "and served alongside the diffusion model, and its gradients can be fooled.",
    "classifier guidance: a second model, trained on noisy images, steered every step",
    function (g) {
      TX(g, 60, 140, "The old way: steer diffusion with a second network", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var lg = S("g", {}, g);
      box(lg, 60, 165, 395, 230, "#151b23", C.line);
      TX(lg, 84, 197, "Classifier guidance (2021)", { "font-size": 16, "font-weight": 800, fill: C.slate });
      box(lg, 84, 213, 165, 40, "#1c2530", C.blue);
      TX(lg, 96, 237, "noisy classifier p(c|z)", { "font-size": 12.5, fill: C.ink });
      box(lg, 84, 268, 165, 40, "#1c2530", C.teal);
      TX(lg, 96, 292, "conditional net ε(z,c)", { "font-size": 12.5, fill: C.ink });
      var a1 = arrowLine(lg, 249, 233, 292, 252, C.blue);
      var a2 = arrowLine(lg, 249, 288, 292, 268, C.teal);
      box(lg, 292, 240, 145, 44, "#122a24", C.teal);
      TX(lg, 302, 258, "ε̃ = ε_c − w σ ∇log p(c|z)", { "font-size": 11.5, fill: C.ink });
      TX(lg, 302, 275, "guided step", { "font-size": 11.5, fill: C.sub });
      TX(lg, 84, 340, "the classifier is trained separately on", { "font-size": 12.5, fill: C.sub });
      TX(lg, 84, 358, "noisy intermediate images", { "font-size": 12.5, fill: C.sub });
      TX(lg, 84, 380, "its gradients can be fooled off-manifold", { "font-size": 12.5, fill: C.dim });

      var rg = S("g", {}, g);
      box(rg, 505, 165, 395, 230, "#151b23", C.line);
      TX(rg, 529, 197, "Why this hurts", { "font-size": 16, "font-weight": 800, fill: C.red });
      var costs = [
        "a second model must survive heavy noise",
        "two networks trained, validated, served",
        "extra compute at every sampling step",
        "samples drift where the classifier likes,"
      ];
      for (var i = 0; i < 4; i++) TX(rg, 529, 232 + i * 30, "·  " + costs[i], { "font-size": 13, fill: C.sub });
      TX(rg, 529, 352, "not where real images live", { "font-size": 13, fill: C.dim });

      var tk = S("g", {}, g);
      box(tk, 60, 415, 840, 58, "#122a24", C.teal);
      TX(tk, 480, 440, "can the diffusion model supply its own classifier?", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(tk, 480, 462, "Bayes says the ratio of its two densities already is one", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          lg.setAttribute("opacity", seg(t, 0.04, 0.18));
          reveal(a1, seg(t, 0.18, 0.3));
          reveal(a2, seg(t, 0.18, 0.3));
          rg.setAttribute("opacity", seg(t, 0.34, 0.5));
          tk.setAttribute("opacity", seg(t, 0.62, 0.78));
        }
      };
    });

  /* ============ scene 2 — Bayes hides the classifier inside ============ */
  step("Since the marginal density p(z) is the mixture over classes, the ratio of conditional to unconditional " +
       "density is a valid class posterior - an implicit classifier with no second network: it is just the two " +
       "predictions the diffusion network already makes.",
    "implicit classifier: pⁱ(c|z) ∝ p(z|c) / p(z) — no new training",
    function (g) {
      TX(g, 60, 140, "Bayes hides the classifier inside the model", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var b1 = S("g", {}, g);
      box(b1, 100, 170, 300, 56, "#1c2530", C.blue);
      TX(b1, 250, 194, "p(zλ | c)", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(b1, 250, 214, "conditional density", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var b2 = S("g", {}, g);
      box(b2, 100, 250, 300, 56, "#1c2530", C.slate);
      TX(b2, 250, 274, "p(zλ)", { "font-size": 15, "font-weight": 700, fill: C.slate, "text-anchor": "middle" });
      TX(b2, 250, 294, "unconditional density", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });

      var r = S("g", {}, g);
      var r1 = arrowLine(r, 400, 198, 496, 226, C.blue);
      var r2 = arrowLine(r, 400, 278, 496, 250, C.slate);
      box(r, 500, 205, 190, 60, "#241c30", C.purple);
      TX(r, 595, 230, "pⁱ(c | zλ)  ∝  p(zλ|c) / p(zλ)", { "font-size": 12.5, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(r, 595, 250, "a valid class posterior", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });

      var t = S("g", {}, g);
      var t1 = arrowLine(t, 690, 235, 736, 235, C.teal);
      box(t, 740, 205, 160, 60, "#122a24", C.teal);
      TX(t, 820, 230, "implicit classifier", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(t, 820, 250, "already inside the net", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });

      var eq = S("g", {}, g);
      TX(eq, 480, 360, "∇ log pⁱ(c|zλ)  =  −(1/σλ) · [ ε*(zλ, c) − ε*(zλ) ]", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(eq, 480, 386, "the classifier's score is the DIFFERENCE of two denoiser outputs", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      var st = S("g", {}, g);
      box(st, 60, 415, 840, 58, "#151b23", C.line);
      TX(st, 480, 440, "one network, one weight set, two densities", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(st, 480, 462, "the classifier that guidance needs is free at training time", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t2) {
          b1.setAttribute("opacity", seg(t2, 0.04, 0.14));
          b2.setAttribute("opacity", seg(t2, 0.12, 0.22));
          reveal(r1, seg(t2, 0.24, 0.36));
          reveal(r2, seg(t2, 0.24, 0.36));
          r.setAttribute("opacity", 1);
          t1.setAttribute("opacity", seg(t2, 0.42, 0.52));
          t.setAttribute("opacity", seg(t2, 0.42, 0.56));
          eq.setAttribute("opacity", seg(t2, 0.6, 0.74));
          st.setAttribute("opacity", seg(t2, 0.8, 0.94));
        }
      };
    });

  /* ============ scene 3 — the extrapolation, with toy numbers ============ */
  step("Substituting the implicit classifier collapses guidance into one linear extrapolation of the two noise " +
       "predictions. Toy step: conditional says 0.2, unconditional says 0.5; at w = 3 the guided prediction is " +
       "4(0.2) - 3(0.5) = -0.7 - far past the conditional, aiming hard at the class.",
    "ε̃ = (1+w)·ε_c − w·ε_u : one scalar w moves the prediction, not a network",
    function (g) {
      TX(g, 60, 140, "Guidance = one extrapolation on the noise prediction", { "font-size": 20, "font-weight": 800, fill: C.ink });
      TX(g, 480, 172, "ε̃  =  (1+w) · ε_c  −  w · ε_u", { "font-size": 22, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });

      var ax = S("g", {}, g);
      var ln = arrowLine(ax, 140, 265, 820, 265, C.dim, 1.5);
      var ticks = [-1, -0.5, 0, 0.5, 1], i;
      for (i = 0; i < 5; i++) {
        var tx2 = 480 + ticks[i] * 300;
        S("line", { x1: tx2, y1: 259, x2: tx2, y2: 271, stroke: C.dim, "stroke-width": 1.5 }, ax);
        TX(ax, tx2, 292, String(ticks[i]), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }

      var ds = S("g", {}, g);
      dot(ds, 630, 265, C.orange);
      TX(ds, 630, 238, "ε_u = 0.5", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      dot(ds, 540, 265, C.blue);
      TX(ds, 540, 318, "ε_c = 0.2", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });

      var ar = S("g", {}, g);
      var a1 = arrowLine(ar, 630, 265, 540, 265, C.orange, 2.5);
      var a2 = arrowLine(ar, 540, 265, 270, 265, C.teal, 2.5);

      var mv = S("g", {}, g);
      var md = dot(mv, 540, 265, C.teal, 9);
      var ml = TX(mv, 540, 232, "ε̃(w)", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var wr = TX(mv, 540, 350, "w = 0", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });

      var st = S("g", {}, g);
      box(st, 60, 400, 840, 62, "#151b23", C.line);
      TX(st, 480, 426, "w = 0 is plain conditional sampling; every unit of w pushes", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(st, 480, 448, "the prediction away from the unconditional pass, toward the class", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });

      function place(x, wtxt) {
        md.setAttribute("cx", x);
        ml.setAttribute("x", x);
        wr.setAttribute("x", x);
        wr.textContent = wtxt;
      }
      return {
        update: function (t) {
          reveal(ln, seg(t, 0.04, 0.16));
          ds.setAttribute("opacity", seg(t, 0.16, 0.28));
          mv.setAttribute("opacity", seg(t, 0.28, 0.38));
          var e1 = seg(t, 0.42, 0.58), e2 = seg(t, 0.66, 0.84);
          var x = 540 + (450 - 540) * e1 + (270 - 450) * e2;
          place(x, e2 > 0.5 ? "w = 3" : e1 > 0.5 ? "w = 1" : "w = 0");
          reveal(a1, seg(t, 0.36, 0.5));
          reveal(a2, seg(t, 0.55, 0.8));
          st.setAttribute("opacity", seg(t, 0.84, 0.96));
        }
      };
    });

  /* ============ scene 4 — joint training with label dropout ============ */
  step("One loss trains both modes: the class is replaced by an empty token with probability p_uncond, so the " +
       "same weights learn the conditional prediction and the unconditional one. Ablation: p_uncond = 0.5 is " +
       "consistently worse; 0.1 and 0.2 perform equally.",
    "Algorithm 1: drop the label at random; the same MSE trains both slices",
    function (g) {
      TX(g, 60, 140, "Training: one network learns both modes", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var f = S("g", {}, g);
      box(f, 60, 190, 170, 56, "#1c2530", C.slate);
      TX(f, 145, 214, "(x, c) ~ p(x, c)", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
      TX(f, 145, 232, "image + label", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var f1 = arrowLine(f, 230, 218, 276, 218, C.dim);
      box(f, 280, 190, 200, 56, "#241c30", C.purple);
      TX(f, 380, 214, "c ← ∅  w.p. p_uncond", { "font-size": 12.5, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(f, 380, 232, "label dropout", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      var f2 = arrowLine(f, 480, 218, 526, 218, C.dim);
      box(f, 530, 190, 180, 56, "#1c2530", C.slate);
      TX(f, 620, 214, "zλ = αλ x + σλ ε", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
      TX(f, 620, 232, "corrupt once", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var f3 = arrowLine(f, 710, 218, 756, 218, C.dim);
      box(f, 760, 190, 140, 56, "#122a24", C.teal);
      TX(f, 830, 214, "MSE vs ε", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(f, 830, 232, "one loss", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });

      var s = S("g", {}, g);
      var s1 = arrowLine(s, 340, 246, 300, 316, C.blue);
      var s2 = arrowLine(s, 420, 246, 660, 316, C.slate);
      box(s, 170, 320, 260, 52, "#1c2530", C.blue);
      TX(s, 300, 342, "keeps c: learns ε_θ(zλ, c)", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
      TX(s, 300, 360, "the conditional slice", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      box(s, 530, 320, 260, 52, "#1c2530", C.slate);
      TX(s, 660, 342, "drops c: learns ε_θ(zλ)", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
      TX(s, 660, 360, "the unconditional slice", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });

      var st = S("g", {}, g);
      box(st, 60, 415, 840, 58, "#151b23", C.line);
      TX(st, 480, 440, "p_uncond = 0.5 hurts; 0.1 and 0.2 tie (Table 1, Figure 4)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(st, 480, 462, "∅ is just another condition - the unconditional mode is a slice, not a head", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          f.setAttribute("opacity", seg(t, 0.04, 0.16));
          reveal(f1, seg(t, 0.12, 0.2));
          reveal(f2, seg(t, 0.2, 0.28));
          reveal(f3, seg(t, 0.28, 0.36));
          reveal(s1, seg(t, 0.4, 0.54));
          reveal(s2, seg(t, 0.46, 0.6));
          s.setAttribute("opacity", seg(t, 0.4, 0.62));
          st.setAttribute("opacity", seg(t, 0.7, 0.86));
        }
      };
    });

  /* ============ scene 5 — sampling: two passes per step ============ */
  step("Sampling runs the same weights twice per reverse step - once conditioned, once not - combines them, " +
       "denoises, and steps. The cost is explicit: two evaluations per step, so the 128x128 study sweeps the " +
       "step count T and finds T = 256 the balance point.",
    "Algorithm 2: ε̃ = (1+w)ε_c − wε_u, then one denoise + reverse step",
    function (g) {
      TX(g, 60, 140, "Sampling: two passes per step, one dial", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var p = S("g", {}, g);
      box(p, 60, 210, 120, 50, "#1c2530", C.slate);
      TX(p, 120, 240, "z_t", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var c1 = arrowLine(p, 180, 222, 246, 194, C.blue);
      var c2 = arrowLine(p, 180, 248, 246, 276, C.slate);
      box(p, 250, 170, 200, 48, "#1c2530", C.blue);
      TX(p, 350, 199, "ε_θ(z_t, c)", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      box(p, 250, 252, 200, 48, "#1c2530", C.slate);
      TX(p, 350, 281, "ε_θ(z_t)", { "font-size": 13, "font-weight": 700, fill: C.slate, "text-anchor": "middle" });
      var m1 = arrowLine(p, 450, 194, 516, 222, C.blue);
      var m2 = arrowLine(p, 450, 276, 516, 248, C.slate);
      box(p, 520, 210, 210, 50, "#122a24", C.teal);
      TX(p, 625, 232, "ε̃ = (1+w)ε_c − wε_u", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(p, 625, 250, "extrapolate", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      var m3 = arrowLine(p, 730, 235, 776, 235, C.teal);
      box(p, 780, 210, 130, 50, "#1c2530", C.slate);
      TX(p, 845, 232, "x̃ = (z−σε̃)/α", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(p, 845, 250, "denoise", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var lp = arrowLine(p, 845, 260, 845, 320, C.dim, 1.5);
      var lp2 = arrowLine(p, 845, 320, 120, 320, C.dim, 1.5);
      var lp3 = arrowLine(p, 120, 320, 120, 282, C.dim, 1.5);
      var lp4 = head(p, 120, 278, C.dim);
      lp4.setAttribute("transform", "rotate(-90 120 278)");
      TX(p, 480, 342, "repeat for t = 1..T; return x̃ at the last step", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });

      var cA = S("g", {}, g);
      box(cA, 60, 380, 410, 80, "#151b23", C.line);
      TX(cA, 84, 408, "cost: 2 model evaluations per step", { "font-size": 13.5, "font-weight": 700, fill: C.orange });
      TX(cA, 84, 430, "T sweep {128, 256, 1024}: T=256 balances quality", { "font-size": 12, fill: C.sub });
      TX(cA, 84, 448, "vs speed; T=128 loses to ADM-G on FID", { "font-size": 12, fill: C.sub });
      var cB = S("g", {}, g);
      box(cB, 490, 380, 410, 80, "#151b23", C.line);
      TX(cB, 514, 408, "guidance adds no parameters", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
      TX(cB, 514, 430, "same weights, two calls per step; the only", { "font-size": 12, fill: C.sub });
      TX(cB, 514, 448, "new knob is the scalar w", { "font-size": 12, fill: C.sub });

      return {
        update: function (t) {
          reveal(c1, seg(t, 0.04, 0.12));
          reveal(c2, seg(t, 0.08, 0.16));
          reveal(m1, seg(t, 0.18, 0.28));
          reveal(m2, seg(t, 0.22, 0.32));
          reveal(m3, seg(t, 0.34, 0.42));
          p.setAttribute("opacity", seg(t, 0.02, 0.44));
          reveal(lp, seg(t, 0.46, 0.56));
          reveal(lp2, seg(t, 0.54, 0.68));
          reveal(lp3, seg(t, 0.66, 0.74));
          lp4.setAttribute("opacity", seg(t, 0.72, 0.78));
          cA.setAttribute("opacity", seg(t, 0.76, 0.88));
          cB.setAttribute("opacity", seg(t, 0.84, 0.96));
        }
      };
    });

  /* ============ scene 6 — headline: one dial, measured ============ */
  step("The trade-off is one monotone dial. Over w in {0, 0.1, ..., 4} with 50,000 samples per setting, FID " +
       "falls to its best near w = 0.1-0.3 while IS climbs monotonically; at 128x128 the guided model beats " +
       "classifier-guided ADM-G (FID 2.43 vs 2.97) and BigGAN-deep at w = 4 - with no second network.",
    "headline: freeze nothing, train nothing extra - guidance is (1+w)ε_c − wε_u",
    function (g) {
      TX(g, 60, 140, "The headline: guidance is one dial, not a second model", { "font-size": 20, "font-weight": 800, fill: C.ink });

      function chart(gx, gy, title, color) {
        box(g, gx, gy, 400, 250, "#151b23", C.line);
        TX(g, gx + 200, gy + 28, title, { "font-size": 14, "font-weight": 800, fill: color, "text-anchor": "middle" });
        arrowLine(g, gx + 40, gy + 220, gx + 370, gy + 220, C.dim, 1.5);
        arrowLine(g, gx + 40, gy + 220, gx + 40, gy + 44, C.dim, 1.5);
        TX(g, gx + 40, gy + 238, "w = 0", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
        TX(g, gx + 370, gy + 238, "w = 4", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      chart(60, 155, "FID ↓  vs w  (64², p_uncond=0.1)", C.teal);
      chart(500, 155, "IS ↑  vs w  (64², p_uncond=0.1)", C.orange);

      function px(w) { return 100 + w * 82.5; }
      var fid = [[0, 1.80], [0.1, 1.55], [0.2, 2.04], [0.3, 3.03], [4, 26.22]];
      var isc = [[0, 53.71], [0.1, 66.11], [0.2, 78.91], [0.3, 92.8], [4, 260.2]];
      var pl = poly(g, fid.map(function (p) { return [px(p[0]), 375 - p[1] * 7]; }), C.teal);
      var pr = poly(g, isc.map(function (p) { return [px(p[0]) + 440, 375 - p[1] * 0.68]; }), C.orange);
      var n1 = TX(g, 280, 340, "best FID near w = 0.1-0.3", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var n2 = TX(g, 700, 300, "IS climbs to 260 at w = 4", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });

      var cards = S("g", {}, g);
      var data = [
        ["2", "passes per step"],
        ["0 → 4", "guidance weight w"],
        ["2.43", "FID @ 128x128, w=0.3"],
        ["0", "extra networks"]
      ];
      for (var i = 0; i < 4; i++) {
        var cx = 60 + i * 213;
        box(cards, cx, 420, 200, 60, "#122a24", C.teal);
        TX(cards, cx + 100, 446, data[i][0], { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
        TX(cards, cx + 100, 466, data[i][1], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      }

      return {
        update: function (t) {
          var plLen = pl.getTotalLength(), prLen = pr.getTotalLength();
          pl.setAttribute("stroke-dasharray", plLen);
          pl.setAttribute("stroke-dashoffset", plLen * (1 - seg(t, 0.1, 0.45)));
          pr.setAttribute("stroke-dasharray", prLen);
          pr.setAttribute("stroke-dashoffset", prLen * (1 - seg(t, 0.3, 0.65)));
          n1.setAttribute("opacity", seg(t, 0.45, 0.6));
          n2.setAttribute("opacity", seg(t, 0.65, 0.8));
          cards.setAttribute("opacity", seg(t, 0.78, 0.94));
        }
      };
    });

  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Ho & Salimans 2022 (arXiv): Classifier-Free Diffusion Guidance", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One network predicts conditional and unconditional noise; guidance extrapolates between them — no classifier needed.",
      { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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