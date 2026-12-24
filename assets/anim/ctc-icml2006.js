/* CTC (ICML 2006) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ctc-icml2006.js"></script>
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

  /* ---------- palette (same dark card as the other animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- the toy example used in scenes 1-4 (all numbers from the paper's rule) ---------- */
  var SYM = ["A", "∅", "B"];
  /* P[frame][symbol] — toy probabilities, one softmax column per frame */
  var P = [
    [0.6, 0.4, 0.0],
    [0.5, 0.5, 0.0],
    [0.2, 0.0, 0.8]
  ];
  var PATHS = [
    { sym: [0, 1, 2], p: 0.24, txt: "0.6 × 0.5 × 0.8" },  /* A blank B */
    { sym: [0, 0, 2], p: 0.24, txt: "0.6 × 0.5 × 0.8" },  /* A A B     */
    { sym: [1, 0, 2], p: 0.16, txt: "0.4 × 0.5 × 0.8" }   /* blank A B */
  ];

  /* ---------- shared pieces ---------- */
  function chip(parent, x, y, s, fill) {
    var g = S("g", {}, parent);
    S("rect", { x: x, y: y, width: 46, height: 46, rx: 10, fill: "none",
      stroke: fill, "stroke-width": 2.5 }, g);
    TX(g, x + 23, y + 31, s, { "font-size": 22, "font-weight": 700, fill: fill,
      "text-anchor": "middle" });
    return g;
  }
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

  /* ============ scene 1 — per-frame softmax with a blank ============ */
  step("Every frame gets a distribution over {A, B, blank}.",
    "The BLSTM emits 62 probabilities per frame on TIMIT: 61 phonemes + blank",
    function (g) {
      var base = 356, H = 210, i, f, s;
      TX(g, 40, 130, "target transcription:  A B", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var bars = [], vals = [], flab = [];
      for (f = 0; f < 3; f++) {
        var cx = 200 + f * 260;
        flab.push(TX(g, cx, 168, "frame " + (f + 1), { "font-size": 16, fill: C.dim, "text-anchor": "middle" }));
        for (s = 0; s < 3; s++) {
          var x = cx - 78 + s * 56;
          var r = S("rect", { x: x, y: base, width: 44, height: 0, rx: 4,
            fill: s === 1 ? C.dim : (s === 0 ? C.blue : C.teal) }, g);
          bars.push({ r: r, f: f, s: s });
          vals.push(TX(g, x + 22, base - 8, "0.00", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }));
          TX(g, x + 22, base + 26, SYM[s], { "font-size": 18, "font-weight": 700,
            fill: s === 1 ? C.dim : (s === 0 ? C.blue : C.teal), "text-anchor": "middle" });
        }
      }
      S("line", { x1: 90, y1: base, x2: 870, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "frame 1 peaks on A" },
        { x: 480, c: C.dim, label: "blank = 'no label yet'" },
        { x: 780, c: C.teal, label: "frame 3 peaks on B" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var b = bars[i2];
            var on = clamp(e * 3 - b.f, 0, 1);           /* frames appear left to right */
            var h = P[b.f][b.s] * H * on;
            b.r.setAttribute("height", h.toFixed(1));
            b.r.setAttribute("y", (base - h).toFixed(1));
            vals[i2].setAttribute("y", (base - h - 8).toFixed(1));
            vals[i2].textContent = (P[b.f][b.s] * on).toFixed(2);
            vals[i2].setAttribute("opacity", P[b.f][b.s] > 0 && on > 0.05 ? 1 : 0);
          }
          ctr.set(["0.60", "0.50", "0.80"]);
        }
      };
    });

  /* ============ scene 2 — a path is one symbol per frame ============ */
  step("A path picks one symbol per frame; only some read 'AB'.",
    "27 possible paths over 3 frames; exactly 3 collapse to 'AB'",
    function (g) {
      var rows = [], i, k;
      TX(g, 40, 128, "paths that collapse to  A B", { "font-size": 19, "font-weight": 700, fill: C.ink });
      for (i = 0; i < 3; i++) {
        var y = 160 + i * 78, g2 = S("g", {}, g);
        for (k = 0; k < 3; k++)
          chip(g2, 120 + k * 62, y, SYM[PATHS[i].sym[k]], k === 1 ? C.dim : (PATHS[i].sym[k] === 0 ? C.blue : C.teal));
        var txt = TX(g2, 330, y + 31, PATHS[i].txt + " = " + PATHS[i].p.toFixed(2),
          { "font-size": 20, fill: C.sub });
        rows.push(g2);
      }
      TX(g, 640, 200, "…and 24 more paths", { "font-size": 18, fill: C.dim });
      TX(g, 640, 228, "none of them read", { "font-size": 16, fill: C.dim });
      TX(g, 640, 254, "'AB' after collapse", { "font-size": 16, fill: C.dim });
      var note = TX(g, 40, 410, "A-A-B survives because merging repeats turns the doubled A into one.",
        { "font-size": 16, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < rows.length; i++)
            rows[i].setAttribute("opacity", clamp(e * 3 - i, 0, 1));
          note.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
        }
      };
    });

  /* ============ scene 3 — collapse: remove blanks, merge repeats ============ */
  step("Collapse: erase blanks, then merge repeated labels.",
    "B(a−∅−a−b−∅) = aab on the paper's own example",
    function (g) {
      var syms = [0, 1, 0, 2];               /* A blank A B */
      var xs = [140, 260, 380, 500], i;
      var chips = [], lab = [];
      for (i = 0; i < 4; i++) {
        chips.push(chip(g, xs[i], 180, SYM[syms[i]], syms[i] === 1 ? C.dim : (syms[i] === 0 ? C.blue : C.teal)));
        lab.push(TX(g, xs[i] + 23, 262, syms[i] === 1 ? "blank" : SYM[syms[i]],
          { "font-size": 15, fill: C.dim, "text-anchor": "middle" }));
      }
      var st1 = TX(g, 620, 210, "1. remove blanks", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var st2 = TX(g, 620, 244, "2. merge repeats  →  A B", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var mid = TX(g, 140, 330, "A  A  B", { "font-size": 26, "font-weight": 800, fill: C.sub });
      var out = TX(g, 700, 340, "A B", { "font-size": 40, "font-weight": 800, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 180, c: C.dim, label: "blanks erased" },
        { x: 480, c: C.orange, label: "repeats merged" },
        { x: 780, c: C.teal, label: "reading" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          var dropBlank = clamp(e * 3 - 1, 0, 1);        /* blank chip fades out */
          var merge = clamp(e * 3 - 2, 0, 1);           /* second A slides onto first */
          for (i2 = 0; i2 < 4; i2++) {
            var op = 1, x = xs[i2];
            if (i2 === 1) op = 1 - dropBlank;                       /* the blank */
            if (i2 === 2) x = lerp(xs[2], xs[0], merge);            /* repeat A merges */
            chips[i2].setAttribute("opacity", op);
            lab[i2].setAttribute("opacity", op);
            var tr = "translate(" + (x - xs[i2]) + ",0)";
            chips[i2].setAttribute("transform", tr);
            lab[i2].setAttribute("transform", tr);
          }
          st1.setAttribute("opacity", clamp(e * 3, 0, 1));
          st2.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          mid.setAttribute("opacity", clamp(e * 3 - 1, 0, 1) * (merge > 0.5 ? 0 : 1));
          out.setAttribute("opacity", merge);
          ctr.set([dropBlank > 0.5 ? "∅ gone" : "…", merge > 0.5 ? "A+A → A" : "…", merge > 0.9 ? "AB" : "…"]);
        }
      };
    });

  /* ============ scene 4 — the loss sums ALL matching paths ============ */
  step("The loss never picks a path: it sums every matching one.",
    "p(l|x) = Σ over paths π with B(π) = l — here 0.24 + 0.24 + 0.16",
    function (g) {
      var y0 = 150, i;
      TX(g, 40, 122, "p(AB | frames) =", { "font-size": 22, "font-weight": 700, fill: C.ink });
      var bars = [], txts = [];
      for (i = 0; i < 3; i++) {
        var w = PATHS[i].p * 900;
        bars.push(S("rect", { x: 300, y: y0 + i * 52, width: 0, height: 34, rx: 6,
          fill: i === 2 ? C.blue : C.teal }, g));
        txts.push(TX(g, 300 + w + 14, y0 + i * 52 + 24, PATHS[i].p.toFixed(2),
          { "font-size": 19, "font-weight": 700, fill: C.sub }));
        TX(g, 60, y0 + i * 52 + 24, ["A ∅ B", "A A B", "∅ A B"][i], { "font-size": 17, fill: C.dim });
      }
      S("line", { x1: 300, y1: y0 - 8, x2: 300, y2: y0 + 3 * 52, stroke: C.line, "stroke-width": 1 }, g);
      var eq = TX(g, 300, 350, "= 0.64", { "font-size": 30, "font-weight": 800, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "p(AB)" },
        { x: 480, c: C.orange, label: "loss = −ln p" },
        { x: 780, c: C.blue, label: "paths summed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          var grow = clamp(e * 3, 0, 1);
          for (i2 = 0; i2 < 3; i2++) {
            var on = clamp(grow * 3 - i2, 0, 1);
            bars[i2].setAttribute("width", (PATHS[i2].p * 900 * on).toFixed(1));
            txts[i2].setAttribute("opacity", on > 0.6 ? 1 : 0);
          }
          var fin = clamp(e * 3 - 2, 0, 1);
          eq.setAttribute("opacity", fin);
          ctr.set([(0.64 * fin).toFixed(2), (0.446 * fin).toFixed(2), fin > 0.5 ? "3" : "…"]);
        }
      };
    });

  /* ============ scene 5 — the error signal during training ============ */
  step("Training: the error tells each frame's output what to do.",
    "Errors above the axis raise an output, below lower it (paper fig. 4)",
    function (g) {
      var NX = 24, i;
      var ob = [], eb = [];
      var baseO = 210, baseE = 360;
      TX(g, 40, 128, "outputs", { "font-size": 17, fill: C.dim });
      TX(g, 40, 300, "error", { "font-size": 17, fill: C.dim });
      S("line", { x1: 100, y1: baseE, x2: 900, y2: baseE, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: 100, y1: baseO, x2: 900, y2: baseO, stroke: C.line, "stroke-width": 1 }, g);
      for (i = 0; i < NX; i++) {
        ob.push(S("rect", { x: 104 + i * 33, y: baseO, width: 10, height: 0, rx: 2, fill: C.teal }, g));
        eb.push(S("rect", { x: 104 + i * 33, y: baseE, width: 10, height: 0, rx: 2, fill: C.red }, g));
      }
      var stg = TX(g, 900, 262, "(a) random weights", { "font-size": 19, "font-weight": 700,
        fill: C.ink, "text-anchor": "end" });
      /* three training stages, as in figure 4: spike sharpness + error shape */
      var SPIKES = [3, 7, 12, 17, 20];
      var OUT0 = [], OUT1 = [], OUT2 = [], ERR0 = [], ERR1 = [], ERR2 = [], k;
      for (i = 0; i < NX; i++) {
        OUT0.push(0.03); ERR0.push(Math.exp(-Math.pow((i - 11) / 7, 2)));
        var o1 = 0, e1 = 0, o2 = 0, e2 = 0;
        for (k = 0; k < SPIKES.length; k++) {
          var d = i - SPIKES[k];
          o1 += (k < 3 ? 0.45 : 0.2) * Math.exp(-Math.pow(d / 1.6, 2));
          o2 += 0.95 * Math.exp(-Math.pow(d / 0.7, 2));
          e1 += (d === 0 ? (k % 2 ? -0.5 : 0.6) : 0.08 * Math.exp(-Math.pow(d / 2, 2)));
          e2 += 0;                                        /* stage (c): error gone */
        }
        OUT1.push(o1); ERR1.push(e1); OUT2.push(o2); ERR2.push(e2);
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "sharp spikes = confident" },
        { x: 480, c: C.red, label: "error shrinks" },
        { x: 780, c: C.blue, label: "stage" }
      ]);
      function prof(arr, s) { return s < 1 ? lerp(arr[0][0], arr[1][0], s) : lerp(arr[1][0], arr[2][0], s - 1); }
      return {
        update: function (t) {
          var s = clamp(ease(t) * 2, 0, 2), i2;
          for (i2 = 0; i2 < NX; i2++) {
            var o = s < 1 ? lerp(OUT0[i2], OUT1[i2], s) : lerp(OUT1[i2], OUT2[i2], s - 1);
            var e = s < 1 ? lerp(ERR0[i2], ERR1[i2], s) : lerp(ERR1[i2], ERR2[i2], s - 1);
            var ho = o * 90;
            ob[i2].setAttribute("height", ho.toFixed(1));
            ob[i2].setAttribute("y", (baseO - ho).toFixed(1));
            var he = Math.abs(e) * 60, up = e >= 0;
            eb[i2].setAttribute("height", he.toFixed(1));
            eb[i2].setAttribute("y", up ? (baseE - he).toFixed(1) : baseE.toFixed(1));
          }
          stg.textContent = s < 0.5 ? "(a) random weights" : s < 1.5 ? "(b) predictions emerge" : "(c) error vanishes";
          ctr.set(["→ spikes", s < 1 ? "large" : s < 1.7 ? "small" : "≈ 0", s < 0.5 ? "a" : s < 1.5 ? "b" : "c"]);
        }
      };
    });

  /* ============ scene 6 — TIMIT results ============ */
  step("On TIMIT, CTC beats the HMM baselines.",
    "Table 1: mean LER over 5 runs ± SE; differences significant (p < 0.01)",
    function (g) {
      var rows = [
        ["CI HMM", 38.85, C.dim],
        ["CD HMM", 35.21, C.dim],
        ["BLSTM / HMM", 33.84, C.orange],
        ["weighted-error BLSTM / HMM", 31.57, C.orange],
        ["CTC best path", 31.47, C.blue],
        ["CTC prefix search", 30.51, C.teal]
      ];
      var bars = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 128 + i * 48;
        TX(g, 40, y + 21, rows[i][0], { "font-size": 16, fill: C.sub });
        bars.push(S("rect", { x: 330, y: y, width: 0, height: 28, rx: 6, fill: rows[i][2] }, g));
        vals.push(TX(g, 340, y + 21, "", { "font-size": 17, "font-weight": 700, fill: C.ink }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "CTC prefix search (best)" },
        { x: 480, c: C.dim, label: "CI HMM (worst)" },
        { x: 780, c: C.orange, label: "gap" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < rows.length; i2++) {
            var on = clamp(e * 6 - i2, 0, 1);
            var w = (rows[i2][1] - 28) * 34 * on;
            bars[i2].setAttribute("width", w.toFixed(1));
            vals[i2].setAttribute("x", 340 + w + 10);
            vals[i2].textContent = on > 0.6 ? rows[i2][1].toFixed(2) + "%" : "";
          }
          ctr.set(["30.51%", "38.85%", "8.3 pts"]);
        }
      };
    });

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "How CTC trains without alignments", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Add a blank, sum every possible alignment, and the network learns where the phonemes are.",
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