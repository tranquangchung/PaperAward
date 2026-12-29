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
  step("Neural models were winning NLP tasks in 2016 — and nobody could see inside them.",
    "Section 1 · the problem: trained RNNs, LSTMs and seq2seq models were sealed boxes", function (g) {
    var gs = [];
    var box = S("g", null, g); gs.push(box);
    ["Standard RNN", "LSTM", "Bi-LSTM"].forEach(function (nm, i) {
      var x = 40 + i * 150;
      S("rect", { x: x, y: 150, width: 130, height: 90, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, box);
      TX(box, x + 14, 180, nm, { fill: C.ink, "font-size": 14, "font-weight": 800 });
      TX(box, x + 14, 202, "accuracy: good", { fill: C.dim, "font-size": 11.5 });
      TX(box, x + 14, 220, "reasoning: ???", { fill: C.dim, "font-size": 11.5 });
    });
    var arr = S("g", null, g); gs.push(arr);
    arrow(arr, 500, 195, 560, 195, C.teal);
    TX(arr, 502, 178, "probe", { fill: C.teal, "font-size": 12, "font-weight": 700 });
    var pr = S("g", null, g); gs.push(pr);
    var cards = [
      { y: 122, t: "Embedding heatmaps", d: "plot every dimension, red = +1, blue = −1" },
      { y: 192, t: "t-SNE maps", d: "cluster phrases by latent similarity" },
      { y: 262, t: "Derivative saliency", d: "S(e) = |∂Sc/∂e| — vote per input dimension" },
      { y: 332, t: "Variance salience", d: "deviation from the sentence-mean embedding" }
    ];
    cards.forEach(function (cd) {
      S("rect", { x: 575, y: cd.y, width: 345, height: 56, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, pr);
      TX(pr, 590, cd.y + 23, cd.t, { fill: C.teal, "font-size": 13.5, "font-weight": 800 });
      TX(pr, 590, cd.y + 43, cd.d, { fill: C.sub, "font-size": 11.5 });
    });
    TX(pr, 40, 310, "Li, Chen, Hovy & Jurafsky (NAACL 2016): one of the first", { fill: C.sub, "font-size": 12.5 });
    TX(pr, 40, 328, "systematic interpretability toolboxes for NLP sequence models.", { fill: C.sub, "font-size": 12.5 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("The core trick: linearize the score, then read the gradient as importance.",
    "Equations 1–3 · first-order Taylor expansion of the class score around the input", function (g) {
    var gs = [];
    var b1 = S("g", null, g); gs.push(b1);
    S("rect", { x: 40, y: 120, width: 880, height: 74, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, b1);
    TX(b1, 58, 150, "Sc(e)  ≈  w(e)ᵀ e + b", { fill: C.ink, "font-size": 20, "font-weight": 700 });
    TX(b1, 58, 178, "replace the wildly non-linear score with a straight line around the input", { fill: C.sub, "font-size": 12.5 });
    var b2 = S("g", null, g); gs.push(b2);
    S("rect", { x: 40, y: 210, width: 880, height: 74, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, b2);
    TX(b2, 58, 240, "w(e) = ∂Sc / ∂e  | at e", { fill: C.blue, "font-size": 20, "font-weight": 700 });
    TX(b2, 58, 268, "one partial derivative per embedding dimension: how fast the verdict moves", { fill: C.sub, "font-size": 12.5 });
    var b3 = S("g", null, g); gs.push(b3);
    S("rect", { x: 40, y: 300, width: 880, height: 74, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, b3);
    TX(b3, 58, 330, "S(e) = |w(e)|", { fill: C.teal, "font-size": 22, "font-weight": 800 });
    TX(b3, 58, 358, "take magnitudes: a big derivative either way means the decision leans on that word-dimension", { fill: C.sub, "font-size": 12.5 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("“I hate the movie”: all three models say negative — but only the gated ones focus.",
    "Section 5.1 · saliency heatmaps on SST models (dim 60, dropout 0.1) + sentence accuracy", function (g) {
    var gs = [];
    function panel(x0, name, hateDark, spread) {
      var b = S("g", null, g);
      TX(b, x0 + 4, 132, name, { fill: C.ink, "font-size": 12.5, "font-weight": 800 });
      var words = ["I", "hate", "the", "movie"];
      words.forEach(function (w, r) {
        TX(b, x0, 162 + r * 34, w, { fill: C.sub, "font-size": 12 });
        for (var c = 0; c < 8; c++) {
          var v = (r === 1 && hateDark > 0.5) ? (c % 3 === 0 ? hateDark : 0.12)
            : spread * (0.25 + 0.7 * Math.abs(Math.sin(r * 3.1 + c * 1.7)));
          S("rect", { x: x0 + 46 + c * 18, y: 148 + r * 34, width: 16, height: 26, fill: C.blue, opacity: v.toFixed(2) }, b);
        }
      });
      return b;
    }
    var p1 = panel(40, "Recurrent", 0.35, 0.75); gs.push(p1);
    var p2 = panel(250, "LSTM", 0.9, 0.5); gs.push(p2);
    var p3 = panel(460, "Bi-LSTM", 1.0, 0.22); gs.push(p3);
    var bars = S("g", null, g); gs.push(bars);
    var acc = [["Standard RNN", 0.429], ["LSTM", 0.469], ["Bi-LSTM", 0.488]];
    TX(bars, 700, 132, "SST fine-grained accuracy", { fill: C.ink, "font-size": 12.5, "font-weight": 800 });
    acc.forEach(function (a, i) {
      var y = 150 + i * 52;
      TX(bars, 700, y + 14, a[0], { fill: C.sub, "font-size": 12 });
      S("rect", { x: 700, y: y + 20, width: 180 * (a[1] / 0.5), height: 14, rx: 3, fill: i === 2 ? C.teal : C.slate }, bars);
      TX(bars, 700 + 180 * (a[1] / 0.5) + 8, y + 32, a[1].toFixed(3), { fill: C.ink, "font-size": 12.5, "font-weight": 700 });
    });
    TX(bars, 700, 330, "Bi-LSTM: near-zero emphasis", { fill: C.sub, "font-size": 11.5 });
    TX(bars, 700, 346, "on every word but “hate”", { fill: C.sub, "font-size": 11.5 });
    var note = S("g", null, g); gs.push(note);
    TX(note, 40, 320, "plain RNN spreads salience over “the”, “movie” and punctuation — gating buys sharp focus,", { fill: C.sub, "font-size": 12.5 });
    TX(note, 40, 338, "and “hate” still stands out after 7–8 steps: no vanishing gradients here.", { fill: C.sub, "font-size": 12.5 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("t-SNE reveals learned linguistics: “not bad” stays negative.",
    "Section 4 · t-SNE on latent representations: negation is asymmetric, like markedness", function (g) {
    var gs = [];
    function cloud(pts, col) {
      var b = S("g", null, g);
      pts.forEach(function (p) {
        S("circle", { cx: p[0], cy: p[1], r: 3.2, fill: col }, b);
        TX(b, p[0] + 7, p[1] + 4, p[2], { fill: C.sub, "font-size": 11.5 });
      });
      return b;
    }
    var pos = cloud([
      [190, 360, "good"], [160, 405, "nice"], [255, 420, "love"], [130, 350, "amazing"]
    ], C.teal); gs.push(pos);
    TX(pos, 120, 465, "positive phrases", { fill: C.teal, "font-size": 12, "font-weight": 700 });
    var neg = cloud([
      [700, 180, "bad"], [760, 235, "terrible"], [620, 150, "awful"], [810, 175, "worst"]
    ], C.red); gs.push(neg);
    TX(neg, 620, 115, "negative phrases", { fill: C.red, "font-size": 12, "font-weight": 700 });
    var ng = S("g", null, g); gs.push(ng);
    arrow(ng, 250, 355, 660, 215, C.red, "5 5");
    TX(ng, 330, 350, "“not good”, “not nice” flip to negatives", { fill: C.red, "font-size": 12.5, "font-weight": 700 });
    var nb = S("g", null, g); gs.push(nb);
    S("circle", { cx: 600, cy: 300, r: 4.5, fill: C.orange }, nb);
    TX(nb, 610, 304, "“not bad”", { fill: C.orange, "font-size": 13, "font-weight": 800 });
    TX(nb, 610, 324, "clusters closer to NEGATIVE — “good” is the", { fill: C.sub, "font-size": 12 });
    TX(nb, 610, 340, "unmarked pole (Horn 1989). Not a fixed “not” flip.", { fill: C.sub, "font-size": 12 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("But the probe has limits: derivatives miss what the model still uses.",
    "Section 5.1 · concessive sentence: “I hate the movie though the plot is interesting”", function (g) {
    var gs = [];
    var sent = S("g", null, g); gs.push(sent);
    var toks = ["I", "hate", "the", "movie", "though", "the", "plot", "is", "interesting"];
    var lit = [false, false, false, false, false, false, true, true, true];
    var x = 40;
    toks.forEach(function (tk, i) {
      var w = 14 + tk.length * 8.6;
      S("rect", { x: x, y: 140, width: w, height: 30, rx: 6, fill: lit[i] ? C.blue : "none", "fill-opacity": lit[i] ? 0.45 : 0, stroke: lit[i] ? C.blue : C.line, "stroke-width": 1.5 }, sent);
      TX(sent, x + 8, 160, tk, { fill: C.ink, "font-size": 12.5 });
      x += w + 8;
    });
    TX(sent, 40, 118, "standard RNN saliency lights up ONLY the positive clause:", { fill: C.sub, "font-size": 13 });
    var map = S("g", null, g); gs.push(map);
    TX(map, 40, 230, "RNN map:", { fill: C.sub, "font-size": 12.5 });
    var x2 = 130;
    toks.forEach(function (tk, i) {
      var w = 14 + tk.length * 8.6;
      var v = lit[i] ? 0.85 : 0.08;
      S("rect", { x: x2, y: 212, width: w, height: 26, rx: 4, fill: C.blue, opacity: v }, map);
      x2 += w + 8;
    });
    var verdict = S("g", null, g); gs.push(verdict);
    S("rect", { x: 40, y: 280, width: 880, height: 96, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, verdict);
    TX(verdict, 58, 308, "Yet the model classifies the sentence correctly as NEGATIVE — and calls “the plot is interesting”", { fill: C.ink, "font-size": 13.5, "font-weight": 700 });
    TX(verdict, 58, 330, "positive when tested alone. The first-order map under-reports contributions the model does use:", { fill: C.ink, "font-size": 13.5, "font-weight": 700 });
    TX(verdict, 58, 356, "a linear approximation is rough for highly non-linear functions. LSTM/Bi-LSTM damp the second clause instead.", { fill: C.sub, "font-size": 12.5 });
    var s2s = S("g", null, g); gs.push(s2s);
    TX(s2s, 40, 410, "Bonus probe — seq2seq autoencoder on 4M WMT'14 sentences: derivatives at each decoding step show", { fill: C.sub, "font-size": 12.5 });
    TX(s2s, 40, 428, "automatic alignments (predict “hate” → look back at source “hate”) and a hand-off: the language model", { fill: C.sub, "font-size": 12.5 });
    TX(s2s, 40, 446, "takes over as source influence fades while predicting “boring”.", { fill: C.sub, "font-size": 12.5 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("What to remember: gradients as votes, and meaning that stays asymmetric.",
    "Takeaways · saliency, markedness, limits — one of the founding papers of NLP interpretability", function (g) {
    var gs = [];
    var t1 = S("g", null, g); gs.push(t1);
    S("rect", { x: 40, y: 140, width: 280, height: 150, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, t1);
    TX(t1, 180, 190, "S(e) = |w(e)|", { fill: C.teal, "font-size": 21, "font-weight": 800, "text-anchor": "middle" });
    TX(t1, 180, 220, "NLP saliency starts here:", { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
    TX(t1, 180, 238, "gradients as per-word votes", { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
    var t2 = S("g", null, g); gs.push(t2);
    S("rect", { x: 340, y: 140, width: 280, height: 150, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 2 }, t2);
    TX(t2, 480, 190, "not bad → neg.", { fill: C.orange, "font-size": 21, "font-weight": 800, "text-anchor": "middle" });
    TX(t2, 480, 220, "linguistic structure appears", { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
    TX(t2, 480, 238, "in embeddings on its own", { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
    var t3 = S("g", null, g); gs.push(t3);
    S("rect", { x: 640, y: 140, width: 280, height: 150, rx: 12, fill: "none", stroke: C.blue, "stroke-width": 2 }, t3);
    TX(t3, 780, 190, "0.488", { fill: C.blue, "font-size": 30, "font-weight": 800, "text-anchor": "middle" });
    TX(t3, 780, 220, "Bi-LSTM SST accuracy — the focus", { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
    TX(t3, 780, 238, "the heatmaps make visible", { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
    var bar = S("g", null, g); gs.push(bar);
    TX(bar, 40, 340, "Gated models focus harder on key words; linear probes can under-report", { fill: C.sub, "font-size": 13.5 });
    TX(bar, 40, 362, "what non-linear models actually use. Post-hoc, cheap — and still a baseline today.", { fill: C.sub, "font-size": 13.5 });
    S("rect", { x: 40, y: 392, width: 880, height: 10, rx: 5, fill: C.slate }, bar);
    S("rect", { x: 40, y: 392, width: 880 * 0.92, height: 10, rx: 5, fill: C.teal }, bar);
    TX(bar, 40, 428, "cited ~790 times — the interpretability baseline every attribution method is compared against", { fill: C.dim, "font-size": 12 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Visualizing and Understanding Neural Models in NLP", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Li et al. - NAACL 2016: heatmaps, t-SNE and saliency S(e)=|w(e)| open the black box of sequence models", { "font-size": 16, fill: C.sub });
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
