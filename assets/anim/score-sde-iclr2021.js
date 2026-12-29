/* score-sde-iclr2021 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/bart-acl2020.js and assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/score-sde-iclr2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* deterministic pseudo-random (fixed seed, same every load) */
  function makeRnd(seed) {
    return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  }

  /* ============ scene 1 — forward SDE ============ */
  step("The forward SDE injects noise until data is indistinguishable from a Gaussian prior — closed-form kernel, zero parameters.",
    "Sec. 3-4: the forward process has no learnable parameters; SMLD uses a VE-SDE, DDPM a VP-SDE",
    function (g) {
      TX(g, 60, 126, "Forward process: data dissolves into the Gaussian prior", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var rnd = makeRnd(7), N = 14, i;
      var dots = [];
      for (i = 0; i < N; i++) {
        var lx = 115 + rnd() * 150, ly = 165 + rnd() * 135;   /* tight data cluster */
        var rx = 615 + rnd() * 205, ry = 155 + rnd() * 155;   /* wide Gaussian cloud */
        dots.push({
          c: S("circle", { cx: lx, cy: ly, r: 4.5, fill: C.teal, opacity: 0 }, g),
          lx: lx, ly: ly, rx: rx, ry: ry, d: i * 0.05
        });
      }
      TX(g, 190, 330, "x ~ data (images)", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      TX(g, 715, 342, "prior: pure Gaussian noise", { "font-size": 14, "text-anchor": "middle", fill: C.blue });
      S("rect", { x: 230, y: 362, width: 500, height: 64, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 480, 388, "dx = f(x,t) dt + g(t) dw   — kernel is a closed-form Gaussian", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      TX(g, 480, 412, "p(x̃ | x) = N(mean(x), var(t) · I) — sampling never touches the network", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      return {
        update: function (t) {
          var fade = clamp(t * 5, 0, 1), i;
          for (i = 0; i < N; i++) {
            var p = ease(clamp(t * 1.6 - dots[i].d, 0, 1));
            var x = dots[i].lx + (dots[i].rx - dots[i].lx) * p;
            var y = dots[i].ly + (dots[i].ry - dots[i].ly) * p;
            dots[i].c.setAttribute("cx", x);
            dots[i].c.setAttribute("cy", y);
            dots[i].c.setAttribute("fill", p < 0.5 ? C.teal : C.blue);
            dots[i].c.setAttribute("opacity", fade * 0.92);
          }
        }
      };
    });

  /* ============ scene 2 — score network ============ */
  step("A score network learns the uphill direction of log density at every noise level; training is denoising score matching.",
    "Eq. (16): score matching by denoising — regress s_θ on the known kernel gradient of perturbed data",
    function (g) {
      TX(g, 60, 126, "One network learns the score field ∇ₓ log pₜ(x) — every arrow points uphill", { "font-size": 16, "font-weight": 700, fill: C.purple });
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "arrS1", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.purple }, mk);
      /* two-mode density curve */
      function bump(x) {
        return 115 * Math.exp(-Math.pow(x - 210, 2) / (2 * 52 * 52)) +
               78 * Math.exp(-Math.pow(x - 460, 2) / (2 * 58 * 58));
      }
      var d = "M 80 330", x, i;
      for (x = 80; x <= 600; x += 8) d += " L " + x + " " + (330 - bump(x)).toFixed(1);
      S("path", { d: d, stroke: C.teal, "stroke-width": 2.5, fill: "none", opacity: 0.9 }, g);
      S("line", { x1: 60, y1: 330, x2: 620, y2: 330, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 210, 176, "mode A", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 460, 226, "mode B", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      /* score arrows: on slopes, pointing toward the nearer mode */
      var arrows = [];
      var ax = [120, 165, 300, 390, 540, 580], ad = [1, 1, 1, -1, -1, -1];
      for (i = 0; i < ax.length; i++) {
        var y0 = 330 - bump(ax[i]) - 16, len = 42 * ad[i];
        arrows.push(S("line", { x1: ax[i], y1: y0, x2: ax[i] + len, y2: y0,
          stroke: C.purple, "stroke-width": 2.5, "marker-end": "url(#arrS1)", opacity: 0 }, g));
      }
      /* right card: training + toy number */
      S("rect", { x: 645, y: 148, width: 255, height: 182, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 661, 178, "Score network s_θ(x, t)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 661, 206, "denoising score matching:", { "font-size": 13, fill: C.sub });
      TX(g, 661, 230, "E[ ‖s_θ(x̃,t) − target‖² ]", { "font-size": 14, "font-weight": 700, fill: C.purple });
      TX(g, 661, 258, "toy: data = point x₀ = 3", { "font-size": 13, fill: C.sub });
      TX(g, 661, 282, "at x̃ = 1 the score is +1.2966", { "font-size": 13, fill: C.orange });
      TX(g, 661, 306, "→ push right, back toward data", { "font-size": 13, fill: C.dim });
      TX(g, 60, 380, "The score is the gradient of log density: from any noisy sample it points toward higher-probability regions.", { "font-size": 14, fill: C.sub });
      TX(g, 60, 406, "Training perturbs data by known noise, so the regression target is known — no samples from the model needed.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e = clamp(t * 3, 0, 1), i;
          for (i = 0; i < arrows.length; i++) arrows[i].setAttribute("opacity", clamp(t * 2.6 - i * 0.22, 0, 1));
          return e;
        }
      };
    });

  /* ============ scene 3 — reverse SDE / probability flow ODE ============ */
  step("The probability flow ODE runs the same score field backwards: deterministic sampling with exactly the same marginals.",
    "Eq. (21): probability flow ODE — same marginals as the reverse SDE, so log-likelihoods are exact",
    function (g) {
      TX(g, 60, 126, "Run it backwards: the ODE carries noise back to data — no noise at sampling time", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "arrS3", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
      var pathD = "M 800 175 C 640 135, 420 330, 185 372";
      S("path", { d: pathD, stroke: C.grey, "stroke-width": 3, fill: "none", "stroke-dasharray": "5 8" }, g);
      var prog = S("path", { d: pathD, stroke: C.orange, "stroke-width": 3.5, fill: "none" }, g);
      var len = prog.getTotalLength();
      prog.setAttribute("stroke-dasharray", len);
      prog.setAttribute("stroke-dashoffset", len);
      var part = S("circle", { cx: 800, cy: 175, r: 9, fill: C.orange, opacity: 0 }, g);
      TX(g, 812, 152, "x_T ~ Gaussian prior", { "font-size": 14, "text-anchor": "end", fill: C.blue });
      TX(g, 175, 402, "sample x₀", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      S("rect", { x: 60, y: 150, width: 360, height: 118, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 78, 180, "reverse SDE (stochastic):", { "font-size": 13, fill: C.sub });
      TX(g, 78, 204, "dx = [f − g²∇log pₜ] dt + g dw̄", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(g, 78, 232, "flow ODE (deterministic, no noise):", { "font-size": 13, fill: C.sub });
      TX(g, 78, 256, "dx = [f − ½ g² ∇log pₜ] dt", { "font-size": 15, "font-weight": 700, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 500, c: C.orange, label: "flow-ODE function evals" },
        { x: 780, c: C.grey, label: "SDE steps for same quality" }
      ]);
      function bez(p0, p1, p2, p3, u) {
        var v = 1 - u;
        return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3;
      }
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.25, 0, 1));
          part.setAttribute("cx", bez(800, 640, 420, 185, p));
          part.setAttribute("cy", bez(175, 135, 330, 372, p));
          part.setAttribute("opacity", clamp(t * 6, 0, 1));
          prog.setAttribute("stroke-dashoffset", len * (1 - p));
          ctr.set([String(Math.round(14 * p)), String(Math.round(548 * p))]);
        }
      };
    });

  /* ============ scene 4 — predictor-corrector ============ */
  step("Predictor and corrector are complementary: PC1000 halves the predictor steps and still beats both components alone.",
    "Table 1: CIFAR-10 FID ×1000 — P = SMLD predictor steps, C = Langevin corrector steps, PC = both",
    function (g) {
      TX(g, 60, 126, "Split the compute: predictor + corrector beats either alone", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var rows = [
        { name: "SMLD-VE predictor only (P2000)", v: 4.88, c: C.blue },
        { name: "Langevin corrector only (C2000)", v: 20.43, c: C.red },
        { name: "predictor-corrector (PC1000)", v: 3.62, c: C.teal }
      ];
      TX(g, 60, 156, "CIFAR-10 FID ×1000 (lower is better)", { "font-size": 14, fill: C.sub });
      var bars = [], i, y = 178;
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y + 19, rows[i].name, { "font-size": 14, fill: C.sub });
        bars.push({
          r: S("rect", { x: 330, y: y, width: 0, height: 26, rx: 5, fill: rows[i].c, opacity: 0.92 }, g),
          v: TX(g, 340, y + 18, "", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 })
        });
        y += 46;
      }
      var n1 = TX(g, 60, 340, "Corrector-only never converges: FID 20.43 after 2000 Langevin steps.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 368, "PC1000 = 1000 predictor + 200 corrector steps → FID 3.62, better than both.", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var i;
          for (i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 2.4 - i * 0.3, 0, 1));
            bars[i].r.setAttribute("width", rows[i].v / 22 * 480 * f);
            bars[i].v.setAttribute("opacity", f);
            bars[i].v.textContent = (rows[i].v * f).toFixed(2);
            bars[i].v.setAttribute("x", 340 + rows[i].v / 22 * 480 * f);
          }
          n1.setAttribute("opacity", clamp(t * 2.2 - 0.8, 0, 1));
          n2.setAttribute("opacity", clamp(t * 2.2 - 1.2, 0, 1));
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("One framework, three records: best FID/IS on unconditional CIFAR-10 and exact likelihoods via the flow ODE.",
    "Tables 2-3: NCSN++ continuous deep VE on CIFAR-10; NLL from continuous deep sub-VP (exact, change of variables)",
    function (g) {
      TX(g, 60, 126, "Headline: state of the art on CIFAR-10, exact likelihoods on the side", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "CIFAR-10 FID" },
        { x: 480, c: C.orange, label: "Inception Score" },
        { x: 760, c: C.blue, label: "bits/dim (exact NLL)" }
      ]);
      var rows = [
        { name: "Score-SDE (this paper)", v: 2.20, c: C.teal },
        { name: "StyleGAN2-ADA", v: 2.92, c: C.orange },
        { name: "DDPM", v: 3.17, c: C.blue }
      ];
      TX(g, 60, 180, "Unconditional CIFAR-10 FID (lower is better)", { "font-size": 14, fill: C.sub });
      var bars = [], y = 200, i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y + 19, rows[i].name, { "font-size": 14, fill: rows[i].c });
        bars.push({
          r: S("rect", { x: 300, y: y, width: 0, height: 26, rx: 5, fill: rows[i].c, opacity: 0.92 }, g),
          v: TX(g, 310, y + 18, "", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 })
        });
        y += 44;
      }
      var n1 = TX(g, 60, 350, "FID 2.20 / IS 9.89 — record unconditional CIFAR-10 numbers at the time.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 378, "NLL 2.99 bits/dim is exact — computed from the flow ODE, no ELBO needed.", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e0 = clamp(t * 2.2, 0, 1), i;
          for (i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 2.4 - i * 0.3, 0, 1));
            bars[i].r.setAttribute("width", rows[i].v / 3.4 * 500 * f);
            bars[i].v.setAttribute("opacity", f);
            bars[i].v.textContent = (rows[i].v * f).toFixed(2);
            bars[i].v.setAttribute("x", 310 + rows[i].v / 3.4 * 500 * f);
          }
          ctr.set([(2.20 * ease(e0)).toFixed(2), (9.89 * ease(e0)).toFixed(2), (2.99 * ease(e0)).toFixed(2)]);
          n1.setAttribute("opacity", clamp(t * 2.2 - 0.9, 0, 1));
          n2.setAttribute("opacity", clamp(t * 2.2 - 1.3, 0, 1));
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
    TX(svg, 40, 54, "How score-based SDEs generate images", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Learn the score of every noise level, run it backwards — records on CIFAR-10 and exact likelihoods.", { "font-size": 17, fill: C.sub });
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