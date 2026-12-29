/* MOS & speech quality metrics (PESQ, STOI) — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-mos.js"></script>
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
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

  /* ---------- scene 1 — the raw ratings ---------- */
  step("Scene 1 — every dot is one listener's absolute score on the 1–5 scale: here twenty ratings from 3 to 5.",
    "MOS starts as 20 independent opinions — the raw material every quality claim uses.",
    function (g) {
      TX(g, 40, 128, "20 listeners rate system A on 1–5", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var lv, s;
      for (lv = 1; lv <= 5; lv++) {
        s = 330 - (lv - 1) * 45;
        S("line", { x1: 60, y1: s, x2: 900, y2: s, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 50, s + 5, String(lv), { "font-size": 14, fill: C.dim, "text-anchor": "end", "font-family": MONO });
      }
      var scores = [5, 4, 4, 3, 4, 5, 4, 4, 4, 3, 4, 5, 4, 4, 3, 4, 5, 4, 4, 4];
      var xs = [80, 122, 164, 206, 248, 291, 333, 375, 417, 459, 501, 543, 585, 627, 669, 712, 754, 796, 838, 880];
      var groups = [], k, i, gg;
      for (k = 0; k < 4; k++) {
        gg = S("g", { opacity: 0 }, g);
        groups.push(gg);
        for (i = k * 5; i < k * 5 + 5; i++) {
          S("circle", { cx: xs[i], cy: 330 - (scores[i] - 1) * 45, r: 6, fill: C.teal }, gg);
        }
      }
      TX(g, 80, 386, "each dot = one listener; the 3–5 spread is human variance, not system error.", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(g, [
        { x: 180, label: "listeners", c: C.ink },
        { x: 480, label: "scale", c: C.blue },
        { x: 780, label: "observed range", c: C.teal }
      ]);
      cnt.set(["20", "1–5", "3–5"]);
      return {
        update: function (t) {
          var p = ease(t);
          for (k = 0; k < 4; k++) groups[k].setAttribute("opacity", clamp(p * 4 - k * 0.9, 0, 1));
        }
      };
    });

  /* ---------- scene 2 — mean + confidence interval ---------- */
  step("Scene 2 — the mean MOS 4.05 with its 95% confidence interval: the interval, not the mean, is what raters can promise.",
    "SE = s/√N: more raters shrink the interval; 20 raters give ±0.27 MOS.",
    function (g) {
      TX(g, 40, 128, "the mean and its sampling noise", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 140, y1: 300, x2: 820, y2: 300, stroke: C.grey, "stroke-width": 2 }, g);
      var tv = [3, 4, 5], i;
      for (i = 0; i < 3; i++) {
        var tx = 140 + (tv[i] - 3) * 340;
        S("line", { x1: tx, y1: 294, x2: tx, y2: 306, stroke: C.grey, "stroke-width": 2 }, g);
        TX(g, tx, 328, String(tv[i]), { "font-size": 14, fill: C.dim, "text-anchor": "middle", "font-family": MONO });
      }
      var band = S("rect", { x: 390, y: 250, width: 214, height: 100, fill: C.teal, opacity: 0 }, g);
      var meanL = S("line", { x1: 497, y1: 240, x2: 497, y2: 360, stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      var meanT = TX(g, 497, 226, "MOS = 4.05", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-family": MONO, "font-weight": 700, opacity: 0 });
      var ciT = TX(g, 497, 384, "95% CI = 4.05 ± 0.27", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": MONO, opacity: 0 });
      var f1 = TX(g, 150, 180, "s = 0.60 (std of the 20 ratings)", { "font-size": 14, fill: C.sub, "font-family": MONO, opacity: 0 });
      var f2 = TX(g, 150, 206, "SE = s / √20 = 0.14", { "font-size": 14, fill: C.sub, "font-family": MONO, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 180, label: "MOS", c: C.teal },
        { x: 480, label: "standard error", c: C.blue },
        { x: 780, label: "95% CI half-width", c: C.orange }
      ]);
      cnt.set(["4.05", "0.14", "±0.27"]);
      return {
        update: function (t) {
          var p = ease(t);
          band.setAttribute("opacity", clamp(p * 3, 0, 1) * 0.15);
          meanL.setAttribute("opacity", clamp(p * 3 - 0.4, 0, 1));
          meanT.setAttribute("opacity", clamp(p * 3 - 0.6, 0, 1));
          ciT.setAttribute("opacity", clamp(p * 3 - 1.0, 0, 1));
          f1.setAttribute("opacity", clamp(p * 3 - 1.2, 0, 1));
          f2.setAttribute("opacity", clamp(p * 3 - 1.4, 0, 1));
        }
      };
    });

  /* ---------- scene 3 — STOI: segment correlations ---------- */
  step("Scene 3 — STOI cuts both signals into four segments, correlates each pair, and averages: 0.967.",
    "STOI averages per-segment correlations: how much the degraded speech keeps the clean shape.",
    function (g) {
      TX(g, 40, 128, "STOI: correlation of clean and degraded segments", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 560, y1: 124, x2: 590, y2: 124, stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, 596, 129, "clean", { "font-size": 13, fill: C.sub });
      S("line", { x1: 660, y1: 124, x2: 690, y2: 124, stroke: C.blue, "stroke-width": 3 }, g);
      TX(g, 696, 129, "degraded", { "font-size": 13, fill: C.sub });
      var clean = [1, 2, 3, 4, 5, 4, 3, 2, 1, 0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0];
      var deg = [1.2, 1.4, 2.9, 4.1, 4.2, 4.0, 2.5, 2.1, 1.4, -0.4, 1.1, 1.5, 3.1, 3.9, 4.0, 3.8, 2.3, 2.1, 0.7, 0.4];
      function pts(a) {
        var out = [], i;
        for (i = 0; i < a.length; i++) out.push((100 + 40 * i) + "," + (260 - 22 * a[i]));
        return out.join(" ");
      }
      var pc = S("polyline", { points: pts(clean), fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var pd = S("polyline", { points: pts(deg), fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var dv = [300, 500, 700], i;
      for (i = 0; i < 3; i++) S("line", { x1: dv[i], y1: 140, x2: dv[i], y2: 280, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
      var cors = ["0.962", "0.973", "0.961", "0.970"], chips = [];
      for (i = 0; i < 4; i++) {
        var cx = 200 + 200 * i;
        var cg = S("g", { opacity: 0 }, g);
        chips.push(cg);
        S("rect", { x: cx - 44, y: 300, width: 88, height: 24, rx: 5, fill: C.grey }, cg);
        TX(cg, cx, 317, cors[i], { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-family": MONO });
      }
      var meanT = TX(g, 500, 366, "STOI = mean of the four = 0.967", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-family": MONO, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 180, label: "segments", c: C.ink },
        { x: 480, label: "STOI", c: C.orange },
        { x: 780, label: "identical speech", c: C.dim }
      ]);
      cnt.set(["4", "0.967", "1.000"]);
      return {
        update: function (t) {
          var p = ease(t);
          pc.setAttribute("opacity", clamp(p * 3, 0, 1));
          pd.setAttribute("opacity", clamp(p * 3 - 0.4, 0, 1));
          for (i = 0; i < 4; i++) chips[i].setAttribute("opacity", clamp(p * 3 - 0.8 - i * 0.3, 0, 1));
          meanT.setAttribute("opacity", clamp(p * 3 - 2.1, 0, 1));
        }
      };
    });

  /* ---------- scene 4 — proxies vs listeners ---------- */
  step("Scene 4 — five systems: objective score against mean MOS. The proxy is only as good as r.",
    "PESQ/STOI earn trust only by correlating with listener MOS across systems.",
    function (g) {
      TX(g, 40, 128, "objective proxies vs listeners", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 160, y1: 380, x2: 840, y2: 380, stroke: C.grey, "stroke-width": 2 }, g);
      S("line", { x1: 160, y1: 380, x2: 160, y2: 140, stroke: C.grey, "stroke-width": 2 }, g);
      var xt = [2.5, 3, 3.5, 4, 4.5], i;
      for (i = 0; i < 5; i++) {
        var tx = 160 + (xt[i] - 2.5) * 330;
        TX(g, tx, 402, xt[i].toFixed(1), { "font-size": 12, fill: C.dim, "text-anchor": "middle", "font-family": MONO });
      }
      var yt = [1, 2, 3, 4];
      for (i = 0; i < 4; i++) {
        var ty = 380 - (yt[i] - 0.5) * 60;
        TX(g, 148, ty + 4, String(yt[i]), { "font-size": 12, fill: C.dim, "text-anchor": "end", "font-family": MONO });
      }
      S("line", { x1: 160, y1: 380, x2: 820, y2: 140, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "5 6" }, g);
      TX(g, 560, 226, "PESQ = MOS", { "font-size": 12, fill: C.dim, "font-family": MONO });
      var ptsD = [[672, 176, C.teal, "A"], [523, 218, C.blue, "B"], [358, 266, C.purple, "C"], [193, 302, C.orange, "D"], [787, 158, C.ink, "E"]];
      var dots = [];
      for (i = 0; i < 5; i++) {
        var dg = S("g", { opacity: 0 }, g);
        dots.push(dg);
        S("circle", { cx: ptsD[i][0], cy: ptsD[i][1], r: 6, fill: ptsD[i][2] }, dg);
        TX(dg, ptsD[i][0] + 10, ptsD[i][1] - 8, ptsD[i][3], { "font-size": 13, fill: ptsD[i][2], "font-weight": 700 });
      }
      var rchip = S("g", { opacity: 0 }, g);
      S("rect", { x: 600, y: 300, width: 210, height: 26, rx: 5, fill: C.grey }, rchip);
      TX(rchip, 610, 318, "Pearson r = 0.997", { "font-size": 14, fill: C.ink, "font-family": MONO });
      var cnt = makeCounters(g, [
        { x: 180, label: "Pearson r", c: C.ink },
        { x: 480, label: "system A MOS", c: C.teal, fs: 34 },
        { x: 780, label: "system A PESQ", c: C.orange, fs: 34 }
      ]);
      cnt.set(["0.997", "4.05", "3.9"]);
      return {
        update: function (t) {
          var p = ease(t);
          for (i = 0; i < 5; i++) dots[i].setAttribute("opacity", clamp(p * 4 - i * 0.6, 0, 1));
          rchip.setAttribute("opacity", clamp(p * 4 - 3.2, 0, 1));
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
    TX(svg, 40, 54, "MOS & speech quality: scores, CI, proxies", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Twenty listeners, one mean, a confidence interval — and two models that fake the listeners.", { "font-size": 17, fill: C.sub });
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