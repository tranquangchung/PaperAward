/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
  /* ---------- Scene 1: the symmetry problem ---------- */
  step(
    "DistMult scores a real triple product: swapping subject and object changes nothing, so marriedTo and marriedBy look identical.",
    "Trouillon et al. - Complex Embeddings for Simple Link Prediction (ICML 2016)",
    function (g) {
      var gA = S("g", null, g), gR = S("g", null, g), gS = S("g", null, g);
      TX(g, 480, 128, "The problem: a symmetric score cannot see direction", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      /* entities */
      S("rect", { x: 150, y: 190, width: 180, height: 64, rx: 12, fill: C.slate, stroke: C.teal, "stroke-width": 2 }, gA);
      TX(gA, 240, 230, "Alice", { "font-size": 21, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 630, y: 190, width: 180, height: 64, rx: 12, fill: C.slate, stroke: C.teal, "stroke-width": 2 }, gA);
      TX(gA, 720, 230, "Bob", { "font-size": 21, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      /* relations */
      arrow(gR, 340, 208, 620, 208, C.teal);
      TX(gR, 480, 196, "marriedTo", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      arrow(gR, 620, 246, 340, 246, C.red);
      TX(gR, 480, 270, "marriedBy (inverse)", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      /* scores */
      TX(gS, 480, 320, "DistMult:  s = <w_r, e_s, e_o>   real triple product, invariant to swap", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      TX(gS, 480, 364, "(Alice, marriedTo, Bob)   ->   +3.2", { "font-size": 19, fill: C.ink, "text-anchor": "middle" });
      TX(gS, 480, 396, "(Bob, marriedTo, Alice)   ->   +3.2", { "font-size": 19, fill: C.ink, "text-anchor": "middle" });
      TX(gS, 480, 440, "Same score - direction is lost", { "font-size": 20, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(gS, 480, 472, "RESCAL fixes this with a full K x K matrix - but that costs O(K^2) per relation", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var gs = [gA, gR, gS];
      return {
        update: function (t) { fade(gs, t * 1.7); }
      };
    }
  );

  /* ---------- Scene 2: conjugate the object ---------- */
  step(
    "ComplEx keeps DistMult's cost but works in complex space: conjugate the object embedding, multiply, keep the real part. Swapping s and o now flips the sign.",
    "One complex number per relation coordinate - O(K), no matrix, no FFT",
    function (g) {
      var gE = S("g", null, g), gC = S("g", null, g), gF = S("g", null, g);
      TX(g, 480, 128, "The fix: conjugate the object embedding", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      /* formula */
      TX(gE, 480, 172, "phi(r, s, o) = Re(  SUM_k  w_r,k * e_s,k * conj(e_o,k)  )", { "font-size": 21, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(gE, 480, 202, "relation w_r and entities e_s, e_o live in C^K - one complex number per coordinate", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* chips */
      S("rect", { x: 110, y: 246, width: 180, height: 56, rx: 10, fill: C.slate, stroke: C.blue, "stroke-width": 2 }, gC);
      TX(gC, 200, 280, "e_s   subject", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      TX(gC, 315, 282, "x", { "font-size": 22, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 340, y: 246, width: 180, height: 56, rx: 10, fill: C.slate, stroke: C.blue, "stroke-width": 2 }, gC);
      TX(gC, 430, 280, "w_r   relation", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      TX(gC, 545, 282, "x", { "font-size": 22, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 570, y: 246, width: 200, height: 56, rx: 10, fill: C.slate, stroke: C.violet, "stroke-width": 2 }, gC);
      TX(gC, 670, 280, "conj(e_o)   object", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      TX(gC, 670, 326, "conjugation flips the imaginary sign", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(gC, 780, 274, 812, 274, C.teal);
      S("rect", { x: 820, y: 246, width: 100, height: 56, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, gC);
      TX(gC, 870, 280, "Re(.)", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* swap demo */
      TX(gF, 280, 396, "phi(r, s, o) = +3.2", { "font-size": 20, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(gF, 680, 396, "phi(r, o, s) = -3.2", { "font-size": 20, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(gF, 480, 436, "swap s and o  ->  the sign flips: antisymmetry for free", { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(gF, 480, 468, "DistMult is the Re(w_r)-only special case; ComplEx adds the Im(w_r) terms", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var gs = [gE, gC, gF];
      return {
        update: function (t) { fade(gs, t * 1.7); }
      };
    }
  );  /* ---------- Scene 3: four real products ---------- */
  step(
    "Written with real and imaginary parts, the score is four real triple products: one symmetric term (DistMult) plus three driven by Im(w_r) that flip sign under swap.",
    "Real arithmetic only - gradients are Hadamard products (Appendix A)",
    function (g) {
      var gL = S("g", null, g), gR = S("g", null, g), gB = S("g", null, g);
      TX(g, 480, 124, "Unpacked: four real triple products (eq. 11)", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      /* symmetric term */
      S("rect", { x: 110, y: 152, width: 330, height: 116, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, gL);
      TX(gL, 275, 200, "< Re w_r, Re e_s, Re e_o >", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(gL, 275, 234, "symmetric part = exactly DistMult", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      /* antisymmetric terms */
      TX(gR, 690, 168, "< Re w_r, Im e_s, Im e_o >", { "font-size": 17, fill: C.violet, "text-anchor": "middle" });
      TX(gR, 690, 200, "< Im w_r, Re e_s, Im e_o >", { "font-size": 17, fill: C.violet, "text-anchor": "middle" });
      TX(gR, 690, 232, "- < Im w_r, Im e_s, Re e_o >", { "font-size": 17, fill: C.violet, "text-anchor": "middle" });
      TX(gR, 690, 268, "Im w_r drives these: sign flips when s and o swap", { "font-size": 15, fill: C.violet, "text-anchor": "middle" });
      /* swap demo */
      TX(gB, 480, 340, "Swap demo (marriedTo):", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(gB, 280, 386, "(Alice -> Bob):   +3.2", { "font-size": 19, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(gB, 480, 384, "swap  ->", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(gB, 680, 386, "(Bob -> Alice):   -3.2", { "font-size": 19, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(gB, 480, 440, "Each entity and relation = two real vectors (real part, imaginary part)", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(gB, 480, 470, "grad e'_s = w'_r (x) e'_o + w''_r (x) e''_o   - elementwise, no complex library", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var gs = [gL, gR, gB];
      return {
        update: function (t) { fade(gs, t * 1.7); }
      };
    }
  );

  /* ---------- Scene 4: synthetic proof ---------- */
  step(
    "On a generated tensor with one symmetric and one antisymmetric relation, only ComplEx recovers the antisymmetric pattern: its AP climbs with rank while DistMult stays flat.",
    "Synthetic experiment: 2 relations, 30 entities - Figure 1 and Figure 2 of the paper",
    function (g) {
      var gL = S("g", null, g), gA = S("g", null, g), gB = S("g", null, g), gN = S("g", null, g);
      TX(g, 480, 124, "Synthetic test: symmetric vs antisymmetric truth", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(gL, 270, 162, "Symmetric relation", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(gL, 690, 162, "Antisymmetric relation", { "font-size": 17, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      function grid(parent, gx, gy, isSym) {
        var i, j, col;
        for (i = 0; i < 10; i++) {
          for (j = 0; j < 10; j++) {
            var miss = ((i + 2 * j) % 9) === 0;
            var pos = isSym ? ((i * j) % 5) === 0 : (i < j && ((i * 3 + j) % 4) === 0);
            col = miss ? C.teal : pos ? C.red : "#27436b";
            S("rect", { x: gx + j * 21, y: gy + i * 21, width: 19, height: 19, fill: col }, parent);
          }
        }
      }
      grid(gA, 165, 180, true);
      grid(gB, 585, 180, false);
      /* note */
      TX(gN, 480, 424, "red = true triple   blue = false   green = missing, to predict", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(gN, 480, 456, "Only ComplEx scores the antisymmetric relation correctly (Figure 1: AP vs rank)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var gs = [gL, gA, gB, gN];
      return {
        update: function (t) { fade(gs, t * 1.5); }
      };
    }
  );  /* ---------- Scene 5: training ---------- */
  step(
    "Training is plain SGD: score positives against corrupted negatives with a logistic loss, backpropagate elementwise products, early-stop on validation filtered MRR.",
    "Algorithm 1: 100 minibatches per epoch, AdaGrad step sizes, max 1000 epochs",
    function (g) {
      var gB = S("g", null, g), gL = S("g", null, g), gN = S("g", null, g);
      TX(g, 480, 124, "Training: logistic loss on corrupted negatives", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      function box(x, label, stroke) {
        S("rect", { x: x, y: 190, width: 158, height: 74, rx: 10, fill: C.slate, stroke: stroke || C.line, "stroke-width": 2 }, gB);
        var words = label.split("\n"), i;
        for (i = 0; i < words.length; i++) {
          TX(gB, x + 79, 222 + i * 20, words[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        }
      }
      box(48, "positives\nfrom the KG");
      box(228, "corrupt s or o\n-> eta negatives");
      box(408, "score phi\n(4 real products)", C.teal);
      box(588, "sigmoid\n-> NLL (eq. 12)");
      box(768, "SGD + AdaGrad\nupdate");
      arrow(gB, 208, 227, 224, 227, C.sub);
      arrow(gB, 388, 227, 404, 227, C.sub);
      arrow(gB, 568, 227, 584, 227, C.sub);
      arrow(gB, 748, 227, 764, 227, C.sub);
      /* loss + details */
      TX(gL, 480, 330, "Loss:  SUM log(1 + exp(-Y * phi))  +  lambda * ||Theta||^2", { "font-size": 18, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      TX(gL, 480, 362, "Y = +1 for true triples, Y = -1 for corrupted ones", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(gL, 480, 396, "Early stopping on validation filtered MRR or AP, every 50 epochs", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(gL, 480, 428, "Grid search: K in {10..200}, lambda, learning rate, eta in {1, 2, 5, 10}", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(gL, 480, 460, "Best ranks generally 150 or 200; more negatives help most on FB15K", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var gs = [gB, gL, gN];
      return {
        update: function (t) { fade(gs, t * 1.7); }
      };
    }
  );

  /* ---------- Scene 6: headline results ---------- */
  step(
    "State of the art in 2016: FB15K filtered MRR 0.692 and Hits@1 59.9% - ahead of HolE (0.524 / 40.2%) and DistMult (0.654) - and 0.941 MRR on WN18.",
    "Table 2: link prediction on WN18 and FB15K, filtered metrics",
    function (g) {
      var gBars = S("g", null, g), gCt = S("g", null, g);
      TX(g, 480, 118, "FB15K link prediction: filtered MRR", { "font-size": 21, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var defs = [
        { name: "CP", v: 0.326, c: C.slate },
        { name: "TransE", v: 0.380, c: C.slate },
        { name: "HolE", v: 0.524, c: C.slate },
        { name: "DistMult", v: 0.654, c: C.blue },
        { name: "ComplEx", v: 0.692, c: C.teal }
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < defs.length; i++) {
        var y = 146 + i * 54;
        TX(gBars, 236, y + 24, defs[i].name, { "font-size": 16, fill: C.sub, "text-anchor": "end" });
        bars.push(S("rect", { x: 250, y: y, width: 0, height: 34, rx: 4, fill: defs[i].c }, gBars));
        labs.push(TX(gBars, 258, y + 24, "", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      }
      var counters = makeCounters(gCt, [
        { x: 240, label: "FB15K filtered MRR", c: C.teal },
        { x: 480, label: "FB15K Hits@1 (%)", c: C.blue },
        { x: 720, label: "WN18 filtered MRR", c: C.violet }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp(t * 1.5, 0, 1));
          for (var i = 0; i < defs.length; i++) {
            bars[i].setAttribute("width", Math.max(0, defs[i].v * 720 * a));
            labs[i].setAttribute("x", 258 + defs[i].v * 720 * a);
            labs[i].textContent = (defs[i].v * a).toFixed(3);
          }
          var vis = ease(clamp((t - 0.45) / 0.4, 0, 1));
          counters.hide(vis);
          var c = ease(clamp((t - 0.5) / 0.45, 0, 1));
          counters.set([(0.692 * c).toFixed(3), (59.9 * c).toFixed(1), (0.941 * c).toFixed(3)]);
        }
      };
    }
  );  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Complex Embeddings for Simple Link Prediction", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Trouillon, Welbl, Riedel, Gaussier & Bouchard - ICML 2016: conjugate the object, get antisymmetry for free", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
