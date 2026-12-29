/* Dual-Path RNN (ICASSP 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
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
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ============ scene 1 — segmentation ============ */
  step("One long sequence becomes a stack of overlapping chunks — two short axes instead of one long one.",
    "Segmentation: chunks of K with hop K/2 (50% overlap) stacked into T (N × K × S)",
    function (g) {
      TX(g, 40, 122, "Sequential input  W  (N × L)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 40, y: 134, width: 420, height: 26, rx: 4, fill: C.line }, g);
      var win = S("rect", { x: 40, y: 134, width: 34, height: 26, rx: 4, fill: C.teal, opacity: 0.55 }, g);
      TX(g, 40, 182, "L = 5000 frames — too long for one RNN traversal", { "font-size": 14, fill: C.sub });
      S("line", { x1: 470, y1: 147, x2: 505, y2: 147, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "505,141 517,147 505,153", fill: C.sub }, g);
      TX(g, 530, 122, "3-D tensor  T  (N × K × S)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var cells = [], r, c;
      for (r = 0; r < 5; r++) {
        for (c = 0; c < 24; c++) {
          cells.push(S("rect", { x: 530 + c * 15, y: 134 + r * 14, width: 13, height: 12, rx: 2,
            fill: r === 2 ? C.teal : C.blue, opacity: 0 }, g));
        }
      }
      TX(g, 530, 226, "5 chunks shown of S = 101, each K = 100 steps, hop 50", { "font-size": 14, fill: C.sub });
      TX(g, 530, 250, "every sample lives in exactly K/P = 2 chunks", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 170, c: C.sub, label: "input frames L" },
        { x: 480, c: C.teal, label: "chunk K ≈ √(2L)" },
        { x: 790, c: C.blue, label: "K + S per block" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          win.setAttribute("x", 40 + 386 * clamp(e * 2.2, 0, 1));
          win.setAttribute("opacity", e < 0.45 ? 0.55 : 0.25);
          for (var i = 0; i < cells.length; i++) {
            cells[i].setAttribute("opacity", clamp(e * 7 - (i % 24) * 0.18 - Math.floor(i / 24) * 0.5, 0, 0.85));
          }
          ctr.set([e > 0.1 ? "5000" : "—", e > 0.45 ? "100" : "—", e > 0.8 ? "201" : "—"]);
        }
      };
    });

  /* ============ scene 2 — one DPRNN block ============ */
  step("Each block alternates a local intra-chunk RNN with a global inter-chunk RNN.",
    "Eq. 1 intra (dim 2) → FC → LN → residual (Eq. 7) → Eq. 8 inter (dim 3) → FC → LN → residual",
    function (g) {
      TX(g, 60, 128, "block input  T_b  (N × K × S)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var cells = [], r, c;
      for (r = 0; r < 6; r++) {
        for (c = 0; c < 16; c++) {
          cells.push(S("rect", { x: 60 + c * 17, y: 142 + r * 16, width: 15, height: 14, rx: 2, fill: C.blue, opacity: 0.55 }, g));
        }
      }
      var rowHi = S("rect", { x: 58, y: 140, width: 276, height: 18, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var colHi = S("rect", { x: 60, y: 140, width: 19, height: 100, rx: 3, fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      TX(g, 60, 268, "teal: intra-chunk biRNN reads each row (time inside a chunk)",
        { "font-size": 14, fill: C.teal });
      TX(g, 60, 292, "orange: inter-chunk RNN reads each column (across chunks)",
        { "font-size": 14, fill: C.orange });
      TX(g, 60, 316, "each cell ends up seeing its whole chunk and the whole progression",
        { "font-size": 14, fill: C.sub });
      var boxes = ["intra biRNN  (dim 2)", "FC  (Eq. 2)", "LayerNorm  (Eqs. 3-6)", "+ residual  (Eq. 7)",
                   "inter RNN  (dim 3)", "FC", "LayerNorm", "+ residual"];
      var bx = [], blab = [], i;
      for (i = 0; i < boxes.length; i++) {
        var y = 112 + i * 36;
        bx.push(S("rect", { x: 560, y: y, width: 210, height: 28, rx: 6, fill: C.line, stroke: C.sub,
          "stroke-width": 1, opacity: 0 }, g));
        blab.push(TX(g, 572, y + 19, boxes[i], { "font-size": 14, fill: C.ink, opacity: 0 }));
        if (i < boxes.length - 1) {
          S("line", { x1: 665, y1: y + 28, x2: 665, y2: y + 36, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);
        }
      }
      var ctr = makeCounters(g, [
        { x: 170, c: C.blue, label: "tensor shape" },
        { x: 480, c: C.teal, label: "BLSTM units / direction" },
        { x: 790, c: C.orange, label: "stacked blocks B" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), rr, cc;
          var row = Math.floor(clamp(t / 0.45, 0, 0.999) * 6);
          var col = Math.floor(clamp((t - 0.5) / 0.4, 0, 0.999) * 16);
          rowHi.setAttribute("y", 140 + row * 16);
          rowHi.setAttribute("opacity", t < 0.5 ? 1 : 0);
          colHi.setAttribute("x", 58 + col * 17);
          colHi.setAttribute("opacity", t >= 0.5 ? 1 : 0);
          for (i = 0; i < boxes.length; i++) {
            var o = clamp(e * 9 - i, 0, 1);
            bx[i].setAttribute("opacity", o);
            blab[i].setAttribute("opacity", o);
          }
          ctr.set([e > 0.15 ? "N×K×S" : "—", e > 0.45 ? "128" : "—", e > 0.75 ? "6" : "—"]);
        }
      };
    });

  /* ============ scene 3 — the sqrt(2L) trade-off ============ */
  step("Balancing chunk length against chunk count makes recurrent work grow like √L.",
    "S = ⌈2L/K⌉ + 1 with hop K/2; minimizing K + S gives K ≈ √(2L) and O(√L) recurrent length",
    function (g) {
      TX(g, 84, 116, "total recurrent length  K + S", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 80, y1: 380, x2: 890, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 80, y1: 380, x2: 80, y2: 124, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 480, 400, "chunk length  K", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      function mx(k) { return 80 + (k - 30) / 370 * 800; }
      function my(f) { return 380 - (f - 150) / 400 * 256; }
      var path = S("path", { d: "", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      var k, pts = [];
      for (k = 30; k <= 400; k += 4) pts.push([k, k + Math.ceil(10000 / k) + 1]);
      var minDot = S("circle", { cx: mx(100), cy: my(201), r: 6, fill: C.red, opacity: 0 }, g);
      var vline = S("line", { x1: mx(100), y1: my(201), x2: mx(100), y2: 380, stroke: C.red,
        "stroke-dasharray": "4 4", "stroke-width": 1.5, opacity: 0 }, g);
      var hline = S("line", { x1: 80, y1: my(201), x2: mx(100), y2: my(201), stroke: C.red,
        "stroke-dasharray": "4 4", "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, mx(100) + 10, my(201) - 10, "K = 100,  K + S = 201", { "font-size": 15, fill: C.red, "font-weight": 700, opacity: 0 });
      TX(g, mx(390), my(426) - 12, "K + S = 426", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, mx(45), my(521) + 24, "K + S = 521", { "font-size": 14, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 170, c: C.red, label: "optimal K ≈ √(2L)" },
        { x: 480, c: C.blue, label: "K + S at optimum" },
        { x: 790, c: C.teal, label: "growth class" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(pts.length * clamp(e * 1.2, 0, 1)), d = "", i;
          for (i = 0; i < n; i++) d += (i ? "L" : "M") + mx(pts[i][0]).toFixed(1) + " " + my(pts[i][1]).toFixed(1) + " ";
          path.setAttribute("d", d);
          var o = clamp(e * 5 - 3, 0, 1);
          minDot.setAttribute("opacity", o);
          vline.setAttribute("opacity", o);
          hline.setAttribute("opacity", o);
          ctr.set([o > 0.5 ? "100" : "—", o > 0.5 ? "201" : "—", o > 0.8 ? "O(√L)" : "—"]);
        }
      };
    });

  /* ============ scene 4 — Table 1 sweep ============ */
  step("Smaller window + DPRNN separator: every step improves, and the model is half the size.",
    "Table 1: shrinking the encoder window from 16 to 2 samples while swapping TCN → DPRNN",
    function (g) {
      var vals = [15.2, 16.0, 17.0, 17.9, 18.8];
      var labs = ["TCN win 16", "16 / 100", "8 / 150", "4 / 200", "2 / 250"];
      var cols = [C.dim, C.blue, C.blue, C.teal, C.teal];
      var bars = [], tops = [], i;
      S("line", { x1: 60, y1: 380, x2: 900, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, 116, "SI-SNRi on WSJ0-2mix test (dB) — window (samples) / chunk (frames)",
        { "font-size": 15, fill: C.ink, "font-weight": 700 });
      for (i = 0; i < 5; i++) {
        var x = 90 + i * 168;
        bars.push(S("rect", { x: x, y: 380, width: 96, height: 0, rx: 4, fill: cols[i] }, g));
        tops.push(TX(g, x + 48, 372, vals[i].toFixed(1), { "font-size": 16, fill: C.ink, "font-weight": 700, "text-anchor": "middle", opacity: 0 }));
        TX(g, x + 48, 400, labs[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 170, c: C.teal, label: "SI-SNRi gain over TCN" },
        { x: 480, c: C.blue, label: "smaller model (2.6M vs 5.1M)" },
        { x: 790, c: C.ink, label: "best: window 2, chunk 250" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 5; i++) {
            var h = vals[i] * 13.5 * clamp(e * 6 - i, 0, 1);
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 380 - h);
            tops[i].setAttribute("y", 372 - h);
            tops[i].setAttribute("opacity", clamp(e * 6 - i - 0.6, 0, 1));
          }
          ctr.set([e > 0.3 ? "+4.6%" : "—", e > 0.55 ? "49%" : "—", e > 0.85 ? "18.8 dB" : "—"]);
        }
      };
    });

  /* ============ scene 5 — Table 2 headline ============ */
  step("The headline: a 2.6M-parameter separator beats every system up to 92.7M parameters.",
    "Table 2: WSJ0-2mix test SI-SNRi; DPRNN-TasNet 18.8 dB with 2.6M parameters",
    function (g) {
      TX(g, 920, 112, "FurcaNeXt: 51.4M params, SDRi 18.4 — DPRNN wins with 1/20 the size",
        { "font-size": 14, fill: C.orange, "text-anchor": "end", "font-weight": 700 });
      var rows = [["DPCL++", 10.8, "13.6M", ""], ["uPIT-BLSTM-ST", null, "92.7M", "10.0"],
                  ["ADANet", 10.4, "9.1M", ""], ["WA-MISI-5", 12.6, "32.9M", ""],
                  ["Conv-TasNet-gLN", 15.3, "5.1M", ""], ["Sign Prediction Net", 15.3, "55.2M", ""],
                  ["Deep CASA", 17.7, "12.8M", ""], ["FurcaNeXt", null, "51.4M", "18.4"],
                  ["DPRNN-TasNet", 18.8, "2.6M", ""]];
      var bars = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 126 + i * 30, last = i === rows.length - 1;
        TX(g, 40, y + 14, rows[i][0], { "font-size": 13, fill: last ? C.ink : C.sub, "font-weight": last ? 700 : 400 });
        bars.push(S("rect", { x: 250, y: y, width: 0, height: 18, rx: 4, fill: last ? C.teal : C.blue, opacity: last ? 1 : 0.75 }, g));
        vals.push(TX(g, 260, y + 14, rows[i][1] === null ? "- (SDRi " + rows[i][3] + ")" : rows[i][1].toFixed(1),
          { "font-size": 13, fill: rows[i][1] === null ? C.dim : C.ink, "font-weight": 700, opacity: 0 }));
        TX(g, 920, y + 14, rows[i][2], { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      }
      var glow = S("rect", { x: 246, y: 362, width: 540, height: 26, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 40, 404, "bars: SI-SNRi (dB) in table order; right: model size; - = not reported (SDRi shown)",
        { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 170, c: C.teal, label: "best SI-SNRi (Table 2)" },
        { x: 480, c: C.ink, label: "DPRNN-TasNet params" },
        { x: 790, c: C.orange, label: "smaller than FurcaNeXt" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rows.length; i++) {
            var w = (rows[i][1] === null ? 0 : rows[i][1] * 26) * clamp(e * 10 - i, 0, 1);
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", 250 + w + 10);
            vals[i].setAttribute("opacity", clamp(e * 10 - i - 0.7, 0, 1));
          }
          glow.setAttribute("opacity", clamp(e * 10 - 9.2, 0, 1) * 0.9);
          ctr.set([e > 0.3 ? "18.8 dB" : "—", e > 0.55 ? "2.6M" : "—", e > 0.8 ? "20×" : "—"]);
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
    TX(svg, 40, 54, "Dual-path RNN: think in chunks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yi Luo, Zhuo Chen & Takuya Yoshioka, ICASSP 2020 · alternating local and global RNNs for speech separation",
      { "font-size": 16, fill: C.sub });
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