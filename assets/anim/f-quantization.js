/* Quantization (int8 / int4) — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-quantization.js"></script>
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

  /* ---------- scene 1 — int8: snap, code, dequant ---------- */
  step("int8 post-training quantization: each float is snapped to the nearest of 255 codes, then scaled back.",
    "s = 1.9 / 127 = 0.01496 · worst error 0.007 · one byte per weight instead of four",
    function (g) {
      TX(g, 480, 128, "int8 · s = max|W| / 127 = 1.9 / 127 = 0.01496", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var cols = [
        { cx: 135, w: "1.2", q: "q = 80", d: "1.197", e: "err 0.003" },
        { cx: 375, w: "−0.5", q: "q = −33", d: "−0.494", e: "err 0.006" },
        { cx: 615, w: "0.8", q: "q = 53", d: "0.793", e: "err 0.007" },
        { cx: 855, w: "−1.9", q: "q = −127", d: "−1.900", e: "err 0.000" }
      ];
      cols.forEach(function (c) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: c.cx - 90, y: 150, width: 180, height: 40, rx: 10, fill: "#151b22", stroke: C.grey, "stroke-width": 2 }, grp);
        TX(grp, c.cx, 176, c.w, { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        S("line", { x1: c.cx, y1: 190, x2: c.cx, y2: 210, stroke: C.dim, "stroke-width": 3 }, grp);
        S("rect", { x: c.cx - 90, y: 210, width: 180, height: 40, rx: 10, fill: "#151b22", stroke: C.blue, "stroke-width": 2 }, grp);
        TX(grp, c.cx, 236, c.q, { "font-size": 17, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
        S("line", { x1: c.cx, y1: 250, x2: c.cx, y2: 270, stroke: C.dim, "stroke-width": 3 }, grp);
        S("rect", { x: c.cx - 90, y: 270, width: 180, height: 40, rx: 10, fill: "#12241e", stroke: C.teal, "stroke-width": 2 }, grp);
        TX(grp, c.cx, 296, c.d, { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
        TX(grp, c.cx, 336, c.e, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      });
      var note = TX(g, 480, 384, "dequantization multiplies the code back by s — the error is at most half a step", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "grid step s" },
        { x: 480, c: C.ink, label: "worst error" },
        { x: 780, c: C.blue, label: "bytes per weight" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kids = g.childNodes;
          /* header TX is child 0; the 4 column groups are children 1..4 */
          for (var i = 0; i < 4; i++) kids[1 + i].setAttribute("opacity", clamp(e * 3.2 - i * 0.5, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          ctr.set([e > 0.4 ? "0.015" : "…", e > 0.7 ? "0.007" : "…", e > 0.9 ? "1 B" : "…"]);
        }
      };
    });

  /* ---------- scene 2 — int4: a 18x coarser grid ---------- */
  step("The same weights on an int4 grid: only 15 levels, so the rounding error jumps by 151×.",
    "int4: s = 1.9 / 7 = 0.2714 · MSE 0.0038 vs 0.000025 for int8 · group scales keep it usable",
    function (g) {
      TX(g, 480, 128, "int4 · only 15 levels — s = 1.9 / 7 = 0.2714", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      var x0 = 120, x1 = 840, W = [1.2, -0.5, 0.8, -1.9], D4 = [1.086, -0.543, 0.814, -1.9];
      function px(v) { return x0 + (x1 - x0) * (v + 1.9) / 3.8; }
      var i;
      S("line", { x1: x0, y1: 200, x2: x1, y2: 200, stroke: C.grey, "stroke-width": 2 }, g);
      for (i = 0; i <= 14; i++) {
        var tx = x0 + i * (x1 - x0) / 14;
        S("line", { x1: tx, y1: 194, x2: tx, y2: 206, stroke: C.dim, "stroke-width": 2 }, g);
      }
      TX(g, x0, 232, "−1.9", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, x1, 232, "+1.9", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 258, "true value (top) snapped to the nearest tick (bottom)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var errs = S("g", { opacity: 0 }, g);
      W.forEach(function (w, k) {
        var xt = px(w), xs = px(D4[k]);
        S("circle", { cx: xt, cy: 176, r: 5, fill: C.ink }, errs);
        S("circle", { cx: xs, cy: 224, r: 5, fill: C.orange }, errs);
        S("line", { x1: xt, y1: 182, x2: xs, y2: 218, stroke: C.red, "stroke-width": 2 }, errs);
      });
      TX(g, 120, 300, "MSE int8", { "font-size": 15, fill: C.sub });
      S("rect", { x: 250, y: 286, width: 5, height: 24, rx: 2, fill: C.teal }, g);
      TX(g, 266, 304, "0.000025", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(g, 120, 350, "MSE int4", { "font-size": 15, fill: C.sub });
      var bar = S("rect", { x: 250, y: 336, width: 0, height: 24, rx: 2, fill: C.red, opacity: 0.85 }, g);
      var blab = TX(g, 764, 354, "0.0038 — 151× worse", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
      var note = TX(g, 480, 396, "per-group scales (blocks of 128 weights) keep each s small enough", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "int4 levels" },
        { x: 480, c: C.ink, label: "int8 levels" },
        { x: 780, c: C.red, label: "int4 MSE penalty" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          errs.setAttribute("opacity", clamp(e * 2.4 - 0.4, 0, 1));
          var w = clamp(e * 1.8 - 0.8, 0, 1);
          bar.setAttribute("width", 500 * w);
          blab.setAttribute("opacity", w);
          note.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          ctr.set([e > 0.4 ? "15" : "…", e > 0.7 ? "255" : "…", e > 0.9 ? "151×" : "…"]);
        }
      };
    });

  /* ---------- scene 3 — memory: what the bits buy ---------- */
  step("What the bits buy: a 7-billion-parameter model shrinks from 28 GB to 7 GB to 3.5 GB.",
    "fp32 28 GB · int8 7 GB · int4 3.5 GB · inference is memory-bandwidth bound, so smaller weights run faster",
    function (g) {
      TX(g, 480, 128, "a 7-billion-parameter model, in three precisions", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var rows = [
        { y: 170, lab: "fp32 · 4 B/param", w: 700, col: C.grey, txt: "28 GB — will not fit one 24 GB GPU", tx: 560, anchor: "middle", tc: C.ink },
        { y: 245, lab: "int8 · 1 B/param", w: 175, col: C.blue, txt: "7 GB ✓ fits", tx: 400, anchor: "start", tc: C.blue },
        { y: 320, lab: "int4 · 0.5 B/param", w: 88, col: C.teal, txt: "3.5 GB ✓ fits with room", tx: 313, anchor: "start", tc: C.teal }
      ];
      var bars = rows.map(function (r) {
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 190, r.y + 26, r.lab, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        var b = S("rect", { x: 210, y: r.y, width: 0, height: 40, rx: 8, fill: r.col, opacity: 0.8 }, grp);
        TX(grp, r.tx, r.y + 26, r.txt, { "font-size": 15, "font-weight": 700, fill: r.tc, "text-anchor": r.anchor });
        return { grp: grp, bar: b, w: r.w };
      });
      var note = TX(g, 480, 396, "weights are re-read for every token — bandwidth, not flops, is the wall", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.sub, label: "fp32 bytes/param" },
        { x: 480, c: C.blue, label: "int8 bytes/param" },
        { x: 780, c: C.teal, label: "int4 bytes/param" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            b.grp.setAttribute("opacity", clamp(e * 2.4 - i * 0.4, 0, 1));
            b.bar.setAttribute("width", b.w * clamp(e * 2.4 - i * 0.4, 0, 1));
          });
          note.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          ctr.set([e > 0.3 ? "4 B" : "…", e > 0.6 ? "1 B" : "…", e > 0.9 ? "0.5 B" : "…"]);
        }
      };
    });

  /* ---------- scene 4 — outliers stretch a shared scale ---------- */
  step("Outliers: one huge weight sets the scale for the whole tensor, so LLM.int8 splits it out.",
    "per-tensor scale set by the outlier leaves normal weights 1–2 levels · splitting it out restores the full grid",
    function (g) {
      TX(g, 480, 128, "outlier weights stretch a shared scale — isolate them", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      var hs = [3, 5, 4, 6, 3, 5, 4, 30, 5, 4, 6, 3, 5, 4];
      function panel(gx, title, tcol, lineY, labTxt, capTxt, capCol) {
        TX(g, gx + 190, 152, title, { "font-size": 15, "font-weight": 800, fill: tcol, "text-anchor": "middle" });
        hs.forEach(function (h, i) {
          var out = i === 7;
          S("rect", {
            x: gx + i * 26, y: 330 - h * 5, width: 18, height: h * 5, rx: 3,
            fill: out ? C.red : C.grey, opacity: out ? 0.9 : 0.8
          }, g);
        });
        S("line", { x1: gx - 10, y1: lineY, x2: gx + 380, y2: lineY, stroke: tcol, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
        TX(g, gx - 10, lineY - 8, labTxt, { "font-size": 13, fill: C.dim });
        TX(g, gx + 190, 362, capTxt, { "font-size": 14, "font-weight": 700, fill: capCol, "text-anchor": "middle" });
      }
      panel(70, "per-tensor scale", C.red, 180, "s set by the outlier (30)", "normal weights get 1–2 levels", C.red);
      panel(520, "outlier split (LLM.int8)", C.teal, 300, "s set by the body (6)", "body weights get the full 255 levels", C.teal);
      S("line", { x1: 480, y1: 150, x2: 480, y2: 372, stroke: C.line, "stroke-width": 1 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "outlier |w|" },
        { x: 480, c: C.teal, label: "finer body grid" },
        { x: 780, c: C.ink, label: "int8 accuracy loss" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.4 ? "30" : "…", e > 0.7 ? "5×" : "…", e > 0.9 ? "≈0" : "…"]);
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
    TX(svg, 40, 54, "Quantization: fewer bits, same network", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Snap every weight onto a coarse integer grid — int8, int4 — and pay only in rounding error.", { "font-size": 17, fill: C.sub });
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