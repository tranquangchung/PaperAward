/* sparse-autoencoders-iclr2024 — animated explainer for Cunningham, Ewart,
 * Riggs, Huben, Sharkey, ICLR 2024, "Sparse Autoencoders Find Highly
 * Interpretable Features in Language Models" (arXiv 2309.08600).
 * Scenes: 1 polysemanticity / superposition; 2 the sparse autoencoder;
 * 3 training & the sparsity-accuracy tradeoff; 4 interpretability vs baselines;
 * 5 causal patching on IOI; 6 headline: the monosemantic apostrophe feature.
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- scene 1: polysemanticity and superposition ---- */
  step("One neuron fires for unrelated concepts — polysemanticity",
    "Step 1 — polysemanticity: a single direction fires for apostrophes, legal terms and digits at once",
    function (g) {
      var left = S("g", { opacity: 0 }, g);
      box(left, 60, 130, 380, 210, [], C.red);
      TX(left, 250, 162, "one neuron, three meanings", { "font-size": 18, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var chips = ["apostrophes", "legal terms", "the number '5'"];
      chips.forEach(function (c, i) {
        S("rect", { x: 100, y: 185 + i * 46, width: 300, height: 36, rx: 8, fill: "#1a222c", stroke: C.line, "stroke-width": 1 }, left);
        TX(left, 250, 209 + i * 46, c, { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      });
      var right = S("g", { opacity: 0 }, g);
      box(right, 520, 130, 380, 210, [], C.blue);
      TX(right, 710, 162, "superposition hypothesis", { "font-size": 18, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(right, 710, 192, "more features than neurons →", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(right, 710, 214, "overlapping directions in one space", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 600, y1: 310, x2: 860, y2: 310, stroke: C.dim, "stroke-width": 1 }, right);
      S("line", { x1: 600, y1: 310, x2: 600, y2: 240, stroke: C.dim, "stroke-width": 1 }, right);
      var dirs = [[760, 250, C.red], [820, 285, C.teal], [700, 265, C.orange]];
      var dGrp = [];
      dirs.forEach(function (d) { dGrp.push(arrow(right, 600, 310, d[0], d[1], d[2])); });
      TX(right, 770, 244, "f₁", { "font-size": 14, fill: C.red });
      TX(right, 830, 280, "f₂", { "font-size": 14, fill: C.teal });
      TX(right, 676, 258, "f₃", { "font-size": 14, fill: C.orange });
      var verdict = S("g", { opacity: 0 }, g);
      TX(verdict, 480, 400, "overlaps only work if features fire rarely —", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      TX(verdict, 480, 426, "so sparse combinations may recover them", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          left.setAttribute("opacity", fade(t, 0.04, 0.22).toFixed(3));
          right.setAttribute("opacity", fade(t, 0.3, 0.5).toFixed(3));
          dGrp.forEach(function (d, i) { d.setAttribute("opacity", fade(t, 0.42 + i * 0.08, 0.56 + i * 0.08).toFixed(3)); });
          verdict.setAttribute("opacity", fade(t, 0.66, 0.84).toFixed(3));
        }
      };
    });

  /* ---- scene 2: the sparse autoencoder ---- */
  step("A sparse autoencoder rebuilds each activation from few dictionary features",
    "Step 2 — encode, sparsify, rebuild: c = ReLU(Mx + b),  x̂ = Mᵀc = Σᵢ c fᵢ",
    function (g) {
      var seq = S("g", { opacity: 0 }, g);
      var xs = [40, 185, 400, 585, 800], ws = [120, 190, 160, 190, 120];
      box(seq, xs[0], 170, ws[0], 70, ["x"], C.line);
      box(seq, xs[1], 170, ws[1], 70, ["c = ReLU(Mx + b)"], C.blue);
      box(seq, xs[2], 160, ws[2], 90, [], C.line);
      TX(seq, 480, 184, "sparse code c", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      box(seq, xs[3], 170, ws[3], 70, ["x̂ = Mᵀc = Σ cᵢfᵢ"], C.teal);
      box(seq, xs[4], 170, ws[4], 70, ["x̂"], C.line);
      var arws = [];
      for (var i = 0; i < 4; i++) arws.push(arrow(seq, xs[i] + ws[i] + 2, 205, xs[i + 1] - 4, 205, C.dim));
      var slots = [];
      for (var s = 0; s < 6; s++) {
        var lit = (s === 1 || s === 4);
        slots.push(S("rect", { x: 415 + s * 22, y: 196, width: 16, height: 26, rx: 3, fill: lit ? C.teal : C.grey, opacity: lit ? 0 : 0.9 }, seq));
      }
      TX(seq, 480, 272, "most coefficients = 0", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var loss = S("g", { opacity: 0 }, g);
      box(loss, 250, 310, 460, 64, [], C.orange);
      TX(loss, 480, 338, "L(x) = ‖x − x̂‖₂²  +  α‖c‖₁", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(loss, 480, 362, "reconstruction error  +  sparsity penalty", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var notes = S("g", { opacity: 0 }, g);
      TX(notes, 480, 420, "tied weights · rows of M normalised · dictionary size R·d_in", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(notes, 480, 446, "d_in = 512 (Pythia-70M) or 1024 (Pythia-410M)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          seq.setAttribute("opacity", fade(t, 0.04, 0.2).toFixed(3));
          arws.forEach(function (a, i) { a.setAttribute("opacity", fade(t, 0.12 + i * 0.05, 0.24 + i * 0.05).toFixed(3)); });
          slots.forEach(function (r, i) {
            if (i === 1 || i === 4) r.setAttribute("opacity", fade(t, 0.2 + i * 0.05, 0.34 + i * 0.05).toFixed(3));
          });
          loss.setAttribute("opacity", fade(t, 0.42, 0.6).toFixed(3));
          notes.setAttribute("opacity", fade(t, 0.66, 0.84).toFixed(3));
        }
      };
    });

  /* ---- scene 3: training and the tradeoff ---- */
  step("Training is cheap: cache activations, then minimise loss + sparsity",
    "Step 3 — 5-50M cached activations, Adam lr 1e-3, under an hour on one A40 GPU",
    function (g) {
      var left = S("g", { opacity: 0 }, g);
      box(left, 60, 130, 400, 250, [], C.line);
      TX(left, 260, 162, "training recipe", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var lines = ["Pythia run over The Pile,", "cache activations at one layer:", "5–50M vectors · 1–3 epochs", "Adam, learning rate 1e-3", "under 1 hour on one A40 GPU"];
      lines.forEach(function (ln, i) {
        TX(left, 90, 200 + i * 34, ln, { "font-size": 15, fill: i === 4 ? C.teal : C.sub });
      });
      var right = S("g", { opacity: 0 }, g);
      S("line", { x1: 560, y1: 350, x2: 900, y2: 350, stroke: C.dim, "stroke-width": 2 }, right);
      S("line", { x1: 560, y1: 350, x2: 560, y2: 140, stroke: C.dim, "stroke-width": 2 }, right);
      TX(right, 730, 376, "average number of active features", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(right, 548, 132, "unexplained variance", { "font-size": 14, fill: C.sub, "text-anchor": "end" });
      var clip = S("clipPath", { id: "saeTrade" }, right);
      var clipRect = S("rect", { x: 570, y: 130, width: 0, height: 240 }, clip);
      var curve = S("path", {
        d: "M580 155 C 660 175, 720 240, 780 290 S 880 330, 895 336",
        fill: "none", stroke: C.teal, "stroke-width": 3, "clip-path": "url(#saeTrade)"
      }, right);
      var note = S("g", { opacity: 0 }, right);
      TX(note, 895, 200, "smooth tradeoff — no knee", { "font-size": 15, fill: C.orange, "text-anchor": "end" });
      var chips = S("g", { opacity: 0 }, g);
      box(chips, 560, 400, 170, 40, ["α = 8.6e-4 residual"], C.teal);
      box(chips, 740, 400, 170, 40, ["α = 3.2e-4 MLP"], C.blue);
      var verdict = S("g", { opacity: 0 }, g);
      TX(verdict, 480, 470, "sparsity buys interpretability at the price of reconstruction", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          left.setAttribute("opacity", fade(t, 0.04, 0.2).toFixed(3));
          right.setAttribute("opacity", fade(t, 0.24, 0.4).toFixed(3));
          clipRect.setAttribute("width", (340 * fade(t, 0.34, 0.66)).toFixed(1));
          note.setAttribute("opacity", fade(t, 0.6, 0.76).toFixed(3));
          chips.setAttribute("opacity", fade(t, 0.66, 0.8).toFixed(3));
          verdict.setAttribute("opacity", fade(t, 0.78, 0.92).toFixed(3));
        }
      };
    });

  /* ---- scene 4: interpretability versus baselines ---- */
  step("Automated interpretability: sparse features beat every baseline",
    "Step 4 — Figure 2 (schematic): top-and-random scores, 150 features per method per layer",
    function (g) {
      TX(g, 480, 130, "mean automated interpretability score", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var methods = [
        ["Sparse coding", C.teal, 200],
        ["ICA", C.blue, 126],
        ["PCA", C.orange, 87],
        ["Identity ReLU", C.purple, 78],
        ["Random", C.grey, 61]
      ];
      var bars = [], vals = [];
      methods.forEach(function (m, i) {
        var cx = 140 + i * 170;
        bars.push(S("rect", { x: cx - 40, y: 420, width: 80, height: 0, rx: 4, fill: m[1] }, g));
        vals.push([cx, m[2]]);
        TX(g, cx, 446, m[0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      });
      S("line", { x1: 60, y1: 420, x2: 900, y2: 420, stroke: C.dim, "stroke-width": 2 }, g);
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 476, "sparse coding leads at every layer; the gap narrows in later layers", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          vals.forEach(function (v, i) {
            var e = ease(fade(t, 0.1 + i * 0.1, 0.3 + i * 0.1));
            bars[i].setAttribute("height", (v[1] * e).toFixed(1));
            bars[i].setAttribute("y", (420 - v[1] * e).toFixed(1));
          });
          note.setAttribute("opacity", fade(t, 0.72, 0.88).toFixed(3));
        }
      };
    });

  /* ---- scene 5: causal patching on IOI ---- */
  step("Activation patching: few sparse features move the model's predictions",
    "Step 5 — IOI on layer 11 of Pythia-410M, 50 sentences, ACDC-ordered patches",
    function (g) {
      function panel(x0, xlab, ylab) {
        var p = S("g", { opacity: 0 }, g);
        S("line", { x1: x0, y1: 380, x2: x0 + 340, y2: 380, stroke: C.dim, "stroke-width": 2 }, p);
        S("line", { x1: x0, y1: 380, x2: x0, y2: 150, stroke: C.dim, "stroke-width": 2 }, p);
        TX(p, x0 + 170, 406, xlab, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(p, x0 - 12, 146, ylab, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
        return p;
      }
      var pl = panel(90, "features patched", "KL divergence");
      var pr = panel(560, "mean edit magnitude", "KL divergence");
      function curve(p, id, d, col, wdt, xoff) {
        var clip = S("clipPath", { id: id }, p);
        var r = S("rect", { x: xoff, y: 130, width: 0, height: 280 }, clip);
        S("path", { d: d, fill: "none", stroke: col, "stroke-width": wdt || 3, "clip-path": "url(#" + id + ")" }, p);
        return r;
      }
      var c1 = curve(pl, "saeP1", "M95 165 C 130 260, 170 320, 250 342 S 400 352, 425 354", C.teal, 3.5, 90);
      var c2 = curve(pl, "saeP2", "M95 165 C 160 280, 240 330, 330 346 S 410 354, 425 356", C.orange, 3, 90);
      var c3 = curve(pl, "saeP3", "M95 165 C 190 300, 300 340, 425 360", C.blue, 2.5, 90);
      c3.setAttribute("opacity", 0.55);
      var c4 = curve(pr, "saeP4", "M565 165 C 620 270, 680 330, 770 352 S 880 362, 895 364", C.teal, 3.5, 560);
      var c5 = curve(pr, "saeP5", "M565 165 C 660 280, 760 335, 895 366", C.orange, 3, 560);
      var leg = S("g", { opacity: 0 }, g);
      [["sparse dictionary", C.teal], ["PCA", C.orange], ["α = 0 (non-sparse)", C.blue]].forEach(function (m, i) {
        S("rect", { x: 250 + i * 200, y: 436, width: 18, height: 12, rx: 3, fill: m[1] }, leg);
        TX(leg, 276 + i * 200, 447, m[0], { "font-size": 14, fill: C.sub });
      });
      var verdict = S("g", { opacity: 0 }, g);
      TX(verdict, 480, 478, "same divergence, fewer patches, smaller edits — a better Pareto frontier", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          pl.setAttribute("opacity", fade(t, 0.04, 0.18).toFixed(3));
          pr.setAttribute("opacity", fade(t, 0.1, 0.24).toFixed(3));
          c1.setAttribute("width", (340 * fade(t, 0.18, 0.44)).toFixed(1));
          c2.setAttribute("width", (340 * fade(t, 0.26, 0.52)).toFixed(1));
          c3.setAttribute("width", (340 * fade(t, 0.32, 0.58)).toFixed(1));
          c4.setAttribute("width", (340 * fade(t, 0.44, 0.68)).toFixed(1));
          c5.setAttribute("width", (340 * fade(t, 0.5, 0.74)).toFixed(1));
          leg.setAttribute("opacity", fade(t, 0.7, 0.84).toFixed(3));
          verdict.setAttribute("opacity", fade(t, 0.8, 0.94).toFixed(3));
        }
      };
    });

  /* ---- scene 6: headline — the monosemantic apostrophe feature ---- */
  step("Headline: one feature, one meaning — and ablating it drops one prediction",
    "Step 6 — feature 556 fires on apostrophes; ablation suppresses the 's' logit (12k logits affected)",
    function (g) {
      TX(g, 480, 128, "dictionary feature 556 — an apostrophe detector", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      /* left: input token activations */
      var lb = S("g", { opacity: 0 }, g);
      S("line", { x1: 90, y1: 400, x2: 430, y2: 400, stroke: C.dim, "stroke-width": 2 }, lb);
      S("line", { x1: 90, y1: 400, x2: 90, y2: 170, stroke: C.dim, "stroke-width": 2 }, lb);
      TX(lb, 260, 426, "activation range of firing tokens", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(lb, 78, 166, "count", { "font-size": 14, fill: C.sub, "text-anchor": "end" });
      var inH = [210, 55, 18, 14, 10, 26, 22];
      var inBars = inH.map(function (h, i) {
        return S("rect", { x: 105 + i * 45, y: 400, width: 34, height: 0, rx: 3, fill: i === 0 ? C.teal : C.grey }, lb);
      });
      var ab = S("g", { opacity: 0 }, g);
      box(ab, 452, 250, 96, 60, ["ablate", "feature"], C.red);
      ab.appendChild(arrow(ab, 440, 280, 452, 280, C.red));
      ab.appendChild(arrow(ab, 548, 280, 566, 280, C.red));
      /* right: output logit differences */
      var rb = S("g", { opacity: 0 }, g);
      S("line", { x1: 580, y1: 400, x2: 900, y2: 400, stroke: C.dim, "stroke-width": 2 }, rb);
      S("line", { x1: 580, y1: 400, x2: 580, y2: 170, stroke: C.dim, "stroke-width": 2 }, rb);
      TX(rb, 740, 426, "logit change after ablation", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var outT = ["s", "we", "S", "o", "n", "was", "other"];
      var outH = [200, 22, 20, 14, 12, 10, 8];
      var outBars = outH.map(function (h, i) {
        return S("rect", { x: 600 + i * 42, y: 400, width: 30, height: 0, rx: 3, fill: i === 0 ? C.teal : C.grey }, rb);
      });
      outT.forEach(function (tok, i) {
        TX(rb, 615 + i * 42, 446, tok, { "font-size": 14, fill: i === 0 ? C.teal : C.sub, "text-anchor": "middle" });
      });
      var verdict = S("g", { opacity: 0 }, g);
      TX(verdict, 480, 476, "monosemantic input, predictable causal effect — a dictionary you can read and steer", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          lb.setAttribute("opacity", fade(t, 0.04, 0.2).toFixed(3));
          inBars.forEach(function (b, i) {
            var e = ease(fade(t, 0.1 + i * 0.04, 0.26 + i * 0.04));
            b.setAttribute("height", (inH[i] * e).toFixed(1));
            b.setAttribute("y", (400 - inH[i] * e).toFixed(1));
          });
          ab.setAttribute("opacity", fade(t, 0.44, 0.58).toFixed(3));
          rb.setAttribute("opacity", fade(t, 0.5, 0.64).toFixed(3));
          outBars.forEach(function (b, i) {
            var e = ease(fade(t, 0.56 + i * 0.04, 0.72 + i * 0.04));
            b.setAttribute("height", (outH[i] * e).toFixed(1));
            b.setAttribute("y", (400 - outH[i] * e).toFixed(1));
          });
          verdict.setAttribute("opacity", fade(t, 0.84, 0.96).toFixed(3));
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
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
    TX(svg, 40, 54, "Sparse autoencoders read LM features", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cunningham, Ewart, Riggs, Huben, Sharkey — ICLR 2024 (arXiv 2309.08600)",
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