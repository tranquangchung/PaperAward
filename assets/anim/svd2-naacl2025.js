/* SVD-LLM V2 heterogeneous-ratio LLM compression (Wang et al. - NAACL 2025) - 5 scenes.
   All numbers from the paper (2025.naacl-long.217): Tables 1-2, 4; Figures 3-5. */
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
  /* ---- scene 1: two moves ---- */
  step("The recipe in one line: allocate, then truncate stably", "Both moves attack the same target: the truncation loss ||WX - W'X||_F.", function (g, t) {
    heading(g, "Two moves, one objective");
    card(g, 60, 150, 260, 200, C.blue, "1. Uneven budgets", ["Group weights by type (Q, K,", "gate, up...), measure each", "matrix's truncation loss on", "256 calibration passages,", "and give lossy matrices a", "smaller compression ratio."]);
    card(g, 350, 150, 260, 200, C.teal, "2. Stable truncation", ["Skip Cholesky of XX^T:", "SVD of XX^T, then a second", "SVD of the whitened weight", "W U_s sqrt(S_s). Truncate its", "singular values - provably at", "the theoretical minimum."]);
    card(g, 640, 150, 260, 200, C.orange, "The payoff", ["LLaMA-3 8B @ 20%: perplexity", "11.82 -> 8.01 (-32%),", "C4 -42%, accuracy +9 pts rel.", "Compresses in ~18 A100 min,", "then runs 1.29x-2.71x faster."]);
    arrow(g, 322, 250, 348, 250, C.sub);
    arrow(g, 612, 250, 638, 250, C.sub);
    TX(g, 480, 420, "SVD compression fails in practice not because low rank is weak -", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 452, "but because uniform ratios and unstable numerics waste its potential.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    return { update: function (tt) { } };
  });

  /* ---- scene 2: uneven loss ---- */
  step("Loss varies several-fold across layers", "Measured on LLaMA-3 8B query matrices at a uniform 50% ratio (Figure 3).", function (g, t) {
    heading(g, "Why one ratio for all weights fails");
    var x0 = 120, x1 = 840, ybase = 400, hmax = 240;
    var pts = [[0, 0.06], [0.06, 0.24], [0.12, 0.22], [0.2, 0.26], [0.3, 0.27], [0.4, 0.28], [0.5, 0.3], [0.58, 0.44], [0.64, 0.46], [0.7, 0.45], [0.76, 0.5], [0.82, 0.53], [0.88, 0.47], [0.92, 0.56], [0.96, 0.28], [1, 0.29]];
    S("line", { x1: x0, y1: ybase, x2: x1, y2: ybase, stroke: C.dim, "stroke-width": 1 }, g);
    S("line", { x1: x0, y1: ybase - hmax, x2: x0, y2: ybase, stroke: C.dim, "stroke-width": 1 }, g);
    var path = pts.map(function (p, i) { return (i ? "L" : "M") + (x0 + p[0] * (x1 - x0)) + "," + (ybase - p[1] * hmax); }).join(" ");
    var line = S("path", { d: path, fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
    TX(g, x0 - 10, 180, "truncation", { "text-anchor": "end", fill: C.sub, "font-size": 12 });
    TX(g, x0 - 10, 196, "loss", { "text-anchor": "end", fill: C.sub, "font-size": 12 });
    TX(g, 480, 445, "layer index  1 ................................ 30  (LLaMA-3 8B)", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    var tag1 = TX(g, 160, 290, "layer 1: low loss", { fill: C.teal, "font-size": 13, "font-weight": 600 });
    var tag27 = TX(g, 700, 200, "layer 27: loss ~10x higher", { fill: C.red, "font-size": 13, "font-weight": 600 });
    TX(g, 480, 486, "Uniform ratio over-compresses the spiky layers - so V2 allocates ratios per matrix from these losses.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    return {
      update: function (tt) {
        var e = clamp((tt - 0.05) / 0.6, 0, 1);
        line.setAttribute("stroke-dasharray", (e * 1600) + " 1600");
        tag1.setAttribute("opacity", e > 0.15 ? 1 : 0);
        tag27.setAttribute("opacity", e > 0.85 ? 1 : 0);
      }
    };
  });

  /* ---- scene 3: two-round SVD ---- */
  step("Two rounds of SVD, zero Cholesky", "Theorem 3.1: the realized loss equals the theoretical minimum L_min.", function (g, t) {
    heading(g, "Loss-optimized weight truncation");
    function box(x, y, w, h, col, title, lines) { card(g, x, y, w, h, col, title, lines); }
    box(40, 150, 190, 74, C.dim, "XX^T", ["activation covariance"]);
    box(40, 244, 190, 74, C.blue, "SVD of XX^T", ["gives  U_s ,  S_s"]);
    box(40, 338, 190, 74, C.blue, "D = W U_s sqrt(S_s)", ["whitened weight"]);
    box(290, 244, 190, 74, C.teal, "SVD of D", ["gives  U_ws ,  S_ws"]);
    box(290, 338, 190, 74, C.orange, "Trunc.(S_ws)", ["keep allocated share,"]);
    box(540, 290, 210, 74, C.teal, "Rebuild W'", ["W'=U_ws·T·S_s^-1·U_s^-1"]);
    arrow(g, 135, 224, 135, 242, C.sub);
    arrow(g, 135, 318, 135, 336, C.sub);
    arrow(g, 230, 375, 288, 300, C.sub);
    arrow(g, 480, 362, 536, 352, C.sub);
    TX(g, 480, 452, "Cholesky of XX^T needs positive definiteness - it literally fails on some real matrices", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 484, "(SVD-LLM errors out on matrix A). Two-round SVD never factors, so it never breaks.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    return { update: function (tt) { } };
  });

  /* ---- scene 4: ablation ---- */
  step("Both components pull their weight", "LLaMA-7B at 20% compression, WikiText-2 perplexity (Table 4).", function (g, t) {
    heading(g, "Ablation: allocation + truncation");
    var rows = [
      ["SVD-LLM (baseline)", 7.94, C.dim],
      ["+ allocation only", 7.91, C.dim],
      ["+ truncation only", 7.43, C.blue],
      ["V2 = both", 7.12, C.teal]
    ];
    var bars = [];
    var W = 520, x0 = 280;
    for (var i = 0; i < 4; i++) {
      var y = 160 + i * 64;
      TX(g, x0 - 14, y + 17, rows[i][0], { "text-anchor": "end", fill: C.ink, "font-size": 13, "font-weight": 600 });
      S("rect", { x: x0, y: y, width: W, height: 26, fill: C.sub, opacity: 0.15 }, g);
      bars.push(S("rect", { x: x0, y: y, width: 0, height: 26, fill: rows[i][2] }, g));
      TX(g, x0 + W + 16, y + 18, String(rows[i][1]), { fill: C.ink, "font-size": 14, "font-weight": 700 });
    }
    TX(g, 480, 440, "7.94 -> 7.91 -> 7.43 -> 7.12: neither move alone is the story; together they cut 10%.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 472, "Perplexity scale: bar length proportional to value; shorter is better.", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
    return {
      update: function (tt) {
        for (var i = 0; i < 4; i++) {
          bars[i].setAttribute("width", Math.max(0, W * rows[i][1] / 8.5 * ease(clamp((tt - 0.1 - i * 0.12) / 0.35, 0, 1))));
        }
      }
    };
  });

  /* ---- scene 5: headline ---- */
  step("Headline: closer to the uncompressed model", "LLaMA-3 8B, 20% compression, WikiText-2 perplexity (Table 2).", function (g, t) {
    heading(g, "SVD-LLM V2: 8.01 vs 11.82 vs 6.14");
    var rows = [
      ["Uncompressed LLaMA-3 8B", 6.14, C.dim],
      ["SVD-LLM (prior SOTA)", 11.82, C.dim],
      ["SVD-LLM V2 (20%)", 8.01, C.teal]
    ];
    var bars = [];
    var W = 420, x0 = 340;
    for (var i = 0; i < 3; i++) {
      var y = 165 + i * 62;
      TX(g, x0 - 14, y + 18, rows[i][0], { "text-anchor": "end", fill: C.ink, "font-size": 13, "font-weight": 600 });
      S("rect", { x: x0, y: y, width: W, height: 28, fill: C.sub, opacity: 0.15 }, g);
      bars.push(S("rect", { x: x0, y: y, width: 0, height: 28, fill: rows[i][2] }, g));
      TX(g, x0 + W + 16, y + 19, String(rows[i][1]), { fill: C.ink, "font-size": 14, "font-weight": 700 });
    }
    TX(g, 480, 400, "C4: 20.05 -> 11.72 (-42%)   accuracy 0.54 -> 0.59   GSM8K 0.31 -> 0.40", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 436, "~18 A100-min to compress, then 1.29x-2.71x faster inference.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 472, "Quality beats size - with the right budgets and stable numerics.", { "text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": 700 });
    return {
      update: function (tt) {
        for (var i = 0; i < 3; i++) {
          bars[i].setAttribute("width", Math.max(0, W * rows[i][1] / 13 * ease(clamp((tt - 0.1 - i * 0.15) / 0.35, 0, 1))));
        }
      } };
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
    TX(svg, 40, 54, "SVD-LLM V2: Optimal Singular Value Truncation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang et al., NAACL 2025 — per-matrix compression ratios from truncation loss, plus a Cholesky-free SVD that provably hits the minimum loss.",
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