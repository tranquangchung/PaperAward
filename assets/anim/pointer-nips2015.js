/* Pointer Networks (NIPS 2015, papers.nips.cc) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/pointer-nips2015.js"></script>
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
  /* ============ scene 1 — the variable-dictionary problem ============ */
  step("The problem: some outputs are positions in the input, not vocabulary tokens.",
    "Seq2seq must retrain for every n; Ptr-Net changes what the softmax ranges over.",
    function (g) {
      box(g, 70, 150, 220, 80, C.blue, "Input P = n points");
      TX(g, 180, 254, "n = 5, 10, 50, ... variable", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      arrow(g, 300, 180, 380, 165, C.red);
      arrow(g, 300, 210, 380, 295, C.teal);
      box(g, 390, 130, 240, 70, C.red, "fixed softmax, dict = 50");
      TX(g, 510, 224, "retrain for every n", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      box(g, 390, 260, 240, 70, C.teal, "softmax over n positions");
      TX(g, 510, 354, "dictionary = the input itself", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      arrow(g, 640, 295, 720, 295, C.teal);
      box(g, 730, 260, 160, 70, C.violet, "one model, any n");
      TX(g, 60, 392, "All three tasks output input positions; a fixed-dictionary decoder cannot.", { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "training pairs" },
        { x: 480, c: C.orange, label: "geometric tasks" },
        { x: 720, c: C.teal, label: "max n tested" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([Math.round(1000000 * e).toLocaleString("en-US"), String(Math.round(3 * e)), String(Math.round(500 * e))]);
          return {};
        }
      };
    });

  /* ============ scene 2 — attention as blending (baseline) ============ */
  step("Attention as blending: scores weight encoder states and the mixture feeds the decoder.",
    "Baseline attention: u_ij = v^T tanh(W1 ej + W2 di), then d'_i = sum_j a_ij e_j.",
    function (g) {
      box(g, 70, 140, 180, 60, C.blue, "encoder e_1..e_n");
      box(g, 70, 250, 180, 60, C.violet, "decoder d_i");
      arrow(g, 260, 170, 330, 195, C.blue);
      arrow(g, 260, 280, 330, 235, C.violet);
      box(g, 340, 170, 220, 80, C.orange, "attention scores u_ij");
      TX(g, 450, 158, "u_ij = v^T tanh(W1 ej + W2 di)", { "text-anchor": "middle", "font-size": 14, fill: C.orange });
      arrow(g, 570, 210, 630, 210, C.orange);
      box(g, 640, 170, 120, 80, C.teal, "softmax a_ij");
      arrow(g, 700, 255, 620, 305, C.teal);
      box(g, 340, 310, 280, 70, C.blue, "d'_i = sum_j a_ij e_j  (blend)");
      arrow(g, 340, 330, 260, 300, C.blue);
      TX(g, 640, 330, "output layer still", { "font-size": 15, fill: C.red });
      TX(g, 640, 352, "a fixed dict of size n", { "font-size": 15, fill: C.red });
      TX(g, 60, 424, "Blending lifts hull accuracy to 38.9% (vs 1.9%) at n=50, but the dictionary stays fixed.", { "font-size": 16, fill: C.sub });
      return { update: function (t) { return { op: 0.4 + 0.6 * ease(t) }; } };
    });

  /* ============ scene 3 — the pointer ============ */
  step("Ptr-Net: the same scores, softmaxed over positions, ARE the output distribution.",
    "No context vector: the decoder points at an index and copies that point back.",
    function (g) {
      box(g, 70, 150, 180, 60, C.blue, "encoder e_1..e_n");
      box(g, 70, 260, 180, 60, C.violet, "decoder d_i");
      arrow(g, 260, 180, 320, 205, C.blue);
      arrow(g, 260, 290, 320, 245, C.violet);
      box(g, 330, 180, 230, 80, C.orange, "same attention scores u_ij");
      TX(g, 445, 168, "u_ij = v^T tanh(W1 ej + W2 di)", { "text-anchor": "middle", "font-size": 14, fill: C.orange });
      arrow(g, 570, 220, 630, 220, C.orange);
      box(g, 640, 180, 150, 80, C.teal, "softmax(u_i)");
      TX(g, 715, 284, "= p(C_i | prefix, P)", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      arrow(g, 715, 300, 715, 330, C.teal);
      box(g, 640, 340, 150, 60, C.red, "emit index C_i");
      arrow(g, 640, 370, 480, 370, C.red);
      box(g, 300, 340, 180, 60, C.blue, "feed P_Ci back");
      arrow(g, 300, 370, 200, 330, C.blue);
      TX(g, 60, 430, "The dictionary has size n automatically, so one model covers every input length.", { "font-size": 16, fill: C.sub });
      return { update: function (t) { return { op: 0.4 + 0.6 * ease(t) }; } };
    });  /* ============ scene 4 — training ============ */
  step("Training: maximum likelihood on 1M generated pairs, SGD end-to-end.",
    "One architecture per task; hyperparameters barely tuned; no supervised teacher forcing tricks.",
    function (g) {
      box(g, 70, 150, 220, 70, C.blue, "1M input/output pairs");
      TX(g, 180, 246, "uniform points in [0,1]^2", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      arrow(g, 300, 185, 360, 185, C.blue);
      box(g, 370, 150, 180, 70, C.teal, "MLE = sum log p(C_i)");
      arrow(g, 560, 185, 620, 185, C.teal);
      box(g, 630, 150, 160, 70, C.orange, "SGD, lr = 1.0");
      arrow(g, 710, 230, 710, 270, C.orange);
      box(g, 630, 280, 160, 60, C.violet, "10-20 epochs");
      arrow(g, 630, 310, 560, 310, C.violet);
      box(g, 370, 280, 190, 60, C.red, "L2 clip grad norm 2.0");
      TX(g, 60, 368, "Labels come from Held-Karp (n <= 20) or polynomial heuristics A1-A3.", { "font-size": 16, fill: C.sub });
      TX(g, 60, 390, "Single-layer LSTM, 256/512 units, uniform init [-0.08, 0.08].", { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "training pairs" },
        { x: 480, c: C.violet, label: "epochs" },
        { x: 720, c: C.orange, label: "learning rate" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([Math.round(1000000 * e).toLocaleString("en-US"), String(Math.round(20 * e)), (1.0 * e).toFixed(1)]);
          return {};
        }
      };
    });

  /* ============ scene 5 — hull accuracy ladder ============ */
  step("Convex hull at n = 50: exact-ordering accuracy. The pointer dominates.",
    "Table 1: LSTM fails on 98% of outputs; attention helps; Ptr-Net reaches 72.6%.",
    function (g) {
      var names = ["LSTM", "+Attention", "Ptr-Net"];
      var accs = [1.9, 38.9, 72.6];
      var cols = [C.red, C.orange, C.teal];
      var base = 370;
      var bars = [];
      for (var i = 0; i < 3; i++) {
        var x = 180 + i * 260;
        bars.push(box(g, x, base - 1, 120, 1, cols[i], ""));
        TX(g, x + 60, base + 22, names[i], { "text-anchor": "middle", "font-size": 16, fill: C.sub });
      }
      var vals = [];
      for (var j = 0; j < 3; j++) {
        vals.push(TX(g, 180 + j * 260 + 60, 0, "", { "text-anchor": "middle", "font-size": 18, fill: C.ink }));
      }
      TX(g, 60, 432, "Accuracy = exact point order, ignoring start position and rotation.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 456, "Area coverage is >= 99.2% for every model; the ordering is the hard part.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var e = ease(clamp((t - i * 0.15) / 0.7, 0, 1));
            var h = accs[i] * 2.8 * e;
            bars[i].setAttribute("y", String(base - h));
            bars[i].setAttribute("height", String(Math.max(1, h)));
            vals[i].setAttribute("y", String(base - h - 10));
            vals[i].textContent = (accs[i] * e).toFixed(1) + "%";
          }
          return {};
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("The headline: trained on n = 5-50, the same model works far beyond its training length.",
    "Table 1 and Table 2: one network generalizes in length across all three tasks.",
    function (g) {
      box(g, 70, 150, 200, 70, C.blue, "trained on n = 5-50");
      arrow(g, 280, 185, 360, 185, C.teal);
      box(g, 370, 150, 240, 70, C.teal, "hull area 99.2% at n = 500");
      TX(g, 60, 260, "Hull ordering at n = 50: 72.6% exact, 99.6% area covered.", { "font-size": 16, fill: C.sub });
      TX(g, 60, 286, "TSP at n = 10: tour 2.88 vs Held-Karp optimal 2.87.", { "font-size": 16, fill: C.sub });
      TX(g, 60, 312, "TSP at n = 50: Ptr-Net beats A1's own heuristic, 6.42 vs 6.46.", { "font-size": 16, fill: C.sub });
      TX(g, 60, 338, "Trained on short hulls, evaluated at n = 500: 10x the length.", { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "hull area @ n=500 (%)" },
        { x: 480, c: C.violet, label: "exact order @ n=50 (%)" },
        { x: 720, c: C.orange, label: "x length reach" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([(99.2 * e).toFixed(1), (72.6 * e).toFixed(1), String(Math.round(10 * e))]);
          return {};
        }
      };
    });  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Pointer Networks: point at the input", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Softmax over input positions: one model solves hulls at n=500 and TSP at n=20.",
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