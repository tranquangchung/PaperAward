/* SHAP (arXiv 1705.07874, NIPS 2017) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/shap-nips2017.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var n = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    return n;
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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

  /* ============ scene 1 — the problem: six methods, one prediction ============ */
  step("Problem: six published methods explain the same prediction - LIME, LRP, DeepLIFT, Shapley regression, Shapley sampling and QII - and they disagree.",
    "Are they six answers, or the same answer in disguise?",
    function (g) {
      var ctr = makeCounters(g, [{ x: 835, c: C.orange, label: "attribution methods" }]);
      TX(g, 60, 122, "One model, one prediction, six explanations", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      /* features -> model -> prediction */
      var feats = [TX(g, 70, 190, "x1", { "font-size": 18, fill: C.ink, "font-weight": 700 }),
                   TX(g, 70, 220, "x2", { "font-size": 18, fill: C.ink, "font-weight": 700 }),
                   TX(g, 70, 250, "...", { "font-size": 18, fill: C.dim }),
                   TX(g, 70, 280, "xM", { "font-size": 18, fill: C.ink, "font-weight": 700 })];
      var mb = box(g, 200, 195, 130, 80, C.blue, "model f");
      var outb = box(g, 400, 205, 170, 60, C.teal, "sickness score 2", 15);
      var a1 = arrow(g, 130, 235, 195, 235, C.dim);
      var a2 = arrow(g, 335, 235, 395, 235, C.dim);
      TX(g, 200, 305, "who deserves the credit?", { "font-size": 15, fill: C.sub, "font-style": "italic" });
      /* six method chips */
      var names = ["Linear LIME", "LRP", "DeepLIFT", "Shapley regression", "Shapley sampling", "QII"];
      var chips = [], i;
      for (i = 0; i < 6; i++) {
        var cx = 60 + (i % 3) * 220, cy = 340 + Math.floor(i / 3) * 52;
        chips.push(box(g, cx, cy, 200, 40, C.violet, names[i], 15));
      }
      var q = TX(g, 60, 470, "Different weights, kernels, losses ... do they agree?", { "font-size": 16, fill: C.sub });
      return { update: function (e) {
        var o = clamp(e / 0.3, 0, 1);
        feats.forEach(function (n) { n.setAttribute("opacity", o); });
        mb.setAttribute("opacity", clamp((e - 0.1) / 0.2, 0, 1));
        a1.setAttribute("opacity", clamp((e - 0.15) / 0.2, 0, 1));
        outb.setAttribute("opacity", clamp((e - 0.25) / 0.2, 0, 1));
        a2.setAttribute("opacity", clamp((e - 0.3) / 0.2, 0, 1));
        q.setAttribute("opacity", clamp((e - 0.7) / 0.2, 0, 1));
        chips.forEach(function (c, j) { c.setAttribute("opacity", clamp((e - 0.4 - j * 0.07) / 0.1, 0, 1)); });
        ctr.set(["6"]);
      } };
    });

  /* ============ scene 2 — one additive form fits them all ============ */
  step("Insight: all six share the same explanation model g(z') = phi0 + sum_i phi_i * z'_i - a baseline plus one contribution per feature.",
    "Same form, so the question becomes: what should phi_i be?",
    function (g) {
      var ctr = makeCounters(g, [{ x: 835, c: C.blue, label: "desirable properties" }]);
      TX(g, 60, 122, "The additive feature attribution form", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var eq = TX(g, 60, 170, "g(z') = phi0 + phi1*z'1 + phi2*z'2 + ... + phiM*z'M", { "font-size": 22, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 200, "phi0 = baseline f(empty set);   phi_i = feature i's share of the prediction", { "font-size": 15, fill: C.sub });
      /* stacked bar: baseline + contributions */
      var base = box(g, 60, 235, 120, 52, C.dim, "phi0 = baseline", 14);
      var bars = [box(g, 184, 235, 90, 52, C.teal, "phi1", 15),
                  box(g, 278, 235, 70, 52, C.orange, "phi2", 15),
                  box(g, 352, 235, 110, 52, C.violet, "phi3", 15),
                  box(g, 466, 235, 60, 52, C.blue, "...", 15)];
      var eqsum = TX(g, 60, 320, "attributions sum back to the prediction:  f(x) = phi0 + sum_i phi_i", { "font-size": 16, fill: C.sub });
      /* three properties */
      TX(g, 60, 360, "Three properties a good explanation should have:", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var p1 = box(g, 60, 375, 220, 44, C.teal, "1 local accuracy", 15);
      var p2 = box(g, 292, 375, 200, 44, C.orange, "2 missingness", 15);
      var p3 = box(g, 504, 375, 200, 44, C.violet, "3 consistency", 15);
      var note = TX(g, 60, 450, "Local accuracy + missingness mean g must match f at the real input.", { "font-size": 15, fill: C.dim });
      return { update: function (e) {
        eq.setAttribute("opacity", clamp(e / 0.2, 0, 1));
        base.setAttribute("opacity", clamp((e - 0.1) / 0.15, 0, 1));
        bars.forEach(function (b, j) { b.setAttribute("opacity", clamp((e - 0.15 - j * 0.06) / 0.1, 0, 1)); });
        eqsum.setAttribute("opacity", clamp((e - 0.4) / 0.15, 0, 1));
        p1.setAttribute("opacity", clamp((e - 0.5) / 0.12, 0, 1));
        p2.setAttribute("opacity", clamp((e - 0.6) / 0.12, 0, 1));
        p3.setAttribute("opacity", clamp((e - 0.7) / 0.12, 0, 1));
        note.setAttribute("opacity", clamp((e - 0.8) / 0.15, 0, 1));
        ctr.set(["3"]);
      } };
    });

  /* ============ scene 3 — Theorem 1: the three properties pick one solution ============ */
  step("Theorem 1: exactly ONE attribution satisfies all three properties - the Shapley value, the weighted average of f's change when feature i joins every coalition S.",
    "phi_i = sum over S of [|S|!(M-|S|-1)!/M!] * [f_S+c_i(x) - f_S(x)]   (Eq. 4)",
    function (g) {
      var ctr = makeCounters(g, [{ x: 835, c: C.violet, label: "orderings averaged" }]);
      TX(g, 60, 122, "Why is the Shapley value the only answer?", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      TX(g, 60, 158, "Marginal contribution of feature i depends on who is already in the coalition S:", { "font-size": 16, fill: C.sub });
      /* two orderings of 2 features, averaged */
      TX(g, 60, 205, "order 1:  join i, then j", { "font-size": 15, fill: C.ink });
      var d1 = TX(g, 60, 232, "f({i}) - f({})  and  f({i,j}) - f({j})", { "font-size": 15, fill: C.teal });
      TX(g, 60, 272, "order 2:  join j, then i", { "font-size": 15, fill: C.ink });
      var d2 = TX(g, 60, 299, "f({j,i}) - f({})  and  f({i,j}) - f({i})", { "font-size": 15, fill: C.orange });
      var av = TX(g, 60, 345, "Shapley value = average of i's contribution over ALL coalitions S", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var th = TX(g, 60, 380, "Theorem 1: properties 1-3  =>  phi = Shapley value.  Unique.", { "font-size": 16, fill: C.violet, "font-weight": 700 });
      var est = TX(g, 60, 440, "But Eq. 4 needs every subset: 2^M evaluations - intractable.", { "font-size": 15, fill: C.dim });
      return { update: function (e) {
        d1.setAttribute("opacity", clamp(e / 0.2, 0, 1));
        d2.setAttribute("opacity", clamp((e - 0.25) / 0.2, 0, 1));
        av.setAttribute("opacity", clamp((e - 0.5) / 0.2, 0, 1));
        th.setAttribute("opacity", clamp((e - 0.65) / 0.2, 0, 1));
        est.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
        ctr.set(["2^M"]);
      } };
    });
  /* ============ scene 4 — Kernel SHAP: the right weighted regression ============ */
  step("Kernel SHAP: weighted linear regression over sampled coalitions, with the Shapley kernel weights pi(z') - reproduces Shapley values exactly.",
    "Infinite weights at |z'|=0 and |z'|=M pin phi0 and force the attributions to sum to f(x).",
    function (g) {
      var ctr = makeCounters(g, [{ x: 835, c: C.teal, label: "complexity per pred." }]);
      TX(g, 60, 122, "From 2^M subsets to one weighted regression", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      TX(g, 60, 158, "LIME already regresses f with g over local samples - only the weights L and pi were heuristic:", { "font-size": 16, fill: C.sub });
      var reg = TX(g, 60, 190, "min  L(f, g, pi) + Omega(g)      over sampled z' vectors", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      /* sample coalition table */
      TX(g, 60, 232, "sampled coalition z':", { "font-size": 15, fill: C.dim });
      var rows = [
        TX(g, 60, 260, "[ 0 0 0 ... 0 ]  (empty)", { "font-size": 15, fill: C.dim }),
        TX(g, 60, 288, "[ 1 0 1 ... 0 ]", { "font-size": 15, fill: C.ink }),
        TX(g, 60, 316, "[ 1 1 1 ... 1 ]  (full)", { "font-size": 15, fill: C.dim })
      ];
      var wts = [
        TX(g, 330, 260, "weight = infinity", { "font-size": 15, fill: C.orange, "font-weight": 700 }),
        TX(g, 330, 288, "weight = finite", { "font-size": 15, fill: C.sub }),
        TX(g, 330, 316, "weight = infinity", { "font-size": 15, fill: C.orange, "font-weight": 700 })
      ];
      var ker = TX(g, 60, 360, "Shapley kernel (Thm 2):  pi(z') = (M-1) / [ C(M,|z'|) |z'| (M-|z'|) ]", { "font-size": 17, fill: C.violet, "font-weight": 700 });
      var res = TX(g, 60, 400, "=> squared loss + these weights give EXACT Shapley values (local accuracy holds).", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      var deep = TX(g, 60, 448, "Deep SHAP: back-propagate SHAP multipliers through the network layers.", { "font-size": 15, fill: C.sub });
      return { update: function (e) {
        reg.setAttribute("opacity", clamp(e / 0.2, 0, 1));
        rows.forEach(function (r, j) { r.setAttribute("opacity", clamp((e - 0.15 - j * 0.08) / 0.1, 0, 1)); });
        wts.forEach(function (w, j) { w.setAttribute("opacity", clamp((e - 0.2 - j * 0.08) / 0.1, 0, 1)); });
        ker.setAttribute("opacity", clamp((e - 0.5) / 0.15, 0, 1));
        res.setAttribute("opacity", clamp((e - 0.65) / 0.15, 0, 1));
        deep.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
        ctr.set(["2^M + M^3"]);
      } };
    });

  /* ============ scene 5 — user studies: SHAP matches human intuition ============ */
  step("Test 1 (Fig 4): 30 and 52 participants assign credit. SHAP matches humans far better than LIME or DeepLIFT - including on max, where DeepLIFT fails.",
    "Sickness score: 2 when both symptoms present, 5 when exactly one, 0 otherwise.",
    function (g) {
      var ctr = makeCounters(g, [{ x: 835, c: C.orange, label: "study participants" }]);
      TX(g, 60, 122, "Do the attributions match what humans say?", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      /* study A */
      box(g, 60, 150, 320, 120, C.teal, null);
      TX(g, 76, 176, "A: sickness score = 2", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 76, 202, "fever + cough present", { "font-size": 15, fill: C.sub });
      TX(g, 76, 226, "one symptom only -> 5,  none -> 0", { "font-size": 15, fill: C.sub });
      TX(g, 76, 252, "30 participants (Fig 4A)", { "font-size": 15, fill: C.dim });
      /* study B */
      box(g, 410, 150, 320, 120, C.blue, null);
      TX(g, 426, 176, "B: profit = max(5, 4, 0) = $5", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 426, 202, "three players' correct answers", { "font-size": 15, fill: C.sub });
      TX(g, 426, 226, "DeepLIFT gives 0 to the winner?", { "font-size": 15, fill: C.red });
      TX(g, 426, 252, "52 participants (Fig 4B)", { "font-size": 15, fill: C.dim });
      var win = TX(g, 60, 320, "Result: SHAP's attributions match the most common human explanation, LIME and DeepLIFT do not.", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var maxnote = TX(g, 60, 352, "On the max function SHAP splits credit correctly - it fixes DeepLIFT's known max-pooling failure.", { "font-size": 15, fill: C.sub });
      return { update: function (e) {
        win.setAttribute("opacity", clamp((e - 0.4) / 0.2, 0, 1));
        maxnote.setAttribute("opacity", clamp((e - 0.6) / 0.2, 0, 1));
        ctr.set(["30 + 52"]);
      } };
    });

  /* ============ scene 6 — headline: masking an MNIST CNN, class 8 -> 3 ============ */
  step("Test 3 (Fig 5): mask pixels by attribution rank on an MNIST CNN (2 conv + 2 dense). 50k samples; masking 20% of pixels flips class 8 to 3.",
    "Log-odds over 20 random images: better SHAP estimates mask the class flip faster.",
    function (g) {
      var ctr = makeCounters(g, [{ x: 835, c: C.red, label: "class after masking" }]);
      TX(g, 60, 122, "Explanations you can act on: switch the class", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      /* flow: pred 8 -> mask 20% -> pred 3 */
      var p8 = box(g, 70, 160, 130, 70, C.blue, "predicted: 8", 16);
      var mask = box(g, 270, 160, 210, 70, C.orange, "mask 20% of pixels", 15);
      var p3 = box(g, 550, 160, 130, 70, C.red, "predicted: 3", 16);
      var a1 = arrow(g, 205, 195, 265, 195, C.dim);
      var a2 = arrow(g, 485, 195, 545, 195, C.dim);
      TX(g, 70, 260, "order of masking = order of feature attribution (SHAP vs DeepLIFT vs LIME)", { "font-size": 15, fill: C.sub });
      var s1 = TX(g, 70, 300, "CNN: 2 conv + 2 dense layers, 10-way softmax; inputs normalized to [0,1]", { "font-size": 15, fill: C.sub });
      var s2 = TX(g, 70, 328, "SHAP and LIME both given 50k samples (LIME upgraded to single-pixel segments)", { "font-size": 15, fill: C.sub });
      var s3 = TX(g, 70, 356, "red = increases class prob, blue = decreases it; masking follows the attribution", { "font-size": 15, fill: C.sub });
      var res = TX(g, 70, 400, "Masking by better SHAP estimates drops the log-odds of the original class faster.", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      return { update: function (e) {
        p8.setAttribute("opacity", clamp(e / 0.2, 0, 1));
        mask.setAttribute("opacity", clamp((e - 0.15) / 0.2, 0, 1));
        a1.setAttribute("opacity", clamp((e - 0.25) / 0.15, 0, 1));
        a2.setAttribute("opacity", clamp((e - 0.35) / 0.15, 0, 1));
        p3.setAttribute("opacity", clamp((e - 0.45) / 0.15, 0, 1));
        s1.setAttribute("opacity", clamp((e - 0.55) / 0.12, 0, 1));
        s2.setAttribute("opacity", clamp((e - 0.65) / 0.12, 0, 1));
        s3.setAttribute("opacity", clamp((e - 0.72) / 0.12, 0, 1));
        res.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
        ctr.set(["8 -> 3"]);
      } };
    });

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
    TX(svg, 40, 54, "SHAP: one unique answer to 'which feature mattered?'", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Additive feature attribution unifies six methods - and proves the Shapley value is the only one that fits.",
      { "font-size": 17, fill: C.sub });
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
