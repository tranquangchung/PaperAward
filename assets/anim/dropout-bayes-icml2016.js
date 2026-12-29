/* dropout-bayes-icml2016 — animated explainer for Gal & Ghahramani,
 * ICML 2016, "Dropout as a Bayesian Approximation: Representing Model
 * Uncertainty in Deep Learning" (arXiv 1506.02142).
 * Scenes: 1 the overconfidence problem; 2 dropout = variational deep-GP
 * inference; 3 MC dropout prediction; 4 the model flags its mistakes;
 * 5 CO2 extrapolation bands; 6 headline — Thompson sampling in the maze.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function arrow(g, x1, y1, x2, y2, col) {
    var grp = S("g", { opacity: 0 }, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }
  function curve(g, pts, col, wdt) {
    var d = "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L");
    return S("path", { d: d, fill: "none", stroke: col, "stroke-width": wdt || 3, "stroke-linecap": "round" }, g);
  }
  function star(g, cx, cy, r, col) {
    var d = "";
    for (var i = 0; i < 10; i++) {
      var rr = i % 2 === 0 ? r : r * 0.45;
      var a = -Math.PI / 2 + i * Math.PI / 5;
      d += (i === 0 ? "M" : "L") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return S("path", { d: d + "Z", fill: col, stroke: C.bg, "stroke-width": 1 }, g);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- scene 1: the overconfidence problem ---- */
  step("One network, one number, total confidence",
    "Step 1 — the problem: standard dropout is confidently wrong at inputs it never saw",
    function (g) {
      var gData = S("g", { opacity: 0 }, g);
      S("line", { x1: 60, y1: 440, x2: 560, y2: 440, stroke: C.line, "stroke-width": 2 }, gData);
      var pts = [];
      for (var x = 70; x <= 350; x += 8) pts.push([x, 280 - 18 * Math.sin((x - 70) / 12)]);
      curve(gData, pts, C.red, 2.5);
      TX(gData, 140, 466, "training data (CO2-like signal)", { "font-size": 14, fill: C.dim });
      var gFlat = S("g", { opacity: 0 }, g);
      S("rect", { x: 350, y: 273, width: 190, height: 12, fill: C.blue, opacity: 0.25 }, gFlat);
      curve(gFlat, [[350, 280], [540, 282]], C.blue, 3);
      TX(gFlat, 445, 262, "flat, tight prediction", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      var gWarn = S("g", { opacity: 0 }, g);
      S("line", { x1: 520, y1: 140, x2: 520, y2: 440, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 6" }, gWarn);
      S("circle", { cx: 520, cy: 281, r: 6, fill: C.red }, gWarn);
      TX(gWarn, 520, 466, "x* far away", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      var cards = S("g", { opacity: 0 }, g);
      box(cards, 600, 140, 320, 140,
        ["standard dropout + weight averaging", "→ flat, tight line at x*", "→ confidently wrong"], C.red);
      box(cards, 600, 320, 320, 130,
        ["softmax is ~0 or ~1", "even for inputs", "never seen in training"], C.orange);
      return {
        update: function (t) {
          gData.setAttribute("opacity", fade(t, 0, 0.25));
          gFlat.setAttribute("opacity", fade(t, 0.3, 0.55));
          gWarn.setAttribute("opacity", fade(t, 0.6, 0.85));
          cards.setAttribute("opacity", fade(t, 0.7, 1));
        }
      };
    });

  /* ---- scene 2: dropout = variational inference in a deep GP ---- */
  step("Masks are the posterior; training is KL minimisation",
    "Step 2 — the idea: dropout before every weight layer = q(ω); training minimises KL(q‖p) = dropout loss",
    function (g) {
      var left = S("g", { opacity: 0 }, g);
      TX(left, 60, 112, "a deep net with dropout before EVERY weight layer", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var cols = [110, 210, 310];
      cols.forEach(function (cx, ci) {
        [170, 215, 260].forEach(function (cy) {
          S("circle", { cx: cx, cy: cy, r: 9, fill: ci === 2 ? C.grey : "#1d2733", stroke: C.teal, "stroke-width": 2 }, left);
        });
        if (ci < 2) {
          [170, 215, 260].forEach(function (cy) {
            S("line", { x1: cx + 10, y1: cy, x2: cols[ci + 1] - 10, y2: cy, stroke: C.dim, "stroke-width": 1.5 }, left);
          });
          S("line", { x1: cx + 55, y1: 150, x2: cx + 55, y2: 280, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "4 5" }, left);
          TX(left, cx + 55, 300, "z~Bern(p)", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
        }
      });
      TX(left, 210, 330, "masks = variational posterior q(ω)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var mid = S("g", { opacity: 0 }, g);
      var ar = arrow(mid, 400, 215, 470, 215, C.teal);
      ar.setAttribute("opacity", 1);
      var right = S("g", { opacity: 0 }, g);
      TX(right, 500, 150, "deep Gaussian process", { "font-size": 20, fill: C.ink, "font-weight": 700 });
      TX(right, 500, 182, "K(x,y) = ∫ p(w) p(b) σ(wᵀx+b) σ(wᵀy+b)", { "font-size": 15, fill: C.sub });
      TX(right, 500, 206, "integrated over the weight distributions", { "font-size": 14, fill: C.dim });
      TX(right, 500, 246, "exact posterior p(ω|X,Y): intractable", { "font-size": 14, fill: C.red });
      TX(right, 500, 270, "→ approximate it with masks", { "font-size": 14, fill: C.teal });
      var bottom = S("g", { opacity: 0 }, g);
      box(bottom, 60, 372, 840, 100,
        ["minimise  KL(q(ω) ‖ p(ω))   (eq 3)",
         "⇓  same optimisation as the dropout loss (eq 1, 4): data fit + λ‖W‖²",
         "τ = p·l²/(2Nλ)  ties dropout rate & decay to the model noise"], C.teal);
      return {
        update: function (t) {
          left.setAttribute("opacity", fade(t, 0, 0.3));
          mid.setAttribute("opacity", fade(t, 0.3, 0.45));
          right.setAttribute("opacity", fade(t, 0.45, 0.7));
          bottom.setAttribute("opacity", fade(t, 0.7, 1));
        }
      };
    });

  /* ---- scene 3: MC dropout prediction ---- */
  step("MC dropout: T passes, mean and variance for free",
    "Step 3 — the method: T stochastic forward passes estimate the predictive mean (eq 6) and variance",
    function (g) {
      TX(g, 80, 118, "T = 5 stochastic forward passes (fresh masks each)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var masks = [
        [1, 0, 1, 1, 0, 1, 0, 1], [0, 1, 1, 0, 1, 0, 1, 1], [1, 1, 0, 1, 1, 0, 1, 0],
        [0, 0, 1, 1, 0, 1, 1, 0], [1, 0, 0, 1, 1, 1, 0, 1]
      ];
      var offs = [-8, 5, -3, 9, 0];
      var rows = [];
      for (var r = 0; r < 5; r++) {
        var row = S("g", { opacity: 0 }, g);
        var y = 150 + r * 46;
        masks[r].forEach(function (m, i) {
          S("rect", { x: 80 + i * 16, y: y - 8, width: 12, height: 16, rx: 2,
            fill: m ? C.teal : "#1d2733", stroke: m ? C.teal : C.line, "stroke-width": 1 }, row);
        });
        arrow(row, 222, y, 258, y, C.dim).setAttribute("opacity", 1);
        S("rect", { x: 262, y: y - 16, width: 80, height: 32, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 2 }, row);
        TX(row, 302, y + 5, "net", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        arrow(row, 346, y, 382, y, C.dim).setAttribute("opacity", 1);
        rows.push([row, y]);
      }
      var outs = S("g", { opacity: 0 }, g);
      S("rect", { x: 396, y: 262, width: 14, height: 34, fill: C.blue, opacity: 0.25 }, outs);
      for (var o = 0; o < 5; o++) S("circle", { cx: 403, cy: 273 + offs[o], r: 5, fill: C.blue }, outs);
      curve(outs, [[420, 250], [420, 300]], C.teal, 2);
      TX(outs, 410, 385, "T outputs → mean + spread", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var cards = S("g", { opacity: 0 }, g);
      box(cards, 520, 120, 400, 84,
        ["mean ≈ (1/T) Σₜ ŷₜ(x*, W₁ᵗ,…,Wₗᵗ)   (eq 6)", "dropout stays ON at test time"], C.teal);
      box(cards, 520, 224, 400, 84,
        ["Var ≈ sample variance of the T passes", "+ the model noise term τ⁻¹"], C.blue);
      box(cards, 520, 328, 400, 84,
        ["T = 10 passes already enough", "(Figure 3: band shape identical)"], C.orange);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++)
            rows[i][0].setAttribute("opacity", fade(t, 0.05 + i * 0.1, 0.15 + i * 0.1));
          outs.setAttribute("opacity", fade(t, 0.6, 0.8));
          cards.setAttribute("opacity", fade(t, 0.75, 1));
        }
      };
    });

  /* ---- scene 4: the model flags its own mistake (MNIST) ---- */
  step("Uncertainty flags the wrong predictions",
    "Step 4 — rotated MNIST: passes 6-7 say '5' with extremely large uncertainty",
    function (g) {
      TX(g, 90, 118, "dropout LeNet on a rotated digit 1 — 100 passes", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var cols = [];
      for (var i = 0; i < 12; i++) {
        var x = 90 + i * 40;
        var col = S("g", { opacity: 0 }, g);
        S("line", { x1: x + 4, y1: 448, x2: x + 20, y2: 414, stroke: C.ink, "stroke-width": 3 }, col);
        if (i === 5 || i === 6) {
          S("rect", { x: x, y: 150, width: 26, height: 250, fill: C.orange, opacity: 0.28 }, col);
          S("rect", { x: x + 8, y: 150, width: 10, height: 250, fill: C.orange, opacity: 0.5 }, col);
        } else {
          S("rect", { x: x + 10, y: 170, width: 8, height: 230, fill: i < 5 ? C.teal : C.blue, opacity: 0.45 }, col);
        }
        cols.push(col);
      }
      TX(g, 310, 478, "passes 1-5 → '1'   ·   6-7 → '5'   ·   8+ → '7'", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var card = S("g", { opacity: 0 }, g);
      box(card, 580, 150, 340, 190,
        ["passes 6-7 predict '5'", "with EXTREMELY large uncertainty", "(softmax input & output smear)", "the model flags its own mistake"], C.orange);
      return {
        update: function (t) {
          for (var i = 0; i < cols.length; i++)
            cols[i].setAttribute("opacity", fade(t, 0.05 + i * 0.05, 0.17 + i * 0.05));
          card.setAttribute("opacity", fade(t, 0.75, 1));
        }
      };
    });

  /* ---- scene 5: CO2 extrapolation bands ---- */
  step("Uncertainty grows where the data is absent",
    "Step 5 — CO2 extrapolation: ReLU band grows, TanH bounded, standard dropout confidently wrong",
    function (g) {
      var gData = S("g", { opacity: 0 }, g);
      S("line", { x1: 60, y1: 440, x2: 900, y2: 440, stroke: C.line, "stroke-width": 2 }, gData);
      var pts = [];
      for (var x = 70; x <= 430; x += 8) pts.push([x, 280 - 16 * Math.sin((x - 70) / 11)]);
      curve(gData, pts, C.red, 2.5);
      S("line", { x1: 430, y1: 140, x2: 430, y2: 440, stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "6 6", opacity: 0.8 }, gData);
      TX(gData, 430, 466, "end of data", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
      S("line", { x1: 860, y1: 140, x2: 860, y2: 440, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 6" }, gData);
      TX(gData, 860, 466, "x*", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      var gStd = S("g", { opacity: 0 }, g);
      S("rect", { x: 430, y: 276, width: 450, height: 8, fill: C.grey, opacity: 0.8 }, gStd);
      curve(gStd, [[430, 280], [880, 281]], C.blue, 2);
      var relu = S("g", { opacity: 0 }, g);
      S("path", { d: "M430 280 L880 130 L880 430 L430 282 Z", fill: C.blue, opacity: 0.16 }, relu);
      curve(relu, [[430, 280], [660, 292], [880, 305]], C.blue, 2);
      var tgh = S("g", { opacity: 0 }, g);
      S("path", { d: "M430 280 L880 242 L880 318 L430 282 Z", fill: C.teal, opacity: 0.16 }, tgh);
      curve(tgh, [[430, 280], [660, 281], [880, 281]], C.teal, 2);
      var legend = S("g", { opacity: 0 }, g);
      TX(legend, 70, 132, "blue fan: MC dropout ReLU — band grows", { "font-size": 14, fill: C.blue });
      TX(legend, 70, 156, "teal fan: MC dropout TanH — bounded", { "font-size": 14, fill: C.teal });
      TX(legend, 70, 180, "thin grey band: standard dropout — tight & wrong", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          gData.setAttribute("opacity", fade(t, 0, 0.2));
          gStd.setAttribute("opacity", fade(t, 0.2, 0.4));
          legend.setAttribute("opacity", fade(t, 0.5, 0.8));
          var s = 0.05 + 0.95 * ease(fade(t, 0.25, 0.9));
          relu.setAttribute("opacity", fade(t, 0.25, 0.45));
          tgh.setAttribute("opacity", fade(t, 0.25, 0.45));
          var tr = "translate(430 280) scale(" + s.toFixed(3) + ") translate(-430 -280)";
          relu.setAttribute("transform", tr);
          tgh.setAttribute("transform", tr);
        }
      };
    });

  /* ---- scene 6: headline — Thompson sampling in the maze ---- */
  step("Headline: the same uncertainty explores",
    "Step 6 — headline: Thompson sampling on MC-dropout uncertainty: reward > 1 in 25 batches vs 175",
    function (g) {
      var maze = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 120, width: 300, height: 330, fill: "#10161d", stroke: C.line, "stroke-width": 2 }, maze);
      S("line", { x1: 100, y1: 170, x2: 210, y2: 170, stroke: C.dim, "stroke-width": 2 }, maze);
      S("line", { x1: 210, y1: 170, x2: 210, y2: 390, stroke: C.dim, "stroke-width": 2 }, maze);
      S("line", { x1: 250, y1: 170, x2: 320, y2: 170, stroke: C.dim, "stroke-width": 2 }, maze);
      S("line", { x1: 320, y1: 170, x2: 320, y2: 390, stroke: C.dim, "stroke-width": 2 }, maze);
      [[120, 320], [150, 360], [240, 260], [300, 250], [340, 300], [90, 250]].forEach(function (p) {
        S("circle", { cx: p[0], cy: p[1], r: 7, fill: C.red, stroke: C.bg, "stroke-width": 1 }, maze);
      });
      [[110, 210], [180, 230], [260, 350], [300, 190], [150, 410], [250, 410]].forEach(function (p) {
        S("circle", { cx: p[0], cy: p[1], r: 7, fill: C.teal, stroke: C.bg, "stroke-width": 1 }, maze);
      });
      [[65, 370], [62, 410], [65, 445]].forEach(function (p) {
        S("line", { x1: 90, y1: 410, x2: p[0], y2: p[1], stroke: C.dim, "stroke-width": 1 }, maze);
      });
      star(maze, 90, 410, 9, C.orange);
      TX(maze, 60, 472, "2D maze: red = +reward, green = penalty (Figure 5)", { "font-size": 13, fill: C.dim });
      var plot = S("g", { opacity: 0 }, g);
      TX(plot, 450, 112, "average reward per batch (Figure 6)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 450, y1: 440, x2: 900, y2: 440, stroke: C.line, "stroke-width": 2 }, plot);
      S("line", { x1: 450, y1: 226, x2: 900, y2: 226, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 6" }, plot);
      TX(plot, 455, 216, "reward = 1", { "font-size": 12, fill: C.dim });
      TX(plot, 545, 462, "10²", { "font-size": 12, fill: C.dim });
      TX(plot, 870, 462, "10³", { "font-size": 12, fill: C.dim });
      var ts = S("g", { opacity: 0 }, g);
      curve(ts, [[450, 354], [510, 300], [560, 240], [600, 226], [660, 222], [740, 214], [820, 206], [900, 200]], C.blue, 3);
      var eg = S("g", { opacity: 0 }, g);
      curve(eg, [[450, 354], [510, 420], [560, 350], [620, 310], [680, 270], [740, 240], [800, 220], [860, 210], [900, 204]], C.teal, 3);
      TX(ts, 560, 150, "Thompson sampling: > 1 within 25 batches", { "font-size": 14, fill: C.blue });
      TX(ts, 560, 172, "(after a 25-batch burn-in)", { "font-size": 13, fill: C.dim });
      TX(eg, 600, 466, "epsilon-greedy: 175 batches", { "font-size": 14, fill: C.teal });
      return {
        update: function (t) {
          maze.setAttribute("opacity", fade(t, 0, 0.25));
          plot.setAttribute("opacity", fade(t, 0.25, 0.45));
          ts.setAttribute("opacity", fade(t, 0.4, 0.6));
          eg.setAttribute("opacity", fade(t, 0.5, 0.75));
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
    TX(svg, 40, 54, "Dropout as a Bayesian Approximation", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gal & Ghahramani — ICML 2016 (arXiv 1506.02142)",
      { "font-size": 16, fill: C.sub });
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