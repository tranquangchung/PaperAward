/* Adafactor: Adaptive Learning Rates with Sublinear Memory Cost
   Shazeer & Kalchbrenner - ICML 2018 - arXiv 1804.04235 - 6 scenes.
   All numbers from the paper: Sec 1-6, Fig 1, Tables 2-3, Algorithm 6. */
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
  /* S1 — the memory problem */
  step("Adam keeps two accumulators per parameter, tripling memory. Adafactor keeps only row and column sums: O(n+m).",
    "Source: Sec 1-2. For an n x m matrix, Adam needs O(n*m) extra space; Adafactor needs O(n+m).",
    function (g) {
      heading(g, "Adaptive optimizers are memory hogs");
      var b1 = hbar(g, 60, 200, 380, 30, C.red, "Adam: params + m + v accumulators", "3x memory");
      var b2 = hbar(g, 60, 300, 380, 30, C.teal, "Adafactor: row sums + col sums", "O(n+m)");
      card(g, 560, 165, 340, 135, C.blue, "Why it matters", [
        "Memory now limits model size",
        "Adam: 2 extra values per weight",
        "Transformer runs < 2h on a TPU v2,",
        "but optimizer storage still adds up"
      ]);
      card(g, 560, 310, 340, 96, C.orange, "This paper", [
        "Factor the second-moment accumulator",
        "Keep BLEU, drop most optimizer memory"
      ]);
      return {
        update: function (tt) {
          var e = ease(tt);
          b1.set(e, tt > 0.3);
          b2.set(Math.max(e * 0.02, 0.006), tt > 0.6);
        }
      };
    });

  /* S2 — factored second moment */
  step("Store moving averages of row sums R and column sums C of squared gradients; reconstruct V as a rank-1 matrix.",
    "Source: Sec 3. Projection optimal under generalized KL divergence; exact when V itself is rank-1.",
    function (g) {
      heading(g, "Factored second moment: rows x cols");
      var cells = [];
      for (var r = 0; r < 5; r++) {
        for (var c = 0; c < 6; c++) {
          cells.push(S("rect", { x: 80 + c * 30, y: 180 + r * 30, width: 28, height: 28, rx: 3, fill: "#141a22", stroke: C.line, "stroke-width": 1 }, g));
        }
      }
      TX(g, 270, 260, "Rₜ", { "font-size": 20, "font-weight": 700, fill: C.teal });
      TX(g, 270, 282, "row sums", { "font-size": 13, fill: C.sub });
      TX(g, 170, 360, "Cₜ", { "font-size": 20, "font-weight": 700, fill: C.blue });
      TX(g, 170, 380, "col sums", { "font-size": 13, fill: C.sub });
      arrow(g, 300, 250, 400, 250, C.teal);
      arrow(g, 220, 340, 400, 300, C.blue);
      var rec = S("g", null, g);
      S("rect", { x: 400, y: 210, width: 150, height: 120, rx: 8, fill: "#141a22", stroke: C.orange, "stroke-width": 1.5 }, rec);
      for (var rr = 0; rr < 4; rr++) {
        for (var cc = 0; cc < 5; cc++) {
          S("rect", { x: 414 + cc * 25, y: 244 + rr * 20, width: 23, height: 18, rx: 2, fill: C.orange, opacity: 0.55 }, rec);
        }
      }
      TX(rec, 475, 232, "rank-1", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 475, 360, "V\u0302 = R C\u1d40 / (1\u2097\u1d40 R)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      card(g, 600, 170, 300, 150, C.teal, "What you store", [
        "moving avg of row sums: n values",
        "moving avg of col sums: m values",
        "never the full n x m matrix",
        "O(n*m) \u2192 O(n+m) space"
      ]);
      card(g, 600, 340, 300, 96, C.blue, "Bonus", [
        "row sums commute with the EMA:",
        "smooth the sums, not the matrix"
      ]);
      return {
        update: function (tt) {
          var e = ease(tt);
          var vis = Math.floor(e * cells.length);
          for (var i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", i < vis ? 1 : 0.15);
          rec.setAttribute("opacity", tt > 0.7 ? 1 : 0);
        }
      };
    });

  /* S3 — Fig 1: RMS(U_t) */
  step("Figure 1: with slow decay the second-moment estimate goes stale; RMS(U_t) swings 0.35 to 2.25 instead of staying near 1.",
    "Source: Fig 1, Sec 5. Values above 1 mean larger-than-desired parameter updates. Both runs here used warmup.",
    function (g) {
      heading(g, "Stale accumulators cause oversized updates");
      S("line", { x1: 110, y1: 430, x2: 650, y2: 430, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 110, y1: 170, x2: 110, y2: 430, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 100, 339, "1", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, 100, 244, "2", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, 640, 452, "training steps", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      S("line", { x1: 110, y1: 335, x2: 650, y2: 335, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "5 6" }, g);
      var blue = [1.0, 0.55, 0.35, 0.9, 1.6, 2.1, 2.25, 1.7, 1.1, 0.75, 1.2, 1.75, 1.45, 0.95, 1.3, 1.7, 1.25, 0.85, 1.15, 1.5, 1.2, 0.95, 1.1, 1.3, 1.1, 1.0, 1.1, 1.05];
      var red = [1.0, 0.97, 1.03, 0.99, 1.02, 0.98, 1.01, 0.99, 1.02, 1.0, 0.98, 1.01, 1.0, 1.02, 0.99, 1.0, 1.01, 0.99, 1.0, 1.01, 1.0, 0.99, 1.0, 1.01, 1.0, 1.0, 1.0, 1.0];
      function pts(arr) {
        var out = [];
        for (var i = 0; i < arr.length; i++) {
          out.push((110 + i * (540 / (arr.length - 1))).toFixed(1) + "," + (430 - arr[i] * 95).toFixed(1));
        }
        return out;
      }
      var pB = pts(blue), pR = pts(red);
      var lnB = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      var lnR = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      var peak = TX(g, 110 + 6 * (540 / 27), 430 - 2.25 * 95 - 10, "2.25", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 110 + 2 * (540 / 27), 430 - 0.35 * 95 + 20, "0.35", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      card(g, 680, 180, 230, 120, C.blue, "Slow decay \u03b22=0.999", [
        "stale estimate: old grads",
        "still dominate the average",
        "updates swing 0.35 \u2192 2.25"
      ]);
      card(g, 680, 320, 230, 110, C.red, "Fast decay \u03b22=0.9", [
        "stays close to 1 as expected",
        "but forgets too fast:",
        "convergence suffers (next scene)"
      ]);
      return {
        update: function (tt) {
          var n = Math.max(2, Math.floor(ease(tt) * blue.length));
          lnB.setAttribute("points", pB.slice(0, n).join(" "));
          lnR.setAttribute("points", pR.slice(0, n).join(" "));
          peak.setAttribute("opacity", tt > 0.45 ? 1 : 0);
        }
      };
    });

  /* S4 — clipping cures it */
  step("Update clipping cures the instability: no-warmup BLEU goes 0.1 to 21.5 with d=1; d=2 is too lenient (0.2).",
    "Source: Table 2 rows (A), (H), (I) - WMT 2014 En-De relative BLEU, no-warmup column. Clip \u00fb = U / max(1, RMS(U)/d).",
    function (g) {
      heading(g, "Clipping caps the oversized updates");
      var wMax = 340;
      var b1 = hbar(g, 60, 190, wMax, 26, C.red, "(A) no clipping, \u03b22=0.999", "0.1");
      var b2 = hbar(g, 60, 280, wMax, 26, C.teal, "(H) clipping d=1.0", "21.5");
      var b3 = hbar(g, 60, 370, wMax, 26, C.orange, "(I) clipping d=2.0", "0.2");
      card(g, 560, 170, 340, 130, C.teal, "The fix", [
        "\u00fb = U / max(1, RMS(U)/d)",
        "updates whose RMS exceeds d",
        "get scaled back down to d",
        "d = 1 works; d = 2 lets too much through"
      ]);
      card(g, 560, 320, 340, 110, C.blue, "Why no warmup?", [
        "warmup hides the problem; clipping",
        "fixes it: (A) 0.1 vs (H) 21.5 BLEU",
        "both with zero warmup"
      ]);
      return {
        update: function (tt) {
          var e = ease(tt);
          b1.set(Math.max(e * 0.004, 0.006), tt > 0.3);
          b2.set(e * 0.85, tt > 0.5);
          b3.set(Math.max(e * 0.008, 0.008), tt > 0.7);
        }
      };
    });

  /* S5 — increasing decay schedule */
  step("An increasing decay \u03b22 = 1 \u2212 t^(-0.8) plus clipping plus relative step sizes reaches 25.9 / 25.5 BLEU.",
    "Source: Table 2 rows (G), (L), (N), (O) - relative BLEU, warmup / no-warmup, WMT 2014 En-De.",
    function (g) {
      heading(g, "Best of both: increasing decay");
      card(g, 60, 160, 520, 280, C.blue, "Table 2 excerpts (warmup / no-warmup BLEU)", [
        "(G)  \u03b22 = 0.9                          18.4 / 15.6",
        "",
        "(L)  \u03b22 = 1 \u2212 t^(\u22120.8)               25.6 / 0.1",
        "",
        "(N)  (L) + clipping d = 1            25.9 / 22.4",
        "",
        "(O)  (N) + relative step size       25.0 / 25.5",
        "",
        "(J)  \u03b22 = 0.999 + clip d = 1     25.6 / 22.4"
      ]);
      var b1 = hbar(g, 630, 220, 220, 26, C.red, "(L) slow decay alone", "0.1");
      var b2 = hbar(g, 630, 310, 220, 26, C.teal, "(N) + clipping", "22.4");
      var b3 = hbar(g, 630, 400, 220, 26, C.teal, "(O) + relative steps", "25.5");
      return {
        update: function (tt) {
          var e = ease(tt);
          b1.set(Math.max(e * 0.004, 0.006), tt > 0.3);
          b2.set(e * 0.88, tt > 0.55);
          b3.set(e * 1.0, tt > 0.8);
        }
      };
    });

  /* S6 — headline: Table 3 */
  step("Headline: under naive embedding init Adafactor beats Adam (25.4 vs 24.2); with the clever init both match (26.6 vs 26.4).",
    "Source: Table 3 - 50k steps, 16,384 tokens/batch, WMT 2014 En-De relative BLEU (Adam / Adafactor).",
    function (g) {
      heading(g, "Adam-quality BLEU, sublinear memory");
      var wMax = 330;
      TX(g, 60, 178, "clever init (1/\u221ad_model, scaled)", { "font-size": 14, fill: C.sub });
      var a1 = hbar(g, 60, 190, wMax, 24, C.dim, "", "Adam 26.4");
      var a2 = hbar(g, 60, 258, wMax, 24, C.teal, "", "Adafactor 26.6");
      TX(g, 60, 330, "naive init (\u03c3 = 1, no scaling)", { "font-size": 14, fill: C.sub });
      var a3 = hbar(g, 60, 342, wMax, 24, C.red, "", "Adam 24.2");
      var a4 = hbar(g, 60, 410, wMax, 24, C.teal, "", "Adafactor 25.4");
      card(g, 560, 170, 340, 150, C.teal, "The takeaway", [
        "relative step sizes make updates",
        "scale-free: embeddings and weights",
        "get comparable-sized steps",
        "naive init: +1.2 BLEU over Adam"
      ]);
      card(g, 560, 340, 340, 128, C.orange, "Full result", [
        "matches published Adam quality on",
        "WMT 2014 En-De with \u03b21 = 0 (no",
        "momentum) and sublinear memory",
        "< 2h per run on one TPU v2"
      ]);
      return {
        update: function (tt) {
          var e = ease(tt);
          a1.set(e * 0.99, tt > 0.25);
          a2.set(e * 1.0, tt > 0.45);
          a3.set(e * 0.905, tt > 0.65);
          a4.set(e * 0.95, tt > 0.85);
        }
      };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Adafactor: Adam with Sublinear Memory", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Shazeer & Kalchbrenner, ICML 2018 — factored second moments, clipping: Adam-level BLEU.",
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