/* Scaling laws — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-scaling-laws.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- the fitted law (Chinchilla's constants) ---------- */
  var E = 1.69, A = 406.4, B = 410.7, AL = 0.34, BE = 0.28;
  function lawL(N, D) { return E + A / Math.pow(N, AL) + B / Math.pow(D, BE); }
  function lg10(v) { return Math.log(v) / Math.LN10; }

  /* ---------- scene 1 — power law on log-log axes ---------- */
  step("Scene 1 — on log-log axes the curve is a straight line: every 10× of size buys the same small loss drop.",
    "L(N) = (Nc/N)^0.076 — Kaplan et al. 2020: power laws in parameters, data, and compute.",
    function (g) {
      var kapL = function (N) { return Math.pow(8.3e13 / N, 0.076); };
      var X = function (N) { return 120 + 165 * (lg10(N) - 5); };
      var Y = function (L) { return 380 - 86.67 * (L - 2); };
      TX(g, 120, 132, "KAPLAN:  L ∝ N^-0.076", { "font-size": 18, "font-weight": 700, fill: C.teal });
      /* axes */
      S("line", { x1: 120, y1: 380, x2: 800, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 120, y1: 120, x2: 120, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      var i, e;
      for (e = 5; e <= 9; e++) {
        TX(g, X(Math.pow(10, e)), 400, "1e" + e, { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      }
      for (i = 2; i <= 5; i++) {
        TX(g, 110, Y(i) + 4, String(i), { "font-size": 13, "text-anchor": "end", fill: C.dim });
      }
      TX(g, 56, 250, "loss (nats)", { "font-size": 13, "text-anchor": "middle", fill: C.dim, transform: "rotate(-90 56 250)" });
      /* curve, revealed by dash offset */
      var pts = [], N = 1e5;
      while (N <= 1.001e9) { pts.push(X(N).toFixed(1) + "," + Y(kapL(N)).toFixed(1)); N *= 1.5; }
      var curve = S("polyline", {
        points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5,
        "stroke-dasharray": 720, "stroke-dashoffset": 720
      }, g);
      /* measured points */
      var marks = [[1e6, "4.00"], [1e7, "3.36"], [1e8, "2.82"], [1e9, "2.37"]];
      var dots = [], labels = [];
      for (i = 0; i < marks.length; i++) {
        var px = X(marks[i][0]), py = Y(kapL(marks[i][0]));
        dots.push(S("circle", { cx: px, cy: py, r: 5, fill: C.orange, opacity: 0 }, g));
        labels.push(TX(g, px, py - 14, "1e" + (6 + i) + " → " + marks[i][1], {
          "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0
        }));
      }
      var note1 = TX(g, 790, 160, "every 10× size:", { "font-size": 15, "text-anchor": "end", fill: C.sub, opacity: 0 });
      var note2 = TX(g, 790, 182, "same small drop", { "font-size": 15, "text-anchor": "end", fill: C.orange, opacity: 0 });
      var counters = makeCounters(g, [
        { x: 180, c: C.blue, label: "size 1e6 → 1e9" },
        { x: 480, c: C.orange, label: "loss drop" },
        { x: 780, c: C.teal, label: "what 1000× buys" }
      ]);
      return {
        update: function (t) {
          var e1 = ease(t);
          curve.setAttribute("stroke-dashoffset", String(720 * (1 - e1)));
          for (var i = 0; i < dots.length; i++) {
            var op = clamp((t - 0.3 - 0.13 * i) * 8, 0, 1);
            dots[i].setAttribute("opacity", op);
            labels[i].setAttribute("opacity", op);
          }
          var n2 = clamp((t - 0.85) * 8, 0, 1);
          note1.setAttribute("opacity", n2);
          note2.setAttribute("opacity", n2);
          counters.set(["1000×", "4.00 → 2.37", "-1.63 nats"]);
        }
      };
    });

  /* ---------- scene 2 — the U-curve at fixed compute ---------- */
  step("Scene 2 — fix the budget C = 6ND and loss becomes a U-curve in N: too small or too big both lose.",
    "Chinchilla: at fixed C the optimum is data-heavy — here 12.8 tokens per parameter beats the balanced 1:1 split.",
    function (g) {
      var CB = 6e14;
      var X = function (N) { return 120 + 226.7 * (lg10(N) - 5); };
      var Y = function (L) { return 380 - 57.8 * (L - 7); };
      TX(g, 120, 132, "FIXED COMPUTE  C = 6ND = 6×10¹⁴", { "font-size": 18, "font-weight": 700, fill: C.blue });
      S("line", { x1: 120, y1: 380, x2: 800, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 120, y1: 120, x2: 120, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      var i, e;
      for (e = 5; e <= 8; e++) {
        TX(g, X(Math.pow(10, e)), 400, "1e" + e, { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      }
      for (i = 7; i <= 11; i++) {
        TX(g, 110, Y(i) + 4, String(i), { "font-size": 13, "text-anchor": "end", fill: C.dim });
      }
      TX(g, 56, 250, "loss (nats)", { "font-size": 13, "text-anchor": "middle", fill: C.dim, transform: "rotate(-90 56 250)" });
      var pts = [], N = 1e5;
      while (N <= 1.001e8) { pts.push(X(N).toFixed(1) + "," + Y(lawL(N, CB / (6 * N))).toFixed(1)); N *= 1.25; }
      var curve = S("polyline", {
        points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5,
        "stroke-dasharray": 900, "stroke-dashoffset": 900
      }, g);
      /* optimum star */
      var Nopt = 2.81e6, Lopt = lawL(Nopt, CB / (6 * Nopt));
      var optDot = S("circle", { cx: X(Nopt), cy: Y(Lopt), r: 7, fill: C.orange, opacity: 0 }, g);
      var optTx = TX(g, X(Nopt), Y(Lopt) - 16, "N* = 2.8M  →  7.45", {
        "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0
      });
      /* balanced point */
      var balDot = S("circle", { cx: X(1e7), cy: Y(lawL(1e7, 1e7)), r: 6, fill: C.red, opacity: 0 }, g);
      var balTx = TX(g, X(1e7) + 12, Y(lawL(1e7, 1e7)) + 24, "balanced 1e7 / 1e7 → 7.89", {
        "font-size": 14, "text-anchor": "start", fill: C.red, opacity: 0
      });
      var note = TX(g, 790, 160, "grow N and D together;", { "font-size": 15, "text-anchor": "end", fill: C.sub, opacity: 0 });
      var note2 = TX(g, 790, 182, "the valley is the budget's best", { "font-size": 15, "text-anchor": "end", fill: C.sub, opacity: 0 });
      var counters = makeCounters(g, [
        { x: 180, c: C.blue, label: "FLOP budget" },
        { x: 480, c: C.orange, label: "optimal params" },
        { x: 780, c: C.teal, label: "optimal loss" }
      ]);
      return {
        update: function (t) {
          curve.setAttribute("stroke-dashoffset", String(900 * (1 - ease(clamp(t * 1.4, 0, 1)))));
          var o1 = clamp((t - 0.55) * 6, 0, 1);
          optDot.setAttribute("opacity", o1);
          optTx.setAttribute("opacity", o1);
          var o2 = clamp((t - 0.7) * 6, 0, 1);
          balDot.setAttribute("opacity", o2);
          balTx.setAttribute("opacity", o2);
          var o3 = clamp((t - 0.85) * 8, 0, 1);
          note.setAttribute("opacity", o3);
          note2.setAttribute("opacity", o3);
          counters.set(["6×10¹⁴", "N* = 2.8M", "L* = 7.45"]);
        }
      };
    });

  /* ---------- scene 3 — the compute-optimal search ---------- */
  step("Scene 3 — the search is one loop: with C fixed, D follows N, and the fitted law scores every split.",
    "Score all splits with the law, train only the winner — the star is found before any GPU runs.",
    function (g) {
      var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";
      TX(g, 120, 150, "COMPUTE-OPTIMAL SEARCH — C = 6ND = 6×10¹⁴", { "font-size": 18, "font-weight": 700, fill: C.blue });
      TX(g, 240, 186, "N (params)", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      TX(g, 470, 186, "D = C / (6N)", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      TX(g, 700, 186, "predicted L", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 170, y1: 196, x2: 790, y2: 196, stroke: C.line, "stroke-width": 1 }, g);
      var rows = [
        ["1×10⁶", "1.0×10⁸", "7.76"],
        ["2×10⁶", "5.0×10⁷", "7.49"],
        ["2.8×10⁶", "3.6×10⁷", "7.45"],
        ["1×10⁷", "1.0×10⁷", "7.89"],
        ["3×10⁷", "3.3×10⁶", "9.00"]
      ];
      var hi = S("rect", { x: 170, y: 269, width: 620, height: 36, rx: 6, fill: C.teal, opacity: 0 }, g);
      var star = TX(g, 762, 300, "★", { "font-size": 20, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      var rowEls = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 214 + 40 * i;
        var grp = S("g", { opacity: 0 }, g);
        var col = i === 2 ? C.teal : C.ink;
        TX(grp, 240, y, rows[i][0], { "font-size": 17, "text-anchor": "middle", fill: col, "font-family": MONO });
        TX(grp, 470, y, rows[i][1], { "font-size": 17, "text-anchor": "middle", fill: col, "font-family": MONO });
        TX(grp, 700, y, rows[i][2], { "font-size": 17, "text-anchor": "middle", fill: col, "font-family": MONO, "font-weight": i === 2 ? 700 : 400 });
        rowEls.push(grp);
      }
      var note = TX(g, 480, 402, "the law bottoms out between the rows — a finer grid only sharpens N*", {
        "font-size": 15, "text-anchor": "middle", fill: C.sub
      });
      var counters = makeCounters(g, [
        { x: 180, c: C.blue, label: "candidates scored" },
        { x: 480, c: C.orange, label: "tokens per param (best)" },
        { x: 780, c: C.teal, label: "best predicted L" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < rowEls.length; i++) {
            rowEls[i].setAttribute("opacity", clamp((t - 0.08 - 0.12 * i) * 7, 0, 1));
          }
          var o = clamp((t - 0.72) * 6, 0, 1);
          hi.setAttribute("opacity", 0.14 * o);
          star.setAttribute("opacity", o);
          counters.set(["5", "12.8", "7.45"]);
        }
      };
    });

  /* ---------- scene 4 — the recipe flip ---------- */
  step("Scene 4 — the recipe flip: fewer, better-fed parameters beat more, starved ones at equal quality.",
    "Chinchilla (70B × 1.4T tokens) matched GPT-3 (175B × 300B) with ≈5× less training compute.",
    function (g) {
      var L = S("g", { opacity: 0 }, g);   /* old recipe panel */
      var R = S("g", { opacity: 0 }, g);   /* Chinchilla panel */
      S("rect", { x: 80, y: 140, width: 380, height: 250, rx: 10, fill: "#10151b", stroke: C.line }, L);
      TX(L, 100, 172, "OLD RECIPE — GPT-3 era", { "font-size": 17, "font-weight": 700, fill: C.orange });
      S("rect", { x: 104, y: 192, width: 220, height: 52, rx: 6, fill: C.grey }, L);
      TX(L, 214, 224, "N = 175B", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      S("rect", { x: 104, y: 262, width: 56, height: 40, rx: 6, fill: C.grey }, L);
      TX(L, 172, 287, "D = 300B tokens", { "font-size": 15, fill: C.sub });
      TX(L, 104, 336, "≈ 2 tokens / param", { "font-size": 15, fill: C.sub });
      TX(L, 104, 362, "C ≈ 3.1×10²³ FLOPs", { "font-size": 14, fill: C.dim });
      S("rect", { x: 520, y: 140, width: 380, height: 250, rx: 10, fill: "#10151b", stroke: C.line }, R);
      TX(R, 540, 172, "COMPUTE-OPTIMAL — Chinchilla", { "font-size": 17, "font-weight": 700, fill: C.teal });
      S("rect", { x: 544, y: 192, width: 110, height: 52, rx: 6, fill: C.grey }, R);
      TX(R, 599, 224, "N = 70B", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      S("rect", { x: 544, y: 262, width: 240, height: 40, rx: 6, fill: C.teal }, R);
      TX(R, 664, 287, "D = 1.4T tokens", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: "#04231c" });
      TX(R, 544, 336, "≈ 20 tokens / param", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(R, 544, 362, "C ≈ 5.8×10²² FLOPs", { "font-size": 14, fill: C.dim });
      var arrow = S("g", { opacity: 0 }, g);
      S("line", { x1: 466, y1: 258, x2: 502, y2: 258, stroke: C.sub, "stroke-width": 2 }, arrow);
      S("polygon", { points: "502,252 514,258 502,264", fill: C.sub }, arrow);
      var note = TX(g, 480, 404, "same quality, about 5× less compute — the data was the missing half", {
        "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0
      });
      var counters = makeCounters(g, [
        { x: 180, c: C.orange, label: "parameters" },
        { x: 480, c: C.teal, label: "tokens" },
        { x: 780, c: C.blue, label: "training compute" }
      ]);
      return {
        update: function (t) {
          L.setAttribute("opacity", clamp((t - 0.05) * 5, 0, 1));
          R.setAttribute("opacity", clamp((t - 0.35) * 5, 0, 1));
          arrow.setAttribute("opacity", clamp((t - 0.62) * 6, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.78) * 6, 0, 1));
          counters.set(["175B → 70B", "300B → 1.4T", "≈5× less C"]);
        }
      };
    });

  /* ---------- timing + mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Scaling laws: predict the big run", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Loss falls as a power law in size, data, and compute — fit small, spend big, split C wisely.", { "font-size": 17, fill: C.sub });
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