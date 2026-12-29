/* How Can We Know What Language Models Know? / LPAQA (Jiang, Xu, Araki & Neubig - TACL 2020) - 5 scenes.
   All numbers from the paper (aclanthology 2020.tacl-1.28): Figures 1-3; Tables 1-10. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---- scene 1: one prompt is a lottery ---- */
  step("One prompt is a lottery", "Same fact - who made DirectX? - asked BERT three ways (Figure 1).", function (g, t) {
    heading(g, "A single prompt hides knowledge");
    card(g, 60, 150, 260, 210, C.blue, "Manual prompt", ["\"DirectX is developed by ___\"", "", "1. Intel  -1.06", "2. Microsoft  -2.21", "(correct answer: rank 2)"]);
    card(g, 350, 150, 260, 210, C.orange, "Mined prompt", ["\"___ released the DirectX\"", "", "1. Microsoft  -1.77", "2. They  -2.43", "3. It  -2.80"]);
    card(g, 640, 150, 260, 210, C.teal, "Paraphrased prompt", ["\"DirectX is created by ___\"", "", "1. Microsoft  -2.23", "2. Intel  -2.30", "3. default  -2.96"]);
    arrow(g, 322, 255, 348, 255, C.sub);
    arrow(g, 612, 255, 638, 255, C.sub);
    TX(g, 480, 420, "Two of three prompts find Microsoft; the manual one is confidently wrong about Intel.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 452, "Probe accuracy with one hand-written prompt is only a LOWER BOUND on LM knowledge.", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    return { update: function (tt) { } };
  });

  /* ---- scene 2: where prompts come from ---- */
  step("Generating prompts automatically", "Mining (Section 3.1) and back-translation paraphrasing (Section 3.2).", function (g, t) {
    heading(g, "Two ways to find better prompts");
    card(g, 60, 150, 380, 210, C.blue, "Mining (no manual seeds)", ["Distant supervision: Wikipedia", "sentences containing both x and y.", "Middle-word: \"x was born in y\".", "Dependency path: \"capital of", "x is y\".  Keep T = 40."]);
    card(g, 520, 150, 380, 210, C.orange, "Paraphrasing (back-translation)", ["Translate the seed into B = 7", "German variants, back-translate", "each: B x B candidates ranked", "by round-trip probability;", "keep the top T = 40."]);
    arrow(g, 250, 362, 250, 388, C.sub);
    arrow(g, 710, 362, 710, 388, C.sub);
    TX(g, 480, 420, "Mined prompts vary more (edit distance 3.27) than paraphrases (2.73) - diversity for free.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 452, "Noise filter: drop stopword-only prompts and anything longer than 10 words.", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    return { update: function (tt) { } };
  });

  /* ---- scene 3: rank, then ensemble ---- */
  step("From pool to answer", "Rank prompts on T-REx-train, then combine them three ways (Section 4).", function (g, t) {
    heading(g, "Rank, then ensemble");
    card(g, 60, 160, 260, 190, C.dim, "Top-1", ["Rank prompts by accuracy", "A(t) on T-REx-train:", "~949 pairs per relation,", "disjoint from test.", "Use the winner alone."]);
    card(g, 350, 160, 260, 190, C.blue, "Rank ensemble", ["Average the log-probs", "of the top K prompts,", "softmax into object", "probabilities. Log space", "punishes objects any", "prompt rejects."]);
    card(g, 640, 160, 260, 190, C.teal, "Optimized ensemble", ["Learn softmax weights", "per relation with Adam,", "maximizing gold-object", "probability. Best setting:", "Mine + Man."]);
    arrow(g, 322, 255, 348, 255, C.sub);
    arrow(g, 612, 255, 638, 255, C.sub);
    TX(g, 480, 400, "Rank ensemble: s(y) = mean of top-K log P(y | x, t_i).   Optimized: learned weights theta_r.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 436, "Ensembling almost always beats the single best prompt: Top1 to Top3 to Top5 to Opti.", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    TX(g, 480, 472, "The prompt pool is a resource - spend it.", { "text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": 700 });
    return { update: function (tt) { } };
  });

  /* ---- scene 4: LAMA results ---- */
  step("Results on LAMA", "Micro-averaged accuracy, BERT-base, T-REx subset (Table 2).", function (g, t) {
    heading(g, "Prompting adds 8.5 points");
    var rows = [
      ["Manual prompt", "31.1", 31.1, C.dim],
      ["Best single prompt", "34.1", 34.1, C.sub],
      ["Optimized ensemble", "39.6", 39.6, C.teal],
      ["Oracle (any prompt)", "52.6", 52.6, C.orange]
    ];
    var bars = [];
    var W = 420, x0 = 340;
    for (var i = 0; i < 4; i++) {
      var y = 160 + i * 58;
      TX(g, x0 - 14, y + 18, rows[i][0], { "text-anchor": "end", fill: C.ink, "font-size": 13, "font-weight": 600 });
      S("rect", { x: x0, y: y, width: W, height: 26, fill: C.sub, opacity: 0.15 }, g);
      bars.push(S("rect", { x: x0, y: y, width: 0, height: 26, fill: rows[i][3] }, g));
      TX(g, x0 + W + 16, y + 18, rows[i][1], { fill: C.ink, "font-size": 14, "font-weight": 700 });
    }
    TX(g, 480, 420, "BERT-large: 32.3 to 43.9, oracle 56.1.  ERNIE reaches 43.8 with the same prompts.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 452, "Majority-class baseline scores 22.0% micro but only 2.2% macro.", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    return {
      update: function (tt) {
        for (var i = 0; i < 4; i++) {
          bars[i].setAttribute("width", Math.max(0, W * rows[i][2] / 60 * ease(clamp((tt - 0.1 - i * 0.13) / 0.35, 0, 1))));
        }
      }
    };
  });

  /* ---- scene 5: headline ---- */
  step("Prompts are the bottleneck", "What the paper leaves behind (Tables 2, 4, 6).", function (g, t) {
    heading(g, "Measure knowledge through many prompts");
    card(g, 60, 170, 260, 160, C.blue, "+8.5 accuracy points", ["31.1 to 39.6 on LAMA", "(BERT-base) with zero", "retraining - just better", "questions."]);
    card(g, 350, 170, 260, 160, C.orange, "1 word, +23.2", ["\"plays in\" to \"plays at\"", "flips predictions: large", "LMs are brittle to how", "they are queried."]);
    card(g, 640, 170, 260, 160, C.teal, "52.6% oracle", ["Facts elicitable by some", "prompt, yet not extracted", "by the best ensemble -", "prompting headroom left."]);
    TX(g, 480, 400, "LPAQA releases 40 mined and paraphrased prompts per relation, with ensemble weights.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 472, "One prompt measures a lower bound. Many prompts measure the model.", { "text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": 700 });
    return { update: function (tt) { } };
  }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How Can We Know What Language Models Know?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Jiang, Xu, Araki & Neubig, TACL 2020 — one cloze prompt is a lower bound; 40 prompts per relation lift LAMA to 39.6%.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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