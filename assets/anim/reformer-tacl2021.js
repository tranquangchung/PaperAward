/* Efficient Content-Based Sparse Attention with Routing Transformers / Reformer (Roy, Saffar, Vaswani & Grangier - TACL 2021) - 5 scenes.
   All numbers from the paper (aclanthology 2021.tacl-1.4): Figure 1; Tables 1-7. */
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
  /* ---- scene 1: the quadratic wall ---- */
  step("The quadratic wall", "Self-attention scores every token against every token.", function (g, t) {
    heading(g, "n tokens, n-squared pairs");
    card(g, 60, 160, 380, 200, C.blue, "Full attention", ["Every query scores every past key:", "an n x n matrix, O(n^2 d).", "", "PG-19 books are trained on", "sequences of 8192 tokens -", "the matrix alone is huge."]);
    card(g, 520, 160, 380, 200, C.orange, "Fixed sparsity patterns", ["Local: a window near the diagonal.", "Strided: periodic dots.", "", "Cheap, but the pattern never", "depends on what the tokens", "actually mean."]);
    arrow(g, 442, 260, 518, 260, C.sub);
    TX(g, 480, 420, "The ask: attention that is cheap AND content-aware - queries must reach distant, relevant tokens.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 452, "Fixed patterns cannot; a full scan can but costs O(n^2 d).", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    return { update: function (tt) { } };
  });

  /* ---- scene 2: three attention patterns ---- */
  step("Local vs strided vs routing", "2-D attention schemes from Figure 1: rows are outputs, columns are inputs.", function (g, t) {
    heading(g, "Three ways to sparsify attention");
    var N = 16, cell = 11, y0 = 170;
    var xs = [72, 392, 712];
    var colors = [C.blue, C.orange, C.teal, C.red];
    for (var m = 0; m < 3; m++) {
      var x0 = xs[m];
      for (var i = 0; i < N; i++) {
        for (var j = 0; j < N; j++) {
          var on = false, col = C.blue;
          if (m === 0) { on = (i - j >= 0 && i - j <= 3); }
          if (m === 1) { on = ((i - j) % 4 === 0 && i >= j); }
          if (m === 2) { var cid = Math.floor(i / 4); on = (Math.floor(j / 4) === cid && j <= i); col = colors[cid]; }
          if (on) S("rect", { x: x0 + j * cell, y: y0 + i * cell, width: cell - 1.5, height: cell - 1.5, fill: col, opacity: 0.85 }, g);
          else S("rect", { x: x0 + j * cell, y: y0 + i * cell, width: cell - 1.5, height: cell - 1.5, fill: C.sub, opacity: 0.10 }, g);
        }
      }
    }
    TX(g, xs[0] + 88, y0 + N * cell + 26, "(a) Local attention", { "text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": 600 });
    TX(g, xs[1] + 88, y0 + N * cell + 26, "(b) Strided attention", { "text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": 600 });
    TX(g, xs[2] + 88, y0 + N * cell + 26, "(c) Routing attention", { "text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": 600 });
    TX(g, 480, 420, "One color = one cluster: routing lets a token attend to same-meaning keys scattered across the whole sequence.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 452, "Each token's cluster is decided by content - the pattern is different per example.", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    return { update: function (tt) { } };
  });

  /* ---- scene 3: the routing pipeline ---- */
  step("How routing works", "One layer of the Routing Transformer (Algorithm 1).", function (g, t) {
    heading(g, "Cluster, attend, scatter");
    card(g, 45, 160, 195, 190, C.dim, "1. Normalize", ["Q, K, V projections,", "then LayerNorm onto", "the unit ball - MIPS", "becomes a NN search."]);
    card(g, 283, 160, 195, 190, C.blue, "2. Score + assign", ["Dot every token with", "k centroids; the top", "n/k per cluster keeps", "clusters equal size."]);
    card(g, 521, 160, 195, 190, C.teal, "3. Attend", ["Gather one cluster's", "Q, K, V; dense softmax", "attention on small", "k x w x w blocks."]);
    card(g, 759, 160, 195, 190, C.orange, "4. Scatter + learn", ["Write outputs back;", "EMA centroids, decay", "0.999; half of the heads", "always stay local."]);
    arrow(g, 242, 255, 281, 255, C.sub);
    arrow(g, 480, 255, 519, 255, C.sub);
    arrow(g, 718, 255, 757, 255, C.sub);
    TX(g, 480, 400, "Cost: O(nkd + n^2 d / k), balanced at k = sqrt(n)  ->  O(n^1.5 d) instead of O(n^2 d).", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 436, "Causal models share queries and keys (K = Q) instead of adding a second mask.", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    return { update: function (tt) { } };
  });

  /* ---- scene 4: results ---- */
  step("Results on long sequences", "PG-19 book generation, test perplexity (Table 5) - lower is better.", function (g, t) {
    heading(g, "State of the art with fewer layers");
    var rows = [
      ["Local Transformer", "39.3", 39.3, C.dim],
      ["Transformer-XL", "36.3", 36.3, C.sub],
      ["Compressive Transformer", "33.6", 33.6, C.sub],
      ["Routing Transformer", "33.2", 33.2, C.teal]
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
    TX(g, 480, 420, "WikiText-103: 15.8 perplexity with 10 layers (Transformer-XL: 18.3, 18 layers).", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 452, "ImageNet-64: 3.43 bits/dim beats Sparse Transformer's 3.44; Reformer's fixed LSH gets 3.65.", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    return {
      update: function (tt) {
        for (var i = 0; i < 4; i++) {
          bars[i].setAttribute("width", Math.max(0, W * rows[i][2] / 45 * ease(clamp((tt - 0.1 - i * 0.13) / 0.35, 0, 1))));
        }
      }
    };
  });

  /* ---- scene 5: headline ---- */
  step("What the paper leaves behind", "Tables 2, 4, 5, 7 and the open-source TensorFlow release.", function (g, t) {
    heading(g, "Content-based sparsity works");
    card(g, 60, 170, 260, 160, C.blue, "-2.5 perplexity", ["18.3 to 15.8 on WikiText-103", "with 8 fewer layers than", "Transformer-XL - trained", "directly on long text."]);
    card(g, 350, 170, 260, 160, C.orange, "33.2 on PG-19", ["New state of the art at", "8192-token sequences,", "beating 36-layer models;", "local attention stays", "a strong baseline."]);
    card(g, 640, 170, 260, 160, C.teal, "O(n^1.5 d)", ["vs O(n^2 d) for full", "attention, with clusters", "chosen by content -", "k = sqrt(n) balances", "both cost terms."]);
    TX(g, 480, 400, "Code: google-research/routing_transformer (TensorFlow).", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 472, "Fixed patterns miss meaning. Clusters find it.", { "text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": 700 });
    return { update: function (tt) { } };
  }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Efficient Content-Based Sparse Attention with Routing Transformers", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Roy, Saffar, Vaswani & Grangier, TACL 2021 — k-means routing attends within clusters at O(n^1.5 d); PG-19 state of the art.",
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