/* TabICL (ICML 2025, PMLR 267) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/tabicl-icml2025.js"></script>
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
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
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
  /* ============ scene 1 — ICL framing ============ */
  step("TabICL frames tabular prediction as in-context learning: one forward pass over train + test.",
    "Train table + one test row go through 3 transformers once; no optimizer, no gradient steps at inference.",
    function (g) {
      TX(g, 60, 122, "Prediction = in-context learning, not training", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      box(g, 60, 150, 200, 110, C.blue, "Train table");
      TX(g, 160, 282, "up to 500K rows x 500 feats", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      box(g, 60, 295, 200, 60, C.orange, "test row (h_i)");
      arrow(g, 270, 205, 360, 205, C.teal);
      arrow(g, 270, 325, 360, 235, C.teal);
      box(g, 370, 170, 180, 80, C.violet, "TF_icl");
      arrow(g, 560, 210, 650, 210, C.teal);
      box(g, 660, 170, 160, 80, C.teal, "y_hat");
      TX(g, 60, 380, "Weights are frozen at inference: the train table IS the prompt.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 402, "TabPFNv2 runs out of memory past 30K samples; TabICL keeps going.", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "train rows" },
        { x: 480, c: C.violet, label: "features" },
        { x: 720, c: C.red, label: "TabPFNv2 cap" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([Math.round(500 * e) + "K", String(Math.round(500 * e)), "30K"]);
        }
      };
    });

  /* ============ scene 2 — three transformers ============ */
  step("Three specialized transformers replace the single monolithic network of TabPFN-style models.",
    "TF_col 128 inducing vectors; TF_row 3 layers 8 heads 4 CLS; TF_icl 12 layers 4 heads, train-only attention.",
    function (g) {
      TX(g, 60, 122, "Three transformers, one job each", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      TX(g, 180, 165, "column-wise", { "text-anchor": "middle", "font-size": 14, fill: C.teal });
      TX(g, 480, 165, "row-wise", { "text-anchor": "middle", "font-size": 14, fill: C.teal });
      TX(g, 780, 165, "dataset-wise", { "text-anchor": "middle", "font-size": 14, fill: C.teal });
      var b1 = box(g, 60, 180, 240, 90, C.blue, "TF_col  (Set Transformer)");
      var b2 = box(g, 360, 180, 240, 90, C.violet, "TF_row  (3 layers, 8 heads)");
      var b3 = box(g, 660, 180, 240, 90, C.red, "TF_icl  (12 layers, 4 heads)");
      arrow(g, 305, 225, 355, 225, C.dim);
      arrow(g, 605, 225, 655, 225, C.dim);
      TX(g, 180, 300, "128 inducing vectors, ISAB", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(g, 480, 300, "4 [CLS] tokens + RoPE, 512-d", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(g, 780, 300, "test attends train rows only", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(g, 60, 380, "Pretraining cost: 20 days on 3x A100 GPUs (16 / 3 / 1 days per stage).", { "font-size": 15, fill: C.sub });
      TX(g, 60, 402, "Cell embedding E is n x m x d; row embedding H is n x 4d before TF_icl.", { "font-size": 15, fill: C.dim });
      var bs = [b1, b2, b3];
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var on = t > (i + 0.2) / 3;
            bs[i].setAttribute("stroke-width", on ? 3.2 : 1.6);
            bs[i].setAttribute("fill", on ? "#1a2430" : "#141b23");
          }
        }
      };
    });

  /* ============ scene 3 — column-wise embedding ============ */
  step("Column-wise embedding via an induced Set Transformer avoids sample leakage.",
    "ISAB with inducing vectors keeps cell embeddings independent of which other samples are in the batch.",
    function (g) {
      TX(g, 60, 122, "Column-wise embedding without leakage", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var cells = [box(g, 70, 170, 80, 34, C.teal, "x_1j", 13), box(g, 70, 214, 80, 34, C.teal, "...", 13), box(g, 70, 258, 80, 34, C.teal, "x_nj", 13)];
      TX(g, 110, 320, "column c_j", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      arrow(g, 160, 230, 220, 230, C.dim);
      var st = box(g, 230, 160, 320, 150, C.blue, "");
      TX(g, 390, 195, "Set Transformer TF_col", { "text-anchor": "middle", "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 390, 235, "M = MAB1(V_I, U_train, U_train)", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(g, 390, 262, "V = MAB2(U, M, M)  ->  Lin  ->  B, W", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(g, 390, 290, "k = 128 inducing vectors V_I", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      arrow(g, 560, 235, 640, 235, C.dim);
      box(g, 650, 195, 130, 80, C.teal, "e_j");
      TX(g, 650, 310, "e_j = W * c_j + B", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 385, "Inducing vectors summarize U_train, so a cell never attends to other samples directly.", { "font-size": 15, fill: C.sub });
      var dot = S("circle", { r: 5, fill: C.orange, cx: 160, cy: 235 }, g);
      return {
        update: function (t) {
          var e = ease(t);
          dot.setAttribute("cx", String(lerp(160, 640, e)));
          dot.setAttribute("cy", String(235 - 40 * Math.sin(Math.PI * e)));
          dot.setAttribute("opacity", t < 0.05 ? 0 : 1);
        }
      };
    });

  /* ============ scene 4 — collapse vs RoPE ============ */
  step("Rotary positional embeddings prevent representation collapse on discrete features.",
    "balance scale: 5 discrete values per feature; without RoPE row embeddings collapse to a few clusters.",
    function (g) {
      TX(g, 60, 122, "Discrete features collapse without RoPE", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      box(g, 70, 150, 380, 230, C.red, "");
      box(g, 510, 150, 380, 230, C.teal, "");
      TX(g, 260, 178, "No RoPE", { "text-anchor": "middle", "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 700, 178, "With RoPE", { "text-anchor": "middle", "font-size": 15, fill: C.ink, "font-weight": 700 });
      var cen = [[150, 230], [260, 200], [370, 250]];
      var tgt = [[220, 290], [290, 240], [360, 300]];
      var dots = [], i, k;
      for (i = 0; i < 3; i++) {
        for (k = 0; k < 14; k++) {
          var x0 = cen[i][0] + 26 * Math.cos(k * 2.1), y0 = cen[i][1] + 22 * Math.sin(k * 1.7);
          var col = i === 1 ? C.blue : i === 0 ? C.red : C.orange;
          var a = S("circle", { r: 3.4, fill: col, cx: x0, cy: y0 }, g);
          var b = S("circle", { r: 3.4, fill: col, cx: x0 + 440, cy: y0 }, g);
          dots.push({ a: a, b: b, x0: x0, y0: y0, tx: tgt[i][0] + 6 * Math.cos(k * 2.1), ty: tgt[i][1] + 6 * Math.sin(k * 1.7), ph: k * 0.7 });
        }
      }
      TX(g, 60, 410, "4 [CLS] tokens + RoPE (base 100,000) keep distinct samples distinct.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < dots.length; i++) {
            var d = dots[i];
            d.a.setAttribute("cx", String(lerp(d.x0, d.tx, e)));
            d.a.setAttribute("cy", String(lerp(d.y0, d.ty, e)));
            d.b.setAttribute("cx", String(d.x0 + 440 + 3 * Math.sin(t * 6 + d.ph)));
            d.b.setAttribute("cy", String(d.y0 + 3 * Math.cos(t * 6 + d.ph)));
          }
        }
      };
    });
  /* ============ scene 5 — speed ============ */
  step("Inference is a single pass: 1.1 s where tuned GBDT / NN training takes minutes.",
    "Times on the 1K-sample benchmark: 1.1 s vs ~3 min (CatBoost) vs ~7 min (RealMLP); 20 s vs 100 s at 10K x 100.",
    function (g) {
      TX(g, 60, 122, "One forward pass vs minutes of fitting", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var rows = [
        { n: "TabICL", v: 1.1, s: "1.1 s", c: C.teal },
        { n: "CatBoost", v: 180, s: "~3 min", c: C.orange },
        { n: "RealMLP", v: 420, s: "~7 min", c: C.violet }
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < 3; i++) {
        var y = 170 + i * 62;
        TX(g, 60, y + 22, rows[i].n, { "font-size": 15, fill: C.sub });
        bars.push(S("rect", { x: 170, y: y, width: 4, height: 30, rx: 6, fill: rows[i].c }, g));
        labs.push(TX(g, 180, y + 22, rows[i].s, { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 }));
      }
      TX(g, 60, 372, "Log scale. At 10K rows x 100 features: 20 s (TabICL) vs 100 s (CatBoost).", { "font-size": 15, fill: C.sub });
      TX(g, 60, 396, "Speedup grows with data: ~1.5x on small tables, 3-10x on large ones.", { "font-size": 15, fill: C.dim });
      var wmax = 2.7;
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) {
            var w = 20 + 260 * Math.log10(rows[i].v + 1) / wmax * e;
            bars[i].setAttribute("width", String(w));
            labs[i].setAttribute("x", String(180 + w + 10));
            labs[i].setAttribute("opacity", t > 0.5 ? 1 : 0);
          }
        }
      };
    });

  /* ============ scene 6 — curriculum ============ */
  step("A 3-stage sample-size curriculum lowers the critical-difference rank from 11.4 to 6.95.",
    "Curriculum: 160K steps at 1,024 samples, then 2K steps to 40K, then 50 steps to 60K with TF_icl only.",
    function (g) {
      TX(g, 60, 122, "Curriculum: grow the sample size, drop the rank", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var st = [
        { x: 70, t: "Stage 1", a: "160K steps", b: "1,024 samples", r: "11.4" },
        { x: 370, t: "Stage 2", a: "2K steps", b: "1K - 40K samples", r: "7.46" },
        { x: 670, t: "Stage 3", a: "50 steps", b: "40K - 60K, TF_icl only", r: "6.95" }
      ];
      var rk = [], i;
      for (i = 0; i < 3; i++) {
        box(g, st[i].x, 160, 240, 110, i === 2 ? C.teal : C.blue, "");
        TX(g, st[i].x + 120, 192, st[i].t, { "text-anchor": "middle", "font-size": 15, fill: C.ink, "font-weight": 700 });
        TX(g, st[i].x + 120, 220, st[i].a, { "text-anchor": "middle", "font-size": 14, fill: C.sub });
        TX(g, st[i].x + 120, 244, st[i].b, { "text-anchor": "middle", "font-size": 14, fill: C.sub });
        rk.push(TX(g, st[i].x + 120, 330, st[i].r, { "text-anchor": "middle", "font-size": 30, "font-weight": 800, fill: C.orange, opacity: 0 }));
      }
      arrow(g, 315, 215, 365, 215, C.dim);
      arrow(g, 615, 215, 665, 215, C.dim);
      TX(g, 480, 362, "mean critical-difference rank (lower is better)", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      TX(g, 60, 402, "SCM priors 70% / tree 30%; 512 synthetic datasets per optimizer step.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) rk[i].setAttribute("opacity", t > (i + 0.5) / 3 ? 1 : 0);
        }
      };
    });

  /* ============ scene 7 — headline ============ */
  step("At 500K samples and 500 features TabICL fits in ~20 GB and still ranks first.",
    "20 days on 3x A100 (16/3/1 days); 32-prediction ensemble; mean critical-difference rank 6.95 = best.",
    function (g) {
      TX(g, 60, 122, "Headline: scale is the contribution", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "train samples" },
        { x: 480, c: C.blue, label: "GPU memory" },
        { x: 760, c: C.orange, label: "mean rank" }
      ]);
      TX(g, 60, 190, "TabPFNv2 fails past 30K samples; TabICL keeps ranking while", { "font-size": 16, fill: C.sub });
      TX(g, 60, 216, "memory stays around 20 GB on a single A100.", { "font-size": 16, fill: C.sub });
      TX(g, 60, 260, "32-prediction ensemble over column permutations; 1.5x (small)", { "font-size": 16, fill: C.sub });
      TX(g, 60, 286, "to 3-10x (large) speedups over tuned GBDT / neural baselines.", { "font-size": 16, fill: C.sub });
      TX(g, 60, 330, "Rank 6.95 beats TabPFNv2 (7.17), TabR (9.46), CatBoost (10.35).", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([Math.round(500 * e) + "K", Math.round(20 * e) + " GB", (15.1 - 8.15 * e).toFixed(2)]);
        }
      };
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
    TX(svg, 40, 54, "TabICL: tabular ICL at 500K samples", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Three transformers and a size curriculum let ICL beat tuned GBDTs on big tables.",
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
