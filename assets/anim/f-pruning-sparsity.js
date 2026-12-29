/* Pruning & sparsity — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-pruning-sparsity.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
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


  /* ============ scene 1 — magnitude pruning ============ */
  step("Magnitude pruning: everything below the (1−s) quantile of |w| becomes zero.",
    "τ = 0.6 is the 3rd largest magnitude — half the weights die",
    function (g) {
      TX(g, 40, 120, "A 2×3 weight matrix and the six magnitudes it will be ranked by.", { "font-size": 16 });
      var W = [[0.9, 0.1, -0.8], [0.02, -0.6, 0.05]];
      var cells = [], i, j;
      for (i = 0; i < 2; i++) for (j = 0; j < 3; j++) {
        var x = 120 + j * 104, y = 170 + i * 66;
        var rect = S("rect", { x: x, y: y, width: 96, height: 56, rx: 8, fill: "#141b22", stroke: C.teal, "stroke-width": 2 }, g);
        var tx = TX(g, x + 48, y + 34, String(W[i][j]), { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        cells.push({ rect: rect, tx: tx, v: W[i][j], mag: Math.abs(W[i][j]) });
      }
      TX(g, 120, 320, "τ = 0.6 — the 3rd largest magnitude", { "font-size": 15, fill: C.orange });
      var mags = [0.9, 0.8, 0.6, 0.1, 0.05, 0.02];
      var bars = [];
      for (i = 0; i < 6; i++) {
        var by = 168 + i * 30;
        var len = mags[i] * 260;
        var col = mags[i] >= 0.6 ? C.teal : C.red;
        var bar = S("rect", { x: 560, y: by, width: 0, height: 18, rx: 4, fill: col }, g);
        var lb = TX(g, 560 + len + 8, by + 14, String(mags[i]), { "font-size": 13, fill: C.sub, opacity: 0 });
        bars.push({ bar: bar, len: len, lb: lb });
      }
      var tauLine = S("line", { x1: 716, y1: 158, x2: 716, y2: 350, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var tauTx = TX(g, 716, 150, "τ", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "sparsity before", c: C.sub, x: 260 },
        { label: "sparsity after", c: C.teal, x: 500 },
        { label: "weights kept", c: C.ink, x: 740 }
      ]);
      cnt.set(["0%", "50%", "3 / 6"]);
      return {
        update: function (t) {
          var i2, e, ek;
          for (i2 = 0; i2 < 6; i2++) {
            e = ease(clamp((t - i2 * 0.05) * 4, 0, 1));
            bars[i2].bar.setAttribute("width", (bars[i2].len * e).toFixed(1));
            bars[i2].lb.setAttribute("opacity", e);
          }
          var et = ease(clamp((t - 0.35) * 4, 0, 1));
          tauLine.setAttribute("opacity", et);
          tauTx.setAttribute("opacity", et);
          for (i2 = 0; i2 < cells.length; i2++) {
            ek = cells[i2].mag < 0.6 ? ease(clamp((t - 0.5 - i2 * 0.07) * 5, 0, 1)) : 0;
            cells[i2].rect.setAttribute("stroke", ek > 0.5 ? C.grey : C.teal);
            cells[i2].rect.setAttribute("fill", ek > 0.5 ? "#10151b" : "#141b22");
            cells[i2].tx.setAttribute("fill", ek > 0.5 ? C.dim : C.ink);
            cells[i2].tx.textContent = ek > 0.5 ? "0" : String(cells[i2].v);
          }
        }
      };
    });

  /* ============ scene 2 — Taylor vs magnitude ============ */
  step("Magnitude can misrank: the loss impact |w·g| keeps the small weight with the big gradient.",
    "deleting w changes the loss by ≈ |w · dL/dw| — that is the true price",
    function (g) {
      TX(g, 40, 120, "Two weights, two stories: size alone picks the wrong victim.", { "font-size": 16 });
      function card(x, w, grad, score, col) {
        S("rect", { x: x, y: 160, width: 320, height: 140, rx: 12, fill: "#141b22", stroke: col, "stroke-width": 2 }, g);
        TX(g, x + 160, 200, "w = " + w, { "font-size": 24, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
        TX(g, x + 160, 230, "dL/dw = " + grad, { "font-size": 15, "text-anchor": "middle", fill: C.sub });
        TX(g, x + 160, 268, "I = |w·g| = " + score, { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: col });
      }
      card(80, "0.05", "0.8", "0.04", C.teal);
      card(560, "0.4", "0.01", "0.004", C.red);
      var rA = TX(g, 80, 340, "by magnitude:  keep 0.4 · prune 0.05", { "font-size": 16, fill: C.sub, opacity: 0 });
      var xA = TX(g, 640, 340, "✗ wrong victim", { "font-size": 16, "font-weight": 700, fill: C.red, opacity: 0 });
      var rB = TX(g, 80, 380, "by Taylor |w·g|:  keep 0.05 · prune 0.4", { "font-size": 16, fill: C.sub, opacity: 0 });
      var xB = TX(g, 640, 380, "✓ matches the loss", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "score of w = 0.05", c: C.teal, x: 260 },
        { label: "score of w = 0.4", c: C.red, x: 500 },
        { label: "score ratio", c: C.ink, x: 740 }
      ]);
      cnt.set(["0.04", "0.004", "10×"]);
      return {
        update: function (t) {
          rA.setAttribute("opacity", ease(clamp((t - 0.3) * 4, 0, 1)));
          xA.setAttribute("opacity", ease(clamp((t - 0.45) * 4, 0, 1)));
          rB.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)));
          xB.setAttribute("opacity", ease(clamp((t - 0.75) * 4, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — iterative prune & rewind ============ */
  step("Iterative pruning rewinds: prune a big step, train back up, and accuracy climbs in sawteeth.",
    "Frankle & Carlin: rewind and re-prune beats one big prune",
    function (g) {
      TX(g, 40, 120, "Test accuracy per epoch: each prune drops it, but recovery beats the last peak.", { "font-size": 16 });
      function X(ep) { return 160 + ep / 80 * 660; }
      function Y(acc) { return 340 - (acc - 60) / 40 * 180; }
      S("line", { x1: 140, y1: 350, x2: 850, y2: 350, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 140, y1: 150, x2: 140, y2: 350, stroke: C.line, "stroke-width": 2 }, g);
      var ty = [[60, 340], [80, 250], [100, 160]], i;
      for (i = 0; i < 3; i++) {
        TX(g, 132, ty[i][1] + 4, ty[i][0] + "%", { "font-size": 12, fill: C.sub, "text-anchor": "end" });
        S("line", { x1: 136, y1: ty[i][1], x2: 144, y2: ty[i][1], stroke: C.dim, "stroke-width": 2 }, g);
      }
      var eps = [0, 20, 40, 60, 80];
      for (i = 0; i < 5; i++) TX(g, X(eps[i]), 372, String(eps[i]), { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 850, 392, "epochs", { "font-size": 12, fill: C.sub, "text-anchor": "end" });
      var pts = [[0, 70], [15, 86], [18, 74], [30, 88], [33, 78], [45, 91], [48, 83], [60, 93], [75, 95]];
      var d = "M" + pts.map(function (p) { return X(p[0]).toFixed(0) + " " + Y(p[1]).toFixed(0); }).join(" L");
      var line = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-linejoin": "round" }, g);
      var segs = [], cum = [0], k, L = 0;
      for (k = 1; k < pts.length; k++) {
        var dx = X(pts[k][0]) - X(pts[k - 1][0]), dy = Y(pts[k][1]) - Y(pts[k - 1][1]);
        var sl = Math.sqrt(dx * dx + dy * dy);
        segs.push(sl); L += sl; cum.push(L);
      }
      for (k = 0; k < cum.length; k++) cum[k] /= L;
      line.setAttribute("stroke-dasharray", L.toFixed(1));
      line.setAttribute("stroke-dashoffset", L.toFixed(1));
      var dots = pts.map(function (p) { return S("circle", { cx: X(p[0]).toFixed(0), cy: Y(p[1]).toFixed(0), r: 4, fill: C.ink, opacity: 0 }, g); });
      var pT = [[18, "prune 1", 2], [33, "prune 2", 4], [48, "prune 3", 6]].map(function (pr) {
        var x = X(pr[0]).toFixed(0);
        var ln = S("line", { x1: x, y1: 160, x2: x, y2: 350, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "4 4", opacity: 0 }, g);
        var tx = TX(g, X(pr[0]) + 6, 172, pr[1], { "font-size": 12, fill: C.red, opacity: 0 });
        return { ln: ln, tx: tx, frac: cum[pr[2]] };
      });
      var fin = TX(g, 779, 172, "95%", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "prune + rewind rounds", c: C.sub, x: 260 },
        { label: "final accuracy", c: C.teal, x: 500 },
        { label: "final sparsity", c: C.ink, x: 740 }
      ]);
      cnt.set(["3", "95%", "90%"]);
      return {
        update: function (t) {
          var p = ease(clamp((t - 0.05) / 0.7, 0, 1)), i2;
          line.setAttribute("stroke-dashoffset", (L * (1 - p)).toFixed(1));
          for (i2 = 0; i2 < dots.length; i2++) dots[i2].setAttribute("opacity", p >= cum[i2] - 0.002 ? 1 : 0);
          for (i2 = 0; i2 < pT.length; i2++) {
            var o = p >= pT[i2].frac ? ease(clamp((t - 0.25 - i2 * 0.15) * 4, 0, 1)) : 0;
            pT[i2].ln.setAttribute("opacity", o);
            pT[i2].tx.setAttribute("opacity", o);
          }
          fin.setAttribute("opacity", ease(clamp((t - 0.8) * 5, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — 2:4 structured sparsity ============ */
  step("2:4 structured sparsity constrains each group of 4 weights to keep at most 2 nonzero.",
    "NVIDIA tensor cores run 2:4-sparse GEMM at ~2x throughput",
    function (g) {
      TX(g, 40, 120, "Three groups of four. The middle one must lose its two smallest magnitudes.", { "font-size": 16 });
      var groups = [
        { x: 60, v: [0.5, -0.3, 0, 0], note: "already 2:4 — keep as is", ok: true },
        { x: 340, v: [0.1, 0.2, 0.3, 0.4], note: "prune 0.1, 0.2 — keep 0.3, 0.4", ok: false },
        { x: 620, v: [-0.7, 0, 0.6, 0], note: "already 2:4 — keep as is", ok: true }
      ];
      var cells = [];
      groups.forEach(function (gp, gi) {
        S("rect", { x: gp.x, y: 170, width: 272, height: 96, rx: 12, fill: "#141b22", stroke: C.line, "stroke-width": 2 }, g);
        gp.v.forEach(function (v, j) {
          var x = gp.x + 14 + j * 63, y = 192;
          var rect = S("rect", { x: x, y: y, width: 55, height: 52, rx: 8, fill: "#10151b", stroke: C.teal, "stroke-width": 2 }, g);
          var tx = TX(g, x + 27.5, y + 32, String(v), { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
          var keep = v !== 0 && (gp.ok || Math.abs(v) >= 0.3);
          cells.push({ rect: rect, tx: tx, v: v, keep: keep });
        });
        gp.nt = TX(g, gp.x + 136, 296, gp.note, { "font-size": 13, fill: gp.ok ? C.teal : C.orange, "text-anchor": "middle", opacity: 0 });
        gp.gi = gi;
      });
      var n1 = TX(g, 480, 340, "every group of four keeps at most 2 nonzero", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var n2 = TX(g, 480, 366, "tensor cores consume 2:4 at ~2x throughput", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "sparsity after 2:4", c: C.sub, x: 260 },
        { label: "pattern", c: C.teal, x: 500 },
        { label: "GEMM speedup", c: C.ink, x: 740 }
      ]);
      cnt.set(["50%", "2:4", "2×"]);
      return {
        update: function (t) {
          var i2, e;
          for (i2 = 0; i2 < cells.length; i2++) {
            var c = cells[i2];
            if (c.v === 0) { c.rect.setAttribute("stroke", C.grey); c.tx.setAttribute("fill", C.dim); continue; }
            if (!c.keep) {
              e = ease(clamp((t - 0.4) * 4, 0, 1));
              c.rect.setAttribute("stroke", e > 0.5 ? C.grey : C.teal);
              c.rect.setAttribute("fill", e > 0.5 ? "#0d1116" : "#10151b");
              c.tx.setAttribute("fill", e > 0.5 ? C.dim : C.ink);
            }
          }
          for (i2 = 0; i2 < groups.length; i2++) {
            groups[i2].nt.setAttribute("opacity", ease(clamp((t - (groups[i2].gi === 1 ? 0.6 : 0.25)) * 4, 0, 1)));
          }
          n1.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)));
          n2.setAttribute("opacity", ease(clamp((t - 0.82) * 4, 0, 1)));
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
    TX(svg, 40, 54, "Pruning & sparsity: zeros you have to earn", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Score, threshold, mask, retrain — and rewind when a prune goes too far.", { "font-size": 17, fill: C.sub });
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