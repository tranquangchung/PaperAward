/* PaperAward animation — Sinkhorn Distances: lightspeed optimal transport,
   id: sinkhorn-nips2013.  Engine: vanilla JS + inline SVG, 6 scenes. */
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
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }

  /* Scene 1 — two histograms and a ground metric */
  step("Step 1: two histograms r and c live on the probability simplex, and a ground metric M prices every move from bin i to bin j. Optimal transport asks for the cheapest plan that moves r onto c.",
    "EMD compares histograms by the cheapest mass-move plan - but solving it is a linear program.",
    function (g) {
      TX(g, 40, 128, "Two histograms, one cost matrix", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var rb = [], cb = [], i;
      for (i = 0; i < 5; i++) rb.push(S("rect", { x: 80 + i * 34, y: 380, width: 24, height: 0, fill: C.blue, rx: 3 }, g));
      for (i = 0; i < 5; i++) cb.push(S("rect", { x: 640 + i * 34, y: 380, width: 24, height: 0, fill: C.teal, rx: 3 }, g));
      TX(g, 80, 412, "r: MNIST pixels", { "font-size": 14, fill: C.sub });
      TX(g, 640, 412, "c: MNIST pixels", { "font-size": 14, fill: C.sub });
      arrow(g, 300, 260, 600, 260, C.orange);
      TX(g, 372, 240, "ground metric M", { "font-size": 15, fill: C.orange });
      TX(g, 330, 300, "cost of moving 1 unit:  m(i,j)", { "font-size": 13.5, fill: C.dim });
      var dot = S("circle", { cx: 300, cy: 260, r: 6, fill: C.orange }, g);
      var base = [150, 95, 60, 115, 80], cbase = [120, 70, 105, 80, 60];
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.6, 0, 1));
          for (var k = 0; k < 5; k++) {
            var h1 = base[k] * e, h2 = cbase[k] * e;
            rb[k].setAttribute("y", 380 - h1); rb[k].setAttribute("height", h1);
            cb[k].setAttribute("y", 380 - h2); cb[k].setAttribute("height", h2);
          }
          dot.setAttribute("cx", 300 + 300 * ease(clamp((t - 0.55) * 2.2, 0, 1)));
        }
      };
    });

  /* Scene 2 — the transportation polytope and its LP vertices */
  step("Step 2: every coupling of r and c is a point of the transportation polytope U(r,c). Exact EMD minimizes the cost over it - a linear program whose optima sit at vertices, so plans are sparse and quasi-deterministic.",
    "LP optima are vertices: plans with at most 2d-1 nonzeros, quasi-deterministic, and slow to find.",
    function (g) {
      TX(g, 40, 128, "Exact EMD = a linear program on U(r,c)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var hex = "320,140 450,215 450,365 320,440 190,365 190,215";
      S("polygon", { points: hex, fill: "#131a22", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 236, 470, "U(r,c): all couplings of r and c", { "font-size": 14, fill: C.sub });
      var mid = S("circle", { cx: 320, cy: 290, r: 5, fill: C.dim }, g);
      TX(g, 292, 268, "interior: blurred plans", { "font-size": 12.5, fill: C.dim });
      var dot = S("circle", { cx: 320, cy: 290, r: 7, fill: C.red }, g);
      var lab = TX(g, 470, 372, "vertex P: sparse plan", { "font-size": 14, fill: C.red });
      S("rect", { x: 560, y: 170, width: 330, height: 96, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 580, 200, "Linear program", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 580, 224, "min  <P, M>  s.t.  P1 = r, P'1 = c", { "font-size": 13.5, fill: C.sub });
      TX(g, 580, 248, "solvers choke past d = 512 bins", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.4, 0, 1));
          dot.setAttribute("cx", 320 + 130 * e);
          dot.setAttribute("cy", 290 - 75 * e);
          lab.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
          mid.setAttribute("opacity", 1 - 0.5 * e);
        }
      };
    });

  /* Scene 3 — the entropic KL ball inside the polytope */
  step("Step 3: entropic regularization keeps only couplings within KL distance alpha of the independence table rc^T - an entropy ball around the product plan. The Sinkhorn distance is the cheapest plan inside that ball.",
    "The Sinkhorn distance: cheapest plan inside the ball, between independence and EMD.",
    function (g) {
      TX(g, 40, 128, "Blur the feasible set: a KL ball around rcᵀ", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var hex = "320,140 450,215 450,365 320,440 190,365 190,215";
      S("polygon", { points: hex, fill: "#131a22", stroke: C.line, "stroke-width": 2 }, g);
      var ell = S("ellipse", { cx: 320, cy: 290, rx: 0, ry: 0, fill: C.red, "fill-opacity": 0.16, stroke: C.red, "stroke-width": 2.5 }, g);
      S("circle", { cx: 320, cy: 290, r: 5, fill: C.teal }, g);
      TX(g, 332, 284, "rcᵀ", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var line = S("line", { x1: 190, y1: 290, x2: 450, y2: 290, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, g);
      var star = S("circle", { cx: 190, cy: 290, r: 6, fill: C.orange, stroke: "#fff", "stroke-width": 1.5 }, g);
      TX(g, 560, 200, "U_α(r,c) =", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(g, 560, 226, "{ P ∈ U(r,c) : KL(P‖rcᵀ) ≤ α }", { "font-size": 14.5, fill: C.ink });
      TX(g, 560, 262, "d_M,α(r,c) = ⟨P*, M⟩", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(g, 560, 292, "α = 0:  only rcᵀ  →  rᵀMc", { "font-size": 13.5, fill: C.sub });
      TX(g, 560, 316, "α large:  back to exact EMD", { "font-size": 13.5, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.5, 0, 1));
          ell.setAttribute("rx", 118 * e);
          ell.setAttribute("ry", 74 * e);
          var p = ease(clamp((t - 0.45) * 2, 0, 1));
          var ang = -2.4 + 1.5 * p;
          star.setAttribute("cx", 320 + 118 * Math.cos(ang));
          star.setAttribute("cy", 290 + 74 * Math.sin(ang));
          var sx = 320 + 118 * Math.cos(ang), sy = 290 + 74 * Math.sin(ang);
          var tx = -118 * Math.sin(ang), ty = 74 * Math.cos(ang);
          var tn = Math.sqrt(tx * tx + ty * ty) || 1;
          line.setAttribute("x1", sx - 120 * tx / tn);
          line.setAttribute("y1", sy - 120 * ty / tn);
          line.setAttribute("x2", sx + 120 * tx / tn);
          line.setAttribute("y2", sy + 120 * ty / tn);
        }
      };
    });

  /* Scene 4 — Sinkhorn-Knopp alternating scalings */
  step("Step 4: the dual problem P^λ = argmin <P,M> - (1/λ)h(P) has a closed form, diag(u) e^{-λM} diag(v). Sinkhorn-Knopp finds u and v by alternating row and column rescalings of the kernel K = e^{-λM}.",
    "Each iteration is one matrix-vector product with K = e^{-λM}: O(d^2), vectorizable, GPU-friendly.",
    function (g) {
      TX(g, 40, 128, "Sinkhorn-Knopp: alternate row and column scaling", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var n = 6, x0 = 400, y0 = 160, cell = 46;
      var cells = [], ub = [], vb = [], i, j;
      for (i = 0; i < n; i++) {
        for (j = 0; j < n; j++) {
          cells.push({ e: S("rect", { x: x0 + j * cell, y: y0 + i * cell, width: cell - 4, height: cell - 4, rx: 4, fill: C.purple, "fill-opacity": 0.05 }, g), pat: Math.exp(-0.9 * Math.abs(i - j)) });
        }
      }
      for (i = 0; i < n; i++) ub.push(S("rect", { x: x0 - 26, y: y0 + i * cell, width: 18, height: cell - 4, rx: 3, fill: C.blue }, g));
      for (j = 0; j < n; j++) vb.push(S("rect", { x: x0 + j * cell, y: y0 + n * cell + 8, width: cell - 4, height: 18, rx: 3, fill: C.teal }, g));
      TX(g, x0 - 30, y0 - 14, "u (rows)", { "font-size": 13, fill: C.blue });
      TX(g, x0 + n * cell - 60, y0 + n * cell + 48, "v (cols)", { "font-size": 13, fill: C.teal });
      var cnt = TX(g, 60, 200, "iteration 1 / 20", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 60, 232, "K = e^{-λM} fixed;", { "font-size": 14, fill: C.sub });
      TX(g, 60, 254, "only u and v move", { "font-size": 14, fill: C.sub });
      TX(g, 60, 292, "P^λ = diag(u) K diag(v)", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(g, 60, 322, "entropy drops as λ grows", { "font-size": 13.5, fill: C.dim });
      return {
        update: function (t) {
          var it = 1 + Math.floor(clamp(t, 0, 1) * 19);
          cnt.textContent = "iteration " + it + " / 20";
          var damp = 1 - 0.75 * clamp((it - 1) / 19, 0, 1);
          for (var a = 0; a < n; a++) {
            var u = 1 + 0.45 * damp * Math.sin(it * 1.3 + a);
            ub[a].setAttribute("height", (cell - 4) * clamp(u / 2, 0.1, 1));
            ub[a].setAttribute("y", y0 + a * cell + (cell - 4) * (1 - clamp(u / 2, 0.1, 1)));
            for (var b = 0; b < n; b++) {
              var v = 1 + 0.45 * damp * Math.cos(it * 1.1 + b);
              vb[b].setAttribute("width", (cell - 4) * clamp(v / 2, 0.1, 1));
              var idx = a * n + b;
              cells[idx].e.setAttribute("fill-opacity", clamp(0.06 + 0.9 * u * v * cells[idx].pat * 0.35, 0.04, 0.95));
            }
          }
        }
      };
    });

  /* Scene 5 — speed: orders of magnitude */
  step("Step 5: the payoff. On histograms sampled uniformly in the simplex, Sinkhorn distances beat public EMD solvers by more than 100,000x at tolerance 0.01, and a GPU adds another order of magnitude.",
    ">100,000x faster than EMD on CPU, one more order on GPU; Rubner's EMD cannot run past d=512.",
    function (g) {
      TX(g, 40, 128, "Speed: orders of magnitude cheaper per distance", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var rows = [
        { y: 190, col: C.red, w: 780, lab: "EMD LP solvers (Rubner, Pele-Werman)", val: "infeasible past d = 512" },
        { y: 270, col: C.blue, w: 210, lab: "Sinkhorn, one CPU core", val: "1x (tolerance 0.01)" },
        { y: 350, col: C.teal, w: 90, lab: "Sinkhorn, GPU (Quadro K5000)", val: ">100,000x vs EMD" }
      ];
      var bars = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        TX(g, 60, rows[i].y - 12, rows[i].lab, { "font-size": 14.5, fill: C.sub });
        bars.push(S("rect", { x: 60, y: rows[i].y, width: 0, height: 34, rx: 5, fill: rows[i].col }, g));
        labs.push(TX(g, 900, rows[i].y - 12, rows[i].val, { "font-size": 13.5, fill: C.dim, "text-anchor": "end" }));
      }
      TX(g, 60, 440, "time per distance, log scale (Figure 4)", { "font-size": 13.5, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp(t * 1.8 - i * 0.25, 0, 1));
            bars[i].setAttribute("width", rows[i].w * e);
            labs[i].setAttribute("opacity", clamp(e * 1.4 - 0.4, 0, 1));
          }
        }
      };
    });

  /* Scene 6 — headline */
  step("Step 6: entropic regularization keeps symmetry and every triangle inequality while turning optimal transport into a few matrix-vector products - a true metric at lightspeed.",
    "Entropic regularization turns optimal transport into a few matrix-vector products.",
    function (g) {
      TX(g, 40, 150, "Entropy makes transport cheap", { "font-size": 30, "font-weight": 800, fill: C.ink });
      var bl = [
        { y: 230, t: "Plan:  P^λ = diag(u) e^{-λM} diag(v) — one kernel, two vectors", col: C.purple },
        { y: 290, t: "Metric:  symmetric, all triangle inequalities (Theorem 1)", col: C.teal },
        { y: 350, t: "Price:  ~10% above EMD — but 100,000x faster (Sections 5.2-5.3)", col: C.orange }
      ];
      var gs = [];
      for (var i = 0; i < bl.length; i++) {
        var gg = S("g", { opacity: 0 }, g);
        S("rect", { x: 60, y: bl[i].y - 22, width: 10, height: 30, rx: 3, fill: bl[i].col }, gg);
        TX(gg, 86, bl[i].y, bl[i].t, { "font-size": 17, fill: C.ink });
        gs.push(gg);
      }
      TX(g, 60, 430, "MNIST: Sinkhorn beats every standard histogram distance, EMD included (Figure 2).", { "font-size": 14.5, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < gs.length; i++) {
            var e = ease(clamp(t * 2.2 - i * 0.3, 0, 1));
            gs[i].setAttribute("opacity", e);
            gs[i].setAttribute("transform", "translate(" + (1 - e) * 24 + ",0)");
          }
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
    TX(svg, 40, 54, "Sinkhorn Distances: Lightspeed Optimal Transport", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Entropic regularization turns the transport LP into matrix scalings - a true metric, orders of magnitude faster.", { "font-size": 16, fill: C.sub });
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