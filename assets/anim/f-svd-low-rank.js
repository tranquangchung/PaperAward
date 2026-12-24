/* SVD low-rank — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-svd-low-rank.js"></script>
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

  /* ============ scene 1 — SVD of a tiny matrix ============ */
  step("Every matrix has special directions: SVD finds them and scores each by a singular value.",
    "toy: A = [[1, 2], [3, 4]]; singular values 5.465 and 0.366",
    function (g) {
      var cells = [[1, 2], [3, 4]], i, j;
      var rects = [], txts = [];
      for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) {
        rects.push(S("rect", { x: 80 + j * 84, y: 170 + i * 84, width: 80, height: 80, rx: 6, fill: "#1a222c", stroke: C.line, opacity: 0 }, g));
        txts.push(TX(g, 120 + j * 84, 222 + i * 84, String(cells[i][j]), { "font-size": 30, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      TX(g, 162, 384, "A", { "font-size": 20, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      TX(g, 40, 112, "A = UΣVᵀ: two orthogonal directions, scaled by 5.465 and 0.366 — one dominates", { "font-size": 16, fill: C.dim });
      S("line", { x1: 420, y1: 180, x2: 420, y2: 352, stroke: C.line, "stroke-width": 1 }, g);
      var b1 = S("rect", { x: 420, y: 210, width: 0, height: 44, rx: 4, fill: C.teal }, g);
      var l1 = TX(g, 420, 200, "σ₁ = 5.465", { "font-size": 19, "font-weight": 700, fill: C.teal, opacity: 0 });
      var b2 = S("rect", { x: 420, y: 300, width: 0, height: 44, rx: 4, fill: C.red }, g);
      var l2 = TX(g, 420, 290, "σ₂ = 0.366 — tiny", { "font-size": 19, "font-weight": 700, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "σ₁" },
        { x: 480, c: C.red, label: "σ₂" },
        { x: 780, c: C.orange, label: "energy kept by σ₁" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 4; i++) {
            var on = clamp(e * 4 - i * 0.5, 0, 1);
            rects[i].setAttribute("opacity", on);
            txts[i].setAttribute("opacity", on);
          }
          var g1 = clamp(e * 1.6 - 0.2, 0, 1), g2 = clamp(e * 1.6 - 0.7, 0, 1);
          b1.setAttribute("width", 380 * g1);
          b2.setAttribute("width", g2 > 0.02 ? Math.max(25.4 * g2, 3) : 0);
          l1.setAttribute("opacity", g1);
          l2.setAttribute("opacity", g2);
          ctr.set([g1 > 0.9 ? "5.465" : "…", g2 > 0.9 ? "0.366" : "…", g2 > 0.9 ? "99.6%" : "…"]);
        }
      };
    });

  /* ============ scene 2 — rank-1 truncation ============ */
  step("Keep only the top direction and you get the best possible rank-1 summary of A.",
    "Eckart–Young: the error is exactly the discarded σ₂ = 0.366",
    function (g) {
      function grid(x0, y0, vals, fill, stroke, tcol, fs) {
        var out = [], i, j;
        for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) {
          out.push(S("rect", { x: x0 + j * 84, y: y0 + i * 84, width: 80, height: 80, rx: 6, fill: fill, stroke: stroke, opacity: 0 }, g));
          out.push(TX(g, x0 + j * 84 + 40, y0 + i * 84 + 50, vals[i][j], { "font-size": fs, "font-weight": 700, fill: tcol, "text-anchor": "middle", opacity: 0 }));
        }
        return out;
      }
      var Ag = grid(90, 160, [["1", "2"], ["3", "4"]], "#1a222c", C.line, C.ink, 30);
      var A1g = grid(620, 160, [["1.27", "1.81"], ["2.88", "4.09"]], "rgba(45,212,167,0.10)", C.teal, C.teal, 26);
      TX(g, 172, 360, "A", { "font-size": 20, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      TX(g, 702, 360, "A₁ = σ₁u₁v₁ᵀ", { "font-size": 20, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 439, 250, "keep top 1 →", { "font-size": 20, fill: C.sub, "text-anchor": "middle" });
      TX(g, 40, 112, "Rank-1 truncation: rebuild A from the dominant direction alone", { "font-size": 16, fill: C.dim });
      var errTx = TX(g, 480, 398, "‖A − A₁‖_F = 0.366 — exactly the dropped σ₂", { "font-size": 18, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "rank kept" },
        { x: 480, c: C.orange, label: "error ‖A − A₁‖" },
        { x: 780, c: C.teal, label: "energy kept" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < Ag.length; i++) Ag[i].setAttribute("opacity", clamp(e * 6 - i * 0.25, 0, 1));
          for (i = 0; i < A1g.length; i++) A1g[i].setAttribute("opacity", clamp(e * 3 - 0.8 - i * 0.1, 0, 1));
          errTx.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set([e > 0.3 ? "1" : "…", e > 0.85 ? "0.366" : "…", e > 0.85 ? "99.6%" : "…"]);
        }
      };
    });

  /* ============ scene 3 — Eckart–Young error curve ============ */
  step("More kept directions shrink the error — but the tail is nearly free to drop.",
    "error(k) = sqrt of the sum of squared dropped singular values",
    function (g) {
      var sig = [8, 5, 3, 1.6, 0.8, 0.4, 0.2, 0.1];
      var tot2 = 0, i;
      for (i = 0; i < sig.length; i++) tot2 += sig[i] * sig[i];
      function err(k) { var s = 0, j; for (j = k; j < sig.length; j++) s += sig[j] * sig[j]; return Math.sqrt(s); }
      var x0 = 120, x1 = 880, base = 370, hmax = 200, lmax = 10.5;
      function px(k) { return x0 + (k / 8) * (x1 - x0); }
      function py(v) { return base - (v / lmax) * hmax; }
      var d = "";
      for (i = 0; i <= 8; i++) d += (d ? " L" : "M") + px(i).toFixed(1) + " " + py(err(i)).toFixed(1);
      S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      S("line", { x1: x0 - 20, y1: base, x2: x1 + 20, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      [0, 2, 4, 6, 8].forEach(function (k) {
        TX(g, px(k), base + 26, String(k), { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      });
      TX(g, 40, 112, "Keep k directions: the error is exactly the size of everything you dropped", { "font-size": 16, fill: C.dim });
      var marks = [[1, "err 6.12"], [2, "err 3.52"], [3, "err 1.85"]];
      var dots = [], labs = [];
      marks.forEach(function (m) {
        dots.push(S("circle", { cx: px(m[0]), cy: py(err(m[0])), r: 7, fill: C.orange, opacity: 0 }, g));
        labs.push(TX(g, px(m[0]), py(err(m[0])) - 16, m[1], { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "directions kept" },
        { x: 480, c: C.orange, label: "error at k = 1" },
        { x: 780, c: C.teal, label: "energy kept at k = 1" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var on = clamp(e * 3 - i * 0.6, 0, 1);
            dots[i].setAttribute("opacity", on);
            labs[i].setAttribute("opacity", on);
          }
          ctr.set([e > 0.4 ? "1" : "…", e > 0.9 ? "6.12" : "…", e > 0.9 ? "63%" : "…"]);
        }
      };
    });

  /* ============ scene 4 — why this compresses ============ */
  step("That is why low-rank truncation compresses: small numbers replace big matrices.",
    "rank-10 of a 1000×1000 matrix: 20,010 stored numbers instead of 1,000,000",
    function (g) {
      var x0 = 320, bw = 460;
      TX(g, 40, 112, "Compress a 1000×1000 matrix to rank 10: store U, Σ, V instead of every entry", { "font-size": 16, fill: C.dim });
      TX(g, x0, 196, "Full matrix: 1,000,000 numbers", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var b1 = S("rect", { x: x0, y: 208, width: 0, height: 42, rx: 4, fill: C.grey }, g);
      var t1 = TX(g, x0 + 12, 236, "1,000,000", { "font-size": 19, "font-weight": 700, fill: C.bg, opacity: 0 });
      TX(g, x0, 306, "Rank-10 summary: 20,010 numbers", { "font-size": 18, "font-weight": 700, fill: C.teal });
      var b2 = S("rect", { x: x0, y: 318, width: 0, height: 42, rx: 4, fill: C.teal }, g);
      var t2 = TX(g, x0 + 22, 346, "20,010  (≈50× smaller)", { "font-size": 19, "font-weight": 700, fill: C.teal, opacity: 0 });
      var botTx = TX(g, 480, 404, "Same trick compresses embeddings, attention matrices and whole model weights", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.sub, label: "full entries" },
        { x: 480, c: C.teal, label: "rank-10 entries" },
        { x: 780, c: C.orange, label: "smaller by" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var g1 = clamp(e * 2, 0, 1), g2 = clamp(e * 2 - 0.7, 0, 1);
          b1.setAttribute("width", bw * g1);
          b2.setAttribute("width", g2 > 0.05 ? Math.max(bw * (20010 / 1000000) * g2, 4) : 0);
          t1.setAttribute("opacity", g1 > 0.95 ? 1 : 0);
          t2.setAttribute("opacity", g2 > 0.9 ? 1 : 0);
          botTx.setAttribute("opacity", g2 > 0.9 ? 1 : 0);
          ctr.set([g1 > 0.9 ? "1,000,000" : "…", g2 > 0.9 ? "20,010" : "…", g2 > 0.9 ? "50×" : "…"]);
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
    TX(svg, 40, 54, "SVD: the best low-rank summary of a matrix", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Rotate, scale, rotate — then drop the small scales to compress.", { "font-size": 17, fill: C.sub });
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