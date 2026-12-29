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
  function lerp(a, b, t) { return a + (b - a) * t; }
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
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }
  step("TF-IDF and BM25 score a query-document pair as an inner product of bag-of-words vectors.", "Section 2: sparse scoring.", function (g) {
    head(g, "Sparse retrieval is just an inner product");
    S("rect", { x: 40, y: 160, width: 250, height: 58, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 56, 184, "query q", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    TX(g, 56, 204, "{ river, bank }", { "font-size": 14 });
    S("rect", { x: 40, y: 250, width: 250, height: 58, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 56, 274, "document d", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    TX(g, 56, 294, "{ river, bank, flow, ... }", { "font-size": 14 });
    arrow(g, 300, 190, 350, 210, C.dim);
    arrow(g, 300, 280, 350, 238, C.dim);
    chip(g, 360, 200, 150, 44, "score = (q, d)", C.teal);
    arrow(g, 520, 222, 570, 222, C.dim);
    S("rect", { x: 580, y: 168, width: 210, height: 108, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 606, 196, "BM25 / TF-IDF", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    TX(g, 600, 220, "idf term weights", { "font-size": 13 });
    TX(g, 600, 240, "length normalization", { "font-size": 13 });
    TX(g, 600, 260, "still an inner product", { "font-size": 13 });
    var n1 = TX(g, 40, 350, "goal of dense retrieval: a k-dim encoding that keeps this ranking", { "font-size": 14 });
    var n2 = TX(g, 40, 374, "fidelity = how well the compressed score reproduces sparse order", { "font-size": 14 });
    chip(g, 40, 430, 880, 44, "TERM OVERLAP IS THE RANKING EVERY DENSE ENCODER MUST MIMIC.", C.teal);
    return {
      update: function (t) {
        n1.setAttribute("opacity", clamp(t * 2 - 0.5, 0, 1));
        n2.setAttribute("opacity", clamp(t * 2 - 0.9, 0, 1));
      }
    };
  });
  step("A random projection f(x) = Ax preserves inner products unless the normalized margin is tiny.", "Section 2.1: fidelity bounds.", function (g) {
    head(g, "Compress to k dims: the margin decides");
    S("rect", { x: 40, y: 160, width: 130, height: 40, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 60, 185, "x (bag of words)", { "font-size": 12 });
    arrow(g, 180, 180, 226, 180, C.dim);
    S("rect", { x: 236, y: 160, width: 120, height: 40, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 254, 178, "f(x) = Ax", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    TX(g, 250, 194, "A: +-1/sqrt(k)", { "font-size": 11 });
    arrow(g, 366, 180, 412, 180, C.dim);
    S("rect", { x: 422, y: 160, width: 170, height: 40, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 440, 185, "score (f(q), f(d))", { "font-size": 12 });
    S("rect", { x: 40, y: 226, width: 552, height: 52, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 56, 248, "margin  mu(q, d1, d2) = (q . (d1 - d2)) / (||q|| ||d1 - d2||)", { "font-size": 13, fill: C.ink });
    TX(g, 56, 268, "cosine-like gap between gold and competitor - invariant to rescaling", { "font-size": 12 });
    S("rect", { x: 40, y: 300, width: 552, height: 52, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 56, 322, "Lemma 1:  flip prob  beta <= 4 exp( -(k/2) (eps^2/2 - eps^3/3) )", { "font-size": 13, fill: C.ink });
    TX(g, 56, 342, "solved:  k >= 2 (eps^2/2 - eps^3/3)^-1 ln(4/beta)", { "font-size": 13 });
    var n1 = TX(g, 620, 190, "big margin:", { "font-size": 13, fill: C.teal, "font-weight": 700 });
    var n2 = TX(g, 620, 210, "small k suffices", { "font-size": 12 });
    var n3 = TX(g, 620, 260, "tiny margin:", { "font-size": 13, fill: C.red, "font-weight": 700 });
    var n4 = TX(g, 620, 280, "k explodes", { "font-size": 12 });
    var n5 = TX(g, 40, 380, "Lemma 2 adds only ln(collection size) for recall@r - cheap insurance", { "font-size": 13 });
    chip(g, 40, 430, 880, 44, "SMALL MARGINS COST DIMENSIONS - THAT IS THE WHOLE THEORY.", C.orange);
    return {
      update: function (t) {
        n1.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
        n2.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
        n3.setAttribute("opacity", clamp(t * 3 - 1.0, 0, 1));
        n4.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1));
        n5.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
      }
    };
  });
  step("Binning by document length shows margins shrinking; BM25 recall holds while dual encoders fall.", "Sections 2.1, 5: Figures 1 and 3.", function (g) {
    head(g, "Long documents: smaller margins, bigger k*");
    TX(g, 80, 170, "normalized margin", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    S("line", { x1: 80, y1: 330, x2: 400, y2: 330, stroke: C.line, "stroke-width": 2 }, g);
    S("rect", { x: 120, y: 210, width: 60, height: 120, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 108, 352, "short doc", { "font-size": 12 });
    TX(g, 128, 200, "0.5", { "font-size": 12, fill: C.teal });
    S("rect", { x: 260, y: 312, width: 60, height: 18, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
    TX(g, 240, 352, "long doc", { "font-size": 12 });
    TX(g, 252, 302, "0.007", { "font-size": 12, fill: C.red });
    TX(g, 460, 170, "ICT recall@1, 3M docs", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    S("line", { x1: 460, y1: 330, x2: 900, y2: 330, stroke: C.line, "stroke-width": 2 }, g);
    S("rect", { x: 500, y: 196, width: 56, height: 134, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 486, 352, "BM25-bi", { "font-size": 12 });
    TX(g, 502, 186, "94.5", { "font-size": 12, fill: C.teal });
    S("rect", { x: 610, y: 210, width: 56, height: 120, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 596, 352, "ME-BERT-768", { "font-size": 12 });
    TX(g, 612, 200, "85.2", { "font-size": 12, fill: C.orange });
    S("rect", { x: 720, y: 240, width: 56, height: 90, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
    TX(g, 712, 352, "DE-BERT-768", { "font-size": 12 });
    TX(g, 726, 230, "63.0", { "font-size": 12, fill: C.red });
    var n1 = TX(g, 80, 384, "BM25 min margin 6.8e-06 vs boolean 0.0169: length normalization shrinks every gap", { "font-size": 13 });
    var n2 = TX(g, 80, 406, "right panel: 400-token passages (Table 3)", { "font-size": 12 });
    chip(g, 40, 430, 880, 44, "BM25 HOLDS NEAR 1.0; SINGLE-VECTOR DENSE RETRIEVAL COLLAPSES.", C.red);
    return {
      update: function (t) {
        n1.setAttribute("opacity", clamp(t * 2 - 0.7, 0, 1));
        n2.setAttribute("opacity", clamp(t * 2 - 1.0, 0, 1));
      }
    };
  });
  step("ME-BERT encodes the document as m token vectors and scores the max inner product with the query.", "Section 3: multi-vector model.", function (g) {
    head(g, "ME-BERT: one query vector, m document vectors");
    S("rect", { x: 300, y: 158, width: 200, height: 40, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 322, 183, "query:  h1(x)  [CLS]", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    var xs = [120, 280, 440, 600];
    for (var i = 0; i < 4; i++) {
      S("rect", { x: xs[i], y: 290, width: 120, height: 40, rx: 6, fill: "none", stroke: i === 1 ? C.teal : C.line, "stroke-width": i === 1 ? 3 : 2 }, g);
      TX(g, xs[i] + 20, 315, "h" + (i + 1) + "(y)", { "font-size": 13, fill: i === 1 ? C.teal : C.sub });
      arrow(g, xs[i] + 60, 290, 400, 198, i === 1 ? C.teal : C.dim);
    }
    TX(g, 168, 268, "max", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    S("rect", { x: 120, y: 352, width: 600, height: 40, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 140, 377, "score = max_j < h1(x), hj(y) >   -   each hj is its own ANN index entry", { "font-size": 13, fill: C.ink });
    var n1 = TX(g, 748, 200, "Theorem 1:", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    var n2 = TX(g, 748, 220, "segment margin >=", { "font-size": 12 });
    var n3 = TX(g, 748, 238, "full-doc margin", { "font-size": 12 });
    var n4 = TX(g, 748, 286, "m short vectors beat", { "font-size": 12 });
    var n5 = TX(g, 748, 304, "one long one", { "font-size": 12 });
    chip(g, 40, 430, 880, 44, "MAX INNER PRODUCT: MARGINS RESTORED, SEARCH STILL SUBLINEAR.", C.teal);
    return {
      update: function (t) {
        n1.setAttribute("opacity", clamp(t * 2 - 0.5, 0, 1));
        n2.setAttribute("opacity", clamp(t * 2 - 0.7, 0, 1));
        n3.setAttribute("opacity", clamp(t * 2 - 0.9, 0, 1));
        n4.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
        n5.setAttribute("opacity", clamp(t * 2 - 1.4, 0, 1));
      }
    };
  });
  step("The hybrid linearly mixes dense and BM25 scores with one weight lambda tuned on dev.", "Section 3: sparse-dense hybrid.", function (g) {
    head(g, "Hybrid: one scalar buys both worlds");
    S("rect", { x: 60, y: 180, width: 220, height: 46, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 84, 208, "s_BM25(q, d)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
    S("rect", { x: 60, y: 260, width: 220, height: 46, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 78, 288, "s_dense  (ME-BERT)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
    arrow(g, 290, 203, 370, 232, C.dim);
    arrow(g, 290, 283, 370, 254, C.dim);
    S("rect", { x: 380, y: 210, width: 250, height: 66, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 400, 238, "s = lam * s_dense", { "font-size": 14, fill: C.ink, "font-weight": 700 });
    TX(g, 400, 260, "  + (1 - lam) * s_BM25", { "font-size": 14, fill: C.ink, "font-weight": 700 });
    arrow(g, 640, 243, 700, 243, C.dim);
    S("rect", { x: 710, y: 210, width: 190, height: 66, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 730, 238, "rerank union of", { "font-size": 13 });
    TX(g, 730, 258, "top-n from each", { "font-size": 13 });
    var n1 = TX(g, 60, 350, "lam tuned once on dev; no per-query learning", { "font-size": 14 });
    var n2 = TX(g, 60, 376, "dense supplies semantics; BM25 supplies exact overlap on long docs", { "font-size": 14 });
    chip(g, 40, 430, 880, 44, "THE MIX HELPS MOST EXACTLY WHERE DENSE MODELS ARE WEAKEST.", C.blue);
    return {
      update: function (t) {
        n1.setAttribute("opacity", clamp(t * 2 - 0.6, 0, 1));
        n2.setAttribute("opacity", clamp(t * 2 - 1.0, 0, 1));
      }
    };
  });
  step("On MS MARCO and TREC DL, me-hybrid leads first-stage retrieval; gains grow with document length.", "Section 7: results.", function (g) {
    head(g, "Results: multi-vector + hybrid win");
    var rows = [
      ["ICT retrieval, 400-token docs (MRR@10)", "DE-BERT-768  63.0   ->   ME-BERT-768  85.2   ->   BM25-bi  94.5"],
      ["MS MARCO dev retrieval (MRR@10)", "de-bert  0.302   ->   me-bert  0.334   ->   me-hybrid-e  0.343"],
      ["TREC DL 2019 test passage", "me-hybrid-e:  MRR(MS) 0.336,  NDCG@10 0.706,  holes@10 0.051"]
    ];
    var tx = [];
    for (var i = 0; i < 3; i++) {
      TX(g, 60, 180 + i * 66, rows[i][0], { "font-size": 13, fill: C.sub });
      tx.push(TX(g, 60, 204 + i * 66, rows[i][1], { "font-size": 15, fill: C.ink, "font-weight": 700 }));
    }
    var n1 = TX(g, 60, 390, "and Figure 7: me-bert beats de-bert at equal query latency on ScaNN", { "font-size": 13 });
    chip(g, 40, 430, 880, 44, "M SHORT VECTORS + A BM25 MIX BEAT ONE LONG DENSE VECTOR.", C.teal);
    return {
      update: function (t) {
        for (var j = 0; j < 3; j++) tx[j].setAttribute("opacity", clamp(t * 3 - j * 0.5, 0, 1));
        n1.setAttribute("opacity", clamp(t * 2 - 1.3, 0, 1));
      }
    };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Sparse, Dense, and Attentional Representations for Text Retrieval", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Long documents shrink dense margins; m-vector max inner products and a BM25 mix fix it.", { "font-size": 16, fill: C.sub });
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

